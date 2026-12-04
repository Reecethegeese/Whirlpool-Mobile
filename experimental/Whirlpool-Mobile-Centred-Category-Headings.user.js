// ==UserScript==
// @name         WP+ Centred Category Headings Preview
// @namespace    wp-plus-preview
// @version      1.12
// @description  Centred Recent Activity headings, aligned titles and tags, and OP badges for thread starters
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
      'html body table.wpra-align-table .wpra-title-cell{position:relative!important;text-align:left!important;padding-left:10px!important;text-indent:0!important;}' +
      'html body table.wpra-align-table.wpct-has-pins .wpra-title-cell{padding-left:32px!important;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpct-title{display:inline!important;float:none!important;width:auto!important;max-width:100%!important;min-width:0!important;margin-inline:0!important;text-align:left!important;text-indent:0!important;box-sizing:border-box!important;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpct-title.wpct-op,html body table.wpra-align-table .wpra-title-cell .wpct-title.wpct-op *{font-style:normal!important;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpct-title.wpct-op::after{content:"OP";display:inline-block!important;vertical-align:baseline!important;margin-left:4px!important;padding:1px 4px!important;border-radius:4px!important;background:rgba(107,118,185,.15)!important;color:#555e8d!important;font:500 9px/1.25 system-ui,sans-serif!important;letter-spacing:0!important;text-decoration:none!important;white-space:nowrap!important;}' +
      'html body table.wpra-align-table .wpra-title-cell.wpct-op-under-pin .wpct-title.wpct-op::after{content:none!important;display:none!important;}' +
      'html body table.wpra-align-table .wpra-title-cell.wpct-op-under-pin::after{content:"OP";position:absolute!important;left:20px!important;top:min(var(--wpct-op-top,28px),calc(100% - 14px))!important;transform:translateX(-50%)!important;display:block!important;margin:0!important;padding:1px 3px!important;border-radius:4px!important;background:rgba(107,118,185,.15)!important;color:#555e8d!important;font:500 8px/1.25 system-ui,sans-serif!important;letter-spacing:0!important;white-space:nowrap!important;pointer-events:none!important;z-index:1;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpa-thread-links{display:inline!important;clear:none!important;float:none!important;width:auto!important;max-width:none!important;margin:0 0 0 4px!important;padding:0!important;vertical-align:baseline!important;text-align:left!important;white-space:normal!important;}' +
      'html body table.wpra-align-table .wpra-title-cell .wpa-thread-links a{display:inline!important;white-space:nowrap!important;vertical-align:baseline!important;}' +
      'html body table.wpra-align-table .wpra-title-cell button.wph-pin[data-wph-pin]{position:absolute!important;left:10px!important;width:20px!important;margin:0!important;padding:0!important;}' +
      'html body table.wpra-align-table .wpra-title-cell button.wph-pin[data-wph-pin][aria-pressed="true"] svg{border-radius:50%!important;background:rgba(212,180,119,.22)!important;outline:1.3px solid #a67d2d!important;outline-offset:1.7px!important;box-shadow:0 0 0 1.7px rgba(212,180,119,.22)!important;}' +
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
    // Whirlpool uses italic titles for threads started by the profile owner.
    // Detect its existing styling before replacing it; no requests or author lookups.
    function italicStyle(e){
        return /^(italic|oblique)(?:\s|$)/i.test(getComputedStyle(e).fontStyle);
    }
    function nativeStarter(title){
        if(italicStyle(title))return true;
        // Some native layouts put the italic marker inside the anchor.
        // Require every meaningful text node to be italic, not just one word.
        const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
        let seen=false;
        while(walker.nextNode()){
            const n=walker.currentNode;
            if(!n.nodeValue.trim())continue;
            seen=true;
            if(!n.parentElement||!italicStyle(n.parentElement))return false;
        }
        return seen;
    }
    function markStarter(title){
        if(title.classList.contains('wpct-op')||!nativeStarter(title))return;
        title.classList.add('wpct-op');
        const name=title.getAttribute('aria-label')||title.textContent.trim();
        title.setAttribute('aria-label',name+' — started by this profile owner (OP)');
        // A CSS pseudo-element keeps the original link text and adjacent pin
        // structure intact for the main build and its pin/link detection.
    }
    function at(row,index){
        let n=0;
        for(const c of row.cells){if(n===index&&c.colSpan===1)return c;n+=c.colSpan;}
        return null;
    }
    function indexOf(c){
        return [...c.parentElement.cells].slice(0,c.cellIndex).reduce((n,e)=>n+e.colSpan,0);
    }
    // Preserve the native category badge itself, including its colour, width
    // and link. Reserve the unused part of the widest badge's slot as margin.
    const tagBase=new WeakMap();
    function categoryTag(title,cell){
        const t=title.getBoundingClientRect(),c=cell.getBoundingClientRect();
        if(!c.width||!t.height)return null;
        const candidates=[...cell.querySelectorAll('a,span,div,small,b,strong,label,em')].filter(e=>{
            if(e===title||e.contains(title)||title.contains(e)||
                e.closest('button,.wpa-thread-links,.wph-pin')||e.querySelector('button,input,svg,img'))return false;
            const label=e.textContent.trim();
            if(!label||label.length>40||/^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(label))return false;
            if(e.matches('a[href]')){
                try{if(/^\/(?:thread|user)\//.test(new URL(e.href).pathname))return false;}catch{return false;}
            }
            const b=e.getBoundingClientRect(),cs=getComputedStyle(e);
            if(!b.width||!b.height||b.width>c.width*.48||b.height>Math.max(30,t.height))return false;
            if(b.top>t.top+Math.min(12,t.height)||b.bottom<t.top-2||b.left<c.left+c.width*.48)return false;
            const explicit=/\b(?:group|category|subforum|tag|forumgroup|threadgroup|groupname|subcategory)\b/i.test(String(e.className||''));
            const rightFloat=cs.cssFloat==='right';
            const tinted=cs.backgroundColor!=='transparent'&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!==getComputedStyle(cell).backgroundColor;
            const nearRight=c.right-b.right<=24||tagBase.has(e);
            return (rightFloat||explicit||tinted)&&nearRight;
        });
        // Prefer the native right-floating wrapper when present; otherwise
        // use the outermost qualifying badge so nested text isn't repositioned.
        return candidates.find(e=>getComputedStyle(e).cssFloat==='right'&&!candidates.some(p=>p!==e&&p.contains(e)&&getComputedStyle(p).cssFloat==='right'))||
            candidates.find(e=>!candidates.some(p=>p!==e&&p.contains(e)))||null;
    }
    function alignTags(data){
        const tags=[];
        for(const {title} of data){
            const cell=title.closest('td,th');
            if(!cell)continue;
            const tag=categoryTag(title,cell);
            if(!tag)continue;
            if(!tagBase.has(tag)){
                const cs=getComputedStyle(tag);
                tagBase.set(tag,{right:parseFloat(cs.marginRight)||0,left:parseFloat(cs.marginLeft)||0,
                    original:tag.style.getPropertyValue('margin-right'),priority:tag.style.getPropertyPriority('margin-right')});
            }
            const b=tag.getBoundingClientRect(),c=cell.getBoundingClientRect(),base=tagBase.get(tag);
            // Recover the native right inset even after a previous pass.
            const applied=(parseFloat(getComputedStyle(tag).marginRight)||0)-base.right;
            tags.push({tag,cell,width:b.width,base,inset:c.right-b.right-applied});
        }
        if(tags.length<2)return;
        const slot=Math.max(...tags.map(x=>x.width+x.inset));
        for(const {tag,width,base,inset,cell} of tags){
            // Don't force a wide slot onto a narrow viewport.
            const extra=Math.max(0,slot-width-inset);
            if(slot>cell.clientWidth*.48){
                if(base.original)set(tag,'margin-right',base.original);
                else tag.style.removeProperty('margin-right');
                continue;
            }
            set(tag,'margin-right',(Math.round((base.right+extra)*100)/100)+'px');
            tag.classList.add('wpct-aligned-tag');
        }
    }
    function titleCentre(data){
        // Keep category headings centred over the title column even when
        // title text is left aligned or an individual title has a short width.
        const centres=data.map(({title})=>{
            const cell=title.closest('td,th');
            if(!cell)return NaN;
            const r=cell.getBoundingClientRect(),cs=getComputedStyle(cell);
            if(!r.width)return NaN;
            const left=r.left+(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.paddingLeft)||0);
            const right=r.right-(parseFloat(cs.borderRightWidth)||0)-(parseFloat(cs.paddingRight)||0);
            return (left+right)/2;
        }).filter(Number.isFinite).sort((a,b)=>a-b);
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
        // Reserve a shared pin gutter only on lists that actually contain pins.
        // Re-evaluated on each pass, including when WP+ inserts pins after load.
        const hasPins=data.some(({title})=>!!title.closest('td,th')?.querySelector('button.wph-pin[data-wph-pin]'));
        table.classList.toggle('wpct-has-pins',hasPins);
        const titlePadding=hasPins?'32px':'10px';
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
            set(cell,'padding-left',titlePadding);
            set(cell,'text-align','left');
            set(cell,'text-indent','0px');
            set(title,'margin-left','0px');
            set(title,'padding-left','0px');
            markStarter(title);
            title.classList.add('wpct-title');
            set(title,'text-align','left');
            set(title,'display','inline');
            set(title,'float','none');
            set(title,'width','auto');
            set(title,'min-width','0px');
            set(title,'max-width','100%');
            set(title,'margin-left','0px');
            set(title,'margin-right','0px');
            set(title,'align-self','stretch');
            if(/flex/.test(getComputedStyle(title.parentElement).display)){
                set(title,'flex','1 1 auto');
            }
            for(let p=title.parentElement;p&&p!==cell;p=p.parentElement){
                set(p,'margin-left','0px');
                set(p,'padding-left','0px');
                set(p,'text-indent','0px');
                set(p,'text-align','left');
                const display=getComputedStyle(p).display;
                if(/flex/.test(display))set(p,'justify-content','flex-start');
                if(p.children.length===1&&p.contains(title)){
                    set(p,'float','none');set(p,'width','auto');
                    set(p,'margin-left','0px');set(p,'margin-right','0px');
                }
            }
            for(const links of cell.querySelectorAll('.wpa-thread-links')){
                // Main WP+ wraps the native links in a flex block. Keep that
                // wrapper and its original links/pin, but let it flow inline.
                set(links,'display','inline');set(links,'clear','none');
                set(links,'float','none');set(links,'width','auto');
                set(links,'margin','0 0 0 4px');set(links,'padding','0px');
                set(links,'white-space','normal');set(links,'vertical-align','baseline');
                set(links,'text-align','left');
            }
            const pin=cell.querySelector('button.wph-pin[data-wph-pin]');
            const underPin=!!pin&&title.classList.contains('wpct-op');
            cell.classList.toggle('wpct-op-under-pin',underPin);
            if(pin){
                set(pin,'left','10px');set(pin,'width','20px');set(pin,'margin','0px');
                const line=title.getClientRects()[0],bounds=cell.getBoundingClientRect();
                if(line){
                    const top=Math.max(0,line.top-bounds.top-cell.clientTop+(line.height-22)/2);
                    set(pin,'top',top.toFixed(2)+'px');
                    if(underPin)set(cell,'--wpct-op-top',(top+21).toFixed(2)+'px');
                }
            }
            for(const i of indexes.slice(0,combined?1:2)){
                const c=at(row,i);
                if(c&&(c.classList.contains('wpco-count')||num.test(c.textContent.trim()))){
                    c.classList.add('wpra-reply-value');
                    set(c,'text-align','center');set(c,'vertical-align','middle');
                }
            }
        }
        alignTags(data);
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
