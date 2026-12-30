// Headless Chrome, about 20 seconds. Set CHROME to the path of yours if it is somewhere else.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { build } from '../tools/build.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const dir = mkdtempSync(join(tmpdir(), 'j-clock-'));
let server, base, browser, online = true;

before(async () => {
  build(dir, '1.0.0');
  server = createServer((q, s) => {
    if (!online) return q.socket.destroy();
    let p = new URL(q.url, 'http://x').pathname;
    if (p.endsWith('/')) p += 'index.html';
    try {
      const body = readFileSync(join(dir, p));
      s.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body);
    } catch { s.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, r));
  base = `http://localhost:${server.address().port}/app/`;
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
});
after(async () => { await browser.close(); server.closeAllConnections(); server.close(); });

const version = (p) => p.evaluate('VERSION');
const shown = (p) => p.locator('#bar .update').isVisible();

test('offline, and updates only on the button', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const errors = [];
  ctx.on('weberror', (e) => errors.push(String(e.error())));
  let p = await ctx.newPage();
  await p.goto(base);
  await p.waitForFunction('navigator.serviceWorker.controller && document.getElementById("ver").textContent.includes("ready offline")');
  assert.equal(await shown(p), false, 'no update button on a first visit');

  online = false; // no internet at all
  await p.reload();
  assert.equal(await version(p), '1.0.0');
  await p.close();
  p = await ctx.newPage();
  await p.goto(base + '?again');
  assert.equal(await version(p), '1.0.0', 'opens cold without internet');
  await p.waitForTimeout(600);
  assert.equal(await shown(p), false);

  online = true;
  build(dir, '1.1.0');
  await p.evaluate('check()');
  await p.locator('#bar .update').waitFor({ state: 'visible' });
  assert.equal(await version(p), '1.0.0', 'nothing changes by itself');
  await p.reload();
  assert.equal(await version(p), '1.0.0', 'nor on a reload');
  await p.goto('about:blank');
  await p.close(); // every window closed: the browser would normally switch now
  await new Promise((r) => setTimeout(r, 800));
  p = await ctx.newPage();
  await p.goto(base);
  assert.equal(await version(p), '1.0.0', 'nor after closing the app');
  await p.locator('#bar .update').waitFor({ state: 'visible' });

  build(dir, '1.2.0'); // a second update arrives before the first was taken
  await p.evaluate('check()');
  await p.waitForFunction('reg.waiting || (reg.active && fresh !== null)');
  await p.waitForTimeout(800);
  await p.evaluate("set('bright',77)");
  online = false; // the new version is already on the phone
  await p.evaluate('wake()');
  await p.locator('#bar .update').click();
  await p.waitForFunction("typeof VERSION !== 'undefined' && VERSION !== '1.0.0'");
  assert.equal(await version(p), '1.2.0');
  assert.equal(await p.evaluate('S.bright'), 77, 'settings survive');
  await p.waitForTimeout(600);
  assert.equal(await shown(p), false, 'button gone again');
  await p.reload();
  assert.equal(await version(p), '1.2.0');
  assert.deepEqual((await p.evaluate('caches.keys()')).length, 2, 'old versions are removed');
  assert.deepEqual(errors, []);
  online = true;
  await ctx.close();
});

test('the minute flash comes with the change, within a frame or two', async () => {
  const p = await browser.newPage();
  await p.addInitScript(() => {
    const real = Date.now.bind(Date), shift = Math.ceil(real() / 60000) * 60000 - 2500 - real();
    Date.now = () => real() + shift;
    window.flashes = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...a) { flashes.push(Date.now() % 60000); return animate.apply(this, a); };
  });
  await p.goto(base);
  await p.waitForTimeout(3500);
  const f = await p.evaluate('flashes');
  assert.equal(f.length, 1);
  const off = f[0] > 30000 ? f[0] - 60000 : f[0];
  assert.ok(off >= -40 && off <= 40, `drawn ${off} ms from the minute`);
  await p.close();
});

test('digits stay inside the screen and centred, in every font and layout', async () => {
  const p = await browser.newPage();
  await p.goto(base);
  for (const [width, height] of [[390, 844], [844, 390], [820, 1180], [1920, 1080]]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(60);
    const off = await p.evaluate(() => {
      let worst = 0;
      for (const f of FONTS) for (const fit of ['fit', 'fill']) for (const land of ['line', 'rows']) for (const turn of ['auto', 'side']) for (const scale of [25, 100]) {
        Object.assign(S, { font: f.id, fit, land, turn, scale, shift: false });
        layout();
        let a = 1e9, b = 1e9, c = 0, d = 0;
        for (const q of cells) for (const k of f.d) {
          q.setAttribute('d', k);
          const r = q.getBoundingClientRect();
          a = Math.min(a, r.left); b = Math.min(b, r.top); c = Math.max(c, r.right); d = Math.max(d, r.bottom);
        }
        if (a < 0 || b < 0 || c > innerWidth || d > innerHeight) return 999;
        worst = Math.max(worst, Math.abs((a + c) / 2 - innerWidth / 2), Math.abs((b + d) / 2 - innerHeight / 2));
      }
      return worst;
    });
    assert.ok(off < 0.5, `${width}x${height}: ${off}px off`);
  }
  await p.close();
});

test('time zone: automatic from the phone, or picked from the list', async () => {
  const ctx = await browser.newContext({ timezoneId: 'Europe/Helsinki', viewport: { width: 360, height: 740 } });
  const p = await ctx.newPage();
  await p.goto(base);
  const at = Date.UTC(2026, 0, 1, 20, 5, 9) / 1000, july = Date.UTC(2026, 6, 1, 12, 0, 0) / 1000;
  const time = (sec) => p.evaluate((s) => clockTime(s).join(':'), sec);
  assert.equal(await time(at), '22:5:9');
  await p.evaluate('openS(false)');
  assert.match(await p.textContent('#zoneS'), /^From this device: Helsinki, UTC\+[23]$/);
  await p.selectOption('#zone', 'Asia/Tokyo');
  assert.equal(await time(at), '5:5:9');
  assert.equal(await p.textContent('#zoneS'), 'Tokyo, UTC+9');
  await p.selectOption('#zone', 'Asia/Kolkata'); // half hours
  assert.equal(await time(at), '1:35:9');
  await p.selectOption('#zone', 'Europe/London'); // summer time
  assert.equal(await time(july), '13:0:0');
  await p.selectOption('#zone', 'UTC');
  assert.equal(await time(Date.UTC(2026, 0, 1) / 1000), '0:0:0', 'midnight is 00');
  await p.selectOption('#zone', 'Asia/Tokyo');
  await p.reload();
  assert.equal(await time(at), '5:5:9', 'remembered');
  await p.evaluate('openS(false)');
  assert.ok((await p.locator('#zone option').count()) > 300);
  await p.evaluate("set('zone','Mars/Base')");
  assert.equal(await time(at), '22:5:9', 'unknown zone falls back to the phone');
  await p.selectOption('#zone', 'auto');
  assert.equal(await time(at), '22:5:9');
  await ctx.close();
});
