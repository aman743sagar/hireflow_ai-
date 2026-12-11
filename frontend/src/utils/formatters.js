export const initials = name => (name || "?").split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
export const stageClass = stage => `stage stage-${String(stage).toLowerCase()}`;
export const normalizeClientStage = (raw = "") => {
  const value = String(raw).toLowerCase().trim().replace(/[_-]/g, " ");
  return ({ applied:"Applied", new:"Applied", screening:"Screening", screened:"Screening", "short listed":"Shortlisted", shortlisted:"Shortlisted", interview:"Interview", interviewing:"Interview", selected:"Selected", hired:"Selected", rejected:"Rejected", "in review":"Screening", review:"Screening" })[value] || "Applied";
};
