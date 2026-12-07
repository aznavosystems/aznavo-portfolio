const assert = require('node:assert/strict');
const Module = require('node:module');

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@upstash/redis') return { Redis: { fromEnv: () => ({}) } };
  if (request === '@upstash/ratelimit') return { Ratelimit: class {
    static slidingWindow() { return {}; }
    constructor() {}
    async limit() { return { success: true, limit: 5, remaining: 4, reset: Date.now() + 3600000 }; }
  } };
  return originalLoad.call(this, request, parent, isMain);
};

process.env.RESEND_API_KEY = 'mock-only-not-a-real-secret';
process.env.RESEND_FROM = 'AZNAVO Test <sender@example.test>';
process.env.UPSTASH_REDIS_REST_URL = 'https://mock.example.test';
process.env.UPSTASH_REDIS_REST_TOKEN = 'mock-only';
const contact = require('../api/contact');
Module._load = originalLoad;

const payload = {
  name: 'Test Client', email: 'client@example.test', phone: '+21626956122', company: 'Test Company',
  inquiry: 'Request a demonstration', product: 'SecureCloud', message: 'This is a complete mock contact message.', consent: true, lang: 'en'
};
function responseMock() {
  return { statusCode: 0, headers: {}, body: '', setHeader(key, value) { this.headers[key] = value; }, end(value) { this.body = value; } };
}

(async () => {
  let providerRequest;
  global.fetch = async (url, options) => {
    providerRequest = { url, options, body: JSON.parse(options.body) };
    return { ok: true, status: 200, async json() { return { id: 'mock-accepted-id' }; } };
  };
  const req = { method: 'POST', headers: { 'content-type': 'application/json', 'content-length': '400' }, body: payload };
  const accepted = responseMock();
  await contact(req, accepted);
  assert.equal(accepted.statusCode, 200, 'an accepted provider response should return success');
  assert.equal(providerRequest.url, 'https://api.resend.com/emails');
  assert.equal(providerRequest.options.headers.Authorization, 'Bearer mock-only-not-a-real-secret');
  assert.deepEqual(providerRequest.body.to, ['aznavosystems@gmail.com']);
  assert.equal(providerRequest.body.reply_to, payload.email);
  for (const field of [payload.name, payload.email, payload.phone, payload.company, payload.inquiry, payload.product, payload.message, 'Received at (UTC):']) {
    assert.ok(providerRequest.body.text.includes(field), `email body must include ${field}`);
  }

  global.fetch = async () => ({ ok: false, status: 500, async json() { return { name: 'mock_provider_error' }; } });
  const rejected = responseMock();
  await contact(req, rejected);
  assert.equal(rejected.statusCode, 502, 'a rejected provider response must not be reported as success');
  assert.equal(JSON.parse(rejected.body).error, 'delivery_failed');
  console.log('Contact Resend mock: accepted message fields, Reply-To and rejection handling passed (no external email sent).');
})().catch(error => { console.error(error); process.exitCode = 1; });
