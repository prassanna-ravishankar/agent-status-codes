// HTTP checks against a running copy of the site: node scripts/smoke.mjs <origin> [--www]
import assert from 'node:assert/strict';

const origin = process.argv[2] ?? 'http://127.0.0.1:8787';
const get = (url) => fetch(new URL(url, origin), { redirect: 'manual', signal: AbortSignal.timeout(15000) });

const expected = {
  '/': [200, 'no-cache'],
  '/index.html': [200, 'no-cache'],
  '/spec/registry/': [200, 'no-cache'],
  '/spec/registry/index.html': [200, 'no-cache'],
  '/spec/registry': [301, 'no-cache', '/spec/registry/'],
  '/sitemap-index.xml': [200, 'no-cache'],
  '/og-card.png': [200, 'max-age=14400'],
  '/pagefind/pagefind.js': [200, 'max-age=14400'],
  '/health': [200, 'no-store'],
  '/does-not-exist': [404, 'no-cache'],
  '/404.html': [404, 'no-cache']
};
for (const [path, [status, cache, location]] of Object.entries(expected)) {
  const response = await get(path);
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get('cache-control'), cache, path);
  if (location) assert.equal(new URL(response.headers.get('location'), origin).pathname, location, path);
  assert.equal(response.headers.get('via'), null, `${path} is still served by GKE`);
  assert.equal(response.headers.get('x-frame-options'), 'DENY', path);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/, path);
  console.log('OK', status, path);
}
// Pagefind compiles WebAssembly in this worker, which follows the policy on its own response.
assert.match(
  (await get('/pagefind/pagefind-worker.js')).headers.get('content-security-policy'),
  /script-src [^;]*'wasm-unsafe-eval'/,
  'search policy'
);
if (process.argv.includes('--www')) {
  const url = new URL('/spec/?source=smoke', origin);
  url.hostname = `www.${url.hostname}`;
  const response = await get(url);
  assert.equal(response.status, 301, 'www redirects');
  assert.equal(response.headers.get('location'), new URL('/spec/?source=smoke', origin).href);
  console.log('OK 301 www');
}
