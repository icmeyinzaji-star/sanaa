import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config/database';
import { logger } from '../utils/logger';

const uploadsDir = path.join(__dirname, '../../../uploads');
const audioDir = path.join(uploadsDir, 'audio');
const imageDir = path.join(uploadsDir, 'images');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}
if (!fs.existsSync(imageDir)) {
  fs.mkdirSync(imageDir, { recursive: true });
}

// Use memory storage to get buffer for Supabase upload
const memoryStorage = multer.memoryStorage();

// Supabase Storage upload function
export const uploadToSupabaseStorage = async (bucket: string, file: Express.Multer.File, folder: string): Promise<string> => {
  const uniqueId = uuidv4();
  const ext = path.extname(file.originalname);
  const fileName = `${folder}/${uniqueId}${ext}`;

  const supabaseUrl = process.env.SUPABASE_URL || 'https://aprzchtnhihdbuwwaazg.supabase.co';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  logger.info(`Uploading to Supabase Storage: bucket=${bucket}, fileName=${fileName}, size=${file.buffer?.length}, mimetype=${file.mimetype}`);

  try {
    // Check if bucket exists
    logger.info(`Checking bucket: ${bucket}`);
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
    
    if (bucketError) {
      logger.error(`Error listing buckets: ${bucketError.message}`);
    }
    
    const bucketExists = buckets?.some(b => b.name === bucket);
    if (!bucketExists) {
      logger.info(`Creating bucket: ${bucket}`);
      const { error: createError } = await supabase.storage.createBucket(bucket, {
        public: true,
      });
      if (createError) {
        logger.error(`Failed to create bucket: ${createError.message}`);
      }
    }

    // Use fetch with service role key to bypass RLS
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;
    logger.info(`Uploading via REST API: ${uploadUrl}`);
    
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Content-Type': file.mimetype || 'application/octet-stream',
        'Authorization': `Bearer ${serviceRoleKey}`,
        'x-upsert': 'true',
      },
      body: file.buffer,
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Upload failed: ${response.status} - ${errorText}`);
      throw new Error(`Upload failed: ${response.status} - ${errorText}`);
    }

    // Construct public URL
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
    
    logger.info(`Upload successful: ${publicUrl}`);
    return publicUrl;

  } catch (error: any) {
    logger.error(`Storage error: ${error.message}`, error);
    throw error;
  }
};

// Keep local storage as fallback
const audioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, audioDir);
  },
  filename: (_req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  },
});

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, imageDir);
  },
  filename: (_req, file, cb) => {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueId}${ext}`);
  },
});

const audioFilter = (_req: any, file: any, cb: any) => {
  const allowedAudioExts = /\.mp3|\.wav|\.ogg|\.m4a|\.aac|\.flac/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedAudioExts.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid audio format. Allowed: mp3, wav, ogg, m4a, aac, flac'), false);
  }
};

const imageFilter = (_req: any, file: any, cb: any) => {
  const allowedImageExts = /\.(jpg|jpeg|png|gif|webp)/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedImageExts.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid image format. Allowed: jpg, jpeg, png, gif, webp'), false);
  }
};

export const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
});

export const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

export const uploadAudioFields = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
}).fields([
  { name: 'audio', maxCount: 1 },
  { name: 'coverArt', maxCount: 1 },
]);