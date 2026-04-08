import { supabase } from '../src/config/database';
import { config } from '../src/config';

async function resetDatabase() {
  try {
    console.log('🔄 Resetting SANAA database...');

    // Tables to drop in reverse order of dependencies
    const tables = [
      'watch_history',
      'streams',
      'videos',
      'user_subscriptions',
      'subscription_plans',
      'categories',
      'users'
    ];

    console.log('🗑️  Dropping existing tables...');

    for (const table of tables) {
      try {
        const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (error && !error.message.includes('does not exist')) {
          console.log(`⚠️  Could not clear table ${table}:`, error.message);
        } else {
          console.log(`✅ Cleared table: ${table}`);
        }
      } catch (err) {
        console.log(`⚠️  Could not clear table ${table}`);
      }
    }

    console.log('✅ Database reset completed');
    console.log('');
    console.log('📋 Next step: Run "npm run db:setup" to recreate the schema');

  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  resetDatabase();
}

export { resetDatabase };