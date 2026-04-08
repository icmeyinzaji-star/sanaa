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
declare class AudioService {
    private generateSlug;
    getAudioById(audioId: string): Promise<AudioContent & {
        artist_name?: string;
        cover_art_url?: string;
    }>;
    getAudioBySlug(slug: string): Promise<AudioContent>;
    createAudio(artistId: string, userId: string, audioData: CreateAudioDTO): Promise<AudioContent>;
    updateAudio(audioId: string, userId: string, updates: UpdateAudioDTO): Promise<AudioContent>;
    deleteAudio(audioId: string, userId: string): Promise<void>;
    getAudioList(page?: number, limit?: number, filters?: {
        artist_id?: string;
        genre?: string;
        is_premium?: boolean;
        is_featured?: boolean;
        is_approved?: boolean;
        is_active?: boolean;
        is_published?: boolean;
        search?: string;
    }): Promise<{
        audio: (AudioContent & {
            artist_name?: string;
        })[];
        total: number;
    }>;
    getFeaturedAudio(limit?: number): Promise<(AudioContent & {
        artist_name?: string;
        cover_art_url?: string;
    })[]>;
    getNewReleases(limit?: number): Promise<(AudioContent & {
        artist_name?: string;
        cover_art_url?: string;
    })[]>;
    getTrendingAudio(limit?: number): Promise<(AudioContent & {
        artist_name?: string;
        cover_art_url?: string;
    })[]>;
    getAudioByCategory(categorySlug: string, page?: number, limit?: number): Promise<{
        audio: AudioDetails[];
        total: number;
    }>;
    approveAudio(audioId: string, adminUserId: string): Promise<AudioContent>;
    rejectAudio(audioId: string, adminUserId: string): Promise<void>;
    incrementPlayCount(audioId: string): Promise<void>;
    searchAudio(query: string, limit?: number): Promise<AudioDetails[]>;
    getAudioByArtist(artistId: string, page?: number, limit?: number): Promise<{
        audio: (AudioContent & {
            artist_name?: string;
            cover_art_url?: string;
        })[];
        total: number;
    }>;
}
export declare const audioService: AudioService;
export {};
//# sourceMappingURL=audioService.d.ts.map