import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as scheduleService from "../services/schedule.service.js";

export const list = asyncHandler(async (req, res) => {
  const data = await scheduleService.listItems(req.user.id, req.query);
  sendSuccess(res, data);
});

export const create = asyncHandler(async (req, res) => {
  const item = await scheduleService.createItem(req.user.id, req.body);
  sendSuccess(res, item, "Schedule item created", 201);
});

export const update = asyncHandler(async (req, res) => {
  const item = await scheduleService.updateItem(req.user.id, req.params.id, req.body);
  sendSuccess(res, item, "Schedule item updated");
});

export const remove = asyncHandler(async (req, res) => {
  await scheduleService.deleteItem(req.user.id, req.params.id);
  sendSuccess(res, null, "Schedule item deleted");
});