// ==UserScript==
// @name Whirlpool+ Mobile — Archive Search Private Test
// @namespace wp-plus-archive-search-test
// @version 2.7
// @description Limited public archive-view experiment; no standard-page scraping
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-end
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Archive-Search.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Archive-Search.user.js
// ==/UserScript==
// Personal testing only. Not part of the public release. Do not distribute pending moderator review.
(function(){
'use strict';
if(window.__wpArchiveSearchTest||window.__wpThreadSearchExperiment)return;
const here=new URL(location.href),thread=here.pathname.match(/^\/thread\/([a-z0-9]+)\/?$/i)?.[1];
if(!thread||here.origin!=='https://forums.whirlpool.net.au'||['action','ux','ur','um'].some(k=>here.searchParams.has(k)))return;
window.__wpArchiveSearchTest=true;
const MAX_BYTES=3000000,MAX_RESULTS=100,MAX_SECTIONS=1,REQUEST_GAP=60000;
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const mk=(tag,t,c)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(c)e.className=c;return e;};
function btn(text,fn){const b=mk('button',text);b.type='button';b.addEventListener('click',fn);return b;}
const normal=s=>String(s||'').replace(/\s+/g,' ').trim();
const normalAuthor=s=>normal(String(s||'').replace(/[\u200B-\u200D\uFEFF⭐]/g,'')).toLowerCase();
function queryTerms(q){return Array.from(String(q).toLowerCase().matchAll(/"([^"]+)"|([^\s"]+)/g),m=>normal(m[1]||m[2])).filter(Boolean);}
function matchPost(p,terms,author){return (!author||normalAuthor(p.author).includes(normalAuthor(author)))&&terms.every(t=>p.body.toLowerCase().includes(t));}
function snippet(body,terms){const low=body.toLowerCase();const positions=terms.map(t=>low.indexOf(t)).filter(x=>x>=0);const start=Math.max(0,(positions.length?Math.min(...positions):0)-65);return {text:body.slice(start,start+260),before:start>0,after:body.length>start+260};}
function highlighted(node,body,terms){const x=snippet(body,terms),low=x.text.toLowerCase();let i=0;if(x.before)node.append('…');while(i<x.text.length){let pos=-1,term='';for(const t of terms){const p=low.indexOf(t,i);if(p>=0&&(pos<0||p<pos||p===pos&&t.length>term.length)){pos=p;term=t;}}if(pos<0){node.append(x.text.slice(i));break;}node.append(x.text.slice(i,pos),mk('mark',x.text.slice(pos,pos+term.length)));i=pos+term.length;}if(x.after)node.append('…');}

function idOf(post){const direct=post.id.match(/^rr?(\d+)$/)?.[1];if(direct)return direct;for(const e of $$('[id],[name]',post)){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}for(let e=post.previousElementSibling,i=0;e&&i<3&&!e.matches('.reply');e=e.previousElementSibling,i++){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}return null;}
function blockList(){try{const s=JSON.parse(localStorage.getItem('wpmPublic_v1:wpEnhancedSettings_v1')||'null');if(!s||s.block===false)return new Set();return new Set(String(s.blocked||'').split('\n').map(x=>x.split(',')[0].trim()).filter(x=>/^\d+$/.test(x)));}catch{return new Set();}}
function postDate(metadata){
 const nodes=$$('time,.replydate,.replytime,.replyposted,.postdate,.posted,[datetime]',metadata);
 const dateLike=t=>/^(?:posted\s+)?(?:today\b|yesterday\b|\d{4}[-/](?:[a-z]{3}|\d{1,2})[-/]\d{1,2}\b|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b|\d{1,2}\s+[a-z]{3,9}\s+\d{4}\b)/i.test(t);
 const clean=t=>normal(t).replace(/^posted\s+/i,'').replace(/\s+edited\b.*$/i,'');
 const candidates=[...nodes,...$$('*',metadata).filter(e=>!e.closest('.replyuser,.replyuser-inner')&&e.children.length<4)];
 let fallback='';
 for(const e of candidates){
  const t=clean(e.textContent),title=clean(e.getAttribute('title')),iso=normal(e.getAttribute('datetime'));
  if(iso&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso)){
   if(t&&dateLike(t)&&/\d{1,2}:\d{2}/.test(t))return t;
   return iso.replace('T',' ').replace(/(\d{2}:\d{2}):\d{2}(?:\.\d+)?/,'$1');
  }
  for(const value of [t,title]){
   if(!value||value.length>110||!dateLike(value))continue;
   if(/\d{1,2}:\d{2}/.test(value))return value;
   if(!fallback)fallback=value;
  }
 }
 return fallback;
}
function orderPosts(posts,newest){
 // Native numeric reply IDs provide chronological order; otherwise retain archive order.
 const allIds=posts.every(p=>Number.isSafeInteger(p.postId)&&p.postId>0);
 return [...posts].sort((a,b)=>{
  const delta=allIds?(a.postId-b.postId||a.order-b.order):a.order-b.order;
  return newest?-delta:delta;
 });
}
function extract(root,page,url,includeQuotes){
const list=[];
for(const [index,post] of $$('.reply',root).entries()){
const estimatedPage=(page-1)*SECTION_PAGES+Math.floor(index/20)+1;
if(index>=SECTION_PAGES*20)break;
if(post.matches('.wpe-block-hidden,.wpe-collapsed,[hidden]'))continue;
const authorLinks=$$('.replyuser a[href],.replyuser-inner a[href]',post).filter(a=>{try{return /^\/user\/\d+\/?$/.test(new URL(a.getAttribute('href'),url).pathname);}catch{return false;}});
const author=authorLinks.find(a=>normalAuthor(a.textContent))||authorLinks[0];
const body=$('.replytext',post);if(!author||!body||body.hidden)continue;
const aid=new URL(author.getAttribute('href'),url).pathname.match(/\d+/)?.[0];
const copy=body.cloneNode(true);
for(const e of $$('script,style,button,iframe,object,embed,template,.wpe-media,.wpe-quick-users,.wpm-toolbar,.wpe-block-placeholder,[hidden]',copy))e.remove();
if(!includeQuotes)for(const e of $$('blockquote,p.reference,.quote,.quoted',copy))e.remove();
for(const e of $$('br,p,div,li,blockquote,pre,h1,h2,h3',copy))e.append(' ');
const text=normal(copy.textContent);if(!text)continue;
const id=idOf(post);let link=null;
// Prefer Whirlpool's own permanent post reference, not an unpaged thread hash.
// Some archive templates expose the reference as plain text rather than an anchor.
const metadata=post.cloneNode(true);
for(const e of $$(' .replytext,blockquote,script,style,template',metadata))e.remove();
for(const a of $$('a[href]',metadata)){
 try{
 const u=new URL(a.getAttribute('href'),url);
 if(u.hostname==='whrl.pl'&&/^\/R[A-Za-z0-9]+$/.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password){link='https://whrl.pl'+u.pathname;break;}
 }catch{}
}
if(!link){
 const m=metadata.textContent.match(/\bwhrl\.pl\/(R[A-Za-z0-9]+)\b/);
 if(m)link='https://whrl.pl/'+m[1];
}
if(!link&&id){
 for(const a of $$('a[href]',metadata)){
  try{
   const u=new URL(a.getAttribute('href'),url);
   if(u.origin===here.origin&&u.pathname.replace(/\/$/,'')==='/thread/'+thread&&u.hash==='#r'+id&&/^[1-9]\d*$/.test(u.searchParams.get('p')||'')&&[...u.searchParams.keys()].every(k=>k==='p')){link=u.href;break;}
  }catch{}
 }
}
// If there is no native normal-view permalink, open the exact archive post instead.
if(!link&&id){const u=archiveURL(url.href);if(u){u.hash='r'+id;link=u.href;}}
if(!link)continue;
list.push({key:id||link,postId:id?Number(id):null,order:index,aid,author:normal(author.textContent.replace(/⭐/g,'')),date:postDate(metadata),body:text,page:estimatedPage,link});
}
return list;
}

function archiveURL(value,base=here){
 try{
 const u=new URL(value,base);
 if(u.origin!==here.origin||u.search||u.hash||u.username||u.password)return null;
 const m=u.pathname.match(/^\/archive\/([a-z0-9]+)(?:-([1-9]\d*))?\/?$/i);
 return m?.[1]===thread?u:null;
 }catch{return null;}
}
function sectionNumber(u){return Number(u.pathname.match(/-(\d+)\/?$/)?.[1]||1);}
// Archive sections observed to cover roughly 800 posts / 40 standard pages.
// Estimated navigation only: do not claim exact page coverage.
const SECTION_PAGES=40;
const sections=new Map(),nativeSections=new Map();
let range=null;
function recentRange(last){
 if(!Number.isSafeInteger(last)||last<1)return null;
 const lastSection=Math.ceil(last/SECTION_PAGES);
 return {first:(lastSection-1)*SECTION_PAGES+1,last,firstSection:lastSection,lastSection};
}
function pageCount(){
 const text=$('.wpp-current')?.textContent.replace(/,/g,'')||'';
 const count=text.match(/\d+\s*\/\s*(\d+)/);
 return count?Number(count[1]):null;
}
function collectSections(root=document,base=here){
 for(const a of $$('a[href]',root)){
  if(a.closest('.reply,#wpe-panel,#wpa-archive-search,form'))continue;
  const u=archiveURL(a.getAttribute('href'),base);
  if(u&&Number.isSafeInteger(sectionNumber(u)))nativeSections.set(sectionNumber(u),u.href);
 }
}
function configureRange(){
 if(attempted)return !!range;
 range=recentRange(pageCount());sections.clear();
 if(!range)return false;
 for(let n=range.firstSection;n<=range.lastSection;n++){
  const url=nativeSections.get(n)||new URL('/archive/'+thread+(n===1?'':'-'+n),here.origin).href;
  if(archiveURL(url))sections.set(n,url);
 }
 return sections.size>0;
}
let cache=null,attempted=false,requests=0,bytes=0,loadMs=0,controller=null,busy=false,dialog,query,author,quotes,exact,includeBlocked,search,stop,status,results;
const requestKey='wpArchiveTestLastRequest';
function previousRequest(){
 try{return Number(sessionStorage.getItem(requestKey)||0);}catch{throw Error('Session storage unavailable; request not made.');}
}
async function fetchSection(archive,signal){
 const safeURL=archiveURL(archive.href),n=sectionNumber(archive);
 if(!safeURL||n<range.firstSection||n>range.lastSection||sections.get(n)!==safeURL.href||requests>=MAX_SECTIONS)throw Error('Archive URL rejected. No request made.');
 if(Date.now()-previousRequest()<REQUEST_GAP)throw Error('Limited test: wait at least 60 seconds between archive requests.');
 if(signal.aborted)throw new DOMException('Stopped','AbortError');
 try{sessionStorage.setItem(requestKey,String(Date.now()));}catch{throw Error('Session storage unavailable; request not made.');}
 attempted=true;requests++;
 status.textContent='Loading latest archive section…';
 const requestController=new AbortController(),abort=()=>requestController.abort();
 signal.addEventListener('abort',abort,{once:true});
 const timeout=setTimeout(abort,12000);
 try{
 const res=await fetch(safeURL.href,{credentials:'omit',redirect:'error',cache:'default',signal:requestController.signal,referrerPolicy:'no-referrer'});
 if(res.redirected||!archiveURL(res.url)||res.url!==safeURL.href)throw Error('Unexpected archive response URL. Stopped.');
 if(!res.ok)throw Error('Archive HTTP '+res.status);
 if(!/text\/html/i.test(res.headers.get('content-type')||''))throw Error('Unexpected archive format');
 if(Number(res.headers.get('content-length')||0)>MAX_BYTES)throw Error('Archive too large for this limited test');
 let html='',sectionBytes=0;
 if(!res.body?.getReader)throw Error('This browser cannot enforce the archive download limit.');
 const reader=res.body.getReader(),decoder=new TextDecoder();
 try{while(true){const {done,value}=await reader.read();if(done)break;sectionBytes+=value.byteLength;bytes+=value.byteLength;if(sectionBytes>MAX_BYTES){await reader.cancel();throw Error('Archive exceeds 3 MB; stopped.');}html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{reader.releaseLock();}
 if(signal.aborted||requestController.signal.aborted)throw new DOMException('Stopped','AbortError');
 const template=document.createElement('template');template.innerHTML=html;
 const root=template.content;
 const back=$$('a[href]',root).some(a=>{try{const u=new URL(a.getAttribute('href'),archive);return u.origin===here.origin&&u.pathname.replace(/\/$/,'')==='/thread/'+thread&&!a.closest('.reply');}catch{return false;}});
 if(!back||!$('.reply .replytext',root))throw Error('Unrecognised archive markup. No other pages requested.');
 return {archivePosts:$$('.reply',root).length,withQuotes:extract(root,n,archive,true),withoutQuotes:extract(root,n,archive,false)};
 }finally{clearTimeout(timeout);signal.removeEventListener('abort',abort);requestController.abort();}
}
async function getArchive(){
 if(cache)return cache;
 if(attempted)throw Error('One archive request per page load. No automatic retries.');
 if(!configureRange()||sections.size!==MAX_SECTIONS)throw Error('Cannot determine latest archive section. No request made.');
 const n=range.lastSection,archive=archiveURL(sections.get(n));
 if(!archive)throw Error('Invalid archive URL. No request made.');
 if(Date.now()-previousRequest()<REQUEST_GAP)throw Error('Limited test: wait at least 60 seconds between archive requests.');
 controller=new AbortController();
 const signal=controller.signal,started=performance.now();
 try{
  const data=await fetchSection(archive,signal);
  if(!data.withQuotes.length)throw Error('No readable posts found in archive. No fallback requests.');
  cache={...data,section:n};
  return cache;
 }finally{loadMs=Math.round(performance.now()-started);controller=null;}
}
function filterBlocked(posts,blocked,include){return include?posts:posts.filter(p=>!blocked.has(p.aid));}
async function run(){
 if(busy)return;
 const terms=exact.checked?[normal(query.value).toLowerCase()].filter(Boolean):queryTerms(query.value),name=normal(author.value);
 if(!terms.length&&!name){status.textContent='Enter a keyword or username.';return;}
 busy=true;search.disabled=true;stop.disabled=false;results.replaceChildren();
 status.textContent=cache?'Searching cached archive locally…':'Preparing recent archive search…';
 try{
 const wasCached=!!cache,data=await getArchive(),allPosts=quotes.checked?data.withQuotes:data.withoutQuotes;
 const blocked=blockList(),posts=filterBlocked(allPosts,blocked,includeBlocked.checked),excluded=allPosts.length-posts.length;
 const found=posts.filter(p=>matchPost(p,terms,name));
 let newest=true,matches=orderPosts(found,newest),shown=0,list=mk('div');
 const sortRow=mk('div',null,'wpa-sort-row'),sortButton=btn('Newest first ↓',()=>{
  newest=!newest;sortButton.textContent=newest?'Newest first ↓':'Oldest first ↑';matches=orderPosts(found,newest);shown=0;list.replaceChildren();showMore();
 });
 sortButton.setAttribute('aria-label','Toggle newest or oldest first');
 if(found.length){sortRow.append(mk('small','Sort results'),sortButton);results.append(sortRow,list);}
 function showMore(){
 const end=Math.min(matches.length,shown+MAX_RESULTS);
 for(const p of matches.slice(shown,end)){
 const row=mk('article',null,'wpa-archive-result'),link=mk('a',p.author);link.href=p.link;
 link.title=p.link.includes('/archive/')?'Open archived post':'Open original post';
 link.addEventListener('click',()=>{if(dialog?.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}});
 const resultHead=mk('div',null,'wpa-result-head'),go=mk('a','Go to post','wpa-go-post');
 go.href=p.link;go.title=link.title;go.setAttribute('aria-label','Go to post by '+p.author);
 go.addEventListener('click',()=>{if(dialog?.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}});
 resultHead.append(link,go);
 const body=mk('p');highlighted(body,p.body,terms);row.append(resultHead);if(blocked.has(p.aid))row.append(mk('small','Blocked user'));row.append(mk('small',p.date||'Date and time unavailable','wpa-result-date'));row.append(body);list.append(row);
 }
 shown=end;
 status.textContent=matches.length+' matches · '+posts.length+' searchable posts of '+data.archivePosts+' archive posts · '+(excluded?excluded+' blocked posts excluded · ':'')+(wasCached?'0 new requests (memory cache)':requests+' archive request(s) · '+(bytes/1024).toFixed(0)+' KB')+' · '+'Archive section '+data.section+' · Estimated pages '+range.first+'–'+range.last+' · '+'Showing '+shown+' of '+matches.length+'.';
 if(shown<matches.length){const more=btn('Show next '+Math.min(MAX_RESULTS,matches.length-shown)+' results (no requests)',()=>{more.remove();showMore();});list.append(more);}
 }
 showMore();
 if(!matches.length){
  results.append(mk('p','No matching posts in this archive section. Older sections are not searched.'));
  const names=[...new Set(posts.map(p=>p.author).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  if(names.length){
   const details=mk('details'),summary=mk('summary','View '+names.length+' searchable usernames (cached)');
   details.append(summary,mk('p',names.join(' · ')));results.append(details);
  }
 }
 }catch(e){status.textContent=(e.name==='AbortError'?'Stopped or timed out':String(e.message||e))+' · '+requests+' archive request(s).';}
 finally{busy=false;search.disabled=false;stop.disabled=true;}
}
function enableSwipeClose(panel){
 let start=null;
 function reset(){start=null;}
 panel.addEventListener('touchstart',e=>{
  reset();
  if(e.touches.length!==1||panel.scrollTop>2||e.target.closest('button,a,input,select,textarea,label,[contenteditable]'))return;
  const t=e.touches[0];start={id:t.identifier,x:t.clientX,y:t.clientY};
 },{passive:true});
 panel.addEventListener('touchmove',e=>{
  if(!start)return;
  if(e.touches.length!==1||panel.scrollTop>2){reset();return;}
  const t=e.touches[0];if(t.identifier!==start.id){reset();return;}
  const dx=t.clientX-start.x,dy=t.clientY-start.y;
  if(dy<-12||(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy))){reset();return;}
  if(dy>14&&dy>Math.abs(dx)*1.5&&e.cancelable)e.preventDefault();
 },{passive:false});
 panel.addEventListener('touchend',e=>{
  if(!start)return;
  const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
  const origin=start;reset();
  if(!t||panel.scrollTop>2||e.touches.length)return;
  const dy=t.clientY-origin.y,dx=t.clientX-origin.x;
  if(dy>=80&&dy>Math.abs(dx)*1.5){
   if(e.cancelable)e.preventDefault();
   controller?.abort();
   if(typeof panel.close==='function')panel.close();else panel.removeAttribute('open');
  }
 },{passive:false});
 panel.addEventListener('touchcancel',reset,{passive:true});
 panel.addEventListener('close',reset);
}
function open(){
 if(!dialog){
 dialog=mk('dialog');dialog.id='wpa-archive-search';
 const grip=mk('div',null,'wpa-swipe-grip');grip.setAttribute('aria-hidden','true');
 const close=btn('Close',()=>dialog.close()),head=mk('header'),heading=mk('div');heading.append(mk('h2','Search archive'),mk('small','v2.7 · Private test'));head.append(heading,close);
 query=mk('input');query.type='search';query.placeholder='Keywords or "exact phrase"';query.maxLength=160;query.setAttribute('aria-label','Search keywords');query.name='wp_archive_terms';
 author=mk('input');author.type='search';author.placeholder='Post author (optional)';author.maxLength=80;author.setAttribute('aria-label','Filter by post author');author.name='wp_archive_post_author';
 for(const field of [query,author]){
  field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false;
  field.setAttribute('data-lpignore','true');field.setAttribute('data-1p-ignore','true');field.setAttribute('data-bwignore','true');field.setAttribute('data-form-type','other');
 }
 quotes=mk('input');quotes.type='checkbox';const label=mk('label');label.append(quotes,' Include quoted text');
 exact=mk('input');exact.type='checkbox';const exactLabel=mk('label');exactLabel.append(exact,' Exact phrase');
 includeBlocked=mk('input');includeBlocked.type='checkbox';const blockedLabel=mk('label');blockedLabel.append(includeBlocked,' Include blocked users');
 search=btn('Search archive',run);search.className='wpa-primary';stop=btn('Stop',()=>controller?.abort());stop.disabled=true;
 const actions=mk('div',null,'wpa-archive-actions');actions.append(search,stop);
 const note=mk('p','Searches cover the latest archive section (up to approximately 40 pages).'+(range?' Estimated pages '+range.first+'–'+range.last+'.':''),'wpa-scope-note');
 const aboutPanel=mk('section',null,'wpa-about-panel');aboutPanel.id='wpa-archive-about';aboutPanel.hidden=true;
 const aboutButton=btn('About archive search limits',()=>{
  const expanded=aboutPanel.hidden;aboutPanel.hidden=!expanded;
  aboutButton.setAttribute('aria-expanded',String(expanded));
 });
 aboutButton.className='wpa-about-button';aboutButton.setAttribute('aria-controls',aboutPanel.id);aboutButton.setAttribute('aria-expanded','false');
 aboutPanel.append(mk('p','Archive search is designed to minimise requests to Whirlpool. It searches only the latest estimated public archive section, which contains up to approximately 40 normal pages (800 posts). The newest section may contain fewer posts. Searching additional sections would require additional requests, so this feature deliberately does not do that.'));
 const limits=mk('ul');
 for(const item of [
  'Strictly one archive request attempt per thread page load, initiated manually by pressing Search archive.',
  'At least 60 seconds between archive requests in the same browser tab, including after navigating or refreshing.',
  'Only same-origin public archive URLs for the current thread are permitted. Ordinary thread pages are never fetched by the search.',
  'No redirects, login credentials or cookies are sent with the archive request.',
  'No automatic retries, prefetching, scheduled or background downloading.',
  '3 MB response-size limit and 12-second request timeout. Stop or close the search to cancel an active request.',
  'If a request fails, returns unexpected content or exceeds the limits, the search stops. There is no fallback to ordinary page scraping.',
  'Downloaded posts are processed locally in memory; repeat searches, changes to search filters and showing more results require no additional archive requests.',
  'At most 800 archive post elements are examined. Results are shown in batches of 100.',
  'Blocked users are excluded by default. Include blocked users changes only the local search filter, not your block list, and makes no additional archive requests.',
  'Archive HTML is parsed in an inert template, not inserted into the live page. No embedded archive media or scripts are intentionally loaded or executed.',
  'The search cache is not saved permanently and is discarded when the page is unloaded.'
 ])limits.append(mk('li',item));
 aboutPanel.append(limits,mk('p','These safeguards reduce request volume, but do not imply Whirlpool approval. This feature is for limited personal testing pending moderator review.'));
 status=mk('p','');status.setAttribute('role','status');
 results=mk('div',null,'wpa-archive-results');dialog.append(grip,head,query,author,exactLabel,label,blockedLabel,actions,note,aboutButton,aboutPanel,status,results);enableSwipeClose(dialog);
 document.body.append(dialog);dialog.addEventListener('close',()=>controller?.abort());dialog.addEventListener('cancel',()=>controller?.abort());
 query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
 }
 if(!dialog.open){if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');dialog.scrollTop=0;}
}
const style=mk('style');style.textContent=`
#wpa-archive-entry{display:flex;justify-content:center;margin:8px 0}
html body .wps-preview-top.wpa-with-archive{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important}
html body .wps-preview-top.wpa-with-archive #wpa-archive-entry{margin:0!important;min-width:0}
html body .wps-preview-top.wpa-with-archive #wpa-archive-button{padding:5px 7px!important;font-size:12px!important;white-space:nowrap!important}
#wpa-archive-button{padding:7px 12px;border:1px solid #8887;border-radius:9px;background:transparent;color:inherit;font:600 13px system-ui,sans-serif}
#wpa-archive-search{width:min(94vw,580px)!important;max-height:76vh!important;max-height:76dvh!important;margin:auto!important;inset:0!important;overflow:auto!important;box-sizing:border-box!important;border:1px solid #80808088!important;border-radius:16px!important;background:#20242c!important;color:#f3f5f8!important;color-scheme:dark!important;padding:15px!important;font:15px/1.45 system-ui,sans-serif!important;overscroll-behavior:contain}
#wpa-archive-search::backdrop{background:#0008}html body #wpa-archive-search,html body #wpa-archive-search *{box-sizing:border-box;color:#f3f5f8!important;text-shadow:none!important}html body #wpa-archive-search input::placeholder{color:#b8c1cd!important;opacity:1!important}html body #wpa-archive-search select,html body #wpa-archive-search option{background:#29333f!important;color:#f3f5f8!important}
#wpa-archive-search .wpa-swipe-grip{height:18px;margin:-6px 0 3px!important;display:flex;justify-content:center;align-items:center;touch-action:none}
#wpa-archive-search .wpa-swipe-grip::before{content:'';width:35px;height:4px;border-radius:4px;background:#a7b2c280}
#wpa-archive-search header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
#wpa-archive-search h2{font:700 19px system-ui,sans-serif!important;color:inherit!important;background:none!important;margin:0!important}
#wpa-archive-search select,#wpa-archive-search input:not([type=checkbox]){width:100%!important;padding:10px!important;border:1px solid #8888!important;border-radius:8px!important;background:transparent!important;color:inherit!important;font:16px system-ui,sans-serif!important;margin:4px 0 8px!important}
#wpa-archive-search label{display:block;margin:5px 0!important;color:inherit!important}
html body #wpa-archive-search button[hidden]{display:none!important}
#wpa-archive-search button{border:1px solid #8888!important;border-radius:8px!important;padding:8px!important;font:600 13px system-ui,sans-serif!important;color:inherit!important;background:#8882!important;cursor:pointer;white-space:normal!important}
#wpa-archive-search button.wpa-primary{background:#2563eb!important;border-color:#2563eb!important;padding:9px 15px!important}\nhtml body #wpa-archive-search .wpa-scope-note{font-size:13px!important;color:#b8c1cd!important}\n#wpa-archive-search button:disabled{opacity:.4!important;cursor:default}
html body #wpa-archive-search .wpa-about-panel[hidden]{display:none!important}
html body #wpa-archive-search .wpa-about-button{background:transparent!important;border-color:#8886!important;color:#9dc9ff!important;font-size:13px!important;margin:2px 0 6px!important;text-align:left}
#wpa-archive-search .wpa-about-panel{border:1px solid #8885;border-radius:9px;padding:10px;margin:3px 0 10px;font-size:13px;line-height:1.45}
#wpa-archive-search .wpa-about-panel ul{padding-left:20px!important;margin:8px 0!important;list-style:disc!important}
#wpa-archive-search .wpa-about-panel li{display:list-item!important;margin:5px 0!important}
#wpa-archive-search .wpa-archive-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#wpa-archive-search .wpa-archive-result{border-top:1px solid #8885;padding:10px 0!important;overflow-wrap:anywhere}
#wpa-archive-search .wpa-archive-result a{font-weight:700!important;color:inherit!important;text-decoration:underline!important}
#wpa-archive-search .wpa-sort-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}
html body #wpa-archive-search .wpa-sort-row button{color:#9dc9ff!important;border-color:#9dc9ff66!important;font-size:13px!important}
html body #wpa-archive-search .wpa-result-date{font-size:12px!important;margin:3px 0 6px!important}
#wpa-archive-search .wpa-result-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
#wpa-archive-search .wpa-result-head>a:first-child{min-width:0;overflow-wrap:anywhere}
html body #wpa-archive-search .wpa-archive-result a.wpa-go-post{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto;white-space:nowrap!important;padding:6px 10px!important;min-height:32px;line-height:1.25!important;border:1px solid #9dc9ff66!important;border-radius:7px!important;background:#9dc9ff12!important;color:#9dc9ff!important;font:600 12px system-ui,sans-serif!important;text-decoration:none!important}
html body #wpa-archive-search .wpa-archive-result a.wpa-go-post:active{background:#9dc9ff30!important}
#wpa-archive-search small{display:block;opacity:.75;margin-top:2px}#wpa-archive-search p{margin:6px 0!important;color:inherit!important;font:inherit!important}
html body #wpa-archive-search mark{background:#ffd85e!important;color:#171717!important}html body #wpa-archive-search .wpa-archive-result a{color:#9dc9ff!important}html body #wpa-archive-search small{color:#c1cad5!important;opacity:1!important}
`;
(document.head||document.documentElement).append(style);
function mount(){
 if($('#wpa-archive-entry')||$('#wps-thread-button')||window.__wpThreadSearchExperiment)return;
 const first=$('.reply');if(!first)return;
 collectSections();configureRange();
 const entry=mk('div');entry.id='wpa-archive-entry';
 const button=btn('⌕ Search archive',open);button.id='wpa-archive-button';
 if(!range){button.disabled=true;button.textContent='Archive unavailable';button.title='Thread page count unavailable.';}
 entry.append(button);first.before(entry);placeButton();
}
function placeButton(){
 const entry=$('#wpa-archive-entry'),top=$('.wps-preview-top');
 if(!entry||!top||top.contains(entry)||top.children.length!==2)return;
 top.insertBefore(entry,top.children[1]);top.classList.add('wpa-with-archive');
}
mount();[800,2000,3600].forEach(ms=>setTimeout(()=>{collectSections();if(!attempted)configureRange();const b=$('#wpa-archive-button');if(b&&range){b.disabled=false;b.textContent='⌕ Search archive';}mount();placeButton();},ms));
window.addEventListener('pagehide',()=>controller?.abort());
})();
