import multer from "multer";
import pdf from "pdf-parse/lib/pdf-parse.js";
import { policyStore } from "../config/policy-store.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024
  }
});

// Upload policy document
export const uploadPolicy = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "Choose a PDF or TXT file."
    });
  }

  const filename = req.file.originalname || "policy";
  const ext = filename.toLowerCase().split(".").pop();

  let extracted = "";

  // Extract TXT content
  if (ext === "txt") {
    extracted = req.file.buffer.toString("utf8");
  }

  // Extract PDF content
  else if (ext === "pdf") {
    const parsed = await pdf(req.file.buffer);
    extracted = parsed.text || "";
  }

  // Unsupported file format
  else {
    return res.status(400).json({
      message: "Only PDF and TXT files are supported."
    });
  }

  if (!extracted.trim()) {
    return res.status(422).json({
      message: "No readable text found in the document."
    });
  }

  Object.assign(policyStore, {
    filename,
    text: extracted.slice(0, 30000),
    uploadedAt: new Date()
  });

  res.json({
    filename,
    characters: policyStore.text.length,
    uploadedAt: policyStore.uploadedAt
  });
};

// Export upload middleware
export const uploadPolicyMiddleware = upload.single("policy");
