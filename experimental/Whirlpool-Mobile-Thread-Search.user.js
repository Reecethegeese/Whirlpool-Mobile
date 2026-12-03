// ==UserScript==
// @name Whirlpool+ Experimental — Thread Search
// @version 1.2.0
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Search.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Search.user.js
// ==/UserScript==
// Private experimental add-on. No changes to public suite.
// Searches only pages requested by the user, never indexes in the background.
(function(){
'use strict';
if(window.__wpThreadSearchExperiment)return;
const here=new URL(location.href);
const thread=here.pathname.match(/^\/thread\/([a-z0-9-]+)\/?$/i)?.[1];
if(!thread||here.origin!=='https://forums.whirlpool.net.au'||here.searchParams.has('action')||here.searchParams.has('ux')||here.searchParams.has('ur')||here.searchParams.has('um'))return;
window.__wpThreadSearchExperiment=true;
const WAIT=1200, MAX_BYTES=3000000, MAX_RESULTS=100;
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const mk=(tag,t,c)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(c)e.className=c;return e;};
function btn(text,fn){const b=mk('button',text);b.type='button';b.addEventListener('click',fn);return b;}
const normal=s=>String(s||'').replace(/\s+/g,' ').trim();
function queryTerms(q){return Array.from(String(q).toLowerCase().matchAll(/"([^"]+)"|([^\s"]+)/g),m=>normal(m[1]||m[2])).filter(Boolean);}
function matchPost(p,terms,author){return (!author||p.author.toLowerCase().includes(author.toLowerCase()))&&terms.every(t=>p.body.toLowerCase().includes(t));}
function snippet(body,terms){const low=body.toLowerCase();const positions=terms.map(t=>low.indexOf(t)).filter(x=>x>=0);const start=Math.max(0,(positions.length?Math.min(...positions):0)-65);return {text:body.slice(start,start+260),before:start>0,after:body.length>start+260};}
function highlighted(node,body,terms){const x=snippet(body,terms),low=x.text.toLowerCase();let i=0;if(x.before)node.append('…');while(i<x.text.length){let pos=-1,term='';for(const t of terms){const p=low.indexOf(t,i);if(p>=0&&(pos<0||p<pos||p===pos&&t.length>term.length)){pos=p;term=t;}}if(pos<0){node.append(x.text.slice(i));break;}node.append(x.text.slice(i,pos),mk('mark',x.text.slice(pos,pos+term.length)));i=pos+term.length;}if(x.after)node.append('…');}
function pageURL(p){const u=new URL('/thread/'+thread,here.origin);if(p!==1)u.searchParams.set('p',String(p));return u;}
function pageInfo(root,url){
const p=url.searchParams.get('p');const explicit=/^[1-9]\d*$/.test(p||'')?Number(p):null;
const groups=$$('#head_pagination,#top_pagination,#foot_pagination,.headbar .pagination,.footbar .pagination,.wpp-native',root).filter(e=>!e.closest('.reply'));
let current=explicit,last=explicit||1,knownLast=false;
for(const g of groups){
for(const e of $$('[aria-current="page"],.current,.selected,.active,.currentpage,.thispage',g)){if(!current&&/^[1-9]\d*$/.test(normal(e.textContent)))current=Number(normal(e.textContent));}
for(const a of $$('a[href]',g)){try{const u=new URL(a.getAttribute('href'),url),raw=u.searchParams.get('p'),label=normal(a.textContent);if(u.origin!==here.origin||u.pathname.replace(/\/$/,'')!=='/thread/'+thread||u.hash||u.searchParams.has('action')||u.searchParams.has('r')||!/^\d+$/.test(raw||''))continue;const n=Number(raw);if(!Number.isSafeInteger(n)||n<1)continue;if(/^\d+$/.test(label)&&Number(label)===n||/^\[?last\b/i.test(label)||/^(next|previous|prev)\b/i.test(label)){last=Math.max(last,n);if(/^\[?last\b/i.test(label))knownLast=true;}}catch{}}
}
// Native pagination may be moved or hidden by WP+. Only accept same-thread page links outside posts.
for(const a of $$('a[href]',root)){if(a.closest('.reply,#wpe-panel,#wph-dashboard,#wps-thread-search,form'))continue;try{const u=new URL(a.getAttribute('href'),url),raw=u.searchParams.get('p'),label=normal(a.textContent);if(u.origin!==here.origin||u.pathname.replace(/\/$/,'')!=='/thread/'+thread||u.hash||u.searchParams.has('action')||u.searchParams.has('r')||!(/^[1-9]\d*$/.test(raw||'')))continue;const n=Number(raw);if(!Number.isSafeInteger(n))continue;if(Number(label)===n||/^\[?last\b/i.test(label)||/^(next|previous|prev)\b/i.test(label)){last=Math.max(last,n);if(/^\[?last\b/i.test(label))knownLast=true;}}catch{}}
const modern=$('.wpp-current',root)?.textContent.replace(/,/g,'').match(/(\d+)\s*\/\s*(\d+)/);
if(modern){if(!current)current=Number(modern[1]);last=Math.max(last,Number(modern[2]));}
if(!current&&!url.search&&!url.hash)current=1;
if(!groups.length&&!modern&&current===1)knownLast=true;
return {current,last:Math.max(last,current||1),knownLast};
}
function idOf(post){const direct=post.id.match(/^rr?(\d+)$/)?.[1];if(direct)return direct;for(const e of $$('[id],[name]',post)){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}for(let e=post.previousElementSibling,i=0;e&&i<3&&!e.matches('.reply');e=e.previousElementSibling,i++){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}return null;}
function blockList(){try{const s=JSON.parse(localStorage.getItem('wpmPublic_v1:wpEnhancedSettings_v1')||'null');if(!s||s.block===false)return new Set();return new Set(String(s.blocked||'').split('\n').map(x=>x.split(',')[0].trim()).filter(x=>/^\d+$/.test(x)));}catch{return new Set();}}
function extract(root,page,url,blocked,includeQuotes){
const list=[];
for(const post of $$('.reply',root)){
if(post.matches('.wpe-block-hidden,.wpe-collapsed,[hidden]'))continue;
const author=$$('.replyuser a[href],.replyuser-inner a[href]',post).find(a=>{try{return /^\/user\/\d+\/?$/.test(new URL(a.getAttribute('href'),url).pathname);}catch{return false;}});
const body=$('.replytext',post);if(!author||!body||body.hidden)continue;
const aid=new URL(author.getAttribute('href'),url).pathname.match(/\d+/)?.[0];if(blocked.has(aid))continue;
const copy=body.cloneNode(true);
for(const e of $$('script,style,button,iframe,object,embed,template,.wpe-media,.wpe-quick-users,.wpm-toolbar,.wpe-block-placeholder,[hidden]',copy))e.remove();
if(!includeQuotes)for(const e of $$('blockquote,p.reference,.quote,.quoted',copy))e.remove();
for(const e of $$('br,p,div,li,blockquote,pre,h1,h2,h3',copy))e.append(' ');
const text=normal(copy.textContent);if(!text)continue;
const id=idOf(post);let link=null;
if(id){const u=new URL(url.href);u.hash='r'+id;link=u.href;}
else for(const a of $$('a[href]',post)){if(a.closest('.replytext'))continue;try{const u=new URL(a.getAttribute('href'),url);if(u.hostname==='whrl.pl'&&/^\/R[\w]+$/i.test(u.pathname)){u.protocol='https:';link=u.href;break;}}catch{}}
if(!link)continue;
list.push({key:id||link,author:normal(author.textContent.replace(/⭐/g,'')),date:normal($('.replydate',post)?.textContent||$('time',post)?.textContent||''),body:text,page,link});
}
return list;
}
const cache=new Map();let dialog,query,author,quotes,scope,search,next,stop,status,results,controller=null,busy=false,lastQuery='',matches=new Map(),checked=new Set(),moreAt=null,currentInfo,searchEnd=0,searchScope='all',knownEnd=false;
function setBusy(on){busy=on;search.disabled=on;next.disabled=on||moreAt===null;stop.disabled=!on;query.disabled=on;author.disabled=on;quotes.disabled=on;scope.disabled=on;}
function makeResult(p,terms){const row=mk('article',null,'wps-result'),a=mk('a',p.author+' · Page '+p.page);a.href=p.link;a.addEventListener('click',()=>{dialog.close();});const date=mk('small',p.date);const body=mk('p');highlighted(body,p.body,terms);row.append(a);if(p.date)row.append(date);row.append(body);return row;}
function render(terms){results.replaceChildren();for(const p of Array.from(matches.values()).slice(0,MAX_RESULTS))results.append(makeResult(p,terms));}
function addPosts(posts,terms,name){for(const p of posts)if(matchPost(p,terms,name)&&!matches.has(p.key))matches.set(p.key,p);}
function summary(){return matches.size+' matching posts · '+checked.size+' page'+(checked.size===1?'':'s')+' searched'+(matches.size>MAX_RESULTS?' · first '+MAX_RESULTS+' shown':'');}
async function getPage(p,signal){
if(p===currentInfo.current)return {root:document,url:here};
if(cache.has(p))return cache.get(p);
const url=pageURL(p);
const timeout=setTimeout(()=>controller?.abort('timeout'),15000);
try{
const res=await fetch(url.href,{credentials:'same-origin',redirect:'error',signal,cache:'no-store',headers:{Accept:'text/html'}});
if(!res.ok)throw Error('Page '+p+' returned HTTP '+res.status);
if(!/text\/html/i.test(res.headers.get('content-type')||''))throw Error('Unexpected page format');
if(Number(res.headers.get('content-length')||0)>MAX_BYTES)throw Error('Page too large');
let html='';
if(res.body?.getReader){const reader=res.body.getReader(),decoder=new TextDecoder();let bytes=0;try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BYTES){await reader.cancel();throw Error('Page too large');}html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{reader.releaseLock();}}
else{html=await res.text();if(html.length>MAX_BYTES)throw Error('Page too large');}
const template=document.createElement('template');template.innerHTML=html;const root=template.content;
if(!$('.reply .replytext',root))throw Error('No readable posts on page '+p+' — search stopped');
const info=pageInfo(root,url);
const marked=$$('#head_pagination [aria-current="page"],#foot_pagination [aria-current="page"],#head_pagination .current,#foot_pagination .current,#head_pagination .selected,#foot_pagination .selected',root).map(e=>normal(e.textContent)).filter(t=>/^[1-9]\d*$/.test(t));
if(info.current!==p||marked.length&&marked.every(t=>Number(t)!==p))throw Error('Unexpected page number — search stopped');
const entry={root,url};cache.set(p,entry);while(cache.size>10)cache.delete(cache.keys().next().value);return entry;
}finally{clearTimeout(timeout);}
}
async function run(continuing=false){
if(busy)return;
const terms=queryTerms(query.value),name=normal(author.value);
if(!terms.length&&!name){status.textContent='Enter a keyword or username first.';return;}
if(query.value.length>160||name.length>80){status.textContent='Search text is too long.';return;}
const signature=JSON.stringify([terms,name,quotes.checked,scope.value]);
currentInfo=pageInfo(document,here);
if(continuing&&signature!==lastQuery){status.textContent='Search options changed. Tap Search to start again.';return;}
if(!continuing){
    searchScope=scope.value;
    const first=searchScope==='current'?currentInfo.current:searchScope==='latest'?Math.max(1,currentInfo.last-4):1;
    if(!first){status.textContent='Cannot identify the current page. Open a numbered thread page.';return;}
    const end=searchScope==='current'?first:currentInfo.last;
    if(end-first+1>50&&!confirm('This thread has at least '+(end-first+1)+' pages to search. It may take several minutes and use mobile data. Continue?'))return;
    matches=new Map();checked=new Set();moreAt=first;lastQuery=signature;searchEnd=end;knownEnd=currentInfo.knownLast;
}
if(moreAt===null)return;
controller=new AbortController();const signal=controller.signal;
setBusy(true);render(terms);
try{
const blocked=blockList();
for(let n=moreAt;n<=searchEnd;n++){
if(signal.aborted)throw Error('Search stopped');
status.textContent='Searching page '+n+' of '+(knownEnd?'':'at least ')+searchEnd+'… '+summary();
if(checked.has(n)){moreAt=n+1;continue;}
if(n!==currentInfo.current&&!cache.has(n)){await new Promise(resolve=>setTimeout(resolve,WAIT));if(signal.aborted)throw Error('Search stopped');}
const {root,url}=await getPage(n,signal);
if(signal.aborted)throw Error('Search stopped');
const info=pageInfo(root,url);
if(searchScope!=='current'){
    const oldEnd=searchEnd;
    searchEnd=Math.max(searchEnd,info.last);knownEnd=knownEnd||info.knownLast;
    if(oldEnd<51&&searchEnd>=51&&n<searchEnd&&!confirm('More pages were discovered ('+searchEnd+' total). Continue searching?')){moreAt=n;throw Error('Paused before continuing');}
}
const posts=extract(root,n,url,blocked,quotes.checked);
addPosts(posts,terms,name);checked.add(n);moreAt=n+1;render(terms);
}
if(moreAt>searchEnd)moreAt=null;
status.textContent=summary()+(searchScope==='all'?(knownEnd?' · whole thread searched.':' · all known pages searched; last page not independently confirmed.'):' · search complete.');
}catch(e){status.textContent=summary()+' · '+(signal.aborted?'Stopped or timed out.':String(e.message||e).slice(0,140))+'.';}
finally{controller=null;setBusy(false);next.hidden=moreAt===null;next.textContent='Resume search';}
}
function open(){
currentInfo=pageInfo(document,here);
if(!dialog){
dialog=mk('dialog');dialog.id='wps-thread-search';dialog.setAttribute('aria-label','WP+ Search thread');
const header=mk('header');header.append(mk('h2','Search this thread · v1.2'),btn('Close',()=>dialog.close()));
query=mk('input');query.type='search';query.placeholder='Keywords or "exact phrase"';query.maxLength=160;query.setAttribute('aria-label','Search keywords');
author=mk('input');author.type='text';author.placeholder='Username (optional)';author.maxLength=80;author.setAttribute('aria-label','Username');
scope=mk('select');scope.setAttribute('aria-label','Search range');
for(const [v,t] of [['all','Whole thread (default)'],['current','Current page only'],['latest','Latest 5 pages']]){const o=mk('option',t);o.value=v;scope.append(o);}
const range=mk('label','Search range');range.append(scope);
quotes=mk('input');quotes.type='checkbox';const quoteLabel=mk('label');quoteLabel.append(quotes,' Include quoted text');
const actions=mk('div',null,'wps-actions');
search=btn('Search',()=>run(false));next=btn('Resume search',()=>run(true));next.disabled=true;next.hidden=true;stop=btn('Stop',()=>controller?.abort());stop.disabled=true;
actions.append(search,next,stop);
status=mk('p','Searches the whole thread by default. Results appear progressively. Large threads take longer.');status.setAttribute('role','status');
results=mk('div',null,'wps-results');
dialog.append(header,query,author,range,quoteLabel,actions,status,results);
document.body.append(dialog);dialog.addEventListener('close',()=>controller?.abort());dialog.addEventListener('cancel',()=>controller?.abort());
query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run(false);}});
}
if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');dialog.scrollTop=0;}
}
function mount(){if($('#wps-thread-button')||!$('.reply'))return;const first=$('.reply');const b=btn('⌕ Search thread',open);b.id='wps-thread-button';b.setAttribute('aria-label','Search this thread');b.title='WP+ Thread Search v1.2';const wrap=mk('div',null,'wps-entry');wrap.append(b);first.parentElement.insertBefore(wrap,first);}
const style=mk('style');style.textContent=`
#wps-thread-button{padding:7px 12px!important;border:1px solid #8887!important;border-radius:9px!important;background:transparent!important;color:inherit!important;font:600 13px system-ui,sans-serif!important;cursor:pointer}
.wps-entry{display:flex!important;justify-content:center!important;width:100%!important;box-sizing:border-box!important;margin:8px 0!important}
#wps-thread-search{width:min(94vw,580px)!important;max-height:86vh!important;overflow:auto!important;box-sizing:border-box!important;border:1px solid #80808088!important;border-radius:16px!important;background:#20242c!important;color:#f3f5f8!important;color-scheme:dark!important;padding:15px!important;font:15px/1.45 system-ui,sans-serif!important;overscroll-behavior:contain}
#wps-thread-search::backdrop{background:#0008}html body #wps-thread-search,html body #wps-thread-search *{box-sizing:border-box;color:#f3f5f8!important;text-shadow:none!important}html body #wps-thread-search input::placeholder{color:#b8c1cd!important;opacity:1!important}html body #wps-thread-search select,html body #wps-thread-search option{background:#29333f!important;color:#f3f5f8!important}
#wps-thread-search header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
#wps-thread-search h2{font:700 19px system-ui,sans-serif!important;color:inherit!important;background:none!important;margin:0!important}
#wps-thread-search select,#wps-thread-search input:not([type=checkbox]){width:100%!important;padding:10px!important;border:1px solid #8888!important;border-radius:8px!important;background:transparent!important;color:inherit!important;font:16px system-ui,sans-serif!important;margin:4px 0 8px!important}
#wps-thread-search label{display:block;margin:5px 0!important;color:inherit!important}
html body #wps-thread-search button[hidden]{display:none!important}
#wps-thread-search button{border:1px solid #8888!important;border-radius:8px!important;padding:8px!important;font:600 13px system-ui,sans-serif!important;color:inherit!important;background:#8882!important;cursor:pointer;white-space:normal!important}
#wps-thread-search button:disabled{opacity:.4!important;cursor:default}
#wps-thread-search .wps-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#wps-thread-search .wps-result{border-top:1px solid #8885;padding:10px 0!important;overflow-wrap:anywhere}
#wps-thread-search .wps-result a{font-weight:700!important;color:inherit!important;text-decoration:underline!important}
#wps-thread-search small{display:block;opacity:.75;margin-top:2px}#wps-thread-search p{margin:6px 0!important;color:inherit!important;font:inherit!important}
html body #wps-thread-search mark{background:#ffd85e!important;color:#171717!important}html body #wps-thread-search .wps-result a{color:#9dc9ff!important}html body #wps-thread-search small{color:#c1cad5!important;opacity:1!important}
`;
(document.head||document.documentElement).append(style);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('pagehide',()=>controller?.abort());
})();
