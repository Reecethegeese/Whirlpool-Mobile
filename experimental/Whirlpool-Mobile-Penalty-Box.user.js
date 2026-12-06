// ==UserScript==
// @name Whirlpool+ Mobile - Penalty Box (Experimental)
// @namespace Whirlpool-Mobile
// @version 1.0.1
// @description Local illustrated penalty status; no external requests.
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-idle
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Penalty-Box.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Penalty-Box.user.js
// ==/UserScript==
(function(){
'use strict';
if(window.__wpmPenaltyBox)return;
window.__wpmPenaltyBox=true;
// Permanent ordering: Guilty Look, Cartoon Prisoner, Pixel Retro, Cool Inmate.
const images=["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"];
const cache=new Map(),pending=new WeakSet();
const label='In the penalty box';
const selector='.replyuser,.replyuser-inner';
function index(id){return Number(id)%4}
function bitmap(i){
 if(!cache.has(i))cache.set(i,(async()=>{try{return await createImageBitmap(new Blob([Uint8Array.from(atob(images[i]),c=>c.charCodeAt(0))],{type:'image/webp'}))}catch{return null}})());
 return cache.get(i);
}
function userID(header){
 const post=header.closest('.reply');
 const links=(post?.querySelector('.replyuser')||header).querySelectorAll('a[href]');
 for(const a of links){if(a.hostname!==location.hostname)continue;const m=a.pathname.match(/^\/user\/(\d+)\/?$/);if(m)return m[1]}
}
// Render the label and existing artwork together, so the stamp stays aligned.
function stamp(ctx,text,x,y,angle,w){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
 ctx.fillStyle='#fff4e1';ctx.strokeStyle='#a73d30';ctx.lineWidth=0.9;
 ctx.beginPath();ctx.rect(-w/2,-5.2,w,10.4);ctx.fill();ctx.stroke();
 ctx.font='900 8px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#a12e24';ctx.fillText(text,0,0.2,w-2);
 ctx.restore();
}
async function decorate(node,id){
 if(pending.has(node))return;
 pending.add(node);
 const b=await bitmap(index(id));
 if(!b||!node.isConnected||node.textContent.replace(/\s+/g,' ').trim().toLowerCase()!==label.toLowerCase())return;
 const c=document.createElement('canvas');c.width=132;c.height=126;c.className='wpm-penalty-icon';c.title=label;c.setAttribute('role','img');c.setAttribute('aria-label',label);c.textContent=label;
 try{
 const ctx=c.getContext('2d');ctx.scale(3,3);
 ctx.save();ctx.beginPath();ctx.arc(22,21,15,0,Math.PI*2);ctx.clip();ctx.drawImage(b,7,6,30,30);ctx.restore();
 stamp(ctx,'PENALTY',22,7,12,39);
 stamp(ctx,'BOX',26,35,-15,25);
 }catch{return}
 node.replaceWith(c);
}
function scan(){
 for(const header of document.querySelectorAll('.reply .replyuser,.reply .replyuser-inner')){
  const id=userID(header);if(!id)continue;
  const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement?.closest('a,button,canvas,script,style,.replytext'))continue;if(n.textContent.replace(/\s+/g,' ').trim().toLowerCase()===label.toLowerCase())nodes.push(n)}
  for(const n of nodes)decorate(n,id);
 }
}
const style=document.createElement('style');
style.textContent='.wpm-penalty-icon{display:inline-block!important;width:44px!important;height:42px!important;min-width:44px!important;max-width:44px!important;vertical-align:middle!important;object-fit:contain!important;border-radius:0!important;flex:none!important;margin:0!important;padding:0!important}';
(document.head||document.documentElement).append(style);
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan()})}
function start(){scan();new MutationObserver(rs=>{if(rs.some(r=>r.type==='characterData'?!!r.target.parentElement?.closest(selector):Array.from(r.addedNodes).some(n=>n.nodeType===1&&!n.matches('.wpm-penalty-icon')&&(n.matches('.reply,'+selector)||n.querySelector(selector)||n.closest(selector))||n.nodeType===3&&n.textContent.trim().toLowerCase()===label.toLowerCase())))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
