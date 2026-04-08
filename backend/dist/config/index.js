"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
exports.config = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    apiVersion: process.env.API_VERSION || 'v1',
    supabase: {
        url: process.env.SUPABASE_URL || '',
        anonKey: process.env.SUPABASE_ANON_KEY || '',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    },
    firebase: {
        projectId: process.env.FIREBASE_PROJECT_ID || '',
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
        privateKey: process.env.FIREBASE_PRIVATE_KEY || '',
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
    },
    storage: {
        provider: process.env.STORAGE_PROVIDER || 'local',
        local: {
            uploadsDir: process.env.UPLOADS_DIR || 'uploads',
            publicUrl: process.env.PUBLIC_URL || 'http://localhost:3000',
        },
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    },
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        password: process.env.REDIS_PASSWORD || undefined,
    },
    videoStorage: {
        provider: process.env.VIDEO_STORAGE_PROVIDER || 'local',
        aws: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
            region: process.env.AWS_REGION || 'af-south-1',
            bucket: process.env.AWS_S3_BUCKET || 'sanaa-videos',
        },
    },
    cdnUrl: process.env.CDN_URL || 'https://cdn.sanaa.com',
    smtp: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
    },
    stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || '',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    video: {
        chunkSize: parseInt(process.env.VIDEO_CHUNK_SIZE || '1048576', 10),
        maxSize: parseInt(process.env.MAX_VIDEO_SIZE || '5368709120', 10),
        allowedFormats: (process.env.ALLOWED_VIDEO_FORMATS || 'mp4,webm,mov').split(','),
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        filePath: process.env.LOG_FILE_PATH || 'logs/app.log',
    },
    cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
    },
    features: {
        enableOfflineDownload: process.env.ENABLE_OFFLINE_DOWNLOAD === 'true',
        enableMultiDevice: process.env.ENABLE_MULTI_DEVICE === 'true',
        enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',
    },
};
exports.default = exports.config;
//# sourceMappingURL=index.js.map