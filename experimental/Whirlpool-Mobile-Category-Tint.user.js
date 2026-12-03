// ==UserScript==
// @name         WP+ Category Tint Preview
// @namespace    wp-plus-preview
// @version      1.1
// @description  Solid neutral contrast for Recent Activity category headings
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpct-style'))return;
    const style=document.createElement('style');
    style.id='wpct-style';
    // Use a flat neutral grey, with a darker alternative for WP+ dark themes.
    // No geometry, typography, links or spacing are changed.
    style.textContent=
      'html body table.wpcr-table tr.wpcr-category-row,html body table.wpcr-table tr.wpcr-category-row>td,html body table.wpcr-table tr.wpcr-category-row>th{background-color:#bfc1c5!important;background-color:light-dark(#bfc1c5,#383c43)!important;background-image:none!important;box-shadow:none!important;}';
    (document.head||document.documentElement).appendChild(style);
})();
