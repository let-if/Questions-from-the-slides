import { Router } from "express";
import * as ctrl from "../controllers/flashcard.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { setProgressSchema } from "../validators/flashcard.validator.js";

const router = Router();

router.use(authenticate);

router.get("/by-document/:documentId", ctrl.deck);
router.post("/by-document/:documentId/reset", ctrl.reset);
router.put("/:flashcardId/progress", validate(setProgressSchema), ctrl.setProgress);

export default router;