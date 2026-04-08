import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { apiLimiter } from '../middleware/rateLimiter';
import {
  getAudioById,
  getAudioBySlug,
  streamAudio,
  trackAudioPlay,
  updateListenProgress,
  createAudio,
  updateAudio,
  deleteAudio,
  getAudioList,
  getFeaturedAudio,
  getNewReleases,
  getTrendingAudio,
  getAudioByCategory,
  getAudioByArtist,
  searchAudio,
  approveAudio,
  rejectAudio,
} from '../controllers/audioController';

const router = Router();

// Public routes
router.get('/', apiLimiter, getAudioList);
router.get('/featured', apiLimiter, getFeaturedAudio);
router.get('/new-releases', apiLimiter, getNewReleases);
router.get('/trending', apiLimiter, getTrendingAudio);
router.get('/search', apiLimiter, searchAudio);
router.get('/category/:categorySlug', apiLimiter, getAudioByCategory);
router.get('/artist/:artistId', apiLimiter, getAudioByArtist);
router.get('/slug/:slug', apiLimiter, getAudioBySlug);
router.get('/:id', apiLimiter, getAudioById);
router.get('/:id/stream', authenticate, streamAudio);
router.post('/:id/play', trackAudioPlay);
router.post('/:id/progress', updateListenProgress);

// Protected routes (require authentication)
router.use(authenticate);

router.post('/', apiLimiter, createAudio);
router.put('/:id', apiLimiter, updateAudio);
router.delete('/:id', apiLimiter, deleteAudio);

// Admin routes
router.post('/:id/approve', apiLimiter, approveAudio);
router.post('/:id/reject', apiLimiter, rejectAudio);

export default router;
