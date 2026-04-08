import { Request, Response, NextFunction } from 'express';
import { db } from '../config/database';
import { asyncHandler, NotFoundError, ForbiddenError, ConflictError } from '../middleware/errorHandler';
import { SubscriptionPlan, UserSubscription, CreateSubscriptionDTO } from '../types';
import { logger } from '../utils/logger';

// Get all subscription plans
export const getPlans = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { data: plans, error } = await db.query<SubscriptionPlan>('subscription_plans', {
    filters: { is_active: true },
    orderBy: { column: 'price', ascending: true },
  });

  if (error) {
    logger.error('Error fetching subscription plans:', error);
    throw new Error('Failed to fetch subscription plans');
  }

  res.json({
    success: true,
    data: plans || [],
  });
});

// Get plan by ID
export const getPlan = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const { data: plan, error } = await db.getById<SubscriptionPlan>('subscription_plans', id);

  if (error || !plan) {
    throw new NotFoundError('Subscription plan not found');
  }

  if (!plan.is_active) {
    throw new NotFoundError('Subscription plan not found');
  }

  res.json({
    success: true,
    data: plan,
  });
});

// Get user's current subscription
export const getUserSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  const { data: subscriptions, error } = await db.query('active_subscriptions', {
    filters: { user_id: userId },
    limit: 1,
  });

  if (error) {
    logger.error('Error fetching user subscription:', error);
    throw new Error('Failed to fetch subscription');
  }

  if (!subscriptions || subscriptions.length === 0) {
    res.json({
      success: true,
      data: null,
      message: 'No active subscription',
    });
    return;
  }

  res.json({
    success: true,
    data: subscriptions[0],
  });
});

// Create subscription
export const createSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { plan_id, payment_method, payment_reference }: CreateSubscriptionDTO = req.body;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Check if user already has active subscription
  const { data: existingSubscriptions } = await db.query('user_subscriptions', {
    filters: { user_id: userId, status: 'active' },
    limit: 1,
  });

  if (existingSubscriptions && existingSubscriptions.length > 0) {
    throw new ConflictError('You already have an active subscription');
  }

  // Get plan details
  const { data: plan, error: planError } = await db.getById<SubscriptionPlan>('subscription_plans', plan_id);

  if (planError || !plan) {
    throw new NotFoundError('Subscription plan not found');
  }

  if (!plan.is_active) {
    throw new NotFoundError('Subscription plan is not available');
  }

  // Calculate subscription dates
  const startsAt = new Date();
  const endsAt = new Date();

  switch (plan.billing_cycle) {
    case 'monthly':
      endsAt.setMonth(endsAt.getMonth() + 1);
      break;
    case 'quarterly':
      endsAt.setMonth(endsAt.getMonth() + 3);
      break;
    case 'yearly':
      endsAt.setFullYear(endsAt.getFullYear() + 1);
      break;
  }

  // Create subscription
  const { data: subscription, error } = await db.insert<UserSubscription>('user_subscriptions', {
    user_id: userId,
    plan_id,
    status: 'active',
    starts_at: startsAt,
    ends_at: endsAt,
    auto_renew: true,
    payment_method,
    payment_reference,
  });

  if (error || !subscription) {
    logger.error('Error creating subscription:', error);
    throw new Error('Failed to create subscription');
  }

  // Create payment transaction
  await db.insert('payment_transactions', {
    user_id: userId,
    subscription_id: subscription.id,
    amount: plan.price,
    currency: plan.currency,
    payment_method,
    payment_reference,
    status: 'completed',
  });

  res.status(201).json({
    success: true,
    data: subscription,
    message: 'Subscription created successfully',
  });
});

// Cancel subscription
export const cancelSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Get subscription
  const { data: subscription, error } = await db.getById<UserSubscription>('user_subscriptions', id);

  if (error || !subscription) {
    throw new NotFoundError('Subscription not found');
  }

  // Check if user owns this subscription
  if (subscription.user_id !== userId) {
    throw new ForbiddenError('You can only cancel your own subscription');
  }

  // Check if subscription is active
  if (subscription.status !== 'active') {
    throw new ConflictError('Subscription is not active');
  }

  // Cancel subscription
  const { data: updatedSubscription, error: updateError } = await db.update<UserSubscription>(
    'user_subscriptions',
    id,
    {
      status: 'cancelled',
      auto_renew: false,
      updated_at: new Date(),
    }
  );

  if (updateError) {
    logger.error('Error cancelling subscription:', updateError);
    throw new Error('Failed to cancel subscription');
  }

  res.json({
    success: true,
    data: updatedSubscription,
    message: 'Subscription cancelled successfully',
  });
});

// Pause subscription
export const pauseSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Get subscription
  const { data: subscription, error } = await db.getById<UserSubscription>('user_subscriptions', id);

  if (error || !subscription) {
    throw new NotFoundError('Subscription not found');
  }

  // Check if user owns this subscription
  if (subscription.user_id !== userId) {
    throw new ForbiddenError('You can only pause your own subscription');
  }

  // Check if subscription is active
  if (subscription.status !== 'active') {
    throw new ConflictError('Subscription is not active');
  }

  // Pause subscription
  const { data: updatedSubscription, error: updateError } = await db.update<UserSubscription>(
    'user_subscriptions',
    id,
    {
      status: 'paused',
      updated_at: new Date(),
    }
  );

  if (updateError) {
    logger.error('Error pausing subscription:', updateError);
    throw new Error('Failed to pause subscription');
  }

  res.json({
    success: true,
    data: updatedSubscription,
    message: 'Subscription paused successfully',
  });
});

// Resume subscription
export const resumeSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Get subscription
  const { data: subscription, error } = await db.getById<UserSubscription>('user_subscriptions', id);

  if (error || !subscription) {
    throw new NotFoundError('Subscription not found');
  }

  // Check if user owns this subscription
  if (subscription.user_id !== userId) {
    throw new ForbiddenError('You can only resume your own subscription');
  }

  // Check if subscription is paused
  if (subscription.status !== 'paused') {
    throw new ConflictError('Subscription is not paused');
  }

  // Resume subscription
  const { data: updatedSubscription, error: updateError } = await db.update<UserSubscription>(
    'user_subscriptions',
    id,
    {
      status: 'active',
      updated_at: new Date(),
    }
  );

  if (updateError) {
    logger.error('Error resuming subscription:', updateError);
    throw new Error('Failed to resume subscription');
  }

  res.json({
    success: true,
    data: updatedSubscription,
    message: 'Subscription resumed successfully',
  });
});

// Get subscription history
export const getSubscriptionHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  const { data: subscriptions, error } = await db.query<UserSubscription>('user_subscriptions', {
    filters: { user_id: userId },
    orderBy: { column: 'created_at', ascending: false },
  });

  if (error) {
    logger.error('Error fetching subscription history:', error);
    throw new Error('Failed to fetch subscription history');
  }

  res.json({
    success: true,
    data: subscriptions || [],
  });
});

export default {
  getPlans,
  getPlan,
  getUserSubscription,
  createSubscription,
  cancelSubscription,
  pauseSubscription,
  resumeSubscription,
  getSubscriptionHistory,
};
