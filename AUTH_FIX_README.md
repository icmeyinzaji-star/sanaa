# Fix for Auth Registration Error

## Problem

When trying to register a new user, the application was throwing a 500 Internal Server Error with the following error message:

```
AuthApiError: Database error saving new user
```

## Root Cause

The error was caused by two issues in the database schema:

1. **Missing INSERT policy for profiles table**: The `profiles` table had Row Level Security (RLS) enabled, but there was no INSERT policy. When the `handle_new_user()` trigger tried to insert a new profile after a user was created, it was blocked by RLS.

2. **Incomplete trigger function**: The `handle_new_user()` function only inserted `full_name` and `avatar_url` into the profiles table, but the registration form was also sending `phone_number`, `country_code`, and `language_preference` in the user metadata.

3. **Problematic trigger**: There was a trigger `update_users_updated_at` that referenced a non-existent `users` table, which could cause issues.

## Solution

The fix involves three changes:

### 1. Update the `handle_new_user()` function

The function now properly handles all metadata fields:

```sql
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
```

### 2. Add INSERT policy for profiles table

```sql
CREATE POLICY profiles_insert_policy ON profiles
    FOR INSERT WITH CHECK (true);
```

This allows the trigger to insert new profiles while maintaining RLS for other operations.

### 3. Remove problematic trigger

The trigger that referenced the non-existent `users` table has been removed.

## How to Apply the Fix

### Option 1: Using the provided script (Recommended)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Run the fix script:
   ```bash
   npm run db:fix-auth
   ```

### Option 2: Manual execution via Supabase Dashboard

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `database/fix_auth_trigger.sql`
4. Click "Run" to execute the fix

## Files Modified

- `database/schema.sql` - Updated the `handle_new_user()` function and added INSERT policy
- `database/fix_auth_trigger.sql` - Created fix script
- `backend/scripts/fixAuthTrigger.ts` - Created script to apply the fix
- `backend/package.json` - Added `db:fix-auth` script

## Testing

After applying the fix, try registering a new user. The registration should now work correctly.

## Additional Notes

- The fix ensures that all user metadata fields are properly stored in the profiles table
- The INSERT policy allows the trigger to create profiles while maintaining security for other operations
- The `COALESCE` function provides default values for `country_code` ('CD') and `language_preference` ('fr') if not provided
