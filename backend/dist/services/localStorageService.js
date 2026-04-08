"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageService = exports.localStorageService = void 0;
const uuid_1 = require("uuid");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const index_1 = require("../config/index");
const logger_1 = require("../utils/logger");
const ALLOWED_VIDEO_FORMATS = [
    'video/mp4',
    'video/webm',
    'video/quicktime',
];
const MAX_FILE_SIZE = 500 * 1024 * 1024;
class LocalStorageService {
    uploadsPath;
    constructor() {
        this.uploadsPath = path_1.default.resolve(process.cwd(), index_1.config.storage.local.uploadsDir);
        this.ensureDirectoryExists();
    }
    ensureDirectoryExists() {
        if (!fs_1.default.existsSync(this.uploadsPath)) {
            fs_1.default.mkdirSync(this.uploadsPath, { recursive: true });
            logger_1.logger.info('Created uploads directory:', this.uploadsPath);
        }
    }
    validateFile(file) {
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        const allowedExts = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
        if (!allowedExts.includes(ext)) {
            return { valid: false, error: `Invalid video format. Allowed: ${allowedExts.join(', ')}` };
        }
        if (file.size > MAX_FILE_SIZE) {
            return { valid: false, error: `File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB` };
        }
        return { valid: true };
    }
    async upload(file, options = {}) {
        const folder = options.folder || 'videos';
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        const fileName = `${(0, uuid_1.v4)()}${ext}`;
        const folderPath = path_1.default.join(this.uploadsPath, folder);
        if (!fs_1.default.existsSync(folderPath)) {
            fs_1.default.mkdirSync(folderPath, { recursive: true });
        }
        const destinationPath = path_1.default.join(folderPath, fileName);
        logger_1.logger.info('Uploading video to local storage:', {
            originalName: file.originalname,
            size: file.size,
            destination: destinationPath,
        });
        return new Promise((resolve, reject) => {
            const readStream = fs_1.default.createReadStream(file.path);
            const writeStream = fs_1.default.createWriteStream(destinationPath);
            let bytesWritten = 0;
            readStream.on('data', (chunk) => {
                bytesWritten += Buffer.isBuffer(chunk) ? chunk.length : Buffer.byteLength(chunk);
            });
            readStream.on('end', () => {
                const stats = fs_1.default.statSync(destinationPath);
                logger_1.logger.info('Video uploaded successfully:', {
                    path: destinationPath,
                    size: stats.size,
                });
                try {
                    if (fs_1.default.existsSync(file.path)) {
                        fs_1.default.unlinkSync(file.path);
                    }
                }
                catch (cleanupError) {
                    logger_1.logger.warn('Failed to cleanup temp file:', cleanupError);
                }
                resolve({
                    id: (0, uuid_1.v4)(),
                    url: this.getPublicUrl(path_1.default.join(folder, fileName)),
                    path: path_1.default.join(folder, fileName),
                    size: stats.size,
                    mimeType: file.mimetype,
                });
            });
            readStream.on('error', (error) => {
                logger_1.logger.error('Error reading uploaded file:', error);
                reject(new Error(`Failed to read uploaded file: ${error.message}`));
            });
            writeStream.on('error', (error) => {
                logger_1.logger.error('Error writing file to disk:', error);
                reject(new Error(`Failed to save file: ${error.message}`));
            });
            readStream.pipe(writeStream);
        });
    }
    async delete(filePath) {
        try {
            const fullPath = path_1.default.join(this.uploadsPath, filePath);
            if (fs_1.default.existsSync(fullPath)) {
                fs_1.default.unlinkSync(fullPath);
                logger_1.logger.info('File deleted from local storage:', fullPath);
            }
            else {
                logger_1.logger.warn('File not found for deletion:', fullPath);
            }
        }
        catch (error) {
            logger_1.logger.error('Error deleting file:', error);
            throw new Error(`Failed to delete file: ${error.message}`);
        }
    }
    getPublicUrl(relativePath) {
        const baseUrl = index_1.config.storage.local.publicUrl;
        return `${baseUrl}/uploads/${relativePath.replace(/\\/g, '/')}`;
    }
}
class StorageServiceFactory {
    static instance = null;
    static getInstance() {
        if (!this.instance) {
            const provider = index_1.config.storage.provider;
            switch (provider) {
                case 'local':
                    this.instance = new LocalStorageService();
                    logger_1.logger.info('Storage service initialized: LOCAL');
                    break;
                default:
                    this.instance = new LocalStorageService();
                    logger_1.logger.warn(`Unknown storage provider: ${provider}, defaulting to local`);
                    break;
            }
        }
        return this.instance;
    }
    static setInstance(instance) {
        this.instance = instance;
    }
}
exports.localStorageService = new LocalStorageService();
exports.storageService = StorageServiceFactory.getInstance();
exports.default = exports.storageService;
//# sourceMappingURL=localStorageService.js.map