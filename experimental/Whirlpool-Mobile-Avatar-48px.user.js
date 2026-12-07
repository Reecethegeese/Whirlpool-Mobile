// ==UserScript==
// @name Whirlpool+ Mobile - Avatar 48px Test
// @version 1.0.1
// @match https://forums.whirlpool.net.au/*
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Avatar-48px.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Avatar-48px.user.js
// @grant none
// @run-at document-start
// ==/UserScript==
(function () {
  'use strict';
  const css = 'html body .reply .wpm-avatar.wpad-active { --wpad-size: 52px !important; }';
  function install() {
    if (document.getElementById('wp-avatar-48px-test')) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;
    const style = document.createElement('style');
    style.id = 'wp-avatar-48px-test';
    style.textContent = css;
    parent.appendChild(style);
  }
  if (document.documentElement) install();
  else document.addEventListener('DOMContentLoaded', install, {once: true});
})();
