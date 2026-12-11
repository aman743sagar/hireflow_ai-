import { Trash2, Users } from "lucide-react";
import { initials, stageClass } from "../utils/formatters.js";
import Empty from "./Empty.jsx";
import { HIRING_STAGES } from "../constants/hiring.js";

export default function CandidateTable({candidates,onEdit,onDelete,onStage,compact=false}) {
  if(!candidates.length) return <Empty title="No candidates found" text="Add a candidate or load demo data to populate your pipeline."/>;
  return <div className="table-wrap"><table><thead><tr><th>Candidate</th><th>Position</th><th>Stage</th><th>Available from</th>{!compact&&<th>Actions</th>}</tr></thead><tbody>{candidates.map(c=><tr key={c._id}><td><div className="candidate-cell"><div className="avatar">{initials(c.name)}</div><div><b>{c.name}</b><span>{c.email}</span></div></div></td><td>{c.jobTitle}</td><td>{compact?<span className={stageClass(c.stage)}>{c.stage}</span>:<select className="stage-select" value={c.stage} onChange={e=>onStage(c,e.target.value)}>{HIRING_STAGES.map(s=><option key={s}>{s}</option>)}</select>}</td><td>{c.availableFrom || "—"}</td>{!compact&&<td><div className="row-actions"><button className="text-btn" onClick={()=>onEdit(c)}>Edit</button><button className="icon-btn danger-icon" onClick={()=>onDelete(c)}><Trash2 size={15}/></button></div></td>}</tr>)}</tbody></table></div>;
}
