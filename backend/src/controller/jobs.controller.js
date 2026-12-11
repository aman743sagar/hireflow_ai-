
import { Job } from "../models/index.js";
import {
  isValidObjectId,
  pickFields
} from "../utils/validation.js";

// GET all jobs
export const getJobs = async (req, res) => {
  const jobs = await Job.find()
    .sort({ createdAt: -1 })
    .lean();

  res.json(jobs);
};

// CREATE job
export const createJob = async (req, res) => {
  const { title, department, location, description, status } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({
      message: "Job title is required."
    });
  }

  const job = await Job.create({
    title: title.trim(),
    department,
    location,
    description,
    status
  });

  res.status(201).json(job);
};

// UPDATE job
export const updateJob = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid job id."
    });
  }

  const payload = pickFields(req.body, [
    "title",
    "department",
    "location",
    "description",
    "status"
  ]);

  if (
    payload.title !== undefined &&
    !String(payload.title).trim()
  ) {
    return res.status(400).json({
      message: "Job title cannot be empty."
    });
  }

  if (payload.title !== undefined) {
    payload.title = String(payload.title).trim();
  }

  const job = await Job.findByIdAndUpdate(
    req.params.id,
    payload,
    {
      new: true,
      runValidators: true
    }
  );

  if (!job) {
    return res.status(404).json({
      message: "Job not found."
    });
  }

  res.json(job);
};

// DELETE job
export const deleteJob = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid job id."
    });
  }

  const job = await Job.findByIdAndDelete(req.params.id);

  if (!job) {
    return res.status(404).json({
      message: "Job not found."
    });
  }

  res.json({
    message: "Job deleted."
  });
};
