import { Router } from "express";
import * as ctrl from "../controllers/quiz.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { submitAttemptSchema } from "../validators/quiz.validator.js";

const router = Router();

router.use(authenticate);

// fixed paths first, "/:quizId" last
router.get("/by-document/:documentId", ctrl.byDocument);
router.get("/attempts/:attemptId", ctrl.getAttempt);
router.get("/:quizId", ctrl.getQuiz);
router.get("/:quizId/attempts", ctrl.listAttempts);
router.post("/:quizId/attempts", validate(submitAttemptSchema), ctrl.submitAttempt);

export default router;