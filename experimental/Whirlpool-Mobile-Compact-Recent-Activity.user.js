// ==UserScript==
// @name         WP+ Compact Recent Activity Preview
// @namespace    wp-plus-preview
// @version      1.0
// @description  Combine reply counts and reduce Recent Activity spacing
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpcr-style'))return;
    const style=document.createElement('style');
    style.id='wpcr-style';
    style.textContent=
      'html body table.wpcr-table .wpcr-count,html body table.wpcr-table .wpcr-count-heading{display:table-cell!important;visibility:visible!important;min-width:0!important;width:36px!important;max-width:48px!important;padding:3px 2px!important;text-align:center!important;vertical-align:middle!important;box-sizing:border-box!important;white-space:nowrap!important;}' +
      'html body table.wpcr-table .wpcr-count-heading,html body table.wpcr-table .wpcr-last-heading{font-size:8px!important;font-weight:700!important;line-height:1.2!important;text-align:center!important;vertical-align:middle!important;}' +
      'html body table.wpcr-table .wpcr-stack{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;background:transparent!important;margin:0!important;padding:0!important;}' +
      'html body table.wpcr-table .wpcr-total,html body table.wpcr-table .wpcr-total *{font-size:12px!important;line-height:1.2!important;font-weight:500!important;white-space:nowrap!important;}' +
      'html body table.wpcr-table .wpcr-user,html body table.wpcr-table .wpcr-user *{font-size:10px!important;line-height:1.2!important;white-space:nowrap!important;}' +
      'html body table.wpcr-table .wpcr-user{opacity:.9;}' +
      'html body table.wpcr-table .wpcr-row>td{padding-top:7px!important;padding-bottom:7px!important;}' +
      'html body table.wpcr-table .wpcr-title{font-size:var(--wpcr-title-size,13px)!important;font-weight:600!important;}' +
      'html body table.wpcr-table .wpcr-title :is(b,strong,em,i,span){font-size:inherit!important;font-weight:600!important;}' +
      'html body table.wpcr-table .wpcr-title-cell.wplp-cell{padding-left:calc(var(--wplp-base,8px) + 16px)!important;}' +
      'html body table.wpcr-table .wpcr-title-cell .wplp-pin{width:16px!important;}' +
      'html body table.wpcr-table .wpcr-category{padding:5px 10px!important;text-align:left!important;font:600 13px/1.25 system-ui,sans-serif!important;}' +
      'html body table.wpcr-table .wpcr-category :is(a,span,div,b,strong){text-align:left!important;font:inherit!important;}';
    (document.head||document.documentElement).append(style);
    const norm=s=>(s||'').replace(/\s+/g,'').toLowerCase();
    const count=/^\d[\d,.]*[km]?$/i;
    function indexOf(cell){
        let i=0;
        for(const c of cell.parentElement.cells){if(c===cell)return i;i+=c.colSpan;}
        return -1;
    }
    function at(row,index){
        let i=0;
        for(const cell of row.cells){if(i<=index&&index<i+cell.colSpan)return {cell,start:i};i+=cell.colSpan;}
        return null;
    }
    function titleOf(row){
        return [...row.querySelectorAll('a[href]')].find(a=>{
            if(a.closest('tr')!==row)return false;
            try{
                const u=new URL(a.href,location.href);
                return u.origin===location.origin&&/^\/thread\/[^/]+\/?$/.test(u.pathname)&&
                    a.textContent.trim().length>=3&&!/^\[?(?:first|last|goto|new|next|previous|\d+)\]?$/i.test(a.textContent.trim());
            }catch{return false;}
        });
    }
    function part(cls,cell,label){
        const span=document.createElement('span');
        span.className=cls;
        span.title=label;
        span.setAttribute('aria-label',label+': '+cell.textContent.trim());
        while(cell.firstChild)span.append(cell.firstChild);
        return span;
    }
    function decorateRow(row){
        const title=titleOf(row);
        if(!title)return;
        const cell=title.closest('td,th');
        if(!cell)return;
        if(!title.classList.contains('wpcr-title')){
            const original=parseFloat(getComputedStyle(title).fontSize)||14;
            title.style.setProperty('--wpcr-title-size',Math.max(11,original*.94).toFixed(2)+'px');
            title.classList.add('wpcr-title');
        }
        cell.classList.add('wpcr-title-cell');
        row.classList.add('wpcr-row');
    }
    function categories(table){
        for(const row of table.rows){
            if(row.cells.length!==1||titleOf(row))continue;
            const cell=row.cells[0],t=cell.textContent.trim();
            if(cell.colSpan>=2&&t.length>0&&t.length<65&&!cell.querySelector('button,input,form,.wpdb-range')){
                cell.classList.add('wpcr-category');
            }
        }
    }
    function merge(table){
        if(table.classList.contains('wpcr-table'))return;
        const rows=[...table.rows];
        const header=rows.find(r=>[...r.cells].some(c=>norm(c.textContent)==='userreplies')&&
            [...r.cells].some(c=>norm(c.textContent)==='totalreplies'));
        if(!header)return;
        const total=[...header.cells].find(c=>norm(c.textContent)==='totalreplies');
        const user=[...header.cells].find(c=>norm(c.textContent)==='userreplies');
        const last=[...header.cells].find(c=>norm(c.textContent)==='last');
        if(!total||!user||total.colSpan!==1||user.colSpan!==1||total.nextElementSibling!==user||
           total.querySelector('a,button,input')||user.querySelector('a,button,input'))return;
        const ti=indexOf(total),ui=indexOf(user);
        const plan=[],spans=[];
        // Validate the complete table before changing any cells. Fail closed.
        if(rows.some(r=>[...r.cells].some(c=>c.rowSpan!==1)))return;
        for(const row of rows){
            if(row===header)continue;
            const t=at(row,ti),u=at(row,ui);
            if(!u)continue;
            if(t&&t.cell===u.cell&&u.cell.colSpan>1){spans.push(u.cell);continue;}
            if(!t||t.cell.colSpan!==1||u.cell.colSpan!==1||t.cell.nextElementSibling!==u.cell||
                !titleOf(row)||!count.test(t.cell.textContent.trim())||!count.test(u.cell.textContent.trim()))return;
            plan.push({row,t:t.cell,u:u.cell});
        }
        if(!plan.length)return;
        // Adjust an explicitly declared column if the table supplies one.
        const columns=[...table.querySelectorAll(':scope > colgroup > col,:scope > col')];
        let colToAdjust=null,offset=0;
        for(const col of columns){const width=col.span||1;if(offset<=ui&&ui<offset+width){colToAdjust=col;break;}offset+=width;}
        if(columns.length&&!colToAdjust)return;
        table.classList.add('wpcr-table');
        if(colToAdjust){if(colToAdjust.span>1)colToAdjust.span--;else colToAdjust.remove();}
        for(const c of spans)c.colSpan--;
        const labels=document.createElement('span');labels.className='wpcr-stack';
        const top=document.createElement('span');top.textContent='Total';
        const bottom=document.createElement('span');bottom.textContent='Yours';
        labels.append(top,bottom);
        total.replaceChildren(labels);
        total.setAttribute('title','Total replies (top), your replies (bottom)');
        total.setAttribute('aria-label','Total replies and user replies');
        total.classList.remove('wpu-total-heading','wpdb-reply-heading');
        total.classList.add('wpcr-count-heading');
        total.style.setProperty('font-size','8px','important');
        total.style.setProperty('display','table-cell','important');
        user.remove();
        if(last){last.classList.add('wpcr-last-heading');last.style.setProperty('font-size','8px','important');}
        for(const item of plan){
            const stack=document.createElement('span');stack.className='wpcr-stack';
            const a=part('wpcr-total',item.t,'Total replies');
            const b=part('wpcr-user',item.u,'User replies');
            stack.append(a,b);item.t.append(stack);item.t.classList.add('wpcr-count');
            item.u.remove();decorateRow(item.row);
        }
        categories(table);
    }
    function apply(){
        for(const table of document.querySelectorAll('table'))merge(table);
    }
    // Run after the public beta and existing previews have marked their cells.
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    [250,500,1000,1500,2500].forEach(ms=>setTimeout(schedule,ms));
})();
