import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { likeContent, unlikeContent, checkLikeStatus, getUserLikes } from '../controllers/likesController';

const router = Router();

// All like routes require authentication
router.use(authenticate);

// Like a content
router.post('/', likeContent);

// Unlike a content
router.delete('/:contentId', unlikeContent);

// Check if user liked a content
router.get('/:contentId/check', checkLikeStatus);

// Get user's liked content
router.get('/', getUserLikes);

export default router;