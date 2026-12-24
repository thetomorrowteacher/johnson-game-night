/* Special editions. On a holiday the game dresses up by itself, and when the days are over it goes back to normal by itself.
   The story never knows: an edition changes how things look and adds things to play, never the season, its scenes or its progress.
     GN_EDITION.id()        "" on a normal day, or the edition that is showing
     GN_EDITION.art(path)   the dressed-up version of a picture when there is one, or the same path back
     GN_EDITION.film(path)  the opening film to play
     GN_EDITION.follow(id)  phones in a room wear what the TV is wearing
     GN_EDITION.off(true)   somebody asked for the normal look; it holds until the next edition
   Try one on any day with ?edition=christmas, or ?edition=none. The pictures in editions/ are made by tools/editions. */
window.GN_EDITION=(function(){
"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),KEY="flaudjer:edition";
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const day=d=>(d.getMonth()+1)*100+d.getDate();
/* days: from and to, both included, on this screen's own clock. art: which pictures exist, by folder. */
const EDS=[
  {id:"christmas",name:"Christmas edition",days:[1218,1226],film:"intro/adventures-christmas.mp4?v=1",
    hi:"Merry Christmas, Johnsons!",say:"The Banneker is decorated, the crew got new hats, and the cat has agreed to wear one. Do not mention it to him.",go:"Come see",
    art:{"avatars/coral":"champ face-idle face-lose face-point face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win",
      "avatars/eden":"ball champ face-idle face-point face-power face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk walk win",
      "avatars/ennis":"champ face-idle face-point face-power face-shock face-think face-win guard hero idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win",
      "avatars/essence":"champ face-idle face-lose face-point face-shock face-think face-win guard hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk think walk win",
      "avatars/sahab":"dash face-idle face-lose face-point face-shock face-think face-win guard idle land leap lose nap point power run shock surge talk think win",
      "avatars/ship":"core empty rover transport",cockpit:"coral eden ennis essence sahab-loaf sahab-nap sahab-over sahab-sit","worlds/rooms":"quarters deck chamber vault"},
    move:{"worlds/rooms":"rooms"}}
];
EDS.forEach(e=>{e.has=new Set();Object.entries(e.art).forEach(([d,l])=>l.split(" ").forEach(f=>e.has.add(d+"/"+f)))});
const find=id=>EDS.find(e=>e.id===id)||null;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}},write=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(read(),o)))}catch(e){}};
let asked=(/[?&]edition=([a-z-]+)/.exec(location.search)||[])[1]||"";
let now=null,led;
/* an edition that starts in December and ends in January is fine too */
const due=d=>EDS.find(e=>{const n=day(d),[a,b]=e.days;return a<=b?n>=a&&n<=b:n>=a||n<=b})||null;
const season=e=>e?e.id+"-"+new Date().getFullYear():"";
function pick(){if(led!==undefined)return find(led);if(asked)return find(asked);const e=due(new Date());return e&&read().off===season(e)?null:e}
const split=p=>{const i=p.lastIndexOf("/");return [p.slice(0,i),p.slice(i+1)]};
/* in a scene of the story everybody wears what they always wear */
const telling=()=>!!document.querySelector(".saga-scene");
function art(p){
  if(!now||!now.has.has(p.replace(/\.\w+$/,"")))return p;
  const [d,f]=split(p);if(d.startsWith("avatars/")&&telling())return p;
  return "editions/"+now.id+"/"+(now.move[d]||d)+"/"+f;
}
/* the way back, for pictures that are on the screen when the day changes */
function plain(s){const m=/^editions\/[a-z-]+\/(.+)$/.exec(s);return m?m[1].replace(/^rooms\//,"worlds/rooms/"):s}
/* guests are drawn in code, so their hat is too: no gradients, because the 3D games turn the drawing into a picture */
const HATS={christmas:'<g stroke="#15130e" stroke-width="3" stroke-linejoin="round"><path d="M25 34Q22 6 48 1Q74 -4 82 16Q85 24 84 32L78 34Q79 26 70 21Q74 28 73 36Z" fill="#d8161f"/><path d="M36 28L41 18V9M52 27V16L60 9" fill="none" stroke="#ffd23f" stroke-width="1.6"/><circle cx="82" cy="36" r="6" fill="#33e0ff"/><rect x="20" y="28" width="60" height="13" rx="6.500" fill="#fff"/></g><circle cx="32" cy="34.500" r="2.600" fill="#ff4d4d"/><circle cx="44" cy="34.500" r="2.600" fill="#ffd23f"/><circle cx="56" cy="34.500" r="2.600" fill="#3df08a"/><circle cx="68" cy="34.500" r="2.600" fill="#33e0ff"/>'};
const guest=()=>now&&HATS[now.id]||"";
/* ---------- the cockpit ---------- */
function trim(box){
  box.querySelectorAll(".ed").forEach(e=>e.remove());const sw=box.querySelector(".ed-switch");
  const e=due(new Date())||now;if(sw)sw.remove();
  if(e&&led===undefined){const b=mk("button","ed-switch");b.type="button";b.textContent=now?"Normal look":e.name;b.onclick=()=>off(!!now);box.querySelector(".cpit-desk").before(b)}
  if(!now||now.id!=="christmas")return;
  const pic=(f,c)=>{const i=mk("img","ed "+c);i.src="editions/christmas/cockpit/"+f+".webp";i.alt="";i.setAttribute("aria-hidden","true");return i};
  const snow=mk("div","ed ed-snow");snow.setAttribute("aria-hidden","true");
  for(let i=0;i<26;i++){const f=mk("i"),z=(i*.618)%1;f.style.cssText=`left:${(i*37.3)%100}%;--z:${(.35+z*.95).toFixed(2)};--d:${(13-z*7).toFixed(1)}s;--s:${((i%5)-2)*2.4}vw;animation-delay:-${(i*1.7%13).toFixed(1)}s`;snow.append(f)}
  const orb=box.querySelector(".cpit-orb");box.prepend(snow,pic("drone","ed-drone"));orb.before(pic("frame","ed-frame"),pic("bulbs-a","ed-frame ed-a"),pic("bulbs-b","ed-frame ed-b"),pic("tree","ed-tree"));
}
/* ---------- putting it on and taking it off ---------- */
function dress(){
  const e=pick();if(e===now)return;now=e;
  document.documentElement.classList.toggle("ed-on",!!now);EDS.forEach(x=>document.documentElement.classList.toggle("ed-"+x.id,x===now));
  document.querySelectorAll("img").forEach(i=>{const s=i.getAttribute("src")||"";if(!/^(editions|avatars|cockpit|worlds\/rooms)\//.test(s)||i.classList.contains("ed"))return;const t=art(plain(s));if(t!==s)i.src=t});
  const box=document.getElementById("cpit");if(box)trim(box);home();
  document.dispatchEvent(new CustomEvent("gn:edition",{detail:id()}));
}
function off(v){asked="";const e=due(new Date());write({off:v&&e?season(e):""});dress()}
function follow(x){x=typeof x==="string"&&/^[a-z-]{0,24}$/.test(x)?x:"";if(led===x)return;led=x;dress()}
const id=()=>now?now.id:"";
/* phones and small windows: one line at the top of the list of games */
function home(){
  const v=document.getElementById("vHome");if(!v)return;const o=v.querySelector(".ed-line");if(o)o.remove();
  const e=due(new Date())||now;if(!e||led!==undefined)return;
  const p=mk("p","ed-line"),b=mk("button","btn-chalk btn-small");b.type="button";b.textContent=now?"Normal look":"Turn on";b.onclick=()=>off(!!now);p.append(mk("b","",e.name),b);v.querySelector(".hero").append(p);
}
/* ---------- the first time it comes up: once per edition, on the home screen ---------- */
function chime(){const F=window.GN_FX;if(!F||!F.isOn||!F.isOn())return;const T=F.tone;if(!T)return F.play("solve");[[880,0],[880,.2],[880,.4],[880,.8],[880,1],[880,1.2],[880,1.6],[1047,1.8],[698,2],[784,2.3],[880,2.4]].forEach(([f,t])=>{T(f*2,.7,{type:"sine",vol:.12,delay:t});T(f*5.4,.18,{type:"sine",vol:.03,delay:t})})}
let card=null;
function greet(){
  const v=document.getElementById("vHome");
  if(card||!now||!now.hi||read().seen===season(now)||led!==undefined||!v||v.hidden||document.documentElement.classList.contains("intro-on")||window.GN_SHIP&&(GN_SHIP.playing()||GN_SHIP.filming()))return;
  write({seen:season(now)});
  const e=now,back=document.activeElement;card=mk("div","ed-card");card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label",e.name);
  const crew=mk("div","ed-crew");if(window.GN_AV)[["coral","win"],["ennis","hero"],["sahab","idle"],["essence","surge"],["eden","win"]].forEach(([k,m],i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(GN_AV.el(k,m,"xl full"));crew.append(f)});
  const bg=mk("img","ed-bg");bg.alt="";bg.src=art("worlds/rooms/quarters.jpg");
  const b=mk("div","ed-box"),go=mk("button","btn-big"),no=mk("button","ed-no");b.append(mk("p","eyebrow",e.name),mk("h2"),mk("p","ed-say"));b.children[1].textContent=e.hi;b.children[2].textContent=e.say;
  go.type=no.type="button";go.textContent=e.go;no.textContent="Keep the normal look";b.append(go,no);card.append(bg,crew,b);
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(back&&back.isConnected&&back!==document.body)back.focus({preventScroll:true})};
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();(document.activeElement===go?no:go).focus()}};
  go.onclick=close;no.onclick=()=>{off(true);close()};document.addEventListener("keydown",key,true);document.body.append(card);setTimeout(()=>{if(card)go.focus({preventScroll:true})},80);chime();
}
/* the clock is looked at once a minute, so a screen that stays on changes at midnight, but never in the middle of a game */
const playing=()=>{const v=document.getElementById("vHome");return !v||v.hidden};
function start(){dress();home();setTimeout(greet,1400);document.addEventListener("gn:aboard",()=>setTimeout(greet,1100));setInterval(()=>{if(!playing()){dress();greet()}},60000)}
now=pick();document.documentElement.classList.toggle("ed-on",!!now);if(now)document.documentElement.classList.add("ed-"+now.id);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
return {id,art,guest,trim,off,follow,film:p=>now&&now.film||p,_:{due,greet,EDS}};
})();
