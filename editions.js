/* Special editions. On a holiday the game dresses up by itself, and when the days are over it goes back to normal by itself.
   The story never knows: an edition changes how things look and adds things to play, never the season, its scenes or its progress.
     GN_EDITION.id()        "" on a normal day, or the edition that is showing
     GN_EDITION.look()      the look of it ("birthday" for all four), or "" while it is only on its way. score.js plays the song that belongs to it
     GN_EDITION.art(path)   the dressed-up version of a picture when there is one, or the same path back
     GN_EDITION.film(path)  the opening film to play
     GN_EDITION.follow(id)  phones in a room wear what the TV is wearing
     GN_EDITION.off(true)   somebody asked for the normal look; it holds until the next edition
     GN_EDITION.count()     the countdown on the home screen: "6 days to New Year's Day", the nearest first, two at most
     GN_EDITION.coming()    whose birthday is on its way while a holiday has the ship ("coral"), or ""
     GN_EDITION.visits()    who comes to see Sahab today: [{id, key, name, who}] (sahab.js)
     GN_EDITION.played()    the TV says so when a round ends: the family has played this edition. A birthday with a story counts once its party was played.
   An edition whose days went by without a single round on the TV isn't lost. It waits on the home screen as a "backstory", and one tap takes the ship
   back to it, until it has been played. That is kept in the family's save (GN_SAVE, drawer "editions"), so every TV and phone knows.
   A visit (visit:true) never takes the ship by itself: on its days ("on", or else all of "days") it is a button on the home screen, the ship flies there
   and "Back to today" brings it home. That is how two celebrations share a day without being mixed (Junkanoo and Kwanzaa on December 26 and January 1).
   Try one on any day with ?edition=christmas, ?edition=kwanzaa&day=3, ?edition=mlk&day=2, ?edition=bhm&day=13, or ?edition=none. The pictures in editions/ are made by tools/editions. */
window.GN_EDITION=(function(){
"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),KEY="flaudjer:edition";
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const day=d=>(d.getMonth()+1)*100+d.getDate();
/* the pictures every set of hats has */
const MOVES="walk-l stop-r stop-l dash-r dash-l hit-r hit-l use-r use-l";
const POSES={"avatars/coral":"champ face-idle face-lose face-point face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win "+MOVES,
      "avatars/eden":"ball champ face-idle face-point face-power face-shock face-think face-win guard hero hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk walk win "+MOVES,
      "avatars/ennis":"champ face-idle face-point face-power face-shock face-think face-win guard hero idle jump-l jump-r land leap lose point power run run-l run-r shock sleuth surge talk think walk win "+MOVES,
      "avatars/essence":"champ face-idle face-lose face-point face-shock face-think face-win guard hit idle jump-l jump-r land leap lose point power run run-l run-r shock surge talk think walk win "+MOVES,
      "avatars/sahab":"dash face-idle face-lose face-point face-shock face-think face-win guard idle land leap lose nap point power run shock surge talk think win"};
const SHIP={"avatars/ship":"core empty rover transport"},SEATS={cockpit:"coral eden ennis essence sahab-loaf sahab-nap sahab-over sahab-sit"},ROOMS={"worlds/rooms":"quarters deck chamber vault"};
/* to: what the home screen counts down to, its day, and how many days ahead the counting starts.
   days: from and to, both included, on this screen's own clock. sets: which folder of editions/ has which pictures; the first one that has it wins. */
const EDS=[
  {id:"christmas",name:"Christmas edition",days:[1201,1225],to:["Christmas",1225,24],film:"intro/adventures-christmas.mp4?v=1",
    hi:"Merry Christmas, Johnsons!",say:"The Banneker is decorated, the crew got new hats, and the cat has agreed to wear one. Do not mention it to her.",go:"Come see",
    sets:[["christmas",Object.assign({},POSES,SHIP,SEATS,ROOMS)]]},
  {id:"newyear",name:"New Year's edition",days:[1231,101],to:["New Year's Day",101,6],
    hi:"Happy New Year, Johnsons!",say:"Party hats on, mirror ball up, fireworks in the window. The cat's resolution is to change nothing.",
    soon:d=>day(d)===1231&&{hi:"It's New Year's Eve, Johnsons!",say:"Party hats on, mirror ball up, fireworks in the window. The cat has asked for quieter fireworks."},go:"Let's party",
    sets:[["newyear",Object.assign({},SHIP,ROOMS)],["party",Object.assign({},POSES,SEATS)]]},
  /* every day has its own principle and candle, on a screen of its own (kwanzaa.js). It stays there on the two days New Year's has the ship. */
  {id:"kwanzaa",name:"Kwanzaa",days:[1226,101],sets:[["kwanzaa",ROOMS]]},
  /* a visit: the parades are on Boxing Day and on New Year's morning. days is the season it belongs to, on is when the button is there (junkanoo.js) */
  {id:"junkanoo",name:"Junkanoo",visit:true,days:[1226,101],on:[1226,101],sets:[["junkanoo",ROOMS]]},
  /* Saturday to Monday, the third Monday of January. A true story each day and a promise to help somebody (today.js). */
  {id:"mlk",name:"MLK Day",days:y=>{const m=15+(8-new Date(y,0,1).getDay())%7;return [98+m,100+m]},to:["MLK Day",y=>115+(8-new Date(y,0,1).getDay())%7,7],sets:[["mlk",ROOMS]]},
  /* two days inside Black History Month, whose story of the day stays where it is */
  {id:"valentine",name:"Valentine's Day",days:[213,214],to:["Valentine's Day",214,7],hi:"Happy Valentine's Day, Johnsons!",say:"Before the first game, everybody says one thing they love about the person on their left. Sahab counts as a person today.",go:"I'll start",sets:[["valentine",ROOMS]]},
  /* a real person every day, and the garland changes with the week: the sky, makers, voices, movers (history.js). The 29th is only there in a leap year. */
  {id:"bhm",name:"Black History Month",days:[201,229],sets:[["bhm",ROOMS]]},
  /* birthdays have no date here, on purpose: this page is public. The server only says whose day it is, on the day (see birthday() below). */
  ...[["coral","Coral","Everybody else got a party hat. Coral got the crown, and Sahab got the best seat at the cake."],["eden","Eden","The crown is regulation size, the cake has three layers, and nobody is allowed to block Eden's shot today."],["ennis","Ennis","The crew hid the cake for a whole week. Please act surprised, and mind the crown."],["essence","Esse","The candles are lit, the balloons are up, and the crown matches the headphones. That was the hard part."]].map(([w,n,say])=>({
    id:"birthday-"+w,look:"birthday",who:w,name:n+"'s birthday",hi:"Happy birthday, "+n+"!",say,go:"Light the candles",
    soon:()=>(/-soon$/.test(asked)||!asked&&bday.soon.includes(w)&&!bday.who.includes(w))&&{name:n+"'s birthday is coming",hi:n+"'s birthday is on the way!",say:"The crew is putting up the decorations. The crown stays in its box until the day, and Sahab is guarding the cake.",go:"Help out"},
    sets:[["birthday",Object.assign({},SHIP,ROOMS)],["crown",{["avatars/"+w]:POSES["avatars/"+w],cockpit:w}],["party",Object.assign({},POSES,SEATS)]]}))
  /* Ennis and Coral's day. The date is private too, so it comes from the server like the birthdays. */
  ,{id:"anniversary",look:"valentine",who:"anniversary",name:"Anniversary edition",hi:"Happy anniversary, Ennis and Coral!",say:"The roses are for you two. Eden and Esse run the ship tonight, and Sahab runs them.",go:"Dim the lights",
    soon:()=>bday.soon.includes("anniversary")&&!bday.who.includes("anniversary")&&{hi:"An anniversary is on the way!",say:"Eden and Esse are hanging up hearts. Ennis and Coral haven't noticed yet, so nobody say anything.",go:"Our lips are sealed"},
    sets:[["valentine",ROOMS]]}
];
EDS.forEach(e=>{e.look=e.look||e.id;e.has=new Map();e.crown=new Set();e.sets.forEach(([dir,l])=>Object.entries(l).forEach(([d,fs])=>fs.split(" ").forEach(f=>{const k=d+"/"+f;if(dir==="crown")return e.crown.add(k);if(!e.has.has(k))e.has.set(k,"editions/"+dir+"/"+d.replace("worlds/","")+"/"+f)})))});
const find=id=>EDS.find(e=>e.id===id)||null;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}},write=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(read(),o)))}catch(e){}};
let asked=(/[?&]edition=([a-z-]+)/.exec(location.search)||[])[1]||"";
let now=null,led,back=null;
/* an edition that starts in December and ends in January is fine too */
const span=(e,y)=>typeof e.days==="function"?e.days(y):e.days;
const inDays=(e,d)=>{if(!e.days)return false;const n=day(d),[a,b]=span(e,d.getFullYear());return a<=b?n>=a&&n<=b:n>=a||n<=b};
const open=(e,d)=>e.on?e.on.includes(day(d)):inDays(e,d);
/* the birthday itself comes first, then the holidays, then a birthday that is on its way */
const due=d=>{const b=bday.on===stamp(d)?bday:{who:[],soon:[]},f=l=>EDS.find(e=>e.who&&e.who===l[0]);return f(b.who)||EDS.find(e=>!e.visit&&inDays(e,d))||f(b.soon)||null};
/* the countdown. A birthday is only in it when the server sends its number of days, and today it never does */
function count(){
  const d=new Date(),t0=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),l=[],b=bday.on===stamp(d)?bday:{who:[],left:{}};
  EDS.forEach(e=>{
    if(e.who){const n=b.who.includes(e.who)?0:b.left[e.who];if(n>=0)l.push([n,e.who==="anniversary"?"Ennis and Coral's anniversary":e.name]);return}
    if(e.visit&&open(e,d))l.push([0,e.name]);if(!e.to)return;const [name,on,lead]=e.to,at=y=>{const k=typeof on==="function"?on(y):on;return Date.UTC(y,(k/100|0)-1,k%100)},y=d.getFullYear(),n=Math.round(((at(y)<t0?at(y+1):at(y))-t0)/864e5);if(n<=lead)l.push([n,name]);
  });
  return l.sort((a,b)=>a[0]-b[0]).slice(0,2).map(([n,w])=>n?n===1&&w==="New Year's Day"?(m=>(m>59?(m/60|0)+(m<120?" hour":" hours"):m+(m===1?" minute":" minutes"))+" to midnight")(Math.max(1,Math.ceil((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/6e4))):n===1?"Tomorrow is "+w:n+" days to "+w:"Today is "+w);
}
/* a holiday goes first, but the adventure of a birthday that is on its way can still be played */
const coming=()=>!now||now.who||asked||back||led!==undefined||bday.on!==stamp(new Date())?"":bday.soon.find(w=>w!=="anniversary")||"";
/* the crown is for the day itself; phones hear it from the TV as "birthday-coral-soon" */
const words=e=>Object.assign({},e,back?back.visit?{}:{name:"Backstory: "+e.name,say:"We missed this one, so the Banneker is flying back to it. Everything is up again, just the way it was.",go:"Go back"}:e.soon&&(e.who||!asked)&&e.soon(new Date())||{});
const early=e=>!!(e&&e.who&&!back&&(led!==undefined?/-soon$/.test(led):asked?/-soon$/.test(asked):!bday.who.includes(e.who)));
/* an edition is seen once and switched off once: by the year it started in */
const season=e=>{if(!e)return "";if(back)return back.key;const d=new Date();return e.id+(early(e)?"-soon":"")+"-"+(d.getFullYear()-(e.days&&(([a,b])=>a>b&&day(d)<=b)(span(e,d.getFullYear()))?1:0))};
/* its card comes up once, but New Year's has one for the evening and one for the morning after */
const card1=e=>season(e)+(e.id==="newyear"&&!asked&&!back&&day(new Date())===1231?"-eve":"");
/* ---------- whose birthday is it? ---------- */
const stamp=d=>d.getFullYear()+"-"+day(d);
let bday=(b=>b&&typeof b.on==="string"&&Array.isArray(b.who)&&Array.isArray(b.soon)&&b.left?Object.assign({past:[]},b):{on:"",who:[],soon:[],past:[],left:{}})(read().bday),asking=false;
async function birthday(){
  const d=new Date(),on=stamp(d);if(!window.GN_FN||asking||bday.on===on)return;asking=true;
  try{const r=await fetch(GN_FN+"gamenight-today",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({offset:-d.getTimezoneOffset()})});
    if(r.ok){const j=await r.json();const ok=l=>(l||[]).filter(w=>EDS.some(e=>e.who===w));bday={on,who:ok(j.who),soon:ok(j.soon),left:j.left||{},past:(j.past||[]).filter(k=>EDS.some(e=>e.who===String(k).split("-")[0]))};write({bday});if(window.GN_SHIP&&GN_SHIP.today)GN_SHIP.today();if(!playing()){dress();home();greet()}}}catch(e){}
  asking=false;
}
/* ---------- backstories: the ones that went by without being played ---------- */
const START=20261224,done=()=>window.GN_SAVE&&GN_SAVE.get("editions",{})||{};
/* the latest first. A birthday comes from the server as "coral-2027": a name and a year, never a date. */
function missed(){
  if(led!==undefined||asked)return [];const d=new Date(),y=d.getFullYear(),t=y*1e4+day(d),D=done(),l=[];
  EDS.forEach(e=>{if(!e.days||inDays(e,d))return;const Y=span(e,y)[1]<day(d)?y:y-1,[a,b]=span(e,Y),end=Y*1e4+b,key=e.id+"-"+(Math.floor(end/1e4)-(a>b?1:0));if(end>=START&&end<t&&!D[key])l.push({id:e.id,key,end})});
  if(bday.on===stamp(d))bday.past.forEach(k=>{const [w,yr]=k.split("-"),e=EDS.find(e=>e.who===w),key=e.id+"-"+yr;if(!D[key])l.push({id:e.id,key,end:0})});
  return l.sort((a,b)=>b.end-a.end);
}
function played(){
  if(led!==undefined||asked)return;const l=[],P=window.GN_PARTY;if(now&&!early(now)&&P&&P.left(now.who))return;if(now&&!early(now))l.push(season(now));
  if(!back&&kwanzaa())l.push("kwanzaa-"+(new Date().getFullYear()-(kwanzaa()===7?1:0)));
  if(l.length&&window.GN_SAVE)GN_SAVE.patch("editions",o=>l.forEach(k=>o[k]=1));
  if(back)back.over=true;
}
/* today's visits, as long as the ship isn't on one */
const visitKey=(e,d)=>e.id+"-"+(d.getFullYear()-(([a,b])=>a>b&&day(d)<=b)(span(e,d.getFullYear())));
const calls=()=>back||asked||led!==undefined?[]:EDS.filter(e=>e.visit&&open(e,new Date())).map(e=>({id:e.id,key:visitKey(e,new Date()),visit:true,name:e.name}));
function goBack(m){back=m;dress();home();if(m)greet(true)}
/* the buttons for the home screen: the look itself, today's candle, and one backstory at a time */
function buttons(){
  if(led!==undefined)return [];const l=[],e=now||due(new Date()),kz=moment(),m=missed()[0],p=window.GN_PARTY&&GN_PARTY.door();
  if(p&&now)l.push([p.label,p.run,"go"]);
  if(back)l.push(["Back to today",()=>goBack(null)]);else if(e)l.push([now?"Normal look":words(e).name,()=>off(!!now)]);
  calls().forEach(v=>l.push([v.name,()=>goBack(v)]));
  if(kz)l.push([kz.label,()=>openDay(kz)]);
  if(m&&!back)l.push(["Backstory: "+find(m.id).name.replace(" edition",""),()=>goBack(m)]);
  return l;
}
/* the moment of the day, for an edition that has one: {key, label, busy, open(o)} or null. On the days New Year's has the ship it is still Kwanzaa's. */
const asks=()=>+(/[?&]day=(\d+)\b/.exec(location.search)||[])[1]||0;
function moment(){
  if(!now)return null;const d=new Date(),K=window.GN_KWANZAA,T=window.GN_TODAY,J=window.GN_JUNKANOO;
  if(now.id==="junkanoo")return J?{n:1,key:visitKey(now,d),label:"The parade",open:o=>J.open(o)}:null;
  if(K&&(now.id==="kwanzaa"||now.id==="newyear")){
    const n=back?+(now.id==="kwanzaa"):asked?now.id==="kwanzaa"?Math.min(7,asks()||1):0:K.day(d);
    return n?{n,key:"kwanzaa-"+(d.getFullYear()-(n===7?1:0))+"-"+n,label:back?"The seven candles":"Day "+n+": "+K.DAYS[n-1].name,open:o=>K.open(n,o)}:null;
  }
  const tid=now.id==="valentine"&&!back?"bhm":now.id,m=T&&T.at(tid,d,back?1:asked?asks()||(now.id==="valentine"?14:0):0);return m&&Object.assign(m,{label:back?"The whole story":m.label,open:o=>T.open(tid,m.n,o)});
}
const saw=m=>{if(!back)write({day:m.key})},openDay=m=>m.open({all:!!back,closed:()=>{saw(m);const box=document.getElementById("cpit");if(box)trim(box)}});
const busy=()=>!!(window.GN_KWANZAA&&GN_KWANZAA.busy()||window.GN_TODAY&&GN_TODAY.busy()||window.GN_JUNKANOO&&GN_JUNKANOO.busy());
function pick(){if(led!==undefined)return find(led.replace(/-soon$/,""));if(asked)return find(asked.replace(/-soon$/,""));if(back)return find(back.id);const e=due(new Date());return e&&read().off===season(e)?null:e}
/* in a scene of the story everybody wears what they always wear */
const telling=()=>!!document.querySelector(".saga-scene")||!!(window.GN_KWANZAA&&GN_KWANZAA.busy());   /* and at the seven candles, where nobody wears a party hat */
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
  box.querySelectorAll(".ed").forEach(e=>e.remove());const old=box.querySelector(".ed-bar"),l=buttons();if(old)old.remove();
  if(l.length){const bar=mk("div","ed-bar");l.forEach(([t,f,c])=>{const b=mk("button","ed-switch"+(c?" "+c:""));b.type="button";b.textContent=t;b.onclick=f;bar.append(b)});box.querySelector(".cpit-desk").before(bar)}
  if(!now)return;const L=now.look;
  const pic=(f,c)=>{const i=mk("img","ed "+c);i.src="editions/"+L+"/cockpit/"+f+".webp";i.alt="";i.setAttribute("aria-hidden","true");return i};
  const orb=box.querySelector(".cpit-orb");
  if(L==="kwanzaa"){const k=mk("div","ed ed-tree ed-kinara",GN_KWANZAA.kinara(back?7:(moment()||{n:7}).n));k.setAttribute("aria-hidden","true");orb.before(pic("frame","ed-frame"),k);return}
  if(L==="mlk"){const p=GN_TODAY.promise("mlk"),k=mk("div","ed ed-board");k.append(pic("board",""),mk("span"));k.lastChild.textContent=p||"What can we do for somebody?";orb.before(pic("frame","ed-frame"),k);return}
  if(L==="bhm"){const n=(moment()||{n:1}).n,H=window.GN_HISTORY,k=mk("div","ed ed-coin",H?H.coin(H.P[n-1].pic,0,true):"");k.setAttribute("aria-hidden","true");orb.before(pic("frame-"+(H?H.week(n)+1:1),"ed-frame"),k);return}
  const sky=mk("div","ed ed-sky ed-"+{christmas:"snow",newyear:"works",birthday:"confetti",junkanoo:"confetti",valentine:"hearts"}[L]);sky.setAttribute("aria-hidden","true");
  if(L==="newyear")[["a",13,16,0],["b",46,30,-1.9],["c",74,9,-3.4],["b",30,6,-4.6],["a",88,32,-5.5],["c",58,44,-6.6]].forEach(([k,x,y,t])=>{const i=pic("burst-"+k,"");i.style.cssText=`left:${x}%;top:${y}%;animation-delay:${t}s`;sky.append(i)});
  else for(let i=0;i<26;i++){const f=mk("i"),z=(i*.618)%1;f.style.cssText=`left:${(i*37.3)%100}%;--z:${(.35+z*.95).toFixed(2)};--d:${(13-z*7).toFixed(1)}s;--s:${((i%5)-2)*2.4}vw;--c:${["#ff4d8d","#ffd23f","#33e0ff","#3df08a","#b04bff"][i%5]};animation-delay:-${(i*1.7%13).toFixed(1)}s`;sky.append(f)}
  box.prepend(sky);
  if(L==="valentine"){orb.before(pic("frame","ed-frame"),pic("vase","ed-tree ed-vase"));box.prepend(sky);return}
  if(L==="junkanoo"){orb.before(pic("frame","ed-frame"),pic("suit","ed-tree ed-suit"));return}
  if(L==="christmas")box.prepend(sky,pic("drone","ed-drone"));
  if(L==="birthday")["balloon","balloon-b","balloon-c"].forEach((f,i)=>{const b=pic(f,"ed-balloon");b.style.cssText=`left:${[14,49,83][i]}%;animation-delay:${[-3,-11,-19][i]}s`;box.prepend(b)});
  orb.before(pic("frame","ed-frame"),pic("bulbs-a","ed-frame ed-a"),pic("bulbs-b","ed-frame ed-b"),pic(early(now)?"balloon":"tree",L==="newyear"?"ed-ball":early(now)?"ed-tree ed-tied":"ed-tree"));
}
/* ---------- putting it on and taking it off ---------- */
function wear(){const c=document.documentElement.classList;c.toggle("ed-on",!!now);["christmas","newyear","kwanzaa","mlk","bhm","valentine","birthday","junkanoo"].forEach(l=>c.toggle("ed-"+l,!!now&&now.look===l));EDS.forEach(e=>{if(e.who)c.toggle("ed-for-"+e.who,e===now&&!early(e))})}
let worn="";
const kwanzaa=()=>window.GN_KWANZAA&&!asked?GN_KWANZAA.day(new Date()):0;
/* the editions with a moment change every day, so a TV that stays on has to look again after midnight */
function today(){return kwanzaa()||window.GN_TODAY&&new Date().getMonth()<2?new Date().getDate():""}
function dress(){
  if(back&&!playing()&&(back.over||back.visit&&!open(find(back.id),new Date())))back=null;   /* a visit is over when its day is */
  const e=pick(),w=e?e.id+early(e)+today()+bday.soon+(back?"b":""):"";if(w===worn&&e===now)return;now=e;worn=w;
  wear();
  document.querySelectorAll("img").forEach(i=>{const s=i.getAttribute("src")||"";if(!/^(editions|avatars|cockpit|worlds\/rooms)\//.test(s)||i.classList.contains("ed"))return;const t=art(plain(s));if(t!==s)i.src=t});
  const box=document.getElementById("cpit");if(box)trim(box);home();
  document.dispatchEvent(new CustomEvent("gn:edition",{detail:id()}));
}
function off(v){asked="";if(back)return goBack(null);const e=due(new Date());write({off:v&&e?season(e):""});dress()}
function follow(x){x=typeof x==="string"&&/^[a-z-]{0,24}$/.test(x)?x:"";if(led===x)return;led=x;dress()}
/* who comes to see Sahab (sahab.js): every edition whose day it is, or the backstory the ship flew back to. Never one that is only on its way:
   that would give a birthday away. key is once a year. A preview (?edition=) counts, so it can be tried */
function visits(){
  const d=new Date(),key=e=>e.id+"-"+(d.getFullYear()-(e.days&&(([a,b])=>a>b&&day(d)<=b)(span(e,d.getFullYear()))?1:0)),b=bday.on===stamp(d)?bday.who:[];
  const l=asked?EDS.filter(e=>e.id===asked):EDS.filter(e=>e.who?b.includes(e.who):open(e,d));
  return l.map(e=>({id:e.id,key:key(e),name:e.name,who:e.who||""})).concat(back&&now?[{id:now.id,key:back.key,name:now.name,who:now.who||""}]:[]).filter((v,i,a)=>a.findIndex(x=>x.key===v.key)===i);
}
const id=()=>now?now.id+(early(now)?"-soon":""):"";
/* phones and small windows: one line at the top of the list of games */
function home(){
  const v=document.getElementById("vHome");if(!v)return;const o=v.querySelector(".ed-line");if(o)o.remove();
  const l=buttons().filter(b=>!b[2]);if(!l.length)return;   /* a phone joins the party, it does not open one */
  const p=mk("p","ed-line");if(now)p.append(mk("b","",words(now).name));l.forEach(([t,f])=>{const b=mk("button","btn-chalk btn-small");b.type="button";b.textContent=t;b.onclick=f;p.append(b)});v.querySelector(".hero").append(p);
}
/* ---------- the first time it comes up: once per edition, on the home screen ---------- */
function chime(){const F=window.GN_FX;if(!F||!F.isOn||!F.isOn())return;const T=F.tone,S=window.GN_SCORE;if(now&&!early(now)&&S&&["newyear","birthday"].includes(now.look))return S.cue("home","intro",8);if(!T||!now||now.look!=="christmas")return F.play(now&&now.look!=="christmas"?"win":"solve");[[880,0],[880,.2],[880,.4],[880,.8],[880,1],[880,1.2],[880,1.6],[1047,1.8],[698,2],[784,2.3],[880,2.4]].forEach(([f,t])=>{T(f*2,.7,{type:"sine",vol:.12,delay:t});T(f*5.4,.18,{type:"sine",vol:.03,delay:t})})}
let card=null;
function greet(again){
  const v=document.getElementById("vHome");
  const free=()=>!card&&!busy()&&now&&led===undefined&&v&&!v.hidden;
  const kz=moment();if(free()&&kz&&!back&&(!now.hi||read().seen===card1(now))&&read().day!==kz.key&&!(document.documentElement.classList.contains("intro-on")||window.GN_SHIP&&(GN_SHIP.playing()||GN_SHIP.filming()))){saw(kz);openDay(kz);return}
  if(free()&&back&&again&&!now.hi){const m=moment();if(m)openDay(m);return}
  if(!free()||!now.hi||(back?!again:read().seen===card1(now))||document.documentElement.classList.contains("intro-on")||window.GN_SHIP&&(GN_SHIP.playing()||GN_SHIP.filming()))return;
  if(!back)write({seen:card1(now)});
  const e=words(now),was=document.activeElement;card=mk("div","ed-card");card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label",e.name);
  const crew=mk("div","ed-crew");if(window.GN_AV)(e.who==="anniversary"?[["eden","win"],["ennis","hero"],["coral","champ"],["essence","surge"],["sahab","idle"]]:e.who&&!early(now)?(o=>[o[0],["sahab","idle"],[e.who,"champ"],o[1],o[2]])(["coral","ennis","essence","eden"].filter(k=>k!==e.who).map(k=>[k,k==="ennis"?"talk":"win"])):[["coral","win"],["ennis","hero"],["sahab","idle"],["essence","surge"],["eden","win"]]).forEach(([k,m],i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(GN_AV.el(k,m,"xl full"));crew.append(f)});
  const bg=mk("img","ed-bg");bg.alt="";bg.src=art("worlds/rooms/quarters.jpg");
  const b=mk("div","ed-box"),go=mk("button","btn-big"),no=mk("button","ed-no");b.append(mk("p","eyebrow",e.name),mk("h2"),mk("p","ed-say"));b.children[1].textContent=e.hi;b.children[2].textContent=e.say;
  go.type=no.type="button";go.textContent=e.go;no.textContent=back?"Not now":"Keep the normal look";b.append(go,no);card.append(bg,crew,b);
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(was&&was.isConnected&&was!==document.body)was.focus({preventScroll:true});if(moment()&&!back)setTimeout(()=>greet(),600)};
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();(document.activeElement===go?no:go).focus()}};
  go.onclick=close;no.onclick=()=>{off(true);close()};document.addEventListener("keydown",key,true);document.body.append(card);setTimeout(()=>{if(card)go.focus({preventScroll:true})},80);chime();
}
/* the clock is looked at once a minute, so a screen that stays on changes at midnight, but never in the middle of a game */
const playing=()=>{const v=document.getElementById("vHome");return !v||v.hidden};
function start(){dress();home();setTimeout(()=>greet(),1400);document.addEventListener("gn:aboard",()=>setTimeout(()=>greet(),1100));birthday();setInterval(()=>{birthday();if(!playing()){dress();greet()}},60000)}
now=pick();worn=now?now.id+early(now)+today()+(back?"b":""):"";wear();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
return {id,count,coming,visits,look:()=>now&&!early(now)?now.look:"",art,guest,trim,off,follow,played,film:p=>now&&now.film||p,_:{due,greet,EDS,birthday,missed}};
})();
