import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import { config } from './config';
import { logger, stream } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';
import { supabase } from './config/database';
import routes from './routes';

// Create Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
const corsMiddleware = (req: any, res: any, next: any) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3001',
    'http://localhost:3000',
    'http://192.168.1.173:3000',
    'http://192.168.0.173:3000',
    'exp://192.168.1.173:8081',
    'exp://192.168.0.173:8081',
    'exp://192.168.1.173:8081',
  ];

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    // For mobile apps that don't send origin header, allow all
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  return next();
};
app.use(corsMiddleware);

// Rate limiting
app.use(generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '5gb' }));

// Compression middleware
app.use(compression());

// Image proxy endpoint to bypass Cloudflare blocking - convert to base64 data URL
app.get('/api/v1/image-proxy', async (req: express.Request, res: express.Response): Promise<void> => {
  const { url } = req.query;
  
  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'URL parameter required' });
    return;
  }

  try {
    logger.info(`Image proxy fetching: ${url}`);
    
    // First check if bucket exists
    const urlParts = url.split('/storage/v1/object/public/');
    if (urlParts.length > 1) {
      const bucketName = urlParts[1].split('/')[0];
      logger.info(`Checking bucket: ${bucketName}`);
      
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(b => b.name === bucketName);
      
      if (!bucketExists) {
        logger.info(`Creating missing bucket: ${bucketName}`);
        await supabase.storage.createBucket(bucketName, { public: true });
      }
    }
    
    // Fetch the image from Supabase
    const response = await fetch(url);
    
    logger.info(`Image proxy response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Image proxy failed: ${response.status} - ${errorText}`);
      res.status(response.status).json({ error: `Failed to fetch image: ${errorText}` });
      return;
    }

    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const base64 = Buffer.from(buffer).toString('base64');
    const dataUrl = `data:${contentType};base64,${base64}`;

    logger.info(`Image proxy success: ${contentType}, ${buffer.byteLength} bytes`);

    // Set proper headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    
    // Return as data URL (inline image)
    res.send({ url: dataUrl });
  } catch (error: any) {
    logger.error('Image proxy error:', error);
    res.status(500).json({ error: 'Failed to proxy image' });
  }
});

// Audio streaming proxy to bypass Cloudflare blocking
app.get('/api/v1/audio-proxy', async (req: express.Request, res: express.Response): Promise<void> => {
  const { url } = req.query;
  
  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'Audio URL parameter required' });
    return;
  }

  try {
    logger.info(`Audio proxy fetching: ${url}`);
    
    // Fetch the audio from Supabase with proper headers for streaming
    const response = await fetch(url, {
      headers: {
        'Accept-Ranges': 'bytes',
      },
    });
    
    logger.info(`Audio proxy response status: ${response.status}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Audio proxy failed: ${response.status} - ${errorText}`);
      res.status(response.status).json({ error: `Failed to fetch audio: ${errorText}` });
      return;
    }

    // Set proper streaming headers with CORS
    const contentType = response.headers.get('content-type') || 'audio/mpeg';
    const contentLength = response.headers.get('content-length');
    
    logger.info(`Setting headers - Content-Type: ${contentType}, Content-Length: ${contentLength}`);
    
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Content-Type');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    
    // Stream the audio directly
    const stream = response.body;
    
    if (stream) {
      const { Readable } = await import('stream');
      const readable = Readable.from(stream);
      readable.pipe(res);
    } else {
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));
    }
    
    logger.info('Audio proxy streaming started');
  } catch (error: any) {
    logger.error('Audio proxy error:', error);
    res.status(500).json({ error: 'Failed to proxy audio' });
  }
});

// HTTP logging
app.use(morgan('combined', { stream }));

// Request logging middleware
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API routes
app.use(`/api/${config.apiVersion}`, routes);

// Test audio endpoint
app.get('/api/v1/test-audio', (_req, res) => {
  res.json({
    success: true,
    data: {
      audio_url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
      title: 'Test Audio',
      duration_seconds: 5,
    },
    message: 'Test audio URL',
  });
});

// Health check at root
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Sanaa Streaming Platform API',
    version: config.apiVersion,
    documentation: '/api/v1/health',
  });
});

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    app.listen(config.port, () => {
      logger.info(`🚀 Server running on port ${config.port}`);
      logger.info(`📚 API version: ${config.apiVersion}`);
      logger.info(`🌍 Environment: ${config.nodeEnv}`);
      logger.info(`🔗 API URL: http://localhost:${config.port}/api/${config.apiVersion}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();

export default app;
