"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authRoutes_1 = __importDefault(require("./authRoutes"));
const videoRoutes_1 = __importDefault(require("./videoRoutes"));
const videoUploadRoutes_1 = __importDefault(require("./videoUploadRoutes"));
const subscriptionRoutes_1 = __importDefault(require("./subscriptionRoutes"));
const categoryRoutes_1 = __importDefault(require("./categoryRoutes"));
const watchHistoryRoutes_1 = __importDefault(require("./watchHistoryRoutes"));
const artistRoutes_1 = __importDefault(require("./artistRoutes"));
const audioRoutes_1 = __importDefault(require("./audioRoutes"));
const streamingRoutes_1 = __importDefault(require("./streamingRoutes"));
const monetizationRoutes_1 = __importDefault(require("./monetizationRoutes"));
const adminRoutes_1 = __importDefault(require("./adminRoutes"));
const recommendationRoutes_1 = __importDefault(require("./recommendationRoutes"));
const uploadRoutes_1 = __importDefault(require("./uploadRoutes"));
const lyricsRoutes_1 = __importDefault(require("./lyricsRoutes"));
const router = (0, express_1.Router)();
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Sanaa API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});
router.use('/auth', authRoutes_1.default);
router.use('/videos', videoRoutes_1.default);
router.use('/video-upload', videoUploadRoutes_1.default);
router.use('/subscriptions', subscriptionRoutes_1.default);
router.use('/categories', categoryRoutes_1.default);
router.use('/watch-history', watchHistoryRoutes_1.default);
router.use('/artists', artistRoutes_1.default);
router.use('/audio', audioRoutes_1.default);
router.use('/streaming', streamingRoutes_1.default);
router.use('/monetization', monetizationRoutes_1.default);
router.use('/admin', adminRoutes_1.default);
router.use('/recommendations', recommendationRoutes_1.default);
router.use('/upload', uploadRoutes_1.default);
router.use('/lyrics', lyricsRoutes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map