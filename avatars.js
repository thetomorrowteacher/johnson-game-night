/* Player avatars. Everyone picks one on their phone; it follows them through the lobby, turns, votes, reveals and cut scenes.
   The drawn ones below are stand-ins in the family's colors. When the family's own character art is ready, save the sheets in
   avatars/ and add the name to ART (for example ART={ennis:1}); each sheet is four poses side by side on a clear background:
     <id>-a.png  idle, talk, point, think      <id>-b.png  win, lose, power, hit */
window.GN_AV=(function(){
"use strict";
const ART={};
const INK="#15130e";
const LIST=[
  {id:"ennis",name:"Ennis",c:"#F5C518",skin:"#7a4a2a",hair:"mark"},
  {id:"coral",name:"Coral",c:"#C8211A",skin:"#8a5532",hair:"mark"},
  {id:"essence",name:"Essence",c:"#2E9B2E",skin:"#84502e",hair:"mark"},
  {id:"eden",name:"Eden",c:"#3F8FD8",skin:"#7d4c2b",hair:"mark"},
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
const POSE={idle:["a",0],talk:["a",1],point:["a",2],think:["a",3],win:["b",0],lose:["b",1],power:["b",2],hit:["b",3]};
/* Same face every time for someone who never picked: family names get their own, everyone else gets a guest. */
function guess(name){const n=String(name||"").trim().toLowerCase();if(by[n])return n;const g=LIST.slice(4);let h=7;for(const ch of n)h=(h*31+ch.charCodeAt(0))>>>0;return g[h%g.length].id}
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
function draw(a,m){
  const letter=a.hair==="mark"?`<text x="50" y="116" text-anchor="middle" font-family="'Bowlby One','Arial Black',sans-serif" font-size="21" fill="${INK}">${a.name[0]}</text>`:"";
  return `<svg viewBox="-8 -4 116 124" aria-hidden="true">${hairBack(a)}<path d="M8 122Q8 92 36 88H64Q92 92 92 122Z" fill="${a.c}" stroke="${INK}" stroke-width="3.500"/><path d="M40 76H60V90Q50 99 40 90Z" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>${letter}`+
    `<ellipse cx="24.500" cy="52" rx="5" ry="7" fill="${a.skin}" stroke="${INK}" stroke-width="3"/><ellipse cx="75.500" cy="52" rx="5" ry="7" fill="${a.skin}" stroke="${INK}" stroke-width="3"/>`+
    `<path d="M26 44Q26 22 50 22T74 44Q75 66 64 76Q50 85 36 76Q25 66 26 44Z" fill="${a.skin}" stroke="${INK}" stroke-width="3.500"/><path d="M66 32Q72 52 60 77Q73 68 73 44Q72 36 66 32Z" fill="#000" opacity=".2"/>`+
    `${a.hair==="beard"?hairFront(a):""}${eyes(m,a.hair==="shades")}<path d="M50 52Q55 58 48 59" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>${mouth(m)}${a.hair==="beard"?"":hairFront(a)}${arms(a,m)}</svg>`;
}
/* el(id, mood, size class): an avatar element. Moods: idle talk point think win lose power hit shock */
function el(id,mood,cls,name){
  const a=by[norm(id,name)],m=mood||"idle";const s=document.createElement("span");s.className="av"+(cls?" "+cls:"");s.style.setProperty("--ac",a.c);
  if(ART[a.id]){const [sheet,i]=POSE[m]||POSE.idle;s.classList.add("art");s.style.backgroundImage=`url(avatars/${a.id}-${sheet}.png)`;s.style.backgroundPosition=(i*100/3)+"% 0"}
  else s.innerHTML=draw(a,m);
  return s;
}
const color=(id,name)=>by[norm(id,name)].c;
/* The picker on the join screen. */
function picker(cur,onPick){
  const box=document.createElement("div");box.className="av-pick";box.setAttribute("role","group");box.setAttribute("aria-label","Pick your character");
  const paint=()=>[...box.children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.av===cur)));
  LIST.forEach(a=>{const b=document.createElement("button");b.type="button";b.dataset.av=a.id;b.append(el(a.id,"idle"),document.createTextNode(a.name));b.onclick=()=>{cur=a.id;paint();onPick(a.id)};box.append(b)});
  paint();box.set=id=>{cur=id;paint()};return box;
}
return {LIST,ART,el,color,norm,guess,picker};
})();
