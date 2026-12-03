// ==UserScript==
// @name         WP+ Original Homepage Logo Preview
// @namespace    wp-plus-preview
// @version      1.2
// @description  Separate native forum homepage from the WP+ dashboard
// @match        https://forums.whirlpool.net.au/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function(){
    'use strict';
    if(window.__wpOriginalHomepageV12)return;
    window.__wpOriginalHomepageV12=true;
    const bypass='wpmPublic_v1:wpDashboardOriginal_v1';
    const indexPath=p=>/^\/(?:forum\/?)?$/.test(p);
    const nativeIndex=indexPath(location.pathname)&&
        (!location.search||new URLSearchParams(location.search).has('wp-original'));
    let native=nativeIndex;
    let observer=null;
    let style=null;
    function root(){return document.documentElement;}
    function suppress(){
        if(!native||!root())return;
        if(!style){
            style=document.createElement('style');
            style.id='wpor-native-index';
            style.textContent='html #wph-dashboard{display:none!important}';
            (document.head||root()).append(style);
        }
        const d=document.getElementById('wph-dashboard');
        if(d&&!d.hidden)d.hidden=true;
        if(root().classList.contains('wph-open'))root().classList.remove('wph-open');
    }
    function allowDashboard(){
        native=false;
        observer?.disconnect();
        style?.remove();style=null;
    }
    if(nativeIndex){
        // Set the exact startup bypass consumed by the public beta.
        try{sessionStorage.setItem(bypass,'1');}catch{}
        observer=new MutationObserver(suppress);
        observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
        suppress();
    }
    function isBrand(t){
        const a=t?.closest?.('a[href]');
        if(!a||a.closest('.reply,#wph-dashboard,#wpm-nav,#wpe-panel,#wpe-controls,.wpnd-menu,.wpnd-root'))return false;
        const labels=[a.textContent,a.getAttribute('aria-label'),a.getAttribute('title'),a.querySelector('img')?.alt]
            .map(x=>(x||'').replace(/\s+/g,' ').trim());
        const r=a.getBoundingClientRect();
        const inHeader=!!a.closest('header,#header,#topbar,#top,.header,.topbar');
        if(!inHeader&&r.top+window.scrollY>120)return false;
        if(r.width<=0||r.height<=0)return false;
        try{
            const u=new URL(a.href,location.href);
            if(!['forums.whirlpool.net.au','whirlpool.net.au','www.whirlpool.net.au'].includes(u.hostname)||!indexPath(u.pathname)||u.hash)return false;
            return labels.some(t=>/^whirlpool(?:\s+(?:home|forums?))?$/i.test(t))||
                (inHeader&&/logo|brand/i.test(a.id+' '+a.className));
        }catch{return false;}
    }
    // Capture on window, before native or WP+ element click handlers.
    window.addEventListener('click',e=>{
        const t=e.target;
        if(t?.closest?.('#wpm-nav,#wph-settings,#wpe-panel,#wpe-controls')){
            // Explicit WP+ actions are allowed to open the dashboard.
            if(native)allowDashboard();
            return;
        }
        if(!isBrand(t)||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(nativeIndex){
            const d=document.getElementById('wph-dashboard');if(d)d.hidden=true;
            root()?.classList.remove('wph-open');
            return;
        }
        try{sessionStorage.setItem(bypass,'1');}catch{}
        // isHome() in the public beta explicitly excludes URLs with a query.
        location.assign('https://forums.whirlpool.net.au/?wp-original=1');
    },true);
})();
