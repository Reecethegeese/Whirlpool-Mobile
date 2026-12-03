// ==UserScript==
// @name Whirlpool+ Experimental - Reply Sound (Myinstants)
// @version 1.2.0
// @match https://forums.whirlpool.net.au/*
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Reply-Sound-Myinstants.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Reply-Sound-Myinstants.user.js
// @grant none
// @run-at document-end
// ==/UserScript==
// Experimental Soul Browser install workflow: use Whirlpool /go? plus the percent-encoded raw URL.
// Keep experiments on soul-installer-test/experimental/; do not change main or releases for private tests.
// Install: https://forums.whirlpool.net.au/go?https%3A%2F%2Fraw.githubusercontent.com%2FReecethegeese%2FWhirlpool-Mobile%2Fsoul-installer-test%2Fexperimental%2FWhirlpool-Mobile-Reply-Sound-Myinstants.user.js
(function(){
    'use strict';
    // Disable the original reply sound experiment before enabling this variant.
    if(window.__wpReplySound) return;
    window.__wpReplySound=true;
    const KEY='wpmReplySoundExperiment_v1:';
    const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(KEY+k))??f;}catch{return f;}};
    const put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}};
    const normal=s=>String(s||'').replace(/⭐/g,'').trim().toLowerCase();
    let target=normal(get('author',''));
    let seen=new Set(get('seen',[]));
    let audio, playing=false, pending=[], queued=false, trying=false;
    let status;
    async function sound(){
        if(playing)return false;
        playing=true;
        try{
            if(!audio){
                audio=new Audio('https://www.myinstants.com/media/sounds/sadtrombone.swf.mp3');
                audio.preload='none';
                audio.volume=.8;
                const reset=()=>{playing=false;};
                audio.addEventListener('ended',reset);
                audio.addEventListener('error',reset);
                audio.addEventListener('pause',reset);
            }
            audio.currentTime=0;
            await audio.play();
            return true;
        }catch(e){
            playing=false;
            console.warn('WP+ Myinstants sound playback failed:',e);
            return false;
        }
    }
    function identity(){
        try{return normal(JSON.parse(localStorage.getItem('wpmPublic_v1:identity'))?.name);}catch{return '';}
    }
    function postID(post){
        const direct=post.id.match(/^rr?(\d+)$/)?.[1];
        if(direct)return direct;
        for(const a of post.querySelectorAll('a[href]')){
            if(a.closest('.replytext'))continue;
            const u=new URL(a.href,location.href);
            if(u.origin===location.origin&&u.searchParams.get('action')==='reply'&&/^\d+$/.test(u.searchParams.get('r')||''))return u.searchParams.get('r');
        }
        const inner=Array.from(post.querySelectorAll('[id],[name]')).map(e=>(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/)?.[1]).find(Boolean);
        if(inner)return inner;
        for(let e=post.previousElementSibling,i=0;e&&i<3&&!e.matches('.reply');e=e.previousElementSibling,i++){
            const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];
        }
        return null;
    }
    function scan(){
        mount();
        pending=[];
        const me=identity();
        if(!target||!me||!location.pathname.startsWith('/thread/'))return;
        for(const post of document.querySelectorAll('.reply')){
            // WP+ hides blocked posts with CSS; inspect their original quote text without revealing them.
            const author=Array.from(post.querySelectorAll('.replyuser a[href],.replyuser-inner a[href]')).find(a=>/\/user\/\d+\/?$/.test(a.pathname));
            if(!author||normal(author.textContent)!==target)continue;
            const quoted=Array.from(post.querySelectorAll('.replytext p.reference')).some(r=>
                normal(r.textContent.replace(/\s+writes\s*(?:\.{3}|…)\s*$/i,''))===me);
            if(!quoted)continue;
            const id=postID(post);
            if(id&&!seen.has(id))pending.push(id);
        }
        if(pending.length)attempt();
    }
    async function attempt(){
        if(!pending.length||trying||playing||document.hidden)return;
        trying=true;
        const ids=[...pending],author=target;
        try{
            if(await sound()){
                // Only mark posts seen after playback starts successfully.
                if(author===target){
                    ids.forEach(id=>seen.add(id));
                    seen=new Set([...seen].slice(-500));
                    put('seen',[...seen]);pending=pending.filter(id=>!seen.has(id));
                }
            }
        }finally{trying=false;}
    }
    function mount(){
        const box=document.querySelector('#wpe-panel .wpe-box');
        if(!box||box.querySelector('#wp-rsound-settings'))return;
        const section=document.createElement('section');section.id='wp-rsound-settings';
        section.style.cssText='padding:10px 0 14px;border-bottom:1px solid #8886';
        const details=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent='Experimental reply sound (Myinstants)';details.append(summary);
        const label=document.createElement('label');label.className='wpe-field';label.textContent='Play sound for replies quoting me from:';
        const field=document.createElement('input');field.type='text';field.value=target;field.placeholder='Enter exact Whirlpool username';
        field.autocomplete='off';field.style.cssText='display:block;width:100%;box-sizing:border-box;padding:8px;color:inherit;background:transparent;border:1px solid #8888;border-radius:6px';
        label.append(field);
        const save=document.createElement('button');save.type='button';save.textContent='Save username';
        const test=document.createElement('button');test.type='button';test.textContent='Test womp womp v1.2 (Myinstants)';
        test.id='wp-rsound-test';
        status=document.createElement('small');status.textContent=target?'Sound enabled for '+target:'No username set. Test the sound anytime.';
        save.addEventListener('click',()=>{
            target=normal(field.value);put('author',target);
            status.textContent=target?'Sound enabled for '+target:'Reply sound disabled.';
            scan();
        });
        test.addEventListener('click',async()=>{
            if(playing||trying){status.textContent='Sound already playing.';return;}
            status.textContent=await sound()?'Test sound played.':'Audio blocked or unavailable. Check browser permissions or tap Test again.';
        });
        const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';actions.append(save,test);
        details.append(label,actions,status);section.append(details);
        const updates=box.querySelector('#wpu-settings');
        if(updates)updates.after(section);else box.prepend(section);
    }
    function schedule(){
        if(queued)return;queued=true;
        requestAnimationFrame(()=>{queued=false;scan();});
    }
    function start(){
        scan();
        new MutationObserver(records=>{
            if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,#wpe-panel')||n.querySelector('.reply,#wpe-panel')))))schedule();
        }).observe(document.body,{childList:true,subtree:true});
        document.addEventListener('click',e=>{
            if(!e.isTrusted||e.target.closest?.('#wpe-panel'))return;
            if(pending.length)attempt();
        },true);
        document.addEventListener('touchend',e=>{
            if(!e.isTrusted||e.target.closest?.('#wpe-panel'))return;
            if(pending.length)attempt();
        },{capture:true,passive:true});
        window.addEventListener('pageshow',schedule);
    }
    if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
