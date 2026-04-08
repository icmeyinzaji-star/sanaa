import { readFileSync } from 'fs';
import { join } from 'path';
import { supabase } from '../src/config/database';
import { config } from '../src/config';

async function fixAuthTrigger() {
  try {
    console.log('🔧 Fixing auth trigger...');

    // Read the fix SQL file
    const fixPath = join(__dirname, '../../database/fix_auth_trigger.sql');
    const fixSQL = readFileSync(fixPath, 'utf-8');

    // Split the SQL into individual statements
    const statements = fixSQL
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
            console.log(`⚠️  Statement ${i + 1} may require manual execution:`, statement.substring(0, 100) + '...');
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} may require manual execution:`, statement.substring(0, 100) + '...');
        }
      }
    }

    console.log('✅ Auth trigger fix completed');
    console.log('');
    console.log('📋 If automatic execution failed, please manually run the SQL:');
    console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of database/fix_auth_trigger.sql');
    console.log('4. Click "Run" to execute the fix');
    console.log('');
    console.log('🔗 Supabase URL:', config.supabase.url);

  } catch (error) {
    console.error('❌ Error fixing auth trigger:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  fixAuthTrigger();
}

export { fixAuthTrigger };
