import { Request, Response, NextFunction } from 'express';
export declare const getPlans: (req: Request, res: Response, next: NextFunction) => void;
export declare const getPlan: (req: Request, res: Response, next: NextFunction) => void;
export declare const getUserSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const createSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const cancelSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const pauseSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const resumeSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const getSubscriptionHistory: (req: Request, res: Response, next: NextFunction) => void;
declare const _default: {
    getPlans: (req: Request, res: Response, next: NextFunction) => void;
    getPlan: (req: Request, res: Response, next: NextFunction) => void;
    getUserSubscription: (req: Request, res: Response, next: NextFunction) => void;
    createSubscription: (req: Request, res: Response, next: NextFunction) => void;
    cancelSubscription: (req: Request, res: Response, next: NextFunction) => void;
    pauseSubscription: (req: Request, res: Response, next: NextFunction) => void;
    resumeSubscription: (req: Request, res: Response, next: NextFunction) => void;
    getSubscriptionHistory: (req: Request, res: Response, next: NextFunction) => void;
};
export default _default;
//# sourceMappingURL=subscriptionController.d.ts.map