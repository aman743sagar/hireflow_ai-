
import { Job, Candidate, PendingAction } from "../models/index.js";
import { HIRING_STAGES } from "../utils/validation.js";
import { policyStore } from "../config/policy-store.js";

// AI Assistant Controller
export const askAssistant = async (req, res) => {
  const question = String(req.body.message || "").trim();

  if (!question) {
    return res.status(400).json({ message: "Enter a question." });
  }

  const [jobs, candidates] = await Promise.all([
    Job.find().select("title department location status").lean(),
    Candidate.find()
      .select("name email phone jobTitle stage availableFrom")
      .lean()
  ]);

  // Detect candidate stage update request
  const moveMatch = question.match(
    /(?:move|change|update)\s+(.+?)\s+(?:to|into)\s+(Applied|Screening|Shortlisted|Interview|Selected|Rejected)\s*(?:stage)?[.!]?$/i
  );

  if (moveMatch) {
    const targetName = moveMatch[1]
      .trim()
      .replace(/^candidate\s+/i, "");

    const candidate = candidates.find(
      c => c.name.toLowerCase() === targetName.toLowerCase()
    );

    if (!candidate) {
      return res.json({
        answer: `I couldn't find a candidate named "${targetName}" in the live database. No changes were made.`,
        sources: ["Candidates database"],
        proposedAction: null
      });
    }

    const targetStage = HIRING_STAGES.find(
      s => s.toLowerCase() === moveMatch[2].toLowerCase()
    );

    if (candidate.stage === targetStage) {
      return res.json({
        answer: `${candidate.name} is already in the ${targetStage} stage. No update is needed.`,
        sources: ["Candidates database"],
        proposedAction: null
      });
    }

    const action = await PendingAction.create({
      type: "UPDATE_CANDIDATE_STAGE",
      candidateId: candidate._id,
      candidateName: candidate.name,
      fromStage: candidate.stage,
      toStage: targetStage,
      rationale: "Requested in chat; awaiting explicit user approval."
    });

    return res.json({
      answer: `I prepared a change for ${candidate.name}. The candidate record has not been changed. Review and approve or reject the proposal below.`,
      sources: ["Candidates database"],
      proposedAction: action
    });
  }

  const dataContext = JSON.stringify({
    jobs,
    candidates,
    policy: policyStore.text
      ? {
          filename: policyStore.filename,
          text: policyStore.text
        }
      : null
  }).slice(0, 42000);

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({
      answer: fallbackAnswer(question, jobs, candidates, policyStore),
      sources: [
        "Live jobs database",
        "Live candidates database",
        ...(policyStore.text ? [policyStore.filename] : [])
      ],
      notice: "Gemini API key is not configured. Basic live-data questions use the local fallback."
    });
  }

  const prompt = `You are HireFlow AI, a careful recruitment assistant. Answer ONLY from the JSON context below. Never invent candidate, job, or policy facts. If context does not contain the answer, clearly say you do not know. Cite source names in a short Sources line. If a policy document is present, cite its filename. Do not execute updates; stage-update requests are handled by a separate approval workflow. Keep the answer concise.

CONTEXT:
${dataContext}

USER QUESTION: ${question}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.0-flash"}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 700
        }
      })
    }
  );

  const payload = await response.json();

  if (!response.ok) {
    return res.status(502).json({
      message: payload.error?.message || "AI provider request failed."
    });
  }

  const answer =
    payload.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "")
      .join("") ||
    "I couldn't produce an answer from the available context.";

  res.json({
    answer,
    sources: [
      "Live jobs database",
      "Live candidates database",
      ...(policyStore.text ? [policyStore.filename] : [])
    ]
  });
};


// Local fallback when Gemini API key is not configured
function fallbackAnswer(question, jobs, candidates, policyDoc) {
  const q = question.toLowerCase();

  const soon = candidates.filter(
    c =>
      c.availableFrom &&
      new Date(c.availableFrom) <= new Date(Date.now() + 15 * 86400000)
  );

  const stage = HIRING_STAGES.find(s =>
    q.includes(s.toLowerCase())
  );

  if (q.includes("how many") && stage) {
    return `There are ${candidates.filter(c => c.stage === stage).length} candidates in the ${stage} stage.`;
  }

  if (q.includes("job") && (q.includes("how many") || q.includes("open"))) {
    return `There are ${jobs.filter(j => j.status === "Open").length} open jobs in the live database.`;
  }

  if (q.includes("join") || q.includes("available")) {
    return soon.length
      ? `Candidates available within the next 15 days: ${soon.map(c => `${c.name} (${c.availableFrom})`).join(", ")}.`
      : "I couldn't find candidates with a joining date within the next 15 days.";
  }

  if (
    q.includes("policy") ||
    q.includes("notice period") ||
    q.includes("leave")
  ) {
    return policyDoc.text
      ? `The uploaded policy (${policyDoc.filename}) is available to the AI model when Gemini is configured. Without the AI key, I can't reliably interpret the document. Please configure GEMINI_API_KEY.`
      : "I don't know yet because no recruitment policy document has been uploaded.";
  }

  const found = candidates.filter(c =>
    [c.name, c.email, c.jobTitle].some(v =>
      String(v).toLowerCase().includes(q)
    )
  );

  if (found.length) {
    return found
      .map(c => `${c.name} — ${c.jobTitle}, ${c.stage}, ${c.email}`)
      .join("\n");
  }

  return "I don't have enough information in the live recruitment data to answer that. Try asking about candidate counts, available joining dates, job openings, or upload a policy document.";
}
