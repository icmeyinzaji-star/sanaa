-- Sanaa Streaming Platform Database Schema
-- Optimized for Supabase (PostgreSQL)

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- PROFILES TABLE (linked to auth.users)
-- ============================================
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    full_name VARCHAR(255),
    avatar_url TEXT,
    phone_number VARCHAR(20),
    country_code VARCHAR(3) DEFAULT 'CD', -- DR Congo default
    language_preference VARCHAR(10) DEFAULT 'fr', -- French default for DR Congo
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_profiles_country ON profiles(country_code);

-- ============================================
-- SUBSCRIPTION PLANS TABLE
-- ============================================
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    billing_cycle VARCHAR(20) NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
    max_devices INTEGER DEFAULT 1,
    video_quality VARCHAR(20) DEFAULT '720p' CHECK (video_quality IN ('480p', '720p', '1080p', '4k')),
    has_offline_download BOOLEAN DEFAULT false,
    has_ad_free BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default subscription plans
INSERT INTO subscription_plans (name, slug, description, price, billing_cycle, max_devices, video_quality, has_offline_download) VALUES
('Basic', 'basic', 'Access to standard content', 4.99, 'monthly', 1, '720p', false),
('Standard', 'standard', 'HD quality, 2 devices', 9.99, 'monthly', 2, '1080p', true),
('Premium', 'premium', '4K quality, 4 devices, offline downloads', 14.99, 'monthly', 4, '4k', true);

-- ============================================
-- USER SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'paused')),
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    auto_renew BOOLEAN DEFAULT true,
    payment_method VARCHAR(50),
    payment_reference VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_dates CHECK (ends_at > starts_at)
);

CREATE INDEX idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX idx_user_subscriptions_dates ON user_subscriptions(starts_at, ends_at);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    thumbnail_url TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_slug ON categories(slug);

-- Insert default categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Films', 'films', 'African and international films', 1),
('Series', 'series', 'TV series and web series', 2),
('Documentaries', 'documentaries', 'Documentary content', 3),
('Music', 'music', 'Music videos and concerts', 4),
('Comedy', 'comedy', 'Comedy shows and stand-up', 5),
('Drama', 'drama', 'Drama content', 6),
('Action', 'action', 'Action and adventure', 7),
('Romance', 'romance', 'Romantic content', 8),
('Kids', 'kids', 'Children content', 9),
('News', 'news', 'News and current affairs', 10);

-- ============================================
-- VIDEOS TABLE
-- ============================================
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    thumbnail_url TEXT,
    poster_url TEXT,
    trailer_url TEXT,
    video_url TEXT,
    duration_seconds INTEGER,
    release_date DATE,
    rating VARCHAR(10) CHECK (rating IN ('G', 'PG', 'PG-13', 'R', 'NC-17')),
    genre VARCHAR(100),
    language VARCHAR(10) DEFAULT 'fr',
    country VARCHAR(100) DEFAULT 'DR Congo',
    is_premium BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_videos_slug ON videos(slug);
CREATE INDEX idx_videos_premium ON videos(is_premium);
CREATE INDEX idx_videos_featured ON videos(is_featured);
CREATE INDEX idx_videos_active ON videos(is_active);
CREATE INDEX idx_videos_release ON videos(release_date);

-- ============================================
-- VIDEO CATEGORIES (Many-to-Many)
-- ============================================
CREATE TABLE video_categories (
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (video_id, category_id)
);

CREATE INDEX idx_video_categories_video ON video_categories(video_id);
CREATE INDEX idx_video_categories_category ON video_categories(category_id);

-- ============================================
-- VIDEO QUALITY VARIANTS
-- ============================================
CREATE TABLE video_qualities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    quality VARCHAR(20) NOT NULL CHECK (quality IN ('360p', '480p', '720p', '1080p', '4k')),
    url TEXT NOT NULL,
    file_size_bytes BIGINT,
    bitrate_kbps INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_video_qualities_video ON video_qualities(video_id);

-- ============================================
-- WATCH HISTORY TABLE
-- ============================================
CREATE TABLE watch_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    watched_duration_seconds INTEGER DEFAULT 0,
    total_duration_seconds INTEGER,
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    last_watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_progress CHECK (progress_percentage >= 0 AND progress_percentage <= 100)
);

CREATE INDEX idx_watch_history_user ON watch_history(user_id);
CREATE INDEX idx_watch_history_video ON watch_history(video_id);
CREATE INDEX idx_watch_history_last_watched ON watch_history(last_watched_at);

-- ============================================
-- USER FAVORITES/LIKES
-- ============================================
CREATE TABLE user_favorites (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, video_id)
);

CREATE INDEX idx_user_favorites_user ON user_favorites(user_id);

-- ============================================
-- VIDEO RATINGS
-- ============================================
CREATE TABLE video_ratings (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, video_id)
);

CREATE INDEX idx_video_ratings_video ON video_ratings(video_id);

-- ============================================
-- DEVICES TABLE (for multi-device support)
-- ============================================
CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    device_name VARCHAR(100),
    device_type VARCHAR(50) CHECK (device_type IN ('web', 'ios', 'android', 'tablet', 'tv')),
    device_token VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_devices_user ON devices(user_id);
CREATE INDEX idx_devices_token ON devices(device_token);

-- ============================================
-- PAYMENT TRANSACTIONS
-- ============================================
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES user_subscriptions(id),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    payment_reference VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payment_transactions_user ON payment_transactions(user_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (
        id,
        full_name,
        avatar_url,
        phone_number,
        country_code,
        language_preference
    )
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url',
        NEW.raw_user_meta_data->>'phone_number',
        COALESCE(NEW.raw_user_meta_data->>'country_code', 'CD'),
        COALESCE(NEW.raw_user_meta_data->>'language_preference', 'fr')
    );
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-create profile
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON subscription_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_watch_history_updated_at BEFORE UPDATE ON watch_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_video_ratings_updated_at BEFORE UPDATE ON video_ratings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to increment video view count
CREATE OR REPLACE FUNCTION increment_video_views()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE videos SET view_count = view_count + 1 WHERE id = NEW.video_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER increment_views_on_watch AFTER INSERT ON watch_history
    FOR EACH ROW EXECUTE FUNCTION increment_video_views();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

-- Users can only view and update their own profile
CREATE POLICY profiles_select_policy ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY profiles_insert_policy ON profiles
    FOR INSERT WITH CHECK (true);

CREATE POLICY profiles_update_policy ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Users can only view their own subscriptions
CREATE POLICY user_subscriptions_select_policy ON user_subscriptions
    FOR SELECT USING (auth.uid() = user_id);

-- Users can only view and modify their own watch history
CREATE POLICY watch_history_select_policy ON watch_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY watch_history_insert_policy ON watch_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY watch_history_update_policy ON watch_history
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can only view and modify their own favorites
CREATE POLICY user_favorites_select_policy ON user_favorites
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY user_favorites_insert_policy ON user_favorites
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_favorites_delete_policy ON user_favorites
    FOR DELETE USING (auth.uid() = user_id);

-- Users can only view and modify their own ratings
CREATE POLICY video_ratings_select_policy ON video_ratings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY video_ratings_insert_policy ON video_ratings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY video_ratings_update_policy ON video_ratings
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can only view and manage their own devices
CREATE POLICY devices_select_policy ON devices
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY devices_insert_policy ON devices
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY devices_update_policy ON devices
    FOR UPDATE USING (auth.uid() = user_id);

-- Users can only view their own payment transactions
CREATE POLICY payment_transactions_select_policy ON payment_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Public read access for videos, categories, and subscription plans
CREATE POLICY videos_select_policy ON videos
    FOR SELECT USING (is_active = true);

CREATE POLICY categories_select_policy ON categories
    FOR SELECT USING (is_active = true);

CREATE POLICY subscription_plans_select_policy ON subscription_plans
    FOR SELECT USING (is_active = true);

CREATE POLICY video_qualities_select_policy ON video_qualities
    FOR SELECT USING (true);

CREATE POLICY video_categories_select_policy ON video_categories
    FOR SELECT USING (true);

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for active subscriptions with plan details
CREATE VIEW active_subscriptions AS
SELECT
    us.id,
    us.user_id,
    p.full_name,
    p.avatar_url,
    us.status,
    us.starts_at,
    us.ends_at,
    sp.name as plan_name,
    sp.slug as plan_slug,
    sp.price,
    sp.currency,
    sp.video_quality,
    sp.max_devices,
    sp.has_offline_download,
    sp.has_ad_free
FROM user_subscriptions us
JOIN subscription_plans sp ON us.plan_id = sp.id
LEFT JOIN profiles p ON us.user_id = p.id
WHERE us.status = 'active' AND us.ends_at > NOW();

-- View for video details with categories
CREATE VIEW video_details AS
SELECT 
    v.*,
    ARRAY_AGG(c.name) as categories,
    ARRAY_AGG(c.slug) as category_slugs
FROM videos v
LEFT JOIN video_categories vc ON v.id = vc.video_id
LEFT JOIN categories c ON vc.category_id = c.id
WHERE v.is_active = true
GROUP BY v.id;

-- View for user watch progress
CREATE VIEW user_watch_progress AS
SELECT 
    wh.user_id,
    wh.video_id,
    v.title,
    v.thumbnail_url,
    v.duration_seconds,
    wh.watched_duration_seconds,
    wh.progress_percentage,
    wh.last_watched_at
FROM watch_history wh
JOIN videos v ON wh.video_id = v.id
WHERE v.is_active = true;
