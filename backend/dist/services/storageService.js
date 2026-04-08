"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudflareR2StorageService = exports.AwsS3StorageService = exports.SupabaseStorageService = exports.BaseStorageService = exports.storageService = exports.StorageProvider = void 0;
const database_1 = require("../config/database");
const index_1 = require("../config/index");
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const logger_1 = require("../utils/logger");
var StorageProvider;
(function (StorageProvider) {
    StorageProvider["SUPABASE"] = "supabase";
    StorageProvider["AWS_S3"] = "aws_s3";
    StorageProvider["CLOUDFLARE_R2"] = "cloudflare_r2";
})(StorageProvider || (exports.StorageProvider = StorageProvider = {}));
class BaseStorageService {
    provider;
    constructor(provider) {
        this.provider = provider;
    }
    generateFileName(folder, originalName) {
        const ext = path_1.default.extname(originalName);
        const uniqueId = (0, uuid_1.v4)();
        return `${folder}/${uniqueId}${ext}`;
    }
}
exports.BaseStorageService = BaseStorageService;
class SupabaseStorageService extends BaseStorageService {
    constructor() {
        super(StorageProvider.SUPABASE);
    }
    async upload(file, options) {
        const fileName = this.generateFileName(options.folder, `file${path_1.default.extname(options.contentType)}`);
        const { data, error } = await database_1.supabase.storage
            .from(options.bucket)
            .upload(fileName, file, {
            contentType: options.contentType,
            upsert: false,
            cacheControl: 'public, max-age=31536000',
        });
        if (error) {
            logger_1.logger.error('Supabase upload error:', error);
            throw new Error(`Failed to upload file: ${error.message}`);
        }
        const { data: urlData } = database_1.supabase.storage
            .from(options.bucket)
            .getPublicUrl(fileName);
        return {
            id: (0, uuid_1.v4)(),
            url: urlData.publicUrl,
            size: file.length,
            mimeType: options.contentType,
            bucket: options.bucket,
            path: fileName,
        };
    }
    async delete(path, bucket) {
        const { error } = await database_1.supabase.storage
            .from(bucket)
            .remove([path]);
        if (error) {
            logger_1.logger.error('Supabase delete error:', error);
            throw new Error(`Failed to delete file: ${error.message}`);
        }
    }
    async getSignedUrl(path, bucket, options) {
        const { data, error } = await database_1.supabase.storage
            .from(bucket)
            .createSignedUrl(path, options?.expiresIn || 3600, {
            download: options?.download,
        });
        if (error) {
            logger_1.logger.error('Supabase signed URL error:', error);
            throw new Error(`Failed to create signed URL: ${error.message}`);
        }
        return data.signedUrl;
    }
    getPublicUrl(path, bucket) {
        const { data } = database_1.supabase.storage
            .from(bucket)
            .getPublicUrl(path);
        return data.publicUrl;
    }
}
exports.SupabaseStorageService = SupabaseStorageService;
class AwsS3StorageService extends BaseStorageService {
    s3Client;
    constructor() {
        super(StorageProvider.AWS_S3);
    }
    async upload(file, options) {
        const fileName = this.generateFileName(options.folder, `file`);
        logger_1.logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
        throw new Error('AWS S3 storage not configured. Install @aws-sdk/client-s3');
    }
    async delete(path, bucket) {
        logger_1.logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
        throw new Error('AWS S3 storage not configured');
    }
    async getSignedUrl(path, bucket, options) {
        logger_1.logger.warn('AWS S3 storage requires @aws-sdk/client-s3 package');
        throw new Error('AWS S3 storage not configured');
    }
    getPublicUrl(path, bucket) {
        return `https://${bucket}.s3.${index_1.config.videoStorage.aws.region}.amazonaws.com/${path}`;
    }
}
exports.AwsS3StorageService = AwsS3StorageService;
class CloudflareR2StorageService extends BaseStorageService {
    r2Client;
    constructor() {
        super(StorageProvider.CLOUDFLARE_R2);
    }
    async upload(file, options) {
        const fileName = this.generateFileName(options.folder, `file`);
        logger_1.logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
        throw new Error('Cloudflare R2 storage not configured. Install @aws-sdk/client-s3');
    }
    async delete(path, bucket) {
        logger_1.logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
        throw new Error('Cloudflare R2 storage not configured');
    }
    async getSignedUrl(path, bucket, options) {
        logger_1.logger.warn('Cloudflare R2 storage requires @aws-sdk/client-s3 package');
        throw new Error('Cloudflare R2 storage not configured');
    }
    getPublicUrl(path, _bucket) {
        return `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/${path}`;
    }
}
exports.CloudflareR2StorageService = CloudflareR2StorageService;
class StorageServiceFactory {
    static instance;
    static getInstance() {
        if (!this.instance) {
            const provider = (process.env.STORAGE_PROVIDER || 'supabase');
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
            logger_1.logger.info(`StorageService initialized with provider: ${provider}`);
        }
        return this.instance;
    }
    static setInstance(instance) {
        this.instance = instance;
    }
}
exports.storageService = StorageServiceFactory.getInstance();
exports.default = exports.storageService;
//# sourceMappingURL=storageService.js.map