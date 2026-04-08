import { readFileSync } from 'fs';
import { join } from 'path';
import { supabase } from '../src/config/database';
import { config } from '../src/config';

async function setupDatabase() {
  try {
    console.log('🚀 Setting up SANAA database...');

    // First, try to create the streams table if it doesn't exist
    console.log('📋 Creating streams table...');
    const streamsTableSQL = `
      CREATE TABLE IF NOT EXISTS streams (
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
      
      CREATE INDEX IF NOT EXISTS idx_streams_user ON streams(user_id);
      CREATE INDEX IF NOT EXISTS idx_streams_content ON streams(content_id, content_type);
      CREATE INDEX IF NOT EXISTS idx_streams_created ON streams(created_at);
    `;

    try {
      const { error } = await supabase.rpc('exec_sql', { sql: streamsTableSQL });
      if (error) {
        console.log('⚠️  Could not create streams table via RPC, may need manual creation');
      } else {
        console.log('✅ Streams table created/verified');
      }
    } catch (err) {
      console.log('⚠️  Error creating streams table:', err);
    }

    // Read the schema file
    const schemaPath = join(__dirname, '../../database/schema_v2.sql');
    const schema = readFileSync(schemaPath, 'utf-8');

    // Split the schema into individual statements
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`📄 Found ${statements.length} SQL statements to execute`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);

        try {
          const { error } = await supabase.rpc('exec_sql', {
            sql: statement + ';'
          });

          if (error) {
            // If rpc doesn't work, try direct query
            const { error: queryError } = await supabase.from('_supabase_migration_temp').select('*').limit(0);
            if (queryError) {
              console.log(`⚠️  Statement ${i + 1} may require manual execution:`, statement.substring(0, 100) + '...');
            }
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} may require manual execution:`, statement.substring(0, 100) + '...');
        }
      }
    }

    console.log('✅ Database setup script completed');
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of database/schema.sql');
    console.log('4. Click "Run" to execute the schema');
    console.log('');
    console.log('🔗 Supabase URL:', config.supabase.url);

  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupDatabase();
}

export { setupDatabase };