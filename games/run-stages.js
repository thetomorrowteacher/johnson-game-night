/* Run It Back: the kit a stage is laid with, and the first ten worlds (games/run-more.js adds six more, a Side B for each, and the plan of every stage; games/run-parts.js has the parts).
   Nothing here draws or moves: games/run-sim.js plays a stage, games/run-worlds.js dresses it.
   A stage is laid from left to right with a small kit. Inside a piece, `off` is metres from where that piece starts and `dy` is metres above it.
   A normal jump clears about 2.5 up and 5 across, so keep steps under 2.2 and gaps under 4.2. tools/run-check.js plays every stage and says if one can't be finished. */
window.GN_STAGES=(function(){
"use strict";
function lay(fn){
  const L={solids:[],thin:[],movers:[],gates:[2],pads:[],boards:[],bots:[],bars:[],recs:[],jets:[],springs:[],winds:[],hints:[],traps:[],drips:[],doors:[],rooms:[],chases:[],climbs:[],tapes:[],parts:[]};let x=-10,y=0,s=-10;
  const K={
    to(ny){y=ny;return K},
    run(w,o){s=x;L.solids.push(Object.assign({x,w,y,h:7,k:"ground"},o));x+=w;return K},
    /* a gap with an arc of records over it, so the jump shows itself */
    gap(w,bare){if(!bare)K.recAt(x+w/2-1.2,y+2.1,3,1.2,.7);x+=w;return K},
    skip(w){s=x;x+=w;return K},
    recAt(rx,ry,n,step,arc,up){for(let i=0;i<n;i++)L.recs.push([rx+i*(step||0),ry+(arc&&n>1?Math.sin(i/(n-1)*Math.PI)*arc:0)+i*(up||0)]);return K},
    rec(off,dy,n,step,arc,up){return K.recAt(s+off,y+dy,n,step==null?1.3:step,arc,up)},
    thin(off,dy,w,o){L.thin.push(Object.assign({x:s+off,w,y:y+dy},o));return K},
    mover(off,dy,w,ax,ay,T){L.movers.push({x:s+off,w,y:y+dy,ax,ay,T});return K},
    bot(k,off,dy,a,b){L.bots.push([k,s+off,y+(dy||0),a==null?null:s+a,b==null?null:s+b]);return K},
    bar(off,dy,r,v){L.bars.push({x:s+off,y:y+dy,r,v});return K},
    jet(off,T,ph,h){L.jets.push({x:s+off,y,T:T||3,ph:ph||0,h:h||3.4});return K},
    spring(off,dy,v){L.springs.push({x:s+off,y:y+(dy||0),v:v||18.5});return K},
    wind(a,b,v){L.winds.push({a:s+a,b:s+b,v});return K},
    gate(off){L.gates.push(s+off);return K},
    /* a wall too tall to jump: Sahab waits at the foot of it */
    wall(h,w,o){L.hints.push([x-10,"Stand on Sahab to bounce up the wall."]);L.pads.push({x:x-2.4,y,nap:o&&o.nap});K.recAt(x-2.4,y+3.4,3,0,0,1.1);y+=h;return K.run(w,{k:"wall",h:h+7})},
    /* a gap too wide to jump: Sahab turns into a hoverboard */
    ride(len){s=x;L.hints.push([x-7,"Everybody on the hoverboard."]);L.boards.push({x0:x+3,x1:x+len-3,y,w:5.6});x+=len;return K},
    /* things that hurt and keep their own time: a press, a gun, a ball on a chain, a blade. games/run-sim.js (TRAP) says where each one is */
    press(off,T,ph,h){L.traps.push({k:"press",x:s+off,y,T,ph:ph||0,h:h||4.6,w:1.1});return K},
    gun(off,dy,dir,T,ph,len){L.traps.push({k:"gun",x:s+off,y:y+dy,dir,T,ph:ph||0,len,v:6.5});return K},
    swing(off,dy,r,amp,T,ph){L.traps.push({k:"swing",x:s+off,y:y+dy,r,amp,T,ph:ph||0});return K},
    saw(off,dy,ax,ay,T,ph){L.traps.push({k:"saw",x:s+off,y:y+dy,ax,ay,T,ph:ph||0});return K},
    drip(off,dy){L.drips.push({x:s+off,y:y+dy,fy:y});return K},
    /* a roof you can also walk on */
    slab(off,dy,w){L.solids.push({x:s+off,w,y:y+dy,h:.7,k:"slab"});return K},
    wheel(off,dy,r,n,w,T){for(let i=0;i<n;i++)L.movers.push({x:s+off-w/2,w,y:y+dy,r,T,ph:i/n,cx:s+off,cy:y+dy});return K},
    vine(off,dy,rx,ry,w,T,ph){L.movers.push({x:s+off-w/2,w,y:y+dy,rx,ry,T,ph:ph||0});return K},
    /* lamps: [how far, how high, [steps to get up there]] from this piece. hold: they go out again after a while */
    door(off,lamps,hold){L.doors.push({a:s-9,x:s+off,y,lamps:lamps.map(([a,b,via])=>({x:s+a,y:y+b,via:(via||[]).map(v=>[s+v[0],y+v[1]])})),hold:!!hold});return K},
    room(a,b,waves){L.rooms.push({a:s+a,b:s+b,y,waves});return K},
    chase(off,v){L.chases.push({a:s+off,b:1e9,v});return K},
    chaseEnd(off){L.chases[L.chases.length-1].b=x+off;return K},
    climb(a,b,nodes,h,v){L.climbs.push({a:s+a,b:s+b,y,top:y+h,v,nodes:nodes.map(q=>[s+q[0],y+q[1]])});return K},
    tape(off,dy){L.tapes.push({x:s+off,y:y+dy});return K},
    /* which part starts where: only for tools/run-check.js, to say what hit somebody */
    part(k,n){L.parts.push([x,k+n]);return K},
    hint(t){L.hints.push([x-3,t]);return K},
    end(w){s=x;L.solids.push({x,w:w+30,y,h:7,k:"ground"});L.end=x+w;return K}
  };
  fn(K);if(L.gates.length<5)console.warn("a stage needs five gates");
  /* where the boss waits: a flat floor that every stage shares, so a fight is about the boss and not the ground */
  /* three golden tapes in every stage: one from each third of the places where one could be */
  const q=L.tapes;if(q.length>3)L.tapes=[0,1,2].map(i=>q[Math.floor((i+.5)/3*q.length)]);
  const E=L.end;L.arena={a:E+1.5,b:E+20,mid:E+12,teeth:E+18.8,x:E+24,y};return L;
}

/* zones: what the TV calls each of the five parts. tip: the one thing worth knowing there; it shows for a few seconds and goes away.
   boss.moves: one list for each part of the fight (games/run-sim.js knows the moves). w and h: half its width and its height. */
const LIST=[
{id:"yard",name:"The Ring Yard",where:"Saturn's rings, 2164",say:"The first crate of records is in a scrapyard on Saturn's rings. Watch the belts.",
  zones:["The loading dock","The crusher wall","The long gap","The spinning arm","The last stretch"],tips:["Jump on bots. The red spiky ones need a power.","Something big is up ahead."],
  boss:{id:"clamp",name:"Big Clamp",moves:[["aim","roll","aim","pull"],["aim","aim","roll","aim","pull"]],w:1.45,h:2.1}},
{id:"bluff",name:"Bluff City Rooftops",where:"Neo Memphis, 2147",say:"Memphis soul is locked in a speaker on the rooftops. Mind the steam.",
  zones:["Rooftop row","The big sign","Over the avenue","The steam works","The last roof"],tips:["Steam shoots up right after it hisses.","You can hear the bass from here."],
  boss:{id:"feedback",name:"DJ Feedback",moves:[["waves","low","heat"],["waves","low","high","waves","heat"]],w:1.7,h:3}},
{id:"cay",name:"Junkanoo Cay",where:"The Bahamas, parade morning",say:"The goatskin drums still work. Bounce on them to reach the parade records.",
  zones:["Down on the dock","Floating barrels","Out past the reef","Drum row","The far beach"],tips:["Bounce on the drums.","That shell just moved."],
  boss:{id:"conch",name:"King Conch",moves:[["charge"],["roll","charge","waves","charge"]],w:1.6,h:2.1}},
{id:"europa",name:"Under Europa",where:"Jupiter's ice moon",say:"Cool jazz, on ice. The floor is slick, so start stopping early.",
  zones:["The thin ice","Geyser hall","The ice shelf","The deep crossing","The cold door"],tips:["Ice is slick. Let go early.","Somebody big is stomping."],
  boss:{id:"frost",name:"Big Frosty",moves:[["hop","hop","slam"],["rain","hop","hop","hop","slam"]],w:1.6,h:2.5,quake:1}},
{id:"kesh",name:"The Dunes of Kesh",where:"A desert with two suns",say:"The oldest drum songs are out past the gate. The wind has opinions.",
  zones:["The old road","Windy ridge","The high wall","The long dune","The buried court"],tips:["Old stones fall. Don't stand around.","The sand is moving."],
  boss:{id:"claws",name:"Sandy Claws",moves:[["dig","digup"],["dig","dig","rain","digup"]],w:1.6,h:1.9}},
{id:"polly",name:"Planet Polly",where:"A jungle that glows in the dark",say:"The birds here learned every song we lost. Bounce on the mushrooms.",
  zones:["The glow path","The vines","Mushroom hop","The canopy","The nest"],tips:["Bounce on the mushrooms.","Somebody is repeating us."],
  boss:{id:"macaw",name:"Mama Macaw",moves:[["dive","dive","tired"],["rain","dive","dive","dive","tired"]],w:1.6,h:2,fly:1}},
{id:"io",name:"The Kitchens of Io",where:"A moon made of volcanoes",say:"Somebody is frying our funk records. Get them off the stove.",
  zones:["The prep line","The hot belts","The top shelf","Over the fryer","The big burner"],tips:["Fire comes up right after the glow.","Smells like something burning."],
  boss:{id:"skillet",name:"Hot Skillet",moves:[["rain","slam"],["roll","rain","hop","slam"]],w:1.7,h:1.5,quake:1}},
{id:"cloud",name:"Cloud Nine",where:"The sky of Jupiter",say:"You're light up here, so jump big. The gospel records are above the storm.",grav:.62,
  zones:["The first cloud","The crosswind","The high deck","The jet stream","The eye"],tips:["You're light here. Jump big.","It got quiet all of a sudden."],
  boss:{id:"cyclone",name:"Auntie Cyclone",moves:[["gust","tired"],["gust","dive","gust","tired"]],w:1.7,h:2.3,fly:1}},
{id:"console",name:"Inside the Console",where:"Morpheus' game room, on the wrong side of the glass",say:"The bounce tapes are in the machine. Some steps are only there on the beat.",
  zones:["Press start","The conveyor bus","The high score","The memory lane","The last save"],tips:["Blue and pink steps take turns.","This part looks glitchy."],
  boss:{id:"lag",name:"Sir Lagsalot",moves:[["low","blink"],["low","blink","high","blink"]],w:1.3,h:2.5}},
{id:"vault",name:"The Record Vault",where:"Mane Frame's tower, off the map",say:"This is it. Mane Frame is in there, and so is everything Mane Frame took.",
  zones:["The front door","The guard room","The stacks","The wind shaft","The last door"],tips:["You've seen all of this before.","Deep breath. Here we go."],
  boss:{id:"mane",name:"Mane Frame",moves:[["low","aim"],["rain","low","high","charge"],["waves","hop","hop","blink","gust","charge"]],w:1.7,h:2.6,quake:1}}
];
const by={};
/* finishes a stage and puts it at the end of the list */
function add(s){s.n=LIST.indexOf(s)+1||LIST.push(s);by[s.id]=s;return s}
LIST.forEach(add);
/* the plan becomes a stage once its place in the list is known. The parts bring their own tips; a world adds its first and its last */
function lay2(s,i,n){s.L=ST.build(s.plan,s.seed,n>1?i/(n-1):.5,s);s.n=i+1;const g=s.L.gates;s.tips.forEach((t,k)=>{if(t)s.L.hints.push([k?s.L.end-16:g[0],t])});s.L.hints.sort((a,b)=>a[0]-b[0])}
/* what the TV calls the part of the stage you're in */
const zone=(s,gate)=>s.zones[Math.min(s.zones.length-1,Math.floor(gate*s.zones.length/s.L.gates.length))];
const ST={LIST,lay,add,lay2,zone,get:id=>by[id]||LIST[0],VILLAIN:"Mane Frame"};
return ST;
})();
