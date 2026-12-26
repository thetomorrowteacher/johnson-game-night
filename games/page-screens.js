/* Same Page: whose picture goes where on the TV. Two crews can have one picture each, or two each, so four people get their own.
   The TV and every phone can move them: pick a shape, then drag one picture onto another, or tap one and then the other.
   What gets saved is small: {mode, split, slots}. mode is the shape, split is 2 or 4, slots is the order the pictures sit in. */
window.GN_PAGESCREENS=(function(){
"use strict";
const MODES=[["row","Side by side"],["grid","Two by two"],["stack","Stacked"],["big","One big"]];
/* the pictures there are: "0a" is the first of the left crew's, "1b" the second of the right crew's. Real people come before computers */
function panes(order,crew,bot,split){return [0,1].flatMap(c=>{const l=order.filter(p=>crew[p]===c),ppl=l.filter(p=>!bot(p)),cp=l.filter(bot),all=ppl.concat(cp);if(split!==4||all.length<2)return [{id:c+"a",crew:c,who:all}];
  const a=[],b=[];if(ppl.length===1){a.push(ppl[0]);b.push(...cp)}else all.forEach((p,i)=>(i%2?b:a).push(p));return [{id:c+"a",crew:c,who:a},{id:c+"b",crew:c,who:b}]})}
const most=(order,crew)=>[0,1].some(c=>order.filter(p=>crew[p]===c).length>1);
const sort=(l,slots)=>l.slice().sort((a,b)=>{const q=p=>{const i=(slots||[]).indexOf(p.id);return i<0?50+l.indexOf(p):i};return q(a)-q(b)});
/* where each one sits, as parts of the whole: left, top, width, height */
function rects(n,mode){if(n<2)return [[0,0,1,1]];if(mode==="stack")return Array.from({length:n},(_,i)=>[0,i/n,1,1/n]);
  if(mode==="big")return [[0,0,.66,1],...Array.from({length:n-1},(_,i)=>[.66,i/(n-1),.34,1/(n-1)])];if(mode==="grid"&&n>2)return n===3?[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,1,.5]]:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]];
  return Array.from({length:n},(_,i)=>[i/n,0,1/n,1])}
const clean=(s,d)=>{s=s&&typeof s==="object"?s:{};return {mode:MODES.some(m=>m[0]===s.mode)?s.mode:d&&d.mode||"row",split:s.split===2||s.split===4?s.split:d&&d.split||2,slots:Array.isArray(s.slots)?s.slots.filter(q=>/^[01][ab]$/.test(q)).slice(0,4):[]}};
/* the panel. o: {el, get():{mode,split,slots}, set(s), panes(split), can4, name(p), col(p), crew:[{name,c}], done()} */
function panel(o){
  const el=o.el,map=el("div",{class:"sp-map4",role:"group","aria-label":"Where each picture sits"}),shapes=el("div",{class:"sp-shapes",role:"group","aria-label":"Shape"}),many=el("div",{class:"sp-shapes",role:"group","aria-label":"How many"}),tip=el("p",{"aria-live":"polite"});let held=null;
  const box=el("div",{class:"sp-arr",role:"dialog","aria-label":"Screens"},el("h3",{text:"Screens"}),many,shapes,map,tip,el("button",{type:"button",class:"sp-done",text:"Done",onclick:()=>o.done()}));
  const icon=(n,m)=>{const i=el("i",{"aria-hidden":"true"});rects(n,m).forEach(r=>{const u=el("u");u.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;i.append(u)});return i};
  function swap(a,b){const s=o.get(),l=sort(o.panes(s.split),s.slots).map(p=>p.id),i=l.indexOf(a),j=l.indexOf(b);if(i<0||j<0||i===j)return;l[i]=b;l[j]=a;held=null;o.set(Object.assign({},s,{slots:l}));paint();const t=map.querySelector(`[data-id="${a}"]`);if(t)t.focus({preventScroll:true})}
  function paint(){
    const s=o.get(),l=sort(o.panes(s.split),s.slots),R=rects(l.length,s.mode);many.hidden=!o.can4();
    many.replaceChildren(...[[2,"One for each crew"],[4,"Up to four"]].map(([n,t])=>el("button",{type:"button","aria-pressed":String(s.split===n),onclick:()=>{held=null;o.set(Object.assign({},s,{split:n}));paint()}},icon(n,"row"),t)));
    shapes.replaceChildren(...MODES.filter(m=>l.length>2||m[0]!=="grid").map(([m,t])=>el("button",{type:"button","aria-pressed":String(s.mode===m||l.length<3&&s.mode==="grid"&&m==="row"),onclick:()=>{held=null;o.set(Object.assign({},s,{mode:m}));paint()}},icon(l.length,m),t)));
    map.replaceChildren(...l.map((p,i)=>{const r=R[i],ppl=p.who.map(o.name),b=el("button",{type:"button","data-id":p.id,"aria-pressed":String(held===p.id)},el("b",{text:ppl.slice(0,2).join(" and ")+(ppl.length>2?" +"+(ppl.length-2):"")}),el("small",{text:o.crew[p.crew].name}));
      b.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%;--c:${o.crew[p.crew].c};--p:${o.col(p.who[0])}`;drag(b,p.id);return b}));
    tip.textContent=held?"Now tap where it should go.":"Drag a picture onto another one to trade places, or tap one and then the other."}
  function drag(b,id){let sx=0,sy=0,pid=null,moved=false;
    b.addEventListener("pointerdown",e=>{e.preventDefault();b.focus({preventScroll:true});pid=e.pointerId;sx=e.clientX;sy=e.clientY;moved=false;try{b.setPointerCapture(pid)}catch(_){}});
    const under=e=>{const t=document.elementsFromPoint(e.clientX,e.clientY).find(n=>n!==b&&!b.contains(n)&&n.closest&&n.closest(".sp-map4 button")&&n.closest(".sp-map4")===map&&n.closest("button")!==b);return t&&t.closest("button")};
    b.addEventListener("pointermove",e=>{if(e.pointerId!==pid)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;b.classList.add("lift");b.style.transform=`translate(${dx}px,${dy}px)`;const t=under(e);map.querySelectorAll(".over").forEach(n=>n.classList.remove("over"));if(t)t.classList.add("over")});
    b.addEventListener("pointerup",e=>{if(e.pointerId!==pid)return;pid=null;if(!moved){pick(id);return}const t=under(e);b.classList.remove("lift");b.style.transform="";if(t)swap(id,t.dataset.id);else paint()});
    b.addEventListener("pointercancel",()=>{pid=null;held=null;paint()});b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();pick(id)}})}
  function pick(id){if(held&&held!==id)return swap(held,id);held=held===id?null:id;paint();const t=map.querySelector(`[data-id="${id}"]`);if(t)t.focus({preventScroll:true})}
  box.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();o.done()}else e.stopPropagation()});
  box.paint=()=>{if(!map.querySelector(".lift"))paint()};paint();return box}
return {panes,most,sort,rects,clean,panel,MODES};
})();
