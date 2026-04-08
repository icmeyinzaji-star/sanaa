"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const validate_1 = require("../middleware/validate");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const updateWatchProgressSchema = zod_1.z.object({
    body: zod_1.z.object({
        watched_duration_seconds: zod_1.z.number().min(0, 'Watched duration must be positive'),
        total_duration_seconds: zod_1.z.number().positive().optional(),
    }),
});
router.use(auth_1.authenticate);
router.get('/', rateLimiter_1.generalLimiter, controllers_1.watchHistoryController.getWatchHistory);
router.get('/continue-watching', rateLimiter_1.generalLimiter, controllers_1.watchHistoryController.getContinueWatching);
router.get('/:videoId', rateLimiter_1.generalLimiter, controllers_1.watchHistoryController.getVideoProgress);
router.put('/:videoId', (0, validate_1.validate)(updateWatchProgressSchema), controllers_1.watchHistoryController.updateWatchProgress);
router.delete('/:id', controllers_1.watchHistoryController.deleteWatchHistory);
router.delete('/', controllers_1.watchHistoryController.clearWatchHistory);
exports.default = router;
//# sourceMappingURL=watchHistoryRoutes.js.map