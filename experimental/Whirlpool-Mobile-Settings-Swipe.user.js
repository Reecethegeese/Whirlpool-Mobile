// ==UserScript==
// @name Whirlpool+ Experimental — Settings Swipe Dismiss
// @version 1.0.0
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==
(function () {
    'use strict';
    if (window.__wpSettingsSwipeDismiss) return;
    window.__wpSettingsSwipeDismiss = true;

    const style = document.createElement('style');
    style.textContent = `
        #wpe-panel .wpe-box { overscroll-behavior-y: contain; }
        #wpe-panel .wpe-box > .wp-swipe-handle {
            display:flex!important; align-items:center!important;
            justify-content:center!important; width:100%!important;
            height:22px!important; padding:0!important;
            margin:-7px 0 6px!important; border:0!important;
            background:transparent!important; box-shadow:none!important;
            touch-action:none!important; cursor:pointer;
        }
        #wpe-panel .wp-swipe-handle::before {
            content:''; display:block; width:38px; height:4px;
            border-radius:5px; background:currentColor; opacity:.5;
        }
        #wpe-panel .wpe-box.wp-swipe-drag {
            transform:translateY(var(--wp-swipe-distance,0px))!important;
            transition:none!important;
        }
    `;
    (document.head || document.documentElement).append(style);

    function panel() {
        return document.getElementById('wpe-panel');
    }
    function mount() {
        const p = panel();
        const box = p?.querySelector('.wpe-box');
        if (!box || box.querySelector('.wp-swipe-handle')) return;
        const handle = document.createElement('button');
        handle.type = 'button';
        handle.className = 'wp-swipe-handle';
        handle.setAttribute('aria-label','Swipe down or tap to close settings');
        handle.addEventListener('click', () => { p.hidden = true; });
        box.prepend(handle);
    }

    let gesture = null;
    function reset(close = false) {
        const g = gesture;
        gesture = null;
        if (!g) return;
        g.box.classList.remove('wp-swipe-drag');
        g.box.style.removeProperty('--wp-swipe-distance');
        if (close) g.panel.hidden = true;
    }

    document.addEventListener('touchstart', e => {
        reset();
        if (e.touches.length !== 1) return;
        const p = panel();
        const box = p?.querySelector('.wpe-box');
        const target = e.target instanceof Element ? e.target : null;
        if (!p || p.hidden || !box || !target || !box.contains(target)) return;
        const handle = !!target.closest('.wp-swipe-handle');
        if (!handle && (
            box.scrollTop > 2 ||
            target.closest('button,a,input,textarea,select,label,summary,[contenteditable], [role="button"]')
        )) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed) return;
        const t = e.touches[0];
        gesture = { panel:p, box, id:t.identifier, x:t.clientX, y:t.clientY, dragging:false, distance:0 };
    }, {capture:true, passive:true});

    document.addEventListener('touchmove', e => {
        const g = gesture;
        if (!g) return;
        if (g.panel.hidden || e.touches.length !== 1 || g.box.scrollTop > 2) {
            reset(); return;
        }
        const t = Array.from(e.touches).find(t => t.identifier === g.id);
        if (!t) { reset(); return; }
        const dx = t.clientX - g.x;
        const dy = t.clientY - g.y;
        if (!g.dragging) {
            if (dy < -8 || Math.abs(dx) > Math.max(12,dy)) { reset(); return; }
            if (dy < 8) return;
            if (!e.cancelable) { reset(); return; }
            g.dragging = true;
            g.box.classList.add('wp-swipe-drag');
        }
        if (!e.cancelable) { reset(); return; }
        e.preventDefault();
        g.distance = Math.max(0,dy);
        g.box.style.setProperty('--wp-swipe-distance',Math.min(g.distance*.8,220)+'px');
    }, {capture:true, passive:false});

    document.addEventListener('touchend', e => {
        const g = gesture;
        if (!g) return;
        if (!Array.from(e.changedTouches).some(t => t.identifier === g.id)) return;
        if (g.dragging && e.cancelable) e.preventDefault();
        reset(g.dragging && g.distance >= 90);
    }, {capture:true, passive:false});
    document.addEventListener('touchcancel', () => reset(), {capture:true, passive:true});
    window.addEventListener('pagehide', () => reset());
    mount();
    if (document.body) {
        new MutationObserver(mount).observe(document.body,{childList:true});
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            mount();
            new MutationObserver(mount).observe(document.body,{childList:true});
        }, {once:true});
    }
})();
