/* The film camera: what makes a cutscene feel like cinema. saga.js (the season's scenes and decisions) and world.js (every other full-screen moment) use it.

   dress(box)              puts the light, the grain and the dark edges on a scene
   light(box, tone, right) the light of the room, crossfading from the last one. TONE below
   move(layers, name, ms)  a camera move. layers: {far, near}; the near one moves more, which is the depth. MOVE below
   whip(layers, dir)       the camera swings over to somebody
   shake(layers, k)        something big landed
   toneOf(shot, o), moveOf(shot, o)   what a story shot asks for, from its words, its sound and its mood (tone null: it stays as it was)
   beat(shot)              true when the picture should go black and quiet for a moment first
   cine(box, kind, ms)     all of it for a GN_CINE scene

   Only transform, translate and opacity move, so an old TV keeps up. Nothing flashes. Reduced motion: the light stays, the camera doesn't move. */
window.GN_FILM=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const mk=(c)=>{const d=document.createElement("div");d.className=c;d.setAttribute("aria-hidden","true");return d};
/* night: calm · gold: warmth, a win · wonder: something new · dream: time travel · cold: a loss · dread: they're watching · danger: right now */
const TONE=["night","gold","wonder","dream","cold","dread","danger"];

let tile=null;
function grain(){
  if(tile==null){try{const c=document.createElement("canvas");c.width=c.height=160;const g=c.getContext("2d"),d=g.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);tile=c.toDataURL("image/png")}catch(e){tile=""}}
  const e=mk("film-grain");if(tile)e.style.backgroundImage="url("+tile+")";return e;
}
function dress(box,before){const l=[mk("film-lights"),mk("film-edge"),grain()];l.forEach(e=>before?box.insertBefore(e,before):box.append(e));return box}
function light(box,tone,right){
  const h=box.querySelector(".film-lights");if(!h||!TONE.includes(tone))return;const k=tone+(right?" r":"");if(h._k===k)return;h._k=k;
  const old=[...h.children],n=mk("film-light t-"+k);if(tone==="gold"||tone==="wonder")n.append(mk("film-shaft"),mk("film-shaft"));h.append(n);
  old.forEach(o=>{o.classList.add("off");setTimeout(()=>o.remove(),900)});
}

/* [far, near]: where each layer starts and where it ends. Near never goes under 1, or the figures would lose their feet. */
const s=(k,x,y,r)=>"scale("+k+") translate("+(x||0)+"%,"+(y||0)+"%) rotate("+(r||0)+"deg)";
const MOVE={
  push:[[s(1.05),s(1.19)],[s(1),s(1.1)]],
  creep:[[s(1.04),s(1.1)],[s(1),s(1.05)]],
  pull:[[s(1.26),s(1.05)],[s(1.14),s(1)]],
  left:[[s(1.14,4),s(1.14,-4)],[s(1.05,2),s(1.05,-2)]],
  right:[[s(1.14,-4),s(1.14,4)],[s(1.05,-2),s(1.05,2)]],
  crane:[[s(1.18,0,-6),s(1.12,0,3)],[s(1.1,0,7),s(1.02,0,0)]],
  dutch:[[s(1.14,0,0,0),s(1.26,0,0,-3.4)],[s(1.02,0,0,0),s(1.12,0,0,-2.2)]],
  crash:[[s(1.02),[.09,s(1.24)],s(1.31)],[s(1),[.09,s(1.15)],s(1.2)]],
  hand:[[s(1.1),[.2,s(1.12,.5,-.4,.3)],[.42,s(1.13,-.5,.3,-.35)],[.66,s(1.15,.4,.4,.25)],s(1.16,-.2,-.2)],[s(1.02),[.2,s(1.03,-.4,.3,.25)],[.42,s(1.04,.5,0,-.3)],[.66,s(1.05,-.3,.4,.2)],s(1.06)]],
  still:[[s(1.06),s(1.06)],[s(1),s(1)]]
};
const frames=l=>l.map(x=>Array.isArray(x)?{offset:x[0],transform:x[1]}:{transform:x});
const go=(e,k,o)=>{if(!e||!e.animate)return null;try{return e.animate(k,o)}catch(x){return null}};
function move(L,name,ms){
  const m=MOVE[name]||MOVE.push;
  if(reduce)return;["far","near"].forEach((n,i)=>{const e=L[n];if(!e)return;if(e._cam)e._cam.cancel();
    e._cam=go(e,frames(m[i]),{duration:ms+1600,fill:"both",easing:name==="crash"?"ease-out":name==="hand"?"linear":"cubic-bezier(.3,0,.35,1)"})});
}
function whip(L,dir){if(reduce)return;const d=dir<0?-1:1;
  go(L.far,[{translate:d*9+"% 0"},{translate:"0 0"}],{duration:420,easing:"cubic-bezier(.1,.8,.2,1)"});
  go(L.near,[{translate:d*34+"% 0",opacity:.2},{translate:"0 0",opacity:1}],{duration:380,easing:"cubic-bezier(.1,.85,.2,1)"})}
function shake(L,k){if(reduce)return;k=k||1;const a=[[0,0],[-1.1,.8],[.9,-.7],[-.7,-.5],[.5,.4],[-.25,.2],[0,0]].map(([x,y])=>({translate:(x*k)+"vh "+(y*k)+"vh"}));[L.far,L.near,L.words].forEach(e=>go(e,a,{duration:520,easing:"linear"}))}

/* ---------- reading a story shot ---------- */
const CUE={danger:"danger",tear:"danger",wrong:"danger",lose:"cold",bad:"cold",nobody:"dread",chair:"dread",watch:"dread",stamp:"dread",hang:"dread",reward:"gold",win:"gold",good:"gold",item:"gold",end:"gold",reveal:"wonder",quest:"wonder",question:"wonder",dial:"dream",jump:"dream",back:"dream",rewind:"dream"};
const MOOD={worry:"cold",shock:"danger",smile:"gold",win:"gold",lose:"cold"},ACT={h:"gold",n:"danger",b:"wonder",k:"gold"};
function toneOf(x,o){return x.tone||(o&&o.room?"dread":x.who==="chair"?"dread":CUE[x.cue]||ACT[x.act]||MOOD[x.mood]||(x.who==="blip"||x.who==="morpheus"?"wonder":null)||null)}
let n=0;
function moveOf(x,o){
  if(x.move)return x.move;const t=String(x.text||x.title||""),loud=/!/.test(t);n++;
  if(o.room||x.who==="chair")return "creep";
  if(x.k==="title")return ["danger","tear"].includes(x.cue)?"crash":["jump","rewind"].includes(x.cue)?"push":["reward","win","item"].includes(x.cue)?"crane":"pull";
  if(x.k==="say")return x.text==="…"?"still":loud?"crash":o.last?"creep":["push","left","push","right"][n%4];
  if(x.act==="n"||x.cue==="danger")return "hand";if(x.mood==="shock"||x.cue==="tear"||x.cue==="watch")return "dutch";
  if(x.act==="h"||x.cue==="win"||x.cue==="reward")return "crane";
  return o.first?"pull":x.mood==="worry"?"creep":["left","push","right","crane"][n%4];
}
const beat=x=>x.beat!=null?x.beat:x.k==="title"&&["danger","reveal"].includes(x.cue)||["tear","chair"].includes(x.cue);

/* ---------- every other full-screen moment ---------- */
function cine(box,kind,ms){
  const mid=box.querySelector(".cine-mid"),far=box.querySelector(".cine-world")||box.querySelector(".boot-ship"),cast=box.querySelector(".cine-cast"),stage=box.querySelector(".leg-stage"),words=box.querySelector(".cine-words");
  if(kind==="act")return;                                                    // over a running game: the game stays in view
  const tone=box.classList.contains("t-gotaway")?"dread":{win:"gold",reward:"gold",power:"gold",lose:"cold",reveal:"dread",intro:"wonder",boot:"wonder",warp:"dream",leg:"night"}[kind]||"night";
  dress(box,mid);light(box,box.dataset.tone||tone,Math.random()<.5);if(reduce)return;
  if(stage){                                                                  // the trip: a wide shot, then a cut to a close one
    const lead=stage.querySelector(".leg-tv")||stage.querySelector(".leg-p,.leg-ship"),is=c=>lead&&lead.classList.contains(c),at=.42,num=(v,d)=>{const q=parseFloat(v);return isNaN(q)?d:q},W=innerWidth,H=innerHeight;
    /* where the face is, in percent of the picture, and a frame around it that never shows the edge of the set */
    const h=lead?num(lead.style.height,50):50,x=!lead||is("leg-ship")?50:is("leg-tv")?num(lead.style.left,50):num(lead.style.left,40)+h/(is("hop")?2:4)*H/W,y=!lead||is("leg-ship")?30:is("leg-tv")?52:100-num(lead.style.bottom,17)-h*(is("hop")?.45:.84);
    const frame=k=>"translate("+Math.max(100-100*k,Math.min(0,50-k*x))+"%,"+Math.max(100-100*k,Math.min(0,33-k*y))+"%) scale("+k+")",near=is("hop")?1.4:is("leg-ship")?1.26:is("leg-tv")?1.3:1.8;
    const cut=[{transform:frame(1.14),offset:0},{transform:frame(1.02),offset:at,easing:"steps(1,end)"},{transform:frame(near),offset:at+.0005},{transform:frame(near*1.08),offset:1}];
    stage.style.transformOrigin="0 0";
    if(!stage.querySelector(".leg-dash,.leg-snap,.leg-vs,.leg-nine"))go(stage,cut,{duration:ms+400,fill:"both"});
    else{stage.style.transformOrigin="50% 40%";go(stage,[{transform:"scale(1)"},{transform:"scale(1.14)"}],{duration:ms+400,fill:"both",easing:"ease-in-out"});return 0}
    return at*(ms+400);
  }
  const L={far:null,near:cast,words};
  if(cast)go(cast,kind==="lose"?[{transform:"scale(1.16)"},{transform:"scale(1)"}]:kind==="win"?[{transform:"translateY(9%) scale(.94)"},{transform:"scale(1.1)"}]:[{transform:"scale(.96)"},{transform:"scale(1.1)"}],{duration:ms+600,fill:"both",easing:"cubic-bezier(.3,0,.35,1)"});
  const hit={reveal:1750,win:900,power:240}[kind];
  if(hit)setTimeout(()=>{if(!box.isConnected)return;shake(L,kind==="reveal"?1.5:1);if(kind==="reveal")light(box,box.classList.contains("t-gotaway")?"cold":"danger")},hit);
}
return {dress,light,move,whip,shake,toneOf,moveOf,beat,cine,TONE,MOVES:Object.keys(MOVE)};
})();
