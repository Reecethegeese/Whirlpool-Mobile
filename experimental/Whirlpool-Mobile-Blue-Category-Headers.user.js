// ==UserScript==
// @name         WP+ Blue Category Headers Preview
// @namespace    wp-plus-preview
// @version      1.2
// @description  Slightly lighter blue Recent Activity category headers with original shape
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpcb-style'))return;
    const style=document.createElement('style');
    style.id='wpcb-style';
    const row='html body table.wpcr-table tr.wpcr-category-row.wpcr-category-row.wpcr-category-row';
    style.textContent=
      row+'{background-color:#46508a!important;background-image:none!important;box-shadow:none!important;color:#f5f6ff!important;}' +
      row+'>:is(td,th){background-color:#46508a!important;background-image:none!important;box-shadow:none!important;color:#f5f6ff!important;text-shadow:none!important;}' +
      row+' :is(a,span,div,b,strong,em,i){background-color:transparent!important;background-image:none!important;color:#f5f6ff!important;text-shadow:none!important;}';
    (document.head||document.documentElement).appendChild(style);
})();
