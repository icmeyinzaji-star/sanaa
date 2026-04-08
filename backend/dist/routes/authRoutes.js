"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("../controllers/index");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const validate_1 = require("../middleware/validate");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email format'),
        password: zod_1.z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
        full_name: zod_1.z.string().min(2, 'Full name must be at least 2 characters'),
        phone_number: zod_1.z.string().optional(),
        country_code: zod_1.z.string().length(2).optional(),
        language_preference: zod_1.z.string().length(2).optional(),
    }),
});
const loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email format'),
        password: zod_1.z.string().min(1, 'Password is required'),
    }),
});
const refreshTokenSchema = zod_1.z.object({
    body: zod_1.z.object({
        refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
    }),
});
const updateProfileSchema = zod_1.z.object({
    body: zod_1.z.object({
        full_name: zod_1.z.string().min(2).optional(),
        avatar_url: zod_1.z.string().url().optional(),
        phone_number: zod_1.z.string().optional(),
        country_code: zod_1.z.string().length(2).optional(),
        language_preference: zod_1.z.string().length(2).optional(),
    }),
});
router.post('/register', rateLimiter_1.authLimiter, (0, validate_1.validate)(registerSchema), index_1.authController.register);
router.post('/login', rateLimiter_1.authLimiter, (0, validate_1.validate)(loginSchema), index_1.authController.login);
router.post('/refresh-token', (0, validate_1.validate)(refreshTokenSchema), index_1.authController.refreshToken);
router.post('/logout', auth_1.authenticate, index_1.authController.logout);
router.get('/profile', auth_1.authenticate, index_1.authController.getProfile);
router.put('/profile', auth_1.authenticate, (0, validate_1.validate)(updateProfileSchema), index_1.authController.updateProfile);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map