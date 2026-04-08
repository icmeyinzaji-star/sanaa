import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config/database';
import { authenticate } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimiter';
import { asyncHandler, UnauthorizedError, NotFoundError, ValidationError, ForbiddenError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { storageService } from '../services/localStorageService';
import { config } from '../config/index';

const router = Router();

const uploadsDir = path.join(process.cwd(), config.storage.local.uploadsDir, 'videos');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueId}${ext}`);
  },
});

const videoFileFilter = (_req: any, file: any, cb: any) => {
  if (file.fieldname !== 'video') {
    cb(null, true);
    return;
  }
  
  const allowedVideoExts = /\.(mp4|webm|mov|avi|mkv|m4v)$/i;
  const ext = path.extname(file.originalname).toLowerCase();
  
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
  } else {
    cb(new Error(`Invalid video format: ${ext}. Allowed: mp4, webm, mov, avi, mkv, m4v`), false);
  }
};

const uploadVideo = multer({
  storage,
  fileFilter: videoFileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB max
    fieldSize: 500 * 1024 * 1024, // 500MB max field size
  },
});

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

router.use(authenticate);

router.post(
  '/upload',
  uploadLimiter,
  uploadVideo.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  asyncHandler(async (req: any, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError('Authentication required');
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const {
      title,
      description,
      country,
    } = req.body;

    if (!files?.video) {
      throw new ValidationError('Video file is required');
    }

    if (!title) {
      throw new ValidationError('Title is required');
    }

    const videoFile = files.video[0];
    const thumbnailFile = files.thumbnail?.[0];

    logger.info('Processing video upload', {
      userId,
      title,
      videoSize: videoFile.size,
      videoMimeType: videoFile.mimetype,
    });

    // Validate file
    const validation = storageService.validateFile(videoFile);
    if (!validation.valid) {
      throw new ValidationError(validation.error || 'Invalid file');
    }

    // Get artist/production house ID
    const { data: artistProfile } = await supabase
      .from('artists')
      .select('id, stage_name, user_id')
      .eq('user_id', userId)
      .single();

    let artistId = artistProfile?.id;

    if (!artistId) {
      const { data: productionHouse } = await supabase
        .from('production_houses')
        .select('id')
        .eq('user_id', userId)
        .single();

      artistId = productionHouse?.id;
    }

    if (!artistId) {
      throw new ValidationError('No artist or production house profile found. Please create one first.');
    }

    // Upload to local storage
    let videoUrl = '';
    let thumbnailUrl = '';

    try {
      logger.info('Uploading video to local storage...');
      
      const result = await storageService.upload(videoFile, {
        folder: `artists/${artistId}`,
      });

      videoUrl = result.url;
      logger.info('Video uploaded:', videoUrl);

      // Upload thumbnail to Supabase
      if (thumbnailFile) {
        const thumbPath = `thumbnails/${uuidv4()}${path.extname(thumbnailFile.originalname)}`;
        
        const { error: thumbError } = await supabase.storage
          .from('videos')
          .upload(thumbPath, fs.createReadStream(thumbnailFile.path), {
            contentType: thumbnailFile.mimetype,
            cacheControl: 'public, max-age=31536000',
          });

        if (!thumbError) {
          thumbnailUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/videos/${thumbPath}`;
        }
      }

      logger.info('All files uploaded successfully', { videoUrl, thumbnailUrl });
    } catch (storageError: any) {
      logger.error('Storage error:', storageError);
      throw new Error(`Failed to upload: ${storageError.message}`);
    }

    // Create video record in database
    try {
      const { data: video, error: dbError } = await supabase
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
        logger.error('Database error creating video:', dbError);
        throw new Error(`Failed to save video record: ${dbError.message}`);
      }

      logger.info('Video created successfully', {
        videoId: video?.id,
        videoUrl,
      });

      res.status(201).json({
        success: true,
        data: video,
        message: 'Video uploaded successfully.',
      });
    } catch (error: any) {
      logger.error('Error creating video record:', error);
      throw new Error(`Failed to create video record: ${error.message}`);
    }
  })
);

// Get video upload status
router.get(
  '/upload/status/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    const { data: video, error } = await supabase
      .from('videos')
      .select('*, artists(stage_name)')
      .eq('id', id)
      .single();

    if (error || !video) {
      throw new NotFoundError('Video not found');
    }

    const { data: artist } = await supabase
      .from('artists')
      .select('user_id')
      .eq('id', video.artist_id)
      .single();

    if (artist?.user_id !== userId) {
      throw new ForbiddenError('Not authorized to view this video');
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
  })
);

// Get user's uploaded videos
router.get(
  '/my-videos',
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const { page = 1, limit = 20 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    const { data: artist } = await supabase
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

    const { data: videos, error } = await supabase
      .from('videos')
      .select('*', { count: 'exact' })
      .eq('artist_id', artist.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) {
      throw new Error('Failed to fetch videos');
    }

    const { count } = await supabase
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
  })
);

// Delete video
router.delete(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    const { data: video, error: fetchError } = await supabase
      .from('videos')
      .select('*, artists(user_id)')
      .eq('id', id)
      .single();

    if (fetchError || !video) {
      throw new NotFoundError('Video not found');
    }

    if (video.artists?.user_id !== userId) {
      throw new ForbiddenError('Not authorized to delete this video');
    }

    // Delete from local storage
    try {
      if (video.file_url) {
        const urlPath = video.file_url.split('/uploads/')[1];
        if (urlPath) {
          await storageService.delete(urlPath);
        }
      }
    } catch (storageError) {
      logger.warn('Error deleting files from storage:', storageError);
    }

    // Delete thumbnail from Supabase
    try {
      if (video.thumbnail_url && video.thumbnail_url.includes('storage/v1/object')) {
        const thumbPath = video.thumbnail_url.split('/storage/v1/object/public/videos/')[1];
        if (thumbPath) {
          await supabase.storage.from('videos').remove([thumbPath]);
        }
      }
    } catch (storageError) {
      logger.warn('Error deleting thumbnail from Supabase:', storageError);
    }

    // Delete from database
    const { error: deleteError } = await supabase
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
  })
);

// Get upload configuration
router.get(
  '/upload-config',
  asyncHandler(async (_req: Request, res: Response) => {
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
  })
);

export default router;