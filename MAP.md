J-CLOCK repo root.

- src/index.html, src/app.css: the clock's page and look
- src/js/: state (settings), zone (time zones), face (drawing), time (timing and flash), awake (screen on), settings, install, update, start. Joined in that order by the build
- src/digits.json: the number shapes, one entry per font
- src/assets/: manifest and app icons
- site/: the landing page
- tools/build.mjs: builds dist/. tools/worker.mjs: the offline and update worker. tools/pictures.mjs: icons and screenshots. tools/publish.sh: puts it online
- tests/: offline, updates, timing and layout, in headless Chrome
- licences/: font licences
