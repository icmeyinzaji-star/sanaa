"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getArtistEarnings = exports.searchArtists = exports.getFeaturedArtists = exports.getArtists = exports.getArtistDashboardStats = exports.updateArtistProfile = exports.createArtistProfile = exports.getMyArtistProfile = exports.getArtistById = void 0;
const artistService_1 = require("../services/artistService");
const errorHandler_1 = require("../middleware/errorHandler");
exports.getArtistById = (0, errorHandler_1.asyncHandler)(async (req, res, _next) => {
    const { id } = req.params;
    const artist = await artistService_1.artistService.getArtistById(id);
    res.json({
        success: true,
        data: artist,
        message: 'Artist retrieved successfully',
    });
});
exports.getMyArtistProfile = (0, errorHandler_1.asyncHandler)(async (req, res, _next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const artist = await artistService_1.artistService.getArtistByUserId(userId);
    if (!artist) {
        throw new errorHandler_1.NotFoundError('Artist profile not found');
    }
    res.json({
        success: true,
        data: artist,
        message: 'Artist profile retrieved successfully',
    });
});
exports.createArtistProfile = (0, errorHandler_1.asyncHandler)(async (req, res, _next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const artistData = req.body;
    const artist = await artistService_1.artistService.createArtist(userId, artistData);
    res.status(201).json({
        success: true,
        data: artist,
        message: 'Artist profile created successfully',
    });
});
exports.updateArtistProfile = (0, errorHandler_1.asyncHandler)(async (req, res, _next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const updates = req.body;
    const artist = await artistService_1.artistService.updateArtist(id, userId, updates);
    res.json({
        success: true,
        data: artist,
        message: 'Artist profile updated successfully',
    });
});
exports.getArtistDashboardStats = (0, errorHandler_1.asyncHandler)(async (req, res, _next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const stats = await artistService_1.artistService.getArtistDashboardStats(id);
    res.json({
        success: true,
        data: stats,
        message: 'Dashboard stats retrieved successfully',
    });
});
exports.getArtists = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const country = req.query.country;
    const genre = req.query.genre;
    const isVerified = req.query.is_verified === 'true' ? true : undefined;
    const filters = {};
    if (country)
        filters.country = country;
    if (genre)
        filters.genre = genre;
    if (isVerified !== undefined)
        filters.is_verified = isVerified;
    const result = await artistService_1.artistService.getArtists(page, limit, filters);
    res.json({
        success: true,
        data: result.artists,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Artists retrieved successfully',
    });
});
exports.getFeaturedArtists = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const limit = parseInt(req.query.limit) || 10;
    const artists = await artistService_1.artistService.getFeaturedArtists(limit);
    res.json({
        success: true,
        data: artists,
        message: 'Featured artists retrieved successfully',
    });
});
exports.searchArtists = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { q } = req.query;
    const limit = parseInt(req.query.limit) || 20;
    if (!q) {
        throw new Error('Search query is required');
    }
    const artists = await artistService_1.artistService.searchArtists(q, limit);
    res.json({
        success: true,
        data: artists,
        message: 'Artists search completed successfully',
    });
});
exports.getArtistEarnings = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const artist = await artistService_1.artistService.getArtistById(id);
    if (artist.user_id !== userId) {
        throw new errorHandler_1.UnauthorizedError('Not authorized to view these earnings');
    }
    const earnings = await artistService_1.artistService.getArtistEarnings(id, startDate, endDate);
    res.json({
        success: true,
        data: earnings,
        message: 'Artist earnings retrieved successfully',
    });
});
exports.default = {
    getArtistById: exports.getArtistById,
    getMyArtistProfile: exports.getMyArtistProfile,
    createArtistProfile: exports.createArtistProfile,
    updateArtistProfile: exports.updateArtistProfile,
    getArtistDashboardStats: exports.getArtistDashboardStats,
    getArtists: exports.getArtists,
    getFeaturedArtists: exports.getFeaturedArtists,
    searchArtists: exports.searchArtists,
    getArtistEarnings: exports.getArtistEarnings,
};
//# sourceMappingURL=artistController.js.map