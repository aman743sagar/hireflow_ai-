import mongoose from "mongoose";
export const HIRING_STAGES = ["Applied", "Screening", "Shortlisted", "Interview", "Selected", "Rejected"];
export const isValidObjectId = value => mongoose.isValidObjectId(value);
export const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || "");
export const pickFields = (source, fields) => Object.fromEntries(fields.filter(key => source[key] !== undefined).map(key => [key, source[key]]));
export function normalizeStage(value = "") {
  const stage = String(value).toLowerCase().trim().replace(/[_-]/g, " ");
  const map = { applied:"Applied", new:"Applied", screening:"Screening", screened:"Screening", "short listed":"Shortlisted", shortlisted:"Shortlisted", interview:"Interview", interviewing:"Interview", selected:"Selected", hired:"Selected", rejected:"Rejected", "in review":"Screening", review:"Screening" };
  return map[stage] || "Applied";
}
