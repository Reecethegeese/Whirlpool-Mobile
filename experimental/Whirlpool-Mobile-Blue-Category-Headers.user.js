// ==UserScript==
// @name         WP+ Blue Category Headers Preview
// @namespace    wp-plus-preview
// @version      1.3
// @description  Slightly lighter blue Recent Activity category headers with explicitly square corners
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
    style.textContent+=row+','+row+'>:is(td,th),'+row+' :is(a,span,div,b,strong,em,i){border-radius:0!important;clip-path:none!important;-webkit-clip-path:none!important;mask:none!important;-webkit-mask:none!important;}';
    (document.head||document.documentElement).appendChild(style);
    function apply(){
        for(const r of document.querySelectorAll('table.wpcr-table tr.wpcr-category-row')){
            for(const e of [r,...r.querySelectorAll('td,th,a,span,div,b,strong,em,i')]){
                for(const [key,value] of [['border-radius','0px'],['clip-path','none'],['-webkit-clip-path','none'],['mask','none'],['-webkit-mask','none']]){
                    if(e.style.getPropertyValue(key)!==value||e.style.getPropertyPriority(key)!=='important')e.style.setProperty(key,value,'important');
                }
            }
        }
    }
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [0,250,500,1000,2500].forEach(ms=>setTimeout(schedule,ms));
})();
