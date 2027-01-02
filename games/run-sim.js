/* Run It Back: the world itself, with no screen and no phones in it, so it can be played by a test as easily as by the family.
   Metres and seconds. x runs right, y is up, and a player's y is the soles of their feet. step(dt) moves everything on;
   what just happened is left in `ev` as [what, x, y, pid] for the sounds and the sparks.
   The stages are data in games/run-stages.js. blend(a) puts everybody part way between the last two steps while a frame is drawn,
   so the picture glides whatever the TV's refresh rate is. */
window.GN_RUN=(function(){
"use strict";
const ST=window.GN_STAGES,MV=window.GN_MOVES,CAP=8,RUN=7.6,JUMP=13.6,HW=.32,TALL=1.5,LIVES=3;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),near=(a,b,d)=>Math.abs(a-b)<d;
const POWERS={
  build:{name:"Drop a Step",say:"Makes a glowing step. In the air it lands right under your feet.",cd:3.2,c:"#ffd23a"},
  shield:{name:"I Got You",say:"A bubble that covers everybody close to you. Bots that touch it break.",cd:6,c:"#ff5a4a"},
  smash:{name:"Heavy Drop",say:"On the ground you charge. In the air you slam down and shake the floor.",cd:1.5,c:"#7dff5a"},
  ball:{name:"Bounce Pass",say:"Throws a ball that bounces ahead. It breaks bots and pops bubbles.",cd:1,c:"#5ab8ff"}
};
/* ---------- things that follow the clock, so anybody can ask where they will be ---------- */
const BEAT=1.9;                                                       /* blinking steps: this long on, then the same off */
const beatOn=(s,t)=>s.beat==null||Math.floor(t/BEAT)%2===s.beat;
const beatSoon=(s,t)=>s.beat!=null&&beatOn(s,t)&&!beatOn(s,t+.5);       /* about to go */
const jetAt=(j,t)=>{const k=((t+j.ph)%j.T+j.T)%j.T;return k<j.T-1.45?0:k<j.T-.85?1:2};    /* 0 quiet, 1 warning, 2 fire */
const windAt=(w,t)=>w.v*(.62+.38*Math.sin(t*1.7+w.a));
const wave=(t,T,ph)=>Math.sin((t/T+(ph||0)/T)*Math.PI*2);
/* movers go to and fro; a wheel (r) goes round, a vine (rx) swings */
const moverAt=(m,t)=>{if(m.r){const a=(t/m.T+m.ph)*Math.PI*2;return [m.cx+Math.cos(a)*m.r-m.w/2,m.cy+Math.sin(a)*m.r]}if(m.rx){const u=wave(t,m.T,m.ph);return [m.x0+m.rx*u,m.y0+m.ry*u*u]}const a=(1-Math.cos(t/m.T*Math.PI*2))/2;return [m.x0+m.ax*a,m.y0+m.ay*a]};

/* ---------- the parts that hurt. Each one knows where it is at any time, and hit(trap, body, time) says if it touches ---------- */
/* a press: how high it hangs over its floor. It rests up, shakes for three quarters of a second, drops, stays down and climbs back */
const pressAt=(q,t)=>{const u=(((t+q.ph)%q.T)+q.T)%q.T-(q.T-1.75);return u<0?q.h:u<.75?q.h-.25+Math.sin(u*50)*.06:u<.87?(q.h-.25)*(1-(u-.75)/.12):u<1.2?0:q.h*(u-1.2)/.55};
const pressSoon=(q,t)=>{const u=(((t+q.ph)%q.T)+q.T)%q.T-(q.T-1.75);return u>=0&&u<.87};
const swingAt=(q,t)=>{const a=q.amp*wave(t,q.T,q.ph);return [q.x+Math.sin(a)*q.r,q.y-Math.cos(a)*q.r]};
const sawAt=(q,t)=>{const a=(1-Math.cos((t+q.ph)/q.T*Math.PI*2))/2;return [q.x+q.ax*a,q.y+q.ay*a]};
/* every shot of a gun that is in the air, as how far it has gone */
const shotsAt=(q,t)=>{const l=[];for(let u=(((t+q.ph)%q.T)+q.T)%q.T;u*q.v<q.len;u+=q.T)l.push(u*q.v);return l};
const HIT={
  press:(q,p,t)=>near(q.x,p.x,q.w+HW*.5)&&p.y<q.y+q.h&&p.y+TALL>q.y-.5&&p.y+TALL-.12>q.y+pressAt(q,t),
  gun:(q,p,t)=>p.y<q.y+.2&&p.y+TALL>q.y-.2&&(p.x-q.x)*q.dir>-.5&&(p.x-q.x)*q.dir<q.len+.5&&shotsAt(q,t).some(d=>near(q.x+q.dir*d,p.x,.5)),
  swing:(q,p,t)=>{const [x,y]=swingAt(q,t);return Math.abs(x-p.x)<.92&&p.y<y+.62&&p.y+TALL>y-.62},
  saw:(q,p,t)=>{const [x,y]=sawAt(q,t);return Math.abs(x-p.x)<.82&&p.y<y+.5&&p.y+TALL>y-.5}
};
/* what hangs over your head: shakes, then falls */
const SHAKE=.55,dripY=(d,t)=>t<SHAKE?d.y:d.y-19*(t-SHAKE);

function make(o){
  const stage=ST.get(o.stage),L=stage.L,A=L.arena,G=L.grav||stage.grav||1,DEF=stage.boss,MAX=o.lives||LIVES,U=(p,k)=>((o.ups||{})[p.pid]||{})[k]||0;
  const S={t:0,ev:[],stage,L,A,G,players:{},order:o.order.slice(),bots:[],balls:[],steps:[],stars:[],haz:[],recs:L.recs.map(r=>({x:r[0],y:r[1]})),gate:0,cam:{x:6,y:1,hw:12,vx:0,vy:0,vw:0},boost:0,wipes:0,lives:MAX,max:MAX,over:false,boss:null,won:0,done:false,chill:!!o.chill,magnet:!!o.magnet,shake:0,wind:0,pull:0};
  /* The further along the thirty-two stages, the harder: quicker bots and bosses, tougher bosses, floors that crumble sooner, less time to get your breath back.
     The first stages are gentler than the middle ones, and the last ones ask for everything. */
  const n=ST.LIST.indexOf(stage),far=S.far=o.far==null?n<0?.5:n/(ST.LIST.length-1):o.far,ramp=(a,b)=>a+(b-a)*far;
  S.pace=ramp(.95,1.5)*(S.chill?.75:1);S.crumb=ramp(1.1,.62);S.fast0=(S.chill?1.15:1)*ramp(1.15,.84);S.fast1=(S.chill?.88:.76)*ramp(1.12,.86);S.rush=ramp(.92,1.2);S.fill=ramp(1,.62);S.breath=ramp(1.25,.7);
  o.order.forEach((pid,i)=>{S.players[pid]={pid,mt:0,ss:0,show:0,move:MV.of((o.move||{})[pid]),power:o.power[pid]||"build",tool:(o.tool||{})[pid]||"",g:0,rush:0,st:i<CAP?"on":"bench",x:1.5+(i%CAP)*.9,y:0,vx:0,vy:0,face:1,on:null,coy:0,buf:0,cd:0,shield:0,smash:0,inv:1.5,rec:0,bops:0,saves:0,oops:0,time:0,bt:0,bossCd:0,run:0,safe:[1.5,0],in:{x:0,h:0,j:0,p:0,s:0},sj:0,sp:0,sg:0};refresh(S.players[pid])});
  /* upgrades people earned: skin (hits you shrug off until the next gate), dbl (a second jump), quick (powers), pop (bubbles), cat (Sahab's stars) */
  function refresh(p){p.g=p.tool?1:0;p.skin=U(p,"tough");p.dj=U(p,"double")}
  const P=S.players,all=()=>S.order.map(p=>P[p]),on=()=>all().filter(p=>p.st==="on"),up=()=>all().filter(p=>p.st!=="bench"),bench=()=>all().filter(p=>p.st==="bench");
  const ev=(k,x,y,pid)=>S.ev.push([k,x,y,pid]);
  L.bots.forEach(([k,x,y,a,b])=>S.bots.push({k,x,y,y0:y,a:a==null?x:a,b:b==null?x:b,v:-1,t:x%3,vy:0,hp:k==="tank"?2:1}));
  const hanging=S.drips=L.drips.map(d=>({...d,t:0})),doors=S.doors=L.doors.map(d=>({...d,lamps:d.lamps.map(q=>({...q,t:0})),open:0})),rooms=S.rooms=L.rooms.map(q=>({...q,on:0,done:0,n:0,t:0})),
    chases=S.chases=L.chases.map(q=>({...q,on:0,at:q.a-16})),climbs=S.climbs=L.climbs.map(q=>({...q,on:0,lv:q.y-4}));S.tapes=L.tapes.map(q=>({...q}));S.shots=[];
  /* walls: the ground, and the doors that are shut */
  let wallList=null,hot=L.traps;const walls=()=>wallList||(wallList=[...L.solids,...doors.filter(d=>!d.open).map(d=>({k:"door",x:d.x-.45,w:.9,y:d.y+10,h:10})),...rooms.filter(q=>q.on).flatMap(q=>[q.a,q.b].map(x=>({k:"door",x:x-.45,w:.9,y:q.y+10,h:10})))]);
  /* later stages have more bots on the same ground: on the wide floors, never next to a gate, a jet, a spring or another bot, and never where people land */
  {const want=Math.round((.15+far*.85)*L.end/38),clear=x=>x>16&&x<L.end-5&&!L.gates.some(g=>near(g,x,5))&&![...L.jets,...L.springs,...L.pads,...L.bars].some(q=>near(q.x,x,(q.r||0)+3.5))&&!L.boards.some(q=>x>q.x0-7&&x<q.x1+5)&&!L.springs.some(q=>x>q.x&&x<q.x+15)&&!S.bots.some(b=>near(b.x,x,5))&&!L.traps.some(q=>near(q.x+(q.ax||0)/2,x,q.k==="gun"?0:Math.abs(q.ax||0)/2+4))&&!L.drips.some(q=>near(q.x,x,3))&&!L.doors.some(d=>x>d.a&&x<d.x+6)&&!L.rooms.some(q=>x>q.a-3&&x<q.b+4)&&!L.climbs.some(q=>x>q.a-2&&x<q.b+5)&&!L.chases.some(q=>x>q.a-2&&x<q.b),at=[];
    L.solids.forEach(q=>{if(q.k==="ground")for(let x=q.x+7;x<q.x+q.w-3;x+=2)if(clear(x))at.push([x,q])});
    for(let i=0,k=0;i<want&&at.length;k++){const j=Math.floor((i+.5)/want*at.length),[x,q]=at.splice(Math.min(j,at.length-1),1)[0];if(!clear(x)){if(k>90)break;continue}const kind=["crawl","fly",far>.25?"dash":"hop",far>.4?"spike":"crawl","hop",far>.6?"gun":"crawl"][i++%6];S.bots.push({k:kind,x,y:q.y+(kind==="fly"?1.9:0),y0:q.y+(kind==="fly"?1.9:0),a:Math.max(q.x+4.4,x-2.6),b:Math.min(q.x+q.w-.8,x+2.6),v:-1,t:x%3,vy:0,hp:1})}}
  const movers=S.movers=L.movers.map(m=>({...m,k:"mover",x0:m.x,y0:m.y,h:.5,dx:0,dy:0})),thin=S.thin=L.thin.map(s=>({...s,y0:s.y,use:0,gone:0,dy:0}));
  const springs=S.springs=L.springs.map(s=>({...s,hit:0})),cat=S.cat={x:0,y:0,small:.64,mode:"follow",t:0,nap:false,next:20,spring:0,face:1,dx:0,dy:0,vx:0};
  Object.assign(cat,{form:"",ft:0,lives:0,turn:Math.max(0,n)});S.calm=0;S.fx=[];
  const inShield=(x,y)=>on().some(p=>p.shield>0&&Math.hypot(p.x-x,p.y+.7-y)<2.8);
  /* what charges a special move */
  const earn=(p,k)=>{if(p&&p.st!=="bench"&&!(p.show>0)){const was=p.mt;p.mt=Math.min(1,p.mt+k*S.fill);if(was<1&&p.mt>=1)ev("ready",p.x,p.y,p.pid)}};
  const front=()=>on().reduce((a,p)=>!a||p.x>a.x?p:a,null);

  /* fallen too far below the last solid ground to get back */
  const low=p=>p.y<=Math.max(-6,p.safe[1]-9);
  function hurt(p,free){
    if(p.st!=="on"||!free&&!low(p)&&(p.inv>0||inShield(p.x,p.y+.7)))return;
    if(!free&&cat.form==="lives"&&cat.lives>0){cat.lives--;if(low(p)){const q=p.safe;drop(p,q[0],q[1])}else{p.vy=9;p.vx=-p.face*5;p.on=null;p.up=0}p.inv=1.8;ev("nine",p.x,p.y+.8,p.pid);if(!cat.lives)cat.ft=Math.min(cat.ft,.6);return}
    if(!free&&!low(p)&&p.skin>0){p.skin--;p.inv=1.6;p.vy=8;p.vx=-p.face*6;p.on=null;p.up=0;ev("tough",p.x,p.y+.8,p.pid);return}
    const fell=low(p);p.st="bub";p.bt=0;p.vx=p.vy=0;p.on=null;p.shield=p.smash=p.rush=0;p.slam=0;p.y=Math.max(p.y,p.safe[1]-4);
    if(!free){p.oops++;if(!S.chill)p.rec=Math.max(0,p.rec-3);S.shake=.3}
    ev(free?"left":fell?"fall":"hurt",p.x,p.y,p.pid);
  }
  function drop(p,x,y){/* on the hoverboard, come back on the hoverboard */const d=cat.deck;if(d&&cat.go===1&&x>d.x-7&&x<d.x+d.w+7&&y>d.y-4){x=clamp(x,d.x+.8,d.x+d.w-.8);y=Math.max(y,d.y+.5)}p.st="on";p.x=x;p.y=y+.05;p.vx=0;p.vy=5;p.inv=2*S.breath;p.on=null;p.bt=0;p.still=.4;p.lx=p.x;p.ly=p.y}
  /* with something coming up from behind or below, the last safe place may be gone: come back right over whoever is in front */
  const hurry=()=>chases.some(q=>q.on)||climbs.some(q=>q.on&&q.v);
  function spot(p){const f=front();const d=cat.deck;return f?d&&f.on===d?[clamp(f.x,d.x+1,d.x+d.w-1),d.y+.6]:hurry()&&(chases.some(q=>q.on&&f.safe[0]<q.at+6)||climbs.some(q=>q.on&&q.v&&f.safe[1]<q.lv+2))?[f.x,f.y+.6]:f.safe:p.safe}
  function swap(outP,inP){const s=outP.st==="on"&&outP.on&&outP.on.k==="ground"?[outP.x,outP.y]:spot(outP);outP.st="bench";outP.on=null;S.order.splice(S.order.indexOf(outP.pid),1);S.order.push(outP.pid);inP.sj=inP.in.j;inP.sp=inP.in.p;inP.sg=inP.in.g||0;inP.ss=inP.in.s||0;drop(inP,s[0],s[1]);ev("tag",s[0],s[1],inP.pid)}
  function breakBot(b,p,how){if(b.dead||b.wait>0)return;if(b.hp>1&&how!=="move"){if((b.no||0)<S.t){b.hp--;b.no=S.t+.6;b.c=0;ev("crack",b.x,b.y+.8,p&&p.pid)}return}b.dead=1;if(p&&how!=="shield"){p.bops++;earn(p,how==="move"?0:.09)}ev("break",b.x,b.y+.5,p&&p.pid)}
  function hitBoss(p,x,y){const b=S.boss;if(!b||!b.open||b.hp<=0||p.bossCd>0)return false;p.bossCd=.5;p.bops++;earn(p,.13);hitFor(p,x,y,1);return true}
  function hitFor(p,x,y,n){const b=S.boss;b.hp=Math.max(0,b.hp-n);b.flash=.2;S.shake=.3;ev("bosshit",x,y,p.pid);if(easy()&&!b.half&&b.hp>0&&b.hp<=b.max/2){b.half=1;if(S.lives<MAX){S.lives++;ev("heart",x,y)}}if(b.hp<=0){b.mode="dead";b.open=0;b.t=0;b.fakes=null;S.won=S.t;S.balls=[];S.haz=[];S.wind=S.pull=0;S.bots.forEach(q=>{if(q.k==="scrap"&&!q.dead)breakBot(q)});ev("bossdown",b.cx,A.y+3)}else if((b.take-=n)<=0)go("think")}
  /* where the boss can be hit right now */
  const weak=()=>{const b=S.boss;if(!b||!b.open)return null;return b.mode==="hot"?{x:A.b-2.4,y:A.y+.4,r:1.7,h:2.3}:{x:b.cx,y:b.cy,r:DEF.w,h:DEF.h}};

  function power(p){
    const q=p.power;if(p.cd>0)return;p.cd=POWERS[q].cd*(S.boost>0?.3:1)*(1-.15*U(p,"quick"));p.cd0=p.cd;ev("power",p.x,p.y+.8,p.pid);
    if(q==="build")layStep(p);
    if(q==="shield")p.shield=2.8;
    if(q==="smash"){if(p.on){p.smash=.34;p.vx=p.face*17}else{p.smash=1.5;p.slam=1;p.vy=-27;p.vx*=.3}}
    if(q==="ball")toss(p);
  }
  function layStep(p){const air=!p.on;const x=air?p.x+clamp(p.vx*.12,-.8,.8):p.x+p.face*2.2,y=air?p.y-.35:p.y+1.5;S.steps.push({k:"step",x:x-1.5,w:3,y,h:.3,t:4.8});if(air&&p.vy<0)p.vy=Math.max(p.vy,-4);S.bots.forEach(b=>{if(!b.dead&&near(b.x,x,1.8)&&near(b.y+.5,y,.9))breakBot(b,p)})}
  function toss(p){S.balls.push({x:p.x+p.face*.5,y:p.y+1,vx:p.face*13+p.vx*.3,vy:3.5,t:2.4,pid:p.pid})}
  /* the thing they carry (gear.js): one go, and another at every gate and at the boss. It never does more than a power does */
  function gear(p){
    const q=p.tool,out=p.st==="bub";if(!q||p.g<1||out&&q!=="recover")return;
    if(q==="recover"){const o=up().filter(b=>b!==p&&b.st==="bub"&&Math.hypot(b.x-p.x,b.y-p.y)<8);if(!out&&!o.length)return;   /* nobody to help yet: keep it */
      p.g=0;if(out){const s=spot(p);drop(p,s[0],s[1])}o.forEach(b=>{p.saves++;ev("save",b.x,b.y,p.pid);const s=b.y<p.y+4?[b.x,b.y]:spot(b);drop(b,s[0],s[1])})}
    else{p.g=0;if(q==="shield")p.shield=Math.max(p.shield,2.2);if(q==="step")layStep(p);if(q==="ball")toss(p);if(q==="dash"){p.rush=.24;p.inv=Math.max(p.inv,.4);p.slam=0;p.smash=0;if(!p.on)p.vy=Math.max(p.vy,2)}}
    ev("gear",p.x,p.y+.8,p.pid);
  }
  /* ---------- special moves (games/run-moves.js) ---------- */
  function special(p){
    if(p.mt<1||p.st!=="on"||S.won)return false;p.mt=0;p.show=.9;p.inv=Math.max(p.inv,1.6);const x=p.x,y=p.y,seen=S.cam.hw+1;ev("special",x,y+.8,p.pid);S.fx.push({k:p.move.prop,x,y,t:0,face:p.face,pid:p.pid});
    const DO={
      bridge(){let h=p.on?p.y:p.safe[1];for(let i=0;i<8;i++){const a=x-1+i*4*p.face,l=p.face>0?a:a-4,top=Math.max(-9,...L.solids.filter(q=>q.k!=="slab"&&q.x<l+4.6&&q.x+q.w>l-.6).map(q=>q.y));if(top>h)h=Math.min(top,h+1.6);S.steps.push({k:"step",road:1,x:l,w:4.05,y:h+.02,h:.3,t:8+i*.12});S.bots.forEach(b=>{if(!b.dead&&b.x>l-.5&&b.x<l+4.5&&near(b.y+.5,h+.8,2))breakBot(b,p,"move")})}
        p.y=Math.max(p.y,h>p.y+2?p.y:p.y+.05)},
      guard(){on().forEach(q=>{q.shield=Math.max(q.shield,4.5)})},
      quake(){S.shake=.6;S.bots.forEach(b=>{if(!b.dead&&near(b.x,S.cam.x,seen))breakBot(b,p,"move")});S.haz=[]},
      freeze(){S.calm=Math.max(S.calm,6)},
      shot(){S.balls.push({x:x+p.face,y:y+1.4,vx:p.face*17,vy:0,t:2.2,pid:p.pid,big:1,prop:p.move.prop})},
      grab(){const ps=on();let i=0;S.recs.forEach(q=>{if(!q.by&&near(q.x,S.cam.x,seen)){const w=ps[i++%ps.length];q.by=w.pid;w.rec++;if(i%3===1)ev("rec",q.x,q.y,w.pid)}})},
      pop(){up().filter(q=>q.st==="bub").forEach(q=>{p.saves++;ev("save",q.x,q.y,p.pid);const s=q.y<p.y+4&&Math.abs(q.x-x)<9?[p.x,p.y]:spot(q);drop(q,s[0],s[1])})},
      charge(){all().forEach(q=>{q.cd=0})},
      tough(){all().forEach(q=>{q.skin++})}
    };p.move.do.forEach(k=>DO[k]());daze(p,2);return true;
  }
  /* knocks a boss that is up and fighting dizzy, wherever it was, and costs it n */
  function daze(p,n){const b=S.boss;if(!b||b.hp<=0||b.mode==="dead"||b.mode==="enter")return;b.cy=A.y;b.cx=clamp(b.cx,A.a+DEF.w,A.b-DEF.w);S.haz=[];go("stuck");if(DEF.id==="clamp"){b.cx=A.b-2.4}hitFor(p,b.cx,A.y+1.6,n)}
  /* ---------- what Sahab turns into ---------- */
  function change(x,y){const F=MV.FORMS[cat.turn++%MV.FORMS.length];cat.form=F.id;cat.ft=F.secs;cat.lives=9;cat.hit=0;ev("form",x,y,F.id)}
  const copies=()=>[-3.2,2.6,5.4].map((d,i)=>[cat.x+d*cat.face+Math.sin(S.t*2.2+i*2)*.7,cat.y]);
  function forms(dt){
    if(!cat.form)return;cat.ft-=dt;if(cat.ft<=0){ev("unform",cat.x,cat.y);cat.form="";return}
    if(cat.mode!=="follow")return;const f=front(),hit=(x,y,r)=>S.bots.forEach(b=>{if(!b.dead&&near(b.x,x,r)&&b.y<y+r*1.3&&b.y>y-1)breakBot(b,f,"move")});
    if(cat.form==="big"){hit(cat.x,cat.y,1.8);if(f&&S.boss&&!cat.hit&&!S.boss.open&&S.boss.t>.6&&S.boss.mode!=="enter"&&S.boss.hp>0){cat.hit=1;S.shake=.5;daze(f,1)}}
    if(cat.form==="copy")copies().forEach(([x,y])=>{hit(x,y,1.1);for(const q of up())if(q.st==="bub"&&q.bt>.4&&near(q.x,x,1.6)&&q.y-y<5){ev("save",q.x,q.y);drop(q,q.x,q.y);break}});
  }
  const boxes=walls,solidNow=s=>!s.gone&&beatOn(s,S.t),floors=()=>[...walls(),...thin.filter(solidNow),...movers,...S.steps,...(cat.mode==="board"&&cat.deck?[cat.deck]:[])];

  /* One body, one tick: speed, jump, walls, floors. Computer players call it too, to see where a jump would take them. Returns the floor it landed on. */
  function body(p,w,hold,dt,fl,t){
    const ice=p.on&&p.on.ice;
    if(p.smash>0&&!p.slam){p.vx=p.face*17;p.vy=Math.max(p.vy,-1)}
    else if(p.rush>0){p.vx=p.face*15;p.vy=Math.max(p.vy,-1)}
    else{const want=w*RUN,turn=want*p.vx<0,a=(p.on?ice?want?11:5:turn?70:want?42:46:want?30:16)*dt;p.vx+=clamp(want-p.vx,-a,a)}
    /* whatever carries you keeps carrying you through the jump */
    if(p.on)p.carry=(p.on.dx||0)/dt+(p.on.v||0);else if(p.carry)p.x+=p.carry*dt;
    if(p.on){if(p.on.dx)p.x+=p.on.dx;if(p.on.v)p.x+=p.on.v*dt;if(p.on.dy)p.y+=p.on.dy}
    if(p.buf>0&&p.coy>0){p.buf=p.coy=0;p.vy=JUMP;p.up=1;p.on=null;p.jumped=1}
    /* a soft top to the jump: gravity eases off for a moment while Jump is held */
    if(!p.slam)p.vy-=(p.vy>0?(p.up&&!hold?88:p.vy<2.6?26:36):p.vy>-2.6&&hold?28:43)*G*dt;p.vy=Math.max(p.vy,p.slam?-27:-19);
    for(const z of L.winds)if(p.x>z.a&&p.x<z.b)p.x+=windAt(z,t)*dt*(p.on?.55:1);
    if(S.boss&&(S.pull||S.wind))p.x+=(S.pull+S.wind*(p.on?.7:1))*dt;
    p.x+=p.vx*dt;
    for(const s of boxes())if(p.x+HW>s.x&&p.x-HW<s.x+s.w&&p.y<s.y-.02&&p.y+TALL>s.y-s.h){
      if(s.y-p.y<.38&&p.vy<=0){p.y=s.y;continue}
      p.x=p.x<s.x+s.w/2?s.x-HW:s.x+s.w+HW;p.vx=0;
    }
    const lo=S.boss?A.a:-8;if(p.x<lo){p.x=lo;p.vx=0}if(S.boss&&p.x>A.b){p.x=A.b;p.vx=0}
    const y0=p.y;p.y+=p.vy*dt;let land=null;
    if(p.vy<=0){for(const s of fl){const rise=s.dy>0?s.dy:0;if(p.x+HW*.8>s.x&&p.x-HW*.8<s.x+s.w&&y0>=s.y-rise-.12&&p.y<=s.y+.02&&(!land||s.y>land.y))land=s}}
    else for(const s of boxes())if(p.x+HW*.7>s.x&&p.x-HW*.7<s.x+s.w&&y0+TALL<=s.y-s.h+.05&&p.y+TALL>s.y-s.h){p.y=s.y-s.h-TALL;p.vy=0}
    p.fall=p.vy;if(land){p.y=land.y;p.vy=0;p.up=0}p.on=land;return land;
  }
  function walk(p,dt,fl){
    const i=p.in;p.time+=dt;p.inv-=dt;p.cd=Math.max(0,p.cd-dt);p.shield=Math.max(0,p.shield-dt);p.bossCd-=dt;p.coy=p.on?.1:p.coy-dt;p.buf-=dt;
    if(p.on)p.dj=U(p,"double");
    if(i.j!==p.sj){p.sj=i.j;if(!p.on&&p.coy<=0&&p.dj>0&&!p.slam&&!p.still){p.dj--;p.vy=JUMP*.92;p.up=1;ev("double",p.x,p.y,p.pid)}else p.buf=.13}
    if(i.p!==p.sp){p.sp=i.p;power(p)}
    if((i.s||0)!==p.ss){p.ss=i.s||0;special(p)}
    p.show=Math.max(0,p.show-dt);earn(p,.005*dt)
    if((i.g||0)!==p.sg){p.sg=i.g||0;gear(p)}
    p.still=Math.max(0,(p.still||0)-dt);const w=p.still?0:clamp(i.x,-1,1);if(Math.abs(w)>.15)p.face=w<0?-1:1;
    if(p.smash>0)p.smash-=dt;if(p.rush>0)p.rush-=dt;if(p.slam&&p.smash<=0)p.slam=0;
    const was=!!p.on,x0=p.x;p.jumped=0;const land=body(p,w,i.h,dt,fl,S.t);if(p.jumped)ev("jump",x0,p.y,p.pid);
    p.x=Math.min(p.x,Math.max(x0,S.cam.x+S.cam.hw-.5));
    if(land){
      if(!was&&p.fall<-6)ev("land",p.x,land.y,p.pid);
      if(land.crumble&&!land.use)land.use=.01;if(land.sink)land.ride=1;
      if(p.slam){p.slam=0;p.smash=0;S.shake=.35;ev("slam",p.x,p.y,p.pid);S.bots.forEach(b=>{if(!b.dead&&near(b.x,p.x,3.4)&&near(b.y,p.y,1.6))breakBot(b,p)});const k=weak();if(k&&near(k.x,p.x,3.2)&&near(k.y,p.y,1.5))hitBoss(p,k.x,k.y+1.6)}
      if((land.k==="ground"||land.k==="wall")&&!S.bots.some(b=>!b.dead&&near(b.x,p.x,2.5))&&!L.jets.some(j=>near(j.x,p.x,1.5))&&!hot.some(q=>q.k==="press"?near(q.x,p.x,1.7):q.k==="saw"&&p.x>Math.min(q.x,q.x+q.ax)-1.4&&p.x<Math.max(q.x,q.x+q.ax)+1.4)){const m=Math.min(2.4,land.w/2);p.safe=[clamp(p.x,land.x+m,land.x+land.w-m),land.y]}
    }
    p.run=p.on?p.run+Math.abs(p.vx)*dt:p.run;
    if(low(p))return hurt(p,false);
    /* Sahab the springboard */
    if(cat.mode==="pad"&&cat.set&&!cat.nap&&near(p.x,cat.x,.95)&&p.vy<=0&&near(p.y,cat.y+.35,.5)){p.vy=21.5*Math.sqrt(G);p.up=0;p.on=null;p.slam=0;p.y=cat.y+.9;cat.spring=.35;ev("spring",p.x,p.y,p.pid)}
    for(const s of springs)if(near(p.x,s.x,1.15)&&p.vy<=0&&near(p.y,s.y+.4,.5)){p.vy=s.v*Math.sqrt(G);p.up=0;p.on=null;p.slam=0;p.y=s.y+.75;s.hit=.35;ev("drum",p.x,p.y,p.pid)}
    for(const r of S.recs){if(r.by)continue;const d=Math.hypot(r.x-p.x,r.y-(p.y+.8));if(d<.95){r.by=p.pid;p.rec++;earn(p,.028);ev("rec",r.x,r.y,p.pid)}else if((S.magnet||cat.form==="magnet")&&d<(cat.form==="magnet"?7:3.6)){r.x+=(p.x-r.x)*dt*7;r.y+=(p.y+.8-r.y)*dt*7}}
    for(const s of S.stars)if(!s.got&&Math.hypot(s.x-p.x,s.y-p.y-.8)<1.2){s.got=1;S.boost=8;all().forEach(q=>{q.cd=Math.min(q.cd,.2)});ev("boost",s.x,s.y,p.pid);change(s.x,s.y)}
    for(const q of S.tapes)if(!q.by&&Math.hypot(q.x-p.x,q.y-p.y-.8)<1.15){q.by=p.pid;p.rec+=5;earn(p,.3);ev("tape",q.x,q.y,p.pid);if(S.lives<MAX){S.lives++;ev("heart",q.x,q.y)}}
    for(const b of S.bots){
      if(b.dead||b.wait>0||!near(b.x,p.x,.95)||p.y>b.y+1.05||p.y+TALL<b.y+.05)continue;
      if(p.smash>0||p.shield>0)breakBot(b,p);
      else if(b.k!=="spike"&&b.k!=="scrap"&&p.vy<-.5&&p.y>b.y+.4){breakBot(b,p);p.vy=(i.h?14.5:10.5)*Math.sqrt(G);p.up=0;p.y=b.y+1.1;ev("stomp",b.x,b.y+1,p.pid)}
      else if(near(b.x,p.x,.72))hurt(p,false);
    }
    if(p.st!=="on")return;
    if(touches(p,S.t)){hurt(p,false);if(p.st!=="on")return}
    const b=S.boss;if(!b)return;
    const k=weak();if(k&&near(k.x,p.x,k.r+.2)&&p.y<k.y+k.h+.1&&p.y+TALL>k.y){
      if(p.vy<-.5&&p.y>k.y+k.h-1){hitBoss(p,p.x,p.y);p.vy=13*Math.sqrt(G);p.up=0;p.slam=0;p.y=k.y+k.h+.12}
      else if(p.smash>0){hitBoss(p,p.x,p.y+.8);p.vx=-p.face*6;p.smash=0}
    }
    /* a charge only hurts in front */
    if(b.hits&&!(b.mode==="charge"&&(p.x-b.cx)*b.side>.2)&&near(b.cx,p.x,DEF.w-.25)&&p.y<b.cy+DEF.h-.5&&p.y+TALL>b.cy+.1){
      /* landing on top of a moving boss just bounces you off */
      if(p.vy<-.5&&p.y>b.cy+DEF.h-1.2){p.vy=13*Math.sqrt(G);p.up=0;p.slam=0;p.y=b.cy+DEF.h;ev("tink",p.x,p.y,p.pid)}else hurt(p,false);
    }
    if(S.pull&&p.x>A.teeth){p.vx=-12;hurt(p,false)}
  }
  /* spinning arms, jets, and what a boss throws: does this body touch any of it at time t? */
  function touches(p,t){
    for(const b of L.bars)if(near(b.x,p.x,b.r+1)){const a=t*b.v;for(let k=.8;k<=b.r;k+=.42)for(const s of [1,-1])if(Math.hypot(b.x+Math.cos(a)*k*s-p.x,b.y+Math.sin(a)*k*s-(p.y+.75))<.62)return true}
    for(const j of L.jets)if(!S.steps.some(q=>q.road&&j.x>q.x&&j.x<q.x+q.w&&p.y>=q.y-.1)&&near(j.x,p.x,.62)&&p.y<j.y+j.h&&p.y+TALL>j.y&&jetAt(j,t)===2)return true;
    for(const q of hot)if(HIT[q.k](q,p,t))return true;
    const d=t-S.t;
    for(const q of hanging)if(q.t>0&&near(q.x,p.x,.72)){const y=dripY(q,q.t+d);if(y<p.y+TALL&&y>p.y-.5&&y>q.fy-.2&&q.t+d>SHAKE)return true}
    for(const q of S.shots)if(near(q.x+q.v*d,p.x,.5)&&p.y<q.y+.2&&p.y+TALL>q.y-.2)return true;
    for(const q of chases)if(q.on&&p.x<q.at+q.v*d*(S.chill?.86:1)+.2)return true;
    for(const q of climbs)if(q.on&&q.v&&p.x>q.a-3&&p.x<q.b&&p.y<q.lv+q.v*d-.15)return true;
    for(const h of S.haz){
      if(h.k==="wave"){if(near(h.x+h.v*d,p.x,.62)&&p.y<h.y+.8&&p.y+TALL>h.y)return true}
      else if(h.k==="drop"){const u=h.t+d-.95,y=A.y+9-16*u;if(u>0&&near(h.x,p.x,.8)&&y<p.y+TALL&&y>p.y-.6)return true}
      else if(h.k==="beam"){const u=h.t+d;if(u>1.05&&u<1.35&&(h.hi?p.y+TALL>A.y+2.5:p.y<A.y+.85))return true}
    }
    return false;
  }
  function bubble(p,dt){
    p.bt+=dt;p.ss=p.in.s||0;if((p.in.g||0)!==p.sg){p.sg=p.in.g||0;gear(p);if(p.st==="on")return}const f=front(),n=up().filter(q=>q.st==="bub").indexOf(p),tx=(f?f.x-1.2:S.cam.x-2.5)-n*1.35,ty=(f?f.y:S.cam.y)+3.4-(n%2)*.7,k=Math.min(1,dt*1.5);p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k+Math.sin(S.t*3+p.x)*.006;
    if(p.bt>.5)for(const q of on())if(Math.hypot(q.x-p.x,q.y+.6-p.y-.6)<1.35){q.saves++;earn(q,.16);ev("save",p.x,p.y,q.pid);return drop(p,p.x,p.y)}
    const b=bench();if(b.length&&p.bt>1.4)return swap(p,b[0]);
    if(on().length&&p.bt>(S.chill?4:ramp(4.5,7.5))-1.3*U(p,"pop")){const s=spot(p);ev("pop",s[0],s[1],p.pid);drop(p,s[0],s[1])}
  }
  function gateSpot(){const x=S.boss?A.a+1:L.gates[S.gate],s=L.solids.find(q=>x>=q.x&&x<=q.x+q.w);return [x,s?s.y:0]}
  /* Everybody in a bubble at once costs one of the crew's three chances. Easy runs, and runs alone, carry on from where they fell and get one chance back at every gate, and one more when the boss is half beaten. */
  const easy=()=>S.chill||up().length<2;
  function wipe(){
    const u=up();if(S.won||S.over||!u.length||!u.every(p=>p.st==="bub")){S.down=0;return}
    S.down=(S.down||0)+DT;if(S.down<1.3)return;S.down=0;S.wipes++;S.lives--;if(S.lives<=0){S.over=true;ev("over",u[0].x,u[0].y);return}
    const s=easy()?u.reduce((a,p)=>p.safe[0]>a[0]?p.safe:a,u[0].safe):gateSpot(),q=S.boss&&s[0]<A.a?[A.a+1,A.y]:s;
    u.forEach((p,i)=>{drop(p,q[0]+(i-(u.length-1)/2)*.45,q[1]);if(easy())p.inv=3.5});if(!easy()){S.cam.x=q[0]+4;S.cam.vx=0}if(S.boss){S.bots=S.bots.filter(b=>b.k!=="scrap");go("think")}S.steps=[];S.shots=[];thin.forEach(fix);chases.forEach(q=>{q.on=0;q.at=q.a-16});climbs.forEach(q=>{q.on=0;q.lv=q.y-4});
    rooms.forEach(q=>{if(q.on){q.on=0;q.n=Math.max(0,q.n-1);S.bots=S.bots.filter(b=>b.room!==q);wallList=null}});cat.mode="follow";cat.deck=null;cat.x=q[0];cat.y=q[1];ev("wipe",q[0],q[1]);
  }
  /* what the parts of a stage do by themselves: doors and lamps, rooms that lock, what rolls after you and what rises */
  function parts(dt){
    const ps=on(),f=front(),sl=S.chill?.86:1;hot=L.traps.filter(q=>Math.abs(q.x-S.cam.x)<34);
    for(const d of doors){if(d.open)continue;const keep=d.hold?ps.length<2?15:9:1e9;d.lamps.forEach(q=>{if(q.t>0)q.t=Math.max(0,q.t-dt);if(ps.some(p=>near(p.x,q.x,1)&&p.y>q.y-1&&p.y<q.y+1.6)){if(!q.t)ev("lamp",q.x,q.y+1);q.t=keep}});
      if(d.lamps.every(q=>q.t>0)){d.open=1;wallList=null;ev("open",d.x,d.y+2)}}
    for(const q of rooms){if(q.done||!f)continue;
      if(!q.on){if(f.x>q.a+4&&f.x<q.b&&f.y<q.y+7){q.on=1;q.t=0;wallList=null;up().forEach((p,i)=>{if(p.st==="on"&&(p.x<q.a+.8||p.x>q.b-.8))drop(p,q.a+2+i*.6,q.y)});cat.x=f.x;ev("shut",q.a,q.y+2)}continue}
      q.t+=dt;if(!S.bots.some(b=>b.room===q&&!b.dead)){
        if(q.n>=q.waves.length){q.on=0;q.done=1;wallList=null;ev("open",q.b,q.y+2);ps.forEach(p=>earn(p,.1));continue}
        const w=q.waves[q.n++],m=up().length<2?Math.max(2,w.length-1):w.length+(up().length>5?1:0),n=(q.b-q.a)/(m+1);q.t=0;
        for(let i=0;i<m;i++){const k=w[i%w.length],x=q.a+n*(i+1),y=q.y+(k==="fly"?2:0);S.bots.push({k,x,y,y0:y,a:k==="fly"?x:q.a+1.6,b:q.b-1.6,v:i%2?1:-1,t:i*.5,vy:0,hp:k==="tank"?2:1,room:q,wait:1});ev("warp",x,y+.7)}
      }else if(q.t>40)S.bots.forEach(b=>{if(b.room===q)b.dead=1})}
    for(const q of chases){if(!f)continue;if(!q.on){if(f.x>q.a+2&&f.x<q.b-6&&!q.done){q.on=1;q.at=f.x-13.5;ev("chase",q.at,f.y+2)}continue}q.at=Math.max(q.at+q.v*sl*dt,f.x-13.5);if(f.x>q.b||q.at>q.b-4){q.on=0;q.done=1;ev("crash",q.at,f.y+2);S.shake=.5}}
    for(const q of climbs){if(!q.v||!f)continue;if(!q.on){if(!q.done&&f.x>q.a&&f.x<q.b&&f.y>q.y+1.6){q.on=1;q.lv=q.y-2.5;ev("rise",f.x,q.y)}continue}
      if(ps.some(p=>p.x<q.b&&p.x>q.a-4))q.lv=Math.min(q.top-.6,Math.max(q.lv+q.v*sl*dt,f.y-9));else if(ps.length){q.lv-=3*dt;if(q.lv<q.y-3){q.on=0;q.done=1}}}
    for(const q of hanging){if(!q.t){if(ps.some(p=>near(p.x,q.x,2.3)&&p.y<q.y&&p.y>q.fy-2)){q.t=.001;ev("shake",q.x,q.y)}}else{const a=dripY(q,q.t);q.t+=dt;if(a>q.fy&&dripY(q,q.t)<=q.fy)ev("shatter",q.x,q.fy);if(q.t>4.5)q.t=0}}
    S.shots=S.shots.filter(q=>{q.x+=q.v*dt;q.t-=dt;return q.t>0&&!inShield(q.x,q.y)});
  }
  const fix=s=>{s.use=0;s.gone=0;s.y=s.y0;s.dy=0};

  function sahab(dt){
    const f=front();cat.dx=cat.dy=0;cat.spring=Math.max(0,cat.spring-dt);cat.t+=dt;if(!f)return;
    const ps=on(),pad=L.pads.find(q=>ps.some(p=>p.x>q.x-11&&p.x<q.x+2.6&&p.y<q.y+4)),bd=L.boards.find(q=>ps.some(p=>p.x>q.x0-9&&p.x<q.x1-2)||cat.deck&&ps.some(p=>p.on===cat.deck));
    const goTo=(x,y,v)=>{const d=x-cat.x;if(Math.abs(d)>.05)cat.face=d<0?-1:1;const m=v*dt;if(Math.abs(d)<=m)cat.x=x;else cat.x+=Math.sign(d)*m;cat.y+=(y-cat.y)*Math.min(1,dt*9);return near(cat.x,x,.1)&&near(cat.y,y,.15)};
    if(bd){
      if(cat.mode!=="board"){cat.mode="board";cat.go=0;cat.wait=0;cat.deck=null;cat.set=0}
      if(!cat.deck){if(goTo(bd.x0,bd.y,16)){cat.x=bd.x0;cat.y=bd.y;cat.v=0;cat.deck={k:"board",x:bd.x0-bd.w/2,w:bd.w,y:bd.y,h:.4,dx:0,dy:0};ev("board",cat.x,cat.y)}return}
      const d=cat.deck,ride=ps.filter(p=>p.on===d),cx=d.x+d.w/2,lone=!ride.length&&ps.find(p=>p.x>bd.x0+2.9&&p.x<bd.x1+2&&p.y>bd.y-2.4&&(p.on||cat.air>1.2));cat.air=ride.length?0:(cat.air||0)+dt;let v=0;
      /* somebody got left on a ledge out there: go and get them */
      if(lone)cat.go=2;else if(cat.go===2)cat.go=ride.length||ps.some(p=>p.x>bd.x0+2&&p.x<bd.x1+2&&p.y>bd.y-2.4)?1:-1;
      if(!cat.go){cat.wait=ride.length?cat.wait+dt:0;if(cat.wait>(ride.length>=ps.length?.35:2.2)){cat.go=1;cat.wait=0}}
      else if(cat.go===2){const g=clamp(lone.x,bd.x0,bd.x1)-cx;v=Math.abs(g)<.3?0:clamp(g*3,-7,7)}
      else if(cat.go===1){v=cx<bd.x1?5.4:0;if(!v){cat.wait+=dt;if(!ride.length&&cat.wait>.6||cat.wait>6)cat.go=-1}else if(!ride.length&&(cat.off=(cat.off||0)+dt)>2.5)cat.go=-1;else if(ride.length)cat.off=0}
      else{v=cx>bd.x0?-10:0;if(!v){cat.go=0;cat.off=0;cat.wait=0}}
      cat.v+=clamp(v-cat.v,-14*dt,14*dt);if(v>0&&cx+cat.v*dt>bd.x1||v<0&&cx+cat.v*dt<bd.x0)cat.v=v>0?(bd.x1-cx)/dt:(bd.x0-cx)/dt;if(!v)cat.v=0;
      d.dx=cat.v*dt;d.x+=d.dx;cat.x=d.x+d.w/2;cat.y=d.y;cat.face=v<0?-1:1;return;
    }
    if(cat.mode==="board"){cat.mode="follow";cat.deck=null;cat.vx=0}
    if(pad&&!S.boss){
      if(cat.mode!=="pad"||cat.pad!==pad){cat.mode="pad";cat.pad=pad;cat.set=0;cat.nap=!!pad.nap}
      if(!cat.set)cat.set=goTo(pad.x,pad.y,16)?1:0;return;
    }
    if(cat.mode==="pad"){cat.mode="follow";cat.set=0;cat.vx=0}
    if(cat.mode==="fetch"){if(cat.t<1.2)goTo(f.x+20,f.y+1,20);else if(goTo(f.x+2.5,f.y,20)||cat.t>4){cat.mode="follow";cat.vx=0;cat.next=S.t+26-5*Math.max(0,...S.order.map(q=>U(P[q],"cat")));S.stars=[{x:f.x+3,y:f.y+1.5,t:0}];ev("star",f.x+3,f.y+1.5)}return}
    if(S.t>cat.next&&!S.won&&!S.stars.some(s=>!s.got)){cat.mode="fetch";cat.t=0;ev("fetch",cat.x,cat.y);return}
    if(Math.abs(f.x-cat.x)>24){cat.x=f.x-8;cat.y=f.y;cat.vx=0}
    /* trots along behind, easing in and out instead of starting and stopping */
    const back=cat.form==="big"?f.x+3.4*f.face:f.x-2.1*f.face;[cat.x,cat.vx]=glide(cat.x,cat.vx,near(cat.x,back,.35)&&Math.abs(cat.vx)<.4?cat.x:back,.3,dt);cat.vx=clamp(cat.vx,-15,15);if(Math.abs(cat.vx)>.6)cat.face=cat.vx<0?-1:1;if(f.on)cat.y+=(f.y-cat.y)*Math.min(1,dt*9);
  }
  /* ---------- the bosses. Each has its own list of moves; these are the moves. ---------- */
  function go(mode){const b=S.boss;b.mode=mode;b.t=0;b.k=0;b.hits=0;b.fakes=null;b.open=mode==="stuck"||mode==="hot"?1:0;b.take=Math.ceil(b.max*(mode==="hot"?.4:.25));S.pull=S.wind=0}   // take: the most one opening can cost the boss, so every crew sees the whole fight
  const haz=h=>S.haz.push(Object.assign({t:0},h)),waves=x=>[-1,1].forEach(d=>haz({k:"wave",x:x+d*DEF.w*.6,y:A.y,v:d*7}));
  function boss(dt){
    const b=S.boss,ps=on(),Y=A.y;b.t+=dt;b.flash=Math.max(0,(b.flash||0)-dt);const M=DEF.moves,q=Math.min(M.length-1,Math.max(far>.62?1:0,Math.floor((1-b.hp/b.max)*M.length))),fast=q?S.fast1:S.fast0,sd=b.side,home=sd>0?A.b-DEF.w-.4:A.a+DEF.w+.4,clampy=DEF.id==="clamp";
    /* from the middle of the ladder on, things also fall from above while the boss is busy. The red ring shows where */
    if(far>.3&&!b.open&&b.hp>0&&b.mode!=="enter"&&!["rain","gust","pull","heat"].includes(b.mode)){b.sky=(b.sky||0)+dt;if(b.sky>(S.chill?1.35:1)*ramp(8,2.6)&&ps.length){b.sky=0;const w=ps[Math.floor(S.t*11)%ps.length];S.haz.push({k:"drop",t:0,x:clamp(w.x+w.vx*.4,A.a+.5,A.b-.5),y:Y})}}
    const ease=(x,y,k)=>{const m=Math.min(1,dt*k);b.cx+=(x-b.cx)*m;b.cy+=(y-b.cy)*m},pick=()=>ps.length?ps[Math.floor(S.t*7)%ps.length]:null;
    switch(b.mode){
    case "dead":if(b.t>4&&!S.done){S.done=true;ev("done",b.cx,Y+2)}return;
    case "enter":ease(clampy?A.mid:home,clampy?Y+6.5:Y+(DEF.fly?4.5:0),2.5);if(b.t>3)go("think");return;
    case "think":{
      ease(clampy?b.cx:home,Y+(clampy?6.5:DEF.fly?4.2:0),DEF.fly||clampy?6:5);
      if(b.t>.9*fast&&ps.length){if(b.q!==q){b.q=q;b.n=0}const m=M[q][b.n++%M[q].length];go(m);ev("move",b.cx,Y+4,m)}return}
    /* up over somebody's head, then down. "slam" ends stuck and open, "hop" doesn't */
    case "aim":case "hop":case "slam":{
      if(!b.who||b.t<=dt){const w=pick();b.who=w&&w.pid}
      if(!b.k){const w=P[b.who]&&P[b.who].st==="on"?P[b.who]:ps[0];if(w&&b.t<1.15*fast)b.cx+=clamp(w.x-b.cx,-15*dt,15*dt);b.cx=clamp(b.cx,A.a+DEF.w,A.b-DEF.w);b.cy+=(Y+6.5-b.cy)*Math.min(1,dt*6);if(b.t>1.6*fast)b.k=1;return}
      b.cy-=30*dt;if(b.cy<=Y){b.cy=Y;const hop=b.mode==="hop",x=b.cx;S.shake=.5;ev("slam",x,Y);ps.forEach(p=>{if(near(p.x,x,DEF.w+.3)&&p.y<Y+2.3)hurt(p,false)});go(hop?"think":"stuck");if(DEF.quake)waves(x)}return}
    case "stuck":if(b.t>(b.q?2.6:3.2)*S.breath)go("think");return;
    case "roll":{const n=q?5:3,k=Math.floor(b.t/(.75*fast));if(k<n&&k>=b.k){b.k=k+1;S.bots.push({k:"scrap",x:clampy?A.b-1:b.cx-sd*DEF.w,y:Y+1.5,y0:Y,vy:k%2?7:0,v:-(6.5+q*1.2)*S.rush*(clampy?1:sd),t:0});ev("spit",b.cx,Y+1.5)}if(b.t>n*.75*fast+.8)go("think");return}
    case "pull":S.pull=b.t>.8?(q?5:4.4):0;if(b.t>.8+(q?3.2:2.8)){go("hot");ev("hot",A.b-2,Y+2)}return;
    case "hot":if(b.t>3.3*S.breath)go("think");return;
    case "waves":{const n=q?4:3,g=1.25*fast,k=Math.floor((b.t-.5)/g);if(b.t>.5&&k<n&&k>=b.k){b.k=k+1;haz({k:"wave",x:b.cx-sd*DEF.w,y:Y,v:-sd*(6.5+q*.8)*S.rush});ev("wave",b.cx,Y+1)}if(b.t>n*g+.6)go("think");return}
    case "heat":ease(home-sd*4,Y,3);if(b.t>1){go("stuck");ev("hot",b.cx,Y+2)}return;
    case "rain":{const n=q?8:5,g=.42*fast,k=Math.floor(b.t/g);if(k<n&&k>=b.k){b.k=k+1;const w=pick();haz({k:"drop",x:k%2&&w?clamp(w.x,A.a+.5,A.b-.5):A.a+1+((k*7.3+S.t*3.1)%(A.b-A.a-2)),y:Y})}if(b.t>n*g+1.3)go("think");return}
    case "low":case "high":if(!b.k){b.k=1;haz({k:"beam",hi:b.mode==="high",y:Y});ev("aim",b.cx,Y+2)}if(b.k===1&&b.t>1.05){b.k=2;ev("beam",b.cx,Y+1)}if(b.t>1.9)go("think");return;
    /* a run at the far wall. Jump over (on easy it pulls up short, so the corner is safe); it hits the wall and sits there seeing stars */
    case "charge":if(b.t<1*fast){b.cx+=Math.sin(b.t*60)*.02;b.cy=Y;if(!b.k){b.k=1;ev("aim",b.cx,Y+1)}return}b.hits=1;b.cy=Y;b.cx-=sd*(9.5+q)*(S.chill?.85:1)*S.rush*dt;const room=DEF.w+(S.chill?1.4:.2);if(sd>0?b.cx<A.a+room:b.cx>A.b-room){b.side=-sd;S.shake=.5;ev("slam",b.cx,Y+1);go("stuck")}return;
    case "dive":{const u=(b.t-.9*fast)/1.7;if(u<0){ease(sd>0?A.b-1:A.a+1,Y+6,5);return}if(u>=1){b.side=-sd;go("think");return}b.hits=1;b.cx=sd>0?A.b-1-(A.b-A.a-2)*u:A.a+1+(A.b-A.a-2)*u;b.cy=Y+6-5.4*Math.sin(Math.PI*u);return}
    case "tired":ease(A.mid,Y,4);if(b.t>.9){b.cy=Y;go("stuck");ev("hot",b.cx,Y+2)}return;
    /* under the floor, after somebody, and up. "digup" leaves the tail stuck */
    case "dig":case "digup":{const w=P[b.who]&&P[b.who].st==="on"?P[b.who]:pick();if(w)b.who=w.pid;const a=1.7*fast;if(b.t<a){b.cy+=(Y-3.2-b.cy)*Math.min(1,dt*9);if(w&&b.t>.35)b.cx=clamp(b.cx+clamp(w.x-b.cx,-6.5*dt,6.5*dt),A.a+DEF.w,A.b-DEF.w);return}if(b.t<a+.6)return;b.hits=b.cy<Y-.3?1:0;b.cy=Math.min(Y,b.cy+16*dt);if(b.cy>=Y){S.shake=.4;ev("slam",b.cx,Y);if(b.mode==="digup")go("stuck");else go("think")}return}
    /* three of them, and only one is real. The copies fade a moment before it runs out of breath */
    case "blink":{const xs=[A.a+3,A.mid-.8,A.b-3],k=Math.floor(b.t/(1.15*fast));if(k<2){if(k>=b.k){b.k=k+1;const r=Math.floor(S.t*13)%3;b.cx=xs[r];b.cy=Y;b.fakes=xs.filter((x,i)=>i!==r);b.side=b.cx>A.mid?1:-1;ev("blink",b.cx,Y+1);if(k)waves(b.cx)}return}if(b.t>2.9*fast){go("stuck");ev("hot",b.cx,Y+2)}else if(b.t>2.6*fast)b.fakes=null;return}
    case "gust":{const d=(b.n%4<2?1:-1);if(DEF.fly)ease(A.mid,Y+5,3);if(b.t<.8)return;S.wind=b.t<3.6?d*3.8:0;const k=Math.floor((b.t-.9)/.6);if(b.t<3.4&&k>=b.k){b.k=k+1;const w=pick();if(w)haz({k:"drop",x:clamp(w.x+(k%2?1.6:-1.2),A.a+.5,A.b-.5),y:Y})}if(b.t>4.4)go("think");return}
    }
    go("think");
  }
  /* a critically damped spring: heads for `to`, never overshoots, never jerks */
  function glide(x,v,to,s,dt){const w=2/s,e=Math.exp(-w*dt),d=x-to,k=(v+w*d)*dt;return [to+(d+k)*e,(v-w*k)*e]}
  const moving=()=>[...all(),...S.bots,...S.balls,...movers,...thin,cat,S.cam,...(cat.deck?[cat.deck]:[]),...S.haz.filter(h=>h.k==="wave")];
  let DT=1/60;
  function step(dt){
    if(S.over)return;for(const o of moving()){o.lx=o.x;o.ly=o.y}S.cam.lw=S.cam.hw;if(S.boss){S.boss.lx=S.boss.cx;S.boss.ly=S.boss.cy}
    DT=dt;S.t+=dt;S.shake=Math.max(0,S.shake-dt);S.boost=Math.max(0,S.boost-dt);
    movers.forEach(m=>{const [x,y]=moverAt(m,S.t);m.dx=x-m.x;m.dy=y-m.y;m.x=x;m.y=y});
    thin.forEach(s=>{
      if(s.crumble&&s.use){s.use+=dt;if(!s.gone&&s.use>S.crumb){s.gone=1;ev("crumble",s.x+s.w/2,s.y)}if(s.use>3.6)fix(s)}
      if(s.sink){const to=s.ride?Math.max(s.y0-7,s.y-1.7*dt):Math.min(s.y0,s.y+2.2*dt);s.dy=to-s.y;s.y=to;s.ride=0}
    });
    springs.forEach(s=>{s.hit=Math.max(0,s.hit-dt)});
    S.steps=S.steps.filter(s=>(s.t-=dt)>0);S.stars.forEach(s=>{s.t+=dt});
    S.haz=S.haz.filter(h=>{h.t+=dt;if(h.k==="wave"){h.x+=h.v*dt;return h.x>A.a-1&&h.x<A.b+1}return h.t<(h.k==="drop"?1.6:1.6)});
    sahab(dt);
    S.calm=Math.max(0,S.calm-dt);S.fx=S.fx.filter(q=>(q.t+=dt)<1.6);forms(dt);
    parts(dt);
    for(const b of S.bots){if(b.wait>0){b.wait-=dt;continue}if(b.dead||S.calm>0&&b.k!=="scrap")continue;b.t+=dt;
      /* sees somebody, scrapes its feet, and comes running */
      if(b.k==="dash"){const s=S.pace;if(b.c>0){b.c-=dt;if(b.c<=0)b.run=1.3}else if(b.run>0){b.run-=dt;b.x+=b.v*7.2*Math.min(1.15,s)*dt;if(b.x<b.a||b.x>b.b){b.x=clamp(b.x,b.a,b.b);b.v*=-1;b.run=0;b.rest=1}}else{b.rest=Math.max(0,(b.rest||0)-dt);b.x+=b.v*1.2*s*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1;const p=!b.rest&&on().find(p=>near(p.x,b.x,6.5)&&near(p.y,b.y,1.6)&&p.x>b.a-2&&p.x<b.b+2);if(p){b.v=p.x<b.x?-1:1;b.c=.6;ev("rev",b.x,b.y+1)}}}
      /* stands there and shoots along the floor */
      else if(b.k==="gun"){const p=on().reduce((a,p)=>near(p.x,b.x,13)&&near(p.y,b.y,3)&&(!a||Math.abs(p.x-b.x)<Math.abs(a.x-b.x))?p:a,null);if(p)b.v=p.x<b.x?-1:1;if(b.t>(S.chill?2.8:2.1)/Math.min(1.25,S.pace)){if(p){b.t=0;S.shots.push({x:b.x+b.v*.6,y:b.y+.55,v:b.v*6.5,t:2.1});ev("shoot",b.x,b.y+.6)}}}
      else if(b.k==="tank"){b.x+=b.v*(b.hp>1?.9:2.3)*S.pace*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1}
      else
      if(b.k==="crawl"||b.k==="spike"){b.x+=b.v*(b.k==="spike"?1.1:1.5)*S.pace*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1}
      else if(b.k==="hop"){b.vy-=30*dt;b.y+=b.vy*dt;if(b.y<=b.y0){b.y=b.y0;b.vy=0;if(b.t>1.5){b.t=0;b.vy=10.5}}else{b.x+=b.v*2.5*dt;if(b.x<b.a)b.v=1;if(b.x>b.b)b.v=-1}}
      else if(b.k==="fly"){b.y=b.y0+Math.sin(b.t*1.9)*(S.chill?.6:1.1);b.x=b.a+Math.sin(b.t*.8)*1.3}
      else if(b.k==="scrap"){b.vy-=26*dt;b.x+=b.v*dt;b.y+=b.vy*dt;if(b.y<b.y0){b.y=b.y0;b.vy=Math.abs(b.vy)>4?-b.vy*.7:0}if(b.x<A.a-1.5||b.x>A.b+2)b.dead=2}
      if(!b.dead&&inShield(b.x,b.y+.5))breakBot(b,null,"shield");
    }
    const fl=floors();
    for(const p of all()){if(p.st==="on")walk(p,dt,fl);else if(p.st==="bub")bubble(p,dt);else{p.sj=p.in.j;p.sp=p.in.p;p.sg=p.in.g||0;p.ss=p.in.s||0}}
    for(const b of S.balls){if(b.big){b.t-=dt;b.x+=b.vx*dt;for(const q of S.bots)if(!q.dead&&near(q.x,b.x,1.7)&&near(q.y,b.y-1,3))breakBot(q,P[b.pid],"move");continue}b.t-=dt;b.vy-=30*dt;b.x+=b.vx*dt;const y0=b.y;b.y+=b.vy*dt;const s=b.vy<0&&fl.find(q=>b.x>q.x&&b.x<q.x+q.w&&y0-.25>=q.y-.2&&b.y-.25<=q.y);if(s){b.y=s.y+.25;b.vy=9.5;ev("bounce",b.x,b.y)}
      const w=boxes().find(q=>b.x>q.x&&b.x<q.x+q.w&&b.y<q.y-.05&&b.y>q.y-q.h);if(w){b.vx*=-1;b.x+=b.vx*dt*2}
      const p=P[b.pid];for(const q of S.bots)if(!q.dead&&Math.hypot(q.x-b.x,q.y+.5-b.y)<.85){breakBot(q,p);b.vx*=.98}
      const k=weak();if(k&&near(k.x,b.x,k.r)&&b.y<k.y+k.h+.3){if(hitBoss(p,b.x,b.y))b.t=0}
      for(const q of all())if(q.st==="bub"&&Math.hypot(q.x-b.x,q.y+.6-b.y)<1.2){p.saves++;earn(p,.16);ev("save",q.x,q.y,p.pid);drop(q,q.x,q.y)}
    }
    S.balls=S.balls.filter(b=>b.t>0&&(b.big||b.y>-6));S.bots=S.bots.filter(b=>!b.dead);
    if(S.boss)boss(dt);wipe();
    const ps=on(),f=front();
    if(f){
      while(S.gate<L.gates.length-1&&f.x>L.gates[S.gate+1]){
        S.gate++;all().forEach(refresh);if(easy())S.lives=Math.min(MAX,S.lives+1);else if(S.gate%3===0&&S.lives<MAX){/* the stages are long: every third gate gives one back */S.lives++;ev("heart",f.x,f.y)}ev("gate",L.gates[S.gate],f.y,f.pid);const s=gateSpot();
        all().filter(p=>p.st==="bub").forEach(p=>drop(p,s[0],s[1]));
        const b=bench();if(b.length)on().sort((a,c)=>c.time-a.time).slice(0,Math.min(b.length,CAP-1)).forEach((p,i)=>{swap(p,b[i])});
      }
      if(!S.boss&&f.x>L.end+3){const n=up().length;S.boss={mode:"enter",t:0,n:0,q:0,k:0,side:1,cx:A.x,cy:A.y+6.5,max:Math.round((n<2?8:6+4*n)*(S.chill?.7:1)*ramp(1,2)),open:0,hits:0};S.boss.hp=S.boss.max;all().forEach(refresh);if(easy())S.lives=MAX;up().forEach((p,i)=>{if(p.x<A.a+.5||p.st!=="on")drop(p,A.a+1+i*.7,A.y)});cat.mode="follow";cat.deck=null;S.stars=[];ev("boss",A.mid,A.y+4)}
    }
    const c=S.cam;
    if(S.boss){[c.hw,c.vw]=glide(c.hw,c.vw,13.5,1.1,dt);[c.x,c.vx]=glide(c.x,c.vx,A.mid+.5,.9,dt);[c.y,c.vy]=glide(c.y,c.vy,A.y+1,.8,dt)}
    else if(ps.length){
      const rm=rooms.find(q=>q.on),run=chases.some(q=>q.on),a=rm?rm.a+3:Math.min(...ps.map(p=>p.x)),b=rm?rm.b-5.5:Math.max(...ps.map(p=>p.x)),hw=run?14.5:clamp((b-a)/2+7,11.5,16.5);[c.hw,c.vw]=glide(c.hw,c.vw,hw,1.2,dt);
      [c.x,c.vx]=glide(c.x,c.vx,Math.max((a+b)/2+(rm?1.2:run?.6:2.5),b-c.hw+4.5),.42,dt);
      /* the floor people stand on moves the camera up and down, not their jumps */
      const y=ps.filter(p=>p.on||p.y<c.y-1||p.y>c.y+3).map(p=>p.on||p.y<c.y?p.y:p.y-1);if(y.length)c.ty=clamp((y.reduce((q,v)=>q+v,0)/y.length+Math.max(...y))/2,-1,20);[c.y,c.vy]=glide(c.y,c.vy,c.ty==null?c.y:c.ty,.7,dt);
      ps.forEach(p=>{if(p.x<c.x-c.hw-1.2&&ps.length>1)hurt(p,true)});
    }
  }
  /* put everything `a` of the way (0 to 1) from the last step to this one, and hand back a function that undoes it */
  function blend(a){
    const undo=[];const mix=(o,k,l)=>{const v=o[k],u=o[l];if(u==null||Math.abs(v-u)>2.5)return;undo.push([o,k,v]);o[k]=u+(v-u)*a};
    for(const o of moving()){mix(o,"x","lx");mix(o,"y","ly")}mix(S.cam,"hw","lw");if(S.boss){mix(S.boss,"cx","lx");mix(S.boss,"cy","ly")}
    return ()=>undo.forEach(([o,k,v])=>{o[k]=v});
  }
  /* a saved run: everybody comes back on the last solid ground they stood on */
  function load(o){
    if(o.v!==2)return;["t","gate","boost","wipes","won","order","recs","bots","boss","lives","tapes"].forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});
    S.order.forEach(id=>{const p=P[id];Object.assign(p,o.players[id],{on:null,shield:0,smash:0,slam:0,rush:0,in:{x:0,h:0,j:0,p:0},sj:0,sp:0,sg:0,ss:0,show:0,mt:p.mt||0,move:p.move});if(p.st==="on")drop(p,p.safe[0],p.safe[1])});
    S.bots=S.bots.filter(b=>b.k!=="scrap"&&!b.room);wallList=null;const fx=Math.max(...S.order.map(q=>P[q].safe[0]));doors.forEach(d=>{if(d.x<fx)d.open=1});rooms.forEach(q=>{if(q.a<fx)q.done=1});chases.forEach(q=>{if(q.b<fx)q.done=1});if(S.boss&&S.boss.mode!=="dead"&&S.boss.mode!=="enter")go("think");
    Object.assign(S.cam,o.cam);const f=front();if(f){cat.x=f.x-1.7;cat.y=f.y}cat.next=S.t+20;
  }
  const keep=()=>({v:2,tapes:S.tapes,stage:stage.id,t:S.t,gate:S.gate,boost:S.boost,wipes:S.wipes,lives:S.lives,won:S.won,order:S.order,recs:S.recs,bots:S.bots.filter(b=>!b.room),boss:S.boss,cam:S.cam,players:Object.fromEntries(S.order.map(id=>[id,Object.assign({},P[id],{on:null,move:null})]))});
  return Object.assign(S,{load,keep,step,copies,special,blend,on,up,bench,front,weak,body,touches,floors,solidNow,walls,hot:()=>hot,input(pid,i){const p=P[pid];if(p)p.in=i}});
}
return {make,POWERS,CAP,TALL,LIVES,RUN,beatOn,beatSoon,jetAt,windAt,moverAt,pressAt,pressSoon,swingAt,sawAt,shotsAt,dripY,SHAKE};
})();
