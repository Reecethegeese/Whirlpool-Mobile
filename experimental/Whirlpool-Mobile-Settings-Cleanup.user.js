// ==UserScript==
// @name Whirlpool+ Mobile - Settings Cleanup Preview
// @version 1.2.1
// @updateURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Settings-Cleanup.user.js
// @downloadURL https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/soul-installer-test/experimental/Whirlpool-Mobile-Settings-Cleanup.user.js
// @match https://forums.whirlpool.net.au/*
// @grant none
// @run-at document-start
// ==/UserScript==
// Experimental build based on Public Beta 3.1 (v1.0.1-beta.1).
// Disable the public suite before enabling this preview. Shares its local settings.
// Soul Browser install: https://forums.whirlpool.net.au/go?https%3A%2F%2Fraw.githubusercontent.com%2FReecethegeese%2FWhirlpool-Mobile%2Fsoul-installer-test%2Fexperimental%2FWhirlpool-Mobile-Settings-Cleanup.user.js
// Experimental changes only; public main and releases remain untouched.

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
        const d = document.createElement('div'); d.id = 'wpm-public-setup';
        d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true');
        d.setAttribute('aria-label','Whirlpool+ Mobile setup');
        const style = document.createElement('style');
        style.textContent = `
        #wpm-public-setup{position:fixed!important;inset:0!important;z-index:2147483647!important;background:#000a!important;display:grid!important;place-items:center!important;padding:16px!important;box-sizing:border-box!important}
        #wpm-public-setup form{background:var(--wpm-surface,#20252c)!important;color:var(--wpm-text,#f3f5f8)!important;border:1px solid #8886!important;border-radius:16px!important;padding:20px!important;width:min(100%,400px)!important;max-height:85vh!important;overflow:auto!important;box-sizing:border-box!important;font:15px/1.45 system-ui,sans-serif!important}
        #wpm-public-setup h2{font:700 22px/1.2 system-ui,sans-serif!important;color:inherit!important;margin:0 0 12px!important}
        #wpm-public-setup label{display:block!important;margin:12px 0!important;color:inherit!important}
        #wpm-public-setup input{display:block!important;width:100%!important;box-sizing:border-box!important;border:1px solid #8888!important;border-radius:8px!important;padding:10px!important;margin-top:5px!important;font:16px system-ui,sans-serif!important;background:var(--wpm-surface,#14181e)!important;color:inherit!important}
        #wpm-public-setup button{font:600 14px system-ui,sans-serif!important;border:1px solid #8888!important;border-radius:8px!important;padding:10px 12px!important;margin:8px 6px 0 0!important;background:#365e9b!important;color:white!important}
        #wpm-public-setup p{font:14px/1.45 system-ui,sans-serif!important;color:inherit!important;margin:8px 0!important}
        `;
        const form = document.createElement('form');
        const add = (tag, text, parent = form) => {const e = document.createElement(tag); if(text) e.textContent = text; parent.append(e); return e;};
        add('h2',edit?'Edit your profile':'Welcome to Whirlpool+ Mobile');
        add('p','Enter your own Whirlpool username and numeric user ID. Open your Whirlpool profile: the number in /user/12345 is your ID. No password is needed.');
        const name = add('input',null,add('label','Whirlpool username')); name.required=true; name.maxLength=100; name.autocomplete='off'; name.value=identity?.name||'';
        const id = add('input',null,add('label','Numeric user ID')); id.required=true; id.inputMode='numeric'; id.pattern='[1-9][0-9]{0,14}'; id.autocomplete='off'; id.value=identity?.id||'';
        add('p','Stored only in this browser by the script. Use your own account details.');
        const status=add('p',''); status.setAttribute('role','status');
        const save=add('button','Save and reload'); save.type='submit';
        const cancel=add('button',edit?'Cancel':'Not now'); cancel.type='button'; cancel.addEventListener('click',()=>{d.remove();style.remove();});
        form.addEventListener('submit',e=>{
            e.preventDefault();
            const value={name:name.value.trim(),id:id.value.trim()};
            if(!validIdentity(value)){status.textContent='Enter a valid username and numeric ID.';return;}
            try {localStorage.setItem(IDENTITY,JSON.stringify(value));} catch {status.textContent='Browser storage is unavailable. Nothing saved.';return;}
            location.reload();
        });
        d.append(form); (document.head||document.documentElement).append(style); document.body.append(d);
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
            if (!mask) { reveal(); return; }
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', afterLayout, {once:true});
            } else {
                afterLayout();
            }
        } catch (error) {
            reveal();
            console.error('WP+ 4.4 startup:', error);
        }
    }

    function runOriginalModules() {

(function(){
'use strict';

if(location.hostname!=='forums.whirlpool.net.au'||window.__wpUnified)return;

if(window.__wpModern||window.__wpReading||document.getElementById('wpe-controls')){
    console.warn('WP+: Disable older scripts before enabling Unified Edition.');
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
    disableCSP:false,
    nav:true,
    compact:false,
    quoteFix:true,
    uncensoredMode:'smart',
    goldColour:'#ff00ff',
    goldWidth:5,
    blocked:'',
    fav:'',
    family:'Roboto',
    size:17,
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
    compactPosts:true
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
    return cleanSettings(read(KEY,{}));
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
    }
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

if(s.disableCSP)updateCSP(true);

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
color:${s.ownColour}!important;font-weight:700!important;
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
                author.prepend('⭐ ');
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
    n.setAttribute('aria-label','WP+ navigation');

    n.append(
        modernButton('home','Home',dashboardHome),
        modernButton('history','Recent Activity',()=>location.assign('/user/'+MY_ID)),
        modernButton('mail','Whims',()=>location.assign(destination(/^(?:whims|private messages)$/i,'/forum/1'))),
        modernButton('settings','WP+',openWP)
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
    'Uncensored Whirlpool':'Profanity display',
    'Blocked user settings':'Blocked users',
    'Favourite posts':'Favourite users',
    'My own posts':'My posts',
    'My quoted posts':'Quoted You',
    'Media settings':'Media',
    'Appearance':'Typography and spacing',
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
    if(!confirm('Clear all WP+ reading positions?'))return;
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
    if(!dashboard){dashboard=make('section');dashboard.id='wph-dashboard';dashboard.setAttribute('aria-label','WP+ Personal Dashboard');document.body.append(dashboard);}
    const inner=make('div',null,'wph-inner'),head=make('div',null,'wph-head');
    const gear=dashboardButton('','settings',openWP,'wph-icon');gear.setAttribute('aria-label','WP+ settings');head.append(make('h1','Whirlpool+'),gear);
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
    const row=make('label'),c=make('input');c.type='checkbox';c.checked=dashboardEnabled;c.addEventListener('change',()=>{if(write(DASH_ENABLED,c.checked)){dashboardEnabled=c.checked;if(!dashboardEnabled)closeDashboard();}else c.checked=dashboardEnabled;});row.append(c,make('span','Use WP+ dashboard as Home'));section.append(row,button('Open dashboard',()=>{$('#wpe-panel').hidden=true;renderDashboard();}));return section;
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

const extraDefaults={
    [MODERN]:modernDefaults,
    [READING]:readingDefaults,
    [SAVED]:[],
    [HISTORY]:{},
    [PINS]:[],
    [DASH_ENABLED]:true,
    [DRAFT_ENABLED]:true
};

function exportExtras(){
    return Object.fromEntries(Object.keys(extraDefaults).map(k=>{
        let value=read(k,extraDefaults[k]);
        if(k===MODERN||k===READING)value=cleanOptions(value,extraDefaults[k]);
        if(k===DRAFT_ENABLED)value=true;
        return [k,value];
    }));
}

function validateExtras(data){
    if(data===undefined)return true;

    if(!data||typeof data!=='object'||Array.isArray(data))return false;

    for(const key of [MODERN,READING]){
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

    for(const k of Object.keys(extraDefaults)){
        if(!(k in data))continue;

        let v=data[k];

        if(k===MODERN||k===READING)v=cleanOptions(v,extraDefaults[k]);
        if(k===DRAFT_ENABLED)v=true;

        if(k===HISTORY){
            v=Object.fromEntries(Object.entries(v).sort((a,b)=>b[1].time-a[1].time).slice(0,120));
        }

        localStorage.setItem(k,JSON.stringify(v));
    }
}

// ==========================================
// UNIFIED WP+ SETTINGS MENU
// ==========================================

// SOFTWARE UPDATES — live GitHub releases only.
const WP_UPDATE_VERSION='1.0.1-beta.1';
const WP_UPDATE_INSTALL='https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/Whirlpool-Mobile-Public-Beta.user.js';
const WP_UPDATE_RELEASE='https://github.com/Reecethegeese/Whirlpool-Mobile/releases/latest';
const WP_UPDATE_API='https://api.github.com/repos/Reecethegeese/Whirlpool-Mobile/releases?per_page=20';
// Retain the user's automatic-check preference from the working preview.
const WP_UPDATE_KEY='updateCentrePreviewV1';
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
        b.setAttribute('aria-label',available?'WP+ settings — update available':'WP+ settings');
    }
}
function wpUpdateRender(){
    wpUpdateDot();
    if(!wpUpdateUI)return;
    const {status,releaseLink,installLink,installNote,lastChecked,check,toggle}=wpUpdateUI;
    const available=wpUpdateNewer(wpUpdateCache.version);
    status.textContent=wpUpdateBusy?'Checking for updates…':wpUpdateError||
        (wpUpdateCache.failed?'Last update check failed.':available?'Available version: '+wpUpdateCache.version:
        wpUpdateCache.version?'You are up to date.':'Not checked yet');
    releaseLink.hidden=!available;
    installLink.hidden=!available;
    installNote.hidden=installLink.hidden;
    releaseLink.href=available?'https://github.com/Reecethegeese/Whirlpool-Mobile/releases/tag/'+encodeURIComponent(wpUpdateCache.version):WP_UPDATE_RELEASE;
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
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
    try{
        const r=await fetch(WP_UPDATE_API,{credentials:'omit',cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer',headers:{Accept:'application/vnd.github+json'}});
        if(!r.ok)throw Error('HTTP '+r.status);
        const data=await r.json();
        if(!Array.isArray(data))throw Error('Unexpected response');
        // Include real published prereleases as well as full releases.
        const candidates=data.filter(d=>d&&!d.draft&&wpUpdateParts(d.tag_name)&&Array.isArray(d.assets)&&d.assets.some(a=>a.name==='Whirlpool-Mobile-Public-Beta.user.js')&&d.assets.some(a=>a.name==='Whirlpool-Mobile-Public-Beta.txt'));
        if(!candidates.length)throw Error('No compatible release');
        const latest=candidates.reduce((a,b)=>wpUpdateNewer(b.tag_name,a.tag_name)?b:a);
        wpUpdateCache.version=latest.tag_name;wpUpdateCache.checked=Date.now();wpUpdateCache.failed=false;
    }catch(e){
        wpUpdateCache.failed=true;
        wpUpdateError='Could not check for updates. Please try again.';
    }finally{
        clearTimeout(timeout);
        // Preserve any checkbox change made during the request.
        const current=read(WP_UPDATE_KEY,{});
        if(typeof current?.auto==='boolean')wpUpdateCache.auto=current.auto;
        wpUpdateCache.attempted=Date.now();
        write(WP_UPDATE_KEY,wpUpdateCache);wpUpdateBusy=false;wpUpdateRender();
    }
}
function wpUpdateSettings(){
    const section=make('section');section.id='wpu-settings';
    section.append(make('h3','Software updates'),make('small','Installed: Settings Cleanup Preview 1.2 — based on Public Beta 3.1. Update checks refer to the public beta.'));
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
function startIntegratedReplySound(){
(function(){
    'use strict';
    // Disable the original reply sound experiment before enabling this variant.
    if(window.__wpReplySound) return;
    window.__wpReplySound=true;
    const KEY='wpmReplySoundExperiment_v1:';
    const get=(k,f)=>{try{return JSON.parse(window.localStorage.getItem(KEY+k))??f;}catch{return f;}};
    const put=(k,v)=>{try{window.localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}};
    const normal=s=>String(s||'').replace(/⭐/g,'').trim().toLowerCase();
    let target=normal(get('author',''));
    let seen=new Set(get('seen',[]));
    let audio, playing=false, pending=[], queued=false, trying=false;
    let status;
    async function sound(){
        if(playing)return false;
        playing=true;
        try{
            if(!audio){
                audio=new Audio('https://www.myinstants.com/media/sounds/sadtrombone.swf.mp3');
                audio.preload='none';
                audio.volume=.8;
                const reset=()=>{playing=false;};
                audio.addEventListener('ended',reset);
                audio.addEventListener('error',reset);
                audio.addEventListener('pause',reset);
            }
            audio.currentTime=0;
            await audio.play();
            return true;
        }catch(e){
            playing=false;
            console.warn('WP+ Myinstants sound playback failed:',e);
            return false;
        }
    }
    function identity(){
        try{return normal(JSON.parse(window.localStorage.getItem('wpmPublic_v1:identity'))?.name);}catch{return '';}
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
        if(pending.length)attempt();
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
        summary.textContent='Experimental reply sound (Myinstants)';details.append(summary);
        const label=document.createElement('label');label.className='wpe-field';label.textContent='Play sound for replies quoting me from:';
        const field=document.createElement('input');field.type='text';field.value=target;field.placeholder='Enter exact Whirlpool username';
        field.autocomplete='off';field.style.cssText='display:block;width:100%;box-sizing:border-box;padding:8px;color:inherit;background:transparent;border:1px solid #8888;border-radius:6px';
        label.append(field);
        const save=document.createElement('button');save.type='button';save.textContent='Save username';
        const test=document.createElement('button');test.type='button';test.textContent='Test womp womp v1.2 (Myinstants)';
        test.id='wp-rsound-test';
        status=document.createElement('small');status.textContent=target?'Sound enabled for '+target:'No username set. Test the sound anytime.';
        save.addEventListener('click',()=>{
            target=normal(field.value);put('author',target);
            status.textContent=target?'Sound enabled for '+target:'Reply sound disabled.';
            scan();
        });
        test.addEventListener('click',async()=>{
            if(playing||trying){status.textContent='Sound already playing.';return;}
            status.textContent=await sound()?'Test sound played.':'Audio blocked or unavailable. Check browser permissions or tap Test again.';
        });
        const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';actions.append(save,test);
        const privacy=document.createElement('small');privacy.textContent='Sound playback contacts Myinstants. Leave the username empty to disable automatic reply sounds.';
        details.append(label,actions,status,privacy);section.append(details);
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
}

function menu(){
    if($('#wpe-controls'))return;

    const bar=make('div');
    bar.id='wpe-controls';

    const panel=make('div');
    panel.id='wpe-panel';
    panel.hidden=true;

    const box=make('div',null,'wpe-box');
    box.append(make('h2','Whirlpool+ Mobile — Settings Cleanup Preview 1.2'),wpUpdateSettings());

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

    // Theme selector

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

    box.append(modernSettings(),dashboardSettings());

    // General features

    heading('Features');

    ['quickButtons','emoji','font','rounded','clutter','nav'].forEach(toggle);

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

    field('goldWidth','Favourite border thickness (px)','number');
    field('goldColour','Favourite border colour','color');
    field('fav','Favourite users','textarea');
    note('One user per line: numeric ID, exact username.');

    // Own posts

    heading('My own posts');

    note(identity.name+' — User #'+identity.id);
    box.append(button('Change profile details',()=>showSetup(true)));
    note('Public beta: settings are separate from other WP+ editions.');

    toggle('ownHighlight');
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

    fields.disableCSP.addEventListener('change',()=>{
        if(fields.disableCSP.checked&&!s.disableCSP&&
            !confirm('Disable Whirlpool CSP? This reduces website security to allow external media.')){
            fields.disableCSP.checked=false;
        }
    });

    note('Disabling CSP reduces website security. Save and reload to apply. Automatic images contact external image hosts without asking.');

    // Appearance

    heading('Appearance');

    field('family','Font style','select',fonts.map(n=>[n,n]));
    field('size','Font size (px)','number');
    field('line','Line spacing','number');
    field('radius','Corner radius (px)','number');
    field('spacing','Post spacing (px)','number');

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

    note('Back up WP+ preferences, pinned discussions, saved post links and reading positions. Older backups remain compatible. Private draft text stays local and is not exported.');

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

            alert('This is not a valid Whirlpool Enhanced backup.');
            return;
        }

        if(!validateExtras(data.extensions)){
            alert('Invalid companion settings in backup. Nothing restored.');
            return;
        }

        const restored=cleanSettings(data.settings);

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

    note('Backups include preferences, pins, saved post links and reading history, not draft text or the userscript code. Both download formats contain the same JSON backup data. To restore pasted text, paste it into the box, select Restore from pasted text and tap Restore backup.');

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

    bar.append(button('⚙ WP+',()=>{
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
    startIntegratedReplySound();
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

    if (window.__wpModernAura) return;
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
if (location.pathname.startsWith('/thread/')) {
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

        // Reapply after Whirlpool and WP+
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
            } catch (error) { fallback(); console.warn('WP+ Group Selector:',error); }
        }
        try {
            (document.head || document.documentElement).append(style);
            sync(); select.before(trigger);
            select.classList.add('wpg-native'); go.classList.add('wpg-native');
            select.addEventListener('change',sync);
        } catch (error) { fallback(); console.warn('WP+ Group Selector:',error); }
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
