import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function createTestUser() {
  const email = 'test@sanaa.com';
  const password = 'password123';

  console.log('Creating test user...');

  // Check if user already exists
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  const existingUser = existingUsers.users.find(u => u.email === email);

  if (existingUser) {
    console.log('User already exists, deleting...');
    await supabase.auth.admin.deleteUser(existingUser.id);
  }

  // Create new user
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Skip email confirmation
    user_metadata: {
      full_name: 'Test User',
      country_code: 'CD',
      language_preference: 'fr',
    },
  });

  if (error) {
    console.error('Error creating user:', error);
    process.exit(1);
  }

  console.log('User created successfully!');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', data.user?.id);

  // Wait a bit for trigger to create profile
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Check if profile was created
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', data.user?.id)
    .single();

  if (profileError) {
    console.error('Error fetching profile:', profileError);
  } else {
    console.log('Profile created:', profile);
  }

  // Check if user was created in public.users
  const { data: publicUser, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', data.user?.id)
    .single();

  if (userError) {
    console.error('Error fetching public user:', userError);
  } else {
    console.log('Public user created:', publicUser);
  }
}

createTestUser().catch(console.error);