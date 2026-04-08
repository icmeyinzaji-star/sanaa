"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLyrics = void 0;
const lyricsService_1 = require("../services/lyricsService");
const zod_1 = require("zod");
const getLyricsSchema = zod_1.z.object({
    query: zod_1.z.object({
        track: zod_1.z.string().min(1, 'Track name is required'),
        artist: zod_1.z.string().min(1, 'Artist name is required'),
        duration: zod_1.z.number().optional(),
    }),
});
const getLyrics = async (req, res) => {
    try {
        const { track, artist, duration } = req.query;
        const durationNum = duration ? parseInt(duration, 10) : undefined;
        const lyrics = await lyricsService_1.lyricsService.getLyrics(track, artist, durationNum);
        if (!lyrics) {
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
    }
    catch (error) {
        console.error('Error fetching lyrics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch lyrics',
        });
    }
};
exports.getLyrics = getLyrics;
//# sourceMappingURL=lyricsController.js.map