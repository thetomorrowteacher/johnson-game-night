/* Front Seat: the rides of Banneker Park, their tracks and the rules. No drawing in here, so a computer can ride by itself (tools/park-check.js).
   GN_PARK.make({ride,dark,gentle,seed,n}) builds one ride. The same numbers build the same ride anywhere.
   GN_PARK.game(ride,pids) keeps the score. The TV runs it; phones only say what their person is doing.
   Every ride asks for one thing: hands (hold or let go), fly (steer together), paddle (left or right), quiz (look, then answer), aim (point and zap) or calls (hit the right switch).
   Every ride also has a big drop with HANDS UP, and that is when the ride photo is taken.
   Distances are meters. x is right, y is up, and a ride starts out toward -z. */
window.GN_PARK=(function(){
"use strict";
const TAU=Math.PI*2,RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
function rng(seed){let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}

/* A track is a list of pieces: [meters, slope it ends on, turn in degrees (left is +), lean in degrees, more].
   more: v the speed it is held to (without it, gravity decides), c "up" or "down" for hands, k what kind of place it is, set which scenery it belongs to,
   loop or roll for the pieces that go all the way around, side meters it slides over while it does, photo when the camera flashes. */
const TRACK={
  comet:[[26,0,0,0,{v:7,k:"station"}],[24,30,0,0,{v:10,k:"lift"}],[92,30,0,0,{v:10,k:"lift"}],[20,0,0,0,{v:8,k:"top"}],[24,-56,0,0,{c:"up"}],[34,-56,0,0,{c:"up",photo:1}],[34,0,0,0],
    [96,10,110,58],[44,24,0,0],[34,-28,0,0,{c:"up"}],[30,0,0,0],[104,0,0,0,{loop:1,side:9,c:"down",k:"loop"}],[40,6,-50,-40],[90,-3,-130,-60],[30,16,0,0],[26,-20,0,0,{c:"up"}],[16,0,0,0],
    [80,0,0,0,{roll:1,c:"down",k:"cork"}],[70,-2,75,46],[90,0,50,28,{k:"tunnel",c:"down"}],[30,14,0,0],[28,-16,0,0,{c:"up"}],[28,14,0,0,{c:"up"}],[28,-16,0,0,{c:"up"}],[34,0,40,24],[60,0,0,0,{v:6,k:"end"}]],
  glide:[[60,6,0,0,{v:20,set:0}],[110,3,30,16,{v:26,set:0}],[140,-7,-45,-20,{v:29,set:0}],[90,8,20,10,{v:27,set:0}],
    [110,-9,20,12,{v:28,set:1}],[150,-2,-60,-24,{v:27,set:1}],[120,7,45,18,{v:26,set:1}],[70,9,0,0,{v:26,set:1}],
    [100,-8,-20,-10,{v:28,set:2}],[160,-1,65,24,{v:27,set:2}],[130,2,-50,-20,{v:27,set:2}],[70,10,0,0,{v:26,set:2}],
    [90,4,20,10,{v:25,set:3}],[90,0,-40,-18,{v:25,set:3}],[70,12,0,0,{v:22,set:3}],[30,-32,0,0,{v:30,set:3,c:"up"}],[80,-32,0,0,{v:38,set:3,c:"up",photo:1}],[60,0,30,14,{v:26,set:3}],[80,0,0,0,{v:12,set:3,k:"end"}]],
  flume:[[24,0,0,0,{v:5,k:"station"}],[60,0,45,3,{v:8.5}],[70,0,-80,-4,{v:9}],[50,0,35,3,{v:9.5}],[70,0,70,4,{v:9.5,k:"cave"}],[50,0,-40,-3,{v:9.5,k:"cave"}],[14,-24,0,0,{v:13}],[16,0,0,0,{v:12,k:"splash"}],
    [70,0,-75,-4,{v:10}],[60,0,60,4,{v:10}],[50,0,-20,-2,{v:9.5}],[14,26,0,0,{v:6.5,k:"lift"}],[54,26,0,0,{v:7,k:"lift"}],[14,0,0,0,{v:4,k:"top"}],[14,-46,0,0,{v:12,c:"up"}],[26,-46,0,0,{v:23,c:"up",photo:1}],[16,0,0,0,{v:22,c:"up"}],[36,0,0,0,{v:12,k:"splash"}],[50,0,40,3,{v:6,k:"end"}]],
  blast:[[14,0,0,0,{v:4,k:"station"}],[40,0,70,0,{v:5.6,set:0}],[44,0,-90,0,{v:5.6,set:0}],[46,0,60,0,{v:5.8,set:1}],[40,3,-80,0,{v:5.8,set:1}],[46,-3,-60,0,{v:6,set:2}],[46,0,90,0,{v:6,set:2}],[50,0,0,0,{v:3.6,set:3,k:"boss"}],[8,-20,0,0,{v:8,c:"up"}],[16,-20,0,0,{v:12,c:"up",photo:1}],[14,0,0,0,{v:10}],[20,0,0,0,{v:4,k:"end"}]],
  shuttle:[[60,0,0,0,{v:16,k:"station"}],[60,12,0,0,{v:40}],
    [180,-8,50,34,{v:32,set:0}],[170,6,-70,-42,{v:34,set:0}],[160,2,40,24,{v:32,set:0}],[120,0,0,0,{v:70,k:"jump"}],
    [180,8,-50,-34,{v:32,set:1}],[170,-10,60,40,{v:34,set:1}],[160,4,-30,-20,{v:32,set:1}],[120,0,0,0,{v:70,k:"jump"}],
    [180,-6,-60,-38,{v:34,set:2}],[170,10,70,42,{v:36,set:2}],[150,0,-30,-20,{v:34,set:2}],[80,0,0,0,{v:70,k:"jump"}],
    [40,-34,0,0,{v:34,c:"up",set:3}],[110,-34,0,0,{v:56,c:"up",photo:1,set:3}],[70,0,0,0,{v:40,set:3}],[90,0,0,0,{v:12,k:"end",set:3}]]
};

/* job: what the phone does. say: the ride in one line. how: what the TV tells people before it starts. lines: [when 0 to 1, what the park's voice says] */
const RIDES=[
  {id:"comet",name:"The Big Dipper",where:"Banneker Park, over the midway",kind:"Roller coaster",job:"hands",say:"Two hundred feet of up. You know what comes next.",how:["Gold sign: hold HANDS UP on your phone.","Red sign: hands down. Let go."],
    lines:[[.03,"Hands, feet and snacks inside the ride."],[.13,"That's your house down there. Wave."],[.56,"Whoever's screaming, you're flat."],[.93,"That's the ride. Your stomach will be along shortly."]]},
  {id:"glide",name:"Over Yonder",where:"Memphis, the Blue Hole, Kilimanjaro and home",kind:"Flying ride",job:"fly",say:"No floor, no walls. Just your feet and the whole world.",how:["Slide your thumb to steer.","The glider goes where most of you point. Fly through the gold rings."],
    lines:[[.02,"Shoes tight? They're about to be over the river."],[.27,"That dark circle is the Blue Hole. Six hundred feet, straight down."],[.52,"That's Kilimanjaro. She makes her own clouds."],[.77,"And that's us. All lit up."]]},
  {id:"flume",name:"Muddy Drop",where:"A bayou that wasn't there yesterday",kind:"Log flume",job:"paddle",say:"You will get wet. We asked the log.",how:["Tap LEFT or RIGHT to paddle that way.","Grab the lanterns. Miss the rocks and the gators."],
    lines:[[.03,"The gators are real. Their manners are not."],[.3,"It's dark in here. Something's humming."],[.72,"Oh, that's a long way up for a log."],[.96,"There's towels. They're also wet."]]},
  {id:"tower",name:"The Thirteenth Floor",where:"The Hotel Banneker, closed since 1926",kind:"Haunted elevator",job:"quiz",say:"The guests never checked out. Neither did the elevator.",how:["The doors open. Look at everything.","The doors close. Answer on your phone. Get it wrong and we drop a floor."],
    lines:[[.02,"Going up. Probably."]]},
  {id:"blast",name:"Blip Blasters",where:"Inside a toy box the size of a church",kind:"Blaster ride",job:"aim",say:"The Static's bugs got into the toys. Zap them.",how:["Your phone's pad is the TV. Put your thumb where you want to aim.","It zaps by itself while your thumb is down."],
    lines:[[.02,"Everybody gets a color. Find yours."],[.28,"Mind the blocks. They were stacked by a toddler."],[.53,"It's candy. Do not eat the ride."],[.74,"There's the big one. Hit the lights!"]]},
  {id:"shuttle",name:"Shuttle 13",where:"Three places, and never the same three",kind:"Space simulator",job:"calls",say:"The pilot is new. It's the pilot's first day.",how:["The TV shouts a switch: SHIELD, BOOST or DUCK.","Hit that one on your phone, fast. Half the crew has to get it."],
    lines:[[.02,"Hi! I'm Blip! I've read about flying!"],[.31,"I pushed the big one. Was that the big one?"],[.6,"That's not on the map. I like it."],[.96,"We landed! I think I'm supposed to say that calmly."]]}
];
const byId={};RIDES.forEach(r=>byId[r.id]=r);
/* the shuttle goes to three of these, in any order */
const STOPS=["rocks","ice","city","whales","rings"];

/* ---------- a track, one spot for every meter ---------- */
function track(id,o){
  const list=TRACK[id],P=[],A=[],V=[],M=[],segs=[];let x=0,y=0,z=0,yaw=0,p0=0,pb=0,rb=0,v=list[0][4].v||6,t=0,s=0;const quick=o.dark?1.1:1;
  list.forEach(([len,slope,turn,lean,m],i)=>{
    m=Object.assign({},m);if(o.gentle&&(m.loop||m.roll)){m.loop=m.roll=0;m.k="";slope=0;m.c=m.loop?"down":m.c}
    const g=Object.assign({i,s0:s,t0:t,len},m),soft=o.gentle?.6:1,from=p0,yaw0=yaw;let done=0;
    for(let q=0;q<len;q++){
      const u=(q+.5)/len,e=ease(u);let p=from+(slope-from)*e,r=lean*soft*Math.sin(Math.PI*clamp(u,0,1))**.7;const dy=turn*(ease((q+1)/len)-ease(q/len));done+=dy;yaw=yaw0+done;
      if(m.loop)p+=360*e;if(m.roll)r+=360*e;
      const P1=(p+pb)*RAD,Y1=yaw*RAD;P.push(x,y,z);A.push(P1,Y1,(r+rb)*RAD);V.push(v);M.push(t);
      let nx=-Math.sin(Y1)*Math.cos(P1),ny=Math.sin(P1),nz=-Math.cos(Y1)*Math.cos(P1);x+=nx;y+=ny;z+=nz;if(m.side){const k=m.side*(ease((q+1)/len)-ease(q/len));x-=Math.cos(Y1)*k;z+=Math.sin(Y1)*k}
      if(m.v){v+=(m.v*quick-v)*Math.min(1,1/(v*.7))}else v=Math.max(9,Math.sqrt(Math.max(1,v*v-2*9.2*ny*quick-.0042*v*v)));
      t+=1/v;s++;
    }
    p0=slope;if(m.loop)pb+=360;if(m.roll)rb+=360;g.s1=s;g.t1=t;segs.push(g);
  });
  const n=M.length;let low=1e9;for(let i=0;i<n;i++)low=Math.min(low,P[i*3+1]);for(let i=0;i<n;i++)P[i*3+1]+=34-low;low=34;
  return {n,P:Float32Array.from(P),A:Float32Array.from(A),V:Float32Array.from(V),M:Float32Array.from(M),T:t,low,segs};
}
/* where along the track a moment is */
function at(K,t){if(t<=0)return 0;if(t>=K.M[K.n-1])return K.n-1.001;let a=0,b=K.n-1;while(b-a>1){const m=a+b>>1;if(K.M[m]<=t)a=m;else b=m}return a+(t-K.M[a])/Math.max(1e-6,K.M[b]-K.M[a])}
/* [x,y,z, slope, turn, lean, speed] at meter s */
function pose(K,s){s=clamp(s,0,K.n-1.001);const i=Math.floor(s),k=s-i,o=[];for(let c=0;c<3;c++){o[c]=mix(K.P[i*3+c],K.P[i*3+3+c],k);o[3+c]=mix(K.A[i*3+c],K.A[i*3+3+c],k)}o[6]=mix(K.V[i],K.V[i+1],k);return o}

/* ---------- what happens on the way ---------- */
const HUES=["red","blue","gold","green","purple"],pickOf=(r,l)=>l[Math.floor(r()*l.length)];
/* three answers, one right, in any order */
function three(r,right,all){const o=[right];while(o.length<3){const q=pickOf(r,all);if(!o.includes(q))o.push(q)}for(let i=2;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return {o:o.map(String),a:o.indexOf(right)}}
/* The hotel. Each room is dressed by these numbers, and every question is about something you could see. n: how many ghosts, hue: the big thing's color, item: what is on the table */
const ROOMS=[
  {id:"ball",name:"The ballroom",say:"They've been dancing since 1926.",item:["a cake","a trumpet","a fishbowl"],q:[["n","How many were dancing?"],["hue","What color was the rug?"],["item","What was on the table?"]]},
  {id:"kitchen",name:"The kitchen",say:"The cook is dead. The greens are not.",item:["a cake","a pot","a fish"],q:[["n","How many cooks were in there?"],["item","What was on the table?"],["hue","What color was the rug?"]]},
  {id:"bath",name:"The big bath",say:"Occupied.",item:["a boat","a cake","a lamp"],q:[["duck","How many rubber ducks?"],["hue","What color was the rug?"],["n","How many ghosts were in there?"]]},
  {id:"library",name:"The library",say:"Shh. They're reading.",item:["a lamp","a skull","a fishbowl"],q:[["item","What was on the table?"],["n","How many ghosts were reading?"],["hue","What color was the rug?"]]},
  {id:"party",name:"Room 1313",say:"Somebody's birthday. Every night.",item:["a cake","a trumpet","a lamp"],q:[["balloon","How many balloons?"],["n","How many ghosts came?"],["hue","What color was the rug?"]]}
];
function hotel(o,r){
  const list=ROOMS.slice(),out=[];for(let i=list.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  const look=o.dark?3.8:5,think=o.dark?7:9;let t=6;list.slice(0,4).forEach((R,i)=>{const d={n:2+Math.floor(r()*4),hue:pickOf(r,HUES),item:pickOf(r,R.item),duck:2+Math.floor(r()*4),balloon:2+Math.floor(r()*5)},[k,text]=R.q[o.dark?Math.floor(r()*R.q.length):Math.floor(r()*2)],num=typeof d[k]==="number";
    out.push(Object.assign({i,id:R.id,name:R.name,say:R.say,d,t0:t,t1:t+look+1.6,q0:t+look+1.9,q1:t+look+1.9+think,q:text},three(r,d[k],num?[d[k]-2,d[k]-1,d[k]+1,d[k]+2].filter(v=>v>0):k==="hue"?HUES:R.item)));t+=look+1.9+think+4});
  return {rooms:out,end:t};
}
function make(o){
  o=Object.assign({ride:"comet",seed:1,n:1},o);const L=byId[o.ride]||RIDES[0],r=rng(o.seed*7919+RIDES.indexOf(L)*104729),R={L,id:L.id,dark:!!o.dark,gentle:!!o.gentle,seed:o.seed,n:Math.max(1,o.n||1),cues:[],rings:[],things:[],foes:[],calls:[],rooms:[],sets:[]};
  if(L.id==="tower"){
    const h=hotel(o,r);R.rooms=h.rooms;const e=h.end;R.K=null;
    /* the last ride down: three drops, the biggest one with the camera */
    R.drops=o.gentle?[[e+4,30]]:[[e+3.5,26],[e+9.5,18],[e+15.5,64]];R.end=e;R.T=R.drops[R.drops.length-1][0]+7;R.cues=R.drops.map(([t],i)=>({i,up:1,t0:t-.3,t1:t+(i===R.drops.length-1?3.6:2.1)}));R.photo=R.cues[R.cues.length-1].t0+1.5;
  }else{
    const K=R.K=track(L.id,o);R.T=K.T;K.segs.forEach(g=>{if(g.photo)R.photo=mix(g.t0,g.t1,.45);if(!g.c)return;const l=R.cues[R.cues.length-1],up=g.c==="up"?1:0;if(l&&l.up===up&&g.t0-l.t1<.25)l.t1=g.t1;else R.cues.push({i:R.cues.length,up,t0:g.t0,t1:g.t1})});
  }
  const K=R.K,seg=k=>K.segs.filter(g=>g.k===k),drop=R.cues.length?R.cues[R.cues.length-1].t0:R.T;
  if(L.job==="fly"){let s=95,px=0,py=0;const gap=o.dark?64:78;while(K.M[Math.floor(s)]<drop-4){const g=K.segs.find(q=>s<q.s1);if(s-g.s0>8){const x=clamp(px+(r()-.5)*13,-7,7),y=clamp(py+(r()-.5)*8,-3.4,3.8);R.rings.push({i:R.rings.length,s,t:K.M[Math.floor(s)],x,y,r:o.dark?2.9:3.5});px=x;py=y}s+=gap*(.85+r()*.4)}}
  if(L.job==="paddle"){let s=48,c=0,lane=0;while(s<K.n-20){const g=K.segs.find(q=>s<q.s1);if(!g.k||g.k==="cave"){if(!g.c){lane=clamp(lane+(r()<.5?-1:1)*(1+Math.floor(r()*2)),-1,1);const x=lane*2.5;if(c%(o.dark?2:3)===1){const bx=lane===0?(r()<.5?-1:1)*0:lane;R.things.push({i:R.things.length,k:r()<.45?"gator":"rock",s,x:bx*2.5});lane=bx===0?(r()<.5?-1:1):-bx;R.things.push({i:R.things.length,k:"lamp",s:s+1,x:lane*2.5})}else for(let j=0;j<3;j++)R.things.push({i:R.things.length,k:"lamp",s:s+j*4,x});c++}}s+=o.dark?22:27}R.things.forEach(q=>q.t=K.M[Math.min(K.n-1,Math.floor(q.s))])}
  if(L.job==="aim"){
    const boss=seg("boss")[0],every=clamp(2.3-R.n*.2,.6,2)*(o.dark?.85:1);let t=5;const add=(k,t0,len,m)=>R.foes.push(Object.assign({i:R.foes.length,k,t0,t1:t0+len,x:(r()-.5)*1.5,y:(r()-.35)*1.05,w:r()*TAU,sp:.6+r()*.8,d:7+r()*7,hp:1,r:.13},m));
    while(t<boss.t0-3){const k=r();add(k<.16?"gold":k<.45?"fast":"bug",t,k<.16?3.2:k<.45?4.2:6,k<.16?{r:.09,pts:3}:k<.45?{sp:1.8,r:.12,pts:2}:{pts:1});t+=every*(.7+r()*.6)}
    /* the big one: its lights come on one or two at a time */
    const N=o.dark?8:7,step=(boss.t1-boss.t0-2.5)/N;for(let j=0;j<N;j++)add("eye",boss.t0+1.6+j*step,step*1.5,{x:Math.cos(j*2.4)*.42,y:.12+Math.sin(j*2.4)*.34,r:.13,d:22,hp:2+Math.ceil(R.n*1.1),pts:2,sp:0});R.boss=[boss.t0,boss.t1];
  }
  if(L.job==="calls"){
    const l=STOPS.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}R.sets=l.slice(0,3);
    const win=o.dark?2.5:3.4;[0,1,2].forEach(q=>{const g=K.segs.filter(z=>z.set===q),a=g[0].t0+1.2,b=g[g.length-1].t1,m=o.dark?4:3,gap=(b-a)/m;let last=-1;for(let j=0;j<m;j++){let k;do k=Math.floor(r()*3);while(k===last&&r()<.7);last=k;R.calls.push({i:R.calls.length,b:k,t0:a+j*gap,t1:a+j*gap+Math.min(win,gap-.5)})}});
  }
  return R;
}

/* ---------- the rules ---------- */
const JOBS={shield:0,boost:1,duck:2},SWITCH=["SHIELD","BOOST","DUCK"];
/* how many lights the crew keeps on: under 40 out of 100 the ride has to be run again */
const PASS=40,stars=v=>v>=75?3:v>=55?2:v>=PASS?1:0;
function game(R,pids){
  const L=R.L,K=R.K,S={t:0,wait:0,done:0,ev:[],away:{},in:{},n:{},crewN:0,crewD:0,x:0,y:0,vx:0,vy:0,hit:{},hp:{},fired:{},ans:{},calls:{},res:{},lift:{y:0,v:0,floor:1},flash:0,sway:0,helmet:0};let nr=0,nt=0,cueSaid=-1,callAt=0,readyC=-1,foeN=0;const live={};
  const fresh=()=>({n:0,d:0,h:0,hd:0});pids.forEach(p=>{S.n[p]=fresh();S.in[p]={h:0,x:0,y:0,f:0,l:0,r:0}});
  const act=()=>pids.filter(p=>!S.away[p]),share=()=>Math.max(1,act().length);
  /* one rider's mark, 0 to 100. The big drop counts for a fifth on every ride but the coaster */
  S.mark=p=>{const q=S.n[p];if(!q||!q.d&&!q.hd)return 0;const h=q.hd?q.h/q.hd:0,a=q.d?q.n/q.d:0,v=100*(L.job==="hands"?h:q.hd?a*.8+h*.2:a);return Math.min(100,Math.round(v)+(v>9&&S.plus&&S.plus[p]||0))};
  S.crew=()=>{const l=act(),avg=l.length?l.reduce((a,p)=>a+S.mark(p),0)/l.length:0,c=S.crewD?S.crewN/S.crewD*100:null;return Math.round(c==null?avg:L.job==="hands"?avg:c*.6+avg*.4)};
  S.fresh=()=>!S.crewD&&!pids.some(p=>S.n[p].d||S.n[p].hd);
  /* what phones should be showing: [job, more] */
  S.cue=()=>R.cues.find(c=>S.t>=c.t0-1.4&&S.t<c.t1)||null;
  S.room=()=>R.rooms.find(q=>S.t>=q.t0-2&&S.t<q.q1+2)||null;
  S.call=()=>R.calls.find(c=>S.t>=c.t0&&S.t<c.t1)||null;
  S.next=()=>R.things.find(q=>q.t>S.t+.15&&q.k==="lamp"&&S.hit[q.i]==null&&q.t<S.t+4)||null;
  S.need=()=>{const q=S.next();if(!q)return 0;const d=q.x-S.x;return Math.abs(d)<.9?0:Math.sign(d)};
  S.input=(p,m)=>{const q=S.in[p];if(!q||S.done||!m||typeof m!=="object")return;const num=(v,a,b)=>clamp(+v||0,a,b);
    q.h=m.h?1:0;q.f=m.f?1:0;if(m.x!=null)q.x=num(m.x,-1,1);if(m.y!=null)q.y=num(m.y,-1,1);
    /* paddle strokes are totals, so a lost message does no harm */
    if(m.l!=null&&L.job==="paddle"){[["l",-1],["r",1]].forEach(([k,s])=>{const n=num(m[k],0,1e5)|0;if(q["s"+k]==null||n<q["s"+k]){q["s"+k]=n;return}const add=Math.min(3,n-q["s"+k]);if(add>0){q["s"+k]=n;if(!S.wait){S.vx+=s*add*2.3/Math.sqrt(share());const need=S.need();if(need){S.n[p].d+=add;if(need===s)S.n[p].n+=add}S.ev.push(["stroke",p,s])}}})}
    if(m.a&&L.job==="quiz"){const [i,k]=m.a,rm=R.rooms[i];if(rm&&S.t>=rm.q0-.4&&S.t<rm.q1+.6&&k>=0&&k<3){const a=S.ans[i]=S.ans[i]||{};if(a[p]==null){a[p]=k|0;S.ev.push(["answered",p])}}}
    if(m.b&&L.job==="calls"){const [i,k]=m.b,c=R.calls[i];if(c&&S.t>=c.t0-.3&&S.t<c.t1+.4&&k>=0&&k<3){const a=S.calls[i]=S.calls[i]||{};if(a[p]==null){a[p]=[k|0,S.t-c.t0];S.ev.push(["switch",p,k===c.b?1:0])}}}
  };
  /* where a bug is on the TV, -1 to 1 across and up */
  S.foe=(q,t)=>{const a=t-q.t0;return [clamp(q.x+Math.sin(a*q.sp*1.3+q.w)*(q.sp?.16+q.sp*.1:0),-.92,.92),clamp(q.y+Math.cos(a*q.sp+q.w)*(q.sp?.12:0),-.55,.82)]};
  S.open=()=>R.foes.filter(q=>S.t>=q.t0&&S.t<q.t1&&S.hit[q.i]==null);
  S.step=dt=>{
    if(S.done||S.wait)return;S.t+=dt;const t=S.t,l=act(),n=share();
    /* hands */
    const c=R.cues.find(q=>t>=q.t0-1.4&&t<q.t1);if(c){if(readyC!==c.i){readyC=c.i;S.ev.push(["ready",c.up])}if(t>=c.t0&&cueSaid!==c.i){cueSaid=c.i;S.ev.push(["cue",c.up])}
      if(t>c.t0+.55&&t<c.t1-.1)l.forEach(p=>{const q=S.n[p];const w=c.up?2.8:1;q.hd+=dt*w;if(!!S.in[p].h===!!c.up)q.h+=dt*w})}
    if(!S.flash&&t>=R.photo){S.flash=1;S.up=pids.filter(p=>S.in[p].h);S.ev.push(["photo"])}
    const s=K?at(K,t):0;S.s=s;
    if(L.job==="fly"){
      let ax=0,ay=0;l.forEach(p=>{ax+=S.in[p].x;ay+=S.in[p].y});ax/=n;ay/=n;const go=R.cues.length&&t>R.cues[R.cues.length-1].t0-1.5?0:1;
      S.vx+=(ax*9*go-S.vx)*Math.min(1,dt*3);S.vy+=(ay*7*go-S.vy)*Math.min(1,dt*3);S.x=clamp(S.x+S.vx*dt,-9,9);S.y=clamp(S.y+S.vy*dt,-5,5.5);if(!go){S.x*=1-dt;S.y*=1-dt}
      const q=R.rings[nr];if(q){const dx=clamp((q.x-S.x)/2.6,-1,1),dy=clamp((q.y-S.y)/2.6,-1,1);l.forEach(p=>{const i=S.in[p],e=Math.hypot(dx-i.x,dy-i.y),z=S.n[p];z.d+=dt;z.n+=dt*clamp(1.25-e*.75,0,1)});
        if(s>=q.s){nr++;const ok=Math.hypot(q.x-S.x,q.y-S.y)<q.r;S.hit[q.i]=ok?1:0;S.crewD++;if(ok)S.crewN++;S.ev.push(["ring",q.i,ok?1:0])}}
    }
    if(L.job==="paddle"){
      S.vx*=1-Math.min(1,dt*1.7);S.x+=S.vx*dt;if(Math.abs(S.x)>3.5){S.x=clamp(S.x,-3.5,3.5);if(Math.abs(S.vx)>2)S.ev.push(["bank"]);S.vx*=-.35}
      while(nt<R.things.length&&R.things[nt].s<=s){const q=R.things[nt++],d=Math.abs(q.x-S.x);if(q.k==="lamp"){const ok=d<1.55;S.hit[q.i]=ok?1:0;S.crewD+=1;if(ok){S.crewN+=1;S.ev.push(["lamp",q.i])}}else{const bang=d<1.5;S.hit[q.i]=bang?1:0;S.crewD+=2;if(!bang)S.crewN+=2;S.ev.push([bang?"bump":"miss",q.i,q.k]);if(bang)S.vx+=(S.x<=q.x?-1:1)*4}}
    }
    if(L.job==="aim"){
      while(foeN<R.foes.length&&R.foes[foeN].t0<=t)foeN++;const open=S.open();
      l.forEach(p=>{const i=S.in[p],z=S.n[p];if(!i.f){return}S.fired[p]=(S.fired[p]||0)-dt;if(S.fired[p]>0)return;S.fired[p]=.27;let b=null,bd=9;open.forEach(q=>{if(S.hit[q.i]!=null)return;const w=S.foe(q,t),d=Math.hypot(w[0]-i.x,(w[1]-i.y)*.56);if(d<q.r&&d<bd){bd=d;b=q}});S.ev.push(["zap",p,i.x,i.y,b?1:0]);if(!b)return;const h=S.hp[b.i]=(S.hp[b.i]==null?b.hp:S.hp[b.i])-1;z.got=(z.got||0)+b.pts;if(h<=0){S.hit[b.i]=p;z.pop=(z.pop||0)+1;S.crewN+=b.k==="eye"?2:1;S.ev.push(["pop",b.i,p,b.k])}else S.ev.push(["chip",b.i,p])});
      R.foes.forEach(q=>{if(!live[q.i]&&t>=q.t1){live[q.i]=1;S.crewD+=(q.k==="eye"?2:1)*(q.k==="gold"||q.k==="fast"?.7:.85)}else if(!live[q.i]&&S.hit[q.i]!=null){live[q.i]=1;S.crewD+=(q.k==="eye"?2:1)*(q.k==="gold"||q.k==="fast"?.7:.85)}});if(S.crewN>S.crewD)S.crewN=S.crewD;
      /* a rider's mark is what they hit against a fair share of what came by */
      const fair=Math.max(1,R.foes.reduce((a,q)=>a+(t>=q.t0?q.pts*q.hp*.62:0),0)/n);l.forEach(p=>{const z=S.n[p];z.d=1;z.n=Math.min(1,(z.got||0)/Math.max(3,fair))});
    }
    if(L.job==="calls"&&callAt<R.calls.length){const q=R.calls[callAt];if(!S.said||S.said<=q.i){if(t>=q.t0){S.said=q.i+1;S.ev.push(["call",q.i,q.b])}}
      const a=S.calls[q.i]||{},ends=t>=q.t1||(t>=q.t0+.5&&l.length&&l.every(p=>a[p]!=null)&&t>=q.t0+1);if(ends){callAt++;let ok=0;l.forEach(p=>{const z=S.n[p],v=a[p];z.d+=1;if(v&&v[0]===q.b){ok++;z.n+=clamp(1.15-v[1]/(q.t1-q.t0)*.45,.6,1)}});const won=l.length?ok*2>=l.length:false;S.crewD++;if(won)S.crewN++;S.res[q.i]=won?1:0;S.ev.push(["did",q.i,won?1:0,q.b])}}
    if(L.job==="quiz")hotelStep(t,dt,l);
    if(t>=R.T){S.done=1;S.ev.push(["end"])}
  };
  function hotelStep(t,dt,l){
    const f=S.lift,rm=R.rooms.find(q=>t>=q.q0&&t<q.q1&&!q.shut);
    R.rooms.forEach(q=>{if(!q.rang&&t>=q.t0){q.rang=1;S.ev.push(["doors",q.i])}if(!q.shutD&&t>=q.t1-.7){q.shutD=1;S.ev.push(["shut",q.i])}if(!q.asked&&t>=q.q0){q.asked=1;S.ev.push(["ask",q.i])}});
    if(rm&&l.length&&l.every(p=>(S.ans[rm.i]||{})[p]!=null)&&t<rm.q1-1.2){S.t=t=rm.q1-1.2}
    R.rooms.forEach(q=>{if(q.shut||t<q.q1)return;q.shut=1;const a=S.ans[q.i]||{};let ok=0;l.forEach(p=>{const z=S.n[p];z.d++;if(a[p]===q.a){z.n++;ok++}});const won=l.length?ok*2>=l.length:false;S.crewD++;if(won)S.crewN++;S.res[q.i]=won?1:0;S.ev.push(["floor",q.i,won?1:0]);f.go=won?1:-1;f.at=t});
    /* up a floor, or down one in a hurry. At the end the cable has its own ideas */
    let want=0;if(t<6)want=t>1?3.2*ease((t-1)/1.5)*ease((6-t)/1.5):0;else if(f.go&&t<f.at+4){const k=t-f.at;want=f.go>0?4.6*ease(k/1)*ease((3.4-k)/.9):k<.35?0:k<1.7?-15*ease((k-.35)/.5):k<2.2?0:3*ease((3.7-k)/.6)}
    if(t>=R.end){want=3+9*ease((t-R.end)/2.4);const d=R.drops.filter(q=>t>=q[0]-1.1).pop();if(d){const k=t-d[0];if(k<0)want=0;else{const last=d===R.drops[R.drops.length-1],len=last?2.7:1.35;want=k<len?-d[1]/len*1.5*ease(k/.55)*ease((len-k)/.35):last?0:10*ease((k-len-.4)/.8);if(k>=0&&!d.said){d.said=1;S.ev.push(["drop",d[1]])}}}}
    f.v+=(want-f.v)*Math.min(1,dt*(want<f.v?7:4));f.y+=f.v*dt;
  }
  /* the news for phones: small, and always the whole truth */
  S.snap=()=>{const c=S.cue(),rm=S.room(),cl=S.call(),o={t:+S.t.toFixed(2),w:S.wait?1:0,e:S.done,p:pids.map(S.mark),c:c?[c.i,c.up,S.t>=c.t0?1:0]:0};
    if(L.job==="paddle")o.n=S.need();if(rm&&S.t>=rm.q0&&S.t<rm.q1&&!rm.shut)o.q=[rm.i,rm.q,rm.o,Math.ceil(rm.q1-S.t)];else if(rm&&rm.shut)o.r=[rm.i,rm.a,rm.o[rm.a]];if(cl&&S.res[cl.i]==null)o.b=[cl.i,cl.b,+(cl.t1-S.t).toFixed(1)];else if(L.job==="calls"){const d=R.calls.filter(q=>S.res[q.i]!=null).pop();if(d&&S.t-d.t1<1.4)o.d=[d.i,S.res[d.i]]}return o};
  S.keep=()=>JSON.parse(JSON.stringify({t:S.t,n:S.n,crewN:S.crewN,crewD:S.crewD,x:S.x,y:S.y,hit:S.hit,hp:S.hp,ans:S.ans,calls:S.calls,res:S.res,lift:S.lift,flash:S.flash,up:S.up,said:S.said,m:[nr,nt,cueSaid,callAt,readyC,foeN,Object.keys(live)],rm:R.rooms.map(q=>[q.rang,q.shutD,q.asked,q.shut])}));
  S.load=d=>{const m=d.m;Object.assign(S,d);delete S.m;delete S.rm;pids.forEach(p=>{if(!S.n[p])S.n[p]=fresh()});[nr,nt,cueSaid,callAt,readyC,foeN]=m;m[6].forEach(i=>live[i]=1);R.rooms.forEach((q,i)=>{[q.rang,q.shutD,q.asked,q.shut]=d.rm[i]});S.ev.length=0};
  return S;
}
/* ---------- a computer rider. skill is 0 to 1 ---------- */
function brain(S,R,p,skill){
  const r=rng(p.split("").reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)^R.seed),m={h:0,x:0,y:0,f:0,l:0,r:0};let cue=-1,hAt=0,ok=1,st=0,q=null,qAt=0,qi=-1,ci=-1,cAt=0;
  return ()=>{const t=S.t,c=S.cue();if(c&&c.i!==cue){cue=c.i;ok=r()<.55+skill*.45;hAt=c.t0+r()*.7*(1.2-skill)}m.h=c&&t>=hAt?(c.up?ok:!ok)?1:0:0;delete m.a;delete m.b;const J=R.L.job;
    if(J==="fly"){const g=R.rings.find(z=>S.hit[z.i]==null&&z.s>=(S.s||0));if(t>=st){st=t+.35+r()*.3;if(g){const j=(1-skill)*1.1;m.x=clamp((g.x-S.x)/2.4+(r()-.5)*j,-1,1);m.y=clamp((g.y-S.y)/2.4+(r()-.5)*j,-1,1)}else m.x=m.y=0}}
    if(J==="paddle"&&t>=st){st=t+.3+r()*.35;const n=S.need();if(n&&r()<.45+skill*.5)m[n<0?"l":"r"]++}
    if(J==="quiz"){const z=R.rooms.find(z=>t>=z.q0&&t<z.q1&&!z.shut);if(z){if(qi!==z.i){qi=z.i;qAt=t+1.2+r()*3;q=r()<.45+skill*.5?z.a:Math.floor(r()*3)}if(t>=qAt)m.a=[z.i,q]}}
    if(J==="aim"){m.f=1;if(!q||S.hit[q.i]!=null||t>=q.t1||t>qAt){const l=S.open();q=l.length?l[Math.floor(r()*l.length)]:null;qAt=t+3;cAt=t+.35+r()*.9*(1.3-skill)}if(q){const w=S.foe(q,t),k=t<cAt?.05:.16+skill*.12;m.x+=(w[0]-m.x)*k;m.y+=(w[1]-m.y)*k}else m.f=0}
    if(J==="calls"){const z=S.call();if(z){if(ci!==z.i){ci=z.i;cAt=t+.5+r()*1.7;q=r()<.5+skill*.45?z.b:Math.floor(r()*3)}if(t>=cAt)m.b=[z.i,q]}}
    S.input(p,m)};
}
return {RIDES,STOPS,ROOMS,SWITCH,JOBS,PASS,HUES,make,game,brain,pose,at,stars,get:id=>byId[id]||RIDES[0],rng,ease,mix,clamp};
})();
