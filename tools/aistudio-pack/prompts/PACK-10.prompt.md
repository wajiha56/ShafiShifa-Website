# AI STUDIO CHANGE PACK PACK-10 — Spelling 'Shafi Shifa', Shafi Farm showcase, ShafiPharm for pharmacies, free delivery from Model Town

Manifest seal: **5c97acabb689** · Base commit: `4e5a704` · Files: 21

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
| 1 | src/dev/packs/PACK-10.json | create | FULL | manifest |
| 2 | index.html | modify | FULL | +2/−2 |
| 3 | public/manifest.json | modify | FULL | +2/−2 |
| 4 | server.ts | modify | PATCH | +4/−4 |
| 5 | server/geminiService.ts | modify | FULL | +3/−3 |
| 6 | server/honeybeeLock.ts | modify | PATCH | +1/−1 |
| 7 | server/ucPages.ts | modify | FULL | +3/−3 |
| 8 | src/App.tsx | modify | PATCH | +4/−0 |
| 9 | src/components/EcosystemModals.tsx | modify | PATCH | +1/−1 |
| 10 | src/components/GatewayTicket.tsx | modify | PATCH | +1/−1 |
| 11 | src/components/Header.tsx | modify | PATCH | +2/−0 |
| 12 | src/components/RegionalPresenceNodesSection.tsx | modify | PATCH | +1/−1 |
| 13 | src/components/ShafiFarmShowcase.tsx | create | FULL | +186/−0 |
| 14 | src/components/ShafiPharmForPharmacies.tsx | create | FULL | +34/−0 |
| 15 | src/components/ShafiPharmLink.tsx | create | FULL | +21/−0 |
| 16 | src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +11/−17 |
| 17 | src/config.ts | modify | FULL | +12/−0 |
| 18 | src/data/departments.ts | modify | PATCH | +1/−1 |
| 19 | src/data/shafiFarmCatalog.ts | create | FULL | +101/−0 |
| 20 | src/honeybee/protocol.ts | modify | FULL | +2/−2 |
| 21 | docs/aistudio-packs/PACK-10.md | create | FULL | changelog |

<details><summary>diff: index.html</summary>

```diff
--- a/index.html
+++ b/index.html
@@ -5,12 +5,12 @@
     <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
     <title>Shafi Shifa Medical Gazette | Doctors &amp; Healthcare in Gujranwala Division</title>
     <link rel="canonical" href="https://shafishifa.com/" />
-    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
+    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, AI prescription verification, and ShafiGrow clinic management." />
     <meta property="og:type" content="website" />
     <meta property="og:url" content="https://shafishifa.com/" />
     <meta property="og:site_name" content="Shafi Shifa" />
     <meta property="og:title" content="Shafi Shifa Medical Gazette" />
-    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with flat Rs. 100 delivery, AI prescription verification, and ShafiGrow clinic management." />
+    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, AI prescription verification, and ShafiGrow clinic management." />
     <meta name="theme-color" content="#F6F1E7" />
     <script>
       // Apply the saved theme before first paint (no cream flash for Neon users).
```
</details>

<details><summary>diff: public/manifest.json</summary>

```diff
--- a/public/manifest.json
+++ b/public/manifest.json
@@ -1,7 +1,7 @@
 {
   "name": "Shafi Shifa Medical Gazette",
-  "short_name": "ShafiShifa",
-  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy, and AI triage.",
+  "short_name": "Shafi Shifa",
+  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, and AI triage.",
   "start_url": "/",
   "display": "standalone",
   "background_color": "#F6F1E7",
```
</details>

<details><summary>diff: server/geminiService.ts</summary>

```diff
--- a/server/geminiService.ts
+++ b/server/geminiService.ts
@@ -22,7 +22,7 @@
 
   const response = await ai.models.generateContent({
     model: 'gemini-2.5-flash',
-    contents: `You are a clinical triage assistant for ShafiShifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
+    contents: `You are a clinical triage assistant for Shafi Shifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
   });
 
   return {
@@ -38,7 +38,7 @@
 ): Promise<string> {
   const ai = getAiClient();
   if (!ai) {
-    return 'ShafiShifa AI clinical assistant is currently in offline guidance mode because GEMINI_API_KEY is not configured. For medical emergencies in Gujranwala, dial Rescue 1122 or visit DHQ Teaching Hospital Civil Lines.';
+    return 'Shafi Shifa AI clinical assistant is currently in offline guidance mode because GEMINI_API_KEY is not configured. For medical emergencies in Gujranwala, dial Rescue 1122 or visit DHQ Teaching Hospital Civil Lines.';
   }
 
   const historyText = messages
@@ -47,7 +47,7 @@
 
   const response = await ai.models.generateContent({
     model: 'gemini-2.5-flash',
-    contents: `System: You are ShafiShifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
+    contents: `System: You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
   });
 
   return response.text || 'Unable to generate a response right now.';
```
</details>

<details><summary>diff: server/ucPages.ts</summary>

```diff
--- a/server/ucPages.ts
+++ b/server/ucPages.ts
@@ -52,14 +52,14 @@
               `<li style="margin-bottom:8px;"><strong>${escapeHtml(p.fullName)}</strong> — ${escapeHtml(p.specialty)} (${escapeHtml(p.feeRange || '')})</li>`
           )
           .join('')
-      : '<li>Verified PMDC specialists available via ShafiShifa Directory.</li>';
+      : '<li>Verified PMDC specialists available via Shafi Shifa Directory.</li>';
 
   return `<!doctype html>
 <html lang="en">
 <head>
   <meta charset="utf-8" />
   <meta name="viewport" content="width=device-width,initial-scale=1" />
-  <title>${escapeHtml(ucZone.nameEn)} Healthcare Node | ShafiShifa Gujranwala</title>
+  <title>${escapeHtml(ucZone.nameEn)} Healthcare Node | Shafi Shifa Gujranwala</title>
   <link rel="canonical" href="${escapeHtml(appUrl)}/uc/${escapeHtml(ucZone.slug)}" />
 </head>
 <body style="font-family:system-ui,sans-serif;background:#010612;color:#f8fafc;padding:2rem;max-width:720px;margin:0 auto;">
@@ -67,7 +67,7 @@
   <p>Tehsil: ${escapeHtml(ucZone.tehsil)} • Segment: ${escapeHtml(ucZone.segment)} Gujranwala</p>
   <h2>Verified Healthcare Providers</h2>
   <ul>${listHtml}</ul>
-  <p><a href="/" style="color:#00f2ea;">Return to ShafiShifa Medical Gazette</a></p>
+  <p><a href="/" style="color:#00f2ea;">Return to Shafi Shifa Medical Gazette</a></p>
 </body>
 </html>`;
 }
```
</details>

<details><summary>diff: src/config.ts</summary>

```diff
--- a/src/config.ts
+++ b/src/config.ts
@@ -4,6 +4,13 @@
  *   VITE_SHAFIPHARM_BASE_URL       default https://shafipharm.com
  *   VITE_HONEYBEE_ONBOARDING_URL   no default: the owner must supply the Honeybee Code Studio onboarding URL
  */
+/**
+ * ShafiPharm (shafipharm.com + app) is where all sales and purchases happen.
+ * The domain was not live on 2026-11-30, so links stay off until VITE_SHAFIPHARM_LIVE=1;
+ * until then buttons say "ShafiPharm opening soon" instead of sending people to a dead site.
+ */
+export const SHAFIPHARM_LIVE: boolean = (import.meta.env.VITE_SHAFIPHARM_LIVE as string | undefined) === '1';
+
 export const SHAFIPHARM_BASE_URL: string =
   (import.meta.env.VITE_SHAFIPHARM_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'https://shafipharm.com';
 
@@ -25,6 +32,11 @@
   return `${SHAFIPHARM_BASE_URL}/?${params.toString()}`;
 }
 
+/** Product link on ShafiPharm, or null while ShafiPharm is not live. */
+export function shafipharmLink(productId: string): string | null {
+  return SHAFIPHARM_LIVE ? shafipharmProductUrl(productId) : null;
+}
+
 export function honeybeeOnboardingUrl(promo?: string): string | null {
   if (!HONEYBEE_ONBOARDING_URL) return null;
   const url = new URL(HONEYBEE_ONBOARDING_URL);
```
</details>

<details><summary>diff: src/honeybee/protocol.ts</summary>

```diff
--- a/src/honeybee/protocol.ts
+++ b/src/honeybee/protocol.ts
@@ -1,11 +1,11 @@
 /**
  * Honeybee Lock protocol v1: shared by server/honeybeeLock.ts, the browser and tools/honeybee-lock/*.
  *
- * ShafiShifa never decides on its own to go live or to show a doctor as verified.
+ * Shafi Shifa never decides on its own to go live or to show a doctor as verified.
  * Honeybee Code Studio signs two kinds of documents with its Ed25519 private key:
  *   1. honeybee/launch-manifest.json      : launch mode + feature switches + revocations
  *   2. honeybee/certificates/<id>.json    : one per credentialed doctor profile ("profile landing")
- * ShafiShifa only holds the PUBLIC key, so it can check signatures but can never forge them.
+ * Shafi Shifa only holds the PUBLIC key, so it can check signatures but can never forge them.
  * Anything missing, unsigned, expired or tampered with → LOCKED (fail closed).
  */
 
```
</details>

## FILES

### FILE 1/21 — `src/dev/packs/PACK-10.json` — MODE: FULL

```json
{
  "packId": "PACK-10",
  "title": "Spelling 'Shafi Shifa', Shafi Farm showcase, ShafiPharm for pharmacies, free delivery from Model Town",
  "baseCommit": "4e5a704",
  "targetCommit": "447b977",
  "createdAt": "2026-11-29T23:50:55+00:00",
  "files": [
    {"path":"index.html","action":"modify","baseSha256":"e2ced184518f0d0a3475d1a40723593990a02f08a445bc515ca2fa3f8f4636a2","targetSha256":"9f1fa84cc9944ff17a13c36942148d160f9173ffa5337434ad0eb35add1e65de","targetLines":53,"chunkHashes":["405ccd1ab7","3c977d5f17","85926466d6"]},
    {"path":"public/manifest.json","action":"modify","baseSha256":"7fc1072e363cfe51086c5a493176b08d0787b443cbc1db28a69c6d4165a9fda6","targetSha256":"abbaf4e4f3ec6c9df869c515614ca7fe3a1bb2a36ef4cc71d660ae1f35ea2de1","targetLines":32,"chunkHashes":["cbd44e1089","b0538520a3"]},
    {"path":"server.ts","action":"modify","baseSha256":"2cf3b61ee7c7e644d8c1c74b171582d3fec034838992400d0bfd6553649172c3","targetSha256":"d851a5dc12b1cc0d33d6f4d2ca7fa41b6440ebdab40cd7201cf4e741913e51f7","targetLines":2733,"chunkHashes":["6bb01b6cde","a70ea79061","b6e41733fe","38d8476253","595bdcf994","659578a56a","5dd3bac948","3a46f04271","7d97d713b4","693703e5be","923b725172","d240b4d565","4df2fc6a4f","6cc85f6899","07ac9374d8","9c77ae3f2f","f892ffadb5","5924b385de","dd45e31b56","1162da924a","af990e9304","a60a324776","ff43cf1b6c","8696a3b424","c1d49ed106","b741c55008","dc5efc777f","37fc424557","6d97263e49","e90646ff98","85c52eef0d","e34edcd477","c8214903db","d7b431a5c2","856e75998b","313c72ebbb","f1e07c1226","a207346662","4b3dab4c05","30b2a98a18","be22747248","170767575f","b22647b792","22846eb299","50e98762a7","888811247a","d2510074fd","72ee4a497c","f581caab17","62cca101f6","123ecd3c3b","8d84a09b00","c3cedb335b","0324eb60d1","05157d76c7","0f12cdda37","13012e8034","3d8098c3ff","674435e991","335360d1e8","7b849fce78","44c9d302cc","4496e9f83e","60324e193f","410f40b224","cd84e04ca9","b9e56bc187","47d575daed","0b501105ca","f48c977ebe","16b49f639c","de2b8120a9","69b877fdff","83b17ef504","c80fb5ac58","2086567c90","6182d02e81","3382320870","99a044ed94","933b60f9ef","c1026cd725","4474e4696d","02eddddd24","fd05e12191","6de291952b","72e1bbd6fd","49e12924ed","9017edd5f5","083855c3e0","8e43e8aca3","67ed02a90a","4105d1a44b","1169d02080","e34d62ed06","c840069142","17d30d7636","939c5b450c","221c5e87bf","740c0d4c61","deb2cff206","84ef92e240","7234a7bbd8","2d656c62b6","0fffab1242","7007a3f3f6","f3e68ad4a0","75be41b924","b758bffc22","0d8d2760e2","8d0c8b8b70"]},
    {"path":"server/geminiService.ts","action":"modify","baseSha256":"31fcff8d1297160309027d2fe8cabb82040f1c1683fd6d232789c05f5474da44","targetSha256":"86398e89d77bb5fd0cf45018ddd80c5aa648f6734348d9d61dcd01d01c20c677","targetLines":74,"chunkHashes":["13bf75ff44","bdc36fd37d","27173f2ac9"]},
    {"path":"server/honeybeeLock.ts","action":"modify","baseSha256":"d8fadba6c211a38f694c4271841f04679a907dace2f9a7bd3720d91752f1fc41","targetSha256":"fd5eaff2c9d0bdc0cf596dfd3791ed6d26d8566cebe0a9cb999510c72484ec2a","targetLines":271,"chunkHashes":["3ae532cf2e","6b31dfc96e","3a1e67aede","5731a57f9f","5a3b3b30a3","7f0469e1f4","15921ad777","584ca56a81","d0020d2eb6","c79ee767ab","19a6be96c7"]},
    {"path":"server/ucPages.ts","action":"modify","baseSha256":"47886511bc99f73f0353af03098cb27ae5dfe7fd6a2436e0bf5ee94894fb433b","targetSha256":"f4832f8645ee88109ddbad10e6e47053624e867811e5d7bc20ab2ecef0113899","targetLines":81,"chunkHashes":["6da8c961dc","8315f96f74","014f0880ea","9233c9d793"]},
    {"path":"src/App.tsx","action":"modify","baseSha256":"c258a1d945ef37701fdd3321aeac7ebec4dad9a0f5725109e91ae7c859cf09a9","targetSha256":"0e7841e1672cb977ab233d934353b7a6db01430c54ba2fa2e40277d86a27c7ae","targetLines":377,"chunkHashes":["949ab38167","d4d9379bb9","0455ad04da","f20cae39a2","2c6f3099ea","a326821deb","73d10acae3","712495b111","dce782fc7e","069155cb54","9488d7f044","81b1ae480b","db209693e9","63abbb7418","093f231cc9","3c6b4f2110"]},
    {"path":"src/components/EcosystemModals.tsx","action":"modify","baseSha256":"9aeb55cf4c6e6d3b27b4fc077f6977a9f77f9f0c2940e2cb9d5313427115a65d","targetSha256":"bd7caf1609be7bc9d59d113398b8823f466fccfbd780b45e56d7bb8c7020f615","targetLines":730,"chunkHashes":["ece516e6e5","2ff497147f","bd77179eb2","5b0a5379cd","2df062cc0b","b779a7a9c6","23bcc6bd57","351499ef5a","d57798f271","28abeeb5e9","190f273f81","191915ccf5","abdb2f5765","b92b59e785","6f7c82e226","e8adedb3f2","990ea80768","011b3a86f2","b45cfaa203","b6643baf5a","dde5dc1a25","dca9446a6c","1f471b7f6e","e766124f84","324dd9e054","ae3dcf4e4a","c663963849","3b0791259a","a3cce64903","8c845395af"]},
    {"path":"src/components/GatewayTicket.tsx","action":"modify","baseSha256":"5678ecc936ad5c715cacf6f00f127f4c3aa2384212085edab81df98881b36bdb","targetSha256":"3a93f2eab68dfd6bc08e24c4c264f2f05938a806d19dcbe3c2f77baec7c623f4","targetLines":192,"chunkHashes":["b405271b7f","7f6ff3e1f1","4cae1fa27e","2204ab9a25","08e639c37f","6bb8bb0a36","82435d522e","aefabd9bd2"]},
    {"path":"src/components/Header.tsx","action":"modify","baseSha256":"5c24f354d54802c9d3e117b6ed4ca81ec6c0dcbb2593955263c4d35475a81303","targetSha256":"5a5d9a445e709ea758dd0be4efeb9b54e2d2ae94ef3796dd7d01ab4a4a55a9f8","targetLines":238,"chunkHashes":["53803d02b3","4fbb8c4245","02dd71d7ea","d4b00085ed","cf162aa3eb","524ca4db04","2974243686","51ac3ab2cf","dd2933b3cb","2f3053a895"]},
    {"path":"src/components/RegionalPresenceNodesSection.tsx","action":"modify","baseSha256":"03bf338ffc3cc7f1e2c0da2891cf8feb5939c884cedc4c0a8a7fd6b767da8f90","targetSha256":"e7aa9e18712026c68fa670f40e181bc515b9364982622fb3d97613ca91dd5856","targetLines":209,"chunkHashes":["67f3d8043b","688cf4db8e","a1e82f57df","0836343185","58ca13fbbf","6e57f5ec03","3a35ab01c8","b275d4d340","ab0a6c728b"]},
    {"path":"src/components/ShafiFarmShowcase.tsx","action":"create","baseSha256":null,"targetSha256":"4943135c3cfdf8004b08d7928b31114b94e5edd9ccb0fcce83ea46d4951b2067","targetLines":186,"chunkHashes":["b97674ca28","936d751ccc","5891a5ed16","da2017d2ab","ab431f32d5","7f397ba96c","5f06af92c7","c7ce2fe45f"]},
    {"path":"src/components/ShafiPharmForPharmacies.tsx","action":"create","baseSha256":null,"targetSha256":"796cc7c5b02e30ae78c96981f6452e966e20366d05b48ddae633e2e537029778","targetLines":34,"chunkHashes":["3bf491f8e0","6bf4709dbb"]},
    {"path":"src/components/ShafiPharmLink.tsx","action":"create","baseSha256":null,"targetSha256":"f965965bc07a2981703a46cc3e5940ac82733008d13f85cb6478ddb437c35a2c","targetLines":21,"chunkHashes":["d3ed10c306"]},
    {"path":"src/components/SparkPremiumGatewayConsole.tsx","action":"modify","baseSha256":"4d01e2666a9417bf4db570eea8551ba1c9f18c7f20f60327bdd22a2772eb0062","targetSha256":"72232fa9014b7ee5c4cb87bfbf38725d1320dddbbb2d9a4b52801fd10f82e901","targetLines":487,"chunkHashes":["5f890278d7","5be54863b8","5671f467ba","79871f43a9","5e542c64e1","ac984f0a97","ca6d240b40","e1095e19d3","a263ac0635","024b9e544d","563de7c37b","3cf77b85c0","d43243c48d","3afb0ed75b","4a6070525f","cfc9688a62","9ff0821ed2","ec43399319","04aa2bddbf","b31816bd71"]},
    {"path":"src/config.ts","action":"modify","baseSha256":"a75171f37b14ac081d9c0dda4f893f79278dce0ec5b11d3893de576bfb253160","targetSha256":"081f5513b30f89b27c84565e3b173a0bd8da953897f4da605f3288bf3f93863c","targetLines":46,"chunkHashes":["e03f7e40b5","c13266ec5d"]},
    {"path":"src/data/departments.ts","action":"modify","baseSha256":"c6e6324da339a09e1814fd632f6121f2197e3aa19cf1da60e93d9f36b309621b","targetSha256":"28d9636739642c4bfe3d94841b545bfe220ffb58211c291e2b6c11462391b3f6","targetLines":257,"chunkHashes":["4f30f6eb2e","cfd909e864","4126d27b86","a660bf437f","fda0ab7cb4","1f950975e1","4607bddffb","05ea5224fb","11dc0210be","1ec4b681d6","3aacb0e6a2"]},
    {"path":"src/data/shafiFarmCatalog.ts","action":"create","baseSha256":null,"targetSha256":"a52edf639f16ade0c18718143eac6eb1ac203652df97868742bfb7a867bfc728","targetLines":101,"chunkHashes":["125c13ca12","5349e5db37","0b44963f98","a7f59793c9","7abc25fc5a"]},
    {"path":"src/honeybee/protocol.ts","action":"modify","baseSha256":"53a2d02862bb73961c6f5c8910eb09425f37aabd4b9178518af7fdcf65622b26","targetSha256":"ad1449d44edfdd20d1232912ab71873feeef54c74da05d0b5dfe27fc74d56d3a","targetLines":115,"chunkHashes":["57c803bfda","127f2ad227","02fe0d232c","c15879a239","a1835deba7"]},
    {"path":"docs/aistudio-packs/PACK-10.md","action":"create","baseSha256":null,"targetSha256":"9d15690f541075f035669fa3ccc9fc722c196c5e06cc3e4f998e51a94953a5f5","targetLines":28,"chunkHashes":["608eee35e4","f8fd6d4b6c"]}
  ]
}
```

### FILE 2/21 — `index.html` — MODE: FULL

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Shafi Shifa Medical Gazette | Doctors &amp; Healthcare in Gujranwala Division</title>
    <link rel="canonical" href="https://shafishifa.com/" />
    <meta name="description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, AI prescription verification, and ShafiGrow clinic management." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://shafishifa.com/" />
    <meta property="og:site_name" content="Shafi Shifa" />
    <meta property="og:title" content="Shafi Shifa Medical Gazette" />
    <meta property="og:description" content="The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, AI prescription verification, and ShafiGrow clinic management." />
    <meta name="theme-color" content="#F6F1E7" />
    <script>
      // Apply the saved theme before first paint (no cream flash for Neon users).
      (function () {
        try {
          var t = localStorage.getItem('ss_theme');
          if (t !== 'gazette' && t !== 'neon') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
          document.documentElement.dataset.theme = t;
          if (t === 'neon') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#000000');
        } catch (e) {}
      })();
    </script>
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Shafi Shifa","alternateName":"Shafi Shifa Medical Gazette","url":"https://shafishifa.com/","logo":"https://shafishifa.com/logo-512.png","areaServed":"Gujranwala Division, Punjab, Pakistan"}</script>
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Shafi Shifa" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="/logo-192.png" />
    <link rel="apple-touch-icon" href="/logo-192.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..800;1,6..72,400..800&family=Noto+Nastaliq+Urdu:wght@400;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet" />
  </head>
  <body class="min-h-screen">
    <div id="root"></div>
    <noscript>
      <h1>Shafi Shifa Medical Gazette</h1>
      <p>Healthcare directory for Gujranwala Division. Please enable JavaScript to use the interactive directory.</p>
      <nav aria-label="Site">
        <a href="/medical-disclaimer">Medical Disclaimer</a> ·
        <a href="/privacy-policy">Privacy Policy</a> ·
        <a href="/terms">Terms</a> ·
        <a href="/contact">Contact</a>
      </nav>
    </noscript>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### FILE 3/21 — `public/manifest.json` — MODE: FULL

```json
{
  "name": "Shafi Shifa Medical Gazette",
  "short_name": "Shafi Shifa",
  "description": "The Complete Healthcare Ecosystem for Gujranwala Division featuring PMDC-registered doctors, ShafiPharm Express online pharmacy with free doorstep delivery (starting in Model Town), the Shafi Farm home-care showcase, and AI triage.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F6F1E7",
  "theme_color": "#F6F1E7",
  "icons": [
    {
      "src": "/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml"
    },
    {
      "src": "/logo-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/logo-512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "/logo-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ]
}
```

### FILE 4/21 — `server.ts` — MODE: PATCH

Block 1/4:
```ts
<<<<<<< SEARCH

   // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'ShafiShifa Health Ecosystem' });
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
=======

   // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Shafi Shifa Health Ecosystem' });
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
>>>>>>> REPLACE
```

Block 2/4:
```ts
<<<<<<< SEARCH
  app.get('/api/v1/health', (req, res) => {
    res.json({
      status: 'online',
      platform: 'ShafiShifa (شافی شفا)',
      studio: 'Honeybee Code Studio',
      lead_architect: 'Dr. Waqas Ashfaq Mughal',
      division: 'Gujranwala Division (166 Union Councils)',
=======
  app.get('/api/v1/health', (req, res) => {
    res.json({
      status: 'online',
      platform: 'Shafi Shifa (شافی شفا)',
      studio: 'Honeybee Code Studio',
      lead_architect: 'Dr. Waqas Ashfaq Mughal',
      division: 'Gujranwala Division (166 Union Councils)',
>>>>>>> REPLACE
```

Block 3/4:
```ts
<<<<<<< SEARCH
      role: 'patient',
      passport_token: `PASS-${String(qr_payload || 'DEMO').slice(0, 10).toUpperCase()}`,
      access_level: 'standard',
      message: 'QR context verified. Welcome to ShafiShifa sovereign portal.'
    });
  });

=======
      role: 'patient',
      passport_token: `PASS-${String(qr_payload || 'DEMO').slice(0, 10).toUpperCase()}`,
      access_level: 'standard',
      message: 'QR context verified. Welcome to Shafi Shifa sovereign portal.'
    });
  });

>>>>>>> REPLACE
```

Block 4/4:
```ts
<<<<<<< SEARCH
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShafiShifa Hardened Full-Stack Server running on port ${PORT}`);
  });
}

=======
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shafi Shifa Hardened Full-Stack Server running on port ${PORT}`);
  });
}

>>>>>>> REPLACE
```

### FILE 5/21 — `server/geminiService.ts` — MODE: FULL

```ts
import { GoogleGenAI } from '@google/genai';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export async function analyzeSymptomsWithGemini(input: {
  symptoms: string;
  age?: number;
  gender?: string;
}) {
  const ai = getAiClient();
  if (!ai) {
    return {
      recommendedSpecialty: 'Internal Medicine & Adult Care',
      urgency: 'routine',
      guidance: 'Gemini API key is not configured on the server. Please consult a PMDC-registered physician in Gujranwala or dial Rescue 1122 for emergencies.',
    };
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a clinical triage assistant for Shafi Shifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
  });

  return {
    recommendedSpecialty: 'Internal Medicine & Adult Care',
    urgency: 'routine',
    guidance: response.text || 'Please schedule a clinical review.',
  };
}

export async function chatWithGemini(
  messages: Array<{ role: 'user' | 'model'; content: string }>,
  roleContext?: string
): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    return 'Shafi Shifa AI clinical assistant is currently in offline guidance mode because GEMINI_API_KEY is not configured. For medical emergencies in Gujranwala, dial Rescue 1122 or visit DHQ Teaching Hospital Civil Lines.';
  }

  const historyText = messages
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `System: You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
  });

  return response.text || 'Unable to generate a response right now.';
}

export async function summarizeConsultationWithGemini(input: {
  notes: string;
  patientName?: string;
  doctorName?: string;
  specialty?: string;
  stage?: string;
}): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    return `Consultation Summary (${input.specialty || 'Clinical'}): ${input.notes.slice(0, 400)}`;
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Summarize these clinical consultation notes into concise SOAP format (Subjective, Objective, Assessment, Plan) without personal identifiers. Specialty: ${input.specialty || 'General'}, Stage: ${input.stage || 'OPD'}.\n\nNotes:\n${input.notes}`,
  });

  return response.text || 'Summary unavailable.';
}
```

### FILE 6/21 — `server/honeybeeLock.ts` — MODE: PATCH

Block 1/1:
```ts
<<<<<<< SEARCH
    (kind: 'certificate' | 'revocation' | 'manifest') =>
    async (req: any, res: any) => {
      const key = loadPublicKey();
      if (!key) return res.status(503).json({ ok: false, error: 'No Honeybee public key configured on ShafiShifa.' });
      const doc = req.body;
      const shapeOk = kind === 'certificate' ? isCert(doc) : kind === 'revocation' ? isRevocation(doc) : isManifest(doc);
      if (!shapeOk) return res.status(400).json({ ok: false, error: `Not a valid Honeybee ${kind} document.` });
=======
    (kind: 'certificate' | 'revocation' | 'manifest') =>
    async (req: any, res: any) => {
      const key = loadPublicKey();
      if (!key) return res.status(503).json({ ok: false, error: 'No Honeybee public key configured on Shafi Shifa.' });
      const doc = req.body;
      const shapeOk = kind === 'certificate' ? isCert(doc) : kind === 'revocation' ? isRevocation(doc) : isManifest(doc);
      if (!shapeOk) return res.status(400).json({ ok: false, error: `Not a valid Honeybee ${kind} document.` });
>>>>>>> REPLACE
```

### FILE 7/21 — `server/ucPages.ts` — MODE: FULL

```ts
import type { Firestore } from 'firebase-admin/firestore';
import zonesData from '../src/data/zones.json' with { type: 'json' };

export interface UcZone {
  id: string;
  slug: string;
  nameEn: string;
  nameUr: string;
  tehsil: string;
  segment: string;
  lat: number;
  lng: number;
  verified: boolean;
}

export function findUcBySlug(slug: string): UcZone | undefined {
  const clean = String(slug || '').trim().toLowerCase();
  return (zonesData as UcZone[]).find(
    (z) => z.slug.toLowerCase() === clean || z.id.toLowerCase() === clean
  );
}

export async function renderUcStaticPage(
  firestoreDb: Firestore,
  ucZone: UcZone,
  appUrl: string
): Promise<string> {
  let providers: Array<{ fullName: string; specialty: string; feeRange?: string }> = [];
  try {
    const snap = await firestoreDb
      .collection('doctors_public')
      .where('zoneId', '==', ucZone.id)
      .limit(12)
      .get();
    providers = snap.docs.map((d) => {
      const data = d.data();
      return {
        fullName: data.fullName || 'PMDC Specialist',
        specialty: data.specialty || 'General Practice',
        feeRange: data.feeRange || 'PKR 1,000 - 2,000',
      };
    });
  } catch {
    providers = [];
  }

  const listHtml =
    providers.length > 0
      ? providers
          .map(
            (p) =>
              `<li style="margin-bottom:8px;"><strong>${escapeHtml(p.fullName)}</strong> — ${escapeHtml(p.specialty)} (${escapeHtml(p.feeRange || '')})</li>`
          )
          .join('')
      : '<li>Verified PMDC specialists available via Shafi Shifa Directory.</li>';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(ucZone.nameEn)} Healthcare Node | Shafi Shifa Gujranwala</title>
  <link rel="canonical" href="${escapeHtml(appUrl)}/uc/${escapeHtml(ucZone.slug)}" />
</head>
<body style="font-family:system-ui,sans-serif;background:#010612;color:#f8fafc;padding:2rem;max-width:720px;margin:0 auto;">
  <h1 style="color:#FFD700;">${escapeHtml(ucZone.nameEn)} (${escapeHtml(ucZone.nameUr)})</h1>
  <p>Tehsil: ${escapeHtml(ucZone.tehsil)} • Segment: ${escapeHtml(ucZone.segment)} Gujranwala</p>
  <h2>Verified Healthcare Providers</h2>
  <ul>${listHtml}</ul>
  <p><a href="/" style="color:#00f2ea;">Return to Shafi Shifa Medical Gazette</a></p>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

### FILE 8/21 — `src/App.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';
import { useTheme } from './theme/useTheme';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>(() => {
=======
import { useHoneybee } from './honeybee/useHoneybee';
import { HoneybeeLaunchBanner } from './components/HoneybeeLaunchBanner';
import { useTheme } from './theme/useTheme';
import { ShafiFarmShowcase } from './components/ShafiFarmShowcase';

export function App() {
  const [lang, setLang] = useState<'en' | 'ur'>(() => {
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
              onBookDoctor={requestBooking}
            />

            {/* Gujranwala 36 City Nodes Interactive Map */}
            <RegionalPresenceNodesSection lang={lang} />

=======
              onBookDoctor={requestBooking}
            />

            {/* Shafi Farm: home-care kits & gadgets showcase (orders on ShafiPharm) */}
            <ShafiFarmShowcase lang={lang} />

            {/* Gujranwala 36 City Nodes Interactive Map */}
            <RegionalPresenceNodesSection lang={lang} />

>>>>>>> REPLACE
```

### FILE 9/21 — `src/components/EcosystemModals.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
        }
        onClearCart();
      }
      setStatusMsg('ShafiPharm Express dispatch scheduled! Flat Rs. 100 Gujranwala rider assigned.');
    } catch {
      setStatusMsg('Order saved locally. Sign in with Google for cloud dispatch tracking.');
    } finally {
=======
        }
        onClearCart();
      }
      setStatusMsg('ShafiPharm Express request received. Free doorstep delivery starts in Model Town and is being added union council by union council across Gujranwala.');
    } catch {
      setStatusMsg('Order saved locally. Sign in with Google for cloud dispatch tracking.');
    } finally {
>>>>>>> REPLACE
```

### FILE 10/21 — `src/components/GatewayTicket.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Rs. 100 Delivery',
      icon: Pill,
    },
    {
=======
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Free Delivery (Model Town first)',
      icon: Pill,
    },
    {
>>>>>>> REPLACE
```

### FILE 11/21 — `src/components/Header.tsx` — MODE: PATCH

Block 1/2:
```tsx
<<<<<<< SEARCH
  MapPin,
  Pill,
  Info,
  ShoppingBag,
  Globe,
  HeartPulse,
=======
  MapPin,
  Pill,
  Info,
  ShoppingBag,
  ShoppingBag,
  Globe,
  HeartPulse,
>>>>>>> REPLACE
```

Block 2/2:
```tsx
<<<<<<< SEARCH
    { id: 'services', label: lang === 'ur' ? 'سروسز' : 'Services', icon: BriefcaseMedical, targetId: 'gateways' },
    { id: 'map', label: lang === 'ur' ? 'نقشہ' : 'Map', icon: MapPin, targetId: 'nodes' },
    { id: 'pharmacy', label: lang === 'ur' ? 'فارمیسی' : 'Pharmacy', icon: Pill, targetId: 'pharmacy-anchor' },
    { id: 'info', label: lang === 'ur' ? 'معلومات' : 'Info', icon: Info, targetId: 'info-gazette' },
  ];

=======
    { id: 'services', label: lang === 'ur' ? 'سروسز' : 'Services', icon: BriefcaseMedical, targetId: 'gateways' },
    { id: 'map', label: lang === 'ur' ? 'نقشہ' : 'Map', icon: MapPin, targetId: 'nodes' },
    { id: 'pharmacy', label: lang === 'ur' ? 'فارمیسی' : 'Pharmacy', icon: Pill, targetId: 'pharmacy-anchor' },
    { id: 'shafi-farm', label: lang === 'ur' ? 'شافی فارم شوکیس' : 'Shafi Farm', icon: ShoppingBag, targetId: 'shafi-farm' },
    { id: 'info', label: lang === 'ur' ? 'معلومات' : 'Info', icon: Info, targetId: 'info-gazette' },
  ];

>>>>>>> REPLACE
```

### FILE 12/21 — `src/components/RegionalPresenceNodesSection.tsx` — MODE: PATCH

Block 1/1:
```tsx
<<<<<<< SEARCH
              <span>Dispatch &amp; Coverage</span>
            </div>
            <p>
              Connected to ShafiPharm Express (Flat Rs. 100 doorstep delivery) and Rescue 1122
              emergency corridor.
            </p>
          </div>
=======
              <span>Dispatch &amp; Coverage</span>
            </div>
            <p>
              Connected to ShafiPharm Express (free doorstep delivery, starting in Model Town) and Rescue 1122
              emergency corridor.
            </p>
          </div>
>>>>>>> REPLACE
```

### FILE 13/21 — `src/components/ShafiFarmShowcase.tsx` — MODE: FULL

```tsx
import React, { useMemo, useState } from 'react';
import {
  HeartPulse,
  Droplet,
  Activity,
  Thermometer,
  Wind,
  CloudFog,
  Scale,
  Baby,
  Pill,
  Snowflake,
  Footprints,
  Accessibility,
  ShieldPlus,
  Armchair,
  BedDouble,
  Bandage,
  Hand,
  Flame,
  BriefcaseMedical,
  Stethoscope,
  Package,
  Truck,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  SHOWCASE_ITEMS,
  HOME_KITS,
  AGE_GROUPS,
  CONDITIONS,
  SHAFI_FARM_REVIEW,
  SHAFI_FARM_NOTE,
  itemById,
  type ShowcaseItem,
  type AgeGroup,
  type ConditionId,
} from '../data/shafiFarmCatalog';
import { ShafiPharmLink } from './ShafiPharmLink';
import { SHAFIPHARM_LIVE } from '../config';

const ICONS: Record<string, LucideIcon> = {
  HeartPulse, Droplet, Activity, Thermometer, Wind, CloudFog, Scale, Baby, Pill, Snowflake, Footprints,
  Accessibility, ShieldPlus, Armchair, BedDouble, Bandage, Hand, Flame, BriefcaseMedical, Stethoscope,
};

type Tab = 'kits' | 'age' | 'condition' | 'all';

function ItemCard({ item, lang }: { item: ShowcaseItem; lang: 'en' | 'ur' }) {
  const Icon = ICONS[item.icon] ?? Package;
  return (
    <div className="gold-card p-4 flex flex-col gap-2 h-full">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl border border-[#C5A059] bg-white flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-emerald-900" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="font-semibold text-stone-900 text-sm leading-snug">{item.name}</div>
          <div className="font-urdu text-xs text-amber-900" dir="rtl">{item.nameUr}</div>
        </div>
      </div>
      <p className="text-xs text-stone-600 leading-relaxed flex-1">{item.utility}</p>
      <ShafiPharmLink productId={item.id} className="self-start text-xs font-semibold text-emerald-900 hover:underline">
        {SHAFIPHARM_LIVE ? (lang === 'ur' ? 'شافی فارم پر دیکھیں ←' : 'View & buy on ShafiPharm →') : lang === 'ur' ? 'شافی فارم جلد آرہا ہے' : 'ShafiPharm opening soon'}
      </ShafiPharmLink>
    </div>
  );
}

export const ShafiFarmShowcase: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const [tab, setTab] = useState<Tab>('kits');
  const [age, setAge] = useState<AgeGroup>('elderly');
  const [condition, setCondition] = useState<ConditionId>('diabetes');
  const reviewed = !!SHAFI_FARM_REVIEW.reviewedAt;

  const filtered = useMemo(() => {
    if (tab === 'age') return SHOWCASE_ITEMS.filter((i) => i.ages.includes(age));
    if (tab === 'condition') return SHOWCASE_ITEMS.filter((i) => i.conditions.includes(condition));
    return SHOWCASE_ITEMS;
  }, [tab, age, condition]);

  const tabs: { id: Tab; en: string; ur: string }[] = [
    { id: 'kits', en: 'Home-care kits', ur: 'گھریلو کٹس' },
    { id: 'age', en: 'By age', ur: 'عمر کے لحاظ سے' },
    { id: 'condition', en: 'By condition', ur: 'بیماری کے لحاظ سے' },
    { id: 'all', en: 'All gadgets', ur: 'تمام آلات' },
  ];

  return (
    <section id="shafi-farm" className="px-4 sm:px-6 py-10 max-w-[1400px] mx-auto space-y-6">
      <div className="rule-double pt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-courier uppercase tracking-widest font-bold text-amber-800">Showcase Desk · Imported direct from China</div>
          <h2 className="font-gazette text-2xl sm:text-3xl font-bold text-stone-900">
            Shafi Farm <span className="font-urdu text-xl text-emerald-900 ms-2" dir="rtl">شافی فارم شوکیس</span>
          </h2>
          <p className="text-sm text-stone-600 max-w-2xl">
            Home nursing-care kits and health gadgets at low prices, with what each one is for. Orders are placed on ShafiPharm.
          </p>
        </div>
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${reviewed ? 'border-emerald-800/40 text-emerald-900 bg-emerald-50' : 'border-amber-700/40 text-amber-900 bg-amber-50'}`}>
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          {reviewed ? `Recommended by ${SHAFI_FARM_REVIEW.reviewer}` : `Draft list · awaiting review by ${SHAFI_FARM_REVIEW.reviewer}`}
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Shafi Farm showcase">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${tab === t.id ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'}`}
          >
            <span className={lang === 'ur' ? 'font-urdu' : ''}>{lang === 'ur' ? t.ur : t.en}</span>
          </button>
        ))}
      </div>

      {tab === 'age' && (
        <div className="flex flex-wrap gap-2">
          {AGE_GROUPS.map((g) => (
            <button key={g.id} type="button" aria-pressed={age === g.id} onClick={() => setAge(g.id)} className={`px-3 py-1 rounded-lg text-xs border ${age === g.id ? 'border-[#C5A059] bg-amber-50 text-amber-900 font-semibold' : 'border-stone-200 bg-white text-stone-600'}`}>
              {lang === 'ur' ? <span className="font-urdu">{g.ur}</span> : g.en}
            </button>
          ))}
        </div>
      )}
      {tab === 'condition' && (
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button key={c.id} type="button" aria-pressed={condition === c.id} onClick={() => setCondition(c.id)} className={`px-3 py-1 rounded-lg text-xs border ${condition === c.id ? 'border-[#C5A059] bg-amber-50 text-amber-900 font-semibold' : 'border-stone-200 bg-white text-stone-600'}`}>
              {lang === 'ur' ? <span className="font-urdu">{c.ur}</span> : c.en}
            </button>
          ))}
        </div>
      )}

      {tab === 'kits' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {HOME_KITS.map((k) => (
            <article key={k.id} className="gold-card p-5 space-y-3">
              <div>
                <h3 className="font-gazette font-bold text-lg text-stone-900 leading-tight">{k.name}</h3>
                <div className="font-urdu text-sm text-emerald-900" dir="rtl">{k.nameUr}</div>
                <p className="text-xs text-stone-500 mt-1">{k.forWhom}</p>
              </div>
              <ul className="space-y-1.5">
                {k.items.map((id) => {
                  const it = itemById(id);
                  if (!it) return null;
                  const Icon = ICONS[it.icon] ?? Package;
                  return (
                    <li key={id} className="flex items-center gap-2 text-xs text-stone-700">
                      <Icon className="w-3.5 h-3.5 text-emerald-900 shrink-0" aria-hidden="true" /> {it.name}
                    </li>
                  );
                })}
              </ul>
              <ShafiPharmLink productId={`kit-${k.id}`} className="inline-block text-xs font-semibold text-emerald-900 hover:underline">
                {SHAFIPHARM_LIVE ? 'Get this kit on ShafiPharm →' : 'ShafiPharm opening soon'}
              </ShafiPharmLink>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((i) => (
            <ItemCard key={i.id} item={i} lang={lang} />
          ))}
          {filtered.length === 0 && <p className="text-sm text-stone-500">No items in this group yet.</p>}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-stone-200 bg-[#FFFDF7] px-4 py-3">
        <Truck className="w-5 h-5 text-emerald-900 shrink-0" aria-hidden="true" />
        <p className="text-xs text-stone-700 leading-relaxed">
          <strong>Free doorstep delivery</strong> from ShafiPharm, starting in Model Town with a partner pharmacy and expanding to every union council of Gujranwala. {SHAFI_FARM_NOTE}
        </p>
      </div>
    </section>
  );
};
```

### FILE 14/21 — `src/components/ShafiPharmForPharmacies.tsx` — MODE: FULL

```tsx
import React from 'react';
import { Store, WifiOff, DatabaseZap, Truck } from 'lucide-react';
import { SHAFIPHARM_BASE_URL, SHAFIPHARM_LIVE } from '../config';

/** ShafiPharm for pharmacy owners: registration and free software live on ShafiPharm (website + app). */
const FEATURES = [
  { icon: Store, en: 'Register your pharmacy and use the pharmacy software free', ur: 'اپنی فارمیسی رجسٹر کریں، سافٹ ویئر مفت' },
  { icon: WifiOff, en: 'Works offline; syncs when the internet returns', ur: 'آف لائن بھی کام کرے' },
  { icon: DatabaseZap, en: 'Bring your old records into the app', ur: 'پرانا ڈیٹا ایپ میں منتقل کریں' },
  { icon: Truck, en: 'Join the free doorstep-delivery network (Model Town first, then every UC)', ur: 'مفت ہوم ڈیلیوری نیٹ ورک' },
];

export const ShafiPharmForPharmacies: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => (
  <div className="rounded-xl border border-amber-700/35 bg-[#FFFDF7] p-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="text-xs font-courier uppercase tracking-wider font-bold text-amber-900">Own a pharmacy? · ShafiPharm</div>
      {SHAFIPHARM_LIVE ? (
        <a href={`${SHAFIPHARM_BASE_URL}/?utm_source=shafishifa&utm_medium=pharmacy_register`} target="_blank" rel="noopener" className="px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800">
          {lang === 'ur' ? 'شافی فارم پر رجسٹر کریں' : 'Register on ShafiPharm →'}
        </a>
      ) : (
        <span className="text-xs text-stone-500">ShafiPharm opening soon</span>
      )}
    </div>
    <ul className="grid sm:grid-cols-2 gap-2">
      {FEATURES.map((f) => (
        <li key={f.en} className="flex items-start gap-2 text-xs text-stone-700">
          <f.icon className="w-4 h-4 text-emerald-900 shrink-0 mt-0.5" aria-hidden="true" />
          <span className={lang === 'ur' ? 'font-urdu text-sm' : ''}>{lang === 'ur' ? f.ur : f.en}</span>
        </li>
      ))}
    </ul>
  </div>
);
```

### FILE 15/21 — `src/components/ShafiPharmLink.tsx` — MODE: FULL

```tsx
import React from 'react';
import { shafipharmLink } from '../config';

/** Link to a product on ShafiPharm. While ShafiPharm is not live, renders plain text (no dead links). */
export const ShafiPharmLink: React.FC<{ productId: string; className?: string; title?: string; children: React.ReactNode }> = ({
  productId,
  className,
  title = 'Open on ShafiPharm',
  children,
}) => {
  const href = shafipharmLink(productId);
  return href ? (
    <a href={href} target="_blank" rel="noopener" className={className} title={title}>
      {children}
    </a>
  ) : (
    <span className={className} title="ShafiPharm opening soon">
      {children}
    </span>
  );
};
```

### FILE 16/21 — `src/components/SparkPremiumGatewayConsole.tsx` — MODE: PATCH

Block 1/5:
```tsx
<<<<<<< SEARCH
  type DoctorProfile,
} from '../data/departments';
import { auth } from '../lib/firebase';
import { shafipharmProductUrl } from '../config';

interface ConsoleProps {
  lang: 'en' | 'ur';
=======
  type DoctorProfile,
} from '../data/departments';
import { auth } from '../lib/firebase';
import { ShafiPharmLink } from './ShafiPharmLink';
import { ShafiPharmForPharmacies } from './ShafiPharmForPharmacies';

interface ConsoleProps {
  lang: 'en' | 'ur';
>>>>>>> REPLACE
```

Block 2/5:
```tsx
<<<<<<< SEARCH
  { stage: '02', title: 'PMDC Specialist Consultation', titleUr: 'پی ایم ڈی سی ماہر مشاورت', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD Clinical Care', titleUr: 'تشخیص اور او پی ڈی / آئی پی ڈی نگہداشت', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehabilitation', titleUr: 'مشاہدہ و بحالی', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express Delivery', titleUr: 'ڈسچارج و گھر تک ترسیل', detail: 'Digital summary + ShafiPharm Express flat Rs. 100 doorstep delivery.' },
  { stage: '06', title: 'Follow-up & Recovery Check-in', titleUr: 'فالو اپ و صحت یابی چیک اِن', detail: 'Automated check-ins on Day 3, Day 7 and Day 14 after discharge.', checkpoints: [3, 7, 14] },
];

=======
  { stage: '02', title: 'PMDC Specialist Consultation', titleUr: 'پی ایم ڈی سی ماہر مشاورت', detail: 'Verified junior review & senior consultant escalation.' },
  { stage: '03', title: 'Allied Diagnostics & IPD/OPD Clinical Care', titleUr: 'تشخیص اور او پی ڈی / آئی پی ڈی نگہداشت', detail: 'Lab sampling, imaging, and hospital ward coordination.' },
  { stage: '04', title: 'In-Lounge Observation & Rehabilitation', titleUr: 'مشاہدہ و بحالی', detail: 'DPT physiotherapy, nutrition, and vitals telemetry.' },
  { stage: '05', title: 'Discharge & Doorstep Express Delivery', titleUr: 'ڈسچارج و گھر تک ترسیل', detail: 'Digital summary + free ShafiPharm Express doorstep delivery (Model Town first, then every UC).' },
  { stage: '06', title: 'Follow-up & Recovery Check-in', titleUr: 'فالو اپ و صحت یابی چیک اِن', detail: 'Automated check-ins on Day 3, Day 7 and Day 14 after discharge.', checkpoints: [3, 7, 14] },
];

>>>>>>> REPLACE
```

Block 3/5:
```tsx
<<<<<<< SEARCH
                  ShafiPharm Express — 50% Subsidized Clinical Hardware &amp; Medicines
                </h3>
                <p className="text-sm text-stone-600 mt-0.5">
                  Flat Rs. 100 doorstep delivery across all 166 Union Councils of Gujranwala Division.
                </p>
              </div>
              <button
=======
                  ShafiPharm Express — 50% Subsidized Clinical Hardware &amp; Medicines
                </h3>
                <p className="text-sm text-stone-600 mt-0.5">
                  Free doorstep delivery of medicines: starting in Model Town with a partner pharmacy, then every Union Council of Gujranwala. Orders are placed on ShafiPharm.
                </p>
              </div>
              <button
>>>>>>> REPLACE
```

Block 4/5:
```tsx
<<<<<<< SEARCH
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHAFIPHARM_CATALOG.map((item) => (
                <div
=======
              </button>
            </div>

            <ShafiPharmForPharmacies lang={lang} />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SHAFIPHARM_CATALOG.map((item) => (
                <div
>>>>>>> REPLACE
```

Block 5/5:
```tsx
<<<<<<< SEARCH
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
=======
                >
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-emerald-800">{item.badge}</div>
                    <ShafiPharmLink
                      productId={item.id}
                      className="block font-semibold text-stone-900 text-base hover:text-emerald-900 hover:underline"
                    >
                      {item.nameEn}
                    </ShafiPharmLink>
                    <div className="font-urdu text-sm text-amber-900" dir="rtl">
                      {item.nameUr}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <ShafiPharmLink productId={item.id} className="hover:underline" title="Buy on ShafiPharm">
                      <span className="text-xs line-through text-stone-400 mr-2 tabular-nums">
                        Rs. {item.originalPricePkr.toLocaleString()}
                      </span>
                      <span className="font-courier font-bold text-emerald-900 text-base tabular-nums">
                        Rs. {item.subsidizedPricePkr.toLocaleString()}
                      </span>
                    </ShafiPharmLink>
                    <button
                      onClick={() => onAddToCart(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white font-semibold text-xs hover:bg-stone-800 transition-colors"
>>>>>>> REPLACE
```

### FILE 17/21 — `src/config.ts` — MODE: FULL

```ts
/// <reference types="vite/client" />
/**
 * External gateways. Override per environment with Vite env vars (AI Studio: Settings → Secrets / .env).
 *   VITE_SHAFIPHARM_BASE_URL       default https://shafipharm.com
 *   VITE_HONEYBEE_ONBOARDING_URL   no default: the owner must supply the Honeybee Code Studio onboarding URL
 */
/**
 * ShafiPharm (shafipharm.com + app) is where all sales and purchases happen.
 * The domain was not live on 2026-11-30, so links stay off until VITE_SHAFIPHARM_LIVE=1;
 * until then buttons say "ShafiPharm opening soon" instead of sending people to a dead site.
 */
export const SHAFIPHARM_LIVE: boolean = (import.meta.env.VITE_SHAFIPHARM_LIVE as string | undefined) === '1';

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

/** Product link on ShafiPharm, or null while ShafiPharm is not live. */
export function shafipharmLink(productId: string): string | null {
  return SHAFIPHARM_LIVE ? shafipharmProductUrl(productId) : null;
}

export function honeybeeOnboardingUrl(promo?: string): string | null {
  if (!HONEYBEE_ONBOARDING_URL) return null;
  const url = new URL(HONEYBEE_ONBOARDING_URL);
  url.searchParams.set('ref', 'shafishifa');
  if (promo) url.searchParams.set('promo', promo);
  return url.toString();
}
```

### FILE 18/21 — `src/data/departments.ts` — MODE: PATCH

Block 1/1:
```ts
<<<<<<< SEARCH
    category: 'medicine',
    originalPricePkr: 900,
    subsidizedPricePkr: 450,
    badge: 'DRAP Verified • Flat Rs. 100 Delivery',
    description: 'Oral rehydration salts, paracetamol tabs, and digital fever thermometer.',
  },
];
=======
    category: 'medicine',
    originalPricePkr: 900,
    subsidizedPricePkr: 450,
    badge: 'DRAP Verified • Free Delivery: Model Town first',
    description: 'Oral rehydration salts, paracetamol tabs, and digital fever thermometer.',
  },
];
>>>>>>> REPLACE
```

### FILE 19/21 — `src/data/shafiFarmCatalog.ts` — MODE: FULL

```ts
/**
 * SHAFI FARM: showcase of home-care kits and health gadgets, imported directly from China at low prices.
 * Shafi Farm only SHOWS items and explains their use. Buying happens on ShafiPharm (shafipharm.com and its app).
 * Shown on the Honeybee Code Studio website AND the Shafi Shifa website/app. This file is identical in both repos.
 *
 * Medical review: kit contents are a DRAFT until Dr. Tayyab Arif Butt reviews them.
 * When he has reviewed the list, set reviewedAt (e.g. '2026-12-05'). Only then does the site say
 * "Recommended by Dr. Tayyab Arif Butt". Never show that badge for a list he has not reviewed.
 */

export const SHAFI_FARM_REVIEW = {
  reviewer: 'Dr. Tayyab Arif Butt',
  reviewedAt: null as string | null,
};

export type AgeGroup = 'newborn' | 'child' | 'adult' | 'elderly';
export type ConditionId =
  | 'diabetes'
  | 'heart-bp'
  | 'breathing'
  | 'mobility'
  | 'wound-surgery'
  | 'bedridden'
  | 'fever-infection';

export const AGE_GROUPS: { id: AgeGroup; en: string; ur: string }[] = [
  { id: 'newborn', en: 'Newborn & baby', ur: 'نومولود و شیر خوار' },
  { id: 'child', en: 'Children', ur: 'بچے' },
  { id: 'adult', en: 'Adults', ur: 'بالغ افراد' },
  { id: 'elderly', en: 'Elderly (60+)', ur: 'بزرگ (60+)' },
];

export const CONDITIONS: { id: ConditionId; en: string; ur: string }[] = [
  { id: 'diabetes', en: 'Diabetes', ur: 'شوگر' },
  { id: 'heart-bp', en: 'Heart & blood pressure', ur: 'دل و بلڈ پریشر' },
  { id: 'breathing', en: 'Asthma & breathing', ur: 'دمہ و سانس' },
  { id: 'mobility', en: 'Joints & mobility', ur: 'جوڑ و چلنا پھرنا' },
  { id: 'wound-surgery', en: 'After surgery & wounds', ur: 'آپریشن کے بعد و زخم' },
  { id: 'bedridden', en: 'Bedridden care', ur: 'بستر پر مریض کی دیکھ بھال' },
  { id: 'fever-infection', en: 'Fever & infections', ur: 'بخار و انفیکشن' },
];

export interface ShowcaseItem {
  id: string;
  name: string;
  nameUr: string;
  utility: string;      // what it is for, in one plain sentence
  icon: string;         // lucide icon name, mapped in the component
  ages: AgeGroup[];
  conditions: ConditionId[];
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  { id: 'bp-monitor', name: 'Digital BP monitor (upper arm)', nameUr: 'ڈیجیٹل بلڈ پریشر مانیٹر', utility: 'Check blood pressure at home and keep a record to show your doctor.', icon: 'HeartPulse', ages: ['adult', 'elderly'], conditions: ['heart-bp'] },
  { id: 'glucometer', name: 'Glucometer with strips', nameUr: 'گلوکومیٹر مع اسٹرپس', utility: 'Check blood sugar at home; helps your doctor adjust treatment.', icon: 'Droplet', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes'] },
  { id: 'pulse-oximeter', name: 'Pulse oximeter', nameUr: 'پلس آکسی میٹر', utility: 'Shows oxygen level and pulse in seconds from a fingertip.', icon: 'Activity', ages: ['child', 'adult', 'elderly'], conditions: ['breathing', 'heart-bp', 'fever-infection'] },
  { id: 'thermometer', name: 'Digital / forehead thermometer', nameUr: 'ڈیجیٹل تھرمامیٹر', utility: 'Measure fever quickly and safely, including for children.', icon: 'Thermometer', ages: ['newborn', 'child', 'adult', 'elderly'], conditions: ['fever-infection'] },
  { id: 'nebulizer', name: 'Compressor nebulizer', nameUr: 'نیبولائزر', utility: 'Turns prescribed medicine into mist for easier breathing.', icon: 'Wind', ages: ['child', 'adult', 'elderly'], conditions: ['breathing'] },
  { id: 'spacer', name: 'Inhaler spacer with mask', nameUr: 'اسپیسر مع ماسک', utility: 'Helps children and elders take inhaler medicine properly.', icon: 'Wind', ages: ['child', 'elderly'], conditions: ['breathing'] },
  { id: 'steam-inhaler', name: 'Steam inhaler', nameUr: 'بھاپ لینے کا آلہ', utility: 'Comfortable steam for blocked nose and cold.', icon: 'CloudFog', ages: ['child', 'adult', 'elderly'], conditions: ['breathing', 'fever-infection'] },
  { id: 'weighing-scale', name: 'Digital weighing scale', nameUr: 'ڈیجیٹل وزن مشین', utility: 'Track weight, important in diabetes, heart and kidney care.', icon: 'Scale', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes', 'heart-bp'] },
  { id: 'baby-scale', name: 'Baby weighing scale', nameUr: 'بچوں کی وزن مشین', utility: 'Follow a baby’s growth between check-ups.', icon: 'Baby', ages: ['newborn'], conditions: [] },
  { id: 'nasal-aspirator', name: 'Baby nasal aspirator', nameUr: 'بچوں کا ناک صاف کرنے کا آلہ', utility: 'Gently clears a baby’s blocked nose.', icon: 'Baby', ages: ['newborn'], conditions: ['fever-infection'] },
  { id: 'pill-organizer', name: 'Weekly pill organizer', nameUr: 'ہفتہ وار گولیوں کا ڈبہ', utility: 'Prevents missed or double doses.', icon: 'Pill', ages: ['adult', 'elderly'], conditions: ['diabetes', 'heart-bp'] },
  { id: 'insulin-cooler', name: 'Insulin cooler bag', nameUr: 'انسولین کولر بیگ', utility: 'Keeps insulin cool while travelling or in hot weather.', icon: 'Snowflake', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes'] },
  { id: 'walker', name: 'Walker / walking stick', nameUr: 'واکر / چھڑی', utility: 'Safer walking and fewer falls.', icon: 'Footprints', ages: ['elderly'], conditions: ['mobility', 'wound-surgery'] },
  { id: 'wheelchair', name: 'Foldable wheelchair', nameUr: 'فولڈنگ وہیل چیئر', utility: 'Moving around home and to appointments.', icon: 'Accessibility', ages: ['adult', 'elderly'], conditions: ['mobility', 'bedridden', 'wound-surgery'] },
  { id: 'support-belt', name: 'Knee / back support', nameUr: 'گھٹنے / کمر کی سپورٹ', utility: 'Support for painful joints during daily activity.', icon: 'ShieldPlus', ages: ['adult', 'elderly'], conditions: ['mobility'] },
  { id: 'shower-chair', name: 'Shower chair', nameUr: 'نہانے کی کرسی', utility: 'Safe bathing for elders and patients.', icon: 'Armchair', ages: ['elderly'], conditions: ['mobility', 'bedridden'] },
  { id: 'air-mattress', name: 'Air mattress (anti-bedsore)', nameUr: 'ایئر میٹرس', utility: 'Reduces pressure sores for patients who stay in bed.', icon: 'BedDouble', ages: ['adult', 'elderly'], conditions: ['bedridden'] },
  { id: 'underpads', name: 'Adult diapers & underpads', nameUr: 'بالغوں کے ڈائپر و انڈرپیڈ', utility: 'Hygiene and dignity for bedridden patients.', icon: 'BedDouble', ages: ['elderly'], conditions: ['bedridden'] },
  { id: 'dressing-kit', name: 'Wound dressing kit', nameUr: 'زخم کی پٹی کا کٹ', utility: 'Clean gauze, tape and antiseptic for dressing changes.', icon: 'Bandage', ages: ['child', 'adult', 'elderly'], conditions: ['wound-surgery', 'bedridden'] },
  { id: 'gloves-sanitizer', name: 'Gloves & hand sanitizer', nameUr: 'دستانے و سینیٹائزر', utility: 'Protects patient and carer from infection.', icon: 'Hand', ages: ['adult', 'elderly'], conditions: ['wound-surgery', 'bedridden', 'fever-infection'] },
  { id: 'heating-pad', name: 'Hot water bag / heating pad', nameUr: 'گرم پانی کی بوتل', utility: 'Warmth for aches and stiff joints.', icon: 'Flame', ages: ['adult', 'elderly'], conditions: ['mobility'] },
  { id: 'first-aid-box', name: 'Family first-aid box', nameUr: 'فرسٹ ایڈ باکس', utility: 'Everything for small cuts, burns and sprains in one box.', icon: 'BriefcaseMedical', ages: ['child', 'adult', 'elderly'], conditions: ['wound-surgery'] },
  { id: 'stethoscope', name: 'Stethoscope (for trained carers)', nameUr: 'اسٹیتھوسکوپ', utility: 'For home nurses and trained carers checking patients.', icon: 'Stethoscope', ages: ['adult', 'elderly'], conditions: ['heart-bp', 'breathing'] },
];

export interface HomeKit {
  id: string;
  name: string;
  nameUr: string;
  forWhom: string;
  items: string[]; // ShowcaseItem ids
}

export const HOME_KITS: HomeKit[] = [
  { id: 'elderly-care', name: 'Elderly home care kit', nameUr: 'بزرگوں کی گھریلو نگہداشت کٹ', forWhom: 'Parents and grandparents living at home', items: ['bp-monitor', 'glucometer', 'pulse-oximeter', 'thermometer', 'pill-organizer', 'walker', 'shower-chair'] },
  { id: 'diabetes-care', name: 'Diabetes care kit', nameUr: 'شوگر کیئر کٹ', forWhom: 'Anyone with diabetes', items: ['glucometer', 'insulin-cooler', 'weighing-scale', 'pill-organizer', 'bp-monitor'] },
  { id: 'heart-bp-care', name: 'Heart & BP care kit', nameUr: 'دل و بلڈ پریشر کٹ', forWhom: 'High blood pressure and heart patients', items: ['bp-monitor', 'pulse-oximeter', 'weighing-scale', 'pill-organizer'] },
  { id: 'breathing-care', name: 'Breathing care kit', nameUr: 'سانس کی دیکھ بھال کٹ', forWhom: 'Asthma, COPD and chest infections', items: ['nebulizer', 'spacer', 'pulse-oximeter', 'steam-inhaler', 'thermometer'] },
  { id: 'mother-baby', name: 'Mother & baby kit', nameUr: 'ماں اور بچے کی کٹ', forWhom: 'Newborns and young babies', items: ['thermometer', 'baby-scale', 'nasal-aspirator', 'first-aid-box'] },
  { id: 'post-surgery', name: 'After-surgery & wound kit', nameUr: 'آپریشن کے بعد کی کٹ', forWhom: 'Recovery at home after an operation', items: ['dressing-kit', 'gloves-sanitizer', 'thermometer', 'walker', 'wheelchair'] },
  { id: 'bedridden-care', name: 'Bedridden patient kit', nameUr: 'بستر پر مریض کی کٹ', forWhom: 'Patients who stay in bed most of the day', items: ['air-mattress', 'underpads', 'gloves-sanitizer', 'dressing-kit', 'pulse-oximeter', 'wheelchair'] },
  { id: 'first-aid', name: 'Family first-aid kit', nameUr: 'خاندانی فرسٹ ایڈ کٹ', forWhom: 'Every home', items: ['first-aid-box', 'thermometer', 'dressing-kit', 'gloves-sanitizer'] },
];

export const itemById = (id: string) => SHOWCASE_ITEMS.find((i) => i.id === id);

export const SHAFI_FARM_NOTE =
  'Shafi Farm shows items and their use. Buy on ShafiPharm. Medical devices support, and do not replace, your doctor’s advice.';
```

### FILE 20/21 — `src/honeybee/protocol.ts` — MODE: FULL

```ts
/**
 * Honeybee Lock protocol v1: shared by server/honeybeeLock.ts, the browser and tools/honeybee-lock/*.
 *
 * Shafi Shifa never decides on its own to go live or to show a doctor as verified.
 * Honeybee Code Studio signs two kinds of documents with its Ed25519 private key:
 *   1. honeybee/launch-manifest.json      : launch mode + feature switches + revocations
 *   2. honeybee/certificates/<id>.json    : one per credentialed doctor profile ("profile landing")
 * Shafi Shifa only holds the PUBLIC key, so it can check signatures but can never forge them.
 * Anything missing, unsigned, expired or tampered with → LOCKED (fail closed).
 */

export const HONEYBEE_PROTOCOL = 'honeybee-lock/1';
export const HONEYBEE_ISSUER = 'honeybee-code-studio';

export type LaunchMode = 'locked' | 'soft-launch' | 'live';

export interface HoneybeeSignature {
  alg: 'Ed25519';
  keyId: string;
  value: string; // base64 signature over canonicalJson(document without "signature")
}

export interface LaunchManifest {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  site: 'shafishifa.com';
  mode: LaunchMode;
  features: {
    doctorProfiles: boolean; // show Honeybee-certified doctors in the roster
    booking: boolean;        // allow booking of certified doctors
    sampleProfiles: boolean; // keep showing sample (demo) doctors, clearly labelled
  };
  revokedProfileIds: string[];
  issuedAt: string;  // ISO
  expiresAt: string; // ISO; after this the site falls back to LOCKED
  signature?: HoneybeeSignature;
}

export interface ProfileCertificate {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  type: 'doctor-profile';
  profileId: string;
  departmentSlug: string;
  profile: {
    name: string;
    gender: 'male' | 'female';
    pmdcNumber: string;
    qualifications: string;
    hospital: string;
    zone: string;
    feePkr: number;
    timings: string;
    experienceYears: number;
    photoUrl?: string;      // only with photo consent
    photoConsent: boolean;
  };
  pmdcVerifiedAt: string;
  issuedAt: string;
  expiresAt: string;
  signature?: HoneybeeSignature;
}

/** Signed revocation: removes a doctor everywhere at once (a newer certificate re-enables them). */
export interface RevocationNotice {
  protocol: typeof HONEYBEE_PROTOCOL;
  issuer: typeof HONEYBEE_ISSUER;
  type: 'revocation';
  profileId: string;
  reason?: string;
  issuedAt: string;
  signature?: HoneybeeSignature;
}

/** Public status that the server returns to the browser. */
export interface HoneybeeStatus {
  protocol: typeof HONEYBEE_PROTOCOL;
  mode: LaunchMode;
  features: LaunchManifest['features'];
  keyConfigured: boolean;
  manifestValid: boolean;
  reason: string;          // why it is in this mode (human readable)
  issuedAt: string | null;
  expiresAt: string | null;
  certifiedCount: number;
  checkedAt: string;
  source?: 'repo' | 'live';   // where the active launch manifest came from
}

export const LOCKED_FEATURES: LaunchManifest['features'] = {
  doctorProfiles: false,
  booking: false,
  sampleProfiles: true,
};

/** Deterministic JSON: object keys sorted at every level, no whitespace. Signatures cover this exact string. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const obj = value as Record<string, unknown>;
  return (
    '{' +
    Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k]))
      .join(',') +
    '}'
  );
}

export function signingPayload(doc: { signature?: unknown }): string {
  const { signature: _ignored, ...rest } = doc as Record<string, unknown>;
  return canonicalJson(rest);
}
```

### FILE 21/21 — `docs/aistudio-packs/PACK-10.md` — MODE: FULL

```markdown
# PACK-10 — Spelling 'Shafi Shifa', Shafi Farm showcase, ShafiPharm for pharmacies, free delivery from Model Town

Cut from commit `4e5a704` → `447b977` on 2026-11-29T23:50:55+00:00.
Net change: 19 files, +392 / −38 lines (computed by git).

| File | Action | Mode | +/− | Target SHA-256 (12) |
|---|---|---|---|---|
| index.html | modify | FULL | +2/−2 | 9f1fa84cc994 |
| public/manifest.json | modify | FULL | +2/−2 | abbaf4e4f3ec |
| server.ts | modify | PATCH | +4/−4 | d851a5dc12b1 |
| server/geminiService.ts | modify | FULL | +3/−3 | 86398e89d77b |
| server/honeybeeLock.ts | modify | PATCH | +1/−1 | fd5eaff2c9d0 |
| server/ucPages.ts | modify | FULL | +3/−3 | f4832f8645ee |
| src/App.tsx | modify | PATCH | +4/−0 | 0e7841e1672c |
| src/components/EcosystemModals.tsx | modify | PATCH | +1/−1 | bd7caf1609be |
| src/components/GatewayTicket.tsx | modify | PATCH | +1/−1 | 3a93f2eab68d |
| src/components/Header.tsx | modify | PATCH | +2/−0 | 5a5d9a445e70 |
| src/components/RegionalPresenceNodesSection.tsx | modify | PATCH | +1/−1 | e7aa9e187120 |
| src/components/ShafiFarmShowcase.tsx | create | FULL | +186/−0 | 4943135c3cfd |
| src/components/ShafiPharmForPharmacies.tsx | create | FULL | +34/−0 | 796cc7c5b02e |
| src/components/ShafiPharmLink.tsx | create | FULL | +21/−0 | f965965bc07a |
| src/components/SparkPremiumGatewayConsole.tsx | modify | PATCH | +11/−17 | 72232fa9014b |
| src/config.ts | modify | FULL | +12/−0 | 081f5513b30f |
| src/data/departments.ts | modify | PATCH | +1/−1 | 28d963673964 |
| src/data/shafiFarmCatalog.ts | create | FULL | +101/−0 | a52edf639f16 |
| src/honeybee/protocol.ts | modify | FULL | +2/−2 | ad1449d44edf |

Real line-by-line net change: `node scripts/verify-pack.mjs PACK-10 --diff`, or the GitHub Action job summary. Verification: open the preview with `?verify=PACK-10`.
```

## REPORT CONTRACT (your final message, exactly this shape)
```
PACK PACK-10 — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Next step for the human: open the preview URL with ?verify=PACK-10 and paste the VERIFIER REPORT here.
Expected manifest seal: 5c97acabb689
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.
