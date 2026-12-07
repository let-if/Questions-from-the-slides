
// import { Router } from "express";
// import * as ctrl from "../controllers/document.controller.js";
// import { authenticate } from "../middlewares/auth.middleware.js";
// import { uploadSingle } from "../middlewares/upload.middleware.js";
// import { validate } from "../middlewares/validate.middleware.js";
// import { uploadSchema } from "../validators/document.validator.js";

// const router = Router();

// router.use(authenticate); // every document route needs a logged-in user

// router.post("/", uploadSingle("file"), validate(uploadSchema), ctrl.upload);
// router.get("/", ctrl.list);
// router.get("/quota", ctrl.quota); // must stay before "/:id"
// router.get("/:id", ctrl.getOne);
// router.get("/:id/chunks", ctrl.chunks);
// router.post("/:id/retry", ctrl.retry);
// router.post("/:id/generate", ctrl.generate);
// router.delete("/:id", ctrl.remove);

// export default router;
import { Router } from "express";
import * as ctrl from "../controllers/document.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { uploadSingle } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { uploadSchema } from "../validators/document.validator.js";

const router = Router();

router.use(authenticate); // every document route needs a logged-in user

router.post("/", uploadSingle("file"), validate(uploadSchema), ctrl.upload);
router.get("/", ctrl.list);
router.get("/quota", ctrl.quota); // must stay before "/:id"
router.get("/:id", ctrl.getOne);
router.get("/:id/chunks", ctrl.chunks);
router.post("/:id/retry", ctrl.retry);
router.post("/:id/generate", ctrl.generate);
router.post("/:id/summary", ctrl.summarize);
router.delete("/:id", ctrl.remove);

export default router;