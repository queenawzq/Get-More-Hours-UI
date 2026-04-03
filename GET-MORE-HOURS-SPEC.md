# Get More Hours — Product Specification & Build Guide

## Overview

Get More Hours is a SaaS platform that helps New York seniors on Community Medicaid fight for more home care hours through their Managed Long Term Care (MLTC) company. The platform guides clients through a 3-stage advocacy process — from initial request through fair hearing — using AI-generated legal documents and structured case management.

**Live marketing site:** https://get-more-hours.vercel.app/
**This document covers:** Everything behind the login wall — the client portal, admin dashboard, and all supporting infrastructure.

---

## Product Architecture

The platform has 3 layers:

### Layer 1: Public Marketing Site (ALREADY BUILT)
The 5-page marketing site is deployed at get-more-hours.vercel.app. Pages: Home, About, Services, Testimonials, Contact, Register, Login. The login page is currently broken/blank and needs to be connected to auth.

### Layer 2: Client Portal
Once a client creates an account, they enter a secure dashboard where they move through the 3-stage advocacy process. This is the core product.

### Layer 3: Admin Dashboard
The business owner's CRM view — all clients, their stage, documents, billing, CRM notes, White Glove queue, and the ability to review/edit AI-generated documents.

---

## Tech Stack

Everything runs on Vercel + Supabase. No AWS.

| Component | Technology | Notes |
|-----------|-----------|-------|
| Frontend | Next.js 14+ (TypeScript, Tailwind) | Single project serves marketing site + app |
| Hosting | Vercel | Handles frontend, API routes, serverless functions |
| Auth | Supabase Auth | Google OAuth for now. Email/password can be added later. |
| Database | Supabase (PostgreSQL) | Stores client profiles, cases, documents metadata, billing, CRM notes |
| File Storage | Supabase Storage | Uploaded PDFs, medical records, generated letter PDFs. S3-compatible. |
| OCR | OpenRouter (AI-powered) | Upload PDF → send to AI model via OpenRouter → extract text. No separate OCR service. |
| AI / Document Generation | OpenRouter | Generates all legal letters and memos. OpenRouter lets us switch between models (Claude, GPT-4, etc.) without code changes. |
| Billing | Stripe | Per-stage pricing + White Glove add-on |

### Why This Stack
- **No AWS complexity** — Supabase handles auth, database, and file storage in one platform with a single dashboard
- **Vercel + Next.js** — the marketing site is already deployed here, so the app lives in the same project
- **OpenRouter** — single API for multiple AI models. Use Claude for document generation, can swap to GPT-4 or others without changing code. Also handles OCR by sending PDF content to a vision-capable model.
- **No dedicated backend needed** — Next.js API routes on Vercel handle all server-side logic. If we hit Vercel's serverless function limits (10s timeout on hobby, 60s on Pro), we can move long-running jobs (OCR, AI generation) to a Render background worker later.

### HIPAA Note
HIPAA compliance is deferred for launch. The platform handles sensitive medical information, so this should be addressed before scaling. When ready:
- Upgrade to Supabase Team plan ($599/mo) which includes BAA and HIPAA compliance
- Enable Supabase's HIPAA add-on for encrypted storage and audit logs
- Review and harden all data handling practices

---

## Supabase Setup

### Auth Configuration
- Enable Google OAuth provider in Supabase Auth settings
- Configure redirect URLs for Vercel deployment
- Create a `profiles` table that extends the Supabase `auth.users` table with app-specific fields (role, name, phone)
- Admin role is set manually in the database (not self-assignable)

### Storage Buckets
Create two buckets in Supabase Storage:
- `documents` — all uploaded files (PDFs, images). Private bucket, accessed via signed URLs.
- `generated` — AI-generated letter PDFs. Private bucket.

Row Level Security (RLS) policies:
- Clients can only read/write files in their own case folder (`{case_id}/`)
- Admins can read all files

### Database
Use Supabase's built-in PostgreSQL. Schema defined below. Enable Row Level Security on all tables:
- Clients can only access their own data
- Admins can access all data

---

## Database Schema

### profiles
```sql
-- Extends Supabase auth.users
id              UUID PRIMARY KEY REFERENCES auth.users(id)
name            TEXT NOT NULL
phone           TEXT
role            TEXT DEFAULT 'client' CHECK (role IN ('client', 'admin'))
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### cases
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID REFERENCES profiles(id) NOT NULL
case_number     TEXT UNIQUE NOT NULL -- format: GMH-YYYY-XXXX
current_stage   INTEGER DEFAULT 1 CHECK (current_stage IN (1, 2, 3))
stage_status    TEXT DEFAULT 'pending' CHECK (stage_status IN ('pending', 'in_progress', 'submitted', 'responded', 'complete'))
tier            TEXT DEFAULT 'self_serve' CHECK (tier IN ('self_serve', 'white_glove'))
mltc            TEXT NOT NULL
current_hours   INTEGER NOT NULL
current_days    INTEGER NOT NULL
requested_hours INTEGER NOT NULL
requested_days  INTEGER NOT NULL
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### intake_data
```sql
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
case_id             UUID REFERENCES cases(id) UNIQUE NOT NULL
first_name          TEXT
last_name           TEXT
dob                 DATE
phone               TEXT
email               TEXT
address             TEXT
city                TEXT
state               TEXT DEFAULT 'NY'
zip                 TEXT
conditions          JSONB DEFAULT '[]' -- array of condition strings
other_conditions    TEXT
change_description  TEXT -- what changed recently (critical for letter generation)
adl_levels          JSONB DEFAULT '{}' -- { "bathing": "full_help", "dressing": "some_help", ... }
adl_notes           TEXT
created_at          TIMESTAMPTZ DEFAULT now()
updated_at          TIMESTAMPTZ DEFAULT now()
```

### documents
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
case_id         UUID REFERENCES cases(id) NOT NULL
name            TEXT NOT NULL
type            TEXT NOT NULL CHECK (type IN ('generated', 'uploaded'))
stage           INTEGER NOT NULL CHECK (stage IN (1, 2, 3))
status          TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'review_needed', 'uploaded', 'reviewed'))
format          TEXT CHECK (format IN ('letter', 'pdf', 'image'))
storage_path    TEXT -- path in Supabase Storage
ocr_text        TEXT -- extracted text from AI-powered OCR (for uploaded docs)
content         TEXT -- letter content (for generated docs, stored as plain text)
version         INTEGER DEFAULT 1
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### document_versions
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
document_id     UUID REFERENCES documents(id) NOT NULL
version         INTEGER NOT NULL
content         TEXT
author          TEXT -- 'AI Generated', client name, or 'Admin'
note            TEXT -- change description
created_at      TIMESTAMPTZ DEFAULT now()
```

### document_comments
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
document_id     UUID REFERENCES documents(id) NOT NULL
author_id       UUID REFERENCES profiles(id) NOT NULL
text            TEXT NOT NULL
created_at      TIMESTAMPTZ DEFAULT now()
```

### billing
```sql
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
case_id             UUID REFERENCES cases(id) NOT NULL
stage               INTEGER NOT NULL
amount              INTEGER NOT NULL -- in cents
type                TEXT NOT NULL CHECK (type IN ('stage_fee', 'white_glove'))
stripe_payment_id   TEXT
status              TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded'))
created_at          TIMESTAMPTZ DEFAULT now()
```

### crm_notes
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
case_id         UUID REFERENCES cases(id) NOT NULL
author_id       UUID REFERENCES profiles(id) NOT NULL
text            TEXT NOT NULL
created_at      TIMESTAMPTZ DEFAULT now()
```

### Row Level Security Policies
Apply to every table:
```sql
-- Clients see only their own data
CREATE POLICY "clients_own_data" ON cases
  FOR ALL USING (user_id = auth.uid());

-- Admins see everything
CREATE POLICY "admin_all_access" ON cases
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Repeat pattern for all tables, joining through case_id → cases.user_id
```

---

## The 3-Stage Process

### Stage 1: Request for Increase in Plan of Care
**Goal:** Submit a formal written request to the client's MLTC asking for more hours.

**Client flow:**
1. Complete 4-step intake form (personal info → medical conditions → ADLs → review)
2. AI generates a Request for Increase letter using intake data
3. AI generates a LOMN (Letter of Medical Necessity) request template for the client's doctor
4. Client reviews and edits the generated letter
5. Client sends LOMN template to their doctor and uploads the signed LOMN when received
6. Client submits the request package to their MLTC (or White Glove team does it)
7. Wait for MLTC response (2-4 weeks)

**Documents generated:** Request for Increase letter, LOMN request template
**Documents uploaded:** Signed LOMN from doctor, medical records (optional), other supporting docs
**Pricing:** $99 (self-serve) + $199 (White Glove add-on)

**If MLTC denies → they issue an Initial Adverse Determination (IAD) → proceed to Stage 2**

### Stage 2: Internal Appeal
**Goal:** Challenge the MLTC's Initial Adverse Determination with a formal Internal Appeal.

**Client flow:**
1. Upload the IAD from MLTC
2. AI analyzes the IAD (via OCR) and generates an Internal Appeal letter addressing each point of denial
3. Client reviews and edits the appeal letter
4. Submit appeal to MLTC (or White Glove team does it)
5. Wait for MLTC response (30-60 days)

**Documents generated:** Internal Appeal letter (generated AFTER IAD is uploaded and OCR'd)
**Documents uploaded:** IAD, updated LOMN (optional), additional medical evidence
**Pricing:** $149 (self-serve) + $199 (White Glove add-on)

**If MLTC denies appeal → they issue a Final Adverse Determination (FAD) → proceed to Stage 3**

### Stage 3: Fair Hearing
**Goal:** Present the case before a NYS Administrative Law Judge at a Fair Hearing.

**Client flow:**
1. Upload the FAD from MLTC
2. AI generates a Fair Hearing request to NYS OTDA
3. MLTC provides their evidence package (includes the UAS report)
4. Client uploads the UAS report / evidence package
5. AI analyzes the UAS report, identifies favorable data points, and generates a Memo of Law
6. Client reviews the Memo of Law
7. Attend Fair Hearing (typically scheduled within 2-3 months)
8. Receive judge's decision

**Documents generated:** Fair Hearing request, Memo of Law (generated AFTER FAD + UAS are uploaded and OCR'd)
**Documents uploaded:** FAD, UAS report / MLTC evidence package, updated LOMN (optional), other evidence
**Pricing:** $299 (self-serve) + $199 (White Glove add-on)

**The UAS (Universal Assessment System) report is critical.** It's the tool MLTCs use to determine how many hours to approve. It contains scored assessments of the client's functional abilities. The AI needs to analyze this report, find data points that support the client's request, identify inconsistencies, and reference them in the Memo of Law.

---

## AI Integration via OpenRouter

### Setup
All AI calls go through OpenRouter (`https://openrouter.ai/api/v1`). This gives us:
- A single API key for multiple models
- Ability to switch models without code changes (e.g., Claude for legal writing, GPT-4o for OCR)
- Fallback if one provider is down

### OCR Pipeline (AI-powered, no Textract)
1. Client uploads PDF to Supabase Storage
2. Next.js API route downloads the file
3. For PDFs: convert pages to images (use `pdf-to-img` or similar), then send to a vision-capable model via OpenRouter
4. Prompt: "Extract all text from this document. Preserve the structure, headings, and formatting as closely as possible. Return only the extracted text."
5. Save extracted text to `documents.ocr_text`
6. If the document is an IAD/FAD/UAS, trigger AI document generation for the next stage

**Model recommendation for OCR:** Use `google/gemini-2.0-flash-001` or `anthropic/claude-sonnet-4` via OpenRouter — both handle vision well and are cost-effective for text extraction.

### Document Generation
1. Client completes intake (or uploads a required document) → triggers generation
2. Next.js API route calls OpenRouter with a structured prompt containing:
   - Client's intake data (conditions, ADLs, change description)
   - Current hours vs requested hours
   - MLTC company name
   - For Stage 2/3: OCR'd text from uploaded documents (IAD, FAD, UAS)
3. AI generates the document
4. Save to `documents.content` with status `review_needed`

**Model recommendation for document generation:** Use `anthropic/claude-sonnet-4` via OpenRouter — strong at legal/formal writing with good reasoning.

### Documents to Generate

**Stage 1: Request for Increase Letter**
- Input: All intake data
- Output: Formal letter addressed to MLTC case manager requesting specific hour increase, citing medical conditions, ADL dependencies, and recent changes
- Tone: Respectful but firm, citing specific facts

**Stage 1: LOMN Request Template**
- Input: Client name, doctor name, current hours, requested hours, conditions
- Output: Letter template the client sends to their doctor asking for a Letter of Medical Necessity

**Stage 2: Internal Appeal Letter**
- Input: Intake data + OCR'd IAD text + LOMN
- Output: Point-by-point rebuttal of the IAD's reasoning, referencing medical evidence and LOMN. The AI should identify specific claims in the IAD and counter each one.

**Stage 3: Fair Hearing Request**
- Input: Client info + FAD
- Output: Formal request to NYS OTDA for a Fair Hearing

**Stage 3: Memo of Law**
- Input: All case data + OCR'd FAD + OCR'd UAS report + all medical evidence
- Output: Legal memorandum arguing why the FAD is incorrect. Must reference specific UAS sections, identify scoring inconsistencies, cite the LOMN, and argue the MLTC's hour determination is not supported by their own assessment data.

### Handling Long-Running AI Calls
Vercel serverless functions have timeouts (10s hobby, 60s Pro). Document generation and OCR may exceed this. Options:
1. **Vercel Pro plan** (60s timeout) — likely sufficient for most calls
2. **Streaming responses** — stream the AI response back to the client
3. **Background job pattern** — write a "pending" status to the database, use Vercel Cron or a Supabase Edge Function to process, client polls for completion
4. **If none of these work** — move AI processing to a Render background worker (this is the only reason we'd need Render)

---

## Client Portal — Screens & Features

### 4-Step Intake Flow (`/intake`)
Multi-step form that collects all information needed to generate Stage 1 documents.

**Step 1: Personal Info**
- First name, last name, DOB, phone, email (optional)
- Address (street, city, state locked to NY, ZIP)
- MLTC company (dropdown: Aetna, CenterLight, Elderplan, Fidelis, GuildNet, Healthfirst, Independence Care, Molina, Senior Whole Health, UnitedHealthcare, VNS Health, WellCare, Other)
- Current hours per day + days per week
- Requested hours per day + days per week
- Security banner: "Your information is protected with bank-level encryption"

**Step 2: Medical Conditions**
- Checkbox grid of 18 common conditions: Alzheimer's/Dementia, Parkinson's, Stroke, Heart Disease/CHF, Diabetes, COPD, Arthritis, Cancer, Kidney Disease/Dialysis, Vision Loss, Hearing Loss, Depression/Anxiety, Fall Risk, Incontinence, Chronic Pain, Mobility Impairment, Wound Care, Feeding Tube
- Free-text field for other conditions
- Required textarea: "What has changed recently?" — this is the narrative that drives the request letter

**Step 3: Activities of Daily Living (ADLs)**
- 12 ADL categories, each with 3-level assessment:
  - Bathing, Dressing, Toileting, Moving Around, Eating, Medication, Housekeeping, Meal Prep, Shopping, Transportation, Communication, Safety/Supervision
  - Levels: "Can do alone" (green), "Needs some help" (amber), "Cannot do without help" (red)
- Progress tracker showing X of 12 answered
- Optional textarea for additional notes

**Step 4: Review**
- Summary stats card: hours change (6→12), number of conditions, number of ADLs needing full help
- All entered data displayed in review sections (personal info, home care, conditions, ADLs)
- "Submit & Build My Case" button

**After submit:** Success screen confirming AI is generating documents, then redirect to dashboard.

### Client Dashboard (`/dashboard`)
The main hub. Sidebar navigation with:

**Overview tab** (default landing)
- Stage tracker: 3 cards showing Stage 1/2/3 with status badges. Active stage highlighted in blue, completed stages in green, future stages dimmed. Each card is clickable → navigates to that stage's detail view.
- Next Steps: checklist with priority badges ("ACTION NEEDED"), checkable items, and action buttons that open relevant documents or upload flows
- Documents list: split into AI-Generated and Uploaded sections, with View buttons that open the document viewer
- Right column: Case Summary card (MLTC, hours, dates), Timeline (chronological activity log), White Glove upsell card

**Stage 1 tab, Stage 2 tab, Stage 3 tab**
Each stage detail view contains:
- Stage header with number badge, title, description, and status badge
- AI-Generated Documents section: expandable letter previews with Preview/Edit buttons. Locked documents show explanation of what's needed to generate them.
- Documents to Upload section: dashed-border upload slots with drag-and-drop. Required docs marked with blue "REQUIRED" badge. Critical docs (IAD, FAD, UAS) get prominent blue Upload buttons.
- Right column: Progress timeline with current step highlighted, White Glove upsell card with stage-specific features
- "What happens next?" info card explaining what triggers the next stage

**Documents tab** (`/dashboard/documents`)
- Grid of all document cards with type icon, status badge, version, and comment count
- Click any card → opens document viewer

**Billing tab** (`/dashboard/billing`)
- Per-stage pricing display
- Payment history
- White Glove add-on option

**Profile tab** (`/dashboard/profile`)
- Personal information management
- Contact preferences

### Document Viewer (opens as full-screen overlay from anywhere in dashboard)
Two modes based on document type:

**Letter viewer (for AI-generated documents):**
- "Back to Dashboard" button returns to previous screen
- Full letter rendered in Georgia serif font on white "paper" background (UI chrome uses Outfit + Inter)
- Edit mode: toggle via "Edit Letter" button → textarea replaces static text, formatting toolbar appears (Bold, Italic, Underline), "Regenerate Section" AI button, word count, "Save Changes" button
- Top bar: document name, status badge, Download, Print buttons

**PDF viewer (for uploaded documents):**
- Dark toolbar with page navigation (Page X of Y)
- Rendered PDF page on gray background with drop shadow
- "OCR Processed" badge when text extraction is complete

**Right panel (both modes):**
- Details tab: document metadata (type, format, stage, date, version), download/print buttons, OCR status for uploads
- Comments tab: threaded conversation between client and staff (Get More Hours team), with staff badge, post new comment input
- History tab: version timeline showing each edit with author, date, and change notes

---

## Admin Dashboard — Screens & Features

Uses the exact same design system as the client portal — same colors, same components, same typography, same white sidebar. Just admin-specific content.

### Dashboard Overview (`/admin`)
- Stats row: Active Cases, Docs to Review (amber highlight when > 0), White Glove count, Revenue (MTD)
- Client table: sortable columns for Client (name + case ID), Stage, Status (badge), MLTC, Hours (current→requested), Tier (White Glove badge or "Self-serve"), Last Activity. Click any row → opens Client Detail.
- Search input above table
- Right column:
  - White Glove Queue: list of White Glove clients with notification badges for pending actions
  - Docs to Review: clients with documents needing admin review
  - Stage Breakdown: count of clients at each stage

### Client Detail View (`/admin/clients/[id]`)
- Back button → returns to client list
- Header: client name, stage + status badge, White Glove badge if applicable, case ID, borough, last active
- Case Details card: MLTC, hours, contact info, created date, medical conditions as chips
- Documents list: all client documents with status badges, View button opens admin document viewer
- Billing section: payment history by stage with amounts, White Glove add-on labels, paid/pending badges, running total
- CRM Notes (right column): textarea to add new notes, chronological list of admin notes with timestamps

### Admin Document Viewer (full-screen overlay)
Same letter/PDF viewer as client, plus admin-specific features:
- Client name displayed in header
- "Mark Reviewed" button → changes status badge to green "Reviewed"
- Edit capability for AI-generated letters (same edit toolbar + Regenerate button)
- Internal Note textarea in right panel (admin-only notes about the document)
- Download/Print buttons

---

## Pricing Structure

| Stage | Self-Serve | White Glove Add-on |
|-------|-----------|-------------------|
| Stage 1: Request for Increase | $99 | +$199 |
| Stage 2: Internal Appeal | $149 | +$199 |
| Stage 3: Fair Hearing | $299 | +$199 |

**White Glove includes:** Document submission to MLTC, case manager communication, deadline tracking, dedicated advocate. The White Glove upsell card should appear at the bottom of every stage detail view and on the dashboard overview.

Payment is collected per-stage via Stripe Checkout when the client enters that stage.

---

## Design System

The entire application uses a consistent design system matching the live marketing site.

### Logo
The logo is an SVG wordmark at `/public/logo.svg`. It spells "Get More Hours" in the brand blue (#2041B0) with a clock icon integrated into the "O" in "Hours" — the clock has hour and minute hands and a center dot.

Usage:
- **Navbar:** Full wordmark, height ~28-32px
- **Favicon:** Extract the clock "O" icon as a standalone favicon (the circle with clock hands)
- **Dark backgrounds:** The SVG uses `fill="#2041B0"` — for dark backgrounds, swap fill to `#FFFFFF`
- **File location:** `/public/logo.svg` (full wordmark), `/public/favicon.svg` (clock icon only)

The logo color `#2041B0` is very close to the primary blue `#1E40AF` used throughout the UI. Use the logo as-is (don't recolor to match) — the slight difference is intentional branding.

### Color Palette
```
Primary Blue:    #1E40AF (buttons, links, active states)
Blue Soft:       #EFF6FF (backgrounds, hover states)
Blue Light:      #DBEAFE (borders, subtle backgrounds)
Blue Border:     #93C5FD (input focus rings, card borders)

Navy:            #0F172A (headings, primary text)
Navy Mid:        #1E293B (body text)

Gray 700:        #374151 (secondary text)
Gray 500:        #6B7280 (muted text, labels)
Gray 400:        #9CA3AF (placeholder text)
Gray 300:        #D1D5DB (borders, dividers)
Gray 200:        #E5E7EB (card borders, separators)
Gray 100:        #F3F4F6 (subtle backgrounds)
Gray 50:         #F9FAFB (page background)
White:           #FFFFFF (cards, inputs)

Green:           #059669 (success, complete)
Green Soft:      #ECFDF5
Green Border:    #A7F3D0

Amber:           #D97706 (warning, in progress, action needed)
Amber Soft:      #FFFBEB
Amber Border:    #FDE68A

Red:             #DC2626 (error, danger)
Red Soft:        #FEF2F2
Red Border:      #FECACA

Purple:          #7C3AED (White Glove accents, staff badges)
Purple Soft:     #F5F3FF
Purple Border:   #DDD6FE
```

### Typography
Primary font: **Outfit** from Google Fonts. One font family for everything — headings, body, UI.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap" rel="stylesheet">
```

- **Headings:** Outfit 700, 18-24px, color Navy
- **Section headers:** Outfit 600, 15-18px
- **Card titles / UI labels:** Outfit 500, 13-15px
- **Body text:** Outfit 400, 13-15px
- **Form labels:** Outfit 500, 15px
- **Muted text / hints:** Outfit 400, 12-13px
- **Buttons:** Outfit 600, 13-15px
- **Labels (uppercase):** Outfit 600, 10-12px, letter-spacing 0.04-0.08em
- **Document viewer** (letter content): Uses `Georgia, 'Times New Roman', serif` to feel like a printed document. The viewer's UI chrome (toolbar, panels) still uses Outfit.

- Tailwind config:
  ```js
  fontFamily: {
    sans: ['Outfit', 'sans-serif'],
    serif: ['Georgia', 'Times New Roman', 'serif'],
  }
  ```

- Next.js setup via `next/font/google`:
  ```tsx
  import { Outfit } from 'next/font/google';
  const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
  // Apply to <body>:
  <body className={`${outfit.variable} font-sans`}>
  ```

### Component Patterns
- **Cards:** White background, 1px Gray 200 border, border-radius 12px, box-shadow `0 1px 3px rgba(0,0,0,0.04)`
- **Buttons (primary):** Blue background, white text, border-radius 6px, font-weight 600
- **Buttons (secondary):** White background, Gray 700 text, 1px Gray 300 border
- **Badges:** Inline-flex with dot indicator, border-radius 20px, font-size 11px, font-weight 600
- **Input focus:** Blue border + `box-shadow: 0 0 0 3px #EFF6FF`
- **Sidebar:** 210px wide, white background, right border Gray 200
- **Document viewer:** Full-screen overlay (position fixed, inset 0, z-index 50)

---

## Folder Structure

```
get-more-hours/
├── docs/
│   ├── SPEC.md                  # This file
│   └── prototypes/              # Interactive React prototypes
│       ├── intake-flow.jsx
│       ├── client-dashboard.jsx
│       └── admin-dashboard.jsx
├── public/
│   ├── logo.svg                 # Full wordmark logo
│   └── favicon.svg              # Clock icon extracted from logo (for favicon)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             # Marketing homepage
│   │   ├── about/
│   │   ├── services/
│   │   ├── testimonials/
│   │   ├── contact/
│   │   ├── login/               # Google OAuth login
│   │   ├── auth/
│   │   │   └── callback/        # Supabase auth callback handler
│   │   ├── intake/              # 4-step intake flow
│   │   ├── dashboard/           # Client portal
│   │   │   ├── page.tsx         # Overview
│   │   │   ├── stage/[num]/     # Stage detail views
│   │   │   ├── documents/       # All documents
│   │   │   ├── billing/
│   │   │   └── profile/
│   │   ├── admin/               # Admin dashboard
│   │   │   ├── page.tsx         # Admin overview
│   │   │   ├── clients/[id]/    # Client detail
│   │   │   ├── billing/
│   │   │   └── settings/
│   │   └── api/
│   │       ├── ai/
│   │       │   ├── generate/    # Document generation endpoint
│   │       │   └── ocr/         # OCR extraction endpoint
│   │       ├── documents/       # Document CRUD
│   │       ├── stripe/
│   │       │   ├── checkout/    # Create checkout session
│   │       │   └── webhook/     # Stripe webhook handler
│   │       └── upload/          # File upload to Supabase Storage
│   ├── components/
│   │   ├── ui/                  # Shared: Badge, Btn, Card, Input, Select, Textarea
│   │   ├── layout/              # Sidebar, TopBar
│   │   ├── intake/              # Intake form step components
│   │   ├── dashboard/           # Dashboard components (StageTracker, NextSteps, etc.)
│   │   ├── documents/           # DocViewer, LetterEditor, PDFViewer, DetailPanel
│   │   └── admin/               # Admin-specific components
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts        # Browser Supabase client
│   │   │   ├── server.ts        # Server-side Supabase client
│   │   │   └── middleware.ts    # Auth middleware
│   │   ├── openrouter.ts        # OpenRouter API helper (chat + vision)
│   │   ├── stripe.ts            # Stripe helpers
│   │   └── constants.ts         # Colors, MLTC list, ADL categories, conditions, pricing
│   ├── types/
│   │   └── index.ts             # TypeScript types for all data models
│   └── middleware.ts             # Next.js middleware for auth protection
├── supabase/
│   └── migrations/              # SQL migration files
├── .env.local
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## Build Order

Build in this sequence. Each step should be testable before moving to the next.

1. **Project scaffold** — Next.js 14+ with TypeScript, Tailwind, folder structure, Supabase client setup
2. **Design system** — Shared UI components (Badge, Button, Card, Input, Select, Textarea, Sidebar) matching the color palette above. Build these first so every screen uses them.
3. **Auth** — Supabase Auth with Google OAuth. Login page, auth callback, middleware to protect `/dashboard` and `/admin` routes. Redirect based on role (client → dashboard, admin → admin).
4. **Database** — Supabase migrations for all tables + RLS policies. Seed data for testing (1-2 test clients with cases at different stages).
5. **Intake flow** — 4-step form with client-side validation, save to `intake_data` and create `case` on submit.
6. **AI document generation** — OpenRouter integration. After intake submission, generate Stage 1 letters (Request for Increase + LOMN template). Save to `documents` table with status `review_needed`.
7. **Client dashboard — Overview** — Stage tracker, next steps, documents list, case summary, timeline.
8. **Document viewer** — Full-screen overlay with letter viewer/editor, PDF viewer, details/comments/history panels.
9. **Stage detail views** — Stage 1/2/3 tabs in sidebar with upload areas, AI doc previews, progress timelines, White Glove upsell.
10. **File upload + OCR** — Upload to Supabase Storage, send to OpenRouter vision model for text extraction, save OCR text to database.
11. **Stage 2 & 3 AI generation** — Trigger appeal letter (from IAD), Fair Hearing request (from FAD), Memo of Law (from FAD + UAS) after relevant docs are uploaded and OCR'd.
12. **Admin dashboard** — Client list with table, client detail view, CRM notes, admin document viewer with "Mark Reviewed" workflow.
13. **Billing** — Stripe Checkout for per-stage payment, webhook handler, White Glove add-on, billing history display.
14. **Marketing site integration** — Move existing marketing pages into the Next.js project, connect login/register to Supabase Auth.
15. **Polish** — Replace placeholder content, error handling, loading states, mobile responsiveness, edge cases.

---

## Placeholder Content to Replace Before Launch

The marketing site currently has placeholder content that must be replaced:

- Phone number: (212) 555-0123 → real business phone
- Email: info@getmorehours.com → verify this is set up
- Stats: "500+ Families Helped", "98% Success Rate" → verify or remove
- All testimonials (Maria R., James L., Sarah K., etc.) → replace with real testimonials or remove
- Pricing ($99 / $149 / $299 + $199 White Glove) → confirm final pricing

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...    # Server-side only, never expose to client

# OpenRouter
OPENROUTER_API_KEY=sk-or-...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NEXT_PUBLIC_APP_URL=https://getmorehours.com
```

---

## Key Dependencies

```json
{
  "dependencies": {
    "next": "^14",
    "@supabase/supabase-js": "^2",
    "@supabase/ssr": "^0.5",
    "stripe": "^17",
    "@stripe/stripe-js": "^4",
    "openai": "^4"
  }
}
```

Note: The `openai` package works with OpenRouter — just set the `baseURL` to `https://openrouter.ai/api/v1` and use your OpenRouter API key. No separate OpenRouter SDK needed.

### Fonts
Import Outfit via `next/font/google` in the root layout:
```tsx
import { Outfit } from 'next/font/google';
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

// Apply to <body>:
<body className={`${outfit.variable} font-sans`}>
```
