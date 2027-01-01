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
 os:()=>({'boot.asm':`; Tiny legacy-BIOS x86 boot sector\nbits 16\norg 0x7c00\n    cli\n    xor ax,ax\n    mov ds,ax\n    mov ss,ax\n    mov sp,0x7c00\n    sti\n    cld\n    mov si,msg\nnext:\n    lodsb\n    test al,al\n    jz halt\n    mov ah,0x0e\n    xor bh,bh\n    int 0x10\n    jmp next\nhalt:\n    cli\n    hlt\n    jmp halt\nmsg db 'Hello from my OS!',0\ntimes 510-($-$$) db 0\ndw 0xaa55\n`,'README.txt':'Build: nasm -f bin boot.asm -o boot.bin\nTest inside QEMU: qemu-system-i386 -drive file=boot.bin,format=raw,if=floppy -boot a\nThis starter is a legacy BIOS emulator example, not a replacement OS or device installer. Do not write it to a physical disk.'}),
 z:()=>({'main.z':'# An experimental language built for ⓩcode\nCLEAR #ffffff\nLET x 95\nADD x 25\nRECT 30 28 235 130 #222222\nCIRCLE x 94 36 #ffffff\nPRINT "Hello from the ⓩcode language!"\nPRINT x\n'}),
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
function drawFiles(){const p=project();options($('files'),Object.keys(p.files).map(k=>[k,k]),p.file);$('source').value=p.files[p.file]||'';$('file-type').textContent=textExt(p.file);$('remove').disabled=Object.keys(p.files).length===1;}
function drawProjects(){options($('projects'),list.map((p,i)=>[i,p.name||'Untitled']),current);}
function refresh(){drawProjects();$('name').value=project().name;drawFiles();$('mode').value=project().kind==='z'?'z':'web';stop();}
$('projects').onchange=()=>{current=Number($('projects').value);refresh();save();};
$('create').onclick=()=>{if(list.length>=24){message('This workspace holds up to 24 projects. Export your current work before making more in another browser profile.');return;}list.push(make($('starter').value));current=list.length-1;refresh();save('New project created.');};
$('name').oninput=e=>{project().name=e.target.value;drawProjects();save();};
$('files').onchange=()=>{project().file=$('files').value;drawFiles();save();};
$('source').maxLength=limit;
$('source').oninput=()=>{project().files[project().file]=$('source').value;save();};
$('new-file').onsubmit=e=>{e.preventDefault();const n=$('file-name').value.trim(),p=project();if(!validPath(n)||has(p.files,n)||Object.keys(p.files).length>=maxFiles){message('Use a unique relative filename and no more than 40 files.');return;}p.files[n]='';p.file=n;$('file-name').value='';drawFiles();save();$('source').focus();};
$('remove').onclick=()=>{const p=project();if(Object.keys(p.files).length<2||!confirm(`Remove ${p.file} from this project?`))return;delete p.files[p.file];p.file=Object.keys(p.files)[0];drawFiles();save();};
$('import').onchange=async e=>{const p=project(), f=[...e.target.files];e.target.value='';let added=0;for(const file of f){if(!validPath(file.name)||has(p.files,file.name)||file.size>limit||Object.keys(p.files).length>=maxFiles)continue;try{const s=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(s.includes('\0'))continue;p.files[file.name]=s;p.file=file.name;added++;}catch{}}
if(p===project())drawFiles();save(`Imported ${added} of ${f.length} text files. Duplicate, unreadable or oversized files are skipped.`);};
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
try{if(lines.length>1500)throw Error('The preview supports at most 1,500 lines.');for(const raw of lines){line++;const s=raw.trim();if(!s||s.startsWith('#'))continue;const [op,...a]=s.split(/\s+/);switch(op.toUpperCase()){
case 'LET':case 'ADD':{if(a.length!==2||!/^[A-Za-z_]\w*$/.test(a[0]))throw Error('Use LET name number or ADD name number.');const value=(op.toUpperCase()==='ADD'?n(a[0]):0)+n(a[1]);if(Math.abs(value)>1000000)throw Error('Value is out of range.');vars.set(a[0],value);break;}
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
refresh();
