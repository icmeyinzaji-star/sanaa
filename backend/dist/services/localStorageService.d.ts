export interface StorageResult {
    id: string;
    url: string;
    path: string;
    size: number;
    mimeType: string;
}
export interface StorageOptions {
    folder?: string;
    contentType?: string;
}
export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
}
export interface IStorageService {
    upload(file: Express.Multer.File, options?: StorageOptions): Promise<StorageResult>;
    delete(filePath: string): Promise<void>;
    getPublicUrl(filePath: string): string;
    validateFile(file: Express.Multer.File): {
        valid: boolean;
        error?: string;
    };
}
declare class LocalStorageService implements IStorageService {
    private uploadsPath;
    constructor();
    private ensureDirectoryExists;
    validateFile(file: Express.Multer.File): {
        valid: boolean;
        error?: string;
    };
    upload(file: Express.Multer.File, options?: StorageOptions): Promise<StorageResult>;
    delete(filePath: string): Promise<void>;
    getPublicUrl(relativePath: string): string;
}
export declare const localStorageService: LocalStorageService;
export declare const storageService: IStorageService;
export default storageService;
//# sourceMappingURL=localStorageService.d.ts.map