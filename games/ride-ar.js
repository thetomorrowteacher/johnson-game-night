/* Ride Out on a phone: the camera picture, which way the phone points, measuring the room, and the rider's display.
   iPhones have no built-in AR for web pages, so this does it with what every phone has. The motion sensor says where the phone points,
   and three taps (the TV, a top corner, a bottom corner) say where the walls, the floor and the ceiling are.
   The camera picture never leaves the phone: it is only shown on its own screen. Nothing is recorded or sent.
   Without a camera the room is a painted living room, and without a motion sensor you drag to look around. */
window.GN_RIDEAR=(function(){
"use strict";
const RD=window.GN_RIDE,{clamp,ease}=RD,DEG=Math.PI/180;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const get=k=>{try{return JSON.parse(localStorage.getItem("flaudjer:ro:"+k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem("flaudjer:ro:"+k,JSON.stringify(v))}catch(e){}};
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- where the phone points ---------- */
/* [x,y,z,w] from the sensor's three angles and how the screen is turned */
function mul(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
const ax=(x,y,z,a)=>{const s=Math.sin(a/2);return [x*s,y*s,z*s,Math.cos(a/2)]},turn=(q,v)=>{const p=mul(mul(q,[v[0],v[1],v[2],0]),[-q[0],-q[1],-q[2],q[3]]);return [p[0],p[1],p[2]]};
function fromSensor(alpha,beta,gamma,screenAngle){let q=mul(mul(ax(0,1,0,alpha*DEG),ax(1,0,0,beta*DEG)),ax(0,0,1,-gamma*DEG));q=mul(q,ax(1,0,0,-Math.PI/2));return mul(q,ax(0,0,1,-screenAngle*DEG))}
const look=q=>{const f=turn(q,[0,0,-1]),r=turn(q,[1,0,0]),u=turn(q,[0,1,0]);return {dir:f,yaw:Math.atan2(-f[0],-f[2]),pitch:Math.asin(clamp(f[1],-1,1)),roll:Math.atan2(r[1],u[1])}};
const S={raw:null,q:[0,0,0,1],yaw0:0,seen:0,dragYaw:0,dragPitch:0,lean:0,sensor:false,stream:null,video:null,why:""};
function onMove(e){if(e.alpha==null||e.beta==null||e.gamma==null)return;S.seen=performance.now();S.sensor=true;S.raw=fromSensor(e.alpha,e.beta,e.gamma,(screen.orientation&&screen.orientation.angle)??window.orientation??0)}
let listening=false;const listen=()=>{if(!listening){listening=true;addEventListener("deviceorientation",onMove)}};
function update(dt){
  let want;if(S.sensor&&S.raw)want=mul(ax(0,1,0,-S.yaw0),S.raw);else want=mul(mul(ax(0,1,0,S.dragYaw),ax(1,0,0,S.dragPitch)),ax(0,0,1,S.lean));
  const q=S.q,d=q[0]*want[0]+q[1]*want[1]+q[2]*want[2]+q[3]*want[3],s=d<0?-1:1,k=S.sensor?1-Math.pow(.0000001,dt):1;let n=0;for(let i=0;i<4;i++){q[i]+=(want[i]*s-q[i])*k;n+=q[i]*q[i]}n=Math.sqrt(n)||1;for(let i=0;i<4;i++)q[i]/=n;return q;
}
/* make the way the phone points right now the middle of the TV wall */
function center(){if(S.sensor&&S.raw)S.yaw0=look(S.raw).yaw;else S.dragYaw=0;S.q=S.sensor&&S.raw?mul(ax(0,1,0,-S.yaw0),S.raw):S.q}

/* ---------- permission and camera. Both have to be asked for inside the tap ---------- */
async function open(noCam){
  listen();S.why="";let ask=null;const D=window.DeviceOrientationEvent;
  if(D&&typeof D.requestPermission==="function")ask=D.requestPermission().catch(()=>"denied");
  const md=navigator.mediaDevices,ok=ask?await ask:"granted";if(ok!=="granted")S.why="motion";
  if(noCam)close();else if(!live()){
    if(!md||!md.getUserMedia)S.why=S.why||"camera";
    else try{S.stream=await md.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}}})}catch(e){S.stream=null;S.why=S.why||"camera"}
  }
  const v=S.video||(S.video=Object.assign(mk("video","ro-cam"),{muted:true,playsInline:true,autoplay:true}));v.setAttribute("playsinline","");v.setAttribute("muted","");v.setAttribute("aria-hidden","true");
  if(S.stream&&v.srcObject!==S.stream){v.srcObject=S.stream;try{await v.play()}catch(e){}}
  await new Promise(r=>setTimeout(r,S.sensor?0:500));return {cam:live(),sensor:S.sensor,why:S.why};
}
const live=()=>!!(S.stream&&S.stream.getVideoTracks().some(t=>t.readyState==="live"));
function close(){if(S.stream){S.stream.getTracks().forEach(t=>t.stop());S.stream=null}if(S.video){S.video.srcObject=null;S.video.remove()}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.video&&live())S.video.play().catch(()=>{})});
/* Phone main cameras see about 66 degrees along the long side of a video. The picture is cropped to fill the screen, so work out what is left. */
const LONG=66*DEG;
function fov(w,h){const v=S.video,vw=v&&v.videoWidth||0,vh=v&&v.videoHeight||0;if(!live()||!vw)return w<h?66:52;const f=Math.max(vw,vh)/2/Math.tan(LONG/2),k=Math.max(w/vw,h/vh);return 2*Math.atan(h/k/2/f)/DEG}
/* copy what the screen shows of the camera into a small canvas, for the pieces of wall that fly off */
function grab(el){return (g,w,h)=>{const v=S.video,vw=v&&v.videoWidth,vh=v&&v.videoHeight,W=el.clientWidth,H=el.clientHeight;if(!vw||!W)return false;const k=Math.max(W/vw,H/vh),sw=W/k,sh=H/k;try{g.drawImage(v,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,w,h);return true}catch(e){return false}}}

/* ---------- measuring the room ---------- */
/* Eyes are about 1.1 m off the floor on a couch. Looking down at the bottom of the wall gives how far away it is, and the rest follows. */
function measure(tl,br){
  const eye=RD.ROOM.dn,down=clamp(-br.pitch,8*DEG,60*DEG),yr=clamp(-br.yaw,8*DEG,68*DEG),yl=clamp(tl.yaw,8*DEG,68*DEG),d=clamp(eye/Math.tan(down)*Math.cos(yr),1.4,6.5);
  return {d,b:1.7,l:clamp(d*Math.tan(yl),.8,5),r:clamp(d*Math.tan(yr),.8,5),up:clamp(d/Math.cos(yl)*Math.tan(clamp(tl.pitch,4*DEG,62*DEG)),.5,3.2),dn:eye};
}
const STEPS=[["Point at the middle of your TV","Then tap. That's the front of the ride."],["Now the top left corner of that wall","Where the wall meets the ceiling. Tap it."],["Last one: the bottom right corner","Where the wall meets the floor. Tap it."]];
/* walks one rider through the three taps. done(room) */
function mapRoom(host,view,done){
  const old=get("room"),ui=mk("div","ro-map"),h=mk("b"),p=mk("span"),dots=mk("i","ro-dots"),row=mk("div","ro-maprow"),skip=mk("button","",old?"Same room as last time":"Skip, use a regular room");let i=0,tl=null,tapAt=0;skip.type="button";
  const words=mk("div","ro-mapwords");words.setAttribute("role","status");words.append(dots,h,p);row.append(skip);const cross=mk("div","ro-cross map");ui.append(cross,words,row);host.append(ui);
  const show=()=>{const s=i?STEPS[i]:[STEPS[0][0],S.sensor?STEPS[0][1]:"Drag to look around, then tap."];h.textContent=s[0];p.textContent=s[1];dots.textContent="●".repeat(i+1)+"○".repeat(2-i);row.hidden=i<1};show();
  const end=(R,save)=>{ui.remove();host.removeEventListener("click",tap);if(save)put("room",R);done(R)};
  const tap=e=>{if(e.target.closest("button")||performance.now()-tapAt<350||S.dragged)return;tapAt=performance.now();const L=look(S.q);
    if(i===0){center();view.setRoom(old||RD.ROOM)}else if(i===1){if(L.yaw<4*DEG||L.pitch<2*DEG){p.textContent="Aim up and to the left, right in the corner.";return}tl=L}else{if(L.yaw>-4*DEG||L.pitch>-4*DEG){p.textContent="Aim down and to the right, right in the corner.";return}return end(measure(tl,L),true)}
    if(window.GN_FX){GN_FX.play("pop");GN_FX.vibrate(20)}i++;show()};
  host.addEventListener("click",tap);skip.onclick=()=>end(old||RD.ROOM,false);return {cancel(){ui.remove();host.removeEventListener("click",tap)}};
}

/* ---------- the rider's display ---------- */
/* o: {box, view, onHits(hits, moves), calm} . set(ride) starts a ride, frame(t, snap, dt) runs it. */
function rider(o){
  const box=o.box,view=o.view,hud=mk("div","ro-hud"),cross=mk("div","ro-cross"),top=mk("div","ro-top"),hearts=mk("span","ro-hearts"),bar=mk("i","ro-bar"),fill=mk("u"),pts=mk("b","ro-pts"),arrow=mk("div","ro-arrow"),big=mk("div","ro-big"),line=mk("p","ro-line"),pops=mk("div","ro-pops"),mv=mk("div","ro-move"),mvT=mk("b"),mvB=mk("i"),red=mk("div","ro-red"),tools=mk("div","ro-tools"),rec=mk("button","","Re-center"),cb=mk("button"),lean=mk("div","ro-lean");
  big.setAttribute("role","status");line.setAttribute("aria-live","polite");arrow.append(mk("i"),mk("span"));mvB.append(mk("u"));mv.append(mvT,mvB);mv.hidden=true;bar.append(fill);top.append(hearts,bar,pts);rec.type=cb.type="button";tools.append(rec,cb);
  const LB=["left","right"].map(k=>{const b=mk("button","",k==="left"?"Lean left":"Lean right");b.type="button";const s=k==="left"?1:-1;b.addEventListener("pointerdown",e=>{e.stopPropagation();S.lean=s*.5});["pointerup","pointercancel","pointerleave"].forEach(n=>b.addEventListener(n,()=>{S.lean=0}));lean.append(b);return b});lean.hidden=true;
  hud.append(red,pops,cross,top,arrow,mv,big,line,lean,tools);box.append(hud);
  let ride=null,hits={},moves=0,dead={},ghost={},fire=false,quick=false,fireAt=0,bt=0,lineI=0,mvN=-1,mvAt=0,down=null,lastPts=0,hurtT=0,calm=o.calm!=null?o.calm:get("calm")!=null?get("calm"):reduce;
  const paintCalm=()=>{cb.textContent=calm?"Break more walls":"Keep my room in view";cb.setAttribute("aria-pressed",String(!!calm))};paintCalm();cb.onclick=()=>{calm=!calm;put("calm",calm);paintCalm()};
  rec.onclick=()=>{center();say("That's the TV",700)};
  function say(t,ms){big.textContent=t;big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(bt);bt=setTimeout(()=>big.classList.remove("in"),ms||1100)}
  function pop(p,t,c){const q=view.project(p);if(!q.in)return;const e=mk("b","",t);e.style.cssText=`left:${q.x*100}%;top:${q.y*100}%;color:${c||"#ffd23a"}`;pops.append(e);setTimeout(()=>e.remove(),800)}
  box.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;down={x:e.clientX,y:e.clientY,yaw:S.dragYaw,pitch:S.dragPitch,id:e.pointerId};S.dragged=false;fire=quick=true;fireAt=0});
  addEventListener("pointermove",e=>{if(!down||S.sensor||e.pointerId!==down.id||!box.isConnected)return;const k=1.1/Math.max(300,box.clientWidth)*1.6;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)S.dragged=true;S.dragYaw=down.yaw+(e.clientX-down.x)*k;S.dragPitch=clamp(down.pitch+(e.clientY-down.y)*k,-1.45,1.45)});
  const up=()=>{down=null;fire=false;setTimeout(()=>{S.dragged=false},50)};addEventListener("pointerup",up);addEventListener("pointercancel",up);
  box.addEventListener("contextmenu",e=>e.preventDefault());box.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
  const COL=["#ff3ea5","#35f0ff","#ffffff"],GOLD=["#ffd23a","#fff8d8"];
  function shoot(t,L){
    const R=view.room(),q=RD.aim(ride,t,L.dir,R,Object.assign({},dead,ghost),(S.sensor?6.5:8)+kit[1]);if(window.GN_FX)GN_FX.vibrate(8);
    if(!q){view.beam(L.dir.map(v=>v*7),"#8ff4ff");cross.classList.remove("hot");return}
    const p=RD.where(q,t,R);view.beam(p,q.k==="spark"?"#ffe27a":"#8ff4ff");hits[q.id]=(hits[q.id]||0)+1;
    if(q.k==="node"){view.hit(q.id);view.burst(p,COL,6,1.6);pop(p,"+4")}else{ghost[q.id]=t;view.burst(p,q.k==="spark"||q.k==="cat"?GOLD:COL,q.k==="cat"?30:18,2.6);pop(p,q.k==="cat"?"Got Sahab!":"+"+({bug:10,fly:15,spark:5}[q.k]))}
    if(window.GN_FX)GN_FX.play(q.k==="spark"||q.k==="cat"?"pop":"zap");send(true);
  }
  let sentAt=0;function send(now){const w=performance.now();if(!now&&w-sentAt<250)return;sentAt=w;const recent={};for(const id in hits){const q=ride.foes[id];if(q&&T-q.t1<4)recent[id]=hits[id]}o.onHits(recent,moves)}
  let T=0;
  function guide(t,L){
    /* the nearest thing about to reach the couch that isn't on the screen */
    let best=null,b=9;for(const q of ride.foes){if(!RD.alive(q,t)||dead[q.id]!=null||ghost[q.id]!=null||q.k==="spark"||q.k==="cat")continue;const p=RD.where(q,t,view.room()),s=view.project(p);if(s.in)continue;const left=q.t1-t;if(left<b){b=left;best={q,p}}}
    arrow.classList.toggle("on",!!best);if(!best)return;const m=Math.hypot(...best.p),d=best.p.map(v=>v/m),u=turn([-S.q[0],-S.q[1],-S.q[2],S.q[3]],d),a=Math.atan2(u[0],u[1]);arrow.style.setProperty("--a",a+"rad");arrow.classList.toggle("soon",b<2.5);arrow.lastChild.textContent=best.q.k==="node"?"Hit the light!":{F:"TV wall",L:"Left wall",R:"Right wall",C:"Ceiling",D:"Floor"}[best.q.s];
  }
  function lean4(t,L,dt){
    const m=ride.moves.find(q=>t>=q.t0&&t<q.t1);if(!m){mv.hidden=true;lean.hidden=true;mvN=-1;return}
    if(mvN!==m.i){mvN=m.i;mvAt=0;mv.hidden=false;mv.classList.remove("ok");mvT.textContent=m.say;mv.dataset.k=m.k;if(window.GN_FX)GN_FX.vibrate([40,30,40])}lean.hidden=S.sensor||!/left|right/.test(m.k);
    if(moves>>m.i&1){mvB.firstChild.style.width="100%";return}const on=m.k==="left"?L.roll>.24:m.k==="right"?L.roll<-.24:m.k==="up"?L.pitch>.6:L.pitch<-.5;mvAt=Math.max(0,mvAt+(on?dt:-dt*.6));mvB.firstChild.style.width=clamp(mvAt/.55,0,1)*100+"%";
    if(mvAt>.55){moves|=1<<m.i;mv.classList.add("ok");mvT.textContent="Nice! +10";if(window.GN_FX){GN_FX.play("accept");GN_FX.vibrate(40)}send(true)}
  }
  /* what a kit from gear.js trades: [time between zaps, how much wider the circle catches] */
  const KIT={boost:[215,-1.4],handling:[330,2]};let kit=[260,0];
  return {say,el:hud,kit(k){kit=KIT[k]||[260,0];cross.dataset.kit=k||""},
    set(r,keep){ride=r;hits={};moves=0;dead={};ghost={};lineI=0;mvN=-1;lastPts=0;pts.textContent="0";line.textContent="";line.classList.remove("in");if(keep){hits=Object.assign({},keep.hits);moves=keep.moves||0;lineI=ride.lines.filter(l=>l[0]<keep.t).length}},
    /* what the TV says: who got what, the shield, the hearts */
    news(s,me,names){
      s.d.forEach(([id,who])=>{if(dead[id]!=null)return;dead[id]=who;const q=ride.foes[id];if(!q)return;if(ghost[id]==null&&RD.alive(q,T)){const p=RD.where(q,T,view.room());view.burst(p,COL,12,2);pop(p,names&&names[who]?names[who]:"Got it","#fff")}});
      for(const id in ghost)if(dead[id]==null&&T-ghost[id]>1.8&&RD.alive(ride.foes[id],T))delete ghost[id];
      const mine=s.p[me]||0;if(mine!==lastPts){lastPts=mine;pts.textContent=mine;pts.classList.remove("up");void pts.offsetWidth;pts.classList.add("up")}
      if(this.h!=null&&(s.h<this.h||s.l<this.l)&&s.t>1){hurtT=1;if(window.GN_FX){GN_FX.vibrate([70,40,70]);GN_FX.play("ouch")}if(s.l<this.l)say(s.l?s.l+(s.l===1?" chance left!":" chances left"):"We're going down!",1500)}
      this.h=s.h;this.l=s.l;fill.style.width=s.h+"%";this.top=Math.max(this.top||RD.HEARTS,s.l);const ht="♥".repeat(Math.max(0,s.l))+"♡".repeat(Math.max(0,this.top-s.l));if(hearts.textContent!==ht){hearts.textContent=ht;hearts.setAttribute("aria-label",s.l+" of "+this.top+" chances left")}
      if(s.b&&this.b!==s.b){this.b=s.b;say(s.b===1?"It's gone!":"It got away!",1800)}if(!s.b)this.b=0;this.state=s.b;
    },
    frame(t,dt,paused){
      if(!ride)return;T=t;const q=update(dt),L=look(q);view.cam.quaternion.set(...q);const broke=view.draw(t,{dt,quat:view.cam.quaternion.clone(),fov:fov(box.clientWidth,box.clientHeight),dead:Object.assign({},ghost,dead),calm,live:true,boss:this.state||0});
      if(broke>2&&window.GN_FX&&!paused){GN_FX.vibrate(30)}
      if(!paused){if((quick||fire&&!S.dragged)&&performance.now()-fireAt>kit[0]){quick=false;fireAt=performance.now();shoot(t,L)}lean4(t,L,dt);send(false)}
      const over=RD.aim(ride,t,L.dir,view.room(),Object.assign({},dead,ghost),6.5+kit[1]);cross.classList.toggle("hot",!!over);guide(t,L);
      if(o.lines&&lineI<ride.lines.length&&t>=ride.lines[lineI][0]){line.textContent=ride.lines[lineI++][1];line.classList.add("in");clearTimeout(this.lt);this.lt=setTimeout(()=>line.classList.remove("in"),4200)}
      hurtT=Math.max(0,hurtT-dt*1.8);red.style.opacity=hurtT*.55;
    },
    get hits(){return hits},get moves(){return moves},keep:()=>({hits,moves,t:T}),calm:()=>calm};
}
return {open,close,center,look:()=>look(S.q),update,mapRoom,measure,rider,fov,grab,live,get video(){return S.video},get why(){return S.why},get sensor(){return S.sensor},get q(){return S.q},room:()=>get("room"),_:{S,fromSensor,look,turn,mul}};
})();
