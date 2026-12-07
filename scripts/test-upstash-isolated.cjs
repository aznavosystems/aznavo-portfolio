const { randomUUID } = require('node:crypto');
const { Redis } = require('@upstash/redis');
const { Ratelimit } = require('@upstash/ratelimit');

const required = ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Isolated Upstash check unavailable: missing ${missing.join(', ')}. No request was sent.`);
  process.exit(2);
}

function withTimeout(promise, ms = 10000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Upstash request timed out')), ms); }),
  ]).finally(() => clearTimeout(timer));
}

async function main() {
  const redis = Redis.fromEnv();
  const namespace = `aznavo:phase18:isolated:${randomUUID()}`;
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1 m'),
    prefix: namespace,
    analytics: false,
  });
  const id = 'single-run';
  try {
    const results = [];
    for (let i = 0; i < 4; i += 1) results.push(await withTimeout(limiter.limit(id)));
    const passed = results.slice(0, 3).every((result) => result.success)
      && results[3].success === false;
    console.log(JSON.stringify({
      isolated: true,
      smtpUsed: false,
      namespace: 'random per run; separate from production contact quota',
      attempts: results.length,
      accepted: results.filter((result) => result.success).length,
      rateLimited: results.filter((result) => !result.success).length,
      observations: results.map((result) => ({ success: result.success, remaining: result.remaining, limit: result.limit })),
      result: passed ? 'PASS' : 'FAIL',
    }));
    if (!passed) process.exitCode = 1;
  } finally {
    await withTimeout(limiter.resetUsedTokens(id)).catch(() => {});
  }
}

main().catch((error) => {
  console.error(JSON.stringify({
    error: 'Isolated Upstash check failed',
    name: error?.name || 'unknown',
    code: error?.code || undefined,
    httpStatus: Number(error?.status || error?.statusCode) || undefined,
    timedOut: error?.message === 'Upstash request timed out',
    smtpUsed: false,
  }));
  process.exitCode = 1;
});
