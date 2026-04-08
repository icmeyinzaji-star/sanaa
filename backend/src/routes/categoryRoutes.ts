import { Router } from 'express';
import { categoryController } from '../controllers';
import { authenticate } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    slug: z.string().min(1, 'Slug is required'),
    description: z.string().optional(),
    thumbnail_url: z.string().url().optional(),
    parent_id: z.string().uuid().optional(),
    sort_order: z.number().int().optional(),
  }),
});

const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
    thumbnail_url: z.string().url().optional(),
    parent_id: z.string().uuid().optional(),
    sort_order: z.number().int().optional(),
    is_active: z.boolean().optional(),
  }),
});

// Public routes
router.get('/', generalLimiter, categoryController.getCategories);
router.get('/:id', generalLimiter, categoryController.getCategory);
router.get('/:parentId/subcategories', generalLimiter, categoryController.getSubcategories);

// Protected routes (admin only)
router.post('/', authenticate, validate(createCategorySchema), categoryController.createCategory);
router.put('/:id', authenticate, validate(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', authenticate, categoryController.deleteCategory);

export default router;
