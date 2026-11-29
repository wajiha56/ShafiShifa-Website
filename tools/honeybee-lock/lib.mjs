// Same rules as src/honeybee/protocol.ts (canonicalJson / signingPayload). Keep identical.
import crypto from 'node:crypto';
export function canonicalJson(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(canonicalJson).join(',') + ']';
  return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canonicalJson(v[k])).join(',') + '}';
}
export function signingPayload(doc) {
  const { signature, ...rest } = doc;
  return canonicalJson(rest);
}
export function sign(doc, privatePem, keyId) {
  const value = crypto.sign(null, Buffer.from(signingPayload(doc), 'utf8'), crypto.createPrivateKey(privatePem)).toString('base64');
  return { ...doc, signature: { alg: 'Ed25519', keyId, value } };
}
export function verify(doc, publicPem) {
  if (!doc.signature || doc.signature.alg !== 'Ed25519') return false;
  return crypto.verify(null, Buffer.from(signingPayload(doc), 'utf8'), crypto.createPublicKey(publicPem), Buffer.from(doc.signature.value, 'base64'));
}
