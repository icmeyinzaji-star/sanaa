import { supabase } from '../config/database';
import { logger } from '../utils/logger';
import { NotFoundError, UnauthorizedError, ForbiddenError } from '../middleware/errorHandler';

export interface AudioContent {
  id: string;
  artist_id: string;
  title: string;
  description?: string;
  file_url: string;
  thumbnail_url?: string;
  duration_seconds: number;
  is_published: boolean;
  is_active?: boolean;
  is_approved?: boolean;
  audio_url?: string;
  artist_name?: string;
  created_at: string;
  updated_at: string;
}

export interface AudioDetails extends AudioContent {
  artist_name: string;
  artist_image?: string;
  artist_verified: boolean;
}

export interface CreateAudioDTO {
  title: string;
  description?: string;
  cover_art_url?: string;
  audio_url: string;
  duration_seconds?: number;
  genre?: string;
}

export interface UpdateAudioDTO {
  title?: string;
  description?: string;
  cover_art_url?: string;
  audio_url?: string;
  duration_seconds?: number;
  genre?: string;
}

class AudioService {
  // Generate slug from title
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  // Get audio by ID
  async getAudioById(audioId: string): Promise<AudioContent & { artist_name?: string; cover_art_url?: string }> {
    const { data: audio, error } = await supabase
      .from('audio_tracks')
      .select('*, artists(stage_name)')
      .eq('id', audioId)
      .single();

    if (error || !audio) {
      throw new NotFoundError('Audio content not found');
    }

    // Transform to include artist_name and map field names
    return {
      ...audio,
      artist_name: audio.artists?.stage_name || 'Unknown Artist',
      cover_art_url: audio.thumbnail_url,
    };
  }

  // Get audio by slug (fallback to getAudioById)
  async getAudioBySlug(slug: string): Promise<AudioContent> {
    return this.getAudioById(slug);
  }

  // Create audio content
  async createAudio(artistId: string, userId: string, audioData: CreateAudioDTO): Promise<AudioContent> {
    // Verify artist ownership
    const { data: artist, error: artistError } = await supabase
      .from('artists')
      .select('user_id')
      .eq('id', artistId)
      .single();

    if (artistError || !artist) {
      throw new NotFoundError('Artist not found');
    }

    if (artist.user_id !== userId) {
      throw new UnauthorizedError('Not authorized to create content for this artist');
    }

    const { data, error } = await supabase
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
      logger.error('Error creating audio:', error);
      throw new Error('Failed to create audio content');
    }

    return data;
  }

  // Update audio content
  async updateAudio(audioId: string, userId: string, updates: UpdateAudioDTO): Promise<AudioContent> {
    // Get audio with artist info
    const { data: audio, error: audioError } = await supabase
      .from('audio_content')
      .select('*, artists(user_id)')
      .eq('id', audioId)
      .single();

    if (audioError || !audio) {
      throw new NotFoundError('Audio content not found');
    }

    if (audio.artists.user_id !== userId) {
      throw new UnauthorizedError('Not authorized to update this audio');
    }

    const updateData: any = { ...updates };
    if (updates.title) {
      updateData.slug = this.generateSlug(updates.title);
    }

    const { data, error } = await supabase
      .from('audio_content')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', audioId)
      .select()
      .single();

    if (error) {
      logger.error('Error updating audio:', error);
      throw new Error('Failed to update audio content');
    }

    return data;
  }

  // Delete audio content (soft delete)
  async deleteAudio(audioId: string, userId: string): Promise<void> {
    const { data: audio, error: audioError } = await supabase
      .from('audio_tracks')
      .select('*, artists(user_id)')
      .eq('id', audioId)
      .single();

    if (audioError || !audio) {
      throw new NotFoundError('Audio content not found');
    }

    if (audio.artists.user_id !== userId) {
      throw new UnauthorizedError('Not authorized to delete this audio');
    }

    const { error } = await supabase
      .from('audio_content')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', audioId);

    if (error) {
      logger.error('Error deleting audio:', error);
      throw new Error('Failed to delete audio content');
    }
  }

  // Get all audio (with pagination and filters)
  async getAudioList(page: number = 1, limit: number = 20, filters?: {
    artist_id?: string;
    genre?: string;
    is_premium?: boolean;
    is_featured?: boolean;
    is_approved?: boolean;
    is_active?: boolean;
    is_published?: boolean;
    search?: string;
  }): Promise<{ audio: (AudioContent & { artist_name?: string })[]; total: number }> {
    let query = supabase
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
      logger.error('Error fetching audio list:', error);
      throw new Error('Failed to fetch audio list');
    }

    const audioWithArtist = (data || []).map((audio: any) => ({
      ...audio,
      artist_name: audio.artists?.stage_name || 'Unknown Artist',
      cover_art_url: audio.thumbnail_url,
    }));

    return {
      audio: audioWithArtist,
      total: count || 0,
    };
  }

  // Get featured audio
  async getFeaturedAudio(limit: number = 20): Promise<(AudioContent & { artist_name?: string; cover_art_url?: string })[]> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .select('*, artists(stage_name)')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching featured audio:', error);
      throw new Error('Failed to fetch featured audio');
    }

    return (data || []).map((audio: any) => ({
      ...audio,
      artist_name: audio.artists?.stage_name || 'Unknown Artist',
      cover_art_url: audio.thumbnail_url,
    }));
  }

  // Get new releases
  async getNewReleases(limit: number = 20): Promise<(AudioContent & { artist_name?: string; cover_art_url?: string })[]> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .select('*, artists(stage_name)')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching new releases:', error);
      throw new Error('Failed to fetch new releases');
    }

    return (data || []).map((audio: any) => ({
      ...audio,
      artist_name: audio.artists?.stage_name || 'Unknown Artist',
      cover_art_url: audio.thumbnail_url,
    }));
  }

  // Get trending audio
  async getTrendingAudio(limit: number = 20): Promise<(AudioContent & { artist_name?: string; cover_art_url?: string })[]> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .select('*, artists(stage_name)')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching trending audio:', error);
      throw new Error('Failed to fetch trending audio');
    }

    return (data || []).map((audio: any) => ({
      ...audio,
      artist_name: audio.artists?.stage_name || 'Unknown Artist',
      cover_art_url: audio.thumbnail_url,
    }));
  }

  // Get audio by category
  async getAudioByCategory(categorySlug: string, page: number = 1, limit: number = 20): Promise<{ audio: AudioDetails[]; total: number }> {
    const { data, error, count } = await supabase
      .from('audio_tracks')
      .select('*', { count: 'exact' })
      .contains('category_slugs', [categorySlug])
      .order('play_count', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching audio by category:', error);
      throw new Error('Failed to fetch audio by category');
    }

    return {
      audio: data || [],
      total: count || 0,
    };
  }

  // Approve audio (admin only)
  async approveAudio(audioId: string, adminUserId: string): Promise<AudioContent> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .update({
        is_published: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', audioId)
      .select()
      .single();

    if (error) {
      logger.error('Error approving audio:', error);
      throw new Error('Failed to approve audio');
    }

    return data;
  }

  // Reject audio (admin only)
  async rejectAudio(audioId: string, adminUserId: string): Promise<void> {
    const { error } = await supabase
      .from('audio_content')
      .update({
        is_approved: false,
        approved_by: adminUserId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', audioId);

    if (error) {
      logger.error('Error rejecting audio:', error);
      throw new Error('Failed to reject audio');
    }
  }

  // Increment play count
  async incrementPlayCount(audioId: string): Promise<void> {
    // Skip for now - no play_count column in audio_tracks table
  }

  // Search audio
  async searchAudio(query: string, limit: number = 20): Promise<AudioDetails[]> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .select('*')
      .or(`title.ilike.%${query}%,artist_name.ilike.%${query}%`)
      .order('play_count', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error searching audio:', error);
      throw new Error('Failed to search audio');
    }

    return data || [];
  }

  // Get audio by artist
  async getAudioByArtist(artistId: string, page: number = 1, limit: number = 20): Promise<{ audio: (AudioContent & { artist_name?: string; cover_art_url?: string })[]; total: number }> {
    const { data, error, count } = await supabase
      .from('audio_tracks')
      .select('*, artists(stage_name)', { count: 'exact' })
      .eq('artist_id', artistId)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      logger.error('Error fetching audio by artist:', error);
      throw new Error('Failed to fetch audio by artist');
    }

    const audioWithArtist = (data || []).map((audio: any) => ({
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

export const audioService = new AudioService();
