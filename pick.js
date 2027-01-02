/* "Pick a game": one screen with every game on it, from the home screen (Free Play) and from an open room (Change game).
   The games are read from the .game-tile articles in index.html, so a new game shows up here by itself. Its article needs data-kind,
   one of the keys in KINDS; a kind that no game uses has no button. Its one-sentence goal goes in GN_GOAL, which the lobby and the
   practice screens use too. */
window.GN_GOAL={
  dnd:"Work as one team, roll the big die, and beat the boss.",
  glitch:"Compare stories and find the person whose case file is a little off.",
  escape:"Put everybody's clues together and open 5 locks before time runs out.",
  aintme:"Do the jobs together, and find the one who's messing them up on purpose.",
  mafia:"Find the Opps and vote them out before they get everybody.",
  think:"One puzzle a floor, and every floor is harder. Keep your lamp lit to the top.",
  rules:"Test words at the gate and be first to figure out its secret rule.",
  brawl:"Knock the others off the stage. The last one standing wins.",
  arcade:"Tap one of four quick arcade games on your phone and play right away.",
  runback:"Get the whole crew to the end of the stage and beat the boss.",
  page:"Two crews in two stories help each other get to the end.",
  sort:"Sort 16 words into 4 groups of 4 before the air runs out.",
  racer:"Be first over the finish line. Your phone is the wheel.",
  lawn:"Grow plants and throw slippers to keep the sleepwalkers off the porch.",
  court:"Argue a silly case out loud and win over the jury.",
  capcity:"Pick an answer and make everybody believe it, even when it's wrong.",
  front:"Hide behind a made-up page, then guess who is behind everybody else's.",
  says:"Guess what most people said. Three misses and the other team can steal it.",
  rent:"Buy streets and charge rent. The richest player wins.",
  heist:"Talk each other past the guards and get out with the snack.",
  rush:"Play your part in the band, right on the beat.",
  chairs:"Share your clues and put all nine guests in the right chairs.",
  ride:"Look around with your phone, zap the bugs and get everybody home.",
  flaugin:"Everybody knows the secret word except one person. Find them.",
  agenda:"Talk the family into the choice on your secret card.",
  chess:"Move your pieces, no turns, and knock out the other team's King.",
  spades:"You and your partner win as many tricks as you said you would.",
  uno:"Match the color or the number, and be first to empty your hand.",
  copycat:"Everybody has the same secret mission except one person. Find them.",
  taboo:"Get your team to say the word without using the banned words.",
  wave:"One person gives a clue. Everybody guesses where it lands on the scale.",
  floor:"Win quick trivia battles and take over the whole board.",
  ladder:"Change one letter at a time until you reach the last word.",
  buckets:"Shoot hoops with your phone. Most points wins.",
  goods:"Everybody gets the same messy store. Put three of a kind on one shelf to sell them.",
  pot:"Leave the money alone, or sneak some. Then work out who did."
};
window.GN_PICK=(function(){
"use strict";
const KINDS=[["action","Action"],["arcade","Arcade"],["rides","Rides"],["team","Team up"],["talk","Bluff and talk"],["words","Words and puzzles"],["cards","Cards and boards"]];
let A=null,box=null,at="",kind="",back=null,o=null;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=mk("button",c,x);b.type="button";b.onclick=f;return b};
const plain=e=>e?e.textContent.replace(/\s+/g," ").trim():"";
/* a game with more than one way to play can say its own (goal() in games/*.js) */
const goal=g=>{const p=(window.GN_PLUGINS||{})[g];return p&&p.goal&&p.goal()||(window.GN_GOAL||{})[g]||""};
/* every game on the shelf, in the order of index.html */
const all=()=>[...document.querySelectorAll(".game-tile[data-game]")].filter(e=>!e.hidden).map(e=>{const q=s=>e.querySelector(s),d=plain(q(".game-desc"));
  return {id:e.dataset.game,kind:e.dataset.kind||"",name:A&&A.name(e.dataset.game)||plain(q(".game-name")),desc:d,goal:goal(e.dataset.game)||d,seats:plain(q(".seats")),img:"tiles/"+e.dataset.game+".jpg",host:q("[data-host]"),one:q("[data-local]"),top:e.classList.contains("top-rated"),alone:q(".row a[href]")}});
const people=s=>s.split(/[·,]/)[0].trim();

/* opt: {now: the game to start on, act: what the button says, go(id), one(id): leave out where a one-phone game makes no sense, more: [[name, a few words, what it does], ...] for a night of several games} */
function open(opt){
  if(box)return;o=opt||{};back=document.activeElement;const list=all();at=list.some(g=>g.id===o.now)?o.now:list[0].id;kind="";
  box=mk("div","pick");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Pick a game");
  const top=mk("div","pick-top"),tabs=mk("div","pick-tabs"),grid=mk("div","pick-grid"),info=mk("div","pick-info");
  tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Kinds of games");
  [["","All games"],...KINDS.filter(k=>list.some(g=>g.kind===k[0]))].forEach(([k,t])=>{const b=btn("",t,()=>{kind=k;A.FX.play("pop");paint(true)});b.dataset.k=k;tabs.append(b)});
  top.append(mk("h2","","Pick a game"),btn("pick-x",o.back||"Back",()=>close()),tabs);
  if(o.more&&o.more.length){const m=mk("div","pick-more");m.append(mk("p","","More than one game?"));o.more.forEach(([t,s,f])=>{const b=btn("",t,()=>{close(true);f()});b.append(mk("small","",s));m.append(b)});top.append(m)}
  list.forEach(g=>{const b=btn("pick-card","",()=>choose(g.id,true)),i=mk("img");b.dataset.g=g.id;i.src=g.img;i.alt="";i.decoding="async";i.loading="lazy";b.append(i,mk("b","",g.name),mk("small","",(g.top?"★ Top rated · ":"")+people(g.seats)));b.ondblclick=()=>play(g);b.onfocus=()=>{if(at!==g.id&&b.matches(":focus-visible"))choose(g.id)};grid.append(b)});
  box.append(top,grid,info);document.body.append(box);document.body.classList.add("pick-on");document.addEventListener("keydown",keys,true);
  paint(false);info.classList.remove("up");const c=card(at);if(c){c.scrollIntoView({block:"nearest"});c.focus({preventScroll:true})}A.FX.play("swoosh");
}
const card=id=>box&&box.querySelector('.pick-card[data-g="'+id+'"]');
const seen=()=>[...box.querySelectorAll(".pick-card")].filter(b=>!b.hidden);
function paint(jump){
  const list=all();box.querySelectorAll(".pick-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===kind)));
  box.querySelectorAll(".pick-card").forEach(b=>{const g=list.find(x=>x.id===b.dataset.g);b.hidden=!g||!!kind&&g.kind!==kind});
  box.classList.toggle("some",!!kind);
  const s=seen();if(jump&&s.length&&!s.some(b=>b.dataset.g===at))at=s[0].dataset.g;if(jump)box.querySelector(".pick-grid").scrollTop=0;choose(at);
}
/* by: a tap. On a phone that slides the details up over the list. */
function choose(id,by){
  const g=all().find(x=>x.id===id);if(!g||!box)return;at=id;if(by)A.FX.play("tap");
  box.querySelectorAll(".pick-card").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.g===id)));
  const info=box.querySelector(".pick-info"),row=mk("div","pick-go"),i=mk("img"),x=btn("pick-down","Close",()=>{info.classList.remove("up");const c=card(at);if(c)c.focus({preventScroll:true})});
  info.textContent="";i.src=g.img;i.alt="";row.append(btn("btn-big pick-play",o.act||"Play",()=>play(g)));
  if(o.one&&g.one)row.append(btn("btn-chalk btn-small","Play on one phone",()=>{const f=o.one;close(true);f(g.id)}));
  if(g.alone){const a=mk("a","btn-chalk btn-small",plain(g.alone));a.href=g.alone.getAttribute("href");row.append(a)}
  const words=mk("div","pick-words");words.append(mk("h3","",g.name),mk("p","pick-goal",g.goal),mk("p","pick-seats",g.seats));if(g.desc!==g.goal)words.append(mk("p","pick-desc",g.desc));if(A.rating)words.append(A.rating(g.id));
  info.append(x,i,words,row);if(by){info.classList.add("up");if(getComputedStyle(x).display!=="none")row.firstChild.focus({preventScroll:true})}
}
function play(g){const f=o.go;close(true);f(g.id)}
function close(quiet){
  if(!box)return;box.remove();box=null;document.body.classList.remove("pick-on");document.removeEventListener("keydown",keys,true);
  if(!quiet){A.FX.play("swoosh");if(back&&back.isConnected)back.focus({preventScroll:true})}back=null;
}
/* arrows go around the cards, Enter on the chosen card plays it */
function keys(e){
  if(!box||e.metaKey||e.ctrlKey||e.altKey)return;const f=document.activeElement,on=f&&f.classList.contains("pick-card");
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();const i=box.querySelector(".pick-info");if(i.classList.contains("up")&&getComputedStyle(i.querySelector(".pick-down")).display!=="none")i.querySelector(".pick-down").click();else close();return}
  if(e.key==="Tab"){const all=[...box.querySelectorAll("button,a[href]")].filter(b=>b.offsetParent),i=all.indexOf(f),n=e.shiftKey?i-1:i+1;if(i<0||n<0||n>=all.length){e.preventDefault();all[n<0&&i>=0?all.length-1:0].focus()}return}
  if(on&&(e.key==="Enter")&&f.dataset.g===at){e.preventDefault();if(!e.repeat)play(all().find(g=>g.id===at));return}
  const go={ArrowRight:1,ArrowLeft:-1,ArrowDown:"d",ArrowUp:"u"}[e.key];if(!go||!on&&f!==document.body)return;e.preventDefault();e.stopPropagation();
  const s=seen(),i=Math.max(0,s.indexOf(on?f:card(at))),cols=s.filter(b=>b.offsetTop===s[0].offsetTop).length,n=typeof go==="number"?i+go:i+(go==="d"?cols:-cols),t=s[n];
  if(t){t.focus({preventScroll:true});t.scrollIntoView({block:"nearest"});choose(t.dataset.g)}
}
return {init(a){A=a},open,close,goal,on:()=>!!box};
})();
