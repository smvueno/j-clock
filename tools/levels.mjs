// Plays every sound into memory, checks how fast it reaches its peak, and writes the levels that make them feel equally loud.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
export const measure = (page) => page.evaluate(async () => {
  const out = {}, keep = [ac, master, bus];
  for (const name of Object.keys(SOUND)) {
    ac = new OfflineAudioContext(1, 48000 * 2, 48000); wire(1); odd = 0;
    play(name, 0.1);
    const d = (await ac.startRendering()).getChannelData(0);
    let peak = 0; for (const x of d) peak = Math.max(peak, Math.abs(x));
    // loudness as a small phone speaker gives it: lows removed, loudest 40 ms
    let lp = 0, sum = 0, most = 0; const w = 1920, hi = d.map((x) => { lp += 0.045 * (x - lp); return x - lp; });
    for (let i = 0; i < hi.length; i++) { sum += hi[i] ** 2 - (i >= w ? hi[i - w] ** 2 : 0); most = Math.max(most, sum); }
    // edge: when it is clearly heard; top: when it first comes within 3 dB of its loudest
    const at = (part) => (d.findIndex((x) => Math.abs(x) >= peak * part) / 48000 - 0.1) * 1000;
    out[name] = { loud: +Math.sqrt(most / w).toFixed(3), peak: +peak.toFixed(2), edge: +at(0.3).toFixed(1), top: +at(0.7).toFixed(1) };
  }
  [ac, master, bus] = keep;
  return out;
});
if (process.argv[1] === import.meta.filename) {
  const root = join(import.meta.dirname, '..'), file = join(root, 'src/js/sound.js');
  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
  const page = await browser.newPage();
  await page.goto('file://' + join(root, 'dist/app/index.html'));
  let m;
  for (let i = 0; i < 6; i++) {   // the soft limit is not linear, so step towards it
    m = await measure(page);
    await page.evaluate((m) => { for (const k in m) LEVEL[k] = Math.min(2.4, (LEVEL[k] ?? 1) * 0.4 / m[k].loud); }, m);
  }
  console.table(m);
  const next = await page.evaluate('Object.fromEntries(Object.entries(LEVEL).map(([k, v]) => [k, +v.toFixed(2)]))');
  await browser.close();
  writeFileSync(file, readFileSync(file, 'utf8').replace(/\/\*LEVEL\*\/.*?\/\*LEVEL\*\//, `/*LEVEL*/${JSON.stringify(next)}/*LEVEL*/`));
}
