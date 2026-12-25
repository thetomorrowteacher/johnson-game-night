/* Space Racer's rules, with no drawing: thirteen courses, up to eight ships, pickups, laps.
   A ship lives in course coordinates: `s` metres along the middle line (it keeps growing lap after lap), `d` metres to the right of it, `h` metres
   above the road, `yaw` how far it points away from the road. So a corkscrew costs the rules nothing, and nobody can fall off or drive backwards.
   The TV runs it at 60 steps a second. A phone that is somebody's cockpit runs a copy with `mirror`, fed by `snap`. */
window.GN_RACE=(function(){
"use strict";
const CAP=8,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
/* p: [x, z, height]. Everything else sits at a point of the lap, 0 to 1:
   turn: whole rolls of the road, [from, to, how many]. pads: [point, side]. boxes: rows of item boxes. stars: rows of five stars, [point, side, sway].
   ramps: [point, side, half width]. patch: [from, to, side, half width, "ice" or "slow"]. move: things that cross the road, [point, how far, speed, start].
   isle: a wall down the middle that splits the road, [from, to, side, half width]. The narrow way has a "fast" patch, the wide way has the boxes.
   patch also takes "fast" (it carries you) and "hole" (jump it or go round). jet: a blast that comes and goes, [point, side, half width, seconds, start].
   boxes also takes a row of its own: [point, side, side, side, side]. The easy courses have none of these on purpose.
   g: gravity for jumps. level: 1 easy, 2 medium, 3 hard. */
const TRACKS={
  memphis:{name:"Bluff City Loop",where:"Neo Memphis, 2147",say:"Neon towers, flying traffic and the pyramid.",level:1,w:8,g:15,
    p:[[0,0,0],[0,-90,0],[36,-160,6],[125,-165,14],[165,-95,14],[112,-42,6],[140,28,2],[215,60,10],[196,150,12],[95,165,4],[32,110,0]],
    turn:[],pads:[[.1,0],[.34,-3],[.62,3],[.86,0]],boxes:[.06,.28,.5,.74,.92],stars:[[.14,3,0],[.42,-3,3],[.68,0,4],[.95,-3,0]],ramps:[[.9,0,3.6],[.74,-3,3.4]],patch:[],move:[]},
  rings:{name:"Ring Run",where:"Saturn, 2164",say:"A glass road through the ice, with two corkscrews.",level:2,w:8.5,g:9,
    p:[[0,0,8],[8,-100,8],[84,-180,26],[180,-160,34],[214,-62,14],[150,8,-10],[206,92,-22],[128,172,-6],[34,122,4]],
    turn:[[.08,.2,1],[.56,.66,-1]],pads:[[.07,0],[.4,3],[.54,0],[.8,-3]],boxes:[.05,.24,.46,.7,.9,[0.292,-1.6,-3.4,-5.2,-7],[0.752,1.6,3.4,5.2,7]],stars:[[.12,0,4],[.34,3,0],[.6,0,5],[.84,-3,3]],ramps:[[.37,-2,3.4],[.7,3,3.4]],patch:[[0.267,0.322,5.3,1.9,"fast"],[0.727,0.782,-5.3,1.9,"fast"]],isle:[[0.255,0.33,1.2,1.4],[0.715,0.79,-1.2,1.4]],jet:[],move:[]},
  cay:{name:"Junkanoo Coast",where:"Junkanoo Cay",say:"Ocean, islands and a parade that never stops.",level:1,w:8,g:15,
    p:[[0,0,3],[-24,-86,3],[34,-172,12],[126,-178,20],[150,-100,8],[88,-48,3],[112,22,3],[196,20,9],[232,104,16],[140,164,6],[42,124,3]],
    turn:[],pads:[[.12,2],[.38,0],[.58,-2],[.82,0]],boxes:[.07,.3,.48,.7,.9],stars:[[.18,-3,3],[.4,3,0],[.64,0,4],[.94,2,3]],ramps:[[.82,0,3.6],[.92,3,3.4]],patch:[],move:[]},
  moon:{name:"Moon Pie Mile",where:"The Moon, 2099",say:"Low gravity and high ramps, right past the moon cookout.",level:1,w:9,g:6,
    p:[[0,0,2],[0,-110,2],[48,-176,8],[130,-168,16],[196,-120,10],[210,-30,4],[176,54,8],[206,136,14],[136,196,8],[46,176,3],[4,96,2]],
    turn:[],pads:[[.09,0],[.43,-3],[.78,3]],boxes:[.05,.26,.52,.72,.93],stars:[[.13,0,0],[.36,3,3],[.6,-3,3],[.88,0,5]],ramps:[[.1,0,4],[.39,-3,3.4],[.76,3,3.4]],patch:[],move:[[.33,7,.55,0],[.66,7,.6,2]]},
  andros:{name:"Blue Hole Dive",where:"Andros, 2210",say:"Down into the blue hole, through the reef and back up for air.",level:2,w:8,g:7,
    p:[[0,0,6],[-6,-92,2],[-64,-160,-8],[-20,-232,-18],[76,-226,-26],[126,-150,-30],[70,-88,-26],[92,-14,-18],[170,14,-8],[176,102,2],[92,140,8],[16,84,8]],
    turn:[[.4,.49,1]],pads:[[.08,0],[.3,3],[.55,-3],[.8,0]],boxes:[.06,.25,.5,.7,.92,[0.752,-1.6,-3.4,-5.2,-7]],stars:[[.15,-3,0],[.35,0,5],[.62,3,2],[.86,-2,4]],ramps:[[.87,0,3.4],[.29,-3,3.2]],patch:[[0.727,0.782,5.3,1.9,"fast"]],isle:[[0.715,0.79,1.2,1.4]],jet:[[.125,-4,2.4,3.4,0],[.59,4,2.4,3.4,1.7]],move:[[.2,8,.7,0],[.66,8,.8,1]]},
  io:{name:"Hot Comb Canyon",where:"Io, 2188",say:"Lava on both sides. Don't touch the hot part.",level:3,w:7.5,g:12,
    p:[[0,0,4],[-4,-84,4],[-62,-134,10],[-36,-206,18],[-104,-256,24],[-176,-212,20],[-160,-132,12],[-214,-72,6],[-186,6,4],[-108,-14,10],[-84,62,14],[-132,126,10],[-74,186,5],[-4,120,4]],
    turn:[],pads:[[.07,0],[.36,0],[.62,-3],[.85,2]],boxes:[.05,.22,.45,.68,.9,[0.407,1.6,3.4,5.2,7],[0.955,-1.6,-3.4,-5.2,-7]],stars:[[.16,3,2],[.32,-3,0],[.57,2,3],[.8,0,4]],ramps:[[.29,2,3.2],[.86,0,3.4]],patch:[[.13,.15,-4.5,3,"slow"],[.27,.29,4.5,3,"slow"],[.5,.52,-4,3.2,"slow"],[.74,.76,4,3.2,"slow"],[0.387,0.432,-5.3,1.9,"fast"],[0.937,0.977,5.3,1.9,"fast"]],isle:[[0.375,0.44,-1.2,1.4],[0.925,0.985,1.2,1.4]],jet:[[.1,-3.6,2.6,3,0],[.112,3.6,2.6,3,1.5],[.19,0,2.8,2.8,0],[.645,3.6,2.6,3,0],[.657,-3.6,2.6,3,1.5]],move:[]},
  europa:{name:"Slab Ice",where:"Europa, 2176",say:"Slick blue ice under Jupiter. Turn early.",level:2,w:9.5,g:8,
    p:[[0,0,2],[-10,-100,2],[-86,-150,6],[-96,-236,12],[-16,-286,16],[72,-244,12],[84,-154,6],[150,-96,4],[142,-6,8],[178,74,10],[112,140,5],[26,96,2]],
    turn:[],pads:[[.1,0],[.4,3],[.67,-3],[.88,0]],boxes:[.06,.27,.48,.7,.93,[0.542,1.6,3.4,5.2,7]],stars:[[.14,3,3],[.38,0,6],[.6,-3,2],[.82,3,3]],ramps:[[.36,0,4],[.95,-3,3.4]],patch:[[.18,.25,0,9.5,"ice"],[.42,.47,0,9.5,"ice"],[.62,.68,0,9.5,"ice"],[.8,.86,0,9.5,"ice"],[0.512,0.577,-5.3,1.9,"fast"]],isle:[[0.5,0.585,-1.2,1.4]],jet:[[.305,-4.5,3,3.6,0],[.32,4.5,3,3.6,1.8],[.765,0,3,3.2,0]],move:[[.34,8,.5,0]]},
  mars:{name:"Red Dust Rally",where:"Mars, 2088",say:"Canyons, arches and big dust jumps.",level:2,w:8.5,g:8.5,
    p:[[0,0,3],[0,-120,3],[50,-194,8],[134,-206,14],[196,-152,20],[180,-66,24],[108,-14,24],[24,34,21],[-64,62,18],[-130,20,14],[-206,62,8],[-196,146,3],[-114,186,3],[-30,164,3],[0,92,3]],
    turn:[],pads:[[.08,0],[.3,0],[.55,3],[.82,-3]],boxes:[.05,.2,.4,.6,.77,.93,[0.17,-1.6,-3.4,-5.2,-7]],stars:[[.12,-3,0],[.34,0,3],[.5,3,3],[.7,-3,3],[.9,0,4]],ramps:[[.1,0,4],[.435,0,3.6],[.8,-3,3.4]],patch:[[.44,.47,5,3.4,"slow"],[.65,.68,-5,3.4,"slow"],[0.157,0.187,5.3,1.9,"fast"]],isle:[[0.145,0.195,1.2,1.4]],jet:[[.365,-4,2.6,3.4,0],[.38,4,2.6,3.4,1.7],[.73,0,3,3,0]],move:[[.24,8,.45,1]]},
  canopy:{name:"Canopy Run",where:"The Parrot Planet",say:"Giant trees, glowing mushrooms and birds that talk back.",level:2,w:7.8,g:12,
    p:[[0,0,14],[-8,-86,14],[42,-150,20],[24,-226,30],[96,-270,36],[158,-214,28],[122,-146,18],[178,-86,10],[156,-6,6],[84,-34,2],[66,44,2],[128,96,6],[84,164,12],[8,104,14]],
    turn:[[.33,.42,-1]],pads:[[.07,0],[.28,-2],[.54,2],[.84,0]],boxes:[.05,.24,.47,.66,.9,[0.168,-1.6,-3.4,-5.2,-7],[0.8,1.6,3.4,5.2,7]],stars:[[.12,2,3],[.3,-2,3],[.5,0,4],[.75,3,2]],ramps:[[.44,0,3.4],[.87,2,3.2]],patch:[[.62,.645,-4,3,"slow"],[0.152,0.187,5.3,1.9,"fast"],[0.782,0.822,-5.3,1.9,"fast"]],isle:[[0.14,0.195,1.2,1.4],[0.77,0.83,-1.2,1.4]],jet:[],move:[[.2,7,.8,0],[.72,7,.9,2]]},
  yard:{name:"Big Mama's Backyard",where:"Memphis, 1994, shrunk to bug size",say:"You're two inches tall and the grill is hot.",level:1,w:9,g:13,
    p:[[0,0,2],[0,-96,2],[50,-160,2],[14,-232,8],[-78,-240,16],[-142,-190,16],[-136,-104,8],[-196,-52,2],[-190,40,2],[-112,58,2],[-96,136,6],[-30,146,4],[-2,76,2]],
    turn:[],pads:[[.1,0],[.33,-3],[.58,3],[.85,0]],boxes:[.05,.24,.46,.68,.9],stars:[[.14,0,5],[.37,3,0],[.6,-3,3],[.8,0,5]],ramps:[[.3,-3,3.4],[.59,0,3.6]],patch:[[.52,.545,4.5,3.4,"slow"]],move:[[.2,8,.6,0],[.64,8,.65,1.5]]},
  console:{name:"Cartridge City",where:"Inside the console",say:"Blocks, pixels and one bad loop. Watch for bugs.",level:3,w:8,g:14,
    p:[[0,0,4],[0,-96,4],[48,-160,6],[128,-164,12],[176,-104,18],[132,-40,22],[56,-8,22],[-36,24,20],[-104,8,22],[-168,52,18],[-156,130,10],[-84,172,5],[-14,140,4],[0,72,4]],
    turn:[[.41,.49,1],[.91,.98,-1]],pads:[[.06,0],[.2,0],[.48,3],[.86,-3]],boxes:[.05,.18,.4,.62,.82,.94,[0.28,-1.6,-3.4,-5.2,-7],[0.745,1.6,3.4,5.2,7]],stars:[[.1,0,0],[.34,-3,3],[.55,0,5],[.9,3,2]],ramps:[[.35,3,3.4],[.1,0,3.4]],patch:[[0.252,0.312,5.3,1.9,"fast"],[0.712,0.782,-5.3,1.9,"fast"],[.356,.371,3,3.2,"hole"]],isle:[[0.24,0.32,1.2,1.4],[0.7,0.79,-1.2,1.4]],jet:[[.655,-4,2.8,2.6,0],[.667,4,2.8,2.6,1.3]],move:[[.14,7,1.1,0],[.44,7,1.2,1],[.6,7,1.1,3]]},
  mansa:{name:"Mansa's Road",where:"Timbuktu, 1325",say:"Mansa Musa's golden city. Mind the camels.",level:1,w:8.5,g:15,
    p:[[0,0,2],[-6,-104,2],[-74,-160,4],[-158,-144,10],[-236,-176,14],[-290,-112,8],[-262,-30,3],[-180,-14,2],[-158,64,2],[-218,128,5],[-164,196,8],[-72,180,4],[-8,102,2]],
    turn:[],pads:[[.09,0],[.37,3],[.64,0],[.88,-3]],boxes:[.05,.24,.46,.7,.92],stars:[[.14,-3,3],[.32,0,5],[.54,3,0],[.8,-3,3]],ramps:[[.8,0,3.6],[.4,-3,3.2]],patch:[[.4,.425,-5,3.4,"slow"],[.77,.795,5,3.4,"slow"]],move:[[.2,8,.35,0],[.56,8,.4,2]]},
  static:{name:"The Static",where:"Where the road runs out",say:"The last road. It's breaking up while you drive it.",level:3,w:8,g:9,
    p:[[0,0,20],[4,-96,20],[-54,-160,32],[-20,-240,44],[72,-250,34],[104,-170,18],[176,-126,6],[250,-168,18],[300,-94,36],[250,-20,44],[166,-34,30],[134,46,14],[196,112,6],[142,184,12],[50,166,20],[2,88,20]],
    turn:[[.12,.21,1],[.46,.55,-1],[.82,.9,1]],pads:[[.07,0],[.25,0],[.43,-3],[.68,3],[.91,0]],boxes:[.05,.22,.4,.58,.76,.93,[0.287,1.6,3.4,5.2,7],[0.722,-1.6,-3.4,-5.2,-7]],stars:[[.1,3,2],[.283,4.4,1],[.5,0,3],[.72,-4.4,1],[.86,0,4]],ramps:[[.32,0,3.6],[.645,3,3.4]],patch:[[.35,.37,-4,3.4,"slow"],[.61,.63,4,3.4,"slow"],[0.274,0.304,-5.3,1.9,"fast"],[0.707,0.74,5.3,1.9,"fast"],[.326,.341,0,4.4,"hole"],[.772,.782,4.4,3.2,"hole"],[.796,.806,-4.4,3.2,"hole"]],isle:[[0.262,0.312,-1.2,1.4],[0.695,0.748,1.2,1.4]],jet:[[.385,0,3,2.8,0],[.592,-3.6,2.6,2.8,1.4]],move:[[.32,7,.9,0],[.65,7,1,2]]}
};
/* three cups that together visit everywhere */
const CUPS={cup1:{name:"Home Cup",list:["memphis","moon","yard","cay"]},cup2:{name:"Far Out Cup",list:["mansa","rings","mars","andros"]},cup3:{name:"Static Cup",list:["europa","canopy","io","console","static"]}};
const ITEMS={
  bubble:{name:"Bubble",say:"The next hit bounces off you."},
  sauce:{name:"Hot Sauce",say:"Three quick shots of speed."},
  grits:{name:"Hot Grits",say:"Spill them behind you. Slippery!"},
  conch:{name:"Conch Shell",say:"Rolls straight ahead and bounces off the walls."},
  slipper:{name:"House Slipper",say:"Big Mama threw it. It finds whoever is right in front of you."},
  bass:{name:"Bass Drop",say:"Shakes everybody close in front of you."},
  freeze:{name:"Freeze Cup",say:"Everybody ahead of you slides around like they're on ice."},
  fuzz:{name:"Static",say:"Fuzzes up the view of everybody ahead of you."},
  sticky:{name:"Sticky Fingers",say:"Takes an item from somebody. If nobody has one, you get some speed."},
  small:{name:"Fun Size",say:"Shrinks everybody ahead of you. Small ships are slow ships."},
  gold:{name:"Drip",say:"Solid gold for a while. Fast, and nothing can touch you."},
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
  const lay=[];D.stars.forEach(([f,d,q])=>{for(let i=0;i<5;i++)lay.push({s:f*L+i*4.5,d:clamp(d+Math.sin(i*.9)*q,1-D.w,D.w-1)})});
  const isles=(D.isle||[]).map(([a,b,d,w])=>({s:a*L,l:(b-a)*L,d,w,near:Math.sign(d)}));
  return built[id]=Object.assign({id,isles,jet:[],L,N,pos,tan,right,up,kap,lay},D);
}
/* the road at `s`: a point (d to the right, h above) and the frame there */
function at(T,s,d,h){
  const f=((s%T.L)+T.L)%T.L/T.L*T.N,i=Math.floor(f)%T.N,j=(i+1)%T.N,k=f-Math.floor(f),m=(A)=>[0,1,2].map(q=>mix(A[i][q],A[j][q],k)),p=m(T.pos),r=m(T.right),u=m(T.up),t=m(T.tan);
  return {p:p.map((x,q)=>x+r[q]*(d||0)+u[q]*(h||0)),r,u,t,k:mix(T.kap[i],T.kap[j],k)};
}
/* half the width of the wall that splits the road, `u` metres in. It starts and ends as a point */
const wide=(z,u)=>u<0||u>z.l?0:z.w*Math.min(1,u/12,(z.l-u)/12);
/* the four boxes of a row: [point, their sides] */
const row=(T,e)=>Array.isArray(e)?[e[0],e.slice(1)]:[e,[-.75,-.25,.25,.75].map(q=>q*T.w)];
const JET=1.25;/* how long a blast lasts */
const curve=(T,s)=>T.kap[Math.floor(((s%T.L)+T.L)%T.L/T.L*T.N)%T.N];


/* what you can bolt on to a ship between races. Three of each is the most, and even a full ship is only a few percent quicker on the straights */
const UPS={engine:{name:"Bigger engine",say:"More top speed, and you get there quicker."},tank:{name:"Bigger tank",say:"Boost burns slower, so it lasts longer."},slide:{name:"Slick fins",say:"Slides charge up faster."},
  skids:{name:"All-road skids",say:"Ice, mud and the rough bother you less."},hull:{name:"Tough hull",say:"You shake off hits faster and keep more stars."},pockets:{name:"Deep pockets",say:"Start with power ups, and grab boxes from farther away."}};
/* up: {id: {engine: 1, ...}} is what people have bolted on. o: {track, order: [ids], cpu: {id:1}, laps, chill, skill: 0 easy, 1 medium, 2 hard} */
/* what a kit from gear.js trades: [how fast a boost is, how fast it drains] and [how sharp it turns, its top speed]. No kit is 1.38, .42, 1 and 1 */
const BOOST=[1.46,.6],HANDLE=[1.1,.985];
const GAP=[25.2,27.3,29],RAMP=6,RISE=1.4;
function make(o){
  const T=track(o.track),S={t:0,go:0,T,laps:o.laps||3,order:o.order.slice(),ships:{},hazards:[],shots:[],boxes:[],stars:[],ev:[],done:false,first:0,chill:!!o.chill,skill:o.skill==null?1:o.skill};let shotN=0;
  const ev=(...a)=>{if(S.ev.length<200)S.ev.push(a)};
  o.order.forEach((id,i)=>{S.ships[id]={id,i,cpu:!!(o.cpu&&o.cpu[id]),s:-6-Math.floor(i/2)*5-(i%2)*2.5,d:i%2?2.6:-2.6,h:0,vh:0,air:0,trick:0,yaw:0,v:0,st:0,drift:0,charge:0,tier:0,sd:0,fuel:.35,boost:0,burn:0,item:null,next:null,n:0,stars:0,draft:0,
    spin:0,wob:0,shield:0,cat:0,warp:0,ice:0,fuzz:0,small:0,gold:0,inv:0,wind:0,rev:0,up:o.up&&o.up[id]||{},place:i+1,lap:0,end:0,hits:0,got:0,in:{x:0,b:0,d:0,i:0},si:0,lane:0,think:0,hold:0,seed:i*1.7+((o.seed||0)%97)*.13,best:0,lapAt:0}});
  T.boxes.forEach((e,r)=>{const [f,D]=row(T,e);D.forEach((d,c)=>S.boxes.push({s:f*T.L,d,off:0,n:r*4+c}))});T.lay.forEach(q=>S.stars.push({s:q.s,d:q.d,off:0}));
  const patch=T.patch.map(([a,b,d,w,k])=>({s:(a+b)/2*T.L,l:(b-a)/2*T.L,d,w,k}));
  const all=()=>S.order.map(id=>S.ships[id]),gap=(a,b)=>{let g=(a-b)%T.L;if(g>T.L/2)g-=T.L;if(g<-T.L/2)g+=T.L;return g};
  const rank=()=>all().sort((a,b)=>(a.end||1e9)-(b.end||1e9)||b.s-a.s);
  /* where the n-th thing that crosses the road is right now */
  S.mover=n=>{const m=T.move[n],a=S.t*m[2]+m[3];return {s:m[0]*T.L,d:Math.sin(a)*(T.w+m[1]-6),dir:Math.cos(a)<0?-1:1}};
  /* a blast: k is 0 to 1 while it is on, and warn is true for the second before */
  S.jet=n=>{const j=T.jet[n],a=(S.t+j[4])%j[3];return {on:a<JET,k:a<JET?a/JET:0,warn:a>j[3]-1}};
  const up=(q,k)=>q.up[k]||0;S.order.forEach(id=>{const q=S.ships[id],n=up(q,"pockets");if(n){q.item=n===2?"sauce":"bubble";q.n=n===2?3:1;if(n===3)q.next="sauce"}});
  /* perk: {id: {fuel: 1 or 2, bubble: 1}} is what somebody earned over many nights and brings to every race */
  Object.entries(o.perk||{}).forEach(([id,p])=>{const q=S.ships[id];if(!q)return;q.fuel=Math.min(1,q.fuel+.3*(p.fuel||0));if(p.bubble)q.shield=45;q.gear=p.gear||""});
  function hit(q,kind,by){if(q.inv>0||q.warp>0||q.gold>0||q.end)return false;if(q.shield>0){q.shield=0;q.inv=1;ev("block",q.id);return false}
    if(kind==="cat")q.cat=S.chill?2.6:3.6;else if(kind==="freeze")q.ice=S.chill?2.4:3.4;else if(kind==="fuzz")q.fuzz=S.chill?2.6:3.8;else if(kind==="small")q.small=S.chill?3:4.5;
    else if(kind==="bass"){q.wob=1.5;q.v*=.62}else{q.spin=S.chill?.85:1.1;q.v*=S.chill?.42:.3;const n=Math.min(Math.max(1,3-up(q,"hull")),q.stars);q.stars-=n}
    const tough=1-.16*up(q,"hull");["cat","ice","fuzz","small","wob","spin"].forEach(k=>{if(k==={freeze:"ice",bass:"wob",cat:"cat",fuzz:"fuzz",small:"small"}[kind]||k==="spin"&&q.spin>0)q[k]*=tough});
    q.inv=["cat","freeze","fuzz","small"].includes(kind)?0:2.6;q.burn=0;q.drift=0;q.charge=0;q.hits++;ev("hit",q.id,kind,by);return true}
  const kick=(q,t)=>{q.boost=Math.max(q.boost,t)};
  const shoot=(q,k,to)=>S.shots.push({n:shotN=(shotN+1)%1000,k,s:q.s+3,d:q.d,v:Math.max(46,q.v+20),dv:Math.sin(q.yaw)*30,by:q.id,to,t:k==="conch"?6:7});
  function use(q){const k=q.item;if(!k||q.wind>0||q.spin>0||!S.go||q.end)return;q.n--;if(q.n<=0){q.item=q.next;q.next=null;q.n=q.item==="sauce"?3:1}ev("use",q.id,k);
    const R=rank(),ahead=R.filter(r=>r!==q&&!r.end&&r.s>q.s);
    if(k==="bubble")q.shield=8;else if(k==="sauce")kick(q,.95);else if(k==="grits")[0,1.3,-1.3].forEach((x,i)=>S.hazards.push({s:q.s-4-i*.9,d:clamp(q.d+x,-T.w,T.w),t:26,by:q.id}));
    else if(k==="conch")shoot(q,k);else if(k==="slipper"){const t=ahead[ahead.length-1];shoot(q,k,t&&t.id);if(t)ev("warn",t.id,k,q.id)}
    else if(k==="bass")all().forEach(r=>{const g=r.s-q.s;if(r!==q&&g>-3&&g<46)hit(r,"bass",q.id)});
    else if(k==="freeze"||k==="fuzz"||k==="small")ahead.forEach(r=>hit(r,k,q.id));
    else if(k==="sticky"){const t=ahead.concat(R).find(r=>r!==q&&!r.end&&r.item&&!(r.wind>0));if(t){const got=t.item;t.item=t.next;t.next=null;t.n=t.item==="sauce"?3:1;give(q,got,.4);ev("steal",q.id,got,t.id)}else kick(q,1)}
    else if(k==="gold"){q.gold=S.chill?6:5;q.cat=q.ice=q.fuzz=q.small=0}
    else if(k==="sahab"){const t=R.find(r=>r!==q&&!r.end);if(t)hit(t,"cat",q.id)}
    else if(k==="warp"){q.warp=2.8;q.inv=3.4;q.cat=0}}
  function give(q,k,wind){if(!q.item){q.item=k;q.n=k==="sauce"?3:1;q.wind=wind}else if(!q.next)q.next=k}
  function pick(q){const n=S.order.length,k=n<2?0:(q.place-1)/(n-1),lead=q.place===1;
    const W={bubble:3,sauce:1.5+k*2.5,grits:lead?4:1.8,conch:lead?1.5:2.6,slipper:lead?0:2.4,bass:lead?0:2,freeze:lead?0:.5+k,fuzz:lead?0:.5+k,sticky:lead?0:1.1,small:k>.4?.9:0,gold:k>.55&&n>2?1.7:0,sahab:lead?0:.8+k*1.4,warp:k>.7&&n>2?1.9:0};
    const tot=Object.values(W).reduce((a,b)=>a+b,0);let r=((Math.sin((S.t+q.seed)*91.7+q.i*13)*43758.5)%1+1)%1*tot;for(const w in W){r-=W[w];if(r<=0&&W[w])return w}return "bubble"}
  /* which way round the next wall: the better drivers like the narrow, fast one */
  function way(q){for(let n=0;n<T.isles.length;n++){const z=T.isles[n],u=gap(q.s,z.s);if(u<-48||u>z.l)continue;const f=u>-14?Math.sign(q.d-z.d)||z.near:((q.i*3+q.lap*5+n*4+Math.floor(q.seed))%10<[2,5,8][S.skill]?1:-1)*z.near,e=z.d+f*(z.w+1.5);return f>0?[e,T.w-1]:[1-T.w,e]}return null}
  function robot(q,dt){
    const near=(s,a,b)=>{const g=gap(s,q.s);return g>a&&g<b};
    q.think-=dt;if(q.think<=0){q.think=(S.skill===2?.35:.8)+((q.seed*7+S.t)%1)*(S.skill===2?.4:1);q.lane=Math.sin(S.t*.7+q.seed*5)*T.w*.55;
      const z=S.hazards.find(z=>near(z.s,0,26)),m=T.move.map((_,i)=>S.mover(i)).find(m=>near(m.s,4,34)),b=S.boxes.find(z=>!z.off&&near(z.s,4,40)&&(z.n+q.i)%4===0),p=T.pads.find(p=>near(p[0]*T.L,4,40)),r=patch.find(p=>p.k==="slow"&&near(p.s-p.l,0,30)),o=patch.find(p=>p.k==="hole"&&near(p.s-p.l,0,46)),up2=o&&T.ramps.find(r=>near(r[0]*T.L,0,40)&&Math.abs(r[0]*T.L-o.s+o.l)<14&&Math.abs(r[1]-o.d)<2),j=T.jet.find((j,i)=>near(j[0]*T.L,2,30)&&(S.skill||q.i%2)&&(S.jet(i).on||S.jet(i).warn));
      if(o)q.lane=up2&&(S.skill||q.i%2)?up2[1]:o.d>0?(o.d-o.w-T.w)/2:(o.d+o.w+T.w)/2;else if(z)q.lane=z.d>0?z.d-4:z.d+4;else if(j)q.lane=j[1]>0?(j[1]-j[2]-T.w)/2:(j[1]+j[2]+T.w)/2;else if(m&&(S.skill||q.i%2))q.lane=m.d>0?m.d-6:m.d+6;else if(r)q.lane=r.d>0?-2.5:2.5;else if(!q.next&&b)q.lane=b.d;else if(p&&S.skill)q.lane=p[1];
      q.lane=clamp(q.lane,1-T.w,T.w-1);
      if(q.item&&!(q.wind>0)){const k=q.item,back=all().some(r=>r!==q&&q.s-r.s>3&&q.s-r.s<20),front=all().some(r=>r!==q&&r.s-q.s>4&&r.s-q.s<40);if(k==="grits"?back:k==="conch"||k==="slipper"||k==="bass"?front:true)if(S.skill||Math.sin(S.t*3+q.seed)>.2)q.in.i=q.si+1}}
    const go=way(q);if(go)q.lane=clamp(q.lane,go[0],go[1]);const aim=Math.atan2(q.lane-q.d,14),k=curve(T,q.s+q.v*.12);q.in.x=clamp((aim-q.yaw)*2.6+k*q.v*(S.chill?.35:.5)/1.7,-1,1);q.in.b=q.fuel>.8||q.burn>0&&q.fuel>.1?1:0;
    /* the better ones slide through the long bends, and flip off the ramps */
    q.hold=Math.max(0,q.hold-dt);if(S.skill&&!q.hold&&Math.abs(k)>.011&&Math.abs(q.in.x)>.3&&Math.abs(q.d)<T.w*.6)q.hold=S.skill===2?1.3:.8;q.in.d=q.air>.12&&!q.trick&&S.skill&&(q.i+q.lap)%2||!q.air&&q.hold>0?1:0;
  }
  function step(dt){
    S.t+=dt;const R=rank();R.forEach((q,i)=>{q.place=i+1});const lead=R.find(q=>!q.end)||R[0],us=R.find(q=>!q.cpu&&!q.end);
    S.boxes.forEach(b=>{b.off=Math.max(0,b.off-dt)});S.stars.forEach(b=>{b.off=Math.max(0,b.off-dt)});S.hazards=S.hazards.filter(h=>(h.t-=dt)>0);
    for(const q of all()){
      if(q.cpu||q.end)robot(q,dt);const i=q.in;["spin","wob","shield","cat","warp","ice","fuzz","small","gold","inv","wind"].forEach(k=>{q[k]=Math.max(0,q[k]-dt)});
      /* hold Boost late in the countdown for a rocket start */
      if(!S.go)q.rev=i.b?q.rev+dt:0;else if(q.rev){if(q.rev>.08&&q.rev<1.15){kick(q,1.3);ev("rocket",q.id)}q.rev=0}
      if(i.i!==q.si){q.si=i.i;use(q)}
      const press=i.d&&!q.sd;q.sd=i.d;const on=patch.find(p=>q.h<.4&&Math.abs(gap(p.s,q.s))<p.l&&Math.abs(p.d-q.d)<p.w),slick=q.gold>0||q.warp>0?0:q.ice>0||on&&on.k==="ice"?1:0,mud=on&&on.k==="slow"&&!q.gold&&!q.warp?1:0,belt=on&&on.k==="fast"?1:0;if(on&&on.k==="hole"&&q.h<.2&&S.go)hit(q,"hole","");q.on=on?on.k:"";
      const x=q.spin>0?0:clamp(i.x,-1,1);q.st+=(x-q.st)*Math.min(1,dt*(slick?3.2+up(q,"skids")*2:Math.abs(x)<Math.abs(q.st)?16:12));const k=curve(T,q.s);
      /* jumps: a ramp throws you up, Slide in the air does a flip, and a clean flip lands with a kick */
      if(q.h>0||q.vh>0){q.vh-=T.g*dt;q.h+=q.vh*dt;q.air+=dt;if(press&&!q.trick&&q.air>.05&&q.air<1.6&&!q.spin){q.trick=1;ev("trick",q.id)}
        if(q.h<=0){q.h=0;q.vh=0;if(q.trick)kick(q,1);ev("land",q.id,q.trick);q.air=0;q.trick=0;q.sd=i.d}}
      else for(const r of T.ramps){const g=gap(q.s,r[0]*T.L);if(g>=0&&g<Math.max(.6,q.v*dt*1.5)&&Math.abs(r[1]-q.d)<r[2]&&q.v>9){q.vh=Math.min(10,3+q.v*.17)*(T.g<10?.8:1);q.h=RISE;q.air=0;q.trick=0;q.drift=0;q.charge=0;ev("jump",q.id);break}}
      const fly=q.h>.02;
      /* sliding: hold it in a bend. It fills your boost, and the longer you hold the bigger the kick when you let go */
      if(i.d&&!fly&&!q.drift&&Math.abs(q.st)>.22&&q.v>12&&!q.spin){q.drift=Math.sign(q.st);q.charge=0;ev("drift",q.id)}
      if(q.drift&&(!i.d||q.v<8||q.spin>0||fly)){if(q.tier&&!q.spin&&!fly){kick(q,[0,.55,1,1.6][q.tier]);ev("turbo",q.id,q.tier)}q.drift=0;q.charge=0;q.tier=0}
      if(q.drift){q.charge+=dt*(.75+.5*Math.max(0,q.st*q.drift))*(1+.09*up(q,"slide"));const n=q.charge>2.7?3:q.charge>1.6?2:q.charge>.75?1:0;if(n>q.tier)ev("tier",q.id,n);q.tier=n}
      q.fuel=Math.min(1,q.fuel+dt*(q.drift?.26+.12*Math.abs(q.st):.028));
      const was=q.burn;q.burn=S.go&&i.b&&!q.spin&&(q.burn?q.fuel>0:q.fuel>.14)?1:0;if(q.burn){q.fuel=Math.max(0,q.fuel-dt*(q.gear==="boost"?BOOST[1]:.42)*(1-.09*up(q,"tank")));if(!was)ev("boost",q.id)}
      /* tucked in behind somebody: less wind, then a slingshot */
      const tow=S.go&&!fly&&q.v>18&&A0(q);q.draft=tow?q.draft+dt:Math.max(0,q.draft-dt*3);if(q.draft>1.5){q.draft=0;kick(q,.9);ev("draft",q.id)}
      q.boost=Math.max(0,q.boost-dt);
      const back=clamp((lead.s-q.s)/160,0,1),away=q.cpu&&us?clamp((q.s-us.s-25)/90,0,1)*(S.skill===2?.05:.12):0,rough=Math.abs(q.d)>T.w&&!fly;
      const top=(q.cpu?GAP[S.skill]+Math.sin(q.seed*9)*.9:29)*(1+.01*up(q,"engine"))*(1+back*(q.cpu?.05:.1)-away)*(1+q.stars*.006)*(rough&&!q.gold?.66+.08*up(q,"skids"):1)*(mud?.55+.11*up(q,"skids"):1)*(belt?1.26:1)*(q.cat>0?.88:1)*(q.small>0?.76:1)*(q.gold>0?1.24:1)*(q.draft>.4?1.05:1)*(q.end?.72:1)*(q.gear==="handling"?HANDLE[1]:1);
      const fast=q.boost>0||q.burn,want=!S.go?0:q.warp>0?58:q.spin>0?6:top*(fast?q.burn&&q.gear==="boost"?BOOST[0]:1.38:1)*(1-Math.abs(q.yaw)*.1);q.v+=(want-q.v)*Math.min(1,dt*(want>q.v?(q.warp>0||fast?3.6:1.5+.15*up(q,"engine")):want<q.v-12?2.2:1.1));
      if(q.warp>0){q.d+=(0-q.d)*dt*3;q.yaw+=(0-q.yaw)*dt*8;q.s+=q.v*dt;q.h+=(0-q.h)*Math.min(1,dt*5)}
      else{
        const turn=(q.drift?clamp(q.drift*.55+q.st*.95,-1.55,1.55)*1.5:q.st*1.65)*(fly?.45:1)*(q.gear==="handling"?HANDLE[0]:1),help=S.chill?.74:.42;
        if(S.go)q.yaw+=(turn*clamp(q.v/14,0,1)-(fly?0:k*q.v*(1-help))+(q.wob>0?Math.sin(S.t*17)*2.2:0))*dt;
        /* let go and the ship straightens itself out. "A lot" of help also leans you back in before you touch the wall */
        if(!q.drift)q.yaw-=q.yaw*Math.min(1,dt*(slick?.35+up(q,"skids")*.5:Math.abs(q.st)<.12?(S.chill?3.6:2.3):.5));
        if(S.chill&&!fly&&Math.abs(q.d)>T.w-1.5&&q.yaw*q.d>0)q.yaw-=q.yaw*Math.min(1,dt*5);q.yaw=clamp(q.yaw,-.85,.85);
        q.s+=q.v*Math.cos(q.yaw)*dt/clamp(1-k*q.d,.6,1.5);q.d+=q.v*Math.sin(q.yaw)*dt;
        /* walls: a scrape slides along, a straight hit costs you */
        const wall=T.w+2.4;if(Math.abs(q.d)>wall){const g=Math.sign(q.d),a=q.yaw*g;q.d=g*wall;if(a>.12){q.v*=1-clamp(a*.42,.04,.3);ev("wall",q.id,a>.4?1:0)}q.yaw=-g*Math.min(.16,Math.abs(q.yaw)*.4);if(a>.4){q.drift=0;q.charge=0;q.tier=0}}
      }
      /* the wall that splits the road: you slide along it, and a hard bump costs you, like the edge does. Jump high enough and you go over */
      if(q.h<1.6)for(const z of T.isles){const u=gap(q.s,z.s),w=wide(z,u);if(!w)continue;const e=q.d-z.d,m=w+.9;if(Math.abs(e)>=m)continue;const g=Math.sign(e)||-z.near,a=-q.yaw*g;
        q.d=Math.abs(e)<m-1.2?q.d+g*12*dt:z.d+g*m;if(q.warp>0)continue;if(a>.12){q.v*=1-clamp(a*.42,.04,.3);ev("wall",q.id,a>.4?1:0)}else q.v-=q.v*.5*dt;q.yaw=g*Math.min(.16,Math.abs(q.yaw)*.4);if(a>.4){q.drift=0;q.charge=0;q.tier=0}}
      if(q.h<1)T.pads.forEach(p=>{if(Math.abs(gap(p[0]*T.L,q.s))<2.6&&Math.abs(p[1]-q.d)<2.6&&q.boost<.7){kick(q,1.1);q.fuel=Math.min(1,q.fuel+.12);ev("pad",q.id)}});
      if(q.h<2.2)for(const b of S.boxes)if(!b.off&&Math.abs(gap(b.s,q.s))<1.8&&Math.abs(b.d-q.d)<1.9+.5*up(q,"pockets")){b.off=4;q.got++;ev("box",q.id,b.n);if(!q.next&&!q.end)give(q,pick(q),.9)}
      if(q.h<2.2&&!q.end)S.stars.forEach((b,n)=>{if(!b.off&&Math.abs(gap(b.s,q.s))<1.6&&Math.abs(b.d-q.d)<1.7+.5*up(q,"pockets")){b.off=9;q.stars=Math.min(10,q.stars+1);ev("star",q.id,n)}});
      if(q.h<.6)for(const h of S.hazards)if(!(h.by===q.id&&h.t>25)&&Math.abs(gap(h.s,q.s))<1.4&&Math.abs(h.d-q.d)<1.5){h.t=0;hit(q,"grits",h.by)}
      if(q.h<1.6&&S.go)T.move.forEach((_,n)=>{const m=S.mover(n);if(Math.abs(gap(m.s,q.s))<2&&Math.abs(m.d-q.d)<2.3)hit(q,"move","")});
      if(q.h<2.4&&S.go)T.jet.forEach((j,n)=>{if(Math.abs(gap(j[0]*T.L,q.s))<2.2&&Math.abs(j[1]-q.d)<j[2]&&S.jet(n).on)hit(q,"jet","")});
      const lap=Math.floor(q.s/T.L);if(lap>q.lap){q.lap=lap;const time=S.t-(q.lapAt||S.go);if(!q.best||time<q.best)q.best=time;q.lapAt=S.t;if(!q.end){if(lap>=S.laps){q.end=S.t-S.go;ev("finish",q.id,q.place);if(!q.cpu&&!S.first)S.first=S.t}else ev("lap",q.id,lap+1)}}
    }
    /* things in flight */
    for(const z of S.shots){z.t-=dt;z.s+=z.v*dt;const to=z.to&&S.ships[z.to];if(z.k==="slipper"&&to){z.d+=clamp(to.d-z.d,-9*dt,9*dt)*(gap(to.s,z.s)<30?2:1);if(to.end)z.t=0}else{z.d+=z.dv*dt;if(Math.abs(z.d)>T.w+2){z.d=Math.sign(z.d)*(T.w+2);z.dv*=-1;ev("clack",z.by)}}
      for(const w of T.isles){const m=wide(w,gap(z.s,w.s)),e=z.d-w.d;if(m&&Math.abs(e)<m+.4){const g=Math.sign(e)||1;z.d=w.d+g*(m+.4);if(z.dv*g<0){z.dv*=-1;ev("clack",z.by)}}}
      for(const q of all())if(q.id!==z.by&&z.t>0&&(z.k==="conch"||!to||q===to)&&Math.abs(gap(q.s,z.s))<2.2&&Math.abs(q.d-z.d)<1.9){z.t=0;hit(q,z.k,z.by)}}
    S.shots=S.shots.filter(z=>z.t>0);
    const A=all();for(let a=0;a<A.length;a++)for(let b=a+1;b<A.length;b++){const p=A[a],q=A[b],g=gap(p.s,q.s),e=p.d-q.d;if(Math.abs(g)<3&&Math.abs(e)<2.1&&Math.abs(p.h-q.h)<1.4&&!p.warp&&!q.warp){const m=(2.1-Math.abs(e))/2*Math.sign(e||1)*.5;if(!p.gold)p.d+=m;if(!q.gold)q.d-=m;
      if(p.gold>0&&!q.gold)hit(q,"gold",p.id);else if(q.gold>0&&!p.gold)hit(p,"gold",q.id);else if(Math.abs(p.v-q.v)>5&&S.t-(S.bump||0)>.3){S.bump=S.t;ev("bump",p.id,q.id)}}}
    const men=A.filter(q=>!q.cpu);if(!S.done&&S.go&&(men.length?men.every(q=>q.end):A.every(q=>q.end)||S.first&&S.t-S.first>30)){S.done=true;ev("done")}
    if(!S.done&&S.first&&S.t-S.first>30){S.done=true;ev("done")}
  }
  const A0=q=>S.order.some(id=>{const r=S.ships[id];if(r===q)return false;const g=r.s-q.s;return g>3.5&&g<17&&Math.abs(r.d-q.d)<1.7&&r.v>15});
  const r2=v=>Math.round(v*100)/100,K=Object.keys(ITEMS),FL=["fast","spin","shield","cat","warp","wob","ice","fuzz","small","gold","trick","windy","tow"];
  const bits=a=>{let s="";for(let i=0;i<a.length;i+=4)s+=(parseInt(a.slice(i,i+4).map(b=>b.off?0:1).join("").padEnd(4,"0"),2)).toString(16);return s},unbits=(s,a)=>a.forEach((b,i)=>{b.off=parseInt(s[i>>2]||"0",16)>>(3-i%4)&1?0:1});
  S.flags=q=>FL.reduce((n,k,i)=>n|((k==="fast"?q.burn||q.boost>0:k==="windy"?q.wind>0:k==="tow"?q.draft>.4:q[k]>0)?1<<i:0),0);
  /* everything a cockpit needs, small enough for one message */
  S.snap=()=>[r2(S.t),S.go?1:0,all().map(q=>[r2(q.s),r2(q.d),r2(q.yaw),r2(q.v),r2(q.st),q.drift,r2(q.fuel),S.flags(q),q.item?K.indexOf(q.item):-1,q.place,q.end?r2(q.end):0,r2(q.h),q.tier,q.next?K.indexOf(q.next):-1,q.n,q.stars]),S.hazards.map(h=>[r2(h.s),r2(h.d)]),bits(S.boxes),bits(S.stars),S.shots.map(z=>[z.n,z.k==="conch"?0:1,r2(z.s),r2(z.d),r2(z.v)])];
  S.mirror=m=>{S.t=m[0];S.go=m[1];m[2].forEach((a,i)=>{const q=S.ships[S.order[i]];if(!q)return;q.net=a;if(q.seen==null||Math.abs(a[0]-q.s)>12){q.s=a[0];q.d=a[1];q.yaw=a[2]}q.seen=1;q.v=a[3];q.st=a[4];q.drift=a[5];q.fuel=a[6];FL.forEach((k,j)=>{q[k==="fast"?"boost":k==="windy"?"wind":k==="tow"?"draft":k]=a[7]>>j&1});q.burn=0;q.item=a[8]<0?null:K[a[8]];q.place=a[9];q.end=a[10];q.tier=a[12];q.next=a[13]<0?null:K[a[13]];q.n=a[14];q.stars=a[15];q.lap=Math.floor(a[0]/T.L)});S.hazards=m[3].map(h=>({s:h[0],d:h[1],t:9}));unbits(m[4],S.boxes);unbits(m[5],S.stars);S.shots=m[6].map(z=>({n:z[0],k:z[1]?"slipper":"conch",s:z[2],d:z[3],v:z[4]}))};
  /* between messages, keep everything rolling and ease onto the last word from the TV */
  S.glide=dt=>{all().forEach(q=>{if(!q.net)return;const a=q.net;a[0]+=q.v*Math.cos(a[2])*dt;q.s+=q.v*Math.cos(q.yaw)*dt+(a[0]-q.s)*Math.min(1,dt*9);q.d+=(a[1]-q.d)*Math.min(1,dt*11);q.yaw+=(a[2]-q.yaw)*Math.min(1,dt*11);q.h+=(a[11]-q.h)*Math.min(1,dt*14)});S.shots.forEach(z=>{z.s+=z.v*dt})};
  S.input=(id,i)=>{const q=S.ships[id];if(q)q.in=i};S.start=()=>{S.go=S.t||.001};S.rank=rank;S.all=all;S.gap=gap;S.step=step;
  S.keep=()=>({t:S.t,go:S.go,first:S.first,lastLap:S.lastLap||0,ships:S.ships,hazards:S.hazards,off:S.boxes.map(b=>b.off)});
  S.load=o=>{["t","go","first","lastLap","hazards"].forEach(k=>{S[k]=o[k]});all().forEach(q=>Object.assign(q,o.ships[q.id],{in:{x:0,b:0,d:0,i:0},si:0}));S.boxes.forEach((b,i)=>{b.off=o.off[i]})};return S;
}
return {UPS,make,track,at,wide,row,JET,TRACKS,CUPS,ITEMS,CAP,RAMP,RISE};
})();
