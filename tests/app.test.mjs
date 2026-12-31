// Headless Chrome, about 20 seconds. Set CHROME to the path of yours if it is somewhere else.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { build } from '../tools/build.mjs';
import { measure } from '../tools/levels.mjs';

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
const shown = (p) => p.locator('#update').isVisible();

test('offline, and updates only on the button', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const errors = [];
  ctx.on('weberror', (e) => errors.push(String(e.error())));
  let p = await ctx.newPage();
  await p.goto(base);
  await p.waitForFunction('navigator.serviceWorker.controller && ready');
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
  await p.locator('#update').waitFor({ state: 'visible' });
  assert.equal(await version(p), '1.0.0', 'nothing changes by itself');
  await p.reload();
  assert.equal(await version(p), '1.0.0', 'nor on a reload');
  await p.goto('about:blank');
  await p.close(); // every window closed: the browser would normally switch now
  await new Promise((r) => setTimeout(r, 800));
  p = await ctx.newPage();
  await p.goto(base);
  assert.equal(await version(p), '1.0.0', 'nor after closing the app');
  await p.locator('#update').waitFor({ state: 'visible' });

  build(dir, '1.2.0'); // a second update arrives before the first was taken
  await p.evaluate('check()');
  await p.waitForFunction('reg.waiting || (reg.active && fresh !== null)');
  await p.waitForTimeout(800);
  await p.evaluate('S.bright=77;save()');
  online = false; // the new version is already on the phone
  await p.evaluate('wake()');
  await p.locator('#update').click();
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

const open = async (opt = {}) => {
  const ctx = await browser.newContext({ timezoneId: 'Europe/Helsinki', viewport: { width: 360, height: 740 }, ...opt });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  if (opt.at) await p.clock.install({ time: new Date(opt.at) });
  await p.goto(base);
  return p;
};
const sec = (iso) => Date.parse(iso) / 1000;

test('time zone: automatic from the phone, or picked from the list', async () => {
  const p = await open();
  const time = (iso) => p.evaluate((s) => clockTime(s).join(':'), sec(iso));
  const pick = async (z) => { await p.evaluate('openSettings();tab="time";render()'); await p.click('[data-do=zones]'); await p.click(`#zl [data-z="${z}"]`); };
  const at = '2026-01-01T20:05:09Z';
  assert.equal(await time(at), '22:5:9');
  await pick('Asia/Tokyo');
  assert.equal(await time(at), '5:5:9');
  assert.match(await p.textContent('[data-do=zones]'), /Tokyo UTC\+9/);
  await p.reload();
  assert.equal(await time(at), '5:5:9', 'remembered');
  await pick('Europe/London');
  assert.equal(await time('2026-07-01T12:00:00Z'), '13:0:0', 'summer time');
  await pick('UTC');
  assert.equal(await time('2026-01-01T00:00:00Z'), '0:0:0', 'midnight is 00');
  assert.ok(await p.evaluate('zones().length') > 300);
  await p.evaluate("S.zone='Mars/Base'");
  assert.equal(await time(at), '22:5:9', 'an unknown zone falls back to the phone');
  assert.deepEqual(p.errors, []);
});

test('alerts: every moment has flash, sound and vibration, and the biggest one wins', async () => {
  const p = await open({ timezoneId: 'UTC' });
  const at = (t) => p.evaluate((s) => { const a = alertsAt(s); return a.f + a.s + a.v; }, sec(`2026-05-05T${t}Z`));
  assert.equal(await at('10:07:00'), '1offoff');
  assert.equal(await at('10:07:30'), 'offoffoff');
  assert.equal(await at('11:00:00'), '3offoff');
  await p.evaluate("S.al.s={f:'1',s:'tick',v:'off'};S.al.q.s='bell';S.al.h.v='long';S.own=['18:30'];S.al.own.s='gong'");
  assert.equal(await at('10:07:30'), '1tickoff');
  assert.equal(await at('10:15:00'), '1belloff');
  assert.equal(await at('11:00:00'), '3belllong', 'what the hour leaves open comes from the 15 minutes');
  assert.equal(await at('18:30:00'), '3gongoff');
  await p.evaluate("S.night=true");
  assert.equal(await at('23:00:00'), 'offoffoff', 'quiet at night');
  assert.equal(await at('07:00:00'), '3belllong');
  await p.evaluate("S.night=false;S.al.m.s='pips'");
  assert.equal(await p.evaluate((s) => [55, 54].map((x) => soundAt(s + x)).join(), sec('2026-05-05T10:07:00Z')), 'pip,tick');
});

test('sounds start sharp, are on the second and equally loud', async () => {
  const p = await open();
  await p.mouse.click(5, 5);
  await p.evaluate("audio()");
  const m = await measure(p);
  for (const [name, v] of Object.entries(m)) {
    assert.ok(v.top <= 5, `${name} is loudest after ${v.top} ms`);
    assert.ok(v.peak <= 1 && v.loud > 0.18, `${name} loudness ${v.loud}`);
  }
  await p.evaluate("S.al.s.s='knock';window.hits=[];const real=play;SOUND.knock=(t)=>{const o=ac.getOutputTimestamp();hits.push((performance.timeOrigin+o.performanceTime+(t-o.contextTime)*1000)%1000)}");
  await p.waitForTimeout(3200);
  const hits = (await p.evaluate('hits')).map((x) => (x > 500 ? x - 1000 : x));
  assert.ok(hits.length >= 2, 'plays every second');
  for (const x of hits) assert.ok(Math.abs(x) < 12, `sound is ${x.toFixed(1)} ms off`);
});

test('New Year: counts down, shows the year, goes back to the clock', async () => {
  const p = await open({ timezoneId: 'UTC', at: '2026-12-31T23:58:58Z' });
  const rows = () => p.evaluate('party ? party.rows.join(" ") : "clock"');
  assert.equal(await p.locator('#party').isVisible(), true);
  await p.evaluate("startParty('button')");
  await p.clock.runFor(1100);
  assert.match(await rows(), /^00 01 0[01]$/);
  await p.evaluate('endParty()');
  assert.equal(await rows(), 'clock');
  await p.clock.runFor(53000); // it starts by itself in the last 30 seconds
  assert.match(await rows(), /^[4-9]$/);
  await p.evaluate('sky.still=true'); // no need to draw every frame here
  await p.clock.runFor(9000);
  assert.equal(await rows(), '2027');
  await p.clock.runFor(100000);
  assert.equal(await rows(), 'clock');
  const year = (iso) => p.evaluate((s) => { const r = Date.now; Date.now = () => s; partyButton(); const b = $('party'), t = b.hidden ? '' : b.textContent; Date.now = r; partyButton(); return t; }, Date.parse(iso));
  assert.equal(await year('2026-12-24T23:59:00Z'), '', 'hidden until 7 days before');
  assert.equal(await year('2026-12-25T00:01:00Z'), '2027');
  assert.equal(await year('2027-01-01T23:59:00Z'), '2027', 'still there on 1 January');
  assert.equal(await year('2027-01-02T00:01:00Z'), '');
  assert.equal(await year('2027-12-28T12:00:00Z'), '2028', 'the next year by itself');
  await p.evaluate('wake()');
  await p.click('#party'); // the button opens the fireworks page
  await p.click('[data-do=year][data-v=two]');
  await p.click('[data-do=test]');
  await p.evaluate('sky.still=true');
  await p.clock.runFor(34000);
  assert.equal(await rows(), '20 27');
  assert.ok(await p.evaluate('sky&&sky.points>5000'), 'the fireworks are drawn');
  await p.mouse.click(200, 300); // a tap goes back to the page
  assert.equal(await rows(), 'clock');
  assert.equal(await p.locator('[data-do=test]').isVisible(), true);
  assert.equal(await p.evaluate("newYearAfter(Date.parse('2026-07-01T10:00:00Z')/1000).at"), sec('2027-01-01T00:00:00Z'));
  assert.deepEqual(p.errors, []);
});

const IPHONE = (v, extra = '') => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${v} Mobile/15E148 ${extra}Safari/604.1`;
test('iPhone install steps follow the Safari version and the language', async () => {
  const card = async (userAgent, locale) => {
    const p = await open({ userAgent, locale, hasTouch: true, isMobile: true });
    await p.evaluate('install()');
    const r = await p.evaluate("({text:$('guide').innerText,arrow:document.querySelector('.arrow')?.getAttribute('class')||'',link:document.querySelector('.go')?.href||''})");
    await p.context().close();
    return r;
  };
  const v27 = await card(IPHONE('Version/27.1'), 'en-US');
  assert.match(v27.arrow, /left/); assert.match(v27.text, /Add to Home Screen/);
  const v26 = await card(IPHONE('Version/26.4'), 'da-DK');
  assert.match(v26.arrow, /right/); assert.match(v26.text, /Føj til hjemmeskærm/);
  assert.match((await card(IPHONE('Version/18.6'), 'pt-BR')).arrow, /mid/);
  const chrome = await card(IPHONE('CriOS/141.0'), 'zh-TW');
  assert.equal(chrome.link, 'x-safari-https://smvueno.github.io/j-clock/app/'); assert.equal(chrome.arrow, '');
});

test('every language fits a small phone, on every tab', async () => {
  const p = await open();
  const codes = await p.evaluate("Object.keys(WORDS).filter(k=>k!=='keys')");
  const bad = [];
  for (const locale of codes) {
    const q = await open({ locale, at: '2026-12-28T12:00:00Z' });
    assert.equal(await q.evaluate('LANG'), locale);
    await q.evaluate("openSettings();S.night=true;S.own=['12:00']");
    for (const t of ['colour', 'font', 'time', 'alerts', 'fireworks', 'more']) {
      const wide = await q.evaluate((t) => {
        tab = t; moment = 'own'; render();
        const box = body.getBoundingClientRect();
        return [...body.querySelectorAll('button,.row>span,.row>.seg,.pm,.lab')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > box.right - 20 || r.left < box.left + 20 || (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1); }).map((e) => e.innerText.slice(0, 24));
      }, t);
      if (wide.length) bad.push(`${locale} ${t}: ${wide.join(' / ')}`);
    }
    assert.deepEqual(q.errors, []);
    await q.context().close();
  }
  assert.deepEqual(bad, []);
});

test('sharing: the link opens a countdown, and after the fireworks the first button sends it on', async () => {
  const p = await open({ at: '2026-12-31T20:00:00Z' });
  await p.evaluate("window.sent={};Object.defineProperty(navigator,'share',{value:async d=>{window.sent=d}});openInvite();0");
  assert.equal(await p.evaluate('party.kind'), 'button');
  await p.click('#qrB'); // one tap to the QR code, one to close it
  assert.equal(await p.locator('#qr svg').isVisible(), true);
  await p.click('#qr svg');
  assert.equal(await p.locator('#qr').isVisible(), false);
  await p.click('#card .big');
  assert.equal(await p.evaluate('party.kind'), 'test');
  await p.evaluate('endParty()');
  await p.click('[data-do=share]');
  assert.equal(await p.evaluate('sent.url'), 'https://smvueno.github.io/j-clock/newyear/');
  await p.context().close();
  const q = await open({ at: '2027-01-01T10:00:00Z' }); // too late to share, only thanks
  await q.evaluate("openInvite();tested=true;tab='fireworks';openSettings()");
  assert.equal(await q.evaluate('party'), null);
  assert.equal(await q.locator('[data-do=share]').count(), 0);
  assert.equal(await q.locator('#tab a[href*="ko-fi.com"]').count(), 1);
  await q.context().close();
});

test('countdown instead of the clock: stays on, survives a reload, ends after midnight', async () => {
  const p = await open({ at: '2026-12-31T20:00:00Z' });
  await p.evaluate("tab='fireworks';openSettings()");
  await p.click('[data-do=show][data-v=count]');
  assert.equal(await p.evaluate('!!counting()'), true);
  await p.click('#x');
  assert.equal(await p.locator('#party').textContent(), '2027', 'the year button still leads to the page');
  assert.equal(await p.evaluate("$('sky').hidden"), true, 'no graphics running for hours');
  await p.reload();
  assert.equal(await p.evaluate('!!counting()'), true, 'still on after a reload');
  await p.evaluate("startParty('test');endParty();closeSettings()");
  assert.equal(await p.evaluate('!!counting()'), true, 'back to the countdown after a test');
  await p.evaluate("tab='fireworks';openSettings()");
  await p.click('[data-do=show][data-v=clock]');
  assert.equal(await p.evaluate('party'), null);
  await p.context().close();
  const q = await open({ at: '2026-12-31T21:59:20Z' });
  await q.evaluate("S.count=true;syncCount()");
  await q.clock.runFor(15000);
  assert.equal(await q.evaluate("$('sky').hidden"), false, 'the show is ready at 30 seconds');
  await q.evaluate('sky.still=true');
  await q.clock.runFor(125000);
  assert.deepEqual(await q.evaluate('[party, S.count]'), [null, false]);
  assert.deepEqual([...p.errors, ...q.errors], []);
  await q.context().close();
});

test('counting: anonymous totals, kept while offline, and off means off', async () => {
  const p = await open({ at: '2026-12-31T20:00:00Z' });
  const got = await p.evaluate(async () => {
    const sent = [], wait = () => new Promise((r) => queueMicrotask(() => queueMicrotask(() => queueMicrotask(() => queueMicrotask(r)))));
    let ok = false;
    window.fetch = async (url, o) => { if (String(url) !== STATS) throw 0; sent.push(JSON.parse(o.body)); return { ok }; };
    const before = statsRead().q; // nothing on another address
    statsHome = location.origin;
    countVisit('friend'); await wait(); await wait();
    const kept = statsRead().q.length; // the server said no: keep them
    ok = true; sending = false; sendCounts(); await wait(); await wait();
    const left = statsRead().q.length;
    S.stats = false; statsOff(); const n = sent.length; count('qr'); await wait();
    return { before, kept, left, off: sent.length === n, last: sent[sent.length - 1] };
  });
  assert.equal(got.before, undefined);
  assert.equal(got.kept, 4);
  assert.equal(got.left, 0);
  assert.equal(got.off, true);
  assert.deepEqual(got.last.evs.map((e) => e.e + ' ' + e.x), ['open friend', 'font clear', 'sound off', 'lang en']);
  assert.deepEqual(Object.keys(got.last).sort(), ['app', 'dev', 'evs', 'tz']);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
