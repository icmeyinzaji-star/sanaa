import { Request, Response, NextFunction } from 'express';
import { monetizationService } from '../services/monetizationService';
import { asyncHandler, UnauthorizedError, NotFoundError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// Create mobile money payment
export const createMobileMoneyPayment = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const paymentData = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const payment = await monetizationService.createMobileMoneyPayment(userId, paymentData);

  res.status(201).json({
    success: true,
    data: payment,
    message: 'Payment initiated successfully',
  });
});

// Get payment by transaction reference
export const getPaymentByReference = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { reference } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const payment = await monetizationService.getPaymentByReference(reference);

  // Verify ownership
  if (payment.user_id !== userId) {
    throw new UnauthorizedError('Not authorized to view this payment');
  }

  res.json({
    success: true,
    data: payment,
    message: 'Payment retrieved successfully',
  });
});

// Get user's payment history
export const getUserPaymentHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const result = await monetizationService.getUserPaymentHistory(userId, page, limit);

  res.json({
    success: true,
    data: result.payments,
    pagination: {
      page,
      limit,
      total: result.total,
      pages: Math.ceil(result.total / limit),
    },
    message: 'Payment history retrieved successfully',
  });
});

// Process payment callback (webhook)
export const processPaymentCallback = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { transaction_reference, external_reference, status } = req.body;

  const payment = await monetizationService.processPaymentCallback(
    transaction_reference,
    external_reference,
    status
  );

  res.json({
    success: true,
    data: payment,
    message: 'Payment callback processed successfully',
  });
});

// Get subscription plans
export const getSubscriptionPlans = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const plans = await monetizationService.getSubscriptionPlans();

  res.json({
    success: true,
    data: plans,
    message: 'Subscription plans retrieved successfully',
  });
});

// Create subscription
export const createSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { plan_id, payment_method } = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const subscription = await monetizationService.createSubscription(userId, plan_id, payment_method);

  res.status(201).json({
    success: true,
    data: subscription,
    message: 'Subscription created successfully',
  });
});

// Get user's active subscription
export const getUserActiveSubscription = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const subscription = await monetizationService.getUserActiveSubscription(userId);

  res.json({
    success: true,
    data: subscription,
    message: 'Active subscription retrieved successfully',
  });
});

// Calculate artist earnings
export const calculateArtistEarnings = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { artist_id } = req.params;
  const { start_date, end_date } = req.query;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const earnings = await monetizationService.calculateArtistEarnings(
    artist_id,
    start_date as string,
    end_date as string
  );

  res.json({
    success: true,
    data: earnings,
    message: 'Artist earnings calculated successfully',
  });
});

// Get artist earnings history
export const getArtistEarningsHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { artist_id } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const result = await monetizationService.getArtistEarningsHistory(artist_id, page, limit);

  res.json({
    success: true,
    data: result.earnings,
    pagination: {
      page,
      limit,
      total: result.total,
      pages: Math.ceil(result.total / limit),
    },
    message: 'Artist earnings history retrieved successfully',
  });
});

// Get platform revenue stats (admin only)
export const getPlatformRevenueStats = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const startDate = req.query.start_date as string;
  const endDate = req.query.end_date as string;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  // TODO: Add admin check
  const stats = await monetizationService.getPlatformRevenueStats(startDate, endDate);

  res.json({
    success: true,
    data: stats,
    message: 'Platform revenue stats retrieved successfully',
  });
});

export default {
  createMobileMoneyPayment,
  getPaymentByReference,
  getUserPaymentHistory,
  processPaymentCallback,
  getSubscriptionPlans,
  createSubscription,
  getUserActiveSubscription,
  calculateArtistEarnings,
  getArtistEarningsHistory,
  getPlatformRevenueStats,
};
