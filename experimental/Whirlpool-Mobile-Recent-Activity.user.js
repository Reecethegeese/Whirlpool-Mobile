// ==UserScript==
// @name         WP+ Recent Activity Modernisation Preview
// @namespace    wp-plus-preview
// @version      1.5
// @description  Compact profile card and cleaner Recent Activity headings
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function () {
    'use strict';
    if (!/^\/user\/\d+\/?$/.test(location.pathname)) return;
    const previousStyle=document.getElementById('wpram-style');
    if(previousStyle?.dataset.wpramVersion==='1.5') return;
    if(previousStyle) previousStyle.remove();
    const style = document.createElement('style');
    style.id = 'wpram-style';
    style.dataset.wpramVersion='1.5';
    style.textContent = `
        html body .wpram-original { display:none!important; }
        html body #wpram-profile {
            box-sizing:border-box!important;
            width:100%!important;
            max-width:760px!important;
            margin:12px auto 16px!important;
            padding:0 8px!important;
            font:14px/1.4 system-ui,sans-serif!important;
            color:inherit!important;
        }
        html body #wpram-profile .wpram-card {
            border:1px solid #80808038!important;
            border-radius:13px!important;
            background:var(--wpram-bg,rgba(128,128,128,.08))!important;
            color:var(--wpram-fg,inherit)!important;
            overflow:hidden!important;
            box-shadow:0 2px 6px #0000000c!important;
        }
        html body #wpram-profile summary {
            display:flex!important;align-items:center!important;
            justify-content:space-between!important;
            list-style:none!important;cursor:pointer!important;
            padding:11px 13px!important;
            font:650 16px/1.3 system-ui,sans-serif!important;
            color:inherit!important;background:transparent!important;
        }
        #wpram-profile summary::-webkit-details-marker {display:none!important}
        #wpram-profile .wpram-chevron {
            display:inline-block;width:8px;height:8px;
            border-right:2px solid currentColor;border-bottom:2px solid currentColor;
            transform:rotate(45deg);margin:0 4px 3px 10px;opacity:.65;
        }
        #wpram-profile details[open] .wpram-chevron {transform:rotate(225deg);margin-top:6px}
        #wpram-profile .wpram-inner {padding:0 13px 13px}
        #wpram-profile .wpram-header {
            display:flex;align-items:center;gap:10px;
            padding:9px 0 12px;border-top:1px solid #80808030;
        }
        #wpram-profile .wpram-avatar {
            flex:0 0 36px;height:36px;border-radius:50%;
            background:#80808020;display:grid;place-items:center;
        }
        #wpram-profile .wpram-avatar svg {width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6}
        #wpram-profile .wpram-identity {flex:1;min-width:0;overflow-wrap:anywhere}
        #wpram-profile .wpram-name {font-size:16px;font-weight:700;line-height:1.25}
        #wpram-profile .wpram-status {font-size:12px;opacity:.75;margin-top:3px}
        #wpram-profile .wpram-online {
            display:inline-flex;align-items:center;gap:5px;
            font-size:11px;white-space:nowrap;
            border:1px solid #27904b55;border-radius:999px;padding:3px 7px;
            background:#27904b12;color:inherit;
        }
        #wpram-profile .wpram-dot {width:7px;height:7px;border-radius:50%;background:#269548;flex:none}
        #wpram-profile .wpram-grid {
            display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
            gap:6px;
        }
        #wpram-profile .wpram-stat {
            min-width:0;box-sizing:border-box;padding:8px 9px;
            border:1px solid #80808025;border-radius:8px;
            background:#8080800b;overflow-wrap:anywhere;
        }
        #wpram-profile .wpram-label {font-size:11px;opacity:.72;margin-bottom:3px}
        #wpram-profile .wpram-value {font-size:13px;font-weight:600;line-height:1.3}
        #wpram-profile .wpram-stat.wpram-key .wpram-value {font-size:20px;line-height:1.2;font-variant-numeric:tabular-nums}
        #wpram-profile .wpram-full {grid-column:1/-1}
        #wpram-profile a {overflow-wrap:anywhere}
        #wpram-profile.wpram-other .wpram-aura-long .wpram-value {
            font-size:13px!important;line-height:1.3!important;overflow-wrap:normal;word-break:normal;
        }
        #wpram-profile.wpram-other .wpram-offline {
            display:inline-flex;align-items:center;gap:5px;font-size:11px;line-height:1.25;
            font-weight:500;border:1px solid #80808055;border-radius:999px;padding:3px 7px;
            background:#80808012;color:inherit;max-width:100%;box-sizing:border-box;
            margin-top:6px;white-space:normal;
        }
        #wpram-profile.wpram-other .wpram-offline .wpram-dot {background:#808080}
        #wpram-profile.wpram-other .wpram-contact .wpram-value,
        #wpram-profile.wpram-other .wpram-contact .wpram-value * {
            font-size:12px!important;line-height:1.4!important;font-weight:500!important;
        }
        #wpram-profile.wpram-other .wpram-contact .wpram-value p {margin:3px 0!important}
        #wpram-profile.wpram-other .wpram-messages .wpram-value {
            display:flex;flex-direction:column;align-items:flex-start;gap:3px;
        }
        html body .wpram-heading {font-size:20px!important;line-height:1.3!important;margin-block:12px 8px!important}
        html body .wpram-category {
            text-align:left!important;font:650 13px/1.3 system-ui,sans-serif!important;
            padding:8px 12px!important;
        }
        html body .wpram-crumb {
            font:400 12px/1.4 system-ui,sans-serif!important;
            padding-block:6px!important;
            overflow-wrap:anywhere!important;
            background-image:none!important;
        }
    `;
    (document.head || document.documentElement).append(style);
    const norm = s => s.replace(/\s+/g,' ').trim();
    const make = (tag,cls,value) => {
        const e = document.createElement(tag);
        if(cls) e.className = cls;
        if(value != null) e.textContent = value;
        return e;
    };
    const headingSelector = 'h1,h2,h3,h4,h5,h6';
    function heading(label) {
        return [...document.querySelectorAll(headingSelector)]
            .find(e => norm(e.textContent).toLowerCase() === label.toLowerCase());
    }
    function dataAfter(h) {
        if(!h) return null;
        const elements = [...document.querySelectorAll(headingSelector+',table,dl')];
        const start = elements.indexOf(h);
        for(let i=start+1;i<elements.length;i++){
            const e=elements[i];
            if(e.matches(headingSelector)) return null;
            if(e.closest('#wpram-profile,#wph-dashboard,#wpe-panel')) continue;
            return e;
        }
        return null;
    }
    function readData(node) {
        if(!node) return null;
        const result=[];
        if(node.matches('table')) {
            for(const tr of [...node.rows]) {
                if(tr.cells.length!==2) return null;
                const [key,value]=tr.cells;
                const label=norm(key.textContent).replace(/:\s*$/,'');
                if(!label || !norm(value.textContent) && !value.querySelector('a,img')) return null;
                if(value.querySelector('button,input,select,textarea,form,iframe')) return null;
                result.push({label,value});
            }
        } else if(node.matches('dl')) {
            const children=[...node.children];
            if(children.length%2) return null;
            for(let i=0;i<children.length;i+=2) {
                const [key,value]=children.slice(i,i+2);
                if(!key.matches('dt') || !value.matches('dd') || value.querySelector('button,input,select,textarea,form,iframe')) return null;
                result.push({label:norm(key.textContent).replace(/:\s*$/,''),value});
            }
        }
        return result.length ? result : null;
    }
    const keyOf = e => e.label.toLowerCase();
    function valueInto(target,field) {
        // Preserve the actual text, links and formatting, never invent values.
        for(const child of field.value.childNodes) target.append(child.cloneNode(true));
        for(const node of target.querySelectorAll('[id]')) node.removeAttribute('id');
    }
    function username(){
        // Read the existing WP+ setup identity, only for the matching profile.
        // Never guess a username from navigation links.
        try {
            const identity=JSON.parse(localStorage.getItem('wpmPublic_v1:identity'));
            const id=location.pathname.replace(/\/$/,'').split('/').pop();
            if(identity && identity.id===id && typeof identity.name==='string' &&
                identity.name.trim().length>0 && identity.name.length<=100 &&
                !/[\r\n]/.test(identity.name)) return identity.name.trim();
        }catch{}
        return '';
    }
    function cleanProfileName(value){
        return norm(String(value||'').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g,''))
            .replace(/^Users(?:\s*[:/»›>]\s*|\s+)/i,'').trim();
    }
    function fixRenderedName(){
        const el=document.querySelector('#wpram-profile.wpram-other .wpram-name');
        if(!el)return;
        const name=cleanProfileName(el.textContent);
        if(name&&name!==el.textContent)el.textContent=name;
    }
    function otherUsername(){
        const id=location.pathname.replace(/\/$/,'').split('/').pop();
        const suffix=new RegExp('\\s*\\(#'+id+'\\)\\s*$');
        const selectors='.breadcrumb,.breadcrumbs,#breadcrumb,#breadcrumbs,nav[aria-label="breadcrumb"],h1,h2,a,span,li,div';
        const names=[];
        for(const e of document.querySelectorAll(selectors)){
            const text=norm(e.textContent||'');
            if(!text||text.length>180||!suffix.test(text))continue;
            let name=text.replace(suffix,'').split(/[»›]/).pop().trim();
            name=cleanProfileName(name);
            if(name&&name.length<=100&&!/^users$/i.test(name)){
                const crumb=!!e.closest('.breadcrumb,.breadcrumbs,#breadcrumb,#breadcrumbs,nav[aria-label="breadcrumb"]')||/\bUsers\s*[»›]/i.test(text);
                names.push({name,crumb});
            }
        }
        const best=names.find(n=>n.crumb)||names[0];
        if(best)return best.name;
        const title=norm(document.title||'');
        const m=title.match(new RegExp('^(.{1,100}?)\\s*\\(#'+id+'\\)(?:\\s*[-–|].*)?$'));
        return m?cleanProfileName(m[1]):'';
    }
    function decorate(){
        const recent=heading('Recent activity');
        recent?.classList.add('wpram-heading');
        if(!recent) return;
        for(const table of document.querySelectorAll('table')){
            if(!table.querySelector('button.wph-pin[data-wph-pin]')) continue;
            for(const row of [...table.rows]){
                if(row.cells.length!==1) continue;
                const cell=row.cells[0];
                const text=norm(cell.textContent);
                if(cell.colSpan<2||!text||text.length>65||
                    cell.querySelector('button,input')||/total replies|user replies|last \(/i.test(text)) continue;
                cell.classList.add('wpram-category');
            }
        }
        // Keep the original breadcrumb and its links, only restyle a clearly identified one.
        for(const e of document.querySelectorAll('.breadcrumb,.breadcrumbs,#breadcrumb,#breadcrumbs,nav[aria-label="breadcrumb"]')){
            if(/\busers\b/i.test(e.textContent) && norm(e.textContent).length<160) e.classList.add('wpram-crumb');
        }
    }
    function theme(card,sample){
        const css=getComputedStyle(sample);
        const bg=css.backgroundColor;
        if(bg && bg!=='transparent' && bg!=='rgba(0, 0, 0, 0)') card.style.setProperty('--wpram-bg',bg);
        if(css.color) card.style.setProperty('--wpram-fg',css.color);
    }
    function build(){
        decorate();
        if(document.getElementById('wpram-profile')) {fixRenderedName();return;}
        const about=heading('About this user');
        const contact=heading('Contact');
        const source=dataAfter(about);
        const fields=readData(source);
        if(!about||!fields||!fields.some(x=>keyOf(x)==='status')||!fields.some(x=>keyOf(x)==='post count')) return;
        const contactSource=dataAfter(contact);
        const contactFields=readData(contactSource);
        const all=[...fields,...(contactFields||[])];
        const status=all.find(x=>keyOf(x)==='status');
        const online=all.find(x=>keyOf(x)==='online');
        const isOnline=online && /^user is online now\.?$/i.test(norm(online.value.textContent));
        const ownName=username();
        const other=!ownName;
        const offlineText=other&&online&&!isOnline?norm(online.value.textContent):'';
        const lastSeen=offlineText.match(/^user was last online\s+(.+?)\.?$/i);
        const offlineBadge=lastSeen?'Last seen '+lastSeen[1]:(/^user is (?:currently )?offline\.?$/i.test(offlineText)?'Offline':'');
        const wrapper=make('section',other?'wpram-other':null);wrapper.id='wpram-profile';
        const details=make('details','wpram-card');
        try{details.open=localStorage.getItem('wpRecentActivityProfileCollapsed_v2')==='0';}catch{details.open=false;}
        details.addEventListener('toggle',()=>{
            try{localStorage.setItem('wpRecentActivityProfileCollapsed_v2',details.open?'0':'1');}catch{}
        });
        const summary=make('summary',null,'About this user');
        summary.append(make('span','wpram-chevron'));
        const inner=make('div','wpram-inner');
        const header=make('div','wpram-header');
        const avatar=make('div','wpram-avatar');
        avatar.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
        const identity=make('div','wpram-identity');
        const name=ownName||cleanProfileName(otherUsername())||('User #'+location.pathname.replace(/\/$/,'').split('/').pop());
        if(name) identity.append(make('div','wpram-name',name));
        const statusValue=make('div',name?'wpram-status':'wpram-name');
        valueInto(statusValue,status);identity.append(statusValue);
        if(offlineBadge){
            const badge=make('span','wpram-offline',offlineBadge);
            badge.prepend(make('span','wpram-dot'));
            badge.title=offlineText;identity.append(badge);
        }
        header.append(avatar,identity);
        if(isOnline){
            const badge=make('span','wpram-online','Online');
            badge.prepend(make('span','wpram-dot'));
            badge.title=norm(online.value.textContent);header.append(badge);
        }
        const grid=make('div','wpram-grid');
        const rank=e=>({'post count':0,'aura':1,'city':2,'joined':3}[keyOf(e)]??4);
        for(const field of all.filter(e=>e!==status&&!((isOnline||offlineBadge)&&e===online)).sort((a,b)=>rank(a)-rank(b))){
            const key=keyOf(field);
            const primary=key==='post count'||key==='aura';
            const item=make('div','wpram-stat'+(primary?' wpram-key':'')+(rank(field)===4?' wpram-full':''));
            const messageField=/^private\s*messages$/.test(key);
            if(other&&contactFields?.includes(field))item.classList.add('wpram-contact');
            if(other&&messageField)item.classList.add('wpram-contact','wpram-messages');
            item.append(make('div','wpram-label',({'city':'Location','joined':'Member since'}[key]||(messageField?'Private messages':field.label))));
            const value=make('div','wpram-value');
            const raw=norm(field.value.textContent);
            if(other&&key==='aura'&&raw.length>10)item.classList.add('wpram-aura-long');
            if(key==='post count' && /^\d+$/.test(raw)) value.textContent=Number(raw).toLocaleString('en-AU');
            else if(other&&messageField){
                const links=[...field.value.querySelectorAll('a[href]')];
                const remainder=field.value.cloneNode(true);
                remainder.querySelectorAll('a,br').forEach(e=>e.remove());
                if(links.length&&!norm(remainder.textContent)){
                    for(const a of links){
                        const copy=a.cloneNode(true);
                        copy.removeAttribute('id');
                        copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
                        value.append(copy);
                    }
                }else valueInto(value,field);
            } else valueInto(value,field);
            item.append(value);grid.append(item);
        }
        inner.append(header,grid);details.append(summary,inner);wrapper.append(details);
        theme(wrapper,fields[0].value);
        about.before(wrapper);
        about.classList.add('wpram-original');
        source.classList.add('wpram-original');
        if(contactFields&&contactSource!==source){contact.classList.add('wpram-original');contactSource.classList.add('wpram-original');}
    }
    let frame=0;
    function schedule(){
        if(frame)return;
        frame=requestAnimationFrame(()=>{frame=0;build();});
    }
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [0,100,350,800,1500,2500].forEach(ms=>setTimeout(schedule,ms));
})();
