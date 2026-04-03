import { useState, useRef } from "react";

const C = {
  blue: "#1E40AF", blueSoft: "#EFF6FF", blueLight: "#DBEAFE", blueBorder: "#93C5FD",
  navy: "#0F172A", navyMid: "#1E293B",
  gray700: "#374151", gray500: "#6B7280", gray400: "#9CA3AF", gray300: "#D1D5DB",
  gray200: "#E5E7EB", gray100: "#F3F4F6", gray50: "#F9FAFB", white: "#FFFFFF",
  green: "#059669", greenSoft: "#ECFDF5", greenBorder: "#A7F3D0",
  amber: "#D97706", amberSoft: "#FFFBEB", amberBorder: "#FDE68A",
  red: "#DC2626", redSoft: "#FEF2F2", redBorder: "#FECACA",
  purple: "#7C3AED", purpleSoft: "#F5F3FF", purpleBorder: "#DDD6FE",
};

// ─── Shared Components ───
function Badge({ label, color, bg, border }) {
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: bg, color, border: `1px solid ${border}`, whiteSpace: "nowrap" }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />{label}</span>;
}
function Btn({ children, onClick, variant = "primary", small, full, style: s }) {
  const v = { primary: { background: C.blue, color: C.white, border: "none" }, secondary: { background: C.white, color: C.gray700, border: `1px solid ${C.gray300}` }, ghost: { background: "transparent", color: C.blue, border: "none" }, success: { background: C.green, color: C.white, border: "none" } };
  return <button onClick={onClick} style={{ padding: small ? "5px 12px" : "8px 18px", fontSize: small ? 12 : 13, fontWeight: 600, borderRadius: 6, cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5, width: full ? "100%" : "auto", transition: "all 0.15s", ...v[variant], ...s }}>{children}</button>;
}
function Card({ children, style: s }) {
  return <div style={{ background: C.white, border: `1px solid ${C.gray200}`, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.04)", ...s }}>{children}</div>;
}

// ─── Data ───
const CASE = { caseId: "GMH-2026-0847", mltc: "Healthfirst", currentHours: "6 hrs/day, 5 days/week", requestedHours: "12 hrs/day, 7 days/week", currentStage: 1, createdAt: "March 28, 2026" };

const STAGES = [
  { num: 1, title: "Request for Increase", status: "in_progress", statusLabel: "In Progress", color: C.amber, bg: C.amberSoft, border: C.amberBorder, desc: "Formal request to your MLTC for more hours" },
  { num: 2, title: "Internal Appeal", status: "pending", statusLabel: "Not Started", color: C.gray400, bg: C.gray100, border: C.gray200, desc: "Challenge the MLTC's adverse determination" },
  { num: 3, title: "Fair Hearing", status: "pending", statusLabel: "Not Started", color: C.gray400, bg: C.gray100, border: C.gray200, desc: "Present your case before a NYS judge" },
];

const DOCUMENTS = [
  { id: "ripc", name: "Request for Increase in Plan of Care", type: "generated", stage: 1, status: "review_needed", fmt: "letter", date: "Mar 28, 2026", version: 2,
    versions: [{ v: 2, date: "Mar 29 2:14 PM", author: "Jane Doe", note: "Updated doctor name and fall history" }, { v: 1, date: "Mar 28 10:30 AM", author: "AI Generated", note: "Initial draft from intake data" }],
    comments: [{ id: 1, author: "Get More Hours", avatar: "GM", time: "Mar 29, 11:00 AM", text: "The ADL section is strong. Consider adding specific dates for recent hospitalizations." }, { id: 2, author: "Jane Doe", avatar: "JD", time: "Mar 29, 2:14 PM", text: "Updated with doctor's name and fall details." }],
    content: "March 28, 2026\n\nHealthfirst MLTC\nCare Management Department\nRe: Jane Doe — Request for Increase in Plan of Care\n\nDear Case Manager,\n\nI am writing to formally request an increase in my current Plan of Care (POC) hours. I am currently authorized for 6 hours per day, 5 days per week, through Healthfirst MLTC. Due to significant and ongoing changes in my health and functional abilities, I am requesting an increase to 12 hours per day, 7 days per week.\n\nCURRENT MEDICAL CONDITIONS\n\nI have been diagnosed with the following conditions, each of which significantly impacts my ability to live safely and independently:\n\n• Alzheimer's Disease / Dementia — Progressive cognitive decline affecting memory, judgment, and the ability to perform routine tasks.\n\n• Arthritis / Joint Problems — Severe joint pain and stiffness limiting mobility.\n\n• Fall Risk / Balance Issues — Multiple falls in the past six months, including a serious fall in January 2026 resulting in a hip fracture.\n\n• Incontinence — Requires assistance with toileting throughout the day and night.\n\nACTIVITIES OF DAILY LIVING REQUIRING ASSISTANCE\n\nI currently require full assistance with bathing, dressing, toileting, meal preparation, and medication management.\n\nMy physician, Dr. Sarah Chen, has provided a Letter of Medical Necessity (LOMN) supporting this request, which is attached.\n\nSincerely,\nJane Doe\n123 Main Street, Apt 4B\nBrooklyn, NY 11201" },
  { id: "lomn_template", name: "LOMN Request Template (for your Doctor)", type: "generated", stage: 1, status: "ready", fmt: "letter", date: "Mar 28, 2026", version: 1,
    versions: [{ v: 1, date: "Mar 28 10:30 AM", author: "AI Generated", note: "Initial template" }], comments: [],
    content: "Dear Dr. Sarah Chen,\n\nI am writing to request a Letter of Medical Necessity (LOMN) to support my request for increased home care hours through my MLTC, Healthfirst.\n\nI am currently receiving 6 hours/day, 5 days/week. Due to changes in my health I am requesting 12 hours/day, 7 days/week.\n\nThe LOMN should address:\n1. Current medical diagnoses and progression\n2. Impact on Activities of Daily Living\n3. Why current hours are insufficient\n4. Medical necessity for the requested increase\n\nThank you,\nJane Doe" },
  { id: "lomn_uploaded", name: "Letter of Medical Necessity (Dr. Chen)", type: "uploaded", stage: 1, status: "uploaded", fmt: "pdf", date: "Mar 31, 2026", version: 1,
    versions: [{ v: 1, date: "Mar 31 3:45 PM", author: "Jane Doe", note: "Uploaded signed LOMN" }],
    comments: [{ id: 3, author: "Get More Hours", avatar: "GM", time: "Mar 31, 4:20 PM", text: "LOMN looks good — Dr. Chen covered all key ADLs. Ready to include in the request package." }], pages: 2 },
  { id: "discharge", name: "Hospital Discharge Summary", type: "uploaded", stage: 1, status: "uploaded", fmt: "pdf", date: "Mar 31, 2026", version: 1,
    versions: [{ v: 1, date: "Mar 31 3:50 PM", author: "Jane Doe", note: "Uploaded discharge summary" }], comments: [], pages: 4 },
];

const TASKS = [
  { id: 1, text: "Review your AI-generated Request for Increase letter", action: "Review Letter", done: false, priority: true, docId: "ripc" },
  { id: 2, text: "Send the LOMN request template to your doctor", action: "View Template", done: false, priority: true, docId: "lomn_template" },
  { id: 3, text: "Upload the signed Letter of Medical Necessity from your doctor", action: "Upload", done: true },
  { id: 4, text: "Submit the request package to your MLTC case manager", action: "View Guide", done: false },
];

const TIMELINE = [
  { date: "Mar 28", text: "Intake completed", done: true },
  { date: "Mar 28", text: "Request letter generated", done: true },
  { date: "Mar 28", text: "LOMN template generated", done: true },
  { date: "Mar 31", text: "LOMN uploaded from Dr. Chen", done: true },
  { date: "Mar 31", text: "Hospital records uploaded", done: true },
  { date: "Pending", text: "Finalize & submit to MLTC", done: false },
  { date: "—", text: "Await MLTC determination (2–4 wks)", done: false },
];

// Stage-specific configs
const STAGE_DETAIL = {
  1: {
    timeline: [
      { text: "Intake completed", date: "Mar 28", done: true },
      { text: "Request letter generated by AI", date: "Mar 28", done: true },
      { text: "LOMN template generated", date: "Mar 28", done: true },
      { text: "Review & finalize request letter", done: false, current: true },
      { text: "Upload signed LOMN from doctor", done: false },
      { text: "Submit request package to MLTC", done: false },
      { text: "Await MLTC determination (2–4 weeks)", done: false },
    ],
    uploads: [
      { id: "u1", name: "Letter of Medical Necessity (LOMN)", desc: "Signed letter from your doctor supporting the request", required: true, critical: true },
      { id: "u2", name: "Recent Medical Records", desc: "Hospital visits, test results, or doctor's notes", required: false },
      { id: "u3", name: "Other Supporting Documents", desc: "Any additional documents", required: false },
    ],
    nextInfo: "If the MLTC denies or partially denies your request, they will issue an Initial Adverse Determination (IAD). You can then proceed to Stage 2: Internal Appeal.",
    wgFeatures: ["We submit the request package to your MLTC", "Direct communication with your case manager", "Follow-up calls and deadline tracking", "Dedicated advocate assigned to your case"],
  },
  2: {
    timeline: [
      { text: "Upload IAD from MLTC", done: false, current: true },
      { text: "AI analyzes IAD and generates appeal", done: false },
      { text: "Review & finalize appeal letter", done: false },
      { text: "Submit Internal Appeal to MLTC", done: false },
      { text: "Await appeal decision (30–60 days)", done: false },
    ],
    uploads: [
      { id: "u4", name: "Initial Adverse Determination (IAD)", desc: "The denial letter from your MLTC — required to generate your appeal", required: true, critical: true },
      { id: "u5", name: "Updated LOMN (if available)", desc: "A more recent letter from your doctor", required: false },
      { id: "u6", name: "Additional Medical Evidence", desc: "New test results, hospital records, or specialist reports", required: false },
    ],
    nextInfo: "If the MLTC denies your Internal Appeal, they will issue a Final Adverse Determination (FAD). You can then proceed to Stage 3: Fair Hearing.",
    wgFeatures: ["We submit the Internal Appeal on your behalf", "Follow up with the MLTC appeals department", "Track deadlines and ensure timely processing", "Dedicated advocate manages all communications"],
  },
  3: {
    timeline: [
      { text: "Upload FAD from MLTC", done: false, current: true },
      { text: "Request Fair Hearing with NYS OTDA", done: false },
      { text: "Receive MLTC evidence package (includes UAS)", done: false },
      { text: "AI analyzes UAS and generates Memo of Law", done: false },
      { text: "Review & finalize Memo of Law", done: false },
      { text: "Attend Fair Hearing (2–3 months)", done: false },
      { text: "Receive judge's decision", done: false },
    ],
    uploads: [
      { id: "u7", name: "Final Adverse Determination (FAD)", desc: "The final denial from your MLTC", required: true, critical: true },
      { id: "u8", name: "UAS Report / MLTC Evidence Package", desc: "The evidence package including the UAS assessment", required: true, critical: true },
      { id: "u9", name: "Updated LOMN", desc: "Most recent letter from your doctor", required: false },
      { id: "u10", name: "Other Evidence", desc: "Photos, personal statements, caregiver logs", required: false },
    ],
    nextInfo: null,
    wgFeatures: ["We file the Fair Hearing request with NYS OTDA", "Full analysis of UAS report and evidence package", "Hearing preparation and evidence organization", "Dedicated advocate attends the hearing with you"],
  },
};

const STAGE_DOCS = {
  1: [
    { id: "sg1_ripc", name: "Request for Increase in Plan of Care", status: "review_needed", locked: false,
      preview: "This letter has been generated from your intake data. Please review and fill in any [bracketed] details before submitting." },
    { id: "sg1_lomn", name: "LOMN Request Template (for your Doctor)", status: "ready", locked: false,
      preview: "Send this template to your doctor to request a Letter of Medical Necessity." },
  ],
  2: [
    { id: "sg2_appeal", name: "Internal Appeal Letter", status: "locked", locked: true,
      preview: "This letter will be generated after you upload the IAD from your MLTC. The AI will analyze their determination and craft a targeted appeal." },
  ],
  3: [
    { id: "sg3_hearing", name: "Fair Hearing Request", status: "locked", locked: true,
      preview: "This request will be generated after you upload the FAD." },
    { id: "sg3_memo", name: "Memo of Law", status: "locked", locked: true,
      preview: "This legal memorandum will be generated after we receive and analyze the MLTC's evidence package, including the UAS report." },
  ],
};

// ═══════════════════════════════════════════
// DOCUMENT VIEWER OVERLAY
// ═══════════════════════════════════════════
function DocViewer({ doc, onClose }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(doc.content || "");
  const [rightTab, setRightTab] = useState("details");
  const [showRight, setShowRight] = useState(true);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", background: C.gray50 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px", background: C.white, borderBottom: `1px solid ${C.gray200}`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", fontSize: 13, fontWeight: 500, color: C.gray700, background: C.white, border: `1px solid ${C.gray300}`, borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 3L5 7L9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>Back to Dashboard
          </button>
          <div style={{ width: 1, height: 24, background: C.gray200 }} />
          <h2 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>{doc.name}</h2>
          {doc.status === "review_needed" && <Badge label="Review Needed" color={C.amber} bg={C.amberSoft} border={C.amberBorder} />}
          {doc.status === "ready" && <Badge label="Ready" color={C.green} bg={C.greenSoft} border={C.greenBorder} />}
          {doc.status === "uploaded" && <Badge label="Uploaded" color={C.blue} bg={C.blueSoft} border={C.blueBorder} />}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Btn small variant="secondary" onClick={() => setShowRight(!showRight)}>{showRight ? "Hide Details" : "Show Details"}</Btn>
          <Btn small variant="secondary">Download</Btn>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {doc.fmt === "pdf" ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", background: C.gray100 }}>
            <div style={{ padding: "8px 16px", background: C.gray700, display: "flex", justifyContent: "center" }}><span style={{ fontSize: 13, color: C.white }}>Page 1 of {doc.pages || 2}</span></div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 32 }}>
              <div style={{ width: 520, minHeight: 640, background: C.white, borderRadius: 2, boxShadow: "0 4px 20px rgba(0,0,0,0.15)", padding: "56px 52px", position: "relative" }}>
                <div style={{ textAlign: "center", marginBottom: 28, paddingBottom: 18, borderBottom: `2px solid ${C.blue}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.blue, letterSpacing: "0.1em", textTransform: "uppercase" }}>Dr. Sarah Chen, M.D.</div>
                  <div style={{ fontSize: 10, color: C.gray500, marginTop: 4 }}>Internal Medicine & Geriatrics · Brooklyn, NY 11215</div>
                </div>
                <div style={{ fontSize: 11, color: C.navyMid, lineHeight: 1.65 }}>
                  <p style={{ margin: "0 0 10px" }}>To: Healthfirst MLTC, Care Management Department</p>
                  <p style={{ margin: "0 0 10px", fontWeight: 600 }}>Re: Letter of Medical Necessity — Jane Doe (DOB: 05/12/1946)</p>
                  <p style={{ margin: "0 0 10px" }}>I am writing to provide a Letter of Medical Necessity in support of my patient Jane Doe's request for an increase in her authorized home care hours from 6 hours/day to 12 hours/day, 7 days/week.</p>
                  <p style={{ margin: "0 0 10px" }}>Ms. Doe is an 80-year-old female with Alzheimer's Disease, Osteoarthritis, History of Fall with Hip Fracture, and Urinary Incontinence. Her functional status has significantly declined since January 2026...</p>
                </div>
                <div style={{ position: "absolute", top: 12, right: 12, padding: "3px 8px", borderRadius: 4, background: C.greenSoft, border: `1px solid ${C.greenBorder}`, fontSize: 10, fontWeight: 600, color: C.green }}>✓ OCR Processed</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", background: C.white, borderBottom: `1px solid ${C.gray200}` }}>
              <div style={{ display: "flex", gap: 4 }}>
                {editing ? (<>{["Bold", "Italic", "Underline"].map(b => <button key={b} style={{ padding: "4px 10px", fontSize: 12, background: C.gray50, color: C.gray700, border: `1px solid ${C.gray200}`, borderRadius: 4, cursor: "pointer", fontFamily: "inherit" }}>{b}</button>)}<div style={{ width: 1, background: C.gray200, margin: "0 4px" }} /><button style={{ padding: "4px 10px", fontSize: 12, background: C.blueSoft, color: C.blue, border: `1px solid ${C.blueLight}`, borderRadius: 4, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>🤖 Regenerate Section</button></>) : <span style={{ fontSize: 13, color: C.gray400 }}>Read-only · Click "Edit Letter" to make changes</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {editing && <span style={{ fontSize: 12, color: C.gray400 }}>{content.split(/\s+/).filter(Boolean).length} words</span>}
                <Btn small variant={editing ? "success" : "primary"} onClick={() => setEditing(!editing)}>{editing ? "✓ Save Changes" : "Edit Letter"}</Btn>
              </div>
            </div>
            <div style={{ flex: 1, overflow: "auto", display: "flex", justifyContent: "center", padding: "28px 24px" }}>
              <div style={{ width: "100%", maxWidth: 620, background: C.white, borderRadius: 2, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", padding: "48px 56px", minHeight: 600 }}>
                {editing ? <textarea value={content} onChange={e => setContent(e.target.value)} style={{ width: "100%", minHeight: 550, border: "none", outline: "none", resize: "none", fontSize: 14, lineHeight: 1.75, color: C.navyMid, fontFamily: "Georgia, serif", background: "transparent", boxSizing: "border-box" }} />
                : <div style={{ fontSize: 14, lineHeight: 1.75, color: C.navyMid, fontFamily: "Georgia, serif", whiteSpace: "pre-wrap" }}>{content}</div>}
              </div>
            </div>
          </div>
        )}
        {showRight && (
          <div style={{ width: 310, background: C.white, borderLeft: `1px solid ${C.gray200}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
            <div style={{ display: "flex", borderBottom: `1px solid ${C.gray200}` }}>
              {["Details", "Comments", "History"].map(t => (
                <button key={t} onClick={() => setRightTab(t.toLowerCase())} style={{ flex: 1, padding: "11px 8px", fontSize: 12, fontWeight: rightTab === t.toLowerCase() ? 600 : 400, color: rightTab === t.toLowerCase() ? C.blue : C.gray500, background: "transparent", border: "none", cursor: "pointer", borderBottom: rightTab === t.toLowerCase() ? `2px solid ${C.blue}` : "2px solid transparent", fontFamily: "inherit" }}>{t}{t === "Comments" && doc.comments?.length ? ` (${doc.comments.length})` : ""}</button>
              ))}
            </div>
            <div style={{ flex: 1, overflow: "auto", padding: 18 }}>
              {rightTab === "details" && <div>
                {[{ l: "Type", v: doc.type === "generated" ? "AI Generated" : "Uploaded" }, { l: "Format", v: doc.fmt === "letter" ? "Letter" : "PDF" }, { l: "Stage", v: `Stage ${doc.stage}` }, { l: "Date", v: doc.date }, { l: "Version", v: `v${doc.version}` }].map(r => (
                  <div key={r.l} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.gray100}` }}><span style={{ fontSize: 13, color: C.gray500 }}>{r.l}</span><span style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{r.v}</span></div>
                ))}
                {doc.type === "uploaded" && <div style={{ marginTop: 16, padding: "10px 12px", borderRadius: 8, background: C.greenSoft, border: `1px solid ${C.greenBorder}` }}><div style={{ fontSize: 12, fontWeight: 600, color: C.green }}>✓ OCR Processing Complete</div><div style={{ fontSize: 12, color: C.navyMid, marginTop: 2 }}>Text extracted and available for AI analysis.</div></div>}
                <div style={{ marginTop: 18, display: "grid", gap: 8 }}><Btn variant="secondary" full>Download PDF</Btn><Btn variant="secondary" full>Print</Btn></div>
              </div>}
              {rightTab === "comments" && <div>
                {(doc.comments || []).length === 0 ? <div style={{ textAlign: "center", padding: "28px 0", color: C.gray400, fontSize: 13 }}>No comments yet</div> : <div style={{ display: "grid", gap: 14, marginBottom: 16 }}>{doc.comments.map(c => <div key={c.id}><div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4 }}><div style={{ width: 24, height: 24, borderRadius: "50%", background: c.author === "Get More Hours" ? C.blueSoft : C.gray100, color: c.author === "Get More Hours" ? C.blue : C.gray500, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700 }}>{c.avatar}</div><span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{c.author}</span>{c.author === "Get More Hours" && <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 3, background: C.blueSoft, color: C.blue }}>STAFF</span>}</div><div style={{ fontSize: 13, color: C.navyMid, lineHeight: 1.5, marginLeft: 31 }}>{c.text}</div><div style={{ fontSize: 11, color: C.gray400, marginLeft: 31, marginTop: 3 }}>{c.time}</div></div>)}</div>}
                <div style={{ borderTop: `1px solid ${C.gray200}`, paddingTop: 14 }}><textarea placeholder="Add a comment..." rows={3} style={{ width: "100%", padding: "9px 12px", fontSize: 13, border: `1px solid ${C.gray300}`, borderRadius: 8, outline: "none", resize: "vertical", fontFamily: "inherit", color: C.navy, lineHeight: 1.4, boxSizing: "border-box" }} onFocus={e => { e.target.style.borderColor = C.blue; e.target.style.boxShadow = `0 0 0 3px ${C.blueSoft}`; }} onBlur={e => { e.target.style.borderColor = C.gray300; e.target.style.boxShadow = "none"; }} /><div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}><Btn small>Post</Btn></div></div>
              </div>}
              {rightTab === "history" && <div style={{ position: "relative", paddingLeft: 20 }}><div style={{ position: "absolute", left: 5, top: 4, bottom: 4, width: 2, background: C.gray200 }} />{(doc.versions || []).map((v, i) => <div key={v.v} style={{ position: "relative", marginBottom: i < doc.versions.length - 1 ? 22 : 0 }}><div style={{ width: 12, height: 12, borderRadius: "50%", position: "absolute", left: -20, top: 3, background: i === 0 ? C.blue : C.gray300, border: `2px solid ${i === 0 ? C.blueBorder : C.gray200}` }} /><div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}><span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>Version {v.v}</span>{i === 0 && <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 3, background: C.blueSoft, color: C.blue }}>CURRENT</span>}</div><div style={{ fontSize: 12, color: C.gray500 }}>{v.date}</div><div style={{ fontSize: 12, color: C.gray500, marginBottom: 3 }}>by {v.author}</div><div style={{ fontSize: 12, color: C.navyMid, fontStyle: "italic", lineHeight: 1.4 }}>"{v.note}"</div>{i > 0 && <button style={{ marginTop: 4, padding: 0, fontSize: 12, color: C.blue, background: "none", border: "none", cursor: "pointer", fontWeight: 500, fontFamily: "inherit" }}>View this version →</button>}</div>)}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// OVERVIEW TAB
// ═══════════════════════════════════════════
function OverviewTab({ tasks, onToggleTask, onViewDoc, onGoToStage }) {
  return (
    <>
      {/* Stage tracker */}
      <Card style={{ padding: "22px 26px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>Case Progress</h3>
          <span style={{ fontSize: 12, color: C.gray400 }}>Case #{CASE.caseId}</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {STAGES.map(s => {
            const active = s.num === CASE.currentStage; const done = s.num < CASE.currentStage; const future = s.num > CASE.currentStage;
            return (
              <div key={s.num} onClick={() => onGoToStage(s.num)} style={{ flex: 1, background: active ? C.blueSoft : C.gray50, border: `1.5px solid ${active ? C.blueBorder : done ? C.greenBorder : C.gray200}`, borderRadius: 10, padding: "16px 14px", opacity: future ? 0.45 : 1, cursor: "pointer", transition: "all 0.2s" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, background: done ? C.green : active ? C.blue : C.gray300, color: C.white }}>
                  {done ? <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> : s.num}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", marginBottom: 2 }}>{s.title}</div>
                <div style={{ fontSize: 11, color: C.gray500, marginBottom: 10, lineHeight: 1.3 }}>{s.desc}</div>
                <Badge label={s.statusLabel} color={s.color} bg={s.bg} border={s.border} />
              </div>
            );
          })}
        </div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 310px", gap: 18 }}>
        <div>
          {/* Next Steps */}
          <Card style={{ padding: "22px 26px", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>Next Steps</h3>
              <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: C.amberSoft, color: C.amber, border: `1px solid ${C.amberBorder}` }}>{tasks.filter(t => !t.done).length} remaining</span>
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {tasks.map(t => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, background: t.done ? C.gray50 : t.priority ? C.blueSoft : C.white, border: `1px solid ${t.done ? C.gray200 : t.priority ? C.blueLight : C.gray200}`, opacity: t.done ? 0.55 : 1 }}>
                  <button onClick={() => onToggleTask(t.id)} style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, cursor: "pointer", border: `2px solid ${t.done ? C.green : C.gray300}`, background: t.done ? C.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>{t.done && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4 7.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}</button>
                  <span style={{ flex: 1, fontSize: 13, color: t.done ? C.gray400 : C.navy, textDecoration: t.done ? "line-through" : "none", fontWeight: t.priority && !t.done ? 500 : 400 }}>{t.text}{t.priority && !t.done && <span style={{ marginLeft: 6, fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 3, background: C.amber, color: C.white, verticalAlign: "middle" }}>ACTION NEEDED</span>}</span>
                  {!t.done && t.docId && <Btn small variant="secondary" onClick={() => onViewDoc(t.docId)}>{t.action}</Btn>}
                  {!t.done && !t.docId && <Btn small variant="secondary">{t.action}</Btn>}
                </div>
              ))}
            </div>
          </Card>
          {/* Documents */}
          <Card style={{ padding: "22px 26px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>Documents</h3>
              <Btn small><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 1V9M1 5H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> Upload</Btn>
            </div>
            {[{ label: "AI-Generated", docs: DOCUMENTS.filter(d => d.type === "generated") }, { label: "Uploaded", docs: DOCUMENTS.filter(d => d.type === "uploaded") }].map(g => (
              <div key={g.label}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: C.gray400, marginBottom: 6, marginTop: g.label === "Uploaded" ? 14 : 0, paddingBottom: 4, borderBottom: `1px solid ${C.gray100}` }}>{g.label}</div>
                {g.docs.map(d => (
                  <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.gray100}` }}>
                    <div style={{ width: 30, height: 30, borderRadius: 6, background: d.type === "generated" ? C.blueSoft : C.gray100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{d.type === "generated" ? "📄" : "📎"}</div>
                    <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{d.name}</div><div style={{ fontSize: 11, color: C.gray400, marginTop: 1 }}>Stage {d.stage} · {d.date}</div></div>
                    {d.status === "review_needed" && <span style={{ width: 7, height: 7, borderRadius: "50%", background: C.amber, flexShrink: 0 }} />}
                    <Btn small variant="secondary" onClick={() => onViewDoc(d.id)}>View</Btn>
                  </div>
                ))}
              </div>
            ))}
          </Card>
        </div>
        {/* Right column */}
        <div>
          <Card style={{ padding: "22px 26px", marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 12px 0" }}>Case Summary</h3>
            {[{ l: "MLTC", v: CASE.mltc }, { l: "Started", v: CASE.createdAt }, { l: "Current", v: CASE.currentHours }, { l: "Requesting", v: CASE.requestedHours }].map(r => (
              <div key={r.l} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.gray100}` }}><span style={{ fontSize: 12, color: C.gray500 }}>{r.l}</span><span style={{ fontSize: 12, fontWeight: 500, color: C.navy }}>{r.v}</span></div>
            ))}
            <div style={{ marginTop: 14, padding: "12px 14px", background: C.blueSoft, borderRadius: 8, border: `1px solid ${C.blueLight}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontSize: 11, color: C.gray500 }}>Hours increase</span><span style={{ fontSize: 13, fontWeight: 700, color: C.blue }}>+6 hrs/day</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ flex: 1, height: 6, background: C.blueLight, borderRadius: 3, overflow: "hidden" }}><div style={{ width: "50%", height: "100%", background: C.blue, borderRadius: 3 }} /></div><span style={{ fontSize: 11, color: C.gray500 }}><b style={{ color: C.navy }}>6</b>→<b style={{ color: C.blue }}>12</b></span></div>
            </div>
          </Card>
          <Card style={{ padding: "22px 26px", marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 14px 0" }}>Timeline</h3>
            <div style={{ position: "relative", paddingLeft: 20 }}>
              <div style={{ position: "absolute", left: 4.5, top: 4, bottom: 4, width: 2, background: C.gray200 }} />
              {TIMELINE.map((t, i) => <div key={i} style={{ position: "relative", marginBottom: i < TIMELINE.length - 1 ? 14 : 0 }}><div style={{ width: 11, height: 11, borderRadius: "50%", position: "absolute", left: -20, top: 3, background: t.done ? C.green : C.gray300, border: `2px solid ${t.done ? C.greenBorder : C.gray200}` }} /><div style={{ fontSize: 10, fontWeight: 600, color: t.done ? C.gray500 : C.gray400, marginBottom: 1 }}>{t.date}</div><div style={{ fontSize: 12, color: t.done ? C.navy : C.gray400, fontStyle: t.done ? "normal" : "italic" }}>{t.text}</div></div>)}
            </div>
          </Card>
          <div style={{ background: `linear-gradient(135deg, ${C.navyMid}, ${C.blue})`, borderRadius: 12, padding: "20px 22px", boxShadow: "0 2px 8px rgba(30,64,175,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><span style={{ fontSize: 16 }}>✨</span><span style={{ fontSize: 14, fontWeight: 700, color: C.white }}>White Glove Service</span><span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)", marginLeft: "auto" }}>$199</span></div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", margin: "0 0 12px 0", lineHeight: 1.4 }}>Let us handle document submission, case manager communication, and more.</p>
            <button style={{ width: "100%", padding: "8px", fontSize: 13, fontWeight: 600, background: C.white, color: C.blue, border: "none", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Learn More</button>
          </div>
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════
// STAGE DETAIL TAB
// ═══════════════════════════════════════════
function StageTab({ stageNum, onViewDoc }) {
  const stage = STAGES.find(s => s.num === stageNum);
  const detail = STAGE_DETAIL[stageNum];
  const docs = STAGE_DOCS[stageNum];
  const [uploadedIds, setUploadedIds] = useState({});
  const [expandedDoc, setExpandedDoc] = useState(null);

  return (
    <div>
      {/* Header */}
      <Card style={{ padding: "22px 26px", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: stage.status === "in_progress" ? C.blue : C.gray300, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700 }}>{stageNum}</div>
            <div><h2 style={{ fontSize: 20, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>{stage.title}</h2><p style={{ fontSize: 13, color: C.gray500, margin: "2px 0 0 0" }}>Stage {stageNum} — {stage.desc}</p></div>
          </div>
          <Badge label={stage.statusLabel} color={stage.color} bg={stage.bg} border={stage.border} />
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18 }}>
        <div>
          {/* AI docs */}
          <div style={{ marginBottom: 18 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: C.gray500, textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 10px 0" }}>AI-Generated Documents</h3>
            {docs.map(doc => (
              <Card key={doc.id} style={{ marginBottom: 10, opacity: doc.locked ? 0.6 : 1, overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: expandedDoc === doc.id ? `1px solid ${C.gray100}` : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: doc.locked ? C.gray100 : C.blueSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{doc.locked ? "🔒" : "📄"}</div>
                    <div><div style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>{doc.name}</div><div style={{ fontSize: 11, color: C.gray400, marginTop: 1 }}>{doc.locked ? "Will be generated when requirements are met" : doc.status === "review_needed" ? "Review needed" : "Ready"}</div></div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {doc.status === "review_needed" && <Badge label="Review Needed" color={C.amber} bg={C.amberSoft} border={C.amberBorder} />}
                    {doc.status === "ready" && <Badge label="Ready" color={C.green} bg={C.greenSoft} border={C.greenBorder} />}
                    {!doc.locked && <Btn small variant="secondary" onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}>{expandedDoc === doc.id ? "Collapse" : "Preview"}</Btn>}
                  </div>
                </div>
                {expandedDoc === doc.id && !doc.locked && <div style={{ padding: "16px 20px", background: C.gray50, fontSize: 13, color: C.navyMid, lineHeight: 1.5 }}>{doc.preview}<div style={{ marginTop: 12, display: "flex", gap: 8 }}><Btn small variant="secondary">Download</Btn>{doc.status === "review_needed" && <Btn small onClick={() => { const fullDoc = DOCUMENTS.find(d => d.id === "ripc"); if (fullDoc) onViewDoc(fullDoc.id); }}>Review & Edit</Btn>}</div></div>}
                {doc.locked && <div style={{ padding: "14px 20px", background: C.gray50, fontSize: 13, color: C.gray500, lineHeight: 1.5 }}>{doc.preview}</div>}
              </Card>
            ))}
          </div>

          {/* Uploads */}
          <Card style={{ padding: "22px 24px", marginBottom: 18 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: C.gray500, textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 14px 0" }}>Documents to Upload</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {detail.uploads.map(u => {
                const uploaded = uploadedIds[u.id];
                return (
                  <div key={u.id} style={{ padding: "14px 16px", borderRadius: 10, border: `1.5px ${uploaded ? "solid" : "dashed"} ${uploaded ? C.greenBorder : u.critical ? C.blueBorder : C.gray300}`, background: uploaded ? C.greenSoft : C.white }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                          <span style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>{u.name}</span>
                          {u.required && <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 3, background: u.critical ? C.blue : C.gray500, color: C.white }}>REQUIRED</span>}
                        </div>
                        <div style={{ fontSize: 12, color: C.gray500, lineHeight: 1.35 }}>{u.desc}</div>
                        {uploaded && <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 8, fontSize: 12, color: C.green, fontWeight: 500 }}><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7L6 10L11 4" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>document.pdf · Uploaded just now</div>}
                      </div>
                      {!uploaded ? <Btn small variant={u.critical ? "primary" : "secondary"} onClick={() => setUploadedIds(p => ({ ...p, [u.id]: true }))}>Upload</Btn>
                      : <div style={{ display: "flex", gap: 6 }}><Btn small variant="secondary">View</Btn><Btn small variant="secondary" style={{ color: C.red, borderColor: C.redBorder }} onClick={() => setUploadedIds(p => { const n = { ...p }; delete n[u.id]; return n; })}>Remove</Btn></div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Next stage info */}
          {detail.nextInfo && (
            <div style={{ background: C.purpleSoft, border: `1px solid ${C.purpleBorder}`, borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>ℹ️</span>
              <div><div style={{ fontSize: 13, fontWeight: 600, color: C.purple, marginBottom: 3 }}>What happens next?</div><div style={{ fontSize: 13, color: C.navyMid, lineHeight: 1.5 }}>{detail.nextInfo}</div></div>
            </div>
          )}
        </div>

        {/* Right col */}
        <div>
          {/* Progress */}
          <Card style={{ padding: "22px 24px", marginBottom: 18 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 16px 0" }}>Progress</h3>
            <div style={{ position: "relative", paddingLeft: 20 }}>
              <div style={{ position: "absolute", left: 4.5, top: 4, bottom: 4, width: 2, background: C.gray200 }} />
              {detail.timeline.map((item, i) => (
                <div key={i} style={{ position: "relative", marginBottom: i < detail.timeline.length - 1 ? 16 : 0 }}>
                  <div style={{ width: 11, height: 11, borderRadius: "50%", position: "absolute", left: -20, top: 4, background: item.done ? C.green : item.current ? C.blue : C.gray300, border: `2px solid ${item.done ? C.greenBorder : item.current ? C.blueBorder : C.gray200}`, boxShadow: item.current ? `0 0 0 4px ${C.blueSoft}` : "none" }} />
                  <div style={{ fontSize: 13, color: item.done ? C.navy : item.current ? C.blue : C.gray400, fontWeight: item.current ? 600 : item.done ? 500 : 400 }}>{item.text}</div>
                  {item.date && <div style={{ fontSize: 11, color: C.gray400, marginTop: 1 }}>{item.date}</div>}
                  {item.current && <span style={{ display: "inline-block", marginTop: 4, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: C.blue, color: C.white }}>CURRENT</span>}
                </div>
              ))}
            </div>
          </Card>

          {/* White Glove */}
          <div style={{ background: `linear-gradient(135deg, ${C.navyMid}, ${C.blue})`, borderRadius: 12, padding: "22px 24px", boxShadow: "0 2px 8px rgba(30,64,175,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontSize: 18 }}>✨</span><span style={{ fontSize: 14, fontWeight: 700, color: C.white }}>White Glove</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}>RECOMMENDED</span><span style={{ fontSize: 16, fontWeight: 700, color: C.white }}>$199</span></div>
            </div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", margin: "0 0 14px 0", lineHeight: 1.4 }}>Let our team handle Stage {stageNum} for you.</p>
            <div style={{ display: "grid", gap: 6, marginBottom: 16 }}>
              {detail.wgFeatures.map((f, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: "rgba(255,255,255,0.9)" }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>{f}</div>)}
            </div>
            <button style={{ width: "100%", padding: "10px", fontSize: 13, fontWeight: 600, background: C.white, color: C.blue, border: "none", borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>Add White Glove →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════
function Sidebar({ activeTab, onTabChange }) {
  return (
    <div style={{ width: 210, background: C.white, borderRight: `1px solid ${C.gray200}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.gray200}`, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 26, height: 26, borderRadius: 6, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontSize: 13, fontWeight: 700 }}>G</div>
        <span style={{ fontSize: 15, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>Get More Hours</span>
      </div>
      <nav style={{ padding: "10px 8px", flex: 1 }}>
        <button onClick={() => onTabChange("overview")} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 10px", marginBottom: 2, borderRadius: 7, border: "none", background: activeTab === "overview" ? C.blueSoft : "transparent", color: activeTab === "overview" ? C.blue : C.gray700, fontWeight: activeTab === "overview" ? 600 : 400, fontSize: 13, cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>📊 Overview</button>

        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: C.gray400, padding: "12px 10px 4px" }}>Case Stages</div>
        {STAGES.map(s => {
          const isActive = activeTab === `stage${s.num}`;
          return (
            <button key={s.num} onClick={() => onTabChange(`stage${s.num}`)} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 10px", marginBottom: 2, borderRadius: 7, border: "none", background: isActive ? C.blueSoft : "transparent", color: isActive ? C.blue : C.gray700, fontWeight: isActive ? 600 : 400, fontSize: 13, cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: s.status === "in_progress" ? C.blue : C.gray200, color: s.status === "in_progress" ? C.white : C.gray400, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{s.num}</div>
              <div><div>{s.title}</div><div style={{ fontSize: 10, color: s.color, fontWeight: 600, marginTop: 1 }}>{s.statusLabel}</div></div>
            </button>
          );
        })}

        <div style={{ height: 1, background: C.gray200, margin: "8px 10px" }} />
        {[{ id: "documents", label: "All Documents", icon: "📁" }, { id: "billing", label: "Billing", icon: "💳" }, { id: "profile", label: "Profile", icon: "👤" }].map(t => (
          <button key={t.id} onClick={() => onTabChange(t.id)} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 10px", marginBottom: 2, borderRadius: 7, border: "none", background: activeTab === t.id ? C.blueSoft : "transparent", color: activeTab === t.id ? C.blue : C.gray700, fontWeight: activeTab === t.id ? 600 : 400, fontSize: 13, cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}><span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}</button>
        ))}
      </nav>
      <div style={{ padding: "12px 14px", borderTop: `1px solid ${C.gray200}` }}>
        <div style={{ background: C.blueSoft, borderRadius: 8, padding: "10px 12px", border: `1px solid ${C.blueLight}` }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: C.navy, margin: "0 0 2px 0" }}>Need help?</p>
          <a href="tel:2125550123" style={{ fontSize: 12, fontWeight: 600, color: C.blue, textDecoration: "none" }}>(212) 555-0123</a>
        </div>
      </div>
      <div style={{ padding: "10px 14px", borderTop: `1px solid ${C.gray200}`, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.blueSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: C.blue }}>JD</div>
        <div><div style={{ fontSize: 12, fontWeight: 500, color: C.navy }}>Jane Doe</div><div style={{ fontSize: 10, color: C.gray400 }}>jane@example.com</div></div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════
export default function ClientDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [tasks, setTasks] = useState(TASKS);
  const [viewingDocId, setViewingDocId] = useState(null);

  const toggleTask = id => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const viewingDoc = viewingDocId ? DOCUMENTS.find(d => d.id === viewingDocId) : null;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap" rel="stylesheet" />
    <div style={{ minHeight: "100vh", background: C.gray50, fontFamily: "'Outfit', sans-serif", display: "flex" }}>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ background: C.white, borderBottom: `1px solid ${C.gray200}`, padding: "16px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>Welcome back, Jane</h1>
            <p style={{ fontSize: 13, color: C.gray500, margin: "3px 0 0 0" }}>Your case is in <span style={{ fontWeight: 600, color: C.blue }}>Stage 1 — Request for Increase</span></p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="secondary" small><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> Upload</Btn>
            <Btn small onClick={() => setViewingDocId("ripc")}>View My Letters</Btn>
          </div>
        </div>
        <div style={{ padding: "22px 28px", maxWidth: 1060 }}>
          {activeTab === "overview" && <OverviewTab tasks={tasks} onToggleTask={toggleTask} onViewDoc={setViewingDocId} onGoToStage={n => setActiveTab(`stage${n}`)} />}
          {activeTab === "stage1" && <StageTab stageNum={1} onViewDoc={setViewingDocId} />}
          {activeTab === "stage2" && <StageTab stageNum={2} onViewDoc={setViewingDocId} />}
          {activeTab === "stage3" && <StageTab stageNum={3} onViewDoc={setViewingDocId} />}
          {activeTab === "documents" && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 16px 0" }}>All Documents</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {DOCUMENTS.map(doc => (
                  <Card key={doc.id} style={{ padding: "18px 20px", cursor: "pointer" }} onClick={() => setViewingDocId(doc.id)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 8, background: doc.type === "generated" ? C.blueSoft : C.gray100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{doc.type === "generated" ? "📄" : "📎"}</div>
                      <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>{doc.name}</div><div style={{ fontSize: 11, color: C.gray400, marginTop: 1 }}>Stage {doc.stage} · {doc.date}</div></div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      {doc.status === "review_needed" ? <Badge label="Review Needed" color={C.amber} bg={C.amberSoft} border={C.amberBorder} /> : doc.status === "ready" ? <Badge label="Ready" color={C.green} bg={C.greenSoft} border={C.greenBorder} /> : <Badge label="Uploaded" color={C.blue} bg={C.blueSoft} border={C.blueBorder} />}
                      <span style={{ fontSize: 11, color: C.gray400 }}>v{doc.version} · {doc.comments?.length || 0} comments</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {(activeTab === "billing" || activeTab === "profile") && (
            <Card style={{ padding: 48, textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>{activeTab === "billing" ? "💳" : "👤"}</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: C.navy, margin: "0 0 6px 0" }}>{activeTab === "billing" ? "Billing" : "Profile"}</h3>
              <p style={{ fontSize: 14, color: C.gray500 }}>Available in the full application.</p>
            </Card>
          )}
        </div>
      </div>
      {viewingDoc && <DocViewer doc={viewingDoc} onClose={() => setViewingDocId(null)} />}
    </div>
    </>
  );
}
