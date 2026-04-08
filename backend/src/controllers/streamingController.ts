import { Request, Response, NextFunction } from 'express';
import { streamingService } from '../services/streamingService';
import { asyncHandler, UnauthorizedError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// Track stream (audio or video)
export const trackStream = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { content_id, content_type, duration_listened, total_duration, device_type } = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const ipAddress = req.ip;
  const userAgent = req.get('user-agent');

  const stream = await streamingService.trackStream(
    userId,
    content_id,
    content_type,
    duration_listened,
    total_duration,
    device_type,
    ipAddress,
    userAgent
  );

  res.json({
    success: true,
    data: stream,
    message: 'Stream tracked successfully',
  });
});

// Update listen history (audio)
export const updateListenHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { audio_id, listened_duration, total_duration } = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const history = await streamingService.updateListenHistory(
    userId,
    audio_id,
    listened_duration,
    total_duration
  );

  res.json({
    success: true,
    data: history,
    message: 'Listen history updated successfully',
  });
});

// Update watch history (video)
export const updateWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { video_id, watched_duration, total_duration } = req.body;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const history = await streamingService.updateWatchHistory(
    userId,
    video_id,
    watched_duration,
    total_duration
  );

  res.json({
    success: true,
    data: history,
    message: 'Watch history updated successfully',
  });
});

// Get continue listening (audio)
export const getContinueListening = asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const limit = parseInt(req.query.limit as string) || 20;

  // Return empty array if not authenticated
  if (!userId) {
    res.json({
      success: true,
      data: [],
      message: 'Continue listening retrieved successfully',
    });
    return;
  }

  const continueListening = await streamingService.getContinueListening(userId, limit);

  res.json({
    success: true,
    data: continueListening,
    message: 'Continue listening retrieved successfully',
  });
});

// Get continue watching (video)
export const getContinueWatching = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const continueWatching = await streamingService.getContinueWatching(userId, limit);

  res.json({
    success: true,
    data: continueWatching,
    message: 'Continue watching retrieved successfully',
  });
});

// Get listen history
export const getListenHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const result = await streamingService.getListenHistory(userId, page, limit);

  res.json({
    success: true,
    data: result.history,
    pagination: {
      page,
      limit,
      total: result.total,
      pages: Math.ceil(result.total / limit),
    },
    message: 'Listen history retrieved successfully',
  });
});

// Get watch history
export const getWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const result = await streamingService.getWatchHistory(userId, page, limit);

  res.json({
    success: true,
    data: result.history,
    pagination: {
      page,
      limit,
      total: result.total,
      pages: Math.ceil(result.total / limit),
    },
    message: 'Watch history retrieved successfully',
  });
});

// Get stream analytics (for content owners)
export const getStreamAnalytics = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { content_id, content_type } = req.params;
  const startDate = req.query.start_date as string;
  const endDate = req.query.end_date as string;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const analytics = await streamingService.getStreamAnalytics(
    content_id,
    content_type as 'audio' | 'video',
    startDate,
    endDate
  );

  res.json({
    success: true,
    data: analytics,
    message: 'Stream analytics retrieved successfully',
  });
});

// Get user's streaming stats
export const getUserStreamingStats = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const stats = await streamingService.getUserStreamingStats(userId);

  res.json({
    success: true,
    data: stats,
    message: 'User streaming stats retrieved successfully',
  });
});

// Clear listen history
export const clearListenHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  await streamingService.clearListenHistory(userId);

  res.json({
    success: true,
    message: 'Listen history cleared successfully',
  });
});

// Clear watch history
export const clearWatchHistory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  await streamingService.clearWatchHistory(userId);

  res.json({
    success: true,
    message: 'Watch history cleared successfully',
  });
});

export default {
  trackStream,
  updateListenHistory,
  updateWatchHistory,
  getContinueListening,
  getContinueWatching,
  getListenHistory,
  getWatchHistory,
  getStreamAnalytics,
  getUserStreamingStats,
  clearListenHistory,
  clearWatchHistory,
};
