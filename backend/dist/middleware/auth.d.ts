import { Response, NextFunction } from 'express';
import { AuthRequest, JwtPayload } from '../types';
export declare const authenticate: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const optionalAuth: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const authenticateToken: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requireSubscription: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const requirePremium: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const generateTokens: (userId: string, email: string) => {
    accessToken: string;
    refreshToken: string;
};
export declare const verifyRefreshToken: (token: string) => JwtPayload;
declare const _default: {
    authenticate: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
    optionalAuth: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
    requireSubscription: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
    requirePremium: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
    generateTokens: (userId: string, email: string) => {
        accessToken: string;
        refreshToken: string;
    };
    verifyRefreshToken: (token: string) => JwtPayload;
};
export default _default;
//# sourceMappingURL=auth.d.ts.map