// ==UserScript==
// @name         WP+ Centred Category Headings Preview
// @namespace    wp-plus-preview
// @version      1.2
// @description  Centre Recent Activity category headings and thread titles; replaces Alignment Preview while testing
// @match        https://forums.whirlpool.net.au/user/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname)||document.getElementById('wpra-align-style'))return;
    const style=document.createElement('style');
    style.id='wpra-align-style';
    style.textContent=
      'html body table.wpra-align-table .wpra-title-cell{position:relative!important;text-align:center!important;padding-left:32px!important;text-indent:0!important;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpct-title{display:block!important;float:none!important;width:auto!important;max-width:100%!important;min-width:0!important;margin-inline:auto!important;text-align:center!important;text-indent:0!important;box-sizing:border-box!important;}' +
      'html body table.wpra-align-table .wpra-title-cell button.wph-pin[data-wph-pin]{position:absolute!important;left:10px!important;width:20px!important;margin:0!important;padding:0!important;}' +
      'html body table.wpra-align-table .wpra-category{text-align:center!important;padding-left:10px!important;padding-right:10px!important;text-indent:0!important;}' +
      'html body table.wpra-align-table .wpra-category :is(a,div,span,b,strong){text-align:center!important;text-indent:0!important;margin-left:0!important;padding-left:0!important;}' +
      'html body table.wpra-align-table .wpra-reply-heading,html body table.wpra-align-table .wpra-reply-heading *{font-size:8px!important;font-weight:700!important;line-height:1.2!important;text-align:center!important;white-space:normal!important;letter-spacing:normal!important;-webkit-text-size-adjust:none!important;text-size-adjust:none!important;}' +
      'html body table.wpra-align-table .wpra-reply-heading{vertical-align:middle!important;padding-left:2px!important;padding-right:2px!important;}' +
      'html body table.wpra-align-table .wpra-reply-value{text-align:center!important;vertical-align:middle!important;}';
    (document.head||document.documentElement).appendChild(style);
    const norm=s=>(s||'').replace(/\s+/g,'').toLowerCase();
    const num=/^\d[\d,.]*[km]?$/i;
    function headingKind(c){
        const label=norm(c.textContent).replace(/[^a-z]/g,'');
        if(c.classList.contains('wpco-heading')||label==='totalyours')return 'combined';
        if(['totalreplies','total'].includes(label))return 'total';
        if(['userreplies','yourreplies','user','yours'].includes(label))return 'user';
        if(['last','lastreply','lastpost'].includes(label))return 'last';
        return '';
    }
    function set(e,k,v){
        if(e.style.getPropertyValue(k)!==v||e.style.getPropertyPriority(k)!=='important')
            e.style.setProperty(k,v,'important');
    }
    function titleOf(row){
        return [...row.querySelectorAll('a[href]')].find(a=>{
            if(a.closest('tr')!==row||a.textContent.trim().length<3||
               /^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(a.textContent.trim()))return false;
            try{const u=new URL(a.href);return u.origin===location.origin&&/^\/thread\/[^/]+\/?$/.test(u.pathname);}catch{return false;}
        });
    }
    function at(row,index){
        let n=0;
        for(const c of row.cells){if(n===index&&c.colSpan===1)return c;n+=c.colSpan;}
        return null;
    }
    function indexOf(c){
        return [...c.parentElement.cells].slice(0,c.cellIndex).reduce((n,e)=>n+e.colSpan,0);
    }
    function titleCentre(data){
        // Use the centre of the laid-out title blocks, not the whole table.
        // A median avoids a single unusual row moving every category.
        const centres=data.map(({title})=>title.getBoundingClientRect())
            .filter(r=>r.width>0&&Number.isFinite(r.left)&&Number.isFinite(r.right))
            .map(r=>(r.left+r.right)/2).sort((a,b)=>a-b);
        if(!centres.length)return null;
        const m=Math.floor(centres.length/2);
        return centres.length%2?centres[m]:(centres[m-1]+centres[m])/2;
    }
    function categoryPadding(left,right,target){
        const base=10,width=right-left;
        if(target===null||!Number.isFinite(target)||width<=0)return [base,base];
        // A difference of twice the centre offset is needed in the padding.
        // Limit adjustment on narrow layouts to preserve room for labels.
        const shift=Math.max(-width*.20,Math.min(width*.20,target-(left+right)/2));
        return [base+Math.max(0,2*shift),base+Math.max(0,-2*shift)].map(n=>Math.round(n*10)/10);
    }
    function align(table){
        const rows=[...table.rows];
        const head=rows.find(r=>{
            const kinds=[...r.cells].map(headingKind);
            return kinds.includes('last')&&(kinds.includes('combined')||(kinds.includes('total')&&kinds.includes('user')));
        });
        if(!head)return;
        const combined=[...head.cells].some(c=>headingKind(c)==='combined');
        const names=combined?['combined','last']:['total','user','last'];
        const headings=names.map(n=>[...head.cells].find(c=>headingKind(c)===n));
        if(headings.some(c=>!c||c.colSpan!==1))return;
        const data=rows.map(r=>({row:r,title:titleOf(r)})).filter(x=>x.title);
        if(!data.length)return;
        table.classList.add('wpra-align-table');
        const indexes=headings.map(indexOf);
        for(const c of headings){
            c.classList.add('wpra-reply-heading');
            set(c,'text-align','center');
            set(c,'vertical-align','middle');
            set(c,'padding-left','2px');
            set(c,'padding-right','2px');
        }
        const bubbles=head.querySelector('.wpdb-range');
        if(bubbles){
            set(bubbles,'justify-content','flex-start');
            set(bubbles,'padding-left','10px');
            set(bubbles,'box-sizing','border-box');
        }
        const heading=[...document.querySelectorAll('h1,h2,h3,h4')].find(e=>norm(e.textContent)==='recentactivity');
        if(heading){set(heading,'text-align','left');set(heading,'padding-left','10px');}
        for(const {row,title} of data){
            const cell=title.closest('td,th');
            if(!cell)continue;
            cell.classList.add('wpra-title-cell');
            set(cell,'padding-left','32px');
            set(cell,'text-align','center');
            set(cell,'text-indent','0px');
            set(title,'margin-left','0px');
            set(title,'padding-left','0px');
            title.classList.add('wpct-title');
            set(title,'text-align','center');
            set(title,'display','block');
            set(title,'float','none');
            set(title,'width','auto');
            set(title,'min-width','0px');
            set(title,'max-width','100%');
            set(title,'margin-left','auto');
            set(title,'margin-right','auto');
            set(title,'align-self','center');
            if(/flex/.test(getComputedStyle(title.parentElement).display)){
                set(title,'flex','1 1 auto');
            }
            for(let p=title.parentElement;p&&p!==cell;p=p.parentElement){
                set(p,'margin-left','0px');
                set(p,'padding-left','0px');
                set(p,'text-indent','0px');
                set(p,'text-align','center');
                const display=getComputedStyle(p).display;
                if(/flex/.test(display))set(p,'justify-content','center');
                if(p.children.length===1&&p.contains(title)){
                    set(p,'float','none');set(p,'width','auto');
                    set(p,'margin-left','auto');set(p,'margin-right','auto');
                }
            }
            const pin=cell.querySelector('button.wph-pin[data-wph-pin]');
            if(pin){
                set(pin,'left','10px');set(pin,'width','20px');set(pin,'margin','0px');
                const line=title.getClientRects()[0],bounds=cell.getBoundingClientRect();
                if(line)set(pin,'top',Math.max(0,line.top-bounds.top-cell.clientTop+(line.height-22)/2).toFixed(2)+'px');
            }
            for(const i of indexes.slice(0,combined?1:2)){
                const c=at(row,i);
                if(c&&(c.classList.contains('wpco-count')||num.test(c.textContent.trim()))){
                    c.classList.add('wpra-reply-value');
                    set(c,'text-align','center');set(c,'vertical-align','middle');
                }
            }
        }
        const target=titleCentre(data);
        // Only section rows in this verified activity table. No colour,
        // font-size, vertical spacing, row shape or column structure changes.
        for(const row of rows){
            if(row===head||titleOf(row))continue;
            const cells=[...row.cells],populated=cells.filter(c=>c.textContent.trim());
            if(populated.length!==1)continue;
            const c=populated[0],label=c.textContent.trim();
            if(!label||label.length>65||c.querySelector('button,input,form,.wpdb-range')||
               (cells.length>1&&c.colSpan<2&&!c.querySelector('a[href*="/forum/"]')))continue;
            c.classList.add('wpra-category');
            const bounds=c.getBoundingClientRect();
            const [leftPadding,rightPadding]=categoryPadding(bounds.left,bounds.right,target);
            set(c,'text-align','center');set(c,'padding-left',leftPadding+'px');set(c,'padding-right',rightPadding+'px');set(c,'text-indent','0px');
            for(const e of c.querySelectorAll('a,div,span,b,strong')){
                set(e,'text-align','center');set(e,'text-indent','0px');set(e,'margin-left','0px');set(e,'margin-right','0px');set(e,'padding-left','0px');set(e,'padding-right','0px');
                if(e.matches('a,div')&&e.textContent.trim()===label){
                    set(e,'display','block');set(e,'width','auto');set(e,'float','none');
                }
            }
        }
    }
    function apply(){for(const table of document.querySelectorAll('table'))align(table);}
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    window.addEventListener('resize',schedule);
    apply();
    [100,250,500,1000,1500,2500].forEach(ms=>setTimeout(schedule,ms));
})();
