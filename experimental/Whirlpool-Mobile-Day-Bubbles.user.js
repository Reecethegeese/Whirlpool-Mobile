// ==UserScript==
// @name         WP+ Recent Activity Day Bubbles Preview
// @namespace    wp-plus-preview
// @version      1.13
// @description  Rounded day-range selectors with integrated Roboto Medium lettering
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
      'html body .wpdb-range{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:4px!important;width:100%!important;max-width:100%!important;vertical-align:middle!important;font:500 11px/1.3 system-ui,sans-serif!important;padding:4px 0!important;margin:0!important;box-sizing:border-box!important;}' +
      'html body .wpdb-range .wpdb-day{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;max-width:24px!important;max-height:24px!important;flex:0 0 24px!important;padding:0!important;margin:0!important;border:1px solid #3c4377!important;border-radius:999px!important;background:rgba(128,128,128,.09)!important;text-decoration:none!important;text-shadow:none!important;white-space:nowrap!important;font:400 9px/1 Roboto,system-ui,sans-serif!important;font-variant-numeric:tabular-nums!important;}' +
      'html body .wpdb-range .wpdb-day.wpdb-selected{border-color:#3c4377!important;background:rgba(128,128,128,.22)!important;background:color-mix(in srgb,currentColor 14%,transparent)!important;font-weight:500!important;}' +
      'html body .wpdb-range .wpdb-unit{font:400 9px/1 Roboto,system-ui,sans-serif!important;color:inherit!important;white-space:nowrap!important;margin:0 0 0 2px!important;padding:0!important;}' +
      'html body .wpdb-range .wpdb-prefix{font:400 9px/1 Roboto,system-ui,sans-serif!important;color:inherit!important;white-space:nowrap!important;margin:0 2px 0 0!important;padding:0!important;}' +
      'html body .wpdb-range .wpdb-day:active{background:rgba(128,128,128,.25)!important;}' +
      'html body .wpdb-range .wpdb-day:focus-visible{outline:2px solid currentColor!important;outline-offset:1px!important;}';
    style.textContent+='html body .wpdb-reply-heading,html body .wpdb-reply-heading *{font-size:8px!important;line-height:1.2!important;font-weight:700!important;text-align:center!important;text-size-adjust:none!important;-webkit-text-size-adjust:none!important;}';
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
    function fitReplyHeadings(range){
        if(!range)return;
        const row=range.closest('tr');
        const combined=!!row&&[...row.cells].some(c=>c.classList.contains('wpco-heading')||clean(c.textContent).toLowerCase()==='totalyours');
        const wanted=combined?['totalyours','last']:['totalreplies','userreplies','last'];
        const kind=c=>c.classList.contains('wpco-heading')?'totalyours':clean(c.textContent).toLowerCase();
        let cells=row?[...row.cells].filter(c=>wanted.includes(kind(c))):[];
        if(cells.length!==wanted.length){
            // Some mobile layouts use divs rather than native table cells.
            for(let p=range.parentElement,i=0;p&&p!==document.body&&i<5;p=p.parentElement,i++){
                const candidates=[...p.querySelectorAll('th,td,div,span')].filter(e=>
                    !e.contains(range)&&wanted.includes(clean(e.textContent).toLowerCase())&&
                    ![...e.children].some(c=>wanted.includes(clean(c.textContent).toLowerCase())));
                if(candidates.length===wanted.length&&new Set(candidates.map(kind)).size===wanted.length){
                    cells=candidates;break;
                }
            }
        }
        if(cells.length!==wanted.length||new Set(cells.map(kind)).size!==wanted.length)return;
        // Keep a shared size approximately 15% below v1.5's 9.5px.
        // Explicit sizing also avoids different inherited sizes on nested labels.
        const size='8px';
        for(const c of cells){
            if(c.matches('td,th')){
                c.style.setProperty('padding-left','2px','important');
                c.style.setProperty('padding-right','2px','important');
                c.style.setProperty('vertical-align','middle','important');
            }
            c.classList.add('wpdb-reply-heading');
            for(const e of [c,...c.querySelectorAll('*')]){
                e.style.setProperty('font-size',size,'important');
                e.style.setProperty('font-weight','700','important');
                e.style.setProperty('line-height','1.2','important');
                e.style.setProperty('white-space','normal','important');
                e.style.setProperty('letter-spacing','normal','important');
                e.style.setProperty('text-align','center','important');
            }
        }
    }
    function apply(){
        const existing=document.querySelector('.wpdb-range');
        if(existing){fitReplyHeadings(existing);return;}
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
        const prefix=document.createElement('span');
        prefix.className='wpdb-prefix';
        prefix.textContent='Last';
        prefix.setAttribute('aria-hidden','true');
        range.append(prefix);
        for(const n of days){
            const a=map.get(n)||document.createElement('span');
            // Parentheses are only decoration; preserve any nested link markup if possible.
            if(clean(a.textContent)===n&&a.textContent.trim()!==n){
                const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
                let node;
                while((node=walker.nextNode()))node.nodeValue=node.nodeValue.replace(/[()]/g,'');
            }
            if(!map.has(n))a.textContent=n;
            a.classList.add('wpdb-day');
            if(n===selected){a.classList.add('wpdb-selected');if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','true');}
            if(!a.hasAttribute('aria-label'))a.setAttribute('aria-label','Last '+n+(n==='1'?' day':' days'));
            range.append(a);
        }
        const unit=document.createElement('span');
        unit.className='wpdb-unit';
        unit.textContent='days';
        unit.setAttribute('aria-hidden','true');
        range.append(unit);
        host.replaceChildren(range);
        fitReplyHeadings(range);
    }
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    window.addEventListener('resize',schedule);
    apply();
    [100,350,800,1500].forEach(ms=>setTimeout(schedule,ms));
})();
