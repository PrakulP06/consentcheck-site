# ConsentCheck — Multilingual GDPR & DPDP Auditor Website

Standalone static marketing & SEO website for the **[Website Privacy, Cookie, GDPR Auditor & DPDP Auditor](https://apify.com/baronvonwaffles/website-privacy-dpdp-gdpr-auditor)** Apify Actor.

## Features
- **108 Localized Static Pages** across **9 languages**:
  - English (`/`), Deutsch (`/de/`), Français (`/fr/`), Español (`/es/`), Italiano (`/it/`)
  - हिन्दी (`/hi/`), मराठी (`/mr/`), தமிழ் (`/ta/`), বাংলা (`/bn/`)
- **11 Specialized Audit Guides** per language (`gdpr-auditor`, `dpdp-auditor`, `gdpr-cookie-checker`, `website-tracker-scanner`, `reject-all-cookie-test`, `shopify-cookie-checker`, `wordpress-gdpr-auditor`, `webflow-privacy-scanner`, `meta-pixel-consent-checker`, `google-analytics-consent-checker`, `agency-privacy-audit-reports`).
- **Full Technical SEO:** `hreflang` alternates + `x-default`, canonical URLs, JSON-LD (`SoftwareApplication` + `FAQPage`), `sitemap.xml`, and `robots.txt`.
- **Interactive UI:** Language switcher, sample 3-way audit tabs, FAQ accordions, and direct Apify URL launcher.

## Build & Deploy

```bash
npm run build
```

Deploy `dist/` to **Cloudflare Pages** or **Vercel**:
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Optional env var:** `SITE_URL=https://your-domain.com`
