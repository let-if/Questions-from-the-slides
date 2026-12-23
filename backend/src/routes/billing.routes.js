import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as ctrl from "../controllers/billing.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { optionalScreenshot } from "../middlewares/screenshot.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { paymentSchema } from "../validators/billing.validator.js";

const router = Router();

// slows down anyone who tries many made-up receipts
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? "anonymous",
  message: {
    success: false,
    message: "Too many payment attempts. Please wait a while and try again.",
    errors: [{ code: "RATE_LIMIT" }],
  },
});

router.use(authenticate);

router.get("/status", ctrl.status);
router.post("/payments", paymentLimiter, optionalScreenshot, validate(paymentSchema), ctrl.submit);

export default router;
