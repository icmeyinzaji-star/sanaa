const { logger } = require('../utils/logger');

const testAudioAPI = async () => {
  try {
    logger.info('Testing audio API...');

    const response = await fetch('http://localhost:3000/api/v1/audio', {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    logger.info('Response status:', response.status);
    logger.info('Response headers:', Object.fromEntries(response.headers.entries()));

    const data = await response.json();
    logger.info('Response data:', JSON.stringify(data, null, 2));

    if (data.success && data.data) {
      logger.info(`Found ${data.data.length} audio tracks`);
      if (data.data.length > 0) {
        logger.info('First track:', JSON.stringify(data.data[0], null, 2));
      }
    } else {
      logger.warn('No audio data returned or request failed');
    }

  } catch (error) {
    logger.error('Error testing audio API:', error);
  }
};

// Run the test
testAudioAPI()
  .then(() => {
    logger.info('API test completed');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('API test failed:', error);
    process.exit(1);
  });