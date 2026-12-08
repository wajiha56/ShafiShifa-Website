import type { Express } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import type { ServerContext } from '../serverContext.ts';
import { SHAFIPHARM_CATALOG } from '../../src/data/departments.ts';
import { extractPrescriptionWithGemini, GeminiApiError } from '../geminiService.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { maskPhone } from '../admin/queueAdmin.ts';
import { createSupabaseRateLimitStore } from '../security/supabaseRateLimitStore.ts';

const CATALOG_BY_ID = new Map(SHAFIPHARM_CATALOG.map((item) => [item.id, item]));
const ALLOWED_PAYMENT_METHODS = new Set(['cash_on_delivery', 'wallet']);
const ALLOWED_RX_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

/**
 * Patients, orders, prescriptions, wallets and appointments (Firebase Auth + App Check).
 */
export function mountPatientRecords(app: Express, ctx: ServerContext) {
  const { imageRouteLimiter, requireFirebaseAuth, requireAppCheck } = ctx;
  const geminiRxOcrLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    store: createSupabaseRateLimitStore({ prefix: 'gemini-rx-ocr' }),
    keyGenerator: (req: any) => req.user?.uid || (req.ip ? ipKeyGenerator(req.ip) : 'gemini-rx-ocr'),
    message: { success: false, error: 'Too many prescription scan requests. Please wait a few minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
  });
  // API: Backend Patient Registration (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/patients/register', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { fullName, patientId, phone, gender, age, city, district, bloodGroup, emergencyContact } = req.body || {};
      if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Patient full name is required.',
        });
      }

      const parsedAge = age !== undefined && age !== null && age !== '' ? Number(age) : null;
      if (parsedAge !== null && (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 130)) {
        return res.status(400).json({
          success: false,
          error: 'Age must be between 0 and 130.',
        });
      }

      const cleanRecord: Record<string, any> = {
        userId,
        patientId: String(patientId || `PAT-${Date.now()}`).slice(0, 64),
        fullName: fullName.trim().slice(0, 150),
        phone: phone ? String(phone).trim().slice(0, 30) : null,
        gender: gender ? String(gender).trim().slice(0, 20) : null,
        age: parsedAge,
        city: city ? String(city).trim().slice(0, 100) : null,
        district: district ? String(district).trim().slice(0, 100) : null,
        bloodGroup: bloodGroup ? String(bloodGroup).trim().slice(0, 10) : null,
        emergencyContact: emergencyContact ? String(emergencyContact).trim().slice(0, 50) : null,
      };

      const docRef = await firestoreDb.collection('patients').add({
        ...cleanRecord,
        serverTimestamp: FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      res.json({
        success: true,
        patientDocId: docRef.id,
        patientId: cleanRecord.patientId,
        message: 'Patient registered successfully in database.',
      });
    } catch (err: any) {
      console.error('Patient registration backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error during patient registration.',
      });
    }
  });

  // API: Backend Secure Order Creation (Server-authoritative catalog pricing)
  app.post('/api/orders/create', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { orderId, items, deliveryAddress, paymentMethod, notes, contactPhone, customer } = req.body || {};
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Order items array is required.',
        });
      }

      const cleanAddress = typeof deliveryAddress === 'string' ? deliveryAddress.trim().slice(0, 300) : '';
      const cleanPhone = typeof contactPhone === 'string' ? contactPhone.trim().slice(0, 30) : '';
      if (!cleanAddress || !cleanPhone) {
        return res.status(400).json({
          success: false,
          error: 'Delivery address and contact phone are required.',
        });
      }

      const cleanItems: Array<{ id: string; name: string; quantity: number; price: number }> = [];
      let computedTotal = 0;

      for (const rawItem of items.slice(0, 50)) {
        const itemId = typeof rawItem?.id === 'string' ? rawItem.id.trim() : '';
        const catalogProduct = CATALOG_BY_ID.get(itemId);
        if (!catalogProduct) {
          return res.status(400).json({
            success: false,
            error: `Unknown catalog item "${itemId}". Orders must reference valid ShafiPharm catalog items.`,
          });
        }
        const qty = Number(rawItem?.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
          return res.status(400).json({
            success: false,
            error: `Invalid quantity for "${catalogProduct.nameEn}". Must be an integer between 1 and 50.`,
          });
        }
        const canonicalPrice = catalogProduct.subsidizedPricePkr;
        cleanItems.push({
          id: catalogProduct.id,
          name: catalogProduct.nameEn,
          quantity: qty,
          price: canonicalPrice,
        });
        computedTotal += canonicalPrice * qty;
      }

      const safePaymentMethod =
        typeof paymentMethod === 'string' && ALLOWED_PAYMENT_METHODS.has(paymentMethod.trim())
          ? paymentMethod.trim()
          : 'cash_on_delivery';

      const cleanRecord: Record<string, any> = {
        userId,
        orderId: String(orderId || `ORD-${Date.now()}`).slice(0, 64),
        items: cleanItems,
        totalAmount: computedTotal,
        deliveryAddress: cleanAddress,
        paymentMethod: safePaymentMethod,
        notes: notes ? String(notes).trim().slice(0, 500) : null,
        contactPhone: cleanPhone,
        customerName: customer?.name ? String(customer.name).trim().slice(0, 150) : null,
      };

      const docRef = await firestoreDb.collection('orders').add({
        ...cleanRecord,
        status: 'pending',
        serverTimestamp: FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      // Tell the admin on WhatsApp (best effort; never blocks the order). Phone is masked in the alert.
      void sendMetaWhatsAppAlert({
        text:
          `New ShafiPharm order ${cleanRecord.orderId}: ${cleanItems.length} item(s), Rs. ${computedTotal.toLocaleString()} ` +
          `(cash on delivery). Phone ${maskPhone(cleanPhone)}. Open /admin/queues to confirm.`,
      }).catch(() => undefined);

      res.json({
        success: true,
        orderDocId: docRef.id,
        orderId: cleanRecord.orderId,
        totalAmount: computedTotal,
        message: 'Order created successfully.',
      });
    } catch (err: any) {
      console.error('Order creation backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error during order creation.',
      });
    }
  });

  // API: Backend Secure Prescription Creation (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/prescriptions/create', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const {
        prescriptionId,
        fileUrl,
        fileName,
        patientNotes,
        pharmacyId,
        doctorName,
        prescribedMedicines,
        detectedMedicines,
        patientName,
        patientPhone,
        patientAddress,
        doctorPmdc,
        estimatedTotal,
      } = req.body || {};

      if (estimatedTotal !== undefined && estimatedTotal !== null) {
        const numTotal = Number(estimatedTotal);
        if (typeof numTotal !== 'number' || isNaN(numTotal) || numTotal < 0) {
          return res.status(400).json({
            success: false,
            error: 'estimatedTotal must be a non-negative number.',
          });
        }
      }

      if (prescribedMedicines !== undefined && prescribedMedicines !== null && !Array.isArray(prescribedMedicines)) {
        return res.status(400).json({
          success: false,
          error: 'prescribedMedicines must be an array.',
        });
      }

      if (detectedMedicines !== undefined && detectedMedicines !== null && !Array.isArray(detectedMedicines)) {
        return res.status(400).json({
          success: false,
          error: 'detectedMedicines must be an array.',
        });
      }

      const sanitizeMedicineList = (list: any[]): any[] => {
        return list.slice(0, 50).map((item) => {
          if (typeof item === 'string') {
            return item.trim().slice(0, 200);
          }
          if (typeof item === 'object' && item !== null) {
            const cleanItem: Record<string, any> = {};
            for (const [key, val] of Object.entries(item)) {
              if (typeof val === 'string') {
                cleanItem[key] = val.trim().slice(0, 200);
              } else if (typeof val === 'number') {
                cleanItem[key] = isNaN(val) ? 0 : val;
              } else if (typeof val === 'boolean') {
                cleanItem[key] = val;
              }
            }
            return cleanItem;
          }
          return String(item).slice(0, 200);
        });
      };

      const cleanRecord: Record<string, any> = {
        userId,
        prescriptionId: String(prescriptionId || `RX-${Date.now()}`).slice(0, 64),
        fileUrl: typeof fileUrl === 'string' && !fileUrl.startsWith('data:') ? fileUrl.slice(0, 1000) : null,
        fileName: fileName ? String(fileName).trim().slice(0, 150) : null,
        patientNotes: patientNotes ? String(patientNotes).trim().slice(0, 500) : null,
        pharmacyId: pharmacyId ? String(pharmacyId).trim().slice(0, 100) : null,
        doctorName: doctorName ? String(doctorName).trim().slice(0, 150) : null,
        patientName: patientName ? String(patientName).trim().slice(0, 150) : null,
        patientPhone: patientPhone ? String(patientPhone).trim().slice(0, 50) : null,
        patientAddress: patientAddress ? String(patientAddress).trim().slice(0, 500) : null,
        doctorPmdc: doctorPmdc ? String(doctorPmdc).trim().slice(0, 100) : null,
        estimatedTotal:
          estimatedTotal !== undefined && estimatedTotal !== null ? Number(estimatedTotal) : null,
        prescribedMedicines: Array.isArray(prescribedMedicines) ? sanitizeMedicineList(prescribedMedicines) : [],
        detectedMedicines: Array.isArray(detectedMedicines) ? sanitizeMedicineList(detectedMedicines) : [],
      };

      if (
        !cleanRecord.fileName &&
        !cleanRecord.fileUrl &&
        !cleanRecord.patientNotes &&
        cleanRecord.detectedMedicines.length === 0 &&
        cleanRecord.prescribedMedicines.length === 0
      ) {
        return res.status(400).json({
          success: false,
          error: 'Provide a prescription attachment, extracted medicines, or patient notes.',
        });
      }

      const docRef = await firestoreDb.collection('prescriptions').add({
        ...cleanRecord,
        status: 'submitted',
        serverTimestamp: FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      res.json({
        success: true,
        prescriptionDocId: docRef.id,
        prescriptionId: cleanRecord.prescriptionId,
        message: 'Prescription stored successfully.',
      });
    } catch (err: any) {
      console.error('Prescription creation backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error during prescription creation.',
      });
    }
  });

  // API: Backend Secure Health Wallet Preferences Save (balancePkr is strictly server-controlled)
  app.post('/api/wallets/save', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const uid = req.user.uid; // derived strictly from verified Firebase token
      const { monthlyPkr, members, externalInsurance } = req.body || {};
      if (!uid) {
        return res.status(400).json({
          success: false,
          error: 'User ID is required for wallet operations.',
        });
      }

      const parsedMonthly = Number(monthlyPkr);
      const parsedMembers = Number(members);
      if (!Number.isFinite(parsedMonthly) || parsedMonthly < 0 || parsedMonthly > 500000) {
        return res.status(400).json({
          success: false,
          error: 'monthlyPkr must be a number between 0 and 500,000.',
        });
      }
      if (!Number.isInteger(parsedMembers) || parsedMembers < 1 || parsedMembers > 20) {
        return res.status(400).json({
          success: false,
          error: 'members must be an integer between 1 and 20.',
        });
      }

      const walletRef = firestoreDb.collection('wallets').doc(uid);
      const existingSnap = await walletRef.get();
      const existingBalance = existingSnap.exists ? Number(existingSnap.data()?.balancePkr) || 0 : 0;

      await walletRef.set(
        {
          userId: uid,
          monthlyPkr: Math.round(parsedMonthly),
          balancePkr: existingBalance, // Never trust client-supplied balancePkr
          members: parsedMembers,
          externalInsurance: externalInsurance ? String(externalInsurance).trim().slice(0, 150) : null,
          updatedAt: new Date().toISOString(),
          serverTimestamp: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      res.json({
        success: true,
        balancePkr: existingBalance,
        monthlyPkr: Math.round(parsedMonthly),
        members: parsedMembers,
        message: 'Health wallet preferences saved successfully.',
      });
    } catch (err: any) {
      console.error('Wallet save backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error saving wallet.',
      });
    }
  });

  // API: Backend Appointment Booking (Slot validation + conflict check)
  app.post('/api/appointments/book', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { doctorId, doctorName, appointmentDate, appointmentTime, specialty, consultationFee, mode, patientName, patientPhone, notes } = req.body || {};
      if (!doctorName || typeof doctorName !== 'string' || !doctorName.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Doctor name is required for appointment booking.',
        });
      }

      const cleanPatientName = typeof patientName === 'string' ? patientName.trim().slice(0, 150) : '';
      const cleanPatientPhone = typeof patientPhone === 'string' ? patientPhone.trim().slice(0, 30) : '';
      if (!cleanPatientName || !cleanPatientPhone) {
        return res.status(400).json({
          success: false,
          error: 'Patient name and contact phone are required.',
        });
      }

      const cleanDate = appointmentDate ? String(appointmentDate).trim().slice(0, 50) : new Date().toISOString().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        return res.status(400).json({
          success: false,
          error: 'appointmentDate must use YYYY-MM-DD format.',
        });
      }
      const todayIso = new Date().toISOString().slice(0, 10);
      if (cleanDate < todayIso) {
        return res.status(400).json({
          success: false,
          error: 'Cannot book an appointment in the past.',
        });
      }

      const cleanDoctorId = doctorId ? String(doctorId).trim().slice(0, 100) : 'general-doctor';
      const cleanTime = appointmentTime ? String(appointmentTime).trim().slice(0, 50) : 'Morning';
      const cleanMode = mode ? String(mode).trim().slice(0, 50) : 'telehealth';
      const givenFee = Math.min(Math.max(Number(consultationFee) || 0, 0), 50000);
      // A clinic visit with no fee on the profile is "fee not known", never a free pass.
      const cleanFee = givenFee === 0 && cleanMode === 'opd_priority' ? null : givenFee;

      // Prevent duplicate active booking by the same patient for the same doctor and date
      const dupSnap = await firestoreDb
        .collection('appointments')
        .where('userId', '==', userId)
        .where('doctorId', '==', cleanDoctorId)
        .where('appointmentDate', '==', cleanDate)
        .limit(5)
        .get();
      const hasActiveDuplicate = dupSnap.docs.some((d) => {
        const data = d.data();
        return (data.status === 'scheduled' || data.status === 'pending') && data.appointmentTime === cleanTime;
      });
      if (hasActiveDuplicate) {
        return res.status(409).json({
          success: false,
          error: 'You already have an active appointment with this doctor for the selected date and slot.',
        });
      }

      const cleanRecord: Record<string, any> = {
        userId,
        doctorId: cleanDoctorId,
        doctorName: doctorName.trim().slice(0, 150),
        appointmentDate: cleanDate,
        appointmentTime: cleanTime,
        specialty: specialty ? String(specialty).trim().slice(0, 100) : 'General Practice',
        consultationFee: cleanFee,
        mode: cleanMode,
        patientName: cleanPatientName,
        patientPhone: cleanPatientPhone,
        notes: notes ? String(notes).trim().slice(0, 500) : null,
      };

      const docRef = await firestoreDb.collection('appointments').add({
        ...cleanRecord,
        status: 'scheduled',
        paymentStatus: cleanFee === 0 ? 'free_telehealth_pass' : 'unpaid',
        serverTimestamp: FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      res.json({
        success: true,
        appointmentDocId: docRef.id,
        message: 'Appointment successfully saved and synced to database.',
      });
    } catch (err: any) {
      console.error('Appointment booking backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error during appointment booking.',
      });
    }
  });

  // API: Gemini Multimodal Prescription OCR Extraction (Protected)
  app.post('/api/prescriptions/extract', requireAppCheck, requireFirebaseAuth, geminiRxOcrLimiter, imageRouteLimiter, async (req: any, res) => {
    try {
      const { imageBase64, mimeType } = req.body || {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        return res.status(400).json({ success: false, error: 'imageBase64 is required.' });
      }
      if (typeof mimeType !== 'string' || !ALLOWED_RX_MIME_TYPES.has(mimeType.trim())) {
        return res.status(400).json({
          success: false,
          error: 'Unsupported file type. Upload a JPG, PNG, WebP image, or PDF.',
        });
      }
      // Strip optional data URL prefix if present
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64.trim();
      if (cleanBase64.length > 5_000_000) {
        return res.status(413).json({ success: false, error: 'Prescription file is too large (max ~3.5 MB).' });
      }

      const extracted = await extractPrescriptionWithGemini({
        base64Data: cleanBase64,
        mimeType: mimeType.trim(),
      });

      return res.json({ success: true, extracted });
    } catch (err: any) {
      console.error('[Prescription OCR Route Error]:', err);
      const status = err instanceof GeminiApiError ? err.status : 500;
      return res.status(status).json({
        success: false,
        error: err?.message || 'Unable to extract prescription details right now.',
      });
    }
  });
}
