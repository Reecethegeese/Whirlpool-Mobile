// ==UserScript==
// @name         WP+ Blue Category Headers Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Match Recent Activity category headers to Whirlpool's blue navigation bar
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpcb-style'))return;
    const style=document.createElement('style');
    style.id='wpcb-style';
    style.textContent=
      'html body table.wpcr-table tr.wpcr-category-row.wpcr-category-row,html body table.wpcr-table tr.wpcr-category-row.wpcr-category-row>td,html body table.wpcr-table tr.wpcr-category-row.wpcr-category-row>th{background-color:#3c4379!important;background-image:none!important;box-shadow:none!important;color:#f5f6ff!important;text-shadow:none!important;}' +
      'html body table.wpcr-table tr.wpcr-category-row.wpcr-category-row :is(a,span,div,b,strong,em,i){background-color:transparent!important;background-image:none!important;color:#f5f6ff!important;text-shadow:none!important;}';
    (document.head||document.documentElement).appendChild(style);
})();
