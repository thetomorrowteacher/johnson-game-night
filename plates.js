/* The painted pictures behind the games. Each file is worlds/plates/<game>.webp, or <game>-<version>.webp when a game has more than one place,
   or p-<place>.webp for the level places in places.js. All are 1600x900.
     GN_PLATES.src(game, version)   the picture's path, or "" when there is none (then the scene drawn in code is used)
     GN_PLATES.place(id)            the same for a level place
     GN_PLATES.html(path, id)       the picture with whatever moves in front of it: mist, light from a window, a lamp that breathes
   To add one: save the file, put its name in ALL, and list it in FX if something should move. Loaded before worlds.js. */
window.GN_PLATES=(function(){
"use strict";
const ALL=new Set(("says aintme aintme-boiler aintme-tray aintme-drop buckets buckets-moon buckets-mars buckets-jupiter chess copycat court dnd dnd-pyramid dnd-bluehole escape escape-kitchen escape-studio escape-nassau floor glitch ladder mafia racer ride rules runback spades taboo uno wave brawl arcade rent pot lawn page front think capcity goods "+
"chairs chairs-train chairs-picnic chairs-blackout chairs-wedding chairs-birthday chairs-act chairs-masks chairs-faces chairs-other "+
"rush rush-shack rush-hill rush-market rush-alley rush-rain rush-bridge rush-moon rush-scrap rush-sunrise "+
"heist heist-desk heist-fridge heist-garden heist-dollhouse heist-aquarium heist-piano heist-cake heist-toolbox heist-vault "+
"sort sort-pantry sort-records sort-lockers sort-zoo sort-junkanoo sort-school sort-time sort-mirror sort-dark sort-core "+
"p-bluff p-beale p-reef p-trench p-europa p-dunes p-cloud p-jungle p-shrooms p-library p-academy p-volcano p-yard p-dome p-carnival p-storm p-crystal p-market p-snow p-stadium p-temple p-circuit p-neon p-arcade p-harbor p-snowtrain p-haunt").split(" "));
/* beam: [left %, width %, lean in degrees, color]. lamp: [left %, top %, size in vw, color] */
const SEA="rgba(150,240,255,.3)",SUN="rgba(255,214,140,.34)";
const FX={
  arcade:{lamp:[[50,26,34,"#ff7ad0"]]},brawl:{lamp:[[50,30,40,"#ffb07a"]]},rent:{lamp:[[22.6,18,14,"#ffc46a"]]},pot:{lamp:[[61,20,20,"#ffc46a"],[7,52,9,"#ff9a3a"]]},lawn:{mist:"#6a78b8",lamp:[[73,22,15,"#ffc46a"]]},
  brawl:{lamp:[[50,30,40,"#ffb07a"]]},rent:{lamp:[[22.6,18,14,"#ffc46a"]]},goods:{lamp:[[25,10,13,"#ffc46a"],[50,10,13,"#ffc46a"],[70,13,11,"#ffc46a"],[84,9,13,"#ffc46a"]]},pot:{lamp:[[61,20,20,"#ffc46a"],[7,52,9,"#ff9a3a"]]},lawn:{mist:"#6a78b8",lamp:[[73,22,15,"#ffc46a"]]},
  court:{beam:[[2,15,24,SUN],[74,16,-24,SUN]]},"dnd-bluehole":{beam:[[40,9,12,SEA],[52,7,-4,SEA],[62,10,-16,SEA]]},"p-reef":{beam:[[24,9,10,SEA],[48,8,-3,SEA],[68,9,-14,SEA]]},"heist-aquarium":{beam:[[34,10,8,SEA],[58,8,-8,SEA]]},
  "p-library":{beam:[[42,16,0,SUN]]},"p-dome":{beam:[[50,14,-18,SUN]]},"p-trench":{mist:"#1b6f9a",beam:[[48,6,2,"rgba(120,220,255,.2)"]]},
  aintme:{lamp:[[20,30,16,"#ffc46a"],[80,30,16,"#ffc46a"]]},"aintme-boiler":{mist:"#c88a5a",lamp:[[50,48,26,"#ff7a2a"]]},"aintme-drop":{lamp:[[50,24,28,"#ffe2a0"]]},
  think:{lamp:[[50.6,4,26,"#ffc25a"],[9.6,59,9,"#ffb04a"],[84,54,9,"#ffb04a"],[76.5,75,9,"#ffb04a"]]},mafia:{mist:"#6f8fb8",lamp:[[14.5,32,13,"#ffb44a"],[91,35,9,"#ffc46a"]]},copycat:{mist:"#3fae9a"},rules:{mist:"#d98aa0",lamp:[[50,38,24,"#35d0c0"]]},"p-haunt":{mist:"#7fb48a",lamp:[[12,30,12,"#ffc46a"]]},"p-jungle":{mist:"#3aa07a"},"p-shrooms":{mist:"#b07ad8"},"p-snowtrain":{mist:"#7f8fc0"},
  "chairs-faces":{mist:"#9fb4cc"},"chairs-other":{lamp:[[50,18,14,"#ffe0b0"]]},chairs:{lamp:[[31,45,15,"#ffa84a"],[76,45,15,"#ffa84a"]]},"chairs-blackout":{lamp:[[69,42,13,"#ffa84a"]]},"chairs-birthday":{lamp:[[50,46,18,"#ffb45a"]]},
  glitch:{lamp:[[12,20,20,"#ff5a2a"],[86,18,22,"#a05aff"]]},ladder:{lamp:[[50,18,26,"#ffe27a"]]},chess:{lamp:[[50,14,18,"#5ad0ff"]]},wave:{lamp:[[50,42,34,"#ffb0d8"]]},"sort-core":{lamp:[[50,42,30,"#ff6ae0"]]},ride:{lamp:[[62,40,34,"#ffb06a"]]},
  escape:{lamp:[[71.5,36,14,"#28d7ff"]]},"escape-kitchen":{lamp:[[30,14,16,"#ffc06a"],[80,14,16,"#ffc06a"]]},"escape-studio":{lamp:[[10,24,12,"#ffb45a"],[84,36,12,"#ffb45a"]]},"p-volcano":{lamp:[[50,30,26,"#ff5a1a"]]},"p-storm":{mist:"#e0a868"},spades:{lamp:[[85,48,14,"#ff7a2a"]]}};
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const path=k=>ALL.has(k)?"worlds/plates/"+k+".webp":"";
const src=(id,v)=>v&&path(id+"-"+v)||path(id),place=id=>path("p-"+id);
function html(p){
  const f=FX[p.replace(/^.*\/|\.webp$/g,"")]||{};
  return `<img class="plate" src="${p}" alt="">`+
    (f.lamp||[]).map((l,i)=>`<i class="pl-lamp" style="left:${l[0]}%;top:${l[1]}%;width:${l[2]}vw;height:${l[2]}vw;--c:${l[3]};animation-delay:-${i*1.7}s"></i>`).join("")+
    (f.beam||[]).map((b,i)=>`<i class="pl-beam" style="left:${b[0]}%;width:${b[1]}%;rotate:${b[2]}deg;--c:${b[3]};animation-delay:-${i*3.1}s"></i>`).join("")+
    (f.mist&&!reduce?`<i class="pl-mist" style="--c:${f.mist}"></i><i class="pl-mist b" style="--c:${f.mist}"></i>`:"");
}
return {ALL,src,place,html};
})();
