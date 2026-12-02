// ==UserScript==
// @name Whirlpool+ Installer Test (NOT the real WP+)
// @version 2.0.0
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==

(function () {
    'use strict';
    if (location.hostname !== 'forums.whirlpool.net.au') return;
    const id = 'wp-installer-test-v2';
    if (document.getElementById(id)) return;
    const panel = document.createElement('div');
    panel.id = id;
    panel.style.cssText = 'position:fixed;top:120px;left:8px;right:8px;z-index:2147483647;padding:10px;border-radius:10px;background:#166534;color:white;font:600 14px/1.4 sans-serif;box-shadow:0 2px 8px #0005;';
    panel.textContent = 'Installer test v2 is running. ';
    document.body.append(panel);
})();
