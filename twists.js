/* Twists: before a stop the family votes on how to play it, and a level that comes back later comes back changed.
   A twist works on any game, because it only touches what every game has: the clocks, the chances, the trip points, the XP and the world outside.
     H.nextTwist   what the vote picked, used by the next deal
     H.twist       the twist of the round being played, or null
   Each one: name, say (what it does, in one line), and any of
     clock  multiplies every clock                 lose / win   chances a loss costs, a win gives back (games the crew wins together)
     free   the first loss costs nothing           xp           multiplies the XP
     away   the game moves to another world        look         a class on the TV's body while it is on
     trip   only makes sense on a trip             pts(got,c)   trip points for one player; c = {won, first, last, beat, all} */
window.GN_TWISTS=(function(){
"use strict";
let A=null;
const LIST={
  double:{icon:"✕2",name:"Double or nothing much",say:"Every point at this stop counts twice.",trip:1,pts:g=>g*2},
  rush:{icon:"⏩",name:"Rush hour",say:"Every clock runs faster. Win it for 2 extra points.",clock:.75,xp:1.5,pts:(g,c)=>c.won!==false&&(c.won||c.first)?g+2:g},
  easy:{icon:"☕",name:"Sunday pace",say:"More time on every clock, one point less.",clock:1.4,pts:g=>Math.max(1,g-1)},
  gamble:{icon:"🎲",name:"All in",say:"Lose and it costs 2 chances. Win and you get one back.",lose:2,win:1,crew:1},
  cat:{icon:"🐾",name:"Bring the cat",say:"The first loss is free. Sahab takes the hit.",free:1,crew:1},
  under:{icon:"⤴",name:"Underdog night",say:"Whoever is last on the trip gets double.",trip:1,later:1,pts:(g,c)=>c.last?g*2:g},
  bounty:{icon:"🎯",name:"Bounty",say:"Finish ahead of the trip leader for 3 extra points.",trip:1,later:1,pts:(g,c)=>c.beat?g+3:g},
  away:{icon:"🪐",name:"Wrong planet",say:"Same game, somewhere it was never meant to be.",away:1,xp:1.25},
  dark:{icon:"🔦",name:"Lights out",say:"The Banneker lost power. Play it by flashlight for 1 extra point.",look:"tw-dark",pts:g=>g+1},
  static:{icon:"📺",name:"The Static is listening",say:"It cuts in when it wants. Win anyway for 2 extra points.",look:"tw-static",pts:(g,c)=>c.won!==false&&(c.won||c.first)?g+2:g},
  plate:{icon:"🍽",name:"Pass the plate",say:"Everybody gets the same points as whoever comes first.",trip:1,pts:(g,c)=>c.all},
  over:{icon:"⚡",name:"Overdrive",say:"Double XP for the whole room.",xp:2}
};
Object.keys(LIST).forEach(k=>LIST[k].id=k);
const get=()=>A&&A.H&&A.H.twist&&LIST[A.H.twist]||null;
const crewGame=g=>A.crewGame(g);
const fits=(t,g)=>{const trip=A.on(),i=trip?A.stop():0;return !(t.trip&&!trip)&&!(t.later&&!i)&&!(t.crew&&!crewGame(g))};
/* n twists for a game: the ones nobody has had for a while, first */
function some(g,n){const seen=A.store.get("twists",[]),all=A.shuffle(Object.values(LIST).filter(t=>fits(t,g)));all.sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id));return A.shuffle(all.slice(0,Math.max(n,6))).slice(0,n)}
const QUESTIONS=["How are we playing this one?","Straight, or make it interesting?","Morpheus wants an answer","What are the house rules?","Last chance to change the rules"];
/* the vote, then on with the round */
function ask(g,next){
  const H=A.H;H.nextTwist=null;if(!A.people().length||!window.GN_GO)return next();
  const two=some(g,2);if(two.length<2)return next();
  const opts=[{label:"Play it straight",sub:"The game as it comes."}].concat(two.map(t=>({label:t.name,sub:t.say})));
  A.busy(true);GN_GO.vote({eyebrow:A.name(g),title:A.shuffle(QUESTIONS)[0],opts,secs:12,done:k=>{A.busy(false);if(A.H!==H)return;H.nextTwist=k?two[k-1].id:null;next()}});
}
/* Called by the deal, once the level is known. Returns the level, moved to another world if the twist says so. */
function deal(level){
  const H=A.H,id=H.nextTwist;H.nextTwist=null;H.twist=LIST[id]?id:null;if(!H.twist)return level;
  A.store.set("twists",A.store.get("twists",[]).filter(x=>x!==id).concat(id).slice(-40));
  if(LIST[id].away&&window.GN_PLACES){const all=Object.keys(GN_PLACES.all).filter(p=>!level||p!==level.place),p=all[Math.floor(Math.random()*all.length)];if(level)level=Object.assign({},level,{place:p})}
  return level;
}
const TIMES=["study","turn","ask","timer","time","clock","day","mins","air"];
/* after everything else has had its say about the settings */
function cfg(c){const t=get();if(t&&t.clock)TIMES.forEach(k=>{if(typeof c[k]==="number"&&c[k]>0)c[k]=k==="mins"?Math.max(2,Math.round(c[k]*t.clock)):Math.max(5,Math.round(c[k]*t.clock))});return c}
/* what a loss does to the chances: {cost, free} */
function loss(r){const t=get();if(t&&t.free&&!r.freed){r.freed=true;return {cost:0,free:true}}return {cost:t&&t.lose||1,free:false}}
const gain=()=>{const t=get();return t&&t.win||0};
const xp=()=>{const t=get();return t&&t.xp||1};
const pts=(got,c)=>{const t=get();return t&&t.pts?t.pts(got,c):got};
/* the TV's look, and the Static cutting in */
let look="",cut=0;
function paint(){
  const t=A&&A.mode==="host"&&A.live()?get():null,l=t&&t.look||"";
  if(l!==look){if(look)document.body.classList.remove(look);if(l)document.body.classList.add(l);look=l;cut=Date.now()+15e3}
  if(l==="tw-static"&&Date.now()>cut&&!document.hidden){cut=Date.now()+22e3+Math.random()*25e3;burst()}
}
const quiet=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function burst(){if(quiet)return;const b=document.createElement("div");b.className="tw-burst";b.setAttribute("aria-hidden","true");document.body.append(b);A.sound("static");setTimeout(()=>b.remove(),1100)}
const pub=()=>{const t=get();return t?[t.name,t.say]:null};
return {init(a){A=a;setInterval(paint,500)},LIST,ask,some,deal,cfg,loss,gain,xp,pts,get,pub,burst};
})();
