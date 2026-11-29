# AI STUDIO CHANGE PACK PACK-03 — ShafiPharm Express links to shafipharm.com + Honeybee Code Studio onboarding gateway

Manifest seal: **850841720947** · Base commit: `b851a49` · Files: 6

## YOUR JOB (read fully before acting)
You are an APPLIER, not a designer. All code is final and already written below.
1. Write every file in the FILES section, in order, exactly as given. Copy character for character.
   - `MODE: FULL`: replace the whole file with the block (create the file and folders if missing).
   - `MODE: PATCH`: in the existing file, find each SEARCH text (it occurs exactly once) and replace it with the REPLACE text. Change nothing else.
   - `MODE: DELETE`: delete the file.
2. Do NOT reformat, re-indent, rename, translate, "improve", add comments, add imports, or touch any file that is not listed.
3. Do NOT install packages. Do NOT run fixes for warnings that are unrelated to these files.
4. If a SEARCH text is not found, or a file cannot be written: STOP on that file, leave it unchanged, and say so in your report. Do not improvise a substitute.
5. Your final message must follow the REPORT CONTRACT at the end. You cannot compute hashes, so never claim the pack is "verified", "tested" or "working". The verifier page decides that.

## NET CHANGES (computed by git, for reference: do not type these diffs anywhere)

| # | File | Action | Mode | +/− |
|---|---|---|---|---|
| 1 | src/dev/packs/PACK-03.json | create | FULL | manifest |
| 2 | src/components/EcosystemModals.tsx | modify | PATCH | +25/−0 |
| 3 | src/components/RegistrationPassesSection.tsx | modify | PATCH | +1/−1 |
| 4 | src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +18/−3 |
| 5 | src/config.ts | create | FULL | +34/−0 |
| 6 | docs/aistudio-packs/PACK-03.md | create | FULL | changelog |

## FILES

### FILE 1/6 — `src/dev/packs/PACK-03.json` — MODE: FULL

```json
{
  "packId": "PACK-03",
  "title": "ShafiPharm Express links to shafipharm.com + Honeybee Code Studio onboarding gateway",
  "baseCommit": "b851a49",
  "targetCommit": "4a0cf7a",
  "createdAt": "2026-11-29T21:26:04+00:00",
  "files": [
    {"path":"src/components/EcosystemModals.tsx","action":"modify","baseSha256":"3b8b0e6357f1be119e45ea49c4927b7362b0579c1f3e9909b408c8b6a20404f4","targetSha256":"9aeb55cf4c6e6d3b27b4fc077f6977a9f77f9f0c2940e2cb9d5313427115a65d","targetLines":730,"chunkHashes":["ece516e6e5","2ff497147f","bd77179eb2","5b0a5379cd","2df062cc0b","b779a7a9c6","23bcc6bd57","351499ef5a","d57798f271","745fc49cb7","190f273f81","191915ccf5","abdb2f5765","b92b59e785","6f7c82e226","e8adedb3f2","990ea80768","011b3a86f2","b45cfaa203","b6643baf5a","dde5dc1a25","dca9446a6c","1f471b7f6e","e766124f84","324dd9e054","ae3dcf4e4a","c663963849","3b0791259a","a3cce64903","8c845395af"]},
    {"path":"src/components/RegistrationPassesSection.tsx","action":"modify","baseSha256":"781dc9ae8e895d1ee29169a5fccad824f00db0e5429887010aa397a79b01154b","targetSha256":"079b4e67b3f75772dcd22d1679927ad046adebc36b3e45557122d0f82f22da83","targetLines":183,"chunkHashes":["90c36022d9","d4c3925119","5e82b6527a","98f7f70633","46b46f5cc7","5b21bf88bf","fd5432a271","5ebe6d9c5c"]},
    {"path":"src/components/SparkPremiumGatewayConsole.tsx","action":"modify","baseSha256":"ad0f9c18799d923ced7b590b00470bacda69c7891d24b7a8863b2f0d45b4780d","targetSha256":"4d01e2666a9417bf4db570eea8551ba1c9f18c7f20f60327bdd22a2772eb0062","targetLines":493,"chunkHashes":["5ba9a0014a","78642593a3","9aca7239c8","acd6168296","8a82ed10c6","3e29741ef2","3ed8f9d995","317851cdf9","fbe759cf0c","12d3cf583e","920b4d24fd","4086c32470","b345969ab3","12ace8844e","1d958e6a60","d5fac7aab3","98b458b693","d01647939e","88aed9ecae","d84e2bd40e"]},
    {"path":"src/config.ts","action":"create","baseSha256":null,"targetSha256":"a75171f37b14ac081d9c0dda4f893f79278dce0ec5b11d3893de576bfb253160","targetLines":34,"chunkHashes":["e9bee548e3","1dfdbe8aa1"]},
    {"path":"docs/aistudio-packs/PACK-03.md","action":"create","baseSha256":null,"targetSha256":"4a9a4b8b30283d2fce457f3788a7134032ef0e87a3751c108d4b3b11f880c92f","targetLines":13,"chunkHashes":["945c9e37cc"]}
  ]
}
```

### FILE 2/6 — `src/components/EcosystemModals.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from '../data/departments';

export interface CartItem {
  product: PharmacyProduct;
=======
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { ClinicalDepartment, DoctorProfile, PharmacyProduct } from '../data/departments';
import { honeybeeOnboardingUrl } from '../config';

export interface CartItem {
  product: PharmacyProduct;
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
          {loading ? 'Submitting...' : 'Submit for PMDC Verification'}
        </button>
      </form>
    </ModalWrapper>
  );
};
=======
          {loading ? 'Submitting...' : 'Submit for PMDC Verification'}
        </button>
      </form>

      {/* Gateway to Honeybee Code Studio for secure institutional credentialing */}
      <div className="mt-5 rounded-xl border border-amber-700/35 bg-[#FFFDF7] p-4 space-y-2">
        <div className="text-[11px] font-courier uppercase tracking-wider text-amber-900 font-bold">
          Gateway · Secure Institutional Credentialing
        </div>
        <p className="text-xs text-stone-700 leading-relaxed">
          Full PMDC document verification and clinic credentialing are handled on the Honeybee Code Studio portal.
        </p>
        {honeybeeOnboardingUrl(promoCode) ? (
          <a
            href={honeybeeOnboardingUrl(promoCode)!}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800"
          >
            Continue on Honeybee Code Studio →
          </a>
        ) : (
          <p className="text-[11px] text-stone-500 italic">
            Portal link not configured yet (set VITE_HONEYBEE_ONBOARDING_URL).
          </p>
        )}
      </div>
    </ModalWrapper>
  );
};
>>>>>>> REPLACE
```

### FILE 3/6 — `src/components/RegistrationPassesSection.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
          <div className="rounded-2xl border border-amber-700/35 bg-[#FFFDF7] p-7 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
              <Stethoscope className="w-4 h-4" />
              <span>PMDC Verified Clinician Pass</span>
            </div>
            <h3 className="font-gazette text-2xl font-bold text-stone-900">
              {lang === 'ur' ? 'ڈاکٹر پاس / شافی ٹیم میں شامل ہوں' : 'Doctor Pass / Join Shafi Team'}
=======
          <div className="rounded-2xl border border-amber-700/35 bg-[#FFFDF7] p-7 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
              <Stethoscope className="w-4 h-4" />
              <span>PMDC Clinician Pass · Gateway to Honeybee Code Studio</span>
            </div>
            <h3 className="font-gazette text-2xl font-bold text-stone-900">
              {lang === 'ur' ? 'ڈاکٹر پاس / شافی ٹیم میں شامل ہوں' : 'Doctor Pass / Join Shafi Team'}
>>>>>>> REPLACE
```

### FILE 4/6 — `src/components/SparkPremiumGatewayConsole.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH
  type DoctorProfile,
} from '../data/departments';
import { auth } from '../lib/firebase';

interface ConsoleProps {
  lang: 'en' | 'ur';
=======
  type DoctorProfile,
} from '../data/departments';
import { auth } from '../lib/firebase';
import { shafipharmProductUrl } from '../config';

interface ConsoleProps {
  lang: 'en' | 'ur';
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
                >
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-emerald-800">{item.badge}</div>
                    <h4 className="font-semibold text-stone-900 text-base">{item.nameEn}</h4>
                    <div className="font-urdu text-sm text-amber-900" dir="rtl">
                      {item.nameUr}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <div>
                      <span className="text-xs line-through text-stone-400 mr-2 tabular-nums">
                        Rs. {item.originalPricePkr.toLocaleString()}
                      </span>
                      <span className="font-courier font-bold text-emerald-900 text-base tabular-nums">
                        Rs. {item.subsidizedPricePkr.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => onAddToCart(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors"
=======
                >
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-emerald-800">{item.badge}</div>
                    <a
                      href={shafipharmProductUrl(item.id)}
                      target="_blank"
                      rel="noopener"
                      className="block font-semibold text-stone-900 text-base hover:text-emerald-900 hover:underline"
                      title="Open on shafipharm.com"
                    >
                      {item.nameEn}
                    </a>
                    <div className="font-urdu text-sm text-amber-900" dir="rtl">
                      {item.nameUr}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <a
                      href={shafipharmProductUrl(item.id)}
                      target="_blank"
                      rel="noopener"
                      className="hover:underline"
                      title="Buy on shafipharm.com"
                    >
                      <span className="text-xs line-through text-stone-400 mr-2 tabular-nums">
                        Rs. {item.originalPricePkr.toLocaleString()}
                      </span>
                      <span className="font-courier font-bold text-emerald-900 text-base tabular-nums">
                        Rs. {item.subsidizedPricePkr.toLocaleString()}
                      </span>
                    </a>
                    <button
                      onClick={() => onAddToCart(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors"
>>>>>>> REPLACE
```

### FILE 5/6 — `src/config.ts` — MODE: FULL

```ts
/// <reference types="vite/client" />
/**
 * External gateways. Override per environment with Vite env vars (AI Studio: Settings → Secrets / .env).
 *   VITE_SHAFIPHARM_BASE_URL       default https://shafipharm.com
 *   VITE_HONEYBEE_ONBOARDING_URL   no default: the owner must supply the Honeybee Code Studio onboarding URL
 */
export const SHAFIPHARM_BASE_URL: string =
  (import.meta.env.VITE_SHAFIPHARM_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'https://shafipharm.com';

export const HONEYBEE_ONBOARDING_URL: string | null =
  (import.meta.env.VITE_HONEYBEE_ONBOARDING_URL as string | undefined) || null;

/**
 * Link to a product on shafipharm.com. The real product URL pattern is not confirmed yet,
 * so this opens the store with tracking + the product id. Change ONLY this function once the
 * pattern is known (e.g. `${SHAFIPHARM_BASE_URL}/product/${slug}`).
 */
export function shafipharmProductUrl(productId: string): string {
  const params = new URLSearchParams({
    utm_source: 'shafishifa',
    utm_medium: 'gazette',
    utm_campaign: 'shafipharm_express',
    item: productId,
  });
  return `${SHAFIPHARM_BASE_URL}/?${params.toString()}`;
}

export function honeybeeOnboardingUrl(promo?: string): string | null {
  if (!HONEYBEE_ONBOARDING_URL) return null;
  const url = new URL(HONEYBEE_ONBOARDING_URL);
  url.searchParams.set('ref', 'shafishifa');
  if (promo) url.searchParams.set('promo', promo);
  return url.toString();
}
```

### FILE 6/6 — `docs/aistudio-packs/PACK-03.md` — MODE: FULL

```markdown
# PACK-03 — ShafiPharm Express links to shafipharm.com + Honeybee Code Studio onboarding gateway

Cut from commit `b851a49` → `4a0cf7a` on 2026-11-29T21:26:04+00:00.
Net change: 4 files, +78 / −4 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| src/components/EcosystemModals.tsx | modify | PATCH | +25/−0 | 9aeb55cf4c6e |
| src/components/RegistrationPassesSection.tsx | modify | PATCH | +1/−1 | 079b4e67b3f7 |
| src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +18/−3 | 4d01e2666a94 |
| src/config.ts | create | FULL | +34/−0 | a75171f37b14 |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-03 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-03`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-03 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-03 and paste the VERIFIER REPORT here.
Expected manifest seal: 850841720947
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.
