import { Request, Response, NextFunction } from 'express';
export declare const createMobileMoneyPayment: (req: Request, res: Response, next: NextFunction) => void;
export declare const getPaymentByReference: (req: Request, res: Response, next: NextFunction) => void;
export declare const getUserPaymentHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const processPaymentCallback: (req: Request, res: Response, next: NextFunction) => void;
export declare const getSubscriptionPlans: (req: Request, res: Response, next: NextFunction) => void;
export declare const createSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const getUserActiveSubscription: (req: Request, res: Response, next: NextFunction) => void;
export declare const calculateArtistEarnings: (req: Request, res: Response, next: NextFunction) => void;
export declare const getArtistEarningsHistory: (req: Request, res: Response, next: NextFunction) => void;
export declare const getPlatformRevenueStats: (req: Request, res: Response, next: NextFunction) => void;
declare const _default: {
    createMobileMoneyPayment: (req: Request, res: Response, next: NextFunction) => void;
    getPaymentByReference: (req: Request, res: Response, next: NextFunction) => void;
    getUserPaymentHistory: (req: Request, res: Response, next: NextFunction) => void;
    processPaymentCallback: (req: Request, res: Response, next: NextFunction) => void;
    getSubscriptionPlans: (req: Request, res: Response, next: NextFunction) => void;
    createSubscription: (req: Request, res: Response, next: NextFunction) => void;
    getUserActiveSubscription: (req: Request, res: Response, next: NextFunction) => void;
    calculateArtistEarnings: (req: Request, res: Response, next: NextFunction) => void;
    getArtistEarningsHistory: (req: Request, res: Response, next: NextFunction) => void;
    getPlatformRevenueStats: (req: Request, res: Response, next: NextFunction) => void;
};
export default _default;
//# sourceMappingURL=monetizationController.d.ts.map