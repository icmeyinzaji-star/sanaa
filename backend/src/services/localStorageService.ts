import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { config } from '../config/index';
import { logger } from '../utils/logger';

export interface StorageResult {
  id: string;
  url: string;
  path: string;
  size: number;
  mimeType: string;
}

export interface StorageOptions {
  folder?: string;
  contentType?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface IStorageService {
  upload(file: Express.Multer.File, options?: StorageOptions): Promise<StorageResult>;
  delete(filePath: string): Promise<void>;
  getPublicUrl(filePath: string): string;
  validateFile(file: Express.Multer.File): { valid: boolean; error?: string };
}

const ALLOWED_VIDEO_FORMATS = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB for local storage

class LocalStorageService implements IStorageService {
  private uploadsPath: string;

  constructor() {
    this.uploadsPath = path.resolve(process.cwd(), config.storage.local.uploadsDir);
    this.ensureDirectoryExists();
  }

  private ensureDirectoryExists(): void {
    if (!fs.existsSync(this.uploadsPath)) {
      fs.mkdirSync(this.uploadsPath, { recursive: true });
      logger.info('Created uploads directory:', this.uploadsPath);
    }
  }

  validateFile(file: Express.Multer.File): { valid: boolean; error?: string } {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    
    if (!allowedExts.includes(ext)) {
      return { valid: false, error: `Invalid video format. Allowed: ${allowedExts.join(', ')}` };
    }

    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: `File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB` };
    }

    return { valid: true };
  }

  async upload(file: Express.Multer.File, options: StorageOptions = {}): Promise<StorageResult> {
    const folder = options.folder || 'videos';
    const ext = path.extname(file.originalname).toLowerCase();
    const fileName = `${uuidv4()}${ext}`;
    const folderPath = path.join(this.uploadsPath, folder);
    
    // Ensure folder exists
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    
    const destinationPath = path.join(folderPath, fileName);
    
    logger.info('Uploading video to local storage:', {
      originalName: file.originalname,
      size: file.size,
      destination: destinationPath,
    });

    return new Promise((resolve, reject) => {
      // Move file from temp location to permanent location
      const readStream = fs.createReadStream(file.path);
      const writeStream = fs.createWriteStream(destinationPath);
      
      let bytesWritten = 0;
      
      readStream.on('data', (chunk: Buffer | string) => {
        bytesWritten += Buffer.isBuffer(chunk) ? chunk.length : Buffer.byteLength(chunk);
      });
      
      readStream.on('end', () => {
        const stats = fs.statSync(destinationPath);
        
        logger.info('Video uploaded successfully:', {
          path: destinationPath,
          size: stats.size,
        });

        // Clean up temp file
        try {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        } catch (cleanupError) {
          logger.warn('Failed to cleanup temp file:', cleanupError);
        }

        resolve({
          id: uuidv4(),
          url: this.getPublicUrl(path.join(folder, fileName)),
          path: path.join(folder, fileName),
          size: stats.size,
          mimeType: file.mimetype,
        });
      });
      
      readStream.on('error', (error) => {
        logger.error('Error reading uploaded file:', error);
        reject(new Error(`Failed to read uploaded file: ${error.message}`));
      });
      
      writeStream.on('error', (error) => {
        logger.error('Error writing file to disk:', error);
        reject(new Error(`Failed to save file: ${error.message}`));
      });
      
      readStream.pipe(writeStream);
    });
  }

  async delete(filePath: string): Promise<void> {
    try {
      const fullPath = path.join(this.uploadsPath, filePath);
      
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        logger.info('File deleted from local storage:', fullPath);
      } else {
        logger.warn('File not found for deletion:', fullPath);
      }
    } catch (error) {
      logger.error('Error deleting file:', error);
      throw new Error(`Failed to delete file: ${(error as Error).message}`);
    }
  }

  getPublicUrl(relativePath: string): string {
    const baseUrl = config.storage.local.publicUrl;
    return `${baseUrl}/uploads/${relativePath.replace(/\\/g, '/')}`;
  }
}

// Factory to create storage service based on configuration
class StorageServiceFactory {
  private static instance: IStorageService | null = null;

  static getInstance(): IStorageService {
    if (!this.instance) {
      const provider = config.storage.provider;
      
      switch (provider) {
        case 'local':
          this.instance = new LocalStorageService();
          logger.info('Storage service initialized: LOCAL');
          break;
        default:
          this.instance = new LocalStorageService();
          logger.warn(`Unknown storage provider: ${provider}, defaulting to local`);
          break;
      }
    }

    return this.instance;
  }

  static setInstance(instance: IStorageService): void {
    this.instance = instance;
  }
}

export const localStorageService = new LocalStorageService();
export const storageService = StorageServiceFactory.getInstance();
export default storageService;