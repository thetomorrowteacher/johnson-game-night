/* Buckets (id "buckets"): basketball on four worlds, shot with the phone in your hand.
   Hold the ball on the phone with a thumb and flick the phone like a jump shot (or swipe, on a phone or laptop without motion).
   The phone sends how hard and how straight; the TV works out the flight with that world's real gravity.
   Modes: "three" (racks of eight, up to five shooters side by side), "horse" (match the shot or take a letter),
   "race" (two teams, two hoops, and gravity switches halfway). */
(function(){
"use strict";
const ID="buckets";
let K=null;
const X=()=>K.H&&K.H.ext;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the worlds: gravity in metres per second squared ---------- */
const PLANETS={
  earth:{name:"Neo Memphis",at:"Earth, 2147",g:9.81,feel:"Your normal shot",say:"Home gravity. Shoot it like you always do.",floor:["#3a1f6b","#160a33"],line:"#ff4fa3",rim:"#ff8a2b"},
  moon:{name:"The Moon",at:"Tranquility Court",g:1.62,feel:"Soft touch",say:"Six times lighter than Earth. Barely flick it.",floor:["#8a8fa8","#33374c"],line:"#7ad7ff",rim:"#ffd23a"},
  mars:{name:"Mars",at:"Red Clay Colony",g:3.71,feel:"Easy does it",say:"A bit over a third of Earth's pull. Take some off your shot.",floor:["#a5472a","#3c130c"],line:"#ffd07a",rim:"#5df0ff"},
  jupiter:{name:"Jupiter",at:"High above the storm",g:24.79,feel:"Muscle it",say:"Two and a half times Earth. Put your back into it.",floor:["#5a3d2a","#1b0f0a"],line:"#ffb14a",rim:"#ff4f6d"},
  venus:{name:"Venus",at:"The Floating City",g:8.87,feel:"Close to home",say:"Almost Earth. Almost. The air does the rest.",floor:["#b9813a","#40220c"],line:"#fff0b0",rim:"#ff5c3a",place:"cloud"},
  titan:{name:"Titan",at:"Saturn's biggest moon",g:1.35,feel:"Feather it",say:"Lighter than the Moon. Breathe on it.",floor:["#8a6a2a","#2c1e08"],line:"#ffe08a",rim:"#5df0ff",place:"yard"},
  europa:{name:"Europa",at:"Under Jupiter's ice",g:1.31,feel:"Barely there",say:"Ice above, ocean below. Whisper it in.",floor:["#5a8fb8","#122c48"],line:"#d8f6ff",rim:"#ff8ac0",place:"europa"},
  neptune:{name:"Neptune",at:"Above the blue storm",g:11.15,feel:"A little extra",say:"A bit heavier than home. Follow through.",floor:["#274a9c","#0a1436"],line:"#7ad7ff",rim:"#ffd23a",place:"storm"},
  pluto:{name:"Pluto",at:"The Kuiper Courts",g:.62,feel:"Just think about it",say:"The ball forgets to come down. So will you.",floor:["#8d7f86","#2b2430"],line:"#ffd6e8",rim:"#9affc8",place:"crystal"},
  saturn:{name:"Saturn",at:"Ringside seats",g:10.44,feel:"Nearly normal",say:"Close to Earth, with a much better view.",floor:["#a88a52","#33260f"],line:"#fff2c8",rim:"#c98bff",place:"dome"},
  sun:{name:"Solar Deck",at:"Way too close to the Sun",g:40,feel:"Everything you've got",say:"Four times Earth. Shoot it like it owes you money.",floor:["#a3370c","#3a0d02"],line:"#ffe45a",rim:"#ffffff",place:"volcano"},
  reef:{name:"The Blue Hole",at:"Andros, a hundred feet down",g:2.4,feel:"Slow and easy",say:"Underwater. Everything takes its time.",floor:["#0f6f86","#04263a"],line:"#8affea",rim:"#ffd23a",place:"reef"}
};
/* planets that borrow a painted world (places.js) for their background */
window.GN_PLANET_PLACES=Object.assign(window.GN_PLANET_PLACES||{},Object.fromEntries(Object.entries(PLANETS).filter(p=>p[1].place).map(p=>[p[0],p[1].place])));
/* the worlds of this level, or the usual four */
const TOURS=()=>{const l=K.H.level;return l&&l.tour?l.tour.filter(p=>PLANETS[p]):[]};
const SPOTS={free:{name:"Free throw",D:4.6},three:{name:"Three",D:6.75},deep:{name:"Way downtown",D:9.2}};
const DARES=[["","Straight up"],["Off hand","Off hand"],["Eyes closed","Eyes closed"],["On one leg","On one leg"]];
const TEAMS=[{name:"Team Comet",c:"#ff8a2b"},{name:"Team Nova",c:"#43d9ff"}];
const HELP={easy:.23,normal:.18,pro:.1};

/* ---------- the flight ---------- */
const RIM=3.05,RR=.34,BR=.19,BZ=-.5,BW=1.1,BY=[2.95,4.25],HAND=2.1,ANG=55*Math.PI/180;
/* launch speed that drops the ball on a spot `dist` away at rim height */
const speed=(g,dist)=>Math.sqrt(g*dist*dist/(2*Math.cos(ANG)**2*(dist*Math.tan(ANG)-(RIM-HAND))));
/* How hard the flick has to be, where 1 is this player's own normal shot (a three on Earth). The curve keeps Jupiter playable. */
const ideal=(g,D)=>Math.pow(speed(g,D)/speed(9.81,6.75),1/1.35);
/* The whole flight, worked out before the ball leaves: frames of [x, y, z] 60 times a second. x across, y up, z from the hoop to the shooter. */
function fly(o){
  const want=ideal(o.g,o.D),e=o.r/want-1,a=o.a,sg=e<0?-1:1,ax=Math.max(-1,Math.min(1,o.ax||0)),sx=ax<0?-1:1;
  const off=Math.abs(e)<=a?e/a*.1:sg*Math.min(e<0?o.D*.75:3,.24+(Math.abs(e)-a)*o.D*.8);
  const side=Math.abs(ax)<.35?ax*.2:sx*(.24+(Math.abs(ax)-.35)*1.7);
  const p=[o.x||0,HAND,o.D],dx=side-p[0],dz=-off-p[2],dist=Math.hypot(dx,dz),v0=speed(o.g,dist);
  const v=[v0*Math.cos(ANG)*dx/dist,v0*Math.sin(ANG),v0*Math.cos(ANG)*dz/dist];
  const f=[],hits=[],dt=1/240;let made=0,floor=0,last=-1,lastB=-1,end=0,done=0;
  for(let i=0;i<240*14;i++){
    const t=i*dt,py=p[1];
    v[1]-=o.g*dt;for(let k=0;k<3;k++)p[k]+=v[k]*dt;
    if(!made){
      /* the glass */
      if(v[2]<0&&p[2]<BZ+BR&&p[2]>BZ-.3&&Math.abs(p[0])<BW+.05&&p[1]>BY[0]-.05&&p[1]<BY[1]+.05){p[2]=BZ+BR;v[2]*=-.62;v[0]*=.9;if(t-lastB>.1)hits.push([t,"board"]);lastB=t}
      /* the ring */
      const h=Math.hypot(p[0],p[2])||1e-6,cx=p[0]/h*RR,cz=p[2]/h*RR,n=[p[0]-cx,p[1]-RIM,p[2]-cz],q=Math.hypot(...n);
      if(q<BR*.8&&q>0){for(let k=0;k<3;k++)n[k]/=q;const s=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];if(s<0){for(let k=0;k<3;k++)v[k]-=1.55*s*n[k];p[0]=cx+n[0]*BR*.8;p[1]=RIM+n[1]*BR*.8;p[2]=cz+n[2]*BR*.8;if(t-last>.08)hits.push([t,"rim"]);last=t}}
      if(py>=RIM&&p[1]<RIM&&v[1]<0&&h<RR){made=t;v[0]*=.2;v[2]*=.2;v[1]*=.62}
    }
    if(p[1]<BR&&v[1]<0){p[1]=BR;v[1]*=-.62;v[0]*=.8;v[2]*=.8;if(!floor){floor=t;hits.push([t,"floor"])}}
    if(!done&&(made||floor))done=t;
    if(i%4===0)f.push([+p[0].toFixed(3),+p[1].toFixed(3),+p[2].toFixed(3)]);
    if(done&&t>done+(made?1.1:.8)){end=t;break}
  }
  const clean=!hits.some(h=>(h[1]==="rim"||h[1]==="board")&&h[0]<=(made||1e9));
  const word=made?(clean?"swish":hits.some(h=>h[1]==="board"&&h[0]<made)?"bank":"in"):Math.abs(ax)>.5&&Math.abs(e)<=a?"wide":Math.abs(e)<=a?"rim":e<0?"soft":"hard";
  return {f,hits,made,done:done||end,end,word};
}
const SAY={swish:"Swish!",bank:"Off the glass!",in:"It's good!",wide:"Off to the side",rim:"In and out",soft:"Too soft",hard:"Too hard"};

/* ---------- the court on the TV: a painted 3D view, so it runs on any TV browser ---------- */
const Court=(function(){
  let box=null,cv,g,tags,floats,w=0,h=0,raf=0,S=null,cam={x:0,y:2.5,z:12,p:.1,f:900},balls=[],bits=[],shake=0,img=null,cat={h:0,t:0},last=0,nets=[],flash=[],still=null,fresh=true,glowing=false;
  function make(){
    box=K.el("div",{class:"bk-court"});cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");tags=K.el("div",{class:"rpg-labels"});floats=K.el("div",{class:"rpg-labels"});box.append(cv,tags,floats);g=cv.getContext("2d");
    img=new Image();img.src="avatars/sahab.webp";requestAnimationFrame(loop);
  }
  /* world -> screen: [x, y, scale] */
  function P(x,y,z){const dx=x-cam.x,dy=y-cam.y,dz=cam.z-z,c=Math.cos(cam.p),s=Math.sin(cam.p),d=Math.max(.2,dz*c+dy*s),u=dy*c-dz*s;return [w/2+dx/d*cam.f,h*.56-u/d*cam.f,cam.f/d]}
  function set(s){
    if(!box)make();S=s;balls=[];bits=[];nets=s.hoops.map(()=>0);flash=s.hoops.map(()=>0);cat.h=Math.min(cat.h,s.hoops.length-1);
    tags.textContent="";s.men.forEach(m=>{m.el=K.el("div",{class:"bk-man"+(s.men.length>10?" sm":"")},K.pic(m.pid,"idle","bk-av full"),K.el("b",{text:K.nameOf(m.pid)}),m.info||null);if(m.c)m.el.style.setProperty("--t",m.c);tags.append(m.el)});
    w=0;fresh=true;
  }
  function frame(){
    const a=box.clientWidth,b=box.clientHeight;if(!a||!b||!S)return false;
    if(a!==w||b!==h){w=a;h=b;const d=Math.min(1.5,window.devicePixelRatio||1);cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);fresh=true}
    const back=S.back||4.4,half=S.half;cam.z=S.D+back;cam.y=2.7;cam.p=-.13;cam.f=Math.min(h*1.28,w/2*back/half);
    if(cam.f<h*.9){cam.f=h*.9;cam.z=S.D+Math.max(back,half*cam.f/(w/2))}
    if(fresh)paintStill();
    return true;
  }
  /* The floor and the neon glow never change during a set, and blurred glows are slow, so they are drawn once and kept. */
  function paintStill(){
    fresh=false;still=document.createElement("canvas");still.width=cv.width;still.height=cv.height;const live=g;g=still.getContext("2d");g.setTransform(live.getTransform());
    floor();glowing=true;S.hoops.forEach((k,i)=>{hoopBack(k,i);hoopFront(k,i)});glowing=false;g=live;
  }
  const poly=(pts,fill,stroke,lw)=>{g.beginPath();pts.forEach((p,i)=>{const q=P(...p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}};
  const loopPts=(r,y,x0,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [x0+Math.cos(a)*r,y,Math.sin(a)*r]});
  function floor(){
    const L=PLANETS[S.planet],e=S.half+1.4,z0=-2.4,z1=S.D+2.2,a=P(0,0,z0)[1],b=P(0,0,z1)[1];
    const q=g.createLinearGradient(0,a,0,Math.min(h,b));q.addColorStop(0,L.floor[1]);q.addColorStop(1,L.floor[0]);
    poly([[-e,-.5,z1],[e,-.5,z1],[e,0,z1],[-e,0,z1]],"#07040f");
    poly([[-e,0,z0],[e,0,z0],[e,0,z1],[-e,0,z1]],q,null);
    g.save();g.globalAlpha=.2;for(let z=Math.ceil(z0);z<z1;z++)poly([[-e,0,z],[e,0,z]],null,L.line,1.5);for(let x=-Math.floor(e);x<=e;x++)poly([[x,0,z0],[x,0,z1]],null,L.line,1);g.restore();
    g.save();g.shadowColor=L.line;g.shadowBlur=14;poly([[-e,0,z0],[e,0,z0],[e,0,z1],[-e,0,z1],[-e,0,z0]],null,L.line,4);poly([[-e,0,S.D-.35],[e,0,S.D-.35]],null,"#fff",4);
    S.hoops.forEach(k=>{poly(loopPts(1.5,0,k.x,0,Math.PI*2,30),null,L.line,3);poly([[k.x-.9,0,z0],[k.x-.9,0,2.8],[k.x+.9,0,2.8],[k.x+.9,0,z0]],null,L.line,3)});g.restore();
  }
  function hoopBack(k,i){
    const c=k.c||PLANETS[S.planet].rim,x=k.x;
    poly([[x-.1,0,BZ-.8],[x+.1,0,BZ-.8],[x+.1,3.2,BZ-.8],[x-.1,3.2,BZ-.8]],"#1a1428",c,1.5);poly([[x,3.1,BZ-.8],[x,3.4,BZ-.05]],null,"#1a1428",7);
    if(i===cat.h&&!glowing)sahab(k);
    g.save();if(glowing||flash[i]>.05){g.shadowColor=c;g.shadowBlur=16+flash[i]*40}
    if(!glowing)poly([[x-BW,BY[0],BZ],[x+BW,BY[0],BZ],[x+BW,BY[1],BZ],[x-BW,BY[1],BZ]],"rgba(200,240,255,"+(.16+flash[i]*.4)+")");
    poly([[x-BW,BY[0],BZ],[x+BW,BY[0],BZ],[x+BW,BY[1],BZ],[x-BW,BY[1],BZ],[x-BW,BY[0],BZ]],null,"#f4fbff",4);
    poly([[x-.42,RIM+.12,BZ],[x+.42,RIM+.12,BZ],[x+.42,RIM+.82,BZ],[x-.42,RIM+.82,BZ],[x-.42,RIM+.12,BZ]],null,c,4);
    poly(loopPts(RR,RIM,x,Math.PI,Math.PI*2,14),null,c,6);g.restore();
  }
  function hoopFront(k,i){
    const c=k.c||PLANETS[S.planet].rim,x=k.x,n=nets[i],sw=Math.sin(n*16)*n*.16,len=.52+n*.16;
    if(!glowing){g.save();g.strokeStyle="rgba(255,255,255,.82)";g.lineWidth=2;g.beginPath();
    const at=(a,k2)=>{const r=RR*(1-.42*k2)+(k2>.2?n*.05:0),q=P(x+Math.cos(a)*r+sw*k2,RIM-len*k2,Math.sin(a)*r);return q};
    for(let j=0;j<12;j++)[1,-1].forEach(s=>{for(let m=0;m<=4;m++){const q=at((j+s*m*.5)/12*Math.PI*2,m/4);m?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}});
    g.stroke();g.restore()}
    g.save();if(glowing||flash[i]>.05){g.shadowColor=c;g.shadowBlur=12+flash[i]*40}poly(loopPts(RR,RIM,x,0,Math.PI,14),null,c,7);g.restore();
  }
  function sahab(k){
    if(!img.complete||!img.naturalWidth)return;const up=Math.sin(Math.min(1,cat.t)*Math.PI)*.5,q=P(k.x+BW*.45,BY[1]+up,BZ),s=q[2]*1.15;
    g.drawImage(img,q[0]-s/2,q[1]-s*img.naturalHeight/img.naturalWidth*.94,s,s*img.naturalHeight/img.naturalWidth);
  }
  function ball(b,p){
    const q=P(b.hx+p[0],p[1],p[2]),r=BR*q[2],sh=P(b.hx+p[0],0,p[2]);
    if(p[2]>-2.3){g.fillStyle="rgba(0,0,0,"+Math.max(.08,.4-p[1]*.06)+")";g.beginPath();g.ellipse(sh[0],sh[1],BR*sh[2]*(1+p[1]*.06),BR*sh[2]*.3,0,0,7);g.fill()}
    if(!reduce&&b.i>1){g.save();g.globalCompositeOperation="lighter";for(let j=1;j<(b.hot?13:7);j++){const o=b.o.f[Math.max(0,b.i-j*2)],t=P(b.hx+o[0],o[1],o[2]);g.globalAlpha=(b.hot?.42:.2)*(1-j/13);g.fillStyle=b.hot?(j<5?"#ffd23a":"#ff4a1c"):b.gold?"#ffd23a":b.c;g.beginPath();g.arc(t[0],t[1],r*(1-j*.06),0,7);g.fill()}g.restore()}
    const m=b.gold?["#fff3b0","#ffc62e","#a86a00"]:["#ffbe7a","#e9701c","#7a2c06"],gr=g.createRadialGradient(q[0]-r*.35,q[1]-r*.4,r*.1,q[0],q[1],r);gr.addColorStop(0,m[0]);gr.addColorStop(.5,m[1]);gr.addColorStop(1,m[2]);
    g.save();g.translate(q[0],q[1]);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=gr;g.fill();g.clip();g.rotate(-b.i*.09);g.strokeStyle="#1b0d08";g.lineWidth=Math.max(1.2,r*.09);
    g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.moveTo(-r*.72,-r);g.quadraticCurveTo(-r*.1,0,-r*.72,r);g.moveTo(r*.72,-r);g.quadraticCurveTo(r*.1,0,r*.72,r);g.stroke();g.restore();
    g.strokeStyle="#1b0d08";g.lineWidth=Math.max(1.5,r*.08);g.beginPath();g.arc(q[0],q[1],r,0,7);g.stroke();
  }
  function spark(x,y,z,cols,n){if(reduce)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,s=1+Math.random()*2.6;bits.push({p:[x,y,z],v:[Math.cos(a)*s,Math.random()*2.4,Math.sin(a)*s*.5],t:0,c:cols[i%cols.length]})}}
  function draw(dt){
    if(!frame())return;const d=dt/1000;
    g.clearRect(0,0,w,h);g.save();if(shake>.01&&!reduce)g.translate((Math.random()-.5)*shake*26,(Math.random()-.5)*shake*26);shake*=Math.pow(.01,d);
    cat.t=cat.t>1?0:cat.t?cat.t+d*1.6:0;nets.forEach((n,i)=>{nets[i]=Math.max(0,n-d*1.1);flash[i]=Math.max(0,flash[i]-d*1.8)});
    g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(still,0,0);g.restore();
    balls.forEach(b=>{
      b.t+=d;b.i=Math.min(b.o.f.length-1,Math.floor(b.t*60));
      while(b.k<b.o.hits.length&&b.o.hits[b.k][0]<=b.t){const k=b.o.hits[b.k++][1];K.FX.play(k==="floor"?"dribble":k);if(k==="board"&&b.h===cat.h&&!cat.t){cat.t=.01}if(k!=="floor")flash[b.h]=Math.max(flash[b.h],.3)}
      if(b.o.made&&!b.in&&b.t>=b.o.made){b.in=1;nets[b.h]=1;flash[b.h]=1;K.FX.play("swish");spark(b.hx,RIM,0,b.gold?["#ffd23a","#fff"]:[b.c,"#fff","#ff8a2b"],b.gold?34:18);if(S.planet==="jupiter")shake=.5}
      if(!b.told&&b.t>=b.o.done){b.told=1;b.end(b)}
    });
    balls=balls.filter(b=>b.t<b.o.end);
    const pos=b=>b.o.f[b.i];
    balls.filter(b=>pos(b)[2]<BZ).forEach(b=>ball(b,pos(b)));
    S.hoops.forEach(hoopBack);
    const inside=b=>{const p=pos(b);return p[2]>=BZ&&(b.in&&p[1]<RIM||p[2]<0)};
    balls.filter(inside).forEach(b=>ball(b,pos(b)));
    S.hoops.forEach(hoopFront);
    balls.filter(b=>pos(b)[2]>=BZ&&!inside(b)).sort((a,b)=>pos(a)[2]-pos(b)[2]).forEach(b=>ball(b,pos(b)));
    for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=d;b.v[1]-=PLANETS[S.planet].g*.6*d;for(let k=0;k<3;k++)b.p[k]+=b.v[k]*d;const q=P(...b.p);g.globalAlpha=Math.max(0,1-b.t/1.1);g.fillStyle=b.c;g.fillRect(q[0]-3,q[1]-3,6,6);if(b.t>1.1)bits.splice(i,1)}
    g.globalAlpha=1;g.restore();
    const tall=P(0,0,S.D)[2]*(S.tall||1.75);
    S.men.forEach(m=>{const q=P(m.x,0,m.z);m.el.style.transform=`translate(${q[0].toFixed(1)}px,${Math.min(h-4,q[1]).toFixed(1)}px) translate(-50%,-100%)`;m.el.style.setProperty("--h",Math.min(h*.3,tall*q[2]/P(0,0,S.D)[2]).toFixed(0)+"px")});
  }
  let hold=false;
  function loop(now){requestAnimationFrame(loop);const dt=Math.min(100,now-last);last=now;if(!hold&&box.isConnected&&!document.hidden)draw(dt)}
  function shoot(pid,o,end,gold,hot){
    const m=S.men.find(q=>q.pid===pid);if(!m)return;
    balls.push({pid,o,t:0,i:0,k:0,h:m.h,hx:S.hoops[m.h].x,c:S.hoops[m.h].c||PLANETS[S.planet].line,gold,hot,end});
    if(!reduce){m.el.classList.remove("jump");void m.el.offsetWidth;m.el.classList.add("jump")}
    const av=m.el.querySelector(".av");if(window.GN_AV){GN_AV.pose(av,"shot");clearTimeout(m.pt);m.pt=setTimeout(()=>GN_AV.pose(av,"idle"),900)}
  }
  function say(pid,text,cls){
    const m=S&&S.men.find(q=>q.pid===pid);if(!m)return;const q=P(S.hoops[m.h].x,RIM+1.55,0);
    const d=K.el("b",{class:"bk-say "+(cls||""),text});d.style.left=q[0]+"px";d.style.top=Math.max(40,q[1])+"px";floats.append(d);setTimeout(()=>d.remove(),1300);
  }
  return {get el(){return box},set,shoot,say,busy:()=>balls.some(b=>!b.told),man:pid=>S&&(S.men.find(q=>q.pid===pid)||{}).el,hop(){const n=S.hoops.length;if(n>1)cat.h=(cat.h+1+K.rnd(n-1))%n},test:{hold(v){hold=v},draw}};
})();

/* ---------- running the game on the TV ---------- */
const SHOTS=8,isGold=n=>n===3||n===7,cap=5;
function cfgRows(box,c,set,segRow){
  box.append(segRow("How to play",[["three","3-point contest"],["horse","H-O-R-S-E"],["race","Team race"]],c.play,set("play"),{three:"Eight balls each, side by side. Gold balls count double.",horse:"One player calls a shot. Make it, or take a letter.",race:"Two teams, two hoops, everybody shooting at once. Gravity switches halfway."}[c.play]));
  if(c.play!=="horse")GN_LIVES.row(box,c,set,segRow,c.play==="race"?"Three for each team. Lose a race and it costs one, then it's on to the next world.":"Three each. Shoot in the better half on a world and you keep yours. Everybody else loses one.");
  if(c.play==="three"&&c.chances==="off")box.append(segRow("Worlds",[[2,"2"],[3,"3"],[4,"All 4"]],c.worlds,set("worlds"),"Every world has its own gravity."));
  if(c.play==="horse")box.append(segRow("Letters",[["CAT","C-A-T, quick"],["HORSE","H-O-R-S-E"]],c.word,set("word")));
  box.append(segRow("The rims",[["easy","Friendly"],["normal","Regular"],["pro","Pro"]],c.help,set("help"),"Friendly rims forgive a flick that's a little off."));
}
async function deal(ids){
  const c=K.cfg(ID),order=K.shuffle(ids),play=ids.length<2&&c.play!=="three"?"three":c.play;
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  K.H.round=r.round;
  const x=K.H.ext={play,word:c.word,a:HELP[c.help]||HELP.easy,order,worlds:TOURS().length?TOURS():["earth","moon","jupiter","mars"].slice(0,play==="three"?c.worlds:4),far:SPOTS[c.spot]?c.spot:"three",wi:0,story:play!=="horse"&&TOURS()[0]||"earth",warm:{},set:null,setNo:0,
    pts:{},made:{},shots:{},run:{},best:{},letters:{},last:{},teams:null,call:null,queue:[]};
  order.forEach(p=>{x.pts[p]=x.made[p]=x.shots[p]=x.run[p]=x.best[p]=x.letters[p]=0});
  if(play==="race")x.teams=[order.filter((_,i)=>i%2===0),order.filter((_,i)=>i%2)];
  /* C-A-T already works this way: every letter is a chance */
  if(play!=="horse"&&GN_LIVES.on(c))x.ch=GN_LIVES.make(play==="race"?[0,1].map(t=>({id:String(t),name:TEAMS[t].name,pids:x.teams[t]})):order.map(p=>({id:p,name:K.nameOf(p)})),GN_TOUR.full());
}
/* phones hear about a burst of shots together: Supabase allows about ten messages a second */
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},280)}
const here=p=>K.phones().some(q=>q.pid===p);
const alive=x=>x.order.filter(p=>x.letters[p]<x.word.length);

function begin(){const x=X();if(!x||K.H.phase!=="warm")return;if(x.play==="horse"){x.ci=-1;return nextCall()}if(x.play==="race")return openSet({kind:"race",lanes:x.order,D:SPOTS[x.far].D,balls:0});queueWorld()}
function queueWorld(){const x=X(),q=x.order.slice();x.queue=[];const heats=Math.ceil(q.length/cap);for(let i=0;i<heats;i++)x.queue.push(q.splice(0,Math.ceil(q.length/(heats-i))));x.story=x.worlds[x.wi];x.fresh=1;x.heats=heats;nextHeat()}
function nextHeat(){const x=X();openSet({kind:"heat",lanes:x.queue.shift(),D:SPOTS[x.far].D,balls:SHOTS})}
/* Ready a set of shooters. The ball is live once the cut scene has passed. */
function openSet(s){
  const x=X();x.set=Object.assign({id:++x.setNo,thrown:{},got:{},open:false,at:Date.now()},s);s.lanes.forEach(p=>{x.set.thrown[p]=0;x.set.got[p]=[]});x.last={};
  K.setPhase("shoot");const id=x.setNo;
  setTimeout(()=>{const y=X();if(y&&y.set&&y.set.id===id&&!y.set.open){y.set.open=true;y.set.at=Date.now();K.FX.play("whistle");K.broadcast();hud()}},x.fresh?3300:1500);
  x.fresh=0;
}
function onAct(p){
  const x=X();if(!x||p.type!=="shot")return;const r=Math.max(.05,Math.min(4,Number(p.r)||0)),ax=Math.max(-1,Math.min(1,Number(p.ax)||0)),ph=K.H.phase;
  if(ph==="warm"){
    x.warm[p.pid]=Math.min(9,(x.warm[p.pid]||0)+1);if(p.ready)x.warm[p.pid]=Math.max(3,x.warm[p.pid]);
    Court.shoot(p.pid,fly({g:PLANETS.earth.g,D:SPOTS.three.D,r,ax,a:HELP.easy,x:from(p.pid)}),b=>{x.last[p.pid]={w:b.o.word,n:x.warm[p.pid]};if(b.o.made)Court.say(p.pid,SAY[b.o.word],"ok");tell();hud()});K.FX.play("shoot");tell();return;
  }
  const s=x.set;if(ph!=="shoot"||!s||!s.open||s.over||!s.lanes.includes(p.pid))return;
  if(s.balls&&s.thrown[p.pid]>=s.balls)return;
  const n=s.thrown[p.pid]++,gold=s.kind==="heat"&&isGold(n),sid=s.id;s.at=Date.now();
  if(s.kind==="race"&&s.stop>Date.now()){s.thrown[p.pid]--;return}
  const o=fly({g:PLANETS[x.story].g,D:s.D,r,ax,a:x.a,x:from(p.pid)});K.FX.play("shoot");
  Court.shoot(p.pid,o,b=>land(sid,p.pid,n,b.o,gold),gold,x.run[p.pid]>=3);
  /* a hidden tab draws nothing, so the flight also ends by the clock */
  setTimeout(()=>land(sid,p.pid,n,o,gold),o.done*1000+900);
  tell();hud();
}
const from=pid=>{const x=X(),m=men(x).find(q=>q.pid===pid);return m?m.x-hoops(x)[m.h].x:0};
function land(sid,pid,n,o,gold){
  const x=X(),s=x&&x.set;if(!s||s.id!==sid||s.got[pid][n]!=null||s.over)return;
  const v=o.made?(gold?2:1):0;s.got[pid][n]=v;x.shots[pid]++;if(v){x.made[pid]++;x.run[pid]++;x.best[pid]=Math.max(x.best[pid],x.run[pid])}else x.run[pid]=0;
  if(s.kind!=="call"&&s.kind!=="match")x.pts[pid]+=v;
  x.last[pid]={w:o.word,n:n+1,v};
  const hot=x.run[pid]===3;Court.say(pid,hot?"On fire!":v===2?"Gold! +2":SAY[o.word],v?(hot?"hot":"ok"):"");if(hot)K.cue("power","solve");else if(v===2)K.cue("reward","accept");
  if(s.kind==="race")race(x,s);
  tell();hud();check();
}
const teamOf=(x,p)=>x.teams[0].includes(p)?0:1,goal=(x,t)=>x.teams[t].length*6,sum=(x,t)=>x.teams[t].reduce((a,p)=>a+x.pts[p],0),part=(x,t)=>Math.min(1,sum(x,t)/goal(x,t));
function race(x,s){
  const a=part(x,0),b=part(x,1);
  if(a>=1||b>=1){s.over=1;x.winT=a>=1?0:1;setTimeout(()=>{if(X()===x)raceOver()},1700);return}
  if(!s.half&&Math.max(a,b)>=.5){s.half=1;s.stop=Date.now()+3400;x.story=x.pair?x.pair[1]:TOURS()[1]||"moon";setTimeout(()=>{if(X()!==x)return;Court.el&&setStage();K.renderHost();K.broadcast();K.playCine("act",{eyebrow:"Gravity switch",title:"Welcome to "+PLANETS[x.story].name.replace(/^The /,"the "),sub:x.story==="moon"?"Everything just got six times lighter. Barely flick it.":PLANETS[x.story].say,cue:"danger",ms:2400})},700)}
}
/* A computer player shoots about as well as a cousin who says they used to play. */
function cpu(pid){
  const x=X(),ph=K.H.phase;if(!x)return null;const want=(g,D)=>{const w=ideal(g,D),e=(Math.random()+Math.random()-1)*(x.a*2.1);return {type:"shot",r:w*(1+e),ax:(Math.random()+Math.random()-1)*.75}};
  if(ph==="warm")return (x.warm[pid]||0)<3&&K.cpu.soon(pid,"w"+(x.warm[pid]||0),1.5,4)?Object.assign(want(PLANETS.earth.g,SPOTS.three.D),{ready:(x.warm[pid]||0)>1}):null;
  const s=x.set;if(ph!=="shoot"||!s||s.over||!s.lanes.includes(pid))return null;
  if(s.kind==="call"&&!x.call.spot)return K.cpu.soon(pid,"call"+s.id,2.5,5)?{type:"call",spot:["free","three","three","deep"][K.rnd(4)],dare:""}:null;
  if(!s.open||s.stop>Date.now()||s.balls&&s.thrown[pid]>=s.balls)return null;
  return K.cpu.soon(pid,"s"+s.id+"."+s.thrown[pid],s.kind==="race"?1.6:1.9,s.kind==="race"?3.4:4)?want(PLANETS[x.story].g,s.D):null;
}
/* Is this set finished? A shooter who has gone quiet doesn't hold up the rest. */
function check(force){
  const x=X(),s=x&&x.set;if(!s||s.over||K.H.phase!=="shoot"||s.kind==="race")return;
  const left=s.lanes.filter(p=>s.got[p].filter(q=>q!=null).length<s.balls),quiet=Date.now()-s.at,going=left.filter(p=>s.thrown[p]>s.got[p].filter(q=>q!=null).length);
  if(!force&&left.length&&(going.length||left.some(here)&&(quiet<25000||!s.open)))return;
  if(!s.open&&!force)return;
  s.over=1;setTimeout(()=>{if(X()===x&&x.set===s)after(x,s)},force?200:1500);
}
/* A race with chances: the slower team loses one, and the next race starts on another world. */
function raceOver(){
  const x=X();if(!x.ch)return finish();GN_LIVES.lose(x.ch,[String(1-x.winT)]);if(GN_LIVES.out(x.ch).length)return finish();
  /* the next race starts on one new world and ends on another */
  nextWorld(x);nextWorld(x);x.wi=x.worlds.length-3;K.setPhase("board");
}
const nextWorld=x=>{const all=Object.keys(PLANETS).filter(p=>!x.worlds.includes(p));x.worlds.push(all.length?all[K.rnd(all.length)]:x.worlds[0])};
/* somebody shooting alone has a score to reach, and it goes up on every world */
const aim=x=>4+x.wi;
const over=x=>x.ch?GN_LIVES.out(x.ch).length>0||x.wi>=6:x.wi>=x.worlds.length;
function after(x,s){
  if(s.kind==="heat"){if(x.queue.length)return nextHeat();
    if(x.ch){const was=x.was||{},got={};x.order.forEach(p=>{const v=x.pts[p]-(was[p]||0);got[p]=v>0?v:null;if(x.order.length<2&&v<aim(x))got[p]=null});x.was=Object.assign({},x.pts);GN_LIVES.lose(x.ch,GN_LIVES.half(got));if(!GN_LIVES.out(x.ch).length&&x.wi<6&&x.wi+1>=x.worlds.length)nextWorld(x)}K.setPhase("board");return}
  const hit=p=>s.got[p][0]>0;
  if(s.kind==="call"){
    if(!hit(s.lanes[0])){x.note=K.nameOf(s.lanes[0])+" missed. Next up!";return nextCall()}
    x.queue=[];const q=alive(x).filter(p=>p!==s.lanes[0]);while(q.length)x.queue.push(q.splice(0,cap));x.missed=[];
    return openSet({kind:"match",lanes:x.queue.shift(),D:s.D,balls:1});
  }
  if(s.kind==="match"){
    s.lanes.filter(p=>!hit(p)).forEach(p=>{x.letters[p]++;x.missed.push(p);if(x.letters[p]>=x.word.length)x.out=(x.out||[]).concat(p)});
    if(x.queue.length)return openSet({kind:"match",lanes:x.queue.shift(),D:s.D,balls:1});
    K.setPhase("board");
  }
}
function nextCall(){
  const x=X(),live=alive(x);if(live.length<2)return finish();
  do{x.ci++;if(x.ci>=x.order.length){x.ci=0;x.lap=(x.lap||0)+1}}while(x.letters[x.order[x.ci]]>=x.word.length);
  const T=TOURS().length?TOURS():["earth","moon","mars"],w=T[(x.lap||0)%T.length];x.fresh=w!==x.story?1:0;x.story=w;x.call={who:x.order[x.ci],spot:null,dare:""};x.calls=(x.calls||0)+1;
  openSet({kind:"call",lanes:[x.call.who],D:SPOTS.three.D,balls:1});
}
function next(){
  const x=X();if(!x||K.H.phase!=="board")return;
  if(x.play==="horse")return nextCall();
  if(x.play==="race"){x.legs=(x.legs||0)+1;x.order.forEach(p=>x.pts[p]=0);x.winT=null;x.pair=x.worlds.slice(-2);x.story=x.pair[0];x.fresh=1;return openSet({kind:"race",lanes:x.order,D:SPOTS[x.far].D,balls:0})}
  x.wi++;if(over(x))return finish();if(x.wi>=x.worlds.length)nextWorld(x);queueWorld();
}
function finish(){
  const x=X();if(!x||K.H.phase==="result")return;const rp={};
  if(x.play==="race"){if(x.winT==null)x.winT=part(x,0)===part(x,1)?-1:part(x,0)>part(x,1)?0:1;if(x.winT>=0)x.teams[x.winT].forEach(p=>{rp[p]=3});const top=rank(x)[0];if(top&&x.pts[top]>0)rp[top]=(rp[top]||0)+2;x.win=x.winT>=0?x.teams[x.winT].slice():[]}
  else{
    const list=rank(x),v=p=>x.play==="horse"?[-x.letters[p],(x.out||[]).indexOf(p)]:[x.pts[p],GN_LIVES.left(x.ch,p)],same=(a,b)=>v(a)+""===v(b)+"";let place=0;
    list.forEach((p,i)=>{if(i&&!same(p,list[i-1]))place=i;const won=[5,3,2][place]||1;if(x.play==="horse"||x.pts[p]>0)rp[p]=won});
    x.win=list.filter(p=>same(p,list[0]));
  }
  K.addScores(rp);K.H.reveal={rp};K.setPhase("result");K.FX.confetti(160);
}
function rank(x){
  if(x.play==="horse"){const o=x.out||[];return x.order.slice().sort((a,b)=>x.letters[a]-x.letters[b]||o.indexOf(b)-o.indexOf(a))}
  return x.order.slice().sort((a,b)=>(x.play==="three"?GN_LIVES.left(x.ch,b)-GN_LIVES.left(x.ch,a):0)||x.pts[b]-x.pts[a]||x.made[b]/(x.shots[b]||1)-x.made[a]/(x.shots[a]||1));
}
function pub(){
  const x=X();if(!x)return null;const s=x.set;
  return {play:x.play,word:x.word,story:x.story,a:x.a,warm:x.warm,last:x.last,pts:x.pts,letters:x.play==="horse"?x.letters:null,teams:x.teams,win:x.win||null,order:x.order,
    set:s?{id:s.id,kind:s.kind,lanes:s.lanes,D:s.D,balls:s.balls,thrown:s.thrown,open:s.open&&!(s.kind==="call"&&!x.call.spot),over:!!s.over}:null,call:x.call,next:x.queue.length?x.queue[0]:null,
    part:x.teams?[part(x,0),part(x,1)]:null};
}

/* ---------- the TV ---------- */
const LANE=2.4;
function hoops(x){
  if(K.H.phase==="warm")return [{x:-2.6},{x:2.6}];
  const s=x.set;if(s.kind==="race")return TEAMS.map((t,i)=>({x:i?3.3:-3.3,c:t.c}));
  return s.lanes.map((_,i)=>({x:(i-(s.lanes.length-1)/2)*LANE}));
}
function men(x){
  const pack=(list,cx,h,c)=>{const per=Math.max(1,Math.min(5,Math.ceil(Math.sqrt(list.length*1.6))));return list.map((pid,i)=>{const row=Math.floor(i/per),n=Math.min(per,list.length-row*per),k=i%per;return {pid,h,c,x:cx+(k-(n-1)/2)*Math.min(1.5,5.4/per),z:SPOTS.three.D+row*.75}})};
  if(K.H.phase==="warm"){const l=x.order,m=Math.ceil(l.length/2);return pack(l.slice(0,m),-2.6,0).concat(pack(l.slice(m),2.6,1))}
  const s=x.set;if(s.kind==="race")return x.teams.flatMap((t,i)=>pack(t,i?3.3:-3.3,i,TEAMS[i].c));
  const h=hoops(x);return s.lanes.map((pid,i)=>({pid,h:i,x:h[i].x,z:s.D}));
}
let stageKey="",hudEl=null,footEl=null;
function setStage(){
  const x=X(),h=hoops(x),m=men(x),wide=K.H.phase==="warm"||x.set.kind==="race";
  m.forEach(q=>{q.info=K.el("small")});
  Court.set({planet:x.story,D:wide?SPOTS.three.D:x.set.D,hoops:h,men:m,half:wide?6.4:Math.max(2.6,h.length*LANE/2+.2),back:wide&&m.length>8?5.6:4.4,tall:wide?(m.length>10?1.15:1.6):2.25});Court.hop();
}
const el=(...a)=>K.el(...a);
function pips(got,thrown,balls){return el("span",{class:"bk-pips"},...Array.from({length:balls},(_,i)=>el("i",{class:(got[i]==null?(i<thrown?"air":""):got[i]?"in":"no")+(isGold(i)?" gold":"")})))}
function letters(x,p){return el("span",{class:"bk-word"},...[...x.word].map((c,i)=>el("i",{class:i<x.letters[p]?"on":"",text:c})))}
/* Everything that changes with each shot, without rebuilding the court. */
function hud(){
  const x=X();if(!x||!hudEl||!hudEl.isConnected)return;const ph=K.H.phase,s=x.set,L=PLANETS[x.story],n=K.nameOf;
  hudEl.textContent="";footEl.textContent="";
  const plate=el("div",{class:"bk-plate"},el("small",{text:L.at}),el("b",{text:L.name}),el("span",{text:"Gravity "+L.g.toFixed(1)+" · "+L.feel}));
  const tag=(p,...c)=>{const m=Court.man(p);if(m){const i=m.querySelector("small");i.textContent="";i.append(...c)}};
  if(ph==="warm"){
    const ready=x.order.filter(p=>(x.warm[p]||0)>=3).length;
    hudEl.append(plate,el("div",{class:"bk-title"},el("b",{text:"Warm up"}),el("span",{text:"Hold the ball with your thumb, then flick your phone like a jump shot."})));
    x.order.forEach(p=>tag(p,(x.warm[p]||0)>=3?"Ready ✓":(x.warm[p]||0)+" of 3"));
    footEl.append(el("p",{class:"rpg-cap",text:"Keep a tight grip. "+ready+" of "+x.order.length+" ready."}),el("button",{class:"btn-big",text:"Tip off",onclick:begin}));return;
  }
  if(!s)return;
  if(s.kind==="race"){
    hudEl.append(...[0,1].map(t=>{const d=el("div",{class:"ck-team"},el("b",{text:TEAMS[t].name}),el("i",{class:"ck-bar"},el("u",{style:"width:"+part(x,t)*100+"%"})),el("small",{text:sum(x,t)+" of "+goal(x,t)+" buckets"}));d.style.setProperty("--t",TEAMS[t].c);return d}));hudEl.insertBefore(plate,hudEl.lastChild);
    x.order.forEach(p=>tag(p,String(x.pts[p])));
    footEl.append(el("p",{class:"rpg-cap",text:s.over?"That's the race!":"First team to fill its bar wins. Shoot as fast as you want."}),el("button",{class:"btn-chalk btn-small",text:"End the race",onclick:()=>{s.over=1;finish()}}));return;
  }
  const c=x.call;
  if(s.kind==="heat"){
    hudEl.append(plate,el("div",{class:"bk-title"},el("b",{text:"World "+(x.wi+1)+(x.ch?x.order.length<2?" · Score "+aim(x)+" to keep your chances":"":" of "+x.worlds.length)+(x.heats>1?" · Group "+(x.heats-x.queue.length)+" of "+x.heats:"")}),el("span",{text:s.open?L.say:"Get set…"})));
    s.lanes.forEach(p=>tag(p,pips(s.got[p],s.thrown[p],SHOTS),el("em",{text:String(x.pts[p])})));
    const wait=s.lanes.filter(p=>s.got[p].filter(q=>q!=null).length<SHOTS);
    footEl.append(el("p",{class:"rpg-cap",text:!s.open?"Gold balls count double.":s.over||!wait.length?"That's the rack!":wait.length<=2&&s.lanes.length>2?"Waiting on "+wait.map(n).join(" and "):"Eight balls each. Gold ones count double."}),el("button",{class:"btn-chalk btn-small",text:"Skip ahead",onclick:()=>check(true)}));
  }else{
    const spot=c.spot?SPOTS[c.spot].name+(c.dare?", "+c.dare.toLowerCase():""):null;
    hudEl.append(plate,el("div",{class:"bk-title"},el("b",{text:s.kind==="call"?n(c.who)+(spot?": "+spot:" is calling it"):"Match it: "+spot}),el("span",{text:s.kind==="call"?(spot?"Make it and everybody else has to match it.":(x.note||"")+" Pick a shot on your phone."):"Miss, and you take a letter."})));
    s.lanes.forEach(p=>tag(p,letters(x,p)));
    footEl.append(el("div",{class:"bk-all"},...x.order.map(p=>el("span",{class:x.letters[p]>=x.word.length?"off":""},K.pic(p,"idle","sm"),letters(x,p)))),el("button",{class:"btn-chalk btn-small",text:"Skip ahead",onclick:()=>check(true)}));
  }
}
function table(x){
  const ul=el("ul",{class:"turn-log"});rank(x).forEach((p,i)=>ul.append(el("li",{class:i?"k-skip":"k-got"},el("span",{class:"bk-row"},K.pic(p,i?"idle":"win","sm"),K.nameOf(p)),x.play==="horse"?letters(x,p):el("b",{text:x.pts[p]+(x.play==="race"?"":" pts")+" · "+x.made[p]+"/"+x.shots[p]}))));return ul;
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;
  if(ph==="warm"||ph==="shoot"){
    const key=[K.H.round,ph,x.setNo,x.story,x.set&&x.set.D].join();if(stageKey!==key||!Court.el){stageKey=key;setStage()}
    hudEl=el("div",{class:"bk-hud"});footEl=el("div",{class:"rpg-foot"});main.append(el("div",{class:"rpg-stage bk"},hudEl,Court.el,footEl));hud();return;
  }
  stageKey="";
  if(ph==="board"){
    const L=PLANETS[x.story],nx=x.worlds[x.wi+1],b=rank(x)[0];
    if(x.play==="horse"){
      const m=x.missed||[];main.append(el("p",{class:"eyebrow",text:"Match the shot"}),el("p",{class:"big-msg",text:!m.length?"Everybody matched it!":m.length>3?m.length+" players take a letter":K.nameOf(m[0])+(m.length>1?" and "+m.slice(1).map(K.nameOf).join(" and "):"")+(m.length>1?" take":" takes")+" a letter"}),
        el("div",{class:"bk-faces"},...m.slice(0,6).map(p=>K.pic(p,"lose","xl full"))),el("button",{class:"btn-big",text:alive(x).length<2?"See who won":"Next call",onclick:next}),el("button",{class:"btn-chalk btn-small",text:"End the game here",onclick:finish}));
      side.append(el("div",{class:"panel"},el("h3",{text:"Letters"}),table(x)));return;
    }
    main.append(el("p",{class:"eyebrow",text:L.name+" is done"}),el("p",{class:"big-msg",text:x.play==="race"?TEAMS[x.winT].name+" takes this one":K.nameOf(b)+" is out front with "+x.pts[b]}),el("div",{class:"bk-faces"},K.pic(b,"win","xl full")),nx?el("p",{class:"sub",text:"Next stop: "+PLANETS[nx].name+". "+PLANETS[nx].say}):"",
      el("button",{class:"btn-big",text:nx?"Fly to "+PLANETS[nx].name:"See who won",onclick:next}));
    side.append(el("div",{class:"panel"},el("h3",{text:"Standings"}),table(x)));return;
  }
  if(ph==="result"){
    const w=x.win||[];
    main.append(el("p",{class:"verdict win",text:x.play==="race"?(x.winT>=0?TEAMS[x.winT].name+" wins!":"It's a tie!"):w.length>1?"It's a tie!":K.nameOf(w[0])+" gets buckets!"}),el("div",{class:"bk-faces"},...w.slice(0,6).map(p=>K.pic(p,"champ","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:x.play==="race"?"Winning team: +3 each. Most buckets: +2.":"First: +5. Second: +3. Third: +2. Everybody else who scored: +1."}));main.append(sb);K.resultFooter(main);
    const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);side.append(el("div",{class:"panel"},el("h3",{text:"The box score"}),table(x)));if(les)side.append(les);
  }
}

/* ---------- phones ---------- */
const get=(k,d)=>{try{const v=localStorage.getItem("flaudjer:bk:"+k);return v?JSON.parse(v):d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem("flaudjer:bk:"+k,JSON.stringify(v))}catch(e){}};
const hasMotion="DeviceMotionEvent" in window&&(navigator.maxTouchPoints||0)>0;
let way=hasMotion?get("way",null):"swipe",norm=get("norm",{}),tries=[],pad=null,held=false,sent={id:-1,n:0},ready=0,motionOn=false,allowed=false,heard=0,warmN=0,warmRound=-1;
const need=()=>norm[way]?1:3;
async function askMotion(){
  listen();
  /* some browsers share motion without ever answering the question, so moving the phone counts as a yes */
  const moving=new Promise(ok=>{const t=setInterval(()=>{if(heard){clearInterval(t);ok("granted")}},120);setTimeout(()=>clearInterval(t),60000)});
  try{if(typeof DeviceMotionEvent.requestPermission==="function"&&await Promise.race([DeviceMotionEvent.requestPermission(),moving])!=="granted")throw 0;allowed=true;way="flick";put("way",way);
    setTimeout(()=>{if(!heard&&way==="flick"){way="swipe";if(pad)pad.note="This phone isn't sharing its motion, so swipe up to shoot.";K.renderPlayer()}},2500)}
  catch(e){way="swipe";put("way",null);if(!pad)pad=makePad();pad.note="Motion is off on this phone, so swipe up to shoot."}
  K.renderPlayer();
}
/* iPhones want one tap each time the page loads, before they share motion. */
const needsTap=()=>way!=="swipe"&&!allowed;
function listen(){
  if(motionOn)return;motionOn=true;let grav=[0,0,0],peak=0,side=0,t0=0;
  addEventListener("devicemotion",e=>{
    let a=e.acceleration;const G=e.accelerationIncludingGravity;let v;
    if(a&&a.x!=null)v=[a.x,a.y,a.z];else if(G&&G.x!=null){const q=[G.x,G.y,G.z];grav=grav.map((m,i)=>m*.9+q[i]*.1);v=q.map((m,i)=>m-grav[i])}else return;
    heard=Date.now();if(!held||way!=="flick"){t0=0;return}
    const m=Math.hypot(...v),base=norm.flick||20,go=Math.max(4,base*.22),now=performance.now();
    if(!t0){if(m>go&&now>ready){t0=now;peak=m;side=v[0]}return}
    if(m>peak){peak=m;side=v[0]}
    if(now-t0>260||m<peak*.35){t0=0;fire(peak,peak?side/peak:0)}
  });
}
/* raw: how hard, in this phone's own units. The first warm-up shots set what "normal" means for this player. */
function fire(raw,ax){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!x||performance.now()<ready)return;
  if(s.phase==="warm"){
    if(!norm[way]||tries.length){tries.push(raw);const m=tries.slice().sort((a,b)=>a-b)[Math.floor(tries.length/2)];norm[way]=m;if(tries.length>=3){put("norm",norm);tries=[]}}
    warmN++;ready=performance.now()+700;K.act("shot",{r:+(raw/norm[way]).toFixed(3),ax:+ax.toFixed(2),ready:warmN>=(pad&&pad.goal||3)?1:0});shotFx(raw/norm[way],ax,s);paint(s);return;
  }
  const q=x.set;if(s.phase!=="shoot"||!q||!q.open||q.over||!q.lanes.includes(K.P.pid)||left(x)<=0)return;
  if(!norm[way])norm[way]=way==="flick"?20:2.2;
  ready=performance.now()+(q.kind==="race"?450:700);if(sent.id!==q.id)sent={id:q.id,n:0};sent.n=Math.max(sent.n,q.thrown[K.P.pid]||0)+1;
  const r=raw/norm[way];K.act("shot",{r:+r.toFixed(3),ax:+ax.toFixed(2)});shotFx(r,ax,s);paint(s);
}
function left(x){const q=x.set;if(!q.balls)return 99;return q.balls-Math.max(q.thrown[K.P.pid]||0,sent.id===q.id?sent.n:0)}
/* the Smart Ball Dock (gear.js): how far off that was, in words and as a mark on the meter. It never helps the shot itself */
const docked=s=>((s.gearNow||{})[K.P.pid]||[])[2]==="dock";
function reading(e,ax,a){const n=Math.round(Math.abs(e)*100),side=Math.abs(ax)<.35?"":(Math.abs(ax)>.6?"Too far ":"A little ")+(ax<0?"left":"right");return (n<2?"Perfect power.":n+"% too "+(e<0?"soft":"hard")+(Math.abs(e)<=a?", close enough.":"."))+(side?" "+side+".":" Straight.")}
function shotFx(r,ax,s){const x=s.ext,w=s.phase==="warm",e=r/ideal(PLANETS[w?"earth":x.story].g,!w&&x.set?x.set.D:SPOTS.three.D)-1;pad.say=reading(e,ax,w?HELP.easy:x.a);if(pad.r!=null)pad.old=[pad.r].concat(pad.old).slice(0,3);pad.r=r;K.FX.play("shoot");K.FX.vibrate(25);const b=pad.ball;b.classList.remove("gone");void b.offsetWidth;b.classList.add("gone")}
function makePad(){
  const ball=el("button",{type:"button",class:"bk-ball","aria-label":"The ball. Hold it and flick your phone, or swipe up"},el("span",{text:"Hold"})),msg=el("p",{class:"big-msg"}),sub=el("p",{class:"sub"}),meter=el("div",{class:"bk-meter","aria-hidden":"true"},el("u"),el("i")),pipsBox=el("div"),swap=el("button",{type:"button",class:"btn-chalk btn-small"}),note=el("p",{class:"status on-felt"}),dock=el("p",{class:"bk-dock",role:"status"},el("img",{alt:"",width:"224",height:"224"}),el("span"));for(let n=0;n<3;n++)meter.append(el("s"));
  const box=el("div",{class:"bk-pad"},pipsBox,msg,sub,el("div",{class:"bk-hold"},meter,ball),dock,note,swap);
  let y0=[];const pt=e=>[performance.now(),e.clientX,e.clientY];
  ball.addEventListener("pointerdown",e=>{e.preventDefault();held=true;y0=[pt(e)];try{ball.setPointerCapture(e.pointerId)}catch(_){}ball.classList.add("on")});
  ball.addEventListener("pointermove",e=>{if(held){y0.push(pt(e));if(y0.length>40)y0.shift()}});
  const up=e=>{if(!held)return;held=false;ball.classList.remove("on");if(way!=="swipe"||e.type==="pointercancel")return;const b=pt(e),a=y0.find(q=>b[0]-q[0]<160)||y0[0],dt=Math.max(16,b[0]-a[0])/1000,dy=a[2]-b[2],dx=b[1]-a[1];if(dy<24)return;fire(Math.hypot(dx,dy)/Math.max(400,innerHeight)/dt,dx/dy)};
  ball.addEventListener("pointerup",up);ball.addEventListener("pointercancel",up);ball.addEventListener("contextmenu",e=>e.preventDefault());ball.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
  /* without a pointer: one press is one normal shot for this world */
  ball.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat){e.preventDefault();const s=K.P.state,x=s.ext,D=x.set?x.set.D:SPOTS.three.D;if(!norm[way])norm[way]=2.2;fire(norm[way]*(s.phase==="warm"?1:ideal(PLANETS[x.story].g,D))*(.75+Math.random()*.5),0)}});
  swap.onclick=()=>{if(way==="swipe"){tries=[];askMotion()}else{way="swipe";put("way","swipe");tries=[];pad.note="";K.renderPlayer()}};
  return {box,ball,msg,sub,meter,pipsBox,swap,noteEl:note,note:"",r:null,dock,say:"",old:[]};
}
const mark=r=>Math.max(2,Math.min(98,(Math.log2(Math.max(.2,r))+1.7)/3*100));
/* Refresh the pad in place: rebuilding it would drop the thumb that is holding the ball. */
function paint(s){
  const x=s.ext,q=x.set,me=K.P.pid,p=pad,L=PLANETS[x.story],D=q&&s.phase==="shoot"?q.D:SPOTS.three.D,want=ideal(L.g,D),last=x.last[me],a=s.phase==="warm"?HELP.easy:x.a;
  const u=p.meter.children[0],i=p.meter.children[1],lo=mark(want*(1-a)),hi=mark(want*(1+a));u.style.bottom=lo+"%";u.style.height=(hi-lo)+"%";i.hidden=p.r==null;if(p.r!=null)i.style.bottom=mark(p.r)+"%";
  {const d=docked(s);p.dock.hidden=!d||!p.say;if(d){const g=s.gearNow[me][1];if(p.dock.firstChild.getAttribute("src")!==g)p.dock.firstChild.src=g;p.dock.lastChild.textContent=p.say}[...p.meter.querySelectorAll("s")].forEach((m,n)=>{m.hidden=!d||p.old[n]==null;if(!m.hidden)m.style.bottom=mark(p.old[n])+"%"})}
  p.pipsBox.textContent="";p.ball.firstChild.textContent=way==="swipe"?"Swipe up":"Hold";p.swap.hidden=!hasMotion;p.swap.textContent=way==="swipe"?"Flick the phone instead":"Swipe instead";p.noteEl.textContent=p.note;p.noteEl.hidden=!p.note;
  const how=way==="swipe"?"Swipe up on the ball. Faster is harder.":"Hold the ball with your thumb and flick the phone like a jump shot. Grip it tight!";let live=true;
  if(s.phase==="warm"){const n=Math.min(p.goal,warmN);p.msg.textContent=n>=p.goal?"You're ready!":n?p.goal-n+" more":"Warm up";p.sub.textContent=n>=p.goal?"Keep shooting until tip off.":p.goal===3?"Take 3 of your normal shots. "+how:"Take one to loosen up. "+how}
  else{
    const n=left(x);live=q.open&&!q.over&&n>0;
    p.msg.textContent=!q.open&&!q.over?"Get set…":n<=0?(last&&last.n===q.balls?(last.v?SAY[last.w]:SAY[last.w]+"."):"In the air…"):last?SAY[last.w]:L.feel;
    p.sub.textContent=n<=0?(q.kind==="heat"?"That's your rack. Watch the TV.":"Watch the TV."):last&&!last.v&&last.w==="soft"?"Flick harder.":last&&!last.v&&last.w==="hard"?"Ease up a little.":last&&!last.v&&last.w==="wide"?"Keep it straight.":L.name+". "+L.say;
    if(q.balls>1)p.pipsBox.append(el("span",{class:"bk-pips big"},...Array.from({length:q.balls},(_,k)=>el("i",{class:(k<q.balls-n?"used":"")+(isGold(k)?" gold":"")}))));
    p.ball.classList.toggle("gold",q.kind==="heat"&&isGold(q.balls-n));
  }
  p.ball.classList.toggle("off",!live);
}
const mine=s=>{const x=s.ext,me=K.P.pid;return x&&(s.phase==="warm"||s.phase==="shoot"&&x.set&&x.set.lanes.includes(me)&&!(x.set.kind==="call"&&!x.call.spot))};
/* app.js asks this before it rebuilds the phone screen */
function live(v,s){if(!pad||!pad.box.isConnected||!mine(s)||needsTap()||pad.phase!==s.phase||pad.set!==(s.ext.set&&s.ext.set.id))return false;paint(s);return true}
let picked="";
function renderPlayer(v,s){
  const x=s.ext,me=K.P.pid,rn=p=>p===me?"You":K.rosterName(s,p);if(!x)return;held=false;
  if(s.phase==="result"){
    const w=(x.win||[]).includes(me),got=((s.reveal||{}).rp||{})[me]||0;v.append(el("p",{class:"verdict "+(w?"win":""),text:w?"You get buckets!":x.win&&x.win.length&&!x.teams?rn(x.win[0])+" wins it":"Good run!"}),el("p",{class:"sub",text:got?"+"+got+" points tonight":"No points this time. Run it back!"}),K.myScore(s));return;
  }
  if(mine(s)){
    if(way==null||needsTap()){
      const auto=way==="flick"&&typeof DeviceMotionEvent.requestPermission!=="function";if(auto){listen();allowed=true}
      else{v.append(el("p",{class:"big-msg",text:"Your phone is the ball"}),el("p",{class:"sub",text:"You'll hold it tight and flick it like a jump shot. Turn on motion so the game can feel it."}),el("button",{class:"btn-big",text:"Turn on motion",onclick:askMotion}),el("button",{class:"btn-chalk btn-small",text:"I'd rather swipe",onclick:()=>{way="swipe";put("way","swipe");K.renderPlayer()}}));return}
    }
    if(!pad)pad=makePad();
    if(s.phase==="warm"&&warmRound!==s.round){warmRound=s.round;warmN=0;pad.r=null;pad.say="";pad.old=[];tries=[];pad.goal=need()}
    if(pad.set!==(x.set&&x.set.id)){pad.r=null;pad.say="";pad.old=[]}
    pad.phase=s.phase;pad.set=x.set&&x.set.id;v.append(pad.box);paint(s);return;
  }
  if(s.phase==="shoot"&&x.set.kind==="call"&&x.call.who===me){
    if(pad&&!pad.pk){pad.pk=1}
    v.append(el("p",{class:"big-msg",text:"Call your shot"}),el("p",{class:"sub",text:"Make it, and everybody else has to match it."}));
    v.append(el("div",{class:"row"},...DARES.map(([k,t])=>el("button",{class:"btn-chalk btn-small","aria-pressed":String(picked===k),text:t,onclick:()=>{picked=k;K.renderPlayer()}}))));
    v.append(el("div",{class:"rpg-picks"},...Object.keys(SPOTS).map(k=>el("button",{type:"button",onclick:()=>K.act("call",{spot:k,dare:picked})},el("b",{text:SPOTS[k].name}),el("small",{text:SPOTS[k].D.toFixed(1)+" metres out"})))));return;
  }
  const t=x.teams?teamOf(x,me):null,out=x.letters&&x.letters[me]>=x.word.length;
  v.append(el("p",{class:"big-msg",text:s.phase==="board"?(x.letters?(out?"You're out. Good run!":"Next call coming up"):"You have "+x.pts[me]):x.next&&x.next.includes(me)?"You're up next":out?"You're out. Good run!":"Watch the TV"}),
    el("p",{class:"sub",text:s.phase==="shoot"?(x.set.kind==="call"?rn(x.call.who)+" is calling the shot.":"Shooting now: "+x.set.lanes.map(rn).join(", ")+"."):"The TV keeps it moving."}));
  if(x.letters)v.append(el("span",{class:"bk-word big"},...[...x.word].map((c,i)=>el("i",{class:i<x.letters[me]?"on":"",text:c}))));
}
function act2(p){
  const x=X();if(p.type==="call"){const s=x&&x.set;if(!s||s.kind!=="call"||x.call.who!==p.pid||x.call.spot||!SPOTS[p.spot])return;
    x.call.spot=p.spot;x.call.dare=DARES.some(d=>d[0]===p.dare)?p.dare:"";s.D=SPOTS[p.spot].D;s.at=Date.now();s.open=true;K.FX.play("whistle");K.broadcast();K.renderHost();return}
  onAct(p);
}
setInterval(()=>{if(K&&K.mode==="host"&&K.H&&K.H.game===ID&&K.H.phase==="shoot")check()},1000);

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Buckets",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the court and your phone is the ball."},
    rules:["Hold the ball on your phone with your thumb, then flick the phone like a jump shot. No motion on your phone? Swipe up instead.","Every world has its own gravity. The green zone on your phone shows how hard to shoot.","3-point contest: eight balls on every world, and gold ones count double.","H-O-R-S-E: match the called shot or take a letter. Team race: fill your bar first, and gravity switches halfway.","Keep a tight grip, and give each other room."]},
  defaults:{play:"three",worlds:3,word:"CAT",help:"easy",spot:"three"},
  startPhase:"warm",cardPhases:[],
  init(core){K=core;window.__bkHost=()=>K.H},
  /* a ball that was in the air goes back to whoever threw it */
  thaw(x){const s=x.set;stageKey="";if(!s)return;s.lanes.forEach(p=>{s.got[p]=s.got[p].filter(v=>v!=null);s.thrown[p]=s.got[p].length});s.open=true;s.at=Date.now()+3000},
  thawed(ph){const x=X(),s=x.set;if(ph!=="shoot"||!s)return;if(s.kind==="race"&&x.winT!=null)finish();else if(s.over)after(x,s)},
  cpu,
  auto(ph){
    const x=X();if(!x)return null;
    if(ph==="warm")return {secs:90,all:x.order.filter(here).length>0&&x.order.filter(here).every(p=>(x.warm[p]||0)>=3),wait:3500,label:"Tip off",go:begin};
    return ph==="board"?{secs:x.play==="horse"?7:12,label:x.play==="horse"?"Next call":"Next stop",next:"Next",go:next}:null;
  },
  cfgRows,deal,pub,onAct:act2,renderHost,renderPlayer,live,
  scene(ph){const x=K&&K.H?X():K&&K.P&&K.P.state&&K.P.state.ext;if(!x)return null;return ph==="warm"?["Warm up","Buckets"]:ph==="shoot"?[PLANETS[x.story].name,"Buckets"]:ph==="result"?["Final score","Buckets"]:null},
  cine(p){
    const x=X();if(!x)return null;const L=PLANETS[x.story],s=x.set;
    if(p==="warm")return ["intro",{eyebrow:{three:"3-point contest",horse:"Match the shot",race:"Team race"}[x.play],title:"Get buckets",sub:"One ball. Four gravities. Don't let go of your phone.",who:K.cineCast(x.order),sahab:"shock",where:["Neo Memphis","2147, on the roof"],ms:4600}];
    if(p==="shoot"){
      if(x.fresh)return ["act",{eyebrow:"Gravity "+L.g.toFixed(1)+" · "+L.at,title:L.name,sub:L.say,cue:"danger",ms:3000}];
      if(s.kind==="heat"&&x.heats>1)return ["act",{title:s.lanes.map(K.nameOf).join(", "),eyebrow:"Next group",who:K.cineCast(s.lanes),ms:1400}];
      if(s.kind==="match")return ["act",{title:"Match it",ms:1300}];if(s.kind==="race")return ["act",{title:"Race!",eyebrow:"First team to fill its bar",ms:1400}];return null;
    }
    if(p==="result"){const w=x.win||[];return ["win",{eyebrow:"Final score",title:x.play==="race"?(x.winT>=0?TEAMS[x.winT].name+" wins!":"It's a tie!"):w.length>1?"It's a tie!":K.nameOf(w[0])+" gets buckets!",who:K.cineCast(w.slice(0,6)),sahab:"win"}]}
    return null;
  },
  music(ph){return ph==="shoot"?["tense",.13]:["party",.3]},
  score(ph){const x=X();return ph==="shoot"?(x&&(x.play==="race"||(x.ch?x.ch.u.some(u=>u.h===1):x.wi===x.worlds.length-1))?"peak":"main"):ph==="board"?"after":"quiet"},
  test:{fly,ideal,PLANETS,SPOTS,Court}
};
})();
