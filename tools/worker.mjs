// The service worker's source. The app always comes from the phone, never from the network.
// Each version lives in its own cache. A small "current" note says which version is in use, and only
// the Update button moves it: a downloaded version waits, even if the app is closed and opened again.
export const workerSource = (build, files) => `// J-CLOCK. Copyright (c) 2026 Jens Madsen. Made by tools/build.mjs, do not edit.
const PREFIX = 'j-clock-app-';
const BUILD = ${JSON.stringify(build)};
const FILES = ${JSON.stringify(files)};
const url = (file) => new URL(file, self.registration.scope).href;
const NOTE = url('./current-version');

async function current() {
  const hit = await (await caches.open(PREFIX + 'current')).match(NOTE);
  return hit ? hit.text() : null;
}
async function use(build) {
  await (await caches.open(PREFIX + 'current')).put(NOTE, new Response(build));
}
async function sha(buffer) {
  const d = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
// All files or nothing: a half download never replaces a working clock.
async function download() {
  const cache = await caches.open(PREFIX + BUILD);
  try {
    await Promise.all(FILES.map(async ([file, hash]) => {
      const res = await fetch(new Request(url(file), { cache: 'reload' }));
      if (!res.ok || res.redirected) throw new Error(file + ' ' + res.status);
      const copy = res.clone();
      if ((await sha(await res.arrayBuffer())) !== hash) throw new Error(file + ' is not this version');
      if (file === 'index.html') await cache.put(url('./'), copy.clone());
      await cache.put(url(file), copy);
    }));
  } catch (error) {
    await caches.delete(PREFIX + BUILD);
    throw error;
  }
  if (!(await current())) await use(BUILD);
}
async function clean() {
  const keep = [PREFIX + 'current', PREFIX + BUILD, PREFIX + (await current())];
  // Only our own caches: other apps share this address.
  await Promise.all((await caches.keys()).filter((k) => k.startsWith(PREFIX) && !keep.includes(k)).map((k) => caches.delete(k)));
}

self.addEventListener('install', (e) => e.waitUntil(download()));
self.addEventListener('activate', (e) => e.waitUntil(clean().then(() => self.clients.claim())));
self.addEventListener('message', (e) => {
  if (e.data === 'version') e.source.postMessage({ type: 'version', build: BUILD });
  if (e.data === 'apply') {
    e.waitUntil(use(BUILD).then(clean).then(() => self.skipWaiting()).then(() => e.source.postMessage({ type: 'applied' })));
  }
});

async function answer(request) {
  for (const build of [await current(), BUILD]) {
    if (!build || !(await caches.has(PREFIX + build))) continue;
    const cache = await caches.open(PREFIX + build);
    const hit = (await cache.match(request, { ignoreSearch: true })) || (request.mode === 'navigate' && (await cache.match(url('./'))));
    if (hit) return hit;
  }
  return fetch(request).catch(() => Response.error());
}
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e.request));
});
`;
