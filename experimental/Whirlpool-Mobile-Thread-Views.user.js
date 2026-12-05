// ==UserScript==
// @name Whirlpool+ Mobile - Thread Views Diagnostic
// @namespace wp-plus-thread-views
// @version 1.0
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-idle
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Views.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Views.user.js
// ==/UserScript==
(function(){
'use strict';
if(location.hostname!=='forums.whirlpool.net.au'||document.getElementById('wpv-diagnostic'))return;
if(!/^\/(?:forum|user|thread)(?:\/|$)/.test(location.pathname))return;
// Read only existing DOM. No network, storage, external resources or background polling.
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const label=s=>/^(?:seen\s*by|(?:thread\s+)?views?|view\s+count)$/i.test(clean(s));
const numeric=s=>/^\d[\d,.\s]*(?:[kmb])?$/i.test(clean(s));
function find(){
 const hits=[],samples=[],other=[];
 for(const table of document.querySelectorAll('table')){
  for(const row of table.rows){
   const cells=[...row.cells];
   for(const cell of cells){
    if(!label(cell.textContent)&&!label(cell.getAttribute('title'))&&!label(cell.getAttribute('aria-label')))continue;
    if(!cell.matches('th')&&!row.querySelector('th')&&numeric(cell.textContent))continue;
    let index=0;for(const c of cells){if(c===cell)break;index+=c.colSpan||1;}
    hits.push(clean(cell.textContent)||clean(cell.getAttribute('title'))||'View heading');
    for(const data of table.rows){
     if(data===row||!data.querySelector('a[href*="/thread/"]'))continue;
     let col=0,value=null;for(const c of data.cells){const width=c.colSpan||1;if(index>=col&&index<col+width){value=c;break;}col+=width;}
     if(!value)continue;
     const v=clean(value.textContent);
     if(!numeric(v))continue;
     const a=[...data.querySelectorAll('a[href*="/thread/"]')].find(e=>clean(e.textContent).length>3&&!/^\[?(?:first|last|goto)\]?$/i.test(clean(e.textContent)));
     if(!a)continue;
     const hidden=!value.getClientRects().length||getComputedStyle(value).visibility==='hidden';
     if(samples.length<5)samples.push(clean(a.textContent).slice(0,85)+' — '+v+(hidden?' (hidden)':' (visible)'));
    }
   }
  }
 }
 for(const el of document.querySelectorAll('[data-views],[data-view-count],[data-thread-views],[data-seen-by],[data-viewcount]')){
  if(el.closest('#wpv-diagnostic'))continue;
  for(const key of ['data-views','data-view-count','data-thread-views','data-seen-by','data-viewcount']){
   const v=el.getAttribute(key);if(numeric(v)&&other.length<5)other.push(key+'='+v);
  }
 }
 for(const el of document.querySelectorAll('th,dt,span,label,strong,[title],[aria-label]')){
  if(other.length>=5)break;
  if(el.closest('table,#wpv-diagnostic,.reply,script,style'))continue;
  const t=clean(el.textContent);
  const m=t.match(/^(?:seen\s*by|(?:thread\s+)?views?|view\s+count)\s*:?\s+(\d[\d,.\s]*[kmb]?)$/i);
  if(m&&numeric(m[1]))other.push(t);
  else if(label(t)&&numeric(el.nextElementSibling?.textContent))other.push(t+': '+clean(el.nextElementSibling.textContent));
 }
 return {hits:[...new Set(hits)],samples:[...new Set(samples)],other:[...new Set(other)]};
}
const panel=document.createElement('div');panel.id='wpv-diagnostic';
panel.style.cssText='position:fixed!important;left:12px!important;right:12px!important;bottom:65px!important;z-index:2147483000!important;background:#20242c!important;color:#f3f5f8!important;border:1px solid #8390a3!important;border-radius:12px!important;padding:12px!important;box-shadow:0 3px 18px #0008!important;font:13px/1.4 system-ui,sans-serif!important;max-height:45vh!important;overflow:auto!important;';
const make=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;return el;};
const title=make('strong','Thread views diagnostic v1.0 — 0 network requests');
const report=make('div','');report.style.cssText='white-space:pre-wrap!important;overflow-wrap:anywhere!important;margin:8px 0!important;color:#f3f5f8!important;';
const controls=make('div','');controls.style.cssText='display:flex!important;gap:8px!important;justify-content:flex-end!important;';
const btn=(t,fn)=>{const b=make('button',t);b.type='button';b.style.cssText='background:#384454!important;color:#fff!important;border:1px solid #8493a7!important;border-radius:7px!important;padding:7px 12px!important;font:600 13px system-ui!important;';b.addEventListener('click',fn);return b;};
function scan(){const r=find();report.textContent='Page: '+location.pathname.replace(/\d+/g,'…')+'\nView headings: '+(r.hits.join(', ')||'none found')+'\n'+(r.samples.length?'Existing thread counts:\n'+r.samples.join('\n'):'No matching table counts detected.')+'\n'+(r.other.length?'Other count clues (unverified):\n'+r.other.join('\n'):'No other count clues detected.')+'\nReads this page only.';}
controls.append(btn('Recheck',scan),btn('Close',()=>panel.remove()));
panel.append(title,report,controls);document.body.append(panel);scan();
})();
