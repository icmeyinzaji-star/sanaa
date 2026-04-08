import { Router } from 'express';
import { watchHistoryController } from '../controllers';
import { authenticate } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

// Validation schemas
const updateWatchProgressSchema = z.object({
  body: z.object({
    watched_duration_seconds: z.number().min(0, 'Watched duration must be positive'),
    total_duration_seconds: z.number().positive().optional(),
  }),
});

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', generalLimiter, watchHistoryController.getWatchHistory);
router.get('/continue-watching', generalLimiter, watchHistoryController.getContinueWatching);
router.get('/:videoId', generalLimiter, watchHistoryController.getVideoProgress);
router.put('/:videoId', validate(updateWatchProgressSchema), watchHistoryController.updateWatchProgress);
router.delete('/:id', watchHistoryController.deleteWatchHistory);
router.delete('/', watchHistoryController.clearWatchHistory);

export default router;
