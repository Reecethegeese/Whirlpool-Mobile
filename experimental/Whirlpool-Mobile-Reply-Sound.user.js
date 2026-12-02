// ==UserScript==
// @name Whirlpool+ Experimental - Reply Sound
// @version 1.1.0
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-end
// ==/UserScript==
(function(){
    'use strict';
    if(window.__wpReplySound) return;
    window.__wpReplySound=true;
    const KEY='wpmReplySoundExperiment_v1:';
    const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(KEY+k))??f;}catch{return f;}};
    const put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}};
    const normal=s=>String(s||'').replace(/⭐/g,'').trim().toLowerCase();
    let target=normal(get('author',''));
    let seen=new Set(get('seen',[]));
    let context, playing=false, pending=[], queued=false, trying=false;
    let status;
    async function sound(){
        if(playing)return false;
        playing=true;
        let scheduled=false,master;
        try{
            const Audio=window.AudioContext||window.webkitAudioContext;
            if(!Audio)throw Error('Audio unsupported');
            if(!context||context.state==='closed')context=new Audio();
            if(context.state!=='running'){
                await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Audio locked')),800))]);
            }
            if(context.state!=='running')return false;
            const now=context.currentTime+.045;
            master=context.createGain();
            master.gain.value=.36;
            master.connect(context.destination);
            // Original four-note failure sting: low, nasal brass, chromatic descent,
            // with a long drooping final note and slow, exaggerated mute-like wah.
            for(const [offset,freq,end,duration] of [[0,196,193,.34],[.43,185,181,.34],[.86,174.6,169,.38],[1.34,164.8,92,1.12]]){
                const t=now+offset;
                const g=context.createGain(),filter=context.createBiquadFilter();
                const o=context.createOscillator(),body=context.createOscillator();
                const bodyGain=context.createGain();
                const wobble=context.createOscillator(),wobbleGain=context.createGain();
                o.type='sawtooth';body.type='triangle';bodyGain.gain.value=.5;
                for(const voice of [o,body]){
                    voice.frequency.setValueAtTime(freq,t);
                    voice.frequency.setValueAtTime(freq,t+duration*.23);
                    voice.frequency.exponentialRampToValueAtTime(end,t+duration);
                }
                body.detune.value=-5;
                wobble.frequency.value=4.4;wobbleGain.gain.value=8;
                wobble.connect(wobbleGain);wobbleGain.connect(o.detune);wobbleGain.connect(body.detune);
                filter.type='lowpass';filter.Q.value=4;
                filter.frequency.setValueAtTime(430,t);
                filter.frequency.linearRampToValueAtTime(1050,t+.085);
                filter.frequency.exponentialRampToValueAtTime(380,t+duration);
                g.gain.setValueAtTime(.001,t);
                g.gain.linearRampToValueAtTime(.22,t+.045);
                g.gain.setValueAtTime(.19,t+duration*.45);
                g.gain.exponentialRampToValueAtTime(.001,t+duration);
                o.connect(filter);body.connect(bodyGain);bodyGain.connect(filter);
                filter.connect(g);g.connect(master);
                for(const voice of [o,body,wobble]){voice.start(t);voice.stop(t+duration+.02);}
            }
            scheduled=true;
            setTimeout(()=>{master.disconnect();playing=false;},2650);
            return true;
        }catch{master?.disconnect();return false;}
        finally{if(!scheduled)playing=false;}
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
        if(pending.length&&context?.state==='running')attempt();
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
        summary.textContent='Experimental reply sound';details.append(summary);
        const label=document.createElement('label');label.className='wpe-field';label.textContent='Play sound for replies quoting me from:';
        const field=document.createElement('input');field.type='text';field.value=target;field.placeholder='Enter exact Whirlpool username';
        field.autocomplete='off';field.style.cssText='display:block;width:100%;box-sizing:border-box;padding:8px;color:inherit;background:transparent;border:1px solid #8888;border-radius:6px';
        label.append(field);
        const save=document.createElement('button');save.type='button';save.textContent='Save username';
        const test=document.createElement('button');test.type='button';test.textContent='Test womp womp v1.1';
        test.id='wp-rsound-test';
        status=document.createElement('small');status.textContent=target?'Sound enabled for '+target:'No username set. Test the sound anytime.';
        save.addEventListener('click',()=>{
            target=normal(field.value);put('author',target);
            status.textContent=target?'Sound enabled for '+target:'Reply sound disabled.';
            scan();
        });
        test.addEventListener('click',async()=>{
            if(playing||trying){status.textContent='Sound already playing.';return;}
            status.textContent=await sound()?'Test sound played.':'Audio blocked or unavailable. Tap Test again.';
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
