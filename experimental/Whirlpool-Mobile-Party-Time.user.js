// ==UserScript==
// @name Whirlpool+ Experimental - Party Time
// @version 2.0.1
// @description Personal inbox HERO celebration for newly detected unread Whims; tap banner to open Whims; no background requests.
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Party-Time.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Party-Time.user.js
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==
(function(){
    'use strict';
    if(window.__wpPartyTime)return;
    window.__wpPartyTime=true;
    const key='wpInboxHero_v1:unread';
    const colors=['#ff367e','#f9c52f','#31b9ff','#32dba0','#a16aff','#ff8133'];
    const rand=(a,b)=>a+Math.random()*(b-a);
    let overlay=null, cleanup=0, debounce=0;
    const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function celebrate(message){
        if(document.hidden)return;
        clearTimeout(cleanup);
        if(overlay)overlay.remove();
        const root=document.createElement('div');
        overlay=root;root.id='wp-party-overlay';
        // The banner is interactive; decorative children are hidden individually.
        root.style.cssText='position:fixed!important;inset:0!important;overflow:hidden!important;pointer-events:none!important;z-index:2147483646!important;contain:strict!important;';
        const glow=document.createElement('div');
        glow.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 20%,rgba(255,189,46,.36) 100%);box-shadow:inset 0 0 70px rgba(255,90,160,.3);';
        glow.setAttribute('aria-hidden','true');
        root.append(glow);
        const banner=document.createElement('a');
        const menu=document.getElementById('menu_whim');
        const link=menu?.matches('a[href]')?menu:menu?.querySelector('a[href]');
        let destination=new URL('/forum/1',location.origin);
        if(link){try{const u=new URL(link.href,location.href);if(u.origin===location.origin&&/^\/forum\/1\/?$/.test(u.pathname))destination=u;}catch{}}
        banner.href=destination.href;
        banner.setAttribute('aria-label',message+' — open private messages');
        banner.title='Open private messages';
        banner.textContent=message;
        banner.style.cssText='position:absolute;top:18%;left:50%;transform:translateX(-50%);max-width:88%;width:max-content;box-sizing:border-box;padding:14px 20px;border:2px solid #ffd45e;border-radius:20px;background:#25203a;color:#fff;font:800 20px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px #0005;pointer-events:auto!important;cursor:pointer;text-decoration:none!important;z-index:2;touch-action:manipulation;';
        root.append(banner);
        document.body.append(root);
        if(!reduced()&&typeof root.animate==='function'){
            glow.animate([{opacity:.2},{opacity:1,offset:.25},{opacity:0}],{duration:4200,fill:'forwards'});
            banner.animate([{opacity:0,transform:'translate(-50%, -25px) scale(.8)'},{opacity:1,transform:'translate(-50%, 0) scale(1.05)',offset:.12},{opacity:1,transform:'translate(-50%, 0) scale(1)',offset:.8},{opacity:0,transform:'translate(-50%, -15px)'}],{duration:4200,fill:'forwards'});
            for(let i=0;i<100;i++){
                const p=document.createElement('span');
                p.style.cssText='position:absolute;top:-25px;left:'+rand(0,100)+'%;width:'+rand(5,11)+'px;height:'+rand(8,17)+'px;background:'+colors[i%colors.length]+';border-radius:'+(i%4===0?'50%':'2px')+';';
                p.setAttribute('aria-hidden','true');
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+rand(-150,150)+'px,110vh) rotate('+rand(-950,950)+'deg)',opacity:.8,offset:.88},{opacity:0,transform:'translate('+rand(-150,150)+'px,120vh) rotate(900deg)'}],{duration:rand(2300,3900),delay:rand(0,300),fill:'both',easing:'linear'});
            }
            for(let i=0;i<16;i++){
                const p=document.createElement('span');
                p.textContent=i%3===0?'🥳':i%3===1?'🎈':'🎉';
                p.style.cssText='position:absolute;bottom:-80px;left:'+rand(0,93)+'%;font-size:'+rand(28,54)+'px;line-height:1;filter:drop-shadow(0 3px 4px #0003);';
                p.setAttribute('aria-hidden','true');
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(-12deg)',opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{transform:'translate('+rand(-60,60)+'px,-125vh) rotate(14deg)',opacity:0}],{duration:rand(2900,3900),delay:rand(0,300),fill:'both',easing:'ease-out'});
            }
        }else{
            banner.textContent=message;
        }
        cleanup=setTimeout(()=>{root.remove();if(overlay===root)overlay=null;},4400);
    }
    // Native Whims navigation element. Never inspect conversation contents.
    function unreadState(){
        const menu=document.getElementById('menu_whim');
        if(!menu)return null;
        const link=menu.matches('a[href]')?menu:menu.querySelector('a[href]');
        if(link){try{const u=new URL(link.href,location.href);if(u.origin!==location.origin||!/^\/forum\/1\/?$/.test(u.pathname))return null;}catch{return null;}}
        if(!menu.classList.contains('unread')&&!menu.querySelector('.unread'))return {unread:false,count:0};
        // Only accept an explicitly labelled count; never guess from arbitrary digits.
        let count=null;
        const labels=[menu.textContent,menu.getAttribute('aria-label'),menu.getAttribute('title'),link?.getAttribute('aria-label'),link?.getAttribute('title')];
        for(const v of labels){
            const raw=String(v||'').trim();
            const m=raw.match(/^(?:Whims|Private Messages)\s*\((\d+)\)$/i)||raw.match(/^(\d+)\s+unread\s+(?:whims?|private messages?)$/i)||raw.match(/^(?:Whims|Private Messages)\s*[:–-]\s*(\d+)\s+unread$/i);
            if(m&&Number.isSafeInteger(Number(m[1]))&&Number(m[1])>0){count=Number(m[1]);break;}
        }
        return {unread:true,count};
    }
    function isNew(previous,next){
        if(!previous||typeof previous.unread!=='boolean')return false;
        return next.unread&&(!previous.unread||(Number.isSafeInteger(previous.count)&&Number.isSafeInteger(next.count)&&next.count>previous.count));
    }
    function mountTest(){
        // Keep a manual preview on the Whims inbox, not on every forum page.
        if(!/^\/forum\/1\/?$/.test(location.pathname)||document.getElementById('wp-inbox-hero-test'))return;
        const h=[...document.querySelectorAll('h1,h2,h3')].find(e=>/^(?:whims|private messages|inbox)$/i.test(e.textContent.trim()));
        const b=document.createElement('button');b.type='button';b.id='wp-inbox-hero-test';b.textContent='🎉 Test inbox HERO';
        b.style.cssText='display:block;margin:8px 12px 8px auto;padding:5px 10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:600 12px system-ui,sans-serif;';
        b.addEventListener('click',()=>celebrate('inbox HERO'));
        if(h)h.after(b);else document.body.prepend(b);
    }
    function scan(){
        if(document.hidden)return;
        mountTest();
        const next=unreadState();if(!next)return;
        try{
            const previous=JSON.parse(localStorage.getItem(key)||'null');
            const fire=isNew(previous,next);
            // Persist first so reloading or another tab cannot replay a detected alert.
            localStorage.setItem(key,JSON.stringify(next));
            if(fire)celebrate('inbox HERO');
        }catch{} // Fail closed if storage is unavailable.
    }
    function schedule(){clearTimeout(debounce);debounce=setTimeout(scan,250);}
    function touchesMenu(node){
        return node?.nodeType===1&&(node.id==='menu_whim'||!!node.closest('#menu_whim')||!!node.querySelector('#menu_whim'));
    }
    function start(){
        new MutationObserver(records=>{
            if(records.some(r=>{
                const target=r.target.nodeType===1?r.target:r.target.parentElement;
                if(target?.closest('#wp-party-overlay,#wp-inbox-hero-test'))return false;
                if(target?.closest('#menu_whim'))return true;
                return r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(touchesMenu);
            }))schedule();
        }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','title','aria-label']});
        document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
        window.addEventListener('pageshow',schedule);
        schedule();
    }
    if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
