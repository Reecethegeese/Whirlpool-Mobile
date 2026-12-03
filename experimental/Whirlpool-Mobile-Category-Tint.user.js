// ==UserScript==
// @name         WP+ Category Tint Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Subtle contrast for Recent Activity category headings
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpct-style'))return;
    const style=document.createElement('style');
    style.id='wpct-style';
    // Overlay the existing theme instead of forcing a fixed light background.
    // No geometry, font, links or spacing are changed.
    style.textContent=
      'html body table.wpcr-table tr.wpcr-category-row>td,html body table.wpcr-table tr.wpcr-category-row>th{box-shadow:inset 0 0 0 1000px rgba(84,104,145,.075),inset 0 -1px 0 rgba(84,104,145,.10)!important;}';
    (document.head||document.documentElement).appendChild(style);
})();
