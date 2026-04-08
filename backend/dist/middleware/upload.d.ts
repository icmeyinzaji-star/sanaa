import multer from 'multer';
export declare const uploadToSupabaseStorage: (bucket: string, file: Express.Multer.File, folder: string) => Promise<string>;
export declare const uploadAudio: multer.Multer;
export declare const uploadImage: multer.Multer;
export declare const uploadAudioFields: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
//# sourceMappingURL=upload.d.ts.map