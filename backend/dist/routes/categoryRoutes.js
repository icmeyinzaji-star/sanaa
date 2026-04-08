"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const validate_1 = require("../middleware/validate");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const createCategorySchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1, 'Name is required'),
        slug: zod_1.z.string().min(1, 'Slug is required'),
        description: zod_1.z.string().optional(),
        thumbnail_url: zod_1.z.string().url().optional(),
        parent_id: zod_1.z.string().uuid().optional(),
        sort_order: zod_1.z.number().int().optional(),
    }),
});
const updateCategorySchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        thumbnail_url: zod_1.z.string().url().optional(),
        parent_id: zod_1.z.string().uuid().optional(),
        sort_order: zod_1.z.number().int().optional(),
        is_active: zod_1.z.boolean().optional(),
    }),
});
router.get('/', rateLimiter_1.generalLimiter, controllers_1.categoryController.getCategories);
router.get('/:id', rateLimiter_1.generalLimiter, controllers_1.categoryController.getCategory);
router.get('/:parentId/subcategories', rateLimiter_1.generalLimiter, controllers_1.categoryController.getSubcategories);
router.post('/', auth_1.authenticate, (0, validate_1.validate)(createCategorySchema), controllers_1.categoryController.createCategory);
router.put('/:id', auth_1.authenticate, (0, validate_1.validate)(updateCategorySchema), controllers_1.categoryController.updateCategory);
router.delete('/:id', auth_1.authenticate, controllers_1.categoryController.deleteCategory);
exports.default = router;
//# sourceMappingURL=categoryRoutes.js.map