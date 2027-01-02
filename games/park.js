/* Front Seat (id "park"): six theme park rides the whole family takes together. The TV is the view from the front seat, and every phone has one thing to do.
   games/park-sim.js holds the rides, the rules and the computer riders, games/park3d.js and games/park-worlds.js draw them (on the TV only),
   games/park-seat.js is the phone, and link.js carries the thumbs straight from phone to TV. park.html is one ride for one person with no TV. */
(function(){
"use strict";
const ID="park",P=window.GN_PARK,SEAT=window.GN_PARKSEAT,{clamp}=P,IN=["board","ride","between"];
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const SRC=document.currentScript?document.currentScript.src:location.href;let three=null;const loadThree=()=>three||(three=import(new URL("../vendor/three.module.min.js",SRC).href).catch(()=>{three=null;return null}));
const pic=id=>"worlds/park/"+id+".webp";
/* the back of somebody's head, with arms that go up when their thumb goes down */
const BACKS=["ennis","coral","essence","eden"];
function rider(p){const s=mk("div","pk-seat"),h=mk("div","hd"),tag=mk("span","tag",p.name),n=mk("b","","");s.style.setProperty("--ac",p.color);
  const arm=k=>`<svg class="arm ${k}" viewBox="0 0 60 150" aria-hidden="true"><path d="M20 150V62q0-12 11-12t11 12v88z" fill="${p.color}" stroke="#15130e" stroke-width="5"/><path d="M22 60 14 26q-1-8 6-8 5 0 7 7l2 9V12q0-8 6-8t6 8l1 20 5-9q4-6 9-3 4 3 1 10L44 60z" fill="${p.skin||"#7a4a2c"}" stroke="#15130e" stroke-width="5" stroke-linejoin="round"/></svg>`;
  h.innerHTML=arm("a")+arm("b");if(BACKS.includes(p.av)){const i=mk("img");i.src="worlds/story/cast/"+p.av+"-turnarounds-05.webp";i.alt="";h.append(i)}else h.insertAdjacentHTML("beforeend",`<svg class="gx" viewBox="0 0 150 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M4 210V176q0-34 40-38h62q40 4 40 38v34z" fill="${p.color}" stroke="#15130e" stroke-width="6"/><rect x="56" y="104" width="38" height="44" rx="12" fill="#7a4a2c" stroke="#15130e" stroke-width="6"/><circle cx="75" cy="66" r="52" fill="#1c1420" stroke="#15130e" stroke-width="6"/><circle cx="24" cy="78" r="10" fill="#7a4a2c" stroke="#15130e" stroke-width="5"/><circle cx="126" cy="78" r="10" fill="#7a4a2c" stroke="#15130e" stroke-width="5"/></svg>`);
  tag.append(n);s.append(h,tag);return {s,n}}

/* ---------- the ride on a big screen: the TV and park.html both use it ----------
   who: [{id,name,color,av}]. o: {small, gentle, sound(name), rec, loop} */
function stage(o){
  const box=mk("div","pk-stage"),cv=mk("canvas"),ov=mk("canvas"),hud=mk("div","pk-hud"),top=mk("div","pk-bar"),nm=mk("b"),meter=mk("i"),fill=mk("u"),goal=mk("em"),sign=mk("div","pk-sign"),st=mk("b"),ss=mk("span"),cap=mk("p","pk-cap"),row=mk("div","pk-row"),how=mk("div","pk-how");
  hud.append(top,sign,cap,how);top.append(nm,meter);meter.append(fill,goal);goal.style.left=P.PASS+"%";goal.title="Make it past here";sign.append(st,ss);sign.setAttribute("role","status");cap.setAttribute("aria-live","polite");sign.hidden=how.hidden=true;box.append(cv,ov,row,hud);if(o.small)box.classList.add("small");
  let E=null,S=null,R=null,who=[],seats={},lineI=0,capT=0,note=null,wind=null,photo=null,upWho=[],raf=0,ro=null,lastSign="";
  const snd=(k,...a)=>{if(k&&o.play)o.play(k,...a)},rec=(n,v,alt)=>{if(!(o.rec&&o.rec(n,v))&&alt)snd(alt)};
  const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(E&&w>40&&h>40)E.size(w,h)};
  const flash=(t,k,ms,sub)=>{note={t,k,sub,till:performance.now()+(ms||1300)}};
  const Q={box,get E(){return E},get S(){return S},get photo(){return photo},get upWho(){return upWho},
    async open(){if(E)return true;const T=await loadThree();if(!T||!window.GN_PARK3D)return false;try{E=GN_PARK3D(T,cv,ov,{phone:o.small,reduce:o.reduce,fps:/[?&]fps=1/.test(location.search)})}catch(e){E=null;return false}ro=new ResizeObserver(fit);ro.observe(box);return true},
    /* a new ride */
    start(r,s,list){R=r;S=s;who=list;photo=null;upWho=[];lineI=R.L.lines.filter(l=>l[0]*R.T<S.t).length;note=null;lastSign="";nm.textContent=R.L.name+(R.dark?" after dark":"");row.textContent="";seats={};who.slice(0,10).forEach(p=>{const q=rider(p);seats[p.id]=q;row.append(q.s)});cap.classList.remove("in");
      how.textContent="";how.append(mk("b","",R.L.name),...R.L.how.map(t=>mk("span","",t)));box.dataset.ride=R.id;if(E){E.who(who);fit();E.load(R)}},
    how(v){how.hidden=!v},
    draw(t,dt){
      if(!S)return;S.ev.splice(0).forEach(ev);if(E&&!document.hidden)E.draw(S,t,S.wait?0.0001:dt);if(S.shotNow&&E){S.shotNow=0;try{photo=E.shot(960,540).toDataURL("image/jpeg",.84)}catch(e){photo=null}}
      while(lineI<R.L.lines.length&&S.t>=R.L.lines[lineI][0]*R.T){cap.textContent=R.L.lines[lineI++][1];cap.classList.add("in");capT=performance.now()+4600}if(capT&&performance.now()>capT){capT=0;cap.classList.remove("in")}
      if(o.loop){if(!wind)wind=o.loop(R.id==="shuttle"||R.id==="tower"?"engine-hum-loop":"wind-loop");if(wind){const v=S.wait?0:R.K?P.pose(R.K,S.s||0)[6]:Math.abs(S.lift.v)*1.6;wind.vol(S.wait?.02:clamp(.04+v/110,.04,.42));wind.rate(clamp(.7+v/60,.7,1.5))}}
      paint();
    },
    close(){if(wind)wind.stop();wind=null},drop(){Q.close();if(ro)ro.disconnect();if(E)E.drop();E=null;box.remove()}
  };
  function ev(e){
    if(E)E.event(e);const [k,a,b,c]=e;
    if(k==="ready"&&a)snd("tick");if(k==="cue"){if(a){rec("crowd-ohhh",{vol:.4,len:2.6},"whoosh");rec("racer-boost",{vol:.22,len:1.4})}else rec("metal-door",{vol:.22,len:1},"thud")}
    if(k==="photo"){S.shotNow=1;upWho=S.up.slice();snd("pop")}
    if(k==="ring"){if(b){flash("Right through it!","good",900);snd("solve")}else flash("Missed that one","bad",900)}
    if(k==="lamp")snd("accept");if(k==="bump"){flash(b==="gator"?"Sorry, sir.":"Rock!","bad",1100);rec("racer-crash",{vol:.25,len:.9},"thud")}if(k==="bank")snd("thud");if(k==="stroke"&&seats[a]){const s=seats[a].s;s.classList.remove("l","r");void s.offsetWidth;s.classList.add(b<0?"l":"r")}
    if(k==="pop")snd(c==="eye"?"solve":c==="gold"?"accept":"zap");
    if(k==="doors")rec("ship-door",{vol:.4},"whoosh");if(k==="shut")rec("metal-door",{vol:.35,len:1.6},"slam");if(k==="ask")snd("vote");if(k==="floor"){flash(b?"Going up!":"Wrong. Hold on.",b?"good":"bad",1900,"It was "+R.rooms[a].o[R.rooms[a].a]+".");snd(b?"solve":"buzzer")}if(k==="drop"){rec("crowd-gasp",{vol:.4},"whoosh");rec("rocket-whoosh",{vol:.3,len:2})}
    if(k==="call")rec("critical-alarm",{vol:.16,len:.9},"buzzer");if(k==="did"){flash(b?["Shield held!","Outran it!","Ducked it!"][c]:"That hit us!",b?"good":"bad",1100);if(b)snd("solve");else rec("racer-crash",{vol:.3,len:1.2},"thud")}
    if(k==="end")rec("party-cheer",{vol:.35,len:3},"win");
  }
  function paint(){
    const now=performance.now(),c=S.cue(),rm=S.room(),cl=S.call(),crew=S.fresh()?0:S.crew();fill.style.width=crew+"%";meter.classList.toggle("ok",crew>=P.PASS);
    who.slice(0,10).forEach(p=>{const q=seats[p.id];q.s.classList.toggle("up",!!(S.in[p.id]&&S.in[p.id].h));q.s.classList.toggle("off",!!S.away[p.id]);const t=S.mark(p.id)+"%";if(q.n.textContent!==t)q.n.textContent=t});
    let t="",u="",k="";if(c&&c.up)[t,u,k]=S.t>=c.t0?["HANDS UP!","","up"]:["Get ready…","Thumb on the button","soon"];else if(c)[t,u,k]=S.t>=c.t0?["HANDS DOWN!","Let go of the button","down"]:["Here comes a turn","Thumb off","soon"];
    else if(rm&&S.t>=rm.q0&&S.t<rm.q1&&!rm.shut){const n=Object.keys(S.ans[rm.i]||{}).length;[t,u,k]=[rm.q,n+" answered · "+Math.ceil(rm.q1-S.t),"ask"]}else if(rm&&S.t>=rm.t0&&S.t<rm.t1-.6)[t,u,k]=[rm.name,rm.say,"room"];
    else if(cl&&S.res[cl.i]==null)[t,u,k]=[P.SWITCH[cl.b]+"!","","call s"+cl.b];else if(note&&now<note.till)[t,u,k]=[note.t,note.sub||"",note.k];
    if(S.wait)t="";const key=t+u+k;if(key===lastSign)return;const same=lastSign&&st.textContent===t;lastSign=key;sign.hidden=!t;st.textContent=t;ss.textContent=u;ss.hidden=!u;sign.className="pk-sign "+k+(same?"":" in")
  }
  return Q;
}
window.GN_PARKSTAGE={stage,rider};
if(!window.GN_PLUGINS)window.GN_PLUGINS={};

let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p);
const isCpu=p=>!!((K.H&&K.H.roster||[]).find(r=>r.pid===p)||{}).cpu,cur=x=>x.rides[Math.min(x.n,x.rides.length-1)],up=(w,id)=>window.GN_UP?w?GN_UP.has(w,id):GN_UP.crew(id):0;
const face=p=>{const AV=window.GN_AV,a=K.avOf(p),av=AV.norm(a.av,a.name);return {id:p,name:K.nameOf(p),av,color:AV.color(av)}},star=n=>"★".repeat(n)+"☆".repeat(3-n);

/* ---------- on the TV ---------- */
let S=null,R=null,view=null,noView=false,opening=false,raf=0,last=0,wire=null,simKey="",postAt=0,castAt=0,startAt=0,endAt=0,heard={},bots=[],back=null,shots=[];
function cfgRows(box,c,set,segRow){
  box.append(segRow("Rides in a row",[["1","1"],["2","2"],["3","3"]],String(c.rides),set("rides")),
    segRow("When",[["day","Daytime"],["dark","After dark"]],c.when,set("when"),{day:"The way most people ride it.",dark:"The same rides at night: faster, and quicker calls."}[c.when]),
    segRow("Motion",[["full","Full"],["gentle","Gentle"]],c.feel,set("feel"),{full:"Loops, corkscrews and big drops.",gentle:"No loops and hardly any shaking. Better if anybody gets dizzy."}[c.feel]));
}
async function deal(ids){
  const c=K.cfg(ID),lv=(K.H.level&&K.H.level.set)||{},r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(ids.map(p=>[p,{ok:1}]))});
  K.H.round=r.round;stop();shots=[];const order=K.shuffle(ids),z=()=>Object.fromEntries(order.map(p=>[p,0])),want=P.RIDES.some(q=>q.id===lv.ride)?lv.ride:"",of=clamp(+c.rides||1,1,3),n=ids.length;
  K.H.ext={order,of:want?1:of,want,rides:want?[one(want,n,c)]:[],n:0,votes:{},ready:{},pts:z(),ups:z(),best:{},crew:[],lost:false};
  order.filter(isCpu).forEach(p=>vote(K.H.ext,p,P.RIDES[Math.floor(Math.random()*P.RIDES.length)].id));
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>{let m;try{m=JSON.parse(t)}catch(e){return}input(pid,m)});
}
const one=(id,n,c)=>({r:id,s:1+Math.floor(Math.random()*1e6),n,d:((K.H.level&&K.H.level.set)||{}).dark!=null?+K.H.level.set.dark:c.when==="dark"?1:0,g:c.feel==="gentle"?1:0});
const build=q=>P.make({ride:q.r,seed:q.s,n:q.n,dark:q.d,gentle:q.g});
function vote(x,p,id){x.votes[p]=id;x.ready[p]=1}
const tally=x=>{const t={};x.order.forEach(p=>{const v=x.votes[p];if(v)t[v]=(t[v]||0)+(isCpu(p)?.4:1)});return t};
let bt=0;const tell=()=>{if(!bt)bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)};
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.m);
  if(p.type==="ready"&&K.H.phase==="board"){const id=x.want||(P.RIDES.some(q=>q.id===p.ride)?p.ride:"");if(!id||x.votes[p.pid]===id)return;vote(x,p.pid,id);K.FX.play("pop");tell();K.renderHost()}
}
function input(pid,m){if(!S||!m||typeof m!=="object"||isCpu(pid)||!S.n[pid])return;heard[pid]=performance.now();S.input(pid,m)}
function begin(){
  const x=X();if(!x||!["board","between"].includes(K.H.phase))return;
  if(!x.rides.length){const t=tally(x),l=K.shuffle(P.RIDES.map(q=>q.id)).sort((a,b)=>(t[b]||0)-(t[a]||0)),c=K.cfg(ID);x.rides=l.slice(0,x.of).map(id=>one(id,x.order.length,c))}
  K.setPhase("ride");
}
function stop(){cancelAnimationFrame(raf);raf=0;S=R=null;simKey="";if(view)view.close()}
function setup(){
  const x=X(),k=[K.H.code,K.H.round,x.n].join();if(simKey===k&&S)return;
  simKey=k;R=build(cur(x));S=P.game(R,x.order);S.wait=1;S.plus=Object.fromEntries(x.order.map(p=>[p,(isCpu(p)?0:up(p,"park-pass")*4)+up(null,"park-wax")*3]));heard={};startAt=endAt=0;if(back){S.load(back);S.wait=1;back=null}
  bots=x.order.filter(isCpu).map(p=>P.brain(S,R,p,.45+Math.random()*.35));x.order.forEach(p=>{heard[p]=performance.now()});if(view)view.start(R,S,x.order.map(face));
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);scrollTo(0,0);
}
let acc=0;
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="ride"){raf=0;if(view)view.close();return}raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;
  if(K.CINE.playing()){S.wait=1;startAt=0}else if(S.wait){if(!startAt){startAt=now+(S.t<1?4200:1500)}else if(now>startAt){S.wait=0;K.FX.play("whoosh")}}
  if(view)view.how(!!(S.wait&&startAt&&S.t<1));const people=X().order.filter(p=>!isCpu(p));
  if(!S.wait){people.forEach(p=>{S.away[p]=now-heard[p]>7000?1:0});acc=Math.min(.2,acc+dt);while(acc>=1/60){acc-=1/60;bots.forEach(f=>f());S.step(1/60)}}
  if(view)view.draw(now/1000,dt);else S.ev.length=0;
  if(!S.peak&&R.photo&&S.t>R.photo-7){S.peak=1;K.Music.sync()}
  if(wire&&now-postAt>110){postAt=now;const m=JSON.stringify(S.snap());people.forEach(p=>wire.post(p,m))}
  /* phones without a straight line get the news through the room */
  if(now-castAt>900&&people.some(p=>here(p)&&!(wire&&wire.up(p)))){castAt=now;K.broadcast()}
  if(S.done){if(!endAt)endAt=now+1500;else if(now>endAt)finish()}
}
function finish(){
  const x=X();if(!x||K.H.phase!=="ride")return;
  if(S){const c=S.fresh()?0:S.crew(),mine={};x.order.forEach(p=>{mine[p]=S.mark(p);x.pts[p]+=mine[p];if((S.up||[]).includes(p))x.ups[p]++});x.crew.push([cur(x).r,c]);if(view&&view.photo)shots.push({src:view.photo,name:R.L.name,up:(S.up||[]).slice(),n:x.n});if(window.GN_SAVE)GN_SAVE.best(ID,"park-"+cur(x).r+(cur(x).d?"-dark":""),c)}
  stop();x.n++;if(x.n<x.rides.length)return K.setPhase("between");
  const avg=x.crew.length?x.crew.reduce((a,c)=>a+c[1],0)/x.crew.length:0;x.lost=avg<P.PASS;
  const rk=rank(x),rp={};let pl=0;rk.forEach((p,i)=>{if(!i||x.pts[p]!==x.pts[rk[i-1]])pl=i;rp[p]=x.lost?1:[5,3,2][pl]||2});K.addScores(rp);K.H.reveal={rp,won:!x.lost};K.setPhase("result");
}
const rank=x=>x.order.slice().sort((a,b)=>x.pts[b]-x.pts[a]);
function pub(){const x=X();if(!x)return null;const o={order:x.order,votes:x.votes,want:x.want,n:x.n,of:x.of,ride:x.rides.length?cur(x):null,pts:x.pts,crew:x.crew,lost:x.lost};if(K.H.phase==="ride"&&S)o.snap=S.snap();return o}
async function openView(){
  if(view||noView||opening)return;opening=true;const v=stage({reduce:matchMedia("(prefers-reduced-motion:reduce)").matches,play:n=>K.FX.play(n),rec:(n,q)=>!!(K.FX.rec&&K.FX.rec(n,q)),loop:n=>K.FX.loop?K.FX.loop(n):null}),ok=await v.open();opening=false;if(ok)view=v;else noView=true;
  if(K.H&&K.H.game===ID&&K.H.phase==="ride"){simKey="";K.renderHost()}
}
/* the photo they sell you on the way out: whoever had their hands up has them up */
function photo(x,s){
  const row=el("div",{class:"row"},...x.order.slice(0,7).map(p=>{const q=K.pic(p,s.up.includes(p)?"win":"hit","xl full");return q})),n=x.order.filter(p=>s.up.includes(p)).map(K.nameOf);
  return el("div",{class:"pk-photo"},el("img",{src:s.src,alt:"Ride photo on "+s.name+": "+x.order.slice(0,7).map(K.nameOf).join(", ")}),row,el("span",{class:"cap",text:s.name}),el("span",{class:"by",text:n.length===x.order.length?"Every single hand up":n.length?"Hands up: "+n.slice(0,4).join(", "):"Not one hand up. Not one."}));
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="board"){
    openView();const t=tally(x),n=x.order.filter(p=>x.ready[p]).length,q=x.want&&P.get(x.want);
    main.append(el("p",{class:"eyebrow",text:"Banneker Park"}),el("p",{class:"big-msg",text:q?q.name:"Pick a ride"}),el("p",{class:"sub",text:q?q.say:"Tap one on your phone. "+(x.of>1?"The top "+x.of+" run back to back.":"The most votes wins.")}));
    main.append(el("div",{class:"pk-map"+(q?" one":"")},...P.RIDES.filter(r=>!q||r===q).map(r=>{const w=x.order.filter(p=>x.votes[p]===r.id),d=el("div",{class:w.length?"on":""},el("img",{src:pic(r.id),alt:""}),el("b",{text:r.name}),el("span",{text:r.kind}),el("div",{class:"who"},...w.map(p=>K.pic(p,"power","sm"))));return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start without the rest":"Let's ride",onclick:begin}));
    side.append(el("div",{class:"panel"},el("h3",{text:"In line"}),el("ul",{class:"turn-log"},...x.order.map(p=>el("li",{class:x.ready[p]?"k-got":""},el("span",{class:"bk-row"},K.pic(p,x.ready[p]?"power":"idle","sm"),K.nameOf(p)),el("b",{text:x.ready[p]?"Ready":"Picking…"}))))));return;
  }
  if(ph==="ride"){
    if(!view&&!noView){main.append(el("p",{class:"big-msg",text:"Bringing the train around…"}));openView();return}
    const st=el("div",{class:"pk-wrap"});if(view)st.append(view.box);else st.append(el("p",{class:"sub",text:"This TV can't draw 3D, so it can't run the rides. Try the TV page on a computer."}));
    main.append(el("div",{class:"rpg-stage bk"},st,el("div",{class:"rpg-foot"},el("span",{class:"sr-foot",text:P.get(cur(x).r).where+(x.rides.length>1?" · Ride "+(x.n+1)+" of "+x.rides.length:"")}),el("button",{class:"btn-chalk btn-small",text:"End this ride",onclick:finish}))));if(view)setup();return;
  }
  const table=t=>{const ul=el("ul",{class:"turn-log"});rank(x).forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p)),el("b",{text:x.pts[p]+" points"}))));return el("div",{class:"panel"},el("h3",{text:t}),ul)},pics=shots.filter(s=>s.n<x.n);
  if(ph==="between"){const q=P.get(cur(x).r);main.append(el("p",{class:"eyebrow",text:"Next ride"}),el("p",{class:"big-msg",text:q.name}),el("p",{class:"sub",text:q.say}),el("button",{class:"btn-big",text:"Next ride",onclick:begin}));if(pics.length)main.append(photo(x,pics[pics.length-1]));side.append(table("So far"));return}
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(x.lost?"lose":"win"),text:x.lost?"The park wants a do-over":"What a ride!"}),el("p",{class:"sub",text:x.lost?"You all rode it like you were waiting on a bus. Get back in line and run it again.":x.crew.map(([r,c])=>P.get(r).name+" "+star(P.stars(c))).join("   ")}));
    if(pics.length)main.append(photo(x,pics[pics.length-1]));const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.lost?"Everybody gets +1 for riding.":"Best rider: +5. Second: +3. Everybody else: +2."}));main.append(sb);K.resultFooter(main);side.append(table("Riders"));pics.slice(0,-1).forEach(s=>side.append(photo(x,s)));
    const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
let me=null,line=null,lineRound=0,sentAt=0;
const seat=()=>SEAT.seat({send,fx:k=>K.FX.play(k),buzz:b=>K.FX.vibrate(b)});
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{let a;try{a=JSON.parse(m)}catch(e){return}if(me&&K.P&&K.P.state&&K.P.state.phase==="ride")me.snap(a)},()=>{});line.start();
}
let late=0;
function send(m){if(line&&line.post(JSON.stringify(m)))return;clearTimeout(late);const wait=320-(performance.now()-sentAt),go=()=>{sentAt=performance.now();K.act("in",{m})};if(wait>0)late=setTimeout(go,wait);else go()}
const riding=s=>s.game===ID&&IN.includes(s.phase)&&s.ext&&s.ext.order.includes(K.P.pid);
function feed(s){const x=s.ext;if(!me||!x||!x.ride)return;const AV=window.GN_AV,r=(s.roster||[]).find(q=>q.pid===K.P.pid)||{};me.ride(x.ride.r+":"+s.round+"."+x.n,x.order.indexOf(K.P.pid),AV?AV.color(AV.norm(r.av,K.rosterName(s,K.P.pid))):"#ffd23a");
  if(s.phase==="ride"){if(x.snap&&!(line&&line.up))me.snap(x.snap)}else me.rest(P.get(x.ride.r).name+" is next","You have "+(x.pts[K.P.pid]||0)+" points. Stay in your seat.")}
const show=s=>s.phase==="ride"||s.phase==="between";
function live(v,s){if(!me||!me.box.isConnected||!riding(s)||!show(s)||me.round!==s.round)return false;connect(s);feed(s);return true}
setInterval(()=>{const s=K&&K.P&&!K.P.closed&&K.P.state;if(me&&(!s||!riding(s)||!show(s)||me.round!==s.round)){me.close();me=null}},1000);
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;
  if(riding(s)&&show(s)){connect(s);if(!me||me.round!==s.round){if(me)me.close();me=seat();me.round=s.round}v.append(me.box);feed(s);return}
  if(me){me.close();me=null}
  if(s.phase==="board"&&x.order.includes(id)){
    connect(s);const mine=x.votes[id],go=r=>{K.FX.play("vote");K.FX.vibrate(12);K.act("ready",{ride:r})};
    if(x.want){const q=P.get(x.want);v.append(el("p",{class:"big-msg",text:q.name}),el("p",{class:"sub",text:q.how[0]+" "+q.how[1]}),mine?el("p",{class:"sub",text:"You're buckled in. Look up!"}):el("button",{class:"btn-big",text:"Buckle up",onclick:()=>go(q.id)}));return}
    v.append(el("p",{class:"big-msg",text:mine?"You picked "+P.get(mine).name:"Pick a ride"}),el("div",{class:"pk-pick"},...P.RIDES.map(q=>el("button",{type:"button","aria-pressed":String(mine===q.id),onclick:()=>go(q.id)},el("img",{src:pic(q.id),alt:""}),el("b",{text:q.name}),el("small",{text:q.kind})))));return;
  }
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0;v.append(el("p",{class:"verdict "+(x.lost?"":"win"),text:x.lost?"Run it again":"What a ride!"}),el("p",{class:"sub",text:(x.pts[id]||0)+" points."+(got?" +"+got+" tonight.":"")+" Your photo's on the TV."}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're on the next ride."}));
}

window.GN_PLUGINS[ID]={
  config:{name:"Front Seat",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the front seat of the ride, and every phone does one thing."},
    rules:["Pick a ride on your phone. The most votes wins.","Everybody watches the TV. Your phone has one big control for that ride.","When the TV says HANDS UP, hold the big button all the way down the drop. That's when the photo gets taken.","The bar at the top is the whole family's ride. Get it past the line.","Every rider gets points for their own part. The most points wins."]},
  defaults:{rides:"2",when:"day",feel:"full"},
  /* every ride by day and after dark, for the shared picker and for a tournament */
  levels:P.RIDES.flatMap(l=>[{id:"park-"+l.id,name:l.name,say:l.say,set:{ride:l.id,dark:0}},{id:"park-"+l.id+"-dark",name:l.name+" After Dark",say:"The same ride at night. Faster.",set:{ride:l.id,dark:1}}]),
  votes:true,   // with no level picked, the family votes on the ride itself
  tour:{set:{rides:"1"}},won(){const x=X();return x?!x.lost:null},
  upgrades:[{id:"park-pass",icon:"🎟",name:"Season Pass",say:"4 more on your own score for every ride on Front Seat",max:2},{id:"park-wax",icon:"🛞",name:"Wheel Wax",say:"Everybody scores 3 more on Front Seat",max:2}],
  /* computer riders are driven from the ride itself, many times a second */
  cpu(){return null},
  freeze(){return S&&K.H.phase==="ride"&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  /* somebody gets in while it is going (app.js, continueGame). The ride stays as it was built; they start with nothing missed. A seat between rides or at the board works the same */
  join(x,pid){if(!x||x.order.includes(pid))return;x.order.push(pid);x.pts[pid]=x.ups[pid]=0},
  /* Fix controls: a new seat on the phone. hello: that phone may have been away, so the TV gives it time to call back */
  fresh(){if(!me)return;const o=me;me=seat();me.round=o.round;o.box.replaceWith(me.box);o.close()},hello(pid){if(heard[pid])heard[pid]=performance.now()},
  startPhase:"board",cardPhases:[],
  init(core){K=core;window.__pkHost=()=>({H:K.H,S,R,view,wire});window.__pkPhone=()=>me},
  auto(ph){const x=X();if(!x)return null;if(ph==="board"){const on=x.order.filter(here);return {secs:60,all:on.some(p=>!isCpu(p))&&on.every(p=>x.ready[p]),wait:2500,label:"Gates closing",next:"Start the ride",go:begin}}if(ph==="between")return {all:true,wait:8000,label:"Next ride",next:"Next ride",go:begin};return null},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){const x=X(),L=x&&x.rides.length&&P.get(cur(x).r);return ph==="board"?["Banneker Park","Front Seat"]:ph==="ride"&&L?[L.name,L.where]:ph==="between"?["Next ride","Front Seat"]:ph==="result"?["The way out","Front Seat"]:null},
  cine(p){
    const x=X();if(!x)return null;const L=x.rides.length?P.get(cur(x).r):null;
    if(p==="board")return ["intro",{eyebrow:"Morpheus built a theme park",title:"Front Seat",sub:"Six rides. No height limit.",who:K.cineCast(x.order),sahab:"leap",where:["Banneker Park","Six rides"],by:"trip",ms:4600}];
    if(p==="ride"&&L)return ["act",{eyebrow:L.kind,title:L.name,sub:L.say,cue:"transition",ms:2400}];
    if(p==="result")return [x.lost?"lose":"win",{eyebrow:x.lost?"So close":"Exit through the gift shop",title:x.lost?"The park wants a do-over":K.nameOf(rank(x)[0])+" owned the front seat",who:K.cineCast(rank(x).slice(0,3)),sahab:x.lost?"hit":"win"}];
    return null;
  },
  music(ph){return ph==="ride"?["tense",.13]:["party",.3]},
  score(ph){return ph==="ride"?(S&&S.peak?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
