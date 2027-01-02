/* Keeps the controls on a phone honest.
   A stick or a button remembers which finger is on it, and lets go when that finger comes up. But when the screen changes under a thumb (somebody comes back into the round, a new stage,
   a call coming in), the finger comes up over something else, and the control never hears about it: it waits for a finger that is long gone and ignores every new one.
   So this file follows every finger by itself. A control that missed its "up" gets a pointercancel, the same thing a browser sends when it takes a touch away.
   Nothing here needs a word from a game: any control that listens to pointercancel is covered. letGo() lets go of everything, for the Fix controls button. */
window.GN_STEADY=(function(){
"use strict";
const on=new Map();let mine=false;
function free(id){
  const q=on.get(id);if(!q)return;on.delete(id);
  const e=new PointerEvent("pointercancel",{pointerId:id,pointerType:q.type,bubbles:true,cancelable:false});mine=true;try{q.at.dispatchEvent(e)}finally{mine=false}
}
const letGo=()=>[...on.keys()].forEach(free);
addEventListener("pointerdown",e=>{
  /* the first finger of a new touch: whatever is still held from before is a ghost */
  if(e.isPrimary)[...on].forEach(([id,q])=>{if(q.type===e.pointerType)free(id)});else free(e.pointerId);
  if(e.target&&e.target.dispatchEvent)on.set(e.pointerId,{at:e.target,type:e.pointerType,cap:false});
},true);
/* cap: the control holds on to the finger, so the "up" must come to it. One that doesn't hold on may end somewhere else on purpose, like a card dropped on a pile */
addEventListener("gotpointercapture",e=>{const q=on.get(e.pointerId);if(q){q.at=e.target;q.cap=true}},true);
addEventListener("lostpointercapture",e=>{const q=on.get(e.pointerId);if(!q)return;if(e.target===q.at&&q.at.isConnected)q.cap=false;else if(q.cap)free(e.pointerId)},true);
const up=e=>{if(mine)return;const q=on.get(e.pointerId);if(!q)return;if(q.cap?e.composedPath().includes(q.at):q.at.isConnected)on.delete(e.pointerId);else free(e.pointerId)};
["pointerup","pointercancel"].forEach(k=>addEventListener(k,up,true));
addEventListener("blur",letGo);addEventListener("pagehide",letGo);document.addEventListener("visibilitychange",()=>{if(document.hidden)letGo()});
return {letGo,held:()=>on.size};
})();
