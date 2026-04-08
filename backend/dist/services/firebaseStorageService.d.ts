export interface FirebaseUploadResult {
    id: string;
    url: string;
    path: string;
    bucket: string;
    size: number;
    mimeType: string;
}
export interface FirebaseUploadOptions {
    folder?: string;
    contentType?: string;
    customMetadata?: Record<string, string>;
}
export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}
type ProgressCallback = (progress: UploadProgress) => void;
declare class FirebaseStorageService {
    private get bucket();
    validateFile(file: Express.Multer.File): {
        valid: boolean;
        error?: string;
    };
    uploadVideo(file: Express.Multer.File, options?: FirebaseUploadOptions, onProgress?: ProgressCallback): Promise<FirebaseUploadResult>;
    deleteVideo(filePath: string): Promise<void>;
    getSignedUrl(filePath: string, expiresInSeconds?: number): Promise<string>;
    getPublicUrl(filePath: string): Promise<string>;
}
export declare const firebaseStorageService: FirebaseStorageService;
export default firebaseStorageService;
//# sourceMappingURL=firebaseStorageService.d.ts.map