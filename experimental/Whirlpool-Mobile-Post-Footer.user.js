// ==UserScript==
// @name         WP+ Post Footer Icons Preview
// @namespace    wp-plus-preview
// @version      2.0
// @description  Compact post footer with individual action visibility settings
// @match        https://forums.whirlpool.net.au/*
// @grant        none
// @run-at       document-end
// @updateURL    https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Post-Footer.user.js
// @downloadURL  https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Post-Footer.user.js
// ==/UserScript==
(function preview(){
'use strict';
if(window.__wpfPostFooterPreview)return;
window.__wpfPostFooterPreview=true;
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const SETTINGS_KEY='wp-plus-post-footer-options-v1';
const OPTIONS=[['reply','Reply'],['herring','Herring'],['save','Save'],['share','Share'],['quote','Quote']];
function normaliseOptions(value){
 const out={};
 for(const [kind] of OPTIONS)out[kind]=value?.[kind]!==false;
 return out;
}
function loadOptions(){
 try{return normaliseOptions(JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null'));}catch{return normaliseOptions(null);}
}
let options=loadOptions();
function applyOptions(){
 const root=document.documentElement;
 for(const [kind] of OPTIONS){
  const attribute='data-wpf-hide-'+kind;
  if(root.hasAttribute(attribute)===options[kind])root.toggleAttribute(attribute,!options[kind]);
 }
 for(const input of $$('#wpf-settings input[data-wpf-option]'))input.checked=options[input.dataset.wpfOption];
}
function ensureSettings(){
 const box=$('#wpe-panel .wpe-box');
 if(!box||$('#wpf-settings',box))return;
 const section=document.createElement('section');section.id='wpf-settings';
 const details=document.createElement('details');details.className='wpr-category';
 const summary=document.createElement('summary');summary.textContent='Post Footer';
 const content=document.createElement('div');content.className='wpr-content';
 const note=document.createElement('small');note.textContent='Choose which actions appear below posts. Changes apply instantly and save on this device.';
 for(const [kind,title] of OPTIONS){
  const row=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
  input.type='checkbox';input.dataset.wpfOption=kind;input.checked=options[kind];span.textContent=title;
  input.addEventListener('change',()=>{
   options[kind]=input.checked;
   try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(options));note.textContent='Choose which actions appear below posts. Changes apply instantly and save on this device.';}
   catch{note.textContent='Changed for this page, but browser storage could not save your preference.';}
   applyOptions();
  });
  row.append(input,span);content.append(row);
 }
 content.append(note);details.append(summary,content);section.append(details);
 const general=[...box.children].find(e=>e.matches('.wpr-category')&&e.querySelector('summary')?.textContent.trim()==='General features');
 const anchor=general||[...box.children].find(e=>e.matches('h3')&&e.textContent.trim()==='Features')||box.querySelector(':scope > .wpr-category,:scope > #wpm-settings,:scope > .wpe-footer');
 if(anchor)box.insertBefore(section,anchor);else box.append(section);
}
const label=e=>(e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase();
const paths={reply:'M9 10H4l5-5 M4 10l5 5 M4 10h9a6 6 0 0 1 6 6v3',herring:'M5 21V4 M5 5c5-5 9 4 14 0v10c-5 4-9-4-14 0',save:'M6 3h12v18l-6-4-6 4z',share:'M12 15V3 M7 8l5-5 5 5 M5 12v9h14v-9',quote:'M4 5h16v12H9l-5 4z M9 9h2v3H9z M15 9h2v3h-2z',edit:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3'};
const style=document.createElement('style');
style.textContent=`
html body .reply > .wpf-new-row{display:none!important}
/* Native posts reserve space for their original footer. The replacement is in normal flow. */
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden){
 padding-bottom:0!important;min-height:0!important;height:auto!important;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) > .wpf-new-row{
 display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;
 gap:2px 4px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;
 float:none!important;clear:both!important;grid-column:1/-1!important;flex:0 0 auto!important;
 align-self:stretch!important;height:auto!important;min-height:0!important;max-height:none!important;
 margin:5px 0 0!important;padding:2px 9px 5px!important;background:transparent!important;
 position:relative!important;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) > .wpf-new-row::before{
 content:'';position:absolute;top:0;left:10px;right:10px;height:1px;background:rgba(128,128,128,.22);pointer-events:none;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) .wpf-native-hidden{display:none!important}
html body .reply > .wpf-new-row .wpf-new-action,html body .reply > .wpf-new-row .wpf-new-date{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:2px!important;
 flex:0 0 auto!important;float:none!important;margin:0!important;padding:2px 0!important;
 min-width:0!important;min-height:20px!important;height:auto!important;border:0!important;
 background:transparent!important;box-shadow:none!important;text-shadow:none!important;
 font:500 9.5px/1.25 system-ui,sans-serif!important;text-decoration:none!important;
 white-space:nowrap!important;color:var(--wpf-color,#394477)!important;
}
html body .reply > .wpf-new-row .wpf-new-action{cursor:pointer!important}
${OPTIONS.map(([kind])=>'html[data-wpf-hide-'+kind+'] body .reply > .wpf-new-row .wpf-new-action[data-kind="'+kind+'"]{display:none!important}').join('\n')}
html body .reply > .wpf-new-row .wpf-new-action[data-kind="reply"]{font-weight:600!important}
html body .reply > .wpf-new-row .wpf-new-action[aria-pressed="true"]{color:#b89449!important;font-weight:700!important}
html body .reply > .wpf-new-row .wpf-new-action svg{display:inline-block!important;width:10px!important;height:10px!important;flex:0 0 10px!important;stroke:currentColor!important;fill:none!important;stroke-width:1.7!important}
html body .reply > .wpf-new-row .wpf-new-date{font-size:9px!important;font-weight:400!important;margin-left:auto!important;justify-content:flex-end!important;color:var(--wpf-date-color,#666)!important;white-space:nowrap!important;max-width:100%!important}
html body .reply > .wpf-new-row :focus-visible{outline:1px solid currentColor!important;outline-offset:2px!important}
`;
(document.head||document.documentElement).append(style);
const classify=e=>{
 if(e.matches('.wpq-multi'))return 'quote';
 if(e.matches('.wpm-save'))return 'save';
 const t=label(e);
 if(e.closest('.wpm-toolbar'))return t==='share'?'share':null;
 return /^(reply|herring|url|edit)$/.test(t)?t:null;
};
function compactDate(raw,year=new Date().getFullYear()){
 const t=String(raw||'').trim().replace(/\s+/g,' ').replace(/^posted\s*/i,'').replace(/\s+(?:AEST|AEDT|ACST|ACDT|AWST|UTC|GMT)$/i,'');
 // Compact edited posts too, while keeping the complete original timestamp in the title.
 const edited=t.match(/^(.*?)\s*\(\s*edited\b[^)]*\)\s*$/i);
 if(edited){const base=compactDate(edited[1],year);if(base)return base+' · ed.';}
 const clock='(\\d{1,2}:\\d{2})\\s*(am|pm)';
 let m=t.match(new RegExp('^(Today|Yesterday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\s+(?:at\\s+)?'+clock+'$','i'));
 if(m){
  const day=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();
  return (/^(Today|Yesterday)$/.test(day)?day:day.slice(0,3))+' · '+m[2]+m[3].toLowerCase();
 }
 m=t.match(new RegExp('^(\\d{4})-([A-Za-z]{3})-(\\d{1,2}),?\\s+'+clock+'$','i'));
 if(m){
  const month=m[2][0].toUpperCase()+m[2].slice(1).toLowerCase();
  if(!/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/.test(month))return null;
  return Number(m[3])+' '+month+(Number(m[1])===year?'':' '+m[1])+' · '+m[4]+m[5].toLowerCase();
 }
 return null;
}
function visible(e){
 return !!e?.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
}
function nativeDate(post,controls){
 const exclude='.replytext,.replyuser,.replyuser-inner,.wpf-new-row,.wpm-toolbar';
 const candidates=$$('*',post).filter(e=>!e.closest(exclude)&&!e.querySelector(exclude)&&visible(e)&&!e.matches('script,style,svg,path,br')&&!controls.some(c=>e.contains(c)||c.contains(e))&&!e.querySelector('button,input,select,textarea'));
 const raw=e=>(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ');
 const edited=candidates.find(e=>/^posted\b/i.test(raw(e))&&/\bedited\b/i.test(raw(e))&&raw(e).length<180&&$$('a[href]',e).length<=1);
 if(edited)return edited;
 const exact=candidates.filter(e=>compactDate(raw(e))&&$$('a[href]',e).length<=1);
 return exact.find(e=>/^posted\b/i.test(raw(e)))||exact.find(e=>e.matches('.replydate')||e.closest('.replydate'))||exact[0]||null;
}
const failures=new WeakMap();
let diagnostic;
function fail(post,reason,footer){
 failures.set(post,reason);
 if(diagnostic?.isConnected)return;
 diagnostic=document.createElement('button');diagnostic.type='button';diagnostic.textContent='Footer preview diagnostic';
 diagnostic.style.cssText='display:block;margin:8px auto;padding:5px 8px;font:11px system-ui;position:relative;z-index:1';
 diagnostic.addEventListener('click',()=>{
  const p=$$('.reply').find(e=>failures.has(e)&&!e.classList.contains('wpf-new-ready'))||post;
  const f=$$('.replytools',p).find(e=>$$('a[href],button',e).some(a=>classify(a)==='reply'))||$('.replytools',p);
  const describe=e=>({tag:e.tagName,classes:typeof e.className==='string'?e.className:'',visible:visible(e),display:getComputedStyle(e).display});
  const info={reason:failures.get(p),toolsEnabled:document.documentElement.classList.contains('wpm-tools'),footer:f?describe(f):null,controls:$$('a[href],button',p).filter(e=>!e.closest('.replytext,.replyuser,.replyuser-inner,.wpf-new-row')).slice(0,30).map(e=>({...describe(e),kind:classify(e),label:/^(reply|herring|url|edit|mark|save|saved|share|[+✓] quote)$/i.test(label(e))?label(e):'[other]'})),dateCandidates:$$('*',p).filter(e=>!e.closest('.replytext,.replyuser,.replyuser-inner,.wpf-new-row')&&e.children.length<5&&/^(?:posted\b|today\b|yesterday\b|\d{4}-[a-z]{3}-\d{1,2})/i.test((e.textContent||'').trim())&&e.textContent.length<160).slice(0,12).map(e=>({...describe(e),format:compactDate(e.textContent)?'recognised':'unrecognised'}))};
  prompt('Copy this diagnostic (no post text or URLs):',JSON.stringify(info));
 });
 const first=$('.reply');if(first)first.before(diagnostic);
}
const states=new WeakMap();
function clear(post){
 const old=states.get(post);if(!old)return;
 post.classList.remove('wpf-new-ready');for(const e of old.hidden)e.classList.remove('wpf-native-hidden');old.row.remove();states.delete(post);
}
function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');p.setAttribute('d',paths[kind]);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);return svg;
}
function sync(state){
 for(const {kind,original,button,caption} of state.actions){
  const pressed=original.getAttribute('aria-pressed');
  const t=kind==='quote'?(pressed==='true'?'✓ Quote':'+ Quote'):kind==='save'?(pressed==='true'?'Saved':'Save'):kind[0].toUpperCase()+kind.slice(1);
  if(caption.textContent!==t)caption.textContent=t;
  if(pressed!==null&&button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  else if(pressed===null&&button.hasAttribute('aria-pressed'))button.removeAttribute('aria-pressed');
  const disabled=!!original.disabled||original.getAttribute('aria-disabled')==='true';if(button.disabled!==disabled)button.disabled=disabled;
 }
 // innerText on a display:none element returns raw textContent, including hidden shortcodes.
 // Use the visible timestamp captured before hiding the native footer.
 const raw=state.rawDate,short=compactDate(raw)||raw;
 if(state.date.textContent!==short)state.date.textContent=short;
 if(state.date.title!==raw)state.date.title=raw;
 if(state.date.getAttribute('aria-label')!==raw)state.date.setAttribute('aria-label',raw);
}
function apply(post){
 if(!document.documentElement.classList.contains('wpm-tools')||post.matches('.wpe-collapsed,.wpe-block-hidden')){clear(post);return;}
 const old=states.get(post);
 if(old&&old.row.isConnected&&old.source.isConnected&&old.actions.every(a=>a.original.isConnected)&&old.hidden.every(e=>e.isConnected)){sync(old);return;}
 if(old)clear(post);
 const footer=$$('.replytools',post).find(f=>$$('a[href],button',f).some(e=>classify(e)==='reply'));
 if(!footer){fail(post,'native replytools not found');return;}
 const all=$$('a[href],button',footer),controls=all.map(e=>({original:e,kind:classify(e)})).filter(x=>x.kind);
 const by=new Map(controls.map(c=>[c.kind,c.original]));
 if(!['reply','save','share','quote'].every(k=>by.has(k))){fail(post,'missing required control: '+['reply','save','share','quote'].filter(k=>!by.has(k)).join(','),footer);return;}
 if(!visible(by.get('share'))){fail(post,'share not visible',footer);return;}
 const source=nativeDate(post,controls.map(x=>x.original));if(!source){fail(post,'timestamp not found',footer);return;}
 if(all.some(e=>!classify(e)&&!source.contains(e)&&visible(e))){fail(post,'additional visible native action',footer);return;}
 // Refuse to hide unfamiliar visible footer text, including edit notices.
 const walker=document.createTreeWalker(footer,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const n=walker.currentNode;if(n.nodeValue.trim()&&visible(n.parentElement)&&!source.contains(n)&&!controls.some(c=>c.original.contains(n))&&!/^[\s|·]+$/.test(n.nodeValue)){fail(post,'additional visible footer text',footer);return;}}
 const row=document.createElement('div');row.className='wpf-new-row';
 const actions=[];
 for(const kind of ['reply','herring','edit','save','share','quote']){
  const original=by.get(kind);if(!original||!original.getClientRects().length)continue;
  const button=document.createElement('button');button.type='button';button.className='wpf-new-action';button.dataset.kind=kind;
  const caption=document.createElement('span');button.append(icon(kind),caption);
  const muted=by.get('herring');
  button.style.setProperty('--wpf-color',kind==='quote'?getComputedStyle(by.get('reply')).color:['save','share'].includes(kind)?(muted?getComputedStyle(muted).color:getComputedStyle(source).color):getComputedStyle(original).color);
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(original.isConnected)original.click();});
  row.append(button);actions.push({kind,original,button,caption});
 }
 const dateLink=source.matches('a[href]')?source:$('a[href]',source);
 const date=document.createElement(dateLink?'button':'span');if(dateLink){date.type='button';date.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();dateLink.click();});}
 date.className='wpf-new-date';date.style.setProperty('--wpf-date-color',getComputedStyle(source).color);row.append(date);
 const hidden=[footer];if(!footer.contains(source))hidden.push(source);
 // Collapse native footer-only wrappers, including ones with hidden shortcodes.
 // Never collapse a post header, body or a wrapper with other visible content.
 function footerOnly(parent){
  if(parent===post||parent.matches('.replytext,.replyuser,.replyuser-inner,.reply')||parent.querySelector('.replytext,.replyuser,.replyuser-inner,.reply'))return false;
  const w=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){
   const n=w.currentNode;
   if(n.nodeValue.trim()&&visible(n.parentElement)&&!hidden.some(e=>e.contains(n)))return false;
  }
  for(const e of $$('a[href],button,input,textarea,select,img,iframe,video,audio,canvas,svg',parent)){
   if(visible(e)&&!hidden.some(h=>h.contains(e)))return false;
  }
  return true;
 }
 for(const node of [footer,source]){
  for(let p=node.parentElement;p&&p!==post;p=p.parentElement){
   if(hidden.includes(p))continue;
   if(!footerOnly(p))break;
   hidden.push(p);
  }
 }
 const state={row,source,date,actions,hidden,rawDate:(source.innerText||source.textContent).trim().replace(/\s+/g,' ')};sync(state);post.append(row);
 for(const e of hidden)e.classList.add('wpf-native-hidden');
 post.classList.add('wpf-new-ready');states.set(post,state);failures.delete(post);
 if(diagnostic?.isConnected&&!$$('.reply').some(p=>failures.has(p)&&!p.classList.contains('wpf-new-ready')))diagnostic.remove();
}
let frame=0;const pending=new Set();
function schedule(post){
 if(!location.pathname.startsWith('/thread/'))return;
 if(post)pending.add(post);else for(const p of $$('.reply'))pending.add(p);
 if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;const list=[...pending];pending.clear();for(const p of list)if(p.isConnected)apply(p);});
}
function start(){
 applyOptions();ensureSettings();schedule();[100,350,800,1500,2500].forEach(ms=>setTimeout(()=>{ensureSettings();schedule();},ms));
 new MutationObserver(records=>{
  for(const r of records){
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   if(target?.closest('#wpf-settings,.wpf-new-row'))continue;
   if([...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('#wpe-panel,.wpe-box')||n.querySelector('#wpe-panel,.wpe-box'))))ensureSettings();
   if(!location.pathname.startsWith('/thread/'))continue;
   const p=target?.closest('.reply');
   if(p){schedule(p);continue;}
   for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.matches('.reply'))schedule(n);else for(const p of $$('.reply',n))schedule(p);}
  }
 }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed','aria-disabled','disabled']});
 new MutationObserver(()=>schedule()).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pageshow',()=>{options=loadOptions();applyOptions();ensureSettings();schedule();});
 window.addEventListener('storage',e=>{if(e.key===SETTINGS_KEY||e.key===null){options=loadOptions();applyOptions();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
