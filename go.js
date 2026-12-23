/* Skip and Next, on the TV and on every phone.
   Whatever is on the TV that people may want to move past registers here, and one button shows up on every phone in the room.
   On the TV:
     const off = GN_GO.add({label:"Skip scene", run(){…}});   // the newest one on top is the one the phones show
     off();                                                   // when the scene ends by itself
     GN_GO.add({opts:[{label,run},{label,run}]})              // up to three buttons, for a choice
     GN_GO.base = () => ({key,label,run}) or {key,opts} or null   // what "next" means while no scene is on (set by app.js)
     GN_GO.vote({title,sub,secs:15,opts:[{label,sub,img}],done(i){…}})   // the whole room decides: every phone gets one vote,
       // it closes as soon as everybody has voted, ties are drawn, nobody voting means a random one. Computer players don't vote.
   The phone sends the event "go" {pid,k,i}; k names the thing being skipped, so a late tap never skips the next one. */
window.GN_GO=(function(){
"use strict";
let A=null,n=0,stack=[],last="",since=0;
const norm=o=>o?{k:o.key,opts:(o.opts||[o]).slice(0,3)}:null;
function top(){return stack.length?stack[stack.length-1]:norm(api.base&&api.base())}
function add(o){const x=norm(Object.assign({key:"s"+Date.now().toString(36)+(++n)},o));stack.push(x);sync();return ()=>{const i=stack.indexOf(x);if(i>=0){stack.splice(i,1);sync()}}}
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const quiet=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let poll=null;
function vote(o){
  if(poll)poll.end(-1);
  const x={k:"v"+Date.now().toString(36)+(++n),opts:o.opts.map((q,i)=>({label:q.label,sub:q.sub||"",img:q.img||"",run:pid=>cast(pid,i)})),title:o.title},v={},t0=Date.now(),secs=o.secs||15;let ends=t0+secs*1000,from=t0,over=false;
  const box=mk("div","go-vote n"+o.opts.length);box.setAttribute("role","dialog");box.setAttribute("aria-label",o.title);
  const row=mk("div","gv-row"),bar=mk("div","gv-bar"),fill=mk("i");bar.append(fill);
  const cards=o.opts.map((q,i)=>{const b=mk("button","gv-card");b.type="button";if(q.img){const im=mk("img");im.src=q.img;im.alt="";b.append(im)}b.append(mk("b","",q.label));if(q.sub)b.append(mk("span","",q.sub));const w=mk("div","gv-who");b.append(w);b.w=w;b.onclick=()=>finish(i);row.append(b);return b});
  box.append(mk("p","eyebrow",o.eyebrow||"The family decides"),mk("h2","gv-title",o.title));if(o.sub)box.append(mk("p","gv-sub",o.sub));box.append(row,bar,mk("p","gv-note","Vote on your phone. Most votes wins."));document.body.append(box);if(window.GN_FX&&GN_FX.moment)GN_FX.moment("vote");
  stack.push(x);sync();
  function cast(pid,i){if(over||!pid)return;v[pid]=i;const all=A.humans();cards.forEach((b,j)=>{b.w.textContent="";all.filter(p=>v[p.pid]===j).forEach(p=>b.w.append(A.face(p)))});
    if(all.length&&all.every(p=>v[p.pid]!=null)&&ends-Date.now()>1300){from=Date.now();ends=from+1300}}
  const tick=setInterval(()=>{const now=Date.now();fill.style.transform="scaleX("+Math.max(0,Math.min(1,(ends-now)/(ends-from)))+")";if(now>=ends)finish()},100);
  function finish(i){
    if(over)return;if(i==null){const c=o.opts.map((_,j)=>Object.keys(v).reduce((n,p)=>n+(v[p]===j?window.GN_UP&&GN_UP.has(p,"loud")?2:1:0),0)),m=Math.max(...c),best=c.map((q,j)=>q===m?j:-1).filter(j=>j>=0);i=best[Math.floor(Math.random()*best.length)]}
    over=true;clearInterval(tick);poll=null;const at=stack.indexOf(x);if(at>=0)stack.splice(at,1);sync();
    if(i<0){box.remove();return}
    cards.forEach((b,j)=>b.classList.add(j===i?"won":"lost"));window.GN_FX&&GN_FX.moment?GN_FX.moment("voted"):A.sound("win");setTimeout(()=>{box.remove();o.done(i)},quiet?500:1300);
  }
  poll={end:finish};return poll;
}
/* what the phones need to draw the button */
function pub(){const x=top();return x&&x.title?{k:x.k,s:1,vt:x.title,t:x.opts.map(q=>q.label),d:x.opts.map(q=>q.sub),m:x.opts.map(q=>q.img)}:x?{k:x.k,t:x.opts.map(o=>o.label),s:stack.length?1:0}:null}
/* Tell the phones when the button changes. Called after every scene change, and four times a second by app.js. */
function sync(){if(!A||!A.live())return;const p=pub(),j=JSON.stringify(p);if(j===last)return;last=j;since=Date.now();A.tell(p)}
function act(p){const x=top();if(!x||!p||p.k!==x.k||Date.now()-since<350)return false;const o=x.opts[Number(p.i)||0];if(!o)return false;A.sound();try{o.run(p.pid)}finally{sync()}return true}

/* ---------- on a phone ---------- */
let bar=null,shown="";
function paint(p,send){
  const j=JSON.stringify(p||null);if(j===shown&&(!p||bar&&bar.isConnected))return;shown=j;
  document.body.classList.toggle("has-go",!!p);
  if(!p){if(bar)bar.remove();bar=null;return}
  if(!bar||!bar.isConnected){bar=document.createElement("div");bar.id="goBar";document.body.append(bar)}
  bar.className=p.s?"scene":"";bar.textContent="";
  if(p.vt){bar.className="scene vote";bar.append(mk("p","gb-title",p.vt));
    p.t.forEach((t,i)=>{const b=mk("button","gb-card");b.type="button";b.setAttribute("aria-pressed","false");if(p.m[i]){const im=mk("img");im.src=p.m[i];im.alt="";b.append(im)}const w=mk("span");w.append(mk("b","",t));if(p.d[i])w.append(mk("small","",p.d[i]));b.append(w);
      b.onclick=()=>{[...bar.querySelectorAll("button")].forEach(c=>c.setAttribute("aria-pressed",String(c===b)));send({k:p.k,i})};bar.append(b)});return}
  p.t.forEach((t,i)=>{const b=document.createElement("button");b.type="button";b.className=i?"btn-chalk":"btn-big";b.textContent=t;b.onclick=()=>{[...bar.children].forEach(c=>c.disabled=true);send({k:p.k,i});setTimeout(()=>{if(b.isConnected)[...bar.children].forEach(c=>c.disabled=false)},1200)};bar.append(b)});
}
const api={init(a){A=a},add,vote,voting:()=>!!poll,stopVote(){if(poll)poll.end(-1)},pub,sync,act,paint,base:null,scenes:()=>stack.length};
return api;
})();
