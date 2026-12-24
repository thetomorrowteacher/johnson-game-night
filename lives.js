/* Three chances in the games where people play against each other.
   Every player (or every team) starts with three. What costs one depends on the game: a missed bid, a lost duel, a slow climb.
   When somebody runs out, the game ends, and whoever has the most chances left wins.
   Games the whole crew wins or loses together keep one shared count instead (H.run.hearts, see tourney.js).

   A game keeps the list in H.ext.ch (one game, many turns) or tourney.js keeps it in H.run.ch (one hand after another):
     ch = {max, u:[{id, name, pids, h}], last:[ids]}      h: chances left      last: who lost one just now
   The TV board and the line on each phone are drawn by tourney.js, so a game only has to say who loses. */
window.GN_LIVES=(function(){
"use strict";
const MAX=3;
const on=c=>!c||c.chances!=="off";
const make=(units,max)=>({max:max||MAX,u:units.map(u=>({id:u.id,name:u.name,pids:u.pids||[u.id],h:max||MAX})),last:[]});
const of=(ch,id)=>ch?ch.u.find(u=>u.id===id):null;
const left=(ch,id)=>{const u=of(ch,id);return u?u.h:0};
/* takes a chance from each id; returns the ids that lost one */
function lose(ch,ids){if(!ch)return [];ch.last=[];ids.forEach(id=>{const u=of(ch,id);if(u&&u.h>0){u.h--;ch.last.push(id)}});return ch.last}
const out=ch=>ch?ch.u.filter(u=>u.h<1).map(u=>u.id):[];
/* Who loses one when a round has places: the bottom half. score: {id: number}, higher is better, null means "didn't make it" and always costs one.
   A tie with the last safe place is safe too, so a whole room that ties loses nothing. The game is over in five rounds or fewer unless people tie. */
function half(score){
  const ids=Object.keys(score),ok=ids.filter(i=>score[i]!=null).sort((a,b)=>score[b]-score[a]);
  const keep=ids.length<2?1:Math.floor(ids.length/2),cut=ok.length?score[ok[Math.min(keep,ok.length)-1]]:null;
  return ids.filter(i=>score[i]==null||score[i]<cut);
}
/* most chances first; then(a,b) settles a tie */
const best=(ch,ids,then)=>ids.slice().sort((a,b)=>left(ch,b)-left(ch,a)||(then?then(a,b):0));
const names=l=>l.length<2?l[0]||"":l.slice(0,-1).join(", ")+" and "+l[l.length-1];
/* one line for the TV and the phones about what just happened */
function said(ch){
  if(!ch)return "";const nm=ids=>{const l=ids.map(i=>of(ch,i).name);return l.length>4?l.length+" players":names(l)},o=out(ch);
  if(o.length)return nm(o)+(o.length>1?" are":" is")+" out of chances.";
  return ch.last.length?nm(ch.last)+(ch.last.length>1?" lose a chance.":" loses a chance."):"Nobody lost a chance.";
}
const row=(box,c,set,segRow,say)=>box.append(segRow("How it ends",[["on","Three chances"],["off","The usual way"]],c.chances==="off"?"off":"on",set("chances"),c.chances==="off"?"No chances, just the game.":say));
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function pips(n,m){const s=mk("span","hearts");s.setAttribute("role","img");s.setAttribute("aria-label",n+" of "+m+" chances left");for(let i=0;i<m;i++)s.append(mk("i",i<n?"":"gone"));return s}
const pub=ch=>ch?{m:ch.max,u:ch.u.map(u=>[u.name,u.h,u.pids,ch.last.includes(u.id)?1:0])}:null;
function board(ch){
  const b=mk("div","panel gl-board"),l=ch.u.slice().sort((a,b)=>b.h-a.h);b.append(mk("h3","","Chances"));const ul=mk("ul");
  l.slice(0,12).forEach(u=>{const li=mk("li",(u.h<1?"out":"")+(ch.last.includes(u.id)?" lost":""));li.append(mk("span","",u.name),pips(u.h,ch.max));ul.append(li)});
  b.append(ul);if(l.length>12)b.append(mk("p","sub","and "+(l.length-12)+" more"));return b;
}
/* the same in one line at the top of the TV, for the screens where the players' own stage fills everything */
function strip(ch){
  const b=mk("div","gl-strip"),chip=(t,h,c)=>{const s=mk("span",c);s.append(mk("b","",t),pips(h,ch.max));b.append(s)};
  if(ch.u.length<=6)ch.u.forEach(u=>chip(u.name,u.h,(u.h<1?"out":"")+(ch.last.includes(u.id)?" lost":"")));
  else for(let h=ch.max;h>=0;h--){const n=ch.u.filter(u=>u.h===h).length;if(n)chip(n+(n>1?" players":" player"),h,h?"":"out")}
  return b;
}
/* p is what pub() made; pid is the phone's own player */
function mine(p,pid){const u=p&&p.u.find(x=>x[2].includes(pid));if(!u)return null;const r=mk("div","gl-mine"+(u[3]?" lost":""));r.append(mk("b","",u[2].length>1?u[0]:"Your chances"),pips(u[1],p.m));return r}
return {MAX,on,make,of,left,lose,out,half,best,said,row,pub,board,strip,mine};
})();
