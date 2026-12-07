// ==UserScript==
// @name Whirlpool+ Mobile - Compact Header Spacing Preview
// @version 1.0.0
// @description Tighten vertical spacing in illustrated post headers without changing avatar or button sizes.
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Compact-Header-Spacing.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Compact-Header-Spacing.user.js
// ==/UserScript==
(function(){
  'use strict';
  if(window.__wpCompactHeaderSpacingPreview)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpCompactHeaderSpacingPreview=true;
  const style=document.createElement('style');
  style.id='wpm-compact-header-spacing-preview';
  style.textContent=`
    html body .reply .wpcu-row:has(> .wpm-avatar.wpad-active) {
      row-gap:2px!important;
    }
    html body .reply .replyuser:has(.wpcu-row > .wpm-avatar.wpad-active),
    html body .reply .replyuser-inner:has(.wpcu-row > .wpm-avatar.wpad-active) {
      padding-top:1px!important;
      padding-bottom:1px!important;
    }
    html body .reply .wpcu-row .wpm-mod-stack {
      row-gap:2px!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
})();
