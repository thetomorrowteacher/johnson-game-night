/* Taps you can feel, on phones.
   Android: every button press gives a short buzz, unless the game already gave its own (GN_FX.vibrate).
   iPhone: Safari has no vibration at all. The one thing it does have is the small tick of its own on and off switch, and only under a real finger (iOS 18 and later).
   So every ordinary button gets an invisible switch laid over it. A tap flips it, and still reaches the button like before.
   Nothing that happens in a game can make an iPhone buzz, so games show a flash and play a sound instead (see games/runback.js).
   The game pads don't get a switch: they need every touch for steering. Loaded after fx.js. The TV and iPads do nothing here. */
window.GN_HAPTICS=(function(){
"use strict";
const FX=window.GN_FX,ios=/iPhone|iPod/.test(navigator.userAgent),can=!!navigator.vibrate,tv=()=>document.body.classList.contains("tv");
const PRESS="button,[role=button],summary,select,input[type=checkbox],input[type=radio],input[type=submit]";
if(can&&!ios&&matchMedia("(pointer: coarse)").matches)addEventListener("click",e=>{
  const b=e.target&&e.target.closest&&e.target.closest(PRESS);if(!b||b.disabled||tv())return;
  setTimeout(()=>{if(performance.now()-FX.buzzedAt()>90)FX.vibrate(10)},0);
});
/* buttons that send a form keep to themselves: the switch would swallow the sending */
const wants=b=>!b.dataset.tick&&!(b.form&&b.type!=="button")&&!b.closest(".rb-pad,.sr-pad,.tv");
function lay(b){
  if(!wants(b))return;b.dataset.tick="1";const l=document.createElement("label"),i=document.createElement("input");
  l.className="hp-tick";l.setAttribute("aria-hidden","true");i.type="checkbox";i.setAttribute("switch","");i.tabIndex=-1;i.addEventListener("click",e=>e.stopPropagation());i.addEventListener("change",e=>e.stopPropagation());
  l.append(i);b.append(l);if(getComputedStyle(b).position==="static")b.style.position="relative";
}
function sweep(root){if(tv()||!root.querySelectorAll)return;if(root.matches&&root.matches("button"))lay(root);root.querySelectorAll("button").forEach(b=>{if(b.dataset.tick&&!b.querySelector(":scope>.hp-tick"))delete b.dataset.tick;lay(b)})}
if(ios&&!can){
  const go=()=>{sweep(document.body);new MutationObserver(l=>{const s=new Set();l.forEach(m=>{const b=m.target.nodeType===1&&m.target.closest("button");if(b)s.add(b);m.addedNodes.forEach(n=>{if(n.nodeType===1&&!n.classList.contains("hp-tick"))s.add(n)})});s.forEach(n=>{if(!n.isConnected)return;if(n.dataset&&n.dataset.tick&&!n.querySelector(":scope>.hp-tick"))delete n.dataset.tick;sweep(n)})}).observe(document.body,{childList:true,subtree:true})};
  if(document.body)go();else addEventListener("DOMContentLoaded",go);
}
return {ios:ios&&!can,can};
})();
