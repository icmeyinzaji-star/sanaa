"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadAudioFields = exports.uploadImage = exports.uploadAudio = exports.uploadToSupabaseStorage = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const uploadsDir = path_1.default.join(__dirname, '../../../uploads');
const audioDir = path_1.default.join(uploadsDir, 'audio');
const imageDir = path_1.default.join(uploadsDir, 'images');
if (!fs_1.default.existsSync(uploadsDir)) {
    fs_1.default.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs_1.default.existsSync(audioDir)) {
    fs_1.default.mkdirSync(audioDir, { recursive: true });
}
if (!fs_1.default.existsSync(imageDir)) {
    fs_1.default.mkdirSync(imageDir, { recursive: true });
}
const memoryStorage = multer_1.default.memoryStorage();
const uploadToSupabaseStorage = async (bucket, file, folder) => {
    const uniqueId = (0, uuid_1.v4)();
    const ext = path_1.default.extname(file.originalname);
    const fileName = `${folder}/${uniqueId}${ext}`;
    const supabaseUrl = process.env.SUPABASE_URL || 'https://aprzchtnhihdbuwwaazg.supabase.co';
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    logger_1.logger.info(`Uploading to Supabase Storage: bucket=${bucket}, fileName=${fileName}, size=${file.buffer?.length}, mimetype=${file.mimetype}`);
    try {
        logger_1.logger.info(`Checking bucket: ${bucket}`);
        const { data: buckets, error: bucketError } = await database_1.supabase.storage.listBuckets();
        if (bucketError) {
            logger_1.logger.error(`Error listing buckets: ${bucketError.message}`);
        }
        const bucketExists = buckets?.some(b => b.name === bucket);
        if (!bucketExists) {
            logger_1.logger.info(`Creating bucket: ${bucket}`);
            const { error: createError } = await database_1.supabase.storage.createBucket(bucket, {
                public: true,
            });
            if (createError) {
                logger_1.logger.error(`Failed to create bucket: ${createError.message}`);
            }
        }
        const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;
        logger_1.logger.info(`Uploading via REST API: ${uploadUrl}`);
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
            logger_1.logger.error(`Upload failed: ${response.status} - ${errorText}`);
            throw new Error(`Upload failed: ${response.status} - ${errorText}`);
        }
        const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
        logger_1.logger.info(`Upload successful: ${publicUrl}`);
        return publicUrl;
    }
    catch (error) {
        logger_1.logger.error(`Storage error: ${error.message}`, error);
        throw error;
    }
};
exports.uploadToSupabaseStorage = uploadToSupabaseStorage;
const audioStorage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, audioDir);
    },
    filename: (_req, file, cb) => {
        const uniqueId = (0, uuid_1.v4)();
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${uniqueId}${ext}`);
    },
});
const imageStorage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, imageDir);
    },
    filename: (_req, file, cb) => {
        const uniqueId = (0, uuid_1.v4)();
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${uniqueId}${ext}`);
    },
});
const audioFilter = (_req, file, cb) => {
    const allowedAudioExts = /\.mp3|\.wav|\.ogg|\.m4a|\.aac|\.flac/;
    const ext = path_1.default.extname(file.originalname).toLowerCase();
    if (allowedAudioExts.test(ext)) {
        cb(null, true);
    }
    else {
        cb(new Error('Invalid audio format. Allowed: mp3, wav, ogg, m4a, aac, flac'), false);
    }
};
const imageFilter = (_req, file, cb) => {
    const allowedImageExts = /\.(jpg|jpeg|png|gif|webp)/;
    const ext = path_1.default.extname(file.originalname).toLowerCase();
    if (allowedImageExts.test(ext)) {
        cb(null, true);
    }
    else {
        cb(new Error('Invalid image format. Allowed: jpg, jpeg, png, gif, webp'), false);
    }
};
exports.uploadAudio = (0, multer_1.default)({
    storage: audioStorage,
    fileFilter: audioFilter,
    limits: {
        fileSize: 50 * 1024 * 1024,
    },
});
exports.uploadImage = (0, multer_1.default)({
    storage: imageStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});
exports.uploadAudioFields = (0, multer_1.default)({
    storage: memoryStorage,
    limits: {
        fileSize: 100 * 1024 * 1024,
    },
}).fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverArt', maxCount: 1 },
]);
//# sourceMappingURL=upload.js.map