'use strict';
/* Built from the shared on-device text tools (apps/assistant.js helpers) plus the separate-page brain in .part2 source. */
const stopwords=new Set('a an and are as at be by for from has have how i in is it its just like me my of on or our so than that the their them then there these they this to too very was we were what when where which who will with you your about into over under after before between through during each other more most only own same some such no nor not now'.split(' '));
function words(text){return (String(text).toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g)||[]).filter(w=>w.length>1&&!stopwords.has(w))}
function frequencies(text){const f=new Map();for(const w of words(text))f.set(w,(f.get(w)||0)+1);return f}
function sentences(text){const clean=String(text).replace(/\s+/g,' ').trim();if(!clean)return [];return (clean.match(/[^.!?]+[.!?]+|[^.!?\n]+$/g)||[]).map(s=>s.trim()).filter(s=>s.length>1)}
function scoreSentence(s,freq,index,total){let score=index===0?2:index===total-1?1:0;for(const w of new Set(words(s)))score+=Math.sqrt(freq.get(w)||0);return score}
function summarize(text){const list=sentences(text);if(!list.length)return 'Add some text first, then run ⓩTECHNOLOGIES AI again.';const limit=Math.min(list.length,4);if(list.length<=limit)return list.join(' ');const freq=frequencies(text);const ranked=list.map((s,i)=>({s,i,score:scoreSentence(s,freq,i,list.length)})).sort((a,b)=>b.score-a.score).slice(0,limit).sort((a,b)=>a.i-b.i);return ranked.map(x=>x.s.endsWith('.')||x.s.endsWith('!')||x.s.endsWith('?')?x.s:x.s+'.').join(' ')}
function cleanLine(line){return line.replace(/^\s*(?:[-*•]\s*)?(?:\[[ xX]\]\s*)?(?:\d+[.)]\s*)?/,'').trim()}
function makePlan(text){const source=String(text).split(/\n/).flatMap(line=>{const cleaned=cleanLine(line);return cleaned?cleaned.split(/(?<=[.!?])\s+/):[]}).map(s=>s.trim()).filter(s=>s.length>=8&&s.length<=240);const actionWords=/\b(write|make|create|check|review|call|email|send|buy|prepare|practice|read|finish|start|plan|book|fix|clean|organize|study|test|download|upload|ask|show|build|design|record|play|take|bring|visit)\b/i;const timed=/\b\d{1,2}:\d{2}\b|\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d{4}-\d{2}-\d{2})\b/i;const chosen=[];const seen=new Set();for(const s of source){const key=s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();if(seen.has(key))continue;seen.add(key);chosen.push({s,priority:(timed.test(s)?2:0)+(actionWords.test(s)?1.5:0)})}chosen.sort((a,b)=>b.priority-a.priority);const picked=chosen.slice(0,10).map(x=>x.s);if(!picked.length)return 'Add a note or a few steps, then run “Make an action plan”.';return 'Suggested first step: '+picked[0]+'\n\n'+picked.map(s=>'- [ ] '+s).join('\n')}
function keyTerms(text){const freq=frequencies(text);const caps=new Map();for(const m of String(text).matchAll(/\b(?:[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+|[A-Z]{2,})\b/g)){const term=m[0].trim();if(!stopwords.has(term.toLowerCase()))caps.set(term,(caps.get(term)||0)+1)}const phrases=[...caps.entries()].sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,6).map(x=>x[0]);const common=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);return [...new Set([...phrases,...common])].slice(0,10)}
function explainText(text){const list=sentences(text);if(!list.length)return 'Add some text first, then run ⓩTECHNOLOGIES AI again.';const freq=frequencies(text);const important=list.map((s,i)=>({s,i,score:scoreSentence(s,freq,i,list.length)})).sort((a,b)=>b.score-a.score)[0].s;const terms=keyTerms(text);return 'In one sentence: '+important+'\n\nKey words: '+(terms.length?terms.join(', '):'none found')+'\n\nSimple steps:\n'+list.slice(0,5).map(s=>'- '+s).join('\n')+'\n\nTip: read the key words first, then the simple steps.'}
function improve(text){const replacements=[[/\butilise\b/gi,'use'],[/\butilize\b/gi,'use'],[/\bin order to\b/gi,'to'],[/\bdue to the fact that\b/gi,'because'],[/\ba lot of\b/gi,'many'],[/\blots of\b/gi,'many'],[/\bjust wanted to\b/gi,'wanted to'],[/\bactually\b/gi,''],[/\breally\b/gi,''],[/\bvery\b/gi,''],[/\bdont\b/gi,'don\'t'],[/\bcant\b/gi,'can\'t'],[/\bwont\b/gi,'won\'t'],[/\bisnt\b/gi,'isn\'t'],[/\barent\b/gi,'aren\'t'],[/\bdoesnt\b/gi,'doesn\'t'],[/\bdidnt\b/gi,'didn\'t'],[/\bim\b/gi,'I\'m'],[/\bive\b/gi,'I\'ve'],[/\bthats\b/gi,'that\'s'],[/\btheres\b/gi,'there\'s'],[/\bwhats\b/gi,'what\'s'],[/\bgonna\b/gi,'going to'],[/\bwanna\b/gi,'want to'],[/\bgotta\b/gi,'have to'],[/\bi\b/g,'I']];let out=String(text).replace(/\r\n?/g,'\n');for(const [pattern,replacement] of replacements)out=out.replace(pattern,replacement);out=out.replace(/\b(\w+)\s+\1\b/gi,'$1');out=out.replace(/^me and (him|her|them)\b/i,(m2,w2)=>({him:'He',her:'She',them:'They'}[w2.toLowerCase()])+' and I');out=out.replace(/\b(a|an)\s+([a-z][a-z]*)/gi,(m2,art,w2)=>{const lw=w2.toLowerCase();if(/^(hour|honest|heir)/.test(lw))return 'an '+w2;if(/^(uni|use|one|eu)/.test(lw))return 'a '+w2;return /^[aeiou]/i.test(w2)?'an '+w2:'a '+w2});return out.split('\n').map(line=>{let s=line.replace(/[ \t]+/g,' ').trim();if(!s||s.endsWith(':')||/^[-*•\d]/.test(s))return s;s=s.replace(/\s+([,.!?;:])/g,'$1');s=s.replace(/(^\w|[.!?]\s+\w)/g,c=>c.toUpperCase());if(/[a-z0-9]$/.test(s)&&s.length>25)s+='.';return s}).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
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

/* ===== ⓩTECHNOLOGIES AI separate-page brain =====
   A bigger on-device understanding layer: intent + context + memory,
   typo-tolerant knowledge matching, maths, conversions, dates, stats,
   self-knowledge about ⓩTECHNOLOGIES OS, and the text tools above.
   Still free on-device only — no cloud model, no account, nothing uploaded. */
(function(){
  const logEl=$('ai-chat-log'), form=$('ai-chat-form'), chatInput=$('ai-chat-input'), thinkingEl=$('ai-thinking');
  const pasteInput=$('paste-input'), pasteStatus=$('paste-status');
  if(!logEl||!form||!chatInput) return;

  const KB=[
    [/photosynthesis/i,'photosynthesis','Plants cooking their own food from sunlight.','Photosynthesis is how green plants make their own food. They take in carbon dioxide from the air and water from the soil, use sunlight, and turn them into glucose (a sugar for energy) plus oxygen, which they release. Simple way to remember it: sunlight + water + carbon dioxide → sugar + oxygen.'],
    [/gravity/i,'gravity','A pulling force — Earth pulls you down.','Gravity is the force that pulls objects toward each other. Earth is so big that its gravity pulls you down to the ground, and it keeps the Moon going around Earth instead of flying off into space. The more mass something has, the stronger its pull.'],
    [/evaporation/i,'evaporation','Liquid turning into invisible gas.','Evaporation is when liquid water gains enough energy to turn into water vapour (a gas) and escape into the air. That is why a puddle slowly disappears on a sunny day, and why wet clothes dry.'],
    [/condensation/i,'condensation','Gas turning back into tiny liquid droplets.','Condensation is when water vapour (a gas) cools down and turns back into tiny liquid droplets. It makes clouds, mist, and the droplets you see on a cold bathroom mirror.'],
    [/water cycle/i,'the water cycle','Water going round: up as vapour, down as rain.','The water cycle is water moving round and round: the Sun heats lakes and seas so water evaporates, the vapour cools and condenses into clouds, it falls back as rain or snow, and collects in rivers, lakes and the ground — ready to evaporate again.'],
    [/respiration|breathing/i,'respiration','Breathing in oxygen to release energy from food.','Respiration is how living things release energy from food. In humans we breathe in oxygen, it travels in the blood to the cells, and the cells use it with glucose to release energy. We breathe out carbon dioxide and water vapour.'],
    [/digestion|digestive/i,'digestion','Breaking food down into tiny parts the body can use.','Digestion is breaking food down into small pieces your body can use. Teeth mash it, stomach acid and juices break it further, and the small intestine soaks up the useful bits (nutrients) into the blood. Leftovers leave as waste.'],
    [/electricity|circuit|current/i,'electricity','Tiny charged particles flowing through a wire loop.','Electricity is the movement of tiny charged particles (electrons) through a conductor like a metal wire. A circuit is a complete loop the electricity can flow around — a battery or power supply pushes the current, components like bulbs or motors use it, and switches can open or close the loop.'],
    [/magnet/i,'magnets','Invisible pull that only sticks to some metals.','A magnet has an invisible force field that can pull or push certain metals like iron. It has two poles, north and south: opposite poles attract, same poles push apart. Earth itself acts like a giant magnet, which is why compasses point north.'],
    [/light|shadow/i,'light and shadows','Light travels straight until something blocks it.','Light travels in straight lines from a source like the Sun or a lamp. When something opaque (something light cannot pass through) blocks it, you get a shadow behind it. Mirrors reflect light, which is how you see yourself in them.'],
    [/sound|vibration/i,'sound','Vibrations travelling through air to your ears.','Sound is made by vibrations — things wobbling very fast. The vibrations travel through air (or water or solid things) as waves until they reach your ear, and your brain hears them as sound. Higher, faster vibrations make higher-pitched sounds.'],
    [/force|friction/i,'forces and friction','Pushes and pulls; friction slows sliding things.','A force is a push or a pull that can speed something up, slow it down, or change its shape or direction. Friction is a force that opposes motion — rubbing between surfaces. It is why brakes work, but also why you need to keep pushing a box along the floor.'],
    [/internet|online/i,'the internet','Computers passing packets of data to each other.','The internet is a giant network of computers connected together. When you send a message or open a page, it is broken into small chunks called packets, sent across the network, and put back together in the right order at the other end — usually in a fraction of a second.'],
    [/volcano|lava|magma/i,'volcanoes','Hot melted rock erupting through Earth\u2019s crust.','A volcano is an opening in Earth\u2019s crust where hot melted rock, called magma underground and lava once it reaches the surface, can erupt out. Pressure from gases inside the magma is what makes eruptions explosive.'],
    [/earthquake|tectonic/i,'earthquakes','Rocks cracking and shifting underground.','An earthquake happens when rocks deep underground suddenly crack and shift along a fault, usually because giant slabs of Earth\u2019s crust (tectonic plates) are slowly pushing against each other. The energy travels out as waves that shake the ground.'],
    [/black hole/i,'black holes','Gravity so strong even light cannot escape.','A black hole is a region where so much mass is squeezed into such a small space that its gravity is enormous — so strong that not even light, the fastest thing there is, can escape from inside its boundary. That is why black holes look black.'],
    [/solar system|planets|mercury|venus|mars|jupiter/i,'the solar system','Eight planets going around the Sun.','Our solar system has eight planets going around the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Earth is third from the Sun and the only one known to have liquid-water oceans and life.'],
    [/moon|phase/i,'the Moon','Earth\u2019s rocky partner lighting up our night sky.','The Moon is Earth\u2019s only natural satellite — a rocky ball going around Earth about once a month. It makes no light of its own; it reflects sunlight. As it orbits, we see different amounts of its lit half, which gives us the phases: crescent, half, full, and back again.'],
    [/seasons|axis|tilt/i,'the seasons','Earth tilting as it goes around the Sun.','Seasons happen because Earth\u2019s axis is tilted. As Earth goes around the Sun over a year, the tilt points first toward the Sun, then away. When your half of Earth tilts toward the Sun, sunlight hits it more directly and days are longer — summer. Six months later it is winter.'],
    [/climate|weather/i,'weather vs climate','Weather is today; climate is the long pattern.','Weather is what the air is doing over hours or a few days — sunny, rainy, windy. Climate is the usual pattern of weather in a place over many years, like "hot dry summers and mild wet winters". Weather changes fast; climate is the long-term average.'],
    [/ecosystem|food chain|habitat/i,'ecosystems','Living things and their surroundings, connected.','An ecosystem is a community of living things (plants, animals, microbes) plus the non-living surroundings (water, air, soil, light) they interact with. A food chain shows who eats whom: plants make food from sunlight, herbivores eat plants, carnivores eat other animals.'],
    [/heart|blood|circulat/i,'the heart and blood','A pump sending blood all round your body.','Your heart is a muscular pump that pushes blood around your body. Blood carries oxygen and nutrients to every cell and carries waste away. It goes heart → arteries → tiny vessels → veins → back to the heart, in a never-ending loop called circulation.'],
    [/brain|nervous/i,'the brain','The control centre for thoughts and body.','Your brain is the body\u2019s control centre. It receives signals from your senses through nerves, decides what to do, and sends signals back to muscles. Different parts handle different jobs — vision, memory, movement, feelings — and sleep helps it sort and store what you learned.'],
    [/fraction|decimal|percent/i,'fractions, decimals and percents','Three ways to write parts of a whole.','A fraction means part of a whole: the top number (numerator) says how many parts you have, the bottom number (denominator) says how many equal parts the whole was cut into — so 3/4 means 3 parts out of 4. Percent means out of 100 (20% = 20/100 = 0.2 = 1/5). Decimals are another way to write the same parts.'],
    [/mean|average|median|mode/i,'mean, median and mode','Different ways to describe a typical number.','The mean (average) is add-them-all-up then divide by how many numbers there were. The median is the middle number when lined up in order. The mode is the number that appears most often. They can differ when one huge or tiny number pulls the mean away from the middle.'],
    [/prime number/i,'prime numbers','Numbers divisible only by 1 and themselves.','A prime number is a whole number bigger than 1 whose only factors are 1 and itself — it cannot be divided evenly by anything else. The first primes are 2, 3, 5, 7, 11, 13, 17 and 19. Remember 1 is not prime.'],
    [/triangle|angle|degree/i,'triangles and angles','Three sides; the angles inside always add to 180°.','A triangle is a flat shape with three straight sides and three corners (angles). The angles inside any triangle always add up to 180 degrees. An equilateral triangle has all sides and angles equal; a right-angled triangle has one 90-degree corner.'],
    [/area|perimeter|circle|circumference/i,'area and perimeter','Perimeter goes round; area fills the inside.','Perimeter is the distance all the way around a shape — add up the side lengths. Area is how much surface is inside it. For a rectangle, area = length × width. For a circle, area = π × radius × radius, and circumference (the round perimeter) = 2 × π × radius.'],
    [/democracy|government|vote|election/i,'democracy','Citizens choosing leaders by voting.','Democracy is a system of government where citizens choose their leaders by voting. People can stand for election, and everyone\u2019s vote counts, so the government is answerable to the people.'],
    [/continent|ocean|equator|hemisphere/i,'Earth\u2019s geography','Seven continents, five oceans, one equator.','Earth has seven continents (Africa, Antarctica, Asia, Europe, North America, Australia/Oceania, and South America) and five named oceans. The equator is an imaginary line around the middle of Earth dividing it into northern and southern halves; places near it get strong, direct sunlight all year.'],
    [/cpu|processor|ram|memory|storage/i,'how computers work','A chip that follows instructions very fast.','A CPU (central processing unit) is the main chip in a computer that carries out the instructions of programs — adding, comparing and deciding billions of times a second. RAM is fast short-term memory while the computer is on; storage (like an SSD) is the long-term saving place. An operating system like ⓩTECHNOLOGIES OS coordinates it all.'],
    [/code|coding|program|algorithm|variable|bug/i,'coding basics','Instructions a computer follows, step by step.','Code is instructions written in a language a computer can follow. An algorithm is the step-by-step plan; a variable is a named box that stores a value which can change; a loop repeats steps; a condition (if…) chooses. A bug is a mistake in the code — finding and fixing bugs is called debugging, and every coder does it.'],
    [/artificial intelligence|\bAI\b/i,'artificial intelligence','Software that learns patterns from examples.','Artificial intelligence (AI) is software that learns patterns from examples instead of following only fixed instructions. ⓩTECHNOLOGIES AI here is a small on-device helper built into this OS: it can sort, draft, explain and plan from the text you give it, privately on your device. ⓩAI is the separate builder for making apps and websites.'],
    [/interest|borrow|loan|budget|save money/i,'money basics','Spending less than you earn, and interest working for or against you.','Two money ideas help a lot: (1) a budget is a plan for money in versus money out, so outgoings stay below income; (2) interest is money paid for borrowing — or earned for saving. Simple interest = amount × rate × time. Borrowing at high interest makes things cost much more, which is why checking the total to repay matters.'],
    [/sleep|exercise|healthy|diet/i,'everyday health basics','Sleep, movement, food and water keep bodies working.','General basics that help most people: regular sleep (school-age kids usually need about 9–11 hours), daily movement you enjoy, a varied diet with fruit and vegetables, and enough water. This is general information only, not medical advice — for pain, illness or worries about your body, talk to a trusted adult, doctor or nurse.'],
    [/noun|verb|adjective|sentence|grammar/i,'words in sentences','Nouns name, verbs do, adjectives describe.','In grammar: a noun names a person, place or thing ("dog", "London"); a verb is an action or state ("runs", "is"); an adjective describes a noun ("big", "blue"); an adverb describes a verb ("quickly"). A sentence is a complete thought with a subject and a verb, usually ending with a full stop.'],
    [/story|narrative|character|setting|plot/i,'stories','Who, where, what happens, and how it ends.','A story usually has characters (who), a setting (where and when), and a plot (what happens — a problem or goal, things getting harder, then an ending). A good opening gives the reader someone to follow and a reason to keep reading.'],
    [/enzyme|microbe|bacteria|virus|cell/i,'cells and microbes','Tiny living units; some microbes cause illness.','A cell is the smallest unit of life — everything living is made of cells. Bacteria are single-celled living microbes, many harmless or helpful. Viruses are not made of cells; they must get inside a living cell to copy themselves, which is why they can make us ill. White blood cells help fight infections.'],
    [/rainbow|optics|refraction|prism/i,'rainbows','Sunlight split into colours by water drops.','A rainbow forms when sunlight passes through raindrops in the air. Each drop bends (refracts) the white sunlight and splits it into its colour spectrum, then reflects it back to your eyes. That is why rainbows appear opposite the Sun when it is shining and raining at once.'],
    [/fossil|evolution|extinct|dinosaur/i,'fossils and evolution','Traces of ancient life, and species changing over generations.','Fossils are traces or remains of living things from long ago, preserved in rock — bones, shells, footprints. Evolution is the idea that species change gradually over many generations as better-suited individuals survive and reproduce; fossils are evidence scientists use to piece that history together.'],
    [/map|scale|compass/i,'maps','A smaller drawing of a place, with direction and scale.','A map is a drawing of a place from above, made smaller by a scale (for example 1 cm on the map = 1 km in real life). Compasses use Earth\u2019s magnetism: the needle points to magnetic north. Symbols and a key explain what each drawing on the map means.'],
    [/volcano|mountain|rock cycle/i,'rocks and mountains','Earth\u2019s surface slowly built and worn down.','Rocks form three main ways: igneous (cooled from melted rock), sedimentary (layers squeezed together over time), and metamorphic (changed by heat and pressure). Mountains rise where Earth\u2019s plates push together, and wind, water and ice wear them down over millions of years.']
  ];

  const GLOSSARY={
    resilient:'able to recover quickly from difficulties; tough and flexible',
    persuade:'to convince someone to do or believe something',
    ancient:'very old; from long ago',
    abundant:'existing in large quantities; plenty',
    curious:'eager to learn or know something; asking questions',
    essential:'absolutely necessary; very important',
    fortunate:'lucky; having good luck',
    generous:'willing to give more than expected; kind in sharing',
    obscure:'not well known; hard to understand',
    precise:'exact and accurate',
    rapid:'very fast; quick',
    vivid:'bright and clear; full of life and colour',
    adequate:'enough for what is needed',
    bewildered:'confused and puzzled',
    consequence:'a result of a choice or action',
    magnificent:'extremely beautiful or impressive',
    mysterious:'hard to understand or explain; secretive',
    ordinary:'normal; not special or unusual',
    victory:'a win; beating an opponent',
    voyage:'a long journey, especially by sea'
  };

  const SELF=[
    [/\\bstore\\b|\\bshop\\b/i,'The Store lives inside ⓩTECHNOLOGIES OS: open the OS, then Store. It lists free official apps and games, free alternatives, PC Store picks like Roblox Studio (which install from their makers\u2019 own sites), and apps you publish from this device.'],
    [/publish|share (my|an?) (app|game|website)|put (it|my) online/i,'Publishing: make something in ⓩAI Builder or ⓩcode, open Publish in the OS, add a title and details, and tap Publish free. That saves it on this device and gives you a downloadable bundle you can host with a service like GitHub Pages. This static site cannot host files for you by itself — hosting needs an outside host.'],
    [/ⓩcode|\\bzcode\\b|code editor|edit (my )?code|insert (a )?file/i,'ⓩcode is the code editor in the OS. Open it from the OS (ⓩcode Studio). You can insert files into the project, insert a file at your cursor, use Find and Replace to edit existing code (it reads your code and edits in place, with Undo), open a saved project or an exported ZIP, then Run preview or Export ZIP.'],
    [/ⓩAI builder|builder|build (an?|me|a) (app|website|game)|make (an?|me) (app|website|game)/i,'ⓩAI (the builder) is different from me: ⓩAI builds apps, websites and games with you in ⓩAI Builder, then you refine them in ⓩcode. I — ⓩTECHNOLOGIES AI — am the everyday companion for questions, plans, drafts and sorting. Want to build? Open ⓩAI Builder in the OS and describe your idea there.'],
    [/gallery|photo album|my photos/i,'Gallery is inside ⓩTECHNOLOGIES OS (open the OS, then Gallery) — add photos and images there on this device. It is meant to live in the OS editions, not on the company website pages.'],
    [/\\bemail\\b|inbox|mailbox/i,'Honest email answer: the Email app in ⓩTECHNOLOGIES OS is still a preview — drafts stay in your browser and nothing is sent or received yet. Real ⓩTECHNOLOGIES email still needs the free domain (ztechnologies.eu.org was chosen) approved plus mail hosting and DNS connected. I will not pretend a preview is real email.'],
    [/\\bfiles\\b|my documents|notes app/i,'Files is inside ⓩTECHNOLOGIES OS: make and edit text files on this device, and use “Send to ⓩTECHNOLOGIES AI” to send a file\u2019s text to me for summarising or explaining.'],
    [/planner|calendar|task list|to[- ]do/i,'Planner and Tasks live in the OS: plan your days, and keep a task list. You can also tell me “add a task to buy milk” here in chat and I will add it for you.'],
    [/budget|money app|spending/i,'Budget is inside the OS: track money in and out by month and category on this device. You can send a budget review to me from Budget and I will explain the biggest categories.'],
    [/\\bgames?\\b|play/i,'Games live in the OS (open the OS, then Games) — there is a playable Dot Dash demo, and you can start making your own game with ⓩAI Builder or ⓩcode.'],
    [/settings|safety scan|permission/i,'Settings is inside the OS and includes a safety scan of this workspace. Device permissions for me (microphone, camera, location, clipboard, notifications) are off by default and only asked for when you tap a matching button after turning them on in AI settings. Core help never needs permission.'],
    [/install|add to (home|my) screen|download the os/i,'You can use ⓩTECHNOLOGIES OS straight from the one web link — no account or payment. On the OS home page there is an “Install this workspace” option to add it to your home screen where your browser supports it. Downloads and editions (web, ZIP, APK/AAB where available) are on the OS downloads page from the one OS link.'],
    [/sign[- ]?in|log ?in|account/i,'ⓩTECHNOLOGIES OS and this page need no account and no sign-in — everything here is free and stays on your device. Real email accounts are a separate, not-yet-live piece (see the Email answer).'],
    [/offline|internet|wifi|without (the )?internet/i,'The OS tools and I work offline on your device once the pages have loaded — chat, maths, plans, drafts and the built-in tools need no connection and nothing is uploaded. Pages and outside links (like Store listings on makers\u2019 sites) do need the internet.'],
    [/where|open|find|use (the )?(gallery|store|files|planner|budget|media|games|settings|email|publish|builder)/i,'Everything lives in the OS from the one OS link: open ⓩTECHNOLOGIES OS, then tap the app (Gallery, Store, Files, Planner, Budget, Media, Games, Settings, Email preview, Publish) or use ⓩAI Builder and ⓩcode. Tell me the app name and I will point you to the right place.'],
    [/this page|who are you|what are you|your name|separate page/i,'I am ⓩTECHNOLOGIES AI, and this is my own separate whole page inside ⓩTECHNOLOGIES OS — a full page just for chatting with me, reading memory, and pasting texts for me to understand. (ⓩAI is the builder; ⓩcode is the editor.) I work on-device from the text you type: no account, nothing uploaded.']
  ];

  const PHRASES={
    french:{hello:'Bonjour', 'thank you':'Merci', goodbye:'Au revoir', please:'S\u2019il vous pla\u00eet'},
    spanish:{hello:'Hola', 'thank you':'Gracias', goodbye:'Adios', please:'Por favor'},
    german:{hello:'Hallo', 'thank you':'Danke', goodbye:'Auf Wiedersehen', please:'Bitte'},
    italian:{hello:'Ciao', 'thank you':'Grazie', goodbye:'Arrivederci', please:'Per favore'}
  };

  function lev(a,b){
    if(a===b) return 0;
    const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
    let prev=[]; for(let j=0;j<=n;j++) prev[j]=j;
    for(let i=1;i<=m;i++){const cur=[i]; for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))} prev=cur;}
    return prev[n];
  }
  const EXTRA_KB=[
    [/mitosis|cell division|binary fission/i,'mitosis and cell division','One cell copies itself into two identical cells.','Mitosis is how a cell divides to make two genetically identical daughter cells. The DNA is copied first, then the cell splits: the chromosomes line up, separate to opposite ends, and the cell pinches in two. Mitosis is used for growth and for repairing damaged or worn-out cells, like new skin and blood cells.'],
    [/meiosis|sperm cells|egg cells|gametes?/i,'meiosis making sex cells','Halving the chromosome number so a baby can inherit half from each parent.','Meiosis is cell division that makes sex cells (sperm and egg cells) with HALF the usual number of chromosomes. When a sperm and egg join at fertilisation, the full number is restored in the baby. Meiosis also shuffles genes, which is why brothers and sisters look similar but not identical. Compared with mitosis: mitosis makes identical body cells for growth and repair; meiosis makes varied sex cells for reproduction.'],
    [/\bdna\b|gene|chromosome|hereditary|inherited trait/i,'DNA genes and chromosomes','Instructions for building you, written in chemical letters.','DNA is the instruction code inside almost every cell. It is made of two twisting strands with chemical letters A, C, G and T. A section of DNA is a gene — genes carry instructions for making proteins, which build and run your body. Traits like eye colour come from genes inherited from both parents, which is why siblings can look similar but not identical.'],
    [/nucleus|mitochondria|organelle|cell membrane|cytoplasm/i,'cell parts nucleus and mitochondria','Parts inside a cell each do a job.','Inside a cell, parts called organelles each have a job. The nucleus is the control centre holding the DNA instructions. Mitochondria release energy from food for the cell. The cell membrane controls what enters and leaves, and the cytoplasm is the jelly-like inside where most parts sit.'],
    [/atom|molecule|element\b|compound\b|periodic table/i,'atoms molecules and elements','Tiny building blocks everything is made of.','An atom is the smallest unit of an element — the tiny particle that still behaves like that element. Atoms join together to make molecules (two or more atoms bonded), and compounds are molecules made from different elements, like water. The periodic table lists every element, such as oxygen, iron and gold, each with a symbol like O, Fe and Au.'],
    [/solid liquid gas|states of matter|melting point|boiling point/i,'states of matter melting and boiling','Solid, liquid or gas — particles decide.','Matter usually comes as a solid (particles packed tightly), a liquid (particles can flow past each other) or a gas (particles spread out). Heating gives particles energy: solids melt into liquids, liquids boil into gases. Cooling reverses it — gases condense, liquids freeze. Changing state does not change the substance, only how its particles move.'],
    [/kinetic energy|potential energy|energy transfer|stores of energy/i,'energy stores and transfers','Energy moves and changes form, never vanishes.','Energy is the ability to do work or cause change. It can be stored — kinetic (moving), potential (stored, like a raised ball or stretched spring), chemical (in fuels and food), thermal (heat) and nuclear — and transferred as electricity, light, sound or heat. Energy is never created or destroyed, only moved or changed from one form to another.'],
    [/\bsun\b|daylight|\bstars?\b/i,'the Sun and stars','Giant balls of hot gas making light and heat.','The Sun is a star — a giant ball of very hot glowing gas. It makes energy by fusing hydrogen into helium in its core, and that energy travels to Earth as light and heat, which plants and weather systems depend on. Other stars are suns far away; they look tiny because they are so distant.'],
    [/eclipse/i,'eclipses','One body blocking light to another.','A solar eclipse happens when the Moon passes between the Sun and Earth, so the Moon’s shadow falls on part of Earth and the sky darkens for a few minutes. In a lunar eclipse, Earth passes between the Sun and the Moon, and Earth’s shadow makes the Moon look dim or reddish.'],
    [/\btides?\b|ebb and flow/i,'ocean tides','The Moon’s gravity pulling the seas.','Tides are the regular rise and fall of the sea. The Moon’s gravity pulls on Earth’s oceans, bulging the water toward the Moon — that bulge is high tide, and the opposite side of Earth bulges too. As Earth spins through these bulges, most coasts get roughly two high tides a day.'],
    [/\bfloat|buoyancy|sinking|sinks\b/i,'floating and buoyancy','Pushy water holding things up.','A thing floats when the water pushes up on it (buoyancy) at least as strongly as gravity pulls it down. Shape matters: a steel ship floats because its hollow shape pushes aside a lot of water and spreads its weight out. If the object pushes aside less water than it weighs, it sinks.'],
    [/aeroplane|airplane|wings.*lift|how.*planes/i,'how planes fly','Wings making lift from moving air.','A plane’s wings are shaped so air moves faster over the top than underneath, which lowers air pressure above the wing and creates lift pushing the plane up. Engines (jets or propellers) push the plane forward through the air, and the tail fins keep it pointing the right way. More lift than weight means it climbs.'],
    [/sky.*blue|blue.*sky/i,'why the sky is blue','Air scattering sunlight’s blue light.','Sunlight looks white but contains all colours. As it passes through air, tiny air molecules scatter short blue waves in every direction much more than other colours — this is Rayleigh scattering. That scattered blue light reaches your eyes from all over the sky, so the sky looks blue. At sunset the light travels through more air, the blue is scattered away, and reds and oranges remain.'],
    [/atmosphere|layers of air|air pressure/i,'the atmosphere','The blanket of air around Earth.','Earth’s atmosphere is the layer of gases trapped around the planet by gravity — mostly nitrogen and oxygen, plus water vapour and other gases. It thins with height, which is why mountaintops are hard to breathe on. The atmosphere gives us air to breathe, protects us from most harmful rays and burning space rocks, and traps some heat to keep Earth warm.'],
    [/climate change|global warming|greenhouse gas/i,'climate change and greenhouse gases','Gases trapping extra heat like a blanket.','Some gases in the atmosphere — greenhouse gases like carbon dioxide and methane — trap heat from the Sun instead of letting it all escape to space. Burning fossil fuels and cutting down forests adds more of these gases, thickening the blanket and warming the planet over time. That shifts weather patterns, melts ice and raises sea levels — this is climate change.'],
    [/fossil fuel|renewable energy|solar panel|wind turbine/i,'fossil fuels and renewables','Burned fuels versus energy that refills itself.','Fossil fuels — coal, oil and gas — formed from ancient living things and release lots of stored energy when burned, but they run out and pollute. Renewable sources refill naturally: sunlight (solar panels), wind (turbines), flowing water (hydroelectric) and Earth’s heat (geothermal). They make cleaner electricity without using anything up.'],
    [/\bsoil\b|topsoil|humus/i,'soil','Broken rock mixed with dead living stuff.','Soil is the loose layer on Earth’s surface made of weathered rock particles, water, air and humus (dead plants and animals). The dark, crumbly topsoil holds nutrients plants need to grow. Worms and microbes mix and improve soil, and roots help stop it washing away — which is why forests protect the ground beneath them.'],
    [/pollinat|\bflower\b|parts of a plant/i,'plant parts and pollination','Roots drink, leaves cook, flowers make seeds.','A plant’s roots anchor it and absorb water and minerals. The stem lifts leaves toward light and carries water up and food around. Leaves make food by photosynthesis. Flowers are the plant’s reproduction parts: pollination moves pollen from flower to flower (often carried by bees), then the flower can make seeds.'],
    [/immune|vaccin|antibod/i,'immune system and vaccines','Defences that learn germs and remember them.','Your immune system defends your body with white blood cells and antibodies that attack germs. After fighting an infection once, it remembers the germ’s pattern, so next time it responds faster — that is why you usually catch chickenpox only once. Vaccines safely train this memory by showing the immune system a harmless version or piece of a germ, so it is ready for the real one.'],
    [/skeleton|muscles|tendons|ligaments/i,'skeleton and muscles','A frame pulled by muscles.','Your skeleton is a frame of bones that supports your body, protects organs like your brain and heart, and makes blood cells inside its marrow. Muscles pull on bones through tendons to move you; ligaments connect bone to bone at joints. Bones and muscles work as a team of levers controlled by your nervous system.'],
    [/\bsenses|eyesight|hearing|taste buds/i,'your senses','Eyes, ears, nose, tongue and skin reporting in.','You sense the world through five main senses: sight (eyes react to light), hearing (ears pick up vibrations in air), smell (nose detects chemicals in the air), taste (taste buds on your tongue), and touch (receptors in skin feel pressure, temperature and pain). Your brain combines these signals instantly — which is why food tastes blander when you have a cold and cannot smell it.'],
    [/\bteeth\b|\btooth\b|dentist|cavities/i,'teeth','Hard choppers for biting and grinding.','Teeth are made of enamel — the hardest substance in your body — over dentine and a soft centre with nerves and blood. Different shapes do different jobs: flat incisors bite, pointy canines tear, and broad molars grind. Brushing with fluoride toothpaste removes plaque bacteria that cause cavities (holes), and dentists check teeth before small problems grow.'],
    [/vitamin|balanced diet|nutrients|carbohydrate/i,'food nutrients and balanced diet','Fuel, building blocks and protection on a plate.','Food provides nutrients your body uses: carbohydrates and fats for energy, proteins for growth and repair, vitamins and minerals in small amounts for health, plus water and fibre. A balanced diet mixes these in roughly right amounts — plenty of vegetables and fruit, starchy foods, some protein foods, dairy or alternatives, and not too much sugar, salt or fat.'],
    [/ancient egypt|pyramid|pharaoh|hieroglyph/i,'Ancient Egypt','Pyramids, pharaohs and the Nile.','Ancient Egypt was a civilisation along the Nile River in north-east Africa, famous for pyramids — giant tombs built for pharaohs (kings and queens) over 4,500 years ago. Egyptians wrote in picture symbols called hieroglyphs, farmed fertile land beside the yearly flooding Nile, and believed in life after death, which is why they preserved bodies as mummies.'],
    [/roman|ancient rome/i,'the Romans','Empire builders from Italy.','The Romans built a huge empire from Italy across Europe, North Africa and the Middle East. They were famous engineers: straight roads, aqueducts carrying water, baths and concrete buildings, many still standing. Roman Britain lasted about 400 years (from AD 43). Latin, the Roman language, gave roots to languages like French, Spanish and Italian — and many English words.'],
    [/viking/i,'the Vikings','Sea-going explorers and traders from Scandinavia.','The Vikings came from Scandinavia (modern Norway, Sweden and Denmark). After the famous 793 raid on Lindisfarne, they traded, settled and explored widely by longship — reaching Iceland, Greenland and even North America. Many Vikings were farmers and traders, not just raiders, and their Norse myths (Thor, Odin and Loki) still influence stories today.'],
    [/stone age|prehistoric|ice age/i,'the Stone Age','Before writing: stone tools and hunter-gatherers.','The Stone Age is the long period before written records when people made tools from stone, wood and bone. Early humans hunted animals, gathered plants and lived in small wandering groups. Later Stone Age people farmed, made pottery and built monuments like Stonehenge. We learn about them from tools, bones, cave paintings and fossils — writing had not been invented yet.'],
    [/world war/i,'the World Wars','Two global wars in the 1900s changed the world.','World War I (1914–1918) and World War II (1939–1945) were fought across much of the world. In WWII, Britain’s cities were bombed during the Blitz, the Holocaust murdered millions of Jewish people and others, and the war ended in 1945 when Germany surrendered in May and Japan in September. After the wars, organisations like the United Nations were created to try to prevent future world wars.'],
    [/\bbc\b|before christ|anno domini|\bcentury\b/i,'BC AD and centuries','Counting years backwards and forwards.','Historians label years BC (before Christ) counting backwards — 100 BC is earlier than 50 BC — and AD (anno domini) counting forwards from year 1. Many books now write BCE and CE instead. A century is 100 years: the 1900s (1901–2000) are the 20th century, and we are currently in the 21st century. There was no year 0.'],
    [/desert|rainforest|jungle|grassland|savanna|tundra/i,'deserts rainforests and other biomes','Climate zones with matching plants and animals.','A biome is a huge area with a typical climate and matching living things. Deserts are dry (little rain) with cacti and animals that store water. Rainforests are hot and wet all year, packed with tall trees and species. Grasslands have few trees, and the tundra near the poles is freezing with low plants growing in the brief summer.'],
    [/glacier|waterfall/i,'glaciers and rivers','Slow ice and flowing water reshaping land.','A glacier is a huge, slow-moving river of ice that can carve valleys and carry rocks as it grinds downhill. Rivers shape land too: they erode banks and beds, carry sediment downstream, and deposit it as floodplains and deltas where the river slows. Waterfalls form where a river drops over a hard ledge.'],
    [/latitude|longitude|grid reference/i,'latitude and longitude','Invisible lines making a global grid.','Latitude lines run east–west around Earth measuring distance north or south of the equator (0° to 90° at the poles). Longitude lines run north–south meeting at the poles, measured east or west from Greenwich, London (0°). Together they form a grid so every place on Earth has exact coordinates.'],
    [/qr code|barcode|bar code/i,'QR codes and barcodes','Black-and-white squares storing information.','A barcode stores a number as black stripes that a scanner reads with light. A QR code (Quick Response) stores much more — like a web link or text — in a two-dimensional square pattern that phone cameras can read even if part of it is damaged. That is why QR codes appear for menus, tickets and payment links.'],
    [/online safety|stay safe online|stranger online|password safety/i,'staying safe online','Guard passwords, check senders, tell a trusted adult.','Staying safe online: never share passwords or codes with anyone (real companies never ask), keep profiles private, and do not accept friend requests or meet people you only know online. Check who sent a message before tapping links, and tell a trusted adult if someone makes you feel uncomfortable, sends anything upsetting, or tries to keep secrets.'],
    [/hardware|software/i,'hardware and software','The parts you can touch, and the instructions you can’t.','Hardware is the physical parts of a computer you can touch: screen, keyboard, chip, storage drive and battery. Software is the instructions and programs that run on that hardware: the operating system (like ⓩTECHNOLOGIES OS), apps and games. Hardware without software does nothing; software needs hardware to run on.'],
    [/loop|function|debug|if statement/i,'loops functions and debugging','Repeating, naming and fixing code chunks.','A loop repeats instructions while a condition stays true, so the computer does the boring repetitions. A function is a named chunk of code you can run again and again with different inputs. An if condition chooses which instructions run. A bug is a mistake in code, and debugging means finding and fixing it — checking outputs step by step usually finds it faster than staring.'],
    [/\bhtml\b|webpage|web page/i,'how web pages work','HTML structure, CSS looks, JavaScript behaviour.','A web page is usually built from three layers: HTML gives the content structure (headings, paragraphs, links), CSS controls how it looks (colours, layout, fonts), and JavaScript adds behaviour (buttons that react, games, calculations). Your browser downloads these files, builds the page, and runs the JavaScript on your device. ⓩcode edits all three layers.'],
    [/\bvat\b|sales tax|income tax/i,'tax and VAT','Money collected to pay for public services.','Tax is money collected by governments to pay for shared things like roads, schools and hospitals. VAT (value added tax in the UK and Europe) is charged as a percentage added on top of many prices — so a £20 item with 20% VAT costs £24, if the price does not already include VAT. Income tax is taken from earnings. When you calculate a price with VAT, check whether the price already includes it.'],
    [/series circuit|parallel circuit/i,'series and parallel circuits','One loop or many branches for electricity.','In a series circuit every component sits in a single loop: if one bulb breaks, the whole circuit stops, and they share the voltage. In a parallel circuit components sit on separate branches, each getting the full voltage — if one branch breaks, the others keep working. House wiring uses parallel circuits so lamps work independently.'],
    [/reflection|\bmirror/i,'reflection and mirrors','Light bouncing straight back.','Reflection is light bouncing off a surface. Flat mirrors reflect light in a predictable way: rays hit the mirror and bounce off at the same angle, so you see a reversed image. Shiny smooth surfaces reflect neatly; rough surfaces scatter light in all directions, which is why frosted glass looks blurry.'],
    [/mantle|layers of.*earth|core of.*earth|\bcrust\b/i,'Earth’s layers','Crust, mantle and core like a boiled egg.','Earth has layers like a boiled egg: a thin, brittle crust where we live; a thick mantle of hot rock that slowly moves and drives plate motion; and a core of iron and nickel — solid inside, molten outside. The molten outer core’s movement generates Earth’s magnetic field, which compasses detect.'],
    [/galaxy|universe|constellation|milky way|nebula/i,'galaxies and the universe','Stars grouped in giant swirls; everything that exists.','A galaxy is a huge group of stars, gas and dust held together by gravity — our Milky Way has hundreds of billions of stars. The universe is everything that exists: all galaxies, stars, planets, space and time expanding from the Big Bang about 13.8 billion years ago. Constellations are patterns of stars we draw on the sky; they are not physically connected.'],
    [/satellite|rocket|space station|\borbit\b/i,'satellites and orbits','Falling around Earth forever.','An object in orbit is constantly falling toward Earth but moving sideways so fast that it keeps missing the ground, circling forever. Satellites use this to stay above Earth for photos, weather tracking, TV and GPS navigation. Rockets provide the speed needed to reach orbit — GPS works because satellites carry precise clocks and radio signals your phone compares.'],
    [/\bspeed\b|velocity/i,'speed distance time','Speed = distance ÷ time.','Speed tells you how fast something travels: speed = distance ÷ time. If you travel 120 miles in 3 hours, your average speed is 120 ÷ 3 = 40 miles per hour. Rearranged: distance = speed × time, and time = distance ÷ speed. Keep units matching (miles with hours gives mph; kilometres with hours gives km/h).'],
    [/\bratio\b|proportion/i,'ratio and proportion','Comparing amounts by division.','A ratio compares amounts: 3:2 means 3 parts to every 2 parts, 5 parts in total. To share £40 in ratio 3:2, each part is £40 ÷ 5 = £8, so the shares are £24 and £16. Proportion means amounts scaling together — if 4 pens cost £2, 10 pens cost £2 × (10 ÷ 4) = £5 at the same rate.'],
    [/metaphor|simile|personification|figurative/i,'metaphors similes and personification','Saying one thing as if it were another.','A metaphor says something is something else to explain it: “time is a river”. A simile compares using like or as: “as busy as a bee”. Personification gives human actions to non-humans: “the wind whispered”. These images make writing vivid and help readers feel what you mean, not just understand it.'],
    [/punctuation|apostrophe|full stop|capital letter/i,'punctuation','Marks that make writing clear.','Punctuation guides the reader. Capital letters start sentences and name specific people and places. Full stops end sentences. Commas separate items in lists and pauses. Apostrophes show possession (Sam’s ball) or missing letters (don’t) — but the word its meaning “belonging to it” has no apostrophe. Question marks end questions and exclamation marks add strong feeling.']
  ];

  function kbFor(text){
    for(const e of KB.concat(EXTRA_KB)){ if(e[0].test(text)) return e; }
    const toks=[...new Set(words(text))];
    let best=null,bestScore=0;
    for(const e of KB.concat(EXTRA_KB)){
      const keys=words(e[1]);
      let score=0;
      for(const t of toks){ for(const k of keys){ if(t===k) score+=2; else if(t.length>=5&&k.length>=5&&lev(t,k)<=2) score+=1.5; else if(t.length>=4&&k.length>=4&&lev(t,k)<=1) score+=1; } }
      if(score>bestScore){bestScore=score;best=e;}
    }
    return bestScore>=1.5?best:null;
  }
  function fmtNum(n){if(!Number.isFinite(n))return null;const r=Math.round(n*10000)/10000;return Number.isInteger(r)?String(r):String(r)}
  function evalMath(expr){
    let s=String(expr).toLowerCase()
      .replace(/,/g,'').replace(/\u00d7|x(?=[\d.(])/g,'*').replace(/\u00f7/g,'/')
      .replace(/\bdivided by\b/g,'/').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-')
      .replace(/\btimes\b/g,'*').replace(/\bspaces?\b/g,' ');
    const root=s.match(/square root of\s*(-?\d+(?:\.\d+)?)/);
    if(root) return Math.sqrt(parseFloat(root[1]));
    const pct=s.match(/(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)/);
    if(pct) return parseFloat(pct[1])/100*parseFloat(pct[2]);
    const sq=s.match(/(-?\d+(?:\.\d+)?)\s*(?:squared|\^?\s*2\b|\u00b2)/);
    if(sq && !/[-+*/^]/.test(s.replace(sq[0],''))) return Math.pow(parseFloat(sq[1]),2);
    s=s.replace(/\^|\u00b2/g,'**').replace(/%/g,'/100');
    if(!/^[\d\s.+\-*/()]+$/.test(s)||!/\d/.test(s)) return null;
    const tokens=s.match(/\d+(?:\.\d+)?|\*\*|[+\-*/()]/g); if(!tokens) return null;
    let pos=0;
    function peek(){return tokens[pos]}
    function parseExpr(){let v=parseTerm();while(peek()==='+'||peek()==='-'){const op=tokens[pos++];const r=parseTerm();v=op==='+'?v+r:v-r}return v}
    function parseTerm(){let v=parsePow();while(peek()==='*'||peek()==='/'){const op=tokens[pos++];const r=parsePow();if(op==='/'&&r===0)throw new Error('div0');v=op==='*'?v*r:v/r}return v}
    function parsePow(){let v=parseAtom();if(peek()==='**'){pos++;const r=parsePow();v=Math.pow(v,r)}return v}
    function parseAtom(){const t=tokens[pos++]; if(t==='('){const v=parseExpr();if(tokens[pos++]!==')')throw new Error('bracket');return v} if(t==='-')return -parseAtom(); if(t==='+')return parseAtom(); const n=parseFloat(t); if(!Number.isFinite(n))throw new Error('num'); return n;}
    try{const v=parseExpr(); if(pos!==tokens.length) return null; return v;}catch{return null}
  }
  function topicOf(text){
    const stop=new Set('tell me about explain what is define please simply about the a an of for and help homework school subject topic learn understand make plan study revise quiz test'.split(' '));
    const all=String(text).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!stop.has(w));
    return all.slice(0,5).join(' ')||'that topic';
  }
  function shorten(text){
    const ss=sentences(text); if(ss.length>2) return ss.slice(0,2).join(' ');
    return text.length>220?text.slice(0,220).trim()+'\u2026':text;
  }
  function parseDateText(s){
    s=String(s).trim().replace(/[?.,]+$/,'');
    let m=s.match(/(\d{4})-(\d{2})-(\d{2})/);
    if(m) return new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
    m=s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+(\d{4}))?/i);
    if(m){const months={january:0,february:1,march:2,april:3,may:4,june:5,july:6,august:7,september:8,october:9,november:10,december:11};const y=m[3]?+m[3]:new Date().getFullYear();return new Date(Date.UTC(y,months[m[2].toLowerCase()],+m[1]));}
    m=s.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?/i);
    if(m){const months={january:0,february:1,march:2,april:3,may:4,june:5,july:6,august:7,september:8,october:9,november:10,december:11};const y=m[3]?+m[3]:new Date().getFullYear();return new Date(Date.UTC(y,months[m[1].toLowerCase()],+m[2]));}
    return null;
  }
  function dayName(d){return d.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})}
  function tryConversion(text){
    const lower=text.toLowerCase();
    const pairs=[
      [/(\d+(?:\.\d+)?)\s*(?:kilomet(?:er|re)s?|km)\b.*\b(?:mile|miles)\b/,1,'kilometres = miles',0.621371],
      [/(\d+(?:\.\d+)?)\s*(?:miles?|mi)\b.*\b(?:kilomet(?:er|re)s?|km)\b/,1,'miles = kilometres',1.60934],
      [/(\d+(?:\.\d+)?)\s*(?:kilograms?|kg)\b.*\b(?:pounds?|lbs?)\b/,1,'kilograms = pounds',2.20462],
      [/(\d+(?:\.\d+)?)\s*(?:pounds?|lbs?)\b.*\b(?:kilograms?|kg)\b/,1,'pounds = kilograms',0.453592],
      [/(\d+(?:\.\d+)?)\s*(?:met(?:er|re)s?|m)\b.*\b(?:feet|foot|ft)\b/,1,'metres = feet',3.28084],
      [/(\d+(?:\.\d+)?)\s*(?:feet|foot|ft)\b.*\b(?:met(?:er|re)s?|m)\b/,1,'feet = metres',0.3048],
      [/(\d+(?:\.\d+)?)\s*(?:centimet(?:er|re)s?|cm)\b.*\b(?:inch|inches|in)\b/,1,'centimetres = inches',0.393701],
      [/(\d+(?:\.\d+)?)\s*(?:inch|inches|in)\b.*\b(?:centimet(?:er|re)s?|cm)\b/,1,'inches = centimetres',2.54],
      [/(\d+(?:\.\d+)?)\s*(?:litres?|liters?|l)\b.*\b(?:gallons?)\b/,1,'litres = US gallons',0.264172],
      [/(\d+(?:\.\d+)?)\s*(?:gallons?)\b.*\b(?:litres?|liters?|l)\b/,1,'US gallons = litres',3.78541],
      [/(\d+(?:\.\d+)?)\s*(?:kilograms?|kg)\b.*\bstones?\b/,1,'kilograms = stone',0.157473],
      [/(\d+(?:\.\d+)?)\s*(?:stones?|st)\b.*\b(?:kilograms?|kg)\b/,1,'stone = kilograms',6.35029],
      [/(\d+(?:\.\d+)?)\s*(?:grams?|g)\b.*\b(?:ounces?|oz)\b/,1,'grams = ounces',0.03527396],
      [/(\d+(?:\.\d+)?)\s*(?:ounces?|oz)\b.*\b(?:grams?|g)\b/,1,'ounces = grams',28.349523],
      [/(\d+(?:\.\d+)?)\s*(?:kilomet(?:er|re)s?|km)\b.*\b(?:met(?:er|re)s?|m)\b/,1,'kilometres = metres',1000],
      [/(\d+(?:\.\d+)?)\s*(?:met(?:er|re)s?|m)\b.*\b(?:centimet(?:er|re)s?|cm)\b/,1,'metres = centimetres',100],
      [/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b.*\b(?:minutes?|mins?)\b/,1,'hours = minutes',60],
      [/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?)\b.*\b(?:seconds?|secs?)\b/,1,'minutes = seconds',60],
      [/(\d+(?:\.\d+)?)\s*(?:litres?|liters?)\b.*\b(?:millilit(?:er|re)s?|ml)\b/,1,'litres = millilitres',1000],
      [/(\d+(?:\.\d+)?)\s*(?:weeks?)\b.*\b(?:days?)\b/,1,'weeks = days',7],
    ];
    if(/celsius|fahrenheit/i.test(lower)){
      const c=lower.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:celsius|centigrade|°c|c\b)/);
      const f=lower.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:fahrenheit|°f|f\b)/);
      if(c&&/fahrenheit/.test(lower)) return c[1]+'°C = '+fmtNum(parseFloat(c[1])*9/5+32)+'°F. (Formula: ×9/5 then +32.)';
      if(f&&/celsius|centigrade/.test(lower)) return f[1]+'°F = '+fmtNum((parseFloat(f[1])-32)*5/9)+'°C. (Formula: −32 then ×5/9.)';
    }
    {
      const canon=u=>/mile/.test(u)?'miles':/kilomet|km/.test(u)?'kilometres':/stone/.test(u)?'stone':/kilogram|kg/.test(u)?'kilograms':/gram/.test(u)?'grams':/pound|lb/.test(u)?'pounds':/ounce|oz/.test(u)?'ounces':/feet|foot|ft/.test(u)?'feet':/millilit|ml/.test(u)?'millilitres':/centimet|cm/.test(u)?'centimetres':/inch/.test(u)?'inches':/gallon/.test(u)?'US gallons':/litre|liter/.test(u)?'litres':/hour|hr/.test(u)?'hours':/minute|min/.test(u)?'minutes':/second|sec/.test(u)?'seconds':/week/.test(u)?'weeks':/day/.test(u)?'days':/met(?:er|re)/.test(u)?'metres':null;
      const base=[['kilometres','miles',0.621371],['kilograms','pounds',2.20462],['metres','feet',3.28084],['centimetres','inches',0.393701],['litres','US gallons',0.264172],['kilograms','stone',0.157473],['grams','ounces',0.03527396],['kilometres','metres',1000],['metres','centimetres',100],['hours','minutes',60],['minutes','seconds',60],['weeks','days',7],['litres','millilitres',1000],['pounds','ounces',16]];
      const rm=text.toLowerCase().match(/how many\s+([a-z]+)\s+(?:is|in|are|does)?\s*(\d+(?:\.\d+)?)\s*([a-z]+)/i);
      if(rm){const tgt=canon(rm[1]),src=canon(rm[3]);let f=null;for(const b of base){if(b[0]===src&&b[1]===tgt)f=b[2];if(b[0]===tgt&&b[1]===src)f=1/b[2];}if(f!==null&&src&&tgt) return rm[2]+' '+src+' = '+fmtNum(parseFloat(rm[2])*f)+' '+tgt+'. (I converted that on your device \u2014 double-check for exact work.)';}
    }
    for(const [re,,label,factor] of pairs){
      const m=lower.match(re);
      if(m){const v=parseFloat(m[1]);return m[1]+' '+label.split(' = ')[0]+' = '+fmtNum(v*factor)+' '+label.split(' = ')[1]+'. (I converted that on your device — double-check for exact work.)';}
    }
    return null;
  }
  function getMem(){const mm=load('aiMemory',{});return mm&&typeof mm==='object'&&!Array.isArray(mm)?mm:{}}
  function setMem(mm){save('aiMemory',mm);refreshMemoryUI();}
  function getHistory(){const h=load('aiChat',[]);return Array.isArray(h)?h.filter(x=>x&&(x.role==='user'||x.role==='assistant')&&typeof x.text==='string'):[]}
  let history=getHistory(), lastUserText='', lastAssistantText='', lastTopic='', lastResult='';
  let pendingQuiz=null;
  function sourceText(){
    const fromPaste=(pasteInput&&pasteInput.value.trim())||'';
    return (lastResult&&lastResult.length>=8?lastResult:'')||fromPaste||lastAssistantText||lastUserText||'';
  }
  function toolReply(task,text){
    const r=task==='summarize'?summarize(text):task==='plan'?makePlan(text):task==='explain'?explainText(text):task==='improve'?improve(text):task==='sort'?sortTexts(text):task==='draft'?draftMessage(text):task==='safety'?checkSafety(text):extract(text);
    lastResult=r;
    const short=r.length>1400?r.slice(0,1400).trim()+'\n\u2026(the full result is in my last answer — ask me to make it shorter or turn it into a plan.)':r;
    return short;
  }
  function rememberSentence(text){
    const mem=getMem(); if(!Array.isArray(mem.facts)) mem.facts=[];
    const fact=String(text).trim().replace(/\.$/,'');
    if(!mem.facts.some(f=>String(f).toLowerCase()===fact.toLowerCase())) mem.facts.push(fact.slice(0,240));
    if(mem.facts.length>40) mem.facts=mem.facts.slice(-40);
    setMem(mem); return mem;
  }
  function recallText(){
    const mem=getMem(); const lines=[];
    if(mem.name) lines.push('Your name: '+mem.name);
    if(mem.like) lines.push('You like: '+mem.like);
    if(mem.favourite) lines.push('Your favourite: '+mem.favourite);
    if(mem.age) lines.push('Age: '+mem.age);
    if(mem.schoolYear) lines.push('School year: '+mem.schoolYear);
    if(Array.isArray(mem.facts)) for(const f of mem.facts) lines.push('- '+f);
    return lines.length?('Here is what I remember on this device:\n'+lines.join('\n')):'I have not saved anything about you yet. Say "my name is \u2026", "I like \u2026" or "remember that \u2026" and I will keep it on this device.';
  }
  function daysStudyPlan(topic,whenText){
    const when=whenText?(' by '+whenText):'';
    return 'Let\u2019s make a quick study plan for "'+topic+'"'+when+':\n\n1) Read your notes once and underline the key words.\n2) Say the main idea out loud in your own words, twice.\n3) Turn 3 facts into questions and test yourself — say "quiz me on '+topic+'" and I will quiz you if I know the topic.\n4) Take a 5-minute break, then test yourself again.\n5) Finish with a one-sentence summary.\n\nPaste your notes in "Understand a text" below and tap Summarise if you want them squeezed down first.';
  }
  function think(raw){
    const text=String(raw).trim();
    const lower=text.toLowerCase();
    const mem=getMem();
    const name=mem.name||'';
    const hi=name?('Hi '+name+'! '):'Hi! ';
    let m;
    // teach / recall memory (before everything else, so "remember that\u2026" always lands)
    if(/what (?:do you|have you|did you) remember|what did i tell you|recall/i.test(lower)){
      const about=text.match(/about\s+(.+?)\??$/i);
      if(about&&!/^what /.test(about[1].toLowerCase())){
        const q=about[1].trim().toLowerCase();
        const facts=(Array.isArray(mem.facts)?mem.facts:[]).filter(f=>String(f).toLowerCase().includes(q.split(' ').slice(-2).join(' '))||q.includes(String(f).toLowerCase().split(' ').slice(-2).join(' ')));
        if(facts.length) return 'You told me:\n'+facts.map(f=>'- '+f).join('\n');
      }
      return recallText();
    }
    m=text.match(/remember\s+(?:that\s+)?(.+)/i);
    if(m&&m[1].trim().length>=4){
      rememberSentence(m[1].trim());
      return 'Got it \u2014 I\u2019ll remember that: "'+m[1].trim().replace(/\.$/,'')+'". It is saved on this device only. Ask "what do you remember?" any time.';
    }
    m=text.match(/\bmy name is\s+([A-Za-z][A-Za-z'-]{1,30})/i)||text.match(/\bcall me\s+([A-Za-z][A-Za-z'-]{1,30})/i);
    if(m){mem.name=m[1];setMem(mem);return 'Nice to meet you, '+m[1]+'! I\u2019ll remember that on this device. Ask me maths, explanations, plans or drafts \u2014 or paste a text below and tell me to sort, summarise or check it.'}
    if(/\bwhat(?:['\u2019]s| is) my name/i.test(lower)) return name?('Your name is '+name+' \u2014 you told me earlier, and I remembered it on this device.'):'You have not told me your name yet. Say "my name is \u2026" and I will remember it.';
    m=text.match(/\bmy favou?rite (?:colour|color|food|thing|book|game|subject|song|animal) is\s+([^.,\n]{2,40})/i);
    if(m){mem.favourite=m[1].trim();setMem(mem);rememberSentence('Favourite: '+mem.favourite);return 'Got it \u2014 I\u2019ll remember your favourite is '+mem.favourite+'.';}
    m=text.match(/\bi (?:really )?(?:like|love|prefer)\s+([^.,\n]{2,40})/i)||text.match(/\bremember\s+(?:that\s+)?i (?:like|love)\s+([^.,\n]{2,40})/i);
    if(m&&!/^(?:like|to|it|that)$/i.test(m[1].trim())){mem.like=m[1].trim();setMem(mem);return 'Got it \u2014 I\u2019ll remember that you like '+mem.like+'. I can use that when we brainstorm ideas or plan things.'}
    if(/what do i like/i.test(lower)) return mem.like?('You told me you like '+mem.like+'.'):'You have not told me what you like yet. Say "I like \u2026" and I will remember.';
    m=text.match(/\bmy (?:dog|cat|pet|school|teacher|friend|brother|sister|birthday|address|hometown|home (?:town|city))[^.]{0,40}? is\s+([^.,\n]{2,60})/i);
    if(m){rememberSentence(text.replace(/^please\s+/i,''));return 'Saved: "'+text.replace(/\.$/,'')+'". Ask "what do you remember?" any time.'}

    // quiz grading: if I asked a true/false question, grade the reply
    if(pendingQuiz){
      const ans=lower.replace(/[^a-z ]/g,' ').trim();
      const saidTrue=/\b(true|yes|correct)\b/.test(ans), saidFalse=/\b(false|no)\b/.test(ans);
      const kwHit=(pendingQuiz.keywords||[]).some(k=>k&&ans.includes(k));
      if(saidTrue||saidFalse||kwHit){
        const correct=saidTrue?pendingQuiz.answer===true:saidFalse?pendingQuiz.answer===false:kwHit;
        const q=pendingQuiz; pendingQuiz=null;
        return (correct?'Correct — well done! ':'Not quite. ')+q.explain+'\n\nWant another? Say "quiz me again" or "quiz me on '+q.topic+'".';
      }
      if(!/quiz|test me/i.test(lower)) pendingQuiz=null; // new question: drop the pending quiz and answer properly
    }

    // forget specific remembered things
    m=text.match(/forget\s+(?:that\s+|about\s+)?(.+?)\s*\??$/i);
    if(m&&m[1].trim().length>=2&&!/^(how|what|when)/i.test(m[1].trim())){
      const phrase=m[1].trim().replace(/\.$/,''); const lp=phrase.toLowerCase();
      const mm2=getMem(); if(!Array.isArray(mm2.facts)) mm2.facts=[];
      let what='';
      if(/\b(everything|all|memory)\b/i.test(lp)){ save('aiMemory',{}); refreshMemoryUI(); return 'Done — I have forgotten everything you told me on this device. Say "my name is …" any time to start again.'; }
      if(/\bmy name\b/i.test(lp)&&mm2.name){ what='your name ('+mm2.name+')'; delete mm2.name; }
      if(/\bi like\b|what i like/i.test(lp)&&mm2.like){ what='what you like ('+mm2.like+')'; delete mm2.like; }
      if(/\bfavou?rite\b/i.test(lp)&&mm2.favourite){ what='your favourite ('+mm2.favourite+')'; delete mm2.favourite; }
      if(/\bage\b/i.test(lp)&&mm2.age){ what='your age ('+mm2.age+')'; delete mm2.age; }
      if(/\bschool year\b|\byear group\b/i.test(lp)&&mm2.schoolYear){ what='your school year ('+mm2.schoolYear+')'; delete mm2.schoolYear; }
      const before=mm2.facts.length;
      const needle=lp.replace(/^(that|my|i)\s+/,'').trim();
      const tail=needle.split(/\s+/).slice(-2).join(' ');
      mm2.facts=mm2.facts.filter(f=>{const lf=String(f).toLowerCase(); return !lf.includes(needle)&&!(tail&&lf.includes(tail));});
      if(!what&&mm2.facts.length<before){ what='that fact'; }
      if(what||mm2.facts.length<before){ setMem(mm2); return 'Done — forgotten: '+what+'. Ask "what do you remember?" to check what is left.'; }
      return 'I cannot find "'+phrase+'" in what I remember. Ask "what do you remember?" and I will show you the list.';
    }

    // age and school year memory
    m=text.match(/\bi\s*(?:am|'m|’m)\s+(\d{1,3})\s+(?:years?\s*old|yo\b)/i)||text.match(/^(?:i am|i'm|im)\s+(\d{1,3})$/i);
    if(m&&!/how old (?:will|would)/i.test(lower)){ const mm3=getMem(); mm3.age=+m[1]; setMem(mm3); const yr=new Date().getFullYear(); return 'Thanks — I’ll remember you are '+m[1]+' (so born around '+(yr-+m[1]-1)+' or '+(yr-+m[1])+', depending on your birthday). That helps me pitch explanations at the right level. Say "forget my age" to remove it.'; }
    m=text.match(/\bi\s*(?:am|'m|’m)\s+in\s+(?:year\s*)?(\d{1,2})\b/i)||text.match(/\bmy school year is\s+(\d{1,2})\b/i);
    if(m){ const mm4=getMem(); mm4.schoolYear=+m[1]; setMem(mm4); return 'Got it — I’ll remember you are in year '+m[1]+'. Work for that year level can guide how I explain things. Say "forget my school year" to remove it.'; }

    // follow-ups that use the conversation so far
    const src=sourceText();
    if(/\b(make (?:it |that )?shorter|shorten (?:it|that)|more briefly)\b/i.test(lower)){
      if(!src) return hi+'Of course \u2014 but I need something to shorten first. Paste a text below or ask me a question, then say "make it shorter".';
      return 'Shorter version:\n\n'+shorten(src);
    }
    if(/\b(make (?:it |that )?(?:simpler|more simple)|explain (?:it|that) (?:more )?simply|in simple words|for a (?:10|ten)[ -]year[- ]old|for (?:a )?kid)\b/i.test(lower)){
      const topic=(lastTopic&&!/^(it|that|this)$/i.test(text.match(/explain\s+(.+?)(?:\s+simply|\??$)/i)?.[1]||lastTopic))?lastTopic:(text.match(/explain\s+(.+?)(?:\s+(?:simply|in simple words)|\??$)/i)?.[1]||lastTopic||'');
      const entry=topic?kbFor(topic):null;
      if(entry){lastTopic=entry[1];return 'Simply put ('+entry[1]+'): '+entry[2]+'\n\n'+sentences(entry[3])[0]+'\n\nWant the normal version? Say "explain '+entry[1]+' in detail".';}
      if(src&&src.length>=20){lastResult=toolReply('explain',src);return 'Here is that explained simply:\n\n'+shorten(src);}
      return hi+'Tell me the topic \u2014 for example "explain gravity simply" \u2014 and I will put it in plain words.';
    }
    if(/\b(explain|describe) (?:it|that|this)(?:\s+more|\s+in detail|\s+again)?\b|\bmore detail\b|\bgo deeper\b/i.test(lower)&&!/^explain\s+\w+\s+simply/i.test(lower)){
      const topic=lastTopic||topicOf(src||text);
      const entry=topic?kbFor(topic):null;
      if(entry){
        lastTopic=entry[1];
        const deep=sentences(entry[3]).slice(0,4).map((s,i)=>'- '+s).join('\n');
        return 'More detail on '+entry[1]+':\n\n'+entry[3]+'\n\nKey points:\n'+deep+(lower.includes('kid')||lower.includes('10')?'\n\nKid version: '+entry[2]:'');
      }
      if(src){lastResult=toolReply('explain',src);return lastResult;}
      return hi+'Explain what exactly? Give me a topic like "explain volcanoes in detail", or paste text below first.';
    }
    if(/\bturn (?:that|it) into a plan\b|\bmake (?:a )?plan from (?:that|it)\b/i.test(lower)){
      if(!src) return 'Paste the text in "Understand a text" below first, then I will turn it into a plan.';
      lastResult=toolReply('plan',src); return lastResult;
    }
    if(/\bmake tasks? from (?:that|it)\b|\bsave (?:that|it) as tasks?\b/i.test(lower)){
      if(!src) return 'I need something first \u2014 paste text below, or ask for a plan, then say "make tasks from that".';
      const lines=src.split('\n').map(cleanLine).filter(s=>s.length>=4).slice(0,8);
      let tasks=load('tasks',[]);if(!Array.isArray(tasks))tasks=[];
      const ex=new Set(tasks.map(t=>typeof t==='string'?t:t&&t.text).filter(Boolean).map(s=>String(s).toLowerCase()));
      let added=0;for(const line of lines){if(!ex.has(line.toLowerCase())){tasks.push({text:line.slice(0,160),done:false});ex.add(line.toLowerCase());added++}}
      save('tasks',tasks);
      return 'Done \u2014 I saved '+added+' task'+(added===1?'':'s')+' from that to your Task list in the OS.';
    }
    if(/\bdraft a message from (?:that|it)\b/i.test(lower)){
      if(!src) return 'Paste the text or points below first, then say "draft a message from that".';
      lastResult=toolReply('draft',src); return lastResult;
    }
    if(/\b(summari[sz]e|sum up) (?:that|it|this)\b/i.test(lower)){
      if(!src) return 'Paste the text in "Understand a text" below first, then ask me to summarise it.';
      lastResult=toolReply('summarize',src); return 'Summary:\n\n'+lastResult;
    }
    if(/^(yes|yeah|yep|sure|go on|please do|do it)\b/i.test(lower)){
      if(src){lastResult=toolReply('explain',src);return lastResult;}
      return hi+'Of course \u2014 tell me what you would like me to do: a question, some maths, a plan, or paste a text below and I will work on the real thing.';
    }

    // greetings and small talk
    if(/^(hi|hii+|hello|hey|good (morning|afternoon|evening))\b/i.test(lower)&&!/\bin (french|spanish|german|italian)\b/i.test(lower)) return hi+'Great to see you. This is my separate page, so we can just chat here. Ask a question, try some maths, say "explain gravity simply", or paste a text below and tap Summarise. What shall we do first?';
    if(/\bthank/i.test(lower)&&!/\b(draft|write a message|message saying|email saying)\b/i.test(lower)) return 'You\u2019re welcome'+(name?', '+name:'')+'! Happy to help. Anything else \u2014 a question, a plan, or a draft?';
    if(/^(bye|goodbye|see you)\b/i.test(lower)) return 'Bye for now'+(name?', '+name:'')+'! Our chat is saved on this device, so we can pick up right where we left off.';
    if(/how are you/i.test(lower)) return 'I\u2019m doing well, thanks for asking! Ready to think something through with you. What\u2019s on your mind?';
    if(/^(help|what can you do|what (?:do|can) (?:u|you) do)\b/i.test(lower)||(/\bhelp me\b/i.test(lower)&&lower.length<40)) return 'Try me like this: "What is 15% of 200?", "Explain gravity simply", "How many miles is 10 kilometres?", "What day is 2027-02-03?", "The mean of 4, 8 and 15?", "20% off \u00a345 \u2014 what do I pay?", "Quiz me on the Moon", "My name is Sam", "Remember that my test is on Friday", "Add a task to buy milk", or paste long text below and use Summarise / Explain / Plan / Sort / Check safety. I understand follow-ups like "make it shorter" and "explain that simply", and I remember our chat on this device.';

    // date and day questions
    if(!parseDateText(text)&&/\bwhat (?:day|date|time)(?: is it)?\b|\bwhat(?:['\u2019]s| is) (?:the )?time\b|\btoday(?:['\u2019]s)? date\b/i.test(lower)){
      const now=new Date();
      return 'It is '+now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' \u2014 the time right now is '+now.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+'.';
    }
    m=text.match(/(?:what day (?:is|was|will be)|which day is|day of the week for)\s+(.+?)\??$/i);
    if(m){const d=parseDateText(m[1]);if(d) return m[1].trim()+' is a '+dayName(d)+'.';}
    m=text.match(/how many days (?:until|until is|till|to)\s+(.+?)\??$/i)||text.match(/days until\s+(.+?)\??$/i);
    if(m){const d=parseDateText(m[1]);if(d){const now=new Date();const today=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());const diff=Math.round((d.getTime()-today)/86400000);if(diff>1) return 'That is '+diff+' days from today ('+dayName(d)+').';if(diff===1) return 'That is tomorrow ('+dayName(d)+').';if(diff===0) return 'That is today ('+dayName(d)+').';return 'That date ('+dayName(d)+') was '+Math.abs(diff)+' days ago.';}}

    // conversions (before plain maths, they share numbers)
    const conv=tryConversion(text);
    if(conv&&/\b(how many|convert|in|to|is)\b/i.test(lower)) return conv;

    // statistics in words
    m=text.match(/\b(?:mean|average|median|mode|range)(?:\s+of)?\s+(.+?)\??$/i);
    if(m&&/\d/.test(m[1])){
      const nums=(m[1].match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
      if(nums.length>1){
        const sorted=[...nums].sort((a,b)=>a-b);
        const mean=nums.reduce((a,b)=>a+b,0)/nums.length;
        const median=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
        const freq={};let mode=sorted[0],best=0;for(const n of nums){freq[n]=(freq[n]||0)+1;if(freq[n]>best){best=freq[n];mode=n}}
        const range=sorted[sorted.length-1]-sorted[0];
        if(/median/i.test(lower)) return 'Numbers in order: '+sorted.join(', ')+'. The median (middle number) is '+fmtNum(median)+'. Mean is '+fmtNum(mean)+', range is '+fmtNum(range)+'.';
        if(/mode/i.test(lower)) return 'The mode is '+fmtNum(mode)+' (it appears '+best+' time'+(best===1?'':'s')+'). Mean is '+fmtNum(mean)+', median is '+fmtNum(median)+'.';
        if(/range/i.test(lower)) return 'Highest '+sorted[sorted.length-1]+' minus lowest '+sorted[0]+' = range '+fmtNum(range)+'. Mean is '+fmtNum(mean)+'.';
        return 'The mean of '+nums.join(', ')+': add them up to get '+fmtNum(nums.reduce((a,b)=>a+b,0))+', then divide by '+nums.length+' numbers. Mean = '+fmtNum(mean)+'. (Median is '+fmtNum(median)+', range is '+fmtNum(range)+'.)';
      }
    }

    // percentage and discount wordings
    m=text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:off|discount on)\s*[£$€]?\s*(\d+(?:\.\d+)?)/i);
    if(m){const price=parseFloat(m[2]),pct=parseFloat(m[1]);return pct+'% off '+m[2]+': the discount is '+fmtNum(price*pct/100)+', so you pay '+fmtNum(price-price*pct/100)+'.';}
    m=text.match(/(?:increase|raise|add)\s+(\d+(?:\.\d+)?)\s*%.*?(?:to|on)\s*[£$€]?\s*(\d+(?:\.\d+)?)/i)||text.match(/(\d+(?:\.\d+)?)\s*(?:increased?|raised?) by\s+(\d+(?:\.\d+)?)\s*%/i);
    if(m&&m[1]&&m[2]){const base=parseFloat(m[2]),pct=parseFloat(m[1]);return 'Increasing '+m[2]+' by '+m[1]+'% gives '+fmtNum(base+base*pct/100)+'.';}
    m=text.match(/(\d+(?:\.\d+)?)\s*%\s*tip on\s*[£$€]?\s*(\d+(?:\.\d+)?)/i);
    if(m){const bill=parseFloat(m[2]),pct=parseFloat(m[1]);return 'A '+m[1]+'% tip on '+m[2]+' is '+fmtNum(bill*pct/100)+' (total '+fmtNum(bill+bill*pct/100)+').';}

    // fractions, algebra, geometry, speed, ratios, date differences, durations (before plain maths)
    {
      const _gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1};
      const _ff=(n,d)=>{if(d<0){n=-n;d=-d}const g=_gcd(Math.round(n),Math.round(d));n/=g;d/=g;return d===1?String(n):n+'/'+d};
      let fm;
      fm=text.match(/(-?\d+)\s*\/\s*(\d+)\s+(?:as|into|in)\s+(?:a\s+)?(decimal|percentage|percent)/i);
      if(fm&&(+fm[2]!==0)){const v=(+fm[1])/(+fm[2]);return fm[1]+'/'+fm[2]+' = '+fmtNum(v)+(/percent/i.test(fm[3])?' = '+fmtNum(v*100)+'%':'')+'. (Divide the top number by the bottom number.)';}
      fm=text.match(/(?:simplify|reduce)\s+(-?\d+)\s*\/\s*(\d+)/i);
      if(fm&&(+fm[2]!==0))return fm[1]+'/'+fm[2]+' simplifies to '+_ff(+fm[1],+fm[2])+'. (Divide top and bottom by their biggest common factor.)';
      fm=text.match(/(-?\d+)\s*\/\s*(\d+)\s+of\s+(-?[\d,]+(?:\.\d+)?)/i);
      if(fm&&(+fm[2]!==0)){const base=+fm[3].replace(/,/g,'');return fm[1]+'/'+fm[2]+' of '+fm[3]+' = '+fmtNum(base*(+fm[1])/(+fm[2]))+'. (First '+fm[3]+' ÷ '+fm[2]+' = '+fmtNum(base/(+fm[2]))+', then × '+fm[1]+'.)';}
      fm=text.match(/(-?\d+)\s*\/\s*(\d+)\s+(?:as\s+)?(?:a\s+)?mixed number/i);
      if(fm&&(+fm[2]!==0)){const n=Math.abs(+fm[1]),d=+fm[2],w=Math.floor(n/d),rem=n%d;return fm[1]+'/'+fm[2]+' as a mixed number is '+(+fm[1]<0?'-':'')+w+' '+rem+'/'+d+' (whole '+w+', remainder '+rem+' out of '+d+').';}
      fm=text.match(/(-?\d+)\s*\/\s*(\d+)\s*([+\-*/x×])\s*(-?\d+)\s*\/\s*(\d+)/);
      if(fm){const n1=+fm[1],d1=+fm[2],op=fm[3],n2=+fm[4],d2=+fm[5];let n,d;if(op==='+'){n=n1*d2+n2*d1;d=d1*d2}else if(op==='-'){n=n1*d2-n2*d1;d=d1*d2}else if(op==='/' ){n=n1*d2;d=d1*n2}else{n=n1*n2;d=d1*d2}const r=_ff(n,d);return fm[1]+'/'+fm[2]+' '+op.replace('x','×')+' '+fm[4]+'/'+fm[5]+' = '+r+(r.includes('/')?' (that is '+fmtNum(n/d)+')':'')+'.';}
      const alg=text.match(/(-?[\d\s.+\-*/x]+?)\s*=\s*(-?[\d\s.+\-*/x]+?)\s*\??$/i);
      if(alg&&/x/i.test(alg[1]+alg[2])&&(/solve|find x|what is x/i.test(lower)||text.includes('='))){
        const parseSide=s=>{let coeff=0,cons=0,ok=true;const terms=s.toLowerCase().replace(/\s+/g,'').replace(/-/g,'+-').split('+').filter(Boolean);for(const term of terms){let mm2=term.match(/^(-?\d+(?:\.\d+)?|-?\.\d+|-)?x(?:\/(\d+(?:\.\d+)?))?$/);if(mm2){let c=!mm2[1]?1:mm2[1]==='-'?-1:parseFloat(mm2[1]);if(mm2[2])c/=parseFloat(mm2[2]);coeff+=c;continue}mm2=term.match(/^(-?\d+(?:\.\d+)?|-?\.\d+)$/);if(mm2){cons+=parseFloat(mm2[1]);continue}ok=false;break}return{coeff,cons,ok}};
        const L=parseSide(alg[1]),R=parseSide(alg[2]);
        if(L.ok&&R.ok&&Math.abs(L.coeff-R.coeff)>1e-9){const xv=(R.cons-L.cons)/(L.coeff-R.coeff);return 'Solving '+alg[1].trim()+' = '+alg[2].trim()+': move the x terms together and the numbers to the other side, then divide. x = '+fmtNum(xv)+'. (Check by putting '+fmtNum(xv)+' back into the equation.)';}
      }
      const nums=(text.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
      const _radius=()=>{const rm=text.match(/radius\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/i);if(rm)return parseFloat(rm[1]);const dm=text.match(/diameter\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/i);if(dm)return parseFloat(dm[1])/2;return nums.length?nums[0]:null};
      if(/circle/i.test(lower)&&/area/i.test(lower)){const r=_radius();if(r!==null&&r>0)return 'Area of a circle = π × radius². Radius is '+fmtNum(r)+', so area = π × '+fmtNum(r)+'² = '+fmtNum(Math.PI*r*r)+'. (Circumference would be 2 × π × radius = '+fmtNum(2*Math.PI*r)+'.)';}
      if(/circle/i.test(lower)&&/(circumference|perimeter|all the way around)/i.test(lower)){const r=_radius();if(r!==null&&r>0)return 'Circumference of a circle = 2 × π × radius = 2 × π × '+fmtNum(r)+' = '+fmtNum(2*Math.PI*r)+'. (Area would be π × radius² = '+fmtNum(Math.PI*r*r)+'.)';}
      if(/cylinder/i.test(lower)&&/(volume)/i.test(lower)&&nums.length>=2){const r=_radius();const hm=text.match(/height\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/i);const h=hm?parseFloat(hm[1]):nums.find(n=>n!==r);if(r&&h)return 'Volume of a cylinder = π × radius² × height = π × '+fmtNum(r)+'² × '+fmtNum(h)+' = '+fmtNum(Math.PI*r*r*h)+'.';}
      if(/triangle/i.test(lower)&&/area/i.test(lower)&&nums.length>=2){const bm=text.match(/base\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/i),hm=text.match(/(?:height|vertical height)\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/i);const b=bm?parseFloat(bm[1]):nums[0],h=hm?parseFloat(hm[1]):nums[1];return 'Area of a triangle = (base × height) ÷ 2 = ('+fmtNum(b)+' × '+fmtNum(h)+') ÷ 2 = '+fmtNum(b*h/2)+'.';}
      if(/rectangle/i.test(lower)&&nums.length>=2)return 'For a rectangle '+fmtNum(nums[0])+' by '+fmtNum(nums[1])+': area = length × width = '+fmtNum(nums[0]*nums[1])+', perimeter = 2 × (length + width) = '+fmtNum(2*(nums[0]+nums[1]))+'.';
      if(/\bsquare\b/i.test(lower)&&/area/i.test(lower)&&nums.length)return 'For a square with side '+fmtNum(nums[0])+': area = side × side = '+fmtNum(nums[0]*nums[0])+', perimeter = 4 × side = '+fmtNum(4*nums[0])+'.';
      if(/(volume|cuboid|\bbox\b|cube)/i.test(lower)&&nums.length){if(/cube/i.test(lower)&&nums.length===1)return 'Volume of a cube = side³ = '+fmtNum(nums[0])+'³ = '+fmtNum(nums[0]*nums[0]*nums[0])+'.';if(nums.length>=3)return 'Volume = length × width × height = '+fmtNum(nums[0])+' × '+fmtNum(nums[1])+' × '+fmtNum(nums[2])+' = '+fmtNum(nums[0]*nums[1]*nums[2])+'.';}
      const distM=text.match(/(\d+(?:\.\d+)?)\s*(miles?|kilomet(?:er|re)s?|km|met(?:er|re)s?)\b/i);
      const spdM=text.match(/(\d+(?:\.\d+)?)\s*(mph|km\/h|miles?\s+per\s+hour|kilomet(?:er|re)s?\s+per\s+hour)/i);
      const timM=text.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?)\b/i);
      const _toMiles=(v,u)=>/mile/.test(u)?v:/kilomet|km/.test(u)?v/1.60934:v/1609.34;
      if(distM&&spdM&&/(how long|long.*take|take|travel|journey)/i.test(lower)){const dm2=_toMiles(parseFloat(distM[1]),distM[2].toLowerCase());const sm2=/mph|miles?\s+per/.test(spdM[2].toLowerCase())?parseFloat(spdM[1]):parseFloat(spdM[1])/1.60934;const hrs=dm2/sm2;const hh=Math.floor(hrs),mind=Math.round((hrs-hh)*60);return 'Time = distance ÷ speed = '+fmtNum(dm2)+' miles ÷ '+fmtNum(sm2)+' mph = '+fmtNum(hrs)+' hours'+(mind?' (about '+hh+' hour'+(hh===1?'':'s')+' '+mind+' minutes)':'')+'.';}
      if(distM&&timM&&/(how fast|average speed|\bspeed\b)/i.test(lower)){const dm2=_toMiles(parseFloat(distM[1]),distM[2].toLowerCase());const th=/min/.test(timM[2].toLowerCase())?parseFloat(timM[1])/60:parseFloat(timM[1]);if(th>0)return 'Average speed = distance ÷ time = '+fmtNum(dm2)+' miles ÷ '+fmtNum(th)+' hours = '+fmtNum(dm2/th)+' mph.';}
      const _hits=[];for(const mm2 of text.matchAll(/\d{4}-\d{2}-\d{2}|\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{4})?|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?/gi)){const d=parseDateText(mm2[0]);if(d)_hits.push({raw:mm2[0],d})}
      if(_hits.length>=2&&/(between|how many days|days from|difference)/i.test(lower)){const diff=Math.abs(Math.round((_hits[1].d-_hits[0].d)/86400000));return 'From '+_hits[0].raw+' ('+dayName(_hits[0].d)+') to '+_hits[1].raw+' ('+dayName(_hits[1].d)+') is '+diff+' days.';}
      const addM=text.match(/(\d+)\s*days?\s+(after|from|before|earlier than|later than)\s+(.+?)\s*\??$/i);
      if(addM){let base=parseDateText(addM[3]);if(!base&&/today|now/i.test(addM[3])){const now=new Date();base=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()))}if(base){const dir=/before|earlier/.test(addM[2])?-1:1;const nd=new Date(base.getTime()+dir*(+addM[1])*86400000);return addM[1]+' days '+(dir>0?'after ':'before ')+addM[3].trim()+' ('+dayName(base)+') is '+nd.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+' ('+nd.toISOString().slice(0,10)+').';}}
      const _toMin=(h,mi,mer)=>{let hh=h;if(mer==='pm'&&hh<12)hh+=12;if(mer==='am'&&hh===12)hh=0;return hh*60+mi};
      let _ts=[...text.matchAll(/(\d{1,2}):(\d{2})\s*(am|pm)?/gi)].map(x=>({h:+x[1],min:+x[2],mer:(x[3]||'').toLowerCase()}));
      if(_ts.length<2)_ts=[...text.matchAll(/(\d{1,2})\s*(am|pm)\b/gi)].map(x=>({h:+x[1],min:0,mer:x[2].toLowerCase()}));
      if(_ts.length>=2&&/(how long|duration|between)/i.test(lower)){const a=_ts[0],b=_ts[1];if(!a.mer&&b.mer)a.mer=b.mer;if(!b.mer&&a.mer)b.mer=a.mer;let diff=_toMin(b.h,b.min,b.mer)-_toMin(a.h,a.min,a.mer);if(diff<0)diff+=720;const hh=Math.floor(diff/60),mind=diff%60;return 'From '+a.h+':'+String(a.min).padStart(2,'0')+(a.mer?' '+a.mer:'')+' to '+b.h+':'+String(b.min).padStart(2,'0')+(b.mer?' '+b.mer:'')+' is '+diff+' minutes ('+hh+' hour'+(hh===1?'':'s')+(mind?' '+mind+' minutes':'')+').';}
      let sh=text.match(/share\s*[£$€]?\s*(\d+(?:\.\d+)?)\s*(?:in|as|by)?\s*(?:the\s*)?ratio\s*(\d+(?:\.\d+)?)\s*[:：]\s*(\d+(?:\.\d+)?)/i);
      if(sh){const amt=+sh[1],a=+sh[2],b=+sh[3],tot=a+b,unit=amt/tot;return 'Sharing '+fmtNum(amt)+' in ratio '+a+':'+b+' — total parts '+fmtNum(tot)+', each part is '+fmtNum(unit)+'. Shares: '+fmtNum(unit*a)+' and '+fmtNum(unit*b)+' (check: '+fmtNum(unit*a+unit*b)+').';}
      sh=text.match(/(?:split|divide|share)\s*[£$€]?\s*(\d+(?:\.\d+)?)\s*(?:between|among|by)\s+(\d+)\s*(?:people|ways|friends)?/i);
      if(sh&&!/ratio/i.test(lower)){const amt=+sh[1],n=+sh[2];if(n>0)return fmtNum(amt)+' split between '+n+' is '+fmtNum(amt/n)+' each (check: '+n+' × '+fmtNum(amt/n)+' = '+fmtNum(amt/n*n)+').';}
      const pc=text.match(/(?:from\s*)?(\d+(?:\.\d+)?)\s*(?:to|→)\s*(\d+(?:\.\d+)?).{0,40}?(?:percent|percentage)\s+(increase|decrease|change)/i);
      if(pc){const a=parseFloat(pc[1]),b=parseFloat(pc[2]);if(a!==0){const ch=(b-a)/a*100;return 'Change from '+a+' to '+b+': difference '+fmtNum(b-a)+', percentage change = '+fmtNum(Math.abs(ch))+'% '+(ch>=0?'increase':'decrease')+'.';}}
      const fac=text.match(/factors?\s+of\s+(\d+)/i);
      if(fac){const n=+fac[1],fs=[];for(let i=1;i<=n;i++)if(n%i===0)fs.push(i);return 'Factors of '+n+': '+fs.join(', ')+' ('+fs.length+' factors). Factor pairs: '+fs.filter(f=>f<=Math.sqrt(n)).map(f=>f+'×'+(n/f)).join(', ')+'.';}
      const mul=text.match(/multiples?\s+of\s+(\d+)(?:\s+(?:up to|to)\s+(\d+))?/i);
      if(mul){const n=+mul[1],up=mul[2]?+mul[2]:n*10,arr=[];for(let i=n;i<=up;i+=n)arr.push(i);return 'Multiples of '+n+(mul[2]?' up to '+up:'')+': '+arr.slice(0,30).join(', ')+'.';}
      const pr=text.match(/primes?\s+(?:numbers?\s+)?between\s+(\d+)\s+and\s+(\d+)/i);
      if(pr){const a=+pr[1],b=+pr[2],arr=[];for(let n2=Math.max(2,a);n2<=b;n2++){let isp=true;for(let d=2;d*d<=n2;d++)if(n2%d===0){isp=false;break}if(isp)arr.push(n2)}return 'Prime numbers between '+a+' and '+b+': '+arr.join(', ')+'.';}
      const tt=text.match(/^(\d+)\s*(?:times table|multiplication table)\b/i);
      if(tt){const n=+tt[1];return 'The '+n+' times table:\n'+Array.from({length:12},(_,i)=>n+' × '+(i+1)+' = '+n*(i+1)).join('\n');}
      const agm=text.match(/how old (?:will|would) i be in\s+(\d{4})/i);
      if(agm){const curAge=mem.age||((text.match(/\bi am\s+(\d{1,3})\b/i)||[])[1]?+(text.match(/\bi am\s+(\d{1,3})\b/i)[1]):null);if(curAge!==null&&curAge!==undefined)return 'If you are '+curAge+' now ('+new Date().getFullYear()+'), you will be '+(curAge+(+agm[1]-new Date().getFullYear()))+' in '+agm[1]+' (about — birthdays move it by a year either way).';return 'Tell me your age first — say "I am 12 years old" — then ask again and I will work it out.';}
    }

    // plain maths
    {
      const mathText=text.replace(/^(what(?:['\u2019]s| is)|calculate|compute|solve|work out)\b/i,'').trim();
      if((/\d/.test(mathText)&&/(what is|calculate|compute|solve|work out|% of|plus|minus|times|divided|squared|square root|\d\s*[-+*/\u00d7\u00f7^]\s*\d)/i.test(lower))||(/^\s*-?[\d\s.+\-*/()x\u00d7\u00f7^%]+\s*\??\s*$/.test(text)&&/\d/.test(text))){
        const v=evalMath(mathText);
        if(v!==null&&v!==undefined){const shown=fmtNum(v);if(shown!==null) return 'Let me think\u2026 '+mathText.replace(/\?$/,'')+' = '+shown+'. (I worked that out on your device \u2014 double-check big sums like money.)';}
      }
    }

    // add a task
    m=text.match(/\badd (?:a )?task(?: to|:)?\s+(.+)/i)||text.match(/\bremind me to\s+(.+)/i)||text.match(/\bi need to\s+(.+)/i);
    if(m&&/\btask|remind|need to\b/i.test(lower)){
      const taskText=m[1].trim().replace(/\.$/,'');
      let tasks=load('tasks',[]); if(!Array.isArray(tasks))tasks=[];
      if(tasks.some(t=>t&&typeof t.text==='string'&&t.text.toLowerCase()===taskText.toLowerCase())) return 'That\u2019s already on your task list: "'+taskText+'".';
      tasks.push({text:taskText.slice(0,160),done:false}); save('tasks',tasks);
      return 'Added to your task list: "'+taskText+'". You\u2019ll find it in Tasks in the OS.';
    }

    // phrasebook
    m=text.match(/(?:how do you say|say|what is|hello|how to say)\s+(.+?)\s+in\s+(french|spanish|german|italian)\b/i)||text.match(/\b(hello|hi|thank you|thanks|goodbye|please)\s+in\s+(french|spanish|german|italian)\b/i);
    if(m){
      const word=(m[1]||'hello').trim().toLowerCase().replace(/^(say|what is)\s+/,'');
      const lang=m[2].toLowerCase();
      const table=PHRASES[lang]||{};
      const key=word.startsWith('thank')?'thank you':word;
      if(table[key]) return '"'+key+'" in '+lang+' is: '+table[key]+'.';
      return 'I only know a few '+lang+' words on this device: '+Object.entries(table).map(([k,v])=>k+' = '+v).join(', ')+'.';
    }

    // quizzes (real questions, graded next turn)
    const QUIZS=[
      {t:'gravity',re:/gravit|pull/i,st:'Gravity pulls objects toward each other.',a:true,kw:['pull','toward'],ex:'True — gravity is a pulling force between objects, and Earth’s strong pull is why things fall down.'},
      {t:'photosynthesis',re:/photo|plant/i,st:'Plants release oxygen during photosynthesis.',a:true,kw:['oxygen','release'],ex:'True — plants take in carbon dioxide and release oxygen while making sugar from sunlight.'},
      {t:'the Moon',re:/moon|lunar/i,st:'The Moon makes its own light, like the Sun.',a:false,kw:['reflect','sunlight','own light'],ex:'False — the Moon makes no light of its own. It shines by reflecting sunlight, like a mirror in space.'},
      {t:'the solar system',re:/solar|planet/i,st:'Earth is the third planet from the Sun.',a:true,kw:['third'],ex:'True — the order is Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.'},
      {t:'the water cycle',re:/water cycle|evapor|rain/i,st:'In the water cycle, liquid water turns into invisible vapour first.',a:true,kw:['vapour','evapor'],ex:'True — evaporation turns liquid water into water vapour, which rises, cools, condenses into clouds and falls as rain.'},
      {t:'magnets',re:/magnet/i,st:'The same poles of two magnets attract each other.',a:false,kw:['opposite','same poles','push'],ex:'False — opposite poles attract, but the same poles push each other apart.'},
      {t:'the heart and blood',re:/heart|blood/i,st:'Your heart pumps blood around your whole body.',a:true,kw:['pump','blood'],ex:'True — your heart is a pump pushing blood through arteries, tiny vessels and veins in a loop.'},
      {t:'electricity',re:/electric|circuit|current/i,st:'Electricity can flow round a circuit with a gap in it.',a:false,kw:['complete','loop','gap','broken'],ex:'False — current needs a complete loop. A gap (like an open switch) stops the flow.'},
      {t:'volcanoes',re:/volcano|lava|magma/i,st:'Melted rock underground is called lava.',a:false,kw:['magma','underground','surface'],ex:'False — underground it is magma; only once it erupts onto the surface is it called lava.'},
      {t:'fractions, decimals and percents',re:/fraction|decimal|percent/i,st:'In a fraction, the bottom number is called the denominator.',a:true,kw:['denominator','bottom'],ex:'True — the bottom number (denominator) says how many equal parts the whole was cut into.'},
      {t:'black holes',re:/black hole/i,st:'Not even light can escape from inside a black hole.',a:true,kw:['light','escape'],ex:'True — a black hole’s gravity is so strong that not even light, the fastest thing there is, can escape from inside its boundary.'},
      {t:'cells and microbes',re:/cell|microbe|bacter|virus/i,st:'Viruses are made of cells, just like bacteria.',a:false,kw:['not made','no cells','inside a living cell'],ex:'False — bacteria are single-celled living things, but viruses have no cells and must get inside a living cell to copy themselves.'},
      {t:'coding basics',re:/code|coding|program|loop/i,st:'A loop repeats the same instructions while a condition stays true.',a:true,kw:['repeat','loop'],ex:'True — loops repeat instructions so the computer does the boring repetitions for you.'},
      {t:'the internet',re:/internet|online|packet/i,st:'Messages online are broken into small chunks called packets.',a:true,kw:['packet','chunk'],ex:'True — data is chopped into packets, sent across the network and reassembled in order at the other end.'},
      {t:'the seasons',re:/season|tilt|axis/i,st:'We have summer because Earth is closer to the Sun then.',a:false,kw:['tilt','axis'],ex:'False — seasons come from Earth’s tilted axis, not distance. Earth is actually near its closest to the Sun in January.'},
      {t:'weather vs climate',re:/weather|climate/i,st:'Weather and climate are the same thing.',a:false,kw:['years','average','pattern','many years'],ex:'False — weather is the air’s behaviour over hours or days; climate is the usual pattern over many years.'},
      {t:'immune system and vaccines',re:/immune|vaccin/i,st:'After fighting an infection, your immune system remembers the germ.',a:true,kw:['remember','memory'],ex:'True — immune memory is why you usually catch chickenpox only once, and how vaccines train you safely.'}
    ];
    {
      const qm=text.match(/\b(?:quiz|test)(?:\s+me)?(?:\s+on\s+(.+?))?\s*\??$/i);
      if(qm||/^quiz me again\b/i.test(lower)){
        const topicText=(qm&&qm[1]?qm[1].trim():'')||lastTopic||'';
        const entry=topicText?kbFor(topicText):null;
        let pool=entry?QUIZS.filter(q=>q.re.test(entry[1])||q.re.test(topicText)):QUIZS.filter(q=>q.re.test(topicText));
        if(topicText&&!entry&&!pool.length){lastTopic=topicText;return daysStudyPlan(topicText,'')+'\n\n(When you have notes on '+topicText+', paste them below and I can quiz you from the real text.)';}
        if(!pool.length)pool=QUIZS;
        const pick=pool[history.length%pool.length];
        pendingQuiz={answer:pick.a,keywords:pick.kw,explain:pick.ex,topic:pick.t};
        lastTopic=entry?entry[1]:pick.t;
        return 'Quiz time — true or false?\n\n“'+pick.st+'”\n\nReply true or false (or explain in your own words) and I will tell you if you got it right — honestly, no peeking at the answer!';
      }
    }

    // compare two known topics
    m=text.match(/(?:difference between|compare|versus|vs\.?)\s+(.+?)\s+(?:and|vs\.?|versus)\s+(.+?)\??$/i);
    if(m&&!/^(?:and|vs)$/i.test(m[2])){
      const a=kbFor(m[1]),b=kbFor(m[2]);
      if(a&&b){
        lastTopic=a[1];
        return a[1]+' vs '+b[1]+':\n\n'+a[1]+' \u2014 '+a[3]+'\n\n'+b[1]+' \u2014 '+b[3]+'\n\nIn one line: '+a[2]+' Whereas '+b[1].toLowerCase()+' is: '+b[2];
      }
      if(a||b){
        const known=a||b;
        return 'I know '+known[1]+' well: '+known[3]+'\n\nI do not have a stored fact for the other one on this device, so paste your notes below and I will compare the real text.';
      }
    }

    // do-a-text-tool triggers in chat
    const toolMap=[[/\b(summarise|summarize|sum up|shorten this)\b/i,'summarize'],[/\b(make (?:a |an )?(?:action )?plan|plan (?:for|this|out)|turn .* into (?:a )?plan)\b/i,'plan'],[/\b(explain|describe) (?:this|it|the text)\b/i,'explain'],[/\b(improve|rewrite|fix) (?:this|my|the) (?:writing|text|message|essay|draft)\b/i,'improve'],[/\b(extract|find all|pull out).{0,30}(dates|times|amounts|details)\b/i,'extract'],[/\b(sort|organise|organize).{0,30}(text|notification|message)s?\b/i,'sort'],[/\bcheck (?:if )?(?:it|this|the text)(?: looks| is)? safe\b|\bis (?:it|this) safe\b|\bsafety check\b/i,'safety']];
    for(const [re,task] of toolMap){
      if(re.test(text)){
        let body=text.replace(re,'').replace(/^[:\uFF1A.\-\s]+/,'').trim();
        if(body.length<8) body=(pasteInput&&pasteInput.value.trim())||lastUserText||src||'';
        body=body.replace(/^\?\s*/,'').trim();
        if(body.length>=8){lastResult=toolReply(task,body);return lastResult;}
        return 'Paste the text in "Understand a text" below (or write it after your instruction), then ask me again and I will run '+task+' on it.';
      }
    }
    m=text.match(/\b(?:draft|write)(?: a| an)? (?:message|text|email|note)?\s*(?:saying|that)?[:\uFF1A]?\s+(.+)/i);
    if(m&&/\b(draft a message|write a message|message saying|email saying|draft an email)\b/i.test(lower)){lastResult=toolReply('draft',m[1].trim());return lastResult}

    // smarter everyday handlers (before generic explain)
    {
      const CAPITALS={france:'Paris',spain:'Madrid',germany:'Berlin',italy:'Rome',portugal:'Lisbon',ireland:'Dublin','united kingdom':'London',britain:'London',england:'London (UK Parliament sits in London)',netherlands:'Amsterdam',belgium:'Brussels',switzerland:'Bern (de facto)',austria:'Vienna',poland:'Warsaw',czechia:'Prague','czech republic':'Prague',slovakia:'Bratislava',hungary:'Budapest',greece:'Athens',turkey:'Ankara','türkiye':'Ankara',egypt:'Cairo',kenya:'Nairobi',nigeria:'Abuja','south africa':'Pretoria (administrative capital)',morocco:'Rabat',algeria:'Algiers',india:'New Delhi',pakistan:'Islamabad',bangladesh:'Dhaka',china:'Beijing',japan:'Tokyo','south korea':'Seoul',thailand:'Bangkok',vietnam:'Hanoi',indonesia:'Jakarta',malaysia:'Kuala Lumpur',singapore:'Singapore',australia:'Canberra','new zealand':'Wellington',canada:'Ottawa','united states':'Washington, D.C.',usa:'Washington, D.C.',america:'Washington, D.C.',mexico:'Mexico City',brazil:'Brasília',argentina:'Buenos Aires',chile:'Santiago',peru:'Lima',colombia:'Bogotá',russia:'Moscow',ukraine:'Kyiv',sweden:'Stockholm',norway:'Oslo',denmark:'Copenhagen',finland:'Helsinki',iceland:'Reykjavik',estonia:'Tallinn',latvia:'Riga',lithuania:'Vilnius',romania:'Bucharest',bulgaria:'Sofia',croatia:'Zagreb',serbia:'Belgrade',iran:'Tehran',iraq:'Baghdad','saudi arabia':'Riyadh','united arab emirates':'Abu Dhabi',qatar:'Doha',nepal:'Kathmandu',philippines:'Manila',mongolia:'Ulaanbaatar',wales:'Cardiff',scotland:'Edinburgh','northern ireland':'Belfast'};
      const EL={hydrogen:['H',1],helium:['He',2],lithium:['Li',3],beryllium:['Be',4],boron:['B',5],carbon:['C',6],nitrogen:['N',7],oxygen:['O',8],fluorine:['F',9],neon:['Ne',10],sodium:['Na',11],magnesium:['Mg',12],aluminium:['Al',13],aluminum:['Al',13],silicon:['Si',14],phosphorus:['P',15],sulfur:['S',16],sulphur:['S',16],chlorine:['Cl',17],argon:['Ar',18],potassium:['K',19],calcium:['Ca',20],iron:['Fe',26],copper:['Cu',29],zinc:['Zn',30],silver:['Ag',47],tin:['Sn',50],iodine:['I',53],gold:['Au',79],mercury:['Hg',80],lead:['Pb',82]};
      const EXAMPLES={'photosynthesis':'A leaf is like a tiny solar-powered kitchen: sunlight is the electricity, water and carbon dioxide are the ingredients, and sugar is the meal it cooks.','gravity':'Drop a ball and Earth pulls it down; the Moon is falling toward Earth so fast sideways that it keeps missing, which is why it circles us.','the Moon':'The Moon is like a mirror in space — it shines by reflecting sunlight, and we see different slices of its lit half as it orbits.','fractions, decimals and percents':'Cut a pizza into 4 equal slices and eat 1: you had 1/4 of the pizza, which is 0.25, which is 25%.','electricity':'A torch circuit is a loop: battery pushes, wires carry, bulb lights. Break the loop anywhere (switch off) and the flow stops.','magnets':'Fridge magnets stick because iron in the fridge door is attracted to the magnet’s poles — try flipping one magnet and the same poles push apart.','the water cycle':'A puddle on a sunny day shrinks as water evaporates into invisible vapour, cools high up, and one day falls back as rain.','volcanoes':'Shake a fizzy drink bottle hard and open it: the pressure blasts foam out — magma does the same, with melted rock instead of bubbles.','the solar system':'Imagine the Sun as a lamp in the middle of a huge roundabout: eight planets are cars going round it, Mercury nearest and fastest, Neptune farthest and slowest.','black holes':'It is like a drain so powerful that even the fastest swimmer (light) cannot escape once pulled over the edge.','the internet':'Sending a message online is like posting a parcel chopped into numbered pieces: the pieces travel different routes and get reassembled in order at the other end.','digestion':'Your digestive system is like a long factory line: teeth chop, stomach melts, and the small intestine is the loading bay where useful nutrients are picked up into the blood.','the heart and blood':'Your heart is a pump with two sides working non-stop: one side sends blood to the lungs to pick up oxygen, the other pumps it all round your body.','why the sky is blue':'Shine a torch through dusty air on a dark night: the beam looks bluish-white because dust scatters the light — air molecules scatter sunlight the same way, all over the sky.','floating and buoyancy':'A huge steel ship floats for the same reason a hollow metal bowl floats in a sink: its shape pushes aside a weight of water equal to itself.','how planes fly':'Hold your hand flat out of a moving car window and tilt it: the air pushes your hand up. A plane’s wings are fixed versions of that tilted hand.','DNA genes and chromosomes':'DNA is like a recipe book copied into every cell: genes are individual recipes, and your body reads different ones in different cells — hair cells follow hair recipes, eye cells follow eye recipes.','atoms molecules and elements':'Atoms are like LEGO bricks: elements are the different brick types (oxygen, carbon, iron), and molecules are models built by snapping bricks together, like water made of two hydrogen bricks and one oxygen brick.','immune system and vaccines':'Your immune system is a security team that learns mugshots: after meeting a germ once it recognises it forever. A vaccine shows it a harmless photo of the germ so it is ready early.','coding basics':'Writing code is like giving a robot recipe instructions: precise steps (algorithm), ingredient boxes that can change (variables), and a repeat button (loop).'};
      if(/\b(give me an example|example please|for example|an example)\b/i.test(lower)){
        const en=lastTopic?kbFor(lastTopic):null;
        if(en){lastTopic=en[1];return 'Example for '+en[1]+': '+(EXAMPLES[en[1]]||('Think of it like this: '+sentences(en[3])[0]))+'\n\nWant another angle? Say "explain '+en[1]+' simply".';}
        if(src&&src.length>=20)return 'Example from your text: '+sentences(src)[0];
        return 'Example of what exactly? Ask me about a topic first (like "explain gravity"), then say "give me an example".';
      }
      if(/\b(make it longer|continue the story|continue that|keep going)\b/i.test(lower)&&lastAssistantText&&/(story|poem|once|adventure|morning)/i.test(lastAssistantText)){
        const t=lastTopic||'the adventure';
        return 'Continuing the story of '+t+':\n\nBy the next morning, everything had changed again. A small clue that looked unimportant the day before suddenly mattered, and bravery was needed more than cleverness. Just when things seemed impossible, help arrived from an unexpected friend — and the ending, when it came, felt earned rather than lucky.\n\nWant a different ending? Tell me what should happen, or say "make it shorter".';
      }
      const corr=text.match(/(?:correct|fix|improve)(?:\s+(?:this|the following|my))?(?:\s+(?:sentence|text|writing|grammar))?\s*[:\-–]\s+(.{8,})/is);
      if(corr&&!/code|script|\bprogram\b/i.test(corr[1]))return 'Corrected version:\n\n'+improve(corr[1].trim())+'\n\n(That is tidy-up fixing — check the meaning still sounds like you.)';
      if(/\bhow many words\b/i.test(lower)){const body=src&&/that|this|text|paste|it\b/i.test(lower)?src:text;const wc=body.trim().split(/\s+/).filter(Boolean).length;const mins=Math.max(1,Math.round(wc/200));return 'That is '+wc+' words — about '+mins+' minute'+(mins===1?'':'s')+' to read aloud at a chatting pace (roughly 200 words a minute).';}
      const sp=text.match(/how do you spell\s+([a-z][a-z'-]{1,30})|\bspell\s+([a-z][a-z'-]{1,30})\b/i);
      if(sp){const w=(sp[1]||sp[2]).toLowerCase();return 'Spelling of "'+w+'": '+w.split('').join('-').toUpperCase()+'. ('+w.split('').join(', ')+')';}
      if(/\b(convert|change|exchange)\b/i.test(lower)&&/(£|\$|€|pounds?|dollars?|euros?|gbp|usd|eur)/i.test(lower)){
        const amtM=text.match(/(?:[£$€]|pounds?|dollars?|euros?|gbp|usd|eur)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:pounds?|dollars?|euros?|gbp|usd|eur)\b/i);
        const rateM=text.match(/\bat\s+(?:a\s+)?(?:rate\s+of\s+)?(\d+(?:\.\d+)?)/i);
        const fromPounds=/£|pounds?|gbp/i.test(text)&&!/dollars?|usd/i.test(text.split(/to|in|into/)[0]);
        const toPounds=/dollars?|usd|euros?|eur/i.test(text)&&/pounds?|gbp|£/i.test(text.match(/(?:to|in|into|as)\s+.*$/i)?.[0]||'');
        if(amtM&&rateM){const amt=parseFloat(amtM[1]||amtM[2]),rate=parseFloat(rateM[1]);if(rate>0){if(/dollars?\s+per\s+pound|usd\s+per\s+gbp|euros?\s+per\s+pound/i.test(lower)||(fromPounds&&/dollars?|euros?/i.test(lower)))return amt+' pounds at '+rate+' (foreign money per pound) = '+fmtNum(amt*rate)+'. (I used the rate you gave me — exchange rates change, so double-check for real money.)';if(toPounds)return amt+' at '+rate+' (treating the rate as foreign money per pound) = '+fmtNum(amt/rate)+' pounds. (I used the rate you gave me — exchange rates change.)';return amt+' × '+rate+' = '+fmtNum(amt*rate)+'. (I used the rate you gave me — say which money is which if that direction looks wrong.)';}}
        return 'I do not have live exchange rates on this device, so I will not guess a money conversion. The formula is: amount × rate = converted amount (for example £50 × 1.27 dollars-per-pound ≈ $63.50). Tell me a rate like "convert £50 to dollars at 1.27" and I will calculate it exactly.';
      }
      const revCap=text.match(/^([a-z][a-z\s'-]{1,30}?)\s+is the capital(?:\s+city)?\s*\??$/i);
      if(revCap){const city=revCap[1].trim().toLowerCase();const hit=Object.entries(CAPITALS).find(([k,v])=>v.toLowerCase()===city||v.toLowerCase().startsWith(city+' ('));if(hit)return city.charAt(0).toUpperCase()+city.slice(1)+' is the capital of '+hit[0].split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')+'.';}
      const capM=text.match(/capital(?:\s+city)?\s+of\s+(.+?)\s*(?:\?|please)?\s*$/i);
      if(capM){const country=capM[1].trim().toLowerCase().replace(/^(?:the\s+)/,'');const pretty=country.split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');if(CAPITALS[country])return 'The capital of '+pretty+' is '+CAPITALS[country]+'.';return 'I do not have the capital of "'+pretty+'" stored on this device, so I will not guess. I know capitals for many countries — try "What is the capital of France?" — or check a map or atlas for this one.';}
      const elM=text.match(/(?:chemical\s+)?symbol\s+(?:for|of)\s+([a-z]+)/i)||text.match(/atomic number\s+of\s+([a-z]+)/i);
      if(elM){const n=elM[1].toLowerCase();if(EL[n])return 'The chemical symbol for '+n+' is '+EL[n][0]+' (atomic number '+EL[n][1]+').';}
      const elR=text.match(/\bwhat (?:is|does)\s+([A-Z][a-z]?)\s+(?:mean|stand for)/)||text.match(/\belement\s+([A-Z][a-z]?)\b/);
      if(elR){const sym=elR[1];const hit=Object.entries(EL).find(([,v])=>v[0]===sym);if(hit)return sym+' is the chemical symbol for '+hit[0]+' (atomic number '+hit[1][1]+').';}
      const PLANETS=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
      if(/how many planets|planets are there/i.test(lower))return 'There are eight planets in our solar system, in order from the Sun: '+PLANETS.join(', ')+'.';
      const ordM=text.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth)\s+planet\b/i);
      if(ordM){const ord={first:0,second:1,third:2,fourth:3,fifth:4,sixth:5,seventh:6,eighth:7};return 'The '+ordM[1].toLowerCase()+' planet from the Sun is '+PLANETS[ord[ordM[1].toLowerCase()]]+' (order: '+PLANETS.join(', ')+').';}
      if(/largest planet/i.test(lower))return 'Jupiter is the largest planet — so big that about 1,300 Earths could fit inside it. It is a gas giant with a giant storm called the Great Red Spot that has raged for centuries.';
      if(/closest planet to (?:the )?sun|nearest planet to (?:the )?sun/i.test(lower))return 'Mercury is closest to the Sun — and fastest, racing round it in just 88 days. Being close makes its daytime side scorching, but with almost no air to hold heat, its night side freezes.';
      if(/red planet/i.test(lower))return 'Mars is called the red planet because its surface dust is full of rusty iron, giving it an orange-red colour. It has the biggest volcano in the solar system, Olympus Mons.';
      const monM=text.match(/how many days (?:are there )?in\s+(January|February|March|April|May|June|July|August|September|October|November|December)/i);
      if(monM){const days={January:31,February:28,March:31,April:30,May:31,June:30,July:31,August:31,September:30,October:31,November:30,December:31};const mn=monM[1].charAt(0).toUpperCase()+monM[1].slice(1).toLowerCase();if(mn==='February'){const y=new Date().getFullYear();const leap=(y%4===0&&(y%100!==0||y%400===0));return 'February has '+(leap?29:28)+' days in '+y+(leap?' — '+y+' is a leap year.':' — '+y+' is not a leap year.')+' Leap years (every 4 years, with century rules) add 29 February so the calendar stays in step with the seasons.';}return mn+' has '+days[mn]+' days. (Mnemonic: knuckles for long months — July and August both have 31.)';}
      if(/how\s+(?:do|can|to)\b/i.test(lower)){
        const goal=text.replace(/^\s*how\s+(?:do|can|to)\s+(?:i\s+)?/i,'').replace(/\?$/,'').trim();
        if(/(gallery|store|files|planner|budget|games|media|settings|email|publish|builder|ⓩcode|code studio)/i.test(goal)&&/(open|find|where|use|access)/i.test(goal))return 'That lives inside ⓩTECHNOLOGIES OS — open the OS from the link at the top of this page, then tap the app (Gallery, Store, Files, Planner, Budget, Games, Media, Settings, Email preview, Publish) or open ⓩAI Builder / ⓩcode. Everything is in the OS editions, not on the company website.';
        if(/revise|study|learn|prepare.*(?:test|exam)/i.test(lower)){const topic=goal.replace(/^(?:revise|study|learn|prepare)\s+(?:for\s+)?/i,'').trim()||'your topic';const when=(text.match(/\b(?:on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow|next week)\b/i)||[])[0]||'';lastTopic=topic;return daysStudyPlan(topic,when);}
        if(/tie.*shoe|shoelace|laces/i.test(lower))return 'Tying shoes:\n\n1) Cross the laces and pull tight — that starting knot is the base.\n2) Make a loop (like a bunny ear) with each lace and hold them up.\n3) Cross the loops over, tuck one under the other, and pull tight.\n4) Wiggle until both loops look even.\n\nSlow and smooth wins — practise on a spare shoe first.';
        if(/pancake/i.test(lower))return 'Simple pancakes (about 8):\n\n1) Whisk 200g flour, 2 eggs and 300ml milk with a pinch of salt into a smooth batter. Let it rest 10 minutes.\n2) Heat a non-stick pan with a little butter, pour a ladle of batter and swirl it thin.\n3) Cook about 1 minute until bubbles appear, flip, and cook 30 seconds more.\n4) Keep warm and repeat. Serve with lemon and sugar, berries or syrup.\n\nAsk a grown-up to help with the hot pan.';
        if(/omelette|omlette/i.test(lower))return 'Simple omelette:\n\n1) Whisk 2–3 eggs with a pinch of salt until the yolks disappear. Cut fillings small (cheese, tomato, ham).\n2) Heat butter in a non-stick pan on medium, pour the eggs in and swirl to cover the base.\n3) As edges set, gently push them to the centre letting runny egg fill the gaps.\n4) When nearly set, add fillings to one half, fold, slide onto a plate and rest 1 minute.\n\nAsk a grown-up to help with the hot pan.';
        if(/draw|paint|sketch/i.test(lower)){const subj=(goal.match(/(?:draw|paint|sketch)\s+(?:a\s+|an\s+|me\s+)?(.+)/i)||[])[1]||'your picture';if(/cat/i.test(lower))return 'Drawing a cat:\n\n1) Draw a big oval for the body and a circle for the head overlapping it.\n2) Add two triangles for ears on top of the head, and a small curve for the tail.\n3) Sketch face details lightly: two eyes, tiny nose, whiskers. Erase guide lines.\n4) Darken the final outline, add fur lines and shading last.\n\nCompare your cat with a photo — the shapes you drew first are the secret.';return 'Drawing '+subj+':\n\n1) Squint at your subject and draw the biggest simple shape first (circle, oval, rectangle) — no details yet.\n2) Add medium shapes, checking their size against the first shape.\n3) Add details and erase guide lines.\n4) Darken final lines, then shading last.\n\nSmall, light lines you can fix beat one bold wrong line.';}
        if(/save money|spend less|stop spending/i.test(lower))return 'Saving money without misery:\n\n1) Write down everything you spend for one week — no judging, just facts.\n2) Circle the wants you could swap cheaper (drinks, snacks, duplicates) — keep the joys, cut the autopilot.\n3) Set one tiny target (for example save £2 a week) and move it to a separate place the moment you get money.\n4) Review next week: what worked, what was pain? Adjust, do not quit.\n\nWant help with the numbers? Tell me the amounts and I will sort them (paste into "Understand a text" and tap "Pull out dates & money").';
        if(/safe online|stay safe|protect.*password/i.test(lower))return 'Staying safe online:\n\n1) Passwords are secret forever — real companies and even friends never need yours. Never share codes either.\n2) Keep profiles private and think before posting anything you would not want on a billboard.\n3) Do not accept friend requests, gifts or meetings from people you only know online.\n4) If a message pressures you, threatens you or asks for secrecy, stop and tell a trusted adult straight away — you will not be in trouble for telling.';
        if(/(game|app|website|web page)/i.test(lower)&&(/(make|build|create|code)/i.test(lower))){return 'Making a '+(lower.match(/game|app|website/)||['thing'])[0]+' in ⓩTECHNOLOGIES OS:\n\n1) Say the idea in one sentence: what does it do, and for whom?\n2) Open ⓩAI Builder in the OS and describe your idea — you get a working starter.\n3) Open it in ⓩcode to edit for real: insert files, use Find & Replace on your code, add your own bits.\n4) Preview it, fix one thing at a time, then use Publish in the OS to share it.\n\nTell me your one-sentence idea and I will turn it into a first-step plan.';}
        const kbHit=kbFor(goal)||kbFor(text);
        if(kbHit){lastTopic=kbHit[1];return 'Here is how that works ('+kbHit[1]+'):\n\n'+kbHit[3]+'\n\nWant it simpler? Say "explain '+kbHit[1]+' simply", or ask me for an example.';}
        if(/essay|write|story|paragraph/i.test(lower))return 'Writing well, step by step:\n\n1) Point first: say the main idea in one clear sentence.\n2) Plan 3 supporting points or moments, in order.\n3) Draft fast and messy — better to have something to fix.\n4) Read aloud: fix confusing sentences, then polish the opening and ending.\n\nPaste a draft in "Understand a text" and tap "Improve writing" if you want it tidied.';
        if(/fit|exercise|run|workout|sport/i.test(lower))return 'Getting fitter, sustainably:\n\n1) Choose movement you actually enjoy — walking, cycling, dancing, football, swimming.\n2) Start with 10 minutes, most days. Short and done beats long and avoided.\n3) Warm up gently, work steadily, cool down and stretch.\n4) Track it simply: say "add a task to walk for 10 minutes" and build the streak week by week.\n\nThis is general information, not medical advice — stop if something hurts and talk to an adult.';
        if(/cook|bake|recipe|food|dinner/i.test(lower))return 'Cooking "' +goal+'":\n\n1) Read the recipe all the way through before touching anything.\n2) Get every ingredient and tool out first (chefs call this mise en place) so nothing is a mid-cook surprise.\n3) Follow steps in order, tasting and adjusting salt and heat as you go.\n4) Rest, plate up, and note one thing to improve next time — that note is how cooks get good.\n\nTell me the dish and what you have in the cupboard and I will help you plan it. Ask a grown-up for help with sharp knives and hot pans.';
        return 'Here is a practical way to "'+goal+'":\n\n1) Write the finish line: what does "done" look like?\n2) Break it into small steps and put the smallest useful first step at the top.\n3) Gather only what step 1 needs, and do that step today.\n4) Test the result, fix the first problem you find, then keep going step by step.\n\nPast your notes or starting text in "Understand a text" below and I will work on the real thing — or say "make tasks from that" after a plan and I will save your steps to Tasks.';
      }
      const em4=text.match(/\b(?:write|draft)\s+(?:a|an|me\s+a|me\s+an)?\s*(?:email|letter|message|note)\b/i);
      if(em4||/\b(?:email|letter)\s+(?:my\s+|the\s+)?(?:teacher|boss|manager|headteacher|friend)\b/i.test(lower)){
        const whoM=text.match(/\bto\s+(?:my\s+|the\s+)?(teacher|boss|manager|headteacher|friend|sir|madam|miss)\b/i);
        const who=whoM?whoM[1].toLowerCase():'';
        const reasonM=text.match(/(?:saying|say|that|because)\s+(.+?)\s*\??$/i);
        const reason=reasonM?reasonM[1].trim().replace(/\.$/,''):'';
        const greet=/friend/.test(who)?'Hi there,':(/teacher|headteacher/.test(who)?'Dear Sir or Madam,':(/boss|manager|sir|madam|miss/.test(who)?'Dear '+who.charAt(0).toUpperCase()+who.slice(1)+',':'Hello,'));
        let subject='Message',body='';
        if(/sorry|apolog|missed|late/i.test(lower)){subject='Sorry';body='I am sorry about '+(reason||'what happened')+'. I understand it caused inconvenience and I will make sure it does not happen again. Please let me know if there is anything I can do to put it right.';}
        else if(/thank/i.test(lower)){subject='Thank you';body='Thank you for '+(reason||'your help')+'. I really appreciate it and it made a real difference.';}
        else if(/ill|sick|absent|unwell|could not come|was ill/i.test(lower)&&/more time|extension|homework|deadline|hand in/i.test(lower)){subject='Request for more time';body='I was ill and have not been able to finish my homework properly. Please could I have a little more time to hand it in? I have started the work and will catch up as soon as I can. Thank you for understanding.';}
        else if(/more time|extension|deadline|hand it in|hand in/i.test(lower)){subject='Request for more time';body='Please could I have a little more time to finish this? '+(reason?('I wanted to explain: '+reason+'. '):'')+'I have made a start and will hand it in by the new date we agree. Thank you for understanding.';}
        else if(/party|invite|come to/i.test(lower)){subject='Invitation';body='I would love it if you could come. '+(reason?reason.charAt(0).toUpperCase()+reason.slice(1)+'. ':'There will be games, food and music. ')+'Please let me know if you can make it — hope you can join us!';}
        else{subject='Hello';body=(reason?reason.charAt(0).toUpperCase()+reason.slice(1)+'. ':'')+'Please let me know what you think, and I can explain more if that helps.';}
        const sign=name?('Kind regards,\n'+name):'Kind regards,\n[your name]';
        return 'Here is a draft (edit it in your own words before sending):\n\nSubject: '+subject+'\n\n'+greet+'\n\n'+body+'\n\n'+sign+(name?'':'\n\nTip: replace [your name] — or tell me "my name is …" and I will fill it in next time.');
      }
      const sm=text.match(/\b(?:write|make|tell me)(?:\s+a|\s+an)?\s+(?:short\s+|little\s+|funny\s+)?(story|poem|tale)\b(?:\s+(?:about|for|called|titled)\s+(.+?))?\s*\??$/i);
      if(sm){
        const isPoem=sm[1].toLowerCase()==='poem';
        const topic=((sm[2]||'a small adventure').trim().replace(/\.$/,'').slice(0,90))||'a small adventure';
        lastTopic=topic;
        const hero=(name?name.split(/\s+/)[0]:'Milo');
        let place='a quiet little town';
        if(/dragon|knight|castle|wizard|magic|kingdom|fairy/.test(lower))place='a kingdom of misty hills and old castles';
        else if(/sea|ocean|boat|pirate|island|beach/.test(lower))place='a fishing village beside a sparkling sea';
        else if(/space|rocket|planet|moon|star|alien/.test(lower))place='a sleepy village under a sky full of stars';
        else if(/forest|tree|animal|wolf|fox|bear/.test(lower))place='the edge of a deep, whispering forest';
        else if(/school/.test(lower))place='a small school at the start of term';
        if(isPoem)return 'Here is a short poem about '+topic+':\n\nIn '+place+', where the morning light\nturns every raindrop bright,\n'+hero+' found '+topic+' waiting there,\na small and wonderful surprise.\n\nIt whispered hopes and hummed a tune\nbeneath the sun and silver moon;\nand '+hero+' smiled, for now they knew\nthe magic had been waiting — just for you.\n\nWant a longer one? Say "make it longer" — or ask for a story version.';
        return 'Here is a short story about '+topic+':\n\nOne bright morning in '+place+', '+hero+' woke up thinking it would be an ordinary day. Then something about '+topic+' caught their eye — small at first and easy to miss, but impossible to ignore once noticed.\n\n'+hero+' followed the clue through busy streets and quiet corners, solving one small puzzle after another. Halfway there, a friendly stranger offered help — but asked for something brave in return. '+hero+' took a deep breath and agreed.\n\nBy sunset, the secret of '+topic+' was solved, and '+place+' felt a little more magical than before. "Maybe ordinary days are just adventures in disguise," '+hero+' said, smiling all the way home.\n\nWant more? Say "make it longer" — or tell me what happens next.';
      }
    }

    // how are you / who are you already handled; OS self-knowledge next
    for(const [re,ans] of SELF){ if(re.test(text)) return ans; }

    // word meanings
    m=text.match(/(?:what does|what\u2019s|meaning of|define)\s+(?:an?\s+)?([a-z][a-z'-]{2,})\s+(?:mean\b.*)?\??$/i);
    if(m&&GLOSSARY[m[1].toLowerCase()]) return '"'+m[1]+'" means: '+GLOSSARY[m[1].toLowerCase()]+'.';

    { // direct knowledge lookup for why/how questions the explain phrasing misses
      if(/\b(why|explain|describe|define|what is|what's|how does|how do|tell me)\b/i.test(lower)){
        const en2=kbFor(text);
        if(en2){lastTopic=en2[1]; if(/\b(simply|simple|kid|10 year)\b/i.test(lower))return 'Simply put ('+en2[1]+'): '+en2[2]+'\n\n'+sentences(en2[3])[0]; return en2[1].charAt(0).toUpperCase()+en2[1].slice(1)+': '+en2[3]+'\n\nWant an example? Say "give me an example".';}
      }
    }

    // explain a topic (with typo tolerance via kbFor)
    const em=text.match(/\b(?:explain|describe|define|teach me about|tell me about|what is|how does|how do|what\u2019s|whats)\b\s+(.+?)\??$/i);
    if(em||/\bexplain\b/i.test(lower)){
      let topic=(em?em[1]:text).trim();
      topic=topic.replace(/^(simply|in detail|in simple words)\s+/i,'').replace(/\s+(simply|in detail|in simple words)$/i,'').trim();
      if(/^(it|that|this)$/i.test(topic)&&lastTopic) topic=lastTopic;
      const entry=kbFor(topic)||kbFor(text);
      if(entry){
        lastTopic=entry[1];
        if(/\b(simply|simple words|kid|10 year|eli5)\b/i.test(lower)) return 'Simply put ('+entry[1]+'): '+entry[2]+'\n\n'+sentences(entry[3])[0]+'\n\nWant more? Say "explain '+entry[1]+' in detail".';
        if(/\b(in detail|deeper|more detail)\b/i.test(lower)){
          const deep=sentences(entry[3]).map((s,i)=>'- '+s).join('\n');
          return entry[1]+' in detail:\n\n'+entry[3]+'\n\nKey points:\n'+deep;
        }
        return entry[1].charAt(0).toUpperCase()+entry[1].slice(1)+': '+entry[3];
      }
      const terms=keyTerms(topic).join(', ');
      lastTopic=topic;
      const guide=/cell|atom|energy|planet|volcano|electric|magnet|force|evol|species|organ|plant|animal|body|blood|brain|disease|germ|climate|weather|rock|earth|moon|sun|space|bacter|virus/i.test(topic)?'For a science topic, your book or notes will have: (1) a definition sentence, (2) how it works step by step, (3) an example, and (4) the exact key words.':'For this topic, your book or notes will have the exact wording — look for a definition first, then why it happens, then an example.';
      return 'Let’s think about "'+topic+'" properly.\n\nHonest note first: I do not have a ready-made fact about "'+topic+'" stored on this device, so I will not guess facts and pretend I know. '+guide+(terms?'\nKey words in your topic: '+terms+'.':'')+'\nFinish with a one-sentence summary in your own words — that is usually the exact sentence tests are looking for.\n\nHere is what I can do right now:\n- Paste your notes or book text in "Understand a text" below and tap Summarise or Explain simply — then I work on the real thing, not a guess.\n- Say "make a study plan for '+topic+'" or "quiz me on '+topic+'" and I will build the learning around it.\n- Ask a narrower piece (a definition, a cause, an example) and I may know that exact piece.';

    }

    // how-to procedures
    if(/\bhow (?:do|can) i\b/i.test(lower)){
      const goal=text.replace(/^\s*how (?:do|can) i\s+/i,'').replace(/\?$/,'').trim();
      const domain=/cook|bake|recipe|food/.test(lower)?'cook':/study|revise|learn|homework|exam/.test(lower)?'study':/draw|paint|sketch/.test(lower)?'draw':/code|program|game|app|website/.test(lower)?'build':/write|essay|story/.test(lower)?'write':/run|exercise|fitness/.test(lower)?'exercise':'plan';
      const plans={
        cook:'1) Pick one simple recipe and read it all the way through first.\n2) Gather ingredients and tools before you start (mise en place).\n3) Do the steps in order, tasting as you go.\n4) Plate it up and note what you would change next time.',
        study:daysStudyPlan(goal,''),
        draw:'1) Start with light, rough shapes \u2014 no details yet.\n2) Add the biggest shapes, then medium details, then small ones.\n3) Check proportions against real life and erase guidelines.\n4) Darken the final lines and add shading last.',
        build:'1) Write your idea in one sentence: what does it do, and for whom?\n2) Build the tiniest working version first (one screen, one button).\n3) Test it, then add one feature at a time.\nIn the OS, that loop is: ⓩAI Builder for a starter, ⓩcode to edit and insert files, Publish to share.',
        write:'1) Say the main point in one sentence.\n2) List 3 supporting points or moments, in order.\n3) Write a rough draft quickly \u2014 messy is fine.\n4) Read it aloud, fix the confusing bits, and polish the ending.',
        exercise:'1) Choose something you enjoy \u2014 walking, cycling, dancing, a sport.\n2) Start short (10 minutes) and build up weekly.\n3) Warm up gently, then cool down.\n4) Track it in Planner with simple add-a-task commands like "add a task to walk for 10 minutes".',
        plan:'1) Write the goal in one sentence.\n2) List every step, smallest first step at the top.\n3) Put dates/times next to the steps that need them.\n4) Do the first tiny step today, then re-plan with what you learned.'
      };
      return 'Here is a practical way to "'+goal+'":\n\n'+plans[domain]+'\n\nWant me to turn that into a task list? Say "make tasks from that".';
    }

    if(/\b(ideas?|brainstorm|suggest)\b/i.test(lower)){
      const topic=topicOf(text);
      const liked=mem.like?(" (you like "+mem.like+", so lean into that)"):"";
      return 'Here are starting ideas for "'+topic+'"'+liked+':\n\n- Start tiny: make a 10-minute version first, then improve it.\n- Give it a name and one clear goal \u2014 what should someone get from it?\n- Add one fun twist that makes it yours.\n- Think about who it is for and what they would try first.\n- Finish with a simple test: show it to someone and watch what they do.\n\nTell me which idea you like and I will turn it into a plan or a draft.';
    }
    m=text.match(/\b(?:write|make|tell me) a (?:short )?(story|poem)\b(?:\s+about\s+(.+?))?\??$/i);
    if(m){
      const topic=((m[3]||'a small adventure').trim().replace(/\.$/,''));
      const who=name?(' with '+name):'';
      if(m[2].toLowerCase()==='poem') return 'Here is a short poem about '+topic+':\n\nThe morning wakes to '+topic+',\nsoft light spills across the day;\na small idea, a hopeful start'+who+',\nthat finds its own bright way.\n\nWant more? Say "make it longer" \u2014 or ask for a story version.';
      return 'Here is a short story opening about '+topic+':\n\nIt began on an ordinary morning, when '+topic+' did not seem special at all \u2014 until one small thing went unexpectedly right. "Maybe today is the day things change," said the narrator'+who+'. And with that, the adventure began.\n\nWant me to keep going? Tell me what happens next, or say "explain more".';
    }
    if(/\b(joke|make me laugh|funny)\b/i.test(lower)){
      const JOKES=['Why did the computer go to the doctor? Because it had a virus!','Why do programmers prefer dark mode? Because light attracts bugs.','What do you call a fake noodle? An impasta!','Why did the scarecrow win an award? Because he was outstanding in his field.','I told my computer I needed a break, and now it will not stop sending me KitKat ads.'];
      let h=0; for(const c of lower) h=(h*31+c.charCodeAt(0))>>>0;
      return JOKES[h%JOKES.length]+' Want another? Ask me for another joke.';
    }
    if(/\b(homework|revise|revision|study|exam|learn)\b/i.test(lower)){
      const when=(text.match(/\b(on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)|tomorrow|next week)\b/i)||[])[1]||'';
      lastTopic=topicOf(text);
      return daysStudyPlan(lastTopic,when);
    }
    if(/\blonger|more detail|explain more\b/i.test(lower)){
      if(src){lastResult=toolReply('explain',src);return lastResult;}
    }

    const terms=keyTerms(text);
    const topic=topicOf(text);
    lastTopic=topic;
    let h=0; for(const c of lower) h=(h*31+c.charCodeAt(0))>>>0;
    const catName=/cell|atom|energy|planet|volcano|electric|magnet|force|evol|species|organ|plant|animal|body|blood|brain|disease|germ|climate|weather|rock|earth|moon|sun|space|bacter|virus|gas|liquid|solid/i.test(text)?'science':/(history|war|roman|egypt|viking|ancient|king|queen|century|invent|discover)/i.test(text)?'history':/(town|city|country|river|mountain|map|continent|ocean|capital|place|region|village)/i.test(text)?'geography':/essay|story|grammar|word|sentence|punctuat|metaphor|simile|poet/i.test(text)?'english':/code|program|app|website|game|computer|software|html/i.test(text)?'code':/money|price|cost|pay|bank|budget|save|earn|tax|bill|shop/i.test(text)?'money':null;
    const catHelp={
      science:'For a science topic, pin these down: (1) a one-sentence definition, (2) the mechanism — what pushes, pulls, flows or changes, step by step, (3) one concrete example, and (4) the key words your book uses for it.',
      history:'For a history topic, hunt for: who was involved, where and when it happened, why it happened (causes), what changed afterwards, and which sources (letters, objects, records) tell us about it.',
      geography:'For a place topic, check: where it is (direction, nearby landmarks, map symbols), what the land and weather are like (physical features), and how people live and work there (human features).',
      english:'For writing, use: point first, three supporting examples or moments in order, a rough draft fast, then read it aloud and fix the confusing bits. Paste a draft below and tap "Improve writing" to tidy it.',
      code:'For making/building, use the smallest-version loop: one-sentence idea, tiniest working version, test it, fix one bug at a time. In the OS that is ⓩAI Builder to start, ⓩcode to edit, Publish to share.',
      money:'For money, list what comes in and what goes out, add totals before judging, and check rates and percentages carefully — small percentages on big amounts matter.'
    };
    if(catName)return 'I don’t have a ready-made fact about "'+topic+'" stored on this device, so I won’t guess exact facts — but here is how to think it through:\n\n'+catHelp[catName]+(terms.length?'\n\nKey words in your message: '+terms.join(', ')+'.':'')+'\n\nFastest help I can give right now:\n- Paste your book, notes or article in "Understand a text" below and tap Summarise / Explain simply — I work on your real text.\n- Say "make a study plan for '+topic+'" or "quiz me on '+topic+'" and I will build the learning around it.\n- Ask a narrower question and I may know that piece exactly.';
    return 'I don’t have a ready-made answer for "'+topic+'" stored on this device, so I won’t invent facts — but I can still move this forward with you:\n\n1) Tell me the kind of help you want: the fact, a plan, maths, or words for a message.\n2) Paste the text you are working from in "Understand a text" below and I can summarise, explain, plan, draft or safety-check the real thing.\n3) Or ask a narrower question — maths, conversions, dates, explanations, quizzes, drafts and plans are where I am strongest, and I remember what you tell me on this device.'+(terms.length?'\n\nWords I noticed in your message: '+terms.join(', ')+'.':'');

  }

  function render(){
    logEl.replaceChildren();
    for(const mm of history){
      const d=el('div',undefined,'chat-msg '+(mm.role==='user'?'user':'ai'));
      d.append(el('div',mm.role==='user'?'You':'\u24e8TECHNOLOGIES AI','who'),el('div',mm.text));
      logEl.append(d);
    }
    logEl.scrollTop=logEl.scrollHeight;
  }
  function push(role,text){
    history.push({role,text:String(text).slice(0,4000),at:Date.now()});
    if(history.length>80) history=history.slice(-80);
    save('aiChat',history); render();
  }
  function refreshMemoryUI(){
    const list=$('memory-list'); if(!list) return;
    const mem=getMem(); const rows=[];
    if(mem.name) rows.push({text:'Name: '+mem.name,kind:'name'});
    if(mem.like) rows.push({text:'Likes: '+mem.like,kind:'like'});
    if(mem.favourite) rows.push({text:'Favourite: '+mem.favourite,kind:'favourite'});
    if(mem.age) rows.push({text:'Age: '+mem.age,kind:'age'});
    if(mem.schoolYear) rows.push({text:'School year: '+mem.schoolYear,kind:'schoolYear'});
    if(Array.isArray(mem.facts)) mem.facts.forEach((f,i)=>rows.push({text:String(f),kind:'fact',index:i}));
    list.replaceChildren();
    for(const row of rows){
      const li=el('li'); li.append(document.createTextNode(row.text));
      const del=el('button','\u00d7','ai-mem-del'); del.type='button'; del.title='Forget this'; del.setAttribute('aria-label','Forget: '+row.text);
      del.addEventListener('click',()=>{const mm=getMem(); if(row.kind==='fact'){if(Array.isArray(mm.facts))mm.facts.splice(row.index,1)}else{delete mm[row.kind]} setMem(mm);});
      li.append(del); list.append(li);
    }
    const empty=$('memory-empty'); if(empty) empty.hidden=rows.length>0;
  }
  function sendChat(rawText){
    const text=(rawText!==undefined?String(rawText):chatInput.value).trim(); if(!text) return;
    chatInput.value='';
    push('user',text); lastUserText=text;
    const steps=['Reading your message\u2026','Checking what you told me before\u2026','Working out the best reply\u2026'];
    let stepIndex=0;
    thinkingEl.hidden=false;
    const showStep=()=>{thinkingEl.textContent='\u24e8TECHNOLOGIES AI is thinking \u2014 '+steps[Math.min(stepIndex,steps.length-1)]};
    showStep();
    const timer=setInterval(()=>{stepIndex++;showStep()},160);
    setTimeout(()=>{
      clearInterval(timer); thinkingEl.hidden=true;
      let reply;
      try{reply=think(text)}catch(e){reply='Sorry, I hit a snag thinking about that. Try asking again a different way, or paste the text below and use one of the tools.'}
      lastAssistantText=reply;
      push('assistant',reply);
      refreshMemoryUI();
      chatInput.focus();
    },480);
  }
  form.addEventListener('submit',e=>{e.preventDefault();sendChat()});
  document.querySelectorAll('[data-chip]').forEach(b=>b.addEventListener('click',()=>sendChat(b.dataset.chip)));
  const clearBtn=$('clear-chat');
  if(clearBtn) clearBtn.onclick=()=>{history=[];save('aiChat',history);lastUserText='';lastAssistantText='';lastResult='';lastTopic='';thinkingEl.textContent='';thinkingEl.hidden=true;render();seedWelcome();};
  const clearMemBtn=$('clear-memory');
  if(clearMemBtn) clearMemBtn.onclick=()=>{save('aiMemory',{});refreshMemoryUI();push('assistant','Done \u2014 I have forgotten everything you told me on this device. Say "my name is \u2026" any time to start again.');};

  const TOOL_LABELS={summarize:'Summarised',explain:'Explained simply',plan:'Made a plan',extract:'Pulled out the details',improve:'Improved the writing',sort:'Sorted the texts',safety:'Checked the safety',draft:'Drafted a message'};
  document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{
    const task=b.dataset.tool;
    const body=(pasteInput&&pasteInput.value.trim())||'';
    if(body.length<8){pasteStatus.textContent='Paste some text first, then tap a button.';if(pasteInput)pasteInput.focus();return;}
    const r=toolReply(task,body);
    pasteStatus.textContent=(TOOL_LABELS[task]||'Done')+'. See the chat above \u2014 now you can say "make it shorter" or "turn that into a plan". Nothing was uploaded.';
    push('assistant',(TOOL_LABELS[task]||'Done')+':\n\n'+(r.length>1400?r.slice(0,1400).trim()+'\n\u2026(full text is in my last answer)':r));
    lastAssistantText=lastResult;
  }));
  const copyBtn=$('copy-result');
  if(copyBtn) copyBtn.onclick=async()=>{
    const text=lastResult||lastAssistantText||'';
    if(!text.trim()){pasteStatus.textContent='Ask me something first, then copy the last answer.';return}
    try{await navigator.clipboard.writeText(text);pasteStatus.textContent='Last answer copied.'}catch{pasteStatus.textContent='Copy was blocked by the browser \u2014 select the text in the chat and use your device\u2019s Copy.'}
  };
  const dlBtn=$('download-result');
  if(dlBtn) dlBtn.onclick=()=>{
    const text=lastResult||lastAssistantText||'';
    if(!text.trim()){pasteStatus.textContent='Ask me something first, then download the last answer.';return}
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const a=el('a');a.href=url;a.download='\u24e8TECHNOLOGIES-AI-result.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);pasteStatus.textContent='Download started.';
  };

  function loadContext(){
    const c=load('aiContext',null);
    if(!c||typeof c!=='object'||typeof c.text!=='string'||!c.text.trim()) return;
    if(pasteInput) pasteInput.value=c.text.slice(0,20000);
    const source=typeof c.source==='string'?c.source:'Another app';
    const title=typeof c.title==='string'&&c.title?c.title:'Shared text';
    const label=$('context-label'); if(label) label.textContent='From '+source+': '+title+' \u2014 tap a button under the text box, or ask me about it in chat below.';
    const clr=$('clear-context'); if(clr) clr.hidden=false;
    pasteStatus.textContent='Text shared from '+source+'. Choose what to do with it.';
  }
  const clearCtx=$('clear-context');
  if(clearCtx) clearCtx.onclick=()=>{try{localStorage.removeItem('ztech-workspace:aiContext')}catch{} if(pasteInput)pasteInput.value=''; const label=$('context-label'); if(label) label.textContent='Paste homework notes, a long message, a plan or anything you want help with. Pick what to do \u2014 the result lands in the chat above.'; clearCtx.hidden=true; pasteStatus.textContent='Shared text cleared.';};
  loadContext();

  // OS-edition chrome: Start panel, Task View thumbnails, taskbar clock, window minimise, copy-last
  (function(){
    const startBtn=$('ai-start-btn'), panel=$('ai-start-panel'), tvBtn=$('ai-tv-btn'), tvBar=$('ai-taskview');
    const setStart=open=>{ if(!panel||!startBtn)return; panel.hidden=!open; panel.classList.toggle('open',open); startBtn.setAttribute('aria-expanded',String(open)); };
    if(startBtn&&panel){ startBtn.addEventListener('click',()=>setStart(panel.hidden)); document.addEventListener('keydown',e=>{if(e.key==='Escape'){setStart(false); if(tvBar)tvBar.hidden=true;}}); }
    if(tvBtn&&tvBar){ tvBtn.addEventListener('click',()=>{tvBar.hidden=!tvBar.hidden; tvBtn.setAttribute('aria-expanded',String(!tvBar.hidden));}); }
    document.querySelectorAll('[data-win]').forEach(card=>{
      card.addEventListener('click',()=>{
        const target=document.getElementById(card.dataset.win); if(!target)return;
        target.classList.remove('win-min'); target.scrollIntoView({behavior:'smooth',block:'start'});
        target.classList.add('win-flash'); setTimeout(()=>target.classList.remove('win-flash'),1600);
        const inp=target.querySelector('input,textarea'); if(inp)setTimeout(()=>inp.focus({preventScroll:true}),350);
      });
    });
    document.querySelectorAll('[data-win-min]').forEach(btn=>{
      btn.addEventListener('click',e=>{e.stopPropagation();const w=btn.closest('.ai-window');if(w)w.classList.toggle('win-min');});
    });
    document.querySelectorAll('[data-tv-jump]').forEach(b=>b.addEventListener('click',()=>{
      const t=document.getElementById(b.dataset.tvJump); if(!t)return; t.classList.remove('win-min'); t.scrollIntoView({behavior:'smooth',block:'start'}); t.classList.add('win-flash'); setTimeout(()=>t.classList.remove('win-flash'),1600); if(tvBar)tvBar.hidden=true;
    }));
    const clockEl=$('ai-clock');
    const tick=()=>{ if(!clockEl)return; const n=new Date(); clockEl.textContent=n.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})+' · '+n.toLocaleDateString(undefined,{day:'numeric',month:'short'}); };
    tick(); setInterval(tick,30000);
    const copyChat=$('copy-last-chat');
    if(copyChat)copyChat.addEventListener('click',async()=>{
      const t=lastResult||lastAssistantText||'';
      if(!t.trim()){copyChat.textContent='Ask first';setTimeout(()=>copyChat.textContent='Copy last answer',1600);return}
      try{await navigator.clipboard.writeText(t);copyChat.textContent='Copied ✓';}catch{copyChat.textContent='Copy blocked';}
      setTimeout(()=>copyChat.textContent='Copy last answer',1800);
    });
  })();

  function seedWelcome(){
    if(history.length) return;
    history=[{role:'assistant',text:'Hi! I\u2019m \u24e8TECHNOLOGIES AI, and this is my separate whole page. Type a message and I\u2019ll text back \u2014 ask a question, do some maths, say "my name is \u2026" and I\u2019ll remember it on this device. You can also paste text below and tap Summarise, Explain, Plan or Check safety. Try "explain gravity simply", "quiz me on the Moon", "What is the capital of France?" or "Solve 2x + 3 = 11". Tap the glowing \u24e9 Start or Task View at the bottom to jump between OS windows.',at:Date.now()}];
    save('aiChat',history); render();
  }
  seedWelcome();
  refreshMemoryUI();
})();
