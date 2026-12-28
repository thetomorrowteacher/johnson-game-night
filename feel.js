/* Feelings: what a decision does to the room. saga.js says which feeling a moment has; this file turns it into a body that moves (puppet.js),
   a heartbeat with a picture that breathes along, a light and a sound, and lets go of it all when the decision is made.

   EMO: tone  the light and the strings (film.js, saga-stage.js)      act   how the body moves (puppet.js)      mood  which drawing (saga-shots.js)
        from, to  how tense it is at the start and at the end of the clock, 0 to 1. No numbers: no heartbeat      cue   the sound it starts with
   The names are also the names of the music (saga-beds.js).

   GN_FEEL.of(o)          the feeling of a decision: o.feel, or read from its words, or o.or when the words say nothing
   GN_FEEL.start(box, name, sound)  -> {at(0 to 1), release()}   the heartbeat and the pulse, for one decision
   GN_FEEL.alive(el, o)   the drawing in a picture starts to move. o: {act, talk}. Gives back the puppet, or null
   GN_FEEL.soft(on)       the calm story (saga.js): never more than gentle, and no frights, while it is on
   GN_FEEL.scare(shots)   puts tonight's one small fright in a tense scene, unless the host has turned them off

   Comfort, kept on this device: mode "full", "gentle" (softer heart and pulse, no shaking) or "still" (no heartbeat, nothing moves), and scare true or false (it starts true).
   Anybody can press "Calm the screen" on a phone: gentle, and no frights, until the page is opened again. None of it changes the clock or the score. */
window.GN_FEEL=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,KEY="gn:feel";
const EMO={
  calm:{tone:"wonder",act:"calm",mood:"think"},
  stress:{tone:"cold",act:"stress",mood:"worry",from:.3,to:1},
  suspense:{tone:"dread",act:"suspense",mood:"think",from:0,to:.75},
  surprise:{tone:"wonder",act:"surprise",mood:"shock",cue:"surprise"},
  joy:{tone:"gold",act:"joy",mood:"smile",cue:"joy"},
  sadness:{tone:"cold",act:"sadness",mood:"worry",cue:"sadness"},
  frustration:{tone:"danger",act:"frustration",mood:"worry",cue:"frustration"},
  awe:{tone:"wonder",act:"awe",mood:"look",cue:"awe"},
  relief:{tone:"gold",act:"relief",mood:"smile",cue:"relief"},
  comedy:{tone:"gold",act:"comedy",mood:"smile",cue:"comedy"}
};
let set={mode:"full",scare:true};try{set=Object.assign(set,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
let eased=false,low=false;
const mode=()=>reduce?"still":(eased||low)&&set.mode==="full"?"gentle":set.mode;
const mark=()=>{if(document.body)document.body.classList.toggle("feel-still",mode()==="still")};
function put(o){Object.assign(set,o);eased=false;try{localStorage.setItem(KEY,JSON.stringify(set))}catch(e){}mark()}
function calm(){eased=true;mark()}
function soft(on){low=!!on;mark()}

/* ---------- which feeling is it? ---------- */
const WORDS=[
  ["sadness",/\b([Gg]oodbye|miss(es|ed)?|lonely|all alone|crying|cries|sorry|left behind|forgotten)\b/],
  ["suspense",/\b(dark|behind (it|the|us)|follow(ed|ing)?|footsteps|knock(s|ing)?|whisper(s|ing)?|hid(e|ing)|trap|locked|shadow|breathing|who's there|don't look)\b/i],
  ["stress",/\b(run|now or never|seconds|falling|sinking|closing|explode|caught|[Oo]nly one|(last|one) chance|aiming at|coming in blind|slowing down|before it's too late|save)\b/i],
  ["awe",/\b(stars?|moons?|glow(s|ing)?|sky|planet|a thousand|ocean|shining)\b/i],
  ["comedy",/\b(cat|pants|pancake|sandwich|dance|chicken|snack|sock|karaoke|cheese|goat)\b/i]];
function of(o){if(EMO[o.feel])return o.feel;const t=(o.q||"")+" "+(o.eyebrow||""),x=WORDS.find(w=>w[1].test(t));return x?x[0]:EMO[o.or]?o.or:"calm"}
const tense=n=>!!EMO[n]&&EMO[n].to!=null;
/* how tense it is at this share of the clock: slow at first, most of it at the end. The phones use it too, so they pulse with the TV. */
const level=(n,x)=>{const e=EMO[n];return !e||e.to==null?0:e.from+(e.to-e.from)*Math.pow(Math.max(0,Math.min(1,x)),1.6)};

/* ---------- the pulse ----------
   One soft swell of dark red at the edges with every heartbeat, at most 1.54 a second, never the whole screen and never bright. */
function swell(e,k,soft){
  const a=.3+.4*k,b=Math.min(.95,a+(soft?.12:.26));e.style.opacity=a;if(!e.animate)return;
  try{e.animate([{opacity:a,transform:"scale(1.06)"},{opacity:b,transform:"scale(1)",offset:.26,easing:"ease-out"},{opacity:a,transform:"scale(1.06)"}],{duration:620,easing:"ease-in-out"})}catch(x){}
}
function start(box,name,ST){
  const m=mode(),t=tense(name);let e=null,over=false;
  if(t){e=document.createElement("div");e.className="feel-pulse "+name;e.setAttribute("aria-hidden","true");const b=box.querySelector(".saga-light");b?b.after(e):box.append(e)}
  const at=x=>{if(over||!t)return;const k=level(name,x);if(m==="still"){e.style.opacity=.3+.3*k;return}if(ST&&ST.heart)ST.heart(k,k=>{if(!over)swell(e,k,m==="gentle")},m==="gentle")};
  at(0);return {name,tense:t,at,release(){if(over)return;over=true;if(ST&&ST.heart)ST.heart(null);if(e){e.classList.add("go");setTimeout(()=>e.remove(),1200)}}};
}
function alive(el,o){
  if(!el||mode()==="still"||!window.GN_PUPPET)return null;const im=el.querySelector("img");if(!im||el.classList.contains("guest"))return null;
  return GN_PUPPET.on(im,Object.assign({file:im.getAttribute("src"),fill:el.classList.contains("fill")},o));
}

/* ---------- small frights ----------
   Something is wrong, it goes quiet, and then it's only somebody from the family. Never in a decision, once a night at most. */
const FRIGHT=[
  {set:"Something is scratching on the other side of the door.",who:"sahab",pop:"…",then:["coral","It's the cat. It's always the cat."]},
  {set:"Nobody moves. The hallway creaks, one step at a time.",who:"eden",pop:"BOO!",then:["ennis","My whole soul just left and came back."]},
  {set:"The screen in front of us goes black. There's a face in it.",who:"blip",pop:"HEY!",then:["essence","We have talked about personal space, Blip."]},
  {set:"A shadow comes around the corner. It's holding something.",who:"coral",pop:"Did you eat?",then:["eden","I was ready to fight a sandwich."]},
  {set:"Every light on the wall goes out. Then one comes back on.",who:"morpheus",pop:"Is this a bad time?",then:["ennis","You live in the walls. It's always a bad time."]},
  {set:"Something taps on the glass. We're in space.",who:"essence",pop:"You left me outside!",then:["coral","Nobody tell anybody we did a head count."]}];
let nth=Math.random()*FRIGHT.length|0;
const mayScare=()=>set.scare&&mode()==="full"&&!eased;
function scare(shots){
  const i=shots.findIndex((s,k)=>k>0&&s.k==="cap"&&(["danger","watch"].includes(s.cue)||s.mood==="worry")),j=shots.findIndex(s=>s.k==="title"&&s.cue==="danger"),at=i>0?i:j;if(!mayScare()||at<0)return null;
  const f=FRIGHT[nth++%FRIGHT.length],l=shots.slice();
  l.splice(at,0,{k:"cap",text:f.set,tone:"dread",feel:"suspense",mood:"worry",face:{id:f.then[0]}},{k:"scare",who:f.who,text:f.pop,tone:"dread"},{k:"say",who:f.then[0],text:f.then[1],tone:"gold",feel:"surprise",mood:"shock"});return l;
}
if(document.body)mark();else document.addEventListener("DOMContentLoaded",mark);
return {EMO,of,tense,level,start,swell,alive,scare,calm,soft,put,get mode(){return mode()},get eased(){return eased},get still(){return mode()==="still"},get scares(){return !!set.scare},get set(){return set}};
})();
