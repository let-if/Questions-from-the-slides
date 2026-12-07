
// import { asyncHandler } from "../utils/asyncHandler.js";
// import { sendSuccess } from "../utils/ApiResponse.js";
// import * as documentService from "../services/document.service.js";
// import { enqueueDocument, enqueueGeneration } from "../jobs/processDocument.job.js";

// export const upload = asyncHandler(async (req, res) => {
//   const doc = await documentService.createDocument(req.user.id, req.file, req.body);
//   enqueueDocument(doc.id); // parsing starts in the background
//   sendSuccess(res, doc, "Document uploaded", 201);
// });

// export const list = asyncHandler(async (req, res) => {
//   const data = await documentService.listDocuments(req.user.id, req.query);
//   sendSuccess(res, data);
// });

// export const getOne = asyncHandler(async (req, res) => {
//   const doc = await documentService.getDocument(req.user.id, req.params.id);
//   sendSuccess(res, doc);
// });

// export const chunks = asyncHandler(async (req, res) => {
//   const data = await documentService.getDocumentChunks(req.user.id, req.params.id);
//   sendSuccess(res, data);
// });

// export const retry = asyncHandler(async (req, res) => {
//   const doc = await documentService.retryDocument(req.user.id, req.params.id);
//   enqueueDocument(doc.id);
//   sendSuccess(res, doc, "Retrying");
// });

// export const generate = asyncHandler(async (req, res) => {
//   const doc = await documentService.startGeneration(req.user.id, req.params.id);
//   enqueueGeneration(doc.id);
//   sendSuccess(res, doc, "Quiz creation started");
// });

// export const quota = asyncHandler(async (req, res) => {
//   const data = await documentService.getUserQuota(req.user.id);
//   sendSuccess(res, data);
// });

// export const remove = asyncHandler(async (req, res) => {
//   await documentService.deleteDocument(req.user.id, req.params.id);
//   sendSuccess(res, null, "Document deleted");
// });
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as documentService from "../services/document.service.js";
import { regenerateSummary } from "../services/summarizer.service.js";
import { enqueueDocument, enqueueGeneration } from "../jobs/processDocument.job.js";

export const upload = asyncHandler(async (req, res) => {
  const doc = await documentService.createDocument(req.user.id, req.file, req.body);
  enqueueDocument(doc.id); // parsing starts in the background
  sendSuccess(res, doc, "Document uploaded", 201);
});

export const list = asyncHandler(async (req, res) => {
  const data = await documentService.listDocuments(req.user.id, req.query);
  sendSuccess(res, data);
});

export const getOne = asyncHandler(async (req, res) => {
  const doc = await documentService.getDocument(req.user.id, req.params.id);
  sendSuccess(res, doc);
});

export const chunks = asyncHandler(async (req, res) => {
  const data = await documentService.getDocumentChunks(req.user.id, req.params.id);
  sendSuccess(res, data);
});

export const retry = asyncHandler(async (req, res) => {
  const doc = await documentService.retryDocument(req.user.id, req.params.id);
  enqueueDocument(doc.id);
  sendSuccess(res, doc, "Retrying");
});

export const generate = asyncHandler(async (req, res) => {
  const doc = await documentService.startGeneration(req.user.id, req.params.id);
  enqueueGeneration(doc.id);
  sendSuccess(res, doc, "Quiz creation started");
});

export const summarize = asyncHandler(async (req, res) => {
  await regenerateSummary(req.user.id, req.params.id);
  sendSuccess(res, null, "Summary created");
});

export const quota = asyncHandler(async (req, res) => {
  const data = await documentService.getUserQuota(req.user.id);
  sendSuccess(res, data);
});

export const remove = asyncHandler(async (req, res) => {
  await documentService.deleteDocument(req.user.id, req.params.id);
  sendSuccess(res, null, "Document deleted");
});