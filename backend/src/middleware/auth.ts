import { Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { AuthRequest, JwtPayload, User } from '../types';
import { db } from '../config/database';
import { logger } from '../utils/logger';
import { getUserWithProfile } from '../controllers/authController';

// Verify JWT token
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.',
      });
      return;
    }

    const token = authHeader.substring(7);

    logger.info('Verifying token:', { tokenLength: token.length, tokenStart: token.substring(0, 20) + '...' });

    let decoded: JwtPayload;
    try {
      // Verify token
      decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
      logger.info('Token decoded successfully:', { userId: decoded.userId, email: decoded.email });
    } catch (jwtError) {
      logger.error('JWT verification failed:', jwtError);
      throw jwtError;
    }

    // Get user from Supabase
    logger.info('Getting user profile for userId:', decoded.userId);
    const user = await getUserWithProfile(decoded.userId);
    logger.info('User profile result:', { found: !!user, userId: user?.id, email: user?.email });

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid token. User not found.',
      });
      return;
    }

    // Check if user is active
    if (!user.is_active) {
      res.status(403).json({
        success: false,
        error: 'Account is deactivated.',
      });
      return;
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        error: 'Invalid token.',
      });
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: 'Token expired.',
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
};

// Optional authentication (doesn't fail if no token)
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;

    const user = await getUserWithProfile(decoded.userId);

    if (user && user.is_active) {
      req.user = user;
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Token authentication alias (for compatibility in routes using authenticateToken)
export const authenticateToken = authenticate;

// Check if user has active subscription
export const requireSubscription = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    // Check for active subscription
    const { data: subscription, error } = await db.query(
      'active_subscriptions',
      {
        filters: { user_id: req.user.id },
        limit: 1,
      }
    );

    if (error || !subscription || subscription.length === 0) {
      res.status(403).json({
        success: false,
        error: 'Active subscription required.',
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('Subscription check error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
};

// Check if user can access premium content
export const requirePremium = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    // Check for active subscription with premium features
    const { data: subscription, error } = await db.query(
      'active_subscriptions',
      {
        filters: { user_id: req.user.id },
        limit: 1,
      }
    );

    if (error || !subscription || subscription.length === 0) {
      res.status(403).json({
        success: false,
        error: 'Premium subscription required.',
      });
      return;
    }

    const userSubscription = subscription[0] as any;

    // Check if subscription has premium features
    if (
      userSubscription.video_quality !== '1080p' &&
      userSubscription.video_quality !== '4k'
    ) {
      res.status(403).json({
        success: false,
        error: 'Premium subscription required for this content.',
      });
      return;
    }

    next();
  } catch (error) {
    logger.error('Premium check error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
};

// Generate JWT tokens
export const generateTokens = (userId: string, email: string) => {
  const accessToken = jwt.sign(
    { userId, email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn as any }
  );

  const refreshToken = jwt.sign(
    { userId, email },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn as any }
  );

  return { accessToken, refreshToken };
};

// Verify refresh token
export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
};

export default {
  authenticate,
  optionalAuth,
  requireSubscription,
  requirePremium,
  generateTokens,
  verifyRefreshToken,
};
