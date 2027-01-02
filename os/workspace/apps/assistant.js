'use strict';
const input=$('ai-input'), output=$('ai-output'), status=$('ai-status'), taskSelect=$('ai-task'), lengthSelect=$('ai-length');
const stopwords=new Set('a an and are as at be by for from has have how i in is it its just like me my of on or our so than that the their them then there these they this to too very was we were what when where which who will with you your about into over under after before between through during each other more most only own same some such no nor not now'.split(' '));
function words(text){return (String(text).toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g)||[]).filter(w=>w.length>1&&!stopwords.has(w))}
function frequencies(text){const f=new Map();for(const w of words(text))f.set(w,(f.get(w)||0)+1);return f}
function sentences(text){const clean=String(text).replace(/\s+/g,' ').trim();if(!clean)return [];return (clean.match(/[^.!?]+[.!?]+|[^.!?\n]+$/g)||[]).map(s=>s.trim()).filter(s=>s.length>1)}
function scoreSentence(s,freq,index,total){let score=index===0?2:index===total-1?1:0;for(const w of new Set(words(s)))score+=Math.sqrt(freq.get(w)||0);return score}
function summarize(text){const list=sentences(text);if(!list.length)return 'Add some text first, then run ⓩTECHNOLOGIES AI again.';const limit=Math.min(list.length,Number(lengthSelect.value)||4);if(list.length<=limit)return list.join(' ');const freq=frequencies(text);const ranked=list.map((s,i)=>({s,i,score:scoreSentence(s,freq,i,list.length)})).sort((a,b)=>b.score-a.score).slice(0,limit).sort((a,b)=>a.i-b.i);return ranked.map(x=>x.s.endsWith('.')||x.s.endsWith('!')||x.s.endsWith('?')?x.s:x.s+'.').join(' ')}
function cleanLine(line){return line.replace(/^\s*(?:[-*•]\s*)?(?:\[[ xX]\]\s*)?(?:\d+[.)]\s*)?/,'').trim()}
function makePlan(text){const source=String(text).split(/\n/).flatMap(line=>{const cleaned=cleanLine(line);return cleaned?cleaned.split(/(?<=[.!?])\s+/):[]}).map(s=>s.trim()).filter(s=>s.length>=8&&s.length<=240);const actionWords=/\b(write|make|create|check|review|call|email|send|buy|prepare|practice|read|finish|start|plan|book|fix|clean|organize|study|test|download|upload|ask|show|build|design|record|play|take|bring|visit)\b/i;const timed=/\b\d{1,2}:\d{2}\b|\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d{4}-\d{2}-\d{2})\b/i;const chosen=[];const seen=new Set();for(const s of source){const key=s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();if(seen.has(key))continue;seen.add(key);chosen.push({s,priority:(timed.test(s)?2:0)+(actionWords.test(s)?1.5:0)})}chosen.sort((a,b)=>b.priority-a.priority);const picked=chosen.slice(0,10).map(x=>x.s);if(!picked.length)return 'Add a note or a few steps, then run “Make an action plan”.';return 'Suggested first step: '+picked[0]+'\n\n'+picked.map(s=>'- [ ] '+s).join('\n')}
function keyTerms(text){const freq=frequencies(text);const caps=new Map();for(const m of String(text).matchAll(/\b(?:[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+|[A-Z]{2,})\b/g)){const term=m[0].trim();if(!stopwords.has(term.toLowerCase()))caps.set(term,(caps.get(term)||0)+1)}const phrases=[...caps.entries()].sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,6).map(x=>x[0]);const common=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);return [...new Set([...phrases,...common])].slice(0,10)}
function explain(text){const list=sentences(text);if(!list.length)return 'Add some text first, then run ⓩTECHNOLOGIES AI again.';const freq=frequencies(text);const important=list.map((s,i)=>({s,i,score:scoreSentence(s,freq,i,list.length)})).sort((a,b)=>b.score-a.score)[0].s;const terms=keyTerms(text);return 'In one sentence: '+important+'\n\nKey words: '+(terms.length?terms.join(', '):'none found')+'\n\nSimple steps:\n'+list.slice(0,5).map(s=>'- '+s).join('\n')+'\n\nTip: read the key words first, then the simple steps.'}
function improve(text){const replacements=[[/\butilise\b/gi,'use'],[/\butilize\b/gi,'use'],[/\bin order to\b/gi,'to'],[/\bdue to the fact that\b/gi,'because'],[/\ba lot of\b/gi,'many'],[/\blots of\b/gi,'many'],[/\bjust wanted to\b/gi,'wanted to'],[/\bactually\b/gi,''],[/\breally\b/gi,''],[/\bvery\b/gi,'']];let out=String(text).replace(/\r\n?/g,'\n');for(const [pattern,replacement] of replacements)out=out.replace(pattern,replacement);return out.split('\n').map(line=>{let s=line.replace(/[ \t]+/g,' ').trim();if(!s||s.endsWith(':')||/^[-*•\d]/.test(s))return s;s=s.replace(/\s+([,.!?;:])/g,'$1');s=s.replace(/(^\w|[.!?]\s+\w)/g,c=>c.toUpperCase());if(/[a-z0-9]$/.test(s)&&s.length>25)s+='.';return s}).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
function uniqueMatches(text,pattern){return [...new Set((String(text).match(pattern)||[]).map(s=>s.trim()))].slice(0,30)}
function extract(text){const dates=[...uniqueMatches(text,/\b\d{4}-\d{2}-\d{2}\b/g),...uniqueMatches(text,/\b\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/g),...uniqueMatches(text,/\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?/gi),...uniqueMatches(text,/\b\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{4})?/gi)];const times=uniqueMatches(text,/\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?\b/gi);const money=uniqueMatches(text,/(?:[£$€]\s*\d[\d,]*(?:\.\d{2})?|\b\d[\d,]*(?:\.\d{2})?\s*(?:GBP|USD|EUR|pounds?|dollars?|euros?)\b)/gi);const emails=uniqueMatches(text,/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi);const links=uniqueMatches(text,/\bhttps?:\/\/[^\s)]+/gi);const todos=String(text).split('\n').map(cleanLine).filter(s=>/^[-*•\[\d]/.test(s.trim())||/\b(todo|task|remember|must|need to|have to)\b/i.test(s)).map(s=>s.slice(0,220)).slice(0,15);function section(name,rows){return name+':\n'+(rows.length?rows.map(x=>'- '+x).join('\n'):'- none found')}const result=[section('Dates',dates),section('Times',times),section('Money amounts',money),section('Email addresses',emails),section('Links',links),section('Possible to-dos',todos)].join('\n\n');return result}

function textLines(text){return String(text).split(/\r?\n/).map(cleanLine).flatMap(line=>line?line.split(/(?<=[.!?])\s+/):[]).map(s=>s.trim()).filter(s=>s.length>=4&&s.length<=260)}
function sortTexts(text){const lines=[...new Set(textLines(text))];if(!lines.length)return 'Add or paste texts/notifications first, then choose "Sort texts & notifications".';
const urgent=[],todos=[],rest=[];const urgentRe=/\b(urgent|asap|immediately|deadline|overdue|expires?|final notice|last chance)\b/i;const actionRe=/\b(write|make|create|check|review|call|email|send|buy|prepare|pay|book|fix|bring|visit|finish|start|confirm|reply)\b/i;
for(const line of lines){if(urgentRe.test(line)||(/\b(today|tomorrow)\b/i.test(line)&&actionRe.test(line)))urgent.push(line);else if(actionRe.test(line))todos.push(line);else rest.push(line)}
const dates=uniqueMatches(text,/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}:\d{2}\b|\b(?:today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi);
const money=uniqueMatches(text,/(?:[£$€]\s*\d[\d,]*(?:\.\d{2})?|\b\d[\d,]*(?:\.\d{2})?\s*(?:GBP|USD|EUR|pounds?|dollars?|euros?)\b)/gi);
const contacts=[...uniqueMatches(text,/https?:\/\/[^\s)]+/gi),...uniqueMatches(text,/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi)];
function group(name,rows){return name+':\n'+(rows.length?rows.map(x=>'- '+x).join('\n'):'- none found')}
return 'Sorted for you. Check anything important yourself before acting.\n\n'+group('Needs attention soon',urgent)+'\n\n'+group('To do',todos)+'\n\n'+group('Dates & times mentioned',dates)+'\n\n'+group('Money mentioned',money)+'\n\n'+group('Links & email addresses',contacts)+'\n\n'+group('Everything else, in order',rest)}
function draftMessage(text){const points=textLines(improve(text));if(!points.length)return 'Add a few points first, then choose "Draft a message".';
const done=s=>/[.!?]$/.test(s)?s:s+'.';const body=points.map(done).join(' ');const short=points.slice(0,2).map(done).join(' ');
return 'Draft (edit it in your own words before sending):\n\nHi,\n\n'+body+'\n\nPlease let me know what you think.\n\nThanks\n\nShort version:\nHi, '+short+' Please let me know what you think. Thanks'}
function checkSafety(text){const flags=[];const checks=[
[/\b(password|verification code|one[- ]time code|security code|otp)\b/i,'It asks for a password or a security/verification code. Never share those.'],
[/\b(pay now|urgent payment|transfer money|wire transfer|gift card|crypto|act now|limited time|last chance)\b/i,'It pushes you to pay or act urgently. Pressure to pay fast is a common scam sign.'],
[/\b(account (will be|is)?\s*(locked|suspended|closed|blocked)|final notice|legal action|arrest)\b/i,'It threatens your account with being locked, suspended or closed. Check through the real app or website, not links in the message.'],
[/\b(date of birth|national insurance|social security|passport number|card number|bank account|sort code)\b/i,'It asks for sensitive personal or bank details.'],
[/\b(bank|delivery|post office|hmrc|tax office|microsoft|apple|google|amazon)\b[^.\n]{0,60}\b(verify|confirm|pay|click|suspended|locked|blocked|refund|parcel)\b/i,'It mentions a well-known organisation with an account or payment action. Scammers often pretend to be these.'],
[/https?:\/\/|bit\.ly|tinyurl|\bwww\./i,'It includes a link. Do not tap it until you are sure who sent it and where it goes.']];
for(const [re,label] of checks)if(re.test(text))flags.push(label);
const links=uniqueMatches(text,/\bhttps?:\/\/[^\s)]+/gi);
const verdict=!flags.length?'No obvious red flags in this text. That does not guarantee it is safe — still check who sent it and be careful with any link.':flags.length<3?'Be careful — '+flags.length+' possible red flag'+(flags.length===1?'':'s')+' found. Treat it as suspicious until you check it another way.':'Looks risky — '+flags.length+' red flags found. Do not pay, tap links, or share codes or details from this message.';
return verdict+'\n\nRed flags:\n'+(flags.length?flags.map(f=>'- '+f).join('\n'):'- none found')+(links.length?'\n\nLinks in the text:\n'+links.map(x=>'- '+x).join('\n'):'')+'\n\nSafer next steps:\n- Do not share passwords, codes or bank details.\n- Open the organisation’s real app or website yourself instead of tapping links.\n- Contact the sender using a number or address you already trust.'}
function runAssistant(){const text=input.value.trim();if(!text){status.textContent='Add or paste some text first.';input.focus();return false}const task=taskSelect.value;output.value=task==='summarize'?summarize(text):task==='plan'?makePlan(text):task==='explain'?explain(text):task==='improve'?improve(text):task==='sort'?sortTexts(text):task==='draft'?draftMessage(text):task==='safety'?checkSafety(text):extract(text);status.textContent='Done on this device. Nothing was uploaded.';return true}
$('ai-form').onsubmit=e=>{e.preventDefault();runAssistant()};
document.querySelectorAll('[data-quick]').forEach(b=>b.addEventListener('click',()=>{taskSelect.value=b.dataset.quick;runAssistant()}));
$('copy-result').onclick=async()=>{if(!output.value.trim()){status.textContent='Run ⓩTECHNOLOGIES AI first, then copy the result.';return}try{await navigator.clipboard.writeText(output.value);status.textContent='Result copied.'}catch{output.focus();output.select();status.textContent='Result selected. Use your device’s Copy command.'}};
$('download-result').onclick=()=>{if(!output.value.trim()){status.textContent='Run ⓩTECHNOLOGIES AI first, then download the result.';return}const url=URL.createObjectURL(new Blob([output.value],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='ⓩTECHNOLOGIES-AI-result.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='Result ready to save.'};
$('save-tasks').onclick=()=>{if(!['plan','sort'].includes(taskSelect.value)||!output.value.trim()){status.textContent='Choose “Make an action plan” or “Sort texts & notifications”, run it, then save the checklist as tasks.';return}const lines=output.value.split('\n').map(cleanLine).filter(s=>s.length>=3&&!/^(Suggested first step:|Sorted for you|Needs attention soon:|To do:|Dates & times mentioned:|Money mentioned:|Links & email addresses:|Everything else, in order:)/.test(s)&&!/^Add a note/.test(s));let tasks=load('tasks',[]);if(!Array.isArray(tasks))tasks=[];const existing=new Set(tasks.filter(t=>t&&typeof t.text==='string').map(t=>t.text.toLowerCase()));let added=0;for(const line of lines){if(added>=20||tasks.length>=200)break;if(!existing.has(line.toLowerCase())){tasks.push({text:line.slice(0,160),done:false});existing.add(line.toLowerCase());added++}}status.textContent=save('tasks',tasks)?`Saved ${added} ${added===1?'task':'tasks'} to Task list.`:'This browser could not save the tasks.'};
function loadContext(){const c=load('aiContext',null);if(!c||typeof c!=='object'||typeof c.text!=='string'||!c.text.trim())return;input.value=c.text.slice(0,20000);if(['summarize','plan','explain','improve','extract','sort','draft','safety'].includes(c.intent))taskSelect.value=c.intent;const source=typeof c.source==='string'?c.source:'Another app';const title=typeof c.title==='string'&&c.title?c.title:'Shared text';$('context-label').textContent=`From ${source}: ${title}`;$('clear-context').hidden=false;status.textContent='Text shared from '+source+'. Choose a task and press Run ⓩTECHNOLOGIES AI.'}
$('clear-context').onclick=()=>{try{localStorage.removeItem('ztech-workspace:aiContext')}catch{}input.value='';output.value='';$('context-label').textContent='No shared text right now. Use “Send to ⓩAI” in Files, or the ⓩAI buttons in Planner, Budget, Media and Gallery.';$('clear-context').hidden=true;status.textContent='Shared text cleared from this page.'};
loadContext();
const deviceStatus=$('device-status');
function aiSettings(){const s=load('aiDeviceSettings',{});const o=s&&typeof s==='object'?s:{};return {microphone:o.microphone===true,camera:o.camera===true,location:o.location===true,clipboard:o.clipboard===true,notifications:o.notifications===true}}
function saveAiSettings(value){return save('aiDeviceSettings',value)}
function syncAiSettingsControls(){const s=aiSettings();document.querySelectorAll('[data-ai-setting]').forEach(input=>{input.checked=s[input.dataset.aiSetting]===true})}
function deviceAllowed(key,label){if(aiSettings()[key])return true;deviceStatus.textContent=label+' is off in AI settings. Turn it on in AI settings to use it — core ⓩTECHNOLOGIES AI help needs no permissions.';return false}
function withTimeout(promise,ms){return Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('timed out')),ms))])}
document.querySelectorAll('[data-ai-setting]').forEach(input=>input.addEventListener('change',()=>{const s=aiSettings();s[input.dataset.aiSetting]=input.checked;saveAiSettings(s);syncAiSettingsControls();deviceStatus.textContent='AI settings saved. Core ⓩTECHNOLOGIES AI help remains permission-free.';refreshPermissions()}));
syncAiSettingsControls();

function permCard(label,value){const c=el('div',undefined,'card');c.append(el('dt',label),el('dd',value));$('permission-list').append(c)}
async function permissionState(name){try{const p=await navigator.permissions.query({name});return p.state}catch{return 'unknown'}}
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
async function refreshPermissions(){const box=$('permission-list');if(!box)return;box.replaceChildren();const mic=SpeechRecognition?'Available in browser':'Not supported here';const camState=navigator.mediaDevices?.getUserMedia?await permissionState('camera'):'unsupported';const micState=SpeechRecognition?await permissionState('microphone'):'unsupported';const locState='geolocation'in navigator?await permissionState('geolocation'):'unsupported';const clipState='clipboard' in navigator?await permissionState('clipboard-read'):'unsupported';const notifyState='Notification'in window?Notification.permission:'unsupported';const aiS=aiSettings();permCard('Camera',camState+(aiS.camera?'':' · off in AI settings'));permCard('Microphone dictation',(SpeechRecognition?`${mic} · permission ${micState}`:mic)+(aiS.microphone?'':' · off in AI settings'));permCard('Location',locState+(aiS.location?'':' · off in AI settings'));permCard('Clipboard read',clipState+(aiS.clipboard?'':' · off in AI settings'));permCard('Notifications',notifyState+(aiS.notifications?'':' · off in AI settings'))}
function appendToInput(text){input.value=(input.value?input.value.replace(/\s+$/,'')+'\n':'')+text;input.focus()}
let recognition=null,listening=false;
function setListening(on){listening=on;$('device-mic').textContent=on?'Stop dictation':'Dictate with microphone'}
$('device-mic').onclick=()=>{if(!listening&&!deviceAllowed('microphone','Microphone'))return;if(listening&&recognition){try{recognition.stop()}catch{}setListening(false);deviceStatus.textContent='Microphone dictation stopped.';return}if(!SpeechRecognition){deviceStatus.textContent='Microphone dictation is not supported in this browser. Type or paste text instead.';return}recognition=new SpeechRecognition();recognition.lang=navigator.language||'en-GB';recognition.interimResults=false;recognition.continuous=true;recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text+=e.results[i][0].transcript+' ';text=text.trim();if(text){appendToInput(text);deviceStatus.textContent='Microphone: heard “'+text.slice(0,120)+'”.'}};recognition.onerror=e=>{setListening(false);deviceStatus.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?'Microphone permission was denied. Allow microphone access in your browser settings, then try again.':'Microphone dictation stopped ('+e.error+').'};recognition.onend=()=>setListening(false);try{recognition.start();setListening(true);deviceStatus.textContent='Microphone listening… tap Stop dictation when finished.'}catch{setListening(false);deviceStatus.textContent='Microphone could not start in this browser.'}};
let cameraStream=null,scanTimer=null,capturedBlob=null,capturedUrl=null,barcodeDetector=null;
function stopCamera(message){if(scanTimer)clearTimeout(scanTimer);scanTimer=null;if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null}const video=$('camera-video');if(video)video.srcObject=null;$('camera-wrap').hidden=true;if(message)deviceStatus.textContent=message;refreshPermissions()}
async function scanLoop(){if(!cameraStream||!barcodeDetector)return;const video=$('camera-video');try{const codes=await barcodeDetector.detect(video);if(codes&&codes.length){const value=codes[0].rawValue||'';if(value){appendToInput(value);stopCamera('Camera: scanned text added to the box below.');return}}}catch{}if(cameraStream)scanTimer=setTimeout(scanLoop,300)}
$('device-camera').onclick=async()=>{if(!deviceAllowed('camera','Camera'))return;if(!navigator.mediaDevices?.getUserMedia){deviceStatus.textContent='Camera is not supported in this browser.';return}try{deviceStatus.textContent='Camera: waiting for permission…';cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});const video=$('camera-video');video.srcObject=cameraStream;$('camera-wrap').hidden=false;$('captured-photo').hidden=true;$('download-photo').hidden=true;if(capturedUrl){URL.revokeObjectURL(capturedUrl);capturedUrl=null;capturedBlob=null}deviceStatus.textContent='Camera is on. Point it at a QR/bar code, or take a photo.';refreshPermissions();if('BarcodeDetector'in window){try{barcodeDetector=new BarcodeDetector({formats:['qr_code','code_128','code_39','ean_13','ean_8','upc_a','upc_e']})}catch{try{barcodeDetector=new BarcodeDetector()}catch{barcodeDetector=null}}if(barcodeDetector)scanLoop();else deviceStatus.textContent='Camera is on, but QR detection is not available here. You can take and download a photo.'}else deviceStatus.textContent='Camera is on, but QR detection is not available here. You can take and download a photo.'}catch(e){stopCamera(e.name==='NotAllowedError'?'Camera permission was denied. Allow camera access in your browser settings, then try again.':'Camera unavailable: '+e.message)}};
$('capture-photo').onclick=()=>{const video=$('camera-video');if(!cameraStream||!video.videoWidth){deviceStatus.textContent='Camera: no live frame to capture yet.';return}const scale=Math.min(1,1280/video.videoWidth);const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(!blob){deviceStatus.textContent='Camera: could not create a photo.';return}capturedBlob=blob;if(capturedUrl)URL.revokeObjectURL(capturedUrl);capturedUrl=URL.createObjectURL(blob);const img=$('captured-photo');img.src=capturedUrl;img.hidden=false;$('download-photo').hidden=false;deviceStatus.textContent='Photo captured. Download it, or stop the camera and import it into Gallery.'},'image/png')};
$('download-photo').onclick=()=>{if(!capturedUrl)return;const a=el('a');a.href=capturedUrl;a.download='ⓩTECHNOLOGIES-camera-photo.png';document.body.append(a);a.click();a.remove();deviceStatus.textContent='Photo download started.'};
$('stop-camera').onclick=()=>stopCamera('Camera stopped.');
$('device-location').onclick=()=>{if(!deviceAllowed('location','Location'))return;if(!('geolocation'in navigator)){deviceStatus.textContent='Location is not supported in this browser.';return}deviceStatus.textContent='Location: waiting for permission…';navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude,accuracy}=pos.coords;appendToInput(`[Location context: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (±${Math.round(accuracy||0)} m)]`);deviceStatus.textContent='Location added to the text box. Edit or delete it before running ⓩTECHNOLOGIES AI if you do not want coordinates in your text.';refreshPermissions()},err=>{deviceStatus.textContent=err.code===err.PERMISSION_DENIED?'Location permission was denied. Allow location in your browser settings, then try again.':'Location unavailable: '+err.message;refreshPermissions()},{enableHighAccuracy:true,timeout:10000,maximumAge:60000})};
$('device-paste').onclick=async()=>{if(!deviceAllowed('clipboard','Clipboard'))return;if(!navigator.clipboard?.readText){deviceStatus.textContent='Clipboard reading is not supported here. Use your keyboard’s Paste command in the text box.';return}try{const text=await withTimeout(navigator.clipboard.readText(),4000);if(text)appendToInput(text);deviceStatus.textContent=text?'Clipboard text added.':'Clipboard is empty.'}catch{deviceStatus.textContent='Clipboard permission was denied. Allow clipboard access, or paste with your keyboard.'}refreshPermissions()};
$('device-notify').onclick=async()=>{if(!deviceAllowed('notifications','Notifications'))return;if(!('Notification'in window)){deviceStatus.textContent='Notifications are not supported in this browser.';return}try{deviceStatus.textContent='Waiting for Notification permission…';const result=await withTimeout(Notification.requestPermission(),12000);refreshPermissions();if(result==='granted'){deviceStatus.textContent='Notifications allowed.';try{new Notification('ⓩTECHNOLOGIES AI',{body:'Device notifications are on for this browser.'})}catch{deviceStatus.textContent='Notifications allowed, but this browser could not show a test notification.'}}else deviceStatus.textContent='Notifications were '+result+'. ⓩTECHNOLOGIES AI will not send device notifications unless you allow them.'}catch{deviceStatus.textContent='Notification permission did not finish. Check the browser prompt or settings, then try again.'}};
addEventListener('pagehide',()=>{if(cameraStream)cameraStream.getTracks().forEach(t=>t.stop());if(recognition&&listening){try{recognition.stop()}catch{}}});
refreshPermissions();


/* ===== ⓩTECHNOLOGIES AI chat brain (appended) =====
   A proper conversational layer on top of the on-device tools above.
   It thinks in plain sight: it reads the message, checks memory, works
   out what you are asking for, and texts back. Everything stays on this
   device — no account, nothing uploaded, no cloud model. */
(function(){
  const logEl=$('ai-chat-log'), form=$('ai-chat-form'), chatInput=$('ai-chat-input'), thinkingEl=$('ai-thinking');
  if(!logEl||!form||!chatInput) return;
  const KB=[
    [/photosynthesis/i,'Photosynthesis is how green plants make their own food. They take in carbon dioxide from the air and water from the soil, use sunlight, and turn them into glucose (a sugar for energy) plus oxygen, which they release. Simple way to remember it: sunlight + water + carbon dioxide → sugar + oxygen.'],
    [/gravity/i,'Gravity is the force that pulls objects toward each other. Earth is so big that its gravity pulls you down to the ground, and it keeps the Moon going around Earth instead of flying off into space. The more mass something has, the stronger its pull.'],
    [/evaporation/i,'Evaporation is when liquid water gains enough energy to turn into water vapour (a gas) and escape into the air. That is why a puddle slowly disappears on a sunny day, and why wet clothes dry.'],
    [/water cycle/i,'The water cycle is water moving round and round: the Sun heats lakes and seas so water evaporates, the vapour cools and condenses into clouds, it falls back as rain or snow, and collects in rivers, lakes and the ground — ready to evaporate again.'],
    [/electricity|circuit/i,'Electricity is the movement of tiny charged particles (electrons) through a conductor like a metal wire. A circuit is a complete loop the electricity can flow around — a battery or power supply pushes the current, components like bulbs or motors use it, and switches can open or close the loop.'],
    [/internet/i,'The internet is a giant network of computers connected together. When you send a message or open a page, it is broken into small chunks called packets, sent across the network, and put back together in the right order at the other end — usually in a fraction of a second.'],
    [/volcano/i,'A volcano is an opening in Earth\u2019s crust where hot melted rock, called magma underground and lava once it reaches the surface, can erupt out. Pressure from gases inside the magma is what makes eruptions explosive.'],
    [/earthquake/i,'An earthquake happens when rocks deep underground suddenly crack and shift along a fault, usually because giant slabs of Earth\u2019s crust (tectonic plates) are slowly pushing against each other. The energy travels out as waves that shake the ground.'],
    [/black hole/i,'A black hole is a region where so much mass is squeezed into such a small space that its gravity is enormous — so strong that not even light, the fastest thing there is, can escape from inside its boundary. That is why black holes look black.'],
    [/solar system|planets/i,'Our solar system has eight planets going around the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Earth is third from the Sun and the only one known to have liquid-water oceans and life.'],
    [/fraction/i,'A fraction means part of a whole. The top number (numerator) says how many parts you have, and the bottom number (denominator) says how many equal parts the whole was cut into — so 3/4 means 3 parts out of 4 equal parts.'],
    [/democracy/i,'Democracy is a system of government where citizens choose their leaders by voting. People can stand for election, and everyone\u2019s vote counts, so the government is answerable to the people.'],
    [/climate|weather/i,'Weather is what the air is doing over hours or a few days — sunny, rainy, windy. Climate is the usual pattern of weather in a place over many years, like "hot dry summers and mild wet winters". Weather changes fast; climate is the long-term average.'],
    [/artificial intelligence|\bAI\b/i,'Artificial intelligence (AI) is software that learns patterns from examples instead of following only fixed instructions.ⓩTECHNOLOGIES AI here is a small on-device helper built into this OS: it can sort, draft, explain and plan from the text you give it, privately on your device. ⓩAI is the separate builder for making apps and websites.'],
    [/cpu|processor/i,'A CPU (central processing unit) is the main chip in a computer that carries out the instructions of programs — it does the adding, comparing and deciding billions of times a second. You can think of it as the brain of the computer, with memory and storage doing the remembering.'],
    [/volcano|lava/i,'see volcano'],
    [/mean|average/i,'The mean (average) is the add-them-all-up answer: add up all the numbers, then divide by how many numbers there were. Example: the mean of 2, 4 and 9 is (2+4+9) ÷ 3 = 15 ÷ 3 = 5.'],
    [/prime number/i,'A prime number is a whole number bigger than 1 whose only factors are 1 and itself — it cannot be divided evenly by anything else. The first primes are 2, 3, 5, 7, 11, 13, 17 and 19. Remember 1 is not prime.'],
    [/triangle/i,'A triangle is a flat shape with three straight sides and three corners (angles). The angles inside any triangle always add up to 180 degrees. An equilateral triangle has all sides and angles equal; a right-angled triangle has one 90-degree corner.'],
    [/bigger|bigger|oldest|biggest/i,'']
  ].filter(x=>x[1]);
  const JOKES=[
    'Why did the computer go to the doctor? Because it had a virus!',
    'I told my computer I needed a break, and now it will not stop sending me KitKat ads.',
    'Why do programmers prefer dark mode? Because light attracts bugs.',
    'What do you call a fake noodle? An impasta!',
    'Why did the scarecrow win an award? Because he was outstanding in his field.'
  ];
  function getMem(){const m=load('aiMemory',{});return m&&typeof m==='object'&&!Array.isArray(m)?m:{}}
  function setMem(m){save('aiMemory',m)}
  function getHistory(){const h=load('aiChat',[]);return Array.isArray(h)?h.filter(x=>x&&(x.role==='user'||x.role==='assistant')&&typeof x.text==='string'):[]}
  let history=getHistory(), lastUserText='', lastAssistantText='', lastWasResult=false;
  function render(){
    logEl.replaceChildren();
    for(const m of history){
      const d=el('div',undefined,'chat-msg '+(m.role==='user'?'user':'ai'));
      d.append(el('div',m.role==='user'?'You':'ⓩTECHNOLOGIES AI','who'),el('div',m.text));
      logEl.append(d);
    }
    logEl.scrollTop=logEl.scrollHeight;
  }
  function push(role,text){
    history.push({role,text:String(text).slice(0,4000),at:Date.now()});
    if(history.length>60) history=history.slice(-60);
    save('aiChat',history); render();
  }
  function fmtNum(n){if(!Number.isFinite(n))return null;const r=Math.round(n*10000)/10000;return Number.isInteger(r)?String(r):String(r)}
  function evalMath(expr){
    let s=String(expr).toLowerCase()
      .replace(/,/g,'').replace(/×|x(?=[\d.(])/g,'*').replace(/÷/g,'/')
      .replace(/\bdivided by\b/g,'/').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-')
      .replace(/\btimes\b/g,'*').replace(/\bspaces?\b/g,' ');
    const sq=s.match(/(-?\d+(?:\.\d+)?)\s*(?:squared|\^?\s*2\b|²)/);
    const root=s.match(/square root of\s*(-?\d+(?:\.\d+)?)/);
    if(root) return Math.sqrt(parseFloat(root[1]));
    const pct=s.match(/(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)/);
    if(pct) return parseFloat(pct[1])/100*parseFloat(pct[2]);
    if(sq && !/[-+*/^]/.test(s.replace(sq[0],''))) return Math.pow(parseFloat(sq[1]),2);
    s=s.replace(/\^|²/g,'**').replace(/%/g,'/100');
    if(!/^[\d\s.+\-*/()]+$/.test(s)||!/\d/.test(s)) return null;
    const tokens=s.match(/\d+(?:\.\d+)?|\*\*|[+\-*/()]/g); if(!tokens) return null;
    let pos=0;
    function peek(){return tokens[pos]}
    function parseExpr(){let v=parseTerm();while(peek()==='+'||peek()==='-'){const op=tokens[pos++];const r=parseTerm();v=op==='+'?v+r:v-r}return v}
    function parseTerm(){let v=parsePow();while(peek()==='*'||peek()==='/'){const op=tokens[pos++];const r=parsePow();if(op==='/'&&r===0)throw new Error('div0');v=op==='*'?v*r:v/r}return v}
    function parsePow(){let v=parseAtom();if(peek()==='**'){pos++;const r=parsePow();v=Math.pow(v,r)}return v}
    function parseAtom(){
      const t=tokens[pos++];
      if(t==='('){const v=parseExpr();if(tokens[pos++]!==')')throw new Error('bracket');return v}
      if(t==='-')return -parseAtom();
      if(t==='+')return parseAtom();
      const n=parseFloat(t); if(!Number.isFinite(n))throw new Error('num'); return n;
    }
    try{const v=parseExpr(); if(pos!==tokens.length) return null; return v;}catch{return null}
  }
  function topicOf(text){
    const stop=new Set('tell me about explain what is define please simply about the a an of for and help homework school subject topic learn understand'.split(' '));
    const wordsAll=String(text).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!stop.has(w));
    return wordsAll.slice(0,5).join(' ')||'that topic';
  }
  function shorten(text){
    const ss=sentences(text); if(ss.length>2) return ss.slice(0,2).join(' ');
    return text.length>220?text.slice(0,220).trim()+'…':text;
  }
  function toolReply(task,text){
    const r=task==='summarize'?summarize(text):task==='plan'?makePlan(text):task==='explain'?explain(text):task==='improve'?improve(text):task==='sort'?sortTexts(text):task==='draft'?draftMessage(text):task==='safety'?checkSafety(text):extract(text);
    if(output){output.value=r;}
    const short=r.length>1400?r.slice(0,1400).trim()+'\n…(the full result is in the Result box below)':r;
    return short;
  }
  function lev2(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let prev=[];for(let j=0;j<=n;j++)prev[j]=j;for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))}prev=cur}return prev[n]}
  function think(raw){
    const text=String(raw).trim();
    const lower=text.toLowerCase();
    const mem=getMem();
    const name=mem.name||'';
    const hi=name?('Hi '+name+'! '):'Hi! ';
    // memory: name / likes
    let m=text.match(/\bmy name is\s+([A-Za-z][A-Za-z'-]{1,30})/i)||text.match(/\bcall me\s+([A-Za-z][A-Za-z'-]{1,30})/i);
    if(m){mem.name=m[1];setMem(mem);return 'Nice to meet you, '+m[1]+'! I\u2019ll remember that on this device. Ask me maths, explanations, plans or drafts — or paste a text below and tell me to sort, summarise or check it.'}
    if(/\bwhat(?:['\u2019]s| is) my name/i.test(lower)) return name?('Your name is '+name+' — you told me earlier, and I remembered it on this device.'):'You have not told me your name yet. Say "my name is …" and I will remember it.';
    m=text.match(/\bmy favou?rite (?:colour|color|food|thing|book|game) is\s+([^.,\n]{2,40})/i)||text.match(/\bi (?:really )?like\s+([^.,\n]{2,40})/i)||text.match(/\bremember (?:that )?i (?:like|love)\s+([^.,\n]{2,40})/i);
    if(m){mem.like=m[1].trim();setMem(mem);return 'Got it — I\u2019ll remember that you like '+mem.like+'. I can use that when we brainstorm ideas or plan things.'}
    if(/\bwhat do i like/i.test(lower)) return mem.like?('You told me you like '+mem.like+'.'):'You have not told me what you like yet. Say "I like …" and I will remember.';
    // follow ups on the last exchange / result
    if(/^(yes|yeah|yep|sure|go on|please do|do it)\b/i.test(lower)||/\b(make it shorter|shorter please|more detail|explain more|in more detail|turn (?:that|it) into a plan|make tasks from (?:that|it))\b/i.test(lower)){
      const source=(output&&output.value.trim())||lastAssistantText||lastUserText;
      if(!source) return hi+'Of course — but I need something to work on first. Paste a text in the box below, or tell me a topic, and I\u2019ll go from there.';
      if(/shorter/.test(lower)) return shorten(source);
      if(/task/i.test(lower)){const lines=source.split('\n').map(cleanLine).filter(s=>s.length>=4).slice(0,8);let tasks=load('tasks',[]);if(!Array.isArray(tasks))tasks=[];const ex=new Set(tasks.map(t=>typeof t==='string'?t:t&&t.text).filter(Boolean).map(s=>String(s).toLowerCase()));let added=0;for(const line of lines){if(!ex.has(line.toLowerCase())){tasks.push({text:line.slice(0,160),done:false});added++}}save('tasks',tasks);return 'Done — I saved '+added+' task'+(added===1?'':'s')+' from that to your Task list.'}
      if(/plan/i.test(lower)){lastWasResult=true;return toolReply('plan',source)}
      lastWasResult=true;return toolReply('explain',source);
    }
    // greetings / thanks / bye / identity / help
    if(/^(hi|hii+|hello|hey|good (morning|afternoon|evening))\b/i.test(lower)) return hi+'Great to see you. I can actually chat now — ask me a question, some maths, or "explain photosynthesis". You can also paste a text below and say summarise it, make a plan, draft a message, check if it looks safe, or sort my texts. What shall we do first?';
    if(/\bthank/i.test(lower)&&!/\b(draft|write a message|message saying|email saying)\b/i.test(lower)) return 'You\u2019re welcome'+(name?', '+name:'')+'! Happy to help. Anything else — a question, a plan, or a draft?';
    if(/^(bye|goodbye|see you)\b/i.test(lower)) return 'Bye for now'+(name?', '+name:'')+'! Our chat is saved on this device, so we can pick up right where we left off.';
    if(/who are you|what are you|your name/i.test(lower)) return 'I\u2019m ⓩTECHNOLOGIES AI, the everyday companion in ⓩTECHNOLOGIES OS. (ⓩAI is different — that one is for building apps, games and websites.) I work on your device from the text you type here: chat, questions, maths, explanations, plans, drafts, sorting texts and safety checks. No account, nothing uploaded.';
    if(/^(help|what can you do|what (?:do|can) (?:u|you) do)\b/i.test(lower)||/\bhelp me\b/i.test(lower)&&lower.length40) return 'Try me like this: "What is 15% of 200?", "Explain gravity simply", "My name is Sam", "Add a task to buy milk", "Make a plan for this: …", "Draft a message saying …", or paste long text below and choose Summarize / Sort / Check safety. I\u2019ll text back here, and I remember our chat on this device.';
    if(/\bhow are you\b/i.test(lower)) return 'I\u2019m doing well, thanks for asking! Ready to think something through with you. What\u2019s on your mind?';
    // date & time
    if(/\bwhat (?:day|date|time)(?: is it)?\b|\bwhat(?:['\u2019]s| is) (?:the )?time\b|\btoday(?:['\u2019]s)? date\b/i.test(lower)){
      const now=new Date();
      return 'It is '+now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' — the time right now is '+now.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+'.';
    }
    // maths
    const mathText=text.replace(/^(what(?:['\u2019]s| is)|calculate|compute|solve|work out)\b/i,'').trim();
    if(/\d/.test(mathText)&&/(what is|calculate|compute|solve|work out|% of|plus|minus|times|divided|squared|square root|\d\s*[-+*/x×÷^]\s*\d)/i.test(lower)||/^\s*-?[\d\s.+\-*/()x×÷^%]+\s*\??\s*$/.test(text)&&/\d/.test(text)){
      const v=evalMath(mathText);
      if(v!==null&&v!==undefined){
        const shown=fmtNum(v);
        if(shown!==null) return 'Let me think… '+mathText.replace(/\?$/,'')+' = '+shown+'. (I worked that out on your device — double-check big sums like money.)';
      }
    }
    // add a task
    m=text.match(/\badd (?:a )?task(?: to|:)?\s+(.+)/i)||text.match(/\bremind me to\s+(.+)/i)||text.match(/\bi need to\s+(.+)/i);
    if(m&&/\btask|remind|need to\b/i.test(lower)){
      const taskText=m[1].trim().replace(/\.$/,'');
      let tasks=load('tasks',[]); if(!Array.isArray(tasks))tasks=[];
      if(tasks.some(t=>t&&typeof t.text==='string'&&t.text.toLowerCase()===taskText.toLowerCase())) return 'That\u2019s already on your task list: "'+taskText+'".';
      tasks.push({text:taskText.slice(0,160),done:false}); save('tasks',tasks);
      return 'Added to your task list: "'+taskText+'". You\u2019ll find it in Tasks.';
    }
    // do-a-tool triggers in chat
    const toolMap=[[/\b(summarise|summarize|sum up|shorten this)\b/i,'summarize'],[/\b(make (?:a |an )?(?:action )?plan|plan (?:for|this|out)|turn .* into (?:a )?plan)\b/i,'plan'],[/\b(explain|describe) (?:this|it|the text)\b/i,'explain'],[/\b(improve|rewrite|fix) (?:this|my|the) (?:writing|text|message|essay|draft)\b/i,'improve'],[/\b(extract|find all|pull out).{0,30}(dates|times|amounts|details)\b/i,'extract'],[/\b(sort|organise|organize).{0,30}(text|notification|message)s?\b/i,'sort'],[/\bcheck (?:if )?(?:it|this|the text)(?: looks| is)? safe\b|\bis (?:it|this) safe\b|\bsafety check\b/i,'safety']];
    for(const [re,task] of toolMap){
      if(re.test(text)){
        let body=text.replace(re,'').replace(/^[:：.\-\s]+/,'').trim();
        if(body.length8) body=(input&&input.value.trim())||lastUserText||'';
        body=body.replace(/^\?\s*/,'').trim();
        if(body.length>=8){lastWasResult=true;return toolReply(task,body)}
        return 'Paste the text in the box below (or write it after your instruction), then ask me again and I will run '+task+' on it.';
      }
    }
    m=text.match(/\b(?:draft|write)(?: a| an)? (?:message|text|email|note)?\s*(?:saying|that)?[:：]?\s+(.+)/i);
    if(m&&/\b(draft a message|write a message|message saying|email saying|draft an email)\b/i.test(lower)){lastWasResult=true;return toolReply('draft',m[1].trim())}
    if(/\bstore\b|\bpublish\b/i.test(lower)&&/\b(how|can i|where|what)\b/i.test(lower)) return 'In ⓩTECHNOLOGIES OS: the Store is where you find apps and games, Publish is where you share things you made with ⓩcode, ⓩAI or both, and ⓩcode is the editor for changing code and files. Everything lives in the OS from the one OS link — free, no account needed.';
    if(/\bemail\b/i.test(lower)&&/\b(real|send|receive|when|working)\b/i.test(lower)) return 'Honest answer: the Email app in the OS is still a preview — drafts stay in your browser and nothing is sent yet. Real ⓩTECHNOLOGIES email still needs the free domain approved and mail hosting connected first. I will not pretend a preview is real email.';
    if(/\bⓩcode\b/i.test(lower)&&/\b(what|how|edit|insert|open)\b/i.test(lower)) return 'ⓩcode is the code editor in the OS. You can add files, insert a file into your code at the cursor, use Find and Replace to edit existing code, open a saved project or an exported ZIP to carry on editing it, then Run preview or Export ZIP. Look for the Insert and Find/Replace bars in ⓩcode.';
    const em=text.match(/\b(?:explain|describe|define|teach me about|tell me about|what is|how does|how do)\b\s+(.+?)\??$/i);
    if(em||/\bexplain\b/i.test(lower)){
      const topic=(em?em[1]:text).trim();
      const mm=((/\d/.test(topic)?topic:text)+' ').match(/mean(?:\s+of)?\s+(.+?)(?:\?|\s*$)/i);
      if(mm){const nums=(mm[1].match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);if(nums.length>1){const sum=nums.reduce((a,b)=>a+b,0);return 'The mean of '+nums.join(', ')+': add them up to get '+fmtNum(sum)+', then divide by '+nums.length+' numbers. '+fmtNum(sum)+' ÷ '+nums.length+' = '+fmtNum(sum/nums.length)+'.'}}
      for(const pair of KB){if(pair[0].test(topic)||pair[0].test(text)) return pair[1]}
      {const toks=[...new Set(words(topic+' '+text))];let bestPair=null,bestScore=0;for(const pair of KB){const keys=words(String(pair[0]));let sc=0;for(const tk of toks){for(const k of keys){if(tk===k)sc+=2;else if(tk.length>=5&&k.length>=5&&lev2(tk,k)<=2)sc+=1.5;else if(tk.length>=4&&k.length>=4&&lev2(tk,k)<=1)sc+=1}}if(sc>bestScore){bestScore=sc;bestPair=pair}}if(bestPair&&bestScore>=1.5)return bestPair[1]}
      const terms=keyTerms(topic).join(', ');
      return 'Let\u2019s think about "'+topic+'" step by step.\n\n1) Start with a simple definition sentence: what is it, in your own words?\n2) Break it into parts — what it is, how it works, and why it matters.'+(terms?'\nKey words in your topic: '+terms+'.':'')+'\n3) Add one real example, then finish with a one-sentence summary.\n\nHonest note: I do not have a ready-made fact about "'+topic+'" stored on this device, so check your book or class notes for the exact wording. Want a plan? Say "make a plan for '+topic+'". Paste your notes below and I will summarise them.';
    }
    if(/\b(ideas?|brainstorm|suggest)\b/i.test(lower)){
      const topic=topicOf(text);
      return 'Here are starting ideas for "'+topic+'":\n\n- Start tiny: make a 10-minute version first, then improve it.\n- Give it a name and one clear goal — what should someone get from it?\n- Add one fun twist that makes it yours.\n- Think about who it is for and what they would try first.\n- Finish with a simple test: show it to someone and watch what they do.\n\nTell me which idea you like and I will turn it into a plan or a draft.';
    }
    m=text.match(/\b(?:write|make|tell me) a (?:short )?(story|poem)\b(?:\s+about\s+(.+?))?\??$/i);
    if(m){
      const topic=((m[3]||'a small adventure').trim().replace(/\.$/,''));
      if(m[2].toLowerCase()==='poem') return 'Here is a short poem about '+topic+':\n\nThe morning wakes to '+topic+',\nsoft light spills across the day;\na small idea, a hopeful start,\nthat finds its own bright way.\n\nWant more? Say "make it longer" — or ask for a story version.';
      return 'Here is a short story opening about '+topic+':\n\nIt began on an ordinary morning, when '+topic+' did not seem special at all — until one small thing went unexpectedly right. "Maybe today is the day things change," said the narrator. And with that, the adventure began.\n\nWant me to keep going? Say "explain more" or tell me what happens next.';
    }
    if(/\blonger|more detail|explain more\b/i.test(lower)){
      const source=(output&&output.value.trim())||lastAssistantText;
      if(source){lastWasResult=true;return toolReply('explain',source)}
    }
    if(/\bjoke|make me laugh|funny\b/i.test(lower)){
      let h=0; for(const c of lower) h=(h*31+c.charCodeAt(0))>>>0;
      return JOKES[h%JOKES.length]+' Want another? Ask me for another joke.';
    }
    if(/\b(homework|revise|revision|study|exam|learn)\b/i.test(lower)){
      return 'Let\u2019s make a quick study plan for "'+topicOf(text)+'":\n\n1) Read your notes once and underline the key words.\n2) Say the main idea out loud in your own words, twice.\n3) Turn 3 facts into questions and test yourself.\n4) Take a 5-minute break, then test yourself again.\n5) Finish with a one-sentence summary.\n\nPaste your notes in the box below and say "summarise this" if you want me to squeeze them down first.';
    }
    if(/\b(separate|whole|full) page\b/i.test(lower)) return 'ⓩTECHNOLOGIES AI now has its own separate whole page at ai/ in the OS (the full-page chat with memory, conversions and quizzes). This older companion tools page still works too, and chat/memory carry over on this device.';
    {const mmR=text.match(/remember\s+(?:that\s+)?(.+)/i);if(mmR&&mmR[1].trim().length>=4){const memR=getMem();if(!Array.isArray(memR.facts))memR.facts=[];const factR=mmR[1].trim().replace(/\.$/,'');if(!memR.facts.includes(factR))memR.facts.push(factR.slice(0,240));setMem(memR);return 'Got it \u2014 I\u2019ll remember that: "'+factR+'". Saved on this device only. Ask "what do you remember?" any time.';}}
    if(/what (?:do you|have you|did you) remember|what did i tell you/i.test(lower)){const memR=getMem();const ls=[];if(memR.name)ls.push('Name: '+memR.name);if(memR.like)ls.push('Likes: '+memR.like);if(Array.isArray(memR.facts))for(const f of memR.facts)ls.push('- '+f);return ls.length?('Here is what I remember on this device:\n'+ls.join('\n')):'I have not saved anything yet. Say "my name is \u2026" or "remember that \u2026".';}
    {const low2=lower;const cv=low2.match(/how many\s+(miles?|kilomet(?:er|re)s?|pounds?|kilograms?|feet|met(?:er|re)s?|inches|centimet(?:er|re)s?)\s+(?:is\s+)?(-?\d+(?:\.\d+)?)\s*(kilomet(?:er|re)s?|km|miles?|mi|kilograms?|kg|pounds?|lbs?|met(?:er|re)s?|feet|foot|ft|centimet(?:er|re)s?|cm|inch|inches)\b/)||low2.match(/(-?\d+(?:\.\d+)?)\s*(kilomet(?:er|re)s?|km|miles?|mi|kilograms?|kg|pounds?|lbs?|met(?:er|re)s?|feet|foot|ft|centimet(?:er|re)s?|cm|inch|inches)\b[^0-9]{0,40}?\b(miles?|kilomet(?:er|re)s?|km|pounds?|lbs?|kilograms?|kg|feet|foot|ft|met(?:er|re)s?|inches|inch|centimet(?:er|re)s?|cm)\b/);
    if(cv){const canon=u=>/mile/.test(u)?'miles':/kilomet|km/.test(u)?'kilometres':/pound|lb/.test(u)?'pounds':/kilogram|kg/.test(u)?'kilograms':/feet|foot|ft/.test(u)?'feet':/centimet|cm/.test(u)?'centimetres':/inch/.test(u)?'inches':/met/.test(u)?'metres':null;let v2,s2,t2;if(/how many/i.test(low2)&&!/^\s*-?\d/.test(low2)&&low2.indexOf('how many')<6){t2=canon(cv[1]);v2=parseFloat(cv[2]);s2=canon(cv[3]);}else{v2=parseFloat(cv[1]);s2=canon(cv[2]);t2=canon(cv[3]);}const base=[['kilometres','miles',0.621371],['kilograms','pounds',2.20462],['metres','feet',3.28084],['centimetres','inches',0.393701]];let f2=null;for(const b of base){if(b[0]===s2&&b[1]===t2)f2=b[2];if(b[0]===t2&&b[1]===s2)f2=1/b[2];}if(f2&&s2&&t2)return fmtNum(v2)+' '+s2+' = '+fmtNum(v2*f2)+' '+t2+'. (Converted on your device \u2014 double-check for exact work.)';}}
    const terms=keyTerms(text);
    const topic=topicOf(text);
    let h=0; for(const c of lower) h=(h*31+c.charCodeAt(0))>>>0;
    const ideas=[
      'Let\u2019s think about "'+topic+'" together.\n\n1) Break it down: do you need a fact, a plan, or words for a message?\n2) Key words here: '+(terms.length?terms.join(', '):'none spotted')+'.\n3) Pick one small next step and do that first.\n\nPaste the text you are working from in the box below and I can summarise, explain, plan or check the real thing. Or ask a narrower question like "explain '+topic+' simply".',
      'Good question — here is how I would tackle "'+topic+'":\n\n- Pin down the exact question in one sentence.\n- Gather the key facts or words: '+(terms.length?terms.join(', '):'start with the words you already used')+'.\n- Put the answer together in short steps, then read it back.\n\nI work on-device without the internet, so for exact facts please check your book or notes. Paste your text below and I will work on it directly.'
    ];
    return ideas[h%2];
  }
  function sendChat(){
    const text=chatInput.value.trim(); if(!text) return;
    chatInput.value='';
    push('user',text); lastUserText=text; lastWasResult=false;
    const steps=['Reading your message…','Checking what you told me before…','Working out the best reply…'];
    let stepIndex=0;
    thinkingEl.hidden=false;
    const showStep=()=>{thinkingEl.textContent='ⓩTECHNOLOGIES AI is thinking — '+steps[Math.min(stepIndex,steps.length-1)]};
    showStep();
    const timer=setInterval(()=>{stepIndex++;showStep()},160);
    setTimeout(()=>{
      clearInterval(timer); thinkingEl.hidden=true;
      let reply;
      try{reply=think(text)}catch(e){reply='Sorry, I hit a snag thinking about that. Try asking again a different way, or paste the text below and use one of the tools.'}
      lastAssistantText=reply;
      push('assistant',reply);
    },480);
  }
  form.addEventListener('submit',e=>{e.preventDefault();sendChat()});
  const clearBtn=$('clear-chat');
  if(clearBtn) clearBtn.onclick=()=>{history=[];save('aiChat',history);lastUserText='';lastAssistantText='';thinkingEl.textContent='';thinkingEl.hidden=true;render()};
  render();
  if(!history.length){
    history=[{role:'assistant',text:'Hi! I\u2019m ⓩTECHNOLOGIES AI. Type a message and I\u2019ll text back — ask a question, do some maths, or say "my name is …" and I\u2019ll remember it on this device. You can also paste text below and use the tools for summaries, plans, drafts and safety checks.',at:Date.now()}];
    save('aiChat',history); render();
  }
})();
