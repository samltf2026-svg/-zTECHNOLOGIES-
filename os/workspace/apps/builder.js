const preview = document.querySelector("#app-preview");
const brandUrlInput = document.querySelector("#brand-url");
const codeInput = document.querySelector("#code-input");
const languageSelect = document.querySelector("#language-select");
const ideaInput = document.querySelector("#idea-input");
const projectType = document.querySelector("#project-type");
const referenceUrlInput = document.querySelector("#reference-url");
const linkReadStatus = document.querySelector("#link-read-status");
const referenceExcerpt = document.querySelector("#reference-excerpt");
const publishStatus = document.querySelector("#publish-status");

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function withBranding(html) {
  let destination;
  try {
    destination = new URL(brandUrlInput.value.trim());
  } catch {
    brandUrlInput.setCustomValidity("Enter the full public website URL, starting with https://.");
    brandUrlInput.reportValidity();
    brandUrlInput.focus();
    return null;
  }

  if (!["http:", "https:"].includes(destination.protocol)) {
    brandUrlInput.setCustomValidity("The ⓩTECHNOLOGIES link must use http or https.");
    brandUrlInput.reportValidity();
    brandUrlInput.focus();
    return null;
  }
  brandUrlInput.setCustomValidity("");

  const parsed = new DOMParser().parseFromString(html, "text/html");
  const style = parsed.createElement("style");
  style.textContent = `
    .zt-brand-link, .zt-powered-link {
      position: fixed; z-index: 2147483647; display: inline-flex; align-items: center;
      gap: 7px; border: 1px solid #ffffff36; border-radius: 3px;
      background: #101114ef; color: #fff; font: 10px/1.2 Arial, sans-serif;
      text-decoration: none; box-shadow: 0 2px 12px #0002;
    }
    .zt-brand-link { top: 12px; right: 12px; padding: 9px 11px; font-weight: 700; }
    .zt-powered-link { right: 12px; bottom: 12px; padding: 7px 9px; opacity: .8; font-size: 9px; }
    .zt-brand-link:hover, .zt-powered-link:hover { background: #303136; opacity: 1; }
  `;
  parsed.head.append(style);

  const cornerLink = parsed.createElement("a");
  cornerLink.className = "zt-brand-link";
  cornerLink.href = destination.href;
  cornerLink.setAttribute("aria-label", "Visit ⓩTECHNOLOGIES");
  cornerLink.textContent = "ⓩTECHNOLOGIES";
  parsed.body.append(cornerLink);

  const creditLink = parsed.createElement("a");
  creditLink.className = "zt-powered-link";
  creditLink.href = destination.href;
  creditLink.textContent = "Powered by ⓩTECHNOLOGIES";
  parsed.body.append(creditLink);

  return `<!doctype html>\n${parsed.documentElement.outerHTML}`;
}

function defaultHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first app</title>
  <style>
    * { box-sizing: border-box; }
    body { min-height: 100vh; margin: 0; display: grid; place-items: center; background: #f4f3ef; color: #25281f; font: 16px system-ui, sans-serif; }
    main { width: min(390px, calc(100% - 32px)); padding: 30px; border: 1px solid #e6e5df; border-radius: 14px; background: white; box-shadow: 0 16px 45px #25281f12; }
    h1 { margin: 13px 0 7px; font-size: 25px; letter-spacing: -1px; }
    p { color: #70746b; font-size: 13px; line-height: 1.6; }
    button { margin-top: 10px; padding: 11px 15px; border: 0; border-radius: 6px; background: #25281f; color: #fff; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <main>
    <h1>Your idea is taking shape</h1>
    <p>Edit this starter, run your preview, and export your HTML.</p>
    <button onclick="this.textContent = 'Nice, it works!'">Try the button</button>
  </main>
</body>
</html>`;
}

function starterForLanguage(language) {
  if (language === "css") {
    return `body {
  background: #f4f3ef;
  color: #25281f;
  font-family: system-ui, sans-serif;
}

.card {
  max-width: 420px;
  margin: 12vh auto;
  padding: 32px;
  border-radius: 14px;
  background: white;
}`;
  }
  if (language === "javascript") {
    return `const button = document.querySelector("#demo-button");
button.addEventListener("click", () => {
  button.textContent = "Nice, it works!";
});`;
  }
  if (language === "python") {
    return `# Python is available as a downloadable .py file.
def greet(name):
    return f"Hello, {name}!"

print(greet("world"))`;
  }
  return defaultHtml();
}

function codeAsHtml(code, language) {
  if (language === "html") return code;

  if (language === "css") {
    const safeCss = code.replace(/<\/style/gi, "<\\/style");
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CSS preview</title>
<style>
${safeCss}
main { max-width: 420px; margin: 12vh auto; padding: 32px; border-radius: 14px; background: white; }
</style></head>
<body><main class="card"><h1>Your CSS preview</h1><p>Edit the CSS to style this page.</p></main></body></html>`;
  }

  if (language === "javascript") {
    const safeScript = code.replace(/<\/script/gi, "<\\/script");
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JavaScript preview</title>
<style>body{min-height:100vh;margin:0;display:grid;place-items:center;background:#f4f3ef;color:#25281f;font:16px system-ui,sans-serif}main{padding:30px;border-radius:14px;background:white}button{padding:10px 14px;border:0;border-radius:5px;background:#25281f;color:white;cursor:pointer}</style>
</head><body><main><h1>JavaScript preview</h1><p>Change this sample in the editor.</p><button id="demo-button">Try the button</button></main><script>
${safeScript}
</script></body></html>`;
  }

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Python file</title></head><body><main><h1>Python runs outside this browser editor</h1><p>Download your .py file and run it with Python on your device.</p></main></body></html>`;
}

function zTitle(idea,type){
  let t=String(idea||'').trim();
  const called=t.match(/\b(?:called|named|titled)\s+["\u201c]?([^"\u201d.,\n]{2,44})/i);
  if(called){t=called[1].trim().replace(/\s+(?:app|website|game|for|that|which)\b.*$/i,'').trim()}
  else{
    t=t.replace(/^(please\s+)?(make|build|create|design|develop|code|write)\s+(me\s+)?(a|an|the)?\s*/i,'');
    t=t.replace(/^(a|an|the)\s+/i,'');
    t=t.replace(/\s+(app|application|website|web app|webpage|game|site|page|tool)\s*$/i,'');
    t=t.split(/[.!?\n]/)[0].trim();
    t=t.split(/\s+/).filter(Boolean).slice(0,6).join(' ');
  }
  if(!t) t=type==='website'?'My website':'My app';
  return t.charAt(0).toUpperCase()+t.slice(1);
}
function zKind(idea,type){
  const s=String(idea||'').toLowerCase();
  if(/\b(quiz|trivia|flashcards?|revision|exam|vocab|study|learn)\b/.test(s)) return 'quiz';
  if(/\b(habit|streak|routine|water tracker|mood tracker)\b/.test(s)) return 'habit';
  if(/\b(shop|store|sell|selling|market|cart|products?)\b/.test(s)) return 'shop';
  if(/\b(workout|fitness|exercise|gym|yoga|running)\b/.test(s)) return 'fitness';
  if(/\b(recipe|recipes|cook|cooking|meal|baking|food)\b/.test(s)) return 'recipe';
  if(/\b(budget|money|expense|expenses|finance|piggy|saving|savings|spending)\b/.test(s)) return 'budget';
  if(/\b(timer|stopwatch|pomodoro|countdown|clock)\b/.test(s)) return 'timer';
  if(/\b(todo|to-do|task list|planner|schedule|calendar|reminders?)\b/.test(s)) return 'todo';
  if(/\b(notes?|journal|diary|blog|writing)\b/.test(s)) return 'notes';
  if(/\b(portfolio|gallery|photos?|art|showcase|photography)\b/.test(s)) return 'gallery';
  if(/\b(chat|messaging|social|friends|messages)\b/.test(s)) return 'chat';
  if(/\b(game|arcade|racing|platformer|puzzle|snake|clicker|adventure)\b/.test(s)) return 'game';
  if(/\b(calculator|convert|converter|maths|math)\b/.test(s)) return 'calc';
  return type==='website'?'website':'app';
}
function zColour(idea){
  const s=String(idea||'').toLowerCase();
  const map={blue:'#2563eb',green:'#15803d',red:'#dc2626',purple:'#7c3aed',pink:'#db2777',orange:'#ea580c',teal:'#0f766e',gold:'#b45309'};
  for(const k of Object.keys(map)){if(new RegExp('\\b'+k+'\\b').test(s)) return {name:k,hex:map[k]}}
  if(/\b(dark|black)\b/.test(s)) return {name:'dark',hex:'#111827',dark:true};
  return {name:'blue',hex:'#2563eb'};
}
function zFeature(kind,title){
  const T=title;
  const F={
    habit:{label:'a habit tracker',points:['a habit checklist you can tick off','an Add habit box','a streak counter'],body:'\u003cul id="z-list">\u003cli>\u003clabel>\u003cinput type="checkbox"> Drink water\u003c/label>\u003c/li>\u003cli>\u003clabel>\u003cinput type="checkbox"> Read for 10 minutes\u003c/label>\u003c/li>\u003cli>\u003clabel>\u003cinput type="checkbox"> Move for 10 minutes\u003c/label>\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-new" placeholder="Add a habit"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Add habit\u003c/button>\u003c/p>\u003cp>Streak: \u003cstrong id="z-count">0\u003c/strong> days \u003cbutton onclick="zCount(\'z-count\')">I did it today\u003c/button>\u003c/p>'},
    todo:{label:'a task list',points:['a task list you can tick off','an Add task box'],body:'\u003cul id="z-list">\u003cli>\u003clabel>\u003cinput type="checkbox"> My first task\u003c/label>\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-new" placeholder="Add a task"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Add task\u003c/button>\u003c/p>'},
    quiz:{label:'a quiz',points:['3 multiple-choice questions','a live score'],body:'\u003cp>Score: \u003cstrong id="z-score">0\u003c/strong>\u003c/p>\u003cp>\u003cstrong>Q1. What is a good first step when learning about '+T+'?\u003c/strong>\u003cbr>\u003cbutton onclick="zAnswer(this,false)">Jump straight to the hardest bit\u003c/button> \u003cbutton onclick="zAnswer(this,true)">Start with the key ideas\u003c/button>\u003c/p>\u003cp>\u003cstrong>Q2. How can you check you understood?\u003c/strong>\u003cbr>\u003cbutton onclick="zAnswer(this,true)">Test yourself with questions\u003c/button> \u003cbutton onclick="zAnswer(this,false)">Never look at it again\u003c/button>\u003c/p>\u003cp>\u003cstrong>Q3. What helps you remember?\u003c/strong>\u003cbr>\u003cbutton onclick="zAnswer(this,false)">Only reading once\u003c/button> \u003cbutton onclick="zAnswer(this,true)">Practising a little each day\u003c/button>\u003c/p>'},
    shop:{label:'a shop',points:['product cards with prices','an Add to cart counter and total'],body:'\u003cp>Cart: \u003cstrong id="z-count">0\u003c/strong> items · Total \u00a3\u003cstrong id="z-total">0.00\u003c/strong>\u003c/p>\u003cdiv class="zcards">\u003cdiv class="zcard">\u003ch3>Starter pack\u003c/h3>\u003cp>\u00a39.99\u003c/p>\u003cbutton onclick="zBuy(9.99)">Add to cart\u003c/button>\u003c/div>\u003cdiv class="zcard">\u003ch3>Deluxe edition\u003c/h3>\u003cp>\u00a319.99\u003c/p>\u003cbutton onclick="zBuy(19.99)">Add to cart\u003c/button>\u003c/div>\u003cdiv class="zcard">\u003ch3>Gift set\u003c/h3>\u003cp>\u00a314.99\u003c/p>\u003cbutton onclick="zBuy(14.99)">Add to cart\u003c/button>\u003c/div>\u003c/div>'},
    game:{label:'a game',points:['a tap-the-target game','score and a moving target'],body:'\u003cp>Score: \u003cstrong id="z-score">0\u003c/strong> \u00b7 Tap the dot as many times as you can!\u003c/p>\u003cdiv id="z-arena" style="position:relative;height:220px;border:2px solid #999;border-radius:12px">\u003cbutton id="z-dot" onclick="zHit()" style="position:absolute;left:40%;top:40%;width:44px;height:44px;border-radius:50%">Tap\u003c/button>\u003c/div>'},
    fitness:{label:'a workout tracker',points:['a workout checklist','an Add workout box'],body:'\u003cul id="z-list">\u003cli>\u003clabel>\u003cinput type="checkbox"> Warm up \u2014 2 minutes\u003c/label>\u003c/li>\u003cli>\u003clabel>\u003cinput type="checkbox"> Main workout \u2014 10 minutes\u003c/label>\u003c/li>\u003cli>\u003clabel>\u003cinput type="checkbox"> Cool down stretch\u003c/label>\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-new" placeholder="Add a workout"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Add workout\u003c/button>\u003c/p>'},
    recipe:{label:'a recipe page',points:['ingredients list','numbered steps','a servings note'],body:'\u003ch2>Ingredients\u003c/h2>\u003cul id="z-list">\u003cli>Main ingredient\u003c/li>\u003cli>Flavourings and seasoning\u003c/li>\u003cli>Something fresh on top\u003c/li>\u003c/ul>\u003ch2>Method\u003c/h2>\u003col>\u003cli>Prepare everything first.\u003c/li>\u003cli>Cook the main part until done.\u003c/li>\u003cli>Season, serve and enjoy.\u003c/li>\u003c/ol>\u003cp>\u003cinput id="z-new" placeholder="Add an ingredient"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Add ingredient\u003c/button>\u003c/p>'},
    budget:{label:'a budget tracker',points:['add money in and out','a running total'],body:'\u003cp>\u003cinput id="z-label" placeholder="What was it for?"> \u00a3\u003cinput id="z-amt" type="number" min="0" step="0.01" placeholder="0.00" style="width:90px"> \u003cbutton onclick="zSpend()">Add\u003c/button>\u003c/p>\u003cul id="z-list">\u003c/ul>\u003cp>Total spent: \u00a3\u003cstrong id="z-total">0.00\u003c/strong>\u003c/p>'},
    timer:{label:'a timer',points:['a 25-minute focus timer','Start, Pause and Reset'],body:'\u003cp id="z-clock" style="font-size:44px;font-weight:800">25:00\u003c/p>\u003cp>\u003cbutton onclick="zTimerStart()">Start timer\u003c/button> \u003cbutton onclick="zTimerPause()">Pause\u003c/button> \u003cbutton onclick="zTimerReset()">Reset\u003c/button>\u003c/p>'},
    notes:{label:'a notes page',points:['a big writing box','a Save note button'],body:'\u003cp>\u003ctextarea id="z-note" rows="8" style="width:100%" placeholder="Start writing here\u2026">\u003c/textarea>\u003c/p>\u003cp>\u003cbutton onclick="zSaveNote()">Save note\u003c/button> \u003cspan id="z-saved" role="status">\u003c/span>\u003c/p>'},
    gallery:{label:'a gallery',points:['picture cards','a simple grid layout'],body:'\u003cdiv class="zcards">\u003cdiv class="zcard">\u003ch3>First picture\u003c/h3>\u003cp>Put a photo or drawing here.\u003c/p>\u003c/div>\u003cdiv class="zcard">\u003ch3>Second picture\u003c/h3>\u003cp>Put a photo or drawing here.\u003c/p>\u003c/div>\u003cdiv class="zcard">\u003ch3>Third picture\u003c/h3>\u003cp>Put a photo or drawing here.\u003c/p>\u003c/div>\u003c/div>'},
    chat:{label:'a chat page',points:['a message list','a message box that appends your messages'],body:'\u003cul id="z-list">\u003cli>Welcome to '+T+'!\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-new" placeholder="Type a message"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Send message\u003c/button>\u003c/p>'},
    calc:{label:'a calculator',points:['two number boxes','an operator choice and an equals button'],body:'\u003cp>\u003cinput id="z-a" type="number" placeholder="First number"> \u003cselect id="z-op">\u003coption value="+"\u003e+\u003c/option>\u003coption value="-"\u003e\u2013\u003c/option>\u003coption value="*"\u003e\u00d7\u003c/option>\u003coption value="/"\u003e\u00f7\u003c/option>\u003c/select> \u003cinput id="z-b" type="number" placeholder="Second number"> \u003cbutton onclick="zCalc()">= \u003cstrong id="z-res">?\u003c/strong>\u003c/button>\u003c/p>'},
    website:{label:'a website',points:['a hero section','feature cards','a contact form'],body:'\u003ch2>Welcome\u003c/h2>\u003cp>This is the home of '+T+'. Tell your story here, then show what you offer.\u003c/p>\u003cdiv class="zcards">\u003cdiv class="zcard">\u003ch3>What we do\u003c/h3>\u003cp>A short line about it.\u003c/p>\u003c/div>\u003cdiv class="zcard">\u003ch3>Why choose us\u003c/h3>\u003cp>Another short line.\u003c/p>\u003c/div>\u003cdiv class="zcard">\u003ch3>Get in touch\u003c/h3>\u003cp>Say hello below.\u003c/p>\u003c/div>\u003c/div>\u003cform onsubmit="zContact(event)">\u003cp>\u003cinput required placeholder="Your name"> \u003cinput required type="email" placeholder="Your email">\u003c/p>\u003cp>\u003cbutton type="submit">Send message\u003c/button> \u003cspan id="z-sent" role="status">\u003c/span>\u003c/p>\u003c/form>'}
  };
  return F[kind]||{label:'an app',points:['a clear home screen','an add-item list you can use','a big button'],body:'\u003cp>Start here, then ask \u24e9AI for changes like "add a timer" or "make it green".\u003c/p>\u003cul id="z-list">\u003cli>First thing to try\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-new" placeholder="Add something"> \u003cbutton onclick="zAdd(\'z-list\',\'z-new\')">Add item\u003c/button>\u003c/p>\u003cp>\u003cbutton onclick="zCount(\'z-count\')">Tap me \u2014 \u003cspan id="z-count">0\u003c/span>\u003c/button>\u003c/p>'};
}
const zScript = `
function zAdd(listId,inputId){var i=document.getElementById(inputId);if(!i||!i.value.trim())return;var li=document.createElement('li');li.textContent=i.value.trim();document.getElementById(listId).appendChild(li);i.value='';i.focus()}
function zCount(id){var el=document.getElementById(id);if(el)el.textContent=String(parseInt(el.textContent||'0',10)+1)}
function zAnswer(btn,correct){if(correct){var s=document.getElementById('z-score');if(s)s.textContent=String(parseInt(s.textContent||'0',10)+1);btn.textContent=btn.textContent+' \u2713'}else{btn.textContent=btn.textContent+' \u2717'}var all=btn.parentElement.querySelectorAll('button');for(var i=0;all.length>i;i++)all[i].disabled=true}
function zBuy(price){zCount('z-count');var t=document.getElementById('z-total');if(t)t.textContent=(parseFloat(t.textContent||'0')+price).toFixed(2)}
function zHit(){zCount('z-score');var d=document.getElementById('z-dot');if(d){d.style.left=(Math.random()*75)+'%';d.style.top=(Math.random()*65)+'%'}var b=document.getElementById('z-arena');if(b)b.style.background='#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0')}
function zSpend(){var amt=parseFloat(document.getElementById('z-amt').value);if(!amt||amt>0===false)return;var label=document.getElementById('z-label').value.trim()||'Item';var li=document.createElement('li');li.textContent=label+' \u2014 \u00a3'+amt.toFixed(2);document.getElementById('z-list').appendChild(li);var t=document.getElementById('z-total');if(t)t.textContent=(parseFloat(t.textContent||'0')+amt).toFixed(2);document.getElementById('z-amt').value='';document.getElementById('z-label').value=''}
function zCalc(){var a=parseFloat(document.getElementById('z-a').value),b=parseFloat(document.getElementById('z-b').value),op=document.getElementById('z-op').value;var r=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:(b!==0?a/b:NaN);document.getElementById('z-res').textContent=isFinite(r)?String(Math.round(r*10000)/10000):'?' }
function zSaveNote(){var v=document.getElementById('z-note').value;try{localStorage.setItem('z-note',v)}catch(e){}document.getElementById('z-saved').textContent='Saved.'}
function zContact(e){e.preventDefault();var s=e.target.querySelector('span');if(s)s.textContent='Thanks \u2014 noted (demo starter).'}
var zT={remain:1500,timer:null,which:1};
function zRenderT(){var el=document.getElementById(zT.which===2?'z-clock2':'z-clock');if(!el)return;var m=Math.floor(zT.remain/60),s=zT.remain%60;el.textContent=(m>9?m:'0'+m)+':'+(s>9?s:'0'+s)}
function zTimerGo(){if(zT.timer)return;zT.timer=setInterval(function(){if(zT.remain>0){zT.remain--;zRenderT()}else{zTimerStop()}},1000)}
function zTimerStop(){if(zT.timer){clearInterval(zT.timer);zT.timer=null}}
function zTimerStart(){zT.which=1;zTimerGo()}
function zTimerStart2(){zT.which=2;zTimerGo()}
function zTimerPause(){zT.which=1;zTimerStop()}
function zTimerPause2(){zT.which=2;zTimerStop()}
function zTimerReset(){zT.which=1;zTimerStop();zT.remain=1500;zRenderT()}
function zTimerReset2(){zT.which=2;zTimerStop();zT.remain=1500;zRenderT()}
`;
function zExtrasHtml(extras){
  if(!Array.isArray(extras)) return '';
  let out='';
  for(const e of extras){
    const key=String(e||'').toLowerCase();
    if(key.includes('timer')) out+='\u003ch2>Timer\u003c/h2>\u003cp id="z-clock2" style="font-size:32px;font-weight:800">25:00\u003c/p>\u003cp>\u003cbutton onclick="zTimerStart2()">Start timer\u003c/button> \u003cbutton onclick="zTimerPause2()">Pause\u003c/button> \u003cbutton onclick="zTimerReset2()">Reset\u003c/button>\u003c/p>';
    else if(key.includes('contact')) out+='\u003ch2>Contact\u003c/h2>\u003cform onsubmit="zContact(event)">\u003cp>\u003cinput required placeholder="Your name"> \u003cinput required type="email" placeholder="Your email">\u003c/p>\u003cp>\u003cbutton type="submit">Send message\u003c/button> \u003cspan id="z-sent2" role="status">\u003c/span>\u003c/p>\u003c/form>';
    else if(key.includes('checklist')||key.includes('task')||key.includes('list')) out+='\u003ch2>Checklist\u003c/h2>\u003cul id="z-xlist">\u003cli>\u003clabel>\u003cinput type="checkbox"> First item\u003c/label>\u003c/li>\u003c/ul>\u003cp>\u003cinput id="z-xnew" placeholder="Add an item"> \u003cbutton onclick="zAdd(\'z-xlist\',\'z-xnew\')">Add item\u003c/button>\u003c/p>';
    else if(key.includes('gallery')||key.includes('photo')||key.includes('image')) out+='\u003ch2>Gallery\u003c/h2>\u003cdiv class="zcards">\u003cdiv class="zcard">\u003ch3>Picture one\u003c/h3>\u003c/div>\u003cdiv class="zcard">\u003ch3>Picture two\u003c/h3>\u003c/div>\u003c/div>';
    else if(key.includes('button')) out+='\u003cp>\u003cbutton onclick="zCount(\'z-xcount\')">Big button \u2014 \u003cspan id="z-xcount">0\u003c/span>\u003c/button>\u003c/p>';
    else if(key.trim()) out+='\u003ch2>'+escapeHtml(key.charAt(0).toUpperCase()+key.slice(1))+'\u003c/h2>\u003cp>New section: '+escapeHtml(key)+'.\u003c/p>';
  }
  return out;
}
function createIdeaProject(idea,type,reference,opts){
  opts=opts||{};
  const clean=String(idea||'').trim();
  const kind=opts.kind||zKind(clean,type);
  const colour=opts.colour||zColour(clean);
  const accent=/^#[0-9a-f]{6}$/i.test(colour.hex||'')?colour.hex:'#2563eb';
  const dark=opts.dark===true||colour.dark===true;
  const rawTitle=opts.title||zTitle(clean,type);
  const title=escapeHtml(rawTitle);
  const feature=zFeature(kind,rawTitle);
  const isWebsite=type==='website'||kind==='website';
  const bg=dark?'#111827':'#f4f3ef';
  const fg=dark?'#f9fafb':'#25281f';
  const card=dark?'#1f2937':'#ffffff';
  const muted=dark?'#cbd5e1':'#70746b';
  const line=dark?'#374151':'#e6e5df';
  const mainStyles=isWebsite?'width:min(760px,calc(100% - 32px));padding:clamp(24px,6vw,56px)':'width:min(430px,calc(100% - 32px));padding:28px';
  const context=reference?'\u003csection class="reference">\u003cdiv class="eyebrow">REFERENCE NOTES\u003c/div>\u003cp>'+escapeHtml(String(reference).slice(0,600))+'\u003c/p>\u003c/section>':'';
  const extras=zExtrasHtml(opts.extras);
  return `\u003c!doctype html>
\u003chtml lang="en">
\u003chead>
\u003cmeta charset="utf-8">
\u003cmeta name="viewport" content="width=device-width, initial-scale=1">
\u003ctitle>${title}\u003c/title>
\u003cstyle>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:${bg};color:${fg};font:16px system-ui,sans-serif}main{${mainStyles};border:1px solid ${line};border-radius:14px;background:${card};box-shadow:0 16px 45px rgba(0,0,0,.18)}.eyebrow{color:${accent};font-size:10px;font-weight:700;letter-spacing:.13em;text-transform:uppercase}h1{margin:12px 0 8px;font-size:clamp(25px,5vw,42px);line-height:1.12;letter-spacing:-1.5px}h2{margin:20px 0 6px;font-size:20px}p,li{color:${muted};font-size:14px;line-height:1.65}button{margin:4px 4px 4px 0;padding:10px 15px;border:0;border-radius:6px;background:${accent};color:#fff;font-weight:700;cursor:pointer}input,select,textarea{font:inherit;padding:9px;border:1px solid ${line};border-radius:6px;background:${card};color:${fg}}.zcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.7rem}.zcard{border:1px solid ${line};border-radius:10px;padding:14px}.reference{margin-top:20px;padding-top:16px;border-top:1px solid ${line}}.credit{margin-top:25px;color:${muted};font-size:10px}
\u003c/style>
\u003c/head>
\u003cbody>
\u003cmain>
\u003cdiv class="eyebrow">${isWebsite?'Website starter':'App starter'} \u00b7 ${escapeHtml(feature.label)}\u003c/div>
\u003ch1>${title}\u003c/h1>
\u003cp>\u003cstrong>${escapeHtml(clean)}\u003c/strong>\u003c/p>
\u003cp>Made by \u24e9AI from your description. Press the buttons \u2014 this starter works. Ask \u24e9AI in chat for changes, or open it in \u24e9code to edit the code yourself.\u003c/p>
${feature.body}
${extras}
${context}
\u003cdiv class="credit">Made with \u24e9TECHNOLOGIES\u003c/div>
\u003c/main>
\u003cscript>
${zScript}
\u003c/script>
\u003c/body>
\u003c/html>`;
}

function downloadFile(filename, contents, type) {
  const file = new Blob([contents], { type });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showPublishedStatus(message) {
  if (publishStatus) publishStatus.textContent = message;
}

function renderCode() {
  if (!preview || !codeInput || !languageSelect) return null;
  const language = languageSelect.value;
  if (language === "python") {
    preview.srcdoc = withBranding(codeAsHtml("", language)) ?? preview.srcdoc;
    return null;
  }
  const html = withBranding(codeAsHtml(codeInput.value, language));
  if (html !== null) preview.srcdoc = html;
  return html;
}

if (preview && codeInput && languageSelect) {
  const buffers = {
    html: starterForLanguage("html"),
    css: starterForLanguage("css"),
    javascript: starterForLanguage("javascript"),
    python: starterForLanguage("python")
  };
  const label = document.querySelector("#code-label");
  const runButton = document.querySelector("#run-button");
  const exportButton = document.querySelector("#export-button");

  function activateLanguage() {
    const language = languageSelect.value;
    codeInput.value = buffers[language];
    codeInput.setAttribute("aria-label", `${language} code editor`);
    label.textContent = `Edit your ${language === "javascript" ? "JavaScript" : language.toUpperCase()} code`;
    runButton.disabled = language === "python";
    runButton.textContent = language === "python" ? "Python needs a local runtime" : "Run preview ▶";
    exportButton.textContent = language === "python" ? "↓ Download .py" : "↓ Export HTML";
    if (language === "python") {
      preview.srcdoc = withBranding(codeAsHtml("", language)) ?? preview.srcdoc;
    } else {
      renderCode();
    }
    showPublishedStatus("");
  }

  codeInput.addEventListener("input", () => {
    buffers[languageSelect.value] = codeInput.value;
  });
  languageSelect.addEventListener("change", activateLanguage);
  runButton.addEventListener("click", () => renderCode());

  exportButton.addEventListener("click", () => {
    const language = languageSelect.value;
    if (language === "python") {
      downloadFile("zt-project.py", codeInput.value, "text/x-python;charset=utf-8");
      showPublishedStatus("Downloaded the Python source. Run it with Python on your device.");
      return;
    }
    const html = renderCode();
    if (html !== null) downloadFile("zt-project.html", html, "text/html;charset=utf-8");
  });

  document.querySelector("#publish-button").addEventListener("click", () => {
    const language = languageSelect.value;
    if (language === "python") {
      downloadFile("zt-project.py", codeInput.value, "text/x-python;charset=utf-8");
      showPublishedStatus("Downloaded your .py source. To publish a browser game, build a web version first.");
      return;
    }
    const html = renderCode();
    if (html !== null) {
      downloadFile("zt-project.html", html, "text/html;charset=utf-8");
      showPublishedStatus("Your ready-to-host HTML was downloaded. Upload it to a static host to get a public link; this free site cannot upload on your behalf.");
    }
  });

  renderCode();
}

async function readLimitedResponse(response, maxBytes) {
  if (!response.body) return (await response.text()).slice(0, maxBytes);
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  let readerCancelled = false;
  while (total < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = value.subarray(0, maxBytes - total);
    chunks.push(chunk);
    total += chunk.byteLength;
    if (chunk.byteLength < value.byteLength) {
      await reader.cancel();
      readerCancelled = true;
      break;
    }
  }
  if (total >= maxBytes && !readerCancelled) await reader.cancel();
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function isPublicWebUrl(url) {
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!["https:", "http:"].includes(url.protocol)) return false;
  const reservedSuffixes = [".local", ".localhost", ".internal", ".test", ".invalid", ".example", ".onion"];
  if (!hostname.includes(".") || reservedSuffixes.some((suffix) => hostname.endsWith(suffix))) return false;
  if (hostname.includes(":") || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) return false;
  return !url.username && !url.password;
}

if (referenceUrlInput && linkReadStatus && referenceExcerpt) {
  let referenceText = "";
  const readLinkButton = document.querySelector("#read-link-button");

  readLinkButton.addEventListener("click", async () => {
    let url;
    try {
      url = new URL(referenceUrlInput.value.trim());
    } catch {
      referenceUrlInput.setCustomValidity("Enter a full public web address, such as https://example.com.");
      referenceUrlInput.reportValidity();
      return;
    }
    if (!isPublicWebUrl(url)) {
      referenceUrlInput.setCustomValidity("Use a public http or https website address.");
      referenceUrlInput.reportValidity();
      return;
    }

    referenceUrlInput.setCustomValidity("");
    readLinkButton.disabled = true;
    linkReadStatus.textContent = "Reading this page in your browser…";
    referenceExcerpt.hidden = true;
    referenceText = "";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url.href, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        redirect: "follow",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`The page returned HTTP ${response.status}.`);
      const contentLength = Number(response.headers.get("content-length"));
      if (Number.isFinite(contentLength) && contentLength > 524288) {
        throw new Error("The page is larger than this browser demo can read.");
      }

      const source = await readLimitedResponse(response, 524288);
      const page = new DOMParser().parseFromString(source, "text/html");
      const pageTitle = page.title.trim();
      page.querySelectorAll("script,style,noscript,svg,iframe,canvas,nav,footer,header,form").forEach((node) => node.remove());
      const pageText = page.body.textContent.replace(/\s+/g, " ").trim().slice(0, 3000);
      if (!pageText) throw new Error("No readable page text was found.");

      referenceText = [pageTitle, pageText].filter(Boolean).join(" — ");
      referenceExcerpt.textContent = referenceText;
      referenceExcerpt.hidden = false;
      linkReadStatus.textContent = `Read a text excerpt from ${url.hostname}. It stays in this browser.`;
    } catch (error) {
      const message = error.name === "AbortError"
        ? "Reading timed out. Try a smaller, publicly accessible page."
        : error instanceof TypeError
          ? "This site blocks browser reading (CORS). Paste the relevant text into your description instead."
          : error.message;
      linkReadStatus.textContent = message;
    } finally {
      window.clearTimeout(timeout);
      readLinkButton.disabled = false;
    }
  });

  referenceUrlInput.addEventListener("input", () => {
    referenceUrlInput.setCustomValidity("");
    referenceText = "";
    referenceExcerpt.hidden = true;
    linkReadStatus.textContent = "Only pages that allow browser access can be read. Page text stays in this browser.";
  });

  const query = new URLSearchParams(window.location.search);
  if (query.get("type") === "app" || query.get("type") === "website") projectType.value = query.get("type");
  const startingIdea = query.get("idea");
  if (startingIdea) ideaInput.value = startingIdea.slice(0, 1200);

  const buildIdea = () => {
    const idea = ideaInput.value.trim();
    if (!idea) {
      ideaInput.setCustomValidity("Describe the app or website you want to make.");
      ideaInput.reportValidity();
      ideaInput.focus();
      return null;
    }
    ideaInput.setCustomValidity("");
    const html = withBranding(createIdeaProject(idea, projectType.value, referenceText));
    if (html !== null) preview.srcdoc = html;
    return html;
  };

  document.querySelector("#build-idea-button").addEventListener("click", buildIdea);
  document.querySelector("#publish-button").addEventListener("click", () => {
    const html = buildIdea();
    if (html !== null) {
      downloadFile("zt-idea-starter.html", html, "text/html;charset=utf-8");
      showPublishedStatus("Downloaded your ready-to-host HTML starter. Upload it to a static host to share a public link; this free site cannot deploy on your behalf.");
    }
  });
  document.querySelector("#export-button").addEventListener("click", () => {
    downloadFile("zt-idea-starter.html", preview.srcdoc, "text/html;charset=utf-8");
  });

  ideaInput.addEventListener("input", () => ideaInput.setCustomValidity(""));
  projectType.addEventListener("change", () => showPublishedStatus(""));
}

/* ===== \u24e9AI builder chat brain (appended) =====
   Chat with the builder: describe an idea in your own words, get a plan
   and a working starter preview, then keep chatting to change it
   ("make it green", "rename it to ...", "add a timer").
   Everything stays on this device. */
(function(){
  const logEl=document.getElementById('builder-chat-log'), form=document.getElementById('builder-chat-form'), chatInput=document.getElementById('builder-chat-input'), thinkingEl=document.getElementById('builder-thinking');
  if(!logEl||!form||!chatInput||typeof createIdeaProject!=='function') return;
  const COLOURS={blue:'#2563eb',green:'#15803d',red:'#dc2626',purple:'#7c3aed',pink:'#db2777',orange:'#ea580c',teal:'#0f766e',gold:'#b45309',dark:'#111827',black:'#111827'};
  let current={idea:'',type:'app',title:'',kind:'',colour:null,dark:false,extras:[]};
  function getHistory(){const h=load('builderChat',[]);return Array.isArray(h)?h.filter(x=>x&&(x.role==='user'||x.role==='assistant')&&typeof x.text==='string'):[]}
  let history=getHistory();
  function render(){
    logEl.replaceChildren();
    for(const m of history){
      const d=el('div',undefined,'chat-msg '+(m.role==='user'?'user':'ai'));
      d.append(el('div',m.role==='user'?'You':'\u24e9AI','who'),el('div',m.text));
      logEl.append(d);
    }
    logEl.scrollTop=logEl.scrollHeight;
  }
  function push(role,text){
    history.push({role,text:String(text).slice(0,4000),at:Date.now()});
    if(history.length>60) history=history.slice(-60);
    save('builderChat',history); render();
  }
  function refText(){
    const ex=document.getElementById('reference-excerpt');
    return ex&&!ex.hidden?ex.textContent:'';
  }
  function syncForm(){
    if(ideaInput) ideaInput.value=current.idea;
    if(projectType) projectType.value=current.type;
  }
  function buildNow(){
    if(!current.title) current.title=zTitle(current.idea,current.type);
    if(!current.kind) current.kind=zKind(current.idea,current.type);
    const opts={title:current.title,kind:current.kind,colour:current.colour||undefined,dark:current.dark===true,extras:current.extras.slice()};
    const html=withBranding(createIdeaProject(current.idea,current.type,refText(),opts));
    if(html!==null&&preview) preview.srcdoc=html;
    syncForm();
    return html;
  }
  function featureLine(){
    const f=zFeature(current.kind||'app',current.title||'Your project');
    return f.label+' with '+f.points.join(', ');
  }
  function thinkBuilder(raw){
    const text=String(raw).trim();
    const lower=text.toLowerCase();
    let mem=load('aiMemory',{}); if(!mem||typeof mem!=='object'||Array.isArray(mem)) mem={};
    let m=text.match(/\bmy name is\s+([A-Za-z][A-Za-z'-]{1,30})/i)||text.match(/\bcall me\s+([A-Za-z][A-Za-z'-]{1,30})/i);
    if(m){mem.name=m[1];save('aiMemory',mem);return 'Nice to meet you, '+m[1]+'! I\u2019ll remember that. Now — what shall we build? Try: "make a quiz app about space" or "build a shop website".'}
    if(/what(?:['\u2019]s| is) my name/i.test(lower)) return mem.name?('Your name is '+mem.name+' — you told me, and I remembered it on this device.'):'You have not told me your name yet. Say "my name is …" and I will remember.';
    if(/^(hi|hii+|hello|hey|good (morning|afternoon|evening))\b/i.test(lower)) return 'Hi'+(mem.name?', '+mem.name:'')+'! I\u2019m \u24e9AI, the builder. Tell me what you want to make in your own words — for example "a habit tracker app called Daily Wins", "a quiz about animals", or "a shop for shoes" — and I\u2019ll plan it, build a working preview, and then change it when you ask.';
    if(/\bthank/i.test(lower)) return 'Any time! Want another change? Try "make it green", "add a timer", or tell me a brand-new idea to build instead.';
    if(/^(bye|goodbye|see you)\b/i.test(lower)) return 'Bye for now! Your preview stays right there — chat with me to keep changing it whenever you come back.';
    if(/^(help|what can you do|what (?:do|can) (?:u|you) do)\b/i.test(lower)) return 'Here is how to use me:\n\n1) Describe your idea: "make a game where you tap the dot" works.\n2) I plan it and build a starter preview on the right.\n3) Keep chatting to change it: "make it blue", "rename it to My Steps", "add a contact section".\n4) Export or Publish when you like it, then edit the code in \u24e9code.\n\nI run on your device, free, with no account and nothing uploaded.';
    if(/who are you|what are you|different from|companion/i.test(lower)) return 'I\u2019m \u24e9AI — the builder. I turn your description into a starter app, website or game you can press, play with and then edit in \u24e9code. \u24e9TECHNOLOGIES AI is the separate companion for chat, sorting texts, drafts and plans. We are different tools, both free in the OS.';
    // colour change on the current project
    const colourMatch=text.match(/\b(?:make|change|turn) it\s+([a-z]+)/i)||text.match(/\b(?:colour|color)\b[^.\n]{0,20}\b([a-z]+)/i);
    if(current.idea&&colourMatch&&COLOURS[colourMatch[1].toLowerCase()]&&/\b(make|change|turn|colour|color|theme)\b/i.test(lower)){
      const name=colourMatch[1].toLowerCase();
      current.colour={name,hex:COLOURS[name],dark:name==='dark'||name==='black'};
      current.dark=current.colour.dark;
      buildNow();
      return 'Done — I changed it to '+name+'. Look at the preview on the right. Want another colour, a new name ("rename it to …"), or shall I add something ("add a timer")?';
    }
    // rename the current project
    m=text.match(/(?:rename(?: it)? to|call it|name it|change (?:the )?title to)\s+["\u201c]?([^"\u201d.,\n]{2,44})/i);
    if(m){
      current.title=m[1].trim().replace(/\s+(?:app|website|game)$/i,'').trim();
      if(current.idea){buildNow();return 'Renamed! It is now called "'+current.title+'". The preview heading and title use the new name. Anything else — "add a timer", "make it green"?'}
      return 'Love that name — "'+current.title+'". Now tell me what to build with it: "make a '+current.title+' app that …".';
    }
    // change kind instead
    if(current.idea&&/\binstead\b/i.test(lower)){
      const k=zKind(text,'app');
      if(k&&k!=='app'&&k!=='website'){current.kind=k;if(k==='game')current.type='app';buildNow();return 'Good call — I rebuilt it as '+featureLine()+'. Try the preview, then ask for tweaks like a colour or a new name.'}
    }
    // add a feature to the current project
    m=text.match(/^add\s+(?:a\s+|an\s+)?(.{2,44}?)(?:\s+to it)?\??$/i)||text.match(/\badd\s+(?:a\s+|an\s+)?(.{2,44}?)\s+to it\b/i);
    if(current.idea&&m){
      const extra=m[1].trim().replace(/\.$/,'');
      if(!current.extras.some(x=>x.toLowerCase()===extra.toLowerCase())) current.extras.push(extra);
      buildNow();
      return 'Added: '+extra+'. I rebuilt the preview with a new '+extra+' section — have a look on the right. Keep going: "add a contact section" works too.';
    }
    // publish / export from chat
    if(/\b(publish|export|download)\b/i.test(lower)&&current.idea){
      const html=preview?preview.srcdoc:'';
      if(html){downloadFile('zt-idea-starter.html',html,'text/html;charset=utf-8');return 'Exported your starter as an HTML file download. Upload it to any free static host (like GitHub Pages) to share a public link — or open it in \u24e9code to edit first. Want changes before it goes out?'}
      return 'Build something first, then say "publish" and I will export it for you.';
    }
    // a brand new build (or the first build)
    const isBuild=/\b(make|build|create|design|develop|code|generate)\b/i.test(lower);
    const looksLikeIdea=current.idea===''&&text.length>=10&&!/\?\s*$/.test(text)&&!/^(hi|hello|hey|thanks|thank you|ok|okay|sure|yes|no)\b/i.test(lower);
    if(isBuild||looksLikeIdea){
      current.idea=text;
      if(/\b(website|web page|webpage|site|homepage|landing page)\b/i.test(lower)) current.type='website'; else current.type='app';
      const keepExtras=current.extras.slice();
      current.title=zTitle(text,current.type);
      current.kind=zKind(text,current.type);
      if(!current.colour) current.colour=zColour(text);
      current.dark=current.colour.dark===true;
      if(/\bplus|also add|with a timer\b/i.test(lower)&&lower.includes('timer')){if(!keepExtras.some(x=>x.toLowerCase().includes('timer')))keepExtras.push('timer')}
      current.extras=keepExtras;
      buildNow();
      return 'Let me think about that… I\u2019ll build "'+current.title+'" as '+featureLine()+'. Your preview is on the right — press its buttons and try it. Then chat to change it: "make it green", "rename it to …", "add a timer", or describe a different idea.';
    }
    if(current.idea&&/\b(what|describe|summar)/i.test(lower)) return 'Your current project is "'+current.title+'" — '+featureLine()+'. It started from your idea: "'+current.idea+'". Ask me to change it ("make it purple", "add a checklist") or describe a new build.';
    if(current.idea&&/^(looks|that looks|cool|great|nice|awesome|good|perfect|wow)\b/i.test(lower)) return 'Glad you like it! I can tweak it right away: try "make it green", "rename it to …", or "add a contact section". Or say "publish" to export it.';
    return 'I can build that with you — I just need a little more detail. What should it do first? For example: "make a habit tracker app that lets me tick off habits", "build a quiz game about space", or "create a website for my drawing club". You can also use the form on the left.';
  }
  function sendChat(){
    const text=chatInput.value.trim(); if(!text) return;
    chatInput.value='';
    push('user',text);
    const steps=['Reading your idea…','Planning what to build…','Putting your preview together…'];
    let stepIndex=0;
    thinkingEl.hidden=false;
    const showStep=()=>{thinkingEl.textContent='\u24e9AI is thinking — '+steps[Math.min(stepIndex,steps.length-1)]};
    showStep();
    const timer=setInterval(()=>{stepIndex++;showStep()},160);
    setTimeout(()=>{
      clearInterval(timer); thinkingEl.hidden=true;
      let reply;
      try{reply=thinkBuilder(text)}catch(e){reply='Sorry, I hit a snag there. Try describing your idea again, like "make a quiz app called Space Quiz".'}
      push('assistant',reply);
    },480);
  }
  form.addEventListener('submit',e=>{e.preventDefault();sendChat()});
  const clearBtn=document.getElementById('clear-builder-chat');
  if(clearBtn) clearBtn.onclick=()=>{history=[];save('builderChat',history);thinkingEl.textContent='';thinkingEl.hidden=true;render()};
  const buildBtn=document.getElementById('build-idea-button');
  if(buildBtn) buildBtn.addEventListener('click',()=>{
    const idea=ideaInput?ideaInput.value.trim():'';
    if(idea&&idea!==current.idea){
      current.idea=idea; current.type=projectType?projectType.value:'app';
      current.title=zTitle(idea,current.type); current.kind=zKind(idea,current.type);
      current.colour=zColour(idea); current.dark=current.colour.dark===true;
      push('assistant','Built from the form: "'+current.title+'" as '+featureLine()+'. It\u2019s in the preview — chat here to change it, like "make it blue" or "add a timer".');
    }
  });
  render();
  if(!history.length){
    history=[{role:'assistant',text:'Hi! I\u2019m \u24e9AI, the builder. Describe what you want to make and I\u2019ll plan it and build a preview you can actually use — then keep chatting to change it. Try: "make a habit tracker app called Daily Wins".',at:Date.now()}];
    save('builderChat',history); render();
  }
})();
