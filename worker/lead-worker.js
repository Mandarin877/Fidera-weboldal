/* Fidera ajánlatkérés-fogadó – Cloudflare Worker
   POST /  ← a /kviz/ oldal küldi (JSON). Ellenőrzi, majd e-mailben továbbítja (Resend).
   Titkos adatok (RESEND_API_KEY) NEM ebben a fájlban vannak: Cloudflare → Worker → Settings → Variables and Secrets. */

const AREA = [[1011, 1239], [2000, 2399], [2600, 2799]];
const CAMPS = { kazan: 'Kazáncsere', gepeszet: 'Épületgépészet' };

function cors(env, origin) {
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  const ok = allowed.indexOf(origin) !== -1;
  return {
    ok: ok,
    headers: {
      'Access-Control-Allow-Origin': ok ? origin : allowed[0] || 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    }
  };
}
function reply(status, body, headers) {
  return new Response(JSON.stringify(body), { status: status, headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, headers) });
}
function str(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : ''; }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function areaOk(z) { const n = parseInt(z, 10); return /^\d{4}$/.test(z) && AREA.some(function (r) { return n >= r[0] && n <= r[1]; }); }
function phoneNorm(p) {
  let d = String(p).replace(/\D/g, '');
  if (d.indexOf('36') === 0) d = d.slice(2); else if (d.indexOf('06') === 0) d = d.slice(2);
  return d.length >= 8 && d.length <= 9 ? '+36 ' + d : '';
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const c = cors(env, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers });
    if (request.method !== 'POST') return reply(405, { error: 'method' }, c.headers);
    if (!c.ok) return reply(403, { error: 'origin' }, c.headers);
    if (Number(request.headers.get('Content-Length') || 0) > 8192) return reply(413, { error: 'size' }, c.headers);

    let d;
    try { d = JSON.parse(await request.text()); } catch (e) { return reply(400, { error: 'json' }, c.headers); }
    if (!d || typeof d !== 'object') return reply(400, { error: 'json' }, c.headers);

    const camp = str(d.campaign, 20);
    const name = str(d.contact && d.contact.name, 80);
    const phone = phoneNorm(str(d.contact && d.contact.phone, 30));
    const email = str(d.contact && d.contact.email, 120);
    const answers = d.answers && typeof d.answers === 'object' ? d.answers : {};
    const zip = str(answers.iranyitoszam, 4);
    if (!CAMPS[camp] || name.length < 2 || !phone) return reply(400, { error: 'invalid' }, c.headers);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(400, { error: 'invalid' }, c.headers);
    if (!(d.consents && d.consents.privacy === true)) return reply(400, { error: 'consent' }, c.headers);
    if (!areaOk(zip)) return reply(422, { error: 'area' }, c.headers);
    /* túl gyors kitöltés = valószínűleg bot: sikert mutatunk, de nem küldünk */
    if (Number(d.elapsedMs) < 2500) return reply(200, { ok: true }, c.headers);

    const urgent = answers.helyzet === 'surgos';
    const rows = (Array.isArray(d.summary) ? d.summary.slice(0, 8) : []).map(function (r) { return [str(r && r.q, 120), str(r && r.a, 120)]; });
    rows.push(['Irányítószám', zip]);
    const at = d.attribution && typeof d.attribution === 'object' ? d.attribution : {};
    const src = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].map(function (k) { return str(at[k], 120) ? k + '=' + str(at[k], 120) : ''; }).filter(Boolean).join('  ');
    const marketing = [d.consents.sms ? 'SMS' : '', d.consents.email ? 'e-mail' : ''].filter(Boolean).join(', ') || 'nincs';

    const subject = (urgent ? 'SÜRGŐS · ' : '') + 'Új ajánlatkérés · ' + CAMPS[camp] + ' · ' + name;
    const text = [
      (urgent ? '!!! SÜRGŐS: most nem működik / hiba van !!!\n' : '') + 'Kampány: ' + CAMPS[camp],
      'Név: ' + name, 'Telefon: ' + phone, 'E-mail: ' + (email || '-'), '',
      rows.map(function (r) { return r[0] + ' ' + r[1]; }).join('\n'), '',
      'Marketing-hozzájárulás: ' + marketing, 'Forrás: ' + (src || '-')
    ].join('\n');
    const html = '<div style="font:15px/1.5 Arial,sans-serif;color:#1b1b1b">' +
      (urgent ? '<p style="background:#fde8e4;border:1px solid #c04b2d;padding:10px 12px;font-weight:bold">SÜRGŐS: most nem működik / hiba van. Hívja vissza előre!</p>' : '') +
      '<p><b>' + esc(CAMPS[camp]) + '</b></p>' +
      '<p><b>' + esc(name) + '</b><br><a href="tel:' + esc(phone.replace(/\s/g, '')) + '">' + esc(phone) + '</a><br>' + esc(email || '') + '</p>' +
      '<table cellpadding="4" style="border-collapse:collapse">' + rows.map(function (r) { return '<tr><td style="color:#666">' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td></tr>'; }).join('') + '</table>' +
      '<p style="color:#666;font-size:13px">Marketing-hozzájárulás: ' + esc(marketing) + '<br>Forrás: ' + esc(src || '-') + '</p></div>';

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.FROM_EMAIL, to: String(env.TO_EMAIL).split(',').map(function (s) { return s.trim(); }), subject: subject, text: text, html: html, reply_to: email || undefined })
    });
    if (!res.ok) return reply(502, { error: 'mail' }, c.headers);
    return reply(200, { ok: true }, c.headers);
  }
};
