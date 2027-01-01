/* Puts a checked form straight into the customer list (Firestore), next to the email that Netlify sends.
   Needs CRM_KEY in Netlify's environment variables: the private key file from Firebase (Project settings, Service accounts).
   Without it, or if Google doesn't answer, nothing is lost: the enquiry has already been stored and emailed. */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const real = s => { const d = new Date(s + 'T12:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };

/* the same fields the customer list uses for everything else */
export function record(f, slugs, now = new Date()) {
  const at = now.toISOString(), group = parseInt(f.group, 10) || 0, slug = Object.keys(slugs).find(k => k !== 'not-sure' && slugs[k] === f.trek) || '';
  const r = { name: f.name, email: f.email, phone: '', country: '', trek: slug, asked: slug ? f.trek : '', group, dates: f.dates === 'not given' ? '' : f.dates, message: f.message, agreed: f.agree || '', source: 'Website', stage: 'new', createdAt: at, stageAt: at, notes: [], payments: [], checks: {} };
  const [top, ...rest] = f.message.split('\n\n'), lines = top.split('\n').map(l => l.trim());
  if (lines[0] !== 'Booking request') return r;
  const get = k => (lines.find(l => l.startsWith(k + ': ')) || '').slice(k.length + 2).trim(), d = /^(\d{1,2}) (\w+) (\d{4})$/.exec(get('Start date')), m = d ? MONTHS.indexOf(d[2]) + 1 : 0;
  const start = m ? `${d[3]}-${String(m).padStart(2, '0')}-${d[1].padStart(2, '0')}` : '';
  return { ...r, booking: true, source: 'Booking page', ref: get('Reference').slice(0, 12), ...(real(start) && { start }), phone: get('Phone or WhatsApp').slice(0, 40), country: get('Country').slice(0, 60),
    message: [get('Trekked before') && 'Trekked before: ' + get('Trekked before'), rest.join('\n\n').trim()].filter(Boolean).join('\n\n') };
}

const wrap = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(wrap) } } : { mapValue: { fields: fields(v) } };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, wrap(v)]));
const b64 = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let pass = { until: 0 };
async function token(key) {
  if (pass.until > Date.now()) return pass.value;
  const now = Math.floor(Date.now() / 1000), text = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const der = Uint8Array.from(atob(key.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const secret = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sign = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', secret, new TextEncoder().encode(text));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: text + '.' + b64(sign) }), signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('sign-in ' + r.status);
  const j = await r.json(); pass = { value: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  return pass.value;
}

/* raises counters in one document by one, without reading it first; used for the speed totals */
export async function addUp(doc, counters) {
  const raw = globalThis.Netlify?.env.get('CRM_KEY'); if (!raw) return false;
  try {
    const key = JSON.parse(raw), base = `projects/${key.project_id}/databases/(default)/documents`;
    const r = await fetch(`https://firestore.googleapis.com/v1/${base}:commit`, { method: 'POST', headers: { Authorization: 'Bearer ' + await token(key), 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ writes: [{ update: { name: `${base}/${doc}`, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: counters.map(fieldPath => ({ fieldPath, increment: { integerValue: '1' } })) }] }) });
    if (!r.ok) throw new Error('adding ' + r.status);
    return true;
  } catch (e) { console.error('Speed not counted:', e.message); return false; }
}

export async function intake(f, slugs) {
  const raw = globalThis.Netlify?.env.get('CRM_KEY'); if (!raw) return false;
  try {
    const key = JSON.parse(raw), id = 'w-' + Date.now().toString(36) + crypto.randomUUID().slice(0, 8);
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${key.project_id}/databases/(default)/documents/enquiries?documentId=${id}`, { method: 'POST', headers: { Authorization: 'Bearer ' + await token(key), 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(record(f, slugs)) }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('saving ' + r.status);
    return true;
  } catch (e) { console.error('Not added to the customer list (the email was still sent):', e.message); return false; } // never the person's details
}
