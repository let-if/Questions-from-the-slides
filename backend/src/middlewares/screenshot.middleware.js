import multer from "multer";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(), // the screenshot goes into the database, not onto the (temporary) disk
  limits: { fileSize: env.billing.maxScreenshotBytes, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new ApiError(400, "The screenshot must be a JPEG, PNG or WEBP image."));
    }
    cb(null, true);
  },
});

// the screenshot is optional
export const optionalScreenshot = (req, res, next) => {
  upload.single("screenshot")(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        const mb = (env.billing.maxScreenshotBytes / 1_000_000).toFixed(1);
        return next(new ApiError(413, `The screenshot is too large. The maximum is ${mb} MB.`));
      }
      return next(new ApiError(400, err.message));
    }
    next(err);
  });
};
