// ==UserScript==
// @name Whirlpool+ Experimental - Hidden Post Diagnostic
// @version 1.0.0
// @description Inspect moderator-hidden post placeholders already present in the current page. No network requests.
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-end
// ==/UserScript==
(function(){
'use strict';
if(document.getElementById('wpm-hidden-check'))return;
const pattern=/This post was (?:hidden|deleted|removed) by a moderator(?:\s*\([^)]*\))?/i;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function hidden(el,root){
 for(let e=el;e;e=e.parentElement){
  const st=getComputedStyle(e);
  if(e.hidden||st.display==='none'||st.visibility==='hidden'||st.visibility==='collapse'||st.contentVisibility==='hidden'||e.getAttribute('aria-hidden')==='true')return true;
  if(e===root)break;
 }
 return false;
}
function find(){
 const found=[],seen=new Set(),walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(!pattern.test(node.nodeValue))continue;
  const e=node.parentElement;
  if(!e||e.closest('#wpm-hidden-check,script,style,textarea,input'))continue;
  let root=e.closest('.reply,.deletedreply,.replydeleted,.reply-deleted,.hiddenreply,[id^="reply-"]');
  if(root&&root.querySelectorAll('.reply').length>0)root=null;
  if(!root){
   root=e;
   for(let i=0;i<4&&root.parentElement;i++){
    const p=root.parentElement;
    if(p===document.body||p.matches('#replies,#replylist,#content,main')||p.querySelector('.reply')||[...clean(p.textContent).matchAll(new RegExp(pattern.source,'gi'))].length!==1||clean(p.textContent).length>6000)break;
    root=p;
    if(/User\s*#\s*\d+/i.test(root.textContent))break;
   }
  }
  if(seen.has(root))continue;
  seen.add(root);found.push({root,notice:clean(node.nodeValue),marker:e});
 }
 return found;
}
function report(){
 const rows=find(),lines=['HIDDEN POST DIAGNOSTIC v1.0.0',location.pathname+location.search,'Moderator placeholders: '+rows.length,'No network requests. Current DOM only.',''];
 rows.forEach(({root,notice,marker},i)=>{
  const body=root.querySelector('.replytext,.replybody,.postbody,.post-content')||marker.closest('.replytext')||null;
  const hiddenText=[],comments=[],templates=[],attrs=[];
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_COMMENT);
  let n;
  while((n=tw.nextNode())){
   const t=clean(n.nodeValue);
   if(!t||pattern.test(t))continue;
   if(n.nodeType===8){comments.push(t);continue;}
   const e=n.parentElement;
   if(!e||e.closest('script,style,textarea,svg,.replyuser,.replyuser-inner,.replytools,.replydate'))continue;
   if(hidden(e,root))hiddenText.push(t);
  }
  for(const t of root.querySelectorAll('template')){const v=clean(t.content.textContent);if(v)templates.push(v);}
  for(const e of [root,...root.querySelectorAll('*')]){
   for(const a of e.attributes){
    if(/^data-(?:post(?:-?body|-?text|-?content)|reply(?:-?body|-?text|-?content)|original(?:-?text|-?content)|body|content|message|text)$/i.test(a.name)&&clean(a.value))attrs.push(a.name+': '+clean(a.value));
   }
  }
  const rootText=clean(root.textContent);
  const bodyText=body?clean(body.textContent).replace(pattern,'').trim():'';
  const short=(a)=>a.slice(0,5).map(t=>t.slice(0,350)).join(' | ');
  lines.push('POST '+(i+1), 'Notice: '+notice.slice(0,180),'Container: '+root.tagName.toLowerCase()+(root.id?' #'+root.id:'')+(root.className&&typeof root.className==='string'?' .'+root.className.slice(0,120):''),'Container text: '+rootText.slice(0,500),'Post body excluding notice: '+(body?bodyText.slice(0,400)||'(empty)':'(no recognised body element)'),'Hidden text nodes: '+hiddenText.length+(hiddenText.length?' — '+short(hiddenText):''),'HTML comments: '+comments.length+(comments.length?' — '+short(comments):''),'Template text: '+templates.length+(templates.length?' — '+short(templates):''),'Possible content attributes: '+attrs.length+(attrs.length?' — '+short(attrs):''),'Result: '+(bodyText||hiddenText.length||comments.length||templates.length||attrs.length?'Additional material found; review above (may be ordinary markup, not original post).':'No extra post content found in inspected container.'),'');
 });
 if(!rows.length)lines.push('No matching moderation placeholders found on this page.');
 return lines.join('\n');
}
const wrap=document.createElement('div');wrap.id='wpm-hidden-check';
wrap.style.cssText='position:fixed;bottom:88px;right:12px;z-index:2147483645;font:14px system-ui,sans-serif;color:#fff;';
const b=document.createElement('button');b.textContent='Check hidden posts';b.style.cssText='background:#235b9e;color:white;border:1px solid white;padding:10px;border-radius:9px;font:600 13px system-ui,sans-serif;box-shadow:0 2px 10px #0005;';
b.onclick=()=>{
 const old=wrap.querySelector('section');if(old){old.remove();return;}
 const section=document.createElement('section');section.style.cssText='position:fixed;inset:8vh 12px 12vh;background:#20242b;color:#fff;border:1px solid #888;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 20px #0008;';
 const heading=document.createElement('strong');heading.textContent='Hidden post check — local only';
 const area=document.createElement('textarea');area.readOnly=true;area.value=report();area.style.cssText='flex:1;min-height:0;width:100%;box-sizing:border-box;background:#11151b;color:#fff;font:12px/1.4 monospace;resize:none;padding:8px;';
 const copy=document.createElement('button');copy.textContent='Copy report';copy.onclick=async()=>{try{await navigator.clipboard.writeText(area.value);copy.textContent='Copied';}catch{area.focus();area.select();copy.textContent='Select and copy manually';}};
 const close=document.createElement('button');close.textContent='Close';close.onclick=()=>section.remove();
 for(const x of [copy,close])x.style.cssText='padding:9px;color:#111;background:#eee;border:0;border-radius:6px;';
 section.append(heading,area,copy,close);wrap.append(section);
};
wrap.append(b);document.body.append(wrap);
})();
