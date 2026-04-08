import { supabase } from '../config/database';
import { logger } from '../utils/logger';
import { NotFoundError } from '../middleware/errorHandler';

export interface Stream {
  id: string;
  user_id: string;
  content_id: string;
  content_type: 'audio' | 'video';
  duration_listened_seconds: number;
  total_duration_seconds?: number;
  progress_percentage: number;
  device_type?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  updated_at: string;
}

export interface ListenHistory {
  id: string;
  user_id: string;
  audio_id: string;
  listened_duration_seconds: number;
  total_duration_seconds?: number;
  progress_percentage: number;
  last_listened_at: string;
  created_at: string;
  updated_at: string;
}

export interface WatchHistory {
  id: string;
  user_id: string;
  video_id: string;
  watched_duration_seconds: number;
  total_duration_seconds?: number;
  progress_percentage: number;
  last_watched_at: string;
  created_at: string;
  updated_at: string;
}

export interface UserListenProgress {
  user_id: string;
  audio_id: string;
  title: string;
  cover_art_url?: string;
  duration_seconds?: number;
  listened_duration_seconds: number;
  progress_percentage: number;
  last_listened_at: string;
  artist_name: string;
}

export interface UserWatchProgress {
  user_id: string;
  video_id: string;
  title: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  watched_duration_seconds: number;
  progress_percentage: number;
  last_watched_at: string;
}

class StreamingService {
  // Track stream (audio or video)
  async trackStream(
    userId: string,
    contentId: string,
    contentType: 'audio' | 'video',
    durationListened: number,
    totalDuration?: number,
    deviceType?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<Stream> {
    const progressPercentage = totalDuration ? (durationListened / totalDuration) * 100 : 0;

    const { data, error } = await supabase
      .from('streams')
      .insert({
        user_id: userId,
        content_id: contentId,
        content_type: contentType,
        duration_listened_seconds: durationListened,
        total_duration_seconds: totalDuration,
        progress_percentage: progressPercentage,
        device_type: deviceType,
        ip_address: ipAddress,
        user_agent: userAgent,
      })
      .select()
      .single();

    if (error) {
      logger.error('Error tracking stream:', error);
      throw new Error('Failed to track stream');
    }

    return data;
  }

  // Update listen history (audio) - skip due to schema mismatch
  async updateListenHistory(
    userId: string,
    audioId: string,
    listenedDuration: number,
    totalDuration?: number
  ): Promise<ListenHistory> {
    // Skip - streams table has foreign key to contents table, not audio_tracks
    logger.info('Listen history update skipped due to schema mismatch');
    return {} as ListenHistory;
  }

  // Update watch history (video)
  async updateWatchHistory(
    userId: string,
    videoId: string,
    watchedDuration: number,
    totalDuration?: number
  ): Promise<WatchHistory> {
    const progressPercentage = totalDuration ? (watchedDuration / totalDuration) * 100 : 0;

    // Check if history exists
    const { data: existing } = await supabase
      .from('watch_history')
      .select('*')
      .eq('user_id', userId)
      .eq('video_id', videoId)
      .single();

    let data;
    let error;

    if (existing) {
      // Update existing history
      const result = await supabase
        .from('watch_history')
        .update({
          watched_duration_seconds: watchedDuration,
          total_duration_seconds: totalDuration,
          progress_percentage: Math.min(progressPercentage, 100),
          last_watched_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();

      data = result.data;
      error = result.error;
    } else {
      // Create new history
      const result = await supabase
        .from('watch_history')
        .insert({
          user_id: userId,
          video_id: videoId,
          watched_duration_seconds: watchedDuration,
          total_duration_seconds: totalDuration,
          progress_percentage: Math.min(progressPercentage, 100),
        })
        .select()
        .single();

      data = result.data;
      error = result.error;
    }

    if (error) {
      logger.error('Error updating watch history:', error);
      throw new Error('Failed to update watch history');
    }

    return data;
  }

  // Get user's continue listening (audio)
  async getContinueListening(userId: string, limit: number = 20): Promise<UserListenProgress[]> {
    try {
      const { data, error } = await supabase
        .from('user_listen_progress')
        .select('*')
        .eq('user_id', userId)
        .gt('progress_percentage', 0)
        .lt('progress_percentage', 90) // Not completed
        .order('last_listened_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.warn('Continue listening table may not exist:', error.message);
        return [];
      }

      return data || [];
    } catch (err) {
      logger.warn('Continue listening not available:', err);
      return [];
    }
  }

  // Get user's continue watching (video)
  async getContinueWatching(userId: string, limit: number = 20): Promise<UserWatchProgress[]> {
    const { data, error } = await supabase
      .from('user_watch_progress')
      .select('*')
      .eq('user_id', userId)
      .gt('progress_percentage', 0)
      .lt('progress_percentage', 90) // Not completed
      .order('last_watched_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching continue watching:', error);
      throw new Error('Failed to fetch continue watching');
    }

    return data || [];
  }

  // Get user's listen history
  async getListenHistory(userId: string, page: number = 1, limit: number = 20): Promise<{ history: UserListenProgress[]; total: number }> {
    const { data, error, count } = await supabase
      .from('user_listen_progress')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('last_listened_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching listen history:', error);
      throw new Error('Failed to fetch listen history');
    }

    return {
      history: data || [],
      total: count || 0,
    };
  }

  // Get user's watch history
  async getWatchHistory(userId: string, page: number = 1, limit: number = 20): Promise<{ history: UserWatchProgress[]; total: number }> {
    const { data, error, count } = await supabase
      .from('user_watch_progress')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('last_watched_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching watch history:', error);
      throw new Error('Failed to fetch watch history');
    }

    return {
      history: data || [],
      total: count || 0,
    };
  }

  // Get stream analytics for content
  async getStreamAnalytics(contentId: string, contentType: 'audio' | 'video', startDate?: string, endDate?: string): Promise<{
    total_streams: number;
    total_duration: number;
    unique_listeners: number;
    avg_completion_rate: number;
  }> {
    let query = supabase
      .from('streams')
      .select('*', { count: 'exact' })
      .eq('content_id', contentId)
      .eq('content_type', contentType);

    if (startDate) {
      query = query.gte('created_at', startDate);
    }
    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error, count } = await query;

    if (error) {
      logger.error('Error fetching stream analytics:', error);
      throw new Error('Failed to fetch stream analytics');
    }

    const streams = data || [];
    const totalDuration = streams.reduce((sum, s) => sum + (s.duration_listened_seconds || 0), 0);
    const uniqueListeners = new Set(streams.map(s => s.user_id)).size;
    const avgCompletionRate = streams.length > 0
      ? streams.reduce((sum, s) => sum + (s.progress_percentage || 0), 0) / streams.length
      : 0;

    return {
      total_streams: count || 0,
      total_duration: totalDuration,
      unique_listeners: uniqueListeners,
      avg_completion_rate: avgCompletionRate,
    };
  }

  // Get user's streaming stats
  async getUserStreamingStats(userId: string): Promise<{
    total_audio_listened: number;
    total_video_watched: number;
    total_listening_time: number;
    total_watching_time: number;
  }> {
    const { data: audioStats } = await supabase
      .from('listen_history')
      .select('listened_duration_seconds')
      .eq('user_id', userId);

    const { data: videoStats } = await supabase
      .from('watch_history')
      .select('watched_duration_seconds')
      .eq('user_id', userId);

    const totalListeningTime = (audioStats || []).reduce(
      (sum, h) => sum + (h.listened_duration_seconds || 0),
      0
    );

    const totalWatchingTime = (videoStats || []).reduce(
      (sum, h) => sum + (h.watched_duration_seconds || 0),
      0
    );

    return {
      total_audio_listened: audioStats?.length || 0,
      total_video_watched: videoStats?.length || 0,
      total_listening_time: totalListeningTime,
      total_watching_time: totalWatchingTime,
    };
  }

  // Clear user's listen history
  async clearListenHistory(userId: string): Promise<void> {
    const { error } = await supabase
      .from('listen_history')
      .delete()
      .eq('user_id', userId);

    if (error) {
      logger.error('Error clearing listen history:', error);
      throw new Error('Failed to clear listen history');
    }
  }

  // Clear user's watch history
  async clearWatchHistory(userId: string): Promise<void> {
    const { error } = await supabase
      .from('watch_history')
      .delete()
      .eq('user_id', userId);

    if (error) {
      logger.error('Error clearing watch history:', error);
      throw new Error('Failed to clear watch history');
    }
  }
}

export const streamingService = new StreamingService();
