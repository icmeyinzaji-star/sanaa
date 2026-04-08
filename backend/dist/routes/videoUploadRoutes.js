"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
const localStorageService_1 = require("../services/localStorageService");
const index_1 = require("../config/index");
const router = (0, express_1.Router)();
const uploadsDir = path_1.default.join(process.cwd(), index_1.config.storage.local.uploadsDir, 'videos');
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
        const uniqueId = (0, uuid_1.v4)();
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        cb(null, `${uniqueId}${ext}`);
    },
});
const videoFileFilter = (_req, file, cb) => {
    if (file.fieldname !== 'video') {
        cb(null, true);
        return;
    }
    const allowedVideoExts = /\.(mp4|webm|mov|avi|mkv|m4v)$/i;
    const ext = path_1.default.extname(file.originalname).toLowerCase();
    const allowedMimes = [
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-msvideo',
        'video/x-matroska',
        'video/x-m4v',
    ];
    const isAllowedExt = allowedVideoExts.test(ext);
    const isAllowedMime = allowedMimes.includes(file.mimetype);
    if (isAllowedExt || isAllowedMime) {
        cb(null, true);
    }
    else {
        cb(new Error(`Invalid video format: ${ext}. Allowed: mp4, webm, mov, avi, mkv, m4v`), false);
    }
};
const uploadVideo = (0, multer_1.default)({
    storage,
    fileFilter: videoFileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024,
        fieldSize: 500 * 1024 * 1024,
    },
});
const MAX_FILE_SIZE = 500 * 1024 * 1024;
router.use(auth_1.authenticate);
router.post('/upload', rateLimiter_1.uploadLimiter, uploadVideo.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
]), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const files = req.files;
    const { title, description, country, } = req.body;
    if (!files?.video) {
        throw new errorHandler_1.ValidationError('Video file is required');
    }
    if (!title) {
        throw new errorHandler_1.ValidationError('Title is required');
    }
    const videoFile = files.video[0];
    const thumbnailFile = files.thumbnail?.[0];
    logger_1.logger.info('Processing video upload', {
        userId,
        title,
        videoSize: videoFile.size,
        videoMimeType: videoFile.mimetype,
    });
    const validation = localStorageService_1.storageService.validateFile(videoFile);
    if (!validation.valid) {
        throw new errorHandler_1.ValidationError(validation.error || 'Invalid file');
    }
    const { data: artistProfile } = await database_1.supabase
        .from('artists')
        .select('id, stage_name, user_id')
        .eq('user_id', userId)
        .single();
    let artistId = artistProfile?.id;
    if (!artistId) {
        const { data: productionHouse } = await database_1.supabase
            .from('production_houses')
            .select('id')
            .eq('user_id', userId)
            .single();
        artistId = productionHouse?.id;
    }
    if (!artistId) {
        throw new errorHandler_1.ValidationError('No artist or production house profile found. Please create one first.');
    }
    let videoUrl = '';
    let thumbnailUrl = '';
    try {
        logger_1.logger.info('Uploading video to local storage...');
        const result = await localStorageService_1.storageService.upload(videoFile, {
            folder: `artists/${artistId}`,
        });
        videoUrl = result.url;
        logger_1.logger.info('Video uploaded:', videoUrl);
        if (thumbnailFile) {
            const thumbPath = `thumbnails/${(0, uuid_1.v4)()}${path_1.default.extname(thumbnailFile.originalname)}`;
            const { error: thumbError } = await database_1.supabase.storage
                .from('videos')
                .upload(thumbPath, fs_1.default.createReadStream(thumbnailFile.path), {
                contentType: thumbnailFile.mimetype,
                cacheControl: 'public, max-age=31536000',
            });
            if (!thumbError) {
                thumbnailUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/videos/${thumbPath}`;
            }
        }
        logger_1.logger.info('All files uploaded successfully', { videoUrl, thumbnailUrl });
    }
    catch (storageError) {
        logger_1.logger.error('Storage error:', storageError);
        throw new Error(`Failed to upload: ${storageError.message}`);
    }
    try {
        const { data: video, error: dbError } = await database_1.supabase
            .from('videos')
            .insert({
            artist_id: artistId,
            title,
            description,
            file_url: videoUrl,
            thumbnail_url: thumbnailUrl,
            country_code: country || null,
            is_published: false,
        })
            .select()
            .single();
        if (dbError) {
            logger_1.logger.error('Database error creating video:', dbError);
            throw new Error(`Failed to save video record: ${dbError.message}`);
        }
        logger_1.logger.info('Video created successfully', {
            videoId: video?.id,
            videoUrl,
        });
        res.status(201).json({
            success: true,
            data: video,
            message: 'Video uploaded successfully.',
        });
    }
    catch (error) {
        logger_1.logger.error('Error creating video record:', error);
        throw new Error(`Failed to create video record: ${error.message}`);
    }
}));
router.get('/upload/status/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = req.user?.id;
    const { data: video, error } = await database_1.supabase
        .from('videos')
        .select('*, artists(stage_name)')
        .eq('id', id)
        .single();
    if (error || !video) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    const { data: artist } = await database_1.supabase
        .from('artists')
        .select('user_id')
        .eq('id', video.artist_id)
        .single();
    if (artist?.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('Not authorized to view this video');
    }
    res.json({
        success: true,
        data: {
            id: video.id,
            title: video.title,
            status: video.is_published ? 'published' : 'pending',
            created_at: video.created_at,
        },
    });
}));
router.get('/my-videos', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const { data: artist } = await database_1.supabase
        .from('artists')
        .select('id')
        .eq('user_id', userId)
        .single();
    if (!artist) {
        res.json({
            success: true,
            data: {
                videos: [],
                pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
            },
        });
        return;
    }
    const { data: videos, error } = await database_1.supabase
        .from('videos')
        .select('*', { count: 'exact' })
        .eq('artist_id', artist.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + Number(limit) - 1);
    if (error) {
        throw new Error('Failed to fetch videos');
    }
    const { count } = await database_1.supabase
        .from('videos')
        .select('*', { count: 'exact', head: true })
        .eq('artist_id', artist.id);
    res.json({
        success: true,
        data: {
            videos: videos || [],
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: count || 0,
                totalPages: Math.ceil((count || 0) / Number(limit)),
            },
        },
    });
}));
router.delete('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const userId = req.user?.id;
    const { data: video, error: fetchError } = await database_1.supabase
        .from('videos')
        .select('*, artists(user_id)')
        .eq('id', id)
        .single();
    if (fetchError || !video) {
        throw new errorHandler_1.NotFoundError('Video not found');
    }
    if (video.artists?.user_id !== userId) {
        throw new errorHandler_1.ForbiddenError('Not authorized to delete this video');
    }
    try {
        if (video.file_url) {
            const urlPath = video.file_url.split('/uploads/')[1];
            if (urlPath) {
                await localStorageService_1.storageService.delete(urlPath);
            }
        }
    }
    catch (storageError) {
        logger_1.logger.warn('Error deleting files from storage:', storageError);
    }
    try {
        if (video.thumbnail_url && video.thumbnail_url.includes('storage/v1/object')) {
            const thumbPath = video.thumbnail_url.split('/storage/v1/object/public/videos/')[1];
            if (thumbPath) {
                await database_1.supabase.storage.from('videos').remove([thumbPath]);
            }
        }
    }
    catch (storageError) {
        logger_1.logger.warn('Error deleting thumbnail from Supabase:', storageError);
    }
    const { error: deleteError } = await database_1.supabase
        .from('videos')
        .delete()
        .eq('id', id);
    if (deleteError) {
        throw new Error('Failed to delete video');
    }
    res.json({
        success: true,
        message: 'Video deleted successfully',
    });
}));
router.get('/upload-config', (0, errorHandler_1.asyncHandler)(async (_req, res) => {
    res.json({
        success: true,
        data: {
            max_file_size: MAX_FILE_SIZE,
            max_file_size_display: '500MB',
            storage_provider: 'local',
            allowed_formats: ['mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v'],
            max_thumbnail_size: 10 * 1024 * 1024,
        },
    });
}));
exports.default = router;
//# sourceMappingURL=videoUploadRoutes.js.map