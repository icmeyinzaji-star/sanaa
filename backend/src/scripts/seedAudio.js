const { supabase } = require('../config/database');
const { logger } = require('../utils/logger');

const seedAudioData = async () => {
  try {
    logger.info('Starting audio data seeding...');

    // Check if we already have test data
    const { data: existingAudio, error: audioCheckError } = await supabase
      .from('audio_tracks')
      .select('id')
      .limit(1);

    if (existingAudio && existingAudio.length > 0) {
      logger.info('Test audio data already exists, skipping seeding');
      return;
    }

    // Create a test user first (if needed)
    let userId = null;
    try {
      const { data: testUser } = await supabase.auth.admin.createUser({
        email: 'test@example.com',
        password: 'testpassword123',
        user_metadata: {
          full_name: 'Test User'
        }
      });
      userId = testUser.user?.id;
      logger.info('Created test user with ID:', userId);
    } catch (userError) {
      logger.error('Error creating test user:', userError);
      // Try to find existing user
      const { data: existingUsers } = await supabase.auth.admin.listUsers();
      if (existingUsers.users && existingUsers.users.length > 0) {
        userId = existingUsers.users[0].id;
        logger.info('Using existing user ID:', userId);
      }
    }

    if (!userId) {
      logger.error('No user ID available for seeding');
      return;
    }

    // Create a test artist
    let artistId = null;
    const { data: existingArtist } = await supabase
      .from('artists')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existingArtist) {
      artistId = existingArtist.id;
      logger.info('Using existing artist with ID:', artistId);
    } else {
      const { data: newArtist, error: artistError } = await supabase
        .from('artists')
        .insert({
          user_id: userId,
          stage_name: 'Test Artist',
          bio: 'Test artist for development',
          verified: false,
        })
        .select('id')
        .single();

      if (artistError) {
        logger.error('Error creating test artist:', artistError);
        return;
      }

      artistId = newArtist.id;
      logger.info('Created test artist with ID:', artistId);
    }

    // Test audio data with working URLs
    const testAudioData = [
      {
        artist_id: artistId,
        title: 'Sample Audio 1',
        description: 'A sample audio track for testing',
        file_url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        thumbnail_url: 'https://via.placeholder.com/300x300',
        duration_seconds: 5,
        is_published: true,
      },
      {
        artist_id: artistId,
        title: 'Sample Audio 2',
        description: 'Another sample audio track',
        file_url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        thumbnail_url: 'https://via.placeholder.com/300x300',
        duration_seconds: 5,
        is_published: true,
      },
    ];

    // Insert test audio
    const { data: insertedAudio, error: audioError } = await supabase
      .from('audio_tracks')
      .insert(testAudioData)
      .select();

    if (audioError) {
      logger.error('Error inserting test audio:', audioError);
      return;
    }

    logger.info(`Successfully inserted ${insertedAudio.length} test audio tracks`);

    // Log the IDs for reference
    insertedAudio.forEach(track => {
      logger.info(`Audio track: ${track.title} - ID: ${track.id}`);
    });

  } catch (error) {
    logger.error('Error in audio seeding:', error);
  }
};

// Run the seeding
seedAudioData()
  .then(() => {
    logger.info('Audio seeding completed');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('Audio seeding failed:', error);
    process.exit(1);
  });