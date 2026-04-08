"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getContinueWatching = exports.clearWatchHistory = exports.deleteWatchHistory = exports.updateWatchProgress = exports.getVideoProgress = exports.getWatchHistory = void 0;
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
exports.getWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: history, error } = await database_1.db.query('user_watch_progress', {
        filters: { user_id: userId },
        orderBy: { column: 'last_watched_at', ascending: false },
        limit: Number(limit),
        offset,
    });
    if (error) {
        logger_1.logger.error('Error fetching watch history:', error);
        throw new Error('Failed to fetch watch history');
    }
    const { count } = await database_1.db.count('watch_history', { user_id: userId });
    res.json({
        success: true,
        data: {
            items: history || [],
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: count || 0,
                totalPages: Math.ceil((count || 0) / Number(limit)),
            },
        },
    });
});
exports.getVideoProgress = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { videoId } = req.params;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: history, error } = await database_1.db.query('watch_history', {
        filters: { user_id: userId, video_id: videoId },
        limit: 1,
    });
    if (error) {
        logger_1.logger.error('Error fetching video progress:', error);
        throw new Error('Failed to fetch video progress');
    }
    if (!history || history.length === 0) {
        res.json({
            success: true,
            data: null,
            message: 'No watch history for this video',
        });
        return;
    }
    res.json({
        success: true,
        data: history[0],
    });
});
exports.updateWatchProgress = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { videoId } = req.params;
    const { watched_duration_seconds, total_duration_seconds } = req.body;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: video } = await database_1.db.getById('videos', videoId);
    if (!video) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    const progress_percentage = total_duration_seconds
        ? (watched_duration_seconds / total_duration_seconds) * 100
        : 0;
    const { data: existingHistory } = await database_1.db.query('watch_history', {
        filters: { user_id: userId, video_id: videoId },
        limit: 1,
    });
    let history;
    if (existingHistory && existingHistory.length > 0) {
        const { data: updatedHistory, error } = await database_1.db.update('watch_history', existingHistory[0].id, {
            watched_duration_seconds,
            total_duration_seconds,
            progress_percentage,
            last_watched_at: new Date(),
            updated_at: new Date(),
        });
        if (error) {
            logger_1.logger.error('Error updating watch history:', error);
            throw new Error('Failed to update watch history');
        }
        history = updatedHistory;
    }
    else {
        const { data: newHistory, error } = await database_1.db.insert('watch_history', {
            user_id: userId,
            video_id: videoId,
            watched_duration_seconds,
            total_duration_seconds,
            progress_percentage,
        });
        if (error) {
            logger_1.logger.error('Error creating watch history:', error);
            throw new Error('Failed to create watch history');
        }
        history = newHistory;
    }
    res.json({
        success: true,
        data: history,
        message: 'Watch progress updated successfully',
    });
});
exports.deleteWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: history } = await database_1.db.getById('watch_history', id);
    if (!history) {
        throw new errorHandler_1.NotFoundError('Watch history item not found');
    }
    if (history.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('You can only delete your own watch history');
    }
    const { error } = await database_1.db.delete('watch_history', id);
    if (error) {
        logger_1.logger.error('Error deleting watch history:', error);
        throw new Error('Failed to delete watch history');
    }
    res.json({
        success: true,
        message: 'Watch history item deleted successfully',
    });
});
exports.clearWatchHistory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { error } = await database_1.db.delete('watch_history', userId);
    if (error) {
        logger_1.logger.error('Error clearing watch history:', error);
        throw new Error('Failed to clear watch history');
    }
    res.json({
        success: true,
        message: 'Watch history cleared successfully',
    });
});
exports.getContinueWatching = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { limit = 10 } = req.query;
    if (!userId) {
        throw new errorHandler_1.ForbiddenError('Authentication required');
    }
    const { data: history, error } = await database_1.db.query('user_watch_progress', {
        filters: { user_id: userId },
        orderBy: { column: 'last_watched_at', ascending: false },
        limit: Number(limit),
    });
    if (error) {
        logger_1.logger.error('Error fetching continue watching:', error);
        throw new Error('Failed to fetch continue watching');
    }
    const continueWatching = history?.filter((item) => item.progress_percentage < 100) || [];
    res.json({
        success: true,
        data: continueWatching,
    });
});
exports.default = {
    getWatchHistory: exports.getWatchHistory,
    getVideoProgress: exports.getVideoProgress,
    updateWatchProgress: exports.updateWatchProgress,
    deleteWatchHistory: exports.deleteWatchHistory,
    clearWatchHistory: exports.clearWatchHistory,
    getContinueWatching: exports.getContinueWatching,
};
//# sourceMappingURL=watchHistoryController.js.map