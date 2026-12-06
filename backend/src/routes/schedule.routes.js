import { Router } from "express";
import * as ctrl from "../controllers/schedule.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { scheduleSchema } from "../validators/schedule.validator.js";

const router = Router();

router.use(authenticate);

router.get("/", ctrl.list);
router.post("/", validate(scheduleSchema), ctrl.create);
router.put("/:id", validate(scheduleSchema), ctrl.update);
router.delete("/:id", ctrl.remove);

export default router;