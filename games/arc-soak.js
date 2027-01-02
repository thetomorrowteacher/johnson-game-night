/* Soak City: run and gun, with water. The robots overheated, so the crew cools them off. Run right, jump the gaps, hold Soak and aim with the same thumb you walk with.
   x is along the street, y is down, like the screen. About three minutes. */
(function(){
"use strict";
const A=window.GN_ARC,{clamp}=A,G=2600,FLOOR=745;
const BOARDS=[
  {id:"bluff",name:"Hot Bluff City",say:"A hundred and twelve in the shade, and there's no shade.",plate:"p-bluff",ground:"bluff",tint:"#5a2a20",boss:"skillet",bossName:"Chef Skillet"},
  {id:"harbor",name:"Junkanoo Harbor",say:"The parade got too hot to touch.",plate:"p-harbor",ground:"cay",tint:"#1a2c5a",boss:"claws",bossName:"Old Claws"},
  {id:"temple",name:"The Sun Temple",say:"Somebody left the sun on.",plate:"p-temple",ground:"kesh",tint:"#5a3a18",boss:"macaw",bossName:"Madame Macaw"}];
const FOES={crawl:{hp:15,pts:80,size:120},fly:{hp:10,pts:100,size:120},turret:{hp:28,pts:160,size:135},roll:{hp:22,pts:140,size:125}};
const GIFTS={triple:"Three streams",big:"Big Drops",heart:"One heart back"};
/* the street, made from pieces. s: solid ground, p: a plank you can stand on and jump up through */
function road(B,R,hard){
  const s=[],p=[],foes=[],gifts=[];let x=0;const add=(w)=>{s.push({x,w,y:FLOOR});x+=w};
  add(1300);foes.push(["crawl",1050],["crawl",1240]);
  const bits=["steps","gap","nest","run","gap","nest","steps","run"];for(let i=0;i<bits.length;i++){const k=bits[(i+hard)%bits.length],x0=x;
    if(k==="gap"){x+=170+hard*20;p.push({x:x-150-hard*10,w:130,y:FLOOR-110});add(520);x+=170+hard*20;add(420);foes.push(["fly",x0+420],["crawl",x0+650],["fly",x0+900])}
    else if(k==="steps"){add(900);p.push({x:x0+160,w:250,y:FLOOR-165},{x:x0+470,w:250,y:FLOOR-310});foes.push(["turret",x0+600,FLOOR-310],["crawl",x0+760]);gifts.push([i%2?"big":"triple",x0+560,FLOOR-400])}
    else if(k==="nest"){add(820);p.push({x:x0+300,w:300,y:FLOOR-175});foes.push(["turret",x0+450,FLOOR-175],["turret",x0+740,FLOOR],["fly",x0+300]);if(hard)foes.push(["fly",x0+620])}
    else{add(900);foes.push(["roll",x0+700],["crawl",x0+420],["roll",x0+880]);if(i>2)gifts.push(["heart",x0+500,FLOOR-190])}
  }
  gifts.push(["heart",x+60,FLOOR-60],["big",x+240,FLOOR-60]);add(1900);return {s,p,foes,gifts,L:x,arena:x-1600};
}
function make(o){
  const S=A.crew(Object.assign({hearts:o.order.length<3?6:o.order.length<5?5:4},o)),B=BOARDS[S.board%BOARDS.length],hard=S.board,n=S.n,R=S.rnd,D=road(B,R,hard);
  Object.assign(S,{cab:"soak",B,road:D,cam:0,foes:[],shots:[],embers:[],gifts:D.gifts.map(g=>({k:g[0],x:g[1],y:g[2],t:0,set:1})),boss:null,waves:[],ids:0,L:D.L,FLOOR});
  const todo=D.foes.slice().sort((a,b)=>a[1]-b[1]),start=(p,x)=>{p.x=x;p.y=FLOOR;p.vx=p.vy=0;p.on=1;p.cool=0;p.gun="";p.gunT=0;p.aim=[1,0];p.face=1};
  S.on().forEach((p,i)=>start(p,180+i*80));
  /* a safe place to come down: solid ground that is on the screen */
  const safe=()=>{const c=S.cam+500,l=D.s.filter(s=>s.x+s.w>S.cam+140&&s.x<S.cam+1300).map(s=>clamp(c,Math.max(s.x+70,S.cam+140),Math.min(s.x+s.w-70,S.cam+1300)));return l.sort((a,b)=>Math.abs(a-c)-Math.abs(b-c))[0]||c};
  S.enter=p=>{start(p,safe()+(p.i-2)*22);p.y=60;p.on=0};
  const floorAt=(x,y0,y1,drop)=>{let f=null;D.s.forEach(s=>{if(x>s.x-14&&x<s.x+s.w+14&&y0<=s.y+26&&y1>=s.y)f=s});if(!f&&!drop)D.p.forEach(s=>{if(x>s.x-10&&x<s.x+s.w+10&&y0<=s.y+6&&y1>=s.y&&(!f||s.y<f.y))f=s});return f};
  const ground=x=>D.s.some(s=>x>s.x&&x<s.x+s.w);
  const ember=(x,y,vx,vy,o)=>{if(S.embers.length<70)S.embers.push(Object.assign({x,y,vx,vy,t:0,r:16},o))};
  const spawn=(k,x,y)=>{const f=FOES[k];S.foes.push({id:++S.ids,k,f,x,y:y==null?FLOOR:y,y0:y,hp:f.hp*(1+(n-1)*.22+hard*.15),t:R()*2,cool:1+R(),vx:0,face:-1,flash:0,look:Math.floor(R()*3)});};
  function wet(e,d,p){
    e.hp-=d;e.flash=.07;S.charge(p,e.boss?.011:.018);
    if(e.boss){S.points(p,Math.round(d));if(e.hp<=0&&e.m!=="dead"){e.m="dead";e.t=0;S.embers.length=0;S.foes.forEach(f=>{f.dead=1;S.add("steam",f.x,f.y-50)});S.add("bossdown",e.x,e.y-150);S.shake=.6;S.points(p,500);S.end(true)}return}
    if(e.hp<=0&&!e.dead){e.dead=1;p.beat++;S.points(p,e.f.pts);S.add("steam",e.x,e.y-55,p.pid,e.f.pts);if(R()<.09)S.gifts.push({k:["heart","triple","big"][Math.floor(R()*3)],x:e.x,y:e.y-60,vy:-300,t:0})}
  }
  function hero(p,dt){
    const i=p.in;p.cool-=dt;p.gunT=Math.max(0,p.gunT-dt);if(p.gunT<=0)p.gun="";p.stun=Math.max(0,(p.stun||0)-dt);
    if(Math.abs(i.x)>.25)p.face=i.x>0?1:-1;const up=i.y>.38,down=i.y<-.38&&!p.on,side=Math.abs(i.x)>.3||!(up||down),a=[side?p.face:0,up?-1:down?1:0],q=Math.hypot(a[0],a[1]);p.aim=[a[0]/q,a[1]/q];
    p.duck=!!(p.on&&i.y<-.6&&Math.abs(i.x)<.5);const want=p.duck?0:i.x*400;p.vx+=(want-p.vx)*Math.min(1,dt*(p.on?16:8));p.x=clamp(p.x+p.vx*dt,S.cam+40,S.boss?S.cam+1560:Math.min(S.L-40,S.cam+1560));p.run+=Math.abs(p.vx)*dt;
    if(!S.over&&S.tap(p,"j")){if(p.on&&p.duck&&!D.s.some(s=>Math.abs(s.y-p.y)<2&&p.x>s.x-14&&p.x<s.x+s.w+14)){p.drop=.2;p.on=0}else if(p.on||p.late>0){p.vy=-1090;p.on=0;p.late=0;S.add("jump",p.x,p.y,p.pid)}else p.hit.j=.05}
    if(!p.on){if(!i.jh&&p.vy<-420)p.vy=-420;p.vy=Math.min(1300,p.vy+G*dt)}p.drop=Math.max(0,(p.drop||0)-dt);p.late=p.on?.09:Math.max(0,(p.late||0)-dt);
    const y0=p.y,y1=p.y+(p.on?4:p.vy*dt),f=p.vy>=0?floorAt(p.x,y0,y1,p.drop>0):null;if(f){if(!p.on&&p.vy>300)S.add("land",p.x,f.y);p.y=f.y;p.vy=0;p.on=1}else{p.y=p.on?p.y:y1;p.on=0}
    if(p.y>1010){p.inv=0;const hp=p.hp;S.hurt(p,p.x,860);if(p.st==="on"&&hp>p.hp||p.st==="on"){p.y=60;p.x=safe();p.vy=0;p.inv=2}}
    if(S.over)return;
    if(i.ah&&p.cool<=0){const big=p.gun==="big",m=p.gun==="triple"?3:1;p.cool=big?.2:.125;for(let k=0;k<m;k++){const t=(k-(m-1)/2)*.2,c=Math.cos(t),s=Math.sin(t),v=[p.aim[0]*c-p.aim[1]*s,p.aim[0]*s+p.aim[1]*c];S.shots.push({x:p.x+v[0]*62,y:p.y-(p.duck?52:84)+v[1]*56,vx:v[0]*1020+p.vx*.3,vy:v[1]*1020,t:0,d:big?12:5,r:big?24:13,p})}S.add("squirt",p.x,p.y,p.pid)}
    if(p.mt>=1&&S.tap(p,"s")){p.mt=0;S.waves.push({x:S.cam-100,t:0,p,got:{}});S.embers.length=0;S.shake=.4;S.add("splash",p.x,p.y-80,p.pid)}
  }
  function foe(e,dt){
    e.t+=dt;e.flash=Math.max(0,e.flash-dt);const p=S.near(e.x,e.y);if(!p)return;const k=1+hard*.12;
    if(e.k==="crawl"){if(!e.d)e.d=-1;if(!ground(e.x+e.d*40))e.d*=-1;e.x+=e.d*120*k*dt;e.face=e.d}
    else if(e.k==="fly"){e.face=p.x>e.x?1:-1;const tx=p.x+Math.sin(e.t*.9+e.id)*300;e.vx+=clamp(tx-e.x,-220,220)*dt*2;e.vx*=1-dt*1.3;e.x+=e.vx*dt;e.y=330+Math.sin(e.t*2.1+e.id)*85;e.cool-=dt;if(e.cool<0&&Math.abs(p.x-e.x)<130){e.cool=1.9;ember(e.x,e.y+20,0,190,{g:420});S.add("spit",e.x,e.y)}}
    else if(e.k==="turret"){e.face=p.x>e.x?1:-1;e.cool-=dt;e.wind=e.cool<.45;if(e.cool<0){e.cool=2.3/k;const d=Math.hypot(p.x-e.x,p.y-90-e.y+50)||1;ember(e.x+e.face*40,e.y-55,(p.x-e.x)/d*310*k,(p.y-90-e.y+50)/d*310*k);S.add("spit",e.x,e.y)}}
    else if(e.k==="roll"){if(!e.go){e.face=p.x>e.x?1:-1;if(Math.abs(p.x-e.x)<680){e.wind=1;e.w=(e.w||0)+dt;if(e.w>.6){e.go=e.face;e.wind=0;S.add("wind",e.x,e.y-90)}}}else{e.face=e.go;e.x+=e.go*470*k*dt;if(e.y>FLOOR-1&&!ground(e.x)){e.vy=(e.vy||0)+G*dt;e.y+=e.vy*dt}if(e.y>1000)e.dead=1}}
    S.on().forEach(q=>{if(!e.dead&&Math.abs(q.x-e.x)<58&&q.y>e.y-92&&q.y-(q.duck?70:125)<e.y-8)S.hurt(q)});
    if(e.x<S.cam-260||e.x>S.cam+2300)e.dead=1;
  }
  function bossStep(b,dt){
    b.t+=dt;b.flash=Math.max(0,b.flash-dt);const low=b.hp<b.max*.5,L=S.cam;if(b.m==="dead")return;
    if(b.m==="in"){b.x+=(L+1290-b.x)*Math.min(1,dt*2);if(b.t>1.8){b.m="idle";b.t=0}return}
    b.face=b.x>L+800?-1:1;S.on().forEach(q=>{if(Math.abs(q.x-b.x)<115&&q.y>b.y-230)S.hurt(q)});
    if(b.m==="idle"){if(b.t>(low?.75:1.2)){b.t=0;b.n=0;b.m=["lob","wave","aim","hop","call"][b.k++%5];if(b.m==="hop"){b.x0=b.x;b.x1=b.x>L+800?L+310:L+1290;S.add("wind",b.x,b.y-260)}}return}
    if(b.m==="lob"){const m=(low?6:4)+hard;if(b.t>.5+b.n*.2){b.n++;ember(b.x+b.face*90,b.y-200,b.face*(170+R()*620),-620-R()*180,{g:1100,r:20});S.add("spit",b.x,b.y-200)}if(b.n>=m){b.m="idle";b.t=0}return}
    /* fire along the ground: jump over it */
    if(b.m==="wave"){if(b.t>.7&&b.n<(low?2:1)){b.n++;b.t=-.15;ember(b.x+b.face*120,FLOOR-34,b.face*(470+hard*40),0,{low:1,r:36});S.add("whoosh",b.x,b.y)}if(b.n>=(low?2:1)&&b.t>.6){b.m="idle";b.t=0}return}
    if(b.m==="aim"){if(b.t>.6+b.n*.32){b.n++;const q=S.any();if(q){const y=b.y-170,d=Math.hypot(q.x-b.x,q.y-90-y)||1;[-.16,0,.16].forEach(a=>{const c=Math.cos(a),s=Math.sin(a),vx=(q.x-b.x)/d,vy=(q.y-90-y)/d;ember(b.x+b.face*80,y,(vx*c-vy*s)*360,(vx*s+vy*c)*360)});S.add("spit",b.x,y)}}if(b.n>=(low?3:2)){b.m="idle";b.t=0}return}
    if(b.m==="hop"){if(b.t<.6)return;const k=Math.min(1,(b.t-.6)/1.05);b.x=b.x0+(b.x1-b.x0)*k;b.y=FLOOR-Math.sin(k*Math.PI)*430;if(k>=1){b.y=FLOOR;b.m="idle";b.t=0;S.shake=.4;S.add("slam",b.x,FLOOR);[-1,1].forEach(d=>ember(b.x+d*110,FLOOR-34,d*400,0,{low:1,r:30}))}return}
    if(b.m==="call"){if(!b.n){b.n=1;for(let i=0;i<1+Math.ceil(n/2);i++)spawn("fly",L+(i%2?1750+i*40:-100-i*40));S.add("call",b.x,b.y)}if(b.t>.8){b.m="idle";b.t=0}}
  }
  S.step=dt=>{
    S.t+=dt;S.shake=Math.max(0,S.shake-dt);S.people(dt);const l=S.on();l.forEach(p=>hero(p,dt));
    const xs=S.on().map(p=>p.x);if(xs.length&&!S.boss){const lead=Math.max(...xs),mid=xs.reduce((a,b)=>a+b,0)/xs.length,want=clamp(lead*.6+mid*.4-640,S.cam,D.arena);S.cam+=Math.max(0,want-S.cam)*Math.min(1,dt*5)}
    while(todo.length&&todo[0][1]<S.cam+1720){const t=todo.shift();spawn(t[0],Math.max(t[1],t[0]==="turret"?0:S.cam+1650),t[2])}
    S.foes.forEach(e=>{if(!e.dead)foe(e,dt)});
    S.shots.forEach(s=>{s.t+=dt;s.vy+=260*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>.85||s.x<S.cam-50||s.x>S.cam+1650||s.y>FLOOR&&ground(s.x)){s.dead=1;if(s.y>FLOOR-10)S.add("drip",s.x,s.y);return}
      for(const e of S.foes)if(!e.dead&&Math.abs(e.x-s.x)<52+s.r&&s.y>e.y-108-s.r&&s.y<e.y+s.r){s.dead=1;wet(e,s.d,s.p);S.add("drip",s.x,s.y);return}
      const b=S.boss;if(b&&b.m!=="dead"&&b.m!=="in"&&Math.abs(b.x-s.x)<120+s.r&&s.y>b.y-285&&s.y<b.y){s.dead=1;wet(b,s.d,s.p);S.add("drip",s.x,s.y)}
      if(s.r>20)S.embers.forEach(m=>{if(!m.low&&Math.hypot(m.x-s.x,m.y-s.y)<s.r+m.r){m.dead=1;S.add("steam",m.x,m.y)}})});S.shots=S.shots.filter(s=>!s.dead);S.foes=S.foes.filter(e=>!e.dead);
    S.embers.forEach(m=>{m.t+=dt;if(m.g)m.vy+=m.g*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x<S.cam-80||m.x>S.cam+1700||m.y>FLOOR&&!m.low||m.t>7){m.dead=1;return}S.on().forEach(p=>{const top=p.y-(p.duck?66:122);if(!m.dead&&Math.abs(p.x-m.x)<24+m.r*.7&&m.y+m.r*.6>top&&m.y-m.r*.6<p.y-4&&S.hurt(p)&&!m.low)m.dead=1})});S.embers=S.embers.filter(m=>!m.dead);
    /* the big wave washes across the screen and cools everything it passes */
    S.waves.forEach(w=>{w.t+=dt;w.x+=2100*dt;S.foes.forEach(e=>{if(!e.dead&&e.x<w.x&&!w.got[e.id]){w.got[e.id]=1;wet(e,45,w.p)}});if(S.boss&&S.boss.m!=="dead"&&S.boss.x<w.x&&!w.b){w.b=1;wet(S.boss,65+n*6,w.p)}if(w.x>S.cam+1900)w.dead=1});S.waves=S.waves.filter(w=>!w.dead);
    S.gifts.forEach(g=>{g.t+=dt;if(!g.set){g.vy+=900*dt;g.y+=g.vy*dt;if(g.y>FLOOR-50){g.y=FLOOR-50;g.vy=0}}const p=S.on().find(p=>Math.abs(p.x-g.x)<70&&Math.abs(p.y-70-g.y)<95);if(p){g.dead=1;if(g.k==="heart")p.hp=Math.min(S.hearts,p.hp+1);else{p.gun=g.k;p.gunT=18}S.points(p,50);S.add("gift",p.x,p.y-120,p.pid,GIFTS[g.k])}if(g.x<S.cam-100)g.dead=1});S.gifts=S.gifts.filter(g=>!g.dead);
    if(S.boss)bossStep(S.boss,dt);else if(!S.over&&S.cam>=D.arena-6){S.cam=D.arena;const hp=(300+n*260)*(1+hard*.15);S.boss={boss:1,id:B.boss,x:S.cam+1850,y:FLOOR,hp,max:hp,m:"in",t:0,k:0,face:-1,flash:0};S.add("boss",0,0,null,B.bossName)}
  };
  return S;
}
function cpu(S,pid){
  const p=S.players[pid],i=A.thumbs(p),D=S.road;if(p.st!=="on")return i;if(i.jT&&S.t>i.jT){i.jh=0;i.jT=0}if(S.t<i.at)return i;i.at=S.t+.07;
  const jump=()=>{if(p.on&&!i.jT){i.j++;i.jh=1;i.jT=S.t+.36}},b=S.boss,l=S.foes.slice();if(b&&b.m!=="dead")l.push(b);const e=l.filter(e=>Math.abs(e.x-p.x)<(e.boss?1400:760)).sort((a,c)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(c.x-p.x,c.y-p.y))[0];
  i.ah=e?1:0;i.y=0;const lead=Math.max(...Object.values(S.players).map(q=>q.st==="on"?q.x:0));i.x=b?0:p.i&&p.x>lead-p.i*70?.6:.95;
  if(e){const dx=e.x-p.x,dy=(e.boss?e.y-140:e.y-55)-(p.y-84),up=dy<-130;if(b){const spot=S.cam+(b.x>S.cam+800?520+p.i*55:1080-p.i*55);i.x=Math.abs(spot-p.x)>60?Math.sign(spot-p.x):Math.sign(dx)*.32}else if(Math.abs(dx)<330&&dx>0)i.x=.3;if(up)i.y=.7;if(up&&Math.abs(dx)<90)i.x=0;if(!b&&dx<-60&&Math.abs(dx)<200)i.x=-.4;if(!e.boss&&Math.abs(dx)<170&&Math.abs(e.y-p.y)<60)jump()}
  if(S.embers.some(m=>{const dx=m.x-p.x;return Math.sign(m.vx)!==Math.sign(dx)&&Math.abs(dx)<(m.low?210:130)&&Math.abs(m.y-p.y+60)<110}))jump();
  const ahead=p.x+(p.vx>0?75:-75);if(p.on&&Math.abs(p.vx)>40&&!D.s.some(s=>ahead>s.x-8&&ahead<s.x+s.w+8)&&p.y>S.FLOOR-20){i.x=p.vx>0?1:-1;jump()}else if(!p.on&&!D.s.some(s=>p.x>s.x&&p.x<s.x+s.w))i.x=1;
  if(p.mt>=1&&(b||S.foes.length>3))i.s++;return i;
}
A.CABS.soak={id:"soak",name:"Soak City",kind:"Run and splash",say:"The robots overheated. Run, jump and cool them off.",how:["Slide to run, and slide up to aim up. Hold Soak.","Jump the gaps, and jump over fire on the ground."],pad:{a:"Soak",j:"Jump",s:"Big Wave"},boards:BOARDS,make,cpu,FOES,GIFTS};
})();
