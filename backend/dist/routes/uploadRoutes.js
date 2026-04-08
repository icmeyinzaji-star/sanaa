"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const upload_1 = require("../middleware/upload");
const audioService_1 = require("../services/audioService");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
const uuid_1 = require("uuid");
const audioUtils_1 = require("../utils/audioUtils");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use(rateLimiter_1.apiLimiter);
router.post('/audio', upload_1.uploadAudioFields, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new errorHandler_1.UnauthorizedError('Authentication required');
    }
    const files = req.files;
    const { title, description, genre, artist_id, duration_seconds, is_premium } = req.body;
    logger_1.logger.info('Upload request received', { userId, title, genre, files: Object.keys(files || {}) });
    if (!files?.audio) {
        logger_1.logger.error('No audio file in request');
        return res.status(400).json({
            success: false,
            message: 'Audio file is required',
        });
    }
    const audioFile = files.audio[0];
    const coverArtFile = files.coverArt ? files.coverArt[0] : null;
    logger_1.logger.info('Files received', {
        audioFile: audioFile?.filename,
        audioSize: audioFile?.buffer?.length,
        audioMimetype: audioFile?.mimetype,
        coverArtFile: coverArtFile?.filename,
        coverArtSize: coverArtFile?.buffer?.length
    });
    let audioUrl;
    let coverArtUrl;
    const tempDir = path_1.default.join(__dirname, '../../../uploads/temp');
    if (!fs_1.default.existsSync(tempDir)) {
        fs_1.default.mkdirSync(tempDir, { recursive: true });
    }
    const tempFilePath = path_1.default.join(tempDir, `${(0, uuid_1.v4)()}${path_1.default.extname(audioFile.originalname)}`);
    fs_1.default.writeFileSync(tempFilePath, audioFile.buffer);
    let actualDuration = 0;
    try {
        const metadata = await (0, audioUtils_1.extractAudioMetadata)(tempFilePath);
        actualDuration = metadata.duration;
        logger_1.logger.info('Extracted audio duration:', actualDuration);
    }
    catch (metaError) {
        logger_1.logger.warn('Failed to extract audio metadata:', metaError);
    }
    try {
        logger_1.logger.info('Starting upload to Supabase Storage bucket: audio');
        audioUrl = await (0, upload_1.uploadToSupabaseStorage)('audio', audioFile, 'tracks');
        if (coverArtFile) {
            logger_1.logger.info('Starting upload to Supabase Storage bucket: thumbnails');
            coverArtUrl = await (0, upload_1.uploadToSupabaseStorage)('thumbnails', coverArtFile, 'covers');
        }
        logger_1.logger.info('Files uploaded to Supabase Storage', { audioUrl, coverArtUrl });
    }
    catch (storageError) {
        logger_1.logger.error('Failed to upload to Supabase Storage', storageError);
        return res.status(500).json({
            success: false,
            message: 'Failed to upload file: ' + storageError.message,
        });
    }
    let artistId = artist_id;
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
        logger_1.logger.error('No artist found for user', { userId });
        return res.status(400).json({
            success: false,
            message: 'No artist profile found. Please create an artist profile first.',
        });
    }
    try {
        if (fs_1.default.existsSync(tempFilePath)) {
            fs_1.default.unlinkSync(tempFilePath);
        }
    }
    catch (cleanupError) {
        logger_1.logger.warn('Failed to clean up temp file:', cleanupError);
    }
    const finalDuration = actualDuration > 0 ? actualDuration : 1;
    logger_1.logger.info('Creating audio record', { artistId, title, audioUrl, duration: finalDuration });
    try {
        const audio = await audioService_1.audioService.createAudio(artistId, userId, {
            title,
            description,
            genre,
            audio_url: audioUrl,
            cover_art_url: coverArtUrl,
            duration_seconds: finalDuration,
        });
        logger_1.logger.info('Audio uploaded successfully', {
            audioId: audio.id,
            userId,
            artistId,
        });
        res.status(201).json({
            success: true,
            data: audio,
            message: 'Audio uploaded successfully',
        });
    }
    catch (error) {
        logger_1.logger.error('Error creating audio:', error);
        const errorMessage = error?.message || 'Failed to upload audio. Please try again.';
        res.status(400).json({
            success: false,
            message: errorMessage,
        });
    }
}));
exports.default = router;
//# sourceMappingURL=uploadRoutes.js.map