// --- Monthly Doctor Impact Telemetry (Server-Written via Admin SDK) ---
    match /doctor_lead_events/{eventId} {
      allow read: if isAdmin() || (
        isAuthenticated() &&
        resource != null &&
        'doctorUserId' in resource.data &&
        resource.data.doctorUserId == request.auth.uid
      );
      allow write: if false;
    }