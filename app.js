/* Johnson Family Game Night.
   The TV hosts a live room (Supabase Realtime); phones join with a PIN or QR.
   Private cards come from the `flaudjer` edge function, so each phone only ever sees its own card.
   Games: Flaugin, Parrot (id copycat), Tweakin (id glitch), Secret Agenda, RuleBreakers (id rules).
   Newer games live in games/*.js and register on window.GN_PLUGINS (see the PLUGINS section). */
(function(){
"use strict";
const SB_URL="https://hyxiagexyptzvetqjmnj.supabase.co";   // PFLX Applications project (gamenight_* tables)
const SB_KEY="sb_publishable_BtN0DbvxdMjshCpuc7mS_g_izfzJJ5j";
window.GN_FN=SB_URL+"/functions/v1/";   // for the scripts beside this one
const SRV="pflx";   // rooms and seats saved before the server move are ignored
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false},realtime:{heartbeatIntervalMs:10000}}):null;
const SITE=location.origin+location.pathname.replace(/index\.html$/,"");
const C=window.GN_CONTENT||{};
const FX=window.GN_FX||{play(){},vibrate(){},confetti(){},countUp(e,a,b){e.textContent=String(b)},unlock(){},isOn(){return false},setOn(){},setQuiet(){}};
const ANN=window.GN_ANN||{say(){},line(){},round(){},readySetGo(){},count(){},preload(){},voice(){return "off"},setVoice(){},setDuck(){},clear(){}};
/* Transition scenes: red, gold and green bars sweep across with a title card between screens. */
const Trans=(function(){
  let busyUntil=0,t1=0;
  function play(big,small,o){
    o=o||{};const box=$("trans");if(!box)return;
    if(FX.reduce&&!big)return;
    box.querySelector(".trans-card b").textContent=big||"";
    box.querySelector(".trans-card small").textContent=small||"";
    box.classList.toggle("bare",!big);box.classList.remove("go","v-bars","v-iris","v-stripes","v-curtain");void box.offsetWidth;
    const vs=["v-bars","v-iris","v-stripes","v-curtain"];box.classList.add("go",o.variant||vs[Math.floor(Math.random()*vs.length)]);
    const len=big?(o.long?1900:1500):750;busyUntil=Date.now()+len;
    clearTimeout(t1);t1=setTimeout(()=>box.classList.remove("go"),len+60);
    if(big&&!o.quiet)FX.play("swoosh");
  }
  return {play,busy:()=>Date.now()<busyUntil};
})();
function sceneFor(game,phase,round){
  if(story(game)&&mode==="host")return null;
  const PG=(window.GN_PLUGINS||{})[game];if(PG&&PG.scene){const r=PG.scene(phase,round);if(r!==undefined)return r}
  const G=GAMES[game]||{name:"Game Night"};
  if(phase==="cards")return ["Round "+round,G.name];
  if(phase==="play")return ["Open the gate!","RuleBreakers · Round "+round];
  if(phase==="clues")return ["Clue time!","One word each"];
  if(phase==="talk")return game==="copycat"?["Debate!","Sneak in your mission"]:game==="glitch"?["Investigate!","Ask questions"]:["Make your case!","Debate and make deals"];
  if(phase==="vote")return ["Vote!",G.name];
  if(phase==="final")return ["Final vote!",G.name];
  if(phase==="result")return ["Drumroll…","The reveal"];
  if(phase==="lobby")return [G.name,"Up next"];
  return null;
}
let booted=false;
/* Every game has its own world, cut scenes and connected score (world.js, avatars.js, score.js). */
const WORLD=window.GN_WORLD||{set(){},get(){return null},has(){return false}};
const CINE=window.GN_CINE||{play(){return 0},stop(){},playing(){return false}};
const SCORE=window.GN_SCORE||{go(){},cue(){return 0},stop(){},has(){return false},unlock(){},volume(){}};
const AV=window.GN_AV||null;
const MISSION=window.GN_MISSION||null;
const TW=window.GN_TWISTS||null,BEATS=window.GN_BEATS||null,TOUR=window.GN_TOUR||null,CPU=window.GN_CPU||null,GO=window.GN_GO||null,SAGA=window.GN_SAGA||null,SAVE=window.GN_SAVE||null,KEEP=window.GN_KEEP||null,UP=window.GN_UP||null,MINI=window.GN_MINI||null,SIDE=window.GN_SIDE||null,GEAR=window.GN_GEAR||null,CAT=window.GN_SAHAB||null;
const TUT=window.GN_TUT||{play(){},stop(){},has(){return false},playing(){return false}};
/* everybody tries the controls on their own phone before the first round of a game (walk.js) */
const WALK=window.GN_WALK||{init(){},gate(){return false},act(){},pub(){return null},stop(){},phone(){},open(){},close(){},has(){return false},playing(){return false}};
function story(g){return WORLD.has(g)}
/* Locked In has a place for each room, and Dungeons & Johnsons for each story. */
/* the world a level is played in (places.js) */
const placeOf=l=>l&&l.place&&window.GN_PLACES&&GN_PLACES.has(l.place)?l.place:null;
function worldVer(x){const s=x&&(typeof x.room==="string"?x.room:typeof x.story==="string"&&x.story.length<12?x.story:"");return s?(window.GN_PLANET_PLACES||{})[s]||s:null}
function avEl(av,mood,cls,name){return AV?AV.el(av,mood,cls,name):null}
function avOf(pid){const r=(H&&(H.roster.find(x=>x.pid===pid)||phones().find(x=>x.pid===pid)))||(P&&P.state&&(P.state.roster||[]).find(x=>x.pid===pid));return r?{av:r.av,name:r.name}:{av:null,name:"Someone"}}
function pic(pid,mood,cls){const a=avOf(pid),e=avEl(a.av,mood,cls,a.name);if(e&&UP&&UP.ready()&&UP.has(a,"glow"))e.classList.add("glowing");return e}
/* Sound cue in the game's own key, or the regular effect when the game has no score of its own. */
function cue(name,fallback){if(!FX.isOn())return 0;if(H&&mode==="host"&&SCORE.has(H.game))return SCORE.cue(H.game,name);if(fallback)FX.play(fallback);return 0}
function cineCast(ids){return ids.map(id=>avOf(id))}
function playCine(kind,o){return CINE.play(kind,Object.assign({game:H&&H.game,sound:FX.isOn()},o))}
/* Which cut scene plays when a phase starts. Games in games/*.js can bring their own with cine(phase, before). */
function cineFor(p,prev){
  const g=H.game,PG=PLUG[g];
  if(PG&&PG.cine){const c=PG.cine(p,prev);if(c&&MISSION)c[1].by=MISSION.kind(g);return c}
  return MISSION?MISSION.cine(p,prev,{H,nameOf,cast:cineCast,scene:ph=>PG&&PG.scene?PG.scene(ph,H.round):null}):null;
}
/* A cut scene shouldn't eat into anybody's time: push the clock back by as long as it runs. */
function holdClock(ms){
  const x=H.ext;let hit=false;
  if(H.clock&&!H.clock.done){H.clock.endsAt+=ms;H.endsAt=H.clock.endsAt;hit=true}
  if(x&&x.startsAt>Date.now()){x.startsAt+=ms;x.endsAt+=ms;hit=true}else if(x&&x.endsAt>Date.now()){x.endsAt+=ms;hit=true}
  if(hit){broadcast();renderHost()}
}
/* Background mood for each moment of a game (see bg.js). */
function moodFor(game,phase){
  if(phase==="night")return "night";
  if(["result","reveal","handEnd","turnEnd"].includes(phase))return "party";
  if(["vote","final","guess","verdict"].includes(phase))return "tense";
  if(["lobby","cards","ready","roles","bid","turn","clue","dawn"].includes(phase))return "hype";
  return "calm";
}
function setMood(m){if(window.GN_BG)window.GN_BG.mood(m)}
function animIn(node){if(!node||FX.reduce)return;node.classList.remove("view-in");void node.offsetWidth;node.classList.add("view-in");clearTimeout(node._animT);node._animT=setTimeout(()=>node.classList.remove("view-in"),1200)}
/* TV-side sounds: the TV and one-phone games get effects and the announcer; players' phones get quieter effects and vibration. */
function tvSound(){return mode==="host"||mode==="local"||mode==="home"}

const PACKS={
  animals:{name:"Animals",blurb:"Furry, scaly, feathery",words:["Giraffe","Penguin","Elephant","Octopus","Kangaroo","Hamster","Crocodile","Owl","Dolphin","Zebra","Turtle","Panda","Bee","Flamingo","Horse","Shark"]},
  food:{name:"Food",blurb:"Snacks and dinners",words:["Pizza","Pancakes","Spaghetti","Watermelon","Popcorn","Ice cream","Sandwich","Mango","Sushi","Tacos","Cereal","Carrot","Cupcake","Fried rice","Banana","Cheese"]},
  house:{name:"Around the House",blurb:"Things you'd find at home",words:["Toothbrush","Sofa","Fridge","Pillow","Washing machine","Lamp","Bathtub","Remote control","Mirror","Backpack","Umbrella","Blanket","Doorbell","Microwave","Broom","Stairs"]},
  places:{name:"Places",blurb:"Where would you be?",words:["Beach","Zoo","Library","Airport","Supermarket","Hospital","Playground","Movie theater","Farm","Swimming pool","Museum","Train station","Camping tent","Bakery","Space station","Castle"]},
  sports:{name:"Sports & Games",blurb:"Play ball!",words:["Basketball","Soccer","Swimming","Tennis","Hide and seek","Skateboard","Chess","Bowling","Karate","Badminton","Tag","Jump rope","Baseball","Volleyball","Surfing","Hopscotch"]},
  jobs:{name:"Jobs",blurb:"Who does what",words:["Teacher","Firefighter","Chef","Doctor","Pilot","Farmer","Astronaut","Dentist","Police officer","Artist","Mail carrier","Vet","Builder","Scientist","Librarian","Lifeguard"]},
  school:{name:"School Day",blurb:"Classroom things",words:["Pencil","Whiteboard","Lunchbox","Recess","Homework","Calculator","Globe","Scissors","School bus","Glue stick","Field trip","Spelling test","Backpack","Gym class","Ruler","Library card"]},
  weather:{name:"Nature & Weather",blurb:"Outside the window",words:["Rainbow","Thunder","Volcano","Snowman","Waterfall","Tornado","Sunset","Mountain","Puddle","Desert","Rainforest","Moon","Ocean","Lightning","Cave","Island"]}
};
Object.assign(PACKS,window.GN_PACKS||{});  /* content-more.js */
const PACK_ORDER=Object.keys(PACKS);

/* What each game needs from the shared screens. */
const GAMES={
  flaugin:{name:"Flaugin",min:3,local:true,seg:"Flaugers",timer:120,timerLabel:"Two-minute talk timer",
    sub:{local:"Everyone shares one phone and takes turns peeking.",host:"Pick a pack, then open a room. Everyone joins on their own phone."},
    rules:["Flaugin’ is said FLAW-jin, and the player doing it is the Flauger (FLAW-jer). It’s Memphis slang for lying or fronting.","Everyone looks at their secret card. The Flauger’s card has no word.","Go around the table. Everyone says one word that fits the secret.","Talk it over, then vote out the player you think is flaugin’.","A caught Flauger gets one guess at the word to steal the round.","Optional Troll: knows the word but wants to get voted out. Vote out the Troll and the Troll gets +3, and the Flauger gets away with +2."]},
  copycat:{name:"Parrot",min:3,local:true,seg:"Parrots",timer:90,timerLabel:"90-second debate timer",
    sub:{local:"Everyone shares one phone and peeks at their mission.",host:"Open a room. Everyone gets their mission on their own phone."},
    rules:["Everyone gets a secret mission. The Parrot’s mission is a little different, and they know it, so they have to parrot everyone else.","The TV shows a debate topic. Talk it out while you secretly complete your mission.","Vote for the player you think had the odd mission.","Catch the Parrot: +2 for every correct vote. Parrot escapes: +4."]},
  glitch:{name:"Tweakin",min:3,local:true,seg:"Players tweakin’",timer:180,timerLabel:"3-minute investigation timer",
    sub:{local:"Everyone shares one phone and reads their case file.",host:"Open a room. Everyone reads their case file on their own phone."},
    rules:["Tweakin’ (TWEE-kin) is Black American slang for acting off or getting it wrong.","Everyone gets the same case file, except one file has some details changed.","Nobody knows if their file is the one that’s off, not even the player who’s tweakin’.","Ask questions and compare details. Don’t just read your file out loud!","Catch who’s tweakin’: +3 for every correct vote. Get away with it: +4."]},
  agenda:{name:"Secret Agenda",min:3,local:false,seg:null,timer:180,timerLabel:"3-minute debate timer",
    sub:{host:"Open a room. Everyone gets a secret agenda on their phone."},
    rules:["The TV shows a family decision with four choices.","Everyone gets a secret agenda and makes a secret first pick.","Debate and negotiate, then everyone casts a final vote.","Every agenda that comes true scores 3 points. Allies and rivals are revealed at the end."]},
  rules:{name:"RuleBreakers",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone tests words on their own phone."},
    rules:["The gate on the TV has a secret rule.","Type a word or number on your phone. The TV shows ACCEPTED or REJECTED for everyone.","When you think you know the rule, pick it from the list. Guesses are limited (2 by default).","First to crack it: +5. Everyone else who cracks it: +2."]}
};

/* ---------- small helpers ---------- */
const store={
  get(k,d){try{const v=localStorage.getItem("flaudjer:"+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("flaudjer:"+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem("flaudjer:"+k)}catch(e){}}
};
const $=id=>document.getElementById(id);
const VIEWS=["vCup","vBoard","vHome","vSetup","vPass","vClues","vVote","vGuess","vResult","vHost","vJoin","vPlayer"];
function show(id){if(id!=="vHost"&&window.GN_CAST)GN_CAST.clear();const was=VIEWS.find(v=>!$(v).hidden);
  if(id!=="vHost"&&id!=="vPlayer"){FX.setGame(null);WORLD.set((id==="vPass"||id==="vClues"||id==="vVote"||id==="vResult")&&typeof game!=="undefined"&&game?game.type:null);CINE.stop(true);TUT.stop()}
  setMood(id==="vPass"?"hype":id==="vVote"||id==="vGuess"?"tense":id==="vResult"?"party":id==="vHost"&&typeof H!=="undefined"&&H?moodFor(H.game,H.phase):"calm");if(booted&&was&&was!==id&&!Trans.busy()&&["vHome","vSetup","vJoin","vHost","vPlayer"].includes(id))Trans.play();VIEWS.forEach(v=>{$(v).hidden=v!==id});document.body.classList.toggle("at-home",id==="vHome");$("exitBtn").hidden=id==="vHome";window.scrollTo(0,0);if(was!==id&&id!=="vHost"&&id!=="vPlayer")animIn($(id));if(booted)saveBtn();if(window.GN_SHIP)GN_SHIP.view(id);if(typeof Music!=="undefined")Music.sync()}
function el(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null)continue;if(k==="class")e.className=v;else if(k==="text")e.textContent=v;else if(k.startsWith("on"))e[k]=v;else e.setAttribute(k,v)}kids.forEach(c=>c!=null&&e.append(c));return e}
function rnd(n){try{const u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]%n}catch(e){return Math.floor(Math.random()*n)}}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/* Pick the odd player(s) fairly: whoever had it in the last couple of rounds gets a lower chance, so streaks don't feel rigged. */
function pickFakers(names,count){
  const night=store.get("oddNight",{at:Date.now(),counts:{},recent:[]});
  if(Date.now()-night.at>12*3600e3){night.counts={};night.recent=[]}
  const recent=night.recent,counts=night.counts;
  const minC=Math.min(...names.map(n=>counts[n]||0));
  const weightOf=n=>(recent[0]&&recent[0].includes(n)?0.12:recent[1]&&recent[1].includes(n)?0.45:1)/(1+1.6*((counts[n]||0)-minC));
  const pool=names.map((n,i)=>({i,w:weightOf(n)}));const out=[];
  while(out.length<count&&pool.length){
    const total=pool.reduce((t,x)=>t+x.w,0);let r=(rnd(1e6)/1e6)*total,k=0;
    for(;k<pool.length-1;k++){r-=pool[k].w;if(r<0)break}
    out.push(pool[k].i);pool.splice(k,1);
  }
  out.forEach(i=>counts[names[i]]=(counts[names[i]]||0)+1);
  night.at=Date.now();night.recent=[out.map(i=>names[i])].concat(recent).slice(0,3);store.set("oddNight",night);
  return out;
}
/* Pick a content round we haven't seen lately. */
function pickRound(game,list){
  const key="seen:"+game;let seen=store.get(key,[]);
  let pool=list.map((_,i)=>i).filter(i=>!seen.includes(i));
  if(!pool.length){seen=[];pool=list.map((_,i)=>i)}
  const i=pool[rnd(pool.length)];store.set(key,seen.concat(i).slice(-Math.max(1,list.length-2)));
  return list[i];
}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
/* the room's PIN has its own button next to this line (door.js) */
function setTag(t){$("roundTag").textContent=String(t||"").replace(/( · )?\bRoom [A-Z]{4}\b/,"").replace(/^ · /,"")}
let wakeLock=null;
async function keepAwake(){try{if(navigator.wakeLock&&!wakeLock){wakeLock=await navigator.wakeLock.request("screen");wakeLock.addEventListener("release",()=>{wakeLock=null})}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&(mode==="host"||mode==="player"))keepAwake()});
async function api(body){
  let r,j;
  try{r=await fetch(SB_URL+"/functions/v1/gamenight",{method:"POST",headers:{"content-type":"application/json",apikey:SB_KEY},body:JSON.stringify(body)})}
  catch(e){throw new Error("Can't reach the game server. Check your Wi-Fi.")}
  try{j=await r.json()}catch(e){j={}}
  if(!r.ok||j.error)throw new Error(j.error||"Something went wrong. Try again.");
  if(H&&body.action==="dealCards")H.cards=body.cards;else if(H&&body.action==="setCards"&&body.round===H.round)H.cards=Object.assign({},H.cards,body.cards);
  return j;
}

/* ---------- settings ---------- */
(function forgetOldServer(){try{
  const h=store.get("host",null);if(h&&h.srv!==SRV)store.del("host");
  Object.keys(localStorage).forEach(k=>{if(k.indexOf("flaudjer:me:")===0){const v=JSON.parse(localStorage.getItem(k)||"null");if(!v||v.srv!==SRV)localStorage.removeItem(k)}});
}catch(e){}})();
const FAMILY=["Ennis","Coral","Esse","Eden"];
let players=store.get("players",FAMILY);
/* Anyone still on the old example names gets the family's names instead. */
if(JSON.stringify(players)===JSON.stringify(["Mom","Dad","Maya","Leo"])){players=FAMILY.slice();store.set("players",players)}
let scores=store.get("scores",{});
let packId=store.get("pack","animals");
let fibs=store.get("fibs",1);
let ruleKind=store.get("ruleKind","word");
let used=store.get("used",{});
let roundNo=store.get("round",0);
let curGame=store.get("game","flaugin");if(!GAMES[curGame])curGame="flaugin";
let mode="home";
function resolvePack(){if(H&&H.level&&PACKS[H.level.pack])return H.level.pack;return packId==="__mix"?shuffle(PACK_ORDER)[0]:packId}
function poolFor(pid){const p=PACKS[pid];const seen=used[pid]||[];let pool=p.words.filter(w=>!seen.includes(w));if(pool.length<2){used[pid]=[];store.set("used",used);pool=p.words.slice()}return pool}
function markUsed(pid,w){used[pid]=(used[pid]||[]).concat(w);store.set("used",used)}
function setGame(g){curGame=g;store.set("game",g)}
/* ---------- round clock ----------
   Cards: study time (TV rooms). Talking: a short countdown, then one turn per player or one question per fact
   (both optional), then open talk (optional). Voting: a vote clock. Every stretch advances by itself. */
const VOTE_SECS=45;
function buildSeq(g,phase,order){
  const c=cfg(g),q=[];
  if(phase==="cards"){if(c.study>0)q.push({k:"study",secs:c.study});return q}
  if(phase==="clues"||phase==="talk"||phase==="play"){
    q.push({k:"count",secs:3});
    if(g==="glitch"&&phase!=="play"&&c.ask>0)askList(order||[],phase==="talk"&&H&&H.meta?H.meta.labels.length:5).forEach(a=>q.push({k:"ask",who:a.who,fact:a.fact,secs:c.ask}));
    else if(phase!=="play"&&c.turn>0)(order||[]).forEach(w=>q.push({k:"turn",who:w,secs:c.turn}));
    if(c.timer>0)q.push({k:"open",secs:c.timer});
  }
  if(phase==="vote"||phase==="final")q.push({k:"vote",secs:VOTE_SECS});
  return q;
}
/* Tweakin: one hot-seat question per detail in the file. Everybody answers at least once (up to 10 questions). */
function askList(order,facts){
  const n=order.length;if(!n||!facts)return [];
  const total=Math.min(10,Math.max(facts,n));const f=shuffle(Array.from({length:facts},(_,i)=>i));
  return Array.from({length:total},(_,i)=>({who:order[i%n],fact:f[i%facts]}));
}
function newClock(seq){const C={seq,i:-1,endsAt:0,lastSec:null,done:!seq.length};if(seq.length)clockGo(C,0);return C}
function clockGo(C,i){C.i=i;C.lastSec=null;const g=C.seq[i];if(!g){C.done=true;C.endsAt=0;return false}C.endsAt=Date.now()+g.secs*1000;return true}
function clockSeg(C){return C&&!C.done?C.seq[C.i]:null}
function turnInfo(C){if(!C)return [0,0];const T=x=>x.k==="turn"||x.k==="ask";const turns=C.seq.filter(T);const no=C.seq.slice(0,C.i+1).filter(T).length;return [no,turns.length]}
function nextSpeaker(C){if(!C)return null;for(let j=C.i+1;j<C.seq.length;j++)if(C.seq[j].k==="turn"||C.seq[j].k==="ask")return C.seq[j].who;return null}
/* Sounds for each second. loud=false on a host that's on another screen. Returns true when the stretch has run out. */
function clockTick(C,loud){
  const g=clockSeg(C);if(!g)return false;
  const left=(C.endsAt-Date.now())/1000,sec=Math.ceil(left);
  if(sec!==C.lastSec){C.lastSec=sec;
    if(loud){
      const last=C.i===C.seq.length-1;
      if(g.k==="count"){if(sec>0&&sec<=3)ANN.count(sec);else if(sec>3)FX.play("tick");else if(sec<=0){ANN.say("go");if(!Music.sting("go"))FX.play("whoosh")}}
      else if(g.k==="study"||g.k==="turn"||g.k==="ask"||g.k==="vote"){if(sec>0&&sec<=5)FX.play("tick");else if(sec<=0){if(last){FX.play("buzzer");ANN.line("timeout")}else FX.play("vote")}}
      else if(g.k==="open"){if(sec===10&&g.secs>=30)ANN.line("hurry");else if(sec>0&&sec<=3)ANN.count(sec);else if(sec>0&&sec<10)FX.play("tick");else if(sec<=0){FX.play("buzzer");ANN.line("timeout")}}
    }
  }
  return left<=0;
}
function clockTitle(g,game,nameFn,me){
  if(!g)return "Time's up!";
  if(g.k==="study")return game==="agenda"?"Study your agenda":game==="glitch"?"Study your case file":"Study your card";
  if(g.k==="count")return "Get ready…";
  if(g.k==="turn")return g.who===me?"Your turn!":nameFn(g.who)+"'s turn";
  if(g.k==="ask")return g.who===me?"You're in the hot seat!":nameFn(g.who)+" is in the hot seat";
  if(g.k==="vote")return "Vote now";
  return game==="flaugin"?"Talk it over":game==="glitch"?"Open investigation":game==="rules"?"Time left":"Open debate";
}
/* Per-game settings, saved on this device. timer: seconds (0 = off). count: odd players when 6+ play. */
const CFG_DEFAULTS={flaugin:{study:15,turn:0,timer:90,count:1,clown:false},copycat:{study:15,turn:30,timer:60,count:1},glitch:{study:20,ask:20,timer:60,count:1,details:2},agenda:{study:20,turn:30,timer:90},rules:{timer:0,kind:"word",guesses:2}};
/* ---------- PLUGINS: games in games/*.js ---------- */
const PLUG=window.GN_PLUGINS||{};
Object.keys(PLUG).forEach(id=>{GAMES[id]=PLUG[id].config;if(PLUG[id].defaults)CFG_DEFAULTS[id]=PLUG[id].defaults});
/* Settings: the game's own, then this TV's, then the shorter ones of a family trip, then what the level asks for. */
const cfgBase=g=>Object.assign({},CFG_DEFAULTS[g]||{},store.get("cfg:"+g,{}));
/* clock settings a "Slow the Clock" upgrade stretches */
const CLOCKS=["turn","ask","timer","time","clock","day"];
function cfg(g){const c=cfgBase(g);if(H&&H.game===g&&mode!=="local"){if(TOUR)Object.assign(c,TOUR.set(g));if(H.level&&H.level.set)Object.assign(c,H.level.set);if(TOUR)TOUR.cap(g,c);if(TW&&H.phase!=="lobby"||TW&&dealing)TW.cfg(c);
  const slow=UP&&(dealing||H.phase!=="lobby")?UP.crew("clock"):0;if(slow)CLOCKS.forEach(k=>{if(c[k]>=10)c[k]=Math.round(c[k]*(1+slow*.1))})}return c}
/* ---------- levels ----------
   Every game has about ten (levels.js, or `levels` in games/*.js): {id,name,say,set, and whatever else the game reads from H.level}.
   A new one comes up each round, and none comes back until the rest have had a turn, on this TV. min: how many players it needs. */
/* Free play is any game, also the ones the story keeps for later. Only a season trip holds them back (tourney.js). */
const shown=g=>!!GAMES[g];
const tilesShown=()=>document.querySelectorAll(".game-tile[data-game]").forEach(t=>{if(GAMES[t.dataset.game]&&GAMES[t.dataset.game].story)t.hidden=!shown(t.dataset.game)});
const levelsOf=g=>(PLUG[g]&&PLUG[g].levels)||(window.GN_LEVELS||{})[g]||[];
function pickLevel(g,n){
  const all=levelsOf(g);if(!all.length)return null;const asked=H&&H.nextLevel&&all.find(l=>l.id===H.nextLevel);if(H)H.nextLevel=null;if(asked&&!(asked.min>n))return asked;const want=TOUR&&TOUR.on()?"":store.get("lvpick:"+g,"");
  const one=all.find(l=>l.id===want);if(one&&!(one.min>n))return one;
  if(PLUG[g]&&PLUG[g].votes&&!(TOUR&&TOUR.on()))return null;   // this game asks the family itself (`votes:true` in games/*.js)
  const list=all.filter(l=>!(l.min>n));if(GAMES[g].ladder&&list.length)return ladder(g,list)[0];const seen=store.get("lv:"+g,[]);let pool=list.filter(l=>!seen.includes(l.id));
  if(!pool.length){store.set("lv:"+g,seen.slice(-1));pool=list.filter(l=>l.id!==seen[seen.length-1]);if(!pool.length)pool=list}
  return pool[rnd(pool.length)];
}
/* Games that get harder as you go (ladder:true in games/*.js) come in order: first what the family hasn't beaten yet. Two tries without a win and the next one opens too. */
function ladder(g,list){
  const past=l=>{const b=SAVE&&SAVE.beat(g,l.id);return !!b&&(b.w>0||b.n>1)},todo=list.filter(l=>!past(l));if(todo.length)return todo.concat(list.filter(past));
  const seen=store.get("lv:"+g,[]),i=list.findIndex(l=>l.id===seen[seen.length-1]);return list.slice(i+1).concat(list.slice(0,i+1));
}
function markLevel(g,l){if(l)store.set("lv:"+g,store.get("lv:"+g,[]).filter(x=>x!==l.id).concat(l.id))}
function levelRow(g){
  const all=levelsOf(g);if(all.length<2)return null;const cur=all.some(l=>l.id===store.get("lvpick:"+g,""))?store.get("lvpick:"+g,""):"",seen=store.get("lv:"+g,[]),did=l=>{const b=SAVE&&SAVE.beat(g,l.id);return b?b.w?" ✓":" (played)":seen.includes(l.id)?" (played)":""},n=SAVE?SAVE.count(g,all):null;
  const s=el("select",{"aria-label":"Level",onchange:()=>{store.set("lvpick:"+g,s.value);FX.play("pop");renderHost()}},el("option",{value:"",text:PLUG[g]&&PLUG[g].votes?"Everybody votes on their phone":"Surprise us, a new one every round"}),...all.map(l=>el("option",{value:l.id,text:l.name+did(l)})));s.value=cur;
  const l=all.find(x=>x.id===cur);return el("div",{class:"level-row"},el("label",null,el("b",{text:"Level"}),s),l||n&&n[0]?el("p",{class:"sub",text:l?l.say:n[0]+" of "+n[1]+" levels beaten"}):null);
}
function setCfg(g,k,v){const c=store.get("cfg:"+g,{});c[k]=v;store.set("cfg:"+g,c)}
(function migrate(){const old=store.get("fibs",null);if(old===2&&!store.get("cfg:flaugin",null))setCfg("flaugin","count",2);
  if(store.get("timerOn",true)===false&&!store.get("cfg:flaugin",null))setCfg("flaugin","timer",0);
  const rk=store.get("ruleKind",null);if(rk&&!store.get("cfg:rules",null))setCfg("rules","kind",rk)})();

/* =====================================================================
   ROUND BUILDERS (shared by the TV and one-phone mode)
   Each returns {meta: public info for the TV, cards: {id: private card}, secret: host-only answers}.
   ===================================================================== */
function oddCount(n,g){return n>=6&&cfg(g||curGame).count===2?2:1}
/* The rounds that belong to the level being played, or all of them. */
function inLevel(list){const l=H&&mode!=="local"&&H.level&&H.level.tag,p=l?list.filter(r=>r.lv===l):[];return p.length?p:list}
function buildCopycat(ids,oddIdx){
  const r=pickRound("copycat",inLevel(C.copycat));
  const odd=oddIdx.map(i=>ids[i]);const cards={};
  ids.forEach(id=>{
    cards[id]=odd.includes(id)
      ?{kind:"copycat",odd:true,label:"You’re the Parrot",text:r.copy,hint:"You caught the Echo Bug. Everyone else has a different mission. Blend in!"+(odd.length>1?" There’s another Parrot too.":"")}
      :{kind:"copycat",odd:false,label:"Your mission",text:r.crowd,hint:"Somebody here has the Echo Bug, and a different mission. Find them."};
  });
  return {meta:{prompt:r.prompt},cards,secret:{odd,crowd:r.crowd,copy:r.copy,crowdLines:r.a,copyLines:r.b}};
}
function buildGlitch(ids,oddIdx){
  const c=pickRound("glitch",inLevel(C.glitch));
  const odd=oddIdx.map(i=>ids[i]);
  const changed=shuffle(c.facts.map((_,i)=>i)).slice(0,Math.max(1,Math.min(3,cfg("glitch").details||2))).sort((a,b)=>a-b);
  const truth=c.facts.map(f=>[f[0],f[1]]);
  const glitched=c.facts.map((f,i)=>[f[0],changed.includes(i)?f[2]:f[1]]);
  const cards={};
  ids.forEach(id=>{cards[id]={kind:"glitch",title:c.title,facts:odd.includes(id)?glitched:truth}});
  return {meta:{title:c.title,scene:c.scene,labels:truth.map(f=>f[0])},cards,secret:{odd,changed,truth,glitched}};
}
function agendaText(a,options,nameOf){
  const o=options[a.opt];
  switch(a.type){
    case "win":return "Get the family to choose "+o+".";
    case "not":return "Make sure "+o+" does NOT get chosen.";
    case "zero":return "Make sure nobody votes for "+o+" in the final vote.";
    case "switch":return "Get at least "+a.k+" other "+(a.k===1?"player":"players")+" to change their vote from their first pick.";
    case "match":return "End up voting for the same thing as "+nameOf(a.target)+".";
    case "pop":return "Make sure the most popular first pick does NOT win.";
  }
  return "";
}
function buildAgenda(ids,nameOf){
  const s=pickRound("agenda",inLevel(C.agenda));
  const [A,B,Cc,D]=shuffle([0,1,2,3]);const n=ids.length;
  const k=Math.max(1,Math.round((n-1)/3));
  const fixed=[{type:"win",opt:A},{type:"win",opt:B},{type:"not",opt:A}];
  const extra=shuffle([{type:"switch",k},{type:"match"},{type:"pop"},{type:"zero",opt:Cc},{type:"win",opt:Cc},{type:"not",opt:B},{type:"match"},{type:"win",opt:D},{type:"zero",opt:D},{type:"switch",k}]);
  let list=fixed.concat(extra);
  while(list.length<n)list.push(rnd(2)?{type:"win",opt:rnd(4)}:{type:"not",opt:rnd(4)});
  list=shuffle(list.slice(0,n));
  const agendas={},cards={};
  ids.forEach((id,i)=>{
    const a=Object.assign({},list[i]);
    if(a.type==="match"){const others=ids.filter(x=>x!==id);a.target=others[rnd(others.length)]}
    a.text=agendaText(a,s.options,nameOf);agendas[id]=a;
    cards[id]={kind:"agenda",label:"Your secret agenda",text:a.text,hint:"Keep it secret. It scores 3 points if it comes true."};
  });
  return {meta:{title:s.title,question:s.question,options:s.options},cards,secret:{agendas,leaks:buildLeaks(Object.values(agendas),s.options)}};
}
/* Things the TV lets slip during the debate. True every time, and never who. */
function buildLeaks(list,options){
  const say=a=>{const o=options[a.opt];return a.type==="win"?"Somebody here needs "+o+" to win.":a.type==="not"?"Somebody here is trying to stop "+o+".":a.type==="zero"?"Somebody here wants "+o+" to get zero votes.":a.type==="switch"?"Somebody here just wants people to change their minds.":a.type==="match"?"Somebody here is copying another person’s vote.":"Somebody here wants the crowd favorite to lose."};
  const seen=new Set();return shuffle(list).map(say).filter(t=>!seen.has(t)&&seen.add(t)).slice(0,3);
}
function leakTick(){
  if(!H||H.game!=="agenda"||H.phase!=="talk"||!H.secret||!H.secret.leaks||CINE.playing())return;
  const n=H.secret.leaks.length,total=H.clock?H.clock.seq.reduce((t,q)=>t+(q.k==="turn"||q.k==="open"?q.secs:0),0):0;
  const every=Math.max(14,Math.min(45,(total||90)/(n+1)))*1000,want=Math.min(n,Math.floor((Date.now()-H.epoch)/every));
  if(want>H.leakN){H.leakN=want;H.leakAt=Date.now();cue("danger","reject");Music.sync();broadcast();renderHost()}
}
function leanCounts(){const c=H.meta&&H.meta.options?H.meta.options.map(()=>0):[];Object.values(H.lean).forEach(o=>{if(c[o]!=null)c[o]++});return c}
function leakPanel(list,fresh){return list.length?el("div",{class:"leaks"},el("p",{class:"eyebrow",text:"Intercepted"}),...list.map((t,i)=>el("p",{class:"leak"+(fresh&&i===list.length-1?" new":""),text:t}))):null}
function leanMeter(options,counts,total){
  const box=el("div",{class:"lean"});
  options.forEach((o,i)=>box.append(el("div",{class:"lean-row"},el("span",{text:o}),el("i",null,el("u",{style:"width:"+(total?counts[i]/total*100:0)+"%"})),el("b",{text:String(counts[i])}))));return box;
}
function scoreAgendas(agendas,first,final,ids,options){
  const counts=options.map(()=>0);ids.forEach(id=>{if(final[id]!=null)counts[final[id]]++});
  const fc=options.map(()=>0);ids.forEach(id=>{if(first[id]!=null)fc[first[id]]++});
  const max=Math.max(...counts);const top=counts.map((c,i)=>c===max?i:-1).filter(i=>i>=0);
  const chosen=max>0&&top.length===1?top[0]:null;
  const fmax=Math.max(...fc);const ftop=fmax>0?fc.map((c,i)=>c===fmax?i:-1).filter(i=>i>=0):[];
  const results={};
  ids.forEach(id=>{
    const a=agendas[id];let done=false;
    if(a.type==="win")done=chosen===a.opt;
    else if(a.type==="not")done=chosen!==a.opt;
    else if(a.type==="zero")done=counts[a.opt]===0;
    else if(a.type==="switch")done=ids.filter(x=>x!==id&&first[x]!=null&&final[x]!=null&&first[x]!==final[x]).length>=a.k;
    else if(a.type==="match")done=final[id]!=null&&final[id]===final[a.target];
    else if(a.type==="pop")done=chosen==null||!ftop.includes(chosen);
    results[id]=done;
  });
  return {counts,firstCounts:fc,chosen,top,results};
}
function buildRules(){
  const rk=cfg("rules").kind;const kind=rk==="mix"?(rnd(2)?"word":"number"):rk;
  const only=H&&mode!=="local"&&H.level&&H.level.rules,few=only?C.rules[kind].filter(r=>only.includes(r.id)):[],pool=few.length>5?few:C.rules[kind];const rule=pickRound("rules-"+kind,pool);
  const decoys=shuffle(pool.filter(r=>r.id!==rule.id)).slice(0,5);
  const opts=shuffle([rule].concat(decoys));
  return {meta:{kind,yes:rule.yes,no:rule.no,options:opts.map(r=>r.text)},secret:{answer:opts.indexOf(rule),rule}};
}
function normalizeEntry(kind,raw){
  const t=String(raw||"").trim();
  if(kind==="number"){if(!/^\d{1,4}$/.test(t))return null;return String(parseInt(t,10))}
  const w=t.toLowerCase();if(!/^[a-z]{1,15}$/.test(w))return null;return w;
}
function testEntry(rule,kind,entry){return kind==="number"?!!rule.test(parseInt(entry,10)):!!rule.test(entry)}

/* ---------- secret card ---------- */
function cardFront(c){
  // Flaugin card (from the server) or a generic card from the builders above.
  if(!c)return {front:el("span",{text:""}),odd:false,tall:false};
  if(c.kind==="glitch"){
    const ul=el("ul",{class:"facts"});c.facts.forEach(f=>ul.append(el("li",null,el("b",{text:f[0]}),el("span",{text:f[1]}))));
    return {front:el("div",{style:"display:flex;flex-direction:column;gap:10px;width:100%;align-items:flex-start;text-align:left"},
      el("span",{class:"label",text:"Case file"}),el("span",{class:"case-title",text:c.title}),ul,
      el("span",{class:"hint",style:"font-size:.8rem",text:"One file has some wrong details. It might be yours."})),odd:false,tall:true};
  }
  if(c.kind==="copycat"||c.kind==="agenda"){
    return {front:el("div",{style:"display:flex;flex-direction:column;gap:12px;align-items:center"},
      el("span",{class:"label",text:c.label}),el("span",{class:"mission",text:c.text}),el("span",{class:"hint",text:c.hint})),odd:!!c.odd,tall:c.text.length>60};
  }
  // Flaugin
  const f=el("div",{style:"display:flex;flex-direction:column;gap:10px;align-items:center"});
  if(c.isFib){
    let h=c.pack?"Pack: "+c.pack+". Blend in!":"The Static cut you off before the password. Blend in!";
    if(c.twoFibs)h+=" There’s another Flauger too.";
    f.append(el("span",{class:"label",text:"You’re the"}),el("span",{class:"word",text:"Flauger"}),el("span",{class:"hint",text:h}));
  }else if(c.isClown){
    f.append(el("span",{class:"label",text:"You’re the Troll 🧌"}),el("span",{class:"word",text:c.word}),el("span",{class:"hint",text:"You know the word, but you WANT to get voted out. Act a little sus!"}));
  }else f.append(el("span",{class:"label",text:"Secret word"}),el("span",{class:"word",text:c.word}),el("span",{class:"hint",text:c.pack?"Pack: "+c.pack:""}));
  return {front:f,odd:!!c.isFib,tall:false,clown:!!c.isClown};
}
function makeCard(cardData,onPeek){
  const {front:inner,odd,tall,clown}=cardFront(cardData);
  const card=el("div",{class:"secret"+(odd?" fib":"")+(clown?" clown":"")+(tall?" tall":""),tabindex:"0",role:"button","aria-label":"Press and hold to see your card"});
  const back=el("div",{class:"back"},el("div",{class:"print",text:"?"}),el("span",{text:"Press and hold"}));
  const front=el("div",{class:"front"},inner);
  card.append(back,front);
  const bar=el("i");const meter=el("div",{class:"hold-meter","aria-hidden":"true"},bar);
  let raf=0,start=0,peeked=false;
  const down=e=>{if(e)e.preventDefault();start=performance.now();
    const step=()=>{const p=Math.min(1,(performance.now()-start)/450);bar.style.width=(p*100)+"%";
      if(p>=1){if(!card.classList.contains("peek")){FX.play("flip");FX.vibrate(15)}card.classList.add("peek");if(!peeked){peeked=true;onPeek&&onPeek()}return}
      raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
  const up=()=>{cancelAnimationFrame(raf);card.classList.remove("peek");if(!peeked)bar.style.width="0"};
  card.addEventListener("pointerdown",down);
  ["pointerup","pointerleave","pointercancel"].forEach(t=>card.addEventListener(t,up));
  card.addEventListener("contextmenu",e=>e.preventDefault());
  card.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat)down(e)});
  card.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")up()});
  return el("div",{style:"display:flex;flex-direction:column;align-items:center;gap:14px;width:100%"},card,meter);
}
function award(sc,outcome,ids,fibIds,votedId){
  if(outcome==="clowned"){sc[votedId]=(sc[votedId]||0)+3;fibIds.forEach(k=>sc[k]=(sc[k]||0)+2);return}
  if(outcome==="escaped")fibIds.forEach(k=>sc[k]=(sc[k]||0)+2);
  else if(outcome==="stole")sc[votedId]=(sc[votedId]||0)+1;
  else ids.forEach(k=>{if(!fibIds.includes(k))sc[k]=(sc[k]||0)+1});
}
function verdictText(outcome,fibText,votedName){
  if(outcome==="clowned")return ["Trolled!","lose","You voted out "+votedName+", the Troll. That's exactly what they wanted."];
  return outcome==="escaped"?[fibText+" got away!","lose",votedName?"You voted out "+votedName+", who knew the word.":"The vote was split, so nobody got voted out."]:
    outcome==="stole"?[votedName+" guessed it!","lose","Caught, but the Flauger still figured out the word."]:
    ["The family wins!","win","Flauger caught and the word stayed safe."];
}
const scorePrev={};
function renderScoreTable(body,rows,animate){
  body.textContent="";rows=rows.slice().sort((a,b)=>b[1]-a[1]);const top=rows.length?rows[0][1]:0;
  rows.forEach(([n,s],i)=>{
    const num=el("td",{text:String(s)});const name=el("td",{text:n});
    const tr=el("tr",s>0&&s===top?{class:"lead"}:null,name,num);
    if(animate)tr.style.animationDelay=(0.9+i*0.08)+"s";
    body.append(tr);
    const was=scorePrev[n];
    if(animate&&s!==(was==null?0:was)){const from=was==null?0:was;setTimeout(()=>FX.countUp(num,from,s,900),1100+i*80);num.textContent=String(from);if(s>from)name.append(el("span",{class:"plus",text:" +"+(s-from)}))}
    scorePrev[n]=s;
  });
  if(animate)body.closest("table")&&body.closest("table").classList.add("rise-rows");
}
/* Reveal panels shared by TV, phones and one-phone mode */
function oddLabel(game,n){return game==="copycat"?(n>1?"Parrots":"Parrot"):(n>1?"Players tweakin’":"Player tweakin’")}
function revealDetails(game,rv,nameOf){
  if(game==="copycat"){
    return el("div",{class:"panel"},el("h3",{text:"The missions"}),
      el("p",{style:"margin:0"},el("b",{text:"Everyone: "}),document.createTextNode(rv.crowd)),
      el("p",{style:"margin:0"},el("b",{text:oddLabel(game,rv.odd.length)+" ("+rv.odd.map(nameOf).join(" and ")+"): "}),document.createTextNode(rv.copy)));
  }
  if(game==="glitch"){
    const tb=el("tbody");
    rv.truth.forEach((f,i)=>{
      const bad=rv.changed.includes(i);
      tb.append(el("tr",null,el("td",{text:f[0]}),el("td",null,el("span",{text:f[1]}),bad?el("div",{class:"bad",text:"Their file said: "+rv.glitched[i][1]}):null)));
    });
    return el("div",{class:"panel"},el("h3",{text:"The real case file · tweakin’: "+rv.odd.map(nameOf).join(" and ")}),el("table",{class:"truth"},tb));
  }
  return el("span");
}

/* ---------- home ---------- */
/* The logo and the Home button. A round that's on is saved first, so nothing is lost; the TV's room stays open. */
let leaving=false,leaveAt=0;
const homeAsk=(t,ms=4000)=>saveAsk(t,ms,"exitBtn","Home");
async function goHome(yes){
  if(leaving)return;
  if(mode==="player"&&P&&P.state&&!P.closed&&yes!==true&&!confirmLeave())return;
  if(mode==="host"&&inPlay()&&Date.now()-leaveAt>6000){
    leaving=true;homeAsk("Saving…",20000);try{await saveExit(null,"exitBtn")}finally{leaving=false}
    if(mode!=="host")return;if(inPlay()){if(H.err){leaveAt=Date.now();homeAsk("Couldn't save. Leave anyway?",6000)}return}homeAsk("Home",0)}
  else if(mode==="host"&&inPlay())dropAuto();
  if(mode==="local"&&game&&["vPass","vClues","vVote","vGuess"].some(id=>!$(id).hidden)){saveLocal("exitBtn");if(game)return}
  if(mode==="host"&&midScene())return reboot();
  if(mode==="host"){WALK.stop();if(GO)GO.stopVote()}
  if(TOUR)TOUR.hidePick();
  if(window.GN_HOME)GN_HOME.home();
  if(mode==="player")leaveLive();       // their seat is remembered; home shows a Rejoin button
  // The TV's room stays open in the background, so everyone stays joined while you pick the next game.
  mode="home";setTag("");document.body.classList.remove("tv");renderHome();show("vHome");
}
/* A story scene or a mini game is a long chain of steps with no way to stop halfway, so leaving one opens the page fresh, on the home screen, with the same room. */
const midScene=()=>!!(GO&&GO.scenes()&&!GO.voting()||SAGA&&SAGA._.busy()||MINI&&MINI.playing()||TOUR&&TOUR.moving()||window.GN_PARTY&&GN_PARTY.busy()||SIDE&&SIDE.busy())&&!CINE.playing()&&!TUT.playing();
async function reboot(){
  leaving=true;homeAsk("Going home…",20000);saveHost();try{sessionStorage.setItem("gn:home","1")}catch(e){}
  if(window.GN_SAGA_REC&&GN_SAGA_REC.live())await Promise.race([GN_SAGA_REC.stop().catch(()=>{}),pause(3000)]);
  location.reload();
}
$("homeLink").onclick=$("exitBtn").onclick=()=>goHome();
let leaveArmed=0;
function confirmLeave(){const now=Date.now();if(now-leaveArmed<3000)return true;leaveArmed=now;setTag("Tap again to leave the game");homeAsk("Tap again",3000);return false}
/* Straight to the lobby of a game: the room that is already open, or a new one. Settings wait in the lobby, so there is one screen before a round, not two. */
function hostGame(g){
  setGame(g);mode="host";setTag(GAMES[g].name);if(!H)return openRoom();
  document.body.classList.add("tv");if(TOUR)TOUR.park();toLobby(g);setTag(GAMES[g].name+" · Room "+H.code);broadcast();show("vHost");renderHost();Music.sync();setTimeout(()=>watchTut(g,true),900);
}
document.querySelectorAll("[data-host]").forEach(b=>b.onclick=()=>hostGame(b.dataset.host));
/* the picker (pick.js), from the home screen and from the lobby */
const PICK=window.GN_PICK||{init(){},open(){},close(){},goal(){return ""},on(){return false}};
function pickHome(){PICK.open({now:curGame,act:"Play on the TV",go:g=>window.GN_SHIP?GN_SHIP.fly(g):hostGame(g),one:g=>document.querySelector('[data-local="'+g+'"]').click(),
  more:[TOUR?["Game Run","3, 5 or 7 games",()=>TOUR.showPick("free")]:null,["Tournament","all night or for days",openCup]].filter(Boolean)})}
function pickRoom(){PICK.open({now:H.game,act:"Play this one",go:switchGame})}
document.querySelectorAll("[data-local]").forEach(b=>b.onclick=()=>{setGame(b.dataset.local);mode="local";setTag(GAMES[curGame].name);openSetup()});
/* ---------- leaderboards ----------
   Tonight: kept on the TV for as long as the room is open, and sent to the phones.
   All time: every finished round is also saved on the game server. A family character counts as one person on any phone; guests go by name. */
const whoKey=(av,name)=>isFamily(av)?av:"g:"+String(name||"").trim().toLowerCase();
function bank(done){
  const d={};let best=0;H.roster.forEach(r=>{const n=(H.scores[r.pid]||0)-(H.banked[r.pid]||0);H.banked[r.pid]=H.scores[r.pid]||0;best=Math.max(best,n);if(r.cpu)return;const k=whoKey(r.av,r.name);if(!d[k]||n>d[k].pts)d[k]={who:k,name:r.name,av:r.av,pts:Math.max(0,n)}});
  /* computer players are never on a leaderboard, but beating one counts */
  const list=Object.values(d),top=best;if(!list.length||!done&&!list.some(x=>x.pts))return;
  list.forEach(x=>{x.win=done&&top>0&&x.pts===top;const t=H.night[x.who]=H.night[x.who]||{pts:0,wins:0,rounds:0};t.name=x.name;t.av=x.av;t.pts+=x.pts;if(x.win)t.wins++;if(done)t.rounds++});
  H.unsent.push({action:"score",code:H.code,hostToken:H.hostToken,cup:cupOn()?CUP.code:undefined,n:++H.bankN,game:H.game,results:list.map(x=>({name:x.name,av:x.av,pts:x.pts,win:x.win}))});sendScores();
}
/* Rounds that couldn't be saved wait here and go out with the next one. */
let sending=false;
async function sendScores(){
  if(sending||!H)return;sending=true;const q=H.unsent;
  try{while(q.length){await api(q[0]);const c=q.shift().cup;BOARD.rows=null;if(c&&!q.length)loadCup()}}catch(e){if(/room|Bad|Unknown game/.test(e.message))q.shift()}
  sending=false;saveHost();if(q.length)setTimeout(sendScores,20000);
}
function nightRows(){return Object.values(H.night).sort((a,b)=>b.pts-a.pts||b.wins-a.wins).slice(0,30).map(t=>[t.name,t.av,t.pts,t.wins,t.rounds])}
const BOARD={rows:null,err:"",loading:false};
function loadBoard(){if(BOARD.loading)return;BOARD.loading=true;api({action:"leaders"}).then(j=>{BOARD.rows=j.rows||[];BOARD.err=""}).catch(()=>{BOARD.err="The leaderboard is offline right now. Try again in a minute."}).finally(()=>{BOARD.loading=false;if(!$("vBoard").hidden)paintBoard()})}
const many=(n,w)=>n+" "+w+(n===1?"":"s");
/* One board: the top three stand on a podium when there's room, everyone else lines up under it. rows: [name, character, points, wins, rounds] */
function leaderList(rows,o){
  o=o||{};const w=el("div",{class:"lb"+(o.big?" big":"")});let rest=rows,from=0;
  if(o.big&&rows.length){from=Math.min(3,rows.filter(r=>r[2]>0).length);if(from)w.append(el("div",{class:"lb-pod"},...[1,0,2].filter(i=>i<from).map(i=>{const r=rows[i];return el("div",{class:"lb-step s"+(i+1)},avEl(r[1],i?"point":"win","xl full",r[0]),el("b",{text:r[0]}),el("div",{class:"lb-block"},el("i",{text:String(i+1)}),el("strong",{text:r[2]+" pts"}),el("small",{text:many(r[3],"win")+" in "+many(r[4],"round")})))})));rest=rows.slice(from)}
  if(rest.length)w.append(el("ol",{class:"lb-list"},...rest.slice(0,o.max||30).map((r,i)=>el("li",{class:o.me===r[0]?"me":null},el("i",{text:String(from+i+1)}),avEl(r[1],"idle","sm",r[0]),el("b",{text:r[0]}),el("small",{text:many(r[3],"win")}),el("strong",{text:String(r[2])})))));
  return w;
}
function nightPanel(rows,o){return rows&&rows.length?el("div",{class:"panel lb-panel"},el("h3",{text:"Tonight's leaderboard"}),leaderList(rows,o)):null}
let boardTab="all",boardFrom="vHome";
function openBoard(tab){boardTab=tab||"all";const at=VIEWS.find(v=>v!=="vBoard"&&!$(v).hidden);if(at)boardFrom=at;BOARD.rows=null;loadBoard();show("vBoard");paintBoard()}
function paintBoard(){
  const box=$("boardBox"),tn=H?nightRows():P&&P.state&&P.state.night||null;box.textContent="";
  if(tn)box.append(el("div",{class:"seg",role:"group","aria-label":"Leaderboard"},...[["all","All time"],["night","Tonight"]].map(([k,t])=>el("button",{type:"button","aria-pressed":String(boardTab===k),text:t,onclick:()=>{boardTab=k;paintBoard()}}))));
  const rows=boardTab==="night"?tn||[]:BOARD.rows;
  if(!rows)box.append(el("p",{class:"status on-felt"+(BOARD.err?" err":""),text:BOARD.err||"Loading the leaderboard…"}));
  else if(!rows.length)box.append(el("p",{class:"big-msg",text:"Nobody's on the board yet."}),el("p",{class:"status on-felt",text:"Finish a round on the TV and the points show up here."}));
  else box.append(leaderList(rows,{big:true,me:P?P.name:store.get("myName","")}));
}
/* ---------- tournaments ----------
   One night until somebody ends it, or a set number of days. Every finished round on this TV counts while one is on.
   CUP is what this device follows: the TV that started it also holds the token that can end it. Phones follow the one they last played in. */
let CUP=store.get("cup",null),cupErr="",cupBusy=false,cupDraft=null,cupFrom="vHome";
const cupOver=()=>!!CUP&&(CUP.over||!!CUP.ends&&Date.parse(CUP.ends)<=Date.now());
const cupOn=()=>!!CUP&&!!CUP.play&&!cupOver();   // `play`: rounds on this screen count. Phones only follow along.
function keepCup(c,o){const old=CUP&&CUP.code===c.code?CUP:{};CUP=Object.assign({token:old.token,play:old.play},c,o||{});store.set("cup",CUP)}
function dropCup(){CUP=null;store.set("cup",null);cupErr=""}
function cupPaint(){if(!$("vCup").hidden)paintCup();else if(H&&!$("vHost").hidden&&(H.phase==="lobby"||H.phase==="result")){renderHost();broadcast()}}
function loadCup(){const code=CUP&&CUP.code;if(!code)return Promise.resolve();return api({action:"cup",cup:code}).then(j=>{if(CUP&&CUP.code===code){keepCup(j.cup);cupErr=""}}).catch(()=>{cupErr="Couldn't refresh the standings. They'll catch up in a minute."}).finally(cupPaint)}
/* Next game on the list: the first one with fewer rounds played than times it's been planned so far. */
function cupNext(c){const seen={};for(const g of c.games||[]){seen[g]=(seen[g]||0)+1;if(((c.played||{})[g]||0)<seen[g])return g}return null}
function cupRoad(c){
  if(!c.games||!c.games.length)return null;const left=Object.assign({},c.played),nx=cupNext(c);let marked=false;
  return el("ol",{class:"cup-road"},...c.games.map(g=>{const did=(left[g]||0)>0;if(did)left[g]--;const now=!did&&!marked&&g===nx;if(now)marked=true;return el("li",{class:did?"did":now?"now":null,text:GAMES[g]?GAMES[g].name:g})}));
}
function cupWhen(c){
  if(c.over||c.ends&&Date.parse(c.ends)<=Date.now())return "Final standings";
  if(!c.ends)return "On until you end it";
  const d=Math.ceil((Date.parse(c.ends)-Date.now())/86400000);return d<=1?"Last day":d+" days left";
}
/* what the phones get with the room state */
const cupPublic=()=>CUP&&CUP.play?{code:CUP.code,name:CUP.name,games:CUP.games,played:CUP.played,ends:CUP.ends,over:cupOver(),rows:(CUP.rows||[]).slice(0,30)}:null;
function cupPanel(c,o){
  if(!c)return null;const over=c.over;
  return el("div",{class:"panel lb-panel"},el("h3",{text:c.name+" · "+cupWhen(c)}),over?null:cupRoad(c),c.rows&&c.rows.length?leaderList(c.rows,o):el("p",{class:"sub",text:"The first finished round puts everybody on the board."}));
}
function cupPlay(g){setGame(g);mode="host";setTag(GAMES[g].name);if(H){toLobby(g);broadcast();show("vHost");renderHost()}else openRoom()}
function openCup(){const at=VIEWS.find(v=>v!=="vCup"&&!$(v).hidden);if(at)cupFrom=at;cupErr="";show("vCup");paintCup();if(CUP)loadCup()}
function startCup(){
  if(cupBusy)return;const d=cupDraft;cupBusy=true;cupErr="";paintCup();
  api({action:"cupStart",name:d.name,days:d.days,games:d.plan?d.games:[]}).then(j=>{keepCup(j.cup,{token:j.token,play:true});cupDraft=null;FX.play("solve");FX.confetti(90)}).catch(()=>{cupErr="The tournament couldn't start. Check the internet and try again."}).finally(()=>{cupBusy=false;paintCup()});
}
let cupArmed=0;
function endCup(b){
  if(Date.now()-cupArmed>4000){cupArmed=Date.now();b.textContent="Tap again to end it for good";return}
  api({action:"cupEnd",cup:CUP.code,token:CUP.token}).then(j=>{keepCup(j.cup);FX.play("win");FX.confetti(160)}).catch(()=>{cupErr="That didn't go through. Try again."}).finally(paintCup);
}
function paintCup(){
  const box=$("cupBox");box.textContent="";const msg=t=>el("p",{class:"status on-felt"+(t?" err":""),text:t||""});
  $("cupTitle").textContent=CUP?CUP.name:"Start a tournament";
  if(CUP){
    const over=cupOver(),nx=cupNext(CUP),rows=CUP.rows||[],me=P?P.name:store.get("myName","");
    box.append(el("p",{class:"on-felt",style:"margin:0;font-weight:700",text:cupWhen(CUP)+(over&&rows.length?rows[1]&&rows[1][2]===rows[0][2]&&rows[1][3]===rows[0][3]?". It's a tie at the top!":". "+rows[0][0]+" takes the crown!":"")}));
    if(!over)add(box,cupRoad(CUP));
    box.append(rows.length?leaderList(rows,{big:true,me}):el("p",{class:"big-msg",text:"Nobody has points yet."}));
    if(!over&&mode!=="player")add(box,el("div",{class:"row"},!CUP.play?el("button",{class:"btn-felt",type:"button",text:"Play for it on this screen",onclick:()=>{keepCup(CUP,{play:true});paintCup()}}):nx?el("button",{class:"btn-big",type:"button",text:"Play "+GAMES[nx].name,onclick:()=>cupPlay(nx)}):el("p",{class:"on-felt",style:"margin:0",text:CUP.games&&CUP.games.length?"Every game on the list is done. End it, or keep playing for more points.":"Every game you play on this TV counts."})));
    if(!over)box.append(el("p",{class:"on-felt",style:"margin:0"},document.createTextNode("Tournament code "),el("b",{class:"cup-code",text:CUP.code}),document.createTextNode(" Use it to keep going on another TV.")));
    add(box,cupErr?msg(cupErr):null,el("div",{class:"row"},!over&&CUP.token?el("button",{class:"btn-chalk btn-small",type:"button",text:"End the tournament",onclick:e=>endCup(e.currentTarget)}):null,over||!CUP.token?el("button",{class:"btn-chalk btn-small",type:"button",text:over?"Start a new one":"Stop following this one",onclick:()=>{dropCup();paintCup()}}):null));
    return;
  }
  const d=cupDraft=cupDraft||{name:"",days:0,plan:false,games:[]};
  const seg=(label,opts,cur,pick)=>el("div",{class:"cup-block"},el("span",{text:label}),el("div",{class:"seg",role:"group","aria-label":label},...opts.map(([v,t])=>el("button",{type:"button","aria-pressed":String(v===cur),text:t,onclick:()=>{pick(v);paintCup()}}))));
  const name=el("input",{type:"text",maxlength:"32",placeholder:"The Johnson Cup",value:d.name,autocomplete:"off"});name.oninput=()=>{d.name=name.value};
  const f=el("div",{class:"panel cup-form"},el("label",null,document.createTextNode("Name it"),name),
    seg("How long?",[[0,"Tonight, until we end it"],[3,"3 days"],[7,"1 week"],[30,"1 month"]],d.days,v=>d.days=v),
    seg("Which games?",[[false,"Whatever we feel like"],[true,"Pick the games now"]],d.plan,v=>d.plan=v));
  if(d.plan)f.append(el("div",{class:"cup-block"},el("p",{class:"status",text:d.games.length?"They'll play in this order. Tap one again to take it off.":"Tap the games in the order you want to play them."}),
    el("div",{class:"cup-pick"},...[...document.querySelectorAll(".game-tile[data-game]")].map(t=>t.dataset.game).filter(g=>GAMES[g]&&shown(g)).map(g=>{const at=d.games.indexOf(g);return el("button",{type:"button","aria-pressed":String(at>=0),onclick:()=>{if(at>=0)d.games.splice(at,1);else d.games.push(g);paintCup()}},el("img",{src:"tiles/"+g+".jpg",alt:"",loading:"lazy"}),at>=0?el("i",{text:String(at+1)}):null,el("span",{text:GAMES[g].name}))}))));
  const go=el("button",{class:"btn-big",type:"button",text:cupBusy?"Starting…":"Start the tournament",onclick:startCup});go.disabled=cupBusy||d.plan&&!d.games.length;f.append(go);
  const code=el("input",{type:"text",maxlength:"5",placeholder:"5 letters",autocomplete:"off",autocapitalize:"characters","aria-label":"Tournament code"});
  box.append(f,el("form",{class:"panel",onsubmit:e=>{e.preventDefault();api({action:"cup",cup:code.value}).then(j=>{keepCup(j.cup,{play:true});cupErr=""}).catch(x=>{cupErr=/code|tournament/.test(x.message)?x.message:"Couldn't look that up. Try again."}).finally(paintCup)}},el("h3",{text:"Already have a tournament code?"}),el("div",{class:"row"},code,el("button",{type:"submit",class:"btn-felt",text:"Open it"}))));
  if(cupErr)box.append(msg(cupErr));
}
$("cupBack").onclick=()=>{show(cupFrom);if(cupFrom==="vHost"&&H)renderHost();else if(cupFrom==="vPlayer"&&P)renderPlayer()};
$("boardBtn").onclick=()=>openBoard("all");
$("boardBack").onclick=()=>{show(boardFrom);if(boardFrom==="vHost"&&H)renderHost();else if(boardFrom==="vPlayer"&&P)renderPlayer()};
if($("leagueBtn"))$("leagueBtn").onclick=()=>watchLeague();
$("goJoin").onclick=()=>openJoin("");
/* ---------- star ratings (one per device; rating again changes it) ---------- */
const RATE={sum:null,loading:false,err:""};
function deviceId(){let d=store.get("device",null);if(!d||!/^[A-Za-z0-9]{12,48}$/.test(d)){d="";const a=new Uint8Array(16);crypto.getRandomValues(a);a.forEach(x=>d+="abcdefghijklmnopqrstuvwxyz0123456789"[x%36]);store.set("device",d)}return d}
function loadRatings(){if(RATE.loading||!SB_URL)return;RATE.loading=true;api({action:"ratings",device:deviceId()}).then(j=>{RATE.sum=j;RATE.err=""}).catch(()=>{RATE.err="Ratings are offline right now."}).finally(()=>{RATE.loading=false;paintRatings()})}
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
function gameRating(g){return RATE.sum&&RATE.sum.games&&RATE.sum.games[g]||null}
function ratingWidget(game,compact){const w=el("div",{class:"rate"+(compact?" compact":""),"data-rate":game});paintOne(w);if(!RATE.sum)loadRatings();return w}
function paintRatings(){document.querySelectorAll("[data-rate]").forEach(paintOne);paintTop()}
function paintOne(w){
  const g=w.dataset.rate,S=gameRating(g),mine=S&&S.mine;w.textContent="";
  const compact=w.classList.contains("compact"),name=(GAMES[g]||{}).name||"this game";
  const head=el("p",{class:"rate-head",text:mine?"Thanks for rating "+name+"!":compact?"How was "+name+"? Rate it":"Rate "+name});
  const stars=el("div",{class:"stars",role:"group","aria-label":"Your rating for "+name});
  for(let n=5;n>=1;n--){const b=el("button",{type:"button","aria-label":n+(n===1?" star":" stars"),"aria-pressed":String(!!mine&&n<=mine),class:mine&&n<=mine?"on":null,onclick:()=>rate(g,n)});b.innerHTML=STAR;stars.append(b)}
  const avg=S&&S.count?S.avg:0;
  const meter=el("span",{class:"avg-stars","aria-hidden":"true"});meter.innerHTML=STAR.repeat(5);const fill=el("i",{style:"width:"+(avg/5*100)+"%"});fill.innerHTML=STAR.repeat(5);meter.append(fill);
  const summary=el("p",{class:"rate-sum"},S&&S.count?meter:null,document.createTextNode(RATE.err?RATE.err:!RATE.sum?"Loading ratings…":S&&S.count?" "+S.avg.toFixed(1)+" from "+S.count+(S.count===1?" rating":" ratings")+(mine?" · you gave "+mine:""):"No ratings yet. Be the first!"));
  w.append(head,stars,summary);
}
/* "Top rated" ribbon on the best game's tile, plus a line under the title. */
function paintTop(){
  const top=RATE.sum&&RATE.sum.top;
  document.querySelectorAll(".game-tile").forEach(t=>{t.classList.toggle("top-rated",!!top&&t.dataset.game===top);const old=t.querySelector(".top-badge");if(old)old.remove();
    if(top&&t.dataset.game===top){const S=gameRating(top);t.querySelector(".game-art").append(el("div",{class:"top-badge"},el("b",{text:"★ Top rated"}),el("small",{text:S.avg.toFixed(1)+" stars · "+S.count+(S.count===1?" rating":" ratings")})))}});
  const line=$("topLine");if(line){line.textContent="";line.hidden=!top;if(top){const S=gameRating(top);line.append(document.createTextNode("★ Top rated game: "),el("b",{text:GAMES[top].name}),document.createTextNode(" · "+S.avg.toFixed(1)+" stars"))}}
}
async function rate(g,n){
  const prev=RATE.sum;const next=JSON.parse(JSON.stringify(prev||{games:{},top:null}));next.games[g]=Object.assign({count:0,avg:0},next.games[g]||{},{mine:n});RATE.sum=next;paintRatings();
  FX.play(n>=4?"solve":"pop");FX.vibrate(20);if(n===5)FX.confetti(70);
  try{RATE.sum=await api({action:"rate",device:deviceId(),game:g,stars:n});RATE.err=""}catch(e){RATE.err="Couldn't save that. Try again.";RATE.sum=prev}
  paintRatings();
}
function renderHome(){
  tilesShown();
  document.querySelectorAll(".game-tile").forEach(t=>{const g=t.dataset.game;const body=t.querySelector(".game-body");if(g&&body&&!body.querySelector("[data-rate]"))body.append(ratingWidget(g,false))});
  if(RATE.sum)paintTop();
  document.querySelectorAll(".resume").forEach(n=>n.remove());
  const h=store.get("host",null);
  const last=store.get("lastRoom",null);const me=last?store.get("me:"+last,null):null;
  if(H){
    const n=phones().length;
    $("goJoin").before(el("div",{class:"resume live"},el("span",null,el("b",{text:"Room "+H.code+" is open"}),document.createTextNode(" · "+n+(n===1?" player":" players")+" still joined. Pick any game below and they come with you.")),
      el("button",{class:"btn-small",text:"Back to the room",onclick:()=>{mode="host";document.body.classList.add("tv");setTag(GAMES[H.game].name+" · Room "+H.code);show("vHost");renderHost()}})));
  }else if(me&&sb&&Date.now()-(me.at||0)<12*3600e3){
    $("goJoin").before(el("div",{class:"resume"},el("span",{text:"You're still in room "+last+" as "+me.name+"."}),
      el("button",{class:"btn-small",text:"Rejoin",onclick:()=>{mode="player";startPlayer(last,me)}})));
  }else if(h&&Date.now()-h.at<12*3600e3&&sb){
    $("goJoin").before(el("div",{class:"resume"},el("span",{text:"Your room "+h.code+" is still open."}),
      el("button",{class:"btn-small",text:"Resume on this screen",onclick:()=>{mode="host";resumeRoom(h)}})));
  }
  const kept=Object.entries(saves()).filter(([k,s])=>GAMES[s.one||s.game]&&(s.one||sb)).sort((a,b)=>b[1].at-a[1].at)[0];
  if(kept){const s=kept[1],g=s.one||s.game;$("goJoin").before(el("div",{class:"resume"},el("span",{text:"You have a saved "+GAMES[g].name+" game from "+savedWhen(s.at)+"."}),
    el("button",{class:"btn-small",text:"Continue",onclick:()=>{if(s.one){setGame(g);mode="local";return continueLocal(kept[0])}cupPlay(g)}})))}
  $("homeNote").textContent=sb?"":"The live game server didn't load. Check your connection; one-phone games still work.";
  if(window.GN_SHIP)GN_SHIP.sync();
}

/* ---------- setup ---------- */
function openSetup(){
  const local=mode==="local";const G=GAMES[curGame];
  $("setupGame").textContent=G.name;
  $("playersPanel").hidden=!local;
  $("packPanel").hidden=curGame!=="flaugin"||!local;
  $("hintRow").hidden=curGame!=="flaugin";
  $("timerRow").hidden=true;$("segRow").hidden=true;$("fibNote").hidden=true;$("kindRow").hidden=true;
  renderCfg();
  $("setupTitle").textContent=local?"Who's playing?":"Game settings";$("setupErr").textContent="";
  $("setupSub").textContent=local?G.sub.local:"Changes are saved right away, for every time you play "+G.name+".";
  const ol=$("rulesList");ol.textContent="";G.rules.forEach(r=>ol.append(el("li",{text:r})));
  $("startBtn").disabled=false;$("startBtn").textContent=local?"Start the game":H?"Done":"Try again";
  renderPlayers();renderPacks();renderFibs();renderKind();savedLocal();show("vSetup");
}
function renderPlayers(){
  const box=$("playerChips");box.textContent="";
  players.forEach((n,i)=>box.append(el("span",{class:"chip rm"},el("span",{text:n}),el("button",{type:"button",text:"✕","aria-label":"Remove "+n,onclick:()=>{players.splice(i,1);store.set("players",players);renderPlayers()}}))));
  $("pCount").textContent="· "+players.length;
  const ok=players.length>=3&&players.length<=12;
  $("startBtn").disabled=mode==="local"&&!ok;
  $("playerStatus").className="status"+(ok?"":" err");
  $("playerStatus").textContent=players.length<3?"Add at least "+(3-players.length)+" more.":players.length>12?"12 players max.":"3 to 12 players. Tap ✕ to remove a name.";
  renderFibs();
}
$("addForm").onsubmit=e=>{
  e.preventDefault();const v=$("newPlayer").value.trim();if(!v)return;
  if(players.some(p=>p.toLowerCase()===v.toLowerCase())){$("playerStatus").className="status err";$("playerStatus").textContent=v+" is already playing. Try a nickname.";return}
  if(players.length>=12){$("playerStatus").className="status err";$("playerStatus").textContent="The table is full at 12 players.";return}
  players.push(v);store.set("players",players);$("newPlayer").value="";renderPlayers();$("newPlayer").focus();
};
function renderPacks(){
  const box=$("packs");box.textContent="";
  if(packId!=="__mix"&&!PACKS[packId])packId="animals";
  PACK_ORDER.forEach(id=>{const p=PACKS[id];
    box.append(el("button",{type:"button",class:"pack","aria-pressed":String(id===packId),onclick:()=>{packId=id;store.set("pack",packId);renderPacks()}},el("span",{text:p.name}),el("small",{text:p.blurb})))});
  box.append(el("button",{type:"button",class:"pack","aria-pressed":String(packId==="__mix"),onclick:()=>{packId="__mix";store.set("pack",packId);renderPacks()}},el("span",{text:"Mix it up"}),el("small",{text:"Random pack each round"})));
}
function renderFibs(){
  if(mode==="local"&&players.length<6&&fibs===2)fibs=1;
  document.querySelectorAll("[data-fibs]").forEach(b=>{b.setAttribute("aria-pressed",String(Number(b.dataset.fibs)===fibs));if(b.dataset.fibs==="2")b.disabled=mode==="local"&&players.length<6});
  const what=(GAMES[curGame].seg||"").toLowerCase();
  $("fibNote").className="status";
  $("fibNote").textContent=mode==="local"?(players.length>=6?"":"Two "+what+" unlocks at 6 players."):"Two "+what+" kicks in only when 6 or more phones join.";
}
function segRow(label,opts,cur,onPick,note){
  const seg=el("div",{class:"seg",role:"group","aria-label":label});
  opts.forEach(([v,t,dis])=>seg.append(el("button",{type:"button","aria-pressed":String(v===cur),disabled:dis?"":null,text:t,onclick:()=>{onPick(v);renderCfg()}})));
  const row=el("div",{class:"cfg-row"},el("span",{class:"cfg-label",text:label}),seg);
  return note?el("div",{class:"cfg-block"},row,el("p",{class:"status",style:"margin:0",text:note})):row;
}
function renderCfg(){
  const box=$("cfgRows");if(!box)return;box.textContent="";
  const g=curGame,c=mode==="local"?cfg(g):cfgBase(g),G=GAMES[g];const set=(k)=>v=>setCfg(g,k,v);
  if(PLUG[g]){if(PLUG[g].cfgRows)PLUG[g].cfgRows(box,c,set,segRow);return}
  const timerOpts=g==="rules"?[[0,"None"],[120,"2 min"],[180,"3 min"],[300,"5 min"]]:[[0,"Off"],[30,"30 sec"],[60,"1 min"],[90,"1½"],[120,"2 min"],[180,"3 min"],[300,"5 min"]];
  if(g!=="rules"){
    box.append(segRow("Card study time",[[0,"No limit"],[10,"10 sec"],[15,"15 sec"],[20,"20 sec"],[30,"30 sec"],[45,"45 sec"]],c.study,set("study"),mode==="local"?"Used in TV rooms. With one phone, each person reads as they pass.":"The round starts sooner once everybody has looked."));
    if(g==="glitch")box.append(segRow("Hot seat questions",[[0,"Off"],[15,"15 sec"],[20,"20 sec"],[30,"30 sec"],[45,"45 sec"]],c.ask,set("ask"),"The TV asks one person at a time what their file says. Everybody else taps if it matches theirs. Off means you ask your own questions."));
    else box.append(segRow("Each player's turn",[[0,"Off"],[20,"20 sec"],[30,"30 sec"],[60,"1 min"],[90,"1½ min"]],c.turn,set("turn"),"Everyone gets their own turn to talk or plead their case, in a random order. The clock moves to the next player by itself."));
  }
  box.append(segRow(g==="rules"?"Round time limit":(c.turn>0||c.ask>0)&&g!=="rules"?"Open talk after that":(g==="copycat"||g==="agenda"?"Debate timer":g==="glitch"?"Investigation timer":"Talk timer"),timerOpts,c.timer,set("timer"),g==="rules"?"When time runs out, the rule is revealed.":"When time runs out, voting starts by itself. Everybody can also tap “Ready to vote” on their phone."));
  if(g==="agenda"&&mode!=="local"&&window.GN_LIVES)GN_LIVES.row(box,c,set,segRow,"Three each, carried from round to round. If your agenda fails, you lose one.");
  if(G.seg){
    const few=mode==="local"&&players.length<6;
    box.append(segRow(G.seg,[[1,"One"],[2,"Two",few]],few?1:c.count,set("count"),mode==="local"?(few?"Two unlocks at 6 players.":""):"Two only kicks in when 6 or more phones join."));
  }
  if(g==="flaugin"){
    const few=mode==="local"&&players.length<4;
    box.append(segRow("Troll role",[[false,"Off"],[true,"On",few]],few?false:!!c.clown,set("clown"),"The Troll secretly knows the word but wins by getting voted out. Needs 4 or more players."+(few?" Add more players to turn it on.":"")));
  }
  if(g==="glitch")box.append(segRow("Details changed",[[1,"1 (hard)"],[2,"2"],[3,"3 (easy)"]],c.details,set("details")));
  if(g==="rules"){
    box.append(segRow("The gate tests",[["word","Words"],["number","Numbers"],["mix","Mix"]],c.kind,set("kind")));
    box.append(segRow("Guesses each",[[1,"1"],[2,"2"],[3,"3"]],c.guesses,set("guesses")));
  }
}
function renderKind(){document.querySelectorAll("[data-kind]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===ruleKind)));document.querySelectorAll("[data-voice]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.voice===ANN.voice())))}
document.querySelectorAll("[data-voice]").forEach(b=>b.onclick=()=>{ANN.setVoice(b.dataset.voice);renderKind()});
document.querySelectorAll("[data-fibs]").forEach(b=>b.onclick=()=>{fibs=Number(b.dataset.fibs);store.set("fibs",fibs);renderFibs()});
document.querySelectorAll("[data-kind]").forEach(b=>b.onclick=()=>{ruleKind=b.dataset.kind;store.set("ruleKind",ruleKind);renderKind()});
$("optHint").checked=store.get("hint",true);
$("optTimer").checked=store.get("timerOn",true);
$("optHint").onchange=()=>store.set("hint",$("optHint").checked);
$("optTimer").onchange=()=>store.set("timerOn",$("optTimer").checked);
$("startBtn").onclick=()=>{
  if(mode==="local")return startLocalRound();
  if(H){toLobby(curGame);broadcast();show("vHost");setTag(GAMES[curGame].name+" · Room "+H.code);renderHost();return}
  openRoom();
};

/* =====================================================================
   ONE-PHONE MODE (no network): Flaugin, Parrot, Tweakin
   ===================================================================== */
let game=null;
function startLocalRound(){
  keepAwake();
  roundNo++;store.set("round",roundNo);
  const ids=players.map((_,i)=>String(i));
  const count=oddCount(players.length,curGame);
  if(curGame==="flaugin"){
    const pid=resolvePack();const pool=poolFor(pid);const word=pool[rnd(pool.length)];markUsed(pid,word);
    const fibIdx=pickFakers(players,count);
    const others=players.map((_,i)=>i).filter(i=>!fibIdx.includes(i));
    const clownIdx=cfg("flaugin").clown&&players.length>=4&&others.length>=3?others[rnd(others.length)]:null;
    game={type:"flaugin",pid,word,fibIdx,clownIdx,turn:0,deal:shuffle(players.map((_,i)=>i)),voted:null};
  }else{
    const oddIdx=pickFakers(players,count);
    const b=curGame==="copycat"?buildCopycat(ids,oddIdx):buildGlitch(ids,oddIdx);
    game={type:curGame,built:b,fibIdx:oddIdx,turn:0,deal:shuffle(players.map((_,i)=>i)),voted:null};
  }
  setTag(GAMES[curGame].name+" · Round "+roundNo);if(!Music.sting("deal"))FX.play("deal");ANN.round(roundNo);showPass();Trans.play("Round "+roundNo,GAMES[curGame].name,{quiet:true});
}
function localCard(i){
  if(game.type==="flaugin"){const isFib=game.fibIdx.includes(i);return {isFib,isClown:!isFib&&game.clownIdx===i,word:game.word,pack:(!isFib||$("optHint").checked)?PACKS[game.pid].name:null,twoFibs:game.fibIdx.length>1}}
  return game.built.cards[String(i)];
}
function showPass(){
  const i=game.deal[game.turn];
  $("passStep").textContent="Card "+(game.turn+1)+" of "+players.length+" · hand the phone to";
  $("passName").textContent=players[i];
  const slot=$("passCardSlot");slot.textContent="";
  slot.append(makeCard(localCard(i),()=>{$("passNext").disabled=false}));
  $("passNext").disabled=true;
  $("passNext").textContent=game.turn===players.length-1?(game.type==="flaugin"?"Hide it and start clues":"Hide it and start talking"):"Hide it and pass on";
  show("vPass");
}
$("passNext").onclick=()=>{game.turn++;FX.play("swoosh");if(game.turn<players.length)showPass();else showClues()};
let LC=null,tInt=null;
function resetTimer(){clearInterval(tInt);tInt=null;LC=null}
function localClockRender(){
  const g=clockSeg(LC);const [no,n]=turnInfo(LC);
  $("timerHead").textContent=g&&g.k==="turn"?"Turn "+no+" of "+n:g&&g.k==="count"?"Starting in":"Timer";
  $("timerTitle").textContent=clockTitle(g,game.type,w=>w);
  const left=g?Math.max(0,(LC.endsAt-Date.now())/1000):0;
  $("timer").textContent=fmt(left);$("timer").classList.toggle("hurry",!!g&&left>0&&left<=10&&g.k!=="count");
  if(g&&g.k==="ask"){$("timerHead").textContent="Question "+no+" of "+n;$("timerTitle").textContent=g.who+", what does your file say for “"+game.built.meta.labels[g.fact]+"”?"}
  const nx=nextSpeaker(LC);$("timerNext").textContent=g?(nx?"Up next: "+nx:""):"Time to vote!";
  $("timerBtn").hidden=$("timerReset").hidden=!g;
  $("timerBtn").textContent=!g?"":g.k==="count"?"Skip countdown":g.k==="turn"?(nx?"Next player":"End turns"):g.k==="ask"?"Next question":"Skip timer";
  $("orderList").querySelectorAll("li").forEach(li=>li.classList.toggle("now",!!g&&(g.k==="turn"||g.k==="ask")&&li.textContent===g.who));
}
function localClockStart(order){
  resetTimer();LC=newClock(buildSeq(game.type,"clues",order));localClockRender();
  tInt=setInterval(()=>{if(!LC||$("vClues").hidden)return;
    if(clockTick(LC,true)){clockGo(LC,LC.i+1);const g=clockSeg(LC);if(g&&(g.k==="turn"||g.k==="ask"))FX.play("pop");if(!g){clearInterval(tInt);tInt=null;if(LC.seq.length>1){$("toVote").click();return}}}
    localClockRender()},250);
}
$("timerBtn").onclick=()=>{if(!LC)return;FX.play("swoosh");clockGo(LC,LC.i+1);if(LC.done){clearInterval(tInt);tInt=null}localClockRender()};
$("timerReset").onclick=()=>{const g=clockSeg(LC);if(!g)return;LC.endsAt=Math.max(Date.now(),LC.endsAt)+30000;LC.lastSec=null;localClockRender()};
function showClues(){
  const ol=$("orderList");ol.textContent="";
  const order=shuffle(players);order.forEach(n=>ol.append(el("li",{text:n})));
  const tp=$("talkPrompt");tp.textContent="";
  if(game.type==="flaugin"){$("talkTitle").textContent="Clue round";$("talkSub").textContent="One word each, in this order. Not too obvious, not too vague.";tp.hidden=true}
  else if(game.type==="copycat"){$("talkTitle").textContent="Debate time";$("talkSub").textContent="Everyone weighs in, in this order, then talk freely. Sneak in your mission!";tp.hidden=false;tp.append(el("h3",{text:"The topic"}),el("p",{class:"prompt",text:game.built.meta.prompt}))}
  else{$("talkTitle").textContent="Investigate";$("talkSub").textContent="The hot seat goes around. Say what YOUR file says. If it sounds wrong, somebody’s tweakin’.";tp.hidden=false;tp.append(el("h3",{text:"The case"}),el("p",{class:"prompt",text:game.built.meta.title}),el("p",{class:"scene",text:game.built.meta.scene}))}
  show("vClues");{const sc=sceneFor(game.type,game.type==="flaugin"?"clues":"talk");Trans.play(sc[0],sc[1],{quiet:true})}localClockStart(order);FX.play("whoosh");ANN.say("ready");
}
$("toVote").onclick=()=>{resetTimer();showVote();Music.sync();if(!Music.sting("vote"))FX.play("pop")};
function showVote(){
  game.voted=null;const g=$("voteGrid");g.textContent="";
  players.forEach((n,i)=>{const b=el("button",{type:"button",text:n,"aria-pressed":"false"});
    b.onclick=()=>{game.voted=i;g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));$("lockVote").disabled=false;$("lockVote").textContent="Reveal "+n};g.append(b)});
  $("voteTitle").textContent=game.type==="flaugin"?"Who’s flaugin’?":game.type==="copycat"?"Who’s the Parrot?":"Who’s tweakin’?";
  const two=game.fibIdx.length>1;
  $("voteSub").textContent=two?"There are two this round. Vote one out; catching either counts.":"Count hands, then tap the player with the most votes.";
  $("lockVote").disabled=true;$("lockVote").textContent="Reveal";show("vVote");Trans.play("Vote!",GAMES[game.type].name,{quiet:true});
}
$("lockVote").onclick=()=>{
  const v=game.voted;
  if(game.type!=="flaugin")return finishLocalOdd(v);
  if(game.clownIdx!=null&&v===game.clownIdx)return finishLocal("clowned");
  if(game.fibIdx.includes(v)){
    $("caughtTitle").textContent="Caught! "+players[v]+" was flaugin’.";
    $("caughtLine").textContent=players[v]+", what do you think the word was?";
    $("guessWord").hidden=true;$("guessBtns").hidden=true;$("showWord").hidden=false;show("vGuess");drumThen(true,$("caughtTitle"));
  }else finishLocal("escaped");
};
$("showWord").onclick=()=>{$("guessWord").textContent=game.word;$("guessWord").hidden=false;$("guessBtns").hidden=false;$("showWord").hidden=true};
$("guessRight").onclick=()=>finishLocal("stole");
$("guessWrong").onclick=()=>finishLocal("caught");
function finishLocal(outcome){
  const fibNames=game.fibIdx.map(i=>players[i]);const fibText=fibNames.join(" and ");
  award(scores,outcome,players,fibNames,players[game.voted]);store.set("scores",scores);
  const [t,cls,line]=verdictText(outcome,fibText,players[game.voted]);
  $("resTitle").className="verdict "+cls;$("resTitle").textContent=t;
  const l=$("resLine");l.textContent=line+" The word was ";l.append(el("b",{text:game.word}),document.createTextNode(". "+(game.fibIdx.length>1?"The Flaugers: ":"The Flauger: ")+fibText+"."+(game.clownIdx!=null?" The Troll: "+players[game.clownIdx]+".":"")));
  $("resDetails").textContent="";
  $("resNote").textContent="Flauger escapes: +2. Flauger caught but guesses the word: +1. Flauger caught and misses: +1 to everyone else."+(game.clownIdx!=null?" Troll voted out: +3 to the Troll, +2 to the Flauger.":"");
  renderScoreTable($("scoreBody"),players.map(n=>[n,scores[n]||0]),true);show("vResult");drumThen(outcome==="caught",$("resTitle"),outcome==="stole");
}
function finishLocalOdd(v){
  const oddNames=game.fibIdx.map(i=>players[i]);const caught=game.fibIdx.includes(v);
  const copy=game.type==="copycat";
  if(caught)players.forEach((n,i)=>{if(!game.fibIdx.includes(i))scores[n]=(scores[n]||0)+(copy?2:3)});
  else oddNames.forEach(n=>scores[n]=(scores[n]||0)+4);
  store.set("scores",scores);
  $("resTitle").className="verdict "+(caught?"win":"lose");
  $("resTitle").textContent=caught?(copy?"Parrot caught!":"Caught tweakin’!"):(copy?oddNames.join(" and ")+" got away!":"Nobody caught who was tweakin’!");
  $("resLine").textContent=caught?"You voted for "+players[v]+". Nice detective work.":"You voted for "+players[v]+", but the "+(copy?"Parrot":"one tweakin’")+" was "+oddNames.join(" and ")+".";
  const rv=Object.assign({},game.built.secret,{odd:game.fibIdx.map(String)});
  $("resDetails").textContent="";add($("resDetails"),revealDetails(game.type,rv,id=>players[+id]),epEnd(game.type,caught));
  $("resNote").textContent="Caught: +"+(copy?2:3)+" to everyone else. Got away: +4 to the "+(copy?"Parrot":"one tweakin’")+".";
  renderScoreTable($("scoreBody"),players.map(n=>[n,scores[n]||0]),true);show("vResult");drumThen(caught,$("resTitle"));
}
/* drumroll, then the verdict lands with a fanfare (and confetti) or a sad trombone */
function localRate(){const box=$("localRate");if(!box||!game)return;box.textContent="";box.append(ratingWidget(game.type,true))}
function drumThen(win,verdictEl,skipDrum){
  localRate();
  Trans.play("Drumroll…","The reveal",{long:true,quiet:true});
  if(verdictEl){verdictEl.classList.remove("big-in");void verdictEl.offsetWidth;verdictEl.classList.add("big-in")}
  FX.play("drum",0.85);ANN.clear();
  setTimeout(()=>{if(!(win&&Music.sting(Math.random()<0.5?"win":"win2")))FX.play(win?"win":"lose");ANN.line(win?"win":"lose");if(win)FX.confetti()},900);
}
$("nextRound").onclick=startLocalRound;
$("toSetup").onclick=()=>{setTag(GAMES[curGame].name);openSetup()};
let resetArmed=false;
$("resetScores").onclick=()=>{
  if(!resetArmed){resetArmed=true;$("resetScores").textContent="Tap again to reset";setTimeout(()=>{resetArmed=false;$("resetScores").textContent="Reset scores"},3000);return}
  scores={};roundNo=0;store.set("scores",scores);store.set("round",0);renderScoreTable($("scoreBody"),players.map(n=>[n,0]));resetArmed=false;$("resetScores").textContent="Scores reset";
};

/* =====================================================================
   LIVE ROOM — shared
   ===================================================================== */
let ch=null;
function channelFor(code,key){
  return sb.channel("flaudjer-"+code.toLowerCase(),{config:{broadcast:{self:false},presence:{key}}});
}
function leaveLive(){
  TUT.stop();WALK.stop();WALK.close();CINE.stop(true);WORLD.set(null);
  clearInterval(hostBeat);clearInterval(hostTick);clearInterval(hostKeep);clearInterval(pTimer);
  if(ch){try{sb.removeChannel(ch)}catch(e){}ch=null}
  if(mode==="player"&&MINI&&P)MINI.phone(null,()=>{},P.pid);H=null;P=null;$("conn").hidden=true;if(GO){GO.stopVote();GO.paint(null)}
}
/* Drop the whole connection, not only the room: after a wifi hiccup the old one can look open for a minute while nothing gets through. */
function hangUp(){const c=ch;ch=null;if(c){try{sb.removeChannel(c)}catch(e){}}try{sb.realtime.disconnect()}catch(e){}}
function setConn(on){$("conn").hidden=false;$("conn").classList.toggle("on",on);$("conn").lastChild.textContent=on?"Live":"Reconnecting…"}

/* =====================================================================
   HOST / BIG SCREEN
   ===================================================================== */
let H=null,hostBeat=0,hostTick=0,hostKeep=0;
let opening=false;
async function openRoom(){
  if(opening)return;opening=true;$("startBtn").disabled=true;setTag("Opening a room…");
  try{
    if(!sb)throw new Error("The game server didn't load. Refresh and try again.");
    const r=await api({action:"create"});
    const h={code:r.code,hostToken:r.hostToken,at:Date.now(),scores:{},names:{},round:0,srv:SRV};
    if(mode!=="host")return;   // they went home while the room was opening
    store.set("host",h);resumeRoom(h);
  }catch(e){if(mode!=="host")return;setTag(GAMES[curGame].name);openSetup();$("setupTitle").textContent="The room didn't open";$("setupSub").textContent="Check the internet, then try again. Nothing is lost.";$("setupErr").textContent=e.message}
  finally{opening=false;$("startBtn").disabled=false}
}
function freshRound(){
  Object.assign(H,{ready:{},votes:{},voted:null,outcome:"",tally:null,tie:false,showWord:false,endsAt:0,word:"",fib:[],clown:null,hasClown:false,ext:null,
    meta:null,secret:null,first:{},final:{},log:[],solved:[],guesses:{},tryAt:{},rp:{},reveal:null,err:"",rv:{},checks:{},lean:{},leakN:0,leakAt:0,tries:0,allAt:0,autoKey:"",hold:false,revealing:false});
}
/* What the phones send. The computer players (cpu.js) come in through the same doors. */
const EV={
  mini(p){if(H&&MINI&&people().some(q=>q.pid===p.pid))MINI.act(p)},   // a tap in a mini game (side.js)
  up(p){if(H&&UP&&(H.phase==="lobby"||H.phase==="result"))UP.take(p)},   // picked an upgrade
  sahab(p){if(H&&CAT)CAT.take(p)},   // took care of the cat, or trained her (sahab.js)
  gear(p){if(H&&GEAR)GEAR.take(p)},   // carries something else, or opened a new piece (gear.js)
  /* a phone hands back its copy of the family's progress, for a TV that has none */
  progress(p){if(H&&SAVE&&SAVE.empty()&&people().some(q=>q.pid===p.pid&&isFamily(q.av))&&SAVE.adopt(p.x)){broadcast();renderHost()}},
  voteready(p){   // "I'm ready to vote"
    if(!H||!inRoster(p.pid)||p.round!==H.round||(H.phase!=="talk"&&H.phase!=="clues")||H.rv[p.pid])return;
    H.rv[p.pid]=true;FX.play("pop");broadcast();renderHost();
  },
  check(p){   // Tweakin: "matches my file" or "not in my file"
    const g=H&&clockSeg(H.clock);
    if(!g||g.k!=="ask"||p.i!==H.clock.i||p.round!==H.round||p.pid===g.who||!inRoster(p.pid))return;
    const c=H.checks[p.i]=H.checks[p.i]||{};const had=p.pid in c;c[p.pid]=!!p.ok;if(!had)FX.play("vote");broadcast();renderHost();
  },
  lean(p){   // Secret Agenda: where people say they're leaning
    const o=Number(p.o);if(!H||H.game!=="agenda"||H.phase!=="talk"||p.round!==H.round||!inRoster(p.pid)||!(o>=0&&o<4))return;
    if(H.lean[p.pid]!==o){H.lean[p.pid]=o;FX.play("vote");broadcast();renderHost()}
  },
  skip(p){   // the player whose turn it is tapped "I'm done"
    const g=H&&clockSeg(H.clock);
    if(g&&(g.k==="turn"||g.k==="ask")&&g.who===p.pid&&p.i===H.clock.i)hostClockNext(true);
  },
  ready(p){
    if(!H||!inRoster(p.pid)||p.round!==H.round)return;
    if(!H.ready[p.pid]){H.ready[p.pid]=true;FX.play("pop");broadcast();renderHost()}
  },
  vote(p){
    if(!H||H.phase!=="vote"||!inRoster(p.pid)||p.r!==H.voteRound||!inRoster(p.target)||p.target===p.pid)return;
    const prev=H.votes[p.pid];H.votes[p.pid]=p.target;if(!prev){FX.play("vote");broadcast()}renderHost();
  },
  pick(p){
    if(!H||H.game!=="agenda"||!inRoster(p.pid)||p.round!==H.round)return;
    const o=Number(p.option);if(!(o>=0&&o<4))return;
    if(p.kind==="first"&&H.phase==="cards"){const had=H.first[p.pid]!=null;H.first[p.pid]=o;if(!had){FX.play("vote");broadcast()}renderHost()}
    else if(p.kind==="final"&&H.phase==="final"&&p.r===H.voteRound){const had=H.final[p.pid]!=null;H.final[p.pid]=o;if(!had){FX.play("vote");broadcast()}renderHost()}
  },
  try(p){onTry(p)},
  act(p){const g=H&&PLUG[H.game];if(g&&g.onAct&&p.game===H.game&&p.round===H.round&&inRoster(p.pid))g.onAct(p)},
  saveexit(p){if(H&&p.round===H.round&&inRoster(p.pid))saveExit(nameOf(p.pid))},   // someone's phone
  guess(p){onGuess(p)},
  go(p){if(H&&GO&&people().some(x=>x.pid===p.pid))GO.act(p)},   // Skip or Next, from anybody's phone
  saga(p){if(H&&SAGA&&SAGA.act&&seasonOn()&&people().some(x=>x.pid===p.pid))SAGA.act(p)},
  walk(p){if(H)WALK.act(p)},   // a step of the walkthrough
  again(p){const q=H&&people().find(x=>x.pid===p.pid);if(q)startOver()},   // start over with everybody, from a phone
  seat(p){   // "that's my seat": this phone plays, and the other one with the same name steps back
    if(!H)return;if(H.out)H.out.delete(p.pid);const q=people().find(x=>x.pid===p.pid);if(!q)return;
    if(p.as){if(inPlay()&&!inRoster(q.pid)){(H.want=H.want||{})[q.pid]=String(p.as);comeBack()}return}   // "jump": a new seat. Otherwise the seat they pointed at
    if(!inPlay()){H.known.delete(q.pid);H.known.add(q.pid);return}   // the last one in keeps the place
    const r=seatFor(q,true);if(!r)return;(H.out=H.out||new Set()).add(r.pid);reseat(q,r)
  }
};
/* What "next" means when no scene is on: the phones show it as a button. A step in the middle of a round only counts when it brings `next`. */
function nextStep(){
  if(!H||mode!=="host"||$("vHost").hidden||dealing||H.revealing||WALK.playing()||TOUR&&TOUR.moving()||SIDE&&SIDE.busy())return null;
  const c=TOUR&&TOUR.choices();if(c)return c;
  const a=autoStep();if(a&&a.next)return {key:H.autoKey+"|"+a.next,label:a.next,run:()=>{H.hold=true;const b=$("autoBar");if(b)b.remove();a.go()}};
  if(H.phase==="lobby"&&!(TOUR&&TOUR.on())&&!H.savedNote&&people().length&&phones().length>=GAMES[H.game].min)return {key:"deal|"+H.epoch,label:"Start "+GAMES[H.game].name,run:hostDeal};
  return null;
}
if(GO){GO.base=nextStep;GO.init({live:()=>!!(ch&&H&&mode==="host"),humans:people,face:p=>avEl(p.av,"idle","",p.name),sound:n=>FX.play(n||"swoosh"),tell:p=>ch.send({type:"broadcast",event:"gobar",payload:{b:p}}).catch(()=>{})})}
const seasonOn=()=>!!(H&&H.tour&&H.tour.season);
function resumeRoom(h){
  keepAwake();document.body.classList.add("tv");
  H={code:h.code,hostToken:h.hostToken,game:curGame,phase:"lobby",round:h.round||0,roster:[],order:[],voteRound:0,
     scores:h.scores||{},names:h.names||{},packId:"",epoch:Date.now(),lastOdd:[],known:new Set(),fresh:{},knownInit:false,lastSec:null,
     night:h.night||{},banked:h.banked||Object.assign({},h.scores),bankN:h.bankN||0,unsent:h.unsent||[],tour:h.tour||null,run:h.run||null,level:null,cpu:h.cpu||[],cpuOn:h.cpuOn||[]};
  ANN.preload();if(H.tour&&!H.tour.done&&GAMES[H.tour.plan[H.tour.i]])setGame(H.game=H.tour.plan[H.tour.i]);
  freshRound();
  hostWire();hostDown=0;hostWires=0;
  clearInterval(hostBeat);hostBeat=setInterval(broadcast,4000);
  clearInterval(hostKeep);hostKeep=setInterval(()=>{if(H)api({action:"touch",code:H.code,hostToken:H.hostToken}).catch(()=>{})},10*60*1000);
  clearInterval(hostTick);hostTick=setInterval(()=>{hostClockTick();hostAuto();autoSave();comeBack();leakTick();if(CPU)CPU.tick();if(GO)GO.sync();hostLine()},250);
  mode="host";setTag((H.tour&&TOUR&&TOUR.open()?"The family trip":GAMES[H.game].name)+" · Room "+H.code);show("vHost");renderHost();setTimeout(()=>watchTut(H&&H.game,true),900);
}
/* The TV's line to the phones. If the room closes it or the wifi blinks, the phones still see the TV but the TV stops hearing their buttons, so it lays a new one by itself. */
let hostDown=0,hostWires=0;
function hostLine(now){
  if(!H||!ch||mode!=="host")return;if(!now){if(ch.state==="joined"){hostDown=0;hostWires=0;return}if(!hostDown)hostDown=Date.now();if(Date.now()-hostDown<Math.min(60e3,(ch.state==="closed"?3e3:8e3)*2**hostWires))return}
  hostWires++;hostDown=Date.now();hangUp();setConn(false);hostWire();
}
addEventListener("online",()=>{if(mode==="host"&&H&&ch&&ch.state!=="joined")hostLine(true)});
function hostWire(){
  const c=ch=channelFor(H.code,"host");
  ch.on("presence",{event:"sync"},()=>{noteJoins();renderHost()})
    .on("presence",{event:"join"},()=>broadcast())
    .on("broadcast",{event:"hello"},({payload})=>{const PG=H&&PLUG[H.game];if(PG&&PG.hello)PG.hello((payload||{}).pid);broadcast();if(KEEP&&H&&H.phase==="lobby"&&H.tour&&H.tour.done)KEEP.tell(H.tour.saga)});
  Object.keys(EV).forEach(k=>ch.on("broadcast",{event:k},({payload})=>EV[k](payload||{})));
  ch.subscribe(status=>{
      if(c!==ch)return;
      if(status==="SUBSCRIBED"){setConn(true);ch.track({host:true});broadcast()}
      else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED")setConn(false);
    });
}
function hostClockTick(){
  if(!H||!H.clock)return;
  const g=clockSeg(H.clock);if(!g)return;
  const left=(H.clock.endsAt-Date.now())/1000;const t=$("hostTimer");
  if(t){t.textContent=left>0?fmt(left):"0:00";t.classList.toggle("hurry",left>0&&left<=10&&g.k!=="count")}
  if(clockTick(H.clock,mode==="host"))hostClockNext(false);
}
/* Move to the next stretch: by itself when time runs out, or when someone presses Skip. */
function hostClockNext(skipped){
  if(!H||!H.clock)return;
  if(skipped)FX.play("swoosh");
  const last=H.clock.i>=H.clock.seq.length-1,seg=clockSeg(H.clock);
  if(last&&seg&&seg.k!=="count")return phaseTimeUp();
  const ok=clockGo(H.clock,H.clock.i+1);H.endsAt=H.clock.endsAt;H.allAt=0;
  if(ok){const g=clockSeg(H.clock);if((g.k==="turn"||g.k==="ask")&&mode==="host")cue("hit","pop")}
  Music.sync();broadcast();renderHost();
}
/* ---------- the round runs itself ----------
   Time up, or everybody on their phone is done: go to the next screen. The big button still works as "go now". */
function phaseTimeUp(){
  if(H.phase==="cards")return setPhase(H.game==="flaugin"?"clues":"talk");
  if(H.phase==="clues"||H.phase==="talk")return startVote();
  if(H.phase==="vote")return hostReveal(H.tries>0);
  if(H.phase==="final")return agendaReveal(H.tries>0);
  if(H.phase==="play"&&H.game==="rules")return rulesReveal();
}
function startVote(){H.voteRound++;H.votes={};H.final={};H.tries=0;H.tie=false;H.endsAt=0;setPhase(H.game==="agenda"?"final":"vote")}
/* Phones that dropped off never hold up the table; at least half the round has to be in. */
function allIn(ids,done){const on=new Set(phones().map(p=>p.pid));const n=ids.filter(done).length;return n>0&&n>=Math.ceil(ids.length/2)&&ids.every(id=>done(id)||!on.has(id))}
function autoStep(){
  const ids=H.roster.map(r=>r.pid),ph=H.phase;
  if(TOUR&&(ph==="result"||ph==="lobby"))return TOUR.step();
  if(PLUG[H.game])return PLUG[H.game].auto?PLUG[H.game].auto(ph):null;
  if(H.tie&&(ph==="vote"||ph==="final"))return {secs:5,label:"Voting again",go:hostRevote};
  if(ph==="cards"){const ag=H.game==="agenda";
    return {secs:ids.filter(id=>ag?H.first[id]!=null:H.ready[id]).length*2>=ids.length?60:0,all:allIn(ids,id=>ag?H.first[id]!=null:H.ready[id]),wait:H.game==="glitch"?4000:2000,label:"Starting",go:()=>setPhase(H.game==="flaugin"?"clues":"talk")}}
  if(ph==="clues"||ph==="talk"){const g=clockSeg(H.clock);
    if(g&&g.k==="ask"){const c=H.checks[H.clock.i]||{};const o=ids.filter(id=>id!==g.who);return {all:allIn(o,id=>id in c),wait:2200,go:()=>hostClockNext(true)}}
    return {all:allIn(ids,id=>H.rv[id]),wait:900,go:startVote}}
  const most=o=>Object.keys(o).length*2>=ids.length;/* somebody put their phone down: the vote closes without them */
  if(ph==="vote")return {secs:most(H.votes)?75:0,all:allIn(ids,id=>H.votes[id]),wait:1300,label:"Revealing",go:()=>hostReveal(H.tries>0)};
  if(ph==="final")return {secs:most(H.final)?75:0,all:allIn(ids,id=>H.final[id]!=null),wait:1300,label:"Revealing",go:()=>agendaReveal(H.tries>0)};
  if(ph==="play"&&H.game==="rules")return {all:allIn(ids,id=>H.solved.includes(id)||(H.guesses[id]||0)>=(H.maxGuesses||2)),wait:2500,label:"Revealing",go:rulesReveal};
  return null;
}
function hostAuto(){
  if(!H||mode!=="host"||$("vHost").hidden||H.revealing||dealing||TUT.playing()||WALK.playing())return;
  const key=[H.epoch,H.phase,H.voteRound,H.clock?H.clock.i:0,H.tie].join("|");
  if(key!==H.autoKey){H.autoKey=key;H.autoAt=Date.now();H.allAt=0;H.hold=false}
  /* a scene or a tutorial on the screen doesn't use up the wait after it */
  if((H.phase==="result"||H.phase==="lobby")&&(CINE.playing()||GO&&GO.voting()||TOUR&&TOUR.moving()||MINI&&MINI.playing()||SIDE&&SIDE.busy()||LEAGUE&&LEAGUE.playing())){H.autoAt=Date.now();H.allAt=0;return}
  const a=autoStep(),bar=$("autoBar");
  if(!a||H.hold){if(bar&&!a)bar.remove();return}
  const now=Date.now();if(a.all){if(!H.allAt)H.allAt=now}else H.allAt=0;
  let at=a.secs?H.autoAt+a.secs*1000:0,from=H.autoAt;
  if(H.allAt){const t=H.allAt+(a.wait||1500);if(!at||t<at){at=t;from=H.allAt}}
  if(!at){if(bar)bar.remove();return}
  if(now>=at){H.hold=true;if(bar)bar.remove();a.go();return}
  if(a.label&&!(a.secs>30&&at-now>10000&&!H.allAt)){
    const b=bar||el("div",{id:"autoBar",class:"auto-bar"},el("i"),el("span"),el("button",{type:"button",class:"btn-small btn-chalk",text:"Hold on",onclick:()=>{H.hold=true;const x=$("autoBar");if(x)x.remove()}}));
    if(!bar)$("hostMain").append(b);
    b.children[0].style.width=Math.min(100,(now-from)/(at-from)*100)+"%";
    b.children[1].textContent=a.label+" in "+Math.max(1,Math.ceil((at-now)/1000));
  }
}
function clockPublic(){
  const C=H.clock;if(!C||!C.seq.length)return null;const g=clockSeg(C);const [no,n]=turnInfo(C);
  return {i:C.i,k:g?g.k:"done",who:g&&g.who||null,fact:g&&g.fact!=null?g.fact:null,turnNo:no,turnN:n,next:nextSpeaker(C),free:C.seq.every(x=>x.k==="count")};
}
function clockPanel(){
  const C=H.clock;if(!C||!C.seq.length)return null;
  const g=clockSeg(C);const [no,n]=turnInfo(C);
  if(!g&&C.seq.every(x=>x.k==="count"))return null;   // no timer in this game, only the 3, 2, 1
  const p=el("div",{class:"panel clock-panel"+(g&&(g.k==="turn"||g.k==="ask")?" turn":"")},el("h3",{text:g&&g.k==="turn"?"Turn "+no+" of "+n:g&&g.k==="ask"?"Question "+no+" of "+n:g&&g.k==="count"?"Starting in":"Timer"}));
  p.append(el("p",{class:"clock-title",text:clockTitle(g,H.game,nameOf)}));
  p.append(el("div",{class:"timer",id:"hostTimer",text:g?fmt(Math.max(0,(C.endsAt-Date.now())/1000)):"0:00"}));
  const nx=nextSpeaker(C);
  if(g&&nx&&g.k!=="study"&&g.k!=="ask")p.append(el("p",{class:"sub",style:"margin:0",text:"Up next: "+nameOf(nx)}));
  if(!g)p.append(el("p",{class:"sub",style:"margin:0",text:H.game==="rules"?"Reveal the rule when you're ready.":"Vote when you're ready."}));
  if(g){
    const skipText=g.k==="study"?"Skip, start now":g.k==="count"?"Skip countdown":g.k==="turn"?(nx?"Next player":"End turns"):g.k==="ask"?"Next question":g.k==="vote"?"Reveal now":H.phase==="play"?"Reveal the rule":"Vote now";
    p.append(el("div",{class:"row"},el("button",{class:"btn-felt",text:skipText,onclick:()=>hostClockNext(true)}),
      el("button",{class:"btn-ghost",text:"+30 sec",onclick:()=>{C.endsAt=Math.max(Date.now(),C.endsAt)+30000;H.endsAt=C.endsAt;C.lastSec=null;broadcast();renderHost()}})));
  }
  return p;
}
function orderList(){
  const g=clockSeg(H.clock);const ol=el("ol",{class:"order"});
  H.order.forEach(pid=>ol.append(el("li",{class:g&&(g.k==="turn"||g.k==="ask")&&g.who===pid?"now":null,text:nameOf(pid)})));
  return ol;
}
const add=(box,...kids)=>kids.forEach(k=>{if(k)box.append(k)});
function saveHost(){store.set("host",{code:H.code,hostToken:H.hostToken,at:Date.now(),scores:H.scores,names:H.names,round:H.round,night:H.night,banked:H.banked,bankN:H.bankN,unsent:H.unsent,tour:H.tour,run:H.run,cpu:H.cpu,cpuOn:H.cpuOn,srv:SRV});if(TOUR)TOUR.keep()}
/* Everybody who can be dealt in: people on phones first, then the computer players. */
function phones(){const p=people();return CPU&&mode==="host"?p.concat(CPU.list()):p}
function people(){
  if(!ch)return [];
  const seen={};const out=[];
  Object.values(ch.presenceState()).flat().forEach(m=>{
    if(!m||m.host||typeof m.pid!=="string"||typeof m.name!=="string"||seen[m.pid]||mode!=="player"&&H&&H.out&&H.out.has(m.pid))return;
    seen[m.pid]=1;out.push({pid:m.pid,name:m.name.slice(0,14),av:AV?AV.norm(m.av,m.name):null});
  });
  return out;
}
function inRoster(pid){return !!H&&H.roster.some(r=>r.pid===pid)}
function nameOf(pid){const r=H&&H.roster.find(x=>x.pid===pid);return r?r.name:(H&&H.names[pid])||"Someone"}
/* Seats somebody new could take in the middle of this round: the ones whose phone is gone, and the computer's. Only said when somebody is waiting. */
function openSeats(){
  if(mode!=="host"||!H||!inPlay())return null;const l=people(),here=new Set(l.map(p=>p.pid)),PG=PLUG[H.game];if(l.every(p=>inRoster(p.pid)))return null;
  return {seats:H.roster.filter(r=>r.cpu||!here.has(r.pid)).map(r=>r.pid),jump:!!(PG&&PG.join&&H.roster.length<30)};
}
function publicState(){
  const showSecret=H.phase==="result"||(H.phase==="guess"&&H.showWord);
  return {ed:GN_EDITION.id(),code:H.code,game:H.game,epoch:H.epoch,phase:H.phase,round:H.round,roster:H.roster,order:H.order,voteRound:H.voteRound,rv:Object.keys(H.rv),again:H.tries>0,checks:H.game==="glitch"&&H.clock?Object.fromEntries(Object.entries(H.checks).map(([i,c])=>[i,{y:Object.values(c).filter(Boolean).length,n:Object.values(c).filter(v=>!v).length,by:Object.keys(c)}])):null,
    ready:Object.keys(H.ready),voted:Object.keys(H.votes),votedOut:H.voted,outcome:H.outcome,endsAt:H.endsAt,clock:clockPublic(),showWord:H.showWord,
    word:H.game==="flaugin"&&showSecret?H.word:null,fib:H.game==="flaugin"&&H.phase==="result"?H.fib:null,clown:H.game==="flaugin"&&H.phase==="result"?H.clown:null,hasClown:H.game==="flaugin"&&!!H.hasClown,
    leaks:H.game==="agenda"&&H.secret&&H.secret.leaks?H.secret.leaks.slice(0,H.leakN):null,lean:H.game==="agenda"&&H.phase==="talk"?leanCounts():null,
    meta:H.meta,firstIn:Object.keys(H.first),finalIn:Object.keys(H.final),
    log:H.game==="rules"?H.log.slice(-12):null,solved:H.solved,guesses:H.guesses,maxGuesses:H.maxGuesses||2,
    reveal:H.phase==="result"?H.reveal:null,
    ext:PLUG[H.game]&&PLUG[H.game].pub?PLUG[H.game].pub():null,
    night:H.phase==="lobby"||H.phase==="result"?nightRows():null,cup:H.phase==="lobby"||H.phase==="result"?cupPublic():undefined,
    tour:TOUR?TOUR.pub():null,keep:H.phase==="lobby"&&SAVE&&SAVE.empty()?1:undefined,up:UP&&(H.phase==="lobby"||H.phase==="result")?UP.pub():undefined,gear:GEAR?GEAR.pub():undefined,gearNow:GEAR?GEAR.now():undefined,sahab:CAT?CAT.pub():undefined,go:GO?GO.pub():null,mini:MINI?MINI.pub():null,walk:WALK.pub(),saga:SAGA&&SAGA.pub&&seasonOn()?SAGA.pub():null,
    open:openSeats()||undefined,scores:H.roster.map(r=>[r.pid,H.scores[r.pid]||0])};
}
function broadcast(){if(ch&&H)ch.send({type:"broadcast",event:"state",payload:publicState()}).catch(()=>{})}
function setPhase(p){const prev=H.phase;H.phase=p;if(TOUR&&p==="result")TOUR.settle();if(p==="result"&&H.saveId){if((saves()[H.game]||{}).id===H.saveId)putSave(H.game,null);H.saveId=null}if(p==="result")GN_EDITION.played();if(p==="result"||p==="lobby")bank(p==="result");H.epoch=Math.max(Date.now(),(H.epoch||0)+1);H.rv={};if(p==="talk")H.checks={};H.lastSec=null;H.clock=newClock(buildSeq(H.game,p,H.order));H.endsAt=H.clock.endsAt;broadcast();renderHost();saveHost();Music.sync();if(mode==="host"){if(p==="result"&&SAVE){SAVE.flush();ch.send({type:"broadcast",event:"keep",payload:{x:SAVE.pack()}}).catch(()=>{})}phaseFx(p,prev);if(SAGA&&SAGA.phase&&seasonOn())SAGA.phase(H.game,p,H.round)}}
/* Switching games from the lobby. The last game's table (H.ext) means nothing to the next one. */
function toLobby(g){dropAuto();H.level=null;H.twist=null;if(H.game!==g){H.ext=null;H.run=null}H.game=g;H.phase="lobby";H.epoch=Math.max(Date.now(),(H.epoch||0)+1)}
function noteJoins(){
  if(!H)return;let any=false;
  people().forEach(p=>{if(!H.known.has(p.pid)){H.known.add(p.pid);if(H.knownInit){H.fresh[p.pid]=Date.now();any=true}}});
  if(CPU)CPU.seat();if(any)H.autoAt=Date.now();H.knownInit=true;if(any&&mode==="host"&&!(FX.rec&&FX.rec("ui-chime",{vol:.4})))FX.play("join");
}
function hostWon(){
  if(H.reveal&&H.reveal.won===false)return false;
  if(H.game==="flaugin")return H.outcome==="caught"||H.phase==="guess";
  if(H.game==="copycat"||H.game==="glitch")return !!(H.reveal&&H.reveal.caught);
  if(H.game==="rules")return !!(H.reveal&&H.reveal.solved.length);
  return true;
}
function phaseFx(p,prev){
  setMood(moodFor(H.game,p));
  TUT.stop();
  if(story(H.game)){
    const c=p==="lobby"?null:cineFor(p,prev);
    if(c&&H.level&&(!prev||prev==="lobby"||prev==="result")&&(c[1].title!==H.level.name||TW&&TW.get()))c[1].level=TW&&TW.get()?{name:H.level.name+" · "+TW.get().name,say:TW.get().say}:H.level;
    if(c){const ms=playCine(c[0],c[1]);if(!(PLUG[H.game]&&PLUG[H.game].cine))holdClock(ms)}else if(p!=="lobby"&&p!==prev)cue("transition");
    ANN.clear();
    if(p==="result"){const win=hostWon();setTimeout(()=>{if(win)FX.confetti()},c?Math.min(2400,(c[1].ms||3000)*.5):900)}
    return;
  }
  if(p!==prev||p==="cards"||p==="play"){const sc=sceneFor(H.game,p,H.round);if(sc&&!(p==="lobby"&&!prev))Trans.play(sc[0],sc[1],{long:p==="result",quiet:p==="result"})}
  if(p==="cards"){if(!Music.sting("deal"))FX.play("deal");ANN.round(H.round)}
  else if(p==="play"){if(!Music.sting("deal"))FX.play("deal");ANN.round(H.round)}
  else if(p==="clues"||p==="talk"){FX.play("whoosh");ANN.say("ready")}
  else if(p==="vote"||p==="final"){if(!Music.sting("vote"))FX.play("pop")}
  else if(p==="guess"||p==="result"){
    const win=hostWon();FX.play("drum",0.85);ANN.clear();
    setTimeout(()=>{if(!(win&&Music.sting(Math.random()<0.5?"win":"win2")))FX.play(win?"win":"lose");
      if(H.game==="agenda")ANN.line("agenda");else ANN.line(win?"win":"lose");
      if(win)FX.confetti()},900);
  }
  else if(p==="lobby"&&prev&&prev!=="lobby")FX.play("swoosh");
}
let dealing=false;
function buildRoster(){
  const seen={};
  return phones().slice(0,30).map(p=>{let n=p.name||"Player";const k=n.toLowerCase();seen[k]=(seen[k]||0)+1;if(seen[k]>1)n=n+" "+seen[k];return p.cpu?{pid:p.pid,name:n,av:p.av,cpu:true}:{pid:p.pid,name:n,av:p.av}});
}
/* Same fairness on the TV, across every game tonight. */
function oddWeights(ids){
  H.oddCounts=H.oddCounts||{};H.oddRecent=H.oddRecent||[];
  const minC=Math.min(...ids.map(id=>H.oddCounts[id]||0));const w={};
  ids.forEach(id=>{w[id]=(H.oddRecent[0]&&H.oddRecent[0].includes(id)?0.12:H.oddRecent[1]&&H.oddRecent[1].includes(id)?0.45:1)/(1+1.6*((H.oddCounts[id]||0)-minC))});
  return w;
}
function noteOdd(ids){H.oddCounts=H.oddCounts||{};ids.forEach(id=>H.oddCounts[id]=(H.oddCounts[id]||0)+1);H.oddRecent=[ids.slice()].concat(H.oddRecent||[]).slice(0,3)}
function pickOddHost(ids,count){
  const W=oddWeights(ids);
  const pool=ids.map((id,i)=>({i,w:W[id]}));const out=[];
  while(out.length<count&&pool.length){const total=pool.reduce((t,x)=>t+x.w,0);let r=(rnd(1e6)/1e6)*total,k=0;for(;k<pool.length-1;k++){r-=pool[k].w;if(r<0)break}out.push(pool[k].i);pool.splice(k,1)}
  return out;
}
async function hostDeal(){
  if(!H||dealing||phones().length<GAMES[H.game].min||WALK.gate(dealNow))return;
  return dealNow();
}
async function dealNow(){
  const G=GAMES[H.game];const ph=phones();if(ph.length<G.min||dealing)return;dealing=true;H.saveId=null;H.savedNote="";renderHost();
  const oldLevel=H.level;H.level=pickLevel(H.game,ph.length);if(TW)H.level=TW.deal(H.level);
  const roster=buildRoster();const ids=roster.map(x=>x.pid);
  try{
    if(H.game==="flaugin"){
      const pid=resolvePack();
      const r=await api({action:"deal",code:H.code,hostToken:H.hostToken,playerIds:ids,words:poolFor(pid),pack:PACKS[pid].name,hint:$("optHint").checked,fibs:oddCount(ids.length,"flaugin"),weights:oddWeights(ids),clown:!!cfg("flaugin").clown&&ids.length>=4});
      H.roster=roster;roster.forEach(x=>H.names[x.pid]=x.name);freshRound();
      H.round=r.round;H.packId=pid;H.hasClown=!!r.clown;H.hint=$("optHint").checked;
    }else if(PLUG[H.game]){
      H.roster=roster;roster.forEach(x=>H.names[x.pid]=x.name);freshRound();
      await PLUG[H.game].deal(ids,roster);
    }else if(H.game==="rules"){
      H.roster=roster;roster.forEach(x=>H.names[x.pid]=x.name);freshRound();
      const b=buildRules();H.meta=b.meta;H.secret=b.secret;H.round=H.round+1;
    }else{
      const lookup=id=>(roster.find(x=>x.pid===id)||{}).name||"someone";
      let b;
      if(H.game==="agenda")b=buildAgenda(ids,lookup);
      else{const oddIdx=pickOddHost(ids,oddCount(ids.length,H.game));b=H.game==="copycat"?buildCopycat(ids,oddIdx):buildGlitch(ids,oddIdx)}
      const r=await api({action:"dealCards",code:H.code,hostToken:H.hostToken,game:H.game,cards:b.cards});
      H.roster=roster;roster.forEach(x=>H.names[x.pid]=x.name);freshRound();
      H.round=r.round;H.meta=b.meta;H.secret=b.secret;if(b.secret.odd){H.lastOdd=b.secret.odd;noteOdd(b.secret.odd)}
    }
    markLevel(H.game,H.level);if(TOUR)TOUR.dealt();
    H.timerSecs=cfg(H.game).timer;H.timerOn=H.timerSecs>0;H.maxGuesses=cfg("rules").guesses;
    H.order=shuffle(roster.map(r=>r.pid));
    setTag(G.name+" · Room "+H.code+" · Round "+H.round);H.err="";
    setPhase(PLUG[H.game]?PLUG[H.game].startPhase:H.game==="rules"?"play":"cards");
  }catch(e){H.level=oldLevel;H.err=e.message;renderHost()}
  finally{dealing=false;renderHost()}
}
function tally(){const c={};Object.values(H.votes).forEach(t=>{c[t]=(c[t]||0)+1});return c}
async function hostReveal(force){
  if(H.revealing)return;
  const c=tally();const max=Math.max(0,...Object.values(c));const top=Object.keys(c).filter(k=>c[k]===max);
  H.tally=c;
  if(!force&&(max===0||top.length>1)){H.tie=true;H.clock=null;H.endsAt=0;if(max>0){FX.play("tie");ANN.line("tie")}broadcast();renderHost();return}
  H.tie=false;
  if(H.game==="copycat"||H.game==="glitch"){
    const odd=H.secret.odd;const caughtId=max>0&&top.length===1?top[0]:null;
    const per=H.game==="copycat"?2:3;const rp={};
    Object.entries(H.votes).forEach(([voter,t])=>{if(odd.includes(t)&&!odd.includes(voter))rp[voter]=(rp[voter]||0)+per});
    odd.forEach(id=>{if(id!==caughtId)rp[id]=(rp[id]||0)+4});
    Object.entries(rp).forEach(([id,n])=>H.scores[id]=(H.scores[id]||0)+n);
    H.voted=caughtId;
    H.reveal=Object.assign({caughtId,caught:!!caughtId&&odd.includes(caughtId),rp,tally:c},H.secret,H.meta);
    return setPhase("result");
  }
  H.voted=max>0&&top.length===1?top[0]:null;H.revealing=true;
  try{const r=await api({action:"reveal",code:H.code,hostToken:H.hostToken});H.word=r.word;H.fib=r.fib;H.clown=r.clown||null;markUsed(H.packId,r.word);noteOdd(r.fib)}
  catch(e){H.err=e.message;H.hold=true;renderHost();return}
  finally{H.revealing=false}
  H.err="";
  if(H.clown&&H.voted===H.clown)return hostFinish("clowned");
  if(H.fib.includes(H.voted))setPhase("guess");else hostFinish("escaped");
}
function hostRevote(){H.voteRound++;H.votes={};H.final={};H.tally=null;H.tie=false;H.tries++;setPhase(H.game==="agenda"?"final":"vote")}
function hostFinish(outcome){
  H.outcome=outcome;award(H.scores,outcome,H.roster.map(r=>r.pid),H.fib,H.voted);setPhase("result");
}
/* Secret Agenda */
function agendaReveal(force){
  const ids=H.roster.map(r=>r.pid);
  const s=scoreAgendas(H.secret.agendas,H.first,H.final,ids,H.meta.options);
  if(!force&&s.chosen==null){H.tie=true;H.clock=null;H.endsAt=0;H.tally=s.counts;if(Math.max(...s.counts)>0){FX.play("tie");ANN.line("tie")}broadcast();renderHost();return}
  H.tie=false;const rp={};
  ids.forEach(id=>{if(s.results[id]){rp[id]=3;H.scores[id]=(H.scores[id]||0)+3}});
  H.reveal={chosen:s.chosen,counts:s.counts,firstCounts:s.firstCounts,rp,
    rows:ids.map(id=>({pid:id,text:H.secret.agendas[id].text,done:s.results[id],first:H.first[id],final:H.final[id]})),options:H.meta.options,title:H.meta.title};
  setPhase("result");
}
/* Rulebreakers */
function onTry(p){
  if(!H||H.game!=="rules"||H.phase!=="play"||!inRoster(p.pid)||p.round!==H.round)return;
  const now=Date.now();if(now-(H.tryAt[p.pid]||0)<1200)return;H.tryAt[p.pid]=now;
  const entry=normalizeEntry(H.meta.kind,p.entry);if(entry==null)return;
  const ok=testEntry(H.secret.rule,H.meta.kind,entry);
  H.log.push({pid:p.pid,name:nameOf(p.pid),entry,ok});if(H.log.length>60)H.log.shift();FX.play(ok?"accept":"reject");ANN.line(ok?"correct":"wrong",{throttle:2500});
  broadcast();renderHost();
}
function onGuess(p){
  if(!H||H.game!=="rules"||H.phase!=="play"||!inRoster(p.pid)||p.round!==H.round)return;
  if(H.solved.includes(p.pid)||(H.guesses[p.pid]||0)>=(H.maxGuesses||2))return;
  const choice=Number(p.choice);if(!(choice>=0&&choice<H.meta.options.length))return;
  H.guesses[p.pid]=(H.guesses[p.pid]||0)+1;
  if(choice===H.secret.answer){const first=H.solved.length===0;H.rp[p.pid]=first?5:2;H.solved.push(p.pid);FX.play("solve");ANN.line(first?"first":"solved")}else FX.play("reject")
  broadcast();renderHost();
}
function rulesReveal(){
  Object.entries(H.rp).forEach(([id,n])=>H.scores[id]=(H.scores[id]||0)+n);
  H.reveal={rule:H.secret.rule.text,answer:H.secret.answer,rp:H.rp,solved:H.solved,kind:H.meta.kind};
  setPhase("result");
}
function joinCard(code){
  code=code||H.code;const url=SITE+"?pin="+code;
  const qr=el("div",{class:"qr",role:"img","aria-label":"QR code to join room "+code});
  setTimeout(()=>{try{if(window.QRCode)new QRCode(qr,{text:url,width:400,height:400,colorDark:"#15130e",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M})}catch(e){}},0);
  return el("div",{class:"join-card"},el("span",{class:"lbl",text:"Join on your phone"}),el("div",{class:"pin","aria-label":code},...code.split("").map((c,i)=>el("span",{style:"animation-delay:"+(i*0.08)+"s",text:c}))),qr,
    el("p",{class:"sub",style:"margin:0"},document.createTextNode("Scan the code, or go to "),el("span",{class:"join-url",text:SITE.replace(/^https?:\/\//,"").replace(/\/$/,"")}),document.createTextNode(" and enter the PIN.")));
}
function chipsFor(list,isOk){const c=el("div",{class:"chips"});list.forEach(r=>{const ok=isOk(r);const fresh=H&&H.fresh&&H.fresh[r.pid]&&Date.now()-H.fresh[r.pid]<1600;c.append(el("span",{class:"chip"+(ok?" ok":"")+(fresh?" pop":"")+(AV?" face":"")},AV?avEl(r.av,ok?"idle":"think","sm",r.name):null,el("span",{text:r.name}),el("span",{class:"tick",text:ok?"✓":"…"})))});return c}
function errLine(){return H.err?el("p",{class:"status on-felt err",text:H.err}):el("span")}
/* The voiced how-to: plays by itself the first time a TV opens each game that night, and any time from the lobby. */
const LEAGUE=window.GN_LEAGUE||null;
/* The opening film: once by itself on this TV, before the first story game, and any time from the home screen. */
function watchLeague(then){window.__gnAnnTalking=true;Music.sync();if(!LEAGUE||!LEAGUE.play({sound:FX.isOn(),onEnd:()=>{window.__gnAnnTalking=false;Music.sync();if(then)then()}})){window.__gnAnnTalking=false;Music.sync()}}
/* a birthday adventure, when somebody's birthday is near (party.js) */
function partyRow(){
  const l=window.GN_PARTY?GN_PARTY.offer():[],on=people().length>0;if(!l.length)return null;
  return el("div",{class:"pty-row"},...l.map(o=>el("button",{class:"btn-felt pty-go",type:"button",disabled:on?null:"",onclick:o.run},el("b",{text:o.label}),el("small",{text:on?o.sub:"Join on a phone to start"}))));
}
function watchTut(g,first){
  if(LEAGUE&&LEAGUE.playing())return;
  if(first&&window.GN_PARTY&&GN_PARTY.came())return;   /* they came for a birthday, not for this game */
  if(first&&LEAGUE&&window.GN_WORLD&&GN_WORLD.has(g)&&H&&mode==="host"&&H.phase==="lobby"&&H.game===g&&!store.get("leagueSeen",0)){store.set("leagueSeen",1);return watchLeague(()=>watchTut(H&&H.game,true))}
  if(!H||mode!=="host"||H.phase!=="lobby"||H.game!==g||!TUT.has(g)||TUT.playing()||WALK.playing())return;
  if(first&&(TOUR&&TOUR.open()||window.GN_MINI&&GN_MINI.playing()))return;   /* the family hasn't picked the first stop yet */
  /* Once a game night: a night runs until six in the morning. */
  const night=new Date(Date.now()-216e5).toDateString(),seen=store.get("tutSeen",{});if(first&&seen[g]===night)return;seen[g]=night;store.set("tutSeen",seen);
  window.__gnAnnTalking=true;Music.sync();
  TUT.play(g,{story:!!first&&WALK.has(g),code:H.code,sound:FX.isOn(),fx:n=>FX.play(n),onEnd:()=>{window.__gnAnnTalking=false;Music.sync()}});
}
function switchGame(g){if(H.game!==g)Trans.play(GAMES[g].name,"Up next");setGame(g);toLobby(g);setTag(GAMES[g].name+" · Room "+H.code);broadcast();renderHost();Music.sync();setTimeout(()=>watchTut(g,true),1700)}
/* What the settings say now, read from the settings screen itself, so every game has it: the first three, then "and 2 more". */
function setSummary(){
  setGame(H.game);renderCfg();const rows=[...$("cfgRows").querySelectorAll(".cfg-row")].map(r=>[r.querySelector(".cfg-label"),r.querySelector("[aria-pressed=true]")]).filter(r=>r[0]&&r[1]);if(!rows.length)return null;
  const d=el("dl",{class:"lob-list"});rows.slice(0,3).forEach(([a,b])=>d.append(el("dt",{text:a.textContent}),el("dd",{text:b.textContent})));
  if(rows.length>3)d.append(el("dt",{text:"and "+(rows.length-3)+" more"}),el("dd"));return d;
}
/* The family members who aren't in yet, said right under the Start button. */
function notIn(ph){const f=AV?AV.LIST.filter(a=>a.role):[],l=f.filter(a=>!ph.some(p=>p.av===a.id&&!p.cpu)).map(a=>a.name);return l.length&&l.length<f.length?names(l)+(l.length===1?" isn't in yet.":" aren't in yet."):""}
/* The lobby outside a trip: what the game is, who's in, one Start button. Everything else is beside it, and the rare things are under More. */
let lobMore=false;
function renderLobby(main,side,ph){
  const G=GAMES[H.game],need=G.min-ph.length,small=(t,f)=>el("button",{class:"btn-chalk btn-small",type:"button",text:t,onclick:f}),felt=(t,f)=>el("button",{class:"btn-felt btn-small",type:"button",text:t,onclick:f}),on=people().length>0,here=!!saves()[H.game];   // a saved round of this game comes first, the others wait under the button
  add(main,el("div",{class:"lob-head"},el("p",{class:"eyebrow",text:"Up next"}),el("p",{class:"big-msg",text:G.name}),PICK.goal(H.game)?el("p",{class:"lob-goal",text:PICK.goal(H.game)}):null),
    H.savedNote?el("p",{class:"status on-felt saved-note",role:"status",text:H.savedNote}):null,here?savedPanel():null,castPanel(ph));
  const go=el("button",{class:"btn-big lob-go",type:"button",text:dealing?"Starting…":"Start the game",onclick:hostDeal});go.disabled=need>0||dealing;
  main.append(go,need>0?el("p",{class:"lob-why",text:"Need "+need+" more "+(need===1?"player":"players")+" to start. Join with the PIN."}):el("p",{class:"lob-why",text:(notIn(ph)||"Anybody can start it from their phone, too.")}),errLine());if(!here)add(main,savedPanel());
  const more=el("details",{class:"lob-more",ontoggle:()=>{lobMore=more.open}},el("summary",{text:"More"}),el("div",{class:"row"},
    SIDE&&on?small("Play five mini games",()=>SIDE.mix(5)):null,window.GN_BOSS&&on&&GN_BOSS.open().length?small("Boss rematch",()=>GN_BOSS.rematch()):null,
    small("All-time leaderboard",()=>openBoard("all")),small("Tournament",openCup),GEAR?small("Legacy Vault",GEAR.vault):null,CAT?small("Raise Sahab",CAT.open):null,small("Close room",closeRoom)));more.open=lobMore;
  add(side,joinCard(),el("div",{class:"panel lob-set"},el("h3",{text:"This game"}),levelRow(H.game),setSummary(),el("div",{class:"row"},felt("Change settings",()=>openSetup()),
      WALK.has(H.game)&&on?felt("Practice first",()=>WALK.gate(null,true)):null,TUT.has(H.game)?felt("Watch how to play",()=>watchTut(H.game)):null)),
    el("button",{class:"btn-felt lob-pick",type:"button",text:"Change game",onclick:pickRoom}),partyRow(),cupPanel(cupPublic(),{max:4}),nightPanel(nightRows(),{max:4}),more);
}
function scoreboard(){
  const body=el("tbody");renderScoreTable(body,H.roster.map(r=>[r.name,H.scores[r.pid]||0]),true);
  return el("div",{class:"panel"},el("h3",{text:"Tonight's scoreboard"}),el("table",{class:"scores"},body));
}
/* The storyline (episodes.js): the chapter in the lobby, and how it ended once the round is over. */
const EP=window.GN_EP||null;
/* before the first stop nobody has picked a game yet: show tonight's episode instead */
function tripCard(){const e=SAGA&&SAGA.lobby&&SAGA.lobby();return e?el("div",{class:"ep-card"},el("p",{class:"ep-ch",text:e.title}),el("p",{class:"ep-say",text:e.eyebrow+". "+e.say})):null}
function epCard(g){const e=EP&&EP.of(g);return e?el("div",{class:"ep-card"},el("p",{class:"ep-ch",text:e.ch}),el("p",{class:"ep-say",text:e.say.join(" ")})):null}
/* won: true, false, or null when the game itself has to say. */
function epWon(main){
  const g=H.game,x=H.ext||{};if(g==="runback")return !!x.clear;if(g==="agenda")return ((H.reveal||{}).rows||[]).some(r=>r.done);
  const v=main&&main.querySelector(".verdict");if(v&&(v.classList.contains("win")||v.classList.contains("lose")))return v.classList.contains("win");
  const c=cineFor("result","");return !c||c[0]==="win"||c[0]==="reveal"&&c[1].mood==="hit";
}
function epEnd(g,won){const e=EP&&EP.of(g);return e?el("div",{class:"ep-card ep-end"},el("p",{class:"ep-ch",text:"What happened next"}),el("p",{class:"ep-say",text:won?e.won:e.lost})):null}
function resultFooter(main){
  /* right under the headline, where the whole room sees it, not below the tables */
  const end=epEnd(H.game,epWon(main));if(end)main.insertBefore(end,[...main.children].find(c=>c.matches(".panel"))||null);
  if(TOUR&&TOUR.footer(main)){main.append(errLine());return}
  const G=GAMES[H.game];const ph=phones();
  const nx=el("button",{class:"btn-big",text:dealing?"Dealing…":ph.length>=G.min?"Next round":"Need "+G.min+" phones for the next round",onclick:hostDeal});nx.disabled=ph.length<G.min||dealing;
  const cn=cupOn()&&cupNext(CUP);
  add(main,cn&&cn!==H.game?el("button",{class:"btn-big",text:"Next in the tournament: "+GAMES[cn].name,onclick:()=>cupPlay(cn)}):null);
  main.append(nx,errLine(),el("div",{class:"row"},el("button",{class:"btn-chalk btn-small",text:"Pick another game",onclick:()=>{setPhase("lobby");pickRoom()}}),el("button",{class:"btn-chalk btn-small",text:"Close room",onclick:closeRoom})));
}
function promptCard(eyebrow,title,scene){
  return el("div",{class:"tv-prompt"},el("p",{class:"eyebrow",text:eyebrow}),el("p",{class:"prompt",text:title}),scene?el("p",{class:"scene",text:scene}):null);
}
function optionsGrid(options,counts,winner){
  const g=el("div",{class:"opt-grid"});
  options.forEach((o,i)=>g.append(el("div",{class:"opt"+(winner===i?" win":"")},document.createTextNode(o),counts?el("small",{text:counts[i]+(counts[i]===1?" vote":" votes")}):null)));
  return g;
}
/* "Ready to vote" taps while everybody talks. */
function readyPanel(){const n=Object.keys(H.rv).length;return el("div",{class:"panel"},el("h3",{text:"Ready to vote · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.rv[r.pid]))}
/* Player select on the TV: the four crew spots light up as each person logs in; guests line up underneath. */
let castSeen={};
function castPanel(ph){
  if(!AV)return el("div",{class:"panel"},el("h3",{text:"Players in · "+ph.length}),chipsFor(ph,()=>true));
  const left=ph.slice(),row=el("div",{class:"cast-line"}),n=ph.filter(p=>!p.cpu).length,c=ph.length-n;
  AV.LIST.filter(a=>a.role).forEach(a=>{const i=left.findIndex(p=>p.av===a.id),p=i>=0?left.splice(i,1)[0]:null,fresh=p&&!castSeen[p.pid];if(p)castSeen[p.pid]=1;
    row.append(el("div",{class:"cast-slot"+(p?p.cpu?" in cpu":" in":"")+(fresh?" fresh":""),style:"--ac:"+a.c},avEl(a.id,p?p.cpu?"think":(fresh?"power":"win"):"idle","xl full"),el("b",{text:p&&!p.cpu?p.name:a.name}),el("small",{text:p?p.cpu?"CPU, until "+a.name+" logs in":a.role:"Not in yet"})))});
  return el("div",{class:"panel cast-panel"},el("h3",{text:"The crew · "+n+" in"+(c?", plus "+c+(c===1?" computer player":" computer players"):"")}),row,left.length?chipsFor(left,()=>true):null,CPU&&n?CPU.row():null);
}
/* The family standing in the scene while a round is on (cast.js). */
const CAST=window.GN_CAST||null;
let lastHostEpoch=0;
function renderHost(){
  saveBtn();if(!H||mode!=="host")return;if(PICK.on()&&H.phase!=="lobby")PICK.close(true);   /* somebody started from a phone */
  const fresh=H.epoch!==lastHostEpoch;lastHostEpoch=H.epoch;
  renderHostInner();if(CPU){const l=(H.phase==="talk"||H.phase==="clues"||H.phase==="vote"||H.phase==="final"||H.phase==="day")&&CPU.log();if(l)$("hostSide").prepend(l)}if(TOUR)TOUR.paintHud();if(CAST)CAST.update(H,clockSeg(H.clock));
  if(fresh){animIn($("hostMain"));animIn($("hostSide"))}
  const since=Date.now()-H.epoch;
  if((H.phase==="result"||H.phase==="guess")&&since<1500)
    document.querySelectorAll("#hostMain > .verdict, #hostMain > .big-msg").forEach(v=>{v.classList.add("big-in");v.style.animationDelay=Math.max(0,850-since)+"ms"});
}
function renderHostInner(){
  WORLD.set(H.game,H.phase==="lobby"?null:worldVer(H.ext)||placeOf(H.level));if(FX.place)FX.place(H.phase==="lobby"||worldVer(H.ext)?null:placeOf(H.level));FX.setGame(H.game);
  const main=$("hostMain"),side=$("hostSide");main.textContent="";side.textContent="";
  const ph=phones();const G=GAMES[H.game];
  if(H.phase==="lobby"){
    const trip=TOUR&&H.tour;
    if(trip&&TOUR.lobbyTop(main)){add(side,joinCard(),nightPanel(nightRows(),{max:8}));return}
    if(!trip)return renderLobby(main,side,ph);
    main.append(el("p",{class:"sub",text:"We take off by ourselves once the whole crew is in. Computer players sit in any seat that's still empty."}));
    if(H.savedNote)main.append(el("p",{class:"status on-felt saved-note",role:"status",text:H.savedNote}));
    add(main,savedPanel());main.append(castPanel(ph));
    const go=el("button",{class:"btn-big deal-go",text:dealing?"Dealing…":ph.length<G.min?"Need "+(G.min-ph.length)+" more to start":"Start now with "+ph.length,onclick:TOUR.takeOff});go.disabled=ph.length<G.min||dealing;
    main.append(go,errLine(),TOUR.tripPanel(),el("div",{class:"row"},TUT.has(H.game)?el("button",{class:"btn-chalk btn-small",text:"Watch how to play",onclick:()=>watchTut(H.game)}):null,WALK.has(H.game)&&people().length&&!TOUR.open()?el("button",{class:"btn-chalk btn-small",text:"Practice on the phones",onclick:()=>WALK.gate(null,true)}):null,el("button",{class:"btn-chalk btn-small",text:"End the trip",onclick:TOUR.end}),el("button",{class:"btn-chalk btn-small",text:"Close room",onclick:closeRoom})));add(side,joinCard(),TOUR.open()?tripCard():epCard(H.game));return;
  }
  if(PLUG[H.game])return PLUG[H.game].renderHost(main,side);
  if(H.game==="flaugin")return renderHostFlaugin(main,side);
  if(H.game==="copycat"||H.game==="glitch")return renderHostOdd(main,side);
  if(H.game==="agenda")return renderHostAgenda(main,side);
  if(H.game==="rules")return renderHostRules(main,side);
}
function renderHostFlaugin(main,side){
  if(H.phase==="cards"){
    const n=H.roster.filter(r=>H.ready[r.pid]).length;
    main.append(el("p",{class:"big-msg",text:"Check your phones."}),el("p",{class:"sub",text:"Press and hold your card to peek. Don't let anyone see!"}));
    main.append(el("div",{class:"panel"},el("h3",{text:"Seen their card · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.ready[r.pid])));
    main.append(el("button",{class:"btn-big",text:n===H.roster.length?"Everyone's ready. Start clues":"Start clues",onclick:()=>{H.endsAt=0;setPhase("clues")}}));
    add(side,clockPanel(),joinCard());return;
  }
  if(H.phase==="clues"){
    main.append(el("p",{class:"big-msg",text:"One word each, in this order."}));
    main.append(el("div",{class:"panel"},el("h3",{text:"Speaking order"}),orderList()));
    if(H.hasClown)main.append(el("p",{class:"sub",text:"🧌 There's a Troll this round. Careful who you vote out!"}));
    main.append(readyPanel(),el("button",{class:"btn-big",text:"Vote now",onclick:startVote}));
    add(side,clockPanel());
    if(H.hint)side.append(el("div",{class:"panel"},el("h3",{text:"Pack"}),el("p",{style:"margin:0;font-size:1.2rem;font-weight:800",text:PACKS[H.packId].name})));
    return;
  }
  if(H.phase==="vote")return renderVote(main,side,"Who’s flaugin’? Vote on your phone.");
  if(H.phase==="guess"){
    main.append(el("p",{class:"verdict win",text:"Caught! "+nameOf(H.voted)+" was flaugin’."}),el("p",{class:"reveal-line",text:nameOf(H.voted)+", say your guess for the secret word out loud."}));
    const p=el("div",{class:"panel"},el("h3",{text:"Last chance"}));
    if(!H.showWord)p.append(el("button",{class:"btn-felt",text:"Show the word",onclick:()=>{H.showWord=true;broadcast();renderHost()}}));
    else p.append(el("p",{class:"verdict",style:"color:var(--felt)",text:H.word}),el("div",{class:"row"},el("button",{text:"They got it",style:"flex:1",onclick:()=>hostFinish("stole")}),el("button",{class:"btn-ghost",text:"They missed",style:"flex:1",onclick:()=>hostFinish("caught")})));
    main.append(p);side.append(el("div",{class:"panel"},el("h3",{text:"The votes"}),tallyBars(false)));return;
  }
  if(H.phase==="result"){
    const fibNames=H.fib.map(nameOf);const [t,cls,line]=verdictText(H.outcome,fibNames.join(" and "),H.voted?nameOf(H.voted):null);
    main.append(el("p",{class:"verdict "+cls,text:t}));
    const l=el("p",{class:"reveal-line",text:line+" The word was "});l.append(el("b",{text:H.word}),document.createTextNode(". "+(fibNames.length>1?"The Flaugers: ":"The Flauger: ")+fibNames.join(" and ")+"."+(H.clown?" The Troll: "+nameOf(H.clown)+".":"")));main.append(l);
    const sb2=scoreboard();sb2.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Flauger escapes: +2. Caught but guesses the word: +1. Caught and misses: +1 to everyone else."+(H.clown?" Troll voted out: +3 to the Troll, +2 to the Flauger.":"")}));main.append(sb2);
    resultFooter(main);
    side.append(el("div",{class:"panel"},el("h3",{text:"The votes"}),tallyBars(true)),joinCard());return;
  }
}
function renderVote(main,side,title){
  const n=H.roster.filter(r=>H.votes[r.pid]).length;
  main.append(el("p",{class:"big-msg",text:title}));
  main.append(el("div",{class:"panel"},el("h3",{text:"Votes in · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.votes[r.pid])));
  if(H.tie){
    const anyway=el("button",{class:"btn-ghost",text:"Reveal anyway",onclick:()=>hostReveal(true)});
    side.append(el("div",{class:"panel"},el("h3",{text:n?"It's a tie!":"No votes yet"}),tallyBars(false),el("p",{class:"sub",text:"One more vote. If it\u2019s still split, we reveal anyway."}),el("div",{class:"row"},el("button",{class:"btn-felt",text:"Vote again",onclick:hostRevote}),anyway)));
  }
  const rv=el("button",{class:"btn-big",text:n===H.roster.length?"Everyone voted. Reveal!":"Reveal votes",onclick:()=>hostReveal(H.tries>0)});rv.disabled=n===0||H.revealing;
  if(!H.tie)main.append(rv);main.append(errLine());add(side,clockPanel());
}
function renderHostOdd(main,side){
  const copy=H.game==="copycat";
  const prompt=()=>copy?promptCard("Debate topic",H.meta.prompt):promptCard("The case",H.meta.title,H.meta.scene);
  if(H.phase==="cards"){
    const n=H.roster.filter(r=>H.ready[r.pid]).length;
    main.append(el("p",{class:"big-msg",text:copy?"Check your secret mission.":"Read your case file."}),el("p",{class:"sub",text:copy?"Press and hold your card on your phone. Don't let anyone see!":"Everybody's phone has the same case file, except somebody's has details that are off. They don't know it's them!"}));
    main.append(el("div",{class:"panel"},el("h3",{text:"Ready · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.ready[r.pid])));
    main.append(el("button",{class:"btn-big",text:n===H.roster.length?(copy?"Everyone's ready. Start the debate":"Everyone's ready. Start investigating"):(copy?"Start the debate":"Start investigating"),onclick:()=>{H.endsAt=0;setPhase("talk")}}));
    add(side,clockPanel(),prompt(),joinCard());return;
  }
  if(H.phase==="talk"){
    if(!copy&&cfg("glitch").ask>0)return renderHotSeat(main,side,prompt);
    main.append(prompt());
    if(copy)main.append(el("div",{class:"panel"},el("h3",{text:copy?"Everyone weighs in, in this order":"Turn order"}),orderList()));
    if(!copy)main.append(el("div",{class:"panel"},el("h3",{text:"How to investigate"}),el("p",{style:"margin:0",text:"Ask each other questions like “What time did it happen?” Answer honestly from your own file. One file has some wrong details, and nobody knows whose."})));
    main.append(readyPanel(),el("button",{class:"btn-big",text:"Vote now",onclick:startVote}));
    add(side,clockPanel());
    return;
  }
  if(H.phase==="vote"){renderVote(main,side,copy?"Who’s the Parrot? Vote on your phone.":"Who’s tweakin’? Vote on your phone.");side.prepend(prompt());return}
  if(H.phase==="result"){
    const rv=H.reveal;const oddNames=rv.odd.map(nameOf);
    main.append(el("p",{class:"verdict "+(rv.caught?"win":"lose"),text:rv.caught?(copy?"Parrot caught!":"Caught tweakin’!"):(copy?oddNames.join(" and ")+" got away!":"Nobody caught who was tweakin’!")}));
    main.append(el("p",{class:"reveal-line",text:rv.caughtId?"Most votes: "+nameOf(rv.caughtId)+". The "+(copy?"Parrot":"one tweakin’")+" was "+oddNames.join(" and ")+".":"No clear vote. "+oddNames.join(" and ")+" "+(oddNames.length>1?"were":"was")+" "+(copy?"the Parrot":"tweakin’")+"."}));
    main.append(revealDetails(H.game,rv,nameOf),window.GN_LEAGUE&&GN_LEAGUE.lesson(H.game,H.round)||"");
    const sb2=scoreboard();sb2.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Correct vote: +"+(copy?2:3)+". Not caught: +4 to the "+(copy?"Parrot":"one tweakin’")+"."}));main.append(sb2);
    resultFooter(main);
    side.append(el("div",{class:"panel"},el("h3",{text:"The votes"}),tallyBars(true,rv.odd)),joinCard());return;
  }
}
/* Tweakin: the TV puts one person at a time in the hot seat and keeps the evidence board. */
function renderHotSeat(main,side,prompt){
  const m=H.meta,g=clockSeg(H.clock),C=H.clock;
  if(g&&g.k==="ask"){
    const c=H.checks[C.i]||{},v=Object.values(c),yes=v.filter(Boolean).length,no=v.length-yes;
    main.append(el("div",{class:"hot-seat"},el("p",{class:"eyebrow",text:"In the hot seat"}),pic(g.who,"talk","xl full"),el("p",{class:"hot-name",text:nameOf(g.who)}),
      el("p",{class:"hot-q"},document.createTextNode("What does your file say for "),el("b",{text:m.labels[g.fact]}),document.createTextNode("?")),
      el("div",{class:"hot-tally"},el("span",{class:"yes",text:"✓ "+yes+" match"}),el("span",{class:"no",text:"✗ "+no+" don’t"}))));
    main.append(el("p",{class:"sub",text:nameOf(g.who)+", say it out loud. Everybody else, tap if your file agrees."}));
  }else main.append(prompt(),el("p",{class:"big-msg",text:g&&g.k==="count"?"Hot seat questions coming up.":"So who’s tweakin’? Talk it out."}));
  const ul=el("ul",{class:"evidence"});
  C.seq.forEach((q,i)=>{if(q.k!=="ask")return;const c=H.checks[i]||{},v=Object.values(c),no=v.filter(x=>!x).length,done=C.done||C.i>i;
    ul.append(el("li",{class:(g===q?"now ":"")+(done&&no?"off":done?"ok":"")},el("b",{text:m.labels[q.fact]}),el("span",{text:nameOf(q.who)}),el("em",{text:done?(no?"✗ "+no+" said that’s not in their file":v.length?"✓ Everybody agreed":"No answers"):g===q?"Now":""})))});
  main.append(el("div",{class:"panel evidence-panel"},el("h3",{text:"Evidence board"}),ul));
  if(!g||g.k==="open")main.append(readyPanel());
  main.append(el("button",{class:g&&g.k==="ask"?"btn-chalk btn-small":"btn-big",text:"Vote now",onclick:startVote}));
  add(side,clockPanel());if(g&&g.k==="ask")side.append(prompt());
}
function renderHostAgenda(main,side){
  const m=H.meta;
  const prompt=()=>el("div",{class:"tv-prompt"},el("p",{class:"eyebrow",text:m.title}),el("p",{class:"prompt",text:m.question}),optionsGrid(m.options));
  if(H.phase==="cards"){
    const n=H.roster.filter(r=>H.first[r.pid]!=null).length;
    main.append(el("p",{class:"big-msg",text:"Check your secret agenda."}),el("p",{class:"sub",text:"Then make your secret first pick on your phone: what you'd really choose right now."}));
    main.append(el("div",{class:"panel"},el("h3",{text:"First picks in · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.first[r.pid]!=null)));
    main.append(el("button",{class:"btn-big",text:n===H.roster.length?"Everyone's in. Start the debate":"Start the debate",onclick:()=>{H.endsAt=0;setPhase("talk")}}));
    add(side,clockPanel(),prompt(),joinCard());return;
  }
  if(H.phase==="talk"){
    const lc=leanCounts(),ln=Object.keys(H.lean).length,g=clockSeg(H.clock);
    if(g&&g.k==="turn")main.append(el("div",{class:"floor-now"},pic(g.who,"point","lg"),el("div",null,el("p",{class:"eyebrow",text:"On the mic"}),el("p",{class:"hot-name",text:nameOf(g.who)}))));
    add(main,el("div",{class:"tv-prompt"},el("p",{class:"eyebrow",text:m.title}),el("p",{class:"prompt",text:m.question})),
      el("div",{class:"panel"},el("h3",{text:"Which way the room is leaning · "+ln+" of "+H.roster.length}),leanMeter(m.options,lc,H.roster.length),el("p",{class:"sub",text:"Tap your phone to lean. Nobody sees who, and nobody said you had to be honest."})),
      leakPanel(H.secret.leaks.slice(0,H.leakN),Date.now()-H.leakAt<4000));
    if(cfg("agenda").turn>0)main.append(el("div",{class:"panel"},el("h3",{text:"Speaking order"}),orderList()));
    main.append(readyPanel(),el("button",{class:"btn-big",text:"Final vote now",onclick:startVote}));
    add(side,clockPanel());
    return;
  }
  if(H.phase==="final"){
    const n=H.roster.filter(r=>H.final[r.pid]!=null).length;
    main.append(el("p",{class:"big-msg",text:"Final vote! Pick on your phone."}));
    main.append(el("div",{class:"panel"},el("h3",{text:"Votes in · "+n+" of "+H.roster.length}),chipsFor(H.roster,r=>H.final[r.pid]!=null)));
    if(H.tie){
      const mx=Math.max(...H.tally);const ties=mx>0?H.tally.map((c,i)=>c===mx?m.options[i]:null).filter(Boolean):[];
      side.append(el("div",{class:"panel"},el("h3",{text:ties.length?"Tie: "+ties.join(" vs "):"No votes yet"}),el("p",{class:"sub",text:"Vote again to break the tie, or reveal with no decision."}),
        el("div",{class:"row"},el("button",{class:"btn-felt",text:"Vote again",onclick:hostRevote}),el("button",{class:"btn-ghost",text:"No decision",onclick:()=>agendaReveal(true)}))));
    }
    side.prepend(prompt());
    const rv=el("button",{class:"btn-big",text:n===H.roster.length?"Everyone voted. Reveal!":"Reveal the decision",onclick:()=>agendaReveal(H.tries>0)});rv.disabled=n===0;
    if(!H.tie)main.append(rv);add(side,clockPanel());return;
  }
  if(H.phase==="result"){
    const rv=H.reveal;
    main.append(el("p",{class:"verdict win",text:rv.chosen!=null?"The family chose "+rv.options[rv.chosen]+"!":"No decision. It's a tie!"}));
    const ul=el("ul",{class:"agenda-list"});
    const since=Date.now()-H.epoch;
    rv.rows.forEach((r,i)=>{
      const sw=r.first!=null&&r.final!=null&&r.first!==r.final;
      ul.append(el("li",{class:"in-turn",style:"animation-delay:"+(4300+i*1100-since)+"ms"},pic(r.pid,r.done?"win":"lose","md"),el("span",{class:r.done?"ok":"no",text:r.done?"✓":"✗"}),
        el("div",null,el("span",{class:"who",text:nameOf(r.pid)+": "}),document.createTextNode(r.text),
          el("div",{style:"font-size:.82rem;color:var(--muted)",text:"First pick: "+(r.first!=null?rv.options[r.first]:"none")+" · Final: "+(r.final!=null?rv.options[r.final]:"none")+(sw?" (switched)":"")})),
        el("span",{class:"pts",text:r.done?"+3":""})));
    });
    main.append(el("div",{class:"panel"},el("h3",{text:"Everyone's secret agenda"}),ul),window.GN_LEAGUE&&GN_LEAGUE.lesson("agenda",H.round)||"");
    const sb2=scoreboard();sb2.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Every agenda that came true: +3."}));main.append(sb2);
    resultFooter(main);
    side.append(el("div",{class:"tv-prompt"},el("p",{class:"eyebrow",text:rv.title}),el("p",{class:"prompt",text:"Final votes"}),optionsGrid(rv.options,rv.counts,rv.chosen)));
    return;
  }
}
function logList(entries){
  const log=el("ul",{class:"log"});
  entries.slice().reverse().forEach(x=>log.append(el("li",null,el("span",null,document.createTextNode(x.entry.toUpperCase()+" "),el("small",{text:x.name})),el("span",{class:x.ok?"yes-t":"no-t",text:x.ok?"ACCEPTED":"REJECTED"}))));
  return log;
}
let lastGateLen=0;
function renderHostRules(main,side){
  const m=H.meta;
  if(H.phase==="play"){
    const last=H.log[H.log.length-1];
    const freshGate=H.log.length!==lastGateLen;lastGateLen=H.log.length;
    const gate=el("div",{class:"gate"+(freshGate&&last?" fresh":"")},el("span",{class:"entry",text:last?last.entry.toUpperCase():"?"}),
      last?el("span",{class:"verdict-tag "+(last.ok?"yes":"nope"),text:last.ok?"ACCEPTED":"REJECTED"}):el("span",{style:"color:var(--on-bg-dim)",text:"Waiting for the first "+(m.kind==="number"?"number":"word")+"…"}),
      last?el("span",{style:"color:var(--on-bg-dim)",text:"from "+last.name}):null);
    main.append(el("p",{class:"eyebrow",text:"The gate has a secret rule"}),el("p",{class:"big-msg",text:"Type "+(m.kind==="number"?"numbers":"words")+" on your phone to test it."}),gate);
    main.append(el("div",{class:"panel"},el("h3",{text:"How to crack it"}),el("p",{style:"margin:0",text:m.kind==="number"?"Try all kinds of numbers: small, big, even, odd, ones with repeating digits. Watch what gets through.":"Try all kinds of words: short, long, silly, ones with double letters. Watch what gets through."})));
    const done=H.roster.every(r=>H.solved.includes(r.pid)||(H.guesses[r.pid]||0)>=(H.maxGuesses||2));
    main.append(el("button",{class:"btn-big",text:done?"Everyone's done. Reveal the rule":"Reveal the rule",onclick:rulesReveal}));
    add(side,clockPanel());
    side.append(el("div",{class:"panel"},el("h3",{text:"Everything tried · "+H.log.length}),H.log.length?logList(H.log.slice(-16)):el("p",{class:"sub",text:"Nothing yet."})));
    side.append(el("div",{class:"panel"},el("h3",{text:"Rule crackers"}),H.solved.length?el("ol",{class:"order"},...H.solved.map((p,i)=>el("li",{text:nameOf(p)+(i===0?" (+5)":" (+2)")}))):el("p",{class:"sub",text:"Nobody yet. Pick the rule on your phone when you know it."})));
    return;
  }
  if(H.phase==="result"){
    const rv=H.reveal;
    main.append(el("p",{class:"eyebrow",text:"The secret rule was"}),el("p",{class:"big-msg",text:rv.rule}));
    main.append(el("p",{class:"reveal-line",text:rv.solved.length?"Cracked by "+rv.solved.map(nameOf).join(", ")+".":"Nobody cracked it this time!"}));
    const sb2=scoreboard();sb2.append(el("p",{class:"sub",style:"font-size:.82rem",text:"First to crack it: +5. Others who crack it: +2."}));main.append(window.GN_LEAGUE&&GN_LEAGUE.lesson("rules",H.round)||"",sb2);
    resultFooter(main);
    side.append(el("div",{class:"panel"},el("h3",{text:"What got tested"}),H.log.length?logList(H.log.slice(-16)):el("p",{class:"sub",text:"Nothing was tested."})),joinCard());
    return;
  }
}
function tallyBars(markOdd,oddList){
  const odd=oddList||(H.game==="flaugin"?H.fib:[]);
  const t=el("div",{class:"tally"});const c=H.tally||tally();const max=Math.max(1,...Object.values(c));
  const tag=H.game==="flaugin"?" (flaugin’)":H.game==="copycat"?" (Parrot)":" (tweakin’)";
  Object.keys(c).sort((a,b)=>c[b]-c[a]).forEach(k=>t.append(el("div",{class:"bar"},el("span",{text:nameOf(k)+(markOdd&&odd.includes(k)?tag:markOdd&&H.game==="flaugin"&&H.clown===k?" (Troll)":"")}),el("i",{style:"width:"+(c[k]/max*100)+"%"}),el("b",{text:String(c[k])}))));
  return t;
}
let closeArmed=0;
function closeRoom(){
  if(Date.now()-closeArmed>3000){closeArmed=Date.now();setTag("Tap Close room again to end the game");return}
  if(ch)ch.send({type:"broadcast",event:"closed",payload:{code:H.code}}).catch(()=>{});
  store.del("host");setTimeout(()=>{leaveLive();mode="home";document.body.classList.remove("tv");setTag("");renderHome();show("vHome")},300);
}

/* =====================================================================
   PLAYER PHONE
   ===================================================================== */
let P=null,pTimer=0;
/* Your character: picked when you join, remembered on this phone. */
function myAv(name){return AV?AV.norm(store.get("av",null),name||store.get("myName","")):null}
const isFamily=id=>!!AV&&AV.LIST.some(a=>a.id===id&&a.role);
/* Player select. The first time, tap your character to log in; after that this phone remembers and only asks for the PIN. */
let guestAv=null;
function logIn(av,name){store.set("av",av);store.set("myName",name)}
function openJoin(pin,pick){
  mode="player";show("vJoin");if(pin!=null)$("joinPin").value=pin;
  $("joinStatus").className="status";$("joinStatus").textContent="";$("joinBtn").disabled=false;
  const name=store.get("myName",""),av=store.get("av",null);
  if(!AV)return joinStep("guest");
  joinStep(pick||!name||!av?"pick":"ready");
}
/* a phone button that starts the round over for everybody asks once more */
let againArmed=0;
function againBtn(c,text,go){const b=el("button",{class:c,type:"button",text:Date.now()-againArmed<4000?"Tap again: it starts over for all":text,onclick:()=>{if(Date.now()-againArmed<4000){againArmed=0;b.textContent="Starting over…";return go()}againArmed=Date.now();b.textContent="Tap again: it starts over for all";setTimeout(()=>{if(Date.now()-againArmed>=3900&&b.isConnected)b.textContent=text},4000)}});return b}

/* ---------- who is in the round ----------
   A phone that comes back as somebody else on the server (another browser, a cleared phone, the camera's own browser) is still the same person: the same character, or for a guest the same name.
   Their seat is empty, or a computer player is keeping it warm, so they get it back in the middle of the round: saved and dealt again with the new phone, the same way Continue works. */
let seating=false,goneAt={};
/* taken: also a seat whose phone is still here */
function seatFor(p,taken){
  const here=new Set(people().map(x=>x.pid)),low=n=>String(n||"").trim().toLowerCase();if(inRoster(p.pid))return null;
  return H.roster.find(r=>(taken||r.cpu||!here.has(r.pid)&&goneAt[r.pid]&&Date.now()-goneAt[r.pid]>1500)&&(isFamily(p.av)?r.av===p.av:!r.cpu&&!isFamily(r.av)&&low(r.name)===low(p.name)))||null;
}
/* Between rounds: a family member is on one phone, the one that came last. The other can take it back ("Play on this phone"). */
function oneEach(){
  if(dealing)return;const at=[...H.known],last={};let any=false;
  people().filter(p=>isFamily(p.av)&&H.known.has(p.pid)).sort((a,b)=>at.indexOf(b.pid)-at.indexOf(a.pid)).forEach(p=>{if(last[p.av]){(H.out=H.out||new Set()).add(p.pid);any=true}else last[p.av]=1});
  if(any){broadcast();renderHost()}
}
/* four times a second: note who dropped out, and seat whoever came back */
function comeBack(){
  if(mode!=="host"||!H||!ch)return;if(!inPlay())return oneEach();const l=people(),here=new Set(l.map(p=>p.pid));
  H.roster.forEach(r=>{if(r.cpu||here.has(r.pid))delete goneAt[r.pid];else goneAt[r.pid]=goneAt[r.pid]||Date.now()});
  if(seating||saving||dealing||$("vHost").hidden||WALK.playing()||CINE.playing()||midScene())return;
  for(const p of l){const r=!inRoster(p.pid)&&seatFor(p);if(r){reseat(p,r);return}}
  /* somebody tapped their way in: a seat they pointed at, or a new one in a game that can take one more */
  for(const pid in H.want||{}){
    const as=H.want[pid],p=l.find(q=>q.pid===pid),o=openSeats();delete H.want[pid];if(!p||inRoster(pid)||!o)continue;
    if(as==="jump"&&o.jump){reseat(p,null);return}if(o.seats.includes(as)){reseat(p,H.roster.find(r=>r.pid===as),true);return}
  }
}
/* the TV lets everybody in who is waiting: a new chair when the game has one, or else a computer player gets up */
function letIn(){
  const o=openSeats();if(!o)return;const cpu=o.seats.filter(id=>H.roster.some(r=>r.pid===id&&r.cpu));H.want=H.want||{};
  people().filter(p=>!inRoster(p.pid)).forEach(p=>{const as=o.jump?"jump":cpu.shift();if(as)H.want[p.pid]=as});comeBack();
}
/* r: the seat they get, or null for a new one. all: they become that player whatever it was called before */
async function reseat(p,r,all){
  if(seating||saving||dealing||!inPlay())return;seating=true;const h=H,g=H.game,mine=H.saveId,was=saves()[g],keep=was&&!was.auto&&was.id!==mine?was:null;
  try{
    if(r)[H.scores,H.banked,H.run&&H.run.at,H.run&&H.run.from,H.tour&&H.tour.base].forEach(o=>{if(o&&r.pid in o){o[p.pid]=o[r.pid];delete o[r.pid]}});H.names[p.pid]=p.name;if(r&&(r.cpu||all))r.name=p.name;if(r&&all)r.av=p.av;const force=r?{[r.pid]:p}:{};
    await saveExit(p.name);if(H!==h||H.phase!=="lobby")return;if(CPU)CPU.seat(true);
    {const s=saves()[g];if(s)putSave(g,Object.assign(s,{auto:true}))}   // nobody asked for this save, so it goes when the round goes
    /* the round must not stay behind in the lobby because the server hiccuped */
    for(let i=0;i<3&&H===h&&H.phase==="lobby";i++){if(i)await pause(1200*i);await continueGame(g,{force,add:r?null:p})}if(H!==h||!inPlay())return;if(keep){putSave(g,keep);H.saveId=null}
    FX.play("join");
  }finally{seating=false;renderHost()}
}
/* The round begins again from the deal, with everybody who is here now. What it had scored so far doesn't count. */
async function startOver(){
  if(!inPlay()||saving||seating)return;const h=H;let n=0;
  while(dealing||H&&(H.revealing||H.ext&&(H.ext.busy||H.ext.resolving))){if(++n>60)return;await pause(100);if(H!==h||!inPlay())return}
  if(WALK.playing())WALK.stop();CINE.stop(true);dropAuto();if(H.run&&H.run.at)H.scores=Object.assign({},H.run.at);
  H.ext=null;H.clock=null;H.err="";H.savedNote="";setPhase("lobby");if(CPU)CPU.seat(true);show("vHost");return dealNow();
}

/* ---------- save and exit ----------
   A saved game is a copy of the round (and the cards it dealt), kept on this TV, one per game. Continue puts everybody back in the
   same spot: people are matched by phone, then by character, then by name, so it also works another night in a new room.
   A game in games/*.js can add: freeze() -> extra data for a moving world, thaw(x,cards,data) before the cards are dealt again,
   and thawed(phase) for anything that was waiting on a timer. */
const ROUND=["level","game","phase","roster","order","voteRound","packId","hint","ready","votes","voted","outcome","tally","tie","showWord","endsAt","hasClown","ext","meta","secret","first","final","log","solved","guesses","rp","reveal","rv","checks","lean","leakN","leakAt","tries","clock","timerSecs","timerOn","maxGuesses"];
const saves=()=>store.get("saves",{});
function putSave(k,s){const a=saves();if(s)a[k]=s;else delete a[k];store.set("saves",a);return !s||(saves()[k]||{}).at===s.at}
/* The round in play saves itself every few seconds, so a refresh or a power cut loses nothing. Flaugin's secret word stays on the server, so that one deals again. */
let autoAt=0,autoWas="";
function autoSave(){
  if(mode!=="host"||!inPlay()||saving||dealing||H.revealing||H.game==="flaugin"||H.ext&&(H.ext.busy||H.ext.resolving)||Date.now()-autoAt<8000)return;autoAt=Date.now();
  const g=H.game,old=saves()[g];if(old&&!old.auto&&old.id!==H.saveId)return;
  try{const PG=PLUG[g],text=freezeText({h:Object.fromEntries(ROUND.map(k=>[k,H[k]])),cards:H.cards||null,more:PG&&PG.freeze?PG.freeze():null});if(text===autoWas||text.length>6e5)return;autoWas=text;
    if(!H.saveId)H.saveId=Date.now();putSave(g,{id:H.saveId,at:Date.now(),auto:true,round:H.round,game:g,code:H.code,who:H.roster.map(r=>({pid:r.pid,name:r.name,av:r.av})),cfg:cfgBase(g),text})}catch(e){}
}
/* leaving a round on purpose lets go of its automatic save */
function dropAuto(){const s=H&&H.saveId&&saves()[H.game];if(s&&s.auto&&s.id===H.saveId){putSave(H.game,null);H.saveId=null}}
/* the round this room was in when the screen went dark */
function lostRound(g){const s=saves()[g];return s&&s.auto&&H&&s.code===H.code&&Date.now()-s.at<12*3600e3?s:null}
const inPlay=()=>!!H&&H.phase!=="lobby"&&H.phase!=="result";
const freezeText=o=>JSON.stringify(o,(k,v)=>v instanceof Set?{$set:[...v]}:v);
/* Clock times are saved as they were, then moved forward by however long the game was put away. */
function thawText(t,at,by){
  const walk=v=>{if(typeof v==="number")return v>1.5e12&&Math.abs(v-at)<1e10?v+by:v;if(Array.isArray(v))return v.map(walk);
    if(v&&typeof v==="object"){if(Array.isArray(v.$set))return new Set(v.$set.map(walk));Object.keys(v).forEach(k=>{v[k]=walk(v[k])})}return v};
  return walk(JSON.parse(t));
}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let saving=false,saveArmed=0;
/* The button asks its own question, so it reads the same on the TV and on a small phone. */
const askTs={};
function saveAsk(t,ms=4000,id="saveBtn",was="Save and exit"){const b=$(id),l=b.querySelector(".fs-label");clearTimeout(askTs[id]);l.textContent=t;b.classList.add("asking");askTs[id]=setTimeout(()=>{l.textContent=was;b.classList.remove("asking")},ms)}
async function saveExit(by,from){
  if(!inPlay()||saving)return;
  const g=H.game,old=saves()[g];
  if(!by&&old&&old.id!==H.saveId&&Date.now()-saveArmed>4000){saveArmed=Date.now();from?homeAsk("Replace the old save?"):saveAsk("Replace the old save?");return}
  saving=true;const h=H,round=H.round;let busy=0;
  try{
    /* never in the middle of a deal */
    while(dealing||H&&(H.revealing||H.ext&&(H.ext.busy||H.ext.resolving))){if(++busy>60)throw new Error("Still dealing. Try again in a moment.");await pause(100);if(H!==h||!inPlay())return}
    const PG=PLUG[g],s={id:H.saveId||Date.now(),at:Date.now(),game:g,code:H.code,who:H.roster.map(r=>({pid:r.pid,name:r.name,av:r.av})),cfg:cfgBase(g)};
    s.text=freezeText({h:Object.fromEntries(ROUND.map(k=>[k,H[k]])),cards:g==="flaugin"?null:H.cards||null,more:PG&&PG.freeze?PG.freeze():null});
    if(g==="flaugin"){const r=await api({action:"reveal",code:H.code,hostToken:H.hostToken});s.deal={word:r.word,fib:r.fib,clown:r.clown||null};if(H!==h||!inPlay()||H.round!==round)return}
    if(!putSave(g,s))throw new Error("This screen has no room left to save.");
    CINE.stop(true);H.ext=null;H.clock=null;H.err="";H.saveId=null;H.savedNote=GAMES[g].name+" is saved"+(by?" by "+by:"")+". Continue it any time on this screen.";
    setPhase("lobby");setTag(GAMES[g].name+" · Room "+H.code);FX.play("accept");
  }catch(e){if(H===h){H.err=e.message;setTag(e.message);renderHost()}}
  finally{saving=false}
}
/* Who from the saved game is here now: {old seat: phone}. */
function matchSave(s,force){
  const m=Object.assign({},force),taken=Object.values(m).map(p=>p.pid),free=phones().filter(p=>!taken.includes(p.pid)),low=n=>String(n||"").toLowerCase(),take=(r,f)=>{if(m[r.pid])return;const i=free.findIndex(f);if(i>=0)m[r.pid]=free.splice(i,1)[0]};
  s.who.forEach(r=>take(r,p=>p.pid===r.pid));s.who.forEach(r=>{if(isFamily(r.av))take(r,p=>p.av===r.av)});s.who.forEach(r=>{if(!isFamily(r.av))take(r,p=>low(p.name)===low(r.name))});return m;
}
/* o: {force: {old seat: phone}, add: somebody new} when a round only stops for a second to let somebody in. Then the others keep their seats, here or not. */
async function continueGame(g,o){
  const s=saves()[g],PG=PLUG[g];if(!s||!H||dealing||saving||H.phase!=="lobby")return;const m=matchSave(s,o&&o.force);if(!o&&Object.keys(m).length<GAMES[g].min)return;
  dealing=true;H.err="";renderHost();const h=H;
  try{
    const map=Object.fromEntries(Object.entries(m).map(([o,p])=>[o,p.pid])),swap=t=>t.replace(/"((?:[^"\\]|\\.)*)"/g,(q,id)=>map[id]?JSON.stringify(map[id]):q);
    const text=swap(s.text),here=new Set(phones().map(p=>p.pid)),known=id=>s.code===H.code||here.has(id);
    let d=thawText(text,s.at,Date.now()-s.at+3000);
    if(d.h.ext){delete d.h.ext.busy;delete d.h.ext.resolving}
    /* a person who sits down in a computer player's seat plays for themselves */
    {const real=new Set(people().map(p=>p.pid)),b=d.h.ext&&d.h.ext.bots;d.h.roster.forEach(r=>{if(r.cpu&&real.has(r.pid)){if(Array.isArray(b))d.h.ext.bots=d.h.ext.bots.filter(q=>q!==r.pid);else if(b&&typeof b==="object")delete b[r.pid]}})}
    if(o&&o.add&&!d.h.roster.some(r=>r.pid===o.add.pid)&&PG&&PG.join){
      const p=o.add,same=d.h.roster.some(r=>r.name.toLowerCase()===p.name.toLowerCase());d.h.roster.push({pid:p.pid,name:same?p.name+" 2":p.name,av:p.av});(d.h.order||[]).push(p.pid);if(d.cards)d.cards[p.pid]={on:true,ok:1};PG.join(d.h.ext,p.pid,d)}
    if(PG&&PG.thaw)PG.thaw(d.h.ext,d.cards,d.more);
    let round=H.round+1;const auth={code:H.code,hostToken:H.hostToken};
    if(g==="flaugin"){const c=JSON.parse(swap(JSON.stringify(s.deal)));round=(await api(Object.assign({action:"redeal",playerIds:d.h.roster.map(r=>r.pid).filter(known),pack:(PACKS[d.h.packId]||{name:""}).name,hint:d.h.hint!==false},c,auth))).round}
    else if(d.cards)round=(await api(Object.assign({action:"dealCards",game:g,cards:Object.fromEntries(Object.entries(d.cards).filter(([id])=>known(id)))},auth))).round;
    if(H!==h)return;
    const cards=d.cards;const late=thawText(text,s.at,Date.now()-s.at+3000);if(!d.h.ext)d=late;   // the wait for the server isn't anybody's time
    Object.entries(s.cfg||{}).forEach(([k,v])=>setCfg(g,k,v));setGame(g);
    freshRound();Object.assign(H,d.h,{cards,round,saveId:s.id,savedNote:"",epoch:Math.max(Date.now(),(H.epoch||0)+1),lastSec:null});
    H.roster.forEach(r=>{H.names[r.pid]=r.name;if(r.cpu&&people().some(p=>p.pid===r.pid))delete r.cpu});if(TOUR)TOUR.dealt();
    /* a rule carries its own test, which can't be saved */
    if(g==="rules"&&H.secret){const id=H.secret.rule.id;H.secret.rule=C.rules[H.meta.kind].find(r=>r.id===id)}
    TUT.stop();setTag(GAMES[g].name+" · Room "+H.code+" · Round "+H.round);broadcast();renderHost();saveHost();Music.sync();setMood(moodFor(g,H.phase));
    playCine("act",{eyebrow:"Welcome back",title:GAMES[g].name,cue:"transition",ms:2200});
    if(PG&&PG.thawed)PG.thawed(H.phase);
  }catch(e){if(H===h)H.err=e.message}
  finally{dealing=false;renderHost()}
}
const names=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function savedWhen(at){const d=new Date(at),t=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});return d.toDateString()===new Date().toDateString()?"today, "+t:d.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})+", "+t}
let dropArmed="";
function dropBtn(k,redo){return el("button",{type:"button",class:"btn-chalk btn-small",text:dropArmed===k?"Tap again to delete":"Delete",onclick:()=>{if(dropArmed!==k){dropArmed=k;setTimeout(()=>{if(dropArmed===k){dropArmed="";redo()}},3000)}else{dropArmed="";putSave(k,null)}redo()}})}
/* The lobby's saved games, this one first. */
function savedPanel(){
  const list=Object.values(saves()).filter(s=>s.who&&GAMES[s.game]&&!(TOUR&&TOUR.on()&&s.auto)).sort((a,b)=>(b.game===H.game)-(a.game===H.game)||b.at-a.at);if(!list.length)return null;
  return el("div",{class:"panel saved-panel"},el("h3",{text:list.length>1?"Saved games":"Saved game"}),...list.slice(0,4).map(s=>{
    const m=matchSave(s),out=s.who.filter(r=>!m[r.pid]).map(r=>r.name),n=s.who.length-out.length,need=GAMES[s.game].min;
    const go=el("button",{type:"button",class:"btn-felt",text:dealing?"Dealing…":out.length&&n>=need?"Continue without "+(out.length>2?out.length+" players":names(out)):"Continue",onclick:()=>continueGame(s.game)});go.disabled=dealing||n<need;
    return el("div",{class:"saved-row"},el("span",null,el("b",{text:GAMES[s.game].name}),el("small",{text:(out.length?"Waiting for "+names(out):"Everybody's here")+" · saved "+savedWhen(s.at)})),el("div",{class:"row"},go,dropBtn(s.game,renderHost)))}));
}
/* One phone passed around: the round, whose turn it is and which screen. */
function saveLocal(from){
  const v=["vPass","vClues","vVote","vGuess"].find(id=>!$(id).hidden);if(!game||!v)return;const k="one:"+game.type,old=saves()[k];
  if(old&&old.id!==game.saveId&&Date.now()-saveArmed>4000){saveArmed=Date.now();from?homeAsk("Replace the old save?"):saveAsk("Replace the old save?");return}
  const id=game.saveId||Date.now(),s={id,at:Date.now(),one:game.type,view:v,players,roundNo,game:Object.assign({},game,{saveId:id})};
  if(!putSave(k,s)){saveAsk("No room left to save");return}
  resetTimer();game=null;setTag(GAMES[curGame].name);FX.play("accept");openSetup();
}
function continueLocal(k){
  const s=saves()[k];if(!s)return;keepAwake();players=s.players.slice();store.set("players",players);roundNo=s.roundNo;game=s.game;setGame(s.one);setTag(GAMES[s.one].name+" · Round "+roundNo);
  if(s.view==="vPass")showPass();else if(s.view==="vClues")showClues();else{const v=game.voted;showVote();if(s.view==="vGuess"){game.voted=v;$("lockVote").onclick()}}
}
function savedLocal(){
  const box=$("savedBox"),k="one:"+curGame,s=mode==="local"?saves()[k]:null;box.hidden=!s;box.textContent="";
  if(s)box.append(el("h3",{text:"Saved game"}),el("div",{class:"saved-row"},el("span",null,el("b",{text:"Round "+s.roundNo}),el("small",{text:names(s.players)+" · saved "+savedWhen(s.at)})),el("div",{class:"row"},el("button",{type:"button",class:"btn-felt",text:"Continue",onclick:()=>continueLocal(k)}),dropBtn(k,savedLocal))));
}
/* The button at the top of the TV and of every phone that's in the round. */
function saveBtn(){
  const s=P&&P.state,on=mode==="host"?inPlay()&&!$("vHost").hidden:mode==="local"?!!game&&["vPass","vClues","vVote","vGuess"].some(id=>!$(id).hidden):mode==="player"?!!s&&!P.closed&&s.phase!=="lobby"&&s.phase!=="result"&&s.roster.some(r=>r.pid===P.pid):false;
  if(!on&&!$("saveBtn").hidden){saveArmed=0;saveAsk("Save and exit",0)}$("saveBtn").hidden=!on;document.body.classList.toggle("can-save",on);
  $("helpBtn").hidden=!(mode==="player"&&s&&!P.closed&&!notYet(s)&&WALK.has(s.game));
}
$("helpBtn").onclick=()=>{const s=P&&P.state;if(s)WALK.open(s.game,GAMES[s.game].name)};
$("saveBtn").onclick=()=>{
  if(mode==="host")return saveExit();if(mode==="local")return saveLocal();
  if(!P||!P.state||!ch)return;
  if(Date.now()-saveArmed>4000){saveArmed=Date.now();saveAsk("Exit for all?");return}
  saveArmed=0;ch.send({type:"broadcast",event:"saveexit",payload:{pid:P.pid,round:P.state.round}}).catch(()=>{});saveAsk("Saving…",3000);
};
/* Friends who have played before, on this phone or on any other (from the all-time leaderboard). One tap brings back their name and look. */
function friendRow(pick){
  const w=el("div",{class:"friends",hidden:""}),fill=()=>{
    const seen=new Set(),all=[...store.get("friends",[]),...(BOARD.rows||[]).map(r=>[r[0],r[1]])].filter(([n,a])=>{const k=String(n).toLowerCase();if(!n||isFamily(a)||seen.has(k))return false;seen.add(k);return true}).slice(0,30);
    w.hidden=!all.length;w.textContent="";if(all.length)w.append(el("p",{class:"sub",style:"margin:0",text:"Been here before? Tap your name."}),el("div",{class:"chips"},...all.map(([n,a])=>{const v=AV.norm(a,n);return el("button",{type:"button",class:"friend",onclick:()=>pick(n,v)},avEl(v,"idle","sm",n),el("span",{text:n}))})))};
  fill();if(!BOARD.rows)api({action:"leaders"}).then(j=>{BOARD.rows=j.rows||[];if(w.isConnected)fill()}).catch(()=>{});
  return w;
}
function joinStep(step,first){
  const box=$("joinWho"),name=store.get("myName","");box.textContent="";
  $("joinTitle").textContent=step==="pick"?"Who's playing?":step==="guest"?"New around here?":(first?"Let's go, ":"Welcome back, ")+name+"!";
  $("joinSub").textContent=step==="pick"?"Tap your character. This phone will remember you.":step==="guest"?"Pick a look and type the name everyone calls you.":$("joinPin").value?"Your seat is ready.":"Type the PIN on the big screen.";
  $("joinForm").hidden=step==="pick";$("joinNameRow").hidden=step!=="guest";
  const back=()=>el("button",{type:"button",class:"btn-chalk btn-small cast-guest",text:step==="guest"?"Back to the crew":"Switch player",onclick:()=>joinStep("pick")});
  if(step==="pick"){
    box.append(el("div",{class:"cast-pick",role:"group","aria-label":"Pick your character"},...AV.LIST.filter(a=>a.role).map((a,i)=>{const b=el("button",{type:"button",class:"cast-card","data-av":a.id,style:"--ac:"+a.c+";--i:"+i,onclick:()=>{
        if(b.classList.contains("chosen"))return;[...b.parentNode.children].forEach(c=>c.classList.toggle("gone",c!==b));b.classList.add("chosen");b.replaceChild(avEl(a.id,"power","xl"),b.firstChild);FX.play("solve");FX.vibrate([20,30,60]);
        logIn(a.id,a.name);setTimeout(()=>{if(mode==="player"&&!$("vJoin").hidden)joinStep("ready",true)},650)}},avEl(a.id,"idle","xl"),el("b",{text:a.name}),el("small",{text:a.role}));return b})),
      el("button",{type:"button",class:"btn-chalk cast-guest",text:"I'm a guest",onclick:()=>joinStep("guest")}));
  }else if(step==="guest"){
    const mine=store.get("av",null),known=mine&&!isFamily(mine);let chosen=known;guestAv=known?mine:AV?AV.guess("guest"):null;
    $("joinName").value=known?name:"";
    if(AV){const p=AV.picker(guestAv,id=>{chosen=true;guestAv=id;FX.play("pop")},a=>!a.role);add(box,friendRow((n,a)=>{chosen=true;guestAv=a;$("joinName").value=n;p.set(a);FX.play("pop")}),p);$("joinName").oninput=()=>{const g=AV.guess($("joinName").value);if(!chosen&&!isFamily(g)){guestAv=g;p.set(g)}};box.append(back())}
  }else{
    guestAv=null;const a=AV.LIST.find(x=>x.id===myAv(name));
    $("joinName").value=name;box.append(el("div",{class:"cast-me",style:"--ac:"+a.c},avEl(a.id,"win","xl",name),el("div",null,el("b",{text:name}),a.role?el("small",{text:a.role}):null,back())));
  }
  $("joinBtn").textContent=step==="ready"?"Jump in as "+name:"Join";
  if(step!=="pick")setTimeout(()=>{if(step==="guest"&&!$("joinName").value)$("joinName").focus();else if(!$("joinPin").value)$("joinPin").focus()},50);
}
$("joinPin").addEventListener("input",()=>{$("joinPin").value=$("joinPin").value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,4)});
$("joinForm").onsubmit=async e=>{
  e.preventDefault();
  const pin=$("joinPin").value.trim().toUpperCase(),name=$("joinName").value.trim().slice(0,14);
  const st=$("joinStatus");st.className="status err";
  if(!/^[A-Z]{4}$/.test(pin)){st.textContent="The PIN is the 4 letters on the big screen.";return}
  if(!name){st.textContent="Type your name so everyone knows who you are.";return}
  if(!sb){st.textContent="The game server didn't load. Refresh the page and try again.";return}
  $("joinBtn").disabled=true;st.className="status";st.textContent="Joining room "+pin+"…";
  let me=store.get("me:"+pin,null);
  try{
    if(!me||me.name!==name){const r=await api({action:"join",code:pin,name});me={pid:r.playerId,token:r.token,name:r.name,at:Date.now(),srv:SRV};store.set("me:"+pin,me)}
  }catch(err){$("joinBtn").disabled=false;st.className="status err";st.textContent=err.message;return}
  if(guestAv)store.set("av",guestAv);store.set("myName",name);
  if(!isFamily(store.get("av",null)))store.set("friends",[[name,store.get("av",null)||AV&&AV.guess(name)||""],...store.get("friends",[]).filter(f=>f[0].toLowerCase()!==name.toLowerCase())].slice(0,30));
  startPlayer(pin,me);
};
/* Is another phone in this room logged in as the same family member? */
function twin(){if(!ch||!P||!isFamily(myAv(P.name)))return false;try{return Object.values(ch.presenceState()).flat().some(m=>m.pid&&m.pid!==P.pid&&m.av===myAv(P.name))}catch(e){return false}}
function startPlayer(pin,me){
  keepAwake();store.set("lastRoom",pin);FX.setQuiet(0.55);
  P={pin,pid:me.pid,token:me.token,name:me.name,state:null,card:null,cardErr:"",fetching:false,peekedRound:0,vote:null,closed:false,
     first:null,final:null,myGuesses:[],tryErr:"",lastTry:0};
  wire(pin,me);
  setTag("Room "+pin);show("vPlayer");renderPlayer();
  setTimeout(()=>{if(P&&!P.state){P.slow=true;renderPlayer()}},7000);
}
/* The line to the big screen. It can be laid again without losing anything on the phone: after the phone slept, or when the TV hasn't been heard for a while (it speaks every four seconds). */
function rewire(){if(!P||P.closed||!sb)return;const pin=P.pin;hangUp();setConn(false);wire(pin,{pid:P.pid,name:P.name});P.wires=(P.wires||0)+1}
setInterval(()=>{if(mode!=="player"||!P||P.closed||document.hidden)return;const quiet=Date.now()-Math.max(P.heard||0,P.wiredAt);if(quiet>Math.min(60e3,11e3*2**(P.wires||0)))rewire()},1500);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mode==="player"&&P&&!P.closed){P.wires=0;const p=P,at=Date.now();if(ch)ch.send({type:"broadcast",event:"hello",payload:{pid:P.pid}}).catch(()=>{});setTimeout(()=>{if(P===p&&(p.heard||0)<at)rewire()},1800)}});
addEventListener("online",()=>{if(mode==="player"&&P&&!P.closed){P.wires=0;rewire()}});
/* Fix controls: lets go of everything, draws the pad again and lays both lines to the TV again, while the round goes on. Still stuck? A second tap within a quarter of a minute loads the page again, which comes straight back to the same seat. So does any tap while the TV still cannot be heard. */
let fixedAt=0,fixStuck=0;
function fixControls(){
  if(!P||P.closed)return;if(fixStuck||Date.now()-fixedAt<15e3){fixBtn("Loading again…");const pin=P.pin;setTimeout(()=>{location.href=location.pathname+"?pin="+pin},60);return}
  fixedAt=Date.now();const p=P,s=P.state,at=Date.now(),PG=s&&PLUG[s.game];if(window.GN_STEADY)GN_STEADY.letGo();
  if(PG&&PG.fresh)try{PG.fresh()}catch(e){}
  P.wires=0;rewire();if(window.GN_LINK)setTimeout(()=>GN_LINK.renew(true),700);FX.vibrate(30);FX.play("pop");fixBtn("Fixing…");
  if(s&&s.roster.some(r=>r.pid===p.pid)&&P.card&&!P.fetching&&s.phase!=="result"&&s.phase!=="lobby"){P.card=null;fetchCard()}else renderPlayer();
  let n=0;const t=setInterval(()=>{const ok=P===p&&(p.heard||0)>at;if(ok||P!==p||++n>40){clearInterval(t);if(!ok&&P===p)fixStuck=at;fixBtn(ok?"Controls are fresh":P===p?"Still looking for the TV. Tap to load again":"",ok?2600:0)}},200);
}
/* what the button says, as a small note under it */
let fixT=0;function fixBtn(t,ms){const n=$("fixNote");clearTimeout(fixT);n.textContent=t;n.hidden=!t;if(ms)fixT=setTimeout(()=>{n.hidden=true},ms)}
$("fixBtn").onclick=fixControls;
setInterval(()=>{const s=mode==="player"&&P&&!P.closed&&!$("vPlayer").hidden&&P.state,play=!!s&&s.phase!=="lobby"&&s.phase!=="result"&&s.roster.some(r=>r.pid===P.pid);$("fixBtn").hidden=!play;if(fixStuck&&(!P||(P.heard||0)>fixStuck)){fixStuck=0;fixBtn(P?"Controls are fresh":"",P?2600:0)}if(!play&&Date.now()-fixedAt>9e3)$("fixNote").hidden=true},400);
function wire(pin,me){
  P.wiredAt=Date.now();
  const c=ch=channelFor(pin,me.pid);
  ch.on("broadcast",{event:"state"},({payload})=>onState(payload))
    .on("broadcast",{event:"gobar"},({payload})=>paintGo((payload||{}).b))
    .on("broadcast",{event:"mini"},({payload})=>{if(payload&&"m" in payload)paintMini(payload.m)})   // without m it is another phone's tap
    .on("broadcast",{event:"keep"},({payload})=>{if(SAVE)SAVE.keep((payload||{}).x)})   // the family's progress, for safekeeping
    .on("broadcast",{event:"book"},({payload})=>{if(KEEP&&KEEP.got(payload)&&P)renderPlayer()})   // the night, to make a graphic novel or a cartoon of
    .on("broadcast",{event:"closed"},()=>{if(P){P.closed=true;paintGo(null);paintMini(null);WALK.close();renderPlayer()}})
    .on("broadcast",{event:"tell"},({payload})=>{const p=payload||{},s=P&&P.state;if(s&&p.pid===P.pid&&PLUG[s.game]&&PLUG[s.game].onTell)PLUG[s.game].onTell(p.data)})   // TV -> this phone only
    .on("broadcast",{event:"mic"},({payload})=>{const p=payload||{};if(P&&p.pid===P.pid&&window.GN_MICS)GN_MICS.answer(p.s)})   // the TV answers this phone's microphone (saga-mics.js)
    .on("broadcast",{event:"fresh"},()=>{if(P&&!P.closed&&P.state&&P.state.roster.some(r=>r.pid===P.pid)){fixedAt=0;fixControls();fixedAt=0}})   // the TV refreshes everybody's controls
    .on("presence",{event:"sync"},()=>{if(P&&(!P.state||P.state.phase==="lobby"))renderPlayer()})
    .subscribe(status=>{
      if(c!==ch)return;
      if(status==="SUBSCRIBED"){setConn(true);ch.track({pid:me.pid,name:me.name,av:myAv(me.name)});ch.send({type:"broadcast",event:"hello",payload:{pid:me.pid}}).catch(()=>{})}
      else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED")setConn(false);
    });
}
const CARD_PHASES=["cards","clues","talk","vote","final","guess"];
function paintGo(b){if(GO)GO.paint(P&&!P.closed?b:null,d=>{FX.play("swoosh");FX.vibrate(20);if(ch&&P)ch.send({type:"broadcast",event:"go",payload:{pid:P.pid,k:d.k,i:d.i}}).catch(()=>{})},P&&P.pid,()=>{FX.play("pop");FX.vibrate([50,60,50])})}
/* the pad of a mini game, over whatever the phone was showing */
function paintMini(m){if(MINI&&P)MINI.phone(P.closed?null:m||null,d=>{if(ch&&P)ch.send({type:"broadcast",event:"mini",payload:Object.assign({},d,{pid:P.pid})}).catch(()=>{})},P.pid)}
/* a trip that hasn't picked its first stop: the game in the room is only a placeholder */
const notYet=s=>!!(s&&s.tour&&s.tour.t&&s.tour.t.open);
function onState(s){
  if(!P||!s||s.code!==P.pin)return;
  P.heard=Date.now();P.wires=0;setConn(true);
  GN_EDITION.follow(s.ed);
  const prev=P.state;
  if(prev&&s.epoch<prev.epoch)return;
  if(prev&&(prev.round!==s.round||prev.game!==s.game)){P.first=null;P.final=null;P.myGuesses=[];P.vote=null}
  paintGo(s.go);paintMini(s.mini);if(CAT&&s.walk)CAT.away();WALK.phone(s.walk||null,P.pid,d=>{if(ch&&P)ch.send({type:"broadcast",event:"walk",payload:Object.assign({},d,{pid:P.pid})}).catch(()=>{})});if(SAGA&&SAGA.phone)SAGA.phone(s.saga||null,d=>ch&&ch.send({type:"broadcast",event:"saga",payload:Object.assign({},d,{pid:P.pid})}).catch(()=>{}),P.pid);
  if(s.keep&&SAVE&&!P.gave&&isFamily(myAv(P.name))&&SAVE.copy()){P.gave=true;ch.send({type:"broadcast",event:"progress",payload:{pid:P.pid,x:SAVE.copy()}}).catch(()=>{})}
  P.state=s;P.slow=false;if(s.cup&&!(CUP&&CUP.play&&CUP.code!==s.cup.code))keepCup(s.cup);
  if(GAMES[s.game])setTag((notYet(s)?"The family trip":GAMES[s.game].name)+" · Room "+P.pin);
  const inRound=Array.isArray(s.roster)&&s.roster.some(r=>r.pid===P.pid);
  if(inRound&&(PLUG[s.game]?(PLUG[s.game].cardPhases||[]).includes(s.phase):s.game!=="rules"&&CARD_PHASES.includes(s.phase))&&(!P.card||P.card.round!==s.round||P.card.game!==s.game)&&!P.fetching)fetchCard();
  // re-send anything the TV may have missed
  if(inRound&&P.peekedRound===s.round&&!(s.ready||[]).includes(P.pid))sendReady();
  if(inRound&&P.vr===s.epoch&&(s.phase==="talk"||s.phase==="clues")&&!(s.rv||[]).includes(P.pid))sendVoteReady();
  if(inRound&&P.chk&&s.clock&&s.clock.k==="ask"&&P.chk.i===s.clock.i&&P.chk.round===s.round&&!(((s.checks||{})[s.clock.i]||{}).by||[]).includes(P.pid))sendCheck();
  if(inRound&&s.phase==="vote"&&P.vote&&P.vote.r===s.voteRound&&!(s.voted||[]).includes(P.pid))sendVote();
  if(inRound&&s.game==="agenda"&&s.phase==="cards"&&P.first!=null&&!(s.firstIn||[]).includes(P.pid))sendPick("first",P.first);
  if(inRound&&s.game==="agenda"&&s.phase==="final"&&P.final&&P.final.r===s.voteRound&&!(s.finalIn||[]).includes(P.pid))sendPick("final",P.final.o);
  phoneFx(prev,s,inRound);
  const changed=!prev||prev.epoch!==s.epoch||prev.phase!==s.phase||prev.showWord!==s.showWord||prev.endsAt!==s.endsAt||prev.round!==s.round||prev.game!==s.game||(prev.clock||{}).i!==(s.clock||{}).i||prev.voteRound!==s.voteRound
    ||(!!s.rv&&s.rv.includes(P.pid)!==(prev.rv||[]).includes(P.pid))
    ||(s.game==="rules"&&JSON.stringify([s.log,s.solved,s.guesses])!==JSON.stringify([prev.log,prev.solved,prev.guesses]))
    ||(s.game==="agenda"&&JSON.stringify([s.lean,s.leaks])!==JSON.stringify([prev.lean,prev.leaks]))
    ||(!inRound&&JSON.stringify(s.open)!==JSON.stringify(prev.open))
    ||(!!PLUG[s.game]&&JSON.stringify(s.ext)!==JSON.stringify(prev.ext));
  if(changed){
    const PG=PLUG[s.game];
    if(PG&&PG.update&&inRound&&prev&&prev.game===s.game&&prev.round===s.round&&prev.phase===s.phase&&prev.epoch===s.epoch&&PG.update(s,prev))return;
    renderPlayer();
  }else if(JSON.stringify(s.sahab)!==JSON.stringify(prev.sahab))paintCat();   // somebody took care of the cat; nothing else on the phone moved
}
function phoneScored(s){
  if(s.game==="flaugin"){const fib=s.fib||[];const am=fib.includes(P.pid);return s.outcome==="clowned"?(am||s.votedOut===P.pid):s.outcome==="escaped"?am:s.outcome==="stole"?s.votedOut===P.pid:!am}
  return !!((s.reveal||{}).rp||{})[P.pid];
}
function phoneFx(prev,s,inRound){
  setMood(moodFor(s.game,s.phase));
  if(prev&&(prev.phase!==s.phase||prev.round!==s.round||prev.game!==s.game)){
    const sc=(s.phase!=="lobby"&&!inRound)?null:sceneFor(s.game,s.phase,s.round);
    if(sc)Trans.play(sc[0],sc[1],{long:s.phase==="result",quiet:true});
  }
  if(!inRound)return;
  if(s.phase==="result"&&(!prev||prev.phase!=="result"||prev.epoch!==s.epoch)){
    const won=phoneScored(s);
    setTimeout(()=>{FX.play(won?"win":"lose");FX.vibrate(won?[40,60,40,60,140]:[220]);if(won)FX.confetti(90)},950);
  }
  if(s.game==="rules"&&prev&&prev.game==="rules"&&prev.round===s.round){
    const a=prev.log||[],b=s.log||[];const lastNew=b[b.length-1];
    if(lastNew&&lastNew.pid===P.pid&&JSON.stringify(a[a.length-1])!==JSON.stringify(lastNew)){FX.play(lastNew.ok?"accept":"reject");FX.vibrate(lastNew.ok?25:[60,40,60])}
    if((s.solved||[]).includes(P.pid)&&!(prev.solved||[]).includes(P.pid)){FX.play("solve");FX.vibrate([30,30,30,30,90]);FX.confetti(70)}
  }
}
async function fetchCard(){
  P.fetching=true;P.cardErr="";
  try{
    const c=await api({action:"card",code:P.pin,playerId:P.pid,token:P.token});
    P.card=c.game==="flaugin"?Object.assign({},c):Object.assign({},c.card,{round:c.round,game:c.game});FX.vibrate([30,40,30]);FX.play("deal");
  }
  catch(e){P.cardErr=e.message}
  finally{P.fetching=false;renderPlayer()}
}
function playerClock(s){
  const c=s.clock;if(!c||(c.k==="done"&&c.free))return null;
  const g=c.k==="done"?null:{k:c.k,who:c.who};
  const box=el("div",{class:"panel clock-panel"+((c.k==="turn"||c.k==="ask")&&c.who===P.pid?" mine":"")});
  box.append(el("h3",{text:c.k==="turn"?"Turn "+c.turnNo+" of "+c.turnN:c.k==="ask"?"Question "+c.turnNo+" of "+c.turnN:c.k==="count"?"Starting in":"Timer"}),el("p",{class:"clock-title",text:clockTitle(g,s.game,pid=>rosterName(s,pid),P.pid)}));
  if(g){const t=el("div",{class:"timer"});const upd=()=>{const left=(s.endsAt-Date.now())/1000;t.textContent=left>0?fmt(left):"0:00";t.classList.toggle("hurry",left>0&&left<=10&&c.k!=="count")};upd();clearInterval(pTimer);pTimer=setInterval(upd,500);box.append(t)}
  if(c.k==="turn"&&c.who===P.pid){
    if(!P.myTurnBuzz||P.myTurnBuzz!==s.epoch+":"+c.i){P.myTurnBuzz=s.epoch+":"+c.i;FX.vibrate([60,40,60])}
    box.append(el("button",{class:"btn-felt",text:"I'm done",onclick:()=>{if(ch)ch.send({type:"broadcast",event:"skip",payload:{pid:P.pid,i:c.i}}).catch(()=>{});FX.play("swoosh")}}));
  }else if(c.next===P.pid&&c.k!=="study"&&c.k!=="ask")box.append(el("p",{class:"sub",style:"margin:0",text:"You're up next!"}));
  return box;
}
function sendReady(){if(ch&&P.state)ch.send({type:"broadcast",event:"ready",payload:{pid:P.pid,round:P.state.round}}).catch(()=>{})}
function sendVoteReady(){if(ch&&P.state)ch.send({type:"broadcast",event:"voteready",payload:{pid:P.pid,round:P.state.round}}).catch(()=>{})}
function sendCheck(){if(ch&&P.chk)ch.send({type:"broadcast",event:"check",payload:{pid:P.pid,round:P.chk.round,i:P.chk.i,ok:P.chk.ok}}).catch(()=>{})}
/* "Ready to vote": once everybody taps it, the vote opens by itself. */
function voteReadyBtn(s){
  const g=s.clock&&s.clock.k;if(g==="count"||g==="ask")return null;const on=P.vr===s.epoch||(s.rv||[]).includes(P.pid);
  return el("button",{class:on?"btn-chalk":"btn-big",disabled:on?"":null,text:on?"Waiting on everybody else…":"I’m ready to vote",onclick:()=>{P.vr=s.epoch;sendVoteReady();FX.play("vote");FX.vibrate(20);renderPlayer()}});
}
function sendVote(){if(ch&&P.vote)ch.send({type:"broadcast",event:"vote",payload:{pid:P.pid,r:P.vote.r,target:P.vote.target}}).catch(()=>{})}
function sendPick(kind,o){if(ch&&P.state)ch.send({type:"broadcast",event:"pick",payload:{pid:P.pid,round:P.state.round,kind,option:o,r:P.state.voteRound}}).catch(()=>{})}
function rosterName(s,pid){const r=(s.roster||[]).find(x=>x.pid===pid);return r?r.name:"Someone"}
let lastPlayerKey="";
function paintCat(){if(CAT&&P.state&&!P.closed)CAT.phone($("vPlayer"),P.state,P.pid,d=>ch.send({type:"broadcast",event:"sahab",payload:Object.assign({},d,{pid:P.pid})}).catch(()=>{}))}
function renderPlayer(){
  saveBtn();if(!P||mode!=="player")return;
  renderPlayerInner();
  if(TOUR&&P.state&&!P.closed)TOUR.phone($("vPlayer"),P.state,P.name);
  if(UP&&P.state&&!P.closed)UP.phone($("vPlayer"),P.state,P.pid,d=>ch.send({type:"broadcast",event:"up",payload:{pid:P.pid,id:d.id}}).catch(()=>{}));
  if(GEAR&&P.state&&!P.closed)GEAR.phone($("vPlayer"),P.state,P.pid,d=>ch.send({type:"broadcast",event:"gear",payload:Object.assign({pid:P.pid},d)}).catch(()=>{}));
  paintCat();
  if(P.state&&P.state.phase==="result"&&GAMES[P.state.game])$("vPlayer").append(ratingWidget(P.state.game,true));
  const s=P.state;const key=s?[s.phase,s.round,s.game,s.epoch].join("|"):(P.closed?"closed":"wait");
  if(key!==lastPlayerKey){lastPlayerKey=key;animIn($("vPlayer"))}
}
function switchPlayer(){const pin=P.pin;store.del("lastRoom");leaveLive();openJoin(pin,true)}
function renderPlayerInner(){
  {const s=P&&P.state&&!P.closed?P.state:null;WORLD.set(s?s.game:null,s&&s.phase!=="lobby"?worldVer(s.ext)||placeOf((s.tour||{}).lv):null);FX.setGame(s?s.game:null)}
  const v=$("vPlayer");
  /* a game with something held down on the phone refreshes it in place */
  if(P&&P.state&&!P.closed&&PLUG[P.state.game]&&PLUG[P.state.game].live&&PLUG[P.state.game].live(v,P.state))return;
  // keep a half-typed Rulebreakers entry across re-renders
  const draft=$("tryInput")?$("tryInput").value:"";const hadFocus=document.activeElement&&document.activeElement.id==="tryInput";
  const openDetails=!!(v.querySelector("details[open]"));
  v.textContent="";clearInterval(pTimer);
  const s=P.state;
  const hello=el("div",{class:"me-card"},avEl(myAv(P.name),"idle","lg",P.name),el("p",{class:"sub",text:"You're "+P.name+" in room "+P.pin+"."}));
  const change=el("button",{class:"btn-chalk btn-small",style:"align-self:flex-start",text:"Leave this game",onclick:()=>{store.del("lastRoom");leaveLive();openJoin("")}});
  const swap=AV?el("button",{class:"btn-chalk btn-small",style:"align-self:flex-start",text:"Switch player",onclick:switchPlayer}):null;
  if(P.closed){v.append(el("p",{class:"big-msg",text:"The host closed this room."}),el("p",{class:"sub",text:"Thanks for playing! Join a new room with a fresh PIN."}),change);return}
  if(!s){
    v.append(el("p",{class:"big-msg",text:P.slow?"Can't find the big screen.":"You're in!"}),hello,
      el("p",{class:"status on-felt"+(P.slow?" err":""),text:P.slow?"Make sure the host's screen is still open on room "+P.pin+".":"Connecting to the big screen…"}),change);
    return;
  }
  const G=GAMES[s.game]||GAMES.flaugin;
  const inRound=s.roster.some(r=>r.pid===P.pid);
  if(s.phase==="lobby"){
    const ny=notYet(s),dn=!!(s.tour&&s.tour.t&&s.tour.t.done);v.append(el("p",{class:"eyebrow",text:dn?"Back on the Banneker":ny?"The family votes on the first stop":"Up next: "+G.name}),el("p",{class:"big-msg",text:dn?"The trip is over":"You're in!"}),hello);const ep=!ny&&!dn&&EP&&EP.of(s.game);if(ep)v.append(el("div",{class:"ep-card"},el("p",{class:"ep-ch",text:ep.ch}),el("p",{class:"ep-say",text:ep.you})));v.append(el("p",{class:"sub",text:dn?"Go again? Any phone can pick.":ny?"The vote shows up right here once the crew is in.":"The game starts when the TV deals."}));
    if(twin())v.append(el("p",{class:"status on-felt",text:"Another phone is in as "+P.name+" too. Only one of them plays."}),el("button",{class:"btn-felt",type:"button",text:"Play on this phone",onclick:()=>{if(ch&&P)ch.send({type:"broadcast",event:"seat",payload:{pid:P.pid}}).catch(()=>{});FX.play("pop")}}));
    add(v,s.cup?cupPanel(s.cup,{me:P.name,max:8}):null,nightPanel(s.night,{me:P.name,max:8}));
    v.append(el("div",{class:"row"},el("button",{class:"btn-chalk btn-small",text:"All-time leaderboard",onclick:()=>openBoard("all")})));
    v.append(el("div",{class:"row"},swap,change));return;
  }
  if(!inRound){
    v.append(el("p",{class:"big-msg",text:G.name+" round "+s.round+" is underway."}),hello);
    const seat=s.roster.find(r=>r.name===P.name||isFamily(r.av)&&r.av===myAv(P.name)),say=(event,as)=>e=>{if(ch&&P)ch.send({type:"broadcast",event,payload:{pid:P.pid,as}}).catch(()=>{});FX.play("pop");if(as&&e.currentTarget)e.currentTarget.textContent="Getting you in…"};
    if(seat)v.append(el("p",{class:"sub",text:"You already have a seat in this round."}),el("button",{class:"btn-big",text:"Put me back in",onclick:say("seat")}));
    else{
      const o=s.open||{},of=id=>s.roster.find(r=>r.pid===id),l=(o.seats||[]).map(of).filter(Boolean),out=l.filter(r=>!r.cpu),cpu=l.filter(r=>r.cpu),any=o.jump||l.length;
      v.append(el("p",{class:"sub",text:any?"No need to wait. Get in right now, and the round keeps its score.":"You'll be in the next round. Or start this one over, so you can play too."}));
      if(o.jump)v.append(el("button",{class:"btn-big",text:"Jump in now",onclick:say("seat","jump")}));
      if(out.length)v.append(el("p",{class:"sub",text:"Got kicked out? Tap your seat."}),...out.map((r,i)=>el("button",{class:o.jump||i?"btn-felt":"btn-big",text:"I was "+r.name,onclick:say("seat",r.pid)})));
      if(!o.jump)v.append(...cpu.slice(0,3).map((r,i)=>el("button",{class:i||out.length?"btn-felt":"btn-big",text:"Take over for "+r.name,onclick:say("seat",r.pid)})));
      v.append(againBtn(any?"btn-chalk":"btn-big","Start over with me in it",say("again")));
    }
    v.append(el("div",{class:"row"},swap,change));return;
  }
  if(s.game==="rules")return renderPlayerRules(v,s,draft,hadFocus,openDetails);
  if(PLUG[s.game])return PLUG[s.game].renderPlayer(v,s);
  const cardView=()=>{
    if(P.card&&P.card.round===s.round&&P.card.game===s.game)return makeCard(P.card,()=>{if(P.peekedRound!==s.round){P.peekedRound=s.round;sendReady();const n=$("pReadyNote");if(n)n.textContent=s.game==="agenda"?"Now make your secret first pick below.":"Got it. Watch the big screen.";renderAgendaPick()}});
    if(P.cardErr)return el("div",{class:"panel"},el("p",{class:"status err",text:P.cardErr}),el("button",{class:"btn-felt",text:"Try again",onclick:fetchCard}));
    return el("p",{class:"status on-felt",text:"Dealing your card…"});
  };
  const peekAgain=()=>el("details",{class:"panel"},el("summary",{style:"font-weight:800;cursor:pointer",text:s.game==="glitch"?"Look at my case file again":s.game==="flaugin"?"Peek at my card again":s.game==="agenda"?"Peek at my agenda again":"Peek at my mission again"}),el("div",{style:"display:flex;justify-content:center;padding-top:10px"},cardView()));
  const timer=()=>playerClock(s)||el("span");
  if(s.game==="glitch"&&(s.phase==="cards"||s.phase==="talk"))return renderPlayerCase(v,s,timer);
  const promptPanel=()=>{
    const m=s.meta||{};
    if(s.game==="copycat")return el("div",{class:"panel prompt-panel"},el("h3",{text:"Debate topic"}),el("p",{class:"prompt",text:m.prompt}));
    if(s.game==="glitch")return el("div",{class:"panel prompt-panel"},el("h3",{text:"The case"}),el("p",{class:"prompt",text:m.title}),el("p",{class:"scene",text:m.scene}));
    if(s.game==="agenda")return el("div",{class:"panel prompt-panel"},el("h3",{text:m.title}),el("p",{class:"prompt",text:m.question}),optionsGrid(m.options));
    return null;
  };
  if(s.phase==="cards"){
    const note=s.game==="agenda"?(P.peekedRound===s.round?"Now make your secret first pick below.":"Press and hold to read your agenda."):(P.peekedRound===s.round?"Got it. Watch the big screen.":"Press and hold to peek.");
    v.append(el("div",{class:"pass"},el("p",{class:"sub",text:G.name+" · round "+s.round+" · keep your screen hidden"}),cardView(),el("p",{class:"status on-felt",id:"pReadyNote",text:note})),timer());
    if(s.game==="agenda"){v.append(el("div",{id:"agendaPick"}));renderAgendaPick()}
    return;
  }
  if(s.phase==="clues"){
    const pos=s.order.indexOf(P.pid)+1;
    v.append(el("p",{class:"big-msg",text:pos===1?"You go first!":"You're #"+pos+" to give a clue."}));
    add(v,voteReadyBtn(s));
    const ol=el("ol",{class:"order"});s.order.forEach(p=>ol.append(el("li",{class:(p===P.pid?"me":"")+(s.clock&&s.clock.k==="turn"&&s.clock.who===p?" now":"")||null,text:rosterName(s,p)})));
    v.append(timer(),el("div",{class:"panel"},el("h3",{text:"Speaking order"}),ol),peekAgain());
    return;
  }
  if(s.phase==="talk"){
    const head=s.game==="copycat"?"Debate time! Sneak in your mission.":s.game==="glitch"?"Investigate! Ask questions.":"Debate and make deals!";
    v.append(el("p",{class:"big-msg",text:head}));add(v,voteReadyBtn(s));
    if(s.game==="agenda"){
      const c=s.lean||[],mine=P.lean&&P.lean.round===s.round?P.lean.o:null;const g=el("div",{class:"opt-btns lean-btns"});
      s.meta.options.forEach((o,i)=>g.append(el("button",{type:"button","aria-pressed":String(mine===i),onclick:()=>{P.lean={round:s.round,o:i};ch.send({type:"broadcast",event:"lean",payload:{pid:P.pid,round:s.round,o:i}}).catch(()=>{});FX.play("vote");FX.vibrate(15);renderPlayer()}},el("span",{text:o}),el("b",{text:String(c[i]||0)}))));
      v.append(el("div",{class:"panel"},el("h3",{text:"Which way are you leaning?"}),el("p",{class:"sub",text:s.meta.question+" You can bluff, and you can switch."}),g));
      add(v,leakPanel(s.leaks||[],false));v.append(timer(),peekAgain());
    }else v.append(timer(),promptPanel(),peekAgain());
    if(s.game==="agenda"&&P.first!=null)v.append(el("p",{class:"status on-felt",text:"Your secret first pick: "+s.meta.options[P.first]+"."}));
    return;
  }
  if(s.phase==="vote"){
    const mine=P.vote&&P.vote.r===s.voteRound?P.vote.target:null;
    const q=s.game==="flaugin"?"Who’s flaugin’?":s.game==="copycat"?"Who’s the Parrot?":"Who’s tweakin’?";
    v.append(el("p",{class:"big-msg",text:q}),el("p",{class:"sub",text:mine?"Vote sent. The reveal starts when everybody’s in.":s.again?"It was a tie! One more vote.":"Tap one name. Votes stay secret until the reveal."}));add(v,playerClock(s));
    const g=el("div",{class:"vote-grid"});
    s.roster.filter(r=>r.pid!==P.pid).forEach(r=>g.append(el("button",{type:"button","aria-pressed":String(mine===r.pid),onclick:()=>{P.vote={r:s.voteRound,target:r.pid};sendVote();FX.play("vote");FX.vibrate(20);renderPlayer()}},pic(r.pid,mine===r.pid?"shock":"idle","md"),el("span",{text:r.name}))));
    v.append(el("div",{class:"panel"},g));
    if(P.card&&P.card.isClown)v.append(el("p",{class:"status on-felt",text:"You’re the Troll. You want them to vote for YOU!"}));
    if(P.card&&(P.card.isFib||P.card.odd))v.append(el("p",{class:"status on-felt",text:s.game==="flaugin"?"You’re the Flauger. Vote for someone else to keep your cover.":"You’re the Parrot. Vote for someone else to keep your cover."}));
    return;
  }
  if(s.phase==="final"){
    const mine=P.final&&P.final.r===s.voteRound?P.final.o:null;
    v.append(el("p",{class:"big-msg",text:"Final vote!"}),el("p",{class:"sub",text:mine!=null?"Vote sent. The reveal starts when everybody’s in.":s.again?"It was a tie! One more vote.":s.meta.question}));add(v,playerClock(s));
    const g=el("div",{class:"opt-btns"});
    s.meta.options.forEach((o,i)=>g.append(el("button",{type:"button",text:o,"aria-pressed":String(mine===i),onclick:()=>{P.final={r:s.voteRound,o:i};sendPick("final",i);FX.play("vote");FX.vibrate(20);renderPlayer()}})));
    v.append(el("div",{class:"panel"},g),peekAgain());
    return;
  }
  if(s.phase==="guess"){
    const caught=s.votedOut===P.pid;
    v.append(el("p",{class:"big-msg",text:caught?"You've been caught!":"Caught flaugin’!"}),
      el("p",{class:"sub",text:caught?"Say your best guess for the word out loud. Get it right to steal the round.":rosterName(s,s.votedOut)+" gets one guess at the word."}));
    if(s.showWord&&s.word)v.append(el("div",{class:"panel"},el("h3",{text:"The word was"}),el("p",{class:"verdict",style:"color:var(--felt)",text:s.word})));
    return;
  }
  if(s.phase==="result"){
    if(s.game==="flaugin"){
      const fibIds=s.fib||[];const fibNames=fibIds.map(p=>rosterName(s,p));
      const [t]=verdictText(s.outcome,fibNames.join(" and "),s.votedOut?rosterName(s,s.votedOut):null);
      const amFib=fibIds.includes(P.pid);
      const scored=phoneScored(s);
      v.append(el("p",{class:"verdict "+(scored?"win":"lose"),text:scored?"You scored!":t}));
      const l=el("p",{class:"reveal-line",text:"The word was "});l.append(el("b",{text:s.word||"?"}),document.createTextNode(". "+(fibNames.length>1?"The Flaugers: ":"The Flauger: ")+fibNames.join(" and ")+"."+(s.clown?" The Troll: "+rosterName(s,s.clown)+".":"")));
      v.append(l,myScore(s),el("p",{class:"sub",text:"The next round starts from the big screen."}));
      return;
    }
    const rv=s.reveal||{};const got=(rv.rp||{})[P.pid]||0;
    v.append(el("p",{class:"verdict "+(got?"win":"lose"),text:got?"You scored +"+got+"!":"No points this round."}));
    if(s.game==="copycat"||s.game==="glitch"){
      v.append(el("p",{class:"reveal-line",text:rv.caught?(s.game==="copycat"?"The Parrot was caught.":"Caught who was tweakin’."):(s.game==="copycat"?"The Parrot got away.":"Nobody caught who was tweakin’.")}));
      v.append(revealDetails(s.game,rv,id=>rosterName(s,id)));
    }else if(s.game==="agenda"){
      const row=(rv.rows||[]).find(r=>r.pid===P.pid);
      v.append(el("p",{class:"reveal-line",text:rv.chosen!=null?"The family chose "+rv.options[rv.chosen]+".":"No decision. It was a tie."}));
      if(row)v.append(el("div",{class:"panel"},el("h3",{text:"Your agenda"}),el("p",{style:"margin:0",text:row.text}),el("p",{style:"margin:0;font-weight:800;color:"+(row.done?"var(--win)":"var(--berry)"),text:row.done?"✓ It came true!":"✗ It didn't happen."})));
    }
    v.append(myScore(s),el("p",{class:"sub",text:"The next round starts from the big screen."}));
    return;
  }
}
/* Tweakin on the phone: your case file stays open on screen, the hot-seat line lights up, and you tap whether it matches. */
let fileHidden=false;
function renderPlayerCase(v,s,timer){
  const have=P.card&&P.card.round===s.round&&P.card.game===s.game;
  if(!have){v.append(P.cardErr?el("div",{class:"panel"},el("p",{class:"status err",text:P.cardErr}),el("button",{class:"btn-felt",text:"Try again",onclick:fetchCard})):el("p",{class:"status on-felt",text:"Opening your case file…"}));return}
  const c=s.clock||{},ask=s.phase==="talk"&&c.k==="ask",me=ask&&c.who===P.pid;
  const file=()=>{
    const ul=el("ul",{class:"facts"});P.card.facts.forEach((f,i)=>ul.append(el("li",{class:ask&&i===c.fact?"lit":null},el("b",{text:f[0]}),el("span",{text:fileHidden?"•••••":f[1]}))));
    return el("div",{class:"panel case-file"},el("h3",{text:"Your case file"}),el("p",{class:"case-title",text:P.card.title}),ul,
      el("button",{class:"btn-small btn-ghost",text:fileHidden?"Show my file":"Hide my file",onclick:()=>{fileHidden=!fileHidden;renderPlayer()}}));
  };
  if(s.phase==="cards"){
    const ok=P.peekedRound===s.round;
    v.append(el("p",{class:"big-msg",text:"Read your case file."}),el("p",{class:"sub",text:"One file has details that are off. It might be yours! Keep your screen to yourself."}),file(),
      el("button",{class:ok?"btn-chalk":"btn-big",disabled:ok?"":null,text:ok?"Waiting on everybody else…":"Got it, I’m ready",onclick:()=>{P.peekedRound=s.round;sendReady();FX.play("vote");renderPlayer()}}),timer());
    return;
  }
  if(ask){
    const lab=s.meta.labels[c.fact];
    if(me){
      const key=s.epoch+":"+c.i;if(P.myTurnBuzz!==key){P.myTurnBuzz=key;FX.vibrate([60,40,60,40,120])}
      v.append(el("div",{class:"hot-seat me"},el("p",{class:"eyebrow",text:"You’re in the hot seat"}),el("p",{class:"hot-q"},document.createTextNode("Say what your file says for "),el("b",{text:lab})),el("p",{class:"hot-a",text:P.card.facts[c.fact][1]})),
        el("button",{class:"btn-felt",text:"I said it, next",onclick:()=>{ch.send({type:"broadcast",event:"skip",payload:{pid:P.pid,i:c.i}}).catch(()=>{});FX.play("swoosh")}}));
    }else{
      const mine=P.chk&&P.chk.i===c.i&&P.chk.round===s.round?P.chk.ok:null;
      const tap=ok=>{P.chk={i:c.i,round:s.round,ok};sendCheck();FX.play(ok?"accept":"reject");FX.vibrate(ok?20:[40,30,40]);renderPlayer()};
      v.append(el("div",{class:"hot-seat"},el("p",{class:"eyebrow",text:rosterName(s,c.who)+" is in the hot seat"}),el("p",{class:"hot-q"},el("b",{text:lab})),el("p",{class:"sub",text:"Does what they said match your file?"})),
        el("div",{class:"match-btns"},el("button",{type:"button",class:"yes",text:"✓ Matches","aria-pressed":String(mine===true),onclick:()=>tap(true)}),el("button",{type:"button",class:"no",text:"✗ Not in my file","aria-pressed":String(mine===false),onclick:()=>tap(false)})));
    }
    v.append(file(),timer());return;
  }
  v.append(el("p",{class:"big-msg",text:c.k==="count"?"Get ready…":"Who’s tweakin’?"}));add(v,voteReadyBtn(s));v.append(timer(),file());
}
function renderAgendaPick(){
  const box=$("agendaPick");if(!box||!P||!P.state)return;const s=P.state;
  box.textContent="";
  if(P.peekedRound!==s.round)return;
  const g=el("div",{class:"opt-btns"});
  s.meta.options.forEach((o,i)=>g.append(el("button",{type:"button",text:o,"aria-pressed":String(P.first===i),onclick:()=>{P.first=i;sendPick("first",i);FX.play("vote");FX.vibrate(20);renderAgendaPick()}})));
  box.append(el("div",{class:"panel"},el("h3",{text:"Secret first pick: "+s.meta.question}),el("p",{class:"sub",style:"margin:0",text:"What would you really choose right now? Nobody sees this until the end."}),g,
    P.first!=null?el("p",{class:"status",style:"margin:0",text:"Picked "+s.meta.options[P.first]+". Watch the big screen."}):null));
}
function renderPlayerRules(v,s,draft,hadFocus,openDetails){
  const m=s.meta||{};
  if(s.phase==="result"){
    const rv=s.reveal||{};const got=(rv.rp||{})[P.pid]||0;
    v.append(el("p",{class:"verdict "+(got?"win":"lose"),text:got?"You cracked it! +"+got:"The rule was…"}),el("p",{class:"big-msg",style:"font-size:1.5rem",text:rv.rule}),myScore(s),el("p",{class:"sub",text:"The next round starts from the big screen."}));
    return;
  }
  const solved=(s.solved||[]).includes(P.pid);const used=(s.guesses||{})[P.pid]||0;
  v.append(el("p",{class:"eyebrow",text:"RuleBreakers · round "+s.round}),el("p",{class:"big-msg",text:solved?"You cracked it!":"Test the gate."}));
  const inp=el("input",{type:"text",id:"tryInput",maxlength:m.kind==="number"?"4":"15",inputmode:m.kind==="number"?"numeric":"text",autocomplete:"off",autocapitalize:"off",spellcheck:"false",placeholder:m.kind==="number"?"Type a number":"Type a word","aria-label":m.kind==="number"?"Number to test":"Word to test"});
  inp.value=draft||"";
  const err=el("p",{class:"status err",style:"margin:0",text:P.tryErr||""});
  const form=el("form",{class:"try-form"},inp,el("button",{type:"submit",class:"btn-felt",text:"Test it"}));
  form.onsubmit=e=>{
    e.preventDefault();const entry=normalizeEntry(m.kind,inp.value);
    if(entry==null){P.tryErr=m.kind==="number"?"Numbers only, up to 4 digits.":"Letters only, one word.";err.textContent=P.tryErr;return}
    const now=Date.now();if(now-P.lastTry<1300){P.tryErr="One at a time! Wait a second.";err.textContent=P.tryErr;return}
    P.lastTry=now;P.tryErr="";err.textContent="";inp.value="";
    ch.send({type:"broadcast",event:"try",payload:{pid:P.pid,round:s.round,entry}}).catch(()=>{});
  };
  const pc=playerClock(s);if(pc)v.append(pc);
  v.append(el("div",{class:"panel"},el("h3",{text:"Try "+(m.kind==="number"?"a number":"a word")}),form,err));
  if(hadFocus)setTimeout(()=>inp.focus(),0);
  v.append(el("div",{class:"panel"},el("h3",{text:"What the gate said"}),(s.log||[]).length?logList(s.log):el("p",{class:"sub",text:"Nothing tested yet."})));
  if(solved){v.append(el("p",{class:"solved",text:"✓ You got it"+((s.solved||[])[0]===P.pid?" first! +5":"! +2")+". Keep testing to watch the others."}));return}
  const maxG=s.maxGuesses||2;
  if(used>=maxG){v.append(el("p",{class:"status on-felt err",text:"Out of guesses this round. Keep testing for fun!"}));return}
  const box=el("div",{class:"rule-opts"});
  m.options.forEach((t,i)=>{
    const wrong=P.myGuesses.includes(i);
    box.append(el("button",{type:"button",class:wrong?"wrong":null,disabled:wrong?"":null,text:t,onclick:()=>{
      if(P.myGuesses.includes(i))return;P.myGuesses.push(i);
      ch.send({type:"broadcast",event:"guess",payload:{pid:P.pid,round:s.round,choice:i}}).catch(()=>{});renderPlayer();
    }}));
  });
  v.append(el("details",{class:"panel",open:(openDetails||P.myGuesses.length)?"":null},el("summary",{style:"font-weight:800;cursor:pointer",text:"I know the rule! ("+(maxG-used)+" "+(maxG-used===1?"guess":"guesses")+" left)"}),box));
}
function myScore(s){
  const rows=(s.scores||[]).slice().sort((a,b)=>b[1]-a[1]);const mine=(s.scores||[]).find(r=>r[0]===P.pid);
  const rank=rows.findIndex(r=>r[0]===P.pid)+1;
  return el("div",{class:"panel"},el("h3",{text:"Your score tonight"}),el("p",{class:"timer",style:"text-align:left",text:String(mine?mine[1]:0)}),
    el("p",{class:"sub",text:rank?"Place "+rank+" of "+rows.length+".":"No points yet."}));
}


/* ---------- parallax for game art ---------- */
(function(){
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce)return;
  const items=[...document.querySelectorAll("[data-parallax]")];
  if(!items.length)return;
  const ptr=new WeakMap();
  let queued=false;
  function frame(){
    queued=false;const vh=window.innerHeight||800;
    items.forEach(box=>{
      if(box.offsetParent===null)return;
      const r=box.getBoundingClientRect();
      if(r.bottom<-100||r.top>vh+100)return;
      const p=(r.top+r.height/2-vh/2)/vh;           // -0.5 .. 0.5 across the screen
      const m=ptr.get(box)||{x:0,y:0};
      const img=box.querySelector(".parallax-img"),tag=box.querySelector(".art-tag");
      img.style.setProperty("--py",(p*-70+m.y*-14).toFixed(1)+"px");
      img.style.setProperty("--px",(m.x*-18).toFixed(1)+"px");
      img.style.setProperty("--ps",m.on?"1.04":"1");
      if(tag){tag.style.setProperty("--tx",(m.x*10).toFixed(1)+"px");tag.style.setProperty("--ty",(p*18+m.y*6).toFixed(1)+"px")}
    });
  }
  function q(){if(!queued){queued=true;requestAnimationFrame(frame)}}
  items.forEach(box=>{
    const tile=box.closest(".game-tile")||box;
    tile.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const r=tile.getBoundingClientRect();ptr.set(box,{x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5,on:true});q()});
    tile.addEventListener("pointerleave",()=>{ptr.set(box,{x:0,y:0,on:false});q()});
  });
  window.addEventListener("scroll",q,{passive:true});
  window.addEventListener("resize",q);
  new MutationObserver(q).observe(document.body,{attributes:true,attributeFilter:["class"]});
  q();
})();

/* ---------- full-screen toggle ---------- */
(function(){
  const btn=$("fsBtn");if(!btn)return;
  const root=document.documentElement;
  const canFs=!!(root.requestFullscreen||root.webkitRequestFullscreen);
  const standalone=(window.matchMedia&&matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches)||navigator.standalone;
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(standalone&&!canFs)return;               // iPhone home-screen app: already full screen, no API to toggle
  btn.hidden=false;                           // always offer it, including installed-app windows on a computer
  const isMac=/Mac/.test(navigator.platform||navigator.userAgent);
  const current=()=>document.fullscreenElement||document.webkitFullscreenElement;
  function sync(){const on=!!current();document.body.classList.toggle("is-fs",on);btn.setAttribute("aria-label",on?"Exit full screen":"Full screen");btn.title=on?"Exit full screen (F)":"Full screen (F)";btn.querySelector(".fs-label").textContent=on?"Exit full screen":"Full screen"}
  function tip(msg){document.querySelectorAll(".fs-tip").forEach(n=>n.remove());const t=el("div",{class:"fs-tip",role:"status",text:msg});document.body.append(t);setTimeout(()=>t.remove(),6000)}
  async function toggle(){
    if(!canFs){tip(isIOS?"On iPhone, tap Share, then Add to Home Screen. Opening Game Night from the home screen runs it full screen."
      :"This browser doesn't let pages go full screen. Use the browser's own full screen: "+(isMac?"press Control + Command + F.":"press F11.")+" Or open Game Night in Chrome, Safari or Edge.");return}
    try{
      if(current()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
      else{const req=root.requestFullscreen||root.webkitRequestFullscreen;await req.call(root,{navigationUI:"hide"});keepAwake()}
    }catch(e){tip("This browser blocked full screen. Use the browser's own full screen: "+(isMac?"press Control + Command + F.":"press F11."))}
  }
  btn.addEventListener("click",toggle);
  const hero=$("fsHero");if(hero){hero.hidden=false;hero.addEventListener("click",toggle)}
  document.addEventListener("fullscreenchange",sync);document.addEventListener("webkitfullscreenchange",sync);
  document.addEventListener("keydown",e=>{if((e.key==="f"||e.key==="F")&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;e.preventDefault();toggle()}});
  sync();
})();

/* ---------- music director ----------
   Beds (loop, crossfaded by screen): Game Show Grind on home/setup, Lofi Gameshow in the lobby and under talking,
   Spin the Wreck while cards are dealt, Gravity Glitch for voting and the puzzle games, Spin the Wreck 2 on results.
   Stingers (beat-cut sound bites with fades) mark deals, "go", votes and wins. Never plays on players' phones. */
var Music=(function(){
  const btn=$("musicBtn");if(!btn)return {sync(){},sting(){return false}};
  const TRACKS={theme:"theme.mp3?v=1",lobby:"music/bed-lobby.mp3",deal:"music/bed-deal.mp3",tense:"music/bed-tense.mp3",party:"music/bed-party.mp3"};
  const STINGS={deal:["music/sting-deal.mp3",3800],win:["music/sting-win.mp3",7700],win2:["music/sting-win2.mp3",5800],go:["music/sting-go.mp3",1900],vote:["music/sting-vote.mp3",2600],join:["music/sting-join.mp3",1350]};
  const decks={},fades={};
  function deck(n){if(!decks[n]){const a=new Audio(TRACKS[n]);a.loop=true;a.preload="auto";a.volume=0;decks[n]=a}return decks[n]}
  const touchy=window.matchMedia&&matchMedia("(hover: none)").matches;
  let on=store.get("music",!touchy);       // default on for laptops/TVs, off for phones
  let unlocked=false,current=null,stingUntil=0;
  const vis=id=>!$(id).hidden;
  /* Story games: one connected score. Which part of it fits this moment? */
  function part(){
    if(mode!=="host"||!H||vis("vSetup")||vis("vHome")||!SCORE.has(H.game))return null;
    const g=H.game,ph=H.phase;if(ph==="lobby")return "quiet";if(ph==="result")return hostWon()?"after":"quiet";
    if(PLUG[g]){if(PLUG[g].score)return PLUG[g].score(ph);
      if(ph==="duel"||g==="mafia"&&(ph==="vote"||ph==="verdict"))return "peak";
      const m=PLUG[g].music?PLUG[g].music(ph)[0]:"lobby";return {tense:"tension",party:"after",deal:"quiet"}[m]||"main"}
    if(ph==="cards")return "quiet";if(ph==="vote"||ph==="final"||ph==="guess")return g==="glitch"||g==="flaugin"?"peak":"tension";
    const c=clockSeg(H.clock);return g==="glitch"||g==="flaugin"||g==="copycat"?(c&&c.k==="open"?"tension":"main"):(c&&c.k==="open"&&c.secs&&H.leakN>1?"tension":"main");
  }
  const SHIP=window.GN_SHIP;
  function scene(){
    if(!on||mode==="player"||KEEP&&KEEP.playing())return [null,0];
    if(mode==="host"&&H&&!vis("vSetup")&&!vis("vHome")){
      const g=H.game,ph=H.phase;
      if(ph==="lobby")return ["lobby",0.4];
      if(PLUG[g]&&PLUG[g].music){const m=PLUG[g].music(ph);if(m)return m}
      if(ph==="cards")return ["deal",0.3];
      if(ph==="clues"||ph==="talk")return [g==="glitch"?"tense":"lobby",0.1];
      if(ph==="play")return ["tense",0.22];
      if(ph==="vote"||ph==="final")return ["tense",0.13];
      if(ph==="guess")return [null,0];
      if(ph==="result")return ["party",0.33];
    }
    if(mode==="local"&&game){
      if(vis("vPass"))return ["deal",0.22];
      if(vis("vClues"))return [game.type==="glitch"?"tense":"lobby",0.1];
      if(vis("vVote"))return ["tense",0.13];
      if(vis("vGuess"))return [null,0];
      if(vis("vResult"))return ["party",0.33];
    }
    if(SHIP&&SHIP.waiting())return [null,0];   // the opening starts when somebody comes aboard
    return ["theme",0.45];
  }
  function ramp(name,target){
    const a=deck(name);clearInterval(fades[name]);
    if(target>0&&a.paused&&unlocked)a.play().catch(()=>{});
    fades[name]=setInterval(()=>{
      const d=target-a.volume;
      if(Math.abs(d)<0.02){a.volume=target;clearInterval(fades[name]);if(target===0)a.pause();return}
      a.volume=Math.max(0,Math.min(1,a.volume+Math.sign(d)*0.025));
    },50);
  }
  function sync(){
    btn.hidden=mode==="player";
    btn.setAttribute("aria-pressed",String(on));btn.title=on?"Turn music off (M)":"Turn music on (M)";
    let [track,vol]=unlocked?scene():[null,0];
    const pt=unlocked?part():null;SCORE.volume((window.__gnAnnTalking?0.3:1)*(SAGA&&SAGA.hush?SAGA.hush():1)*(KEEP&&KEEP.playing()?0:1));
    if(unlocked&&MINI&&MINI.playing()){track=null;const b=MINI.bed();if(on&&b)SCORE.go(b[0],b[1]);else SCORE.stop()}   /* a mini game brings its own music, or silence */
    else if(pt){track=null;if(on)SCORE.go(H.game,pt);else SCORE.stop()}
    else if(track==="theme"&&SCORE.FILES&&SCORE.FILES.home){track=null;if(SHIP&&SHIP.filming&&SHIP.filming())SCORE.stop();else if(on)SCORE.go("home",SHIP&&SHIP.playing()?"opening":vis("vHome")?"main":"quiet");else SCORE.stop()}
    else SCORE.stop();
    const duck=(window.__gnAnnTalking?0.35:1)*(Date.now()<stingUntil?0.18:1);
    if(track!==current){
      if(track&&(track==="party"||track==="deal")&&decks[track])decks[track].currentTime=0;  // these start from the top each time
      current=track;
    }
    Object.keys(TRACKS).forEach(n=>{if(n===track||decks[n])ramp(n,n===track?vol*duck:0)});
  }
  /* One-shot sound bite. Follows the Sounds toggle (not Music), so it still plays with music off. */
  function sting(name){
    if(mode==="host"&&H&&SCORE.has(H.game)&&!vis("vSetup")&&!vis("vHome")){if(!CINE.playing()&&name!=="vote")cue({win:"reward",win2:"reward"}[name]||"hit");return true}
    const st=STINGS[name];if(!st||mode==="player"||!FX.isOn()||!unlocked)return false;
    const a=new Audio(st[0]);a.volume=0.85;a.play().catch(()=>{});
    stingUntil=Date.now()+st[1]-600;sync();setTimeout(sync,st[1]-500);
    return true;
  }
  document.addEventListener("gn:aboard",()=>sync());
  function unlock(){if(unlocked)return;unlocked=true;SCORE.unlock();if(FX.load&&mode!=="player"&&innerWidth>=900)FX.load();sync()}
  ["pointerdown","keydown"].forEach(t=>document.addEventListener(t,unlock,{capture:true}));
  btn.addEventListener("click",()=>{on=!on;store.set("music",on);unlocked=true;sync()});
  document.addEventListener("keydown",e=>{if((e.key==="m"||e.key==="M")&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;on=!on;store.set("music",on);unlocked=true;sync()}});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){Object.values(decks).forEach(a=>a.pause());SCORE.stop()}else sync()});
  return {sync,sting};
})();
/* ---------- sound effects toggle, taps and unlock ---------- */
(function(){
  const b=$("sfxBtn");
  function sync(){if(b){b.setAttribute("aria-pressed",String(FX.isOn()));b.title=FX.isOn()?"Turn sound effects off (S)":"Turn sound effects on (S)"}}
  if(b)b.addEventListener("click",()=>{FX.setOn(!FX.isOn());sync();if(FX.isOn())FX.play("pop")});
  document.addEventListener("keydown",e=>{if((e.key==="s"||e.key==="S")&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;FX.setOn(!FX.isOn());sync()}});
  document.addEventListener("pointerdown",()=>FX.unlock(),{capture:true});
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("button");if(!t||t.disabled)return;
    if(t.matches(".btn-big,.mode,.join-hero,.switcher button,[data-host],[data-local],.pack,.seg button"))FX.play("tap")},true);
  /* on the TV, big wins and losses belong to the score, and a cut scene already has its own */
  FX.setRoute(n=>{if(!(mode==="host"&&H&&SCORE.has(H.game)&&H.phase!=="lobby"&&(n==="win"||n==="lose"||n==="drum")))return false;if(!CINE.playing()&&n!=="drum")cue(n==="win"?"reward":"lose");return true});
  ANN.setDuck(t=>{window.__gnAnnTalking=t;if(typeof Music!=="undefined")Music.sync()});
  sync();
})();
/* ---------- touch ripple on buttons, tilt on game tiles ---------- */
(function motion(){
  if(FX.reduce)return;
  document.addEventListener("pointerdown",e=>{
    const b=e.target.closest&&e.target.closest("button");if(!b||b.disabled||b.classList.contains("pc"))return;
    const r=b.getBoundingClientRect();const d=Math.max(r.width,r.height)*2.2;
    const sp=document.createElement("span");sp.className="ripple";sp.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    b.appendChild(sp);setTimeout(()=>sp.remove(),650);
  },{passive:true});
  if(!(window.matchMedia&&matchMedia("(hover: hover)").matches))return;
  document.addEventListener("pointermove",e=>{
    const t=e.target.closest&&e.target.closest(".game-tile");
    document.querySelectorAll(".game-tile.tilt").forEach(x=>{if(x!==t){x.classList.remove("tilt");x.style.removeProperty("--rx");x.style.removeProperty("--ry")}});
    if(!t)return;const r=t.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    t.classList.add("tilt");t.style.setProperty("--rx",(-py*5).toFixed(2)+"deg");t.style.setProperty("--ry",(px*6).toFixed(2)+"deg");
  },{passive:true});
})();
/* ---------- toolkit for games/*.js ---------- */
const CORE={
  get level(){return H?H.level:null},
  get H(){return H},get P(){return P},get mode(){return mode},get ch(){return ch},
  api,broadcast,setPhase:p=>setPhase(p),renderHost,renderPlayer,nameOf,rosterName,el,$,FX,ANN,Music,Trans,shuffle,rnd,cfg,setCfg,fmt,
  scoreboard,resultFooter,joinCard,chipsFor,errLine,myScore,saveHost,animIn,
  /* phone -> TV message for the current game and round */
  act(type,data){const s=P&&P.state;if(ch&&s)ch.send({type:"broadcast",event:"act",payload:Object.assign({pid:P.pid,game:s.game,round:s.round,type},data||{})}).catch(()=>{})},
  /* TV -> one phone */
  tell(pid,data){if(ch&&H)ch.send({type:"broadcast",event:"tell",payload:{pid,data}}).catch(()=>{})},
  addScores(map){Object.entries(map).forEach(([id,n])=>{if(n)H.scores[id]=(H.scores[id]||0)+n});saveHost()},
  card(){const s=P&&P.state;return P&&P.card&&s&&P.card.round===s.round&&P.card.game===s.game?P.card:null},
  cardErr(){return P&&P.cardErr},retryCard:()=>fetchCard(),
  allIn,phones,people,get cpu(){return CPU},pic,avEl,avOf,cue,playCine,cineCast,CINE,
  setCards:cards=>api({action:"setCards",code:H.code,hostToken:H.hostToken,game:H.game,round:H.round,cards})
};
Object.values(PLUG).forEach(g=>{if(g.init)g.init(CORE)});
/* ---------- the family trip (tourney.js) ---------- */
let tripNext=null;
/* A room from earlier tonight is used again, so nobody has to type a new PIN. Without a trip it is just a room, for a birthday adventure (party.js). */
function launchTrip(t,run){
  const g0=t?t.plan[t.i]||t.plan[0]:curGame;setGame(g0);mode="host";const old=store.get("host",null);
  const land=()=>{H.tour=t;toLobby(g0);H.run=run||null;setTag((TOUR.open()?"The family trip":GAMES[H.game].name)+" · Room "+H.code);saveHost();document.body.classList.add("tv");show("vHost");broadcast();renderHost();Music.sync();if(t)setTimeout(()=>watchTut(H&&H.game,true),900)};
  if(H)return land();
  if(!sb){mode="home";$("homeNote").textContent="The live game server didn't load. Refresh and try again.";if(window.GN_SHIP)GN_SHIP.sync();return}
  if(old&&Date.now()-old.at<12*3600e3){resumeRoom(Object.assign({},old,{tour:t,run:run||null}));saveHost();return}
  if(tripNext)return;tripNext=t||true;
  api({action:"create"}).then(r=>{const h={code:r.code,hostToken:r.hostToken,at:Date.now(),scores:{},names:{},round:0,srv:SRV,tour:t,run:run||null};store.set("host",h);if(mode==="host")resumeRoom(h)})
    .catch(e=>{mode="home";$("homeNote").textContent=e.message;if(window.GN_SHIP)GN_SHIP.sync()}).finally(()=>{tripNext=null});
}
if(CPU)CPU.init({get H(){return H},get mode(){return mode},GAMES,PLUG,AV,FX,EV,el,store,api,rnd,humans:people,trip:()=>!!(TOUR&&TOUR.on()),saveHost,broadcast,renderHost,nameOf,cast:avOf,seg:()=>clockSeg(H.clock),lean:leanCounts,testEntry,
  pack:()=>PACKS[H.packId]||{words:[]},rulePool:k=>C.rules[k],finishGuess:hit=>{if(H.phase==="guess")hostFinish(hit?"stole":"caught")},
  busy:()=>$("vHost").hidden||dealing||!!(GO&&GO.voting())||H.revealing||CINE.playing()||TUT.playing()||WALK.playing()||!!(LEAGUE&&LEAGUE.playing())||!!document.querySelector("dialog[open]")});
if(UP)UP.init({get H(){return H},PLUG,AV,FX,el,shuffle,whoKey,avOf,people,phones,broadcast,renderHost});
if(CAT)CAT.init({get H(){return H},FX,people,broadcast,busy:()=>CINE.playing()||TUT.playing()||WALK.playing()||!!(LEAGUE&&LEAGUE.playing())||!!document.querySelector(".cine,.mg,.trip")});
if(GEAR)GEAR.init({get H(){return H},PLUG,GAMES,AV,FX,el,whoKey,avOf,people,broadcast,renderHost,trip:()=>!!(TOUR&&TOUR.on()),cup:cupOn,busy:()=>CINE.playing()||TUT.playing()||WALK.playing()||!!(LEAGUE&&LEAGUE.playing())||!!document.querySelector(".cine")});
{const MA={launch:launchTrip,get H(){return H},get mode(){return mode},humans:people,phones,AV,FX,CINE,shuffle,whoKey,broadcast,renderHost,music:()=>Music.sync(),tell:m=>{if(ch)ch.send({type:"broadcast",event:"mini",payload:{m}}).catch(()=>{})}};if(MINI)MINI.init(MA);if(window.GN_PARTY)GN_PARTY.init(MA)}
if(KEEP)KEEP.init({people:()=>H?people():[],AV,FX,quiet:()=>Music.sync(),send:(event,payload)=>{if(ch&&mode==="host")ch.send({type:"broadcast",event,payload}).catch(()=>{})}});
WALK.init({get H(){return H},get mode(){return mode},FX,store,people,whoKey,broadcast,name:g=>GAMES[g].name,face:(p,m)=>avEl(p.av,m,"sm",p.name),after:()=>{renderHost();Music.sync()}});
if(TOUR)TOUR.init({people,CPU,cfg,get H(){return H},get mode(){return mode},GAMES,PLUG,AV,FX,CINE,el,store,shuffle,phones,whoKey,leaderList,saveHost,broadcast,renderHost,hostDeal,launch:launchTrip,
  tellMic:(pid,s)=>{if(ch&&H)ch.send({type:"broadcast",event:"mic",payload:{pid,s}}).catch(()=>{})},
  ready:()=>!$("vHome").hidden&&!document.querySelector(".cine,.tut,dialog[open]"),
  levelsOf,ladder,UP,SAVE,SAVES:()=>saves(),found:tilesShown,
  /* pick the interrupted round back up when enough of its people are here: a function, or null */
  lost(g){const s=lostRound(g);return s&&Object.keys(matchSave(s)).length>=GAMES[g].min?()=>continueGame(g):null},watch(g){watchTut(g,true);return TUT.playing()},goLobby(g){setGame(g);toLobby(g);H.err="";setTag(GAMES[g].name+" · Room "+H.code);broadcast();saveHost();renderHost();Music.sync();setTimeout(()=>watchTut(g,true),900)}});
/* the room for door.js: who is where, and what the buttons do */
function doorRoom(){
  if(mode==="host"&&H&&$("vHome").hidden){
    const l=people(),here=new Set(l.map(p=>p.pid)),play=inPlay(),o=openSeats(),who=[],fam=AV?AV.LIST.filter(a=>a.role):[];
    if(play){H.roster.forEach(r=>who.push({pid:r.pid,name:r.name,av:r.av,s:r.cpu?"cpu":here.has(r.pid)?"in":"out"}));l.filter(p=>!inRoster(p.pid)).forEach(p=>who.push({pid:p.pid,name:p.name,av:p.av,s:"late"}))}
    else phones().forEach(p=>who.push({pid:p.pid,name:p.name,av:p.av,s:p.cpu?"cpu":"here"}));
    fam.filter(a=>!who.some(p=>p.av===a.id)).forEach(a=>who.push({pid:"",name:a.name,av:a.id,s:"no"}));
    return {tv:true,code:H.code,live:$("conn").classList.contains("on"),play,round:H.round,trip:!!H.tour,can:!!(o&&(o.jump||o.seats.some(id=>H.roster.some(r=>r.pid===id&&r.cpu)))),old:play&&!!saves()[H.game]&&!saves()[H.game].auto&&saves()[H.game].id!==H.saveId,who,out:who.filter(p=>p.s==="out").map(p=>p.name),
      busy:seating||saving||dealing||WALK.playing()||CINE.playing()||TUT.playing()||l.some(p=>!inRoster(p.pid)&&(p.av&&H.roster.some(r=>isFamily(p.av)&&r.av===p.av)))};
  }
  if(mode==="player"&&P&&!P.closed&&!$("vPlayer").hidden){const s=P.state;return {code:P.pin,me:P.name,live:$("conn").classList.contains("on"),play:!!s&&s.phase!=="lobby"&&s.phase!=="result",out:[],who:[]}}
  return null;
}
if(window.GN_DOOR)GN_DOOR.init({room:doorRoom,home:goHome,card:()=>joinCard(H?H.code:P.pin),face:p=>avEl(p.av,p.s==="no"||p.s==="out"?"think":"idle","sm",p.name),fx:n=>FX.play(n),
  again:()=>{if(mode==="host")startOver();else if(ch&&P)ch.send({type:"broadcast",event:"again",payload:{pid:P.pid}}).catch(()=>{})},again1:fixControls,letIn,
  freshAll:()=>{if(ch&&H)ch.send({type:"broadcast",event:"fresh",payload:{}}).catch(()=>{});setTimeout(()=>{if(H)hostLine(true)},1500)},
  save:()=>{if(ch&&P&&P.state)ch.send({type:"broadcast",event:"saveexit",payload:{pid:P.pid,round:P.state.round}}).catch(()=>{})},
  change:async()=>{if(inPlay()){await saveExit();if(inPlay()&&!H.err)await saveExit();if(inPlay())return}if(H&&H.phase==="result")setPhase("lobby");pickRoom()}});
PICK.init({FX,name:g=>GAMES[g]?GAMES[g].name:"",rating:g=>ratingWidget(g,false)});
if(window.GN_HOME)GN_HOME.init({FX,free:pickHome,pick:m=>TOUR&&TOUR.showPick(m),save:()=>{if(H&&mode!=="player"){autoAt=0;autoSave();saveHost()}},
  /* nothing on this screen that a notice would get in the way of */
  quiet:()=>mode==="player"?!P||!P.state||P.closed||P.state.phase==="lobby":!$("vHome").hidden||mode==="host"&&!!H&&H.phase==="lobby"&&!(TOUR&&(TOUR.on()||TOUR.moving()))});
const moment=n=>FX.moment?FX.moment(n):FX.play("pop");
const inRound=()=>!!H&&mode==="host"&&!$("vHost").hidden&&H.phase!=="lobby"&&H.phase!=="result";
if(TW)TW.init({get H(){return H},get mode(){return mode},store,shuffle,people,live:inRound,on:()=>!!(TOUR&&TOUR.on()),stop:()=>H.tour?H.tour.i:0,name:g=>GAMES[g].name,busy:v=>TOUR.busy(v),crewGame:g=>!!TOUR&&TOUR.crewGame(g)&&!TOUR.ownLives(g),sound:n=>moment(n)});
if(BEATS)BEATS.init({get H(){return H},get mode(){return mode},PLUG,AV,store,shuffle,people,live:inRound,hold:holdClock,who:p=>avOf(p.pid),trip:()=>!!(TOUR&&TOUR.on()),sound:n=>moment(n),
  busy:()=>dealing||H.revealing||!!(SAGA&&SAGA._.busy())||GO.scenes()>0||GO.voting()||CINE.playing()||TUT.playing()||WALK.playing()||!!(LEAGUE&&LEAGUE.playing())||!!document.querySelector("dialog[open]"),
  standing:()=>TOUR.standing(),give:(p,n)=>TOUR.give(p,n),heart:n=>TOUR.heart(n),xp:(p,n)=>{if(UP)UP.give(p,n)},after:()=>{broadcast();renderHost();saveHost()}});
/* ---------- boot ---------- */
const qs=new URLSearchParams(location.search);
const pinIn=(qs.get("pin")||location.hash.replace("#","")||"").toUpperCase().replace(/[^A-Z]/g,"");
renderHome();
/* The first time the page opens on a screen it is a launch, and that starts on the home screen. A refresh goes back to the room, unless it was for the next episode. */
const nextUp=!!(window.GN_HOME&&GN_HOME.next());
let newLaunch=false;try{newLaunch=!sessionStorage.getItem("gn:launched");sessionStorage.setItem("gn:launched","1")}catch(e){}
const touchDevice=window.matchMedia&&matchMedia("(hover: none)").matches;
const savedHost=store.get("host",null);
let goingHome=false;try{goingHome=!!sessionStorage.getItem("gn:home");sessionStorage.removeItem("gn:home")}catch(e){}
const lastRoom=store.get("lastRoom",null);const lastMe=lastRoom?store.get("me:"+lastRoom,null):null;
if(pinIn.length===4){
  history.replaceState(null,"",location.pathname);
  const me=store.get("me:"+pinIn,null);
  if(me&&sb&&Date.now()-(me.at||0)<12*3600e3){mode="player";startPlayer(pinIn,me)}else openJoin(pinIn);
}else if(!nextUp&&!touchDevice&&savedHost&&sb&&(savedHost.tour&&!savedHost.tour.done||!newLaunch)&&Date.now()-savedHost.at<12*3600e3){mode="host";resumeRoom(savedHost);if(goingHome)goHome()}
else if(touchDevice&&lastMe&&sb&&Date.now()-(lastMe.at||0)<6*3600e3){mode="player";startPlayer(lastRoom,lastMe)}
else show("vHome");
if(document.documentElement.classList.contains("intro-on")){try{sessionStorage.setItem("gn:intro","1")}catch(e){}window.GN_SHIP?GN_SHIP.intro():document.documentElement.classList.remove("intro-on")}
booted=true;
if(TOUR&&nextUp&&sb&&!$("vHome").hidden)setTimeout(()=>TOUR.showPick("season"),400);
})();
