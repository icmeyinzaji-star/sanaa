"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const path_1 = __importDefault(require("path"));
const config_1 = require("./config");
const logger_1 = require("./utils/logger");
const errorHandler_1 = require("./middleware/errorHandler");
const rateLimiter_1 = require("./middleware/rateLimiter");
const database_1 = require("./config/database");
const routes_1 = __importDefault(require("./routes"));
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
const corsMiddleware = (req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:3001',
        'http://localhost:3000',
        'http://192.168.1.173:3000',
        'http://192.168.0.173:3000',
        'exp://192.168.1.173:8081',
        'exp://192.168.0.173:8081',
    ];
    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    else {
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
app.use(rateLimiter_1.generalLimiter);
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '5gb' }));
app.use((0, compression_1.default)());
app.get('/api/v1/image-proxy', async (req, res) => {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
        res.status(400).json({ error: 'URL parameter required' });
        return;
    }
    try {
        logger_1.logger.info(`Image proxy fetching: ${url}`);
        const urlParts = url.split('/storage/v1/object/public/');
        if (urlParts.length > 1) {
            const bucketName = urlParts[1].split('/')[0];
            logger_1.logger.info(`Checking bucket: ${bucketName}`);
            const { data: buckets } = await database_1.supabase.storage.listBuckets();
            const bucketExists = buckets?.some(b => b.name === bucketName);
            if (!bucketExists) {
                logger_1.logger.info(`Creating missing bucket: ${bucketName}`);
                await database_1.supabase.storage.createBucket(bucketName, { public: true });
            }
        }
        const response = await fetch(url);
        logger_1.logger.info(`Image proxy response status: ${response.status}`);
        if (!response.ok) {
            const errorText = await response.text();
            logger_1.logger.error(`Image proxy failed: ${response.status} - ${errorText}`);
            res.status(response.status).json({ error: `Failed to fetch image: ${errorText}` });
            return;
        }
        const buffer = await response.arrayBuffer();
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        const base64 = Buffer.from(buffer).toString('base64');
        const dataUrl = `data:${contentType};base64,${base64}`;
        logger_1.logger.info(`Image proxy success: ${contentType}, ${buffer.byteLength} bytes`);
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        res.send({ url: dataUrl });
    }
    catch (error) {
        logger_1.logger.error('Image proxy error:', error);
        res.status(500).json({ error: 'Failed to proxy image' });
    }
});
app.get('/api/v1/audio-proxy', async (req, res) => {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
        res.status(400).json({ error: 'Audio URL parameter required' });
        return;
    }
    try {
        logger_1.logger.info(`Audio proxy fetching: ${url}`);
        const response = await fetch(url, {
            headers: {
                'Accept-Ranges': 'bytes',
            },
        });
        logger_1.logger.info(`Audio proxy response status: ${response.status}`);
        if (!response.ok) {
            const errorText = await response.text();
            logger_1.logger.error(`Audio proxy failed: ${response.status} - ${errorText}`);
            res.status(response.status).json({ error: `Failed to fetch audio: ${errorText}` });
            return;
        }
        const contentType = response.headers.get('content-type') || 'audio/mpeg';
        const contentLength = response.headers.get('content-length');
        logger_1.logger.info(`Setting headers - Content-Type: ${contentType}, Content-Length: ${contentLength}`);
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
        const stream = response.body;
        if (stream) {
            const { Readable } = await Promise.resolve().then(() => __importStar(require('stream')));
            const readable = Readable.from(stream);
            readable.pipe(res);
        }
        else {
            const buffer = await response.arrayBuffer();
            res.send(Buffer.from(buffer));
        }
        logger_1.logger.info('Audio proxy streaming started');
    }
    catch (error) {
        logger_1.logger.error('Audio proxy error:', error);
        res.status(500).json({ error: 'Failed to proxy audio' });
    }
});
app.use((0, morgan_1.default)('combined', { stream: logger_1.stream }));
app.use((req, _res, next) => {
    logger_1.logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent'),
    });
    next();
});
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
app.use(`/api/${config_1.config.apiVersion}`, routes_1.default);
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
app.get('/', (_req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Sanaa Streaming Platform API',
        version: config_1.config.apiVersion,
        documentation: '/api/v1/health',
    });
});
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
const startServer = async () => {
    try {
        app.listen(config_1.config.port, () => {
            logger_1.logger.info(`🚀 Server running on port ${config_1.config.port}`);
            logger_1.logger.info(`📚 API version: ${config_1.config.apiVersion}`);
            logger_1.logger.info(`🌍 Environment: ${config_1.config.nodeEnv}`);
            logger_1.logger.info(`🔗 API URL: http://localhost:${config_1.config.port}/api/${config_1.config.apiVersion}`);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught Exception:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    logger_1.logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
process.on('SIGTERM', () => {
    logger_1.logger.info('SIGTERM received. Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    logger_1.logger.info('SIGINT received. Shutting down gracefully...');
    process.exit(0);
});
startServer();
exports.default = app;
//# sourceMappingURL=server.js.map