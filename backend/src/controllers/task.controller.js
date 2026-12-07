import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as taskService from "../services/task.service.js";

export const list = asyncHandler(async (req, res) => {
  sendSuccess(res, await taskService.listTasks(req.user.id));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await taskService.createTask(req.user.id, req.body), "Deadline created", 201);
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await taskService.updateTask(req.user.id, req.params.id, req.body), "Deadline updated");
});

export const complete = asyncHandler(async (req, res) => {
  sendSuccess(res, await taskService.setCompleted(req.user.id, req.params.id, req.body.completed));
});

export const remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user.id, req.params.id);
  sendSuccess(res, null, "Deadline deleted");
});