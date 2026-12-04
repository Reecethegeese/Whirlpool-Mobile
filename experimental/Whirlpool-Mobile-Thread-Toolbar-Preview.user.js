// ==UserScript==
// @name Whirlpool+ Experimental — Thread Toolbar Preview
// @version 1.4.3
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Toolbar-Preview.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Thread-Toolbar-Preview.user.js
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
const header=mk('header');header.append(mk('h2','Search this thread · v1.3'),btn('Close',()=>dialog.close()));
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
// Move the original controls, preserving their URLs and event handlers.
// The side controls are siblings of the pagination bar, not its children:
// WP+ may rebuild the five pagination buttons to correct the page count.
let layout=null;
function controlLabel(e){return normal(e.value||e.textContent);}
function directChild(node,row){while(node&&node.parentElement!==row)node=node.parentElement;return node;}
function isBefore(e,first){return !!(e.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING);}
function mount(){
    if($('#wps-thread-button')||!$('.reply'))return;
    const first=$('.reply'),b=btn('⌕ Search thread',open);
    b.id='wps-thread-button';b.setAttribute('aria-label','Search this thread');b.title='WP+ Thread Search v1.3';
    const wrap=mk('div',null,'wps-entry');wrap.append(b);first.parentElement.insertBefore(wrap,first);
}
// Use the native watch control's state, not the fact that it was clicked.
function isWatched(control){
    const label=controlLabel(control).toLowerCase();
    if(/^(unwatch|watched|watching|stop watching)(?:\s+(?:this\s+)?thread)?$/.test(label))return true;
    const pressed=control.getAttribute('aria-pressed');
    if(pressed==='true')return true;
    if(pressed==='false')return false;
    return [control.getAttribute('title'),control.getAttribute('aria-label')].some(v=>/^(unwatch|stop watching|remove from watchlist)(?:\s+(?:this\s+)?thread)?$/i.test(normal(v)));
}
function syncWatch(control){
    control.classList.toggle('wps-watch-active',isWatched(control));
}
function restoreLayout(){
    if(!layout)return;
    const l=layout;layout=null;
    l.watchObserver?.disconnect();
    l.watch.classList.remove('wps-watch-active');
    l.wrap.append(l.search);
    for(const [node,marker] of l.moves){if(marker.parentNode)marker.replaceWith(node);}
    if(l.barMarker.parentNode)l.barMarker.replaceWith(l.bar);
    for(const control of l.controls)control.classList.remove('wps-preview-control','wps-side-watch','wps-side-saved','wps-preview-pin','wps-preview-reply');
    l.bar.classList.remove('wps-middle');
    l.top.remove();l.outer.remove();l.row.classList.remove('wps-preview-toolbar');
    l.wrap.hidden=false;
}
function arrange(){
    mount();
    const first=$('.reply'),searchButton=$('#wps-thread-button'),wrap=$('.wps-entry');
    if(!first||!searchButton||!wrap)return;
    if(layout){
        const l=layout;
        syncWatch(l.watch);
        if(!l.row.isConnected||!l.bar.isConnected||!l.top.contains(searchButton)||
            !l.controls.every(c=>l.row.contains(c))||!l.row.classList.contains('wpx-actions')||
            !fits(l.outer,l.left,l.right,l.bar)||l.top.scrollWidth>l.top.clientWidth+2){
            restoreLayout();
        }
        return;
    }
    const bar=$$('.wpp-pagination').find(e=>isBefore(e,first)&&e.getClientRects().length&&$('.wpp-current',e));
    const row=$$('.wpx-actions').find(e=>isBefore(e,first)&&e.getClientRects().length&&$('[data-wph-pin]',e));
    if(!bar||!row||row===bar||row.contains(bar)||bar.contains(row)||bar.parentElement.matches('ul,ol,table,tbody,thead,tr,form')||row.closest('form'))return;
    const candidates=$$('a[href],button,input[type="submit"],input[type="button"]',row).filter(e=>e.getClientRects().length);
    const watch=candidates.find(e=>/^(watch|watched|unwatch|watching|stop watching)(?:\s+(?:this\s+)?thread)?$/i.test(controlLabel(e)));
    const saved=candidates.find(e=>/^saved$/i.test(controlLabel(e)));
    const reply=candidates.find(e=>/^reply$/i.test(controlLabel(e)));
    const pin=candidates.find(e=>e.matches('button[data-wph-pin]'));
    if(!watch||!saved||!reply||!pin)return;
    const controls=[watch,saved,pin,reply],nodes=controls.map(e=>directChild(e,row));
    if(nodes.some(e=>!e)||new Set(nodes).size!==4)return;
    for(let i=0;i<nodes.length;i++){
        const node=nodes[i],control=controls[i];
        if(control.form&&!node.contains(control.form))return;
        if($$('a[href],button,input,select,textarea',node).some(e=>e!==control&&e.getClientRects().length))return;
    }
    // Preserve any additional native actions (e.g. a visible Back button) by
    // falling back instead of hiding them.
    if(candidates.some(e=>!controls.includes(e)))return;
    const top=mk('div',null,'wps-preview-top');
    const outer=mk('div',null,'wps-nav-row'),left=mk('div',null,'wps-nav-side wps-nav-left'),right=mk('div',null,'wps-nav-side wps-nav-right');
    const topLeft=mk('div',null,'wps-nav-side wps-preview-top-left'),topRight=mk('div',null,'wps-nav-side wps-preview-top-right');
    const moves=nodes.map((node,i)=>[node,document.createComment('WP+ original action '+i)]);
    const barMarker=document.createComment('WP+ original pagination position');
    const replyStyle=getComputedStyle(reply);
    reply.style.setProperty('--wps-reply-bg',replyStyle.backgroundColor);
    reply.style.setProperty('--wps-reply-fg',replyStyle.color);
    for(const [node,marker] of moves)node.before(marker);
    bar.before(barMarker);
    row.classList.add('wps-preview-toolbar');
    for(const c of controls)c.classList.add('wps-preview-control');
    watch.classList.add('wps-side-watch');saved.classList.add('wps-side-saved');
    pin.classList.add('wps-preview-pin');reply.classList.add('wps-preview-reply');
    // All four controls remain descendants of the original .wpx-actions,
    // so main WP+ continues to find its pin and saved controls.
    row.append(top,outer);top.append(topLeft,searchButton,topRight);
    topLeft.append(nodes[0]);topRight.append(nodes[1]);
    outer.append(left,bar,right);left.append(nodes[2]);right.append(nodes[3]);
    bar.classList.add('wps-middle');
    wrap.hidden=true;
    syncWatch(watch);
    const watchObserver=new MutationObserver(()=>syncWatch(watch));
    watchObserver.observe(watch,{attributes:true,attributeFilter:['aria-pressed','aria-label','title','value'],childList:true,characterData:true,subtree:true});
    layout={outer,left,right,bar,row,top,moves,barMarker,controls,wrap,search:searchButton,watch,watchObserver};
    if(!fits(outer,left,right,bar)||top.scrollWidth>top.clientWidth+2)restoreLayout();
}
function fits(outer,left,right,bar){
    const o=outer.getBoundingClientRect(),b=bar.getBoundingClientRect();
    const l=left.getBoundingClientRect(),r=right.getBoundingClientRect();
    const innerWidth=outer.clientWidth;
    return innerWidth>0&&Math.abs((b.left+b.right)/2-(o.left+o.right)/2)<2&&
        l.right<=b.left+1&&b.right<=r.left+1&&
        left.scrollWidth<=left.clientWidth+1&&right.scrollWidth<=right.clientWidth+1&&
        bar.scrollWidth<=bar.clientWidth+1&&outer.scrollWidth<=innerWidth+1;
}
let layoutFrame=0;
function scheduleLayout(){if(layoutFrame)return;layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;arrange();});}
const style=mk('style');style.textContent=`
#wps-thread-button{padding:7px 12px!important;border:1px solid #8887!important;border-radius:9px!important;background:transparent!important;color:inherit!important;font:600 13px system-ui,sans-serif!important;cursor:pointer}
.wps-entry{display:flex!important;justify-content:center!important;width:100%!important;box-sizing:border-box!important;margin:8px 0!important}
html body .wps-entry[hidden]{display:none!important}
html body .wpx-actions > #wps-thread-button{font:600 13px system-ui,sans-serif!important;padding:7px 12px!important;border-radius:9px!important;white-space:nowrap!important}
html body .wps-nav-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;align-items:center!important;gap:3px!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;padding:4px!important;margin:4px 0!important;background:var(--wpm-surface,transparent)!important;color:var(--wpm-text,inherit)!important;border:1px solid #80808040!important;border-radius:9px!important}
html body .wps-nav-side{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important}
html body .wps-nav-side > *{margin:0!important;flex:none}
html body .wps-nav-row .wpp-pagination.wps-middle{width:auto!important;min-width:0!important;margin:0!important;padding:0!important;gap:3px!important;border:0!important;background:transparent!important}
html body .wps-nav-row .wpp-pagination.wps-middle > button:not(.wpp-current){padding:3px 4px!important;min-width:22px!important}
html body .wps-nav-row .wpp-pagination.wps-middle > .wpp-current{padding:5px 8px!important}
html body .wps-nav-side .wps-side-watch,html body .wps-nav-side .wps-side-saved{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:5px 7px!important;margin:0!important;min-height:28px!important;box-sizing:border-box!important;font:600 12px/1.2 system-ui,sans-serif!important;white-space:nowrap!important;border-radius:7px!important;flex:none}
html body .wps-nav-side .wps-side-watch{border:1px solid #80808066!important;background:transparent!important;color:var(--wpm-text,inherit)!important}
html body .wps-nav-side .wps-side-watch.wps-watch-active{background:#817a70!important;color:#fff!important;border-color:#817a70!important}
html body .wps-nav-side .wps-side-saved{border:1px solid #80808066!important;background:transparent!important;color:var(--wpm-text,inherit)!important}
html body .wps-nav-side .wps-side-saved svg{width:15px!important;height:15px!important}
html body .wpx-actions.wps-preview-toolbar{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:5px!important;padding:3px 0!important;margin:3px 0!important;width:100%!important;box-sizing:border-box!important}
html body .wps-preview-top{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;align-items:center!important;gap:4px!important;width:100%!important;padding:0 5px!important;box-sizing:border-box!important}
html body .wps-preview-top #wps-thread-button{padding:5px 9px!important;min-height:29px!important;box-sizing:border-box!important;font:600 12px/1.2 system-ui,sans-serif!important;white-space:nowrap!important;border-radius:7px!important;margin:0!important}
html body .wps-preview-top .wps-nav-side{width:100%!important;min-width:0!important}
html body .wps-preview-top .wps-nav-side > *{width:min(100%,84px)!important;max-width:100%!important;box-sizing:border-box!important}
html body .wps-preview-top .wps-preview-control{width:100%!important;min-height:29px!important;padding:5px 4px!important}
html body .wps-preview-toolbar .wps-nav-row{margin:0!important;padding:4px!important;gap:4px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle{gap:2px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle > button:not(.wpp-current){min-width:19px!important;padding:3px 3px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle > .wpp-current{padding:5px 5px!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-left{justify-content:flex-start!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-right{justify-content:flex-end!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-side > *{width:min(100%,78px)!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
html body .wps-preview-toolbar .wps-nav-row .wps-preview-control{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;box-sizing:border-box!important;min-height:29px!important;padding:4px 4px!important;margin:0!important;white-space:nowrap!important;font:600 11px/1.2 system-ui,sans-serif!important;border-radius:7px!important}
html body .wps-preview-toolbar .wps-nav-row :is(.wps-preview-pin,.wps-preview-reply){width:78px!important;max-width:100%!important;min-width:0!important;height:27px!important;min-height:27px!important;padding:3px 3px!important;gap:2px!important;box-sizing:border-box!important;font-size:10.5px!important}
html body .wps-preview-toolbar .wps-preview-pin svg{width:12px!important;height:12px!important;flex:none!important}
html body .wps-preview-toolbar .wps-nav-row .wps-preview-reply{background:transparent!important;color:var(--wpm-text,inherit)!important;border:1px solid #80808066!important;box-shadow:none!important;text-shadow:none!important}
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
function startLayout(){
    mount();
    // Bounded retries allow the main WP+ build to construct/repair its controls.
    [0,100,350,800,1500,2200,3500].forEach(ms=>setTimeout(scheduleLayout,ms));
    window.addEventListener('resize',scheduleLayout,{passive:true});
    window.addEventListener('pageshow',scheduleLayout);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startLayout,{once:true});else startLayout();
window.addEventListener('pagehide',()=>controller?.abort());
})();
