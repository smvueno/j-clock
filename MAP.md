J-CLOCK repo root.

- src/index.html, src/app.css: the clock's page and look
- src/lang/words.txt: every word, 29 languages, one line each
- src/js/, joined in this order by the build:
  state (settings), words (picks the language), colours, zone (time zones), sound, alerts (what happens when),
  face (drawing), booms (fireworks sound), sky (fireworks drawing), share (friends' link, QR code, coffee), stats (anonymous counts), newyear, time (exact timing), awake (screen on), update, settings (the menu), install, start
- src/digits.json: the number shapes, one entry per font
- src/assets/: manifest and app icons
- site/: the landing page
- tools/build.mjs: builds dist/. tools/worker.mjs: the offline and update worker. tools/pictures.mjs: icons and screenshots. tools/publish.sh: puts it online
- tools/levels.mjs: measures the sounds and makes them equally loud
- tests/: offline, updates, timing, alerts, sound, New Year, install steps and all languages, in headless Chrome
- licences/: font licences
