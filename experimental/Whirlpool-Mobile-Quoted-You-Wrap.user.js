// ==UserScript==
// @name Whirlpool+ Mobile - Independent Quoted You Preview
// @version 1.0.0
// @description Let Quoted you wrap separately from Block and Favourite.
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Quoted-You-Wrap.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Quoted-You-Wrap.user.js
// ==/UserScript==
(function(){
  'use strict';
  if(window.__wpIndependentQuoteBadge)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpIndependentQuoteBadge=true;
  const style=document.createElement('style');
  style.textContent=`
    html body .reply .wpcu-row > .wpe-quoted-you-badge.wpm-independent-quote {
      display:inline-flex!important;
      align-items:center!important;
      white-space:nowrap!important;
      flex:0 0 auto!important;
      order:1!important;
      margin:0!important;
      margin-inline-start:var(--wpm-quote-indent,0px)!important;
      float:none!important;
      box-sizing:border-box!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
  let queued=false;
  const observed=new WeakSet();
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>schedule()):null;
  function enhance(row){
    const controls=row.querySelector('.wpe-quick-users');
    const badge=row.querySelector('.wpe-quoted-you-badge');
    if(!controls||!badge)return;
    if(badge.parentElement!==row){
      badge.classList.add('wpm-independent-quote');
      controls.after(badge);
    }
    if(!observed.has(row)){
      observed.add(row);
      if(resize)resize.observe(row);
    }
    const name=Array.from(row.children).find(e=>e.matches('a[href*="/user/"]'));
    if(!name)return;
    const r=row.getBoundingClientRect(),b=badge.getBoundingClientRect(),n=name.getBoundingClientRect(),c=controls.getBoundingClientRect();
    if(!r.width||!b.width)return;
    const current=parseFloat(badge.style.getPropertyValue('--wpm-quote-indent'))||0;
    const rtl=getComputedStyle(row).direction==='rtl';
    const start=rtl?r.right-b.right:b.left-r.left;
    const nameStart=rtl?r.right-n.right:n.left-r.left;
    const firstOnLaterLine=b.top>=c.bottom-1&&Math.abs(start-current)<3;
    const aura=row.querySelector(':scope > .wpa-controls,:scope > .wpm-mod-stack');
    const gap=parseFloat(getComputedStyle(row).columnGap)||5;
    const spare=r.width-b.width-(aura?aura.getBoundingClientRect().width+gap:0);
    const indent=firstOnLaterLine?Math.max(0,Math.min(nameStart,spare)):0;
    if(Math.abs(current-indent)>0.5)badge.style.setProperty('--wpm-quote-indent',indent+'px');
  }
  function schedule(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      document.querySelectorAll('.reply .wpcu-row').forEach(enhance);
    });
  }
  function start(){
    schedule();
    window.addEventListener('resize',schedule,{passive:true});
    new MutationObserver(records=>{
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,.wpcu-row,.wpe-quick-users,.wpe-quoted-you-badge,.wpa-controls,.wpm-mod-stack,.wpm-avatar')||n.querySelector('.reply,.wpcu-row,.wpe-quoted-you-badge,.wpa-controls,.wpm-avatar')))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
