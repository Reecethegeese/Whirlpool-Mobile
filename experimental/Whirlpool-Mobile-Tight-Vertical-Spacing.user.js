// ==UserScript==
// @name         WP+ Tight Vertical Spacing Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Optional tighter Recent Activity rows alongside Compact Recent Activity v1.3
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpvs-style'))return;
    const style=document.createElement('style');
    style.id='wpvs-style';
    style.textContent=
      'html body table.wpcr-table tr.wpcr-row>td{padding-top:4px!important;padding-bottom:4px!important;min-height:0!important;}' +
      'html body table.wpcr-table tr.wpcr-row .wpcr-stack{gap:0!important;row-gap:0!important;}' +
      'html body table.wpcr-table tr.wpcr-row .wpcr-total,html body table.wpcr-table tr.wpcr-row .wpcr-total *,html body table.wpcr-table tr.wpcr-row .wpcr-user,html body table.wpcr-table tr.wpcr-row .wpcr-user *{line-height:1.05!important;margin-top:0!important;margin-bottom:0!important;}' +
      'html body table.wpcr-table tr.wpcr-row{margin-top:0!important;margin-bottom:0!important;}';
    (document.head||document.documentElement).appendChild(style);
    // A table may use native border-spacing for row gaps. Preserve the
    // horizontal value and only reduce the vertical component if necessary.
    function apply(){
        for(const table of document.querySelectorAll('table.wpcr-table')){
            if(table.dataset.wpvsSpacing==='1')continue;
            const css=getComputedStyle(table);
            const parts=css.borderSpacing.split(/\s+/);
            const x=parseFloat(parts[0]),y=parseFloat(parts[1]||parts[0]);
            if(css.borderCollapse==='separate'&&Number.isFinite(x)&&Number.isFinite(y)&&y>1){
                table.style.setProperty('border-spacing',x+'px '+Math.max(1,y-1)+'px','important');
            }
            table.dataset.wpvsSpacing='1';
        }
    }
    let frame=0;
    function schedule(){
        if(frame)return;
        frame=requestAnimationFrame(()=>{frame=0;apply();});
    }
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [0,250,500,1000,2500].forEach(ms=>setTimeout(schedule,ms));
})();
