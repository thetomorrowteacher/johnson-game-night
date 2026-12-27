/* Get Off My Lawn (id "lawn"): the whole family stands on one porch and holds off a street full of sleepwalkers.
   Everybody is inside the yard: each phone looks out through its own person's eyes, and the TV stands on the porch right behind the family.
   The Nodders are folks the Static put to sleep with their eyes open. They want the porch light off so everybody can nap forever. Enough hits wake them up, and they walk home.
   Juice grows the plants. It comes from right answers on the phone and from the glowing drops in the yard. "Questions: Off" leaves only the drops, and more of them.
   games/lawn-stages.js has the yards, plants and Nodders, games/lawn-sim.js the rules and the computer players, games/lawn-art.js the drawings, games/lawn3d.js the yard in 3D,
   games/lawn-seat.js the phone, and link.js the straight line between phone and TV. lawn.html is one yard for one person with no TV. */
(function(){
"use strict";
const ID="lawn",LW=window.GN_LAWN,SIM=window.GN_LAWNSIM,A=window.GN_LAWNART,SEAT=window.GN_LAWNSEAT,{W,H,PLANTS,FOES}=LW,IN=["board","yard"];
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(!window.GN_PLUGINS)window.GN_PLUGINS={};
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),isCpu=p=>!!((K.H&&K.H.roster||[]).find(r=>r.pid===p)||{}).cpu;
const up=(w,id)=>window.GN_UP?w?GN_UP.has(w,id):GN_UP.crew(id):0,lightsT=(n,m)=>"●".repeat(Math.max(0,n))+"○".repeat(Math.max(0,m-n));
const looks=p=>{const AV=window.GN_AV,a=K.avOf(p),av=AV.norm(a.av,a.name);return {av,name:a.name||"",color:AV.color(av)}};

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,wire=null,ui=null,simKey="",postAt=0,castAt=0,hudAt=0,startAt=0,heard={},bots={},back=null,fxAt={},cam={shot:"porch",until:0,k:0,len:1,lean:0},mapV=null,callQ=null,ask=null,endAt=0;
function cfgRows(box,c,set,segRow){
  box.append(segRow("Questions",[["on","On"],["off","Off"]],c.quiz,set("quiz"),c.quiz==="off"?"Juice only comes from the glowing drops, and there are more of them.":"Right answers give juice. So do the glowing drops."));
  if(c.quiz!=="off")box.append(segRow("About",SEAT.TOPICS,c.topic,set("topic")));
  box.append(segRow("Nodders",[["easy","Drowsy"],["normal","Sleepy"],["hard","Out cold"]],c.feel,set("feel"),{easy:"They wake up quicker. Good with little ones.",normal:"A fair fight.",hard:"They sleep deep. Everybody has to work."}[c.feel]));
}
async function deal(ids){
  const c=K.cfg(ID),lv=(K.H.level&&K.H.level.set)||{},r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(ids.map(p=>[p,{ok:1}]))});
  K.H.round=r.round;stop();const seen=window.GN_SAVE?(GN_SAVE.get(ID,{}).seen||[]):[];let st=lv.yard&&LW.LIST.some(l=>l.id===lv.yard)?lv.yard:(LW.LIST.find(l=>!seen.includes(l.id))||LW.LIST[Math.floor(Math.random()*LW.LIST.length)]).id;
  if(window.GN_SAVE)GN_SAVE.patch(ID,d=>{d.seen=(d.seen||[]).filter(q=>q!==st).concat(st).slice(-LW.LIST.length+1)});
  const chances=GN_TOUR.left(ID),order=K.shuffle(ids);
  K.H.ext={order,yard:st,quiz:c.quiz!=="off"?1:0,topic:c.topic||"mix",feel:c.feel||"normal",lives:chances,most:Math.max(chances,GN_TOUR.full()),ready:Object.fromEntries(order.filter(isCpu).map(p=>[p,1])),call:null,sum:null,lost:false};
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>{let m;try{m=JSON.parse(t)}catch(e){return}input(pid,m)});
}
let bt=0;const tell=()=>{if(!bt)bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},250)};
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.m);
  if(p.type==="ready"&&!x.ready[p.pid]&&IN.includes(K.H.phase)){x.ready[p.pid]=1;K.FX.play("pop");tell();if(K.H.phase==="board")K.renderHost()}
}
function input(pid,m){const x=X();if(!S||!x||!x.order.includes(pid)||isCpu(pid))return;heard[pid]=performance.now();if(S.wait)return;SEAT.hear(S,pid,m)}
const begin=()=>{if(X()&&K.H.phase==="board")K.setPhase("yard")};
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey="";endAt=0}
function setup(){
  const x=X(),k=[K.H.code,K.H.round].join();if(simKey===k&&S)return;
  simKey=k;S=SIM.make({order:x.order,stage:x.yard,chances:x.lives,quiz:!!x.quiz,feel:x.feel,kit:Object.fromEntries(x.order.filter(p=>!isCpu(p)).map(p=>[p,{arm:up(p,"lawn-arm"),cup:up(p,"lawn-cup")}])),crew:{hedge:up(null,"lawn-hedge")},any:p=>isCpu(p)||!here(p)});
  /* a Wake-up Call waits for the people who are really there */
  S.voters=()=>{const l=x.order.filter(p=>isCpu(p)||performance.now()-(heard[p]||0)<7000);return l.length?l:x.order};
  S.wait=1;heard={};bots={};x.order.forEach(p=>{heard[p]=performance.now();if(isCpu(p))bots[p]=SIM.brain(S,p,.62)});ask=SEAT.quizzer(x.topic);x.call=null;startAt=0;endAt=0;if(back){S.load(back);back=null;if(S.d.call)newCall(S.d.call.id)}
  cam={shot:"porch",until:0,k:0,len:1,lean:0};if(view){view.el.classList.remove("lw-dark");view.reset();view.build(x.yard);view.crew(x.order.map(looks))}else{mapV=SEAT.map();mapV.stage(x.yard)}
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);scrollTo(0,0);
}
const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o)),loud=(k,gap)=>{const n=performance.now();if(n-(fxAt[k]||0)<gap)return false;fxAt[k]=n;return true},cut=(shot,len,now)=>{if(K.FX.reduce&&shot!=="porch"&&shot!=="boss")return;cam={shot,until:now+len*1000,t0:now,len:len*1000,k:0,lean:cam.lean,fresh:1}};
/* everybody gets the same question for a Wake-up Call. With questions off, everybody hollers */
function newCall(id){const x=X(),q=x.quiz?ask():null;x.call=q?{id,p:q.p,big:q.big?1:0,o:q.o,a:q.a}:{id};K.broadcast()}
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="yard"){raf=0;return}raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;if(!ui||!ui.top.isConnected)return;tick(now,dt);
}
function tick(now,dt){
  if(K.CINE.playing()){S.wait=1;startAt=0}else if(S.wait){if(!startAt){startAt=now+1100;if(S.d.t<1)ui.say("Get your garden growing!",2600)}else if(now>startAt)S.wait=0}
  const x=X(),people=x.order.filter(p=>!isCpu(p));
  if(!S.wait){x.order.forEach(p=>{if(bots[p])bots[p](dt)});S.step(dt);events(now)}
  if(cam.shot!=="porch"&&now>cam.until)cam={shot:"porch",until:0,k:0,len:1,lean:cam.lean,fresh:1};
  if(view&&!document.hidden){const s=SIM.read(S.snap());s.age=0;/* lean toward the lane that needs help */const f=S.d.foes.filter(q=>q.hp>0&&q.k!=="yawn").sort((a,b)=>a.x-b.x)[0],to=f&&f.x<4?(f.r-2)*.9:0;cam.lean+=(to-cam.lean)*Math.min(1,dt*1.4);cam.k=clamp((now-(cam.t0||now))/cam.len,0,1);const c={shot:cam.shot,k:cam.k,lean:cam.lean,cut:cam.fresh};cam.fresh=0;view.draw(s,c,dt,-1)}
  else if(mapV&&now-hudAt>100)mapV.draw(SIM.read(S.snap()),-1);
  if(now-hudAt>120){hudAt=now;ui.paint()}
  const gap=people.length>14?210:people.length>7?150:115;
  if(wire&&now-postAt>gap){postAt=now;const b=JSON.stringify(S.snap());people.forEach(p=>{if(wire.up(p))wire.post(p,'{"s":'+b+',"m":'+JSON.stringify(S.mine(p))+"}")})}
  /* phones without a straight line get the news through the room */
  if(now-castAt>900&&people.some(p=>here(p)&&!(wire&&wire.up(p)))){castAt=now;K.broadcast()}
  if(S.done||S.over){if(!endAt){endAt=now+(S.over?2800:3400);cut("faces",9,now)}else if(now>endAt)finish()}
}
function events(now){
  const FX=K.FX,x=X();S.ev.splice(0).forEach(([k,a,b,c,d,e])=>{
    if(k==="throw"){if(view)view.thrown(x.order.indexOf(a),b,c);if(loud("throw",120))FX.play("swoosh")}
    else if(k==="pop"){if(loud("pop",170))FX.play("pop")}
    else if(k==="hit"){if(loud("hit",150))FX.play("thud")}
    else if(k==="clank"){if(loud("clank",350))FX.play("dribble")}
    else if(k==="shield"){ui.feed("The mattress is down!");FX.play("crunch")}
    else if(k==="woke"){if(loud("woke",140))FX.play("popb");if(c==="recl"&&b)ui.feed(K.nameOf(b)+" got the Recliner up!");if(c==="yawn"){FX.play("solve");ui.say("The Big Yawn is wide awake!",3000);FX.confetti&&FX.confetti(90)}}
    else if(k==="grow"){if(loud("grow",110))FX.play(c>1?"accept":"pop")}
    else if(k==="eaten"){if(loud("eaten",400))FX.play("crunch")}
    else if(k==="fire"){if(view){view.fire(a);view.shake(.4)}rec("fire",{vol:.4})||FX.play("whoosh")}
    else if(k==="splat"){if(view)view.burst(b,a,["#ff9a2e","#ffd870"],12,2.6,.5);if(loud("splat",160))FX.play("rim")}
    else if(k==="spray"){const r=Math.floor(a/W),q=a%W;if(view)for(let i=0;i<3;i++)view.burst(r,q+1+i,["#8fe0ff","#fff"],6,2,.6);if(loud("spray",300))rec("steam",{vol:.2,len:.6})||FX.play("whoosh")}
    else if(k==="bass"){if(view)view.burst(Math.floor(a/W),a%W+.5,["#ff5ab0","#ffe04a"],8,3.4,.3);if(loud("bass",280))rec("drum",{vol:.3})||FX.play("dribble")}
    else if(k==="got"){if(loud("got",90))FX.play("record");if(view)view.pop("+"+b,d,c,"#ffd23a",.9)}
    else if(k==="right"){if(loud("right",160))FX.play("accept");ui.right(a,b)}
    else if(k==="nap"){ui.feed(K.nameOf(a)+" nodded off!");FX.play("ouch")}
    else if(k==="cat"){ui.say("Sahab said NOT TODAY!",1900);FX.play("boing");FX.play("whoosh")}
    else if(k==="light"){x.lives=a;ui.hurt();if(!a&&view)view.el.classList.add("lw-dark");ui.say(a>0?a===1?"One porch light left!":a+" porch lights left!":"The porch went dark",2600);FX.play("slam");if(a>0)FX.play("buzzer")}
    else if(k==="wave"){ui.say(["Here they come!","More of them!","Everybody up front!"][Math.min(2,a)],2100);K.cue("transition","whoosh");cut("street",2.7,now);meet();K.Music.sync()}
    else if(k==="crowd"){ui.say("A whole crowd on one side!",2200);FX.play("whistle")}
    else if(k==="clear"){ui.say("All quiet. Plant something!",2600);FX.play("solve");K.Music.sync()}
    else if(k==="boss"){ui.say("The Big Yawn",3000);K.cue("danger","buzzer");cut("boss",3.2,now);if(view)view.shake(1);K.Music.sync()}
    else if(k==="yawn"){newCall(a);ui.say(x.quiz?"Look at your phone!":"Holler on your phone!",2600);rec("suspense-riser",{vol:.3,len:2.5})||FX.play("drum")}
    else if(k==="called"){x.call=null;K.broadcast();if(a){ui.say("EVERYBODY'S UP!",2200);FX.play("green");if(view){view.shake(1);for(let r=0;r<H;r++)view.burst(r,1,["#ffe04a","#fff","#35f0ff"],14,6,1)}}else{ui.say("Only "+b+" of "+c+" got it. The garden's still asleep",2600);FX.play("reject")}}
    else if(k==="warn"){ui.warn(a);FX.play("tick");rec("warn",{vol:.3})}
    else if(k==="twist"){if(a==="bus"){rec("air-horn",{vol:.25,len:1})||FX.play("whistle");if(view)view.shake(.7)}else if(a==="beat")K.cue("reward","win");else FX.play("whoosh")}
  });
}
/* the first time somebody new shuffles up, the TV says who they are */
function meet(){const x=X(),l=S.st.waves[S.d.wave].map(q=>q[0]).find(k=>k!=="nod"&&!(x.met||(x.met=[])).includes(k));if(!l)return;x.met.push(l);setTimeout(()=>ui&&ui.top.isConnected&&S&&!S.d.call&&ui.card(l),1700)}
const table=()=>X().order.map(p=>{const u=S.d.ppl[p];return {p,pts:S.pts(p),woke:u.woke,right:u.right,asked:u.asked,got:u.got,grown:u.grown}}).sort((a,b)=>b.pts-a.pts);
function finish(){
  const x=X();if(!x||K.H.phase!=="yard")return;const lost=!(S&&S.done);if(S){x.lives=S.d.lives;x.sum=table();x.woke=S.d.woke;x.wave=S.d.wave+1;x.cats=S.d.cats.reduce((a,b)=>a+b,0);if(window.GN_SAVE&&!lost)GN_SAVE.best(ID,"yard-"+x.yard,x.lives*10+x.cats)}else x.sum=x.sum||[];
  stop();x.lost=lost;x.call=null;const rp={};let pl=0;x.sum.forEach((q,i)=>{if(!i||q.pts!==x.sum[i-1].pts)pl=i;rp[q.p]=lost?1:[5,4,3][pl]||3});K.addScores(rp);K.H.reveal={rp,won:!lost};K.setPhase("result");
}
function pub(){const x=X();if(!x)return null;const o={order:x.order,yard:x.yard,quiz:x.quiz,topic:x.topic,ready:x.ready,lives:x.lives,most:x.most,lost:x.lost,call:x.call};if(K.H.phase==="yard"&&S){o.snap=S.snap();o.mine=Object.fromEntries(x.order.filter(p=>!isCpu(p)&&!(wire&&wire.up(p))).map(p=>[p,S.mine(p)]))}if(K.H.phase==="result")o.sum=x.sum;return o}
function hud(x){
  const box=mk("div","lw-tv"),top=mk("div","lw-ttop"),li=mk("span","lw-lights"),wv=mk("span","lw-wave"),bar=mk("i","lw-bar"),fill=mk("u"),nm=mk("span","lw-place",S?S.st.name:LW.get(x.yard).name),big=mk("div","lw-big"),wn=mk("div","lw-warn"),fd=mk("div","lw-feed"),red=mk("div","lw-red"),cd=mk("div","lw-meet"),cl=mk("div","lw-tcall");
  big.setAttribute("role","status");wn.setAttribute("role","status");bar.append(fill);top.append(li,wv,bar,nm);cd.hidden=cl.hidden=true;box.append(red,top,cl,big,wn,cd,fd);let bt=0,wt=0,ct=0;
  return {el:box,top,say(t,ms){wn.classList.remove("in");big.textContent=t;big.classList.toggle("long",t.length>18);big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(bt);bt=setTimeout(()=>big.classList.remove("in"),ms||1500)},
    warn(t){wn.textContent=t;wn.classList.add("in");clearTimeout(wt);wt=setTimeout(()=>wn.classList.remove("in"),3200)},
    feed(t){const p=mk("p","",t);fd.prepend(p);while(fd.children.length>3)fd.lastChild.remove();setTimeout(()=>p.remove(),4200)},
    right(p,v){const l=looks(p),e=mk("p","ok",K.nameOf(p)+" +"+v);e.style.setProperty("--c",l.color);fd.prepend(e);while(fd.children.length>3)fd.lastChild.remove();setTimeout(()=>e.remove(),2200)},
    hurt(){red.classList.remove("go");void red.offsetWidth;red.classList.add("go")},
    card(k){cd.textContent="";const i=mk("img"),d=mk("div");A.show(i,()=>A.face(k,3));i.alt="";d.append(mk("b","",FOES[k].n),mk("span","",FOES[k].say));cd.append(i,d);cd.hidden=false;clearTimeout(ct);ct=setTimeout(()=>{cd.hidden=true},4200)},
    paint(){if(!S)return;const d=S.d,t=lightsT(d.lives,x.most);if(li.textContent!==t){li.textContent=t;li.setAttribute("aria-label",d.lives+" of "+x.most+" porch lights on")}const b=d.foes.find(f=>f.k==="yawn"&&f.hp>0),n=S.st.waves.length;
      wv.textContent=b?"The Big Yawn":d.phase==="prep"?"They're coming in "+Math.ceil(d.left):d.phase==="rest"?"Wave "+(d.wave+1)+" in "+Math.ceil(d.left):"Wave "+(d.wave+1)+" of "+n;bar.classList.toggle("boss",!!b);fill.style.width=(b?b.hp/b.m*100:(d.wave+(d.phase==="wave"?1-Math.min(1,(d.queue.length+d.foes.length)/12):0))/n*100)+"%";
      const c=d.call;cl.hidden=!c;if(c){cd.hidden=true;const q=x.call;cl.textContent="";cl.append(mk("small","","Wake-up Call · "+Math.max(0,Math.ceil(c.left))),mk("b","",q&&q.p?q.p:"Everybody holler!"),mk("span","",Object.keys(c.in).length+" of "+S.voters().length+" answered"))}}};
}
const loadView=()=>{if(!window.GN_LAWN3D){noView=true;return}if(!view&&!noView&&!loadView.on){loadView.on=1;GN_LAWN3D.open({roof:false}).then(v=>{loadView.on=0;view=v;noView=!v;const x=X();if(v&&x){v.build(x.yard);v.crew(x.order.map(looks))}if(K.H&&K.H.game===ID&&K.H.phase==="yard")K.renderHost()})}};
const pack=(k,big)=>{const d=mk("div","lw-pack"+(big?" big":"")),i=mk("img");A.show(i,()=>A.src(k));i.alt="";d.append(i,mk("b","",PLANTS[k].n),mk("span","",PLANTS[k].say));return d};
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;const L=LW.get(x.yard);
  if(ph==="board"){
    loadView();const n=x.order.filter(p=>x.ready[p]).length;
    main.append(el("p",{class:"eyebrow",text:L.name+" · "+L.where}),el("p",{class:"big-msg",text:"Get to the porch"}),el("p",{class:"sub",text:L.say}),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const d=el("div",{class:x.ready[p]?"on":""},K.pic(p,x.ready[p]?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:x.ready[p]?"On the porch":"Finding their slippers…"}));d.style.setProperty("--p","var(--sky)");return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Turn the light on",onclick:begin}));
    const d=mk("div","lw-packs");L.hand.forEach(k=>d.append(pack(k)));side.append(el("div",{class:"panel"},el("h3",{text:"What grows here"}),d));return;
  }
  if(ph==="yard"){
    if(!view&&!noView){main.append(el("p",{class:"big-msg",text:"Walking out to the yard…"}));loadView();return}
    setup();ui=hud(x);const st=el("div",{class:"lw-stagetv"});if(view)st.append(view.el);else st.append(mapV.el);st.append(ui.el);
    main.append(el("div",{class:"rpg-stage bk"},st,el("div",{class:"rpg-foot"},el("span",{class:"sr-foot",text:L.where}),el("button",{class:"btn-chalk btn-small",text:"End this yard",onclick:finish}))));ui.paint();return;
  }
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(x.lost?"lose":"win"),text:x.lost?"The porch went dark":"The light's still on!"}),el("p",{class:"sub",text:x.lost?"Everybody on the block took a very long nap, the family too. Best sleep in years, honestly. Run it back.":x.woke?x.woke+" neighbors woke up, said “my bad” and walked home. Somebody left a mattress.":"The whole street walked itself home."}));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.lost?"Everybody gets +1 for holding the porch.":"Kept the light on: +3 each. Most points: +5. Second: +4."}));main.append(sb);K.resultFooter(main);
    const s=x.sum||[],ul=el("ul",{class:"turn-log"});s.forEach(q=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(q.p,"idle","sm"),K.nameOf(q.p)),el("b",{text:q.pts+" points"}))));side.append(el("div",{class:"panel"},el("h3",{text:"On this porch"}),ul));
    const best=(k,t)=>{const q=s.slice().sort((a,b)=>b[k]-a[k])[0];return q&&q[k]>0?el("li",null,el("b",{text:K.nameOf(q.p)+": "}),document.createTextNode(t(q[k]))):null},l=[best("woke",n=>"woke up "+n+(n===1?" neighbor":" neighbors")),x.quiz?best("right",n=>"got "+n+(n===1?" question":" questions")+" right"):null,best("got",n=>"scooped up "+n+" juice off the grass"),best("grown",n=>"planted "+n+(n===1?" time":" times"))].filter(Boolean);
    if(l.length)side.append(el("div",{class:"panel"},el("h3",{text:"Yard report"}),el("ul",{class:"turn-log"},...l)));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let me=null,line=null,lineRound=0,busy=false,sentAt=0;
const BUZZ={right:[20,30,40],wrong:[70],throw:12,plant:[14,20,14],grab:16,nap:[90,50,140],light:[160,60,160],call:[60,40,60,40,60],no:40,tap:8},SND={right:"accept",wrong:"reject",throw:"swoosh",plant:"pop",grab:"record",nap:"ouch",light:"buzzer",call:"whistle",no:"reject",tap:"tap"};
const fx=k=>{if(BUZZ[k])K.FX.vibrate(BUZZ[k]);if(SND[k])K.FX.play(SND[k])};
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),t=>{let a;try{a=JSON.parse(t)}catch(e){return}if(me&&K.P&&K.P.state&&K.P.state.phase==="yard")me.news(SIM.read(a.s),a.m,K.P.state.ext.order.indexOf(K.P.pid))},()=>{});line.start();
}
function post(m){if(line&&line.post(JSON.stringify(m)))return;const now=performance.now();if(now-sentAt<(m.e?160:700))return;sentAt=now;K.act("in",{m})}
const crewOf=s=>s.ext.order.map(p=>{const r=(s.roster||[]).find(q=>q.pid===p)||{},AV=window.GN_AV,n=K.rosterName(s,p),av=AV.norm(r.av,n);return {av,name:n,color:AV.color(av)}});
async function sit(flat){
  if(busy)return;busy=true;const s=K.P.state,c=crewOf(s),i=s.ext.order.indexOf(K.P.pid),a=(window.GN_AV.LIST.find(l=>l.id===c[i].av)||{}),q=SEAT.seat({post,fx,skin:a.skin,color:c[i].color,quiz:!!s.ext.quiz,topic:s.ext.topic,most:s.ext.most,flat,callQ:()=>K.P&&K.P.state&&K.P.state.ext&&K.P.state.ext.call});q.round=s.round;
  try{await q.open()}catch(e){}busy=false;if(!K.P||!K.P.state||!playing(K.P.state)){q.close();return}me=q;q.load(s.ext.yard,c,i);q.start();K.act("ready");K.FX.play("accept");K.renderPlayer();feed(K.P.state);
}
function feed(s){const x=s.ext;if(!me||!x)return;if(s.phase==="yard"&&x.snap&&!(line&&line.up)&&x.mine&&x.mine[K.P.pid])me.news(SIM.read(x.snap),x.mine[K.P.pid],x.order.indexOf(K.P.pid))}
const playing=s=>s.game===ID&&IN.includes(s.phase)&&s.ext&&s.ext.order.includes(K.P.pid);
function live(v,s){if(!me||!me.box.isConnected||!playing(s)||me.round!==s.round||s.phase!=="yard")return false;connect(s);feed(s);return true}
setInterval(()=>{const s=K&&K.P&&!K.P.closed&&K.P.state;if(me&&(!s||!playing(s)||me.round!==s.round)){me.close();me=null}},1000);
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;
  if(playing(s)){
    connect(s);const L=LW.get(x.yard);
    if(s.phase==="yard"&&me&&me.round===s.round){v.append(me.box);feed(s);return}
    if(me&&me.round===s.round){v.append(el("p",{class:"eyebrow",text:L.name}),el("p",{class:"big-msg",text:"You're on the porch"}),el("p",{class:"sub",text:"Waiting for everybody's slippers."}));const d=mk("div","lw-packs");L.hand.forEach(k=>d.append(pack(k)));v.append(d);return}
    v.append(el("p",{class:"eyebrow",text:L.name}),el("p",{class:"big-msg",text:s.phase==="yard"?"They're in the yard. Get out here!":"Get to the porch"}),el("p",{class:"sub",text:"Your phone is your eyes. Drag to look, walk with the round pad, tap a Nodder to throw your slipper."}),
      el("button",{class:"btn-big",text:"Step outside",onclick:()=>sit(false)}),el("button",{class:"btn-chalk",text:"Play from the map instead",onclick:()=>sit(true)}));return;
  }
  if(me){me.close();me=null}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0,q=(x.sum||[]).find(z=>z.p===id);v.append(el("p",{class:"verdict "+(x.lost?"":"win"),text:x.lost?"Lights out":"The light's still on!"}),el("p",{class:"sub",text:(q?"You woke up "+q.woke+(q.woke===1?" neighbor":" neighbors")+(x.quiz&&q.asked?" and got "+q.right+" of "+q.asked+" questions right.":"."):"")+(got?" +"+got+" tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're on the porch next round."}));
}

window.GN_PLUGINS[ID]={
  config:{name:"Get Off My Lawn",min:1,ladder:true,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the porch, and every phone is somebody's eyes."},
    rules:["The Nodders are neighbors who are sleepwalking to your porch light. Don't let them turn it off.","Plants do the work: poppers shoot down their lane, walls hold folks up, tea makes juice.","Juice grows plants. Answer questions on your phone, and grab the glowing drops in the yard.","Tap a Nodder to throw your slipper. Get too close and you'll nod off too.","Plant the same thing on the same square to make it bigger.","Sahab clears each lane once. After that, every Nodder who makes it puts out one of your three porch lights.","At the end comes the Big Yawn. When the garden falls asleep, half the crew has to answer right to wake it up."]},
  defaults:{quiz:"on",topic:"mix",feel:"normal"},
  levels:LW.LIST.map(l=>({id:"lawn-"+l.id,name:l.name,say:l.say,place:l.place,set:{yard:l.id}})),
  tour:{set:{},own:true},won(){const x=X();return x?!x.lost:null},
  upgrades:[{id:"lawn-arm",icon:"🩴",name:"Auntie's Arm",say:"You carry more slippers and they hit harder on Get Off My Lawn",max:2},{id:"lawn-cup",icon:"🧋",name:"Bigger Cup",say:"Every answer and every drop gives you 5 more juice on Get Off My Lawn",max:2},{id:"lawn-hedge",icon:"🌿",name:"Good Soil",say:"Everybody's plants last longer on Get Off My Lawn",max:2}],
  /* computer players are driven from the yard itself, many times a second */
  cpu(){return null},
  freeze(){return S&&K.H.phase==="yard"&&!S.over&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"board",cardPhases:[],
  init(core){K=core;window.__lwHost=()=>({H:K.H,get S(){return S},view,wire,bots,tick,cut,ui});window.__lwPhone=()=>me},
  auto(ph){const x=X();if(!x)return null;if(ph==="board"){const on=x.order.filter(here);return {secs:75,all:on.some(p=>!isCpu(p))&&on.every(p=>x.ready[p]),wait:2500,label:"Light's coming on",next:"Start",go:begin}}return null},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){const x=X(),L=x&&LW.get(x.yard);return ph==="board"?["To the porch","Get Off My Lawn"]:ph==="yard"&&L?[L.name,L.where]:ph==="result"?["Good morning","Get Off My Lawn"]:null},
  cine(p){
    const x=X();if(!x)return null;const L=LW.get(x.yard);
    if(p==="board")return ["intro",{eyebrow:"The whole block is sleepwalking",title:"Get Off My Lawn",sub:"Keep the porch light on.",who:K.cineCast(x.order),sahab:"guard",where:[L.name,L.where],by:"trip",ms:4600}];
    if(p==="yard")return ["act",{eyebrow:L.where,title:L.name,sub:L.say,cue:"transition",ms:2600}];
    if(p==="result"){const l=(x.sum||[]).map(q=>q.p);return [x.lost?"lose":"win",{eyebrow:x.lost?"So sleepy":"The light's still on",title:x.lost?"The porch went dark":l[0]?K.nameOf(l[0])+" held it down":"Held it down",who:K.cineCast(l.slice(0,3)),sahab:x.lost?"nap":"win"}]}
    return null;
  },
  music(ph){return ph==="yard"?["tense",.13]:["party",.3]},
  score(ph){return ph==="yard"?(S&&S.d.boss?"peak":S&&S.d.phase!=="wave"?"tension":"main"):ph==="result"?"after":"quiet"}
};
})();
