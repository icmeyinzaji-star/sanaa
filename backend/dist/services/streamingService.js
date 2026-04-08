"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.streamingService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
class StreamingService {
    async trackStream(userId, contentId, contentType, durationListened, totalDuration, deviceType, ipAddress, userAgent) {
        const progressPercentage = totalDuration ? (durationListened / totalDuration) * 100 : 0;
        const { data, error } = await database_1.supabase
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
            logger_1.logger.error('Error tracking stream:', error);
            throw new Error('Failed to track stream');
        }
        return data;
    }
    async updateListenHistory(userId, audioId, listenedDuration, totalDuration) {
        logger_1.logger.info('Listen history update skipped due to schema mismatch');
        return {};
    }
    async updateWatchHistory(userId, videoId, watchedDuration, totalDuration) {
        const progressPercentage = totalDuration ? (watchedDuration / totalDuration) * 100 : 0;
        const { data: existing } = await database_1.supabase
            .from('watch_history')
            .select('*')
            .eq('user_id', userId)
            .eq('video_id', videoId)
            .single();
        let data;
        let error;
        if (existing) {
            const result = await database_1.supabase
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
        }
        else {
            const result = await database_1.supabase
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
            logger_1.logger.error('Error updating watch history:', error);
            throw new Error('Failed to update watch history');
        }
        return data;
    }
    async getContinueListening(userId, limit = 20) {
        try {
            const { data, error } = await database_1.supabase
                .from('user_listen_progress')
                .select('*')
                .eq('user_id', userId)
                .gt('progress_percentage', 0)
                .lt('progress_percentage', 90)
                .order('last_listened_at', { ascending: false })
                .limit(limit);
            if (error) {
                logger_1.logger.warn('Continue listening table may not exist:', error.message);
                return [];
            }
            return data || [];
        }
        catch (err) {
            logger_1.logger.warn('Continue listening not available:', err);
            return [];
        }
    }
    async getContinueWatching(userId, limit = 20) {
        const { data, error } = await database_1.supabase
            .from('user_watch_progress')
            .select('*')
            .eq('user_id', userId)
            .gt('progress_percentage', 0)
            .lt('progress_percentage', 90)
            .order('last_watched_at', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching continue watching:', error);
            throw new Error('Failed to fetch continue watching');
        }
        return data || [];
    }
    async getListenHistory(userId, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('user_listen_progress')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .order('last_listened_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching listen history:', error);
            throw new Error('Failed to fetch listen history');
        }
        return {
            history: data || [],
            total: count || 0,
        };
    }
    async getWatchHistory(userId, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('user_watch_progress')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .order('last_watched_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching watch history:', error);
            throw new Error('Failed to fetch watch history');
        }
        return {
            history: data || [],
            total: count || 0,
        };
    }
    async getStreamAnalytics(contentId, contentType, startDate, endDate) {
        let query = database_1.supabase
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
            logger_1.logger.error('Error fetching stream analytics:', error);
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
    async getUserStreamingStats(userId) {
        const { data: audioStats } = await database_1.supabase
            .from('listen_history')
            .select('listened_duration_seconds')
            .eq('user_id', userId);
        const { data: videoStats } = await database_1.supabase
            .from('watch_history')
            .select('watched_duration_seconds')
            .eq('user_id', userId);
        const totalListeningTime = (audioStats || []).reduce((sum, h) => sum + (h.listened_duration_seconds || 0), 0);
        const totalWatchingTime = (videoStats || []).reduce((sum, h) => sum + (h.watched_duration_seconds || 0), 0);
        return {
            total_audio_listened: audioStats?.length || 0,
            total_video_watched: videoStats?.length || 0,
            total_listening_time: totalListeningTime,
            total_watching_time: totalWatchingTime,
        };
    }
    async clearListenHistory(userId) {
        const { error } = await database_1.supabase
            .from('listen_history')
            .delete()
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error clearing listen history:', error);
            throw new Error('Failed to clear listen history');
        }
    }
    async clearWatchHistory(userId) {
        const { error } = await database_1.supabase
            .from('watch_history')
            .delete()
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error clearing watch history:', error);
            throw new Error('Failed to clear watch history');
        }
    }
}
exports.streamingService = new StreamingService();
//# sourceMappingURL=streamingService.js.map