interface ParsedLyric {
    time: number;
    text: string;
    isActive: boolean;
}
export declare class LyricsService {
    getLyrics(trackName: string, artistName: string, duration?: number): Promise<ParsedLyric[] | null>;
    parseLRC(lrcText: string): ParsedLyric[];
    parsePlainLyrics(plainText: string): ParsedLyric[];
    getActiveLyricIndex(lyrics: ParsedLyric[], position: number): number;
}
export declare const lyricsService: LyricsService;
export {};
//# sourceMappingURL=lyricsService.d.ts.map