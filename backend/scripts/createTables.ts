import { supabase } from '../src/config/database';

async function createTables() {
  try {
    console.log('🚀 Creating essential tables for SANAA...');

    // First, let's check if the users table exists and what columns it has
    console.log('🔍 Checking existing users table...');

    const { data: existingUsers, error: checkError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (checkError && checkError.message.includes('does not exist')) {
      console.log('📝 Users table does not exist, will be created when schema is applied');
    } else if (checkError) {
      console.log('⚠️  Error checking users table:', checkError.message);
    } else {
      console.log('✅ Users table exists');
    }

    console.log('');
    console.log('📋 MANUAL STEP REQUIRED:');
    console.log('Please apply the database schema by following these steps:');
    console.log('');
    console.log('1. Go to https://supabase.com/dashboard');
    console.log('2. Select your SANAA project');
    console.log('3. Go to SQL Editor');
    console.log('4. Copy this SQL and run it:');
    console.log('');

    // Read and display the schema
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '../../database/schema.sql');

    try {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      console.log('='.repeat(50));
      console.log('COPY THIS SQL TO SUPABASE:');
      console.log('='.repeat(50));
      console.log(schema);
      console.log('='.repeat(50));
    } catch (err) {
      console.log('❌ Could not read schema file');
    }

    console.log('');
    console.log('5. Click "Run" in Supabase');
    console.log('6. Restart the backend server');
    console.log('');
    console.log('🔗 Your Supabase URL: https://aprzchtnhihdbuwwaazg.supabase.co');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  createTables();
}