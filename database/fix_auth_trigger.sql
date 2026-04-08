-- Fix for auth registration error
-- This script fixes the trigger that references non-existent 'users' table
-- and updates the handle_new_user function to properly handle all metadata fields

-- Drop the problematic trigger that references non-existent 'users' table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;

-- Update the handle_new_user function to properly handle all metadata fields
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

-- Recreate the trigger to ensure it's using the updated function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Add INSERT policy for profiles table to allow trigger to insert
DROP POLICY IF EXISTS profiles_insert_policy ON profiles;
CREATE POLICY profiles_insert_policy ON profiles
    FOR INSERT WITH CHECK (true);
