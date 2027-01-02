/* Frontin': the parts without a screen. Used by games/front.js and tools/front-check.js. */
(function(){
"use strict";
const F=window.GN_FRONT;
F.MAX=12;      /* pages at one table. Anybody past that has no page, but gives hearts and guesses like everybody else */
F.GUESSES=5;   /* pages one phone has to guess */
/* clean up what somebody typed and hold it against the rule of the floor: {t} is fine, {no} says why it isn't */
F.fix=(rule,raw)=>{
  const t=String(raw||"").replace(/\s+/g," ").trim().slice(0,rule==="emoji"?40:60);
  if(!t)return {t,no:"Write something first."};
  if(rule==="three"&&t.split(" ").length>3)return {t,no:"Three words at most on this floor."};
  if(rule==="emoji"&&(!/\p{Extended_Pictographic}/u.test(t)||/[\p{L}\p{N}]/u.test(t)))return {t,no:"Only emojis on this floor. No words."};
  return {t};
};
/* The pages stand in one ring that everybody can see. A phone starts after its own page, and somebody without a page starts where the last one stopped (fan: 0, 1, 2…).
   So every phone works out its own list, and the list itself, which would give away the page that is missing from it, is never sent. */
F.turn=(ring,mine,fan)=>{
  const n=ring.length,me=ring.indexOf(mine),k=Math.min(F.GUESSES,me>=0?n-1:n),from=me>=0?me+1:(fan||0)*k;
  return Array.from({length:k},(_,i)=>ring[(from+i)%n]);
};
})();
