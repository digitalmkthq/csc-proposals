// Usage: node tools/lock.mjs <plain.html> <out.html> <password> "<title>" [csc|lio]
// Encrypts a page with AES-GCM (key from PBKDF2-SHA256) so the repo never holds readable client data.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
const [src, out, pw, title = 'Private report', brand = 'csc'] = process.argv.slice(2);
if (!src || !out || !pw) { console.error('usage: lock.mjs src out password [title]'); process.exit(1); }
const it = 250000, enc = new TextEncoder();
const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const base = await c.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(readFileSync(src, 'utf8'))));
const b64 = u => Buffer.from(u).toString('base64');
const esc = s => s.replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const tpl = readFileSync(new URL(brand === 'lio' ? './gate-lio.html' : './gate.html', import.meta.url), 'utf8')
  .replaceAll('{{TITLE}}', esc(title))
  .replace('{{DATA}}', JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(ct), n: it }));
writeFileSync(out, tpl);
console.log('locked', out, ct.length, 'bytes');
