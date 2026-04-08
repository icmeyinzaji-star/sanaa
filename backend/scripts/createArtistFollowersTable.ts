import { supabase } from '../src/config/database';

async function createArtistFollowersTable() {
  try {
    console.log('🔍 Checking if artist_followers table exists...');

    // Check if table exists
    const { data: tables, error: checkError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'artist_followers');

    if (checkError) {
      console.log('Error checking table:', checkError.message);
    }

    if (tables && tables.length > 0) {
      console.log('✅ artist_followers table already exists');
      return;
    }

    console.log('📝 Creating artist_followers table...');

    // Create table using raw SQL via postgrest
    const { error: createError } = await supabase.rpc('exec_sql', {
      query: `
        CREATE TABLE IF NOT EXISTS artist_followers (
          user_id UUID NOT NULL,
          artist_id UUID NOT NULL,
          followed_at TIMESTAMPTZ DEFAULT NOW(),
          PRIMARY KEY (user_id, artist_id)
        );
        
        ALTER TABLE artist_followers ENABLE ROW LEVEL SECURITY;
        
        CREATE POLICY "Users can view their own followed artists" 
        ON artist_followers FOR SELECT 
        USING (auth.uid() = user_id);
        
        CREATE POLICY "Users can manage their own follows" 
        ON artist_followers FOR ALL 
        USING (auth.uid() = user_id);
      `
    });

    if (createError) {
      console.log('Error creating table:', createError.message);
      console.log('');
      console.log('📋 Please run this SQL in Supabase SQL Editor:');
      console.log('');
      console.log(`
CREATE TABLE IF NOT EXISTS artist_followers (
  user_id UUID NOT NULL,
  artist_id UUID NOT NULL,
  followed_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, artist_id)
);

ALTER TABLE artist_followers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own followed artists" 
ON artist_followers FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own follows" 
ON artist_followers FOR ALL 
USING (auth.uid() = user_id);
      `);
    } else {
      console.log('✅ Table created successfully!');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  createArtistFollowersTable()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { createArtistFollowersTable };