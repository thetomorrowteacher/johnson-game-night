/* Square Up (id "brawl"): everybody fights on one small arena on the TV, and every phone is a controller.
   games/brawl-stages.js holds the arenas, games/brawl-sim.js the rules, games/brawl-cpu.js the computer players, games/brawl-show.js what only this game has to draw,
   and games/run3d.js draws the rest, the same way it draws Run It Back. link.js carries button presses straight from phone to TV.
   A press says the whole state of the pad: where the stick is, what's held down, and how many times each button has been pressed, so a lost message never loses a hit. */
(function(){
"use strict";
const ID="brawl",SIM=window.GN_BRAWL,ST=window.GN_BRAWLSTAGES,CPU=window.GN_BRAWLCPU,SHOW=window.GN_BRAWLSHOW,MV=window.GN_MOVES,AV=window.GN_AV,MODES=SIM.MODES;
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p);
const TEAM=[{name:"Team Red",c:"#ff4d4d"},{name:"Team Blue",c:"#3f9bff"}],STYLES=Object.keys(SIM.F),SV=()=>window.GN_SAVE;
/* upgrades people earn by playing (upgrades.js). Small ones: a fight should still be won with your thumbs */
const UPS=[
  {id:"brawl-calm",icon:"\u2665",name:"Cool Head",say:"Square Up: you come back from a knockout covered for longer",max:2},
  {id:"brawl-hype",icon:"\u2605",name:"Hype Man",say:"Square Up: start every fight with some of your super filled",max:3},
  {id:"brawl-pocket",icon:"\u271A",name:"Deep Pockets",say:"Square Up: your trick fills back up faster",max:2}],up=(p,k)=>window.GN_UP&&GN_UP.ready()?GN_UP.has(p,"brawl-"+k):0;
/* fighters nobody is holding a phone for. Drones are made up here to fill the arena. Computer players have a seat in the room and score like anybody else */
const drone=p=>/^cpu\d/.test(p),seat=p=>{const q=K.H&&K.H.roster.find(q=>q.pid===p);return !!(q&&q.cpu)};
const nameOf=p=>drone(p)?((X().who||{})[p]||{}).name||"Drone":K.nameOf(p),avId=p=>drone(p)?((X().who||{})[p]||{}).av||"smooth":AV.norm(K.avOf(p).av,K.nameOf(p)),styleOf=(x,p)=>(x.style||{})[p]||avId(p);
const pic=(p,mood,cls)=>drone(p)?AV.el(avId(p),mood||"idle",cls):K.pic(p,mood,cls),teams=x=>x.mode!=="last",colOf=p=>(X().col||{})[p]||AV.color(avId(p));

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,goAt=0,heard={},wire=null,ui=null,fxAt={},heat=1,back=null;
function cfgRows(box,c,set,segRow){
  box.append(segRow("How you play",Object.keys(MODES).map(k=>[k,MODES[k].name]),c.mode,set("mode"),MODES[c.mode].say));
  if(c.mode!=="last")box.append(segRow("Teams",[["mix","Shuffle us"],["us","Us against computers"]],c.sides,set("sides")));
  box.append(segRow("Fighters",[["0","Just us"],["4","At least 4"],["6","At least 6"],["8","Pack it"]],c.fill,set("fill"),c.fill==="0"?"No computer players, unless there's nobody to fight.":"Computer players take the empty spots."),
    segRow("Computers",[["grow","Keep up with us"],["0","Easy"],["1","Medium"],["2","Hard"]],c.tough,set("tough"),{grow:"They start out nice. Every time you win they get better.",0:"They're just happy to be here.",1:"They'll make you work for it.",2:"They came to win."}[c.tough]));
}
const stageOf=x=>ST.get(x&&x.stage);
/* who fights: the people, computers for the empty spots, and two even sides when there are teams */
function lineup(ids,c){
  const people=K.shuffle(ids),solo=c.mode!=="last"&&c.sides==="us",want=Math.max(+c.fill||0,people.length+(people.length<2?1:0)),who={},order=people.slice(),team={};
  let n=solo?Math.max(people.length,2):want-people.length;if(c.mode!=="last"&&!solo&&(people.length+n)%2&&(+c.fill||people.length<2))n++;if(solo&&people.length<2)n=Math.max(n,(+c.fill||0)>2?3:2);
  const taken=new Set(people.map(avId)),names=new Set(K.H.roster.map(p=>p.name.trim().toLowerCase())),free=K.shuffle(AV.LIST.filter(a=>!taken.has(a.id)&&!AV.isFamily(a.id))).concat(K.shuffle(AV.LIST.filter(a=>!AV.isFamily(a.id))));
  for(let i=0;i<n;i++){const a=free[i%free.length],p="cpu"+i;who[p]={av:a.id,name:names.has(a.name.toLowerCase())||i>=free.length?a.name+" Bot":a.name};order.push(p)}
  order.forEach((p,i)=>{team[p]=solo?drone(p)?1:0:i%2});
  /* sides take turns in the list, because the first eight start */
  if(c.mode!=="last"){const a=order.filter(p=>!team[p]),b=order.filter(p=>team[p]);order.length=0;for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])order.push(a[i]);if(b[i])order.push(b[i])}}
  return {order,who,team};
}
async function deal(ids){
  const c=K.cfg(ID),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  const q=K.H.level&&K.H.level.set&&K.H.level.set.stage||c.stage,l=lineup(ids,c);K.H.round=r.round;stop();
  const x=K.H.ext=Object.assign({stage:ST.LIST.some(s=>s.id===q)?q:ST.LIST[0].id,mode:MODES[c.mode]?c.mode:"last",max:window.GN_TOUR?GN_TOUR.full():3,style:{},ready:{},st:{},how:c.tough==="grow"?[0,1,1,2,2][Math.max(0,Math.min(4,heat))]:+c.tough||0,grow:c.tough==="grow",time:0},l);
  x.col=colours(x.order);x.order.forEach((p,i)=>{x.st[p]=i<SIM.CAP?"on":"bench"});
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
/* everybody's own colour, on the TV and on their phone. When two people picked the same face, the second one gets a colour nobody has */
const SPARE=["#ff7a1a","#12b5c9","#ff5fa8","#8a5cff","#7ac70c","#ffffff","#b8743a","#ff4d4d","#00d1a0","#ffd9a0"];
function colours(ids){const o={},taken=new Set();ids.forEach(p=>{const c=AV.color(avId(p));if(!taken.has(c)){taken.add(c);o[p]=c}});ids.forEach(p=>{if(!o[p]){const c=SPARE.find(q=>!taken.has(q))||"#ffffff";taken.add(c);o[p]=c}});return o}
/* ink or white, whichever reads better on that colour */
const inkOn=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.04?v/12.92:Math.pow((v+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return (l+.05)/.055>1.05/(l+.05)?"#15130e":"#ffffff"};
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="pick"&&K.H.phase==="pick"){if(SIM.F[p.style]){if(p.style===avId(p.pid))delete x.style[p.pid];else x.style[p.pid]=p.style}if(p.ready&&!x.ready[p.pid]){K.FX.play("join");x.ready[p.pid]=1}tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.players[pid]||typeof t!=="string")return;const v=t.split("|").map(Number);if(v.length<8||!v.every(Number.isFinite))return;const [a,b,jh,j,ah,h,k,s]=v,m=S.players[pid];
  if(!heard[pid]){m.sj=j;m.sa=h;m.st1=k;m.ss=s}
  heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,a)),y:Math.max(-1,Math.min(1,b)),jh:jh?1:0,j,ah:ah?1:0,a:h,t:k,s});
}
function begin(){if(X()&&K.H.phase==="pick")K.setPhase("fight")}
/* a fight starts when its phase does: the arena is built, then 3, 2, 1 once the cut scene is over */
function setup(){
  const x=X(),k=K.H.round+"."+K.H.code;if(simKey===k&&S)return;simKey=k;heard={};cut={until:0,last:-1e9,seen:{}};news={};steps={};hush();
  S=SIM.make({order:x.order,av:Object.fromEntries(x.order.map(p=>[p,styleOf(x,p)])),team:x.team,mode:x.mode,stage:x.stage,lives:x.max,seed:K.H.round,cpu:Object.fromEntries(x.order.filter(p=>drone(p)||seat(p)).map(p=>[p,1]))});
  S.cpus=x.order.filter(p=>drone(p)||seat(p));x.order.forEach(p=>{const m=S.players[p];if(drone(p))return;m.mt=up(p,"hype")*.15;m.calm=up(p,"calm")*.8;m.pocket=1+up(p,"pocket")*.2});
  if(back){S.load(back);back=null}goAt=0;acc=0;const inf=infos();S.paint=SHOW.paint(S,inf);
  if(view)view.start(S,inf);cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
const infos=()=>Object.fromEntries(X().order.map(p=>{const x=X(),av=avId(p),own=colOf(p),color=teams(x)?TEAM[x.team[p]].c:own;return [p,{av,name:nameOf(p),color,ink:inkOn(color),own,ownInk:inkOn(own),fam:AV.isFamily(av),more:["fight-r","fight-l"]}]}));
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey="";hush()}
function big(t,ms){if(!ui||!ui.big)return;ui.big.textContent=t;ui.big.classList.remove("in");void ui.big.offsetWidth;ui.big.classList.add("in");clearTimeout(ui.bt);ui.bt=setTimeout(()=>ui.big.classList.remove("in"),ms||900)}
/* who did what to whom, down the side of the picture for a few seconds */
function feed(kids){if(!ui||!ui.feed)return;const d=el("p",null,...kids);ui.feed.prepend(d);while(ui.feed.children.length>3)ui.feed.lastChild.remove();setTimeout(()=>d.remove(),4200)}
const tagOf=p=>{const b=el("b",{text:nameOf(p)});b.style.setProperty("--c",colOf(p));b.style.setProperty("--t",inkOn(colOf(p)));return b};
/* ---------- the close-up when somebody uses their super ----------
   Everything stops, the camera leans in, and they get a band in their own colour. The first one of a fight is a second and a half, after that it's short.
   When two come close together the second one doesn't stop the fight. */
let cut={until:0,last:-1e9,seen:{}},news={};
function closeUp(pid,now){
  const m=S.players[pid].move,first=!cut.seen[pid],hold=now-cut.last>3500,ms=first?1350:750;cut.seen[pid]=1;
  if(hold){cut.until=now+ms;cut.last=now+ms;if(view)view.focus(pid)}
  if(ui&&ui.big)ui.big.classList.remove("in");
  card({pic:pic(pid,AV.isFamily(avId(pid))?"surge":"power","xl full"),over:nameOf(pid),title:m.name,sub:"\u201c"+m.cry+"\u201d",c:colOf(pid),cls:hold?"":"quick"},hold?ms:1300);
  rec("shock",.5,.8);rec("chime",.45,1.1,{delay:.12});K.FX.play("whoosh");
}
function card(o,ms){
  if(!ui||!ui.cut)return;const b=ui.cut;clearTimeout(ui.ct);b.className="rb-cut "+o.cls;b.style.setProperty("--c",o.c);b.style.setProperty("--t",inkOn(o.c));b.style.setProperty("--ms",ms+"ms");
  b.replaceChildren(el("i"),el("div",{class:"rb-cutpic"},o.pic),el("div",{class:"rb-cuttx"},el("small",{text:o.over}),el("b",{text:o.title}),el("span",{text:o.sub})));void b.offsetWidth;b.classList.add("in");ui.ct=setTimeout(()=>{b.classList.remove("in")},ms);
}
/* something a phone should be able to feel: h hit, H a big hit, k guarded it, n guarded it perfectly, c your guard broke, g stuck, o you're out, K you sent somebody out,
   l you landed one, r record, i something from Sahab, y super ready, x super, p back in, w your side won */
function feelIt(pid,k){if(!S.players[pid])return;const n=news[pid]||(news[pid]=[0,""]);n[0]++;n[1]=(n[1]+k).slice(-4);if(k!=="r"&&k!=="l")postAt=0}
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="fight"){raf=0;hush();return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;
  const busy=K.CINE.playing();
  if(!goAt&&!busy&&view&&view.el.isConnected){goAt=now+2400;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S){big(String(n),650);K.FX.play("tick")}},i*800))}
  if(goAt&&goAt!==1&&now>=goAt){goAt=1;big("SQUARE UP!",1100);K.FX.play("whistle");rec("chess-bell",.4,1.2,{len:2})}
  if(goAt===1&&!busy){
    for(const p in heard){const quiet=now-heard[p],i=S.players[p].in;if((i.x||i.y||i.jh||i.ah)&&quiet>(wire&&wire.up(p)?700:2600))S.input(p,Object.assign({},i,{x:0,y:0,jh:0,ah:0}))}
    if(now<cut.until)acc=0;else{if(cut.until){cut.until=0;if(view)view.focus(null)}acc+=dt*S.slow}
    while(acc>=1/60){acc-=1/60;if(!S.over)S.cpus.forEach(p=>S.input(p,CPU.think(S,p,X().how)));S.step(1/60);if(S.ev.some(e=>e[0]==="special")){acc=0;break}}
    events(now);feet(now);if(S.over&&!S.overAt)S.overAt=now;
  }
  /* draw between the last two steps, so the picture glides at any refresh rate */
  if(view){const undo=goAt===1&&now>=cut.until?S.blend(Math.min(1,acc*60)):null;view.draw(S,dt);if(undo)undo()}
  if(now-hudAt>120){hudAt=now;const v=view&&view.el;if(v&&v.clientHeight)S.asp=Math.max(1.2,Math.min(2.6,v.clientWidth/v.clientHeight));hud();room()}
  if(now-postAt>150){postAt=now;push()}
  if(S&&S.overAt&&now-S.overAt>2900)finish();
}
/* what each phone needs to know, several times a second when the straight line is open */
function push(){
  const x=X();let moved=0;S.order.forEach(p=>{const m=S.players[p];if(!drone(p)&&wire)wire.post(p,JSON.stringify([m.st,Math.round(m.pct),m.stock,+m.mt.toFixed(2),+m.ammo.toFixed(1),m.recs,m.stock>0?1:0,...(news[p]||[0,""])]));if(x.st[p]!==m.st){x.st[p]=m.st;moved=1}if((x.left||(x.left={}))[p]!==m.stock){x.left[p]=m.stock;moved=1}});
  x.time=S.t;if(moved)tell();
}
/* ---------- what it sounds like. Recordings from the sfx folder (sfx.js), and the small built-in sounds until those have loaded ---------- */
const FEEL={juke:["run-swamp",.38,"wood"],cay:["run-beach",.4,"sand","drum"],bluff:["run-roof",.34,"wood"],lagos:["engine-hum-loop",.12,"metal"],sugar:["run-candy",.3,"sand"],io:["run-kitchen",.3,"metal"],cloud:["wind-loop",.17,"sand"],europa:["run-ice",.36,"ice"],tock:["run-clock",.32,"metal"],console:["run-computer",.3,"metal"]};
const feel=()=>FEEL[S.stage.id]||FEEL.lagos,rec=(n,vol,rate,o)=>!!(window.GN_FX&&GN_FX.rec&&GN_FX.rec(n,Object.assign({vol,rate:rate||1},o))),wob=k=>1+(Math.random()-.5)*(k||.12);
let bed=null,steps={},stepAt=0;
function hush(){if(bed){bed.stop();bed=null}}
function room(){if(!S||!window.GN_FX||!GN_FX.loop)return;const f=feel();if(!bed)bed=GN_FX.loop(f[0]);if(bed)bed.vol(GN_FX.isOn()&&!document.hidden?f[1]:0)}
/* [recording, how loud, pitch, options], and the built-in sound for when it isn't there */
const HEAR={
  jump:[["jump",.12],"hop"],double:[["jump",.18,1.35],"hop"],land:[["land",.2],null],thump:[["land",.45,.7],"thud"],swing:[["sword",.05,1.5,{len:.25}],null],trick:[["transition-air",.14,1.7,{len:.5}],"swoosh"],rise:[["transition-air",.2,1.4,{len:.6}],"swoosh"],
  empty:[null,"tick"],boom:[["shock",.55],"slam"],ready:[["chime",.35,1.5],"accept"],guard:[["shield",.28,1.2],"popb"],nope:[["sword-parry",.35,1.1,{len:.8}],"popb"],crack:[["collapse",.4,1.5,{len:.9}],"crunch"],charge:[["racer-boost",.07,1.4,{len:.9}],null],
  slam:[["thud",.7],"slam"],stuck:[["v-gum",.3,1.3],"boing"],splat:[["fire",.2,1.2],"thud"],bounce:[["bounce",.16,1.2],"dribble"],spring:[["bounce",.5],"boing"],crumble:[["crumble",.4],"crunch"],grab:[["land",.25,1.3],"tick"],item:[["chime",.45,1.1],"solve"],
  gift:[["ui-blip",.3,1.3],"pop"],zoom:[["warn",.35],"tick"],rec:[["chime",.18,1.7],"record"],drop:[["ding",.1,1.4,{len:.5}],null],pop:[["chime",.2,1.2],"popb"],hold:[["riser",.3,1,{len:2.4}],"tick"],unhold:[["powerdown",.25],"thud"],lights:[["riser",.35,1,{len:3}],"buzzer"]
};
function sound(k,x,pid,m,now){
  if(k==="hit"){const v=m.v,l=v>19?"chess-capture":"chess-punch";if(now-(fxAt[k]||0)<45)return;fxAt[k]=now;if(!rec(l,Math.min(.75,.22+v*.024),wob(.2)*(v>19?1:1.25-Math.min(.4,v*.02))))K.FX.play(v>13?"crunch":"thud");if(v>19)rec("thud",.4,wob());return}
  if(k==="ko"){rec("impact",.6);rec("rocket-whoosh",.28,1.5,{len:1});if(!rec("crowd-ohhh",.26,1,{len:2.6,delay:.15}))K.FX.play("buzzer");return}
  const h=HEAR[k];if(!h||now-(fxAt[k]||0)<60)return;fxAt[k]=now;const r=h[0];if(k==="spring"&&feel()[3]&&rec(feel()[3],.5,wob(.08)))return;if(r&&rec(r[0],r[1],(r[2]||1)*wob(),r[3]))return;if(h[1])K.FX.play(h[1]);
}
/* footsteps for whoever is running, kept low */
function feet(now){if(!S)return;const f=feel();S.order.forEach(p=>{const m=S.players[p],n=Math.floor(m.run/1.9);if(steps[p]===n)return;steps[p]=n;if(m.st!=="on"||!m.on||Math.abs(m.vx)<2||now-stepAt<95)return;stepAt=now;rec("step-"+(m.on.ice?"ice":m.on.k==="ground"?f[2]:"metal"),.07,wob(.2))})}
const OUTS=["%a sent %b home","%a said good night to %b","%a dropped %b off","%a told %b no","%a put %b on the next flight"],SELF=["%b fell off","%b forgot about the edge","%b went for a walk"];
function events(now){
  const list=S.ev.splice(0),B=(x,y,c,n,s)=>{if(view)view.burst(x,y,c,n,s)};
  for(const [k,x,y,pid,m] of list){
    sound(k,x,pid,m,now);
    if(k==="hit"){const v=m.v,c=m.by?colOf(m.by):"#ffffff";B(x,y,[c,"#ffffff","#ffd23a"],Math.min(16,4+Math.round(v*.5)),3+v*.2);feelIt(pid,v>15?"H":"h");if(m.by)feelIt(m.by,"l")}
    else if(k==="guard"){B(x,y,["#9fe6ff","#fff"],5,3);feelIt(pid,"k")}else if(k==="nope"){B(x,y,["#fff6b0","#ffffff"],14,6);feelIt(pid,"n")}
    else if(k==="crack"){B(x,y,["#9fe6ff","#ffffff"],18,6);feelIt(pid,"c")}else if(k==="stuck"){B(x,y,["#ff8ac8","#ffd0ea"],8,3);feelIt(pid,"g")}
    else if(k==="ko"){
      B(Math.max(-15,Math.min(15,x)),Math.max(-5,Math.min(12,y)),[colOf(pid),"#ffffff","#ffd23a"],26,9);feelIt(pid,"o");if(m)feelIt(m,"K");const l=m?OUTS:SELF,t=l[(S.players[pid].outs*7+pid.charCodeAt(pid.length-1)+(m?S.players[m].kos*3:0))%l.length].split(/(%[ab])/);
      feed(t.filter(Boolean).map(w=>w==="%a"?tagOf(m):w==="%b"?tagOf(pid):document.createTextNode(w)));
      if(S.mode!=="records"&&S.players[pid].stock===1&&!S.over)big(nameOf(pid)+": last chance",1000);
    }
    else if(k==="out"){if(!S.over)big(nameOf(pid)+" is out!",1200)}
    else if(k==="special"){feelIt(pid,"x");closeUp(pid,now)}
    else if(k==="ready"){B(x,y+1,[colOf(pid),"#fff"],8,4);feelIt(pid,"y")}
    else if(k==="pop"){B(x,y,["#9fe6ff","#fff"],8,4);feelIt(pid,"p")}
    else if(k==="item"){B(x,y+.6,["#ffd23a","#fff"],10,4);feelIt(pid,"i");feed([tagOf(pid),document.createTextNode(" got "+SIM.ITEMS[m].name+". "+SIM.ITEMS[m].say+".")])}
    else if(k==="rec"){B(x,y,["#ffd23a","#fff"],5,3);feelIt(pid,"r")}
    else if(k==="slam")B(x,y+.1,["#ffffff","#ffe9b0"],12,5);else if(k==="splat")B(x,y+.1,["#ff9a3a","#ffd23a"],10,4);else if(k==="land")B(x,y,["#aab6e0"],3,1.5);else if(k==="crumble")B(x,y,["#ff9ad0","#ffe0f0"],8,3);else if(k==="double"||k==="rise")B(x,y,["#9fe6ff","#fff"],6,3);
    else if(k==="zoom")big("Sahab has the zoomies!",1300);
    else if(k==="lights"){big("Lights out! Everybody's shook",1800);K.Music.sync()}
    else if(k==="hold"){big(TEAM[m].name+": hold them!",1300);S.order.filter(p=>S.players[p].team===m).forEach(p=>feelIt(p,"y"));K.Music.sync()}
    else if(k==="unhold"){big("Dropped it!",900);K.Music.sync()}
    else if(k==="end"){const r=S.ranks()[0];if(view&&S.mode==="last"&&r)view.focus(r.pid);big(S.mode==="last"?nameOf(r.pid)+" wins!":m>=0?TEAM[m].name+" wins!":"Everybody's out!",2600);S.order.filter(p=>S.players[p].team===m).forEach(p=>feelIt(p,"w"));K.cue("win","win")}
  }
}
/* points: by place when everybody fights for themselves, four each for the winning team. Drones don't get any */
function finish(ended){
  const x=X();if(!x||K.H.phase!=="fight")return;const rp={},ppl=x.order.filter(p=>!drone(p));if(S)push();
  const r=S?S.ranks():[];x.place=r.map(p=>p.pid);x.winner=S&&S.over?S.winner:null;x.stats=Object.fromEntries(r.map(p=>[p.pid,[p.kos,p.outs,Math.round(p.dealt),p.recs]]));x.score=S?S.score:null;x.early=!S||!S.over||!!ended;
  if(!x.early){
    if(x.mode==="last")x.place.forEach((p,i)=>{if(!drone(p))rp[p]=[5,3,2][i]||1});
    else{ppl.forEach(p=>{rp[p]=x.team[p]===x.winner?4:1});const best=ppl.slice().sort((a,b)=>x.stats[b][0]-x.stats[a][0]||x.stats[b][2]-x.stats[a][2])[0];if(best){rp[best]++;x.mvp=best}}
    if(x.grow){const us=x.mode==="last"?!drone(x.place[0])&&!seat(x.place[0]):ppl.some(p=>x.team[p]===x.winner);heat=Math.max(0,Math.min(4,heat+(us?1:-1)))}
  }
  cancelAnimationFrame(raf);raf=0;hush();if(view)view.focus(null);K.addScores(rp);K.H.reveal={rp};K.setPhase("result");if(!x.early)K.FX.confetti(180);
}
const head=x=>x.early?"We'll call it a draw":x.mode==="last"?nameOf(x.place[0])+" is the last one standing!":x.winner>=0?TEAM[x.winner].name+" wins!":"Nobody's left standing";
const under=x=>{if(x.early||!x.place.length)return "The fight stopped early, so nobody gets points.";const w=x.place[0],s=x.stats[w];if(x.mode==="records")return "They held on to "+x.score[x.winner]+" records. The other side had "+x.score[1-x.winner]+".";
  if(x.mode==="last")return drone(w)?nameOf(w)+" is a computer, so that trophy goes back in the box.":s[0]+(s[0]===1?" knockout":" knockouts")+" at "+stageOf(x).name+".";return x.mvp?nameOf(x.mvp)+" did the most damage out there.":""};
const ord=n=>n+(n===1?"st":n===2?"nd":n===3?"rd":"th");
function pub(){const x=X();if(!x)return null;const end=K.H.phase==="result";return {order:x.order,who:x.who,team:x.team,mode:x.mode,stage:x.stage,style:x.style,ready:x.ready,st:x.st,left:x.left||{},col:x.col,max:x.max,place:end?x.place:null,stats:end?x.stats:null,winner:end?x.winner:null,early:end?x.early:null}}

function hud(){
  if(!ui||!ui.chips||!ui.title.isConnected||!S)return;const h=S.hold,R=S.mode==="records";
  if(R){ui.score.forEach((d,t)=>{d.n.textContent=S.score[t];d.box.classList.toggle("lead",h.team===t)});ui.goal.textContent=h.team>=0?Math.ceil(h.t)+"":"Get "+(S.goal||SIM.GOAL);ui.goal.classList.toggle("hold",h.team>=0)}
  else if(S.mode==="teams")ui.score.forEach((d,t)=>{d.n.textContent=S.order.reduce((a,p)=>a+(S.players[p].team===t?S.players[p].stock:0),0)});
  S.order.forEach(p=>{const c=ui.chips[p],m=S.players[p];if(!c)return;const pc=Math.round(m.pct);if(c.pc!==pc){c.pc=pc;c.p.textContent=pc+"%";c.p.style.color=SHOW.heat(pc)}
    if(c.h&&c.left!==m.stock){c.left=m.stock;c.h.textContent="\u2665".repeat(Math.max(0,m.stock))+"\u2661".repeat(Math.max(0,x0().max-Math.max(0,m.stock)));c.h.setAttribute("aria-label",m.stock+" chances left")}
    if(c.r)c.r.textContent=m.recs+" \u266A";c.m.style.width=Math.round(m.mt*100)+"%";const st=m.stock<=0?"gone":m.st+(m.mt>=1?" full":"");if(c.st!==st){c.st=st;c.d.className="rb-chip bw-chip "+st;c.s.textContent=m.stock<=0?"Out":m.st==="bench"?"Up next":""}});
}
const x0=()=>X()||{max:3};
function load3d(){if(window.GN_RUN3D&&!view&&!noView)GN_RUN3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()})}
function face(x,p){const f=SIM.of(styleOf(x,p)),d=el("div",{class:"bw-face"+(x.ready[p]||drone(p)?" on":"")},pic(p,x.ready[p]||drone(p)?AV.isFamily(avId(p))?"surge":"power":"idle"),el("b",{text:nameOf(p)}),el("span",{text:f.kind}),el("small",{text:drone(p)||seat(p)?"Computer":x.ready[p]?"Ready":"Getting ready\u2026"}));d.style.setProperty("--p",teams(x)?TEAM[x.team[p]].c:colOf(p));return d}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="pick"){
    const us=x.order.filter(p=>!drone(p)&&!seat(p)),n=us.filter(p=>x.ready[p]).length,st=stageOf(x);load3d();
    main.append(el("p",{class:"eyebrow",text:MODES[x.mode].name+" \u00B7 "+st.name}),el("p",{class:"big-msg",text:"Who's fighting?"}),el("p",{class:"sub",text:"Your trick and your super are on your phone."}),
      teams(x)?el("div",{class:"bw-sides"},...[0,1].map(t=>{const d=el("div",{class:"bw-side"},el("h3",{text:TEAM[t].name}),el("div",{class:"bw-line"},...x.order.filter(p=>x.team[p]===t).map(p=>face(x,p))));d.style.setProperty("--p",TEAM[t].c);return d})):el("div",{class:"bw-line"},...x.order.map(p=>face(x,p))),
      el("button",{class:"btn-big",text:n<us.length?"Start anyway":"Square up",onclick:begin}));
    side.append(el("div",{class:"panel"},el("h3",{text:"How it goes"}),el("ul",{class:"turn-log"},...["Every hit makes them more shook. That's the number over their head.","The higher the number, the farther they fly. Send them off the edge.","Fell off? Jump again, then push Up and tap your trick to get back.",x.mode==="records"?"Pick up records. "+SIM.GOAL+" for your side, held for "+SIM.HOLD+" seconds, wins it. Get hit hard and you drop some.":x.max+" chances each. Last "+(x.mode==="teams"?"team":"one")+" standing wins.",st.name+": "+st.tip,x.order.length>SIM.CAP?"Eight fight at a time. The rest come in when somebody's out.":"Sahab isn't fighting. That cat does bring gifts, though."].map(t=>el("li",{text:t})))));return;
  }
  if(ph==="fight"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Square Up needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>finish(true)}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Building "+stageOf(x).name+"\u2026"}));load3d();return}
    ui={chips:{},title:el("b",{text:stageOf(x).name}),feed:el("div",{class:"bw-feed","aria-live":"polite"}),big:el("div",{class:"rb-big","aria-live":"polite"}),cut:el("div",{class:"rb-cut","aria-live":"polite"}),goal:el("b",{class:"bw-goal"})};
    ui.score=teams(x)?[0,1].map(t=>{const n=el("b",{text:"0"}),box=el("span",{class:"bw-score"},el("small",{text:TEAM[t].name}),n);box.style.setProperty("--c",TEAM[t].c);box.style.setProperty("--t",inkOn(TEAM[t].c));return {n,box}}):[];
    const chips=el("div",{class:"rb-chips bw-chips"+(x.order.length>5?" many":"")},...x.order.map(p=>{const c={p:el("b",{class:"bw-pct",text:"0%"}),m:el("u"),s:el("small"),h:x.mode==="records"?null:el("i",{class:"bw-hearts",role:"img"}),r:x.mode==="records"?el("i",{class:"bw-hearts"}):null,st:"",pc:-1,left:-1};
      c.d=el("span",{class:"rb-chip bw-chip"},pic(p,"idle","sm"),el("span",{class:"bw-who"},el("span",{text:nameOf(p)}),c.h||c.r),c.p,c.s,el("i",{class:"rb-meter"},c.m));c.d.style.setProperty("--c",colOf(p));c.d.style.setProperty("--tm",teams(x)?TEAM[x.team[p]].c:colOf(p));ui.chips[p]=c;return c.d}));
    main.append(el("div",{class:"rpg-stage bk bw"},el("div",{class:"bk-hud"},el("div",{class:"bk-title"},ui.title,el("span",{text:stageOf(x).tip})),ui.score.length?el("div",{class:"bw-scores"},ui.score[0].box,x.mode==="records"?ui.goal:el("small",{text:"chances left"}),ui.score[1].box):null),view.el,el("div",{class:"rpg-foot"},chips,el("button",{class:"btn-chalk btn-small",text:"End the fight",onclick:()=>finish(true)}))));
    view.el.querySelectorAll(".rb-big,.rb-cut,.bw-feed").forEach(n=>n.remove());view.el.append(ui.feed,ui.cut,ui.big);setup();hud();return;
  }
  if(ph==="result"){
    const top=x.early?[]:x.mode==="last"?x.place.slice(0,3):x.place.filter(p=>x.team[p]===x.winner).slice(0,6);
    main.append(el("p",{class:"verdict win",text:head(x)}),el("p",{class:"sub",text:under(x)}),el("div",{class:"bk-faces"},...top.map(p=>pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.mode==="last"?"First place: +5, second: +3, third: +2, everybody else: +1.":"The winning team: +4 each. Everybody else: +1. Most knockouts: +1 more."}));main.append(sb);K.resultFooter(main);
    const ul=el("ul",{class:"turn-log"});x.place.forEach((p,i)=>{const s=x.stats[p];ul.append(el("li",{class:drone(p)?"":"k-got"},el("span",{class:"bk-row"},pic(p,"idle","sm"),(x.mode==="last"?ord(i+1)+" ":"")+nameOf(p)),el("b",{text:s[0]+" \u00B7 "+s[1]+" \u00B7 "+s[2]+"%"})))});
    side.append(el("div",{class:"panel"},el("h3",{text:"Knockouts \u00B7 falls \u00B7 damage"}),ul));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let pad=null,line=null,lineRound=0,me=null,stat=null,sentAt=0,sentT="",late=0;const fresh0=()=>({x:0,y:0,jh:0,j:0,ah:0,a:0,t:0,s:0});me=fresh0();
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{try{const a=JSON.parse(m),was=stat;stat=a;felt(was,a);paint()}catch(e){}},()=>paint());line.start();
}
/* what just happened to you, in your hand. Android phones shake. An iPhone can't, so it flashes and makes a sound when you take a big hit or go out,
   and flashes once when your super is ready. Never more than two flashes in a second, and with reduced motion on the phone it's a slow, faint one */
const BUZZ={h:30,H:[60,25,80],k:18,n:[15,20,30],c:[80,40,80],g:[20,20,20,20,20],o:[160,60,160],K:[40,40,120],l:12,r:9,i:[25,30,25],y:[25,40,25],x:[60,30,120],p:[25,30,25],w:[40,50,40,50,160]},LOUDEST="woKxcHgnyhpiklr";
let flashAt=0;
function flash(c,soft){const n=performance.now();if(!pad||n-flashAt<520)return;flashAt=n;const f=pad.flash;f.className="rb-flash";f.style.setProperty("--f",c);void f.offsetWidth;f.className="rb-flash go"+(soft||K.FX.reduce?" soft":"")}
function feelPhone(k){
  K.FX.vibrate(BUZZ[k]);if(!window.GN_HAPTICS||!GN_HAPTICS.ios)return;
  if(k==="o"||k==="H"||k==="c"){flash("#fff3d6");K.FX.play("ouch")}else if(k==="h")flash("#fff3d6",1);else if(k==="n"||k==="K"){flash("#ffe27a",1);K.FX.play("popb")}else if(k==="y")flash("#7dff8a",1);
}
/* a = [state, how shook, chances, super, tricks, records, still in it, how many things happened, the last four of them] */
function felt(was,a){if(!was)return;const n=(a[7]||0)-(was[7]||0),l=n>0?String(a[8]||"").slice(-n):"";if(l)feelPhone([...LOUDEST].find(k=>l.includes(k))||"l")}
const say=()=>[me.x.toFixed(2),me.y.toFixed(2),me.jh,me.j,me.ah,me.a,me.t,me.s].join("|");
/* straight to the TV when we can; otherwise through the room, which takes about ten messages a second */
function send(force){
  const t=say(),now=performance.now();if(line&&line.post(t)){sentT=t;return}
  if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t});
}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((me.x||me.y||me.jh||me.ah)&&performance.now()-sentAt>1000)send(true)},70);
function makePad(){
  const knob=el("i"),ring=el("div",{class:"rb-ring"},knob),zone=el("div",{class:"rb-zone bw-zone",role:"application","aria-label":"Slide your thumb to move. Down is guard."},ring,el("span",{class:"bw-hint",text:"Down to guard"}));
  const mk=(cls,t)=>{const n=el("span",{text:t}),b=el("button",{type:"button",class:cls},n);return [b,n]},[hit]=mk("bw-hit","Hit"),[jump]=mk("rb-jump bw-jump","Jump"),[trick,tn]=mk("bw-trick","Trick");
  const dots=el("em",{class:"bw-dots","aria-hidden":"true"},el("i"),el("i"));trick.append(dots);
  const sf=el("u"),sn=el("span"),ss=el("small"),spec=el("button",{type:"button",class:"rb-spec"},sf,sn,ss),flash=el("i",{class:"rb-flash","aria-hidden":"true"}),head=el("b"),note=el("span"),pct=el("em",{class:"bw-pct"}),face=el("div",{class:"rb-face"});
  const box=el("div",{class:"rb-pad bw-pad"},el("div",{class:"rb-top"},face,el("div",null,head,note),pct),zone,el("div",{class:"rb-btns bw-btns"},spec,trick,jump,hit),flash);
  /* the ring goes to wherever your thumb lands */
  let id=null,ox=0,oy=0;const RAD=54;
  const move=e=>{let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy);if(d>RAD){dx*=RAD/d;dy*=RAD/d}const f=v=>{const a=Math.abs(v/RAD);return a<.2?0:Math.sign(v)*Math.min(1,(a-.2)/.65)};me.x=f(dx);me.y=-f(dy);knob.style.transform=`translate(${dx}px,${dy}px)`;send()};
  zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}ring.style.transform="";const r=ring.getBoundingClientRect(),z=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,m=r.width/2;
    if(Math.hypot(e.clientX-cx,e.clientY-cy)<40){ox=cx;oy=cy}else{ox=Math.max(z.left+m,Math.min(z.right-m,e.clientX));oy=Math.max(z.top+m,Math.min(z.bottom-m,e.clientY));ring.style.transform=`translate(${ox-cx}px,${oy-cy}px)`}zone.classList.add("on");move(e)});
  zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});
  const off=e=>{if(e.pointerId!==id)return;id=null;me.x=me.y=0;knob.style.transform=ring.style.transform="";zone.classList.remove("on");send()};["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,off));
  const press=(b,down,up)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");down();send()});["pointerup","pointercancel"].forEach(k=>b.addEventListener(k,()=>{b.classList.remove("on");if(up)up();send()}))};
  press(jump,()=>{me.jh=1;me.j++;K.FX.vibrate(10)},()=>{me.jh=0});press(hit,()=>{me.ah=1;me.a++;K.FX.vibrate(12)},()=>{me.ah=0});press(trick,()=>{me.t++;K.FX.vibrate(16)});press(spec,()=>{if(spec.classList.contains("ready")){me.s++;K.FX.vibrate(40)}});
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {box,head,note,pct,face,tn,trick,dots,spec,sf,sn,ss,flash,zone};
}
/* a keyboard works too, for anybody on a laptop: arrows or WASD, space to jump, J hit, K trick, L super */
const keys={},KEYS={" ":"j",j:"a",x:"a",k:"t",c:"t",l:"s",v:"s",arrowleft:"l",a:"l",arrowright:"r",d:"r",arrowup:"u",w:"u",arrowdown:"d",s:"d"};
function key(e,down){
  if(!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey||e.altKey)return;const k=KEYS[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(e.repeat)return;keys[k]=down;
  if(k==="j"){me.jh=down?1:0;if(down)me.j++}else if(k==="a"){me.ah=down?1:0;if(down)me.a++}else if(k==="t"){if(down)me.t++}else if(k==="s"){if(down&&pad.spec.classList.contains("ready"))me.s++}
  else{me.x=(keys.r?1:0)-(keys.l?1:0);me.y=(keys.u?1:0)-(keys.d?1:0)}send();
}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{Object.keys(keys).forEach(k=>{keys[k]=false});if(me.x||me.y||me.jh||me.ah){me.x=me.y=me.jh=me.ah=0;send()}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const id=K.P.pid,fresh=line&&line.up&&stat,st=fresh?stat[0]:x.st[id],left=fresh?stat[2]:x.left[id]==null?x.max:x.left[id],av=(x.style||{})[id]||AV.norm(K.avOf(id).av,K.nameOf(id)),f=SIM.of(av),m=MV.of(av),R=x.mode==="records",gone=!R&&left<=0;
  pad.box.dataset.st=gone?"gone":st;pad.head.textContent=gone?"You're out":st==="bench"?"You're up next":st==="bub"?"Coming back\u2026":R?"Your side needs "+SIM.GOAL:"\u2665".repeat(left)+"\u2661".repeat(Math.max(0,x.max-left));if(!R&&!gone&&st==="on")pad.head.setAttribute("aria-label",left+" chances left");else pad.head.removeAttribute("aria-label");
  pad.note.textContent=gone?"Watch the TV. Somebody's about to get theirs.":st==="bench"?R?"You come in when a teammate gets knocked out.":"You come in when somebody's out.":st==="bub"?"Slide to pick a spot. Tap Jump to drop.":"Up + Trick gets you back.";
  pad.pct.textContent=!fresh?"":R?stat[5]+" \u266A":stat[1]+"%";pad.pct.style.color=fresh&&!R?SHOW.heat(stat[1]):"";const c=(x.col||{})[id]||"#7dff8a";pad.box.style.setProperty("--me",c);pad.box.style.setProperty("--ink",inkOn(c));
  pad.tn.textContent=f.trick.name;const am=fresh?stat[4]:2;[...pad.dots.children].forEach((d,i)=>{d.className=am>=i+1?"full":""});pad.trick.classList.toggle("wait",am<1);
  const mt=fresh?stat[3]:0,rdy=mt>=1&&st==="on";pad.sn.textContent=m.name;pad.ss.textContent=rdy?"Ready!":Math.floor(mt*100)+"%";pad.sf.style.width=mt*100+"%";pad.spec.classList.toggle("ready",rdy);pad.spec.setAttribute("aria-label",m.name+(rdy?". Ready.":""));
}
function live(v,s){if(s.phase!=="fight"||!pad||!pad.box.isConnected||pad.round!==s.round||!s.ext||!s.ext.order.includes(K.P.pid))return false;paint();return true}
/* what the supers do here, where everybody else is the target */
const SUPERSAY={ennis:"Draws a road of light and knocks everybody off it.",coral:"Your side speeds up, everybody else slows down.",essence:"Drops the bar. Everybody on the ground goes up.",eden:"One huge shot, straight across.",smooth:"The whole room slows down, then the beat drops.",auntie:"Feeds you, so you're less shook. Pushes everybody else back.",unc:"Slams a domino that shakes everybody loose.",puffs:"Floats people up in bubbles, then pops them.",locs:"A wave rolls across and takes people with it.",fro:"They have to dance. Then the floor drops.",cap:"A pitch nobody can stop.",queen:"Pulls people out of the air and holds them down."};
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;const own=AV.norm(K.avOf(id).av,K.nameOf(id));
  if(s.phase==="pick"&&x.order.includes(id)){
    connect(s);const av=x.style[id]||own,f=SIM.of(av),m=MV.of(av),T=x.mode!=="last"?TEAM[x.team[id]]:null;
    const row=(n,t,d)=>el("p",{class:"rb-yours"},el("b",{text:n+": "+t}),el("span",{text:d}));
    v.append(el("p",{class:"big-msg",text:x.ready[id]?"You're in":T?"You're on "+T.name:"Square up"}),el("div",{class:"bw-you"},K.pic(id,x.ready[id]?"win":"idle","xl full")),row("Trick",f.trick.name,f.trick.say),row("Super",m.name,SUPERSAY[av]||m.say),
      el("button",{class:"btn-big",type:"button",text:x.ready[id]?"Waiting for the others":"I'm ready",disabled:x.ready[id]?"":null,onclick:()=>{K.act("pick",{ready:1});K.FX.play("pop")}}),
      el("details",{class:"bw-styles",open:pickOpen?"":null,ontoggle:e=>{pickOpen=e.target.open}},el("summary",{text:"Fight like somebody else"}),el("div",{class:"rpg-picks rb-picks"},...STYLES.slice().sort((a,b)=>(b===own)-(a===own)).map(k=>{const b=el("button",{type:"button","aria-pressed":String(k===av),onclick:()=>{K.act("pick",{style:k});K.FX.play("pop")}},el("b",{text:(k===own?"You":AV.LIST.find(a=>a.id===k).name)+", "+SIM.F[k].kind}),el("small",{text:SIM.F[k].trick.name+" and "+MV.of(k).name}));b.style.setProperty("--p",AV.color(k));return b}))));return;
  }
  if(s.phase==="fight"&&x.order.includes(id)){connect(s);if(!pad)pad=makePad();if(pad.round!==s.round){pad.round=s.round;stat=null;me=fresh0();sentT="";pad.face.textContent="";pad.face.append(K.pic(id,"idle"))}v.append(pad.box);paint();send(true);return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0,pl=(x.place||[]).indexOf(id),st=(x.stats||{})[id],won=!x.early&&(x.mode==="last"?pl===0:x.team[id]===x.winner);
    v.append(el("p",{class:"verdict "+(won?"win":""),text:x.early?"That's a draw":won?x.mode==="last"?"Last one standing!":"Your team won!":x.mode==="last"&&pl>0?"You came in "+ord(pl+1):"Next time!"}),el("p",{class:"sub",text:(st?st[0]+(st[0]===1?" knockout, ":" knockouts, ")+st[1]+(st[1]===1?" fall. ":" falls. "):"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next fight."}));
}
let pickOpen=false;

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Square Up",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody fights on the TV, and your phone is the controller."},
    rules:["Everybody's in the same arena on the TV. Slide your left thumb to move. Tap Jump, and tap it again in the air.","Tap Hit. Slide a direction while you tap and it's a different hit. Hold it down on the ground to wind up the big one.","Every hit makes somebody more shook. The higher their number, the farther they fly.","You're only out when you go past the edge. Everybody gets three chances.","Fell off? Jump again in the air, then slide up and tap Trick. You can grab the edge too.","Slide down to guard. Guard right as a hit lands and it bounces back on them.","Trick is your own move. You have two, and they fill back up.","Your super fills when you hit and when you get hit. When it's glowing, use it.","Sahab brings gifts: Sweet Tea calms you down, Hot Sauce makes you hit harder, Fresh Kicks make you faster and a Gold Record fills your super. Watch out for the zoomies.","Three ways to play: Last One Standing, Two Teams, and Record Grab, where your side has to hold ten records for ten seconds.","Ten arenas, and every one has a trick of its own. Eight fight at a time. Bigger families come in when somebody's out."]},
  defaults:{mode:"last",sides:"mix",fill:"4",tough:"grow",stage:""},upgrades:UPS,
  /* for tournaments: ten arenas to pick from. Nobody loses as a crew here, so a fight never costs the family a chance */
  levels:ST.LIST.map(q=>({id:q.id,name:q.name,say:q.say,place:(window.GN_STAGES&&GN_STAGES.get(q.id)||{}).place,set:{stage:q.id}})),tour:{set:{}},won(){return null},crew:false,
  /* a computer player with a seat is always ready. During the fight the loop above drives it */
  cpu(pid){const x=X();return x&&K.H.phase==="pick"&&!x.ready[pid]?{type:"pick",ready:1}:null},
  freeze(){return S&&K.H.phase==="fight"&&!S.over?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"pick",cardPhases:[],
  init(core){K=core;window.__bwHost=()=>({H:K.H,S,view,wire})},
  auto(ph){const x=X();if(!x||ph!=="pick")return null;const on=x.order.filter(p=>!drone(p)&&!seat(p)&&here(p));return {secs:90,all:on.length>0&&on.every(p=>x.ready[p]),wait:2500,label:"Starting",next:"Start the fight",go:begin}},
  /* Fix controls: a new pad, same counters, so the TV doesn't take it for a press. hello: that phone may have started from zero, so the TV listens first */
  fresh(){if(!pad)return;const o=pad;pad=makePad();pad.round=o.round;pad.face.append(...o.face.childNodes);o.box.remove();me.x=me.y=me.jh=me.ah=0},hello(pid){delete heard[pid]},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){return ph==="pick"?["Who's fighting?","Square Up"]:ph==="fight"?[stageOf(X()).name,"Square Up"]:ph==="result"?["Final score","Square Up"]:null},
  cine(p){
    const x=X();if(!x)return null;const us=l=>K.cineCast(l.filter(q=>!drone(q)));
    if(p==="pick")return ["intro",{eyebrow:MODES[x.mode].name,title:stageOf(x).name,sub:stageOf(x).say,who:us(x.order),sahab:"nap",where:[stageOf(x).name,stageOf(x).where],by:"trip",ms:4600}];
    if(p==="result"&&!x.early){const w=x.mode==="last"?x.place.slice(0,1):x.place.filter(q=>x.team[q]===x.winner);return ["win",{eyebrow:stageOf(x).name,title:head(x),sub:under(x),who:us(w).length?us(w):us(x.place).slice(0,3),sahab:"win"}]}
    return null;
  },
  music(ph){return ph==="fight"?["tense",.13]:["party",.3]},
  score(ph){return ph==="fight"?(S&&(S.lights||S.hold.team>=0||S.mode==="last"&&S.order.filter(p=>S.players[p].stock>0).length<3)?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
