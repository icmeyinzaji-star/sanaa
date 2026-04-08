import { Request, Response, NextFunction } from 'express';
import { db } from '../config/database';
import { asyncHandler, NotFoundError, ForbiddenError } from '../middleware/errorHandler';
import { Video, VideoWithCategories, CreateVideoDTO, UpdateVideoDTO, PaginatedResponse, PaginationQuery } from '../types';
import { logger } from '../utils/logger';

// Get all videos with pagination
export const getVideos = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'desc' } = req.query as PaginationQuery;
  const offset = (Number(page) - 1) * Number(limit);

  // Get videos with categories
  const { data: videos, error } = await db.query<VideoWithCategories>('video_details', {
    orderBy: { column: sortBy, ascending: sortOrder === 'asc' },
    limit: Number(limit),
    offset,
  });

  if (error) {
    logger.error('Error fetching videos:', error);
    throw new Error('Failed to fetch videos');
  }

  // Get total count
  const { count } = await db.count('videos', { is_active: true });

  const response: PaginatedResponse<VideoWithCategories> = {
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

// Get featured videos
export const getFeaturedVideos = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { limit = 10 } = req.query;

  const { data: videos, error } = await db.query<VideoWithCategories>('video_details', {
    filters: { is_featured: true },
    orderBy: { column: 'created_at', ascending: false },
    limit: Number(limit),
  });

  if (error) {
    logger.error('Error fetching featured videos:', error);
    throw new Error('Failed to fetch featured videos');
  }

  res.json({
    success: true,
    data: videos || [],
  });
});

// Get video by ID or slug
export const getVideo = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Try to get by ID first
  let { data: video, error } = await db.getById<VideoWithCategories>('video_details', id);

  // If not found by ID, try by slug
  if (!video) {
    const { data: videos } = await db.query<VideoWithCategories>('video_details', {
      filters: { slug: id },
      limit: 1,
    });
    video = videos?.[0] ?? null;
  }

  if (!video) {
    throw new NotFoundError('Video not found');
  }

  // Check if video is active
  if (!video.is_active) {
    throw new NotFoundError('Video not found');
  }

  // Get video qualities
  const { data: qualities } = await db.query('video_qualities', {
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

// Get videos by category
export const getVideosByCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { categoryId } = req.params;
  const { page = 1, limit = 20 } = req.query as PaginationQuery;
  const offset = (Number(page) - 1) * Number(limit);

  // Get videos in category
  const { data: videoCategories, error } = await db.query('video_categories', {
    filters: { category_id: categoryId },
    limit: Number(limit),
    offset,
  });

  if (error) {
    logger.error('Error fetching videos by category:', error);
    throw new Error('Failed to fetch videos');
  }

  // Get full video details
  const videoIds = videoCategories?.map((vc: any) => vc.video_id) || [];
  const videos: VideoWithCategories[] = [];

  for (const videoId of videoIds) {
    const { data: video } = await db.getById<VideoWithCategories>('video_details', videoId);
    if (video && video.is_active) {
      videos.push(video);
    }
  }

  // Get total count
  const { count } = await db.count('video_categories', { category_id: categoryId });

  const response: PaginatedResponse<VideoWithCategories> = {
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

// Search videos
export const searchVideos = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { q, page = 1, limit = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  if (!q) {
    throw new Error('Search query is required');
  }

  // Search in title and description
  const { data: videos, error } = await db.search<VideoWithCategories>(
    'video_details',
    'title',
    q as string,
    {
      limit: Number(limit),
    }
  );

  if (error) {
    logger.error('Error searching videos:', error);
    throw new Error('Failed to search videos');
  }

  // Filter active videos
  const activeVideos = videos?.filter((v) => v.is_active) || [];

  res.json({
    success: true,
    data: activeVideos,
  });
});

// Create video (admin only)
export const createVideo = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const videoData: CreateVideoDTO = req.body;

  // Create video
  const { data: video, error } = await db.insert<Video>('videos', {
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
    logger.error('Error creating video:', error);
    throw new Error('Failed to create video');
  }

  // Add categories if provided
  if (videoData.category_ids && videoData.category_ids.length > 0) {
    const categoryInserts = videoData.category_ids.map((categoryId) => ({
      video_id: video.id,
      category_id: categoryId,
    }));

    await db.insertMany('video_categories', categoryInserts);
  }

  res.status(201).json({
    success: true,
    data: video,
    message: 'Video created successfully',
  });
});

// Update video (admin only)
export const updateVideo = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const updateData: UpdateVideoDTO = req.body;

  // Check if video exists
  const { data: existingVideo } = await db.getById<Video>('videos', id);
  if (!existingVideo) {
    throw new NotFoundError('Video not found');
  }

  // Update video
  const { data: video, error } = await db.update<Video>('videos', id, {
    ...updateData,
    updated_at: new Date(),
  });

  if (error || !video) {
    logger.error('Error updating video:', error);
    throw new Error('Failed to update video');
  }

  // Update categories if provided
  if (updateData.category_ids) {
    // Remove existing categories
    await db.delete('video_categories', id);

    // Add new categories
    if (updateData.category_ids.length > 0) {
      const categoryInserts = updateData.category_ids.map((categoryId) => ({
        video_id: id,
        category_id: categoryId,
      }));

      await db.insertMany('video_categories', categoryInserts);
    }
  }

  res.json({
    success: true,
    data: video,
    message: 'Video updated successfully',
  });
});

// Delete video (admin only)
export const deleteVideo = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Check if video exists
  const { data: existingVideo } = await db.getById<Video>('videos', id);
  if (!existingVideo) {
    throw new NotFoundError('Video not found');
  }

  // Soft delete (set is_active to false)
  const { error } = await db.update<Video>('videos', id, {
    is_active: false,
    updated_at: new Date(),
  });

  if (error) {
    logger.error('Error deleting video:', error);
    throw new Error('Failed to delete video');
  }

  res.json({
    success: true,
    message: 'Video deleted successfully',
  });
});

// Get video stream URL
export const getVideoStream = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { quality = '720p' } = req.query;
  const user = (req as any).user;

  // Get video
  const { data: video } = await db.getById<Video>('videos', id);
  if (!video || !video.is_active) {
    throw new NotFoundError('Video not found');
  }

  // Check if premium content and user has subscription
  if (video.is_premium) {
    if (!user) {
      throw new ForbiddenError('Authentication required for premium content');
    }

    // Check subscription
    const { data: subscription } = await db.query('active_subscriptions', {
      filters: { user_id: user.id },
      limit: 1,
    });

    if (!subscription || subscription.length === 0) {
      throw new ForbiddenError('Active subscription required for premium content');
    }
  }

  // Get video quality
  const { data: qualities } = await db.query<{ url: string; file_size_bytes: number }>('video_qualities', {
    filters: { video_id: id, quality },
    limit: 1,
  });

  const qualityList = qualities || [];

  if (qualityList.length === 0) {
    // Fallback to default video URL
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

export default {
  getVideos,
  getFeaturedVideos,
  getVideo,
  getVideosByCategory,
  searchVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  getVideoStream,
};
