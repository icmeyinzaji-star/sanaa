import { supabase } from '../config/database';
import { logger } from '../utils/logger';

export interface Recommendation {
  id: string;
  user_id: string;
  content_id: string;
  content_type: 'audio' | 'video';
  score: number;
  reason: string;
  created_at: string;
}

export interface ContentRecommendation {
  id: string;
  title: string;
  cover_url?: string;
  artist_name?: string;
  content_type: 'audio' | 'video';
  score: number;
  reason: string;
}

class RecommendationService {
  // Generate recommendations for user
  async generateRecommendations(userId: string): Promise<void> {
    try {
      // Use database function to generate recommendations
      const { error } = await supabase.rpc('generate_recommendations', {
        p_user_id: userId,
      });

      if (error) {
        logger.error('Error generating recommendations:', error);
      }
    } catch (error) {
      logger.error('Error in generateRecommendations:', error);
    }
  }

  // Get user's recommendations
  async getUserRecommendations(userId: string, limit: number = 20): Promise<ContentRecommendation[]> {
    const { data: recommendations, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('score', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching recommendations:', error);
      return [];
    }

    // Fetch content details for each recommendation
    const contentRecommendations: ContentRecommendation[] = [];

    for (const rec of recommendations || []) {
      let content: any = null;

      if (rec.content_type === 'audio') {
        const { data } = await supabase
          .from('audio_details')
          .select('id, title, cover_art_url, artist_name')
          .eq('id', rec.content_id)
          .single();
        content = data;
      } else if (rec.content_type === 'video') {
        const { data } = await supabase
          .from('videos')
          .select('id, title, thumbnail_url')
          .eq('id', rec.content_id)
          .single();
        content = data;
      }

      if (content) {
        contentRecommendations.push({
          id: content.id,
          title: content.title,
          cover_url: content.cover_art_url || content.thumbnail_url,
          artist_name: content.artist_name,
          content_type: rec.content_type,
          score: rec.score,
          reason: rec.reason,
        });
      }
    }

    return contentRecommendations;
  }

  // Get personalized audio recommendations
  async getAudioRecommendations(userId: string, limit: number = 20): Promise<ContentRecommendation[]> {
    const { data: recommendations, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .eq('content_type', 'audio')
      .order('score', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching audio recommendations:', error);
      return [];
    }

    const contentRecommendations: ContentRecommendation[] = [];

    for (const rec of recommendations || []) {
      const { data: audio } = await supabase
        .from('audio_details')
        .select('id, title, cover_art_url, artist_name')
        .eq('id', rec.content_id)
        .single();

      if (audio) {
        contentRecommendations.push({
          id: audio.id,
          title: audio.title,
          cover_url: audio.cover_art_url,
          artist_name: audio.artist_name,
          content_type: 'audio',
          score: rec.score,
          reason: rec.reason,
        });
      }
    }

    return contentRecommendations;
  }

  // Get personalized video recommendations
  async getVideoRecommendations(userId: string, limit: number = 20): Promise<ContentRecommendation[]> {
    const { data: recommendations, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .eq('content_type', 'video')
      .order('score', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching video recommendations:', error);
      return [];
    }

    const contentRecommendations: ContentRecommendation[] = [];

    for (const rec of recommendations || []) {
      const { data: video } = await supabase
        .from('videos')
        .select('id, title, thumbnail_url')
        .eq('id', rec.content_id)
        .single();

      if (video) {
        contentRecommendations.push({
          id: video.id,
          title: video.title,
          cover_url: video.thumbnail_url,
          content_type: 'video',
          score: rec.score,
          reason: rec.reason,
        });
      }
    }

    return contentRecommendations;
  }

  // Get similar content based on genre
  async getSimilarContent(contentId: string, contentType: 'audio' | 'video', limit: number = 10): Promise<ContentRecommendation[]> {
    let genre: string | undefined;

    if (contentType === 'audio') {
      const { data } = await supabase
        .from('audio_content')
        .select('genre')
        .eq('id', contentId)
        .single();
      genre = data?.genre;
    } else {
      const { data } = await supabase
        .from('videos')
        .select('genre')
        .eq('id', contentId)
        .single();
      genre = data?.genre;
    }

    if (!genre) {
      return [];
    }

    const contentRecommendations: ContentRecommendation[] = [];

    if (contentType === 'audio') {
      const { data: similarAudio } = await supabase
        .from('audio_details')
        .select('id, title, cover_art_url, artist_name')
        .eq('genre', genre)
        .neq('id', contentId)
        .order('play_count', { ascending: false })
        .limit(limit);

      for (const audio of similarAudio || []) {
        contentRecommendations.push({
          id: audio.id,
          title: audio.title,
          cover_url: audio.cover_art_url,
          artist_name: audio.artist_name,
          content_type: 'audio',
          score: 0.7,
          reason: `Similar to ${genre} music`,
        });
      }
    } else {
      const { data: similarVideos } = await supabase
        .from('videos')
        .select('id, title, thumbnail_url')
        .eq('genre', genre)
        .neq('id', contentId)
        .order('view_count', { ascending: false })
        .limit(limit);

      for (const video of similarVideos || []) {
        contentRecommendations.push({
          id: video.id,
          title: video.title,
          cover_url: video.thumbnail_url,
          content_type: 'video',
          score: 0.7,
          reason: `Similar to ${genre} content`,
        });
      }
    }

    return contentRecommendations;
  }

  // Get trending content
  async getTrendingContent(limit: number = 20): Promise<ContentRecommendation[]> {
    const contentRecommendations: ContentRecommendation[] = [];

    // Get trending audio
    const { data: trendingAudio } = await supabase
      .from('audio_details')
      .select('id, title, cover_art_url, artist_name, play_count')
      .order('play_count', { ascending: false })
      .limit(Math.floor(limit / 2));

    for (const audio of trendingAudio || []) {
      contentRecommendations.push({
        id: audio.id,
        title: audio.title,
        cover_url: audio.cover_art_url,
        artist_name: audio.artist_name,
        content_type: 'audio',
        score: 0.9,
        reason: 'Trending now',
      });
    }

    // Get trending videos
    const { data: trendingVideos } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, view_count')
      .order('view_count', { ascending: false })
      .limit(Math.floor(limit / 2));

    for (const video of trendingVideos || []) {
      contentRecommendations.push({
        id: video.id,
        title: video.title,
        cover_url: video.thumbnail_url,
        content_type: 'video',
        score: 0.9,
        reason: 'Trending now',
      });
    }

    return contentRecommendations;
  }

  // Get content based on user's listening/watching history
  async getContentBasedOnHistory(userId: string, limit: number = 20): Promise<ContentRecommendation[]> {
    const contentRecommendations: ContentRecommendation[] = [];

    // Get user's top genres from listen history
    const { data: listenHistory } = await supabase
      .from('listen_history')
      .select('audio_id')
      .eq('user_id', userId)
      .order('last_listened_at', { ascending: false })
      .limit(50);

    const audioIds = (listenHistory || []).map(h => h.audio_id);

    if (audioIds.length > 0) {
      const { data: audioGenres } = await supabase
        .from('audio_content')
        .select('genre')
        .in('id', audioIds);

      const genreCounts: Record<string, number> = {};
      for (const audio of audioGenres || []) {
        if (audio.genre) {
          genreCounts[audio.genre] = (genreCounts[audio.genre] || 0) + 1;
        }
      }

      const topGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([genre]) => genre);

      // Get recommendations based on top genres
      for (const genre of topGenres) {
        const { data: genreAudio } = await supabase
          .from('audio_details')
          .select('id, title, cover_art_url, artist_name')
          .eq('genre', genre)
          .not('id', 'in', `(${audioIds.join(',')})`)
          .order('play_count', { ascending: false })
          .limit(5);

        for (const audio of genreAudio || []) {
          contentRecommendations.push({
            id: audio.id,
            title: audio.title,
            cover_url: audio.cover_art_url,
            artist_name: audio.artist_name,
            content_type: 'audio',
            score: 0.8,
            reason: `Based on your ${genre} listening`,
          });
        }
      }
    }

    // Get user's top genres from watch history
    const { data: watchHistory } = await supabase
      .from('watch_history')
      .select('video_id')
      .eq('user_id', userId)
      .order('last_watched_at', { ascending: false })
      .limit(50);

    const videoIds = (watchHistory || []).map(h => h.video_id);

    if (videoIds.length > 0) {
      const { data: videoGenres } = await supabase
        .from('videos')
        .select('genre')
        .in('id', videoIds);

      const genreCounts: Record<string, number> = {};
      for (const video of videoGenres || []) {
        if (video.genre) {
          genreCounts[video.genre] = (genreCounts[video.genre] || 0) + 1;
        }
      }

      const topGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([genre]) => genre);

      // Get recommendations based on top genres
      for (const genre of topGenres) {
        const { data: genreVideos } = await supabase
          .from('videos')
          .select('id, title, thumbnail_url')
          .eq('genre', genre)
          .not('id', 'in', `(${videoIds.join(',')})`)
          .order('view_count', { ascending: false })
          .limit(5);

        for (const video of genreVideos || []) {
          contentRecommendations.push({
            id: video.id,
            title: video.title,
            cover_url: video.thumbnail_url,
            content_type: 'video',
            score: 0.8,
            reason: `Based on your ${genre} watching`,
          });
        }
      }
    }

    return contentRecommendations.slice(0, limit);
  }

  // Clear user's recommendations
  async clearUserRecommendations(userId: string): Promise<void> {
    const { error } = await supabase
      .from('recommendations')
      .delete()
      .eq('user_id', userId);

    if (error) {
      logger.error('Error clearing recommendations:', error);
    }
  }
}

export const recommendationService = new RecommendationService();
