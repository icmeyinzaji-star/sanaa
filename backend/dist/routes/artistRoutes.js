"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const artistController_1 = require("../controllers/artistController");
const artistService_1 = require("../services/artistService");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.get('/', rateLimiter_1.apiLimiter, artistController_1.getArtists);
router.get('/featured', rateLimiter_1.apiLimiter, artistController_1.getFeaturedArtists);
router.get('/search', rateLimiter_1.apiLimiter, artistController_1.searchArtists);
router.get('/:id', rateLimiter_1.apiLimiter, artistController_1.getArtistById);
router.use(auth_1.authenticate);
router.get('/me/profile', rateLimiter_1.apiLimiter, artistController_1.getMyArtistProfile);
router.post('/', rateLimiter_1.apiLimiter, artistController_1.createArtistProfile);
router.put('/:id', rateLimiter_1.apiLimiter, artistController_1.updateArtistProfile);
router.get('/:id/dashboard', rateLimiter_1.apiLimiter, artistController_1.getArtistDashboardStats);
router.get('/:id/earnings', rateLimiter_1.apiLimiter, artistController_1.getArtistEarnings);
router.get('/:id/tracks', rateLimiter_1.apiLimiter, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const tracks = await artistService_1.artistService.getArtistTracks(id);
    res.json({
        success: true,
        data: tracks,
        message: 'Artist tracks retrieved successfully',
    });
}));
exports.default = router;
//# sourceMappingURL=artistRoutes.js.map