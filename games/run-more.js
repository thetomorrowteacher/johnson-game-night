/* Run It Back: more stages. Six more worlds, and a Side B for every world: the same place at another hour, laid out differently, with the boss's harder moves.
   These are put together from the pieces below instead of being laid by hand. `mix` says which pieces a world likes, and the seed fixes the order,
   so a stage is the same every time it's played. After changing a piece or a mix run tools/run-check.js, and pick another seed for a stage that can't be finished. */
(function(){
"use strict";
const ST=window.GN_STAGES,BOTS=["crawl","hop","spike","crawl"];
function build(mix,seed){
  let n=seed*7919+13;const r=()=>{n=(n*16807)%2147483647;return n/2147483647},pick=a=>a[Math.floor(r()*a.length)];for(let i=0;i<5;i++)r();
  return ST.lay(K=>{
    let y=0;const to=d=>{y=Math.max(0,Math.min(5.4,y+d));K.to(+y.toFixed(1));return K},step=()=>to(pick([-1.4,-1,1,1.2,1.4]));
    /* ground to land on, with somebody on it */
    const land=(w,o)=>{K.run(w,o);const b=pick(BOTS);return K.bot(b,w*.6,0,w*.34,w*.9)};
    const three=(o,dy)=>{[0,1,2].forEach(i=>{const q=dy+(i%2?.4:0);K.thin(1.5+i*4,q,3.2,o(i)).rec(2.1+i*4,q+1,2,1)});return K};
    const P={
      gap(){const w=2.8+r()*.8;K.gap(w);step();land(11).rec(3,1,3)},
      jets(){K.gap(3);step();K.run(13).jet(4.5,3,0).jet(9,3,1.5).rec(6.2,1,2)},
      fall(){K.skip(13.4);three(()=>({crumble:1}),0);land(10)},
      sink(){K.skip(13.4);three(()=>({sink:1}),0);land(10)},
      beat(){K.skip(14);three(i=>({beat:i%2}),.3);land(11).rec(2,1,2)},
      drums(){K.skip(12.5).spring(2.5,-.6,16).spring(6.2,-.2,16).spring(10,-.6,16).rec(2.5,1.8,2,0,0,1).rec(6.2,2.2,2,0,0,1).rec(10,1.8,2,0,0,1);land(12)},
      tower(){if(y>1.2){y=1;K.to(1)}K.run(10).spring(7,0,20).rec(7,3,3,0,0,1.1);to(4.4);land(12)},
      belts(){const v=2.8;K.gap(1.6,true).run(9,{k:"belt",v:-v,h:1}).rec(2,1,3).gap(1.6,true).run(9,{k:"belt",v,h:1}).bot("spike",5,0,2.5,8).gap(2.4).run(6)},
      raft(){K.skip(11).mover(1,-.2,3.6,6,0,5.2).rec(2.5,1.3,5,1.4,.5);land(10)},
      lifts(){K.skip(12).mover(1,-.4,3.2,0,3,4.6).mover(6.4,2.2,3.2,0,-3,4.6).rec(2.6,2.2,3,0,0,1);land(11)},
      arm(){K.gap(3);step();K.run(14).bar(8,1.9,2.1,pick([1.6,-1.6,1.5])).rec(3,1,2).rec(11.4,1,2)},
      wind(){land(15).wind(1,14,-4.2).rec(4,1,3)},
      sail(){K.skip(16).wind(0,16,3.6);[1.8,6.6,11.4].forEach((x,i)=>K.thin(x,i%2?.2:-.2,3).rec(x+.6,1.2,2,1));land(11)},
      ice(){K.gap(2.6);step();land(13,{ice:1}).rec(2.5,1,2)},
      icejets(){K.run(15,{ice:1}).jet(5.5,3.2,0).jet(10,3.2,1.6).rec(7,1,2)},
      flyers(){K.gap(3).run(8).bot("fly",3.5,2.9).rec(3,1,2).gap(3).run(8).bot("fly",3.5,2.9)}
    };
    K.run(24).rec(14,1,4).bot("crawl",19,0,16,23);
    /* twelve pieces in four parts, never the same one twice in a row; a wall in one part and the hoverboard in another */
    const list=[];while(list.length<12){const p=mix[list.length%mix.length];list.push(p)}
    for(let i=list.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
    for(let i=1;i<list.length;i++)if(list[i]===list[i-1]){const j=list.findIndex((q,k)=>q!==list[i]&&list[k-1]!==list[i]&&list[k+1]!==list[i]);if(j>=0)[list[i],list[j]]=[list[j],list[i]]}
    const wall=1+Math.floor(r()*2),ride=wall===1?2+Math.floor(r()*2):3;
    for(let part=0;part<4;part++){
      if(part===wall){if(y>1.4){y=1.4;K.to(1.4)}K.run(10);K.wall(5.2,12).bot("crawl",7,0,3.5,11).rec(4,1,3);y+=5.2;y=Math.min(y,5.4)}
      if(part===ride){K.ride(30).rec(5,1.4,4,1.3,.9).bot("fly",12,3).rec(15,1.4,4,1.3,.9).bot("fly",22,3);to(-1);K.run(9).rec(3,1,3)}
      K.run(6).gate(2.5);
      for(let k=0;k<3;k++)P[list[part*3+k]]();
    }
    K.gap(2.8);K.to(0).end(18).rec(8,1,4).bot("crawl",9,0,5,13);
  });
}

/* ---------- the backup tapes: six more worlds ---------- */
const NEW=[
{id:"train",name:"The Midnight Express",where:"The Moon railroad, last train out",say:"Another backup is on a train, and the train is moving.",place:"snowtrain",seed:2,mix:["belts","wind","raft","gap","fall","arm"],
  zones:["The caboose","Freight row","The long trestle","The dining car","The engine"],tips:["The floor is moving. Lean into it.","Hold on to your hat.","Keep it moving up here.","Almost at the engine.","That is one loud whistle."],
  boss:{id:"conductor",name:"The Conductor",moves:[["charge","waves"],["roll","charge","low","charge"]],w:1.7,h:2.3}},
{id:"deep",name:"The Blue Hole",where:"A mile under Andros, The Bahamas",say:"There is another backup down here, where the bass travels for miles.",place:"trench",grav:.72,seed:3,mix:["drums","sink","jets","raft","lifts","gap"],
  zones:["The drop off","Bubble alley","The wreck","The glow garden","The bottom"],tips:["You float down here. Jump big.","Bubbles throw you up.","Clams sink. Keep it moving.","Watch the vents.","Something has eight arms."],
  boss:{id:"ink",name:"Ink Floyd",moves:[["waves","rain","heat"],["rain","low","waves","high","heat"]],w:1.7,h:2.5}},
{id:"sugar",name:"Sugar Hill",where:"A planet made of candy",say:"Mane Frame had backups, and the first one is stuck in the taffy. Do not lick anything.",place:"shrooms",seed:4,mix:["tower","belts","drums","sink","gap","flyers"],
  zones:["Peppermint way","The taffy pull","Gumdrop steps","The syrup works","The sweet tooth"],tips:["Gumdrops are bouncy.","The taffy belts pull both ways.","Marshmallow sinks. Hop, hop, hop.","Sticky up ahead.","Something is chewing."],
  boss:{id:"gum",name:"Big Gum",moves:[["hop","hop","slam"],["roll","hop","hop","rain","slam"]],w:1.6,h:2.3,quake:1}},
{id:"juke",name:"The Haunted Juke Joint",where:"A Mississippi swamp, way past midnight",say:"The blues never left this place. Neither did the band.",place:"haunt",seed:5,mix:["beat","fall","lifts","gap","sink","wind"],
  zones:["The boardwalk","Cypress knees","The dance floor","The back porch","The last call"],tips:["Ghost planks come and go.","Old boards fall. Don't stand around.","Wait for the lift.","Lean into that wind.","Who is playing that guitar?"],
  boss:{id:"boo",name:"Boo Diddley",moves:[["blink","dive"],["dive","blink","rain","blink"]],w:1.4,h:2.2,fly:1}},
{id:"tock",name:"Uptown Clockworks",where:"Harlem, 2120, inside the big clock",say:"Every party uptown runs on this clock. Somebody is messing with the time.",place:"market",seed:6,mix:["arm","lifts","beat","raft","jets","belts"],
  zones:["The lobby","The gear room","The pendulum","The chimes","The clock face"],tips:["Stand still and time the arm.","Wait for the lift.","Blue and pink steps take turns.","Steam comes right after the hiss.","It's almost midnight."],
  boss:{id:"tock",name:"Grandmaster Tock",moves:[["low","high","aim","slam"],["low","rain","high","hop","slam"]],w:1.6,h:2.5}},
{id:"lagos",name:"Neon Lagos",where:"Lagos, 2199, a rainy Friday night",say:"The whole city runs on Afrobeats, and tonight somebody unplugged it. Follow the neon.",place:"neon",seed:7,mix:["beat","jets","lifts","belts","flyers","arm"],
  zones:["The night market","Overhead expressway","Drone alley","The sky bridge","The last bus stop"],tips:["Neon signs take turns. Blue, then pink.","The expressway moves. So do you.","Look up. Delivery drones.","Wait for the lift.","That bus is not in service."],
  boss:{id:"danfo",name:"Danfo Prime",moves:[["charge","low","waves"],["charge","high","roll","rain","charge"]],w:1.8,h:2.6}}
];
/* ---------- Side B: what changes in each world ---------- */
const FLIP={
  yard:[11,["belts","raft","arm","gap","fall","lifts"],"The night shift is on, and Big Clamp got an upgrade.",[["aim","roll","pull"],["aim","aim","roll","pull"],["roll","aim","aim","pull"]]],
  bluff:[122,["jets","arm","lifts","gap","flyers","wind"],"The encore. DJ Feedback found a bigger speaker.",[["waves","low","heat"],["low","high","heat"],["rain","waves","high","heat"]]],
  cay:[13,["drums","sink","tower","gap","raft","sail"],"The parade runs all night. King Conch wants the crown back.",[["charge","waves"],["roll","charge","rain","charge"],["waves","charge","roll","charge"]]],
  europa:[64,["ice","icejets","fall","raft","ice","lifts"],"The ice is thinner after dark. Big Frosty isn't.",[["hop","slam"],["rain","hop","hop","slam"],["waves","hop","rain","hop","slam"]]],
  kesh:[15,["wind","fall","sail","arm","gap","fall"],"The suns went down and the sand woke up.",[["dig","digup"],["rain","dig","digup"],["dig","waves","dig","digup"]]],
  polly:[16,["drums","tower","lifts","flyers","sink","raft"],"Sunrise in the jungle, and Mama Macaw is cranky before breakfast.",[["dive","tired"],["rain","dive","dive","tired"],["dive","gust","dive","tired"]]],
  io:[37,["jets","belts","fall","arm","jets","gap"],"The dinner rush. Everything is on fire on purpose.",[["rain","slam"],["hop","slam"],["rain","hop","slam"]]],
  cloud:[18,["sail","sink","wind","raft","lifts","flyers"],"Storm season. Hold on to somebody.",[["gust","tired"],["dive","gust","tired"],["gust","dive","rain","dive","tired"]]],
  console:[129,["beat","belts","beat","tower","jets","arm"],"Hard mode. Sir Lagsalot fixed his connection.",[["low","blink"],["high","blink"],["low","waves","blink"]]],
  vault:[20,["beat","jets","arm","ice","fall","wind"],"Mane Frame rebooted. One more time.",[["low","aim","slam"],["rain","high","low","charge"],["hop","blink","gust","waves","charge"]]],
  train:[21,["raft","belts","wind","flyers","arm","fall"],"The return trip. The Conductor is running late and it's your fault.",[["charge","roll"],["waves","charge","low","charge"],["low","high","charge","waves","charge"]]],
  deep:[22,["lifts","jets","drums","fall","raft","sink"],"The tide turned. Ink Floyd is playing the long version.",[["rain","heat"],["low","waves","heat"],["high","rain","low","waves","heat"]]],
  sugar:[23,["drums","sink","jets","tower","belts","raft"],"It melted, then it froze again. Big Gum has a new flavor.",[["hop","slam"],["roll","hop","slam"],["rain","hop","roll","hop","slam"]]],
  juke:[24,["sink","beat","flyers","fall","arm","lifts"],"Second set. The whole band is dead and they still sound good.",[["blink","dive"],["rain","blink","dive"],["dive","blink","waves","blink"]]],
  tock:[65,["lifts","arm","belts","beat","tower","raft"],"The clock is running backwards. Grandmaster Tock is not.",[["low","slam"],["rain","low","slam"],["low","hop","slam"]]],
  lagos:[26,["raft","beat","arm","wind","jets","fall"],"Four in the morning, and Danfo Prime is still taking passengers.",[["charge","low"],["waves","charge","high","charge"],["low","roll","charge","rain","charge"]]]
};
const PLACE={yard:"yard",bluff:"bluff",cay:"harbor",europa:"europa",kesh:"dunes",polly:"jungle",io:"volcano",cloud:"cloud",console:"circuit",vault:"library"};
ST.LIST.forEach(s=>{s.place=PLACE[s.id]});
NEW.forEach(s=>{s.L=build(s.mix,s.seed);ST.add(s)});
ST.LIST.slice().forEach(s=>{const [seed,mix,say,moves]=FLIP[s.id];
  ST.add({id:s.id+"-b",side:s.id,name:s.name+", Side B",where:s.where,say,place:s.place,grav:s.grav,L:build(mix,seed),zones:s.zones,tips:["Side B. Same place, new path.","","","",s.tips[4]],boss:Object.assign({},s.boss,{moves})})});
/* the order they are played in: each one asks a little more than the last (measured with slow-thumbed computer players), and every world comes before its Side B */
const ORDER="yard cay europa polly bluff io cloud kesh console vault sugar deep cloud-b bluff-b deep-b tock train lagos europa-b polly-b tock-b cay-b yard-b sugar-b kesh-b train-b console-b lagos-b io-b juke juke-b vault-b".split(" ");
ST.LIST.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
ST.build=build;
})();
