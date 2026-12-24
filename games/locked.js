/* Locked In (id "escape"): a team escape room against the clock.
   The TV shows the room, the timer and the current lock. Every phone gets DIFFERENT secret clues for each lock,
   so the family has to talk and put the pieces together. Anyone can try a code on their phone. Hints cost time. */
(function(){
"use strict";
const ID="escape";
/* type: digits | word | colors (R Y G B). clues are split across the phones. */
const ROOMS={
kitchen:{name:"Big Mama's Moon Kitchen",where:["Big Mama's Moon Kitchen","Sunday dinner, 2088"],emoji:"🍗",story:"Big Mama locked the cookout food in her kitchen and went to church in the next crater. The guests get here soon. Get the plates out before time runs out!",
 beats:[["The pantry is open","But Big Mama moved the gravy. She knew y'all were coming. Sahab is asleep in the empty bowl.","idle"],["Gravy secured","Somebody's phone is ringing. It's Big Mama. Church let out EARLY."],["The mac is out","Her car just turned onto the street. Nobody panic."],["The secret was love","That's her key in the front door. Back door, now!"]],
 last:"Everybody grab a plate and push!",win:"Every plate made it to the cookout. Big Mama saw the whole thing, and she's smiling.",lose:"Big Mama is standing in the doorway with her purse. Somebody start explaining.",puzzles:[
 {title:"The Pantry Padlock",type:"digits",len:3,scene:"A padlock with 3 numbers hangs on the pantry door. A sticky note says: “Count it up, baby.”",
  clues:["First number: how many legs does a chicken have?","Second number: how many sides does a stop sign have? Then take away 3.","Third number: days in a week, minus the weekend days."],answer:"255",hints:["Each phone has a different number. Say yours out loud.","Put them in order: first, second, third."]},
 {title:"The Spice Rack",type:"word",scene:"Five spice jars sit in a row, left to right: Garlic · Rosemary · Allspice · Vanilla · Yeast. The cabinet lock wants a word.",
  clues:["Big Mama always says: “Start with the first letter of everything.”","The jars are in order, left to right.","It's what Big Mama pours over everything at the cookout."],answer:"GRAVY",hints:["Look at the first letter of each jar.","G-R-A-V-…"]},
 {title:"The Oven Timer",type:"digits",len:4,scene:"The oven won't open until you type the time the mac and cheese is ready. Four digits, like 0415.",
  clues:["The mac and cheese went in at 3:20.","It bakes for 35 minutes.","Then it rests 10 more minutes before anybody can touch it.","Type the time with 4 digits and no colon."],answer:"0405",hints:["Add up 35 + 10 minutes.","3:20 plus 45 minutes is…"]},
 {title:"The Recipe Card",type:"word",scene:"Big Mama's secret ingredient is written in code on the recipe card: M P W F",
  clues:["Big Mama writes her secrets one letter ahead, so A is written as B.","To read it, go one letter BACK in the alphabet for each letter.","It's the ingredient she puts in every single dish."],answer:"LOVE",hints:["M becomes L.","L-O-…"]},
 {title:"The Back Door",type:"colors",len:4,scene:"The back door has 4 buttons: Red, Gold, Green and Blue. Press them in the right order to get out with the plates!",
  clues:["Green is pressed first.","Red is pressed right after Green.","Blue is NOT pressed last.","Gold comes somewhere after Blue."],answer:"GRBY",hints:["Green, then Red…","Only two spots are left. Blue can't be last."]}
]},
studio:{name:"Soulsville Station",where:["Soulsville Station","Orbiting Saturn, 2121"],emoji:"🎙️",story:"The master tape for the family album is locked in a recording studio orbiting Saturn. The label shows up in a few minutes. Get the tape out!",
 beats:[["You're in","The lights are still warm. Somebody was just here."],["That's the sound","The board lit up and played eight seconds of Granddaddy's voice. Sahab stepped on Play.","talk"],["The safe popped","The label just texted: “We're outside.”"],["It was on the desk","Footsteps on the stairs. The vault is right there!"]],
 last:"Everybody pull the vault door!",win:"Granddaddy's song belongs to the family again. Press play.",lose:"The label drove off with the tape. Y'all can still take it back.",puzzles:[
 {title:"Studio Door Keypad",type:"digits",len:4,scene:"The studio door has a 4-digit keypad. Somebody taped clues around the building.",
  clues:["1st digit: the number of strings on a regular guitar.","2nd digit: half of the 1st digit.","3rd digit: the 1st digit minus the 2nd digit, minus 3.","4th digit: how many letters are in MEMPHIS."],answer:"6307",hints:["A regular guitar has 6 strings.","6, 3, 0, …"]},
 {title:"The Mixing Board",type:"word",scene:"Four faders on the mixing board have letters on them. Levels: U = 3, L = 4, S = 1, O = 2.",
  clues:["Read the faders from the lowest level to the highest.","It's a kind of music Memphis is famous for.","It's four letters long."],answer:"SOUL",hints:["Level 1 is S.","S-O-…"]},
 {title:"The Record Shelf",type:"digits",len:3,scene:"A little safe under the record shelf needs a 3-digit code.",
  clues:["Records on the top shelf: 12. Middle shelf: 9. Bottom shelf: 4.","The code is: top minus middle, then middle minus bottom, then the bottom number.","Each part of the code is one digit."],answer:"354",hints:["12 − 9 = 3.","3, 5, …"]},
 {title:"The Lyric Sheet",type:"word",scene:"A riddle on the lyric sheet: “I have keys but open no doors. I have space but no room. You can enter, but you can't go inside.”",
  clues:["It's sitting on the desk in the studio.","You type on it.","It has a space bar."],answer:"KEYBOARD",hints:["It has keys and an Enter key.","KEY-…"]},
 {title:"The Tape Vault",type:"colors",len:4,scene:"The vault with the master tape has 4 colored lights: Red, Gold, Green and Blue.",
  clues:["Green is first.","Blue is either first or last.","Gold comes right before Red.","Every color is used once."],answer:"GYRB",hints:["Green is first, so where does Blue go?","Green … … Blue."]}
]},
nassau:{name:"Nassau Treasure",where:["Nassau Harbour","1718, one hour before high tide"],emoji:"🏝️",story:"A pirate buried treasure on a beach in Nassau, and the tide is coming in. Crack the locks and dig it up before the water does!",
 beats:[["X marks the spot","The water just touched the first palm tree."],["The gate swings open","The parrot is telling the whole island y'all are here. Sahab is having a word with the parrot.","point"],["The tide is turning","You hear drums. A parade is coming down the beach, and it's blocking the way."],["The band parts for you","The water is at your ankles. There's the chest!"]],
 last:"Everybody lift the chest!",win:"The chest is out, the tide is in, and the whole beach is dancing.",lose:"The tide took the chest back. It'll wash up again. It always does.",puzzles:[
 {title:"Map Coordinates",type:"digits",len:4,scene:"The treasure map has a 4-digit spot number. The clues are split up between your phones.",
  clues:["1st digit: 🐚🐚🐚🐚🐚🐚🐚 How many shells?","2nd digit: 🌴🌴🌴 How many palm trees?","3rd digit: how many letters are in BAHAMAS?","4th digit: 🦩🦩 How many flamingos, times 4?"],answer:"7378",hints:["Count the emojis carefully.","7, 3, 7, …"]},
 {title:"The Parrot Gate",type:"word",scene:"A parrot guards the gate. It only opens for the Bahamian word for gossip.",
  clues:["In the Bahamas, gossip is called “___ ___”.","It's the same little word said twice.","Type it as one word with no space."],answer:"SIPSIP",hints:["It starts with SIP.","SIP + SIP."]},
 {title:"The Tide Chart",type:"digits",len:4,scene:"The tide chart lock wants the time of high tide, in 4 digits.",
  clues:["Low tide was at 9:15 in the morning.","High tide comes 6 hours and 30 minutes later.","Use 24-hour time with 4 digits, like 1300 for 1 PM."],answer:"1545",hints:["9:15 + 6:30 = …","3:45 PM in 24-hour time."]},
 {title:"The Junkanoo Parade",type:"colors",len:4,scene:"Four Junkanoo costumes have to march in the right order: Red, Gold, Green and Blue.",
  clues:["Gold leads the parade.","Blue is right behind Gold.","Green is NOT next to Blue.","Red is in the parade too."],answer:"YBRG",hints:["Gold, then Blue…","Green can't be third."]},
 {title:"The Treasure Chest",type:"word",scene:"The captain's log says: “The chest opens for my favorite drink.”",
  clues:["It's Bahamian lemonade.","It's made with limes, not lemons.","It starts with SW."],answer:"SWITCHA",hints:["SWIT-…","SWITCH + A."]}
]}
};
Object.assign(ROOMS,window.GN_ROOMS||{});  /* locked-rooms.js */
const ROOM_ORDER=Object.keys(ROOMS);
/* rooms without a drawing of their own borrow a painted world (places.js) */
window.GN_PLANET_PLACES=Object.assign(window.GN_PLANET_PLACES||{},Object.fromEntries(ROOM_ORDER.filter(r=>ROOMS[r].place).map(r=>[r,ROOMS[r].place])));
const LEVELS=ROOM_ORDER.map(r=>({id:r,name:ROOMS[r].name,say:ROOMS[r].where[1]+". Five locks, one way out.",place:ROOMS[r].place||null,set:{room:r}})).concat([
  {id:"rush",name:"Eight Minutes",say:"Any room, but the clock is mean.",set:{room:"next",time:480}},
  {id:"cold",name:"No Free Hints",say:"Any room. Every hint costs two minutes.",set:{room:"next",hint:120}}]);
const COLORS={R:{name:"Red",hex:"#c8211a"},Y:{name:"Gold",hex:"#e0a800"},G:{name:"Green",hex:"#2f9a2b"},B:{name:"Blue",hex:"#2f6fd0"}};
let K=null;
const X=()=>K.H&&K.H.ext;
/* what people carry for puzzles (gear.js), one go each in every room. The TV looks at the answer, so a phone only ever gets the note */
const GEAR=()=>window.GN_GEAR&&GN_GEAR.ready()?GN_GEAR:null;
function useGear(pid){
  const x=X(),g=GEAR();if(!g||x.last||x.won!==null||(x.used=x.used||{})[pid]||!K.H.roster.some(r=>r.pid===pid&&!r.cpu))return;const k=g.tool(pid,"puz"),pz=ROOMS[x.room].puzzles[x.idx],ans=norm(pz.answer);let note="",tv="";
  if(k==="scan"){const t=x.tries[x.tries.length-1];if(!t)return;const a=norm(t.a),n=[...ans].filter((c,i)=>a[i]===c).length;note=t.a+": "+n+" of "+ans.length+" in the right spot.";tv="Scanned the last try. Ask what it says."}
  else if(k==="ar"){const i=(pid.length*7+x.idx*3+K.H.round)%ans.length;note="Spot "+(i+1)+" is "+(pz.type==="colors"?COLORS[ans[i]].name:ans[i])+".";tv="One piece of this lock, on one phone. Ask for it."}
  else if(k==="fix"){if(x.hints>=pz.hints.length)return;x.free=1;note="The next hint is free. Tell somebody to ask.";tv="Fixed the intercom. The next hint is free."}
  else if(k==="comms"){(x.told=x.told||{})[pid]=x.idx;note="Your clues are up on the TV.";tv="Everybody can see these clues now."}
  else return;
  x.used[pid]={i:x.idx,note};g.say(pid,"puz",tv);K.FX.play("accept");K.broadcast();K.renderHost();
}
const norm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");

function cfgRows(box,c,set,segRow){
  box.append(segRow("Room",[["next","Next one"]].concat(ROOM_ORDER.map(r=>[r,ROOMS[r].emoji+" "+ROOMS[r].name])),c.room,set("room")));
  box.append(segRow("Time",[[480,"8 min"],[720,"12 min"],[900,"15 min"],[1200,"20 min"]],c.time,set("time")));
  box.append(segRow("Each hint costs",[[0,"Free"],[30,"30 sec"],[60,"1 min"]],c.hint,set("hint")));
}

/* ---------- TV ---------- */
async function deal(ids){
  const c=K.cfg(ID);let room=c.room||"next";
  if(room==="next"){const last=K.H.lastEscape||-1;const i=(last+1)%ROOM_ORDER.length;K.H.lastEscape=i;room=ROOM_ORDER[i]}
  const R=ROOMS[room];const order=K.shuffle(ids);
  const cards={};order.forEach((pid,k)=>{cards[pid]={room,clues:R.puzzles.map((pz,pi)=>{
    const N=order.length,C=pz.clues.length;const mine=[];
    if(N>=C){const j=(k+pi)%N;mine.push(pz.clues[j%C])}
    else{for(let j=0;j<C;j++)if((j+pi)%N===k)mine.push(pz.clues[j])}
    return mine;})}});
  const said={},clues={};order.forEach(p=>{clues[p]=cards[p].clues;if(K.cpu.is(p))said[p]=cards[p].clues});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;
  K.H.ext={room,idx:0,endsAt:0,total:c.time||720,hintCost:c.hint==null?60:c.hint,hints:0,tries:[],solved:[],started:0,lastSec:null,won:null,flash:null,at:0,freeze:0,frozen:0,last:false,hold:{},full:0,said,clues,used:{},told:{},free:0,lives:GN_TOUR.left(ID)};
}
/* Time left. While the clock is frozen it holds still. */
const leftOf=x=>(x.endsAt-Math.max(Date.now(),x.frozen||0))/1000;
const FAST=90,FREEZE=30;
function start(){const x=X();if(!x||K.H.phase!=="intro")return;x.started=x.at=Date.now()+1900;x.endsAt=x.at+x.total*1000;x.frozen=x.at;K.ANN.say("go");K.setPhase("solve")}
/* A scene plays on the TV. The clock waits for it, so nobody loses time watching. */
function scene(kind,o){const x=X(),ms=o.ms;const from=Math.max(Date.now(),x.frozen||0);x.endsAt+=ms;x.frozen=from+ms;x.at=Date.now()+ms;K.playCine(kind,o)}
function freeze(pid){
  const x=X();if(!x||!x.freeze||K.H.phase!=="solve"||x.frozen>Date.now())return;
  x.freeze--;x.endsAt+=FREEZE*1000;x.frozen=Date.now()+FREEZE*1000;
  K.playCine("power",{eyebrow:"Power-up",title:"Time freeze!",sub:"The clock stops for "+FREEZE+" seconds.",who:pid?K.cineCast([pid]):[],mood:"power",cue:"power"});K.broadcast();K.renderHost();
}
function hint(){const x=X();if(!x||K.H.phase!=="solve")return;const pz=ROOMS[x.room].puzzles[x.idx];if(x.hints>=pz.hints.length)return;x.hints++;if(x.free)x.free=0;else x.endsAt-=x.hintCost*1000;K.FX.play("pop");K.broadcast();K.renderHost()}
function skip(){const x=X();x.endsAt-=120000;solve(null,true)}
function solve(pid,skipped){
  const x=X(),R=ROOMS[x.room];const quick=!skipped&&!x.hints&&Date.now()-x.at<FAST*1000;
  x.solved.push({idx:x.idx,by:pid,skipped:!!skipped,quick,at:Date.now()});x.tries=[];x.hints=0;x.flash={k:"open",at:Date.now()};
  const b=(R.beats||[])[x.idx],who=pid?K.cineCast([pid]):[];
  if(x.idx>=R.puzzles.length-1){
    x.last=true;x.hold={};x.full=0;
    scene("reward",{eyebrow:"The last lock is open",title:R.last,sub:"Everybody hold the button on your phone at the same time.",who,mood:"power",ms:3600,cue:"danger"});
    x.lastAt=x.at;K.broadcast();K.renderHost();return;
  }
  if(quick)x.freeze++;
  scene("reward",{eyebrow:(skipped?"Lock "+(x.idx+1)+" skipped":"Lock "+(x.idx+1)+" open")+(quick?" · You earned a time freeze":""),title:b?b[0]:"It's open!",sub:b?b[1]:"",who,mood:quick?"power":"win",ms:4200,cue:"reward",sahab:b&&b[2]});
  x.idx++;K.broadcast();K.renderHost();
}
/* The last move: everybody holds at once. If a phone is asleep, most of the room is enough after a while. */
function holdNeed(){const x=X(),n=Math.max(1,K.phones().filter(p=>K.H.roster.some(r=>r.pid===p.pid)).length);const w=(Date.now()-(x.lastAt||0))/1000;return w>25?1:w>12?Math.ceil(n/2):n}
const holding=()=>{const x=X();return K.H.roster.filter(r=>x.hold[r.pid]).map(r=>r.pid)};
function escape(won){
  const x=X();if(x.won!==null)return;x.won=won;const rp={};const left=Math.max(0,leftOf(x));
  if(won){K.H.roster.forEach(r=>rp[r.pid]=3+(left>=x.total/2?1:0));x.left=left}
  K.addScores(rp);K.H.reveal={rp,won};K.setPhase("result");
}
/* The clock ran out: that costs a chance, and buys a quarter of the time again. */
function timeUp(){
  const x=X();x.lives--;if(x.lives<1)return escape(false);
  const more=Math.max(75,Math.round(x.total*.25));x.endsAt=Date.now()+more*1000;x.frozen=0;x.lastSec=null;
  scene("act",{eyebrow:x.lives===1?"Last chance":x.lives+" chances left",title:"The room gave us "+K.fmt(more)+" more",sub:"That one cost a chance. Talk to each other.",mood:"shock",cue:"danger",ms:3200});K.broadcast();K.renderHost();
}
function onAct(p){
  const x=X();if(!x)return;
  if(p.type==="start"&&K.H.phase==="intro")return start();
  if(K.H.phase!=="solve")return;
  if(x.last){
    if(p.type==="hold"){if(p.on)x.hold[p.pid]=1;else delete x.hold[p.pid];K.FX.play(p.on?"tap":"pop");K.broadcast();drawHold()}
    return;
  }
  if(p.type==="hint")return hint();
  if(p.type==="gear")return useGear(p.pid);
  if(p.type==="freeze")return freeze(p.pid);
  if(p.type==="try"){
    const pz=ROOMS[x.room].puzzles[x.idx];const a=norm(p.answer);if(!a||p.idx!==x.idx)return;
    if(a===norm(pz.answer))return solve(p.pid,false);
    x.tries.push({a:String(p.answer).slice(0,20).toUpperCase(),by:p.pid,at:Date.now()});x.tries=x.tries.slice(-6);x.flash={k:"wrong",at:Date.now()};
    K.FX.play("reject");K.broadcast();K.renderHost();
  }
}
/* A computer player reads its clues out on the TV and leaves the thinking to the family. If a lock stays shut, it finds a hint. */
function cpu(pid){
  const x=X();if(!x||K.H.phase!=="solve"||x.won!==null)return null;
  if(x.last)return !x.hold[pid]&&Date.now()>x.at&&K.cpu.soon(pid,"hold",.6,2)?{type:"hold",on:true}:null;
  if(!K.cpu.humans(K.H.roster.map(r=>r.pid)).length&&K.cpu.soon(pid,"solo"+x.idx,8,20))return {type:"try",idx:x.idx,answer:ROOMS[x.room].puzzles[x.idx].answer};
  return null;
}
/* what the computer players found, for the TV */
function saidPanel(x){
  const told=Object.keys(x.told||{}).filter(p=>x.told[p]===x.idx),rows=Object.entries(Object.assign({},x.said,Object.fromEntries(told.map(p=>[p,(x.clues||{})[p]||[]])))).map(([p,c])=>[p,(c[x.idx]||[])]).filter(r=>r[1].length);if(!rows.length||x.last)return null;
  return K.el("div",{class:"panel cpu-log"},K.el("h3",{text:told.length?"Clues for everybody":"What the computer players found"}),K.el("ul",null,...rows.map(([p,c])=>K.el("li",null,K.el("b",{text:K.nameOf(p)+": "}),K.el("span",{text:c.map(q=>typeof q==="string"?q:q.text||"").join(" ")})))));
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="solve"){document.body.classList.remove("last-min");return}const x=h.ext;if(!x||!x.endsAt)return;
  const left=leftOf(x),cold=x.frozen>Date.now();const el=document.getElementById("escTimer");
  if(el){el.textContent=K.fmt(Math.max(0,left));el.classList.toggle("hurry",left>0&&left<=30);el.classList.toggle("cold",cold)}
  document.body.classList.toggle("last-min",left<=60);
  if(K.mode!=="host")return;
  if(x.last&&Date.now()>x.at){
    if(holding().length>=holdNeed()){if(!x.full){x.full=Date.now();drawHold()}if(Date.now()-x.full>1800)return escape(true)}
    else if(x.full){x.full=0;drawHold()}
  }
  const sec=Math.ceil(left);
  if(sec!==x.lastSec){x.lastSec=sec;if(sec===60||sec===Math.floor(x.total/2)-1)K.Music.sync();if(K.mode==="host"){if(sec===60)K.ANN.line("hurry");else if(sec>0&&sec<=3)K.ANN.count(sec);else if(sec>0&&sec<=10)K.FX.play("tick")}}
  if(left<=0){if(K.mode==="host"){K.FX.play("buzzer");K.ANN.line("timeout")}timeUp()}
}
function pub(){
  const x=X();if(!x)return null;const R=ROOMS[x.room];const pz=R.puzzles[x.idx];
  return {room:x.room,idx:x.idx,n:R.puzzles.length,endsAt:x.endsAt,total:x.total,hints:pz.hints.slice(0,x.hints),hintsLeft:pz.hints.length-x.hints,hintCost:x.free?0:x.hintCost,used:x.used||{},freeze:x.freeze,frozen:x.frozen,last:x.last,hold:x.last?holding():[],now:Date.now(),
    tries:x.tries,solved:x.solved.length,flash:x.flash,won:x.won,left:x.left||0};
}

/* who is holding the last door */
function drawHold(){
  const box=document.getElementById("escHold");if(!box)return;const x=X();
  box.className="esc-hold"+(x.full?" full":"");
  box.replaceChildren(...K.H.roster.map(r=>{const on=!!x.hold[r.pid];return K.el("div",{class:"hp"+(on?" on":"")},K.pic(r.pid,on?"power":"idle","lg"),K.el("b",{text:r.name}))}));
}

/* ---------- shared drawing ---------- */
function progress(x){
  const el=K.el;const box=el("div",{class:"esc-locks"});
  for(let i=0;i<x.n;i++)box.append(el("span",{class:"lk"+(i<x.idx||x.won||x.last?" open":i===x.idx?" now":""),text:i<x.idx||x.won||x.last?"🔓":"🔒"}));
  return box;
}
function lockFace(pz){
  const el=K.el;
  if(pz.type==="digits"){const b=el("div",{class:"esc-dial"});for(let i=0;i<pz.len;i++)b.append(el("span",{text:"?"}));return b}
  if(pz.type==="colors"){const b=el("div",{class:"esc-dial colors"});Object.keys(COLORS).forEach(k=>b.append(el("span",{style:"--cc:"+COLORS[k].hex})));return b}
  return el("div",{class:"esc-dial word"},el("span",{text:"_ ".repeat(Math.max(3,pz.answer.length)).trim()}));
}
const typeLabel=t=>t==="digits"?"Number lock":t==="colors"?"Color lock":"Word lock";

function renderHost(main,side){
  const h=K.H,x=X(),el=K.el,n=K.nameOf;if(!x)return;const R=ROOMS[x.room];const p=pub();
  if(h.phase==="intro"){
    main.append(el("p",{class:"eyebrow",text:"Locked In · "+R.puzzles.length+" locks · "+K.fmt(x.total)}),el("p",{class:"big-msg",text:R.name}),
      el("p",{class:"esc-story",text:R.story}),
      el("p",{class:"sub",text:"Everybody's phone has DIFFERENT secret clues. Read yours out loud, put the pieces together, and type the code on any phone. Crack a lock in under "+FAST+" seconds with no hint and you earn a time freeze."}),
      el("button",{class:"btn-big",text:"Start the clock",onclick:start}));
    side.append(K.joinCard());return;
  }
  if(h.phase==="solve"){
    const clock=el("div",{class:"panel esc-time"},el("h3",{text:x.frozen>x.at?"Clock frozen":"Time left"}),el("div",{class:"timer",id:"escTimer",text:K.fmt(Math.max(0,leftOf(x)))}));
    if(x.last){
      main.append(el("p",{class:"eyebrow",text:R.name+" · the way out"}),el("p",{class:"big-msg",text:R.last}),el("p",{class:"sub",text:"Hold the button on your phone. Everybody, at the same time, until it opens."}),el("div",{id:"escHold"}),
        el("button",{class:"btn-chalk btn-small",text:"A phone isn't working? Open it",onclick:()=>escape(true)}));
      drawHold();side.append(clock);return;
    }
    const pz=R.puzzles[x.idx];const fl=x.flash&&Date.now()-x.flash.at<1600?x.flash.k:null;
    main.append(el("div",{class:"esc-head"},el("p",{class:"eyebrow",text:R.name+" · lock "+(x.idx+1)+" of "+R.puzzles.length}),progress(p)),
      el("div",{class:"esc-card"+(fl==="wrong"?" shake-it":fl==="open"?" card-in":"")},el("small",{text:typeLabel(pz.type)}),el("b",{text:pz.title}),el("p",{text:pz.scene}),lockFace(pz)));
    {const q=saidPanel(x);if(q)main.append(q)}
    if(p.hints.length)main.append(el("div",{class:"panel esc-hints"},el("h3",{text:"Hints"}),...p.hints.map(t=>el("p",{text:"💡 "+t}))));
    main.append(el("div",{class:"row"},
      el("button",{class:"btn-felt",text:p.hintsLeft?"Get a hint"+(x.hintCost&&!x.free?" (−"+K.fmt(x.hintCost)+")":""):"No more hints",disabled:p.hintsLeft?null:"",onclick:hint}),
      x.freeze?el("button",{class:"btn-felt",text:"Freeze the clock"+(x.freeze>1?" ("+x.freeze+")":""),onclick:()=>freeze()}):null,
      el("button",{class:"btn-chalk btn-small",text:"Skip this lock (−2:00)",onclick:skip})));
    side.append(clock);
    const ul=el("ul",{class:"turn-log"});x.tries.slice().reverse().forEach(t=>ul.append(el("li",{class:"k-buzz"},el("span",{text:t.a}),el("b",{text:"✗ "+n(t.by)}))));
    if(x.tries.length)side.append(el("div",{class:"panel"},el("h3",{text:"Wrong tries"}),ul));
    return;
  }
  if(h.phase==="result"){
    main.append(el("p",{class:"verdict "+(x.won?"win":"lose"),text:x.won?"You're out! Escaped with "+K.fmt(x.left)+" left!":"Time's up! You're still locked in."}),
      el("p",{class:"reveal-line",text:(x.won?R.win:R.lose)+" "+x.solved.filter(s=>!s.skipped).length+" of "+R.puzzles.length+" locks cracked."}),progress(p));
    const ul=el("ul",{class:"turn-log"});x.solved.forEach(s=>{const pz=R.puzzles[s.idx];ul.append(el("li",{class:s.skipped?"k-skip":"k-got"},el("span",{text:pz.title+": "+pz.answer}),el("b",{text:s.skipped?"skipped":n(s.by)+(s.quick?" · fast":"")})))});
    main.append(window.GN_LEAGUE&&GN_LEAGUE.lesson("escape",x.room)||"");
    if(x.solved.length)main.append(el("div",{class:"panel"},el("h3",{text:"The locks"}),ul));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Escape: +3 each. Escape with half the time left: +1 more."}));main.append(sb);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
const seen={};function seenAt(x){if(seen.k!==x.now){seen.k=x.now;seen.at=Date.now()}return seen.at}
const holdNote=s=>s.ext.hold.length+" of "+s.roster.length+" holding";
/* Keep the button under the finger while other people press theirs. */
function update(s,prev){if(!(s.ext&&prev.ext&&s.ext.last&&prev.ext.last))return false;const e=document.getElementById("holdNote");if(!e)return false;e.textContent=holdNote(s);return true}
let entry="",entryKey=null,typing=false;
function renderPlayer(v,s){
  const x=s.ext,el=K.el;if(!x)return;const rn=pid=>K.rosterName(s,pid);
  const card=K.card();
  if(!card){if(K.cardErr())v.append(el("div",{class:"panel"},el("p",{class:"status err",text:K.cardErr()}),el("button",{class:"btn-felt",text:"Try again",onclick:K.retryCard})));else v.append(el("p",{class:"status on-felt",text:"Getting your clues…"}));return}
  const R=ROOMS[card.room];
  if(s.phase==="intro"){
    v.append(el("p",{class:"big-msg",text:R.name}),el("p",{class:"sub",text:R.story}),
      el("p",{class:"status on-felt",text:"Your phone will get secret clues nobody else has. Read them out loud to your team!"}),
      el("button",{class:"btn-big",text:"We're ready. Start the clock",onclick:()=>{K.act("start",{});K.FX.play("whoosh")}}));return;
  }
  if(s.phase==="result"){v.append(el("p",{class:"verdict "+(x.won?"win":"lose"),text:x.won?"You escaped!":"Time's up!"}),el("p",{class:"reveal-line",text:x.won?R.win:R.lose}),K.myScore(s));return}
  const skew=x.now?x.now-seenAt(x):0;
  if(x.last){
    const btn=el("button",{class:"hold-btn",type:"button","aria-pressed":"false"},el("b",{text:"HOLD"}),el("span",{text:R.last}));
    const set=on=>{if(btn.classList.contains("on")===on)return;btn.classList.toggle("on",on);btn.setAttribute("aria-pressed",String(on));K.act("hold",{on});K.FX.vibrate(on?40:10)};
    btn.onpointerdown=e=>{e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch(_){}set(true)};btn.onpointerup=btn.onpointercancel=()=>set(false);
    btn.onkeydown=e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();set(true)}};btn.onkeyup=e=>{if(e.key===" "||e.key==="Enter")set(false)};btn.oncontextmenu=e=>e.preventDefault();
    v.append(el("p",{class:"big-msg",text:"The way out!"}),btn,el("p",{class:"status on-felt",id:"holdNote",text:holdNote(s)}));return;
  }
  const pz=R.puzzles[x.idx];const key=s.round+":"+x.idx;if(entryKey!==key){entryKey=key;entry=""}
  const t=el("div",{class:"timer"});const upd=()=>{const left=(x.endsAt-Math.max(Date.now()+skew,x.frozen||0))/1000;t.classList.toggle("cold",x.frozen>Date.now()+skew);t.textContent=left>0?K.fmt(left):"0:00";t.classList.toggle("hurry",left>0&&left<=30)};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},500);
  v.append(el("div",{class:"panel taboo-top"},t,progress(x)),
    el("div",{class:"esc-card sm"},el("small",{text:"Lock "+(x.idx+1)+" · "+typeLabel(pz.type)}),el("b",{text:pz.title}),el("p",{text:pz.scene})));
  const mine=card.clues[x.idx]||[];
  v.append(el("div",{class:"esc-clue"},el("small",{text:"Only you can see this clue"}),...mine.map(c=>el("p",{text:c}))));
  if(x.hints.length)v.append(el("div",{class:"panel esc-hints"},...x.hints.map(h=>el("p",{text:"💡 "+h}))));
  const send=()=>{if(!entry)return;K.act("try",{answer:entry,idx:x.idx});K.FX.vibrate(15);entry="";K.renderPlayer()};
  const disp=el("div",{class:"esc-entry"+(pz.type==="colors"?" colors":"")});
  if(pz.type==="colors"){[...entry].forEach(ch=>disp.append(el("span",{style:"--cc:"+COLORS[ch].hex})));for(let i=entry.length;i<pz.len;i++)disp.append(el("span",{class:"empty"}))}
  else disp.textContent=entry||(pz.type==="digits"?"·".repeat(pz.len):"Type the word");
  if(pz.type!=="word")v.append(disp);
  const add=ch=>{if(pz.len&&entry.length>=pz.len)return;entry+=ch;K.FX.play("tap");if(pz.len&&entry.length===pz.len&&pz.type!=="word"){send();return}K.renderPlayer()};
  if(pz.type==="digits"){
    const pad=el("div",{class:"keypad"});["1","2","3","4","5","6","7","8","9","⌫","0","✓"].forEach(k=>pad.append(el("button",{type:"button",text:k,onclick:()=>{if(k==="⌫"){entry=entry.slice(0,-1);K.renderPlayer()}else if(k==="✓")send();else add(k)}})));
    v.append(pad);
  }else if(pz.type==="colors"){
    const pad=el("div",{class:"keypad colors"});Object.keys(COLORS).forEach(k=>pad.append(el("button",{type:"button",style:"--cc:"+COLORS[k].hex,text:COLORS[k].name,onclick:()=>add(k)})));
    pad.append(el("button",{type:"button",class:"wide",text:"⌫ Undo",onclick:()=>{entry=entry.slice(0,-1);K.renderPlayer()}}));v.append(pad);
  }else{
    const inp=el("input",{type:"text",maxlength:"20",autocomplete:"off",autocapitalize:"characters",placeholder:"Type the word","aria-label":"Answer",value:entry});
    inp.oninput=()=>{entry=inp.value};inp.onfocus=()=>{typing=true};inp.onblur=()=>{setTimeout(()=>{if(document.activeElement!==inp)typing=false},50)};
    if(typing)setTimeout(()=>{inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length)},0);
    v.append(el("form",{class:"try-form",onsubmit:e=>{e.preventDefault();entry=inp.value;send()}},inp,el("button",{type:"submit",text:"Try it"})));
  }
  if(x.tries.length){const last=x.tries[x.tries.length-1];v.append(el("p",{class:"status on-felt err",text:"✗ "+last.a+" didn't work ("+rn(last.by)+")"}))}
  {const g=(s.gearNow||{})[K.P.pid],u=(x.used||{})[K.P.pid];
    if(u){if(u.i===x.idx)v.append(el("div",{class:"panel gr-note"},g?el("img",{src:g[1],alt:"",width:"224",height:"224"}):null,el("p",{text:u.note})))}
    else if(g&&g[2]){const no=g[2]==="scan"&&!x.tries.length?"Needs a wrong try first":g[2]==="fix"&&!x.hintsLeft?"No hints left on this lock":"",b=el("button",{class:"gr-use",type:"button",onclick:()=>{b.disabled=true;K.act("gear",{});K.FX.play("power");K.FX.vibrate([20,30,40])}},el("img",{src:g[1],alt:"",width:"224",height:"224"}),el("span",null,el("b",{text:"Use "+g[0]}),el("small",{text:no||g[3]})));b.disabled=!!no;v.append(b)}}
  if(x.freeze)v.append(el("button",{class:"btn-felt",text:"Freeze the clock for "+FREEZE+" seconds"+(x.freeze>1?" ("+x.freeze+")":""),onclick:()=>K.act("freeze",{})}));
  if(x.hintsLeft)v.append(el("button",{class:"btn-chalk btn-small",text:"Ask for a hint"+(x.hintCost?" (−"+K.fmt(x.hintCost)+")":""),onclick:()=>K.act("hint",{})}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Locked In",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone's phone gets different secret clues."},
    rules:["Locked In: brain rot for focused. You'll need to be.","The whole family is on one team, racing the clock to crack 5 locks.","Every phone gets DIFFERENT secret clues for each lock. Read yours out loud and put the pieces together.","Type the code on any phone. Wrong tries are free; hints and skips cost time.","Crack a lock in under 90 seconds with no hint to earn a time freeze.","What you carry for puzzles works once in every room. Pick it in Your gear, in the lobby.","The last door takes everybody: hold your button at the same time.","Escape: +3 each. Escape with half the time left: +1 more."]},
  levels:LEVELS,tour:{set:{},own:true},won(){const x=X();return !!(x&&x.won)},defaults:{room:"next",time:720,hint:60},
  startPhase:"intro",cardPhases:["intro","solve","result"],
  init(core){K=core;setInterval(tick,250)},
  cpu,
  auto(ph){return ph==="intro"?{secs:25,label:"The clock starts",next:"Start the clock",go:start}:null},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,update,
  cine(phase){
    const x=X();if(!x)return null;const R=ROOMS[x.room],all=K.cineCast(K.H.roster.map(r=>r.pid));
    if(phase==="intro")return ["intro",{eyebrow:"Locked In · "+R.puzzles.length+" locks · "+K.fmt(x.total),title:R.name,sub:R.story,who:all,ms:6800,where:R.where}];
    if(phase==="solve")return ["act",{title:"The clock is running",cue:"danger"}];
    if(phase==="result")return x.won?["win",{eyebrow:R.name,title:"You're out!",sub:R.win,who:all,sahab:"win"}]:["lose",{eyebrow:R.name,title:"Locked in",sub:R.lose,who:all}];
    return null;
  },
  score(ph){const x=X();if(ph==="intro")return "quiet";if(ph==="result")return "after";if(!x)return "main";const l=leftOf(x);return x.last||l<60?"peak":l<x.total/2?"tension":"main"},
  scene(phase){
    const x=K&&K.H?pub():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x)return null;const R=ROOMS[x.room];
    if(phase==="intro")return [R.emoji+" "+R.name,"Locked In"];
    if(phase==="solve")return ["Clock's running!","Locked In"];
    if(phase==="result")return [x.won?"You're out!":"Time's up!","Locked In"];
    return null;
  },
  music(ph){return ph==="solve"?["tense",0.14]:ph==="result"?["party",0.33]:["deal",0.25]}
};
})();
