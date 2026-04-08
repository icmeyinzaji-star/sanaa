"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const router = (0, express_1.Router)();
router.get('/stats', async (req, res) => {
    try {
        const { count: totalUsers } = await database_1.supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true });
        const { count: totalArtists } = await database_1.supabase
            .from('artists')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true);
        const audioCountQuery = database_1.supabase
            .from('audio_content')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('is_approved', true);
        const videoCountQuery = database_1.supabase
            .from('videos')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true)
            .eq('is_approved', true);
        const [audioResult, videoResult] = await Promise.all([audioCountQuery, videoCountQuery]);
        const totalContent = (audioResult.count || 0) + (videoResult.count || 0);
        const pendingAudioQuery = database_1.supabase
            .from('audio_content')
            .select('*', { count: 'exact', head: true })
            .eq('is_approved', false);
        const pendingVideoQuery = database_1.supabase
            .from('videos')
            .select('*', { count: 'exact', head: true })
            .eq('is_approved', false);
        const [pendingAudio, pendingVideo] = await Promise.all([pendingAudioQuery, pendingVideoQuery]);
        const pendingApprovals = (pendingAudio.count || 0) + (pendingVideo.count || 0);
        const { data: streamStats } = await database_1.supabase
            .from('streams')
            .select('content_type')
            .eq('stream_type', 'play');
        const totalStreams = streamStats?.length || 0;
        const { data: earnings } = await database_1.supabase
            .from('artist_earnings')
            .select('amount');
        const totalRevenue = earnings?.reduce((sum, earning) => sum + parseFloat(earning.amount), 0) || 0;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
        const recentStreamsQuery = database_1.supabase
            .from('streams')
            .select('*', { count: 'exact', head: true })
            .eq('stream_type', 'play')
            .gte('created_at', thirtyDaysAgo.toISOString());
        const olderStreamsQuery = database_1.supabase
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
    }
    catch (error) {
        logger_1.logger.error('Error fetching admin stats:', error);
        res.status(500).json({ error: 'Failed to fetch admin statistics' });
    }
});
router.get('/pending-content', async (req, res) => {
    try {
        const { data: pendingAudio, error: audioError } = await database_1.supabase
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
            logger_1.logger.error('Error fetching pending audio:', audioError);
        }
        const { data: pendingVideo, error: videoError } = await database_1.supabase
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
            logger_1.logger.error('Error fetching pending video:', videoError);
        }
        const pendingContent = [
            ...(pendingAudio || []).map(item => ({
                ...item,
                type: 'audio',
                submitted_at: item.submitted_at
            })),
            ...(pendingVideo || []).map(item => ({
                ...item,
                type: 'video',
                submitted_at: item.submitted_at
            }))
        ].sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
        res.json(pendingContent);
    }
    catch (error) {
        logger_1.logger.error('Error fetching pending content:', error);
        res.status(500).json({ error: 'Failed to fetch pending content' });
    }
});
exports.default = router;
//# sourceMappingURL=adminRoutes.js.map