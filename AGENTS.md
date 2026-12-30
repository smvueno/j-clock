# J-CLOCK

Offline full-screen clock by Jens Madsen. Plain HTML, CSS and JavaScript, no framework. See MAP.md for the files.

## Rules

- The clock is one HTML file with everything inside. It must open and run with no internet.
- Updates never apply themselves. A new version is downloaded in the background and waits for the Update button.
- The digits are always centred and never move when they change. Each font has one fixed digit width.
- No trackers in the clock.
- Colour is never the only signal. Keep it readable with red-green colour blindness.
- Author and owner is Jens Madsen, everywhere.
- The address is shared with other apps: only touch caches named `j-clock-app-*` and the storage key `j-clock-2`.

## Release

1. Raise `version` in package.json.
2. `npm test`, and `npm run pictures` if the look changed.
3. Commit, then `tools/publish.sh`. It puts `dist/` on the `gh-pages` branch, which GitHub Pages serves.
