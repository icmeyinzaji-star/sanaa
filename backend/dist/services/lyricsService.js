"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.lyricsService = exports.LyricsService = void 0;
const axios_1 = __importDefault(require("axios"));
const logger_1 = require("../utils/logger");
const LRCLIB_API = 'https://lrclib.net/api';
class LyricsService {
    async getLyrics(trackName, artistName, duration) {
        try {
            logger_1.logger.info(`Fetching lyrics for: ${trackName} by ${artistName}`);
            const response = await axios_1.default.get(`${LRCLIB_API}/get`, {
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
                }
                else if (plainLyrics) {
                    return this.parsePlainLyrics(plainLyrics);
                }
            }
            logger_1.logger.warn(`No lyrics found for: ${trackName}`);
            return null;
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                if (error.response?.status === 404) {
                    logger_1.logger.info(`No lyrics found on LRCLIB for: ${trackName}`);
                }
                else {
                    logger_1.logger.error(`LRCLIB API error: ${error.message}`);
                }
            }
            return null;
        }
    }
    parseLRC(lrcText) {
        const lines = lrcText.split('\n');
        const parsed = [];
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
    parsePlainLyrics(plainText) {
        const lines = plainText.split('\n').filter(line => line.trim());
        return lines.map((text, index) => ({
            time: index * 30,
            text: text.trim(),
            isActive: false,
        }));
    }
    getActiveLyricIndex(lyrics, position) {
        for (let i = lyrics.length - 1; i >= 0; i--) {
            if (position >= lyrics[i].time) {
                return i;
            }
        }
        return 0;
    }
}
exports.LyricsService = LyricsService;
exports.lyricsService = new LyricsService();
//# sourceMappingURL=lyricsService.js.map