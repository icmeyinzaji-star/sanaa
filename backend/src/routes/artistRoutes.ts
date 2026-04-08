import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { apiLimiter } from '../middleware/rateLimiter';
import {
  getArtistById,
  getMyArtistProfile,
  createArtistProfile,
  updateArtistProfile,
  getArtistDashboardStats,
  getArtists,
  getFeaturedArtists,
  searchArtists,
  getArtistEarnings,
} from '../controllers/artistController';
import { artistService } from '../services/artistService';
import { asyncHandler } from '../middleware/errorHandler';
import { Response } from 'express';

const router = Router();

// Public routes
router.get('/', apiLimiter, getArtists);
router.get('/featured', apiLimiter, getFeaturedArtists);
router.get('/search', apiLimiter, searchArtists);
router.get('/:id', apiLimiter, getArtistById);

// Protected routes (require authentication)
router.use(authenticate);

router.get('/me/profile', apiLimiter, getMyArtistProfile);
router.post('/', apiLimiter, createArtistProfile);
router.put('/:id', apiLimiter, updateArtistProfile);
router.get('/:id/dashboard', apiLimiter, getArtistDashboardStats);
router.get('/:id/earnings', apiLimiter, getArtistEarnings);
router.get('/:id/tracks', apiLimiter, asyncHandler(async (req: any, res: Response) => {
  const { id } = req.params;
  const tracks = await artistService.getArtistTracks(id);
  res.json({
    success: true,
    data: tracks,
    message: 'Artist tracks retrieved successfully',
  });
}));

export default router;
