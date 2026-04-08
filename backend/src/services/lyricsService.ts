import axios from 'axios';
import { logger } from '../utils/logger';

const LRCLIB_API = 'https://lrclib.net/api';

interface LyricsResult {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string;
  syncedLyrics: string | null;
}

interface ParsedLyric {
  time: number;
  text: string;
  isActive: boolean;
}

export class LyricsService {
  async getLyrics(trackName: string, artistName: string, duration?: number): Promise<ParsedLyric[] | null> {
    try {
      logger.info(`Fetching lyrics for: ${trackName} by ${artistName}`);

      const response = await axios.get<LyricsResult>(`${LRCLIB_API}/get`, {
        params: {
          track_name: trackName,
          artist_name: artistName,
          duration: duration ? Math.floor(duration) : undefined,
        },
        timeout: 10000,
      });

      if (response.data) {
        const { syncedLyrics, plainLyrics } = response.data;

        if (syncedLyrics) {
          return this.parseLRC(syncedLyrics);
        } else if (plainLyrics) {
          return this.parsePlainLyrics(plainLyrics);
        }
      }

      logger.warn(`No lyrics found for: ${trackName}`);
      return null;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          logger.info(`No lyrics found on LRCLIB for: ${trackName}`);
        } else {
          logger.error(`LRCLIB API error: ${error.message}`);
        }
      }
      return null;
    }
  }

  parseLRC(lrcText: string): ParsedLyric[] {
    const lines = lrcText.split('\n');
    const parsed: ParsedLyric[] = [];

    const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;

    lines.forEach(line => {
      const match = line.match(timeRegex);
      if (match) {
        const minutes = parseInt(match[1], 10);
        const seconds = parseInt(match[2], 10);
        const milliseconds = parseInt(match[3].padEnd(3, '0'), 10);
        const time = minutes * 60 + seconds + milliseconds / 1000;
        const text = line.replace(timeRegex, '').trim();

        if (text) {
          parsed.push({ time, text, isActive: false });
        }
      }
    });

    return parsed;
  }

  parsePlainLyrics(plainText: string): ParsedLyric[] {
    const lines = plainText.split('\n').filter(line => line.trim());
    return lines.map((text, index) => ({
      time: index * 30,
      text: text.trim(),
      isActive: false,
    }));
  }

  getActiveLyricIndex(lyrics: ParsedLyric[], position: number): number {
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (position >= lyrics[i].time) {
        return i;
      }
    }
    return 0;
  }
}

export const lyricsService = new LyricsService();