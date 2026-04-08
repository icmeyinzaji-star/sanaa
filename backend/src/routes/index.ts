import { Router } from 'express';
import authRoutes from './authRoutes';
import videoRoutes from './videoRoutes';
import videoUploadRoutes from './videoUploadRoutes';
import subscriptionRoutes from './subscriptionRoutes';
import categoryRoutes from './categoryRoutes';
import watchHistoryRoutes from './watchHistoryRoutes';
import artistRoutes from './artistRoutes';
import artistFollowRoutes from './artistFollowRoutes';
import audioRoutes from './audioRoutes';
import streamingRoutes from './streamingRoutes';
import monetizationRoutes from './monetizationRoutes';
import adminRoutes from './adminRoutes';
import recommendationRoutes from './recommendationRoutes';
import uploadRoutes from './uploadRoutes';
import lyricsRoutes from './lyricsRoutes';
import likesRoutes from './likesRoutes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Sanaa API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/videos', videoRoutes);
router.use('/video-upload', videoUploadRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/categories', categoryRoutes);
router.use('/watch-history', watchHistoryRoutes);
router.use('/artists', artistRoutes);
router.use('/artist-follow', artistFollowRoutes);
router.use('/audio', audioRoutes);
router.use('/streaming', streamingRoutes);
router.use('/monetization', monetizationRoutes);
router.use('/admin', adminRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/upload', uploadRoutes);
router.use('/lyrics', lyricsRoutes);
router.use('/likes', likesRoutes);

export default router;
