'use strict';
const $=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b}
function link(text,url,cls='button'){const a=el('a',text,cls);a.href=url;return a}
function load(key,fallback){try{return JSON.parse(localStorage.getItem('ztech-workspace:'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('ztech-workspace:'+key,JSON.stringify(value));return true}catch{return false}}
let light=load('light',false)===true;
function theme(){document.documentElement.classList.toggle('light',light);$('theme').textContent=light?'Dark mode':'Light mode'}
$('theme').onclick=()=>{light=!light;theme();save('light',light)};theme();
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('../sw.js').catch(()=>{});
