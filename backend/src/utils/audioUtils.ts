import * as mm from 'music-metadata';
import fs from 'fs';
import { logger } from '../utils/logger';

export interface AudioMetadata {
  duration: number;
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
  format: string;
  bitrate?: number;
  sampleRate?: number;
}

export async function extractAudioMetadata(filePath: string): Promise<AudioMetadata> {
  try {
    const metadata = await mm.parseFile(filePath);
    
    const result: AudioMetadata = {
      duration: Math.floor(metadata.format.duration || 0),
      format: metadata.format.container || metadata.format.codec || 'unknown',
    };

    if (metadata.common.title) result.title = metadata.common.title;
    if (metadata.common.artist) result.artist = metadata.common.artist;
    if (metadata.common.album) result.album = metadata.common.album;
    if (metadata.common.genre && metadata.common.genre.length > 0) {
      result.genre = metadata.common.genre[0];
    }
    if (metadata.format.bitrate) {
      result.bitrate = Math.floor(metadata.format.bitrate / 1000);
    }
    if (metadata.format.sampleRate) {
      result.sampleRate = metadata.format.sampleRate;
    }

    logger.info('Audio metadata extracted:', {
      duration: result.duration,
      format: result.format,
      title: result.title,
    });

    return result;
  } catch (error) {
    logger.error('Error extracting audio metadata:', error);
    return {
      duration: 0,
      format: 'unknown',
    };
  }
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}