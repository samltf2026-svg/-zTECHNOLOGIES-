'use strict';
const status=$('store-status');
/* Real store listings: ⓩTECHNOLOGIES apps use their real OS logos and real
   screenshots taken from the OS pages themselves. External apps use their
   real logos and official promo/screenshot images from the maker's own
   listing pages, credited in each listing and linking out to the maker.
   No invented images or descriptions: short text is kept from the listings
   already in this Store, detail text is summarised from the real app pages
   (ⓩ apps) or the maker's official pages (external apps, sources noted). */
const ZSHOT=s=>`store-media/z/${s}/shot.jpg`;
const official=[
 {slug:'browser',title:'ⓩTECHNOLOGIES Browser',cat:'Apps',desc:'Search the web and save bookmarks on this device.',href:'browser.html',icon:'icons/browser.svg',shots:[['browser','ⓩTECHNOLOGIES Browser — address & search, bookmarks and shortcuts']],
  about:'Search the web, open your favourite sites and save bookmarks on this device. It is the web launcher built into ⓩTECHNOLOGIES OS, so your favourite sites and ⓩTECHNOLOGIES shortcuts stay one tap away.',
  features:['Address & search bar for the web','Bookmarks saved on this device','ⓩTECHNOLOGIES shortcuts to Gallery, Files, Store, ⓩAI Builder, Games and OS downloads']},
 {slug:'gallery',title:'ⓩTECHNOLOGIES Gallery',cat:'Apps',desc:'Import, preview and download photos and sketches kept on this device.',href:'gallery.html',icon:'icons/gallery.svg',shots:[['gallery','ⓩTECHNOLOGIES Gallery — import images and preview them on this device']],
  about:'Keep photos and sketches together in the OS. Only the images you select are copied into this browser — nothing is uploaded. JPEG, PNG, WebP and GIF images are supported (up to 12 MB per image, 80 images or 100 MB total).',
  features:['Import photos and sketches from your device','Preview and download your images','Stored only in this browser on this device — keep originals elsewhere, as browser storage can be cleared']},
 {slug:'files',title:'ⓩTECHNOLOGIES Files',cat:'Apps',desc:'Create, import, edit, search and download text and code files.',href:'files.html',icon:'icons/files.svg',shots:[['files','ⓩTECHNOLOGIES Files — create, import, edit and search text and code files']],
  about:'Create, import, edit, search and download text and code files. They stay in this browser on this device; nothing is uploaded. Text and code only, up to 2 MB per file, 100 files or 20 MB total.',
  features:['Import text or code files','Create and edit files, then search them','Download files back off the device']},
 {slug:'planner',title:'ⓩTECHNOLOGIES Planner',cat:'Apps',desc:'Month calendar and events saved on this device.',href:'planner.html',icon:'icons/planner.svg',shots:[['planner','ⓩTECHNOLOGIES Planner — month calendar and events']],
  about:'Plan days, appointments and homework in a monthly calendar. Events stay on this device.',
  features:['Month calendar view','Add an event to any day','See the selected day’s plans']},
 {slug:'budget',title:'ⓩTECHNOLOGIES Budget',cat:'Apps',desc:'Track monthly money in and out, with CSV export. Budget is not a bank account.',href:'budget.html',icon:'icons/budget.svg',shots:[['budget','ⓩTECHNOLOGIES Budget — add entries and see the month summary']],
  about:'Track money in and out by month, with category totals. Everything is stored only in this browser. Budget is a notebook for your budget — it is not a bank account and moves no money.',
  features:['Add money-in and money-out entries','Month summary with totals','Export the month as a CSV file']},
 {slug:'media',title:'ⓩTECHNOLOGIES Media',cat:'Apps',desc:'Play audio and video files kept on this device.',href:'media.html',icon:'icons/media.svg',shots:[['media','ⓩTECHNOLOGIES Media — play audio and video kept on this device']],
  about:'Play music and videos you choose on this device. Media is never uploaded, and formats depend on your browser (up to 50 MB per file, 40 items or 300 MB total).',
  features:['Add audio and video files from your device','Now-playing player','Download or remove your copies']},
 {slug:'assistant',title:'ⓩTECHNOLOGIES AI Assistant',cat:'Apps',desc:'Summarize, plan, explain, improve and extract details from text. Core creation is permission-free.',href:'assistant.html',icon:'icons/assistant.svg',shots:[['assistant','ⓩTECHNOLOGIES AI Assistant — chat and text tools in the OS'],['ai-page','ⓩTECHNOLOGIES AI — its own separate whole page']],
  about:'Your everyday companion from ⓩTECHNOLOGIES — answer questions, do maths and chat with you, sort texts you paste or share here, draft messages, summarise, plan, explain, improve and extract details from text. It now has its own separate whole page with a bigger chat box, and this listing opens the in-OS assistant page. Core help is permission-free and runs on your device — no account, nothing uploaded.',
  features:['Chat that answers, explains and does maths, with follow-ups','Summarise, plan, draft, improve and extract details from pasted text','Recognises obvious safety red flags in text you paste','Separate whole ⓩTECHNOLOGIES AI page linked from inside']},
 {slug:'settings',title:'Settings',cat:'Apps',desc:'Security, device info and customisation for this workspace.',href:'settings.html',icon:'icons/settings.svg',shots:[['settings','Settings — customisation, security and the workspace safety scan']],
  about:'Security, device info and customisation for this workspace on this device, including a safety scan for the workspace pages.',
  features:['Theme, text-size, contrast, compact and reduced-motion options','Security & privacy settings and device info','Safety scan for this workspace']},
 {slug:'email',title:'ⓩTECHNOLOGIES Email',cat:'Apps',desc:'Preview inbox with search, stars, archive and drafts on this device. Real mail is not connected yet.',href:'email.html',icon:'icons/email.svg',shots:[['email','ⓩTECHNOLOGIES Email preview — sample inbox on this device']],
  about:'Try the mailbox preview with sample messages: search, stars, archive and drafts saved in this browser. Nothing is sent or uploaded, and real ⓩTECHNOLOGIES email is not connected yet — this page says so plainly and never asks for a mailbox password.',
  features:['Sample inbox to try the layout','Search, star and archive sample mail','Drafts saved on this device']},
 {slug:'publish',title:'ⓩTECHNOLOGIES Publish',cat:'Apps',desc:'Publish free apps, games, websites, OS builds and software made with ⓩcode, ⓩAI, or both.',href:'publish.html',icon:'icons/publish.svg',shots:[['publish','ⓩTECHNOLOGIES Publish — create a publication and manage your library']],
  about:'Publish apps, games, websites, OS builds and software made with ⓩcode, ⓩAI, or both. Free from this device — no account, subscription or payment needed. Choose a ⓩcode project, add ⓩAI creation text, import files, or paste HTML, or combine ⓩcode and ⓩAI in one bundle; Publish builds a shareable ZIP and your creations then appear in this Store’s “Your published apps” section.',
  features:['Create a publication from ⓩcode, ⓩAI, files or pasted HTML','Download a shareable bundle with a manifest','Library of your published creations on this device (a public hosted listing needs owner backend/domain setup, which is not configured yet)']},
 {slug:'code',title:'ⓩcode Studio',cat:'Create',desc:'Build projects with web previews and the ⓩcode language, and export them.',href:'../../code/',icon:'icons/studio.svg',shots:[['code','ⓩcode Studio — templates, editor and web previews']],
  about:'ⓩcode Studio is the editor inside ⓩTECHNOLOGIES OS. Start with a template, edit any text-based language with web previews, insert files into a project and edit existing code in place, then export your project. Free to use in your browser — no account or payment needed.',
  features:['Project templates to start from','Live web previews while you edit','Insert files and edit existing code, find & replace, undo','Export your project to share it']},
 {slug:'creators',title:'ⓩsoftware and ⓩOS Creator',cat:'Create',desc:'Build a starter web app or export an OS profile.',href:'../../creators/',icon:'icons/software.svg',shots:[['creators','ⓩsoftware and ⓩOS Creator — two offline creator tools']],
  about:'Two offline tools for building a browser app or customising the ⓩTECHNOLOGIES prototype: the ⓩsoftware creator makes a small standalone browser app from a template with a preview and HTML export, and the ⓩOS creator customises the boot banner, startup message and terminal accent for the ARM64 prototype.',
  features:['ⓩsoftware creator: template, preview, export HTML','ⓩOS creator: boot banner, startup message and accent customisation']},
 {slug:'builder',title:'ⓩAI Builder',cat:'Create',desc:'Start a project from an idea, inside the OS.',href:'builder.html',icon:'icons/builder.svg',shots:[['builder','ⓩAI Builder — describe your idea and get a starter preview']],
  about:'ⓩAI Builder is the builder inside the OS — different from ⓩTECHNOLOGIES AI, the everyday companion. Choose an app or website, describe your idea in chat, and make a starter preview that you can refine in ⓩcode. Follow-ups like “make it green” or “add a timer” edit the starter.',
  features:['Start from an idea, app or website','Chat that plans and builds a tailored starter','Follow-up edits to the starter you made']},
 {slug:'games',title:'Games',cat:'Apps',desc:'Play Dot Dash and make games, inside the OS.',href:'games.html',icon:'icons/games.svg',shots:[['games','Games — play Dot Dash and start making your own']],
  about:'Try a quick browser game, then use ⓩcode or the ⓩAI builder to start making one of your own. Dot Dash: tap the moving dot as many times as you can before the timer runs out.',
  features:['Play Dot Dash in your browser','Start a game idea with ⓩAI Builder','Build on it in ⓩcode Studio']},
 {slug:'desktop',title:'Desktop and Store',cat:'Apps',desc:'PC-style desktop with the full Store: real listings, pictures and downloads.',href:'../../desktop/desktop.html',icon:'icons/desktop.svg',shots:[['desktop','Desktop and Store — PC-style desktop preview with pinned apps']],
  about:'The PC-style desktop edition of ⓩTECHNOLOGIES OS: open your apps, explore the web or find something new in its Store — the same real listings, logos, screenshots and View listing details as the workspace Store, with working Open and OS download buttons — and pin favourites to the desktop. It runs in a browser — pinning does not install software on your device.',
  features:['Desktop home with pinned apps','Full Store: official listings, PC Store, free alternatives and OS downloads','Web directory and app launcher']},
 {slug:'os-downloads',title:'OS downloads',cat:'Websites',desc:'OS versions, packages and install choices from the company website.',href:'../../../company/os/',icon:'../../install/icon-192.png',shots:[['os-downloads','OS downloads — versions, ZIP, APK and AAB packages']],
  about:'Every ⓩTECHNOLOGIES OS edition and package in one place: the web Workspace, ZIP downloads, the Android APK/AAB previews and earlier versions. No single file installs on every device — the Universal ZIP bundles the web OS plus APK/AAB and a per-device guide, and you pick the right file for your device. The install page lists every real download option.',
  features:['Workspace web edition (runs in a browser, can be added to your home screen where supported)','ZIP packages for computer and phone','Android APK (preview app) and AAB (for Google Play)','Earlier versions 0.1–0.7, honestly labelled as older'],
  downloads:[
   ['Download Universal ZIP (0.8)','../../releases/0.8/ⓩTECHNOLOGIES-OS-0.8.zip','ⓩTECHNOLOGIES-OS-0.8-universal.zip'],
   ['Download Android APK (0.8)','../../releases/0.8/ⓩTECHNOLOGIES-OS-0.8-android.apk','ⓩTECHNOLOGIES-OS-0.8-android.apk'],
   ['Download Android AAB (0.8)','../../releases/0.8/ⓩTECHNOLOGIES-OS-0.8-android.aab','ⓩTECHNOLOGIES-OS-0.8-android.aab']]},
];
const pcStore=[
 {slug:'roblox-studio',title:'Roblox Studio',cat:'Create games',maker:'Roblox Corporation',href:'https://create.roblox.com/docs/studio/setup',cta:'Get Roblox Studio free',icon:'store-media/roblox-studio/icon.png',darkIcon:true,
  sourceUrl:'https://create.roblox.com/docs/studio/setup',sourceLabel:'Roblox Creator Hub — Studio setup & docs',
  shots:[['store-media/roblox-studio/shot-editor.jpg','Official Roblox Studio screenshot — 3D viewport with an object selected (Roblox docs)'],['store-media/roblox-studio/shot-select.jpg','Official Roblox Studio screenshot — selecting objects in the viewport (Roblox docs)'],['store-media/roblox-studio/shot-og.jpg','Roblox Creator Hub promo image for Studio setup']],
  desc:'Build and publish 3D games on Roblox from a Windows or Mac PC. Free official download: open Roblox’s setup page, download Studio there, install it on your PC, then sign in with your Roblox account.',
  about:'Roblox Studio is free to use and has everything you need to start publishing creations to hundreds of millions of Roblox users on consoles, desktops and mobile devices (Roblox Creator Hub). It is the all-in-one building tool: build, script, test and publish 3D Roblox games from a Windows or Mac PC (minimum Windows 10 / macOS 10.14, recommended Windows 11 / macOS 14+ with 8 GB RAM), then sign in with your Roblox account.',
  features:['Easy 3D world building — drag and drop objects, move, rotate, texture and polish your world','Intelligent script editor with syntax highlighting, code completion and inline documentation','Device emulation and playtesting across screen sizes before you publish','Collaborative creation with team members in real time']},
 {slug:'microsoft-store',title:'Microsoft Store',cat:'PC apps',maker:'Microsoft',href:'https://apps.microsoft.com/',cta:'Open Microsoft Store',icon:'store-media/microsoft-store/icon.png',
  sourceUrl:'https://apps.microsoft.com/detail/9WZDNCRFJBMP',sourceLabel:'Microsoft Store — official Microsoft Store app listing',
  shots:[['store-media/microsoft-store/shot-store.jpg','Official Microsoft Store promo screenshot — the Store home with apps and games (Microsoft listing)'],['store-media/microsoft-store/shot-wallpaper.jpg','Official Microsoft Store listing image (Microsoft)']],
  desc:'Browse and download Windows apps from Microsoft’s official store. Free listings there are free; paid apps and in-app purchases are priced on their Microsoft listing.',
  about:'The Microsoft Store is Microsoft’s single trusted location for apps and content to watch, create, play, work and learn on Windows — rebuilt for speed with a simple design, curated stories and collections to help you search for and discover apps, games, shows and movies. Microsoft says content downloaded from the Store is tested for security and family safety.',
  features:['Browse and download Windows apps and games','Curated stories, collections and deals','Free listings are free; any price is shown on the app’s own Microsoft listing']},
 {slug:'steam',title:'Steam',cat:'PC games',maker:'Valve',href:'https://store.steampowered.com/about/',cta:'Open Steam',icon:'store-media/steam/icon.svg',darkIcon:true,
  sourceUrl:'https://store.steampowered.com/about/',sourceLabel:'Steam — Valve’s official About Steam page',
  shots:[['store-media/steam/shot-og.jpg','Official Steam promo image (Valve, About Steam)'],['store-media/steam/shot-community.jpg','Official Steam About image — the Steam community (Valve)'],['store-media/steam/shot-about.jpg','Official Steam About illustration (Valve)']],
  desc:'Install the free Steam client from Valve’s official site to browse and play PC games. Some games are free and some are paid—the price shown on Steam applies.',
  about:'Steam is, in Valve’s words, “the ultimate destination for playing, discussing, and creating games.” Install the free Steam client to access games instantly — nearly 30,000 games from AAA to indie, with exclusive deals and automatic game updates — meet people and join groups, clans and in-game chat, and explore Steam Hardware such as Steam Deck and Valve Index.',
  features:['Free Steam client for PC (and Mac/Linux options on Valve’s site)','A huge game library: some games free, some paid — the price on Steam applies','Community groups, clans and chat','Steam Workshop, broadcasts and developer tools (Steamworks)']},
 {slug:'visual-studio-code',title:'Visual Studio Code',cat:'Code',maker:'Microsoft',href:'https://code.visualstudio.com/download',cta:'Get VS Code free',icon:'store-media/visual-studio-code/icon.png',
  sourceUrl:'https://code.visualstudio.com/download',sourceLabel:'Visual Studio Code — official download page',
  shots:[['store-media/visual-studio-code/shot-editor.jpg','Official Visual Studio Code product screenshot (code.visualstudio.com)'],['store-media/visual-studio-code/shot-og.jpg','Official Visual Studio Code promo image (code.visualstudio.com)']],
  desc:'Free code editor for Windows, Mac and Linux from the official download page—a PC companion to ⓩcode Studio in this workspace.',
  about:'Visual Studio Code is Microsoft’s free, open-source code editor for Linux, macOS and Windows. Its official download page describes it as “the open source AI code editor for agent-first development, with built-in multi-agent workflows and AI-powered coding” — a PC companion to ⓩcode Studio in this workspace.',
  features:['Free download for Windows, Mac and Linux from Microsoft’s official page','Code editor with the Extension Marketplace for add-ons','Built-in AI development and multi-agent workflows, per Microsoft’s current listing']},
];
const alternatives=[
 {slug:'alt-notes',title:'Free notes and lists',desc:'Notes, Tasks and Planner keep writing, to-dos and dates on this device. Free, with no account.',href:'../',icon:'icons/planner.svg',shots:[['workspace-home','ⓩTECHNOLOGIES OS — notes, tasks and planner tools inside the OS']],
  about:'Free alternatives in this workspace for everyday jobs, with no paid subscription needed here: Notes keeps a private scratchpad, Tasks keeps your to-dos, and Planner keeps dates and events — all saved on this device, with no account.',
  features:['Notes scratchpad and task list built into the OS home','Planner month calendar for dates and homework','Everything stays on this device']},
 {slug:'alt-budget',title:'Free money tracker',desc:'Budget tracks monthly money in and out with totals and CSV export. Free here; Budget is not a bank account.',href:'budget.html',icon:'icons/budget.svg',shots:[['budget','ⓩTECHNOLOGIES Budget — the free money tracker in this workspace']],
  about:'The free money tracker alternative built into this workspace: Budget tracks monthly money in and out with totals and CSV export, free here with no account. Budget is not a bank account.',
  features:['Monthly money in / out entries and totals','CSV export','Stored only on this device']},
 {slug:'alt-media',title:'Free photo and media space',desc:'Gallery and Media import photos, sketches, audio and video on this device, with free previews and downloads.',href:'gallery.html',icon:'icons/gallery.svg',shots:[['gallery','ⓩTECHNOLOGIES Gallery — free photo space inside the OS']],
  about:'The free photo and media space built into this workspace: Gallery imports photos and sketches, and Media plays audio and video you choose — with free previews and downloads, all on this device and nothing uploaded.',
  features:['Import photos, sketches, audio and video','Free previews and downloads','Kept only in this browser on this device']},
 {slug:'alt-code',title:'Free code editor',desc:'ⓩcode Studio codes publishable projects in the browser with web previews. Free to use and export.',href:'../../code/',icon:'icons/studio.svg',shots:[['code','ⓩcode Studio — the free code editor inside the OS']],
  about:'The free code editor built into this workspace: ⓩcode Studio codes publishable projects in the browser with web previews, file insertion and in-place edits. Free to use and export — no account or payment needed.',
  features:['Templates and web previews in the browser','Insert files, edit existing code, find & replace, undo','Export your project']},
 {slug:'alt-ai',title:'Free AI help',desc:'The ⓩTECHNOLOGIES AI Assistant summarizes, plans, explains and extracts text on this device. Core creation needs no permission.',href:'assistant.html',icon:'icons/assistant.svg',shots:[['ai-page','ⓩTECHNOLOGIES AI — free AI help on its own separate page']],
  about:'The free AI help built into this workspace: ⓩTECHNOLOGIES AI summarises, plans, explains, drafts and extracts details from text on this device, and chats back with maths, conversions and follow-ups on its own separate page. Core creation needs no permission and no account.',
  features:['Chat, maths, conversions, plans and drafts on your device','Text tools for text you paste or share','Nothing uploaded; memory you can see and clear']},
 {slug:'alt-publish',title:'Free publishing',desc:'Publish creates shareable bundles free from this device—no store fee, account or payment. Preview listings here in the Store.',href:'publish.html',icon:'icons/publish.svg',shots:[['publish','ⓩTECHNOLOGIES Publish — free publishing from this device']],
  about:'Free publishing from this device: Publish creates shareable bundles of apps, games, websites, OS builds and software made with ⓩcode, ⓩAI, or both — no store fee, account or payment, and nobody is paid out for publishing. Preview listings here in the Store; a public hosted listing needs owner backend and domain setup, which is not configured yet.',
  features:['Bundle creations made with ⓩcode, ⓩAI, or both','Download a shareable ZIP with a manifest','Listings preview here in the Store']},
];
function releaseHref(file,href){if(location.hostname!=='appassets.androidplatform.net'&&location.protocol!=='file:')return href;const real=file.includes('universal')&&!file.includes('/')?'ⓩTECHNOLOGIES-OS-0.8.zip':file;return 'https://samltf2026-svg.github.io/-zTECHNOLOGIES-/os/releases/0.8/'+real.split('/').map(encodeURIComponent).join('/')}
const APP_ZIP={browser:'ztech-browser-app.zip',gallery:'ztech-gallery-app.zip',files:'ztech-files-app.zip',planner:'ztech-planner-app.zip',budget:'ztech-budget-app.zip',media:'ztech-media-app.zip',assistant:'ztech-assistant-app.zip',settings:'ztech-settings-app.zip',email:'ztech-email-app.zip',publish:'ztech-publish-app.zip',builder:'ztech-builder-app.zip',games:'ztech-games-app.zip',code:'ztech-code-app.zip',creators:'ztech-creators-app.zip'};
const ALT_ZIP={'alt-budget':'budget','alt-media':'gallery','alt-code':'code','alt-ai':'assistant','alt-publish':'publish'};
function downloadLink(label,file,relPath,cls){const a=link(label,releaseHref(file,relPath),cls||'button');a.download=file.split('/').pop();return a}
function appDownloadLink(slug,label,cls){
 if(slug==='os-downloads')return downloadLink(label||'Download Universal ZIP','downloads/ztech-os-0.8-universal.zip','../../releases/0.8/downloads/ztech-os-0.8-universal.zip',cls);
 if(slug==='desktop')return downloadLink(label||'Download desktop ZIP','downloads/ztech-os-0.8-desktop.zip','../../releases/0.8/downloads/ztech-os-0.8-desktop.zip',cls);
 const f=APP_ZIP[slug];if(!f)return null;return downloadLink(label||'Download app','downloads/apps/'+f,'../../releases/0.8/downloads/apps/'+f,cls)}
function clientOS(){const ua=navigator.userAgent||'';if(/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return'ios';if(/Android/i.test(ua))return'android';if(/Windows/i.test(ua))return'windows';if(/Macintosh|Mac OS X/i.test(ua))return'mac';if(/Linux/i.test(ua))return'linux';return'other'}
function pcDownload(item){const os=clientOS();
 if(item.slug==='steam'){if(os==='windows')return{href:'https://cdn.fastly.steamstatic.com/client/installer/SteamSetup.exe',label:'Download Steam (Windows)'};if(os==='mac')return{href:'https://cdn.fastly.steamstatic.com/client/installer/steam.dmg',label:'Download Steam (Mac)'};return{href:item.href,label:item.cta}}
 if(item.slug==='visual-studio-code'){if(os==='windows')return{href:'https://code.visualstudio.com/sha/download?build=stable&os=win32-x64-user',label:'Download VS Code (Windows)'};if(os==='linux')return{href:'https://code.visualstudio.com/sha/download?build=stable&os=linux-x64',label:'Download VS Code (Linux)'};return{href:item.href,label:item.cta}}
 if(item.slug==='microsoft-store'){if(os==='windows')return{href:'ms-windows-store://pdp/?productid=9WZDNCRFJBMP',label:'Open in Microsoft Store app'};return{href:'https://apps.microsoft.com/detail/9WZDNCRFJBMP',label:'Get Microsoft Store'}}
 return{href:item.href,label:item.cta}}
function pcPrimaryLink(item,cls){const d=pcDownload(item);const a=externalLink(d.label,d.href);if(cls)a.className=cls;return a}
const zEncoder=new TextEncoder();function zCrcTable(){let tab=zCrcTable._t;if(tab)return tab;tab=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;tab[n]=c>>>0}zCrcTable._t=tab;return tab}
function zCrc32(bytes){let c=0xffffffff;const tab=zCrcTable();for(let i=0;i<bytes.length;i++)c=tab[(c^bytes[i])&255]^(c>>>8);return(c^0xffffffff)>>>0}
function userZipBlob(files){const now=new Date();const dosTime=(now.getHours()<<11)|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2);const dosDate=((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();const chunks=[],central=[];let offset=0;for(const file of files){const name=zEncoder.encode(file.name),data=zEncoder.encode(file.text||''),crc=zCrc32(data);const local=new DataView(new ArrayBuffer(30));local.setUint32(0,0x04034b50,true);local.setUint16(4,20,true);local.setUint16(6,0x0800,true);local.setUint16(8,0,true);local.setUint16(10,dosTime,true);local.setUint16(12,dosDate,true);local.setUint32(14,crc,true);local.setUint32(18,data.length,true);local.setUint32(22,data.length,true);local.setUint16(26,name.length,true);local.setUint16(28,0,true);chunks.push(new Uint8Array(local.buffer),name,data);const head=new DataView(new ArrayBuffer(46));head.setUint32(0,0x02014b50,true);head.setUint16(4,20,true);head.setUint16(6,20,true);head.setUint16(8,0x0800,true);head.setUint16(10,0,true);head.setUint16(12,dosTime,true);head.setUint16(14,dosDate,true);head.setUint32(16,crc,true);head.setUint32(20,data.length,true);head.setUint32(24,data.length,true);head.setUint16(28,name.length,true);head.setUint16(30,0,true);head.setUint32(42,offset,true);central.push(new Uint8Array(head.buffer),name);offset+=30+name.length+data.length}const centralStart=offset;let centralSize=0;for(const part of central){chunks.push(part);centralSize+=part.length}const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,centralSize,true);end.setUint32(16,centralStart,true);chunks.push(new Uint8Array(end.buffer));return new Blob(chunks,{type:'application/zip'})}
function slugifyStore(text){const s=String(text).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,60);return s||'app'}
function downloadUserApp(record){const files=[...record.files];if(!files.some(f=>/(^|\/)index\.html?$/i.test(f.name))&&files.find(f=>/\.html?$/i.test(f.name))){const htmlFile=files.find(f=>/\.html?$/i.test(f.name));if(htmlFile&&htmlFile.name!=='index.html')files.push({name:'index.html',text:htmlFile.text})}
 const blob=userZipBlob(files);const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='ztech-'+slugifyStore(record.title)+'-app.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='Download started for “'+record.title+'” — unzip it on this device and open index.html.'}
function mimeFor(name){const ext=name.split('.').pop().toLowerCase();return {html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',md:'text/markdown',csv:'text/csv',txt:'text/plain',z:'text/plain',py:'text/x-python',java:'text/x-java',c:'text/x-c',h:'text/x-c',cpp:'text/x-cpp',hpp:'text/x-cpp',go:'text/x-go',rs:'text/rust'}[ext]||'text/plain'}
function byteLength(text){return new TextEncoder().encode(text).length}
function loadPublished(){const records=load('published',[]);return Array.isArray(records)?records.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&Array.isArray(r.files)):[]}
function sourceLabel(record){return Array.isArray(record.sources)&&record.sources.length?record.sources.join(' + '):'Manual files'}
function previewRecord(record){const index=record.files.find(f=>/(^|\/)index\.html?$/i.test(f.name));if(!index){status.textContent='This listing has no index.html to preview. Open Publish to download its bundle.';return}const urls=new Map(),objects=[];for(const f of record.files){const blob=new Blob([f.text],{type:mimeFor(f.name)});const url=URL.createObjectURL(blob);urls.set(f.name,url);objects.push(url)}let html=index.text;const names=[...urls.keys()].sort((a,b)=>b.length-a.length);for(const name of names){const url=urls.get(name);for(const prefix of ['','./']){html=html.split('"'+prefix+name+'"').join('"'+url+'"').split("'"+prefix+name+"'").join("'"+url+"'")}}const pageUrl=URL.createObjectURL(new Blob([html],{type:'text/html'}));objects.push(pageUrl);const win=window.open(pageUrl,'_blank');if(!win){status.textContent='Preview was blocked. Allow pop-ups for this site, or open Publish to download the bundle.'}else status.textContent='Previewing "'+record.title+'" in a new tab.';setTimeout(()=>objects.forEach(u=>URL.revokeObjectURL(u)),5*60*1000)}
function openLink(title,href){const a=link('Open '+title,href,'action primary');return a}
function externalLink(label,href){const a=link(label,href,'action primary');a.target='_blank';a.rel='noopener noreferrer';return a}
function matches(query,text){return !query||text.toLowerCase().includes(query)}
function shotImg(src,alt,cls){const im=el('img',undefined,cls);im.src=src;im.alt=alt;return im}
function viewButton(item){const b=button('View listing',()=>openDetail(item));b.className='';return b}
function listingCard(tag,item,actions,meta){
 const card=el('article',undefined,'card store-card');
 const first=item.shots&&item.shots[0];
 if(first){const src=Array.isArray(first)?(first[0].startsWith('store-media/')?first[0]:ZSHOT(first[0])):first[0];const cap=Array.isArray(first)?first[1]:first[1];card.append(shotImg(src,cap,'store-shot'))}
 const head=el('div',undefined,'store-head');
 if(item.icon){const im=shotImg(item.icon,'');im.className='store-icon'+(item.darkIcon?' store-icon-dark':'');head.append(im)}
 head.append(el('span',tag,'tag'));card.append(head,el('h3',item.title),el('p',item.desc));
 if(meta)card.append(el('p',meta,'caption'));
 const row=el('div',undefined,'row');row.append(viewButton(item),...actions);card.append(row);return card;
}
function closeDetail(){$('store-detail').hidden=true;$('store-detail-body').replaceChildren()}
function openDetail(item){
 const body=$('store-detail-body');body.replaceChildren();
 const head=el('div',undefined,'store-detail-head');
 if(item.icon){const im=shotImg(item.icon,'Logo of '+item.title,'store-detail-icon'+(item.darkIcon?' store-icon-dark':''));head.append(im)}
 const titles=el('div');titles.append(el('h2',item.title));if(item.metaLine)titles.append(el('p',item.metaLine,'caption'));head.append(titles);body.append(head);
 if(item.about)body.append(el('p',item.about));
 if(item.features&&item.features.length){body.append(el('h3','What it does'));const ul=el('ul','', 'store-features');for(const f of item.features)ul.append(el('li',f));body.append(ul)}
 if(item.shots&&item.shots.length){
   body.append(el('h3',item.external?'Official screenshots & promo images':'Screenshots from the OS'));
   const gal=el('div',undefined,'store-gallery');
   for(const s of item.shots){const src=Array.isArray(s)?(s[0].startsWith('store-media/')?s[0]:ZSHOT(s[0])):s[0];const cap=Array.isArray(s)?s[1]:s[1];
     const fig=el('figure',undefined,'store-fig');fig.append(shotImg(src,cap),el('figcaption',cap));gal.append(fig)}
   body.append(gal);
   if(item.external)body.append(el('p','Images are the maker’s real logo and official listing images, shown small so you can see what it is. Source: '+(item.sourceLabel||item.maker||'')+'. The download button opens the maker’s official installer or store on your device — ⓩTECHNOLOGIES does not host external installers.','caption'));
 }
 const row=el('div',undefined,'row');
 if(item.primary)row.append(item.primary());
 if(item.downloads)item.downloads.forEach(([label,href,file],di)=>{if(di===0&&item._primaryIsDownload)return;const a=link(label,releaseHref(file,href),'button');a.download=file;row.append(a)});
 if(item.extraLinks)for(const [label,href] of item.extraLinks){const a=link(label,href,'button');row.append(a)}
 if(item.extraButtons)for(const b of item.extraButtons)row.append(b)
 if(row.children.length)body.append(row);
 if(item.sourceUrl){const p=el('p',undefined,'caption');const a=link('Official listing: '+(item.sourceLabel||item.sourceUrl),item.sourceUrl);a.target='_blank';a.rel='noopener noreferrer';p.append(a);body.append(p)}
 if(item.downloadNote)body.append(el('p',item.downloadNote,'caption'));
 if(item.note)body.append(el('p',item.note,'caption'));
 const panel=$('store-detail');panel.hidden=false;panel.scrollIntoView({behavior:'smooth',block:'start'});
 const c=$('store-detail-close');if(c)c.focus({preventScroll:true});
}
function zItemMeta(o){if(location.hostname==='appassets.androidplatform.net'&&o.href.includes('company/os'))o.href='https://samltf2026-svg.github.io/-zTECHNOLOGIES-/company/os/';o.metaLine=o.cat+' · ⓩTECHNOLOGIES OS · Free · Part of Workspace 0.8 on this site';if(o.downloads)o._primaryIsDownload=true;
 o.primary=()=>{if(o.downloads){const sep=o.downloads.map(d=>d[0]);const a=link(sep[0],releaseHref(o.downloads[0][2],o.downloads[0][1]),'action primary');a.download=o.downloads[0][2];return a}const d=appDownloadLink(o.slug,o.slug==='desktop'?'Download desktop ZIP':'Download app','action primary');if(d)return d;return openLink(o.title,o.href)};
 if(o.slug==='os-downloads'){o.downloadNote='Every button here really downloads onto this device: the Universal ZIP (web OS + APK/AAB + guide — unzip and pick your device’s file), the Android APK, or the AAB for Google Play. Phone stuck? Open this in Safari or Chrome \u2014 on iPhone use Share \u2192 Save to Files if a preview opens instead.'}else if(o.slug==='desktop'){o.downloadNote='Download saves the desktop-edition ZIP to this device — unzip it and open desktop/desktop.html to launch the desktop. Open here uses it inside this workspace instead.'}else{o.downloadNote='Download app saves this app to your device as a ZIP — unzip it and open index.html to launch the app. Or install the whole ⓩTECHNOLOGIES OS (see OS downloads) to get every app installed together.'}
 return o}
function pcItemMeta(o){o.external=true;o.metaLine=o.cat+' · By '+o.maker+' · Official download from the maker for your device';o.primary=()=>pcPrimaryLink(o,'action primary');return o}
function altItemMeta(o){o.metaLine='Free alternative · Built into ⓩTECHNOLOGIES OS';
 o.primary=()=>{if(o.slug==='alt-notes'){const a=downloadLink('Download web-app ZIP','downloads/ztech-os-0.8-web-app.zip','../../releases/0.8/downloads/ztech-os-0.8-web-app.zip','action primary');return a}const target=ALT_ZIP[o.slug];const d=target?appDownloadLink(target,'Download app','action primary'):null;if(d)return d;return openLink(o.title,o.href)};
 o.downloadNote='Download app saves the built-in app this alternative points to, as a ZIP for this device — unzip it and open index.html. Open here uses it inside the OS.';return o}
official.forEach(zItemMeta);pcStore.forEach(pcItemMeta);alternatives.forEach(altItemMeta);
function userDetail(record){
 const total=record.files.reduce((n,f)=>n+byteLength(f.text||''),0);
 return {title:record.title,icon:'icons/store.svg',
  metaLine:(record.category||'App')+' · Your published app · Free · Made with '+sourceLabel(record),
  about:(record.description||'No description given when this was published.')+' This listing was published from this device with ⓩTECHNOLOGIES Publish. It is stored only on this device — there is no public hosted listing yet, because that needs owner backend and domain setup which is not configured.',
  features:[record.files.length+' files · '+(total>1024*1024?(total/(1024*1024)).toFixed(1)+' MB':Math.max(1,Math.round(total/1024))+' KB'),`Published ${new Date(record.createdAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}`,...record.files.slice(0,8).map(f=>f.name)],
  shots:[],note:'No screenshot is stored for your own listings, so nothing is faked here — use Preview to try it exactly as published.',
  primary:()=>{if(record.files.some(f=>/(^|\/)index\.html?$/i.test(f.name))){const b=button('Preview',()=>previewRecord(record));b.className='action primary';return b}return link('Manage in Publish','publish.html','action primary')},
  extraButtons:[(()=>{const b=button('Download app ZIP',()=>downloadUserApp(record));b.className='button primary';return b})()],
  extraLinks:[['Manage in Publish','publish.html']]};
}
function render(){
 const query=$('store-search').value.trim().toLowerCase();
 const officialList=$('official-list');officialList.replaceChildren();let shownOfficial=0;
 for(const item of official){if(!matches(query,[item.title,item.cat,item.desc,item.about,(item.features||[]).join(' ')].join(' ')))continue;shownOfficial++;
  const actions=[item.primary()];
  if(item.downloads&&!item._primaryIsDownload){const a=link('Download Universal ZIP',releaseHref(item.downloads[0][2],item.downloads[0][1]),'button');a.download=item.downloads[0][2];actions.push(a)}
  actions.push(openLink(item.title,item.href));
  officialList.append(listingCard(item.cat+' · Official · Free',item,actions,item.metaLine))}
 if(!shownOfficial)officialList.append(el('p','No official listings match that search.'));
 const pcList=$('pc-list');pcList.replaceChildren();let shownPc=0;
 for(const item of pcStore){if(!matches(query,[item.title,item.cat,item.maker,item.desc,item.about,(item.features||[]).join(' ')].join(' ')))continue;shownPc++;
  pcList.append(listingCard(item.cat+' · PC · Official download',item,[pcPrimaryLink(item)],item.metaLine))}
 if(!shownPc)pcList.append(el('p','No PC listings match that search.'));
 const altList=$('alternatives-list');altList.replaceChildren();let shownAlt=0;
 for(const item of alternatives){if(!matches(query,[item.title,item.desc,item.about,(item.features||[]).join(' ')].join(' ')))continue;shownAlt++;
  altList.append(listingCard('Free alternative',item,[item.primary(),openLink(item.title,item.href)],item.metaLine))}
 if(!shownAlt)altList.append(el('p','No free alternatives match that search.'));
 const records=loadPublished(),userList=$('user-list');userList.replaceChildren();
 const visible=records.filter(r=>matches(query,[r.title,r.category,r.description||'',sourceLabel(r)].join(' ')));
 $('user-total').textContent=records.length?records.length+' published creation'+(records.length===1?'':'s')+' on this device. Free listings from Publish appear here.':'No user apps published on this device yet.';
 if(!records.length){userList.append(el('p','Publish an app, game, website, OS build or software with ⓩcode, ⓩAI, or both—it is free. Published creations then appear here as user listings.'))}
 else if(!visible.length){userList.append(el('p','No published apps match that search.'))}
 for(const record of visible){const total=record.files.reduce((n,f)=>n+byteLength(f.text||''),0);const actions=[];if(record.files.some(f=>/(^|\/)index\.html?$/i.test(f.name)))actions.push(button('Preview',()=>previewRecord(record)));actions.push(button('Download app ZIP',()=>downloadUserApp(record)),link('Manage in Publish','publish.html'));const desc=(record.description||'No description.')+' '+record.files.length+' files · '+(total>1024*1024?(total/(1024*1024)).toFixed(1)+' MB':Math.max(1,Math.round(total/1024))+' KB')+' · Published '+new Date(record.createdAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})+'. Made with '+sourceLabel(record)+'.';
  const item={title:record.title,desc,icon:'icons/store.svg',shots:[],metaLine:(record.category||'App')+' · Your published app · Free'};
  const card=listingCard((record.category||'App')+' · Your published app · Free',item,actions,item.metaLine);
  const viewBtn=card.querySelectorAll('button')[0];if(viewBtn)viewBtn.onclick=()=>openDetail(userDetail(record));
  userList.append(card)}
}
$('store-detail-close').addEventListener('click',closeDetail);
$('store-search').addEventListener('input',()=>{closeDetail();render()});render();
