/* Square Up: the fight itself, with no screen and no phones in it, so a test can play it as easily as the family.
   Metres and seconds. x runs right, y is up, and a fighter's y is the soles of their feet. step(dt) moves everything on; what just happened
   is left in `ev` as [what, x, y, pid, more] for the sounds, the sparks and the phones.
   Getting hit never knocks anybody out by itself. It makes you more SHOOK (a percent), and the more shook you are, the farther the next hit sends you.
   You're only out when you fly past the edge of the arena (stage.zone).
   The state has the same shape as games/run-sim.js, because games/run3d.js draws both. */
window.GN_BRAWL=(function(){
"use strict";
const R=window.GN_RUN,ST=window.GN_BRAWLSTAGES,MV=window.GN_MOVES;
const CAP=8,HW=.42,TALL=2.1,RUN=8.6,JUMP=15.2,HOP2=14.2,RISE=18.5,AMMO=2,RELOAD=2.1,GOAL=10,HOLD=10,RAD=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(a,b,d)=>Math.abs(a-b)<d;

/* ---------- who fights how. w: heavy ones are hard to send flying · run, jump, pow: next to everybody else ----------
   trick: the button everybody has twice, then it fills up again. The super (their special move from games/run-moves.js) is charged by hitting and by getting hit */
const F={
  ennis:{w:1.05,run:.96,jump:1,pow:1.03,kind:"Builder",trick:{k:"shot",name:"Rolled Plans",say:"Throws a roll of blueprints straight ahead.",v:19,g:0,t:.8,dmg:7,kb:6,gr:.6,ang:30,r:.5}},
  coral:{w:.99,run:1.05,jump:1.03,pow:1.02,kind:"Planner",trick:{k:"back",name:"Follow Up",say:"Throws the clipboard. It hits going out and coming back.",v:17,g:0,t:1.3,dmg:5,kb:5,gr:.5,ang:45,r:.55,pierce:1}},
  essence:{w:1.06,run:1,jump:1,pow:1.04,kind:"Lifter",trick:{k:"rush",name:"Full Send",say:"Charges shoulder first through everybody.",v:19,t:.32,dmg:9,kb:7,gr:.8,ang:40}},
  eden:{w:1.01,run:1.08,jump:1.1,pow:1.03,kind:"Baller",trick:{k:"shot",name:"Bounce Pass",say:"A basketball that keeps bouncing down the floor.",v:12.5,vy:3,g:30,bounce:10.5,t:2,dmg:7,kb:6,gr:.6,ang:55,r:.5}},
  smooth:{w:1.02,run:.98,jump:1,pow:1.04,kind:"Crooner",trick:{k:"pulse",name:"Bass Drop",say:"A ring of sound that pushes everybody back.",r:3.6,dmg:6,kb:9,gr:.45,ang:35}},
  auntie:{w:1.06,run:.92,jump:.96,pow:1,kind:"Cook",trick:{k:"lob",name:"Hot Plate",say:"Lobs a hot plate. Stay off the spot where it lands.",v:9.5,vy:11,g:28,t:2.4,dmg:6,kb:5,gr:.45,ang:75,r:.5,puddle:1.8}},
  unc:{w:1.08,run:.88,jump:.94,pow:.98,kind:"Bones player",trick:{k:"spread",name:"Three Bones",say:"Slaps down three dominoes at once.",v:16,g:0,t:.45,dmg:3,kb:4,gr:.3,ang:35,r:.38}},
  puffs:{w:1.02,run:1.12,jump:1.12,pow:1.2,kind:"Trickster",trick:{k:"trap",name:"Chewed Gum",say:"Leaves gum on the floor. Whoever steps in it sticks.",t:12,dmg:8,r:1.15}},
  locs:{w:1.05,run:1.06,jump:1.02,pow:1.1,kind:"Surfer",trick:{k:"rush",name:"Undertow",say:"Slides in low and flips people up.",v:16,t:.42,dmg:9,kb:10,gr:.65,ang:80,low:1}},
  fro:{w:1,run:1.02,jump:1.05,pow:1.05,kind:"Dancer",trick:{k:"spin",name:"Spin Move",say:"Spins right through the crowd.",v:8.5,t:.6,dmg:3,kb:4,gr:.35,ang:60}},
  cap:{w:1.02,run:1,jump:1,pow:1.05,kind:"Pitcher",trick:{k:"shot",name:"Heater",say:"The fastest thing in the room.",v:29,g:0,t:.6,dmg:6,kb:6,gr:.55,ang:25,r:.36}},
  queen:{w:1,run:.98,jump:1.04,pow:1.03,kind:"Royalty",trick:{k:"seek",name:"Throw Shade",say:"A slow crown that follows people around.",v:7,g:0,t:2.2,dmg:5,kb:5,gr:.45,ang:55,r:.45}}
};
const of=av=>F[av]||F.smooth;
/* ---------- the hits everybody has. s: wind-up, a: it can land until, e: it's over. box: [back, front, bottom, top] from where you stand.
   kb and gr: how hard it sends you, and how much more when you're shook. ang: 0 is straight ahead, 90 is straight up */
const HIT={
  jab1:{s:.04,a:.11,e:.2,dmg:3,kb:3,gr:.12,ang:20,box:[-.2,1.75,.7,1.9]},
  jab2:{s:.04,a:.11,e:.2,dmg:3,kb:3,gr:.12,ang:20,box:[-.2,1.75,.7,1.9]},
  jab3:{s:.06,a:.15,e:.34,dmg:6,kb:8,gr:.75,ang:38,box:[-.2,2,.5,2]},
  side:{s:.09,a:.24,e:.42,dmg:9,kb:7,gr:.8,ang:36,box:[-.2,1.8,.1,1.5],lunge:12.5},
  up:{s:.06,a:.2,e:.36,dmg:8,kb:9.5,gr:.62,ang:84,box:[-1,1.3,.9,3.6]},
  low:{s:.07,a:.2,e:.36,dmg:7,kb:8,gr:.5,ang:66,box:[-1.8,1.8,-.1,.9]},
  air:{s:.05,a:.24,e:.36,dmg:8,kb:7,gr:.72,ang:42,box:[-.7,1.75,.1,1.9]},
  airup:{s:.05,a:.2,e:.34,dmg:7,kb:8,gr:.68,ang:82,box:[-.9,1.2,1.1,3.5]},
  slam:{s:.12,a:1.4,e:1.5,dmg:10,kb:8,gr:.65,ang:70,box:[-.7,.7,-.7,1]},
  rise:{s:0,a:.26,e:.3,dmg:6,kb:8,gr:.45,ang:80,box:[-.8,.9,.3,2.8]},
  big:{s:.08,a:.2,e:.5,dmg:12,kb:9,gr:1,ang:40,box:[-.2,2.3,.2,2.2],lunge:5}
};
const ITEMS={tea:{name:"Sweet Tea",say:"35 percent less shook"},sauce:{name:"Hot Sauce",say:"Hits harder for a while"},shoes:{name:"Fresh Kicks",say:"Faster for a while"},gold:{name:"Gold Record",say:"Super ready"}};
const MODES={last:{name:"Last One Standing",say:"Everybody for themselves. Three chances each."},teams:{name:"Two Teams",say:"Red against blue. Your own team can't hurt you."},records:{name:"Record Grab",say:"Two teams. Get "+GOAL+" records and hold them for "+HOLD+" seconds."}};

function make(o){
  const stage=ST.get(o.stage),L=stage.L,Z=stage.zone,TEAMS=o.mode!=="last",REC=o.mode==="records",MAX=o.lives||3;
  const S={t:0,ev:[],stage,L,A:L.arena,G:1,mode:o.mode||"last",players:{},order:o.order.slice(),bots:[],balls:[],steps:[],stars:[],haz:[],recs:[],gate:0,cam:{x:0,y:.4,hw:13},asp:2.1,boss:null,won:0,over:false,done:false,shake:0,wind:0,pull:0,calm:0,boost:0,fx:[],shots:[],traps:[],items:[],rings:[],beams:[],slow:1,lights:false,hold:{team:-1,t:HOLD},score:[0,0],winner:null};
  const thin=S.thin=L.thin.map(s=>({...s,use:0,gone:0})),springs=S.springs=L.springs.map(s=>({...s,hit:0})),movers=S.movers=L.movers.map(m=>({...m,k:"mover",x0:m.x,y0:m.y,h:.5,dx:0,dy:0}));
  const [hx0,hx1,hy]=stage.home,cat=S.cat={x:hx0+2,y:hy,mode:"follow",nap:false,set:false,face:1,spring:0,deck:null,form:"",t:0,next:8,go:0,to:hx0+4};
  const P=S.players,all=()=>S.order.map(p=>P[p]),on=()=>all().filter(p=>p.st==="on"),ev=(k,x,y,pid,m)=>S.ev.push([k,x,y,pid,m]);
  /* where the ground is under a spot, so nobody starts or comes back over a hole */
  const safeX=x=>{let b=null,d=1e9;L.solids.forEach(s=>{const c=clamp(x,s.x+1,s.x+s.w-1);if(Math.abs(c-x)<d){d=Math.abs(c-x);b=c}});return b};
  const n0=Math.min(CAP,S.order.length);
  S.order.forEach((pid,i)=>{const av=(o.av||{})[pid]||"smooth",f=of(av),k=n0<2?.5:(i%CAP)/(n0-1),x=safeX(-9.5+19*k),team=TEAMS?(o.team||{})[pid]||0:i;
    P[pid]={pid,av,f,move:MV.of(av),team,st:i<CAP?"on":"bench",x,y:hy+.02,vx:0,vy:0,face:x>0?-1:1,on:null,coy:0,buf:0,dj:1,up:1,run:0,
      pct:0,stock:REC?99:MAX,mt:0,ammo:AMMO,re:0,stun:0,hl:0,inv:2,shield:0,gd:1,gt:0,daze:0,slowed:0,stick:0,hot:0,quick:0,cast:0,at:null,rush:null,combo:0,ct:0,charge:-1,hang:null,bt:0,by:null,byT:-9,kos:0,outs:0,dealt:0,recs:0,out:0,place:0,
      /* what games/run3d.js asks about */show:0,smash:0,slam:0,skin:0,cd:0,cd0:1,power:"ball",in:{x:0,y:0,jh:0,j:0,ah:0,a:0,t:0,s:0},sj:0,sa:0,st1:0,ss:0,pose:null,rot:0}});
  const foes=p=>on().filter(q=>q.team!==p.team),alive=p=>p.stock>0,wide=p=>p.f.w*(p.hot>0?1.06:1);
  const solidNow=s=>!s.gone&&R.beatOn(s,S.t),floors=()=>[...L.solids,...thin.filter(solidNow),...movers,...S.steps];

  /* ---------- getting hit ---------- */
  function fly(p,v,ang,dir){const a=ang*RAD;p.vx=Math.cos(a)*v*dir;p.vy=Math.sin(a)*v;p.on=null;p.coy=0;p.stun=clamp(.1+v*.026,.14,1);p.at=null;p.rush=null;p.charge=-1;p.hang=null;p.slam=0;p.dj=1;p.up=1}
  function meter(p,n){if(p.cast>0)return;const w=p.mt;p.mt=Math.min(1,p.mt+n);if(w<1&&p.mt>=1)ev("ready",p.x,p.y,p.pid)}
  /* by: who did it, or null for the arena and for Sahab. h: {dmg,kb,gr,ang}. Gives back true when it landed */
  function hit(q,by,h,dir,o={}){
    if(q.st!=="on"||q.inv>0||q.cast>0)return false;const hx=q.x,hy0=q.y+1.1;
    if(q.shield>0&&!o.through){
      if(by&&q.gt<.13){by.stun=Math.max(by.stun,.42);by.at=null;by.rush=null;meter(q,.12);ev("nope",hx,hy0,q.pid,by.pid);return false}
      q.gd-=h.dmg*.035;q.vx=dir*(3+h.dmg*.3);ev("guard",hx,hy0,q.pid,by&&by.pid);
      if(q.gd<=0){q.gd=.5;q.shield=0;q.daze=1.7;q.vy=7;q.on=null;ev("crack",hx,hy0,q.pid,by&&by.pid)}return false}
    const pow=(by?by.f.pow*(by.hot>0?1.35:1):1)*(o.k||1),dmg=h.dmg*pow;q.pct=Math.min(999,q.pct+dmg);
    const v=(h.kb+h.gr*q.pct*(.45+dmg*.055)*.145)*(.55+.45*pow)/wide(q);
    q.daze=0;q.stick=0;fly(q,v,h.ang,dir);const lag=clamp(.03+dmg*.006,.04,.15);q.hl=lag;if(by&&!o.far)by.hl=Math.max(by.hl,lag*.8);
    if(by&&by!==q){by.dealt+=dmg;q.by=by.pid;q.byT=S.t;meter(by,dmg/125)}meter(q,dmg/230);
    S.shake=Math.max(S.shake,clamp(v*.016-.1,0,.5));S.rings.push({x:hx,y:hy0,t:0,r:clamp(v*.09,.7,2.6),c:by?by.pid:null});ev("hit",hx,hy0,q.pid,{by:by&&by.pid,v,d:dmg});
    if(REC&&dmg>=7&&q.recs>0){spill(q,1)}return true;
  }
  function boxHit(p,h,b){const f=p.face,x0=p.x+(f>0?b[0]:-b[1]),x1=p.x+(f>0?b[1]:-b[0]),y0=p.y+b[2],y1=p.y+b[3];return q=>q.x+HW>x0&&q.x-HW<x1&&q.y<y1&&q.y+TALL>y0}
  const push=(p,q)=>Math.abs(q.x-p.x)<.25?p.face:Math.sign(q.x-p.x);

  /* ---------- hitting ---------- */
  function start(p,k,pow){const h=HIT[k];p.at={k,h,t:0,seen:{},pow:pow||1};p.charge=-1;if(h.lunge&&k!=="big"||k==="big")p.vx=p.face*h.lunge;ev("swing",p.x+p.face,p.y+1.1,p.pid,k)}
  function attack(p){
    const i=p.in,ax=Math.abs(i.x)>.45,u=i.y>.5,d=i.y<-.5;if(ax)p.face=Math.sign(i.x);
    if(p.on){if(u)start(p,"up");else if(d)start(p,"low");else if(ax)start(p,"side");else{p.combo=S.t-p.ct<.55?p.combo%3+1:1;p.ct=S.t+.2;start(p,"jab"+p.combo)}}
    else if(u)start(p,"airup");else if(d){start(p,"slam");p.slam=1;p.vy=7;p.vx*=.3}else start(p,"air");
  }
  function swing(p,dt){
    const a=p.at,h=a.h;a.t+=dt;
    if(a.k==="slam"){if(a.t>h.s){p.vy=-27;p.vx*=.9}if(p.on&&a.t>h.s){ev("slam",p.x,p.y,p.pid);S.shake=Math.max(S.shake,.25);foes(p).forEach(q=>{if(!a.seen[q.pid]&&near(q.x,p.x,2.5)&&near(q.y,p.y,1.4))hit(q,p,{dmg:6,kb:8,gr:.5,ang:70},push(p,q))});p.slam=0;p.at=null;p.hl=.12;return}}
    if(a.t>=h.s&&a.t<=h.a)foes(p).forEach(q=>{if(a.seen[q.pid]||!boxHit(p,h,h.box)(q))return;a.seen[q.pid]=1;
      /* a slam that meets somebody in the air sends them down with you, unless there's floor right there */
      if(a.k==="slam"&&!q.on&&q.y<p.y+.6){if(hit(q,p,{...h,ang:-70},push(p,q),{k:.8}))p.vy=9,p.slam=0,p.at=null,p.dj=1;return}
      hit(q,p,h,["up","airup","low"].includes(a.k)?push(p,q):p.face,{k:a.pow})});
    if(p.at&&a.t>=h.e){p.at=null;p.slam=0}
  }
  /* ---------- tricks ---------- */
  function shot(p,q,o){S.shots.push(Object.assign({k:p.av,pid:p.pid,x:p.x+p.face*.9,y:p.y+1.15,vx:p.face*q.v,vy:q.vy||0,t:q.t,t0:q.t,q,seen:{},face:p.face},o))}
  function trick(p){
    if(p.in.y>.5){if(!p.up)return;p.up=0;p.vy=RISE;p.vx=p.face*3+p.in.x*4;p.on=null;p.coy=0;p.at={k:"rise",h:HIT.rise,t:0,seen:{},pow:1};p.slam=0;p.hang=null;ev("rise",p.x,p.y+.5,p.pid);return}
    if(p.ammo<1){ev("empty",p.x,p.y+1,p.pid);return}
    const q=p.f.trick;p.ammo--;p.act=.32;if(Math.abs(p.in.x)>.45)p.face=Math.sign(p.in.x);ev("trick",p.x+p.face,p.y+1.1,p.pid,q.k);
    if(["shot","back","lob","seek"].includes(q.k))shot(p,q);
    if(q.k==="spread")[-3,0,3.2].forEach(vy=>shot(p,q,{vy}));
    if(q.k==="rush"||q.k==="spin")p.rush={q,t:q.t,seen:{},n:0};
    if(q.k==="pulse"){S.rings.push({x:p.x,y:p.y+1,t:0,r:q.r*1.1,c:p.pid,big:1});foes(p).forEach(f=>{if(Math.hypot(f.x-p.x,f.y-p.y)<q.r+.4)hit(f,p,q,push(p,f),{far:1})})}
    if(q.k==="trap"){S.traps=S.traps.filter((t,i,l)=>t.pid!==p.pid||l.filter(z=>z.pid===p.pid).indexOf(t)>0||l.filter(z=>z.pid===p.pid).length<2);S.traps.push({k:"gum",pid:p.pid,x:p.x+p.face*.9,y:p.y+.4,vy:0,t:q.t,arm:.35,q})}
  }
  function rush(p,dt){
    const r=p.rush,q=r.q;r.t-=dt;if(q.k==="rush"){p.vx=p.face*q.v;p.vy=Math.max(p.vy,-1)}else{p.vx=p.face*q.v*.7+p.in.x*q.v*.5;p.vy=Math.max(p.vy,-3)}
    const beat=Math.floor((q.t-r.t)/.15);if(q.k==="spin"&&beat!==r.n){r.n=beat;r.seen={}}
    foes(p).forEach(f=>{if(r.seen[f.pid]||!near(f.x,p.x+(q.k==="spin"?0:p.face*.5),q.k==="spin"?1.7:1.3)||!near(f.y,p.y,1.7))return;r.seen[f.pid]=1;hit(f,p,q,q.k==="spin"?push(p,f):p.face,{far:q.k==="spin"})});
    if(r.t<=0){p.rush=null;p.vx*=.4}
  }
  function shots(dt){
    for(const s of S.shots){
      const q=s.q;s.t-=dt;s.lx=s.x;s.ly=s.y;const me=P[s.pid];
      if(q.k==="back"&&s.t<s.t0*.62&&me){if(!s.home){s.home=1;s.seen={}}const a=Math.atan2(me.y+1.1-s.y,me.x-s.x);s.vx+=(Math.cos(a)*q.v*1.15-s.vx)*Math.min(1,dt*7);s.vy+=(Math.sin(a)*q.v*1.15-s.vy)*Math.min(1,dt*7);if(near(s.x,me.x,.8)&&near(s.y,me.y+1.1,1.2)){s.t=0;me.ammo=Math.min(AMMO,me.ammo+.5)}}
      if(q.k==="seek"&&me){const f=foes(me).filter(f=>f.inv<=0).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(f){const a=Math.atan2(f.y+1-s.y,f.x-s.x);s.vx+=(Math.cos(a)*q.v-s.vx)*Math.min(1,dt*2.4);s.vy+=(Math.sin(a)*q.v-s.vy)*Math.min(1,dt*2.4)}}
      s.vy-=(q.g||0)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      /* a guard sends a shot back where it came from */
      if(me)for(const f of foes(me)){if(s.t<=0)break;if(s.seen[f.pid]||!near(f.x,s.x,HW+q.r)||s.y+q.r<f.y||s.y-q.r>f.y+TALL)continue;if(f.inv>0||f.cast>0)continue;s.seen[f.pid]=1;
        const was=f.shield>0&&f.gt<.13;hit(f,was?null:me,s.big||q,Math.sign(s.vx)||s.face,{far:1});if(was){s.pid=f.pid;s.vx*=-1.3;s.seen={[f.pid]:1};s.t=q.t;s.home=0;ev("nope",f.x,f.y+1,f.pid,me.pid);break}if(!q.pierce&&!s.big)s.t=0}
      if(s.t>0&&(q.g||0)>0&&s.vy<0)for(const f of floors())if(s.x>f.x&&s.x<f.x+f.w&&s.ly-q.r*.8>=f.y-.1&&s.y-q.r*.8<=f.y){if(q.bounce){s.y=f.y+q.r*.8;s.vy=q.bounce;ev("bounce",s.x,s.y)}else{s.t=0;if(q.puddle){S.traps.push({k:"plate",pid:s.pid,x:s.x,y:f.y,vy:0,t:q.puddle,arm:0,q,still:1});ev("splat",s.x,f.y,s.pid)}}break}
      if(!q.g&&!s.big&&L.solids.some(f=>s.x>f.x&&s.x<f.x+f.w&&s.y<f.y-.1))s.t=0;
    }
    S.shots=S.shots.filter(s=>s.t>0&&Math.abs(s.x)<Z[0]+8);
    for(const t of S.traps){
      t.t-=dt;t.arm-=dt;if(!t.still){t.ly=t.y;t.vy-=30*dt;t.y+=t.vy*dt;for(const f of floors())if(t.x>f.x&&t.x<f.x+f.w&&t.ly>=f.y-.1&&t.y<=f.y){t.y=f.y;t.vy=0}if(t.y<Z[1])t.t=0}
      const me=P[t.pid];if(!me||t.arm>0)continue;
      for(const f of foes(me))if(f.inv<=0&&near(f.x,t.x,t.k==="plate"?1.5:t.q.r)&&f.y<t.y+.5&&f.y>t.y-.4){
        if(t.k==="gum"){f.stick=1.5;f.vx=0;f.pct+=t.q.dmg;f.by=me.pid;f.byT=S.t;meter(me,.05);t.t=0;ev("stuck",f.x,f.y+.5,f.pid,me.pid);break}
        if(!t.seen||S.t-(t.seen[f.pid]||-9)>.8){(t.seen=t.seen||{})[f.pid]=S.t;hit(f,me,{dmg:4,kb:7,gr:.3,ang:78},push(t.x<f.x?{x:t.x,face:1}:{x:t.x,face:-1},f),{far:1})}}
    }
    S.traps=S.traps.filter(t=>t.t>0);
  }
  /* ---------- supers: the same twelve special moves as in Run It Back, turned on each other ---------- */
  function around(p,r,h,o){foes(p).forEach(q=>{if(Math.hypot(q.x-p.x,(q.y-p.y)*.8)<r)hit(q,p,h,push(p,q),Object.assign({far:1,through:1},o))})}
  const later=[];const wait=(t,fn)=>later.push({t:S.t+t,fn});
  function huge(p,v,h,r,t){S.shots.push({k:"big",pid:p.pid,x:p.x+p.face*1.5,y:p.y+1.45,vx:p.face*v,vy:0,t,t0:t,q:{r,pierce:1},big:h,prop:p.move.prop,seen:{},face:p.face})}
  const SUPER={
    ennis(p){for(let i=0;i<4;i++)S.steps.push({k:"step",road:1,x:p.x+(p.face>0?i*4-1:-i*4-3),w:4.05,y:(p.on?p.y:Math.max(p.y,0))+.02+i*.02,h:.3,t:7});around(p,7,{dmg:14,kb:11,gr:.85,ang:70})},
    coral(p){foes(p).forEach(q=>{q.slowed=5});all().forEach(q=>{if(q.team===p.team&&q.st==="on"){q.quick=6;q.ammo=AMMO}});around(p,6,{dmg:12,kb:10,gr:.8,ang:45})},
    essence(p){S.shake=.6;foes(p).forEach(q=>{const c=Math.hypot(q.x-p.x,q.y-p.y);if(c<5)hit(q,p,{dmg:18,kb:11,gr:.9,ang:62},push(p,q),{far:1,through:1});else if(q.on&&c<16)hit(q,p,{dmg:7,kb:10,gr:.35,ang:85},push(p,q),{far:1,through:1})})},
    eden(p){huge(p,17,{dmg:20,kb:11,gr:1,ang:38},1.45,1.8)},
    smooth(p){foes(p).forEach(q=>{if(Math.hypot(q.x-p.x,q.y-p.y)<12)q.slowed=5});around(p,5.5,{dmg:15,kb:10,gr:.85,ang:55})},
    auntie(p){all().forEach(q=>{if(q.team===p.team&&q.st==="on")q.pct=Math.max(0,q.pct-(q===p?35:25))});around(p,5,{dmg:9,kb:9,gr:.6,ang:50})},
    unc(p){S.shake=.6;around(p,5.5,{dmg:16,kb:10,gr:.8,ang:72})},
    puffs(p){foes(p).forEach(q=>{if(q.inv<=0&&Math.hypot(q.x-p.x,q.y-p.y)<9){q.float=1.6;q.stun=1.6;q.at=q.rush=null;q.by=p.pid;q.byT=S.t}});wait(1.6,()=>foes(p).forEach(q=>{if(q.popme){q.popme=0;hit(q,p,{dmg:20,kb:11,gr:1,ang:60},push(p,q),{far:1,through:1})}}))},
    locs(p){huge(p,13,{dmg:17,kb:11,gr:.9,ang:48},1.7,2.2)},
    fro(p){foes(p).forEach(q=>{if(q.inv<=0&&Math.hypot(q.x-p.x,q.y-p.y)<8.5){q.daze=1.5;q.dance=1.5}});wait(1.5,()=>around(p,8.5,{dmg:14,kb:10,gr:.85,ang:65}))},
    cap(p){huge(p,30,{dmg:19,kb:12,gr:1,ang:30},1.05,1.2)},
    queen(p){foes(p).forEach(q=>{if(q.inv>0||!near(q.x,p.x,9))return;if(!q.on){q.stun=.7;q.vy=-22;q.vx=0;q.pct+=12;q.by=p.pid;q.byT=S.t;ev("hit",q.x,q.y+1,q.pid,{by:p.pid,v:20,d:12})}else q.daze=1.3});wait(.75,()=>around(p,6,{dmg:9,kb:9,gr:.7,ang:75}))}
  };
  function special(p){if(p.mt<1||p.st!=="on"||S.over)return;p.mt=0;p.show=.9;p.cast=.75;p.inv=Math.max(p.inv,.9);p.stun=p.daze=0;p.at=p.rush=null;p.charge=-1;p.hang=null;p.vx=p.vy=0;p.didCast=0;ev("special",p.x,p.y+.8,p.pid);S.fx.push({k:p.move.prop,x:p.x,y:p.y,t:0,face:p.face,pid:p.pid})}

  /* ---------- in and out ---------- */
  function spill(p,n){n=Math.min(n,p.recs);const off=Math.abs(p.x)>11||p.y<-1||p.y>12;for(let i=0;i<n;i++){p.recs--;S.recs.push({x:off?(i-n/2)*.7:p.x,y:off?7:p.y+1.4,vx:(i-(n-1)/2)*2.6+(i%2?1:-1),vy:8+i%3,t:0,no:.45})}}
  function gone(p){
    const k=S.t-p.byT<7&&P[p.by]&&P[p.by]!==p?P[p.by]:null,x=clamp(p.x,-Z[0],Z[0]),y=clamp(p.y,Z[1],Z[2]);
    if(REC)spill(p,p.recs);p.stock--;p.outs++;if(k){k.kos++;if(!REC||k.team!==p.team)meter(k,.18)}ev("ko",x,y,p.pid,k&&k.pid);S.beams.push({x,y,t:0,pid:p.pid});S.shake=.5;
    Object.assign(p,{st:"bub",bt:0,pct:0,vx:0,vy:0,on:null,at:null,rush:null,charge:-1,hang:null,stun:0,daze:0,stick:0,slowed:0,hot:0,quick:0,shield:0,gd:1,float:0,popme:0,dance:0,slam:0,rot:0,ammo:AMMO,by:null,x:0,y:40});
    /* Record Grab has no last chance to wait for, so with a full bench a knockout is a turn change. Whoever sat longest goes next */
    if(REC){const b=all().filter(q=>q.st==="bench"&&q.team===p.team).sort((a,b)=>(a.sat||0)-(b.sat||0))[0];if(b){p.st="bench";p.sat=S.t;comeIn(b);return}}
    if(p.stock<=0){p.st="bench";p.out=S.t;ev("out",x,y,p.pid);const b=all().find(q=>q.st==="bench"&&q.stock>0&&(!TEAMS||q.team===p.team));if(b)comeIn(b)}
  }
  function comeIn(p){p.st="bub";p.bt=-.3;p.x=0;p.y=40}
  function bubble(p,dt){
    p.bt+=dt;const taken=on().map(q=>q.x);if(p.bt<.9){p.y=40;return}
    if(p.y>30){const spots=[-6,-2,2,6].map(safeX);p.x=spots.sort((a,b)=>Math.min(...taken.map(x=>Math.abs(x-b)),99)-Math.min(...taken.map(x=>Math.abs(x-a)),99))[0];p.y=11;ev("back",p.x,p.y,p.pid)}
    p.y-=dt*3.6;p.x=clamp(p.x+p.in.x*4*dt,-10,10);const i=p.in;if(p.y<=4.6||p.bt>1.3&&(i.j!==p.sj||i.a!==p.sa)){p.st="on";p.vy=0;p.vx=0;p.inv=2.2+(p.calm||0);p.dj=p.up=1;p.on=null;p.sj=i.j;p.sa=i.a;p.st1=i.t;p.ss=i.s;ev("pop",p.x,p.y+1,p.pid)}
  }

  /* ---------- one fighter, one tick ---------- */
  function ledge(p){
    if(p.vy>0||p.stun>0||p.at||p.rush||p.daze>0||S.t<(p.noHang||0))return;
    for(const s of L.solids)for(const d of [-1,1]){const e=d<0?s.x:s.x+s.w;if((p.x-e)*d>.05&&(p.x-e)*d<1&&p.y>s.y-2.2&&p.y<s.y-.55&&!on().some(q=>q!==p&&q.hang&&q.hang.s===s&&q.hang.d===d)){p.hang={s,d,t:0};p.x=e+d*.5;p.y=s.y-1.95;p.vx=p.vy=0;p.face=-d;p.dj=p.up=1;p.inv=Math.max(p.inv,.5);ev("grab",e,s.y,p.pid);return}}
  }
  function hanging(p,dt){const h=p.hang,i=p.in;h.t+=dt;p.vx=p.vy=0;p.run=0;
    if(p.buf>0){p.buf=0;p.hang=null;p.vy=JUMP*.98;p.vx=-h.d*3;p.noHang=S.t+.3;ev("jump",p.x,p.y,p.pid);return}
    if(i.y<-.6&&h.t>.15){p.hang=null;p.noHang=S.t+.5;return}
    if(h.t>.22&&(i.x*-h.d>.4||i.y>.5)||h.t>1.1){p.x=(h.d<0?h.s.x:h.s.x+h.s.w)-h.d*.7;p.y=h.s.y+.02;p.hang=null;p.inv=Math.max(p.inv,.25)}}
  function fighter(p,dt){
    const i=p.in,f=p.f;["inv","act","slowed","hot","quick","show"].forEach(k=>{p[k]=Math.max(0,(p[k]||0)-dt)});
    if(p.ammo<AMMO){p.ammo=Math.min(AMMO,p.ammo+dt/RELOAD*(p.pocket||1))}if(!(p.shield>0))p.gd=Math.min(1,p.gd+dt*.16);if(!REC)meter(p,dt*.004);
    /* presses are counted, so a lost message never loses one. They wait a moment if you can't act yet */
    if(i.j!==p.sj){p.sj=i.j;p.buf=.13}else p.buf-=dt;if(i.a!==p.sa){p.sa=i.a;p.bufA=.16}else p.bufA=(p.bufA||0)-dt;if(i.t!==p.st1){p.st1=i.t;p.bufT=.16}else p.bufT=(p.bufT||0)-dt;if(i.s!==p.ss){p.ss=i.s;p.bufS=.3}else p.bufS=(p.bufS||0)-dt;
    if(p.hl>0){p.hl-=dt;return}
    if(p.cast>0){const w=p.cast;p.cast-=dt;p.vx=p.vy=0;if(w>.5&&p.cast<=.5){SUPER[p.av]?SUPER[p.av](p):SUPER.smooth(p);ev("boom",p.x,p.y+1,p.pid)}return}
    if(p.bufS>0&&p.stun<=0){p.bufS=0;special(p);if(p.cast>0)return}
    if(p.hang)return hanging(p,dt);
    if(p.float>0){p.float-=dt;p.vx*=.9;p.vy=2.1;p.x+=p.vx*dt;p.y+=p.vy*dt;p.on=null;if(p.float<=0)p.popme=1;return}
    const out=p.stun>0||p.daze>0||p.stick>0;p.stun=Math.max(0,p.stun-dt);p.daze=Math.max(0,p.daze-dt);p.dance=Math.max(0,(p.dance||0)-dt);
    /* mash to get out of the gum */
    if(p.stick>0){p.stick-=dt*(p.buf>.12||p.bufA>.15?9:1)}
    const busy=out||p.at||p.rush;
    /* guard: down on thick ground. On a ledge, down drops through */
    const down=i.y<-.6&&Math.abs(i.x)<.7;let want=out?0:i.x;
    if(down&&p.on&&p.on.k!=="ground"&&!busy&&p.shield<=0){p.y-=.2;p.on=null;p.thru=.22;p.vy=-3}
    p.thru=Math.max(0,(p.thru||0)-dt);
    const g=down&&p.on&&p.on.k==="ground"&&!busy&&p.gd>.08&&p.charge<0&&p.bufA<=0;if(g){if(!(p.shield>0)){p.gt=0;p.shieldAt=S.t}else p.gt+=dt;p.shield=.05;p.gd-=dt*.13;want=0}else p.shield=0;
    if(!busy){
      if(p.bufT>0){p.bufT=0;p.charge=-1;trick(p)}
      else if(p.bufA>0){p.bufA=0;p.shield=0;if(p.on&&Math.abs(i.y)<.5)p.charge=0;else attack(p)}
      /* a tap is a quick hit. Keep holding and it turns into the big one */
      if(p.charge>=0){if(!p.on){p.charge=-1;attack(p)}else{if(!i.ah&&p.charge<.2){p.charge=-1;attack(p)}else{p.charge+=dt;if(p.charge>=.2){want=0;if(Math.abs(i.x)>.45)p.face=Math.sign(i.x);if(!p.ch){p.ch=1;ev("charge",p.x,p.y+1,p.pid)}}if(!i.ah||p.charge>1.35){const k=clamp((p.charge-.2)/.9,0,1);start(p,"big",1+k*.65)}}}}
    }
    if(p.charge<0)p.ch=0;
    if(p.at)swing(p,dt);if(p.rush)rush(p,dt);if(p.hl>0)return;
    /* running */
    const top=RUN*f.run*(p.slowed>0?.5:1)*(p.quick>0?1.3:1)*(REC?1-Math.min(.2,p.recs*.02):1),ice=p.on&&p.on.ice;
    if(p.stun>0){p.vx*=Math.exp(-dt*(p.on?3:.55));p.vx+=i.x*9*dt}
    else if(!p.rush){const w=(p.at&&p.on&&p.at.k!=="slam"?0:want)*top,a=(p.on?p.at?26:ice?w?16:5:w?80:62:w?44:12)*dt;p.vx+=clamp(w-p.vx,-a,a)}
    if(!busy&&p.on&&Math.abs(i.x)>.2&&!(p.shield>0))p.face=Math.sign(i.x);
    if(p.on){if(p.on.dx)p.x+=p.on.dx;if(p.on.dy)p.y+=p.on.dy;p.coy=.09;p.dj=p.up=1}else p.coy-=dt;
    if(p.buf>0&&!out&&!p.rush&&!(p.at&&p.at.t<p.at.h.a)){
      if(p.coy>0){p.buf=p.coy=0;p.vy=JUMP*f.jump;p.hi=1;p.on=null;p.at=null;p.shield=0;ev("jump",p.x,p.y,p.pid)}
      else if(p.dj>0){p.dj--;p.buf=0;p.vy=HOP2*f.jump;p.hi=1;p.at=null;p.slam=0;ev("double",p.x,p.y,p.pid)}}
    if(!i.jh&&p.hi&&p.vy>5&&p.stun<=0&&!(p.at&&p.at.k==="rise"))p.vy=Math.max(5,p.vy-70*dt);if(p.vy<=0)p.hi=0;
    const fast=!out&&!p.slam&&i.y<-.6&&p.vy<2;p.vy-=(p.stun>0?30:p.vy>0?37:41)*dt*(p.slowed>0?.8:1);p.vy=Math.max(p.vy,p.slam?-27:p.stun>0?-24:fast?-25:-18);
    for(const w of L.winds)if(p.x>w.a&&p.x<w.b)p.x+=R.windAt(w,S.t)*Math.sin(S.t*.45)*dt*(p.on?.4:1);
    const y0=p.y;p.x+=p.vx*dt;
    for(const s of L.solids)if(p.x+HW>s.x&&p.x-HW<s.x+s.w&&p.y<s.y-.02&&p.y+TALL>s.y-s.h){if(s.y-p.y<.4&&p.vy<=0){p.y=s.y;continue}p.x=p.x<s.x+s.w/2?s.x-HW:s.x+s.w+HW;if(p.stun<=0)p.vx=0;else p.vx*=-.4}
    p.y+=p.vy*dt;let land=null;
    if(p.vy<=0)for(const s of floors()){if(p.thru>0&&s.k!=="ground")continue;const lift=s.dy>0?s.dy:0;if(p.x+HW*.8>s.x&&p.x-HW*.8<s.x+s.w&&y0>=s.y-lift-.14&&p.y<=s.y+.02&&(!land||s.y>land.y))land=s}
    const was=p.on;p.on=land;if(land){p.y=land.y;if(!was){if(p.stun>0&&p.vy<-12){p.vy=-p.vy*.45;p.on=null;p.stun=Math.max(p.stun,.12);ev("thump",p.x,p.y,p.pid)}else{if(p.vy<-6)ev("land",p.x,p.y,p.pid);p.vy=0;p.stun=Math.min(p.stun,.08);if(p.at&&["air","airup"].includes(p.at.k))p.at=null}}else p.vy=0;if(land.crumble)land.use=land.use||.001}
    if(!p.on)ledge(p);p.run+=Math.abs(p.vx)*dt;
    /* the arena itself */
    for(const s of springs)if(near(s.x,p.x,1.15)&&p.vy<=0&&p.y>=s.y-.1&&p.y<=s.y+.55){p.vy=22;p.hi=0;p.y=s.y+.5;p.on=null;p.dj=p.up=1;s.hit=.35;ev("spring",s.x,s.y,p.pid)}
    for(const j of L.jets)if(R.jetAt(j,S.t)===2&&near(j.x,p.x,.95)&&p.y<j.y+j.h&&p.y>j.y-1)hit(p,null,{dmg:9,kb:12,gr:.45,ang:82},Math.sign(p.x-j.x)||1,{through:1})&&(p.inv=.7);
    for(const b of L.bars){const a=S.t*b.v,dx=p.x-b.x,dy=p.y+1-b.y,k=clamp(dx*Math.cos(a)+dy*Math.sin(a),-b.r,b.r);if(Math.hypot(dx-Math.cos(a)*k,dy-Math.sin(a)*k)<.8&&Math.abs(k)>.4&&p.inv<=0){if(hit(p,null,{dmg:7,kb:10,gr:.4,ang:50},Math.sign(dx)||1))p.inv=.6}}
    for(const t of S.items)if(!t.got&&near(t.x,p.x,1)&&near(t.y,p.y+.6,1.5)){t.got=1;if(t.k==="tea")p.pct=Math.max(0,p.pct-35);if(t.k==="sauce")p.hot=8;if(t.k==="shoes")p.quick=9;if(t.k==="gold")meter(p,1);ev("item",t.x,t.y,p.pid,t.k)}
    if(REC&&p.stun<=0)for(const r of S.recs)if(!r.by&&r.no<=0&&near(r.x,p.x,.95)&&near(r.y,p.y+.9,1.5)){r.by=p.pid;p.recs++;ev("rec",r.x,r.y,p.pid)}
    if(Math.abs(p.x)>Z[0]||p.y<Z[1]||p.y>Z[2]&&p.stun>0)gone(p);
  }
  /* which of Dot's drawings, and how far it leans. Guests have no such drawings, so for them only the lean counts */
  function look(p){p.away=p.st!=="on"&&p.y>20;
    const w=p.face<0?"-l":"-r",a=p.at,u=a?a.t:0;p.pose=null;p.rot=0;
    if(p.st==="bub"){p.pose=["jump"+w,2];return}if(p.st!=="on")return;
    if(p.cast>0||p.show>0)return;
    if(p.stun>0&&!p.on){p.pose=["hit"+w,0];if(Math.hypot(p.vx,p.vy)>13)p.rot=Math.sign(p.vx||1)*-(S.t*11%6.283);return}
    if(p.dance>0){p.pose=["use"+w,Math.floor(S.t*4)%2?1:3];p.rot=Math.sin(S.t*12)*.16;return}
    if(p.daze>0||p.stick>0){p.pose=["hit"+w,p.daze>0?1:2];p.rot=Math.sin(S.t*6)*.08;return}if(p.stun>0){p.pose=["fight"+w,3];return}
    if(p.hang){p.pose=["jump"+w,1];return}if(p.shield>0){p.pose=["fight"+w,0];return}
    if(p.charge>=.2){p.pose=["fight"+w,0];p.rot=-p.face*(.08+Math.sin(S.t*40)*.02);return}
    if(p.rush){p.pose=p.rush.q.k==="spin"?["use"+(Math.floor(S.t*14)%2?"-l":"-r"),3]:["dash"+w,p.rush.q.low?3:1];p.rot=p.rush.q.k==="spin"?0:-p.face*.2;return}
    if(p.act>0&&!a){p.pose=["use"+w,p.f.trick.k==="pulse"||p.f.trick.k==="trap"?2:3];return}
    if(!a)return;const k=a.k;
    /* the drawn punch and kick (guard, punch, kick, knocked back) already lean by themselves */
    if(k==="jab1"||k==="jab2"||k==="big"){p.pose=["fight"+w,u<p.at.h.s?0:1];p.rot=k==="jab2"?-p.face*.07:0;return}
    if(k==="jab3"||k==="side"||k==="air"){p.pose=["fight"+w,u<p.at.h.s?0:2];return}
    p.pose=k==="up"&&u<.06?["use"+w,1]:k==="low"?["dash"+w,3]:k==="up"||k==="airup"||k==="rise"?["jump"+w,1]:k==="slam"?["use"+w,2]:["dash"+w,1];
    p.rot=p.face*(k==="up"||k==="airup"||k==="rise"?.1:k==="slam"?0:-.14);
  }
  /* ---------- Sahab lives here too. Naps, brings things, and now and then gets the zoomies ---------- */
  const GIFTS=["tea","shoes","sauce","tea","gold"];let gift=Math.floor((o.seed||0)%GIFTS.length),zoom=20;
  function sahab(dt){
    const x=cat.x;cat.t+=dt;
    if(cat.mode==="fetch"){cat.t2-=dt;cat.x+=cat.face*15*dt;if(cat.x>hx1||cat.x<hx0){cat.face*=-1;cat.x=clamp(cat.x,hx0,hx1)}on().forEach(p=>{if(near(p.x,cat.x,.9)&&near(p.y,cat.y,.9)&&p.inv<=0){if(hit(p,null,{dmg:4,kb:11,gr:.25,ang:80},cat.face))p.inv=.8}});if(cat.t2<=0){cat.mode="follow";cat.t=0;zoom=S.t+24}}
    else if(cat.warn>0){cat.warn-=dt;if(cat.warn<=0){cat.mode="fetch";cat.t2=2.6}}
    else if(S.t>zoom){cat.warn=1.2;cat.nap=cat.set=false;ev("zoom",cat.x,cat.y+1)}
    else{const d=cat.to-cat.x;if(Math.abs(d)>.2){cat.face=Math.sign(d);cat.x+=cat.face*Math.min(3.4*dt,Math.abs(d));cat.rest=0}else{cat.rest=(cat.rest||0)+dt;cat.nap=cat.set=cat.rest>2.4;if(cat.rest>5){cat.nap=cat.set=false;cat.to=hx0+((S.t*7.3)%1)*(hx1-hx0);cat.rest=0}}
      if(S.t>cat.next&&o.items!==false){cat.next=S.t+11;const k=GIFTS[gift++%GIFTS.length];S.items.push({k,x:cat.x,y:cat.y+1.2,vx:-cat.x*.35,vy:13,t:12});cat.spring=.5;ev("gift",cat.x,cat.y+1,null,k)}}
    cat.spring=Math.max(0,cat.spring-dt);cat.dx=cat.x-x;
    for(const t of S.items){t.t-=dt;t.vy-=30*dt;t.ly=t.y;t.x+=t.vx*dt;t.y+=t.vy*dt;if(t.vy<0)for(const f of floors())if(t.x>f.x&&t.x<f.x+f.w&&t.ly>=f.y-.1&&t.y<=f.y){t.y=f.y;t.vy=t.vx=0}}S.items=S.items.filter(t=>!t.got&&t.t>0&&t.y>Z[1]);
  }
  /* ---------- Record Grab ---------- */
  let nextRec=1;
  function records(dt){
    if(S.t>nextRec&&S.recs.filter(r=>!r.by).length+all().reduce((a,p)=>a+p.recs,0)<22){nextRec=S.t+(S.t<8?1.1:2.3);const x=safeX(((S.t*13.7)%1-.5)*6);S.recs.push({x,y:8.5,vx:0,vy:0,t:0,no:0});ev("drop",x,8.5)}
    for(const r of S.recs){if(r.by)continue;r.no-=dt;r.ly=r.y;r.vy=Math.max(-12,r.vy-26*dt);r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.vy<0)for(const f of floors())if(r.x>f.x&&r.x<f.x+f.w&&r.ly>=f.y+.55&&r.y<=f.y+.6){r.y=f.y+.6;r.vy=r.vx=0}if(r.y<Z[1]){r.x=safeX(0);r.y=8;r.vx=r.vy=0}}
    S.recs=S.recs.filter(r=>!r.by);S.score=[0,1].map(t=>all().reduce((a,p)=>a+(p.team===t?p.recs:0),0));
    const h=S.hold,lead=S.score[0]===S.score[1]?-1:S.score[0]>S.score[1]?0:1,late=S.t>150?Math.max(3,GOAL-Math.floor((S.t-150)/8)):GOAL;S.goal=late;
    if(lead>=0&&S.score[lead]>=late){if(h.team!==lead){h.team=lead;h.t=HOLD;ev("hold",0,4,null,lead)}h.t-=dt;if(h.t<=0)finish(lead)}else if(h.team>=0){h.team=-1;h.t=HOLD;ev("unhold",0,4)}
  }
  function finish(w){if(S.over)return;S.over=true;S.winner=w;S.won=S.t;S.slow=1;ev("end",0,3,null,w)}
  /* everybody's place, best first */
  function ranks(){return all().sort((a,b)=>REC?(b.team===S.winner)-(a.team===S.winner)||b.kos+b.recs-a.kos-a.recs:TEAMS?(b.team===S.winner)-(a.team===S.winner)||b.stock-a.stock||b.kos-a.kos||b.dealt-a.dealt:b.stock-a.stock||b.out-a.out||b.kos-a.kos||a.pct-b.pct)}
  function check(){
    if(S.over||REC)return;const left=all().filter(alive),t=new Set(left.map(p=>p.team));
    if(t.size<2)return finish(left.length?left[0].team:-1);
    /* when no person is left in it, don't make them watch computers finish */
    if(o.cpu&&Object.keys(o.cpu).length<S.order.length&&!left.some(p=>!o.cpu[p.pid])&&!TEAMS){const r=ranks();return finish(r[0].team)}
    if(!S.lights&&S.t>165){S.lights=true;ev("lights",0,4)}if(S.lights)on().forEach(p=>{p.pct=Math.max(p.pct,Math.min(130,(S.t-165)*9))});
  }
  function step(dt){
    if(S.over){S.slow=Math.max(.25,S.slow-dt*1.5)}
    S.t+=dt;S.shake=Math.max(0,S.shake-dt*1.1);
    all().forEach(p=>{p.lx=p.x;p.ly=p.y});cat.lx=cat.x;cat.ly=cat.y;S.cam.lx=S.cam.x;S.cam.ly=S.cam.y;S.cam.lw=S.cam.hw;
    for(const m of movers){const [x,y]=R.moverAt(m,S.t);m.dx=x-m.x;m.dy=y-m.y;m.x=x;m.y=y}
    for(const s of thin)if(s.crumble){if(s.gone){s.gone+=dt;if(s.gone>3.2){s.gone=0;s.use=0}}else if(s.use){s.use+=dt;if(s.use>.9){s.gone=.001;ev("crumble",s.x+s.w/2,s.y)}}}
    springs.forEach(s=>{s.hit=Math.max(0,s.hit-dt)});S.steps.forEach(s=>{s.t-=dt});S.steps=S.steps.filter(s=>s.t>0);
    for(let i=later.length;i--;)if(S.t>=later[i].t)later.splice(i,1)[0].fn();
    for(const p of all()){if(p.st==="on")fighter(p,dt);else if(p.st==="bub")bubble(p,dt)}
    /* people don't stand inside each other */
    const l=on();for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a.on&&b.on&&near(a.x,b.x,.75)&&near(a.y,b.y,.5)&&!a.rush&&!b.rush){const d=(a.x<=b.x?-1:1)*2.2*dt;if(!a.hl)a.x+=d;if(!b.hl)b.x-=d}}
    shots(dt);sahab(dt);if(REC&&!S.over)records(dt);S.fx.forEach(f=>{f.t+=dt});S.fx=S.fx.filter(f=>f.t<1.6);S.rings.forEach(r=>{r.t+=dt});S.rings=S.rings.filter(r=>r.t<.32);S.beams.forEach(b=>{b.t+=dt});S.beams=S.beams.filter(b=>b.t<.8);
    all().forEach(look);check();camera(dt);
  }
  /* the camera keeps everybody who is fighting in the picture, and the floor too, so you can see where you'd land. S.asp is the shape of the picture on this TV */
  function camera(dt){
    const l=on();if(!l.length)return;const c=S.cam,X=l.map(p=>clamp(p.x,-Z[0]+3,Z[0]-3)),Y=l.map(p=>clamp(p.y,-5,11)),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(-.6,...Y),y1=Math.max(...Y)+TALL;
    const hw=clamp(Math.max((x1-x0)/2+4.6,((y1-y0)/2+1.1)*S.asp),10.5,20),k=Math.min(1,dt*(hw>c.hw?4:1.6)),q=Math.min(1,dt*3.2);c.hw+=(hw-c.hw)*k;c.x+=((x0+x1)/2*.85-c.x)*q;c.y+=(Math.max(-1.6,(y0+y1)/2-2.7)-c.y)*q;
  }
  function blend(a){const undo=[],mix=(o,k,l)=>{const v=o[k],u=o[l];if(u==null||Math.abs(v-u)>2.5)return;undo.push([o,k,v]);o[k]=u+(v-u)*a};for(const o of [...all(),cat,S.cam]){mix(o,"x","lx");mix(o,"y","ly")}mix(S.cam,"hw","lw");return ()=>undo.forEach(([o,k,v])=>{o[k]=v})}
  /* a saved fight: everybody comes back in a bubble with what they had */
  const KEEP=["pct","stock","mt","kos","outs","dealt","recs","out"];
  const keep=()=>({t:S.t,stage:stage.id,mode:S.mode,players:Object.fromEntries(all().map(p=>[p.pid,Object.fromEntries(KEEP.map(k=>[k,p[k]]))]))});
  function load(b){S.t=b.t||0;cat.next=S.t+6;zoom=S.t+20;nextRec=S.t+1;let n=0;all().forEach(p=>{const q=b.players&&b.players[p.pid];if(q)Object.assign(p,q);p.st=p.stock>0&&n<CAP?(n++,"on"):"bench"})}
  return Object.assign(S,{step,on,all,foes,floors,solidNow,copies:()=>[],blend,keep,load,ranks,hit,home:stage.home,zone:Z,input(pid,i){const p=P[pid];if(p)p.in=i}});
}
return {make,F,of,HIT,ITEMS,MODES,CAP,GOAL,HOLD,AMMO,TALL};
})();
