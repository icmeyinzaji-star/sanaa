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
export declare function extractAudioMetadata(filePath: string): Promise<AudioMetadata>;
export declare function formatDuration(seconds: number): string;
//# sourceMappingURL=audioUtils.d.ts.map