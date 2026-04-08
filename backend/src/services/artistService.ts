import { supabase } from '../config/database';
import { logger } from '../utils/logger';
import { NotFoundError, ConflictError, UnauthorizedError } from '../middleware/errorHandler';

export interface Artist {
  id: string;
  user_id: string;
  stage_name: string;
  bio?: string;
  verified: boolean;
  created_at: string;
}

export interface ArtistDashboardStats {
  artist_id: string;
  stage_name: string;
  total_streams: number;
  total_earnings: number;
  total_audio: number;
  total_video: number;
  total_audio_plays: number;
  total_video_plays: number;
  total_favorites: number;
}

export interface CreateArtistDTO {
  stage_name: string;
  bio?: string;
}

export interface UpdateArtistDTO {
  stage_name?: string;
  bio?: string;
  profile_image_url?: string;
  cover_image_url?: string;
  country?: string;
  genre?: string;
  social_links?: Record<string, string>;
}

class ArtistService {
  // Get artist by ID
  async getArtistById(artistId: string): Promise<Artist> {
    const { data, error } = await supabase
      .from('artists')
      .select('*')
      .eq('id', artistId)
      .single();

    if (error || !data) {
      throw new NotFoundError('Artist not found');
    }

    return data;
  }

  // Get artist by user ID
  async getArtistByUserId(userId: string): Promise<Artist | null> {
    const { data, error } = await supabase
      .from('artists')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      return null;
    }

    return data;
  }

  // Create artist profile
  async createArtist(userId: string, artistData: CreateArtistDTO): Promise<Artist> {
    // Check if artist already exists
    const existingArtist = await this.getArtistByUserId(userId);
    if (existingArtist) {
      throw new ConflictError('Artist profile already exists for this user');
    }

    // Only insert fields that exist in the artists table
    const { data, error } = await supabase
      .from('artists')
      .insert({
        user_id: userId,
        stage_name: artistData.stage_name,
        bio: artistData.bio,
      })
      .select('*')
      .single();

    if (error) {
      logger.error('Error creating artist:', error);
      throw new Error('Failed to create artist profile');
    }

    return data;
  }

  // Update artist profile
  async updateArtist(artistId: string, userId: string, updates: UpdateArtistDTO): Promise<Artist> {
    // Verify ownership
    const artist = await this.getArtistById(artistId);
    if (artist.user_id !== userId) {
      throw new UnauthorizedError('Not authorized to update this artist profile');
    }

    const { data, error } = await supabase
      .from('artists')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', artistId)
      .select()
      .single();

    if (error) {
      logger.error('Error updating artist:', error);
      throw new Error('Failed to update artist profile');
    }

    return data;
  }

  // Get artist dashboard stats
  async getArtistDashboardStats(artistId: string): Promise<ArtistDashboardStats> {
    // Get artist info first
    const { data: artist, error: artistError } = await supabase
      .from('artists')
      .select('stage_name')
      .eq('id', artistId)
      .single();

    // Get audio count
    const { count: audioCount } = await supabase
      .from('audio_tracks')
      .select('*', { count: 'exact', head: true })
      .eq('artist_id', artistId);

    // Get video count
    const { count: videoCount } = await supabase
      .from('videos')
      .select('*', { count: 'exact', head: true })
      .eq('artist_id', artistId);

    // Get total streams (plays) from audio_tracks play_count
    const { data: audioTracks } = await supabase
      .from('audio_tracks')
      .select('play_count')
      .eq('artist_id', artistId);
    
    const totalStreams = audioTracks?.reduce((sum, track) => sum + (track.play_count || 0), 0) || 0;

    // Get earnings (sum from artist_earnings table)
    const { data: earnings } = await supabase
      .from('artist_earnings')
      .select('amount')
      .eq('artist_id', artistId);
    
    const totalEarnings = earnings?.reduce((sum, e) => sum + (Number(e.amount) || 0), 0) || 0;

    const stats: ArtistDashboardStats = {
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

  // Get artist audio tracks
  async getArtistTracks(artistId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('audio_tracks')
      .select('*')
      .eq('artist_id', artistId)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Error fetching artist tracks:', error);
      return [];
    }

    return data || [];
  }

  // Get all artists (with pagination)
  async getArtists(page: number = 1, limit: number = 20, filters?: {
    country?: string;
    genre?: string;
    is_verified?: boolean;
  }): Promise<{ artists: Artist[]; total: number }> {
    let query = supabase
      .from('artists')
      .select('*', { count: 'exact' });

    // Note: No is_active, country, genre filters since these columns don't exist in the artists table
    // TODO: Add these columns to artists table if needed
    if (filters?.is_verified !== undefined) {
      query = query.eq('is_verified', filters.is_verified);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .range(from, to);

    if (error) {
      logger.error('Error fetching artists:', error);
      throw new Error('Failed to fetch artists');
    }

    return {
      artists: data || [],
      total: count || 0,
    };
  }

  // Get featured artists
  async getFeaturedArtists(limit: number = 10): Promise<Artist[]> {
    const { data, error } = await supabase
      .from('artists')
      .select('*')
      .eq('is_active', true)
      .eq('is_verified', true)
      .order('total_streams', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error fetching featured artists:', error);
      throw new Error('Failed to fetch featured artists');
    }

    return data || [];
  }

  // Search artists
  async searchArtists(query: string, limit: number = 20): Promise<Artist[]> {
    const { data, error } = await supabase
      .from('artists')
      .select('*')
      .eq('is_active', true)
      .ilike('stage_name', `%${query}%`)
      .order('total_streams', { ascending: false })
      .limit(limit);

    if (error) {
      logger.error('Error searching artists:', error);
      throw new Error('Failed to search artists');
    }

    return data || [];
  }

  // Update artist earnings
  async updateArtistEarnings(artistId: string, amount: number): Promise<void> {
    const { error } = await supabase
      .from('artists')
      .update({
        total_earnings: supabase.rpc('increment', { amount }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', artistId);

    if (error) {
      logger.error('Error updating artist earnings:', error);
      throw new Error('Failed to update artist earnings');
    }
  }

  // Get artist earnings history
  async getArtistEarnings(artistId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query = supabase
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
      logger.error('Error fetching artist earnings:', error);
      throw new Error('Failed to fetch artist earnings');
    }

    return data || [];
  }
}

export const artistService = new ArtistService();
