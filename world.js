/* Worlds and cut scenes for the story games.
   GN_WORLD.set(id): the place behind everything (a painted scene plus a few slow moving parts), with its own colors from
   body[data-game] in the page styles. GN_WORLD.set(null) goes back to the regular family background.
   GN_CINE.play(kind, o): a full-screen moment on the TV, in that world: intro, act, reveal, win, lose, power. Tap or press a key to skip.
   Finished art from the family goes in worlds/<id>.jpg and is used when the id is listed in PAINTED. */
window.GN_WORLD=(function(){
"use strict";
const PAINTED={};
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const svg=(defs,body)=>`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`.replace(/id="(\w+)"/g,'id="gw-$1"').replace(/url\(#(\w+)\)/g,"url(#gw-$1)");
const lg=(id,a,b,v)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg=(id,c,o)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const SCENES={
/* Tweakin: a detective's office at 2 a.m., rain on the glass, neon through the blinds */
glitch:()=>svg(lg("a","#0d1c22","#05090b",1)+lg("b","#1f4a50","#0b1f26",1)+rg("lamp","#ffcf6b",.5)+rg("neon","#ff3b5c",.42),
  `<rect width="1600" height="900" fill="url(#a)"/><g><rect x="960" y="70" width="520" height="430" fill="url(#b)"/>${R(9,i=>`<rect x="${980+i*56}" y="${300-rnd(i,1)*170}" width="44" height="300" fill="#07141a"/>`+R(6,j=>rnd(i*9+j,2)>.55?`<rect x="${988+i*56+(j%2)*18}" y="${330-rnd(i,1)*150+j*26}" width="9" height="12" fill="#f6c96b" opacity=".75"/>`:""))}
  <rect x="960" y="70" width="520" height="430" fill="none"/>${R(17,i=>`<rect x="952" y="${74+i*26}" width="536" height="11" fill="#081014" opacity=".85"/>`)}<rect x="944" y="58" width="552" height="16" fill="#1c2a2e"/><circle class="w-neon" cx="1230" cy="260" r="330" fill="url(#neon)"/></g>
  <g transform="rotate(-1.5 420 270)"><rect x="110" y="90" width="620" height="390" fill="#3b2415"/><rect x="126" y="106" width="588" height="358" fill="#6d4526"/>
  ${[[170,140,-5],[330,160,4],[520,130,-3],[210,310,6],[400,320,-4],[570,290,5]].map(([x,y,r],i)=>`<g transform="rotate(${r} ${x+55} ${y+60})"><rect x="${x}" y="${y}" width="110" height="122" fill="#e9dfc4"/><rect x="${x+9}" y="${y+9}" width="92" height="76" fill="${["#22343a","#4a1d1d","#2e3a1f","#3b2f4a","#5a3c14","#1d2f4a"][i]}"/><circle cx="${x+55}" cy="${y+42}" r="16" fill="#0c0c0c" opacity=".8"/><path d="M${x+28} ${y+85}Q${x+55} ${y+50} ${x+82} ${y+85}Z" fill="#0c0c0c" opacity=".8"/><circle cx="${x+55}" cy="${y+2}" r="6" fill="#ff3b5c"/></g>`).join("")}
  <path d="M225 142L385 162L575 132L625 292L455 322L265 312L385 162L625 292M225 142L265 312" fill="none" stroke="#ff3b5c" stroke-width="3"/></g>
  <circle class="w-lamp" cx="380" cy="700" r="460" fill="url(#lamp)"/><path d="M0 720H1600V900H0Z" fill="#120a05"/><path d="M0 720H1600V734H0Z" fill="#3a2110"/><path d="M330 720V640H350V720ZM290 640Q340 560 390 640Z" fill="#0c0c0c"/>`),
/* Locked In: inside the vault */
escape:()=>svg(lg("a","#2b2f36","#0d0f12",1)+rg("glow","#ff8a1f",.45)+rg("steel","#8b95a3",.5),
  `<rect width="1600" height="900" fill="url(#a)"/>${R(9,i=>`<path d="M${i*200} 0V900" stroke="#0a0b0d" stroke-width="5"/>`+R(9,j=>`<circle cx="${i*200+18}" cy="${j*110+24}" r="6" fill="#0a0b0d"/><circle cx="${i*200+182}" cy="${j*110+24}" r="6" fill="#0a0b0d"/>`))}${R(4,i=>`<path d="M0 ${i*260+40}H1600" stroke="#0a0b0d" stroke-width="5"/>`)}
  <circle cx="1130" cy="430" r="400" fill="url(#glow)"/><circle cx="1130" cy="430" r="318" fill="#15181c" stroke="#59626e" stroke-width="16"/><circle cx="1130" cy="430" r="280" fill="#333a43"/><circle cx="1130" cy="430" r="280" fill="url(#steel)"/>
  <g class="w-spin" style="transform-origin:1130px 430px">${R(12,i=>`<rect x="1106" y="136" width="48" height="66" rx="8" fill="#a9782a" stroke="#0a0b0d" stroke-width="5" transform="rotate(${i*30} 1130 430)"/>`)}</g>
  <g class="w-spin back" style="transform-origin:1130px 430px"><circle cx="1130" cy="430" r="128" fill="none" stroke="#c9a04a" stroke-width="22"/>${R(5,i=>`<path d="M1130 430L1130 270" stroke="#c9a04a" stroke-width="20" transform="rotate(${i*72} 1130 430)"/><circle cx="1130" cy="262" r="20" fill="#e6c574" transform="rotate(${i*72} 1130 430)"/>`)}<circle cx="1130" cy="430" r="44" fill="#e6c574" stroke="#0a0b0d" stroke-width="6"/></g>
  <g class="w-laser" stroke="#ff2f2f" stroke-width="4" opacity=".75"><path d="M0 610L1600 480"/><path d="M0 250L1600 690"/><path d="M200 900L760 0"/></g><path d="M0 820H1600V900H0Z" fill="#08090b"/>${R(20,i=>`<path d="M${i*90-20} 900L${i*90+20} 840H${i*90+62}L${i*90+22} 900Z" fill="#f6a81c" opacity=".55"/>`)}`),
/* Secret Agenda: the family war room */
agenda:()=>svg(lg("a","#0b1030","#04050f",1)+rg("g","#37e0c2",.35)+rg("r","#ff3b6b",.3),
  `<rect width="1600" height="900" fill="url(#a)"/><circle cx="1150" cy="360" r="520" fill="url(#g)"/><circle cx="200" cy="820" r="460" fill="url(#r)"/><g stroke="#37e0c2" fill="none" opacity=".34" stroke-width="2.5">${R(5,i=>`<circle cx="1150" cy="360" r="${70+i*72}"/>`)}<path d="M770 360H1530M1150 -20V740"/></g>
  <g class="w-radar" style="transform-origin:1150px 360px"><path d="M1150 360L1150 0A360 360 0 0 1 1404 106Z" fill="#37e0c2" opacity=".17"/><path d="M1150 360V0" stroke="#37e0c2" stroke-width="4" opacity=".7"/></g>
  ${[[1050,250],[1290,300],[1190,500],[980,430],[1360,460]].map(([x,y],i)=>`<g class="w-blip" style="animation-delay:${i*.7}s"><circle cx="${x}" cy="${y}" r="9" fill="#ff3b6b"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#ff3b6b" stroke-width="3"/></g>`).join("")}
  <path d="M0 900L300 700H1300L1600 900Z" fill="#0a0e26" stroke="#37e0c2" stroke-opacity=".3" stroke-width="3"/>${R(7,i=>`<path d="M${i*250-30} 900Q${i*250-26} 806 ${i*250+30} 800Q${i*250+6} 740 ${i*250+50} 730Q${i*250+94} 740 ${i*250+70} 800Q${i*250+126} 806 ${i*250+130} 900Z" fill="#03040b"/>`)}`),
/* Dungeons & Johnsons: a tavern door open on the night */
dnd:()=>svg(lg("a","#1c1238","#5a2a3c",1)+rg("fire","#ff9a2e",.6)+rg("moon","#ffe9b0",.5),
  `<rect width="1600" height="900" fill="url(#a)"/>${R(70,i=>`<circle cx="${rnd(i,1)*1600}" cy="${rnd(i,2)*430}" r="${rnd(i,3)*2.2+.6}" fill="#fff" opacity="${.3+rnd(i,4)*.6}"/>`)}<circle cx="1180" cy="190" r="240" fill="url(#moon)"/><circle cx="1180" cy="190" r="74" fill="#ffe9b0"/>
  <path d="M0 560L170 380L290 470L470 250L640 450L800 330L980 500L1150 360L1330 500L1470 410L1600 520V900H0Z" fill="#2a1840"/><path d="M430 300L470 250L512 300L490 292L470 312L452 290Z" fill="#e9dcf5" opacity=".7"/>
  <path d="M1010 470V330H1034V302H1048V330H1072V302H1086V330H1110V400H1140V340L1165 296L1190 340V480Z" fill="#170d28"/><path d="M1044 360h14v24h-14zM1158 360h14v24h-14z" fill="#ffb84d"/><path class="w-fly" d="M700 190Q740 150 770 186Q790 160 850 170Q812 182 806 204Q836 214 850 232Q806 224 784 214Q764 232 716 232Q748 214 752 204Q726 184 700 190Z" fill="#150b24"/>
  <path d="M0 640Q400 560 820 650T1600 620V900H0Z" fill="#170d24"/>${R(16,i=>{const x=i*110-20+rnd(i,5)*50,h=150+rnd(i,6)*170;return `<path d="M${x} 760L${x+46} ${760-h}L${x+92} 760Z" fill="#0c0716"/>`})}
  <path d="M0 0H92V900H0ZM1508 0H1600V900H1508Z" fill="#24130a"/><path d="M0 0H1600V46H0Z" fill="#2e190d"/>${[46,1554].map(x=>`<circle class="w-lamp" cx="${x}" cy="380" r="300" fill="url(#fire)"/><path d="M${x-9} 400H${x+9}L${x+5} 500H${x-5}Z" fill="#0b0603"/><path class="w-flame" d="M${x} 318Q${x+30} 362 ${x+14} 400H${x-14}Q${x-30} 362 ${x} 318Z" fill="#ffb02e"/><path class="w-flame" d="M${x} 352Q${x+13} 376 ${x+6} 400H${x-6}Q${x-13} 376 ${x} 352Z" fill="#fff0b0"/>`).join("")}`),
/* Check Yaself: two castles at sunset */
chess:()=>svg(lg("a","#3a1420","#e2762b",1)+rg("sun","#ffe08a",.9)+lg("f1","#201626","#0f0a12",1),
  `<rect width="1600" height="900" fill="url(#a)"/><circle cx="800" cy="470" r="420" fill="url(#sun)"/><circle cx="800" cy="480" r="120" fill="#ffe9a8"/>${R(5,i=>`<path d="M${-100+i*30} ${200+i*66}Q400 ${150+i*66} 800 ${210+i*62}T1700 ${190+i*64}" fill="none" stroke="#5a1f2b" stroke-width="${26-i*3}" opacity=".32"/>`)}
  <path d="M0 610Q400 520 800 600T1600 580V900H0Z" fill="#4a1c2a"/>
  ${[["",0,"#f6c21c"],["translate(1600 0) scale(-1 1)",1,"#c8211a"]].map(([t,i,c])=>`<g transform="${t}"><path d="M-20 900V380H20V350H50V380H80V350H110V380H140V350H170V450H250V300L300 220L350 300V470H400V440H426V470H452V440H478V470H504V440H530V900Z" fill="url(#f1)"/><path d="M288 330h24v44h-24zM60 450h22v40h-22zM440 540h22v40h-22z" fill="#ffb84d"/><path class="w-flag" style="transform-origin:300px 150px" d="M300 220V120H304V132L372 150L304 170V220Z" fill="${c}"/><path class="w-flag" style="transform-origin:95px 280px" d="M95 350V262H98V272L156 288L98 304V350Z" fill="${c}"/></g>`).join("")}
  <path d="M0 780H1600V900H0Z" fill="#120a12"/>${R(16,i=>`<path d="M${i*100} 780h100l${(i-7.5)*16} 120h-${100+16}z" fill="${i%2?"#e8d9b4":"#3a2026"}" opacity=".5"/>`)}`)
};
let box=null,cur=null;
function set(id){
  if(!SCENES[id])id=null;if(id===cur)return;cur=id;
  if(id)document.body.dataset.game=id;else delete document.body.dataset.game;
  document.body.classList.toggle("in-world",!!id);
  if(!box){box=document.createElement("div");box.id="world";box.setAttribute("aria-hidden","true");document.body.prepend(box)}
  box.textContent="";if(!id)return;
  box.innerHTML=(PAINTED[id]?`<img src="worlds/${id}.jpg" alt="">`:SCENES[id]())+`<div class="w-fx ${id}">${id==="glitch"&&!reduce?R(34,i=>`<i style="left:${(rnd(i,7)*104-2).toFixed(1)}%;animation-delay:-${(rnd(i,8)*1.2).toFixed(2)}s;animation-duration:${(.6+rnd(i,9)*.5).toFixed(2)}s"></i>`):id==="dnd"||id==="chess"?R(18,i=>`<i style="left:${(rnd(i,7)*100).toFixed(1)}%;animation-delay:-${(rnd(i,8)*9).toFixed(1)}s;animation-duration:${(6+rnd(i,9)*6).toFixed(1)}s"></i>`):""}</div>`;
}
return {set,get:()=>cur,has:id=>!!SCENES[id],art:id=>SCENES[id]?(PAINTED[id]?`<img src="worlds/${id}.jpg" alt="">`:SCENES[id]()):"",PAINTED};
})();

window.GN_CINE=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let box=null,t=0,after=null,t2=0;
const CUE={intro:"intro",act:"transition",reveal:"danger",win:"win",lose:"lose",power:"power",reward:"reward"};
const LEN={intro:5200,act:1900,reveal:4600,win:5600,lose:4600,power:2000,reward:2200};
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
/* o: {game,title,sub,eyebrow,who:[{av,name}],mood,ms,cue,done,where,saheb: the mood of the family cat, who strolls in from the side} */
/* The Johnsons travel through space and time: every story game is a stop on the trip. `where` is [place, when]. */
const CADDY=`<svg viewBox="0 0 640 230" aria-hidden="true"><g stroke="#15130e" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M34 118L12 62L78 104Z" fill="#c8211a"/><path d="M34 118Q250 92 330 96L560 108Q622 116 622 146Q622 172 588 174H56Q18 172 20 142Q20 124 34 118Z" fill="#c8211a"/><path d="M36 140H612" stroke="#f6c21c" stroke-width="9"/><path d="M392 96L430 40H446L424 97" fill="none" stroke="#dfe7ee" stroke-width="8"/><path d="M596 128H622V148H596Z" fill="#fff6c9"/><path d="M24 128H44V150H24Z" fill="#ff9a2e"/><ellipse cx="150" cy="184" rx="62" ry="17" fill="#2b3138"/><ellipse cx="492" cy="184" rx="62" ry="17" fill="#2b3138"/><ellipse cx="150" cy="190" rx="44" ry="9" fill="#7cffcf"/><ellipse cx="492" cy="190" rx="44" ry="9" fill="#7cffcf"/></g></svg>`;
function sky(){const s=mk("div","warp-sky");for(let i=0;i<28;i++){const st=mk("i");st.style.cssText=`--a:${(i*137.5%360).toFixed(1)}deg;animation-delay:-${(i*.37%1.1).toFixed(2)}s`;s.append(st)}return s}
/* The family car, with whoever is riding, and Saheb losing the fight with the hood. */
function car(who){
  const AV=window.GN_AV,c=mk("div","warp-car"),riders=mk("div","warp-riders"),body=mk("div","warp-body");body.innerHTML=CADDY;c.append(riders,body);
  if(AV){(who||[]).slice(0,5).forEach((p,i)=>riders.append(AV.el(p.av,["win","shock","talk","idle","point"][i%5],"lg",p.name)));const s=AV.el("saheb","shock","lg");s.classList.add("warp-cat");c.append(s)}
  return c;
}
function warp(o,next){
  const ms=show("warp",{game:o.game,eyebrow:"Next stop",title:o.where[0],sub:o.where[1],who:[],cue:"transition",sound:o.sound,ms:3000,done:next});
  if(!box)return ms;
  const w=box.querySelector(".cine-world");if(w)w.remove();
  box.prepend(sky());box.querySelector(".cine-mid").prepend(car(o.who));return ms;
}
function play(kind,o){
  o=o||{};if(kind==="intro"&&o.where&&!reduce)return warp(o,()=>show(kind,o))+(o.ms||LEN.intro);
  return show(kind,o);
}
function show(kind,o){
  o=o||{};stop(true);
  const AV=window.GN_AV,S=window.GN_SCORE;
  box=mk("div","cine k-"+kind+(o.game?" g-"+o.game:""));box.setAttribute("role","status");
  if(window.GN_WORLD&&GN_WORLD.has(o.game)){const w=mk("div","cine-world");w.innerHTML=GN_WORLD.art(o.game);box.append(w)}
  box.append(mk("div","cine-rays"),mk("i","bar top"),mk("i","bar bottom"));
  const mid=mk("div","cine-mid");
  const who=(o.who||[]).slice(0,kind==="intro"?8:6);
  if(who.length&&AV){const row=mk("div","cine-cast n"+who.length);who.forEach((p,i)=>{const c=mk("figure");c.style.setProperty("--i",i);const m=o.mood||(kind==="win"?"win":kind==="lose"?"lose":kind==="power"?"power":kind==="intro"?["idle","point","talk","think"][i%4]:"shock");c.append(AV.el(p.av,m,"xl",p.name),mk("figcaption","",p.name));row.append(c)});mid.append(row)}
  const words=mk("div","cine-words");
  if(o.eyebrow)words.append(mk("p","eyebrow",o.eyebrow));
  const h=mk("p","cine-title");String(o.title||"").split(" ").forEach((w,i)=>{const s=mk("span","",w);s.style.setProperty("--i",i);h.append(s," ")});words.append(h);
  if(o.sub)words.append(mk("p","cine-sub",o.sub));
  mid.append(words);box.append(mid);
  if(o.saheb&&AV){const c=mk("div","cine-cat");c.append(AV.el("saheb",o.saheb,"xl"));box.append(c)}
  document.body.append(box);
  let ms=o.ms||LEN[kind]||3000;if(reduce)ms=Math.min(ms,2600);
  const cue=o.cue===undefined?CUE[kind]:o.cue;if(cue&&o.sound!==false&&S&&S.has(o.game))S.cue(o.game,cue);
  after=o.done||null;box.addEventListener("click",()=>stop());
  t=setTimeout(stop,ms);return ms;
}
function stop(quiet){
  clearTimeout(t);if(!box)return;const b=box,f=after;box=null;after=null;
  b.classList.add("out");setTimeout(()=>b.remove(),reduce?0:320);
  if(f&&quiet!==true)f();
}
document.addEventListener("keydown",e=>{if(box&&(e.key===" "||e.key==="Enter"||e.key==="Escape")){e.preventDefault();e.stopPropagation();stop()}},true);
return {play,stop,car,sky,playing:()=>!!box};
})();
