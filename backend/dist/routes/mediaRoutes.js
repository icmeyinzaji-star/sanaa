"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const storageService_1 = require("../services/storageService");
const mediaProcessor_1 = require("../services/mediaProcessor");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const errorHandler_1 = require("../middleware/errorHandler");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 * 1024,
    },
});
router.use(auth_1.authenticate);
router.use(rateLimiter_1.apiLimiter);
const ALLOWED_AUDIO_FORMATS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'];
const ALLOWED_IMAGE_FORMATS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const ALLOWED_VIDEO_FORMATS = ['.mp4', '.webm', '.mov', '.avi'];
const MAX_AUDIO_SIZE = 100 * 1024 * 1024;
const MAX_VIDEO_SIZE = 5 * 1024 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const getFileExtension = (filename) => {
    return path_1.default.extname(filename).toLowerCase();
};
const validateFile = (filename, allowedFormats, maxSize) => {
    const ext = getFileExtension(filename);
    if (!allowedFormats.includes(ext)) {
        throw new errorHandler_1.ValidationError(`Invalid file format. Allowed: ${allowedFormats.join(', ')}`);
    }
};
const generateStoragePath = (type, artistId, id) => {
    return `${type}/${artistId}/${id}`;
};
router.post('/audio', upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverArt', maxCount: 1 }
]), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const { title, description, genre, artist_id, duration_seconds } = req.body;
    if (!title) {
        throw new errorHandler_1.ValidationError('Title is required');
    }
    const files = req.files;
    const audioFile = files?.audio?.[0];
    if (!audioFile) {
        throw new errorHandler_1.ValidationError('Audio file is required');
    }
    validateFile(audioFile.originalname, ALLOWED_AUDIO_FORMATS, MAX_AUDIO_SIZE);
    const audioBuffer = audioFile.buffer;
    const coverArtFile = files?.coverArt?.[0];
    let artistId = artist_id || req.body.artistId;
    if (!artistId) {
        const { data: artistProfile } = await database_1.supabase
            .from('artists')
            .select('id')
            .eq('user_id', userId)
            .single();
        if (artistProfile) {
            artistId = artistProfile.id;
        }
    }
    if (!artistId) {
        throw new errorHandler_1.ValidationError('No artist profile found. Please create one first.');
    }
    const trackId = (0, uuid_1.v4)();
    const folder = generateStoragePath('audio', artistId, trackId);
    let audioUrl;
    let coverArtUrl;
    try {
        const audioFileResult = await storageService_1.storageService.upload(audioBuffer, {
            bucket: 'audio',
            folder,
            contentType: audioFile.mimetype || 'audio/mpeg',
            maxSize: MAX_AUDIO_SIZE,
        });
        audioUrl = audioFileResult.url;
        if (coverArtFile) {
            const coverFileResult = await storageService_1.storageService.upload(coverArtFile.buffer, {
                bucket: 'images',
                folder: `thumbnails/${trackId}`,
                contentType: coverArtFile.mimetype || 'image/jpeg',
                maxSize: MAX_IMAGE_SIZE,
            });
            coverArtUrl = coverFileResult.url;
        }
        logger_1.logger.info('Audio uploaded successfully', {
            trackId,
            artistId,
            title,
            audioUrl,
            coverArtUrl,
        });
    }
    catch (error) {
        logger_1.logger.error('Storage upload error:', error);
        throw new errorHandler_1.ValidationError('Failed to upload media. Please try again.');
    }
    const mediaInfo = await mediaProcessor_1.mediaProcessor.getMediaInfo(audioBuffer);
    const { data: audio, error } = await database_1.supabase
        .from('audio_tracks')
        .insert({
        artist_id: artistId,
        title,
        description,
        file_url: audioUrl,
        thumbnail_url: coverArtUrl,
        duration_seconds: duration_seconds ? parseInt(duration_seconds) : (mediaInfo.duration || 0),
        is_published: false,
    })
        .select()
        .single();
    if (error) {
        logger_1.logger.error('Database error:', error);
        throw new errorHandler_1.ValidationError('Failed to save audio record');
    }
    res.status(201).json({
        success: true,
        data: audio,
        message: 'Audio uploaded successfully',
    });
}));
router.post('/video', upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
]), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const { title, description, genre, artist_id, duration_seconds } = req.body;
    if (!title) {
        throw new errorHandler_1.ValidationError('Title is required');
    }
    const files = req.files;
    const videoFile = files?.video?.[0];
    if (!videoFile) {
        throw new errorHandler_1.ValidationError('Video file is required');
    }
    validateFile(videoFile.originalname, ALLOWED_VIDEO_FORMATS, MAX_VIDEO_SIZE);
    const videoBuffer = videoFile.buffer;
    const thumbnailFile = files?.thumbnail?.[0];
    let artistId = artist_id || req.body.artistId;
    if (!artistId) {
        const { data: artistProfile } = await database_1.supabase
            .from('artists')
            .select('id')
            .eq('user_id', userId)
            .single();
        if (artistProfile) {
            artistId = artistProfile.id;
        }
    }
    if (!artistId) {
        throw new errorHandler_1.ValidationError('No artist profile found. Please create one first.');
    }
    const videoId = (0, uuid_1.v4)();
    const folder = generateStoragePath('video', artistId, videoId);
    let videoUrl;
    let thumbnailUrl;
    try {
        const videoFileResult = await storageService_1.storageService.upload(videoBuffer, {
            bucket: 'videos',
            folder,
            contentType: videoFile.mimetype || 'video/mp4',
            maxSize: MAX_VIDEO_SIZE,
        });
        videoUrl = videoFileResult.url;
        if (thumbnailFile) {
            const thumbResult = await storageService_1.storageService.upload(thumbnailFile.buffer, {
                bucket: 'images',
                folder: `thumbnails/${videoId}`,
                contentType: thumbnailFile.mimetype || 'image/jpeg',
                maxSize: MAX_IMAGE_SIZE,
            });
            thumbnailUrl = thumbResult.url;
        }
        logger_1.logger.info('Video uploaded successfully', {
            videoId,
            artistId,
            title,
            videoUrl,
            thumbnailUrl,
        });
    }
    catch (error) {
        logger_1.logger.error('Storage upload error:', error);
        throw new errorHandler_1.ValidationError('Failed to upload media. Please try again.');
    }
    const mediaInfo = await mediaProcessor_1.mediaProcessor.getMediaInfo(videoBuffer);
    const { data: video, error } = await database_1.supabase
        .from('videos')
        .insert({
        artist_id: artistId,
        title,
        description,
        file_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        duration_seconds: duration_seconds ? parseInt(duration_seconds) : (mediaInfo.duration || 0),
        is_published: false,
    })
        .select()
        .single();
    if (error) {
        logger_1.logger.error('Database error:', error);
        throw new errorHandler_1.ValidationError('Failed to save video record');
    }
    res.status(201).json({
        success: true,
        data: video,
        message: 'Video uploaded successfully',
    });
}));
router.post('/image', upload.single('image'), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const { folder = 'general' } = req.body;
    const imageFile = req.file;
    if (!imageFile) {
        throw new errorHandler_1.ValidationError('Image file is required');
    }
    validateFile(imageFile.originalname, ALLOWED_IMAGE_FORMATS, MAX_IMAGE_SIZE);
    const imageBuffer = imageFile.buffer;
    const imageId = (0, uuid_1.v4)();
    try {
        const imageResult = await storageService_1.storageService.upload(imageBuffer, {
            bucket: 'images',
            folder: `${folder}/${imageId}`,
            contentType: imageFile.mimetype || 'image/jpeg',
            maxSize: MAX_IMAGE_SIZE,
        });
        res.status(201).json({
            success: true,
            data: {
                id: imageId,
                url: imageResult.url,
            },
            message: 'Image uploaded successfully',
        });
    }
    catch (error) {
        logger_1.logger.error('Image upload error:', error);
        throw new errorHandler_1.ValidationError('Failed to upload image');
    }
}));
router.get('/signed-url', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { path: filePath, bucket = 'audio', expiresIn = 3600, download = false } = req.query;
    if (!filePath || typeof filePath !== 'string') {
        throw new errorHandler_1.ValidationError('File path is required');
    }
    const signedUrl = await storageService_1.storageService.getSignedUrl(filePath, bucket, {
        expiresIn: parseInt(expiresIn) || 3600,
        download: download === 'true',
    });
    res.json({
        success: true,
        data: { signedUrl },
        message: 'Signed URL generated',
    });
}));
exports.default = router;
//# sourceMappingURL=mediaRoutes.js.map