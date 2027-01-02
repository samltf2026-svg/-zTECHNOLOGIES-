'use strict';
const status=$('store-status');
const official=[
 ['ⓩTECHNOLOGIES Browser','Apps','Search the web and save bookmarks on this device.','browser.html'],
 ['ⓩTECHNOLOGIES Gallery','Apps','Import, preview and download photos and sketches kept on this device.','gallery.html'],
 ['ⓩTECHNOLOGIES Files','Apps','Create, import, edit, search and download text and code files.','files.html'],
 ['ⓩTECHNOLOGIES Planner','Apps','Month calendar and events saved on this device.','planner.html'],
 ['ⓩTECHNOLOGIES Budget','Apps','Track monthly money in and out, with CSV export. Budget is not a bank account.','budget.html'],
 ['ⓩTECHNOLOGIES Media','Apps','Play audio and video files kept on this device.','media.html'],
 ['ⓩTECHNOLOGIES AI Assistant','Apps','Summarize, plan, explain, improve and extract details from text. Core creation is permission-free.','assistant.html'],
 ['Settings','Apps','Security, device info and customisation for this workspace.','settings.html'],
 ['ⓩTECHNOLOGIES Email','Apps','Preview inbox with search, stars, archive and drafts on this device. Real mail is not connected yet.','email.html'],
 ['ⓩTECHNOLOGIES Publish','Publish','Publish free apps, games, websites, OS builds and software made with ⓩcode, ⓩAI, or both.','publish.html'],
 ['ⓩcode Studio','Create','Build projects with web previews and the ⓩcode language, and export them.','../../code/'],
 ['ⓩsoftware and ⓩOS Creator','Create','Build a starter web app or export an OS profile.','../../creators/'],
 ['ⓩAI Builder','Create','Start a project from an idea, inside the OS.','builder.html'],
 ['Games','Apps','Play Dot Dash and make games, inside the OS.','games.html'],
 ['Desktop and Store','Apps','PC-style desktop preview with its own built-in Store entries.','../../desktop/desktop.html'],
 ['OS downloads','Websites','OS versions, packages and install choices from the company website.','../../../company/os/']
];
const pcStore=[
 ['Roblox Studio','Create games','Roblox Corporation','Build and publish 3D games on Roblox from a Windows or Mac PC. Free official download: open Roblox\u2019s setup page, download Studio there, install it on your PC, then sign in with your Roblox account.','https://create.roblox.com/docs/studio/setup','Get Roblox Studio free'],
 ['Microsoft Store','PC apps','Microsoft','Browse and download Windows apps from Microsoft\u2019s official store. Free listings there are free; paid apps and in-app purchases are priced on their Microsoft listing.','https://apps.microsoft.com/','Open Microsoft Store'],
 ['Steam','PC games','Valve','Install the free Steam client from Valve\u2019s official site to browse and play PC games. Some games are free and some are paid\u2014the price shown on Steam applies.','https://store.steampowered.com/about/','Open Steam'],
 ['Visual Studio Code','Code','Microsoft','Free code editor for Windows, Mac and Linux from the official download page\u2014a PC companion to ⓩcode Studio in this workspace.','https://code.visualstudio.com/download','Get VS Code free']
];
const alternatives=[
 ['Free notes and lists','Notes, Tasks and Planner keep writing, to-dos and dates on this device. Free, with no account.','../'],
 ['Free money tracker','Budget tracks monthly money in and out with totals and CSV export. Free here; Budget is not a bank account.','budget.html'],
 ['Free photo and media space','Gallery and Media import photos, sketches, audio and video on this device, with free previews and downloads.','gallery.html'],
 ['Free code editor','ⓩcode Studio codes publishable projects in the browser with web previews. Free to use and export.','../../code/'],
 ['Free AI help','The ⓩTECHNOLOGIES AI Assistant summarizes, plans, explains and extracts text on this device. Core creation needs no permission.','assistant.html'],
 ['Free publishing','Publish creates shareable bundles free from this device—no store fee, account or payment. Preview listings here in the Store.','publish.html']
];
function mimeFor(name){const ext=name.split('.').pop().toLowerCase();return {html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',md:'text/markdown',csv:'text/csv',txt:'text/plain',z:'text/plain',py:'text/x-python',java:'text/x-java',c:'text/x-c',h:'text/x-c',cpp:'text/x-c++',hpp:'text/x-c++',go:'text/x-go',rs:'text/rust'}[ext]||'text/plain'}
function byteLength(text){return new TextEncoder().encode(text).length}
function loadPublished(){const records=load('published',[]);return Array.isArray(records)?records.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&Array.isArray(r.files)):[]}
function sourceLabel(record){return Array.isArray(record.sources)&&record.sources.length?record.sources.join(' + '):'Manual files'}
function previewRecord(record){const index=record.files.find(f=>/(^|\/)index\.html?$/i.test(f.name));if(!index){status.textContent='This listing has no index.html to preview. Open Publish to download its bundle.';return}const urls=new Map(),objects=[];for(const f of record.files){const blob=new Blob([f.text],{type:mimeFor(f.name)});const url=URL.createObjectURL(blob);urls.set(f.name,url);objects.push(url)}let html=index.text;const names=[...urls.keys()].sort((a,b)=>b.length-a.length);for(const name of names){const url=urls.get(name);for(const prefix of ['','./']){html=html.split('"'+prefix+name+'"').join('"'+url+'"').split("'"+prefix+name+"'").join("'"+url+"'")}}const pageUrl=URL.createObjectURL(new Blob([html],{type:'text/html'}));objects.push(pageUrl);const win=window.open(pageUrl,'_blank');if(!win){status.textContent='Preview was blocked. Allow pop-ups for this site, or open Publish to download the bundle.'}else status.textContent='Previewing "'+record.title+'" in a new tab.';setTimeout(()=>objects.forEach(u=>URL.revokeObjectURL(u)),5*60*1000)}
function listingCard(tag,title,desc,actions){const card=el('article',undefined,'card store-card'),row=el('div',undefined,'row');row.append(...actions);card.append(el('span',tag,'tag'),el('h3',title),el('p',desc),row);return card}
function openLink(title,href){const a=link('Open '+title,href,'action primary');return a}
function externalLink(label,href){const a=link(label,href,'action primary');a.target='_blank';a.rel='noopener noreferrer';return a}
function matches(query,text){return !query||text.toLowerCase().includes(query)}
function render(){const query=$('store-search').value.trim().toLowerCase();
 const officialList=$('official-list');officialList.replaceChildren();let shownOfficial=0;
 for(const [title,cat,desc,href] of official){if(!matches(query,[title,cat,desc].join(' ')))continue;shownOfficial++;officialList.append(listingCard(cat+' · Official · Free',title,desc,[openLink(title,href)]))}
 if(!shownOfficial)officialList.append(el('p','No official listings match that search.'));
 const pcList=$('pc-list');pcList.replaceChildren();let shownPc=0;
 for(const [title,cat,maker,desc,href,cta] of pcStore){if(!matches(query,[title,cat,maker,desc].join(' ')))continue;shownPc++;pcList.append(listingCard(cat+' \u00b7 PC \u00b7 Official download',title,desc+' By '+maker+'.',[externalLink(cta,href)]))}
 if(!shownPc)pcList.append(el('p','No PC listings match that search.'));
 const altList=$('alternatives-list');altList.replaceChildren();let shownAlt=0;
 for(const [title,desc,href] of alternatives){if(!matches(query,[title,desc].join(' ')))continue;shownAlt++;altList.append(listingCard('Free alternative',title,desc,[openLink(title,href)]))}
 if(!shownAlt)altList.append(el('p','No free alternatives match that search.'));
 const records=loadPublished(),userList=$('user-list');userList.replaceChildren();
 const visible=records.filter(r=>matches(query,[r.title,r.category,r.description||'',sourceLabel(r)].join(' ')));
 $('user-total').textContent=records.length?records.length+' published creation'+(records.length===1?'':'s')+' on this device. Free listings from Publish appear here.':'No user apps published on this device yet.';
 if(!records.length){userList.append(el('p','Publish an app, game, website, OS build or software with ⓩcode, ⓩAI, or both—it is free. Published creations then appear here as user listings.'))}
 else if(!visible.length){userList.append(el('p','No published apps match that search.'))}
 for(const record of visible){const total=record.files.reduce((n,f)=>n+byteLength(f.text||''),0);const actions=[];if(record.files.some(f=>/(^|\/)index\.html?$/i.test(f.name)))actions.push(button('Preview',()=>previewRecord(record)));actions.push(link('Manage in Publish','publish.html'));const desc=(record.description||'No description.')+' '+record.files.length+' files · '+(total>1024*1024?(total/(1024*1024)).toFixed(1)+' MB':Math.max(1,Math.round(total/1024))+' KB')+' · Published '+new Date(record.createdAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})+'. Made with '+sourceLabel(record)+'.';userList.append(listingCard((record.category||'App')+' · Your published app · Free',record.title,desc,actions))}
}
$('store-search').addEventListener('input',render);render();
