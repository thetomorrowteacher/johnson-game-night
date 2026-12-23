/* Skip and Next, on the TV and on every phone.
   Whatever is on the TV that people may want to move past registers here, and one button shows up on every phone in the room.
   On the TV:
     const off = GN_GO.add({label:"Skip scene", run(){…}});   // the newest one on top is the one the phones show
     off();                                                   // when the scene ends by itself
     GN_GO.add({opts:[{label,run},{label,run}]})              // up to three buttons, for a choice
     GN_GO.base = () => ({key,label,run}) or {key,opts} or null   // what "next" means while no scene is on (set by app.js)
   The phone sends the event "go" {pid,k,i}; k names the thing being skipped, so a late tap never skips the next one. */
window.GN_GO=(function(){
"use strict";
let A=null,n=0,stack=[],last="",since=0;
const norm=o=>o?{k:o.key,opts:(o.opts||[o]).slice(0,3)}:null;
function top(){return stack.length?stack[stack.length-1]:norm(api.base&&api.base())}
function add(o){const x=norm(Object.assign({key:"s"+Date.now().toString(36)+(++n)},o));stack.push(x);sync();return ()=>{const i=stack.indexOf(x);if(i>=0){stack.splice(i,1);sync()}}}
/* what the phones need to draw the button */
function pub(){const x=top();return x?{k:x.k,t:x.opts.map(o=>o.label),s:stack.length?1:0}:null}
/* Tell the phones when the button changes. Called after every scene change, and four times a second by app.js. */
function sync(){if(!A||!A.live())return;const p=pub(),j=JSON.stringify(p);if(j===last)return;last=j;since=Date.now();A.tell(p)}
function act(p){const x=top();if(!x||!p||p.k!==x.k||Date.now()-since<350)return false;const o=x.opts[Number(p.i)||0];if(!o)return false;A.sound();o.run(p.pid);sync();return true}

/* ---------- on a phone ---------- */
let bar=null,shown="";
function paint(p,send){
  const j=JSON.stringify(p||null);if(j===shown&&(!p||bar&&bar.isConnected))return;shown=j;
  document.body.classList.toggle("has-go",!!p);
  if(!p){if(bar)bar.remove();bar=null;return}
  if(!bar||!bar.isConnected){bar=document.createElement("div");bar.id="goBar";document.body.append(bar)}
  bar.className=p.s?"scene":"";bar.textContent="";
  p.t.forEach((t,i)=>{const b=document.createElement("button");b.type="button";b.className=i?"btn-chalk":"btn-big";b.textContent=t;b.onclick=()=>{[...bar.children].forEach(c=>c.disabled=true);send({k:p.k,i});setTimeout(()=>{if(b.isConnected)[...bar.children].forEach(c=>c.disabled=false)},1200)};bar.append(b)});
}
const api={init(a){A=a},add,pub,sync,act,paint,base:null,scenes:()=>stack.length};
return api;
})();
