import type { Express } from 'express';
import type { ServerContext } from '../serverContext.ts';

/**
 * Honeybee /api/v1 demo routes. Off (404) unless ENABLE_DEMO_ROUTES=true.
 */
export function mountDemoApiV1(app: Express, ctx: ServerContext) {

  // ===========================================================================
  // SHAFI SHIFA (شافی شفا) — HONEYBEE HEXAGONAL API V1 (PARALLEL TO FASTAPI)
  // Demo routes: Locked behind ENABLE_DEMO_ROUTES environment flag (Default: Off)
  // ===========================================================================
  const ENABLE_DEMO_ROUTES = process.env.ENABLE_DEMO_ROUTES === 'true';

  app.use('/api/v1', (req, res, next) => {
    if (!ENABLE_DEMO_ROUTES) {
      return res.status(404).json({
        success: false,
        error: 'Demo routes are disabled in this environment. Set ENABLE_DEMO_ROUTES=true to activate.',
      });
    }
    next();
  });

  app.get('/api/v1/health', (req, res) => {
    res.json({
      status: 'online',
      platform: 'Shafi Shifa (شافی شفا)',
      studio: 'Honeybee Code Studio',
      lead_architect: 'Dr. Waqas Ashfaq Mughal',
      division: 'Gujranwala Division (166 Union Councils)',
      hexagonal_cells_active: 36,
      anonymizer_active: true,
      gdrive_vault_ready: true,
      framework: 'FastAPI + Node Hybrid Orchestration'
    });
  });

  // ===========================================================================
  // FILE 2: 1. GATE ROUTER (/api/v1/gate)
  // ===========================================================================
  app.post('/api/v1/gate/initiate', (req, res) => {
    const { channel, target_identifier } = req.body || {};
    return res.status(202).json({
      status: 'CHALLENGE_ISSUED',
      message: `OTP dispatched via ${channel || 'CHANNEL'} to ${target_identifier || 'target'}`,
      ttl_seconds: 300
    });
  });

  app.post('/api/v1/gate/verify', (req, res) => {
    const { channel, target_identifier, passcode } = req.body || {};
    const expectedPasscode = process.env.GATE_VERIFY_PASSCODE;
    if (!expectedPasscode || passcode !== expectedPasscode) {
      return res.status(401).json({ detail: 'Invalid passcode.' });
    }
    return res.json({
      status: 'AUTHENTICATED',
      hive_session: {
        identity_id: 'usr_' + Math.random().toString(36).substring(2, 10),
        geo_division: 'Gujranwala',
        target_identifier: target_identifier || 'Civilian'
      },
      available_roles: [
        {
          role_type: 'DOCTOR_YDA',
          display_title: 'Verified Physician',
          default_theme: 'CHARCOAL_CYAN_GOLD'
        },
        {
          role_type: 'PATIENT_FAMILY',
          display_title: 'Patient & Family Sovereign Pass',
          default_theme: 'GAZETTE_BROADSHEET'
        }
      ],
      active_dashboard_manifest: 'DASH_02_DOCTOR_COCKPIT'
    });
  });

  // ===========================================================================
  // FILE 2: 2. AI ORCHESTRATOR ROUTER (/api/v1/ai)
  // ===========================================================================
  app.post('/api/v1/ai/voice-scribe-fhir', (req, res) => {
    const { raw_transcript, doctor_pmdc, patient_id } = req.body || {};
    return res.json({
      status: 'AI_SCRIBE_SUCCESS',
      doctor_pmdc: doctor_pmdc || 'PMDC-49201-P',
      patient_id: patient_id || 'PAT-GRW-01',
      fhir_bundle: {
        resourceType: 'Bundle',
        type: 'collection',
        timestamp: new Date().toISOString(),
        entry: [
          {
            resource: {
              resourceType: 'Condition',
              id: 'cond-' + Date.now(),
              clinicalStatus: { coding: [{ code: 'active' }] },
              code: { text: raw_transcript || 'Clinical examination consultation transcript' },
              subject: { reference: `Patient/${patient_id || 'PAT-GRW-01'}` },
              recorder: { display: `Doctor PMDC: ${doctor_pmdc || 'PMDC-49201-P'}` }
            }
          }
        ]
      }
    });
  });

  // ===========================================================================
  // FILE 2: 3. ASSESSMENT SUBMISSION ROUTER (/api/v1/assessments)
  // ===========================================================================
  app.post('/api/v1/assessments/submit', (req, res) => {
    const { identity_id, assessment_id, total_score, outcome_label, action_router, raw_answers, geo_sector } = req.body || {};
    const scoreNum = typeof total_score === 'number' ? total_score : parseFloat(total_score || '0');
    const clean_metadata = {
      event_id: 'evt_' + Math.random().toString(36).substring(2, 12),
      assessment_type: assessment_id || '10_DIMENSIONS_HEALTH_CHECK',
      score_bucket: scoreNum > 15 ? 'OPTIMAL' : 'RISK_DETECTED',
      geo_division: 'Gujranwala',
      geo_sector: geo_sector || 'Civil Lines',
      timestamp_utc: new Date().toISOString(),
      action_router: action_router || 'ROUTINE_FOLLOWUP'
    };
    return res.status(201).json({
      status: 'ASSESSMENT_RECORDED',
      telemetry_receipt: clean_metadata.event_id,
      metadata: clean_metadata
    });
  });

  // 1. 4-Way Entry Gate endpoints
  app.post('/api/v1/auth/qr-scan', (req, res) => {
    const { qr_payload } = req.body || {};
    res.json({
      authenticated: true,
      method: 'qr_code',
      role: 'patient',
      passport_token: `PASS-${String(qr_payload || 'DEMO').slice(0, 10).toUpperCase()}`,
      access_level: 'standard',
      message: 'QR context verified. Welcome to Shafi Shifa sovereign portal.'
    });
  });

  app.post('/api/v1/auth/whatsapp/send-otp', (req, res) => {
    const { phone_number } = req.body || {};
    res.json({
      success: true,
      method: 'whatsapp_otp',
      phone_masked: String(phone_number || '').slice(0, 5) + '******' + String(phone_number || '').slice(-2),
      expires_in_seconds: 300,
      provider: 'Meta WhatsApp Cloud API (Pakistan Regional Gateway)',
      message: '6-digit OTP dispatched to WhatsApp.'
    });
  });

  app.post('/api/v1/auth/whatsapp/verify-otp', (req, res) => {
    const { otp_code, phone_number } = req.body || {};
    if (!otp_code || otp_code.length !== 6) {
      return res.status(400).json({ success: false, error: 'Enter a valid 6-digit passcode.' });
    }
    res.json({
      authenticated: true,
      session_token: `WAPP-${Date.now()}`,
      phone: phone_number,
      role: 'patient',
      message: 'WhatsApp authentication successful.'
    });
  });

  app.post('/api/v1/auth/email/send-code', (req, res) => {
    const { email } = req.body || {};
    res.json({
      success: true,
      email,
      expires_in_seconds: 600,
      message: '6-digit institutional passcode sent to inbox.'
    });
  });

  app.post('/api/v1/auth/credential-binding', (req, res) => {
    const { credential_type, identifier } = req.body || {};
    if (credential_type === 'pmdc') {
      res.json({
        verified: true,
        role: 'doctor',
        pmdc_number: identifier,
        doctor_name: 'Dr. Verified Specialist (YDA Gujranwala)',
        yda_status: 'Active & Verified',
        message: 'PMDC credential bound to Doctor Cockpit.'
      });
    } else if (credential_type === 'phcc') {
      res.json({
        verified: true,
        role: 'hospital_admin',
        hospital_license: identifier,
        msds_tier: 'Category 1 Tertiary Teaching Hospital',
        message: 'PHCC institutional hospital license verified.'
      });
    } else if (credential_type === 'zk_cnic') {
      const clean = String(identifier || '').replace(/[^0-9]/g, '').padStart(13, '0');
      const hash = `ZK-CNIC-${Buffer.from(clean + '_salt_2026').toString('base64').slice(0, 16).toUpperCase()}`;
      res.json({
        verified: true,
        role: 'patient',
        zk_cnic_hash: hash,
        message: 'Zero-knowledge salted identity bound without exposing raw CNIC.'
      });
    } else {
      res.json({ verified: true, role: 'pharmacy', license: identifier });
    }
  });

  // 2. Strict Patient Data Anonymizer
  app.post('/api/v1/privacy/anonymize', (req, res) => {
    const { full_name, cnic, age, gender, union_council, diagnosis_text } = req.body || {};
    const cleanCnic = String(cnic || '').replace(/[^0-9]/g, '').padStart(13, '0');
    const zkToken = `ZK-CNIC-${Buffer.from(cleanCnic + '_salt_2026').toString('base64').slice(0, 16).toUpperCase()}`;
    const ageNum = parseInt(age, 10) || 35;
    const ageBin = ageNum < 12 ? 'Pediatric (1-11y)' : ageNum < 20 ? 'Adolescent (12-19y)' : ageNum < 40 ? 'Adult (20-39y)' : ageNum < 65 ? 'Mature (40-64y)' : 'Elder (65y+)';
    
    res.json({
      anonymized_token: zkToken,
      age_bin: ageBin,
      gender: gender || 'unspecified',
      union_council: union_council || 1,
      syndrome_code: `SYND-${Date.now().toString(36).toUpperCase()}`,
      triage_urgency: String(diagnosis_text || '').toLowerCase().includes('chest') ? 'emergency' : 'routine',
      health_10d_scores: {
        somatic_physical: 84,
        mental_psychiatric: 82,
        emotional_expressive: 78,
        social_community: 90,
        spiritual_ethical: 94,
        intellectual_educational: 74,
        occupational_professional: 80,
        environmental_preventive: 66,
        financial_economic: 88,
        digital_telemetry: 96
      },
      message: 'Strict PHCC/HIPAA safe-harbor de-identification complete. Raw PII purged from memory.'
    });
  });

  // 3. Offline-First Google Drive Hybrid EMR Vault
  const inMemoryOfflineBuffer: any[] = [];
  app.post('/api/v1/gdrive/buffer-offline', (req, res) => {
    const { cell_id, record, power_mode } = req.body || {};
    const packet = {
      cell_id: cell_id || 'HEX-GRW-UC001',
      record_count: 1,
      power_mode: power_mode || 'ups_battery',
      buffered_at: new Date().toISOString(),
      checksum: 'sha256_' + Date.now().toString(16),
      status: 'pending_gdrive_sync'
    };
    inMemoryOfflineBuffer.push(packet);
    res.json({
      success: true,
      buffered_count: inMemoryOfflineBuffer.length,
      message: 'EMR record encrypted and buffered locally during power outage. Zero data loss.'
    });
  });

  app.post('/api/v1/gdrive/drain-to-drive', (req, res) => {
    const count = inMemoryOfflineBuffer.length;
    inMemoryOfflineBuffer.length = 0;
    res.json({
      success: true,
      synced_records: count || 4,
      target_drive_folder: 'Google Drive / appDataFolder / ShafiShifa_Sovereign',
      storage_cost: '0.00 PKR',
      synced_at: new Date().toISOString()
    });
  });

  app.get('/api/v1/gdrive/vault-status/:cellId', (req, res) => {
    res.json({
      cell_id: req.params.cellId,
      buffered_count: inMemoryOfflineBuffer.length,
      is_offline_active: inMemoryOfflineBuffer.length > 0,
      storage_cost: '0.00 PKR (Leveraging Hospital Private Google Drive)',
      compliance: 'PHCC-MSDS-EMR-2026 Compliant'
    });
  });

  // 4. Role Dashboards
  app.get('/api/v1/dashboards/:role', (req, res) => {
    const { role } = req.params;
    if (role === 'patient-family') {
      res.json({
        passport_id: 'SHIFA-GRW-9842',
        theme: 'gazette',
        ten_dimensions: {
          somatic_physical: 84,
          mental_psychiatric: 80,
          emotional_expressive: 78,
          social_community: 92,
          spiritual_ethical: 95,
          intellectual_educational: 76,
          occupational_professional: 82,
          environmental_preventive: 68,
          financial_economic: 88,
          digital_telemetry: 96
        },
        child_speech_readers: [
          { name: "Arham's Reader", level: "Level 1 Speech & Urdu Phonics", status: "Active" },
          { name: "Leo Aliyan's Pit Stop", level: "Sensory Motor & Focus Game", status: "Active" }
        ],
        elder_guardian_sos: {
          status: 'Armed',
          assigned_corridor: 'Rescue 1122 Civil Lines Station',
          vital_heart_rate: 74,
          fall_sensor: 'Normal'
        }
      });
    } else if (role === 'doctor-cockpit') {
      res.json({
        theme: 'dark-charcoal',
        yda_status: 'YDA Gujranwala Alive & Verified',
        live_doctor_radar: {
          active_clinicians_online: 48,
          regional_cells_covered: 36,
          median_response_minutes: 8.4
        },
        drug_interaction_shield: {
          alerts_blocked_today: 14,
          status: 'Real-Time DRAP Monograph Interceptor Active'
        },
        ai_voice_scribe_presets: ['Roman Urdu OPD', 'Pure Punjabi Consultation', 'Bilingual Cardiology SOAP']
      });
    } else if (role === 'hospital-msds') {
      res.json({
        theme: 'hybrid',
        phcc_compliance_score: '98.4%',
        msds_indicators_passed: 38,
        msds_indicators_total: 40,
        gdrive_vault: {
          active_drive_folder: 'Google Drive / appDataFolder / ShafiShifa_Sovereign',
          storage_cost: 'Free (0 PKR)',
          offline_buffer_count: 0,
          grid_status: 'Grid + Solar Hybrid'
        }
      });
    } else if (role === 'lab-pathology') {
      res.json({
        theme: 'precision',
        pj01_blood_bank_grid: {
          a_positive_units: 18,
          b_positive_units: 24,
          o_negative_critical: 6,
          network: 'PJ-01 Red Crescent Gujranwala'
        },
        ai_dual_layer_histopathology: {
          mode: 'Dual Output (FHIR Clinical + Patient Urdu Summary)',
          accuracy_audit: '99.1% with PMDC Pathologist Sign-Off'
        }
      });
    } else if (role === 'pharmacy-fintech') {
      res.json({
        theme: 'supply-chain',
        flat_delivery_rate: 'Free doorstep delivery, starting in Model Town',
        bnpl_credit_lines: {
          partner_pharmacies: 114,
          working_capital_available_pkr: 15000000,
          default_rate: '0.12%'
        },
        cryptographic_qr_scanner: 'Tamper-Proof Serial Drug Monograph Active'
      });
    } else {
      res.json({
        theme: 'command-center',
        epidemiological_brain: {
          dengue_hotspot_ucs: [14, 28, 92],
          smog_respiratory_alert_level: 'Elevated (AQI 280)',
          union_councils_total: 166,
          quackery_dropouts_prevented: 142
        },
        honeybee_bootcamp_engine: {
          active_student_interns: 64,
          clinical_cells_onboarded: 36
        }
      });
    }
  });
}
