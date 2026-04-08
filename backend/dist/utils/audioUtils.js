"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractAudioMetadata = extractAudioMetadata;
exports.formatDuration = formatDuration;
const mm = __importStar(require("music-metadata"));
const logger_1 = require("../utils/logger");
async function extractAudioMetadata(filePath) {
    try {
        const metadata = await mm.parseFile(filePath);
        const result = {
            duration: Math.floor(metadata.format.duration || 0),
            format: metadata.format.container || metadata.format.codec || 'unknown',
        };
        if (metadata.common.title)
            result.title = metadata.common.title;
        if (metadata.common.artist)
            result.artist = metadata.common.artist;
        if (metadata.common.album)
            result.album = metadata.common.album;
        if (metadata.common.genre && metadata.common.genre.length > 0) {
            result.genre = metadata.common.genre[0];
        }
        if (metadata.format.bitrate) {
            result.bitrate = Math.floor(metadata.format.bitrate / 1000);
        }
        if (metadata.format.sampleRate) {
            result.sampleRate = metadata.format.sampleRate;
        }
        logger_1.logger.info('Audio metadata extracted:', {
            duration: result.duration,
            format: result.format,
            title: result.title,
        });
        return result;
    }
    catch (error) {
        logger_1.logger.error('Error extracting audio metadata:', error);
        return {
            duration: 0,
            format: 'unknown',
        };
    }
}
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}
//# sourceMappingURL=audioUtils.js.map