// ==UserScript==
// @name         WP+ Left Pin Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Align Recent Activity pins on the left
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';
    if (!/^\/user\/\d+\/?$/.test(location.pathname)) return;
    const style = document.createElement('style');
    style.textContent = `
        html body .wplp-cell {
            position: relative !important;
            padding-left: calc(var(--wplp-base, 8px) + 22px) !important;
        }
        html body .wplp-cell .wpa-thread-links {
            position: static !important;
        }
        html body .wplp-cell button.wph-pin.wplp-pin[data-wph-pin] {
            position: absolute !important;
            left: var(--wplp-base, 8px) !important;
            top: var(--wplp-top, 8px) !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 20px !important;
            height: 22px !important;
            min-width: 0 !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: transparent !important;
            opacity: 0.7;
            z-index: 1;
        }
        html body .wplp-cell button.wplp-pin svg {
            width: 12px !important;
            height: 12px !important;
            min-width: 0 !important;
            min-height: 0 !important;
        }
        html body .wplp-cell button.wplp-pin[aria-pressed="true"] {
            opacity: 1;
            color: #a67d2d !important;
        }
        html body .wplp-cell button.wplp-pin:active {
            opacity: 1;
        }
    `;
    (document.head || document.documentElement).appendChild(style);
    function apply() {
        document.querySelectorAll('button.wph-pin[data-wph-pin]').forEach(pin => {
            const row = pin.closest('tr, li');
            if (!row || row.closest('#wph-dashboard')) return;
            const id = pin.dataset.wphPin;
            const title = [...row.querySelectorAll('a[href]')].find(a => {
                try {
                    const url = new URL(a.href);
                    return url.pathname.replace(/\/$/, '') === '/thread/' + id &&
                        a.textContent.trim().length >= 3 &&
                        !/^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(a.textContent.trim());
                } catch { return false; }
            });
            if (!title) return;
            const cell = title.closest('td') || title.parentElement;
            if (!cell || !cell.contains(pin)) return;
            if (!cell.classList.contains('wplp-cell')) {
                const padding = parseFloat(getComputedStyle(cell).paddingLeft) || 0;
                cell.style.setProperty('--wplp-base', padding + 'px');
                cell.classList.add('wplp-cell');
            }
            pin.classList.add('wplp-pin');
            const firstLine = title.getClientRects()[0];
            if (!firstLine) return;
            const bounds = cell.getBoundingClientRect();
            const top = Math.max(0, firstLine.top - bounds.top - cell.clientTop + (firstLine.height - 22) / 2);
            pin.style.setProperty('--wplp-top', top + 'px');
        });
    }
    let frame = 0;
    function schedule() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            apply();
        });
    }
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    [0, 100, 350, 800, 1500, 2500].forEach(ms => setTimeout(schedule, ms));
})();
