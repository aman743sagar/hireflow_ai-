// import express from "express";
// import { Job, Candidate, PendingAction } from "../models/index.js";
// import { asyncHandler } from "../utils/async-handler.js";
// import { HIRING_STAGES, isValidObjectId, isValidEmail, pickFields, normalizeStage } from "../utils/validation.js";
// import { policyStore } from "../config/policy-store.js";
// const router = express.Router();

// // Candidates CRUD and search
// router.get("/candidates", asyncHandler(async (req, res) => {
//   const filter = {};
//   if (req.query.stage) filter.stage = req.query.stage;
//   if (req.query.search) filter.$or = ["name", "email", "jobTitle"].map(k => ({ [k]: { $regex: String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }));
//   res.json(await Candidate.find(filter).sort({ createdAt: -1 }).lean());
// }));
// router.post("/candidates", asyncHandler(async (req, res) => {
//   const payload = { ...req.body, name: req.body.name?.trim(), email: req.body.email?.trim().toLowerCase(), stage: normalizeStage(req.body.stage) };
//   if (!payload.name || !isValidEmail(payload.email)) return res.status(400).json({ message: "A name and valid email are required." });
//   res.status(201).json(await Candidate.create(payload));
// }));
// router.patch("/candidates/:id", asyncHandler(async (req, res) => {
//   if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid candidate id." });
//   const payload = pickFields(req.body, ["name", "email", "phone", "jobTitle", "stage", "availableFrom", "notes"]);
//   if (payload.name !== undefined && !String(payload.name).trim()) return res.status(400).json({ message: "Candidate name cannot be empty." });
//   if (payload.stage) payload.stage = normalizeStage(payload.stage);
//   if (payload.email) { payload.email = payload.email.trim().toLowerCase(); if (!isValidEmail(payload.email)) return res.status(400).json({ message: "A valid email is required." }); }
//   const candidate = await Candidate.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
//   if (!candidate) return res.status(404).json({ message: "Candidate not found." });
//   res.json(candidate);
// }));
// router.delete("/candidates/:id", asyncHandler(async (req, res) => {
//   if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid candidate id." });
//   const candidate = await Candidate.findByIdAndDelete(req.params.id);
//   if (!candidate) return res.status(404).json({ message: "Candidate not found." });
//   await PendingAction.deleteMany({ candidateId: candidate._id, status: "pending" });
//   res.json({ message: "Candidate deleted." });
// }));

// // CSV: server-side normalize/validate, skip duplicate email rows and existing records
// router.post("/candidates/import", asyncHandler(async (req, res) => {
//   const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
//   if (!rows.length) return res.status(400).json({ message: "No CSV rows provided." });
//   const seen = new Set();
//   const accepted = [], issues = [];
//   for (let i = 0; i < rows.length; i++) {
//     const row = rows[i] || {};
//     const name = String(row.name || "").trim().replace(/\s+/g, " ");
//     const email = String(row.email || "").trim().toLowerCase();
//     const phone = String(row.phone || "").trim();
//     const jobTitle = String(row.jobTitle || row.job || "General").trim() || "General";
//     const stageRaw = String(row.stage || "Applied").trim();
//     const stage = normalizeStage(stageRaw);
//     if (!name || !isValidEmail(email)) { issues.push({ row: i + 2, reason: !name ? "Missing name" : "Invalid email", email }); continue; }
//     if (seen.has(email)) { issues.push({ row: i + 2, reason: "Duplicate email in CSV", email }); continue; }
//     seen.add(email);
//     accepted.push({ name, email, phone, jobTitle, stage, availableFrom: String(row.availableFrom || "").trim() });
//   }
//   const existing = await Candidate.find({ email: { $in: accepted.map(x => x.email) } }).select("email").lean();
//   const existingSet = new Set(existing.map(x => x.email));
//   const fresh = accepted.filter(x => {
//     if (existingSet.has(x.email)) { issues.push({ reason: "Email already exists in database", email: x.email }); return false; }
//     return true;
//   });
//   let imported = [];
//   if (fresh.length) imported = await Candidate.insertMany(fresh, { ordered: false });
//   res.json({ imported: imported.length, skipped: rows.length - imported.length, issues, candidates: imported });
// }));


// export default router;




import express from "express";
import { asyncHandler } from "../utils/async-handler.js";

import {
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  importCandidates
} from "../controller/candidates.controller.js";

const router = express.Router();

// GET candidates
router.get("/candidates", asyncHandler(getCandidates));

// CREATE candidate
router.post("/candidates", asyncHandler(createCandidate));

// UPDATE candidate
router.patch("/candidates/:id", asyncHandler(updateCandidate));

// DELETE candidate
router.delete("/candidates/:id", asyncHandler(deleteCandidate));

// IMPORT candidates from CSV
router.post("/candidates/import", asyncHandler(importCandidates));

export default router;

