import { Request, Response } from 'express';
import { lyricsService } from '../services/lyricsService';
import { z } from 'zod';
import { validate } from '../middleware/validate';

const getLyricsSchema = z.object({
  query: z.object({
    track: z.string().min(1, 'Track name is required'),
    artist: z.string().min(1, 'Artist name is required'),
    duration: z.number().optional(),
  }),
});

export const getLyrics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { track, artist, duration } = req.query as { track: string; artist: string; duration?: string };
    
    const durationNum = duration ? parseInt(duration, 10) : undefined;
    const lyrics = await lyricsService.getLyrics(track, artist, durationNum);

    if (!lyrics) {
      // Return 200 with success: false instead of 404 for cleaner error handling
      res.status(200).json({
        success: false,
        message: 'Lyrics not found for this track',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        lyrics,
        track,
        artist,
      },
    });
  } catch (error) {
    console.error('Error fetching lyrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch lyrics',
    });
  }
};