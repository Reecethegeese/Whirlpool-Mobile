// ==UserScript==
// @name Whirlpool+ Mobile - Moderator Aura Stack Preview
// @version 1.0.1
// @description Stack Aura above Moderator on moderator posts without cutting off usernames.
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Moderator-Aura-Stack.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Moderator-Aura-Stack.user.js
// ==/UserScript==
(function(){
  'use strict';
  if(window.__wpModeratorAuraStack)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpModeratorAuraStack=true;
  const style=document.createElement('style');
  style.textContent=`
    html body .reply .replyuser-inner:has(.wpcu-row > .wpa-controls),
    html body .reply .replyuser-inner:has(.wpcu-row > .wpm-mod-stack) {
      width:100%!important;
      max-width:100%!important;
      box-sizing:border-box!important;
    }
    html body .reply .wpcu-row:has(> .wpa-controls),
    html body .reply .wpcu-row.wpm-mod-stack-row {
      display:flex!important;
      width:100%!important;
      max-width:100%!important;
      box-sizing:border-box!important;
      flex-wrap:wrap!important;
      align-items:center!important;
      min-width:0!important;
    }
    html body .reply .wpcu-row > .wpa-controls,
    html body .reply .wpcu-row > .wpm-mod-stack {
      margin-left:auto!important;
      margin-right:0!important;
      padding-right:0!important;
      order:1000!important;
      flex:0 0 auto!important;
    }

    html body .reply .wpcu-row.wpm-mod-stack-row {
      flex-wrap:wrap!important;
      align-items:center!important;
      min-width:0!important;
    }
    html body .reply .wpm-mod-stack {
      display:inline-flex!important;
      flex-direction:column!important;
      align-items:flex-end!important;
      justify-content:center!important;
      gap:5px!important;
      order:1000!important;
      flex:0 0 auto!important;
      margin:0 0 0 auto!important;
      padding:0!important;
      white-space:nowrap!important;
      float:none!important;
      width:auto!important;
    }
    html body .reply .wpm-mod-stack .wpa-controls {
      margin:0!important;
      padding:0!important;
      flex:none!important;
    }
    html body .reply .wpm-mod-stack .wpm-mod-stack-label {
      display:block!important;
      float:none!important;
      position:static!important;
      width:auto!important;
      height:auto!important;
      min-width:0!important;
      margin:0!important;
      padding:0!important;
      text-align:right!important;
      white-space:nowrap!important;
      font:400 10px/1.2 system-ui,sans-serif!important;
      color:inherit!important;
      opacity:.75;
    }
    html body .reply .wpcu-row.wpm-mod-stack-row > a {
      min-width:0!important;
      max-width:100%!important;
      overflow-wrap:anywhere!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
  function findLabel(header){
    const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const n=walker.currentNode,p=n.parentElement;
      if(!p||n.nodeValue.trim()!=='Moderator')continue;
      if(p.closest('a,button,script,style,.wpa-controls,.wpa-native,.wpm-avatar,.wpe-quick-users,.wpm-mod-stack'))continue;
      return n;
    }
    return null;
  }
  function enhance(post){
    const header=post.querySelector('.replyuser')||post.querySelector('.replyuser-inner');
    if(!header)return;
    const row=header.querySelector('.wpcu-row');
    const aura=header.querySelector('.wpa-controls');
    if(!row||!aura||row.querySelector('.wpm-mod-stack'))return;
    const node=findLabel(header);
    if(!node)return;
    const original=node.parentElement;
    if(!original||original.closest('.wpa-native'))return;
    const group=document.createElement('span');
    group.className='wpm-mod-stack';
    let label;
    if(original!==header&&original!==row&&!original.matches('.replyuser-inner,.replyuser')&&original.children.length===0&&original.textContent.trim()==='Moderator'){
      label=original;
    }else{
      label=document.createElement('span');
      label.appendChild(node);
    }
    label.classList.add('wpm-mod-stack-label');
    group.append(aura,label);
    row.classList.add('wpm-mod-stack-row');
    row.appendChild(group);
  }
  let queued=false;
  function schedule(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;for(const post of document.querySelectorAll('.reply'))enhance(post);});
  }
  function start(){
    schedule();
    new MutationObserver(records=>{
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,.replyuser,.replyuser-inner,.wpcu-row,.wpa-controls')||n.querySelector('.reply,.replyuser,.wpcu-row,.wpa-controls')))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
