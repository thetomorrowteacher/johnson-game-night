/* Ride Out: the twenty rides, their tracks and the rules. No drawing and no camera here.
   GN_RIDE.make({level,seed,n,len,wild}) builds the same ride on every screen, so the TV only has to say what time it is and who got what.
   Everything a rider meets is placed on the room they are sitting in: F the wall with the TV, L and R the side walls, C the ceiling, D the floor.
   Distances are meters. The rider's eyes are at 0,0,0, x is right, y is up, -z is toward the TV. */
window.GN_RIDE=(function(){
"use strict";
const DT=1/20,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const ROOM={d:2.7,b:1.7,l:2,r:2,up:1.35,dn:1.1};
const SIDES={F:"the TV wall",L:"the left wall",R:"the right wall",C:"the ceiling",D:"the floor"};

/* open: [second, surface, how much of it breaks away 0..1]. Times are for a ride of 100 seconds and stretch with the length.
   path: what the track does, over and over until the ride ends. from: which surfaces the Static's bugs like. bug: what they look like here. */
const LEVELS=[
  {id:"liftoff",name:"Lift Off",where:"Straight up from the driveway",say:"The roof comes off, and the couch goes up.",sky:"launch",bug:"mite",speed:15,easy:1,
    open:[[4,"C",1],[16,"F",1],[34,"L",.8],[34,"R",.8],[52,"D",.8]],from:"FFCCCLRD",path:["climb","climb","left","float","drop","right","climb","bumps","drop","left","cork"],
    lines:[[2,"Buckle up. Oh. It's a couch. Hold a pillow."],[5,"There goes the ceiling. I'll put it back."],[36,"Say bye to the clouds."],[54,"Don't look down. Okay, look down."]]},
  {id:"bluff",name:"Bluff City Dive",where:"Neo Memphis, 2147",say:"Through the TV and down between the towers.",sky:"city",bug:"drone",speed:18,
    open:[[4,"F",1],[14,"L",1],[18,"R",1],[42,"C",.8],[60,"D",.9]],from:"FFLLRRCD",path:["flat","drop","left","right","climb","loop","right","bumps","left","drop","climb"],
    lines:[[2,"Next stop, Memphis. Through your TV."],[16,"Mind the billboards."],[40,"The Pyramid's on your right. Wave."]]},
  {id:"rings",name:"Ring Slide",where:"Saturn",say:"The walls slide away and the whole couch leans.",sky:"rings",bug:"mite",speed:19,
    open:[[4,"L",1],[5,"R",1],[18,"F",1],[36,"D",1],[58,"C",1]],from:"FLLRRD",path:["left","right","left","cork","right","drop","left","right","climb","cork"],
    lines:[[2,"Lean with it. Like the back of the church bus."],[20,"That's Saturn. It would float in a bathtub, if you had the tub."],[60,"Nothing over your head but ice."]]},
  {id:"reef",name:"Under Nassau",where:"The Blue Hole, 200 feet down",say:"The floor opens and the sea comes up around you.",sky:"reef",bug:"jelly",speed:11,easy:1,
    open:[[4,"D",1],[16,"F",.9],[30,"L",.8],[30,"R",.8],[50,"C",.8]],from:"FFDDDLRC",path:["dive","left","flat","right","dive","climb","left","bumps","right","climb"],
    lines:[[2,"Lift your feet. The floor's about to get wet."],[18,"Hold your breath. I'm kidding. Breathe."],[52,"That's the top of the water, way up there."]]},
  {id:"junk",name:"Junkanoo Flyover",where:"Bay Street, on parade night",say:"Drums on every side, and the couch dances.",sky:"junk",bug:"bat",speed:14,easy:1,
    open:[[4,"F",1],[10,"L",1],[16,"R",1],[30,"D",.7],[46,"C",1]],from:"FFLLRRC",path:["left","right","bumps","left","right","climb","drop","bumps","right","left"],
    lines:[[2,"You hear cowbells? Good. So do I."],[12,"Rushin' down Bay Street!"],[48,"Look up. Feathers for days."]]},
  {id:"dream",name:"Upside Down Dream",where:"Inside Morpheus' dream",say:"The ceiling turns into the floor. Good luck.",sky:"dream",bug:"jelly",speed:12,
    open:[[4,"C",.6],[12,"D",.6],[26,"F",1],[44,"L",1],[44,"R",1],[60,"C",1],[60,"D",1]],from:"CCCDDDFLR",path:["float","flip","left","float","right","flip","climb","cork","left","flip","drop"],
    lines:[[2,"This one's my dream. Ignore the stairs."],[14,"Which way is up? I never decided."],[46,"I keep my best doors out here."]]},
  {id:"lava",name:"The Floor Is Lava",where:"Under a volcano on Io",say:"Feet up. They come from the floor.",sky:"lava",bug:"ember",speed:17,
    open:[[4,"D",1],[24,"F",1],[44,"L",.9],[44,"R",.9],[64,"C",.7]],from:"DDDDDDFLR",path:["flat","drop","bumps","left","climb","right","drop","bumps","loop","left"],
    lines:[[2,"I need everybody's feet off the floor. Right now."],[6,"The floor is lava. I did say."],[46,"It's 1,600 degrees out there. Stay on the couch."]]},
  {id:"kitchen",name:"Big Mama's Moon Kitchen",where:"The Moon, and you are two inches tall",say:"The couch shrinks. Mind the skillet.",sky:"kitchen",bug:"mite",speed:14,easy:1,
    open:[[4,"R",1],[10,"L",1],[20,"F",1],[36,"C",1],[56,"D",.8]],from:"FFLLRRDDC",path:["left","climb","right","drop","bumps","left","flat","right","climb","drop"],
    lines:[[2,"Hold still. I'm making you small."],[12,"That's a skillet. We're not staying for dinner."],[38,"If Big Mama looks over here, act like salt."]]},
  {id:"train",name:"Midnight Train",where:"Somewhere past Clarksdale, 1926",say:"Lights out. You only see where you point.",sky:"train",bug:"bat",dark:1,speed:16,
    open:[[4,"F",1],[14,"L",1],[14,"R",1],[40,"C",.9],[62,"D",.7]],from:"FLLLRRRC",path:["flat","bumps","left","flat","right","drop","bumps","climb","left","right"],
    lines:[[2,"Lights out. Your phone is the flashlight."],[16,"Something's in those trees. Point at it."],[42,"No moon till Memphis."]]},
  {id:"static",name:"Inside the Static",where:"Its own house",say:"Every wall opens, and it knows you're home.",sky:"static",bug:"drone",speed:19,
    open:[[4,"F",.5],[9,"C",.5],[14,"L",.6],[19,"R",.6],[24,"D",.6],[34,"F",1],[42,"C",1],[50,"L",1],[50,"R",1],[58,"D",1]],from:"FFLLRRCCDD",path:["bumps","cork","left","drop","flip","right","loop","bumps","climb","left","cork"],
    lines:[[2,"This is where it lives. Stay close."],[26,"It's copying your walls. Break them."],[52,"It's scared of you. Keep going."]]},
  /* the travels: real places, moved to another time, another history or another planet. Drawn in ride-worlds.js */
  {id:"spice",name:"Spice Wind",where:"Zanzibar, in a history where the boats learned to fly",say:"Sails on both sides, and clove smoke in the air.",sky:"spice",bug:"kite",speed:14,easy:1,
    open:[[4,"L",1],[10,"R",1],[22,"F",1],[38,"D",.9],[56,"C",1]],from:"FLLRRRD",path:["float","left","climb","right","bumps","dive","left","float","right","climb"],
    lines:[[2,"Smell that? Cloves. You can't? Pretend."],[12,"Wave at the boats. They have the right of way."],[40,"That's Stone Town, way down there."]]},
  {id:"giants",name:"The Giants of Galway",where:"The west of Ireland, before anybody wrote it down",say:"They're asleep. Keep it that way.",sky:"giants",bug:"bat",speed:16,
    open:[[4,"F",1],[14,"R",1],[24,"L",1],[40,"C",1],[60,"D",.8]],from:"FFLRRCD",path:["climb","left","drop","right","flat","climb","bumps","left","dive","right"],
    lines:[[2,"Whisper. I mean it."],[16,"That's not a hill. Hills don't snore."],[42,"Mind the sheep. They were here first."]]},
  {id:"falls",name:"The Falls That Fall Up",where:"Plitvice Nine, a planet that is all lakes",say:"The water goes the wrong way, and so do you.",sky:"falls",bug:"jelly",speed:14,easy:1,
    open:[[4,"D",1],[12,"C",1],[26,"L",1],[32,"R",1],[50,"F",1]],from:"DDCCLRF",path:["climb","float","left","climb","right","float","drop","left","climb","bumps"],
    lines:[[2,"Forget what you know about water."],[14,"See? Up. It does that here."],[52,"Every lake is a different blue. Pick one."]]},
  {id:"clock",name:"Thirteen O'Clock",where:"Prague, inside the clock, at an hour that isn't real",say:"Gears on every side. Don't touch anything.",sky:"clock",bug:"gear",speed:16,
    open:[[4,"F",1],[13,"C",1],[26,"L",1],[30,"R",1],[52,"D",1]],from:"FFLLRRCC",path:["bumps","right","climb","cork","left","drop","right","bumps","left","cork"],
    lines:[[2,"Everybody sync your watches. Now ignore them."],[15,"Somebody added an extra hour. I like it in here."],[54,"If it bongs, cover your ears."]]},
  {id:"canals",name:"The Canals of Mars",where:"New Venice, 2300",say:"Red rock, blue water, and boats that don't stop.",sky:"canals",bug:"mite",speed:17,
    open:[[4,"D",1],[15,"L",1],[19,"R",1],[34,"F",1],[58,"C",1]],from:"FDDLLRR",path:["flat","left","right","bumps","left","drop","right","climb","left","right"],
    lines:[[2,"Welcome to Mars. Keep your hands in the couch."],[17,"They built it all again, out here. Even the bridges."],[60,"Two moons tonight. One's just showing off."]]},
  {id:"lantern",name:"Lantern River",where:"Hoi An, on the night a thousand years meet",say:"Every light is a wish. Let them go by.",sky:"lantern",bug:"kite",speed:12,easy:1,
    open:[[4,"C",1],[14,"F",1],[26,"L",1],[30,"R",1],[48,"D",1]],from:"CCFFLRD",path:["float","left","flat","right","float","climb","left","dive","right","float"],
    lines:[[2,"Look up first. Trust me."],[16,"Make a wish. Not out loud."],[50,"And there's the river. Same lights, twice."]]},
  {id:"garden",name:"Supertree City",where:"Singapore, 2250",say:"The trees run the city now, and they're good at it.",sky:"garden",bug:"drone",speed:18,
    open:[[4,"F",1],[12,"R",1],[20,"L",1],[36,"C",1],[58,"D",.9]],from:"FFLLRRC",path:["climb","right","left","loop","drop","right","climb","left","bumps","cork"],
    lines:[[2,"This whole city breathes. You can feel it."],[22,"Those trees are taller than your school."],[38,"No littering. The trees will know."]]},
  {id:"gold",name:"City of Gold",where:"Two miles under Johannesburg, 2199",say:"Down the old mine, where the gold sings.",sky:"gold",bug:"ember",dark:1,speed:18,
    open:[[4,"D",1],[16,"F",1],[28,"L",1],[32,"R",1],[54,"C",1]],from:"DDFFLLRR",path:["dive","drop","left","bumps","right","drop","climb","left","loop","right"],
    lines:[[2,"Going down. Pop your ears."],[18,"Point your phone. The gold shines back."],[34,"They call it Egoli. The place of gold."]]},
  {id:"bazaar",name:"The Bazaar Between Worlds",where:"Istanbul, one street past the last one",say:"Carpets, lamps, and a price for everything.",sky:"bazaar",bug:"kite",speed:15,
    open:[[4,"L",1],[8,"R",1],[24,"F",1],[42,"C",1],[60,"D",.8]],from:"FLLLRRRC",path:["left","bumps","right","left","climb","right","float","drop","left","right"],
    lines:[[2,"Don't touch it unless you're buying it."],[14,"For you, half price. It's always half price."],[44,"That carpet's faster than this couch. Rude."]]},
  {id:"iron",name:"Iron Sky",where:"Paris, 1889, the way the inventors dreamed it",say:"Balloons, brass and a tower that never stops.",sky:"iron",bug:"gear",speed:17,
    open:[[4,"F",1],[14,"C",1],[24,"L",1],[28,"R",1],[50,"D",1]],from:"FFCCLR",path:["climb","climb","right","float","left","drop","loop","right","climb","left"],
    lines:[[2,"It's 1889 and nobody told them they couldn't."],[16,"Honk at the balloons. They love it."],[52,"In this one, the tower kept going up."]]}
];
const byId={};LEVELS.forEach(l=>byId[l.id]=l);
/* [seconds, pitch in degrees, turn in degrees a second (left is +), speed times, extra] */
const SEG={flat:[4,0,0,1],climb:[5,20,3,.75],drop:[4.5,-38,0,1.75],dive:[6,-24,2,.9],left:[6,-3,24,1.1],right:[6,3,-24,1.1],float:[5,6,5,.6],bumps:[5,0,6,1.1,"bumps"],loop:[5,0,4,1.35,"loop"],cork:[5,0,5,1.2,"cork"],flip:[7,2,-6,.8,"flip"]};
const MOVE={left:"left",right:"right",drop:"up",dive:"down",loop:"up"},SAY={left:"Lean left!",right:"Lean right!",up:"Hands up! Point at the ceiling!",down:"Point at the floor!"};
const HOLD=.35,LEAP=.9,SPAN={easy:8.5,hard:7};

function rng(seed){let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
/* a level can be named by the settings, or handed over whole */
const level=id=>byId[id]||LEVELS[0];

/* ---------- the track: where the couch is and which way it points, every twentieth of a second ---------- */
function track(L,T,wild,rand){
  const n=Math.ceil(T/DT)+2,P=new Float32Array(n*3),A=new Float32Array(n*3),V=new Float32Array(n),segs=[];
  let t=5,i=Math.floor(rand()*2);while(t<T-6){let k=L.path[i++%L.path.length];if(!wild&&/loop|cork|flip/.test(k))k=k==="flip"?"float":"bumps";const len=SEG[k][0];if(t+len>T-5)break;segs.push({k,t,len});t+=len}
  let x=0,y=0,z=0,yaw=0,pitch=0,roll=0,v=0,turn=0,j=0;
  for(let q=0;q<n;q++){
    const now=q*DT;while(j<segs.length-1&&now>=segs[j].t+segs[j].len)j++;const s=now>=5&&now<T-5&&segs[j]&&now>=segs[j].t&&now<segs[j].t+segs[j].len?segs[j]:null,d=s?SEG[s.k]:SEG.flat,u=s?(now-s.t)/s.len:0;
    const go=now<4?0:ease((now-4)/2.5)*(1-ease((now-T+4)/3)),calm=wild?1:.7;
    v+=(L.speed*d[3]*go*(wild?1:.85)-v)*Math.min(1,DT*1.6);turn+=((s?d[2]*calm*Math.sin(Math.min(1,u*1.15)*Math.PI):0)-turn)*Math.min(1,DT*3);yaw+=turn*Math.PI/180*DT;
    /* the track wanders back to where it should be, so it never sinks for the whole ride */
    pitch+=(((s?d[1]*calm:0)+clamp(((L.id==="liftoff"?now*2.2:0)-y)*.35,-13,13))*Math.PI/180-pitch)*Math.min(1,DT*1.5);roll+=(turn*Math.PI/180*(wild?1.25:.7)-roll)*Math.min(1,DT*3);
    let p=pitch,r=roll;if(s&&d[4]==="loop")p+=ease(u)*TAU;if(s&&d[4]==="cork")r+=ease(u)*TAU;if(s&&d[4]==="flip")r+=Math.PI*ease(u*3)*(1-ease(u*3-2));if(s&&d[4]==="bumps")p+=Math.sin(u*Math.PI*6)*.09*calm*Math.sin(u*Math.PI);
    P.set([x,y,z],q*3);A.set([p,yaw,r],q*3);V[q]=v;
    x+=-Math.sin(yaw)*Math.cos(p)*v*DT;y+=Math.sin(p)*v*DT;z+=-Math.cos(yaw)*Math.cos(p)*v*DT;
  }
  return {n,P,A,V,segs};
}
function pose(K,t){const f=clamp(t/DT,0,K.n-1.001),i=Math.floor(f),k=f-i,o=[0,0,0,0,0,0,0];for(let c=0;c<3;c++){o[c]=mix(K.P[i*3+c],K.P[i*3+3+c],k);o[3+c]=mix(K.A[i*3+c],K.A[i*3+3+c],k)}
  o[6]=mix(K.V[i],K.V[i+1],k);return o}

/* ---------- the plan of a ride: what opens, who comes, when to lean ---------- */
function make(o){
  const L=level(o.level),T=o.len||100,n=Math.max(1,o.n||1),f=T/100,wild=o.wild!==false,rand=rng((o.seed||1)*7919+LEVELS.indexOf(L)*104729),K=track(L,T,wild,rand);
  const open=L.open.map(([t,s,a])=>[t<5?t:t*f,s,a]),boss=[T-25,T-7],foes=[],moves=[],span=L.easy?SPAN.easy:SPAN.hard;
  /* how much of a surface is gone at a second. Everything grows back in the last five. */
  const gone=(s,t)=>{let a=0;for(const q of open)if(q[1]===s&&t>=q[0])a=Math.max(a,mix(a,q[2],ease((t-q[0])/1.6)));if(t>boss[0])a=Math.max(a,mix(a,s==="F"?1:.75,ease((t-boss[0])/2)));return a*(1-ease((t-T+4.6)/2.6))};
  const add=(k,s,t0,t1,hp,more)=>foes.push(Object.assign({id:foes.length,k,s,t0,t1,hp,u:.16+rand()*.68,v:.18+rand()*.64,w:rand()*TAU},more||{}));
  let last="";const pick=()=>{let s;do s=L.from[Math.floor(rand()*L.from.length)];while(s===last&&rand()<.7);return last=s};
  const every=clamp(3.1-n*.42,1.15,2.7)*(L.easy?1.12:1);let t=7,c=0;
  for(;t<boss[0]-3;t+=every*(.75+rand()*.5)*mix(1.25,.85,t/T)){
    const s=pick(),fly=c++%3===1&&gone(s,t)>.72;add(fly?"fly":"bug",s,t,t+span+(fly?1.5:0),1);
    if(c%4===0)["F","L","R","C","D"].filter(q=>gone(q,t)>.6).slice(0,2).forEach(q=>add("spark",q,t+.8,t+6,1));
  }
  add("cat",rand()<.5?"L":"R",T*.42,T*.42+7,1,{u:.8,v:.5});
  /* the Static itself: weak spots light up around the room, one after another */
  const spots=["F","L","R","C","F","D","F"],step=(boss[1]-boss[0]-3)/spots.length;spots.forEach((s,i)=>add("node",s,boss[0]+2+i*step,boss[0]+2+i*step+4.4,1+Math.ceil(n*.5),{u:.25+rand()*.5,v:.3+rand()*.4}));
  foes.sort((a,b)=>a.t0-b.t0).forEach((q,i)=>q.id=i);
  let free=11;K.segs.forEach(s=>{const m=MOVE[s.k];if(!m||s.t<free||s.t>boss[0]-4||moves.length>=8)return;moves.push({i:moves.length,k:m,t0:s.t+.2,t1:s.t+3.8,say:SAY[m]});free=s.t+13});
  const lines=L.lines.map(([a,s])=>[a<7?a:a*f,s]).concat([[boss[0]+.2,"That's the Static! Hit the lights when they come on."],[T-4.4,"And that's your living room. Everything back where it was."]]);
  return {L,T,n,wild,K,open,gone,foes,moves,boss,lines,pose:t=>pose(K,t),nodes:foes.filter(q=>q.k==="node").length};
}

/* ---------- where something is, in the rider's own room ---------- */
function spot(s,u,v,R,inset){
  const i=inset||0,x=mix(-R.l,R.r,u),z=mix(-R.d,R.b*.25,v),y=mix(-R.dn,R.up,v),zs=mix(-R.d,R.b*.25,u);
  return s==="F"?[x,y,-R.d+i]:s==="L"?[-R.l+i,y,zs]:s==="R"?[R.r-i,y,zs]:s==="C"?[x,R.up-i,z]:[x,-R.dn+i,z];
}
function where(q,t,R){
  const a=t-q.t0,sp=q.k==="node"?0:1,u=clamp(q.u+Math.sin(a*.9+q.w)*.1*sp,.06,.94),v=clamp(q.v+Math.cos(a*.7+q.w)*.1*sp,.06,.94);
  if(q.k==="cat"){const k=a/(q.t1-q.t0),d=q.s==="L"?1:-1;return [d*mix(-R.l*.85,R.r*.85,k),Math.sin(a*2)*.12+R.up*.25,-R.d*.72]}
  const p=spot(q.s,u,v,R,q.k==="node"?.12:.1),far=q.k==="fly"?mix(5,1.25,ease(a/(q.t1-q.t0-LEAP))):q.k==="spark"?2.3+Math.sin(a*1.4+q.w)*.3:1;p[0]*=far;p[1]*=far;p[2]*=far;
  if(q.k==="bug"||q.k==="fly"){const k=ease((t-(q.t1-LEAP))/LEAP);if(k>0)return [p[0]*(1-k),mix(p[1],-.4,k),mix(p[2],-.85,k)]}
  return p;
}
const SIZE={bug:.2,fly:.3,spark:.3,cat:.34,node:.28},alive=(q,t)=>t>=q.t0&&t<q.t1;
/* What is under the crosshair? dir is the way the phone points. Small and far things get help, so nobody needs a steady hand. */
function aim(ride,t,dir,R,dead,help){
  let best=null,b=9;for(const q of ride.foes){if(!alive(q,t)||dead[q.id]!=null||t-q.t0<HOLD&&q.k!=="node")continue;const p=where(q,t,R),m=Math.hypot(...p)||1,a=Math.acos(clamp((p[0]*dir[0]+p[1]*dir[1]+p[2]*dir[2])/m,-1,1)),lim=Math.max(Math.atan(SIZE[q.k]*1.25/m),(help||6)*Math.PI/180);if(a<lim&&a/lim<b){b=a/lim;best=q}}
  return best;
}

/* ---------- the rules. The TV runs this, or the phone itself when somebody rides alone ---------- */
const PTS={bug:10,fly:15,spark:5,cat:30,node:20},HEARTS=3;
function game(ride,pids,lives){
  const S={t:0,hull:100,lives:lives==null?HEARTS:lives,dead:{},hits:{},pts:{},got:{},moved:{},by:{},ev:[],over:0,done:0,nodes:0,wins:0};let next=0,safe=0,judged=0;
  pids.forEach(p=>{S.pts[p]=0;S.got[p]={bug:0,move:0,cat:0,node:0};S.by[p]={};S.moved[p]=0});
  const allow=4+ride.n;let leftover=[];
  const hurt=(d,q)=>{if(S.t<safe||S.over)return;S.hull-=d*(1-.12*(S.belt||0));S.ev.push(["hurt",q]);if(S.hull<=0.5){S.lives--;S.ev.push(["heart",S.lives]);safe=S.t+5;if(S.lives<=0){S.hull=0;S.over=1}else S.hull=100}};
  /* hits: how often this phone has hit each thing so far. moves: a bit for every lean it made. Both are totals, so a lost message does no harm */
  S.input=(pid,hits,moves)=>{
    const mine=S.by[pid];if(!mine||S.over||S.done)return;
    for(const id in hits){const q=ride.foes[id],n=Math.min(30,hits[id]|0);if(!q||S.dead[id]!=null||S.t<q.t0-.4||S.t>q.t1+.7||n<=(mine[id]||0))continue;const add=n-(mine[id]||0);mine[id]=n;S.hits[id]=(S.hits[id]||0)+add;
      if(q.k==="node"&&S.hits[id]<q.hp){S.pts[pid]+=4*add;S.ev.push(["hit",id,pid]);continue}
      S.dead[id]=pid;S.pts[pid]+=PTS[q.k];if(q.k==="node"){S.nodes++;S.got[pid].node++}else if(q.k==="cat"){S.got[pid].cat++;S.hull=Math.min(100,S.hull+35+15*((S.treats||{})[pid]||0))}else if(q.k!=="spark")S.got[pid].bug++;S.ev.push(["pop",+id,pid])}
    const m=moves&~S.moved[pid];if(m)ride.moves.forEach(q=>{if(m>>q.i&1&&S.t>q.t0-.3&&S.t<q.t1+.8){S.moved[pid]|=1<<q.i;S.pts[pid]+=10;S.got[pid].move++;S.ev.push(["move",q.i,pid])}});
  };
  S.step=dt=>{
    if(S.over||S.done)return;S.t+=dt;while(next<ride.foes.length&&ride.foes[next].t0<=S.t)leftover.push(ride.foes[next++]);
    leftover=leftover.filter(q=>{if(S.dead[q.id]!=null)return false;if(S.t<q.t1+.25)return true;if(q.k==="bug"||q.k==="fly"){S.ev.push(["leak",q.id]);hurt(100/allow,q.id)}return false});
    while(judged<ride.moves.length&&S.t>ride.moves[judged].t1+.8){const q=ride.moves[judged++],c=pids.filter(p=>S.moved[p]>>q.i&1).length;S.ev.push(["lean",q.i,c]);if(c*2<pids.filter(p=>!S.away||!S.away[p]).length)hurt(12,null)}
    if(!S.final&&S.t>ride.boss[1]+.6){S.final=1;S.beat=S.nodes>=Math.ceil(ride.nodes*.55);S.ev.push(["boss",S.beat?1:0]);if(!S.beat){safe=0;S.hull=1;hurt(200,null)}}
    if(S.t>=ride.T&&!S.over)S.done=1;
  };
  S.snap=()=>({t:+S.t.toFixed(2),h:Math.round(S.hull),l:S.lives,d:Object.keys(S.dead).filter(i=>S.t-ride.foes[i].t0<12).map(i=>[+i,pids.indexOf(S.dead[i])]),p:pids.map(p=>S.pts[p]),n:Object.fromEntries(ride.foes.filter(q=>q.k==="node"&&alive(q,S.t)).map(q=>[q.id,S.hits[q.id]||0])),b:S.final?S.beat?1:2:0,w:S.wait?1:0,o:S.over});
  S.keep=()=>JSON.parse(JSON.stringify({t:S.t,hull:S.hull,lives:S.lives,dead:S.dead,hits:S.hits,pts:S.pts,got:S.got,moved:S.moved,by:S.by,nodes:S.nodes,final:S.final||0,beat:S.beat||false,judged}));
  S.load=d=>{judged=d.judged||0;Object.assign(S,d);next=0;leftover=[];S.ev.length=0;while(next<ride.foes.length&&ride.foes[next].t1<=S.t)next++;safe=S.t+3};
  return S;
}
/* the next ride: one this screen has not seen for a while */
function fresh(seen,skip){const s=(seen||[]).filter(id=>byId[id]),l=LEVELS.map(q=>q.id).filter(id=>!(skip||[]).includes(id)),un=l.filter(id=>!s.includes(id));return un.length?un[Math.floor(Math.random()*un.length)]:l.sort((a,b)=>s.lastIndexOf(a)-s.lastIndexOf(b))[0]||LEVELS[0].id}
return {LEVELS,ROOM,SIDES,SIZE,HEARTS,LEAP,make,game,level,where,spot,aim,alive,ease,mix,clamp,rng,fresh};
})();
