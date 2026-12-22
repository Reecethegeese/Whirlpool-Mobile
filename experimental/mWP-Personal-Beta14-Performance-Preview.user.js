// ==UserScript==
// @name mWP Personal Beta 14 Performance Preview
// @version 1.0.2-beta.14-perf1
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/mWP-beta14-performance-test/experimental/mWP-Personal-Beta14-Performance-Preview.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/mWP-beta14-performance-test/experimental/mWP-Personal-Beta14-Performance-Preview.user.js
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-start
// ==/UserScript==
// Personal Headers preview based on Public Beta 4.4 — includes four tested header add-ons and Thread Views 1.1.
// Enable only one mWP userscript at a time.
// Existing storage keys are retained, including separate post footer preferences.
// Setup and profile status updates ported from Fresh User Preview 1.5; original settings retained.
// Source manifest (verified base versions and Git blob SHAs):
// Settings-Cleanup v1.2.1 — dca3ecd953f90bfb7846a6fd5f14d4d4ad5d93da
// Original-Homepage v1.2 — 9860cf4fa0b8e18f58a2eebfabc78bd460549986
// Post-Footer v2.0 — 044f7a2159c62286dc0792e7cba7ee0d5d1f2e87
// Thread-Toolbar-Preview v1.4.4 — 0c7293dda03979797b62e8434111b0a8cdcda890
// Day-Bubbles v1.14 — 8a5a922b6fcde8e414aba40b5303091aa1667e2d
// Centred-Category-Headings v1.12 — 4b0561d03c441127500b2a4b8e536a7ccaf94597
// Combined-Replies v1.3 — fbcf273a41cd0bc4f28aebd1d671600315b896fb
// Recent-Activity v1.5 — 4e63d3a30b7344bddb948475d410001daa82de2d
// Left-Pin v1.0 — 40fbaaf1458dd099e352978bf40e2da0bb693d7c

;(function consolidatedPreview(){
'use strict';
if(location.hostname!=='forums.whirlpool.net.au')return;
if(window.__wpConsolidatedPreview)return;
if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
if(window.__wpUnified||window.__wp44Starting){console.warn('mWP Consolidated: disable the older main suite and reload.');return;}
window.__wpConsolidatedPreview=true;
const wpBeta4Layout=(()=>{try{return JSON.parse(window.localStorage.getItem('wpmPublic_v1:wpModernInterface_v1')||'null')||{};}catch{return {};}})();
const wpLayoutEnabled=key=>wpBeta4Layout[key]!==false;

// ===== Bundled: Settings-Cleanup v1.2.1 =====
try {
;(function () {
    'use strict';
    if (location.hostname !== 'forums.whirlpool.net.au') return;
    if (window.__wpUnified || window.__wp44Starting) return;
    // Mobile devices in either orientation, including Android desktop-site mode.
    if (!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches))) return;
    window.__wp44Starting = true;
    const PREFIX = 'wpmPublic_v1:';
    // Keep the public beta's settings, drafts and history separate from other editions.
    function scoped(storage) {
        return {
            getItem: key => storage.getItem(PREFIX + key),
            setItem: (key, value) => storage.setItem(PREFIX + key, value),
            removeItem: key => storage.removeItem(PREFIX + key)
        };
    }
    const localStorage = scoped(window.localStorage);
    const sessionStorage = scoped(window.sessionStorage);
    const IDENTITY = 'identity';
    function validIdentity(value) {
        return !!value && typeof value.name === 'string' && value.name.trim().length > 0 &&
            value.name.length <= 100 && !/[\r\n]/.test(value.name) &&
            typeof value.id === 'string' && /^[1-9]\d{0,14}$/.test(value.id);
    }
    function loadIdentity() {
        try { const value = JSON.parse(localStorage.getItem(IDENTITY)); return validIdentity(value) ? value : null; }
        catch { return null; }
    }
    const identity = loadIdentity();
    function showSetup(edit = false) {
        if (document.getElementById('wpm-public-setup')) return;
        const draftKey='setupDraft_v2';
        const panel=document.getElementById('wpe-panel');if(panel)panel.hidden=true;
        const draft=(()=>{try{return JSON.parse(sessionStorage.getItem(draftKey)||'null')||{};}catch{return {};}})();
        const d=document.createElement('div');d.id='wpm-public-setup';
        d.setAttribute('role','region');d.setAttribute('aria-label','mWP setup');
        const style=document.createElement('style');
        style.textContent=`
        #wpm-public-setup{position:fixed!important;top:var(--wpu-setup-top,12vh)!important;bottom:auto!important;right:8px!important;left:8px!important;z-index:2147483647!important;display:flex!important;justify-content:center!important;pointer-events:none!important}
        #wpm-public-setup .wpu-setup-card{pointer-events:auto!important;background:var(--wpm-surface,#20252c)!important;color:var(--wpm-text,#f3f5f8)!important;border:1px solid #8888!important;box-shadow:0 4px 20px #0006!important;border-radius:12px!important;padding:12px!important;width:min(100%,400px)!important;max-height:var(--wpu-setup-height,62vh)!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;box-sizing:border-box!important;font:13px/1.35 system-ui,sans-serif!important}
        #wpm-public-setup h2{font:700 17px/1.2 system-ui,sans-serif!important;color:inherit!important;margin:0!important}
        #wpm-public-setup label{display:block!important;margin:7px 0!important;color:inherit!important}
        #wpm-public-setup input{display:block!important;width:100%!important;box-sizing:border-box!important;border:1px solid #8888!important;border-radius:7px!important;padding:6px 8px!important;margin-top:3px!important;font:16px system-ui,sans-serif!important;background:var(--wpm-surface,#14181e)!important;color:inherit!important}
        #wpm-public-setup button{font:600 12px system-ui,sans-serif!important;border:1px solid #8888!important;border-radius:7px!important;padding:6px 9px!important;background:#365e9b!important;color:white!important;margin:3px 3px 0 0!important}
        #wpm-public-setup p{font:12px/1.35 system-ui,sans-serif!important;color:inherit!important;margin:6px 0!important}
        #wpm-public-setup .wpu-setup-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important}
        #wpm-public-setup .wpu-setup-head button{background:transparent!important;color:inherit!important;margin:0!important}
        #wpm-public-setup .wpu-setup-head,#wpm-public-setup .wpu-setup-actions{flex:0 0 auto!important}
        #wpm-public-setup .wpu-setup-actions{display:flex!important;align-items:center!important;gap:6px!important;padding:6px 0!important;border-bottom:1px solid #8885!important}
        #wpm-public-setup .wpu-setup-actions button{min-height:32px!important;margin:0!important}
        #wpm-public-setup .wpu-setup-body{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important}
        #wpm-public-setup.wpu-minimised{top:auto!important;bottom:72px!important}
        #wpm-public-setup .wpu-setup-body[hidden],#wpm-public-setup [hidden]{display:none!important}
        #wpm-public-setup.wpu-minimised .wpu-setup-card{width:auto!important;margin-left:auto!important;padding:6px 9px!important}
        #wpm-public-setup.wpu-minimised h2{font-size:13px!important}
        `;
        const form=document.createElement('div');form.className='wpu-setup-card';
        const add=(tag,text,parent=form)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e;};
        const head=add('div');head.className='wpu-setup-head';
        add('h2',edit?'Edit mWP profile':'Welcome to mWP',head);
        const minimise=add('button','Minimise',head);minimise.type='button';
        const actions=add('div');actions.className='wpu-setup-actions';
        const saveButton=add('button','Save and reload',actions);saveButton.type='button';
        const cancel=add('button',edit?'Cancel':'Not now',actions);cancel.type='button';
        const body=add('div');body.className='wpu-setup-body';
        add('p','Enter your public Whirlpool display name to find your user ID.',body);
        const name=add('input',null,add('label','Whirlpool display name',body));name.type='text';name.required=true;name.maxLength=100;name.autocomplete='off';name.autocapitalize='none';name.spellcheck=false;name.setAttribute('data-lpignore','true');name.setAttribute('data-1p-ignore','true');name.setAttribute('data-bwignore','true');name.setAttribute('data-form-type','other');name.value=draft.name??(edit?identity?.name||'':'');
        const id=add('input',null,add('label','Numeric user ID',body));id.required=true;id.inputMode='numeric';id.pattern='[1-9][0-9]{0,14}';id.autocomplete='off';id.setAttribute('data-lpignore','true');id.setAttribute('data-1p-ignore','true');id.setAttribute('data-bwignore','true');id.setAttribute('data-form-type','other');id.value=draft.id??(edit?identity?.id||'':'');
        const status=add('p','',body);status.setAttribute('role','status');
        const find=add('button','Find my user ID',body);find.type='button';
        const use=add('button','Use this profile',body);use.type='button';use.hidden=true;
        const browse=add('button','Browse to my profile',body);browse.type='button';
        add('p','ID not found? Minimise and open your profile or Recent Activity. Details are retained as you browse.',body);
        add('p','Not a login. Only your public display name and user ID are stored locally. Never enter your password.',body);
        let collapsed=draft.collapsed===true;
        const normal=v=>String(v||'').replace(/\s+/g,' ').trim().toLowerCase();
        const profileID=u=>{try{const url=new URL(u,location.href);return url.origin===location.origin?url.pathname.match(/^\/user\/([1-9]\d{0,14})\/?$/)?.[1]||'':'';}catch{return '';}};
        const currentID=profileID(location.href);
        const anchors=()=>[...document.querySelectorAll('a[href]')].filter(a=>!d.contains(a)&&profileID(a.href));
        function profileName(){
            if(!currentID)return '';
            const suffix=new RegExp('\\s*\\(#'+currentID+'\\)\\s*$');
            const candidates=[...document.querySelectorAll('.breadcrumb,.breadcrumbs,#breadcrumb,#breadcrumbs,nav[aria-label="breadcrumb"],h1,h2,a,span,li,div')];
            for(const el of candidates){
                const t=el.textContent.trim();if(t.length>180||!suffix.test(t))continue;
                const n=t.replace(suffix,'').split(/[»›]/).pop().trim();
                if(n&&n.length<=100&&!/^users$/i.test(n))return n;
            }
            const m=document.title.match(new RegExp('^(.{1,100}?)\\s*\\(#'+currentID+'\\)(?:\\s*[-–|].*)?$'));
            return m?.[1]?.trim()||'';
        }
        function remember(){try{sessionStorage.setItem(draftKey,JSON.stringify({name:name.value,id:id.value,collapsed,editing:edit}));}catch{}}
        function setCollapsed(value){collapsed=value;body.hidden=value;actions.hidden=value;d.classList.toggle('wpu-minimised',value);minimise.textContent=value?'Resume setup':'Minimise';minimise.setAttribute('aria-expanded',String(!value));remember();}
        const headerSelector='header,#header,#topbar,#top,.header,.topbar,#user-menu,#usermenu,#nav,#navigation';
        const linkName=a=>String(a.textContent||'').replace(/⭐/g,'').trim();
        function detect(manual=false){
            const wanted=normal(name.value);if(!wanted){if(manual)status.textContent='Enter your username first, or open your own profile.';return;}
            const matches=new Set(anchors().filter(a=>normal(linkName(a))===wanted||normal(a.getAttribute('title'))===wanted||normal(a.getAttribute('aria-label'))===wanted).map(a=>profileID(a.href)));
            if(edit&&identity&&normal(identity.name)===wanted)matches.add(identity.id);
            if(currentID&&normal(profileName())===wanted)matches.add(currentID);
            if(matches.size===1){id.value=[...matches][0];status.textContent='User ID found: '+id.value+'. Check that this is your own account.';remember();}
            else if(manual)status.textContent=matches.size?'Multiple IDs match. Open your own profile and use its ID.':'No matching profile link on this page. Browse to your profile or enter your ID manually.';
        }
        minimise.addEventListener('click',()=>setCollapsed(!collapsed));
        function fitSetup(){
            const vv=window.visualViewport;
            const h=vv?.height||window.innerHeight||document.documentElement.clientHeight;
            const top=vv?.offsetTop||0;
            d.style.setProperty('--wpu-setup-top',Math.round(top+Math.max(8,Math.min(50,h*.10)))+'px');
            d.style.setProperty('--wpu-setup-height',Math.max(100,Math.floor(h*.76))+'px');
        }
        function removeSetup(){window.removeEventListener('resize',fitSetup);window.visualViewport?.removeEventListener('resize',fitSetup);window.visualViewport?.removeEventListener('scroll',fitSetup);d.remove();style.remove();}
        cancel.addEventListener('click',()=>{if(edit){try{sessionStorage.removeItem(draftKey);}catch{}removeSetup();}else setCollapsed(true);});
        name.addEventListener('input',()=>{id.value='';status.textContent='';remember();detect();});
        id.addEventListener('input',remember);
        find.addEventListener('click',()=>detect(true));
        if(currentID){
            use.hidden=false;use.textContent='Use this profile (#'+currentID+')';
            use.addEventListener('click',()=>{const profile=profileName();if(profile)name.value=profile;id.value=currentID;status.textContent='Profile ID selected. Confirm that this is your own profile.';remember();});
        }
        browse.addEventListener('click',()=>{
            detect();
            const knownID=id.value.trim();
            const wanted=normal(name.value);
            const a=anchors().find(a=>!a.closest('.reply,#wpe-panel')&&(/^(?:my profile|my recent activity|recent activity|my activity)(?:\s*\(\d+\))?$/i.test(a.textContent.trim())||(wanted&&a.closest(headerSelector)&&normal(linkName(a))===wanted)));
            setCollapsed(true);
            if(/^[1-9]\d{0,14}$/.test(knownID)){location.assign('/user/'+knownID);return;}
            if(a){location.assign(a.href);return;}
            status.textContent='Open your Whirlpool account menu and select Recent Activity, then resume setup.';
            // The page is no longer covered by a modal or settings overlay.
        });
        saveButton.addEventListener('click',e=>{
            e.preventDefault();
            const value={name:name.value.trim(),id:id.value.trim()};
            if(!validIdentity(value)){status.textContent='Enter a valid username and numeric ID.';return;}
            try {localStorage.setItem(IDENTITY,JSON.stringify(value));} catch {status.textContent='Browser storage is unavailable. Nothing saved.';return;}
            if(!identity&&!localStorage.getItem('wpEnhancedSettings_v1')){
                try{localStorage.setItem('beta4NewSetup','1');}catch{}
                const date=new Date().toISOString().slice(0,10),expires=new Date(Date.now()+7*86400000).toUTCString();
                document.cookie='disablecsp='+date+'; expires='+expires+'; SameSite=None; Secure; Path=/; Partitioned;';
            }
            try{sessionStorage.removeItem('setupDraft_v2');}catch{}
            location.reload();
        });
        for(const input of [name,id])input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();saveButton.click();}});

        d.append(form);(document.head||document.documentElement).append(style);document.body.append(d);
        fitSetup();window.addEventListener('resize',fitSetup);window.visualViewport?.addEventListener('resize',fitSetup);window.visualViewport?.addEventListener('scroll',fitSetup);
        if(!name.value){
            const candidates=anchors().filter(a=>a.closest(headerSelector)&&!a.closest('.reply')&&linkName(a)&&linkName(a).length<=100&&!/^(?:profile|my profile|my activity|recent activity|my recent activity|users|whims|account|settings)$/i.test(linkName(a)));
            const pairs=new Map(candidates.map(a=>[profileID(a.href),linkName(a)]));
            if(pairs.size===1){const [candidateID,candidateName]=[...pairs][0];name.value=candidateName;id.value=candidateID;status.textContent='Possible account found. Check your username and ID before saving.';}
        }
        if(currentID&&collapsed)setCollapsed(false);else setCollapsed(collapsed);
        if(!id.value)detect();
        if(currentID&&!id.value){status.textContent='This page has user ID '+currentID+'. Tap Use this profile if it is yours.';}
        remember();
    }
    if (!identity) {
        if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>showSetup(),{once:true});
        else showSetup();
        return;
    }


    let mask = null;
    let rootObserver = null;
    let launched = false;
    let released = false;
    const MAX_HIDE_MS = 1000;
    // Do not cover an already loaded page if the browser injects late.
    const early = document.readyState === 'loading' &&
        !performance.getEntriesByType('paint').some(e => e.name === 'first-contentful-paint');
    const timeout = setTimeout(reveal, MAX_HIDE_MS);

    function reveal() {
        released = true;
        clearTimeout(timeout);
        if (mask) mask.remove();
        mask = null;
    }

    function afterLayout() {
        // All existing DOMContentLoaded handlers are registered before this one.
        // Allow their first animation-frame scans, including pagination, to run.
        requestAnimationFrame(() => requestAnimationFrame(reveal));
    }

    function launch() {
        if (launched || !document.documentElement) return;
        launched = true;
        if (rootObserver) rootObserver.disconnect();
        try {
            if (early && !released) {
                mask = document.createElement('style');
                mask.id = 'wp44-startup-mask';
                // Opacity keeps layout measurements and visibility checks intact.
                mask.textContent = 'html body{opacity:0!important}';
                (document.head || document.documentElement).append(mask);
            }
            runOriginalModules();
            // Resume an edit after the user navigated to another Whirlpool page.
            try{if(JSON.parse(sessionStorage.getItem('setupDraft_v2')||'null')?.editing===true){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>showSetup(true),{once:true});else showSetup(true);}}catch{}
            if (!mask) { reveal(); return; }
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', afterLayout, {once:true});
            } else {
                afterLayout();
            }
        } catch (error) {
            reveal();
            console.error('mWP startup:', error);
        }
    }

    function runOriginalModules() {

(function(){
'use strict';

if(location.hostname!=='forums.whirlpool.net.au'||window.__wpUnified)return;

if(window.__wpModern||window.__wpReading||document.getElementById('wpe-controls')){
    console.warn('mWP: Disable older scripts before enabling Unified Edition.');
    return;
}

window.__wpUnified=true;
window.__wpModern=true;
window.__wpReading=true;
window.__wpQuoteBackFix=true;
window.__wpDashboard=true;
window.__wpAutoDraft=true;
window.__wpCompactActions=true;

const ROOT=document.documentElement;
const KEY='wpEnhancedSettings_v1';
const THEME='wpEnhancedTheme_v1';
const CSP='wpEnhancedCSP_v1';
const MIGRATION='wpEnhancedMigration_21';
const MODERN='wpModernInterface_v1';
const READING='wpReadingLayout_v1';
const SAVED='wpModernSaved_v1';
const HISTORY='wpReadingPositions_v1';
const PENDING='wpReadingPending_v1';
const REFRESH='wpUnifiedRefreshPosition_v1';

const MY_ID=identity.id;
const MY_NAME=identity.name.toLowerCase();

const NAV_HEIGHT=40;
const QUOTE_GAP=42;
const QUOTE_RIGHT=20;

// ==========================================
// SHARED UTILITIES
// ==========================================

const $=(q,e=document)=>e.querySelector(q);
const $$=(q,e=document)=>Array.from(e.querySelectorAll(q));

function make(tag,text,cls){
    const e=document.createElement(tag);
    if(text!=null)e.textContent=text;
    if(cls)e.className=cls;
    return e;
}

function button(label,action){
    const b=make('button',label);
    b.type='button';
    b.addEventListener('click',e=>{
        e.preventDefault();
        e.stopPropagation();
        action(b);
    });
    return b;
}

function read(k,fallback,storage=localStorage){
    try{return JSON.parse(storage.getItem(k))??fallback;}
    catch{return fallback;}
}

function write(k,v,storage=localStorage){
    try{storage.setItem(k,JSON.stringify(v));return true;}
    catch{return false;}
}

function hide(e){
    e.style.setProperty('display','none','important');
}

function addStyle(id){
    const e=make('style');
    e.id=id;
    (document.head||ROOT).append(e);
    return e;
}

function setVar(e,k,v){
    const p='--wpm-'+k;
    if(e.style.getPropertyValue(p)!==v)e.style.setProperty(p,v);
}

// ==========================================
// DEFAULT SETTINGS
// ==========================================

const defaults={
    block:true,
    blockMode:'collapse',
    revealBlocked:true,
    quotes:true,
    favourites:true,
    quickButtons:true,
    goldBorder:true,
    ownHighlight:true,
    ownUsername:true,
    favouriteStar:true,
    ownColour:'#60a5fa',
    ownWidth:5,
    ownQuotes:true,
    quoteBadge:true,
    quoteOutline:true,
    emoji:true,
    font:true,
    rounded:true,
    clutter:true,
    youtube:true,
    images:true,
    imgur:true,
    autoImages:false,
    disableCSP:true,
    nav:true,
    compact:false,
    quoteFix:true,
    uncensoredMode:'off',
    goldColour:'#ff00ff',
    goldWidth:5,
    blocked:'',
    fav:'',
    family:'Roboto',
    size:15,
    line:1.5,
    radius:22,
    spacing:4
};

const modernDefaults={
    cards:true,
    avatars:true,
    tools:true,
    header:true,
    nav:true,
    floatingQuote:true,
    compactThread:true,
    compactPosts:true,
    modernToolbar:true,
    dayBubbles:true,
    alignedActivity:true,
    combinedReplies:true,
    modernProfile:true,
    collapsibleProfile:true,
    opBadges:true,
    originalHomepage:true,
    swipePages:true,
    modernAura:true
};

const readingDefaults={
    resume:true,
    showResumePanel:false,
    refreshPosition:true,
    listings:true,
    categories:true
};

const fonts=[
    'Roboto','Arial','Georgia','Verdana',
    'Tahoma','sans-serif','monospace'
];

const toggles={
    block:'Enable user blocking',
    revealBlocked:'Allow temporarily revealing individual posts',
    quotes:'Hide quotes from blocked users',
    favourites:'Highlight favourite users',
    quickButtons:'Quick Block and Favourite buttons',
    goldBorder:'Full favourite borders',
    ownHighlight:'Highlight my own posts',
    ownUsername:'Match my username to my post border colour',
    favouriteStar:'Show favourite star',
    ownQuotes:'Highlight when someone quotes me',
    quoteBadge:'Show "Quoted you" label',
    quoteOutline:'Show coloured quote outline',
    emoji:'Modern emojis',
    font:'Custom fonts',
    rounded:'Rounded posts',
    clutter:'Hide clutter',
    nav:'Floating navigation buttons',
    youtube:'Inline YouTube videos',
    images:'Inline images',
    imgur:'Imgur albums and galleries',
    autoImages:'Automatically load direct images',
    disableCSP:'Disable Whirlpool CSP'
};

const limits={
    size:[12,26],
    line:[1,2],
    radius:[0,30],
    spacing:[0,30],
    goldWidth:[1,8],
    ownWidth:[1,8]
};

// ==========================================
// ALL 13 THEMES
// ==========================================

const themes={
original:['Original Whirlpool'],
oled:['OLED Black','#000000','#101010','#191919','#eeeeee','#aaaaaa','#66b5ff','#303030','dark'],
midnight:['Midnight Blue','#0b1220','#152238','#1b2d46','#e2e8f0','#a1b3ca','#82b1ff','#30445e','dark'],
graphite:['Graphite Dark','#181818','#252525','#303030','#eeeeee','#aaaaaa','#aaaaee','#414141','dark'],
light:['Modern Light','#edf1f5','#ffffff','#e2e8f0','#263544','#596779','#1d4ed8','#cbd5e1','light'],
forest:['Forest Green','#0c1914','#162b22','#203c30','#dceee2','#a1bca9','#6ee7a8','#355446','dark'],
purple:['AMOLED Purple','#000000','#170f21','#251632','#e9dff5','#b4a0c5','#c084fc','#423052','dark'],
obsidian:['Obsidian Gold','#080808','#171717','#23211e','#f0eee9','#bdb6a8','#d4b477','#40382b','dark'],
titanium:['Titanium','#181a1d','#292d33','#343940','#f1f3f5','#b9c2cc','#cbd8e8','#505964','dark'],
sapphire:['Midnight Sapphire','#080f20','#14223b','#1c2c4a','#e5edff','#aebfdf','#9ab8ff','#344b73','dark'],
porcelain:['Porcelain','#eae8e3','#faf9f6','#ede9e0','#38352f','#625a4d','#70552f','#c7bdad','light'],
emerald:['Emerald Black','#040e0b','#10221b','#193328','#e4f2eb','#a9c7b8','#82dcb3','#365c4b','dark'],
violet:['AMOLED Violet','#000000','#171021','#251a35','#efe7f8','#c2afd8','#cba6f5','#493661','dark']
};

// ==========================================
// SETTINGS VALIDATION AND MIGRATION
// ==========================================

function validUsers(v){
    return typeof v==='string'&&v.split('\n').every(l=>!l.trim()||/^\s*\d+\s*,\s*.+$/.test(l));
}

function cleanSettings(input){
    const result={...defaults};
    if(!input||typeof input!=='object')return result;

    for(const k of Object.keys(toggles)){
        if(typeof input[k]==='boolean')result[k]=input[k];
    }

    if(['hide','collapse','show'].includes(input.blockMode))
        result.blockMode=input.blockMode;

    if(['off','smart','full'].includes(input.uncensoredMode))
        result.uncensoredMode=input.uncensoredMode;

    for(const k of ['blocked','fav']){
        if(validUsers(input[k]))result[k]=input[k];
    }

    for(const [k,r] of Object.entries(limits)){
        const v=Number(input[k]);
        if(input[k]!=null&&Number.isFinite(v))
            result[k]=Math.min(r[1],Math.max(r[0],v));
    }

    if(fonts.includes(input.family))result.family=input.family;

    for(const k of ['goldColour','ownColour']){
        if(typeof input[k]==='string'&&/^#[0-9a-f]{6}$/i.test(input[k]))
            result[k]=input[k];
    }
    return result;
}

function validTheme(t){
    return Object.keys(themes).includes(t);
}

function getSettings(){
    const saved=read(KEY,null);
    const isNew=localStorage.getItem('beta4NewSetup')==='1';
    // Existing identities without a saved preference record get their legacy baseline.
    const legacy={size:17,disableCSP:true,uncensoredMode:'smart'};
    return cleanSettings({...(!isNew?legacy:{}),...(saved||{})});
}

function cleanOptions(input,def){
    // Keep the legacy keys for backward-compatible backups; ignore old disabled values for core features.
    const fixed=def===modernDefaults?new Set(['header','compactThread','compactPosts']):
        def===readingDefaults?new Set(['resume','refreshPosition','showResumePanel','listings','categories']):new Set();
    return Object.fromEntries(
        Object.entries(def).map(([k,v])=>[k,fixed.has(k)?v:typeof input?.[k]==='boolean'?input[k]:v])
    );
}

let s=getSettings();
let theme=localStorage.getItem(THEME)||'original';
if(!validTheme(theme))theme='original';

let modern=cleanOptions(read(MODERN,{}),modernDefaults);
let reading=cleanOptions(read(READING,{}),readingDefaults);

let saved=read(SAVED,[]);
if(!Array.isArray(saved))saved=[];

try{
    if(!localStorage.getItem(MIGRATION)){
        s.radius=22;
        s.spacing=4;
        const old=localStorage.getItem(CSP);
        if(old!==null)s.disableCSP=old==='true';
        // Do not inherit another edition's site-wide CSP cookie.
        write(KEY,s);
        localStorage.setItem(MIGRATION,'done');
        localStorage.removeItem('beta4NewSetup');
    }
    if(localStorage.getItem('beta4NewSetup')==='1'){if(write(KEY,s))localStorage.removeItem('beta4NewSetup');}
}catch{}

// ==========================================
// CSP CONTROL
// ==========================================

function updateCSP(enabled){
    if(enabled){
        const date=new Date().toISOString().slice(0,10);
        const expires=new Date(Date.now()+7*86400000).toUTCString();
        document.cookie='disablecsp='+date+'; expires='+expires+'; SameSite=None; Secure; Path=/; Partitioned;';
    }else{
        document.cookie='disablecsp=; Max-Age=0; SameSite=None; Secure; Path=/; Partitioned;';
        document.cookie='disablecsp=; Max-Age=0; Secure; Path=/;';
    }
}

// Personal Beta 8: apply the requested CSP default once, without resetting other preferences.
try{
    const personalCSPMigration='wpPersonalHeadersCSPDefault_beta8';
    if(localStorage.getItem(personalCSPMigration)!=='done'){
        s.disableCSP=true;
        if(write(KEY,s)){
            localStorage.setItem(CSP,'true');
            localStorage.setItem(personalCSPMigration,'done');
        }
    }
}catch{}

if(s.disableCSP){updateCSP(true);try{localStorage.setItem(CSP,'true');}catch{}}

function saveSettings(settings,t){
    try{
        const clean=cleanSettings(settings);
        const wasCSPEnabled=localStorage.getItem(CSP)==='true';
        localStorage.setItem(KEY,JSON.stringify(clean));
        localStorage.setItem(THEME,t);
        localStorage.setItem(CSP,String(clean.disableCSP));
        localStorage.setItem(MIGRATION,'done');
        if(clean.disableCSP||wasCSPEnabled)updateCSP(clean.disableCSP);
        return true;
    }catch{
        alert('Unable to save settings.');
        return false;
    }
}

// ==========================================
// COLOUR AND CONTRAST UTILITIES
// ==========================================

function rgb(v){
    if(/^#[0-9a-f]{6}$/i.test(v))
        return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16));

    const m=String(v).match(/[\d.]+/g);
    return m&&m.length>=3?m.map(Number):null;
}

function luminance(v){
    const c=rgb(v);
    if(!c)return null;

    const a=c.slice(0,3).map(n=>{
        n/=255;
        return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4);
    });

    return .2126*a[0]+.7152*a[1]+.0722*a[2];
}

function contrastColour(v){
    return luminance(v)>.179?'#000000':'#ffffff';
}

function readable(c,b){
    const a=luminance(c),z=luminance(b);
    return a!==null&&z!==null&&
        (Math.max(a,z)+.05)/(Math.min(a,z)+.05)>=4.5
        ?c:contrastColour(b);
}

function background(e){
    for(;e;e=e.parentElement){
        const v=getComputedStyle(e).backgroundColor;
        const c=rgb(v);
        if(c&&(c.length===3||c[3]>=.95))return v;
    }

    const f=rgb(getComputedStyle(document.body).color);
    return f&&(f[0]*.299+f[1]*.587+f[2]*.114)>128
        ?'#202020':'#ffffff';
}

function updateColours(){
    const sample=$('.reply:not(.wpe-collapsed):not(.wpe-block-hidden) .replytext')
        ||$('#content')||document.body;

    const surface=background(sample);
    const text=readable(getComputedStyle(sample).color,surface);
    const a=$('a[href]',sample)||$('.replyuser a[href],#content a[href]');

    setVar(ROOT,'surface',surface);
    setVar(ROOT,'text',text);
    setVar(ROOT,'accent',readable(a?getComputedStyle(a).color:text,surface));
    setVar(ROOT,'border','rgba(128,128,128,.4)');
}

// ==========================================
// MAIN THEME STYLES
// ==========================================

const mainStyle=addStyle('wpe-suite-v310');

function applyStyles(){
    const [name,bg,card,header,text,muted,link,border,scheme]=themes[theme];

    const lists=':is(.threadlist,#threadlist,.forumlist,#forumlist,.thread-list,.forum-list,.recentactivity,#recentactivity,.recent-activity,.watchedthreads,#watchedthreads)';

    const surfaces=':is(table,.threadlist,#threadlist,.forumlist,#forumlist,.thread-list,.forum-list,.recentactivity,#recentactivity,.recent-activity,.watchedthreads,#watchedthreads)';

    const exclude=':not(:where(.replytext *,.reply *,[class*="spoiler" i],[class*="spoiler" i] *))';

    mainStyle.textContent=`

${s.font?`
.replytext,.replytext p{
font-family:${s.family},${s.family==='Georgia'?'serif':'sans-serif'}!important;
font-size:${s.size}px!important;
line-height:${s.line}!important;
}`:''}

${s.rounded?`
.reply{
border-radius:${s.radius}px!important;
overflow:hidden!important;
margin-bottom:${s.spacing}px!important;
border:1px solid #80808040;
box-shadow:0 2px 5px #00000014;
}`:''}


${s.clutter?`
.reply .replyuser .userstats,
.reply .replyuser .voteblock,
.reply .replytools .shortcode,
#footer{display:none!important}
`:''}

${theme!=='original'?`

html,body{
background:${bg}!important;
color:${text}!important;
color-scheme:${scheme};
}

#content,#main,#container,#wrapper,.page{
background:${bg}!important;
color:${text}!important;
}

#header,#topbar,#left,#right,.sidebar,#footer{
background:${header}!important;
color:${text}!important;
border-color:${border}!important;
}

.reply,.reply.wpe-favourite,.reply.wpe-own,
.reply:not(.wpe-favourite){
background:${card}!important;
background-image:none!important;
color:${text}!important;
border-color:${border}!important;
}

.reply .replyuser,.reply .replyuser-inner{
background:${header}!important;
background-image:none!important;
color:${text}!important;
border-color:${border}!important;
}

.reply .replytext,
.reply.wpe-favourite .replytext,
.reply.wpe-own .replytext{
background:${card}!important;
background-image:none!important;
color:${text}!important;
}

.reply .replytext p,
.reply.wpe-favourite .replytext p,
.reply.wpe-own .replytext p{
color:${text}!important;
}

.reply .replytools,.reply .replydate{
background:transparent!important;
color:${muted}!important;
}

a,a:visited{color:${link}!important}
h1,h2,h3,h4{color:${text}}

.reply .reference,.reply .replytext p.reference,
.reply .userstats{color:${muted}!important}

.reply .wcrep1,.reply .wcrep2,.reply blockquote{
background:${header}!important;
color:${text}!important;
border-color:${link}!important;
border-radius:6px;
}

html body :is(table,thead,tbody,tfoot,tr,td,th):not(.replytext *){
background:${card}!important;
color:${text}!important;
border-color:${border}!important;
text-shadow:none!important;
}

html body :is(th,thead td,td[colspan]):not(.replytext *){
background:${header}!important;
}

html body ${lists}:not(.replytext *){
background:${card}!important;
color:${text}!important;
border-color:${border}!important;
}

html body ${lists} :is(li,div,section,article,dl,dt,dd):not(.replytext,.replytext *,.reply,.reply *,#wpe-panel,#wpe-panel *){
background:${card}!important;
color:${text}!important;
border-color:${border}!important;
}

html body ${surfaces} :is(a,span,small,time,p,div,strong,b,em,i,label):not(:where(.replytext *,.reply *,#wpe-panel *,[class*="spoiler" i],[class*="spoiler" i] *)){
background-color:transparent!important;
background-image:none!important;
color:inherit!important;
text-shadow:none!important;
}

html body ${surfaces} :is(small,time)${exclude}{
color:${muted}!important;
}

html body ${surfaces} a[href]${exclude},
html body ${surfaces} a[href] :is(span,small,strong,b,em,i)${exclude}{
color:${link}!important;
}

html body ${surfaces} a[href]:focus-visible{
outline:2px solid ${link}!important;
outline-offset:2px;
}

.replytext :is(table,tr,td,th){border-color:${border}!important}
.replytext :is(td,th){background-color:${card}!important;color:${text}}

textarea,input:not([type=checkbox]):not([type=radio]),select{
background-color:${card};
color:${text};
border-color:${border};
}

`:''}

html body .reply.wpe-favourite{
${s.goldBorder
?'border:'+s.goldWidth+'px solid '+s.goldColour+'!important;'
:'border-left:4px solid '+s.goldColour+'!important;'}
${theme!=='original'
?'background:'+card+'!important;background-image:none!important;box-shadow:none!important;'
:'background-color:rgba(234,179,8,.08)!important;'}
}

html body .reply.wpe-own{
border:${s.ownWidth}px solid ${s.ownColour}!important;
}

html body .reply.wpe-own :is(.replyuser,.replyuser-inner) :is(a[href$="/user/${MY_ID}"],a[href$="/user/${MY_ID}/"]){
${s.ownUsername?'color:'+s.ownColour+'!important;font-weight:700!important;':''}
}

html body .wpe-quoted-you-badge{
display:inline-block!important;
padding:5px 9px!important;
border-radius:6px!important;
font:600 12px/1.2 sans-serif!important;
background:${s.ownColour}!important;
color:${contrastColour(s.ownColour)}!important;
border:none!important;
white-space:nowrap;
}

html body .reply .replytext .wpe-quoted-you-box{
display:block!important;
box-sizing:border-box!important;
max-width:100%!important;
border:3px solid ${s.ownColour}!important;
border-radius:10px!important;
padding:10px!important;
margin:6px 0!important;
overflow-wrap:anywhere;
}

html body .reply.wpe-block-hidden{display:none!important}

html body .reply.wpe-collapsed .replytext,
html body .reply.wpe-collapsed .replytools,
html body .reply.wpe-collapsed .wpe-quoted-you-badge,
html body .reply.wpe-collapsed .wpm-toolbar{
display:none!important;
}

html body .wpe-blocked-badge{
display:inline-block!important;
background:#b91c1c!important;
color:#ffffff!important;
border-radius:6px;
font:600 11px/1.2 sans-serif!important;
padding:5px 8px;
white-space:nowrap;
}

.wpe-block-placeholder{
padding:12px;
margin:4px 8px;
border-radius:10px;
box-sizing:border-box;
font:14px/1.4 sans-serif;
color:${text||'inherit'};
}

.wpe-block-placeholder[hidden]{display:none!important}

.wpe-block-message{
display:block;
opacity:.8;
font-style:italic;
margin-bottom:8px;
}

.wpe-reveal-button{
display:block;
width:100%;
padding:10px 12px;
border-radius:9px;
border:1px solid ${border||'#888'};
background:${header||'transparent'};
color:${text||'inherit'};
font:600 13px sans-serif;
cursor:pointer;
box-sizing:border-box;
}

.wpe-quick-users{
display:flex;
flex-wrap:wrap;
gap:5px;
margin:5px 0;
align-items:center;
}

.wpe-quick-users button{
font:500 11px sans-serif!important;
padding:4px 7px;
border-radius:6px;
background:transparent;
cursor:pointer;
white-space:nowrap;
}

.wpe-media{
display:block;
width:100%;
max-width:640px;
margin:10px 0;
}

.wpe-media button{
padding:10px 14px;
border:1px solid #8888;
border-radius:10px;
font:inherit;
color:inherit;
background:transparent;
cursor:pointer;
}

.wpe-media img{
display:block;
max-width:100%;
max-height:600px;
width:auto;
height:auto;
border-radius:12px;
}

.wpe-media iframe{
display:block;
width:100%;
border:0;
border-radius:12px;
}

#wpe-controls{
position:fixed;
bottom:16px;
right:12px;
z-index:2147483000;
display:flex;
gap:6px;
align-items:center;
}

#wpe-controls button,#wpe-panel button{
font:600 14px sans-serif;
padding:10px 13px;
border:1px solid ${border||'#777'};
border-radius:9px;
background:${header||'#263544'};
color:${link||'#ffffff'};
cursor:pointer;
}

#wpe-panel{
position:fixed;
inset:0;
z-index:2147483001;
background:#0009;
display:grid;
place-items:center;
padding:12px;
box-sizing:border-box;
font:15px/1.4 sans-serif;
color:${text||'#eeeeee'};
}

#wpe-panel[hidden]{display:none!important}

#wpe-panel .wpe-box{
background:${card||'#20252c'};
color:${text||'#eeeeee'};
border:1px solid ${border||'#666'};
border-radius:14px;
padding:16px;
width:min(100%,420px);
max-height:85vh;
overflow:auto;
box-sizing:border-box;
}

#wpe-panel h2{
font:600 20px sans-serif;
color:inherit;
margin:0 0 12px;
}

#wpe-panel h3{
font:600 17px sans-serif;
color:inherit;
margin:20px 0 8px;
}

#wpe-panel label{
display:flex;
align-items:center;
gap:8px;
padding:7px 0;
color:inherit;
}

#wpe-panel label.wpe-field{display:block}

#wpe-panel input[type=checkbox]{
width:18px;
height:18px;
flex:none;
}

#wpe-panel textarea,
#wpe-panel select,
#wpe-panel input[type=number],
#wpe-panel input[type=color]{
display:block;
width:100%;
box-sizing:border-box;
background:${bg||'#15191e'};
color:${text||'#eeeeee'};
border:1px solid ${border||'#777'};
border-radius:6px;
font:16px sans-serif;
padding:8px;
margin-top:4px;
}

#wpe-panel input[type=color]{height:44px}

#wpe-panel small{
display:block;
color:${muted||'#c1c7ce'};
margin:5px 0;
}

.wpe-actions{
display:flex;
flex-wrap:wrap;
gap:8px;
margin-top:12px;
}
`;
}

applyStyles();

// ==========================================
// USER BLOCKING AND FAVOURITES
// ==========================================

function users(value){
    return String(value||'').split('\n').map(line=>{
        const [id,...name]=line.split(',');
        return {id:id.trim(),name:name.join(',').trim()};
    }).filter(u=>/^\d+$/.test(u.id));
}

const blockedIds=new Set(users(s.blocked).map(u=>u.id));
const blockedNames=new Set(users(s.blocked).map(u=>u.name.toLowerCase()));
const favIds=new Set(users(s.fav).map(u=>u.id));
const revealedPosts=new WeakSet();

function getAuthor(post){
    return $$('.replyuser a[href],.replyuser-inner a[href]',post)
        .find(a=>/\/user\/\d+\/?$/.test(a.pathname));
}

function isOwnPost(post){
    return !!post&&getAuthor(post)?.pathname.match(/\/user\/(\d+)\/?$/)?.[1]===MY_ID;
}

function toggleUser(key,id,name){
    const settings=getSettings();
    let list=users(settings[key]);

    if(list.some(u=>u.id===id)){
        list=list.filter(u=>u.id!==id);
    }else{
        if(key==='blocked'){
            const confirmed=prompt('Block this user? Confirm their username:',name);
            if(!confirmed||!confirmed.trim())return;
            name=confirmed.trim().replace(/[\r\n]/g,' ');
            settings.block=true;
        }else{
            settings.favourites=true;
        }
        list.push({id,name});
    }

    settings[key]=list.map(u=>u.id+', '+u.name).join('\n');
    if(saveSettings(settings,theme))location.reload();
}

function addBlockedBadge(post,author){
    if($('.wpe-blocked-badge',post))return;
    const container=$('.wpe-quick-users',post)||author.parentElement;
    if(container)container.append(make('span','⊘ Blocked','wpe-blocked-badge'));
}

function updateBlockedPost(post){
    const revealed=revealedPosts.has(post);
    post.classList.toggle('wpe-collapsed',!revealed);

    const placeholder=$('.wpe-block-placeholder',post);
    if(!placeholder)return;

    const msg=$('.wpe-block-message',placeholder);
    const control=$('.wpe-reveal-button',placeholder);

    if(msg){
        const t=revealed?'Blocked comment temporarily visible.':'Comment hidden — blocked user.';
        if(msg.textContent!==t)msg.textContent=t;
    }

    if(control){
        const t=revealed?'◉ Hide this post':'👁 Show this post';
        if(control.textContent!==t)control.textContent=t;
        control.setAttribute('aria-expanded',String(revealed));
    }
}

function collapseBlockedPost(post){
    const text=$('.replytext',post);
    if(!text)return;

    if(!$('.wpe-block-placeholder',post)){
        const p=make('div',null,'wpe-block-placeholder');
        p.append(make('span','Comment hidden — blocked user.','wpe-block-message'));

        if(s.revealBlocked){
            const b=button('👁 Show this post',()=>{
                if(revealedPosts.has(post))revealedPosts.delete(post);
                else revealedPosts.add(post);

                updateBlockedPost(post);
                schedule();
            });
            b.className='wpe-reveal-button';
            b.setAttribute('aria-expanded','false');
            p.append(b);
        }
        text.after(p);
    }
    updateBlockedPost(post);
}

function addQuickButtons(post,author,id,name){
    if($('.wpe-quick-users',post))return;

    const wrap=make('span',null,'wpe-quick-users');
    const b=button(blockedIds.has(id)?'✓ Unblock':'⊘ Block',
        ()=>toggleUser('blocked',id,name));

    b.style.color='#dc5555';
    b.style.border='1px solid #dc5555';
    wrap.append(b);

    if(s.quickButtons){
        const f=button(favIds.has(id)?'★ Unfavourite':'☆ Favourite',
            ()=>toggleUser('fav',id,name));

        const favouriteColour=favIds.has(id)?s.goldColour:'#64748b';
        f.style.color=favouriteColour;
        f.style.border='1px solid '+favouriteColour;
        wrap.append(f);
    }

    author.after(wrap);
}

function processUsers(){
    for(const post of $$('.reply')){
        const author=getAuthor(post);
        if(!author)continue;

        const id=author.pathname.match(/\/user\/(\d+)\/?$/)[1];
        const name=author.textContent.replace(/⭐/g,'').trim().split('\n')[0].trim();

        if(id===MY_ID){
            if(s.ownHighlight)post.classList.add('wpe-own');
            continue;
        }

        const blocked=s.block&&blockedIds.has(id);

        if(blocked&&s.blockMode==='hide'){
            post.classList.add('wpe-block-hidden');
            continue;
        }

        if(!blocked&&s.favourites&&favIds.has(id)){
            post.classList.add('wpe-favourite');
            if(!author.dataset.wpeStar){
                if(s.favouriteStar)author.prepend('⭐ ');
                author.dataset.wpeStar='1';
            }
        }

        if(s.quickButtons||blocked)addQuickButtons(post,author,id,name);

        if(blocked){
            addBlockedBadge(post,author);
            if(s.blockMode==='collapse')collapseBlockedPost(post);
        }
    }
}

// ==========================================
// BLOCKED USER QUOTES
// ==========================================

function hideQuotes(){
    for(const ref of $$('.replytext p.reference')){
        if(isOwnPost(ref.closest('.reply')))continue;

        const name=ref.textContent.trim()
            .replace(/\s+writes\s*(?:\.{3}|…)$/i,'')
            .trim().toLowerCase();

        if(!blockedNames.has(name))continue;

        let next=ref.nextElementSibling;

        while(next){
            if(next.matches('p.reference')||$('p.reference',next))break;

            if(next.matches('.wcrep1')){
                hide(ref);
                hide(next);
            }else{
                const quotes=$$('.wcrep1',next);

                if(quotes.length){
                    hide(ref);
                    quotes.forEach(hide);

                    const copy=next.cloneNode(true);
                    $$('.wcrep1',copy).forEach(e=>e.remove());

                    if(!copy.textContent.trim())hide(next);
                    else break;
                }else if(next.textContent.trim())break;
            }
            next=next.nextElementSibling;
        }
    }
}

// ==========================================
// QUOTED YOU HIGHLIGHTING
// ==========================================

function addQuotedYouBadge(post){
    if(!s.quoteBadge||$('.wpe-quoted-you-badge',post))return;

    const container=$('.replyuser .wpe-quick-users',post)
        ||$('.replyuser-inner',post)||$('.replyuser',post);

    if(container)container.append(make('span','↩ Quoted you','wpe-quoted-you-badge'));
}

function markOwnQuote(ref){
    const post=ref.closest('.reply');
    if(!post||!post.getClientRects().length||!ref.getClientRects().length)return;

    addQuotedYouBadge(post);
    if(!s.quoteOutline)return;

    let next=ref.nextElementSibling;

    while(next){
        if(next.matches('p.reference')||$('p.reference',next))break;

        if(next.matches('.wcrep1')){
            next.classList.add('wpe-quoted-you-box');
        }else{
            const quotes=$$('.wcrep1',next);
            if(quotes.length){
                quotes.forEach(q=>q.classList.add('wpe-quoted-you-box'));
                const copy=next.cloneNode(true);
                $$('.wcrep1',copy).forEach(q=>q.remove());
                if(copy.textContent.trim())break;
            }else if(next.textContent.trim())break;
        }
        next=next.nextElementSibling;
    }
}

function highlightOwnQuotes(){
    if(!s.ownQuotes||(!s.quoteBadge&&!s.quoteOutline))return;

    for(const ref of $$('.replytext p.reference')){
        const name=ref.textContent.trim().toLowerCase()
            .split(/\s+writes\s*(?:\.{3}|…)/i)[0].trim();

        if(name===MY_NAME)markOwnQuote(ref);
    }
}

// ==========================================
// MODERN EMOJIS
// ==========================================

const emojis={
    ':)':'🙂',':-)':'🙂',':(':'🙁',':-(':'🙁',
    ':d':'😃',':-d':'😃',';)':'😉',';-)':'😉',
    ':p':'😛',':-p':'😛','xd':'😂',':/':'😕',
    ':o':'😮',':-o':'😮','^_^':'😊',':|':'😐',
    ":'(":'😢','<3':'❤️'
};

const emojiPattern=/(^|[\s(\[{"“])(:-?\)|:-?\(|:-?d|;-?\)|:-?p|xd|:\/|:-?o|\^_\^|:\||:'\(|<3)(?=$|[\s.,!?;)\]}"”])/gi;

function convertEmojis(){
    for(const post of $$('.replytext')){
        if(!post.getClientRects().length)continue;

        const walker=document.createTreeWalker(post,NodeFilter.SHOW_TEXT);
        let node;

        while((node=walker.nextNode())){
            if(node.parentElement?.closest('a,code,pre,textarea,script,style,.reference,.wpe-media,[contenteditable]'))continue;

            const updated=node.nodeValue.replace(
                emojiPattern,(all,prefix,face)=>prefix+(emojis[face.toLowerCase()]||face)
            );

            if(updated!==node.nodeValue)node.nodeValue=updated;
        }
    }
}

// ==========================================
// UNCENSORED WHIRLPOOL
// ==========================================

const profanityWords={
    flap:'fuck',
    flaps:'fucks',
    flapping:'fucking',
    flapped:'fucked',
    flapper:'fucker',
    flappers:'fuckers',
    flappery:'fuckery',
    legend:'cunt',
    legends:'cunts'
};

const profanityPattern=/\b(?:flapping|flapped|flappery|flappers|flapper|flaps|flap|legends|legend)\b/gi;

const uncensoredNodes=new WeakMap();
let uncensoredCount=0;

function smartProfanity(word,before,after){
    before=before.toLowerCase();
    after=after.toLowerCase();

    const literal=/\b(?:wing|wings|bird|birds|door|doors|hinge|hinges|mud|mudguard|aircraft|plane|airplane|flapjack|envelope|tent|fabric|flag|flags|network|interface|route|link|routing|packet|valve|surgery|skin|cat|dog|pocket|cover)\b/;

    const nearby=literal.test(before.slice(-45))||literal.test(after.slice(0,45));

    switch(word){
        case 'flap':
            if(/\b(?:what|who|why|how|where|when)\s+the\s*$/.test(before)||
                /\b(?:give a|couldn't give a|could not give a)\s*$/.test(before)||
                /^['’]s sake\b/.test(after)||
                /^\s+(?:off|me|you|it|all|this|that|up|around)\b/.test(after))return true;

            return !nearby&&(
                /\b(?:don't|do not|can't|cannot|just|go|to|the hell|holy|oh)\s*$/.test(before)||
                /^\s*!/.test(after));

        case 'flapping':
            if(/^\s+(?:wings?|arms?|hands?|ears?|in the (?:wind|breeze)|about|around)\b/.test(after)||nearby)return false;
            return /^\s+\S/.test(after)||/\b(?:so|absolutely|really|stop)\s*$/.test(before);

        case 'flapped':
            return !nearby&&(
                /^\s+(?:up|off|it|over)\b/.test(after)||
                /\b(?:we're|you're|they're|i'm|it's|absolutely|completely|totally|get|got|is|are|was|were)\s*$/.test(before));

        case 'flaps':
            return !nearby&&/^\s+(?:up|off|it|with)\b/.test(after);

        case 'flapper':
        case 'flappers':
            return !nearby&&/\b(?:mother|little|stupid|dumb|silly|annoying|ugly|lazy|nasty|useless|that|those)\s*$/.test(before);

        case 'flappery':
            return true;

        case 'legend':
        case 'legends':
            return /\b(?:stupid|dumb|flapping|fucking|useless|nasty|arrogant|miserable|selfish|evil|vile)\s*$/.test(before);

        default:return false;
    }
}

function uncensorText(value,mode){
    let count=0;

    const text=value.replace(profanityPattern,(match,offset,original)=>{
        const word=match.toLowerCase();

        if(mode==='off'||(mode==='smart'&&!smartProfanity(
            word,
            original.slice(Math.max(0,offset-80),offset),
            original.slice(offset+match.length,offset+match.length+80)
        )))return match;

        const replacement=profanityWords[word];
        count++;

        if(match===match.toUpperCase())return replacement.toUpperCase();
        if(/^[A-Z]/.test(match))return replacement[0].toUpperCase()+replacement.slice(1);
        return replacement;
    });

    return {text,count};
}

function processUncensored(){
    if(s.uncensoredMode!=='off'){
        for(const post of $$('.replytext')){
            const walker=document.createTreeWalker(post,NodeFilter.SHOW_TEXT);
            let node;

            while((node=walker.nextNode())){
                if(uncensoredNodes.get(node)===node.nodeValue)continue;

                const p=node.parentElement;
                if(!p||p.closest('a,code,pre,script,style,textarea,input,button,select,.reference,.wpe-media,[contenteditable]'))continue;
                if(!p.getClientRects().length)continue;

                const result=uncensorText(node.nodeValue,s.uncensoredMode);

                if(result.count){
                    node.nodeValue=result.text;
                    uncensoredCount+=result.count;
                }

                uncensoredNodes.set(node,node.nodeValue);
            }
        }
    }

    const status=$('#wpe-uncensored-status');
    const text='Active mode: '+s.uncensoredMode+' — '+uncensoredCount+' word(s) replaced since page load.';

    if(status&&status.textContent!==text)status.textContent=text;
}

// ==========================================
// INLINE MEDIA
// ==========================================

function getURL(link){
    try{
        let url=new URL(link.href);

        if(url.hostname===location.hostname&&/^\/go\/?$/.test(url.pathname)){
            let target=url.search.slice(1);

            for(let i=0;i<3;i++){
                if(/^https?:\/\//i.test(target))break;
                target=decodeURIComponent(target);
            }

            url=new URL(target);
        }

        return /^https?:$/.test(url.protocol)?url:null;
    }catch{return null;}
}

function videoID(url){
    let id='';

    if(url.hostname==='youtu.be'){
        id=url.pathname.split('/')[1];
    }else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)){
        id=url.searchParams.get('v')||url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
    }

    return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;
}

function timestamp(url){
    const v=url.searchParams.get('t')||url.searchParams.get('start')
        ||new URLSearchParams(url.hash.slice(1)).get('t')||'0';

    if(/^\d+$/.test(v))return Number(v);
    const m=v.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);

    return m?Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0):0;
}

function imgurInfo(url){
    if(!['imgur.com','www.imgur.com'].includes(url.hostname))return null;

    const parts=url.pathname.split('/').filter(Boolean);
    let id,album=false;

    if(['a','gallery'].includes(parts[0])){
        if(!parts[1])return null;
        id=parts[1].split('-').pop();
        album=true;
    }else if(parts.length===1){
        id=parts[0];
    }

    return id&&/^[a-zA-Z0-9]{5,12}$/.test(id)?{id,album}:null;
}

function loadVideo(wrap,id,start){
    const frame=make('iframe');
    frame.src='https://www.youtube-nocookie.com/embed/'+id+'?start='+start;
    frame.title='YouTube video player';
    frame.allow='encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.style.aspectRatio='16/9';
    wrap.replaceChildren(frame);
}

function loadImage(wrap,url){
    const image=make('img');
    image.alt='Linked image';
    image.loading='lazy';
    image.decoding='async';
    image.referrerPolicy='no-referrer';
    image.onerror=()=>wrap.textContent='Image unavailable. Use the original link.';
    image.src=url.href;
    wrap.replaceChildren(image);
}

function loadImgur(wrap,info){
    const frame=make('iframe');
    frame.title='Imgur preview';
    frame.style.height='500px';
    frame.style.background='#181818';
    frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    frame.src='https://imgur.com/'+(info.album?'a/':'')+info.id+'/embed?pub=true';
    wrap.replaceChildren(frame);

    window.addEventListener('message',e=>{
        if(e.origin!=='https://imgur.com'||e.source!==frame.contentWindow)return;

        try{
            const data=typeof e.data==='string'?JSON.parse(e.data):e.data;
            if(data?.message==='resize_imgur'){
                const h=Number(data.height);
                if(Number.isFinite(h))frame.style.height=Math.max(200,Math.min(1200,h))+'px';
            }
        }catch{}
    });
}

function processMedia(){
    for(const link of $$('.replytext a[href]')){
        if(link.dataset.wpeMedia||!link.getClientRects().length||link.closest('.wpe-media'))continue;

        const url=getURL(link);
        if(!url)continue;

        const id=s.youtube?videoID(url):null;
        const image=s.images&&url.protocol==='https:'&&/\.(jpg|jpeg|png|gif|webp|avif|bmp)$/i.test(url.pathname);
        const imgur=s.imgur?imgurInfo(url):null;

        if(!id&&!image&&!imgur)continue;

        link.dataset.wpeMedia='1';

        const wrap=make('span',null,'wpe-media');

        function load(){
            if(id)loadVideo(wrap,id,timestamp(url));
            else if(image)loadImage(wrap,url);
            else if(imgur)loadImgur(wrap,imgur);
        }

        const label=id?'▶ Load YouTube video':image?'🖼 Load image':
            imgur.album?'🖼 Load Imgur album':'🖼 Load Imgur image';

        wrap.append(button(label,load));
        link.after(wrap);

        if(image&&s.autoImages)load();
    }
}

// ==========================================
// QUOTE NAVIGATION FIX
// ==========================================

let scrollTimers=[];
let scrollCancelled=false;
const navEntry=performance.getEntriesByType('navigation')[0];
let refreshNavigation=navEntry?navEntry.type==='reload':performance.navigation?.type===1;

function getReplyId(){
    const hash=location.hash.match(/^#r(\d+)$/);
    if(hash)return hash[1];

    const id=new URLSearchParams(location.search).get('r');
    return /^\d+$/.test(id||'')?id:null;
}

function cancelScroll(){
    scrollCancelled=true;
    scrollTimers.forEach(clearTimeout);
    scrollTimers=[];
}

function scrollToReply(){
    if(scrollCancelled)return;

    const id=getReplyId();
    if(!id)return;

    const anchor=document.getElementById('r'+id)||$('[name="r'+id+'"]');
    if(!anchor)return;

    const post=anchor.closest('.reply')||anchor;
    if(!post.getClientRects().length)return;

    post.scrollIntoView({behavior:'instant',block:'start',inline:'nearest'});
}

function scheduleScroll(){
    scrollTimers.forEach(clearTimeout);
    scrollTimers=[];

    if((refreshNavigation&&reading.refreshPosition)||scrollCancelled||!getReplyId())return;

    for(const delay of [0,250,500,1000,1800,3000,4000]){
        scrollTimers.push(setTimeout(scrollToReply,delay));
    }
}

if(s.quoteFix){
    for(const e of ['touchstart','pointerdown','wheel','keydown']){
        window.addEventListener(e,cancelScroll,{passive:true});
    }

    window.addEventListener('load',scheduleScroll);
    document.addEventListener('DOMContentLoaded',scheduleScroll);

    window.addEventListener('hashchange',()=>{
        refreshNavigation=false;
        scrollCancelled=false;
        scheduleScroll();
    });

    scheduleScroll();
}

// ==========================================
// MODERN VECTOR ICONS
// ==========================================

const icons={
    home:'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
    history:'M3 12a9 9 0 1 1 3 6.7 M3 4v8h8 M12 7v5l3 2',
    mail:'M3 5h18v14H3z M3 6l9 7 9-7',
    eye:'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
    settings:'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6',
    save:'M6 3h12v18l-6-4-6 4z',
    share:'M12 15V3 M7 8l5-5 5 5 M5 12v9h14v-9',
    back:'m15 5-7 7 7 7'
};

function icon(name){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');

    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[name]);
    svg.append(path);

    return svg;
}

function modernButton(name,label,fn){
    const b=button('',fn);
    b.className='wpm-btn';
    b.append(icon(name),make('span',label));
    return b;
}

// ==========================================
// MODERN INTERFACE STYLES
// ==========================================

const modernStyle=addStyle('wpm-style');

modernStyle.textContent=`

.wpm-btn{
display:inline-flex;
align-items:center;
justify-content:center;
gap:6px;
min-height:36px;
padding:5px 9px;
border:0;
border-radius:8px;
background:transparent!important;
color:var(--wpm-accent)!important;
text-decoration:none!important;
font:600 12px/1.2 system-ui,sans-serif;
cursor:pointer;
box-sizing:border-box;
}

.wpm-btn svg{
width:20px;
height:20px;
fill:none;
stroke:currentColor;
stroke-width:1.65;
stroke-linecap:round;
stroke-linejoin:round;
flex:none;
}

.wpm-btn:active{opacity:.65}
.wpm-btn:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.wpm-btn[aria-pressed=true] svg{fill:currentColor}

html.wpm-cards body .reply:not(.wpe-block-hidden){
border-radius:18px!important;
margin-bottom:8px!important;
}

.wpm-avatar{display:none!important}

html.wpm-avatars .wpm-avatar{
display:inline-flex!important;
align-items:center;
justify-content:center;
vertical-align:middle;
width:32px;
height:32px;
margin:2px 7px 2px 0;
border-radius:50%;
background:hsl(var(--h) 30% 35%);
color:#fff!important;
font:600 14px system-ui,sans-serif;
user-select:none;
}

.wpm-toolbar{display:none!important}

html.wpm-tools .wpm-toolbar{
display:flex!important;
justify-content:flex-end;
align-items:center;
flex-wrap:wrap;
gap:5px;
padding:3px 9px;
clear:both;
background:transparent!important;
border-top:1px solid #80808030;
}

.wpm-toolbar .wpm-btn{
color:var(--wpm-local-accent,var(--wpm-accent))!important;
}

html body .reply.wpe-collapsed .wpm-toolbar,
html body .reply.wpe-block-hidden .wpm-toolbar{
display:none!important;
}

#wpm-head{display:none!important}

html.wpm-header #wpm-head{
display:flex!important;
align-items:center;
gap:6px;
padding:9px;
margin:8px 0 12px;
border:1px solid var(--wpm-border);
border-radius:12px;
background:var(--wpm-surface)!important;
color:var(--wpm-text)!important;
}

.wpm-title{
flex:1;
min-width:0;
overflow-wrap:anywhere;
font:600 16px/1.3 system-ui,sans-serif;
}

html.wpq-no-back #wpm-head>button:first-child{
display:none!important;
}

#wpm-nav{display:none!important}

html.wpm-nav body #wpm-nav{
display:grid!important;
grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) minmax(0,1fr) minmax(0,.8fr);
position:fixed!important;
top:auto!important;
bottom:0!important;
left:0!important;
right:0!important;
width:100%!important;
height:${NAV_HEIGHT}px!important;
min-height:${NAV_HEIGHT}px!important;
max-height:${NAV_HEIGHT}px!important;
margin:0!important;
padding:0!important;
box-sizing:border-box!important;
align-items:center!important;
justify-items:stretch!important;
gap:0!important;
overflow:hidden!important;
z-index:2147482998;
background:var(--wpm-surface)!important;
border:0!important;
border-top:1px solid var(--wpm-border)!important;
border-radius:0!important;
box-shadow:0 -2px 8px #0000000a;
line-height:1!important;
}

#wpm-nav .wpm-btn{
display:flex!important;
flex-direction:row!important;
align-items:center!important;
justify-content:center!important;
gap:4px!important;
width:100%!important;
height:${NAV_HEIGHT-1}px!important;
min-height:0!important;
max-height:${NAV_HEIGHT-1}px!important;
min-width:0!important;
margin:0!important;
padding:0 3px!important;
border:0!important;
border-radius:0!important;
background:transparent!important;
color:var(--wpm-accent)!important;
font:600 clamp(10px,2.8vw,12px)/1 system-ui,sans-serif!important;
white-space:nowrap!important;
box-sizing:border-box!important;
}

#wpm-nav .wpm-btn svg{
display:block!important;
width:16px!important;
height:16px!important;
margin:0!important;
padding:0!important;
flex-shrink:0!important;
}

#wpm-nav .wpm-btn span{
display:inline!important;
margin:0!important;
padding:0!important;
font:inherit!important;
line-height:1!important;
white-space:nowrap!important;
}

html.wpm-nav body{padding-bottom:${NAV_HEIGHT+4}px!important}
html.wpm-nav #wpe-controls{bottom:${NAV_HEIGHT+6}px!important}

html.wpm-nav.wpm-connected #wpe-controls button:last-child{
display:none!important;
}

html.wpm-nav.wpm-typing body #wpm-nav,
html.wpm-nav.wpq-selecting body #wpm-nav,
html.wpm-typing #wpe-controls,
html.wpq-selecting #wpe-controls{
display:none!important;
}

#wpm-settings{
margin:12px 0;
padding:10px;
border:1px solid #80808055;
border-radius:10px;
}

#wpm-saved{
box-sizing:border-box;
width:min(92vw,460px);
max-height:80vh;
overflow:auto;
border:1px solid var(--wpm-border);
border-radius:14px;
padding:15px;
background:var(--wpm-surface);
color:var(--wpm-text);
font:14px/1.4 system-ui,sans-serif;
}

#wpm-saved::backdrop{background:#0009}

#wpm-saved a{
color:var(--wpm-accent)!important;
overflow-wrap:anywhere;
}

.wpm-saved-row{
display:flex;
gap:8px;
align-items:center;
padding:10px 0;
border-bottom:1px solid var(--wpm-border);
}

.wpm-saved-row a{flex:1}

.wpq-near{
position:fixed!important;
top:var(--wpq-y,50vh)!important;
left:var(--wpq-x,10px)!important;
right:auto!important;
bottom:auto!important;
margin:0!important;
transform:none!important;
z-index:2147483646!important;
width:max-content!important;
max-width:90vw!important;
min-height:40px!important;
box-sizing:border-box!important;
padding:9px 14px!important;
border:1px solid #ffffff40!important;
border-radius:12px!important;
background:#292d33!important;
color:#ffffff!important;
box-shadow:0 4px 16px #0005!important;
font:600 14px system-ui,sans-serif!important;
text-decoration:none!important;
white-space:nowrap!important;
user-select:none!important;
}

.wpq-near *{color:inherit!important}
`;

// ==========================================
// SAVED POST LIBRARY
// ==========================================

function validPostLink(value){
    try{
        const u=new URL(value);
        return u.protocol==='https:'&&['forums.whirlpool.net.au','whrl.pl'].includes(u.hostname);
    }catch{return false;}
}

function updateSave(b){
    const on=saved.some(x=>x.url===b.dataset.url);
    b.setAttribute('aria-pressed',String(on));

    const t=on?'Saved':'Save';
    if($('span',b).textContent!==t)$('span',b).textContent=t;
}

function updateAllSaves(){
    $$('.wpm-save').forEach(updateSave);
}

function showSaved(){
    saved=read(SAVED,[]);
    if(!Array.isArray(saved))saved=[];

    let d=$('#wpm-saved');

    if(!d){
        d=make('dialog');
        d.id='wpm-saved';
        document.body.append(d);
    }

    d.replaceChildren(
        make('h2','Saved posts'),
        modernButton('back','Close',()=>d.close())
    );

    if(!saved.length)d.append(make('p','No saved posts yet. Tap Save underneath a comment.'));

    for(const item of saved){
        if(!item||!validPostLink(item.url))continue;

        const row=make('div',null,'wpm-saved-row');
        const a=make('a',item.title+' — '+item.author);
        a.href=item.url;

        row.append(a,modernButton('save','Remove',()=>{
            saved=saved.filter(x=>x.url!==item.url);
            write(SAVED,saved);
            updateAllSaves();
            showSaved();
        }));

        d.append(row);
    }

    if(!d.open)d.showModal();
}

function postURL(post){
    const short=$$('a[href]',post).find(a=>{
        try{
            return new URL(a.href).hostname==='whrl.pl'&&
                (!a.closest('.replytext')||a.closest('.replytools,.shortcode'));
        }catch{return false;}
    });

    if(short)return short.href.replace(/^http:/,'https:');

    const id=post.id.match(/^rr?(\d+)$/)?.[1];

    if(id&&/^\/thread\//.test(location.pathname)){
        const u=new URL(location.pathname,location.origin);
        u.searchParams.set('r',id);
        u.hash='r'+id;
        return u.href;
    }

    for(let a=post.previousElementSibling,i=0;a&&i<3;a=a.previousElementSibling,i++){
        if(a.matches('.reply'))break;
        const id=a.getAttribute('name')||a.id;

        if(/^r\d+$/.test(id||'')){
            const u=new URL(location.href);
            u.hash=id;
            return u.href;
        }
    }

    return null;
}

function threadTitle(){
    return document.title.replace(/\s*[-–|]\s*Whirlpool Forums\s*$/i,'').trim()||'Discussion';
}

async function sharePost(url){
    try{
        if(navigator.share){
            await navigator.share({url});
            return;
        }

        if(navigator.clipboard){
            await navigator.clipboard.writeText(url);
            alert('Post link copied.');
            return;
        }
    }catch(e){
        if(e.name==='AbortError')return;
    }

    prompt('Copy this post link:',url);
}

// ==========================================
// AVATARS AND POST ACTIONS
// ==========================================

function enhancePost(post){
    const author=getAuthor(post);
    const text=$('.replytext',post);

    if(!author||!text)return;

    const name=author.textContent.replace(/⭐/g,'').trim().split('\n')[0].trim();

    if(!$('.wpm-avatar',post)){
        const av=make('span',
            Array.from(name.replace(/^[^\p{L}\p{N}]+/u,'')).slice(0,1).join('').toUpperCase()||'?',
            'wpm-avatar');

        av.setAttribute('aria-hidden','true');

        let hash=0;
        for(const c of author.pathname)hash=(hash*31+c.charCodeAt(0))>>>0;

        av.style.setProperty('--h',hash%360);
        author.before(av);
    }

    let bar=$('.wpm-toolbar',post);

    if(!bar){
        const url=postURL(post);
        if(!url)return;

        bar=make('span',null,'wpm-toolbar');

        const b=modernButton('save','Save',()=>{
            saved=read(SAVED,[]);
            if(!Array.isArray(saved))saved=[];

            if(saved.some(x=>x.url===url)){
                saved=saved.filter(x=>x.url!==url);
            }else{
                saved.unshift({url,title:threadTitle(),author:name});
            }

            if(!write(SAVED,saved)){
                alert('Unable to save this post.');
                return;
            }

            updateAllSaves();
        });

        b.classList.add('wpm-save');
        b.dataset.url=url;
        updateSave(b);

        bar.append(b,modernButton('share','Share',()=>sharePost(url)));
        post.append(bar);
    }

    compactPostActions(post,bar);
    setVar(bar,'local-accent',readable(getComputedStyle(author).color,background(bar)));
}

// ==========================================
// COMPACT NAVIGATION
// ==========================================

function openWP(){
    const panel=$('#wpe-panel');if(panel)panel.hidden=!panel.hidden;
}

function destination(pattern,fallback){
    const a=$$('a[href]').find(a=>
        !a.closest('.reply,#wpm-saved,#wpe-panel')&&
        pattern.test(a.textContent.trim())&&
        a.origin===location.origin
    );

    return a?a.href:fallback;
}

function navigation(){
    if($('#wpm-nav'))return;

    const n=make('div');
    n.id='wpm-nav';
    n.setAttribute('role','navigation');
    n.setAttribute('aria-label','mWP navigation');

    n.append(
        modernButton('home','Home',dashboardHome),
        modernButton('history','Recent Activity',()=>location.assign('/user/'+MY_ID)),
        modernButton('mail','Whims',()=>location.assign(destination(/^(?:whims|private messages)$/i,'/forum/1'))),
        modernButton('settings','mWP',openWP)
    );
    n.lastElementChild.classList.add('wpu-launch');

    document.body.append(n);
    wpUpdateDot();
}

function backState(){
    ROOT.classList.toggle('wpq-no-back',history.length<=1);
}

function header(){
    if(!/^\/thread\//.test(location.pathname)||$('#wpm-head'))return;

    const replies=$('#replies')||$('#replylist');
    if(!replies)return;

    const h=make('div');
    h.id='wpm-head';

    h.append(
        modernButton('back','Back',()=>{if(history.length>1)history.back();}),
        make('div',threadTitle(),'wpm-title'),
        modernButton('save','Saved',showSaved)
    );

    replies.before(h);
    backState();
}

function applyModern(){
    for(const k of Object.keys(modernDefaults)){
        ROOT.classList.toggle('wpm-'+k,!!modern[k]);
    }

    ROOT.classList.toggle('wpm-connected',!!$('#wpe-controls button:last-child'));
    updateColours();
}

function typing(){
    ROOT.classList.toggle('wpm-typing',
        !!document.activeElement?.matches(
            'textarea,[contenteditable=true],input[type=text],input[type=search],input[type=password],input:not([type])'
        )
    );
}

// ==========================================
// FLOATING QUOTE BUTTON
// ==========================================

let activeQuote=null;
let quoteTimer=0;
let quoteRetries=0;
let holdUntil=0;

const quoteLabel=/^quote\s+(?:this\s+)?(?:selection|section)$/i;

function isVisible(e){
    const r=e.getBoundingClientRect();
    const c=getComputedStyle(e);

    return r.width>0&&r.height>0&&
        c.visibility!=='hidden'&&
        c.visibility!=='collapse'&&
        c.opacity!=='0';
}

function findQuote(){
    const candidates=[
        ...$$('button,input[type=button],input[type=submit],a,[role=button],[onclick]'),
        ...$$('div[id*="quot" i],span[id*="quot" i],div[class*="quot" i],span[class*="quot" i]')
    ];

    for(const e of candidates){
        if(e.closest('#wpe-panel,#wpe-controls,#wpm-nav,#wpm-head,.wpm-toolbar'))continue;

        if(e.closest('.replytext')&&e.matches('a[href]')&&
            !e.matches('[onclick],[role=button]')&&
            !e.closest('[id*="quot" i],.wpq-near'))continue;

        if([e.value,e.textContent,e.title,e.getAttribute('aria-label')]
            .some(v=>quoteLabel.test(String(v||'').trim()))&&isVisible(e))return e;
    }

    return null;
}

function clearQuotePosition(){
    if(!activeQuote)return;

    activeQuote.classList.remove('wpq-near');
    activeQuote.style.removeProperty('--wpq-x');
    activeQuote.style.removeProperty('--wpq-y');
    activeQuote=null;
}

function selectionRect(){
    const sel=getSelection();

    if(!sel||sel.isCollapsed||!sel.rangeCount||!sel.toString().trim())return null;

    const range=sel.getRangeAt(0);
    const node=range.commonAncestorContainer;
    const p=node.nodeType===1?node:node.parentElement;

    if(!p||p.closest('textarea,input,[contenteditable],#wpe-panel,#wpm-saved'))return null;

    const r=range.getBoundingClientRect();
    return r.width||r.height?r:null;
}

function updateQuote(){
    if(Date.now()<holdUntil)return;

    const r=selectionRect();

    if(!r){
        clearQuotePosition();
        ROOT.classList.remove('wpq-selecting');
        return;
    }

    ROOT.classList.add('wpq-selecting');

    if(!modern.floatingQuote){
        clearQuotePosition();
        return;
    }

    const q=findQuote();

    if(!q){
        clearQuotePosition();
        return;
    }

    if(activeQuote!==q){
        clearQuotePosition();
        activeQuote=q;
    }

    q.classList.add('wpq-near');

    const v=window.visualViewport;
    const left=v?.offsetLeft||0;
    const top=v?.offsetTop||0;
    const right=left+(v?.width||innerWidth);
    const bottom=top+(v?.height||innerHeight);

    const w=q.offsetWidth||170;
    const h=q.offsetHeight||44;

    let x=(r.left+r.right-w)/2+QUOTE_RIGHT;
    let y=r.bottom+QUOTE_GAP;

    if(y+h>bottom-8){
        const above=r.top-h-QUOTE_GAP;

        y=above>=top+8?above:
            bottom-r.bottom>=r.top-top?bottom-h-8:top+8;
    }

    x=Math.max(left+8,Math.min(x,right-w-8));
    y=Math.max(top+8,Math.min(y,bottom-h-8));

    q.style.setProperty('--wpq-x',Math.round(x)+'px');
    q.style.setProperty('--wpq-y',Math.round(y)+'px');
}

function quoteTick(){
    updateQuote();

    if(--quoteRetries>0)quoteTimer=setTimeout(quoteTick,120);
    else quoteTimer=0;
}

function scheduleQuote(){
    const selected=selectionRect();

    if(!selected&&!activeQuote&&!ROOT.classList.contains('wpq-selecting'))return;

    clearTimeout(quoteTimer);

    if(selected)ROOT.classList.add('wpq-selecting');

    quoteRetries=8;
    quoteTimer=setTimeout(quoteTick,70);
}

function quoteEvents(){
    document.addEventListener('selectionchange',scheduleQuote);
    document.addEventListener('touchend',scheduleQuote,{passive:true});
    document.addEventListener('mouseup',scheduleQuote);

    window.addEventListener('scroll',()=>{
        if(activeQuote||ROOT.classList.contains('wpq-selecting'))scheduleQuote();
    },{passive:true});

    window.visualViewport?.addEventListener('resize',()=>{
        if(activeQuote)scheduleQuote();
    });

    window.visualViewport?.addEventListener('scroll',()=>{
        if(activeQuote)scheduleQuote();
    });

    document.addEventListener('pointerdown',e=>{
        if(activeQuote?.contains(e.target))holdUntil=Date.now()+700;
    },true);

    document.addEventListener('mousedown',e=>{
        if(activeQuote?.contains(e.target)&&selectionRect())e.preventDefault();
    },true);

    scheduleQuote();
}

// ==========================================
// READING AND LAYOUT STYLES
// ==========================================

const readingStyle=addStyle('wpr-style');

readingStyle.textContent=`

html.wpr-listings tr.wpr-threadrow>:is(td,th){
padding-top:9px!important;
padding-bottom:9px!important;
border-bottom:1px solid rgba(128,128,128,.25)!important;
}

html.wpr-listings tr.wpr-threadrow>:first-child{
border-radius:9px 0 0 9px;
}

html.wpr-listings tr.wpr-threadrow>:last-child{
border-radius:0 9px 9px 0;
}

html.wpr-listings li.wpr-threadrow{
padding-block:8px!important;
border-bottom:1px solid rgba(128,128,128,.25);
}

html.wpr-listings .wpr-threadtitle{
font-weight:650!important;
}

#wpr-resume{
display:flex;
align-items:center;
flex-wrap:wrap;
gap:8px;
margin:8px 0;
padding:9px;
border:1px solid #80808055;
border-radius:11px;
color:inherit;
background:transparent;
font:13px/1.4 system-ui,sans-serif;
}

#wpr-resume button{
font:600 13px system-ui,sans-serif;
padding:8px 10px;
color:inherit;
background:transparent;
border:1px solid #80808080;
border-radius:8px;
cursor:pointer;
}

#wpr-resume[hidden],#wpr-options[hidden]{
display:none!important;
}

#wpe-panel .wpr-category{
border:1px solid #80808055;
border-radius:10px;
padding:0 10px;
margin:9px 0;
}

#wpe-panel .wpr-category>summary{
padding:11px 0;
cursor:pointer;
font-weight:650;
line-height:1.4;
}

#wpe-panel .wpr-category>summary::marker{
color:inherit;
}

#wpe-panel .wpr-category>.wpr-content{
padding-bottom:8px;
}

#wpe-panel .wpr-content>h3{
display:none!important;
}
#wpe-panel .wpe-footer{
display:flex;
flex-wrap:wrap;
gap:8px;
align-items:center;
margin-top:10px;
}
#wpe-panel .wpe-footer>.wpr-category{
flex:1 1 150px;
min-width:0;
margin:0;
box-sizing:border-box;
}
#wpe-panel .wpe-footer>.wpr-category[open]{
flex:1 0 100%;
}
#wpe-panel .wpe-footer>.wpe-footer-close{
flex:0 0 auto;
margin:0;
}
#wpe-panel .wpe-primary-action>button{
width:100%!important;
box-sizing:border-box;
text-align:center;
}
`;

// ==========================================
// RESUME READING
// ==========================================

const thread=location.pathname.match(/^\/thread\/([^/]+)/)?.[1];

function pageURL(){
    const u=new URL(location.href);
    u.hash='';
    return u.href;
}

function safeThreadURL(value){
    try{
        const u=new URL(value,location.origin);
        return u.origin===location.origin&&
            u.pathname.match(/^\/thread\/([^/]+)/)?.[1]===thread
            ?u.href:null;
    }catch{return null;}
}

let previous=thread?read(HISTORY,{})[thread]:null;
let resumeBar;
let dismissed=false;
let readingDirty=false;
let readingArmed=false;
let restoring=false;
let readingTimer;

function visiblePosts(){
    return $$('.reply').filter(p=>
        !p.classList.contains('wpe-block-hidden')&&p.getClientRects().length
    );
}

function postId(post){
    const direct=post.id.match(/^rr?(\d+)$/)?.[1];
    if(direct)return direct;

    const inside=$('[id^="r"],[name^="r"]',post);

    const inner=(inside?.id||inside?.getAttribute('name')||'').match(/^r(\d+)$/)?.[1];
    if(inner)return inner;

    let e=post.previousElementSibling;

    for(let i=0;e&&i<3&&!e.matches('.reply');i++,e=e.previousElementSibling){
        const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);
        if(m)return m[1];
    }

    return null;
}

function recordReading(){
    if(!thread||!reading.resume||!readingArmed||restoring||!readingDirty||ROOT.classList.contains('wph-open'))return;

    readingDirty=false;

    const post=visiblePosts().find(p=>p.getBoundingClientRect().bottom>80);
    if(!post)return;

    const positions=read(HISTORY,{});

    positions[thread]={
        url:pageURL(),
        id:postId(post),
        offset:post.getBoundingClientRect().top,
        y:scrollY,
        time:Date.now()
    };

    write(HISTORY,Object.fromEntries(
        Object.entries(positions).sort((a,b)=>b[1].time-a[1].time).slice(0,120)
    ));
}

function suspendReading(){
    readingArmed=false;
    readingDirty=false;
    clearTimeout(readingTimer);
}

function restoreReading(pos){
    restoring=true;
    readingDirty=false;
    clearTimeout(readingTimer);

    if(resumeBar)resumeBar.hidden=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const post=pos.id?visiblePosts().find(p=>postId(p)===pos.id):null;

        const y=post?scrollY+post.getBoundingClientRect().top-pos.offset:pos.y;

        window.scrollTo({top:Math.max(0,Number(y)||0),behavior:'instant'});

        restoring=false;
        readingArmed=false;
        dismissed=true;

        if(resumeBar)resumeBar.hidden=true;
    }));
}

function resume(){
    if(!previous||!safeThreadURL(previous.url))return;

    const target=new URL(previous.url);
    target.hash='';

    if(target.href===pageURL()){
        restoreReading(previous);
        return;
    }

    if(write(PENDING,{thread,pos:previous},sessionStorage)){
        location.assign(target.href);
    }else{
        alert('Unable to save resume navigation in this browser.');
    }
}

function showResume(){
    if(!reading.showResumePanel||!thread||!previous||!safeThreadURL(previous.url)||resumeBar)return;

    const first=$('.reply');
    if(!first)return;

    resumeBar=make('div');
    resumeBar.id='wpr-resume';

    resumeBar.append(
        button('↩ Resume reading',resume),
        make('span','Last reading position: '+new Date(previous.time).toLocaleString()),
        button('Dismiss',()=>{
            dismissed=true;
            resumeBar.hidden=true;
        })
    );

    const anchor=$('#wpm-head');

    if(anchor)anchor.after(resumeBar);
    else first.before(resumeBar);

    resumeBar.hidden=!reading.resume;
}

// Reload restoration is tab-local, separate from Resume reading.
// Only restore on a real reload of the exact same URL.
const reloadPosition=thread&&refreshNavigation&&reading.refreshPosition
    ?read(REFRESH,null,sessionStorage):null;
let reloadPending=!!(reloadPosition&&reloadPosition.url===location.href&&
    Number.isFinite(reloadPosition.y)&&!/^#wp-swipe-/.test(location.hash)&&
    !new URLSearchParams(location.search).has('action'));
const nativeRestoration=history.scrollRestoration;
let reloadSaveTimer,reloadTimer,reloadFallback;
if(reloadPending){
    try{history.scrollRestoration='manual';}catch{}
}

function saveReloadPosition(){
    if(!thread||!reading.refreshPosition||reloadPending||restoring||
        ROOT.classList.contains('wph-open')||
        new URLSearchParams(location.search).has('action'))return;
    const post=visiblePosts().find(p=>p.getBoundingClientRect().bottom>16);
    const rect=post?.getBoundingClientRect();
    write(REFRESH,{
        url:location.href,y:scrollY,
        id:rect&&rect.top<innerHeight?postId(post):null,
        offset:rect?.top||0
    },sessionStorage);
}

function finishReload(){
    if(!reloadPending)return;
    reloadPending=false;
    clearTimeout(reloadTimer);
    clearTimeout(reloadFallback);
    window.removeEventListener('load',scheduleReload);
    try{history.scrollRestoration=nativeRestoration;}catch{}
}

function restoreReload(){
    if(!reloadPending)return;
    const post=reloadPosition.id?visiblePosts().find(p=>postId(p)===reloadPosition.id):null;
    const offset=Number.isFinite(reloadPosition.offset)?reloadPosition.offset:0;
    const y=post?scrollY+post.getBoundingClientRect().top-offset:reloadPosition.y;
    // Exactly one scroll, after the initial layout scan.
    window.scrollTo({top:Math.max(0,y),behavior:'instant'});
    finishReload();
    saveReloadPosition();
}

function scheduleReload(){
    if(!reloadPending)return;
    clearTimeout(reloadTimer);
    reloadTimer=setTimeout(()=>{
        requestAnimationFrame(()=>requestAnimationFrame(restoreReload));
    },180);
}

function reloadEvents(){
    if(!thread)return;
    if(reloadPending){
        if(document.readyState==='complete')scheduleReload();
        else window.addEventListener('load',scheduleReload,{once:true});
        reloadFallback=setTimeout(restoreReload,1500);
    }
    for(const type of ['touchstart','pointerdown','wheel','keydown','hashchange']){
        window.addEventListener(type,e=>{
            if(reloadPending&&e.isTrusted)finishReload();
        },{capture:true,passive:true});
    }
    window.addEventListener('scroll',()=>{
        if(reloadPending||!reading.refreshPosition)return;
        clearTimeout(reloadSaveTimer);
        reloadSaveTimer=setTimeout(saveReloadPosition,150);
    },{passive:true});
    window.addEventListener('pagehide',saveReloadPosition);
    document.addEventListener('visibilitychange',()=>{
        if(document.hidden)saveReloadPosition();
    });
}

function readingEvents(){
    if(!thread)return;

    const arm=()=>{
        if(!restoring)readingArmed=true;
    };

    for(const e of ['touchstart','wheel','pointerdown','keydown']){
        window.addEventListener(e,arm,{passive:true});
    }

    window.addEventListener('scroll',()=>{
        if(!readingArmed||restoring||!reading.resume||ROOT.classList.contains('wph-open'))return;

        readingDirty=true;
        clearTimeout(readingTimer);
        readingTimer=setTimeout(recordReading,450);
    },{passive:true});

    window.addEventListener('pagehide',recordReading);

    document.addEventListener('visibilitychange',()=>{
        if(document.hidden)recordReading();
    });

    const pending=read(PENDING,null,sessionStorage);

    if(pending?.thread===thread&&safeThreadURL(pending.pos?.url)&&
        new URL(pending.pos.url).href===pageURL()){

        try{sessionStorage.removeItem(PENDING);}catch{}

        if(reading.resume){
            finishReload();
            restoreReading(pending.pos);
        }
    }
}

// ==========================================
// MODERN THREAD LISTINGS
// ==========================================

function markListings(){
    if(!reading.listings||thread)return;

    for(const a of $$('a[href*="/thread/"]')){
        if(a.closest('.reply,#wpe-panel,#wpm-saved,#wpm-nav'))continue;
        if(a.origin!==location.origin||!/^\/thread\/[^/]+/.test(a.pathname))continue;

        const row=a.closest('tr,li');

        if(!row||row.classList.contains('wpr-threadrow'))continue;

        const title=a.textContent.trim();

        if(title.length<3||/^(?:first|last|goto|new|next|previous|\d+|[›»]+)$/i.test(title))continue;

        row.classList.add('wpr-threadrow');
        a.classList.add('wpr-threadtitle');
    }
}

function applyReading(){
    ROOT.classList.toggle('wpr-listings',!!reading.listings);

    if(resumeBar)resumeBar.hidden=!reading.showResumePanel||!reading.resume||!previous||dismissed;

    markListings();
    showResume();

    const box=$('#wpe-panel .wpe-box');
    if(box)categorise(box);
}

// ==========================================
// CATEGORISED SETTINGS
// ==========================================

const categoryNames={
    'Features':'General features',
    'Navigation':'Navigation',
    'Recent Activity':'Recent Activity',
    'Posting and interactions':'Posting and interactions',
    'Uncensored Whirlpool':'Profanity display',
    'Blocked user settings':'Blocked users',
    'Favourite posts':'Favourite users',
    'My own posts':'My posts',
    'My quoted posts':'Quoted You',
    'Media settings':'Media',
    'Appearance':'Appearance',
    'Backup & Restore':'Backup and restore'
};

function wrapSection(box,heading,nodes,label){
    const d=make('details',null,'wpr-category');
    const content=make('div',null,'wpr-content');

    d.append(make('summary',label),content);
    box.insertBefore(d,heading);
    content.append(...nodes);
}

function categorise(box){
    if(!reading.categories){
        for(const d of $$(':scope > .wpr-category',box)){
            d.replaceWith(...$('.wpr-content',d).childNodes);
        }
        return;
    }

    for(const h of [...box.children]){
        if(h.matches('#wpm-settings,#wph-settings')){
            wrapSection(box,h,[h],({'wpm-settings':'Modern interface','wph-settings':'Personal dashboard'})[h.id]);
        }else if(h.matches('h3')&&categoryNames[h.textContent.trim()]){
            const nodes=[h];
            let n=h.nextElementSibling;

            while(n&&!n.matches('h2,h3,.wpr-category,#wpm-settings,#wph-settings,.wpe-footer')){
                if(n.classList.contains('wpe-actions')&&h.textContent.trim()!=='Backup & Restore')break;
                if(n.matches('button')&&/close settings/i.test(n.textContent))break;

                nodes.push(n);
                n=n.nextElementSibling;
            }

            wrapSection(box,h,nodes,categoryNames[h.textContent.trim()]);
        }
    }
}

function extraToggle(parent,key,label,obj,storage,action){
    const row=make('label');
    const c=make('input');

    c.type='checkbox';
    c.checked=!!obj[key];

    c.addEventListener('change',()=>{
        obj[key]=c.checked;
        write(storage,obj);
        action(key);
    });

    row.append(c,make('span',label));
    parent.append(row);
}

function modernSettings(){
    const section=make('section');
    section.id='wpm-settings';
    section.append(make('h3','Modern interface'));

    const labels={
        cards:'Modern rounded post cards',
        avatars:'User initials / avatars',
        tools:'Save and Share buttons',
        nav:'Compact bottom navigation',
        floatingQuote:'Floating Quote button'
    };

    for(const [k,label] of Object.entries(labels)){
        extraToggle(section,k,label,modern,MODERN,key=>{
            applyModern();

            if(key==='floatingQuote'){
                clearQuotePosition();
                scheduleQuote();
            }

            schedule();
        });
    }

    section.append(
        make('small','Original colours, native quotes and post controls are preserved. Changes save instantly.'),
        modernButton('save','Open saved posts',showSaved)
    );

    return section;
}

function clearReadingHistory(){
    if(!confirm('Clear all mWP reading positions?'))return;
    suspendReading();
    if(!write(HISTORY,{})){alert('Unable to clear reading history.');return;}
    previous=null;
    if(resumeBar)resumeBar.hidden=true;
}

// ==========================================
// UNIVERSAL BACKUP AND RESTORE
// ==========================================

// Dashboard and compact thread actions — integrated with the main scheduler.
const PINS='wpDashboardPins_v1', DASH_ENABLED='wpDashboardEnabled_v1', BYPASS='wpDashboardOriginal_v1';
let dashboard=null;
let dashboardEnabled=read(DASH_ENABLED,true)!==false;
let pinState=read(PINS,[]);
Object.assign(icons,{book:'M12 5v16 M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z',pin:'M16 3l5 5-3 2-2 5-3 1-5-5 1-3 5-2z M10 14l-7 7',arrow:'m9 5 7 7-7 7',close:'M6 6l12 12 M18 6 6 18'});
function threadLink(value){
    try {const u=new URL(value,location.origin);const id=u.pathname.match(/^\/thread\/([a-z0-9-]+)\/?$/i)?.[1];return u.origin===location.origin&&id&&!u.searchParams.has('action')?{id,url:u.href}:null;}catch{return null;}
}
function validPins(v){return Array.isArray(v)&&v.every(p=>p&&typeof p.title==='string'&&typeof p.url==='string'&&threadLink(p.url)?.id===p.id);}
function pins(){return Array.isArray(pinState)?pinState.filter(p=>validPins([p])):[];}
function togglePin(item){
    pinState=read(PINS,[]);const old=pins();const next=old.some(p=>p.id===item.id)?old.filter(p=>p.id!==item.id):[...old,item];
    if(!write(PINS,next)){alert('Unable to save pins.');return;}
    pinState=next;refreshPins();if(dashboard&&!dashboard.hidden)renderDashboard();
}
function refreshPins(){
    const ids=new Set(pins().map(p=>p.id));
    for(const b of $$('[data-wph-pin]')){const on=ids.has(b.dataset.wphPin);b.setAttribute('aria-pressed',String(on));b.title=on?'Unpin discussion':'Pin discussion';b.setAttribute('aria-label',b.title);const t=$('span',b),label=on?'Unpin thread':'Pin thread';if(t&&t.textContent!==label)t.textContent=label;}
}
function pinButton(item,compact=false){const b=modernButton('pin',compact?'':'Pin thread',()=>togglePin(item));b.classList.add('wph-pin');b.dataset.wphPin=item.id;if(compact)$('span',b).remove();return b;}
function lastLink(scope,id){return $$('a[href]',scope).find(a=>threadLink(a.href)?.id===id&&/^\[?last(?: page)?\]?$/i.test(a.textContent.trim()));}
function addPinControls(){
    const current=threadLink(location.href);
    if(current&&$('.reply')&&!$('#wph-thread-pin')&&!$('.wpx-actions [data-wph-pin]')){
        const wrap=make('div',null,'wph-thread-pin');wrap.id='wph-thread-pin';wrap.append(pinButton({...current,url:lastLink(document,current.id)?.href||current.url,title:threadTitle()}));
        const h=$('#wpm-head');if(h)h.after(wrap);else $('.reply').before(wrap);
    }
    if(location.pathname.replace(/\/$/,'')==='/user/'+MY_ID){
        for(const a of $$('a[href*="/thread/"]')){
            if(a.closest('#wph-dashboard,#wpe-panel,.reply,#wpm-saved'))continue;
            const item=threadLink(a.href),title=a.textContent.trim();
            if(!item||title.length<3||/^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(title))continue;
            const row=a.closest('tr,li')||a.parentElement;if(!row||$('[data-wph-pin]',row))continue;
            a.after(pinButton({...item,url:lastLink(row,item.id)?.href||item.url,title},true));
        }
    }
    refreshPins();
}
function closeDashboard(){if(dashboard)dashboard.hidden=true;ROOT.classList.remove('wph-open');}
function isHome(){return /^\/(?:forum\/?)?$/.test(location.pathname)&&!location.search;}
function originalHome(){closeDashboard();if(isHome())return;try{sessionStorage.setItem(BYPASS,'1');}catch{}location.assign('/');}
function dashboardHome(){if(dashboardEnabled)renderDashboard();else location.assign('/');}
function dashboardResume(){
    const data=read(HISTORY,{});const list=Object.entries(data||{}).filter(([k,v])=>v&&threadLink(v.url)?.id===k&&[v.time,v.y,v.offset].every(Number.isFinite)).sort((a,b)=>b[1].time-a[1].time);
    if(!list.length){alert('No reading position saved yet. Read and scroll through a thread first.');return;}
    const [id,pos]=list[0],u=new URL(pos.url);u.hash='';closeDashboard();cancelScroll();
    if(u.href===pageURL()){restoreReading(pos);return;}
    if(write(PENDING,{thread:id,pos:{...pos,url:u.href}},sessionStorage))location.assign(u.href);else alert('Unable to prepare reading recovery.');
}
function dashboardButton(label,symbol,fn,cls){const b=modernButton(symbol,label,fn);b.classList.add(cls);return b;}
function renderDashboard(){
    if(!dashboard){dashboard=make('section');dashboard.id='wph-dashboard';dashboard.setAttribute('aria-label','mWP Personal Dashboard');document.body.append(dashboard);}
    const inner=make('div',null,'wph-inner'),head=make('div',null,'wph-head');
    const gear=dashboardButton('','settings',openWP,'wph-icon');gear.setAttribute('aria-label','mWP settings');head.append(make('h1','mWP'),gear);
    inner.append(head,make('p','Your personal dashboard','wph-sub'));
    const grid=make('div',null,'wph-grid');
    for(const [label,symbol,fn] of [['Recent activity','history',()=>location.assign('/user/'+MY_ID)],['Saved posts','save',showSaved],['Resume reading','book',dashboardResume],['Whims','mail',()=>location.assign(destination(/^(?:whims|private messages)(?:\s*\(\d+\))?$/i,'/forum/1'))]])grid.append(dashboardButton(label,symbol,fn,'wph-tile'));
    const watched=dashboardButton('Watched Threads','eye',()=>location.assign('/forum/?action=watched'),'wph-tile');
    watched.classList.add('wph-wide');
    grid.append(watched);
    inner.append(grid,make('h2','Pinned discussions'));
    const list=make('div',null,'wph-list');
    for(const p of pins()){
        const row=make('div',null,'wph-row'),a=make('a',null,'wph-link'),copy=make('div',null,'wph-copy');a.href=p.url;copy.append(make('strong',p.title),make('small','Open discussion'));a.append(icon('pin'),copy,icon('arrow'));const remove=button('Unpin',()=>togglePin(p));remove.className='wph-unpin';remove.setAttribute('aria-label','Unpin '+p.title);row.append(a,remove);list.append(row);
    }
    if(!pins().length)list.append(make('p','Nothing pinned yet. Open Recent Activity or any thread and tap its pin button.','wph-empty'));
    const footer=make('div',null,'wph-footer');footer.append(dashboardButton('Original Whirlpool','home',originalHome,'wph-secondary'),dashboardButton('Return to page','close',closeDashboard,'wph-secondary'));inner.append(list,footer);dashboard.replaceChildren(inner);dashboard.hidden=false;ROOT.classList.add('wph-open');
}
function dashboardStart(){
    if(isHome()){let bypass=false;try{bypass=sessionStorage.getItem(BYPASS)==='1';sessionStorage.removeItem(BYPASS);}catch{}if(dashboardEnabled&&!bypass)renderDashboard();}
    window.addEventListener('storage',e=>{if(e.key===PREFIX+PINS){pinState=read(PINS,[]);refreshPins();if(dashboard&&!dashboard.hidden)renderDashboard();}});
}
function dashboardSettings(){
    const section=make('section');section.id='wph-settings';section.append(make('h3','Personal dashboard'));
    const row=make('label'),c=make('input');c.type='checkbox';c.checked=dashboardEnabled;c.addEventListener('change',()=>{if(write(DASH_ENABLED,c.checked)){dashboardEnabled=c.checked;if(!dashboardEnabled)closeDashboard();}else c.checked=dashboardEnabled;});row.append(c,make('span','Use mWP dashboard as Home'));section.append(row,button('Open dashboard',()=>{$('#wpe-panel').hidden=true;renderDashboard();}));return section;
}
// Move existing buttons; keep their actual handlers and original containers as fallback.
let compactRow=null;
function compactThreadActions(){
    const first=$('.reply'),head=$('#wpm-head'),pinBox=$('#wph-thread-pin');if(!first||!threadLink(location.href))return;
    if(!modern.compactThread){
        if(compactRow){for(const b of $$('.wpx-moved',compactRow)){const target=b.classList.contains('wpx-from-header')?head:pinBox;if(target){if(b.classList.contains('wpx-back'))target.prepend(b);else target.append(b);}b.classList.remove('wpx-moved','wpx-back','wpx-from-header');}compactRow.classList.remove('wpx-actions');compactRow=null;}
        head?.classList.remove('wpx-empty');pinBox?.classList.remove('wpx-empty');return;
    }
    const label=e=>(e.value||e.textContent||'').trim();
    const controls=$$('a[href],button,input[type="submit"],input[type="button"]').filter(e=>!e.closest('.reply,#wpe-panel,#wpm-nav,#wph-dashboard,#wpm-head,#wph-thread-pin,#wpm-saved,#wpe-controls,.wpx-moved')&&e.getClientRects().length&&(e.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING));
    const reply=controls.find(e=>/^reply$/i.test(label(e)));if(!reply)return;
    const watch=controls.filter(e=>/^(watch|watched|unwatch|watching)$/i.test(label(e))).pop();let row=reply.parentElement;
    if(watch)while(row&&!row.contains(watch))row=row.parentElement;
    if(!row||row===document.body||row.contains(first)||row.textContent.trim().length>100||row.getBoundingClientRect().height>180)return;
    const saved=head&&$$('button',head).find(e=>/^saved$/i.test(label(e))),back=head&&$$('button',head).find(e=>/^back$/i.test(label(e))),pin=pinBox&&$('[data-wph-pin]',pinBox);
    if(!saved&&!back&&!pin)return;
    let anchor=watch||reply;while(anchor.parentElement!==row)anchor=anchor.parentElement;
    row.classList.add('wpx-actions');compactRow=row;
    for(const b of [back,pin,saved]){if(!b)continue;b.classList.add('wpx-moved');if(b===back||b===saved)b.classList.add('wpx-from-header');if(b===back){b.classList.add('wpx-back');b.title='Back';b.setAttribute('aria-label','Back');}row.insertBefore(b,anchor);}
    if(saved)head.classList.add('wpx-empty');if(pin)pinBox.classList.add('wpx-empty');
}
const dashStyle=addStyle('wph-style');dashStyle.textContent=`
#wph-dashboard{position:fixed!important;inset:0!important;z-index:2147482996!important;overflow:auto!important;overscroll-behavior:contain;box-sizing:border-box;background:#111!important;color:#f1f1f1!important;font:16px/1.45 system-ui,sans-serif!important;margin:0!important;padding:0!important;color-scheme:dark}
html.wpm-nav #wph-dashboard{bottom:40px!important}#wph-dashboard[hidden]{display:none!important}
html.wph-open #wpe-controls button:not(:last-child){display:none!important}html.wph-open.wpm-nav body #wpm-nav{background:#111!important;border-top-color:#393939!important}html.wph-open body #wpm-nav .wpm-btn{color:#d4b477!important}
#wph-dashboard *{box-sizing:border-box;text-shadow:none!important}#wph-dashboard .wph-inner{max-width:760px;margin:auto!important;padding:24px 18px 25px!important;background:transparent!important}
#wph-dashboard .wph-head{display:flex;align-items:center;justify-content:space-between;gap:12px}#wph-dashboard h1{font:700 32px/1.2 system-ui,sans-serif!important;color:#d4b477!important;margin:0!important;padding:0!important;background:none!important}
#wph-dashboard .wph-sub{font-size:16px!important;color:#bcbcbc!important;margin:12px 0 20px!important}#wph-dashboard h2{font:600 16px/1.4 system-ui,sans-serif!important;text-transform:uppercase;color:#d4b477!important;margin:20px 0 12px!important;background:none!important}
#wph-dashboard button{font:inherit!important;color:#eee!important;cursor:pointer;border:0!important;text-align:left;margin:0!important;text-decoration:none!important}#wph-dashboard svg{width:24px;height:24px;fill:none;stroke:#d4b477;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#wph-dashboard .wph-icon{display:grid;place-items:center;background:transparent!important;padding:8px!important;min-height:40px}#wph-dashboard .wph-icon span:empty{display:none}
#wph-dashboard .wph-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#wph-dashboard .wph-tile{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:15px;min-height:96px;width:100%;background:#202020!important;border-radius:15px!important;padding:15px!important;white-space:normal!important;font:600 16px/1.25 system-ui,sans-serif!important}
#wph-dashboard .wph-tile.wph-wide{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:flex-start;min-height:0}
#wph-dashboard .wph-tile:active,#wph-dashboard .wph-row:active{background:#2c2a25!important}#wph-dashboard .wph-list{display:grid;gap:10px}#wph-dashboard .wph-row{display:flex;align-items:center;gap:3px;background:#202020!important;border-radius:15px!important;padding:12px!important}#wph-dashboard .wph-link{display:flex;align-items:center;gap:10px;flex:1;min-width:0;color:#f1f1f1!important;text-decoration:none!important;background:transparent!important}#wph-dashboard .wph-copy{flex:1;min-width:0;overflow-wrap:anywhere}#wph-dashboard strong{display:block;font-weight:600;color:#f1f1f1!important}#wph-dashboard small{display:block;color:#aaa!important;font-size:12px!important;margin-top:4px}#wph-dashboard .wph-unpin{background:transparent!important;font:500 11px system-ui,sans-serif!important;color:#bcbcbc!important;padding:8px 3px!important}#wph-dashboard .wph-empty{color:#aaa!important;padding:15px;margin:0;background:#202020!important;border-radius:15px}
#wph-dashboard .wph-footer{display:flex;flex-wrap:wrap;gap:10px;border-top:1px solid #393939;margin-top:24px;padding-top:15px}#wph-dashboard .wph-secondary{display:inline-flex;align-items:center;gap:7px;padding:10px!important;border-radius:9px!important;background:#202020!important;font-size:13px!important}#wph-dashboard .wph-secondary svg{width:18px;height:18px}
html body .wph-pin{display:inline-flex!important;align-items:center;gap:4px;padding:5px 7px!important;margin:2px 3px!important;min-height:28px;vertical-align:middle;background:transparent!important;color:inherit!important;border:1px solid #80808066!important;border-radius:7px!important;font:600 11px system-ui,sans-serif!important;cursor:pointer}.wph-pin svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}html body .wph-pin[aria-pressed=true]{color:#a67d2d!important;border-color:currentColor!important}.wph-pin[aria-pressed=true] svg{fill:#d4b477}.wph-thread-pin{display:flex;justify-content:flex-end;margin:4px 0}#wph-settings{padding:8px;border:1px solid #80808055;border-radius:10px;margin:8px 0}
/* Compact icon-only pins next to Recent Activity thread links. */
html body a + button.wph-pin[data-wph-pin]{padding:0 2px!important;margin:0 2px!important;min-height:0!important;min-width:0!important;width:auto!important;height:auto!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;gap:0!important;line-height:1!important;vertical-align:middle!important}
html body a + button.wph-pin[data-wph-pin] svg{width:12px!important;height:12px!important;min-width:0!important;min-height:0!important;flex:none!important}
html body .wpx-actions{display:flex!important;justify-content:flex-end!important;align-items:center!important;flex-wrap:wrap!important;gap:4px!important}html body .wpx-actions .wpx-moved{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:5px 7px!important;margin:0!important;min-height:28px!important;border:1px solid #80808066!important;border-radius:7px!important;background:transparent!important;color:var(--wpm-text,inherit)!important;font:600 12px/1.2 system-ui,sans-serif!important;white-space:nowrap!important}html body .wpx-actions .wpx-moved svg{width:15px!important;height:15px!important}html body .wpx-actions .wpx-moved[aria-pressed=true]{color:#a67d2d!important}html body .wpx-actions .wpx-back span{display:none!important}html.wpq-no-back body .wpx-actions .wpx-back,html:not(.wpm-header) body .wpx-actions .wpx-from-header,html body #wpm-head.wpx-empty,html body #wph-thread-pin.wpx-empty{display:none!important}
`;

function compactPostActions(post,bar){
    if(!modern.compactPosts){if(bar.classList.contains('wpm-inline')){bar.classList.remove('wpm-inline');post.append(bar);}return;}
    const isNative=a=>!a.closest('.wpm-toolbar,.replytext,.replyuser,.replyuser-inner')&&/^(reply|herring|url|edit)$/i.test(a.textContent.trim());
    let tools=$$('.replytools',post).find(t=>$$('a[href],button',t).some(a=>isNative(a)&&/^reply$/i.test(a.textContent.trim())));
    if(!tools){
        const reply=$$('a[href],button',post).find(a=>isNative(a)&&/^reply$/i.test(a.textContent.trim()));
        if(reply){let parent=reply.parentElement;for(let i=0;parent&&parent!==post&&i<3;i++,parent=parent.parentElement){if(!parent.querySelector('.replytext')&&$$('a[href],button',parent).filter(isNative).length>=2){tools=parent;break;}}}
    }
    if(!tools)return;
    const native=$$('a[href],button',tools).filter(isNative);
    const anchor=native.at(-1);if(!anchor)return;
    const sample=native.find(a=>/^reply$/i.test(a.textContent.trim()))||anchor;
    const cs=getComputedStyle(sample);
    bar.style.setProperty('--wpm-inline-size',cs.fontSize);bar.style.setProperty('--wpm-inline-family',cs.fontFamily);bar.style.setProperty('--wpm-inline-weight',cs.fontWeight);bar.style.setProperty('--wpm-inline-color',cs.color);
    bar.classList.add('wpm-inline');if(bar.previousElementSibling!==anchor)anchor.after(bar);
}
const compactPostStyle=addStyle('wpm-inline-style');compactPostStyle.textContent=`
html.wpm-tools body .reply .wpm-toolbar.wpm-inline{display:inline!important;clear:none!important;border:0!important;padding:0!important;margin:0!important;background:transparent!important;white-space:normal!important;font-size:var(--wpm-inline-size)!important}
html.wpm-tools body .reply .wpm-toolbar.wpm-inline .wpm-btn{display:inline!important;padding:0!important;margin:0 0 0 .65em!important;min-height:0!important;height:auto!important;min-width:0!important;border:0!important;border-radius:0!important;line-height:inherit!important;font-size:var(--wpm-inline-size)!important;font-family:var(--wpm-inline-family)!important;font-weight:var(--wpm-inline-weight)!important;color:var(--wpm-inline-color)!important;background:transparent!important;vertical-align:baseline!important;text-transform:lowercase!important;white-space:nowrap!important;cursor:pointer}
html body .reply .wpm-toolbar.wpm-inline svg{display:none!important}html body .reply.wpe-collapsed .wpm-toolbar.wpm-inline,html body .reply.wpe-block-hidden .wpm-toolbar.wpm-inline{display:none!important}
`;

const DRAFT_ENABLED='wpAutoDraftEnabled_v1';
function initDraft(){
    const PREFIX = 'wpDraftBackup_v1:';

    const url = new URL(location.href);
    const action = url.searchParams.get('action');
    const reply = url.searchParams.get('r');
    const thread = url.pathname.match(
        /^\/thread\/([^/]+)/
    )?.[1];

    let draftKey;

    // Keep different reply targets separate.

    if (action === 'reply') {

        if (reply) {
            draftKey = PREFIX + 'reply:' + reply;
        } else {
            draftKey = PREFIX + url.pathname + url.search;
        }

    } else if (thread && !action) {

        draftKey = PREFIX + 'thread:' + thread;

    } else {
        return ()=>{};
    }

    let editor = null;
    let toolbar = null;
    let status = null;
    let restoreButton = null;
    let copyButton = null;
    let discardButton = null;
    let replaceButton = null;

    let lastValue = '';
    let locked = false;
    let timer = 0;
    let monitor = 0;

    // Draft recovery remains active regardless of older saved enable/disable preferences.

    // ======================================
    // LOCAL DRAFT STORAGE
    // ======================================

    function readDraft() {

        try {
            return JSON.parse(
                localStorage.getItem(draftKey) || 'null'
            );
        } catch {
            return null;
        }
    }

    function writeDraft(text) {

        if (!text.trim()) return false;

        try {

            localStorage.setItem(
                draftKey,
                JSON.stringify({
                    text: text,
                    time: Date.now()
                })
            );

            return true;

        } catch {

            status.textContent='⚠ Unable to save draft';status.classList.remove('wpd-ok');toolbar.classList.remove('wpd-idle');

            return false;
        }
    }

    function makeButton(label, fn) {

        const b = document.createElement('button');

        b.type = 'button';
        b.textContent = label;

        b.addEventListener('click', e => {

            e.preventDefault();
            e.stopPropagation();

            fn();
        });

        return b;
    }

    // ======================================
    // UPDATE DRAFT STATUS
    // ======================================

    function updateStatus() {
        if(!editor||!status)return;
        const draft=readDraft();
        restoreButton.hidden=!draft;copyButton.hidden=!draft;discardButton.hidden=!draft;
        restoreButton.disabled=!!editor.value.trim();
        replaceButton.hidden=!locked||!editor.value.trim();
        status.textContent=locked&&draft?'↩ Previous draft available':draft?'✓ Draft saved':'';
        status.classList.toggle('wpd-ok',!locked&&!!draft);
        toolbar.classList.toggle('wpd-idle',!status.textContent);
    }

    // ======================================
    // SAVE WHILE TYPING
    // ======================================

    function saveDraft() {

        if (!editor) return;

        const text = editor.value;

        if (
            locked ||
            text === lastValue
        ) {
            updateStatus();
            return;
        }

        // An empty editor must not accidentally
        // erase an existing backup.

        if (!text.trim()) {

            lastValue = text;
            updateStatus();
            return;
        }

        if (writeDraft(text)) {

            lastValue = text;
            updateStatus();
        }
    }

    function scheduleSave() {

        clearTimeout(timer);

        timer = setTimeout(saveDraft, 350);
    }

    // ======================================
    // RESTORE A PREVIOUS DRAFT
    // ======================================

    function restoreDraft() {

        const draft = readDraft();

        if (!draft || !editor) return;

        if (editor.value.trim()) {

            alert(
                'Your reply editor already contains text. ' +
                'Copy the saved draft instead.'
            );

            return;
        }

        editor.value = draft.text;

        lastValue = draft.text;
        locked = false;

        editor.dispatchEvent(
            new Event('input', {bubbles: true})
        );

        editor.dispatchEvent(
            new Event('change', {bubbles: true})
        );

        editor.focus();

        editor.setSelectionRange(
            editor.value.length,
            editor.value.length
        );

        updateStatus();
    }

    // ======================================
    // COPY SAVED DRAFT
    // ======================================

    async function copyDraft() {

        const draft = readDraft();

        if (!draft) return;

        try {

            await navigator.clipboard.writeText(
                draft.text
            );

            alert('Saved draft copied.');

        } catch {

            prompt(
                'Copy your saved draft:',
                draft.text
            );
        }
    }

    // ======================================
    // DISCARD DRAFT BACKUP
    // ======================================

    function discardDraft() {

        if (!confirm(
            'Discard the locally saved draft backup? ' +
            'Text currently in your reply editor will not be deleted.'
        )) return;

        clearTimeout(timer);

        try {
            localStorage.removeItem(draftKey);
        } catch {

            alert('Unable to discard draft.');
            return;
        }

        locked = false;
        lastValue = editor.value;

        updateStatus();
    }

    // ======================================
    // REPLACE PREVIOUS BACKUP
    // ======================================

    function replaceDraft() {

        if (!editor.value.trim()) return;

        if (!confirm(
            'Replace the previous saved draft with your current reply?'
        )) return;

        if (writeDraft(editor.value)) {

            locked = false;
            lastValue = editor.value;

            updateStatus();
        }
    }

    // ======================================
    // MODERN DRAFT TOOLBAR
    // ======================================

    const style = document.createElement('style');

    style.textContent=`
    #wpd-toolbar{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px;padding:2px 0!important;margin:3px 0!important;border:0!important;background:transparent!important;color:inherit;font:12px/1.4 system-ui,sans-serif;box-sizing:border-box}
    #wpd-status{flex-basis:100%;font-size:12px;font-weight:500;cursor:pointer}#wpd-status.wpd-ok{color:#22a65a!important}
    #wpd-toolbar button{padding:5px 8px;min-height:28px;border-radius:7px;border:1px solid #80808066;background:transparent;color:inherit;font:12px system-ui,sans-serif;cursor:pointer}
    #wpd-toolbar button[hidden],#wpd-toolbar:not(.wpd-expanded) button,#wpd-toolbar.wpd-idle:not(.wpd-expanded){display:none!important}#wpd-toolbar button:disabled{opacity:.4}
    `;

    (document.head ||
        document.documentElement).append(style);

    function buildToolbar() {

        toolbar = document.createElement('div');
        toolbar.id = 'wpd-toolbar';

        status = document.createElement('span');
        status.id = 'wpd-status';
        status.tabIndex=0;status.setAttribute('role','button');status.title='Tap for draft recovery options';
        const expand=()=>toolbar.classList.toggle('wpd-expanded');status.addEventListener('click',expand);status.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();expand();}});

        restoreButton = makeButton(
            'Restore draft',
            restoreDraft
        );

        copyButton = makeButton(
            'Copy draft',
            copyDraft
        );

        discardButton = makeButton(
            'Discard backup',
            discardDraft
        );

        replaceButton = makeButton(
            'Save current reply instead',
            replaceDraft
        );

        toolbar.append(
            status,
            restoreButton,
            copyButton,
            discardButton,
            replaceButton
        );

        editor.after(toolbar);
    }

    // ======================================
    // DETECT WHIRLPOOL'S REPLY EDITOR
    // ======================================

    function eligible(e) {

        if (
            !e ||
            e.tagName !== 'TEXTAREA' ||
            e.disabled ||
            e.readOnly ||
            !e.getClientRects().length
        ) return false;

        if (e.closest(
            '#wpe-panel,#wpm-saved,#wpd-toolbar,.wpe-media'
        )) return false;

        const name =
            (e.name + ' ' + e.id).toLowerCase();

        if (
            /search|password|herring|reason|report|quote|preview|filter/.test(name)
        ) return false;

        if (action === 'reply') return true;

        const form = e.closest('form');

        if (!form) return false;

        const marker = [
            form.action,
            form.id,
            form.className,
            form.querySelector(
                'input[name="action"]'
            )?.value
        ].join(' ');

        if (/edit|herring|report|whim/i.test(marker))
            return false;

        if (/reply/i.test(marker))
            return true;

        return [...form.querySelectorAll(
            'button,input[type="submit"]'
        )].some(b =>
            /^(?:post|submit|add|send)\s+reply$/i.test(
                (b.value || b.textContent || '').trim()
            )
        );
    }

    function findEditor() {

        const fields = [
            ...document.querySelectorAll('textarea')
        ].filter(eligible);

        const preferred = fields.filter(e =>
            /message|reply|body|content|comment|posttext/i.test(
                e.name + ' ' + e.id
            )
        );

        if (preferred.length === 1) {
            return preferred[0];
        }

        return fields.length === 1
            ? fields[0]
            : null;
    }

    // ======================================
    // CONNECT TO THE REPLY EDITOR
    // ======================================

    function attach() {

        if (editor?.isConnected) return;

        const next = findEditor();

        if (!next) return;

        clearTimeout(timer);
        clearInterval(monitor);

        toolbar?.remove();

        editor = next;

        const draft = readDraft();

        lastValue = editor.value;

        // Protect an older draft if the native
        // editor contains different text.

        locked = !!draft &&
            draft.text !== editor.value;

        buildToolbar();

        editor.addEventListener(
            'input', scheduleSave
        );

        editor.addEventListener(
            'change', scheduleSave
        );

        // Detect programmatic changes, including
        // quotes inserted by Whirlpool itself.

        monitor = setInterval(() => {

            if (!editor?.isConnected) {

                clearInterval(monitor);
                editor = null;

                attach();
                return;
            }

            if (editor.value !== lastValue) {
                saveDraft();
            }

        }, 1000);

        if (
            !draft &&
            editor.value.trim()
        ) {
            if(!writeDraft(editor.value))return;
        }

        updateStatus();
    }

    // ======================================
    // SAVE BEFORE LEAVING THE PAGE
    // ======================================

    window.addEventListener(
        'pagehide', saveDraft
    );

    document.addEventListener(
        'visibilitychange', () => {

            if (document.hidden) {
                saveDraft();
            }
        }
    );

    document.addEventListener(
        'submit', saveDraft, true
    );

    document.addEventListener(
        'focusin', attach
    );

    return attach;
}
const attachDraft=initDraft();

const FOOTER_PREF='wp-plus-post-footer-options-v1';
const FOOTER_DEFAULTS={modern:true,reply:true,herring:true,save:true,share:true,quote:true,divider:true,compactDate:true};
function cleanFooter(v){return Object.fromEntries(Object.keys(FOOTER_DEFAULTS).map(k=>[k,v?.[k]!==false]));}
const ILLUSTRATED_AVATAR_BACKUP='illustratedAvatarPrefs';
const ILLUSTRATED_AVATAR_STORAGE='wpmAvatarDev_v1:prefs';
function validIllustratedAvatarPrefs(v){return !!v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.enabled==='boolean'&&[32,36,40].includes(v.size)&&!!v.overrides&&typeof v.overrides==='object'&&!Array.isArray(v.overrides)&&Object.keys(v.overrides).length<=10000&&Object.entries(v.overrides).every(([id,key])=>/^\d{1,15}$/.test(id)&&typeof key==='string'&&/^[a-z0-9-]{1,80}$/.test(key));}
const extraDefaults={
    [FOOTER_PREF]:FOOTER_DEFAULTS,
    [MODERN]:modernDefaults,
    [READING]:readingDefaults,
    [SAVED]:[],
    [HISTORY]:{},
    [PINS]:[],
    [DASH_ENABLED]:true,
    [DRAFT_ENABLED]:true
};

function exportExtras(){
    const extras=Object.fromEntries(Object.keys(extraDefaults).map(k=>{
        let value=k===FOOTER_PREF?cleanFooter(read(k,{},window.localStorage)):read(k,extraDefaults[k]);
        if(k===MODERN||k===READING)value=cleanOptions(value,extraDefaults[k]);
        if(k===DRAFT_ENABLED)value=true;
        return [k,value];
    }));
    try{const v=JSON.parse(window.localStorage.getItem(ILLUSTRATED_AVATAR_STORAGE));if(validIllustratedAvatarPrefs(v))extras[ILLUSTRATED_AVATAR_BACKUP]=v;}catch{}
    return extras;
}

function validateExtras(data){
    if(data===undefined)return true;

    if(!data||typeof data!=='object'||Array.isArray(data))return false;

    if(ILLUSTRATED_AVATAR_BACKUP in data&&!validIllustratedAvatarPrefs(data[ILLUSTRATED_AVATAR_BACKUP]))return false;
    for(const key of [MODERN,READING,FOOTER_PREF]){
        if(key in data){
            const v=data[key];

            if(!v||typeof v!=='object'||Array.isArray(v))return false;

            if(Object.keys(extraDefaults[key]).some(k=>k in v&&typeof v[k]!=='boolean'))return false;
        }
    }

    if(PINS in data&&!validPins(data[PINS]))return false;
    for(const k of [DASH_ENABLED,DRAFT_ENABLED])if(k in data&&typeof data[k]!=='boolean')return false;
    if(SAVED in data){
        const v=data[SAVED];

        if(!Array.isArray(v)||!v.every(x=>
            x&&validPostLink(x.url)&&typeof x.title==='string'&&typeof x.author==='string'
        ))return false;
    }

    if(HISTORY in data){
        const v=data[HISTORY];

        if(!v||typeof v!=='object'||Array.isArray(v))return false;

        for(const [k,x] of Object.entries(v)){
            if(!x||!validPostLink(x.url)||
                !Number.isFinite(x.y)||
                !Number.isFinite(x.offset)||
                !Number.isFinite(x.time)||
                !(x.id===null||typeof x.id==='string'))return false;

            const u=new URL(x.url);

            if(u.hostname!==location.hostname||u.pathname.match(/^\/thread\/([^/]+)/)?.[1]!==k)return false;
        }
    }

    return true;
}

function importExtras(data){
    if(!data)return;
    if(ILLUSTRATED_AVATAR_BACKUP in data&&validIllustratedAvatarPrefs(data[ILLUSTRATED_AVATAR_BACKUP]))window.localStorage.setItem(ILLUSTRATED_AVATAR_STORAGE,JSON.stringify(data[ILLUSTRATED_AVATAR_BACKUP]));

    for(const k of Object.keys(extraDefaults)){
        if(!(k in data))continue;

        let v=data[k];
        if(k===FOOTER_PREF){window.localStorage.setItem(k,JSON.stringify(cleanFooter(v)));continue;}

        if(k===MODERN||k===READING)v=cleanOptions(v,extraDefaults[k]);
        if(k===DRAFT_ENABLED)v=true;

        if(k===HISTORY){
            v=Object.fromEntries(Object.entries(v).sort((a,b)=>b[1].time-a[1].time).slice(0,120));
        }

        localStorage.setItem(k,JSON.stringify(v));
    }
}

// ==========================================
// UNIFIED mWP SETTINGS MENU
// ==========================================

// SOFTWARE UPDATES — live GitHub releases only.
const WP_UPDATE_VERSION='1.0.2-beta.14';
const WP_UPDATE_INSTALL='https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/mWP-beta14-performance-test/experimental/mWP-Personal-Beta14-Performance-Preview.user.js';
const WP_UPDATE_RELEASE='https://github.com/Reecethegeese/Whirlpool-Mobile/blob/soul-installer-test/experimental/mWP-Personal-Beta14-Preview.user.js';
const WP_UPDATE_API='https://api.github.com/repos/Reecethegeese/Whirlpool-Mobile/releases?per_page=20';
// Retain the user's automatic-check preference from the working preview.
const WP_UPDATE_KEY='updateCentrePersonalPreview14V1';
let wpUpdateCache=read(WP_UPDATE_KEY,{});
if(!wpUpdateCache||typeof wpUpdateCache!=='object'||Array.isArray(wpUpdateCache))wpUpdateCache={};
let wpUpdateBusy=false,wpUpdateError='',wpUpdateUI=null;
function wpUpdateParts(v){
    const m=String(v).match(/^v?(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/);
    if(!m)return null;
    const p=[Number(m[1]),Number(m[2]),Number(m[3]),m[4]===undefined?Infinity:Number(m[4])];
    return p.slice(0,3).every(Number.isSafeInteger)&&(p[3]===Infinity||Number.isSafeInteger(p[3]))?p:null;
}
function wpUpdateNewer(v,base=WP_UPDATE_VERSION){
    const a=wpUpdateParts(v),b=wpUpdateParts(base);
    if(!a||!b)return false;
    for(let i=0;i<4;i++){if(a[i]!==b[i])return a[i]>b[i];}
    return false;
}
function wpUpdateDot(){
    const available=wpUpdateNewer(wpUpdateCache.version);
    for(const b of $$('.wpu-launch')){
        b.classList.toggle('wpu-new',available);
        b.setAttribute('aria-label',available?'mWP settings — update available':'mWP settings');
    }
}
function wpUpdateRender(){
    wpUpdateDot();
    if(!wpUpdateUI)return;
    const {status,releaseLink,installLink,installNote,lastChecked,check,toggle}=wpUpdateUI;
    const available=wpUpdateNewer(wpUpdateCache.version);
    status.textContent=wpUpdateBusy?'Checking for updates…':wpUpdateError||
        (wpUpdateCache.failed?'Automatic check unavailable. Check manually below.':available?'Available version: '+wpUpdateCache.version:
        wpUpdateCache.version?'You are up to date.':'Not checked yet');
    releaseLink.hidden=!available&&!wpUpdateCache.failed;
    releaseLink.textContent=available?'New update available':'Check releases manually';
    installLink.hidden=!available&&!wpUpdateCache.failed;
    installLink.textContent=available?'Install update':'Manual installation link';
    installNote.hidden=installLink.hidden;
    releaseLink.href=WP_UPDATE_RELEASE;
    lastChecked.textContent=wpUpdateCache.checked?'Last checked: '+new Date(wpUpdateCache.checked).toLocaleString():'';
    check.disabled=wpUpdateBusy;
    toggle.checked=wpUpdateCache.auto!==false;
}
async function wpUpdateCheck(manual=false){
    if(wpUpdateBusy)return;
    // Re-read the saved preference so changes in another tab are respected.
    const saved=read(WP_UPDATE_KEY,{});
    if(saved&&typeof saved==='object'&&!Array.isArray(saved))wpUpdateCache=saved;
    if(!manual&&(wpUpdateCache.auto===false||Date.now()-Number(wpUpdateCache.attempted||0)<(wpUpdateCache.failed?3600000:86400000)))return;
    wpUpdateBusy=true;wpUpdateError='';wpUpdateRender();
    async function request(url,mode){
        const controller=new AbortController();
        const timeout=setTimeout(()=>controller.abort(),8000);
        try{
            const r=await fetch(url,{credentials:'omit',cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'});
            if(!r.ok)throw Error('HTTP '+r.status);
            return await (mode==='json'?r.json():r.text());
        }finally{clearTimeout(timeout);}
    }
    try{
        const raw=await request(WP_UPDATE_INSTALL,'text');
        const header=raw.slice(0,1500);
        const m=header.match(/^\/\/ @version\s+([^\s]+)\s*$/m);
        if(!header.includes('// ==UserScript==')||!header.includes('// @name mWP Personal Beta 14 Preview')||!m||!wpUpdateParts(m[1]))throw Error('Invalid personal script metadata');
        const latest='v'+m[1].replace(/^v/,'');
        wpUpdateCache.source='install';
        wpUpdateCache.version=latest;wpUpdateCache.checked=Date.now();wpUpdateCache.failed=false;
    }catch(e){
        wpUpdateCache.failed=true;
        wpUpdateError='Automatic check unavailable. Open the releases page to check manually.';
    }finally{
        // Preserve any checkbox change made during the request.
        const current=read(WP_UPDATE_KEY,{});
        if(typeof current?.auto==='boolean')wpUpdateCache.auto=current.auto;
        wpUpdateCache.attempted=Date.now();
        write(WP_UPDATE_KEY,wpUpdateCache);wpUpdateBusy=false;wpUpdateRender();
    }
}
function wpUpdateSettings(){
    const section=make('section');section.id='wpu-settings';
    section.append(make('h3','Software updates'),make('small','Installed: mWP — v1.0.2-beta.14'));
    const status=make('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const lastChecked=make('small');
    const check=button('Check for updates',()=>wpUpdateCheck(true));
    const releaseLink=make('a','New update available');releaseLink.className='wpu-release-link';releaseLink.href=WP_UPDATE_RELEASE;releaseLink.target='_blank';releaseLink.rel='noopener noreferrer';releaseLink.hidden=true;
    const installLink=make('a','Install update');
    installLink.className='wpu-install-link';installLink.href=WP_UPDATE_INSTALL;installLink.target='_blank';installLink.rel='noopener noreferrer';installLink.hidden=true;
    const installNote=make('small','Opens your browser’s installer. If switching from a manually installed copy, disable that old copy first. Your saved settings remain in this browser.');installNote.hidden=true;
    const row=make('label'),toggle=make('input');toggle.type='checkbox';toggle.checked=wpUpdateCache.auto!==false;
    toggle.addEventListener('change',()=>{wpUpdateCache.auto=toggle.checked;write(WP_UPDATE_KEY,wpUpdateCache);if(toggle.checked)wpUpdateCheck();});
    row.className='wpu-auto';row.append(toggle,make('span','Automatically check for updates'));
    section.append(status,installLink,installNote,releaseLink,check,row,lastChecked);
    wpUpdateUI={status,releaseLink,installLink,installNote,lastChecked,check,toggle};
    const style=addStyle('wpu-update-style');style.textContent=`
        .wpu-launch.wpu-new{position:relative!important}
        .wpu-launch.wpu-new::after{content:'';position:absolute;right:5px;top:3px;width:8px;height:8px;border:1px solid white;border-radius:50%;background:#ef4444;pointer-events:none}
        #wpu-settings{padding:10px 0 14px;border-bottom:1px solid #8886}
        #wpu-settings [hidden]{display:none!important}
        #wpu-settings h3{margin:6px 0 10px}
        #wpu-settings p{margin:8px 0}
        #wpu-settings small{display:block;margin:5px 0;overflow-wrap:anywhere}
        #wpu-settings .wpu-release-link{display:flex;align-items:center;gap:9px;width:fit-content;margin:12px 0;color:#60a5fa!important;font-size:15px;font-weight:700;text-decoration:underline!important}
        #wpu-settings .wpu-release-link::before{content:'';display:inline-block;flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#ef4444}
        html body #wpu-settings .wpu-install-link{display:block;box-sizing:border-box;width:100%;margin:12px 0 6px;padding:12px 14px;border:1px solid #1d4ed8;border-radius:9px;background:#2563eb!important;color:#fff!important;text-align:center;font:700 15px/1.3 sans-serif;text-decoration:none!important}
        html body #wpu-settings .wpu-install-link[hidden]{display:none!important}
        #wpu-settings .wpu-auto{display:flex;align-items:center;gap:8px;margin:12px 0 4px}
    `;
    wpUpdateRender();
    setTimeout(()=>wpUpdateCheck(),2500);
    window.addEventListener('pageshow',()=>{wpUpdateRender();wpUpdateCheck();});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)wpUpdateCheck();});
    return section;
}

// Integrated experimental modules, initialized only after the preview settings panel exists.
// The original standalone guard names prevent duplicate listeners if an add-on is still enabled.
function startIntegratedSwipe(){
(function () {
    'use strict';
    if (window.__wpSettingsSwipeDismiss) return;
    window.__wpSettingsSwipeDismiss = true;

    const style = document.createElement('style');
    style.textContent = `
        #wpe-panel .wpe-box { overscroll-behavior-y: contain; }
        #wpe-panel .wpe-box > .wp-swipe-handle {
            display:flex!important; align-items:center!important;
            justify-content:center!important; width:100%!important;
            height:22px!important; padding:0!important;
            margin:-7px 0 6px!important; border:0!important;
            background:transparent!important; box-shadow:none!important;
            touch-action:none!important; cursor:pointer;
        }
        #wpe-panel .wp-swipe-handle::before {
            content:''; display:block; width:38px; height:4px;
            border-radius:5px; background:currentColor; opacity:.5;
        }
        #wpe-panel .wpe-box.wp-swipe-drag {
            transform:translateY(var(--wp-swipe-distance,0px))!important;
            transition:none!important;
        }
    `;
    (document.head || document.documentElement).append(style);

    function panel() {
        return document.getElementById('wpe-panel');
    }
    function mount() {
        const p = panel();
        const box = p?.querySelector('.wpe-box');
        if (!box || box.querySelector('.wp-swipe-handle')) return;
        const handle = document.createElement('button');
        handle.type = 'button';
        handle.className = 'wp-swipe-handle';
        handle.setAttribute('aria-label','Swipe down or tap to close settings');
        handle.addEventListener('click', () => { p.hidden = true; });
        box.prepend(handle);
    }

    let gesture = null;
    function reset(close = false) {
        const g = gesture;
        gesture = null;
        if (!g) return;
        g.box.classList.remove('wp-swipe-drag');
        g.box.style.removeProperty('--wp-swipe-distance');
        if (close) g.panel.hidden = true;
    }

    document.addEventListener('touchstart', e => {
        reset();
        if (e.touches.length !== 1) return;
        const p = panel();
        const box = p?.querySelector('.wpe-box');
        const target = e.target instanceof Element ? e.target : null;
        if (!p || p.hidden || !box || !target || !box.contains(target)) return;
        const handle = !!target.closest('.wp-swipe-handle');
        if (!handle && (
            box.scrollTop > 2 ||
            target.closest('button,a,input,textarea,select,label,summary,[contenteditable], [role="button"]')
        )) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed) return;
        const t = e.touches[0];
        gesture = { panel:p, box, id:t.identifier, x:t.clientX, y:t.clientY, dragging:false, distance:0 };
    }, {capture:true, passive:true});

    document.addEventListener('touchmove', e => {
        const g = gesture;
        if (!g) return;
        if (g.panel.hidden || e.touches.length !== 1 || g.box.scrollTop > 2) {
            reset(); return;
        }
        const t = Array.from(e.touches).find(t => t.identifier === g.id);
        if (!t) { reset(); return; }
        const dx = t.clientX - g.x;
        const dy = t.clientY - g.y;
        if (!g.dragging) {
            if (dy < -8 || Math.abs(dx) > Math.max(12,dy)) { reset(); return; }
            if (dy < 8) return;
            if (!e.cancelable) { reset(); return; }
            g.dragging = true;
            g.box.classList.add('wp-swipe-drag');
        }
        if (!e.cancelable) { reset(); return; }
        e.preventDefault();
        g.distance = Math.max(0,dy);
        g.box.style.setProperty('--wp-swipe-distance',Math.min(g.distance*.8,220)+'px');
    }, {capture:true, passive:false});

    document.addEventListener('touchend', e => {
        const g = gesture;
        if (!g) return;
        if (!Array.from(e.changedTouches).some(t => t.identifier === g.id)) return;
        if (g.dragging && e.cancelable) e.preventDefault();
        reset(g.dragging && g.distance >= 90);
    }, {capture:true, passive:false});
    document.addEventListener('touchcancel', () => reset(), {capture:true, passive:true});
    window.addEventListener('pagehide', () => reset());
    mount();
    if (document.body) {
        new MutationObserver(mount).observe(document.body,{childList:true});
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            mount();
            new MutationObserver(mount).observe(document.body,{childList:true});
        }, {once:true});
    }
})();
}

function menu(){
    if($('#wpe-controls'))return;

    const bar=make('div');
    bar.id='wpe-controls';

    const panel=make('div');
    panel.id='wpe-panel';
    panel.hidden=true;

    const box=make('div',null,'wpe-box');
    box.append(make('h2','mWP'),wpUpdateSettings());

    const fields={};

    function heading(title){
        box.append(make('h3',title));
    }

    function note(text){
        box.append(make('small',text));
    }

    function field(key,label,type,options){
        const row=make('label',label,'wpe-field');

        const input=make(type==='textarea'?'textarea':type==='select'?'select':'input');

        if(type==='textarea'){
            input.rows=4;
        }else if(type==='select'){
            for(const [value,name] of options){
                const o=make('option',name);
                o.value=value;
                input.append(o);
            }
        }else{
            input.type=type;

            if(limits[key]){
                input.min=limits[key][0];
                input.max=limits[key][1];
                input.step=key==='line'?.1:1;
                input.required=true;
            }
        }

        input.value=key==='theme'?theme:s[key];
        fields[key]=input;

        row.append(input);
        box.append(row);

        return input;
    }

    function toggle(key){
        const row=make('label');
        const input=make('input');

        input.type='checkbox';
        input.checked=!!s[key];

        row.append(input,make('span',toggles[key]));
        box.append(row);

        fields[key]=input;

        return input;
    }

    // Appearance
    heading('Appearance');

    const themeSelect=field('theme','Forum theme','select',
        Object.entries(themes).map(([k,v])=>[k,v[0]])
    );

    themeSelect.addEventListener('change',()=>{
        theme=themeSelect.value;
        applyStyles();

        try{localStorage.setItem(THEME,theme);}
        catch{alert('Unable to save theme.');}

        applyModern();
        schedule();
    });

    note('Themes apply instantly and save automatically.');

    const modernOption=(key,label,live=false)=>extraToggle(box,key,label,modern,MODERN,k=>{
        if(live){applyModern();if(k==='floatingQuote'){clearQuotePosition();scheduleQuote();}schedule();}
    });
    modernOption('cards','Modern rounded post cards',true);
    modernOption('avatars','Show user avatars / initials',true);
    box.append(button('Illustrated avatar settings',()=>{if(typeof window.__wpOpenAvatarSettings==='function')window.__wpOpenAvatarSettings();else alert('Avatar settings unavailable. Disable the separate Illustrated Avatars Dev add-on and reload.');}));
    note('Tap a post avatar to change its illustration locally. Other users do not see your personal selections.');
    ['emoji','font','rounded','clutter'].forEach(toggle);
    field('family','Font style','select',fonts.map(n=>[n,n]));
    field('size','Font size (px)','number');
    field('line','Line spacing','number');
    field('radius','Corner radius (px)','number');
    field('spacing','Post spacing (px)','number');
    heading('Recent Activity');
    for(const [key,label] of [['modernProfile','Modern profile and Recent Activity styling'],['collapsibleProfile','Collapsible profile information'],['dayBubbles','Day range bubbles'],['combinedReplies','Combined reply counts'],['alignedActivity','Aligned headings and left-hand thread pins'],['opBadges','Thread starter OP badges']])modernOption(key,label);
    note('Layout changes apply after Save and reload. OP badges require aligned headings; collapsible profiles require modern profile styling.');
    heading('Navigation');
    modernOption('modernToolbar','Modern thread toolbar');
    modernOption('nav','Compact bottom navigation',true);
    toggle('nav');
    modernOption('swipePages','Swipe between thread pages');
    modernOption('originalHomepage','Whirlpool logo opens original homepage');
    box.append(dashboardSettings());
    heading('Posting and interactions');
    toggle('quickButtons');
    modernOption('modernAura','Modern Aura thumbs');
    modernOption('floatingQuote','Floating Quote button',true);
    modernOption('tools','Enable Save and Share tools',true);
    box.append(modernButton('save','Open saved posts',showSaved));
    note('Draft saving and scroll-position fixes are always enabled. Layout changes apply after Save and reload.');

    // Uncensored Whirlpool

    heading('Uncensored Whirlpool');

    field('uncensoredMode','Profanity display','select',[
        ['off','Off — Original Whirlpool'],
        ['smart','Smart — Context-sensitive'],
        ['full','Full — All recognised substitutions']
    ]);

    note('Changes are local to your device. Smart mode guesses intended words. Full mode can also change genuine uses of flap and legend. Copying and quoting modified text may include replacements.');

    const status=make('small');
    status.id='wpe-uncensored-status';
    box.append(status);

    // Blocking

    heading('Blocked user settings');

    toggle('block');

    field('blockMode','Blocked post behaviour','select',[
        ['hide','Completely hide posts'],
        ['collapse','Collapse posts — keep username visible'],
        ['show','Show posts with blocked-user label']
    ]);

    toggle('revealBlocked');
    toggle('quotes');

    note('Collapsed mode keeps usernames and Unblock buttons visible. Temporary reveals affect only that comment and are forgotten after reloading.');

    note('Quotes from blocked users remain visible in your own comments.');
    field('blocked','Blocked users','textarea');
    note('One user per line: numeric ID, exact username.');

    // Favourites

    heading('Favourite posts');

    toggle('favourites');
    toggle('goldBorder');
    toggle('favouriteStar');

    field('goldWidth','Favourite border thickness (px)','number');
    field('goldColour','Favourite border colour','color');
    field('fav','Favourite users','textarea');
    note('One user per line: numeric ID, exact username.');

    // Own posts

    heading('My own posts');

    note(identity.name+' — User #'+identity.id);
    box.append(button('Change profile details',()=>showSetup(true)));
    note('Your identity and preferences are stored in this browser.');

    toggle('ownHighlight');
    toggle('ownUsername');
    field('ownWidth','My post border thickness (px)','number');
    field('ownColour','My post border colour','color');

    // Quoted You

    heading('My quoted posts');

    toggle('ownQuotes');
    toggle('quoteBadge');
    toggle('quoteOutline');

    note('The label and quote outline match your personal post border colour. Quote highlighting works independently of personal post highlighting.');

    // Media

    heading('Media settings');

    ['youtube','images','imgur','autoImages','disableCSP'].forEach(toggle);

    note('Allows external media to load.');


    function readFields(){
        const next={};

        for(const [key,input] of Object.entries(fields)){
            if(key==='theme')continue;

            if(!input.checkValidity()){
                for(let d=input.closest('details');d;d=d.parentElement.closest('details')){
                    d.open=true;
                }
                input.reportValidity();
                return null;
            }

            next[key]=input.type==='checkbox'?input.checked:
                input.type==='number'?Number(input.value):input.value;
        }

        if(!validUsers(next.blocked)||!validUsers(next.fav)){
            alert('Enter each user as ID, username, one per line.');
            return null;
        }

        return cleanSettings(next);
    }

    const actions=make('div',null,'wpe-actions wpe-primary-action');

    actions.append(
        button('Save and reload current settings',()=>{
            const next=readFields();
            if(next&&saveSettings(next,theme))location.reload();
        })
    );

    box.append(actions);

    // Universal backup

    heading('Backup & Restore');
    const backupHeading=box.lastElementChild;

    note('Back up mWP preferences, pinned discussions, saved post links and reading positions. Older backups remain compatible. Private draft text stays local and is not exported.');

    const backup=make('textarea');
    backup.rows=5;

    backup.placeholder='Exported backup text will appear here. Paste saved backup text here to restore it.';

    box.append(backup);

    function createBackup(){
        const settings=readFields();
        if(!settings)return null;

        const data={
            format:'WhirlpoolEnhanced',
            version:'3.1.0',
            exported:new Date().toISOString(),
            settings,
            theme,
            extensions:exportExtras()
        };

        backup.value=JSON.stringify(data,null,2);
        return backup.value;
    }

    function downloadBackup(extension='json'){
        const text=createBackup();
        if(!text)return;

        const blob=new Blob([text],{type:extension==='txt'?'text/plain;charset=utf-8':'application/json'});
        const url=URL.createObjectURL(blob);
        const a=make('a');

        a.href=url;
        a.download='Whirlpool-Backup-'+new Date().toISOString().slice(0,10)+'.'+extension;

        document.body.append(a);
        a.click();
        a.remove();

        setTimeout(()=>URL.revokeObjectURL(url),30000);
    }

    async function copyBackup(){
        const text=createBackup();
        if(!text)return;

        try{
            await navigator.clipboard.writeText(text);
            alert('Backup copied. Save it somewhere safe.');
        }catch{
            backup.focus();
            backup.select();
            alert('Select and copy the backup text manually.');
        }
    }

    function restoreBackup(text){
        let data;

        try{data=JSON.parse(text);}
        catch{
            alert('Invalid backup text.');
            return;
        }

        if(!data||data.format!=='WhirlpoolEnhanced'||
            !data.settings||typeof data.settings!=='object'||
            !validUsers(data.settings.blocked)||
            !validUsers(data.settings.fav)||
            !validTheme(data.theme)){

            alert('This is not a valid mWP backup.');
            return;
        }

        if(!validateExtras(data.extensions)){
            alert('Invalid companion settings in backup. Nothing restored.');
            return;
        }

        const restored=cleanSettings({...{size:17,disableCSP:true,uncensoredMode:'smart'},...data.settings});

        if(data.version===2){
            restored.radius=22;
            restored.spacing=4;
        }

        if(!confirm('Restore this backup and replace your current settings?'))return;

        if(restored.disableCSP&&!s.disableCSP&&
            !confirm('This backup disables Whirlpool CSP. Allow reduced website security?')){
            restored.disableCSP=false;
        }

        if(saveSettings(restored,data.theme)){
            suspendReading();

            try{importExtras(data.extensions);}
            catch{
                alert('Main settings restored, but companion data could not be saved. Check browser storage.');
            }

            location.reload();
        }
    }

    const fileInput=make('input');
    fileInput.type='file';
    fileInput.accept='.json,.txt,application/json';
    fileInput.style.display='none';

    fileInput.addEventListener('change',async()=>{
        const file=fileInput.files[0];
        if(!file)return;

        try{
            backup.value=await file.text();
            restoreBackup(backup.value);
        }catch{
            alert('Unable to read backup file.');
        }

        fileInput.value='';
    });

    const backupActions=make('div',null,'wpe-actions');
    const backupChoice=make('select');
    backupChoice.setAttribute('aria-label','Backup and restore options');
    for(const [value,label] of [
        ['', 'Choose a backup or restore option…'],
        ['json','Download backup (.json)'],
        ['txt','Download backup (.txt)'],
        ['copy','Copy backup to clipboard'],
        ['file','Import backup from file'],
        ['paste','Restore from pasted text']
    ]){
        const option=make('option',label);
        option.value=value;
        backupChoice.append(option);
    }
    const runBackup=button('Continue',()=>{
        switch(backupChoice.value){
            case 'json':downloadBackup('json');break;
            case 'txt':downloadBackup('txt');break;
            case 'copy':copyBackup();break;
            case 'file':fileInput.click();break;
            case 'paste':restoreBackup(backup.value);break;
        }
    });
    function updateBackupChoice(){
        const value=backupChoice.value;
        runBackup.disabled=!value;
        runBackup.textContent=({json:'Download',txt:'Download',copy:'Copy backup',file:'Choose file',paste:'Restore backup'})[value]||'Continue';
        if(value==='paste')backup.focus();
    }
    backupChoice.addEventListener('change',updateBackupChoice);
    backupActions.append(backupChoice,runBackup);
    updateBackupChoice();
    box.append(fileInput);
    box.insertBefore(backupActions,backup);

    note('Backups include preferences, post footer choices, pins, saved post links and reading history, not draft text or the userscript code. Both download formats contain the same JSON backup data. To restore pasted text, paste it into the box, select Restore from pasted text and tap Restore backup.');

    const maintenance=make('div',null,'wpe-actions');
    maintenance.append(
        button('Clear reading history',clearReadingHistory),
        button('Restore defaults',()=>{
            if(!confirm('Reset main-suite settings and user lists? Saved posts, reading history and interface settings will remain.'))return;
            if(saveSettings(defaults,'original'))location.reload();
        })
    );
    box.append(maintenance);
    note('Reading history and drafts are stored locally. Finish any reply drafts before saving, blocking, unblocking or importing settings.');

    const closeSettings=button('Close settings',()=>{panel.hidden=true;});
    closeSettings.classList.add('wpe-footer-close');
    box.append(closeSettings);

    panel.append(box);

    panel.addEventListener('click',e=>{
        if(e.target===panel)panel.hidden=true;
    });

    if(s.nav){
        bar.append(
            button('↑',()=>window.scrollTo({top:0,behavior:'smooth'})),
            button('↓',()=>window.scrollTo({
                top:document.documentElement.scrollHeight,
                behavior:'smooth'
            }))
        );
    }

    bar.append(button('⚙ mWP',()=>{
        panel.hidden=!panel.hidden;
    }));

    bar.lastElementChild.classList.add('wpu-launch');
    document.body.append(bar,panel);
    wpUpdateDot();

    categorise(box);
    const backupSection=backupHeading.closest('details');
    if(backupSection){
        const footer=make('div',null,'wpe-footer');
        box.insertBefore(footer,backupSection);
        footer.append(closeSettings,backupSection);
    }
    startIntegratedSwipe();
}

// ==========================================
// UNIFIED PERFORMANCE SCHEDULER
// ==========================================

let scanTimer=0;
let observer;
let started=false;

const observeOptions={
    childList:true,
    subtree:true,
    characterData:true
};

function run(){
    if(!document.body)return;

    menu();

    if(s.block||s.favourites||s.quickButtons||s.ownHighlight){
        processUsers();
    }

    if(s.quotes)hideQuotes();
    if(s.ownQuotes)highlightOwnQuotes();
    if(s.emoji)convertEmojis();

    if(s.youtube||s.images||s.imgur)processMedia();

    processUncensored();

    applyModern();
    navigation();
    header();

    for(const post of $$('.reply')){
        enhancePost(post);
    }

    backState();
    addPinControls();
    compactThreadActions();
    applyReading();
    attachDraft();
}

function scan(){
    if(!document.body)return;

    observer?.disconnect();

    try{
        run();
    }finally{
        observer?.observe(document.body,observeOptions);
    }
}

function schedule(){
    if(!started||scanTimer)return;

    scanTimer=setTimeout(()=>{
        scanTimer=0;
        scan();
    },100);
}

function relevantMutation(r){
    const e=r.target.nodeType===1?r.target:r.target.parentElement;

    if(e?.closest(
        '#wpe-panel,#wpe-controls,#wpm-nav,#wpm-saved,#wpm-head,#wpr-resume,#wph-dashboard,#wph-thread-pin,#wpd-toolbar,.wpx-actions,.wpe-media,.wpm-toolbar,.wpe-quick-users,.wpe-block-placeholder'
    ))return false;

    if(e?.closest('.reply,tr,li'))return true;

    return [...r.addedNodes].some(n=>
        n.nodeType===1&&(
            n.matches('.reply,tr,li,textarea,#replies,#replylist')||
            n.querySelector('.reply,tr,li,textarea,#replies,#replylist')
        )
    );
}

// ==========================================
// START WHIRLPOOL+ 3.1
// ==========================================

function start(){
    if(started)return;

    started=true;

    observer=new MutationObserver(records=>{
        if(records.some(relevantMutation))schedule();
    });

    scan();

    quoteEvents();
    readingEvents();
    reloadEvents();
    dashboardStart();

    document.addEventListener('focusin',typing);
    document.addEventListener('focusout',()=>setTimeout(typing,0));
    document.addEventListener('change',schedule,true);

    window.addEventListener('load',schedule);
    window.addEventListener('pageshow',schedule);

    document.addEventListener('visibilitychange',()=>{
        if(!document.hidden)schedule();
    });
}

if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',start,{once:true});
}else{
    start();
}

})();

// ===== Compact User Headers 1.0 =====
(function () {
    'use strict';
    if (window.__wpCompactUsers) return;
    window.__wpCompactUsers = true;
    const $ = (s, e = document) => e.querySelector(s);
    const $$ = (s, e = document) => [...e.querySelectorAll(s)];
    const style = document.createElement('style');
    style.textContent = `
        html body .reply .replyuser,
        html body .reply .replyuser-inner {
            padding-top:3px!important; padding-bottom:3px!important;
            min-height:0!important; height:auto!important;
        }
        html body .reply .wpcu-row {
            display:flex!important; align-items:center!important; flex-wrap:wrap!important;
            gap:5px!important; padding:0!important; margin:0!important;
            min-height:0!important; line-height:1.25!important;
        }
        html body .reply .wpcu-row .wpm-avatar {
            width:24px!important; height:24px!important; min-width:24px!important;
            margin:0!important; padding:0!important; font-size:11px!important; flex-shrink:0!important;
        }
        html body .reply .wpcu-row > a {
            font-size:14px!important; line-height:1.2!important; padding:0!important;
            margin:0!important; float:none!important; width:auto!important; overflow-wrap:anywhere!important;
        }
        html body .reply .wpcu-row .wpe-quick-users {
            display:inline-flex!important; align-items:center!important; flex-wrap:wrap!important;
            gap:4px!important; padding:0!important; margin:0!important; min-height:0!important;
            min-width:0!important; float:none!important;
        }
        html body .reply .wpe-quick-users button {
            font-size:10px!important; font-weight:500!important; line-height:1.2!important;
            padding:3px 5px!important; margin:0!important; min-height:0!important;
            min-width:0!important; height:auto!important; border-radius:5px!important; white-space:nowrap!important;
        }
        html body .reply .wpe-quoted-you-badge,
        html body .reply .wpe-blocked-badge {
            font-size:10px!important; padding:3px 5px!important; margin:0!important;
        }
        html body .reply .wpcu-rank { display:none!important; }
    `;
    (document.head || document.documentElement).appendChild(style);
    function hideRank(header) {
        const pattern = /^(?:Whirlpool(?: Forums?)? (?:Addict|Enthusiast|Regular|Member|Newbie|Participant)|Forum (?:Regular|Member|Participant)|Participant)$/i;
        const walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT);
        const matches = [];
        let text;
        while ((text = walker.nextNode())) {
            const parent = text.parentElement;
            if (!parent) continue;
            if (parent.closest('a,button,.wpcu-row,.wpcu-rank,.wpe-quick-users,.wpm-avatar')) continue;
            if (pattern.test(text.nodeValue.trim())) matches.push(text);
        }
        for (const text of matches) {
            const parent = text.parentElement;
            if (!parent) continue;
            if (parent !== header && parent.textContent.trim() === text.nodeValue.trim() && !parent.querySelector('a,button,img,svg')) {
                parent.classList.add('wpcu-rank');
            } else {
                const span = document.createElement('span');
                span.className = 'wpcu-rank';
                parent.insertBefore(span, text);
                span.appendChild(text);
            }
        }
    }
    function compact(post) {
        const header = $('.replyuser', post) || $('.replyuser-inner', post);
        if (!header) return;
        hideRank(header);
        const author = $$('a[href]', header).find(a => /\/user\/\d+\/?$/.test(a.pathname));
        if (!author) return;
        let row = author.closest('.wpcu-row');
        if (!row) {
            row = document.createElement('span');
            row.className = 'wpcu-row';
            author.before(row);
            row.appendChild(author);
        }
        const avatar = $('.wpm-avatar', header);
        if (avatar && avatar.parentElement !== row) row.prepend(avatar);
        const controls = $('.wpe-quick-users', header);
        if (controls && controls.parentElement !== row) row.appendChild(controls);
    }
    function scan() { for (const post of $$('.reply')) compact(post); }
    function start() {
        let queued = false;
        function schedule() {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; scan(); });
        }
        new MutationObserver(records => {
            const relevant = records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (
                n.matches('.reply,.replyuser,.replyuser-inner,.wpe-quick-users,.wpm-avatar') ||
                n.querySelector('.reply,.replyuser,.wpe-quick-users,.wpm-avatar'))));
            if (relevant) schedule();
        }).observe(document.body, { childList:true, subtree:true });
        schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
    else start();
})();

// ===== Modern Aura 1.0 =====
(function () {
    'use strict';

    if (!wpLayoutEnabled('modernAura')||window.__wpModernAura) return;
    window.__wpModernAura = true;

    const $ = (s, e = document) =>
        e.querySelector(s);

    const $$ = (s, e = document) =>
        [...e.querySelectorAll(s)];

    const faces = [
        ':(', ':|', ':)', ':D', ':?'
    ];

    const busy = new WeakSet();

    // =====================================
    // COMPACT AURA APPEARANCE
    // =====================================

    const style = document.createElement('style');

    style.textContent = `

        html body .reply .wpa-controls {
            display:inline-flex!important;
            align-items:center!important;
            flex-wrap:nowrap!important;
            gap:5px!important;
            margin:0 0 0 auto!important;
            padding:0 3px!important;
            white-space:nowrap!important;
            vertical-align:middle!important;
            line-height:1!important;
        }

        html body .reply .wpa-controls button {
            display:inline-flex!important;
            align-items:center!important;
            justify-content:center!important;
            background:transparent!important;
            border:0!important;
            box-shadow:none!important;
            padding:2px!important;
            margin:0!important;
            min-width:0!important;
            min-height:0!important;
            height:auto!important;
            color:inherit!important;
            font:500 10px/1.2
                system-ui,sans-serif!important;
            cursor:pointer!important;
            opacity:.7;
        }

        html body .reply .wpa-controls svg {
            width:13px!important;
            height:13px!important;
            fill:none;
            stroke:currentColor;
            stroke-width:1.8;
            stroke-linecap:round;
            stroke-linejoin:round;
        }

        html body .reply .wpa-up.wpa-selected {
            color:#22a65a!important;
            opacity:1!important;
        }

        html body .reply .wpa-down.wpa-selected {
            color:#dc5555!important;
            opacity:1!important;
        }

        html body .reply .wpa-selected svg {
            fill:currentColor;
            fill-opacity:.2;
        }

        html body .reply .wpa-header:not(.wpa-open)
        .wpa-native {
            display:none!important;
        }

    `;

    (document.head || document.documentElement)
        .appendChild(style);

    // =====================================
    // IDENTIFY NATIVE AURA CONTROLS
    // =====================================

    function faceOf(e) {

        const values = [
            e.textContent,
            e.value,
            e.getAttribute('alt'),
            e.getAttribute('title'),
            e.getAttribute('aria-label')
        ];

        return values.map(v =>
            String(v || '').trim()
        ).find(v => faces.includes(v));
    }

    function nativeControls(header) {

        const result = [];

        for (const e of $$(
            'a,button,input,span,div,img,' +
            '[onclick],[role="button"]',
            header
        )) {

            if (e.closest(
                '.wpa-controls,.wpe-quick-users,' +
                '.wpm-avatar'
            )) continue;

            const face = faceOf(e);

            if (!face) continue;

            const parent = e.closest(
                'a,button,[onclick],[role="button"]'
            );

            const target = parent &&
                header.contains(parent)
                ? parent : e;

            if (target.matches('a[href*="/user/"]'))
                continue;

            if (result.some(x => x.el === target))
                continue;

            result.push({
                el: target,
                face
            });
        }

        return result.filter(x =>
            !result.some(y =>
                x !== y &&
                x.face === y.face &&
                x.el.contains(y.el)
            )
        );
    }

    function visible(e) {

        return e.getClientRects().length &&
            getComputedStyle(e).visibility !== 'hidden';
    }

    function visibleControls(header) {

        return nativeControls(header)
            .filter(x => visible(x.el));
    }

    // =====================================
    // NATIVE VOTE STATUS
    // =====================================

    function updateStatus(header) {

        const controls = $('.wpa-controls', header);

        if (!controls) return;

        const wasOpen =
            header.classList.contains('wpa-open');

        header.classList.add('wpa-open');

        const native = visibleControls(header);

        const selected = native.length === 1
            ? native[0]
            : native.find(x =>
                x.el.matches(
                    '.selected,.current,.active,' +
                    '[aria-pressed="true"],' +
                    '[aria-selected="true"]'
                )
            );

        $('.wpa-up', controls).classList.toggle(
            'wpa-selected',
            selected?.face === ':D'
        );

        $('.wpa-down', controls).classList.toggle(
            'wpa-selected',
            selected?.face === ':('
        );

        if (!wasOpen) {
            header.classList.remove('wpa-open');
        }
    }

    // =====================================
    // OPEN ORIGINAL VOTING MENU
    // =====================================

    function openNative(header) {

        header.classList.add('wpa-open');

        const native = visibleControls(header);

        if (native.length === 1) {
            native[0].el.click();
        }
    }

    // =====================================
    // STRONG APPROVAL / DISAPPROVAL
    // =====================================

    function vote(header, face) {

        if (busy.has(header)) return;

        busy.add(header);

        openNative(header);

        let attempts = 0;

        function finish() {

            busy.delete(header);

            setTimeout(() => {

                updateStatus(header);

                header.classList.remove(
                    'wpa-open'
                );

            }, 350);

            setTimeout(() =>
                updateStatus(header), 1000
            );
        }

        function select() {

            const options = visibleControls(header);

            const target = options.find(
                x => x.face === face
            );

            if (options.length > 1 && target) {

                // Use Whirlpool's own vote handler.

                target.el.click();

                finish();

                return;
            }

            if (++attempts < 15) {

                setTimeout(select, 80);

            } else {

                // Leave the original menu visible
                // if automatic detection fails.

                busy.delete(header);
            }
        }

        select();
    }

    // =====================================
    // SMALL VECTOR THUMB ICONS
    // =====================================

    function thumb(down) {

        const svg = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg'
        );

        svg.setAttribute('viewBox', '0 0 24 24');

        if (down) {
            svg.style.transform = 'rotate(180deg)';
        }

        const path = document.createElementNS(
            svg.namespaceURI, 'path'
        );

        path.setAttribute('d',
            'M7 10v10H3V10z ' +
            'M7 11l5-8c3 0 3 3 2 7h6' +
            'c1 0 2 1 1.7 2.3l-2 7' +
            'c-.2 1-1 1.7-2 1.7H7'
        );

        svg.appendChild(path);

        return svg;
    }

    function button(label, fn, cls) {

        const b = document.createElement('button');

        b.type = 'button';
        b.className = cls || '';
        b.title = label;

        b.setAttribute('aria-label', label);

        b.addEventListener('click', e => {

            e.preventDefault();
            e.stopPropagation();

            fn();
        });

        return b;
    }

    // =====================================
    // ADD COMPACT AURA INTERFACE
    // =====================================

    function enhance(post) {

        const header =
            $('.replyuser', post) ||
            $('.replyuser-inner', post);

        if (!header) return;

        const native = nativeControls(header);

        if (!native.length) return;

        header.classList.add('wpa-header');

        for (const item of native) {

            if (!item.el.classList.contains(
                'wpa-native'
            )) {
                item.el.classList.add('wpa-native');
            }
        }

        if (!$('.wpa-controls', header)) {

            const wrap =
                document.createElement('span');

            wrap.className = 'wpa-controls';

            const label = button(
                'Show original Aura options',
                () => {

                    if (header.classList.contains(
                        'wpa-open'
                    )) {

                        header.classList.remove(
                            'wpa-open'
                        );

                    } else {

                        openNative(header);
                    }
                }
            );

            label.textContent = 'Aura';

            const up = button(
                'Strong approval',
                () => vote(header, ':D'),
                'wpa-up'
            );

            up.appendChild(thumb(false));

            const down = button(
                'Strong disapproval',
                () => vote(header, ':('),
                'wpa-down'
            );

            down.appendChild(thumb(true));

            wrap.append(label, up, down);

            const row =
                $('.wpcu-row', header) ||
                $('.replyuser-inner', header) ||
                header;

            row.appendChild(wrap);
        }

        updateStatus(header);
    }

    // =====================================
    // LIGHTWEIGHT PAGE OBSERVER
    // =====================================

    function start() {

        let queued = false;

        function scan() {

            queued = false;

            for (const post of $$('.reply')) {
                enhance(post);
            }
        }

        function schedule() {

            if (queued) return;

            queued = true;

            requestAnimationFrame(scan);
        }

        new MutationObserver(records => {

            if (records.some(r =>

                r.target.parentElement?.closest(
                    '.replyuser,.replyuser-inner'
                ) ||

                [...r.addedNodes].some(n =>

                    n.nodeType === 1 &&

                    (
                        n.matches('.reply,.replyuser') ||
                        n.querySelector('.reply,.replyuser')
                    )
                )

            )) schedule();

        }).observe(document.body, {
            childList:true,
            subtree:true,
            characterData:true
        });

        schedule();
    }

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            start,
            { once:true }
        );

    } else {

        start();
    }

})();

// ===== Multi-Quote 1.1 =====
(function () {
    'use strict';
    if (window.__wpMultiQuote) return;
    window.__wpMultiQuote = true;
    const KEY = 'wpMultiQuote_v1';
    const TRANSFER = 'wpMultiQuoteTransfer_v1';
    const url = new URL(location.href);
    const action = url.searchParams.get('action');
    const replyID = url.searchParams.get('r');
    const thread = url.pathname.match(/^\/thread\/([^/]+)\/?$/)?.[1];
    const $ = (s, e = document) => e.querySelector(s);
    const $$ = (s, e = document) => [...e.querySelectorAll(s)];
    function read(key, storage) {
        try { return JSON.parse(storage.getItem(key) || 'null'); } catch { return null; }
    }
    function write(key, value, storage) {
        try {
            if (value === null) storage.removeItem(key);
            else storage.setItem(key, JSON.stringify(value));
            return true;
        } catch { return false; }
    }
    function items() {
        const d = read(KEY, sessionStorage);
        return d?.thread === thread && Array.isArray(d.items) ? d.items : [];
    }
    function button(text, fn) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = text;
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); });
        return b;
    }
    const style = document.createElement('style');
    style.textContent = `
        html body .wpq-multi {
            display:inline!important; background:transparent!important; border:0!important;
            box-shadow:none!important; padding:0!important; margin:0 0 0 5px!important;
            min-height:0!important; min-width:0!important; font:inherit!important;
            color:var(--wpm-local-accent,var(--wpm-accent,inherit))!important;
            white-space:nowrap!important; cursor:pointer!important;
        }
        html body .wpq-multi[aria-pressed=true] { color:#b89449!important; font-weight:700!important; }
        html body .reply.wpe-collapsed .wpq-multi,
        html body .reply.wpe-block-hidden .wpq-multi { display:none!important; }
        #wpq-basket {
            position:fixed!important; bottom:12px; left:10px; z-index:2147482995;
            display:flex; align-items:center; gap:4px; background:#202020!important;
            border:1px solid #d4b47780; border-radius:9px; padding:3px 6px;
        }
        html.wpm-nav #wpq-basket { bottom:49px; }
        #wpq-basket[hidden], html.wpq-selecting #wpq-basket,
        html.wpm-typing #wpq-basket, html.wph-open #wpq-basket,
        html:has(#wpe-panel:not([hidden])) #wpq-basket { display:none!important; }
        #wpq-basket button, #wpq-insert button {
            background:transparent!important; border:0!important; color:#d4b477!important;
            font:600 12px system-ui,sans-serif!important; padding:7px!important; cursor:pointer;
        }
    `;
    (document.head || document.documentElement).append(style);
    function getPost(post) {
        const author = $$('.replyuser a[href],.replyuser-inner a[href]', post).find(a => /\/user\/\d+\/?$/.test(a.pathname));
        const body = $('.replytext', post);
        const reply = $$('a[href]', post).find(a => {
            const u = new URL(a.href);
            return u.origin === location.origin && u.searchParams.get('action') === 'reply' && /^\d+$/.test(u.searchParams.get('r') || '');
        });
        if (!author || !body || !reply) return null;
        return { id:new URL(reply.href).searchParams.get('r'), author:author.textContent.replace(/⭐/g, '').trim().replace(/\s+/g, ' '), reply:reply.href, body };
    }
    function quoteText(body) {
        const copy = body.cloneNode(true);
        $$('.reference,.wcrep1,.wcrep2,blockquote,.wpe-media,button,script,style,[hidden],[class*="spoiler" i]', copy).forEach(e => e.remove());
        $$('br', copy).forEach(e => e.replaceWith('\n'));
        $$('p,div,li', copy).forEach(e => e.append('\n'));
        return copy.textContent.replace(/\n{3,}/g, '\n\n').trim();
    }
    function toggle(item) {
        let list = items();
        if (list.some(q => q.id === item.id)) list = list.filter(q => q.id !== item.id);
        else {
            const text = quoteText(item.body);
            if (!text) return;
            list.push({id:item.id, author:item.author, reply:item.reply, text});
        }
        if (write(KEY, {thread, items:list}, sessionStorage)) refresh();
        else alert('Unable to store selected quotes.');
    }
    function openReply() {
        const list = items();
        if (!list.length) return;
        const transfer = {thread, items:list, target:list[0].id, time:Date.now()};
        const a = write(TRANSFER, transfer, sessionStorage);
        const b = write(TRANSFER, transfer, localStorage);
        if (!a && !b) { alert('Unable to transfer quotes.'); return; }
        location.assign(list[0].reply);
    }
    function refresh() {
        const list = items();
        for (const b of $$('.wpq-multi')) {
            const on = list.some(q => q.id === b.dataset.quoteId);
            b.setAttribute('aria-pressed', String(on));
            const label = on ? '✓ quote' : '+ quote';
            if (b.textContent !== label) b.textContent = label;
        }
        let bar = $('#wpq-basket');
        if (!bar) {
            bar = document.createElement('div'); bar.id = 'wpq-basket';
            const go = button('', openReply); go.id = 'wpq-basket-reply';
            const clear = button('✕', () => { write(KEY, null, sessionStorage); refresh(); });
            bar.append(go, clear); document.body.append(bar);
        }
        bar.hidden = !list.length;
        const label = 'Reply with ' + list.length + (list.length === 1 ? ' quote' : ' quotes');
        const go = $('#wpq-basket-reply');
        if (go.textContent !== label) go.textContent = label;
    }
    function scanPosts() {
        for (const post of $$('.reply')) {
            if ($('.wpq-multi', post) || post.matches('.wpe-collapsed,.wpe-block-hidden')) continue;
            const footer = $('.replytools', post);
            const item = getPost(post);
            if (!footer || !item) continue;
            const b = button('+ quote', () => toggle(item));
            b.className = 'wpq-multi'; b.dataset.quoteId = item.id;
            const anchor = $('.wpm-share', footer) || $$('a', footer).find(a => /^url$/i.test(a.textContent.trim()));
            if (anchor) anchor.after(b); else footer.append(b);
        }
        refresh();
    }
    function findEditor() {
        const fields = $$('textarea').filter(e => {
            if (e.disabled || e.readOnly || !e.getClientRects().length || e.closest('#wpe-panel,#wph-dashboard,#wpm-saved,.reply')) return false;
            const marker = [e.id,e.name,e.placeholder].join(' ');
            return !/quotify|external quotes|search|preview|herring|report/i.test(marker);
        });
        const draftEditor = fields.find(e => e.nextElementSibling?.id === 'wpd-toolbar');
        if (draftEditor) return draftEditor;
        const replyFields = fields.filter(e => {
            const form = e.form || e.closest('form');
            if (!form) return false;
            return $$('button,input', form).some(b => /^post reply$/i.test((b.value || b.textContent || '').trim()));
        });
        const candidates = replyFields.length ? replyFields : fields;
        candidates.sort((a,b) => {
            const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
            return y.width * y.height - x.width * x.height;
        });
        const editor = candidates[0];
        if (!editor) return null;
        if (editor.getBoundingClientRect().height < 90) return null;
        return editor;
    }
    let inserted = false;
    function pendingQuotes() {
        const valid = d => d && Array.isArray(d.items) && d.items.length && Date.now() - d.time < 900000;
        const session = read(TRANSFER, sessionStorage);
        if (valid(session) && ((action === 'reply' && session.target === replyID) || (!action && thread && session.thread === thread))) return session;
        const local = read(TRANSFER, localStorage);
        if (valid(local) && action === 'reply' && local.target === replyID) return local;
        return null;
    }
    function clearTransfer() {
        write(KEY, null, sessionStorage);
        write(TRANSFER, null, sessionStorage);
        write(TRANSFER, null, localStorage);
    }
    function insertQuotes() {
        if (inserted) return;
        const data = pendingQuotes();
        if (!data) return;
        const editor = findEditor();
        if (!editor) return;
        const text = data.items.map(q => {
            const quote = q.text.split('\n').filter(line => line.trim()).map(line => '> ' + line).join('\n');
            return '@' + q.id + ' ' + q.author + '\n' + quote;
        }).join('\n\n');
        function insert() {
            if (inserted) return;
            const separator = editor.value.trim() ? '\n\n' : '';
            editor.value += separator + text + '\n\n';
            inserted = true;
            for (const name of ['input','change','keyup']) editor.dispatchEvent(new Event(name, {bubbles:true}));
            editor.setSelectionRange(editor.value.length, editor.value.length);
            clearTransfer();
            $('#wpq-insert')?.remove(); $('#wpq-basket')?.remove();
        }
        if (!editor.value.trim()) { insert(); return; }
        if ($('#wpq-insert')) return;
        const bar = document.createElement('div'); bar.id = 'wpq-insert';
        bar.append(button('Append ' + data.items.length + ' quotes', insert));
        bar.append(button('Cancel', () => { clearTransfer(); bar.remove(); }));
        editor.before(bar);
    }
    function start() {
        if (pendingQuotes()) {
            insertQuotes();
            for (const delay of [250,500,1000,2000,4000]) setTimeout(insertQuotes, delay);
            return;
        }
        if (!thread || action) return;
        let queued = false;
        function schedule() {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; scanPosts(); });
        }
        new MutationObserver(records => {
            if (records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches('.reply,.replytools') || n.querySelector('.reply,.replytools'))))) schedule();
        }).observe(document.body, {childList:true, subtree:true});
        schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
    else start();
})();

// ===== Swipe Navigation 1.2 =====
if (wpLayoutEnabled('swipePages')&&location.pathname.startsWith('/thread/')) {
(function () {
    'use strict';

    if (window.__wpSwipe) return;
    window.__wpSwipe = true;

    const MIN_SWIPE = 100;
    const MAX_VERTICAL = 60;
    const DIRECTION_RATIO = 2.2;
    const MAX_TIME = 650;
    const EDGE_MARGIN = 28;

    const KEY = 'wpSwipeLanding_v2';

    const $ = s => document.querySelector(s);
    const $$ = s => [...document.querySelectorAll(s)];

    if (new URL(location.href)
        .searchParams.has('action')) return;

    let gesture = null;
    let navigating = false;

    // =====================================
    // DESTINATION IDENTIFICATION
    // =====================================

    function pageKey(value) {

        const u = new URL(value, location.href);

        return u.pathname.replace(/\/$/, '') +
            '?p=' + (u.searchParams.get('p') || '1');
    }

    function prepareLanding(href, direction) {

        const target = new URL(href);

        const position = direction === 1
            ? 'first' : 'last';

        const data = JSON.stringify({
            page: pageKey(target.href),
            position,
            time: Date.now()
        });

        try {
            sessionStorage.setItem(KEY, data);
        } catch {}

        try {
            localStorage.setItem(KEY, data);
        } catch {}

        // Carry the instruction in the URL itself.

        target.hash = 'wp-swipe-' + position;

        return target.href;
    }

    // =====================================
    // RECOVER LANDING INSTRUCTION
    // =====================================

    function getLanding() {

        if (location.hash === '#wp-swipe-first')
            return 'first';

        if (location.hash === '#wp-swipe-last')
            return 'last';

        for (const storage of [
            sessionStorage, localStorage
        ]) {

            try {

                const data = JSON.parse(
                    storage.getItem(KEY) || 'null'
                );

                if (
                    data &&
                    data.page === pageKey(location.href) &&
                    Date.now() - data.time < 30000 &&
                    ['first', 'last'].includes(data.position)
                ) {
                    return data.position;
                }

            } catch {}
        }

        return null;
    }

    function clearLanding() {

        try {
            sessionStorage.removeItem(KEY);
        } catch {}

        try {
            localStorage.removeItem(KEY);
        } catch {}

        if (/^#wp-swipe-(first|last)$/.test(location.hash)) {

            try {

                history.replaceState(
                    history.state,
                    '',
                    location.pathname + location.search
                );

            } catch {}
        }
    }

    // =====================================
    // SCROLL DIRECTLY TO FIRST OR LAST POST
    // =====================================

    function restoreLanding() {

        const position = getLanding();

        if (!position) return;

        let cancelled = false;
        let timers = [];

        const oldRestoration =
            history.scrollRestoration;

        try {
            history.scrollRestoration = 'manual';
        } catch {}

        function jump() {

            if (cancelled) return;

            const posts = $$('.reply').filter(p =>

                p.getClientRects().length &&

                !p.matches('.wpe-block-hidden') &&

                !p.parentElement.closest('.reply') &&

                p.querySelector('.replytext')
            );

            if (!posts.length) return;

            const post = position === 'first'
                ? posts[0]
                : posts[posts.length - 1];

            const nav = $('#wpm-nav');

            const navHeight =
                nav && nav.getClientRects().length
                    ? nav.getBoundingClientRect().height
                    : 0;

            const oldTop =
                post.style.scrollMarginTop;

            const oldBottom =
                post.style.scrollMarginBottom;

            post.style.scrollMarginTop = '4px';

            post.style.scrollMarginBottom =
                (navHeight + 4) + 'px';

            post.scrollIntoView({

                behavior: 'instant',

                block: position === 'first'
                    ? 'start' : 'end',

                inline: 'nearest'
            });

            post.style.scrollMarginTop = oldTop;
            post.style.scrollMarginBottom = oldBottom;

            clearLanding();
        }

        function cancel(e) {

            if (e && !e.isTrusted) return;

            cancelled = true;

            timers.forEach(clearTimeout);

            clearLanding();

            try {

                history.scrollRestoration =
                    oldRestoration;

            } catch {}

            for (const name of [
                'touchstart',
                'pointerdown',
                'wheel',
                'keydown'
            ]) {

                window.removeEventListener(
                    name, cancel, true
                );
            }

            window.removeEventListener('load', jump);
        }

        // Stop adjusting as soon as you interact.

        for (const name of [
            'touchstart',
            'pointerdown',
            'wheel',
            'keydown'
        ]) {

            window.addEventListener(
                name, cancel,
                {
                    capture: true,
                    passive: true
                }
            );
        }

        // Reapply after Whirlpool and mWP
        // have finished changing the layout.

        for (const delay of [
            0, 50, 150, 300, 600,
            1000, 1500, 2200, 3000, 4000
        ]) {

            timers.push(setTimeout(jump, delay));
        }

        window.addEventListener(
            'load', jump, { once: true }
        );

        timers.push(setTimeout(cancel, 4500));
    }

    // =====================================
    // PAGINATION
    // =====================================

    function pageNumber(value) {

        const u = new URL(value, location.href);

        if (
            u.origin !== location.origin ||

            u.pathname.replace(/\/$/, '') !==
                location.pathname.replace(/\/$/, '') ||

            u.searchParams.has('action') ||

            u.searchParams.has('r') ||

            u.hash
        ) return null;

        const p = u.searchParams.get('p');

        if (p === null) {
            return u.search ? null : 1;
        }

        return /^\d+$/.test(p) && Number(p) > 0
            ? Number(p) : null;
    }

    function paginationLinks() {

        return $$('a[href]').filter(a => {

            if (a.closest(
                '.reply,#wpe-panel,#wpm-nav,' +
                '#wph-dashboard,#wpm-saved'
            )) return false;

            if (!a.getClientRects().length)
                return false;

            const p = pageNumber(a.href);
            const label = a.textContent.trim();

            return p !== null &&
                /^\d+$/.test(label) &&
                Number(label) === p;
        });
    }

    function currentPage(links) {

        const url = new URL(location.href);
        const p = url.searchParams.get('p');

        if (/^\d+$/.test(p || '')) {
            return Number(p);
        }

        const containers = new Set(
            links.map(a => a.parentElement)
        );

        for (const container of containers) {

            for (const e of container.querySelectorAll(
                '[aria-current="page"],' +
                '.current,.selected,.active'
            )) {

                const label = e.textContent.trim();

                if (/^\d+$/.test(label)) {
                    return Number(label);
                }
            }
        }

        if (url.search || url.hash) return null;

        return 1;
    }

    // =====================================
    // GESTURE PROTECTION
    // =====================================

    function blocked() {

        const root = document.documentElement;

        return (
            root.classList.contains('wpm-typing') ||
            root.classList.contains('wpq-selecting') ||
            root.classList.contains('wph-open') ||
            !!$('#wpe-panel:not([hidden])') ||
            !!$('dialog[open]') ||
            !!$('textarea:focus,input:focus,[contenteditable]:focus') ||
            !!window.getSelection()?.toString()
        );
    }

    function toast(text) {

        const e = document.createElement('div');

        e.textContent = text;

        e.style.cssText = `
            position:fixed;
            top:50%;
            left:50%;
            transform:translate(-50%,-50%);
            background:#202020ed;
            color:#d4b477;
            border:1px solid #d4b47755;
            border-radius:12px;
            padding:12px 18px;
            font:600 14px system-ui,sans-serif;
            z-index:2147483640;
            pointer-events:none;
            white-space:nowrap;
        `;

        document.body.append(e);

        setTimeout(() => e.remove(), 700);
    }

    function changePage(direction) {

        if (navigating) return;

        const links = paginationLinks();
        const current = currentPage(links);

        if (current === null) return;

        const link = links.find(a =>
            pageNumber(a.href) === current + direction
        );

        if (!link) return;

        navigating = true;

        const destination = prepareLanding(
            link.href, direction
        );

        toast(
            direction === 1
                ? 'Next page →'
                : '← Previous page'
        );

        setTimeout(() => {
            location.assign(destination);
        }, 100);
    }

    // =====================================
    // SWIPE DETECTION
    // =====================================

    document.addEventListener('touchstart', e => {

        gesture = null;

        if (
            e.touches.length !== 1 ||
            blocked()
        ) return;

        const target = e.target;

        if (!target.closest('.reply')) return;

        if (target.closest(
            'a,button,input,textarea,select,' +
            'img,video,iframe,pre,code,table,' +
            '[contenteditable],.wpe-media'
        )) return;

        const t = e.touches[0];

        if (
            t.clientX < EDGE_MARGIN ||
            t.clientX > innerWidth - EDGE_MARGIN
        ) return;

        gesture = {
            x: t.clientX,
            y: t.clientY,
            time: performance.now()
        };

    }, { passive: true });

    document.addEventListener('touchmove', e => {

        if (!gesture) return;

        if (e.touches.length !== 1) {

            gesture = null;
            return;
        }

        const t = e.touches[0];

        const dx = Math.abs(
            t.clientX - gesture.x
        );

        const dy = Math.abs(
            t.clientY - gesture.y
        );

        if (
            dy > MAX_VERTICAL ||
            (dy > 20 && dy > dx)
        ) {
            gesture = null;
        }

    }, { passive: true });

    document.addEventListener('touchend', e => {

        const start = gesture;
        gesture = null;

        if (
            !start ||
            blocked() ||
            e.touches.length ||
            !e.changedTouches.length
        ) return;

        const t = e.changedTouches[0];

        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;

        const elapsed =
            performance.now() - start.time;

        if (
            Math.abs(dx) < MIN_SWIPE ||
            Math.abs(dy) > MAX_VERTICAL ||
            Math.abs(dx) <
                Math.abs(dy) * DIRECTION_RATIO ||
            elapsed > MAX_TIME
        ) return;

        changePage(dx < 0 ? 1 : -1);

    }, { passive: true });

    document.addEventListener('touchcancel', () => {

        gesture = null;

    }, { passive: true });

    window.addEventListener('pageshow', () => {

        navigating = false;
        gesture = null;

    });

    // =====================================
    // START
    // =====================================

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            restoreLanding,
            { once: true }
        );

    } else {

        restoreLanding();
    }

})();
}

if (location.pathname.startsWith('/thread/')) {
(function () {
    'use strict';
    if (window.__wpModernPagination) return;
    window.__wpModernPagination = true;
    const url = new URL(location.href);
    if (url.searchParams.has('action')) return;
    const path = url.pathname.replace(/\/$/, '');
    const $$ = (s, e = document) => Array.from(e.querySelectorAll(s));
    const fmt = n => n.toLocaleString();

    const style = document.createElement('style');
    style.textContent = `
html body .wpp-pagination {
    display:flex!important; align-items:center!important;
    justify-content:center!important; gap:6px!important;
    padding:4px!important; margin:4px 0!important;
    background:var(--wpm-surface,transparent)!important;
    color:var(--wpm-text,inherit)!important;
    border:1px solid #80808040!important;
    border-radius:9px!important; box-sizing:border-box!important;
}
html body .wpp-pagination button {
    display:inline-flex!important; align-items:center!important;
    justify-content:center!important; background:transparent!important;
    color:var(--wpm-accent,inherit)!important;
    border:0!important; border-radius:6px!important;
    box-shadow:none!important; padding:3px 8px!important;
    margin:0!important; min-height:27px!important;
    min-width:25px!important; font:600 20px/1 system-ui,sans-serif!important;
}
html body .wpp-pagination .wpp-current {
    font:600 13px/1.2 system-ui,sans-serif!important;
    color:var(--wpm-text,inherit)!important;
    border:1px solid #80808055!important;
    padding:5px 12px!important; white-space:nowrap!important;
}
html body .wpp-native {
    position:absolute!important; width:1px!important; height:1px!important;
    min-height:0!important; min-width:0!important; overflow:hidden!important;
    clip-path:inset(50%)!important; padding:0!important; margin:0!important;
    border:0!important; pointer-events:none!important;
}
html body #wpp-slider-dialog {
    width:min(78vw,280px)!important; max-width:calc(100vw - 24px)!important;
    box-sizing:border-box!important; padding:12px!important;
    margin:auto!important; border:1px solid #80808066!important;
    border-radius:12px!important; background:var(--wpm-surface,#202020)!important;
    color:var(--wpm-text,#eeeeee)!important;
    font:13px/1.2 system-ui,sans-serif!important; text-align:center!important;
}
html body #wpp-slider-dialog:not([open]) {display:none!important;}
html body #wpp-slider-dialog[open] {display:block!important;}
#wpp-slider-dialog::backdrop {background:#0009;}
html body #wpp-slider-dialog * {box-sizing:border-box!important;}
html body #wpp-slider-dialog h3 {
    font:600 13px/1.2 system-ui,sans-serif!important;
    color:inherit!important; margin:0 0 8px!important; padding:0!important;
}
html body #wpp-slider-number {
    font:700 21px/1.2 system-ui,sans-serif!important;
    margin:0 0 9px!important; font-variant-numeric:tabular-nums;
}
html body #wpp-slider-dialog .wpp-slider-row,
html body #wpp-slider-dialog .wpp-slider-actions {
    display:flex!important; align-items:center!important;
    gap:7px!important; width:100%!important; margin:0!important;
    padding:0!important; min-width:0!important;
}
html body #wpp-slider-dialog .wpp-slider-actions {margin-top:10px!important;}
html body #wpp-slider-dialog button {
    display:inline-flex!important; align-items:center!important;
    justify-content:center!important; background:transparent!important;
    color:inherit!important; border:1px solid #80808066!important;
    border-radius:7px!important; padding:5px!important;
    margin:0!important; min-width:0!important; min-height:28px!important;
    height:auto!important; font:600 12px/1.2 system-ui,sans-serif!important;
    white-space:nowrap!important; cursor:pointer!important;
}
html body #wpp-slider-dialog .wpp-slider-row button {flex:0 0 32px!important;}
html body #wpp-slider-range {
    display:block!important; flex:1 1 0!important; width:0!important;
    min-width:0!important; height:24px!important; padding:0!important;
    margin:0!important; direction:ltr!important;
    accent-color:var(--wpm-accent,#d4b477);
}
html body #wpp-slider-go {flex:1 1 0!important; width:auto!important; white-space:normal!important;}
html body #wpp-slider-cancel {flex:0 0 auto!important; width:auto!important; padding:5px 10px!important;}
html body .wpp-pagination button:disabled,
html body #wpp-slider-dialog button:disabled {opacity:.3!important;}
`;


    function make(tag, text, cls) {
        const e = document.createElement(tag);
        if (text != null) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    }
    function button(text, title, fn, disabled = false) {
        const b = make('button', text);
        b.type = 'button'; b.title = title; b.disabled = disabled;
        b.setAttribute('aria-label', title);
        b.addEventListener('click', e => {
            e.preventDefault(); e.stopPropagation(); fn();
        });
        return b;
    }
    function pageNumber(a) {
        try {
            const u = new URL(a.href);
            if (u.origin !== location.origin ||
                u.pathname.replace(/\/$/, '') !== path ||
                u.searchParams.has('action') || u.searchParams.has('r') || u.hash) return null;
            const label = a.textContent.trim();
            const raw = u.searchParams.get('p');
            if (raw !== null && !/^\d+$/.test(raw)) return null;
            const p = raw === null ? 1 : Number(raw);
            if (!Number.isSafeInteger(p) || p < 1) return null;
            if (/^\d+$/.test(label) && Number(label) === p) return p;
            if (/^first\b/i.test(label) && p === 1) return p;
            if (/^last\b/i.test(label) && raw !== null) return p;
            return null;
        } catch { return null; }
    }
    function markedPage(group) {
        for (const e of $$('[aria-current="page"],.current,.selected,.active,.currentpage,.thispage', group)) {
            if (/^\d+$/.test(e.textContent.trim())) return Number(e.textContent.trim());
        }
        const candidates = new Set();
        for (const e of $$('span,strong,b,li,em,div', group)) {
            if (!e.closest('a') && !e.querySelector('a') && /^[1-9]\d*$/.test(e.textContent.trim())) candidates.add(Number(e.textContent.trim()));
        }
        // Some native pagination variants use a bare text node for the current page.
        const walker = document.createTreeWalker(group, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const n=walker.currentNode, t=n.nodeValue.trim();
            if (!n.parentElement?.closest('a,button') && /^[1-9]\d*$/.test(t)) candidates.add(Number(t));
        }
        return candidates.size === 1 ? [...candidates][0] : null;
    }
    function goToPage(page, links) {
        const native = links.get(page);
        if (native) { location.assign(native.href); return; }
        const template = Array.from(links.values()).find(a => /^\d+$/.test(a.textContent.trim()));
        const target = new URL((template || links.values().next().value).href);
        target.searchParams.set('p', String(page));
        location.assign(target.href);
    }
    function openSlider(current, last, links) {
        document.getElementById('wpp-slider-dialog')?.remove();
        const dialog = make('dialog'); dialog.id = 'wpp-slider-dialog';
        dialog.setAttribute('aria-label', 'Jump to page');
        const number = make('div'); number.id = 'wpp-slider-number';
        const range = make('input'); range.type = 'range'; range.id = 'wpp-slider-range';
        range.min = '1'; range.max = String(last); range.step = '1'; range.value = String(current);
        range.setAttribute('aria-label', 'Select page');
        const minus = button('−', 'Previous page', () => {range.value = String(Math.max(1, Number(range.value)-1)); update();});
        const plus = button('+', 'Next page', () => {range.value = String(Math.min(last, Number(range.value)+1)); update();});
        const go = button('', 'Go to selected page', () => {const page = Number(range.value); dialog.close(); if (page !== current) goToPage(page, links);});
        go.id = 'wpp-slider-go';
        const cancel = button('Cancel', 'Cancel', () => dialog.close()); cancel.id = 'wpp-slider-cancel';
        function update() {
            const page = Number(range.value);
            number.textContent = fmt(page) + ' / ' + fmt(last);
            go.textContent = 'Go to page ' + fmt(page);
            minus.disabled = page === 1; plus.disabled = page === last;
        }
        const row = make('div', null, 'wpp-slider-row'); row.append(minus, range, plus);
        const actions = make('div', null, 'wpp-slider-actions'); actions.append(go, cancel);
        range.addEventListener('input', update);
        dialog.append(make('h3', 'Jump to page'), number, row, actions);
        dialog.addEventListener('close', () => dialog.remove());
        document.body.append(dialog); update(); dialog.showModal();
    }
    function modernise(group, current, last, links) {
        const bar = make('div', null, 'wpp-pagination');
        bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Thread pages');
        const middle = button(fmt(current) + ' / ' + fmt(last) + ' ▾', 'Jump to page', () => openSlider(current, last, links));
        middle.className = 'wpp-current';
        bar.append(button('«', 'First page', () => goToPage(1, links), current === 1),
            button('‹', 'Previous page', () => goToPage(current-1, links), current === 1), middle,
            button('›', 'Next page', () => goToPage(current+1, links), current === last),
            button('»', 'Last page', () => goToPage(last, links), current === last));
        group.before(bar); group.classList.add('wpp-native');
        group.setAttribute('aria-hidden', 'true');
        for (const a of $$('a', group)) a.tabIndex = -1;
    }
    function start() {
        if (document.querySelector('.wpp-pagination')) return true;
        const first = document.querySelector('.reply');
        if (!first) return false;
        const topSelector = '#head_pagination,#top_pagination,.headbar ul.pagination,.headbar .pagination';
        const bottomSelector = '#foot_pagination,.footbar .pagination';
        const nativeGroup = group => !group.closest('.reply,.replytext,form,.wpp-native,#wph-dashboard');
        // The header can sit outside #replies, depending on thread layout.
        const topGroups = $$(topSelector).filter(group => nativeGroup(group) &&
            !group.matches(bottomSelector) && !group.closest('.footbar') &&
            !!(group.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING) &&
            !group.parentElement?.matches('ul,ol,table,tbody,thead,tr'));
        const bottomGroups = $$(bottomSelector).filter(nativeGroup);
        const top = topGroups.find(group => group.matches('#head_pagination,#top_pagination')) || topGroups[0];
        if (!top) return false;
        const groups = [...new Set([top,...topGroups,...bottomGroups])];

        const p = url.searchParams.get('p');
        const current = (/^[1-9]\d*$/.test(p || '') ? Number(p) : null) ?? markedPage(top) ??
            groups.filter(group => group !== top).map(markedPage).find(page => page !== null) ??
            (!url.search && !url.hash ? 1 : null);
        if (!Number.isSafeInteger(current) || current < 1) return false;

        const links = new Map();
        let last = current;
        for (const group of groups) {
            for (const link of $$('a[href]', group)) {
                const page = pageNumber(link);
                if (page === null || links.has(page)) continue;
                links.set(page, link);
                last = Math.max(last, page);
            }
        }
        if (!links.size || last <= 1) return false;
        if (!style.isConnected) (document.head || document.documentElement).append(style);
        modernise(top, current, last, links);
        return true;
    }
    // Bounded retries for late-loading native header markup; never scroll or fetch.
    function startWithRetries() {
        requestAnimationFrame(start);
        for (const delay of [100,350,800,1500,2500]) setTimeout(start,delay);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded',startWithRetries,{once:true});
    } else startWithRetries();
    window.addEventListener('pageshow',start);
})();
}

(function () {
    'use strict';
    if (!/^\/user\/\d+\/?$/.test(location.pathname)) return;
    if (window.__wpUserRepliesColumn) return;
    window.__wpUserRepliesColumn = true;

    function start() {
        const style = document.createElement('style');
        style.textContent = `
            @media (orientation:portrait) {
                html body table .wpu-reply-column {
                    display:table-cell!important;
                    visibility:visible!important;
                    width:3.1em!important;
                    min-width:2.5em!important;
                    max-width:3.5em!important;
                    padding:4px 3px!important;
                    text-align:center!important;
                    vertical-align:middle!important;
                    font-size:12px!important;
                    box-sizing:border-box!important;
                    white-space:nowrap!important;
                }
                html body table .wpu-reply-heading,
                html body table .wpu-total-heading {
                    display:table-cell!important;
                    visibility:visible!important;
                    text-align:center!important;
                    vertical-align:middle!important;
                    padding:4px 2px!important;
                    box-sizing:border-box!important;
                    font-size:10px!important;
                    white-space:normal!important;
                    line-height:1.2!important;
                }
                html body table .wpu-reply-column a {
                    font-size:inherit!important;
                    white-space:nowrap!important;
                }
            }
        `;
        (document.head || document.documentElement).append(style);

        for (const table of document.querySelectorAll('table')) {
            const rows = Array.from(table.rows);
            const heading = rows.flatMap(row => Array.from(row.cells))
                .find(cell => /^userreplies$/i.test(cell.textContent.replace(/\s/g,'')));
            if (!heading) continue;
            const index = Array.from(heading.parentElement.cells)
                .slice(0,heading.cellIndex).reduce((n,cell) => n+cell.colSpan,0);
            // The native portrait header hides Total Replies even though
            // its data cells remain visible. Restore it to align all columns.
            const totalHeading = Array.from(heading.parentElement.cells)
                .find(cell => /^totalreplies$/i.test(cell.textContent.replace(/\s/g,'')));
            if (totalHeading) totalHeading.classList.add('wpu-total-heading');
            heading.classList.add('wpu-reply-column','wpu-reply-heading');
            for (const row of rows) {
                if (!Array.from(row.querySelectorAll('a[href]')).some(a =>
                    a.closest('tr') === row && a.origin === location.origin &&
                    /^\/thread\/[^/]+\/?$/.test(a.pathname))) continue;
                let col = 0;
                for (const cell of row.cells) {
                    if (col === index && cell.colSpan === 1 &&
                        /^\d[\d,.]*[kKmM]?$/.test(cell.textContent.trim())) {
                        cell.classList.add('wpu-reply-column');
                        break;
                    }
                    col += cell.colSpan;
                }
            }
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded',start,{once:true});
    } else {
        start();
    }
})();


(function () {
    'use strict';
    if (location.hostname !== 'forums.whirlpool.net.au' || !location.pathname.startsWith('/forum/')) return;
    if (window.__wpGroupSelector || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    window.__wpGroupSelector = true;

    const $ = (s, e = document) => e.querySelector(s);
    const $$ = (s, e = document) => Array.from(e.querySelectorAll(s));
    const make = (tag, text, cls) => {
        const e = document.createElement(tag);
        if (text != null) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    };
    function button(text, cls, fn) {
        const b = make('button', text, cls);
        b.type = 'button';
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); });
        return b;
    }
    const optionName = o => /^\s*[-–—]+\s*$/.test(o.textContent) || !o.textContent.trim()
        ? 'All groups' : o.textContent.trim();

    function identify() {
        for (const select of $$('select')) {
            if (select.disabled || select.multiple || select.size > 1 || select.options.length < 2 || !select.getClientRects().length) continue;
            if (select.closest('#wpe-panel,#wph-dashboard,.reply')) continue;
            let named = /^(?:groups?|group[_-]?id|forum[_-]?group)$/i.test(select.name || '') ||
                /^(?:groups?|group[_-]?id|forum[_-]?group)$/i.test(select.id || '') ||
                [...(select.labels || [])].some(l => /^\s*group\s*:?\s*$/i.test(l.textContent.trim()));
            // Also support Whirlpool's inline "Group:" label without a label element.
            for (let p = select.parentElement, i = 0; p && i < 3 && !named; p = p.parentElement, i++) {
                const copy = p.cloneNode(true);
                $$('select,button,input,script,style', copy).forEach(n => n.remove());
                named = /\bgroup\s*:/i.test(copy.textContent);
            }
            if (!named) continue;
            const scopes = [];
            for (let p = select.parentElement, i = 0; p && p !== document.body && i < 5; p = p.parentElement, i++) scopes.push(p);
            if (select.form && !scopes.includes(select.form)) scopes.push(select.form);
            for (const scope of scopes) {
                const go = $$('button,input[type="submit"],input[type="button"],input[type="image"]', scope).filter(b =>
                    /^go$/i.test((b.value || b.textContent || b.alt || '').trim()) && !b.disabled && b.getClientRects().length &&
                    (!select.form || b.form === select.form));
                if (go.length === 1 && $$('select', scope).length === 1) return {select, go:go[0]};
            }
        }
        return null;
    }

    const style = make('style');
    style.textContent = `
html body .wpg-native {display:none!important}
html body button.wpg-trigger {
    display:inline-flex!important;align-items:center!important;gap:6px!important;
    max-width:100%!important;min-height:29px!important;padding:5px 10px!important;
    margin:2px 4px!important;border:1px solid var(--wpm-border,#8888)!important;
    border-radius:8px!important;background:var(--wpm-surface,#f1f1f1)!important;
    color:var(--wpm-accent,#263544)!important;font:600 12px/1.2 system-ui,sans-serif!important;
    cursor:pointer!important;vertical-align:middle!important;white-space:normal!important;
}
html body #wpg-dialog {
    box-sizing:border-box!important;width:min(86vw,340px)!important;max-width:calc(100vw - 24px)!important;
    max-height:78vh!important;margin:auto!important;padding:12px!important;overflow:auto!important;
    overscroll-behavior:contain;border:1px solid var(--wpm-border,#8888)!important;
    border-radius:15px!important;background:var(--wpm-surface,#f5f5f5)!important;
    color:var(--wpm-text,#222)!important;font:14px/1.3 system-ui,sans-serif!important;
    box-shadow:0 8px 32px #0004!important;
}
html body #wpg-dialog:not([open]) {display:none!important}
html body #wpg-dialog[open] {display:block!important}
#wpg-dialog::backdrop {background:#0008}
html body #wpg-dialog * {box-sizing:border-box!important}
html body #wpg-dialog .wpg-heading {display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:0 0 9px!important}
html body #wpg-dialog h3 {font:700 15px/1.3 system-ui,sans-serif!important;color:inherit!important;margin:0!important;padding:0!important}
html body #wpg-dialog button {font:600 13px/1.3 system-ui,sans-serif!important;cursor:pointer!important;color:inherit!important;background:transparent!important;border:1px solid var(--wpm-border,#8885)!important;border-radius:8px!important;box-shadow:none!important;margin:0!important}
html body #wpg-dialog .wpg-close {padding:4px 9px!important;min-height:30px!important}
html body #wpg-dialog .wpg-options {display:grid!important;gap:5px!important}
html body #wpg-dialog .wpg-option {display:flex!important;justify-content:space-between!important;align-items:center!important;gap:8px!important;width:100%!important;min-height:34px!important;text-align:left!important;padding:7px 10px!important;white-space:normal!important}
html body #wpg-dialog .wpg-option[aria-pressed=true] {border-color:var(--wpm-accent,#4569b0)!important;color:var(--wpm-accent,#4569b0)!important;background:color-mix(in srgb,var(--wpm-accent,#4569b0) 12%,transparent)!important}
html body #wpg-dialog button:disabled {opacity:.45!important;cursor:default!important}
html body #wpg-dialog button:focus-visible,html body button.wpg-trigger:focus-visible {outline:2px solid var(--wpm-accent,#4569b0)!important;outline-offset:2px!important}
`;

    function start() {
        const found = identify();
        if (!found || !document.body) return;
        const {select, go} = found;
        let dialog = null;
        const trigger = button('', 'wpg-trigger', open);
        trigger.setAttribute('aria-haspopup','dialog');
        trigger.setAttribute('aria-expanded','false');
        function sync() {
            trigger.textContent = '☰ ' + (select.selectedOptions[0] ? optionName(select.selectedOptions[0]) : 'All groups') + ' ▾';
            trigger.setAttribute('aria-label','Filter by group: ' + (select.selectedOptions[0] ? optionName(select.selectedOptions[0]) : 'All groups'));
        }
        function fallback() {
            if (dialog?.open) dialog.close();
            dialog?.remove(); dialog = null;
            select.classList.remove('wpg-native');
            go.classList.remove('wpg-native');
            trigger.remove();
        }
        function choose(index) {
            if (index === select.selectedIndex) { dialog.close(); return; }
            const option = select.options[index];
            if (!option || option.disabled || option.closest('optgroup')?.disabled) return;
            dialog.close();
            const before = location.href;
            select.selectedIndex = index;
            select.dispatchEvent(new Event('input',{bubbles:true}));
            select.dispatchEvent(new Event('change',{bubbles:true}));
            sync();
            // Keep the website's own action, including any native click handler.
            if (location.href === before && select.isConnected && go.isConnected) {
                if (go.disabled) { fallback(); return; }
                go.click();
            }
        }
        function open() {
            if (!select.isConnected || !go.isConnected) { fallback(); return; }
            if (dialog?.open) return;
            try {
                dialog?.remove();
                const d = make('dialog'); dialog = d; d.id = 'wpg-dialog';
                d.setAttribute('aria-label','Filter by group');
                const heading = make('div',null,'wpg-heading');
                const close = button('✕','wpg-close',()=>d.close()); close.setAttribute('aria-label','Close group selector');
                heading.append(make('h3','Filter by group'),close);
                const list = make('div',null,'wpg-options');
                Array.from(select.options).forEach((o,i) => {
                    const selected = i === select.selectedIndex;
                    const b = button('', 'wpg-option',()=>choose(i));
                    b.append(make('span',optionName(o)),make('span',selected?'✓':''));
                    b.setAttribute('aria-pressed',String(selected));
                    b.disabled = o.disabled || !!o.closest('optgroup')?.disabled;
                    list.append(b);
                });
                d.append(heading,list);
                d.addEventListener('close',()=>{ d.remove(); if(dialog===d)dialog=null; trigger.setAttribute('aria-expanded','false'); if(trigger.isConnected)trigger.focus({preventScroll:true}); });
                d.addEventListener('click',e=>{
                    if(e.target!==d)return;
                    const r=d.getBoundingClientRect();
                    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
                });
                document.body.append(d);
                d.showModal(); trigger.setAttribute('aria-expanded','true');
                const selected = $('.wpg-option[aria-pressed=true]:not(:disabled)',d);
                if(selected){selected.focus({preventScroll:true}); selected.scrollIntoView({block:'nearest'});}
            } catch (error) { fallback(); console.warn('mWP Group Selector:',error); }
        }
        try {
            (document.head || document.documentElement).append(style);
            sync(); select.before(trigger);
            select.classList.add('wpg-native'); go.classList.add('wpg-native');
            select.addEventListener('change',sync);
        } catch (error) { fallback(); console.warn('mWP Group Selector:',error); }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
})();


// Beta 3: integrated Dev Update v1.2 layout and pagination fallback.
(function(){
    function startBeta3Layout() {
        const style = document.createElement('style');
        style.id = 'wp-beta3-layout';
        style.textContent = `
            /* Appearance preview: colours and post border widths are owned by the beta */
            html body .replytext, html body .replytext p {
                font-family: Roboto, sans-serif !important;
                font-size: 15px !important;
                line-height: 1.4 !important;
            }
            html body .reply.reply.reply.reply:not(.wpe-block-hidden) {
                margin-top: 0 !important;
                margin-bottom: 8px !important;
                border-radius: 22px !important;
            }
            html body .reply .replytext .wpe-quoted-you-box.wpe-quoted-you-box.wpe-quoted-you-box {
                border-width: 5px !important;
            }
            /* Compact thread and private message actions */
            html body .wpx-actions {
                gap: 4px !important;
                padding-block: 3px !important;
                margin-block: 3px !important;
                min-height: 0 !important;
            }
            html body .wpx-actions > :is(a,button,input),
            html body .wpx-actions .wpx-moved {
                font-size: 12px !important;
                padding: 5px 7px !important;
                margin: 0 !important;
                min-height: 28px !important;
                white-space: nowrap !important;
                box-sizing: border-box !important;
            }
            html body .wpx-actions.wpa-pm-grid {
                display: grid !important;
                grid-template-columns: repeat(3,minmax(0,1fr)) !important;
                gap: 5px !important;
                align-items: center !important;
            }
            html body .wpa-pm-grid > .wpa-action {
                width: 100% !important;
                min-width: 0 !important;
                justify-content: center !important;
                text-align: center !important;
                box-sizing: border-box !important;
            }
            /* Recent Activity links */
            html body .wpa-thread-links {
                display: flex !important;
                align-items: center !important;
                flex-wrap: wrap !important;
                gap: 8px !important;
                margin-top: 4px !important;
                font-size: 11px !important;
                line-height: 1.3 !important;
                clear: both !important;
            }
            html body .wpa-thread-links a {
                font-size: 11px !important;
                font-weight: 400 !important;
                white-space: nowrap !important;
            }
            html body .wpa-thread-links .wph-pin {
                padding: 2px 4px !important;
                margin: 0 !important;
                border: 0 !important;
                min-height: 18px !important;
                background: transparent !important;
            }
            html body .wpa-thread-links .wph-pin svg {
                width: 14px !important;
                height: 14px !important;
            }
        `;
        document.getElementById(style.id)?.remove();
        (document.head || document.documentElement).appendChild(style);

        const label = e => (e.value || e.textContent || '').trim().toLowerCase();

        function tidyActions() {
            const expected = ['unread','close','delete','pin thread','saved','reply'];
            document.querySelectorAll('.wpx-actions').forEach(row => {
                const children = [...row.children].filter(e => e.getClientRects().length);
                const names = children.map(e => label(e).replace(/^unpin thread$/, 'pin thread'));
                const safe = children.length === 6 && expected.every(n => names.includes(n));
                row.classList.toggle('wpa-pm-grid', safe);
                children.forEach(e => e.classList.toggle('wpa-action', safe));
            });
        }

        function tidyRecentActivity() {
            if (!/^\/user\/\d+\/?$/.test(location.pathname)) return;
            document.querySelectorAll('tr, li').forEach(row => {
                if (row.querySelector('.wpa-thread-links')) return;
                const pin = row.querySelector('button.wph-pin[data-wph-pin]');
                if (!pin) return;
                const parent = pin.parentElement;
                const title = pin.previousElementSibling;
                if (!title?.matches('a[href]') || parent.matches('tr,table,tbody,thead,tfoot,ul,ol')) return;
                const links = [...parent.children].filter(e =>
                    e.matches('a[href]') && /^\[?(first|last|goto)\]?$/i.test(e.textContent.trim()));
                if (!links.length) return;
                const controls = new Set([pin, ...links]);
                const nodes = [...parent.childNodes].filter(n => controls.has(n) ||
                    (n.nodeType === 3 && /^[\s\[\]]+$/.test(n.textContent) &&
                    (controls.has(n.previousSibling) || controls.has(n.nextSibling))));
                const wrap = document.createElement('div');
                wrap.className = 'wpa-thread-links';
                parent.appendChild(wrap);
                nodes.forEach(n => wrap.appendChild(n));
            });
        }

        /* Pagination Fix 1.0: recover pages missed by Beta 2 */
        const url = new URL(location.href);
        const path = url.pathname.replace(/\/$/, '');

        function pageNumber(a) {
            try {
                const u = new URL(a.href);
                if (u.origin !== location.origin || u.pathname.replace(/\/$/, '') !== path ||
                    u.searchParams.has('action') || u.searchParams.has('r') || u.hash) return null;
                const raw = u.searchParams.get('p');
                if (raw !== null && !/^\d+$/.test(raw)) return null;
                const p = raw === null ? 1 : Number(raw);
                const text = a.textContent.trim();
                if (!Number.isSafeInteger(p) || p < 1) return null;
                if (/^\d+$/.test(text) && Number(text) === p) return p;
                if (/^first\b/i.test(text) && p === 1) return p;
                if (/^last\b/i.test(text) && raw !== null) return p;
            } catch {}
            return null;
        }

        function make(tag, text, cls) {
            const e = document.createElement(tag);
            if (text != null) e.textContent = text;
            if (cls) e.className = cls;
            return e;
        }

        function button(text, title, action, disabled = false) {
            const b = make('button', text);
            b.type = 'button'; b.title = title; b.disabled = disabled;
            b.setAttribute('aria-label', title);
            b.addEventListener('click', e => {
                e.preventDefault(); e.stopPropagation(); action();
            });
            return b;
        }

        function fixPagination() {
            if (!path.startsWith('/thread/') || url.searchParams.has('action')) return;
            const bar = document.querySelector('.wpp-pagination');
            const middle = bar?.querySelector('.wpp-current');
            const posts = document.querySelectorAll('.reply');
            const lastPost = posts[posts.length - 1];
            if (!middle || !lastPost) return;
            const displayed = middle.textContent.replace(/,/g, '').match(/(\d+)\s*\/\s*(\d+)/);
            if (!displayed) return;
            const current = Number(displayed[1]), oldLast = Number(displayed[2]);
            const links = new Map();
            let last = current;
            for (const a of document.querySelectorAll('a[href]')) {
                if (a.closest('.reply,#wpe-panel,#wph-dashboard,#wpm-nav,#wpm-saved')) continue;
                if (!(lastPost.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
                const page = pageNumber(a);
                if (page === null) continue;
                links.set(page, a.href);
                last = Math.max(last, page);
            }
            if (!links.size || last <= oldLast) return;
            function go(page) {
                if (page < 1 || page > last) return;
                if (links.has(page)) { location.assign(links.get(page)); return; }
                const target = new URL(links.values().next().value);
                target.hash = '';
                target.searchParams.set('p', String(page));
                location.assign(target.href);
            }
            function slider() {
                document.getElementById('wpp-slider-dialog')?.remove();
                const d = make('dialog'); d.id = 'wpp-slider-dialog';
                d.setAttribute('aria-label', 'Jump to page');
                const number = make('div'); number.id = 'wpp-slider-number';
                const range = make('input'); range.type = 'range'; range.id = 'wpp-slider-range';
                range.min = '1'; range.max = String(last); range.value = String(current); range.step = '1';
                range.setAttribute('aria-label', 'Select page');
                const minus = button('−','Previous page', () => { range.value = String(Math.max(1, Number(range.value)-1)); update(); });
                const plus = button('+','Next page', () => { range.value = String(Math.min(last, Number(range.value)+1)); update(); });
                const confirm = button('', 'Go to page', () => { const p = Number(range.value); d.close(); if (p !== current) go(p); });
                confirm.id = 'wpp-slider-go';
                const cancel = button('Cancel','Cancel', () => d.close()); cancel.id = 'wpp-slider-cancel';
                function update() {
                    const p = Number(range.value);
                    number.textContent = p + ' / ' + last;
                    confirm.textContent = 'Go to page ' + p;
                    minus.disabled = p === 1; plus.disabled = p === last;
                }
                const row = make('div',null,'wpp-slider-row'); row.append(minus,range,plus);
                const actions = make('div',null,'wpp-slider-actions'); actions.append(confirm,cancel);
                range.addEventListener('input',update);
                d.append(make('h3','Jump to page'),number,row,actions);
                d.addEventListener('close',() => d.remove());
                document.body.append(d); update(); d.showModal();
            }
            const centre = button(current+' / '+last+' ▾','Jump to page',slider);
            centre.className = 'wpp-current';
            bar.replaceChildren(button('«','First page',()=>go(1),current===1),
                button('‹','Previous page',()=>go(current-1),current===1),centre,
                button('›','Next page',()=>go(current+1),current===last),
                button('»','Last page',()=>go(last),current===last));
        }

        function apply() { tidyActions(); tidyRecentActivity(); fixPagination(); }
        // Bounded retries for layout and pagination; no polling.
        [100,350,400,800,1000,1500,2000].forEach(ms => setTimeout(apply,ms));
        window.addEventListener('pageshow', () => {
            apply();
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startBeta3Layout, { once: true });
    } else {
        startBeta3Layout();
    }
})();


    }

    if (document.documentElement) {
        launch();
    } else {
        rootObserver = new MutationObserver(launch);
        rootObserver.observe(document, {childList:true, subtree:true});
        launch();
    }
})();

// Quote Strip Fix Preview v1.0 — previously tested independently.
// Start at DOM ready, matching the preview's document-end timing.
;(function () {
    'use strict';
    function startQuoteStripFix() {
        if (window.__wpQuoteStripPreview) return;
        window.__wpQuoteStripPreview = true;

        const root = document.documentElement;
        const marked = new Set();
        const cls = 'wpq-strip-preview';
        const style = document.createElement('style');

        style.textContent = `
            html.wpq-selecting .wpq-strip-preview,
            html.wpq-selecting .wpq-strip-preview::before,
            html.wpq-selecting .wpq-strip-preview::after {
                background: transparent !important;
                border-color: transparent !important;
                box-shadow: none !important;
            }
        `;

        (document.head || root).append(style);

        function update() {
            const next = new Set();
            const q = root.classList.contains('wpq-selecting')
                ? document.querySelector('.wpq-near')
                : null;

            if (q) {
                const v = window.visualViewport;
                const bottom = (v?.offsetTop || 0) +
                    (v?.height || innerHeight);

                for (
                    let p = q.parentElement;
                    p && p !== document.body && p !== root;
                    p = p.parentElement
                ) {
                    const r = p.getBoundingClientRect();
                    if (
                        r.width >= innerWidth * 0.75 &&
                        r.height <= 100 &&
                        (
                            Math.abs(r.bottom - bottom) <= 24 ||
                            Math.abs(r.bottom - innerHeight) <= 24
                        ) &&
                        !p.matches(
                            '.reply,.replytext,#content,#main,' +
                            '#wrapper,#wpm-nav,#wpe-controls'
                        )
                    ) {
                        next.add(p);
                    }
                }
            }

            for (const p of marked) {
                if (!next.has(p)) {
                    p.classList.remove(cls);
                    marked.delete(p);
                }
            }

            for (const p of next) {
                if (!marked.has(p)) {
                    p.classList.add(cls);
                    marked.add(p);
                }
            }
        }

        let frame = 0;
        function schedule() {
            if (!frame) {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    update();
                });
            }
        }

        new MutationObserver(records => {
            if (records.some(r =>
                r.target === root ||
                r.target.classList?.contains('wpq-near') ||
                (r.oldValue || '').split(/\s+/).includes('wpq-near')
            )) {
                schedule();
            }
        }).observe(root, {
            subtree: true,
            attributes: true,
            attributeFilter: ['class'],
            attributeOldValue: true
        });

        document.addEventListener('selectionchange', schedule);
        window.addEventListener('resize', schedule);
        window.visualViewport?.addEventListener('resize', schedule);
        window.addEventListener('pageshow', schedule);
        schedule();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startQuoteStripFix, {once:true});
    } else {
        startQuoteStripFix();
    }
})();
} catch (error) {
 console.error("mWP Consolidated: Settings-Cleanup",error);
}


// ===== Bundled: Original-Homepage v1.2 =====
if(wpLayoutEnabled('originalHomepage')) try {
(function(){
    'use strict';
    if(window.__wpOriginalHomepageV12)return;
    window.__wpOriginalHomepageV12=true;
    const bypass='wpmPublic_v1:wpDashboardOriginal_v1';
    const indexPath=p=>/^\/(?:forum\/?)?$/.test(p);
    const nativeIndex=indexPath(location.pathname)&&
        (!location.search||new URLSearchParams(location.search).has('wp-original'));
    let native=nativeIndex;
    let observer=null;
    let style=null;
    function root(){return document.documentElement;}
    function suppress(){
        if(!native||!root())return;
        if(!style){
            style=document.createElement('style');
            style.id='wpor-native-index';
            style.textContent='html #wph-dashboard{display:none!important}';
            (document.head||root()).append(style);
        }
        const d=document.getElementById('wph-dashboard');
        if(d&&!d.hidden)d.hidden=true;
        if(root().classList.contains('wph-open'))root().classList.remove('wph-open');
    }
    function allowDashboard(){
        native=false;
        observer?.disconnect();
        style?.remove();style=null;
    }
    if(nativeIndex){
        // Set the exact startup bypass consumed by the public beta.
        try{sessionStorage.setItem(bypass,'1');}catch{}
        observer=new MutationObserver(suppress);
        observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
        suppress();
    }
    function isBrand(t){
        const a=t?.closest?.('a[href]');
        if(!a||a.closest('.reply,#wph-dashboard,#wpm-nav,#wpe-panel,#wpe-controls,.wpnd-menu,.wpnd-root'))return false;
        const labels=[a.textContent,a.getAttribute('aria-label'),a.getAttribute('title'),a.querySelector('img')?.alt]
            .map(x=>(x||'').replace(/\s+/g,' ').trim());
        const r=a.getBoundingClientRect();
        const inHeader=!!a.closest('header,#header,#topbar,#top,.header,.topbar');
        if(!inHeader&&r.top+window.scrollY>120)return false;
        if(r.width<=0||r.height<=0)return false;
        try{
            const u=new URL(a.href,location.href);
            if(!['forums.whirlpool.net.au','whirlpool.net.au','www.whirlpool.net.au'].includes(u.hostname)||!indexPath(u.pathname)||u.hash)return false;
            return labels.some(t=>/^whirlpool(?:\s+(?:home|forums?))?$/i.test(t))||
                (inHeader&&/logo|brand/i.test(a.id+' '+a.className));
        }catch{return false;}
    }
    // Capture on window, before native or mWP element click handlers.
    window.addEventListener('click',e=>{
        const t=e.target;
        if(t?.closest?.('#wpm-nav,#wph-settings,#wpe-panel,#wpe-controls')){
            // Explicit mWP actions are allowed to open the dashboard.
            if(native)allowDashboard();
            return;
        }
        if(!isBrand(t)||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();e.stopImmediatePropagation();
        if(nativeIndex){
            const d=document.getElementById('wph-dashboard');if(d)d.hidden=true;
            root()?.classList.remove('wph-open');
            return;
        }
        try{sessionStorage.setItem(bypass,'1');}catch{}
        // isHome() in the public beta explicitly excludes URLs with a query.
        location.assign('https://forums.whirlpool.net.au/?wp-original=1');
    },true);
})();
} catch (error) {
 console.error("mWP Consolidated: Original-Homepage",error);
}

function startCompanions(){
 // Match each original script's page scope and document-end timing.
 // The original modules retain their own page checks and internal state guards.
 if(!window.__wpUnified)return;

// ===== Bundled: Post-Footer v2.0 =====
try {
(function preview(){
'use strict';
if(window.__wpfPostFooterPreview)return;
window.__wpfPostFooterPreview=true;
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const SETTINGS_KEY='wp-plus-post-footer-options-v1';
const ACTION_OPTIONS=[['reply','Reply'],['herring','Herring'],['save','Save'],['share','Share'],['quote','Quote']];
const OPTIONS=[['modern','Modern post footer'],...ACTION_OPTIONS,['divider','Footer divider'],['compactDate','Compact timestamps']];
function normaliseOptions(value){
 const out={};
 for(const [kind] of OPTIONS)out[kind]=value?.[kind]!==false;
 return out;
}
function loadOptions(){
 try{return normaliseOptions(JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null'));}catch{return normaliseOptions(null);}
}
let options=loadOptions();
function applyOptions(){
 const root=document.documentElement;
 for(const [kind] of OPTIONS){
  const attribute='data-wpf-hide-'+kind;
  if(root.hasAttribute(attribute)===options[kind])root.toggleAttribute(attribute,!options[kind]);
 }
 for(const input of $$('#wpf-settings input[data-wpf-option]'))input.checked=options[input.dataset.wpfOption];
}
function ensureSettings(){
 const box=$('#wpe-panel .wpe-box');
 if(!box||$('#wpf-settings',box))return;
 const section=document.createElement('section');section.id='wpf-settings';
 const details=document.createElement('details');details.className='wpr-category';
 const summary=document.createElement('summary');summary.textContent='Post Footer';
 const content=document.createElement('div');content.className='wpr-content';
 const note=document.createElement('small');note.textContent='Choose the modern footer and its actions. Turning it off restores original controls. Changes save on this device.';
 for(const [kind,title] of OPTIONS){
  const row=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
  input.type='checkbox';input.dataset.wpfOption=kind;input.checked=options[kind];span.textContent=title;
  input.addEventListener('change',()=>{
   options[kind]=input.checked;
   try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(options));note.textContent='Choose which actions appear below posts. Changes apply instantly and save on this device.';}
   catch{note.textContent='Changed for this page, but browser storage could not save your preference.';}
   applyOptions();schedule();
  });
  row.append(input,span);content.append(row);
 }
 content.append(note);details.append(summary,content);section.append(details);
 const general=[...box.children].find(e=>e.matches('.wpr-category')&&e.querySelector('summary')?.textContent.trim()==='Recent Activity');
 const anchor=general||[...box.children].find(e=>e.matches('h3')&&e.textContent.trim()==='Recent Activity')||box.querySelector(':scope > .wpr-category,:scope > #wpm-settings,:scope > .wpe-footer');
 if(anchor)box.insertBefore(section,anchor);else box.append(section);
}
const label=e=>(e.textContent||'').trim().replace(/\s+/g,' ').toLowerCase();
const paths={reply:'M9 10H4l5-5 M4 10l5 5 M4 10h9a6 6 0 0 1 6 6v3',herring:'M5 21V4 M5 5c5-5 9 4 14 0v10c-5 4-9-4-14 0',save:'M6 3h12v18l-6-4-6 4z',share:'M12 15V3 M7 8l5-5 5 5 M5 12v9h14v-9',quote:'M4 5h16v12H9l-5 4z M9 9h2v3H9z M15 9h2v3h-2z',edit:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3'};
const style=document.createElement('style');
style.textContent=`
html body .reply > .wpf-new-row{display:none!important}
/* Native posts reserve space for their original footer. The replacement is in normal flow. */
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden){
 padding-bottom:0!important;min-height:0!important;height:auto!important;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) > .wpf-new-row{
 display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;
 gap:2px 4px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;
 float:none!important;clear:both!important;grid-column:1/-1!important;flex:0 0 auto!important;
 align-self:stretch!important;height:auto!important;min-height:0!important;max-height:none!important;
 margin:5px 0 0!important;padding:2px 9px 5px!important;background:transparent!important;
 position:relative!important;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) > .wpf-new-row::before{
 content:'';position:absolute;top:0;left:10px;right:10px;height:1px;background:rgba(128,128,128,.22);pointer-events:none;
}
html.wpm-tools body .reply.wpf-new-ready:not(.wpe-collapsed):not(.wpe-block-hidden) .wpf-native-hidden{display:none!important}
html body .reply > .wpf-new-row .wpf-new-action,html body .reply > .wpf-new-row .wpf-new-date{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:2px!important;
 flex:0 0 auto!important;float:none!important;margin:0!important;padding:2px 0!important;
 min-width:0!important;min-height:20px!important;height:auto!important;border:0!important;
 background:transparent!important;box-shadow:none!important;text-shadow:none!important;
 font:500 9.5px/1.25 system-ui,sans-serif!important;text-decoration:none!important;
 white-space:nowrap!important;color:var(--wpf-color,#394477)!important;
}
html body .reply > .wpf-new-row .wpf-new-action{cursor:pointer!important}
${ACTION_OPTIONS.map(([kind])=>'html[data-wpf-hide-'+kind+'] body .reply > .wpf-new-row .wpf-new-action[data-kind="'+kind+'"]{display:none!important}').join('\n')}
html body .reply > .wpf-new-row .wpf-new-action[data-kind="reply"]{font-weight:600!important}
html body .reply > .wpf-new-row .wpf-new-action[aria-pressed="true"]{color:#b89449!important;font-weight:700!important}
html body .reply > .wpf-new-row .wpf-new-action svg{display:inline-block!important;width:10px!important;height:10px!important;flex:0 0 10px!important;stroke:currentColor!important;fill:none!important;stroke-width:1.7!important}
html body .reply > .wpf-new-row .wpf-new-date{font-size:9px!important;font-weight:400!important;margin-left:auto!important;justify-content:flex-end!important;color:var(--wpf-date-color,#666)!important;white-space:nowrap!important;max-width:100%!important}
html[data-wpf-hide-divider] body .reply.wpf-new-ready > .wpf-new-row::before{display:none!important}
html[data-wpf-hide-compactDate] body .reply > .wpf-new-row .wpf-new-date{white-space:normal!important;text-align:right!important}
html body .reply > .wpf-new-row :focus-visible{outline:1px solid currentColor!important;outline-offset:2px!important}
`;
(document.head||document.documentElement).append(style);
const classify=e=>{
 if(e.matches('.wpq-multi'))return 'quote';
 if(e.matches('.wpm-save'))return 'save';
 const t=label(e);
 if(e.closest('.wpm-toolbar'))return t==='share'?'share':null;
 return /^(reply|herring|url|edit)$/.test(t)?t:null;
};
function compactDate(raw,year=new Date().getFullYear()){
 const t=String(raw||'').trim().replace(/\s+/g,' ').replace(/^posted\s*/i,'').replace(/\s+(?:AEST|AEDT|ACST|ACDT|AWST|UTC|GMT)$/i,'');
 // Compact edited posts too, while keeping the complete original timestamp in the title.
 const edited=t.match(/^(.*?)\s*\(\s*edited\b[^)]*\)\s*$/i);
 if(edited){const base=compactDate(edited[1],year);if(base)return base+' · ed.';}
 const clock='(\\d{1,2}:\\d{2})\\s*(am|pm)';
 let m=t.match(new RegExp('^(Today|Yesterday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\s+(?:at\\s+)?'+clock+'$','i'));
 if(m){
  const day=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();
  return (/^(Today|Yesterday)$/.test(day)?day:day.slice(0,3))+' · '+m[2]+m[3].toLowerCase();
 }
 m=t.match(new RegExp('^(\\d{4})-([A-Za-z]{3})-(\\d{1,2}),?\\s+'+clock+'$','i'));
 if(m){
  const month=m[2][0].toUpperCase()+m[2].slice(1).toLowerCase();
  if(!/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/.test(month))return null;
  return Number(m[3])+' '+month+(Number(m[1])===year?'':' '+m[1])+' · '+m[4]+m[5].toLowerCase();
 }
 return null;
}
function visible(e){
 return !!e?.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
}
function nativeDate(post,controls){
 const exclude='.replytext,.replyuser,.replyuser-inner,.wpf-new-row,.wpm-toolbar';
 const candidates=$$('*',post).filter(e=>!e.closest(exclude)&&!e.querySelector(exclude)&&visible(e)&&!e.matches('script,style,svg,path,br')&&!controls.some(c=>e.contains(c)||c.contains(e))&&!e.querySelector('button,input,select,textarea'));
 const raw=e=>(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ');
 const edited=candidates.find(e=>/^posted\b/i.test(raw(e))&&/\bedited\b/i.test(raw(e))&&raw(e).length<180&&$$('a[href]',e).length<=1);
 if(edited)return edited;
 const exact=candidates.filter(e=>compactDate(raw(e))&&$$('a[href]',e).length<=1);
 return exact.find(e=>/^posted\b/i.test(raw(e)))||exact.find(e=>e.matches('.replydate')||e.closest('.replydate'))||exact[0]||null;
}
// Unsupported native footer variants retain their original controls. Keep diagnostics off the page.
const failures=new WeakMap();
function fail(post,reason){
 if(failures.get(post)===reason)return;
 failures.set(post,reason);
 console.debug('mWP footer fallback:',reason);
}
const states=new WeakMap();
function clear(post){
 const old=states.get(post);if(!old)return;
 post.classList.remove('wpf-new-ready');for(const e of old.hidden)e.classList.remove('wpf-native-hidden');old.row.remove();states.delete(post);
}
function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');p.setAttribute('d',paths[kind]);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);return svg;
}
function sync(state){
 for(const {kind,original,button,caption} of state.actions){
  const pressed=original.getAttribute('aria-pressed');
  const t=kind==='quote'?(pressed==='true'?'✓ Quote':'+ Quote'):kind==='save'?(pressed==='true'?'Saved':'Save'):kind[0].toUpperCase()+kind.slice(1);
  if(caption.textContent!==t)caption.textContent=t;
  if(pressed!==null&&button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  else if(pressed===null&&button.hasAttribute('aria-pressed'))button.removeAttribute('aria-pressed');
  const disabled=!!original.disabled||original.getAttribute('aria-disabled')==='true';if(button.disabled!==disabled)button.disabled=disabled;
 }
 // innerText on a display:none element returns raw textContent, including hidden shortcodes.
 // Use the visible timestamp captured before hiding the native footer.
 const raw=state.rawDate,short=options.compactDate?(compactDate(raw)||raw):raw;
 if(state.date.textContent!==short)state.date.textContent=short;
 if(state.date.title!==raw)state.date.title=raw;
 if(state.date.getAttribute('aria-label')!==raw)state.date.setAttribute('aria-label',raw);
}
function apply(post){
 if(!options.modern||!document.documentElement.classList.contains('wpm-tools')||post.matches('.wpe-collapsed,.wpe-block-hidden')){clear(post);return;}
 const old=states.get(post);
 if(old&&old.row.isConnected&&old.source.isConnected&&old.actions.every(a=>a.original.isConnected)&&old.hidden.every(e=>e.isConnected)){sync(old);return;}
 if(old)clear(post);
 const footer=$$('.replytools',post).find(f=>$$('a[href],button',f).some(e=>classify(e)==='reply'));
 if(!footer){fail(post,'native replytools not found');return;}
 const all=$$('a[href],button',footer),controls=all.map(e=>({original:e,kind:classify(e)})).filter(x=>x.kind);
 const by=new Map(controls.map(c=>[c.kind,c.original]));
 if(!['reply','save','share','quote'].every(k=>by.has(k))){fail(post,'missing required control: '+['reply','save','share','quote'].filter(k=>!by.has(k)).join(','),footer);return;}
 if(!visible(by.get('share'))){fail(post,'share not visible',footer);return;}
 const source=nativeDate(post,controls.map(x=>x.original));if(!source){fail(post,'timestamp not found',footer);return;}
 if(all.some(e=>!classify(e)&&!source.contains(e)&&visible(e))){fail(post,'additional visible native action',footer);return;}
 // Refuse to hide unfamiliar visible footer text, including edit notices.
 const walker=document.createTreeWalker(footer,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){const n=walker.currentNode;if(n.nodeValue.trim()&&visible(n.parentElement)&&!source.contains(n)&&!controls.some(c=>c.original.contains(n))&&!/^[\s|·]+$/.test(n.nodeValue)){fail(post,'additional visible footer text',footer);return;}}
 const row=document.createElement('div');row.className='wpf-new-row';
 const actions=[];
 for(const kind of ['reply','herring','edit','save','share','quote']){
  const original=by.get(kind);if(!original||!original.getClientRects().length)continue;
  const button=document.createElement('button');button.type='button';button.className='wpf-new-action';button.dataset.kind=kind;
  const caption=document.createElement('span');button.append(icon(kind),caption);
  const muted=by.get('herring');
  button.style.setProperty('--wpf-color',kind==='quote'?getComputedStyle(by.get('reply')).color:['save','share'].includes(kind)?(muted?getComputedStyle(muted).color:getComputedStyle(source).color):getComputedStyle(original).color);
  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(original.isConnected)original.click();});
  row.append(button);actions.push({kind,original,button,caption});
 }
 const dateLink=source.matches('a[href]')?source:$('a[href]',source);
 const date=document.createElement(dateLink?'button':'span');if(dateLink){date.type='button';date.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();dateLink.click();});}
 date.className='wpf-new-date';date.style.setProperty('--wpf-date-color',getComputedStyle(source).color);row.append(date);
 const hidden=[footer];if(!footer.contains(source))hidden.push(source);
 // Collapse native footer-only wrappers, including ones with hidden shortcodes.
 // Never collapse a post header, body or a wrapper with other visible content.
 function footerOnly(parent){
  if(parent===post||parent.matches('.replytext,.replyuser,.replyuser-inner,.reply')||parent.querySelector('.replytext,.replyuser,.replyuser-inner,.reply'))return false;
  const w=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){
   const n=w.currentNode;
   if(n.nodeValue.trim()&&visible(n.parentElement)&&!hidden.some(e=>e.contains(n)))return false;
  }
  for(const e of $$('a[href],button,input,textarea,select,img,iframe,video,audio,canvas,svg',parent)){
   if(visible(e)&&!hidden.some(h=>h.contains(e)))return false;
  }
  return true;
 }
 for(const node of [footer,source]){
  for(let p=node.parentElement;p&&p!==post;p=p.parentElement){
   if(hidden.includes(p))continue;
   if(!footerOnly(p))break;
   hidden.push(p);
  }
 }
 const state={row,source,date,actions,hidden,rawDate:(source.innerText||source.textContent).trim().replace(/\s+/g,' ')};sync(state);post.append(row);
 for(const e of hidden)e.classList.add('wpf-native-hidden');
 post.classList.add('wpf-new-ready');states.set(post,state);failures.delete(post);

}
let frame=0;const pending=new Set();
function schedule(post){
 if(!location.pathname.startsWith('/thread/'))return;
 if(post)pending.add(post);else for(const p of $$('.reply'))pending.add(p);
 if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;const list=[...pending];pending.clear();for(const p of list)if(p.isConnected)apply(p);});
}
function start(){
 applyOptions();ensureSettings();schedule();[100,350,800,1500,2500].forEach(ms=>setTimeout(()=>{ensureSettings();schedule();},ms));
 new MutationObserver(records=>{
  for(const r of records){
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   if(target?.closest('#wpf-settings,.wpf-new-row'))continue;
   if([...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('#wpe-panel,.wpe-box')||n.querySelector('#wpe-panel,.wpe-box'))))ensureSettings();
   if(!location.pathname.startsWith('/thread/'))continue;
   const p=target?.closest('.reply');
   if(p){schedule(p);continue;}
   for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.matches('.reply'))schedule(n);else for(const p of $$('.reply',n))schedule(p);}
  }
 }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed','aria-disabled','disabled']});
 new MutationObserver(()=>schedule()).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pageshow',()=>{options=loadOptions();applyOptions();ensureSettings();schedule();});
 window.addEventListener('storage',e=>{if(e.key===SETTINGS_KEY||e.key===null){options=loadOptions();applyOptions();schedule();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
} catch (error) {
 console.error("mWP Consolidated: Post-Footer",error);
}


// ===== Bundled: Thread-Toolbar-Preview v1.4.4 =====
if(wpLayoutEnabled('modernToolbar')) try {
(function(){
'use strict';
if(window.__wpThreadToolbar41)return;
if(!/^\/thread\/[a-z0-9-]+\/?$/i.test(location.pathname)||new URL(location.href).searchParams.has('action'))return;
window.__wpThreadToolbar41=true;
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const mk=(tag,t,c)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(c)e.className=c;return e;};
const normal=s=>String(s||'').replace(/\s+/g,' ').trim();
// Move the original controls, preserving their URLs and event handlers.
// The side controls are siblings of the pagination bar, not its children:
// mWP may rebuild the five pagination buttons to correct the page count.
let layout=null;
function controlLabel(e){return normal(e.value||e.textContent);}
function directChild(node,row){while(node&&node.parentElement!==row)node=node.parentElement;return node;}
function isBefore(e,first){return !!(e.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING);}
// Use the native watch control's state, not the fact that it was clicked.
function isWatched(control){
    const label=controlLabel(control).toLowerCase();
    if(/^(unwatch|watched|watching|stop watching)(?:\s+(?:this\s+)?thread)?$/.test(label))return true;
    const pressed=control.getAttribute('aria-pressed');
    if(pressed==='true')return true;
    if(pressed==='false')return false;
    return [control.getAttribute('title'),control.getAttribute('aria-label')].some(v=>/^(unwatch|stop watching|remove from watchlist)(?:\s+(?:this\s+)?thread)?$/i.test(normal(v)));
}
function syncWatch(control){
    control.classList.toggle('wps-watch-active',isWatched(control));
}
function restoreLayout(){
    if(!layout)return;
    const l=layout;layout=null;
    l.watchObserver?.disconnect();
    l.watch.classList.remove('wps-watch-active');
    for(const [node,marker] of l.moves){if(marker.parentNode)marker.replaceWith(node);}
    if(l.barMarker.parentNode)l.barMarker.replaceWith(l.bar);
    for(const control of l.controls)control.classList.remove('wps-preview-control','wps-side-watch','wps-side-saved','wps-preview-pin','wps-preview-reply');
    l.bar.classList.remove('wps-middle');
    const archiveEntry=$('#wpa-archive-entry',l.top);
    if(archiveEntry){const first=$('.reply');if(first)first.before(archiveEntry);else l.row.after(archiveEntry);}
    l.top.remove();l.outer.remove();l.row.classList.remove('wps-preview-toolbar');
}
function arrange(){
    const first=$('.reply');
    if(!first)return;
    if(layout){
        const l=layout;
        syncWatch(l.watch);
        if(!l.row.isConnected||!l.bar.isConnected||!l.top.contains(l.watch)||
            !l.controls.every(c=>l.row.contains(c))||!l.row.classList.contains('wpx-actions')||
            !fits(l.outer,l.left,l.right,l.bar)||l.top.scrollWidth>l.top.clientWidth+2){
            restoreLayout();
        }
        return;
    }
    const bar=$$('.wpp-pagination').find(e=>isBefore(e,first)&&e.getClientRects().length&&$('.wpp-current',e));
    const row=$$('.wpx-actions').find(e=>isBefore(e,first)&&e.getClientRects().length&&$('[data-wph-pin]',e));
    if(!bar||!row||row===bar||row.contains(bar)||bar.contains(row)||bar.parentElement.matches('ul,ol,table,tbody,thead,tr,form')||row.closest('form'))return;
    const candidates=$$('a[href],button,input[type="submit"],input[type="button"]',row).filter(e=>e.getClientRects().length);
    const watch=candidates.find(e=>/^(watch|watched|unwatch|watching|stop watching)(?:\s+(?:this\s+)?thread)?$/i.test(controlLabel(e)));
    const saved=candidates.find(e=>/^saved$/i.test(controlLabel(e)));
    const reply=candidates.find(e=>/^reply$/i.test(controlLabel(e)));
    const pin=candidates.find(e=>e.matches('button[data-wph-pin]'));
    if(!watch||!saved||!reply||!pin)return;
    const back=candidates.find(e=>e.matches('button.wpx-back')&&e.getAttribute('aria-label')==='Back');
    const controls=[watch,saved,pin,reply,...(back?[back]:[])],nodes=controls.map(e=>directChild(e,row));
    if(nodes.some(e=>!e)||new Set(nodes).size!==controls.length)return;
    for(let i=0;i<nodes.length;i++){
        const node=nodes[i],control=controls[i];
        if(control.form&&!node.contains(control.form))return;
        if($$('a[href],button,input,select,textarea',node).some(e=>e!==control&&e.getClientRects().length))return;
    }
    // The known mWP Back button has a compact slot. Unknown actions still trigger safe fallback.
    if(candidates.some(e=>!controls.includes(e)))return;
    const top=mk('div',null,'wps-preview-top');
    const outer=mk('div',null,'wps-nav-row'),left=mk('div',null,'wps-nav-side wps-nav-left'),right=mk('div',null,'wps-nav-side wps-nav-right');
    const topLeft=mk('div',null,'wps-nav-side wps-preview-top-left'),topRight=mk('div',null,'wps-nav-side wps-preview-top-right');
    const moves=nodes.map((node,i)=>[node,document.createComment('mWP original action '+i)]);
    const barMarker=document.createComment('mWP original pagination position');
    for(const [node,marker] of moves)node.before(marker);
    bar.before(barMarker);
    row.classList.add('wps-preview-toolbar');
    for(const c of controls)c.classList.add('wps-preview-control');
    watch.classList.add('wps-side-watch');saved.classList.add('wps-side-saved');
    pin.classList.add('wps-preview-pin');reply.classList.add('wps-preview-reply');
    // All four controls remain descendants of the original .wpx-actions,
    // so main mWP continues to find its pin and saved controls.
    row.append(top,outer);top.append(topLeft,topRight);
    if(back){topLeft.classList.add('wps-with-back');topLeft.append(nodes[4]);}
    topLeft.append(nodes[0]);topRight.append(nodes[3]);
    outer.append(left,bar,right);left.append(nodes[2]);right.append(nodes[1]);
    bar.classList.add('wps-middle');
    syncWatch(watch);
    const watchObserver=new MutationObserver(()=>syncWatch(watch));
    watchObserver.observe(watch,{attributes:true,attributeFilter:['aria-pressed','aria-label','title','value'],childList:true,characterData:true,subtree:true});
    layout={outer,left,right,bar,row,top,moves,barMarker,controls,watch,watchObserver};
    if(!fits(outer,left,right,bar)||top.scrollWidth>top.clientWidth+2){restoreLayout();return;}
    const archiveEntry=$('#wpa-archive-entry');
    if(archiveEntry){top.insertBefore(archiveEntry,topRight);top.classList.add('wpa-with-archive');}
}
function fits(outer,left,right,bar){
    const o=outer.getBoundingClientRect(),b=bar.getBoundingClientRect();
    const l=left.getBoundingClientRect(),r=right.getBoundingClientRect();
    const innerWidth=outer.clientWidth;
    return innerWidth>0&&Math.abs((b.left+b.right)/2-(o.left+o.right)/2)<2&&
        l.right<=b.left+1&&b.right<=r.left+1&&
        left.scrollWidth<=left.clientWidth+1&&right.scrollWidth<=right.clientWidth+1&&
        bar.scrollWidth<=bar.clientWidth+1&&outer.scrollWidth<=innerWidth+1;
}
let layoutFrame=0;
function scheduleLayout(){if(layoutFrame)return;layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;arrange();});}
const style=mk('style');style.textContent=`
html body .wps-nav-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;align-items:center!important;gap:3px!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;padding:4px!important;margin:4px 0!important;background:var(--wpm-surface,transparent)!important;color:var(--wpm-text,inherit)!important;border:1px solid #80808040!important;border-radius:9px!important}
html body .wps-nav-side{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important}
html body .wps-nav-side > *{margin:0!important;flex:none}
html body .wps-nav-row .wpp-pagination.wps-middle{width:auto!important;min-width:0!important;margin:0!important;padding:0!important;gap:3px!important;border:0!important;background:transparent!important}
html body .wps-nav-row .wpp-pagination.wps-middle > button:not(.wpp-current){padding:3px 4px!important;min-width:22px!important}
html body .wps-nav-row .wpp-pagination.wps-middle > .wpp-current{padding:5px 8px!important}
html body .wps-nav-side .wps-side-watch,html body .wps-nav-side .wps-side-saved,html body .wps-nav-side .wps-preview-reply{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:5px 7px!important;margin:0!important;min-height:28px!important;box-sizing:border-box!important;font:600 12px/1.2 system-ui,sans-serif!important;white-space:nowrap!important;border-radius:7px!important;flex:none}
html body .wps-nav-side .wps-side-watch{border:1px solid #80808066!important;background:transparent!important;color:var(--wpm-text,inherit)!important}
html body .wps-nav-side .wps-side-watch.wps-watch-active{background:#817a70!important;color:#fff!important;border-color:#817a70!important}
html body .wps-nav-side .wps-side-saved{border:1px solid #80808066!important;background:transparent!important;color:var(--wpm-text,inherit)!important}
html body .wps-nav-side .wps-side-saved svg{width:15px!important;height:15px!important}
html body .wpx-actions.wps-preview-toolbar{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:5px!important;padding:3px 0!important;margin:3px 0!important;width:100%!important;box-sizing:border-box!important}
html body .wps-preview-top{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;align-items:center!important;gap:4px!important;width:100%!important;padding:0 5px!important;box-sizing:border-box!important}
html body .wps-preview-top .wps-nav-side{width:100%!important;min-width:0!important}
html body .wps-preview-top .wps-nav-side > *{width:min(100%,84px)!important;max-width:100%!important;box-sizing:border-box!important}
html body .wps-preview-top .wps-with-back{gap:3px!important;justify-content:flex-start!important}
html body .wps-preview-top .wps-with-back > *{min-width:0!important}
html body .wps-preview-top .wps-with-back > :first-child{flex:0 0 25px!important;width:25px!important;min-width:25px!important}
html body .wps-preview-top .wps-with-back .wpx-back{width:25px!important;min-width:25px!important;max-width:25px!important;padding:3px!important;font-size:12px!important}
html body .wps-preview-top .wps-with-back > :last-child{flex:1 1 auto!important;width:auto!important;max-width:84px!important}
html body .wps-preview-top .wps-with-back .wps-side-watch{width:100%!important;min-width:0!important;padding:4px 2px!important;font-size:11px!important}
html body .wps-preview-top .wps-preview-control{width:100%!important;min-height:29px!important;padding:5px 4px!important}
html body .wps-preview-toolbar .wps-nav-row{margin:0!important;padding:4px!important;gap:4px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle{gap:2px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle > button:not(.wpp-current){min-width:19px!important;padding:3px 3px!important}
html body .wps-preview-toolbar .wps-nav-row .wpp-pagination.wps-middle > .wpp-current{padding:5px 5px!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-left{justify-content:flex-start!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-right{justify-content:flex-end!important}
html body .wps-preview-toolbar .wps-nav-row .wps-nav-side > *{width:min(100%,78px)!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important}
html body .wps-preview-toolbar .wps-nav-row .wps-preview-control{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;box-sizing:border-box!important;min-height:29px!important;padding:4px 4px!important;margin:0!important;white-space:nowrap!important;font:600 11px/1.2 system-ui,sans-serif!important;border-radius:7px!important}
html body .wps-preview-toolbar .wps-nav-row :is(.wps-preview-pin,.wps-side-saved){width:78px!important;max-width:100%!important;min-width:0!important;height:27px!important;min-height:27px!important;padding:3px 3px!important;gap:2px!important;box-sizing:border-box!important;font-size:10.5px!important}
html body .wps-preview-toolbar .wps-nav-row :is(.wps-preview-pin,.wps-side-saved) svg{width:12px!important;height:12px!important;flex:none!important}
html body .wps-preview-toolbar .wps-preview-top .wps-preview-reply{background:transparent!important;color:var(--wpm-text,inherit)!important;border:1px solid #80808066!important;box-shadow:none!important;text-shadow:none!important}
`;
(document.head||document.documentElement).append(style);
function startLayout(){
    // Bounded retries allow the main mWP build to construct/repair its controls.
    [0,100,350,800,1500,2200,3500].forEach(ms=>setTimeout(scheduleLayout,ms));
    window.addEventListener('resize',scheduleLayout,{passive:true});
    window.addEventListener('pageshow',scheduleLayout);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startLayout,{once:true});else startLayout();
})();
} catch (error) {
 console.error('mWP thread toolbar:',error);
}


// ===== Bundled: Day-Bubbles v1.14 =====
if(wpLayoutEnabled('dayBubbles')) try {
(function(){
    'use strict';
    if(!/^\/user\/\d+\/?$/.test(location.pathname))return;
    if(document.getElementById('wpdb-style'))return;
    const style=document.createElement('style');
    style.id='wpdb-style';
    style.textContent=
      'html body .wpdb-range{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:4px!important;width:100%!important;max-width:100%!important;vertical-align:middle!important;font:500 11px/1.3 system-ui,sans-serif!important;padding:4px 0!important;margin:0!important;box-sizing:border-box!important;}' +
      'html body .wpdb-range .wpdb-day{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;max-width:24px!important;max-height:24px!important;flex:0 0 24px!important;padding:0!important;margin:0!important;border:1px solid #3c4377!important;border-radius:999px!important;background:rgba(128,128,128,.09)!important;text-decoration:none!important;text-shadow:none!important;white-space:nowrap!important;font:400 9px/1 Roboto,system-ui,sans-serif!important;font-variant-numeric:tabular-nums!important;}' +
      'html body .wpdb-range .wpdb-day.wpdb-selected{border-color:#3c4377!important;background:rgba(41,59,150,.22)!important;background:color-mix(in srgb,currentColor 22%,transparent)!important;font-weight:500!important;}' +
      'html body .wpdb-range .wpdb-unit{font:400 9px/1 Roboto,system-ui,sans-serif!important;color:inherit!important;white-space:nowrap!important;margin:0 0 0 2px!important;padding:0!important;}' +
      'html body .wpdb-range .wpdb-prefix{font:400 9px/1 Roboto,system-ui,sans-serif!important;color:inherit!important;white-space:nowrap!important;margin:0 2px 0 0!important;padding:0!important;}' +
      'html body .wpdb-range .wpdb-day:active{background:rgba(128,128,128,.25)!important;}' +
      'html body .wpdb-range .wpdb-day:focus-visible{outline:2px solid currentColor!important;outline-offset:1px!important;}';
    style.textContent+='html body .wpdb-reply-heading,html body .wpdb-reply-heading *{font-size:8px!important;line-height:1.2!important;font-weight:700!important;text-align:center!important;text-size-adjust:none!important;-webkit-text-size-adjust:none!important;}';
    (document.head||document.documentElement).append(style);
    const days=['1','3','7','14','30','60','120'];
    const clean=t=>(t||'').replace(/[()\s\u00a0]/g,'');
    const expected='Last'+days.join('')+'days';
    function find(){
        for(const a of document.querySelectorAll('a[href]')){
            if(!days.includes(clean(a.textContent))||a.closest('#wpe-panel,#wph-dashboard,#wpm-nav,.reply,.wpdb-range'))continue;
            for(let p=a.parentElement,i=0;p&&i<5;p=p.parentElement,i++){
                if(p===document.body||p.matches('table,tr,tbody,thead,tfoot,main,section')||
                    p.querySelector('button,input,select,textarea,form,table,img,svg'))break;
                if(clean(p.textContent).toLowerCase()===expected.toLowerCase())return p;
            }
        }
        return null;
    }
    function fitReplyHeadings(range){
        if(!range)return;
        const row=range.closest('tr');
        const combined=!!row&&[...row.cells].some(c=>c.classList.contains('wpco-heading')||clean(c.textContent).toLowerCase()==='totalyours');
        const wanted=combined?['totalyours','last']:['totalreplies','userreplies','last'];
        const kind=c=>c.classList.contains('wpco-heading')?'totalyours':clean(c.textContent).toLowerCase();
        let cells=row?[...row.cells].filter(c=>wanted.includes(kind(c))):[];
        if(cells.length!==wanted.length){
            // Some mobile layouts use divs rather than native table cells.
            for(let p=range.parentElement,i=0;p&&p!==document.body&&i<5;p=p.parentElement,i++){
                const candidates=[...p.querySelectorAll('th,td,div,span')].filter(e=>
                    !e.contains(range)&&wanted.includes(clean(e.textContent).toLowerCase())&&
                    ![...e.children].some(c=>wanted.includes(clean(c.textContent).toLowerCase())));
                if(candidates.length===wanted.length&&new Set(candidates.map(kind)).size===wanted.length){
                    cells=candidates;break;
                }
            }
        }
        if(cells.length!==wanted.length||new Set(cells.map(kind)).size!==wanted.length)return;
        // Keep a shared size approximately 15% below v1.5's 9.5px.
        // Explicit sizing also avoids different inherited sizes on nested labels.
        const size='8px';
        for(const c of cells){
            if(c.matches('td,th')){
                c.style.setProperty('padding-left','2px','important');
                c.style.setProperty('padding-right','2px','important');
                c.style.setProperty('vertical-align','middle','important');
            }
            c.classList.add('wpdb-reply-heading');
            for(const e of [c,...c.querySelectorAll('*')]){
                e.style.setProperty('font-size',size,'important');
                e.style.setProperty('font-weight','700','important');
                e.style.setProperty('line-height','1.2','important');
                e.style.setProperty('white-space','normal','important');
                e.style.setProperty('letter-spacing','normal','important');
                e.style.setProperty('text-align','center','important');
            }
        }
    }
    function apply(){
        const existing=document.querySelector('.wpdb-range');
        if(existing){fitReplyHeadings(existing);return;}
        const host=find();
        if(!host)return;
        const links=[...host.querySelectorAll('a[href]')];
        const map=new Map();
        for(const a of links){
            const n=clean(a.textContent);
            if(!days.includes(n)||map.has(n))return;
            map.set(n,a);
        }
        if(map.size<6||map.size>7)return;
        // Preserve the original URLs and anchor nodes. No new requests or handlers.
        let selected=days.find(n=>!map.has(n));
        if(!selected){
            const marked=links.filter(a=>
                a.matches('[aria-current]:not([aria-current="false"]),.current,.selected,.active,b a,strong a')||
                a.querySelector('b,strong')||
                parseInt(getComputedStyle(a).fontWeight,10)>=600);
            if(marked.length===1)selected=clean(marked[0].textContent);
        }
        const range=document.createElement('span');
        range.className='wpdb-range';
        range.style.setProperty('display','flex','important');
        range.style.setProperty('width','100%','important');
        range.style.setProperty('justify-content','center','important');
        range.style.setProperty('margin','0','important');
        // If the selector is nested inside a dedicated cell, give its wrapper
        // the full available width without altering adjacent reply columns.
        const cell=host.closest('td,th');
        if(cell&&clean(cell.textContent).toLowerCase()===expected.toLowerCase()){
            cell.style.setProperty('text-align','center','important');
            for(let p=host;p&&p!==cell;p=p.parentElement){
                if(clean(p.textContent).toLowerCase()!==expected.toLowerCase())break;
                p.style.setProperty('display','block','important');
                p.style.setProperty('width','100%','important');
                p.style.setProperty('box-sizing','border-box','important');
            }
        }
        range.setAttribute('role','group');
        range.setAttribute('aria-label','Recent activity date range');
        const prefix=document.createElement('span');
        prefix.className='wpdb-prefix';
        prefix.textContent='Last';
        prefix.setAttribute('aria-hidden','true');
        range.append(prefix);
        for(const n of days){
            const a=map.get(n)||document.createElement('span');
            // Parentheses are only decoration; preserve any nested link markup if possible.
            if(clean(a.textContent)===n&&a.textContent.trim()!==n){
                const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
                let node;
                while((node=walker.nextNode()))node.nodeValue=node.nodeValue.replace(/[()]/g,'');
            }
            if(!map.has(n))a.textContent=n;
            a.classList.add('wpdb-day');
            if(n===selected){a.classList.add('wpdb-selected');if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','true');}
            if(!a.hasAttribute('aria-label'))a.setAttribute('aria-label','Last '+n+(n==='1'?' day':' days'));
            range.append(a);
        }
        const unit=document.createElement('span');
        unit.className='wpdb-unit';
        unit.textContent='days';
        unit.setAttribute('aria-hidden','true');
        range.append(unit);
        host.replaceChildren(range);
        fitReplyHeadings(range);
    }
    let frame=0;
    function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
    new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    window.addEventListener('resize',schedule);
    apply();
    [100,350,800,1500].forEach(ms=>setTimeout(schedule,ms));
})();
} catch (error) {
 console.error("mWP Consolidated: Day-Bubbles",error);
}


// ===== Bundled: Centred-Category-Headings v1.12 =====
if(wpLayoutEnabled('alignedActivity')) try {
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
        if(!wpLayoutEnabled('opBadges'))return;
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
        // Re-evaluated on each pass, including when mWP inserts pins after load.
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
                // Main mWP wraps the native links in a flex block. Keep that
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
} catch (error) {
 console.error("mWP Consolidated: Centred-Category-Headings",error);
}


// ===== Bundled: Combined-Replies v1.3 =====
if(wpLayoutEnabled('combinedReplies')) try {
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
})();
} catch (error) {
 console.error("mWP Consolidated: Combined-Replies",error);
}


// ===== Bundled: Recent-Activity v1.5 =====
if(wpLayoutEnabled('modernProfile')) try {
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
        #wpram-profile .wpram-online,
        #wpram-profile .wpram-offline {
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
        #wpram-profile .wpram-offline {border-color:#d34b4b66;background:#d34b4b14}
        #wpram-profile .wpram-offline .wpram-dot {background:#d34b4b}
        #wpram-profile .wpram-last-seen {font-size:11px;opacity:.75;margin-top:4px;overflow-wrap:anywhere}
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
        // Read the existing mWP setup identity, only for the matching profile.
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
        const offlineText=online&&!isOnline?norm(online.value.textContent):'';
        const lastSeen=offlineText.match(/^user was last online\s+(.+?)\.?$/i);
        const offlineBadge=!!lastSeen||/^user is (?:currently )?offline\.?$/i.test(offlineText);
        const wrapper=make('section',other?'wpram-other':null);wrapper.id='wpram-profile';
        const details=make('details','wpram-card');
        try{details.open=localStorage.getItem('wpRecentActivityProfileCollapsed_v2')==='0';}catch{details.open=false;}
        details.addEventListener('toggle',()=>{
            if(!wpLayoutEnabled('collapsibleProfile'))return;
            try{localStorage.setItem('wpRecentActivityProfileCollapsed_v2',details.open?'0':'1');}catch{}
        });
        const summary=make('summary',null,'About this user');
        if(!wpLayoutEnabled('collapsibleProfile')){details.open=true;summary.addEventListener('click',e=>e.preventDefault());}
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
        if(lastSeen)identity.append(make('div','wpram-last-seen','Last seen '+lastSeen[1]));
        header.append(avatar,identity);
        if(isOnline||offlineBadge){
            const badge=make('span',isOnline?'wpram-online':'wpram-offline',isOnline?'Online':'Offline');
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
} catch (error) {
 console.error("mWP Consolidated: Recent-Activity",error);
}


// ===== Bundled: Left-Pin v1.0 =====
if(wpLayoutEnabled('alignedActivity')) try {
(function () {
    'use strict';
    if (!/^\/user\/\d+\/?$/.test(location.pathname)) return;
    const style = document.createElement('style');
    style.textContent = `
        html body .wplp-cell {
            position: relative !important;
            padding-left: calc(var(--wplp-base, 8px) + 22px) !important;
        }
        html body .wplp-cell .wpa-thread-links {
            position: static !important;
        }
        html body .wplp-cell button.wph-pin.wplp-pin[data-wph-pin] {
            position: absolute !important;
            left: var(--wplp-base, 8px) !important;
            top: var(--wplp-top, 8px) !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 20px !important;
            height: 22px !important;
            min-width: 0 !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: transparent !important;
            opacity: 0.7;
            z-index: 1;
        }
        html body .wplp-cell button.wplp-pin svg {
            width: 12px !important;
            height: 12px !important;
            min-width: 0 !important;
            min-height: 0 !important;
        }
        html body .wplp-cell button.wplp-pin[aria-pressed="true"] {
            opacity: 1;
            color: #a67d2d !important;
        }
        html body .wplp-cell button.wplp-pin:active {
            opacity: 1;
        }
    `;
    (document.head || document.documentElement).appendChild(style);
    function apply() {
        document.querySelectorAll('button.wph-pin[data-wph-pin]').forEach(pin => {
            const row = pin.closest('tr, li');
            if (!row || row.closest('#wph-dashboard')) return;
            const id = pin.dataset.wphPin;
            const title = [...row.querySelectorAll('a[href]')].find(a => {
                try {
                    const url = new URL(a.href);
                    return url.pathname.replace(/\/$/, '') === '/thread/' + id &&
                        a.textContent.trim().length >= 3 &&
                        !/^\[?(first|last|goto|new|next|previous|\d+)\]?$/i.test(a.textContent.trim());
                } catch { return false; }
            });
            if (!title) return;
            const cell = title.closest('td') || title.parentElement;
            if (!cell || !cell.contains(pin)) return;
            if (!cell.classList.contains('wplp-cell')) {
                const padding = parseFloat(getComputedStyle(cell).paddingLeft) || 0;
                cell.style.setProperty('--wplp-base', padding + 'px');
                cell.classList.add('wplp-cell');
            }
            pin.classList.add('wplp-pin');
            const firstLine = title.getClientRects()[0];
            if (!firstLine) return;
            const bounds = cell.getBoundingClientRect();
            const top = Math.max(0, firstLine.top - bounds.top - cell.clientTop + (firstLine.height - 22) / 2);
            pin.style.setProperty('--wplp-top', top + 'px');
        });
    }
    let frame = 0;
    function schedule() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            apply();
        });
    }
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    [0, 100, 350, 800, 1500, 2500].forEach(ms => setTimeout(schedule, ms));
})();
} catch (error) {
 console.error("mWP Consolidated: Left-Pin",error);
}

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startCompanions,{once:true});
else startCompanions();
})();

// ===== Bundled: Archive Search v2.8 (limited experimental public trial) =====
;(function startPublicArchive(){
function start(){
if(!window.__wpUnified)return;
(function(){
'use strict';
if(window.__wpArchiveSearchTest||window.__wpThreadSearchExperiment)return;
const here=new URL(location.href),thread=here.pathname.match(/^\/thread\/([a-z0-9]+)\/?$/i)?.[1];
if(!thread||here.origin!=='https://forums.whirlpool.net.au'||['action','ux','ur','um'].some(k=>here.searchParams.has(k)))return;
window.__wpArchiveSearchTest=true;
const MAX_BYTES=3000000,MAX_RESULTS=100,MAX_SECTIONS=1,REQUEST_GAP=60000;
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const mk=(tag,t,c)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(c)e.className=c;return e;};
function btn(text,fn){const b=mk('button',text);b.type='button';b.addEventListener('click',fn);return b;}
const normal=s=>String(s||'').replace(/\s+/g,' ').trim();
const normalAuthor=s=>normal(String(s||'').replace(/[\u200B-\u200D\uFEFF⭐]/g,'')).toLowerCase();
function queryTerms(q){return Array.from(String(q).toLowerCase().matchAll(/"([^"]+)"|([^\s"]+)/g),m=>normal(m[1]||m[2])).filter(Boolean);}
function matchPost(p,terms,author){return (!author||normalAuthor(p.author).includes(normalAuthor(author)))&&terms.every(t=>p.body.toLowerCase().includes(t));}
function snippet(body,terms){const low=body.toLowerCase();const positions=terms.map(t=>low.indexOf(t)).filter(x=>x>=0);const start=Math.max(0,(positions.length?Math.min(...positions):0)-65);return {text:body.slice(start,start+260),before:start>0,after:body.length>start+260};}
function highlighted(node,body,terms){const x=snippet(body,terms),low=x.text.toLowerCase();let i=0;if(x.before)node.append('…');while(i<x.text.length){let pos=-1,term='';for(const t of terms){const p=low.indexOf(t,i);if(p>=0&&(pos<0||p<pos||p===pos&&t.length>term.length)){pos=p;term=t;}}if(pos<0){node.append(x.text.slice(i));break;}node.append(x.text.slice(i,pos),mk('mark',x.text.slice(pos,pos+term.length)));i=pos+term.length;}if(x.after)node.append('…');}

function idOf(post){const direct=post.id.match(/^rr?(\d+)$/)?.[1];if(direct)return direct;for(const e of $$('[id],[name]',post)){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}for(let e=post.previousElementSibling,i=0;e&&i<3&&!e.matches('.reply');e=e.previousElementSibling,i++){const m=(e.id||e.getAttribute('name')||'').match(/^r(\d+)$/);if(m)return m[1];}return null;}
function blockList(){try{const s=JSON.parse(localStorage.getItem('wpmPublic_v1:wpEnhancedSettings_v1')||'null');if(!s||s.block===false)return new Set();return new Set(String(s.blocked||'').split('\n').map(x=>x.split(',')[0].trim()).filter(x=>/^\d+$/.test(x)));}catch{return new Set();}}
function postDate(metadata){
 const nodes=$$('time,.replydate,.replytime,.replyposted,.postdate,.posted,[datetime]',metadata);
 const dateLike=t=>/^(?:posted\s+)?(?:today\b|yesterday\b|\d{4}[-/](?:[a-z]{3}|\d{1,2})[-/]\d{1,2}\b|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b|\d{1,2}\s+[a-z]{3,9}\s+\d{4}\b)/i.test(t);
 const clean=t=>normal(t).replace(/^posted\s+/i,'').replace(/\s+edited\b.*$/i,'');
 const candidates=[...nodes,...$$('*',metadata).filter(e=>!e.closest('.replyuser,.replyuser-inner')&&e.children.length<4)];
 let fallback='';
 for(const e of candidates){
  const t=clean(e.textContent),title=clean(e.getAttribute('title')),iso=normal(e.getAttribute('datetime'));
  if(iso&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso)){
   if(t&&dateLike(t)&&/\d{1,2}:\d{2}/.test(t))return t;
   return iso.replace('T',' ').replace(/(\d{2}:\d{2}):\d{2}(?:\.\d+)?/,'$1');
  }
  for(const value of [t,title]){
   if(!value||value.length>110||!dateLike(value))continue;
   if(/\d{1,2}:\d{2}/.test(value))return value;
   if(!fallback)fallback=value;
  }
 }
 return fallback;
}
function orderPosts(posts,newest){
 // Native numeric reply IDs provide chronological order; otherwise retain archive order.
 const allIds=posts.every(p=>Number.isSafeInteger(p.postId)&&p.postId>0);
 return [...posts].sort((a,b)=>{
  const delta=allIds?(a.postId-b.postId||a.order-b.order):a.order-b.order;
  return newest?-delta:delta;
 });
}
function extract(root,page,url,includeQuotes){
const list=[];
for(const [index,post] of $$('.reply',root).entries()){
const estimatedPage=(page-1)*SECTION_PAGES+Math.floor(index/20)+1;
if(index>=SECTION_PAGES*20)break;
if(post.matches('.wpe-block-hidden,.wpe-collapsed,[hidden]'))continue;
const authorLinks=$$('.replyuser a[href],.replyuser-inner a[href]',post).filter(a=>{try{return /^\/user\/\d+\/?$/.test(new URL(a.getAttribute('href'),url).pathname);}catch{return false;}});
const author=authorLinks.find(a=>normalAuthor(a.textContent))||authorLinks[0];
const body=$('.replytext',post);if(!author||!body||body.hidden)continue;
const aid=new URL(author.getAttribute('href'),url).pathname.match(/\d+/)?.[0];
const copy=body.cloneNode(true);
for(const e of $$('script,style,button,iframe,object,embed,template,.wpe-media,.wpe-quick-users,.wpm-toolbar,.wpe-block-placeholder,[hidden]',copy))e.remove();
if(!includeQuotes)for(const e of $$('blockquote,p.reference,.quote,.quoted',copy))e.remove();
for(const e of $$('br,p,div,li,blockquote,pre,h1,h2,h3',copy))e.append(' ');
const text=normal(copy.textContent);if(!text)continue;
const id=idOf(post);let link=null;
// Prefer Whirlpool's own permanent post reference, not an unpaged thread hash.
// Some archive templates expose the reference as plain text rather than an anchor.
const metadata=post.cloneNode(true);
for(const e of $$(' .replytext,blockquote,script,style,template',metadata))e.remove();
for(const a of $$('a[href]',metadata)){
 try{
 const u=new URL(a.getAttribute('href'),url);
 if(u.hostname==='whrl.pl'&&/^\/R[A-Za-z0-9]+$/.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password){link='https://whrl.pl'+u.pathname;break;}
 }catch{}
}
if(!link){
 const m=metadata.textContent.match(/\bwhrl\.pl\/(R[A-Za-z0-9]+)\b/);
 if(m)link='https://whrl.pl/'+m[1];
}
if(!link&&id){
 for(const a of $$('a[href]',metadata)){
  try{
   const u=new URL(a.getAttribute('href'),url);
   if(u.origin===here.origin&&u.pathname.replace(/\/$/,'')==='/thread/'+thread&&u.hash==='#r'+id&&/^[1-9]\d*$/.test(u.searchParams.get('p')||'')&&[...u.searchParams.keys()].every(k=>k==='p')){link=u.href;break;}
  }catch{}
 }
}
// If there is no native normal-view permalink, open the exact archive post instead.
if(!link&&id){const u=archiveURL(url.href);if(u){u.hash='r'+id;link=u.href;}}
if(!link)continue;
list.push({key:id||link,postId:id?Number(id):null,order:index,aid,author:normal(author.textContent.replace(/⭐/g,'')),date:postDate(metadata),body:text,page:estimatedPage,link});
}
return list;
}

function archiveURL(value,base=here){
 try{
 const u=new URL(value,base);
 if(u.origin!==here.origin||u.search||u.hash||u.username||u.password)return null;
 const m=u.pathname.match(/^\/archive\/([a-z0-9]+)(?:-([1-9]\d*))?\/?$/i);
 return m?.[1]===thread?u:null;
 }catch{return null;}
}
function sectionNumber(u){return Number(u.pathname.match(/-(\d+)\/?$/)?.[1]||1);}
// Archive sections observed to cover roughly 800 posts / 40 standard pages.
// Estimated navigation only: do not claim exact page coverage.
const SECTION_PAGES=40;
const sections=new Map(),nativeSections=new Map();
let range=null;
function recentRange(last){
 if(!Number.isSafeInteger(last)||last<1)return null;
 const lastSection=Math.ceil(last/SECTION_PAGES);
 return {first:(lastSection-1)*SECTION_PAGES+1,last,firstSection:lastSection,lastSection};
}
function pageCount(){
 const text=$('.wpp-current')?.textContent.replace(/,/g,'')||'';
 const count=text.match(/\d+\s*\/\s*(\d+)/);
 return count?Number(count[1]):null;
}
function collectSections(root=document,base=here){
 for(const a of $$('a[href]',root)){
  if(a.closest('.reply,#wpe-panel,#wpa-archive-search,form'))continue;
  const u=archiveURL(a.getAttribute('href'),base);
  if(u&&Number.isSafeInteger(sectionNumber(u)))nativeSections.set(sectionNumber(u),u.href);
 }
}
function configureRange(){
 if(attempted)return !!range;
 range=recentRange(pageCount());sections.clear();
 if(!range)return false;
 for(let n=range.firstSection;n<=range.lastSection;n++){
  const url=nativeSections.get(n)||new URL('/archive/'+thread+(n===1?'':'-'+n),here.origin).href;
  if(archiveURL(url))sections.set(n,url);
 }
 return sections.size>0;
}
let cache=null,attempted=false,requests=0,bytes=0,loadMs=0,controller=null,busy=false,dialog,query,author,quotes,exact,includeBlocked,search,stop,status,results;
const requestKey='wpArchiveTestLastRequest';
function previousRequest(){
 try{return Number(sessionStorage.getItem(requestKey)||0);}catch{throw Error('Session storage unavailable; request not made.');}
}
async function fetchSection(archive,signal){
 const safeURL=archiveURL(archive.href),n=sectionNumber(archive);
 if(!safeURL||n<range.firstSection||n>range.lastSection||sections.get(n)!==safeURL.href||requests>=MAX_SECTIONS)throw Error('Archive URL rejected. No request made.');
 if(Date.now()-previousRequest()<REQUEST_GAP)throw Error('Limited test: wait at least 60 seconds between archive requests.');
 if(signal.aborted)throw new DOMException('Stopped','AbortError');
 try{sessionStorage.setItem(requestKey,String(Date.now()));}catch{throw Error('Session storage unavailable; request not made.');}
 attempted=true;requests++;
 status.textContent='Loading latest archive section…';
 const requestController=new AbortController(),abort=()=>requestController.abort();
 signal.addEventListener('abort',abort,{once:true});
 const timeout=setTimeout(abort,12000);
 try{
 const res=await fetch(safeURL.href,{credentials:'omit',redirect:'error',cache:'default',signal:requestController.signal,referrerPolicy:'no-referrer'});
 if(res.redirected||!archiveURL(res.url)||res.url!==safeURL.href)throw Error('Unexpected archive response URL. Stopped.');
 if(!res.ok)throw Error('Archive HTTP '+res.status);
 if(!/text\/html/i.test(res.headers.get('content-type')||''))throw Error('Unexpected archive format');
 if(Number(res.headers.get('content-length')||0)>MAX_BYTES)throw Error('Archive too large for this limited test');
 let html='',sectionBytes=0;
 if(!res.body?.getReader)throw Error('This browser cannot enforce the archive download limit.');
 const reader=res.body.getReader(),decoder=new TextDecoder();
 try{while(true){const {done,value}=await reader.read();if(done)break;sectionBytes+=value.byteLength;bytes+=value.byteLength;if(sectionBytes>MAX_BYTES){await reader.cancel();throw Error('Archive exceeds 3 MB; stopped.');}html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{reader.releaseLock();}
 if(signal.aborted||requestController.signal.aborted)throw new DOMException('Stopped','AbortError');
 const template=document.createElement('template');template.innerHTML=html;
 const root=template.content;
 const back=$$('a[href]',root).some(a=>{try{const u=new URL(a.getAttribute('href'),archive);return u.origin===here.origin&&u.pathname.replace(/\/$/,'')==='/thread/'+thread&&!a.closest('.reply');}catch{return false;}});
 if(!back||!$('.reply .replytext',root))throw Error('Unrecognised archive markup. No other pages requested.');
 return {archivePosts:$$('.reply',root).length,withQuotes:extract(root,n,archive,true),withoutQuotes:extract(root,n,archive,false)};
 }finally{clearTimeout(timeout);signal.removeEventListener('abort',abort);requestController.abort();}
}
async function getArchive(){
 if(cache)return cache;
 if(attempted)throw Error('One archive request per page load. No automatic retries.');
 if(!configureRange()||sections.size!==MAX_SECTIONS)throw Error('Cannot determine latest archive section. No request made.');
 const n=range.lastSection,archive=archiveURL(sections.get(n));
 if(!archive)throw Error('Invalid archive URL. No request made.');
 if(Date.now()-previousRequest()<REQUEST_GAP)throw Error('Limited test: wait at least 60 seconds between archive requests.');
 controller=new AbortController();
 const signal=controller.signal,started=performance.now();
 try{
  const data=await fetchSection(archive,signal);
  if(!data.withQuotes.length)throw Error('No readable posts found in archive. No fallback requests.');
  cache={...data,section:n};
  return cache;
 }finally{loadMs=Math.round(performance.now()-started);controller=null;}
}
function filterBlocked(posts,blocked,include){return include?posts:posts.filter(p=>!blocked.has(p.aid));}
async function run(){
 if(busy)return;
 const terms=exact.checked?[normal(query.value).toLowerCase()].filter(Boolean):queryTerms(query.value),name=normal(author.value);
 if(!terms.length&&!name){status.textContent='Enter a keyword or username.';return;}
 busy=true;search.disabled=true;stop.disabled=false;results.replaceChildren();
 status.textContent=cache?'Searching cached archive locally…':'Preparing recent archive search…';
 try{
 const wasCached=!!cache,data=await getArchive(),allPosts=quotes.checked?data.withQuotes:data.withoutQuotes;
 const blocked=blockList(),posts=filterBlocked(allPosts,blocked,includeBlocked.checked),excluded=allPosts.length-posts.length;
 const found=posts.filter(p=>matchPost(p,terms,name));
 let newest=true,matches=orderPosts(found,newest),shown=0,list=mk('div');
 const sortRow=mk('div',null,'wpa-sort-row'),sortButton=btn('Newest first ↓',()=>{
  newest=!newest;sortButton.textContent=newest?'Newest first ↓':'Oldest first ↑';matches=orderPosts(found,newest);shown=0;list.replaceChildren();showMore();
 });
 sortButton.setAttribute('aria-label','Toggle newest or oldest first');
 if(found.length){sortRow.append(mk('small','Sort results'),sortButton);results.append(sortRow,list);}
 function showMore(){
 const end=Math.min(matches.length,shown+MAX_RESULTS);
 for(const p of matches.slice(shown,end)){
 const row=mk('article',null,'wpa-archive-result'),link=mk('a',p.author);link.href=p.link;
 link.title=p.link.includes('/archive/')?'Open archived post':'Open original post';
 link.addEventListener('click',()=>{if(dialog?.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}});
 const resultHead=mk('div',null,'wpa-result-head'),go=mk('a','Go to post','wpa-go-post');
 go.href=p.link;go.title=link.title;go.setAttribute('aria-label','Go to post by '+p.author);
 go.addEventListener('click',()=>{if(dialog?.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}});
 resultHead.append(link,go);
 const body=mk('p');highlighted(body,p.body,terms);row.append(resultHead);if(blocked.has(p.aid))row.append(mk('small','Blocked user'));row.append(mk('small',p.date||'Date and time unavailable','wpa-result-date'));row.append(body);list.append(row);
 }
 shown=end;
 status.textContent=matches.length+' matches · '+posts.length+' searchable posts of '+data.archivePosts+' archive posts · '+(excluded?excluded+' blocked posts excluded · ':'')+(wasCached?'0 new requests (memory cache)':requests+' archive request(s) · '+(bytes/1024).toFixed(0)+' KB')+' · '+'Archive section '+data.section+' · Estimated pages '+range.first+'–'+range.last+' · '+'Showing '+shown+' of '+matches.length+'.';
 if(shown<matches.length){const more=btn('Show next '+Math.min(MAX_RESULTS,matches.length-shown)+' results (no requests)',()=>{more.remove();showMore();});list.append(more);}
 }
 showMore();
 if(!matches.length){
  results.append(mk('p','No matching posts in this archive section. Older sections are not searched.'));
  const names=[...new Set(posts.map(p=>p.author).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  if(names.length){
   const details=mk('details'),summary=mk('summary','View '+names.length+' searchable usernames (cached)');
   details.append(summary,mk('p',names.join(' · ')));results.append(details);
  }
 }
 const area=$('.wpa-scroll-body',dialog);
 if(area)area.scrollTop+=status.getBoundingClientRect().top-area.getBoundingClientRect().top-8;
 }catch(e){status.textContent=(e.name==='AbortError'?'Stopped or timed out':String(e.message||e))+' · '+requests+' archive request(s).';}
 finally{busy=false;search.disabled=false;stop.disabled=true;}
}
function enableSwipeClose(panel,handle){
 let start=null;
 function reset(){start=null;}
 panel.addEventListener('touchstart',e=>{
  reset();
  if(e.touches.length!==1||!handle.contains(e.target)||e.target.closest('button,a,input,select,textarea,label,[contenteditable]'))return;
  const t=e.touches[0];start={id:t.identifier,x:t.clientX,y:t.clientY};
 },{passive:true});
 panel.addEventListener('touchmove',e=>{
  if(!start)return;
  if(e.touches.length!==1||panel.scrollTop>2){reset();return;}
  const t=e.touches[0];if(t.identifier!==start.id){reset();return;}
  const dx=t.clientX-start.x,dy=t.clientY-start.y;
  if(dy<-12||(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy))){reset();return;}
  if(dy>14&&dy>Math.abs(dx)*1.5&&e.cancelable)e.preventDefault();
 },{passive:false});
 panel.addEventListener('touchend',e=>{
  if(!start)return;
  const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
  const origin=start;reset();
  if(!t||panel.scrollTop>2||e.touches.length)return;
  const dy=t.clientY-origin.y,dx=t.clientX-origin.x;
  if(dy>=80&&dy>Math.abs(dx)*1.5){
   if(e.cancelable)e.preventDefault();
   controller?.abort();
   if(typeof panel.close==='function')panel.close();else panel.removeAttribute('open');
  }
 },{passive:false});
 panel.addEventListener('touchcancel',reset,{passive:true});
 panel.addEventListener('close',reset);
}
function open(){
 if(!dialog){
 dialog=mk('dialog');dialog.id='wpa-archive-search';
 const grip=mk('div',null,'wpa-swipe-grip');grip.setAttribute('aria-hidden','true');
 const close=btn('Close',()=>dialog.close()),head=mk('header'),heading=mk('div');heading.append(mk('h2','Search archive'),mk('small','v2.8 · Experimental'));head.append(heading,close);
 query=mk('input');query.type='search';query.placeholder='Keywords or "exact phrase"';query.maxLength=160;query.setAttribute('aria-label','Search keywords');query.name='wp_archive_terms';
 author=mk('input');author.type='search';author.placeholder='Post author (optional)';author.maxLength=80;author.setAttribute('aria-label','Filter by post author');author.name='wp_archive_post_author';
 for(const field of [query,author]){
  field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false;
  field.setAttribute('data-lpignore','true');field.setAttribute('data-1p-ignore','true');field.setAttribute('data-bwignore','true');field.setAttribute('data-form-type','other');
 }
 quotes=mk('input');quotes.type='checkbox';const label=mk('label');label.append(quotes,' Include quoted text');
 exact=mk('input');exact.type='checkbox';const exactLabel=mk('label');exactLabel.append(exact,' Exact phrase');
 includeBlocked=mk('input');includeBlocked.type='checkbox';const blockedLabel=mk('label');blockedLabel.append(includeBlocked,' Include blocked users');
 search=btn('Search archive',run);search.className='wpa-primary';stop=btn('Stop',()=>controller?.abort());stop.disabled=true;
 const actions=mk('div',null,'wpa-archive-actions');actions.append(search,stop);
 const note=mk('p','Searches cover the latest archive section (up to approximately 40 pages).'+(range?' Estimated pages '+range.first+'–'+range.last+'.':''),'wpa-scope-note');
 const aboutPanel=mk('section',null,'wpa-about-panel');aboutPanel.id='wpa-archive-about';aboutPanel.hidden=true;
 const aboutButton=btn('About archive search limits',()=>{
  const expanded=aboutPanel.hidden;aboutPanel.hidden=!expanded;
  aboutButton.setAttribute('aria-expanded',String(expanded));
 });
 aboutButton.className='wpa-about-button';aboutButton.setAttribute('aria-controls',aboutPanel.id);aboutButton.setAttribute('aria-expanded','false');
 aboutPanel.append(mk('p','Archive search is designed to minimise requests to Whirlpool. It searches only the latest estimated public archive section, which contains up to approximately 40 normal pages (800 posts). The newest section may contain fewer posts. Searching additional sections would require additional requests, so this feature deliberately does not do that.'));
 const limits=mk('ul');
 for(const item of [
  'Strictly one archive request attempt per thread page load, initiated manually by pressing Search archive.',
  'At least 60 seconds between archive requests in the same browser tab, including after navigating or refreshing.',
  'Only same-origin public archive URLs for the current thread are permitted. Ordinary thread pages are never fetched by the search.',
  'No redirects, login credentials or cookies are sent with the archive request.',
  'No automatic retries, prefetching, scheduled or background downloading.',
  '3 MB response-size limit and 12-second request timeout. Stop or close the search to cancel an active request.',
  'If a request fails, returns unexpected content or exceeds the limits, the search stops. There is no fallback to ordinary page scraping.',
  'Downloaded posts are processed locally in memory; repeat searches, changes to search filters and showing more results require no additional archive requests.',
  'At most 800 archive post elements are examined. Results are shown in batches of 100.',
  'Blocked users are excluded by default. Include blocked users changes only the local search filter, not your block list, and makes no additional archive requests.',
  'Archive HTML is parsed in an inert template, not inserted into the live page. No embedded archive media or scripts are intentionally loaded or executed.',
  'The search cache is not saved permanently and is discarded when the page is unloaded.'
 ])limits.append(mk('li',item));
 aboutPanel.append(limits,mk('p','These safeguards reduce request volume. Archive search is an experimental, limited trial and may be removed at Whirlpool\'s request. mWP is not an official Whirlpool product.'));
 status=mk('p','');status.setAttribute('role','status');
 results=mk('div',null,'wpa-archive-results');
 const fixedHead=mk('div',null,'wpa-fixed-head');fixedHead.append(grip,head);
 const scrollBody=mk('div',null,'wpa-scroll-body');scrollBody.append(query,author,exactLabel,label,blockedLabel,actions,note,aboutButton,aboutPanel,status,results);
 dialog.append(fixedHead,scrollBody);enableSwipeClose(dialog,fixedHead);
 document.body.append(dialog);dialog.addEventListener('close',()=>controller?.abort());dialog.addEventListener('cancel',()=>controller?.abort());
 query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
 }
 if(!dialog.open){if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');$('.wpa-scroll-body',dialog).scrollTop=0;}
}
const style=mk('style');style.textContent=`
#wpa-archive-entry{display:flex;justify-content:center;margin:8px 0}
html body .wps-preview-top.wpa-with-archive{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important}
html body .wps-preview-top.wpa-with-archive #wpa-archive-entry{margin:0!important;min-width:0}
html body .wps-preview-top.wpa-with-archive #wpa-archive-button{padding:5px 7px!important;font-size:12px!important;white-space:nowrap!important}
#wpa-archive-button{padding:7px 12px;border:1px solid #8887;border-radius:9px;background:transparent;color:inherit;font:600 13px system-ui,sans-serif}
#wpa-archive-search{width:min(94vw,580px)!important;max-height:70vh!important;max-height:70svh!important;margin:auto!important;inset:0!important;overflow:hidden!important;box-sizing:border-box!important;border:1px solid #80808088!important;border-radius:16px!important;background:#20242c!important;color:#f3f5f8!important;color-scheme:dark!important;padding:0!important;font:15px/1.45 system-ui,sans-serif!important;overscroll-behavior:contain}
html body #wpa-archive-search[open]{display:flex!important;flex-direction:column!important;position:fixed!important;inset:0!important;margin:auto!important;height:fit-content!important;min-height:0!important;width:min(90vw,580px)!important}
html body #wpa-archive-search:not([open]){display:none!important}
html body #wpa-archive-search .wpa-fixed-head{flex:0 0 auto;min-width:0;padding:12px 15px 9px;background:#20242c;border-bottom:1px solid #80808044;touch-action:none}
html body #wpa-archive-search .wpa-scroll-body{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;padding:12px 15px 15px;-webkit-overflow-scrolling:touch}
html body #wpa-archive-search .wpa-fixed-head header{margin:0!important}
#wpa-archive-search::backdrop{background:#0008}html body #wpa-archive-search,html body #wpa-archive-search *{box-sizing:border-box;color:#f3f5f8!important;text-shadow:none!important}html body #wpa-archive-search input::placeholder{color:#b8c1cd!important;opacity:1!important}html body #wpa-archive-search select,html body #wpa-archive-search option{background:#29333f!important;color:#f3f5f8!important}
#wpa-archive-search .wpa-swipe-grip{height:18px;margin:-6px 0 3px!important;display:flex;justify-content:center;align-items:center;touch-action:none}
#wpa-archive-search .wpa-swipe-grip::before{content:'';width:35px;height:4px;border-radius:4px;background:#a7b2c280}
#wpa-archive-search header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
#wpa-archive-search h2{font:700 19px system-ui,sans-serif!important;color:inherit!important;background:none!important;margin:0!important}
#wpa-archive-search select,#wpa-archive-search input:not([type=checkbox]){width:100%!important;padding:10px!important;border:1px solid #8888!important;border-radius:8px!important;background:transparent!important;color:inherit!important;font:16px system-ui,sans-serif!important;margin:4px 0 8px!important}
#wpa-archive-search label{display:block;margin:5px 0!important;color:inherit!important}
html body #wpa-archive-search button[hidden]{display:none!important}
#wpa-archive-search button{border:1px solid #8888!important;border-radius:8px!important;padding:8px!important;font:600 13px system-ui,sans-serif!important;color:inherit!important;background:#8882!important;cursor:pointer;white-space:normal!important}
#wpa-archive-search button.wpa-primary{background:#2563eb!important;border-color:#2563eb!important;padding:9px 15px!important}\nhtml body #wpa-archive-search .wpa-scope-note{font-size:13px!important;color:#b8c1cd!important}\n#wpa-archive-search button:disabled{opacity:.4!important;cursor:default}
html body #wpa-archive-search .wpa-about-panel[hidden]{display:none!important}
html body #wpa-archive-search .wpa-about-button{background:transparent!important;border-color:#8886!important;color:#9dc9ff!important;font-size:13px!important;margin:2px 0 6px!important;text-align:left}
#wpa-archive-search .wpa-about-panel{border:1px solid #8885;border-radius:9px;padding:10px;margin:3px 0 10px;font-size:13px;line-height:1.45}
#wpa-archive-search .wpa-about-panel ul{padding-left:20px!important;margin:8px 0!important;list-style:disc!important}
#wpa-archive-search .wpa-about-panel li{display:list-item!important;margin:5px 0!important}
#wpa-archive-search .wpa-archive-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#wpa-archive-search .wpa-archive-result{border-top:1px solid #8885;padding:10px 0!important;overflow-wrap:anywhere}
#wpa-archive-search .wpa-archive-result a{font-weight:700!important;color:inherit!important;text-decoration:underline!important}
#wpa-archive-search .wpa-sort-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}
html body #wpa-archive-search .wpa-sort-row button{color:#9dc9ff!important;border-color:#9dc9ff66!important;font-size:13px!important}
html body #wpa-archive-search .wpa-result-date{font-size:12px!important;margin:3px 0 6px!important}
#wpa-archive-search .wpa-result-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
#wpa-archive-search .wpa-result-head>a:first-child{min-width:0;overflow-wrap:anywhere}
html body #wpa-archive-search .wpa-archive-result a.wpa-go-post{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto;white-space:nowrap!important;padding:6px 10px!important;min-height:32px;line-height:1.25!important;border:1px solid #9dc9ff66!important;border-radius:7px!important;background:#9dc9ff12!important;color:#9dc9ff!important;font:600 12px system-ui,sans-serif!important;text-decoration:none!important}
html body #wpa-archive-search .wpa-archive-result a.wpa-go-post:active{background:#9dc9ff30!important}
#wpa-archive-search small{display:block;opacity:.75;margin-top:2px}#wpa-archive-search p{margin:6px 0!important;color:inherit!important;font:inherit!important}
html body #wpa-archive-search mark{background:#ffd85e!important;color:#171717!important}html body #wpa-archive-search .wpa-archive-result a{color:#9dc9ff!important}html body #wpa-archive-search small{color:#c1cad5!important;opacity:1!important}
`;
(document.head||document.documentElement).append(style);
function mount(){
 if($('#wpa-archive-entry')||$('#wps-thread-button')||window.__wpThreadSearchExperiment)return;
 const first=$('.reply');if(!first)return;
 collectSections();configureRange();
 const entry=mk('div');entry.id='wpa-archive-entry';
 const button=btn('⌕ Search archive',open);button.id='wpa-archive-button';
 if(!range){button.disabled=true;button.textContent='Archive unavailable';button.title='Thread page count unavailable.';}
 entry.append(button);first.before(entry);placeButton();
}
function placeButton(){
 const entry=$('#wpa-archive-entry'),top=$('.wps-preview-top');
 if(!entry||!top||top.contains(entry)||top.children.length!==2)return;
 top.insertBefore(entry,top.children[1]);top.classList.add('wpa-with-archive');
}
mount();[800,2000,3600].forEach(ms=>setTimeout(()=>{collectSections();if(!attempted)configureRange();const b=$('#wpa-archive-button');if(b&&range){b.disabled=false;b.textContent='⌕ Search archive';}mount();placeButton();},ms));
window.addEventListener('pagehide',()=>controller?.abort());
})();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// ===== Illustrated Avatars 2.0.2 — embedded assets, no additional requests =====
;(function(){
function startIllustratedAvatars(){
(function(){
'use strict';
if(window.__wpIllustratedAvatarDev||!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
window.__wpIllustratedAvatarDev=true;
const groups={"Gaming":[["robot","Space robot","🤖"],["hunter","Treasure hunter","🧭"],["marine","Space marine","🛡️"],["commando","Armoured commando","🎖️"],["ps","Console shapes","🎮"],["xbox","Green X","✖️"],["steam","PC gaming gear","⚙️"],["lambda","Lambda","λ"],["vice","Tropical couple","🌴"],["vice-croc","Tropical crocodile","🐊"],["robot-wave","Robot wave","🤖"],["robot-peace","Robot peace","✌️"],["robot-thumb","Robot thumbs up","👍"],["marine-alt","Space marine II","🛡️"],["hunter-alt","Treasure hunter II","🧭"],["hunter-gold","Treasure hunter III","🏆"],["hunter-jungle","Jungle adventurer","🗺️"],["commando-alt","Armoured veteran","🎖️"],["ps-alt","Colourful controller shapes","🎮"],["xbox-alt","Green orbit X","✖️"],["cinema-1-3","Shadow assassin",""],["cinema-1-4","Autumn samurai",""],["cinema-1-5","Neon gamer",""],["cinema-2-6","Arcane wizard",""],["cinema-5-1","Blue phoenix",""],["cinema-5-2","Ember sentinel",""],["neon-1-2","Masked neon rogue",""],["neon-1-3","Cybernetic visor",""],["neon-1-4","Cherry samurai",""],["neon-2-1","Silver-haired swordsman",""],["neon-2-5","Cyberpunk portrait",""],["neon-3-1","Molten dragon",""],["neon-3-2","Cyber husky",""],["neon-4-3","Cyber tiger",""],["neon-4-4","Lightning mage",""],["neon-4-7","Neon mask",""],["neon-5-6","Floating castle",""],["art-1-5","Sapphire dragon",""],["art-1-7","Scarlet rogue",""],["steph-001","Moss knight",""],["steph-004","Mushroom wizard",""],["steph-011","Snowboarding ghost",""],["steph-141","Raven scholar",""]],"Movies & TV":[["cyborg","Cybernetic outlaw","🦾"],["archaeologist","Archaeologist","🤠"],["heavy","Heavy armoured soldier","🪖"],["veteran","Scarred soldier","🎖️"],["cinema-2-2","Viking warrior",""],["cinema-2-5","Sinister clown",""],["cinema-3-5","Deep-sea diver",""],["cinema-4-2","Tyrannosaur",""],["cinema-4-3","Western outlaw",""],["cinema-4-4","Armoured bounty hunter",""],["cinema-5-4","Crowned skull",""],["neon-1-1","White space trooper",""],["neon-1-6","Noir detective",""],["neon-2-3","City monster",""],["neon-3-5","Grey alien",""],["neon-3-6","Spartan helmet",""],["neon-4-1","Skull astronaut",""],["neon-5-2","Plague doctor",""],["art-1-6","Pirate skull",""]],"Technology":[["green-eye","Green graphics eye","👁️"],["red-chip","Red processor emblem","💻"],["green-armor","Green tech armour","🤖"],["red-armor","Red tech armour","🤖"],["green-brand","Green graphics soldier","🎮"],["red-brand","Red graphics soldier","🎮"],["neon-2-2","Neon controller",""],["neon-3-7","Submarine",""],["neon-4-2","Green controller",""],["steph-034","Red processor",""],["steph-037","Illuminated keyboard",""],["steph-041","Satellite dish",""]],"Animals":[["lion","Golden lion","🦁"],["wolf","Moonlit wolf","🐺"],["neon-4-6","Golden-eyed owl",""],["art-1-1","Snow leopard",""],["art-1-2","Autumn fox",""],["art-1-3","Highland stag",""],["art-1-4","Barn owl",""],["steph-045","Mandarin duck",""],["steph-049","Orca",""],["steph-051","Black panther",""],["steph-053","Manta ray",""],["steph-057","Blue butterfly",""],["steph-150","Macaw",""],["steph-155","Peacock",""],["steph-159","Clownfish",""],["steph-103","Jellyfish",""]],"Humour & Fun":[["pug","Dapper pug","🐶"],["cinema-2-4","Holiday sloth",""],["cinema-3-2","Tuxedo cat",""],["cinema-4-5","Cool panda",""],["neon-1-5","Aviator raccoon",""],["neon-2-6","Headphone skull",""],["neon-3-3","Cool duck",""],["neon-5-4","DJ cat",""],["neon-5-5","Crowned gorilla",""],["steph-123","Frog businessman",""],["steph-126","Astronaut pigeon",""],["steph-128","Moustached coffee mug",""],["steph-133","Robot vacuum",""],["steph-191","Shark in a suit",""],["steph-194","Gaming llama",""],["steph-197","Goldfish driving a bus",""]],"Nature & Space":[["saturn","Golden Saturn","🪐"],["cinema-1-1","Blue astronaut",""],["cinema-3-1","Crimson bonsai",""],["cinema-4-1","Lunar explorer",""],["cinema-5-3","Northern lights",""],["neon-2-7","Beach sunset",""],["neon-4-5","Storm lighthouse",""],["neon-5-1","Mountain lake",""],["art-2-2","Lavender countryside",""],["art-2-4","Sunset sailing",""],["art-2-5","Cherry blossom",""],["art-2-6","Ancient arch",""],["art-2-7","Forest waterfall",""],["art-3-5","Spiral galaxy",""],["art-5-5","Molten rock",""],["art-5-6","Ice crystal",""],["steph-096","Ocean wave",""],["steph-101","Sunflower",""],["steph-104","Desert arch",""]],"Cheeky & Negative":[["red-x","Crimson X",""]],"Watercolour":[["koi-watercolour","Koi pond",""],["fox-watercolour","Painted fox",""],["sail-watercolour","Moonlit sailboat",""],["peony-watercolour","Pink peony",""],["alpine-watercolour","Alpine lake",""],["art-4-2","Painted lion",""],["art-4-3","Sunlit sailing",""],["art-4-4","Cottage bridge",""],["art-4-5","Painted blossoms",""],["art-4-7","Mediterranean village",""]],"Abstract":[["gold-spiral","Golden spiral",""],["crystal-orb","Prismatic crystal",""],["chrome-vortex","Liquid chrome",""],["emerald-marble","Emerald and gold",""],["cosmic-spiral","Cosmic spiral",""],["cinema-3-6","Geometric owl",""],["art-3-1","Luminous lotus",""],["art-3-3","Prism diamond",""],["art-3-4","Interlocking metals",""],["art-3-6","Crystal cube",""],["art-3-7","Silk ribbons",""],["art-5-1","Neon wave",""],["art-5-2","Gold honeycomb",""],["art-5-3","Electric plasma",""],["art-5-4","Gold and steel waves",""],["art-5-7","Fire and water",""],["steph-075","Orange infinity loop",""],["steph-082","Impossible staircase",""],["steph-088","Optical spiral",""],["steph-185","Amethyst",""]],"Premium & Lifestyle":[["cinema-5-6","Midnight sports car",""],["neon-2-4","Orange supercar",""],["neon-5-3","Cocktail glass",""],["art-3-2","Golden hourglass",""],["art-4-1","Marble bust",""],["steph-023","Vintage glamour",""],["steph-059","Gold ceramic bowl",""],["steph-064","Golden swan",""],["steph-066","Crescent jewellery",""],["steph-070","Decorative mosaic",""],["steph-107","Luxury watch",""],["steph-113","Vintage camera",""],["steph-115","Grand piano",""],["steph-118","Coffee machine",""],["steph-169","Gramophone",""]],"Horror":[["horror-1-1","Screaming mask",""],["horror-1-2","Hockey mask",""],["horror-1-3","Nightmare stalker",""],["horror-1-4","Pin-faced phantom",""],["horror-1-5","Silent mask",""],["horror-1-6","Distressed mask",""],["horror-2-1","Red balloon clown",""],["horror-2-2","Mechanical puppet",""],["horror-2-3","Haunted doll",""],["horror-2-4","Screen spectre",""],["horror-2-5","Alien creature",""],["horror-2-6","Extraterrestrial hunter",""],["horror-3-1","Vampire",""],["horror-3-2","Werewolf",""],["horror-3-3","Frankenstein monster",""],["horror-3-4","Bride of the monster",""],["horror-3-5","Undead wanderer",""],["horror-3-6","Grim reaper",""],["horror-4-1","Haunted house",""],["horror-4-2","Haunted twins",""],["horror-4-3","Midnight jester",""],["horror-4-4","Dark spectre",""],["horror-4-5","Horned demon",""],["horror-4-6","Crawling ghost",""],["horror-5-1","Great white shark",""],["horror-5-2","Sinister fisherman",""],["horror-5-3","Spiral blade",""],["horror-5-4","Ember revenant",""],["horror-5-5","Night creature",""],["horror-5-6","Pumpkin scarecrow",""]]};
const all=Object.values(groups).flat(), byId=new Map(all.map(a=>[a[0],a]));
// Freeze this initial automatic pool for future releases. Manual choices use stable string IDs.
const autoPool=["robot","hunter","marine","commando","ps","xbox","steam","lambda","vice","vice-croc","cyborg","archaeologist","green-eye","red-chip","lion","wolf","pug","saturn","koi-watercolour","fox-watercolour","sail-watercolour","peony-watercolour","alpine-watercolour","gold-spiral","crystal-orb","chrome-vortex","emerald-marble","cosmic-spiral","cinema-1-1","cinema-1-3","cinema-1-4","cinema-1-5","cinema-2-2","cinema-2-4","cinema-2-5","cinema-2-6","cinema-3-1","cinema-3-2","cinema-3-5","cinema-3-6","cinema-4-1","cinema-4-2","cinema-4-3","cinema-4-4","cinema-4-5","cinema-5-1","cinema-5-2","cinema-5-3","cinema-5-4","cinema-5-6","neon-1-1","neon-1-2","neon-1-3","neon-1-4","neon-1-5","neon-1-6","neon-2-1","neon-2-2","neon-2-3","neon-2-4","neon-2-5","neon-2-6","neon-2-7","neon-3-1","neon-3-2","neon-3-3","neon-3-5","neon-3-6","neon-3-7","neon-4-1","neon-4-2","neon-4-3","neon-4-4","neon-4-5","neon-4-6","neon-4-7","neon-5-1","neon-5-2","neon-5-3","neon-5-4","neon-5-5","neon-5-6","art-1-1","art-1-2","art-1-3","art-1-4","art-1-5","art-1-6","art-1-7","art-2-2","art-2-4","art-2-5","art-2-6","art-2-7","art-3-1","art-3-2","art-3-3","art-3-4","art-3-5","art-3-6","art-3-7","art-4-1","art-4-2","art-4-3","art-4-4","art-4-5","art-4-7","art-5-1","art-5-2","art-5-3","art-5-4","art-5-5","art-5-6","art-5-7","horror-1-1","horror-1-2","horror-1-3","horror-1-4","horror-1-5","horror-1-6","horror-2-1","horror-2-2","horror-2-3","horror-2-4","horror-2-5","horror-2-6","horror-3-1","horror-3-2","horror-3-3","horror-3-4","horror-3-5","horror-3-6","horror-4-1","horror-4-2","horror-4-3","horror-4-4","horror-4-5","horror-4-6","horror-5-1","horror-5-2","horror-5-3","horror-5-4","horror-5-5","horror-5-6","steph-001","steph-004","steph-011","steph-141","steph-023","steph-059","steph-064","steph-066","steph-070","steph-034","steph-037","steph-041","steph-045","steph-049","steph-051","steph-053","steph-057","steph-150","steph-155","steph-159","steph-075","steph-082","steph-088","steph-185","steph-096","steph-101","steph-103","steph-104","steph-107","steph-113","steph-115","steph-118","steph-169","steph-123","steph-126","steph-128","steph-133","steph-191","steph-194","steph-197"];
const key='wpmAvatarDev_v1:';
function read(k,f){try{return JSON.parse(localStorage.getItem(key+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{alert('Unable to save avatar settings. Browser storage may be full.');return false}}
let prefs=Object.assign({enabled:true,size:52,overrides:{}},read('prefs',{}));
if(!prefs.overrides||typeof prefs.overrides!=='object'||Array.isArray(prefs.overrides))prefs.overrides={};
if(![48,52].includes(+prefs.size))prefs.size=52;else prefs.size=+prefs.size;
let artwork=window.__mwpBeta14Artwork||{}, decoded=new Map(), generation=0;
let artworkLoadPromise=null;
function loadArtwork(){
 if(Object.keys(artwork).length)return Promise.resolve(true);
 if(artworkLoadPromise)return artworkLoadPromise;
 artworkLoadPromise=new Promise(resolve=>{
  const script=document.createElement('script');
  script.src='https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/mWP-beta14-performance-test/experimental/mWP-Beta14-Avatar-Artwork.js';
  script.async=true;
  script.onload=()=>{artwork=window.__mwpBeta14Artwork||{};resolve(Object.keys(artwork).length>0);schedule()};
  script.onerror=()=>resolve(false);
  (document.head||document.documentElement).append(script);
 });
 return artworkLoadPromise;
}
function hash(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}n^=n>>>16;n=Math.imul(n,0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);n^=n>>>16;return n>>>0}
function automatic(id){return autoPool[hash(id)%autoPool.length]}
function selected(id){return Object.hasOwn(artwork,prefs.overrides[id])?prefs.overrides[id]:automatic(id)}
function userId(av){const post=av.closest('.reply');const h=av.closest('.replyuser,.replyuser-inner,.wpcu-row')||post?.querySelector('.replyuser');const a=h&&Array.from(h.querySelectorAll('a[href]')).find(x=>/^\/user\/\d+\/?$/.test(x.pathname));return a?.pathname.match(/\d+/)?.[0]}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
const style=el('style');style.textContent=
'html body .reply .wpm-avatar.wpad-active{position:relative!important;width:var(--wpad-size,52px)!important;height:var(--wpad-size,52px)!important;min-width:var(--wpad-size,52px)!important;max-width:var(--wpad-size,52px)!important;flex:0 0 var(--wpad-size,52px)!important;overflow:hidden!important;border-radius:50%!important;font-size:0!important;background:transparent!important;cursor:pointer!important;padding:0!important;margin:0!important;box-sizing:border-box!important}'+
'html body .reply .wpcu-row .wpm-avatar.wpad-active{width:var(--wpad-size,52px)!important;height:var(--wpad-size,52px)!important;min-width:var(--wpad-size,52px)!important}'+
'.wpad-art{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;box-sizing:border-box;isolation:isolate;background:#27364c;color:white;font-size:22px;line-height:1}.wpad-art canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%}'+
'.wpad-overlay{position:fixed;inset:0;background:#000a;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font:14px system-ui,sans-serif;color:#eef2f7}.wpad-panel{width:min(460px,100%);max-height:86vh;max-height:86dvh;display:flex;flex-direction:column;gap:9px;background:#20242c;border:1px solid #596475;border-radius:14px;padding:14px;box-sizing:border-box;box-shadow:0 10px 40px #0008;overflow:hidden}.wpad-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.wpad-panel button,.wpad-panel select{font:inherit;border:1px solid #65758a;background:#303946;color:#f5f7fb;border-radius:7px;padding:8px;box-sizing:border-box}.wpad-panel button{cursor:pointer}.wpad-panel select{width:100%}.wpad-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:70px;align-content:start;align-items:stretch;flex:1 1 auto;gap:6px;overflow-y:auto;overflow-x:hidden;min-height:0;overscroll-behavior:contain;padding:2px}.wpad-choice{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:0!important;width:100%!important;height:70px!important;min-height:70px!important;max-height:70px!important;aspect-ratio:auto!important;padding:5px!important;box-sizing:border-box!important;overflow:hidden!important;margin:0!important}.wpad-choice .wpad-art{width:48px;height:48px;font-size:25px;flex:none}.wpad-choice[aria-pressed=true]{outline:2px solid #60a5fa;outline-offset:-2px}.wpad-note{color:#bbc7d6;font-size:11px;line-height:1.35}.wpad-actions{display:flex;gap:6px;flex-wrap:wrap}.wpad-settings{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.wpad-settings select{width:auto}.wpad-config{position:fixed;bottom:72px;left:8px;z-index:10001;background:#20242c;color:white;border:1px solid #64748b;border-radius:8px;font:12px system-ui;padding:6px;opacity:.92}';
(document.head||document.documentElement).append(style);
function bitmap(id){if(!artwork[id])return Promise.resolve(null);if(decoded.has(id))return decoded.get(id);const task=(async()=>{try{const bin=Uint8Array.from(atob(artwork[id]),c=>c.charCodeAt(0));return await createImageBitmap(new Blob([bin],{type:'image/webp'}))}catch{return null}})();decoded.set(id,task);return task}
function art(id){const a=byId.get(id);const n=el('span','wpad-art',a?.[2]||'?');const h=hash(id)%360;n.style.background='radial-gradient(circle at 30% 25%,hsl('+h+' 55% 45%),hsl('+h+' 40% 17%))';if(artwork[id]){const c=el('canvas');c.width=c.height=128;bitmap(id).then(b=>{if(!b)return;try{c.getContext('2d').drawImage(b,0,0,128,128);n.replaceChildren(c)}catch{}})}return n}
let queued=false;
function scan(){queued=false;document.documentElement.style.setProperty('--wpad-size',([48,52].includes(+prefs.size)?+prefs.size:52)+'px');for(const av of document.querySelectorAll('.reply .wpm-avatar')){const id=userId(av);if(!id)continue;if(!av.dataset.wpadBound){av.dataset.wpadBound='1';av.addEventListener('click',e=>{if(!prefs.enabled)return;e.preventDefault();e.stopPropagation();open(id,av.closest('.reply')?.querySelector('.replyuser a[href*="/user/"]')?.textContent.trim()||'Whirlpool user')});av.addEventListener('keydown',e=>{if(prefs.enabled&&(e.key==='Enter'||e.key===' ')){e.preventDefault();av.click()}})}
if(!prefs.enabled){av.classList.remove('wpad-active');av.querySelector('.wpad-art')?.remove();av.removeAttribute('role');av.removeAttribute('tabindex');av.setAttribute('aria-hidden','true');delete av.dataset.wpadRender;continue}
const choice=selected(id),mark=id+':'+choice+':'+generation;
if(av.dataset.wpadRender===mark&&av.querySelector('.wpad-art'))continue;
av.querySelector('.wpad-art')?.remove();av.append(art(choice));av.dataset.wpadRender=mark;av.classList.add('wpad-active');av.setAttribute('role','button');av.tabIndex=0;av.removeAttribute('aria-hidden');av.setAttribute('aria-label','Personalise avatar');}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(scan)}}
let overlay;
function close(){overlay?.remove();overlay=null}
function open(id,name){if(!Object.keys(artwork).length){loadArtwork().then(ok=>{if(ok)open(id,name)});return}close();overlay=el('div','wpad-overlay');const panel=el('div','wpad-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Avatar settings');overlay.append(panel);overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
const head=el('div','wpad-head');head.append(el('strong','',id?'Avatar — '+name:'Avatar settings'));const x=el('button','','Close');x.onclick=close;head.append(x);panel.append(head);
const status=el('div','wpad-note',Object.keys(artwork).length+' avatars available. Artwork loads after the page starts. Avatars are assigned automatically and customised locally; choices are visible only in this browser.');panel.append(status);
const settings=el('div','wpad-settings');const lab=el('label');const check=el('input');check.type='checkbox';check.checked=!!prefs.enabled;check.onchange=()=>{prefs.enabled=check.checked;save('prefs',prefs);schedule()};lab.append(check,document.createTextNode(' Illustrated avatars'));const size=el('select');for(const n of [52,48]){const o=el('option','',n+' px');o.value=n;size.append(o)}size.value=prefs.size;size.onchange=()=>{prefs.size=+size.value;save('prefs',prefs);schedule()};settings.append(lab,size);panel.append(settings);
const actions=el('div','wpad-actions');if(id){const reset=el('button','','Reset avatar');reset.onclick=()=>{delete prefs.overrides[id];save('prefs',prefs);schedule();open(id,name)};actions.append(reset)}panel.append(actions);
if(id){const select=el('select');for(const g of ['All avatars',...Object.keys(groups).filter(k=>groups[k].some(a=>artwork[a[0]]))]){const opt=el('option','',g);select.append(opt)}const current=selected(id);select.value='All avatars';panel.append(select);const grid=el('div','wpad-grid');panel.append(grid);function render(){grid.replaceChildren();for(const a of (groups[select.value]||all).filter(a=>artwork[a[0]])){const b=el('button','wpad-choice');b.type='button';b.setAttribute('aria-pressed',String(selected(id)===a[0]));b.setAttribute('aria-label',a[1]);b.append(art(a[0]));b.onclick=()=>{prefs.overrides[id]=a[0];save('prefs',prefs);schedule();close()};grid.append(b)}}select.onchange=render;render()}
document.body.append(overlay);x.focus()}
window.__wpOpenAvatarSettings=()=>open(null,'');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)close()});
new MutationObserver(rs=>{if(rs.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,.replyuser,.wpcu-row,.wpm-avatar')||n.querySelector('.reply,.replyuser,.wpm-avatar')))))schedule()}).observe(document.body,{childList:true,subtree:true});schedule();
// Defer the 1.2 MB artwork payload until the browser has had time to render the page.
const loadArtworkWhenIdle=()=>loadArtwork();
if('requestIdleCallback' in window)requestIdleCallback(loadArtworkWhenIdle,{timeout:2500});
else setTimeout(loadArtworkWhenIdle,1800);
})();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startIllustratedAvatars,{once:true});else startIllustratedAvatars();
})();

// ===== Penalty Box 1.0.1 — local illustrated status =====
;(function(){
'use strict';
if(!/^\/thread\//.test(location.pathname))return;
if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
function startPenaltyBox(){
(function(){
'use strict';
if(window.__wpmPenaltyBox)return;
window.__wpmPenaltyBox=true;
// Permanent ordering: Guilty Look, Cartoon Prisoner, Pixel Retro, Cool Inmate.
const images=["UklGRsgDAABXRUJQVlA4ILwDAADwDgCdASowADAAPslSokwnpKMiMdzMAPAZCWwAghB7kFO2r55f0MbxnvMU+R5EwVx0nD/KV4G9s3x4cbX+u9T/O99U8AxndtabrhG8meBeqtLlJEzrp2degU0Akcd1JdLhxB43DTju8tBKtZwtbXGvFtU0tqp13S2Y6/zbmvHqYAD+/KrJcffxOhn156gfFZk86e99XXDNasllS/5TqJfTvc8O/nGjpdO2UFk6QzyVW/3wkjD8YxkidZ23fruWTMOcx/y5BBIYbHgs+uYqCDoAXwaswHWT1lw8p4tI+PYV9o35yE4oY3hqT8f/1M+44Fs3GzxgmvNXQZ3+mWqLZx3c8AnZjV2cTb96owCFuBYcIm9mncNxXtB+Z1ZoK+UpmSSYCsyrduwXhzB5Zn1m4QcrmZz8CO2CvlkefuPbgBi6sVSQfu2WAJVgZ9Pf4Y06of+f8Ms93QdzB3f4T9vQ/r2uBE8gM19iIAvsZiy4K8G5RaPeeEsz3edGOWnuflhddsBIlFRW6S++JBTLz9sz3jOeIcHdBX5snyqADAkDjJRkiJtmBqo78LFMidVf/mzOGNg3CN+A2fHFM508ABWYD97k1+xPwvXcpZMLU8Z3vgTRZb26rrgUVMlfzJ06107GG8rhDcdi897JvPZ97H3i5DPmO3rUS1nCx5/dS6J6K/vzIEPRJ0KxYLPu/O1eQW+vJh+dmVajvMMJcDzYs+eQCM0QcxVMT4ib4CG7t8OIC2zMkK41AD12+3xv4I0+xmN6+VGjOR//JsaICvx7ihEd2B6jzQ08rsI/iFs50dzCn/fgCjjKCalDirUSxCvPpn3DTKKbjlJnlkHgW1EVj5vxuxFnvUYT3qD/fyCn/tuEx9m4vMKvtzeAeWyKiONCI0rZf/pHVl8KjweLqCvy5oTvqo22TKNAAFcBJRuyIPGdWUca6ZUHoEBpBBgXhoXfABkf4+iVMqrRnxtgYCVhIGxFoZoaEIpOb8jzf8Bnhv2tnxxJ52EeJ/7uRVWiBJwVgysBsm/KxhlLqLvWD9ExcOD6LLleNP9fmZYhy1XbQVlwYX+ZvclysGA9G3hb3q1qvB5ilzy9tha/iBSm48QwAjTmPombApgYtuCAS3g/LSnBZJ183OJeUU3raAg3rc81pROo8QxTPwPg/CZGcWvdNMgkDeyROpkRQzF4/Quafb2xsIqpM9RTDO10j65XzBhNNLHD6VyLsdGDia9Ho4XF7yrRWZ81gbSPJblRUxbpMCWcAErgNqoCUzzjtf2VqyrAAA==","UklGRuQDAABXRUJQVlA4INgDAAAQEQCdASowADAAPtFSoEwoJKMiMcgBABoJaAC3WaASwJoD+HyDP9F4+9/vpk8PG8EY9/2PGB3Ff+Z43agB+av9V9wHyK563ov2C/5h/Yf+V2HfRjXn2yIfR5G9oyi5zV+WCiQnc7i+lQg7V/SLFJU8vVQgIFflwRMmbWnEaFgT0aYN7wciUBPm6bFag2lRCIGAAP78qwVD/zTqod10cEzjAEg/11QhD/zb6Cnztj/bjqLBrOA63r3gyAbmCRn3A9mXQYF6yX5qvP7ZuaDIG8cUMSW9X8lgh7v4wf/Ex5bMwguEApWSTxivgVx21yL+K/5cfJc9jVx/GUeGbXl//awsjW6G5A9DWd+fi8l/+0Ni/T1VfSDdRyveqoS87V0noomDSX/LVDzeUkeLPgS3W9XzoOhy4ndc1ErVr+B1KC/xPqtu0fibHDMoSHeyudM29i/7PiQ5pYxleugmVnD7IHkfH0suwsPqftQxjQyuvGWacKvl/hp2e1v8EZJDwtT8fSnPoysCi0Hnx8oAcl+dx1UHAsyt42M7la0o7PvHPhavCwM8P4P+D+RcDOIPB9A3fJRnWe6ojxGqLso/JoY3q56E/ArWRI3+86m8223PW3ZnnJZ4igczfs6BJflCB/zr9/t3+VayNf2WsDCPAD/ZnPr+xsGXDgjB+Xk4CGCrcOR8Ej1izBy0WuCaZRPDtqlb/PCiJDjNfKisVc+OltpqjmCztaf4O/McvRsjrfG/+7trWtbglqA0EDfDrepyXkNwlTLrrP49fCoX3T6z8/aeq+sbg0dDCsuHYiZ4QjSZhVWxAq3nFXHm0EV4OOK2SJs/JHULGg+MH20NXSdsk77nsxf8cNYBx84D5TTM5M8N25GaD8fM8hBiGAiufFMHc1XriVRFWm4HADmhP/4PutblA4fGNgPDY3gkQ1uefVKDyYnwtKo9o7c3qH9M3iIA77MI5slaKhW+GXHeJhlM8KfPCcPfhNucTj2gXIZE+rMOlrbQJ9/z7y1KEdSDagIkIa2Rl3xXcjHWIvLtzIsTkrgcSH9d4m58ut8gxS+bh68mZXFKUvhXclHcnMHX/0XVYXi1m9ptjnHyxtU2E0X+SMmXNpTyu6RzxeWUeT2pC+zELgUIPsOMKNv/L+VFGqC/00565V4mXibdIvpAQFtFXMvkbLzhCID/FD0S9tcKsry8YB8bFfBB/9HvKunacgf+Ga0m6zXhAvyjG4jLctNvIM4v+8ZHb3SnpnO20QokcdT1U1S7hiemUt1Kmg49jyEadPkV0xJcF6/KWIiBuk+u1W6fkJcBTC6wxwghUAA=","UklGRpQDAABXRUJQVlA4IIgDAACwEACdASowADAAPsVInkwnpCKiONtoAPAYiWwAnTLdgJXJ7bC7YPQA6T3/IUBfnZ9rSJ5y38280PA/1EZ/vuM9EfqP/Y9hkjl/4HqMZ5nq32Dv1t6yrOTaq/hrCVtHlgkjv14FFJ3C1vNcNr6dhROKHrbIXjBiLuhiMT5PBkvSj5R7ty/zGrCnnYhlumAAAP79U60Dd7YzdtpEH+yqCshOdgV9oE4S7uo/vv87L/O9eeVP2VdNnf+3vuHvSh436Bdpcgmv2hpzzeaunVrPk3R/aTuG29D2OtiSRl4HsJbn6aXfX/5Lge+hz26V/rKLSUR/ryGtf+zjZITiVIIJcNZ+xQ/OcTfPC9sTzVM59RaFsOKkfaI22lLkNWmt21+pQprpgqm7QnEt8g04tKzlsmeLUYtpn37syjxs7ClCZ5G+egmVwpFgQPvcJ2zoDATv96zrIiq+5/c3vp6lpkVJ/mzPhuxSjHOzzIYaNpUK8667Vo51G5Po1B5hm6PQ2t/PjO1dnxbJrIenuJwJm/wL3ZgwDcBp6WeqRqQU9Yum94fa4m6f7IFiGANUO926EsOgaRYJYI2CXzCG112F11DfxnIUJfvcGr/zmN8AGVjWAm5+lwavSsTU5JfN7k5gVAUa0kVlTyf/iGvWZCVOXK1gizBKeV/wmKMjSwO7IrVt+Z/6dGo8W+sV1Stax8mMAd+RTb2o3LSXNGlz/WSjZbArt+rceVEnH7meAU35GnHPDBJt3bD9SrGH9h9zZiQP4Xg1UqQ9hCiHQtdtT61IJpg2iexOcgpww2yFIPeqvOyclKN6CInjcQu/NariMNtZaZuPJMjkEBhOAEa181N06lbTh16LdqoDyPLCGWlIzNPhAirdQm1ZQUQoVF40ziZ8hgeYZYQHZPLJranpc9leG0vkXUZmDZFqE0CgTz2pX5U/z0Ogpl53aK0uCNL8Y4UdjffrSgt5j0/Zjpz9bwqPq0/muJD8ODnqJkiIHH30SKCeq+cAfuSw1KFGeYBPqZXuzf85PT5v58UBBcLrSnT0cs3OIw5nLHfrupzy5WCx3G096ZGssvJvJhEdKsmZ1JpzENcWUiWW5AWl5c8sm5HTY6PHETfnQYWYYzzU5Nfl4+3XJK/MlKS3K1rt72FAWUGuwtUNQfNqhTZ7T8LTqZWSJbq5Vt1CV3t4uDzS9tGNT0gGKfRcIxx179PTqAAA","UklGRqoDAABXRUJQVlA4IJ4DAADwDgCdASowADAAPr1QnEwnJSKiON24AOAXiWwAnTM4U2e9PZ7cfngNNV3oqfBcy/t+QJOi8ne9mUrwW0jUznx7/UmontjCaaoy2fJYR01Cv/gmc0jgDtenqOURGMWDxLEa7hcd/igm27ZETmHdZpSMwyjyQ4Y2npfybX7Oo37HLAD+/KrOc+wfMvMcW+jnRpTPnmCgGb/fOX7v+VTVG6VcF/OL9arO23LiS/fvSxKasu+EkPI/6NCfc0IBl18BT4qq3824cGip1mFJify8drTkWRea/p3vD9YwyPi+Z/4Y3UKGd26c+G+Bth08OA4F066At/Vnj6AUyzxhtDiRHs86p4DbNv3SKWSwgubxeoPkXhgnBrYZiskitokg+0kceIWPdhJPtk+u/fqJ9rFuQdXI/l4v/Opy8PYTbMYAYQvtUjZTZ4+RHIEkGsvj7A/SkJWHe/5Mhkga+Is0f5kxiU/HSZGHRX+kkdw25vd8775Z7InYK4MTF94RSbJuUGu1N5BsReBAJoYAqUGDymUx6cR32eQj65DZftCnNr6ffLiE/aPn95XMaf2Gn+nOoTb6n/NWZ+tjr+rN6QtZwjXz/S/OMBQMQt4l74drx7B93HUeKYomkE6etgUNSauoTOjXNVLY/9x9645XElQF95iMsz0xgZY3BfbSUXD05E804tBH+780klGcYS1ZMomypTWGSIOkw87Snjx9Bw6Z05P7YShW3Y8XlZ44PdopKYdasBj+IyzSCVJu9LNXoF4EU8FDV2X9e9XGwrrD6vvK5qfYftR0+12TsvMsJEU99j69KbXEPiAsmfrrYPKSjVr3nkOUduudWWi/uQiitr4ftHBXUYhIuNpIihcuScFGetR1Dc9wYl/qAQhnuTjKpFbP2InfNjr9yIfeBX2mftNMjWWN0otQ3Sj2z+UK6nzgdkFZWeCLVRSEEvcRktoZGYzY+iB5uJEC5hK/P1deHV9TdJp3CCE1B66PEjdIMHfCOZNCFPg4HXyVz4Nc12JrrBkWHURbiQNBjipbDE2YGpO+BYojFLIODiP7HjcoCR9tcmWm3BNjcTv5zLXqvysjkyGf+rSHwdJG0mkwp2j1/TMIyNz0gOF7TzY4zbHuhooQpzUAf27lZko+PfHyPORUDwlhcprU/nIQHFXPgtOOiOVNW1rmY9XYeQb/rG3YpM2qQco9eIe/XsIz8OZjlyrkBVciO9rlSGP090UlQxxFYE4nboAAAA=="];
const cache=new Map(),pending=new WeakSet();
const label='In the penalty box';
const selector='.replyuser,.replyuser-inner';
function index(id){return Number(id)%4}
function bitmap(i){
 if(!cache.has(i))cache.set(i,(async()=>{try{return await createImageBitmap(new Blob([Uint8Array.from(atob(images[i]),c=>c.charCodeAt(0))],{type:'image/webp'}))}catch{return null}})());
 return cache.get(i);
}
function userID(header){
 const post=header.closest('.reply');
 const links=(post?.querySelector('.replyuser')||header).querySelectorAll('a[href]');
 for(const a of links){if(a.hostname!==location.hostname)continue;const m=a.pathname.match(/^\/user\/(\d+)\/?$/);if(m)return m[1]}
}
// Render the label and existing artwork together, so the stamp stays aligned.
function stamp(ctx,text,x,y,angle,w){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
 ctx.fillStyle='#fff4e1';ctx.strokeStyle='#a73d30';ctx.lineWidth=0.9;
 ctx.beginPath();ctx.rect(-w/2,-5.2,w,10.4);ctx.fill();ctx.stroke();
 ctx.font='900 8px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#a12e24';ctx.fillText(text,0,0.2,w-2);
 ctx.restore();
}
async function decorate(node,id){
 if(pending.has(node))return;
 pending.add(node);
 const b=await bitmap(index(id));
 if(!b||!node.isConnected||node.textContent.replace(/\s+/g,' ').trim().toLowerCase()!==label.toLowerCase())return;
 const c=document.createElement('canvas');c.width=132;c.height=126;c.className='wpm-penalty-icon';c.title=label;c.setAttribute('role','img');c.setAttribute('aria-label',label);c.textContent=label;
 try{
 const ctx=c.getContext('2d');ctx.scale(3,3);
 ctx.save();ctx.beginPath();ctx.arc(22,21,15,0,Math.PI*2);ctx.clip();ctx.drawImage(b,7,6,30,30);ctx.restore();
 stamp(ctx,'PENALTY',22,7,12,39);
 stamp(ctx,'BOX',26,35,-15,25);
 }catch{return}
 node.replaceWith(c);
}
function scan(){
 for(const header of document.querySelectorAll('.reply .replyuser,.reply .replyuser-inner')){
  const id=userID(header);if(!id)continue;
  const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement?.closest('a,button,canvas,script,style,.replytext'))continue;if(n.textContent.replace(/\s+/g,' ').trim().toLowerCase()===label.toLowerCase())nodes.push(n)}
  for(const n of nodes)decorate(n,id);
 }
}
const style=document.createElement('style');
style.textContent='.wpm-penalty-icon{display:inline-block!important;width:44px!important;height:42px!important;min-width:44px!important;max-width:44px!important;vertical-align:middle!important;object-fit:contain!important;border-radius:0!important;flex:none!important;margin:0!important;padding:0!important}';
(document.head||document.documentElement).append(style);
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan()})}
function start(){scan();new MutationObserver(rs=>{if(rs.some(r=>r.type==='characterData'?!!r.target.parentElement?.closest(selector):Array.from(r.addedNodes).some(n=>n.nodeType===1&&!n.matches('.wpm-penalty-icon')&&(n.matches('.reply,'+selector)||n.querySelector(selector)||n.closest(selector))||n.nodeType===3&&n.textContent.trim().toLowerCase()===label.toLowerCase())))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startPenaltyBox,{once:true});else startPenaltyBox();
})();

;(function startPersonalHeaderPreviews(){
function run(){
// Avatar-52px — blob 890d8d8dcd779c9a07460b6290525bbdb580966d
(function () {
  'use strict';
  function install() {
    if (document.getElementById('wp-avatar-52px-test')) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;
    const style = document.createElement('style');
    style.id = 'wp-avatar-52px-test';
    style.textContent = 'html body .reply .wpm-avatar.wpad-active.wpad-active, html body .reply .wpcu-row .wpm-avatar.wpad-active.wpad-active { width: var(--wpad-size,52px) !important; height: var(--wpad-size,52px) !important; min-width: var(--wpad-size,52px) !important; max-width: var(--wpad-size,52px) !important; min-height: var(--wpad-size,52px) !important; max-height: var(--wpad-size,52px) !important; flex: 0 0 var(--wpad-size,52px) !important; }';
    parent.appendChild(style);
  }
  if (document.documentElement) install();
  else document.addEventListener('DOMContentLoaded', install, {once: true});
})();

// Aura-Right-Edge — blob 0b38bef99078a8abd5fc3088f0839c687a002f0e
(function(){
  'use strict';
  if(window.__wpModeratorAuraStack)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpModeratorAuraStack=true;
  const style=document.createElement('style');
  style.textContent=`
    html body .reply .wpa-header.wpm-aura-wide-header,
    html body .reply .wpm-aura-wide-parent {
      width:100%!important;
      max-width:100%!important;
      min-width:0!important;
      box-sizing:border-box!important;
      align-self:stretch!important;
      flex:1 1 100%!important;
      float:none!important;
    }
    html body .reply .wpcu-row.wpm-aura-wide-row {
      display:flex!important;
      width:100%!important;
      max-width:100%!important;
      min-width:0!important;
      box-sizing:border-box!important;
      flex:1 1 100%!important;
      align-self:stretch!important;
      flex-wrap:wrap!important;
      float:none!important;
    }
    html body .reply .wpcu-row.wpm-aura-wide-row > .wpa-controls,
    html body .reply .wpcu-row.wpm-aura-wide-row > .wpm-mod-stack {
      margin:0 0 0 auto!important;
      padding-right:0!important;
      flex:0 0 auto!important;
      order:1000!important;
    }

    html body .reply .replyuser-inner:has(.wpcu-row > .wpa-controls),
    html body .reply .replyuser-inner:has(.wpcu-row > .wpm-mod-stack) {
      width:100%!important;
      max-width:100%!important;
      box-sizing:border-box!important;
    }
    html body .reply .wpcu-row:has(> .wpa-controls),
    html body .reply .wpcu-row.wpm-mod-stack-row {
      display:flex!important;
      width:100%!important;
      max-width:100%!important;
      box-sizing:border-box!important;
      flex-wrap:wrap!important;
      align-items:center!important;
      min-width:0!important;
    }
    html body .reply .wpcu-row > .wpa-controls,
    html body .reply .wpcu-row > .wpm-mod-stack {
      margin-left:auto!important;
      margin-right:0!important;
      padding-right:0!important;
      order:1000!important;
      flex:0 0 auto!important;
    }

    html body .reply .wpcu-row.wpm-mod-stack-row {
      flex-wrap:wrap!important;
      align-items:center!important;
      min-width:0!important;
    }
    html body .reply .wpm-mod-stack {
      display:inline-flex!important;
      flex-direction:column!important;
      align-items:flex-end!important;
      justify-content:center!important;
      gap:5px!important;
      order:1000!important;
      flex:0 0 auto!important;
      margin:0 0 0 auto!important;
      padding:0!important;
      white-space:nowrap!important;
      float:none!important;
      width:auto!important;
    }
    html body .reply .wpm-mod-stack .wpa-controls {
      margin:0!important;
      padding:0!important;
      flex:none!important;
    }
    html body .reply .wpm-mod-stack .wpm-mod-stack-label {
      display:block!important;
      float:none!important;
      position:static!important;
      width:auto!important;
      height:auto!important;
      min-width:0!important;
      margin:0!important;
      padding:0!important;
      text-align:right!important;
      white-space:nowrap!important;
      font:400 10px/1.2 system-ui,sans-serif!important;
      color:inherit!important;
      opacity:.75;
    }
    html body .reply .wpcu-row.wpm-mod-stack-row > a {
      min-width:0!important;
      max-width:100%!important;
      overflow-wrap:anywhere!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
  function findLabel(header){
    const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const n=walker.currentNode,p=n.parentElement;
      if(!p||n.nodeValue.trim()!=='Moderator')continue;
      if(p.closest('a,button,script,style,.wpa-controls,.wpa-native,.wpm-avatar,.wpe-quick-users,.wpm-mod-stack'))continue;
      return n;
    }
    return null;
  }
  function enhance(post){
    const header=post.querySelector('.replyuser')||post.querySelector('.replyuser-inner');
    if(!header)return;
    const row=header.querySelector('.wpcu-row');
    const aura=header.querySelector('.wpa-controls');
    if(!row||!aura)return;
    header.classList.add('wpm-aura-wide-header');
    row.classList.add('wpm-aura-wide-row');
    for(let p=row.parentElement;p&&p!==header&&header.contains(p);p=p.parentElement){
      p.classList.add('wpm-aura-wide-parent');
    }
    // Set the actual flex row and its auto margin at inline priority,
    // so other mWP or native rules cannot override the alignment.
    const right=row.querySelector('.wpm-mod-stack')||aura;
    if(right.parentElement===row){
      right.style.setProperty('margin-left','auto','important');
      right.style.setProperty('margin-right','0','important');
    }
    row.style.setProperty('width','100%','important');
    row.style.setProperty('flex-wrap','wrap','important');
    if(row.querySelector('.wpm-mod-stack'))return;
    const node=findLabel(header);
    if(!node)return;
    const original=node.parentElement;
    if(!original||original.closest('.wpa-native'))return;
    const group=document.createElement('span');
    group.className='wpm-mod-stack';
    let label;
    if(original!==header&&original!==row&&!original.matches('.replyuser-inner,.replyuser')&&original.children.length===0&&original.textContent.trim()==='Moderator'){
      label=original;
    }else{
      label=document.createElement('span');
      label.appendChild(node);
    }
    label.classList.add('wpm-mod-stack-label');
    group.append(aura,label);
    aura.style.removeProperty('margin-left');
    aura.style.removeProperty('margin-right');
    group.style.setProperty('margin-left','auto','important');
    row.classList.add('wpm-mod-stack-row');
    row.appendChild(group);
  }
  let queued=false;
  function schedule(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;for(const post of document.querySelectorAll('.reply'))enhance(post);});
  }
  function start(){
    schedule();
    new MutationObserver(records=>{
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,.replyuser,.replyuser-inner,.wpcu-row,.wpa-controls')||n.querySelector('.reply,.replyuser,.wpcu-row,.wpa-controls')))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// Quoted-You-Wrap — blob 68fc1f3228b297998f1ba2518f49d46682a71950
(function(){
  'use strict';
  if(window.__wpIndependentQuoteBadge)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpIndependentQuoteBadge=true;
  const style=document.createElement('style');
  style.textContent=`
    html body .reply .wpcu-row > .wpe-quoted-you-badge.wpm-independent-quote {
      display:inline-flex!important;
      align-items:center!important;
      white-space:nowrap!important;
      flex:0 0 auto!important;
      order:1!important;
      margin:0!important;
      margin-inline-start:var(--wpm-quote-indent,0px)!important;
      float:none!important;
      box-sizing:border-box!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
  let queued=false;
  const observed=new WeakSet();
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>schedule()):null;
  function enhance(row){
    const controls=row.querySelector('.wpe-quick-users');
    const badge=row.querySelector('.wpe-quoted-you-badge');
    if(!controls||!badge)return;
    if(badge.parentElement!==row){
      badge.classList.add('wpm-independent-quote');
      controls.after(badge);
    }
    if(!observed.has(row)){
      observed.add(row);
      if(resize)resize.observe(row);
    }
    const name=Array.from(row.children).find(e=>e.matches('a[href*="/user/"]'));
    if(!name)return;
    const r=row.getBoundingClientRect(),b=badge.getBoundingClientRect(),n=name.getBoundingClientRect(),c=controls.getBoundingClientRect();
    if(!r.width||!b.width)return;
    const current=parseFloat(badge.style.getPropertyValue('--wpm-quote-indent'))||0;
    const rtl=getComputedStyle(row).direction==='rtl';
    const start=rtl?r.right-b.right:b.left-r.left;
    const nameStart=rtl?r.right-n.right:n.left-r.left;
    const firstOnLaterLine=b.top>=c.bottom-1&&Math.abs(start-current)<3;
    const aura=row.querySelector(':scope > .wpa-controls,:scope > .wpm-mod-stack');
    const gap=parseFloat(getComputedStyle(row).columnGap)||5;
    const spare=r.width-b.width-(aura?aura.getBoundingClientRect().width+gap:0);
    const indent=firstOnLaterLine?Math.max(0,Math.min(nameStart,spare)):0;
    if(Math.abs(current-indent)>0.5)badge.style.setProperty('--wpm-quote-indent',indent+'px');
  }
  function schedule(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      document.querySelectorAll('.reply .wpcu-row').forEach(enhance);
    });
  }
  function start(){
    schedule();
    window.addEventListener('resize',schedule,{passive:true});
    new MutationObserver(records=>{
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('.reply,.wpcu-row,.wpe-quick-users,.wpe-quoted-you-badge,.wpa-controls,.wpm-mod-stack,.wpm-avatar')||n.querySelector('.reply,.wpcu-row,.wpe-quoted-you-badge,.wpa-controls,.wpm-avatar')))))schedule();
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

// Compact-Header-Spacing — blob 1fde45515e15f1140d8ef26078eced62512aa25c
(function(){
  'use strict';
  if(window.__wpCompactHeaderSpacingPreview)return;
  if(!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
  window.__wpCompactHeaderSpacingPreview=true;
  const style=document.createElement('style');
  style.id='wpm-compact-header-spacing-preview';
  style.textContent=`
    html body .reply .wpcu-row:has(> .wpm-avatar.wpad-active) {
      row-gap:2px!important;
    }
    html body .reply .replyuser:has(.wpcu-row > .wpm-avatar.wpad-active),
    html body .reply .replyuser-inner:has(.wpcu-row > .wpm-avatar.wpad-active) {
      padding-top:1px!important;
      padding-bottom:1px!important;
    }
    html body .reply .wpcu-row .wpm-mod-stack {
      row-gap:2px!important;
    }
  `;
  (document.head||document.documentElement).appendChild(style);
})();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();

// ===== PERSONAL THREAD VIEWS 1.1 — blob a6658d35fc774113066a491ad4351e8481cd91d2 =====
;(function startPersonalThreadViews(){
function run(){
// Preview: stack existing hidden Seen by counts below Replies on regular forum listings.
// No network APIs, external resources, polling, storage or other page requests.
(function(){
'use strict';
if(location.hostname!=='forums.whirlpool.net.au'||!/^\/forum\/\d+\/?$/.test(location.pathname)||document.getElementById('wpv-stack-style'))return;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const count=s=>/^\d[\d,.]*(?:[kmb])?$/i.test(clean(s));
const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).visibility!=='collapse';
const viewLabel=s=>/^(?:seen\s*by|(?:thread\s+)?views?|view\s+count)$/i.test(clean(s));
const replyLabel=s=>/^(?:replies|total\s+replies)$/i.test(clean(s));
function nativeText(el){const copy=el.cloneNode(true);copy.querySelectorAll('.wpv-stack-count,.wpv-stack-heading').forEach(n=>n.remove());return clean(copy.textContent);}
function matches(el,fn){return fn(nativeText(el))||fn(el.getAttribute('title'))||fn(el.getAttribute('aria-label'));}
function indexOf(cell){let i=0;for(const c of cell.parentElement.cells){if(c===cell)return i;i+=c.colSpan||1;}return -1;}
function at(row,index){let i=0;for(const c of row.cells){const span=c.colSpan||1;if(index>=i&&index<i+span)return c;i+=span;}return null;}
function threadRow(row){return [...row.querySelectorAll('a[href]')].some(a=>{
 if(a.closest('tr')!==row||clean(a.textContent).length<3||/^\[?(?:first|last|goto|new|next|previous|\d+)\]?$/i.test(clean(a.textContent)))return false;
 try{const u=new URL(a.href);return u.origin===location.origin&&/^\/thread\/[a-z0-9-]+\/?$/i.test(u.pathname);}catch{return false;}
});}
const style=document.createElement('style');style.id='wpv-stack-style';
style.textContent=`
html body table .wpv-stack-count{display:flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;font:400 10px/1.25 system-ui,sans-serif!important;color:inherit!important;opacity:.78!important;white-space:nowrap!important;margin:3px 0 0!important;padding:0!important;background:none!important;max-width:100%!important;box-sizing:border-box!important;text-shadow:none!important}
html body table .wpv-stack-count svg{width:12px!important;height:12px!important;min-width:0!important;flex:0 1 12px!important;display:inline-block!important;vertical-align:middle!important;fill:none!important;stroke:currentColor!important}
html body table .wpv-stack-heading{display:block!important;font:500 9px/1.2 system-ui,sans-serif!important;color:inherit!important;opacity:.9!important;text-align:center!important;margin:2px 0 0!important;padding:0!important;background:none!important;white-space:nowrap!important}
`;
(document.head||document.documentElement).append(style);
function eye(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z');
 const c=document.createElementNS(svg.namespaceURI,'circle');c.setAttribute('cx','12');c.setAttribute('cy','12');c.setAttribute('r','3');svg.append(p,c);return svg;
}
function apply(){
 const keep=new Set();
 for(const table of document.querySelectorAll('table')){
  if(table.closest('.reply,#wpe-panel')||table.classList.contains('wpco-table'))continue;
  const rows=[...table.rows];
  if(rows.some(r=>[...r.cells].some(c=>c.rowSpan!==1)))continue;
  const header=rows.find(r=>[...r.cells].some(c=>matches(c,viewLabel))&&[...r.cells].some(c=>matches(c,replyLabel)));
  if(!header)continue;
  const replies=[...header.cells].find(c=>matches(c,replyLabel)),views=[...header.cells].find(c=>matches(c,viewLabel));
  if(!replies||!views||replies===views||replies.colSpan!==1||views.colSpan!==1||!visible(replies)||visible(views))continue;
  const ri=indexOf(replies),vi=indexOf(views);let applied=0;
  for(const row of rows){
   if(row===header||!threadRow(row))continue;
   const rc=at(row,ri),vc=at(row,vi);
   if(!rc||!vc||rc===vc||rc.colSpan!==1||vc.colSpan!==1||!visible(rc)||visible(vc)||!count(nativeText(rc)))continue;
   const value=nativeText(vc);if(!count(value))continue;
   let el=rc.querySelector(':scope > .wpv-stack-count');
   if(!el){el=document.createElement('span');el.className='wpv-stack-count';el.append(eye(),document.createTextNode(value));rc.append(el);}
   else if(el.textContent!==value)el.lastChild.textContent=value;
   el.title='Seen by: '+value;el.setAttribute('aria-label','Seen by: '+value);
   keep.add(el);applied++;
  }
  if(applied){
   let el=replies.querySelector(':scope > .wpv-stack-heading');
   if(!el){el=document.createElement('span');el.className='wpv-stack-heading';el.textContent='Seen by';replies.append(el);}
   keep.add(el);
  }
 }
 for(const el of document.querySelectorAll('.wpv-stack-count,.wpv-stack-heading'))if(!keep.has(el))el.remove();
}
let frame=0;
function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;apply();});}
apply();window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule,{passive:true});
})();
}
function idle(){if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:1000});else setTimeout(run,0);}
if(document.readyState==='complete')idle();else window.addEventListener('load',idle,{once:true});
})();

// ===== Bundled: inbox HERO Clickable v1.0.0 =====
;(function(){
    'use strict';
    if(location.hostname!=='forums.whirlpool.net.au'||!(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches)))return;
    if(window.__wpPartyTime)return;
    window.__wpPartyTime=true;
    const key='wpInboxHero_v1:unread';
    const colors=['#ff367e','#f9c52f','#31b9ff','#32dba0','#a16aff','#ff8133'];
    const rand=(a,b)=>a+Math.random()*(b-a);
    let overlay=null, cleanup=0, debounce=0;
    const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function celebrate(message){
        if(document.hidden)return;
        clearTimeout(cleanup);
        if(overlay)overlay.remove();
        const root=document.createElement('div');
        overlay=root;root.id='wp-party-overlay';
        // The banner is interactive; decorative children are hidden individually.
        root.style.cssText='position:fixed!important;inset:0!important;overflow:hidden!important;pointer-events:none!important;z-index:2147483646!important;contain:strict!important;';
        const glow=document.createElement('div');
        glow.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 20%,rgba(255,189,46,.36) 100%);box-shadow:inset 0 0 70px rgba(255,90,160,.3);';
        glow.setAttribute('aria-hidden','true');
        root.append(glow);
        const banner=document.createElement('a');
        const menu=document.getElementById('menu_whim');
        const link=menu?.matches('a[href]')?menu:menu?.querySelector('a[href]');
        let destination=new URL('/forum/1',location.origin);
        if(link){try{const u=new URL(link.href,location.href);if(u.origin===location.origin&&/^\/forum\/1\/?$/.test(u.pathname))destination=u;}catch{}}
        banner.href=destination.href;
        banner.setAttribute('aria-label',message+' — open private messages');
        banner.title='Open private messages';
        banner.textContent=message;
        banner.style.cssText='position:absolute;top:18%;left:50%;transform:translateX(-50%);max-width:88%;width:max-content;box-sizing:border-box;padding:14px 20px;border:2px solid #ffd45e;border-radius:20px;background:#25203a;color:#fff;font:800 20px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px #0005;pointer-events:auto!important;cursor:pointer;text-decoration:none!important;z-index:2;touch-action:manipulation;';
        root.append(banner);
        document.body.append(root);
        if(!reduced()&&typeof root.animate==='function'){
            glow.animate([{opacity:.2},{opacity:1,offset:.25},{opacity:0}],{duration:4200,fill:'forwards'});
            banner.animate([{opacity:0,transform:'translate(-50%, -25px) scale(.8)'},{opacity:1,transform:'translate(-50%, 0) scale(1.05)',offset:.12},{opacity:1,transform:'translate(-50%, 0) scale(1)',offset:.8},{opacity:0,transform:'translate(-50%, -15px)'}],{duration:4200,fill:'forwards'});
            for(let i=0;i<100;i++){
                const p=document.createElement('span');
                p.style.cssText='position:absolute;top:-25px;left:'+rand(0,100)+'%;width:'+rand(5,11)+'px;height:'+rand(8,17)+'px;background:'+colors[i%colors.length]+';border-radius:'+(i%4===0?'50%':'2px')+';';
                p.setAttribute('aria-hidden','true');
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+rand(-150,150)+'px,110vh) rotate('+rand(-950,950)+'deg)',opacity:.8,offset:.88},{opacity:0,transform:'translate('+rand(-150,150)+'px,120vh) rotate(900deg)'}],{duration:rand(2300,3900),delay:rand(0,300),fill:'both',easing:'linear'});
            }
            for(let i=0;i<16;i++){
                const p=document.createElement('span');
                p.textContent=i%3===0?'🥳':i%3===1?'🎈':'🎉';
                p.style.cssText='position:absolute;bottom:-80px;left:'+rand(0,93)+'%;font-size:'+rand(28,54)+'px;line-height:1;filter:drop-shadow(0 3px 4px #0003);';
                p.setAttribute('aria-hidden','true');
                root.append(p);
                p.animate([{transform:'translate(0,0) rotate(-12deg)',opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{transform:'translate('+rand(-60,60)+'px,-125vh) rotate(14deg)',opacity:0}],{duration:rand(2900,3900),delay:rand(0,300),fill:'both',easing:'ease-out'});
            }
        }else{
            banner.textContent=message;
        }
        cleanup=setTimeout(()=>{root.remove();if(overlay===root)overlay=null;},4400);
    }
    // Native Whims navigation element. Never inspect conversation contents.
    function unreadState(){
        const menu=document.getElementById('menu_whim');
        if(!menu)return null;
        const link=menu.matches('a[href]')?menu:menu.querySelector('a[href]');
        if(link){try{const u=new URL(link.href,location.href);if(u.origin!==location.origin||!/^\/forum\/1\/?$/.test(u.pathname))return null;}catch{return null;}}
        if(!menu.classList.contains('unread')&&!menu.querySelector('.unread'))return {unread:false,count:0};
        // Only accept an explicitly labelled count; never guess from arbitrary digits.
        let count=null;
        const labels=[menu.textContent,menu.getAttribute('aria-label'),menu.getAttribute('title'),link?.getAttribute('aria-label'),link?.getAttribute('title')];
        for(const v of labels){
            const raw=String(v||'').trim();
            const m=raw.match(/^(?:Whims|Private Messages)\s*\((\d+)\)$/i)||raw.match(/^(\d+)\s+unread\s+(?:whims?|private messages?)$/i)||raw.match(/^(?:Whims|Private Messages)\s*[:–-]\s*(\d+)\s+unread$/i);
            if(m&&Number.isSafeInteger(Number(m[1]))&&Number(m[1])>0){count=Number(m[1]);break;}
        }
        return {unread:true,count};
    }
    function isNew(previous,next){
        if(!previous||typeof previous.unread!=='boolean')return false;
        return next.unread&&(!previous.unread||(Number.isSafeInteger(previous.count)&&Number.isSafeInteger(next.count)&&next.count>previous.count));
    }
    function mountTest(){
        // Keep a manual preview on the Whims inbox, not on every forum page.
        if(!/^\/forum\/1\/?$/.test(location.pathname)||document.getElementById('wp-inbox-hero-test'))return;
        const h=[...document.querySelectorAll('h1,h2,h3')].find(e=>/^(?:whims|private messages|inbox)$/i.test(e.textContent.trim()));
        const b=document.createElement('button');b.type='button';b.id='wp-inbox-hero-test';b.textContent='🎉 Test inbox HERO';
        b.style.cssText='display:block;margin:8px 12px 8px auto;padding:5px 10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:600 12px system-ui,sans-serif;';
        b.addEventListener('click',()=>celebrate('inbox HERO'));
        if(h)h.after(b);else document.body.prepend(b);
    }
    function scan(){
        if(document.hidden)return;
        mountTest();
        const next=unreadState();if(!next)return;
        try{
            const previous=JSON.parse(localStorage.getItem(key)||'null');
            const fire=isNew(previous,next);
            // Persist first so reloading or another tab cannot replay a detected alert.
            localStorage.setItem(key,JSON.stringify(next));
            if(fire)celebrate('inbox HERO');
        }catch{} // Fail closed if storage is unavailable.
    }
    function schedule(){clearTimeout(debounce);debounce=setTimeout(scan,250);}
    function touchesMenu(node){
        return node?.nodeType===1&&(node.id==='menu_whim'||!!node.closest('#menu_whim')||!!node.querySelector('#menu_whim'));
    }
    function start(){
        new MutationObserver(records=>{
            if(records.some(r=>{
                const target=r.target.nodeType===1?r.target:r.target.parentElement;
                if(target?.closest('#wp-party-overlay,#wp-inbox-hero-test'))return false;
                if(target?.closest('#menu_whim'))return true;
                return r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(touchesMenu);
            }))schedule();
        }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','title','aria-label']});
        document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
        window.addEventListener('pageshow',schedule);
        schedule();
    }
    if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
