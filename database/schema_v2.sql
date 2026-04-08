-- Sanaa Streaming Platform Database Schema v2
-- Premium African Streaming Platform (Audio + Video)
-- Optimized for Supabase (PostgreSQL)

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF "pgcrypto";

-- ============================================
-- ARTISTS TABLE
-- ============================================
CREATE TABLE artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    stage_name VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_image_url TEXT,
    cover_image_url TEXT,
    country VARCHAR(100) NOT NULL,
    genre VARCHAR(100),
    social_links JSONB DEFAULT '{}',
    is_verified BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    total_streams BIGINT DEFAULT 0,
    total_earnings DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_artists_user ON artists(user_id);
CREATE INDEX idx_artists_country ON artists(country);
CREATE INDEX idx_artists_verified ON artists(is_verified);
CREATE INDEX idx_artists_active ON artists(is_active);

-- ============================================
-- AUDIO CONTENT TABLE
-- ============================================
CREATE TABLE audio_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    cover_art_url TEXT,
    audio_url TEXT NOT NULL,
    duration_seconds INTEGER,
    release_date DATE,
    genre VARCHAR(100),
    language VARCHAR(10) DEFAULT 'fr',
    country VARCHAR(100) DEFAULT 'DR Congo',
    is_premium BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    is_approved BOOLEAN DEFAULT false,
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES auth.users(id),
    play_count BIGINT DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audio_artist ON audio_content(artist_id);
CREATE INDEX idx_audio_slug ON audio_content(slug);
CREATE INDEX idx_audio_premium ON audio_content(is_premium);
CREATE INDEX idx_audio_featured ON audio_content(is_featured);
CREATE INDEX idx_audio_active ON audio_content(is_active);
CREATE INDEX idx_audio_approved ON audio_content(is_approved);
CREATE INDEX idx_audio_release ON audio_content(release_date);

-- ============================================
-- AUDIO QUALITY VARIANTS
-- ============================================
CREATE TABLE audio_qualities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    audio_id UUID NOT NULL REFERENCES audio_content(id) ON DELETE CASCADE,
    quality VARCHAR(20) NOT NULL CHECK (quality IN ('low', 'medium', 'high', 'lossless')),
    url TEXT NOT NULL,
    file_size_bytes BIGINT,
    bitrate_kbps INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audio_qualities_audio ON audio_qualities(audio_id);

-- ============================================
-- AUDIO CATEGORIES (Many-to-Many)
-- ============================================
CREATE TABLE audio_categories (
    audio_id UUID NOT NULL REFERENCES audio_content(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (audio_id, category_id)
);

CREATE INDEX idx_audio_categories_audio ON audio_categories(audio_id);
CREATE INDEX idx_audio_categories_category ON audio_categories(category_id);

-- ============================================
-- STREAMS TABLE (for both audio and video)
-- ============================================
CREATE TABLE streams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL,
    content_type VARCHAR(10) NOT NULL CHECK (content_type IN ('audio', 'video')),
    duration_listened_seconds INTEGER DEFAULT 0,
    total_duration_seconds INTEGER,
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    device_type VARCHAR(50),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_progress CHECK (progress_percentage >= 0 AND progress_percentage <= 100)
);

CREATE INDEX idx_streams_user ON streams(user_id);
CREATE INDEX idx_streams_content ON streams(content_id, content_type);
CREATE INDEX idx_streams_created ON streams(created_at);

-- ============================================
-- LISTEN HISTORY TABLE (for audio)
-- ============================================
CREATE TABLE listen_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    audio_id UUID NOT NULL REFERENCES audio_content(id) ON DELETE CASCADE,
    listened_duration_seconds INTEGER DEFAULT 0,
    total_duration_seconds INTEGER,
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    last_listened_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_progress CHECK (progress_percentage >= 0 AND progress_percentage <= 100)
);

CREATE INDEX idx_listen_history_user ON listen_history(user_id);
CREATE INDEX idx_listen_history_audio ON listen_history(audio_id);
CREATE INDEX idx_listen_history_last_listened ON listen_history(last_listened_at);

-- ============================================
-- USER AUDIO FAVORITES
-- ============================================
CREATE TABLE user_audio_favorites (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    audio_id UUID NOT NULL REFERENCES audio_content(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, audio_id)
);

CREATE INDEX idx_user_audio_favorites_user ON user_audio_favorites(user_id);

-- ============================================
-- AUDIO RATINGS
-- ============================================
CREATE TABLE audio_ratings (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    audio_id UUID NOT NULL REFERENCES audio_content(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, audio_id)
);

CREATE INDEX idx_audio_ratings_audio ON audio_ratings(audio_id);

-- ============================================
-- ARTIST EARNINGS TABLE
-- ============================================
CREATE TABLE artist_earnings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    content_id UUID NOT NULL,
    content_type VARCHAR(10) NOT NULL CHECK (content_type IN ('audio', 'video')),
    stream_count BIGINT DEFAULT 0,
    earnings_amount DECIMAL(10, 2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    is_paid BOOLEAN DEFAULT false,
    paid_at TIMESTAMP WITH TIME ZONE,
    payment_reference VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_artist_earnings_artist ON artist_earnings(artist_id);
CREATE INDEX idx_artist_earnings_period ON artist_earnings(period_start, period_end);
CREATE INDEX idx_artist_earnings_paid ON artist_earnings(is_paid);

-- ============================================
-- MOBILE MONEY PAYMENTS TABLE
-- ============================================
CREATE TABLE mobile_money_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES user_subscriptions(id),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'CDF',
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('mtn', 'airtel', 'mpesa')),
    phone_number VARCHAR(20) NOT NULL,
    transaction_reference VARCHAR(255),
    external_reference VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_mobile_money_user ON mobile_money_payments(user_id);
CREATE INDEX idx_mobile_money_provider ON mobile_money_payments(provider);
CREATE INDEX idx_mobile_money_status ON mobile_money_payments(status);
CREATE INDEX idx_mobile_money_reference ON mobile_money_payments(transaction_reference);

-- ============================================
-- RECOMMENDATIONS TABLE
-- ============================================
CREATE TABLE recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL,
    content_type VARCHAR(10) NOT NULL CHECK (content_type IN ('audio', 'video')),
    score DECIMAL(5, 4) DEFAULT 0.0000,
    reason VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_recommendations_user ON recommendations(user_id);
CREATE INDEX idx_recommendations_score ON recommendations(score DESC);

-- ============================================
-- UPDATE VIDEOS TABLE
-- ============================================
ALTER TABLE videos ADD COLUMN IF NOT EXISTS artist_id UUID REFERENCES artists(id) ON DELETE SET NULL;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT false;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES auth.users(id);

CREATE INDEX idx_videos_artist ON videos(artist_id);
CREATE INDEX idx_videos_approved ON videos(is_approved);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to create artist profile
CREATE OR REPLACE FUNCTION handle_new_artist()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO artists (
        user_id,
        stage_name,
        country,
        genre
    ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Artist'),
        COALESCE(NEW.raw_user_meta_data->>'country_code', 'CD'),
        COALESCE(NEW.raw_user_meta_data->>'genre', 'Afrobeats')
    );
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to update artist total streams
CREATE OR REPLACE FUNCTION update_artist_streams()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.content_type = 'audio' THEN
        UPDATE artists 
        SET total_streams = total_streams + 1,
            updated_at = NOW()
        WHERE id = (SELECT artist_id FROM audio_content WHERE id = NEW.content_id);
    ELSIF NEW.content_type = 'video' THEN
        UPDATE artists 
        SET total_streams = total_streams + 1,
            updated_at = NOW()
        WHERE id = (SELECT artist_id FROM videos WHERE id = NEW.content_id);
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER increment_artist_streams AFTER INSERT ON streams
    FOR EACH ROW EXECUTE FUNCTION update_artist_streams();

-- Function to calculate artist earnings
CREATE OR REPLACE FUNCTION calculate_artist_earnings(
    p_artist_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE (
    content_id UUID,
    content_type VARCHAR(10),
    stream_count BIGINT,
    earnings DECIMAL(10, 2)
) AS $$
DECLARE
    v_rate_per_stream DECIMAL(10, 4) := 0.005; -- $0.005 per stream
BEGIN
    RETURN QUERY
    -- Audio earnings
    SELECT 
        ac.id as content_id,
        'audio'::VARCHAR(10) as content_type,
        COUNT(s.id) as stream_count,
        (COUNT(s.id) * v_rate_per_stream)::DECIMAL(10, 2) as earnings
    FROM audio_content ac
    LEFT JOIN streams s ON s.content_id = ac.id 
        AND s.content_type = 'audio'
        AND s.created_at BETWEEN p_start_date AND p_end_date
    WHERE ac.artist_id = p_artist_id
    GROUP BY ac.id
    
    UNION ALL
    
    -- Video earnings
    SELECT 
        v.id as content_id,
        'video'::VARCHAR(10) as content_type,
        COUNT(s.id) as stream_count,
        (COUNT(s.id) * v_rate_per_stream)::DECIMAL(10, 2) as earnings
    FROM videos v
    LEFT JOIN streams s ON s.content_id = v.id 
        AND s.content_type = 'video'
        AND s.created_at BETWEEN p_start_date AND p_end_date
    WHERE v.artist_id = p_artist_id
    GROUP BY v.id;
END;
$$ language 'plpgsql';

-- Function to generate recommendations
CREATE OR REPLACE FUNCTION generate_recommendations(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
    user_genres TEXT[];
    user_artists UUID[];
    user_categories UUID[];
BEGIN
    -- Clear old recommendations
    DELETE FROM recommendations WHERE user_id = p_user_id;

    -- Get user's preferred genres from listening history
    SELECT ARRAY_AGG(DISTINCT ac.genre)
    INTO user_genres
    FROM listen_history lh
    JOIN audio_content ac ON lh.audio_id = ac.id
    WHERE lh.user_id = p_user_id AND ac.genre IS NOT NULL;

    -- Get user's preferred artists
    SELECT ARRAY_AGG(DISTINCT ac.artist_id)
    INTO user_artists
    FROM listen_history lh
    JOIN audio_content ac ON lh.audio_id = ac.id
    WHERE lh.user_id = p_user_id;

    -- Get user's preferred categories
    SELECT ARRAY_AGG(DISTINCT acj.category_id)
    INTO user_categories
    FROM listen_history lh
    JOIN audio_content ac ON lh.audio_id = ac.id
    JOIN audio_categories acj ON ac.id = acj.audio_id
    WHERE lh.user_id = p_user_id;

    -- Audio recommendations based on collaborative filtering
    INSERT INTO recommendations (user_id, content_id, content_type, score, reason)
    SELECT DISTINCT
        p_user_id,
        ac.id,
        'audio',
        CASE
            WHEN ac.genre = ANY(user_genres) THEN 0.9
            WHEN ac.artist_id = ANY(user_artists) THEN 0.8
            ELSE 0.6
        END as score,
        CASE
            WHEN ac.genre = ANY(user_genres) THEN 'Based on your favorite genres'
            WHEN ac.artist_id = ANY(user_artists) THEN 'More from your favorite artists'
            ELSE 'You might also like'
        END as reason
    FROM audio_content ac
    WHERE ac.is_active = true
        AND ac.is_approved = true
        AND ac.id NOT IN (
            SELECT audio_id FROM listen_history WHERE user_id = p_user_id
        )
        AND ac.id NOT IN (
            SELECT content_id FROM recommendations
            WHERE user_id = p_user_id AND content_type = 'audio'
        )
        AND (
            ac.genre = ANY(user_genres) OR
            ac.artist_id = ANY(user_artists)
        )
    ORDER BY score DESC
    LIMIT 15;

    -- If not enough recommendations, add trending/popular content
    INSERT INTO recommendations (user_id, content_id, content_type, score, reason)
    SELECT DISTINCT
        p_user_id,
        ac.id,
        'audio',
        0.5,
        'Trending in your region'
    FROM audio_content ac
    WHERE ac.is_active = true
        AND ac.is_approved = true
        AND ac.id NOT IN (
            SELECT audio_id FROM listen_history WHERE user_id = p_user_id
        )
        AND ac.id NOT IN (
            SELECT content_id FROM recommendations
            WHERE user_id = p_user_id AND content_type = 'audio'
        )
        AND ac.country = 'DR Congo'  -- Assuming user's country, can be made dynamic
    ORDER BY ac.play_count DESC
    LIMIT 10;

    -- Video recommendations (similar logic)
    INSERT INTO recommendations (user_id, content_id, content_type, score, reason)
    SELECT DISTINCT
        p_user_id,
        v.id,
        'video',
        CASE
            WHEN v.genre = ANY(user_genres) THEN 0.9
            ELSE 0.7
        END as score,
        CASE
            WHEN v.genre = ANY(user_genres) THEN 'Based on your viewing preferences'
            ELSE 'Popular videos you might enjoy'
        END as reason
    FROM videos v
    WHERE v.is_active = true
        AND v.is_approved = true
        AND v.id NOT IN (
            SELECT video_id FROM watch_history WHERE user_id = p_user_id
        )
        AND v.id NOT IN (
            SELECT content_id FROM recommendations
            WHERE user_id = p_user_id AND content_type = 'video'
        )
        AND v.genre = ANY(user_genres)
    ORDER BY score DESC
    LIMIT 15;

    -- Add popular videos if needed
    INSERT INTO recommendations (user_id, content_id, content_type, score, reason)
    SELECT DISTINCT
        p_user_id,
        v.id,
        'video',
        0.5,
        'Trending videos'
    FROM videos v
    WHERE v.is_active = true
        AND v.is_approved = true
        AND v.id NOT IN (
            SELECT video_id FROM watch_history WHERE user_id = p_user_id
        )
        AND v.id NOT IN (
            SELECT content_id FROM recommendations
            WHERE user_id = p_user_id AND content_type = 'video'
        )
    ORDER BY v.views DESC
    LIMIT 10;

END;
$$ language 'plpgsql';

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on new tables
ALTER TABLE artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_qualities ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE listen_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_audio_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE artist_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE mobile_money_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Artists policies
CREATE POLICY artists_select_policy ON artists
    FOR SELECT USING (is_active = true);

CREATE POLICY artists_insert_policy ON artists
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY artists_update_policy ON artists
    FOR UPDATE USING (auth.uid() = user_id);

-- Audio content policies
CREATE POLICY audio_content_select_policy ON audio_content
    FOR SELECT USING (is_active = true AND is_approved = true);

CREATE POLICY audio_content_insert_policy ON audio_content
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM artists 
            WHERE id = audio_content.artist_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY audio_content_update_policy ON audio_content
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM artists 
            WHERE id = audio_content.artist_id 
            AND user_id = auth.uid()
        )
    );

-- Streams policies
CREATE POLICY streams_select_policy ON streams
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY streams_insert_policy ON streams
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Listen history policies
CREATE POLICY listen_history_select_policy ON listen_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY listen_history_insert_policy ON listen_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY listen_history_update_policy ON listen_history
    FOR UPDATE USING (auth.uid() = user_id);

-- User audio favorites policies
CREATE POLICY user_audio_favorites_select_policy ON user_audio_favorites
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY user_audio_favorites_insert_policy ON user_audio_favorites
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_audio_favorites_delete_policy ON user_audio_favorites
    FOR DELETE USING (auth.uid() = user_id);

-- Audio ratings policies
CREATE POLICY audio_ratings_select_policy ON audio_ratings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY audio_ratings_insert_policy ON audio_ratings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY audio_ratings_update_policy ON audio_ratings
    FOR UPDATE USING (auth.uid() = user_id);

-- Artist earnings policies
CREATE POLICY artist_earnings_select_policy ON artist_earnings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM artists 
            WHERE id = artist_earnings.artist_id 
            AND user_id = auth.uid()
        )
    );

-- Mobile money payments policies
CREATE POLICY mobile_money_payments_select_policy ON mobile_money_payments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY mobile_money_payments_insert_policy ON mobile_money_payments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Recommendations policies
CREATE POLICY recommendations_select_policy ON recommendations
    FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for artist details with stats
CREATE VIEW artist_details AS
SELECT 
    a.*,
    p.full_name,
    p.avatar_url,
    COUNT(DISTINCT ac.id) as audio_count,
    COUNT(DISTINCT v.id) as video_count,
    COALESCE(SUM(ac.play_count), 0) + COALESCE(SUM(v.view_count), 0) as total_plays
FROM artists a
LEFT JOIN profiles p ON a.user_id = p.id
LEFT JOIN audio_content ac ON a.id = ac.artist_id AND ac.is_active = true
LEFT JOIN videos v ON a.id = v.artist_id AND v.is_active = true
WHERE a.is_active = true
GROUP BY a.id, p.full_name, p.avatar_url;

-- View for audio content with artist details
CREATE VIEW audio_details AS
SELECT 
    ac.*,
    a.stage_name as artist_name,
    a.profile_image_url as artist_image,
    a.is_verified as artist_verified,
    ARRAY_AGG(c.name) as categories,
    ARRAY_AGG(c.slug) as category_slugs
FROM audio_content ac
JOIN artists a ON ac.artist_id = a.id
LEFT JOIN audio_categories acat ON ac.id = acat.audio_id
LEFT JOIN categories c ON acat.category_id = c.id
WHERE ac.is_active = true AND ac.is_approved = true
GROUP BY ac.id, a.stage_name, a.profile_image_url, a.is_verified;

-- View for user listen progress
CREATE VIEW user_listen_progress AS
SELECT 
    lh.user_id,
    lh.audio_id,
    ac.title,
    ac.cover_art_url,
    ac.duration_seconds,
    lh.listened_duration_seconds,
    lh.progress_percentage,
    lh.last_listened_at,
    a.stage_name as artist_name
FROM listen_history lh
JOIN audio_content ac ON lh.audio_id = ac.id
JOIN artists a ON ac.artist_id = a.id
WHERE ac.is_active = true;

-- View for artist dashboard stats
CREATE VIEW artist_dashboard_stats AS
SELECT 
    a.id as artist_id,
    a.stage_name,
    a.total_streams,
    a.total_earnings,
    COUNT(DISTINCT ac.id) as total_audio,
    COUNT(DISTINCT v.id) as total_video,
    COALESCE(SUM(ac.play_count), 0) as total_audio_plays,
    COALESCE(SUM(v.view_count), 0) as total_video_plays,
    (SELECT COUNT(*) FROM user_audio_favorites uaf 
     JOIN audio_content ac2 ON uaf.audio_id = ac2.id 
     WHERE ac2.artist_id = a.id) as total_favorites
FROM artists a
LEFT JOIN audio_content ac ON a.id = ac.artist_id AND ac.is_active = true
LEFT JOIN videos v ON a.id = v.artist_id AND v.is_active = true
GROUP BY a.id, a.stage_name, a.total_streams, a.total_earnings;
