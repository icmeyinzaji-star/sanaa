"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlatformRevenueStats = exports.getArtistEarningsHistory = exports.calculateArtistEarnings = exports.getUserActiveSubscription = exports.createSubscription = exports.getSubscriptionPlans = exports.processPaymentCallback = exports.getUserPaymentHistory = exports.getPaymentByReference = exports.createMobileMoneyPayment = void 0;
const monetizationService_1 = require("../services/monetizationService");
const errorHandler_1 = require("../middleware/errorHandler");
exports.createMobileMoneyPayment = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const paymentData = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const payment = await monetizationService_1.monetizationService.createMobileMoneyPayment(userId, paymentData);
    res.status(201).json({
        success: true,
        data: payment,
        message: 'Payment initiated successfully',
    });
});
exports.getPaymentByReference = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { reference } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const payment = await monetizationService_1.monetizationService.getPaymentByReference(reference);
    if (payment.user_id !== userId) {
        throw new errorHandler_1.UnauthorizedError('Not authorized to view this payment');
    }
    res.json({
        success: true,
        data: payment,
        message: 'Payment retrieved successfully',
    });
});
exports.getUserPaymentHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const result = await monetizationService_1.monetizationService.getUserPaymentHistory(userId, page, limit);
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
exports.processPaymentCallback = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { transaction_reference, external_reference, status } = req.body;
    const payment = await monetizationService_1.monetizationService.processPaymentCallback(transaction_reference, external_reference, status);
    res.json({
        success: true,
        data: payment,
        message: 'Payment callback processed successfully',
    });
});
exports.getSubscriptionPlans = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const plans = await monetizationService_1.monetizationService.getSubscriptionPlans();
    res.json({
        success: true,
        data: plans,
        message: 'Subscription plans retrieved successfully',
    });
});
exports.createSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { plan_id, payment_method } = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const subscription = await monetizationService_1.monetizationService.createSubscription(userId, plan_id, payment_method);
    res.status(201).json({
        success: true,
        data: subscription,
        message: 'Subscription created successfully',
    });
});
exports.getUserActiveSubscription = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const subscription = await monetizationService_1.monetizationService.getUserActiveSubscription(userId);
    res.json({
        success: true,
        data: subscription,
        message: 'Active subscription retrieved successfully',
    });
});
exports.calculateArtistEarnings = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { artist_id } = req.params;
    const { start_date, end_date } = req.query;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const earnings = await monetizationService_1.monetizationService.calculateArtistEarnings(artist_id, start_date, end_date);
    res.json({
        success: true,
        data: earnings,
        message: 'Artist earnings calculated successfully',
    });
});
exports.getArtistEarningsHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { artist_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const result = await monetizationService_1.monetizationService.getArtistEarningsHistory(artist_id, page, limit);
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
exports.getPlatformRevenueStats = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const stats = await monetizationService_1.monetizationService.getPlatformRevenueStats(startDate, endDate);
    res.json({
        success: true,
        data: stats,
        message: 'Platform revenue stats retrieved successfully',
    });
});
exports.default = {
    createMobileMoneyPayment: exports.createMobileMoneyPayment,
    getPaymentByReference: exports.getPaymentByReference,
    getUserPaymentHistory: exports.getUserPaymentHistory,
    processPaymentCallback: exports.processPaymentCallback,
    getSubscriptionPlans: exports.getSubscriptionPlans,
    createSubscription: exports.createSubscription,
    getUserActiveSubscription: exports.getUserActiveSubscription,
    calculateArtistEarnings: exports.calculateArtistEarnings,
    getArtistEarningsHistory: exports.getArtistEarningsHistory,
    getPlatformRevenueStats: exports.getPlatformRevenueStats,
};
//# sourceMappingURL=monetizationController.js.map