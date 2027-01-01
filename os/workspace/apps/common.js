'use strict';
const $=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b}
function link(text,url,cls='button'){const a=el('a',text,cls);a.href=url;return a}
function load(key,fallback){try{return JSON.parse(localStorage.getItem('ztech-workspace:'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('ztech-workspace:'+key,JSON.stringify(value));return true}catch{return false}}
function workspaceSettings(){const s=load('settings',{});return s&&typeof s==='object'&&!Array.isArray(s)?s:{}}
function saveWorkspaceSettings(value){return save('settings',value)}
function preferredLight(){const s=workspaceSettings();if(s.themeMode==='light')return true;if(s.themeMode==='dark')return false;if(s.themeMode==='system')return matchMedia('(prefers-color-scheme: light)').matches;return load('light',false)===true}
let light=preferredLight();
function applyWorkspaceSettings(){const s=workspaceSettings(),root=document.documentElement;light=preferredLight();root.classList.toggle('light',light);root.classList.toggle('high-contrast',s.highContrast===true);root.classList.toggle('compact',s.compact===true);root.classList.toggle('reduce-motion',s.reduceMotion===true);root.classList.toggle('text-large',s.textSize==='large');root.classList.toggle('text-xlarge',s.textSize==='xlarge');const b=$('theme');if(b)b.textContent=light?'Dark mode':'Light mode'}
function theme(){applyWorkspaceSettings()}
$('theme').onclick=()=>{const s=workspaceSettings();s.themeMode=light?'dark':'light';saveWorkspaceSettings(s);save('light',!light);applyWorkspaceSettings()};
const scheme=matchMedia('(prefers-color-scheme: light)');if(scheme.addEventListener)scheme.addEventListener('change',applyWorkspaceSettings);
applyWorkspaceSettings();
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('../sw.js').catch(()=>{});
