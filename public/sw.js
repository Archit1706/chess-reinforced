/**
 * Lets the site open without a connection.
 *
 * Pages: network first, then the copy kept here. Build files (their names change
 * with their contents): kept copy first. The engine: network first, as its name
 * doesn't change. API responses are never kept: they belong to one player.
 *
 * Registered as /sw.js?v=<build>, so each deployment refreshes the basic pages.
 */
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const PAGES = 'chess-pages';
const ASSETS = 'chess-assets';
const VERSION_HEADER = 'x-kept-from';

const BUNDLE = '/offline/bundle.json';
const BASIC_PAGES = ['/offline', '/', '/lessons', '/play', '/two-player', '/puzzles', '/openings', '/openings/practice', '/openings/timed', '/openings/mine', '/endgames', '/analysis', '/coordinates'];
const ENGINE = [
  '/engine/stockfish-18-lite-single.js',
  '/engine/stockfish-18-lite-single.wasm',
];
/** With a kept copy to fall back on, don't wait longer than this on a weak signal. */
const PATIENCE_MS = 4000;

const isPageHtml = (res) =>
  res.ok && !res.redirected && (res.headers.get('content-type') || '').includes('text/html');

/** Build files a page needs. They appear as URLs and, for later, as bare paths. */
function buildFilesIn(html) {
  const found = html.match(/static\/(?:chunks|css|media)\/[\w\-./%[\]()@~]+?\.(?:js|css|woff2)/g) || [];
  return [...new Set(found.map(buildFileUrl))];
}

/** One spelling per file: "[module]" and "%5Bmodule%5D" are the same. */
function buildFileUrl(path) {
  const clean = path.slice(path.indexOf('static/')).split('/');
  return '/_next/' + clean.map((part) => encodeURIComponent(decodeURIComponent(part))).join('/');
}

const downloads = new Map();

/** Keep a file that never changes. Shares a download already under way. */
function keepFile(url) {
  if (!downloads.has(url)) {
    const job = (async () => {
      const cache = await caches.open(ASSETS);
      if (await cache.match(url)) return;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      await cache.put(url, res);
    })().finally(() => downloads.delete(url));
    downloads.set(url, job);
  }
  return downloads.get(url);
}

/** Keep a page, but only once everything it needs is kept too. */
async function keepPage(path, res) {
  const html = await res.text();
  await Promise.all(buildFilesIn(html).map(keepFile));
  const headers = new Headers(res.headers);
  for (const name of ['content-encoding', 'content-length', 'set-cookie']) headers.delete(name);
  headers.set(VERSION_HEADER, VERSION);
  await (await caches.open(PAGES)).put(path, new Response(html, { headers }));
}

async function fetchPage(path) {
  const kept = await (await caches.open(PAGES)).match(path);
  if (kept && kept.headers.get(VERSION_HEADER) === VERSION) return;
  const res = await fetch(path, { headers: { accept: 'text/html' } });
  if (!isPageHtml(res)) throw new Error(`${path}: ${res.status}`);
  await keepPage(path, res);
}

/** Store a file whose name doesn't change, unless this copy is already here. */
async function keepLatest(url, res) {
  const cache = await caches.open(ASSETS);
  const kept = await cache.match(url);
  const tag = res.headers.get('etag');
  if (!kept || !tag || kept.headers.get('etag') !== tag) await cache.put(url, res);
}

async function keepEngine() {
  const cache = await caches.open(ASSETS);
  for (const url of ENGINE) {
    if (await cache.match(url)) continue;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    await cache.put(url, res);
  }
}

/** Delete build files left over from earlier deployments. */
async function tidy() {
  const pages = await caches.open(PAGES);
  const needed = new Set([BUNDLE, ...ENGINE]);
  for (const request of await pages.keys()) {
    const page = await pages.match(request);
    for (const url of buildFilesIn(await page.text())) needed.add(url);
  }
  const assets = await caches.open(ASSETS);
  for (const request of await assets.keys()) {
    const { pathname } = new URL(request.url);
    if (!needed.has(pathname)) await assets.delete(request);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await keepLatest(BUNDLE, await fetch(BUNDLE, { cache: 'no-cache' }));
      for (const path of BASIC_PAGES) await fetchPage(path);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Lets page requests start before this worker has woken up.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
      await tidy();
    })()
  );
});

/** Network, or the kept copy when that fails or is slow. Undefined if neither. */
async function networkFirst(network, findKept) {
  const kept = await findKept();
  if (!kept) return network.catch(() => undefined);
  const slow = new Promise((resolve) => setTimeout(() => resolve(kept), PATIENCE_MS));
  return Promise.race([network.catch(() => kept), slow]);
}

async function openPage(event, path) {
  const pages = await caches.open(PAGES);
  const network = (async () => (await event.preloadResponse) || fetch(event.request))();
  event.waitUntil(
    network
      .then((res) => {
        // A page the site links to but doesn't have to keep: one player's game.
        if (isPageHtml(res) && !path.startsWith('/games/')) return keepPage(path, res.clone());
      })
      .catch(() => {})
  );
  const res = await networkFirst(network, () => pages.match(path));
  return res || (await pages.match('/offline')) || Response.error();
}

async function openBuildFile(event, pathname) {
  const url = buildFileUrl(pathname);
  const cache = await caches.open(ASSETS);
  const kept = await cache.match(url);
  if (kept) return kept;
  const res = await fetch(event.request);
  if (res.ok) event.waitUntil(cache.put(url, res.clone()).catch(() => {}));
  return res;
}

async function openLatest(event, pathname) {
  const cache = await caches.open(ASSETS);
  const network = fetch(event.request);
  event.waitUntil(
    network.then((res) => (res.ok ? keepLatest(pathname, res.clone()) : undefined)).catch(() => {})
  );
  return (await networkFirst(network, () => cache.match(pathname))) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // Files opened in a tab (/llms.txt, /guides/x.md) and the API are not pages.
    if (!pathname.startsWith('/api/') && !/\.\w+$/.test(pathname)) {
      event.respondWith(openPage(event, pathname));
    }
  } else if (/^\/_next\/static\/(chunks|css|media)\//.test(pathname)) {
    event.respondWith(openBuildFile(event, pathname));
  } else if (pathname === BUNDLE || ENGINE.includes(pathname)) {
    event.respondWith(openLatest(event, pathname));
  }
});

/** From lib/offline/client.ts: keep one page (or the engine) and answer when done. */
self.addEventListener('message', (event) => {
  const { type, path } = event.data || {};
  const job = type === 'keep-page' ? fetchPage(path) : type === 'keep-engine' ? keepEngine() : null;
  if (!job) return;
  event.waitUntil(
    job.then(
      () => event.ports[0]?.postMessage(true),
      () => event.ports[0]?.postMessage(false)
    )
  );
});
