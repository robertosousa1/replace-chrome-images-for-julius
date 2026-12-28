// Uploads a ZIP to the Chrome Web Store (API v2) and submits it for review.
// Usage: node scripts/publish.mjs <file.zip>
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const API = 'https://chromewebstore.googleapis.com';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/chromewebstore';
const POLL_INTERVAL_MS = 5000;
const POLL_ATTEMPTS = 60;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

async function request(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${new URL(url).pathname} returned HTTP ${response.status}: ${text}`);
  }
  return JSON.parse(text);
}

async function getAccessToken({ client_email, private_key }) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = [
    encode({ alg: 'RS256', typ: 'JWT' }),
    encode({ iss: client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }),
  ].join('.');
  const signature = createSign('RSA-SHA256').update(unsigned).sign(private_key, 'base64url');

  const { access_token } = await request(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  return access_token;
}

const [zipPath] = process.argv.slice(2);
if (!zipPath) throw new Error('Usage: node scripts/publish.mjs <file.zip>');

const zip = readFileSync(zipPath);
const item = `publishers/${requireEnv('CWS_PUBLISHER_ID')}/items/${requireEnv('CWS_ITEM_ID')}`;
const token = await getAccessToken(JSON.parse(requireEnv('CWS_SERVICE_ACCOUNT_KEY')));
const headers = { Authorization: `Bearer ${token}` };

const upload = await request(`${API}/upload/v2/${item}:upload`, {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/zip' },
  body: zip,
});

let state = upload.uploadState;
for (let attempt = 0; state === 'IN_PROGRESS' && attempt < POLL_ATTEMPTS; attempt++) {
  await sleep(POLL_INTERVAL_MS);
  ({ lastAsyncUploadState: state } = await request(`${API}/v2/${item}:fetchStatus`, { headers }));
}
if (state !== 'SUCCEEDED') {
  throw new Error(`Upload did not succeed (state: ${state}): ${JSON.stringify(upload)}`);
}
console.log('Upload succeeded.');

const published = await request(`${API}/v2/${item}:publish`, {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/json' },
  body: JSON.stringify({ publishType: 'DEFAULT_PUBLISH' }),
});
for (const { reason, description } of published.warningInfo?.warnings ?? []) {
  console.warn(`Warning: ${reason}: ${description}`);
}
console.log(`Submitted. State: ${published.state}`);
