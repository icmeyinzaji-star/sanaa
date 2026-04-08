import { Router } from 'express';
import { getLyrics } from '../controllers/lyricsController';

const router = Router();

router.get('/get', getLyrics);

export default router;