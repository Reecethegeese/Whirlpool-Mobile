// ==UserScript==
// @name         WP+ Day Bubble Font Preview
// @namespace    wp-plus-preview
// @version      1.1
// @description  Roboto Medium lettering for Day Bubbles v1.6
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname))return;
    if(document.getElementById('wpdb-font-preview'))return;
    const style=document.createElement('style');
    style.id='wpdb-font-preview';
    style.textContent=`
      html body .wpdb-range .wpdb-day.wpdb-day {
        font-family: Roboto, system-ui, sans-serif !important;
        font-size: 11.5px !important;
        font-weight: 500 !important;
      }
      html body .wpdb-range .wpdb-day.wpdb-day.wpdb-selected {
        font-weight: 700 !important;
      }
    `;
    (document.head||document.documentElement).append(style);
})();
