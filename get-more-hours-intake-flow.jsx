import { useState, useEffect, useRef } from "react";

// ─── Colors matched to get-more-hours.vercel.app ───
const C = {
  blue: "#1E40AF",
  blueHover: "#1E3A8A",
  blueSoft: "#EFF6FF",
  blueLight: "#DBEAFE",
  blueBorder: "#93C5FD",
  navy: "#0F172A",
  navyMid: "#1E293B",
  gray700: "#374151",
  gray500: "#6B7280",
  gray400: "#9CA3AF",
  gray300: "#D1D5DB",
  gray200: "#E5E7EB",
  gray100: "#F3F4F6",
  gray50: "#F9FAFB",
  white: "#FFFFFF",
  green: "#059669",
  greenSoft: "#ECFDF5",
  greenBorder: "#A7F3D0",
  amber: "#D97706",
  amberSoft: "#FFFBEB",
  amberBorder: "#FDE68A",
  red: "#DC2626",
  redSoft: "#FEF2F2",
  redBorder: "#FECACA",
};

const MEDICAL_CONDITIONS = [
  "Alzheimer's / Dementia", "Parkinson's Disease", "Stroke / Post-Stroke",
  "Heart Disease / CHF", "Diabetes", "COPD / Breathing Issues",
  "Arthritis / Joint Problems", "Cancer", "Kidney Disease / Dialysis",
  "Vision Loss / Blindness", "Hearing Loss", "Depression / Anxiety",
  "Fall Risk / Balance Issues", "Incontinence", "Chronic Pain",
  "Mobility Impairment", "Wound Care Needs", "Feeding Tube / Special Nutrition",
];

const ADL_CATEGORIES = [
  { id: "bathing", label: "Bathing & Showering", description: "Getting in/out of tub or shower, washing body", icon: "🚿" },
  { id: "dressing", label: "Getting Dressed", description: "Putting on and taking off clothes, shoes, buttons, zippers", icon: "👔" },
  { id: "toileting", label: "Toileting", description: "Getting to/from the toilet, cleaning oneself", icon: "🚽" },
  { id: "transferring", label: "Moving Around", description: "Getting in/out of bed, standing up from a chair, walking", icon: "🚶" },
  { id: "eating", label: "Eating & Drinking", description: "Feeding oneself, cutting food, holding utensils", icon: "🍽️" },
  { id: "medication", label: "Taking Medication", description: "Remembering, organizing, and taking prescribed medicines", icon: "💊" },
  { id: "housekeeping", label: "Light Housekeeping", description: "Tidying up, laundry, washing dishes", icon: "🏠" },
  { id: "cooking", label: "Meal Preparation", description: "Planning meals, cooking, using the kitchen safely", icon: "🍳" },
  { id: "shopping", label: "Shopping & Errands", description: "Getting groceries, picking up prescriptions", icon: "🛒" },
  { id: "transportation", label: "Transportation", description: "Getting to medical appointments, pharmacy, etc.", icon: "🚗" },
  { id: "communication", label: "Communication", description: "Using the phone, understanding conversations", icon: "📞" },
  { id: "supervision", label: "Safety & Supervision", description: "Wandering risk, leaving stove on, needs someone present", icon: "👁️" },
];

const ADL_LEVELS = [
  { value: "independent", label: "Can do alone", color: C.green, bg: C.greenSoft, border: C.greenBorder },
  { value: "some_help", label: "Needs some help", color: C.amber, bg: C.amberSoft, border: C.amberBorder },
  { value: "full_help", label: "Cannot do without help", color: C.red, bg: C.redSoft, border: C.redBorder },
];

const MLTC_OPTIONS = [
  { value: "aetna", label: "Aetna Better Health" },
  { value: "centerlight", label: "CenterLight Healthcare" },
  { value: "elderplan", label: "Elderplan" },
  { value: "fidelis", label: "Fidelis Care at Home" },
  { value: "guildnet", label: "GuildNet" },
  { value: "healthfirst", label: "Healthfirst" },
  { value: "independence", label: "Independence Care System" },
  { value: "molina", label: "Molina Healthcare" },
  { value: "senior_whole", label: "Senior Whole Health" },
  { value: "unitedhealth", label: "UnitedHealthcare" },
  { value: "vnsny", label: "VNS Health" },
  { value: "wellcare", label: "WellCare" },
  { value: "other", label: "Other" },
];

// ─── Shared Components ───

function ProgressBar({ step }) {
  const labels = ["Personal Info", "Medical History", "Daily Living", "Review"];
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        {labels.map((_, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < 3 ? 1 : "none" }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 600,
              background: i < step ? C.blue : i === step ? C.blue : C.gray200,
              color: i <= step ? C.white : C.gray500,
              transition: "all 0.35s ease", flexShrink: 0,
            }}>
              {i < step ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 8L7 11L12 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              ) : i + 1}
            </div>
            {i < 3 && (
              <div style={{ flex: 1, height: 2, margin: "0 8px", background: C.gray200, borderRadius: 1, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: i < step ? "100%" : "0%", background: C.blue, transition: "width 0.5s ease" }} />
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {labels.map((label, i) => (
          <span key={label} style={{
            fontSize: 12, fontWeight: i === step ? 600 : 400,
            color: i <= step ? C.navy : C.gray400,
            textAlign: "center", width: 80, transition: "all 0.3s ease",
          }}>{label}</span>
        ))}
      </div>
    </div>
  );
}

function Field({ label, hint, required, children, style: s }) {
  return (
    <div style={{ marginBottom: 22, ...s }}>
      <label style={{ display: "block", fontSize: 15, fontWeight: 500, color: C.navy, marginBottom: hint ? 2 : 6 }}>
        {label}{required && <span style={{ color: C.red, marginLeft: 3 }}>*</span>}
      </label>
      {hint && <p style={{ fontSize: 13, color: C.gray500, margin: "0 0 6px 0", lineHeight: 1.4 }}>{hint}</p>}
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "11px 14px", fontSize: 15,
  border: `1px solid ${C.gray300}`, borderRadius: 8, outline: "none",
  background: C.white, color: C.navy, boxSizing: "border-box",
  transition: "border-color 0.15s, box-shadow 0.15s",
  fontFamily: "inherit",
};
const focusIn = (e) => { e.target.style.borderColor = C.blue; e.target.style.boxShadow = `0 0 0 3px ${C.blueSoft}`; };
const focusOut = (e) => { e.target.style.borderColor = C.gray300; e.target.style.boxShadow = "none"; };

function Input({ value, onChange, placeholder, type = "text" }) {
  return <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} onFocus={focusIn} onBlur={focusOut} />;
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      ...inputStyle, cursor: "pointer", appearance: "none", color: value ? C.navy : C.gray400,
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
      backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center",
    }} onFocus={focusIn} onBlur={focusOut}>
      <option value="" disabled>{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Textarea({ value, onChange, placeholder, rows = 4 }) {
  return (
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{
      ...inputStyle, resize: "vertical", lineHeight: 1.5,
    }} onFocus={focusIn} onBlur={focusOut} />
  );
}

function Banner({ icon, children, variant = "blue" }) {
  const colors = {
    blue: { bg: C.blueSoft, border: `1px solid ${C.blueLight}` },
    amber: { bg: C.amberSoft, border: `1px solid ${C.amberBorder}` },
    green: { bg: C.greenSoft, border: `1px solid ${C.greenBorder}` },
  };
  const v = colors[variant];
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 16px", background: v.bg, border: v.border, borderRadius: 10, marginBottom: 24 }}>
      <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <p style={{ fontSize: 14, color: C.navyMid, margin: 0, lineHeight: 1.5 }}>{children}</p>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", disabled, style: s }) {
  const base = { padding: "12px 28px", fontSize: 15, fontWeight: 600, borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.15s", opacity: disabled ? 0.5 : 1, border: "none", fontFamily: "inherit" };
  const variants = {
    primary: { background: C.blue, color: C.white },
    secondary: { background: C.white, color: C.gray700, border: `1px solid ${C.gray300}` },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...s }}>{children}</button>;
}

function ConditionCard({ label, checked, onChange }) {
  return (
    <button onClick={onChange} style={{
      display: "flex", alignItems: "center", gap: 10, width: "100%",
      padding: "11px 14px", textAlign: "left", cursor: "pointer",
      background: checked ? C.blueSoft : C.white,
      border: `1px solid ${checked ? C.blueBorder : C.gray300}`,
      borderRadius: 8, transition: "all 0.15s", boxSizing: "border-box",
      fontFamily: "inherit",
    }}>
      <div style={{
        width: 20, height: 20, borderRadius: 4, flexShrink: 0,
        border: `2px solid ${checked ? C.blue : C.gray300}`,
        background: checked ? C.blue : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.15s",
      }}>
        {checked && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <span style={{ fontSize: 14, fontWeight: checked ? 500 : 400, color: C.navy }}>{label}</span>
    </button>
  );
}

function ADLCard({ adl, level, onLevelChange }) {
  return (
    <div style={{
      background: C.white, border: `1px solid ${level ? (ADL_LEVELS.find(l => l.value === level)?.border || C.gray200) : C.gray200}`,
      borderRadius: 10, padding: "16px 18px", transition: "all 0.2s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 20 }}>{adl.icon}</span>
        <span style={{ fontSize: 15, fontWeight: 600, color: C.navy }}>{adl.label}</span>
      </div>
      <p style={{ fontSize: 13, color: C.gray500, margin: "0 0 12px 0", lineHeight: 1.35 }}>{adl.description}</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {ADL_LEVELS.map(lvl => (
          <button key={lvl.value} onClick={() => onLevelChange(adl.id, lvl.value)} style={{
            padding: "7px 12px", fontSize: 13, fontWeight: level === lvl.value ? 600 : 400,
            border: `1px solid ${level === lvl.value ? lvl.border : C.gray300}`,
            borderRadius: 6, cursor: "pointer", transition: "all 0.15s",
            background: level === lvl.value ? lvl.bg : "transparent",
            color: level === lvl.value ? lvl.color : C.gray500,
            whiteSpace: "nowrap", fontFamily: "inherit",
          }}>{lvl.label}</button>
        ))}
      </div>
    </div>
  );
}

// ─── Step 1: Personal Info ───
function Step1({ data, setData }) {
  const u = (k, v) => setData({ ...data, [k]: v });
  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 6px 0" }}>Tell us about yourself</h2>
      <p style={{ fontSize: 15, color: C.gray500, margin: "0 0 28px 0", lineHeight: 1.5 }}>
        We need some basic information to get started. This helps us personalize your case.
      </p>
      <Banner icon="🔒">Your information is protected with bank-level encryption and is never shared without your permission.</Banner>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="First Name" required><Input value={data.firstName || ""} onChange={v => u("firstName", v)} placeholder="Jane" /></Field>
        <Field label="Last Name" required><Input value={data.lastName || ""} onChange={v => u("lastName", v)} placeholder="Doe" /></Field>
      </div>
      <Field label="Date of Birth" required><Input type="date" value={data.dob || ""} onChange={v => u("dob", v)} /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Phone Number" required><Input value={data.phone || ""} onChange={v => u("phone", v)} placeholder="(212) 555-0000" type="tel" /></Field>
        <Field label="Email" hint="Optional — for case updates"><Input value={data.email || ""} onChange={v => u("email", v)} placeholder="jane@example.com" type="email" /></Field>
      </div>
      <Field label="Address" required><Input value={data.address || ""} onChange={v => u("address", v)} placeholder="123 Main Street, Apt 4B" /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "0 16px" }}>
        <Field label="City" required><Input value={data.city || ""} onChange={v => u("city", v)} placeholder="Brooklyn" /></Field>
        <Field label="State"><Input value="NY" onChange={() => {}} /></Field>
        <Field label="ZIP Code" required><Input value={data.zip || ""} onChange={v => u("zip", v)} placeholder="11201" /></Field>
      </div>

      <div style={{ height: 1, background: C.gray200, margin: "8px 0 24px 0" }} />

      <h3 style={{ fontSize: 18, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 18px 0" }}>Current Home Care</h3>
      <Field label="MLTC Company" required hint="The managed care plan providing your home care">
        <Select value={data.mltc || ""} onChange={v => u("mltc", v)} placeholder="Select your MLTC" options={MLTC_OPTIONS} />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Current Hours Per Day" required>
          <Select value={data.currentHours || ""} onChange={v => u("currentHours", v)} placeholder="Select hours"
            options={Array.from({ length: 24 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} hour${i > 0 ? "s" : ""}` }))} />
        </Field>
        <Field label="Days Per Week" required>
          <Select value={data.currentDays || ""} onChange={v => u("currentDays", v)} placeholder="Select days"
            options={Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} day${i > 0 ? "s" : ""}` }))} />
        </Field>
      </div>

      <div style={{ height: 1, background: C.gray200, margin: "8px 0 24px 0" }} />

      <h3 style={{ fontSize: 18, fontWeight: 600, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 4px 0" }}>Hours You're Requesting</h3>
      <p style={{ fontSize: 13, color: C.gray500, margin: "0 0 18px 0" }}>How many hours do you believe are needed?</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="Requested Hours Per Day" required>
          <Select value={data.requestedHours || ""} onChange={v => u("requestedHours", v)} placeholder="Select hours"
            options={Array.from({ length: 24 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} hour${i > 0 ? "s" : ""}` }))} />
        </Field>
        <Field label="Requested Days Per Week" required>
          <Select value={data.requestedDays || ""} onChange={v => u("requestedDays", v)} placeholder="Select days"
            options={Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} day${i > 0 ? "s" : ""}` }))} />
        </Field>
      </div>
    </div>
  );
}

// ─── Step 2: Medical ───
function Step2({ data, setData }) {
  const conditions = data.conditions || [];
  const toggle = (c) => {
    const next = conditions.includes(c) ? conditions.filter(x => x !== c) : [...conditions, c];
    setData({ ...data, conditions: next });
  };
  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 6px 0" }}>Medical Conditions</h2>
      <p style={{ fontSize: 15, color: C.gray500, margin: "0 0 28px 0", lineHeight: 1.5 }}>
        Select all conditions that apply. This information strengthens your request for more hours.
      </p>
      <Banner icon="💡" variant="amber">Select everything that applies — even conditions that seem minor. Each one helps build a stronger case for the hours you need.</Banner>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
        {MEDICAL_CONDITIONS.map(c => (
          <ConditionCard key={c} label={c} checked={conditions.includes(c)} onChange={() => toggle(c)} />
        ))}
      </div>

      <Field label="Other Medical Conditions" hint="List any conditions not shown above, separated by commas">
        <Input value={data.otherConditions || ""} onChange={v => setData({ ...data, otherConditions: v })} placeholder="e.g., Fibromyalgia, Sleep Apnea" />
      </Field>

      <div style={{ height: 1, background: C.gray200, margin: "8px 0 24px 0" }} />

      <Field label="What has changed recently?" required hint="Describe what changed in the patient's health or daily life that makes more hours necessary. This is very important for your case.">
        <Textarea value={data.changeDescription || ""} onChange={v => setData({ ...data, changeDescription: v })} rows={5}
          placeholder="For example: 'My mother had a fall in January and broke her hip. Since then, she cannot walk without help and needs assistance getting to the bathroom, getting dressed, and preparing meals. She also has worsening dementia and cannot be left alone safely.'" />
      </Field>
    </div>
  );
}

// ─── Step 3: ADLs ───
function Step3({ data, setData }) {
  const adlLevels = data.adlLevels || {};
  const setLevel = (id, val) => setData({ ...data, adlLevels: { ...adlLevels, [id]: val } });
  const answered = Object.keys(adlLevels).length;
  const total = ADL_CATEGORIES.length;

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 6px 0" }}>Activities of Daily Living</h2>
      <p style={{ fontSize: 15, color: C.gray500, margin: "0 0 28px 0", lineHeight: 1.5 }}>
        For each activity, tell us how much help is needed right now. Be honest — this directly affects how many hours you can receive.
      </p>
      <Banner icon="📋" variant="green">Think about a typical day. If help is needed even sometimes, select "Needs some help." If the task simply can't be done without someone there, select "Cannot do without help."</Banner>

      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 16px", background: answered === total ? C.greenSoft : C.gray100,
        borderRadius: 8, marginBottom: 20, border: `1px solid ${answered === total ? C.greenBorder : C.gray200}`,
        transition: "all 0.3s ease",
      }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>
          {answered === total ? "✓ All activities answered" : `${answered} of ${total} answered`}
        </span>
        <div style={{ width: 100, height: 5, background: C.gray200, borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: `${(answered / total) * 100}%`, height: "100%", background: C.blue, borderRadius: 3, transition: "width 0.3s ease" }} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {ADL_CATEGORIES.map(adl => <ADLCard key={adl.id} adl={adl} level={adlLevels[adl.id]} onLevelChange={setLevel} />)}
      </div>

      <div style={{ marginTop: 24 }}>
        <Field label="Anything else we should know?" hint="Any other daily challenges, safety concerns, or details that would help your case">
          <Textarea value={data.adlNotes || ""} onChange={v => setData({ ...data, adlNotes: v })} rows={3}
            placeholder="e.g., 'She wanders at night and has tried to leave the apartment. She also forgets to turn off the stove.'" />
        </Field>
      </div>
    </div>
  );
}

// ─── Step 4: Review ───
function Step4({ data }) {
  const adlLevels = data.adlLevels || {};
  const conditions = data.conditions || [];
  const needsHelp = ADL_CATEGORIES.filter(a => adlLevels[a.id] === "some_help" || adlLevels[a.id] === "full_help");
  const fullHelp = ADL_CATEGORIES.filter(a => adlLevels[a.id] === "full_help");

  const Section = ({ title, children }) => (
    <div style={{ background: C.white, border: `1px solid ${C.gray200}`, borderRadius: 10, padding: "20px 22px", marginBottom: 14 }}>
      <h4 style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: C.gray500, margin: "0 0 14px 0" }}>{title}</h4>
      {children}
    </div>
  );

  const Row = ({ label, value }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "7px 0", borderBottom: `1px solid ${C.gray100}` }}>
      <span style={{ fontSize: 14, color: C.gray500, marginRight: 16 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 500, color: C.navy, textAlign: "right" }}>{value || "—"}</span>
    </div>
  );

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 6px 0" }}>Review Your Information</h2>
      <p style={{ fontSize: 15, color: C.gray500, margin: "0 0 28px 0", lineHeight: 1.5 }}>
        Please double-check everything below. Once you submit, we'll start building your case.
      </p>

      <div style={{
        background: C.blueSoft, border: `1px solid ${C.blueLight}`, borderRadius: 12, padding: "20px 24px", marginBottom: 24,
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16,
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.blue }}>{data.currentHours || "—"} → {data.requestedHours || "—"}</div>
          <div style={{ fontSize: 12, color: C.gray500, marginTop: 2 }}>hours/day requested</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.navy }}>{conditions.length}</div>
          <div style={{ fontSize: 12, color: C.gray500, marginTop: 2 }}>medical conditions</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.navy }}>{fullHelp.length}</div>
          <div style={{ fontSize: 12, color: C.gray500, marginTop: 2 }}>ADLs needing full help</div>
        </div>
      </div>

      <Section title="Personal Information">
        <Row label="Name" value={data.firstName || data.lastName ? `${data.firstName || ""} ${data.lastName || ""}`.trim() : null} />
        <Row label="Date of Birth" value={data.dob} />
        <Row label="Phone" value={data.phone} />
        <Row label="Email" value={data.email} />
        <Row label="Address" value={[data.address, data.city, data.zip].filter(Boolean).join(", ") || null} />
      </Section>

      <Section title="Home Care">
        <Row label="MLTC" value={data.mltc ? MLTC_OPTIONS.find(o => o.value === data.mltc)?.label || data.mltc : null} />
        <Row label="Current Hours" value={data.currentHours && data.currentDays ? `${data.currentHours} hrs/day, ${data.currentDays} days/week` : null} />
        <Row label="Requesting" value={data.requestedHours && data.requestedDays ? `${data.requestedHours} hrs/day, ${data.requestedDays} days/week` : null} />
      </Section>

      <Section title="Medical Conditions">
        {conditions.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {conditions.map(c => (
              <span key={c} style={{ padding: "5px 12px", background: C.blueSoft, color: C.blue, borderRadius: 6, fontSize: 13, fontWeight: 500 }}>{c}</span>
            ))}
          </div>
        ) : <p style={{ color: C.gray400, fontSize: 14, margin: 0 }}>No conditions selected</p>}
        {data.otherConditions && <p style={{ marginTop: 10, fontSize: 13, color: C.navy }}>Other: {data.otherConditions}</p>}
        {data.changeDescription && (
          <div style={{ marginTop: 14 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.gray500 }}>What changed:</span>
            <p style={{ fontSize: 14, color: C.navy, margin: "4px 0 0 0", lineHeight: 1.5, fontStyle: "italic" }}>"{data.changeDescription}"</p>
          </div>
        )}
      </Section>

      <Section title="Activities of Daily Living">
        {needsHelp.length > 0 ? (
          <div style={{ display: "grid", gap: 0 }}>
            {needsHelp.map(adl => {
              const lvl = ADL_LEVELS.find(l => l.value === adlLevels[adl.id]);
              return (
                <div key={adl.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${C.gray100}` }}>
                  <span style={{ fontSize: 14, color: C.navy }}>{adl.icon} {adl.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 4, background: lvl?.bg, color: lvl?.color }}>{lvl?.label}</span>
                </div>
              );
            })}
          </div>
        ) : <p style={{ color: C.gray400, fontSize: 14, margin: 0 }}>No ADLs marked as needing help</p>}
      </Section>
    </div>
  );
}

// ─── Success Screen ───
function Success() {
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(() => setShow(true), 100); }, []);
  return (
    <div style={{ textAlign: "center", padding: "48px 32px", opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(16px)", transition: "all 0.5s ease" }}>
      <div style={{ width: 72, height: 72, borderRadius: "50%", background: C.greenSoft, border: `2px solid ${C.greenBorder}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M8 16L14 22L24 10" stroke={C.green} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <h2 style={{ fontSize: 28, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif", margin: "0 0 10px 0" }}>You're all set!</h2>
      <p style={{ fontSize: 16, color: C.gray500, lineHeight: 1.6, maxWidth: 420, margin: "0 auto 32px" }}>
        Your intake is complete. We're now preparing your Request for Increase letter and your doctor's LOMN template. You'll see them on your dashboard shortly.
      </p>
      <div style={{ display: "inline-flex", flexDirection: "column", gap: 10, alignItems: "flex-start", textAlign: "left" }}>
        {["AI-generated request letter — in progress", "LOMN template for your doctor — in progress"].map(t => (
          <div key={t} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14, color: C.green, fontWeight: 500 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" stroke={C.green} strokeWidth="1.5"/><path d="M5.5 9L8 11.5L12.5 6.5" stroke={C.green} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {t}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 36 }}>
        <Btn onClick={() => {}} style={{ padding: "14px 40px", fontSize: 16 }}>Go to My Dashboard →</Btn>
      </div>
    </div>
  );
}

// ─── Main ───
export default function IntakeFlow() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [data, setData] = useState({});
  const ref = useRef(null);

  const steps = [
    <Step1 data={data} setData={setData} />,
    <Step2 data={data} setData={setData} />,
    <Step3 data={data} setData={setData} />,
    <Step4 data={data} />,
  ];

  const next = () => { if (step < 3) { setStep(step + 1); ref.current?.scrollTo({ top: 0, behavior: "smooth" }); } else setDone(true); };
  const back = () => { if (step > 0) { setStep(step - 1); ref.current?.scrollTo({ top: 0, behavior: "smooth" }); } };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap" rel="stylesheet" />
    <div style={{ minHeight: "100vh", background: C.gray50, fontFamily: "'Outfit', sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.gray200}`, padding: "12px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: C.blue, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontSize: 14, fontWeight: 700 }}>G</div>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.navy, fontFamily: "'Outfit', sans-serif" }}>Get More Hours</span>
        </div>
        <span style={{ fontSize: 13, color: C.gray500 }}>
          Need help? Call <a href="tel:2125550123" style={{ color: C.blue, textDecoration: "none", fontWeight: 500 }}>(212) 555-0123</a>
        </span>
      </div>

      {/* Content */}
      <div ref={ref} style={{ maxWidth: 680, margin: "0 auto", padding: "32px 20px 100px" }}>
        {done ? <Success /> : (
          <>
            <ProgressBar step={step} />
            <div style={{
              background: C.white, borderRadius: 12, padding: "32px 36px 36px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)",
              border: `1px solid ${C.gray200}`,
            }}>
              {steps[step]}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
              {step > 0 ? <Btn variant="secondary" onClick={back}>← Back</Btn> : <div />}
              <Btn onClick={next}>{step === 3 ? "Submit & Build My Case" : "Continue →"}</Btn>
            </div>
            <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: C.gray400, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke={C.gray400} strokeWidth="1"/><path d="M6 3.5V6.5" stroke={C.gray400} strokeWidth="1" strokeLinecap="round"/><circle cx="6" cy="8.5" r="0.5" fill={C.gray400}/></svg>
              Your progress is saved automatically
            </div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
