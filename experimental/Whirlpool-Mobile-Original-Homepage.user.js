// ==UserScript==
// @name         WP+ Original Homepage Logo Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Open the original forum index when tapping the Whirlpool logo
// @match        https://forums.whirlpool.net.au/*
// @grant        none
// @run-at       document-start
// ==/UserScript==
(function(){
    'use strict';
    const bypass='wpmPublic_v1:wpDashboardOriginal_v1';
    function isIndex(){
        return /^\/(?:forum\/?)?$/.test(location.pathname)&&!location.search;
    }
    function logoLink(target){
        const a=target?.closest?.('a[href]');
        if(!a||a.closest('.reply,#wph-dashboard,#wpm-nav,#wpe-panel,#wpe-controls,.wpnd-menu,.wpnd-root'))return null;
        let u;
        try{u=new URL(a.href,location.href);}catch{return null;}
        if(!['forums.whirlpool.net.au','whirlpool.net.au','www.whirlpool.net.au'].includes(u.hostname)||
           !/^\/(?:forum\/?)?$/.test(u.pathname)||u.search||u.hash)return null;
        const names=[a.textContent,a.getAttribute('aria-label'),a.getAttribute('title'),a.querySelector('img')?.alt]
            .map(s=>(s||'').replace(/\s+/g,' ').trim());
        if(!names.some(n=>/^whirlpool$/i.test(n)))return null;
        // Limit to the top-of-page brand, not similarly named forum links.
        const r=a.getBoundingClientRect();
        if(!a.closest('header,#header,#topbar,#top,.header,.topbar')&&r.top+window.scrollY>180)return null;
        return a;
    }
    document.addEventListener('click',e=>{
        if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!logoLink(e.target))return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if(isIndex()){
            const dashboard=document.getElementById('wph-dashboard');
            if(dashboard)dashboard.hidden=true;
            document.documentElement.classList.remove('wph-open');
            return;
        }
        // Use the same one-navigation bypass as WP+'s Original Whirlpool button.
        try{
            sessionStorage.setItem(bypass,'1');
            location.assign('https://forums.whirlpool.net.au/');
        }catch{
            location.assign('https://forums.whirlpool.net.au/?wp-original=1');
        }
    },true);
})();
