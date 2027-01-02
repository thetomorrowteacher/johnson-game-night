/* I Got Next (id "arcade"): a wall of four quick arcade games on the TV. Tap one on your phone and it starts.
   games/arc-kit.js is what the action games share, arc-bugs.js, arc-fight.js, arc-soak.js and arc-trunk.js are the rules of each cabinet, games/arc-show.js draws them, and this file is the arcade around them.
   link.js carries button presses straight from phone to TV, the same way Square Up does it (games/brawl.js): a press says the whole state of the pad, so a lost message never loses a hit.
   There is no practice round on purpose. The TV shows the two things to know while everybody finds their thumbs. */
(function(){
"use strict";
const ID="arcade",A=window.GN_ARC,AV=window.GN_AV,CABS=A.CABS,ORDER=["bugs","fight","soak","trunk"];
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p);
/* helpers nobody is holding a phone for are made up here. Computer players have a seat in the room and score like anybody else */
const drone=p=>/^cpu\d/.test(p),seat=p=>{const q=K.H&&K.H.roster.find(q=>q.pid===p);return !!(q&&q.cpu)};
const nameOf=p=>drone(p)?((X().who||{})[p]||{}).name||"Helper":K.nameOf(p),avId=p=>drone(p)?((X().who||{})[p]||{}).av||"smooth":AV.norm(K.avOf(p).av,K.nameOf(p));
const pic=(p,mood,cls)=>drone(p)?AV.el(avId(p),mood||"idle",cls):K.pic(p,mood,cls),colOf=p=>(X().col||{})[p]||AV.color(avId(p));
const SPARE=["#ff7a1a","#12b5c9","#ff5fa8","#8a5cff","#7ac70c","#ffffff","#b8743a","#ff4d4d","#00d1a0","#ffd9a0"];
function colours(ids){const o={},taken=new Set();ids.forEach(p=>{const c=AV.color(avId(p));if(!taken.has(c)){taken.add(c);o[p]=c}});ids.forEach(p=>{if(!o[p]){const c=SPARE.find(q=>!taken.has(q))||"#ffffff";taken.add(c);o[p]=c}});return o}
const inkOn=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.04?v/12.92:Math.pow((v+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return (l+.05)/.055>1.05/(l+.05)?"#15130e":"#ffffff"};
const cabOf=x=>CABS[x&&x.cab]||null,boardOf=x=>cabOf(x).boards[(x.board||0)%cabOf(x).boards.length];

/* ---------- on the TV ---------- */
let S=null,view=null,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,goAt=0,heard={},wire=null,ui=null,news={},fxAt={},setupAt=0;
/* which board of each cabinet this room is up to. Winning opens the next one */
const next=()=>K.H.arc||(K.H.arc={});
function cfgRows(box,c,set,segRow){box.append(segRow("Computer helpers",[["0","Just us"],["3","Up to 3 players"],["4","Up to 4 players"]],c.fill,set("fill"),"Your phones pick the game, so there's nothing else to set up."))}
async function deal(ids){
  const c=K.cfg(ID),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  const q=K.H.level&&K.H.level.set||{},order=K.shuffle(ids),who={},taken=new Set(ids.map(avId));K.H.round=r.round;stop();
  K.shuffle(AV.LIST.filter(a=>!taken.has(a.id)&&!AV.isFamily(a.id))).slice(0,Math.max(0,(+c.fill||0)-ids.length)).forEach((a,i)=>{who["cpu"+i]={av:a.id,name:a.name};order.push("cpu"+i)});
  const x=K.H.ext={order,who,cab:CABS[q.cab]?q.cab:null,board:q.board||0,votes:{},st:{},tk:{},max:window.GN_TOUR?GN_TOUR.full():3};x.col=colours(order);if(!view)view=A.show();
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},250)}
const voters=x=>x.order.filter(p=>!drone(p)&&!seat(p)&&here(p)),count=x=>{const n={};Object.values(x.votes).forEach(v=>{n[v]=(n[v]||0)+1});return n};
/* the cabinet most people tapped. A tie is settled by a coin */
function choose(x){const n=count(x),m=Math.max(0,...Object.values(n)),l=m?ORDER.filter(k=>n[k]===m):ORDER;return l[Math.floor(Math.random()*l.length)]}
function begin(id){const x=X();if(!x||K.H.phase!=="floor")return;x.cab=typeof id==="string"&&CABS[id]?id:choose(x);x.board=(next()[x.cab]||0)%CABS[x.cab].boards.length;K.FX.play("join");K.setPhase("play")}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="vote"&&K.H.phase==="floor"&&CABS[p.cab]){x.votes[p.pid]=p.cab;K.FX.play("pop");tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.players[pid]||typeof t!=="string"||t.length>400)return;
  if(t[0]==="T"){if(S.cab!=="trunk"||goAt!==1)return;const v=t.split("|"),k=S.players[pid].k;S.place(pid,+v[1],CABS.trunk.unpack(v[2]));if(S.players[pid].k!==k)postAt=0;return}
  const v=t.split("|").map(Number);if(v.length!==7||!v.every(Number.isFinite)||S.cab==="trunk")return;const [a,b,jh,j,ah,h,s]=v,c=n=>Math.max(-1,Math.min(1,n));
  heard[pid]=performance.now();S.input(pid,{x:c(a),y:c(b),jh:jh?1:0,j,ah:ah?1:0,a:h,s});
}
function setup(){
  const x=X(),k=K.H.round+"."+K.H.code;if(simKey===k&&S)return;simKey=k;heard={};news={};const seed=K.H.round*131+[...String(K.H.code)].reduce((a,c)=>(a*7+c.charCodeAt(0))%9973,0);
  S=cabOf(x).make({order:x.order,av:Object.fromEntries(x.order.map(p=>[p,avId(p)])),seed,board:x.board,quarters:x.max});
  x.seed=seed;if(S.cab==="trunk")tell();
  S.cpus=x.order.filter(p=>drone(p)||seat(p));goAt=0;acc=0;setupAt=performance.now();view.start(S,infos());cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
const infos=()=>Object.fromEntries(X().order.map(p=>{const c=colOf(p),av=avId(p);return [p,{av,name:nameOf(p),color:c,ink:inkOn(c),fam:AV.isFamily(av)}]}));
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey=""}
function big(t,ms){if(!ui||!ui.big)return;ui.big.textContent=t;ui.big.classList.remove("in");void ui.big.offsetWidth;ui.big.classList.add("in");clearTimeout(ui.bt);ui.bt=setTimeout(()=>ui.big.classList.remove("in"),ms||900)}
/* something a phone should be able to feel: h hit, o you're down, p back in, y special ready, x special used, l you landed one, i picked something up, w the crew won, q packed a trunk */
function feelIt(pid,k){if(!S.players[pid]||drone(pid))return;const n=news[pid]||(news[pid]=[0,""]);n[0]++;n[1]=(n[1]+k).slice(-4);if(k!=="l")postAt=0}
const INTRO=3600;
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="play"){raf=0;return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;const busy=K.CINE.playing();
  /* the two things to know stay up while the pictures load, and never longer than they have to */
  if(!goAt&&!busy&&view.el.isConnected&&(view.ready()||now-setupAt>5000))goAt=now+INTRO;
  if(goAt&&goAt!==1&&now>=goAt){goAt=1;if(ui&&ui.how)ui.how.classList.add("off");big("GO!",800);K.FX.play("whistle");S.order.forEach(p=>feelIt(p,"p"))}
  if(goAt===1&&!busy){
    for(const p in heard){const i=S.players[p].in;if(i&&(i.x||i.y||i.jh||i.ah)&&now-heard[p]>(wire&&wire.up(p)?700:2600))S.input(p,Object.assign({},i,{x:0,y:0,jh:0,ah:0}))}
    acc+=dt;while(acc>=1/60){acc-=1/60;if(!S.over)S.cpus.forEach(p=>{const i=cabOf(X()).cpu(S,p);if(i)S.input(p,Object.assign({},i))});S.step(1/60)}
    events(now);if(S.over&&!S.overAt)S.overAt=now;
  }
  view.draw(S,dt);
  if(now-hudAt>120){hudAt=now;hud()}if(now-postAt>150){postAt=now;push()}
  if(S&&S.overAt&&now-S.overAt>(S.won?3000:2200))finish();
}
/* what each phone needs to know, several times a second when the straight line is open */
function push(){
  const x=X(),T=S.cab==="trunk";let moved=0;S.order.forEach(p=>{const m=S.players[p];if(!drone(p)&&wire)wire.post(p,JSON.stringify(T?[m.st,m.k,Math.ceil(S.left),m.score,...(news[p]||[0,""])]:[m.st,m.hp,+m.mt.toFixed(2),m.score,...(news[p]||[0,""])]));
    if(x.st[p]!==m.st){x.st[p]=m.st;moved=1}if(T&&x.tk[p]!==m.k){x.tk[p]=m.k;moved=1}});
  if(moved)tell();
}
/* ---------- what it sounds like: recordings from the sfx folder (sfx.js), and the small built-in sounds until those have loaded ---------- */
const rec=(n,vol,rate,o)=>!!(window.GN_FX&&GN_FX.rec&&GN_FX.rec(n,Object.assign({vol,rate:rate||1},o))),wob=k=>1+(Math.random()-.5)*(k||.14);
const HEAR={pop:[["impact",.16,1.8,{len:.5}],"crunch"],tink:[["ding",.03,1.8,{len:.15}],null],dive:[["transition-air",.1,1.6,{len:.6}],null],spray:[["rocket-whoosh",.35,1.3,{len:1}],"whoosh"],wave:[["warn",.25],"tick"],boss:[["dragon-rumble",.4,1,{len:2}],"slam"],fan:[["fire",.16,1.4],"tick"],call:[["warn",.3,.8],"buzzer"],warn:[["warn",.35],"tick"],
  hit:[["chess-punch",.28],"thud"],smack:[["chess-capture",.45],"crunch"],swing:[["sword",.05,1.5,{len:.25}],null],jump:[["jump",.11],"hop"],land:[["land",.14],null],box:[["crumble",.35,1.3],"crunch"],slam:[["thud",.6],"slam"],wind:[["racer-boost",.05,1.6,{len:.5}],null],charge:[["riser",.2,1.8,{len:.5}],null],super:[["shock",.5],"slam"],
  steam:[["fire",.12,1.7,{len:.5}],"popb"],squirt:[["transition-air",.025,2.2,{len:.2}],null],drip:[null,null],splash:[["impact",.4,.9],"slam"],spit:[["fire",.1,1.5,{len:.4}],null],whoosh:[["transition-air",.2],"swoosh"],
  hurt:[["chess-punch",.4,.75],"ouch"],down:[["powerdown",.3],"thud"],gift:[["chime",.4,1.1],"solve"],ready:[["chime",.3,1.5],"accept"],quarter:[["ding",.35,1.2],"record"],next:[["ui-blip",.3,1.2],"join"],shield:[["shield",.3],"popb"],bossdown:[["impact",.6],"slam"],go:[["chime",.3,.9],"accept"],
  put:[["land",.18,1.3],"tick"],packed:[["chime",.4,1.2],"solve"],first:[["crowd-ovation",.2,1,{len:2}],"record"]};
/* how often each may be heard, so forty bugs don't make forty noises */
const GAP={tink:90,squirt:150,hit:50,pop:60,land:140,steam:80,put:80};
function sound(k,now){const h=HEAR[k];if(!h||now-(fxAt[k]||0)<(GAP[k]||60))return;fxAt[k]=now;const r=h[0];if(r&&rec(r[0],r[1],(r[2]||1)*wob(),r[3]))return;if(h[1])K.FX.play(h[1])}
function events(now){
  for(const e of S.ev.splice(0)){
    const [k,,,pid,m]=e;sound(k,now);view.event(e);
    if(k==="hurt")feelIt(pid,"h");else if(k==="down")feelIt(pid,"o");else if(k==="next")feelIt(pid,"p");else if(k==="ready")feelIt(pid,"y");else if(k==="spray"||k==="super"||k==="splash")feelIt(pid,"x");else if(k==="hit"||k==="smack")feelIt(pid,"l");else if(k==="gift")feelIt(pid,"i");else if(k==="packed")feelIt(pid,"q");
    if(k==="boss"){big(m+"!",1700);K.Music.sync()}else if(k==="quarter")big("There goes a quarter",900);else if(k==="first")big(nameOf(pid)+" packed them all! "+Math.ceil(S.left)+" seconds left",2000);
    else if(k==="won"){big(S.cab==="trunk"?nameOf(S.ranks()[0])+" wins!":"You did that!",2800);S.order.forEach(p=>feelIt(p,"w"));K.cue("win","win")}else if(k==="lost"){big("Out of quarters",2000);K.FX.play("lose")}
  }
}
/* points: a crew that wins gets three each, and the best score one more. The puzzle is everybody for themselves: five, three, two, one */
function finish(early){
  const x=X();if(!x||K.H.phase!=="play")return;const rp={};if(S)push();const r=S?S.ranks():x.order;x.place=r;x.score=S?Object.fromEntries(r.map(p=>[p,S.players[p].score])):{};x.beat=S?Object.fromEntries(r.map(p=>[p,S.players[p].beat])):{};x.early=!S||!S.over||early===true;x.won=!x.early&&S.won;x.secs=S?Math.round(S.t):0;
  if(!x.early){if(x.cab==="trunk")r.forEach((p,i)=>{if(!drone(p))rp[p]=[5,3,2][i]||1});else{r.forEach(p=>{if(!drone(p))rp[p]=x.won?3:1});const b=r.find(p=>!drone(p));if(b)rp[b]++;if(x.won)next()[x.cab]=(x.board+1)%cabOf(x).boards.length}}
  if(x.cab==="trunk"&&!x.early)next().trunk=(x.board+1)%cabOf(x).boards.length;
  cancelAnimationFrame(raf);raf=0;K.addScores(rp);K.H.reveal={rp};K.setPhase("result");if(x.won)K.FX.confetti(140);
}
const head=x=>x.early?"We'll call it there":x.cab==="trunk"?nameOf(x.place[0])+" can pack a trunk!":x.won?boardOf(x).bossName+" is finished!":"Out of quarters";
const under=x=>x.early?"Nobody gets points this time.":x.cab==="trunk"?x.beat[x.place[0]]+" of "+CABS.trunk.TRUNKS+" trunks. Same bags as everybody else.":x.won?"Next time you play "+cabOf(x).name+", it's "+cabOf(x).boards[(x.board+1)%cabOf(x).boards.length].name+".":"You were at "+boardOf(x).name+". Go back and get them.";
function pub(){const x=X();if(!x)return null;const end=K.H.phase==="result";return {order:x.order,who:x.who,col:x.col,cab:x.cab,board:x.board,seed:x.seed,votes:x.votes,st:x.st,tk:x.tk,up:K.H.phase==="floor"?Object.fromEntries(ORDER.map(k=>[k,next()[k]||0])):null,place:end?x.place:null,score:end?x.score:null,beat:end?x.beat:null,won:end?x.won:null,early:end?x.early:null}}
function hud(){
  if(!ui||!ui.chips||!S||S.cab==="trunk")return;S.order.forEach(p=>{const c=ui.chips[p],m=S.players[p];if(!c)return;if(c.v!==m.score){c.v=m.score;c.p.textContent=m.score}
    if(c.hp!==m.hp){c.hp=m.hp;c.h.textContent="\u2665".repeat(Math.max(0,m.hp))+"\u2661".repeat(Math.max(0,S.hearts-Math.max(0,m.hp)));c.h.setAttribute("aria-label",m.hp+" hearts left")}
    c.m.style.width=Math.round(m.mt*100)+"%";const st=m.st+(m.mt>=1&&m.st==="on"?" full":"");if(c.st!==st){c.st=st;c.d.className="rb-chip bw-chip arc-chip "+st;c.s.textContent=m.st==="gone"?"Out":m.st==="line"?"Got next":""}});
}
/* one cabinet on the wall */
function cabinet(id,x){
  const C=CABS[id],b=C.boards[(next()[id]||0)%C.boards.length],v=x.order.filter(p=>x.votes[p]===id);
  return el("button",{type:"button",class:"arc-cab"+(v.length?" on":""),"data-cab":id,onclick:()=>begin(id)},el("span",{class:"arc-screen"},el("img",{src:"tiles/arc-"+id+".jpg",alt:"",width:"800",height:"450",decoding:"async"})),el("b",{text:C.name}),el("span",{class:"arc-kind",text:C.kind}),el("small",{text:C.say}),el("em",{text:"Next up: "+b.name}),el("span",{class:"arc-who"},...v.map(p=>pic(p,"power","sm"))));
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="floor"){main.append(el("p",{class:"eyebrow",text:"The arcade"}),el("p",{class:"big-msg",text:"Which one?"}),el("p",{class:"sub",text:"Tap a game on your phone. The one with the most taps starts."}),el("div",{class:"arc-wall"},...ORDER.map(k=>cabinet(k,x))));return}
  if(ph==="play"){
    const C=cabOf(x),B=boardOf(x),T=x.cab==="trunk";ui={chips:{},big:el("div",{class:"rb-big","aria-live":"polite"})};
    ui.how=el("div",{class:"arc-how"},el("b",{text:C.name}),el("span",{text:B.name}),el("ol",null,...C.how.map(t=>el("li",{text:t}))));
    const chips=T?el("p",{class:"arc-line",text:C.say}):el("div",{class:"rb-chips bw-chips"+(x.order.length>5?" many":"")},...x.order.map(p=>{const c={p:el("b",{class:"bw-pct",text:"0"}),m:el("u"),s:el("small"),h:el("i",{class:"bw-hearts",role:"img"}),st:"",v:-1,hp:-1};c.d=el("span",{class:"rb-chip bw-chip arc-chip"},pic(p,"idle","sm"),el("span",{class:"bw-who"},el("span",{text:nameOf(p)}),c.h),c.p,c.s,el("i",{class:"rb-meter"},c.m));c.d.style.setProperty("--c",colOf(p));c.d.style.setProperty("--tm",colOf(p));ui.chips[p]=c;return c.d}));
    main.append(el("div",{class:"rpg-stage bk arc"},el("div",{class:"arc-fit"},view.el),el("div",{class:"rpg-foot"},chips,el("button",{class:"btn-chalk btn-small",text:"End the game",onclick:()=>finish(true)}))));
    view.el.querySelectorAll(".rb-big,.arc-how").forEach(n=>n.remove());view.el.append(ui.how,ui.big);setup();if(goAt===1)ui.how.classList.add("off");hud();return;
  }
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(x.won?"win":x.early?"":"lose"),text:head(x)}),el("p",{class:"sub",text:under(x)}),el("div",{class:"bk-faces"},...x.place.slice(0,x.cab==="trunk"?3:6).map(p=>pic(p,x.won?"win":"idle","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.cab==="trunk"?"First place: +5, second: +3, third: +2, everybody else: +1.":"Beat the boss: +3 each. If not: +1. Best score: +1 more."}));main.append(sb);K.resultFooter(main);
    const ul=el("ul",{class:"turn-log"});x.place.forEach(p=>ul.append(el("li",{class:drone(p)?"":"k-got"},el("span",{class:"bk-row"},pic(p,"idle","sm"),nameOf(p)),el("b",{text:String(x.score[p]||0)}))));
    side.append(el("div",{class:"panel"},el("h3",{text:cabOf(x).name+" high scores"}),ul));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let pad=null,line=null,lineRound=0,me=null,stat=null,sentAt=0,sentT="",late=0;const fresh0=()=>({x:0,y:0,jh:0,j:0,ah:0,a:0,s:0});me=fresh0();
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{try{const a=JSON.parse(m),was=stat;stat=a;felt(was,a);paint()}catch(e){}},()=>paint());line.start();
}
/* what just happened to you, in your hand. An iPhone can't shake from a web page, so it flashes instead, never more than twice a second (the same rules as Square Up) */
const BUZZ={h:[45,25,45],o:[160,60,160],p:[25,30,25],y:[25,40,25],x:[60,30,120],l:10,i:[25,30,25],w:[40,50,40,50,160],q:[30,40,80]},LOUDEST="woxhqypil";
let flashAt=0;
function flash(c,soft){const n=performance.now();if(!pad||!pad.flash||n-flashAt<520)return;flashAt=n;const f=pad.flash;f.className="rb-flash";f.style.setProperty("--f",c);void f.offsetWidth;f.className="rb-flash go"+(soft||K.FX.reduce?" soft":"")}
function felt(was,a){if(!was)return;const o=a.length-2,n=(a[o]||0)-(was[o]||0),l=n>0?String(a[o+1]||"").slice(-n):"";if(!l)return;const k=[...LOUDEST].find(k=>l.includes(k))||"l";K.FX.vibrate(BUZZ[k]);if(!window.GN_HAPTICS||!GN_HAPTICS.ios)return;if(k==="o"||k==="h")flash("#fff3d6",k==="h");else if(k==="y"||k==="q")flash("#7dff8a",1)}
const say=()=>pad&&pad.say?pad.say():[me.x.toFixed(2),me.y.toFixed(2),me.jh,me.j,me.ah,me.a,me.s].join("|");
/* straight to the TV when we can; otherwise through the room, which takes about ten messages a second */
function send(force){
  const t=say(),now=performance.now();if(line&&line.post(t)){sentT=t;return}
  if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t});
}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((pad.say||me.x||me.y||me.jh||me.ah)&&performance.now()-sentAt>1000)send(true)},70);
function makePad(cab){
  const C=CABS[cab],P=C.pad,knob=el("i"),ring=el("div",{class:"rb-ring"},knob),zone=el("div",{class:"rb-zone bw-zone",role:"application","aria-label":"Slide your thumb to move."},ring,el("span",{class:"bw-hint",text:cab==="soak"?"Slide up to aim up":cab==="bugs"?"Slide anywhere":"Slide to walk"}));
  const mk=(cls,t)=>el("button",{type:"button",class:cls},el("span",{text:t})),hit=P.a?mk("bw-hit",P.a):null,jump=P.j?mk("rb-jump",P.j):null,sf=el("u"),ss=el("small"),spec=el("button",{type:"button",class:"rb-spec"},sf,el("span",{text:P.s}),ss),fl=el("i",{class:"rb-flash","aria-hidden":"true"}),hd=el("b"),note=el("span"),pts=el("em",{class:"bw-pct"}),face=el("div",{class:"rb-face"});
  const box=el("div",{class:"rb-pad bw-pad arc-pad","data-cab":cab},el("div",{class:"rb-top"},face,el("div",null,hd,note),pts),zone,el("div",{class:"rb-btns arc-btns"},spec,jump,hit),fl);
  /* the ring goes to wherever your thumb lands, and follows when you slide past its edge */
  let id=null,ox=0,oy=0;const RAD=54;
  const move=e=>{let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy);if(d>RAD){ox+=dx*(1-RAD/d);oy+=dy*(1-RAD/d);dx*=RAD/d;dy*=RAD/d}const f=v=>{const a=Math.abs(v/RAD);return a<.16?0:Math.sign(v)*Math.min(1,(a-.16)/.6)};me.x=f(dx);me.y=-f(dy);knob.style.transform=`translate(${dx}px,${dy}px)`;send()};
  zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}ring.style.transform="";const r=ring.getBoundingClientRect(),z=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,m=r.width/2;
    if(Math.hypot(e.clientX-cx,e.clientY-cy)<40){ox=cx;oy=cy}else{ox=Math.max(z.left+m,Math.min(z.right-m,e.clientX));oy=Math.max(z.top+m,Math.min(z.bottom-m,e.clientY));ring.style.transform=`translate(${ox-cx}px,${oy-cy}px)`}zone.classList.add("on");move(e)});
  zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});
  const off=e=>{if(e.pointerId!==id)return;id=null;me.x=me.y=0;knob.style.transform=ring.style.transform="";zone.classList.remove("on");send()};["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,off));
  const press=(b,down,up)=>{if(!b)return;b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");down();send()});["pointerup","pointercancel"].forEach(k=>b.addEventListener(k,()=>{b.classList.remove("on");if(up)up();send()}))};
  press(jump,()=>{me.jh=1;me.j++;K.FX.vibrate(10)},()=>{me.jh=0});press(hit,()=>{me.ah=1;me.a++;K.FX.vibrate(12)},()=>{me.ah=0});press(spec,()=>{if(spec.classList.contains("ready")){me.s++;K.FX.vibrate(40)}});
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {cab,box,hd,note,pts,face,spec,sf,ss,flash:fl};
}
/* the trunk and the bags. Slide a bag in, or tap a bag and then a spot. The whole trunk is sent every time */
function makeTrunk(){
  const C=CABS.trunk,hd=el("b"),note=el("span"),pts=el("em",{class:"bw-pct"}),grid=el("div",{class:"arc-trunk",role:"group","aria-label":"Your trunk"}),tray=el("div",{class:"arc-tray",role:"group","aria-label":"Bags still on the driveway"}),fl=el("i",{class:"rb-flash","aria-hidden":"true"}),pips=el("span",{class:"arc-pips","aria-hidden":"true"}),box=el("div",{class:"rb-pad arc-puzzle","data-cab":"trunk"},el("div",{class:"rb-top"},el("div",null,hd,note),pips,pts),grid,tray,fl);
  const o={cab:"trunk",box,hd,note,pts,flash:fl,pips,k:-1,put:{},T:null,sel:null,say:()=>"T|"+o.k+"|"+C.pack(o.put)};let u=48,small=32,drag=null;
  const shape=(b,s)=>{const d=el("button",{type:"button",class:"arc-bag"+(o.sel===b.id?" sel":""),"aria-label":b.name+", "+b.cells.length+" spaces"+(o.put[b.id]?", in the trunk":""),"data-id":String(b.id)});d.style.width=b.w*s+"px";d.style.height=b.h*s+"px";
    b.cells.forEach(([x,y])=>{const c=el("i"),has=(a,q)=>b.cells.some(o=>o[0]===a&&o[1]===q);c.style.cssText=`left:${x*s}px;top:${y*s}px;width:${s+(has(x+1,y)?1:0)}px;height:${s+(has(x,y+1)?1:0)}px;background:${b.color};border-width:${has(x,y-1)?0:3}px ${has(x+1,y)?0:3}px ${has(x,y+1)?0:3}px ${has(x-1,y)?0:3}px`;d.append(c)});return d};
  const fit=(id,x,y)=>{const p=Object.assign({},o.put);p[id]=[x,y];return C.fits(o.T,p)?p:null};
  function lay(){
    const T=o.T;if(!T)return;const w=Math.min(innerWidth,document.documentElement.clientWidth),wide=innerWidth>innerHeight;u=Math.floor(Math.min((wide?w*.46:w-44)/T.w,(wide?innerHeight-110:innerHeight*.43)/T.h,72));small=Math.max(24,Math.floor(u*.62));
    grid.style.width=T.w*u+"px";grid.style.height=T.h*u+"px";grid.style.setProperty("--u",u+"px");grid.replaceChildren(...Array.from({length:T.w*T.h},(_,c)=>{const q=el("button",{type:"button",tabindex:"-1",class:"arc-spot"+(T.wall.includes(c)?" tire":""),"aria-label":T.wall.includes(c)?"Spare tire":"Row "+(Math.floor(c/T.w)+1)+", space "+(c%T.w+1)});q.style.cssText=`left:${c%T.w*u}px;top:${Math.floor(c/T.w)*u}px;width:${u}px;height:${u}px`;if(!T.wall.includes(c))q.onclick=()=>spot(c%T.w,Math.floor(c/T.w));return q}));
    T.bags.filter(b=>o.put[b.id]).forEach(b=>{const d=shape(b,u);d.style.left=o.put[b.id][0]*u+"px";d.style.top=o.put[b.id][1]*u+"px";grid.append(d)});tray.replaceChildren(...T.bags.filter(b=>!o.put[b.id]).map(b=>shape(b,small)));
    pips.replaceChildren(...Array.from({length:C.TRUNKS},(_,i)=>el("i",{class:i<o.k?"done":i===o.k?"now":""})));
  }
  function spot(x,y){if(o.sel==null)return;const b=o.T.bags[o.sel];for(const c of b.cells){const p=fit(b.id,x-c[0],y-c[1]);if(p){set(p);return}}K.FX.play("popb");K.FX.vibrate(20)}
  function set(p){o.put=p;o.sel=null;K.FX.play("pop");K.FX.vibrate(14);lay();send(true)}
  box.addEventListener("pointerdown",e=>{const d=e.target.closest(".arc-bag");if(!d||drag)return;e.preventDefault();const id=+d.dataset.id,b=o.T.bags[id],r=d.getBoundingClientRect(),s=o.put[id]?u:small,g=shape(b,u);g.classList.add("lift");
    /* lifted above the thumb, so you can see where it's going */
    drag={id,b,p:e.pointerId,g,gx:(e.clientX-r.left)/s*u,gy:(e.clientY-r.top)/s*u+(e.pointerType==="mouse"?0:46),x0:e.clientX,y0:e.clientY,far:0,d};box.append(g);d.classList.add("gone");follow(e);try{box.setPointerCapture(e.pointerId)}catch(_){}});
  const follow=e=>{drag.x=e.clientX-drag.gx;drag.y=e.clientY-drag.gy;drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));drag.g.style.transform=`translate(${drag.x}px,${drag.y}px)`};
  box.addEventListener("pointermove",e=>{if(drag&&e.pointerId===drag.p)follow(e)});
  const drop=e=>{if(!drag||e.pointerId!==drag.p)return;const q=drag;drag=null;q.g.remove();if(!o.T||o.T.bags[q.id]!==q.b){lay();return}if(q.far<9){const same=o.sel===q.id;o.sel=same?null:q.id;if(same&&o.put[q.id])delete o.put[q.id];lay();send(true);return}
    const r=grid.getBoundingClientRect(),x=(q.x-r.left)/u,y=(q.y-r.top)/u,cx=Math.round(x),cy=Math.round(y);let best=null;const rest=Object.assign({},o.put);delete rest[q.id];o.put=rest;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const d=Math.hypot(cx+a-x,cy+b-y);if(d<.95&&(!best||d<best.d)){const p=fit(q.id,cx+a,cy+b);if(p)best={d,p}}}
    if(best)set(best.p);else{lay();send(true)}};
  box.addEventListener("pointerup",drop);box.addEventListener("pointercancel",drop);box.addEventListener("contextmenu",e=>e.preventDefault());box.addEventListener("touchstart",e=>{if(e.target.closest(".arc-bag"))e.preventDefault()},{passive:false});
  addEventListener("resize",()=>{if(box.isConnected&&!drag)lay()});
  o.go=(seed,board,k)=>{if(o.k===k&&o.seed===seed)return;if(k>o.k&&o.k>=0&&o.seed===seed)K.FX.play("solve");o.k=k;o.seed=seed;o.put={};o.sel=null;o.T=k<C.TRUNKS?C.trunk(seed,board,k):null;if(o.T)lay();else{grid.replaceChildren();tray.replaceChildren();grid.style.width=grid.style.height="0"}box.classList.toggle("full",!o.T)};
  /* a new pad for the same trunk, with every bag where it was */
  o.keep=q=>{if(!q.T)return;o.k=q.k;o.seed=q.seed;o.T=q.T;o.put=q.put;lay()};
  return o;
}
/* a keyboard works too, for anybody on a laptop: arrows, space to jump, J hit or soak, L special */
const keys={},KEYS={" ":"j",j:"a",x:"a",l:"s",v:"s",arrowleft:"l",a:"l",arrowright:"r",d:"r",arrowup:"u",w:"u",arrowdown:"d",s:"d"};
function key(e,down){
  if(!pad||pad.say||!pad.box.isConnected||e.metaKey||e.ctrlKey||e.altKey)return;const k=KEYS[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(e.repeat)return;keys[k]=down;
  if(k==="j"){me.jh=down?1:0;if(down)me.j++}else if(k==="a"){me.ah=down?1:0;if(down)me.a++}else if(k==="s"){if(down&&pad.spec.classList.contains("ready"))me.s++}
  else{me.x=(keys.r?1:0)-(keys.l?1:0);me.y=(keys.u?1:0)-(keys.d?1:0)}send();
}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{Object.keys(keys).forEach(k=>{keys[k]=false});if(me.x||me.y||me.jh||me.ah){me.x=me.y=me.jh=me.ah=0;send()}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected||s.phase!=="play")return;const id=K.P.pid,fresh=line&&line.up&&stat,st=fresh?stat[0]:x.st[id]||(x.order.indexOf(id)<A.CAP?"on":"line"),c=(x.col||{})[id]||"#7dff8a";pad.box.style.setProperty("--me",c);pad.box.style.setProperty("--ink",inkOn(c));
  if(pad.cab==="trunk"){const k=Math.max(fresh?stat[1]:0,x.tk[id]||0);if(x.seed==null)return;pad.go(x.seed,x.board,k);const done=k>=CABS.trunk.TRUNKS;pad.hd.textContent=done?"All packed!":"Trunk "+(k+1)+" of "+CABS.trunk.TRUNKS;pad.note.textContent=done?"Watch the TV. The rest are still sweating.":"Slide every bag in.";if(fresh){const t=Math.max(0,stat[2]);pad.pts.textContent=Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}return}
  pad.box.dataset.st=st==="line"?"bench":st;const max=pad.cab==="bugs"?3:x.order.length<3?6:pad.cab==="soak"&&x.order.length<5?5:4,hp=fresh?stat[1]:max;
  pad.hd.textContent=st==="gone"?"You're out":st==="line"?"You got next":st==="down"?"Down!":"\u2665".repeat(Math.max(0,hp));if(st==="on")pad.hd.setAttribute("aria-label",hp+" hearts left");else pad.hd.removeAttribute("aria-label");
  pad.note.textContent=st==="gone"?"The crew is out of quarters. Cheer loud.":st==="line"?"You step in as soon as somebody goes down.":st==="down"?"Hold on\u2026":CABS[pad.cab].name;pad.pts.textContent=fresh?String(stat[3]):"";
  const mt=fresh?stat[2]:0,rdy=mt>=1&&st==="on";pad.ss.textContent=rdy?"Ready!":Math.floor(mt*100)+"%";pad.sf.style.width=mt*100+"%";pad.spec.classList.toggle("ready",rdy);
}
function live(v,s){if(s.phase!=="play"||!pad||!pad.box.isConnected||pad.round!==s.round||!s.ext||!s.ext.order.includes(K.P.pid))return false;paint();return true}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;const inIt=x.order.includes(id);
  if(s.phase==="floor"&&inIt){connect(s);const mine=x.votes[id];
    v.append(el("p",{class:"big-msg",text:mine?"Good pick":"Which one?"}),el("div",{class:"arc-pick",role:"group","aria-label":"Which game"},...ORDER.map(k=>{const C=CABS[k],n=Object.values(x.votes).filter(q=>q===k).length;return el("button",{type:"button","data-cab":k,"aria-pressed":String(mine===k),onclick:()=>{K.act("vote",{cab:k});K.FX.play("pop")}},el("img",{src:"tiles/arc-"+k+".jpg",alt:"",width:"800",height:"450"}),el("b",{text:C.name}),el("small",{text:C.kind+(n?" \u00B7 "+n+(n===1?" tap":" taps"):"")}))})));return}
  if(s.phase==="play"&&inIt){connect(s);if(!pad||pad.cab!==x.cab)pad=x.cab==="trunk"?makeTrunk():makePad(x.cab);if(pad.round!==s.round){pad.round=s.round;stat=null;me=fresh0();sentT="";if(pad.face){pad.face.textContent="";pad.face.append(K.pic(id,"idle"))}if(pad.say)pad.k=-1}v.append(pad.box);paint();if(!pad.say||pad.T)send(true);return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0,pl=(x.place||[]).indexOf(id),T=x.cab==="trunk",won=T?pl===0&&!x.early:x.won;
    v.append(el("p",{class:"verdict "+(won?"win":""),text:x.early?"Game over":T?pl===0?"Fastest hands here!":"Next time!":won?"We did that!":"Out of quarters"}),el("p",{class:"sub",text:pl<0?"You're in on the next one.":(x.score[id]||0)+" points on the machine. "+(got?"+"+got+" tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next one."}));
}

/* on a trip, every board is a level of its own. In free play the phones pick, so there is nothing to choose before the game */
const LEVELS=ORDER.flatMap(k=>CABS[k].boards.map((b,i)=>({id:k+"-"+b.id,name:CABS[k].name+": "+b.name,say:b.say,set:{cab:k,board:i}})));
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"I Got Next",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Pick a machine on your phone and play it on the TV."},
    rules:["Four quick arcade games on one wall. Tap one on your phone. The one with the most taps starts, and it's over in about two minutes.","Skeeters: slide to move and dodge. Your ship shoots by itself. When the Bug Spray is full, let it go.","Take It Outside: walk down the street and tap Hit. The third hit sends them flying. Jump and then Hit is a flying kick.","Soak City: hold Soak, slide up to aim up, and jump the gaps. Water puts out the hot robots.","Pack the Trunk: slide every bag in until nothing is left over. Everybody gets the same trunk. First to pack five wins.","The crew shares three quarters. Every time somebody goes down, coming back costs one.","Six play at once. Everybody else got next: they step in when somebody goes down.","Beat the boss and that machine has a new board for you next time."]},
  defaults:{fill:"0"},get levels(){return K&&K.H&&K.H.tour?LEVELS:[]},tour:{set:{}},won(){const x=X();return x&&K.H.phase==="result"&&!x.early&&x.cab!=="trunk"?!!x.won:null},crew:false,
  cpu(){return null},freeze(){return null},thaw(){stop()},
  get startPhase(){const x=X();return x&&x.cab?"play":"floor"},cardPhases:[],
  init(core){K=core;window.__arcHost=()=>({H:K.H,S,view,wire,goAt})},
  auto(ph){const x=X();if(!x||ph!=="floor")return null;const on=voters(x),n=on.filter(p=>x.votes[p]).length,m=Math.max(0,...Object.values(count(x)));return {secs:n?15:60,all:on.length>0&&(n===on.length||m*2>on.length),wait:1400,label:"Starting",next:"Start it now",go:()=>begin()}},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  /* Fix controls: a new pad, same counters, so the TV doesn't take it for a press. hello: that phone may have started from zero, so the TV lets go of its buttons and listens first */
  fresh(){if(!pad)return;const o=pad;if(o.say){pad=makeTrunk();pad.round=o.round;pad.keep(o)}else{pad=makePad(o.cab);pad.round=o.round;pad.face.append(...o.face.childNodes);me.x=me.y=me.jh=me.ah=0}o.box.remove()},
  hello(pid){const p=S&&S.cab!=="trunk"&&S.players[pid];if(p){Object.assign(p.in,{x:0,y:0,jh:0,ah:0});p.seen=null}},
  scene(ph){const x=X();return ph==="floor"?["Pick a machine","I Got Next"]:ph==="play"?[boardOf(x).name,cabOf(x).name]:ph==="result"?["High scores","I Got Next"]:null},
  cine(){return null},
  music(ph){return ph==="play"?["tense",.13]:["party",.3]},
  score(ph){return ph==="play"?S&&(S.boss||S.cab==="trunk"&&S.left<30)?"peak":"main":ph==="result"?"after":"quiet"}
};
})();
