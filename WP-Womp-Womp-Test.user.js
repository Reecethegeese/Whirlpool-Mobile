// ==UserScript==
// @name        WP+ Womp Womp Sound Test
// @namespace   Whirlpool-Mobile
// @version     2.0.0
// @description Standalone sad trombone playback test
// @match       https://forums.whirlpool.net.au/*
// @updateURL   https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/WP-Womp-Womp-Test.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/WP-Womp-Womp-Test.user.js
// @grant       none
// @run-at      document-idle
// ==/UserScript==
(function () {
  'use strict';
  if (document.getElementById('wp-womp-test')) return;
  const audio = new Audio('https://www.myinstants.com/media/sounds/sadtrombone.swf.mp3');
  audio.volume = 0.8;
  const b = document.createElement('button');
  b.id = 'wp-womp-test';
  b.type = 'button';
  b.textContent = '🔊 Test Womp Womp';
  b.style.cssText = 'position:fixed;bottom:100px;right:15px;z-index:2147483647;background:#222;color:#fff;border:1px solid #777;border-radius:12px;padding:12px 16px;font-size:14px;cursor:pointer;';
  b.addEventListener('click', async () => {
    try {
      audio.currentTime = 0;
      await audio.play();
      b.textContent = '🔊 Test Womp Womp';
    } catch (e) {
      b.textContent = 'Playback failed — tap to retry';
      console.warn('WP+ sound test:', e);
    }
  });
  document.body.appendChild(b);
})();
