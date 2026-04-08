import { getFirebaseBucket } from '../config/firebase';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { logger } from '../utils/logger';

export interface FirebaseUploadResult {
  id: string;
  url: string;
  path: string;
  bucket: string;
  size: number;
  mimeType: string;
}

export interface FirebaseUploadOptions {
  folder?: string;
  contentType?: string;
  customMetadata?: Record<string, string>;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

type ProgressCallback = (progress: UploadProgress) => void;

const MAX_FILE_SIZE = 1 * 1024 * 1024 * 1024; // 1GB

class FirebaseStorageService {
  private get bucket() {
    return getFirebaseBucket();
  }

  validateFile(file: Express.Multer.File): { valid: boolean; error?: string } {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v', '.flv', '.wmv', '.3gp', '.ogv'];
    
    if (!allowedExts.includes(ext)) {
      return { valid: false, error: `Invalid video format. Allowed: ${allowedExts.join(', ')}` };
    }

    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: `File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024 * 1024)}GB` };
    }

    return { valid: true };
  }

  async uploadVideo(
    file: Express.Multer.File,
    options: FirebaseUploadOptions = {},
    onProgress?: ProgressCallback
  ): Promise<FirebaseUploadResult> {
    const folder = options.folder || 'videos';
    const ext = path.extname(file.originalname).toLowerCase();
    const fileName = `${folder}/${uuidv4()}${ext}`;
    
    logger.info('Uploading video to Firebase Storage:', {
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
      destination: fileName,
    });

    return new Promise((resolve, reject) => {
      const blob = this.bucket.file(fileName);
      const uploadStream = blob.createWriteStream({
        metadata: {
          contentType: file.mimetype,
          metadata: {
            ...options.customMetadata,
            originalName: file.originalname,
            uploadedAt: new Date().toISOString(),
          },
        },
        resumable: true,
      });

      uploadStream.on('error', (error: Error) => {
        logger.error('Firebase upload stream error:', error);
        reject(new Error(`Failed to upload video: ${error.message}`));
      });

      uploadStream.on('progress', (progress: { bytesWritten: number; bytesTotal: number }) => {
        if (onProgress) {
          onProgress({
            loaded: progress.bytesWritten,
            total: progress.bytesTotal || file.size,
            percentage: Math.round((progress.bytesWritten / (progress.bytesTotal || file.size)) * 100),
          });
        }
      });

      uploadStream.on('finish', async () => {
        try {
          // Make the file public
          await blob.makePublic();
          
          const publicUrl = `https://storage.googleapis.com/${this.bucket.name}/${fileName}`;
          
          logger.info('Video uploaded successfully to Firebase:', publicUrl);

          resolve({
            id: uuidv4(),
            url: publicUrl,
            path: fileName,
            bucket: this.bucket.name,
            size: file.size,
            mimeType: file.mimetype,
          });
        } catch (error) {
          logger.error('Error finalizing Firebase upload:', error);
          reject(new Error('Failed to finalize video upload'));
        }
      });

      // Write the file to the stream
      const fileStream = fs.createReadStream(file.path);
      fileStream.pipe(uploadStream);

      fileStream.on('error', (error: Error) => {
        logger.error('Error reading file for Firebase upload:', error);
        uploadStream.destroy();
        reject(new Error(`Failed to read file: ${error.message}`));
      });
    });
  }

  async deleteVideo(filePath: string): Promise<void> {
    try {
      const file = this.bucket.file(filePath);
      await file.delete();
      logger.info('Video deleted from Firebase:', filePath);
    } catch (error: any) {
      logger.error('Error deleting video from Firebase:', error);
      throw new Error(`Failed to delete video: ${error.message}`);
    }
  }

  async getSignedUrl(filePath: string, expiresInSeconds: number = 3600): Promise<string> {
    try {
      const file = this.bucket.file(filePath);
      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + expiresInSeconds * 1000,
      });
      return url;
    } catch (error: any) {
      logger.error('Error generating signed URL:', error);
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }
  }

  async getPublicUrl(filePath: string): Promise<string> {
    return `https://storage.googleapis.com/${this.bucket.name}/${filePath}`;
  }
}

export const firebaseStorageService = new FirebaseStorageService();
export default firebaseStorageService;