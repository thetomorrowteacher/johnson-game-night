/* Run It Back (id "runback"): the whole crew runs the same side-scrolling stage on the TV, and every phone is a controller.
   games/run-stages.js and games/run-more.js hold the thirty-two stages, games/run-parts.js what they are built from, games/run-sim.js the rules, games/run-cpu.js the computer players, games/run-worlds.js the looks
   and games/run3d.js draws it all, with games/run-parts3d.js for the traps, doors and chases. link.js carries button presses straight from phone to TV.
   A press says the whole state of the pad: how far left or right, is Jump down, and how many times Jump and the power have been pressed,
   so a lost message never loses a jump. */
(function(){
"use strict";
const ID="runback",SIM=window.GN_RUN,ST=window.GN_STAGES,CPU=window.GN_RUNCPU,POWERS=SIM.POWERS,MV=window.GN_MOVES,OWN={ennis:"build",coral:"shield",essence:"smash",eden:"ball"};
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),sum=(x,k)=>x.order.reduce((a,p)=>a+(x[k][p]||0),0);
/* what the family keeps between nights lives in save.js. Magnet Pull used to be kept on its own, so look there too */
const SV=()=>window.GN_SAVE,hasMagnet=()=>{if(SV()&&SV().get(ID,{}).magnet)return true;try{return localStorage.getItem("flaudjer:rb:magnet")==="1"}catch(e){return false}};
/* upgrades people earn by playing (upgrades.js): this game's own five */
const UPS=[
  {id:"runback-double",icon:"⇈",name:"Second Wind",say:"Run It Back: tap Jump again in the air",max:1},
  {id:"runback-tough",icon:"⛨",name:"Thick Skin",say:"Run It Back: shrug off a hit in every part of a stage",max:2},
  {id:"runback-quick",icon:"⚡",name:"Quick Hands",say:"Run It Back: your power comes back faster",max:3},
  {id:"runback-pop",icon:"◌",name:"Pop Out",say:"Run It Back: your bubble pops sooner",max:2},
  {id:"runback-cat",icon:"★",name:"Good Cat",say:"Run It Back: Sahab brings stars more often",max:2}],up=id=>window.GN_UP&&GN_UP.ready()?id:null;
const upsOf=ids=>{const o={};if(up(1))ids.forEach(p=>{const w=K.H.roster.find(q=>q.pid===p);if(!w||w.cpu)return;UPS.forEach(u=>{const n=GN_UP.has(p,u.id);if(n)(o[p]=o[p]||{})[u.id.slice(8)]=n})});return o};
/* the thing everybody carries (gear.js). Settled when the run starts */
const GEAR=()=>window.GN_GEAR&&GN_GEAR.ready()?GN_GEAR:null,toolsOf=ids=>GEAR()?Object.fromEntries(ids.map(p=>[p,GEAR().tool(p,"act")])):{};
const clock=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,goAt=0,heard={},wire=null,ui=null,fxAt={};
function cfgRows(box,c,set,segRow){
  box.append(segRow("How tough",[["regular","Regular"],["chill","Chill"]],c.tough,set("tough"),c.tough==="regular"?"Getting hit costs records. If everybody's down at once, it's back to the last gate, and you get three chances. Every third gate and every golden tape gives one back.":"For little ones: slower bots, slower traps, you bounce right back, and every gate fills your three chances up again."))}
/* golden tapes: three are hidden in every stage, and the ones you found stay found */
const tapeWord=n=>n+(n===1?" golden tape":" golden tapes"),tapesOf=id=>((SV()&&SV().get(ID,{}).tapes)||{})[id]||[],tapeCount=id=>tapesOf(id).filter(Boolean).length;
const stageNo=id=>ST.LIST.findIndex(s=>s.id===id),stageOf=x=>ST.get(x&&x.stage);
async function deal(ids){
  const order=K.shuffle(ids),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  const c=K.cfg(ID),q=K.H.level&&K.H.level.set&&K.H.level.set.stage||c.stage,stage=stageNo(q)>=0?q:ST.LIST[0].id,lives=GN_TOUR.left(ID);
  K.H.round=r.round;stop();const keys=Object.keys(POWERS),x=K.H.ext={stage,lives,max:Math.max(lives,GN_TOUR.full()),ups:upsOf(order),order,power:{},ready:{},st:{},rec:{},bops:{},saves:{},chill:c.tough!=="regular",col:colours(order),magnet:hasMagnet(),clear:false,time:0,wipes:0};
  order.forEach((p,i)=>{x.power[p]=OWN[K.avOf(p).av]||keys[i%4];x.st[p]=i<SIM.CAP?"on":"bench";x.rec[p]=x.bops[p]=x.saves[p]=0});
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
/* everybody's own colour, on the TV and on their phone. When two people picked the same face, the second one gets a colour nobody has */
const SPARE=["#ff7a1a","#12b5c9","#ff5fa8","#8a5cff","#7ac70c","#ffffff","#b8743a","#ff4d4d","#00d1a0","#ffd9a0"];
function colours(ids){const o={},taken=new Set();ids.forEach(p=>{const c=window.GN_AV.color(avId(p));if(!taken.has(c)){taken.add(c);o[p]=c}});ids.forEach(p=>{if(!o[p]){const c=SPARE.find(q=>!taken.has(q))||"#ffffff";taken.add(c);o[p]=c}});return o}
const avId=p=>window.GN_AV.norm(K.avOf(p).av,K.nameOf(p)),colOf=p=>(X().col||{})[p]||window.GN_AV.color(avId(p));
/* ink or white, whichever reads better on that colour */
const inkOn=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.04?v/12.92:Math.pow((v+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return (l+.05)/.055>1.05/(l+.05)?"#15130e":"#ffffff"};
let back=null;
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="gear"&&K.H.phase==="gear"&&POWERS[p.power]){x.power[p.pid]=p.power;if(!x.ready[p.pid])K.FX.play("pop");x.ready[p.pid]=1;tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.players[pid]||typeof t!=="string")return;const [a,h,j,p,g=0,s=0]=t.split("|").map(Number);if(![a,h,j,p,g,s].every(Number.isFinite))return;
  if(!heard[pid]){const m=S.players[pid];m.sj=j;m.sp=p;m.sg=g;m.ss=s}
  heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,a)),h:h?1:0,j,p,g,s});
}
function begin(){if(X()&&K.H.phase==="gear")K.setPhase("run")}
/* a run starts when its phase does: a new world, then 3, 2, 1 once the cut scene is over */
function setup(){
  const x=X(),k=K.H.round+"."+K.H.code;if(simKey===k&&S)return;simKey=k;heard={};cut={until:0,last:-1e9,seen:{}};news={};vents=[];steps={};hush();
  S=SIM.make({order:x.order,power:x.power,tool:toolsOf(x.order),move:Object.fromEntries(x.order.map(p=>[p,avId(p)])),stage:x.stage,chill:x.chill,magnet:x.magnet,lives:x.max,ups:x.ups});S.lives=x.lives;S.cpus={};K.H.roster.forEach(p=>{if(p.cpu)S.cpus[p.pid]=1});tip={t:0,s:""};if(back){S.load(back);back=null}goAt=0;acc=0;
  if(view)view.start(S,infos());cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
const infos=()=>Object.fromEntries(X().order.map(p=>{const av=avId(p),color=colOf(p);return [p,{av,name:K.nameOf(p),color,ink:inkOn(color),fam:window.GN_AV.isFamily(av)}]}));
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey="";hush()}
function big(t,ms){if(!ui||!ui.big)return;ui.big.textContent=t;ui.big.classList.remove("in");void ui.big.offsetWidth;ui.big.classList.add("in");clearTimeout(ui.bt);ui.bt=setTimeout(()=>ui.big.classList.remove("in"),ms||900)}
/* ---------- the close-up when somebody uses their special move ----------
   Everything stops, the camera leans in, and they get a band in their own colour with the name of the move and what they say.
   The first time somebody uses theirs in a stage it's a second and a half, after that it's short. When two come close together the second one doesn't stop the game. */
let cut={until:0,last:-1e9,seen:{}},news={};
function closeUp(pid,now){
  const m=S.players[pid].move,first=!cut.seen[pid],stop=now-cut.last>3500,ms=first?1500:850;cut.seen[pid]=1;
  if(stop){cut.until=now+ms;cut.last=now+ms;if(view)view.focus(pid)}
  card({pic:K.pic(pid,m.art,"xl full"),over:K.nameOf(pid),title:m.name,sub:"\u201c"+m.cry+"\u201d",c:colOf(pid),cls:stop?"":"quick"},stop?ms:1300);
  rec("shock",.5,.8);rec("chime",.45,1.1,{delay:.12});K.FX.play("whoosh");
}
/* Sahab's changes get a small card in the corner the first time each one comes up in a stage. After that only the sound, so she doesn't pull eyes off the run */
function catCard(id){const f=MV.form(id);if(!f)return;const first=!cut.seen["cat-"+id];cut.seen["cat-"+id]=1;if(first)card({pic:window.GN_AV.el("sahab",f.art,"xl full"),over:"Sahab changed!",title:f.name,sub:f.say,c:f.c,cls:"cat soft"},2000);rec("chime",first?.5:.3,1.35);K.FX.play("solve")}
function card(o,ms){
  if(!ui||!ui.cut)return;const b=ui.cut;clearTimeout(ui.ct);b.className="rb-cut "+o.cls;b.style.setProperty("--c",o.c);b.style.setProperty("--t",inkOn(o.c));b.style.setProperty("--ms",ms+"ms");
  b.replaceChildren(el("i"),el("div",{class:"rb-cutpic"},o.pic),el("div",{class:"rb-cuttx"},el("small",{text:o.over}),el("b",{text:o.title}),el("span",{text:o.sub})));void b.offsetWidth;b.classList.add("in");ui.ct=setTimeout(()=>{b.classList.remove("in")},ms);
}
/* something a phone should be able to feel: h hit, k shrugged it off, r record, s bot, b boss hit, B the boss is here, w boss beaten, y special move ready, x special move, p out of the bubble */
function feelIt(pid,k){const n=news[pid]||(news[pid]=[0,""]);n[0]++;n[1]=(n[1]+k).slice(-4);if(k!=="r")postAt=0}
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="run"){raf=0;hush();return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;
  const busy=K.CINE.playing();
  if(!goAt&&!busy&&view&&view.el.isConnected){goAt=now+2400;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S){big(String(n),650);K.FX.play("tick")}},i*800))}
  if(goAt&&goAt!==1&&now>=goAt){goAt=1;big("GO!",900);K.FX.play("whistle")}
  if(goAt===1&&!busy){
    for(const p in heard){const quiet=now-heard[p],i=S.players[p].in;if((i.x||i.h)&&quiet>(wire&&wire.up(p)?700:2600))S.input(p,{x:0,h:0,j:i.j,p:i.p,g:i.g,s:i.s})}
    if(now<cut.until)acc=0;else{if(cut.until){cut.until=0;if(view)view.focus(null)}acc+=dt}
    while(acc>=1/60){acc-=1/60;for(const p in S.cpus)S.input(p,CPU.think(S,p));S.step(1/60);if(S.ev.some(e=>e[0]==="special")){acc=0;break}}
    events(now);feet(now);if(S.over&&!S.overAt)S.overAt=now;
  }
  /* draw between the last two steps, so the picture glides at any refresh rate */
  if(view){const undo=goAt===1&&!S.over?S.blend(Math.min(1,acc*60)):null;view.draw(S,dt);if(undo)undo()}
  if(now-hudAt>200){hudAt=now;hud();room()}
  if(now-postAt>180){postAt=now;push()}
  if(S&&S.done)finish(true);else if(S&&S.overAt&&now-S.overAt>1900)finish(false);
}
/* what each phone needs to know, several times a second when the straight line is open */
function push(){
  const x=X();let news=0;S.order.forEach(p=>{const m=S.players[p];if(wire)wire.post(p,JSON.stringify([m.st,+m.cd.toFixed(1),m.cd0||1,m.rec,S.boost>0?1:0,m.g,+m.mt.toFixed(2),...(news[p]||[0,""])]));if(x.st[p]!==m.st){x.st[p]=m.st;news=1}x.rec[p]=m.rec;x.bops[p]=m.bops;x.saves[p]=m.saves});
  x.time=S.t;x.wipes=S.wipes;if(x.lives!==S.lives){x.lives=S.lives;news=1}if(news)tell();
}
/* ---------- what it sounds like. Recordings from sfx/run.mp3 (see sfx.js), and the small built-in sounds until those have loaded ---------- */
const LOUD={jump:"hop",double:"hop",stomp:"stomp",break:"crunch",rec:"record",spring:"boing",hurt:"ouch",fall:"ouch",tough:"popb",save:"popb",pop:"popb",slam:"slam",power:"zap",boost:"solve",star:"accept",bounce:"dribble",bosshit:"crunch",spit:"thud",gate:"join",drum:"boing",crumble:"crunch",ready:"accept",nine:"popb",unform:"swoosh",tink:"popb",wave:"thud",beam:"zap",blink:"popb",aim:"tick",tag:"join",hot:"accept",lamp:"accept",open:"solve",shut:"slam",tape:"solve",crack:"popb",chase:"slam",crash:"crunch",rise:"buzzer",shoot:"thud"};
/* each world: [the sound of the place, how loud, what it's like underfoot, what comes out of its vents, what its springs sound like] */
const FEEL={yard:["engine-hum-loop",.1,"metal","steam"],bluff:["run-roof",.34,"wood","steam"],cay:["run-beach",.4,"sand","steam","drum"],europa:["run-ice",.36,"ice","steam"],kesh:["wind-loop",.13,"sand","steam"],polly:["run-jungle",.36,"sand","geyser"],io:["run-kitchen",.3,"metal","fire"],cloud:["wind-loop",.17,"sand","steam"],console:["run-computer",.3,"metal","steam"],vault:["cockpit-loop",.42,"metal","steam"],
  train:["run-train",.36,"wood","steam"],deep:["run-deep",.42,"sand","geyser","geyser"],sugar:["run-candy",.3,"sand","geyser"],juke:["run-swamp",.38,"wood","steam"],tock:["run-clock",.32,"metal","steam"],lagos:["engine-hum-loop",.12,"metal","steam"]};
const feel=()=>FEEL[S.stage.side||S.stage.id]||FEEL.yard,rec=(n,vol,rate,o)=>!!(window.GN_FX&&GN_FX.rec&&GN_FX.rec(n,Object.assign({vol,rate:rate||1},o))),wob=k=>1+(Math.random()-.5)*(k||.12);
let bed=null,talkAt=0,vents=[],steps={},stepAt=0;
function hush(){if(bed){bed.stop();bed=null}}
/* the world's own background, a little lower while the boss is up */
function room(){if(!S||!window.GN_FX||!GN_FX.loop)return;const f=feel();if(!bed)bed=GN_FX.loop(f[0]);if(bed)bed.vol(GN_FX.isOn()&&!document.hidden?f[1]*(S.boss?.6:1):0)}
/* every boss has a voice: when it shows up, now and then before a move, when it's hit, and one last time */
const voice=(vol,rate,o)=>rec("v-"+(({danfo:"conductor"})[S.stage.boss.id]||S.stage.boss.id),vol,(rate||1)*(S.stage.boss.id==="danfo"?.8:1),o);
const HEAR={
  jump:()=>rec("jump",.13,wob()),double:()=>rec("jump",.2,1.35),land:()=>rec("land",.2,wob()),
  drum:()=>rec(feel()[4]||"bounce",.5,wob(.08)),spring:()=>rec("bounce",.5,1),crumble:()=>rec("crumble",.4,wob()),tough:()=>rec("shield",.4,1.4),boost:()=>rec("chime",.5),star:()=>rec("chime",.3,1.25),
  power:pid=>pid&&S.players[pid]&&S.players[pid].power==="shield"&&rec("shield",.45),blink:()=>rec("glitch-warble",.3),wave:()=>rec("shock",.3,wob()),spit:()=>rec("thud",.35,1.4),
  ready:()=>rec("chime",.35,1.5),nine:()=>rec("shield",.45,1.5),
  gear:pid=>rec(S.players[pid]&&S.players[pid].tool==="shield"?"shield":"chime",.4,1.2),
  slam:pid=>pid?0:rec("thud",.75,wob(.08)),aim:()=>rec("warn",.35),hot:()=>rec("chime",.4,.8),
  /* doors, lamps, rooms, and what chases you */
  lamp:()=>rec("chime",.4,1.5),open:()=>rec("chime",.5,1),shut:()=>rec("thud",.8,.8),warp:()=>rec("glitch-warble",.25,wob()),crack:()=>rec("shield",.4,1.2),tape:()=>rec("chime",.6,1.3),shake:()=>rec("warn",.2,1.3),shatter:()=>rec("crumble",.35,wob()),rev:()=>rec("warn",.3,.8),shoot:()=>rec("thud",.3,1.5),chase:()=>rec("collapse",.5,1.1),crash:()=>rec("collapse",.7,.9),rise:()=>rec("warn",.5,.7),press:()=>rec("thud",.45,.9),
  bosshit:()=>{voice(.4,1.3,{len:.5});return 0}
};
function sound(k,x,y,pid,now){
  if(k==="move"){if(["aim","hop","slam","dive","dig","digup"].includes(pid))rec("warn",.35);if(now-talkAt>4200){talkAt=now;voice(.4,wob(.16),{delay:.1})}return}
  if(k==="boss"){talkAt=now+1500;voice(.75,1,{delay:.9})}else if(k==="bossdown"){voice(.6,.7);rec("collapse",.7,1,{delay:.35})}
  if(!LOUD[k]&&!HEAR[k]||now-(fxAt[k]||0)<55)return;fxAt[k]=now;if(HEAR[k]&&HEAR[k](pid)||!LOUD[k])return;K.FX.play(LOUD[k]);
}
/* footsteps for whoever is running, kept low, and the vents that are on screen */
function feet(now){
  if(!S)return;const f=feel();
  S.order.forEach(p=>{const m=S.players[p],n=Math.floor(m.run/1.9);if(steps[p]===n)return;steps[p]=n;if(m.st!=="on"||!m.on||Math.abs(m.vx)<2||now-stepAt<95)return;stepAt=now;const q=m.on;rec("step-"+(q.ice?"ice":q.k==="belt"||q.k==="mover"||q.k==="board"||q.k==="step"?"metal":f[2]),.09,wob(.2))});
  S.L.jets.forEach((j,i)=>{const on=SIM.jetAt(j,S.t)===2,d=Math.abs(j.x-S.cam.x);if(on&&!vents[i]&&d<S.cam.hw+1)rec(f[3],.26*(1-d/(S.cam.hw+1)*.6),wob());vents[i]=on});
}
function events(now){
  const list=S.ev.splice(0);
  for(const [k,x,y,pid] of list){
    sound(k,x,y,pid,now);
    if(view){if(k==="rec")view.burst(x,y,["#ffd23a","#fff"],5,3);else if(k==="break"||k==="stomp")view.burst(x,y,["#e8803a","#c9d0e8","#ffd23a"],9,5);else if(k==="crumble")view.burst(x,y,["#c98a5a","#ffd0a0"],8,3);else if(k==="hurt"||k==="save"||k==="pop")view.burst(x,y+.8,["#9fe6ff","#fff"],8,4);else if(k==="slam")view.burst(x,y+.1,["#ffffff","#ffe9b0"],14,6);else if(k==="bosshit")view.burst(x,y,["#fff","#ffd23a","#ff8a4a"],16,7);else if(k==="land")view.burst(x,y,["#aab6e0"],3,1.500);else if(k==="tape")view.burst(x,y,["#ffd23a","#fff6b0","#ffffff"],22,6);else if(k==="lamp")view.burst(x,y+1,["#7dff8a","#ffffff"],8,3);else if(k==="crack")view.burst(x,y,["#c9d0e8","#ffffff"],10,5);else if(k==="warp")view.burst(x,y,["#c08bff","#ffffff"],8,4);else if(k==="shatter"||k==="crash")view.burst(x,y+.4,["#c9d0e8","#ffd0a0"],k==="crash"?26:8,k==="crash"?8:4);else if(k==="boost")view.burst(x,y,["#ffd23a","#fff6b0"],18,6)}
    if(S.players[pid]){const f=k==="hurt"||k==="fall"?"h":k==="tough"||k==="nine"?"k":k==="rec"||k==="tape"?"r":k==="stomp"||k==="break"?"s":k==="bosshit"?"b":k==="ready"?"y":k==="special"?"x":"";if(f)feelIt(pid,f)}
    else if(k==="boss"||k==="bossdown")S.order.forEach(p=>feelIt(p,k==="boss"?"B":"w"));
    if(k==="special")closeUp(pid,now);
    else if(k==="form")catCard(pid);
    else if(k==="ready"){if(view)view.burst(x,y+1,[colOf(pid),"#fff"],8,4)}
    else if(k==="nine"){if(view)view.burst(x,y,["#fff0a8","#fff"],10,5)}
    else if(k==="unform"){if(view)view.burst(x,y+.8,["#ffffff","#c9d0e8"],8,3)}
    else if(k==="gate"){big("Gate "+S.gate,1100);K.cue("reward","accept")}
    else if(k==="shut"){big("Break every bot!",1200);K.cue("danger","buzzer")}
    else if(k==="open"){if(view)view.burst(x,y,["#7dff8a","#fff"],14,5)}
    else if(k==="chase")big("Run!",1300);
    else if(k==="rise")big("Climb!",1300);
    else if(k==="tape"){const n=S.tapes.filter(q=>q.by).length;big(n>2?"All three golden tapes!":"Golden tape!",1300)}
    else if(k==="tag")big("Tag! "+K.nameOf(pid)+"'s in",1000);
    else if(k==="tough"){if(view)view.burst(x,y,["#ffd23a","#fff"],10,5)}
    else if(k==="gear"){if(view)view.burst(x,y,["#7df0ff","#c08bff","#fff"],14,6);const c=ui&&ui.chips&&ui.chips[pid];if(c&&c.g){c.g.classList.remove("go");void c.g.offsetWidth;c.g.classList.add("go")}}
    else if(k==="double"){if(view)view.burst(x,y,["#9fe6ff","#fff"],6,3)}
    else if(k==="wipe")big(S.lives===1?"Last chance!":S.lives+" chances left",1400);
    else if(k==="heart"){big("One chance back",1100);K.FX.play("accept")}
    else if(k==="over"){big("Out of chances",1900);K.cue("lose","buzzer")}
    else if(k==="boss"){big(S.stage.boss.name,2200);K.cue("danger","buzzer");K.Music.sync()}
    else if(k==="bossdown"){K.cue("win","win");big(S.stage.boss.name+" is done!",2600);K.FX.confetti(140)}
  }
}
function finish(clear){
  const x=X();if(!x||K.H.phase!=="run")return;if(S)push();x.clear=!!clear;if(S&&S.tapes.some(q=>q.by)){const a=S.tapes.map(q=>q.by?1:0);x.tapes=a.reduce((n,v)=>n+v,0);if(SV())SV().patch(ID,d=>{const t=d.tapes=d.tapes||{},o=t[x.stage]||[];t[x.stage]=a.map((v,i)=>v||o[i]?1:0)})}x.gate=S?S.gate:0;const rp={},best=(k,n)=>{const m=Math.max(...x.order.map(p=>x[k][p]));if(m>0)x.order.filter(p=>x[k][p]===m).forEach(p=>{rp[p]=(rp[p]||0)+n})};
  if(clear){x.order.forEach(p=>{rp[p]=3});if(!x.magnet){if(SV())SV().patch(ID,d=>{d.magnet=true});x.won=1}if(SV()){const b=SV().beat(ID,x.stage),was=b&&b.best;if(SV().best(ID,x.stage,sum(x,"rec"))&&was)x.top=1}}
  best("rec",2);best("saves",1);best("bops",1);
  cancelAnimationFrame(raf);raf=0;hush();K.addScores(rp);K.H.reveal={rp};K.setPhase("result");if(clear)K.FX.confetti(180);
}
const after=x=>(x.top?"That's the most records we've ever brought home from here. ":"")+(stageOf(x).boss.id==="mane"?"Every record is on its way home.":"");
const rank=x=>x.order.slice().sort((a,b)=>x.rec[b]-x.rec[a]||x.bops[b]-x.bops[a]);
function pub(){const x=X();if(!x)return null;return {order:x.order,power:x.power,ready:x.ready,st:x.st,rec:K.H.phase==="result"?x.rec:null,bops:K.H.phase==="result"?x.bops:null,saves:K.H.phase==="result"?x.saves:null,clear:x.clear,won:x.won||0,chill:x.chill,stage:x.stage,col:x.col||{},lives:x.lives,ups:x.ups||{}}}

/* one short tip at a time, for a few seconds, then the top of the screen goes quiet again */
const BOSSTIP={stuck:"Now! Jump on it!",hot:"Now! Go for the head!",aim:"Watch the red ring, then move.",hop:"Watch the red ring, then move.",slam:"Watch the red ring, then move.",roll:"Jump what comes rolling.",waves:"Jump the waves.",pull:"Run left! Don't get pulled in.",heat:"It's wearing out. Get close.",rain:"Stay out of the red rings.",low:"Jump!",high:"Stay low!",charge:"Here it comes. Jump over!",dive:"Duck to a side, or jump it.",tired:"It's coming down. Get ready.",dig:"It's under you. Keep moving.",digup:"It's under you. Keep moving.",blink:"Only one is real. The fakes shimmer.",gust:"Lean into the wind."};
let tip={t:0,s:""};
function tipNow(f){
  const b=S.boss;if(b)return BOSSTIP[b.mode]||"";
  const h=f&&S.L.hints.filter(q=>f.x>=q[0]&&f.x<q[0]+14).pop(),s=h?h[1]:"gate"+S.gate;
  if(tip.s!==s){tip={s,t:S.t}}
  return S.t-tip.t<6.5?h?h[1]:S.gate===0?S.stage.tips[0]:S.gate===S.L.gates.length-1?S.stage.tips[1]:"":"";
}
function hud(){
  const x=X();if(!ui||!ui.bar||!ui.bar.isConnected||!S)return;const f=S.front(),end=S.A.a,b=S.boss;
  ui.zone.textContent=b?S.stage.boss.name:ST.zone(S.stage,S.gate);ui.tip.textContent=tipNow(f);
  /* the bar at the top of the page already shows the hearts, unless the game fills the screen */
  const top=document.getElementById("tourHud");ui.lives.hidden=!!(top&&top.offsetParent);
  if(ui.lv!==S.lives){ui.lv=S.lives;ui.lives.textContent="♥".repeat(Math.max(0,S.lives))+"♡".repeat(Math.max(0,S.max-Math.max(0,S.lives)));ui.lives.setAttribute("aria-label",S.lives+" chances left")}
  ui.bar.hidden=!!b;ui.boss.hidden=!b;
  if(b)ui.hp.style.width=Math.max(0,b.hp/b.max*100)+"%";else{if(f)ui.fill.style.width=Math.min(100,Math.max(0,f.x/end*100))+"%"}
  const tot=S.order.reduce((a,p)=>a+S.players[p].rec,0);ui.tot.textContent=tot+(tot===1?" record":" records")+" · "+(S.tapes.some(q=>q.by)?tapeWord(S.tapes.filter(q=>q.by).length)+" · ":"")+clock(S.t);
  S.order.forEach(p=>{const c=ui.chips[p],m=S.players[p];if(!c)return;c.n.textContent=m.rec;if(c.g)c.g.classList.toggle("used",!m.g);const full=m.mt>=1;c.m.style.width=Math.round(m.mt*100)+"%";c.d.classList.toggle("full",full);if(c.st!==m.st){c.st=m.st;c.d.className="rb-chip "+m.st+(full?" full":"");c.s.textContent=m.st==="bub"?"In a bubble":m.st==="bench"?"Up next":""}});
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="gear"){
    const n=x.order.filter(p=>x.ready[p]).length;
    main.append(el("p",{class:"eyebrow",text:"Stage "+(stageNo(x.stage)+1)+" of "+ST.LIST.length+" · "+stageOf(x).name}),el("p",{class:"big-msg",text:"Pick your power"}),el("p",{class:"sub",text:"Everybody gets one. Choose it on your phone."}),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const q=POWERS[x.power[p]],d=el("div",{class:x.ready[p]?"on":""},K.pic(p,x.ready[p]?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:x.ready[p]?q.name:"Choosing…"}),GEAR()?GEAR().chip(p,"act"):null);d.style.setProperty("--p",q.c);return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Let's run",onclick:begin}));
    if(window.GN_RUN3D&&!view&&!noView)GN_RUN3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()});
    side.append(el("div",{class:"panel"},el("h3",{text:"How it goes"}),el("ul",{class:"turn-log"},...["Everybody runs together. Fall behind and you ride in a bubble.","Touch a teammate's bubble to pop them out.","Everybody has a special move. Records, bots and rescues fill it up.",x.max+" chances. You lose one when everybody's in a bubble at once. Golden tapes give one back.",x.order.length>SIM.CAP?"Eight run at a time. The rest tag in when somebody gets bubbled, and at every gate.":"Sahab runs with you. That cat is a springboard and a hoverboard.",tapeCount(x.stage)>=3?"You found all three golden tapes here.":"Three golden tapes are hidden in here. You have "+tapeCount(x.stage)+".",x.magnet?"You won Magnet Pull last time: records fly to you.":"Beat "+stageOf(x).boss.name+" to win Magnet Pull for the next run."].map(t=>el("li",{text:t})))));return;
  }
  if(ph==="run"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Run It Back needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>finish(false)}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Building "+stageOf(x).name+"…"}));GN_RUN3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()});return}
    ui={chips:{}};ui.zone=el("b");ui.tip=el("span");ui.fill=el("u");ui.hp=el("u");ui.tot=el("b");ui.lives=el("b",{class:"rb-lives",role:"img"});ui.big=el("div",{class:"rb-big","aria-live":"polite"});ui.cut=el("div",{class:"rb-cut","aria-live":"polite"});
    const L=stageOf(x).L;ui.bar=el("i",{class:"ck-bar rb-bar"},ui.fill,...L.gates.slice(1).map(g=>{const d=el("em");d.style.left=g/L.arena.a*100+"%";return d}));ui.boss=el("i",{class:"ck-bar rb-hp"},ui.hp);
    const chips=el("div",{class:"rb-chips"},...x.order.map(p=>{const n=el("b",{text:"0"}),s=el("small"),m=el("u"),g=GEAR()?GEAR().chip(p,"act"):null,d=el("span",{class:"rb-chip"},K.pic(p,"idle","sm"),el("span",{text:K.nameOf(p)}),n,g,s,el("i",{class:"rb-meter"},m));d.style.setProperty("--c",colOf(p));ui.chips[p]={d,n,s,g,m,st:""};return d}));
    main.append(el("div",{class:"rpg-stage bk"},el("div",{class:"bk-hud"},el("div",{class:"bk-title"},ui.zone,ui.tip),el("div",{class:"bk-title rb-mid"},ui.bar,ui.boss,el("div",{class:"rb-line"},ui.lives,ui.tot))),view.el,el("div",{class:"rpg-foot"},chips,el("button",{class:"btn-chalk btn-small",text:"End the run",onclick:()=>finish(false)}))));
    view.el.querySelectorAll(".rb-big,.rb-cut").forEach(n=>n.remove());view.el.append(ui.cut,ui.big);setup();hud();return;
  }
  if(ph==="result"){
    const r=rank(x);
    main.append(el("p",{class:"verdict win",text:x.clear?stageOf(x).boss.name+" is done!":x.lives<=0?"Out of chances":"Good run, crew"}),el("p",{class:"sub",text:x.clear?"You cleared "+stageOf(x).name+" in "+clock(x.time)+" with "+sum(x,"rec")+" records. "+after(x):"You got "+sum(x,"rec")+" records and made it to gate "+(x.gate||0)+" of "+stageOf(x).name+"."}));
    if(x.tapes)main.append(el("p",{class:"sub",text:"You found "+tapeWord(x.tapes)+". "+(tapeCount(x.stage)>=3?"That's all three in "+stageOf(x).name+"!":"There are three in every stage.")}));
    if(x.won)main.append(el("p",{class:"rb-prize"},el("b",{text:"New power: Magnet Pull."}),document.createTextNode(" From now on, records near you fly right to you.")));
    main.append(el("div",{class:"bk-faces"},...r.slice(0,6).map(p=>K.pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Finish the run: +3 for everybody. Most records: +2. Most rescues: +1. Most bots: +1."}));main.append(sb);K.resultFooter(main);
    const ul=el("ul",{class:"turn-log"});r.forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p)),el("b",{text:x.rec[p]+" · "+x.bops[p]+" · "+x.saves[p]}))));
    side.append(el("div",{class:"panel"},el("h3",{text:"Records · bots · rescues"}),ul));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let pad=null,line=null,lineRound=0,me={x:0,h:0,j:0,p:0,g:0,s:0},stat=null,sentAt=0,sentT="",late=0;
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{try{const a=JSON.parse(m),was=stat;stat=a;felt(was,a);paint()}catch(e){}},()=>paint());line.start();
}
/* what just happened to you, in your hand. Android phones shake. An iPhone can't, so it flashes and makes a sound when you take a hit, and flashes once when your special move is ready.
   Never more than two flashes in a second, and with reduced motion on the phone it's a slow, faint one */
const BUZZ={h:[45,35,90],k:35,r:9,s:22,b:30,B:[120,60,120],w:[40,50,40,50,160],y:[25,40,25],x:[60,30,120],p:[25,30,25]},LOUDEST="wBxhykbpsr";
let flashAt=0;
function flash(c,soft){const n=performance.now();if(!pad||n-flashAt<520)return;flashAt=n;const f=pad.flash;f.className="rb-flash";f.style.setProperty("--f",c);void f.offsetWidth;f.className="rb-flash go"+(soft||K.FX.reduce?" soft":"")}
function feelPhone(k){
  K.FX.vibrate(BUZZ[k]);if(!window.GN_HAPTICS||!GN_HAPTICS.ios)return;
  if(k==="h"){flash("#fff3d6");K.FX.play("ouch")}else if(k==="k"){flash("#ffe27a",1);K.FX.play("popb")}else if(k==="y")flash("#7dff8a",1);
}
/* a = [state, power, power total, records, boost, gear, special move, how many things happened, the last four of them] */
function felt(was,a){
  if(!was)return;const n=(a[7]||0)-(was[7]||0),l=n>0?String(a[8]||"").slice(-n):"";
  if(l){feelPhone([...LOUDEST].find(k=>l.includes(k))||"r");return}
  if(was[0]==="on"&&a[0]==="bub")feelPhone("h");else if(was[0]!=="on"&&a[0]==="on")feelPhone("p");
}
const say=()=>[me.x.toFixed(2),me.h,me.j,me.p,me.g,me.s].join("|");
/* straight to the TV when we can; otherwise through the room, which takes about ten messages a second */
function send(force){
  const t=say(),now=performance.now();if(line&&line.post(t)){sentT=t;return}
  if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t});
}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((me.x||me.h)&&performance.now()-sentAt>1000)send(true)},70);
function makePad(){
  const knob=el("i"),zone=el("div",{class:"rb-zone",role:"application","aria-label":"Slide your thumb left or right to run"},el("span",{text:"◀"}),el("div",{class:"rb-ring"},knob),el("span",{text:"▶"}));
  const jump=el("button",{type:"button",class:"rb-jump",text:"Jump"}),name=el("span"),fill=el("u"),pow=el("button",{type:"button",class:"rb-pow"},fill,name),gi=el("img",{alt:"",width:"224",height:"224"}),gn=el("span"),gear=el("button",{type:"button",class:"rb-tool"},gi,gn),sf=el("u"),sn=el("span"),ss=el("small"),spec=el("button",{type:"button",class:"rb-spec"},sf,sn,ss),flash=el("i",{class:"rb-flash","aria-hidden":"true"}),head=el("b"),note=el("span"),rec=el("em"),face=el("div",{class:"rb-face"});
  const box=el("div",{class:"rb-pad"},el("div",{class:"rb-top"},face,el("div",null,head,note),rec),zone,el("div",{class:"rb-btns"},spec,gear,pow,jump),flash);
  let id=null,ox=0;const ring=zone.children[1];
  const move=e=>{const d=(e.clientX-ox)/46;me.x=Math.abs(d)<.16?0:Math.max(-1,Math.min(1,d*1.150));knob.style.transform=`translateX(${Math.max(-46,Math.min(46,e.clientX-ox))}px)`;send()};
  zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}const r=ring.getBoundingClientRect();const mid=r.left+r.width/2;ox=Math.abs(e.clientX-mid)<90?mid:e.clientX;zone.classList.add("on");move(e)});
  zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});
  const off=e=>{if(e.pointerId!==id)return;id=null;me.x=0;knob.style.transform="";zone.classList.remove("on");send()};["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,off));
  const press=(b,down,up)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");down();send()});["pointerup","pointercancel"].forEach(k=>b.addEventListener(k,()=>{b.classList.remove("on");if(up)up();send()}))};
  press(jump,()=>{me.h=1;me.j++;K.FX.vibrate(12)},()=>{me.h=0});press(pow,()=>{me.p++;K.FX.vibrate(20)});press(gear,()=>{me.g++;K.FX.vibrate(30)});press(spec,()=>{if(spec.classList.contains("ready")){me.s++;K.FX.vibrate(40)}});
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {box,head,note,rec,face,pow,name,fill,jump,gear,gi,gn,spec,sf,sn,ss,flash};
}
/* a keyboard works too, for anybody on a laptop */
const keys={};function key(e,down){if(!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase(),j=k===" "||k==="arrowup"||k==="w",p=k==="x"||k==="shift"||k==="k",g=k==="c"||k==="l",s=k==="v"||k==="j";if(!j&&!p&&!g&&!s&&!["arrowleft","arrowright","a","d"].includes(k))return;e.preventDefault();if(e.repeat)return;keys[k]=down;
  if(j){me.h=down?1:0;if(down)me.j++}if(p&&down)me.p++;if(g&&down)me.g++;if(s&&down&&pad.spec.classList.contains("ready"))me.s++;me.x=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);send()}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{if(me.x||me.h){me.x=me.h=0;send()}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const id=K.P.pid,q=POWERS[x.power[id]],fresh=line&&line.up&&stat,st=fresh?stat[0]:x.st[id];
  pad.box.dataset.st=st;pad.head.textContent=st==="bub"?"You're in a bubble":st==="bench"?"You're up next":"You're in!";
  pad.note.textContent=st==="bub"?((s.gearNow||{})[id]||[])[2]==="recover"&&!(fresh&&stat[5]===0)?"Tap your "+s.gearNow[id][0]+" to pop yourself out.":"A teammate can pop you out. Hold tight.":st==="bench"?"You tag in at the next gate, or when somebody gets bubbled.":(x.ups&&x.ups[id]||{}).double?"Tap Jump again in the air.":"Hold Jump to go higher.";
  pad.rec.textContent=fresh?stat[3]+" ♪":"";pad.name.textContent=q.name;pad.pow.style.setProperty("--p",q.c);const k=fresh&&stat[1]>0?stat[1]/stat[2]:0;pad.fill.style.height=k*100+"%";pad.pow.classList.toggle("wait",k>0);
  const m=MV.of(window.GN_AV.norm(K.avOf(id).av,"")),mt=fresh&&stat[6]!=null?stat[6]:0,rdy=mt>=1&&st==="on";pad.box.style.setProperty("--me",(x.col||{})[id]||"#7dff8a");pad.box.style.setProperty("--ink",inkOn((x.col||{})[id]||"#7dff8a"));
  pad.sn.textContent=m.name;pad.ss.textContent=rdy?"Ready!":Math.floor(mt*100)+"%";pad.sf.style.width=mt*100+"%";pad.spec.classList.toggle("ready",rdy);pad.spec.setAttribute("aria-label",m.name+". "+m.say+(rdy?" Ready.":""));
  const t=(s.gearNow||{})[id];pad.box.classList.toggle("has-tool",!!t);pad.gear.hidden=!t;if(t){if(pad.gi.getAttribute("src")!==t[1])pad.gi.src=t[1];const used=fresh&&stat[5]===0;pad.gn.textContent=used?"At the next gate":t[0];pad.gear.classList.toggle("used",!!used);pad.gear.classList.toggle("help",st==="bub"&&t[2]==="recover"&&!used)}
}
function live(v,s){if(s.phase!=="run"||!pad||!pad.box.isConnected||pad.round!==s.round||!s.ext||!s.ext.order.includes(K.P.pid))return false;paint();return true}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;
  if(s.phase==="gear"&&x.order.includes(id)){
    connect(s);v.append(el("p",{class:"big-msg",text:x.ready[id]?"Locked in":"Pick your power"}),el("p",{class:"sub",text:x.ready[id]?"You can still switch until the run starts.":"You run, you jump, and you get one of these."}));{const m=MV.of(window.GN_AV.norm(K.avOf(id).av,""));v.append(el("p",{class:"rb-yours"},el("b",{text:"Your special move: "+m.name}),el("span",{text:" "+m.say+" It fills up while you play."})))}
    v.append(el("div",{class:"rpg-picks rb-picks"},...Object.keys(POWERS).map(k=>{const q=POWERS[k],b=el("button",{type:"button","aria-pressed":String(x.power[id]===k),onclick:()=>{K.act("gear",{power:k});K.FX.play("pop")}},el("b",{text:q.name}),el("small",{text:q.say}));b.style.setProperty("--p",q.c);return b})));return;
  }
  if(s.phase==="run"&&x.order.includes(id)){connect(s);if(!pad)pad=makePad();if(pad.round!==s.round){pad.round=s.round;stat=null;me={x:0,h:0,j:0,p:0,g:0,s:0};sentT="";pad.face.textContent="";pad.face.append(K.pic(id,"idle"))}v.append(pad.box);paint();send(true);return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0;
    v.append(el("p",{class:"verdict "+(x.clear?"win":""),text:x.clear?"You ran it back!":"Good run!"}),el("p",{class:"sub",text:(x.rec&&x.order.includes(id)?x.rec[id]+" records, "+x.bops[id]+" bots, "+x.saves[id]+" rescues. ":"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next run."}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Run It Back",min:1,ladder:true,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody's on the TV, and your phone is the controller."},
    rules:["Everybody runs the same world on the TV. Slide your left thumb to run, and tap Jump. Hold it to go higher.","Pick one power: Drop a Step, I Got You, Heavy Drop or Bounce Pass.","Your gear button works once in every part of the stage. Change what you carry in Your gear, on your phone.","Every stage has locked doors, ambush rooms, climbs and chases. Light the lamps to open a door, and break every bot to get out of a room.","Look for two roads: the high one is harder and pays better. Three golden tapes are hidden in every stage.","Get hit or fall and you float in a bubble. A teammate can touch it to pop you out.","Everybody has a special move of their own. Records, bots, rescues and hits on the boss fill it up.","Catch the star Sahab brings and that cat turns into something else for a while: big, magnetic, three cats at once, or a cat with nine lives to share.","Sahab runs with you. Stand on that cat to bounce, and ride when the cat turns into a hoverboard.","Eight run at once. Bigger crews tag in at the gates.","You get three chances. Everybody in a bubble at once costs one. Every third gate and every golden tape gives one back.","Sixteen worlds, and every one has a Side B. The stages get harder as you go. Every world has its own boss, and "+ST.VILLAIN+" is the big one."]},
  defaults:{tough:"regular",stage:""},upgrades:UPS,
  /* for tournaments: thirty-two stages to pick from, our own chances, and what counts as a win */
  levels:ST.LIST.map(q=>({id:q.id,name:q.name,say:q.say,place:q.place,set:{stage:q.id}})),tour:{set:{},own:true},won(){const x=X();return !!(x&&x.clear)},
  /* a computer player picks its power like anybody else. During the run the loop above drives it */
  cpu(pid){const x=X();return x&&K.H.phase==="gear"&&!x.ready[pid]?{type:"gear",power:x.power[pid]}:null},
  freeze(){return S&&K.H.phase==="run"&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"gear",cardPhases:[],
  init(core){K=core;window.__rbHost=()=>({H:K.H,S,view,wire})},
  auto(ph){const x=X();if(!x||ph!=="gear")return null;const on=x.order.filter(here);return {secs:90,all:on.length>0&&on.every(p=>x.ready[p]),wait:2500,label:"Starting",next:"Start the run",go:begin}},
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid,d){
    if(!x)return;const keys=Object.keys(POWERS),on=x.order.filter(p=>(x.st||{})[p]!=="bench").length,taken=Object.values(x.col||{}),c=window.GN_AV.color(avId(pid));
    x.order.push(pid);x.power[pid]=OWN[K.avOf(pid).av]||keys[x.order.length%4];x.ready[pid]=1;x.st[pid]=on<SIM.CAP?"on":"bench";x.rec[pid]=x.bops[pid]=x.saves[pid]=0;
    x.col[pid]=taken.includes(c)?SPARE.find(q=>!taken.includes(q))||"#ffffff":c;
    /* on the ground beside the one in front, or on the bench when the screen is full */
    const m=d.more;if(m&&m.players){const f=m.order.map(p=>m.players[p]).filter(p=>p.st==="on").sort((a,b)=>b.safe[0]-a.safe[0])[0];m.order.push(pid);m.players[pid]=Object.assign({st:f?x.st[pid]:"bench"},f?{safe:f.safe.slice()}:{})}
  },
  /* Fix controls: a new pad, same counters, so the TV doesn't take it for a press. hello: that phone may have started from zero, so the TV listens first */
  fresh(){if(!pad)return;const o=pad;pad=makePad();pad.round=o.round;pad.face.append(...o.face.childNodes);o.box.remove();me.x=me.h=0},hello(pid){delete heard[pid]},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){return ph==="gear"?["Pick your power","Run It Back"]:ph==="run"?[stageOf(X()).name,"Run It Back"]:ph==="result"?["Final score","Run It Back"]:null},
  cine(p){
    const x=X();if(!x)return null;
    if(p==="gear")return ["intro",{eyebrow:"Stage "+(stageNo(x.stage)+1),title:stageOf(x).name,sub:stageOf(x).say,who:K.cineCast(x.order),sahab:"run",where:[stageOf(x).name,stageOf(x).where],by:"trip",ms:4800}];
    if(p==="result")return ["win",{eyebrow:x.clear?stageOf(x).name+", "+clock(x.time):"Back to the ship",title:x.clear?"We ran it back!":"Good run, crew",sub:x.clear?after(x):stageOf(x).boss.name+" is still in there.",who:K.cineCast(rank(x).slice(0,6)),sahab:"win"}];
    return null;
  },
  music(ph){return ph==="run"?["tense",.13]:["party",.3]},
  score(ph){return ph==="run"?(S&&S.boss?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
