// ==UserScript==
// @name         WP+ Navigation Drawer Modernisation Preview
// @namespace    wp-plus-preview
// @version      1.5
// @description  Modernise the native Whirlpool slide-out navigation
// @match        https://forums.whirlpool.net.au/*
// @match        https://whirlpool.net.au/wiki/*
// @match        https://www.whirlpool.net.au/wiki/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    // Industry News uses a different page shell. Do not style it.
    // Also guard at runtime in case a userscript manager retains older matches.
    const onForum=location.hostname==='forums.whirlpool.net.au';
    const onWiki=['whirlpool.net.au','www.whirlpool.net.au'].includes(location.hostname)&&/^\/wiki(?:\/|$)/i.test(location.pathname);
    if(!onForum&&!onWiki)return;
    if(document.getElementById('wpnd-style'))return;
    const style=document.createElement('style');
    style.id='wpnd-style';
    style.textContent=
      'html body .wpnd-root{--wpnd-surface:var(--wpm-surface,#202b42);--wpnd-text:var(--wpm-text,#e8edf7);background:var(--wpnd-surface)!important;color:var(--wpnd-text)!important;font:14px/1.4 system-ui,sans-serif!important;}' +
      'html body .wpnd-menu{box-sizing:border-box!important;margin:0!important;padding:8px 8px 10px!important;list-style:none!important;background:var(--wpnd-surface,#202b42)!important;}' +
      'html body .wpnd-menu ul,html body .wpnd-menu ol{list-style:none!important;padding:2px 0 5px!important;margin:0!important;background:transparent!important;}' +
      'html body .wpnd-menu li{list-style:none!important;margin:0!important;padding:0!important;background:var(--wpnd-surface,#202b42)!important;background-image:none!important;border:0!important;color:inherit!important;}' +
      'html body .wpnd-menu li::marker{content:""!important}' +
      'html body .wpnd-root a.wpnd-link{box-sizing:border-box!important;display:flex!important;align-items:center!important;gap:9px!important;min-height:37px!important;padding:8px 10px!important;margin:1px 0!important;border:0!important;border-radius:8px!important;background:transparent!important;background-image:none!important;color:var(--wpm-text,#e8edf7)!important;text-decoration:none!important;text-shadow:none!important;font:500 13px/1.3 system-ui,sans-serif!important;white-space:normal!important;overflow-wrap:anywhere!important;}' +
      'html body .wpnd-root a.wpnd-major{min-height:42px!important;padding:9px 10px!important;margin:5px 0!important;font-size:15px!important;font-weight:700!important;background:rgba(128,128,128,.13)!important;}' +
      'html body .wpnd-root a.wpnd-current{background:rgba(128,128,128,.22)!important;}' +
      'html body .wpnd-root a.wpnd-link:active{background:rgba(128,128,128,.25)!important;}' +
      'html body .wpnd-root a.wpnd-link:focus-visible,html body .wpnd-stats-toggle:focus-visible{outline:2px solid currentColor!important;outline-offset:-2px!important;}' +
      'html body .wpnd-root .wpnd-major-heading{box-sizing:border-box!important;display:flex!important;align-items:center!important;gap:9px!important;min-height:42px!important;padding:9px 10px!important;margin:5px 0!important;border-radius:8px!important;background:rgba(128,128,128,.13)!important;color:var(--wpm-text,#e8edf7)!important;font:700 15px/1.3 system-ui,sans-serif!important;text-decoration:none!important;}' +
      '.wpnd-icon{width:17px!important;height:17px!important;min-width:17px!important;flex:none!important;stroke:currentColor!important;fill:none!important;stroke-width:1.7!important;stroke-linecap:round!important;stroke-linejoin:round!important;opacity:.82;}' +
      'html body .wpnd-root .wpnd-profile{display:flex!important;align-items:center!important;gap:9px!important;padding:10px!important;margin:0 0 7px!important;border-bottom:1px solid #80808044!important;color:inherit!important;}' +
      'html body .wpnd-root .wpnd-profile a{min-width:0;flex:1;font-weight:650!important;padding:4px 0!important;}' +
      'html body .wpnd-root .wpnd-profile small{display:block;font-size:11px!important;opacity:.72!important;}' +
      'html body .wpnd-stats-toggle{display:flex!important;align-items:center!important;gap:9px!important;box-sizing:border-box!important;width:calc(100% - 16px)!important;margin:8px!important;padding:10px!important;border:1px solid #80808044!important;border-radius:8px!important;background:rgba(128,128,128,.1)!important;color:inherit!important;font:600 13px/1.3 system-ui,sans-serif!important;cursor:pointer!important;text-align:left!important;}' +
      '.wpnd-stats-toggle .wpnd-arrow{margin-left:auto!important;}' +
      'html body .wpnd-stats-hidden{display:none!important;}' +
      'html body .wpnd-stat-part{font:12px/1.45 system-ui,sans-serif!important;color:inherit!important;}';
    // The wiki is outside WP+'s normal theme engine; use a self-contained
    // colour palette only for elements explicitly identified as drawer UI.
    if(onWiki)style.textContent+=
      'html body .wpnd-wiki-shell,html body .wpnd-wiki-menu{background:#202b42!important;background-image:none!important;color:#e8edf7!important;}' +
      'html body .wpnd-wiki-menu ul,html body .wpnd-wiki-menu li{background:#202b42!important;background-image:none!important;color:#e8edf7!important;}' +
      'html body .wpnd-wiki-menu .wpnd-link,html body .wpnd-wiki-menu .wpnd-major-heading{color:#e8edf7!important;text-shadow:none!important;}' +
      'html body .wpnd-wiki-menu .wpnd-wiki-active{background:#354866!important;color:#ffffff!important;}' +
      'html body .wpnd-wiki-toggle{background:#303c54!important;color:#e8edf7!important;border-color:#54637b!important;}' +
      'html body .wpnd-wiki-stat{background:#202b42!important;color:#dce5f4!important;padding-inline:12px!important;}' +
      'html body .wpnd-wiki-stat a{color:#dce5f4!important;}';
    (document.head||document.documentElement).append(style);
    const norm=s=>(s||'').replace(/\s+/g,' ').trim().toLowerCase();
    const major=new Set(['industry news','discussion forum','knowledge base','private messages']);
    const paths={
        'industry news':'M4 5h16v14H4z M7 8h4v5H7z M14 8h3 M14 11h3 M7 16h10',
        'discussion forum':'M4 4h16v12H9l-5 4z',
        'knowledge base':'M12 5v15 M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z',
        'private messages':'M3 5h18v14H3z M3 6l9 7 9-7',
        'search':'M15 15l5 5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
        'popular topics':'M3 17l6-6 4 4 7-9 M14 6h6v6',
        'newest topics':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l3 2',
        'community rules':'M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z M8 12l3 3 5-6',
        'moderation faq':'M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z M12 8v5 M12 16h.01',
        'whirlpool faq':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.01',
        'rep code of conduct':'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
        'submit news':'M12 5v14 M5 12h14',
        'previous articles':'M3 5h18v14H3z M7 9h10 M7 13h10 M7 16h6',
        'index':'M4 5h16 M4 12h16 M4 19h16',
        'your posts':'M4 4h16v12H9l-5 4z M8 8h8 M8 12h5',
        'watched threads':'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
        'talk with a mod':'M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z',
        'user':'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2',
        'stats':'M4 20V12 M10 20V7 M16 20V3 M22 20H2',
        'arrow':'M6 9l6 6 6-6',
        'default':'M5 12h14 M13 6l6 6-6 6'
    };
    function svg(key,extra=''){
        const ns='http://www.w3.org/2000/svg';
        const s=document.createElementNS(ns,'svg');
        s.setAttribute('viewBox','0 0 24 24');
        s.setAttribute('class','wpnd-icon'+(extra?' '+extra:''));
        s.setAttribute('aria-hidden','true');
        s.setAttribute('focusable','false');
        const p=document.createElementNS(ns,'path');
        p.setAttribute('d',paths[key]||paths.default);s.append(p);return s;
    }
    function common(nodes){
        if(!nodes.length)return null;
        let p=nodes[0].parentElement;
        while(p&&!nodes.every(n=>p.contains(n)))p=p.parentElement;
        return p;
    }
    function safe(e){
        if(!e||e===document.body||e===document.documentElement||
            e.matches('main,article,header,footer,#content,#main,#wrapper,#container,.page')||
            e.closest('#wpe-panel,#wph-dashboard,#wpm-nav,.reply')||
            e.querySelector('main,article,header,footer,#content,#main,.reply,#wpm-nav,#wpe-panel,#wph-dashboard,a[href*="/thread/"]'))return false;
        // A drawer has short navigation labels, not news articles or topic listings.
        if([...e.querySelectorAll('h1,h2,h3,h4')].some(h=>
            !major.has(norm(h.textContent))&&!['local time','membership','big numbers'].includes(norm(h.textContent))))return false;
        return norm(e.textContent).length<3000;
    }
    function majorNodes(scope){
        return [...scope.querySelectorAll('a,h1,h2,h3,h4,h5,h6,span,div,li,dt,strong,b,button')]
            .filter(e=>major.has(norm(e.textContent))&&
                ![...e.children].some(c=>major.has(norm(c.textContent))));
    }
    function findMenu(){
        const core=['industry news','discussion forum','knowledge base'];
        // Start from Industry News, not the duplicate Discussion Forum link
        // embedded in the news page. Prefer the actual navigation list.
        for(const item of majorNodes(document).filter(e=>norm(e.textContent)==='industry news')){
            for(let p=item.parentElement,i=0;p&&i<8;p=p.parentElement,i++){
                if(!safe(p))break;
                if(!p.matches('ul,ol,nav,aside,div,section'))continue;
                const names=new Set(majorNodes(p).map(e=>norm(e.textContent)));
                if(!core.every(n=>names.has(n)))continue;
                const links=[...p.querySelectorAll('a[href]')];
                if(links.length>30)break;
                if(p.matches('ul,ol')||p.querySelector('ul,ol'))return p;
            }
        }
        return null;
    }
    function decorateHeading(e){
        const link=e.closest('a[href]');
        if(link){decorateLink(link);return;}
        if(e.classList.contains('wpnd-major-heading'))return;
        e.classList.add('wpnd-major-heading');
        e.prepend(svg(norm(e.textContent)));
    }
    function decorateLink(a){
        if(a.classList.contains('wpnd-link'))return;
        const label=norm(a.textContent).replace(/\s*\(\d+\)$/,'');
        if(!label||label.length>100||a.querySelector('img,svg'))return;
        a.classList.add('wpnd-link');
        if(major.has(label))a.classList.add('wpnd-major');
        if(a.closest('.selected,.current,.active')||a.getAttribute('aria-current')==='page')a.classList.add('wpnd-current');
        a.prepend(svg(label));
    }
    const labels=['local time','membership','big numbers'];
    const evidence=[/\b(?:am|pm|aest|aedt|acst|acdt|awst)\b/i,/registered members/i,/\bthreads\b.*\bposts\b/is];
    function statGroups(root,menu){
        const result=[];
        const nodes=[...root.querySelectorAll('h1,h2,h3,h4,h5,h6,dt,div,span,p,strong,b,li')];
        for(let i=0;i<labels.length;i++){
            const h=nodes.find(e=>(menu===root||!menu.contains(e))&&norm(e.textContent)===labels[i]&&
                ![...e.children].some(c=>norm(c.textContent)===labels[i]));
            if(!h)return null;
            let group=null;
            for(let p=h.parentElement;p&&p!==root&&!p.contains(menu);p=p.parentElement){
                const t=norm(p.textContent);
                if(t.length>500||labels.some((l,j)=>j!==i&&t.includes(l)))break;
                if(evidence[i].test(t)){group=[p];break;}
            }
            if(!group){
                const peers=[h];
                let n=h.nextElementSibling;
                while(n&&peers.length<8){
                    if(labels.includes(norm(n.textContent))||n.contains(menu)||n.querySelector('h1,h2,h3,h4,h5,h6,dt'))break;
                    if(n.matches('h1,h2,h3,h4,h5,h6,dt'))break;
                    peers.push(n);
                    if(evidence[i].test(norm(peers.map(x=>x.textContent).join(' ')))){group=peers;break;}
                    n=n.nextElementSibling;
                }
            }
            if(!group)return null;
            if(group.some(e=>e.querySelector('button,input,form')||e.contains(menu)))return null;
            result.push(...group);
        }
        return [...new Set(result)];
    }
    function addStats(root,menu){
        if(root.querySelector('.wpnd-stats-toggle'))return;
        const groups=statGroups(root,menu);
        if(!groups||!groups.length)return;
        const first=groups[0];
        const parent=first.parentElement;
        if(!parent||parent.matches('table,tbody,tr,dl'))return;
        const b=document.createElement('button');
        b.type='button';b.className='wpnd-stats-toggle';
        b.append(svg('stats'),document.createTextNode('Forum statistics'),svg('arrow','wpnd-arrow'));
        let open=false;
        function render(){
            b.setAttribute('aria-expanded',String(open));
            for(const e of groups){e.classList.add('wpnd-stat-part');e.classList.toggle('wpnd-stats-hidden',!open);}
            b.lastElementChild.style.transform=open?'rotate(180deg)':'';
        }
        b.addEventListener('click',()=>{open=!open;render();});
        if(parent.matches('ul,ol')){const li=document.createElement('li');li.style.listStyle='none';li.append(b);parent.insertBefore(li,first);}
        else parent.insertBefore(b,first);
        render();
    }
    function profile(menu){
        if(menu.querySelector('.wpnd-profile'))return;
        try{
            const x=JSON.parse(localStorage.getItem('wpmPublic_v1:identity'));
            if(!x||typeof x.name!=='string'||!/^\d+$/.test(x.id)||!x.name.trim()||x.name.length>100)return;
            const wrap=document.createElement(menu.matches('ul,ol')?'li':'div');
            wrap.className='wpnd-profile';
            const a=document.createElement('a');a.href='https://forums.whirlpool.net.au/user/'+x.id;a.className='wpnd-link';
            const text=document.createElement('span');text.textContent=x.name;
            const small=document.createElement('small');small.textContent='View your profile';text.append(small);
            a.append(svg('user'),text);wrap.append(a);menu.prepend(wrap);
        }catch{}
    }
    function wikiContrast(menu,statsRoot){
        if(!onWiki)return;
        menu.classList.add('wpnd-wiki-menu');
        // Limit the surrounding background to a verified narrow drawer shell.
        const mr=menu.getBoundingClientRect(),sr=statsRoot.getBoundingClientRect();
        if(statsRoot!==menu&&safe(statsRoot)&&statsRoot.querySelector('.wpnd-stats-toggle')&&
           mr.width>0&&sr.width>=mr.width-4&&sr.width<=mr.width+48&&
           sr.width<=Math.min(480,innerWidth*.85)){
            statsRoot.classList.add('wpnd-wiki-shell');
        }
        for(const e of menu.querySelectorAll('.wpnd-link,.wpnd-major-heading')){
            const active=norm(e.textContent)==='knowledge base';
            e.classList.toggle('wpnd-wiki-active',active);
            const fg=active?'#ffffff':'#e8edf7';
            e.style.setProperty('color',fg,'important');
            // Native wiki selected states can override the anchor's descendants.
            for(const child of e.querySelectorAll('span,strong,b,em,a')){
                child.style.setProperty('color',fg,'important');
            }
        }
        for(const e of statsRoot.querySelectorAll('.wpnd-stats-toggle')){
            e.classList.add('wpnd-wiki-toggle');
            e.style.setProperty('color','#e8edf7','important');
        }
        for(const e of statsRoot.querySelectorAll('.wpnd-stat-part')){
            e.classList.add('wpnd-wiki-stat');
            e.style.setProperty('color','#dce5f4','important');
            for(const child of e.querySelectorAll('a,span,p,dt,dd,h1,h2,h3,h4,h5,h6,strong,b')){
                child.style.setProperty('color','#dce5f4','important');
            }
        }
    }
    function apply(){
        const menu=findMenu();
        if(!menu)return;
        // Never walk to a generic page wrapper to obtain a background colour.
        // Only style the menu itself; surrounding statistics are optional.
        let statsRoot=menu;
        for(let p=menu.parentElement,i=0;p&&i<4;i++,p=p.parentElement){
            if(!safe(p))break;
            const t=norm(p.textContent);
            if(labels.every(l=>t.includes(l))&&p.querySelectorAll('a[href]').length<=38){
                statsRoot=p;break;
            }
        }
        menu.classList.add('wpnd-root','wpnd-menu');
        majorNodes(menu).forEach(decorateHeading);
        menu.querySelectorAll('a[href]').forEach(decorateLink);
        profile(menu);
        addStats(statsRoot,menu);
        wikiContrast(menu,statsRoot);
    }
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(records=>{
        if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.closest?.('.wpnd-root'))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    document.addEventListener('click',e=>{if(e.target.closest?.('button,[role="button"],a[href^="#"]')){setTimeout(schedule,80);setTimeout(schedule,350);}},true);
    [0,100,350,800,1500,2500].forEach(ms=>setTimeout(schedule,ms));
})();
