export interface Recommendation {
    id: string;
    user_id: string;
    content_id: string;
    content_type: 'audio' | 'video';
    score: number;
    reason: string;
    created_at: string;
}
export interface ContentRecommendation {
    id: string;
    title: string;
    cover_url?: string;
    artist_name?: string;
    content_type: 'audio' | 'video';
    score: number;
    reason: string;
}
declare class RecommendationService {
    generateRecommendations(userId: string): Promise<void>;
    getUserRecommendations(userId: string, limit?: number): Promise<ContentRecommendation[]>;
    getAudioRecommendations(userId: string, limit?: number): Promise<ContentRecommendation[]>;
    getVideoRecommendations(userId: string, limit?: number): Promise<ContentRecommendation[]>;
    getSimilarContent(contentId: string, contentType: 'audio' | 'video', limit?: number): Promise<ContentRecommendation[]>;
    getTrendingContent(limit?: number): Promise<ContentRecommendation[]>;
    getContentBasedOnHistory(userId: string, limit?: number): Promise<ContentRecommendation[]>;
    clearUserRecommendations(userId: string): Promise<void>;
}
export declare const recommendationService: RecommendationService;
export {};
//# sourceMappingURL=recommendationService.d.ts.map