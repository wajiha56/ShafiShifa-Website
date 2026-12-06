// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const wf = readFileSync(join(root, '.github/workflows/deploy.yml'), 'utf8');

describe('deploy workflow', () => {
  it('publishes Firestore rules only after the new server is live', () => {
    const live = wf.indexOf('name: Check the live site');
    const rules = wf.indexOf('name: Publish Firestore rules');
    expect(live).toBeGreaterThan(0);
    expect(rules).toBeGreaterThan(live);
  });

  it('firebase.json points the rules at the named database, not the default one', () => {
    const cfg = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'));
    const app = JSON.parse(readFileSync(join(root, 'firebase-applet-config.json'), 'utf8'));
    expect(cfg.firestore[0]).toEqual({ database: app.firestoreDatabaseId, rules: 'firestore.rules' });
  });
});
