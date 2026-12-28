/* Reads a chapter of saga-book.js on the TV as a graphic novel: real pages, drawn by keep-comic.js. The page fills up one panel at a time while the
   narrator reads it, the camera goes along from panel to panel, then it steps back to show the whole page, and the page turns.
     read(pages, o)   shows pages, one after the other; the last one stays on the screen. Resolves when it is done or skipped
                      o: {cast, voice(panel)->file or null, on()->is there sound, ms(text)->reading time, tone(panel,i,n), cue(panel), title}
     ask(on)          makes room under the page for a decision, or takes it back
     tell(src)        the narrator says one more line, over the page that is there
     skip(all)        the next panel, or everything · close() puts the book away · is() is it out?
   Everything moves on one clock (requestAnimationFrame), and stands still for somebody who asked for less motion. */
window.GN_SAGA_NOVEL=(function(){
"use strict";
const W=1920,H=1080,still=matchMedia("(prefers-reduced-motion: reduce)").matches,NS="http://www.w3.org/2000/svg";
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
let box=null,deck=null,live=null,sheet=null,up=0,raf=0,voice=null,pass=null,nth=0,run=0;
/* The pace of a comic book, in milliseconds: look at the picture before anybody talks (a little longer on the first one of a page), a breath after every
   line, and time with the whole page before it turns, more when more is on it. The last page before a decision or a game rests too. */
const BREATH={look:750,first:500,after:850,page:1300,each:350,last:1500};
const cam={x:W/2,y:H/2,s:0,from:null,to:null,t0:0,ms:0,drift:0},tweens=new Set();

/* ---------- the clock ---------- */
function frame(now){
  if(!box)return;raf=requestAnimationFrame(frame);
  tweens.forEach(t=>{if(t.t0==null)t.t0=now;const x=Math.min(1,(now-t.t0)/t.ms);t.f(ease(x));if(x>=1){tweens.delete(t);t.ok()}});
  if(cam.to){if(cam.t0==null)cam.t0=now;const x=Math.min(1,(now-cam.t0)/cam.ms),e=ease(x),a=cam.from,b=cam.to;["x","y","s"].forEach(k=>cam[k]=a[k]+(b[k]-a[k])*e);
    /* it never stops completely: a slow push in while somebody reads */
    if(cam.drift&&!still)cam.s*=1+.035*Math.min(1,(now-cam.t0)/9000)}
  place();
}
function tween(ms,f){if(still||!box){f(1);return Promise.resolve()}return new Promise(ok=>tweens.add({ms,f,ok,t0:null}))}
const room=()=>innerHeight*(1-.4*up);
function place(){if(deck&&cam.s)deck.style.transform="translate("+(innerWidth/2-cam.x*cam.s).toFixed(2)+"px,"+(room()/2-cam.y*cam.s).toFixed(2)+"px) scale("+cam.s.toFixed(5)+")"}
const whole=()=>({x:W/2,y:H/2,s:Math.min(innerWidth*.98/W,innerHeight*(1-.4*up)*.97/H)});
function on(q){if(!q)return whole();const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);return {x:(a+b)/2,y:(c+d)/2,s:Math.min(innerWidth*.95/(b-a),room()*.93/(d-c),whole().s*1.85)}}
function go(q,ms,drift){cam.from={x:cam.x,y:cam.y,s:cam.s};cam.to=on(q);cam.at=q;cam.t0=null;cam.ms=still||!cam.s?1:ms;cam.drift=drift;if(!cam.s)cam.from=Object.assign({},cam.to)}
addEventListener("resize",()=>{if(box&&cam.to){cam.to=on(cam.at);cam.from=Object.assign({},cam.to)}});

/* ---------- the pages ---------- */
/* a panel of the book, the way keep-comic.js wants it */
function toFrame(p){
  const f={book:1,bg:p.art||p.bg,art:!!p.art,tone:p.tone||"night",mood:p.m,sfx:p.sfx,eyebrow:p.eyebrow,low:p.low,who:p.who,crew:p.crew,pic:p.pic,i:nth++};
  return Object.assign(f,p.stop?Object.assign({k:"stop",bg:"tile:"+p.stop.game},p.stop):p.title?{k:"title",title:p.title,sub:p.sub}:p.q?{k:"talk",lines:[{who:p.w,text:p.q}]}:{k:"cap",text:p.t});
}
function draw(rows,o){
  const K=window.GN_KEEP_COMIC,cells=rows.map(r=>r.map(p=>({p,f:toFrame(p),u:p.u||1}))),pg={rows:cells.map(l=>({cells:l,u:l.reduce((n,c)=>n+c.u,0),h:1}))};
  const b={id:"novel",t:o.title||"",cast:o.cast||[]},scale=Math.max(.6,Math.min(1.5,Math.max(innerWidth/W,innerHeight/H)*1.5));
  return K.page(b,[pg],0,"color",true,scale,"").then(c=>({c,quads:K.quads(pg,0,true),panels:cells.flat().map(x=>x.p)}));
}
const poly=(q,g)=>{const cx=q.reduce((n,p)=>n+p[0],0)/4,cy=q.reduce((n,p)=>n+p[1],0)/4;return q.map(p=>(p[0]+Math.sign(p[0]-cx)*g)+","+(p[1]+Math.sign(p[1]-cy)*g)).join(" ")};
/* the page comes in with its panels still empty */
async function turn(d){
  const el=mk("div","nov-page"),svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 "+W+" "+H);el.append(d.c,svg);
  const lids=d.quads.map(q=>{const e=document.createElementNS(NS,"polygon");e.setAttribute("points",poly(q,7));svg.append(e);return e}),old=sheet;
  sheet={el,lids,d};deck.append(el);go(null,700);
  if(old){el.style.transform="translateX("+W*1.06+"px)";await tween(1150,x=>{el.style.transform="translateX("+W*1.06*(1-x)+"px)";old.el.style.transform="translateX("+-W*1.06*x+"px)";old.el.style.opacity=1-x*.4});old.el.remove()}
  else await tween(900,x=>{box.style.opacity=x});
}
/* ---------- the narrator ---------- */
const hush=()=>{if(voice){voice.pause();voice.onended=null;voice=null}};
const wait=(ms,me)=>new Promise(ok=>{const t=setTimeout(fin,ms);function fin(){clearTimeout(t);if(pass===fin)pass=null;ok()}pass=fin;if(me!==run)fin()});
/* a line with a recording takes as long as the recording, any other line as long as it takes to read */
function read1(src,ms,me,gap){
  if(!src)return wait(ms,me);
  return new Promise(ok=>{let t=setTimeout(fin,ms),over=false;const v=voice=new Audio(src);
    function fin(){if(over)return;over=true;clearTimeout(t);if(v===voice)hush();if(pass===fin)pass=null;ok()}pass=fin;if(me!==run)return fin();
    v.onended=()=>{clearTimeout(t);t=setTimeout(fin,gap||BREATH.after)};v.play().then(()=>{clearTimeout(t);if(!over)t=setTimeout(fin,30000)}).catch(()=>{})});
}
function openBox(){
  if(box)return;box=mk("div","saga-novel");box.setAttribute("role","region");box.setAttribute("aria-label","The story");deck=mk("div","nov-deck");live=mk("p","nov-live");live.setAttribute("aria-live","polite");
  box.append(deck,live);if(!still)box.style.opacity=0;document.body.append(box);cam.s=0;cam.to=null;up=0;raf=requestAnimationFrame(frame);
}
async function read(pages,o){
  openBox();const me=++run;if(up)ask(false);let next=draw(pages[0],o);
  for(let n=0;n<pages.length&&me===run&&box;n++){
    const d=await next;if(me!==run||!box)return;next=pages[n+1]?draw(pages[n+1],o):null;await turn(d);
    for(let i=0;i<d.panels.length;i++){
      if(me!==run||!box)return;const p=d.panels[i],lid=sheet.lids[i];
      go(d.quads[i],i?1350:1200,1);if(o.tone)o.tone(p,i,d.panels.length);await wait(still?0:450,me);if(me!==run||!box)return;
      if(o.cue)o.cue(p);live.textContent=(p.eyebrow?p.eyebrow+". ":"")+(p.say||p.t||p.title||"");tween(650,x=>{lid.style.opacity=1-x});
      const words=p.say||p.t||[p.title,p.sub].filter(Boolean).join(". ");await wait(BREATH.look+(i?0:BREATH.first)+(p.cue==="knock"||p.beat?600:0),me);if(me!==run||!box)return;await read1(o.on()&&o.voice(p),p.hold||o.ms(words),me,o.gap&&o.gap(p));
    }
    if(me!==run||!box)return;go(null,1500);await wait((still?0:1500)+(pages[n+1]?BREATH.page+BREATH.each*(d.panels.length-1):BREATH.last),me);
  }
}
/* everything there is to see is seen, and the page stands still */
function rest(){run++;hush();if(pass)pass();if(sheet)sheet.lids.forEach(l=>{l.style.opacity=0});if(box&&sheet){tweens.forEach(t=>{t.f(1);t.ok()});tweens.clear();box.style.opacity=1;go(null,500)}}
function skip(all){if(all)rest();else if(pass){hush();pass()}}
function ask(y){if(!box)return;const a=up,b=y?1:0;if(a===b)return;tween(700,x=>{up=a+(b-a)*x;cam.to=on(null);cam.from=Object.assign({},cam.to);cam.drift=0;cam.at=null})}
function tell(src,then){hush();if(!src)return;const v=voice=new Audio(src);v.onended=()=>{if(v===voice)voice=null;if(then)then()};v.play().catch(()=>{})}
function close(){if(!box)return;run++;hush();if(pass)pass();cancelAnimationFrame(raf);tweens.clear();const b=box;box=deck=sheet=null;b.classList.add("out");setTimeout(()=>b.remove(),still?0:320)}
return {read,ask,tell,skip,close,hush,is:()=>!!box,get page(){return sheet}};
})();
