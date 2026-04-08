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
declare class ArtistService {
    getArtistById(artistId: string): Promise<Artist>;
    getArtistByUserId(userId: string): Promise<Artist | null>;
    createArtist(userId: string, artistData: CreateArtistDTO): Promise<Artist>;
    updateArtist(artistId: string, userId: string, updates: UpdateArtistDTO): Promise<Artist>;
    getArtistDashboardStats(artistId: string): Promise<ArtistDashboardStats>;
    getArtistTracks(artistId: string): Promise<any[]>;
    getArtists(page?: number, limit?: number, filters?: {
        country?: string;
        genre?: string;
        is_verified?: boolean;
    }): Promise<{
        artists: Artist[];
        total: number;
    }>;
    getFeaturedArtists(limit?: number): Promise<Artist[]>;
    searchArtists(query: string, limit?: number): Promise<Artist[]>;
    updateArtistEarnings(artistId: string, amount: number): Promise<void>;
    getArtistEarnings(artistId: string, startDate?: string, endDate?: string): Promise<any[]>;
}
export declare const artistService: ArtistService;
export {};
//# sourceMappingURL=artistService.d.ts.map