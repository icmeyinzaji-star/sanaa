"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.firebaseStorageService = void 0;
const firebase_1 = require("../config/firebase");
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const logger_1 = require("../utils/logger");
const MAX_FILE_SIZE = 1 * 1024 * 1024 * 1024;
class FirebaseStorageService {
    get bucket() {
        return (0, firebase_1.getFirebaseBucket)();
    }
    validateFile(file) {
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        const allowedExts = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v', '.flv', '.wmv', '.3gp', '.ogv'];
        if (!allowedExts.includes(ext)) {
            return { valid: false, error: `Invalid video format. Allowed: ${allowedExts.join(', ')}` };
        }
        if (file.size > MAX_FILE_SIZE) {
            return { valid: false, error: `File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024 * 1024)}GB` };
        }
        return { valid: true };
    }
    async uploadVideo(file, options = {}, onProgress) {
        const folder = options.folder || 'videos';
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        const fileName = `${folder}/${(0, uuid_1.v4)()}${ext}`;
        logger_1.logger.info('Uploading video to Firebase Storage:', {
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
            uploadStream.on('error', (error) => {
                logger_1.logger.error('Firebase upload stream error:', error);
                reject(new Error(`Failed to upload video: ${error.message}`));
            });
            uploadStream.on('progress', (progress) => {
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
                    await blob.makePublic();
                    const publicUrl = `https://storage.googleapis.com/${this.bucket.name}/${fileName}`;
                    logger_1.logger.info('Video uploaded successfully to Firebase:', publicUrl);
                    resolve({
                        id: (0, uuid_1.v4)(),
                        url: publicUrl,
                        path: fileName,
                        bucket: this.bucket.name,
                        size: file.size,
                        mimeType: file.mimetype,
                    });
                }
                catch (error) {
                    logger_1.logger.error('Error finalizing Firebase upload:', error);
                    reject(new Error('Failed to finalize video upload'));
                }
            });
            const fileStream = fs_1.default.createReadStream(file.path);
            fileStream.pipe(uploadStream);
            fileStream.on('error', (error) => {
                logger_1.logger.error('Error reading file for Firebase upload:', error);
                uploadStream.destroy();
                reject(new Error(`Failed to read file: ${error.message}`));
            });
        });
    }
    async deleteVideo(filePath) {
        try {
            const file = this.bucket.file(filePath);
            await file.delete();
            logger_1.logger.info('Video deleted from Firebase:', filePath);
        }
        catch (error) {
            logger_1.logger.error('Error deleting video from Firebase:', error);
            throw new Error(`Failed to delete video: ${error.message}`);
        }
    }
    async getSignedUrl(filePath, expiresInSeconds = 3600) {
        try {
            const file = this.bucket.file(filePath);
            const [url] = await file.getSignedUrl({
                action: 'read',
                expires: Date.now() + expiresInSeconds * 1000,
            });
            return url;
        }
        catch (error) {
            logger_1.logger.error('Error generating signed URL:', error);
            throw new Error(`Failed to generate signed URL: ${error.message}`);
        }
    }
    async getPublicUrl(filePath) {
        return `https://storage.googleapis.com/${this.bucket.name}/${filePath}`;
    }
}
exports.firebaseStorageService = new FirebaseStorageService();
exports.default = exports.firebaseStorageService;
//# sourceMappingURL=firebaseStorageService.js.map