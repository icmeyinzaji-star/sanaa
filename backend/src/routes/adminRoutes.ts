import { Router } from 'express';
import { supabase } from '../config/database';
import { logger } from '../utils/logger';

const router = Router();

// Get admin statistics
router.get('/stats', async (req, res) => {
  try {
    // Get total users
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    // Get total artists
    const { count: totalArtists } = await supabase
      .from('artists')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    // Get total content
    const audioCountQuery = supabase
      .from('audio_content')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('is_approved', true);

    const videoCountQuery = supabase
      .from('videos')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('is_approved', true);

    const [audioResult, videoResult] = await Promise.all([audioCountQuery, videoCountQuery]);
    const totalContent = (audioResult.count || 0) + (videoResult.count || 0);

    // Get pending approvals
    const pendingAudioQuery = supabase
      .from('audio_content')
      .select('*', { count: 'exact', head: true })
      .eq('is_approved', false);

    const pendingVideoQuery = supabase
      .from('videos')
      .select('*', { count: 'exact', head: true })
      .eq('is_approved', false);

    const [pendingAudio, pendingVideo] = await Promise.all([pendingAudioQuery, pendingVideoQuery]);
    const pendingApprovals = (pendingAudio.count || 0) + (pendingVideo.count || 0);

    // Get total streams
    const { data: streamStats } = await supabase
      .from('streams')
      .select('content_type')
      .eq('stream_type', 'play');

    const totalStreams = streamStats?.length || 0;

    // Get total revenue (simplified)
    const { data: earnings } = await supabase
      .from('artist_earnings')
      .select('amount');

    const totalRevenue = earnings?.reduce((sum, earning) => sum + parseFloat(earning.amount), 0) || 0;

    // Get monthly growth (simplified - last 30 days vs previous 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const recentStreamsQuery = supabase
      .from('streams')
      .select('*', { count: 'exact', head: true })
      .eq('stream_type', 'play')
      .gte('created_at', thirtyDaysAgo.toISOString());

    const olderStreamsQuery = supabase
      .from('streams')
      .select('*', { count: 'exact', head: true })
      .eq('stream_type', 'play')
      .gte('created_at', sixtyDaysAgo.toISOString())
      .lt('created_at', thirtyDaysAgo.toISOString());

    const [recentStreams, olderStreams] = await Promise.all([recentStreamsQuery, olderStreamsQuery]);

    const monthlyGrowth = olderStreams.count && olderStreams.count > 0
      ? (((recentStreams.count || 0) - olderStreams.count) / olderStreams.count) * 100
      : 0;

    res.json({
      totalUsers: totalUsers || 0,
      totalArtists: totalArtists || 0,
      totalContent,
      pendingApprovals,
      totalStreams,
      totalRevenue,
      monthlyGrowth
    });
  } catch (error) {
    logger.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to fetch admin statistics' });
  }
});

// Get pending content for approval
router.get('/pending-content', async (req, res) => {
  try {
    // Get pending audio content
    const { data: pendingAudio, error: audioError } = await supabase
      .from('audio_details')
      .select(`
        id,
        title,
        description,
        cover_art_url,
        duration_seconds,
        genre,
        submitted_at: created_at,
        artist_name
      `)
      .eq('is_approved', false)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (audioError) {
      logger.error('Error fetching pending audio:', audioError);
    }

    // Get pending video content
    const { data: pendingVideo, error: videoError } = await supabase
      .from('videos')
      .select(`
        id,
        title,
        description,
        thumbnail_url,
        duration_seconds,
        genre,
        submitted_at: created_at,
        artist_name
      `)
      .eq('is_approved', false)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (videoError) {
      logger.error('Error fetching pending video:', videoError);
    }

    // Combine and format results
    const pendingContent = [
      ...(pendingAudio || []).map(item => ({
        ...item,
        type: 'audio' as const,
        submitted_at: item.submitted_at
      })),
      ...(pendingVideo || []).map(item => ({
        ...item,
        type: 'video' as const,
        submitted_at: item.submitted_at
      }))
    ].sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());

    res.json(pendingContent);
  } catch (error) {
    logger.error('Error fetching pending content:', error);
    res.status(500).json({ error: 'Failed to fetch pending content' });
  }
});

export default router;