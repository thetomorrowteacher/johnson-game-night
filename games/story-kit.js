/* What the four story games share (court.js, heist.js, rush.js, chairs.js): the three chances, the big camera shots of people, and the clocks.
     GN_KIT.shot(pid, mood, "med"|"close", caption)   somebody from the waist up, or just the face, framed like a film. {av,name} works too
     GN_KIT.hearts(n, max)   GN_KIT.lives(), full()   the chances left for this game (tourney.js carries them from level to level), and a full set: 3 plus Extra Hearts
     GN_KIT.clock(x)         a clock for a phone that runs on the TV's time (x.snap and x.endsAt)
     GN_KIT.tvClock(id, x, onSecond)                  the same on the TV, called from a game's tick() */
window.GN_KIT=(function(){
"use strict";
let K=null;
const init=core=>{K=core};
const perk=id=>K.mode==="host"&&window.GN_UP&&GN_UP.ready()?GN_UP.crew(id):0;
const has=(pid,id)=>K.mode==="host"&&window.GN_UP&&GN_UP.ready()?GN_UP.has(pid,id):0;
const full=()=>3+Math.min(2,perk("heart")),lives=()=>window.GN_TOUR?GN_TOUR.left(K.H.game):full();
const hearts=(n,m)=>K.el("span",{class:"so-lives",role:"img","aria-label":n+" of "+m+" chances left"},...Array.from({length:m},(_,i)=>K.el("i",{class:i<n?"on":"",text:"♥"})));
const NUM=["No","One","Two","Three","Four","Five"];
const left=n=>(NUM[n]||n)+(n===1?" chance":" chances")+" left";
const list=a=>a.length<3?a.join(" and "):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function shot(who,mood,size,cap){
  const a=typeof who==="string"?null:who,p=a?K.avEl(a.av,mood,size==="close"?"":"full",a.name):K.pic(who,mood,size==="close"?"":"full");
  return K.el("figure",{class:"gk-shot "+(size||"med")},p||"",cap?K.el("figcaption",{text:cap}):null);
}
let seen={};
function tvNow(x){if(!x||!x.snap)return Date.now();if(!(x.snap in seen))seen={[x.snap]:Date.now()};return x.snap+(Date.now()-seen[x.snap])}
function clock(x,hurry){
  const t=K.el("div",{class:"timer"}),upd=()=>{const l=(x.endsAt-tvNow(x))/1000;t.textContent=K.fmt(Math.max(0,l));t.classList.toggle("hurry",l>0&&l<=(hurry||10))};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},300);return t;
}
function tvClock(id,x,hurry){
  const l=(x.endsAt-Date.now())/1000,t=document.getElementById(id),h=hurry||10,s=Math.ceil(l);
  if(t){t.textContent=K.fmt(Math.max(0,l));t.classList.toggle("hurry",l<=h)}
  if(s!==x.lastSec){x.lastSec=s;if(s>0&&s<=3)K.ANN.count(s);else if(s>0&&s<=h)K.FX.play("tick")}
  return l;
}
/* phones that are connected, and computer players, who always are */
function here(){const on=new Set(K.phones().map(p=>p.pid)),all=K.H.roster.filter(r=>r.cpu||on.has(r.pid)).map(r=>r.pid);return all.length?all:K.H.roster.map(r=>r.pid)}
/* first time tonight: a longer opening */
function first(id){const b=K.H.beenTo=K.H.beenTo||{},f=!b[id];b[id]=1;return f}
const rec=(n,o,small)=>{if(!(K.FX.rec&&K.FX.rec(n,o)))K.FX.play(small||"pop")};
const lesson=id=>window.GN_LEAGUE&&GN_LEAGUE.lesson?GN_LEAGUE.lesson(id,K.H.round):null;
const tiny=(s,fn)=>setTimeout(()=>{if(K.P&&K.P.state===s)fn()},400);
/* a random source that always gives the same answers for the same seed */
function rng(seed){let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
return {init,perk,has,lives,full,hearts,left,list,shot,tvNow,clock,tvClock,here,first,rec,lesson,tiny,rng};
})();
