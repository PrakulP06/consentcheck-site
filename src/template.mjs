import { LOCALES, UI_TRANSLATIONS } from './i18n.mjs';

export const APIFY_ACTOR_URL = 'https://apify.com/baronvonwaffles/website-privacy-dpdp-gdpr-auditor';

export function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function buildLocalePagePath(localePrefix, slug) {
    if (!slug) {
        return localePrefix ? `${localePrefix}/` : '/';
    }
    return localePrefix ? `${localePrefix}/${slug}/` : `/${slug}/`;
}

export function renderAccordion(bannerTitle, faqs) {
    const itemsHtml = faqs
        .map(
            (faq, index) => `
            <div class="accordion-item${index === 0 ? ' is-open' : ''}">
                <button class="accordion-trigger" type="button" data-accordion-trigger aria-expanded="${index === 0 ? 'true' : 'false'}">
                    <span>${escapeHtml(faq.q)}</span>
                    <span data-acc-icon>${index === 0 ? '−' : '+'}</span>
                </button>
                <div class="accordion-body">
                    <p>${escapeHtml(faq.a)}</p>
                </div>
            </div>`
        )
        .join('');

    return `
    <div class="accordion-wrap">
        <div class="accordion-banner">${escapeHtml(bannerTitle)}</div>
        ${itemsHtml}
    </div>`;
}

export function renderLayout({
    locale,
    slug = '',
    title,
    description,
    siteBaseUrl,
    assetBase,
    localeHomeHref,
    bodyHtml,
    structuredData = [],
}) {
    const t = UI_TRANSLATIONS[locale.code] || UI_TRANSLATIONS.en;
    const canonicalPath = buildLocalePagePath(locale.prefix, slug);
    const canonicalUrl = `${siteBaseUrl.replace(/\/$/, '')}${canonicalPath}`;

    const hreflangLinks = [
        ...LOCALES.map((loc) => {
            const altPath = buildLocalePagePath(loc.prefix, slug);
            return `<link rel="alternate" hreflang="${escapeHtml(loc.hreflang)}" href="${escapeHtml(siteBaseUrl.replace(/\/$/, '') + altPath)}" />`;
        }),
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(siteBaseUrl.replace(/\/$/, '') + buildLocalePagePath('', slug))}" />`,
    ].join('\n    ');

    const jsonLdScripts = structuredData
        .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
        .join('\n    ');

    const langOptions = LOCALES.map((loc) => {
        const relTarget = `${assetBase}${buildLocalePagePath(loc.prefix, slug).replace(/^\//, '')}`;
        const selected = loc.code === locale.code ? ' selected' : '';
        return `<option value="${escapeHtml(relTarget)}"${selected}>${escapeHtml(loc.short)} · ${escapeHtml(loc.name)}</option>`;
    }).join('');

    const localeLink = (targetSlug) => `${localeHomeHref}${targetSlug ? `${targetSlug}/` : ''}`;

    return `<!DOCTYPE html>
<html lang="${escapeHtml(locale.code)}">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="google-site-verification" content="aV0EwgEmQ38-G4EQCnNhoUti7R6T5PRNmtLakcjSJyg" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    ${hreflangLinks}
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Bengali:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&family=Noto+Sans+Tamil:wght@400;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${assetBase}styles.css" />
    ${jsonLdScripts}
</head>
<body>
    <div class="announcement-bar">
        <span class="announcement-pill">${escapeHtml(t.announcementTag)}</span>
        ${escapeHtml(t.announcementText)}
    </div>

    <header class="site-header">
        <div class="container header-inner">
            <a href="${escapeHtml(localeHomeHref)}" class="brand-wordmark" aria-label="ConsentCheck Home">
                CONSENTCHECK<span class="brand-dot" aria-hidden="true"></span>
            </a>

            <nav class="header-nav" aria-label="Primary Navigation">
                <a href="${escapeHtml(localeLink('gdpr-auditor'))}">${escapeHtml(t.navGdpr)}</a>
                <a href="${escapeHtml(localeLink('dpdp-auditor'))}">${escapeHtml(t.navDpdp)}</a>
                <a href="${escapeHtml(localeLink('gdpr-cookie-checker'))}">${escapeHtml(t.navCookies)}</a>
                <a href="${escapeHtml(localeLink('reject-all-cookie-test'))}">${escapeHtml(t.navReject)}</a>
                <a href="${escapeHtml(localeLink('agency-privacy-audit-reports'))}">${escapeHtml(t.navAgency)}</a>
            </nav>

            <div class="header-actions">
                <label class="sr-only" for="header-lang-select" style="position:absolute;left:-9999px;">${escapeHtml(t.langLabel)}</label>
                <select id="header-lang-select" class="lang-select" data-lang-switcher aria-label="${escapeHtml(t.langLabel)}">
                    ${langOptions}
                </select>
                <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                    ${escapeHtml(t.runAuditBtn)}
                </a>
                <button class="btn btn-icon mobile-menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-label="Toggle Menu">
                    ☰
                </button>
            </div>
        </div>

        <div class="mobile-drawer" data-mobile-drawer>
            <a href="${escapeHtml(localeLink('gdpr-auditor'))}">${escapeHtml(t.navGdpr)}</a>
            <a href="${escapeHtml(localeLink('dpdp-auditor'))}">${escapeHtml(t.navDpdp)}</a>
            <a href="${escapeHtml(localeLink('gdpr-cookie-checker'))}">${escapeHtml(t.navCookies)}</a>
            <a href="${escapeHtml(localeLink('website-tracker-scanner'))}">Tracker Scanner</a>
            <a href="${escapeHtml(localeLink('reject-all-cookie-test'))}">${escapeHtml(t.navReject)}</a>
            <a href="${escapeHtml(localeLink('agency-privacy-audit-reports'))}">${escapeHtml(t.navAgency)}</a>
        </div>
    </header>

    <main>
        ${bodyHtml}
    </main>

    <footer class="site-footer">
        <div class="container">
            <div class="footer-band footer-top-grid">
                <div>
                    <a href="${escapeHtml(localeHomeHref)}" class="brand-wordmark" style="margin-bottom: 14px;">
                        CONSENTCHECK<span class="brand-dot" aria-hidden="true"></span>
                    </a>
                    <div class="footer-accent-note">
                        ${escapeHtml(t.footerTagline)}
                    </div>
                    <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer" class="section-link">
                        ${escapeHtml(t.secWhatLink)}
                    </a>
                </div>

                <div>
                    <h4 style="margin:0 0 12px; font-size:13px; text-transform:uppercase;">${escapeHtml(t.footerCol1)}</h4>
                    <ul class="footer-list">
                        <li><a href="${escapeHtml(localeLink('gdpr-auditor'))}">${escapeHtml(t.navGdpr)}</a></li>
                        <li><a href="${escapeHtml(localeLink('dpdp-auditor'))}">${escapeHtml(t.navDpdp)}</a></li>
                        <li><a href="${escapeHtml(localeLink('gdpr-cookie-checker'))}">${escapeHtml(t.navCookies)}</a></li>
                        <li><a href="${escapeHtml(localeLink('website-tracker-scanner'))}">Tracker Scanner</a></li>
                        <li><a href="${escapeHtml(localeLink('reject-all-cookie-test'))}">${escapeHtml(t.navReject)}</a></li>
                    </ul>
                </div>

                <div>
                    <h4 style="margin:0 0 12px; font-size:13px; text-transform:uppercase;">${escapeHtml(t.footerCol2)}</h4>
                    <ul class="footer-list">
                        <li><a href="${escapeHtml(localeLink('shopify-cookie-checker'))}">Shopify Cookie Checker</a></li>
                        <li><a href="${escapeHtml(localeLink('wordpress-gdpr-auditor'))}">WordPress GDPR Auditor</a></li>
                        <li><a href="${escapeHtml(localeLink('webflow-privacy-scanner'))}">Webflow Privacy Scanner</a></li>
                        <li><a href="${escapeHtml(localeLink('meta-pixel-consent-checker'))}">Meta Pixel Consent Check</a></li>
                        <li><a href="${escapeHtml(localeLink('google-analytics-consent-checker'))}">GA4 Consent Mode v2 Check</a></li>
                    </ul>
                </div>
            </div>

            <div class="footer-band">
                <span class="tilted-badge">${escapeHtml(t.footerDirBadge)}</span>
                <div class="footer-dir-grid">
                    <div class="footer-dir-col">
                        <h4>→ EU &amp; India Languages</h4>
                        <div class="footer-inline-links">
                            ${LOCALES.map((loc) => {
                                const href = `${assetBase}${buildLocalePagePath(loc.prefix, slug).replace(/^\//, '')}`;
                                return `<a href="${escapeHtml(href)}">${escapeHtml(loc.name)}</a>`;
                            }).join('')}
                        </div>
                    </div>
                    <div class="footer-dir-col">
                        <h4>→ By Stack &amp; Tracker</h4>
                        <div class="footer-inline-links">
                            <a href="${escapeHtml(localeLink('shopify-cookie-checker'))}">Shopify</a>
                            <a href="${escapeHtml(localeLink('wordpress-gdpr-auditor'))}">WordPress</a>
                            <a href="${escapeHtml(localeLink('webflow-privacy-scanner'))}">Webflow</a>
                            <a href="${escapeHtml(localeLink('meta-pixel-consent-checker'))}">Meta Pixel</a>
                            <a href="${escapeHtml(localeLink('google-analytics-consent-checker'))}">GA4 &amp; GTM</a>
                        </div>
                    </div>
                    <div class="footer-dir-col">
                        <h4>→ Deliverables</h4>
                        <div class="footer-inline-links">
                            <a href="${escapeHtml(localeLink('agency-privacy-audit-reports'))}">Excel (.xlsx)</a>
                            <a href="${escapeHtml(localeLink('agency-privacy-audit-reports'))}">HTML / PDF</a>
                            <a href="${escapeHtml(localeLink('reject-all-cookie-test'))}">3-Way Consent</a>
                        </div>
                    </div>
                </div>
            </div>

            <div class="footer-pipe-strip">
                <a href="${escapeHtml(localeHomeHref)}">${escapeHtml(t.homeCrumb)}</a> |
                <a href="${escapeHtml(localeLink('gdpr-auditor'))}">${escapeHtml(t.navGdpr)}</a> |
                <a href="${escapeHtml(localeLink('dpdp-auditor'))}">${escapeHtml(t.navDpdp)}</a> |
                <a href="${escapeHtml(localeLink('gdpr-cookie-checker'))}">${escapeHtml(t.navCookies)}</a> |
                <a href="${escapeHtml(localeLink('agency-privacy-audit-reports'))}">${escapeHtml(t.navAgency)}</a> |
                <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer">Apify Actor</a>
            </div>

            <div class="footer-bottom">
                <span>${escapeHtml(t.footerLegal)}</span>
                <span><strong>${escapeHtml(t.footerPowered)}</strong></span>
            </div>
        </div>
    </footer>

    <script src="${assetBase}app.js" defer></script>
</body>
</html>`;
}
