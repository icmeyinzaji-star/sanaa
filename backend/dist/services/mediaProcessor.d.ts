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
declare class MediaProcessorService {
    private static instance;
    private constructor();
    static getInstance(): MediaProcessorService;
    generateThumbnail(inputBuffer: Buffer, options?: ThumbnailOptions): Promise<Buffer>;
    extractAudioFromVideo(inputBuffer: Buffer): Promise<Buffer>;
    compressAudio(inputBuffer: Buffer, options?: AudioProcessingOptions): Promise<Buffer>;
    convertVideo(inputBuffer: Buffer, options?: VideoProcessingOptions): Promise<{
        files: Buffer[];
        manifest?: any;
    }>;
    getMediaInfo(buffer: Buffer): Promise<{
        duration?: number;
        format: string;
        size: number;
        bitrate?: number;
    }>;
    generateWaveform(buffer: Buffer, samples?: number): Promise<number[]>;
}
export declare const mediaProcessor: MediaProcessorService;
export default mediaProcessor;
//# sourceMappingURL=mediaProcessor.d.ts.map