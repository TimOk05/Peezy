# Peezy’s Lab — website concept

An independent, responsive demo for a Leicester LE3 barber. Black and green editorial styling, three original client photographs, accessible photo viewer, exact service prices and a local-only booking/payment preview.

Publication is temporarily disabled at Tim’s request (11 December 2026). The former address, https://timok05.github.io/Peezy/, returns HTTP 404. GitHub Pages is disabled and the `pages.yml` publishing workflow is paused (`disabled_manually`). Source files remain available in this repository. Do not republish until Tim asks to reactivate the site.

To restore publication after that request: configure GitHub Pages with `build_type: workflow`, enable `.github/workflows/pages.yml`, and dispatch it. Then verify the public site again.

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

This is visibly a preview, with `noindex, nofollow`; no canonical pointing at an unknown official domain, invented LocalBusiness schema, address, opening hours or reviews. Client-confirmed prices: Shape ups £10; Line ups £15; Shear trim + haircut £20. Each remains a separate service.

Booking policies are expanded before the payment preview and require a read acknowledgement. They reflect full payment at booking, the separate £5/£10 late charges at 10/15 minutes, clean-hair preparation, cancellation under 48 hours and rescheduling above/below 24 hours. Unspecified refund terms and the exactly-24-hour boundary are referred back to the business.

The preview validates locally and displays the full selected service amount. It cannot reserve an appointment or charge a card; it has no card fields, payment SDK, backend, or checkout endpoint. A visitor may explicitly copy an enquiry and open Instagram to send it themselves. Without JavaScript the preview button stays disabled and a direct contact fallback is shown.

A 2.2-second hero entrance combines masked typography, a diagonal green cut across the photograph and a stamp landing. It finishes immediately on scrolling or touch and never replays when scrolling back. Section headings get a single colour sweep across the letters, a brief fill through outlined text and a drawn underline. Their position, size and opacity remain constant throughout; the gallery stays stationary. Service-selection/price feedback remains local to the chosen control. All motion honours reduced motion, including preference changes while the page is open. No animation libraries are used.

Sources, design decisions and verification are in [DESIGN.md](DESIGN.md), [ASSETS.md](ASSETS.md) and [DEMO-HANDOFF.md](DEMO-HANDOFF.md).
