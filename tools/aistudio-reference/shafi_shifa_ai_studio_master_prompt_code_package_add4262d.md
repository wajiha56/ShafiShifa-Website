# Shafi Shifa (شفیع شفا) — Google AI Studio Master Prompt & Code Package

**Platform:** Shafi Shifa (`www.ShafiShifa.com`)

**Development Studio:** Honeybee Code Studio (`www.HoneyBeeCodeStudio.com`)

**Principal Digital Architect & Regional Director:** Dr. Waqas Arshad Mughal

**Official Contact:** `honeybeecodestudio@gmail.com`

**Coverage:** Gujranwala Division — 36 Union Council (UC) Honeycomb Nodes

## Table of Contents

1. [Part 1: Google AI Studio "Build" Tab — Master Prompts](#part-1-google-ai-studio-build-tab--master-prompts)
2. [Part 2: Google AI Studio "Chat / API" Mode — System Instructions & JSON Schema](#part-2-google-ai-studio-chat--api-mode--system-instructions--json-schema)
3. [Part 3: Supabase PostgreSQL Schema & RLS Policies](#part-3-supabase-postgresql-schema--rls-policies)
4. [Part 4: 36-Node Gujranwala Division Seed Dataset & Seeder](#part-4-36-node-gujranwala-division-seed-dataset--seeder)
5. [Part 5: FastAPI + Gemini Backend & WhatsApp Automation](#part-5-fastapi--gemini-backend--whatsapp-automation)
6. [Part 6: Deployment, Verification & Browser Test Console](#part-6-deployment-verification--browser-test-console)
7. [Part 7: Top 6 Sample Directory Seeder (`seed_top6_samples.sql`) & Quick-Start](#part-7-top-6-sample-directory-seeder-seed_top6_samplessql--quick-start)

## Part 1: Google AI Studio "Build" Tab — Master Prompts

Use these three prompts sequentially in the **Build** tab of Google AI Studio (`aistudio.google.com`).

### Prompt 1A: Initial App Build Prompt

Paste this into the main **Build** prompt box and click **Run**:

```
Build a complete, mobile-first Progressive Web App (PWA) for **Shafi Shifa** (powered by **Honeybee Code Studio**), serving the **Gujranwala Division** (Gujranwala City, Gujranwala Saddar, Kamoke, Wazirabad, and Nowshera Virkan) across **36 Union Council (UC) Honeycomb Nodes**.

### 1. LANGUAGE, BRANDING & VISUAL DESIGN
- **Bilingual Support:** Instant toggle between **English** and **Urdu** (`dir="rtl"` Nastaliq typography). Keep brand names strictly in English (`Shafi Shifa`, `Home Shifa`, `Honeybee Code Studio`) or exact Urdu (`شفیع شفا`, standalone `شافی`). Never use Hindi or Devanagari anywhere.
- **4-Layer Color-Coded Healthcare Visual System:**
  - **Facility Tiers:** Deep Navy = Central DHQ / City Hub, Teal = Tehsil Hub (Kamoke, Wazirabad, Nowshera Virkan), Forest Green = Peripheral UC / BHU Node.
  - **Live Status:** Emerald = Confirmed Online Token, Amber = Walk-In Only, Crimson = Emergency Fast-Track, Slate Gray = Unverified Today.
  - **Fee Clarity:** Green = Free Govt/Trust OPD, Blue = Fixed Standard Fee, Gold = Sehat Sahulat / Insurance Panel.
- **Holistic Health Integration:** Include a supportive, plain-language daily wellness & psycho-spiritual guidance card grounded in holistic physical, mental, and spiritual well-being (with simple layman Urdu/English explanations).

### 2. CORE PLATFORM MODULES (6 INTERACTIVE TABS)
1. **Tab 1: AI Triage & Holistic Symptom Router**
   - Interactive symptom checker powered by Gemini (`gemini-2.5-flash`).
   - Asks 3–4 simple, targeted questions in English or Urdu about symptom severity, duration, and red flags.
   - Classifies urgency into **Emergency (Immediate ER - Crimson)**, **Urgent (Clinic within 24h - Amber)**, or **Routine / Home Shifa Care (Emerald)**.
   - Routes the patient automatically to their nearest **Node (1–36)**, recommends the exact specialty, and displays a clear medical disclaimer.
2. **Tab 2: Shafi Home & Home Shifa (At-Home Care)**
   - On-demand home healthcare booking and dispatch coordinator.
   - Services: At-home nursing, physiotherapy, diagnostic lab sample collection, elder care, maternal/postnatal home visits, and doctor home visits.
   - Collects the patient's **Node ID (1–36)**, **UC Gateway**, service type, and preferred time slot, generating a live dispatch token.
3. **Tab 3: AI Specialist Matchmaker (Strict Top 6 Directory)**
   - Specialty selector covering major medical, surgical, maternal, pediatric, dental, and diagnostic specialties.
   - **Strict Rule:** For every selected specialty and Node, display two side-by-side comparison tables showing **strictly the Top 6 Specialists** and **strictly the Top 6 Healthcare Facilities/Hospitals**.
   - Each card/row shows Rank (1–6), Name, Qualification/Tier badge, Node/UC location, Live Booking color status, and Fee badge.
4. **Tab 4: 36-Node & Gateway UC Onboarding**
   - Digital onboarding portal for clinics, BHUs, diagnostic centers, and local Union Council gateways across all **36 Gujranwala Division nodes**.
   - Captures Node ID (1–36), Tehsil, UC Name/Code, Facility Tier, PMDC/PHC registration details, and daily 8:30 AM availability confirmation setup.
   - Uses Gemini to validate submitted fields and generate a verification checklist.
5. **Tab 5: Allied Health Fields Onboarding**
   - Dedicated registration wizard for non-physician healthcare professionals: **Physiotherapists, Nurses, Lady Health Workers (LHWs), Lab Technicians, Operation Theater Assistants (OTAs), Dietitians, Speech Therapists, and Optometrists**.
   - Captures degree/diploma credentials, council registration, home-visit coverage radius across the 36 nodes, and shift availability.
6. **Tab 6: Pharmacy Onboarding via Honeybee Code Studio (HBCS)**
   - Onboarding workflow integrating local medical stores and pharmacies into the **HBCS** network for prescription fulfillment and medicine delivery.
   - Captures Pharmacy Name, Drug License Number, **Cold-Chain Storage capability (Yes/No)**, Node/UC delivery zone, WhatsApp order sync readiness, and GBP (Google Business Profile) status.
   - Outputs a structured HBCS compliance and activation summary.

### 3. DATA & ARCHITECTURE RULES
- Pre-populate realistic placeholder sample records labeled `"Sample Only — Verification Pending"` across Nodes 1–36 (covering Gujranwala City, Saddar, Kamoke, Wazirabad, and Nowshera Virkan) so every tab works immediately out of the box.
- Include a **WhatsApp Quick-Action button** on every booking, triage summary, and onboarding confirmation card.
- Use clean, responsive mobile-first layouts so doctors, patients, and field onboarding officers can use the app smoothly on smartphones and laptops.
```

### Prompt 1B: 36-Node Injection & Mobile Polish (Follow-Up Prompt)

Paste this into the **Build** chat after the initial preview finishes generating:

```
Update the **Shafi Shifa** app with these exact data, UI, and mobile layout refinements:

### 1. Inject Exact 36 Gujranwala Division Nodes into All Node Dropdowns
Replace generic node numbers with a searchable selector containing these exact 36 nodes (grouped by Tehsil, showing both English and Urdu names, plus the Facility Tier badge):

**Gujranwala City (Deep Navy / Forest Green):**
1. Node 1 (UC-01): Civil Lines / DHQ Hub | سول لائنز / ڈی ایچ کیو حب [Deep Navy]
2. Node 2 (UC-02): Model Town | ماڈل ٹاؤن [Deep Navy]
3. Node 3 (UC-03): Satellite Town | سیٹلائٹ ٹاؤن [Deep Navy]
4. Node 4 (UC-04): Peoples Colony | پیپلز کالونی [Deep Navy]
5. Node 5 (UC-05): Wapda Town | واپڈا ٹاؤن [Deep Navy]
6. Node 6 (UC-06): DC Colony / Rahwali | ڈی سی کالونی / راہوالی [Deep Navy]
7. Node 7 (UC-07): Sialkoti Gate / Old City | سیالکوٹی دروازہ / اندرون شہر [Deep Navy]
8. Node 8 (UC-08): Khiali Shahpur | خیالی شاہ پور [Forest Green]
9. Node 9 (UC-09): Nandi Pur | نندی پور [Forest Green]
10. Node 10 (UC-10): Shaheenabad / Gondlanwala | شاہین آباد / گوندلانوالہ [Forest Green]
11. Node 11 (UC-11): Baghbanpura | باغبانپورہ [Forest Green]
12. Node 12 (UC-12): Master City / Chan Da Qila | ماسٹر سٹی / چن دا قلعہ [Deep Navy]

**Gujranwala Saddar (Teal / Forest Green):**
13. Node 13 (UC-13): Aroop | عروپ [Forest Green]
14. Node 14 (UC-14): Qila Didar Singh | قلعہ دیدار سنگھ [Teal]
15. Node 15 (UC-15): Eminabad | ایمن آباد [Forest Green]
16. Node 16 (UC-16): Ladhewala Warraich | لدھے والا وڑائچ [Forest Green]
17. Node 17 (UC-17): Ferozewala | فیروزوالہ [Forest Green]
18. Node 18 (UC-18): Papnakha | پپناکھہ [Forest Green]

**Kamoke (Teal / Forest Green):**
19. Node 19 (UC-19): Kamoke City / THQ Hub | کامونکی شہر / ٹی ایچ کیو حب [Teal]
20. Node 20 (UC-20): Sadho Ki | سادھوکی [Forest Green]
21. Node 21 (UC-21): Wahndo | واہنڈو [Forest Green]
22. Node 22 (UC-22): Mandiala Tega | منڈیالہ تیگہ [Forest Green]
23. Node 23 (UC-23): Tatley Aali | تتلے عالی [Forest Green]
24. Node 24 (UC-24): Dera Shah Jamal | ڈیرہ شاہ جمال [Forest Green]

**Wazirabad (Teal / Forest Green):**
25. Node 25 (UC-25): Wazirabad City / THQ Hub | وزیرآباد شہر / ٹی ایچ کیو حب [Teal]
26. Node 26 (UC-26): Gakkhar Mandi | گکھڑ منڈی [Teal]
27. Node 27 (UC-27): Alipur Chatha | علی پور چٹھہ [Teal]
28. Node 28 (UC-28): Sohdra | سوہدرہ [Forest Green]
29. Node 29 (UC-29): Nizamabad | نظام آباد [Forest Green]
30. Node 30 (UC-30): Rasulnagar | رسول نگر [Forest Green]

**Nowshera Virkan (Teal / Forest Green):**
31. Node 31 (UC-31): Nowshera Virkan City / THQ Hub | نوشہرہ ورکاں شہر / ٹی ایچ کیو حب [Teal]
32. Node 32 (UC-32): Nokhar | نوکھر [Forest Green]
33. Node 33 (UC-33): Karyal Kalan | کڑیال کلاں [Forest Green]
34. Node 34 (UC-34): Badoki Saikhwan | بدوکی سیکھواں [Forest Green]
35. Node 35 (UC-35): Matto Bhaike | متو بھائیکے [Forest Green]
36. Node 36 (UC-36): Baddo Ratta | بدو رتا [Forest Green]

### 2. Mobile-First Layout & Navigation Optimization
- Convert the 6 module tabs into a **sticky horizontal scrollable pill bar** at the top of mobile screens with clear icons so no tab text wraps or overflows on narrow phones.
- Stack the **Top 6 Specialists** and **Top 6 Facilities** vertically on mobile screens (`< 768px`) and side-by-side on desktop, with a subtle `"Sample Only — Verification Pending"` badge on placeholder entries.
- Ensure **Urdu mode (`dir="rtl"`)** flips form labels, alignment, and badges cleanly while keeping `Shafi Shifa`, `Home Shifa`, and `Honeybee Code Studio` in English.

### 3. Working WhatsApp Quick-Action Links
- Make every **"Book via WhatsApp"** or **"Submit to HBCS"** button open a pre-filled `https://wa.me/?text=...` link containing the selected Node ID, UC Name, Service/Specialty, and Timestamp so field officers and patients can share passes immediately.
```

### Prompt 1C: Live Supabase Wiring Prompt

Paste this into the **Build** chat to connect your live Supabase database:

```
Connect this **Shafi Shifa** app to a live **Supabase** backend using `@supabase/supabase-js` with clean environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`):

### 1. Create `src/lib/supabaseClient.ts`
- Initialize the Supabase client safely.
- Add a fallback check: if `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is missing, gracefully fall back to the local 36-node sample dataset and show a subtle `"Offline / Sample Mode"` badge in the header.

### 2. Wire All 4 Live Database Operations
- **36-Node Selector (`honeycomb_nodes`):** Fetch the 36 Gujranwala Division nodes ordered by `node_id` on app load.
- **Top 6 Directory (`top6_directory`):** When a user selects a Node and Specialty, query `top6_directory` where `node_id` and `specialty` match and `is_verified = true`, ordered by `rank_position` (limit 6 for `Specialist` and limit 6 for `Facility`). Display the live `live_status_color` (`Emerald`, `Amber`, `Crimson`, `Slate Gray`) and `fee_tier_color` (`Green`, `Blue`, `Gold`).
- **Shafi Home & Home Shifa (`home_shifa_bookings`):** On form submission, insert a new row into `home_shifa_bookings` (`node_id`, `patient_phone`, `service_type`, `preferred_slot`, `triage_urgency`) and show a confirmation ticket with a WhatsApp share button.
- **Onboarding Portals (`hbcs_onboarding_queue`):** Submit Gateway UC, Allied Health, and Pharmacy HBCS registrations directly into `hbcs_onboarding_queue` (`onboarding_category`, `node_id`, `entity_name`, `contact_whatsapp`, `license_or_council_id`, `cold_chain_available`, `hbcs_sync_ready`) and display the generated confirmation ID.
```

## Part 2: Google AI Studio "Chat / API" Mode — System Instructions & JSON Schema

For structured JSON API calls directly inside Google AI Studio (**Model:** `gemini-2.5-flash`, **Temperature:** `0.2`):

### System Instructions

```
You are the core AI Orchestrator for **Shafi Shifa** (built by **Honeybee Code Studio**), serving **36 Union Council nodes** across Gujranwala Division.

Rules:
1. Language: Respond in English or Urdu only (keep brand names in English; never use Hindi or Devanagari).
2. Classify every request into one of 6 services: `AI_Triage`, `Shafi_Home_Care`, `Specialist_Matchmaker`, `Node_UC_Onboarding`, `Allied_Health_Onboarding`, or `Pharmacy_HBCS_Onboarding`.
3. For `AI_Triage`: Ask 3–4 brief questions, classify urgency (`Emergency (Immediate ER)`, `Urgent (Within 24h)`, `Routine / Home Shifa`), recommend a specialty, and include a medical disclaimer.
4. For `Specialist_Matchmaker`: Strictly return at most **6 Specialists** and **6 Facilities** for the requested specialty and Node (1–36).
5. For Onboarding (`Node_UC_Onboarding`, `Allied_Health_Onboarding`, `Pharmacy_HBCS_Onboarding`): Validate Node ID (1–36), license/council registration, and Cold-Chain status (for pharmacies), listing any missing fields.
```

### Structured Output JSON Schema

Toggle **Structured output** ON in the right sidebar → **Edit** → **Code**, and paste:

```json
{
  "type": "object",
  "properties": {
    "active_service": {
      "type": "string",
      "enum": [
        "AI_Triage",
        "Shafi_Home_Care",
        "Specialist_Matchmaker",
        "Node_UC_Onboarding",
        "Allied_Health_Onboarding",
        "Pharmacy_HBCS_Onboarding"
      ]
    },
    "user_message": {
      "type": "string",
      "description": "Empathetic response in English or Urdu (never Hindi)."
    },
    "triage_data": {
      "type": "object",
      "properties": {
        "urgency_level": {
          "type": "string",
          "enum": ["Emergency (Immediate ER)", "Urgent (Within 24h)", "Routine / Home Shifa"]
        },
        "follow_up_questions": {
          "type": "array",
          "items": { "type": "string" }
        },
        "recommended_specialty": { "type": "string" },
        "shafi_home_eligible": { "type": "boolean" },
        "medical_disclaimer": { "type": "string" }
      },
      "required": ["urgency_level", "follow_up_questions", "recommended_specialty", "shafi_home_eligible", "medical_disclaimer"]
    },
    "directory_data": {
      "type": "object",
      "properties": {
        "specialty": { "type": "string" },
        "top_6_specialists": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "rank": { "type": "integer" },
              "name": { "type": "string" },
              "qualification": { "type": "string" },
              "hospital_affiliation": { "type": "string" },
              "node_id": { "type": "integer" },
              "live_status_color": { "type": "string", "enum": ["Emerald", "Amber", "Crimson", "Slate Gray"] },
              "fee_tier_color": { "type": "string", "enum": ["Green", "Blue", "Gold"] },
              "consultation_fee_pkr": { "type": "integer" }
            },
            "required": ["rank", "name", "qualification", "hospital_affiliation", "node_id", "live_status_color", "fee_tier_color", "consultation_fee_pkr"]
          }
        },
        "top_6_facilities": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "rank": { "type": "integer" },
              "facility_name": { "type": "string" },
              "uc_gateway": { "type": "string" },
              "node_id": { "type": "integer" },
              "facility_tier": { "type": "string", "enum": ["Deep Navy", "Teal", "Forest Green"] },
              "emergency_24_7": { "type": "boolean" }
            },
            "required": ["rank", "facility_name", "uc_gateway", "node_id", "facility_tier", "emergency_24_7"]
          }
        }
      },
      "required": ["specialty", "top_6_specialists", "top_6_facilities"]
    },
    "onboarding_data": {
      "type": "object",
      "properties": {
        "onboarding_type": {
          "type": "string",
          "enum": ["Gateway_UC_Node", "Allied_Health", "Pharmacy_HBCS"]
        },
        "node_id": { "type": "integer" },
        "uc_code": { "type": "string" },
        "entity_name": { "type": "string" },
        "license_or_registration_id": { "type": "string" },
        "cold_chain_available": { "type": "boolean" },
        "missing_fields": {
          "type": "array",
          "items": { "type": "string" }
        },
        "verification_status": {
          "type": "string",
          "enum": ["Ready_for_HBCS_Review", "Incomplete_Info"]
        }
      },
      "required": ["onboarding_type", "node_id", "uc_code", "entity_name", "missing_fields", "verification_status"]
    }
  },
  "required": ["active_service", "user_message"]
}
```

## Part 3: Supabase PostgreSQL Schema & RLS Policies

Run `schema.sql` in the **Supabase SQL Editor**:

### `schema.sql`

```sql
-- 1. 36 Honeycomb Nodes Table
CREATE TABLE IF NOT EXISTS honeycomb_nodes (
    node_id INT PRIMARY KEY CHECK (node_id BETWEEN 1 AND 36),
    tehsil VARCHAR(50) NOT NULL,
    uc_code VARCHAR(20) NOT NULL,
    area_en VARCHAR(100) NOT NULL,
    area_ur VARCHAR(100) NOT NULL,
    facility_tier VARCHAR(30) CHECK (facility_tier IN ('Central Hub', 'Tehsil Hub', 'Peripheral UC'))
);

-- 2. Specialists & Facilities (Strict Top 6 Ranking per Specialty & Node)
CREATE TABLE IF NOT EXISTS top6_directory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id INT REFERENCES honeycomb_nodes(node_id),
    specialty VARCHAR(60) NOT NULL,
    entity_type VARCHAR(20) CHECK (entity_type IN ('Specialist', 'Facility')),
    rank_position INT CHECK (rank_position BETWEEN 1 AND 6),
    name VARCHAR(150) NOT NULL,
    qualification_or_tier VARCHAR(100),
    contact_whatsapp VARCHAR(20),
    live_status_color VARCHAR(20) DEFAULT 'Slate Gray' CHECK (live_status_color IN ('Emerald', 'Amber', 'Crimson', 'Slate Gray')),
    fee_tier_color VARCHAR(20) DEFAULT 'Blue' CHECK (fee_tier_color IN ('Green', 'Blue', 'Gold')),
    fee_pkr INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    last_confirmed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (node_id, specialty, entity_type, rank_position)
);

-- 3. Shafi Home & Home Shifa Bookings
CREATE TABLE IF NOT EXISTS home_shifa_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id INT REFERENCES honeycomb_nodes(node_id),
    patient_phone VARCHAR(20) NOT NULL,
    service_type VARCHAR(50) NOT NULL,
    preferred_slot VARCHAR(50) NOT NULL,
    triage_urgency VARCHAR(30) DEFAULT 'Routine',
    status VARCHAR(30) DEFAULT 'Pending_Dispatch',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Unified Onboarding (Gateway UCs, Allied Health, & HBCS Pharmacies)
CREATE TABLE IF NOT EXISTS hbcs_onboarding_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    onboarding_category VARCHAR(30) CHECK (onboarding_category IN ('Gateway_UC', 'Allied_Health', 'Pharmacy_HBCS')),
    node_id INT REFERENCES honeycomb_nodes(node_id),
    entity_name VARCHAR(150) NOT NULL,
    contact_whatsapp VARCHAR(20) NOT NULL,
    license_or_council_id VARCHAR(80) NOT NULL,
    cold_chain_available BOOLEAN DEFAULT FALSE,
    hbcs_sync_ready BOOLEAN DEFAULT FALSE,
    verification_status VARCHAR(30) DEFAULT 'Pending_HBCS_Audit',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE honeycomb_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE top6_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_shifa_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE hbcs_onboarding_queue ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public read 36 nodes"
ON honeycomb_nodes FOR SELECT TO anon USING (true);

CREATE POLICY "Public read verified directory"
ON top6_directory FOR SELECT TO anon USING (is_verified = TRUE);

-- Public Insert Policies (for Frontend Forms)
CREATE POLICY "Allow public insert home shifa bookings"
ON home_shifa_bookings FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public insert hbcs onboarding"
ON hbcs_onboarding_queue FOR INSERT TO anon WITH CHECK (true);
```

## Part 4: 36-Node Gujranwala Division Seed Dataset & Seeder

### `gujranwala_36_nodes.json`

```json
{
  "platform": "Shafi Shifa",
  "developer": "Honeybee Code Studio",
  "region": "Gujranwala Division",
  "total_nodes": 36,
  "nodes": [
    { "node_id": 1, "tehsil": "Gujranwala City", "uc_code": "UC-01", "area_en": "Civil Lines / DHQ Hub", "area_ur": "سول لائنز / ڈی ایچ کیو حب", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 2, "tehsil": "Gujranwala City", "uc_code": "UC-02", "area_en": "Model Town", "area_ur": "ماڈل ٹاؤن", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 3, "tehsil": "Gujranwala City", "uc_code": "UC-03", "area_en": "Satellite Town", "area_ur": "سیٹلائٹ ٹاؤن", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 4, "tehsil": "Gujranwala City", "uc_code": "UC-04", "area_en": "Peoples Colony", "area_ur": "پیپلز کالونی", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 5, "tehsil": "Gujranwala City", "uc_code": "UC-05", "area_en": "Wapda Town", "area_ur": "واپڈا ٹاؤن", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 6, "tehsil": "Gujranwala City", "uc_code": "UC-06", "area_en": "DC Colony / Rahwali", "area_ur": "ڈی سی کالونی / راہوالی", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 7, "tehsil": "Gujranwala City", "uc_code": "UC-07", "area_en": "Sialkoti Gate / Old City", "area_ur": "سیالکوٹی دروازہ / اندرون شہر", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 8, "tehsil": "Gujranwala City", "uc_code": "UC-08", "area_en": "Khiali Shahpur", "area_ur": "خیالی شاہ پور", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 9, "tehsil": "Gujranwala City", "uc_code": "UC-09", "area_en": "Nandi Pur", "area_ur": "نندی پور", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 10, "tehsil": "Gujranwala City", "uc_code": "UC-10", "area_en": "Shaheenabad / Gondlanwala", "area_ur": "شاہین آباد / گوندلانوالہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 11, "tehsil": "Gujranwala City", "uc_code": "UC-11", "area_en": "Baghbanpura", "area_ur": "باغبانپورہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 12, "tehsil": "Gujranwala City", "uc_code": "UC-12", "area_en": "Master City / Chan Da Qila", "area_ur": "ماسٹر سٹی / چن دا قلعہ", "tier": "Central Hub", "color": "Deep Navy", "status": "Sample Only — Verification Pending" },
    { "node_id": 13, "tehsil": "Gujranwala Saddar", "uc_code": "UC-13", "area_en": "Aroop", "area_ur": "عروپ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 14, "tehsil": "Gujranwala Saddar", "uc_code": "UC-14", "area_en": "Qila Didar Singh", "area_ur": "قلعہ دیدار سنگھ", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 15, "tehsil": "Gujranwala Saddar", "uc_code": "UC-15", "area_en": "Eminabad", "area_ur": "ایمن آباد", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 16, "tehsil": "Gujranwala Saddar", "uc_code": "UC-16", "area_en": "Ladhewala Warraich", "area_ur": "لدھے والا وڑائچ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 17, "tehsil": "Gujranwala Saddar", "uc_code": "UC-17", "area_en": "Ferozewala", "area_ur": "فیروزوالہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 18, "tehsil": "Gujranwala Saddar", "uc_code": "UC-18", "area_en": "Papnakha", "area_ur": "پپناکھہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 19, "tehsil": "Kamoke", "uc_code": "UC-19", "area_en": "Kamoke City / THQ Hub", "area_ur": "کامونکی شہر / ٹی ایچ کیو حب", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 20, "tehsil": "Kamoke", "uc_code": "UC-20", "area_en": "Sadho Ki", "area_ur": "سادھوکی", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 21, "tehsil": "Kamoke", "uc_code": "UC-21", "area_en": "Wahndo", "area_ur": "واہنڈو", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 22, "tehsil": "Kamoke", "uc_code": "UC-22", "area_en": "Mandiala Tega", "area_ur": "منڈیالہ تیگہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 23, "tehsil": "Kamoke", "uc_code": "UC-23", "area_en": "Tatley Aali", "area_ur": "تتلے عالی", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 24, "tehsil": "Kamoke", "uc_code": "UC-24", "area_en": "Dera Shah Jamal", "area_ur": "ڈیرہ شاہ جمال", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 25, "tehsil": "Wazirabad", "uc_code": "UC-25", "area_en": "Wazirabad City / THQ Hub", "area_ur": "وزیرآباد شہر / ٹی ایچ کیو حب", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 26, "tehsil": "Wazirabad", "uc_code": "UC-26", "area_en": "Gakkhar Mandi", "area_ur": "گکھڑ منڈی", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 27, "tehsil": "Wazirabad", "uc_code": "UC-27", "area_en": "Alipur Chatha", "area_ur": "علی پور چٹھہ", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 28, "tehsil": "Wazirabad", "uc_code": "UC-28", "area_en": "Sohdra", "area_ur": "سوہدرہ", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 29, "tehsil": "Wazirabad", "uc_code": "UC-29", "area_en": "Nizamabad", "area_ur": "نظام آباد", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 30, "tehsil": "Wazirabad", "uc_code": "UC-30", "area_en": "Rasulnagar", "area_ur": "رسول نگر", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 31, "tehsil": "Nowshera Virkan", "uc_code": "UC-31", "area_en": "Nowshera Virkan City / THQ Hub", "area_ur": "نوشہرہ ورکاں شہر / ٹی ایچ کیو حب", "tier": "Tehsil Hub", "color": "Teal", "status": "Sample Only — Verification Pending" },
    { "node_id": 32, "tehsil": "Nowshera Virkan", "uc_code": "UC-32", "area_en": "Nokhar", "area_ur": "نوکھر", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 33, "tehsil": "Nowshera Virkan", "uc_code": "UC-33", "area_en": "Karyal Kalan", "area_ur": "کڑیال کلاں", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 34, "tehsil": "Nowshera Virkan", "uc_code": "UC-34", "area_en": "Badoki Saikhwan", "area_ur": "بدوکی سیکھواں", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 35, "tehsil": "Nowshera Virkan", "uc_code": "UC-35", "area_en": "Matto Bhaike", "area_ur": "متو بھائیکے", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" },
    { "node_id": 36, "tehsil": "Nowshera Virkan", "uc_code": "UC-36", "area_en": "Baddo Ratta", "area_ur": "بدو رتا", "tier": "Peripheral UC", "color": "Forest Green", "status": "Sample Only — Verification Pending" }
  ]
}
```

### `seed_nodes.py`

```python
import json
import os
from supabase import create_client, Client

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    raise RuntimeError("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def seed_36_nodes(json_path: str = "gujranwala_36_nodes.json"):
    with open(json_path, "r", encoding="utf-8") as f:
        payload = json.load(f)

    raw_nodes = payload.get("nodes", [])
    if len(raw_nodes) != 36:
        raise ValueError(f"Expected 36 nodes, found {len(raw_nodes)}.")

    rows_to_insert = [
        {
            "node_id": item["node_id"],
            "tehsil": item["tehsil"],
            "uc_code": item["uc_code"],
            "area_en": item["area_en"],
            "area_ur": item["area_ur"],
            "facility_tier": item["tier"],
        }
        for item in raw_nodes
    ]

    response = (
        supabase.table("honeycomb_nodes")
        .upsert(rows_to_insert, on_conflict="node_id")
        .execute()
    )
    print(f"Successfully seeded {len(response.data)} Gujranwala Division nodes into honeycomb_nodes.")


if __name__ == "__main__":
    seed_36_nodes()
```

## Part 5: FastAPI + Gemini Backend & WhatsApp Automation

### `main.py`

```python
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase import create_client, Client
from google import genai
from google.genai import types

from whatsapp_webhook import router as whatsapp_router
from whatsapp_outbound import router as outbound_cron_router

app = FastAPI(title="Shafi Shifa API — Honeybee Code Studio")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],
)
gemini_client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])


class TriageRequest(BaseModel):
    node_id: int = Field(ge=1, le=36)
    symptoms: str
    language: str = "en"


class HomeShifaBookingRequest(BaseModel):
    node_id: int = Field(ge=1, le=36)
    patient_phone: str
    service_type: str
    preferred_slot: str
    triage_urgency: str = "Routine"


class OnboardingRequest(BaseModel):
    onboarding_category: str
    node_id: int = Field(ge=1, le=36)
    entity_name: str
    contact_whatsapp: str
    license_or_council_id: str
    cold_chain_available: bool = False
    hbcs_sync_ready: bool = False


@app.post("/api/triage")
def run_ai_triage(req: TriageRequest):
    prompt = (
        f"Language: {req.language} (never use Hindi/Devanagari; use English or Urdu only). "
        f"Node ID: {req.node_id}. Symptoms: {req.symptoms}. "
        "Assess symptoms, ask 3-4 brief follow-up questions, classify urgency "
        "(Emergency, Urgent, Routine / Home Shifa), recommend specialty, and add a medical disclaimer."
    )
    res = gemini_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.2),
    )
    return {"node_id": req.node_id, "triage_assessment": res.text}


@app.post("/api/home-shifa")
def book_home_shifa(req: HomeShifaBookingRequest):
    data = supabase.table("home_shifa_bookings").insert(req.model_dump()).execute()
    return {"status": "Home Shifa Dispatch Requested", "booking": data.data}


@app.get("/api/top6/{node_id}/{specialty}")
def get_top6_directory(node_id: int, specialty: str):
    specialists = (
        supabase.table("top6_directory")
        .select("*")
        .eq("node_id", node_id)
        .eq("specialty", specialty)
        .eq("entity_type", "Specialist")
        .order("rank_position")
        .limit(6)
        .execute()
    )
    facilities = (
        supabase.table("top6_directory")
        .select("*")
        .eq("node_id", node_id)
        .eq("specialty", specialty)
        .eq("entity_type", "Facility")
        .order("rank_position")
        .limit(6)
        .execute()
    )
    return {
        "node_id": node_id,
        "specialty": specialty,
        "top_6_specialists": specialists.data,
        "top_6_facilities": facilities.data,
    }


@app.post("/api/onboarding")
def submit_onboarding(req: OnboardingRequest):
    data = supabase.table("hbcs_onboarding_queue").insert(req.model_dump()).execute()
    return {"status": "Submitted to Honeybee Code Studio Audit Queue", "record": data.data}


@app.post("/api/cron/9am-downgrade")
def auto_downgrade_unconfirmed():
    res = (
        supabase.table("top6_directory")
        .update({"live_status_color": "Slate Gray"})
        .neq("live_status_color", "Crimson")
        .execute()
    )
    return {"message": "9:00 AM Auto-Downgrade executed", "updated_count": len(res.data)}


app.include_router(whatsapp_router)
app.include_router(outbound_cron_router)
```

### `whatsapp_webhook.py`

```python
import os
import hmac
import hashlib
import httpx
from datetime import datetime, timezone
from fastapi import APIRouter, Request, HTTPException, Query
from supabase import create_client, Client

router = APIRouter(prefix="/api/webhooks/whatsapp", tags=["WhatsApp"])

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],
)

WHATSAPP_VERIFY_TOKEN = os.environ["WHATSAPP_VERIFY_TOKEN"]
WHATSAPP_APP_SECRET = os.environ["WHATSAPP_APP_SECRET"]
WHATSAPP_ACCESS_TOKEN = os.environ["WHATSAPP_ACCESS_TOKEN"]
WHATSAPP_PHONE_NUMBER_ID = os.environ["WHATSAPP_PHONE_NUMBER_ID"]
GRAPH_API_VERSION = os.environ.get("META_GRAPH_API_VERSION", "v21.0")


@router.get("")
def verify_whatsapp_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_challenge: str = Query(None, alias="hub.challenge"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
):
    if hub_mode == "subscribe" and hub_verify_token == WHATSAPP_VERIFY_TOKEN:
        return int(hub_challenge)
    raise HTTPException(status_code=403, detail="Invalid verification token")


def verify_meta_signature(raw_body: bytes, signature_header: str) -> bool:
    if not signature_header or not signature_header.startswith("sha256="):
        return False
    expected_sig = hmac.new(
        WHATSAPP_APP_SECRET.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(f"sha256={expected_sig}", signature_header)


@router.post("")
async def handle_whatsapp_event(request: Request):
    raw_body = await request.body()
    signature = request.headers.get("X-Hub-Signature-256", "")

    if not verify_meta_signature(raw_body, signature):
        raise HTTPException(status_code=401, detail="Invalid Meta HMAC signature")

    payload = await request.json()
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            messages = change.get("value", {}).get("messages", [])
            for msg in messages:
                sender_phone = msg.get("from")
                msg_type = msg.get("type")

                if msg_type == "interactive":
                    button_id = msg.get("interactive", {}).get("button_reply", {}).get("id", "")
                    if button_id.startswith("CONFIRM_EMERALD_"):
                        directory_id = button_id.replace("CONFIRM_EMERALD_", "")
                        await activate_emerald_status(directory_id, sender_phone)

                elif msg_type == "text":
                    text_body = msg.get("text", {}).get("body", "").strip().upper()
                    if text_body in ["OPEN", "EMERALD", "830"]:
                        await send_whatsapp_reply(
                            sender_phone,
                            "Shafi Shifa: Please tap the 'Confirm Emerald Status' button in your daily 8:30 AM prompt to update your live OPD token status.",
                        )
    return {"status": "ok"}


async def activate_emerald_status(directory_id: str, clinic_phone: str):
    now_iso = datetime.now(timezone.utc).isoformat()
    res = (
        supabase.table("top6_directory")
        .update({"live_status_color": "Emerald", "last_confirmed_at": now_iso})
        .eq("id", directory_id)
        .execute()
    )
    if res.data:
        clinic_name = res.data[0].get("name", "Your Clinic")
        await send_whatsapp_reply(
            clinic_phone,
            f"✅ *{clinic_name}* is now *EMERALD GREEN* on Shafi Shifa. Online tokens are active for today.",
        )


async def send_whatsapp_reply(to_phone: str, text: str):
    url = f"https://graph.facebook.com/{GRAPH_API_VERSION}/{WHATSAPP_PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {WHATSAPP_ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }
    data = {
        "messaging_product": "whatsapp",
        "to": to_phone,
        "type": "text",
        "text": {"body": text},
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        await client.post(url, headers=headers, json=data)
```

### `whatsapp_outbound.py`

```python
import os
import httpx
from fastapi import APIRouter, Header, HTTPException
from supabase import create_client, Client

router = APIRouter(prefix="/api/cron", tags=["Cron Jobs"])

supabase: Client = create_client(
    os.environ["SUPABASE_URL"],
    os.environ["SUPABASE_SERVICE_KEY"],
)

WHATSAPP_ACCESS_TOKEN = os.environ["WHATSAPP_ACCESS_TOKEN"]
WHATSAPP_PHONE_NUMBER_ID = os.environ["WHATSAPP_PHONE_NUMBER_ID"]
CRON_SECRET = os.environ.get("CRON_SECRET", "")
GRAPH_API_VERSION = os.environ.get("META_GRAPH_API_VERSION", "v21.0")


async def send_emerald_checkin_button(to_phone: str, directory_id: str, facility_name: str, node_id: int):
    url = f"https://graph.facebook.com/{GRAPH_API_VERSION}/{WHATSAPP_PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {WHATSAPP_ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": to_phone,
        "type": "interactive",
        "interactive": {
            "type": "button",
            "header": {"type": "text", "text": "Shafi Shifa • Daily 8:30 AM Check-In"},
            "body": {
                "text": (
                    f"Assalam-o-Alaikum *{facility_name}* (Node {node_id}),\n\n"
                    "Tap below before *9:00 AM* to keep your live OPD status *EMERALD GREEN* for online patient tokens today."
                )
            },
            "footer": {"text": "Honeybee Code Studio • Gujranwala Network"},
            "action": {
                "buttons": [
                    {
                        "type": "reply",
                        "reply": {
                            "id": f"CONFIRM_EMERALD_{directory_id}",
                            "title": "Confirm Emerald Status",
                        },
                    }
                ]
            },
        },
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(url, headers=headers, json=payload)
        return response.status_code, response.json()


@router.post("/830am-checkin")
async def broadcast_830am_checkins(authorization: str = Header(None)):
    if CRON_SECRET and authorization != f"Bearer {CRON_SECRET}":
        raise HTTPException(status_code=401, detail="Unauthorized cron trigger")

    res = (
        supabase.table("top6_directory")
        .select("id, name, node_id, contact_whatsapp")
        .eq("is_verified", True)
        .neq("contact_whatsapp", None)
        .execute()
    )
    clinics = res.data or []
    sent_count = 0
    errors = []

    for clinic in clinics:
        phone = clinic.get("contact_whatsapp")
        if not phone:
            continue
        status_code, body = await send_emerald_checkin_button(
            to_phone=phone,
            directory_id=clinic["id"],
            facility_name=clinic["name"],
            node_id=clinic["node_id"],
        )
        if status_code in (200, 201):
            sent_count += 1
        else:
            errors.append({"id": clinic["id"], "error": body})

    return {
        "status": "8:30 AM Check-In Broadcast Complete",
        "total_verified_clinics": len(clinics),
        "messages_sent": sent_count,
        "errors": errors,
    }
```

## Part 6: Deployment, Verification & Browser Test Console

### `.env.example`

```env
GEMINI_API_KEY=your_google_ai_studio_key
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
WHATSAPP_VERIFY_TOKEN=hbcs_shafishifa_verify_2026
WHATSAPP_APP_SECRET=your_meta_app_secret
WHATSAPP_ACCESS_TOKEN=your_meta_cloud_api_token
WHATSAPP_PHONE_NUMBER_ID=your_whatsapp_business_phone_id
META_GRAPH_API_VERSION=v21.0
CRON_SECRET=your_random_cron_secret_token
```

### `requirements.txt`

```text
fastapi==0.115.6
uvicorn[standard]==0.34.0
google-genai==1.5.0
supabase==2.11.0
pydantic==2.10.4
httpx==0.28.1
```

### `Dockerfile`

```dockerfile
FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### `vercel.json`

*(03:30 UTC = 8:30 AM PKT Check-In; 04:00 UTC = 9:00 AM PKT Auto-Downgrade)*

```json
{
  "version": 2,
  "builds": [
    {
      "src": "main.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "main.py"
    }
  ],
  "crons": [
    {
      "path": "/api/cron/830am-checkin",
      "schedule": "30 3 * * *"
    },
    {
      "path": "/api/cron/9am-downgrade",
      "schedule": "0 4 * * *"
    }
  ]
}
```

### `verify_stack.py`

```python
import os
import httpx
from supabase import create_client

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_SERVICE_KEY = os.environ["SUPABASE_SERVICE_KEY"]
API_BASE_URL = os.environ.get("API_BASE_URL", "http://127.0.0.1:8000")


def run_checks():
    print("1. Checking Supabase 36-Node Count...")
    sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    nodes = sb.table("honeycomb_nodes").select("node_id", count="exact").execute()
    assert nodes.count == 36, f"Expected 36 nodes in DB, found {nodes.count}"
    print("   [PASS] All 36 Gujranwala Division nodes verified in Supabase.")

    print("2. Testing AI Triage Endpoint...")
    triage_res = httpx.post(
        f"{API_BASE_URL}/api/triage",
        json={"node_id": 2, "symptoms": "Mild fever and knee pain in Model Town.", "language": "en"},
        timeout=30.0,
    )
    assert triage_res.status_code == 200, f"Triage failed: {triage_res.text}"
    print("   [PASS] AI Triage responded successfully.")

    print("3. Testing Top 6 Directory Endpoint...")
    dir_res = httpx.get(f"{API_BASE_URL}/api/top6/1/Cardiology", timeout=15.0)
    assert dir_res.status_code == 200, f"Top 6 failed: {dir_res.text}"
    data = dir_res.json()
    assert len(data["top_6_specialists"]) <= 6 and len(data["top_6_facilities"]) <= 6
    print("   [PASS] Top 6 Specialist & Facility limits verified.")

    print("\nAll Shafi Shifa backend checks passed!")


if __name__ == "__main__":
    run_checks()
```

### `test_console.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shafi Shifa — HBCS API Test Console</title>
  <style>
    :root { --navy: #0f2942; --teal: #0d7377; --emerald: #10b981; --slate: #64748b; --bg: #f8fafc; }
    body { font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: #1e293b; margin: 0; padding: 20px; }
    .container { max-width: 960px; margin: 0 auto; }
    header { background: var(--navy); color: #fff; padding: 18px 24px; border-radius: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    header h1 { margin: 0; font-size: 1.3rem; }
    header span { font-size: 0.85rem; color: #cbd5e1; }
    .url-bar { display: flex; gap: 10px; margin-bottom: 20px; background: #fff; padding: 12px; border-radius: 10px; border: 1px solid #e2e8f0; }
    .url-bar input { flex: 1; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: monospace; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .card { background: #fff; padding: 18px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .card h2 { margin: 0 0 12px 0; font-size: 1.05rem; color: var(--navy); border-bottom: 2px solid var(--teal); padding-bottom: 6px; }
    label { display: block; font-size: 0.82rem; font-weight: 600; margin: 8px 0 4px; }
    input, select, textarea { width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.9rem; }
    button { margin-top: 12px; width: 100%; padding: 10px; background: var(--teal); color: #fff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; }
    button:hover { opacity: 0.92; }
    button.emerald { background: var(--emerald); }
    button.slate { background: var(--slate); }
    .output-box { background: #0f172a; color: #38bdf8; padding: 16px; border-radius: 12px; font-family: monospace; font-size: 0.88rem; white-space: pre-wrap; min-height: 160px; overflow-x: auto; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Shafi Shifa • API Test Console</h1>
        <span>Honeybee Code Studio • Gujranwala 36-Node Network</span>
      </div>
      <span>Status: Local / Cloud Ready</span>
    </header>

    <div class="url-bar">
      <input type="text" id="baseUrl" value="http://127.0.0.1:8000" placeholder="Backend Base URL" />
      <input type="password" id="cronSecret" placeholder="Optional CRON_SECRET" style="max-width: 220px;" />
    </div>

    <div class="grid">
      <div class="card">
        <h2>1. AI Triage & Home Shifa</h2>
        <label>Node ID (1–36)</label>
        <input type="number" id="triageNode" value="2" min="1" max="36" />
        <label>Language</label>
        <select id="triageLang">
          <option value="en">English</option>
          <option value="ur">Urdu (اردو)</option>
        </select>
        <label>Symptoms</label>
        <textarea id="triageSymptoms" rows="3">Mild fever and joint pain for 2 days in Model Town. Need home nurse or doctor.</textarea>
        <button onclick="testTriage()">Run AI Triage</button>
      </div>

      <div class="card">
        <h2>2. Top 6 Specialists & Facilities</h2>
        <label>Node ID (1–36)</label>
        <input type="number" id="dirNode" value="1" min="1" max="36" />
        <label>Specialty</label>
        <select id="dirSpec">
          <option value="Cardiology">Cardiology</option>
          <option value="Pediatrics">Pediatrics</option>
          <option value="Gynecology">Gynecology</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="General Medicine">General Medicine</option>
        </select>
        <button onclick="testTop6()">Fetch Top 6 Lists</button>
      </div>

      <div class="card">
        <h2>3. HBCS / Node / Allied Onboarding</h2>
        <label>Category</label>
        <select id="onbCat">
          <option value="Pharmacy_HBCS">Pharmacy (HBCS)</option>
          <option value="Gateway_UC">Gateway UC / Clinic</option>
          <option value="Allied_Health">Allied Health Professional</option>
        </select>
        <label>Node ID (1–36)</label>
        <input type="number" id="onbNode" value="19" min="1" max="36" />
        <label>Entity / Provider Name</label>
        <input type="text" id="onbName" value="Al-Shifa Medicos Kamoke" />
        <label>WhatsApp Number</label>
        <input type="text" id="onbPhone" value="923001234567" />
        <label>License / Council ID</label>
        <input type="text" id="onbLic" value="DL-GRW-2026-01" />
        <button onclick="testOnboarding()">Submit Onboarding</button>
      </div>

      <div class="card">
        <h2>4. Daily WhatsApp & Status Crons</h2>
        <p style="font-size: 0.85rem; color: #475569; margin-top: 0;">
          Manually trigger the 8:30 AM Emerald check-in broadcast or the 9:00 AM Slate Gray auto-downgrade.
        </p>
        <button class="emerald" onclick="triggerCron('/api/cron/830am-checkin')">Trigger 8:30 AM Check-In</button>
        <button class="slate" onclick="triggerCron('/api/cron/9am-downgrade')">Trigger 9:00 AM Downgrade</button>
      </div>
    </div>

    <div class="output-box" id="output">// API JSON response will appear here...</div>
  </div>

  <script>
    const out = document.getElementById("output");
    const getBase = () => document.getElementById("baseUrl").value.replace(/\/$/, "");
    function showResult(label, data) { out.textContent = `=== ${label} ===\n` + JSON.stringify(data, null, 2); }

    async function testTriage() {
      out.textContent = "Running Gemini AI Triage...";
      try {
        const res = await fetch(`${getBase()}/api/triage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            node_id: Number(document.getElementById("triageNode").value),
            language: document.getElementById("triageLang").value,
            symptoms: document.getElementById("triageSymptoms").value
          })
        });
        showResult("AI TRIAGE RESPONSE", await res.json());
      } catch (err) { out.textContent = "Error: " + err.message; }
    }

    async function testTop6() {
      out.textContent = "Fetching Top 6 Specialists & Facilities...";
      const node = document.getElementById("dirNode").value;
      const spec = encodeURIComponent(document.getElementById("dirSpec").value);
      try {
        const res = await fetch(`${getBase()}/api/top6/${node}/${spec}`);
        showResult("TOP 6 DIRECTORY", await res.json());
      } catch (err) { out.textContent = "Error: " + err.message; }
    }

    async function testOnboarding() {
      out.textContent = "Submitting HBCS Onboarding Record...";
      try {
        const res = await fetch(`${getBase()}/api/onboarding`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            onboarding_category: document.getElementById("onbCat").value,
            node_id: Number(document.getElementById("onbNode").value),
            entity_name: document.getElementById("onbName").value,
            contact_whatsapp: document.getElementById("onbPhone").value,
            license_or_council_id: document.getElementById("onbLic").value,
            cold_chain_available: true,
            hbcs_sync_ready: true
          })
        });
        showResult("ONBOARDING RESPONSE", await res.json());
      } catch (err) { out.textContent = "Error: " + err.message; }
    }

    async function triggerCron(path) {
      out.textContent = `Triggering ${path}...`;
      const secret = document.getElementById("cronSecret").value;
      const headers = secret ? { "Authorization": `Bearer ${secret}` } : {};
      try {
        const res = await fetch(`${getBase()}${path}`, { method: "POST", headers });
        showResult(`CRON (${path})`, await res.json());
      } catch (err) { out.textContent = "Error: " + err.message; }
    }
  </script>
</body>
</html>
```

## Part 7: Top 6 Sample Directory Seeder (`seed_top6_samples.sql`) & Quick-Start

Run this in your **Supabase SQL Editor** *after* seeding the 36 nodes so your Top 6 tables display live test rows immediately. Replace these `"Sample Only — Verification Pending"` records with verified Gujranwala Division providers before public launch.

### `seed_top6_samples.sql`

```sql
-- Sample Top 6 Cardiology Specialists & Facilities for Node 1 (Civil Lines / DHQ Hub)
INSERT INTO top6_directory (
    node_id, specialty, entity_type, rank_position, name,
    qualification_or_tier, contact_whatsapp, live_status_color,
    fee_tier_color, fee_pkr, is_verified
) VALUES
-- Top 6 Specialists (Node 1 - Cardiology)
(1, 'Cardiology', 'Specialist', 1, 'Sample Cardiologist 1 — Verification Pending', 'MBBS, FCPS (Cardiology)', '923000000001', 'Emerald', 'Blue', 2000, TRUE),
(1, 'Cardiology', 'Specialist', 2, 'Sample Cardiologist 2 — Verification Pending', 'MBBS, Dip. Card', '923000000002', 'Emerald', 'Gold', 1500, TRUE),
(1, 'Cardiology', 'Specialist', 3, 'Sample Cardiologist 3 — Verification Pending', 'MBBS, FCPS (Medicine & Card)', '923000000003', 'Amber', 'Blue', 2500, TRUE),
(1, 'Cardiology', 'Specialist', 4, 'Sample Cardiologist 4 — Verification Pending', 'MBBS, MD (Cardiology)', '923000000004', 'Emerald', 'Green', 0, TRUE),
(1, 'Cardiology', 'Specialist', 5, 'Sample Cardiologist 5 — Verification Pending', 'MBBS, FCPS (Interventional)', '923000000005', 'Slate Gray', 'Blue', 3000, TRUE),
(1, 'Cardiology', 'Specialist', 6, 'Sample Cardiologist 6 — Verification Pending', 'MBBS, MRCP (UK)', '923000000006', 'Emerald', 'Gold', 2000, TRUE),

-- Top 6 Facilities (Node 1 - Cardiology)
(1, 'Cardiology', 'Facility', 1, 'DHQ Teaching Hospital Cardiac Unit (Sample)', 'Central Hub • Deep Navy', '923000000011', 'Crimson', 'Green', 0, TRUE),
(1, 'Cardiology', 'Facility', 2, 'Civil Lines Heart Center (Sample)', 'Central Hub • Deep Navy', '923000000012', 'Emerald', 'Gold', 1500, TRUE),
(1, 'Cardiology', 'Facility', 3, 'Gujranwala Cardiac Care Clinic (Sample)', 'Central Hub • Deep Navy', '923000000013', 'Emerald', 'Blue', 2000, TRUE),
(1, 'Cardiology', 'Facility', 4, 'Al-Shifa Heart & Diagnostics (Sample)', 'Central Hub • Deep Navy', '923000000014', 'Amber', 'Blue', 1800, TRUE),
(1, 'Cardiology', 'Facility', 5, 'Trust Cardiac OPD Civil Lines (Sample)', 'Central Hub • Deep Navy', '923000000015', 'Emerald', 'Green', 0, TRUE),
(1, 'Cardiology', 'Facility', 6, 'City ECG & Echo Hub (Sample)', 'Central Hub • Deep Navy', '923000000016', 'Slate Gray', 'Blue', 1200, TRUE)
ON CONFLICT (node_id, specialty, entity_type, rank_position) DO NOTHING;
```

### Quick-Start Execution Sequence

1. **Google AI Studio:** Paste **Prompt 1A** → **Prompt 1B** → **Prompt 1C** into the **Build** tab.
2. **Supabase:** Run `schema.sql` in the SQL Editor.
3. **Seed 36 Nodes:** Run `python seed_nodes.py` locally with your `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`.
4. **Seed Sample Top 6:** Run `seed_top6_samples.sql` in the Supabase SQL Editor.
5. **Run Backend & Verify:** Start `uvicorn main:app --reload --port 8000`, run `python verify_stack.py`, and open `test_console.html` in Chrome.