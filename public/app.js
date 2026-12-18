document.addEventListener('DOMContentLoaded', () => {
    // Language switcher navigation
    document.querySelectorAll('[data-lang-switcher]').forEach((select) => {
        select.addEventListener('change', (e) => {
            const targetUrl = e.target?.value;
            if (targetUrl) {
                window.location.href = targetUrl;
            }
        });
    });

    // Mobile menu toggle
    const menuBtn = document.querySelector('[data-menu-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => {
            const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
            menuBtn.setAttribute('aria-expanded', String(!expanded));
            drawer.classList.toggle('is-open');
        });
    }

    // Accordion toggles
    document.querySelectorAll('[data-accordion-trigger]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.accordion-item');
            if (!item) return;
            const isOpen = item.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', String(isOpen));
            const icon = btn.querySelector('[data-acc-icon]');
            if (icon) icon.textContent = isOpen ? '−' : '+';
        });
    });

    // Sample audit tabs
    const tabButtons = document.querySelectorAll('[data-sample-tab]');
    const tabPanels = document.querySelectorAll('[data-sample-panel]');
    tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-sample-tab');
            tabButtons.forEach((b) => b.classList.remove('is-active'));
            tabPanels.forEach((p) => p.classList.remove('is-active'));
            btn.classList.add('is-active');
            const activePanel = document.querySelector(`[data-sample-panel="${target}"]`);
            if (activePanel) activePanel.classList.add('is-active');
        });
    });

    // Interactive Apify URL launcher form
    const launcherForm = document.querySelector('[data-audit-launcher]');
    if (launcherForm) {
        launcherForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = launcherForm.querySelector('input[name="url"]');
            const feedback = launcherForm.querySelector('[data-launcher-feedback]');
            const rawVal = (input?.value || '').trim();
            let validUrl = 'https://example.com';

            if (rawVal) {
                try {
                    const parsed = new URL(rawVal.startsWith('http') ? rawVal : `https://${rawVal}`);
                    validUrl = parsed.toString();
                } catch {
                    if (feedback) {
                        feedback.textContent = 'Enter a valid website URL such as https://example.com';
                    }
                    return;
                }
            }

            if (navigator.clipboard && validUrl) {
                navigator.clipboard.writeText(validUrl).catch(() => {});
            }
            if (feedback) {
                feedback.textContent = `Copied ${validUrl} — opening Apify Actor Console...`;
            }

            const targetHref = launcherForm.getAttribute('data-apify-url') || 'https://apify.com/baronvonwaffles/website-privacy-dpdp-gdpr-auditor';
            window.open(targetHref, '_blank', 'noopener,noreferrer');
        });
    }
});
