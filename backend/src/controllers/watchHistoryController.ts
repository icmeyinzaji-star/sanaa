import { Request, Response, NextFunction } from 'express';
import { db } from '../config/database';
import { asyncHandler, NotFoundError, ForbiddenError } from '../middleware/errorHandler';
import { WatchHistory, UpdateWatchHistoryDTO, UserWatchProgress } from '../types';
import { logger } from '../utils/logger';

// Get user's watch history
export const getWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { page = 1, limit = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  const { data: history, error } = await db.query<UserWatchProgress>('user_watch_progress', {
    filters: { user_id: userId },
    orderBy: { column: 'last_watched_at', ascending: false },
    limit: Number(limit),
    offset,
  });

  if (error) {
    logger.error('Error fetching watch history:', error);
    throw new Error('Failed to fetch watch history');
  }

  // Get total count
  const { count } = await db.count('watch_history', { user_id: userId });

  res.json({
    success: true,
    data: {
      items: history || [],
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: count || 0,
        totalPages: Math.ceil((count || 0) / Number(limit)),
      },
    },
  });
});

// Get watch progress for a specific video
export const getVideoProgress = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { videoId } = req.params;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  const { data: history, error } = await db.query<WatchHistory>('watch_history', {
    filters: { user_id: userId, video_id: videoId },
    limit: 1,
  });

  if (error) {
    logger.error('Error fetching video progress:', error);
    throw new Error('Failed to fetch video progress');
  }

  if (!history || history.length === 0) {
    res.json({
      success: true,
      data: null,
      message: 'No watch history for this video',
    });
    return;
  }

  res.json({
    success: true,
    data: history[0],
  });
});

// Update watch progress
export const updateWatchProgress = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { videoId } = req.params;
  const { watched_duration_seconds, total_duration_seconds }: UpdateWatchHistoryDTO = req.body;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Check if video exists
  const { data: video } = await db.getById('videos', videoId);
  if (!video) {
    throw new NotFoundError('Video not found');
  }

  // Calculate progress percentage
  const progress_percentage = total_duration_seconds
    ? (watched_duration_seconds / total_duration_seconds) * 100
    : 0;

  // Check if watch history exists
  const { data: existingHistory } = await db.query<WatchHistory>('watch_history', {
    filters: { user_id: userId, video_id: videoId },
    limit: 1,
  });

  let history: WatchHistory | null;

  if (existingHistory && existingHistory.length > 0) {
    // Update existing history
    const { data: updatedHistory, error } = await db.update<WatchHistory>(
      'watch_history',
      existingHistory[0].id,
      {
        watched_duration_seconds,
        total_duration_seconds,
        progress_percentage,
        last_watched_at: new Date(),
        updated_at: new Date(),
      }
    );

    if (error) {
      logger.error('Error updating watch history:', error);
      throw new Error('Failed to update watch history');
    }

    history = updatedHistory;
  } else {
    // Create new history
    const { data: newHistory, error } = await db.insert<WatchHistory>('watch_history', {
      user_id: userId,
      video_id: videoId,
      watched_duration_seconds,
      total_duration_seconds,
      progress_percentage,
    });

    if (error) {
      logger.error('Error creating watch history:', error);
      throw new Error('Failed to create watch history');
    }

    history = newHistory;
  }

  res.json({
    success: true,
    data: history,
    message: 'Watch progress updated successfully',
  });
});

// Delete watch history item
export const deleteWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Get watch history item
  const { data: history } = await db.getById<WatchHistory>('watch_history', id);

  if (!history) {
    throw new NotFoundError('Watch history item not found');
  }

  // Check if user owns this history
  if (history.user_id !== userId) {
    throw new ForbiddenError('You can only delete your own watch history');
  }

  // Delete history
  const { error } = await db.delete('watch_history', id);

  if (error) {
    logger.error('Error deleting watch history:', error);
    throw new Error('Failed to delete watch history');
  }

  res.json({
    success: true,
    message: 'Watch history item deleted successfully',
  });
});

// Clear all watch history
export const clearWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  // Delete all watch history for user
  const { error } = await db.delete('watch_history', userId);

  if (error) {
    logger.error('Error clearing watch history:', error);
    throw new Error('Failed to clear watch history');
  }

  res.json({
    success: true,
    message: 'Watch history cleared successfully',
  });
});

// Get continue watching (videos with progress < 100%)
export const getContinueWatching = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { limit = 10 } = req.query;

  if (!userId) {
    throw new ForbiddenError('Authentication required');
  }

  const { data: history, error } = await db.query<UserWatchProgress>('user_watch_progress', {
    filters: { user_id: userId },
    orderBy: { column: 'last_watched_at', ascending: false },
    limit: Number(limit),
  });

  if (error) {
    logger.error('Error fetching continue watching:', error);
    throw new Error('Failed to fetch continue watching');
  }

  // Filter videos with progress < 100%
  const continueWatching = history?.filter((item) => item.progress_percentage < 100) || [];

  res.json({
    success: true,
    data: continueWatching,
  });
});

export default {
  getWatchHistory,
  getVideoProgress,
  updateWatchProgress,
  deleteWatchHistory,
  clearWatchHistory,
  getContinueWatching,
};
