import { useState } from "react";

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

const STAGE_LABELS = { 1: "Request for Increase", 2: "Internal Appeal", 3: "Fair Hearing" };
const STATUS_MAP = {
  pending: { label: "Pending", color: C.gray400, bg: C.gray100, border: C.gray200 },
  in_progress: { label: "In Progress", color: C.amber, bg: C.amberSoft, border: C.amberBorder },
  submitted: { label: "Submitted", color: C.blue, bg: C.blueSoft, border: C.blueBorder },
  responded: { label: "Responded", color: C.purple, bg: C.purpleSoft, border: C.purpleBorder },
  complete: { label: "Complete", color: C.green, bg: C.greenSoft, border: C.greenBorder },
};

const CLIENTS = [
  { id: 1, name: "Jane Doe", caseId: "GMH-2026-0847", stage: 1, status: "in_progress", mltc: "Healthfirst", current: 6, requested: 12, days: 7, tier: "self", created: "Mar 28", lastActive: "2 hrs ago", reviewCount: 1, email: "jane@example.com", phone: "(212) 555-0847", borough: "Brooklyn",
    conditions: ["Alzheimer's", "Arthritis", "Fall Risk", "Incontinence"],
    docs: [
      { id: "d1", name: "Request for Increase Letter", type: "generated", status: "review_needed", date: "Mar 28", stage: 1, fmt: "letter",
        content: "March 28, 2026\n\nHealthfirst MLTC\nCare Management Department\nRe: Jane Doe — Request for Increase in Plan of Care\n\nDear Case Manager,\n\nI am writing to formally request an increase in my current Plan of Care (POC) hours. I am currently authorized for 6 hours per day, 5 days per week, through Healthfirst MLTC. Due to significant and ongoing changes in my health and functional abilities, I am requesting an increase to 12 hours per day, 7 days per week.\n\nCURRENT MEDICAL CONDITIONS\n\nI have been diagnosed with the following conditions:\n\n• Alzheimer's Disease / Dementia\n• Arthritis / Joint Problems\n• Fall Risk / Balance Issues\n• Incontinence\n\nThese conditions have worsened in recent months. Since my fall and hospitalization in January 2026, my functional abilities have declined significantly.\n\nMy physician, Dr. Sarah Chen, has provided a Letter of Medical Necessity (LOMN) supporting this request.\n\nSincerely,\nJane Doe" },
      { id: "d2", name: "LOMN Template", type: "generated", status: "ready", date: "Mar 28", stage: 1, fmt: "letter" },
      { id: "d3", name: "LOMN (Dr. Chen)", type: "uploaded", status: "uploaded", date: "Mar 31", stage: 1, fmt: "pdf" },
      { id: "d4", name: "Hospital Discharge Summary", type: "uploaded", status: "uploaded", date: "Mar 31", stage: 1, fmt: "pdf" },
    ],
    notes: [
      { id: 1, date: "Mar 31, 4:20 PM", text: "LOMN from Dr. Chen looks solid. All ADLs covered. Ready to submit package." },
      { id: 2, date: "Mar 29, 11:00 AM", text: "Client completed intake. Strong case — multiple falls, Alzheimer's diagnosis, 4 ADLs needing full help." },
    ],
    billing: [{ stage: 1, amount: 99, paid: true, date: "Mar 28" }],
  },
  { id: 2, name: "Robert Martinez", caseId: "GMH-2026-0851", stage: 2, status: "in_progress", mltc: "Fidelis Care", current: 4, requested: 10, days: 7, tier: "wg", created: "Mar 15", lastActive: "1 day ago", reviewCount: 2, email: "rmartinez@email.com", phone: "(718) 555-3321", borough: "Queens",
    conditions: ["Parkinson's", "Diabetes", "Depression", "Fall Risk"],
    docs: [
      { id: "d5", name: "Request for Increase Letter", type: "generated", status: "ready", date: "Mar 16", stage: 1, fmt: "letter" },
      { id: "d6", name: "IAD from Fidelis", type: "uploaded", status: "uploaded", date: "Apr 5", stage: 2, fmt: "pdf" },
      { id: "d7", name: "Internal Appeal Letter", type: "generated", status: "review_needed", date: "Apr 6", stage: 2, fmt: "letter",
        content: "April 6, 2026\n\nFidelis Care at Home\nAppeals Department\nRe: Robert Martinez — Internal Appeal of Initial Adverse Determination\n\nDear Appeals Department,\n\nI am writing to formally appeal the Initial Adverse Determination (IAD) dated April 5, 2026, in which Fidelis Care denied my request for an increase from 4 hours/day to 10 hours/day, 7 days/week.\n\nThe IAD states that current hours are sufficient. I respectfully disagree for the following reasons:\n\n1. The determination does not account for my Parkinson's-related mobility decline\n2. The assessment underestimates my ADL dependencies\n3. There is no weekend coverage despite documented fall risk\n\nI request reconsideration and authorization of the requested increase.\n\nSincerely,\nRobert Martinez" },
      { id: "d8", name: "Updated LOMN", type: "uploaded", status: "review_needed", date: "Apr 7", stage: 2, fmt: "pdf" },
    ],
    notes: [
      { id: 3, date: "Apr 6, 10:00 AM", text: "IAD uploaded. Appeal letter generated. Need to review updated LOMN before submitting. White glove — we handle submission." },
    ],
    billing: [{ stage: 1, amount: 99, paid: true, date: "Mar 15" }, { stage: 1, amount: 199, paid: true, date: "Mar 15", note: "White Glove" }, { stage: 2, amount: 149, paid: true, date: "Apr 5" }, { stage: 2, amount: 199, paid: true, date: "Apr 5", note: "White Glove" }],
  },
  { id: 3, name: "Patricia Williams", caseId: "GMH-2026-0839", stage: 3, status: "in_progress", mltc: "UnitedHealthcare", current: 8, requested: 16, days: 7, tier: "wg", created: "Feb 20", lastActive: "3 hrs ago", reviewCount: 0, email: "pwilliams@email.com", phone: "(347) 555-9012", borough: "Bronx",
    conditions: ["Stroke", "Heart Disease", "Mobility Impairment", "Vision Loss"],
    docs: [
      { id: "d9", name: "Memo of Law", type: "generated", status: "ready", date: "Apr 10", stage: 3, fmt: "letter" },
      { id: "d10", name: "UAS Report", type: "uploaded", status: "uploaded", date: "Apr 8", stage: 3, fmt: "pdf" },
      { id: "d11", name: "Fair Hearing Request", type: "generated", status: "ready", date: "Apr 1", stage: 3, fmt: "letter" },
    ],
    notes: [
      { id: 4, date: "Apr 10, 2:30 PM", text: "Memo of Law finalized. UAS has favorable data points — high cognitive/physical dependency scores. Hearing scheduled May 15." },
    ],
    billing: [{ stage: 1, amount: 99, paid: true, date: "Feb 20" }, { stage: 2, amount: 149, paid: true, date: "Mar 10" }, { stage: 3, amount: 299, paid: true, date: "Apr 1" }, { stage: 3, amount: 199, paid: true, date: "Apr 1", note: "White Glove" }],
  },
  { id: 4, name: "Linda Chen", caseId: "GMH-2026-0862", stage: 1, status: "pending", mltc: "Elderplan", current: 4, requested: 8, days: 5, tier: "self", created: "Apr 1", lastActive: "5 hrs ago", reviewCount: 0, email: "lchen@email.com", phone: "(212) 555-6677", borough: "Manhattan",
    conditions: ["COPD", "Arthritis", "Chronic Pain"],
    docs: [{ id: "d12", name: "Request for Increase Letter", type: "generated", status: "ready", date: "Apr 1", stage: 1, fmt: "letter" }],
    notes: [], billing: [{ stage: 1, amount: 99, paid: true, date: "Apr 1" }],
  },
  { id: 5, name: "James Thompson", caseId: "GMH-2026-0855", stage: 2, status: "submitted", mltc: "VNS Health", current: 6, requested: 12, days: 7, tier: "self", created: "Mar 10", lastActive: "2 days ago", reviewCount: 0, email: "jthompson@email.com", phone: "(917) 555-4488", borough: "Staten Island",
    conditions: ["Kidney Disease", "Diabetes", "Hearing Loss", "Mobility Impairment"],
    docs: [], notes: [{ id: 5, date: "Apr 2", text: "Appeal submitted by client. Awaiting MLTC response — 30-60 day window." }],
    billing: [{ stage: 1, amount: 99, paid: true, date: "Mar 10" }, { stage: 2, amount: 149, paid: true, date: "Mar 28" }],
  },
];

// ─── Shared Components (same as client dashboard) ───
function Badge({ label, color, bg, border }) {
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: bg, color, border: `1px solid ${border}`, whiteSpace: "nowrap" }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />{label}</span>;
}
function Btn({ children, onClick, variant = "primary", small, full, style: s }) {
  const v = { primary: { background: C.blue, color: C.white, border: "none" }, secondary: { background: C.white, color: C.gray700, border: `1px solid ${C.gray300}` }, success: { background: C.green, color: C.white, border: "none" } };
  return <button onClick={onClick} style={{ padding: small ? "5px 12px" : "8px 18px", fontSize: small ? 12 : 13, fontWeight: 600, borderRadius: 6, cursor: "pointer", fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5, width: full ? "100%" : "auto", transition: "all 0.15s", ...v[variant], ...s }}>{children}</button>;
}
function Card({ children, style: s }) {
  return <div style={{ background: C.white, border: `1px solid ${C.gray200}`, borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.04)", ...s }}>{children}</div>;
}

// ═══════════════════════════════════════════
// SIDEBAR (same white style as client)
// ═══════════════════════════════════════════
function Sidebar({ activeTab, onTabChange }) {
  const tabs = [
    { id: "overview", label: "Dashboard", icon: "📊" },
    { id: "clients", label: "All Clients", icon: "👥" },
    { id: "billing", label: "Billing", icon: "💳" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];
  return (
    <div style={{ width: 210, background: C.white, borderRight: `1px solid ${C.gray200}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.gray200}`, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 26, height: 26, borderRadius: 6, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontSize: 13, fontWeight: 700 }}>G</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>Get More Hours</div>
          <div style={{ fontSize: 10, color: C.gray400 }}>Admin</div>
        </div>
      </div>
      <nav style={{ padding: "10px 8px", flex: 1 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => onTabChange(t.id)} style={{
            display: "flex", alignItems: "center", gap: 9, width: "100%",
            padding: "9px 10px", marginBottom: 2, borderRadius: 7, border: "none",
            background: activeTab === t.id ? C.blueSoft : "transparent",
            color: activeTab === t.id ? C.blue : C.gray700,
            fontWeight: activeTab === t.id ? 600 : 400,
            fontSize: 13, cursor: "pointer", textAlign: "left", fontFamily: "inherit",
          }}><span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}</button>
        ))}
      </nav>
      <div style={{ padding: "10px 14px", borderTop: `1px solid ${C.gray200}`, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.blueSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: C.blue }}>A</div>
        <div><div style={{ fontSize: 12, fontWeight: 500, color: C.navy }}>Admin</div><div style={{ fontSize: 10, color: C.gray400 }}>admin@getmorehours.com</div></div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// OVERVIEW
// ═══════════════════════════════════════════
function Overview({ clients, onSelectClient }) {
  const totalRev = clients.reduce((s, c) => s + c.billing.reduce((a, b) => a + b.amount, 0), 0);
  const wgClients = clients.filter(c => c.tier === "wg");
  const docsToReview = clients.reduce((s, c) => s + c.reviewCount, 0);

  return (
    <div>
      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Active Cases", value: clients.length, icon: "📋", highlight: false },
          { label: "Docs to Review", value: docsToReview, icon: "📄", highlight: docsToReview > 0 },
          { label: "White Glove", value: wgClients.length, icon: "✨", highlight: false },
          { label: "Revenue (MTD)", value: `$${totalRev.toLocaleString()}`, icon: "💰", highlight: false },
        ].map(s => (
          <Card key={s.label} style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: C.gray500, textTransform: "uppercase", letterSpacing: "0.04em" }}>{s.label}</span>
              <span style={{ fontSize: 16 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.highlight ? C.amber : C.navy }}>{s.value}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18 }}>
        {/* Client table */}
        <Card style={{ overflow: "hidden" }}>
          <div style={{ padding: "16px 22px", borderBottom: `1px solid ${C.gray200}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>All Cases</h3>
            <input placeholder="Search clients..." style={{ padding: "6px 12px", fontSize: 12, border: `1px solid ${C.gray300}`, borderRadius: 6, outline: "none", width: 180, fontFamily: "inherit" }}
              onFocus={e => { e.target.style.borderColor = C.blue; e.target.style.boxShadow = `0 0 0 3px ${C.blueSoft}`; }}
              onBlur={e => { e.target.style.borderColor = C.gray300; e.target.style.boxShadow = "none"; }} />
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.gray200}` }}>
                {["Client", "Stage", "Status", "MLTC", "Hours", "Tier", "Activity"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 11, fontWeight: 600, color: C.gray500, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map(c => {
                const sm = STATUS_MAP[c.status];
                return (
                  <tr key={c.id} onClick={() => onSelectClient(c.id)} style={{ borderBottom: `1px solid ${C.gray100}`, cursor: "pointer", transition: "background 0.1s" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.gray50}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: C.gray400 }}>{c.caseId}</div>
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.navy }}>Stage {c.stage}</td>
                    <td style={{ padding: "12px 14px" }}><Badge label={sm.label} color={sm.color} bg={sm.bg} border={sm.border} /></td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.gray700 }}>{c.mltc}</td>
                    <td style={{ padding: "12px 14px", fontSize: 12, fontWeight: 500, color: C.navy }}>{c.current}→{c.requested}</td>
                    <td style={{ padding: "12px 14px" }}>
                      {c.tier === "wg"
                        ? <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: C.purpleSoft, color: C.purple }}>✨ White Glove</span>
                        : <span style={{ fontSize: 11, color: C.gray400 }}>Self-serve</span>}
                    </td>
                    <td style={{ padding: "12px 14px", fontSize: 12, color: C.gray500 }}>{c.lastActive}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {/* Right column */}
        <div>
          {/* White Glove queue */}
          <Card style={{ padding: "18px 20px", marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 12px 0" }}>✨ White Glove Queue</h3>
            {wgClients.map(c => (
              <div key={c.id} onClick={() => onSelectClient(c.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.gray100}`, cursor: "pointer" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.blueSoft, color: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{c.name.split(" ").map(n => n[0]).join("")}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: C.gray400 }}>Stage {c.stage} · {c.lastActive}</div>
                </div>
                {c.reviewCount > 0 && <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 10, background: C.amber, color: C.white }}>{c.reviewCount}</span>}
              </div>
            ))}
          </Card>

          {/* Docs to review */}
          <Card style={{ padding: "18px 20px", marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 12px 0" }}>📄 Docs to Review</h3>
            {clients.filter(c => c.reviewCount > 0).length === 0 ? (
              <p style={{ fontSize: 13, color: C.gray400, margin: 0 }}>All caught up!</p>
            ) : clients.filter(c => c.reviewCount > 0).map(c => (
              <div key={c.id} onClick={() => onSelectClient(c.id)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.gray100}`, cursor: "pointer" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: C.gray400 }}>{c.reviewCount} doc{c.reviewCount > 1 ? "s" : ""}</div>
                </div>
                <Badge label="Review" color={C.amber} bg={C.amberSoft} border={C.amberBorder} />
              </div>
            ))}
          </Card>

          {/* Stage breakdown */}
          <Card style={{ padding: "18px 20px" }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 12px 0" }}>Stage Breakdown</h3>
            {[1, 2, 3].map(s => {
              const count = clients.filter(c => c.stage === s).length;
              return (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${C.gray100}` }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: C.blueSoft, color: C.blue, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{s}</div>
                  <span style={{ flex: 1, fontSize: 13, color: C.navy }}>{STAGE_LABELS[s]}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>{count}</span>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// CLIENT DETAIL
// ═══════════════════════════════════════════
function ClientDetail({ client, onBack, onViewDoc }) {
  const [newNote, setNewNote] = useState("");
  const [notes, setNotes] = useState(client.notes);
  const sm = STATUS_MAP[client.status];
  const totalPaid = client.billing.reduce((a, b) => a + b.amount, 0);

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes([{ id: Date.now(), date: "Just now", text: newNote }, ...notes]);
    setNewNote("");
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
        <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", fontSize: 13, color: C.gray700, background: C.white, border: `1px solid ${C.gray300}`, borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 3L5 7L9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          All Cases
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>{client.name}</h2>
            <Badge label={`Stage ${client.stage} · ${sm.label}`} color={sm.color} bg={sm.bg} border={sm.border} />
            {client.tier === "wg" && <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: C.purpleSoft, color: C.purple }}>✨ White Glove</span>}
          </div>
          <div style={{ fontSize: 12, color: C.gray400, marginTop: 3 }}>{client.caseId} · {client.borough}, NY · Last active {client.lastActive}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18 }}>
        <div>
          {/* Case info */}
          <Card style={{ padding: "20px 24px", marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 14px 0" }}>Case Details</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px 20px" }}>
              {[
                { l: "MLTC", v: client.mltc }, { l: "Current Hours", v: `${client.current} hrs/day` }, { l: "Requesting", v: `${client.requested} hrs/day, ${client.days}d/wk` },
                { l: "Phone", v: client.phone }, { l: "Email", v: client.email }, { l: "Created", v: client.created },
              ].map(r => (
                <div key={r.l}>
                  <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", color: C.gray400, marginBottom: 3 }}>{r.l}</div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{r.v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", color: C.gray400, marginBottom: 6 }}>Conditions</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {client.conditions.map(c => <span key={c} style={{ padding: "3px 10px", background: C.blueSoft, color: C.blue, borderRadius: 5, fontSize: 12, fontWeight: 500 }}>{c}</span>)}
              </div>
            </div>
          </Card>

          {/* Documents */}
          <Card style={{ padding: "20px 24px", marginBottom: 14 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 14px 0" }}>Documents ({client.docs.length})</h3>
            {client.docs.length === 0 ? (
              <p style={{ fontSize: 13, color: C.gray400, margin: 0 }}>No documents yet.</p>
            ) : client.docs.map(doc => (
              <div key={doc.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.gray100}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 6, background: doc.type === "generated" ? C.blueSoft : C.gray100, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{doc.type === "generated" ? "📄" : "📎"}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{doc.name}</div>
                  <div style={{ fontSize: 11, color: C.gray400 }}>Stage {doc.stage} · {doc.date}</div>
                </div>
                {doc.status === "review_needed" && <Badge label="Review Needed" color={C.amber} bg={C.amberSoft} border={C.amberBorder} />}
                <Btn small variant="secondary" onClick={() => onViewDoc(doc)}>View</Btn>
              </div>
            ))}
          </Card>

          {/* Billing */}
          <Card style={{ padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>Billing</h3>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.green }}>Total: ${totalPaid}</span>
            </div>
            {client.billing.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.gray100}` }}>
                <div>
                  <span style={{ fontSize: 13, color: C.navy }}>Stage {b.stage}</span>
                  {b.note && <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 600, padding: "1px 6px", borderRadius: 3, background: C.purpleSoft, color: C.purple }}>{b.note}</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>${b.amount}</span>
                  <Badge label="Paid" color={C.green} bg={C.greenSoft} border={C.greenBorder} />
                </div>
              </div>
            ))}
          </Card>
        </div>

        {/* CRM Notes */}
        <Card style={{ padding: "20px 22px", alignSelf: "start" }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 14px 0" }}>CRM Notes</h3>
          <div style={{ marginBottom: 16 }}>
            <textarea value={newNote} onChange={e => setNewNote(e.target.value)} placeholder="Add a note about this case..." rows={3} style={{ width: "100%", padding: "9px 12px", fontSize: 13, border: `1px solid ${C.gray300}`, borderRadius: 8, outline: "none", resize: "vertical", fontFamily: "inherit", color: C.navy, lineHeight: 1.4, boxSizing: "border-box" }}
              onFocus={e => { e.target.style.borderColor = C.blue; e.target.style.boxShadow = `0 0 0 3px ${C.blueSoft}`; }}
              onBlur={e => { e.target.style.borderColor = C.gray300; e.target.style.boxShadow = "none"; }} />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}><Btn small onClick={addNote}>Add Note</Btn></div>
          </div>
          {notes.map(n => (
            <div key={n.id} style={{ padding: "12px 0", borderTop: `1px solid ${C.gray100}` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>Admin</span>
                <span style={{ fontSize: 11, color: C.gray400 }}>{n.date}</span>
              </div>
              <p style={{ fontSize: 13, color: C.navyMid, margin: 0, lineHeight: 1.5 }}>{n.text}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// ADMIN DOC VIEWER
// ═══════════════════════════════════════════
function AdminDocViewer({ doc, clientName, onClose }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(doc.content || "");
  const [reviewed, setReviewed] = useState(false);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", background: C.gray50 }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px", background: C.white, borderBottom: `1px solid ${C.gray200}`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", fontSize: 13, fontWeight: 500, color: C.gray700, background: C.white, border: `1px solid ${C.gray300}`, borderRadius: 6, cursor: "pointer", fontFamily: "inherit" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 3L5 7L9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Back
          </button>
          <div style={{ width: 1, height: 24, background: C.gray200 }} />
          <span style={{ fontSize: 12, fontWeight: 500, color: C.gray500 }}>Client: <b style={{ color: C.navy }}>{clientName}</b></span>
          <div style={{ width: 1, height: 24, background: C.gray200 }} />
          <h2 style={{ fontSize: 15, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>{doc.name}</h2>
          {doc.status === "review_needed" && !reviewed && <Badge label="Review Needed" color={C.amber} bg={C.amberSoft} border={C.amberBorder} />}
          {(doc.status !== "review_needed" || reviewed) && <Badge label={reviewed ? "Reviewed" : doc.status === "ready" ? "Ready" : "Uploaded"} color={C.green} bg={C.greenSoft} border={C.greenBorder} />}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Btn small variant="secondary">Download</Btn>
          <Btn small variant="secondary">Print</Btn>
          {!reviewed && <Btn small variant="success" onClick={() => setReviewed(true)}>✓ Mark Reviewed</Btn>}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Content */}
        {doc.fmt === "pdf" ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", background: C.gray100 }}>
            <div style={{ padding: "8px 16px", background: C.gray700, display: "flex", justifyContent: "center" }}>
              <span style={{ fontSize: 13, color: C.white }}>Page 1 of 2</span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 32 }}>
              <div style={{ width: 520, minHeight: 640, background: C.white, borderRadius: 2, boxShadow: "0 4px 20px rgba(0,0,0,0.15)", padding: "52px 48px", position: "relative" }}>
                <div style={{ textAlign: "center", marginBottom: 24, paddingBottom: 16, borderBottom: `2px solid ${C.blue}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.blue, letterSpacing: "0.1em", textTransform: "uppercase" }}>Uploaded Document</div>
                  <div style={{ fontSize: 10, color: C.gray500, marginTop: 4 }}>{doc.name}</div>
                </div>
                <div style={{ fontSize: 11, color: C.navyMid, lineHeight: 1.65 }}>
                  <p style={{ margin: "0 0 10px" }}>This is a simulated view of the uploaded PDF.</p>
                  <p style={{ margin: "0 0 10px" }}>In production, the full PDF renders here with page navigation, zoom, and text selection.</p>
                  <p style={{ margin: 0 }}>OCR processing has extracted all text for AI analysis.</p>
                </div>
                <div style={{ position: "absolute", top: 12, right: 12, padding: "3px 8px", borderRadius: 4, background: C.greenSoft, border: `1px solid ${C.greenBorder}`, fontSize: 10, fontWeight: 600, color: C.green }}>✓ OCR Processed</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", background: C.white, borderBottom: `1px solid ${C.gray200}` }}>
              <div style={{ display: "flex", gap: 4 }}>
                {editing ? (
                  <>
                    {["Bold", "Italic"].map(b => <button key={b} style={{ padding: "4px 10px", fontSize: 12, background: C.gray50, color: C.gray700, border: `1px solid ${C.gray200}`, borderRadius: 4, cursor: "pointer", fontFamily: "inherit" }}>{b}</button>)}
                    <div style={{ width: 1, background: C.gray200, margin: "0 4px" }} />
                    <button style={{ padding: "4px 10px", fontSize: 12, background: C.blueSoft, color: C.blue, border: `1px solid ${C.blueLight}`, borderRadius: 4, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>🤖 Regenerate</button>
                  </>
                ) : (
                  <span style={{ fontSize: 13, color: C.gray400 }}>Read-only · Click Edit to modify</span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {editing && <span style={{ fontSize: 12, color: C.gray400 }}>{content.split(/\s+/).filter(Boolean).length} words</span>}
                <Btn small variant={editing ? "success" : "primary"} onClick={() => setEditing(!editing)}>{editing ? "✓ Save" : "Edit Letter"}</Btn>
              </div>
            </div>
            <div style={{ flex: 1, overflow: "auto", display: "flex", justifyContent: "center", padding: "28px 24px", background: C.gray50 }}>
              <div style={{ width: "100%", maxWidth: 620, background: C.white, borderRadius: 2, boxShadow: "0 2px 12px rgba(0,0,0,0.08)", padding: "48px 56px", minHeight: 500 }}>
                {editing ? (
                  <textarea value={content} onChange={e => setContent(e.target.value)} style={{ width: "100%", minHeight: 450, border: "none", outline: "none", resize: "none", fontSize: 14, lineHeight: 1.75, color: C.navyMid, fontFamily: "Georgia, serif", background: "transparent", boxSizing: "border-box" }} />
                ) : (
                  <div style={{ fontSize: 14, lineHeight: 1.75, color: C.navyMid, fontFamily: "Georgia, serif", whiteSpace: "pre-wrap" }}>{content}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Side panel */}
        <div style={{ width: 280, background: C.white, borderLeft: `1px solid ${C.gray200}`, padding: 18, overflow: "auto", flexShrink: 0 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: C.navy, margin: "0 0 12px 0" }}>Document Info</h4>
          {[
            { l: "Type", v: doc.type === "generated" ? "AI Generated" : "Uploaded" },
            { l: "Stage", v: `Stage ${doc.stage}` },
            { l: "Date", v: doc.date },
            { l: "Format", v: doc.fmt.toUpperCase() },
          ].map(r => (
            <div key={r.l} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${C.gray100}` }}>
              <span style={{ fontSize: 12, color: C.gray500 }}>{r.l}</span>
              <span style={{ fontSize: 12, fontWeight: 500, color: C.navy }}>{r.v}</span>
            </div>
          ))}
          {doc.type === "uploaded" && (
            <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 8, background: C.greenSoft, border: `1px solid ${C.greenBorder}` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.green }}>✓ OCR Complete</div>
              <div style={{ fontSize: 11, color: C.navyMid, marginTop: 2 }}>Text extracted for AI analysis.</div>
            </div>
          )}
          <div style={{ marginTop: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: C.navy, margin: "0 0 8px 0" }}>Internal Note</h4>
            <textarea placeholder="Add internal note about this document..." rows={3} style={{ width: "100%", padding: "8px 10px", fontSize: 12, border: `1px solid ${C.gray300}`, borderRadius: 6, outline: "none", resize: "vertical", fontFamily: "inherit", color: C.navy, boxSizing: "border-box" }}
              onFocus={e => { e.target.style.borderColor = C.blue; e.target.style.boxShadow = `0 0 0 3px ${C.blueSoft}`; }}
              onBlur={e => { e.target.style.borderColor = C.gray300; e.target.style.boxShadow = "none"; }} />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}><Btn small>Save Note</Btn></div>
          </div>
          <div style={{ marginTop: 20, display: "grid", gap: 8 }}>
            <Btn variant="secondary" full>Download PDF</Btn>
            <Btn variant="secondary" full>Print</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════
export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [clientId, setClientId] = useState(null);
  const [viewDoc, setViewDoc] = useState(null);
  const [viewDocClient, setViewDocClient] = useState("");

  const client = clientId ? CLIENTS.find(c => c.id === clientId) : null;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap" rel="stylesheet" />
    <div style={{ minHeight: "100vh", background: C.gray50, fontFamily: "'Outfit', sans-serif", display: "flex" }}>
      <Sidebar activeTab={tab} onTabChange={t => { setTab(t); if (t !== "clients") setClientId(null); }} />
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ background: C.white, borderBottom: `1px solid ${C.gray200}`, padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 18, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: 0 }}>
            {tab === "overview" && "Dashboard"}
            {tab === "clients" && (client ? client.name : "All Clients")}
            {tab === "billing" && "Billing"}
            {tab === "settings" && "Settings"}
          </h1>
          <span style={{ fontSize: 12, color: C.gray400 }}>Last updated: just now</span>
        </div>
        <div style={{ padding: "22px 28px", maxWidth: 1100 }}>
          {(tab === "overview" || (tab === "clients" && !client)) && (
            <Overview clients={CLIENTS} onSelectClient={id => { setClientId(id); setTab("clients"); }} />
          )}
          {tab === "clients" && client && (
            <ClientDetail client={client} onBack={() => setClientId(null)} onViewDoc={doc => { setViewDoc(doc); setViewDocClient(client.name); }} />
          )}
          {(tab === "billing" || tab === "settings") && (
            <Card style={{ padding: 48, textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>{tab === "billing" ? "💳" : "⚙️"}</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 6px 0" }}>{tab === "billing" ? "Billing Overview" : "Settings"}</h3>
              <p style={{ fontSize: 14, color: C.gray500 }}>Full {tab} management available in production.</p>
            </Card>
          )}
        </div>
      </div>
      {viewDoc && <AdminDocViewer doc={viewDoc} clientName={viewDocClient} onClose={() => setViewDoc(null)} />}
    </div>
    </>
  );
}
