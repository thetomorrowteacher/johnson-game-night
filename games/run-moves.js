/* Run It Back: the special move everybody has, and what Sahab can turn into. Names and rules only, no screen.
   A move charges while you play (records, bots, rescues, hits on the boss). `do` lists what it does, in words games/run-sim.js knows:
     bridge  a road of light ahead of whoever used it         guard   a shield for everybody
     quake   every bot on screen breaks                       freeze  bots stand still for a while
     shot    something huge flies across and breaks bots      grab    every record on screen comes to the crew, shared out
     pop     everybody comes out of their bubble              charge  everybody's power is ready again
     tough   everybody can shrug off one more hit
   Every move also knocks the boss dizzy and costs it a little.  art: the drawing in the close-up.  prop: what games/run3d.js puts in the world. */
window.GN_MOVES=(function(){
"use strict";
const M={
  ennis:{name:"Blueprint",cry:"If it isn't there, build it.",say:"Draws a road of light for the whole crew.",do:["bridge"],art:"surge",prop:"grid"},
  coral:{name:"Game Plan",cry:"Everybody has a part. Go.",say:"Gets everybody up, covers them and stops the bots.",do:["pop","guard","charge","freeze"],art:"surge",prop:"plan"},
  essence:{name:"One Rep Max",cry:"Light weight.",say:"Drops the bar so hard that every bot breaks.",do:["quake"],art:"surge",prop:"bar"},
  eden:{name:"Buzzer Beater",cry:"Count it.",say:"One huge shot. It clears the way and brings in every record.",do:["shot","grab"],art:"surge",prop:"ball"},
  smooth:{name:"Slow Jam",cry:"Easy now.",say:"The bots slow all the way down, and your powers come back.",do:["freeze","charge"],art:"power",prop:"notes"},
  auntie:{name:"Come and Eat",cry:"Nobody runs hungry.",say:"Everybody gets up, and everybody can take one more hit.",do:["pop","tough"],art:"power",prop:"plate"},
  unc:{name:"Big Six",cry:"Domino!",say:"Slams a domino. Bots break, and the crew is covered.",do:["quake","guard"],art:"power",prop:"domino"},
  puffs:{name:"Bubble Trouble",cry:"Pop, pop, pop.",say:"Pops every bot and every bubble there is.",do:["quake","pop"],art:"power",prop:"bubbles"},
  locs:{name:"Riptide",cry:"Here comes the water.",say:"A wave rolls ahead and covers the crew behind it.",do:["shot","guard"],art:"power",prop:"wave"},
  fro:{name:"Soul Line",cry:"Down the middle!",say:"The bots stop to dance, and the records come to you.",do:["freeze","grab"],art:"power",prop:"disco"},
  cap:{name:"Fastball",cry:"Try to hit that.",say:"A pitch nobody can stop, and every power is ready.",do:["shot","charge"],art:"power",prop:"pitch"},
  queen:{name:"Bow Down",cry:"I said what I said.",say:"Bots stop, then break.",do:["freeze","quake"],art:"power",prop:"crown"}
};
/* Sahab changes when somebody catches the star that cat brings. A different one every time */
const FORMS=[
  {id:"big",name:"Big Sahab",say:"Runs ahead and flattens bots",secs:10,c:"#ff9a4a",art:"surge"},
  {id:"magnet",name:"Magnet Sahab",say:"Records fly to everybody",secs:12,c:"#7df0ff",art:"power"},
  {id:"lives",name:"Nine Lives Sahab",say:"Falls and hits don't count, nine times",secs:14,c:"#fff0a8",art:"win"},
  {id:"copy",name:"Copycat Sahab",say:"Three of that cat, and all of them scratch",secs:11,c:"#c08bff",art:"dash"}
];
return {M,FORMS,of:av=>M[av]||M.smooth,form:id=>FORMS.find(f=>f.id===id)||null};
})();
