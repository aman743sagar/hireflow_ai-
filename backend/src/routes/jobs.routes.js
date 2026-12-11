
import express from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  getJobs,
  createJob,
  updateJob,
  deleteJob
} from "../controller/jobs.controller.js";

const router = express.Router();

// GET all jobs
router.get("/jobs", asyncHandler(getJobs));

// CREATE job
router.post("/jobs", asyncHandler(createJob));

// UPDATE job
router.patch("/jobs/:id", asyncHandler(updateJob));

// DELETE job
router.delete("/jobs/:id", asyncHandler(deleteJob));

export default router;
