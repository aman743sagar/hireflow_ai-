
import { Candidate, PendingAction } from "../models/index.js";
import {
  isValidObjectId,
  isValidEmail,
  pickFields,
  normalizeStage
} from "../utils/validation.js";

// GET all candidates with search and stage filter
export const getCandidates = async (req, res) => {
  const filter = {};

  if (req.query.stage) {
    filter.stage = req.query.stage;
  }

  if (req.query.search) {
    const search = String(req.query.search).replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = ["name", "email", "jobTitle"].map(key => ({
      [key]: { $regex: search, $options: "i" }
    }));
  }

  const candidates = await Candidate.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  res.json(candidates);
};


// CREATE candidate
export const createCandidate = async (req, res) => {
  const payload = {
    ...req.body,
    name: req.body.name?.trim(),
    email: req.body.email?.trim().toLowerCase(),
    stage: normalizeStage(req.body.stage)
  };

  if (!payload.name || !isValidEmail(payload.email)) {
    return res.status(400).json({
      message: "A name and valid email are required."
    });
  }

  const candidate = await Candidate.create(payload);

  res.status(201).json(candidate);
};


// UPDATE candidate
export const updateCandidate = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid candidate id."
    });
  }

  const payload = pickFields(req.body, [
    "name",
    "email",
    "phone",
    "jobTitle",
    "stage",
    "availableFrom",
    "notes"
  ]);

  if (
    payload.name !== undefined &&
    !String(payload.name).trim()
  ) {
    return res.status(400).json({
      message: "Candidate name cannot be empty."
    });
  }

  if (payload.name !== undefined) {
    payload.name = String(payload.name).trim();
  }

  if (payload.stage) {
    payload.stage = normalizeStage(payload.stage);
  }

  if (payload.email) {
    payload.email = payload.email.trim().toLowerCase();

    if (!isValidEmail(payload.email)) {
      return res.status(400).json({
        message: "A valid email is required."
      });
    }
  }

  const candidate = await Candidate.findByIdAndUpdate(
    req.params.id,
    payload,
    {
      new: true,
      runValidators: true
    }
  );

  if (!candidate) {
    return res.status(404).json({
      message: "Candidate not found."
    });
  }

  res.json(candidate);
};


// DELETE candidate
export const deleteCandidate = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid candidate id."
    });
  }

  const candidate = await Candidate.findByIdAndDelete(req.params.id);

  if (!candidate) {
    return res.status(404).json({
      message: "Candidate not found."
    });
  }

  await PendingAction.deleteMany({
    candidateId: candidate._id,
    status: "pending"
  });

  res.json({
    message: "Candidate deleted."
  });
};


// IMPORT candidates from CSV
export const importCandidates = async (req, res) => {
  const rows = Array.isArray(req.body.rows) ? req.body.rows : [];

  if (!rows.length) {
    return res.status(400).json({
      message: "No CSV rows provided."
    });
  }

  const seen = new Set();
  const accepted = [];
  const issues = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] || {};

    const name = String(row.name || "")
      .trim()
      .replace(/\s+/g, " ");

    const email = String(row.email || "")
      .trim()
      .toLowerCase();

    const phone = String(row.phone || "").trim();

    const jobTitle = String(
      row.jobTitle || row.job || "General"
    ).trim() || "General";

    const stageRaw = String(row.stage || "Applied").trim();
    const stage = normalizeStage(stageRaw);

    if (!name || !isValidEmail(email)) {
      issues.push({
        row: i + 2,
        reason: !name ? "Missing name" : "Invalid email",
        email
      });
      continue;
    }

    if (seen.has(email)) {
      issues.push({
        row: i + 2,
        reason: "Duplicate email in CSV",
        email
      });
      continue;
    }

    seen.add(email);

    accepted.push({
      name,
      email,
      phone,
      jobTitle,
      stage,
      availableFrom: String(row.availableFrom || "").trim()
    });
  }

  const existing = await Candidate.find({
    email: { $in: accepted.map(x => x.email) }
  })
    .select("email")
    .lean();

  const existingSet = new Set(existing.map(x => x.email));

  const fresh = accepted.filter(x => {
    if (existingSet.has(x.email)) {
      issues.push({
        reason: "Email already exists in database",
        email: x.email
      });

      return false;
    }

    return true;
  });

  let imported = [];

  if (fresh.length) {
    imported = await Candidate.insertMany(fresh, {
      ordered: false
    });
  }

  res.json({
    imported: imported.length,
    skipped: rows.length - imported.length,
    issues,
    candidates: imported
  });
};
