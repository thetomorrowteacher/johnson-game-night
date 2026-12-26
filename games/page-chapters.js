/* Same Page: the chapters. Each one is two stories that got bound into one book. stories[0] is on the left page, stories[1] on the right.
   air: what a second Jump does on that page (AIR in page-sim.js). hand: what the Power button is there; far: it reaches switches out over the edge.
   rooms: the kinds are in ROOM in page-sim.js. turn:1 means the right page goes first. flip: at the end of that room the two crews trade stories.
   says: what The Editor writes in the margin, by room. boss: what it says when you meet it. end: how the chapter turned out.
   look: which place games/page-worlds.js builds. */
window.GN_PAGES=(function(){
"use strict";
const LIST=[
{id:"rain",name:"Rain and Pine",say:"A detective story got stuck to a forest story. Neither one likes it.",
  stories:[{name:"Neo Memphis, 2147",look:"neon"},{name:"The Pine Yard",look:"pine"}],air:["dash","glide"],hand:[{name:"Hack",far:1,say:"Points your lens at a far-off switch."},{name:"Whistle",say:"Wakes up whatever is next to you."}],
  ride:{name:"The Big Cat",say:"Sahab got big. Hold on to the fur."},
  says:{2:"One book. One story. Pick.",5:"Who said you could trade?",8:"I had this page so clean."},boss:"You people talk over each other. I can fix that.",end:"The detective found the forest. The case is wide open.",
  rooms:["open","hop",["bridge",{turn:0}],"press",["hold",{turn:1,flip:1}],"hop",["blind",{turn:0}],"ride",["sync",{flip:1}],["lift",{turn:0}],"seam","boss"]},
{id:"stove",name:"Stove Top, Moon Top",say:"Somebody's cookbook fell into somebody's space story. Watch the grits.",
  stories:[{name:"Big Mama's Counter",look:"kitchen"},{name:"Moon Depot",look:"moon"}],air:["spring","double"],hand:[{name:"Spoon",say:"Bangs on the thing in front of you."},{name:"Bolt",far:1,say:"Fires a bolt at a far-off switch."}],
  ride:{name:"The Skillet",say:"It slides. That's the whole plan."},
  says:{2:"A cookbook is not a spaceship.",5:"Stop helping each other.",9:"There's gravy on the moon. I'm circling that."},boss:"Seasoning is not in the outline.",end:"There's a plate on the moon with your name on it.",
  rooms:["open","hop",["hold",{turn:0}],"spin",["bridge",{turn:1,flip:1}],"hop","press","ride",["blind",{turn:1}],["lift",{turn:1,flip:1}],"sync","seam","boss"]},
{id:"crown",name:"The Crown and the Cabinet",say:"A kingdom above the clouds, wired straight into an arcade game.",
  stories:[{name:"The Cloud Kingdom",look:"kingdom"},{name:"Inside the Cabinet",look:"arcade"}],air:["glide","double"],hand:[{name:"Drum",say:"One hit wakes the stone."},{name:"Coin",far:1,say:"Flicks a coin at a far-off switch."}],
  ride:{name:"The Royal Couch",say:"It flies. Nobody knows why."},
  says:{2:"Kings don't get extra lives.",4:"That's not how chapters work.",8:"Quarters? In a kingdom?"},boss:"I only need one hero. The rest of you are extra words.",end:"The kingdom got a high score.",
  rooms:["open","spin","hop",["lift",{turn:0,flip:1}],["blind",{turn:0}],"hop","press","ride",["bridge",{turn:0,flip:1}],"sync",["hold",{turn:1}],"seam","boss"]},
{id:"deep",name:"Deep Water, Dry Sand",say:"Half the page is soaking wet. The other half hasn't seen rain in a thousand years.",
  stories:[{name:"The Blue Hole",look:"deep"},{name:"Two Suns Station",look:"desert"}],air:["double","dash"],hand:[{name:"Shell",far:1,say:"Skips a shell at a far-off switch."},{name:"Lantern",say:"Lights what's next to you."}],
  ride:{name:"The Lost Train Car",say:"No engine. No brakes. No questions."},
  says:{2:"It's wet or it's dry. It can't be both.",5:"You can't swim through a desert.",9:"Fine. I'll cross it all out."},boss:"Same water, same sand, same nothing. So peaceful.",end:"It rained in the desert, and somebody taught it how.",
  rooms:["open","hop","press",["hold",{turn:0,flip:1}],"spin",["bridge",{turn:1}],"hop","ride",["lift",{turn:1,flip:1}],["blind",{turn:1}],"sync","seam","boss"]},
{id:"juke",name:"Juke Joint, Sugar Hill",say:"A scary story and a sweet story walk into the same book.",
  stories:[{name:"The Midnight Juke",look:"juke"},{name:"Sugar Hill",look:"candy"}],air:["dash","spring"],hand:[{name:"Snap",say:"Snaps the lights on beside you."},{name:"Gumball",far:1,say:"Shoots a gumball at a far-off switch."}],
  ride:{name:"The Runaway Piano",say:"It only knows one song."},
  says:{2:"Scary or sweet. Choose.",5:"Turn that music down.",9:"Nobody dances in my drafts."},boss:"I'm taking out the music. Quiet is correct.",end:"The candy shop stays open late now. There's a band.",
  rooms:["open",["blind",{turn:0}],"hop","spin",["bridge",{turn:0,flip:1}],"press","hop","ride",["hold",{turn:1}],["sync",{flip:1}],["lift",{turn:0}],"seam","boss"]},
{id:"last",name:"The Last Page",say:"Blank paper on one side, spilled ink on the other. This is where The Editor works.",
  stories:[{name:"The Blank Page",look:"paper"},{name:"The Spill",look:"ink"}],air:["double","glide"],hand:[{name:"Pencil",far:1,say:"Draws a line to a far-off switch."},{name:"Blot",say:"Splats what's next to you."}],
  ride:{name:"The Paper Plane",say:"Folded it ourselves. It's fine."},
  says:{2:"Look at that. Blank. Perfect.",5:"You're leaving footprints on my page.",9:"Every family tells it wrong."},boss:"I was a storyteller once. Nobody listened either.",end:"The Editor put the pencil down, and asked what happens next.",
  rooms:["open","hop",["bridge",{turn:1}],"spin",["lift",{turn:0,flip:1}],"press",["blind",{turn:0}],"ride","hop",["hold",{turn:0,flip:1}],["blind",{turn:1}],"sync","seam","boss"]}
];
LIST.forEach((c,i)=>{c.d=i});
return {LIST,get:id=>LIST.find(c=>c.id===id)||LIST[0]};
})();
