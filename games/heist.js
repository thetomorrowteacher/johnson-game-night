/* The Smallest Heist (id "heist"): the whole crew is ant sized and moves as one. The TV shows only the crew and the floor they have walked on.
   The rest of the map is split into four layers, and every phone sees its own: the guards, the walls, the keys and doors, the traps and crumbs.
   The four arrows are split up too, so nobody can do it alone. Three rooms, then the prize. A guard or the clock costs one of three chances.
   The rooms come from games/heist-maps.js. Guards walk on the TV's clock, so every phone works out where they are by itself. */
(function(){
"use strict";
const ID="heist",Q=window.GN_KIT,D=window.GN_HEIST,PL={};D.places.forEach(p=>PL[p.id]=p);
const LAYERS=["guards","walls","keys","traps"],ROLE={guards:"Lookout",walls:"Mapper",keys:"Locksmith",traps:"Scout"},SEES={guards:"the guards",walls:"the walls",keys:"the keys and the doors",traps:"the traps and the crumbs"};
const ARROW={u:"▲",d:"▼",l:"◀",r:"▶"},DNAME={u:"Up",d:"Down",l:"Left",r:"Right"};
const ROOMS=3,BUMP=2,STICK=10;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now();
const tw=(x,t)=>(PL[x.room].twist||"").split(" ").includes(t);
const push=()=>{K.broadcast();K.renderHost()};

function cfgRows(box,c,set,segRow){box.append(segRow("Time per room",[[70,"70 s"],[90,"90 s"],[120,"2 min"]],c.secs,set("secs")))}

/* ---------- who sees what ---------- */
/* People only: at most two layers each, so there is always something left to ask for. What is left over goes up on the TV. */
function share(x,what){
  const p=K.shuffle(Q.here().filter(id=>!K.cpu.is(id))),n=p.length;
  if(what!=="dirs"){x.layers={};const L=K.shuffle(LAYERS);L.forEach((l,i)=>x.layers[l]=[]);if(n===1){x.layers[L[0]].push(p[0]);x.layers[L[1]].push(p[0])}else if(n)for(let i=0;i<Math.max(4,n);i++)x.layers[L[i%4]].push(p[i%n])}
  if(what!=="layers"){x.dirs={};const d=n===2?["u","l","d","r"]:K.shuffle(D.DIR);d.forEach(q=>x.dirs[q]=[]);const o=K.shuffle(p);if(n)for(let i=0;i<Math.max(4,n);i++)x.dirs[d[i%4]].push(o[i%n])}
}
async function deal(ids){
  const c=K.cfg(ID),cards={};ids.forEach(id=>cards[id]={on:true});
  const seen=K.H.heistSeen=K.H.heistSeen||[],pl=PL[c.place]||K.shuffle(D.places.slice()).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id))[0];seen.push(pl.id);
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const n=Q.lives(),score={};ids.forEach(id=>score[id]=0);
  K.H.ext={room:pl.id,seed:1+K.rnd(1e6),idx:-1,lives:n,max:Math.max(n,Q.full()),secs:Math.round((c.secs||90)*(1+.1*Q.perk("clock"))),score,crumbs:0,done:[],note:null};
  startRoom();
}
function startRoom(){
  const x=X();x.idx++;let m=null;for(let i=0;!m;i++)m=D.room(x.seed+i*17,x.idx,PL[x.room]);
  Object.assign(x,{m,pos:m.start,keys:[],open:false,seen:{[m.start]:now()},bumps:[],got:[],stuck:[],hit:null,steps:0,trick:0,win:0,face:"r",lastSec:null,note:null,peek:Q.perk("heist-map")?m.exit:null});
  share(x);const show=x.idx?2800:4400;x.startsAt=now()+show+1500;x.t0=x.startsAt;x.beat=tw(x,"fast")?850:1300;
  x.endsAt=x.startsAt+x.secs*1000*(tw(x,"cold")?.75:1);x.safe=x.startsAt+1500;x.show=show;K.setPhase("heist");
}
const beatNow=(x,t)=>tw(x,"hush")?x.steps:Math.floor(((t||now())-x.t0)/x.beat);
const say=(x,t,ok)=>{x.note={t,ok,n:(x.note?x.note.n:0)+1,at:now()}};
const live=x=>K.H.phase==="heist"&&!x.hit&&!x.win&&now()>=x.startsAt;

/* ---------- moving ---------- */
let lastGo=0;
function go(d,pid){
  const x=X();if(!live(x)||now()-lastGo<130)return;lastGo=now();
  const m=x.m,n=D.near(x.pos,d);x.face=d==="l"||d==="r"?d:x.face;x.steps++;
  if(n<0||m.walls.includes(n)){if(n>=0&&!x.bumps.includes(n))x.bumps.push(n);x.endsAt-=BUMP*1000;say(x,"Bonk. That's a wall. -"+BUMP+" seconds.",false);Q.rec("bounce",{vol:.4},"reject");return after(x)}
  if(n===m.door&&!x.open){if(x.keys.length<m.keys.length){if(!x.bumps.includes(n))x.bumps.push(n);say(x,"Locked. "+(m.keys.length-x.keys.length)+" more "+(m.keys.length-x.keys.length===1?"key":"keys")+" to find.",false);K.FX.play("reject");return after(x)}x.open=true;say(x,"The door is open!",true);Q.rec("ship-door",{vol:.4},"accept")}
  x.pos=n;x.seen[n]=now();K.FX.play("tap");land(x,pid);after(x);
}
function land(x,pid){
  const m=x.m,c=x.pos,p=PL[x.room],gain=k=>{if(pid&&pid in x.score){x.score[pid]+=k;K.addScores({[pid]:k})}};
  if(m.keys.includes(c)&&!x.keys.includes(c)){x.keys.push(c);gain(1);say(x,p.key+"! That's a key.",true);Q.rec("ui-chime",{vol:.5},"accept")}
  if(m.crumbs.includes(c)&&!x.got.includes(c)){x.got.push(c);x.crumbs++;gain(1);say(x,p.crumb+"! +1 for "+(pid?K.nameOf(pid):"the crew")+".",true);K.FX.play("pop")}
  if(m.traps.includes(c)&&!x.stuck.includes(c)){x.stuck.push(c);x.endsAt-=(STICK-3*Q.perk("heist-boots"))*1000;say(x,p.trap+"! Stuck for a second. -"+(STICK-3*Q.perk("heist-boots"))+" seconds.",false);K.FX.play("boing")}
  if(c===m.exit){x.win=now()+1500;x.left=Math.max(0,x.endsAt-now());say(x,"Through the gap!",true);K.FX.play("solve");K.FX.confetti(50)}
}
function after(x){caught(x);push()}
function caught(x){
  if(!live(x)||now()<x.safe)return false;const b=beatNow(x);if(!x.m.guards.some(g=>D.at(g,b)===x.pos))return false;
  return lose(x,"guard");
}
function lose(x,why){
  x.lives--;x.hit={why,at:now(),c:x.pos};x.hitEnd=now()+3400;
  say(x,(why==="guard"?PL[x.room].guard+" got us!":PL[x.room].giant+"!")+" "+Q.left(x.lives)+".",false);Q.rec(why==="guard"?"crowd-gasp":"ship-alarm",{vol:.4,len:1.6},"buzzer");push();return true;
}
/* back to the gap they came in by, with the keys they already found */
function again(x){
  if(x.lives<=0){x.done.push({ok:false});x.endsAt=0;return finish(false)}
  const t=x.hit.why==="time";x.pos=x.m.start;x.hit=null;x.safe=now()+2500;x.endsAt=t?now()+Math.round(x.secs*600):x.endsAt+3400;x.lastSec=null;say(x,"Back at the start. You keep the keys.",true);push();
}
let last=0;
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="heist"||K.mode!=="host")return;const x=h.ext;if(!x||!x.m)return;const t=now();
  draw(document.querySelector("#hostMain .hs-board"),x,t,x.tvLayers||{});
  if(t<x.startsAt){const s=Math.ceil((x.startsAt-t)/1000);if(s!==x.cd){x.cd=s;if(s<=3)K.renderHost()}return}
  if(x.cd!==0){x.cd=0;K.FX.play("whoosh");push()}
  if(x.win){if(t>=x.win)cleared(x);return}
  if(x.hit){if(t>=x.hitEnd)again(x);return}
  if(caught(x))return;
  if(t-last>2000){last=t;const on=Q.here(),ppl=on.filter(id=>!K.cpu.is(id));if(ppl.length&&(LAYERS.some(l=>x.layers[l].length&&!x.layers[l].some(id=>on.includes(id)))||D.DIR.some(d=>!x.dirs[d].some(id=>on.includes(id))))){share(x);push()}}
  const e=(t-x.startsAt)/1000,k=Math.floor(e/(tw(x,"drift")?7:tw(x,"hands")?20:25));
  if(k>x.trick){x.trick=k;
    if(tw(x,"swap")){share(x,"layers");say(x,"The maps changed phones!",false);K.FX.play("swoosh");push()}
    else if(tw(x,"hands")){share(x,"dirs");say(x,"The arrows changed hands!",false);K.FX.play("swoosh");push()}
    else if(tw(x,"drift")){const n=D.near(x.pos,"r"),b=beatNow(x);if(n>=0&&n!==x.m.door&&![].concat(x.m.walls,x.m.traps).includes(n)&&!x.m.guards.some(g=>[0,1].some(i=>D.at(g,b+i)===n))){x.pos=n;x.seen[n]=t;say(x,"The current pushed us right!",false);K.FX.play("swoosh");land(x,null);push()}}
  }
  if(Q.tvClock("hsTimer",x,10)<=0)lose(x,"time");
}
function cleared(x){
  const m={};K.H.roster.forEach(r=>m[r.pid]=1);K.addScores(m);Object.keys(x.score).forEach(id=>x.score[id]++);
  x.done.push({ok:true,left:Math.round(x.left/1000)});x.endsAt=0;
  if(x.idx>=ROOMS-1)return finish(true);K.setPhase("between");
}
function finish(won){const x=X(),rp={};if(won){K.H.roster.forEach(r=>rp[r.pid]=2);K.addScores(rp)}K.H.reveal={rp,won};K.setPhase("result")}
function onAct(p){const x=X();if(!x||!x.m||p.idx!==x.idx)return;if(p.type==="go"&&x.dirs[p.d]&&x.dirs[p.d].includes(p.pid))go(p.d,p.pid)}
/* Computer players hold a layer up to the TV, and now and then they say something. */
function cpu(pid){const x=X();if(x&&x.m&&live(x)&&K.cpu.soon(pid,"talk"+x.idx,14,40)&&!x["sp"+x.idx]){x["sp"+x.idx]=1;K.cpu.say(pid,["I'm holding the map up as high as I can.","My legs are the size of an eyelash.","Slow is smooth. Smooth is not getting stepped on.","Does anybody else smell syrup?"][(x.idx+K.H.round)%4])}return null}

function pub(){
  const x=X();if(!x||!x.m)return null;const m=x.m;
  return {room:x.room,idx:x.idx,m:K.H.phase==="heist"?m:null,pos:x.pos,keys:x.keys,open:x.open,seen:tw(x,"fade")?[]:Object.keys(x.seen).map(Number),bumps:x.bumps,got:x.got,stuck:x.stuck,hit:x.hit,win:!!x.win,steps:x.steps,face:x.face,
    lives:x.lives,max:x.max,t0:x.t0,beat:x.beat,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),layers:x.layers,dirs:x.dirs,note:x.note,crumbs:x.crumbs,score:x.score,done:x.done,peek:x.peek};
}

/* ---------- the board ---------- */
/* `show` is which layers are drawn on it: {guards:1,…}. The TV also draws the floor already walked. */
function board(x,show,tv){
  const el=K.el,m=x.m,P=PL[x.room],b=el("div",{class:"hs-board"+(tv?" tv":""),style:"--w:"+m.w+";--h:"+m.h,role:"img","aria-label":"The map of this room"});
  const cell=(c,cls,t)=>el("i",{class:cls,style:"--x:"+c%m.w+";--y:"+Math.floor(c/m.w),text:t||""});
  const seen=Array.isArray(x.seen)?x.seen:Object.keys(x.seen).map(Number),t=now();
  for(let c=0;c<m.w*m.h;c++){const s=tv?tw(x,"fade")?t-(x.seen[c]||0)<4000:seen.includes(c):true;b.append(cell(c,"hs-c"+(s?" lit":"")+((c%m.w+Math.floor(c/m.w))%2?" odd":"")))}
  x.bumps.forEach(c=>{if(!show.walls&&c!==m.door)b.append(cell(c,"hs-wall"))});
  if(show.walls)m.walls.forEach(c=>b.append(cell(c,"hs-wall")));
  if(show.keys){m.keys.forEach(c=>{if(!x.keys.includes(c))b.append(cell(c,"hs-item key","🔑"))});b.append(cell(m.door,"hs-door"+(x.open?" open":""),x.open?"":"🔒"),cell(m.exit,"hs-exit","EXIT"))}
  else{if(x.open||x.bumps.includes(m.door))b.append(cell(m.door,"hs-door"+(x.open?" open":""),x.open?"":"🔒"));if(x.peek!=null)b.append(cell(m.exit,"hs-exit","EXIT"))}
  if(show.traps){m.traps.forEach(c=>b.append(cell(c,"hs-item",P.te)));m.crumbs.forEach(c=>{if(!x.got.includes(c))b.append(cell(c,"hs-item crumb","✦"))})}
  else x.stuck.forEach(c=>b.append(cell(c,"hs-item",P.te)));
  const gs=x.m.guards.map((g,i)=>{const e=cell(g.path[0],"hs-guard",P.ge);e.dataset.g=i;if(!show.guards&&!(x.hit&&x.hit.why==="guard"))e.hidden=true;return e});b.append(...gs);
  const crew=el("div",{class:"hs-crew"+(x.hit?" hit":"")+(x.win?" won":""),style:"--x:"+x.pos%m.w+";--y:"+Math.floor(x.pos/m.w)});
  if(tv)K.H.roster.slice(0,4).forEach(r=>crew.append(K.pic(r.pid,x.hit?"shock":x.win?"win":"idle","sm")));else crew.append(el("b",{text:"US"}));b.append(crew);return b;
}
function draw(b,x,t){if(!b)return;const k=x.hit?beatNow(x,x.hit.at):beatNow(x,Math.max(t,x.t0));b.querySelectorAll(".hs-guard").forEach(e=>{const g=x.m.guards[e.dataset.g];if(!g)return;const c=D.at(g,k);e.style.setProperty("--x",c%x.m.w);e.style.setProperty("--y",Math.floor(c/x.m.w))})}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.m)return;const P=PL[x.room],n=t=>x.layers[t].map(K.nameOf);
  if(h.phase==="heist"){
    const t=now(),wait=t<x.startsAt,tvl=x.tvLayers={};LAYERS.forEach(l=>{if(!x.layers[l].length)tvl[l]=1});
    main.append(el("p",{class:"eyebrow",text:"Room "+(x.idx+1)+" of "+ROOMS+" · "+P.name}),
      el("div",{class:"so-top"},el("div",{class:"timer",id:"hsTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(t,x.startsAt))/1000))}),Q.hearts(x.lives,x.max),el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:P.tip||"Find the key, open the door, get to the gap in the wall."})),
      board(x,tvl,true));
    if(wait){const c=Math.ceil((x.startsAt-t)/1000);main.append(el("div",{class:"duel-count",text:c<=3?String(c):""}))}
    if(x.hit)side.append(el("div",{class:"hs-caught"},...h.roster.slice(0,2).map(r=>Q.shot(r.pid,"shock","med",r===h.roster[0]?"Nobody move.":"They saw us."))));
    else side.append(el("div",{class:"hs-who"},...LAYERS.map(l=>{const id=x.layers[l][0];return el("div",null,id?Q.shot(id,"think","close",n(l).slice(0,3).join(", ")):el("figure",{class:"gk-shot close hs-up"},el("b",{text:"On the TV"})),el("p",null,el("b",{text:ROLE[l]}),el("span",{text:"sees "+SEES[l]})))})),
      el("div",{class:"hs-arrows"},...D.DIR.map(d=>el("span",null,el("i",{text:ARROW[d]}),el("b",{text:x.dirs[d].map(K.nameOf).slice(0,3).join(", ")||"Nobody"})))));
    return;
  }
  if(h.phase==="between"){
    const lead=Object.keys(x.score).sort((a,b)=>x.score[b]-x.score[a])[0],d=x.done[x.done.length-1];
    main.append(el("p",{class:"eyebrow",text:"Room "+(x.idx+1)+" of "+ROOMS+" is behind us"}),el("p",{class:"verdict win",text:"Nobody saw a thing"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max),el("p",{class:"so-note ok",text:d.left+" seconds to spare. Everybody gets +1."})),
      el("div",{class:"hs-two"},Q.shot(lead,"point","med",K.nameOf(lead)+": “That way.”"),el("div",{class:"panel"},el("h3",{text:"Next room"}),el("p",{class:"big-msg",style:"color:var(--ink)",text:x.idx===ROOMS-2?"The last one. "+P.prize[0].toUpperCase()+P.prize.slice(1)+" is on the other side.":"More guards. More "+P.trap.toLowerCase()+"."}),el("p",{class:"sub",text:"Everybody gets a new map and new arrows."}))),
      el("button",{class:"btn-big",text:"Go",onclick:()=>{if(K.H.phase==="between")startRoom()}}));
    side.append(K.scoreboard());return;
  }
  if(h.phase==="result"){
    const won=x.lives>0,best=Math.max(...Object.values(x.score)),top=Object.keys(x.score).filter(i=>x.score[i]===best);
    main.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"We got it!":"Busted."}),el("p",{class:"reveal-line",text:won?"The crew carried "+P.prize+" home, all of them holding one side.":"The giants never even knew what they were looking at. They got a cup and a piece of paper and put us outside."}),
      el("div",{class:"hs-two"},Q.shot(top[0],won?"win":"lose","med",K.nameOf(top[0])),el("div",{class:"panel"},el("h3",{text:P.name}),el("ul",{class:"turn-log"},...x.done.map((d,i)=>el("li",{class:d.ok?"k-got":"k-buzz"},el("span",{text:"Room "+(i+1)}),el("b",{text:d.ok?"✓ "+d.left+" s left":"✗ caught"})))),el("p",{class:"sub",text:x.crumbs+" crumbs picked up on the way."}))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for whoever steps onto a key or a crumb, +1 each for every room, +2 each for getting out with it."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
let iv=0,noteSeen=0;
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;const P=PL[x.room];
  if(s.phase==="between"){v.append(el("p",{class:"verdict win",text:"We're through!"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max)),el("p",{class:"sub",text:"Next room: new map, new arrows. Talk louder. Well, quieter."}));return}
  if(s.phase==="result"){const won=x.lives>0;v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"We got it!":"Busted."}),el("p",{class:"sub",text:won?"The crew got away with "+P.prize+".":"Under a cup. Embarrassing."}),K.myScore(s));return}
  if(!x.m)return;
  const mine={},L=LAYERS.filter(l=>x.layers[l].includes(me)),dirs=D.DIR.filter(d=>x.dirs[d].includes(me)),t=Q.tvNow(x);L.forEach(l=>mine[l]=1);
  if(x.note&&x.note.n!==noteSeen){noteSeen=x.note.n;if(!x.note.ok)K.FX.vibrate([40,30,40])}
  v.append(el("div",{class:"so-top phone"},Q.clock(x,10),Q.hearts(x.lives,x.max)),
    el("p",{class:"so-step",text:L.length?"Only you see "+Q.list(L.map(l=>SEES[l]))+(L.includes("keys")&&!x.open?". Keys: "+x.keys.length+" of "+x.m.keys.length:""):"Call it out: what's on the TV?"}));
  const b=board(x,mine,false);v.append(b);draw(b,x,t);clearInterval(iv);iv=setInterval(()=>{if(!b.isConnected)return clearInterval(iv);draw(b,x,Q.tvNow(x))},150);
  if(t<x.startsAt)Q.tiny(s,()=>K.renderPlayer());
  v.append(el("div",{class:"hs-pad n"+dirs.length},...dirs.map(d=>el("button",{type:"button",class:"hs-go "+d,"aria-label":"Everybody "+DNAME[d].toLowerCase(),disabled:x.hit||x.win||t<x.startsAt?"":null,onclick:()=>{K.act("go",{idx:x.idx,d});K.FX.vibrate(12);K.FX.play("tap")}},el("i",{text:ARROW[d]}),el("b",{text:DNAME[d]})))),
    el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:P.tip||"You move the whole crew. Ask before you press."}));
}

/* ---------- cut scenes ---------- */
function cine(p){
  const x=X();if(!x||!x.m)return null;const P=PL[x.room],who=K.cineCast(K.H.roster.map(r=>r.pid));
  if(p==="heist")return x.idx?["act",{eyebrow:"Room "+(x.idx+1)+" of "+ROOMS,title:x.idx===ROOMS-1?"The last room":"Deeper in",sub:P.tip||"New map, new arrows.",who:who.slice(0,5),mood:"walk",cue:"transition",ms:x.show}]
    :["intro",{eyebrow:"The Smallest Heist",title:P.name,sub:P.say,who,sahab:"shock",where:Q.first(ID)?["Under the counter","Everybody is one ant tall"]:null,ms:x.show}];
  if(p==="between")return ["reward",{eyebrow:"Room "+(x.idx+1),title:"Through the gap",sub:P.crumb+" in everybody's pockets.",cue:"reward",ms:2000}];
  if(p==="result")return x.lives>0?["win",{eyebrow:P.name,title:"The perfect crime",sub:"They'll never know "+P.prize+" is gone.",who,sahab:"win"}]:["lose",{eyebrow:P.giant,title:"Busted",sub:"Out of chances, and under a cup.",who}];
  return null;
}
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"The Smallest Heist",min:2,local:false,seg:null,timer:0,timerLabel:"",story:true,
    sub:{host:"Open a room. Everybody gets a piece of the map."},
    rules:["You're all the size of an ant, and you move together. The TV shows the crew and the floor you've walked on. That's it.","Your phone shows one part of the map: the guards, the walls, the keys, or the traps. Say what you see.","The arrows are split up too. When you press yours, everybody moves.","Find the key, open the door, reach the gap. A guard or the clock costs one of three chances. Three rooms and it's yours."]},
  defaults:{secs:90},
  levels:D.places.map(p=>({id:p.id,name:p.name,say:p.say.split(". ")[0].replace(/\.?$/,"."),set:{place:p.id}})),
  hud:"own",upgrades:[{id:"heist-boots",icon:"🥾",name:"Tiny Boots",say:"Sticky stuff costs 3 seconds less",max:2},{id:"heist-map",icon:"🗺",name:"Inside Man",say:"The way out is marked on every map",max:1}],
  tour:{set:{secs:80},own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.lives>0:null},
  startPhase:"heist",cardPhases:["heist","between","result"],
  init(core){K=core;Q.init(core);setInterval(tick,150)},
  auto(ph){return ph==="between"?{secs:9,label:"Next room",next:"Go",go:()=>{if(K.H.phase==="between")startRoom()}}:null},
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){if(!x)return;x.score[pid]=0;[x.layers,x.dirs].forEach(m=>{const k=Object.keys(m||{}).sort((a,b)=>m[a].length-m[b].length)[0];if(k!=null&&!m[k].includes(pid))m[k].push(pid)})},
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x||!x.room)return null;const n=PL[x.room].name;return {heist:["Room "+(x.idx+1),n],between:["Through the gap",n],result:["The way home","The Smallest Heist"]}[ph]||null},
  music(ph){const x=K.H&&X();return ph==="heist"?[x&&x.lives===1?"tense":"lobby",.13]:["party",.25]}
};
})();
