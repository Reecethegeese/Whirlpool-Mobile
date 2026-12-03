// ==UserScript==
// @name         WP+ Combined Replies Preview
// @namespace    wp-plus-preview
// @version      1.3
// @description  Independently stack Total and User Replies on Recent Activity
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpco-style'))return;
    const style=document.createElement('style');
    style.id='wpco-style';
    style.textContent=
      'html body table.wpco-table .wpco-count,html body table.wpco-table .wpco-heading{display:table-cell!important;visibility:visible!important;width:36px!important;min-width:0!important;max-width:48px!important;text-align:center!important;vertical-align:middle!important;box-sizing:border-box!important;white-space:nowrap!important;}' +
      'html body table.wpco-table .wpco-stack{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;background:transparent!important;margin:0!important;padding:0!important;}' +
      'html body table.wpco-table .wpco-total,html body table.wpco-table .wpco-total *{font-size:12px!important;line-height:1.2!important;font-weight:500!important;white-space:nowrap!important;}' +
      'html body table.wpco-table .wpco-user,html body table.wpco-table .wpco-user *{font-size:10px!important;line-height:1.2!important;white-space:nowrap!important;}' +
      'html body table.wpco-table .wpco-heading,html body table.wpco-table .wpco-heading *,html body table.wpco-table .wpco-last,html body table.wpco-table .wpco-last *{font-size:8px!important;font-weight:700!important;line-height:1.2!important;text-align:center!important;vertical-align:middle!important;}';
    (document.head||document.documentElement).appendChild(style);
    const norm=s=>(s||'').replace(/\s+/g,'').toLowerCase();
    const count=/^(?:\d[\d,.]*[km]?|[-–—])?$/i;
    const countText=c=>c.textContent.replace(/\s+/g,'').trim();
    const countCell=c=>count.test(countText(c))&&!c.querySelector('input,button,select,textarea,form,img,svg');
    const emptyCell=c=>!c.textContent.trim()&&!c.querySelector('a,button,input,select,textarea,form,img,svg');
    function headingKind(c){
        const label=norm(c.textContent).replace(/[^a-z]/g,'');
        if(['totalreplies','total'].includes(label))return 'total';
        if(['userreplies','yourreplies','yours','user'].includes(label))return 'user';
        if(['last','lastreply','lastpost'].includes(label))return 'last';
        return '';
    }
    let reason='Reply headings not found';
    function indexOf(c){return [...c.parentElement.cells].slice(0,c.cellIndex).reduce((n,e)=>n+e.colSpan,0);}
    function at(row,index){
        let n=0;
        for(const c of row.cells){if(n<=index&&index<n+c.colSpan)return c;n+=c.colSpan;}
        return null;
    }
    function titleOf(row){
        return [...row.querySelectorAll('a[href]')].find(a=>{
            if(a.closest('tr')!==row||a.textContent.trim().length<3||
                /^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(a.textContent.trim()))return false;
            try{const u=new URL(a.href);return u.origin===location.origin&&/^\/thread\/[^/]+\/?$/.test(u.pathname);}catch{return false;}
        });
    }
    function part(cls,cell,label){
        const span=document.createElement('span');span.className=cls;
        span.title=label;span.setAttribute('aria-label',label+': '+cell.textContent.trim());
        while(cell.firstChild)span.append(cell.firstChild);
        return span;
    }
    function merge(table){
        // Identify the native activity table by its headings and thread rows.
        // Neither the alignment nor day-bubble preview is required.
        if(table.classList.contains('wpco-table'))return;
        const rows=[...table.rows];
        const header=rows.find(r=>['total','user','last'].every(n=>[...r.cells].some(c=>headingKind(c)===n)));
        if(!header)return;
        const [total,user,last]=['total','user','last'].map(n=>[...header.cells].find(c=>headingKind(c)===n));
        reason='Unexpected header structure';
        if(!total||!user||total.colSpan!==1||user.colSpan!==1||total.nextElementSibling!==user||
           total.querySelector('button,input,select,textarea,form')||user.querySelector('button,input,select,textarea,form')||
           rows.some(r=>[...r.cells].some(c=>c.rowSpan!==1)))return;
        const ti=indexOf(total),ui=indexOf(user);
        const plan=[],spans=[],empty=[];
        for(const [i,row] of rows.entries()){
            if(row===header)continue;
            const t=at(row,ti),u=at(row,ui);
            if(!u)continue;
            if(t&&t===u&&u.colSpan>1){spans.push(u);continue;}
            const thread=titleOf(row)||[...row.querySelectorAll('a[href]')].find(a=>{
                try{const link=new URL(a.href);return a.closest('tr')===row&&link.origin===location.origin&&/^\/thread\/[^/]+\/?$/.test(link.pathname);}catch{return false;}
            });
            if(!thread){
                // Native section/header rows sometimes have a separate empty column.
                // Preserve all text and links; only shrink spans or remove empty cells.
                if(u.colSpan>1){spans.push(u);continue;}
                if(emptyCell(u)){empty.push(u);continue;}
                reason='Unexpected section row '+(i+1);return;
            }
            if(!t||t.colSpan!==1||u.colSpan!==1||t.nextElementSibling!==u||
                !countCell(t)||!countCell(u)||(!countText(t)&&!countText(u))){
                reason='Unexpected reply cells in row '+(i+1);return;
            }
            plan.push({t,u});
        }
        if(!plan.length){reason='No thread rows with reply counts found';return;}
        const cols=[...table.querySelectorAll(':scope > colgroup > col,:scope > col')];
        let col=null,offset=0;
        for(const c of cols){const w=c.span||1;if(offset<=ui&&ui<offset+w){col=c;break;}offset+=w;}
        if(cols.length&&!col){reason='Unexpected column definitions';return;}
        table.classList.add('wpco-table');
        if(col){if(col.span>1)col.span--;else col.remove();}
        for(const c of spans)c.colSpan--;
        for(const c of empty)c.remove();
        const labels=document.createElement('span');labels.className='wpco-stack';
        for(const name of ['Total','Yours']){const span=document.createElement('span');span.textContent=name;labels.append(span);}
        total.replaceChildren(labels);
        total.setAttribute('title','Total replies (top), user replies (bottom)');
        total.setAttribute('aria-label','Total replies and user replies');
        total.classList.remove('wpu-total-heading','wpu-reply-heading','wpu-reply-column');
        total.classList.add('wpco-heading');
        total.style.setProperty('display','table-cell','important');
        user.remove();
        last.classList.add('wpco-last');
        for(const {t,u} of plan){
            const stack=document.createElement('span');stack.className='wpco-stack';
            stack.append(part('wpco-total',t,'Total replies'),part('wpco-user',u,'User replies'));
            t.append(stack);t.classList.remove('wpu-reply-column');t.classList.add('wpco-count');
            t.style.setProperty('display','table-cell','important');t.style.setProperty('visibility','visible','important');u.remove();
        }
        document.getElementById('wpco-diagnostic')?.remove();
    }
    function apply(){if(document.querySelector('table.wpco-table'))return;for(const t of document.querySelectorAll('table'))merge(t);}
    // Apply immediately at document-end, rather than waiting for other previews.
    // Keep retries for late markup; do not hide the page or change its scroll position.
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    function start(){
        apply();
        new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
        window.addEventListener('pageshow',schedule);
        [100,250,500,1000,1500,2500,4000].forEach(ms=>setTimeout(schedule,ms));
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
    // A temporary local-only status, visible only if the preview cannot merge.
    setTimeout(()=>{
        if(document.querySelector('table.wpco-table')||document.getElementById('wpco-diagnostic'))return;
        const h=[...document.querySelectorAll('h1,h2,h3,h4')].find(e=>norm(e.textContent)==='recentactivity');
        if(!h)return;
        const d=document.createElement('div');d.id='wpco-diagnostic';
        d.textContent='WP+ Combined Replies v1.3: '+reason;
        d.style.cssText='font:11px/1.4 system-ui,sans-serif!important;padding:4px 8px!important;color:inherit!important;background:rgba(128,128,128,.12)!important;';
        h.after(d);
    },4500);
})();
