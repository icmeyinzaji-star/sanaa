import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { followArtist, unfollowArtist, getFollowedArtists, checkFollowStatus } from '../controllers/artistFollowController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Follow an artist
router.post('/:artistId/follow', followArtist);

// Unfollow an artist
router.delete('/:artistId/follow', unfollowArtist);

// Get followed artists
router.get('/followed', getFollowedArtists);

// Check follow status for an artist
router.get('/:artistId/follow/check', checkFollowStatus);

export default router;