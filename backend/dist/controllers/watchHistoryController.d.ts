import { Request, Response, NextFunction } from 'express';
export declare const getWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getVideoProgress: (req: Request, res: Response, next: NextFunction) => void;
export declare const updateWatchProgress: (req: Request, res: Response, next: NextFunction) => void;
export declare const deleteWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const clearWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getContinueWatching: (req: Request, res: Response, next: NextFunction) => void;
declare const _default: {
    getWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
    getVideoProgress: (req: Request, res: Response, next: NextFunction) => void;
    updateWatchProgress: (req: Request, res: Response, next: NextFunction) => void;
    deleteWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
    clearWatchHistory: (req: Request, res: Response, next: NextFunction) => void;
    getContinueWatching: (req: Request, res: Response, next: NextFunction) => void;
};
export default _default;
//# sourceMappingURL=watchHistoryController.d.ts.map