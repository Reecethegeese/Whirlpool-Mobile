// ==UserScript==
// @name         WP+ Compact Recent Activity Preview
// @namespace    wp-plus-preview
// @version      1.3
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
      'html body table.wpcr-table .wpcr-title{font-size:var(--wpcr-title-size,13px)!important;font-weight:650!important;}' +
      'html body table.wpcr-table .wpcr-title :is(b,strong,em,i,span){font-size:inherit!important;font-weight:650!important;}' +
      'html body table.wpcr-table .wpcr-title-cell.wplp-cell{padding-left:28px!important;}' +
      'html body table.wpcr-table .wpcr-title-cell .wplp-pin{width:16px!important;left:7px!important;}' +
      'html body table.wpcr-table .wpcr-category-row{height:auto!important;min-height:0!important;}' +
      'html body table.wpcr-table .wpcr-category{height:auto!important;min-height:0!important;padding:10px 10px!important;text-align:left!important;vertical-align:middle!important;font:600 13px/1.25 system-ui,sans-serif!important;}' +
      'html body table.wpcr-table .wpcr-category :is(a,span,div,b,strong){text-align:left!important;font:inherit!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;}' +
      'html body table.wpcr-table .wpcr-category :is(a,div){display:block!important;width:auto!important;float:none!important;}';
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
            title.style.setProperty('--wpcr-title-size',Math.max(11.5,(original*.94+1)*.96).toFixed(2)+'px');
            title.classList.add('wpcr-title');
        }
        cell.classList.add('wpcr-title-cell');
        row.classList.add('wpcr-row');
    }
    function categories(table){
        for(const row of table.rows){
            if(row.querySelector('.wpdb-range,.wpcr-count-heading')||titleOf(row))continue;
            const cells=[...row.cells];
            const populated=cells.filter(c=>c.textContent.trim());
            if(populated.length!==1)continue;
            const cell=populated[0],t=cell.textContent.trim();
            if(!t||t.length>65||cell.querySelector('button,input,form,.wpdb-range')||
                (cells.length>1&&cell.colSpan<2&&!cell.querySelector('a[href*="/forum/"]')))continue;
            if(!row.classList.contains('wpcr-category-row')){
                const height=row.getBoundingClientRect().height;
                const font=13,line=font*1.25;
                const pad=height>0?Math.max(3,Math.min(12,(height*.75-line)/2)):6;
                row.classList.add('wpcr-category-row');
                cell.classList.add('wpcr-category');
                for(const e of cells){
                    e.style.setProperty('height','auto','important');
                    e.style.setProperty('min-height','0','important');
                    e.style.setProperty('padding-top',pad.toFixed(1)+'px','important');
                    e.style.setProperty('padding-bottom',pad.toFixed(1)+'px','important');
                }
                cell.style.setProperty('padding-left','10px','important');
                cell.style.setProperty('text-align','left','important');
                for(const e of cell.querySelectorAll('a,div,span,b,strong')){
                    e.style.setProperty('text-align','left','important');
                    e.style.setProperty('margin-left','0','important');
                    e.style.setProperty('padding-left','0','important');
                }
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
    function set(e,key,value){
        if(e.style.getPropertyValue(key)!==value||e.style.getPropertyPriority(key)!=='important')
            e.style.setProperty(key,value,'important');
    }
    function refine(table){
        if(!table.classList.contains('wpcr-table'))return;
        const rows=[...table.querySelectorAll('.wpcr-row')];
        const first=rows.map(r=>r.querySelector('.wpcr-title')).find(Boolean);
        const size=first?.style.getPropertyValue('--wpcr-title-size')||'14px';
        for(const row of rows){
            const title=row.querySelector('.wpcr-title');
            const cell=row.querySelector('.wpcr-title-cell');
            if(!title||!cell)continue;
            // Enforce the same title origin even when native row classes differ.
            set(cell,'padding-left','28px');
            set(cell,'text-align','left');
            set(cell,'position','relative');
            for(const p of [title,...title.querySelectorAll('b,strong,em,i,span')]){
                set(p,'font-size',size);
                set(p,'font-weight','650');
            }
            set(title,'margin-left','0px');
            set(title,'padding-left','0px');
            for(let p=title.parentElement;p&&p!==cell;p=p.parentElement){
                if(p.querySelector('.wpcr-title')!==title)break;
                set(p,'margin-left','0px');
                set(p,'padding-left','0px');
                set(p,'text-indent','0px');
                set(p,'text-align','left');
            }
            const pin=cell.querySelector('button.wph-pin[data-wph-pin]');
            if(pin){
                set(pin,'position','absolute');
                set(pin,'left','7px');
                set(pin,'width','16px');
                set(pin,'margin','0px');
                const line=title.getClientRects()[0],r=cell.getBoundingClientRect();
                if(line)set(pin,'top',Math.max(0,line.top-r.top-cell.clientTop+(line.height-22)/2).toFixed(2)+'px');
            }
        }
        // Compact only short forum-group badges in the title cell.
        for(const row of rows){
            const cell=row.querySelector('.wpcr-title-cell');
            if(!cell)continue;
            for(const e of cell.querySelectorAll('a,span,small')){
                if(e.closest('.wpcr-title,.wpa-thread-links,button')||e.children.length||!e.textContent.trim())continue;
                const label=e.textContent.trim();
                if(label.length>22||/^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(label))continue;
                const css=getComputedStyle(e);
                const cls=typeof e.className==='string'?e.className:'';
                const isBadge=/\b(?:group|tag|badge|threadgroup|forumgroup|thread-group|forum-group)\b/i.test(cls)||
                    (css.cssFloat==='right'&&parseFloat(css.borderRadius)>0)||
                    (e.matches('a[href*="/forum/"]')&&parseFloat(css.borderRadius)>0)||
                    (/^(?:Games|PS5|Xbox|PC|Switch)$/i.test(label)&&parseFloat(css.borderRadius)>0);
                if(!isBadge)continue;
                set(e,'padding-left','3px');
                set(e,'padding-right','3px');
                set(e,'margin-left','3px');
                set(e,'margin-right','0px');
            }
        }
        const bubbles=table.querySelector('.wpdb-range');
        if(bubbles){
            // Day Bubbles v1.6 applies inline important centering; override it directly.
            set(bubbles,'justify-content','flex-start');
            set(bubbles,'padding-left','8px');
            set(bubbles,'box-sizing','border-box');
            const heading=[...document.querySelectorAll('h1,h2,h3,h4')].find(e=>norm(e.textContent)==='recentactivity');
            if(heading){set(heading,'text-align','left');set(heading,'padding-left','8px');}
        }
    }
    function apply(){
        for(const table of document.querySelectorAll('table')){
            merge(table);
            refine(table);
        }
    }
    // Run after the public beta and existing previews have marked their cells.
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    window.addEventListener('resize',schedule);
    [250,500,1000,1500,2500].forEach(ms=>setTimeout(schedule,ms));
})();
