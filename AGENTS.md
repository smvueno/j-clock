# J-CLOCK

Offline full-screen clock by Jens Madsen. Plain HTML, CSS and JavaScript, no framework. See MAP.md for the files.

## Rules

- The clock is one HTML file with everything inside. It must open and run with no internet.
- Updates never apply themselves. A new version is downloaded in the background and waits for the Update button.
- The digits are always centred and never move when they change. Each font has one fixed digit width.
- The clock only counts anonymous daily totals (src/js/stats.js, supabase/clock-stats.sql). No ids, no cookies, off switch under More. A new count needs: the SQL list, and the privacy text in site/index.html, site/llms.txt and README.md.
- Colour is never the only signal. Keep it readable with red-green colour blindness.
- Alerts follow one principle: every moment (second, minute, 15 minutes, hour, own times) has a flash, a sound and a vibration. The biggest moment wins.
- Sounds are made in code, start at their loudest and land on the second. After changing one: `npm run build && npm run levels`.
- Every word on screen is in src/lang/words.txt, in every language. Sound, font and colour set names stay English.
- iPhone install steps depend on Safari's version. Check them when a new iOS comes out.
- Author and owner is Jens Madsen, everywhere.
- The address is shared with other apps: only touch caches named `j-clock-app-*` and the storage keys `j-clock-2` and `j-clock-stats`.

- Every December: change the year in site/newyear/index.html and run `node tools/newyear-picture.mjs`. The QR code in src/js/share.js holds that address, so never move it.

## Release

1. Raise `version` in package.json.
2. `npm test`, and `npm run pictures` if the look changed.
3. Commit, then `tools/publish.sh`. It puts `dist/` on the `gh-pages` branch, which GitHub Pages serves.
