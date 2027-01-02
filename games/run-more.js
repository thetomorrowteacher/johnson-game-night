/* Run It Back: six more worlds, a Side B for every world (the same place at another hour, laid out differently, with the boss's harder moves),
   and the plan of every stage, in the order they're played. games/run-parts.js knows the parts.
   Each world leans on two or three tricks of its own. A plan shows a trick by itself first, then asks for it, then mixes it with something else, and no two plans run in the same order.
   After changing a plan run tools/run-check.js, and change a stage that can't be finished. */
(function(){
"use strict";
const ST=window.GN_STAGES;

/* ---------- the backup tapes: six more worlds ---------- */
const NEW=[
{id:"train",name:"The Midnight Express",where:"The Moon railroad, last train out",say:"Another backup is on a train, and the train is moving.",place:"snowtrain",
  zones:["The caboose","Freight row","The long trestle","The dining car","The engine"],tips:["The floor is moving. Lean into it.","That is one loud whistle."],
  boss:{id:"conductor",name:"The Conductor",moves:[["charge","waves"],["roll","charge","low","charge"]],w:1.7,h:2.3}},
{id:"deep",name:"The Blue Hole",where:"A mile under Andros, The Bahamas",say:"There is another backup down here, where the bass travels for miles.",place:"trench",grav:.72,
  zones:["The drop off","Bubble alley","The wreck","The glow garden","The bottom"],tips:["You float down here. Jump big.","Something has eight arms."],
  boss:{id:"ink",name:"Ink Floyd",moves:[["waves","rain","heat"],["rain","low","waves","high","heat"]],w:1.7,h:2.5}},
{id:"sugar",name:"Sugar Hill",where:"A planet made of candy",say:"Mane Frame had backups, and the first one is stuck in the taffy. Do not lick anything.",place:"shrooms",
  zones:["Peppermint way","The taffy pull","Gumdrop steps","The syrup works","The sweet tooth"],tips:["Gumdrops are bouncy.","Something is chewing."],
  boss:{id:"gum",name:"Big Gum",moves:[["hop","hop","slam"],["roll","hop","hop","rain","slam"]],w:1.6,h:2.3,quake:1}},
{id:"juke",name:"The Haunted Juke Joint",where:"A Mississippi swamp, way past midnight",say:"The blues never left this place. Neither did the band.",place:"haunt",
  zones:["The boardwalk","Cypress knees","The dance floor","The back porch","The last call"],tips:["Ghost planks come and go.","Who is playing that guitar?"],
  boss:{id:"boo",name:"Boo Diddley",moves:[["blink","dive"],["dive","blink","rain","blink"]],w:1.4,h:2.2,fly:1}},
{id:"tock",name:"Uptown Clockworks",where:"Harlem, 2120, inside the big clock",say:"Every party uptown runs on this clock. Somebody is messing with the time.",place:"market",
  zones:["The lobby","The gear room","The pendulum","The chimes","The clock face"],tips:["Stand still and time the arm.","It's almost midnight."],
  boss:{id:"tock",name:"Grandmaster Tock",moves:[["low","high","aim","slam"],["low","rain","high","hop","slam"]],w:1.6,h:2.5}},
{id:"lagos",name:"Neon Lagos",where:"Lagos, 2199, a rainy Friday night",say:"The whole city runs on Afrobeats, and tonight somebody unplugged it. Follow the neon.",place:"neon",
  zones:["The night market","Overhead expressway","Drone alley","The sky bridge","The last bus stop"],tips:["Neon signs take turns. Blue, then pink.","That bus is not in service."],
  boss:{id:"danfo",name:"Danfo Prime",moves:[["charge","low","waves"],["charge","high","roll","rain","charge"]],w:1.8,h:2.6}}
];
/* ---------- Side B: what changes in each world ---------- */
const FLIP={
  yard:["The night shift is on, and Big Clamp got an upgrade.",[["aim","roll","pull"],["aim","aim","roll","pull"],["roll","aim","aim","pull"]]],
  bluff:["The encore. DJ Feedback found a bigger speaker.",[["waves","low","heat"],["low","high","heat"],["rain","waves","high","heat"]]],
  cay:["The parade runs all night. King Conch wants the crown back.",[["charge","waves"],["roll","charge","rain","charge"],["waves","charge","roll","charge"]]],
  europa:["The ice is thinner after dark. Big Frosty isn't.",[["hop","slam"],["rain","hop","hop","slam"],["waves","hop","rain","hop","slam"]]],
  kesh:["The suns went down and the sand woke up.",[["dig","digup"],["rain","dig","digup"],["dig","waves","dig","digup"]]],
  polly:["Sunrise in the jungle, and Mama Macaw is cranky before breakfast.",[["dive","tired"],["rain","dive","dive","tired"],["dive","gust","dive","tired"]]],
  io:["The dinner rush. Everything is on fire on purpose.",[["rain","slam"],["hop","slam"],["rain","hop","slam"]]],
  cloud:["Storm season. Hold on to somebody.",[["gust","tired"],["dive","gust","tired"],["gust","dive","rain","dive","tired"]]],
  console:["Hard mode. Sir Lagsalot fixed his connection.",[["low","blink"],["high","blink"],["low","waves","blink"]]],
  vault:["Mane Frame rebooted. One more time.",[["low","aim","slam"],["rain","high","low","charge"],["hop","blink","gust","waves","charge"]]],
  train:["The return trip. The Conductor is running late and it's your fault.",[["charge","roll"],["waves","charge","low","charge"],["low","high","charge","waves","charge"]]],
  deep:["The tide turned. Ink Floyd is playing the long version.",[["rain","heat"],["low","waves","heat"],["high","rain","low","waves","heat"]]],
  sugar:["It melted, then it froze again. Big Gum has a new flavor.",[["hop","slam"],["roll","hop","slam"],["rain","hop","roll","hop","slam"]]],
  juke:["Second set. The whole band is dead and they still sound good.",[["blink","dive"],["rain","blink","dive"],["dive","blink","waves","blink"]]],
  tock:["The clock is running backwards. Grandmaster Tock is not.",[["low","slam"],["rain","low","slam"],["low","hop","slam"]]],
  lagos:["Four in the morning, and Danfo Prime is still taking passengers.",[["charge","low"],["waves","charge","high","charge"],["low","roll","charge","rain","charge"]]]
};
const PLACE={yard:"yard",bluff:"bluff",cay:"harbor",europa:"europa",kesh:"dunes",polly:"jungle",io:"volcano",cloud:"cloud",console:"circuit",vault:"library"};
ST.LIST.forEach(s=>{s.place=PLACE[s.id]});
NEW.forEach(ST.add);
ST.LIST.slice().forEach(s=>{const [say,moves]=FLIP[s.id];
  ST.add({id:s.id+"-b",side:s.id,name:s.name+", Side B",where:s.where,say,place:s.place,grav:s.grav,zones:s.zones,tips:["Side B. Same place, new path.",s.tips[1]],boss:Object.assign({},s.boss,{moves})})});
/* ---------- every stage, in the order they are played in. [id, seed, one line for each act] ---------- */
const PLAN=[
["yard",1,"press1 belts1 gap1","fork1 press2","wall ride1 saws1","lock1 saws1:belt","climb1 gap1","chase1 arm1","room1 press2"],
["cay",2,"drums1 gap1 guns1","wall drums2 flyers1","vines1 ride1","fork1 guns2","climb1 drums2 sink1","room1 raft1 swings1","chase1 drums2"],
["europa",3,"gap1 jets1:ice drips1","arm1 fall1","climb1 drips2:ice","ride1 swings1","lock1 press1:ice","raft1 chase1","fork1 saws1:ice drips2"],
["polly",4,"drums1 vines1 flyers1","climb2 sink1","fork1 drums2","room1 vines2","ride1 lock1 saws1","chase1 drums2","guns1 swings1 vines2"],
["bluff",5,"arm1 jets1 gap1","climb1 swings1","fork2 arm1","jets2 room1 beat1","ride2 drips1","lock1 guns1 arm2","chase1 press1","climb2 jets2"],
["io",6,"jets1 fall1 press1","jets2 belts1","climb3 gap1","fork2 jets2:belt","wall press2 fall2","ride1 room1","chase1 jets2","guns1 press2"],
["cloud",7,"sail1 gap2","wheel1 sink1","climb1 wind1","flyers2 wheel2","ride2 lock1","vines2 sail1","room1 swings1:wind","fork2 sink2 wheel1"],
["kesh",8,"wind1 fall1 gap1","guns1 sail1","chase2 arm1","climb2 wind1","fork2 guns1:wind","wall drips2 fall1","ride1 room2","saws2 chase1"],
["console",9,"beat1 saws1 gap1","lock2 belts1","beat2 jets1","tower press2","room2 guns2","ride2 saws2","fork2 beat2","climb2 lock1","arm2 beat1"],
["vault",10,"lock1 press1 beat1","room2 arm1","climb3 guns1","fork2 saws2","ride2 lock2","chase2 jets2:ice","swings2 drips2","wall room1","belts2 press2"],
["sugar",11,"drums2 belts1 swings1","sink2 saws1:belt","tower climb2","room2 drums2","fork2 swings2","ride2 flyers2","lock2 press2:belt","chase2 sink1","wheel1 drums2"],
["deep",12,"raft1 sink1 saws1","drums2 drips2","vines2 jets1","climb2 raft2","fork2 saws2","room2 sink2","ride2 lock2","chase2 lifts1","drips3 guns1"],
["cloud-b",13,"flyers2 wheel1","sail2 guns1:wind","climb3 vines2","ride3 sink2","fork3 wheel2","room2 wind2","lifts2 swings2","chase2 sail1","lock2 wheel1"],
["bluff-b",14,"swings1 arm2","fork3 jets2","climb2 drips2","guns2 wall","lock2 arm1:wind","ride2 room2","press2 swings2","chase2 climb2","jets3 gap1"],
["deep-b",15,"saws2 sink1","lifts2 drips3","room2 raft2","fork3 drums2","climb3 saws1","ride3 vines2","guns2 sink2","lock2 raft1","chase2 drips2"],
["tock",16,"swings1 arm1 wheel1","lock2 swings2","climb2 beat1","press2 wheel2","fork3 arm2","ride2 lifts2","room2 saws2","chase2 swings2","wheel1 press3"],
["train",17,"guns1 belts1 wind1","chase2 raft1","fork2 guns2","climb2 belts2","ride3 saws2","room2 wind2","lock2 arm1:wind","press3 raft2","chase3"],
["lagos",18,"beat1 raft1 guns1","flyers2 beat2","fork3 lifts1","ride3 room2","climb2 guns2","press2 beat2","lock2 belts2","chase2 jets2","vines2 saws2:belt"],
["europa-b",19,"drips2:ice fall1","saws2:ice jets2","climb3 swings1:ice","fork3 arm1","ride2 press2:ice","room2 fall2","lock2 drips3","chase3 raft1","swings2:ice guns1"],
["polly-b",20,"vines2 drums2","climb3 flyers2","saws2 sink2","fork3 vines2","room2 tower","guns2 drums3","ride3 lock2","chase3 vines1","climb2 swings2"],
["tock-b",21,"wheel2 press2","swings2 lock2","beat2 arm2","climb3 wheel1","fork3 swings2","room2 raft2","ride3 saws2:belt","chase3 lifts2","press3 wheel2"],
["cay-b",22,"guns2 drums2","raft2 swings1","fork3 sail2","climb3 drums2","room3 guns2","ride3 sink2","lock2 flyers2","chase3 vines2","drums3 saws2"],
["yard-b",23,"press3 belts2","saws2:belt arm1","fork3 press2:belt","climb3 raft2","room3 lifts2","lock3 guns1","ride3 swings2","chase3 belts2","press3:belt arm2"],
["sugar-b",24,"swings2 drums3","belts2 sink2","climb3 press2:belt","fork3 saws2","lock3 drums2","room3 wheel2","ride3 swings3","chase3 fall2","drums3 guns2"],
["kesh-b",25,"guns2:wind fall2","chase2 sail2","climb3 arm1:wind","fork3 wind2","lock3 saws2:wind","room3 drips3","ride3 guns2","swings3 fall2","chase3 wind2"],
["train-b",26,"belts2 guns2","chase3 raft2","saws3 wind2","fork3 press2:belt","climb3 flyers2","lock3 guns2:wind","ride3 room3","swings2:wind belts2","chase3 arm2"],
["console-b",27,"beat3 saws2","lock3 press3","climb3 beat2","fork3 guns2","room3 jets3","arm2:belt beat3","ride3 wheel2","chase3 saws3","lock2 swings3"],
["lagos-b",28,"raft3 beat2","guns3 flyers2","fork3 beat3","climb3 swings2","ride3 lock3","room3 press3","chase3 raft2","saws3 jets2:wind","vines3 guns2"],
["io-b",29,"jets3 fall2","press3 climb3","fork3 belts2","guns2:belt arm2","lock3 jets2:belt","ride3 saws3","room3 fall2","chase3 press3","climb3 jets3"],
["juke",30,"sink2 swings2 beat2","fall2 drips3","fork3 room3","wind2 vines3","climb3 swings3","lock3 saws3","ride3 beat3","chase3 sink2","guns3 drips3","room3 fall2"],
["juke-b",31,"swings3 beat3","room3 drips3","climb3 guns3","fork3 fall2","ride3 vines3","lock3 press3","chase3 sink2","saws3 swings2:wind","arm2 beat3","room3 raft3"],
["vault-b",32,"press3 beat3 guns2","lock3 saws3:ice","climb3 swings3","room3 wheel3","fork3 jets3","chase3 drips3","ride3 arm2:wind","press3:belt vines3","lock3 guns3","chase3 room3"]
];
PLAN.forEach(([id,seed,...plan])=>{const s=ST.get(id);if(s.id!==id)console.warn("a plan for no stage: "+id);s.seed=seed;s.plan=plan});
const ORDER=PLAN.map(p=>p[0]);
ST.LIST.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
ST.LIST.forEach((s,i)=>ST.lay2(s,i,ST.LIST.length));
})();
