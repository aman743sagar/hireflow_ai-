import express from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  uploadPolicy,
  uploadPolicyMiddleware
} from "../controller/policy.controller.js";

const router = express.Router();

// Upload recruitment policy PDF or TXT
router.post(
  "/",
  uploadPolicyMiddleware,
  asyncHandler(uploadPolicy)
);

export default router;
