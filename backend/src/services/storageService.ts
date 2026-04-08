import { supabase } from '../config/database';
import { config } from '../config/index';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { logger } from '../utils/logger';

export interface MediaFile {
  id: string;
  url: string;
  size: number;
  mimeType: string;
  bucket: string;
  path: string;
}

export interface SignedUrlOptions {
  expiresIn?: number;
  download?: boolean;
}

export interface UploadOptions {
  bucket: string;
  folder: string;
  contentType: string;
  maxSize?: number;
}

export interface MediaProcessor {
  compress(): Promise<Buffer>;
  generateThumbnail(): Promise<Buffer>;
}

export enum StorageProvider {
  SUPABASE = 'supabase',
  AWS_S3 = 'aws_s3',
  CLOUDFLARE_R2 = 'cloudflare_r2',
}

abstract class BaseStorageService {
  protected provider: StorageProvider;

  constructor(provider: StorageProvider) {
    this.provider = provider;
  }

  abstract upload(file: Buffer, options: UploadOptions): Promise<MediaFile>;
  abstract delete(path: string, bucket: string): Promise<void>;
  abstract getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string>;
  abstract getPublicUrl(path: string, bucket: string): string;

  protected generateFileName(folder: string, originalName: string): string {
    const ext = path.extname(originalName);
    const uniqueId = uuidv4();
    return `${folder}/${uniqueId}${ext}`;
  }
}

class SupabaseStorageService extends BaseStorageService {
  constructor() {
    super(StorageProvider.SUPABASE);
  }

  async upload(file: Buffer, options: UploadOptions): Promise<MediaFile> {
    const fileName = this.generateFileName(options.folder, `file${path.extname(options.contentType)}`);
    
    const { data, error } = await supabase.storage
      .from(options.bucket)
      .upload(fileName, file, {
        contentType: options.contentType,
        upsert: false,
        cacheControl: 'public, max-age=31536000',
      });

    if (error) {
      logger.error('Supabase upload error:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }

    const { data: urlData } = supabase.storage
      .from(options.bucket)
      .getPublicUrl(fileName);

    return {
      id: uuidv4(),
      url: urlData.publicUrl,
      size: file.length,
      mimeType: options.contentType,
      bucket: options.bucket,
      path: fileName,
    };
  }

  async delete(path: string, bucket: string): Promise<void> {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      logger.error('Supabase delete error:', error);
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  async getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, options?.expiresIn || 3600, {
        download: options?.download,
      });

    if (error) {
      logger.error('Supabase signed URL error:', error);
      throw new Error(`Failed to create signed URL: ${error.message}`);
    }

    return data.signedUrl;
  }

  getPublicUrl(path: string, bucket: string): string {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return data.publicUrl;
  }
}

class AwsS3StorageService extends BaseStorageService {
  private s3Client: any;

  constructor() {
    super(StorageProvider.AWS_S3);
  }

  async upload(file: Buffer, options: UploadOptions): Promise<MediaFile> {
    const fileName = this.generateFileName(options.folder, `file`);
    logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
    throw new Error('AWS S3 storage not configured. Install @aws-sdk/client-s3');
  }

  async delete(path: string, bucket: string): Promise<void> {
    logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
    throw new Error('AWS S3 storage not configured');
  }

  async getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string> {
    logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
    throw new Error('AWS S3 storage not configured');
  }

  getPublicUrl(path: string, bucket: string): string {
    return `https://${bucket}.s3.${config.videoStorage.aws.region}.amazonaws.com/${path}`;
  }
}

class CloudflareR2StorageService extends BaseStorageService {
  private r2Client: any;

  constructor() {
    super(StorageProvider.CLOUDFLARE_R2);
  }

  async upload(file: Buffer, options: UploadOptions): Promise<MediaFile> {
    const fileName = this.generateFileName(options.folder, `file`);
    logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
    throw new Error('Cloudflare R2 storage not configured. Install @aws-sdk/client-s3');
  }

  async delete(path: string, bucket: string): Promise<void> {
    logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
    throw new Error('Cloudflare R2 storage not configured');
  }

  async getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string> {
    logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
    throw new Error('Cloudflare R2 storage not configured');
  }

  getPublicUrl(path: string, _bucket: string): string {
    return `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${path}`;
  }
}

class StorageServiceFactory {
  private static instance: BaseStorageService;

  static getInstance(): BaseStorageService {
    if (!this.instance) {
      const provider = (process.env.STORAGE_PROVIDER || 'supabase') as StorageProvider;
      
      switch (provider) {
        case StorageProvider.AWS_S3:
          this.instance = new AwsS3StorageService();
          break;
        case StorageProvider.CLOUDFLARE_R2:
          this.instance = new CloudflareR2StorageService();
          break;
        case StorageProvider.SUPABASE:
        default:
          this.instance = new SupabaseStorageService();
          break;
      }

      logger.info(`StorageService initialized with provider: ${provider}`);
    }

    return this.instance;
  }

  static setInstance(instance: BaseStorageService): void {
    this.instance = instance;
  }
}

export const storageService = StorageServiceFactory.getInstance();
export { BaseStorageService, SupabaseStorageService, AwsS3StorageService, CloudflareR2StorageService };
export default storageService;