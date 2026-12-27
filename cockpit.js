/* The Banneker's cockpit: the home screen, the opening, and the sky behind every screen that isn't inside a game.
   On a TV or laptop the home screen IS the cockpit: the crew in their seats, space and time going past the window, and each game
   a place on the flight console. Phones see the same sky through a smaller window above the list of games.
     GN_SHIP.view(id)     app.js says which screen is showing
     GN_SHIP.sync()       home was redrawn: pick up messages (open room, saved game)
     GN_SHIP.intro()      the opening; skippable, once per visit
   Games are read from the .game-tile articles in index.html, and flying there presses that tile's own button. */
window.GN_SHIP=(function(){
"use strict";
const mm=q=>!!(window.matchMedia&&matchMedia(q).matches);
const reduce=mm("(prefers-reduced-motion: reduce)"),phone=mm("(hover: none) and (max-width: 899px)");
const $=(s,r)=>(r||document).querySelector(s),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const FX=window.GN_FX||{play(){},unlock(){},isOn(){return false}},SCORE=window.GN_SCORE;
const wide=()=>innerWidth>=900&&innerHeight>=480&&innerWidth>innerHeight;
const TT='<svg class="tt" viewBox="0 0 410 320" aria-hidden="true"><path d="M0 0H406L376 46H229V300L204 320L179 300V46H31Z"/><path d="M36 52H173V294L126 270V98H67Z"/><path d="M235 52H372L341 98H282V270L235 294Z"/></svg>';
/* ---------- the sky ---------- */
const cv=mk("canvas");cv.id="sky";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);
if(window.GN_BG&&GN_BG.off)GN_BG.off();
const g=cv.getContext("2d");let W=0,H=0,res=1,seen=0,slow=0;
function size(){const cap=phone?900:1920;W=innerWidth;H=innerHeight;const d=Math.min(window.devicePixelRatio||1,cap/W,1.5)*res;cv.width=Math.max(2,W*d|0);cv.height=Math.max(2,H*d|0);g.setTransform(cv.width/W,0,0,cv.height/H,0,0)}
const TAU=Math.PI*2,rn=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(x,a,b)=>x<a?a:x>b?b:x,ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function canvas(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c}
const glow=(c,x,y,r,col,a)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)};
/* clouds of gas, painted once and drifted past in two layers */
function cloud(n){return canvas(960,540,(c,w,h)=>{c.globalCompositeOperation="lighter";const cols=["92,44,190","150,50,190","40,80,200","30,120,190","190,50,150"];
  for(let i=0;i<n;i++){const x=rn(0,w),y=rn(0,h),r=rn(70,250);c.save();c.translate(x,y);c.rotate(rn(0,3));c.scale(1,rn(.3,.8));glow(c,0,0,r,pick(cols),rn(.05,.16));c.restore()}
  for(let i=0;i<240;i++){c.fillStyle=`rgba(255,255,255,${rn(.1,.7)})`;c.fillRect(rn(0,w),rn(0,h),1.2,1.2)}})}
const galaxy=()=>canvas(420,420,c=>{c.translate(210,210);c.rotate(-.5);c.scale(1,.42);c.globalCompositeOperation="lighter";glow(c,0,0,200,"120,60,190",.5);glow(c,0,0,80,"255,190,150",.8);glow(c,0,0,30,"255,250,235",1);
  for(let i=0;i<1500;i++){const t=Math.random()*9,r=9+t*20,a=t*.95+(i%2?Math.PI:0)+rn(-.35,.35);c.fillStyle=pick(["rgba(255,200,240,.55)","rgba(190,150,255,.55)","rgba(150,200,255,.6)"]);c.fillRect(Math.cos(a)*r,Math.sin(a)*r,rn(1,2.6),rn(2,5))}});
/* planets, inked like the rest of the comic */
const PAL=[["#e08a3c","#b9571f","#ffd08a"],["#5aa6e8","#2b62b8","#bfe6ff"],["#a467d8","#5c2f9e","#e4c2ff"],["#58c08a","#23785a","#c4f5d2"],["#d9596e","#8c2549","#ffc0c4"],["#cfc6b4","#857b70","#fff8e8"]];
function planet(p,ring){return canvas(320,320,c=>{const x=160,r=ring?88:130;c.lineJoin="round";
  const half=f=>{if(!ring)return;c.save();c.translate(x,x);c.rotate(-.35);c.scale(1,.28);[[150,"#e9d3a6",15],[126,"#b98f5c",12]].forEach(([q,k,w])=>{[["#08060f",w+8],[k,w]].forEach(([s,l])=>{c.strokeStyle=s;c.lineWidth=l;c.beginPath();c.arc(0,0,q,f?0:Math.PI,f?Math.PI:TAU);c.stroke()})});c.restore()};
  half(0);c.save();c.beginPath();c.arc(x,x,r,0,TAU);c.fillStyle=p[0];c.fill();c.clip();
  for(let i=0;i<7;i++){c.fillStyle=i%2?p[1]:p[2];c.globalAlpha=.55;c.beginPath();c.ellipse(x+rn(-60,60),x-r+i*r*.33,rn(60,150),rn(5,16),-.18,0,TAU);c.fill()}
  c.globalAlpha=1;for(let i=0;i<5;i++){c.fillStyle=p[1];c.beginPath();c.ellipse(x+rn(-r,r)*.7,x+rn(-r,r)*.7,rn(6,20),rn(5,14),0,0,TAU);c.fill()}
  c.fillStyle="rgba(8,5,24,.55)";c.beginPath();c.arc(x,x,r+2,0,TAU);c.arc(x-r*.34,x-r*.3,r*1.06,0,TAU,true);c.fill("evenodd");c.restore();
  c.strokeStyle="#08060f";c.lineWidth=8;c.beginPath();c.arc(x,x,r,0,TAU);c.stroke();half(1)})}
const rock=()=>canvas(160,160,c=>{const n=9,P=[];for(let i=0;i<n;i++){const a=i/n*TAU,r=rn(44,72);P.push([80+Math.cos(a)*r,80+Math.sin(a)*r])}c.lineJoin="round";c.beginPath();P.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.fillStyle="#6b6079";c.fill();c.save();c.clip();c.fillStyle="#453c58";c.beginPath();c.ellipse(104,108,64,50,.6,0,TAU);c.fill();c.fillStyle="#8d82a0";[[58,56,13],[92,46,8],[62,92,9]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,TAU);c.fill()});c.restore();c.strokeStyle="#08060f";c.lineWidth=6;c.stroke()});
let art=null;
function paint(){if(art)return;art={clouds:[cloud(26),cloud(26)],galaxy:galaxy(),bodies:PAL.map((p,i)=>planet(p,i===0||i===2)),rocks:[rock(),rock(),rock()],earth:null}}
/* Earth, big, for the opening */
const earth=()=>canvas(900,900,c=>{const x=450,r=420;glow(c,x,x,448,"90,190,255",.9);c.save();c.beginPath();c.arc(x,x,r,0,TAU);c.fillStyle="#2f7fc4";c.fill();c.clip();c.fillStyle="#3c9a58";
  [[250,300,150,110,.4],[330,520,100,170,-.3],[600,330,170,120,.2],[640,560,110,140,.5],[480,170,120,50,0]].forEach(q=>{c.beginPath();for(let i=0;i<18;i++){const a=i/18*TAU,k=rn(.7,1.15);c.lineTo(q[0]+Math.cos(a+q[4])*q[2]*k,q[1]+Math.sin(a+q[4])*q[3]*k)}c.closePath();c.fill();c.strokeStyle="#15335c";c.lineWidth=5;c.stroke()});
  c.fillStyle="rgba(255,255,255,.75)";for(let i=0;i<22;i++){c.beginPath();c.ellipse(rn(60,840),rn(60,840),rn(40,130),rn(6,16),-.25,0,TAU);c.fill()}
  c.fillStyle="rgba(6,4,26,.6)";c.beginPath();c.arc(x,x,r+4,0,TAU);c.arc(x-120,x-150,r*1.04,0,TAU,true);c.fill("evenodd");c.restore();c.strokeStyle="#bfeaff";c.lineWidth=6;c.beginPath();c.arc(x,x,r,0,TAU);c.stroke()});
const N=phone?150:420,stars=Array.from({length:N},()=>({x:rn(-1,1),y:rn(-1,1),z:rn(.05,1),c:Math.random()*3|0}));
const HUE=["#ffffff","#a9d8ff","#e2b8ff"],TIMES=["1718","1903","1969","2026","2147","2180","2199","3001"];
let speed=.05,want=.05,sway=0,t=0,last=0,things=[],nextThing=0,cloudT=0,years=[],dest=null,old=null,zoom=0,flash=0,earthAt=null;
const pics={};function pic(id){if(!pics[id]){const i=new Image();i.src="tiles/"+id+".jpg";pics[id]=i}return pics[id].complete&&pics[id].naturalWidth?pics[id]:null}
/* a place seen from outside: a world with that game's picture on it, or a hologram when Morpheus is the one building it */
function world(d,x,y,r,a){
  if(r<1||a<=.01)return;const im=pic(d.id);g.save();g.globalAlpha=a;
  const q=g.createRadialGradient(x,y,r*.9,x,y,r*1.35),c=d.sim?"34,227,255":"255,196,110";q.addColorStop(0,`rgba(${c},.55)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r*1.35,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle="#0b1030";g.fill();g.clip();
  if(im){const k=im.naturalWidth/im.naturalHeight,h=r*2.16,w=h*k;g.drawImage(im,x-w/2+Math.sin(t*.12)*(w-h)*.42,y-h/2,w,h)}
  if(d.sim){g.fillStyle="rgba(10,150,200,.1)";g.fillRect(x-r,y-r,r*2,r*2);g.strokeStyle="rgba(120,240,255,.3)";g.lineWidth=Math.max(1,r*.007);
    for(let i=0;i<4;i++){const w=Math.abs(Math.cos(t*.25+i*Math.PI/4))*r;g.beginPath();g.ellipse(x,y,w,r,0,0,TAU);g.stroke()}for(let i=-2;i<3;i++){const w=Math.sqrt(1-i*i/9)*r;g.beginPath();g.ellipse(x,y+i*r/3,w,w*.09,0,0,TAU);g.stroke()}}
  else{g.fillStyle="rgba(6,4,26,.62)";g.beginPath();g.arc(x,y,r+2,0,TAU);g.arc(x-r*.24,y-r*.24,r*1.08,0,TAU,true);g.fill("evenodd")}
  g.restore();g.strokeStyle="#07050f";g.lineWidth=Math.max(2,r*.05);g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.strokeStyle=d.sim?"#7ff2ff":"#ffd9a0";g.lineWidth=Math.max(1,r*.014);g.beginPath();g.arc(x,y,r*1.035,0,TAU);g.stroke();g.restore();
}
function draw(now){
  const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;speed+=(want-speed)*(1-Math.exp(-dt*(want>speed?3.2:2.2)));sway=Math.sin(t*.23)*.5+Math.sin(t*.61)*.2;
  const fast=cl((speed-.12)/1.2,0,1),cx=W*.5+sway*W*.012,cy=H*(shell()?.33:.42)+Math.sin(t*.31)*H*.006,R=Math.hypot(W,H)*.56;
  g.globalAlpha=1;g.fillStyle="#05040f";g.fillRect(0,0,W,H);
  cloudT+=dt*(.012+speed*.09);
  g.save();g.translate(cx,cy);g.rotate(sway*.012);
  art.clouds.forEach((c,i)=>{const k=(cloudT+i*.5)%1,s=1+k*1.6;g.globalAlpha=Math.sin(k*Math.PI)*(1-fast*.35);const w=W*1.25*s,h=w*.5625*Math.max(1,H/W*1.3);g.drawImage(c,-w/2,-h/2,w,h)});
  g.globalAlpha=.85*(1-fast);const gs=Math.min(W,H)*.52;g.drawImage(art.galaxy,-W*.4,-H*.32,gs,gs);g.restore();
  /* stars, one path a color */
  g.globalAlpha=1;for(let c=0;c<3;c++){g.strokeStyle=HUE[c];g.lineCap="round";g.lineWidth=(phone?1.4:1.7)*(1+fast*.5);g.beginPath();
    for(const s of stars){if(s.c!==c)continue;const z0=s.z+.004+speed*.05;s.z-=dt*speed*(.6+.4*fast);if(s.z<.03){s.x=rn(-1,1);s.y=rn(-1,1);s.z=1;continue}
      const x=cx+s.x/s.z*R*.35,y=cy+s.y/s.z*R*.35;if(x<-50||x>W+50||y<-50||y>H+50){if(s.z<.4)s.z=0;continue}g.moveTo(cx+s.x/z0*R*.35,cy+s.y/z0*R*.35);g.lineTo(x+.6,y)}
    g.stroke()}
  if(fast>.02){g.globalCompositeOperation="lighter";
    for(let i=0;i<(phone?22:46);i++){const a=i*2.399+t*.12,k=(t*(1.1+i%5*.22)+i*.37)%1,r0=R*(.05+k*k*1.05),r1=r0+R*(.06+k*.4);g.globalAlpha=fast*Math.sin(k*Math.PI)*.6;g.strokeStyle=["#22e3ff","#b04bff","#4f7dff","#ff6ad5"][i%4];g.lineWidth=1.5+k*8;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.stroke()}
    g.globalAlpha=fast*.8;glow(g,cx,cy,R*.42,"150,215,255",.75);g.globalCompositeOperation="source-over";
    /* the years go by too */
    if(years.length<5&&Math.random()<dt*4)years.push({s:pick(TIMES),a:rn(0,TAU),z:1})}
  years=years.filter(y=>(y.z-=dt*(.35+speed*.35))>.08&&fast>.01);g.textAlign="center";g.textBaseline="middle";
  years.forEach(y=>{const k=.12/y.z,x=cx+Math.cos(y.a)*R*k*1.1,q=cy+Math.sin(y.a)*R*k*.75;g.globalAlpha=cl((1-y.z)*3,0,1)*fast*.9;g.font=`900 ${Math.max(8,H*.07*k*3)}px Orbitron,sans-serif`;g.fillStyle="#dff8ff";g.fillText(y.s,x,q)});
  /* rocks, planets and doors to other times drifting by */
  if(now>nextThing&&fast<.3&&!earthAt){nextThing=now+rn(2600,5200);const k=Math.random();const side=Math.random()<.5?-1:1,o={z:1,x:side*rn(.25,.95),y:rn(-.6,.35),r:rn(0,TAU),v:rn(-.3,.3)};
    if(k<.42){o.im=pick(art.rocks);o.s=.1}else if(k<.78||!list.length){o.im=pick(art.bodies);o.s=.34;o.v=0;o.r=0}else{o.d=pick(list);o.s=.2;if(dest&&o.d.id===dest.id)o.d=list[(list.indexOf(o.d)+5)%list.length]}things.push(o)}
  things=things.filter(o=>(o.z-=dt*(.055+speed*.9))>.06).sort((a,b)=>b.z-a.z);
  things.forEach(o=>{const k=.14/o.z,x=cx+o.x*R*k*2.1,y=cy+o.y*R*k*2.1,s=R*o.s*k*1.5,a=cl((1-o.z)*2.4,0,1)*(1-fast*.5);o.r+=o.v*dt;if(o.d)return world(o.d,x,y,s*.5,a);g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(o.r);g.drawImage(o.im,-s/2,-s/2,s,s);g.restore()});
  if(earthAt){if(!art.earth)art.earth=earth();const k=ease(cl(earthAt.k+=dt*earthAt.v,0,1)),s=H*(1.25-k*1.12);if(k<1){g.globalAlpha=1-Math.max(0,k-.85)/.15;g.drawImage(art.earth,W*(.62-k*.12)-s*.5,H*(.86-k*.5)-s*.5,s,s)}else if(earthAt.v>0)earthAt=null}
  if(shell()){const X=W*.715,Y=H*.35,r=Math.min(H*.205,W*.13);
    if(old){old.k+=dt*1.5;const e=old.k*old.k;if(old.k>=1.15)old=null;else world(old.d,X+(X-cx)*e*3.2,Y+(Y-cy)*e*3+H*.1*e,r*(1+e*4),1-cl((old.k-.75)*2.5,0,1))}
    if(dest){dest.k=Math.min(1,dest.k+dt*.75);const e=1-Math.pow(1-cl((dest.k-.18)/.82,0,1),3),z=zoom?1+ease(zoom)*9:1,zx=zoom?ease(cl(zoom*1.6,0,1)):0;world(dest.d,cx+(X-cx)*e+(cx-X)*zx,cy+(Y-cy)*e+(H*.36-Y)*zx,r*(.03+.97*e)*z,cl(e*3,0,1))}}
  if(flash>0){flash=Math.max(0,flash-dt*1.3);g.globalAlpha=flash*.85;g.fillStyle="#d8f6ff";g.fillRect(0,0,W,H)}
  g.globalAlpha=1;
  /* an old TV gets a smaller picture before it gets a choppy one */
  if(dt<.05){seen++;slow+=dt>.028?1:0;if(seen>90){if(slow>50&&res>.5){res*=.78;size()}seen=slow=0}}
}
let on=false,shown=false,raf=0,busy=false;
function loop(now){raf=0;if(!on)return;if(!document.hidden)draw(now);raf=requestAnimationFrame(loop)}
function run(v){v=v&&!!g;if(v===shown)return;on=shown=v;document.body.classList.toggle("in-ship",v);if(!v){cancelAnimationFrame(raf);raf=0;return}paint();size();last=performance.now();if(reduce){t=20;for(let i=0;i<40;i++)draw(last+=50);on=false}else raf=requestAnimationFrame(loop)}
const still=()=>{if(reduce&&art&&shown){if(dest)dest.k=1;draw(last+=16)}};
addEventListener("resize",()=>{if(!art)return;size();layout();still()});
/* ---------- the places ---------- */
const plain=e=>e?e.textContent.replace(/\s+/g," ").trim():"";
const list=[...document.querySelectorAll(".game-tile[data-game]")].map(e=>{const id=e.dataset.game,m=window.GN_MISSION&&GN_MISSION.data[id]||{};
  return {id,sim:m.kind==="night",e,name:plain($(".game-name",e)),place:m.place?m.place[0]:plain($(".place-tag",e)),when:m.place?m.place[1]:"",tag:plain($(".art-tag",e)),desc:plain($(".game-desc",e)),seats:plain($(".seats",e)),host:$("[data-host]",e),one:$("[data-local]",e)}});
/* ---------- the cockpit ---------- */
const HOLE="M96 300C96 150 250 84 800 78C1350 84 1504 150 1504 300C1504 440 1470 524 1392 556Q1360 568 1300 568L300 568Q240 568 208 556C130 524 96 440 96 300Z";
const SHELL=`<svg class="cpit-shell" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="ckA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1726"/><stop offset=".55" stop-color="#2b2538"/><stop offset="1" stop-color="#100d18"/></linearGradient><linearGradient id="ckB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b344b"/><stop offset=".12" stop-color="#262032"/><stop offset="1" stop-color="#0d0a14"/></linearGradient></defs>
<path d="M0 0H1600V900H0Z${HOLE}" fill="url(#ckA)" fill-rule="evenodd"/>
<g fill="#211c2d" stroke="#07050c" stroke-width="7" stroke-linejoin="round"><path d="M0 0H250L330 92Q190 120 120 200L0 96Z"/><path d="M1600 0H1350L1270 92Q1410 120 1480 200L1600 96Z"/><path d="M0 130L100 226Q74 330 96 440L0 560Z" fill="#191522"/><path d="M1600 130L1500 226Q1526 330 1504 440L1600 560Z" fill="#191522"/><path d="M560 0H1040L1000 52H600Z" fill="#2f293d"/></g>
<path d="${HOLE}" fill="none" stroke="#07050c" stroke-width="30"/><path d="${HOLE}" fill="none" stroke="#443c56" stroke-width="16"/><path d="${HOLE}" fill="none" stroke="#07050c" stroke-width="5"/>
<g class="cpit-lit c" stroke="#22e3ff" stroke-width="8" fill="none" stroke-linecap="round"><path d="M620 66H740M860 66H980"/><path d="M0 700Q180 640 330 622M1600 700Q1420 640 1270 622" stroke-width="6"/></g>
<g class="cpit-lit p" stroke="#b04bff" stroke-width="15" fill="none"><path d="M236 0L300 70M1364 0L1300 70"/><path d="M44 330L92 238M1556 330L1508 238"/><path d="M30 500L74 452M1570 500L1526 452" stroke-width="9"/></g>
<path d="M0 640Q300 566 800 566T1600 640V900H0Z" fill="url(#ckB)" stroke="#07050c" stroke-width="8"/>
<path d="M0 672Q300 598 800 598T1600 672" fill="none" stroke="#07050c" stroke-width="5"/>
<path d="M430 612H1170L1240 900H360Z" fill="#15111e" stroke="#07050c" stroke-width="8" stroke-linejoin="round"/><path class="cpit-lit c" d="M424 632L352 900M1176 632L1248 900" stroke="#22e3ff" stroke-width="6" fill="none"/></svg>`;
const SEAT=`<svg viewBox="0 0 300 330" preserveAspectRatio="none" aria-hidden="true"><path d="M58 20Q62 4 84 4H216Q238 4 242 20L262 96L292 150Q300 168 298 200L286 330H14L2 200Q0 168 8 150L38 96Z" fill="#2a2435" stroke="#07050c" stroke-width="9" stroke-linejoin="round"/><path d="M84 26H216L232 96L214 124H86L68 96Z" fill="#171320" stroke="#07050c" stroke-width="5" stroke-linejoin="round"/><path d="M70 146H230L246 180V330H54V180Z" fill="#171320" stroke="#07050c" stroke-width="5" stroke-linejoin="round"/><path class="cpit-lit c" d="M38 118L20 160Q16 176 18 200L28 330M262 118L280 160Q284 176 282 200L272 330" fill="none" stroke="#22e3ff" stroke-width="7" stroke-linecap="round"/></svg>`;
let box=null,ui={},at=0,idle=0,talkT=0;
const shell=()=>!!box&&!box.hidden;
const LINES={ // Morpheus, by place
  arcade:"I dusted off four machines. The quarters are on me. Three of them, anyway.",glitch:"It's raining in Neo Memphis. Somebody's story won't match.",mafia:"Pretty island. Count heads before you go to sleep.",rules:"That gate has one rule. It won't say which.",dnd:"Three worlds need a hero. I packed the dice.",escape:"Five locks between us and the way out.",runback:"Stolen records ahead, one boss each. Bend your knees.",page:"Two books, stuck shut. Your people are in both of them.",brawl:"One good seat, and all of you want it. Take it to the top deck.",racer:"Three worlds, one road. Sahab wants shotgun.",ride:"Stay on the couch. I'm bringing the ride to you.",sort:"A whole library, and nothing's holding it down.",court:"All rise. The cat's in the big chair again.",rent:"A whole town, and every deed's blank. Bring cash.",heist:"I made you small. Making you quiet is on you.",lawn:"Whole street's asleep and walking. Grab a slipper.",rush:"The sun's asleep. I can't fix that with a wrench.",chairs:"Somebody set a table for nine. I didn't.",
  flaugin:"Red alert in the lounge. One of you is lying to me.",agenda:"Crew meeting. Everybody says it's about dinner. It isn't.",chess:"I can build a battlefield. You bring the nerve.",spades:"The grill's already lit on the Moon.",uno:"I found an old arcade cabinet. It bites.",copycat:"Planet Polly. Watch who repeats you.",taboo:"Say less down there. They fine you by the word.",wave:"This one's my own dream. Wipe your feet.",floor:"Forty floors up, and every roof is taken.",ladder:"Straight into the motherboard. One letter at a time.",buckets:"Four worlds, four gravities, one ball."};
function build(){
  if(box)return;box=mk("div","cpit");box.id="cpit";box.hidden=true;
  const seat=(who,c)=>`<div class="cpit-seat ${c}"><img src="${GN_EDITION.art("cockpit/"+who+".webp")}" alt="">${SEAT}</div>`;
  box.innerHTML=`${SHELL}<div class="cpit-badge">${TT}</div><div class="cpit-year"><div><time></time><span aria-hidden="true"><small>Year</small><b></b></span></div><p class="cpit-count"></p></div><img class="cpit-logo" src="logo.png" alt="Adventures with the Johnsons">
<div class="cpit-msgs"></div>
<div class="cpit-hud" aria-live="polite"><p class="cpit-eye"></p><h1 class="cpit-name"></h1><p class="cpit-place"></p><p class="cpit-desc"></p><p class="cpit-seats"></p></div>
<button class="cpit-sahab" type="button"><img src="${GN_EDITION.art("cockpit/sahab-loaf.webp")}" alt=""><span class="cpit-cat">Raise Sahab</span></button>
<div class="cpit-orb" aria-hidden="true"><i></i><i></i><i></i><b></b></div><p class="cpit-say" aria-live="off"></p>
${seat("ennis","l in")}${seat("coral","r in")}${seat("essence","l out")}${seat("eden","r out")}
<div class="cpit-desk"><div class="cpit-ways" role="group" aria-label="How do you want to play?"><button class="way story" type="button"><b>Story Mode</b><span></span></button><button class="way free" type="button"><b>Free Play</b><span>Pick any game and just play.</span></button></div><div class="cpit-reel"><button class="cpit-arrow" type="button" aria-label="Previous game">‹</button><div class="cpit-strip" role="listbox" aria-label="Games"></div><button class="cpit-arrow" type="button" aria-label="Next game">›</button></div>
<div class="cpit-go"><button class="btn-big" type="button"></button><button class="cpit-one" type="button">One-phone game</button></div><div class="cpit-links"></div></div>
<div class="cpit-shut a">${TT}</div><div class="cpit-shut b"></div><div class="cpit-dark"></div>
<div class="cpit-title"><img src="logo.png" alt=""><span>presents</span><b>Family Game Night</b></div><p class="cpit-cap" aria-live="polite"></p>
<div class="cpit-gate"><small>The League of Space and Time Travel Education Corps</small><b>The Banneker</b><button class="btn-big" type="button">Come aboard</button></div><button class="cpit-skip" type="button">Skip</button>`;
  document.body.append(box);today();
  ui={reel:$(".cpit-strip",box),go:$(".cpit-go .btn-big",box),one:$(".cpit-one",box),say:$(".cpit-say",box),cap:$(".cpit-cap",box),cat:$(".cpit-sahab img",box),year:$(".cpit-year b",box),gate:$(".cpit-gate",box),skip:$(".cpit-skip",box),msgs:$(".cpit-msgs",box)};
  list.forEach((d,i)=>{const b=mk("button","cpit-card"+(d.sim?" sim":""));b.type="button";b.setAttribute("role","option");b.innerHTML=`<img src="tiles/${d.id}.jpg" alt="" decoding="async"><span></span>`;b.lastChild.textContent=d.name;b.onclick=()=>i===at?launch():choose(i,true);ui.reel.append(b)});
  const [p,n]=box.querySelectorAll(".cpit-arrow");p.onclick=()=>choose(at-1,true);n.onclick=()=>choose(at+1,true);
  ui.go.onclick=()=>launch();ui.one.onclick=()=>launch(true);
  {const c=ui.cat.parentNode;if(window.GN_SAHAB){c.onclick=()=>GN_SAHAB.open();GN_SAHAB.tag(c)}else c.disabled=true}
  {const [s,f]=box.querySelectorAll(".way");s.onclick=()=>HOME().story();f.onclick=()=>HOME().set("free",true)}
  {const b=mk("button","free-only");b.type="button";b.textContent="Story or free play";b.onclick=()=>HOME().set("",true);$(".cpit-links",box).append(b)}
  [["tripBtn","3, 5 or 7 in a row"],["goJoin","Join with a PIN"],["boardBtn","Leaderboard"],["cupBtn","Long tournament"],["vaultBtn","Legacy Vault"],["leagueBtn","How it started"]].forEach(([id,s])=>{const o=document.getElementById(id);if(!o)return;const b=mk("button",id==="tripBtn"?"trip-link free-only":id==="leagueBtn"?"ways-only":"");b.type="button";b.textContent=s;b.onclick=()=>o.click();$(".cpit-links",box).append(b)});
  {const b=mk("button","ways-only");b.type="button";b.textContent="Watch the intro";b.onclick=()=>film(()=>b.focus({preventScroll:true}));$(".cpit-links",box).append(b)}
  GN_EDITION.trim(box);
  document.addEventListener("keydown",e=>{if(!shell()||covered()||busy||e.metaKey||e.ctrlKey||e.altKey)return;
    if(!free()){const w=[...box.querySelectorAll(".way")],i=w.indexOf(document.activeElement);if(e.key==="ArrowRight"||e.key==="ArrowLeft"){w[i===0?1:0].focus();e.preventDefault()}return}
    if(e.key==="ArrowRight")choose(at+1,true);else if(e.key==="ArrowLeft")choose(at-1,true);else if(e.key==="Enter"&&(document.activeElement===document.body||!document.activeElement))launch();else return;e.preventDefault()});
}
/* Story Mode or Free Play first (home.js); the games only come out for free play */
const HOME=()=>window.GN_HOME,free=()=>!HOME()||HOME().way()==="free";
function ways(go){if(!box)return;if(HOME())$(".way.story span",box).textContent=HOME().line();if(!dest)return;choose(at,false);if(go)(free()?ui.go:$(".way",box)).focus({preventScroll:true})}
let yearT=0;
/* today's date and the countdown, always there; and next to it the year of the place on the glass, when it has one */
let yearIs="Now",dayT=0;
function today(){
  const d=new Date(),t=box&&$(".cpit-year time",box),p=document.getElementById("homeDate"),say=o=>d.toLocaleDateString("en-US",Object.assign({day:"numeric",year:"numeric"},o));
  if(t){t.dateTime=d.toLocaleDateString("en-CA");t.textContent=say({weekday:"short",month:"short"})}if(p)p.textContent=say({weekday:"long",month:"long"});
  const l=window.GN_EDITION&&GN_EDITION.count?GN_EDITION.count():[];[box&&$(".cpit-count",box),document.getElementById("homeCount")].forEach(e=>{if(e){e.textContent=l.join(" · ");e.hidden=!l.length}});
  clearTimeout(dayT);dayT=setTimeout(today,Math.min(6e4,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d+50));
}
function year(s){clearInterval(yearT);yearIs=s;ui.year.parentNode.hidden=s==="Now";if(reduce||s==="Now"){ui.year.textContent=s;return}let n=0;yearT=setInterval(()=>{if(++n>13){clearInterval(yearT);ui.year.textContent=s}else ui.year.textContent=String(1700+Math.random()*1500|0)},55)}
function talk(s){clearInterval(talkT);ui.say.textContent=s}
function choose(i,by){
  i=(i+list.length)%list.length;const d=list[i],b=ui.reel.children[i];
  if(dest&&dest.d!==d){old={d:dest.d,k:0}}if(!dest||dest.d!==d)dest={d,k:0};
  at=i;idle=performance.now()+(by?26000:11000);
  [...ui.reel.children].forEach((c,k)=>{c.classList.toggle("on",k===i);c.setAttribute("aria-selected",String(k===i));c.tabIndex=k===i?0:-1});
  slide(b.offsetLeft-(ui.reel.clientWidth-b.offsetWidth)/2);
  const put=(q,s)=>{const e=$(q,box);e.textContent=s;e.hidden=!s};
  if(!free()){put(".cpit-eye","Welcome aboard the Banneker");put(".cpit-name","How are we playing tonight?");put(".cpit-place","");put(".cpit-desc","Story Mode is one episode with the whole family in it: the TV records it, and every phone can add its voice. Free Play is any game you want, for as long as you want.");put(".cpit-seats","")}
  else{put(".cpit-eye",(d.sim?"Morpheus can build this":"The Banneker flies here")+" · "+(i+1)+" of "+list.length);put(".cpit-name",d.name);put(".cpit-place",[d.place,d.when].filter(Boolean).join(" · "));put(".cpit-desc",d.desc);put(".cpit-seats",d.seats)}
  const hud=$(".cpit-hud",box),was=hud.dataset.k,now=free()?d.id:"ways";hud.dataset.k=now;if(was!==now){hud.classList.remove("in");void hud.offsetWidth;hud.classList.add("in")}
  ui.go.textContent=d.sim?"Step inside":"Fly there";ui.one.hidden=!d.one;talk(free()?LINES[d.id]||d.tag:"Story or free play? The engine's warm either way.");
  year((/\b(1[5-9]|2[0-9])\d\d\b/.exec(d.when)||[])[0]||"Now");
  if(by){FX.play("swoosh");nudge()}still();
}
let slT=0;function slide(to){cancelAnimationFrame(slT);const s=ui.reel,a=s.scrollLeft,t0=performance.now();if(reduce)return void(s.scrollLeft=to);(function f(n){const k=cl((n-t0)/450,0,1);s.scrollLeft=a+(to-a)*ease(k);if(k<1)slT=requestAnimationFrame(f)})(t0)}
/* a short burst of speed between places */
let nudT=0;function nudge(){if(busy)return;want=1.1;clearTimeout(nudT);nudT=setTimeout(()=>{if(!busy)want=.05},420);box.classList.remove("lean");void box.offsetWidth;box.classList.add("lean")}
const CAT=["loaf","sit","over","nap","loaf"];let catI=0;
const cat=k=>{ui.cat.src=GN_EDITION.art("cockpit/sahab-"+k+".webp");ui.cat.parentNode.dataset.pose=k};
setInterval(()=>{if(!shell()||busy||document.hidden||covered())return;const n=performance.now();if(n>passing){if(passing&&FX.rec)FX.rec(at%2?"ship-flyover":"meteor-pass",{vol:.22});passing=n+35000+Math.random()*40000}if(n>idle&&!reduce){choose(at+1,false);nudge();if(at%3===0)cat(CAT[++catI%CAT.length])}},700);
/* now and then something flies past the window */
let passing=0;
function launch(one){
  if(busy)return;const d=list[at],b=one?d.one:d.host;if(!b)return;
  if(reduce)return b.click();
  busy=true;want=2.6;box.classList.add("jump");cat("sit");FX.play("whoosh");if(FX.rec)FX.rec(["flyby","rocket-whoosh","ship-pass-by"][at%3],{vol:.6})||FX.rec("flyby",{vol:.6});if(SCORE&&SCORE.has("home"))SCORE.cue("home","transition");
  const t0=performance.now(),T=1500;(function f(n){zoom=cl((n-t0)/T,0,1);if(zoom<1)return requestAnimationFrame(f);flash=1;b.click();zoom=0;busy=false;want=.05;box.classList.remove("jump")})(t0);
}
/* something is playing over the cockpit: a film, a tutorial, a scene change */
const covered=()=>!!document.querySelector(".tut,.cine,.trans.go,.cpit-film,.trip,dialog[open]");
/* ---------- which screen is showing ---------- */
let screen="";
function layout(){
  const home=screen==="vHome",w=wide();if(w&&home)build();
  if(box){const was=box.hidden;box.hidden=!(w&&home)&&!playing;if(!box.hidden&&playing)dest=null;else if(!box.hidden&&!dest)choose(at,false);else if(was&&!box.hidden){idle=performance.now()+15000;if(dest)dest.k=.3;year(yearIs)}}
  document.body.classList.toggle("cpit-on",w&&home);if(home&&w)sync();
}
function view(id){screen=id;layout();run(playing||!document.body.classList.contains("in-world"));still()}
new MutationObserver(()=>{if(screen)run(playing||!document.body.classList.contains("in-world"))}).observe(document.body,{attributes:true,attributeFilter:["class"]});
function sync(){if(!box||!wide())return;if(window.GN_SAHAB)GN_SAHAB.tag(ui.cat.parentNode);if(HOME())$(".way.story span",box).textContent=HOME().line();const m=[...document.querySelectorAll("#vHome .resume")];ui.msgs.querySelectorAll(".resume").forEach(e=>{if(m.length)e.remove()});m.forEach(e=>ui.msgs.append(e));
  const n=document.getElementById("homeNote"),o=$(".cpit-note",ui.msgs);if(o)o.remove();if(n&&n.textContent)ui.msgs.append(mk("p","resume cpit-note",n.textContent))}
/* ---------- the title film: intro/adventures.mp4, drawn by tools/intro ---------- */
const FILM="intro/adventures.mp4?v=2",SAID=[[.9,6.2,"In a universe right next door to ours… one family never, ever, misses game night."],[36.1,39.2,"Strap in, y'all. And somebody hold the cat."]];
let reelV=null,filming=false;
function getFilm(){if(reelV&&reelV.getAttribute("src")!==GN_EDITION.film(FILM))reelV=null;if(!reelV){reelV=mk("video","");reelV.playsInline=true;reelV.preload="auto";reelV.src=GN_EDITION.film(FILM);reelV.setAttribute("aria-label","The title film for Adventures with the Johnsons")}return reelV}
/* done(true) when it ran or was skipped, done(false) when it couldn't start in time */
/* part: {from, to} in seconds, for the opening titles of an episode. Then the room goes on by itself, so nobody is told that somebody came aboard */
function film(done,part){
  if(filming)return;filming=true;const v=getFilm(),o=mk("div","cpit-film"),c=mk("p","cpit-cap"),s=mk("button","cpit-skip","Skip");s.type="button";c.setAttribute("aria-live","polite");
  let shown="",mark=-1,still=0,ran=false,wait=0;const sync=()=>{if(!part)document.dispatchEvent(new Event("gn:aboard"))};
  const end=ok=>{if(!filming)return;filming=false;clearInterval(wait);v.pause();v.volume=1;document.removeEventListener("keydown",key,true);if(v.error)reelV=null;o.classList.add("out");setTimeout(()=>o.remove(),ok?450:0);done(ok);sync()};
  const key=e=>{if(e.key==="Tab"||e.key==="f"||e.key==="F"||e.metaKey||e.ctrlKey)return;e.preventDefault();e.stopPropagation();if(e.repeat)return;end(true)};
  o.append(v,c,s);document.body.append(o);s.onclick=()=>end(true);document.addEventListener("keydown",key,true);s.focus({preventScroll:true});sync();
  v.onended=()=>end(true);v.muted=!FX.isOn();try{v.currentTime=part?part.from:0}catch(e){}if(part)v.volume=0;
  const p=v.play();if(p)p.catch(()=>{if(!filming)return;v.muted=true;v.play().catch(()=>end(false))});
  wait=setInterval(()=>{const t=v.currentTime,l=SAID.find(q=>t>=q[0]&&t<q[1]),w=l?l[2]:"";v.muted=!FX.isOn();
    if(w!==shown){shown=w;c.textContent=w;c.classList.toggle("in",!!w)}
    if(part&&mark>0&&t<part.from-1)return end(false);   // this browser can't jump into the film
    if(part){v.volume=Math.max(0,Math.min(1,(t-part.from)*2,(part.to-t)*2));if(t>=part.to)return end(true)}
    if(t>mark+.01){mark=t;still=0;ran=ran||t>(part?part.from:0)+.2}else if(++still>(ran?60:50)||v.error)end(ran)},120);
  return ()=>end(true);
}
/* an episode's opening titles: the adventures, the cat, and the name of the show. Gives the way to end it early, or nothing when a film is on already */
const titles=done=>film(done,{from:23.9,to:40.4});
/* ---------- the opening ---------- */
let playing=false;
const root=document.documentElement;
function intro(){
  if(!root.classList.contains("intro-on"))return;
  const drop=()=>{root.classList.remove("intro-on")};
  if(screen!=="vHome"||!g)return drop();
  if(!wide()||reduce)return short(drop);
  build();playing=true;layout();run(true);box.classList.add("off","shut","op");drop();
  const aboard=()=>document.dispatchEvent(new Event("gn:aboard"));if(SCORE)SCORE.prep("home");
  const T=[];let live=true;const say=s=>{ui.cap.textContent=s;ui.cap.classList.remove("in");void ui.cap.offsetWidth;ui.cap.classList.toggle("in",!!s)};
  const end=()=>{if(!live)return;live=false;T.forEach(clearTimeout);document.removeEventListener("keydown",key,true);say("");playing=false;earthAt=null;busy=false;want=.05;box.classList.remove("off","shut","op","jump","title","wake");box.classList.add("rise");ui.gate.remove();layout();dest=null;old=null;choose(0,false);ways(true);aboard()};
  const key=e=>{if(e.key==="Tab"||e.key==="f"||e.key==="F"||e.metaKey||e.ctrlKey)return;e.preventDefault();e.stopPropagation();if(ui.gate.hidden)end();else board()};
  const steps=[[0,()=>{box.classList.remove("off");box.classList.add("wake");FX.play("thud");if(!SCORE||!SCORE.playing())cue("boot")}],[500,()=>say("Morpheus online. Good to see you, Johnsons.")],
    [3300,()=>{earthAt={k:0,v:0};box.classList.remove("shut");FX.play("whoosh");say("That's home. And it needs answers we don't have yet.")}],[5200,()=>{earthAt.v=.2}],
    [7000,()=>{cat("over");say("So we go get them. Anywhere in space. Any year there is.")}],[9800,()=>{busy=true;want=2.6;box.classList.add("jump");cat("sit");cue("transition");FX.play("whoosh");say("Hold on to the cat.")}],
    [12600,()=>{want=.05;flash=1;say("");box.classList.remove("jump");box.classList.add("title");FX.play("slam");cue("intro")}],[16400,end]];
  function cue(n){if(SCORE&&SCORE.has("home")&&FX.isOn())SCORE.cue("home",n)}
  function board(){if(!live||ui.gate.hidden)return;ui.gate.hidden=true;FX.unlock&&FX.unlock();document.removeEventListener("keydown",key,true);if(!document.fullscreenElement&&root.requestFullscreen)root.requestFullscreen({navigationUI:"hide"}).catch(()=>{});
    film(ok=>{if(ok){box.classList.remove("off","shut");end();flash=1;return}document.addEventListener("keydown",key,true);aboard();ui.skip.focus({preventScroll:true});steps.forEach(([ms,f])=>T.push(setTimeout(()=>{if(live)f()},ms)))})}
  getFilm();want=.05;cat("nap");$(".btn-big",ui.gate).onclick=board;ui.skip.onclick=end;document.addEventListener("keydown",key,true);$(".btn-big",ui.gate).focus({preventScroll:true});
}
/* phones: the shutters open on the title, and that's it */
function short(drop){
  const b=mk("div","cpit-short",`<div class="cpit-shut a">${TT}</div><div class="cpit-shut b"></div><div class="cpit-title"><img src="logo.png" alt=""><span>presents</span><b>Family Game Night</b></div>`);b.setAttribute("aria-hidden","true");document.body.append(b);document.body.classList.add("cpit-hush");drop();
  let done=false;const end=()=>{if(done)return;done=true;document.body.classList.remove("cpit-hush");b.classList.add("out");want=.05;setTimeout(()=>b.remove(),500)};want=1.6;setTimeout(()=>b.classList.add("open"),60);setTimeout(()=>{want=.05},1500);setTimeout(end,reduce?1400:3200);b.onclick=end;
}
today();
return {today,view,sync,ways,intro,film,titles,filming:()=>filming,wide,busy:()=>busy||playing,playing:()=>playing,waiting:()=>playing&&!ui.gate.hidden,games:list,_:{state:()=>({at,speed,on,res,busy,zoom})}};
})();
