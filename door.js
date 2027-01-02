/* The way out and the way in, on every screen.
   Out: the Home button at the top. When a scene, a practice screen or anything else lies over it, or the page is scrolled past it, a copy of it floats in the top corner (#dock).
   In:  the room button beside it shows the PIN all the time. It opens a sheet with the big PIN and the QR code, who is in the round and who isn't, and what to do about it.
   When somebody comes in while a round is on and has no seat, a small bar on the TV offers to let them in, or to start over with everybody (paint()).
   app.js does the work (seats, saving, going home); this file only shows it. Nothing here needs a word from a new game. */
window.GN_DOOR=(function(){
"use strict";
let A=null,sheet=null,dock=null,late=null,waved="",sure="",sureT=0,last="";
const $=id=>document.getElementById(id);
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=mk("button",c,x);b.type="button";b.onclick=f;return b};
const names=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const QR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/></svg>';
const HOME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5M6 10v10h12V10M10 20v-5.5h4V20"/></svg>';

/* ---------- the room button ---------- */
function face(b){
  const r=A.room();b.hidden=!r;if(!r)return;
  const t=r.code,off=!r.live,gone=r.tv&&r.out.length;
  if(b.dataset.t!==t){b.dataset.t=t;b.innerHTML=QR;b.append(mk("b","",t))}
  b.classList.toggle("warn",!!(off||gone));
  const say=(off?"Reconnecting. ":gone?names(r.out)+" dropped out. ":"")+"Room "+t.split("").join(" ")+": show the code and who's in";if(b.getAttribute("aria-label")!==say){b.setAttribute("aria-label",say);b.title="Room code and players"}
}

/* ---------- the floating copy ---------- */
const covered=b=>{const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!r.width||y<0||y>innerHeight)return true;const e=document.elementsFromPoint(x,y).find(n=>!(dock&&dock.contains(n)));return !!e&&!b.contains(e)};
function float(){
  const pick=document.querySelector(".pick"),trip=document.querySelector(".trip:not(.out)"),b=$("exitBtn"),home=!$("vHome").hidden;
  const need=!pick&&!document.querySelector("dialog[open],.trans.on")&&(home?!!trip:covered(b));
  if(!need){if(dock)dock.hidden=true;return}
  if(!dock){dock=mk("div");dock.id="dock";const r=btn("dock-room","",open),h=btn("dock-home","",()=>{A.home();float()});h.innerHTML=HOME;h.append(mk("span","","Home"));const f=btn("dock-fix","",()=>$("fixBtn").click());f.innerHTML=$("fixBtn").querySelector("svg").outerHTML;f.setAttribute("aria-label","Fix my controls");f.title="Fix my controls";dock.append(r,f,h)}
  const top=document.querySelector("dialog[open]")||document.body;if(dock.parentNode!==top)top.append(dock);
  dock.hidden=false;face(dock.firstChild);dock.children[1].hidden=$("fixBtn").hidden;if(home||!A.room()||!A.room().tv)dock.firstChild.hidden=true;
  const l=b.querySelector(".fs-label").textContent,s=dock.lastChild.lastChild;if(s.textContent!==l)s.textContent=l;dock.classList.toggle("asking",b.classList.contains("asking"));
}

/* ---------- the sheet ---------- */
/* a button that asks once more before it ends something for everybody */
function twice(c,x,ask,f){const b=btn(c,sure===x?ask:x,()=>{if(sure!==x){sure=x;clearTimeout(sureT);sureT=setTimeout(()=>{sure="";fill()},4000);return fill()}sure="";close();f()});b.dataset.k=x;return b}
function rows(r){
  const ul=mk("ul","room-who");
  r.who.forEach(p=>{const li=mk("li",p.s),f=A.face(p);if(f)li.append(f);li.append(mk("b","",p.name),mk("small","",{in:"Playing",here:"Here",cpu:"Computer player",out:"Dropped out. Scan or type the PIN to get back in",late:"Here, but not in this round",no:"Not in yet"}[p.s]));ul.append(li)});return ul;
}
function fill(){
  if(!sheet)return;const r=A.room();if(!r)return close();
  const box=sheet.querySelector(".room-side"),key=JSON.stringify([r.who,r.can,r.play,r.trip,r.live,sure]);if(key===last)return;last=key;
  const at=document.activeElement&&box.contains(document.activeElement)?document.activeElement.dataset.k:"";
  box.textContent="";const act=mk("div","room-act");
  if(r.tv){
    box.append(mk("h3","",r.play?"Who's in this round":"Who's here"),rows(r));
    const miss=r.who.some(p=>p.s==="late");
    if(miss&&r.can)act.append(btn("btn-big","Let them in now",()=>{close();A.letIn()}));
    if(r.play)act.append(btn("btn-felt","Fix everybody's controls",()=>{close();A.freshAll()}));
    if(r.play)act.append(twice(miss&&!r.can?"btn-big":"btn-felt","Start over with everybody","Tap again to start over",()=>A.again()));
    if(!r.trip)act.append(btn("btn-felt",r.play?r.old?"Change the game, replace the old save":"Save it and change the game":"Change the game",()=>{close();A.change()}));
    act.append(btn("btn-felt",r.play?"Save it and go home":"Go home",()=>{close();A.home()}));
  }else{
    box.append(mk("h3","","You're "+r.me),mk("p","room-say",r.live?"Somebody else needs to get in? Let them scan this.":"Looking for the big screen…"));
    act.append(btn(r.play?"btn-big":"btn-felt",r.play?"Fix my controls":"Reconnect this phone",()=>{close();A.again1()}));
    if(r.play)act.append(twice("btn-felt","Start over with everybody","Tap again: it starts over for all",()=>A.again()),twice("btn-felt","Save and stop the game","Tap again: it stops for all",()=>A.save()));
    act.append(btn("btn-felt","Go home",()=>{close();A.home(true)}));
  }
  box.append(act);if(at){const b=[...act.children].find(b=>b.dataset.k===at);if(b)b.focus()}
}
function open(){
  if(sheet||!A.room())return;last="";sure="";
  sheet=mk("dialog","room-sheet"+(A.room().tv?" tv":""));sheet.setAttribute("aria-label","Room code and players");
  const x=btn("room-x","",close);x.setAttribute("aria-label","Close");x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  sheet.append(x,A.card(),mk("div","room-side"));sheet.addEventListener("close",()=>{const s=sheet;sheet=null;if(s)s.remove()});sheet.onclick=e=>{if(e.target===sheet)close()};
  document.body.append(sheet);sheet.showModal();A.fx("pop");fill();x.focus();
}
function close(){if(sheet){const s=sheet;sheet=null;s.close();s.remove()}}

/* ---------- somebody came in without a seat ---------- */
function bar(){
  const r=A.room(),l=r&&r.tv&&r.play&&!r.busy&&!sheet&&!$("vHost").hidden?r.who.filter(p=>p.s==="late"):[],k=l.map(p=>p.pid).join()+"|"+(r&&r.round+"|"+r.can);
  if(!l.length||waved===k){if(late)late.remove();late=null;return}
  if(late&&late.dataset.k===k)return;if(late)late.remove();
  const n=names(l.map(p=>p.name)),one=l.length===1;late=mk("div","late-bar");late.dataset.k=k;late.setAttribute("role","status");
  late.append(mk("p","",n+(one?" is":" are")+" here, but this round started without "+"them."));
  if(r.can)late.append(btn("btn-big","Let "+(one?n:"them")+" in now",()=>{late.remove();late=null;A.letIn()}));
  late.append(btn(r.can?"btn-chalk":"btn-big","Start over with "+(l.length>2?"everybody":n),()=>{late.remove();late=null;A.again()}),btn("btn-chalk","Next round",()=>{waved=k;bar()}));
  document.body.append(late);A.fx("join");
}
function paint(){if(!A)return;face($("roomBtn"));float();bar();fill()}
return {init(a){A=a;$("roomBtn").onclick=open;setInterval(paint,300);paint()},open,close,paint};
})();
