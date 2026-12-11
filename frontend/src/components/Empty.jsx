import { Users } from "lucide-react";

export default function Empty({title,text}) { return <div className="empty-state"><div className="empty-icon"><Users size={22}/></div><b>{title}</b><p>{text}</p></div>; }
