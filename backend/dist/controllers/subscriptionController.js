"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSubscriptionHistory = exports.resumeSubscription = exports.pauseSubscription = exports.cancelSubscription = exports.createSubscription = exports.getUserSubscription = exports.getPlan = exports.getPlans = void 0;
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
exports.getPlans = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { data: plans, error } = await database_1.db.query('subscription_plans', {
        filters: { is_active: true },
        orderBy: { column: 'price', ascending: true },
    });
    if (error) {
        logger_1.logger.error('Error fetching subscription plans:', error);
        throw new Error('Failed to fetch subscription plans');
    }
    res.json({
        success: true,
        data: plans || [],
    });
});
exports.getPlan = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const { data: plan, error } = await database_1.db.getById('subscription_plans', id);
    if (error || !plan) {
        throw new errorHandler_1.NotFoundError('Subscription plan not found');
    }
    if (!plan.is_active) {
        throw new errorHandler_1.NotFoundError('Subscription plan not found');
    }
    res.json({
        success: true,
        data: plan,
    });
});
exports.getUserSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: subscriptions, error } = await database_1.db.query('active_subscriptions', {
        filters: { user_id: userId },
        limit: 1,
    });
    if (error) {
        logger_1.logger.error('Error fetching user subscription:', error);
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
exports.createSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { plan_id, payment_method, payment_reference } = req.body;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: existingSubscriptions } = await database_1.db.query('user_subscriptions', {
        filters: { user_id: userId, status: 'active' },
        limit: 1,
    });
    if (existingSubscriptions && existingSubscriptions.length > 0) {
        throw new errorHandler_1.ConflictError('You already have an active subscription');
    }
    const { data: plan, error: planError } = await database_1.db.getById('subscription_plans', plan_id);
    if (planError || !plan) {
        throw new errorHandler_1.NotFoundError('Subscription plan not found');
    }
    if (!plan.is_active) {
        throw new errorHandler_1.NotFoundError('Subscription plan is not available');
    }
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
    const { data: subscription, error } = await database_1.db.insert('user_subscriptions', {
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
        logger_1.logger.error('Error creating subscription:', error);
        throw new Error('Failed to create subscription');
    }
    await database_1.db.insert('payment_transactions', {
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
exports.cancelSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: subscription, error } = await database_1.db.getById('user_subscriptions', id);
    if (error || !subscription) {
        throw new errorHandler_1.NotFoundError('Subscription not found');
    }
    if (subscription.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('You can only cancel your own subscription');
    }
    if (subscription.status !== 'active') {
        throw new errorHandler_1.ConflictError('Subscription is not active');
    }
    const { data: updatedSubscription, error: updateError } = await database_1.db.update('user_subscriptions', id, {
        status: 'cancelled',
        auto_renew: false,
        updated_at: new Date(),
    });
    if (updateError) {
        logger_1.logger.error('Error cancelling subscription:', updateError);
        throw new Error('Failed to cancel subscription');
    }
    res.json({
        success: true,
        data: updatedSubscription,
        message: 'Subscription cancelled successfully',
    });
});
exports.pauseSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: subscription, error } = await database_1.db.getById('user_subscriptions', id);
    if (error || !subscription) {
        throw new errorHandler_1.NotFoundError('Subscription not found');
    }
    if (subscription.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('You can only pause your own subscription');
    }
    if (subscription.status !== 'active') {
        throw new errorHandler_1.ConflictError('Subscription is not active');
    }
    const { data: updatedSubscription, error: updateError } = await database_1.db.update('user_subscriptions', id, {
        status: 'paused',
        updated_at: new Date(),
    });
    if (updateError) {
        logger_1.logger.error('Error pausing subscription:', updateError);
        throw new Error('Failed to pause subscription');
    }
    res.json({
        success: true,
        data: updatedSubscription,
        message: 'Subscription paused successfully',
    });
});
exports.resumeSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: subscription, error } = await database_1.db.getById('user_subscriptions', id);
    if (error || !subscription) {
        throw new errorHandler_1.NotFoundError('Subscription not found');
    }
    if (subscription.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('You can only resume your own subscription');
    }
    if (subscription.status !== 'paused') {
        throw new errorHandler_1.ConflictError('Subscription is not paused');
    }
    const { data: updatedSubscription, error: updateError } = await database_1.db.update('user_subscriptions', id, {
        status: 'active',
        updated_at: new Date(),
    });
    if (updateError) {
        logger_1.logger.error('Error resuming subscription:', updateError);
        throw new Error('Failed to resume subscription');
    }
    res.json({
        success: true,
        data: updatedSubscription,
        message: 'Subscription resumed successfully',
    });
});
exports.getSubscriptionHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: subscriptions, error } = await database_1.db.query('user_subscriptions', {
        filters: { user_id: userId },
        orderBy: { column: 'created_at', ascending: false },
    });
    if (error) {
        logger_1.logger.error('Error fetching subscription history:', error);
        throw new Error('Failed to fetch subscription history');
    }
    res.json({
        success: true,
        data: subscriptions || [],
    });
});
exports.default = {
    getPlans: exports.getPlans,
    getPlan: exports.getPlan,
    getUserSubscription: exports.getUserSubscription,
    createSubscription: exports.createSubscription,
    cancelSubscription: exports.cancelSubscription,
    pauseSubscription: exports.pauseSubscription,
    resumeSubscription: exports.resumeSubscription,
    getSubscriptionHistory: exports.getSubscriptionHistory,
};
//# sourceMappingURL=subscriptionController.js.map