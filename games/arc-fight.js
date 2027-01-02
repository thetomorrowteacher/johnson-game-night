/* Take It Outside: a side-scrolling street fight against robots that lost their manners. Walk right, clear each block, and meet the one who started it.
   x is along the street, z is how far down the street towards you (0 to 230), h is how high off the ground. About three minutes. */
(function(){
"use strict";
const A=window.GN_ARC,{clamp}=A,ZMAX=230,ROOM=1500;
const BOARDS=[
  {id:"beale",name:"Beale Street, Floating",say:"Somebody unplugged the band. Go ask about it.",plate:"p-beale",ground:"bluff",tint:"#4a2438",boss:"lag",bossName:"Big Lag"},
  {id:"lagos",name:"Lagos Waterfront",say:"Rush hour, and nobody's moving.",plate:"p-neon",ground:"train",tint:"#1c2a5a",boss:"danfo",bossName:"Danfo Prime"},
  {id:"yard",name:"The Ring Yard",say:"Everything here used to be something else.",plate:"p-yard",ground:"yard",tint:"#3a2a3a",boss:"clamp",bossName:"Big Clamp"}];
/* hp, how fast, how far it reaches, how long it winds up, and how long it rests */
const FOES={
  crawl:{hp:34,v:165,reach:112,wind:.5,rest:1.2,pts:100,size:165},
  fly:{hp:22,v:240,reach:120,wind:.55,rest:1.5,pts:120,size:150,air:70},
  roll:{hp:32,v:190,reach:430,wind:.75,rest:1.6,pts:150,size:165,dash:760},
  shell:{hp:62,v:95,reach:120,wind:.7,rest:1.5,pts:200,size:180,tough:1}};
function make(o){
  const S=A.crew(Object.assign({hearts:4},o)),B=BOARDS[S.board%BOARDS.length],hard=S.board,n=S.n,R=S.rnd;
  Object.assign(S,{cab:"fight",B,foes:[],items:[],boxes:[],rings:[],cam:0,room:0,rooms:4,ZMAX,locked:false,wave:0,go:0,boss:null,ids:0,L:ROOM*3+1600});
  const place=(p,x)=>{p.x=x;p.z=40+(p.i%3)*70;p.h=0;p.vh=0;p.act=null;p.stun=0;p.combo=0;p.face=1;p.y=620};
  S.on().forEach((p,i)=>place(p,220+i*70));
  S.enter=p=>{place(p,S.cam+260+p.i*40);p.h=500;S.rings.push({x:p.x,z:p.z,t:0,r:220});S.foes.forEach(e=>{if(Math.abs(e.x-p.x)<230)knock(e,Math.sign(e.x-p.x)||1,.6)})};
  for(let r=0;r<3;r++)for(let k=0;k<2;k++)S.boxes.push({x:r*ROOM+620+k*520+R()*160,z:R()<.5?6:210,hp:1,k:k===0?(r%2?"heart":"disc"):"heart"});
  const spawn=(k,side,i)=>{const f=FOES[k];S.foes.push({id:++S.ids,k,f,x:side>0?S.cam+1720+i*90:S.cam-120-i*90,z:20+R()*190,h:f.air||0,vx:0,hp:f.hp*(1+hard*.18),max:f.hp*(1+hard*.18),st:"walk",t:0,face:-side,rest:.5+R()*1.4,flash:0,stun:0,down:0,look:Math.floor(R()*3)})};
  const MIX=[["crawl","crawl","fly"],["crawl","roll","fly","crawl"],["shell","crawl","roll","fly"]];
  function wave(){const l=MIX[Math.min(2,S.room)],m=2+Math.ceil(n*1.2)+S.wave+(hard>1?1:0);for(let i=0;i<Math.min(11,m);i++)spawn(l[(i+S.wave)%l.length],(i+S.wave)%3===2?-1:1,i>>1);S.wave++}
  function boss(){const hp=(340+n*330)*(1+hard*.2);S.boss={boss:1,id:B.boss,x:S.cam+1900,z:110,h:0,hp,max:hp,m:"in",t:0,face:-1,flash:0,k:0};S.add("boss",0,0,null,B.bossName)}
  const knock=(e,dir,pow)=>{if(e.boss)return;e.st="fall";e.t=0;e.vx=dir*(420*pow);e.vh=360*pow+120;e.token=0};
  function damage(e,p,d,dir,big){
    if(e.dead||e.m==="dead"||e.m==="in")return;const tired=e.boss&&e.m==="tired";d*=tired?1.6:1;e.hp-=d;e.flash=.1;S.stop=Math.max(S.stop,big?.07:.03);S.points(p,Math.round(d));S.charge(p,big?.05:.035);
    S.add(big?"smack":"hit",(e.x+p.x)/2,620+e.z-95-(e.h||0),p.pid);
    if(e.boss){if(e.hp<=0){e.m="dead";e.t=0;S.foes.forEach(f=>{f.dead=1;S.add("pop",f.x,620+f.z-60)});S.add("bossdown",e.x,620+e.z-150);S.shake=.6;S.points(p,500);S.end(true)}return}
    if(e.hp<=0){e.dead=1;p.beat++;S.points(p,e.f.pts);S.add("pop",e.x,620+e.z-70-e.h,p.pid,e.f.pts);if(R()<.12)S.items.push({k:"heart",x:e.x,z:e.z,t:0})}
    else if(big)knock(e,dir,.8);else if(!e.f.tough){e.stun=.32;e.token=0;if(e.st!=="fall"){e.st="walk";e.rest=Math.max(e.rest,.4)}e.x+=dir*14}
  }
  const each=(p,reach,deep,fn)=>{[...S.foes,...(S.boss?[S.boss]:[])].forEach(e=>{const dx=(e.x-p.x)*p.face,wide=e.boss?95:0;if(!e.dead&&e.st!=="fall"&&dx>-46-wide&&dx<reach+wide&&Math.abs(e.z-p.z)<deep+(e.boss?26:0)&&Math.abs((e.h||0)-p.h)<150)fn(e)});
    S.boxes.forEach(b=>{if(b.hp>0&&(b.x-p.x)*p.face>-50&&(b.x-p.x)*p.face<reach&&Math.abs(b.z-p.z)<deep+14){b.hp=0;S.add("box",b.x,620+b.z-40,p.pid);S.items.push({k:b.k,x:b.x,z:b.z,t:0})}})};
  /* [how long, when it lands, how far, damage, big] */
  const HITS=[[.25,.08,150,9,0],[.25,.08,150,9,0],[.42,.15,172,18,1]];
  function hero(p,dt){
    const i=p.in,busy=p.act;p.stun=Math.max(0,p.stun-dt);p.wait=Math.max(0,(p.wait||0)-dt);if(p.wait<=0&&!busy)p.combo=0;
    if(p.h>0||p.vh>0){p.vh-=2300*dt;p.h=Math.max(0,p.h+p.vh*dt);if(p.h<=0){p.vh=0;S.add("land",p.x,620+p.z);if(p.act&&p.act.k==="air")p.act=null}}
    if(busy){busy.t+=dt;
      if(busy.k==="hit"){const h=HITS[busy.n];if(!busy.done&&busy.t>=h[1]){busy.done=1;let any=0;each(p,h[2],50,e=>{any=1;damage(e,p,h[3],p.face,h[4])});if(!any)S.add("swing",p.x,p.z)}if(busy.t>=h[0]){p.act=null;p.wait=.38;p.combo=(busy.n+1)%3}}
      else if(busy.k==="air"){each(p,130,60,e=>{if(!busy.got[e.id||"b"]){busy.got[e.id||"b"]=1;damage(e,p,15,p.face,1)}})}
      else if(busy.k==="super"){p.inv=Math.max(p.inv,.3);if(!busy.done&&busy.t>.28){busy.done=1;S.rings.push({x:p.x,z:p.z,t:0,r:430,c:1});S.shake=.4;S.add("super",p.x,620+p.z-80,p.pid);[...S.foes,...(S.boss?[S.boss]:[])].forEach(e=>{if(Math.abs(e.x-p.x)<430)damage(e,p,e.boss?70:46,Math.sign(e.x-p.x)||1,1)})}if(busy.t>.75)p.act=null}
    }
    const free=p.stun<=0&&(!p.act||p.act.k==="air"),k=p.stun>0?0:p.act&&p.act.k!=="air"?.12:1,vx=i.x*345*k,vz=-i.y*240*k;
    if(free&&!p.act&&Math.abs(i.x)>.15)p.face=i.x>0?1:-1;p.vx=vx;p.vz=vz;p.x+=vx*dt;p.z=clamp(p.z+vz*dt,0,ZMAX);p.run+=Math.hypot(vx,vz)*dt;p.y=620+p.z;
    p.x=clamp(p.x,S.cam+50,S.cam+(S.locked||S.go?1550:1500));
    if(p.stun>0||S.over)return;
    if(p.mt>=1&&!p.act&&S.tap(p,"s")){p.mt=0;p.act={k:"super",t:0};S.add("charge",p.x,p.y,p.pid);return}
    if(p.h<=0&&!p.act&&S.tap(p,"j")){p.vh=800;p.h=1;S.add("jump",p.x,p.y,p.pid)}
    if(p.h>0&&!p.act&&S.tap(p,"a")){p.act={k:"air",t:0,got:{}};S.add("swing",p.x,p.z)}
    else if(p.h<=0&&!p.act&&S.tap(p,"a"))p.act={k:"hit",n:p.combo,t:0};
  }
  const strike=(e,p,x)=>{if(p.inv<=0&&S.hurt(p,p.x,p.y-90-p.h)){p.act=null;p.stun=.42;p.x=clamp(p.x+Math.sign(p.x-x||1)*50,S.cam+50,S.cam+1550)}};
  function foe(e,dt){
    const f=e.f;e.t+=dt;e.flash=Math.max(0,e.flash-dt);
    if(e.st==="fall"){e.x+=e.vx*dt;e.vh-=1500*dt;e.h=Math.max(0,e.h+e.vh*dt);e.x=clamp(e.x,S.cam+40,S.cam+1560);if(e.h<=0){e.vx*=1-dt*8;if(e.t>1.05){e.st="walk";e.rest=.5;e.h=0}}return}
    if(f.air)e.h+=((e.st==="hit"?20:f.air+Math.sin(e.t*3)*14)-e.h)*Math.min(1,dt*9);
    if(e.stun>0){e.stun-=dt;return}
    const p=e.at&&e.at.st==="on"?e.at:(e.at=S.on().sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[Math.floor(R()*Math.min(2,S.on().length))]);if(!p||S.over)return;
    const dx=p.x-e.x,dz=p.z-e.z,side=dx>0?-1:1;
    if(e.st==="walk"){
      e.rest-=dt;e.face=dx>0?1:-1;const ready=e.rest<=0&&(e.token||S.foes.filter(q=>q.token).length<1+Math.ceil(n*.7));if(ready)e.token=1;
      const gap=ready?f.reach*.72:230+(e.id%4)*46,tx=clamp(p.x+side*gap,S.cam+45,S.cam+1555),tz=ready?p.z:clamp(p.z+((e.id%5)-2)*46,0,ZMAX),mx=clamp((tx-e.x)/30,-1,1),mz=clamp((tz-e.z)/24,-1,1);
      e.vx=mx*f.v*(1+hard*.07);e.x+=e.vx*dt;e.z=clamp(e.z+mz*f.v*.7*dt,0,ZMAX);
      if(ready&&Math.abs(dx)<f.reach&&Math.abs(dz)<30&&Math.abs(e.x-S.cam-800)<810){e.st="wind";e.t=0;S.add("wind",e.x,620+e.z-120)}
      if(ready&&e.rest<-5){e.token=0;e.rest=1;e.at=null}
    }else if(e.st==="wind"){e.vx=0;if(e.t>=f.wind){e.st="hit";e.t=0;e.got={}}}
    else if(e.st==="hit"){
      if(f.dash){e.x=clamp(e.x+e.face*f.dash*dt,S.cam+30,S.cam+1570)}else e.x+=e.face*120*dt;const long=f.dash?.62:.2;
      S.on().forEach(q=>{if(!e.got[q.pid]&&Math.abs(q.x-e.x-e.face*(f.dash?0:55))<(f.dash?70:80)&&Math.abs(q.z-e.z)<36&&q.h<70+(f.air?60:0)){e.got[q.pid]=1;strike(e,q,e.x)}});
      if(e.t>=long){e.st="walk";e.t=0;e.token=0;e.rest=f.rest*(.8+R()*.8)*(1-hard*.12);e.at=null}
    }
  }
  function bossStep(b,dt){
    b.t+=dt;b.flash=Math.max(0,b.flash-dt);const low=b.hp<b.max*.5,p=b.at&&b.at.st==="on"?b.at:(b.at=S.any()),a0=S.cam+150,a1=S.cam+1450;if(b.m==="dead")return;
    if(b.m==="in"){b.x+=(S.cam+1230-b.x)*Math.min(1,dt*2.2);if(b.t>1.6){b.m="walk";b.t=0}return}
    if(!p)return;const dx=p.x-b.x;
    if(b.m==="walk"){b.face=dx>0?1:-1;const tx=p.x-b.face*170;b.x+=clamp((tx-b.x)/40,-1,1)*(low?190:145)*dt;b.z+=clamp((p.z-b.z)/20,-1,1)*110*dt;b.move=1;if(b.t>(low?1.2:1.8)){b.t=0;b.m=["slam","charge","slam","call"][b.k++%4];b.done=0;b.got={};if(b.m==="charge")b.face=b.x>S.cam+800?-1:1;S.add("wind",b.x,620+b.z-200)}return}
    b.move=0;
    /* stands still, then hits the ground: get out of the ring or jump */
    if(b.m==="slam"){b.warn=[b.x+b.face*150,b.z,215];if(b.t>.95&&!b.done){b.done=1;S.shake=.45;S.add("slam",b.warn[0],620+b.z);S.rings.push({x:b.warn[0],z:b.z,t:0,r:215});S.on().forEach(q=>{if(q.h<40&&Math.hypot(q.x-b.warn[0],(q.z-b.z)*1.6)<215)strike(b,q,b.x)})}if(b.t>.95)b.warn=null;if(b.t>1.2){b.m="tired";b.t=0}return}
    if(b.m==="charge"){b.lane=b.t<.9;if(b.t>=.9){b.x+=b.face*920*dt;S.on().forEach(q=>{if(!b.got[q.pid]&&Math.abs(q.x-b.x)<120&&Math.abs(q.z-b.z)<58&&q.h<90){b.got[q.pid]=1;strike(b,q,b.x)}});if(b.x<a0||b.x>a1){b.x=clamp(b.x,a0,a1);b.lane=0;b.m="tired";b.t=0;S.shake=.35;S.add("slam",b.x,620+b.z)}}return}
    if(b.m==="call"){if(!b.done){b.done=1;const m=1+Math.ceil(n/2);for(let i=0;i<m;i++)spawn(["crawl","fly","roll"][(i+b.k)%3],i%2?-1:1,i>>1);S.add("call",b.x,620+b.z)}if(b.t>1){b.m="walk";b.t=0}return}
    if(b.m==="tired"&&b.t>(low?1.5:2)){b.m="walk";b.t=0;b.at=null}
  }
  S.step=dt=>{
    if(S.stop>0){S.stop-=dt;S.t+=dt*.2;return}
    S.t+=dt;S.shake=Math.max(0,S.shake-dt);S.people(dt);const l=S.on();l.forEach(p=>hero(p,dt));S.foes.forEach(e=>{if(!e.dead)foe(e,dt)});S.foes=S.foes.filter(e=>!e.dead);if(S.boss)bossStep(S.boss,dt);
    S.rings.forEach(r=>{r.t+=dt});S.rings=S.rings.filter(r=>r.t<.45);
    S.items.forEach(g=>{g.t+=dt;const p=g.t>.3&&l.find(p=>Math.abs(p.x-g.x)<62&&Math.abs(p.z-g.z)<44&&p.h<80);if(p){g.dead=1;if(g.k==="heart")p.hp=Math.min(S.hearts,p.hp+2);else{S.points(p,300);S.charge(p,.35)}S.add("gift",p.x,p.y-120,p.pid,g.k==="heart"?"Sweet tea":"Gold record")}});S.items=S.items.filter(g=>!g.dead);
    if(S.over)return;const edge=S.room*ROOM;
    if(!S.locked){S.go=S.room>0||S.t>1?1:0;const lead=Math.max(...l.map(p=>p.x),0),want=clamp(lead-760,S.cam,edge);S.cam+=clamp(want-S.cam,0,560*dt);if(S.cam>=edge-2&&S.t>1){S.cam=edge;S.locked=true;S.go=0;S.wave=0;if(S.room===3)boss();else wave()}}
    else if(S.room<3&&!S.foes.length){if(S.wave<2)wave();else{S.room++;S.locked=false;S.go=1;S.add("go",0,0)}}
  };
  return S;
}
function cpu(S,pid){
  const p=S.players[pid],i=A.thumbs(p);if(p.st!=="on"||S.t<i.at)return i;i.at=S.t+.1+(p.i%3)*.03;i.x=i.y=0;
  const lane=30+(p.i*67)%190;if(!S.locked&&!S.foes.length){i.x=1-(p.i%3)*.12;i.y=clamp((p.z-lane)/24,-1,1);return i}
  const b=S.boss;if(b&&b.m!=="dead"&&(b.warn&&Math.hypot(p.x-b.warn[0],(p.z-b.z)*1.6)<250||b.lane&&Math.abs(p.z-b.z)<80)){if(b.lane)i.y=p.z>115?1:-1;else i.x=p.x<b.warn[0]?-1:1;if(b.warn&&b.t>.8)i.j++;return i}
  if(p.hp<3){const g=S.items.find(g=>g.k==="heart"&&Math.abs(g.x-p.x)<700);if(g){i.x=clamp((g.x-p.x)/40,-1,1);i.y=clamp(-(g.z-p.z)/20,-1,1);return i}}
  const l=S.foes.filter(e=>e.st!=="fall");if(b&&b.m!=="dead"&&b.m!=="in")l.push(b);const e=l.sort((a,c)=>Math.abs(a.x-p.x)+Math.abs(a.z-p.z)-Math.abs(c.x-p.x)-Math.abs(c.z-p.z))[0];if(!e)return i;
  const dx=e.x-p.x,dz=e.z+(p.i%3-1)*16-p.z,reach=e.boss?190:120;if(p.mt>=1&&Math.abs(dx)<330&&(l.length>1||e.boss))i.s++;
  if(e.st==="wind"&&e.t>.2&&Math.abs(dz)<40&&S.rnd()<.35){i.y=p.z>115?1:-1;return i}
  if(Math.abs(dx)>reach)i.x=Math.sign(dx);else if(Math.sign(dx)!==p.face)i.x=Math.sign(dx)*.4;if(Math.abs(dz)>24)i.y=-Math.sign(dz);
  if(Math.abs(dx)<reach+15&&Math.abs(dz)<44&&S.rnd()<.8)i.a++;return i;
}
A.CABS.fight={id:"fight",name:"Take It Outside",kind:"Street fight",say:"Walk down the street and clear out the robots, all together.",how:["Slide to walk. Tap Hit again and again: the third one sends them flying.","Jump, then Hit, for a flying kick."],pad:{a:"Hit",j:"Jump",s:"Super"},boards:BOARDS,make,cpu,FOES};
})();
