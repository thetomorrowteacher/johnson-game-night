/* Equipment and rewards. The plan is Brain 14, the pictures are Dot's (gear/, made by tools/gear-art.py).
   Everybody carries one thing for each kind of game. A shared tool and somebody's signature piece do exactly the same job, so nobody has to be
   a certain hero, nobody buys anything, and somebody new is as strong as somebody who has played for a year. What people earn is
   the look of a thing, keepsakes for the Legacy Vault, and research tokens, which open other people's pieces and upgraded shells.
     GN_GEAR.at(who, slot)     {id, tool, name, img}: what that person carries. who: a pid or {av,name}
     GN_GEAR.tool(who, slot)   just the tool: "shield", "scan", "handling"... or "" for nothing
     GN_GEAR.say(pid, slot, text)   a line on the TV with the thing in it, when somebody uses it
     GN_GEAR.vault()           the Legacy Vault on this screen
   Slots: act (Run It Back), puz (Locked In), drv (Space Racer, Ride Out), bal (Buckets). What a tool does lives in the game itself.
   Saved in the drawer "gear" (save.js): {c:{person:{load,own,up,tok,b}}, a:{keepsake:{who,why}}}. */
window.GN_GEAR=(function(){
"use strict";
let A=null;
const SLOTS=[{id:"act",name:"Action",where:"Run It Back"},{id:"puz",name:"Puzzles",where:"Locked In"},{id:"drv",name:"Driving",where:"Space Racer and Ride Out"},{id:"bal",name:"Hoops",where:"Buckets"}];
const FOR={runback:"act",escape:"puz",racer:"drv",ride:"drv",buckets:"bal"};
const TOOLS={
  shield:{slot:"act",name:"Shield",img:"t-shield",say:"A bubble around you and whoever is close. Comes back at every gate."},
  step:{slot:"act",name:"Stepping Platform",img:"t-stepping-platform",say:"A step right where you need one. Comes back at every gate."},
  ball:{slot:"act",name:"Bounce Ball",img:"t-bounce-ball",say:"Bounces ahead, breaks bots and pops bubbles. Comes back at every gate."},
  dash:{slot:"act",name:"Mobility Charge",img:"t-mobility-charge",say:"A quick burst forward, even in the air. Comes back at every gate."},
  recover:{slot:"act",name:"Recovery Charge",img:"t-recovery-charge",say:"Pops every bubble close by, even your own. Comes back at every gate."},
  scan:{slot:"puz",name:"Scanner",img:"t-contextual-scanner",say:"Reads the last wrong try and says how much of it was right. Once a room."},
  ar:{slot:"puz",name:"AR Clue",img:"t-ar-clue-module",say:"Shows you one piece of the answer, and only you. Once a room."},
  fix:{slot:"puz",name:"Repair Tool",img:"t-repair-tool",say:"Fixes the intercom, so the next hint costs no time. Once a room."},
  comms:{slot:"puz",name:"Comms",img:"t-communication-module",say:"Puts your clues for this lock up on the TV. Once a room."},
  boost:{slot:"drv",name:"Boost Kit",img:"t-boost-sidegrade",say:"Space Racer: boost hits harder and drains faster. Ride Out: quicker zaps, but you have to aim closer."},
  handling:{slot:"drv",name:"Handling Kit",img:"t-handling-sidegrade",say:"Space Racer: turns easier, a little less top speed. Ride Out: easier aim, slower zaps."},
  dock:{slot:"bal",name:"Smart Ball Dock",img:"t-smart-ball-feedback-dock",say:"After a shot, your phone says how far off it was. It never shoots for you."}
};
const PIECES=[
  {id:"ennis-gauntlet-mainframe",who:"ennis",tool:"step",name:"Mainframe Gauntlet"},{id:"ennis-power-ring",who:"ennis",tool:"shield",name:"Power Ring"},{id:"ennis-backpack",who:"ennis",tool:"fix",name:"Backpack"},{id:"ennis-stud",who:"ennis",tool:"comms",name:"Tech Stud"},{id:"ennis-bracelet",who:"ennis",tool:"boost",name:"Bracelet"},
  {id:"coral-watch",who:"coral",tool:"recover",name:"Watch"},{id:"coral-power-ring",who:"coral",tool:"shield",name:"Power Ring"},{id:"coral-phone",who:"coral",tool:"comms",name:"Phone"},{id:"coral-piercings",who:"coral",tool:"scan",name:"Tech Piercings"},
  {id:"esse-power-ring",who:"essence",tool:"dash",name:"Power Ring"},{id:"esse-ar-vr-glasses",who:"essence",tool:"ar",name:"AR Glasses"},{id:"esse-headphones",who:"essence",tool:"scan",name:"Headphones"},{id:"esse-pilot-gloves",who:"essence",tool:"handling",name:"Pilot Gloves"},{id:"esse-watch",who:"essence",tool:"boost",name:"Watch"},
  {id:"eden-power-ring",who:"eden",tool:"ball",name:"Power Ring"},{id:"eden-watch",who:"eden",tool:"dash",name:"Watch"},{id:"eden-smart-basketball",who:"eden",tool:"dock",name:"Smart Basketball"}
];
const OWNER={ennis:"Ennis",coral:"Coral",essence:"Esse",eden:"Eden"};
/* offered on its own, so nobody has to choose anything before they can play */
const START={ennis:{act:"ennis-gauntlet-mainframe",puz:"ennis-backpack",drv:"ennis-bracelet",bal:"dock"},coral:{act:"coral-watch",puz:"coral-phone",drv:"",bal:"dock"},essence:{act:"esse-power-ring",puz:"esse-ar-vr-glasses",drv:"esse-pilot-gloves",bal:"dock"},eden:{act:"eden-power-ring",puz:"scan",drv:"",bal:"eden-smart-basketball"}},GUEST={act:"shield",puz:"scan",drv:"",bal:"dock"};
const BADGES={
  "teamwork-badge":{name:"Teamwork Badge",how:"Win a game where the whole crew is on one side."},
  "skill-badge":{name:"Skill Badge",how:"Come first in a game, or win a mini game or a dare."},
  "discovery-badge":{name:"Discovery Badge",how:"Finish a level nobody in the family has finished before."},
  "episode-completion-medallion":{name:"Episode Medallion",how:"Make it to the end of an episode or a trip."},
  "story-choice-badge":{name:"Story Badge",how:"Decide what happens in an episode of the season."},
  "research-unlock-token":{name:"Research Token",how:"Go up a rank, finish a trip, or bring home a family find."}
};
const FINDS={
  "spacetime-crystal":{name:"Spacetime Crystal",how:"Finish a stage of Run It Back."},
  "ancient-celestial-timepiece":{name:"Celestial Timepiece",how:"Get out of a room in Locked In."},
  "crystalline-seed":{name:"Crystalline Seed",how:"Win a story in Dungeons & Johnsons."},
  "star-chart-tablet":{name:"Star Chart",how:"Finish a race in Space Racer, or bring the couch home in Ride Out."},
  "sustainable-habitat-terrarium":{name:"Living Terrarium",how:"Beat levels in five different games."},
  "banneker-keepsake":{name:"The Banneker, in Small",how:"Finish a trip or an episode together."},
  "birthday-candle":{name:"The Candle That Stayed Lit",how:"Be there for a birthday party on the Banneker."}
};
const CAT=[{id:"sahab-collar",name:"Cyber Collar",say:"Hears trouble before anybody else does."},{id:"sahab-cyber-tail",name:"Cyber Tail",say:"Good for tracking. Better for knocking things over."}];

/* ---------- who has what ---------- */
const S=()=>window.GN_SAVE,AV=()=>window.GN_AV,src=n=>"gear/"+n+".webp",piece=id=>PIECES.find(p=>p.id===id),many=(n,w)=>n+" "+w+(n===1?"":"s");
const all=()=>{const d=S().get("gear",{});d.c=d.c||{};d.a=d.a||{};return d};
/* somebody new starts with one token, so there is something to open on the first night */
const blank=()=>({load:{},own:{},up:{},tok:1,b:{}}),keyOf=p=>A.whoKey(p.av,p.name),heroOf=p=>AV().norm(p.av,p.name);
const rec=(d,p)=>{const x=d.c[keyOf(p)]=Object.assign(blank(),d.c[keyOf(p)]);x.name=p.name;x.av=p.av;return x};
const mine=(hero,own,id)=>{const p=piece(id);return !!TOOLS[id]||!!p&&(p.who===hero||!!(own||{})[id])};
/* what is in a slot: their pick while they still may carry it, otherwise what they start with */
function pick(hero,r,slot){const id=r.load&&r.load[slot];if(id==="")return slot==="drv"?"":(START[hero]||GUEST)[slot];if(id&&mine(hero,r.own,id)&&toolOf(id)&&TOOLS[toolOf(id)].slot===slot)return id;return (START[hero]||GUEST)[slot]}
const toolOf=id=>TOOLS[id]?id:(piece(id)||{}).tool||"";
const nameOf=id=>TOOLS[id]?TOOLS[id].name:piece(id)?OWNER[piece(id).who]+"'s "+piece(id).name:"Factory settings";
const imgOf=(id,up)=>TOOLS[id]?src(TOOLS[id].img):piece(id)?src(id+((up||{})[id]?"-up":"")):"";
function at(w,slot){const p=typeof w==="string"?A.avOf(w):w,c=typeof w==="string"&&A.H&&(A.H.roster||[]).find(q=>q.pid===w),r=c&&c.cpu?blank():all().c[keyOf(p)]||blank(),id=pick(heroOf(p),r,slot);return {id,tool:toolOf(id),name:nameOf(id),img:imgOf(id,r.up)}}
const tool=(w,slot)=>A?at(w,slot).tool:"";

/* ---------- earning. Every reward says what it is, who got it and why ---------- */
let fresh={},line=[];
const got=(d,p,b,why)=>{const x=rec(d,p),first=!x.b[b];x.b[b]=(x.b[b]||0)+1;if(b==="research-unlock-token")x.tok++;(fresh[keyOf(p)]=fresh[keyOf(p)]||[]).push({b,why});return first};
function find(d,id,why,people){if(d.a[id])return;d.a[id]={why,who:people.map(p=>p.name).slice(0,8)};line.push({img:"r-"+id,t:"Found: "+FINDS[id].name,s:why+" It's in the Legacy Vault, and everybody gets a research token."});people.forEach(p=>got(d,p,"research-unlock-token","The family found "+(/^The /.test(FINDS[id].name)?"":"the ")+FINDS[id].name+"."))}
/* one line on the TV for each kind of reward, however many people got it; the usual ones only show on the phones */
function tellAll(b,names,why){if(names.length)line.push({img:"r-"+b,t:(names.length>3?"Everybody":names.join(names.length===2?" and ":", "))+" got "+(/^[AEIOU]/.test(BADGES[b].name)?"an ":"a ")+BADGES[b].name,s:b==="research-unlock-token"?"Open something new under Your gear on your phone.":why})}
/* after every round. won: did the crew win, null when people played against each other. top: who scored the most. up: who went up a rank */
function round(o){
  const H=A.H,people=H.roster.filter(p=>!p.cpu);if(!people.length)return;const d=all(),g=H.game,lv=H.level,game=(A.PLUG[g]&&A.PLUG[g].config||{}).name||(A.GAMES&&A.GAMES[g]||{}).name||"the game";fresh={};
  const one=(b,list,why)=>tellAll(b,list.filter(p=>got(d,p,b,why)).map(p=>p.name),why);
  if(o.won===true)one("teamwork-badge",people,"The crew beat "+(lv?lv.name:game)+".");
  else if(o.won===null&&people.length>1)one("skill-badge",people.filter(p=>o.top.includes(p.pid)),"First place in "+game+".");
  if(o.won!==false&&lv&&(S().beat(g,lv.id)||{}).w===1)one("discovery-badge",people,"First time anybody finished "+lv.name+".");
  const ranked=people.filter(p=>o.up.includes(p.pid));ranked.forEach(p=>got(d,p,"research-unlock-token","You went up a rank."));tellAll("research-unlock-token",ranked.map(p=>p.name));
  if(o.won===true&&g==="runback")find(d,"spacetime-crystal","The crew finished "+(lv?lv.name:"a stage of Run It Back")+".",people);
  if(o.won===true&&g==="escape")find(d,"ancient-celestial-timepiece","The crew got out of "+(lv?lv.name:"a locked room")+".",people);
  if(o.won===true&&g==="dnd")find(d,"crystalline-seed","The crew won "+(lv?lv.name:"a story")+".",people);
  if(g==="racer"||g==="ride"&&o.won!==false)find(d,"star-chart-tablet",g==="racer"?"The family finished a race.":"The couch made it home.",people);
  const lvs=S().get("lv",{});if(Object.values(lvs).filter(x=>Object.values(x).some(l=>l.w)).length>=5)find(d,"sustainable-habitat-terrarium","Levels beaten in five different games.",people);
  S().set("gear",d);show();
}
/* the end of a trip or an episode */
function trip(season){
  const people=A.people();if(!people.length)return;const d=all();fresh={};
  people.forEach(p=>{got(d,p,"episode-completion-medallion",season?"You finished the episode.":"You finished the trip.");if(season)got(d,p,"story-choice-badge","You helped decide how it went.");got(d,p,"research-unlock-token",season?"For finishing the episode.":"For finishing the trip.")});
  tellAll("episode-completion-medallion",people.map(p=>p.name),"And a research token each. Open something new on your phone.");
  find(d,"banneker-keepsake",season?"The first episode the family finished.":"The first trip the family finished.",people);S().set("gear",d);show();
}
/* something the family brings home from outside a game, like a birthday party (party.js) */
function bring(id,why){const people=A?A.people():[];if(!people.length||!FINDS[id])return;const d=all();fresh={};find(d,id,why,people);S().set("gear",d);show()}
/* a mini game or a dare went well (upgrades.js) */
function side(pid){const p=A.people().find(q=>q.pid===pid);if(!p)return;const d=all();got(d,p,"skill-badge","You came through on a side quest.");S().set("gear",d)}

/* ---------- the phone asks for something ---------- */
const OPEN=["lobby","result","gear","board","warm","intro","between"];
function take(m){
  const H=A.H,w=A.people().find(q=>q.pid===m.pid);if(!w||!H||!OPEN.includes(H.phase))return;const d=all(),r=rec(d,w),hero=heroOf(w),id=String(m.id||"");
  if(m.do==="wear"&&SLOTS.some(s=>s.id===m.slot)){if(id?!mine(hero,r.own,id)||!TOOLS[toolOf(id)]||TOOLS[toolOf(id)].slot!==m.slot:m.slot!=="drv")return;r.load[m.slot]=id}
  else if(m.do==="open"&&piece(id)&&r.tok>0&&!r.up[id]){r.tok--;if(mine(hero,r.own,id))r.up[id]=1;else{r.own[id]=1;r.load[TOOLS[toolOf(id)].slot]=id}
    line.push({img:id+(r.up[id]?"-up":""),t:w.name+(r.up[id]?" upgraded ":" opened ")+nameOf(id),s:r.up[id]?"New shell, same job.":"Works in "+SLOTS.find(s=>s.id===TOOLS[toolOf(id)].slot).where+"."});show()}
  else return;
  S().set("gear",d);A.broadcast();A.renderHost();
}
function pub(){
  const H=A.H;if(!H||!OPEN.includes(H.phase))return;const d=all(),p={};
  A.people().forEach(w=>{const k=keyOf(w),r=d.c[k]||blank(),l={};SLOTS.forEach(s=>{l[s.id]=pick(heroOf(w),r,s.id)});p[w.pid]={h:heroOf(w),l,o:Object.keys(r.own),u:Object.keys(r.up),t:r.tok,b:r.b,n:H.phase==="result"||H.phase==="lobby"?(fresh[k]||[]).slice(-5):[]}});
  return {p,a:Object.fromEntries(Object.entries(d.a).map(([k,v])=>[k,v.why]))};
}

/* what each phone holds while a game runs: {pid: [name, picture, tool, what it does]} */
const even=()=>!!(A.trip&&A.trip()||A.cup&&A.cup());
function now(){const H=A.H,sl=H&&FOR[H.game];if(!sl||H.phase==="lobby"||H.phase==="result"||H.ext&&H.ext.even)return;const o={};(H.roster||[]).forEach(p=>{if(p.cpu)return;const g=at(p.pid,sl);if(g.tool)o[p.pid]=[g.name.replace(p.name+"'s ",""),g.img,g.tool,TOOLS[g.tool].say]});return o}

/* ---------- on the TV ---------- */
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pic=(s,alt,c)=>{const i=mk("img",c||"");i.src=s;i.alt=alt||"";i.width=i.height=224;i.loading="lazy";return i};
let card=null,timer=0;
/* rewards wait for the cut scene, then come one after the other */
function show(){
  if(card||timer||!line.length)return;
  if(A.busy&&A.busy()){timer=setTimeout(()=>{timer=0;show()},700);return}
  const q=line.shift(),t=mk("p");card=mk("div","gr-toast");card.setAttribute("role","status");t.append(mk("b","",q.t),document.createTextNode(q.s||""));card.append(pic(src(q.img)),t);(document.querySelector("dialog[open]")||document.body).append(card);(A.FX.moment||A.FX.play)("upgrade");
  const c=card;setTimeout(()=>c.classList.add("out"),4200);setTimeout(()=>{c.remove();card=null;show()},4700);
}
let used=null;
function say(pid,slot,text){const g=at(pid,slot);if(used)used.remove();const c=used=mk("div","gr-used"),t=mk("p");c.setAttribute("role","status");t.append(mk("b","",A.avOf(pid).name+": "+g.name.replace(A.avOf(pid).name+"'s ","")),document.createTextNode(text||""));if(g.img)c.append(pic(g.img));c.append(t);document.body.append(c);setTimeout(()=>c.classList.add("out"),2600);setTimeout(()=>c.remove(),3100)}
/* a small picture of what somebody carries, for a game's own screens */
function chip(w,slot){const g=at(w,slot),s=mk("span","gr-chip");if(g.img)s.append(pic(g.img));s.append(mk("small","",g.name));return s}

const row=(id,x,n,has)=>{const l=mk("li",has?"":"no"),t=mk("span");t.append(mk("b","",x.name),mk("small","",x.how));l.append(pic(src("r-"+id)),t);if(n!=null)l.append(mk("em","",n?"×"+n:"0"));return l};
function finds(a){const u=mk("ul","vt-finds");Object.entries(FINDS).forEach(([id,x])=>{u.append(row(id,{name:x.name,how:(a[id]&&a[id].why||a[id])||x.how},null,!!a[id]))});return u}
/* The Legacy Vault: what the family found, and who carries what */
function vault(){
  if(document.querySelector(".vt"))return;const d=all(),n=Object.keys(d.a).length,box=mk("dialog","vt"),x=mk("button","btn-small","Close"),h=mk("h2","","The Legacy Vault"),mid=mk("div","vt-mid"),l=mk("section"),r=mk("section"),top=mk("header");x.type="button";x.onclick=()=>box.close();h.id="vtName";box.setAttribute("aria-labelledby","vtName");
  top.append(h,x);l.append(mk("h3","","Family finds, "+n+" of "+Object.keys(FINDS).length),finds(d.a));
  const cat=mk("ul","vt-cat");CAT.forEach(c=>{const i=mk("li"),t=mk("span");t.append(mk("b","","Sahab's "+c.name),mk("small","",c.say));i.append(pic(src(c.id+(n>=6?"-up":""))),t);cat.append(i)});l.append(cat);
  r.append(mk("h3","","The crew's gear"));const crew=Object.values(d.c).filter(c=>c&&c.name).slice(0,10);
  if(!crew.length)r.append(mk("p","","Nobody has packed yet. Join on a phone and open Your gear in the lobby."));
  crew.forEach(c=>{const o=mk("article"),f=mk("div","vt-gear"),t=mk("div"),b=mk("p","vt-b"),hero=heroOf(c);SLOTS.forEach(s=>{const id=pick(hero,c,s.id);if(id)f.append(pic(imgOf(id,c.up),nameOf(id)))});
    Object.keys(BADGES).filter(k=>c.b&&c.b[k]&&k!=="research-unlock-token").forEach(k=>{const s=mk("span");s.append(pic(src("r-"+k),BADGES[k].name),mk("b","",c.b[k]));b.append(s)});if(!b.childElementCount)b.textContent="First badge still to come.";
    t.append(mk("b","",c.name),b);o.append(AV().el(c.av,"idle","lg",c.name),t,f);r.append(o)});
  mid.append(l,r);box.append(top,mid);box.addEventListener("close",()=>box.remove());box.addEventListener("click",e=>{if(e.target===box)box.close()});document.body.append(box);box.showModal();room(box,"vault");x.focus();
}
/* the painted room behind a page (or its holiday version, editions.js) */
function room(e,n){const p="worlds/rooms/"+n+".jpg";e.style.setProperty("--room",`url("${window.GN_EDITION&&GN_EDITION.art?GN_EDITION.art(p):p}")`)}

/* ---------- on the phone ---------- */
let q=null,P=null,seen="";
const wear=id=>TOOLS[toolOf(id)],inUse=(P,id)=>{const u={};P.u.forEach(k=>u[k]=1);return imgOf(id,u)};
/* The panel under a phone's page: what you carry, what you just earned, and the way to your quarters */
function phone(v,s,pid,send){
  const old=v.querySelector(".gr-panel");if(old)old.remove();const me=s.gear&&s.gear.p&&s.gear.p[pid];
  if(!me||s.phase!=="lobby"&&s.phase!=="result"&&!FOR[s.game]){if(q)q.close();return}
  P={me,a:s.gear.a||{},send,s,pid};const el=A.el,play=s.phase!=="lobby"&&s.phase!=="result",slots=play?SLOTS.filter(x=>x.id===FOR[s.game]):SLOTS;
  if(play&&s.phase==="intro"&&s.game!=="escape")return;
  const same=play&&sameForAll(s),box=el("div",{class:"panel gr-panel"},el("h3",{text:play?"Your gear for this game":"Your gear"}));
  if(!play&&me.n.length)box.append(el("ul",{class:"gr-new"},...me.n.map(x=>el("li",null,pic(src("r-"+x.b)),el("span",null,el("b",{text:BADGES[x.b].name}),el("small",{text:x.why}))))));
  if(same)box.append(el("p",{class:"sub",text:"Everybody drives with factory settings here, so it's fair."}));
  else{box.append(el("div",{class:"gr-row"+(play?" one":"")},...slots.map(x=>{const id=me.l[x.id];return el("button",{type:"button",onclick:()=>open("gear",x.id)},id?pic(inUse(me,id)):el("i",{class:"gr-none","aria-hidden":"true",text:"–"}),el("span",null,el("small",{text:x.name}),el("b",{text:shortName(id,me.h).replace(/^Your /,"")}),play?el("small",{text:id?wear(id).say:"No kit. Nothing gained, nothing lost."}):null))})));
    if(!play)box.append(el("button",{class:"btn-felt gr-open",type:"button",text:me.t?"Open your quarters. "+many(me.t,"token")+" to use":"Open your quarters",onclick:()=>open("gear")}))}
  v.append(box);if(q)draw();
}
/* racing for a trophy: everybody gets the same ship */
const sameForAll=s=>s.game==="racer"&&(!!(s.ext&&s.ext.even));
const shortName=(id,hero)=>{const p=piece(id);return p&&p.who===hero?"Your "+p.name:nameOf(id)};
let tab="gear",slot="act",trying="";
function open(t,sl){tab=t;if(sl)slot=sl;if(!q){q=mk("dialog","gq");q.setAttribute("aria-label","Your quarters");q.addEventListener("close",()=>{q.remove();q=null;seen=""});document.body.append(q);q.showModal()}seen="";draw();A.FX.play("pop")}
function draw(){
  if(!q||!P)return;const vote=!!(P.s.go&&P.s.go.vt),key=JSON.stringify([P.me,P.a,tab,slot,trying,vote]);if(key===seen)return;const top=q.scrollTop,same=seen!=="";seen=key;q.textContent="";room(q,tab==="vault"?"vault":tab==="try"?"chamber":"quarters");
  const x=mk("button","btn-small","Done"),head=mk("header"),tabs=mk("div","gq-tabs");x.type="button";x.onclick=()=>q.close();tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Rooms");
  [["gear","Quarters"],["vault","Vault"],["try","Try it"]].forEach(([k,n])=>{const b=mk("button","",n);b.type="button";b.setAttribute("aria-pressed",String(tab===k));b.onclick=()=>{tab=k;if(k==="try")trying=P.me.l[slot]||"shield";q.scrollTop=0;draw()};tabs.append(b)});
  head.append(tabs,x);q.append(head);if(vote){const b=mk("button","btn-big","The family is voting. Go vote");b.type="button";b.onclick=()=>q.close();q.append(b)}
  const main=mk("div","gq-main "+tab);q.append(main);({gear:quarters,vault:shelf,try:chamber})[tab](main);if(same)q.scrollTop=top;
}
const tokens=()=>{const t=mk("p","gq-tok");t.append(pic(src("r-research-unlock-token")),mk("span","",P.me.t?many(P.me.t,"research token")+". Each one opens a piece or a new shell.":"No research tokens right now. Go up a rank, finish a trip or find something for the Vault."));return t};
function quarters(main){
  const me=P.me,nav=mk("div","gq-slots");nav.setAttribute("role","group");nav.setAttribute("aria-label","What for");
  SLOTS.forEach(s=>{const b=mk("button"),id=me.l[s.id];b.type="button";b.setAttribute("aria-pressed",String(slot===s.id));if(id)b.append(pic(inUse(me,id)));else b.append(mk("i","gr-none","–"));b.append(mk("span","",s.name));b.onclick=()=>{slot=s.id;draw()};nav.append(b)});
  const s=SLOTS.find(x=>x.id===slot),list=mk("div","gq-list");main.append(nav,mk("p","gq-for","For "+s.where+". Everybody can carry any of these."),tokens(),list);
  const put=(id,img,name,say,has)=>{const on=me.l[slot]===id,o=mk("article",(on?"on":"")+(has?"":" no")),t=mk("div"),b=mk("button","gq-wear",on?"Carrying it":"Carry this");t.append(mk("b","",name),mk("small","",say));if(img)o.append(pic(img));else o.append(mk("i","gr-none","–"));o.append(t);
    if(has){b.type="button";b.disabled=on;b.onclick=()=>{A.FX.play("pop");A.FX.vibrate(20);b.disabled=true;P.send({do:"wear",slot,id})};o.append(b)}
    const p=piece(id);if(p&&!me.u.includes(id)&&(!has||me.t)){const u=mk("button","gq-tokb",has?"New shell for 1 token":me.t?"Open for 1 token":"Needs 1 token");u.type="button";u.disabled=!me.t;u.onclick=()=>{u.disabled=true;A.FX.play("power");A.FX.vibrate([30,40,60]);P.send({do:"open",id})};o.append(u)}
    list.append(o)};
  if(slot==="drv")put("","","Factory settings","No kit. Nothing gained, nothing lost.",true);
  Object.entries(TOOLS).filter(([,t])=>t.slot===slot).forEach(([id,t])=>{
    put(id,src(t.img),t.name,t.say,true);
    PIECES.filter(p=>p.tool===id).sort((a,b)=>(b.who===me.h)-(a.who===me.h)).forEach(p=>{const has=p.who===me.h||me.o.includes(p.id);put(p.id,has?inUse(me,p.id):src(p.id+"-off"),shortName(p.id,me.h),"Works just like the "+t.name+".",has)});
  });
}
function shelf(main){
  const b=mk("ul","vt-finds");Object.entries(BADGES).forEach(([id,x])=>b.append(row(id,x,P.me.b[id]||0,!!P.me.b[id])));
  main.append(mk("h3","","Your badges"),b,mk("h3","","Family finds"),finds(P.a));
}

/* ---------- the Simulation Chamber: a safe place to see what a thing does ---------- */
function chamber(main){
  const nav=mk("div","gq-pick"),st=mk("div","gq-sim"),say=mk("p","gq-for"),go=mk("button","btn-big","Use it"),id=trying||"shield",k=toolOf(id)||"shield";nav.setAttribute("role","group");nav.setAttribute("aria-label","Pick something to try");
  Object.entries(TOOLS).forEach(([t,x])=>{const b=mk("button");b.type="button";b.setAttribute("aria-label",x.name);b.setAttribute("aria-pressed",String(t===k));b.append(pic(src(x.img)));b.onclick=()=>{trying=Object.values(P.me.l).find(i=>toolOf(i)===t)||t;draw()};nav.append(b)});
  say.append(mk("b","",TOOLS[k].name+". "),document.createTextNode(TOOLS[k].say));go.type="button";go.onclick=()=>run(st,k,id,go);main.append(st,go,say,nav);stage(st,k,id);
}
function stage(st,k,id){
  st.textContent="";const me=AV().el(P.me.h,"idle","full"),o={me:mk("div","s-me")},add=(n,c,x)=>{o[n]=mk("div",c,x);st.append(o[n]);return o[n]};o.me.append(me);
  if(["shield","dash","ball"].includes(k))add("bot","s-bot");if(k==="recover"){add("pal","s-pal").append(AV().el("sahab","idle","full"))}if(k==="step")add("ledge","s-ledge");
  if(["scan","ar","fix","comms"].includes(k)){const l=add("lock","s-lock");["4","?","9"].forEach(c=>l.append(mk("span","",k==="scan"?{"4":"4","?":"1","9":"9"}[c]:"?")));add("note","s-note",{scan:"Last try: 4 1 9",ar:"Nobody knows this one",fix:"Next hint costs 1:00",comms:"Only you can see your clue"}[k])}
  if(k==="boost"||k==="handling"){add("lane","s-lane");add("bar","s-bar").append(mk("i"));add("note","s-note",k==="boost"?"Boost tank":"A tight bend")}
  if(k==="dock"){add("hoop","s-hoop");add("note","s-note","Take a shot")}
  st.append(o.me);add("it","s-it").append(pic(inUse(P.me,id)));return o;
}
function run(st,k,id,go){
  const o=stage(st,k,id),W=st.clientWidth,calm=matchMedia("(prefers-reduced-motion: reduce)").matches,mv=(e,fr,ms,x)=>e.animate(fr,Object.assign({duration:calm?1:ms,easing:"ease-in-out",fill:"forwards"},x)),t=(x,y,z)=>({transform:`translate(${x}px,${y||0}px) scale(${z==null?1:z})`}),note=(s,ms)=>setTimeout(()=>{if(o.note)o.note.textContent=s},calm?0:ms||0);
  go.disabled=true;setTimeout(()=>{go.disabled=false},1500);A.FX.play("power");A.FX.vibrate([20,30,40]);mv(o.it,[t(0,0,1),t(0,-14,1.35),t(0,0,1)],600);
  if(k==="shield"){o.me.classList.add("safe");mv(o.bot,[t(0),t(-W*.42),t(W*.2,-60,.2)],1300)}
  if(k==="dash"){mv(o.me,[t(0),t(W*.62)],420,{easing:"cubic-bezier(.2,.8,.3,1)"});mv(o.bot,[t(0),t(20,-50,.1)],320,{delay:200})}
  if(k==="ball"){mv(o.it,[t(0),t(W*.14,40),t(W*.26,-20),t(W*.36,40)],800);mv(o.bot,[t(0),t(20,-50,.1)],300,{delay:750})}
  if(k==="step"){mv(o.it,[t(0),t(14-W*.07,6,1.5)],350);mv(o.me,[t(0),t(W*.24,-70),t(W*.24,-52),t(W*.5,-130),t(W*.52,-96)],1300,{delay:300})}
  if(k==="recover"){o.pal.classList.add("pop");mv(o.pal,[t(0),t(0,40)],600,{delay:300})}
  if(k==="scan")note("2 of 3 are in the right spot",500);
  if(k==="ar"){setTimeout(()=>{o.lock.children[1].textContent="7";o.lock.children[1].className="lit"},calm?0:500);note("Spot 2 is 7. Only you can see it",500)}
  if(k==="fix")note("The next hint is free",500);if(k==="comms")note("Now it's on the TV for everybody",500);
  if(k==="boost"){mv(o.me,[t(0),t(W*.6),t(W*.62)],900);mv(o.bar.firstChild,[{width:"100%"},{width:"8%"}],900);note("Faster, and the tank is already empty",900)}
  if(k==="handling"){mv(o.me,[t(0),t(W*.25,-46),t(W*.5,-10),t(W*.62)],1300);note("Round the bend without touching the wall",900)}
  if(k==="dock"){o.it.firstChild.src=src("eden-smart-basketball");mv(o.it,[t(0),t(W*.24-16,-70),t(W*.44-34,-46),t(W*.44-32,40)],900);note("A little too hard, about 8%",900)}
}
return {init(a){A=a;const b=document.getElementById("vaultBtn");if(b)b.onclick=vault},SLOTS,TOOLS,PIECES,at,tool,now,even,chip,say,round,trip,bring,side,take,pub,phone,vault,ready:()=>!!A,_:{line,all}};
})();
