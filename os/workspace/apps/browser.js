'use strict';
const status=$('browser-status'), address=$('address'), engine=$('engine');
const engines={ddg:'https://duckduckgo.com/?q=',google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q='};
const engineSaved=load('browserEngine','ddg');engine.value=Object.hasOwn(engines,engineSaved)?engineSaved:'ddg';
engine.onchange=()=>{if(!save('browserEngine',engine.value))status.textContent='This browser won’t save the search-engine choice.'};
function classify(raw){const s=raw.trim();if(!s)throw new Error('Enter a website or search.');
  if(/[\u0000-\u001f\u007f]/u.test(s))throw new Error('The address contains invalid characters.');
  const explicit=/^https?:\/\//i.test(s), domain=/^(?:[^\s:/?#@\\]+\.)+[^\s:/?#@\\.]+(?::\d+)?(?:[/?#]|$)/u.test(s);
  if(!explicit&&!domain){if(/^[a-z][\w+.-]*:/i.test(s)||/^[/\\]{2}/u.test(s))throw new Error('Enter a website using http:// or https://.');return {query:s}}
  if(/[\s\\]/u.test(s))throw new Error('Enter a web address without spaces or backslashes.');
  const url=new URL(explicit?s:'https://'+s);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!url.hostname)throw new Error('Use an HTTP or HTTPS address without a username or password.');
  return {url};
}
function openSite(url){const a=el('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';document.body.append(a);a.click();a.remove()}
$('go').onsubmit=e=>{e.preventDefault();try{const result=classify(address.value);status.textContent=result.url?'Opening '+result.url.hostname+' in your browser.':'Opening search in your browser.';openSite(result.url?.href||engines[engine.value]+encodeURIComponent(result.query))}catch(e){status.textContent=e.message}};
let bookmarks=load('browserBookmarks',[]);if(!Array.isArray(bookmarks))bookmarks=[];bookmarks=bookmarks.flatMap(s=>{try{const item=classify(typeof s==='string'?s:'');return item.url?[item.url.href]:[]}catch{return []}}).slice(0,100);
function draw(){const grid=$('bookmarks');grid.replaceChildren();if(!bookmarks.length){grid.append(el('p','No bookmarks yet. Enter a website and choose Bookmark address.'));return}for(const href of bookmarks){const u=new URL(href),card=el('article',undefined,'card'),row=el('div',undefined,'row'),go=link('Open '+u.hostname,href),remove=button('Remove',()=>{const next=bookmarks.filter(s=>s!==href);if(!save('browserBookmarks',next)){status.textContent='Couldn’t update bookmarks on this device.';return}bookmarks=next;draw();address.focus();status.textContent='Bookmark removed.'});go.target='_blank';go.rel='noopener noreferrer';remove.setAttribute('aria-label','Remove bookmark for '+u.hostname);row.append(go,remove);card.append(el('h3',u.hostname),el('p',u.pathname.length>150?u.pathname.slice(0,150)+'…':u.pathname),row);grid.append(card)}}
$('save').onclick=()=>{try{const {url}=classify(address.value);if(!url)throw new Error('Enter a website address to bookmark it.');if(bookmarks.includes(url.href)){status.textContent='Already bookmarked.';return}if(bookmarks.length>=100)throw new Error('Remove a bookmark before adding more.');const next=[url.href,...bookmarks];if(!save('browserBookmarks',next))throw new Error('Couldn’t save the bookmark on this device.');bookmarks=next;draw();status.textContent='Bookmarked '+url.hostname+'.'}catch(e){status.textContent=e.message}};draw();
