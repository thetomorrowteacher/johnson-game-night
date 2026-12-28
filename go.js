/* Skip and Next, on the TV and on every phone.
   Whatever is on the TV that people may want to move past registers here, and one button shows up on every phone in the room.
   On the TV:
     const off = GN_GO.add({label:"Skip scene", run(){…}});   // the newest one on top is the one the phones show
     off();                                                   // when the scene ends by itself
     GN_GO.add({opts:[{label,run},{label,run}]})              // up to three buttons, for a choice
     GN_GO.skip(run)          // for the TV's own Skip: runs at once when one person plays, otherwise the room is asked first
     Skipping is up to the room: with two or more phones, a button whose label starts with "Skip" asks everybody else first (want, below),
     and a button called "Next" stays off the phones, because one person would turn the page for the ones who are still reading.
     add({short:true,…}) is for a scene that is over before anybody could answer: then the phones show no Skip at all.
     GN_GO.base = () => ({key,label,run}) or {key,opts} or null   // what "next" means while no scene is on (set by app.js)
     GN_GO.vote({title,sub,secs:15,opts:[{label,sub,img}],done(i){…}})   // the whole room decides: every phone gets one vote,
       // it closes as soon as everybody has voted, ties are drawn, nobody voting means a random one. Computer players don't vote.
   The phone sends the event "go" {pid,k,i}; k names the thing being skipped, so a late tap never skips the next one. */
window.GN_GO=(function(){
"use strict";
let A=null,n=0,stack=[],last="",since=0;
const norm=o=>o?{k:o.key,short:!!o.short,opts:(o.opts||[o]).slice(0,3)}:null;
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
/* ---------- one wants to skip, the room decides ----------
   More than half of the people on phones have to want it; the one who asks counts. No answer means keep watching, so nobody loses the story by not
   looking at their phone. The scene goes on meanwhile, and when it ends by itself the question goes away. After a no, nobody can ask for a little while.
   Skip pressed on the TV asks too; pressed once more while the question is open it skips, for when a phone has gone quiet. */
const ASK=12,REST=20;let want=null,rested=0,note=null;
const isSkip=o=>/^skip/i.test(o.label);
const room=()=>A&&A.live()?A.humans():[];
function wants(x,run,pid){note=null;
  const all=room();if(all.length<2){run(pid);return}
  if(want){if(!pid)settle(true);else if(want.x===x)answer(pid,0);return}
  const me=all.find(p=>p.pid===pid),box=mk("div","go-skip"),row=mk("div","gs-row"),bar=mk("div","gs-bar"),fill=mk("i"),yes=mk("div","gs-who yes"),no=mk("div","gs-who no");
  bar.append(fill);row.append(mk("b","",(me?me.name:"The TV")+" wants to skip"),yes,no);box.append(row,bar);box.setAttribute("role","status");document.body.append(box);
  const w=want={k:"w"+Date.now().toString(36)+(++n),x,run,by:me?me.name:"The TV",v:{},box,fill,yes,no,ends:Date.now()+ASK*1000};
  w.tick=setInterval(()=>{const left=w.ends-Date.now();fill.style.transform="scaleX("+Math.max(0,left/(ASK*1000))+")";if(top()!==x)drop();else if(left<=0)settle(false);else tally()},150);
  if(me)w.v[pid]=0;tally();sync();
}
function answer(pid,i){if(!want||!room().some(p=>p.pid===pid))return;want.v[pid]=i;tally();sync()}
function tally(){
  const w=want,all=room();if(!w)return;const y=all.filter(p=>w.v[p.pid]===0),m=all.filter(p=>w.v[p.pid]===1),key=y.length+"|"+m.length+"|"+all.length;
  if(w.shown!==key){w.shown=key;[[w.yes,y,"Skip"],[w.no,m,"Watch"]].forEach(([e,l,t])=>{e.textContent="";if(l.length){e.append(mk("small","",t));l.forEach(p=>e.append(A.face(p)))}})}
  if(y.length*2>all.length)settle(true);else if((all.length-m.length)*2<=all.length)settle(false);
}
function drop(){const w=want;if(!w)return;clearInterval(w.tick);want=null;w.box.remove();sync()}
function settle(yes){
  const w=want;if(!w)return;const all=room(),y=all.filter(p=>w.v[p.pid]===0).length;drop();
  if(yes){note=null;w.run();sync();return}
  rested=Date.now()+REST*1000;note={k:w.k+"n",n:"We keep watching.",d:!y?"Nobody answered.":y===1?"One of "+all.length+" wanted to skip.":y+" of "+all.length+" wanted to skip.",to:Date.now()+3500};sync();
}
/* what a phone may do about the thing on top: [the option, its place in x.opts] */
function open(x){return x.opts.map((o,i)=>[o,i]).filter(([o])=>x.title||room().length<2||stack.indexOf(x)<0||o.label!=="Next"&&!(isSkip(o)&&(x.short||Date.now()<rested)))}
/* what the phones need to draw the button */
function pub(){
  if(want){const all=room();return {k:want.k,s:1,w:want.by+" wants to skip",v:want.v,of:all.length,secs:ASK}}
  if(note){if(Date.now()<note.to)return {k:note.k,s:1,n:note.n,d:note.d};note=null}
  const x=top();if(x&&!x.title){const l=open(x);return {k:x.k,t:l.map(([o])=>o.label),at:l.map(([,i])=>i),s:stack.length?1:0}}
  return x&&x.title?{k:x.k,s:1,vt:x.title,t:x.opts.map(q=>q.label),d:x.opts.map(q=>q.sub),m:x.opts.map(q=>q.img)}:x?{k:x.k,t:x.opts.map(o=>o.label),s:stack.length?1:0}:null}
/* Tell the phones when the button changes. Called after every scene change, and four times a second by app.js. */
function sync(){if(!A||!A.live())return;const p=pub(),j=JSON.stringify(p);if(j===last)return;last=j;since=Date.now();if(want)p.left=Math.max(0,want.ends-Date.now());A.tell(p)}
function act(p){if(want&&p&&p.k===want.k){A.sound();answer(p.pid,Number(p.i)?1:0);return true}
  const x=top();if(!x||!p||p.k!==x.k||Date.now()-since<350)return false;const o=x.opts[Number(p.i)||0];if(!o||!open(x).some(l=>l[0]===o))return false;A.sound();try{if(isSkip(o)&&!x.title&&stack.includes(x))wants(x,o.run,p.pid);else o.run(p.pid)}finally{sync()}return true}

/* ---------- on a phone ---------- */
let bar=null,shown="",asked="";
/* me: whose phone this is. nudge(): makes itself noticed, once for every question */
function paint(p,send,me,nudge){
  if(p&&!p.w&&!p.n&&!p.vt&&!(p.t||[]).length)p=null;
  const j=JSON.stringify(p||null);if(j===shown&&(!p||bar&&bar.isConnected))return;shown=j;
  document.body.classList.toggle("has-go",!!p);
  if(!p){if(bar)bar.remove();bar=null;return}
  if(!bar||!bar.isConnected){bar=document.createElement("div");bar.id="goBar";document.body.append(bar)}
  bar.className=p.s?"scene":"";bar.textContent="";
  if(p.w){
    const mine=(p.v||{})[me],l=Object.values(p.v||{}),y=l.filter(v=>v===0).length;bar.className="scene ask";bar.append(mk("p","gb-title",p.w),mk("p","gb-sub",mine==null?"Do you want to skip this too?":y+" of "+p.of+" want to skip."));
    const row=mk("div","gb-two");["Keep watching","Skip it"].forEach((t,i)=>{const v=1-i,b=mk("button",i?"btn-chalk":"btn-big",t);b.type="button";b.setAttribute("aria-pressed",String(mine===v));b.onclick=()=>send({k:p.k,i:v});row.append(b)});
    const time=mk("div","gb-time"),f=mk("i");f.style.animationDuration=p.secs+"s";f.style.animationDelay=(p.left/1000-p.secs)+"s";time.append(f);bar.append(row,time);
    if(asked!==p.k){asked=p.k;if(mine==null&&nudge)nudge()}return}
  if(p.n){bar.className="scene ask";bar.append(mk("p","gb-title",p.n),mk("p","gb-sub",p.d));return}
  if(p.vt){bar.className="scene vote";bar.append(mk("p","gb-title",p.vt));
    p.t.forEach((t,i)=>{const b=mk("button","gb-card");b.type="button";b.setAttribute("aria-pressed","false");if(p.m[i]){const im=mk("img");im.src=p.m[i];im.alt="";b.append(im)}const w=mk("span");w.append(mk("b","",t));if(p.d[i])w.append(mk("small","",p.d[i]));b.append(w);
      b.onclick=()=>{[...bar.querySelectorAll("button")].forEach(c=>c.setAttribute("aria-pressed",String(c===b)));send({k:p.k,i})};bar.append(b)});return}
  p.t.forEach((t,i)=>{const b=document.createElement("button");b.type="button";b.className=i?"btn-chalk":"btn-big";b.textContent=t;b.onclick=()=>{[...bar.children].forEach(c=>c.disabled=true);send({k:p.k,i:p.at?p.at[i]:i});setTimeout(()=>{if(b.isConnected)[...bar.children].forEach(c=>c.disabled=false)},1200)};bar.append(b)});
}
const api={init(a){A=a},add,skip(run){const x=stack[stack.length-1];if(!x||x.title)return run();wants(x,run,null)},asking:()=>!!want,vote,voting:()=>!!poll,stopVote(){if(poll)poll.end(-1)},pub,sync,act,paint,base:null,scenes:()=>stack.length};
return api;
})();
