-- Shafi Shifa (شافی شفا) · WhatsApp patient menu daily totals (SS-5)
-- Stores ONLY daily aggregate counts per non-identifying menu row.
-- Never stores phone numbers, BSUIDs, message bodies, department keys, or locations (Rule R11).

CREATE TABLE IF NOT EXISTS whatsapp_patient_menu_totals (
  day_pkt DATE NOT NULL,
  menu_row TEXT NOT NULL CHECK (
    menu_row IN (
      'emergency',
      'menu',
      'menu:open',
      'menu:find_doctor',
      'menu:home_visit',
      'menu:medicines',
      'menu:human_help',
      'menu:emergency',
      'open:medicine',
      'open:surgery',
      'open:24x7',
      'open:department'
    )
  ),
  hit_count INTEGER NOT NULL DEFAULT 0 CHECK (hit_count >= 0),
  PRIMARY KEY (day_pkt, menu_row)
);

ALTER TABLE whatsapp_patient_menu_totals ENABLE ROW LEVEL SECURITY;

-- Server-only (service role). No anon or authenticated policies.

CREATE OR REPLACE FUNCTION increment_whatsapp_patient_menu_total(
  p_day_pkt DATE,
  p_menu_row TEXT
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO whatsapp_patient_menu_totals (day_pkt, menu_row, hit_count)
  VALUES (p_day_pkt, p_menu_row, 1)
  ON CONFLICT (day_pkt, menu_row)
  DO UPDATE SET hit_count = whatsapp_patient_menu_totals.hit_count + 1;
END;
$$;

-- Supabase lets everyone call a new function by default. Only the server may add to the totals.
REVOKE ALL ON FUNCTION increment_whatsapp_patient_menu_total(DATE, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_whatsapp_patient_menu_total(DATE, TEXT) TO service_role;
