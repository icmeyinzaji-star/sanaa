export declare const config: {
    readonly nodeEnv: string;
    readonly port: number;
    readonly apiVersion: string;
    readonly supabase: {
        readonly url: string;
        readonly anonKey: string;
        readonly serviceRoleKey: string;
    };
    readonly firebase: {
        readonly projectId: string;
        readonly clientEmail: string;
        readonly privateKey: string;
        readonly storageBucket: string;
    };
    readonly storage: {
        readonly provider: string;
        readonly local: {
            readonly uploadsDir: string;
            readonly publicUrl: string;
        };
    };
    readonly jwt: {
        readonly secret: string;
        readonly expiresIn: string;
        readonly refreshSecret: string;
        readonly refreshExpiresIn: string;
    };
    readonly redis: {
        readonly url: string;
        readonly password: string | undefined;
    };
    readonly videoStorage: {
        readonly provider: string;
        readonly aws: {
            readonly accessKeyId: string;
            readonly secretAccessKey: string;
            readonly region: string;
            readonly bucket: string;
        };
    };
    readonly cdnUrl: string;
    readonly smtp: {
        readonly host: string;
        readonly port: number;
        readonly user: string;
        readonly pass: string;
    };
    readonly stripe: {
        readonly secretKey: string;
        readonly webhookSecret: string;
    };
    readonly rateLimit: {
        readonly windowMs: number;
        readonly maxRequests: number;
    };
    readonly video: {
        readonly chunkSize: number;
        readonly maxSize: number;
        readonly allowedFormats: string[];
    };
    readonly logging: {
        readonly level: string;
        readonly filePath: string;
    };
    readonly cors: {
        readonly origin: string[];
    };
    readonly features: {
        readonly enableOfflineDownload: boolean;
        readonly enableMultiDevice: boolean;
        readonly enableAnalytics: boolean;
    };
};
export default config;
//# sourceMappingURL=index.d.ts.map