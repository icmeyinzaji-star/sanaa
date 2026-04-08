"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRefreshToken = exports.generateTokens = exports.requirePremium = exports.requireSubscription = exports.authenticateToken = exports.optionalAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const database_1 = require("../config/database");
const logger_1 = require("../utils/logger");
const authController_1 = require("../controllers/authController");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'Access denied. No token provided.',
            });
            return;
        }
        const token = authHeader.substring(7);
        logger_1.logger.info('Verifying token:', { tokenLength: token.length, tokenStart: token.substring(0, 20) + '...' });
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
            logger_1.logger.info('Token decoded successfully:', { userId: decoded.userId, email: decoded.email });
        }
        catch (jwtError) {
            logger_1.logger.error('JWT verification failed:', jwtError);
            throw jwtError;
        }
        logger_1.logger.info('Getting user profile for userId:', decoded.userId);
        const user = await (0, authController_1.getUserWithProfile)(decoded.userId);
        logger_1.logger.info('User profile result:', { found: !!user, userId: user?.id, email: user?.email });
        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid token. User not found.',
            });
            return;
        }
        if (!user.is_active) {
            res.status(403).json({
                success: false,
                error: 'Account is deactivated.',
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        logger_1.logger.error('Authentication error:', error);
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({
                success: false,
                error: 'Invalid token.',
            });
            return;
        }
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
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
exports.authenticate = authenticate;
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }
        const token = authHeader.substring(7);
        const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
        const user = await (0, authController_1.getUserWithProfile)(decoded.userId);
        if (user && user.is_active) {
            req.user = user;
        }
        next();
    }
    catch (error) {
        next();
    }
};
exports.optionalAuth = optionalAuth;
exports.authenticateToken = exports.authenticate;
const requireSubscription = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required.',
            });
            return;
        }
        const { data: subscription, error } = await database_1.db.query('active_subscriptions', {
            filters: { user_id: req.user.id },
            limit: 1,
        });
        if (error || !subscription || subscription.length === 0) {
            res.status(403).json({
                success: false,
                error: 'Active subscription required.',
            });
            return;
        }
        next();
    }
    catch (error) {
        logger_1.logger.error('Subscription check error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error.',
        });
    }
};
exports.requireSubscription = requireSubscription;
const requirePremium = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required.',
            });
            return;
        }
        const { data: subscription, error } = await database_1.db.query('active_subscriptions', {
            filters: { user_id: req.user.id },
            limit: 1,
        });
        if (error || !subscription || subscription.length === 0) {
            res.status(403).json({
                success: false,
                error: 'Premium subscription required.',
            });
            return;
        }
        const userSubscription = subscription[0];
        if (userSubscription.video_quality !== '1080p' &&
            userSubscription.video_quality !== '4k') {
            res.status(403).json({
                success: false,
                error: 'Premium subscription required for this content.',
            });
            return;
        }
        next();
    }
    catch (error) {
        logger_1.logger.error('Premium check error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error.',
        });
    }
};
exports.requirePremium = requirePremium;
const generateTokens = (userId, email) => {
    const accessToken = jsonwebtoken_1.default.sign({ userId, email }, config_1.config.jwt.secret, { expiresIn: config_1.config.jwt.expiresIn });
    const refreshToken = jsonwebtoken_1.default.sign({ userId, email }, config_1.config.jwt.refreshSecret, { expiresIn: config_1.config.jwt.refreshExpiresIn });
    return { accessToken, refreshToken };
};
exports.generateTokens = generateTokens;
const verifyRefreshToken = (token) => {
    return jsonwebtoken_1.default.verify(token, config_1.config.jwt.refreshSecret);
};
exports.verifyRefreshToken = verifyRefreshToken;
exports.default = {
    authenticate: exports.authenticate,
    optionalAuth: exports.optionalAuth,
    requireSubscription: exports.requireSubscription,
    requirePremium: exports.requirePremium,
    generateTokens: exports.generateTokens,
    verifyRefreshToken: exports.verifyRefreshToken,
};
//# sourceMappingURL=auth.js.map