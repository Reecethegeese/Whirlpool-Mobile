// ==UserScript==
// @name         mWP External Quote Preview
// @namespace    https://github.com/Reecethegeese/Whirlpool-Mobile
// @version      1.0.0
// @description  Insert Whirlpool external quotes visibly into the post editor so you can position them before posting.
// @match        https://forums.whirlpool.net.au/*
// @match        https://forums.whirlpool.net.au/forum/*
// @match        https://forums.whirlpool.net.au/thread/*
// @match        https://forums.whirlpool.net.au/archive/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
    'use strict';

    if (window.__mwpExternalQuotePreview) return;
    window.__mwpExternalQuotePreview = true;

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    function findQuoteField() {
        return $$('textarea').find(el => {
            const marker = [el.id, el.name, el.placeholder, el.getAttribute('aria-label')].join(' ');
            return /paste external quotes|external quotes|quotify/i.test(marker) &&
                !el.disabled && !el.readOnly && el.getClientRects().length;
        });
    }

    function findPostEditor(quoteField) {
        const form = quoteField.form || quoteField.closest('form');
        const candidates = $$('textarea', form || document).filter(el =>
            el !== quoteField && !el.disabled && !el.readOnly && el.getClientRects().length
        );
        const editor = candidates
            .filter(el => el.getBoundingClientRect().height >= 90)
            .sort((a, b) => {
                const x = a.getBoundingClientRect();
                const y = b.getBoundingClientRect();
                return (y.width * y.height) - (x.width * x.height);
            })[0];
        return editor || null;
    }

    function insertAtCursor(editor, value) {
        const start = Number.isInteger(editor.selectionStart) ? editor.selectionStart : editor.value.length;
        const end = Number.isInteger(editor.selectionEnd) ? editor.selectionEnd : start;
        editor.setRangeText(value, start, end, 'end');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        editor.dispatchEvent(new Event('change', { bubbles: true }));
        editor.focus();
    }

    function setup() {
        const quoteField = findQuoteField();
        if (!quoteField || quoteField.dataset.mwpQuotePreviewReady) return;
        const editor = findPostEditor(quoteField);
        if (!editor) return;

        quoteField.dataset.mwpQuotePreviewReady = '1';

        const wrap = document.createElement('div');
        wrap.id = 'mwp-external-quote-preview-controls';
        wrap.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:7px 0;font:13px system-ui,sans-serif;';

        const insert = document.createElement('button');
        insert.type = 'button';
        insert.textContent = 'Insert quote into post';
        insert.style.cssText = 'padding:7px 11px;border:1px solid #888;border-radius:6px;background:#f5f5f5;color:#222;font-weight:600;';

        const hint = document.createElement('span');
        hint.textContent = 'The quote will appear at the editor cursor and stay editable.';
        hint.style.cssText = 'color:inherit;opacity:.8;';

        insert.addEventListener('click', () => {
            const raw = quoteField.value.trim();
            if (!raw) {
                hint.textContent = 'Paste some text into the Quotify box first.';
                return;
            }

            // Whirlpool external-source quote syntax renders orange after posting.
            const quote = "['" + raw + "']";
            const start = Number.isInteger(editor.selectionStart) ? editor.selectionStart : editor.value.length;
            const end = Number.isInteger(editor.selectionEnd) ? editor.selectionEnd : start;
            const before = editor.value.slice(0, start);
            const after = editor.value.slice(end);
            const prefix = before && !before.endsWith('\n') ? '\n\n' : '';
            const suffix = after && !after.startsWith('\n') ? '\n\n' : '';
            insertAtCursor(editor, prefix + quote + suffix);

            // Clear the native Quotify field so Whirlpool does not append a duplicate on submit.
            quoteField.value = '';
            quoteField.dispatchEvent(new Event('input', { bubbles: true }));
            quoteField.dispatchEvent(new Event('change', { bubbles: true }));
            hint.textContent = 'Inserted. You can move or edit the quote directly in the post.';
        });

        wrap.append(insert, hint);
        quoteField.insertAdjacentElement('afterend', wrap);
    }

    setup();
    const observer = new MutationObserver(setup);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
})();
