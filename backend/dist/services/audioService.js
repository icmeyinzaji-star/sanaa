"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.audioService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const errorHandler_1 = require("../middleware/errorHandler");
class AudioService {
    generateSlug(title) {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    async getAudioById(audioId) {
        const { data: audio, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)')
            .eq('id', audioId)
            .single();
        if (error || !audio) {
            throw new errorHandler_1.NotFoundError('Audio content not found');
        }
        return {
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        };
    }
    async getAudioBySlug(slug) {
        return this.getAudioById(slug);
    }
    async createAudio(artistId, userId, audioData) {
        const { data: artist, error: artistError } = await database_1.supabase
            .from('artists')
            .select('user_id')
            .eq('id', artistId)
            .single();
        if (artistError || !artist) {
            throw new errorHandler_1.NotFoundError('Artist not found');
        }
        if (artist.user_id !== userId) {
            throw new errorHandler_1.UnauthorizedError('Not authorized to create content for this artist');
        }
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .insert({
            artist_id: artistId,
            title: audioData.title,
            description: audioData.description,
            duration_seconds: audioData.duration_seconds || 0,
            file_url: audioData.audio_url,
            thumbnail_url: audioData.cover_art_url,
            is_published: false,
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error creating audio:', error);
            throw new Error('Failed to create audio content');
        }
        return data;
    }
    async updateAudio(audioId, userId, updates) {
        const { data: audio, error: audioError } = await database_1.supabase
            .from('audio_content')
            .select('*, artists(user_id)')
            .eq('id', audioId)
            .single();
        if (audioError || !audio) {
            throw new errorHandler_1.NotFoundError('Audio content not found');
        }
        if (audio.artists.user_id !== userId) {
            throw new errorHandler_1.UnauthorizedError('Not authorized to update this audio');
        }
        const updateData = { ...updates };
        if (updates.title) {
            updateData.slug = this.generateSlug(updates.title);
        }
        const { data, error } = await database_1.supabase
            .from('audio_content')
            .update({
            ...updateData,
            updated_at: new Date().toISOString(),
        })
            .eq('id', audioId)
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error updating audio:', error);
            throw new Error('Failed to update audio content');
        }
        return data;
    }
    async deleteAudio(audioId, userId) {
        const { data: audio, error: audioError } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(user_id)')
            .eq('id', audioId)
            .single();
        if (audioError || !audio) {
            throw new errorHandler_1.NotFoundError('Audio content not found');
        }
        if (audio.artists.user_id !== userId) {
            throw new errorHandler_1.UnauthorizedError('Not authorized to delete this audio');
        }
        const { error } = await database_1.supabase
            .from('audio_content')
            .update({
            is_active: false,
            updated_at: new Date().toISOString(),
        })
            .eq('id', audioId);
        if (error) {
            logger_1.logger.error('Error deleting audio:', error);
            throw new Error('Failed to delete audio content');
        }
    }
    async getAudioList(page = 1, limit = 20, filters) {
        let query = database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)', { count: 'exact' });
        if (filters?.artist_id) {
            query = query.eq('artist_id', filters.artist_id);
        }
        if (filters?.is_published !== undefined) {
            query = query.eq('is_published', filters.is_published);
        }
        if (filters?.search) {
            query = query.ilike('title', `%${filters.search}%`);
        }
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        const { data, error, count } = await query
            .order('created_at', { ascending: false })
            .range(from, to);
        if (error) {
            logger_1.logger.error('Error fetching audio list:', error);
            throw new Error('Failed to fetch audio list');
        }
        const audioWithArtist = (data || []).map((audio) => ({
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        }));
        return {
            audio: audioWithArtist,
            total: count || 0,
        };
    }
    async getFeaturedAudio(limit = 20) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)')
            .eq('is_published', true)
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching featured audio:', error);
            throw new Error('Failed to fetch featured audio');
        }
        return (data || []).map((audio) => ({
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        }));
    }
    async getNewReleases(limit = 20) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)')
            .eq('is_published', true)
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching new releases:', error);
            throw new Error('Failed to fetch new releases');
        }
        return (data || []).map((audio) => ({
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        }));
    }
    async getTrendingAudio(limit = 20) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)')
            .eq('is_published', true)
            .order('created_at', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error fetching trending audio:', error);
            throw new Error('Failed to fetch trending audio');
        }
        return (data || []).map((audio) => ({
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        }));
    }
    async getAudioByCategory(categorySlug, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('audio_tracks')
            .select('*', { count: 'exact' })
            .contains('category_slugs', [categorySlug])
            .order('play_count', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching audio by category:', error);
            throw new Error('Failed to fetch audio by category');
        }
        return {
            audio: data || [],
            total: count || 0,
        };
    }
    async approveAudio(audioId, adminUserId) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .update({
            is_published: true,
            updated_at: new Date().toISOString(),
        })
            .eq('id', audioId)
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error approving audio:', error);
            throw new Error('Failed to approve audio');
        }
        return data;
    }
    async rejectAudio(audioId, adminUserId) {
        const { error } = await database_1.supabase
            .from('audio_content')
            .update({
            is_approved: false,
            approved_by: adminUserId,
            updated_at: new Date().toISOString(),
        })
            .eq('id', audioId);
        if (error) {
            logger_1.logger.error('Error rejecting audio:', error);
            throw new Error('Failed to reject audio');
        }
    }
    async incrementPlayCount(audioId) {
    }
    async searchAudio(query, limit = 20) {
        const { data, error } = await database_1.supabase
            .from('audio_tracks')
            .select('*')
            .or(`title.ilike.%${query}%,artist_name.ilike.%${query}%`)
            .order('play_count', { ascending: false })
            .limit(limit);
        if (error) {
            logger_1.logger.error('Error searching audio:', error);
            throw new Error('Failed to search audio');
        }
        return data || [];
    }
    async getAudioByArtist(artistId, page = 1, limit = 20) {
        const { data, error, count } = await database_1.supabase
            .from('audio_tracks')
            .select('*, artists(stage_name)', { count: 'exact' })
            .eq('artist_id', artistId)
            .order('created_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);
        if (error) {
            logger_1.logger.error('Error fetching audio by artist:', error);
            throw new Error('Failed to fetch audio by artist');
        }
        const audioWithArtist = (data || []).map((audio) => ({
            ...audio,
            artist_name: audio.artists?.stage_name || 'Unknown Artist',
            cover_art_url: audio.thumbnail_url,
        }));
        return {
            audio: audioWithArtist,
            total: count || 0,
        };
    }
}
exports.audioService = new AudioService();
//# sourceMappingURL=audioService.js.map