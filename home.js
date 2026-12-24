/* The way into the night, and the way into the next one.
   Home:    Story Mode (an episode: saga.js, recorded by saga-rec.js) or Free Play (any game at all). GN_HOME.way() is "" while nobody has chosen, or "free".
   Refresh: a small notice when a newer version of the game is online, and an "episode over" panel in the lobby when an episode ends.
            Nothing here refreshes by itself. While somebody is making something out of the night, set document.body.dataset.making="1" and the notice waits.
   GN_AFTER: other files add their own buttons to the "episode over" panel: GN_AFTER.push({label:"Make our comic",run(){…},ready(){return true}}) */
window.GN_AFTER=window.GN_AFTER||[];
window.GN_HOME=(function(){
"use strict";
let A=null,way="",fresh=false,pill=null,last=0;
const $=id=>document.getElementById(id);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEEP=()=>window.GN_KEEP;   /* comics and cartoons of the night (keep.js), when they are there */
const SAGA=()=>window.GN_SAGA,REC=()=>window.GN_SAGA_REC;

/* ---------- story mode or free play ---------- */
const line=()=>{const e=SAGA()&&SAGA().now&&SAGA().now();return e?"Episode "+e.n+": "+e.t:"Tonight is an episode, and the family decides what happens."};
function set(w,go){
  way=w;document.body.classList.toggle("way-free",w==="free");
  const f=$("freeBtn"),s=$("storyLine");if(f)f.setAttribute("aria-expanded",String(w==="free"));if(s)s.textContent=line();
  if(window.GN_SHIP)GN_SHIP.ways(go);
  if(go&&w==="free"&&!document.body.classList.contains("cpit-on")){const l=$("freeList");if(l)l.scrollIntoView({behavior:A&&A.FX.reduce?"auto":"smooth",block:"start"})}
}
const story=()=>A&&A.pick("season");

/* ---------- a newer version ---------- */
const REF=/(?:src|href)="([\w./-]+\.(?:js|css)\?v=[\w.]+)"/g;
const mine=()=>new Set([...document.querySelectorAll("script[src],link[href]")].map(e=>e.getAttribute("src")||e.getAttribute("href")));
async function check(){
  if(fresh||document.hidden||Date.now()-last<60e3)return;last=Date.now();
  try{const r=await fetch(location.pathname,{cache:"no-store"});if(!r.ok)return;const l=[...(await r.text()).matchAll(REF)].map(m=>m[1]);const have=mine();fresh=l.length>20&&l.some(x=>!have.has(x))}catch(e){}
  paint();
}
/* The notice stays away while a round, a scene or a recording is on. */
function paint(){
  const show=fresh&&A&&A.quiet()&&!document.body.dataset.making&&!(window.GN_SHIP&&GN_SHIP.playing())&&!(KEEP()&&KEEP().playing&&KEEP().playing())&&!(REC()&&REC().live())&&!document.querySelector(".cine,.tut,.trip,.saga-scene,.saga-credits,.saga-phone,.wk,.mg,dialog[open]");
  if(!show){if(pill)pill.remove();pill=null;return}
  if(pill)return;pill=mk("div","new-note");pill.setAttribute("role","status");const b=mk("button","btn-small","Refresh");b.type="button";b.onclick=()=>refresh(b);
  pill.append(mk("span","","There's a new version of Game Night."),b);document.body.append(pill);
}
/* next: "story" opens the next episode after the refresh */
async function refresh(b,next){
  if(b){b.disabled=true;b.textContent="Refreshing…"}
  try{if(next)sessionStorage.setItem("gn:next",next)}catch(e){}
  if(A)A.save();
  try{await Promise.race([fetch(location.pathname,{cache:"reload"}),new Promise(r=>setTimeout(r,3000))])}catch(e){}
  location.reload();
}
/* true once, right after a refresh that was for the next episode */
function next(){try{const x=sessionStorage.getItem("gn:next");sessionStorage.removeItem("gn:next");return x==="story"}catch(e){return false}}

/* ---------- an episode is over ---------- */
function over(){
  const p=mk("div","panel ep-over"),e=SAGA()&&SAGA().now&&SAGA().now(),row=mk("div","row");
  p.append(mk("h3","","That's the end of the episode"),mk("p","sub",(e?"Next is episode "+e.n+", “"+e.t+"”. ":"")+"Refresh the screen to start it."+(REC()&&REC().waiting()?" Your recording stays on this computer until you save it.":"")));
  window.GN_AFTER.filter(x=>x&&x.label&&x.run&&(!x.ready||x.ready())).forEach(x=>{const b=mk("button","btn-felt",x.label);b.type="button";b.onclick=()=>x.run();row.append(b)});
  const k=KEEP()&&KEEP().row&&KEEP().row();if(k)p.append(k);
  const r=mk("button","btn-big ep-next","Refresh for the next episode");r.type="button";r.onclick=()=>refresh(r,"story");row.append(r);p.append(row);return p;
}

function init(a){
  A=a;const s=$("storyBtn"),f=$("freeBtn");if(s)s.onclick=story;if(f)f.onclick=()=>set(way==="free"?"":"free",true);set("");
  setInterval(check,5*60e3);setInterval(paint,1500);document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});setTimeout(check,20e3);
}
return {init,way:()=>way,set,story,line,over,refresh,next,check,paint,_:{fresh:()=>{fresh=true;paint()}}};
})();
