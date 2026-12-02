# Agua Visions Trading — Official Homepage

Modern corporate & institutional distribution homepage for **Agua Visions Trading** (Aringay, La Union, Philippines), showcasing its three core supply divisions:

1. **Pharmaceuticals & Medicine** — Prescription generics, OTC therapeutics, vaccines, and clinic consumables with FDA CPR & batch COA traceability.
2. **Ophthalmic Care & Eye Drops** — Sterile lubricating tears, unit-dose ophthalmic vials, and clinical ocular solutions.
3. **Office & Institutional Supplies** — Multi-purpose bond paper, heavy-duty filing binders, charting pens, and bulk workplace stationery.

## Features

- **Editorial Motion & Micro-Interactions:** Choreographed page curtain & line-mask headline reveal, `requestAnimationFrame` scroll progress bar, cursor-reactive spotlight cards, 3D lerped hero parallax, magnetic CTA buttons, and Expo-Out animated metric counters.
- **Interactive Catalog, Live Search & Printable PDF Canvass:** Morphing pill category filter (`All`, `Eye Drops`, `Medicine`, `Office Supplies`) + instant SKU/product search, paired with a slide-over **Quote List** drawer and one-click **Official A4 Request for Quotation / Canvass Slip (PDF)** printing for hospital & LGU procurement officers.
- **Multi-Channel Lead Capture:** Floating **Facebook Messenger & Call/Viber** quick-connect dock, 1-click pre-filled Email & Messenger RFQ dispatch, plus a ready-to-use Cloudflare Pages Function (`functions/api/quote.js`) supporting automated email notifications via `RESEND_API_KEY`.
- **Security & Local SEO Hardened:** Strict Content Security Policy (`CSP`), zero `innerHTML` DOM sinks, anti-clickjacking `_headers`, anti-bot honeypot protection, custom SVG favicon, Open Graph banner, and `MedicalBusiness` JSON-LD structured data.

## Quick Start

Open `index.html` directly in any browser, or run a local static server:

```bash
python -m http.server 8188
```

Then visit `http://localhost:8188`.

## Official Contact

- **Address:** 2DD Bldg., San Benito Sur, Aringay, La Union, Philippines
- **Mobile:** `0916-640-9398`
- **Email:** `aguavisions@gmail.com`
- **Facebook:** [facebook.com/aguavisionstrading](https://www.facebook.com/aguavisionstrading)
