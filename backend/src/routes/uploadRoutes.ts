import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middleware/auth';
import { apiLimiter } from '../middleware/rateLimiter';
import { uploadAudioFields, uploadToSupabaseStorage } from '../middleware/upload';
import { audioService } from '../services/audioService';
import { supabase } from '../config/database';
import { asyncHandler, UnauthorizedError, NotFoundError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';
import { extractAudioMetadata } from '../utils/audioUtils';

const router = Router();

router.use(authenticate);
router.use(apiLimiter);

router.post(
  '/audio',
  uploadAudioFields,
  asyncHandler(async (req: any, res: any) => {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const files = req.files;
    const { title, description, genre, artist_id, duration_seconds, is_premium } = req.body;

    logger.info('Upload request received', { userId, title, genre, files: Object.keys(files || {}) });

    if (!files?.audio) {
      logger.error('No audio file in request');
      return res.status(400).json({
        success: false,
        message: 'Audio file is required',
      });
    }

    const audioFile = files.audio[0];
    const coverArtFile = files.coverArt ? files.coverArt[0] : null;

    logger.info('Files received', { 
      audioFile: audioFile?.filename, 
      audioSize: audioFile?.buffer?.length,
      audioMimetype: audioFile?.mimetype,
      coverArtFile: coverArtFile?.filename,
      coverArtSize: coverArtFile?.buffer?.length 
    });

    let audioUrl: string;
    let coverArtUrl: string | undefined;

    // Save audio file temporarily to extract metadata
    const tempDir = path.join(__dirname, '../../../uploads/temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, `${uuidv4()}${path.extname(audioFile.originalname)}`);
    fs.writeFileSync(tempFilePath, audioFile.buffer);
    
    // Extract audio metadata
    let actualDuration = 0;
    try {
      const metadata = await extractAudioMetadata(tempFilePath);
      actualDuration = metadata.duration;
      logger.info('Extracted audio duration:', actualDuration);
    } catch (metaError) {
      logger.warn('Failed to extract audio metadata:', metaError);
    }

    // Upload to Supabase Storage
    try {
      // Use 'audio' bucket for audio files
      logger.info('Starting upload to Supabase Storage bucket: audio');
      audioUrl = await uploadToSupabaseStorage('audio', audioFile, 'tracks');

      // Upload cover art if provided
      if (coverArtFile) {
        logger.info('Starting upload to Supabase Storage bucket: thumbnails');
        coverArtUrl = await uploadToSupabaseStorage('thumbnails', coverArtFile, 'covers');
      }

      logger.info('Files uploaded to Supabase Storage', { audioUrl, coverArtUrl });
    } catch (storageError: any) {
      logger.error('Failed to upload to Supabase Storage', storageError);
      return res.status(500).json({
        success: false,
        message: 'Failed to upload file: ' + storageError.message,
      });
    }

    // Get artist ID from database if not provided
    let artistId = artist_id;
    
    if (!artistId) {
      const { data: artistProfile } = await supabase
        .from('artists')
        .select('id')
        .eq('user_id', userId)
        .single();
      
      if (artistProfile) {
        artistId = artistProfile.id;
      }
    }

    if (!artistId) {
      logger.error('No artist found for user', { userId });
      return res.status(400).json({
        success: false,
        message: 'No artist profile found. Please create an artist profile first.',
      });
    }

    try {
      // Clean up temp file
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    } catch (cleanupError) {
      logger.warn('Failed to clean up temp file:', cleanupError);
    }

    // Use actual duration from metadata (minimum 1 second)
    const finalDuration = actualDuration > 0 ? actualDuration : 1;

    logger.info('Creating audio record', { artistId, title, audioUrl, duration: finalDuration });

    try {
      const audio = await audioService.createAudio(artistId, userId, {
        title,
        description,
        genre,
        audio_url: audioUrl,
        cover_art_url: coverArtUrl,
        duration_seconds: finalDuration,
      });

      logger.info('Audio uploaded successfully', {
        audioId: audio.id,
        userId,
        artistId,
      });

      res.status(201).json({
        success: true,
        data: audio,
        message: 'Audio uploaded successfully',
      });
    } catch (error: any) {
      logger.error('Error creating audio:', error);
      const errorMessage = error?.message || 'Failed to upload audio. Please try again.';
      res.status(400).json({
        success: false,
        message: errorMessage,
      });
    }
  })
);

export default router;