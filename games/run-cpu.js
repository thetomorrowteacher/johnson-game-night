/* Run It Back: a computer player. think(S,pid) looks at the world and gives back the same four numbers a phone sends.
   About ten times a second it tries a handful of moves in its head (run, wait, short hop, big jump...) with the game's own physics,
   and does the one that ends best. It stays with the people instead of racing ahead, pops bubbles, and leaves most of the boss to them.
   tools/run-check.js uses it to prove that every stage can be finished. */
window.GN_RUNCPU=(function(){
"use strict";
const R=window.GN_RUN,N=90,H=1/60,near=(a,b,d)=>Math.abs(a-b)<d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* where everything that moves will be, once for each world and moment, shared by all computer players */
let memo={S:null,t:-1,dyn:null};
function ahead(S){
  if(memo.S===S&&memo.t===S.t)return memo.dyn;const dyn=[],d=S.cat.mode==="board"&&S.cat.deck,v=d&&S.cat.go?S.cat.v:0;
  for(let k=0;k<=N;k++){const t=S.t+k*H,f=[];
    for(const m of S.movers){const [x,y]=R.moverAt(m,t),q=k?dyn[k-1].find(o=>o.src===m):m;f.push({src:m,k:"mover",x,y,w:m.w,h:.5,dx:k?x-q.x:m.dx,dy:k?y-q.y:m.dy})}
    for(const s of S.thin){const gone=s.gone?s.use+k*H<3.6:s.crumble&&s.use&&s.use+k*H>S.crumb;if(!gone&&R.beatOn(s,t))f.push(s)}
    for(const s of S.steps)if(s.t>k*H)f.push(s);if(d)f.push({src:d,k:"board",x:d.x+v*k*H,y:d.y,w:d.w,h:.4,dx:v*H,dy:0});dyn.push(f)}
  memo={S,t:S.t,dyn};return dyn;
}
/* moves to try: [run -1 to 1, jump after so many seconds (-1: already up), hold Jump for, stop after] */
const GROUND=[[1],[1,null,0,.12],[1,null,0,.3],[1,null,0,.55],[1,null,0,.85],[-1,null,0,.15],[0],[-1],[1,0,.8],[1,0,.12],[0,0,.8],[-1,0,.8],[.5,0,.8],[1,.12,.8],[1,.24,.8],[1,.38,.8],[1,.52,.8],[.3,0,.8]],AIR=[[1,null,0,.12],[1,-1,.4,.3],[-1,-1,.4,.15],[1,-1,.4],[0,-1,.4],[-1,-1,.4],[.5,-1,.4],[-.5,-1,.4],[1],[0],[-1],[.5],[-.5]];
function think(S,pid,m){
  const p=S.players[pid],me=m||(S.cpu=S.cpu||{},S.cpu[pid]=S.cpu[pid]||{x:0,h:0,j:0,p:0,g:0,next:0,shy:0});
  if(p.st!=="on"){me.x=0;me.h=0;me.plan=null;if(p.st==="bub"&&p.tool==="recover"&&p.g&&p.bt>1.2&&S.t>(me.gt||0)){me.gt=S.t+1;me.g=(me.g||0)+1}return out(me)}
  /* once a run-up has started, finish it */
  const busy=me.plan&&me.plan[1]>0&&!me.did&&p.on&&S.t-me.at<me.plan[1]+.02;
  if(S.t>=me.next&&!busy){me.next=S.t+.085+(pid.length%3)*.01;plan(S,p,me)}
  if(me.plan){const [x,at,hold,stop]=me.plan,u=S.t-me.at;me.x=stop&&u>stop?0:x;if(at==null){me.h=0}else if(at<0){me.h=1}else{if(u>=at&&!me.did){me.did=1;me.j++}me.h=u>=at&&u<at+hold?1:0}}
  return out(me);
}
const out=me=>({x:me.x,h:me.h,j:me.j,p:me.p,g:me.g||0,s:me.s||0});
function plan(S,p,me){
  const dyn=ahead(S),A=S.A,b=S.boss,cat=S.cat,crew=S.on(),people=crew.filter(q=>!(S.cpus&&S.cpus[q.pid])),lead=people.length?Math.max(...people.map(q=>q.x)):null;
  /* where to be */
  let goal=lead==null?p.x+60:lead+1.5,pull=1,want=null,hop=null;const weak=S.weak();
  const bd=S.L.boards.find(q=>p.x>q.x0-9&&p.x<q.x1+3&&(cat.deck?p.x<cat.deck.x+cat.deck.w+.4||cat.go!==1:p.x<q.x0)),pad=cat.mode==="pad"&&cat.pad;
  if(bd&&!(cat.deck&&cat.go===1&&cat.deck.x+cat.deck.w/2>bd.x1-.3)){if(cat.deck&&(cat.go!==-1||p.x>bd.x0-2.9))goal=cat.deck.x+cat.deck.w/2+(pid0(p)%5-2)*.5;else goal=Math.min(p.x>bd.x0-3?p.x:bd.x0-4,bd.x0-3.6);want=1}
  else if(pad&&p.x<pad.x+2&&p.y<pad.y+4&&p.on){goal=pad.x;hop=1;want=1}
  const bub=S.up().filter(q=>q.st==="bub"&&q.bt>.4&&near(q.x,p.x,9)&&q.y-p.y<5.5).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];if(bub&&!want){goal=bub.x;want=1}
  /* no way forward from here? take a few steps back for a running start */
  if(!want&&!b){if(!near(p.x,me.mark==null?-99:me.mark,.7)){me.mark=p.x;me.markT=S.t}else if(goal>p.x+1.5&&S.t-me.markT>1.3){me.backTo=p.x-3.2;me.backT=S.t+.7;me.markT=S.t+1}if(me.backT>S.t)goal=me.backTo}
  /* a door with lamps, a climb, or a room full of bots */
  let rise=0;const route=(l,end)=>{const n=l.find(q=>q[1]>p.y+.5);if(n&&(!end||n[1]<end[1]-.3))return n;return end},rm=S.rooms.find(q=>q.on);
  if(!want&&!b){
    const d=S.doors.find(d=>!d.open&&p.x>d.a&&p.x<d.x&&p.y<d.y+9),c=S.climbs.find(c=>p.x>c.a-.5&&p.x<c.b&&p.y<c.top-.3);
    if(d){const off=d.lamps.filter(q=>!q.t||q.t<2&&d.hold);if(off.length){const q=off.length>1&&crew.length>1?off[pid0(p)%off.length]:off.slice().sort((a,c)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)*3-Math.abs(c.x-p.x)-Math.abs(c.y-p.y)*3)[0],n=q.y>p.y+1.2?route(q.via,[q.x,q.y]):[q.x,q.y];goal=n[0];want=1;rise=n[1]>p.y+.5?1:0}}
    else if(c){const n=route(c.nodes,null);if(n){goal=n[0];want=1;rise=1}else{goal=c.b+3;rise=1}}
    else if(rm){const t=S.bots.filter(o=>o.room===rm&&!o.dead).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];if(t){goal=t.x;want=1}else goal=(rm.a+rm.b)/2}
    else if(S.chases.some(q=>q.on))goal=p.x+60;
  }
  let flee=null;
  if(b&&!(bub&&!b.hits)){
    if(weak&&S.t>me.shy)goal=weak.x;
    else{const mid=clamp(b.cx+(p.x<b.cx?-6.5:6.5),A.a+1,A.b-1);goal=S.pull?A.a+2:mid+(pid0(p)%4-1.5)*.9;if(b.mode==="charge")goal=b.side>0?Math.max(A.a+1,Math.min(p.x,b.cx-8)):Math.min(A.b-1,Math.max(p.x,b.cx+8));if(b.mode==="dive")goal=p.x<A.mid?A.a+.7:A.b-.7;   /* it only comes down in the middle */
      if(b.mode==="aim"||b.mode==="hop"||b.mode==="slam"||b.mode==="digup"||b.mode==="dig")flee=b.cx}
  }
  const vx=b?(b.cx-(b.lx==null?b.cx:b.lx))/H:0,vy=b?(b.cy-(b.ly==null?b.cy:b.ly))/H:0,dw=b?S.stage.boss.w:0,dh=b?S.stage.boss.h:0;
  const solids=S.walls().filter(s=>s.x<p.x+16&&s.x+s.w>p.x-16),bots=S.bots.filter(q=>near(q.x,p.x,14)&&!(q.wait>.3)),recs=S.recs.filter(r=>!r.by&&near(r.x,p.x,9)&&r.y>p.y-3);
  const fly=S.G<1?1.3:1;
  function sim(c){
    const q={x:p.x,y:p.y,carry:p.carry,vx:p.vx,vy:p.vy,on:p.on,coy:p.coy,buf:0,up:p.up,smash:0,slam:0,safe:p.safe},n=N,air=!p.on;let s=0,did=0,k=0,grab=0,landT=0;
    for(;k<n;k++){
      const t=S.t+k*H,u=k*H,hold=c[1]<0?1:c[1]!=null&&u>=c[1]&&u<c[1]+c[2]?1:0;if(c[1]>=0&&u>=c[1]&&!did){did=1;q.buf=.13}q.buf-=H;q.coy=q.on?.1:q.coy-H;
      /* after landing from a jump, stop: the next thought starts from there */
      const dir=landT||c[3]&&u>c[3]?0:c[0];const l=S.body(q,dir,hold,H,dyn[k].length?solids.concat(dyn[k]):solids,t);if(l&&!landT&&(did?u>c[1]+.1:air))landT=1;
      if(q.y<=Math.max(-6,q.safe[1]-9)||q.y<p.y-9)return -200+u*20;
      if(S.touches(q,t+H)&&p.inv<u)return -200+u*20;
      if(cat.mode==="pad"&&cat.set&&near(q.x,cat.x,.95)&&q.vy<=0&&near(q.y,cat.y+.35,.5)){if(hop)return 60-Math.abs(q.x-cat.x);q.vy=21.5*Math.sqrt(S.G);q.on=null}
      for(const g of S.springs)if(near(q.x,g.x,1.15)&&q.vy<=0&&near(q.y,g.y+.4,.5)){q.vy=g.v*Math.sqrt(S.G);q.up=0;q.on=null;q.y=g.y+.75}
      for(const o of bots){const sp=S.calm>0&&o.k!=="scrap"?0:o.k==="spike"?1.1*S.pace:o.k==="crawl"?1.5*S.pace:o.k==="tank"?(o.hp>1?.9:2.3)*S.pace:o.k==="dash"?o.run>0?7.2*Math.min(1.15,S.pace):o.c>0?u>o.c?6*(1-o.c/u):0:1.2*S.pace:o.k==="hop"&&o.y>o.y0+.05?2.5:o.k==="scrap"?1:0;let bx=o.x+o.v*sp*u,by=o.y;if(sp&&o.k!=="scrap"){const w=o.b-o.a;if(bx<o.a)bx=Math.min(o.b,2*o.a-bx);if(bx>o.b)bx=Math.max(o.a,2*o.b-bx)}
        if(o.k==="fly"){by=o.y0+Math.sin((o.t+u)*1.9)*(S.chill?.6:1.1);bx=o.a+Math.sin((o.t+u)*.8)*1.3}if(o.k==="scrap"){let v=o.vy,y=o.y;for(let z=0;z<k;z+=2){v-=26/30;y+=v/30;if(y<o.y0){y=o.y0;v=Math.abs(v)>4?-v*.7:0}}by=y}
        if(!near(bx,q.x,1)||q.y>by+1.05||q.y+1.5<by+.05)continue;if(o.k!=="spike"&&o.k!=="scrap"&&q.vy<-.5&&q.y>by+.35){return 26+(q.x-p.x)*.4*Math.sign(goal-p.x)+s}if(p.inv<u)return -120+u*20}
      if(b){const run=b.mode==="charge",cx=run?b.cx-b.side*(9.5+b.q)*(S.chill?.85:1)*S.rush*Math.max(0,u-Math.max(0,(b.q?S.fast1:S.fast0)-b.t)):b.cx+vx*u,cy=Math.max(A.y,b.cy+vy*u);
        if(weak&&S.t>me.shy&&near(weak.x,q.x,weak.r+.2)&&q.vy<-.5&&q.y>weak.y+weak.h-1&&q.y<weak.y+weak.h+.1)return 90-u*8;
        if((b.hits||run&&(q.x-cx)*b.side<.3)&&near(cx,q.x,dw+.35)&&q.y<cy+dh&&q.y+1.5>cy){if(q.vy<-.5&&q.y>cy+dh-.8)return 6;return -160+u*20}
        if(flee!=null&&near(flee,q.x,dw+1.1))s-=.12;if(S.pull&&q.x>A.teeth-1)return -150+u*20}
      if(bub&&Math.hypot(bub.x-q.x,bub.y+.6-q.y-.6)<1.2)return 70-u*10;
      for(const r of recs)if(!r.z&&Math.hypot(r.x-q.x,r.y-q.y-.8)<.9){r.z=1;grab++}
    }
    recs.forEach(r=>{r.z=0});
    s+=grab*.7;if(!q.on){/* still in the air: is there anything underneath? */const l=solids.some(g=>q.x>g.x-.2&&q.x<g.x+g.w+.2&&g.y<=q.y+.3)||S.springs.some(g=>near(g.x,q.x,1)&&g.y<=q.y+.3)||dyn[N].some(g=>q.x>g.x&&q.x<g.x+g.w&&g.y<=q.y+.3);if(!l)return -90+q.y}
    else if(q.on.k!=="ground"&&q.on.k!=="wall"&&(q.on.crumble||q.on.beat!=null||q.on.sink)){s-=.6;if(R.beatSoon(q.on,S.t+N*H))s-=5;if(q.on.crumble&&q.x-p.x<.5)s-=8}
    if(bd&&q.on&&q.on.k==="board")s+=6;
    /* never settle in front of a jet or under an arm */
    if(S.L.jets.some(j=>near(j.x,q.x,.9)&&near(j.y,q.y,2)))s-=4;for(const r of S.L.bars)if(near(r.x,q.x,r.r+.6)&&near(r.y,q.y+.7,r.r+.7))s-=3;
    for(const h of S.hot()){if(h.k==="press"&&near(h.x,q.x,1.7)&&near(h.y,q.y,2.5))s-=5;if(h.k==="swing"&&near(h.x,q.x,2.4)&&q.y<h.y-h.r+1.5&&q.y>h.y-h.r-3)s-=4;if(h.k==="saw"&&q.x>Math.min(h.x,h.x+h.ax)-1.2&&q.x<Math.max(h.x,h.x+h.ax)+1.2&&near(h.y+h.ay/2,q.y,2+h.ay/2))s-=3}
    for(const h of S.drips)if(near(h.x,q.x,1)&&q.y<h.y&&q.y>h.fy-1)s-=3;
    if(rise&&q.on)s+=(q.y-p.y)*3.5;
    const over=goal>p.x+30;return s+(over?(q.x-p.x):-Math.abs(goal-q.x)*(want?1.6:1))+(q.y-p.y)*(goal>p.x+1.5?.25:0);
  }
  const list=p.on||p.coy>0?GROUND:AIR;let best=null,bs=-1e9;for(const c of list){const v=sim(c)-(bd&&p.on&&p.on.k==="board"&&c[1]>=0?4:0)-(c[1]>0?.2:0)-(c[1]>=0?.35:0);recs.forEach(r=>{r.z=0});if(v>bs){bs=v;best=c}}
  me.plan=best;me.at=S.t;me.did=0;me.score=bs;
  /* powers: to get out of trouble, on bots that can't be stomped, and on an open boss */
  if(p.cd<=0){const spike=bots.find(o=>o.k!=="fly"&&near(o.y,p.y,1.2)&&(o.x-p.x)*p.face>0&&near(o.x,p.x,p.power==="ball"?7:3.2)),at=weak&&(weak.x-p.x)*p.face>0&&near(weak.x,p.x,p.power==="ball"?7:3.4)&&near(weak.y,p.y,1.5);
    if(bs<-60&&(p.power==="shield"||p.power==="build"&&!p.on&&p.vy<0&&(!b||p.y<A.y+6))||spike&&(p.power==="smash"&&p.on||p.power==="ball"||p.power==="shield"&&near(spike.x,p.x,2))||at&&S.t>me.shy&&(p.power==="smash"&&p.on||p.power==="ball"))me.p++}
  /* the thing they carry, once a gate: to get out of trouble, to pop a friend, or on something in the way */
  else if(p.g&&S.t>(me.gt||0)){const q=p.tool,hit=bots.some(o=>o.k!=="fly"&&near(o.y,p.y,1.2)&&(o.x-p.x)*p.face>0&&near(o.x,p.x,6))||weak&&S.t>me.shy&&(weak.x-p.x)*p.face>0&&near(weak.x,p.x,7)&&near(weak.y,p.y,1.5);
    if(bs<-60&&(q==="shield"||q==="step"&&!p.on&&p.vy<0&&(!b||p.y<A.y+6))||q==="ball"&&hit||q==="recover"&&S.up().some(o=>o.st==="bub"&&o.bt>.8&&Math.hypot(o.x-p.x,o.y-p.y)<7)){me.g=(me.g||0)+1;me.gt=S.t+.5}}
  /* the special move: when the boss is up and swinging, when friends are down, or when the road ahead is full. A moment later than a person would */
  if(p.mt>=1&&S.t>(me.st||0)){if(!me.full)me.full=S.t;const busy=bots.filter(o=>near(o.x,p.x,10)).length;
    if(S.t-me.full>1.5+pid0(p)%4*2&&(b?b.hp>0&&!b.open&&b.mode!=="enter"&&b.t>.4:busy>1||S.up().filter(o=>o.st==="bub").length>1||S.t-me.full>25)){me.s=(me.s||0)+1;me.full=0;me.st=S.t+4}}
  if(p.bossCd>.4&&people.length)me.shy=S.t+3;
}
const pid0=p=>{let n=0;for(const c of p.pid)n+=c.charCodeAt(0);return n};
return {think};
})();
