import { Router } from "express";
import * as ctrl from "../controllers/progress.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authenticate, ctrl.get);

export default router;