// ==UserScript==
// @name Whirlpool+ Mobile - Avatar 52px Test
// @version 1.0.0
// @match https://forums.whirlpool.net.au/*
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Avatar-52px.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Avatar-52px.user.js
// @grant none
// @run-at document-start
// ==/UserScript==
(function () {
  'use strict';
  function install() {
    if (document.getElementById('wp-avatar-52px-test')) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;
    const style = document.createElement('style');
    style.id = 'wp-avatar-52px-test';
    style.textContent = 'html body .reply .wpm-avatar.wpad-active.wpad-active, html body .reply .wpcu-row .wpm-avatar.wpad-active.wpad-active { --wpad-size: 52px !important; width: 52px !important; height: 52px !important; min-width: 52px !important; max-width: 52px !important; min-height: 52px !important; max-height: 52px !important; flex: 0 0 52px !important; }';
    parent.appendChild(style);
  }
  if (document.documentElement) install();
  else document.addEventListener('DOMContentLoaded', install, {once: true});
})();
