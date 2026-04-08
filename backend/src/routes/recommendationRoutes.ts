import { Router } from 'express';
import { supabase } from '../config/database';
import { logger } from '../utils/logger';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Get user recommendations
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Generate fresh recommendations
    await supabase.rpc('generate_recommendations', {
      p_user_id: userId,
    });

    // Get recommendations with content details
    const { data: recommendations, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('score', { ascending: false })
      .limit(25);

    if (error) {
      logger.error('Error fetching recommendations:', error);
      return res.status(500).json({ error: 'Failed to fetch recommendations' });
    }

    // Fetch content details for each recommendation
    const contentRecommendations = [];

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

    return res.json(contentRecommendations);
  } catch (error) {
    logger.error('Error in recommendations route:', error);
    return res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

// Refresh recommendations for user
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    await supabase.rpc('generate_recommendations', {
      p_user_id: userId,
    });

    return res.json({ success: true, message: 'Recommendations refreshed' });
  } catch (error) {
    logger.error('Error refreshing recommendations:', error);
    return res.status(500).json({ error: 'Failed to refresh recommendations' });
  }
});

// Get trending content (public, no auth required)
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;

    const { data: videos, error: videoError } = await supabase
      .from('videos')
      .select('id, title, thumbnail_url, view_count')
      .order('view_count', { ascending: false })
      .limit(Math.floor(limit / 2));

    const { data: audio, error: audioError } = await supabase
      .from('audio_details')
      .select('id, title, cover_art_url, artist_name, play_count')
      .order('play_count', { ascending: false })
      .limit(Math.floor(limit / 2));

    const trending = [];

    for (const video of videos || []) {
      trending.push({
        id: video.id,
        title: video.title,
        cover_url: video.thumbnail_url,
        content_type: 'video',
        score: 0.9,
        reason: 'Trending now',
      });
    }

    for (const audioItem of audio || []) {
      trending.push({
        id: audioItem.id,
        title: audioItem.title,
        cover_url: audioItem.cover_art_url,
        artist_name: audioItem.artist_name,
        content_type: 'audio',
        score: 0.9,
        reason: 'Trending now',
      });
    }

    trending.sort((a, b) => b.score - a.score);

    return res.json(trending.slice(0, limit));
  } catch (error) {
    logger.error('Error fetching trending content:', error);
    return res.status(500).json({ error: 'Failed to fetch trending content' });
  }
});

export default router;