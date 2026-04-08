"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recommendationService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
class RecommendationService {
    async generateRecommendations(userId) {
        try {
            const { error } = await database_1.supabase.rpc('generate_recommendations', {
                p_user_id: userId,
            });
            if (error) {
                logger_1.logger.error('Error generating recommendations:', error);
            }
        }
        catch (error) {
            logger_1.logger.error('Error in generateRecommendations:', error);
        }
    }
    async getUserRecommendations(userId, limit = 20) {
        const { data: recommendations, error } = await database_1.supabase
            .from('recommendations')
            .select('*')
            .eq('user_id', userId)
            .order('score', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching recommendations:', error);
            return [];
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
        return contentRecommendations;
    }
    async getAudioRecommendations(userId, limit = 20) {
        const { data: recommendations, error } = await database_1.supabase
            .from('recommendations')
            .select('*')
            .eq('user_id', userId)
            .eq('content_type', 'audio')
            .order('score', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching audio recommendations:', error);
            return [];
        }
        const contentRecommendations = [];
        for (const rec of recommendations || []) {
            const { data: audio } = await database_1.supabase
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
    async getVideoRecommendations(userId, limit = 20) {
        const { data: recommendations, error } = await database_1.supabase
            .from('recommendations')
            .select('*')
            .eq('user_id', userId)
            .eq('content_type', 'video')
            .order('score', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching video recommendations:', error);
            return [];
        }
        const contentRecommendations = [];
        for (const rec of recommendations || []) {
            const { data: video } = await database_1.supabase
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
    async getSimilarContent(contentId, contentType, limit = 10) {
        let genre;
        if (contentType === 'audio') {
            const { data } = await database_1.supabase
                .from('audio_content')
                .select('genre')
                .eq('id', contentId)
                .single();
            genre = data?.genre;
        }
        else {
            const { data } = await database_1.supabase
                .from('videos')
                .select('genre')
                .eq('id', contentId)
                .single();
            genre = data?.genre;
        }
        if (!genre) {
            return [];
        }
        const contentRecommendations = [];
        if (contentType === 'audio') {
            const { data: similarAudio } = await database_1.supabase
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
        }
        else {
            const { data: similarVideos } = await database_1.supabase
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
    async getTrendingContent(limit = 20) {
        const contentRecommendations = [];
        const { data: trendingAudio } = await database_1.supabase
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
        const { data: trendingVideos } = await database_1.supabase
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
    async getContentBasedOnHistory(userId, limit = 20) {
        const contentRecommendations = [];
        const { data: listenHistory } = await database_1.supabase
            .from('listen_history')
            .select('audio_id')
            .eq('user_id', userId)
            .order('last_listened_at', { ascending: false })
            .limit(50);
        const audioIds = (listenHistory || []).map(h => h.audio_id);
        if (audioIds.length > 0) {
            const { data: audioGenres } = await database_1.supabase
                .from('audio_content')
                .select('genre')
                .in('id', audioIds);
            const genreCounts = {};
            for (const audio of audioGenres || []) {
                if (audio.genre) {
                    genreCounts[audio.genre] = (genreCounts[audio.genre] || 0) + 1;
                }
            }
            const topGenres = Object.entries(genreCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([genre]) => genre);
            for (const genre of topGenres) {
                const { data: genreAudio } = await database_1.supabase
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
        const { data: watchHistory } = await database_1.supabase
            .from('watch_history')
            .select('video_id')
            .eq('user_id', userId)
            .order('last_watched_at', { ascending: false })
            .limit(50);
        const videoIds = (watchHistory || []).map(h => h.video_id);
        if (videoIds.length > 0) {
            const { data: videoGenres } = await database_1.supabase
                .from('videos')
                .select('genre')
                .in('id', videoIds);
            const genreCounts = {};
            for (const video of videoGenres || []) {
                if (video.genre) {
                    genreCounts[video.genre] = (genreCounts[video.genre] || 0) + 1;
                }
            }
            const topGenres = Object.entries(genreCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([genre]) => genre);
            for (const genre of topGenres) {
                const { data: genreVideos } = await database_1.supabase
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
    async clearUserRecommendations(userId) {
        const { error } = await database_1.supabase
            .from('recommendations')
            .delete()
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error clearing recommendations:', error);
        }
    }
}
exports.recommendationService = new RecommendationService();
//# sourceMappingURL=recommendationService.js.map