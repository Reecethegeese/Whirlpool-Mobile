// ==UserScript==
// @name Whirlpool+ Installer Test (NOT the real WP+)
// @version 1.0.0
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==

(function () {
    'use strict';
    if (location.hostname !== 'forums.whirlpool.net.au') return;
    const id = 'wp-installer-test-v1';
    if (document.getElementById(id)) return;
    const panel = document.createElement('div');
    panel.id = id;
    panel.style.cssText = 'position:fixed;top:64px;left:8px;right:8px;z-index:2147483647;padding:10px;border-radius:10px;background:#315b9e;color:white;font:600 14px/1.4 sans-serif;box-shadow:0 2px 8px #0005;';
    panel.textContent = 'Installer test v1 is running. ';
    const link = document.createElement('a');
    link.href = 'https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/installer-test/v2/Whirlpool-Mobile-Installer-Test.user.js';
    link.textContent = 'Install mock update v2';
    link.style.cssText = 'color:white;text-decoration:underline;';
    panel.append(link);
    document.body.append(panel);
})();
