"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.artistService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const errorHandler_1 = require("../middleware/errorHandler");
class ArtistService {
    async getArtistById(artistId) {
        const { data, error } = await database_1.supabase
            .from('artists')
            .select('*')
            .eq('id', artistId)
            .single();
        if (error || !data) {
            throw new errorHandler_1.NotFoundError('Artist not found');
        }
        return data;
    }
    async getArtistByUserId(userId) {
        const { data, error } = await database_1.supabase
            .from('artists')
            .select('*')
            .eq('user_id', userId)
            .single();
        if (error) {
            return null;
        }
        return data;
    }
    async createArtist(userId, artistData) {
        const existingArtist = await this.getArtistByUserId(userId);
        if (existingArtist) {
            throw new errorHandler_1.ConflictError('Artist profile already exists for this user');
        }
        const { data, error } = await database_1.supabase
            .from('artists')
            .insert({
            user_id: userId,
            stage_name: artistData.stage_name,
            bio: artistData.bio,
        })
            .select('*')
            .single();
        if (error) {
            logger_1.logger.error('Error creating artist:', error);
            throw new Error('Failed to create artist profile');
        }
        return data;
    }
    async updateArtist(artistId, userId, updates) {
        const artist = await this.getArtistById(artistId);
        if (artist.user_id !== userId) {
            throw new errorHandler_1.UnauthorizedError('Not authorized to update this artist profile');
        }
        const { data, error } = await database_1.supabase
            .from('artists')
            .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
            .eq('id', artistId)
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error updating artist:', error);
            throw new Error('Failed to update artist profile');
        }
        return data;
    }
    async getArtistDashboardStats(artistId) {
        const { data: artist, error: artistError } = await database_1.supabase
            .from('artists')
            .select('stage_name')
            .eq('id', artistId)
            .single();
        const { count: audioCount } = await database_1.supabase
            .from('audio_tracks')
            .select('*', { count: 'exact', head: true })
            .eq('artist_id', artistId);
        const { count: videoCount } = await database_1.supabase
            .from('videos')
            .select('*', { count: 'exact', head: true })
            .eq('artist_id', artistId);
        const { data: audioTracks } = await database_1.supabase
            .from('audio_tracks')
            .select('play_count')
            .eq('artist_id', artistId);
        const totalStreams = audioTracks?.reduce((sum, track) => sum + (track.play_count || 0), 0) || 0;
        const { data: earnings } = await database_1.supabase
            .from('artist_earnings')
            .select('amount')
            .eq('artist_id', artistId);
        const totalEarnings = earnings?.reduce((sum, e) => sum + (Number(e.amount) || 0), 0) || 0;
        const stats = {
            artist_id: artistId,
            stage_name: artist?.stage_name || 'My Music',
            total_streams: totalStreams,
            total_earnings: totalEarnings,
            total_audio: audioCount || 0,
            total_video: videoCount || 0,
            total_audio_plays: totalStreams,
            total_video_plays: 0,
            total_favorites: 0,
        };
        return stats;
    }
    async getArtistTracks(artistId) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*')
            .eq('artist_id', artistId)
            .order('created_at', { ascending: false });
        if (error) {
            logger_1.logger.error('Error fetching artist tracks:', error);
            return [];
        }
        return data || [];
    }
    async getArtists(page = 1, limit = 20, filters) {
        let query = database_1.supabase
            .from('artists')
            .select('*', { count: 'exact' });
        if (filters?.is_verified !== undefined) {
            query = query.eq('is_verified', filters.is_verified);
        }
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        const { data, error, count } = await query
            .range(from, to);
        if (error) {
            logger_1.logger.error('Error fetching artists:', error);
            throw new Error('Failed to fetch artists');
        }
        return {
            artists: data || [],
            total: count || 0,
        };
    }
    async getFeaturedArtists(limit = 10) {
        const { data, error } = await database_1.supabase
            .from('artists')
            .select('*')
            .eq('is_active', true)
            .eq('is_verified', true)
            .order('total_streams', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching featured artists:', error);
            throw new Error('Failed to fetch featured artists');
        }
        return data || [];
    }
    async searchArtists(query, limit = 20) {
        const { data, error } = await database_1.supabase
            .from('artists')
            .select('*')
            .eq('is_active', true)
            .ilike('stage_name', `%${query}%`)
            .order('total_streams', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error searching artists:', error);
            throw new Error('Failed to search artists');
        }
        return data || [];
    }
    async updateArtistEarnings(artistId, amount) {
        const { error } = await database_1.supabase
            .from('artists')
            .update({
            total_earnings: database_1.supabase.rpc('increment', { amount }),
            updated_at: new Date().toISOString(),
        })
            .eq('id', artistId);
        if (error) {
            logger_1.logger.error('Error updating artist earnings:', error);
            throw new Error('Failed to update artist earnings');
        }
    }
    async getArtistEarnings(artistId, startDate, endDate) {
        let query = database_1.supabase
            .from('artist_earnings')
            .select('*')
            .eq('artist_id', artistId)
            .order('period_start', { ascending: false });
        if (startDate) {
            query = query.gte('period_start', startDate);
        }
        if (endDate) {
            query = query.lte('period_end', endDate);
        }
        const { data, error } = await query;
        if (error) {
            logger_1.logger.error('Error fetching artist earnings:', error);
            throw new Error('Failed to fetch artist earnings');
        }
        return data || [];
    }
}
exports.artistService = new ArtistService();
//# sourceMappingURL=artistService.js.map