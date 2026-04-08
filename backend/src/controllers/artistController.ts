import { Request, Response, NextFunction } from 'express';
import { artistService } from '../services/artistService';
import { asyncHandler, UnauthorizedError, NotFoundError } from '../middleware/errorHandler';

// Get artist by ID
export const getArtistById = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
  const { id } = req.params;

  const artist = await artistService.getArtistById(id);

  res.json({
    success: true,
    data: artist,
    message: 'Artist retrieved successfully',
  });
});

// Get current user's artist profile
export const getMyArtistProfile = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const artist = await artistService.getArtistByUserId(userId);

  if (!artist) {
    throw new NotFoundError('Artist profile not found');
  }

  res.json({
    success: true,
    data: artist,
    message: 'Artist profile retrieved successfully',
  });
});

// Create artist profile
export const createArtistProfile = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
  const userId = (req as any).user?.id;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const artistData = req.body;
  const artist = await artistService.createArtist(userId, artistData);

  res.status(201).json({
    success: true,
    data: artist,
    message: 'Artist profile created successfully',
  });
});

// Update artist profile
export const updateArtistProfile = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  const updates = req.body;
  const artist = await artistService.updateArtist(id, userId, updates);

  res.json({
    success: true,
    data: artist,
    message: 'Artist profile updated successfully',
  });
});

// Get artist dashboard stats
export const getArtistDashboardStats = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  // For now, allow any authenticated user to view stats
  // TODO: Add proper ownership verification when needed
  const stats = await artistService.getArtistDashboardStats(id);

  res.json({
    success: true,
    data: stats,
    message: 'Dashboard stats retrieved successfully',
  });
});

// Get all artists (with pagination)
export const getArtists = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const country = req.query.country as string;
  const genre = req.query.genre as string;
  const isVerified = req.query.is_verified === 'true' ? true : undefined;

  const filters: any = {};
  if (country) filters.country = country;
  if (genre) filters.genre = genre;
  if (isVerified !== undefined) filters.is_verified = isVerified;

  const result = await artistService.getArtists(page, limit, filters);

  res.json({
    success: true,
    data: result.artists,
    pagination: {
      page,
      limit,
      total: result.total,
      pages: Math.ceil(result.total / limit),
    },
    message: 'Artists retrieved successfully',
  });
});

// Get featured artists
export const getFeaturedArtists = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const limit = parseInt(req.query.limit as string) || 10;

  const artists = await artistService.getFeaturedArtists(limit);

  res.json({
    success: true,
    data: artists,
    message: 'Featured artists retrieved successfully',
  });
});

// Search artists
export const searchArtists = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { q } = req.query;
  const limit = parseInt(req.query.limit as string) || 20;

  if (!q) {
    throw new Error('Search query is required');
  }

  const artists = await artistService.searchArtists(q as string, limit);

  res.json({
    success: true,
    data: artists,
    message: 'Artists search completed successfully',
  });
});

// Get artist earnings history
export const getArtistEarnings = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id;
  const { id } = req.params;
  const startDate = req.query.start_date as string;
  const endDate = req.query.end_date as string;

  if (!userId) {
    throw new UnauthorizedError('Authentication required');
  }

  // Verify ownership
  const artist = await artistService.getArtistById(id);
  if (artist.user_id !== userId) {
    throw new UnauthorizedError('Not authorized to view these earnings');
  }

  const earnings = await artistService.getArtistEarnings(id, startDate, endDate);

  res.json({
    success: true,
    data: earnings,
    message: 'Artist earnings retrieved successfully',
  });
});

export default {
  getArtistById,
  getMyArtistProfile,
  createArtistProfile,
  updateArtistProfile,
  getArtistDashboardStats,
  getArtists,
  getFeaturedArtists,
  searchArtists,
  getArtistEarnings,
};
