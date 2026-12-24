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
/* the pictures every set of hats has */
const POSES={"avatars/coral":"champ face-idle face-lose face-point face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win",
      "avatars/eden":"ball champ face-idle face-point face-power face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk walk win",
      "avatars/ennis":"champ face-idle face-point face-power face-shock face-think face-win guard hero idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win",
      "avatars/essence":"champ face-idle face-lose face-point face-shock face-think face-win guard hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk think walk win",
      "avatars/sahab":"dash face-idle face-lose face-point face-shock face-think face-win guard idle land leap lose nap point power run shock surge talk think win"};
const SHIP={"avatars/ship":"core empty rover transport"},SEATS={cockpit:"coral eden ennis essence sahab-loaf sahab-nap sahab-over sahab-sit"},ROOMS={"worlds/rooms":"quarters deck chamber vault"};
/* days: from and to, both included, on this screen's own clock. sets: which folder of editions/ has which pictures; the first one that has it wins. */
const EDS=[
  {id:"christmas",name:"Christmas edition",days:[1201,1225],film:"intro/adventures-christmas.mp4?v=1",
    hi:"Merry Christmas, Johnsons!",say:"The Banneker is decorated, the crew got new hats, and the cat has agreed to wear one. Do not mention it to him.",go:"Come see",
    sets:[["christmas",Object.assign({},POSES,SHIP,SEATS,ROOMS)]]},
  {id:"newyear",name:"New Year's edition",days:[1226,101],
    hi:"Happy New Year, Johnsons!",say:"Party hats on, mirror ball up, fireworks in the window. The cat's resolution is to change nothing.",
    soon:d=>day(d)>=1226&&day(d)<=1230&&{hi:"A new year is on the way!",say:"The mirror ball is up and the fireworks are being tested. The cat has asked for quieter fireworks."},go:"Let's party",
    sets:[["newyear",Object.assign({},SHIP,ROOMS)],["party",Object.assign({},POSES,SEATS)]]},
  /* birthdays have no date here, on purpose: this page is public. The server only says whose day it is, on the day (see birthday() below). */
  ...[["coral","Coral","Everybody else got a party hat. Coral got the crown, and Sahab got the best seat at the cake."],["eden","Eden","The crown is regulation size, the cake has three layers, and nobody is allowed to block Eden's shot today."],["ennis","Ennis","The crew hid the cake for a whole week. Please act surprised, and mind the crown."],["essence","Esse","The candles are lit, the balloons are up, and the crown matches the headphones. That was the hard part."]].map(([w,n,say])=>({
    id:"birthday-"+w,look:"birthday",who:w,name:n+"'s birthday",hi:"Happy birthday, "+n+"!",say,go:"Light the candles",
    soon:()=>(/-soon$/.test(asked)||!asked&&bday.soon.includes(w)&&!bday.who.includes(w))&&{name:n+"'s birthday is coming",hi:n+"'s birthday is on the way!",say:"The crew is putting up the decorations. The crown stays in its box until the day, and Sahab is guarding the cake.",go:"Help out"},
    sets:[["birthday",Object.assign({},SHIP,ROOMS)],["crown",{["avatars/"+w]:POSES["avatars/"+w],cockpit:w}],["party",Object.assign({},POSES,SEATS)]]}))
];
EDS.forEach(e=>{e.look=e.look||e.id;e.has=new Map();e.crown=new Set();e.sets.forEach(([dir,l])=>Object.entries(l).forEach(([d,fs])=>fs.split(" ").forEach(f=>{const k=d+"/"+f;if(dir==="crown")return e.crown.add(k);if(!e.has.has(k))e.has.set(k,"editions/"+dir+"/"+d.replace("worlds/","")+"/"+f)})))});
const find=id=>EDS.find(e=>e.id===id)||null;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}},write=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(read(),o)))}catch(e){}};
let asked=(/[?&]edition=([a-z-]+)/.exec(location.search)||[])[1]||"";
let now=null,led;
/* an edition that starts in December and ends in January is fine too */
const inDays=(e,d)=>{if(!e.days)return false;const n=day(d),[a,b]=e.days;return a<=b?n>=a&&n<=b:n>=a||n<=b};
/* the birthday itself comes first, then the holidays, then a birthday that is on its way */
const due=d=>{const b=bday.on===stamp(d)?bday:{who:[],soon:[]},f=l=>EDS.find(e=>e.who&&e.who===l[0]);return f(b.who)||EDS.find(e=>inDays(e,d))||f(b.soon)||null};
/* the crown is for the day itself; phones hear it from the TV as "birthday-coral-soon" */
const words=e=>Object.assign({},e,e.soon&&(e.who||!asked)&&e.soon(new Date())||{});
const early=e=>!!(e&&e.who&&(led!==undefined?/-soon$/.test(led):asked?/-soon$/.test(asked):!bday.who.includes(e.who)));
/* an edition is seen once and switched off once: by the year it started in */
const season=e=>{if(!e)return "";const d=new Date();return e.id+(early(e)?"-soon":"")+"-"+(d.getFullYear()-(e.days&&e.days[0]>e.days[1]&&day(d)<=e.days[1]?1:0))};
/* ---------- whose birthday is it? ---------- */
const stamp=d=>d.getFullYear()+"-"+day(d);
let bday=(b=>b&&typeof b.on==="string"&&Array.isArray(b.who)&&Array.isArray(b.soon)?b:{on:"",who:[],soon:[]})(read().bday),asking=false;
async function birthday(){
  const d=new Date(),on=stamp(d);if(!window.GN_FN||asking||bday.on===on)return;asking=true;
  try{const r=await fetch(GN_FN+"gamenight-today",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({offset:-d.getTimezoneOffset()})});
    if(r.ok){const j=await r.json();const ok=l=>(l||[]).filter(w=>EDS.some(e=>e.who===w));bday={on,who:ok(j.who),soon:ok(j.soon)};write({bday});if(!playing()){dress();home();greet()}}}catch(e){}
  asking=false;
}
function pick(){if(led!==undefined)return find(led.replace(/-soon$/,""));if(asked)return find(asked.replace(/-soon$/,""));const e=due(new Date());return e&&read().off===season(e)?null:e}
/* in a scene of the story everybody wears what they always wear */
const telling=()=>!!document.querySelector(".saga-scene");
function art(p){
  if(!now)return p;const m=/^(.*)(\.\w+)$/.exec(p),to=m&&(now.crown.has(m[1])&&!early(now)?"editions/crown/"+m[1]:now.has.get(m[1]));
  return !to||p.startsWith("avatars/")&&telling()?p:to+m[2];
}
/* the way back, for pictures that are on the screen when the day changes */
function plain(s){const m=/^editions\/[a-z-]+\/(.+)$/.exec(s);return m?m[1].replace(/^rooms\//,"worlds/rooms/"):s}
/* guests are drawn in code, so their hat is too: no gradients, because the 3D games turn the drawing into a picture */
const HATS={christmas:'<g stroke="#15130e" stroke-width="3" stroke-linejoin="round"><path d="M25 34Q22 6 48 1Q74 -4 82 16Q85 24 84 32L78 34Q79 26 70 21Q74 28 73 36Z" fill="#d8161f"/><path d="M36 28L41 18V9M52 27V16L60 9" fill="none" stroke="#ffd23f" stroke-width="1.6"/><circle cx="82" cy="36" r="6" fill="#33e0ff"/><rect x="20" y="28" width="60" height="13" rx="6.500" fill="#fff"/></g><circle cx="32" cy="34.500" r="2.600" fill="#ff4d4d"/><circle cx="44" cy="34.500" r="2.600" fill="#ffd23f"/><circle cx="56" cy="34.500" r="2.600" fill="#3df08a"/><circle cx="68" cy="34.500" r="2.600" fill="#33e0ff"/>'};
HATS.newyear=HATS.birthday='<g stroke="#15130e" stroke-width="3" stroke-linejoin="round"><path d="M27 34L47 -8Q50 -11 53 -8L73 34Q50 43 27 34Z" fill="#28243f"/><path d="M32 23Q50 31 66 18L70 28Q50 40 28 32Z" fill="#ffd23f"/><path d="M40 7Q50 11 59 4L62 12Q50 19 37 14Z" fill="#fff"/><circle cx="50" cy="-9" r="6" fill="#33e0ff"/><rect x="23" y="31" width="54" height="9" rx="4.500" fill="#fff3c4"/></g>';
const guest=()=>now&&HATS[now.look]||"";
/* ---------- the cockpit ---------- */
function trim(box){
  box.querySelectorAll(".ed").forEach(e=>e.remove());const sw=box.querySelector(".ed-switch");
  const e=now||due(new Date());if(sw)sw.remove();
  if(e&&led===undefined){const b=mk("button","ed-switch");b.type="button";b.textContent=now?"Normal look":words(e).name;b.onclick=()=>off(!!now);box.querySelector(".cpit-desk").before(b)}
  if(!now)return;const L=now.look;
  const pic=(f,c)=>{const i=mk("img","ed "+c);i.src="editions/"+L+"/cockpit/"+f+".webp";i.alt="";i.setAttribute("aria-hidden","true");return i};
  const sky=mk("div","ed ed-sky ed-"+{christmas:"snow",newyear:"works",birthday:"confetti"}[L]);sky.setAttribute("aria-hidden","true");
  if(L==="newyear")[["a",13,16,0],["b",46,30,-1.9],["c",74,9,-3.4],["b",30,6,-4.6],["a",88,32,-5.5],["c",58,44,-6.6]].forEach(([k,x,y,t])=>{const i=pic("burst-"+k,"");i.style.cssText=`left:${x}%;top:${y}%;animation-delay:${t}s`;sky.append(i)});
  else for(let i=0;i<26;i++){const f=mk("i"),z=(i*.618)%1;f.style.cssText=`left:${(i*37.3)%100}%;--z:${(.35+z*.95).toFixed(2)};--d:${(13-z*7).toFixed(1)}s;--s:${((i%5)-2)*2.4}vw;--c:${["#ff4d8d","#ffd23f","#33e0ff","#3df08a","#b04bff"][i%5]};animation-delay:-${(i*1.7%13).toFixed(1)}s`;sky.append(f)}
  const orb=box.querySelector(".cpit-orb");box.prepend(sky);
  if(L==="christmas")box.prepend(sky,pic("drone","ed-drone"));
  if(L==="birthday")["balloon","balloon-b","balloon-c"].forEach((f,i)=>{const b=pic(f,"ed-balloon");b.style.cssText=`left:${[14,49,83][i]}%;animation-delay:${[-3,-11,-19][i]}s`;box.prepend(b)});
  orb.before(pic("frame","ed-frame"),pic("bulbs-a","ed-frame ed-a"),pic("bulbs-b","ed-frame ed-b"),pic(early(now)?"balloon":"tree",L==="newyear"?"ed-ball":early(now)?"ed-tree ed-tied":"ed-tree"));
}
/* ---------- putting it on and taking it off ---------- */
function wear(){const c=document.documentElement.classList;c.toggle("ed-on",!!now);["christmas","newyear","birthday"].forEach(l=>c.toggle("ed-"+l,!!now&&now.look===l));EDS.forEach(e=>{if(e.who)c.toggle("ed-for-"+e.who,e===now&&!early(e))})}
let worn="";
function dress(){
  const e=pick(),w=e?e.id+early(e):"";if(w===worn&&e===now)return;now=e;worn=w;
  wear();
  document.querySelectorAll("img").forEach(i=>{const s=i.getAttribute("src")||"";if(!/^(editions|avatars|cockpit|worlds\/rooms)\//.test(s)||i.classList.contains("ed"))return;const t=art(plain(s));if(t!==s)i.src=t});
  const box=document.getElementById("cpit");if(box)trim(box);home();
  document.dispatchEvent(new CustomEvent("gn:edition",{detail:id()}));
}
function off(v){asked="";const e=due(new Date());write({off:v&&e?season(e):""});dress()}
function follow(x){x=typeof x==="string"&&/^[a-z-]{0,24}$/.test(x)?x:"";if(led===x)return;led=x;dress()}
const id=()=>now?now.id+(early(now)?"-soon":""):"";
/* phones and small windows: one line at the top of the list of games */
function home(){
  const v=document.getElementById("vHome");if(!v)return;const o=v.querySelector(".ed-line");if(o)o.remove();
  const e=now||due(new Date());if(!e||led!==undefined)return;
  const p=mk("p","ed-line"),b=mk("button","btn-chalk btn-small");b.type="button";b.textContent=now?"Normal look":"Turn on";b.onclick=()=>off(!!now);p.append(mk("b","",words(e).name),b);v.querySelector(".hero").append(p);
}
/* ---------- the first time it comes up: once per edition, on the home screen ---------- */
function chime(){const F=window.GN_FX;if(!F||!F.isOn||!F.isOn())return;const T=F.tone;if(!T||!now||now.look!=="christmas")return F.play(now&&now.look!=="christmas"?"win":"solve");[[880,0],[880,.2],[880,.4],[880,.8],[880,1],[880,1.2],[880,1.6],[1047,1.8],[698,2],[784,2.3],[880,2.4]].forEach(([f,t])=>{T(f*2,.7,{type:"sine",vol:.12,delay:t});T(f*5.4,.18,{type:"sine",vol:.03,delay:t})})}
let card=null;
function greet(){
  const v=document.getElementById("vHome");
  if(card||!now||!now.hi||read().seen===season(now)||led!==undefined||!v||v.hidden||document.documentElement.classList.contains("intro-on")||window.GN_SHIP&&(GN_SHIP.playing()||GN_SHIP.filming()))return;
  write({seen:season(now)});
  const e=words(now),back=document.activeElement;card=mk("div","ed-card");card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label",e.name);
  const crew=mk("div","ed-crew");if(window.GN_AV)(e.who&&!early(now)?(o=>[o[0],["sahab","idle"],[e.who,"champ"],o[1],o[2]])(["coral","ennis","essence","eden"].filter(k=>k!==e.who).map(k=>[k,k==="ennis"?"talk":"win"])):[["coral","win"],["ennis","hero"],["sahab","idle"],["essence","surge"],["eden","win"]]).forEach(([k,m],i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(GN_AV.el(k,m,"xl full"));crew.append(f)});
  const bg=mk("img","ed-bg");bg.alt="";bg.src=art("worlds/rooms/quarters.jpg");
  const b=mk("div","ed-box"),go=mk("button","btn-big"),no=mk("button","ed-no");b.append(mk("p","eyebrow",e.name),mk("h2"),mk("p","ed-say"));b.children[1].textContent=e.hi;b.children[2].textContent=e.say;
  go.type=no.type="button";go.textContent=e.go;no.textContent="Keep the normal look";b.append(go,no);card.append(bg,crew,b);
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(back&&back.isConnected&&back!==document.body)back.focus({preventScroll:true})};
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();(document.activeElement===go?no:go).focus()}};
  go.onclick=close;no.onclick=()=>{off(true);close()};document.addEventListener("keydown",key,true);document.body.append(card);setTimeout(()=>{if(card)go.focus({preventScroll:true})},80);chime();
}
/* the clock is looked at once a minute, so a screen that stays on changes at midnight, but never in the middle of a game */
const playing=()=>{const v=document.getElementById("vHome");return !v||v.hidden};
function start(){dress();home();setTimeout(greet,1400);document.addEventListener("gn:aboard",()=>setTimeout(greet,1100));birthday();setInterval(()=>{birthday();if(!playing()){dress();greet()}},60000)}
now=pick();worn=now?now.id+early(now):"";wear();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
return {id,art,guest,trim,off,follow,film:p=>now&&now.film||p,_:{due,greet,EDS,birthday}};
})();
