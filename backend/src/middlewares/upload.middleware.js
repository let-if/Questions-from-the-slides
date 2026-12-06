import multer from "multer";
import { upload, MAX_FILE_SIZE } from "../config/multer.js";
import { ApiError } from "../utils/ApiError.js";

export const uploadSingle = (field = "file") => (req, res, next) => {
  upload.single(field)(req, res, (err) => {
    if (!err) {
      if (!req.file) {
        return next(new ApiError(400, `No file received. Send it in the "${field}" field.`));
      }
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        const mb = MAX_FILE_SIZE / (1024 * 1024);
        return next(new ApiError(413, `File is too large. Maximum size is ${mb} MB.`));
      }
      return next(new ApiError(400, err.message));
    }
    next(err);
  });
};