import React, { useEffect, useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import {
  Activity, ArrowDown, ArrowRight, Bot, BriefcaseBusiness, Check, CheckCircle2,
  ChevronDown, CircleHelp, Clock3, FileSpreadsheet, FileText, LayoutDashboard,
  Menu, MessageSquare, Plus, Search, Send, Settings2, ShieldCheck, Sparkles,
  Trash2, Upload, Users, X, XCircle
} from "lucide-react";
import { apiRequest } from "./api/httpClient.js";
import { HIRING_STAGES, INITIAL_CHAT, EMPTY_JOB_FORM, EMPTY_CANDIDATE_FORM } from "./constants/hiring.js";
import { initials, stageClass, normalizeClientStage } from "./utils/formatters.js";
import Overview from "./components/Overview.jsx";
import CandidateTable from "./components/CandidateTable.jsx";
import CSVImport from "./components/CSVImport.jsx";
import ActionProposal from "./components/ActionProposal.jsx";
import Modal from "./components/Modal.jsx";
import Field from "./components/Field.jsx";



function App() {
  const [page, setPage] = useState("Overview");
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All stages");
  const [jobModal, setJobModal] = useState(false);
  const [candidateModal, setCandidateModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [candidateForm, setCandidateForm] = useState(EMPTY_CANDIDATE_FORM);
  const [chat, setChat] = useState(INITIAL_CHAT);
  const [message, setMessage] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [policyName, setPolicyName] = useState("");
  const [csvPreview, setCsvPreview] = useState(null);
  const [csvIssues, setCsvIssues] = useState([]);
  const [mobileNav, setMobileNav] = useState(false);
  const chatEnd = useRef(null);

  const notify = msg => { setToast(msg); window.setTimeout(() => setToast(""), 3200); };
  const refresh = async () => {
    const [j,c,a] = await Promise.all([apiRequest("/jobs"), apiRequest("/candidates"), apiRequest("/actions")]);
    setJobs(j); setCandidates(c); setActions(a);
  };
  useEffect(() => { refresh().catch(e => notify(e.message)).finally(() => setLoading(false)); }, []);
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior:"smooth" }); }, [chat]);

  const filteredCandidates = useMemo(() => candidates.filter(c => {
    const matchesSearch = [c.name,c.email,c.jobTitle].some(v => String(v || "").toLowerCase().includes(search.toLowerCase()));
    const matchesStage = stageFilter === "All stages" || c.stage === stageFilter;
    return matchesSearch && matchesStage;
  }), [candidates, search, stageFilter]);

  const stats = [
    { label:"Total candidates", value:candidates.length, icon:Users, tone:"violet" },
    { label:"Open positions", value:jobs.filter(j => j.status === "Open").length, icon:BriefcaseBusiness, tone:"blue" },
    { label:"In interview", value:candidates.filter(c => c.stage === "Interview").length, icon:Activity, tone:"amber" },
    { label:"Pending approvals", value:actions.filter(a => a.status === "pending").length, icon:ShieldCheck, tone:"green" }
  ];

  const openJob = job => {
    setEditingJob(job || null);
    setJobForm(job ? { title:job.title, department:job.department, location:job.location, description:job.description, status:job.status } : EMPTY_JOB_FORM);
    setJobModal(true);
  };
  const saveJob = async e => {
    e.preventDefault();
    try {
      await apiRequest(editingJob ? `/jobs/${editingJob._id}` : "/jobs", { method:editingJob?"PATCH":"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(jobForm) });
      setJobModal(false); await refresh(); notify(editingJob ? "Job updated" : "Job created");
    } catch(err) { notify(err.message); }
  };
  const deleteJob = async job => {
    if (!window.confirm(`Delete ${job.title}?`)) return;
    try { await apiRequest(`/jobs/${job._id}`, { method:"DELETE" }); await refresh(); notify("Job deleted"); } catch(e) { notify(e.message); }
  };
  const openCandidate = candidate => {
    setEditingCandidate(candidate || null);
    setCandidateForm(candidate ? { name:candidate.name, email:candidate.email, phone:candidate.phone, jobTitle:candidate.jobTitle, stage:candidate.stage, availableFrom:candidate.availableFrom || "", notes:candidate.notes || "" } : { name:"", email:"", phone:"", jobTitle:jobs[0]?.title || "", stage:"Applied", availableFrom:"", notes:"" });
    setCandidateModal(true);
  };
  const saveCandidate = async e => {
    e.preventDefault();
    try {
      await apiRequest(editingCandidate ? `/candidates/${editingCandidate._id}` : "/candidates", { method:editingCandidate?"PATCH":"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(candidateForm) });
      setCandidateModal(false); await refresh(); notify(editingCandidate ? "Candidate updated" : "Candidate added");
    } catch(err) { notify(err.message); }
  };
  const deleteCandidate = async candidate => {
    if (!window.confirm(`Delete ${candidate.name}?`)) return;
    try { await apiRequest(`/candidates/${candidate._id}`, { method:"DELETE" }); await refresh(); notify("Candidate deleted"); } catch(e) { notify(e.message); }
  };
  const moveStage = async (candidate, stage) => {
    try { await apiRequest(`/candidates/${candidate._id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ stage }) }); await refresh(); notify(`${candidate.name} moved to ${stage}`); } catch(e) { notify(e.message); }
  };
  const seed = async () => {
    try { await apiRequest("/seed", { method:"POST" }); await refresh(); notify("Demo data loaded"); } catch(e) { notify(e.message); }
  };

  const parseCSV = file => {
    Papa.parse(file, { header:true, skipEmptyLines:true, transformHeader:h=>h.trim().toLowerCase().replace(/\s+/g,""), complete:result => {
      const rows = result.data.map(row => ({
        name: row.name || row.fullname || "",
        email: row.email || "",
        phone: row.phone || row.mobile || "",
        jobTitle: row.jobtitle || row.job || row.position || "General",
        stage: row.stage || "Applied",
        availableFrom: row.availablefrom || row.availablefromdate || ""
      }));
      const seen = new Set(), issues = [];
      const clean = rows.map((r,i) => {
        const item = { ...r, name:r.name.trim().replace(/\s+/g," "), email:r.email.trim().toLowerCase(), phone:r.phone.trim(), jobTitle:r.jobTitle.trim(), stage:normalizeClientStage(r.stage) };
        if (!item.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)) issues.push({ row:i+2, reason:!item.name?"Missing name":"Invalid email", email:item.email });
        else if (seen.has(item.email)) issues.push({ row:i+2, reason:"Duplicate email in CSV", email:item.email });
        else seen.add(item.email);
        return item;
      });
      setCsvPreview(clean); setCsvIssues(issues);
    }, error:err => notify(err.message) });
  };
  const importCSV = async () => {
    try {
      const result = await apiRequest("/candidates/import", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ rows:csvPreview }) });
      await refresh(); setCsvPreview(null); setCsvIssues(result.issues || []); notify(`${result.imported} candidates imported; ${result.skipped} skipped`);
    } catch(e) { notify(e.message); }
  };
  const uploadPolicy = async file => {
    const form = new FormData(); form.append("policy", file);
    try { const data = await apiRequest("/policy", { method:"POST", body:form }); setPolicyName(data.filename); notify("Policy document uploaded"); }
    catch(e) { notify(e.message); }
  };
  const sendChat = async e => {
    e?.preventDefault();
    if (!message.trim() || chatBusy) return;
    const text = message.trim(); setMessage(""); setChat(old => [...old, { role:"user", content:text }]); setChatBusy(true);
    try {
      const data = await apiRequest("/assistant", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ message:text }) });
      setChat(old => [...old, { role:"assistant", content:data.answer, sources:data.sources || [], notice:data.notice, proposedAction:data.proposedAction || null }]);
      if (data.proposedAction) await refresh();
    } catch(err) { setChat(old => [...old, { role:"assistant", content:`I couldn't complete that request: ${err.message}` }]); }
    finally { setChatBusy(false); }
  };
  const reviewAction = async (action, decision) => {
    try {
      await apiRequest(`/actions/${action._id}/${decision}`, { method:"POST" });
      await refresh();
      setChat(old => [...old, { role:"assistant", content:decision==="approve" ? `Approved. ${action.candidateName} has been moved to ${action.toStage}.` : `Rejected. No candidate data was changed.` }]);
      notify(decision==="approve"?"Action approved and applied":"Action rejected");
    } catch(e) { notify(e.message); }
  };

  const navItems = [
    { name:"Overview", icon:LayoutDashboard },
    { name:"Candidates", icon:Users },
    { name:"Jobs", icon:BriefcaseBusiness },
    { name:"CSV Import", icon:FileSpreadsheet },
    { name:"AI Assistant", icon:Bot }
  ];
  const pageTitle = page === "Overview" ? "Good morning, recruiter" : page;
  const pageSubtitle = page === "Overview" ? "Here's what's happening across your hiring pipeline." : ({
    Candidates:"Manage applicants and move them through your hiring stages.",
    Jobs:"Create and track the roles your team is hiring for.",
    "CSV Import":"Clean messy spreadsheet data before importing candidates.",
    "AI Assistant":"Ask questions about live hiring data and your recruitment policy."
  })[page];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?"sidebar-open":""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>hireflow<span className="brand-ai">.ai</span></span><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(item => <button key={item.name} className={`nav-item ${page===item.name?"active":""}`} onClick={()=>{setPage(item.name);setMobileNav(false);}}><item.icon size={18}/><span>{item.name}</span>{item.name==="AI Assistant"&&<span className="nav-new">AI</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore your hiring workspace and keep every candidate moving.</p></div><div className="profile"><div className="avatar avatar-dark">AS</div><div className="profile-copy"><b>Recruiter Workspace</b><span>Administrator</span></div><Settings2 size={17} className="muted-icon"/></div></div>
    </aside>
    {mobileNav && <div className="mobile-scrim" onClick={()=>setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="status-pill"><span/> All systems operational</div><button className="top-avatar" title="Recruiter">AS</button></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">RECRUITMENT WORKSPACE</div><h1>{pageTitle}</h1><p>{pageSubtitle}</p></div><div className="heading-actions">{page!=="AI Assistant"&&<button className="btn btn-light" onClick={seed}><Sparkles size={16}/> Load demo data</button>}{page==="Candidates"&&<button className="btn btn-primary" onClick={()=>openCandidate()}><Plus size={17}/> Add candidate</button>}{page==="Jobs"&&<button className="btn btn-primary" onClick={()=>openJob()}><Plus size={17}/> New job</button>}</div></div>
        {loading ? <div className="loading-card">Loading your workspace…</div> : <>
          {page==="Overview"&&<Overview stats={stats} candidates={candidates} jobs={jobs} actions={actions} setPage={setPage} />}
          {page==="Candidates"&&<section className="panel"><div className="panel-toolbar"><div><h2>All candidates <span className="count">{filteredCandidates.length}</span></h2><p>Search, filter and manage your applicants.</p></div><div className="toolbar-controls"><div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search candidates"/></div><select value={stageFilter} onChange={e=>setStageFilter(e.target.value)}><option>All stages</option>{HIRING_STAGES.map(s=><option key={s}>{s}</option>)}</select></div></div><CandidateTable candidates={filteredCandidates} onEdit={openCandidate} onDelete={deleteCandidate} onStage={moveStage}/></section>}
          {page==="Jobs"&&<section className="job-grid">{jobs.map(job=><article className="job-card" key={job._id}><div className="job-card-top"><div className="job-icon"><BriefcaseBusiness size={19}/></div><span className={`job-status ${job.status==="Open"?"open":job.status==="Closed"?"closed":"hold"}`}>{job.status}</span></div><h3>{job.title}</h3><p>{job.department} · {job.location}</p><div className="job-description">{job.description || "No description added yet."}</div><div className="job-card-footer"><span><Users size={15}/> {candidates.filter(c=>c.jobTitle===job.title).length} applicants</span><div><button className="text-btn" onClick={()=>openJob(job)}>Edit</button><button className="icon-btn danger-icon" onClick={()=>deleteJob(job)}><Trash2 size={16}/></button></div></div></article>)}{!jobs.length&&<Empty title="No jobs yet" text="Create your first job opening to get started."/>}</section>}
          {page==="CSV Import"&&<CSVImport csvPreview={csvPreview} csvIssues={csvIssues} parseCSV={parseCSV} importCSV={importCSV} setCsvPreview={setCsvPreview} candidates={candidates}/>}
          {page==="AI Assistant"&&<div className="assistant-layout"><section className="chat-panel"><div className="chat-header"><div className="assistant-avatar"><Bot size={20}/></div><div><b>HireFlow AI Assistant</b><span><i/> Connected to live workspace</span></div><span className="powered">AI ASSISTANT</span></div><div className="chat-messages">{chat.map((m,i)=><div key={i} className={`message-row ${m.role}`}><div className={`message-avatar ${m.role}`}>{m.role==="assistant"?<Sparkles size={15}/>: "AS"}</div><div className="message-content"><div className="bubble">{m.content}</div>{m.sources?.length>0&&<div className="sources"><b>Sources</b>{m.sources.map(s=><span key={s}><FileText size={12}/>{s}</span>)}</div>}{m.notice&&<div className="notice"><CircleHelp size={13}/>{m.notice}</div>}{m.proposedAction&&<ActionProposal action={m.proposedAction} onReview={reviewAction}/>}</div></div>)}{chatBusy&&<div className="typing"><span/><span/><span/> HireFlow is thinking…</div>}<div ref={chatEnd}/></div><form className="chat-composer" onSubmit={sendChat}><input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Ask about candidates, jobs, or hiring policy…"/><button className="send-btn" disabled={!message.trim()||chatBusy}><Send size={17}/></button></form><div className="chat-footnote"><ShieldCheck size={13}/> AI suggestions never change records without your approval.</div></section><aside className="assistant-side"><div className="side-card"><div className="side-card-title"><FileText size={17}/><b>Knowledge source</b></div><p>Upload your recruitment policy to let the assistant answer policy questions with context.</p><label className="upload-policy"><Upload size={16}/> Upload PDF or TXT<input type="file" accept=".pdf,.txt" onChange={e=>e.target.files[0]&&uploadPolicy(e.target.files[0])}/></label>{policyName&&<div className="uploaded-file"><CheckCircle2 size={15}/><span>{policyName}</span></div>}</div><div className="side-card"><div className="side-card-title"><Sparkles size={17}/><b>Try asking</b></div>{["Who can join soon?","How many candidates are shortlisted?","Which jobs are currently open?","Move Rahul Sharma to Interview"].map(q=><button className="suggestion" key={q} onClick={()=>setMessage(q)}>{q}<ArrowRight size={14}/></button>)}</div><div className="safety-note"><ShieldCheck size={18}/><div><b>Human approval required</b><p>Every AI-proposed update waits for your review before anything changes.</p></div></div></aside></div>}
        </>}
      </div>
    </main>
    {jobModal&&<Modal title={editingJob?"Edit job":"Create a job"} onClose={()=>setJobModal(false)}><form className="form-grid" onSubmit={saveJob}><Field label="Job title" required><input required value={jobForm.title} onChange={e=>setJobForm({...jobForm,title:e.target.value})} placeholder="e.g. Frontend Developer"/></Field><Field label="Department"><input value={jobForm.department} onChange={e=>setJobForm({...jobForm,department:e.target.value})}/></Field><Field label="Location"><input value={jobForm.location} onChange={e=>setJobForm({...jobForm,location:e.target.value})}/></Field><Field label="Status"><select value={jobForm.status} onChange={e=>setJobForm({...jobForm,status:e.target.value})}><option>Open</option><option>On Hold</option><option>Closed</option></select></Field><Field label="Description" full><textarea rows="3" value={jobForm.description} onChange={e=>setJobForm({...jobForm,description:e.target.value})}/></Field><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setJobModal(false)}>Cancel</button><button className="btn btn-primary">{editingJob?"Save changes":"Create job"}</button></div></form></Modal>}
    {candidateModal&&<Modal title={editingCandidate?"Edit candidate":"Add candidate"} onClose={()=>setCandidateModal(false)}><form className="form-grid" onSubmit={saveCandidate}><Field label="Full name" required><input required value={candidateForm.name} onChange={e=>setCandidateForm({...candidateForm,name:e.target.value})}/></Field><Field label="Email address" required><input type="email" required value={candidateForm.email} onChange={e=>setCandidateForm({...candidateForm,email:e.target.value})}/></Field><Field label="Phone"><input value={candidateForm.phone} onChange={e=>setCandidateForm({...candidateForm,phone:e.target.value})}/></Field><Field label="Applying for"><input value={candidateForm.jobTitle} onChange={e=>setCandidateForm({...candidateForm,jobTitle:e.target.value})} list="job-options"/><datalist id="job-options">{jobs.map(j=><option key={j._id} value={j.title}/>)}</datalist></Field><Field label="Hiring stage"><select value={candidateForm.stage} onChange={e=>setCandidateForm({...candidateForm,stage:e.target.value})}>{HIRING_STAGES.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Available from"><input type="date" value={candidateForm.availableFrom} onChange={e=>setCandidateForm({...candidateForm,availableFrom:e.target.value})}/></Field><Field label="Notes" full><textarea rows="2" value={candidateForm.notes} onChange={e=>setCandidateForm({...candidateForm,notes:e.target.value})}/></Field><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setCandidateModal(false)}>Cancel</button><button className="btn btn-primary">{editingCandidate?"Save changes":"Add candidate"}</button></div></form></Modal>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}

export default App;
