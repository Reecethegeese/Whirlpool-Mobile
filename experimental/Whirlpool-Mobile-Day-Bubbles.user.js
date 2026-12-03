// ==UserScript==
// @name         WP+ Recent Activity Day Bubbles Preview
// @namespace    wp-plus-preview
// @version      1.4
// @description  Compact rounded day-range selectors on Recent Activity
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname))return;
    if(document.getElementById('wpdb-style'))return;
    const style=document.createElement('style');
    style.id='wpdb-style';
    style.textContent=
      'html body .wpdb-range{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:3px!important;width:100%!important;max-width:100%!important;vertical-align:middle!important;font:500 11px/1.3 system-ui,sans-serif!important;padding:4px 0!important;margin:0!important;box-sizing:border-box!important;}' +
      'html body .wpdb-range .wpdb-day{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;min-width:20px!important;min-height:24px!important;padding:3px 4px!important;margin:0!important;border:1px solid #80808055!important;border-radius:999px!important;background:rgba(128,128,128,.09)!important;text-decoration:none!important;text-shadow:none!important;white-space:nowrap!important;font:500 11px/1 system-ui,sans-serif!important;font-variant-numeric:tabular-nums!important;}' +
      'html body .wpdb-range .wpdb-day.wpdb-selected{border-color:currentColor!important;background:rgba(128,128,128,.22)!important;background:color-mix(in srgb,currentColor 14%,transparent)!important;font-weight:750!important;}' +
      'html body .wpdb-range .wpdb-day:active{background:rgba(128,128,128,.25)!important;}' +
      'html body .wpdb-range .wpdb-day:focus-visible{outline:2px solid currentColor!important;outline-offset:1px!important;}';
    (document.head||document.documentElement).append(style);
    const days=['1','3','7','14','30','60','120'];
    const clean=t=>(t||'').replace(/[()\s\u00a0]/g,'');
    const expected='Last'+days.join('')+'days';
    function find(){
        for(const a of document.querySelectorAll('a[href]')){
            if(!days.includes(clean(a.textContent))||a.closest('#wpe-panel,#wph-dashboard,#wpm-nav,.reply,.wpdb-range'))continue;
            for(let p=a.parentElement,i=0;p&&i<5;p=p.parentElement,i++){
                if(p===document.body||p.matches('table,tr,tbody,thead,tfoot,main,section')||
                    p.querySelector('button,input,select,textarea,form,table,img,svg'))break;
                if(clean(p.textContent).toLowerCase()===expected.toLowerCase())return p;
            }
        }
        return null;
    }
    function apply(){
        if(document.querySelector('.wpdb-range'))return;
        const host=find();
        if(!host)return;
        const links=[...host.querySelectorAll('a[href]')];
        const map=new Map();
        for(const a of links){
            const n=clean(a.textContent);
            if(!days.includes(n)||map.has(n))return;
            map.set(n,a);
        }
        if(map.size<6||map.size>7)return;
        // Preserve the original URLs and anchor nodes. No new requests or handlers.
        let selected=days.find(n=>!map.has(n));
        if(!selected){
            const marked=links.filter(a=>
                a.matches('[aria-current]:not([aria-current="false"]),.current,.selected,.active,b a,strong a')||
                a.querySelector('b,strong')||
                parseInt(getComputedStyle(a).fontWeight,10)>=600);
            if(marked.length===1)selected=clean(marked[0].textContent);
        }
        const range=document.createElement('span');
        range.className='wpdb-range';
        range.style.setProperty('display','flex','important');
        range.style.setProperty('width','100%','important');
        range.style.setProperty('justify-content','center','important');
        range.style.setProperty('margin','0','important');
        // If the selector is nested inside a dedicated cell, give its wrapper
        // the full available width without altering adjacent reply columns.
        const cell=host.closest('td,th');
        if(cell&&clean(cell.textContent).toLowerCase()===expected.toLowerCase()){
            cell.style.setProperty('text-align','center','important');
            for(let p=host;p&&p!==cell;p=p.parentElement){
                if(clean(p.textContent).toLowerCase()!==expected.toLowerCase())break;
                p.style.setProperty('display','block','important');
                p.style.setProperty('width','100%','important');
                p.style.setProperty('box-sizing','border-box','important');
            }
        }
        range.setAttribute('role','group');
        range.setAttribute('aria-label','Recent activity date range');
        for(const n of days){
            const a=map.get(n)||document.createElement('span');
            // Parentheses are only decoration; preserve any nested link markup if possible.
            if(clean(a.textContent)===n&&a.textContent.trim()!==n){
                const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
                let node;
                while((node=walker.nextNode()))node.nodeValue=node.nodeValue.replace(/[()]/g,'');
            }
            if(!map.has(n))a.textContent=n;
            a.append(document.createTextNode('d'));
            a.classList.add('wpdb-day');
            if(n===selected){a.classList.add('wpdb-selected');if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','true');}
            if(!a.hasAttribute('aria-label'))a.setAttribute('aria-label','Last '+n+(n==='1'?' day':' days'));
            range.append(a);
        }
        host.replaceChildren(range);
    }
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [0,100,350,800,1500].forEach(ms=>setTimeout(schedule,ms));
})();
