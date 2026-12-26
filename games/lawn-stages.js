/* Get Off My Lawn: what grows, who shuffles up, and the twelve yards.
   The yard is 5 lanes wide and 8 squares deep. x runs from the porch (0) to the street (8); a lane is r, 0 on the left as you look out from the porch.
   PLANTS   cost in juice, hp, what it does every `each` seconds. Growing the same plant again makes it bigger (size 1 to 3, POWER).
   FOES     the Nodders: folks the Static put to sleep with their eyes open. Enough hits wake them up and they walk home.
   LIST     the yards. hand: what can be planted there. waves: who comes, [kind, how many]. twist: the one rule of that place (games/lawn-sim.js). */
window.GN_LAWN=(function(){
"use strict";
const PLANTS={
  tea:{n:"Sweet Tea",say:"Drips juice for whoever grabs it",cost:50,hp:7,each:9},
  okra:{n:"Okra Popper",say:"Pops seeds down its lane",cost:100,hp:7,each:1.4,dmg:1},
  collard:{n:"Collard Wall",say:"Big leaves. Holds folks up",cost:50,hp:44,each:0},
  pepper:{n:"Hot Pepper",say:"Heats up one whole lane, once",cost:125,hp:30,each:.9,dmg:20},
  snow:{n:"Snow Cone",say:"Slows them way down",cost:150,hp:7,each:1.5,dmg:.8},
  mango:{n:"Mango Lobber",say:"Drops mangoes over the front row",cost:175,hp:7,each:2.6,dmg:2.8},
  hose:{n:"Lawn Sprinkler",say:"Sprays its lane and pushes them back",cost:125,hp:9,each:5.5,dmg:.6},
  boom:{n:"Boom Box",say:"Shakes up everybody close by",cost:200,hp:12,each:2.3,dmg:1.3}
};
const POWER=[0,1,1.8,2.7],PK=Object.keys(PLANTS);
/* sh: a shield that only stops what comes from the front */
const FOES={
  nod:{n:"Nodder",say:"Slow, and always coming",hp:10,v:.2,bite:1.4},
  pillow:{n:"Pillow Head",say:"All that padding",hp:26,v:.19,bite:1.4},
  run:{n:"Slipper Runner",say:"Sleep-running. Fast",hp:7,v:.44,bite:1.6},
  matt:{n:"Mattress Man",say:"Seeds bounce off the front. Get behind, or go over it",hp:12,v:.16,bite:1.6,sh:26},
  dream:{n:"Dreamer",say:"Floats right over your plants",hp:9,v:.23,bite:0},
  snore:{n:"Snorer",say:"Plants close by fall asleep",hp:17,v:.16,bite:1},
  recl:{n:"The Recliner",say:"Rolls over anything",hp:85,v:.1,bite:16},
  yawn:{n:"The Big Yawn",say:"When it yawns, the whole yard nods off",hp:210,v:.035,bite:0}
};
const FK=Object.keys(FOES);
const Y=(id,name,where,say,place,twist,look,hand,waves,boss)=>({id,name,where,say,place,twist,look,hand,waves,boss});
/* look: [grass a, grass b, street, light, how dark 0 to 1] */
const LIST=[
 Y("block","Grandmama's Block","South Memphis, right at sundown","The porch light's on, and the whole street is sleepwalking to it.","bluff","",["#4f9a4a","#458c42","#4a4560","#ffcf94",.18],
   ["tea","okra","collard","pepper"],[[["nod",4]],[["nod",6],["pillow",1]],[["nod",6],["pillow",2],["run",2]]],.6),
 Y("bay","Over the Hill","Nassau, a street up from the water","The tide comes all the way up the road here.","harbor","tide",["#5aa866","#4e9a5c","#d8c090","#ffe0a8",.1],
   ["tea","okra","collard","pepper","snow"],[[["nod",5]],[["nod",5],["run",3]],[["nod",6],["pillow",3],["run",3]]],.7),
 Y("blackout","Lights Out","Neo Memphis, 2147. The power's out","You can only see so far. Listen for the slippers.","neon","dark",["#2f6a5a","#2a6052","#2a2440","#8ad4ff",.62],
   ["tea","okra","collard","pepper","hose"],[[["nod",5],["run",1]],[["nod",6],["matt",1]],[["nod",6],["matt",2],["run",4]]],.75),
 Y("moon","Moon Cookout","The Sea of Tranquility, by the grill","Nobody's feet stay down out here. They jump the first plant they meet.","dome","hop",["#8a8aa8","#7e7e9c","#5a5a74","#e8eeff",.2],
   ["tea","okra","collard","snow","mango"],[[["nod",6]],[["nod",5],["pillow",3]],[["nod",6],["dream",3],["pillow",3]]],.8),
 Y("danfo","Bus Stop","Lagos, 2199, rush hour","A danfo cuts across the grass whenever it feels like it. Don't be in the way.","market","bus",["#4a9a52","#428c4a","#58505e","#ffd070",.22],
   ["tea","okra","collard","pepper","mango","hose"],[[["nod",6]],[["nod",6],["run",4]],[["nod",7],["matt",2],["snore",2]]],.85),
 Y("songkran","Water Day","Bangkok, the middle of Songkran","Everybody has a bucket. Now and then your slippers turn into water balloons.","temple","splash",["#5ab05e","#4ea454","#a08a78","#fff0c0",.05],
   ["tea","okra","collard","snow","mango","hose"],[[["nod",6],["run",2]],[["nod",6],["snore",2],["pillow",2]],[["nod",7],["dream",4],["pillow",4]]],.9),
 Y("ice","Cold Feet","Europa, on the ice","A lane will freeze over. Go stand in it to thaw your plants out.","europa","ice",["#a8d8e8","#9acce0","#6a90b0","#e0f6ff",.12],
   ["tea","okra","collard","pepper","snow","mango"],[[["nod",7]],[["nod",6],["matt",2],["run",3]],[["nod",7],["snore",3],["recl",1]]],.95),
 Y("cloud","Cloud Nine","A front yard that never touches the ground","The wind picks everybody up and puts them somewhere else.","cloud","wind",["#8ac87e","#7ebc74","#d8dcf0","#fff6e0",0],
   ["tea","okra","collard","snow","mango","boom"],[[["nod",7],["dream",2]],[["dream",5],["pillow",3]],[["nod",8],["dream",4],["recl",1]]],1),
 Y("rush","Bay Street at Midnight","Nassau, Junkanoo morning","When the rush comes by, everything you planted works double.","carnival","beat",["#3f9a6a","#388c60","#4a3a68","#ff9ad0",.3],
   ["tea","okra","collard","pepper","hose","boom"],[[["nod",7],["run",3]],[["nod",7],["matt",3],["snore",2]],[["nod",8],["run",6],["recl",1]]],1.05),
 Y("glitch","Inside the Console","Somebody's front yard, saved in 1994","Two lanes trade places whenever the screen skips.","circuit","glitch",["#2a8a5a","#258050","#0e4a38","#5affb0",.25],
   ["tea","okra","collard","pepper","snow","mango","hose"],[[["nod",8],["dream",2]],[["pillow",5],["run",5]],[["nod",8],["matt",3],["dream",4],["recl",1]]],1.1),
 Y("woods","Whisper Woods","Behind Big Mama's house, past the gate","The fog hides them until they're halfway up the yard.","haunt","fog",["#4a7a54","#426e4c","#3a4a44","#d0ffd8",.45],
   ["tea","okra","collard","pepper","snow","mango","boom"],[[["nod",8],["snore",2]],[["dream",5],["matt",3],["run",3]],[["nod",9],["snore",4],["recl",2]]],1.2),
 Y("ship","The Banneker's Own Porch","Parked in the rings of Saturn","They followed the light all the way out here. This is the last porch.","yard","all",["#5a7ad0","#4e6ec4","#34305a","#c0d0ff",.3],
   PK.slice(),[[["nod",8],["run",3]],[["pillow",5],["dream",4],["snore",2]],[["nod",8],["matt",3],["run",4],["recl",1]]],1.3)
];
/* what the place does, said on the TV just before it happens */
const TWIST={tide:["Tide's coming in!",24,8],bus:["Bus coming! Look out!",21,2],splash:["Water balloons!",22,8],ice:["That lane's freezing!",20,9],wind:["Hold on to something!",19,3],beat:["Here comes the rush! Double power!",22,8],glitch:["Two lanes about to swap!",20,2]};
return {W:8,H:5,PLANTS,PK,FOES,FK,POWER,LIST,TWIST,get:id=>LIST.find(l=>l.id===id)||LIST[0]};
})();
