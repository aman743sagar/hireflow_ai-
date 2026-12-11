import mongoose from "mongoose";
const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  phone: { type: String, default: "" },
  jobTitle: { type: String, default: "General" },
  stage: { type: String, enum: ["Applied", "Screening", "Shortlisted", "Interview", "Selected", "Rejected"], default: "Applied" },
  availableFrom: { type: String, default: "" },
  notes: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Candidate", candidateSchema);
