import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/database';
import { NotFoundError, ValidationError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// Like a content (audio or video)
export const likeContent = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { contentId, contentType = 'audio' } = req.body;

  if (!contentId) {
    throw new ValidationError('Content ID is required');
  }

  // Find or create content in contents table
  let contentIdToUse = contentId;
  
  if (contentType === 'audio') {
    // First check if audio exists
    const { data: audio, error: audioError } = await supabase
      .from('audio_tracks')
      .select('id, title, thumbnail_url, duration_seconds, artist_id')
      .eq('id', contentId)
      .single();

    if (audioError || !audio) {
      throw new NotFoundError('Audio not found');
    }

    // Check if content entry exists
    const { data: existingContent } = await supabase
      .from('contents')
      .select('id')
      .eq('id', contentId)
      .single();

    if (!existingContent) {
      // Create content entry for this audio - use upsert to handle race conditions
      const { error: contentError } = await supabase
        .from('contents')
        .upsert({
          id: contentId,
          artist_id: audio.artist_id,
          title: audio.title,
          description: null,
          type: 'audio',
          duration: audio.duration_seconds,
          thumbnail_url: audio.thumbnail_url,
          is_published: true,
        }, { onConflict: 'id' });

      if (contentError) {
        logger.error('Error creating content entry:', contentError);
      }
    }
    
    contentIdToUse = contentId;
  } else if (contentType === 'video') {
    // Check if video exists and create content entry if needed
    const { data: video, error: videoError } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, duration_seconds, artist_id')
      .eq('id', contentId)
      .single();

    if (videoError || !video) {
      throw new NotFoundError('Video not found');
    }

    // Check if content entry exists
    const { data: existingContent } = await supabase
      .from('contents')
      .select('id')
      .eq('id', contentId)
      .single();

    if (!existingContent) {
      const { error: contentError } = await supabase
        .from('contents')
        .upsert({
          id: contentId,
          artist_id: video.artist_id,
          title: video.title,
          description: null,
          type: 'video',
          duration: video.duration_seconds,
          thumbnail_url: video.thumbnail_url,
          is_published: true,
        }, { onConflict: 'id' });

      if (contentError) {
        logger.error('Error creating content entry:', contentError);
      }
    }
    
    contentIdToUse = contentId;
  }

  // Check if already liked
  const { data: existingLike } = await supabase
    .from('likes')
    .select('*')
    .eq('user_id', userId)
    .eq('content_id', contentIdToUse)
    .single();

  if (existingLike) {
    res.json({
      success: true,
      message: 'Content already liked',
      data: { isLiked: true },
    });
    return;
  }

  // Add like
  const { error: insertError } = await supabase
    .from('likes')
    .insert({
      user_id: userId,
      content_id: contentIdToUse,
    });

  if (insertError) {
    logger.error('Error adding like:', insertError);
    throw new Error('Failed to like content');
  }

  res.json({
    success: true,
    message: 'Content liked successfully',
    data: { isLiked: true },
  });
};

// Unlike a content
export const unlikeContent = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { contentId } = req.params;

  if (!contentId) {
    throw new ValidationError('Content ID is required');
  }

  // Remove like
  const { error: deleteError } = await supabase
    .from('likes')
    .delete()
    .eq('user_id', userId)
    .eq('content_id', contentId);

  if (deleteError) {
    logger.error('Error removing like:', deleteError);
    throw new Error('Failed to unlike content');
  }

  res.json({
    success: true,
    message: 'Content unliked successfully',
    data: { isLiked: false },
  });
};

// Check if user has liked a content
export const checkLikeStatus = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { contentId } = req.params;

  if (!contentId) {
    throw new ValidationError('Content ID is required');
  }

  const { data: like } = await supabase
    .from('likes')
    .select('*')
    .eq('user_id', userId)
    .eq('content_id', contentId)
    .single();

  res.json({
    success: true,
    data: { isLiked: !!like },
  });
};

// Get user's liked content
export const getUserLikes = async (req: Request, res: Response, _next: NextFunction): Promise<void> => {
  const userId = (req as any).user?.id;
  const { limit = 20, offset = 0 } = req.query;

  // First get likes
  const { data: likes, error } = await supabase
    .from('likes')
    .select('content_id')
    .eq('user_id', userId)
    .range(Number(offset), Number(offset) + Number(limit) - 1);

  if (error) {
    logger.error('Error fetching likes:', error);
    throw new Error('Failed to fetch likes');
  }

  if (!likes || likes.length === 0) {
    res.json({
      success: true,
      data: [],
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        total: 0,
      },
    });
    return;
  }

  // Get content IDs
  const contentIds = likes.map(like => like.content_id);

  // Fetch audio details
  const { data: audioTracks } = await supabase
    .from('audio_tracks')
    .select('id, title, description, file_url, thumbnail_url, duration_seconds, artist_id, artists(id, stage_name)')
    .in('id', contentIds);

  // Fetch video details
  const { data: videos } = await supabase
    .from('videos')
    .select('id, title, description, file_url, thumbnail_url, duration_seconds, artist_id, artists(id, stage_name)')
    .in('id', contentIds);

  // Combine and transform
  const likedContent = likes.map((like: any) => {
    const contentId = like.content_id;
    const audioTrack = audioTracks?.find(t => t.id === contentId);
    const video = videos?.find(v => v.id === contentId);
    
    const getArtistName = (artistObj: any) => {
      if (!artistObj) return undefined;
      if (Array.isArray(artistObj)) {
        return artistObj[0]?.stage_name;
      }
      return artistObj.stage_name;
    };
    
    if (audioTrack) {
      return {
        id: contentId,
        likedAt: new Date().toISOString(),
        content: {
          ...audioTrack,
          type: 'audio',
          artist_name: getArtistName(audioTrack.artists),
        },
      };
    } else if (video) {
      return {
        id: contentId,
        likedAt: new Date().toISOString(),
        content: {
          ...video,
          type: 'video',
          artist_name: getArtistName(video.artists),
        },
      };
    }
    return null;
  }).filter(item => item !== null);

  res.json({
    success: true,
    data: likedContent,
    pagination: {
      limit: Number(limit),
      offset: Number(offset),
      total: likes.length,
    },
  });
};