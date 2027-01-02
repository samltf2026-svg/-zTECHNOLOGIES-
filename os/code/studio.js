'use strict';
const $=id=>document.getElementById(id), store='ztech.code.studio.v1', limit=200000, maxFiles=40;
const shell=(tag,body)=>`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${tag}</title><link rel="stylesheet" href="style.css"></head><body><main>${body}</main><script src="main.js"></script></body></html>`;
const css='body{font:1rem system-ui;background:#f4f4f4;color:#161616;padding:1.5rem}main{max-width:32rem;margin:auto}button,input{font:inherit;padding:.6rem}canvas{max-width:100%;border:1px solid #555}output{display:block;margin-top:1rem}';
const web=(name,body,js)=>({'index.html':shell(name,body),'style.css':css,'main.js':js});
const starters={
 website:()=>web('My website','<h1>My first website</h1><p> made with ⓩcode.</p><button>Say hello</button><output></output>','document.querySelector("button").onclick = () => {\n  document.querySelector("output").textContent = "Hello from ⓩcode!";\n};'),
 game:()=>web('Tap game','<h1>Tap game</h1><p>How many points can you score?</p><button>Score a point</button><output>Points: 0</output>','let score = 0;\ndocument.querySelector("button").onclick = () => {\n  document.querySelector("output").textContent = `Points: ${++score}`;\n};'),
 app:()=>web('Checklist','<h1>My checklist</h1><label for="item">New item</label> <input id="item"><button>Add item</button><ul></ul>','const field = document.querySelector("input");\ndocument.querySelector("button").onclick = () => {\n  if (!field.value.trim()) return;\n  const row = document.createElement("li");\n  const box = document.createElement("input");\n  box.type = "checkbox";\n  const label = document.createElement("label");\n  label.append(box, " " + field.value); row.append(label);\n  document.querySelector("ul").append(row);\n  field.value = "";\n};'),
 simulation:()=>web('Orbit simulation','<h1>Orbit simulation</h1><label>Speed <input type="range" min="0" max="100" value="30"></label><p>A simple circular motion model.</p><canvas width="320" height="240"></canvas>','const ctx = document.querySelector("canvas").getContext("2d");\nconst speed = document.querySelector("input");\nlet angle = 0, previous;\nfunction draw(now) {\n  if (previous !== undefined) angle += (now-previous) * speed.value / 15000;\n  previous = now;\n  ctx.fillStyle = "white"; ctx.fillRect(0,0,320,240);\n  ctx.fillStyle = "#222";\n  for (const [x,y,r] of [[160,120,16],[160+80*Math.cos(angle),120+80*Math.sin(angle),8]]) {\n    ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); ctx.fill();\n  }\n  requestAnimationFrame(draw);\n}\nrequestAnimationFrame(draw);'),
 python:()=>({'main.py':'def total(prices):\n    return sum(prices)\n\nif __name__ == "__main__":\n    print(f"Total: {total([3, 5, 2])}")\n','README.txt':'Export and unzip this project. Run python3 main.py with Python 3 installed. The browser editor does not run this language.'}),
 rust:()=>({'main.rs':'fn main() {\n    let total: i32 = [3, 5, 2].iter().sum();\n    println!("Total: {total}");\n}\n','README.txt':'Export and unzip this project. Run rustc main.rs -o hello and then ./hello. This requires Rust; it is not compiled in the browser.'}),
 c:()=>({'main.c':'#include <stdio.h>\nint main(void) { puts("Hello from C!"); return 0; }\n','README.txt':'Compile: cc main.c -o hello\nRun: ./hello\nRequires a C compiler; does not run in this browser.'}),
 go:()=>({'main.go':'package main\nimport "fmt"\nfunc main() { fmt.Println("Hello from Go!") }\n','README.txt':'Run: go run main.go\nRequires Go; does not run in this browser.'}),
 java:()=>({'Main.java':'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n    }\n}\n','README.txt':'Run: java Main.java\nRequires a JDK (11 or later); does not run in this browser.'}),
 ts:()=>({'main.ts':'const greet = (name: string): string => `Hello, ${name}!`;\nconsole.log(greet("TypeScript"));\n','README.txt':'With TypeScript installed: tsc main.ts\nRun the compiled JavaScript: node main.js\nTypeScript is not compiled in this browser.'}),
 os:()=>({'boot.asm':`; Tiny legacy-BIOS x86 boot sector\nbits 16\norg 0x7c00\n    cli\n    xor ax,ax\n    mov ds,ax\n    mov ss,ax\n    mov sp,0x7c00\n    sti\n    cld\n    mov si,msg\nnext:\n    lodsb\n    test al,al\n    jz halt\n    mov ah,0x0e\n    xor bh,bh\n    int 0x10\n    jmp next\nhalt:\n    cli\n    hlt\n    jmp halt\nmsg db 'Hello from my OS!',0\ntimes 510-($-$$) db 0\ndw 0xaa55\n`,'README.txt':'Build: nasm -f bin boot.asm -o boot.bin\nTest inside QEMU: qemu-system-i386 -drive file=boot.bin,format=raw,if=floppy -boot a\nThis starter is a legacy BIOS emulator example, not a replacement OS or device installer. Do not write it to a physical disk.'}),
 z:()=>({'main.z':'# An experimental language built for ⓩcode\nCLEAR #ffffff\nLET x 95\nADD x 25\nRECT 30 28 235 130 #222222\nCIRCLE x 94 36 #ffffff\nPRINT "Hello from the ⓩcode language!"\nPRINT x\nLET counter 3\nLABEL countdown\nPRINT counter\nSUB counter 1\nIF counter > 0 GOTO countdown\nEND\n'}),
 empty:()=>({'untitled.txt':''})
};
const EXT={html:'HTML',htm:'HTML',css:'CSS',js:'JavaScript',mjs:'JavaScript module',ts:'TypeScript',py:'Python',c:'C',h:'C header',cpp:'C++',hpp:'C++ header',rs:'Rust',java:'Java',kt:'Kotlin',swift:'Swift',cs:'C#',go:'Go',rb:'Ruby',php:'PHP',lua:'Lua',asm:'Assembly',s:'Assembly',sh:'Shell',json:'JSON',md:'Markdown',sql:'SQL',zig:'Zig',z:'ⓩcode language'};
const textExt=name=>EXT[name.split('.').pop().toLowerCase()]||'Plain text';
const validPath=str=>typeof str==='string'&&str.length<=120&&str.split('/').every(s=>/^[\p{L}\p{N}_.-][\p{L}\p{N}_. -]*$/u.test(s)&&s!=='.'&&s!=='..');
const message=s=>{$('status').textContent=s};
const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
const make=(kind)=>{const files=Object.assign(Object.create(null),starters[kind]());return {kind,name:kind==='z'?'My ⓩcode project':'My '+(kind==='empty'?'project':kind),file:Object.keys(files)[0],files};};
let list=[make('website')],current=0;
try{const old=JSON.parse(localStorage.getItem(store));if(old&&Array.isArray(old.list)&&old.list.length&&old.list.length<=24&&old.list.every(p=>p&&typeof p.name==='string'&&p.files&&has(p.files,p.file)&&Object.entries(p.files).every(([k,v])=>validPath(k)&&typeof v==='string'&&v.length<=limit))){list=old.list;for(const p of list)p.files=Object.assign(Object.create(null),p.files);current=Math.min(list.length-1,Math.max(0,Number(old.current)||0));}}catch{}
const project=()=>list[current];
function save(note='Saved on this browser.') {try{localStorage.setItem(store,JSON.stringify({list,current}));message(note);}catch{message('Browser storage is full or unavailable. Export ZIP to keep your changes.');}}
function options(el,values,chosen){el.replaceChildren(...values.map(([value,label])=>new Option(label,value)));el.value=chosen;}
function drawFiles(){const p=project(),names=Object.keys(p.files).sort((a,b)=>a.localeCompare(b));options($('files'),names.map(k=>[k,k]),p.file);$('source').value=p.files[p.file]||'';$('file-type').textContent=`${textExt(p.file)} · ${names.length} ${names.length===1?'file':'files'}`;const rename=$('rename-name');if(rename)rename.value=p.file;$('remove').disabled=names.length===1;$('duplicate-file').disabled=names.length>=maxFiles;const empty=!(p.files[p.file]||'');$('empty-file').disabled=empty;$('download-file').disabled=empty;const ins=$('insert-source');if(ins){const cur=ins.value;options(ins,names.map(k=>[k,k]),names.includes(cur)?cur:p.file);}}
function drawProjects(){options($('projects'),list.map((p,i)=>[i,p.name||'Untitled']),current);}
function refresh(){drawProjects();$('name').value=project().name;drawFiles();$('mode').value=project().kind==='z'?'z':'web';stop();}
$('projects').onchange=()=>{current=Number($('projects').value);refresh();save();};
function addProject(p){if(list.length>=24){message('This workspace holds up to 24 projects. Export your current work before making more in another browser profile.');return false;}list.push(p);current=list.length-1;refresh();save('New project created.');return true;}
$('create').onclick=()=>addProject(make($('starter').value));
const kinds={website:'Website',game:'Game',app:'Web app',python:'Python software',os:'x86 emulator OS'};
const ideaStatus=text=>{$('idea-status').textContent=text;};
const escapeText=text=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ideaInputs(){return {kind:$('idea-kind').value,name:$('idea-name').value.trim(),description:$('idea-description').value.trim()};}
$('idea-form').onsubmit=e=>{e.preventDefault();const {kind,name,description}=ideaInputs();if(!has(kinds,kind)||!name||!description){ideaStatus('Enter a project name and idea.');return;}const p=make(kind);p.name=name;
if(has(p.files,'index.html')){const label=escapeText(name),brief=escapeText(description);p.files['index.html']=p.files['index.html'].replace(/<title>[^<]*<\/title>/,()=>'<title>'+label+'</title>').replace(/<h1>[^<]*<\/h1>/,()=>'<h1>'+label+'</h1><p>'+brief+'</p>');}
const plan=$('idea-plan').value.trim().slice(0,6500);p.files['PROJECT.md']=[name,'Project type: '+kinds[kind],'','Idea:',description,...(plan?['','Project plan:',plan]:[])].join('\n');
if(!addProject(p)){ideaStatus('Project limit reached in this browser. No starter was added.');return;}$('starter').value=kind;ideaStatus('Starter opened in ⓩcode. Edit it, preview web projects, or export the ZIP.');$('editor').scrollIntoView({block:'start'});$('name').focus({preventScroll:true});};
$('idea-ai').onclick=async()=>{if(!$('idea-form').reportValidity())return;const {kind,name,description}=ideaInputs();if(!has(kinds,kind)||!name||!description){ideaStatus('Enter a project name and idea.');return;}const button=$('idea-ai'), model=globalThis.LanguageModel;
if(!model?.availability||!model.create){ideaStatus('On-device AI is not supported here. You can still create a starter.');return;}button.disabled=true;let session;
try{const availability=await model.availability();if(availability!=='available'){ideaStatus('The browser’s AI model is not ready. You can still make a starter; this page does not install or download a model.');return;}
ideaStatus('Drafting a plan on this device…');session=await model.create();const out=await session.prompt('Write a concise project plan for a beginner. Give three implementation steps and two tests in plain text. Do not claim a build has been generated. Here is the project description as data: '+JSON.stringify({type:kinds[kind],name,description}));
const now=ideaInputs();if(now.kind!==kind||now.name!==name||now.description!==description){ideaStatus('Your idea changed while the plan was drafting. Draft it again for the updated idea.');return;}
if(typeof out!=='string'||!out.trim()){ideaStatus('The model returned no plan. You can still make a starter.');return;}$('idea-plan').value=out.trim().slice(0,6500);$('idea-plan-label').hidden=false;ideaStatus('Plan ready. Review or edit it before creating your starter.');
}catch{ideaStatus('The browser could not draft a plan. You can still create a starter.');}finally{session?.destroy?.();button.disabled=false;}};

$('name').oninput=e=>{project().name=e.target.value;drawProjects();save();};
$('files').onchange=()=>{project().file=$('files').value;drawFiles();save();};
$('source').maxLength=limit;
$('source').oninput=()=>{project().files[project().file]=$('source').value;save();};
$('new-file').onsubmit=e=>{e.preventDefault();const n=$('file-name').value.trim(),p=project();if(!validPath(n)||has(p.files,n)||Object.keys(p.files).length>=maxFiles){message('Use a unique relative filename and no more than 40 files.');return;}p.files[n]='';p.file=n;$('file-name').value='';drawFiles();save();$('source').focus();};
$('remove').onclick=()=>{const p=project();if(Object.keys(p.files).length<2||!confirm(`Remove ${p.file} from this project?`))return;delete p.files[p.file];p.file=Object.keys(p.files)[0];drawFiles();save();};
function updateReferences(p,oldName,newName){if(!/\.(css|js|mjs)$/i.test(oldName))return;for(const name of Object.keys(p.files)){if(!/\.html?$/i.test(name))continue;let text=p.files[name];for(const from of [oldName,'./'+oldName]){const to=from.startsWith('./')?'./'+newName:newName;text=text.split(`href="${from}"`).join(`href="${to}"`).split(`href='${from}'`).join(`href='${to}'`).split(`src="${from}"`).join(`src="${to}"`).split(`src='${from}'`).join(`src='${to}'`)}p.files[name]=text}}
function uniqueCopyName(p,name){const slash=name.lastIndexOf('/'),dir=slash>=0?name.slice(0,slash+1):'',base=slash>=0?name.slice(slash+1):name;const dot=base.lastIndexOf('.'),stem=dot>0?base.slice(0,dot):base,ext=dot>0?base.slice(dot):'';let candidate=`${dir}${stem} copy${ext}`,n=2;while(has(p.files,candidate)&&n<100){candidate=`${dir}${stem} copy ${n}${ext}`;n++}return candidate}
$('rename-file').onsubmit=e=>{e.preventDefault();const p=project(),oldName=p.file,newName=$('rename-name').value.trim();if(!validPath(newName)||newName===oldName||has(p.files,newName)){message('Use a unique relative filename to rename this file.');drawFiles();return}const content=p.files[oldName];delete p.files[oldName];p.files[newName]=content;p.file=newName;updateReferences(p,oldName,newName);drawFiles();save(`Renamed ${oldName} to ${newName}.`);$('source').focus();};
$('duplicate-file').onclick=()=>{const p=project();if(Object.keys(p.files).length>=maxFiles){message('This project already has 40 files.');return}const name=uniqueCopyName(p,p.file);if(!validPath(name)){message('Could not make a copy name for this file.');return}p.files[name]=p.files[p.file]||'';p.file=name;drawFiles();save(`Duplicated as ${name}.`);$('source').focus();};
$('download-file').onclick=()=>{const p=project(),name=p.file,base=name.split('/').pop()||'file.txt';const url=URL.createObjectURL(new Blob([p.files[name]||''],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=base;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);message(`Downloaded ${base}.`);};
$('copy-file').onclick=async()=>{const text=project().files[project().file]||'';try{await navigator.clipboard.writeText(text);message('File contents copied.');}catch{$('source').focus();$('source').select();message('File contents selected. Use your device’s Copy command.');}};
$('empty-file').onclick=()=>{const p=project();if(!(p.files[p.file]||'')||!confirm(`Remove all contents from ${p.file}?`))return;p.files[p.file]='';drawFiles();save('File emptied.');$('source').focus();};
async function importFiles(fileList,fromFolder){const p=project(),f=[...fileList];let added=0,skipped=0;for(const file of f){let name=file.name;if(fromFolder){const rel=file.webkitRelativePath||file.name;const parts=rel.split('/').filter(Boolean);name=parts.length>1?parts.slice(1).join('/'):file.name}if(!validPath(name)||has(p.files,name)||file.size>limit||Object.keys(p.files).length>=maxFiles){skipped++;continue}try{const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(text.includes('\0')){skipped++;continue}p.files[name]=text;p.file=name;added++}catch{skipped++}}if(p===project())drawFiles();save(`Imported ${added} of ${f.length} text files${skipped?`; skipped ${skipped}`:''}. Duplicate, unreadable or oversized files are skipped.`);}
$('import').onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files,false)};
$('import-folder').onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files,true)};
function stop(){$('preview').hidden=true;$('preview').removeAttribute('srcdoc');$('z-out').hidden=true;}
$('stop').onclick=stop;
const attribute=(tag,name)=>tag.match(new RegExp('\\b'+name+'\\s*=\\s*["\']([^"\']+)["\']','i'))?.[1];
function inline(source,files){const key=path=>path?.replace(/^\.\//,'');return source.replace(/<link\b[^>]*>/gi,tag=>{const path=key(attribute(tag,'href'));return attribute(tag,'rel')?.toLowerCase()==='stylesheet'&&has(files,path)?'<style>'+files[path].replace(/<\/style/gi,'<\\/style')+'</style>':tag;}).replace(/<script\b[^>]*>\s*<\/script\s*>/gi,tag=>{const path=key(attribute(tag,'src'));return path&&has(files,path)&&!attribute(tag,'type')?'<script>'+files[path].replace(/<\/script/gi,'<\\/script')+'</script>':tag;});}
function runWeb(p){const entry=has(p.files,'index.html')?'index.html':(/\.html?$/i.test(p.file)?p.file:Object.keys(p.files).find(n=>/\.html?$/i.test(n)));if(!entry){message('No HTML entry point. Export this project and use its own toolchain, or add an index.html.');return;}const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'";
let source=inline(p.files[entry],p.files).replace(/^\s*<!doctype[^>]*>/i,'');const first=`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}">`;
$('preview').setAttribute('srcdoc','<!doctype html>'+first+source);$('preview').hidden=false;message(`Previewing ${entry}. Local root-relative-to-project stylesheet and plain script links are supported; export for modules and external assets.`);}
function runZ(p){const key=/\.z$/i.test(p.file)?p.file:Object.keys(p.files).find(n=>/\.z$/i.test(n));if(!key){message('Add or open a .z file first.');return;}const ctx=$('canvas').getContext('2d'),vars=new Map(),out=[];const on=$('z-out');on.hidden=false;
function fill(color){if(!/^#[0-9a-f]{6}$/i.test(color))throw Error('Use a six-digit hex color like #111111.');ctx.fillStyle=color;}
function n(t){const value=vars.has(t)?vars.get(t):/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(t)?Number(t):NaN;if(!Number.isFinite(value)||Math.abs(value)>1000000)throw Error('Use a number between −1,000,000 and 1,000,000 or a known variable.');return value;}
fill('#ffffff');ctx.fillRect(0,0,480,250);const lines=p.files[key].split(/\r?\n/);let line=0;
try{if(lines.length>1500)throw Error('The preview supports at most 1,500 lines.');const labels=new Map(),identifier=/^[A-Za-z_]\w*$/;
for(let i=0;i<lines.length;i++){const match=lines[i].trim().match(/^LABEL(?:\s+(.*))?$/i);if(!match)continue;line=i+1;const name=match[1];if(!identifier.test(name||'')||labels.has(name))throw Error('Use a unique label name: LABEL name.');labels.set(name,i);}
const target=name=>{if(!labels.has(name))throw Error('Unknown label: '+name);return labels.get(name);};
for(let pc=0,steps=0;pc<lines.length;pc++){line=pc+1;if(++steps>5000)throw Error('Step limit reached (5,000). Check the loop’s stop condition.');const s=lines[pc].trim();if(!s||s.startsWith('#'))continue;const [op,...a]=s.split(/\s+/);switch(op.toUpperCase()){
case 'LABEL':break;
case 'GOTO':if(a.length!==1)throw Error('Use GOTO label.');pc=target(a[0]);break;
case 'IF':{if(a.length!==5||a[3].toUpperCase()!=='GOTO'||!['==','!=','<','<=','>','>='].includes(a[1]))throw Error('Use IF left >= right GOTO label.');const x=n(a[0]),y=n(a[2]),dest=target(a[4]);const checks={'==':x===y,'!=':x!==y,'<':x<y,'<=':x<=y,'>':x>y,'>=':x>=y};if(checks[a[1]])pc=dest;break;}
case 'END':if(a.length)throw Error('Use END by itself.');pc=lines.length;break;
case 'LET':case 'ADD':case 'SUB':case 'MUL':case 'DIV':case 'MOD':{if(a.length!==2||!identifier.test(a[0]))throw Error('Use '+op+' name number.');const cmd=op.toUpperCase(),rhs=n(a[1]),lhs=cmd==='LET'?0:n(a[0]);if((cmd==='DIV'||cmd==='MOD')&&rhs===0)throw Error('Cannot divide by zero.');const value=cmd==='LET'?rhs:cmd==='ADD'?lhs+rhs:cmd==='SUB'?lhs-rhs:cmd==='MUL'?lhs*rhs:cmd==='DIV'?lhs/rhs:lhs%rhs;if(!Number.isFinite(value)||Math.abs(value)>1000000)throw Error('Value is out of range.');vars.set(a[0],value);break;}
case 'PRINT':{const value=s.slice(op.length).trim();if(value.startsWith('"')){const str=JSON.parse(value);if(typeof str!=='string')throw Error('Expected quoted text.');out.push(str);}else out.push(String(n(value)));break;}
case 'CLEAR':if(a.length!==1)throw Error('Use CLEAR #rrggbb.');fill(a[0]);ctx.fillRect(0,0,480,250);break;
case 'RECT':if(a.length!==5)throw Error('Use RECT x y width height #rrggbb.');fill(a[4]);ctx.fillRect(...a.slice(0,4).map(n));break;
case 'CIRCLE':if(a.length!==4)throw Error('Use CIRCLE x y radius #rrggbb.');fill(a[3]);ctx.beginPath();ctx.arc(n(a[0]),n(a[1]),Math.max(0,n(a[2])),0,Math.PI*2);ctx.fill();break;
default:throw Error('Unknown command: '+op);
}}message(`Ran ${key}.`);}catch(err){out.push((line?`Line ${line}: `:'')+err.message);message('ⓩcode preview stopped at an error.');}
$('log').textContent=out.join('\n');}
$('run').onclick=()=>{stop();if($('mode').value==='z')runZ(project());else runWeb(project());};
// Uncompressed ZIP with UTF-8 filenames. Export stays entirely on this device.
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);return i>>>0;});
function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=(crc>>>8)^crcTable[(crc^b)&255];return (crc^0xffffffff)>>>0;}
const enc=new TextEncoder();
function header(size,sig){const b=new Uint8Array(size);const d=new DataView(b.buffer);d.setUint32(0,sig,true);return [b,(i,v)=>d.setUint16(i,v,true),(i,v)=>d.setUint32(i,v,true)];}
$('zip').onclick=()=>{const p=project(),local=[],central=[];let offset=0,total=0;const entries=Object.entries(p.files);
for(const [name,source] of entries){const n=enc.encode(name),data=enc.encode(source),crc=crc32(data);const [a,w,l]=header(30,0x04034b50);w(4,20);w(6,0x800);w(12,33);l(14,crc);l(18,data.length);l(22,data.length);w(26,n.length);local.push(a,n,data);const [c,v,m]=header(46,0x02014b50);v(4,20);v(6,20);v(8,0x800);v(14,33);m(16,crc);m(20,data.length);m(24,data.length);v(28,n.length);m(42,offset);central.push(c,n);offset+=a.length+n.length+data.length;total+=c.length+n.length;}
const [end,w,l]=header(22,0x06054b50);w(8,entries.length);w(10,entries.length);l(12,total);l(16,offset);const url=URL.createObjectURL(new Blob([...local,...central,end],{type:'application/zip'}));const a=document.createElement('a');a.href=url;a.download=(p.name.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'-')||'zcode-project')+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);message('Exported a ZIP of all project files.');};
/* ===== \u24e9code insert & edit tools (appended) =====
   Insert files into the project, insert a file or snippet at the cursor,
   Find/Replace in existing code, Undo, Tab inserts spaces, and open an
   exported project ZIP to carry on editing it. */
let undoState=null;
function pushUndo(){
  const src=$('source'); if(!src) return;
  undoState={file:project().file,text:src.value};
  const b=$('undo-edit'); if(b) b.disabled=false;
}
function clearUndo(){undoState=null;const b=$('undo-edit');if(b)b.disabled=true;}
function insertAtCursor(text){
  const src=$('source'), p=project();
  pushUndo();
  const start=src.selectionStart||0, end=src.selectionEnd||0;
  const next=src.value.slice(0,start)+text+src.value.slice(end);
  src.value=next; p.files[p.file]=next;
  const pos=start+text.length;
  src.focus(); src.setSelectionRange(pos,pos);
  save();
}
const insertBtn=$('undo-edit');
if(insertBtn) insertBtn.onclick=()=>{
  if(!undoState) return;
  const p=project();
  p.files[undoState.file]=undoState.text; p.file=undoState.file;
  clearUndo(); drawFiles(); save('Undo done \u2014 previous code restored.'); $('source').focus();
};
$('source').addEventListener('keydown',e=>{
  if(e.key==='Tab'){e.preventDefault();insertAtCursor('  ')}
});
const SNIPPETS={
  html:'\u003cdiv class="card">\n  \u003ch2>Heading\u003c/h2>\n  \u003cp>Text here.\u003c/p>\n\u003c/div>',
  js:"document.querySelector('button')?.addEventListener('click', () => {\n  console.log('Hello from \u24e9code');\n});",
  css:'.card {\n  padding: 1rem;\n  border-radius: .5rem;\n}',
  z:'# Say hello\nPRINT "Hello from \u24e9code!"'
};
for(const key of Object.keys(SNIPPETS)){
  const btn=$('snippet-'+key);
  if(btn) btn.onclick=()=>{insertAtCursor(SNIPPETS[key]);message('Inserted '+key.toUpperCase()+' snippet at the cursor in '+project().file+'. Use Undo edit to remove it.')};
}
$('insert-file').onclick=()=>{
  const p=project(), name=$('insert-source').value||p.file;
  const text=p.files[name]||'';
  if(!text){message('That file is empty \u2014 nothing to insert.');return}
  insertAtCursor(text);
  message('Inserted '+name+' at the cursor in '+p.file+'.');
};
$('insert-into-code').onchange=async e=>{
  const file=e.target.files[0]; e.target.value=''; if(!file) return;
  if(file.size>limit){message('That file is too big to insert here (200,000 characters max).');return}
  try{
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    if(text.includes('\0')){message('That file does not look like text, so I did not insert it.');return}
    insertAtCursor(text); message('Inserted '+file.name+' at the cursor in '+project().file+'.');
  }catch{message('Could not read that file as text.')}
};
async function insertFilesIntoProject(fileList){
  const p=project(), f=[...fileList];
  let added=0, skipped=0, first='';
  for(const file of f){
    if(Object.keys(p.files).length>=maxFiles){skipped++;continue}
    let name=String(file.name||'file.txt').split(/[\\/]/).pop();
    if(has(p.files,name)) name=uniqueCopyName(p,name);
    if(!validPath(name)||file.size>limit){skipped++;continue}
    try{
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(text.includes('\0')){skipped++;continue}
      p.files[name]=text; if(!first) first=name; added++;
    }catch{skipped++}
  }
  if(added){p.file=first;drawFiles();}
  save('Inserted '+added+' file'+(added===1?'':'s')+' into the project'+(skipped?'; skipped '+skipped:'')+'.');
  if(added) $('source').focus();
}
$('insert-files').onchange=e=>{const files=[...e.target.files];e.target.value='';insertFilesIntoProject(files)};
function findRange(from){
  const src=$('source'), needle=$('find-text').value;
  if(!needle) return null;
  const sensitive=$('find-case').checked;
  const hay=sensitive?src.value:src.value.toLowerCase();
  const n=sensitive?needle:needle.toLowerCase();
  let idx=hay.indexOf(n,from);
  if(idx===-1) idx=hay.indexOf(n,0);
  if(idx===-1) return null;
  return {start:idx,end:idx+needle.length};
}
function lineOf(pos){return $('source').value.slice(0,pos).split('\n').length}
function findStatus(text){const el=$('find-status');if(el)el.textContent=text;}
$('find-next').onclick=()=>{
  const src=$('source');
  if(!$('find-text').value){findStatus('Type something to find first.');return}
  const r=findRange(src.selectionEnd||0);
  if(!r){findStatus('Not found: '+$('find-text').value);return}
  src.focus(); src.setSelectionRange(r.start,r.end);
  findStatus('Found "'+$('find-text').value+'" at line '+lineOf(r.start)+'.');
};
function replaceSelection(text){
  const src=$('source');
  pushUndo();
  const s=src.selectionStart||0, e=src.selectionEnd||0;
  src.value=src.value.slice(0,s)+text+src.value.slice(e);
  project().files[project().file]=src.value;
  const pos=s+text.length;
  src.focus(); src.setSelectionRange(pos,pos);
  save();
}
$('replace-one').onclick=()=>{
  const src=$('source'), needle=$('find-text').value;
  if(!needle){findStatus('Type something to find first.');return}
  const sensitive=$('find-case').checked;
  const selected=src.value.slice(src.selectionStart||0,src.selectionEnd||0);
  const matches=sensitive?selected===needle:selected.toLowerCase()===needle.toLowerCase();
  if(matches){
    replaceSelection($('replace-text').value);
    findStatus('Replaced one occurrence. Undo edit brings it back.');
    return;
  }
  const r=findRange(src.selectionEnd||0);
  if(!r){findStatus('Not found: '+needle);return}
  src.focus(); src.setSelectionRange(r.start,r.end);
  findStatus('Found at line '+lineOf(r.start)+' \u2014 press Replace again to swap it.');
};
$('replace-all').onclick=()=>{
  const needle=$('find-text').value;
  if(!needle){findStatus('Type something to find first.');return}
  const src=$('source'), sensitive=$('find-case').checked;
  const hay=sensitive?src.value:src.value.toLowerCase();
  const n=sensitive?needle:needle.toLowerCase();
  let idx=hay.indexOf(n,0);
  if(idx===-1){findStatus('Not found: '+needle);return}
  pushUndo();
  let count=0, out='', pos=0;
  while(idx!==-1){
    out+=src.value.slice(pos,idx)+$('replace-text').value;
    count++; pos=idx+needle.length;
    idx=hay.indexOf(n,pos);
  }
  out+=src.value.slice(pos);
  src.value=out; project().files[project().file]=out;
  src.focus();
  save('Replaced '+count+' occurrence'+(count===1?'':'s')+'.');
  findStatus('Replaced '+count+' occurrence'+(count===1?'':'s')+' of "'+needle+'".');
};
async function inflateRaw(bytes){
  try{
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }catch{return null}
}
async function importZip(file){
  const buf=new Uint8Array(await file.arrayBuffer());
  const view=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
  const filesObj=Object.create(null);
  let skipped=0, off=0;
  while(buf.length>=off+30){
    if(view.getUint32(off,true)!==0x04034b50) break;
    const method=view.getUint16(off+8,true);
    const compSize=view.getUint32(off+18,true);
    const nameLen=view.getUint16(off+26,true);
    const extraLen=view.getUint16(off+28,true);
    const nameStart=off+30, nameEnd=nameStart+nameLen;
    const dataStart=nameEnd+extraLen, dataEnd=dataStart+compSize;
    if(dataEnd>buf.length){skipped++;break}
    const name=new TextDecoder().decode(buf.subarray(nameStart,nameEnd));
    const raw=buf.subarray(dataStart,dataEnd);
    off=dataEnd;
    const clean=name.replace(/^\.\//,'');
    if(!clean||clean.endsWith('/')||clean.startsWith('/')||clean.split('/').includes('..')){skipped++;continue}
    let data=null;
    if(method===0) data=raw;
    else if(method===8) data=await inflateRaw(raw);
    if(!data){skipped++;continue}
    let text;
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(data)}catch{skipped++;continue}
    if(text.includes('\0')||text.length>limit||!validPath(clean)){skipped++;continue}
    if(Object.keys(filesObj).length>=maxFiles){skipped++;continue}
    filesObj[clean]=text;
  }
  const names=Object.keys(filesObj);
  if(!names.length){message('No readable text files found in that ZIP.');return}
  const entry=has(filesObj,'index.html')?'index.html':names[0];
  const base=String(file.name||'project').replace(/\.zip$/i,'').replace(/[-_]+/g,' ').trim()||'Imported project';
  const p={kind:/\.z$/i.test(entry)?'z':'web',name:base,file:entry,files:filesObj};
  if(addProject(p)) message('Opened '+file.name+' as a project with '+names.length+' file'+(names.length===1?'':'s')+(skipped?'; skipped '+skipped:'')+'. Edit any file, then Export ZIP to save your version.');
}
$('import-zip').onchange=e=>{
  const file=e.target.files[0]; e.target.value='';
  if(file) importZip(file).catch(()=>message('Could not open that ZIP.'));
};
refresh();
