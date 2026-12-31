// Draws the picture people see when a friend sends them the New Year link. Needs Chrome. `node tools/newyear-picture.mjs [year]`
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from './build.mjs';

const root = join(import.meta.dirname, '..'), year = +(process.argv[2] ?? new Date().getFullYear() + 1);
const dir = mkdtempSync(join(tmpdir(), 'j-clock-year-'));
build(dir, undefined, false);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await p.addInitScript(() => { let s = 11; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
await p.goto('file://' + join(dir, 'app/index.html'));
await p.waitForTimeout(300);
await p.evaluate(() => { frame = () => {}; kick = () => {}; });
await p.waitForTimeout(300); // let the last real frame pass
await p.evaluate((year) => {
  $('bar').style.display = 'none';
  shown = 100; party = { kind: 'test', year, at: 100, units: [] };
  openParty(); sky.still = true;
  for (let i = 0; i < 15; i++) sky.step(0.1);
}, year);
await p.waitForTimeout(300);
await p.screenshot({ path: join(root, `site/newyear/${year}.jpg`), type: 'jpeg', quality: 88 });
await browser.close();
console.log('picture made');
