-- Shafi Shifa (شافی شفا) — 36-Node Gujranwala Division Honeycomb Hub Schema, RLS & Seeders
-- Idempotent migration for Supabase PostgreSQL
--
-- Applied to the Shafishifa Supabase project on 2026-12-05 in this exact form:
-- * top6_directory has no invented defaults (fee 0 showed as "Free Govt OPD", status 'Slate Gray',
--   last_confirmed_at now()): a missing value stays NULL and the page shows nothing (PROMPT 0 rule 5).
-- * The sample Top 6 rows at the bottom are kept as a comment only. They were marked is_verified = TRUE
--   with fees, live statuses and phone numbers (923000000001…), so the site would have shown them as real.
--   Samples come from buildSampleTop6() in the app, without fee, status or phone (owner's choice 2026-12-05).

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
    -- No defaults: a missing status or fee shows nothing, never "Free OPD" or a guessed state.
    live_status_color VARCHAR(20) CHECK (live_status_color IN ('Emerald', 'Amber', 'Crimson', 'Slate Gray')),
    fee_tier_color VARCHAR(20) CHECK (fee_tier_color IN ('Green', 'Blue', 'Gold')),
    fee_pkr INT CHECK (fee_pkr IS NULL OR fee_pkr >= 0),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    last_confirmed_at TIMESTAMPTZ,
    UNIQUE (node_id, specialty, entity_type, rank_position)
);

-- 3. Shafi Home & Home Shifa Bookings
CREATE TABLE IF NOT EXISTS home_shifa_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id INT REFERENCES honeycomb_nodes(node_id),
    patient_phone VARCHAR(20) NOT NULL,
    service_type VARCHAR(50) NOT NULL,
    preferred_slot VARCHAR(50) NOT NULL,
    triage_urgency VARCHAR(30) DEFAULT 'Routine', -- chosen by the patient in the form, not by AI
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
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'honeycomb_nodes' AND policyname = 'Public read 36 nodes') THEN
    CREATE POLICY "Public read 36 nodes" ON honeycomb_nodes FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'top6_directory' AND policyname = 'Public read verified directory') THEN
    CREATE POLICY "Public read verified directory" ON top6_directory FOR SELECT TO anon USING (is_verified = TRUE);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'home_shifa_bookings' AND policyname = 'Allow public insert home shifa bookings') THEN
    CREATE POLICY "Allow public insert home shifa bookings" ON home_shifa_bookings FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'hbcs_onboarding_queue' AND policyname = 'Allow public insert hbcs onboarding') THEN
    CREATE POLICY "Allow public insert hbcs onboarding" ON hbcs_onboarding_queue FOR INSERT TO anon WITH CHECK (true);
  END IF;
END $$;

-- Seed Exact 36 Gujranwala Division Honeycomb Nodes
INSERT INTO honeycomb_nodes (node_id, tehsil, uc_code, area_en, area_ur, facility_tier) VALUES
(1, 'Gujranwala City', 'UC-01', 'Civil Lines / DHQ Hub', 'سول لائنز / ڈی ایچ کیو حب', 'Central Hub'),
(2, 'Gujranwala City', 'UC-02', 'Model Town', 'ماڈل ٹاؤن', 'Central Hub'),
(3, 'Gujranwala City', 'UC-03', 'Satellite Town', 'سیٹلائٹ ٹاؤن', 'Central Hub'),
(4, 'Gujranwala City', 'UC-04', 'Peoples Colony', 'پیپلز کالونی', 'Central Hub'),
(5, 'Gujranwala City', 'UC-05', 'Wapda Town', 'واپڈا ٹاؤن', 'Central Hub'),
(6, 'Gujranwala City', 'UC-06', 'DC Colony / Rahwali', 'ڈی سی کالونی / راہوالی', 'Central Hub'),
(7, 'Gujranwala City', 'UC-07', 'Sialkoti Gate / Old City', 'سیالکوٹی دروازہ / اندرون شہر', 'Central Hub'),
(8, 'Gujranwala City', 'UC-08', 'Khiali Shahpur', 'خیالی شاہ پور', 'Peripheral UC'),
(9, 'Gujranwala City', 'UC-09', 'Nandi Pur', 'نندی پور', 'Peripheral UC'),
(10, 'Gujranwala City', 'UC-10', 'Shaheenabad / Gondlanwala', 'شاہین آباد / گوندلانوالہ', 'Peripheral UC'),
(11, 'Gujranwala City', 'UC-11', 'Baghbanpura', 'باغبانپورہ', 'Peripheral UC'),
(12, 'Gujranwala City', 'UC-12', 'Master City / Chan Da Qila', 'ماسٹر سٹی / چن دا قلعہ', 'Central Hub'),
(13, 'Gujranwala Saddar', 'UC-13', 'Aroop', 'عروپ', 'Peripheral UC'),
(14, 'Gujranwala Saddar', 'UC-14', 'Qila Didar Singh', 'قلعہ دیدار سنگھ', 'Tehsil Hub'),
(15, 'Gujranwala Saddar', 'UC-15', 'Eminabad', 'ایمن آباد', 'Peripheral UC'),
(16, 'Gujranwala Saddar', 'UC-16', 'Ladhewala Warraich', 'لدھے والا وڑائچ', 'Peripheral UC'),
(17, 'Gujranwala Saddar', 'UC-17', 'Ferozewala', 'فیروزوالہ', 'Peripheral UC'),
(18, 'Gujranwala Saddar', 'UC-18', 'Papnakha', 'پپناکھہ', 'Peripheral UC'),
(19, 'Kamoke', 'UC-19', 'Kamoke City / THQ Hub', 'کامونکی شہر / ٹی ایچ کیو حب', 'Tehsil Hub'),
(20, 'Kamoke', 'UC-20', 'Sadho Ki', 'سادھوکی', 'Peripheral UC'),
(21, 'Kamoke', 'UC-21', 'Wahndo', 'واہنڈو', 'Peripheral UC'),
(22, 'Kamoke', 'UC-22', 'Mandiala Tega', 'منڈیالہ تیگہ', 'Peripheral UC'),
(23, 'Kamoke', 'UC-23', 'Tatley Aali', 'تتلے عالی', 'Peripheral UC'),
(24, 'Kamoke', 'UC-24', 'Dera Shah Jamal', 'ڈیرہ شاہ جمال', 'Peripheral UC'),
(25, 'Wazirabad', 'UC-25', 'Wazirabad City / THQ Hub', 'وزیرآباد شہر / ٹی ایچ کیو حب', 'Tehsil Hub'),
(26, 'Wazirabad', 'UC-26', 'Gakkhar Mandi', 'گکھڑ منڈی', 'Tehsil Hub'),
(27, 'Wazirabad', 'UC-27', 'Alipur Chatha', 'علی پور چٹھہ', 'Tehsil Hub'),
(28, 'Wazirabad', 'UC-28', 'Sohdra', 'سوہدرہ', 'Peripheral UC'),
(29, 'Wazirabad', 'UC-29', 'Nizamabad', 'نظام آباد', 'Peripheral UC'),
(30, 'Wazirabad', 'UC-30', 'Rasulnagar', 'رسول نگر', 'Peripheral UC'),
(31, 'Nowshera Virkan', 'UC-31', 'Nowshera Virkan City / THQ Hub', 'نوشہرہ ورکاں شہر / ٹی ایچ کیو حب', 'Tehsil Hub'),
(32, 'Nowshera Virkan', 'UC-32', 'Nokhar', 'نوکھر', 'Peripheral UC'),
(33, 'Nowshera Virkan', 'UC-33', 'Karyal Kalan', 'کڑیال کلاں', 'Peripheral UC'),
(34, 'Nowshera Virkan', 'UC-34', 'Badoki Saikhwan', 'بدوکی سیکھواں', 'Peripheral UC'),
(35, 'Nowshera Virkan', 'UC-35', 'Matto Bhaike', 'متو بھائیکے', 'Peripheral UC'),
(36, 'Nowshera Virkan', 'UC-36', 'Baddo Ratta', 'بدو رتا', 'Peripheral UC')
ON CONFLICT (node_id) DO UPDATE SET
  tehsil = EXCLUDED.tehsil,
  uc_code = EXCLUDED.uc_code,
  area_en = EXCLUDED.area_en,
  area_ur = EXCLUDED.area_ur,
  facility_tier = EXCLUDED.facility_tier;

-- NOT APPLIED (kept for reference only, see the note at the top of this file).
-- -- Sample Top 6 Cardiology Specialists & Facilities for Node 1 (Civil Lines / DHQ Hub)
-- INSERT INTO top6_directory (
--     node_id, specialty, entity_type, rank_position, name,
--     qualification_or_tier, contact_whatsapp, live_status_color,
--     fee_tier_color, fee_pkr, is_verified
-- ) VALUES
-- (1, 'Cardiology', 'Specialist', 1, 'Sample Cardiologist 1 — Verification Pending', 'MBBS, FCPS (Cardiology)', '923000000001', 'Emerald', 'Blue', 2000, TRUE),
-- (1, 'Cardiology', 'Specialist', 2, 'Sample Cardiologist 2 — Verification Pending', 'MBBS, Dip. Card', '923000000002', 'Emerald', 'Gold', 1500, TRUE),
-- (1, 'Cardiology', 'Specialist', 3, 'Sample Cardiologist 3 — Verification Pending', 'MBBS, FCPS (Medicine & Card)', '923000000003', 'Amber', 'Blue', 2500, TRUE),
-- (1, 'Cardiology', 'Specialist', 4, 'Sample Cardiologist 4 — Verification Pending', 'MBBS, MD (Cardiology)', '923000000004', 'Emerald', 'Green', 0, TRUE),
-- (1, 'Cardiology', 'Specialist', 5, 'Sample Cardiologist 5 — Verification Pending', 'MBBS, FCPS (Interventional)', '923000000005', 'Slate Gray', 'Blue', 3000, TRUE),
-- (1, 'Cardiology', 'Specialist', 6, 'Sample Cardiologist 6 — Verification Pending', 'MBBS, MRCP (UK)', '923000000006', 'Emerald', 'Gold', 2000, TRUE),
-- (1, 'Cardiology', 'Facility', 1, 'DHQ Teaching Hospital Cardiac Unit (Sample)', 'Central Hub · Deep Navy', '923000000011', 'Crimson', 'Green', 0, TRUE),
-- (1, 'Cardiology', 'Facility', 2, 'Civil Lines Heart Center (Sample)', 'Central Hub · Deep Navy', '923000000012', 'Emerald', 'Gold', 1500, TRUE),
-- (1, 'Cardiology', 'Facility', 3, 'Gujranwala Cardiac Care Clinic (Sample)', 'Central Hub · Deep Navy', '923000000013', 'Emerald', 'Blue', 2000, TRUE),
-- (1, 'Cardiology', 'Facility', 4, 'Al-Shifa Heart & Diagnostics (Sample)', 'Central Hub · Deep Navy', '923000000014', 'Amber', 'Blue', 1800, TRUE),
-- (1, 'Cardiology', 'Facility', 5, 'Trust Cardiac OPD Civil Lines (Sample)', 'Central Hub · Deep Navy', '923000000015', 'Emerald', 'Green', 0, TRUE),
-- (1, 'Cardiology', 'Facility', 6, 'City ECG & Echo Hub (Sample)', 'Central Hub · Deep Navy', '923000000016', 'Slate Gray', 'Blue', 1200, TRUE)
-- ON CONFLICT (node_id, specialty, entity_type, rank_position) DO NOTHING;
