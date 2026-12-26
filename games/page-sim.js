/* Same Page: the rules, with no drawing in here. Two crews are in two different stories, side by side, and neither one can finish alone.
   A chapter is a list of rooms. Both stories have the same rooms at the same distance, so x (left and right), y (up) and s (how far in) mean the same thing on both pages.
   Everything in a room belongs to page 0, page 1 or both (st 2). In most rooms each crew walks its own page. In a "shared" room (ride, seam, boss) the two pages
   lie on top of each other with a line between them, everybody is in one place, and what's solid depends on which side of the line you stand.
   The same chapter always builds the same rooms, so a phone can build them too and only needs snap() from the TV. Fixed 60 steps a second. */
window.GN_PAGE=(function(){
"use strict";
const CAP=8,SP=7,GR=26,JV=10.5,W=4,INK=10,SYNC=1.5,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
/* what Jump does the second time, in the air. Each page of a chapter has its own */
const AIR={
  double:{name:"Second jump",say:"Tap Jump again in the air to go higher."},
  glide:{name:"Glide",say:"Tap Jump again in the air and hold it to float across."},
  dash:{name:"Dash",say:"Tap Jump again in the air to shoot forward."},
  spring:{name:"Bounce",say:"Tap Jump again in the air to slam down and bounce way up."}};
const GAP={double:7.4,glide:8.8,dash:8.2,spring:4};
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};

/* ---------- building the rooms. B has: P a floor, N a switch, H something that hurts, WD lost words. s is counted from the start of the room ---------- */
const ROOM={
  /* room to find your feet */
  open(B){[0,1].forEach(q=>{B.P(q,0,18);B.words(q,0,5,5)});return 18},
  /* every crew on its own, with its own way of getting across */
  hop(B){const E=B.d>2?40:36;
    [0,1].forEach(q=>{const a=B.air[q],g=GAP[a]+Math.min(.5,B.d*.08);B.P(q,0,8);
      if(a==="spring"){B.P(q,10,16,{y:3.2});B.P(q,18.500,25,{y:3.2+(B.d>2?3:1)});B.words(q,0,11,3,4.2)}
      else{const w=B.d>1?6:7,m=B.d>0&&!B.turn?{move:[2.2,3.6]}:null;B.P(q,8+g,8+g+w,Object.assign({x0:-3,x1:3},m));B.words(q,0,8+g+1,3)}
      const e=a==="spring"?27:8+g+(B.d>1?6:7)+g;B.P(q,e,E);if(B.d>2)B.H(q,"arm",{s:35,len:3.6,w:1.5+B.d*.08});B.words(q,B.turn?1.5:-1.5,30,3)});return E},
  /* I make your bridge, then you make mine */
  bridge(B){const a=B.turn,b=1-a,t=B.d>2?8-Math.min(2,B.d*.25):0;
    B.P(a,0,10);B.P(b,0,12);const n1=B.N(b,"tap",6,{t}),n2=B.N(a,"tap",24,{t});
    B.P(a,10,19,{need:n1,x0:-1.8,x1:1.8,span:1});B.P(b,12,21,{need:n2,x0:-1.8,x1:1.8,span:1});B.P(a,19,34);B.P(b,21,34);B.words(a,0,12,3);B.words(b,0,14,3);
    if(B.d>3)B.H(b,"arm",{s:28,len:3.6,w:1.7});return 34},
  /* back and forth: every switch only gets the other crew one bridge further */
  relay(B){const a=B.turn,b=1-a,t=9-Math.min(1.5,B.d*.25);B.P(a,0,10);B.P(b,0,12);const br=(q,x,n)=>B.P(q,x,x+7,{need:n,x0:-1.8,x1:1.8,span:1});
    const n1=B.N(b,"tap",6,{t}),n2=B.N(a,"tap",22,{t}),n3=B.N(b,"tap",24,{t}),n4=B.N(a,"tap",39,{t});br(a,10,n1);B.P(a,17,27);br(b,12,n2);B.P(b,19,29);br(a,27,n3);B.P(a,34,46);br(b,29,n4);B.P(b,36,46);
    B.words(a,0,19,3);B.words(b,0,21,2);B.words(a,-1.5,35,2);B.words(b,0,37,3);return 46},
  /* somebody has to stay put */
  hold(B){const a=B.turn,b=1-a;B.P(a,0,10);B.P(b,0,12);const n1=B.N(b,"plate",6),n2=B.N(a,"plate",25);
    B.P(a,10,19,{need:n1,x0:-1.8,x1:1.8,span:1});B.P(b,12,21,{need:n2,x0:-1.8,x1:1.8,span:1});B.P(a,19,34);B.P(b,21,34);B.words(a,0,12,3);B.words(b,0,14,3);return 34},
  /* the presses only stop when the other crew hits the switch */
  press(B){[0,1].forEach(q=>{B.P(q,0,34);const n=B.N(1-q,"tap",4,{t:7-Math.min(1.4,B.d*.18)});for(let i=0;i<3;i++)B.H(q,"press",{s:11+i*6.500,x0:-W,x1:W,per:1.5,ph:i*.45,need:n});B.words(q,0,13,2);B.words(q,0,19.5,2)});return 34},
  /* one crew has the floor, the other one has the map */
  blind(B){const a=B.turn,b=1-a,rows=5+(B.d>1?1:0)+(B.d>3?1:0),L=3,g=9,e=g+rows*L;
    const side=(q,s0)=>{const lane=[];let l=Math.floor(B.rnd()*3);for(let r=0;r<rows;r++){if(r){const o=[l-1,l,l+1].filter(v=>v>=0&&v<3&&(v!==l||B.rnd()<.35));l=o[Math.floor(B.rnd()*o.length)]}lane.push(l);for(let k=0;k<3;k++)B.P(q,s0+r*L,s0+r*L+L,{x0:-4+k*8/3+.06,x1:-4+(k+1)*8/3-.06,tile:1,fake:k!==l})}B.L.boards.push({st:1-q,s:B.s+s0+5,rows,lane,room:B.i,q,s0:B.s+s0});return lane};
    B.P(a,0,g);side(a,g);const m=e+9;B.P(a,e,m+rows*L+6);B.P(b,0,m);side(b,m);B.P(b,m+rows*L,m+rows*L+6);return m+rows*L+6},
  /* both at once, or it stays shut */
  sync(B){const n=B.d>2?2:1,l=20;for(let i=0;i<n;i++){const o=i*l,id=[0,1].map(q=>B.N(q,"sync",o+16,{x:0,plain:1}));B.L.nodes[id[0]].twin=id[1];B.L.nodes[id[1]].twin=id[0];
      [0,1].forEach(q=>{B.P(q,o,o+l);B.H(q,"bar",{s:o+7,x0:-W,x1:W});B.H(q,"bar",{s:o+11.500,x0:-W,x1:W,slide:B.d>1?1.2:0});B.gate(q,o+l-.6,id[q]);B.words(q,0,o+8,2)})}return n*l},
  /* they lift you, you let the bridge down for them */
  lift(B){const a=B.turn,b=1-a;B.P(a,0,10);B.P(b,0,11);const n1=B.N(a,"plate",6),n2=B.N(b,"tap",20,{y:4.2});B.P(b,11,16,{lift:[n1,4.2],x0:-2.4,x1:2.4});B.P(b,16,24,{y:4.2});B.P(b,24,32);B.words(b,0,17,3,5.2);
    B.P(a,10,20,{need:n2,x0:-1.8,x1:1.8,span:1});B.P(a,20,32);B.words(a,0,12,3);return 32},
  /* arms going round: jump or duck behind them */
  spin(B){[0,1].forEach(q=>{B.P(q,0,30);B.H(q,"arm",{s:8.5,len:3.9,w:1.3+B.d*.1});B.H(q,"arm",{s:16,len:3.9,w:-1.5-B.d*.1});B.H(q,"arm",{s:23.5,len:3.9,w:1.7+B.d*.1});B.words(q,0,11,2);B.words(q,0,19,2)});return 30},
  /* everybody on one ride. One crew steers, the other one jumps and blasts, and halfway they trade */
  ride(B){const len=300+Math.min(4,B.d)*24,o=[],lanes=[-4,0,4];let l=1,last="";B.P(2,0,len+10,{x0:-6.500,x1:6.5,road:1});
    for(let s=42;s<len-24;s+=Math.max(17,22-B.d)){let k=["low","lane","wall","lane","low"][Math.floor(B.rnd()*5)];if(k===last&&k!=="lane")k="lane";last=k;
      if(k==="lane"){const f=[l-1,l+1].filter(v=>v>=0&&v<3);l=f[Math.floor(B.rnd()*f.length)];lanes.forEach((x,i)=>{if(i!==l)o.push({k:"lane",x,w:1.75,s})})}else o.push({k,x:0,w:6.5,s});
      for(let j=0;j<3;j++)B.L.words.push({st:2,x:lanes[l],s:B.s+s+6+j*2.4,y:1,room:B.i})}
    B.room.ob=o.map(q=>Object.assign(q,{s:q.s+B.s}));B.room.len=len;return len},
  /* the line between the two stories swings, and the floor is only there on its own page */
  seam(B){const n=6+Math.min(4,Math.round(B.d)),l=6;B.P(2,0,7,{x0:-6,x1:6});for(let i=0;i<n;i++){B.P(i%2,7+i*l,7+i*l+l,{x0:-6,x1:6});if(i%2===0)B.words(i%2,i%4?3.4:-3.4,7+i*l+1.500,2)}B.P(2,7+n*l,7+n*l+4,{x0:-6,x1:6});return 7+n*l+4},
  /* The Editor */
  boss(B){B.P(2,0,26,{x0:-8,x1:8});return 26}
};
const SHARED={ride:1,seam:1,boss:1},cache={};
function build(ch,d){
  const key=ch.id+"."+d;if(cache[key])return cache[key];
  const L={plats:[],nodes:[],haz:[],gates:[],words:[],boards:[],rooms:[]},rnd=mulberry(ch.seed||[...ch.id].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7));let s=0,flip=0;
  ch.rooms.forEach((r,i)=>{
    const [kind,o={}]=Array.isArray(r)?r:[r],room={i,kind,s0:s,flip,shared:!!SHARED[kind]};L.rooms.push(room);
    const B={L,i,d,rnd,room,s,turn:o.turn||0,air:ch.air,
      P(st,a,b,q){const p=Object.assign({id:L.plats.length,st,x0:-W,x1:W,s0:s+a,s1:s+b,y:0,room:i},q);L.plats.push(p);return p},
      /* a page whose hand can throw has its switches out over the edge, where only a throw reaches */
      N(st,k,at,q){q=q||{};const thr=ch.hand[st].far&&k==="tap",side=(L.nodes.length%2?1:-1),y=q.y||0,n=Object.assign({id:L.nodes.length,st,k,x:k==="plate"?0:side*2,s:s+at,room:i,t:0},q,{y});if(n.plain)n.x=0;n.ax=n.x;n.as=n.s;n.ay=y;if(thr){n.far=1;n.x=side*7;n.s+=5;n.y=y+2.200;n.ax=side*1.500}L.nodes.push(n);return n.id},
      H(st,k,q){L.haz.push(Object.assign({st,k,x:0,ph:L.haz.length*.7,room:i},q,{s:s+q.s}))},
      gate(st,at,need){L.gates.push({st,s:s+at,need,room:i})},
      words(st,x,at,n,y){for(let j=0;j<n;j++)L.words.push({st,x,s:s+at+j*1.8,y:y||1,room:i})}};
    const len=ROOM[kind](B);s+=len;const last=i===ch.rooms.length-1;
    /* the end of a room is on both pages: this is where the crews wait for each other, and where pages can trade places */
    if(!last)L.plats.push({id:L.plats.length,st:2,x0:-W,x1:W,s0:s,s1:s+9,y:0,room:i,rest:1});
    room.e=s;s+=last?0:9;room.s1=s;if(o.flip){room.trade=1;flip^=1}
  });
  L.nodes.forEach(n=>{n.for=L.plats.filter(p=>p.need===n.id||p.lift&&p.lift[0]===n.id)});L.len=s;return cache[key]=L;
}

/* ---------- a run ---------- */
function make(o){
  const ch=o.ch,d=o.d||0,L=build(ch,d),S={ch,d,L,t:0,room:0,order:o.order,players:{},ev:[],lives:o.lives||3,max:o.max||o.lives||3,words:0,over:false,done:false,ride:null,boss:null,open:false,on:{},gotW:{},broke:{},lift:{},chill:!!o.chill};
  S.inkMax=INK+(o.chill?4:0);S.ink=S.inkMax;const R=()=>L.rooms[S.room];S.R=R;
  S.story=c=>c^R().flip;S.crewOf=st=>st^R().flip;
  /* where the line between the pages is: a point and which way it faces. Below zero is page 0 */
  S.line=()=>{const r=R(),t=S.t-(S.rt||0);if(r.kind==="seam")return {x:3*Math.sin(t*(.42+d*.02)),s:r.s0,a:0};if(r.kind==="boss")return {x:0,s:r.s0+13,a:t*(.13+d*.012)};return {x:0,s:0,a:0}};
  S.side=(x,s)=>{const l=S.line();return (x-l.x)*Math.cos(l.a)+(s-l.s)*Math.sin(l.a)<0?0:1};
  S.at=m=>R().shared?S.side(m.x,m.s):S.story(m.crew);
  const byRoom=(list,i)=>list.filter(q=>q.room===i),bags=L.rooms.map((_,i)=>({plats:L.plats.filter(p=>Math.abs(p.room-i)<=1),nodes:byRoom(L.nodes,i),haz:byRoom(L.haz,i),gates:byRoom(L.gates,i),words:byRoom(L.words,i),boards:byRoom(L.boards,i)}));
  const bag=()=>bags[S.room];S.bag=bag;
  S.lit=id=>(S.on[id]||0)>S.t;
  S.solid=p=>!S.broke[p.id]&&(p.need==null||S.lit(p.need));
  S.px=p=>p.move?p.move[0]*Math.sin(S.t*TAU/p.move[1]):0;
  S.py=p=>p.y+(p.lift?(S.lift[p.id]||0)*p.lift[1]:0);
  S.floor=(st,x,s,y)=>{let b=null,by=-1e9;for(const p of bag().plats){if(p.st!==2&&p.st!==st||s<p.s0||s>p.s1||!S.solid(p))continue;const o=S.px(p);if(x<p.x0+o||x>p.x1+o)continue;const h=S.py(p);if(h<=y+.45&&h>by){b=p;by=h}}return b?{p:b,y:by}:null};
  /* 0 up, 1 down */
  S.press=h=>{if(S.lit(h.need))return 0;const k=((S.t+h.ph)%h.per)/h.per;return k<.28?0:k<.36?(k-.28)/.08:k<.82?1:1-(k-.82)/.18};
  S.arm=h=>h.ph+S.t*h.w;S.bar=h=>h.s+(h.slide?Math.sin(S.t*1.6+h.ph)*h.slide:0);
  o.order.forEach((pid,i)=>{const c=o.crew[pid];S.players[pid]={pid,crew:c,x:(i%4<2?-1:1)*1.1,y:0,s:3+(i>>1)*.8,vx:0,vs:0,vy:0,g:null,face:0,air:0,glideT:0,dash:0,dive:0,st:"on",ft:0,inv:0,coy:0,buf:0,run:0,act:0,safe:null,from:null,to:null,helps:0,words:0,oops:0,cpu:!!(o.cpu||{})[pid],in:{x:0,y:0,jh:0,j:0,ph:0,p:0},sj:0,sp:0}});
  /* four from each crew at a time. The rest trade in at every door */
  const crews=[0,1].map(c=>o.order.filter(p=>o.crew[p]===c));S.crews=crews;const team=c=>crews[c].map(p=>S.players[p]).filter(m=>m.st!=="bench");S.team=team;
  function turns(){crews.forEach(l=>{if(l.length<=CAP/2)return;for(let i=0;i<CAP/2;i++)l.push(l.shift());l.forEach((p,i)=>{const m=S.players[p],was=m.st;m.st=i<CAP/2?"on":"bench";if(was==="bench"&&m.st==="on"){place(m,i);S.ev.push(["tag",m.x,m.y,m.s,p])}})})}
  /* where a room starts you. In a room both crews share, each crew keeps to its own side */
  function place(m,i){const r=R();m.x=r.shared?(m.crew?1:-1)*(.9+i*.8):(i%2?1:-1)*(1+(i>>1)*.8);m.y=0;m.s=r.s0+1.2+(r.shared?i%2:i>>1);m.vx=m.vs=m.vy=0;m.g=null;m.dash=m.dive=0;m.safe={x:m.x,y:0,s:m.s};m.inv=1.5;m.blink=0;if(m.st==="fly")m.st="on"}
  crews.forEach(l=>l.forEach((p,i)=>{if(i>=CAP/2)S.players[p].st="bench";place(S.players[p],i%4)}));
  S.input=(pid,i)=>{const m=S.players[pid];if(m)m.in=Object.assign(m.in,i)};
  const ev=(k,m,x)=>S.ev.push([k,m?m.x:0,m?m.y:0,m?m.s:0,m?m.pid:null,x]);

  function spill(n,m){S.ink=Math.max(0,S.ink-n);if(S.ink>0)return;S.lives--;if(S.lives<=0){S.over=true;ev("over",m);return}S.ink=S.inkMax;ev("wipe",m);
    const r=R();if(r.kind==="ride"){S.ride.inv=2.5}else{[0,1].forEach(c=>team(c).forEach((q,i)=>place(q,i)));if(S.boss){S.boss.atk=[];S.boss.t=0;S.boss.mode="attack";S.boss.n=0}}}
  /* fell, or got hit: fold into a paper plane and fly back to the last safe spot. A computer player never costs any ink */
  function oops(m,k){if(m.st!=="on"||m.inv>0&&k!=="fall")return;fly(m,m.safe,1.25);m.oops++;ev("oops",m,k);if(!m.cpu)spill(1,m)}
  function fly(m,to,t){m.st="fly";m.ft=m.fd=t;m.from={x:m.x,y:Math.max(-4,m.y),s:m.s};m.to=Object.assign({},to);m.vx=m.vs=m.vy=0;m.dash=m.dive=0;m.g=null}
  /* a switch somebody still needs comes before one that did its job */
  S.near=(m,far)=>{const st=S.at(m);let b=null,bd=1e9;for(const n of bag().nodes){if(n.k==="plate"||n.st!==st||S.on[n.id]===Infinity)continue;const q=Math.hypot(n.x-m.x,n.s-m.s),w=q+(n.k==="sync"||S.needed(n)?0:20);if(Math.abs(n.y-m.y)<(n.far?5:2.6)&&q<(n.far?13:3)&&w<bd){b=n;bd=w}}return b};
  function light(n,m){
    if(n.k==="sync"){S.hit=S.hit||{};S.hit[n.id]=S.t;S.last=m.pid;const w=S.hit[n.twin];ev("tap",m,n.id);if(w!=null&&S.t-w<SYNC){S.on[n.id]=S.on[n.twin]=Infinity;S.hit={};[0,1].forEach(c=>team(c).forEach(q=>{if(q.pid===m.pid||S.t-(q.tapT||-9)<SYNC)q.helps++}));ev("same",m,n.id)}m.tapT=S.t;return}
    const was=S.lit(n.id);S.on[n.id]=n.t?S.t+n.t:Infinity;if(!was)m.helps++;ev("light",m,n.id)}
  function act(m){m.act=.45;const b=S.boss;
    if(b&&b.mode==="open"){const q=S.story(m.crew),n=S.pads()[q];if(S.at(m)===q&&Math.hypot(n.x-m.x,n.s-m.s)<2.9){b.hit[q]=S.t;ev("tap",m,"b"+q);const w=b.hit[1-q];if(w!=null&&S.t-w<SYNC){b.hp--;b.hit=[null,null];b.mode=b.hp>0?"ow":"down";b.t=0;b.atk=[];team(0).concat(team(1)).forEach(p=>{p.helps++});ev(b.hp>0?"bosshit":"bossdown",m)}return}}
    const n=S.near(m);if(n){m.face=Math.atan2(n.x-m.x,n.s-m.s);light(n,m)}else ev("swing",m)}

  function walk(m,dt){
    const a=m.in,st=S.at(m),B=bag();let len=Math.hypot(a.x,a.y),ax=a.x,ay=a.y;if(len>1){ax/=len;ay/=len;len=1}
    const gliding=m.glide&&a.jh&&m.vy<0&&m.glideT>0&&!m.g,sp=gliding?8.6:SP,k=Math.min(1,dt*(m.g?16:9));
    if(m.dash>0){m.dash-=dt;m.vx=Math.sin(m.face)*18;m.vs=Math.cos(m.face)*18;m.vy=0}else{m.vx+=(ax*sp-m.vx)*k;m.vs+=(ay*sp-m.vs)*k;m.vy-=GR*dt;if(gliding){m.vy=Math.max(m.vy,-2);m.glideT-=dt}if(m.dive)m.vy=-24}
    if(len>.15&&m.dash<=0)m.face=Math.atan2(ax,ay);
    if(a.j!==m.sj){m.sj=a.j;m.buf=.13}else m.buf-=dt;
    m.coy=m.g?.1:m.coy-dt;
    if(m.buf>0){if(m.coy>0){m.vy=JV;m.g=null;m.coy=0;m.buf=0;m.air=0;ev("jump",m)}
      else if(!m.air&&!m.dive){const w=ch.air[st];m.air=1;m.buf=0;if(w==="double"){m.vy=10;ev("double",m)}else if(w==="dash"){m.dash=.29;ev("dash",m)}else if(w==="glide"){m.glide=1;if(m.vy>0)m.vy*=.6;ev("glide",m)}else{m.dive=1;ev("dive",m)}}
      else if(m.glide){m.buf=0}}
    if(!a.jh&&m.vy>5&&!m.air&&!m.up)m.vy=5;
    if(a.p!==m.sp){m.sp=a.p;act(m)}m.act-=dt;m.inv-=dt;
    const ox=m.x,os=m.s,oy=m.y,g0=m.g;m.x+=m.vx*dt;m.s+=m.vs*dt;m.y+=m.vy*dt;if(g0&&g0.move)m.x+=S.px(g0)-(m.gx||0);
    /* walls: the door at the end of the room, shut gates, the start of the room, and the side of anything taller than a step */
    const r=R();if(m.s<r.s0+.4)m.s=r.s0+.4;if(m.s>r.s1-.7&&!S.open)m.s=r.s1-.7;
    for(const q of B.gates)if(q.st===st&&!S.lit(q.need)&&os<=q.s-.3&&m.s>q.s-.45)m.s=q.s-.45;
    for(const p of B.plats){if(p.st!==2&&p.st!==st||!S.solid(p))continue;const h=S.py(p),q=S.px(p);if(m.y<h-.45&&m.y>h-1.9&&(p.y>0||p.lift)&&m.x>p.x0+q&&m.x<p.x1+q&&m.s>p.s0-.25&&m.s<p.s1&&os<=p.s0-.2)m.s=p.s0-.26}
    const f=S.floor(st,m.x,m.s,Math.max(oy,m.y));
    if(f&&m.vy<=0&&m.y<=f.y+(m.g?.35:.02)){
      const hard=!g0;m.y=f.y;m.g=f.p;m.gx=S.px(f.p);
      if(f.p.fake){S.broke[f.p.id]=1;ev("crack",m,f.p.id);m.g=null;m.vy=-3}
      else if(m.dive){m.dive=0;m.vy=16;m.g=null;m.up=1;m.air=1;ev("spring",m)}
      else{m.vy=0;m.air=0;m.glide=0;m.up=0;m.glideT=2.3;if(hard)ev("land",m);const safe=!f.p.move&&!f.p.lift&&f.p.need==null&&!(R().kind==="seam"&&f.p.st!==2)&&!B.haz.some(h=>(h.st===st)&&Math.abs(h.s-m.s)<(h.k==="arm"?h.len+.6:1.9));if(safe&&!(f.p.tile&&0))m.safe={x:clamp(m.x,f.p.x0+.7,f.p.x1-.7),y:f.y,s:clamp(m.s,f.p.s0+.9,f.p.s1-.7)}}
    }else m.g=null;
    if(m.g)m.run+=Math.hypot(m.vx,m.vs)*dt;
    if(m.y<-7)return oops(m,"fall");
    for(const h of B.haz){if(h.st!==st)continue;
      if(h.k==="press"){if(Math.abs(m.s-h.s)<.95&&S.press(h)>.6&&m.y<2)oops(m,"press")}
      else if(h.k==="arm"){const a=S.arm(h),dx=m.x-h.x,ds=m.s-h.s,u=dx*Math.sin(a)+ds*Math.cos(a),v=Math.abs(dx*Math.cos(a)-ds*Math.sin(a));if(Math.abs(u)<h.len&&v<.38&&m.y<.75)oops(m,"arm")}
      else if(Math.abs(m.s-S.bar(h))<.32&&m.y<.7&&m.x>h.x0&&m.x<h.x1)oops(m,"bar")}
  }
  function pick(m){const st=S.at(m);for(const w of bag().words){if(w.st!==2&&w.st!==st)continue;const i=w.i;if(S.gotW[i]||Math.abs(w.s-m.s)>1.2||Math.abs(w.x-m.x)>1.2||Math.abs(w.y-m.y-.8)>1.6)continue;S.gotW[i]=1;S.words++;m.words++;ev("word",m,i);if(S.words%25===0&&S.ink<S.inkMax){S.ink++;ev("ink",m)}}}
  L.words.forEach((w,i)=>{w.i=i});

  /* ---- the ride ---- */
  S.pilot=()=>R().kind==="ride"&&S.ride&&S.ride.half?1:0;
  function rideStep(dt){const r=R(),v=S.ride;if(!v)return;v.inv-=dt;v.cd-=dt;v.go=Math.min(1,v.go+dt*.7);const half=v.s-r.s0>r.len/2;if(half&&!v.half){v.half=1;ev("trade")}
    const pc=v.half?1:0,P=team(pc).filter(m=>Math.abs(m.in.x)>.1||!m.cpu),x=P.length?P.reduce((a,m)=>a+m.in.x,0)/P.length:0;v.vx+=(x*9-v.vx)*Math.min(1,dt*7);v.x=clamp(v.x+v.vx*dt,-5.2,5.2);
    team(0).concat(team(1)).forEach(m=>{const j=m.in.j!==m.sj,p=m.in.p!==m.sp;m.sj=m.in.j;m.sp=m.in.p;if(m.crew===pc)return;if(j&&v.y<=0){v.vy=11;ev("jump",m)}
      if(p&&v.cd<=0){const o=r.ob.find((q,i)=>q.k==="wall"&&!v.gone[i]&&q.s>v.s&&q.s-v.s<26);v.cd=o?.7:1.6;m.act=.4;ev("blast",m,o?o.s:0);if(o){v.gone[r.ob.indexOf(o)]=1;m.helps++}}m.act-=dt});
    v.vy-=GR*dt;v.y=Math.max(0,v.y+v.vy*dt);if(v.y<=0)v.vy=Math.max(0,v.vy);v.s+=(11.5+Math.min(4,d)*.6)*v.go*dt;
    r.ob.forEach((q,i)=>{if(v.gone[i]||Math.abs(q.s-v.s)>1||v.inv>0)return;if(Math.abs(q.x-v.x)<q.w+(q.k==="lane"?.55:0)&&(q.k!=="low"||v.y<.85)){v.gone[i]=1;v.inv=1.4;v.go=.35;S.ev.push(["crash",v.x,v.y,v.s,null,q.k]);spill(1)}});
    const all=team(0).concat(team(1));all.forEach((m,i)=>{m.x=v.x+((i%2)-.5)*1.3;m.s=v.s-(i>>1)*.95+.5;m.y=v.y+1;m.vx=m.vs=0;m.face=0;m.g=r;if(i===0)pick(m)});
    if(v.s>r.s0+r.len){S.ride=null;all.forEach((m,i)=>{m.g=null;m.y=.5;m.s=r.e+1.5+(i>>1);m.x=(i%2?1:-1)*(1+(i>>2));m.safe={x:m.x,y:0,s:m.s};m.act=0});ev("rideout")}}

  /* ---- The Editor: it drops black bars on one page at a time, then has to turn the page itself. That's when both crews hit theirs together ---- */
  S.pads=()=>{const l=S.line(),n=[Math.cos(l.a),Math.sin(l.a)],o=4.6;return [{x:l.x-n[0]*o,s:l.s-n[1]*o},{x:l.x+n[0]*o,s:l.s+n[1]*o}]};
  function bossStep(dt){const r=R(),b=S.boss;b.t+=dt;const all=team(0).concat(team(1)).filter(m=>m.st==="on"),warn=S.chill?1.7:1.45-Math.min(.35,d*.05);
    if(b.mode==="intro"){if(b.t>2.4){b.mode="attack";b.t=0;b.n=0}}
    else if(b.mode==="attack"){
      if(b.t>(b.n?1.55:.4)){b.t=0;if(b.n>=3+Math.min(2,b.max-b.hp)){if(!b.atk.length){b.mode="open";b.hit=[null,null];ev("open")}else b.t=1.2}
        else{b.n++;const k=(b.n+b.hp)%3,m=all[Math.floor(S.rnd()*all.length)]||{x:0,s:r.s0+13};
          if(k===2)b.atk.push({k:"sweep",t:0,w:warn,s:r.s0+25});else{const pg=S.at(m),row=k===0;b.atk.push({k:row?"row":"col",pg,p:row?m.s:m.x,t:0,w:warn});if(b.max-b.hp>0)b.atk.push({k:row?"col":"row",pg:1-pg,p:row?clamp(-m.x,-6,6):clamp(r.s0*2+26-m.s,r.s0+3,r.s0+23),t:-.35,w:warn})}ev("aim")}}
    }else if(b.mode==="open"){if(b.t>11){b.mode="attack";b.t=0;b.n=1;ev("shut")}}
    else if(b.mode==="ow"){if(b.t>1.6){b.mode="attack";b.t=0;b.n=0}}
    else if(b.t>2.8)S.done=true;
    b.atk=b.atk.filter(a=>{const was=a.t;a.t+=dt;if(a.k==="sweep"){if(a.t<a.w)return true;a.s-=9.5*dt;all.forEach(m=>{if(Math.abs(m.s-a.s)<.42&&m.y<.8)oops(m,"bar")});return a.s>r.s0-1}
      if(was<a.w&&a.t>=a.w)S.ev.push(["slam",a.k==="col"?a.p:0,0,a.k==="row"?a.p:r.s0+13,null,a.pg]);if(a.t>=a.w&&a.t<a.w+.22)all.forEach(m=>{if(S.at(m)===a.pg&&Math.abs((a.k==="row"?m.s:m.x)-a.p)<1.55&&m.y<2.5)oops(m,"slam")});return a.t<a.w+.8});
  }
  S.rnd=mulberry((o.seed||1)*7919);
  function enter(i){S.room=i;S.open=false;S.rt=S.t;S.on=Object.fromEntries(Object.entries(S.on).filter(([k,v])=>v===Infinity));S.hit={};const r=R();[0,1].forEach(c=>team(c).forEach((m,j)=>{if(m.st==="fly")m.st="on";place(m,j)}));turns();
    S.ride=r.kind==="ride"?{x:0,y:0,vx:0,vy:0,s:r.s0+3,inv:2,cd:0,go:0,half:0,gone:{}}:null;const hp=3+(d>3?1:0);S.boss=r.kind==="boss"?{hp,max:hp,mode:"intro",t:0,n:0,atk:[],hit:[null,null]}:null;S.ev.push(["room",0,0,r.s0,null,i])}
  S.enter=enter;
  S.zone=m=>m.st==="on"&&m.g&&m.s>R().e+.6;
  S.step=dt=>{
    if(S.over||S.done)return;S.t+=dt;const r=R();
    for(const n of bag().nodes)if(n.k==="plate"){let who=null;for(const p of o.order){const m=S.players[p];if(m.st==="on"&&m.g&&S.at(m)===n.st&&Math.hypot(m.x-n.x,m.s-n.s)<1.25)who=m}const was=S.lit(n.id);S.on[n.id]=who?Infinity:Math.min(S.on[n.id]||0,S.t+.35);if(who&&!was){if(!n.once||S.t-n.once>6){who.helps++}n.once=S.t;ev("light",who,n.id)}if(who)who.hold=S.t}
    for(const p of bag().plats)if(p.lift){const k=S.lift[p.id]||0;S.lift[p.id]=clamp(k+(S.lit(p.lift[0])&&(k>.98||o.order.some(q=>S.players[q].st==="on"&&S.players[q].g===p))?1:-1)*dt*.55,0,1)}
    if(S.ride)rideStep(dt);else{
      for(const p of o.order){const m=S.players[p];if(m.st==="bench"){m.sj=m.in.j;m.sp=m.in.p;continue}
        if(m.st==="fly"){m.ft-=dt;m.sj=m.in.j;m.sp=m.in.p;const k=1-Math.max(0,m.ft)/m.fd,e=k*k*(3-2*k);m.x=m.from.x+(m.to.x-m.from.x)*e;m.s=m.from.s+(m.to.s-m.from.s)*e;m.y=m.from.y+(m.to.y-m.from.y)*e+Math.sin(k*Math.PI)*3;if(m.ft<=0){m.st="on";Object.assign(m,m.to);m.inv=1.3;m.blink=1;m.g=null;m.vy=0;ev("back",m)}continue}
        walk(m,dt);if(m.st==="on")pick(m);if(S.over)return}
      if(S.boss)bossStep(dt);
      /* nobody gets left behind: whoever is far back rides a paper plane to the front, unless they're holding something down */
      if(!r.shared)[0,1].forEach(c=>{const l=team(c);if(l.length<2)return;const f=l.reduce((a,b)=>b.st==="on"&&b.safe.s>a.safe.s?b:a);l.forEach(m=>{if(m!==f&&m.st==="on"&&m.s<f.safe.s-17&&S.t-(m.hold||-9)>3&&!S.busy(m))fly(m,f.safe,1)})});
      /* the door */
      if(!S.boss&&!S.open&&[0,1].every(c=>team(c).some(S.zone))){S.open=true;S.openAt=S.t;[0,1].forEach(c=>{const l=team(c),z=l.find(S.zone);l.forEach(m=>{if(m!==z&&m.st==="on"&&!S.zone(m))fly(m,{x:z.x,y:0,s:z.s},.8)})});S.ev.push(["door",0,0,r.s1,null,!!r.trade])}
      if(S.open&&S.t-S.openAt>(r.trade?1.5:1.05))enter(S.room+1);
    }
  };
  /* is this one doing something the other crew still needs? */
  S.wanted=st=>bag().nodes.filter(n=>n.st===st&&n.k!=="sync"&&S.needed(n));
  S.needed=n=>{const l=team(S.crewOf(1-n.st));if(n.for.length)return n.for.some(p=>p.lift?!l.some(m=>m.s>p.s1&&m.st!=="bench"):!l.every(m=>m.safe.s>p.s1)&&!l.some(S.zone));return bag().haz.some(h=>h.need===n.id&&!l.every(m=>m.s>h.s+1)&&!l.some(S.zone))};
  S.busy=m=>S.wanted(S.at(m)).some(n=>Math.hypot(n.ax-m.x,n.as-m.s)<2);
  /* one short line for each crew: what to do right now */
  S.hint=c=>{const r=R(),st=S.story(c),l=team(c),o=team(1-c);if(!l.length)return "";
    if(S.open)return r.trade?"Hold on. The pages are trading places!":"";
    if(r.kind==="ride")return S.pilot()===c?"You steer!":"You jump and blast!";
    if(r.kind==="boss"){const b=S.boss;return !b?"":b.mode==="open"?b.hit[1-c^r.flip]!=null?"":"Find your mark and hit it together. Say it out loud!":b.mode==="attack"?"Black bars only cover one page. Step over the line!":""}
    if(r.kind==="seam")return "The floor's only there on its own page. Follow the line.";
    if(l.some(S.zone))return o.some(S.zone)?"":"Wait here for the others.";
    /* a switch on the far side of a bridge that isn't up is not the next thing to do */
    const far=l.reduce((x,q)=>q.s>x.s?q:x).s,gap=bag().plats.find(p=>p.st===st&&p.need!=null&&p.s0<r.e&&!S.solid(p)&&far<p.s0+1),w=S.wanted(st).find(n=>!gap||n.as<gap.s0);
    if(w)return w.k==="plate"?w.for.some(p=>p.lift)?"Stand on the plate. It lifts them up.":"Stand on the plate so they can cross.":w.for.length?"Hit the switch. It makes their bridge.":S.lit(w.id)?"Go, go, go!":"Hit the switch. It stops their presses.";
    const f=l.reduce((a,b)=>b.s>a.s?b:a);
    for(const b of bag().boards)if(b.s0<r.e&&b.st===st&&o.some(m=>m.s<b.s0+b.rows*3))return "You've got the map. Tell them which way!";else if(b.s0<r.e&&b.q===st&&f.s<b.s0+b.rows*3)return "They can see the safe way. Ask them!";
    for(const n of bag().nodes)if(n.s<r.e&&n.k==="sync"&&n.st===st&&!S.lit(n.id))return "Both of you hit it at the same time. Count it down!";
    for(const p of bag().plats)if(p.s0<r.e&&p.st===st&&p.need!=null&&!S.solid(p)&&f.s<p.s1)return "They have to make your bridge.";
    for(const p of bag().plats)if(p.s0<r.e&&p.st===st&&p.lift&&f.s<p.s1)return "Get on. They'll lift you.";
    if(r.kind==="press")return "They can stop these for you.";
    if(r.kind==="hop")return AIR[ch.air[st]].say;if(r.kind==="spin")return "Jump the arms.";return ""};
  /* saving and coming back: always at the start of the room */
  S.keep=()=>({room:S.room,lives:S.lives,ink:S.ink,words:S.words,t:Math.round(S.t),p:o.order.map(p=>{const m=S.players[p];return [p,m.helps,m.words,m.oops]})});
  S.load=k=>{if(!k)return;S.lives=k.lives;S.ink=k.ink||S.inkMax;S.words=k.words||0;S.t=k.t||0;(k.p||[]).forEach(([p,h,w,q])=>{const m=S.players[p];if(m){m.helps=h;m.words=w;m.oops=q}});if(k.room>0&&k.room<L.rooms.length)enter(k.room);S.ev.length=0};
  /* what a phone needs to draw the same moment: small numbers, sent many times a second */
  const r2=v=>Math.round(v*100)/100;
  S.snap=()=>{const b=S.boss,v=S.ride,on={};for(const n of bag().nodes){if(S.on[n.id]===Infinity)on[n.id]=-1;else if(S.lit(n.id))on[n.id]=r2(S.on[n.id])}
    const lf={};for(const p of bag().plats)if(p.lift)lf[p.id]=r2(S.lift[p.id]||0);
    return [r2(S.t),S.room,S.open?1:0,r2(S.rt||0),on,lf,Object.keys(S.broke).map(Number),o.order.map(p=>{const m=S.players[p];return [r2(m.x),r2(m.y),r2(m.s),r2(m.face),m.st==="on"?1:m.st==="fly"?2:0,m.g?1:0,r2(m.vy),r2(m.run),r2(Math.max(0,m.act)),m.glide&&m.in.jh?1:0,m.inv>0&&m.blink?1:0]}),
      v?[r2(v.x),r2(v.y),r2(v.s),v.half,Object.keys(v.gone).map(Number),v.inv>0?1:0]:0,b?[b.hp,b.max,b.mode,r2(b.t),b.atk.map(a=>[a.k,a.pg==null?-1:a.pg,r2(a.p||0),r2(a.t),r2(a.w),r2(a.s||0)]),b.hit.map(h=>h==null?0:1)]:0,Object.keys(S.gotW).map(Number).filter(i=>L.words[i].room>=S.room-1)]};
  S.apply=a=>{S.t=a[0];S.room=a[1];S.open=!!a[2];S.rt=a[3];S.on={};for(const k in a[4])S.on[k]=a[4][k]<0?Infinity:a[4][k];S.lift=a[5];S.broke={};a[6].forEach(i=>{S.broke[i]=1});
    o.order.forEach((p,i)=>{const m=S.players[p],q=a[7][i];if(!q)return;[m.x,m.y,m.s,m.face]=q;m.st=["bench","on","fly"][q[4]];m.g=q[5]?{}:null;m.vy=q[6];m.run=q[7];m.act=q[8];m.glide=q[9];m.in.jh=q[9];m.inv=m.blink=q[10]});
    const v=a[8],b=a[9];S.ride=v?{x:v[0],y:v[1],s:v[2],half:v[3],gone:Object.fromEntries(v[4].map(i=>[i,1])),inv:v[5]}:null;S.boss=b?{hp:b[0],max:b[1],mode:b[2],t:b[3],atk:b[4].map(q=>({k:q[0],pg:q[1],p:q[2],t:q[3],w:q[4],s:q[5]})),hit:b[5].map(h=>h?1:null)}:null;a[10].forEach(i=>{S.gotW[i]=1})};
  enter(0);S.ev.length=0;return S;
}
return {make,build,AIR,CAP,SYNC,W,SP};
})();
