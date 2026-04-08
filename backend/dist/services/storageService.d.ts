export interface MediaFile {
    id: string;
    url: string;
    size: number;
    mimeType: string;
    bucket: string;
    path: string;
}
export interface SignedUrlOptions {
    expiresIn?: number;
    download?: boolean;
}
export interface UploadOptions {
    bucket: string;
    folder: string;
    contentType: string;
    maxSize?: number;
}
export interface MediaProcessor {
    compress(): Promise<Buffer>;
    generateThumbnail(): Promise<Buffer>;
}
export declare enum StorageProvider {
    SUPABASE = "supabase",
    AWS_S3 = "aws_s3",
    CLOUDFLARE_R2 = "cloudflare_r2"
}
declare abstract class BaseStorageService {
    protected provider: StorageProvider;
    constructor(provider: StorageProvider);
    abstract upload(file: Buffer, options: UploadOptions): Promise<MediaFile>;
    abstract delete(path: string, bucket: string): Promise<void>;
    abstract getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string>;
    abstract getPublicUrl(path: string, bucket: string): string;
    protected generateFileName(folder: string, originalName: string): string;
}
declare class SupabaseStorageService extends BaseStorageService {
    constructor();
    upload(file: Buffer, options: UploadOptions): Promise<MediaFile>;
    delete(path: string, bucket: string): Promise<void>;
    getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string>;
    getPublicUrl(path: string, bucket: string): string;
}
declare class AwsS3StorageService extends BaseStorageService {
    private s3Client;
    constructor();
    upload(file: Buffer, options: UploadOptions): Promise<MediaFile>;
    delete(path: string, bucket: string): Promise<void>;
    getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string>;
    getPublicUrl(path: string, bucket: string): string;
}
declare class CloudflareR2StorageService extends BaseStorageService {
    private r2Client;
    constructor();
    upload(file: Buffer, options: UploadOptions): Promise<MediaFile>;
    delete(path: string, bucket: string): Promise<void>;
    getSignedUrl(path: string, bucket: string, options?: SignedUrlOptions): Promise<string>;
    getPublicUrl(path: string, _bucket: string): string;
}
export declare const storageService: BaseStorageService;
export { BaseStorageService, SupabaseStorageService, AwsS3StorageService, CloudflareR2StorageService };
export default storageService;
//# sourceMappingURL=storageService.d.ts.map