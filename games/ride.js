/* Ride Out (id "ride"): the couch is the ride. Each phone shows the room through its own camera, and the walls, the floor and the ceiling break away
   to show the world outside. The TV is the front window. The Static's bugs climb in through every surface, and the riders zap them, lean and duck together.
   games/ride-sim.js holds the rides and the rules, games/ride3d.js draws them, games/ride-ar.js is the camera and the motion sensor,
   and link.js carries the zaps straight from phone to TV. ride.html is the same ride for one person with just a phone. */
(function(){
"use strict";
const ID="ride",RD=window.GN_RIDE,AR=window.GN_RIDEAR,{clamp}=RD,IN=["board","ride","between"];
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem("flaudjer:ro:"+k));return v==null?d:v}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem("flaudjer:ro:"+k,JSON.stringify(v))}catch(e){}};
/* r: {l: level, s: seed, n: riders, len: seconds, w: wild} is all it takes to build the same ride anywhere */
const build=r=>RD.make({level:r.l,seed:r.s,n:r.n,len:r.len,wild:!!r.w});

/* ---------- one seat: the full screen view on a phone. The TV game and ride.html both use it ----------
   o: {onHits(hits, moves), done(), lost(): shown when the TV goes quiet} */
function seat(o){
  const box=mk("div","ro-phone"),wait=mk("div","ro-wait"),wh=mk("b"),wp=mk("span"),again=mk("button","","Measure again");again.type="button";again.hidden=true;wait.append(wh,wp,again);wait.hidden=true;wait.setAttribute("role","status");
  let view=null,rider=null,ride=null,key="",stage="map",room=AR.room()||RD.ROOM,map=null,raf=0,last=0,T=0,fresh=0,hold=true,me=0,names=[],local=null,cam=false,redo=null;again.onclick=()=>Q.map(redo);
  function loop(now){
    raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;if(!box.isConnected||document.hidden||!view||!ride)return;
    if(stage!=="ride"){rider.frame(0,dt,true);return}
    if(local)local(dt);const quiet=!local&&now-fresh>3500,stop=hold||quiet;if(!stop)T=Math.min(ride.T,T+dt);
    if(quiet!==!wait.hidden){if(quiet)note("Hold on","Waiting for the TV.");else wait.hidden=true}
    rider.frame(T,dt,stop);
  }
  const note=(a,b)=>{wh.textContent=a;wp.textContent=b||"";wait.hidden=!a};
  const show=s=>{stage=s;rider.el.hidden=s!=="ride";if(view)view.guide(s!=="ride"&&cam);again.hidden=s!=="wait"||!cam||!redo;if(s!=="wait")wait.hidden=true};
  const Q={box,
    /* has to be called inside the tap. ok: {cam, sensor, view} */
    async open(withCam){
      const perm=AR.open(!withCam),v=window.GN_RIDE3D?await GN_RIDE3D.load("ar"):null,p=await perm;if(!v){AR.close();return {view:false}}
      view=v;cam=p.cam;box.textContent="";if(cam)box.append(AR.video);box.append(view.el);if(!rider)rider=AR.rider({box,view,lines:true,onHits:o.onHits});box.append(rider.el,wait);
      cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);if(ride)Q.start();return {view:true,cam:p.cam,sensor:p.sensor,why:p.why};
    },
    /* a ride to get ready for */
    load(r,k){if(key===k)return;key=k;ride=build(r);T=0;hold=true;fresh=0;if(view)Q.start()},
    start(){view.start(ride,room,{cam,grab:cam?AR.grab(box):null});rider.set(ride);show(stage)},
    map(done){redo=done;show("map");AR.center();if(map)map.cancel();map=AR.mapRoom(box,view,R=>{map=null;room=R;view.setRoom(R);done()})},
    waiting(a,b){show("wait");note(a,b)},get cam(){return cam},
    ride(){if(stage!=="ride"){show("ride");fresh=performance.now()}},
    who(i,n){me=i;names=n},
    /* news from whoever keeps the rules */
    snap(s){if(!ride||!rider)return;fresh=performance.now();hold=!!s.w;const d=s.t-T;if(Math.abs(d)>.7||hold)T=s.t;else T+=d*.15;rider.news(s,me,names)},
    local(f){local=f;hold=false},hold(v){hold=v},
    get key(){return key},get stage(){return stage},get made(){return ride},get t(){return T},get view(){return view},get rider(){return rider},get mapping(){return !!map},
    play(){if(AR.video&&AR.live())AR.video.play().catch(()=>{})},
    close(){cancelAnimationFrame(raf);raf=0;if(map)map.cancel();map=null;box.remove();AR.close()}
  };
  return Q;
}
window.GN_RIDESEAT={seat,build};
if(!window.GN_PLUGINS)window.GN_PLUGINS={};

let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p);
const isCpu=p=>!!((K.H&&K.H.roster||[]).find(r=>r.pid===p)||{}).cpu,cur=x=>x.rides[Math.min(x.n,x.rides.length-1)],most=()=>(X()||{}).most||RD.HEARTS,up=(w,id)=>window.GN_UP?w?GN_UP.has(w,id):GN_UP.crew(id):0,hearts=n=>"♥".repeat(Math.max(0,n))+"♡".repeat(Math.max(0,most()-n));

/* ---------- on the TV ---------- */
const TVROOM={d:3.1,b:1.7,l:2.9,r:2.9,up:1.55,dn:1.25};
let S=null,R=null,view=null,noView=false,raf=0,last=0,wire=null,ui=null,simKey="",postAt=0,castAt=0,hudAt=0,startAt=0,heard={},bots={},back=null,photo=null,photoOf="",shotDone=false,lineI=0,fxAt={};
function cfgRows(box,c,set,segRow){
  box.append(segRow("Ride",[["any","Surprise us"]].concat(RD.LEVELS.map(l=>[l.id,l.name])),c.ride,set("ride"),Object.assign({any:"Ten rides. It picks ones this TV hasn't seen."},Object.fromEntries(RD.LEVELS.map(l=>[l.id,l.where+". "+l.say])))));
  box.append(segRow("Rides in a row",[["1","1"],["2","2"],["3","3"]],String(c.rides),set("rides")),segRow("Each ride",[["80","Short"],["110","Long"]],String(c.len),set("len")),segRow("Track",[["wild","Wild"],["smooth","Smooth"]],c.feel,set("feel"),{wild:"Loops, corkscrews and big drops.",smooth:"No loops, softer turns. Better if anybody gets dizzy."}));
}
async function deal(ids){
  const c=K.cfg(ID),lv=(K.H.level&&K.H.level.set)||{},r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(ids.map(p=>[p,{ok:1}]))});
  K.H.round=r.round;stop();const seen=window.GN_SAVE?(GN_SAVE.get(ID,{}).seen||[]):get("seen",[]),want=lv.ride||c.ride,rides=[],len=clamp(+c.len||80,60,150);
  for(let i=0;i<clamp(+c.rides||1,1,3);i++){const l=i===0&&want&&RD.LEVELS.some(q=>q.id===want)?want:RD.fresh(seen,rides.map(q=>q.l));rides.push({l,s:1+Math.floor(Math.random()*1e6),n:ids.length,len,w:c.feel==="smooth"?0:1});const at=seen.indexOf(l);if(at>=0)seen.splice(at,1);seen.push(l)}
  if(window.GN_SAVE)GN_SAVE.patch(ID,d=>{d.seen=seen});else put("seen",seen);const chances=RD.HEARTS+up(null,"heart"),order=K.shuffle(ids),z=()=>Object.fromEntries(order.map(p=>[p,0]));
  K.H.ext={order,rides,n:0,lives:chances,most:chances,ready:Object.fromEntries(order.filter(isCpu).map(p=>[p,1])),pts:z(),bugs:z(),leans:z(),nodes:z(),cats:z(),last:null,lost:false};photo=null;
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>{let m;try{m=JSON.parse(t)}catch(e){return}input(pid,m)});
}
let bt=0;const tell=()=>{if(!bt)bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)};
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p);
  if(p.type==="ready"){if(!x.ready[p.pid]&&IN.includes(K.H.phase)){x.ready[p.pid]=p.flat?2:1;K.FX.play("pop");tell();if(K.H.phase==="board")K.renderHost()}return}
  /* a phone that can't draw the ride still gets two buttons */
  if((p.type==="zap"||p.type==="lean")&&S&&K.H.phase==="ride"){heard[p.pid]=performance.now();const b=bots[p.pid]=bots[p.pid]||{hits:{},moves:0,at:0};if(p.type==="lean")return botLean(p.pid,b);if(S.t>=b.at){b.at=S.t+1.1;botShot(p.pid,b,1)}}
}
function input(pid,m){
  const x=X();if(!S||!x||!x.order.includes(pid)||isCpu(pid)||!m||typeof m!=="object")return;heard[pid]=performance.now();if(S.wait)return;const h=m.h&&typeof m.h==="object"?m.h:{};S.input(pid,h,m.m|0);
}

/* ---------- computer riders. They zap what is about to land, miss now and then, and leave Sahab to the family ---------- */
function botShot(pid,b,skill){
  const t=S.t,l=R.foes.filter(q=>RD.alive(q,t)&&S.dead[q.id]==null&&q.k!=="cat"&&t-q.t0>.9);if(!l.length||Math.random()>skill)return;
  l.sort((a,c)=>(a.k==="spark")-(c.k==="spark")||a.t1-c.t1);const q=l[Math.random()<.7?0:Math.floor(Math.random()*l.length)];b.hits[q.id]=(b.hits[q.id]||0)+1;S.input(pid,b.hits,b.moves);
}
function botLean(pid,b){const m=R.moves.find(q=>S.t>=q.t0&&S.t<q.t1+.5);if(m){b.moves|=1<<m.i;S.input(pid,b.hits,b.moves)}}
function drive(){
  X().order.forEach((p,i)=>{if(!isCpu(p))return;const b=bots[p]||(bots[p]={hits:{},moves:0,at:5+i*.7,said:-1,lean:0});
    if(S.t>=b.at){b.at=S.t+3+Math.random()*2.5;botShot(p,b,.62)}
    const m=R.moves.find(q=>S.t>=q.t0&&S.t<q.t1);if(m&&b.said!==m.i){b.said=m.i;b.lean=Math.random()<.8?S.t+.8+Math.random()*1.7:0}if(m&&b.lean&&S.t>=b.lean){b.lean=0;botLean(p,b)}});
}

const begin=()=>{const x=X();if(x&&["board","between"].includes(K.H.phase))K.setPhase("ride")};
function stop(){cancelAnimationFrame(raf);raf=0;S=R=null;simKey=""}
function setup(){
  const x=X(),k=[K.H.code,K.H.round,x.n].join();if(simKey===k&&S){if(view)view.setRoom(TVROOM);return}
  simKey=k;R=build(cur(x));S=RD.game(R,x.order,x.lives);S.wait=1;S.away={};S.belt=up(null,"ride-belt");S.treats=Object.fromEntries(x.order.filter(p=>!isCpu(p)).map(p=>[p,up(p,"ride-treats")]));heard={};bots={};startAt=0;lineI=0;shotDone=false;if(back){S.load(back);S.wait=1;lineI=R.lines.filter(l=>l[0]<S.t).length;back=null}
  x.order.forEach(p=>{heard[p]=performance.now()});if(view)view.start(R,TVROOM,{});cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);scrollTo(0,0);
}
const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o)),loud=(k,gap)=>{const n=performance.now();if(n-(fxAt[k]||0)<gap)return false;fxAt[k]=n;return true};
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="ride"){raf=0;return}raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;if(!ui||!ui.top.isConnected)return;
  if(K.CINE.playing()){S.wait=1;startAt=0}else if(S.wait){if(!startAt){startAt=now+1600;if(S.t<1)ui.say("Hold on to the couch",1500)}else if(now>startAt){S.wait=0;K.FX.play("whoosh")}}
  const people=X().order.filter(p=>!isCpu(p));
  if(!S.wait){people.forEach(p=>{S.away[p]=now-heard[p]>7000?1:0});drive();S.step(dt);events()}
  if(view&&!document.hidden)view.draw(S.t,{dt,fov:58,dead:S.dead,live:true,boss:S.final?S.beat?1:2:0});
  if(!shotDone&&view&&S.t>R.boss[0]+8){shotDone=true;snapshot()}
  if(now-hudAt>120){hudAt=now;ui.paint()}
  if(wire&&now-postAt>140){postAt=now;const m=JSON.stringify(S.snap());people.forEach(p=>wire.post(p,m))}
  /* phones without a straight line get the news through the room */
  if(now-castAt>1200&&people.some(p=>here(p)&&X().ready[p]&&!(wire&&wire.up(p)))){castAt=now;K.broadcast()}
  if(S.done||S.over){if(!S.endAt)S.endAt=now+(S.over?2600:900);else if(now>S.endAt)finish()}
}
/* the ride photo, taken when the Static is right outside */
function snapshot(){try{const c=document.createElement("canvas");c.width=960;c.height=480;const s=view.canvas,k=Math.max(960/s.width,480/s.height),w=960/k,h=480/k;c.getContext("2d").drawImage(s,(s.width-w)/2,(s.height-h)*.35,w,h,0,0,960,480);photo=c.toDataURL("image/jpeg",.82);photoOf=R.L.name}catch(e){photo=null}}
const COL=["#ff3ea5","#35f0ff","#ffffff"],GOLD=["#ffd23a","#fff8d8"];
function events(){
  S.ev.splice(0).forEach(([k,a,b])=>{
    if(k==="pop"||k==="hit"){const q=R.foes[a],p=RD.where(q,S.t,TVROOM),c=ui.color(b);if(view){view.beam(p,c,ui.from(b));view.burst(p,q.k==="spark"||q.k==="cat"?GOLD:COL,k==="pop"?16:5,2.6);if(k==="hit")view.hit(a)}
      if(k==="pop"){ui.pop(p,q.k==="cat"?K.nameOf(b)+" got Sahab!":K.nameOf(b),c);if(loud("pop",90))K.FX.play(q.k==="cat"?"solve":q.k==="spark"?"pop":"zap");if(q.k==="cat")ui.say("Sahab patched the shield!",1600)}}
    else if(k==="move"){ui.lean(b,R.moves[a].k);if(loud("move",150))K.FX.play("accept")}
    else if(k==="lean"){const n=X().order.length;ui.say(b*2<n?"Too slow!":b===n?"Everybody moved!":"Nice!",1200)}
    else if(k==="hurt"){ui.hurt();if(loud("hurt",300)){if(!rec("racer-crash",{vol:.3,len:1.2}))K.FX.play("thud");K.FX.play("ouch")}}
    else if(k==="heart"){X().lives=a;ui.say(a>0?a+(a===1?" chance left!":" chances left!"):"We're going down!",2200);K.FX.play("buzzer")}
    else if(k==="boss"){ui.say(a?"Y'all did that!":"It got past us!",2400);K.FX.play(a?"solve":"slam");K.Music.sync()}
  });
  if(!S.peak&&S.t>R.boss[0]-.2){S.peak=1;K.cue("danger","buzzer");K.Music.sync()}
  while(lineI<R.lines.length&&S.t>=R.lines[lineI][0])ui.line(R.lines[lineI++][1]);
}
function finish(){
  const x=X();if(!x||K.H.phase!=="ride")return;const lost=!!(S&&S.over);
  if(S){x.lives=S.lives;x.order.forEach(p=>{x.pts[p]+=S.pts[p];x.bugs[p]+=S.got[p].bug;x.leans[p]+=S.got[p].move;x.nodes[p]+=S.got[p].node;x.cats[p]+=S.got[p].cat});x.last={l:cur(x).l,beat:!!S.beat,pts:Object.assign({},S.pts)};if(window.GN_SAVE)GN_SAVE.best(ID,"ride-"+cur(x).l,Math.max(0,...x.order.filter(p=>!isCpu(p)).map(p=>S.pts[p])))}
  stop();x.n++;x.lost=lost;if(!lost&&x.n<x.rides.length)return K.setPhase("between");
  const rk=rank(x),rp={};let pl=0;rk.forEach((p,i)=>{if(!i||x.pts[p]!==x.pts[rk[i-1]])pl=i;rp[p]=lost?1:[5,3,2][pl]||2});K.addScores(rp);K.H.reveal={rp,won:!lost};K.setPhase("result");
}
const rank=x=>x.order.slice().sort((a,b)=>x.pts[b]-x.pts[a]);
function pub(){
  const x=X();if(!x)return null;const ph=K.H.phase,o={order:x.order,ready:x.ready,n:x.n,of:x.rides.length,ride:cur(x),lives:x.lives,pts:x.pts,lost:x.lost};
  if(ph==="ride"&&S)o.snap=S.snap();if(ph==="result"||ph==="between")o.last=x.last&&{l:x.last.l,beat:x.last.beat};return o;
}

/* the back of somebody's head on the couch */
const BACKS=["ennis","coral","essence","eden"];
function head(p){
  const AV=window.GN_AV,a=K.avOf(p),av=AV.norm(a.av,a.name),d=mk("div","hd"),c=AV.color(av);if(BACKS.includes(av)){const i=mk("img");i.src="worlds/story/cast/"+av+"-turnarounds-05.webp";i.alt="";d.append(i);return d}
  d.innerHTML=`<svg viewBox="0 0 150 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M4 210V176q0-34 40-38h62q40 4 40 38v34z" fill="${c}" stroke="#15130e" stroke-width="6"/><rect x="56" y="104" width="38" height="44" rx="12" fill="#7a4a2c" stroke="#15130e" stroke-width="6"/><circle cx="75" cy="66" r="52" fill="#1c1420" stroke="#15130e" stroke-width="6"/><circle cx="24" cy="78" r="10" fill="#7a4a2c" stroke="#15130e" stroke-width="5"/><circle cx="126" cy="78" r="10" fill="#7a4a2c" stroke="#15130e" stroke-width="5"/></svg>`;return d;
}
function hud(x){
  const AV=window.GN_AV,cols=Object.fromEntries(x.order.map(p=>{const a=K.avOf(p);return [p,AV.color(AV.norm(a.av,a.name))]})),show=x.order.slice(0,10),seats={},L=cur(x);
  const heartsE=mk("span","ro-hearts"),bar=mk("i","ro-bar"),fill=mk("u"),name=mk("span","ro-name",RD.level(L.l).name),top=mk("div","ro-top"),big=mk("div","ro-big"),line=mk("p","ro-line"),mv=mk("div","ro-move"),mvT=mk("b"),mvB=mk("i"),pops=mk("div","ro-pops"),red=mk("div","ro-red"),radar=mk("div","ro-radar"),tv=mk("div","ro-tv"),couch=mk("div","ro-couch"),crew=mk("div","ro-crew");
  big.setAttribute("role","status");line.setAttribute("aria-live","polite");bar.append(fill);top.append(heartsE,bar,name);mvB.append(mk("u"));mv.append(mvT,mvB);mv.hidden=true;radar.setAttribute("aria-hidden","true");
  const cells=Object.fromEntries([["C","Ceiling"],["L","Left"],["F","TV wall"],["R","Right"],["D","Floor"]].map(([k,t])=>{const i=mk("i",k,t);radar.append(i);return [k,i]}));
  show.forEach(p=>{const s=mk("div","ro-seat"),tag=mk("span","tag",K.nameOf(p)),n=mk("b","",0);tag.append(n);s.style.setProperty("--ac",cols[p]);s.append(head(p),tag);crew.append(s);seats[p]={s,n,lt:0}});couch.append(crew);tv.append(red,pops,top,radar,mv,big,line);let bt=0,lt=0,ht=0;
  return {els:[couch,tv],top,color:p=>cols[p]||"#fff",from(p){const i=show.indexOf(p),k=i<0?.5:(i+.5)/show.length;return [(k-.5)*2.2,-.62,-1.1]},
    say(t,ms){big.textContent=t;big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(bt);bt=setTimeout(()=>big.classList.remove("in"),ms||1200)},
    line(t){line.textContent=t;line.classList.add("in");clearTimeout(lt);lt=setTimeout(()=>line.classList.remove("in"),4600)},
    pop(p,t,c){if(!view)return;const q=view.project(p);if(!q.in)return;const e=mk("b","",t);e.style.cssText=`left:${clamp(q.x,.06,.94)*100}%;top:${clamp(q.y,.12,.9)*100}%;color:${c}`;pops.append(e);setTimeout(()=>e.remove(),800)},
    lean(p,k){const q=seats[p];if(!q)return;clearTimeout(q.lt);q.s.className="ro-seat "+k;q.lt=setTimeout(()=>{q.s.className="ro-seat"},1500)},
    hurt(){red.style.transition="none";red.style.opacity=.6;clearTimeout(ht);ht=setTimeout(()=>{red.style.transition="opacity .5s";red.style.opacity=0},60)},
    paint(){const h=hearts(S.lives);if(heartsE.textContent!==h){heartsE.textContent=h;heartsE.setAttribute("aria-label",S.lives+" of "+most()+" chances left")}fill.style.width=S.hull+"%";show.forEach(p=>{const t=String(S.pts[p]);if(seats[p].n.textContent!==t)seats[p].n.textContent=t});
      const on={};R.foes.forEach(q=>{if(RD.alive(q,S.t)&&S.dead[q.id]==null&&q.k!=="spark"&&q.k!=="cat")on[q.s]=1});for(const k in cells)cells[k].classList.toggle("on",!!on[k]);
      const m=R.moves.find(q=>S.t>=q.t0&&S.t<q.t1);mv.hidden=!m;if(m){mvT.textContent=m.say;const n=x.order.length,c=x.order.filter(p=>S.moved[p]>>m.i&1).length;mvB.firstChild.style.width=c/n*100+"%";mv.classList.toggle("ok",c===n)}}};
}
const loadView=()=>{if(!window.GN_RIDE3D){noView=true;return}if(!view&&!noView)GN_RIDE3D.load("tv").then(v=>{view=v;noView=!v;if(v&&S)v.start(R,TVROOM,{});if(K.H&&K.H.game===ID&&K.H.phase==="ride")K.renderHost()})};
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;const L=RD.level(cur(x).l);
  if(ph==="board"){
    loadView();const n=x.order.filter(p=>x.ready[p]).length;
    main.append(el("p",{class:"eyebrow",text:L.name+" · "+L.where}),el("p",{class:"big-msg",text:"The couch is the ride"}),el("p",{class:"sub",text:"Sit where you can see this TV. On your phone, tap Open my camera, then point at the TV and two corners so the ride knows where your walls are."}),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const d=el("div",{class:x.ready[p]?"on":""},K.pic(p,x.ready[p]?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:x.ready[p]?"Strapped in":"Finding a seat…"}));d.style.setProperty("--p","var(--sky)");return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Let's ride",onclick:begin}));
    side.append(el("div",{class:"panel"},el("h3",{text:"How to ride"}),el("ul",{class:"turn-log"},...["Stay on the couch. Look around with your phone: left, right, up and down.","Bugs climb in through every wall. Put the circle on one and tap.","When the TV says lean, tilt your phone that way. Everybody.","Catch Sahab and the shield gets fixed.","Three chances for the whole couch."].map(t=>el("li",{text:t})))));return;
  }
  if(ph==="ride"){
    if(!view&&!noView){main.append(el("p",{class:"big-msg",text:"Taking the walls off…"}));loadView();return}
    ui=hud(x);const st=el("div",{class:"ro-stage"});if(view)st.append(view.el);else st.append(el("p",{class:"ro-flat",text:"This TV can't draw 3D, so the ride is on your phones. This screen keeps score."}));st.append(...ui.els);
    main.append(el("div",{class:"rpg-stage bk"},st,el("div",{class:"rpg-foot"},el("span",{class:"sr-foot",text:L.where+(x.rides.length>1?" · Ride "+(x.n+1)+" of "+x.rides.length:"")}),el("button",{class:"btn-chalk btn-small",text:"End this ride",onclick:finish}))));setup();ui.paint();return;
  }
  const table=t=>{const ul=el("ul",{class:"turn-log"});rank(x).forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p)),el("b",{text:x.pts[p]+" points"}))));return el("div",{class:"panel"},el("h3",{text:t}),ul)};
  if(ph==="between"){main.append(el("p",{class:"eyebrow",text:"Next ride"}),el("p",{class:"big-msg",text:L.name}),el("p",{class:"sub",text:L.where+". "+L.say+" "+x.lives+(x.lives===1?" chance":" chances")+" left."}),el("button",{class:"btn-big",text:"Next ride",onclick:begin}),shot(x));side.append(table("So far"));return}
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(x.lost?"lose":"win"),text:x.lost?"The Static got the couch":"Everybody made it home"}),el("p",{class:"sub",text:x.lost?"It let go right over your house, so no harm done. The living room's fine. Run it back.":"The walls are back, the floor is back, and Sahab is on the good pillow."}));side.append(shot(x));
    const best=(k,t)=>{const p=x.order.slice().sort((a,b)=>x[k][b]-x[k][a])[0];return x[k][p]>0?el("li",null,el("b",{text:K.nameOf(p)+": "}),document.createTextNode(t(x[k][p]))):null};
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.lost?"Everybody gets +1 for riding.":"Most points: +5. Second: +3. Everybody else: +2."}));main.append(sb);K.resultFooter(main);
    side.append(table("On this couch"),el("div",{class:"panel"},el("h3",{text:"Ride report"}),el("ul",{class:"turn-log"},...[best("bugs",n=>"zapped "+n+(n===1?" bug":" bugs")),best("leans",n=>"leaned right on time, "+n+(n===1?" time":" times")),best("nodes",n=>"put out "+n+" of the Static's lights"),best("cats",()=>"caught Sahab")].filter(Boolean))));
    const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}
/* the photo they sell you at the end of the ride */
function shot(x){if(!photo||!x.last)return el("span");const i=el("img",{src:photo,alt:"Ride photo: "+x.order.slice(0,6).map(K.nameOf).join(", ")+" with the Static right outside"});return el("div",{class:"ro-photo"},i,el("div",{class:"row"},...x.order.slice(0,6).map((p,k)=>K.pic(p,x.lost?"hit":k%2?"win":"power","xl full"))),el("span",{class:"cap",text:photoOf}))}

/* ---------- on the phone ---------- */
let me=null,line=null,lineRound=0,busy=false,note="",flat=false,sentAt=0,sentM="";
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{let a;try{a=JSON.parse(m)}catch(e){return}if(me&&K.P&&K.P.state&&K.P.state.phase==="ride")me.snap(a)},()=>{});line.start();
}
function send(hits,moves){const m=JSON.stringify({h:hits,m:moves});if(line&&line.post(m))return;const now=performance.now();if(now-sentAt<(m===sentM?2500:280))return;sentAt=now;sentM=m;K.act("in",{h:hits,m:moves})}
async function board(withCam){
  if(busy)return;busy=true;note="";const s=K.P.state,q=seat({onHits:send});q.round=s.round;let r;try{r=await q.open(withCam)}catch(e){r={view:false}}busy=false;
  if(!K.P||!K.P.state||K.P.state.game!==ID||!IN.includes(K.P.state.phase)){q.close();return}
  if(!r.view){flat=true;note="This phone can't draw the ride, so you get the buttons.";K.act("ready",{flat:1});K.renderPlayer();return}
  me=q;feed(K.P.state);K.renderPlayer();if(withCam&&!r.cam)me.rider.say("No camera, so we painted you a room",2600);
  me.map(()=>{K.act("ready");K.FX.play("accept");feed(K.P.state)});
}
/* pass the latest from the TV to the seat */
function feed(s){
  const x=s.ext;if(!me||!x)return;me.who(x.order.indexOf(K.P.pid),x.order.map(p=>K.rosterName(s,p)));me.load(x.ride,s.round+"."+x.n);if(me.mapping)return;
  if(s.phase==="ride"){me.ride();if(x.snap&&!(line&&line.up))me.snap(x.snap)}
  else if(s.phase==="between")me.waiting(RD.level(x.ride.l).name+" is next","You have "+(x.pts[K.P.pid]||0)+" points. Stay in your seat.");
  else me.waiting("You're strapped in",me.cam?"The yellow lines should sit on the edges of your walls. If they don't, measure again.":"Waiting for the others.");
}
const riding=s=>s.game===ID&&IN.includes(s.phase)&&s.ext&&s.ext.order.includes(K.P.pid);
function live(v,s){if(!me||!me.box.isConnected||!riding(s)||me.round!==s.round)return false;connect(s);feed(s);return true}
setInterval(()=>{const s=K&&K.P&&!K.P.closed&&K.P.state;if(me&&(!s||!riding(s)||me.round!==s.round)){me.close();me=null}},1000);
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;
  if(riding(s)){
    connect(s);if(me&&me.round===s.round){v.append(me.box);me.play();feed(s);return}
    if(flat&&x.ready[id]){v.append(el("p",{class:"big-msg",text:s.phase==="ride"?"Watch the TV":"You're strapped in"}),note?el("p",{class:"sub",text:note}):"");if(s.phase==="ride")v.append(el("div",{class:"rpg-picks rb-picks"},el("button",{type:"button",onclick:()=>{K.FX.play("zap");K.FX.vibrate(12);K.act("zap")}},el("b",{text:"Zap the closest bug"})),el("button",{type:"button",onclick:()=>{K.FX.vibrate(12);K.act("lean")}},el("b",{text:"Lean when the TV says so"}))));return}
    v.append(el("p",{class:"big-msg",text:s.phase==="ride"?"The ride's moving. Jump on!":"Take your seat"}),el("p",{class:"sub",text:"Your phone shows the room, and the ride breaks through your walls, floor and ceiling. Stay on the couch and look around."}),
      el("div",{class:"rpg-picks rb-picks"},el("button",{type:"button",onclick:()=>board(true)},el("b",{text:"Open my camera"}),el("small",{text:"Your phone will ask for the camera and for motion. Say yes to both. The picture stays on this phone."})),el("button",{type:"button",onclick:()=>board(false)},el("b",{text:"Ride without the camera"}),el("small",{text:"Same ride, in a painted living room."}))));return;
  }
  if(me){me.close();me=null}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}flat=false;const got=((s.reveal||{}).rp||{})[id]||0;v.append(el("p",{class:"verdict "+(x.lost?"":"win"),text:x.lost?"The Static got us":"Home safe!"}),el("p",{class:"sub",text:(x.pts[id]||0)+" points on the ride."+(got?" +"+got+" tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're on the next ride."}));
}

window.GN_PLUGINS[ID]={
  config:{name:"Ride Out",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the front window, and every phone looks through the walls."},
    rules:["Stay on the couch. Point your phone's camera at the TV, the walls, the ceiling and the floor.","The room breaks open and the ride comes through. Look everywhere.","Put the circle on a bug and tap to zap it before it reaches the couch.","When the TV says lean, hands up or look down, do it with your phone. Half the couch has to move.","Catch Sahab and the shield gets fixed.","At the end the Static shows its face. Hit the lights it leaves around your room.","The couch has three chances. If you get home, the most points wins."]},
  defaults:{ride:"any",rides:"2",len:"80",feel:"wild"},
  /* ten versions for the shared picker, and how the game fits into a tournament */
  levels:RD.LEVELS.map(l=>({id:"ride-"+l.id,name:l.name,say:l.say,set:{ride:l.id}})),
  tour:{set:{rides:"2",len:"80"},own:true},won(){const x=X();return x?!x.lost:null},
  upgrades:[{id:"ride-belt",icon:"⛓",name:"Seat Belt",say:"The couch takes less damage on Ride Out",max:2},{id:"ride-treats",icon:"🐟",name:"Treats in Your Pocket",say:"Sahab fixes more of the shield when you catch the cat on Ride Out",max:2}],
  /* computer riders are driven from the ride itself, many times a second */
  cpu(){return null},
  freeze(){return S&&K.H.phase==="ride"&&!S.over&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"board",cardPhases:[],
  init(core){K=core;window.__roHost=()=>({H:K.H,S,R,view,wire,bots});window.__roPhone=()=>me},
  auto(ph){const x=X();if(!x)return null;if(ph==="board"){const on=x.order.filter(here);return {secs:120,all:on.some(p=>!isCpu(p))&&on.every(p=>x.ready[p]),wait:3000,label:"Doors closing",next:"Start the ride",go:begin}}if(ph==="between")return {all:true,wait:9000,label:"Next ride",next:"Next ride",go:begin};return null},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){const x=X(),L=x&&RD.level(cur(x).l);return ph==="board"?["Take your seats","Ride Out"]:ph==="ride"&&L?[L.name,L.where]:ph==="between"?["Next ride","Ride Out"]:ph==="result"?["Home","Ride Out"]:null},
  cine(p){
    const x=X();if(!x)return null;const L=RD.level(cur(x).l);
    if(p==="board")return ["intro",{eyebrow:"The Static is in the walls",title:"Ride Out",sub:"Nobody leaves the couch.",who:K.cineCast(x.order),sahab:"leap",where:[L.name,L.where],by:"trip",ms:4600}];
    if(p==="ride")return ["act",{eyebrow:L.where,title:L.name,sub:L.say,cue:"transition",ms:2600}];
    if(p==="result")return [x.lost?"lose":"win",{eyebrow:x.lost?"So close":"Home safe",title:x.lost?"The Static got the couch":K.nameOf(rank(x)[0])+" rode it best",who:K.cineCast(rank(x).slice(0,3)),sahab:x.lost?"hit":"win"}];
    return null;
  },
  music(ph){return ph==="ride"?["tense",.13]:["party",.3]},
  score(ph){return ph==="ride"?(S&&S.peak&&!S.final?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
