/* Space Racer's rules, with no drawing: three tracks, up to eight ships, pickups, laps.
   A ship lives in track coordinates: `s` metres along the middle line (it keeps growing lap after lap), `d` metres to the right of it, `yaw` how far
   it points away from the road. So a corkscrew costs the rules nothing, and nobody can fall off or drive backwards.
   The TV runs it at 60 steps a second. A phone that is somebody's cockpit runs a copy with `mirror`, fed by `snap`. */
window.GN_RACE=(function(){
"use strict";
const CAP=8,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
/* p: [x, z, height]. turn: whole rolls of the road, from one point of the lap to another (0 to 1). pads and boxes: points of the lap. */
const TRACKS={
  memphis:{name:"Bluff City Loop",where:"Neo Memphis, 2147",w:8,p:[[0,0,0],[0,-90,0],[36,-160,6],[125,-165,14],[165,-95,14],[112,-42,6],[140,28,2],[215,60,10],[196,150,12],[95,165,4],[32,110,0]],turn:[],pads:[[.1,0],[.34,-3],[.62,3],[.86,0]],boxes:[.06,.28,.5,.74,.92]},
  rings:{name:"Ring Run",where:"Saturn, 2164",w:8.5,p:[[0,0,0],[8,-100,8],[84,-180,26],[180,-160,34],[214,-62,14],[150,8,-10],[206,92,-22],[128,172,-6],[34,122,4]],turn:[[.08,.2,1],[.56,.66,-1]],pads:[[.07,0],[.4,3],[.54,0],[.8,-3]],boxes:[.05,.24,.46,.7,.9]},
  cay:{name:"Junkanoo Coast",where:"Junkanoo Cay",w:8,p:[[0,0,3],[-24,-86,3],[34,-172,12],[126,-178,20],[150,-100,8],[88,-48,3],[112,22,3],[196,20,9],[232,104,16],[140,164,6],[42,124,3]],turn:[],pads:[[.12,2],[.38,0],[.58,-2],[.82,0]],boxes:[.07,.3,.48,.7,.9]}
};
const ITEMS={
  bubble:{name:"Bubble",say:"The next hit bounces off you."},
  grits:{name:"Hot Grits",say:"Spill them behind you. Slippery!"},
  bass:{name:"Bass Drop",say:"Shakes everybody close in front of you."},
  sahab:{name:"Sahab",say:"That cat jumps on the leader's windshield."},
  warp:{name:"Warp",say:"The Banneker pulls you forward."}
};
const built={};
function track(id){
  if(built[id])return built[id];const D=TRACKS[id],P=D.p,n=P.length,raw=[];
  const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  for(let i=0;i<n;i++)for(let j=0;j<60;j++){const q=[-1,0,1,2].map(k=>P[(i+k+n)%n]),t=j/60;raw.push([cr(q[0][0],q[1][0],q[2][0],q[3][0],t),cr(q[0][2],q[1][2],q[2][2],q[3][2],t),cr(q[0][1],q[1][1],q[2][1],q[3][1],t)])}
  const len=[0];for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];len.push(len[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}
  const L=len[raw.length],N=Math.round(L/2),pos=[];let k=0;for(let i=0;i<N;i++){const s=i/N*L;while(len[k+1]<s)k++;const f=(s-len[k])/(len[k+1]-len[k]),a=raw[k],b=raw[(k+1)%raw.length];pos.push([mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)])}
  const norm=v=>{const m=Math.hypot(...v);return v.map(x=>x/m)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const tan=pos.map((_,i)=>norm([0,1,2].map(j=>pos[(i+1)%N][j]-pos[(i-1+N)%N][j]))),ang=tan.map(t=>Math.atan2(t[0],-t[2])),wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
  const kr=ang.map((a,i)=>wrap(ang[(i+3)%N]-ang[(i-3+N)%N])/(6*L/N)),kap=kr.map((_,i)=>{let q=0;for(let j=-4;j<=4;j++)q+=kr[(i+j+N)%N];return q/9});
  const right=[],up=[];tan.forEach((t,i)=>{const f=i/N;let roll=clamp(kap[i]*-9,-.38,.38);D.turn.forEach(([a,b,m])=>{if(f>a&&f<b)roll+=ease((f-a)/(b-a))*TAU*m});const r=norm(cross(t,[0,1,0])),u=cross(r,t),c=Math.cos(roll),q=Math.sin(roll);right.push(r.map((x,j)=>x*c+u[j]*q));up.push(u.map((x,j)=>x*c-r[j]*q))});
  return built[id]=Object.assign({id,L,N,pos,tan,right,up,kap},D);
}
/* the road at `s`: a point (d to the right, h above) and the frame there */
function at(T,s,d,h){
  const f=((s%T.L)+T.L)%T.L/T.L*T.N,i=Math.floor(f)%T.N,j=(i+1)%T.N,k=f-Math.floor(f),m=(A)=>[0,1,2].map(q=>mix(A[i][q],A[j][q],k)),p=m(T.pos),r=m(T.right),u=m(T.up),t=m(T.tan);
  return {p:p.map((x,q)=>x+r[q]*(d||0)+u[q]*(h||0)),r,u,t,k:mix(T.kap[i],T.kap[j],k)};
}
const curve=(T,s)=>T.kap[Math.floor(((s%T.L)+T.L)%T.L/T.L*T.N)%T.N];

/* o: {track, order: [ids], cpu: {id:1}, laps, chill} */
function make(o){
  const T=track(o.track),S={t:0,go:0,T,laps:o.laps||3,order:o.order.slice(),ships:{},hazards:[],boxes:[],ev:[],done:false,first:0,chill:!!o.chill};
  const ev=(...a)=>{if(S.ev.length<200)S.ev.push(a)};
  o.order.forEach((id,i)=>{S.ships[id]={id,i,cpu:!!(o.cpu&&o.cpu[id]),s:-6-Math.floor(i/2)*5-(i%2)*2.5,d:i%2?2.6:-2.6,yaw:0,v:0,st:0,drift:0,fuel:.35,boost:0,burn:0,item:null,spin:0,wob:0,shield:0,cat:0,warp:0,inv:0,place:i+1,lap:0,end:0,hits:0,got:0,in:{x:0,b:0,d:0,i:0},si:0,lane:0,think:0,seed:i*1.7,best:0,lapAt:0}});
  T.boxes.forEach((f,r)=>[-1.5,-.5,.5,1.5].forEach((q,c)=>S.boxes.push({s:f*T.L,d:q*T.w*.5,off:0,n:r*4+c})));
  const all=()=>S.order.map(id=>S.ships[id]),gap=(a,b)=>{let g=(a-b)%T.L;if(g>T.L/2)g-=T.L;if(g<-T.L/2)g+=T.L;return g};
  const rank=()=>all().sort((a,b)=>(a.end||1e9)-(b.end||1e9)||b.s-a.s);
  function hit(q,kind,by){if(q.inv>0||q.warp>0||q.end)return false;if(q.shield>0){q.shield=0;q.inv=1;ev("block",q.id);return false}
    if(kind==="cat")q.cat=S.chill?2.6:3.6;else if(kind==="bass"){q.wob=1.5;q.v*=.62}else{q.spin=1.1;q.v*=.3}q.inv=kind==="cat"?0:2.6;q.burn=0;q.hits++;ev("hit",q.id,kind,by);return true}
  function use(q){const k=q.item;if(!k||q.spin>0||!S.go)return;q.item=null;ev("use",q.id,k);
    if(k==="bubble")q.shield=8;else if(k==="grits")[0,1.3,-1.3].forEach((x,i)=>S.hazards.push({s:q.s-4-i*.9,d:clamp(q.d+x,-T.w,T.w),t:26,by:q.id}));
    else if(k==="bass")all().forEach(r=>{const g=r.s-q.s;if(r!==q&&g>-3&&g<46)hit(r,"bass",q.id)});
    else if(k==="sahab"){const t=rank().find(r=>r!==q&&!r.end);if(t)hit(t,"cat",q.id)}
    else if(k==="warp"){q.warp=2.8;q.inv=3.4;q.cat=0}}
  function pick(q){const n=S.order.length,k=n<2?0:(q.place-1)/(n-1),lead=q.place===1,W={bubble:3,grits:lead?4:2,bass:lead?0:3,sahab:lead?0:1+k*2,warp:k>.7&&n>2?2.2:0},tot=Object.values(W).reduce((a,b)=>a+b,0);let r=((Math.sin((S.t+q.seed)*91.7+q.i*13)*43758.5)%1+1)%1*tot;for(const w in W){r-=W[w];if(r<=0&&W[w])return w}return "bubble"}
  function robot(q,dt){
    q.think-=dt;if(q.think<=0){q.think=.8+((q.seed*7+S.t)%1);q.lane=Math.sin(S.t*.7+q.seed*5)*T.w*.55;const h=S.hazards.find(z=>gap(z.s,q.s)>0&&gap(z.s,q.s)<26);if(h)q.lane=h.d>0?h.d-4:h.d+4;else if(!q.item){const b=S.boxes.find(z=>!z.off&&gap(z.s,q.s)>4&&gap(z.s,q.s)<40&&(z.n+q.i)%4===0);if(b)q.lane=b.d}if(q.item&&(q.item!=="grits"||all().some(r=>r!==q&&q.s-r.s>3&&q.s-r.s<20)))q.in.i=q.si+1}
    const aim=Math.atan2(q.lane-q.d,14),k=curve(T,q.s+q.v*.12);q.in.x=clamp((aim-q.yaw)*2.6+k*q.v*(S.chill?.35:.5)/1.7,-1,1);q.in.d=0;q.in.b=q.fuel>.8||q.burn>0&&q.fuel>.1?1:0;
  }
  function step(dt){
    S.t+=dt;const R=rank();R.forEach((q,i)=>{q.place=i+1});const lead=R.find(q=>!q.end)||R[0];
    S.boxes.forEach(b=>{b.off=Math.max(0,b.off-dt)});S.hazards=S.hazards.filter(h=>(h.t-=dt)>0);
    for(const q of all()){
      if(q.cpu||q.end)robot(q,dt);const i=q.in;["spin","wob","shield","cat","warp","inv"].forEach(k=>{q[k]=Math.max(0,q[k]-dt)});
      if(i.i!==q.si){q.si=i.i;use(q)}
      const x=q.spin>0?0:clamp(i.x,-1,1);q.st+=(x-q.st)*Math.min(1,dt*11);const k=curve(T,q.s);
      /* sliding: hold it in a bend, and the slide fills your boost */
      if(i.d&&!q.drift&&Math.abs(q.st)>.28&&q.v>13&&!q.spin){q.drift=Math.sign(q.st);ev("drift",q.id)}if(q.drift&&(!i.d||q.v<9||q.spin))q.drift=0;
      q.fuel=Math.min(1,q.fuel+dt*(q.drift?.36+.16*Math.abs(q.st):.028));
      const was=q.burn;q.burn=S.go&&i.b&&!q.spin&&(q.burn?q.fuel>0:q.fuel>.14)?1:0;if(q.burn){q.fuel=Math.max(0,q.fuel-dt*.42);if(!was)ev("boost",q.id)}
      q.boost=Math.max(0,q.boost-dt);
      const back=clamp((lead.s-q.s)/160,0,1),top=(q.cpu?(S.chill?25.500:28.500)+Math.sin(q.seed*9)*1.1:29)*(1+back*(q.cpu?.05:.1))*(Math.abs(q.d)>T.w?.62:1)*(q.cat>0?.88:1)*(q.end?.72:1);
      const want=!S.go?0:q.warp>0?58:q.spin>0?6:top*(q.boost>0||q.burn?1.38:1)*(1-Math.abs(q.yaw)*.12);q.v+=(want-q.v)*Math.min(1,dt*(want>q.v?(q.warp>0||q.burn||q.boost>0?3.4:1.35):want<q.v-12?2.2:1.1));
      if(q.warp>0){q.d+=(0-q.d)*dt*3;q.yaw+=(0-q.yaw)*dt*8;q.s+=q.v*dt}
      else{
        const turn=q.drift?clamp(q.drift*.55+q.st*.95,-1.55,1.55)*1.55:q.st*1.6,help=S.chill?.72:.42;
        if(S.go)q.yaw+=(turn*clamp(q.v/14,0,1)-k*q.v*(1-help)+(q.wob>0?Math.sin(S.t*17)*2.2:0))*dt;
        if(Math.abs(q.st)<.12&&!q.drift)q.yaw-=q.yaw*Math.min(1,dt*(S.chill?3:1.8));q.yaw=clamp(q.yaw,-.85,.85);
        q.s+=q.v*Math.cos(q.yaw)*dt/clamp(1-k*q.d,.6,1.5);q.d+=q.v*Math.sin(q.yaw)*dt;
        const wall=T.w+2.4;if(Math.abs(q.d)>wall){const g=Math.sign(q.d);q.d=g*wall;if(q.yaw*g>.12){q.v*=.86;ev("wall",q.id)}q.yaw=-g*Math.min(.16,Math.abs(q.yaw)*.4)}
      }
      T.pads.forEach(p=>{if(Math.abs(gap(p[0]*T.L,q.s))<2.6&&Math.abs(p[1]-q.d)<2.6&&q.boost<.7){q.boost=1.1;q.fuel=Math.min(1,q.fuel+.12);ev("pad",q.id)}});
      for(const b of S.boxes)if(!b.off&&Math.abs(gap(b.s,q.s))<1.8&&Math.abs(b.d-q.d)<1.9){b.off=4;q.got++;ev("box",q.id,b.n);if(!q.item&&!q.end)q.item=pick(q)}
      for(const h of S.hazards)if(!(h.by===q.id&&h.t>25)&&Math.abs(gap(h.s,q.s))<1.4&&Math.abs(h.d-q.d)<1.5){h.t=0;hit(q,"grits",h.by)}
      const lap=Math.floor(q.s/T.L);if(lap>q.lap){q.lap=lap;const time=S.t-(q.lapAt||S.go);if(!q.best||time<q.best)q.best=time;q.lapAt=S.t;if(!q.end){if(lap>=S.laps){q.end=S.t-S.go;ev("finish",q.id,q.place);if(!q.cpu&&!S.first)S.first=S.t}else ev("lap",q.id,lap+1)}}
    }
    const A=all();for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const p=A[a],q=A[b],g=gap(p.s,q.s),e=p.d-q.d;if(Math.abs(g)<3&&Math.abs(e)<2.1&&!p.warp&&!q.warp){const m=(2.1-Math.abs(e))/2*Math.sign(e||1)*.5;p.d+=m;q.d-=m;if(Math.abs(p.v-q.v)>5&&S.t-(S.bump||0)>.3){S.bump=S.t;ev("bump",p.id,q.id)}}}
    const men=A.filter(q=>!q.cpu);if(!S.done&&S.go&&(men.every(q=>q.end)||S.first&&S.t-S.first>30)){S.done=true;ev("done")}
  }
  const r2=v=>Math.round(v*100)/100,K=Object.keys(ITEMS);
  /* everything a cockpit needs, small enough for one message */
  S.snap=()=>[r2(S.t),S.go?1:0,all().map(q=>[r2(q.s),r2(q.d),r2(q.yaw),r2(q.v),r2(q.st),q.drift,r2(q.fuel),(q.burn||q.boost>0?1:0)|(q.spin>0?2:0)|(q.shield>0?4:0)|(q.cat>0?8:0)|(q.warp>0?16:0)|(q.wob>0?32:0),q.item?K.indexOf(q.item):-1,q.place,q.end?r2(q.end):0]),S.hazards.map(h=>[r2(h.s),r2(h.d)]),S.boxes.reduce((a,b)=>a+(b.off?"0":"1"),"")];
  S.mirror=m=>{S.t=m[0];S.go=m[1];m[2].forEach((a,i)=>{const q=S.ships[S.order[i]];if(!q)return;q.net=a;if(q.seen==null||Math.abs(a[0]-q.s)>12){q.s=a[0];q.d=a[1];q.yaw=a[2]}q.seen=1;q.v=a[3];q.st=a[4];q.drift=a[5];q.fuel=a[6];const f=a[7];q.boost=f&1;q.burn=0;q.spin=f&2;q.shield=f&4;q.cat=f&8;q.warp=f&16;q.wob=f&32;q.item=a[8]<0?null:K[a[8]];q.place=a[9];q.end=a[10];q.lap=Math.floor(a[0]/T.L)});S.hazards=m[3].map(h=>({s:h[0],d:h[1],t:9}));S.boxes.forEach((b,i)=>{b.off=m[4][i]==="1"?0:1})};
  /* between messages, keep everything rolling and ease onto the last word from the TV */
  S.glide=dt=>{all().forEach(q=>{if(!q.net)return;const a=q.net;a[0]+=q.v*Math.cos(a[2])*dt;q.s+=q.v*Math.cos(q.yaw)*dt+(a[0]-q.s)*Math.min(1,dt*9);q.d+=(a[1]-q.d)*Math.min(1,dt*11);q.yaw+=(a[2]-q.yaw)*Math.min(1,dt*11)})};
  S.input=(id,i)=>{const q=S.ships[id];if(q)q.in=i};S.start=()=>{S.go=S.t||.001};S.rank=rank;S.all=all;S.gap=gap;S.step=step;
  S.keep=()=>({t:S.t,go:S.go,first:S.first,lastLap:S.lastLap||0,ships:S.ships,hazards:S.hazards,off:S.boxes.map(b=>b.off)});
  S.load=o=>{["t","go","first","lastLap","hazards"].forEach(k=>{S[k]=o[k]});all().forEach(q=>Object.assign(q,o.ships[q.id],{in:{x:0,b:0,d:0,i:0},si:0}));S.boxes.forEach((b,i)=>{b.off=o.off[i]})};return S;
}
return {make,track,at,TRACKS,ITEMS,CAP};
})();
