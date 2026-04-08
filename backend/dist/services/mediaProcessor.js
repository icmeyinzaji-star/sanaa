"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mediaProcessor = void 0;
const logger_1 = require("../utils/logger");
const RESOLUTION_MAP = {
    '240p': { width: 426, height: 240 },
    '360p': { width: 640, height: 360 },
    '480p': { width: 854, height: 480 },
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '4k': { width: 3840, height: 2160 },
};
class MediaProcessorService {
    static instance;
    constructor() { }
    static getInstance() {
        if (!MediaProcessorService.instance) {
            MediaProcessorService.instance = new MediaProcessorService();
        }
        return MediaProcessorService.instance;
    }
    async generateThumbnail(inputBuffer, options = {}) {
        const { width = 320, height = 180, quality = 75 } = options;
        logger_1.logger.info('Generating thumbnail', { width, height, quality });
        try {
            const sharp = require('sharp');
            return await sharp(inputBuffer)
                .resize(width, height, { fit: 'cover' })
                .jpeg({ quality })
                .toBuffer();
        }
        catch (err) {
            logger_1.logger.warn('Sharp not available, returning original image:', err);
            return inputBuffer;
        }
    }
    async extractAudioFromVideo(inputBuffer) {
        logger_1.logger.info('Extracting audio from video');
        return inputBuffer;
    }
    async compressAudio(inputBuffer, options = {}) {
        const { bitrate = 128, sampleRate = 44100, channels = 2, format = 'mp3' } = options;
        logger_1.logger.info('Compressing audio', { bitrate, sampleRate, channels, format });
        try {
            const ffmpeg = require('fluent-ffmpeg');
            return new Promise((resolve, reject) => {
                const chunks = [];
                ffmpeg(inputBuffer)
                    .audioChannels(channels)
                    .audioSampleRate(sampleRate)
                    .audioBitrate(bitrate)
                    .format(format)
                    .on('data', (chunk) => chunks.push(chunk))
                    .on('end', () => resolve(Buffer.concat(chunks)))
                    .on('error', (err) => reject(err))
                    .run();
            });
        }
        catch (err) {
            logger_1.logger.warn('FFmpeg not available, returning original audio:', err);
            return inputBuffer;
        }
    }
    async convertVideo(inputBuffer, options = {}) {
        const { resolution = '720p', bitrate = 2000, codec = 'h264', audioOnly = false } = options;
        logger_1.logger.info('Converting video', { resolution, bitrate, codec, audioOnly });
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
    async getMediaInfo(buffer) {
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
        }
        catch {
            return {
                format,
                size,
            };
        }
    }
    async generateWaveform(buffer, samples = 100) {
        logger_1.logger.info('Generating waveform', { samples });
        const chunkSize = Math.floor(buffer.length / samples);
        const waveform = [];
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
exports.mediaProcessor = MediaProcessorService.getInstance();
exports.default = exports.mediaProcessor;
//# sourceMappingURL=mediaProcessor.js.map