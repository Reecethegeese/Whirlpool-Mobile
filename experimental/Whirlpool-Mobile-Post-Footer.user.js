// ==UserScript==
// @name         WP+ Post Footer Icons Preview
// @namespace    wp-plus-preview
// @version      1.1
// @description  Compact post footer with icons; hide URL when Share is available
// @match        https://forums.whirlpool.net.au/thread/*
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
const label=e=>(e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase();
const paths={reply:'M9 10H4l5-5 M4 10l5 5 M4 10h9a6 6 0 0 1 6 6v3',herring:'M5 21V4 M5 5c5-5 9 4 14 0v10c-5 4-9-4-14 0',save:'M6 3h12v18l-6-4-6 4z',share:'M12 15V3 M7 8l5-5 5 5 M5 12v9h14v-9',quote:'M4 5h16v12H9l-5 4z M9 9h2v3H9z M15 9h2v3h-2z',edit:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3'};
const order={reply:1,herring:2,edit:3,save:4,share:5,quote:6};
const icons=Object.entries(paths).map(([k,d])=>{
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 return 'html body .reply .wpf-action[data-wpf-kind="'+k+'"]::before{--wpf-icon:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")}';
}).join('\n');
const style=document.createElement('style');
style.textContent=`
html.wpm-tools body .reply .replytools.wpf-has-share .wpf-url{display:none!important}
html.wpm-tools body .reply:not(.wpe-collapsed):not(.wpe-block-hidden) .replytools.wpf-ready{
 display:flex!important;align-items:center!important;justify-content:space-between!important;flex-wrap:wrap!important;
 gap:2px 5px!important;float:none!important;clear:both!important;width:100%!important;max-width:none!important;flex:0 0 100%!important;box-sizing:border-box!important;margin-top:8px!important;
}
html.wpm-tools body .reply:not(.wpe-collapsed):not(.wpe-block-hidden) .replytools.wpf-ready .wpf-flatten,
html.wpm-tools body .reply:not(.wpe-collapsed):not(.wpe-block-hidden) .replytools.wpf-ready .wpm-toolbar.wpm-inline.wpf-flatten{display:contents!important}
html.wpm-tools body .reply:not(.wpe-collapsed):not(.wpe-block-hidden) .replytools.wpf-ready .wpf-action{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;
 flex:0 0 auto!important;float:none!important;vertical-align:middle!important;
 margin:0!important;padding:2px 0!important;border:0!important;border-radius:0!important;
 box-shadow:none!important;background:transparent!important;min-height:22px!important;min-width:0!important;height:auto!important;
 font-family:inherit!important;font-size:9.5px!important;font-weight:500!important;line-height:1.25!important;
 text-decoration:none!important;text-transform:capitalize!important;white-space:nowrap!important;
}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-action[data-wpf-kind="reply"]{font-weight:600!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-action:is([data-wpf-kind="quote"],[data-wpf-kind="save"])[aria-pressed="true"]{color:#b89449!important;font-weight:700!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-action svg{display:none!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-action::before{
 content:"";display:inline-block!important;width:10px;height:10px;flex:0 0 10px;background:currentColor;
 -webkit-mask:var(--wpf-icon) center/contain no-repeat;mask:var(--wpf-icon) center/contain no-repeat;
}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-action:focus-visible{outline:1px solid currentColor!important;outline-offset:2px!important}
html.wpm-tools body .reply.wpf-post-ready .replydate{clear:both!important;float:none!important;text-align:right!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-date{flex:0 0 100%!important;width:100%!important;order:20!important;text-align:right!important}
html.wpm-tools body .reply.wpf-post-ready .wpf-footer-parent{display:block!important;float:none!important;clear:both!important;width:100%!important;max-width:none!important;box-sizing:border-box!important}
html.wpm-tools body .reply .replytools.wpf-ready > br,html.wpm-tools body .reply .replytools.wpf-ready .wpf-flatten > br{display:none!important}
html.wpm-tools body .reply.wpf-post-ready .wpf-date-original{display:none!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-compact-date{display:block!important;flex:0 0 auto!important;order:20!important;margin-left:auto!important;white-space:nowrap!important;text-align:right!important;font-size:9px!important;font-weight:400!important;line-height:1.25!important;opacity:.85}
html:not(.wpm-tools) body .wpf-compact-date,html body .replytools:not(.wpf-ready) .wpf-compact-date,html body .reply.wpe-collapsed .wpf-compact-date,html body .reply.wpe-block-hidden .wpf-compact-date{display:none!important}
html.wpm-tools body .reply .replytools.wpf-ready .wpf-flatten{margin:0!important;padding:0!important}
`+icons;
(document.head||document.documentElement).append(style);
function classify(e){
 if(e.matches('.wpq-multi'))return 'quote';
 if(e.matches('.wpm-save'))return 'save';
 const t=label(e);
 if(e.closest('.wpm-toolbar'))return t==='share'?'share':null;
 return /^(reply|herring|url|edit)$/.test(t)?t:null;
}
function visible(e){
 if(getComputedStyle(e).visibility==='hidden')return false;
 return !!e.getClientRects().length;
}
function compactDate(raw,year=new Date().getFullYear()){
 const t=String(raw||'').trim().replace(/\s+/g,' ').replace(/^posted\s*/i,'');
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
function updateDate(post,footer,ready){
 let proxy=$('.wpf-compact-date',footer);
 const dates=$$('.replydate',post).filter(d=>!d.closest('.replytext,.replyuser'));
 // Keep edited or unfamiliar dates intact, and never hide interactive date links.
 let source=dates.length===1?dates[0]:null;
 if(source&&!source.contains(footer)&&source.parentElement!==post&&!source.parentElement.contains(footer)&&
    !source.parentElement.querySelector('a[href],button,input,select,textarea,.replytext,.replyuser,.replytools')&&
    /^posted\b/i.test(source.parentElement.textContent.trim())&&source.parentElement.children.length<=3){
  const parent=source.parentElement;
  if(compactDate(parent.textContent))source=parent;
 }
 const raw=source?.textContent.trim()||'';
 const short=ready&&source&&!source.querySelector('a[href],button,input,select,textarea')&&!source.matches('a[href],button')?compactDate(raw):null;
 for(const old of $$('.wpf-date-original',post))if(old!==source||!short)old.classList.remove('wpf-date-original');
 if(!short){proxy?.remove();return;}
 if(!proxy){proxy=document.createElement('span');proxy.className='wpf-compact-date';footer.append(proxy);}
 if(proxy.textContent!==short)proxy.textContent=short;
 if(proxy.title!==raw)proxy.title=raw;
 proxy.setAttribute('aria-label',raw);
 source.classList.add('wpf-date-original');
}
function apply(post){
 if(post.matches('.wpe-collapsed,.wpe-block-hidden'))return;
 const footer=$$('.replytools',post).find(f=>$$('a[href],button',f).some(e=>classify(e)==='reply'));
 if(!footer)return;
 const parent=footer.parentElement;
 // Expand a dedicated footer container, not the post or its body.
 if(parent&&parent!==post&&!parent.querySelector('.replytext,.replyuser,.replyuser-inner,.reply')&&
   [...parent.children].every(e=>e===footer||e.matches('.replydate,br')||!!e.querySelector('.replydate')))parent.classList.add('wpf-footer-parent');
 const actions=$$('a[href],button',footer).map(e=>({e,k:classify(e)})).filter(x=>x.k);
 const share=actions.find(x=>x.k==='share'&&visible(x.e));
 const kinds=new Set(actions.map(x=>x.k));
 const ready=!!share&&['reply','herring','save','share','quote'].every(k=>kinds.has(k));
 footer.classList.toggle('wpf-has-share',!!share);
 for(const {e,k} of actions){
  e.dataset.wpfKind=k;
  e.classList.add(k==='url'?'wpf-url':'wpf-action');
 }
 // Flatten only wrappers with known controls, not unknown content or handlers.
 const known=new Set(actions.map(x=>x.e)),wrappers=new Set();
 for(const date of $$('.replydate',footer))date.classList.add('wpf-date');
 function safe(e){
  if(known.has(e)||e.matches('.replydate,.wpf-compact-date,br'))return true;
  if(e.matches('a,button,input,textarea,select,form,img,svg')||!e.children.length)return false;
  if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return false;
  if(![...e.children].every(safe))return false;
  wrappers.add(e);return true;
 }
 for(const child of footer.children)safe(child);
 for(const old of $$('.wpf-flatten',footer))if(!wrappers.has(old))old.classList.remove('wpf-flatten');
 for(const wrapper of wrappers)wrapper.classList.add('wpf-flatten');
 footer.classList.toggle('wpf-ready',ready);
 post.classList.toggle('wpf-post-ready',ready);
 updateDate(post,footer,ready);
}
for(const [kind,n] of Object.entries(order))style.textContent+='\nhtml.wpm-tools body .reply .replytools.wpf-ready .wpf-action[data-wpf-kind="'+kind+'"]{order:'+n+'!important}';
let frame=0;const pending=new Set();
function schedule(post){
 if(post)pending.add(post);else for(const p of $$('.reply'))pending.add(p);
 if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;const posts=[...pending];pending.clear();for(const p of posts)if(p.isConnected)apply(p);});
}
function start(){
 schedule();
 [100,350,800,1500,2500].forEach(ms=>setTimeout(()=>schedule(),ms));
 const observer=new MutationObserver(records=>{
  for(const r of records){
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   if(target?.closest('.replytools')){const p=target.closest('.reply');if(p)schedule(p);}
   else for(const node of r.addedNodes){
    if(node.nodeType!==1)continue;
    if(node.matches('.reply'))schedule(node);
    else if(node.matches('.replytools,.wpm-toolbar,.wpq-multi')){const p=node.closest('.reply');if(p)schedule(p);}
    else for(const p of $$('.reply',node))schedule(p);
   }
  }
 });
 observer.observe(document.body,{childList:true,subtree:true});
 new MutationObserver(()=>schedule()).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pageshow',()=>schedule());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
