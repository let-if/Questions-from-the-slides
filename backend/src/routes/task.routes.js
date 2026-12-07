import { Router } from "express";
import * as ctrl from "../controllers/task.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { completeSchema, taskSchema } from "../validators/task.validator.js";

const router = Router();

router.use(authenticate);

router.get("/", ctrl.list);
router.post("/", validate(taskSchema), ctrl.create);
router.put("/:id", validate(taskSchema), ctrl.update);
router.patch("/:id/complete", validate(completeSchema), ctrl.complete);
router.delete("/:id", ctrl.remove);

export default router;