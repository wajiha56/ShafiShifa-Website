import fs from 'fs';
import path from 'path';
import { firestoreDb } from '../firestoreAdmin.ts';

const COLLECTIONS = [
  'doctors_public',
  'pharmacies_public',
  'labs_public',
  'referrals',
  'reports',
  'feedback',
  'handoff_counts',
];

export async function runPublicDirectoryBackup() {
  const snapshotData: Record<string, any[]> = {};

  for (const col of COLLECTIONS) {
    try {
      const snap = await firestoreDb.collection(col).get();
      snapshotData[col] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err: any) {
      snapshotData[col] = [];
      console.warn(`[Backup] Skipped ${col}:`, err?.message || err);
    }
  }

  const backupDir = path.join(process.cwd(), 'backups');
  await fs.promises.mkdir(backupDir, { recursive: true });
  const dateStr = new Date().toISOString().slice(0, 10);
  const fileName = `public_directory_backup_${dateStr}_${Date.now()}.json`;
  const filePath = path.join(backupDir, fileName);

  await fs.promises.writeFile(
    filePath,
    JSON.stringify({ exportedAt: new Date().toISOString(), collections: snapshotData }, null, 2),
    'utf-8'
  );

  return {
    fileName,
    counts: Object.fromEntries(Object.entries(snapshotData).map(([k, v]) => [k, v.length])),
  };
}
