import { Router } from "express";
import * as ctrl from "../controllers/gpa.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { semesterSchema } from "../validators/gpa.validator.js";

const router = Router();

router.use(authenticate);

router.get("/semesters", ctrl.list);
router.post("/semesters", validate(semesterSchema), ctrl.create);
router.put("/semesters/:id", validate(semesterSchema), ctrl.update);
router.delete("/semesters/:id", ctrl.remove);

export default router;