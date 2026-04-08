import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { apiLimiter } from '../middleware/rateLimiter';
import {
  trackStream,
  updateListenHistory,
  updateWatchHistory,
  getContinueListening,
  getContinueWatching,
  getListenHistory,
  getWatchHistory,
  getStreamAnalytics,
  getUserStreamingStats,
  clearListenHistory,
  clearWatchHistory,
} from '../controllers/streamingController';

const router = Router();

// Public routes (optional auth - no error if not logged in)
router.get('/continue-listening', apiLimiter, optionalAuth, getContinueListening);
router.get('/continue-watching', apiLimiter, optionalAuth, getContinueWatching);
router.get('/listen-history', apiLimiter, optionalAuth, getListenHistory);
router.get('/watch-history', apiLimiter, optionalAuth, getWatchHistory);

// Protected routes (require authentication)
router.post('/track', apiLimiter, authenticate, trackStream);
router.post('/listen-history', apiLimiter, authenticate, updateListenHistory);
router.post('/watch-history', apiLimiter, authenticate, updateWatchHistory);

// Analytics
router.get('/analytics/:content_type/:content_id', apiLimiter, authenticate, getStreamAnalytics);
router.get('/stats', apiLimiter, authenticate, getUserStreamingStats);

// Clear history
router.delete('/listen-history', apiLimiter, authenticate, clearListenHistory);
router.delete('/watch-history', apiLimiter, authenticate, clearWatchHistory);

export default router;