// Draws every picture from the real clock: app icons, page screenshots, share image. Needs Chrome.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from './build.mjs';

const root = join(import.meta.dirname, '..');
const YELLOW = '#ffc400';
const digits = JSON.parse(readFileSync(join(root, 'src/digits.json'), 'utf8'));
const f = digits.find((d) => d.id === 'clear');
const W = 2 * f.w + 70;
// 13:37:42. 1337 is "leet", 42 is the answer to everything. The running seconds are yellow.
const mark = [...'133742'].map((c, i) => `<path fill="${i > 3 ? YELLOW : '#fff'}" transform="translate(${(i % 2) * (f.w + 70)} ${(i >> 1) * 1110})" d="${f.d[+c]}"/>`).join('');
const markSvg = (h, style = '') => `<svg xmlns="http://www.w3.org/2000/svg" height="${h}" viewBox="0 0 ${W} 3220" style="${style}">${mark}</svg>`;

const dir = mkdtempSync(join(tmpdir(), 'j-clock-pics-'));
build(dir, undefined, false); // the pictures may not exist yet
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const page = await browser.newPage();
const icon = async (file, size, fill, radius = 0) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0"><div style="width:${size}px;height:${size}px;border-radius:${radius * size}px;background:#000;display:grid;place-items:center">${markSvg(size * fill)}</div>`);
  await page.screenshot({ path: join(root, file), omitBackground: true });
};
await icon('src/assets/icon-192.png', 192, 0.76, 0.22);
await icon('src/assets/icon-512.png', 512, 0.76, 0.22);
await icon('src/assets/icon-maskable.png', 512, 0.64);
await icon('src/assets/apple-touch-icon.png', 180, 0.76);
writeFileSync(join(root, 'site/assets/icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112"/><g transform="translate(${256 - (W * 0.121) / 2} 61.2) scale(.121)">${mark}</g></svg>`);
await page.close();

// Screenshots, at a fixed time so they can be made again.
const shots = join(root, 'site/assets/shots');
mkdirSync(shots, { recursive: true });
const shot = async (name, width, height, set, open) => {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await p.addInitScript((s) => {
    const real = Date.now.bind(Date), t = new Date(2026, 0, 1, 10, 8, 24, 100).getTime() - real();
    Date.now = () => real() + t;
    localStorage.setItem('j-clock-2', JSON.stringify({ scale: 92, shift: false, ...s }));
  }, set);
  await p.goto('file://' + join(dir, 'app/index.html'));
  await p.evaluate((o) => { showInstall(false); o ? openSettings() : document.body.classList.add('idle'); document.activeElement.blur(); }, open);
  await p.waitForTimeout(350);
  const png = await p.screenshot();
  await p.close();
  return write(join(shots, name + '.webp'), png, width * 2, height * 2);
};
// Chrome itself turns the PNG into WebP, so no extra tools are needed.
const write = async (file, png, w, h, type = 'image/webp', q = 0.9) => {
  const p = await browser.newPage();
  const b64 = await p.evaluate(async ([src, w, h, type, q]) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    c.getContext('2d').drawImage(i, 0, 0, w, h);
    return c.toDataURL(type, q).split(',')[1];
  }, ['data:image/png;base64,' + png.toString('base64'), w, h, type, q]);
  await p.close();
  writeFileSync(file, Buffer.from(b64, 'base64'));
};
await shot('settings', 390, 844, { al: {} }, true);
await shot('upright', 390, 844, { font: 'round', al: {} });
await shot('sideways', 844, 390, { font: 'digital', al: {}, main: '#ffb000', sec: '#ffb000', at: { main: 20, sec: 20 } });

// Share image, 1200x630.
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const font = readFileSync(join(root, 'site/assets/fonts/figtree-latin.woff2')).toString('base64');
await og.setContent(`<style>@font-face{font-family:F;font-weight:300 900;src:url(data:font/woff2;base64,${font})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#000;color:#fff;font-family:F;display:flex;align-items:center;justify-content:space-between;padding:0 110px 0 80px}
b{display:block;font-size:112px;font-weight:900;letter-spacing:-.03em;line-height:1}p{font-size:44px;font-weight:600;line-height:1.2;margin-top:26px;max-width:600px}i{font-style:normal;display:inline-block;margin-top:38px;background:${YELLOW};color:#000;font-size:30px;font-weight:800;padding:14px 30px;border-radius:40px}</style>
<div><b>J-CLOCK</b><p>The big clock that flashes on every new minute.</p><i>Free. Works offline.</i></div>${markSvg(540)}`);
await og.evaluate('document.fonts.ready');
await write(join(root, 'site/assets/og.jpg'), await og.screenshot(), 1200, 630, 'image/jpeg', 0.92);
await browser.close();
console.log('pictures made');
