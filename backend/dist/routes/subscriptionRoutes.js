"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const validate_1 = require("../middleware/validate");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const createSubscriptionSchema = zod_1.z.object({
    body: zod_1.z.object({
        plan_id: zod_1.z.string().uuid('Invalid plan ID'),
        payment_method: zod_1.z.string().min(1, 'Payment method is required'),
        payment_reference: zod_1.z.string().optional(),
    }),
});
router.get('/plans', rateLimiter_1.generalLimiter, controllers_1.subscriptionController.getPlans);
router.get('/plans/:id', rateLimiter_1.generalLimiter, controllers_1.subscriptionController.getPlan);
router.get('/current', auth_1.authenticate, controllers_1.subscriptionController.getUserSubscription);
router.post('/', auth_1.authenticate, (0, validate_1.validate)(createSubscriptionSchema), controllers_1.subscriptionController.createSubscription);
router.post('/:id/cancel', auth_1.authenticate, controllers_1.subscriptionController.cancelSubscription);
router.post('/:id/pause', auth_1.authenticate, controllers_1.subscriptionController.pauseSubscription);
router.post('/:id/resume', auth_1.authenticate, controllers_1.subscriptionController.resumeSubscription);
router.get('/history', auth_1.authenticate, controllers_1.subscriptionController.getSubscriptionHistory);
exports.default = router;
//# sourceMappingURL=subscriptionRoutes.js.map