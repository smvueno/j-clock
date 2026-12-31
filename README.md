# J-CLOCK

The big clock that flashes on every new minute. Hours, minutes and seconds on three rows, as big as your screen. Works offline and installs on Android and iPhone. No ads, no account. It counts how it’s used, anonymously: no cookies, no IDs, and you can turn it off.

**Page:** https://smvueno.github.io/j-clock/
**Open the clock:** https://smvueno.github.io/j-clock/app/

![J-CLOCK](site/assets/og.jpg)

## Build it yourself

Requires Node.js 22.12 or newer. The build has no dependencies.

```bash
npm run build      # the site in dist/: landing page, and the clock under app/
npm install        # only for the next two
npm test           # about 30 seconds, needs Chrome (set CHROME to its path)
npm run pictures   # icons, screenshots and share image, drawn from the real clock
```

Put `dist/` on any static host with https.

## Support

If you like it, you can [buy me a coffee](https://ko-fi.com/jensmadsen).

## Licence

Copyright (c) 2026 Jens Madsen. Source available: free to use, change and share, with credit to Jens Madsen. Not free to sell. MIT with the Commons Clause, see [LICENSE](LICENSE). Want to sell it? Email jens@harudigi.com.

The number shapes come from Barlow, Inter, Nunito, Bebas Neue, Big Shoulders, Space Grotesk, JetBrains Mono and DSEG, and the web page uses Figtree. They keep their own licence, the SIL Open Font License: see [licences/](licences) and [site/assets/fonts/OFL.txt](site/assets/fonts/OFL.txt).
