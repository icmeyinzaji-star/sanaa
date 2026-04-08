import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { apiLimiter } from '../middleware/rateLimiter';
import {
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
} from '../controllers/monetizationController';

const router = Router();

// Public routes
router.get('/subscription-plans', apiLimiter, getSubscriptionPlans);

// Webhook (no auth required)
router.post('/payment-callback', apiLimiter, processPaymentCallback);

// Protected routes (require authentication)
router.use(authenticate);

// Payments
router.post('/payments', apiLimiter, createMobileMoneyPayment);
router.get('/payments/:reference', apiLimiter, getPaymentByReference);
router.get('/payments', apiLimiter, getUserPaymentHistory);

// Subscriptions
router.post('/subscriptions', apiLimiter, createSubscription);
router.get('/subscriptions/active', apiLimiter, getUserActiveSubscription);

// Artist earnings
router.get('/earnings/:artist_id', apiLimiter, calculateArtistEarnings);
router.get('/earnings/:artist_id/history', apiLimiter, getArtistEarningsHistory);

// Admin routes
router.get('/admin/revenue-stats', apiLimiter, getPlatformRevenueStats);

export default router;
