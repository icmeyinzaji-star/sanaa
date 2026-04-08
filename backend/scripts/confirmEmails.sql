-- Désactiver la confirmation email pour tous les utilisateurs existants
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;

-- Créer un utilisateur de test avec email confirmé
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
SELECT
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'test@sanaa.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Test User","country_code":"CD","language_preference":"fr"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
WHERE NOT EXISTS (
  SELECT 1 FROM auth.users WHERE email = 'test@sanaa.com'
);

-- Créer le profil pour cet utilisateur
INSERT INTO public.profiles (id, user_id, full_name, country, language, created_at)
SELECT 
  id,
  id,
  COALESCE(raw_user_meta_data->>'full_name', 'Test User'),
  COALESCE(raw_user_meta_data->>'country_code', 'CD'),
  COALESCE(raw_user_meta_data->>'language_preference', 'fr'),
  NOW()
FROM auth.users
WHERE email = 'test@sanaa.com'
AND NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE user_id = auth.users.id
);