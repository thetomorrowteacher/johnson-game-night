/* What Cut It Out! puts in its cases. Each thing has six pictures in games/art/cake: -1 to -4 are the real ones, -5 is the cake, -6 is the cake cut open.
   d: how hard the cake is to spot (1 easy, 3 hard). tell: what gave it away, said after the cut. in: what's inside. */
window.GN_CAKETHINGS=(function(){
"use strict";
const THING={
  skillet:{name:"Skillets",one:"skillet",d:2,tell:"Real iron is rough. That one was smooth all over.",in:"Chocolate all the way down"},
  conch:{name:"Conch Shells",one:"conch shell",d:2,tell:"The points were too round. The sea doesn't sand that neat.",in:"Pink velvet and cream"},
  boombox:{name:"Boomboxes",one:"boombox",d:3,tell:"The corners were soft, and the buttons were all one piece.",in:"Red velvet"},
  ball:{name:"Basketballs",one:"basketball",d:3,tell:"The lines were a little wobbly. No factory does that.",in:"Yellow cake and chocolate"},
  cowbell:{name:"Cowbells",one:"cowbell",d:2,tell:"Not one scratch on it. A real cowbell has been to Junkanoo.",in:"Strawberry and vanilla"},
  teapot:{name:"Teapots",one:"teapot",d:2,tell:"The handle was too thick, and the lid had no gap.",in:"Lemon and cream"},
  books:{name:"Old Books",one:"stack of books",d:3,tell:"The pages were too even. Real ones have been read.",in:"Red velvet, four chapters"},
  toolbox:{name:"Toolboxes",one:"toolbox",d:1,tell:"No scratches and no rust. Nobody ever fixed a thing with that.",in:"Chocolate and cream"},
  boot:{name:"Work Boots",one:"boot",d:3,tell:"The leather had no deep creases. That boot never worked a day.",in:"Caramel"},
  camera:{name:"Cameras",one:"camera",d:3,tell:"The edges were too soft, and the lens was a little flat.",in:"Yellow cake and chocolate"},
  strawbag:{name:"Straw Bags",one:"straw bag",d:3,tell:"The straw lines ran together. Real plaiting goes over and under.",in:"Coconut"},
  drum:{name:"Goatskin Drums",one:"drum",d:3,tell:"The ropes were stuck to the side. Real ones pull tight.",in:"Pineapple"},
  skate:{name:"Roller Skates",one:"roller skate",d:3,tell:"The leather was too clean and a little puffy.",in:"Strawberry"},
  sauce:{name:"Hot Sauce",one:"bottle of hot sauce",d:3,tell:"The label was too thick at the edges.",in:"Red velvet. No pepper, thank goodness"},
  bear:{name:"Teddy Bears",one:"teddy bear",d:1,tell:"That wasn't fur. Somebody piped every hair of it.",in:"Chocolate and cream"}
};
/* the museum's rooms. Each one is a level, and mod is what the room does to the cases on the TV */
const ROOMS=[
  {id:"front",name:"The Front Room",say:"Five in a row, good light, no excuses.",where:"The Museum of Real Things",mod:"plain",tip:"Look close. One of them is cake."},
  {id:"mixed",name:"Lost and Found",say:"Five different things, and only one is cake.",where:"The museum's basement",place:"market",mod:"mixed",tip:"They're all different. One of them is cake."},
  {id:"peek",name:"Quick Look",say:"The curtain closes after six seconds.",where:"The museum's theater",place:"carnival",mod:"peek",tip:"The curtain closes in six seconds."},
  {id:"belt",name:"The Loading Dock",say:"The cases ride by on a belt.",where:"Behind the museum",place:"yard",mod:"belt",tip:"They keep moving. Keep up."},
  {id:"hall",name:"The Long Hallway",say:"They start far away and roll closer.",where:"The west wing",place:"library",mod:"hall",tip:"Wait for it, or trust your eyes."},
  {id:"dark",name:"Night Shift",say:"The lights are off, and there's one flashlight.",where:"The museum after hours",place:"haunt",mod:"dark",tip:"Follow the flashlight."},
  {id:"frost",name:"The Deep Freeze",say:"The glass is frosted over, and it clears up slowly.",where:"Down in the ice",place:"europa",mod:"frost",tip:"Give the frost a minute."},
  {id:"float",name:"Gravity's Off",say:"Somebody unplugged the floor. Everything spins.",where:"The roof of the museum",place:"cloud",mod:"float",tip:"Tilt your head."}
];
const ROOM=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const CLAIMS=["Number # looks dry to me.","I'd put a fork in number #.","Number # is not even trying.","My auntie has one just like number #.","Go ahead, smell number #.","Number # just sweated. I saw it."];
const pick=(l,R)=>l[Math.floor(R()*l.length)%l.length];
function mix(l,R){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
/* Five cases and which one is the cake. things: one id, or five for a mixed shelf (the first one is the cake). */
function setup(things,R){
  const mixed=things.length>1,real=mix([1,2,3,4],R),l=mixed?things.slice(0,5).map((o,i)=>({o,v:i?pick([1,2,3,4],R):5})):[{o:things[0],v:5}].concat(real.map(v=>({o:things[0],v})));
  const cases=mix(l,R).map(c=>({o:c.o,v:c.v,f:R()<.5?1:0}));return {cases,fake:cases.findIndex(c=>c.v===5)};
}
/* n things nobody has seen for a while, easy ones first. seen: ids, newest last. */
function choose(n,seen,R){
  const age=id=>seen.lastIndexOf(id),l=mix(Object.keys(THING),R).sort((a,b)=>age(a)-age(b)).slice(0,n);return l.sort((a,b)=>THING[a].d-THING[b].d);
}
/* guesses: {pid: case or null}, order: who locked first to last. Right 2 and the first right one 1 more. The Baker gets 1 for each person fooled, 3 at most. */
function score(guesses,fake,order,baker){
  const ids=Object.keys(guesses),right=ids.filter(i=>guesses[i]===fake),wrong=ids.filter(i=>guesses[i]!==fake),pts={},first=order.find(i=>right.includes(i))||null;
  ids.forEach(i=>pts[i]=right.includes(i)?2+(i===first?1:0):0);if(baker)pts[baker]=Math.min(3,wrong.length);
  return {pts,right,wrong,first,lose:wrong.concat(baker&&ids.length&&!wrong.length?[baker]:[])};
}
/* the wrong case most people picked, so the knife can bounce off it */
function decoy(guesses,fake){const c={};Object.values(guesses).forEach(g=>{if(g!=null&&g!==fake)c[g]=(c[g]||0)+1});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k==null?null:+k}
return {THING,ROOMS,ROOM,CLAIMS,setup,choose,score,decoy,mix};
})();
if(typeof module!=="undefined")module.exports=window.GN_CAKETHINGS;
