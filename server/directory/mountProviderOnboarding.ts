import type { Express } from 'express';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import { verifyDoctorRegistrationBackend } from '../doctorVerification.ts';
import { splitDoctorFields } from '../../src/shared/doctorFields.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { applyAndIncrementPromoCode } from '../../src/routes/promo.js';
import type { ServerContext } from '../serverContext.ts';

/**
 * Doctor and provider sign-up with backend PMDC checks and the manual review queue.
 */
export function mountProviderOnboarding(app: Express, ctx: ServerContext) {
  const { imageRouteLimiter, requireFirebaseAuth, requireAppCheck } = ctx;
  // API: Backend Doctor Registration & Manual Review Queue
  app.post('/api/doctors/verify-and-register', requireAppCheck, requireFirebaseAuth, imageRouteLimiter, async (req: any, res: any) => {
    try {
      const payload = req.body || {};

      // 1. Run Backend Verification
      const verification = await verifyDoctorRegistrationBackend(payload);

      if (!verification.isValid) {
        return res.status(400).json({
          success: false,
          error: verification.errors[0] || 'Registration requirements not fulfilled.',
          errors: verification.errors,
          audit: verification.auditTrail,
        });
      }

      const record = verification.sanitizedRecord;

      // Force verificationStatus, status, isDemo, and bind caller auth UID
      record.userId = req.user.uid;
      record.verificationStatus = 'pending';
      record.status = 'pending';
      record.isDemo = false;

      // Server-side validation
      const fullName = typeof record.fullName === 'string' ? record.fullName.trim() : '';
      if (!fullName) {
        return res.status(400).json({ success: false, error: 'Full name is required.' });
      }
      if (fullName.length > 200) {
        return res.status(400).json({ success: false, error: 'Full name exceeds maximum length of 200 characters.' });
      }

      const appIdInput = payload.applicationId || payload.id || payload.appId;
      if (appIdInput && (typeof appIdInput !== 'string' || !/^[A-Za-z0-9_-]{6,100}$/.test(String(appIdInput).trim()))) {
        return res.status(400).json({ success: false, error: 'Application ID must match pattern ^[A-Za-z0-9_-]{6,100}$.' });
      }

      if (Array.isArray(record.qualifications) && record.qualifications.length > 20) {
        return res.status(400).json({ success: false, error: 'Qualifications list cannot exceed 20 items.' });
      }

      if (Array.isArray(record.pmdcCardDataUrls) && record.pmdcCardDataUrls.length > 10) {
        return res.status(400).json({ success: false, error: 'PMDC card data URLs cannot exceed 10 items.' });
      }
      if (Array.isArray(record.pmdcCardFileNames) && record.pmdcCardFileNames.length > 10) {
        return res.status(400).json({ success: false, error: 'PMDC card file names cannot exceed 10 items.' });
      }

      for (const [k, v] of Object.entries(record)) {
        if (k.endsWith('DataUrl') || k.endsWith('DataURL')) {
          if (typeof v === 'string' && v.length > 700000) {
            return res.status(413).json({ success: false, error: `Field ${k} exceeds maximum length of 700,000 characters.` });
          }
          if (Array.isArray(v)) {
            for (const item of v) {
              if (typeof item === 'string' && item.length > 700000) {
                return res.status(413).json({ success: false, error: `Field in ${k} exceeds maximum length of 700,000 characters.` });
              }
            }
          }
        }
      }

      // 2. Promo Code Validation
      const promoInput = payload.appliedPromoCode || payload.promoCode;
      if (promoInput && typeof promoInput === 'string' && promoInput.trim()) {
        const promoResult = await applyAndIncrementPromoCode(firestoreDb, promoInput);
        if (promoResult.success) {
          record.registrationFee = promoResult.discountedFee ?? 2500;
          record.originalFee = 5000;
          record.appliedPromoCode = promoResult.code || 'SHAFI50';
          record.discountPercent = promoResult.discountPercent || 50;
        } else {
          record.registrationFee = 5000;
          record.originalFee = 5000;
          record.appliedPromoCode = null;
          record.discountPercent = 0;
        }
      } else {
        record.registrationFee = 5000;
        record.originalFee = 5000;
        record.appliedPromoCode = null;
        record.discountPercent = 0;
      }

      // 3. Optional AI Receipt Audit Hint
      record.verificationAudit = {
        submittedAt: new Date().toISOString(),
        aiReceiptHint: 'Receipt uploaded; pending manual admin inspection.',
      };

      // 4. Persist Doctor Record using ONE firestoreDb.batch() with batch.create()
      const doctorRef = firestoreDb.collection('doctors').doc();
      const docId = doctorRef.id;
      const doctorPrivateRef = firestoreDb.collection('doctor_private').doc(docId);

      const { publicData, privateData } = splitDoctorFields(record);

      const batch = firestoreDb.batch();
      batch.create(doctorRef, {
        ...publicData,
        userId: req.user.uid,
        status: 'pending',
        verificationStatus: 'pending',
        isDemo: false,
        serverTimestamp: FieldValue.serverTimestamp(),
      });
      batch.create(doctorPrivateRef, {
        ...privateData,
        userId: req.user.uid,
        serverTimestamp: FieldValue.serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (commitErr: any) {
        if (commitErr?.code === 6 || commitErr?.message?.includes('ALREADY_EXISTS') || commitErr?.message?.includes('already exists')) {
          return res.status(409).json({ success: false, error: 'Doctor record with this ID already exists.' });
        }
        throw commitErr;
      }

      const appId = `SS-DOC-${docId.slice(0, 6).toUpperCase()}`;

      // 5. Trigger Meta WhatsApp Admin Notification
      const docPrefix = record.fullName.toLowerCase().startsWith('dr.') ? record.fullName : `Dr. ${record.fullName}`;
      const doctorAdminAlertText = `🚨 New Doctor Application (Pending Review) 🚨\nName: ${docPrefix}\nPMDC: ${record.pmdcNumber}\nPhone: ${record.whatsappPhone}\nSpecialty: ${record.specialty}\nApp ID: ${appId}`;
      
      sendMetaWhatsAppAlert({
        text: doctorAdminAlertText,
      }).catch((alertErr) => {
        console.error('[Background Meta WhatsApp Doctor Alert Error]:', alertErr);
      });

      res.json({
        success: true,
        doctorId: docId,
        appId,
        message: 'Doctor registration submitted successfully and queued for manual admin review.',
        audit: record.verificationAudit,
      });
    } catch (err: any) {
      console.error('Doctor registration backend error:', err?.message || err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error during doctor registration.',
      });
    }
  });

  // API: Universal Provider Application Onboarding Route (Doctors, Pharmacies, Labs)
app.post('/api/providers/apply', requireAppCheck, requireFirebaseAuth, imageRouteLimiter, async (req: any, res: any) => {
  try {
    const { role, publicConsent, ...restBody } = req.body || {};

    if (publicConsent !== true) {
      return res.status(400).json({
        success: false,
        error: 'Public profile consent (publicConsent: true) is required to submit a provider application.',
      });
    }

    if (!role || !['pharmacy', 'lab'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing provider role. Doctors must use /api/doctors/verify-and-register.',
      });
    }

    const {
      id,
      fullName,
      gender,
      category,
      cnicNumber,
      licenseNumber,
      pmdcNumber,
      specialty,
      zoneId,
      zoneNameEn,
      zoneNameUr,
      district,
      experienceYears,
      consultationFee,
      practiceHours,
      whatsappPhone,
      whatsappNumber,
      emailAddress,
      qualifications,
    } = restBody;

    if (!role || !['doctor', 'pharmacy', 'lab'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing provider role. Must be one of: doctor, pharmacy, lab.',
      });
    }

    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
      return res.status(400).json({ success: false, error: 'Full name is required.' });
    }

    const cleanFullName = fullName.trim();
    if (cleanFullName.length > 200) {
      return res.status(400).json({ success: false, error: 'Full name exceeds maximum length of 200 characters.' });
    }

    if (id && (typeof id !== 'string' || !/^[A-Za-z0-9_-]{6,100}$/.test(id.trim()))) {
      return res.status(400).json({ success: false, error: 'Application ID must match pattern ^[A-Za-z0-9_-]{6,100}$.' });
    }

    // Enforce string length limits
    if (cnicNumber && typeof cnicNumber === 'string' && cnicNumber.length > 50) {
      return res.status(400).json({ success: false, error: 'CNIC number exceeds maximum length of 50 characters.' });
    }
    if (licenseNumber && typeof licenseNumber === 'string' && licenseNumber.length > 100) {
      return res.status(400).json({ success: false, error: 'License number exceeds maximum length of 100 characters.' });
    }
    if (pmdcNumber && typeof pmdcNumber === 'string' && pmdcNumber.length > 100) {
      return res.status(400).json({ success: false, error: 'PMDC number exceeds maximum length of 100 characters.' });
    }
    if (specialty && typeof specialty === 'string' && specialty.length > 100) {
      return res.status(400).json({ success: false, error: 'Specialty exceeds maximum length of 100 characters.' });
    }
    if (whatsappPhone && typeof whatsappPhone === 'string' && whatsappPhone.length > 50) {
      return res.status(400).json({ success: false, error: 'WhatsApp phone exceeds maximum length of 50 characters.' });
    }
    if (whatsappNumber && typeof whatsappNumber === 'string' && whatsappNumber.length > 50) {
      return res.status(400).json({ success: false, error: 'WhatsApp number exceeds maximum length of 50 characters.' });
    }
    if (emailAddress && typeof emailAddress === 'string' && emailAddress.length > 150) {
      return res.status(400).json({ success: false, error: 'Email address exceeds maximum length of 150 characters.' });
    }

    // Parse qualifications into an array of strings (max 20 items, max 100 chars each)
    let parsedQualifications: string[] = [];
    if (Array.isArray(qualifications)) {
      if (qualifications.length > 20) {
        return res.status(400).json({ success: false, error: 'Qualifications list cannot exceed 20 items.' });
      }
      parsedQualifications = qualifications
        .filter((q: any) => typeof q === 'string')
        .map((q: string) => q.trim().slice(0, 100))
        .filter(Boolean);
    } else if (typeof qualifications === 'string' && qualifications.trim()) {
      parsedQualifications = [qualifications.trim().slice(0, 100)];
    }

    // DataUrl length check <= 700000 chars
    for (const [k, v] of Object.entries(req.body || {})) {
      if (k.endsWith('DataUrl') || k.endsWith('DataURL')) {
        if (typeof v === 'string' && v.length > 700000) {
          return res.status(413).json({ success: false, error: `Field ${k} exceeds maximum string length of 700,000 characters.` });
        }
      }
    }

    const collectionName = role === 'pharmacy' ? 'pharmacies' : role === 'lab' ? 'labs' : 'doctors';

    const providerPayload = {
      userId: req.user.uid,
      id: typeof id === 'string' && /^[A-Za-z0-9_-]{6,100}$/.test(id.trim()) ? id.trim() : `SS-${role.toUpperCase()}-${Date.now()}`,
      role,
      fullName: cleanFullName,
      gender: typeof gender === 'string' && gender.trim() && gender.length <= 30 ? gender.trim() : null,
      category: typeof category === 'string' ? category.trim() : '',
      cnicNumber: typeof cnicNumber === 'string' ? cnicNumber.trim() : '',
      licenseNumber: typeof licenseNumber === 'string' && licenseNumber.trim() ? licenseNumber.trim() : null,
      pmdcNumber: typeof pmdcNumber === 'string' && pmdcNumber.trim() ? pmdcNumber.trim() : null,
      specialty: typeof specialty === 'string' ? specialty.trim() : '',
      zoneId: typeof zoneId === 'string' ? zoneId.trim() : '',
      zoneNameEn: typeof zoneNameEn === 'string' && zoneNameEn.length <= 150 ? zoneNameEn.trim() : '',
      zoneNameUr: typeof zoneNameUr === 'string' && zoneNameUr.length <= 150 ? zoneNameUr.trim() : '',
      district: typeof district === 'string' ? district.trim() : 'Gujranwala',
      experienceYears: Number(experienceYears) || 0,
      consultationFee: Number(consultationFee) || 0,
      practiceHours: typeof practiceHours === 'string' && practiceHours.length <= 150 ? practiceHours.trim() : '',
      whatsappPhone: typeof whatsappPhone === 'string' ? whatsappPhone.trim() : '',
      whatsappNumber: typeof whatsappNumber === 'string' ? whatsappNumber.trim() : '',
      emailAddress: typeof emailAddress === 'string' ? emailAddress.trim() : '',
      qualifications: parsedQualifications,
      publicConsent: true,
      status: 'pending',
      verificationStatus: 'pending',
      isDemo: false,
      createdAt: new Date().toISOString(),
      serverTimestamp: FieldValue.serverTimestamp(),
    };

    if (role === 'doctor') {
      const doctorRef = firestoreDb.collection('doctors').doc();
      const docId = doctorRef.id;
      const doctorPrivateRef = firestoreDb.collection('doctor_private').doc(docId);

      const { publicData, privateData } = splitDoctorFields(providerPayload);

      const batch = firestoreDb.batch();
      batch.create(doctorRef, {
        ...publicData,
        userId: req.user.uid,
        status: 'pending',
        verificationStatus: 'pending',
        isDemo: false,
      });
      batch.create(doctorPrivateRef, {
        ...privateData,
        userId: req.user.uid,
      });

      await batch.commit();

      return res.json({
        success: true,
        id: docId,
        applicationId: providerPayload.id,
        message: 'Provider application received successfully and pending verification.',
      });
    }

    const docRef = await firestoreDb.collection(collectionName).add(providerPayload);

    return res.json({
      success: true,
      id: docRef.id,
      applicationId: providerPayload.id,
      message: 'Provider application received successfully and pending verification.',
    });
  } catch (err: any) {
    console.error('[Provider Application Error]:', err?.message || err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error processing provider application.',
    });
  }
});
}
