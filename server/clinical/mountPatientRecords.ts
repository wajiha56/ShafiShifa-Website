import type { Express } from 'express';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import type { ServerContext } from '../serverContext.ts';

/**
 * Patients, orders, prescriptions, wallets and appointments (Firebase Auth + App Check).
 */
export function mountPatientRecords(app: Express, ctx: ServerContext) {
  const { imageRouteLimiter, requireFirebaseAuth, requireAppCheck } = ctx;
  // API: Backend Patient Registration (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/patients/register', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { fullName, patientId, phone, gender, age, city, district, bloodGroup, emergencyContact } = req.body || {};
      if (!fullName) {
        return res.status(400).json({
          success: false,
          error: 'Patient full name is required.',
        });
      }

      const cleanRecord: Record<string, any> = {
        userId,
        patientId: String(patientId || `PAT-${Date.now()}`),
        fullName: String(fullName).trim().slice(0, 150),
        phone: phone ? String(phone).trim().slice(0, 30) : null,
        gender: gender ? String(gender).trim().slice(0, 20) : null,
        age: age ? Number(age) : null,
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

  // API: Backend Secure Order Creation (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/orders/create', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { orderId, items, totalAmount, deliveryAddress, paymentMethod, notes, contactPhone, customer } = req.body || {};
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Order items array is required.',
        });
      }

      const cleanItems = items.slice(0, 50).map((it: any) => ({
        id: String(it.id || ''),
        name: String(it.name || '').slice(0, 150),
        quantity: Number(it.quantity) || 1,
        price: Number(it.price) || 0,
      }));

      const cleanRecord: Record<string, any> = {
        userId,
        orderId: String(orderId || `ORD-${Date.now()}`),
        items: cleanItems,
        totalAmount: Number(totalAmount) || 0,
        deliveryAddress: deliveryAddress ? String(deliveryAddress).trim().slice(0, 300) : null,
        paymentMethod: paymentMethod ? String(paymentMethod).trim().slice(0, 50) : 'cash_on_delivery',
        notes: notes ? String(notes).trim().slice(0, 500) : null,
        contactPhone: contactPhone ? String(contactPhone).trim().slice(0, 30) : null,
        customerName: customer?.name ? String(customer.name).trim().slice(0, 150) : null,
      };

      const docRef = await firestoreDb.collection('orders').add({
        ...cleanRecord,
        status: 'pending',
        serverTimestamp: FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
      });

      res.json({
        success: true,
        orderDocId: docRef.id,
        orderId: cleanRecord.orderId,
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
        prescriptionId: String(prescriptionId || `RX-${Date.now()}`),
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

  // API: Backend Secure Health Wallet Save (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/wallets/save', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const uid = req.user.uid; // derived strictly from verified Firebase token
      const { monthlyPkr, balancePkr, members, externalInsurance } = req.body || {};
      if (!uid) {
        return res.status(400).json({
          success: false,
          error: 'User ID is required for wallet operations.',
        });
      }

      const walletRef = firestoreDb.collection('wallets').doc(uid);
      await walletRef.set({
        monthlyPkr: Number(monthlyPkr) || 0,
        balancePkr: Number(balancePkr) || 0,
        members: Number(members) || 1,
        externalInsurance: externalInsurance ? String(externalInsurance).trim() : null,
        updatedAt: new Date().toISOString(),
        serverTimestamp: FieldValue.serverTimestamp(),
      }, { merge: true });

      res.json({
        success: true,
        message: 'Health wallet saved successfully.',
      });
    } catch (err: any) {
      console.error('Wallet save backend error:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Internal server error saving wallet.',
      });
    }
  });

  // API: Backend Appointment Booking (Protected with requireAppCheck & requireFirebaseAuth)
  app.post('/api/appointments/book', requireAppCheck, requireFirebaseAuth, async (req: any, res) => {
    try {
      const userId = req.user.uid;
      const { doctorId, doctorName, appointmentDate, appointmentTime, specialty, consultationFee, mode, patientName, patientPhone, notes } = req.body || {};
      if (!doctorName) {
        return res.status(400).json({
          success: false,
          error: 'Doctor name is required for appointment booking.',
        });
      }

      const cleanRecord: Record<string, any> = {
        userId,
        doctorId: doctorId ? String(doctorId).trim().slice(0, 100) : 'general-doctor',
        doctorName: String(doctorName).trim().slice(0, 150),
        appointmentDate: appointmentDate ? String(appointmentDate).trim().slice(0, 50) : new Date().toISOString().slice(0, 10),
        appointmentTime: appointmentTime ? String(appointmentTime).trim().slice(0, 50) : 'Morning',
        specialty: specialty ? String(specialty).trim().slice(0, 100) : 'General Practice',
        consultationFee: Number(consultationFee) || 0,
        mode: mode ? String(mode).trim().slice(0, 50) : 'telehealth',
        patientName: patientName ? String(patientName).trim().slice(0, 150) : 'Patient',
        patientPhone: patientPhone ? String(patientPhone).trim().slice(0, 30) : null,
        notes: notes ? String(notes).trim().slice(0, 500) : null,
      };

      const docRef = await firestoreDb.collection('appointments').add({
        ...cleanRecord,
        status: 'scheduled',
        paymentStatus: 'free_telehealth_pass',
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

  app.post('/api/notifications/welcome-patient', async (req, res) => {
    return res.status(501).json({ success: false, error: 'Not implemented' });
  });

  app.post('/api/prescriptions/extract', imageRouteLimiter, async (req, res) => {
    return res.status(501).json({ success: false, error: 'Not implemented' });
  });

  app.get('/api/pharmacy/expiry-alerts', async (req, res) => {
    try {
      res.json({ success: true, count: 0, alertThresholdDays: 60, alerts: [] });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message });
    }
  });
}
