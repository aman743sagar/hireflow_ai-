
import { Candidate, PendingAction } from "../models/index.js";
import {
  HIRING_STAGES,
  isValidObjectId
} from "../utils/validation.js";

// Get all actions
export const getAllActions = async (req, res) => {
  const actions = await PendingAction.find()
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  res.json(actions);
};

// Approve action
export const approveAction = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid action ID." });
  }

  const action = await PendingAction.findById(id);

  if (!action) {
    return res.status(404).json({ message: "Action not found." });
  }

  if (action.status !== "pending") {
    return res.status(409).json({
      message: "This action has already been reviewed."
    });
  }

  if (
    action.type !== "UPDATE_CANDIDATE_STAGE" ||
    !HIRING_STAGES.includes(action.toStage)
  ) {
    return res.status(400).json({ message: "Unsupported action." });
  }

  const candidate = await Candidate.findById(action.candidateId);

  if (!candidate) {
    return res.status(404).json({
      message: "Candidate no longer exists."
    });
  }

  if (candidate.stage !== action.fromStage) {
    return res.status(409).json({
      message: "Candidate stage changed since this proposal. Refresh and ask AI again."
    });
  }

  candidate.stage = action.toStage;
  await candidate.save();

  action.status = "approved";
  await action.save();

  res.json({ action, candidate });
};

// Reject action
export const rejectAction = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid action ID." });
  }

  const action = await PendingAction.findById(id);

  if (!action) {
    return res.status(404).json({ message: "Action not found." });
  }

  if (action.status !== "pending") {
    return res.status(409).json({
      message: "This action has already been reviewed."
    });
  }

  action.status = "rejected";
  await action.save();

  res.json(action);
};
