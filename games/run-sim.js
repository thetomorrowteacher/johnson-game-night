/* Run It Back: the world itself, with no screen and no phones in it, so it can be played by a test as easily as by the family.
   Metres and seconds. x runs right, y is up, and a player's y is the soles of their feet. step(dt) moves everything on;
   what just happened is left in `ev` as [what, x, y, pid] for the sounds and the sparks. */
window.GN_RUN=(function(){
"use strict";
const CAP=8,RUN=7.6,JUMP=13.6,HW=.32,TALL=1.5;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(a,b,d)=>Math.abs(a-b)<d;
const POWERS={
  build:{name:"Drop a Step",say:"Makes a glowing step. In the air it lands right under your feet.",cd:3.2,c:"#ffd23a"},
  shield:{name:"I Got You",say:"A bubble that covers everybody close to you. Bots that touch it break.",cd:6,c:"#ff5a4a"},
  smash:{name:"Heavy Drop",say:"On the ground you charge. In the air you slam down and shake the floor.",cd:1.5,c:"#7dff5a"},
  ball:{name:"Bounce Pass",say:"Throws a ball that bounces ahead. It breaks bots and pops bubbles.",cd:1,c:"#5ab8ff"}
};
/* ---------- world one: the Ring Yard, a scrapyard on the rings of Saturn ---------- */
const g=(a,b,y)=>({x:a,w:b-a,y:y||0,h:7,k:"ground"});
const YARD={
  name:"The Ring Yard",end:240,
  solids:[g(-10,16),g(18.5,28),{x:22.5,w:3,y:1.6,h:1.6,k:"crate"},g(31,44,1),g(48,64),g(66.5,76),{x:76,w:10,y:5.2,h:12.2,k:"wall"},g(86,92,2),g(103,118,1),
    g(150,160,1),g(165.5,182,5),{x:183.2,w:8,y:4,h:1,k:"belt",v:-2.6},{x:192.8,w:7.6,y:4,h:1,k:"belt",v:2.6},{x:202,w:7.4,y:4,h:1,k:"belt",v:-2.6},g(219,270)],
  thin:[{x:28.9,w:1.5,y:1.3},{x:34,w:3,y:3.1},{x:38.2,w:3,y:5},{x:45.2,w:1.7,y:1.8},{x:52,w:3,y:2.1},{x:78,w:3,y:7.2},{x:131,w:3,y:3.6},{x:140,w:3,y:3.6},{x:211,w:2,y:3.4},{x:214,w:2,y:2.4},{x:216.700,w:1.600,y:1.2},{x:223.5,w:8,y:5.6}],
  movers:[{x:92.8,w:3.4,y:2,ax:6.4,ay:0,T:5.4},{x:161,w:3.6,y:.8,ax:0,ay:4.6,T:5}],
  gates:[2,56,112,176,234],
  pads:[{x:73.6,y:0},{x:221.4,y:0,nap:1}],
  boards:[{x0:121,x1:147,y:1,w:5.6}],
  bots:[["crawl",11,0,9,15],["crawl",40,1,36,43.4],["fly",46,3.600],["hop",61,0,58,63],["crawl",70,0,68,72],["crawl",82,5.2,79.5,85],["spike",89.5,2,87.5,91.4],["hop",108,1,105,111],["crawl",116,1,113.5,117.5],
    ["fly",128,3.8],["fly",137,3.5],["fly",144,3.8],["spike",155,1,152.5,159],["crawl",169,5,167,171],["spike",180,5,178,181.500],["fly",188,6.200],["crawl",197,4,194,200],["fly",205,6.400],["spike",227,0,224,231],["crawl",229,5.6,224.5,231]],
  bars:[{x:172.8,y:5.1,r:2.500,v:1.7}],
  recs:[]
};
/* records laid out in lines and arcs: [x, y, how many, step, arc height] */
[[5,1,4,1.1],[16,2,3,1.2,.8],[23,2.4,3,1],[28.2,2.300,3,1.2,.8],[34.4,4,3,1],[38.6,5.9,3,1],[44.6,3,3,1.4,.6],[52.4,3,3,1],[64,1.6,3,1.2,.9],[73.6,3.4,3,0,0,1.1],[78.4,8.1,3,1],[83,6.200,3,1],[93.5,3.4,8,1.2,.5],[104,2,3,1.1],[122,2.4,5,1.1,.8],[131.4,4.500,3,1],[135.500,2.4,4,1.1,.8],[140.4,4.500,3,1],[145,2.4,3,1.1],[153,2,4,1.2,1.2],[162.8,3,4,0,0,1.2],[170,6.2,6,1.1,1.6],[184.500,5,4,1.4],[194,5,4,1.4],[203,5,4,1.4],[211.600,4.400,1,1],[214.600,3.4,1,1],[217.200,2.200,1,1],[224,6.500,7,1.1],[236,1,4,1]]
  .forEach(([x,y,n,s,arc,up])=>{for(let i=0;i<n;i++)YARD.recs.push([x+i*(s||0),y+(arc?Math.sin(n>1?i/(n-1)*Math.PI:0)*arc:0)+i*(up||0)])});
const ARENA={a:241.5,b:260,teeth:258.8,x:264};

function make(o){
  const L=YARD,S={t:0,ev:[],L,ARENA,players:{},order:o.order.slice(),bots:[],balls:[],steps:[],stars:[],recs:L.recs.map(r=>({x:r[0],y:r[1]})),gate:0,cam:{x:6,y:1,hw:12},boost:0,wipes:0,boss:null,won:0,done:false,chill:!!o.chill,magnet:!!o.magnet,shake:0};
  o.order.forEach((pid,i)=>{S.players[pid]={pid,power:o.power[pid]||"build",st:i<CAP?"on":"bench",x:1.5+(i%CAP)*.9,y:0,vx:0,vy:0,face:1,on:null,coy:0,buf:0,cd:0,shield:0,smash:0,inv:1.5,rec:0,bops:0,saves:0,oops:0,time:0,bt:0,bossCd:0,run:0,safe:[1.5,0],in:{x:0,h:0,j:0,p:0},sj:0,sp:0}});
  const P=S.players,all=()=>S.order.map(p=>P[p]),on=()=>all().filter(p=>p.st==="on"),up=()=>all().filter(p=>p.st!=="bench"),bench=()=>all().filter(p=>p.st==="bench");
  const ev=(k,x,y,pid)=>S.ev.push([k,x,y,pid]);
  L.bots.forEach(([k,x,y,a,b])=>S.bots.push({k,x,y,y0:y,a:a==null?x:a,b:b==null?x:b,v:-1,t:x%3,vy:0}));
  const movers=L.movers.map(m=>({...m,k:"mover",x0:m.x,y0:m.y,h:.5,dx:0,dy:0})),cat=S.cat={x:0,y:0,mode:"follow",t:0,nap:false,next:20,spring:0,face:1,dx:0,dy:0,w:0};
  S.movers=movers;
  const inShield=(x,y)=>on().some(p=>p.shield>0&&Math.hypot(p.x-x,p.y+.7-y)<2.8);
  const front=()=>on().reduce((a,p)=>!a||p.x>a.x?p:a,null);

  function hurt(p,free){
    if(p.st!=="on"||!free&&p.y>-6&&(p.inv>0||inShield(p.x,p.y+.7)))return;
    const fell=p.y<=-6;p.st="bub";p.bt=0;p.vx=p.vy=0;p.on=null;p.shield=p.smash=0;if(p.y<-3)p.y=-3;
    if(!free){p.oops++;if(!S.chill)p.rec=Math.max(0,p.rec-3);S.shake=.4}
    ev(free?"left":fell?"fall":"hurt",p.x,p.y,p.pid);
  }
  function drop(p,x,y){p.st="on";p.x=x;p.y=y+.05;p.vx=0;p.vy=5;p.inv=1.8;p.on=null;p.bt=0;p.still=.45}
  function spot(p){const f=front();const s=f?f.safe:p.safe;return s}
  function swap(outP,inP){const s=outP.st==="on"&&outP.on&&outP.on.k==="ground"?[outP.x,outP.y]:spot(outP);outP.st="bench";outP.on=null;S.order.splice(S.order.indexOf(outP.pid),1);S.order.push(outP.pid);inP.sj=inP.in.j;inP.sp=inP.in.p;drop(inP,s[0],s[1]);ev("tag",s[0],s[1],inP.pid)}
  function breakBot(b,p,how){b.dead=1;if(p&&how!=="shield")p.bops++;ev("break",b.x,b.y+.5,p&&p.pid)}
  function hitBoss(p,x,y){const b=S.boss;if(!b||!b.open||b.hp<=0||p.bossCd>0)return false;p.bossCd=.5;p.bops++;b.hp--;b.flash=.2;S.shake=.35;ev("bosshit",x,y,p.pid);if(b.hp<=0){b.mode="dead";b.open=0;b.t=0;S.won=S.t;S.balls=[];S.bots.forEach(q=>{if(q.k==="scrap"&&!q.dead)breakBot(q)});ev("bossdown",ARENA.x-3,4)}else if(--b.take<=0)go("think");return true}
  /* where the boss can be hit right now */
  const weak=()=>{const b=S.boss;if(!b||!b.open)return null;return b.mode==="stuck"?{x:b.cx,y:0,r:1.45,h:2.1}:{x:ARENA.b-2.4,y:.4,r:1.7,h:2.3}};

  function power(p){
    const q=p.power;if(p.cd>0)return;p.cd=POWERS[q].cd*(S.boost>0?.3:1);p.cd0=p.cd;ev("power",p.x,p.y+.8,p.pid);
    if(q==="build"){const air=!p.on;const x=air?p.x+clamp(p.vx*.12,-.8,.8):p.x+p.face*2.2,y=air?p.y-.35:p.y+1.5;S.steps.push({k:"step",x:x-1.5,w:3,y,h:.3,t:4.8});if(air&&p.vy<0)p.vy=Math.max(p.vy,-4);S.bots.forEach(b=>{if(!b.dead&&near(b.x,x,1.8)&&near(b.y+.5,y,.9))breakBot(b,p)})}
    if(q==="shield")p.shield=2.8;
    if(q==="smash"){if(p.on){p.smash=.34;p.vx=p.face*17}else{p.smash=1.5;p.slam=1;p.vy=-27;p.vx*=.3}}
    if(q==="ball")S.balls.push({x:p.x+p.face*.5,y:p.y+1,vx:p.face*13+p.vx*.3,vy:3.500,t:2.4,pid:p.pid});
  }
  const boxes=()=>L.solids,floors=()=>[...L.solids,...L.thin,...movers,...S.steps,...(cat.mode==="board"&&cat.deck?[cat.deck]:[])];
  function walk(p,dt,fl){
    const i=p.in;p.time+=dt;p.inv-=dt;p.cd=Math.max(0,p.cd-dt);p.shield=Math.max(0,p.shield-dt);p.bossCd-=dt;p.coy-=dt;p.buf-=dt;
    if(i.j!==p.sj){p.sj=i.j;p.buf=.13}
    if(i.p!==p.sp){p.sp=i.p;power(p)}
    p.still=Math.max(0,(p.still||0)-dt);const w=p.still?0:clamp(i.x,-1,1);if(Math.abs(w)>.15)p.face=w<0?-1:1;
    if(p.smash>0&&!p.slam){p.smash-=dt;p.vx=p.face*17;p.vy=Math.max(p.vy,-1)}
    else{const want=w*RUN,a=(p.on?62:38)*dt;p.vx+=clamp(want-p.vx,-a,a)}
    if(p.on){p.coy=.1;if(p.on.dx)p.x+=p.on.dx;if(p.on.v)p.x+=p.on.v*dt;if(p.on.dy)p.y+=p.on.dy}
    if(p.buf>0&&p.coy>0){p.buf=p.coy=0;p.vy=JUMP;p.up=1;p.on=null;ev("jump",p.x,p.y,p.pid)}
    if(!p.slam)p.vy-=(p.vy>0?(p.up&&!i.h?92:36):43)*dt;p.vy=Math.max(p.vy,p.slam?-27:-19);
    if(S.pull&&p.x>ARENA.a)p.x+=S.pull*dt;
    p.x+=p.vx*dt;
    for(const s of boxes())if(p.x+HW>s.x&&p.x-HW<s.x+s.w&&p.y<s.y-.02&&p.y+TALL>s.y-s.h){
      if(s.y-p.y<.38&&p.vy<=0){p.y=s.y;continue}
      p.x=p.x<s.x+s.w/2?s.x-HW:s.x+s.w+HW;p.vx=0;
    }
    const lo=S.boss?ARENA.a:-8;if(p.x<lo){p.x=lo;p.vx=0}p.x=Math.min(p.x,S.cam.x+S.cam.hw-.5,S.boss?ARENA.b:1e9);
    const y0=p.y;p.y+=p.vy*dt;let land=null;
    if(p.vy<=0)for(const s of fl){const rise=s.dy>0?s.dy:0;if(p.x+HW*.8>s.x&&p.x-HW*.8<s.x+s.w&&y0>=s.y-rise-.12&&p.y<=s.y+.02&&(!land||s.y>land.y))land=s}
    else for(const s of boxes())if(p.x+HW*.7>s.x&&p.x-HW*.7<s.x+s.w&&y0+TALL<=s.y-s.h+.05&&p.y+TALL>s.y-s.h){p.y=s.y-s.h-TALL;p.vy=0}
    if(land){
      if(!p.on&&p.vy<-6)ev("land",p.x,land.y,p.pid);
      p.y=land.y;p.vy=0;p.up=0;
      if(p.slam){p.slam=0;p.smash=0;S.shake=.45;ev("slam",p.x,p.y,p.pid);S.bots.forEach(b=>{if(!b.dead&&near(b.x,p.x,3.4)&&near(b.y,p.y,1.6))breakBot(b,p)});const k=weak();if(k&&near(k.x,p.x,3.2))hitBoss(p,k.x,1.6)}
      if((land.k==="ground"||land.k==="wall")&&!S.bots.some(b=>!b.dead&&near(b.x,p.x,2.5))){const m=Math.min(2.4,land.w/2);p.safe=[clamp(p.x,land.x+m,land.x+land.w-m),land.y]};
    }
    p.on=land;p.run=p.on?p.run+Math.abs(p.vx)*dt:p.run;
    if(p.slam&&(p.smash-=dt)<=0)p.slam=0;
    if(p.y<=-6)return hurt(p,false);
    /* Sahab the springboard */
    if(cat.mode==="pad"&&cat.set&&!cat.nap&&near(p.x,cat.x,.95)&&p.vy<=0&&near(p.y,cat.y+.35,.5)){p.vy=21.5;p.up=0;p.on=null;p.y=cat.y+.9;cat.spring=.35;ev("spring",p.x,p.y,p.pid)}
    for(const r of S.recs){if(r.by)continue;const d=Math.hypot(r.x-p.x,r.y-(p.y+.8));if(d<.95){r.by=p.pid;p.rec++;ev("rec",r.x,r.y,p.pid)}else if(S.magnet&&d<3.6){r.x+=(p.x-r.x)*dt*7;r.y+=(p.y+.8-r.y)*dt*7}}
    for(const s of S.stars)if(!s.got&&Math.hypot(s.x-p.x,s.y-p.y-.8)<1.2){s.got=1;S.boost=8;all().forEach(q=>{q.cd=Math.min(q.cd,.2)});ev("boost",s.x,s.y,p.pid)}
    for(const b of S.bots){
      if(b.dead||!near(b.x,p.x,.95)||p.y>b.y+1.05||p.y+TALL<b.y+.05)continue;
      if(p.smash>0||p.shield>0)breakBot(b,p);
      else if(b.k!=="spike"&&b.k!=="scrap"&&p.vy<-.5&&p.y>b.y+.4){breakBot(b,p);p.vy=i.h?14.5:10.500;p.up=0;p.y=b.y+1.1;ev("stomp",b.x,b.y+1,p.pid)}
      else if(near(b.x,p.x,.72))hurt(p,false);
    }
    if(p.st!=="on")return;
    for(const b of L.bars){const a=S.t*b.v;for(let k=.8;k<=b.r;k+=.42)for(const s of [1,-1])if(Math.hypot(b.x+Math.cos(a)*k*s-p.x,b.y+Math.sin(a)*k*s-(p.y+.75))<.62){hurt(p,false);if(p.st!=="on")return}}
    const k=weak();if(k&&near(k.x,p.x,k.r+.2)&&p.y<k.y+k.h+.1&&p.y+TALL>k.y){
      if(p.vy<-.5&&p.y>k.y+k.h-1){hitBoss(p,p.x,p.y);p.vy=13;p.up=0;p.y=k.y+k.h+.12}
      else if(p.smash>0){hitBoss(p,p.x,p.y+.8);p.vx=-p.face*6;p.smash=0}
    }
    if(S.pull&&p.x>ARENA.teeth){p.vx=-12;hurt(p,false)}
  }
  function bubble(p,dt){
    p.bt+=dt;const f=front(),n=up().filter(q=>q.st==="bub").indexOf(p),tx=(f?f.x-1.2:S.cam.x-2.5)-n*1.35,ty=(f?f.y:S.cam.y)+3.4-(n%2)*.7,k=Math.min(1,dt*1.5);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k+Math.sin(S.t*3+p.x)*.006;
    if(p.bt>.5)for(const q of on())if(Math.hypot(q.x-p.x,q.y+.6-p.y-.6)<1.35){q.saves++;ev("save",p.x,p.y,q.pid);return drop(p,p.x,p.y)}
    const b=bench();if(b.length&&p.bt>1.4)return swap(p,b[0]);
    if(on().length?p.bt>4.5:(S.chill||up().length<2)&&p.bt>1.2){const s=spot(p);ev("pop",s[0],s[1],p.pid);drop(p,s[0],s[1])}
  }
  function gateSpot(){const x=S.boss?ARENA.a+1:L.gates[S.gate],s=L.solids.find(q=>x>=q.x&&x<=q.x+q.w);return [x,s?s.y:0]}
  function wipe(){const u=up();if(S.chill||u.length<2||S.won||!u.every(p=>p.st==="bub")){S.down=0;return}S.down=(S.down||0)+DT;if(S.down<1.3)return;S.down=0;S.wipes++;const s=gateSpot();u.forEach((p,i)=>drop(p,s[0]+(i-u.length/2)*.5+1,s[1]));S.cam.x=s[0]+4;if(S.boss){S.bots=S.bots.filter(b=>b.k!=="scrap");go("think")}S.steps=[];cat.mode="follow";cat.x=s[0];cat.y=s[1];ev("wipe",s[0],s[1])}

  function sahab(dt){
    const f=front();cat.dx=cat.dy=0;cat.spring=Math.max(0,cat.spring-dt);cat.t+=dt;if(!f)return;
    const ps=on(),pad=L.pads.find(q=>ps.some(p=>p.x>q.x-11&&p.x<q.x+2.6&&p.y<q.y+4)),bd=L.boards.find(q=>ps.some(p=>p.x>q.x0-9&&p.x<q.x1-2)||cat.deck&&ps.some(p=>p.on===cat.deck));
    const goTo=(x,y,v)=>{const d=x-cat.x;if(Math.abs(d)>.05)cat.face=d<0?-1:1;const m=v*dt;if(Math.abs(d)<=m)cat.x=x;else cat.x+=Math.sign(d)*m;cat.y+=(y-cat.y)*Math.min(1,dt*9);return near(cat.x,x,.1)&&near(cat.y,y,.15)};
    if(bd){
      if(cat.mode!=="board"){cat.mode="board";cat.go=0;cat.wait=0;cat.deck=null;cat.set=0}
      if(!cat.deck){if(goTo(bd.x0,bd.y,16)){cat.x=bd.x0;cat.y=bd.y;cat.deck={k:"board",x:bd.x0-bd.w/2,w:bd.w,y:bd.y,h:.4,dx:0,dy:0};ev("board",cat.x,cat.y)}return}
      const d=cat.deck,ride=ps.filter(p=>p.on===d),cx=d.x+d.w/2;let v=0;
      if(!cat.go){cat.wait=ride.length?cat.wait+dt:0;if(cat.wait>(ride.length>=ps.length?.35:2.2)){cat.go=1;cat.wait=0}}
      else if(cat.go===1){v=cx<bd.x1?5.4:0;if(!v){cat.wait+=dt;if(!ride.length&&cat.wait>.6||cat.wait>6)cat.go=-1}else if(!ride.length&&(cat.off=(cat.off||0)+dt)>2.500)cat.go=-1;else if(ride.length)cat.off=0}
      else{v=cx>bd.x0?-10:0;if(!v){cat.go=0;cat.off=0;cat.wait=0}}
      d.dx=v*dt;d.x+=d.dx;cat.x=d.x+d.w/2;cat.y=d.y;cat.face=v<0?-1:1;return;
    }
    if(cat.mode==="board"){cat.mode="follow";cat.deck=null}
    if(pad&&!S.boss){
      if(cat.mode!=="pad"||cat.pad!==pad){cat.mode="pad";cat.pad=pad;cat.set=0;cat.nap=!!pad.nap&&!pad.woke}
      if(!cat.set)cat.set=goTo(pad.x,pad.y,16)?1:0;
      if(cat.nap&&ps.some(p=>near(p.x,cat.x,1)&&p.y<cat.y+1.5&&cat.set)){cat.nap=false;pad.woke=1;cat.spring=.3;ev("wake",cat.x,cat.y)}return;
    }
    if(cat.mode==="pad"){cat.mode="follow";cat.set=0}
    if(cat.mode==="fetch"){if(cat.t<1.2)goTo(f.x+20,f.y+1,20);else if(goTo(f.x+2.500,f.y,20)||cat.t>4){cat.mode="follow";cat.next=S.t+26;S.stars=[{x:f.x+3,y:f.y+1.5,t:0}];ev("star",f.x+3,f.y+1.5)}return}
    if(S.t>cat.next&&!S.won&&!S.stars.some(s=>!s.got)){cat.mode="fetch";cat.t=0;ev("fetch",cat.x,cat.y);return}
    if(Math.abs(f.x-cat.x)>24){cat.x=f.x-8;cat.y=f.y}
    const back=f.x-1.700*f.face;if(!near(cat.x,back,.5)||!near(cat.y,f.on?f.y:cat.y,.3))goTo(back,f.on?f.y:cat.y,near(cat.x,back,6)?7.4:14);
  }
  function go(mode){const b=S.boss;b.mode=mode;b.t=0;b.open=mode==="stuck"||mode==="hot"?1:0;b.take=Math.ceil(b.max*(mode==="hot"?.4:.25));S.pull=0}   // take: the most one opening can cost the boss, so every crew sees the whole fight
  function boss(dt){
    const b=S.boss,ps=on();b.t+=dt;b.flash=Math.max(0,(b.flash||0)-dt);const q=b.hp<=b.max/2?1:0,fast=q?.72:1;
    if(b.mode==="dead"){if(b.t>4&&!S.done){S.done=true;ev("done",b.cx,2)}return}
    if(b.mode==="enter"){if(b.t>3)go("think");return}
    if(b.mode==="think"){b.cy+=(6.500-b.cy)*Math.min(1,dt*6);if(b.t>.7*fast&&ps.length){const seq=q?["aim","aim","roll","aim","pull"]:["aim","roll","aim","pull"];const m=seq[b.n++%seq.length];go(m);if(m==="aim"){b.who=ps[Math.floor(S.t*7)%ps.length].pid}ev(m,ARENA.x-4,5)}return}
    if(b.mode==="aim"){const w=P[b.who]&&P[b.who].st==="on"?P[b.who]:ps[0];if(w&&b.t<1.15*fast)b.cx+=clamp(w.x-b.cx,-15*dt,15*dt);b.cx=clamp(b.cx,ARENA.a+1.4,ARENA.b-1.500);if(b.t>1.6*fast)go("slam");return}
    if(b.mode==="slam"){b.cy-=30*dt;if(b.cy<=0){b.cy=0;go("stuck");S.shake=.7;ev("slam",b.cx,0);ps.forEach(p=>{if(near(p.x,b.cx,1.75)&&p.y<2.300)hurt(p,false)})}return}
    if(b.mode==="stuck"){if(b.t>(q?2.300:2.900))go("think");return}
    if(b.mode==="roll"){const n=q?5:3;const k=Math.floor(b.t/(.75*fast));if(k<n&&k>=(b.k||0)){b.k=k+1;S.bots.push({k:"scrap",x:ARENA.b-1,y:1.500,vy:k%2?7:0,v:-(6.500+q*1.500),t:0});ev("spit",ARENA.b-1,1.500)}if(b.t>n*.75*fast+.8){b.k=0;go("think")}return}
    if(b.mode==="pull"){S.pull=b.t>.8?(q?5.300:4.500):0;if(b.t>.8+(q?3.200:2.800)){go("hot");ev("hot",ARENA.b-2,2)}return}
    if(b.mode==="hot"&&b.t>3.300)go("think");
  }
  let DT=1/60;
  function step(dt){
    DT=dt;S.t+=dt;S.shake=Math.max(0,S.shake-dt);S.boost=Math.max(0,S.boost-dt);
    movers.forEach(m=>{const a=(1-Math.cos(S.t/m.T*Math.PI*2))/2,x=m.x0+m.ax*a,y=m.y0+m.ay*a;m.dx=x-m.x;m.dy=y-m.y;m.x=x;m.y=y});
    S.steps=S.steps.filter(s=>(s.t-=dt)>0);S.stars.forEach(s=>{s.t+=dt});
    sahab(dt);
    for(const b of S.bots){if(b.dead)continue;b.t+=dt;
      if(b.k==="crawl"||b.k==="spike"){b.x+=b.v*(b.k==="spike"?1.1:1.500)*(S.chill?.7:1)*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1}
      else if(b.k==="hop"){b.vy-=30*dt;b.y+=b.vy*dt;if(b.y<=b.y0){b.y=b.y0;b.vy=0;if(b.t>1.500){b.t=0;b.vy=10.500}}else{b.x+=b.v*2.500*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1}}
      else if(b.k==="fly"){b.y=b.y0+Math.sin(b.t*1.900)*1.100;b.x=b.a+Math.sin(b.t*.8)*1.300}
      else if(b.k==="scrap"){b.vy-=26*dt;b.x+=b.v*dt;b.y+=b.vy*dt;if(b.y<0){b.y=0;b.vy=Math.abs(b.vy)>4?-b.vy*.7:0}if(b.x<ARENA.a-1.500)b.dead=2}
      if(!b.dead&&inShield(b.x,b.y+.5))breakBot(b,null,"shield");
    }
    const fl=floors();
    for(const p of all()){if(p.st==="on")walk(p,dt,fl);else if(p.st==="bub")bubble(p,dt);else{p.sj=p.in.j;p.sp=p.in.p}}
    for(const b of S.balls){b.t-=dt;b.vy-=30*dt;b.x+=b.vx*dt;const y0=b.y;b.y+=b.vy*dt;const s=b.vy<0&&fl.find(q=>b.x>q.x&&b.x<q.x+q.w&&y0-.25>=q.y-.2&&b.y-.25<=q.y);if(s){b.y=s.y+.25;b.vy=9.500;ev("bounce",b.x,b.y)}
      const w=boxes().find(q=>b.x>q.x&&b.x<q.x+q.w&&b.y<q.y-.05&&b.y>q.y-q.h);if(w){b.vx*=-1;b.x+=b.vx*dt*2}
      const p=P[b.pid];for(const q of S.bots)if(!q.dead&&Math.hypot(q.x-b.x,q.y+.5-b.y)<.85){breakBot(q,p);b.vx*=.98}
      const k=weak();if(k&&near(k.x,b.x,k.r)&&b.y<k.y+k.h+.3){if(hitBoss(p,b.x,b.y))b.t=0}
      for(const q of all())if(q.st==="bub"&&Math.hypot(q.x-b.x,q.y+.6-b.y)<1.2){p.saves++;ev("save",q.x,q.y,p.pid);drop(q,q.x,q.y)}
    }
    S.balls=S.balls.filter(b=>b.t>0&&b.y>-6);S.bots=S.bots.filter(b=>!b.dead);
    if(S.boss)boss(dt);wipe();
    const ps=on(),f=front();
    if(f){
      while(S.gate<L.gates.length-1&&f.x>L.gates[S.gate+1]){
        S.gate++;ev("gate",L.gates[S.gate],f.y,f.pid);const s=gateSpot();
        all().filter(p=>p.st==="bub").forEach(p=>drop(p,s[0],s[1]));
        const b=bench();if(b.length)on().sort((a,c)=>c.time-a.time).slice(0,Math.min(b.length,CAP-1)).forEach((p,i)=>{swap(p,b[i])});
      }
      if(!S.boss&&f.x>L.end+3){const n=up().length;S.boss={mode:"enter",t:0,n:0,cx:252,cy:6.500,max:Math.round((6+4*n)*(S.chill?.7:1)),open:0};S.boss.hp=S.boss.max;up().forEach((p,i)=>{if(p.x<ARENA.a+.5||p.st!=="on")drop(p,ARENA.a+1+i*.7,0)});cat.mode="follow";ev("boss",252,4)}
    }
    const c=S.cam;
    if(S.boss){c.hw+=(13.500-c.hw)*dt*2;c.x+=(252.500-c.x)*Math.min(1,dt*2.500);c.y+=(1-c.y)*dt*3}
    else if(ps.length){
      const a=Math.min(...ps.map(p=>p.x)),b=Math.max(...ps.map(p=>p.x)),hw=clamp((b-a)/2+7,12,16.500);c.hw+=(hw-c.hw)*Math.min(1,dt*2);
      const want=Math.max((a+b)/2+2.500,b-c.hw+4);c.x+=(want-c.x)*Math.min(1,dt*3.500);const y=ps.filter(p=>p.on||p.y<c.y-1||p.y>c.y+3).map(p=>p.on||p.y<c.y?p.y:p.y-1);if(y.length)c.y+=(clamp((y.reduce((q,v)=>q+v,0)/y.length+Math.max(...y))/2,-1,8)-c.y)*Math.min(1,dt*3.600);
      ps.forEach(p=>{if(p.x<c.x-c.hw-1.200&&ps.length>1)hurt(p,true)});
    }
  }
  /* a saved run: everybody comes back on the last solid ground they stood on */
  function load(o){
    ["t","gate","boost","wipes","won","order","recs","bots","boss"].forEach(k=>{S[k]=o[k]});
    S.order.forEach(id=>{const p=P[id];Object.assign(p,o.players[id],{on:null,shield:0,smash:0,slam:0,in:{x:0,h:0,j:0,p:0},sj:0,sp:0});if(p.st==="on")drop(p,p.safe[0],p.safe[1])});
    Object.assign(S.cam,o.cam);const f=front();if(f){cat.x=f.x-1.7;cat.y=f.y}cat.next=S.t+20;
  }
  const keep=()=>({t:S.t,gate:S.gate,boost:S.boost,wipes:S.wipes,won:S.won,order:S.order,recs:S.recs,bots:S.bots,boss:S.boss,cam:S.cam,players:Object.fromEntries(S.order.map(id=>[id,Object.assign({},P[id],{on:null})]))});
  return Object.assign(S,{load,keep,step,on,up,bench,front,weak,input(pid,i){const p=P[pid];if(p)p.in=i}});
}
return {make,POWERS,YARD,ARENA,CAP,TALL};
})();
