import { Router } from 'express';
import { videoController } from '../controllers';
import { authenticate, optionalAuth, requireSubscription } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createVideoSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    slug: z.string().min(1, 'Slug is required'),
    description: z.string().optional(),
    thumbnail_url: z.string().url().optional(),
    poster_url: z.string().url().optional(),
    trailer_url: z.string().url().optional(),
    video_url: z.string().url().optional(),
    duration_seconds: z.number().positive().optional(),
    release_date: z.string().datetime().optional(),
    rating: z.enum(['G', 'PG', 'PG-13', 'R', 'NC-17']).optional(),
    genre: z.string().optional(),
    language: z.string().length(2).optional(),
    country: z.string().optional(),
    is_premium: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    category_ids: z.array(z.string().uuid()).optional(),
  }),
});

const updateVideoSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    thumbnail_url: z.string().url().optional(),
    poster_url: z.string().url().optional(),
    trailer_url: z.string().url().optional(),
    video_url: z.string().url().optional(),
    duration_seconds: z.number().positive().optional(),
    release_date: z.string().datetime().optional(),
    rating: z.enum(['G', 'PG', 'PG-13', 'R', 'NC-17']).optional(),
    genre: z.string().optional(),
    language: z.string().length(2).optional(),
    country: z.string().optional(),
    is_premium: z.boolean().optional(),
    is_featured: z.boolean().optional(),
    is_active: z.boolean().optional(),
    category_ids: z.array(z.string().uuid()).optional(),
  }),
});

// Public routes
router.get('/', generalLimiter, videoController.getVideos);
router.get('/featured', generalLimiter, videoController.getFeaturedVideos);
router.get('/search', generalLimiter, videoController.searchVideos);
router.get('/category/:categoryId', generalLimiter, videoController.getVideosByCategory);
router.get('/:id', generalLimiter, optionalAuth, videoController.getVideo);
router.get('/:id/stream', generalLimiter, optionalAuth, videoController.getVideoStream);

// Protected routes (admin only - would need admin middleware)
router.post('/', authenticate, validate(createVideoSchema), videoController.createVideo);
router.put('/:id', authenticate, validate(updateVideoSchema), videoController.updateVideo);
router.delete('/:id', authenticate, videoController.deleteVideo);

export default router;
