import { getLocalizedPageMeta, UI_TRANSLATIONS } from './i18n.mjs';
import { SEO_PAGES } from './pages.mjs';
import { APIFY_ACTOR_URL, escapeHtml, renderAccordion } from './template.mjs';

export const HOME_FAQS = [
    {
        q: 'How is this different from a CMP vendor’s free cookie scanner?',
        a: 'Commercial CMP scanners exist to sell their own banner subscriptions and meter by subpages. ConsentCheck is vendor-neutral, inspects runtime Chromium requests across 3 consent states, and outputs clean Excel, HTML/PDF, and JSON datasets.',
    },
    {
        q: 'What does the 3-way comparison actually test?',
        a: 'Every URL is audited in isolated incognito contexts across (1) Initial Cold Load before any click, (2) After clicking Reject All / Decline and reloading, and (3) After clicking Accept All—so you catch both pre-consent leaks and fake Reject buttons.',
    },
    {
        q: 'What is the India DPDP consent-withdrawal check?',
        a: 'Under India DPDP Act Section 6(4), withdrawing consent must be as easy as giving it. After dismissing the cookie banner, the scanner verifies whether a persistent "Manage Cookies / Withdraw Consent" trigger remains visible on the page.',
    },
    {
        q: 'Do I get clean Excel spreadsheets without messy /0 columns?',
        a: 'Yes. The Dataset is 100% flat, and every run also creates AUDIT_REPORT.xlsx—a styled 4-tab Excel workbook (Executive Summary, Site Audits, Detected Trackers, Cookie Inventory) plus REPORT.html with embedded screenshots.',
    },
    {
        q: 'How much does a scan cost on Apify?',
        a: 'Apify includes free monthly credits on the Free plan to test any URL. Paid plans run on Pay-Per-Event pricing (as low as a few cents per audited page with Store discounts and platform compute included).',
    },
];

export function renderHomeBody(locale, localeHomeHref) {
    const t = UI_TRANSLATIONS[locale.code] || UI_TRANSLATIONS.en;

    const capabilityColors = ['bg-yellow', 'bg-lime', '', 'bg-pink'];
    const capabilityCardsHtml = t.cards
        .map(
            (card, idx) => `
            <div class="box-card ${capabilityColors[idx] || ''}">
                <span class="card-kicker">${escapeHtml(card.kicker)}</span>
                <h3>${escapeHtml(card.title)}</h3>
                <p>${escapeHtml(card.body)}</p>
            </div>`
        )
        .join('');

    const directoryCards = SEO_PAGES.map((p) => {
        const meta = getLocalizedPageMeta(locale.code, p);
        return `
        <a href="${escapeHtml(localeHomeHref + p.slug)}/" class="box-card ${escapeHtml(p.cardColor)}" style="display:block;">
            <span class="card-kicker">${escapeHtml(p.eyebrow)}</span>
            <h3>${escapeHtml(meta.headline.replace(/\.$/, ''))}</h3>
            <p>${escapeHtml(meta.subhead)}</p>
        </a>`;
    }).join('');

    return `
    <div class="container">
        <section class="hero-card" aria-label="Primary Hero">
            <div class="hero-grid">
                <div>
                    <span class="hero-eyebrow">${escapeHtml(t.heroEyebrow)}</span>
                    <h1 class="hero-title">
                        ${escapeHtml(t.heroTitle)}<span class="hero-dot" aria-hidden="true"></span>
                    </h1>
                    <div class="hero-strip">
                        ${escapeHtml(t.heroStrip)}
                    </div>
                    <div class="hero-cta-row">
                        <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-yellow">
                            ${escapeHtml(t.heroBtnPrimary)}
                        </a>
                        <a href="#sample-output" class="btn btn-white">
                            ${escapeHtml(t.heroBtnSecondary)}
                        </a>
                    </div>
                </div>

                <form class="hero-launcher" data-audit-launcher data-apify-url="${APIFY_ACTOR_URL}">
                    <h2>${escapeHtml(t.launcherTitle)}</h2>
                    <label class="launcher-label" for="hero-url-input">${escapeHtml(t.launcherLabel)}</label>
                    <input id="hero-url-input" name="url" type="text" class="launcher-input" placeholder="https://example-shop.com" />
                    <button type="submit" class="btn btn-primary" style="width:100%;">
                        ${escapeHtml(t.launcherBtn)}
                    </button>
                    <p class="launcher-meta" data-launcher-feedback>
                        ${escapeHtml(t.launcherNote)}
                    </p>
                </form>
            </div>
        </section>

        <section class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(t.secWhatTitle)}</h2>
                <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer" class="section-link">${escapeHtml(t.secWhatLink)}</a>
            </div>
            <div class="grid-4">${capabilityCardsHtml}</div>
        </section>

        <section id="sample-output" class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(t.secSampleTitle)}</h2>
                <a href="${escapeHtml(localeHomeHref)}agency-privacy-audit-reports/" class="section-link">${escapeHtml(t.secSampleLink)}</a>
            </div>
            <div class="framed-yellow">
                <div class="tab-bar" role="tablist" aria-label="Sample Audit Reports">
                    <button type="button" class="tab-btn is-active" data-sample-tab="high">HIGH RISK (BROKEN CMP)</button>
                    <button type="button" class="tab-btn" data-sample-tab="medium">MEDIUM RISK (NO PRIVACY LINK)</button>
                    <button type="button" class="tab-btn" data-sample-tab="excel">EXCEL WORKBOOK TABS</button>
                </div>

                <div class="sample-panel is-active" data-sample-panel="high">
                    <div class="sample-top">
                        <div>
                            <strong style="font-size:15px;">https://example-shop.com/</strong>
                            <div style="font-size:12px; color:#4B5563;">CMP: Cookiebot · First-Layer Reject: Yes · DPDP Withdrawal: Present</div>
                        </div>
                        <span class="badge-risk badge-high">HIGH RISK · SCORE 40/100</span>
                    </div>
                    <div class="data-table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Consent Phase</th>
                                    <th>Status</th>
                                    <th>Trackers Fired</th>
                                    <th>3rd-Party Cookies</th>
                                    <th>Detected Vendors</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><strong>1. Pre-Consent (Cold Load)</strong></td>
                                    <td>Firing Before Consent</td>
                                    <td>1</td>
                                    <td>0</td>
                                    <td>Google Analytics / GTM (5)</td>
                                </tr>
                                <tr>
                                    <td><strong>2. After Reject All</strong></td>
                                    <td>Violated</td>
                                    <td>1</td>
                                    <td>0</td>
                                    <td>Google Analytics / GTM (7)</td>
                                </tr>
                                <tr>
                                    <td><strong>3. After Accept All</strong></td>
                                    <td>Activated</td>
                                    <td>7</td>
                                    <td>56</td>
                                    <td>GA4/GTM, DoubleClick, Meta, LinkedIn, Hotjar, Amplitude, Google Ads</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="sample-panel" data-sample-panel="medium">
                    <div class="sample-top">
                        <div>
                            <strong style="font-size:15px;">https://example.com/</strong>
                            <div style="font-size:12px; color:#4B5563;">CMP: None · Privacy Policy Link: Missing · Cookies: 0</div>
                        </div>
                        <span class="badge-risk badge-medium">MEDIUM RISK · SCORE 90/100</span>
                    </div>
                    <p style="margin:0; font-size:13px;">
                        <strong>Finding 1:</strong> Missing Privacy Policy link: No link to a Privacy Policy or Privacy Notice was found on the page. Notice and transparency disclosures are mandatory under GDPR Art. 13 and India DPDP Act Sec. 5.
                    </p>
                </div>

                <div class="sample-panel" data-sample-panel="excel">
                    <div class="sample-top">
                        <div>
                            <strong style="font-size:15px;">AUDIT_REPORT.xlsx (Multi-Tab Workbook)</strong>
                            <div style="font-size:12px; color:#4B5563;">Zero messy /0 or /1 flattened JSON array columns</div>
                        </div>
                        <span class="badge-risk badge-low">CLIENT READY</span>
                    </div>
                    <div class="data-table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr><th>Worksheet Tab</th><th>Contents</th></tr>
                            </thead>
                            <tbody>
                                <tr><td><strong>Executive Summary</strong></td><td>Pages Audited, Average Score, High/Medium/Low counts, Reject-All failures, Missing DPDP controls</td></tr>
                                <tr><td><strong>Site Audits</strong></td><td>1 clean row per URL with color-coded Risk badge, 3-Way Comparison, and numbered findings</td></tr>
                                <tr><td><strong>Detected Trackers</strong></td><td>1 row per vendor per phase (Pre-Consent, Post-Reject, Post-Accept) with request counts &amp; domains</td></tr>
                                <tr><td><strong>Cookie Inventory</strong></td><td>Name, Domain, First/Third-Party, Expiry Days, &gt;365-Day Flag, Secure, HttpOnly, SameSite</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <section class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(t.secBuiltTitle)}</h2>
            </div>
            <div class="grid-asymmetric">
                <div class="box-card bg-cream span-2">
                    <span class="card-kicker">WHY STATIC HTML CHECKERS LIE</span>
                    <h3>TAG MANAGERS &amp; SHADOW DOM BANNERS REQUIRE A REAL BROWSER</h3>
                    <p>Fetching raw HTML misses pixels loaded asynchronously by Google Tag Manager, dynamic third-party cookies, localStorage keys, and Shadow DOM cookie banners. ConsentCheck runs real Chromium incognito sessions per URL and captures network requests from the first millisecond of navigation.</p>
                </div>
                <div class="box-card">
                    <span class="card-kicker">AGENCIES &amp; CONSULTANTS</span>
                    <h3>BATCH 100+ DOMAINS &amp; EXPORT PDF / EXCEL</h3>
                    <p>Feed prospect or client URLs into startUrls, crawl up to 50 pages per site, and hand clients a styled Excel workbook plus screenshot-backed HTML/PDF report.</p>
                </div>
                <div class="box-card bg-cobalt">
                    <span class="card-kicker">AUTOMATION READY</span>
                    <h3>REST API, MAKE, ZAPIER &amp; N8N</h3>
                    <p>Schedule weekly compliance scans, plug into CI/CD before deploying marketing tags, or trigger Discord/Slack alerts when a page flips to High risk.</p>
                </div>
            </div>
        </section>

        <section class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(t.secGuidesTitle)}</h2>
                <a href="${escapeHtml(localeHomeHref)}gdpr-auditor/" class="section-link">${escapeHtml(t.secGuidesLink)}</a>
            </div>
            <div class="grid-3">
                ${directoryCards}
            </div>
        </section>

        <section class="section-block">
            ${renderAccordion(t.faqBanner, HOME_FAQS)}
        </section>
    </div>`;
}
