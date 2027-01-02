/* Run It Back: how the second set of parts looks (games/run-parts.js lays them, games/run-sim.js says where they are). Loaded on every screen, used only by games/run3d.js.
   make(k) gets the drawing kit. build(S,W,id) puts one stage's parts in the world, tick(S,dt) moves them, BOTS adds three kinds of bot.
   One rule: anything that hurts has red or orange on it and shows what it's about to do by its shape or its movement, not by colour alone. Nothing flashes. */
window.GN_RUNPARTS=(function(){
"use strict";
const SIM=window.GN_RUN,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* what hangs, what swings and what rises, in each world. Drops: [shape, colour]. Anything not named gets the first */
const DROP={yard:["box","#c98c54"],europa:["cone","#bff0ff"],cloud:["cone","#e8f6ff"],cay:["ball","#8a5a34"],polly:["ball","#7a4a2c"],sugar:["cone","#ff9ac8"],deep:["cone","#9ad8d0"],kesh:["box","#c98f5a"],juke:["ball","#8a6a9a"],io:["box","#5a4a52"],tock:["box","#d8a840"]},
  SWING={sugar:"#ff7ab0",tock:"#f0c050",polly:"#8a5a34",cay:"#c98a5a",europa:"#a8dcf0",cloud:"#8a7ac8",juke:"#7a5a8a"},
  RISE={io:["#ff6a1a","#ffe08a"],europa:["#2a8ad0","#dff8ff"],deep:["#1a7ab0","#c8fff4"],sugar:["#e85a9a","#ffe0f0"],juke:["#4a7a3a","#d8ff9a"],cloud:["#5a4a9a","#e0d8ff"],cay:["#1aa0b8","#e8fffa"],polly:["#3a9a5a","#e0ffb0"]};
function make(k){
  const {T,G,put,cube,grp,glow,canvasTex,reduce}=k;let keep,basic,world,l={};
  const shine=(c,o)=>keep(new T.MeshBasicMaterial({color:c,transparent:true,opacity:o==null?1:o,depthWrite:false,fog:false,side:T.DoubleSide}));
  /* pictures shared by every stage */
  const once={},tex=(n,w,h,fn)=>once[n]||(once[n]=new T.MeshBasicMaterial({map:canvasTex(w,h,fn),transparent:true,side:T.DoubleSide,fog:false}));
  const stripes=()=>tex("stripes",128,32,(g,w,h)=>{g.fillStyle="#ffcf3a";g.fillRect(0,0,w,h);g.fillStyle="#1c1626";for(let i=-1;i<5;i++){g.beginPath();g.moveTo(i*32,h);g.lineTo(i*32+16,h);g.lineTo(i*32+40,0);g.lineTo(i*32+24,0);g.fill()}});
  const blade=()=>tex("blade",256,256,g=>{g.translate(128,128);g.fillStyle="#1c1626";g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU;g.lineTo(Math.cos(a)*126,Math.sin(a)*126);g.lineTo(Math.cos(a+.34)*96,Math.sin(a+.34)*96)}g.fill();g.fillStyle="#dfe5f4";g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU;g.lineTo(Math.cos(a)*112,Math.sin(a)*112);g.lineTo(Math.cos(a+.34)*88,Math.sin(a+.34)*88)}g.fill();g.fillStyle="#ff5a4a";g.beginPath();g.arc(0,0,44,0,TAU);g.fill();g.fillStyle="#1c1626";g.beginPath();g.arc(0,0,16,0,TAU);g.fill();g.strokeStyle="#9aa4c0";g.lineWidth=5;for(let i=0;i<5;i++){const a=i/5*TAU;g.beginPath();g.moveTo(Math.cos(a)*52,Math.sin(a)*52);g.lineTo(Math.cos(a+.3)*80,Math.sin(a+.3)*80);g.stroke()}});
  const record=()=>tex("record",512,512,g=>{g.translate(256,256);const c=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};c(255,"#ff5a3a");c(246,"#15111e");for(let r=236;r>112;r-=9){g.strokeStyle=r%2?"#3a3350":"#262038";g.lineWidth=2.5;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
    g.fillStyle="rgba(255,255,255,.13)";[.4,.4+Math.PI].forEach(a=>{g.beginPath();g.moveTo(0,0);g.arc(0,0,242,a,a+.42);g.fill()});c(104,"#c8211a");c(97,"#ffd23a");g.fillStyle="#15130e";g.textAlign="center";g.font='900 34px "Bowlby One","Arial Black",sans-serif';g.fillText("MANE",0,-34);g.fillText("FRAME",0,62);c(14,"#15111e")});
  const tape=()=>tex("tape",256,168,(g,w,h)=>{g.fillStyle="#15130e";g.beginPath();g.roundRect(0,0,w,h,22);g.fill();const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,"#fff3b0");q.addColorStop(.5,"#ffc933");q.addColorStop(1,"#e0902a");g.fillStyle=q;g.beginPath();g.roundRect(8,8,w-16,h-16,16);g.fill();g.fillStyle="#fffbe8";g.beginPath();g.roundRect(26,24,w-52,84,10);g.fill();g.fillStyle="#15130e";g.beginPath();g.roundRect(54,48,w-108,44,22);g.fill();[88,168].forEach(x=>{g.fillStyle="#fffbe8";g.beginPath();g.arc(x,70,15,0,TAU);g.fill();g.fillStyle="#15130e";for(let i=0;i<3;i++){const a=i/3*TAU;g.beginPath();g.arc(x+Math.cos(a)*9,70+Math.sin(a)*9,4,0,TAU);g.fill()}});g.beginPath();g.moveTo(70,h-8);g.lineTo(82,122);g.lineTo(174,122);g.lineTo(186,h-8);g.fill()});
  const sheet=(g,w,h,m,x,y,z)=>put(g,G("Plane",1,1),m,x,y,z,null,[w,h,1]);
  const line=(g,x,y,z,h,c)=>cube(g,.1,h,.1,basic(c),x,y,z);
  function door(x,y,c){const g=grp(world,x,y,0);cube(g,.9,8.4,3.4,basic("#2a2340"),0,4.2,0);sheet(g,.9,8.4,basic(c),0,4.2,1.72);for(let i=0;i<4;i++)sheet(g,.9,.34,stripes(),0,.8+i*2.2,1.75);cube(g,1.3,.3,3.7,basic("#171226"),0,8.5,0);return g}
  function build(S,W,id,o){
    keep=o.keep;basic=o.basic;world=o.world;const L=S.L;l={traps:[],drips:[],doors:[],rooms:[],chases:[],climbs:[],tapes:[],turn:[],id};
    L.solids.forEach(s=>{if(s.k!=="slab")return;cube(world,s.w,.7,3.8,basic(W.face),s.x+s.w/2,s.y-.42,0);cube(world,s.w,.2,4,basic(W.top),s.x+s.w/2,s.y-.1,0);cube(world,s.w,.12,.06,basic(W.edge),s.x+s.w/2,s.y-.06,2.03);cube(world,s.w,.07,.06,basic("#120c1e"),s.x+s.w/2,s.y-.76,1.93);for(let x=s.x+.8;x<s.x+s.w;x+=2.6)cube(world,.14,.44,.05,basic("#120c1e"),x,s.y-.46,1.93)});
    L.traps.forEach(q=>{const g=grp(world,q.x,q.y,0);
      if(q.k==="press"){const h=q.h<4.3?.9:1.6,head=grp(g,0,0,0);cube(head,2.2,h,2.5,basic("#454058"),0,h/2,0);sheet(head,2.2,.42,stripes(),0,.34,1.27);cube(head,2.3,.16,2.6,basic("#ff5a4a"),0,.08,0);[-.8,-.27,.27,.8].forEach(x=>put(head,G("Cone",.25,.34,4),basic("#dfe5f4"),x,-.12,.9,[Math.PI,.78,0]));if(q.h>=4.3)cube(head,.5,9,.5,basic("#8a90a8"),0,h+4.5,0);
        const ring=put(g,G("Ring",.86,1,28),shine("#ff3a4a",.8),0,.06,0,[-Math.PI/2,0,0]);l.traps.push({q,head,ring})}
      else if(q.k==="gun"){const b=grp(g,0,0,-.2);cube(b,.5,q.y-o.ground(q.x,q.y)+.3,.5,basic("#454058"),0,-(q.y-o.ground(q.x,q.y))/2,-.6);put(b,G("Sphere",.55,16,12),basic("#3a3358"),0,0,0);const c=put(b,G("Cylinder",.3,.36,1,14),basic("#ff5a4a"),q.dir*.6,0,.1,[0,0,Math.PI/2]);put(b,G("Cylinder",.2,.2,.05,14),basic("#15111e"),q.dir*1.11,0,.1,[0,0,Math.PI/2]);
        const n=Math.ceil(q.len/(q.v*q.T))+1,shots=[];for(let i=0;i<n;i++)shots.push(shot(g));l.traps.push({q,barrel:c,shots})}
      else if(q.k==="swing"){const a=grp(g,0,0,0),c=SWING[id]||"#5a6a9a";cube(g,1.4,.3,.6,basic("#2a2340"),0,0,-.5);cube(a,.11,q.r,.11,basic("#dfe5f4"),0,-q.r/2,0);const b=grp(a,0,-q.r,0);put(b,G("Sphere",.74,20,14),basic(c),0,0,0);put(b,G("Torus",.75,.09,8,28),basic("#ff5a4a"),0,0,0);put(b,G("Torus",.75,.05,8,28),basic("#15111e"),0,0,0,[0,Math.PI/2,0]);for(let i=0;i<8;i++){const u=i/8*TAU;put(b,G("Cone",.15,.34,6),basic("#dfe5f4"),Math.cos(u)*.86,Math.sin(u)*.86,0,[0,0,u-Math.PI/2])}l.traps.push({q,arm:a})}
      else{const len=Math.hypot(q.ax,q.ay);if(len>.5)cube(g,len+.5,.14,.1,basic("#2a2340"),q.ax/2,q.ay/2,-.35,[0,0,Math.atan2(q.ay,q.ax)]);const b=sheet(g,1.75,1.75,blade(),0,0,.25);l.traps.push({q,blade:b})}});
    const d=DROP[id]||["box","#8a8aa0"];
    L.drips.forEach(q=>{const g=grp(world,q.x,q.y,0);line(g,0,4.4,0,8,"#2a2340");const b=grp(g,0,0,0);if(d[0]==="cone")put(b,G("Cone",.52,1.5,8),basic(d[1]),0,0,0,[Math.PI,0,0]);else if(d[0]==="ball"){put(b,G("Sphere",.56,16,12),basic(d[1]),0,0,0);put(b,G("Torus",.57,.05,6,24),basic("#15111e"),0,0,0)}else{cube(b,1,.9,.9,basic(d[1]),0,0,0);cube(b,1.04,.12,.94,basic("#15111e"),0,0,0)}put(b,G("Torus",.3,.06,6,18),basic("#ff5a4a"),0,.62,0,[Math.PI/2,0,0]);l.drips.push({b,ring:put(g,G("Ring",.5,.64,24),shine("#ff3a4a",.8),0,q.fy-q.y+.06,0,[-Math.PI/2,0,0])})});
    L.doors.forEach(q=>{const g=door(q.x,q.y,"#5a4a8a"),lamps=q.lamps.map(p=>{const h=grp(world,p.x,p.y,-.5);cube(h,.12,1.9,.12,basic("#8a90a8"),0,.95,0);const m=keep(new T.MeshBasicMaterial({color:"#6a6a80",fog:false})),b=put(h,G("Sphere",.42,18,12),m,0,2.1,0),r=put(h,G("Torus",.6,.07,8,30),keep(new T.MeshBasicMaterial({color:"#ffffff",fog:false})),0,2.1,0),base=put(h,G("Cylinder",.95,.95,.1,24),keep(new T.MeshBasicMaterial({color:"#ffffff",fog:false,transparent:true,opacity:.7})),0,.05,.5);return {m,b,r,base}});/* the same lamps again on the door itself, so it says how many are still out */
      const dots=lamps.map((_,i)=>{const m=keep(new T.MeshBasicMaterial({color:"#1c1626",fog:false})),z=(i-(lamps.length-1)/2)*.95;cube(g,.16,.9,.9,basic("#fff3d6"),-.5,2.6,z);const b=cube(g,.2,.66,.66,m,-.52,2.6,z),f=cube(g,.5,.34,.1,m,(i-(lamps.length-1)/2)*.01,1.9+i*.55,1.8);cube(g,.66,.48,.06,basic("#fff3d6"),0,1.9+i*.55,1.76);return m});l.doors.push({g,lamps,dots,u:0})});
    L.rooms.forEach(q=>{l.rooms.push([q.a,q.b].map(x=>{const g=door(x,q.y,"#a83a4a");g.position.y=q.y+10;g.visible=false;return g}))});
    L.chases.forEach(()=>{const g=grp(world);sheet(g,11,11,record(),0,0,.3);put(g,G("Cylinder",5.5,5.5,1.2,48),basic("#15111e"),0,0,-.5,[Math.PI/2,0,0]);g.visible=false;l.chases.push({g,y:0})});
    L.climbs.forEach(q=>{if(!q.v){l.climbs.push(null);return}const c=RISE[id]||["#e8502a","#ffe0a0"],g=grp(world,(q.a+q.b)/2-1.5,0,0),w=q.b-q.a+9;cube(g,w,18,4.6,shine(c[0],.86),0,-9,.3);const lip=[];for(let i=0;i<16;i++)lip.push(put(g,G("Sphere",.55,10,8),shine(c[1],.9),-w/2+(i+.5)*w/16,0,2.3,null,[1.3,.34,.4]));g.visible=false;l.climbs.push({g,lip})});
    L.tapes.forEach(()=>{const g=grp(world);sheet(g,1.35,.9,tape(),0,0,0);const h=sheet(g,2.5,2.5,shine("#ffe27a",.3),0,0,-.1);h.geometry=G("Circle",.5,28);l.tapes.push({g,h})});
    /* the wheel's hub and arms, and a vine for every swinging step */
    S.movers.forEach((m,i)=>{if(m.r){if(!m.ph)put(world,G("Cylinder",.55,.55,.5,20),basic(W.edge),m.cx,m.cy,-1.7,[Math.PI/2,0,0]);const a=cube(world,m.r,.16,.16,basic(W.face),0,0,-1.7);l.turn.push({m,i,a})}else if(m.rx){const a=cube(world,.13,7,.13,basic(id==="polly"?"#4a8a3a":"#dfe5f4"),0,0,-.9);l.turn.push({m,i,a,vine:1})}});
  }
  function shot(g){const q=grp(g);put(q,G("Sphere",.27,14,10),glow("#ff8a3a"),0,0,0);put(q,G("Torus",.28,.06,6,20),glow("#1c1020"),0,0,0);put(q,G("Cone",.2,.6,8),glow("#ffe08a"),0,0,-.05,[0,0,Math.PI/2]);return q}
  const moving=(o,x)=>Math.abs(o.x-x)<30;
  function tick(S,dt){
    const t=S.t,x=S.cam.x;
    l.traps.forEach(o=>{const q=o.q;if(!moving(q,x))return;
      if(o.head){o.head.position.y=SIM.pressAt(q,t);o.ring.visible=SIM.pressSoon(q,t);o.ring.scale.setScalar(1.15)}
      else if(o.shots){const a=SIM.shotsAt(q,t);o.shots.forEach((s,i)=>{s.visible=a[i]!=null;if(a[i]!=null){s.position.set(q.dir*a[i],0,0);s.scale.x=q.dir>0?-1:1}});o.barrel.scale.y=a.length&&a[0]<1?.75:1}
      else if(o.arm){const [a,b]=SIM.swingAt(q,t);o.arm.rotation.z=Math.atan2(a-q.x,q.y-b)}
      else{const [a,b]=SIM.sawAt(q,t);o.blade.position.set(a-q.x,b-q.y,.25);o.blade.rotation.z=-t*9}});
    S.drips.forEach((q,i)=>{const o=l.drips[i];if(!moving(q,x))return;const y=SIM.dripY(q,q.t),down=y<=q.fy;o.b.visible=!down;o.b.position.set(q.t>0&&q.t<SIM.SHAKE&&!reduce?Math.sin(t*55)*.09:0,y-q.y,0);o.ring.visible=q.t>0&&!down;if(q.t>3.6)o.b.visible=true,o.b.position.y=(4.5-q.t)*3});
    S.doors.forEach((q,i)=>{const o=l.doors[i];o.u=mix(o.u,q.open?1:0,Math.min(1,dt*4));o.g.position.y=q.y+o.u*9.5;o.g.visible=o.u<.97;o.lamps.forEach((a,j)=>{const lit=q.open?1:q.lamps[j].t,low=!q.open&&q.hold&&lit>0&&lit<3;a.m.color.set(lit?"#7dff8a":"#1c1626");o.dots[j].color.set(lit?"#7dff8a":"#1c1626");a.b.scale.setScalar(lit?1.15:.95);a.base.material.color.set(lit?"#7dff8a":"#ff9a3a");a.r.material.color.set(lit?"#ffffff":"#ff9a3a");a.r.scale.setScalar(lit?low?1+Math.sin(t*6)*.14:1:1.1+(reduce?0:Math.sin(t*3)*.1));a.base.scale.y=lit?.4:1})});
    S.rooms.forEach((q,i)=>l.rooms[i].forEach(g=>{const to=q.on?q.y:q.y+10;g.position.y=mix(g.position.y,to,Math.min(1,dt*(q.on?14:5)));g.visible=g.position.y<q.y+9.6}));
    S.chases.forEach((q,i)=>{const o=l.chases[i],c=q.at-2.7;o.g.visible=!!q.on;if(!q.on)return;const f=S.L.solids.filter(s=>s.k!=="slab"&&c+2>s.x&&c<s.x+s.w).map(s=>s.y),y=f.length?Math.max(...f):o.y;o.y=Math.abs(y-o.y)>8?y:mix(o.y,y,Math.min(1,dt*7));o.g.position.set(c,o.y+5.5+(reduce?0:Math.abs(Math.sin(t*9))*.12),-.6);o.g.rotation.z=-c/5.5});
    S.climbs.forEach((q,i)=>{const o=l.climbs[i];if(!o)return;o.g.visible=!!q.on;if(q.on){o.g.position.y=q.lv;o.lip.forEach((b,j)=>{b.position.y=Math.sin(t*3+j*1.3)*.16})}});
    S.tapes.forEach((q,i)=>{const o=l.tapes[i];o.g.visible=!q.by;if(q.by)return;o.g.position.set(q.x,q.y+Math.sin(t*2.4+i)*.14,.3);o.g.rotation.y=reduce?0:Math.sin(t*1.5)*.6;o.h.scale.setScalar(2.5+Math.sin(t*2.4)*.25)});
    l.turn.forEach(o=>{const m=S.movers[o.i],cx=m.x+m.w/2;if(o.vine){const top=m.y0+8.5,dx=m.x0+m.w/2-cx,h=Math.hypot(dx,top-m.y);o.a.position.set(cx+dx/2,(m.y+top)/2,-.9);o.a.rotation.z=-Math.atan2(dx,top-m.y);o.a.scale.y=h}else{o.a.position.set((cx+m.cx)/2,(m.y+m.cy)/2-.2,-1.7);o.a.rotation.z=Math.atan2(m.y-m.cy,cx-m.cx)}});
  }
  /* three more bots: Dot's drawings with something added, so each can be told apart by its outline */
  const BOTS={
    dash(g){[-1,1].forEach(s=>put(g,G("Cone",.15,.55,8),glow("#fff0d0"),s*.42,1.28,.3,[0,0,-s*.5]));g.userData.tint="#ff8f7a"},
    tank(g){const h=grp(g);put(h,G("Sphere",.82,18,10,0,TAU,0,Math.PI/2),glow("#8a93b4"),0,.98,.05,null,[1,.72,.9]);put(h,G("Torus",.8,.09,8,28),glow("#3a3f58"),0,1,.05,[Math.PI/2,0,0]);[-.5,0,.5].forEach(x=>put(h,G("Sphere",.09,8,6),glow("#dfe5f4"),x,1.2,.72));g.userData.hat=h;g.userData.tint="#d8dcf0"},
    gun(g){const b=grp(g,0,.55,.35);put(b,G("Cylinder",.2,.26,.95,14),glow("#ff5a4a"),.5,0,0,[0,0,Math.PI/2]);put(b,G("Cylinder",.14,.14,.04,14),glow("#15111e"),.99,0,0,[0,0,Math.PI/2]);g.userData.gun=b;g.userData.tint="#8fd8d0"}
  };
  /* after run3d has put a bot in its place */
  function bot(b,g,S){const u=g.userData;if(b.wait>0){const s=clamp(1-b.wait,.05,1);g.scale.setScalar(s);return}if(b.room||b.k==="tank")g.scale.setScalar(1);if(u.gun)u.gun.rotation.y=b.v<0?Math.PI:0;if(u.hat)u.hat.visible=b.hp>1;if(b.k==="dash"&&b.c>0&&!reduce)g.position.x+=Math.sin(S.t*50)*.07}
  return {build,tick,bot,shot,BOTS};
}
return {make};
})();
