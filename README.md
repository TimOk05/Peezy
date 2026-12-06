# Peezy’s Lab — website concept

An independent, responsive demo for a Leicester LE3 barber. Black and green editorial styling, real supplied Instagram imagery, accessible photo viewer and a local-only appointment-message builder.

Live target: https://timok05.github.io/Peezy/

## Local development

Requires Node.js 20+ (developed with Node 22).

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open `http://127.0.0.1:4187/Peezy/`. The prefix deliberately matches GitHub Pages. The server binds to loopback. `PORT` can override the port for manual development; the test config uses 4187 and will not reuse another server.

```sh
npm run check
npm test
npm run build
```

The build copies only site files and assets into `dist/`. Tests and review screenshots go to the operating system’s temporary directory, outside the build. GitHub Actions validates, tests, builds and deploys `dist/` to GitHub Pages on pushes to `main`.

## Scope

Buildless HTML/CSS and procedural vanilla JavaScript. The only development dependency is `@playwright/test`. No framework, runtime packages, analytics, backend, payment or booking integration.

This is visibly a preview, with `noindex, nofollow`; no canonical pointing at an unknown official domain, invented LocalBusiness schema, prices, address, opening hours or reviews. The message builder validates locally, previews text and copies only on the visitor’s click. It does not submit data. A visitor can open Instagram separately to send their own message. Without JavaScript the submit button stays disabled and a direct contact fallback is shown.

Sources, design decisions and verification are in [DESIGN.md](DESIGN.md), [ASSETS.md](ASSETS.md) and [DEMO-HANDOFF.md](DEMO-HANDOFF.md).
