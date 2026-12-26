/* Same Page: the computer partner. It helps first and runs second: if the other crew needs a switch or a plate from its page, it goes and does that.
   It sees the same things a person would, plus the safe way across a blind floor when nobody is there to call it out. */
window.GN_PAGECPU=(function(){
"use strict";
const G=window.GN_PAGE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function think(S,pid){
  const m=S.players[pid],i=Object.assign({},m.in),r=S.R(),c=m.cpuM||(m.cpuM={hold:0,tap:0}),st=S.at(m),B=S.bag();
  i.x=i.y=0;const wasJ=i.jh;i.jh=0;if(c.hold>S.t)i.jh=1;
  const jump=t=>{if(!wasJ||c.hold<=S.t){i.j++;i.jh=1;c.hold=S.t+(t||.45)}},hit=()=>{if(S.t>c.tap){i.p++;c.tap=S.t+.55}},go=(x,s,near)=>{const dx=x-m.x,ds=s-m.s,l=Math.hypot(dx,ds);if(l<(near||.25))return true;const k=Math.min(1,l*1.4)/l;i.x=dx*k;i.y=ds*k;return false};
  if(m.st!=="on")return i;
  if(S.ride)return ride(S,m,i,r,jump,hit);
  if(r.kind==="boss")return boss(S,m,i,r,jump,hit,go);
  if(r.kind==="seam")return seam(S,m,i,r,jump,go);
  /* an arm going round close by: think a second ahead and take the first move that doesn't get hit */
  if(m.g)c.arm=0;const arm=B.haz.find(h=>h.st===st&&h.k==="arm"&&Math.abs(h.s-m.s)<h.len+2.4);
  if(arm&&(m.g||c.arm)&&!S.zone(m))return dodge(S,m,i,st,jump,c,B.haz.filter(h=>h.st===st&&h.k==="arm"));
  /* going up on their lift */
  if(m.g&&m.g.lift&&(S.lift[m.g.id]||0)<.98){go(0,(m.g.s0+m.g.s1)/2,.4);return i}
  /* 1. what does the other crew need from this page? One of us sees to it */
  const mates=S.team(m.crew),k=mates.indexOf(m);
  if(m.g)for(const n of S.wanted(st)){
    if(mates.some((q,j)=>q!==m&&q.st==="on"&&(Math.hypot(q.x-n.ax,q.s-n.as)<Math.hypot(m.x-n.ax,m.s-n.as)-.3||!q.cpu&&S.busy(q))))continue;
    if(n.as>m.s+3&&!path(S,st,m,n.as))continue;
    if(n.k==="plate"){if(go(n.ax,n.as,.3))return i;return around(S,m,i,st,jump)}
    if(S.lit(n.id))continue;
    /* a switch with a clock on it waits until they're there to use it */
    const o=S.team(1-m.crew).filter(q=>q.st==="on"),t=n.for[0],h=B.haz.find(q=>q.need===n.id),at=t?t.s0:h?h.s:0;
    /* never stop on a bridge that could go away */
    if(Math.hypot(n.ax-m.x,n.as-m.s)<.6||n.far&&m.g.need==null&&Math.hypot(n.x-m.x,n.s-m.s)<12.5){if(!n.t||o.some(q=>q.s>at-9))hit();if(h&&!S.lit(n.id))return i;if(!h)return i}else{go(n.ax,n.as);return around(S,m,i,st,jump)}
  }
  /* 2. the switch you have to hit together */
  for(const n of B.nodes)if(n.k==="sync"&&n.st===st&&!S.lit(n.id)&&m.s>n.s-6){
    if(!go((k%2?1:-1)*(k?1:0),n.s-1,.5))return i;const w=S.hit&&S.hit[n.twin],o=S.team(1-m.crew);
    if(w!=null&&S.t-w<1.1&&S.t-w>.3)hit();else if(o.every(q=>q.cpu)&&m.crew===0&&o.some(q=>Math.abs(q.s-n.s)<3))hit();return i}
  /* 3. on to the end of the room */
  if(S.zone(m)){go((k%2?1:-1)*(1+(k>>1)),r.e+4+(k>>1));return i}
  ahead(S,m,i,st,jump,go,c);return i;
}
const MOVES=[[0,1],[.5,.9],[-.5,.9],[0,.4],[0,0],[1,.2],[-1,.2],[0,-1]];
function dodge(S,m,i,st,jump,c,arms){
  const run=(mx,my,j)=>{let x=m.x,y=m.y,s=m.s,vx=m.vx,vs=m.vs,vy=j?10.5:m.vy,g=m.g&&!j;for(let t=1/30;t<1.05;t+=1/30){vx+=(mx*G.SP-vx)*(g?.42:.27);vs+=(my*G.SP-vs)*(g?.42:.27);x+=vx/30;s+=vs/30;if(!g){vy-=26/30;y+=vy/30;if(y<=0){y=0;g=true}}
      if(g&&(Math.abs(x)>3.6||!at(S,st,x,s,.3)))return t<.9?t*.5:t;
      if(y<.85&&t>m.inv)for(const h of arms){const a=S.arm(h)+t*h.w,dx=x-h.x,ds=s-h.s,u=dx*Math.sin(a)+ds*Math.cos(a),v=Math.abs(dx*Math.cos(a)-ds*Math.sin(a));if(Math.abs(u)<h.len+.15&&v<.55)return t}}return 10+(s-m.s)-.7*Math.abs(Math.abs(x)-2.4)};
  let best=-1,b=MOVES[4],bj=0;for(const j of m.g?[0,1]:[0])for(const q of MOVES){const v=run(q[0],q[1],j);if(v>best+.02){best=v;b=q;bj=j}}
  i.x=b[0];i.y=b[1];if(bj){c.arm=1;jump(.45)}else if(!m.g)i.jh=1;return i}
const at=(S,st,x,s,y)=>S.floor(st,x,s,y==null?30:y);
/* could somebody walk (and jump) from here to there without a bridge that isn't up? */
function path(S,st,m,to){let gap=0;for(let s=m.s;s<to;s+=.5){if([0,-1.500,1.5].some(x=>at(S,st,x,s)))gap=0;else if((gap+=.5)>11)return false;else if(S.bag().plats.some(p=>p.st===st&&p.need!=null&&!S.solid(p)&&s>=p.s0&&s<=p.s1))return false}return true}
/* things in the way that hurt */
function around(S,m,i,st,jump){
  if(!m.g)return i;
  for(const h of S.bag().haz){if(h.st!==st)continue;const ds=(h.k==="bar"?S.bar(h):h.s)-m.s;
    if(h.k==="bar"&&i.y>0&&ds>0&&ds<1.35)jump(.45);
    else if(h.k==="press"&&i.y>0&&ds>.4&&ds<2.3){if(!S.lit(h.need)||(S.on[h.need]||0)-S.t<.45)i.y=ds<1.900?-.2:0}}
  return i}
function ahead(S,m,i,st,jump,go,c){
  const w=S.d,air=S.ch.air[st];
  if(!m.g){i.x=clamp(((c.x==null?m.x:c.x)-m.x)*1.5,-1,1);i.y=c.y==null?1:c.y;
    if(c.tall){i.y=m.s<c.edge-.75?.5:0;if(!m.air&&!m.dive&&m.vy<1){i.j++;c.hold=0}else if(m.up)i.y=m.y>c.tall-.2||m.vy>5&&m.y>c.tall-1.6?1:0;return}
    const f=at(S,st,c.x==null?m.x:c.x,m.s+.6);if(f&&f.y<=m.y+.3&&m.vy<0&&c.land&&m.s>c.land){i.y=.2;return}
    if(c.air&&!m.air&&m.vy<(air==="double"?1:0)&&m.s<(c.land||0)-.4){i.j++;i.jh=1;c.hold=S.t+.3}
    if(m.glide&&m.s<c.land+.7){i.jh=1}return}
  c.tall=0;
  /* the blind floor: the safe tile in the next row */
  for(const b of S.bag().boards)if(b.q===st){const row=Math.floor((m.s-b.s0)/3);if(m.s>b.s0-1.7&&row<b.rows){const n=Math.min(b.rows-1,Math.max(0,row+1)),X=l=>-4+(l+.5)*8/3,x=X(b.lane[n]);if(row>=b.rows-1){i.y=1;return}
      const edge=b.s0+n*3;if(row<0){if(!go(x,edge-.5,.3)&&m.s<edge-.35)return;i.y=1;return}
      const own=X(b.lane[row]);if(b.lane[row]===b.lane[n]){go(own,edge+1.2);return}
      const sx=own+Math.sign(x-own)*.7;if(!go(sx,edge-.55,.22))return;c.x=x;c.y=.42;c.air=0;c.land=edge+1;i.x=Math.sign(x-m.x);i.y=.42;jump(.2);return}}
  /* look for the edge */
  let x=0;const lane=(s)=>{for(const q of [0,m.x,-1.5,1.500])if(at(S,st,q,s,m.y))return q;return null};
  const next=lane(m.s+1.3);
  for(const p of S.bag().plats)if(p.st===st&&(p.need!=null&&!S.solid(p)||p.lift&&(S.lift[p.id]||0)>.02&&m.g!==p)&&m.s<p.s0&&m.s>p.s0-3){go(0,p.s0-1,.2);return}
  if(m.g&&m.g.lift){if((S.lift[m.g.id]||0)<.98){go(0,(m.g.s0+m.g.s1)/2,.4);return}i.y=1;return}
  if(next!=null&&at(S,st,next,m.s+1.3,m.y)){const f=at(S,st,next,m.s+1.3,m.y),o=S.team(m.crew).indexOf(m);x=Math.abs(m.x)>1.6||f.p.x1-f.p.x0<5?0:clamp(m.x,-1.2,1.2);
    const tall=S.bag().plats.find(p=>p.st===st&&p.y>m.y+1&&!p.lift&&p.s0>m.s&&p.s0<m.s+3);if(!tall){i.x=clamp((x-m.x)*1.5,-1,1);i.y=1;around(S,m,i,st,jump);return}}
  /* something high to get up on */
  const T=S.bag().plats.find(p=>p.st===st&&p.y>m.y+1&&!p.lift&&S.solid(p)&&p.s0>m.s&&p.s0<m.s+5);
  if(T&&(air==="spring"||air==="double")){let e=m.s;while(at(S,st,0,e+.15,m.y)&&e<T.s0)e+=.15;
    if(air==="spring"){if(!go(0,Math.min(e-.75,T.s0-1.2),.25))return;c.tall=T.y;c.edge=Math.min(e,T.s0);jump(.5);return}
    if(m.s<e-.6){i.y=1;i.x=-m.x;return}c.air=1;c.x=0;c.y=1;c.land=T.s0+1;jump(.5);return}
  /* a gap: where does the floor start again? */
  let s=m.s+.5;while(s<m.s+4&&at(S,st,0,s,m.y))s+=.1;const edge=s;let land=null;for(s=edge+.3;s<edge+13;s+=.3){const f=at(S,st,0,s,m.y+.3);if(f&&f.y<=m.y+.4){land=s;break}}
  if(land==null)return;
  if(edge-m.s>.62){i.y=1;i.x=clamp(-m.x*1.5,-1,1);around(S,m,i,st,jump);return}
  c.x=0;c.y=1;c.land=land+.7;c.air=land-edge>4.3?1:0;i.y=1;const mv=S.bag().plats.find(p=>p.st===st&&p.move&&land>=p.s0-.4&&land<=p.s1);if(mv&&Math.abs(S.px(mv))>1.1){i.y=0;return}
  jump(.6);
}
function seam(S,m,i,r,jump,go){
  const n=S.L.plats.filter(p=>p.room===r.i&&!p.rest),l=S.line();let p=n.find(q=>m.s>=q.s0&&m.s<q.s1);const k=S.team(m.crew).indexOf(m);
  if(!p){if(m.s>=r.e)go(k%2?1.500:-1.5,r.e+4);else i.y=1;return i}
  const nx=n[n.indexOf(p)+1],sg=q=>q.st===0?-1:1;
  if(p.st===2&&m.g){if(!nx){i.y=1;return i}const x=clamp(l.x+sg(nx)*1.700,-5.4,5.4);if(m.s<p.s1-1.2||Math.abs(x-m.x)>.8){go(x,p.s1-.7,.1);return i}i.y=1;i.x=clamp(x-m.x,-1,1);return i}
  /* on the swinging part: try a few moves a second ahead and take the one that gets furthest and lands on its own page */
  const w=.42+S.d*.02,T=S.t-(S.rt||0),line=q=>3*Math.sin((T+q)*w),ok=(x,s,q,e)=>{if(Math.abs(x)>6-e)return false;const f=n.find(z=>s>=z.s0&&s<z.s1)||(s>=r.e?{st:2}:null);if(!f)return false;return f.st===2||(f.st===0?x<line(q)-e:x>line(q)+e)};
  const run=(mx,my,j)=>{let x=m.x,s=m.s,y=m.y,vx=m.vx,vs=m.vs,vy=j?10.5:m.vy,g=m.g&&!j;for(let q=1/30;q<1.3;q+=1/30){const len=Math.max(1,Math.hypot(mx,my));vx+=(mx/len*G.SP-vx)*(g?.42:.27);vs+=(my/len*G.SP-vs)*(g?.42:.27);x+=vx/30;s+=vs/30;if(!g){vy-=26/30;y+=vy/30;if(y<=0){y=0;g=true}}if(g&&!ok(x,s,q,.12))return q*(q<.85?.5:1)}const z=n.find(v=>s>=v.s0&&s<v.s1);return 10+(s-m.s)-(z&&z.st!==2?Math.max(0,1.2-Math.abs(x-line(1.3))):0)};
  let best=-1,bm=[0,0],bj=0;for(const j of m.g?[0,1]:[0])for(const x of [0,-1,1,-.5,.5])for(const y of [1,.5,0,-.5]){const v=run(x,y,j)-j*.3;if(v>best+.02){best=v;bm=[x,y];bj=j}}
  i.x=bm[0];i.y=bm[1];if(bj)jump(.45);else if(!m.g)i.jh=1;return i}
function boss(S,m,i,r,jump,hit,go){
  const b=S.boss,q=S.story(m.crew),k=S.team(m.crew).indexOf(m);if(!b)return i;
  for(const a of b.atk){if(a.k==="sweep"){if(a.t>=a.w&&a.s-m.s<2.300&&a.s-m.s>0&&m.g)jump(.35)}
    else if(a.t<a.w+.3&&S.at(m)===a.pg){const d=(a.k==="row"?m.s:m.x)-a.p;if(Math.abs(d)<2.3){const w=a.k==="row"?r.s0+13:0,e=(Math.abs(d)<.5?a.p>w:d<0)?-1:1;if(a.k==="row")i.y=e;else i.x=e;if(m.s<r.s0+2)i.y=1;if(m.s>r.s0+24)i.y=-1;if(m.x<-6.800)i.x=1;if(m.x>6.8)i.x=-1;return i}}}
  if(b.mode==="open"){const n=S.pads()[q];if(go(n.x+(k%2?.9:-.9)*(k?1:0),n.s,.8)&&S.at(m)===q&&k===0){const w=b.hit[1-q],o=S.team(1-m.crew);if(w!=null&&S.t-w>.25&&S.t-w<1.2)hit();else if(o.every(p=>p.cpu)&&m.crew===0&&b.t>3)hit()}return i}
  const n=S.pads()[q];go(clamp(n.x*.6+k-1,-6,6),clamp(n.s,r.s0+4,r.s0+21),1.2);i.x*=.6;i.y*=.6;return i}
function ride(S,m,i,r,jump,hit){
  const v=S.ride,ob=r.ob.filter((q,j)=>!v.gone[j]&&q.s>v.s-.8&&q.s<v.s+24),n=ob[0];
  if(S.pilot()===m.crew){const lanes=[0,-4,4],near=ob.filter(q=>q.k==="lane"),s=near.length?near[0].s:0,busy=near.filter(q=>q.s===s).map(q=>q.x);let x=lanes.filter(l=>!busy.includes(l)).sort((a,b)=>Math.abs(a-v.x)-Math.abs(b-v.x))[0];
    if(!near.length){const w=S.bag().words.find(w=>!S.gotW[w.i]&&w.s>v.s+2);x=w?w.x:0}const d=(x-v.x);i.x=Math.abs(d)<.2?0:clamp(d*.7,-1,1);return i}
  if(n){if(n.k==="low"&&n.s-v.s<3.8&&v.y<=0&&n.s-v.s>.5){if(!m.cpuM.rj||S.t-m.cpuM.rj>.5){m.cpuM.rj=S.t;i.j++}}if(n.k==="wall"&&n.s-v.s<21&&v.cd<=0)hit()}return i}
return {think};
})();
