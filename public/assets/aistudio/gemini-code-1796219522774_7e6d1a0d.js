rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // =========================================================================
    // Custom Claims Architecture & Access Control Documentation
    // =========================================================================
    // Custom claims are set ONLY server-side via /api/admin/set-claims.
    // Clients have zero ability to set custom claims or self-promote their roles.
    // =========================================================================

    // --- Global Access Helpers ---
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isAuthenticated() && userId != null && request.auth.uid == userId;
    }

    function isAdmin() {
      return isAuthenticated() && (
        request.auth.token.admin == true ||
        ((request.auth.token.email in ['honeybeecodestudio@gmail.com', 'mjiya0056@gmail.com']) && request.auth.token.email_verified == true) ||
        request.auth.token.role == 'admin' ||
        request.auth.token.role == 'super_admin'
      );
    }

    function isJuniorDoctor() {
      return isAuthenticated() && 
        (request.auth.token.role == 'junior' || request.auth.token.role == 'doctor' || request.auth.token.doctor == true || isAdmin());
    }

    function isSeniorDoctor() {
      return isAuthenticated() && 
        (request.auth.token.role == 'senior' || isAdmin());
    }

    function isClinician() {
      return isAuthenticated() &&
        (request.auth.token.role == 'clinician' || request.auth.token.clinician == true || isJuniorDoctor() || isSeniorDoctor());
    }

    function isPharmacist() {
      return isAuthenticated() &&
        (request.auth.token.role == 'pharmacist' || request.auth.token.pharmacist == true || isAdmin());
    }

    function isDocOwner() {
      return isAuthenticated() && resource != null && 'userId' in resource.data && resource.data.userId == request.auth.uid;
    }

    function isDoctorForAppt() {
      return isAuthenticated()
        && resource != null
        && 'doctorId' in resource.data
        && exists(/databases/$(database)/documents/doctors/$(resource.data.doctorId))
        && get(/databases/$(database)/documents/doctors/$(resource.data.doctorId)).data.userId == request.auth.uid;
    }

    // --- Validation Helpers ---

    function isValidPatientCreateData(data) {
      return data.userId == request.auth.uid
        && (!('telehealthUnlocked' in data) || data.telehealthUnlocked == false)
        && data.keys().hasOnly([
          'userId', 'patientId', 'fullName', 'phone', 'gender', 'age', 'city',
          'district', 'bloodGroup', 'emergencyContact', 'createdAt', 'serverTimestamp',
          'email', 'whatsappPhone', 'cnicNumber', 'cnicFrontFileName', 'cnicBackFileName',
          'emergencyPhone', 'emergencyRelation', 'address', 'location', 'symptoms',
          'voiceNoteUrl', 'audioRecordingUrl', 'voiceTranscript', 'allergies',
          'otherAllergies', 'prescriptionFileNames', 'prescriptionDataUrls',
          'labReportFileNames', 'labReportDataUrls', 'telehealthUnlocked',
          'matchedSpecialty', 'serverCreated', 'cnicFrontDataUrl', 'cnicBackDataUrl'
        ])
        && (data.fullName is string && data.fullName.size() <= 200)
        && (!('location' in data) || data.location is map)
        && (!('cnicFrontDataUrl' in data) || (data.cnicFrontDataUrl is string && data.cnicFrontDataUrl.size() <= 700000))
        && (!('cnicBackDataUrl' in data) || (data.cnicBackDataUrl is string && data.cnicBackDataUrl.size() <= 700000))
        && (!('prescriptionDataUrls' in data) || (data.prescriptionDataUrls is list && data.prescriptionDataUrls.size() <= 10))
        && (!('labReportDataUrls' in data) || (data.labReportDataUrls is list && data.labReportDataUrls.size() <= 10));
    }

    function isValidDoctorCreateData(data) {
      return data.userId == request.auth.uid
        && data.status == 'pending'
        && data.verificationStatus == 'pending'
        && (!('isDemo' in data) || data.isDemo == false)
        && data.keys().hasOnly([
          'userId', 'fullName', 'pmdcNumber', 'cnicNumber', 'whatsappPhone',
          'specialty', 'qualifications', 'experienceYears', 'practiceHours',
          'consultationFee', 'district', 'location',
          'registrationFee',
          'originalFee',
          'appliedPromoCode',
          'discountPercent',
          'paymentMethod', 'transactionId', 'paymentReferenceNumber',
          'disclaimerAccepted', 'telehealthEnabled', 'status', 'verificationStatus',
          'isDemo', 'profilePhotoFileName', 'profilePhotoDataUrl', 'cnicFrontFileName',
          'cnicFrontDataUrl', 'cnicBackFileName', 'cnicBackDataUrl', 'pmdcCardFileName',
          'pmdcCardFileNames', 'pmdcCardDataUrls', 'paymentReceiptFileName',
          'paymentReceiptDataUrl', 'verificationAudit', 'createdAt', 'serverCreated',
          'serverTimestamp'
        ])
        && (data.fullName is string && data.fullName.size() <= 200)
        && (!('qualifications' in data) || (data.qualifications is list && data.qualifications.size() <= 20))
        && (!('location' in data) || data.location is map)
        && (!('pmdcCardDataUrls' in data) || (data.pmdcCardDataUrls is list && data.pmdcCardDataUrls.size() <= 10))
        && (!('pmdcCardFileNames' in data) || (data.pmdcCardFileNames is list && data.pmdcCardFileNames.size() <= 10))
        && (!('profilePhotoDataUrl' in data) || (data.profilePhotoDataUrl is string && data.profilePhotoDataUrl.size() <= 700000))
        && (!('cnicFrontDataUrl' in data) || (data.cnicFrontDataUrl is string && data.cnicFrontDataUrl.size() <= 700000))
        && (!('cnicBackDataUrl' in data) || (data.cnicBackDataUrl is string && data.cnicBackDataUrl.size() <= 700000))
        && (!('paymentReceiptDataUrl' in data) || (data.paymentReceiptDataUrl is string && data.paymentReceiptDataUrl.size() <= 700000));
    }

    function isValidVisitor(data) {
      return data.keys().hasOnly(['timestamp', 'userAgent', 'path', 'referrer', 'language', 'sessionId', 'createdAt', 'serverCreated'])
        && (!('userAgent' in data) || (data.userAgent is string && data.userAgent.size() <= 300))
        && (!('path' in data) || (data.path is string && data.path.size() <= 300))
        && (!('referrer' in data) || (data.referrer is string && data.referrer.size() <= 300))
        && (!('language' in data) || (data.language is string && data.language.size() <= 50))
        && (!('sessionId' in data) || (data.sessionId is string && data.sessionId.size() <= 100));
    }

    function isValidHospitalDemoRequest(data) {
      return data.status == 'pending_dispatch'
        && data.source == 'honeybee_practice_growth_landing_page'
        && data.keys().hasAll(['hospitalName', 'directorName', 'phone'])
        && data.keys().hasOnly(['hospitalName', 'directorName', 'phone', 'city', 'bedCapacity', 'selectedModules', 'createdAt', 'source', 'status'])
        && (data.hospitalName is string && data.hospitalName.size() <= 200)
        && (data.directorName is string && data.directorName.size() <= 150)
        && (data.phone is string && data.phone.size() <= 50)
        && (!('city' in data) || (data.city is string && data.city.size() <= 100))
        && (!('bedCapacity' in data) || (data.bedCapacity is string && data.bedCapacity.size() <= 50) || data.bedCapacity is int || data.bedCapacity is number)
        && (!('selectedModules' in data) || (data.selectedModules is list && data.selectedModules.size() <= 30));
    }

    function isValidAccountDeletionRequest(data) {
      return data.status == 'pending'
        && data.requestSource == 'web_form_unauthenticated'
        && data.keys().hasAll(['fullName', 'identifier'])
        && data.keys().hasOnly(['fullName', 'identifier', 'reason', 'additionalDetails', 'status', 'createdAt', 'requestSource'])
        && (data.fullName is string && data.fullName.size() <= 150)
        && (data.identifier is string && data.identifier.size() <= 200)
        && (!('reason' in data) || (data.reason is string && data.reason.size() <= 1000))
        && (!('additionalDetails' in data) || (data.additionalDetails is string && data.additionalDetails.size() <= 2000));
    }

    function isValidApplication(data) {
      return data.status == 'pending'
        && data.keys().hasOnly(['applicationId', 'applicantName', 'pmdcNumber', 'phone', 'nodeId', 'nodeName', 'role', 'status', 'createdAt'])
        && (!('applicationId' in data) || (data.applicationId is string && data.applicationId.size() <= 100))
        && (!('applicantName' in data) || (data.applicantName is string && data.applicantName.size() <= 150))
        && (!('pmdcNumber' in data) || (data.pmdcNumber is string && data.pmdcNumber.size() <= 100))
        && (!('phone' in data) || (data.phone is string && data.phone.size() <= 50))
        && (!('nodeId' in data) || (data.nodeId is string && data.nodeId.size() <= 100))
        && (!('nodeName' in data) || (data.nodeName is string && data.nodeName.size() <= 150))
        && (!('role' in data) || (data.role is string && data.role.size() <= 100));
    }

    function isValidRecruitmentApplication(data) {
      return data.keys().hasAll(['fullName', 'whatsappPhone', 'postType'])
        && data.keys().hasOnly(['fullName', 'whatsappPhone', 'email', 'cnicNumber', 'postType', 'unionCouncil', 'division', 'additionalDetails', 'fileAttachmentName', 'fileAttachmentDataUrl', 'createdAt', 'serverCreated'])
        && (data.fullName is string && data.fullName.size() <= 150)
        && (data.whatsappPhone is string && data.whatsappPhone.size() <= 50)
        && (data.postType is string && data.postType.size() <= 100)
        && (!('email' in data) || (data.email is string && data.email.size() <= 200))
        && (!('cnicNumber' in data) || (data.cnicNumber is string && data.cnicNumber.size() <= 50))
        && (!('unionCouncil' in data) || (data.unionCouncil is string && data.unionCouncil.size() <= 100))
        && (!('division' in data) || (data.division is string && data.division.size() <= 100))
        && (!('additionalDetails' in data) || (data.additionalDetails is string && data.additionalDetails.size() <= 2000))
        && (!('fileAttachmentName' in data) || (data.fileAttachmentName is string && data.fileAttachmentName.size() <= 200))
        && (!('fileAttachmentDataUrl' in data) || (data.fileAttachmentDataUrl is string && data.fileAttachmentDataUrl.size() <= 700000));
    }

    function isValidDoctorTriageInquiry(data) {
      return data.keys().hasOnly(['id', 'patientName', 'patientPhone', 'question', 'symptomsDuration', 'urgencyLevel', 'createdAt', 'doctorId', 'timestamp'])
        && (data.patientName is string && data.patientName.size() <= 150)
        && (data.patientPhone is string && data.patientPhone.size() <= 50)
        && (data.question is string && data.question.size() <= 2000)
        && (data.doctorId is string && data.doctorId.size() <= 100)
        && (!('symptomsDuration' in data) || (data.symptomsDuration is string && data.symptomsDuration.size() <= 100))
        && (!('urgencyLevel' in data) || (data.urgencyLevel is string && data.urgencyLevel.size() <= 50));
    }

    function isValidAppointmentCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'doctorId', 'doctorName', 'appointmentDate', 'appointmentTime', 'specialty', 'consultationFee', 'mode', 'patientName', 'patientPhone', 'notes', 'status', 'paymentStatus', 'createdAt', 'updatedAt', 'serverTimestamp'])
        && (data.status == 'scheduled' || data.status == 'pending')
        && (data.doctorName is string && data.doctorName.size() <= 150)
        && (!('patientName' in data) || (data.patientName is string && data.patientName.size() <= 150))
        && (!('patientPhone' in data) || (data.patientPhone is string && data.patientPhone.size() <= 30))
        && (!('specialty' in data) || (data.specialty is string && data.specialty.size() <= 100))
        && (!('notes' in data) || (data.notes is string && data.notes.size() <= 1000))
        && (!('paymentStatus' in data) || (data.paymentStatus is string && data.paymentStatus.size() <= 50));
    }

    function isValidOrderCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'orderId', 'items', 'totalAmount', 'deliveryAddress', 'paymentMethod', 'notes', 'contactPhone', 'customerName', 'status', 'createdAt', 'updatedAt', 'serverTimestamp'])
        && (data.status == 'pending' || data.status == 'submitted')
        && (!('deliveryAddress' in data) || (data.deliveryAddress is string && data.deliveryAddress.size() <= 500))
        && (!('notes' in data) || (data.notes is string && data.notes.size() <= 1000))
        && (!('contactPhone' in data) || (data.contactPhone is string && data.contactPhone.size() <= 30))
        && (!('customerName' in data) || (data.customerName is string && data.customerName.size() <= 150))
        && (!('orderId' in data) || (data.orderId is string && data.orderId.size() <= 100));
    }

    function isValidPrescriptionCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'prescriptionId', 'fileUrl', 'fileName', 'patientNotes', 'pharmacyId', 'doctorName', 'status', 'createdAt', 'updatedAt', 'serverTimestamp'])
        && (data.status == 'submitted' || data.status == 'pending')
        && (!('fileUrl' in data) || (data.fileUrl is string && data.fileUrl.size() <= 1000))
        && (!('fileName' in data) || (data.fileName is string && data.fileName.size() <= 150))
        && (!('patientNotes' in data) || (data.patientNotes is string && data.patientNotes.size() <= 1000))
        && (!('doctorName' in data) || (data.doctorName is string && data.doctorName.size() <= 150))
        && (!('pharmacyId' in data) || (data.pharmacyId is string && data.pharmacyId.size() <= 100))
        && (!('prescriptionId' in data) || (data.prescriptionId is string && data.prescriptionId.size() <= 100));
    }

    function isValidReportCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'title', 'type', 'url', 'fileUrl', 'notes', 'date', 'summary', 'doctorName', 'labName', 'status', 'createdAt', 'updatedAt', 'serverTimestamp'])
        && (data.title is string && data.title.size() <= 200)
        && (!('status' in data) || data.status == 'pending' || data.status == 'uploaded')
        && (!('url' in data) || (data.url is string && data.url.size() <= 1000))
        && (!('fileUrl' in data) || (data.fileUrl is string && data.fileUrl.size() <= 1000))
        && (!('notes' in data) || (data.notes is string && data.notes.size() <= 1000))
        && (!('summary' in data) || (data.summary is string && data.summary.size() <= 1000))
        && (!('doctorName' in data) || (data.doctorName is string && data.doctorName.size() <= 150))
        && (!('labName' in data) || (data.labName is string && data.labName.size() <= 150));
    }

    function isValidFeedbackCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'name', 'email', 'rating', 'comment', 'message', 'category', 'targetId', 'targetType', 'createdAt', 'timestamp', 'serverTimestamp'])
        && (!('comment' in data) || (data.comment is string && data.comment.size() <= 1000))
        && (!('message' in data) || (data.message is string && data.message.size() <= 1000))
        && (!('name' in data) || (data.name is string && data.name.size() <= 150))
        && (!('email' in data) || (data.email is string && data.email.size() <= 150))
        && (!('category' in data) || (data.category is string && data.category.size() <= 100))
        && (!('targetId' in data) || (data.targetId is string && data.targetId.size() <= 100))
        && (!('targetType' in data) || (data.targetType is string && data.targetType.size() <= 50));
    }

    function isValidReferralCreate(data) {
      return data.userId == request.auth.uid
        && data.keys().hasOnly(['userId', 'fromProviderId', 'zoneId', 'urgency', 'category', 'destination', 'status', 'notes', 'patientName', 'patientPhone', 'createdAt', 'updatedAt', 'serverTimestamp'])
        && (data.status == 'sent' || data.status == 'pending')
        && (!('fromProviderId' in data) || (data.fromProviderId is string && data.fromProviderId.size() <= 100))
        && (!('zoneId' in data) || (data.zoneId is string && data.zoneId.size() <= 100))
        && (!('urgency' in data) || (data.urgency is string && data.urgency.size() <= 50))
        && (!('category' in data) || (data.category is string && data.category.size() <= 100))
        && (!('destination' in data) || (data.destination is string && data.destination.size() <= 100))
        && (!('notes' in data) || (data.notes is string && data.notes.size() <= 1000))
        && (!('patientName' in data) || (data.patientName is string && data.patientName.size() <= 150))
        && (!('patientPhone' in data) || (data.patientPhone is string && data.patientPhone.size() <= 30));
    }

    // --- Module 2 & Junior/Senior Workflow: AI Triage & Cases Pipeline ---
    match /cases/{caseId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isClinician());
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow update: if isAdmin() || isClinician() || (isDocOwner() && request.resource.data.userId == resource.data.userId);
      allow delete: if isAdmin();
    }

    match /intake_notes/{noteId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isClinician());
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow update, delete: if isAdmin() || isClinician();
    }

    match /junior_calls/{callId} {
      allow create, read, update: if isAdmin() || isClinician();
      allow delete: if isAdmin();
    }

    match /handoffs/{handoffId} {
      allow create, read, update: if isAdmin() || isClinician();
      allow delete: if isAdmin();
    }

    match /triage/{triageId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isClinician());
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow update, delete: if isAdmin();
    }

    match /consultations/{consultationId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isClinician());
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow update: if isAdmin() || isClinician();
      allow delete: if isAdmin();
    }

    match /followups/{followupId} {
      allow create, update: if isAdmin() || isClinician();
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow delete: if isAdmin();
    }

    // --- Module 5: Nodes & Node Onboarding Applications ---
    match /nodes/{nodeId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /applications/{applicationId} {
      allow create: if isValidApplication(request.resource.data);
      allow read, update, delete: if isAdmin();
    }

    match /recruitment_applications/{appId} {
      allow create: if isValidRecruitmentApplication(request.resource.data);
      allow read, update, delete: if isAdmin();
    }

    // --- Module 6: UC Doctors & Geolocation ---
    match /uc_doctors/{ucDoctorId} {
      allow read: if isAuthenticated();
      allow create, update, delete: if isAdmin();
    }

    // --- Public Read Directories (Sanitized Catalog / Info) ---
    match /doctors_public/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /pharmacies_public/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /labs_public/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /inventory/{docId} {
      allow read: if true;
      allow write: if isAdmin() || isPharmacist();
    }

    // Promo codes: strictly restricted to isAdmin()
    match /promo_codes/{codeId} {
      allow read, write: if isAdmin();
    }

    // --- Strict User Data & Clinical Records ---

    // PATIENTS
    match /patients/{patientId} {
      allow read: if isOwner(resource.data.userId) || isOwner(patientId) || isAdmin();
      allow create: if isAuthenticated() && isValidPatientCreateData(request.resource.data);
      allow update: if isAdmin() || (isAuthenticated() && (isOwner(resource.data.userId) || isOwner(patientId))
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly([
          'fullName', 'phone', 'gender', 'age', 'city', 'district', 'bloodGroup',
          'emergencyContact', 'email', 'whatsappPhone', 'cnicNumber', 'cnicFrontFileName',
          'cnicBackFileName', 'emergencyPhone', 'emergencyRelation', 'address', 'location',
          'symptoms', 'voiceNoteUrl', 'audioRecordingUrl', 'voiceTranscript', 'allergies',
          'otherAllergies', 'prescriptionFileNames', 'prescriptionDataUrls',
          'labReportFileNames', 'labReportDataUrls', 'matchedSpecialty',
          'cnicFrontDataUrl', 'cnicBackDataUrl'
        ])
        && (!('fullName' in request.resource.data) || request.resource.data.fullName.size() <= 200)
        && (!('cnicFrontDataUrl' in request.resource.data) || (request.resource.data.cnicFrontDataUrl is string && request.resource.data.cnicFrontDataUrl.size() <= 700000))
        && (!('cnicBackDataUrl' in request.resource.data) || (request.resource.data.cnicBackDataUrl is string && request.resource.data.cnicBackDataUrl.size() <= 700000))
        && (!('prescriptionDataUrls' in request.resource.data) || (request.resource.data.prescriptionDataUrls is list && request.resource.data.prescriptionDataUrls.size() <= 10))
        && (!('labReportDataUrls' in request.resource.data) || (request.resource.data.labReportDataUrls is list && request.resource.data.labReportDataUrls.size() <= 10)));
      allow delete: if isAdmin();
    }

    match /doctor_private/{doctorId} {
      allow read: if isAdmin() || (isAuthenticated() && resource != null
                    && resource.data.userId == request.auth.uid);
      allow write: if isAdmin();
    }

    // DOCTORS
    match /doctors/{doctorId} {
      allow read: if (resource != null && resource.data.verificationStatus == 'verified') || isAdmin() || isDocOwner();
      allow create: if isAdmin();
      allow update, delete: if isAdmin();
    }

    // USERS & PATIENT_PASSES
    match /users/{userId} {
      allow read, create, update: if isAdmin();
      allow delete: if isAdmin() || (isAuthenticated() && (request.auth.uid == userId || (resource != null && 'userId' in resource.data && resource.data.userId == request.auth.uid)));
    }

    match /patient_passes/{passId} {
      allow read, create, update: if isAdmin();
      allow delete: if isAdmin() || (isAuthenticated() && (request.auth.uid == passId || (resource != null && 'userId' in resource.data && resource.data.userId == request.auth.uid)));
    }

    // WEBSITE_VISITORS
    match /website_visitors/{visitorId} {
      allow read: if isAdmin();
      allow create: if isValidVisitor(request.resource.data);
      allow update, delete: if false;
    }

    // HOSPITAL_DEMO_REQUESTS
    match /hospital_demo_requests/{reqId} {
      allow create: if isValidHospitalDemoRequest(request.resource.data);
      allow read, update, delete: if isAdmin();
    }

    // ACCOUNT_DELETION_REQUESTS
    match /account_deletion_requests/{reqId} {
      allow create: if isValidAccountDeletionRequest(request.resource.data);
      allow read, update, delete: if isAdmin();
    }

    // DOCTOR_TRIAGE_INQUIRIES
    match /doctor_triage_inquiries/{inquiryId} {
      allow create: if isValidDoctorTriageInquiry(request.resource.data);
      allow read: if isAdmin() || isDocOwner() || (isAuthenticated() && resource != null && 'doctorId' in resource.data && resource.data.doctorId == request.auth.uid);
      allow update, delete: if isAdmin();
    }

    match /appointments/{apptId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidAppointmentCreate(request.resource.data));
      allow read: if isAdmin() || isDocOwner() || isDoctorForAppt();
      allow update: if isAdmin() || (isDocOwner() && request.resource.data.userId == resource.data.userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['userId']));
      allow delete: if isAdmin();
    }

    match /orders/{orderId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidOrderCreate(request.resource.data));
      allow read: if isAdmin() || isDocOwner();
      allow update: if isAdmin() || (isDocOwner() && request.resource.data.userId == resource.data.userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['userId', 'status']));
      allow delete: if isAdmin();
    }

    match /prescriptions/{rxId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidPrescriptionCreate(request.resource.data));
      allow read: if isAdmin() || isDocOwner() || isPharmacist() || isClinician();
      allow update: if isAdmin() || (isDocOwner() && request.resource.data.userId == resource.data.userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['userId', 'status']));
      allow delete: if isAdmin();
    }

    // Health Coins & Wallets
    match /coin_wallets/{uid} {
      allow read: if isOwner(uid);
      allow write: if false;
    }

    match /reward_vouchers/{code} {
      allow read: if isAdmin();
      allow write: if false;
    }

    match /wallets/{walletId} {
      allow read: if isAdmin() || (isAuthenticated() && (isOwner(walletId) || (resource != null && 'userId' in resource.data && resource.data.userId == request.auth.uid)));
      allow write: if false;
    }

    match /telehealth_sessions/{sessionId} {
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow read, write: if isAdmin() || isDocOwner() || (isAuthenticated() && resource != null && 'participantId' in resource.data && resource.data.participantId == request.auth.uid);
    }

    match /biometric_verifications/{bioId} {
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow read, write: if isAdmin() || isDocOwner();
    }

    match /clinical_pathways/{pathwayId} {
      allow create: if isAuthenticated() && isClinician();
      allow read, write: if isAdmin() || isClinician();
    }

    match /triage_records/{triageId} {
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow read, write: if isAdmin() || isDocOwner();
    }

    match /referrals/{refId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidReferralCreate(request.resource.data));
      allow read: if isAdmin() || isDocOwner() || isClinician();
      allow update: if isAdmin() || (isClinician() && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['userId']));
      allow delete: if isAdmin();
    }

    match /reports/{reportId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidReportCreate(request.resource.data));
      allow read: if isAdmin() || isDocOwner() || isClinician();
      allow update: if isAdmin() || (isDocOwner() && request.resource.data.userId == resource.data.userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['userId', 'status']));
      allow delete: if isAdmin();
    }

    match /pharmacies/{pharmacyId} {
      allow read: if isAdmin() || (isAuthenticated() && resource != null
                    && 'userId' in resource.data && resource.data.userId == request.auth.uid);
      allow create, update, delete: if isAdmin();
    }

    match /labs/{labId} {
      allow read: if isAdmin() || (isAuthenticated() && resource != null
                    && 'userId' in resource.data && resource.data.userId == request.auth.uid);
      allow create, update, delete: if isAdmin();
    }

    // --- Sanitized Public Forms & Metrics ---
    match /feedback/{feedbackId} {
      allow create: if isAuthenticated() && (isAdmin() || isValidFeedbackCreate(request.resource.data));
      allow read, update, delete: if isAdmin();
    }

    match /handoff_counts/{countId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /pharmacy_consultations/{ticketId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isClinician());
      allow read: if isAdmin() || isClinician() || isDocOwner();
      allow update, delete: if isAdmin();
    }

    // --- Analytics Ping ---
    match /session_stats/{statId} {
      allow read: if isAdmin();
      allow write: if false;
    }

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

    // --- Administrative Restricted Paths ---
    match /audit_logs/{logId} {
      allow create: if isAdmin();
      allow read: if isAdmin();
      allow update, delete: if false;
    }

    match /whatsapp_sessions/{sessionId} {
      allow read, write: if isAdmin();
    }

    match /admins/{adminId} {
      allow read, write: if isAdmin();
    }

    // Default deny catch-all
    match /{document=**} {
      allow read, write: if false;
    }
  }
}