/* Skeeters: a space shooter. Robot mosquitoes fly in, line up and dive at the crew. Your ship shoots by itself, so all you do is move, and let go of the Bug Spray when it's full.
   Four waves and a boss, about a minute and a half. */
(function(){
"use strict";
const A=window.GN_ARC,{clamp,mix}=A,PI=Math.PI;
const BOARDS=[
  {id:"cookout",name:"Cookout on the Moon",say:"They smelled the ribs from Jupiter.",plate:"p-yard",sky:"#120a2e",boss:"queen",bossName:"Queen Skeeter",hue:0},
  {id:"swamp",name:"The Green Swamp",say:"Warm water, big moon, bad idea.",plate:"p-circuit",sky:"#06261c",boss:"feedback",bossName:"DJ Feedback",hue:95},
  {id:"eye",name:"Eye of the Storm",say:"The wind pushes you around, and them too.",plate:"p-storm",sky:"#33170a",boss:"cyclone",bossName:"Miss Cyclone",hue:200,wind:1}];
/* what falls out of the beetles */
const GIFTS={wide:"More shots",quick:"Faster shots",shield:"Shield",heart:"One heart back"};
function make(o){
  const S=A.crew(Object.assign({hearts:3},o)),B=BOARDS[S.board%BOARDS.length],hard=S.board,n=S.n,R=S.rnd;
  Object.assign(S,{cab:"bugs",B,bugs:[],shots:[],stings:[],gifts:[],wave:0,waveT:0,diveAt:3,boss:null,rest:1.2,puffs:[],best:0});
  const home=i=>800+(i-(Math.min(A.CAP,S.order.length)-1)/2)*170;
  S.enter=p=>{p.x=clamp(home(S.on().indexOf(p)),120,1480);p.y=780;p.vx=p.vy=0;p.wide=0;p.quick=0;p.cool=0};
  S.on().forEach((p,i)=>{p.x=home(i);p.y=780;p.wide=0;p.quick=0;p.cool=0});
  /* where a bug's place in the line is right now. The whole line sways */
  const slot=e=>[800+(e.c-(e.cols-1)/2)*118+Math.sin(S.t*.8)*70,128+e.r*92+Math.sin(S.t*1.7+e.c*.6)*8];
  const bez=(a,b,c,d,k)=>{const q=1-k;return q*q*q*a+3*q*q*k*b+3*q*k*k*c+k*k*k*d};
  function wave(k){
    const cols=clamp(5+n+(k>1?1:0),6,10),rows=k===0?2:k===3?4:3,side=R()<.5?-1:1;let i=0;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const tank=r===0&&(k>0||hard>0)&&(c===Math.floor(cols/4)||c===cols-1-Math.floor(cols/4)),d=(r%2?-1:1)*side;
      S.bugs.push({id:++S.best,k:tank?"tank":"bug",r,c,cols,hp:tank?6+n*2+hard*2:1+(n>2&&k>0?1:0)+(n>4&&k>1?1:0)+(hard&&r===1?1:0),st:"in",t:-(r*1.1+(d>0?c:cols-1-c)*.13),from:d,x:-200,y:-200,flash:0,look:(r+k)%3,rot:0});i++;
    }
    S.add("wave",800,300,null,k+1);
  }
  function boss(){const hp=(190+n*170)*(1+hard*.22);S.boss={id:B.boss,x:800,y:-260,hp,max:hp,m:"in",t:0,flash:0,k:0,face:-1};S.add("boss",800,260,null,B.bossName)}
  const sting=(x,y,vx,vy,big)=>{if(S.stings.length<90)S.stings.push({x,y,vx,vy,r:big?15:10,t:0})};
  function hitBug(e,p,d){
    e.hp-=d;e.flash=.09;if(p)S.charge(p,.014);if(e.hp>0){S.add("tink",e.x,e.y);return}
    e.dead=1;const v=e.k==="tank"?300:e.st==="dive"?150:60;S.points(p,v);if(p)p.beat++;S.add("pop",e.x,e.y,p&&p.pid,v);
    if(e.k==="tank"||R()<.035){const l=S.on().some(q=>q.hp<2)?["heart","shield","wide"]:["wide","wide","quick","shield"];S.gifts.push({k:l[Math.floor(R()*l.length)],x:e.x,y:e.y,t:0})}
  }
  function bossStep(b,dt){
    b.t+=dt;b.flash=Math.max(0,b.flash-dt);const low=b.hp<b.max*.45,q=S.any();
    if(b.m==="in"){b.y=mix(-260,215,Math.min(1,b.t/1.8));if(b.t>2){b.m="float";b.t=0}return}
    if(b.m==="float"){b.x+=(800+Math.sin(S.t*.7)*430-b.x)*dt*1.6;b.y+=(215+Math.sin(S.t*1.3)*30-b.y)*dt*3;if(b.t>(low?1.1:1.7)){b.t=0;b.m=["fan","rush","call"][b.k++%3];b.n=0;if(b.m==="rush"){b.tx=q?clamp(q.x,220,1380):800;S.add("warn",b.tx,500)}}return}
    /* a fan of stingers with one hole in it: find the hole */
    if(b.m==="fan"){if(b.t>.55&&b.n<(low?3:2)+(hard>1?1:0)){b.t=.55-.75;const m=9+Math.min(4,n),hole=1+Math.floor(R()*(m-3));for(let i=0;i<m;i++){if(i===hole||i===hole+1)continue;const a=PI*(.14+.72*i/(m-1));sting(b.x+Math.cos(a)*90,b.y+80,Math.cos(a)*300,Math.sin(a)*(300+hard*30),1)}b.n++;S.add("fan",b.x,b.y)}
      if(b.n>=(low?3:2)+(hard>1?1:0)&&b.t>.5){b.m="float";b.t=0}return}
    /* comes straight down one lane, after showing which one */
    if(b.m==="rush"){if(b.t<1){b.x+=(b.tx-b.x)*dt*6}else if(b.t<1.75){b.y=mix(215,720,Math.pow((b.t-1)/.75,2));if(!b.n){b.n=1;S.add("dive",b.x,b.y)}}else if(b.t<3)b.y=mix(720,215,(b.t-1.75)/1.25);else{b.m="float";b.t=0}
      S.on().forEach(p=>{if(b.t>1&&Math.abs(p.x-b.x)<130&&Math.abs(p.y-b.y)<120)S.hurt(p)});return}
    if(b.m==="call"){if(!b.n){b.n=1;const m=3+Math.ceil(n/2)+hard;for(let i=0;i<m;i++)S.bugs.push({id:++S.best,k:"bug",r:3,c:i,cols:m,hp:1,st:"in",t:-i*.12,from:i%2?1:-1,x:-200,y:-200,flash:0,look:i%3,rot:0,quickDive:1});S.add("call",b.x,b.y)}if(b.t>1.2){b.m="float";b.t=0}}
  }
  S.step=dt=>{
    S.t+=dt;S.shake=Math.max(0,S.shake-dt);S.people(dt);const live=!S.over,l=S.on(),wind=B.wind?Math.sin(S.t*.45)*85:0;S.wind=wind;
    l.forEach(p=>{
      const i=p.in;p.vx+=(i.x*690+wind-p.vx)*Math.min(1,dt*14);p.vy+=(-i.y*470-p.vy)*Math.min(1,dt*14);p.x=clamp(p.x+p.vx*dt,60,1540);p.y=clamp(p.y+p.vy*dt,520,820);p.cool-=dt;
      if(live&&p.cool<=0&&(S.bugs.length||S.boss||S.rest<.9)){p.cool=p.quick>0?.125:.19;const m=1+p.wide;for(let k=0;k<m;k++){const a=(k-(m-1)/2);S.shots.push({x:p.x+a*17,y:p.y-52,vx:a*75,vy:-1150,p})}S.add("pew",p.x,p.y,p.pid)}
      p.quick=Math.max(0,p.quick-dt);
      if(live&&p.mt>=1&&S.tap(p,"s")){p.mt=0;S.stings.length=0;S.puffs.push({x:p.x,y:p.y-60,t:0,p});S.add("spray",p.x,p.y,p.pid)}
    });
    /* the spray rolls up the screen and gets everything it touches */
    S.puffs.forEach(f=>{const was=f.t;f.t+=dt;const y=f.y-f.t*1150;S.bugs.forEach(e=>{if(!e.dead&&!(f.got||(f.got={}))[e.id]&&Math.abs(e.y-y)<90){f.got[e.id]=1;hitBug(e,f.p,6)}});if(S.boss&&!f.boss&&y<S.boss.y+120){f.boss=1;S.boss.hp-=40+n*4;S.boss.flash=.2;S.points(f.p,400)}S.stings=S.stings.filter(s=>Math.abs(s.y-y)>90);if(was>1)f.dead=1});S.puffs=S.puffs.filter(f=>!f.dead);
    S.shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<-30){s.dead=1;return}
      for(const e of S.bugs)if(!e.dead&&e.t>0&&Math.abs(e.x-s.x)<(e.k==="tank"?56:46)&&Math.abs(e.y-s.y)<(e.k==="tank"?50:40)){s.dead=1;hitBug(e,s.p,1);return}
      const b=S.boss;if(b&&b.hp>0&&b.m!=="in"&&Math.abs(b.x-s.x)<125&&Math.abs(b.y-s.y)<115){s.dead=1;b.hp-=1;b.flash=.06;S.points(s.p,10);S.charge(s.p,.008);S.add("tink",s.x,s.y)}});
    S.shots=S.shots.filter(s=>!s.dead);
    S.bugs.forEach(e=>{
      e.t+=dt;e.flash=Math.max(0,e.flash-dt);const [sx,sy]=slot(e);
      if(e.st==="in"){if(e.t<=0)return;const k=Math.min(1,e.t/2),f=e.from,px=e.x,x=bez(800+f*980,800+f*260,800-f*820,sx,k),y=bez(300,820,420,sy,k);e.rot=clamp((x-px)*.02,-.5,.5);e.x=x;e.y=y;if(k>=1){e.st="line";e.rot=0;if(e.quickDive)e.dv=S.t+.3+R()*1.4}}
      else if(e.st==="line"){e.x=sx;e.y=sy;if(e.dv&&S.t>e.dv)dive(e)}
      else if(e.st==="dive"){const q=e.at&&e.at.st==="on"?e.at:S.near(e.x,e.y);e.vy=Math.min(e.top,e.vy+520*dt);if(q&&e.y<640)e.vx+=clamp((q.x-e.x)*2.2,-420,420)*dt*2.4;e.vx*=1-dt*.9;e.x+=(e.vx+Math.sin(e.t*5)*130)*dt;e.y+=e.vy*dt;e.rot=clamp(e.vx*.0012,-.5,.5);
        if(!e.shot&&e.y>300&&q){e.shot=1;const d=Math.hypot(q.x-e.x,q.y-e.y)||1;sting(e.x,e.y+30,(q.x-e.x)/d*330,Math.max(180,(q.y-e.y)/d*(330+hard*35)))}
        if(e.y>990){e.st="back";e.t=0;e.y=-80;e.x=sx}}
      else if(e.st==="back"){e.x=sx;e.y=mix(-80,sy,Math.min(1,e.t/.9));e.rot=0;if(e.t>=.9){e.st="line";if(e.quickDive)e.dv=S.t+1+R()*2}}
      if(e.st!=="line")l.forEach(p=>{if(!e.dead&&e.t>0&&Math.abs(p.x-e.x)<62&&Math.abs(p.y-e.y)<56){if(S.hurt(p))hitBug(e,null,3)}});
    });
    function dive(e){const q=S.any();e.st="dive";e.t=.01;e.vx=(e.c<e.cols/2?-1:1)*230;e.vy=-160;e.top=390+hard*45+S.wave*18;e.shot=0;e.dv=0;e.at=q;S.add("dive",e.x,e.y)}
    S.bugs=S.bugs.filter(e=>!e.dead);
    if(live&&S.t>S.diveAt&&!S.boss){const c=S.bugs.filter(e=>e.st==="line"&&!e.quickDive);if(c.length){dive(c[Math.floor(R()*c.length)]);if(n>2&&c.length>3&&R()<.5)dive(c.filter(e=>e.st==="line")[0])}S.diveAt=S.t+Math.max(.45,1.75-S.wave*.2-hard*.22-n*.07)}
    S.stings.forEach(s=>{s.t+=dt;s.x+=(s.vx+wind*.3)*dt;s.y+=s.vy*dt;l.forEach(p=>{if(!s.dead&&p.inv<=0&&Math.hypot(p.x-s.x,p.y-s.y)<34+s.r*.4){s.dead=1;S.hurt(p)}});if(s.y>940||s.y<-60||s.x<-60||s.x>1660)s.dead=1});S.stings=S.stings.filter(s=>!s.dead);
    S.gifts.forEach(g=>{g.t+=dt;g.y+=185*dt;g.x=clamp(g.x+Math.sin(g.t*3)*50*dt,50,1550);const p=l.find(p=>Math.hypot(p.x-g.x,p.y-g.y)<78);if(p){g.dead=1;if(g.k==="wide")p.wide=Math.min(3,p.wide+1);else if(g.k==="quick")p.quick=14;else if(g.k==="shield")p.shield=1;else p.hp=Math.min(S.hearts,p.hp+1);S.points(p,50);S.add("gift",p.x,p.y,p.pid,GIFTS[g.k])}if(g.y>930)g.dead=1});S.gifts=S.gifts.filter(g=>!g.dead);
    const b=S.boss;if(b&&b.hp>0&&live)bossStep(b,dt);
    if(b&&b.hp<=0&&b.m!=="dead"){b.m="dead";b.t=0;S.bugs.forEach(e=>{e.dead=1;S.add("pop",e.x,e.y)});S.stings.length=0;S.add("bossdown",b.x,b.y);S.shake=.6;S.end(true)}
    if(b&&b.m==="dead")b.t+=dt;
    if(live&&!S.bugs.length&&!b){S.rest-=dt;if(S.rest<=0){if(S.wave<4){wave(S.wave++);S.diveAt=S.t+3.4}else boss();S.rest=1.3}}
  };
  return S;
}
/* dodge what's coming, then get under somebody */
function cpu(S,pid){
  const p=S.players[pid],i=A.thumbs(p);if(p.st!=="on")return i;if(S.t<i.at)return i;i.at=S.t+.09;let push=0;
  const seen=(x,y,r)=>{const dx=p.x-x,dy=p.y-y;if(dy>-60&&dy<300&&Math.abs(dx)<r)push+=(dx>=0?1:-1)*(1-Math.abs(dx)/r)*(1-dy/340)};
  S.stings.forEach(s=>seen(s.x+s.vx*.25,s.y,95));S.bugs.forEach(e=>{if(e.st!=="line"&&e.t>0)seen(e.x,e.y,130)});const b=S.boss;if(b&&b.m==="rush"&&b.t<2)seen(b.tx,p.y-20,230);
  if(p.x<140)push+=.4;if(p.x>1460)push-=.4;
  if(Math.abs(push)>.12)i.x=clamp(push*3,-1,1);
  else{const g=S.gifts.find(g=>g.y>300&&Math.abs(g.x-p.x)<420),e=g||b&&b.hp>0&&b||S.bugs.filter(e=>e.t>0).sort((a,c)=>Math.abs(a.x-p.x-(p.i-S.n/2)*60)-Math.abs(c.x-p.x-(p.i-S.n/2)*60))[0],d=e?e.x+(e.st==="line"?Math.cos(S.t*.8)*28:0)-p.x:0;i.x=Math.abs(d)<14?0:clamp(d/90,-1,1)}
  i.y=p.y<770?-1:0;if(p.mt>=1&&(S.stings.length>7||S.bugs.length>9||b))i.s++;return i;
}
A.CABS.bugs={id:"bugs",name:"Skeeters",kind:"Space shooter",say:"Giant robot mosquitoes. Everybody gets a ship.",how:["Slide to move. Your ship shoots by itself.","Fill the Bug Spray, then let it go."],pad:{s:"Bug Spray"},boards:BOARDS,make,cpu,GIFTS};
})();
