import { Router } from 'express';
import { authController } from '../controllers/index';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

// Validation schemas
const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    full_name: z.string().min(2, 'Full name must be at least 2 characters'),
    phone_number: z.string().optional(),
    country_code: z.string().length(2).optional(),
    language_preference: z.string().length(2).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required'),
  }),
});

const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

const updateProfileSchema = z.object({
  body: z.object({
    full_name: z.string().min(2).optional(),
    avatar_url: z.string().url().optional(),
    phone_number: z.string().optional(),
    country_code: z.string().length(2).optional(),
    language_preference: z.string().length(2).optional(),
  }),
});


// Routes
router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
// Note: Password changes are handled through Supabase's built-in password reset flow

export default router;
