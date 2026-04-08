import { logger } from '../utils/logger';

export interface ThumbnailOptions {
  width?: number;
  height?: number;
  time?: number;
  quality?: number;
}

export interface AudioProcessingOptions {
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  format?: 'mp3' | 'aac' | 'ogg' | 'flac';
}

export interface VideoProcessingOptions {
  resolution?: '240p' | '360p' | '480p' | '720p' | '1080p' | '4k';
  bitrate?: number;
  codec?: 'h264' | 'h265' | 'vp9';
  audioOnly?: boolean;
}

const RESOLUTION_MAP: Record<string, { width: number; height: number }> = {
  '240p': { width: 426, height: 240 },
  '360p': { width: 640, height: 360 },
  '480p': { width: 854, height: 480 },
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
  '4k': { width: 3840, height: 2160 },
};

class MediaProcessorService {
  private static instance: MediaProcessorService;

  private constructor() {}

  static getInstance(): MediaProcessorService {
    if (!MediaProcessorService.instance) {
      MediaProcessorService.instance = new MediaProcessorService();
    }
    return MediaProcessorService.instance;
  }

  async generateThumbnail(
    inputBuffer: Buffer,
    options: ThumbnailOptions = {}
  ): Promise<Buffer> {
    const { width = 320, height = 180, quality = 75 } = options;

    logger.info('Generating thumbnail', { width, height, quality });

    try {
      const sharp = require('sharp');
      return await sharp(inputBuffer)
        .resize(width, height, { fit: 'cover' })
        .jpeg({ quality })
        .toBuffer();
    } catch (err) {
      logger.warn('Sharp not available, returning original image:', err);
      return inputBuffer;
    }
  }

  async extractAudioFromVideo(inputBuffer: Buffer): Promise<Buffer> {
    logger.info('Extracting audio from video');
    return inputBuffer;
  }

  async compressAudio(
    inputBuffer: Buffer,
    options: AudioProcessingOptions = {}
  ): Promise<Buffer> {
    const { bitrate = 128, sampleRate = 44100, channels = 2, format = 'mp3' } = options;

    logger.info('Compressing audio', { bitrate, sampleRate, channels, format });

    try {
      const ffmpeg = require('fluent-ffmpeg');
      
      return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        
        ffmpeg(inputBuffer)
          .audioChannels(channels)
          .audioSampleRate(sampleRate)
          .audioBitrate(bitrate)
          .format(format)
          .on('data', (chunk: Buffer) => chunks.push(chunk))
          .on('end', () => resolve(Buffer.concat(chunks)))
          .on('error', (err: Error) => reject(err))
          .run();
      });
    } catch (err) {
      logger.warn('FFmpeg not available, returning original audio:', err);
      return inputBuffer;
    }
  }

  async convertVideo(
    inputBuffer: Buffer,
    options: VideoProcessingOptions = {}
  ): Promise<{ files: Buffer[]; manifest?: any }> {
    const { 
      resolution = '720p', 
      bitrate = 2000, 
      codec = 'h264',
      audioOnly = false 
    } = options;

    logger.info('Converting video', { resolution, bitrate, codec, audioOnly });

    if (audioOnly) {
      return {
        files: [await this.extractAudioFromVideo(inputBuffer)],
      };
    }

    return {
      files: [inputBuffer],
      manifest: {
        version: '1.0',
        resolutions: Object.keys(RESOLUTION_MAP),
        default: resolution,
      },
    };
  }

  async getMediaInfo(buffer: Buffer): Promise<{
    duration?: number;
    format: string;
    size: number;
    bitrate?: number;
  }> {
    const size = buffer.length;
    const format = 'mp3';

    try {
      const musicMetadata = require('music-metadata');
      const metadata = await musicMetadata.parseBuffer(buffer);
      
      return {
        duration: metadata.format.duration,
        format: metadata.format.container || format,
        size,
        bitrate: metadata.format.bitrate,
      };
    } catch {
      return {
        format,
        size,
      };
    }
  }

  async generateWaveform(buffer: Buffer, samples: number = 100): Promise<number[]> {
    logger.info('Generating waveform', { samples });

    const chunkSize = Math.floor(buffer.length / samples);
    const waveform: number[] = [];

    for (let i = 0; i < samples; i++) {
      const start = i * chunkSize;
      const chunk = buffer.slice(start, start + chunkSize);
      
      let sum = 0;
      for (let j = 0; j < chunk.length; j += 2) {
        if (j + 1 < chunk.length) {
          const sample = chunk.readInt16LE(j);
          sum += sample * sample;
        }
      }
      
      waveform.push(Math.sqrt(sum / chunk.length));
    }

    const max = Math.max(...waveform);
    return waveform.map(v => v / max);
  }
}

export const mediaProcessor = MediaProcessorService.getInstance();
export default mediaProcessor;