/* Upgrades. Everybody earns XP by playing, wins earn more, and every new rank lets that person pick one of three upgrades on their phone.
   They belong to the person (their character, or their name), work in every game, and are saved with the family's progress (save.js).
     GN_UP.has(who, id)    how many ranks that person has of an upgrade (0 = none). who: {av,name} or a pid
     GN_UP.crew(id)        the highest rank anybody in the round has: for things that help everybody
   A game can bring its own: upgrades:[{id, icon, name, say, max}] on the plugin. They turn up after that game has been played.
   Use ids that start with the game's id, such as "racer-boost", and read them with GN_UP.has(pid,"racer-boost"). */
window.GN_UP=(function(){
"use strict";
let A=null;
const LIST=[
  {id:"heart",icon:"♥",name:"Extra Heart",say:"The crew starts every game with one more chance. In Run the Block you pick the hearts yourselves",max:2},
  {id:"clock",icon:"⏳",name:"Slow the Clock",say:"Everybody gets a little more time",max:3},
  {id:"loud",icon:"📣",name:"Loud Voice",say:"Your vote counts twice when we pick the way",max:1},
  {id:"finish",icon:"★",name:"Big Finish",say:"One more point for you at every stop of a trip",max:3},
  {id:"back",icon:"↗",name:"Comeback",say:"Finish last at a stop and take 2 extra points",max:2},
  {id:"cat",icon:"🐾",name:"Sahab Owes You",say:"Once a trip, the cat takes the loss for the crew",max:2},
  {id:"scout",icon:"🔭",name:"Scout",say:"One more choice when we pick a game or a level",max:1},
  {id:"study",icon:"✎",name:"Quick Study",say:"You earn XP a little faster",max:3},
  {id:"glow",icon:"✦",name:"Main Character",say:"You shine on the TV, wherever you stand",max:1}
];
const S=()=>window.GN_SAVE;
const def=id=>LIST.find(u=>u.id===id)||Object.values(A?A.PLUG:{}).flatMap(p=>p.upgrades||[]).find(u=>u.id===id)||null;
const need=l=>25+l*15;
const keyOf=w=>{const p=typeof w==="string"?A.avOf(w):w;return p?A.whoKey(p.av,p.name):""};
const all=()=>S().get("crew",{});
function has(w,id){const c=all()[keyOf(w)];return c&&c.up&&c.up[id]||0}
function crew(id){if(!A||!A.H)return 0;const r=A.H.phase==="lobby"?A.phones():A.H.roster;return Math.max(0,...(r||[]).filter(p=>!p.cpu).map(p=>has(p,id)))}
/* three to pick from: one from the game just played when it has any, the rest from the list, never one that is full */
function offer(c,g){const open=u=>(c.up[u.id]||0)<(u.max||1),own=A.shuffle((A.PLUG[g]&&A.PLUG[g].upgrades||[]).filter(open)).slice(0,1);return own.concat(A.shuffle(LIST.filter(open))).slice(0,3).map(u=>u.id)}
/* after every round. won: did the crew win, null when people played against each other. best: who scored the most */
function earn(won,top,times){
  const H=A.H,c=all(),news=[];
  H.roster.filter(p=>!p.cpu).forEach(p=>{const k=keyOf(p),x=c[k]=c[k]||{name:p.name,av:p.av,rank:0,xp:0,up:{},due:0};x.name=p.name;x.av=p.av;
    const got=Math.round((10+(won?10:0)+(top.includes(p.pid)?8:0))*(1+.15*(x.up.study||0))*(times||1));x.xp+=got;x.got=got;
    while(x.xp>=need(x.rank)){x.xp-=need(x.rank);x.rank++;x.due=(x.due||0)+1;news.push(p.pid)}
    if(x.due&&!(x.offer&&x.offer.length)){x.offer=offer(x,H.game);if(!x.offer.length)x.due=0}});
  S().set("crew",c);return news;
}
/* extra XP from a side quest */
function give(pid,n){const p=A.people().find(q=>q.pid===pid);if(!p)return;if(n>=6&&window.GN_GEAR&&GN_GEAR.ready())GN_GEAR.side(pid);const c=all(),k=keyOf(p),x=c[k]=c[k]||{name:p.name,av:p.av,rank:0,xp:0,up:{},due:0};x.xp+=n;while(x.xp>=need(x.rank)){x.xp-=need(x.rank);x.rank++;x.due=(x.due||0)+1}if(x.due&&!(x.offer&&x.offer.length)){x.offer=offer(x,A.H&&A.H.game);if(!x.offer.length)x.due=0}S().set("crew",c)}
/* a phone picked one */
function take(p){const w=A.people().find(q=>q.pid===p.pid);if(!w)return;const c=all(),x=c[keyOf(w)];if(!x||!x.due||!(x.offer||[]).includes(p.id))return;
  x.up[p.id]=(x.up[p.id]||0)+1;x.due--;x.offer=x.due?offer(x,A.H.game):null;if(x.offer&&!x.offer.length)x.due=0;S().set("crew",c);const u=def(p.id);toast(w,u);(A.FX.moment||A.FX.play)("upgrade");A.broadcast();A.renderHost()}
function toast(w,u){const b=document.createElement("div");b.className="up-toast";b.setAttribute("role","status");const t=document.createElement("p"),s=document.createElement("b");s.textContent=w.name+" got "+u.name;t.append(s,document.createTextNode(u.say));b.append(A.AV.el(w.av,"power","lg",w.name),t);document.body.append(b);setTimeout(()=>b.classList.add("out"),3800);setTimeout(()=>b.remove(),4300)}
/* ---------- what the phones are told ---------- */
function pub(){const c=all(),o={};A.people().forEach(p=>{const x=c[keyOf(p)];if(x)o[p.pid]={r:x.rank,x:x.xp,n:need(x.rank),g:x.got||0,u:x.up,o:x.due?x.offer:null}});return o}
const icon=u=>{const i=document.createElement("i");i.className="up-i";i.setAttribute("aria-hidden","true");i.textContent=u.icon||"★";return i};
function phone(v,s,pid,send){
  const x=(s.up||{})[pid];if(!x||s.phase!=="result"&&s.phase!=="lobby")return;const el=A.el;
  if(x.o&&x.o.length){const box=el("div",{class:"panel up-pick"},el("h3",{text:"Rank "+x.r+"! Pick an upgrade"}));
    x.o.map(def).filter(Boolean).forEach(u=>{const h=x.u[u.id]||0,b=el("button",{type:"button",class:"up-card",onclick:()=>{[...box.querySelectorAll("button")].forEach(q=>q.disabled=true);A.FX.play("power");A.FX.vibrate([30,40,60]);send({id:u.id})}},icon(u),el("span",null,el("b",{text:u.name+(h?" "+(h+1):"")}),el("small",{text:u.say})));box.append(b)});
    v.prepend(box);return}
  const mine=Object.keys(x.u).map(def).filter(Boolean),bar=el("div",{class:"up-bar"},el("i"));bar.firstChild.style.width=Math.min(100,x.x/x.n*100)+"%";
  v.append(el("div",{class:"panel up-panel"},el("h3",{text:"Your rank: "+x.r}),bar,el("p",{class:"sub",text:x.n-x.x+" XP to the next upgrade"+(s.phase==="result"&&x.g?". You just earned "+x.g+".":".")}),mine.length?el("ul",{class:"up-list"},...mine.map(u=>el("li",null,icon(u),el("span",null,el("b",{text:u.name+(x.u[u.id]>1?" "+x.u[u.id]:"")}),el("small",{text:u.say}))))):null));
}
const total=()=>Object.values(all()).reduce((n,x)=>n+Object.values(x.up||{}).reduce((a,b)=>a+b,0),0);
return {init(a){A=a},LIST,has,crew,earn,give,take,pub,phone,total,ready:()=>!!A};
})();
