// ==UserScript==
// @name         WP+ Combined Replies Preview
// @namespace    wp-plus-preview
// @version      1.1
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
    const count=/^\d[\d,.]*[km]?$/i;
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
        const header=rows.find(r=>['totalreplies','userreplies','last'].every(n=>[...r.cells].some(c=>norm(c.textContent)===n)));
        if(!header)return;
        const [total,user,last]=['totalreplies','userreplies','last'].map(n=>[...header.cells].find(c=>norm(c.textContent)===n));
        if(!total||!user||total.colSpan!==1||user.colSpan!==1||total.nextElementSibling!==user||
           total.querySelector('a,button,input')||user.querySelector('a,button,input')||
           rows.some(r=>[...r.cells].some(c=>c.rowSpan!==1)))return;
        const ti=indexOf(total),ui=indexOf(user);
        const plan=[],spans=[];
        for(const row of rows){
            if(row===header)continue;
            const t=at(row,ti),u=at(row,ui);
            if(!u)continue;
            if(t&&t===u&&u.colSpan>1){spans.push(u);continue;}
            if(!t||t.colSpan!==1||u.colSpan!==1||t.nextElementSibling!==u||
                !titleOf(row)||!count.test(t.textContent.trim())||!count.test(u.textContent.trim()))return;
            plan.push({t,u});
        }
        if(!plan.length)return;
        const cols=[...table.querySelectorAll(':scope > colgroup > col,:scope > col')];
        let col=null,offset=0;
        for(const c of cols){const w=c.span||1;if(offset<=ui&&ui<offset+w){col=c;break;}offset+=w;}
        if(cols.length&&!col)return;
        table.classList.add('wpco-table');
        if(col){if(col.span>1)col.span--;else col.remove();}
        for(const c of spans)c.colSpan--;
        const labels=document.createElement('span');labels.className='wpco-stack';
        for(const name of ['Total','Yours']){const span=document.createElement('span');span.textContent=name;labels.append(span);}
        total.replaceChildren(labels);
        total.setAttribute('title','Total replies (top), user replies (bottom)');
        total.setAttribute('aria-label','Total replies and user replies');
        total.classList.remove('wpu-total-heading');
        total.classList.add('wpco-heading');
        total.style.setProperty('display','table-cell','important');
        user.remove();
        last.classList.add('wpco-last');
        for(const {t,u} of plan){
            const stack=document.createElement('span');stack.className='wpco-stack';
            stack.append(part('wpco-total',t,'Total replies'),part('wpco-user',u,'User replies'));
            t.append(stack);t.classList.add('wpco-count');u.remove();
        }
    }
    function apply(){for(const t of document.querySelectorAll('table'))merge(t);}
    // A short initial grace period lets any optional alignment preview mark
    // the original columns before they are merged. It is not a dependency.
    const readyAt=performance.now()+350;
    let frame=0;
    function schedule(){if(frame||performance.now()<readyAt)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [350,500,1000,1500,2500,4000].forEach(ms=>setTimeout(schedule,ms));
})();
