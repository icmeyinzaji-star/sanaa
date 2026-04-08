import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/database';
import { NotFoundError, ValidationError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// Follow an artist
export const followArtist = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { artistId } = req.params;

  if (!artistId) {
    throw new ValidationError('Artist ID is required');
  }

  // Check if artist exists
  const { data: artist, error: artistError } = await supabase
    .from('artists')
    .select('id, stage_name')
    .eq('id', artistId)
    .single();

  if (artistError || !artist) {
    throw new NotFoundError('Artist not found');
  }

  // Check if already following
  const { data: existingFollow } = await supabase
    .from('artist_followers')
    .select('*')
    .eq('user_id', userId)
    .eq('artist_id', artistId)
    .single();

  if (existingFollow) {
    res.json({
      success: true,
      message: 'Already following this artist',
      data: { isFollowing: true },
    });
    return;
  }

  // Add follow
  const { error: insertError } = await supabase
    .from('artist_followers')
    .insert({
      user_id: userId,
      artist_id: artistId,
    });

  if (insertError) {
    logger.error('Error following artist:', insertError);
    throw new Error('Failed to follow artist');
  }

  res.json({
    success: true,
    message: 'Successfully followed artist',
    data: { isFollowing: true },
  });
};

// Unfollow an artist
export const unfollowArtist = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { artistId } = req.params;

  if (!artistId) {
    throw new ValidationError('Artist ID is required');
  }

  // Remove follow
  const { error: deleteError } = await supabase
    .from('artist_followers')
    .delete()
    .eq('user_id', userId)
    .eq('artist_id', artistId);

  if (deleteError) {
    logger.error('Error unfollowing artist:', deleteError);
    throw new Error('Failed to unfollow artist');
  }

  res.json({
    success: true,
    message: 'Successfully unfollowed artist',
    data: { isFollowing: false },
  });
};

// Get followed artists
export const getFollowedArtists = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { limit = 20, offset = 0 } = req.query;

  // First get follows
  const { data: follows, error } = await supabase
    .from('artist_followers')
    .select('artist_id, followed_at')
    .eq('user_id', userId)
    .range(Number(offset), Number(offset) + Number(limit) - 1);

  if (error) {
    logger.error('Error fetching followed artists:', error);
    throw new Error('Failed to fetch followed artists');
  }

  if (!follows || follows.length === 0) {
    res.json({
      success: true,
      data: [],
      pagination: { limit: Number(limit), offset: Number(offset), total: 0 },
    });
    return;
  }

  // Get artist IDs
  const artistIds = follows.map(f => f.artist_id);

  // Fetch artist details separately
  const { data: artists } = await supabase
    .from('artists')
    .select('id, stage_name, bio, avatar_url')
    .in('id', artistIds);

  // Map and combine
  const result = follows.map((follow: any) => {
    const artist = artists?.find(a => a.id === follow.artist_id);
    return {
      id: follow.artist_id,
      followedAt: follow.followed_at,
      ...artist,
    };
  }).filter(a => a.stage_name);

  res.json({
    success: true,
    data: result,
    pagination: {
      limit: Number(limit),
      offset: Number(offset),
      total: follows.length,
    },
  });
};

// Check follow status
export const checkFollowStatus = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { artistId } = req.params;

  if (!artistId) {
    throw new ValidationError('Artist ID is required');
  }

  const { data: follow } = await supabase
    .from('artist_followers')
    .select('*')
    .eq('user_id', userId)
    .eq('artist_id', artistId)
    .single();

  res.json({
    success: true,
    data: { isFollowing: !!follow },
  });
};