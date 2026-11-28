import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });

const dbId = firebaseConfig.firestoreDatabaseId;
export const firestoreDb =
  dbId && dbId !== '(default)'
    ? getFirestore(adminApp, dbId)
    : getFirestore(adminApp);

export { FieldValue, Timestamp };
