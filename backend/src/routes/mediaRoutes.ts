import { Router, Request, Response } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { storageService } from '../services/storageService';
import { mediaProcessor } from '../services/mediaProcessor';
import { authenticate } from '../middleware/auth';
import { apiLimiter } from '../middleware/rateLimiter';
import { asyncHandler, UnauthorizedError, ValidationError } from '../middleware/errorHandler';
import { supabase } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 * 1024,
  },
});

router.use(authenticate);
router.use(apiLimiter);

const ALLOWED_AUDIO_FORMATS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'];
const ALLOWED_IMAGE_FORMATS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const ALLOWED_VIDEO_FORMATS = ['.mp4', '.webm', '.mov', '.avi'];

const MAX_AUDIO_SIZE = 100 * 1024 * 1024;
const MAX_VIDEO_SIZE = 5 * 1024 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const getFileExtension = (filename: string): string => {
  return path.extname(filename).toLowerCase();
};

const validateFile = (filename: string, allowedFormats: string[], maxSize: number): void => {
  const ext = getFileExtension(filename);
  if (!allowedFormats.includes(ext)) {
    throw new ValidationError(`Invalid file format. Allowed: ${allowedFormats.join(', ')}`);
  }
};

const generateStoragePath = (type: 'audio' | 'video' | 'thumbnail', artistId: string, id: string): string => {
  return `${type}/${artistId}/${id}`;
};

router.post(
  '/audio',
  upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverArt', maxCount: 1 }
  ]),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id;
    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const { title, description, genre, artist_id, duration_seconds } = req.body;

    if (!title) {
      throw new ValidationError('Title is required');
    }

    const files = req.files as any;
    const audioFile = files?.audio?.[0];
    if (!audioFile) {
      throw new ValidationError('Audio file is required');
    }

    validateFile(audioFile.originalname, ALLOWED_AUDIO_FORMATS, MAX_AUDIO_SIZE);

    const audioBuffer = audioFile.buffer;
    const coverArtFile = files?.coverArt?.[0];

    let artistId = artist_id || req.body.artistId;
    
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
      throw new ValidationError('No artist profile found. Please create one first.');
    }

    const trackId = uuidv4();
    const folder = generateStoragePath('audio', artistId, trackId);

    let audioUrl: string;
    let coverArtUrl: string | undefined;

    try {
      const audioFileResult = await storageService.upload(audioBuffer, {
        bucket: 'audio',
        folder,
        contentType: audioFile.mimetype || 'audio/mpeg',
        maxSize: MAX_AUDIO_SIZE,
      });
      audioUrl = audioFileResult.url;

      if (coverArtFile) {
        const coverFileResult = await storageService.upload(coverArtFile.buffer, {
          bucket: 'images',
          folder: `thumbnails/${trackId}`,
          contentType: coverArtFile.mimetype || 'image/jpeg',
          maxSize: MAX_IMAGE_SIZE,
        });
        coverArtUrl = coverFileResult.url;
      }

      logger.info('Audio uploaded successfully', {
        trackId,
        artistId,
        title,
        audioUrl,
        coverArtUrl,
      });
    } catch (error: any) {
      logger.error('Storage upload error:', error);
      throw new ValidationError('Failed to upload media. Please try again.');
    }

    const mediaInfo = await mediaProcessor.getMediaInfo(audioBuffer);

    const { data: audio, error } = await supabase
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
      logger.error('Database error:', error);
      throw new ValidationError('Failed to save audio record');
    }

    res.status(201).json({
      success: true,
      data: audio,
      message: 'Audio uploaded successfully',
    });
  })
);

router.post(
  '/video',
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id;
    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const { title, description, genre, artist_id, duration_seconds } = req.body;

    if (!title) {
      throw new ValidationError('Title is required');
    }

    const files = req.files as any;
    const videoFile = files?.video?.[0];
    if (!videoFile) {
      throw new ValidationError('Video file is required');
    }

    validateFile(videoFile.originalname, ALLOWED_VIDEO_FORMATS, MAX_VIDEO_SIZE);

    const videoBuffer = videoFile.buffer;
    const thumbnailFile = files?.thumbnail?.[0];

    let artistId = artist_id || req.body.artistId;
    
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
      throw new ValidationError('No artist profile found. Please create one first.');
    }

    const videoId = uuidv4();
    const folder = generateStoragePath('video', artistId, videoId);

    let videoUrl: string;
    let thumbnailUrl: string | undefined;

    try {
      const videoFileResult = await storageService.upload(videoBuffer, {
        bucket: 'videos',
        folder,
        contentType: videoFile.mimetype || 'video/mp4',
        maxSize: MAX_VIDEO_SIZE,
      });
      videoUrl = videoFileResult.url;

      if (thumbnailFile) {
        const thumbResult = await storageService.upload(thumbnailFile.buffer, {
          bucket: 'images',
          folder: `thumbnails/${videoId}`,
          contentType: thumbnailFile.mimetype || 'image/jpeg',
          maxSize: MAX_IMAGE_SIZE,
        });
        thumbnailUrl = thumbResult.url;
      }

      logger.info('Video uploaded successfully', {
        videoId,
        artistId,
        title,
        videoUrl,
        thumbnailUrl,
      });
    } catch (error: any) {
      logger.error('Storage upload error:', error);
      throw new ValidationError('Failed to upload media. Please try again.');
    }

    const mediaInfo = await mediaProcessor.getMediaInfo(videoBuffer);

    const { data: video, error } = await supabase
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
      logger.error('Database error:', error);
      throw new ValidationError('Failed to save video record');
    }

    res.status(201).json({
      success: true,
      data: video,
      message: 'Video uploaded successfully',
    });
  })
);

router.post(
  '/image',
  upload.single('image'),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.id;
    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const { folder = 'general' } = req.body;

    const imageFile = req.file;
    if (!imageFile) {
      throw new ValidationError('Image file is required');
    }

    validateFile(imageFile.originalname, ALLOWED_IMAGE_FORMATS, MAX_IMAGE_SIZE);

    const imageBuffer = imageFile.buffer;
    const imageId = uuidv4();

    try {
      const imageResult = await storageService.upload(imageBuffer, {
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
    } catch (error: any) {
      logger.error('Image upload error:', error);
      throw new ValidationError('Failed to upload image');
    }
  })
);

router.get(
  '/signed-url',
  asyncHandler(async (req: Request, res: Response) => {
    const { path: filePath, bucket = 'audio', expiresIn = 3600, download = false } = req.query;

    if (!filePath || typeof filePath !== 'string') {
      throw new ValidationError('File path is required');
    }

    const signedUrl = await storageService.getSignedUrl(
      filePath,
      bucket as string,
      {
        expiresIn: parseInt(expiresIn as string) || 3600,
        download: download === 'true',
      }
    );

    res.json({
      success: true,
      data: { signedUrl },
      message: 'Signed URL generated',
    });
  })
);

export default router;