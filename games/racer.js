/* Space Racer (id "racer"): a race through our worlds. The ship drives itself forward; you steer by tilting your phone, and your thumbs have Boost, Slide and Item.
   games/race-sim.js holds the tracks and the rules, games/race3d.js draws them, link.js carries the steering straight from phone to TV.
   Up to four people share the TV as a split screen. With five or more, the TV shows the race like a sports broadcast and each phone becomes that
   racer's own cockpit; anybody whose phone can't do that gets a window on the TV instead. Bigger crews race in heats of eight. */
(function(){
"use strict";
const ID="racer",RC=window.GN_RACE,TR=RC.TRACKS,ITEMS=RC.ITEMS,IK=Object.keys(ITEMS),GP=[10,8,6,5,4,3,2,1];
const DRONES=["Lil Comet","Auntie Gravity","Big Orbit","DJ Nebula","Unc Eclipse","Cousin Quasar","Pluto Slim"];
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),nth=n=>n+(["th","st","nd","rd"][n%100>10&&n%100<14?0:n%10]||"th"),clock=s=>Math.floor(s/60)+":"+(s%60).toFixed(1).padStart(4,"0");
const cpu=id=>/^cpu/.test(id);

/* ---------- one racer's dashboard: over their half of the TV, or over their own phone ---------- */
function dash(id,name){
  const place=el("b",{class:"sr-place"}),lap=el("span",{class:"sr-lap"}),item=el("span",{class:"sr-item"}),fuel=el("u"),big=el("div",{class:"sr-big","aria-live":"polite"}),cat=el("img",{class:"sr-cat",src:"avatars/sahab/win.webp",alt:"Sahab is on your windshield"});
  const d=el("div",{class:"sr-dash"},cat,el("div",{class:"sr-top"},place,el("div",null,name?el("b",{text:name}):el("b"),lap)),item,el("i",{class:"sr-fuel"},fuel),big);let bt=0;
  return {el:d,id,
    set(q,laps,n){place.textContent=nth(q.place);lap.textContent=q.end?"Done "+clock(q.end):"Lap "+Math.min(laps,Math.max(1,q.lap+1))+" of "+laps;item.textContent=q.item?ITEMS[q.item].name:"";item.hidden=!q.item;fuel.style.width=q.fuel*100+"%";fuel.classList.toggle("on",!!(q.burn||q.boost>0));cat.classList.toggle("on",q.cat>0);d.classList.toggle("fast",!!(q.burn||q.boost>0||q.warp>0))},
    say(t,ms){big.textContent=t;big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(bt);bt=setTimeout(()=>big.classList.remove("in"),ms||900)}};
}
/* the track from above, with a dot for everybody */
function makeMap(){
  const c=document.createElement("canvas");c.className="sr-map";c.width=c.height=260;c.setAttribute("aria-hidden","true");let key="",bg=null,f=null;
  return {el:c,draw(S,info,me){const T=S.T,g=c.getContext("2d");
    if(key!==T.id){key=T.id;const xs=T.pos.map(p=>p[0]),zs=T.pos.map(p=>p[2]),a=Math.min(...xs),b=Math.min(...zs),m=Math.max(Math.max(...xs)-a,Math.max(...zs)-b),k=216/m;f=p=>[22+(p[0]-a)*k+(216-(Math.max(...xs)-a)*k)/2,22+(p[2]-b)*k+(216-(Math.max(...zs)-b)*k)/2];bg=new Path2D();T.pos.forEach((p,i)=>{const q=f(p);i?bg.lineTo(...q):bg.moveTo(...q)});bg.closePath()}
    g.clearRect(0,0,260,260);g.lineJoin="round";g.strokeStyle="rgba(8,3,20,.85)";g.lineWidth=20;g.stroke(bg);g.strokeStyle="#fff";g.lineWidth=9;g.stroke(bg);
    S.rank().slice().reverse().forEach(q=>{const p=f(RC.at(T,q.s,0,0).p);g.beginPath();g.arc(p[0],p[1],q.id===me?14:cpu(q.id)?7:11,0,7);g.fillStyle=info[q.id].color;g.fill();g.lineWidth=4;g.strokeStyle=q.id===me?"#fff":"#15130e";g.stroke()})}};
}

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,snapAt=0,goAt=0,heard={},wire=null,ui=null,panes=[],paneKey="",inf={},fxAt={};
function cfgRows(box,c,set,segRow){
  box.append(segRow("Track",[["memphis","Memphis"],["rings","Saturn"],["cay","Junkanoo"],["all","Grand Prix"]],c.track,set("track"),{memphis:"Bluff City Loop: neon towers and the pyramid, Neo Memphis 2147.",rings:"Ring Run: ice, glass road and two corkscrews over Saturn.",cay:"Junkanoo Coast: ocean, islands and a parade.",all:"All three tracks. Most points wins."}));
  box.append(segRow("Laps",[["2","2"],["3","3"],["5","5"]],c.laps,set("laps")),segRow("Steering help",[["chill","A lot"],["regular","A little"]],c.tough,set("tough"),{chill:"The ship helps you round the bends, and the drones take it easy.",regular:"You do the driving, and the drones came to win."}),segRow("Drones",[["on","Fill the grid"],["off","Just us"]],c.fill,set("fill")));
}
async function deal(ids){
  const c=K.cfg(ID),order=K.shuffle(ids),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  K.H.round=r.round;stop();const races=[],heats=Math.ceil(order.length/RC.CAP),tracks=c.track==="all"?Object.keys(TR):[TR[c.track]?c.track:"memphis"];
  tracks.forEach((t,n)=>{const o=order.slice(n*3%order.length).concat(order.slice(0,n*3%order.length));for(let h=0;h<heats;h++){const crew=o.filter((_,i)=>i%heats===h),grid=crew.slice();if(c.fill!=="off")for(let i=0;grid.length<6;i++)grid.unshift("cpu"+i);races.push({track:t,crew,grid,heat:heats>1?h+1:0})}});
  const pts={},best={};order.forEach(p=>{pts[p]=0;best[p]=0});K.H.ext={order,races,n:0,laps:+c.laps||3,chill:c.tough!=="regular",ready:{},eye:{},pts,best,last:null,many:Math.max(...races.map(q=>q.crew.length))>4};
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
let back=null;
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="eye"){x.eye[p.pid]=p.ok?1:0;return}
  if(p.type==="gear"&&K.H.phase==="gear"){if(!x.ready[p.pid])K.FX.play("pop");x.ready[p.pid]=1;tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.ships[pid]||cpu(pid)||typeof t!=="string")return;const [a,b,d,i]=t.split("|").map(Number);if(![a,b,d,i].every(Number.isFinite))return;
  if(!heard[pid])S.ships[pid].si=i;heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,a)),b:b?1:0,d:d?1:0,i});
}
function infos(race){
  const AV=window.GN_AV,guests=AV.LIST.filter(a=>!AV.isFamily(a.id)),o={};
  race.grid.forEach((p,i)=>{if(cpu(p)){const a=guests[(i*3+race.track.length)%guests.length];o[p]={name:DRONES[+p.slice(3)],av:a.id,color:a.c}}else{const av=AV.norm(K.avOf(p).av,K.nameOf(p));o[p]={name:K.nameOf(p),av,color:AV.color(av)}}});return o;
}
const begin=()=>{if(X()&&["gear","between"].includes(K.H.phase))K.setPhase("race")};
function setup(){
  const x=X(),k=K.H.code+"."+K.H.round+"."+x.n;if(simKey===k&&S)return;simKey=k;heard={};scrollTo(0,0);const race=x.races[x.n];inf=infos(race);
  S=RC.make({track:race.track,order:race.grid,cpu:Object.fromEntries(race.grid.filter(cpu).map(p=>[p,1])),laps:x.laps,chill:x.chill});if(back){S.load(back);S.wait=S.go?1:0;back=null}goAt=0;acc=0;paneKey="";view.start(S,inf);cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
function stop(){cancelAnimationFrame(raf);raf=0;hush();S=null;simKey=""}
const cockpit=p=>X().many&&!!X().eye[p]&&!!wire&&wire.up(p);
/* who gets a window on the TV right now */
function layout(){
  const x=X(),crew=x.races[x.n].crew,big=x.many,need=big?[null,...crew.filter(p=>!cockpit(p))]:crew,key=need.join();if(key===paneKey&&ui.wall.childElementCount)return;paneKey=key;ui.wall.textContent="";
  const n=need.length,col=n===1?1:n<=4?2:n<=6?3:n<=8?4:3,row=Math.ceil(n/col);
  panes=need.map((p,i)=>{const r=[i%col/col,Math.floor(i/col)/row,1/col,1/row],d=p?dash(p,inf[p].name):null,w=el("div",{class:"sr-pane"+(col>1&&i%col===col-1?" right":"")},d&&d.el);w.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;ui.wall.append(w);return {id:p,r,d}});
  ui.map.el.className="sr-map"+(n===3&&!big?" spare":big?" cast":n===1?" solo":"");
  /* if the TV has to show some people's windows as well, the broadcast keeps the first box and the map moves into it */
  const mini=big&&n>1;ui.list.hidden=mini;ui.map.el.style.cssText=mini?`width:9%;left:8px;bottom:auto;top:${100/row}%;transform:translateY(calc(-100% - 8px))`:"";
}
const say=(id,t,ms)=>panes.forEach(p=>{if(p.d&&(!id||p.d.id===id))p.d.say(t,ms)}),bigAll=(t,ms)=>{say(null,t,ms);if(ui)ui.big.say(t,ms)};
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="race"){raf=0;hush();return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden||!ui||!ui.wall.isConnected){hush();return}const busy=K.CINE.playing();
  if(!goAt&&!busy){goAt=now+3200;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S&&(!S.go||S.wait)){bigAll(String(n),800);K.FX.play("tick")}},200+i*1000))}
  if(goAt&&(!S.go||S.wait)&&now>=goAt){if(!S.go)S.start();S.wait=0;bigAll("GO!",900);K.FX.play("green");rec("racer-boost",{vol:.5,rate:.8})}
  hum(busy);
  if(!busy&&!S.wait){
    for(const p in heard){const q=S.ships[p],i=q.in;if((i.x||i.b||i.d)&&now-heard[p]>(wire&&wire.up(p)?700:2600))S.input(p,{x:0,b:0,d:0,i:i.i})}
    acc+=dt;while(acc>=1/60){acc-=1/60;S.step(1/60)}events(now);
  }
  if(now-hudAt>140){hudAt=now;layout();panes.forEach(p=>{if(p.d)p.d.set(S.ships[p.id],S.laps,S.order.length)});ui.map.draw(S,inf);board()}
  view.draw(S,dt,panes);
  if(wire&&now-snapAt>48){snapAt=now;const crew=X().races[X().n].crew;let m="";crew.forEach(p=>{if(X().eye[p]&&X().many)wire.post(p,m||(m=JSON.stringify({n:S.snap()})))});
    if(now-postAt>160){postAt=now;crew.forEach(p=>{if(!X().eye[p]||!X().many){const q=S.ships[p];wire.post(p,JSON.stringify({h:[q.place,q.lap,q.item?IK.indexOf(q.item):-1,+q.fuel.toFixed(2),(q.burn||q.boost>0?1:0)|(q.spin>0?2:0)|(q.cat>0?8:0),+q.end.toFixed(1)]}))}})}}
  if(S&&S.done)finish();
}
const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o));
/* One engine for the room: it follows whoever of us is going fastest, and idles on the grid. */
let engine=null;
function hum(quiet){
  if(!K.FX.loop)return;if(!K.FX.isOn()){hush();return}if(!engine&&!(engine=K.FX.loop("racer-idle")))return;
  let v=0,b=0;S.order.forEach(id=>{const q=S.ships[id];if(!q.cpu&&!q.end){v=Math.max(v,q.v||0);if(q.boost>0||q.burn)b=1}});
  engine.rate(.8+Math.min(1,v/40)*.75+b*.22);engine.vol(quiet?.03:.13+Math.min(1,v/40)*.07+b*.05);
}
function hush(){if(engine){engine.stop();engine=null}}
const RLOUD={pad:["racer-boost",{vol:.32,rate:1.25,len:.9}],boost:["racer-boost",{vol:.45}],wall:["dragon-hit",{vol:.45,rate:.8}]};
const LOUD={pad:"zap",box:"record",boost:"whoosh",bump:"thud",wall:"thud",block:"popb",drift:"swoosh"};
function events(now){
  S.ev.splice(0).forEach(([k,id,a,b])=>{
    const me=id&&S.ships[id]&&!S.ships[id].cpu,s=LOUD[k];if(s&&me&&now-(fxAt[k]||0)>140){fxAt[k]=now;const r=RLOUD[k];if(!r||!rec(r[0],r[1]))K.FX.play(s)}
    if(k==="box")view.burst(S,id,["#ffd23a","#fff"],8,6);else if(k==="bump"||k==="wall")view.burst(S,id,["#fff","#ffd23a"],6,6);else if(k==="pad")view.burst(S,id,["#5dffd8","#fff"],10,7);
    if(k==="hit"){view.burst(S,id,["#ff7ad0","#fff","#ffd23a"],22,9);const loud=me||S.ships[b]&&!S.ships[b].cpu;if(loud){K.FX.play(a==="cat"?"boing":a==="bass"?"slam":"ouch");if(a!=="cat")rec("racer-crash",{vol:.32,len:1.5})}if(me)say(id,a==="cat"?"Sahab!":a==="bass"?"Bass drop!":"Hot grits!",1100);if(b&&b!==id)say(b,"Got "+inf[id].name+"!",1100)}
    if(k==="block"&&me)say(id,"Blocked!",800);
    if(k==="use"&&me&&a==="warp"){K.FX.play("solve");say(id,"Warp!",900)}
    if(k==="lap"&&me){say(id,a===S.laps?"Last lap!":"Lap "+a,1200);if(a===S.laps&&!S.lastLap){S.lastLap=1;K.cue("danger","buzzer");K.Music.sync()}}
    if(k==="finish"){if(me){say(id,nth(a)+"!",3000);K.FX.play(a===1?"win":"accept");if(a===1){K.FX.confetti(120)}}if(a===1&&ui&&X().many)ui.big.say(inf[id].name+" takes it!",2600)}
  });
}
function board(){if(!ui||!ui.list)return;const t=S.rank().map(q=>q.id).join();if(t===ui.key)return;ui.key=t;ui.list.textContent="";S.rank().slice(0,8).forEach((q,i)=>{const li=el("li",{class:cpu(q.id)?"":"us"},el("b",{text:i+1}),el("i"),el("span",{text:inf[q.id].name}));li.style.setProperty("--c",inf[q.id].color);ui.list.append(li)})}
/* one race is over: points by place, then the next race or the podium */
function finish(){
  const x=X();if(!x||K.H.phase!=="race")return;const R=S?S.rank():[],race=x.races[x.n];
  x.last=R.map((q,i)=>({id:q.id,name:inf[q.id].name,av:inf[q.id].av,end:q.end,pts:GP[i]||0}));x.lastTrack=race.track;x.lastHeat=race.heat;
  R.forEach((q,i)=>{if(!q.cpu){x.pts[q.id]+=GP[i]||0;if(q.end&&(!x.best[q.id]||q.end<x.best[q.id]))x.best[q.id]=q.end}});cancelAnimationFrame(raf);raf=0;hush();x.n++;
  if(x.n<x.races.length)return K.setPhase("between");
  const rp={},rk=rank(x);let pl=0;rk.forEach((p,i)=>{if(!i||x.pts[p]!==x.pts[rk[i-1]])pl=i;rp[p]=[5,3,2][pl]||1});K.addScores(rp);K.H.reveal={rp};K.setPhase("result");K.FX.confetti(180);
}
const isGP=x=>x.races.some(q=>q.track!==x.races[0].track);
const rank=x=>x.order.slice().sort((a,b)=>x.pts[b]-x.pts[a]||(x.best[a]||1e9)-(x.best[b]||1e9));
function pub(){
  const x=X();if(!x)return null;const race=x.races[Math.min(x.n,x.races.length-1)],o={order:x.order,ready:x.ready,many:x.many,n:x.n,of:x.races.length,track:race.track,crew:race.crew,laps:x.laps,chill:x.chill,pts:x.pts};
  if(K.H.phase==="race"&&x.many){const f=infos(race);o.grid=race.grid.map(p=>[p,f[p].name,f[p].av,f[p].color])}if(["between","result"].includes(K.H.phase)&&x.last)o.last=x.last.map(q=>[q.id,q.name,+q.end.toFixed(1),q.pts]);return o;
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;const race=x.races[Math.min(x.n,x.races.length-1)];
  const get=()=>{if(window.GN_RACE3D&&!view&&!noView)GN_RACE3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()})};
  if(ph==="gear"){
    get();const n=x.order.filter(p=>x.ready[p]).length;
    main.append(el("p",{class:"eyebrow",text:isGP(x)?"The Grand Prix · three tracks":TR[race.track].name+" · "+TR[race.track].where}),el("p",{class:"big-msg",text:"Start your engines"}),el("p",{class:"sub",text:"Hold your phone sideways like a steering wheel. Pick tilt or touch to get on the grid."}),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const d=el("div",{class:x.ready[p]?"on":""},K.pic(p,x.ready[p]?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:x.ready[p]?"Ready":"Getting in…"}));d.style.setProperty("--p","var(--sky)");return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Let's race",onclick:begin}));
    side.append(el("div",{class:"panel"},el("h3",{text:"Pick-ups"}),el("ul",{class:"turn-log"},...IK.map(k=>el("li",null,el("b",{text:ITEMS[k].name+": "}),document.createTextNode(ITEMS[k].say))))));
    if(x.races.some(q=>q.heat))side.append(el("div",{class:"panel"},el("h3",{text:"Heats"}),el("p",{class:"sub",text:"Eight race at a time. Your points count the same in every heat."})));return;
  }
  if(ph==="race"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Space Racer needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>K.setPhase("lobby")}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Building the track…"}));get();return}
    ui={wall:el("div",{class:"sr-wall"}),map:makeMap(),big:dash("",""),list:el("ol",{class:"sr-list"}),key:""};ui.big.el.className="sr-dash sr-all";paneKey="";
    view.el.querySelectorAll(".sr-wall,.sr-map,.sr-list,.sr-all").forEach(n=>n.remove());view.el.append(ui.wall,ui.map.el);if(x.many)view.el.append(ui.big.el,ui.list);
    main.append(el("div",{class:"rpg-stage bk sr-stage"},view.el,el("div",{class:"rpg-foot"},el("span",{class:"sr-foot",text:TR[race.track].name+(race.heat?" · Heat "+race.heat:"")+(x.races.length>1?" · Race "+(x.n+1)+" of "+x.races.length:"")}),el("button",{class:"btn-chalk btn-small",text:"End this race",onclick:finish}))));setup();return;
  }
  const table=()=>{const ul=el("ul",{class:"turn-log"});(x.last||[]).forEach((q,i)=>ul.append(el("li",{class:cpu(q.id)?"":"k-got"},el("span",{class:"bk-row"},cpu(q.id)?null:K.pic(q.id,"idle","sm"),nth(i+1)+" "+q.name),el("b",{text:(q.end?clock(q.end):"Still out there")+" · +"+q.pts}))));return el("div",{class:"panel"},el("h3",{text:TR[x.lastTrack].name+(x.lastHeat?", heat "+x.lastHeat:"")}),ul)};
  if(ph==="between"){
    const nx=x.races[x.n];main.append(el("p",{class:"eyebrow",text:"Next up"}),el("p",{class:"big-msg",text:TR[nx.track].name+(nx.heat?", heat "+nx.heat:"")}),el("p",{class:"sub",text:(nx.heat?"On the grid: "+nx.crew.map(K.nameOf).join(", ")+".":TR[nx.track].where)}));
    const ul=el("ul",{class:"turn-log"});rank(x).forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p)),el("b",{text:x.pts[p]+" points"}))));main.append(el("button",{class:"btn-big",text:"Next race",onclick:begin}),el("div",{class:"panel"},el("h3",{text:"So far"}),ul));side.append(table());return;
  }
  if(ph==="result"){
    const r=rank(x);main.append(el("p",{class:"verdict win",text:K.nameOf(r[0])+" wins "+(isGP(x)?"the Grand Prix!":"the race!")}),el("p",{class:"sub",text:x.last&&x.races.length===1&&cpu(x.last[0].id)?x.last[0].name+" crossed the line first, but drones don't get trophies.":"That trophy rides on the Banneker tonight."}),el("div",{class:"bk-faces"},...r.slice(0,3).map(p=>K.pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"1st: +5. 2nd: +3. 3rd: +2. Everybody else: +1."}));main.append(sb);K.resultFooter(main);
    side.append(table());const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
const get=k=>{try{return localStorage.getItem("flaudjer:sr:"+k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem("flaudjer:sr:"+k,v)}catch(e){}};
const canTilt="DeviceOrientationEvent" in window&&(navigator.maxTouchPoints||0)>0;
let pad=null,line=null,lineRound=0,me={x:0,b:0,d:0,i:0},stat=null,sentAt=0,sentT="",late=0,way=get("way")||(canTilt?"tilt":"touch"),tiltAt=0,listening=false,note="",eye=null,eyeLoad=null,CS=null,cinf={},craf=0,clast=0,cmap=null;
/* How far the phone is turned like a wheel. It works out by itself which way up the phone is held, so it doesn't matter if the screen flipped or its rotation is locked. */
let hold=null;
function tiltOf(beta,gamma,turn){
  const r=Math.PI/180,x=Math.cos(beta*r)*Math.sin(gamma*r),y=-Math.sin(beta*r),m=Math.hypot(x,y),a=Math.atan2(x,-y)/r,off=q=>((a-q+540)%360)-180;/* gravity across the phone's face */
  if(hold==null)hold=-turn;if(m>.6&&Math.abs(off(hold))>62)hold=Math.round(a/90)*90;
  return Math.asin(Math.max(-1,Math.min(1,Math.sin(off(hold)*r)*m)))/r;
}
function listen(){if(listening)return;listening=true;addEventListener("deviceorientation",e=>{if(e.beta==null||e.gamma==null)return;tiltAt=Date.now();if(way!=="tilt"||!pad||!pad.box.isConnected)return;const t=tiltOf(e.beta,e.gamma,(screen.orientation&&screen.orientation.angle)??window.orientation??0),m=Math.max(0,Math.abs(t)-2)/26;me.x=Math.sign(t)*Math.min(1,m**1.15);wheel()})}
async function choose(w){
  note="";if(w==="tilt"){listen();try{const D=window.DeviceOrientationEvent;if(D&&typeof D.requestPermission==="function"&&await D.requestPermission()!=="granted")throw 0;setTimeout(()=>{if(!tiltAt&&way==="tilt"){way="touch";note="This phone isn't sharing its tilt, so slide your thumb to steer.";if(pad)pad=null;K.renderPlayer()}},2000)}catch(e){w="touch";note="Tilt is off on this phone, so slide your thumb to steer."}}
  way=w;put("way",w);pad=null;K.act("gear");K.FX.play("pop");K.renderPlayer();
}
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{let a;try{a=JSON.parse(m)}catch(e){return}if(a.n&&CS){CS.mirror(a.n);CS.fresh=performance.now()}else if(a.h){const w=stat;stat={place:a.h[0],lap:a.h[1],item:a.h[2]<0?null:IK[a.h[2]],fuel:a.h[3],burn:a.h[4]&1,spin:a.h[4]&2,cat:a.h[4]&8,end:a.h[5]};feel(w,stat);paint()}},()=>{const q=K.P&&K.P.state;if(q&&racing(q)&&q.ext.many)board3(q);paint()});line.start();
}
function feel(w,q){if(!w)return;if(!w.spin&&q.spin||!w.cat&&q.cat)K.FX.vibrate([60,40,60]);else if(!w.item&&q.item)K.FX.vibrate(30)}
const word=()=>[me.x.toFixed(2),me.b,me.d,me.i].join("|");
function send(force){const t=word(),now=performance.now();if(line&&line.post(t)){sentT=t;return}if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t})}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((me.x||me.b||me.d)&&performance.now()-sentAt>1000)send(true);else send()},40);
function wheel(){if(pad)pad.wheel.style.transform=`rotate(${me.x*38}deg)`}
function makePad(){
  const btn=(cls,t)=>el("button",{type:"button",class:"sr-btn "+cls},el("span",{text:t})),boost=btn("sr-boost","Boost"),slide=btn("sr-slide","Slide"),item=btn("sr-use","Item"),head=el("b"),line2=el("span"),face=el("div",{class:"rb-face"}),fuel=el("u");
  const whl=el("div",{class:"sr-wheel"},el("i"),el("i"),el("i")),zone=el("div",{class:"sr-steer "+way,role:"application","aria-label":way==="tilt"?"Tilt your phone to steer":"Slide your thumb left or right to steer"},whl,el("span",{text:way==="tilt"?"Tilt to steer":"Slide to steer"})),glass=el("div",{class:"sr-glass"});
  const box=el("div",{class:"sr-pad "+way},glass,el("div",{class:"rb-top"},face,el("div",null,head,line2),el("i",{class:"sr-fuel"},fuel)),zone,slide,item,boost);
  let id=null,ox=0;const move=e=>{const d=(e.clientX-ox)/70;me.x=Math.abs(d)<.08?0:Math.max(-1,Math.min(1,d));wheel();send()};
  if(way==="touch"){zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;ox=e.clientX;try{zone.setPointerCapture(id)}catch(_){}move(e)});zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,e=>{if(e.pointerId===id){id=null;me.x=0;wheel();send()}}))}
  const press=(b,k)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");if(k==="i")me.i++;else me[k]=1;K.FX.vibrate(12);send(true)});["pointerup","pointercancel"].forEach(n=>b.addEventListener(n,()=>{b.classList.remove("on");if(k!=="i")me[k]=0;send(true)}))};press(boost,"b");press(slide,"d");press(item,"i");
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {box,head,line2,face,item,fuel,wheel:whl,glass,boost};
}
/* a keyboard works too: arrows to steer, space to boost, shift to slide, X for the item */
const held={};function key(e,down){if(!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(![" ","shift","x","arrowleft","arrowright","a","d"].includes(k))return;e.preventDefault();if(e.repeat)return;held[k]=down;if(k==="x"&&down)me.i++;me.b=held[" "]?1:0;me.d=held.shift?1:0;if(k!=="x"&&k!==" "&&k!=="shift")me.x=(held.arrowright||held.d?1:0)-(held.arrowleft||held.a?1:0);wheel();send(true)}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{if(me.x||me.b||me.d){me.x=me.b=me.d=0;Object.keys(held).forEach(k=>{held[k]=false});send(true)}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const q=(CS&&CS.ships[K.P.pid]&&CS.fresh?CS.ships[K.P.pid]:null)||(line&&line.up?stat:null);
  pad.head.textContent=q?nth(q.place)+(q.end?", done!":""):"You're in!";pad.line2.textContent=q?q.end?clock(q.end):"Lap "+Math.min(x.laps,Math.max(1,q.lap+1))+" of "+x.laps:"Slide through the bends to fill your boost.";
  pad.item.classList.toggle("full",!!(q&&q.item));pad.item.firstChild.textContent=q?q.item?ITEMS[q.item].name:"No item":"Item";pad.fuel.style.width=(q?q.fuel*100:35)+"%";
}
/* the phone as a cockpit */
function wantEye(s){if(!s.ext.many||eyeLoad||!window.GN_RACE3D)return;eyeLoad=GN_RACE3D.load().then(v=>{eye=v;K.act("eye",{ok:v?1:0});K.renderPlayer()})}
function board3(s){
  const x=s.ext,k=s.round+"."+x.n;if(!eye||!x.grid||!pad||!line||!line.up)return;if(!CS||CS.key!==k){cinf={};x.grid.forEach(g=>{cinf[g[0]]={name:g[1],av:g[2],color:g[3]}});CS=RC.make({track:x.track,order:x.grid.map(g=>g[0]),cpu:{},laps:x.laps,chill:x.chill});CS.key=k;eye.start(CS,cinf);CS.dash=dash(K.P.pid,"");cmap=makeMap();K.act("eye",{ok:1})}
  if(!pad.glass.contains(eye.el)){pad.glass.textContent="";pad.glass.append(eye.el,CS.dash.el,cmap.el);pad.box.classList.add("cock")}
  cancelAnimationFrame(craf);clast=performance.now();craf=requestAnimationFrame(cloop);
}
let paintAt=0;function cloop(now){
  if(!CS||!pad||!pad.box.isConnected||!K.P||!K.P.state||K.P.state.phase!=="race"){craf=0;return}craf=requestAnimationFrame(cloop);const dt=Math.min(.1,(now-clast)/1000);clast=now;if(document.hidden)return;
  if(!line||!line.up){pad.glass.textContent="";pad.box.classList.remove("cock");CS.fresh=0;craf=0;paint();return}/* the TV has their window now */
  if(CS.fresh&&now-CS.fresh<1500){CS.t+=dt;CS.glide(dt)}eye.draw(CS,dt,[{id:K.P.pid,r:[0,0,1,1]}]);
  if(now-paintAt>140){paintAt=now;const q=CS.ships[K.P.pid],w=CS.was;CS.dash.set(q,CS.laps);if(w){feel(w,q);if(CS.go&&!w.go)CS.dash.say("GO!");else if(q.lap>w.lap&&q.lap<CS.laps&&q.lap>0)CS.dash.say(q.lap===CS.laps-1?"Last lap!":"Lap "+(q.lap+1),1200);if(q.end&&!w.end)CS.dash.say(nth(q.place)+"!",3000)}CS.was={spin:q.spin,cat:q.cat,item:q.item,lap:q.lap,end:q.end,go:CS.go};cmap.draw(CS,cinf,K.P.pid);paint()}
}
const racing=s=>s.phase==="race"&&s.ext&&s.ext.crew.includes(K.P.pid);
function live(v,s){if(!racing(s)||!pad||!pad.box.isConnected||pad.key!==s.round+"."+s.ext.n)return false;paint();if(s.ext.many&&eye&&!pad.glass.contains(eye.el))board3(s);return true}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;if(x.order.includes(id)&&s.phase!=="result"){connect(s);wantEye(s)}
  if(s.phase==="gear"&&x.order.includes(id)){
    const r=x.ready[id];v.append(el("p",{class:"big-msg",text:r?"You're on the grid":"How do you want to steer?"}),el("p",{class:"sub",text:r?"Turn your phone sideways and hold it like a wheel. Turn on your rotation lock if the screen keeps flipping.":"Your ship goes on its own. You steer, boost and slide."}));if(note)v.append(el("p",{class:"sub",text:note}));
    v.append(el("div",{class:"rpg-picks rb-picks"},...[["tilt","Tilt my phone","Hold it sideways and turn it like a steering wheel."],["touch","Use my thumb","Slide left and right on the screen."]].filter(w=>w[0]!=="tilt"||canTilt).map(([k,t,d])=>{const b=el("button",{type:"button","aria-pressed":String(!!r&&way===k),onclick:()=>choose(k)},el("b",{text:t}),el("small",{text:d}));b.style.setProperty("--p","var(--sky)");return b})));return;
  }
  if(racing(s)){const k=s.round+"."+x.n;if(!pad)pad=makePad();if(pad.key!==k){pad.key=k;stat=null;CS=null;me={x:0,b:0,d:0,i:0};sentT="";pad.face.textContent="";pad.face.append(K.pic(id,"idle"));pad.glass.textContent="";pad.box.classList.remove("cock")}if(way==="tilt")listen();v.append(pad.box);paint();send(true);if(x.many)board3(s);return}
  if(s.phase==="race"){v.append(el("p",{class:"big-msg",text:x.order.includes(id)?"You're in another heat":"Watch the TV"}),el("p",{class:"sub",text:"Get loud for "+x.crew.map(p=>K.rosterName(s,p)).filter(Boolean).slice(0,4).join(", ")+"."}));return}
  const mine=(x.last||[]).findIndex(q=>q[0]===id);
  if(s.phase==="between"){v.append(el("p",{class:"big-msg",text:mine<0?"Next race coming up":nth(mine+1)+" place"}),el("p",{class:"sub",text:(x.pts[id]||0)+" points so far. Next: "+TR[x.track].name+"."+(x.crew.includes(id)?" You're on the grid.":"")}));return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0;v.append(el("p",{class:"verdict "+(got===5?"win":""),text:got===5?"You won it!":"Good race!"}),el("p",{class:"sub",text:(mine>=0?nth(mine+1)+" in the last race. ":"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next race."}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Space Racer",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the track, and your phone is the steering wheel."},
    rules:["Your ship goes on its own. Hold your phone sideways and tilt it to steer.","Hold Slide in a bend to fill your boost. Hold Boost to use it.","Drive through the question boxes for an item, then tap it to use it.","Watch out for hot grits, bass drops, and Sahab jumping on your windshield.","Up to four people split the TV. With five or more, your phone turns into your own cockpit.","First one over the line after the last lap wins."]},
  defaults:{track:"memphis",laps:"3",tough:"chill",fill:"on"},
  freeze(){return S&&K.H.phase==="race"&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"gear",cardPhases:[],
  init(core){K=core;window.__srHost=()=>({H:K.H,S,view,wire,panes});window.__srPhone=()=>({CS,eye,me,way});window.__srTilt=(b,g,t,fresh)=>{if(fresh)hold=null;return tiltOf(b,g,t)}},
  auto(ph){const x=X();if(!x)return null;if(ph==="gear"){const on=x.order.filter(here);return {all:on.length>0&&on.every(p=>x.ready[p]),wait:2500,label:"Starting",go:begin}}if(ph==="between")return {all:true,wait:9000,label:"Next race",go:begin};return null},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){const x=X(),r=x&&x.races[Math.min(x.n,x.races.length-1)];return ph==="gear"?["On the grid","Space Racer"]:ph==="race"&&r?[TR[r.track].name,TR[r.track].where]:ph==="between"?["Pit stop","Space Racer"]:ph==="result"?["The podium","Space Racer"]:null},
  cine(p){
    const x=X();if(!x)return null;const r=x.races[Math.min(x.n,x.races.length-1)];
    if(p==="gear")return ["intro",{eyebrow:"The League needs a champion",title:"Space Racer",sub:"One road, three worlds, no brakes.",who:K.cineCast(x.order),sahab:"run",where:[TR[r.track].name,TR[r.track].where],by:"trip",ms:4600}];
    if(p==="result")return ["win",{eyebrow:isGP(x)?"Grand Prix champion":"Winner",title:K.nameOf(rank(x)[0]),who:K.cineCast(rank(x).slice(0,3)),sahab:"win"}];
    return null;
  },
  music(ph){return ph==="race"?["tense",.13]:["party",.3]},
  score(ph){return ph==="race"?(S&&S.lastLap?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
