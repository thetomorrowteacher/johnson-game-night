/* Raise Sahab: her room, opened from the cockpit (she is on the dash), from the lobby, and from any phone in the room.
   There is one Sahab for the whole family. She lives on the TV, in the drawer "sahab" (save.js); phones send what they do and see the same cat.
   The rules are in sahab-sim.js. She fell asleep on the time engine and woke up small, so the family raises her again.
     GN_SAHAB.open()          her room on this screen
     GN_SAHAB.tag(button)     the name plate on the cockpit's cat, and how big she sits there
     GN_SAHAB.round({won})    after every game the family plays (tourney.js): treats, energy and something learned
     GN_SAHAB.take(msg)       a phone did something: {pid, do:"care"|"start"|"done"|"quit"|"power"|"nap"|"gift"|"box"|"open"|"visit"|"toy", id, s}
   Timed rewards are under "Gifts": one gift a day for the family, a box that opens after 1, 4 or 12 hours, and visits on holidays and birthdays. */
window.GN_SAHAB=(function(){
"use strict";
const K=window.GN_SAHAB_SIM,S=()=>window.GN_SAVE,DRAWER="sahab";
let A=null,ev=null,evN=0,pend={},lastStart=0;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=mk("button",c,x);b.type="button";b.onclick=f;return b};
const pick=a=>a[Math.random()*a.length|0],many=(n,w)=>n+" "+w+(n===1?"":"s");
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const art=p=>window.GN_EDITION&&GN_EDITION.art?GN_EDITION.art(p):p,pose=n=>art("avatars/sahab/"+n+".webp");
const snd=n=>{if(A)A.FX.play(n)},buzz=p=>{if(A)A.FX.vibrate(p)};
const met=()=>!!S().get(DRAWER,null),load=()=>K.whole(S().get(DRAWER,null),Date.now()),keep=s=>S().set(DRAWER,s),fresh=()=>K.tick(load(),Date.now());

/* ---------- what she does about it. She never says a word; somebody describes it ---------- */
const SAY={
  food:["Gone in four seconds. She'd call it fine.","She ate it, then looked at the bag. Then at you. Then at the bag.","She licked the plate across the whole floor.","She smelled it first. For a long time. Then it was gone."],
  fun:["She chased the yarn, caught it, and forgot why.","She won. Nobody knows what the game was.","The yarn's under the bed now. So is she.","She missed the jump and looked at you like you moved the couch."],
  coat:["Twice as fluffy. She knows.","You brushed out enough for a second cat.","She allowed it. That's a compliment.","She purred, then pretended it was the engine."],
  full:["No thank you. She's said it with her whole back.","She turned around and sat down on it.","Not now. She has an appointment with a sunbeam."],
  poor:["The treat bag's empty. Train her or play a game, and there'll be more."],
  good:["She's telling everybody it was easy.","That's going in the ship's log. She'll put it there herself.","She did it with one paw. The other one was asleep."],
  try:["She meant to do that.","She says the floor moved.","That was a warm-up. Obviously."],
  power:["Her collar hums, and something new wakes up.","The tail lights up. So does everybody else."],
  pet:["Purr. That's all you get.","Right behind the ear. Correct.","She'll let you know when that's enough.","She leaned in. Don't mention it.","Slow blink. You're family."],
  gift:["She sat in the box first. The gift can wait.","She opened it with her teeth. Very elegant.","She knew what it was. She's been sniffing it since last night."],
  box:["She's sitting on the lid. Nobody's getting in early.","She pushed it into the corner and lay down in front of it."],
  open:["Worth it. She's acting like she packed it herself.","She put her whole head in there."],
  low:{food:"She's sitting next to her bowl. Loudly.",fun:"She's bored. Something's about to get knocked over.",coat:"There's a knot in her coat, and she blames you."},
  fine:["She's in a good mood. Nobody say it out loud.","Nothing's broken. Yet.","She's watching the stars go by like she ordered them."]
};
const POWER_ICON={zoom:"➤",lives:"9",nose:"◆",dream:"☾",time:"⧗",star:"★"};
const lineOf=e=>e.k==="care"?pick(SAY[e.id]):e.k==="full"?pick(SAY.full):e.k==="poor"?SAY.poor[0]:e.k==="train"?pick(e.good?SAY.good:SAY.try):e.k==="power"?pick(SAY.power):e.k==="round"?"She watched the whole game from under the couch, and she took notes.":e.k==="visit"?VISIT[e.id.split("-")[0]]||"Somebody docked, and left something for her.":SAY[e.k]&&e.k!=="low"?pick(SAY[e.k]):e.k==="nap"?(e.tr?"While you were gone she went looking for treats.":"While you were gone she dreamed about everything she's learned."):"";
const VISIT={christmas:"A sleigh docked for about four seconds. It left a bell.",newyear:"The countdown crew came by. She slept through the loud part.",kwanzaa:"A candle for the kinara. Light it together tonight.",mlk:"A letter with a promise in it: help somebody today.",valentine:"Somebody left her a paper heart. She's sitting on it.",junkanoo:"Somebody brought her a cowbell from Bay Street. She has rung it once, at 4 AM.",bhm:"A book for the ship's library. Read her a page tonight.",birthday:"The birthday crew saved her a ribbon, and a seat by the cake.",anniversary:"She got one rose out of the bouquet. She asked nicely."};
const POSE={gift:"win",box:"guard",open:"leap",visit:"talk",food:"win",fun:"leap",coat:"talk",full:"think",poor:"think",good:"win",try:"lose",power:"power",round:"point",nap:"nap"};
const poseOf=e=>e.up?"power":e.k==="care"?POSE[e.id]:e.k==="train"?POSE[e.good?"good":"try"]:POSE[e.k]||"idle";
const gains=e=>[e.xp?"+"+e.xp+" XP":"",e.tr?"+"+many(e.tr,"treat"):"",e.en&&e.k!=="round"?"+"+e.en+" energy":"",e.spa?"Fed, brushed and happy":"",e.toy?K.thing(e.toy).name:"",e.better?K.DRILLS[e.id].skill+" is now "+e.better:""].filter(Boolean).join(" · ");

/* ---------- on the TV: she really changes here ---------- */
function happen(s,e,m){
  keep(s);if(!e)return tell();const who=m&&m.pid!=="tv"&&A&&A.people().find(p=>p.pid===m.pid);
  ev=Object.assign({},e,{i:++evN,pid:m?m.pid:"",by:who?who.name:""});tell();if(e.up||e.toy)cheer(e);
}
function tell(){if(A&&A.H)A.broadcast();cockpit();if(den&&den.home)draw()}
function take(m){
  const phone=m.pid!=="tv",H=A&&A.H;if(phone&&(!H||!A.people().some(p=>p.pid===m.pid)))return;const late=m.do==="done"||m.do==="quit";
  if(phone&&!late&&H.phase!=="lobby"&&H.phase!=="result")return;
  const s=load(),now=Date.now(),id=String(m.id||"");let e=null;K.wake(s,now);
  if(phone&&m.do==="care"){const w=A.people().find(p=>p.pid===m.pid);if(w&&K.NEEDS[id]&&s.need[id]<=85)s.by[w.name]=(Object.prototype.hasOwnProperty.call(s.by,w.name)?s.by[w.name]:0)+1}
  if(m.do==="care")e=K.care(s,id);
  else if(m.do==="power")e=K.power(s,id);
  else if(m.do==="nap"){if(id!=="dream"&&id!=="hunt")return;s.nap=id}
  else if(m.do==="gift")e=K.gift(s,today(),Math.random());
  else if(m.do==="box")e=K.start(s,id,now);
  else if(m.do==="open")e=K.unbox(s,now,Math.random());
  else if(m.do==="visit")e=K.visit(s,callers(s).find(v=>v.id===id));
  else if(m.do==="toy"){if(!Object.prototype.hasOwnProperty.call(s.toys,id))return;s.out=s.out===id?"":id}
  /* the energy is taken at the start; two phones that press at the same moment both get their turn */
  else if(m.do==="start"){if(!K.DRILLS[id]||s.en<1&&now-lastStart>4000)return;if(!pend[m.pid])s.en=Math.max(0,s.en-1);lastStart=now;pend[m.pid]=id}
  else if(m.do==="quit"){if(!pend[m.pid])return;delete pend[m.pid];s.en=Math.min(K.ENERGY,s.en+1)}
  else if(m.do==="done"){const d=pend[m.pid];if(!d)return;delete pend[m.pid];e=K.train(s,d,m.s)}
  else return;
  happen(s,e,m);
}
function round(o){
  const n=A&&A.H?A.H.roster.filter(p=>!p.cpu).length:0;if(!n)return;const s=load();K.wake(s,Date.now());happen(s,K.round(s,!!(o&&o.won)));
}
/* the day on the TV's own clock, and who came to see her and hasn't been let in yet */
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const callers=s=>(window.GN_EDITION&&GN_EDITION.visits?GN_EDITION.visits():[]).filter(v=>!s.met.includes(v.key));
/* everything a screen needs to show her. c: the box and the minutes it still needs, so a phone's own clock doesn't matter */
function view(s){s=s||fresh();const fav=Object.entries(s.by).sort((a,b)=>b[1]-a[1])[0];return {l:s.lv,x:s.xp,t:s.tr,e:s.en,n:{food:Math.round(s.need.food),fun:Math.round(s.need.fun),coat:Math.round(s.need.coat)},s:s.sk,p:s.pw,z:s.nap,f:fav&&fav[1]>2?fav[0]:"",g:K.giftNo(s),gr:K.giftReady(s,today())?1:0,c:s.box?{k:s.box.k,m:Math.max(0,Math.ceil((s.box.at-Date.now())/6e4))}:null,o:s.toys,w:s.out,v:callers(s).map(v=>({id:v.id,n:v.name,a:v.who})),ev}}
/* something to open: she says so on the dash, on the tab and on the phones */
const waiting=x=>x.v.length?"somebody's here":x.gr?"a gift":x.c&&left(x)<=0?"box is ready":"";
let cSeen="",cAt=0;
function left(x){if(!x.c)return 0;const k=x.c.k+x.c.m;if(k!==cSeen){cSeen=k;cAt=Date.now()}return Math.max(0,x.c.m-Math.floor((Date.now()-cAt)/6e4))}
function pub(){const H=A.H;return H&&(H.phase==="lobby"||H.phase==="result")?view():undefined}
/* she went up a level while her room was closed: one card on the TV, once whatever is playing is over */
let toastT=0;
function cheer(e){
  if(den||!A||!A.H)return;clearTimeout(toastT);if(A.busy()||document.querySelector(".gr-toast,.up-toast,.sh-toast"))return void(toastT=setTimeout(()=>cheer(e),1200));
  const c=mk("div","sh-toast"),i=mk("img"),t=mk("p");i.src=pose("face-win");i.alt="";c.setAttribute("role","status");t.append(mk("b","",e.grew?"Sahab grew! "+e.grew:e.up?"Sahab is level "+e.up:"Sahab got the "+K.thing(e.toy).name),document.createTextNode(!e.up?"It's on the floor in her room.":e.grew?"Go see how big she is.":"Everybody who took care of her did that."));c.append(i,t);document.body.append(c);(A.FX.moment||A.FX.play)("upgrade");
  setTimeout(()=>c.classList.add("out"),4200);setTimeout(()=>c.remove(),4700);
}

/* ---------- on the cockpit's dash ---------- */
let plate=null;
function tag(b){if(b)plate=b;cockpit()}
function cockpit(){
  if(!plate)return;const l=plate.querySelector(".cpit-cat");if(!met()){plate.style.removeProperty("--grow");l.textContent="Raise Sahab";plate.classList.remove("wants");plate.setAttribute("aria-label","Raise Sahab");return}
  const s=fresh(),w=K.low(s),g=waiting(view(s));plate.style.setProperty("--grow",K.stage(s.lv).size);l.textContent="Level "+s.lv+(g?" · "+g:w?" · "+{food:"hungry",fun:"bored",coat:"needs a brush"}[w]:"");plate.classList.toggle("wants",!!(w||g));plate.setAttribute("aria-label","Sahab, "+l.textContent+". Go to her room");
}

/* ---------- her room ---------- */
let den=null,V=null,tab="care",seen="",heard=0,drill=null,poseT=0,sayT=0;
/* home: this screen is where she lives. Otherwise send() goes to the TV, and without it this is only a visit */
function show(o){
  if(den)return;heard=o.v&&o.v.ev?o.v.ev.i:0;tab="care";seen="";const d=mk("dialog","sh");d.setAttribute("aria-label","Sahab's room");
  den={d,home:!!o.home,send:o.send||null,pid:o.pid||"tv"};V=o.v;
  d.style.setProperty("--room",`url("${art("worlds/rooms/quarters.jpg")}")`);d.style.setProperty("--gym",`url("${art("worlds/rooms/chamber.jpg")}")`);
  const top=mk("header"),who=mk("div","sh-who"),st=mk("div","sh-stage"),cat=btn("sh-cat",null,pet),img=mk("img"),say=mk("p","sh-say"),side=mk("div","sh-side"),tabs=mk("div","sh-tabs"),main=mk("div","sh-main");
  who.append(mk("h2"),mk("p","sh-lv"));top.append(who,mk("p","sh-purse"),btn("btn-small sh-done",den.send?"Done":"Close",()=>d.close()));
  cat.setAttribute("aria-label","Pet Sahab");img.alt="";img.draggable=false;cat.append(img);say.setAttribute("aria-live","polite");const toy=mk("i","sh-toy");toy.setAttribute("aria-hidden","true");st.append(mk("i","sh-ring"),cat,toy,mk("p","sh-gain"),say);
  tabs.setAttribute("role","group");tabs.setAttribute("aria-label","What to do");
  [["care","Care"],["train","Train"],["power","Powers"],["gift","Gifts"]].forEach(([k,n])=>{const b=btn("",n,()=>{tab=k;snd("tap");draw()});b.dataset.f="tab-"+k;b.dataset.k=k;tabs.append(b)});
  side.append(tabs,main);d.append(top,st,side);Object.assign(den,{toy,tick:setInterval(()=>{if(den&&!drill)draw()},15000),top,st,cat,img,say,tabs,main,gain:st.querySelector(".sh-gain")});if(!den.send)tabs.hidden=true;
  d.addEventListener("cancel",e=>{if(drill){e.preventDefault();stop(true)}});d.addEventListener("close",()=>{stop(true);clearTimeout(poseT);clearTimeout(sayT);clearInterval(den.tick);d.remove();den=null;cockpit();if(o.after)o.after()});d.addEventListener("keydown",keys);
  document.body.append(d);d.showModal();rest();draw();if(o.hello)react(o.hello);(d.querySelector(den.send?"[data-f=care-food]":".sh-done")||d).focus({preventScroll:true});
}
/* on the TV or laptop. The first time, one line says why she's small */
function open(){
  if(den)return;const wide=!window.GN_SHIP||GN_SHIP.wide(),touch=matchMedia("(hover: none)").matches;
  if(!met()&&touch&&!wide&&!(A&&A.H)){const c=S().copy(),x=c&&c.d&&c.d[DRAWER];return show({v:view(K.tick(K.whole(x,Date.now()),Date.now())),hello:{line:x?"This is how she was the last time you played. Join the room on the TV to take care of her.":"She lives on the TV. Join a room there, and she's on your phone too.",pose:"idle"}})}
  const first=!met(),s=load(),e=K.wake(s,Date.now());keep(s);if(e)ev=Object.assign({},e,{i:++evN,pid:"tv",by:""});
  show({home:true,v:view(),send:m=>take(Object.assign({pid:"tv"},m)),after:()=>S().flush(),hello:first?{line:"She fell asleep on the time engine and woke up small. Raise her back up.",pose:"shock"}:e});if(e&&e.up)level(e);
}
function rest(){const w=V.n.food<40||V.n.fun<40||V.n.coat<40;setPose(w?"think":"idle")}
function setPose(p,ms){if(!den)return;const u=pose(p);if(den.img.getAttribute("src")!==u)den.img.src=u;den.st.dataset.pose=p;clearTimeout(poseT);if(ms)poseT=setTimeout(()=>{if(den)rest()},ms)}
function says(t,ms){if(!den)return;den.say.textContent=t;den.say.classList.toggle("in",!!t);clearTimeout(sayT);if(t)sayT=setTimeout(()=>{if(den){const w=Object.keys(K.NEEDS).filter(k=>V.n[k]<40).sort((a,b)=>V.n[a]-V.n[b])[0];den.say.textContent=w?SAY.low[w]:pick(SAY.fine)}},ms||6000)}
const bounce=()=>{if(!den||reduce)return;den.cat.classList.remove("hop");void den.cat.offsetWidth;den.cat.classList.add("hop")};
function pet(){setPose("talk",2200);says(pick(SAY.pet),4000);bounce();snd("pop");buzz([18,40,18,40,18])}
function react(e){
  if(!den||!e)return;setPose(e.pose||poseOf(e),e.up?4200:2600);says((e.by&&e.pid!==den.pid?e.by+(e.k==="care"?" took care of her. ":e.k==="train"?" trained her. ":e.k==="power"?" picked "+K.POWERS[e.id].name+". ":e.k==="gift"?" opened today's gift. ":e.k==="box"?" gave her a box to guard. ":e.k==="open"?" opened the box. ":e.k==="visit"?" got the door. ":" stopped by. "):"")+(e.line||lineOf(e)),e.line?12000:0);bounce();
  if(e.k)snd(e.k==="poor"||e.k==="full"?"tick":e.k==="power"?"power":"pop");const g=e.k?gains(e):"";den.gain.textContent=g;den.gain.classList.remove("go");if(g){void den.gain.offsetWidth;den.gain.classList.add("go")}
}
function level(e){
  if(!den)return;const c=mk("div","sh-up");c.setAttribute("role","status");c.append(mk("b","",e.grew?"She grew!":"Level "+e.up),mk("span","",e.grew?e.grew:"3 treats for the party"));
  const p=Object.values(K.POWERS).find(x=>x.lv===e.up);if(p)c.append(mk("small","","New power to open: "+p.name));den.d.append(c);(A&&A.FX.moment||snd)("upgrade");buzz([40,60,40,60,120]);if(A&&A.FX.confetti&&!reduce&&e.grew)try{A.FX.confetti()}catch(x){}setTimeout(()=>c.classList.add("out"),2700);setTimeout(()=>c.remove(),3200);
}
/* a toy or a keepsake */
function prize(e){
  if(!den)return;const t=K.thing(e.toy),c=mk("div","sh-up"),i=mk("i","sh-prize",t.icon);c.setAttribute("role","status");i.setAttribute("aria-hidden","true");c.append(i,mk("b","",t.name),mk("span","","It's hers now"));den.d.append(c);(A&&A.FX.moment||snd)("upgrade");buzz([40,60,120]);setTimeout(()=>c.classList.add("out"),2700);setTimeout(()=>c.remove(),3200);
}
const cards=e=>{if(e.toy)prize(e);if(e.up)setTimeout(()=>level(e),e.toy?3300:0)};
/* the numbers changed, here or on somebody's phone */
function draw(){
  if(!den)return;if(den.home)V=view();const e=V.ev;
  if(e&&e.i>heard){heard=e.i;if(drill&&drill.wait&&e.pid===den.pid&&e.k==="train")result(e);if(!drill){react(e);cards(e)}else if(e.up&&e.pid===den.pid)level(e)}
  const wait=waiting(V),key=JSON.stringify([V,tab,wait,left(V)]);if(key===seen)return;seen=key;const st=K.stage(V.l),max=V.l>=K.MAX,[h,lv]=den.top.firstChild.children,purse=den.top.children[1];
  h.textContent=st.name;lv.textContent="";const bar=mk("i","sh-bar"),f=mk("i");f.style.width=(max?100:V.x/K.need(V.l)*100)+"%";bar.append(f);lv.append(mk("b","","Level "+V.l),bar,mk("small","",max?"All grown up":V.x+" of "+K.need(V.l)+" XP"));
  purse.textContent="";const en=mk("span","sh-en");en.setAttribute("role","img");en.setAttribute("aria-label",V.e+" of "+K.ENERGY+" energy");for(let i=0;i<K.ENERGY;i++)en.append(mk("i",i<V.e?"on":"","⚡"));purse.append(mk("span","sh-tr",many(V.t,"treat")),en);
  den.st.style.setProperty("--size",st.size);den.st.classList.toggle("queen",max);den.toy.textContent=V.w?K.thing(V.w).icon:"";if(!den.send){if(!den.main.childElementCount)den.main.append(mk("p","sh-note","Everybody in the family raises the same Sahab. What you do on your phone, the TV sees."));return}
  [...den.tabs.children].forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.k===tab));if(b.dataset.k==="gift"){b.classList.toggle("new",!!wait);b.setAttribute("aria-label",wait?"Gifts, something to open":"Gifts")}});
  const a=document.activeElement,was=a&&den.d.contains(a)?a.dataset.f:"",y=den.main.scrollTop;den.main.textContent="";({care,train,power:powers,gift:gifts})[tab](den.main);den.main.scrollTop=y;
  if(was&&a!==document.activeElement&&!drill){const b=den.d.querySelector(`[data-f="${was}"]`);if(b)b.focus({preventScroll:true})}
}
const act=(f,b,m)=>{b.dataset.f=f;b.onclick=()=>{buzz(20);den.send(m)};return b};
function meter(n,label){const m=mk("i","sh-bar"+(n<40?" low":"")),f=mk("i");f.style.width=n+"%";m.append(f);m.setAttribute("role","img");m.setAttribute("aria-label",label+" "+n+" of 100");return m}
function care(box){
  [["food","Give her a treat","Costs 1 treat"],["fun","Play with the yarn","Free"],["coat","Brush her","Free"]].forEach(([k,t,c])=>{const n=V.n[k],o=mk("article"),d=mk("div"),b=act("care-"+k,mk("button","sh-do",t),{do:"care",id:k}),h=mk("p");b.type="button";h.append(mk("b","",K.NEEDS[k].name),mk("small","",n>85?"All good":n<40?SAY.low[k]:c));d.append(h,meter(n,K.NEEDS[k].name));o.append(d,b);box.append(o)});
  const z=mk("article","sh-nap"),h=mk("p"),r=mk("div","sh-two");h.append(mk("b","","When everybody leaves"),mk("small","","She keeps going for up to 8 hours without you."));
  [["dream","Nap and learn"],["hunt","Look for treats"]].forEach(([k,t])=>{const b=act("nap-"+k,mk("button","",t),{do:"nap",id:k});b.type="button";b.setAttribute("aria-pressed",String(V.z===k));r.append(b)});z.append(h,r);box.append(z);
  if(V.f)box.append(mk("p","sh-note","Her favorite person right now: "+V.f));
}
const HOW={paws:"Tap the arrow where the red dot lands, before it's gone.",poise:"Press when the vase is standing up straight.",wits:"Watch the lights, then do the same."};
function train(box){
  Object.entries(K.DRILLS).forEach(([k,x])=>{const [l,p]=V.s[k],o=mk("article"),d=mk("div"),h=mk("p"),b=btn("sh-do",V.e?"Train":"Resting",()=>begin(k));b.dataset.f="train-"+k;b.disabled=!V.e;h.append(mk("b","",x.name),mk("small","",HOW[k]));const m=meter(l>=10?100:Math.round(p/K.skillNeed(l)*100),x.skill+" to the next level"),s=mk("div","sh-skill");m.classList.remove("low");s.append(mk("span","",x.skill+" "+l),m);d.append(h,s);o.append(d,b);box.append(o)});
  box.append(mk("p","sh-note",V.e?"Each training takes 1 energy."+((V.n.food+V.n.fun+V.n.coat)/3>=60?" She's in a good mood, so she learns faster.":" She learns faster when she's in a good mood."):"She's worn out. Energy comes back by itself, or right away when the family plays a game."));
}
function powers(box){
  Object.entries(K.POWERS).forEach(([k,x])=>{const l=V.p[k]||0,c=K.COST[l],shut=V.l<x.lv,full=l>=K.COST.length,o=mk("article",shut?"shut":""),d=mk("div"),h=mk("p"),i=mk("i","sh-icon",POWER_ICON[k]),b=act("power-"+k,mk("button","sh-do",full?"Full power":shut?"Level "+x.lv:(l?"Upgrade: ":"Open: ")+many(c,"treat")),{do:"power",id:k});b.type="button";b.disabled=shut||full||V.t<c;i.setAttribute("aria-hidden","true");
    h.append(mk("b","",x.name+(l?" "+l:"")),mk("small","",x.say));d.append(h);o.append(i,d,b);box.append(o)});
  box.append(mk("p","sh-note","Her powers are for raising her. They don't change the other games, so everybody still starts even."));
}

const span=m=>m<60?m+" min":(m/60|0)+" h"+(m%60?" "+m%60+" min":"");
function gifts(box){
  const go=(f,t,m,off)=>{const b=act(f,mk("button","sh-do",t),m);b.type="button";b.disabled=!!off;return b},row=(...l)=>{const o=mk("article");o.append(...l);box.append(o);return o},words=(t,s)=>{const d=mk("div"),h=mk("p");h.append(mk("b","",t),mk("small","",s));d.append(h);return d};
  V.v.forEach(v=>{const i=mk("i","sh-icon"),who=["coral","eden","ennis","essence"].includes(v.a);if(who){const f=mk("img");f.src=art("avatars/"+v.a+"/face-win.webp");f.alt="";i.classList.add("face");i.append(f)}else i.textContent=K.thing(v.id).icon;row(i,words("Somebody's at the airlock",v.n+" only"),go("visit-"+v.id,"Let them in",{do:"visit",id:v.id})).classList.add("rare")});
  const d=words("Today's gift",V.gr?(V.g===7?"This is the big one.":"One a day for the whole family."):"Opened. The next one comes tomorrow."),w=mk("div","sh-week"),done=V.g-1;w.setAttribute("role","img");w.setAttribute("aria-label",(done||(V.gr?0:7))+" of 7 opened");
  for(let i=1;i<=7;i++)w.append(mk("i",(i<V.g||!done&&!V.gr?"on":i===V.g&&V.gr?"now":"")+(i===7?" big":""),i===7?"🎁":String(i)));d.append(w,mk("small","","Missed a day? You keep your place."));row(d,go("gift",V.gr?"Open it":"Tomorrow",{do:"gift"},!V.gr));
  if(V.c){const b=K.BOXES[V.c.k],m=left(V),x=words(b.name,m?"She's guarding it. Opens in "+span(m)+".":"It's ready.");x.append(Object.assign(meter(Math.round(100-m/(b.hours*60)*100),"Time"),{className:"sh-bar"}));row(x,go("box",m?"Locked":"Open it",{do:"open"},m>0))}
  else{const o=row(words("Give her a box to guard","One at a time. The longer the wait, the better what's inside.")),r=mk("div","sh-two");o.classList.add("sh-nap");Object.entries(K.BOXES).forEach(([k,b])=>{const e=act("box-"+k,mk("button"),{do:"box",id:k});e.type="button";e.append(mk("b","",b.name),mk("small","",b.hours+(b.hours===1?" hour":" hours")));r.append(e)});o.append(r)}
  const l=Object.keys(V.o),t=words("Her toys",l.length?"Pick one to put on her floor.":"Day 7 and the treasure chest have toys in them. Holidays and birthdays leave something rare."),s=mk("div","sh-shelfs");
  l.forEach(id=>{const x=K.thing(id),b=act("toy-"+id,mk("button","",x.icon),{do:"toy",id});b.type="button";b.title=x.name;b.setAttribute("aria-label",x.name);b.setAttribute("aria-pressed",String(V.w===id));s.append(b)});if(l.length)t.append(s);if(l.length&&V.w)t.append(mk("small","","On her floor: "+K.thing(V.w).name));row(t);
}

/* ---------- training ---------- */
const PADS=[["up","▲"],["left","◀"],["right","▶"],["down","▼"]],TONE=[523,392,659,330],ARROW={ArrowUp:0,ArrowLeft:1,ArrowRight:2,ArrowDown:3};
function begin(k){
  if(!den||drill||!V.e)return;const x=K.DRILLS[k],sim={sk:V.s,pw:V.p},h=K.hard(sim,k),o=mk("div","sh-drill "+k),T=[];
  drill={k,h,o,T,on:true,hits:0,lives:h.lives,score:0,at:(ms,f)=>T.push(setTimeout(()=>{if(drill&&drill.o===o&&drill.on)f()},ms))};
  const head=mk("header"),tally=mk("p","sh-tally"),mid=mk("div","sh-mid"),cat=mk("img","sh-pup"),note=mk("p","sh-tip",HOW[k]);cat.alt="";cat.src=pose("guard");note.setAttribute("aria-live","polite");head.append(mk("h2","",x.name),tally,btn("btn-small","Stop",()=>stop(true)));
  o.append(head,note,mid);o.style.setProperty("--size",K.stage(V.l).size);Object.assign(drill,{mid,cat,note,tally});den.d.append(o);den.send({do:"start",id:k});snd("join");
  if(k==="poise")vase();else pads();count();
  if(k==="paws")drill.at(1300,()=>dot(0));else if(k==="wits")drill.at(1300,()=>lights(0));else drill.at(900,()=>wobble(0));
}
function count(){const d=drill,l=d.lives?" · "+(d.lives===1?"1 miss doesn't count":d.lives+" misses don't count"):"";d.tally.textContent=d.hits+" of "+d.h.n+l}
const face=(p,ms)=>{const d=drill;d.cat.src=pose(p);if(ms)d.at(ms,()=>{d.cat.src=pose("guard")})};
function pads(){
  const g=mk("div","sh-pads");drill.pad=PADS.map(([n,s],i)=>{const b=btn("p-"+n,s,null);b.setAttribute("aria-label",n);b.onclick=e=>{if(!e.detail)press(i)};b.onpointerdown=e=>{e.preventDefault();press(i)};g.append(b);return b});g.append(drill.cat);drill.mid.append(g);drill.pad[0].focus({preventScroll:true});
}
function press(i){const d=drill;if(!d||!d.on||!d.press)return;d.press(i)}
/* a miss: forgiven while she has lives left */
function miss(){const d=drill;if(d.lives>0){d.lives--;d.hits++;d.note.textContent="Nine Lives! That one didn't count.";return true}return false}
function dot(n){
  const d=drill;if(n>=d.h.n)return finish(d.hits/d.h.n);let i;do i=Math.random()*4|0;while(i===d.last);d.last=i;const b=d.pad[i],end=ok=>{b.classList.remove("dot");d.press=null;if(ok){d.hits++;d.note.textContent=pick(["Got it!","Pounce!","Too easy.","Snatched it."]);b.classList.add("ok");d.at(180,()=>b.classList.remove("ok"));A.FX.tone(TONE[i],.12,{type:"triangle",vol:.2});buzz(20);d.cat.style.setProperty("--dx",[0,-1,1,0][i]);d.cat.style.setProperty("--dy",[-1,0,0,1][i]);d.cat.classList.add("go");d.at(170,()=>d.cat.classList.remove("go"));face("surge",240)}else if(!miss()){d.note.textContent="Missed it. It went under the couch.";snd("tick");face("shock",300)}count();d.at(ok?330:480,()=>dot(n+1))};
  b.classList.add("dot");let done=false;d.press=j=>{if(done)return;done=true;end(j===i)};d.at(d.h.ms,()=>{if(done)return;done=true;end(false)});
}
function flash(i,ms){const d=drill,b=d.pad[i];b.classList.add("lit");A.FX.tone(TONE[i],Math.min(.3,ms/1000),{type:"triangle",vol:.22});d.at(ms*.7,()=>b.classList.remove("lit"))}
function lights(n){
  const d=drill;if(n>=d.h.n)return finish(d.hits/d.h.n);const seq=[];while(seq.length<d.h.len+n)seq.push(Math.random()*4|0);let j=0;d.press=null;d.note.textContent="Watch.";face("think");
  seq.forEach((i,q)=>d.at(450+q*d.h.ms,()=>flash(i,d.h.ms)));
  d.at(450+seq.length*d.h.ms,()=>{d.note.textContent="Your turn. "+seq.length+" in a row.";face("point");d.press=i=>{flash(i,260);buzz(15);if(i===seq[j]){if(++j===seq.length){d.press=null;d.hits++;count();d.note.textContent="That's it.";face("win");d.at(750,()=>lights(n+1))}return}
    d.press=null;if(!miss()){d.note.textContent="Not quite. It was "+["up","left","right","down"][seq[j]]+".";face("shock");snd("tick")}count();d.at(1100,()=>lights(n+1))}});
}
function vase(){
  const d=drill,s=mk("div","sh-shelf"),v=mk("div","sh-vase"),t=mk("div","sh-track"),z=mk("i","zone"),m=mk("i","mark"),b=btn("sh-hold","Steady!",null);z.style.width=d.h.zone*100+"%";z.style.left=50-d.h.zone*50+"%";t.append(z,m);v.innerHTML='<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M22 6H38L36 22Q54 34 50 58Q47 82 30 84T10 58Q6 34 24 22Z" fill="#38c6d9" stroke="#120b2c" stroke-width="5" stroke-linejoin="round"/><path d="M10 46Q30 58 50 46M11 60Q30 72 49 60" fill="none" stroke="#ffd23a" stroke-width="5"/></svg>';
  b.onpointerdown=e=>{e.preventDefault();press(0)};b.onclick=e=>{if(!e.detail)press(0)};s.append(v,d.cat);d.mid.append(s,t,b);Object.assign(d,{v,m});b.focus({preventScroll:true});
}
function wobble(n){
  const d=drill;if(n>=d.h.n)return finish(d.hits/d.h.n);let go=true;const t0=performance.now()+Math.random()*400,ms=d.h.ms*(1-n*.04);d.v.className="sh-vase";d.note.textContent=n?"Again.":HOW.poise;let x=0;
  const f=t=>{if(!go||drill!==d||!d.on)return;x=Math.sin((t-t0)/ms*Math.PI*2+n);d.m.style.left=50+x*48+"%";d.v.style.transform=`rotate(${x*26}deg)`;requestAnimationFrame(f)};requestAnimationFrame(f);
  d.press=()=>{go=false;d.press=null;if(Math.abs(x)*.48<=d.h.zone/2+.012){d.hits++;d.v.style.transform="rotate(0deg)";d.note.textContent=pick(["Steady.","She caught it with her tail.","Not a scratch."]);face("win",600);snd("pop");buzz(20)}else if(!miss()){d.v.classList.add("fall");d.note.textContent="Crash. She's looking at somebody else.";face("lose",700);snd("thud");buzz([60,30,60])}count();d.at(950,()=>wobble(n+1))};
}
function finish(score){
  const d=drill;d.press=null;d.wait=true;d.mid.textContent="";d.note.textContent="";d.tally.textContent=d.hits+" of "+d.h.n;d.cat.className="sh-pup big";d.cat.src=pose(score>=.8?"win":"lose");d.sum=mk("p","sh-sum",score>=.8?"She's a natural.":"She'll say she wasn't trying.");
  const r=mk("div","sh-two"),again=btn("btn-big","Train again",()=>{const k=d.k;stop();begin(k)}),back=btn("btn-big","Back to her room",()=>stop());d.again=again;again.hidden=true;r.append(again,back);d.mid.append(d.cat,d.sum,mk("p","sh-got"),r);d.head=true;d.o.querySelector("header button").hidden=true;back.focus({preventScroll:true});den.send({do:"done",id:d.k,s:Math.round(score*100)/100});
}
function result(e){const d=drill;d.wait=false;d.mid.querySelector(".sh-got").textContent=gains(e);d.sum.textContent=lineOf(e);snd(e.good?"join":"pop");if(V.e){d.again.hidden=false;if(!d.again.nextSibling||document.activeElement===d.again.nextSibling)d.again.focus({preventScroll:true})}}
function stop(quit){const d=drill;if(!d)return;const over=d.head;d.on=false;d.T.forEach(clearTimeout);d.o.remove();drill=null;if(quit&&!over&&den&&den.send)den.send({do:"quit"});if(den&&den.d.open){seen="";draw();const b=den.d.querySelector(`[data-f="train-${d.k}"]`);if(b)b.focus({preventScroll:true})}}
/* arrows play the training, and walk between the buttons everywhere else, so a TV remote is enough */
function keys(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(drill&&drill.press&&drill.pad&&e.key in ARROW){e.preventDefault();if(!e.repeat)press(ARROW[e.key]);return}
  if(!(e.key in ARROW))return;const l=[...den.d.querySelectorAll(drill?".sh-drill button":"button")].filter(b=>!b.disabled&&!b.hidden&&b.offsetParent),i=l.indexOf(document.activeElement),b=l[(i+(e.key==="ArrowRight"||e.key==="ArrowDown"?1:-1)+l.length)%l.length];if(b){b.focus();b.scrollIntoView({block:"nearest"});e.preventDefault()}
}

/* ---------- on a phone in the room ---------- */
/* a game or its practice round needs the whole phone */
function away(){if(den&&!den.home)den.d.close()}
function phone(v,s,pid,send){
  const old=v.querySelector(".sh-panel"),x=s.sahab;
  if(!x){if(old)old.remove();return away()}
  if(den&&!den.home){V=x;draw()}
  const box=mk("div","panel sh-panel"),i=mk("img"),t=mk("div"),w=Object.keys(K.NEEDS).filter(k=>x.n[k]<40).sort((a,b)=>x.n[a]-x.n[b])[0],e=x.ev;i.src=pose(w?"face-think":"face-idle");i.alt="";
  t.append(mk("h3","","Sahab, level "+x.l),mk("p","sub",s.phase==="result"&&e&&e.k==="round"?"She got "+many(e.tr,"treat")+" out of that game.":waiting(x)?{v:"Somebody came to see her.",g:"There's a gift to open.",b:"Her box is ready to open."}[x.v.length?"v":x.gr?"g":"b"]:w?SAY.low[w]:x.e?"She's ready to train.":"She's in a good mood. Nobody say it out loud."));
  const b=btn("btn-felt","Take care of her",()=>show({v:x,pid,send}));box.append(i,t,b);if(old)old.replaceWith(box);else v.append(box);
}
setInterval(()=>{if(plate&&!den)cockpit()},60000);
return {init(a){A=a;const b=document.getElementById("sahabBtn");if(b)b.onclick=open},open,tag,round,take,pub,phone,away,ready:()=>!!A,_:{load,keep,view,show,drill:()=>drill,den:()=>den}};
})();
