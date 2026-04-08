export interface Stream {
    id: string;
    user_id: string;
    content_id: string;
    content_type: 'audio' | 'video';
    duration_listened_seconds: number;
    total_duration_seconds?: number;
    progress_percentage: number;
    device_type?: string;
    ip_address?: string;
    user_agent?: string;
    created_at: string;
    updated_at: string;
}
export interface ListenHistory {
    id: string;
    user_id: string;
    audio_id: string;
    listened_duration_seconds: number;
    total_duration_seconds?: number;
    progress_percentage: number;
    last_listened_at: string;
    created_at: string;
    updated_at: string;
}
export interface WatchHistory {
    id: string;
    user_id: string;
    video_id: string;
    watched_duration_seconds: number;
    total_duration_seconds?: number;
    progress_percentage: number;
    last_watched_at: string;
    created_at: string;
    updated_at: string;
}
export interface UserListenProgress {
    user_id: string;
    audio_id: string;
    title: string;
    cover_art_url?: string;
    duration_seconds?: number;
    listened_duration_seconds: number;
    progress_percentage: number;
    last_listened_at: string;
    artist_name: string;
}
export interface UserWatchProgress {
    user_id: string;
    video_id: string;
    title: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    watched_duration_seconds: number;
    progress_percentage: number;
    last_watched_at: string;
}
declare class StreamingService {
    trackStream(userId: string, contentId: string, contentType: 'audio' | 'video', durationListened: number, totalDuration?: number, deviceType?: string, ipAddress?: string, userAgent?: string): Promise<Stream>;
    updateListenHistory(userId: string, audioId: string, listenedDuration: number, totalDuration?: number): Promise<ListenHistory>;
    updateWatchHistory(userId: string, videoId: string, watchedDuration: number, totalDuration?: number): Promise<WatchHistory>;
    getContinueListening(userId: string, limit?: number): Promise<UserListenProgress[]>;
    getContinueWatching(userId: string, limit?: number): Promise<UserWatchProgress[]>;
    getListenHistory(userId: string, page?: number, limit?: number): Promise<{
        history: UserListenProgress[];
        total: number;
    }>;
    getWatchHistory(userId: string, page?: number, limit?: number): Promise<{
        history: UserWatchProgress[];
        total: number;
    }>;
    getStreamAnalytics(contentId: string, contentType: 'audio' | 'video', startDate?: string, endDate?: string): Promise<{
        total_streams: number;
        total_duration: number;
        unique_listeners: number;
        avg_completion_rate: number;
    }>;
    getUserStreamingStats(userId: string): Promise<{
        total_audio_listened: number;
        total_video_watched: number;
        total_listening_time: number;
        total_watching_time: number;
    }>;
    clearListenHistory(userId: string): Promise<void>;
    clearWatchHistory(userId: string): Promise<void>;
}
export declare const streamingService: StreamingService;
export {};
//# sourceMappingURL=streamingService.d.ts.map