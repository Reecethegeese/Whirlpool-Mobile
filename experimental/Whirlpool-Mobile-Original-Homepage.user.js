// ==UserScript==
// @name         WP+ Original Homepage Logo Preview
// @namespace    wp-plus-preview
// @version      1.1
// @description  Keep the original forum index as the landing page, with WP+ dashboard available on demand
// @match        https://forums.whirlpool.net.au/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function(){
    'use strict';
    if(window.__wpOriginalHomepagePreview)return;
    window.__wpOriginalHomepagePreview=true;
    const bypass='wpmPublic_v1:wpDashboardOriginal_v1';
    const isIndex=()=>/^\/(?:forum\/?)?$/.test(location.pathname)&&!location.search;
    function closeDashboard(){
        const d=document.getElementById('wph-dashboard');
        if(d)d.hidden=true;
        document.documentElement?.classList.remove('wph-open');
    }
    // Suppress only the automatic opening on an index page load.
    // Once handled (or explicitly requested), the dashboard is free to open again.
    let pending=isIndex(), observer=null;
    function finish(){
        pending=false;
        observer?.disconnect();
    }
    function initial(){
        if(!pending)return;
        const d=document.getElementById('wph-dashboard');
        if(d&&!d.hidden&&document.documentElement?.classList.contains('wph-open')){
            closeDashboard();
            finish();
        }
    }
    if(pending){
        // Existing WP+ bypass works when this preview starts before the main suite.
        // The observer handles the opposite injection order.
        observer=new MutationObserver(initial);
        observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
        initial();
        if(pending){
            // Stop after startup so later intentional Home presses cannot be swallowed.
            const stop=()=>setTimeout(()=>{initial();finish();},1500);
            if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stop,{once:true});
            else stop();
        }
    }
    function brand(target){
        const a=target?.closest?.('a[href]');
        if(!a||a.closest('.reply,#wph-dashboard,#wpm-nav,#wpe-panel,#wpe-controls,.wpnd-menu,.wpnd-root'))return false;
        const labels=[a.textContent,a.getAttribute('aria-label'),a.getAttribute('title'),a.querySelector('img')?.alt]
          .map(t=>(t||'').replace(/\s+/g,' ').trim());
        if(!labels.some(t=>/^whirlpool$/i.test(t)))return false;
        const r=a.getBoundingClientRect();
        if(r.top+window.scrollY>180&&!a.closest('header,#header,#topbar,#top,.header,.topbar'))return false;
        try{
            const u=new URL(a.href,location.href);
            return ['forums.whirlpool.net.au','whirlpool.net.au','www.whirlpool.net.au'].includes(u.hostname)&&
                /^\/(?:forum\/?)?$/.test(u.pathname);
        }catch{return false;}
    }
    document.addEventListener('click',e=>{
        const t=e.target;
        if(t?.closest?.('#wpm-nav,#wpe-panel,#wph-settings,#wpe-controls')){
            if(pending){initial();finish();}
            return; // Never block WP+ Home or settings.
        }
        if(!brand(t)||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();e.stopImmediatePropagation();
        finish();
        if(isIndex()){closeDashboard();return;}
        try{sessionStorage.setItem(bypass,'1');}catch{}
        location.assign('https://forums.whirlpool.net.au/');
    },true);
})();
