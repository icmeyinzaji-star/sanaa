"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearWatchHistory = exports.clearListenHistory = exports.getUserStreamingStats = exports.getStreamAnalytics = exports.getWatchHistory = exports.getListenHistory = exports.getContinueWatching = exports.getContinueListening = exports.updateWatchHistory = exports.updateListenHistory = exports.trackStream = void 0;
const streamingService_1 = require("../services/streamingService");
const errorHandler_1 = require("../middleware/errorHandler");
exports.trackStream = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { content_id, content_type, duration_listened, total_duration, device_type } = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const ipAddress = req.ip;
    const userAgent = req.get('user-agent');
    const stream = await streamingService_1.streamingService.trackStream(userId, content_id, content_type, duration_listened, total_duration, device_type, ipAddress, userAgent);
    res.json({
        success: true,
        data: stream,
        message: 'Stream tracked successfully',
    });
});
exports.updateListenHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { audio_id, listened_duration, total_duration } = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const history = await streamingService_1.streamingService.updateListenHistory(userId, audio_id, listened_duration, total_duration);
    res.json({
        success: true,
        data: history,
        message: 'Listen history updated successfully',
    });
});
exports.updateWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { video_id, watched_duration, total_duration } = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const history = await streamingService_1.streamingService.updateWatchHistory(userId, video_id, watched_duration, total_duration);
    res.json({
        success: true,
        data: history,
        message: 'Watch history updated successfully',
    });
});
exports.getContinueListening = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        res.json({
            success: true,
            data: [],
            message: 'Continue listening retrieved successfully',
        });
        return;
    }
    const continueListening = await streamingService_1.streamingService.getContinueListening(userId, limit);
    res.json({
        success: true,
        data: continueListening,
        message: 'Continue listening retrieved successfully',
    });
});
exports.getContinueWatching = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const continueWatching = await streamingService_1.streamingService.getContinueWatching(userId, limit);
    res.json({
        success: true,
        data: continueWatching,
        message: 'Continue watching retrieved successfully',
    });
});
exports.getListenHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const result = await streamingService_1.streamingService.getListenHistory(userId, page, limit);
    res.json({
        success: true,
        data: result.history,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Listen history retrieved successfully',
    });
});
exports.getWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const result = await streamingService_1.streamingService.getWatchHistory(userId, page, limit);
    res.json({
        success: true,
        data: result.history,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Watch history retrieved successfully',
    });
});
exports.getStreamAnalytics = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { content_id, content_type } = req.params;
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const analytics = await streamingService_1.streamingService.getStreamAnalytics(content_id, content_type, startDate, endDate);
    res.json({
        success: true,
        data: analytics,
        message: 'Stream analytics retrieved successfully',
    });
});
exports.getUserStreamingStats = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const stats = await streamingService_1.streamingService.getUserStreamingStats(userId);
    res.json({
        success: true,
        data: stats,
        message: 'User streaming stats retrieved successfully',
    });
});
exports.clearListenHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    await streamingService_1.streamingService.clearListenHistory(userId);
    res.json({
        success: true,
        message: 'Listen history cleared successfully',
    });
});
exports.clearWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    await streamingService_1.streamingService.clearWatchHistory(userId);
    res.json({
        success: true,
        message: 'Watch history cleared successfully',
    });
});
exports.default = {
    trackStream: exports.trackStream,
    updateListenHistory: exports.updateListenHistory,
    updateWatchHistory: exports.updateWatchHistory,
    getContinueListening: exports.getContinueListening,
    getContinueWatching: exports.getContinueWatching,
    getListenHistory: exports.getListenHistory,
    getWatchHistory: exports.getWatchHistory,
    getStreamAnalytics: exports.getStreamAnalytics,
    getUserStreamingStats: exports.getUserStreamingStats,
    clearListenHistory: exports.clearListenHistory,
    clearWatchHistory: exports.clearWatchHistory,
};
//# sourceMappingURL=streamingController.js.map