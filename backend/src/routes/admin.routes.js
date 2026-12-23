import { Router } from "express";
import * as ctrl from "../controllers/admin.controller.js";
import { requireAdmin } from "../middlewares/access.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { blockSchema } from "../validators/billing.validator.js";

const router = Router();

router.use(authenticate, requireAdmin);

router.get("/me", ctrl.me);
router.get("/stats", ctrl.stats);
router.get("/payments", ctrl.payments);
router.get("/payments/:id/screenshot", ctrl.screenshot);
router.post("/payments/:id/review", ctrl.review);
router.get("/users", ctrl.users);
router.post("/users/:id/block", validate(blockSchema), ctrl.block);
router.post("/users/:id/unblock", ctrl.unblock);

export default router;
