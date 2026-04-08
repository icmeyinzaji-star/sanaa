"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const validate_1 = require("../middleware/validate");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const createVideoSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required'),
        slug: zod_1.z.string().min(1, 'Slug is required'),
        description: zod_1.z.string().optional(),
        thumbnail_url: zod_1.z.string().url().optional(),
        poster_url: zod_1.z.string().url().optional(),
        trailer_url: zod_1.z.string().url().optional(),
        video_url: zod_1.z.string().url().optional(),
        duration_seconds: zod_1.z.number().positive().optional(),
        release_date: zod_1.z.string().datetime().optional(),
        rating: zod_1.z.enum(['G', 'PG', 'PG-13', 'R', 'NC-17']).optional(),
        genre: zod_1.z.string().optional(),
        language: zod_1.z.string().length(2).optional(),
        country: zod_1.z.string().optional(),
        is_premium: zod_1.z.boolean().optional(),
        is_featured: zod_1.z.boolean().optional(),
        category_ids: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    }),
});
const updateVideoSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        thumbnail_url: zod_1.z.string().url().optional(),
        poster_url: zod_1.z.string().url().optional(),
        trailer_url: zod_1.z.string().url().optional(),
        video_url: zod_1.z.string().url().optional(),
        duration_seconds: zod_1.z.number().positive().optional(),
        release_date: zod_1.z.string().datetime().optional(),
        rating: zod_1.z.enum(['G', 'PG', 'PG-13', 'R', 'NC-17']).optional(),
        genre: zod_1.z.string().optional(),
        language: zod_1.z.string().length(2).optional(),
        country: zod_1.z.string().optional(),
        is_premium: zod_1.z.boolean().optional(),
        is_featured: zod_1.z.boolean().optional(),
        is_active: zod_1.z.boolean().optional(),
        category_ids: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    }),
});
router.get('/', rateLimiter_1.generalLimiter, controllers_1.videoController.getVideos);
router.get('/featured', rateLimiter_1.generalLimiter, controllers_1.videoController.getFeaturedVideos);
router.get('/search', rateLimiter_1.generalLimiter, controllers_1.videoController.searchVideos);
router.get('/category/:categoryId', rateLimiter_1.generalLimiter, controllers_1.videoController.getVideosByCategory);
router.get('/:id', rateLimiter_1.generalLimiter, auth_1.optionalAuth, controllers_1.videoController.getVideo);
router.get('/:id/stream', rateLimiter_1.generalLimiter, auth_1.optionalAuth, controllers_1.videoController.getVideoStream);
router.post('/', auth_1.authenticate, (0, validate_1.validate)(createVideoSchema), controllers_1.videoController.createVideo);
router.put('/:id', auth_1.authenticate, (0, validate_1.validate)(updateVideoSchema), controllers_1.videoController.updateVideo);
router.delete('/:id', auth_1.authenticate, controllers_1.videoController.deleteVideo);
exports.default = router;
//# sourceMappingURL=videoRoutes.js.map