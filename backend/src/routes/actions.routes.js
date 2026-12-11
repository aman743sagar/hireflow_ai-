import express from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  getAllActions,
  approveAction,
  rejectAction
} from "../controller/action.controller.js";

const router = express.Router();

// GET all actions
router.get("/actions", asyncHandler(getAllActions));

// APPROVE action
router.post(
  "/actions/:id/approve",
  asyncHandler(approveAction)
);

// REJECT action
router.post(
  "/actions/:id/reject",
  asyncHandler(rejectAction)
);

export default router;
