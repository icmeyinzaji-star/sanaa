"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        await database_1.supabase.rpc('generate_recommendations', {
            p_user_id: userId,
        });
        const { data: recommendations, error } = await database_1.supabase
            .from('recommendations')
            .select('*')
            .eq('user_id', userId)
            .order('score', { ascending: false })
            .limit(25);
        if (error) {
            logger_1.logger.error('Error fetching recommendations:', error);
            return res.status(500).json({ error: 'Failed to fetch recommendations' });
        }
        const contentRecommendations = [];
        for (const rec of recommendations || []) {
            let content = null;
            if (rec.content_type === 'audio') {
                const { data } = await database_1.supabase
                    .from('audio_details')
                    .select('id, title, cover_art_url, artist_name')
                    .eq('id', rec.content_id)
                    .single();
                content = data;
            }
            else if (rec.content_type === 'video') {
                const { data } = await database_1.supabase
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
    }
    catch (error) {
        logger_1.logger.error('Error in recommendations route:', error);
        return res.status(500).json({ error: 'Failed to get recommendations' });
    }
});
router.post('/refresh', auth_1.authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        await database_1.supabase.rpc('generate_recommendations', {
            p_user_id: userId,
        });
        return res.json({ success: true, message: 'Recommendations refreshed' });
    }
    catch (error) {
        logger_1.logger.error('Error refreshing recommendations:', error);
        return res.status(500).json({ error: 'Failed to refresh recommendations' });
    }
});
router.get('/trending', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const { data: videos, error: videoError } = await database_1.supabase
            .from('videos')
            .select('id, title, thumbnail_url, view_count')
            .order('view_count', { ascending: false })
            .limit(Math.floor(limit / 2));
        const { data: audio, error: audioError } = await database_1.supabase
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
    }
    catch (error) {
        logger_1.logger.error('Error fetching trending content:', error);
        return res.status(500).json({ error: 'Failed to fetch trending content' });
    }
});
exports.default = router;
//# sourceMappingURL=recommendationRoutes.js.map