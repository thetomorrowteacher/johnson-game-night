/* Player avatars. Everyone picks one on their phone; it follows them through the lobby, turns, votes, reveals and cut scenes.
   The family and Sahab use their own character art, in avatars/<id>/:
     face-<mood>.webp  head and shoulders, for chips, cards and anything small
     <mood>.webp       the whole body, for the big screen: ask for it with the class "full"
   FACE and BODY say which picture stands in for each mood. The costumes hero, royal, sleuth and champ are body pictures too.
   Guests are drawn below. */
window.GN_AV=(function(){
"use strict";
const FACE={run:"win",land:"think",leap:"win",guard:"point",surge:"win",walk:"idle",talk:"idle",hit:"shock",power:"win",hero:"idle",royal:"idle",sleuth:"think",champ:"win",shot:"win",ball:"idle"};
const FACES={ennis:{power:"power",lose:"point"},eden:{power:"power",lose:"point"}};
const BODY={hit:"shock",shot:"win",ball:"idle"};
const BODIES={essence:{hit:"hit"},coral:{hit:"hit"},eden:{hit:"hit",think:"idle",shot:"power",ball:"ball"},sahab:{hero:"idle",royal:"idle",sleuth:"idle",champ:"win"}};
const OWN=["ennis","coral","essence","eden","sahab"];
/* What the crew wears to a game. */
const FIT={dnd:"hero",chess:"royal",glitch:"sleuth",floor:"champ",buckets:"champ"};
const INK="#15130e";
const LIST=[
  {id:"ennis",name:"Ennis",role:"Founder",c:"#F5C518",skin:"#7a4a2a",hair:"mark"},
  {id:"coral",name:"Coral",role:"Founder",c:"#C8211A",skin:"#8a5532",hair:"mark"},
  {id:"essence",name:"Esse",role:"Pilot",c:"#2E9B2E",skin:"#84502e",hair:"mark"},
  {id:"eden",name:"Eden",role:"Baller",c:"#3F8FD8",skin:"#7d4c2b",hair:"mark"},
  {id:"smooth",name:"Smooth",c:"#7a3fb0",skin:"#5a3520",hair:"shades"},
  {id:"auntie",name:"Auntie",c:"#e0662a",skin:"#8d5a34",hair:"wrap"},
  {id:"unc",name:"Unc",c:"#6f7f3a",skin:"#6b4226",hair:"beard"},
  {id:"puffs",name:"Puffs",c:"#e0559a",skin:"#9a6238",hair:"puffs"},
  {id:"locs",name:"Locs",c:"#1f9a94",skin:"#5f3a22",hair:"locs"},
  {id:"fro",name:"Fro",c:"#d98c12",skin:"#a56c40",hair:"fro"},
  {id:"cap",name:"Cap",c:"#34507e",skin:"#74472a",hair:"cap"},
  {id:"queen",name:"Queen",c:"#a8204c",skin:"#8a5532",hair:"crown"}
];
const by={};LIST.forEach(a=>by[a.id]=a);
const GUESTS=LIST.slice(4);
/* Sahab, the family cat, lives in the game world: shows up in scenes, nobody plays as Sahab. */
const SAHAB={id:"sahab",name:"Sahab",c:"#E8762C",skin:"#fbf8f1",hair:"cat"};
/* Same face every time for someone who never picked: family names get their own, everyone else gets a guest. */
function guess(name){const n=String(name||"").trim().toLowerCase();if(by[n])return n;if(n==="esse")return "essence";const g=GUESTS;let h=7;for(const ch of n)h=(h*31+ch.charCodeAt(0))>>>0;return g[h%g.length].id}
const norm=(id,name)=>by[id]?id:guess(name);

function hairBack(a){
  const f=`fill="#1b1410" stroke="${INK}" stroke-width="3"`;
  if(a.hair==="fro")return `<circle cx="50" cy="34" r="31" ${f}/>`;
  if(a.hair==="locs")return `<path d="M22 40Q20 12 50 12T78 40L82 74Q76 78 72 72L28 72Q24 78 18 74Z" ${f}/>`;
  if(a.hair==="puffs")return `<circle cx="22" cy="24" r="14" ${f}/><circle cx="78" cy="24" r="14" ${f}/>`;
  if(a.hair==="crown")return `<path d="M24 42Q22 16 50 16T76 42L80 66H20Z" ${f}/>`;
  return "";
}
function hairFront(a){
  const f=`fill="#1b1410" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`,cf=`fill="${a.c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  switch(a.hair){
    case "mark":return `<path d="M25 40Q24 16 50 16T75 40Q66 28 50 28T25 40Z" ${cf}/><path d="M22 41Q50 27 78 41L77 47Q50 34 23 47Z" fill="${INK}"/>`;
    case "shades":return `<path d="M27 36Q28 17 50 17T73 36Q62 28 50 28T27 36Z" ${f}/><path d="M28 43H72V51Q70 58 62 58T51 50H49Q46 58 38 58T28 51Z" fill="${INK}"/><path d="M33 46L39 46M55 46L61 46" stroke="#fff" stroke-width="2" opacity=".7"/>`;
    case "wrap":return `<path d="M24 41Q20 10 50 9T76 41Q50 26 24 41Z" ${cf}/><circle cx="62" cy="11" r="9" ${cf}/><path d="M30 30Q50 18 70 30" fill="none" stroke="#fffaee" stroke-width="3"/>`;
    case "beard":return `<path d="M28 36Q30 20 50 20T72 36Q60 30 50 30T28 36Z" fill="#8f8a80" stroke="${INK}" stroke-width="3"/><path d="M27 54Q29 84 50 85T73 54Q66 62 60 61T50 63T40 61T27 54Z" fill="#a8a297" stroke="${INK}" stroke-width="3"/>`;
    case "puffs":return `<path d="M27 38Q28 18 50 18T73 38Q62 26 50 30T27 38Z" ${f}/>`;
    case "locs":return `<path d="M26 42Q26 16 50 16T74 42Q70 28 60 28L56 38L50 27L44 38L40 28Q30 28 26 42Z" ${f}/>`;
    case "fro":return `<path d="M27 40Q30 24 50 24T73 40Q50 28 27 40Z" ${f}/>`;
    case "cap":return `<path d="M26 38Q26 14 50 14T74 38Z" ${cf}/><path d="M48 38H88Q88 30 72 30H48Z" ${cf}/>`;
    case "crown":return `<path d="M27 38Q28 20 50 20T73 38Q50 28 27 38Z" ${f}/><path d="M32 23L30 5L41 14L50 2L59 14L70 5L68 23Q50 17 32 23Z" fill="#f6c21c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  return "";
}
function eyes(m,shades){
  if(shades&&m!=="hit")return "";
  const e=(x,o)=>`<ellipse cx="${x}" cy="49" rx="6.5" ry="${o}" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x+(m==="think"?2:.8)}" cy="${m==="think"?46.5:50}" r="2.7" fill="${INK}"/>`;
  const lid=x=>`<path d="M${x-7} 47.5H${x+7}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const brow=(x,a,b)=>`<path d="M${x-7} ${a}L${x+7} ${b}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  if(m==="win")return `<path d="M33 50Q39 42 45 50M55 50Q61 42 67 50" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`+brow(39,38,36)+brow(61,36,38);
  if(m==="hit")return `<path d="M34 45L44 53M44 45L34 53M56 45L66 53M66 45L56 53" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  if(m==="lose")return e(39,4)+e(61,4)+lid(39)+lid(61)+brow(39,43,39)+brow(61,39,43);
  if(m==="power"||m==="point")return e(39,5.5)+e(61,5.5)+brow(39,38,43)+brow(61,43,38);
  if(m==="shock")return e(39,8)+e(61,8)+brow(39,35,34)+brow(61,34,35);
  return e(39,4.6)+e(61,4.6)+lid(39)+lid(61)+brow(39,40,40)+brow(61,38,36);
}
function mouth(m){
  if(m==="win")return `<path d="M37 61H63Q61 74 50 74T37 61Z" fill="#5a120e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M39 62.500H61V65H39.500Z" fill="#fff"/>`;
  if(m==="talk"||m==="point")return `<ellipse cx="51" cy="65" rx="7" ry="5" fill="#5a120e" stroke="${INK}" stroke-width="2.6"/>`;
  if(m==="shock")return `<ellipse cx="50" cy="67" rx="5" ry="7" fill="#5a120e" stroke="${INK}" stroke-width="2.6"/>`;
  if(m==="lose"||m==="hit")return `<path d="M41 68Q50 60 59 68" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  if(m==="power")return `<path d="M39 62H61V69H39Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M46 62V69M54 62V69" stroke="${INK}" stroke-width="1.6"/>`;
  return `<path d="M41 65Q52 69 60 62" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
}
function arms(a,m){
  const s=(d)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${a.c}" stroke-width="11" stroke-linecap="round"/>`;
  const h=(x,y)=>`<circle cx="${x}" cy="${y}" r="7.500" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>`;
  if(m==="win"||m==="power")return s("M22 100L8 66")+h(7,58)+s("M78 100L92 66")+h(93,58);
  if(m==="point")return s("M78 102L96 84")+h(99,79);
  if(m==="think")return s("M76 112L64 88")+h(61,80);
  return "";
}
/* Sahab drawn in the same nine moods as everyone else. */
function cat(a,m){
  const F=a.skin,L="#e6dccd",o=`stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const up=m==="win"||m==="power",flat=m==="lose"||m==="hit";
  const ear=(s)=>flat?`<path d="M${50+s*16} 34L${50+s*46} 34L${50+s*30} 52Z" fill="${F}" ${o}/>`:`<path d="M${50+s*8} 28L${50+s*34} 2L${50+s*35} 44Z" fill="${F}" ${o}/><path d="M${50+s*17} 24L${50+s*30} 11L${50+s*31} 32Z" fill="#e59aa0"/>`;
  const eye=x=>{
    if(m==="win")return `<path d="M${x-9} 52Q${x} 42 ${x+9} 52" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
    if(m==="hit")return `<path d="M${x-6} 44L${x+6} 54M${x+6} 44L${x-6} 54" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
    const big=m==="shock"||m==="power";
    return `<ellipse cx="${x}" cy="50" rx="9" ry="${big?10:7}" fill="#f2d64b" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${x+(m==="think"?3:0)}" cy="${m==="think"?47:50}" rx="${big?4.6:2.2}" ry="${big?7:5.6}" fill="${INK}"/>`+(big?"":`<path d="M${x-11} ${m==="lose"?48:45}H${x+11}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>`);
  };
  const paw=(d,x,y)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${F}" stroke-width="12" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="${L}" stroke="${INK}" stroke-width="3"/>`;
  const arm=up?paw("M26 104L10 72",8,64)+paw("M74 104L90 72",92,64):m==="point"?paw("M76 104L95 88",99,84):m==="think"?paw("M74 114L62 92",59,84):"";
  const open=m==="win"||m==="talk"||m==="point"||m==="shock"||m==="power";
  return `<svg viewBox="-8 -4 116 124" aria-hidden="true"><path d="M84 118Q112 112 104 84Q102 74 94 78" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M84 118Q112 112 104 84Q102 74 94 78" fill="none" stroke="${F}" stroke-width="8.500" stroke-linecap="round"/>`+
    `<path d="M18 122Q16 90 38 84H62Q84 90 82 122Z" fill="${F}" ${o}/><path d="M36 122Q34 100 50 98T64 122Z" fill="${L}"/>${ear(-1)}${ear(1)}`+
    `<path d="M14 54Q14 24 50 24T86 54Q86 84 50 84T14 54Z" fill="${F}" ${o}/>`+
    `<ellipse cx="50" cy="69" rx="19" ry="12" fill="${L}"/>${eye(33)}${eye(67)}<path d="M45 61H55L50 67Z" fill="#e59aa0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`+
    (open?`<path d="M41 70H59Q58 82 50 82T41 70Z" fill="#5a120e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M43.500 71L46 75.500L48.500 71M51.500 71L54 75.500L56.500 71" fill="#fff"/>`:flat?`<path d="M42 77Q50 70 58 77" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`:`<path d="M41 71Q46 77 50 70Q54 77 59 71" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`)+
    `<path d="M30 66L6 62M30 71L6 73M70 66L94 62M70 71L94 73" stroke="${INK}" stroke-width="1.800" stroke-linecap="round"/>`+
    `<path d="M28 88Q50 100 72 88L71 95Q50 107 29 95Z" fill="${a.c}" ${o}/><circle cx="50" cy="103" r="6.500" fill="#f6c21c" stroke="${INK}" stroke-width="2.600"/>${arm}</svg>`;
}
function draw(a,m){
  if(a.hair==="cat")return cat(a,m);
  const letter=a.hair==="mark"?`<text x="50" y="116" text-anchor="middle" font-family="'Bowlby One','Arial Black',sans-serif" font-size="21" fill="${INK}">${a.name[0]}</text>`:"";
  return `<svg viewBox="-8 -4 116 124" aria-hidden="true">${hairBack(a)}<path d="M8 122Q8 92 36 88H64Q92 92 92 122Z" fill="${a.c}" stroke="${INK}" stroke-width="3.500"/><path d="M40 76H60V90Q50 99 40 90Z" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>${letter}`+
    `<ellipse cx="24.500" cy="52" rx="5" ry="7" fill="${a.skin}" stroke="${INK}" stroke-width="3"/><ellipse cx="75.500" cy="52" rx="5" ry="7" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>`+
    `<path d="M26 44Q26 22 50 22T74 44Q75 66 64 76Q50 85 36 76Q25 66 26 44Z" fill="${a.skin}" stroke="${INK}" stroke-width="3.500"/><path d="M66 32Q72 52 60 77Q73 68 73 44Q72 36 66 32Z" fill="#000" opacity=".2"/>`+
    `${a.hair==="beard"?hairFront(a):""}${eyes(m,a.hair==="shades")}<path d="M50 52Q55 58 48 59" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>${mouth(m)}${a.hair==="beard"?"":hairFront(a)}${GN_EDITION.guest()}${arms(a,m)}</svg>`;
}
/* How big everybody is, in one place. Every picture was cut to the same height, so a crouch came out as a giant and the tallest person as the
   smallest. TALL is each person's height next to Ennis, measured on the lineup Ennis approved. A picture of the whole body is 520 high when the person
   stands up straight; BASE has the ones that aren't, and FILL how high the picture is next to that same person standing.
     size(id, mood, high)  how tall to draw a whole-body picture, 1 being Ennis standing. high: the picture's own height, which grows with a holiday hat
     cell(id, sheet)       the same for the strips of side view frames (run-r, stop-l, fight-r), where everybody is drawn a little differently
   Guests and Sahab are 1. New art: measure it and add it here, and every game follows. */
const TALL={ennis:1,coral:.98,eden:.925,essence:.9};
const FILL={ennis:{power:.98,lose:.97,shock:.95,guard:.86,run:.9,land:.72,leap:.92},
  coral:{win:1.06,power:.98,lose:.98,shock:.95,run:.92,land:.74,leap:.88,hit:.88},
  essence:{win:1.03,power:.96,lose:.97,shock:.95,run:.86,land:.66,leap:.76,hit:.55},
  eden:{win:.98,power:1.15,lose:.97,shock:.93,guard:.8,run:.88,land:.72,leap:1.05,ball:.77,hit:.98}};
const BASE={ennis:{land:483,lose:504,shock:494},coral:{hit:458,lose:510,shock:494},essence:{hit:322,land:480,lose:504,power:499,shock:494},eden:{ball:458,land:488,lose:504,shock:484,win:510}};
const CELL={ennis:1.038,coral:1,eden:.94,essence:.955},SHEET={ennis:{special:1.05}};
const tall=id=>TALL[id]||1;
function size(id,m,high){if(!TALL[id])return 1;const p=has(BODIES[id],m)||BODY[m]||m,b=/^walk/.test(p)?400:(BASE[id]||{})[p]||520;return TALL[id]*((FILL[id]||{})[p]||1)*(high?high/b:1)}
const cell=(id,sheet)=>(CELL[id]||1)*((SHEET[id]||{})[String(sheet||"").split("-")[0]]||1);
function fitTo(s,id,m,i){const set=()=>s.style.setProperty("--k",size(id,m,i&&i.naturalHeight).toFixed(4));set();if(i)i.onload=set}
const has=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;
function src(id,m,full){return GN_EDITION.art("avatars/"+id+"/"+(full?has(BODIES[id],m)||BODY[m]||m:"face-"+(has(FACES[id],m)||FACE[m]||m))+".webp")}
/* el(id, mood, size class): an avatar element. Moods: idle talk point think win lose power hit shock, the costumes, and the action poses run land leap guard surge. "walk" is six frames in a row (.av-walk), full body only. Add the class "full" for the whole body. */
function el(id,mood,cls,name){
  const a=id==="sahab"?SAHAB:by[norm(id,name)],m=mood||"idle";const s=document.createElement("span");s.className="av"+(cls?" "+cls:"");s.style.setProperty("--ac",a.c);
  if(OWN.includes(a.id)){const full=s.classList.contains("full");s.classList.add("art","m-"+m);if(a===SAHAB)s.classList.add("cat");if(full&&m==="walk"){const w=document.createElement("i");w.className="av-walk";w.style.backgroundImage=`url("${src(a.id,m,true)}")`;fitTo(s,a.id,m);s.append(w);return s}const i=document.createElement("img");i.src=src(a.id,m,full);i.alt="";i.draggable=false;s.dataset.id=a.id;if(full&&a!==SAHAB)fitTo(s,a.id,m,i);s.append(i)}
  else s.innerHTML=draw(a,FIT_LOOK[m]||m);
  return s;
}
/* Costumes and ball poses are only drawn for the family; guests strike a pose instead. */
const FIT_LOOK={run:"win",land:"point",leap:"win",guard:"point",surge:"power",walk:"idle",hero:"power",royal:"idle",sleuth:"think",champ:"win",shot:"win",ball:"idle"};
/* Change the pose of an avatar that is already on screen. */
function pose(s,m){const i=s&&s.dataset.id&&s.querySelector("img");if(!i)return;const u=src(s.dataset.id,m,s.classList.contains("full"));if(i.getAttribute("src")!==u){if(s.classList.contains("full")&&s.dataset.id!=="sahab")i.onload=()=>s.style.setProperty("--k",size(s.dataset.id,m,i.naturalHeight).toFixed(4));i.src=u}}
const isFamily=id=>!!(by[id]&&by[id].role);
const color=(id,name)=>by[norm(id,name)].c;
/* The picker on the join screen. */
function picker(cur,onPick,only){
  const box=document.createElement("div");box.className="av-pick";box.setAttribute("role","group");box.setAttribute("aria-label","Pick your character");
  const paint=()=>[...box.children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.av===cur)));
  LIST.filter(only||(()=>true)).forEach(a=>{const b=document.createElement("button");b.type="button";b.dataset.av=a.id;b.append(el(a.id,"idle"),document.createTextNode(a.name));if(a.role){const r=document.createElement("small");r.textContent=a.role;b.append(r)}b.onclick=()=>{cur=a.id;paint();onPick(a.id)};box.append(b)});
  paint();box.set=id=>{cur=id;paint()};return box;
}
return {LIST,FIT,el,src,size,cell,tall,pose,isFamily,color,norm,guess,picker};
})();
