import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as gpaService from "../services/gpa.service.js";

export const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await gpaService.listSemesters(req.user.id));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await gpaService.createSemester(req.user.id, req.body), "Semester created", 201);
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await gpaService.updateSemester(req.user.id, req.params.id, req.body), "Semester updated");
});

export const remove = asyncHandler(async (req, res) => {
  await gpaService.deleteSemester(req.user.id, req.params.id);
  sendSuccess(res, null, "Semester deleted");
});