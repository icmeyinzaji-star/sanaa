import { Request, Response, NextFunction } from 'express';
import { audioService } from '../services/audioService';
import { streamingService } from '../services/streamingService';
import { asyncHandler, UnauthorizedError, NotFoundError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// Get audio by ID
export const getAudioById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const audio = await audioService.getAudioById(id);

  res.json({
    success: true,
    data: audio,
    message: 'Audio retrieved successfully',
  });
});

// Get audio by slug
export const getAudioBySlug = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { slug } = req.params;

  const audio = await audioService.getAudioBySlug(slug);

  res.json({
    success: true,
    data: audio,
    message: 'Audio retrieved successfully',
  });
});

// Stream audio content (url retrieval + play count + stream tracking)
export const streamAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  const audio = await audioService.getAudioById(id);
  if (!audio.is_published) {
    throw new NotFoundError('Audio not available for streaming');
  }

  // Increment play count and track stream event (non-blocking)
  try {
    await audioService.incrementPlayCount(id);
  } catch (e) {
    logger.error('Error incrementing play count:', e);
  }

  try {
    if (userId) {
      try {
        await streamingService.trackStream(
          userId,
          id,
          'audio',
          0,
          audio.duration_seconds || 0,
          req.headers['x-device-type'] as string || 'web'
        );
      } catch (e) {
        logger.error('Error tracking stream:', e);
      }
    }
  } catch (e) {
    logger.error('Error in stream tracking block:', e);
  }

  // Return proxy URL instead of direct Supabase URL to bypass Cloudflare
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

// Track audio play progress
export const trackAudioPlay = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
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
    await streamingService.trackStream(
      userId,
      id,
      'audio',
      duration_listened_seconds,
      total_duration_seconds,
      device_type
    );
  } catch (e) {
    logger.error('Error in trackAudioPlay:', e);
  }

  res.json({
    success: true,
    data: null,
    message: 'Audio play event tracked successfully',
  });
});

export const updateListenProgress = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { id } = req.params;
  const { listened_duration_seconds = 0, total_duration_seconds } = req.body;

  // Skip if not authenticated - don't throw error
  if (!userId) {
    res.json({
      success: true,
      data: null,
      message: 'Listen progress skipped - not authenticated',
    });
    return;
  }

  try {
    await streamingService.updateListenHistory(
      userId,
      id,
      listened_duration_seconds,
      total_duration_seconds
    );
  } catch (e) {
    logger.error('Error updating listen progress:', e);
  }

  res.json({
    success: true,
    data: null,
    message: 'Listen progress updated successfully',
  });
});

// Create audio content
export const createAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { artist_id, ...audioData } = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const audio = await audioService.createAudio(artist_id, userId, audioData);

  res.status(201).json({
    success: true,
    data: audio,
    message: 'Audio content created successfully',
  });
});

// Update audio content
export const updateAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const updates = req.body;
  const audio = await audioService.updateAudio(id, userId, updates);

  res.json({
    success: true,
    data: audio,
    message: 'Audio content updated successfully',
  });
});

// Delete audio content
export const deleteAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  await audioService.deleteAudio(id, userId);

  res.json({
    success: true,
    message: 'Audio content deleted successfully',
  });
});

// Get all audio (with pagination and filters)
export const getAudioList = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const artistId = req.query.artist_id as string;
  const genre = req.query.genre as string;
  const isPremium = req.query.is_premium === 'true' ? true : undefined;
  const isFeatured = req.query.is_featured === 'true' ? true : undefined;
  const isApproved = req.query.is_approved === 'true' ? true : undefined;
  const isPublished = req.query.is_published === 'false' ? false : true;
  const search = req.query.search as string;

  const filters: any = { is_published: isPublished };
  if (artistId) filters.artist_id = artistId;
  if (genre) filters.genre = genre;
  if (isPremium !== undefined) filters.is_premium = isPremium;
  if (isFeatured !== undefined) filters.is_featured = isFeatured;
  if (isApproved !== undefined) filters.is_approved = isApproved;
  if (search) filters.search = search;

  const result = await audioService.getAudioList(page, limit, filters);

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

// Get featured audio
export const getFeaturedAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const limit = parseInt(req.query.limit as string) || 20;

  const audio = await audioService.getFeaturedAudio(limit);

  res.json({
    success: true,
    data: audio,
    message: 'Featured audio retrieved successfully',
  });
});

// Get new releases
export const getNewReleases = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const limit = parseInt(req.query.limit as string) || 20;

  const audio = await audioService.getNewReleases(limit);

  res.json({
    success: true,
    data: audio,
    message: 'New releases retrieved successfully',
  });
});

// Get trending audio
export const getTrendingAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const limit = parseInt(req.query.limit as string) || 20;

  const audio = await audioService.getTrendingAudio(limit);

  res.json({
    success: true,
    data: audio,
    message: 'Trending audio retrieved successfully',
  });
});

// Get audio by category
export const getAudioByCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { categorySlug } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await audioService.getAudioByCategory(categorySlug, page, limit);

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

// Get audio by artist
export const getAudioByArtist = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { artistId } = req.params;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await audioService.getAudioByArtist(artistId, page, limit);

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

// Search audio
export const searchAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { q } = req.query;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!q) {
    throw new Error('Search query is required');
  }

  const audio = await audioService.searchAudio(q as string, limit);

  res.json({
    success: true,
    data: audio,
    message: 'Audio search completed successfully',
  });
});

// Approve audio (admin only)
export const approveAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  // TODO: Add admin check
  const audio = await audioService.approveAudio(id, userId);

  res.json({
    success: true,
    data: audio,
    message: 'Audio approved successfully',
  });
});

// Reject audio (admin only)
export const rejectAudio = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  // TODO: Add admin check
  await audioService.rejectAudio(id, userId);

  res.json({
    success: true,
    message: 'Audio rejected successfully',
  });
});

export default {
  getAudioById,
  getAudioBySlug,
  streamAudio,
  trackAudioPlay,
  updateListenProgress,
  createAudio,
  updateAudio,
  deleteAudio,
  getAudioList,
  getFeaturedAudio,
  getNewReleases,
  getTrendingAudio,
  getAudioByCategory,
  getAudioByArtist,
  searchAudio,
  approveAudio,
  rejectAudio,
};
