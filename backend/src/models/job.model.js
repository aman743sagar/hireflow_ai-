import mongoose from "mongoose";
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  department: { type: String, default: "General" },
  location: { type: String, default: "Remote" },
  description: { type: String, default: "" },
  status: { type: String, enum: ["Open", "On Hold", "Closed"], default: "Open" }
}, { timestamps: true });
export default mongoose.model("Job", jobSchema);
