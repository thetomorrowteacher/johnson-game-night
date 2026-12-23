/* Run It Back (id "runback"): the whole crew runs the same side-scrolling world on the TV, and every phone is a controller.
   games/run-sim.js holds the world and its rules, games/run3d.js draws it, link.js carries button presses straight from phone to TV.
   A press says the whole state of the pad: how far left or right, is Jump down, and how many times Jump and the power have been pressed,
   so a lost message never loses a jump. */
(function(){
"use strict";
const ID="runback",SIM=window.GN_RUN,POWERS=SIM.POWERS,OWN={ennis:"build",coral:"shield",essence:"smash",eden:"ball"};
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),sum=(x,k)=>x.order.reduce((a,p)=>a+(x[k][p]||0),0);
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem("flaudjer:rb:"+k);localStorage.setItem("flaudjer:rb:"+k,v)}catch(e){return null}};
const clock=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,goAt=0,heard={},wire=null,ui=null,fxAt={};
function cfgRows(box,c,set,segRow){box.append(segRow("How tough",[["chill","Chill"],["regular","Regular"]],c.tough,set("tough"),{chill:"Slower bots, and you always bounce right back.",regular:"Getting hit costs records. If everybody's down at once, it's back to the last gate."}))}
async function deal(ids){
  const order=K.shuffle(ids),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  K.H.round=r.round;stop();const keys=Object.keys(POWERS),x=K.H.ext={order,power:{},ready:{},st:{},rec:{},bops:{},saves:{},chill:K.cfg(ID).tough!=="regular",magnet:mem("magnet")==="1",clear:false,time:0,wipes:0};
  order.forEach((p,i)=>{x.power[p]=OWN[K.avOf(p).av]||keys[i%4];x.st[p]=i<SIM.CAP?"on":"bench";x.rec[p]=x.bops[p]=x.saves[p]=0});
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
let back=null;
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="gear"&&K.H.phase==="gear"&&POWERS[p.power]){x.power[p.pid]=p.power;if(!x.ready[p.pid])K.FX.play("pop");x.ready[p.pid]=1;tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.players[pid]||typeof t!=="string")return;const [a,h,j,p]=t.split("|").map(Number);if(![a,h,j,p].every(Number.isFinite))return;
  if(!heard[pid]){const m=S.players[pid];m.sj=j;m.sp=p}
  heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,a)),h:h?1:0,j,p});
}
function begin(){if(X()&&K.H.phase==="gear")K.setPhase("run")}
/* a run starts when its phase does: a new world, then 3, 2, 1 once the cut scene is over */
function setup(){
  const x=X(),k=K.H.round+"."+K.H.code;if(simKey===k&&S)return;simKey=k;heard={};
  S=SIM.make({order:x.order,power:x.power,chill:x.chill,magnet:x.magnet});if(back){S.load(back);back=null}goAt=0;acc=0;
  if(view)view.start(S,infos());cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
const infos=()=>Object.fromEntries(X().order.map(p=>{const av=window.GN_AV.norm(K.avOf(p).av,K.nameOf(p));return [p,{av,name:K.nameOf(p),color:window.GN_AV.color(av),fam:window.GN_AV.isFamily(av)}]}));
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey=""}
function big(t,ms){if(!ui||!ui.big)return;ui.big.textContent=t;ui.big.classList.remove("in");void ui.big.offsetWidth;ui.big.classList.add("in");clearTimeout(ui.bt);ui.bt=setTimeout(()=>ui.big.classList.remove("in"),ms||900)}
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="run"){raf=0;return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;
  const busy=K.CINE.playing();
  if(!goAt&&!busy&&view&&view.el.isConnected){goAt=now+2400;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S){big(String(n),650);K.FX.play("tick")}},i*800))}
  if(goAt&&goAt!==1&&now>=goAt){goAt=1;big("GO!",900);K.FX.play("whistle")}
  if(goAt===1&&!busy){
    for(const p in heard){const quiet=now-heard[p],i=S.players[p].in;if((i.x||i.h)&&quiet>(wire&&wire.up(p)?700:2600))S.input(p,{x:0,h:0,j:i.j,p:i.p})}
    acc+=dt;while(acc>=1/60){acc-=1/60;S.step(1/60)}
    events(now);
  }
  if(view)view.draw(S,dt);
  if(now-hudAt>200){hudAt=now;hud()}
  if(now-postAt>180){postAt=now;push()}
  if(S&&S.done)finish(true);
}
/* what each phone needs to know, several times a second when the straight line is open */
function push(){
  const x=X();let news=0;S.order.forEach(p=>{const m=S.players[p];if(wire)wire.post(p,JSON.stringify([m.st,+m.cd.toFixed(1),m.cd0||1,m.rec,S.boost>0?1:0]));if(x.st[p]!==m.st){x.st[p]=m.st;news=1}x.rec[p]=m.rec;x.bops[p]=m.bops;x.saves[p]=m.saves});
  x.time=S.t;x.wipes=S.wipes;if(news)tell();
}
const LOUD={jump:"hop",stomp:"stomp",break:"crunch",rec:"record",spring:"boing",hurt:"ouch",fall:"ouch",save:"popb",pop:"popb",slam:"slam",power:"zap",boost:"solve",star:"accept",bounce:"dribble",bosshit:"crunch",spit:"thud",gate:"join",wake:"boing",tag:"join",hot:"accept"};
function events(now){
  const list=S.ev.splice(0);
  for(const [k,x,y,pid] of list){
    const s=LOUD[k];if(s&&now-(fxAt[k]||0)>55){fxAt[k]=now;K.FX.play(s)}
    if(view){if(k==="rec")view.burst(x,y,["#ffd23a","#fff"],5,3);else if(k==="break"||k==="stomp")view.burst(x,y,["#e8803a","#c9d0e8","#ffd23a"],14,6);else if(k==="hurt"||k==="save"||k==="pop")view.burst(x,y+.8,["#9fe6ff","#fff"],12,4);else if(k==="slam")view.burst(x,y+.1,["#c9d0e8","#7dff5a"],20,7);else if(k==="bosshit")view.burst(x,y,["#fff","#ffd23a","#ff6a2a"],22,8);else if(k==="land")view.burst(x,y,["#aab6e0"],3,1.500);else if(k==="boost")view.burst(x,y,["#ffd23a","#fff6b0"],30,8)}
    if(k==="gate"){big("Gate "+S.gate,1100);K.cue("reward","accept")}
    else if(k==="tag")big("Tag! "+K.nameOf(pid)+"'s in",1000);
    else if(k==="wipe")big("Back to the gate",1300);
    else if(k==="boost")big("Sahab came through! Powers on fast",1500);
    else if(k==="wake")big("Sahab's up",900);
    else if(k==="boss"){big("Scrap Daddy",2200);K.cue("danger","buzzer");K.Music.sync()}
    else if(k==="bossdown"){K.cue("win","win");big("Scrap Daddy is scrap!",2600);K.FX.confetti(140)}
  }
}
function finish(clear){
  const x=X();if(!x||K.H.phase!=="run")return;if(S)push();x.clear=!!clear;x.gate=S?S.gate:0;const rp={},best=(k,n)=>{const m=Math.max(...x.order.map(p=>x[k][p]));if(m>0)x.order.filter(p=>x[k][p]===m).forEach(p=>{rp[p]=(rp[p]||0)+n})};
  if(clear){x.order.forEach(p=>{rp[p]=3});if(!x.magnet){mem("magnet","1");x.won=1}}
  best("rec",2);best("saves",1);best("bops",1);
  cancelAnimationFrame(raf);raf=0;K.addScores(rp);K.H.reveal={rp};K.setPhase("result");if(clear)K.FX.confetti(180);
}
const rank=x=>x.order.slice().sort((a,b)=>x.rec[b]-x.rec[a]||x.bops[b]-x.bops[a]);
function pub(){const x=X();if(!x)return null;return {order:x.order,power:x.power,ready:x.ready,st:x.st,rec:K.H.phase==="result"?x.rec:null,bops:K.H.phase==="result"?x.bops:null,saves:K.H.phase==="result"?x.saves:null,clear:x.clear,won:x.won||0,chill:x.chill}}

function hud(){
  const x=X();if(!ui||!ui.bar||!ui.bar.isConnected||!S)return;const f=S.front(),end=S.ARENA.a,b=S.boss;
  ui.zone.textContent=b?"Scrap Daddy":["The loading dock","The crusher wall","The long gap","The junk train","The last stretch"][S.gate];
  ui.tip.textContent=b?(b.mode==="stuck"?"The claw is stuck. Jump on it!":b.mode==="hot"?"Scrap Daddy is dizzy. Get that head!":b.mode==="pull"?"Run left! Don't get pulled in.":b.mode==="roll"?"Jump the scrap.":b.mode==="aim"||b.mode==="slam"?"Watch the red circle.":"Stay moving."):["Jump on the orange bots. Red spiky ones need a power.","Stand on Sahab to bounce up the wall.",f&&f.x>146?"Ride the lift, then watch that spinning arm.":"Sahab's a hoverboard now. Everybody on.","Those belts push you. Push back.","Something big is up ahead."][S.gate];
  ui.bar.hidden=!!b;ui.boss.hidden=!b;
  if(b)ui.hp.style.width=Math.max(0,b.hp/b.max*100)+"%";else{if(f)ui.fill.style.width=Math.min(100,Math.max(0,f.x/end*100))+"%"}
  const tot=S.order.reduce((a,p)=>a+S.players[p].rec,0);ui.tot.textContent=tot+(tot===1?" record":" records")+" · "+clock(S.t);
  S.order.forEach(p=>{const c=ui.chips[p],m=S.players[p];if(!c)return;c.n.textContent=m.rec;if(c.st!==m.st){c.st=m.st;c.d.className="rb-chip "+m.st;c.s.textContent=m.st==="bub"?"In a bubble":m.st==="bench"?"Up next":""}});
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="gear"){
    const n=x.order.filter(p=>x.ready[p]).length;
    main.append(el("p",{class:"eyebrow",text:"Saturn's rings · 2164"}),el("p",{class:"big-msg",text:"Pick your power"}),el("p",{class:"sub",text:"Everybody gets one. Choose it on your phone."}),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const q=POWERS[x.power[p]],d=el("div",{class:x.ready[p]?"on":""},K.pic(p,x.ready[p]?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:x.ready[p]?q.name:"Choosing…"}));d.style.setProperty("--p",q.c);return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Let's run",onclick:begin}));
    if(window.GN_RUN3D&&!view&&!noView)GN_RUN3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()});
    side.append(el("div",{class:"panel"},el("h3",{text:"How it goes"}),el("ul",{class:"turn-log"},...["Everybody runs together. Fall behind and you ride in a bubble.","Touch a teammate's bubble to pop them out.",x.order.length>SIM.CAP?"Eight run at a time. The rest tag in when somebody gets bubbled, and at every gate.":"Sahab runs with you. That cat is a springboard and a hoverboard.",x.magnet?"You won Magnet Pull last time: records fly to you.":"Beat Scrap Daddy to win Magnet Pull for the next run."].map(t=>el("li",{text:t})))));return;
  }
  if(ph==="run"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Run It Back needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>finish(false)}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Building the Ring Yard…"}));GN_RUN3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()});return}
    ui={chips:{}};ui.zone=el("b");ui.tip=el("span");ui.fill=el("u");ui.hp=el("u");ui.tot=el("b");ui.big=el("div",{class:"rb-big","aria-live":"polite"});
    const G=S?S.L.gates:SIM.YARD.gates;ui.bar=el("i",{class:"ck-bar rb-bar"},ui.fill,...G.slice(1).map(g=>{const d=el("em");d.style.left=g/SIM.ARENA.a*100+"%";return d}));ui.boss=el("i",{class:"ck-bar rb-hp"},ui.hp);
    const chips=el("div",{class:"rb-chips"},...x.order.map(p=>{const n=el("b",{text:"0"}),s=el("small"),d=el("span",{class:"rb-chip"},K.pic(p,"idle","sm"),el("span",{text:K.nameOf(p)}),n,s);ui.chips[p]={d,n,s,st:""};return d}));
    main.append(el("div",{class:"rpg-stage bk"},el("div",{class:"bk-hud"},el("div",{class:"bk-title"},ui.zone,ui.tip),el("div",{class:"bk-title rb-mid"},ui.bar,ui.boss,ui.tot)),view.el,el("div",{class:"rpg-foot"},chips,el("button",{class:"btn-chalk btn-small",text:"End the run",onclick:()=>finish(false)}))));
    view.el.querySelectorAll(".rb-big").forEach(n=>n.remove());view.el.append(ui.big);setup();hud();return;
  }
  if(ph==="result"){
    const r=rank(x);
    main.append(el("p",{class:"verdict win",text:x.clear?"The crew ran it back!":"Good run, crew"}),el("p",{class:"sub",text:x.clear?"Out of the yard in "+clock(x.time)+" with "+sum(x,"rec")+" records.":"You got "+sum(x,"rec")+" records and made it to gate "+(x.gate||0)+"."}));
    if(x.won)main.append(el("p",{class:"rb-prize"},el("b",{text:"New power: Magnet Pull."}),document.createTextNode(" From now on, records near you fly right to you.")));
    main.append(el("div",{class:"bk-faces"},...r.slice(0,6).map(p=>K.pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Finish the run: +3 for everybody. Most records: +2. Most rescues: +1. Most bots: +1."}));main.append(sb);K.resultFooter(main);
    const ul=el("ul",{class:"turn-log"});r.forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p)),el("b",{text:x.rec[p]+" · "+x.bops[p]+" · "+x.saves[p]}))));
    side.append(el("div",{class:"panel"},el("h3",{text:"Records · bots · rescues"}),ul));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let pad=null,line=null,lineRound=0,me={x:0,h:0,j:0,p:0},stat=null,sentAt=0,sentT="",late=0;
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{try{const a=JSON.parse(m);const was=stat&&stat[0];stat=a;if(was==="on"&&a[0]==="bub")K.FX.vibrate([40,40,80]);if(was&&was!=="on"&&a[0]==="on")K.FX.vibrate(60);paint()}catch(e){}},()=>paint());line.start();
}
const say=()=>[me.x.toFixed(2),me.h,me.j,me.p].join("|");
/* straight to the TV when we can; otherwise through the room, which takes about ten messages a second */
function send(force){
  const t=say(),now=performance.now();if(line&&line.post(t)){sentT=t;return}
  if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t});
}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((me.x||me.h)&&performance.now()-sentAt>1000)send(true)},70);
function makePad(){
  const knob=el("i"),zone=el("div",{class:"rb-zone",role:"application","aria-label":"Slide your thumb left or right to run"},el("span",{text:"◀"}),el("div",{class:"rb-ring"},knob),el("span",{text:"▶"}));
  const jump=el("button",{type:"button",class:"rb-jump",text:"Jump"}),name=el("span"),fill=el("u"),pow=el("button",{type:"button",class:"rb-pow"},fill,name),head=el("b"),note=el("span"),rec=el("em"),face=el("div",{class:"rb-face"});
  const box=el("div",{class:"rb-pad"},el("div",{class:"rb-top"},face,el("div",null,head,note),rec),zone,el("div",{class:"rb-btns"},pow,jump));
  let id=null,ox=0;const ring=zone.children[1];
  const move=e=>{const d=(e.clientX-ox)/46;me.x=Math.abs(d)<.16?0:Math.max(-1,Math.min(1,d*1.150));knob.style.transform=`translateX(${Math.max(-46,Math.min(46,e.clientX-ox))}px)`;send()};
  zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}const r=ring.getBoundingClientRect();const mid=r.left+r.width/2;ox=Math.abs(e.clientX-mid)<90?mid:e.clientX;zone.classList.add("on");move(e)});
  zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});
  const off=e=>{if(e.pointerId!==id)return;id=null;me.x=0;knob.style.transform="";zone.classList.remove("on");send()};["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,off));
  const press=(b,down,up)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");down();send()});["pointerup","pointercancel"].forEach(k=>b.addEventListener(k,()=>{b.classList.remove("on");if(up)up();send()}))};
  press(jump,()=>{me.h=1;me.j++;K.FX.vibrate(12)},()=>{me.h=0});press(pow,()=>{me.p++;K.FX.vibrate(20)});
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {box,head,note,rec,face,pow,name,fill,jump};
}
/* a keyboard works too, for anybody on a laptop */
const keys={};function key(e,down){if(!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase(),j=k===" "||k==="arrowup"||k==="w",p=k==="x"||k==="shift"||k==="k";if(!j&&!p&&!["arrowleft","arrowright","a","d"].includes(k))return;e.preventDefault();if(e.repeat)return;keys[k]=down;
  if(j){me.h=down?1:0;if(down)me.j++}if(p&&down)me.p++;me.x=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);send()}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{if(me.x||me.h){me.x=me.h=0;send()}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const id=K.P.pid,q=POWERS[x.power[id]],fresh=line&&line.up&&stat,st=fresh?stat[0]:x.st[id];
  pad.box.dataset.st=st;pad.head.textContent=st==="bub"?"You're in a bubble":st==="bench"?"You're up next":"You're in!";
  pad.note.textContent=st==="bub"?"A teammate can pop you out. Hold tight.":st==="bench"?"You tag in at the next gate, or when somebody gets bubbled.":"Hold Jump to go higher.";
  pad.rec.textContent=fresh?stat[3]+" ♪":"";pad.name.textContent=q.name;pad.pow.style.setProperty("--p",q.c);const k=fresh&&stat[1]>0?stat[1]/stat[2]:0;pad.fill.style.height=k*100+"%";pad.pow.classList.toggle("wait",k>0);
}
function live(v,s){if(s.phase!=="run"||!pad||!pad.box.isConnected||pad.round!==s.round||!s.ext||!s.ext.order.includes(K.P.pid))return false;paint();return true}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;
  if(s.phase==="gear"&&x.order.includes(id)){
    connect(s);v.append(el("p",{class:"big-msg",text:x.ready[id]?"Locked in":"Pick your power"}),el("p",{class:"sub",text:x.ready[id]?"You can still switch until the run starts.":"You run, you jump, and you get one of these."}));
    v.append(el("div",{class:"rpg-picks rb-picks"},...Object.keys(POWERS).map(k=>{const q=POWERS[k],b=el("button",{type:"button","aria-pressed":String(x.power[id]===k),onclick:()=>{K.act("gear",{power:k});K.FX.play("pop")}},el("b",{text:q.name}),el("small",{text:q.say}));b.style.setProperty("--p",q.c);return b})));return;
  }
  if(s.phase==="run"&&x.order.includes(id)){connect(s);if(!pad)pad=makePad();if(pad.round!==s.round){pad.round=s.round;stat=null;me={x:0,h:0,j:0,p:0};sentT="";pad.face.textContent="";pad.face.append(K.pic(id,"idle"))}v.append(pad.box);paint();send(true);return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0;
    v.append(el("p",{class:"verdict "+(x.clear?"win":""),text:x.clear?"You ran it back!":"Good run!"}),el("p",{class:"sub",text:(x.rec&&x.order.includes(id)?x.rec[id]+" records, "+x.bops[id]+" bots, "+x.saves[id]+" rescues. ":"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next run."}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Run It Back",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody's on the TV, and your phone is the controller."},
    rules:["Everybody runs the same world on the TV. Slide your left thumb to run, and tap Jump. Hold it to go higher.","Pick one power: Drop a Step, I Got You, Heavy Drop or Bounce Pass.","Get hit or fall and you float in a bubble. A teammate can touch it to pop you out.","Sahab runs with you. Stand on that cat to bounce, and ride when the cat turns into a hoverboard.","Eight run at once. Bigger crews tag in at the gates.","Reach the end and take down Scrap Daddy."]},
  defaults:{tough:"chill"},
  freeze(){return S&&K.H.phase==="run"&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"gear",cardPhases:[],
  init(core){K=core;window.__rbHost=()=>({H:K.H,S,view,wire})},
  auto(ph){const x=X();if(!x||ph!=="gear")return null;const on=x.order.filter(here);return {all:on.length>0&&on.every(p=>x.ready[p]),wait:2500,label:"Starting",go:begin}},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){return ph==="gear"?["Pick your power","Run It Back"]:ph==="run"?["The Ring Yard","Run It Back"]:ph==="result"?["Final score","Run It Back"]:null},
  cine(p){
    const x=X();if(!x)return null;
    if(p==="gear")return ["intro",{eyebrow:"The ship needs parts",title:"Run It Back",sub:"A scrapyard floating in Saturn's rings. Get in, grab the records, get out.",who:K.cineCast(x.order),sahab:"run",where:["The Ring Yard","Saturn, 2164"],by:"trip",ms:4800}];
    if(p==="result")return ["win",{eyebrow:x.clear?"Out of the yard in "+clock(x.time):"Back to the ship",title:x.clear?"We ran it back!":"Good run, crew",who:K.cineCast(rank(x).slice(0,6)),sahab:"win"}];
    return null;
  },
  music(ph){return ph==="run"?["tense",.13]:["party",.3]},
  score(ph){return ph==="run"?(S&&S.boss?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
