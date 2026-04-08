import { Request } from 'express';
export interface User {
    id: string;
    email: string;
    full_name?: string;
    avatar_url?: string;
    phone_number?: string;
    country_code?: string;
    language_preference?: string;
    is_active?: boolean;
    is_verified?: boolean;
    last_login_at?: string;
    created_at?: string;
    updated_at?: string;
    email_confirmed_at?: string;
    last_sign_in_at?: string;
}
export interface CreateUserDTO {
    email: string;
    password: string;
    full_name: string;
    phone_number?: string;
    country_code?: string;
    language_preference?: string;
}
export interface UpdateUserDTO {
    full_name?: string;
    avatar_url?: string;
    phone_number?: string;
    country_code?: string;
    language_preference?: string;
}
export interface LoginDTO {
    email: string;
    password: string;
}
export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
}
export interface JwtPayload {
    userId: string;
    email: string;
    iat?: number;
    exp?: number;
}
export interface AuthRequest extends Request {
    user?: User;
}
export interface SubscriptionPlan {
    id: string;
    name: string;
    slug: string;
    description?: string;
    price: number;
    currency: string;
    billing_cycle: 'monthly' | 'quarterly' | 'yearly';
    max_devices: number;
    video_quality: '480p' | '720p' | '1080p' | '4k';
    has_offline_download: boolean;
    has_ad_free: boolean;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface UserSubscription {
    id: string;
    user_id: string;
    plan_id: string;
    status: 'active' | 'cancelled' | 'expired' | 'paused';
    starts_at: Date;
    ends_at: Date;
    auto_renew: boolean;
    payment_method?: string;
    payment_reference?: string;
    created_at: Date;
    updated_at: Date;
}
export interface CreateSubscriptionDTO {
    plan_id: string;
    payment_method: string;
    payment_reference?: string;
}
export interface Video {
    id: string;
    title: string;
    slug: string;
    description?: string;
    thumbnail_url?: string;
    poster_url?: string;
    trailer_url?: string;
    video_url?: string;
    duration_seconds?: number;
    release_date?: Date;
    rating?: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
    genre?: string;
    language: string;
    country: string;
    is_premium: boolean;
    is_featured: boolean;
    is_active: boolean;
    view_count: number;
    like_count: number;
    created_at: Date;
    updated_at: Date;
}
export interface VideoWithCategories extends Video {
    categories: string[];
    category_slugs: string[];
}
export interface CreateVideoDTO {
    title: string;
    slug: string;
    description?: string;
    thumbnail_url?: string;
    poster_url?: string;
    trailer_url?: string;
    video_url?: string;
    duration_seconds?: number;
    release_date?: Date;
    rating?: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
    genre?: string;
    language?: string;
    country?: string;
    is_premium?: boolean;
    is_featured?: boolean;
    category_ids?: string[];
}
export interface UpdateVideoDTO {
    title?: string;
    description?: string;
    thumbnail_url?: string;
    poster_url?: string;
    trailer_url?: string;
    video_url?: string;
    duration_seconds?: number;
    release_date?: Date;
    rating?: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
    genre?: string;
    language?: string;
    country?: string;
    is_premium?: boolean;
    is_featured?: boolean;
    is_active?: boolean;
    category_ids?: string[];
}
export interface VideoQuality {
    id: string;
    video_id: string;
    quality: '360p' | '480p' | '720p' | '1080p' | '4k';
    url: string;
    file_size_bytes?: number;
    bitrate_kbps?: number;
    created_at: Date;
}
export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string;
    thumbnail_url?: string;
    parent_id?: string;
    sort_order: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface CreateCategoryDTO {
    name: string;
    slug: string;
    description?: string;
    thumbnail_url?: string;
    parent_id?: string;
    sort_order?: number;
}
export interface UpdateCategoryDTO {
    name?: string;
    description?: string;
    thumbnail_url?: string;
    parent_id?: string;
    sort_order?: number;
    is_active?: boolean;
}
export interface WatchHistory {
    id: string;
    user_id: string;
    video_id: string;
    watched_duration_seconds: number;
    total_duration_seconds?: number;
    progress_percentage: number;
    last_watched_at: Date;
    created_at: Date;
    updated_at: Date;
}
export interface UpdateWatchHistoryDTO {
    watched_duration_seconds: number;
    total_duration_seconds?: number;
    progress_percentage?: number;
}
export interface UserWatchProgress {
    user_id: string;
    video_id: string;
    title: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    watched_duration_seconds: number;
    progress_percentage: number;
    last_watched_at: Date;
}
export interface UserFavorite {
    user_id: string;
    video_id: string;
    created_at: Date;
}
export interface VideoRating {
    user_id: string;
    video_id: string;
    rating: number;
    review?: string;
    created_at: Date;
    updated_at: Date;
}
export interface CreateRatingDTO {
    video_id: string;
    rating: number;
    review?: string;
}
export interface Device {
    id: string;
    user_id: string;
    device_name?: string;
    device_type: 'web' | 'ios' | 'android' | 'tablet' | 'tv';
    device_token?: string;
    is_active: boolean;
    last_used_at: Date;
    created_at: Date;
}
export interface PaymentTransaction {
    id: string;
    user_id: string;
    subscription_id?: string;
    amount: number;
    currency: string;
    payment_method?: string;
    payment_reference?: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    created_at: Date;
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface PaginationQuery {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface StreamOptions {
    quality: string;
    startTime?: number;
    endTime?: number;
}
export interface VideoStreamResponse {
    url: string;
    quality: string;
    duration: number;
    fileSize?: number;
}
export interface AppError extends Error {
    statusCode: number;
    isOperational: boolean;
}
export interface LoggerConfig {
    level: string;
    filePath: string;
}
//# sourceMappingURL=index.d.ts.map