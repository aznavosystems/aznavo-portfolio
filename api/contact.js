const nodemailer = require('nodemailer');
const { Redis } = require('@upstash/redis');
const { Ratelimit } = require('@upstash/ratelimit');

const MAX_BODY = 12_000;
const INQUIRIES = new Set([
  'Request a demonstration', 'Get information', 'Request a quote', 'Propose a partnership', 'Technical support', 'Other request',
  'Demander une démonstration', 'Obtenir des informations', 'Demander un devis', 'Proposer un partenariat', 'Assistance technique', 'Autre demande'
]);
const SECTORS = new Set([
  '', 'Enterprise', 'Professional services', 'Healthcare', 'Legal', 'Accounting', 'Education', 'Logistics', 'Hospitality', 'Other',
  'Entreprise', 'Services professionnels', 'Santé', 'Juridique', 'Comptabilité', 'Formation', 'Logistique', 'Hôtellerie', 'Autre'
]);
const PRODUCTS = new Set(['', 'SecureCloud', 'AZNAVO One AI', 'CyberTwin', 'ERP & CRM', 'Legal management', 'Accounting', 'Medical practice', 'Dental Suite', 'Vehicle Rental', 'FormaPilot', 'Pharmacy', 'Real Estate', 'Logistics Platform', 'AI Hotel', 'NewMedica', 'NewMedica Suite', 'OCR / document processing', 'Other solution', 'Autre solution']);
const CONTACT_RECIPIENT = 'aznavosystems@gmail.com';
const localContactAttempts = new Map();
const clean = (value, max) => typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, max) : '';
const escapeHtml = value => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (res, status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
const localDevelopment = () => process.env.AZNAVO_LOCAL_CONTACT_DEV === '1' && process.env.NODE_ENV !== 'production' && process.env.VERCEL !== '1';
const localRateLimit = (ip, now = Date.now()) => {
  const windowMs = 60 * 60 * 1000;
  const attempts = (localContactAttempts.get(ip) || []).filter(timestamp => now - timestamp < windowMs);
  const success = attempts.length < 5;
  if (success) attempts.push(now);
  localContactAttempts.set(ip, attempts);
  if (localContactAttempts.size > 1000) for (const [key, values] of localContactAttempts) if (!values.some(timestamp => now - timestamp < windowMs)) localContactAttempts.delete(key);
  return { success, limit: 5, remaining: Math.max(0, 5 - attempts.length), reset: (attempts[0] || now) + windowMs };
};

module.exports = async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'method_not_allowed' }); }
  const length = Number(req.headers['content-length'] || 0);
  if (length > MAX_BODY) return json(res, 413, { error: 'payload_too_large' });
  const host = req.headers.host;
  const origin = req.headers.origin;
  if (origin && host) {
    try { if (new URL(origin).host !== host) return json(res, 403, { error: 'origin_not_allowed' }); }
    catch { return json(res, 403, { error: 'origin_not_allowed' }); }
  }
  const type = String(req.headers['content-type'] || '').toLowerCase();
  if (!type.includes('application/json')) return json(res, 415, { error: 'json_required' });

  try {
    let body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (Buffer.byteLength(raw) > MAX_BODY) return json(res, 413, { error: 'payload_too_large' });
      }
      body = JSON.parse(raw || '{}');
    }
    if (Buffer.byteLength(JSON.stringify(body)) > MAX_BODY) return json(res, 413, { error: 'payload_too_large' });
    if (clean(body.website, 200)) return json(res, 200, { ok: true }); // Honeypot: do not disclose bot detection.

    const data = {
      name: clean(body.name, 120), role: clean(body.role, 120), company: clean(body.company, 160),
      email: clean(body.email, 254).toLowerCase(), phone: clean(body.phone, 40), country: clean(body.country, 100),
      sector: clean(body.sector, 80), inquiry: clean(body.inquiry, 80), product: clean(body.product, 120), message: clean(body.message, 5000),
      lang: body.lang === 'fr' ? 'fr' : 'en'
    };
    const emailOk = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i.test(data.email);
    if (!data.name || !emailOk || !data.message || data.message.length < 10 || !INQUIRIES.has(data.inquiry) || !SECTORS.has(data.sector) || !PRODUCTS.has(data.product))
      return json(res, 400, { error: 'invalid_fields' });
    if (body.consent !== true && body.consent !== 'on' && body.consent !== 'true') return json(res, 400, { error: 'consent_required' });

    const smtpEnv = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];
    const hasSmtp = smtpEnv.every(key => process.env[key]);
    // In local development, Gmail SMTP can run without Upstash. Production must
    // have the shared Redis rate limiter configured before accepting submissions.
    const useLocalSmtp = localDevelopment() && hasSmtp;
    const requiredEnv = ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'];
    const missing = [...(!useLocalSmtp ? requiredEnv.filter(key => !process.env[key]) : []), ...(!hasSmtp ? smtpEnv : [])];
    if (missing.length) {
      console.error('Contact service not configured:', missing.join(', '));
      return json(res, 503, { error: 'service_not_configured' });
    }

    const ip = clean(req.headers['x-real-ip'] || req.headers['x-forwarded-for']?.split(',')[0] || 'unknown', 80);
    let limit;
    if (useLocalSmtp && requiredEnv.some(key => !process.env[key])) {
      limit = localRateLimit(ip);
    } else {
      const redis = Redis.fromEnv();
      const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, '1 h'), prefix: 'aznavo:contact', analytics: false });
      limit = await limiter.limit(ip);
    }
    res.setHeader('X-RateLimit-Limit', String(limit.limit));
    res.setHeader('X-RateLimit-Remaining', String(limit.remaining));
    if (!limit.success) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((limit.reset - Date.now()) / 1000))));
      return json(res, 429, { error: 'rate_limited' });
    }

    const submittedAt = new Date().toISOString();
    const subject = `[AZNAVO website] ${data.inquiry}${data.company ? ` — ${data.company}` : ''}`;
    const text = [
      `Received at (UTC): ${submittedAt}`,
      `Inquiry: ${data.inquiry}`, `Name: ${data.name}`, `Role: ${data.role || '—'}`, `Company: ${data.company}`,
      `Business email: ${data.email}`, `Phone: ${data.phone || '—'}`, `Country: ${data.country || '—'}`,
      `Industry: ${data.sector || '—'}`, `Product or solution: ${data.product || '—'}`, `Language: ${data.lang}`, '', 'Message:', data.message
    ].join('\n');
    const rows = [['Received at (UTC)',submittedAt],['Inquiry',data.inquiry],['Name',data.name],['Role',data.role],['Company',data.company],['Business email',data.email],['Phone',data.phone],['Country',data.country],['Industry',data.sector],['Product or solution',data.product],['Language',data.lang]];
    const html = `<h2>AZNAVO Systems — website inquiry</h2><table>${rows.map(([k,v])=>`<tr><th align="left" style="padding:6px 16px 6px 0">${escapeHtml(k)}</th><td style="padding:6px">${escapeHtml(v||'—')}</td></tr>`).join('')}</table><h3>Message</h3><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;
    const port = Number(process.env.SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return json(res, 503, { error: 'service_not_configured' });
    const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
    await transporter.sendMail({ from: process.env.SMTP_FROM, to: CONTACT_RECIPIENT, replyTo: { name: data.name, address: data.email }, subject, text, html });
    return json(res, 200, { ok: true });
  } catch (error) {
    console.error('Contact submission failed:', error?.code || error?.name || 'unknown_error');
    if (error instanceof SyntaxError) return json(res, 400, { error: 'invalid_json' });
    return json(res, 502, { error: 'delivery_failed' });
  }
};

