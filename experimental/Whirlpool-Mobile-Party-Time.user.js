// ==UserScript==
// @name Whirlpool+ Experimental - Party Time
// @version 1.0.2
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||window.__wpPartyTime)return;
    window.__wpPartyTime=true;
    const prefix='wpPartyTime_v2:';
    const norm=s=>String(s||'').replace(/[^a-z]/gi,'').toLowerCase();
    const colors=['#ff367e','#f9c52f','#31b9ff','#32dba0','#a16aff','#ff8133'];
    const rand=(a,b)=>a+Math.random()*(b-a);
    let overlay=null, cleanup=0, frame=0, debounce=0;
    const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function celebrate(message){
        if(document.hidden)return;
        clearTimeout(cleanup);
        if(overlay)overlay.remove();
        const root=document.createElement('div');
        overlay=root;root.id='wp-party-overlay';
        root.setAttribute('aria-hidden','true');
        root.style.cssText='position:fixed!important;inset:0!important;overflow:hidden!important;pointer-events:none!important;z-index:2147483646!important;contain:strict!important;';
        const glow=document.createElement('div');
        glow.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 20%,rgba(255,189,46,.36) 100%);box-shadow:inset 0 0 70px rgba(255,90,160,.3);';
        root.append(glow);
        const banner=document.createElement('div');
        banner.textContent='🥳 '+message+' 🎉';
        banner.style.cssText='position:absolute;top:18%;left:50%;transform:translateX(-50%);max-width:88%;width:max-content;box-sizing:border-box;padding:14px 20px;border:2px solid #ffd45e;border-radius:20px;background:#25203a;color:#fff;font:800 20px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px #0005;';
        root.append(banner);
        document.body.append(root);
        if(!reduced()&&typeof root.animate==='function'){
            glow.animate([{opacity:.2},{opacity:1,offset:.25},{opacity:0}],{duration:4200,fill:'forwards'});
            banner.animate([{opacity:0,transform:'translate(-50%, -25px) scale(.8)'},{opacity:1,transform:'translate(-50%, 0) scale(1.05)',offset:.12},{opacity:1,transform:'translate(-50%, 0) scale(1)',offset:.8},{opacity:0,transform:'translate(-50%, -15px)'}],{duration:4200,fill:'forwards'});
            for(let i=0;i<100;i++){
                const p=document.createElement('span');
                p.style.cssText='position:absolute;top:-25px;left:'+rand(0,100)+'%;width:'+rand(5,11)+'px;height:'+rand(8,17)+'px;background:'+colors[i%colors.length]+';border-radius:'+(i%4===0?'50%':'2px')+';';
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+rand(-150,150)+'px,110vh) rotate('+rand(-950,950)+'deg)',opacity:.8,offset:.88},{opacity:0,transform:'translate('+rand(-150,150)+'px,120vh) rotate(900deg)'}],{duration:rand(2300,3900),delay:rand(0,300),fill:'both',easing:'linear'});
            }
            for(let i=0;i<16;i++){
                const p=document.createElement('span');
                p.textContent=i%3===0?'🥳':i%3===1?'🎈':'🎉';
                p.style.cssText='position:absolute;bottom:-80px;left:'+rand(0,93)+'%;font-size:'+rand(28,54)+'px;line-height:1;filter:drop-shadow(0 3px 4px #0003);';
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(-12deg)',opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{transform:'translate('+rand(-60,60)+'px,-125vh) rotate(14deg)',opacity:0}],{duration:rand(2900,3900),delay:rand(0,300),fill:'both',easing:'ease-out'});
            }
        }else{
            banner.textContent='🎈 🥳 '+message+' 🎉 🎈';
        }
        cleanup=setTimeout(()=>{root.remove();if(overlay===root)overlay=null;},4400);
    }
    function heading(){
        return [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(e=>norm(e.textContent)==='recentactivity');
    }
    function mount(h){
        if(document.getElementById('wp-party-test'))return;
        const b=document.createElement('button');
        b.type='button';b.id='wp-party-test';b.textContent='🎉 Test party';
        b.style.cssText='display:block;margin:4px 0 8px auto;padding:5px 10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:600 12px system-ui,sans-serif;';
        b.addEventListener('click',()=>celebrate('PARTY TIME!'));
        h.after(b);
    }
    function status(h,message){
        let el=document.getElementById('wp-party-status');
        if(!el){
            el=document.createElement('small');el.id='wp-party-status';
            el.style.cssText='display:block;text-align:right;font:11px/1.4 system-ui,sans-serif;opacity:.75;margin:0 0 6px;';
            (document.getElementById('wp-party-test')||h).after(el);
        }
        if(el.textContent!==message)el.textContent=message;
    }
    function kind(c){
        const n=norm(c.textContent);
        if(c.classList.contains('wpco-heading')||n==='totalyours')return 'combined';
        if(c.classList.contains('wpu-total-heading')||n==='totalreplies'||n==='total')return 'total';
        if(['userreplies','yourreplies','user','yours'].includes(n))return 'user';
        if(c.classList.contains('wpco-last')||['last','lastreply','lastpost','lastactivity'].includes(n))return 'last';
        return '';
    }
    function column(c){return [...c.parentElement.cells].slice(0,c.cellIndex).reduce((a,e)=>a+e.colSpan,0);}
    function at(row,index){let n=0;for(const c of row.cells){if(n<=index&&index<n+c.colSpan)return c;n+=c.colSpan;}return null;}
    function thread(row){
        for(const a of row.querySelectorAll('a[href]')){
            if(a.closest('tr')!==row)continue;
            try{const u=new URL(a.href,location.href);if(u.origin===location.origin&&/^\/thread\/[^/]+\/?$/.test(u.pathname))return u.pathname.replace(/\/$/,'');}catch{}
        }
        return null;
    }
    function count(source){
        if(!source)return null;
        const candidates=[source.textContent,source.getAttribute('aria-label'),source.title,...[...source.querySelectorAll('[title],[aria-label]')].flatMap(e=>[e.title,e.getAttribute('aria-label')])];
        for(const s of candidates){
            const raw=String(s||'').trim().replace(/^total replies\s*:\s*/i,'').replace(/\s*replies$/i,'').replace(/[,\s]/g,'');
            if(/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw)))return {value:Number(raw),exact:true};
        }
        const m=source.textContent.trim().replace(/[,\s]/g,'').match(/^(\d+(?:\.\d+)?)([km])$/i);
        if(m)return {value:Number(m[1])*(m[2].toLowerCase()==='k'?1000:1000000),exact:false};
        return null;
    }
    function lastId(cell,id){
        if(!cell)return null;
        let found=null;
        for(const a of cell.querySelectorAll('a[href]')){
            try{
                const u=new URL(a.href,location.href);
                if(u.origin!==location.origin||u.pathname.replace(/\/$/,'')!==id||u.searchParams.has('action'))continue;
                const m=u.hash.match(/^#(?:r|reply|post)(\d+)$/i);
                const raw=m?.[1]||u.searchParams.get('r');
                if(raw&&/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw)))found=Math.max(found||0,Number(raw));
            }catch{}
        }
        return found;
    }
    function snapshot(h){
        const result={};
        for(const t of document.querySelectorAll('table')){
            if(!t.classList.contains('wpco-table')&&!(h.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING)&&!t.contains(h))continue;
            const rows=[...t.rows];
            const header=rows.find(r=>[...r.cells].some(c=>['combined','total'].includes(kind(c)))&&[...r.cells].some(c=>['last','user','combined'].includes(kind(c))));
            if(!header&&!t.classList.contains('wpco-table'))continue;
            const tc=header&&[...header.cells].find(c=>['total','combined'].includes(kind(c)));
            const lc=header&&[...header.cells].find(c=>kind(c)==='last');
            for(const row of rows){
                if(row===header)continue;
                const id=thread(row);if(!id)continue;
                const source=row.querySelector('.wpco-total')||(tc&&kind(tc)==='total'?at(row,column(tc)):null);
                const total=count(source),last=lastId(lc?at(row,column(lc)):null,id);
                if(total||last!==null)result[id]={total,last};
            }
        }
        return result;
    }
    function scan(){
        if(document.hidden)return;
        const h=heading();if(!h)return;
        mount(h);
        const counts=snapshot(h),ids=Object.keys(counts);
        if(!ids.length){status(h,'Party: no readable thread counts yet');return;}
        // Stable per-profile baseline, even if another preview changes the day selector.
        const key=prefix+location.pathname.replace(/\/$/,'');
        let old={};
        try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object')old=saved;}catch{}
        let newCount=0,unknownCount=0;
        for(const id of ids){
            const before=old[id],now=counts[id];
            if(before){
                const a=before.total,b=now.total;
                if(a&&b&&a.exact&&b.exact&&b.value>a.value)newCount+=b.value-a.value;
                else if(a&&b&&!a.exact&&!b.exact&&b.value>a.value)unknownCount++;
                else if(Number.isSafeInteger(before.last)&&Number.isSafeInteger(now.last)&&now.last>before.last)unknownCount++;
            }
            old[id]={total:now.total||before?.total||null,last:now.last??before?.last??null};
        }
        try{localStorage.setItem(key,JSON.stringify(old));}catch{status(h,'Party: local storage unavailable');return;}
        const exact=ids.filter(id=>counts[id].total?.exact).length;
        const last=ids.filter(id=>Number.isSafeInteger(counts[id].last)).length;
        status(h,'Party: tracking '+ids.length+' threads · '+exact+' exact counts · '+last+' post IDs');
        if(unknownCount>0)celebrate('NEW POSTS!');
        else if(newCount>0)celebrate(newCount===1?'NEW POST!':newCount+' NEW POSTS!');
    }
    function schedule(){
        clearTimeout(debounce);debounce=setTimeout(scan,300);
    }
    function start(){
        new MutationObserver(records=>{
            if(records.some(r=>{
                const el=r.target.nodeType===1?r.target:r.target.parentElement;
                if(el?.closest('#wp-party-overlay,#wp-party-test,#wp-party-status'))return false;
                return [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType!==1||!n.matches('#wp-party-overlay,#wp-party-test,#wp-party-status'))||r.type==='characterData';
            }))schedule();
        }).observe(document.body,{childList:true,subtree:true,characterData:true});
        document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
        window.addEventListener('pageshow',schedule);
        schedule();
    }
    if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
