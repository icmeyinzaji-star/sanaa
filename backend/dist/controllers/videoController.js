"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getVideoStream = exports.deleteVideo = exports.updateVideo = exports.createVideo = exports.searchVideos = exports.getVideosByCategory = exports.getVideo = exports.getFeaturedVideos = exports.getVideos = void 0;
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
exports.getVideos = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const { data: videos, error } = await database_1.db.query('video_details', {
        orderBy: { column: sortBy, ascending: sortOrder === 'asc' },
        limit: Number(limit),
        offset,
    });
    if (error) {
        logger_1.logger.error('Error fetching videos:', error);
        throw new Error('Failed to fetch videos');
    }
    const { count } = await database_1.db.count('videos', { is_active: true });
    const response = {
        data: videos || [],
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total: count || 0,
            totalPages: Math.ceil((count || 0) / Number(limit)),
        },
    };
    res.json({
        success: true,
        data: response,
    });
});
exports.getFeaturedVideos = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { limit = 10 } = req.query;
    const { data: videos, error } = await database_1.db.query('video_details', {
        filters: { is_featured: true },
        orderBy: { column: 'created_at', ascending: false },
        limit: Number(limit),
    });
    if (error) {
        logger_1.logger.error('Error fetching featured videos:', error);
        throw new Error('Failed to fetch featured videos');
    }
    res.json({
        success: true,
        data: videos || [],
    });
});
exports.getVideo = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    let { data: video, error } = await database_1.db.getById('video_details', id);
    if (!video) {
        const { data: videos } = await database_1.db.query('video_details', {
            filters: { slug: id },
            limit: 1,
        });
        video = videos?.[0] ?? null;
    }
    if (!video) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    if (!video.is_active) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    const { data: qualities } = await database_1.db.query('video_qualities', {
        filters: { video_id: video.id },
    });
    res.json({
        success: true,
        data: {
            ...video,
            qualities: qualities || [],
        },
    });
});
exports.getVideosByCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { categoryId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const { data: videoCategories, error } = await database_1.db.query('video_categories', {
        filters: { category_id: categoryId },
        limit: Number(limit),
        offset,
    });
    if (error) {
        logger_1.logger.error('Error fetching videos by category:', error);
        throw new Error('Failed to fetch videos');
    }
    const videoIds = videoCategories?.map((vc) => vc.video_id) || [];
    const videos = [];
    for (const videoId of videoIds) {
        const { data: video } = await database_1.db.getById('video_details', videoId);
        if (video && video.is_active) {
            videos.push(video);
        }
    }
    const { count } = await database_1.db.count('video_categories', { category_id: categoryId });
    const response = {
        data: videos,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total: count || 0,
            totalPages: Math.ceil((count || 0) / Number(limit)),
        },
    };
    res.json({
        success: true,
        data: response,
    });
});
exports.searchVideos = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { q, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    if (!q) {
        throw new Error('Search query is required');
    }
    const { data: videos, error } = await database_1.db.search('video_details', 'title', q, {
        limit: Number(limit),
    });
    if (error) {
        logger_1.logger.error('Error searching videos:', error);
        throw new Error('Failed to search videos');
    }
    const activeVideos = videos?.filter((v) => v.is_active) || [];
    res.json({
        success: true,
        data: activeVideos,
    });
});
exports.createVideo = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const videoData = req.body;
    const { data: video, error } = await database_1.db.insert('videos', {
        title: videoData.title,
        slug: videoData.slug,
        description: videoData.description,
        thumbnail_url: videoData.thumbnail_url,
        poster_url: videoData.poster_url,
        trailer_url: videoData.trailer_url,
        video_url: videoData.video_url,
        duration_seconds: videoData.duration_seconds,
        release_date: videoData.release_date,
        rating: videoData.rating,
        genre: videoData.genre,
        language: videoData.language || 'fr',
        country: videoData.country || 'DR Congo',
        is_premium: videoData.is_premium || false,
        is_featured: videoData.is_featured || false,
    });
    if (error || !video) {
        logger_1.logger.error('Error creating video:', error);
        throw new Error('Failed to create video');
    }
    if (videoData.category_ids && videoData.category_ids.length > 0) {
        const categoryInserts = videoData.category_ids.map((categoryId) => ({
            video_id: video.id,
            category_id: categoryId,
        }));
        await database_1.db.insertMany('video_categories', categoryInserts);
    }
    res.status(201).json({
        success: true,
        data: video,
        message: 'Video created successfully',
    });
});
exports.updateVideo = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const updateData = req.body;
    const { data: existingVideo } = await database_1.db.getById('videos', id);
    if (!existingVideo) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    const { data: video, error } = await database_1.db.update('videos', id, {
        ...updateData,
        updated_at: new Date(),
    });
    if (error || !video) {
        logger_1.logger.error('Error updating video:', error);
        throw new Error('Failed to update video');
    }
    if (updateData.category_ids) {
        await database_1.db.delete('video_categories', id);
        if (updateData.category_ids.length > 0) {
            const categoryInserts = updateData.category_ids.map((categoryId) => ({
                video_id: id,
                category_id: categoryId,
            }));
            await database_1.db.insertMany('video_categories', categoryInserts);
        }
    }
    res.json({
        success: true,
        data: video,
        message: 'Video updated successfully',
    });
});
exports.deleteVideo = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const { data: existingVideo } = await database_1.db.getById('videos', id);
    if (!existingVideo) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    const { error } = await database_1.db.update('videos', id, {
        is_active: false,
        updated_at: new Date(),
    });
    if (error) {
        logger_1.logger.error('Error deleting video:', error);
        throw new Error('Failed to delete video');
    }
    res.json({
        success: true,
        message: 'Video deleted successfully',
    });
});
exports.getVideoStream = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const { quality = '720p' } = req.query;
    const user = req.user;
    const { data: video } = await database_1.db.getById('videos', id);
    if (!video || !video.is_active) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    if (video.is_premium) {
        if (!user) {
            throw new errorHandler_1.ForbiddenError('Authentication required for premium content');
        }
        const { data: subscription } = await database_1.db.query('active_subscriptions', {
            filters: { user_id: user.id },
            limit: 1,
        });
        if (!subscription || subscription.length === 0) {
            throw new errorHandler_1.ForbiddenError('Active subscription required for premium content');
        }
    }
    const { data: qualities } = await database_1.db.query('video_qualities', {
        filters: { video_id: id, quality },
        limit: 1,
    });
    const qualityList = qualities || [];
    if (qualityList.length === 0) {
        res.json({
            success: true,
            data: {
                url: video.video_url,
                quality,
                duration: video.duration_seconds,
            },
        });
        return;
    }
    res.json({
        success: true,
        data: {
            url: qualityList[0].url,
            quality,
            duration: video.duration_seconds,
            fileSize: qualityList[0].file_size_bytes,
        },
    });
});
exports.default = {
    getVideos: exports.getVideos,
    getFeaturedVideos: exports.getFeaturedVideos,
    getVideo: exports.getVideo,
    getVideosByCategory: exports.getVideosByCategory,
    searchVideos: exports.searchVideos,
    createVideo: exports.createVideo,
    updateVideo: exports.updateVideo,
    deleteVideo: exports.deleteVideo,
    getVideoStream: exports.getVideoStream,
};
//# sourceMappingURL=videoController.js.map