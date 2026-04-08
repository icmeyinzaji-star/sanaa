import { Request, Response, NextFunction } from 'express';
export declare const trackStream: (req: Request, res: Response, next: NextFunction) => void;
export declare const updateListenHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const updateWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getContinueListening: (req: Request, res: Response, next: NextFunction) => void;
export declare const getContinueWatching: (req: Request, res: Response, next: NextFunction) => void;
export declare const getListenHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getStreamAnalytics: (req: Request, res: Response, next: NextFunction) => void;
export declare const getUserStreamingStats: (req: Request, res: Response, next: NextFunction) => void;
export declare const clearListenHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const clearWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
declare const _default: {
    trackStream: (req: Request, res: Response, next: NextFunction) => void;
    updateListenHistory: (req: Request, res: Response, next: NextFunction) => void;
    updateWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
    getContinueListening: (req: Request, res: Response, next: NextFunction) => void;
    getContinueWatching: (req: Request, res: Response, next: NextFunction) => void;
    getListenHistory: (req: Request, res: Response, next: NextFunction) => void;
    getWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
    getStreamAnalytics: (req: Request, res: Response, next: NextFunction) => void;
    getUserStreamingStats: (req: Request, res: Response, next: NextFunction) => void;
    clearListenHistory: (req: Request, res: Response, next: NextFunction) => void;
    clearWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
};
export default _default;
//# sourceMappingURL=streamingController.d.ts.map