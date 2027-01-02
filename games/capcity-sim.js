/* The rules of Cap City, without a screen, so tools/capcity-check.js can play them.
     GN_CAPSIM.ALL, get(id)          every question: {id, pack, q, a:[right, wrong, wrong], why}
     GN_CAPSIM.need(voters)          how many people a made-up answer has to fool: half of them
     GN_CAPSIM.turns(people, each)   how many times somebody takes the chair in a game
     GN_CAPSIM.seat(ids, sat, reads, bot)   who takes the chair next: whoever had it least, then the best at reading people
     GN_CAPSIM.settle(t)             t = {chair, voters, votes:{id: true for "No cap"}, right, mult}: {ok, believed, need, up:{id: floors}}
     GN_CAPSIM.points(floors)        {id: points for the night} */
window.GN_CAPSIM=(function(){
"use strict";
const ALL=[];
window.GN_CAP.packs.forEach(p=>p.q.trim().split("\n").forEach((l,i)=>{const [q,a,why]=l.split(" | ");ALL.push({id:p.id+i,pack:p.id,q,a:(a||"").split(" / "),why})}));
const by={};ALL.forEach(q=>by[q.id]=q);
const CHAIR=3,MAX=12;
const need=n=>Math.max(1,Math.ceil(n/2));
const turns=(n,each)=>n>=MAX?MAX:n*Math.max(1,Math.min(each,Math.floor(MAX/n)));
function seat(ids,sat,reads,bot){
  const r=new Map(ids.map(id=>[id,Math.random()]));
  return ids.slice().sort((a,b)=>(sat[a]||0)-(sat[b]||0)||(bot(a)-bot(b))||(reads[b]||0)-(reads[a]||0)||r.get(a)-r.get(b))[0];
}
/* somebody who didn't vote believed it, but gets nothing for it */
function settle(t){
  const believed=t.voters.filter(id=>t.votes[id]!==false),n=need(t.voters.length),ok=t.right||believed.length>=n,up={};
  if(ok)up[t.chair]=CHAIR*t.mult;
  t.voters.forEach(id=>{if(t.votes[id]===t.right)up[id]=t.mult});
  return {ok,believed,need:n,up};
}
function points(f){
  const tall=[...new Set(Object.values(f))].sort((a,b)=>b-a);
  return Object.fromEntries(Object.entries(f).map(([id,n])=>[id,n?[5,3,2][tall.indexOf(n)]||1:0]));
}
return {ALL,get:id=>by[id],need,turns,seat,settle,points,CHAIR,MAX};
})();
