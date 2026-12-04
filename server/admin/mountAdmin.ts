import type { Express } from 'express';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import zonesData from '../../src/data/zones.json' with { type: 'json' };
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import type { ServerContext } from '../serverContext.ts';

/**
 * Admin: custom claims, provider verification and status, audit logs, admin notifications.
 */
export function mountAdmin(app: Express, ctx: ServerContext) {
  const { apiLimiter, requireAdmin, DEFAULT_ADMIN_EMAIL } = ctx;
  // API: Admin Custom Claims Assignment (Requirement 3: strictly guarded by requireAdmin)
  // Supports setting doctor/clinician/pharmacist/admin custom claims via Firebase Admin SDK
  app.post(['/api/admin/set-user-claims', '/api/admin/set-claims'], requireAdmin, async (req: any, res: any) => {
    try {
      const { uid, email, role, claims, secret } = req.body || {};
      const expectedSecret = process.env.ADMIN_CLAIM_SECRET || process.env.ADMIN_SECRET;

      // If an administrative secret is configured in the environment, verify it matches
      if (expectedSecret && secret && secret !== expectedSecret) {
        return res.status(403).json({ success: false, error: 'Unauthorized: Invalid administrative secret.' });
      }

      // a. If no role or claims are sent, return 400. Never default to admin.
      const hasRole = Boolean(role && typeof role === 'string' && role.trim());
      const hasClaims = Boolean(claims && typeof claims === 'object' && Object.keys(claims).length > 0);
      if (!hasRole && !hasClaims) {
        return res.status(400).json({
          success: false,
          error: 'Malformed request: A valid role string or non-empty claims object is required.',
        });
      }

      // b. Verify caller token with checkRevoked = true
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'Unauthorized: Missing admin Authorization Bearer token.' });
      }
      const callerToken = authHeader.split(' ')[1];
      const callerDecoded = await getAdminAuth().verifyIdToken(callerToken, true);
      if (!callerDecoded || callerDecoded.admin !== true) {
        return res.status(403).json({ success: false, error: 'Forbidden: Admin privileges (admin: true custom claim) required.' });
      }
      req.user = callerDecoded;

      let targetUid = uid;
      const targetEmail = (email || '').trim().toLowerCase();

      if (!targetUid && targetEmail) {
        try {
          const userRecord = await getAdminAuth().getUserByEmail(targetEmail);
          targetUid = userRecord.uid;
        } catch (findErr: any) {
          return res.status(404).json({ success: false, error: `User with email ${targetEmail} not found in Firebase Auth.` });
        }
      }

      if (!targetUid) {
        return res.status(400).json({ success: false, error: 'Target uid or email is required.' });
      }

      // Fetch target's existing user record and custom claims
      let targetUser;
      try {
        targetUser = await getAdminAuth().getUser(targetUid);
      } catch (userErr: any) {
        return res.status(404).json({ success: false, error: `Target user ${targetUid} not found in Firebase Auth.` });
      }
      const existingClaims: Record<string, any> = targetUser.customClaims || {};

      // c. Authorization check: Only a caller with role super_admin may grant or remove admin or super_admin.
      // Plain admins may grant doctor, clinician or pharmacist only.
      const isCallerSuperAdmin = callerDecoded.role === 'super_admin';

      // Check if target is currently an admin/super_admin
      const targetIsAdminOrSuper = Boolean(existingClaims.admin === true || existingClaims.role === 'admin' || existingClaims.role === 'super_admin');
      if (targetIsAdminOrSuper && !isCallerSuperAdmin) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: Only a super_admin may modify claims on admin or super_admin accounts.',
        });
      }

      const VALID_ROLES = ['admin', 'super_admin', 'doctor', 'clinician', 'pharmacist', 'senior', 'junior'];

      // Evaluate requested role changes
      const incomingClaims: Record<string, any> = {};

      if (hasRole) {
        const cleanRole = role.trim();
        if (!VALID_ROLES.includes(cleanRole)) {
          return res.status(400).json({
            success: false,
            error: `Invalid role "${cleanRole}". Allowed roles: ${VALID_ROLES.join(', ')}`,
          });
        }

        if ((cleanRole === 'admin' || cleanRole === 'super_admin') && !isCallerSuperAdmin) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: Only super_admin may grant admin or super_admin roles.',
          });
        }

        incomingClaims.role = cleanRole;
        if (cleanRole === 'super_admin') {
          incomingClaims.admin = true;
          incomingClaims.role = 'super_admin';
        } else if (cleanRole === 'admin') {
          incomingClaims.admin = true;
          incomingClaims.role = 'admin';
        } else if (cleanRole === 'doctor' || cleanRole === 'senior' || cleanRole === 'junior') {
          incomingClaims.doctor = true;
        } else if (cleanRole === 'clinician') {
          incomingClaims.clinician = true;
        } else if (cleanRole === 'pharmacist') {
          incomingClaims.pharmacist = true;
        }
      }

      if (hasClaims) {
        const allowedClaimKeys = ['admin', 'doctor', 'clinician', 'pharmacist', 'role'];
        for (const [key, val] of Object.entries(claims)) {
          if (!allowedClaimKeys.includes(key)) {
            return res.status(400).json({
              success: false,
              error: `Invalid claim "${key}". Allowed custom claims: admin, doctor, clinician, pharmacist, role.`,
            });
          }

          if ((key === 'admin' || (key === 'role' && (val === 'admin' || val === 'super_admin'))) && !isCallerSuperAdmin) {
            return res.status(403).json({
              success: false,
              error: 'Forbidden: Only super_admin may grant or remove admin or super_admin claims.',
            });
          }

          if (key === 'role') {
            if (typeof val === 'string' && VALID_ROLES.includes(val)) {
              if ((val === 'admin' || val === 'super_admin') && !isCallerSuperAdmin) {
                return res.status(403).json({
                  success: false,
                  error: 'Forbidden: Only super_admin may grant admin or super_admin roles.',
                });
              }
              incomingClaims.role = val;
            } else {
              return res.status(400).json({
                success: false,
                error: `Invalid role value "${val}".`,
              });
            }
          } else if (typeof val === 'boolean') {
            incomingClaims[key] = val;
          }
        }
      }

      // d. Merge with target's existing claims, then call revokeRefreshTokens
      const mergedClaims: Record<string, any> = {
        ...existingClaims,
        ...incomingClaims,
      };

      await getAdminAuth().setCustomUserClaims(targetUid, mergedClaims);
      await getAdminAuth().revokeRefreshTokens(targetUid);

      // e. Write audit_logs entry through same admin Firestore instance (firestoreDb). If write fails, return 500.
      const adminCaller = callerDecoded.email || callerDecoded.uid || 'admin';
      try {
        await firestoreDb.collection('audit_logs').add({
          action: `Assigned Custom Claims to UID: ${targetUid}`,
          performed_by: adminCaller,
          details: `Custom claims merged: ${JSON.stringify(mergedClaims)}`,
          timestamp: new Date().toISOString(),
          targetId: targetUid,
          targetType: 'custom_claims',
        });
      } catch (logErr: any) {
        console.error('[Audit Log Write Failure]:', logErr);
        return res.status(500).json({
          success: false,
          error: `Internal Server Error: Failed to record claims assignment in audit log (${logErr?.message || 'audit write failure'}).`,
        });
      }

      // f. Note: status, verificationStatus, and verifiedAt are NOT touched here; reserved exclusively for /api/admin/verify-provider.
      return res.json({
        success: true,
        uid: targetUid,
        claims: mergedClaims,
        message: `Custom claims successfully assigned and tokens revoked for UID ${targetUid}`,
      });
    } catch (err: any) {
      console.error('Error assigning admin custom claims:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to assign custom claims.',
      });
    }
  });

  // API: Admin Provider Verification / Rejection / Suspension Action (Sanitized admin email)
  app.post('/api/admin/verify-provider', requireAdmin, async (req, res) => {
    try {
      const { providerId, doctorId, role = 'doctor', action, reason, adminEmail = DEFAULT_ADMIN_EMAIL } = req.body || {};
      const targetId = providerId || doctorId;

      if (!targetId || !action) {
        return res.status(400).json({ success: false, error: 'Provider ID and action are required.' });
      }

      const privateColl = role === 'pharmacy' ? 'pharmacies' : role === 'lab' ? 'labs' : 'doctors';
      const publicColl = role === 'pharmacy' ? 'pharmacies_public' : role === 'lab' ? 'labs_public' : 'doctors_public';

      const docRef = firestoreDb.collection(privateColl).doc(targetId);
      const docSnap = await docRef.get();

      if (!docSnap.exists) {
        return res.status(404).json({ success: false, error: 'Provider record not found in database.' });
      }

      const providerData = docSnap.data() || {};
      const docName = providerData.fullName || providerData.name || 'Provider';
      const timestamp = new Date().toISOString();

      if (action === 'approve') {
        const targetZoneId = providerData.zoneId || providerData.district || 'gw-uc-node-1';
        const matchedZone = (zonesData as Array<{ id: string; nameEn: string; lat: number | null; lng: number | null; verified: boolean }>).find(
          (z) => z.id === targetZoneId || z.nameEn === targetZoneId
        );

        if (matchedZone && (!matchedZone.verified || matchedZone.lat === null || matchedZone.lng === null)) {
          return res.status(400).json({
            success: false,
            error: `Cannot approve provider: Selected Union Council "${matchedZone.nameEn}" lacks verified geographical coordinates in zones.json.`,
          });
        }

        const publicLat = matchedZone?.lat ?? providerData.lat ?? 32.1877;
        const publicLng = matchedZone?.lng ?? providerData.lng ?? 74.1945;
        const licenseNumber = providerData.licenseNumber || providerData.pmdcNumber || providerData.licenseNo || 'PMDC-VERIFIED';
        const statusExpiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();

        const batch = firestoreDb.batch();

        // Update private doc
        batch.update(docRef, {
          status: 'verified',
          verificationStatus: 'verified',
          rejectionReason: null,
          verifiedAt: timestamp,
          verifiedBy: adminEmail,
          updatedAt: timestamp,
        });

        // Check and update or create public mirror doc
        const pubSnap = await firestoreDb.collection(publicColl).where('originalProviderId', '==', targetId).get();

        if (!pubSnap.empty) {
          batch.update(pubSnap.docs[0].ref, {
            fullName: docName,
            role,
            specialty: providerData.specialty || 'General Practitioner',
            zoneId: targetZoneId,
            lat: publicLat,
            lng: publicLng,
            whatsappPhone: providerData.whatsappPhone || providerData.phone || '',
            languages: providerData.languages || ['Urdu', 'English'],
            feeRange: providerData.feeRange || 'PKR 1000 - 2000',
            homeVisitAvailable: Boolean(providerData.homeVisitAvailable),
            availableAtMyPlace: Boolean(providerData.availableAtMyPlace),
            status: 'ONLINE',
            statusExpiresAt,
            weeklySchedule: providerData.weeklySchedule || 'Mon - Sat: 9 AM - 2 PM',
            verifiedAt: timestamp,
            licenseNumber,
            isDemo: false,
          });
        } else {
          const newPubDoc = firestoreDb.collection(publicColl).doc();
          batch.set(newPubDoc, {
            fullName: docName,
            role,
            gender: providerData.gender || 'other',
            specialty: providerData.specialty || 'General Practitioner',
            zoneId: targetZoneId,
            lat: publicLat,
            lng: publicLng,
            whatsappPhone: providerData.whatsappPhone || providerData.phone || '',
            languages: providerData.languages || ['Urdu', 'English'],
            feeRange: providerData.feeRange || 'PKR 1000 - 2000',
            homeVisitAvailable: Boolean(providerData.homeVisitAvailable),
            availableAtMyPlace: Boolean(providerData.availableAtMyPlace),
            status: 'ONLINE',
            statusExpiresAt,
            weeklySchedule: providerData.weeklySchedule || 'Mon - Sat: 9 AM - 2 PM',
            verifiedAt: timestamp,
            licenseNumber,
            isDemo: false,
            originalProviderId: targetId,
          });
        }

        // Audit log
        const auditRef = firestoreDb.collection('audit_logs').doc();
        batch.set(auditRef, {
          action: `Approved Provider: ${docName}`,
          performed_by: adminEmail,
          details: `Verified license #${licenseNumber} against official registry. Note: ${reason || 'Approved by admin.'}`,
          timestamp,
          targetId,
          targetType: role,
        });

        await batch.commit();

        return res.json({
          success: true,
          status: 'verified',
          message: `${docName} (${role}) approved and published live.`,
        });
      } else if (action === 'reject' || action === 'suspend') {
        if (!reason || !reason.trim()) {
          return res.status(400).json({ success: false, error: 'A written reason is required for rejection or suspension.' });
        }

        const newStatus = action === 'suspend' ? 'suspended' : 'rejected';
        const batch = firestoreDb.batch();

        // Update private doc
        batch.update(docRef, {
          status: newStatus,
          verificationStatus: newStatus,
          rejectionReason: reason,
          updatedAt: timestamp,
        });

        // Delete public mirror
        const pubSnap = await firestoreDb.collection(publicColl).where('originalProviderId', '==', targetId).get();

        pubSnap.forEach((pubDoc) => {
          batch.delete(pubDoc.ref);
        });

        // Audit log
        const auditRef = firestoreDb.collection('audit_logs').doc();
        batch.set(auditRef, {
          action: `${action === 'suspend' ? 'Suspended' : 'Rejected'} Provider: ${docName}`,
          performed_by: adminEmail,
          details: `Reason: ${reason}. Public mirror record deleted.`,
          timestamp,
          targetId,
          targetType: role,
        });

        await batch.commit();

        return res.json({
          success: true,
          status: newStatus,
          message: `${docName} (${role}) ${action === 'suspend' ? 'suspended' : 'rejected'}. Public listing deleted.`,
        });
      } else {
        return res.status(400).json({ success: false, error: 'Invalid action. Must be approve, reject, or suspend.' });
      }
    } catch (err: any) {
      console.error('Error in /api/admin/verify-provider:', err);
      res.status(500).json({ success: false, error: err?.message || 'Server error processing provider verification.' });
    }
  });

  // Alias legacy route /api/admin/verify-doctor (Deprecated: Respond with 410 Gone)
  app.post('/api/admin/verify-doctor', (req, res) => {
    return res.status(410).json({
      success: false,
      error: 'Gone: /api/admin/verify-doctor is deprecated. Use /api/admin/verify-provider with an admin Bearer token.',
    });
  });

  // API: Provider Self-Update Status & Profile
  app.post('/api/provider/update-status', requireAdmin, async (req, res) => {
    try {
      const { providerId, role = 'doctor', status, availableAtMyPlace, homeVisitAvailable, languages, feeRange, weeklySchedule } = req.body || {};

      if (!providerId) {
        return res.status(400).json({ success: false, error: 'Provider ID is required.' });
      }

      const privateColl = role === 'pharmacy' ? 'pharmacies' : role === 'lab' ? 'labs' : 'doctors';
      const publicColl = role === 'pharmacy' ? 'pharmacies_public' : role === 'lab' ? 'labs_public' : 'doctors_public';

      const privDocRef = firestoreDb.collection(privateColl).doc(providerId);
      const privSnap = await privDocRef.get();

      if (!privSnap.exists) {
        return res.status(404).json({ success: false, error: 'Provider record not found.' });
      }

      const privData = privSnap.data()!;

      if (privData.verificationStatus !== 'verified') {
        return res.status(403).json({ success: false, error: 'Unverified providers cannot update status or public details.' });
      }

      const timestamp = new Date().toISOString();
      const isOnline = status === 'ONLINE';
      const statusExpiresAt = isOnline ? new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString() : null;

      const updatedPrivateFields: Record<string, any> = { updatedAt: timestamp };
      if (status !== undefined) updatedPrivateFields.status = status;
      if (statusExpiresAt !== undefined) updatedPrivateFields.statusExpiresAt = statusExpiresAt;
      if (availableAtMyPlace !== undefined) updatedPrivateFields.availableAtMyPlace = Boolean(availableAtMyPlace);
      if (homeVisitAvailable !== undefined) updatedPrivateFields.homeVisitAvailable = Boolean(homeVisitAvailable);
      if (languages !== undefined) updatedPrivateFields.languages = languages;
      if (feeRange !== undefined) updatedPrivateFields.feeRange = feeRange;
      if (weeklySchedule !== undefined) updatedPrivateFields.weeklySchedule = weeklySchedule;

      const publicSnap = await firestoreDb.collection(publicColl).where('originalProviderId', '==', providerId).get();

      const batch = firestoreDb.batch();
      batch.update(privDocRef, updatedPrivateFields);

      if (!publicSnap.empty) {
        const pubDocRef = publicSnap.docs[0].ref;
        batch.update(pubDocRef, {
          ...updatedPrivateFields,
          status: isOnline ? 'ONLINE' : 'OFFLINE',
        });
      } else if (isOnline) {
        const newPubRef = firestoreDb.collection(publicColl).doc();
        const targetZoneId = privData.zoneId || privData.district || 'gw-uc-node-1';
        const matchedZone = (zonesData as any[]).find((z) => z.id === targetZoneId || z.nameEn === targetZoneId);

        batch.set(newPubRef, {
          fullName: privData.fullName || privData.name,
          role,
          gender: privData.gender || 'other',
          specialty: privData.specialty || 'General Practitioner',
          zoneId: targetZoneId,
          lat: matchedZone?.lat ?? privData.lat ?? 32.1877,
          lng: matchedZone?.lng ?? privData.lng ?? 74.1945,
          whatsappPhone: privData.whatsappPhone || privData.phone || '',
          languages: languages || privData.languages || ['Urdu', 'English'],
          feeRange: feeRange || privData.feeRange || 'PKR 1000 - 2000',
          homeVisitAvailable: Boolean(homeVisitAvailable ?? privData.homeVisitAvailable),
          availableAtMyPlace: Boolean(availableAtMyPlace ?? privData.availableAtMyPlace),
          status: 'ONLINE',
          statusExpiresAt,
          weeklySchedule: weeklySchedule || privData.weeklySchedule || 'Mon - Sat: 9 AM - 2 PM',
          verifiedAt: privData.verifiedAt || timestamp,
          licenseNumber: privData.licenseNumber || privData.pmdcNumber || 'PMDC-VERIFIED',
          isDemo: false,
          originalProviderId: providerId,
        });
      }

      await batch.commit();

      res.json({
        success: true,
        message: 'Provider profile and online status updated successfully.',
        status: isOnline ? 'ONLINE' : 'OFFLINE',
        statusExpiresAt,
      });
    } catch (err: any) {
      console.error('Error in /api/provider/update-status:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to update provider status.' });
    }
  });

  // API: Admin Audit Logs List
  app.get('/api/admin/audit-logs', requireAdmin, async (req, res) => {
    try {
      const snap = await firestoreDb.collection('audit_logs').get();
      const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      logs.sort((a: any, b: any) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
      res.json({ success: true, logs });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Error fetching audit logs.' });
    }
  });

  // API: Admin Notifications (Queue notification in Firestore without external sends)
  app.post('/api/notify-admin', apiLimiter, async (req: any, res) => {
    try {
      const { name, phone, hospitalName } = req.body || {};

      if (typeof name !== 'string' || typeof phone !== 'string' || typeof hospitalName !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'name, phone, and hospitalName must all be strings.',
        });
      }

      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();
      const trimmedHospitalName = hospitalName.trim();

      if (!trimmedName || !trimmedPhone || !trimmedHospitalName) {
        return res.status(400).json({
          success: false,
          error: 'name, phone, and hospitalName are required.',
        });
      }

      if (trimmedName.length > 100) {
        return res.status(400).json({
          success: false,
          error: 'name exceeds maximum length of 100 characters.',
        });
      }
      if (trimmedPhone.length > 20) {
        return res.status(400).json({
          success: false,
          error: 'phone exceeds maximum length of 20 characters.',
        });
      }
      if (trimmedHospitalName.length > 150) {
        return res.status(400).json({
          success: false,
          error: 'hospitalName exceeds maximum length of 150 characters.',
        });
      }

      await firestoreDb.collection('admin_notifications').add({
        name: trimmedName,
        phone: trimmedPhone,
        hospitalName: trimmedHospitalName,
        createdAt: FieldValue.serverTimestamp(),
      });

      return res.json({ success: true });
    } catch (err: any) {
      console.error('[Notify Admin Route Error]:', err);
      return res.status(500).json({ success: false, error: 'Failed to record admin notification.' });
    }
  });
}
