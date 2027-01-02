/* Worlds and cut scenes for the story games.
   GN_WORLD.set(id): the place behind everything (a painted scene plus a few slow moving parts), with its own colors from
   body[data-game] in the page styles. GN_WORLD.set(null) goes back to the regular family background.
   GN_CINE.play(kind, o): a full-screen moment on the TV, in that world: intro, act, reveal, win, lose, power. Tap or press a key to skip.
   The places are pictures in worlds/plates (plates.js); worlds.js holds the same places drawn in code, for when a picture is missing. Rooms of the ship drawn by Dot are in worlds/rooms and are used by the games listed in PAINTED. */
window.GN_WORLD=(function(){
"use strict";
const PAINTED={agenda:"worlds/rooms/deck.jpg",flaugin:"worlds/rooms/vault.jpg"};
/* light that moves over a painted place */
const OVER={flaugin:'<div class="w-redalert"></div>'};
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const SCENES=window.GN_SCENES||{};
/* small things in the air, one kind for each world */
const AIR={glitch:"rain",dnd:"ember",chess:"bit",uno:"bit",ladder:"bit",copycat:"spore",aintme:"dust",mafia:"spore",wave:"spore",rules:"sand",think:"ember",spades:"ember",floor:"spore",capcity:"spore",taboo:"spore",says:"dust",flaugin:"dust",agenda:"dust",buckets:"dust",runback:"dust",brawl:"dust",page:"dust",racer:"dust",ride:"dust",sort:"dust",court:"dust",heist:"dust",front:"dust",rent:"dust",bingo:"dust",goods:"dust",pot:"ember",lawn:"spore",rush:"ember",chairs:"dust"};
function air(id,v){const k=v&&PL()&&PL().has(v)?PL().air(v):AIR[id];if(!k||reduce)return "";const n=k==="rain"?34:18,sp={rain:[.6,.5],ember:[6,6],bit:[5,5],spore:[9,9],sand:[2.4,2.6],dust:[14,10]}[k];
  return `<div class="w-fx ${k}">${R(n,i=>`<i style="left:${(rnd(i,7)*104-2).toFixed(1)}%;top:${k==="rain"?-14:(rnd(i,6)*100).toFixed(1)}%;animation-delay:-${(rnd(i,8)*(sp[0]+sp[1])).toFixed(2)}s;animation-duration:${(sp[0]+rnd(i,9)*sp[1]).toFixed(2)}s"></i>`)}</div>`}
const PL=()=>window.GN_PLACES;
const PT=()=>window.GN_PLATES;
/* a painted picture first (plates.js, or a room of the ship); the scene drawn in code when there is none, or when the picture won't load */
const drawn=(id,v)=>v&&PL()&&PL().has(v)?PL().art(v,true):SCENES[id]?SCENES[id](v):"";
const pic=(id,v)=>{if(!has(id))return "";if(v&&PL()&&PL().has(v))return PL().art(v);if(PAINTED[id])return `<img src="${GN_EDITION.art(PAINTED[id])}" alt="">${OVER[id]||""}`;const p=PT()&&PT().src(id,v);return p?PT().html(p):SCENES[id](v)};
const has=id=>!!(SCENES[id]||PAINTED[id]);
let box=null,cur=null;
/* v: which version of the place, when a game has more than one (the room in Locked In, the story in Dungeons & Johnsons) */
let ver=null;
function set(id,v){
  if(!has(id))id=null;v=v||null;if(id===cur&&v===ver)return;cur=id;ver=v;
  if(id)document.body.dataset.game=id;else delete document.body.dataset.game;
  document.body.classList.toggle("in-world",!!id);
  if(!box){box=document.createElement("div");box.id="world";box.setAttribute("aria-hidden","true");document.body.prepend(box)}
  box.textContent="";if(!id)return;
  box.innerHTML=pic(id,v)+air(id,v);const im=box.querySelector("img");box.classList.toggle("painted",!!im);
  if(im&&im.classList.contains("plate")){if(!im.complete){im.classList.add("wait");im.onload=()=>im.classList.remove("wait")}im.onerror=()=>{if(im.isConnected){box.classList.remove("painted");box.innerHTML=drawn(id,v)+air(id,v)}}}
}
return {set,get:()=>cur,version:()=>ver,has,art:(id,v)=>pic(id,v===undefined&&id===cur?ver:v),PAINTED};
})();

window.GN_CINE=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let box=null,t=0,after=null,off=null;
const GO=()=>window.GN_GO;
const CUE={leg:"transition",intro:"intro",act:"transition",reveal:"reveal",win:"win",lose:"lose",power:"power",reward:"reward"};
const LEN={leg:7000,beat:4200,boot:4400,intro:7000,act:2400,reveal:5200,win:6400,lose:5200,power:2200,reward:2600};
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
/* No two showings are quite alike: who stands where, how they stand, how the title lands, how the light turns, which way the camera leans. */
const pickN=n=>Math.floor(Math.random()*n);
const MOODS={intro:["land","guard","leap","surge","point","think","power","win"],win:["surge","leap","win","power"],act:["walk","run","guard","point"],lose:["lose","shock"],reveal:["shock"],power:["surge","power"]};
const mixUp=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=pickN(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* o: {game,title,sub,eyebrow,who:[{av,name}],mood,ms,cue,done,where,sahab: the mood of the family cat, who strolls in from the side} */
/* The Johnsons travel through space and time: every story game is a stop on the trip. `where` is [place, when]. */
function sky(){const s=mk("div","warp-sky");for(let i=0;i<28;i++){const st=mk("i");st.style.cssText=`--a:${(i*137.5%360).toFixed(1)}deg;animation-delay:-${(i*.37%1.1).toFixed(2)}s`;s.append(st)}return s}
/* The Banneker, the family ship: whoever is riding sits under the canopy, and Sahab is losing the fight with the hood. */
/* When only the family is aboard, the whole crew is in the picture already. Guests get a seat in the open one. form: core, rover or transport */
function car(who,form){
  const AV=window.GN_AV;
  if(AV&&(who||[]).length&&who.every(p=>AV.isFamily(AV.norm(p.av,p.name)))){const c=mk("div","warp-car crew "+(form||"core")),b=mk("div","warp-body");b.innerHTML=`<img src="${GN_EDITION.art("avatars/ship/"+(form||"core")+".webp")}" alt="">`;c.append(b);return c}
  const c=mk("div","warp-car"),riders=mk("div","warp-riders"),body=mk("div","warp-body");body.innerHTML=`<img src="${GN_EDITION.art("avatars/ship/empty.webp")}" alt="" width="913" height="378">`;body.append(riders);c.append(body);
  if(AV){(who||[]).slice(0,5).forEach((p,i)=>riders.append(AV.el(p.av,["win","shock","talk","idle","point"][i%5],"lg",p.name)));const s=AV.el("sahab","shock","lg");s.classList.add("warp-cat");c.append(s)}
  return c;
}
function warp(o,next){
  const ms=show("warp",{game:o.game,eyebrow:"Next stop",title:o.where[0],sub:o.where[1],who:[],cue:"transition",sound:o.sound,ms:4200,done:next});
  if(!box)return ms;
  const w=box.querySelector(".cine-world");if(w)w.remove();
  box.prepend(sky());box.querySelector(".cine-mid").prepend(car(o.who));return ms;
}
/* Game nights start on the ship: Morpheus scans the room and builds the place around the crew. */
function boot(o,next){
  const ms=show("boot",{game:o.game,eyebrow:"Morpheus is building",title:o.where[0],sub:o.where[1],who:[],cue:"boot",sound:o.sound,ms:4400,done:next});
  if(!box)return ms;
  const ship=mk("div","boot-ship");ship.innerHTML='<img src="'+GN_EDITION.art("worlds/rooms/chamber.jpg")+'" alt="">';box.prepend(ship);
  const orb=mk("div","boot-orb");orb.append(mk("i"),mk("i"),mk("i"),mk("b"));box.querySelector(".cine-mid").before(orb,mk("div","boot-scan"));return ms;
}
function play(kind,o){
  o=o||{};if(kind==="intro"&&o.where&&!reduce)return (o.by==="night"?boot:warp)(o,()=>show(kind,o))+(o.ms||LEN.intro);
  return show(kind,o);
}
function show(kind,o){
  o=o||{};stop(true);
  const AV=window.GN_AV,S=window.GN_SCORE;
  box=mk("div","cine k-"+kind+(o.game?" g-"+o.game:"")+(o.tone?" t-"+o.tone:""));box.setAttribute("role","status");
  if(window.GN_WORLD&&GN_WORLD.has(o.game)){const w=mk("div","cine-world");w.innerHTML=GN_WORLD.art(o.game);box.append(w)}
  box.append(mk("div","cine-rays"),mk("i","bar top"),mk("i","bar bottom"));
  const mid=mk("div","cine-mid");
  const who=(kind==="intro"?mixUp(o.who||[]):o.who||[]).slice(0,kind==="intro"?8:6),moods=mixUp(MOODS[kind]||MOODS.reveal),late=pickN(moods.length);
  box.classList.add("va"+pickN(4),"vb"+pickN(3),"vc"+pickN(3));
  if(who.length&&AV){const row=mk("div","cine-cast n"+who.length);who.forEach((p,i)=>{const c=mk("figure");c.style.setProperty("--i",i);const m=o.mood||(kind==="intro"&&AV.FIT[o.game])||moods[(i+late)%moods.length];if(window.GN_UP&&GN_UP.ready()&&GN_UP.has(p,"glow"))c.classList.add("glowing");c.append(AV.el(p.av,m,"xl full",p.name),mk("figcaption","",p.name));row.append(c)});mid.append(row)}
  const skip=mk("p","cine-skip","Skip: tap here, press Enter, or use your phone");
  const words=mk("div","cine-words");
  if(o.eyebrow)words.append(mk("p","eyebrow",o.eyebrow));
  if(String(o.title||"").length>34)box.classList.add("wordy");const h=mk("p","cine-title");String(o.title||"").split(" ").forEach((w,i)=>{const s=mk("span","",w);s.style.setProperty("--i",i);h.append(s," ")});words.append(h);
  if(o.sub)words.append(mk("p","cine-sub",o.sub));
  /* the level this round is played on */
  if(o.level&&(kind==="intro"||kind==="act")){const l=mk("p","cine-level");l.append(mk("b","",o.level.name));if(o.level.say)l.append(mk("span","",o.level.say));words.append(l)}
  mid.append(words);box.append(mid);if(o.build)o.build(box,mid);
  if(o.sahab&&AV){const c=mk("div","cine-cat");c.append(AV.el("sahab",o.sahab,"xl full"));box.append(c)}
  box.append(skip);document.body.append(box);
  const film=kind!=="act"&&window.GN_FILM;
  if(GO())off=GO().add({label:"Skip scene",short:(o.ms||LEN[kind]||3000)<9000,run:()=>stop()});
  let ms=o.ms||(o.tone?5600:LEN[kind])||3000;if(reduce)ms=Math.min(ms,2600);
  const cue=o.cue===undefined?CUE[kind]:o.cue;if(cue&&o.sound!==false&&S&&S.has(o.game))S.cue(o.game,cue,ms/1000);
  if(film){const b=box,cut=film.cine(b,kind,ms);if(cut&&o.sound!==false&&window.GN_SAGA_STAGE)setTimeout(()=>{if(box===b)GN_SAGA_STAGE.play("cut")},cut)}
  after=o.done||null;box.addEventListener("click",()=>stop());
  t=setTimeout(stop,ms);return ms;
}
function stop(quiet){
  clearTimeout(t);if(!box)return;const b=box,f=after;box=null;after=null;if(off){off();off=null}
  b.classList.add("out");setTimeout(()=>b.remove(),reduce?0:320);
  if(f&&quiet!==true)f();
}
document.addEventListener("keydown",e=>{if(box&&(e.key===" "||e.key==="Enter"||e.key==="Escape")){e.preventDefault();e.stopPropagation();stop()}},true);
return {play,stop,car,sky,playing:()=>!!box};
})();
