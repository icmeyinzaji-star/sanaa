import { Router } from 'express';
import { subscriptionController } from '../controllers';
import { authenticate } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createSubscriptionSchema = z.object({
  body: z.object({
    plan_id: z.string().uuid('Invalid plan ID'),
    payment_method: z.string().min(1, 'Payment method is required'),
    payment_reference: z.string().optional(),
  }),
});

// Public routes
router.get('/plans', generalLimiter, subscriptionController.getPlans);
router.get('/plans/:id', generalLimiter, subscriptionController.getPlan);

// Protected routes
router.get('/current', authenticate, subscriptionController.getUserSubscription);
router.post('/', authenticate, validate(createSubscriptionSchema), subscriptionController.createSubscription);
router.post('/:id/cancel', authenticate, subscriptionController.cancelSubscription);
router.post('/:id/pause', authenticate, subscriptionController.pauseSubscription);
router.post('/:id/resume', authenticate, subscriptionController.resumeSubscription);
router.get('/history', authenticate, subscriptionController.getSubscriptionHistory);

export default router;
