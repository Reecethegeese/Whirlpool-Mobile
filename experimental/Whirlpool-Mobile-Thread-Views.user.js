// ==UserScript==
// @name Whirlpool+ Mobile - Thread Views Diagnostic
// @namespace wp-plus-thread-views
// @version 1.1
// @match https://forums.whirlpool.net.au/forum/*
// @grant none
// @run-at document-idle
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Views.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Views.user.js
// ==/UserScript==
// Preview: stack existing hidden Seen by counts below Replies on regular forum listings.
// No network APIs, external resources, polling, storage or other page requests.
(function(){
'use strict';
if(location.hostname!=='forums.whirlpool.net.au'||!/^\/forum\/\d+\/?$/.test(location.pathname)||document.getElementById('wpv-stack-style'))return;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const count=s=>/^\d[\d,.]*(?:[kmb])?$/i.test(clean(s));
const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).visibility!=='collapse';
const viewLabel=s=>/^(?:seen\s*by|(?:thread\s+)?views?|view\s+count)$/i.test(clean(s));
const replyLabel=s=>/^(?:replies|total\s+replies)$/i.test(clean(s));
function nativeText(el){const copy=el.cloneNode(true);copy.querySelectorAll('.wpv-stack-count,.wpv-stack-heading').forEach(n=>n.remove());return clean(copy.textContent);}
function matches(el,fn){return fn(nativeText(el))||fn(el.getAttribute('title'))||fn(el.getAttribute('aria-label'));}
function indexOf(cell){let i=0;for(const c of cell.parentElement.cells){if(c===cell)return i;i+=c.colSpan||1;}return -1;}
function at(row,index){let i=0;for(const c of row.cells){const span=c.colSpan||1;if(index>=i&&index<i+span)return c;i+=span;}return null;}
function threadRow(row){return [...row.querySelectorAll('a[href]')].some(a=>{
 if(a.closest('tr')!==row||clean(a.textContent).length<3||/^\[?(?:first|last|goto|new|next|previous|\d+)\]?$/i.test(clean(a.textContent)))return false;
 try{const u=new URL(a.href);return u.origin===location.origin&&/^\/thread\/[a-z0-9-]+\/?$/i.test(u.pathname);}catch{return false;}
});}
const style=document.createElement('style');style.id='wpv-stack-style';
style.textContent=`
html body table .wpv-stack-count{display:flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;font:400 10px/1.25 system-ui,sans-serif!important;color:inherit!important;opacity:.78!important;white-space:nowrap!important;margin:3px 0 0!important;padding:0!important;background:none!important;max-width:100%!important;box-sizing:border-box!important;text-shadow:none!important}
html body table .wpv-stack-count svg{width:12px!important;height:12px!important;min-width:0!important;flex:0 1 12px!important;display:inline-block!important;vertical-align:middle!important;fill:none!important;stroke:currentColor!important}
html body table .wpv-stack-heading{display:block!important;font:500 9px/1.2 system-ui,sans-serif!important;color:inherit!important;opacity:.9!important;text-align:center!important;margin:2px 0 0!important;padding:0!important;background:none!important;white-space:nowrap!important}
`;
(document.head||document.documentElement).append(style);
function eye(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z');
 const c=document.createElementNS(svg.namespaceURI,'circle');c.setAttribute('cx','12');c.setAttribute('cy','12');c.setAttribute('r','3');svg.append(p,c);return svg;
}
function apply(){
 const keep=new Set();
 for(const table of document.querySelectorAll('table')){
  if(table.closest('.reply,#wpe-panel')||table.classList.contains('wpco-table'))continue;
  const rows=[...table.rows];
  if(rows.some(r=>[...r.cells].some(c=>c.rowSpan!==1)))continue;
  const header=rows.find(r=>[...r.cells].some(c=>matches(c,viewLabel))&&[...r.cells].some(c=>matches(c,replyLabel)));
  if(!header)continue;
  const replies=[...header.cells].find(c=>matches(c,replyLabel)),views=[...header.cells].find(c=>matches(c,viewLabel));
  if(!replies||!views||replies===views||replies.colSpan!==1||views.colSpan!==1||!visible(replies)||visible(views))continue;
  const ri=indexOf(replies),vi=indexOf(views);let applied=0;
  for(const row of rows){
   if(row===header||!threadRow(row))continue;
   const rc=at(row,ri),vc=at(row,vi);
   if(!rc||!vc||rc===vc||rc.colSpan!==1||vc.colSpan!==1||!visible(rc)||visible(vc)||!count(nativeText(rc)))continue;
   const value=nativeText(vc);if(!count(value))continue;
   let el=rc.querySelector(':scope > .wpv-stack-count');
   if(!el){el=document.createElement('span');el.className='wpv-stack-count';el.append(eye(),document.createTextNode(value));rc.append(el);}
   else if(el.textContent!==value)el.lastChild.textContent=value;
   el.title='Seen by: '+value;el.setAttribute('aria-label','Seen by: '+value);
   keep.add(el);applied++;
  }
  if(applied){
   let el=replies.querySelector(':scope > .wpv-stack-heading');
   if(!el){el=document.createElement('span');el.className='wpv-stack-heading';el.textContent='Seen by';replies.append(el);}
   keep.add(el);
  }
 }
 for(const el of document.querySelectorAll('.wpv-stack-count,.wpv-stack-heading'))if(!keep.has(el))el.remove();
}
let frame=0;
function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
apply();window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule,{passive:true});
})();
