import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHomeBody, HOME_FAQS } from '../src/home.mjs';
import { getLocalizedPageMeta, LOCALES, UI_TRANSLATIONS } from '../src/i18n.mjs';
import { SEO_PAGES } from '../src/pages.mjs';
import { APIFY_ACTOR_URL, buildLocalePagePath, escapeHtml, renderAccordion, renderLayout } from '../src/template.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITE_BASE_URL = (process.env.SITE_URL || 'https://consentcheck-site.prashantprakul6.workers.dev').replace(/\/$/, '');

function buildSoftwareSchema(name, description, url, inLanguage) {
    return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Cloud / Web',
        inLanguage,
        description,
        url,
        offers: {
            '@type': 'Offer',
            price: '0.005',
            priceCurrency: 'USD',
        },
    };
}

function buildFaqSchema(faqs) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.a,
            },
        })),
    };
}

function renderSubpageBody(locale, page, localizedMeta, localeHomeHref) {
    const t = UI_TRANSLATIONS[locale.code] || UI_TRANSLATIONS.en;
    const related = SEO_PAGES.filter((p) => p.slug !== page.slug).slice(0, 3);
    const checklistHtml = page.checklist
        .map((item, idx) => `<li><span class="tag-square">${idx + 1}</span><span>${escapeHtml(item)}</span></li>`)
        .join('');

    const tableRowsHtml = page.tableRows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
        .join('');

    const relatedHtml = related
        .map((r) => {
            const rMeta = getLocalizedPageMeta(locale.code, r);
            return `
            <a href="${escapeHtml(localeHomeHref + r.slug)}/" class="box-card ${escapeHtml(r.cardColor)}" style="display:block;">
                <span class="card-kicker">${escapeHtml(r.eyebrow)}</span>
                <h3>${escapeHtml(rMeta.headline.replace(/\.$/, ''))}</h3>
                <p>${escapeHtml(rMeta.subhead)}</p>
            </a>`;
        })
        .join('');

    return `
    <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="${escapeHtml(localeHomeHref)}">${escapeHtml(t.homeCrumb)}</a> / <span>${escapeHtml(localizedMeta.headline.replace(/\.$/, ''))}</span>
        </nav>

        <section class="hero-card">
            <div class="hero-grid">
                <div>
                    <span class="hero-eyebrow">${escapeHtml(page.eyebrow)}</span>
                    <h1 class="hero-title">${escapeHtml(localizedMeta.headline)}</h1>
                    <div class="hero-strip">${escapeHtml(localizedMeta.subhead)}</div>
                    <div class="hero-cta-row">
                        <a href="${APIFY_ACTOR_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-yellow">
                            ${escapeHtml(t.runThisAudit)}
                        </a>
                        <a href="${escapeHtml(localeHomeHref)}" class="btn btn-white">
                            ${escapeHtml(t.backOverview)}
                        </a>
                    </div>
                </div>

                <form class="hero-launcher" data-audit-launcher data-apify-url="${APIFY_ACTOR_URL}">
                    <h2>${escapeHtml(t.launcherTitle)}</h2>
                    <label class="launcher-label" for="subpage-url-input">${escapeHtml(t.launcherLabel)}</label>
                    <input id="subpage-url-input" name="url" type="text" class="launcher-input" placeholder="https://yourwebsite.com" />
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
                <h2 class="section-title">${escapeHtml(page.checklistTitle)}</h2>
            </div>
            <div class="box-card" style="padding:0;">
                <ul class="checklist">${checklistHtml}</ul>
            </div>
        </section>

        <section class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(page.tableTitle)}</h2>
            </div>
            <div class="box-card">
                <div class="data-table-wrap">
                    <table class="data-table">
                        <thead>
                            <tr>${page.tableHeaders.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                        </thead>
                        <tbody>${tableRowsHtml}</tbody>
                    </table>
                </div>
            </div>
        </section>

        <section class="section-block">
            ${renderAccordion('FAQ — ' + localizedMeta.headline.replace(/\.$/, ''), page.faqs)}
        </section>

        <section class="section-block">
            <div class="section-header">
                <h2 class="section-title">${escapeHtml(t.relatedTitle)}</h2>
                <a href="${escapeHtml(localeHomeHref)}" class="section-link">${escapeHtml(t.allGuides)}</a>
            </div>
            <div class="grid-3">${relatedHtml}</div>
        </section>
    </div>`;
}

async function build() {
    await fs.rm(DIST_DIR, { recursive: true, force: true });
    await fs.mkdir(DIST_DIR, { recursive: true });

    const publicFiles = await fs.readdir(PUBLIC_DIR);
    for (const file of publicFiles) {
        await fs.copyFile(path.join(PUBLIC_DIR, file), path.join(DIST_DIR, file));
    }

    const sitemapUrls = [];

    for (const locale of LOCALES) {
        const t = UI_TRANSLATIONS[locale.code] || UI_TRANSLATIONS.en;
        const isRootLocale = locale.prefix === '';
        const localeDir = isRootLocale ? DIST_DIR : path.join(DIST_DIR, locale.code);
        await fs.mkdir(localeDir, { recursive: true });

        // Home page for this locale
        const homeAssetBase = isRootLocale ? './' : '../';
        const homeHref = './';
        const homeCanonicalPath = buildLocalePagePath(locale.prefix, '');
        const homeHtml = renderLayout({
            locale,
            slug: '',
            title: t.homeTitle,
            description: t.homeDesc,
            siteBaseUrl: SITE_BASE_URL,
            assetBase: homeAssetBase,
            localeHomeHref: homeHref,
            bodyHtml: renderHomeBody(locale, homeHref),
            structuredData: [
                buildSoftwareSchema(t.homeTitle, t.homeDesc, `${SITE_BASE_URL}${homeCanonicalPath}`, locale.code),
                buildFaqSchema(HOME_FAQS),
            ],
        });
        await fs.writeFile(path.join(localeDir, 'index.html'), homeHtml, 'utf8');
        sitemapUrls.push(`${SITE_BASE_URL}${homeCanonicalPath}`);

        // 11 programmatic SEO pages for this locale
        const subAssetBase = isRootLocale ? '../' : '../../';
        const subHomeHref = '../';
        for (const page of SEO_PAGES) {
            const pageDir = path.join(localeDir, page.slug);
            await fs.mkdir(pageDir, { recursive: true });
            const localizedMeta = getLocalizedPageMeta(locale.code, page);
            const canonicalPath = buildLocalePagePath(locale.prefix, page.slug);

            const pageHtml = renderLayout({
                locale,
                slug: page.slug,
                title: localizedMeta.title,
                description: localizedMeta.description,
                siteBaseUrl: SITE_BASE_URL,
                assetBase: subAssetBase,
                localeHomeHref: subHomeHref,
                bodyHtml: renderSubpageBody(locale, page, localizedMeta, subHomeHref),
                structuredData: [
                    buildSoftwareSchema(localizedMeta.title, localizedMeta.description, `${SITE_BASE_URL}${canonicalPath}`, locale.code),
                    buildFaqSchema(page.faqs),
                ],
            });
            await fs.writeFile(path.join(pageDir, 'index.html'), pageHtml, 'utf8');
            sitemapUrls.push(`${SITE_BASE_URL}${canonicalPath}`);
        }
    }

    const today = new Date().toISOString().slice(0, 10);
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${escapeHtml(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
    await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
    await fs.writeFile(
        path.join(DIST_DIR, 'robots.txt'),
        `User-agent: *\nAllow: /\nSitemap: ${SITE_BASE_URL}/sitemap.xml\n`,
        'utf8'
    );

    console.log(`Built ${sitemapUrls.length} localized static pages across ${LOCALES.length} languages into ${DIST_DIR}`);
}

build();
