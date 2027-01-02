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
  function kbFor(text){
    for(const e of KB){ if(e[0].test(text)) return e; }
    const toks=[...new Set(words(text))];
    let best=null,bestScore=0;
    for(const e of KB){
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
      [/(\d+(?:\.\d+)?)\s*(?:gallons?)\b.*\b(?:litres?|liters?|l)\b/,1,'US gallons = litres',3.78541]
    ];
    if(/celsius|fahrenheit/i.test(lower)){
      const c=lower.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:celsius|centigrade|°c|c\b)/);
      const f=lower.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?(?:fahrenheit|°f|f\b)/);
      if(c&&/fahrenheit/.test(lower)) return c[1]+'°C = '+fmtNum(parseFloat(c[1])*9/5+32)+'°F. (Formula: ×9/5 then +32.)';
      if(f&&/celsius|centigrade/.test(lower)) return f[1]+'°F = '+fmtNum((parseFloat(f[1])-32)*5/9)+'°C. (Formula: −32 then ×5/9.)';
    }
    {
      const canon=u=>/mile/.test(u)?'miles':/kilomet|km/.test(u)?'kilometres':/pound|lb/.test(u)?'pounds':/kilogram|kg/.test(u)?'kilograms':/feet|foot|ft/.test(u)?'feet':/centimet|cm/.test(u)?'centimetres':/inch/.test(u)?'inches':/gallon/.test(u)?'US gallons':/litre|liter/.test(u)?'litres':/met(?:er|re)/.test(u)?'metres':null;
      const base=[['kilometres','miles',0.621371],['kilograms','pounds',2.20462],['metres','feet',3.28084],['centimetres','inches',0.393701],['litres','US gallons',0.264172]];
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

    // quizzes
    m=text.match(/\b(?:quiz|test) me on\s+(.+?)\??$/i);
    if(m){
      const entry=kbFor(m[1]);
      if(entry){
        lastTopic=entry[1];
        const ss=sentences(entry[3]).slice(0,3);
        return 'Quiz time on '+entry[1]+' \u2014 true or false?\n\n'+ss.map((s,i)=>(i+1)+') '+s).join('\n')+'\n\nAnswer in your own words, then ask "explain '+entry[1]+' in detail" to check. No peeking at the explanation above!';
      }
      return daysStudyPlan(topicOf(m[1]),'');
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

    // how are you / who are you already handled; OS self-knowledge next
    for(const [re,ans] of SELF){ if(re.test(text)) return ans; }

    // word meanings
    m=text.match(/(?:what does|what\u2019s|meaning of|define)\s+(?:an?\s+)?([a-z][a-z'-]{2,})\s+(?:mean\b.*)?\??$/i);
    if(m&&GLOSSARY[m[1].toLowerCase()]) return '"'+m[1]+'" means: '+GLOSSARY[m[1].toLowerCase()]+'.';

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
      return 'Let\u2019s think about "'+topic+'" step by step.\n\n1) Start with a simple definition sentence: what is it, in your own words?\n2) Break it into parts \u2014 what it is, how it works, and why it matters.'+(terms?'\nKey words in your topic: '+terms+'.':'')+'\n3) Add one real example, then finish with a one-sentence summary.\n\nHonest note: I do not have a ready-made fact about "'+topic+'" stored on this device, so check your book or class notes for the exact wording. Want a study plan? Say "make a study plan for '+topic+'". Paste your notes below and I will summarise them.';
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
    const ideas=[
      'Let\u2019s think about "'+topic+'" together.\n\n1) Break it down: do you need a fact, a plan, or words for a message?\n2) Key words here: '+(terms.length?terms.join(', '):'none spotted')+'.\n3) Pick one small next step and do that first.\n\nPaste the text you are working from in "Understand a text" below and I can summarise, explain, plan or check the real thing. Or ask a narrower question like "explain '+topic+' simply".',
      'Good question \u2014 here is how I would tackle "'+topic+'":\n\n- Pin down the exact question in one sentence.\n- Gather the key facts or words: '+(terms.length?terms.join(', '):'start with the words you already used')+'.\n- Put the answer together in short steps, then read it back.\n\nI work on-device without the internet, so for exact facts please check your book or notes. Paste your text below and I will work on it directly.'
    ];
    return ideas[h%2];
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
    const mem=getMem(); const lines=[];
    if(mem.name) lines.push('Name: '+mem.name);
    if(mem.like) lines.push('Likes: '+mem.like);
    if(mem.favourite) lines.push('Favourite: '+mem.favourite);
    if(Array.isArray(mem.facts)) for(const f of mem.facts) lines.push(f);
    list.replaceChildren();
    for(const line of lines){ const li=el('li',line); list.append(li); }
    const empty=$('memory-empty'); if(empty) empty.hidden=lines.length>0;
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

  function seedWelcome(){
    if(history.length) return;
    history=[{role:'assistant',text:'Hi! I\u2019m \u24e8TECHNOLOGIES AI, and this is my separate whole page. Type a message and I\u2019ll text back \u2014 ask a question, do some maths, say "my name is \u2026" and I\u2019ll remember it on this device. You can also paste text below and tap Summarise, Explain, Plan or Check safety. Try "explain gravity simply" or "quiz me on the Moon".',at:Date.now()}];
    save('aiChat',history); render();
  }
  seedWelcome();
  refreshMemoryUI();
})();
