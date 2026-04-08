import { Request, Response, NextFunction } from 'express';
export declare const getVideos: (req: Request, res: Response, next: NextFunction) => void;
export declare const getFeaturedVideos: (req: Request, res: Response, next: NextFunction) => void;
export declare const getVideo: (req: Request, res: Response, next: NextFunction) => void;
export declare const getVideosByCategory: (req: Request, res: Response, next: NextFunction) => void;
export declare const searchVideos: (req: Request, res: Response, next: NextFunction) => void;
export declare const createVideo: (req: Request, res: Response, next: NextFunction) => void;
export declare const updateVideo: (req: Request, res: Response, next: NextFunction) => void;
export declare const deleteVideo: (req: Request, res: Response, next: NextFunction) => void;
export declare const getVideoStream: (req: Request, res: Response, next: NextFunction) => void;
declare const _default: {
    getVideos: (req: Request, res: Response, next: NextFunction) => void;
    getFeaturedVideos: (req: Request, res: Response, next: NextFunction) => void;
    getVideo: (req: Request, res: Response, next: NextFunction) => void;
    getVideosByCategory: (req: Request, res: Response, next: NextFunction) => void;
    searchVideos: (req: Request, res: Response, next: NextFunction) => void;
    createVideo: (req: Request, res: Response, next: NextFunction) => void;
    updateVideo: (req: Request, res: Response, next: NextFunction) => void;
    deleteVideo: (req: Request, res: Response, next: NextFunction) => void;
    getVideoStream: (req: Request, res: Response, next: NextFunction) => void;
};
export default _default;
//# sourceMappingURL=videoController.d.ts.map