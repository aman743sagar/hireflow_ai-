import { ArrowRight, Check, ShieldCheck, XCircle } from "lucide-react";
import { initials } from "../utils/formatters.js";

export default function ActionProposal({action,onReview}) {
  return <div className="action-proposal"><div className="proposal-top"><div className="proposal-icon"><ShieldCheck size={17}/></div><div><b>Approval required</b><span>Proposed candidate update</span></div><span className="pending-tag">Pending</span></div><div className="proposal-person"><div className="avatar">{initials(action.candidateName)}</div><div><b>{action.candidateName}</b><span>Candidate record</span></div></div><div className="stage-change"><div><span>Current stage</span><b>{action.fromStage}</b></div><ArrowRight size={17}/><div><span>Proposed stage</span><b>{action.toStage}</b></div></div><p className="proposal-disclaimer">Nothing has changed yet. Approving applies this update to the live candidate record.</p><div className="proposal-actions"><button className="btn btn-danger-soft" onClick={()=>onReview(action,"reject")}><XCircle size={15}/> Reject</button><button className="btn btn-success" onClick={()=>onReview(action,"approve")}><Check size={15}/> Approve update</button></div></div>;
}
