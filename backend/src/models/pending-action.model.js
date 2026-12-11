import mongoose from "mongoose";
const actionSchema = new mongoose.Schema({
  type: { type: String, enum: ["UPDATE_CANDIDATE_STAGE"], required: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, required: true },
  candidateName: String, fromStage: String,
  toStage: { type: String, enum: ["Applied", "Screening", "Shortlisted", "Interview", "Selected", "Rejected"], required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  rationale: String
}, { timestamps: true });
export default mongoose.model("PendingAction", actionSchema);
