
export default function Field({label,required,full,children}) { return <label className={`form-field ${full?"full":""}`}><span>{label}{required&&" *"}</span>{children}</label>; }
