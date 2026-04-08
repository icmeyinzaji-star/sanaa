"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectAudio = exports.approveAudio = exports.searchAudio = exports.getAudioByArtist = exports.getAudioByCategory = exports.getTrendingAudio = exports.getNewReleases = exports.getFeaturedAudio = exports.getAudioList = exports.deleteAudio = exports.updateAudio = exports.createAudio = exports.updateListenProgress = exports.trackAudioPlay = exports.streamAudio = exports.getAudioBySlug = exports.getAudioById = void 0;
const audioService_1 = require("../services/audioService");
const streamingService_1 = require("../services/streamingService");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
exports.getAudioById = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const audio = await audioService_1.audioService.getAudioById(id);
    res.json({
        success: true,
        data: audio,
        message: 'Audio retrieved successfully',
    });
});
exports.getAudioBySlug = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { slug } = req.params;
    const audio = await audioService_1.audioService.getAudioBySlug(slug);
    res.json({
        success: true,
        data: audio,
        message: 'Audio retrieved successfully',
    });
});
exports.streamAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    const audio = await audioService_1.audioService.getAudioById(id);
    if (!audio.is_published) {
        throw new errorHandler_1.NotFoundError('Audio not available for streaming');
    }
    try {
        await audioService_1.audioService.incrementPlayCount(id);
    }
    catch (e) {
        logger_1.logger.error('Error incrementing play count:', e);
    }
    try {
        if (userId) {
            try {
                await streamingService_1.streamingService.trackStream(userId, id, 'audio', 0, audio.duration_seconds || 0, req.headers['x-device-type'] || 'web');
            }
            catch (e) {
                logger_1.logger.error('Error tracking stream:', e);
            }
        }
    }
    catch (e) {
        logger_1.logger.error('Error in stream tracking block:', e);
    }
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const proxyUrl = `${baseUrl}/api/v1/audio-proxy?url=${encodeURIComponent(audio.file_url)}`;
    res.json({
        success: true,
        data: {
            audio_url: proxyUrl,
        },
        message: 'Audio stream URL retrieved successfully',
    });
});
exports.trackAudioPlay = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    const { duration_listened_seconds = 0, total_duration_seconds = 0, device_type = 'web' } = req.body;
    if (!userId) {
        res.json({
            success: true,
            data: null,
            message: 'Track audio play skipped - not authenticated',
        });
        return;
    }
    try {
        await streamingService_1.streamingService.trackStream(userId, id, 'audio', duration_listened_seconds, total_duration_seconds, device_type);
    }
    catch (e) {
        logger_1.logger.error('Error in trackAudioPlay:', e);
    }
    res.json({
        success: true,
        data: null,
        message: 'Audio play event tracked successfully',
    });
});
exports.updateListenProgress = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    const { listened_duration_seconds = 0, total_duration_seconds } = req.body;
    if (!userId) {
        res.json({
            success: true,
            data: null,
            message: 'Listen progress skipped - not authenticated',
        });
        return;
    }
    try {
        await streamingService_1.streamingService.updateListenHistory(userId, id, listened_duration_seconds, total_duration_seconds);
    }
    catch (e) {
        logger_1.logger.error('Error updating listen progress:', e);
    }
    res.json({
        success: true,
        data: null,
        message: 'Listen progress updated successfully',
    });
});
exports.createAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { artist_id, ...audioData } = req.body;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const audio = await audioService_1.audioService.createAudio(artist_id, userId, audioData);
    res.status(201).json({
        success: true,
        data: audio,
        message: 'Audio content created successfully',
    });
});
exports.updateAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const updates = req.body;
    const audio = await audioService_1.audioService.updateAudio(id, userId, updates);
    res.json({
        success: true,
        data: audio,
        message: 'Audio content updated successfully',
    });
});
exports.deleteAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    await audioService_1.audioService.deleteAudio(id, userId);
    res.json({
        success: true,
        message: 'Audio content deleted successfully',
    });
});
exports.getAudioList = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const artistId = req.query.artist_id;
    const genre = req.query.genre;
    const isPremium = req.query.is_premium === 'true' ? true : undefined;
    const isFeatured = req.query.is_featured === 'true' ? true : undefined;
    const isApproved = req.query.is_approved === 'true' ? true : undefined;
    const isPublished = req.query.is_published === 'false' ? false : true;
    const search = req.query.search;
    const filters = { is_published: isPublished };
    if (artistId)
        filters.artist_id = artistId;
    if (genre)
        filters.genre = genre;
    if (isPremium !== undefined)
        filters.is_premium = isPremium;
    if (isFeatured !== undefined)
        filters.is_featured = isFeatured;
    if (isApproved !== undefined)
        filters.is_approved = isApproved;
    if (search)
        filters.search = search;
    const result = await audioService_1.audioService.getAudioList(page, limit, filters);
    res.json({
        success: true,
        data: result.audio,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Audio list retrieved successfully',
    });
});
exports.getFeaturedAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const limit = parseInt(req.query.limit) || 20;
    const audio = await audioService_1.audioService.getFeaturedAudio(limit);
    res.json({
        success: true,
        data: audio,
        message: 'Featured audio retrieved successfully',
    });
});
exports.getNewReleases = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const limit = parseInt(req.query.limit) || 20;
    const audio = await audioService_1.audioService.getNewReleases(limit);
    res.json({
        success: true,
        data: audio,
        message: 'New releases retrieved successfully',
    });
});
exports.getTrendingAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const limit = parseInt(req.query.limit) || 20;
    const audio = await audioService_1.audioService.getTrendingAudio(limit);
    res.json({
        success: true,
        data: audio,
        message: 'Trending audio retrieved successfully',
    });
});
exports.getAudioByCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { categorySlug } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await audioService_1.audioService.getAudioByCategory(categorySlug, page, limit);
    res.json({
        success: true,
        data: result.audio,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Audio by category retrieved successfully',
    });
});
exports.getAudioByArtist = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { artistId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await audioService_1.audioService.getAudioByArtist(artistId, page, limit);
    res.json({
        success: true,
        data: result.audio,
        pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
        },
        message: 'Audio by artist retrieved successfully',
    });
});
exports.searchAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { q } = req.query;
    const limit = parseInt(req.query.limit) || 20;
    if (!q) {
        throw new Error('Search query is required');
    }
    const audio = await audioService_1.audioService.searchAudio(q, limit);
    res.json({
        success: true,
        data: audio,
        message: 'Audio search completed successfully',
    });
});
exports.approveAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const audio = await audioService_1.audioService.approveAudio(id, userId);
    res.json({
        success: true,
        data: audio,
        message: 'Audio approved successfully',
    });
});
exports.rejectAudio = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    await audioService_1.audioService.rejectAudio(id, userId);
    res.json({
        success: true,
        message: 'Audio rejected successfully',
    });
});
exports.default = {
    getAudioById: exports.getAudioById,
    getAudioBySlug: exports.getAudioBySlug,
    streamAudio: exports.streamAudio,
    trackAudioPlay: exports.trackAudioPlay,
    updateListenProgress: exports.updateListenProgress,
    createAudio: exports.createAudio,
    updateAudio: exports.updateAudio,
    deleteAudio: exports.deleteAudio,
    getAudioList: exports.getAudioList,
    getFeaturedAudio: exports.getFeaturedAudio,
    getNewReleases: exports.getNewReleases,
    getTrendingAudio: exports.getTrendingAudio,
    getAudioByCategory: exports.getAudioByCategory,
    getAudioByArtist: exports.getAudioByArtist,
    searchAudio: exports.searchAudio,
    approveAudio: exports.approveAudio,
    rejectAudio: exports.rejectAudio,
};
//# sourceMappingURL=audioController.js.map