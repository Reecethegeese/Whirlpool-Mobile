// ==UserScript==
// @name mWP Moderator Footer Fix - Personal Test
// @version 1.0.0
// @description Experimental companion for restricted post footers; preserves native actions.
// @match https://forums.whirlpool.net.au/thread/*
// @grant none
// @run-at document-idle
// ==/UserScript==
(() => {
    'use strict';
    if (window.__mwpRestrictedFooterTest) return;
    window.__mwpRestrictedFooterTest = true;
    const KEY='wpModernSaved_v1', PREF='wp-plus-post-footer-options-v1';
    const q=(r,s)=>r.querySelector(s), all=(r,s)=>Array.from(r.querySelectorAll(s));
    const label=e=>(e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase();
    const controls=f=>all(f,'a[href],button').filter(e=>!e.closest('.mwp-rf-actions,.wpm-toolbar'));
    const visible=e=>!!e?.getClientRects().length;
    function settings(){try{return JSON.parse(localStorage.getItem(PREF)||'{}')||{};}catch{return {};}}
    function saved(){const raw=localStorage.getItem(KEY);if(raw===null)return [];const x=JSON.parse(raw);if(!Array.isArray(x))throw Error('Unexpected saved posts format');return x;}
    function postURL(post,footer){
        for(const a of all(footer,'a[href]')){
            try{const u=new URL(a.href);if(u.hostname==='whrl.pl'&&/^\/[A-Za-z0-9]+\/?$/.test(u.pathname)){u.protocol='https:';return u.href;}}catch{}
        }
        const own=post.id.match(/^rr?(\d+)$/);
        if(own){const u=new URL(location.pathname,location.origin);u.searchParams.set('r',own[1]);u.hash='r'+own[1];return u.href;}
        for(let a=post.previousElementSibling,i=0;a&&i<3;a=a.previousElementSibling,i++){
            if(a.matches('.reply'))break;
            const id=a.getAttribute('name')||a.id;
            if(/^r\d+$/.test(id||'')){const u=new URL(location.href);u.hash=id;return u.href;}
        }
        return null;
    }
    function button(kind,text,click){
        const b=document.createElement('button');b.type='button';b.dataset.kind=kind;b.textContent=text;
        b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();click(b);});return b;
    }
    function refresh(b,url){
        let on=false;try{on=saved().some(x=>x?.url===url);}catch{}
        const value=on?'saved':'save';if(b.textContent!==value)b.textContent=value;
        if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));
    }
    async function share(url){
        try{if(navigator.share){await navigator.share({url});return;}}catch(e){if(e.name==='AbortError')return;}
        try{await navigator.clipboard.writeText(url);return;}catch{}
        prompt('Copy this post link:',url);
    }
    function restore(post){
        const wrap=q(post,'.mwp-rf-actions');
        if(wrap){const bar=q(wrap,'.wpm-toolbar');if(bar)post.append(bar);wrap.remove();}
        if(post.classList.contains('mwp-rf-fixed'))post.classList.remove('mwp-rf-fixed');
    }
    function scan(){
        const prefs=settings();
        for(const post of all(document,'.reply')){
            const enabled=document.documentElement.classList.contains('wpm-tools')&&prefs.modern!==false;
            if(!enabled||post.matches('.wpe-collapsed,.wpe-block-hidden,.wpf-new-ready')){restore(post);continue;}
            const footer=all(post,'.replytools').find(f=>f.closest('.reply')===post&&visible(f));
            if(!footer){restore(post);continue;}
            const native=controls(footer);
            const herring=native.find(e=>label(e)==='herring'||/^herring$/i.test(e.title||'')||/^herring$/i.test(e.getAttribute('aria-label')||''));
            const reply=native.some(e=>label(e)==='reply');
            if(!herring||reply){restore(post);continue;}
            if(!post.classList.contains('mwp-rf-fixed'))post.classList.add('mwp-rf-fixed');
            const url=postURL(post,footer);
            let wrap=q(footer,'.mwp-rf-actions');
            const existing=all(post,'.wpm-toolbar').find(e=>e.closest('.reply')===post);
            if(!existing&&!url)continue;
            if(!wrap){wrap=document.createElement('span');wrap.className='mwp-rf-actions';herring.after(wrap);}
            if(existing){
                for(const b of all(wrap,'button[data-kind]'))b.remove();
                if(existing.parentElement!==wrap)wrap.append(existing);
                for(const b of all(existing,'.wpm-btn')){
                    const kind=b.classList.contains('wpm-save')?'save':label(b)==='share'?'share':null;
                    if(kind)b.classList.toggle('mwp-rf-hide',prefs[kind]===false);
                }
            }else if(url){
                if(!q(wrap,'[data-kind="save"]')){
                    const save=button('save','save',b=>{
                        try{
                            let list=saved();const on=list.some(x=>x?.url===url);
                            if(on)list=list.filter(x=>x?.url!==url);
                            else{
                                const author=q(post,'.replyuser a[href*="/user/"],.replyuser-inner a[href*="/user/"]');
                                list.unshift({url,title:document.title.replace(/\s*[-–|]\s*Whirlpool Forums\s*$/i,'').trim()||'Discussion',author:author?.textContent.trim()||'Whirlpool member'});
                            }
                            localStorage.setItem(KEY,JSON.stringify(list));refresh(b,url);
                        }catch{alert('Unable to save this post. Existing saved posts were not changed.');}
                    });
                    wrap.append(save,button('share','share',()=>share(url)));
                }
                refresh(q(wrap,'[data-kind="save"]'),url);
                for(const b of all(wrap,'button[data-kind]'))b.hidden=prefs[b.dataset.kind]===false;
            }
        }
    }
    const style=document.createElement('style');
    style.textContent=
        'html.wpm-tools body .reply.mwp-rf-fixed .replytools{font-size:11px!important;line-height:1.4!important;white-space:normal!important;}'+
        'html.wpm-tools body .reply.mwp-rf-fixed .replytools a,html.wpm-tools body .reply.mwp-rf-fixed .replytools button{font-size:inherit!important;line-height:inherit!important;}'+
        'html.wpm-tools body .reply.mwp-rf-fixed .mwp-rf-actions{display:inline!important;white-space:normal!important;}'+
        'html.wpm-tools body .reply.mwp-rf-fixed .mwp-rf-actions .wpm-toolbar{display:inline!important;clear:none!important;border:0!important;padding:0!important;margin:0!important;background:transparent!important;}'+
        'html.wpm-tools body .reply.mwp-rf-fixed .mwp-rf-actions button{display:inline!important;min-width:0!important;min-height:0!important;height:auto!important;padding:0!important;margin:0 .25em 0 .6em!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;font:inherit!important;color:var(--wpm-accent,inherit)!important;text-transform:lowercase!important;white-space:nowrap!important;cursor:pointer!important;}'+
        'html body .reply.mwp-rf-fixed .mwp-rf-actions svg{display:none!important;}'+
        'html body .reply.mwp-rf-fixed .mwp-rf-actions [hidden],html body .reply.mwp-rf-fixed .mwp-rf-actions .mwp-rf-hide{display:none!important;}';
    (document.head||document.documentElement).append(style);
    let pending=false;
    function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan();});}
    function start(){
        new MutationObserver(records=>{
            if(records.some(r=>{
                const e=r.target.nodeType===1?r.target:r.target.parentElement;
                return e&&!e.closest('.mwp-rf-actions')&&(r.type==='childList'||e===document.documentElement||e.matches('.reply'));
            }))schedule();
        }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
        document.addEventListener('click',e=>{if(e.target.closest('#wpf-settings,#wpe-panel'))setTimeout(schedule,50);},true);
        window.addEventListener('storage',schedule);
        schedule();[250,800,1800].forEach(ms=>setTimeout(schedule,ms));
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
