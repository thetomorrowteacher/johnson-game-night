/* The mini games. How one works with the TV and the phones is explained at the top of side.js; the words are in side-text.js.
   Every game is won or lost by the whole crew, and somebody always comes out best. */
window.GN_MINI_GAMES=(function(){
"use strict";
const half=S=>Math.ceil(S.pl.length/2);
const rnd=n=>Math.floor(Math.random()*n),between=(a,b)=>a+Math.random()*(b-a);
const plus=(o,pid,n)=>{o[pid]=(o[pid]||0)+(n==null?1:n)};
const img=(S,src,c)=>{const i=S.mk("img",c||"");i.src=src;i.alt="";return i};

/* Rounds where everybody answers on the phone, until `need` of them are won or the chances are gone. make(S,i) returns
     {big, sub, draw(box), pre: ms to look before the answers open, wait: what phones say meanwhile, opts:[{l,i,p,av}], secs, show: also on the TV,
      cpu(p): index, judge(votes): {ok, good:[pids], line}}                votes: {pid: index} */
function quiz(S,o){
  const X=S.x;X.i=0;X.won=0;X.rows={};X.o=o;
  const next=()=>{
    if(X.won>=o.need||X.gone)return S.finish({won:X.won>=o.need,line:o.line?o.line(X.won,X.i):X.won+" out of "+X.i+(X.won>=o.need?".":", we needed "+o.need+"."),rows:X.rows});
    const q=X.q=o.make(S,X.i);X.v={};X.open=false;S.clear();S.box.textContent="";S.meter(X.won/o.need,"Round "+(X.i+1)+" · "+X.won+" of "+o.need);
    if(q.draw)q.draw(S.box);if(q.big)S.big(q.big,q.sub);
    const ask=()=>{X.open=true;X.t=S.t;if(q.ask)q.ask(S.box);S.clock.textContent="";if(!q.big&&!q.plain)S.box.prepend(S.big(q.q));
      if(q.show){const g=S.mk("div","mini-opts n"+q.opts.length);q.opts.forEach(c=>{const b=S.mk("div","mini-opt");if(c.av)b.append(S.AV.el(c.av,"idle","",c.l));if(c.i)b.append(S.mk("i","",c.i));b.append(S.mk("b","",c.l));const w=S.mk("div","mini-voters");b.append(w);g.append(b)});S.box.append(g)}
      S.pad({t:"btns",q:q.q||q.big,b:q.opts,once:1,cols:q.cols,notme:q.notme,key:X.i})};
    if(q.pre){S.pad({t:"word",big:q.wait||"Eyes on the TV",sub:q.waitSub||"",key:X.i});S.after(q.pre,ask)}else ask();
  };
  X.next=next;X.close=()=>{
    const q=X.q;X.open=false;S.clock.textContent="";const r=q.judge(X.v),ids=[...S.box.querySelectorAll(".mini-opt")];if(r.ok)X.won++;else X.gone=S.miss();
    r.good.forEach(p=>plus(X.rows,p));S.pl.forEach(p=>S.mark(p.pid,r.good.includes(p.pid)?"ok":X.v[p.pid]==null||q.soft?"":"bad"));
    Object.entries(X.v).forEach(([pid,i])=>{const w=ids[i]&&ids[i].querySelector(".mini-voters"),p=S.who(pid);if(w&&p)w.append(S.AV.el(p.av,"idle","",p.name))});
    if(r.right!=null&&ids[r.right])ids[r.right].classList.add("right");if(q.done)q.done(S.box);
    S.snd(r.ok?"ding":"buzzer-wrong",{vol:.35},r.ok?"accept":"reject");if(r.line)S.big(r.head||(r.ok?"Yes!":"Nope!"),r.line);S.meter(X.won/o.need,"Round "+(X.i+1)+" · "+X.won+" of "+o.need);
    S.pad({t:"word",big:r.head||(r.ok?"Yes!":"Nope!"),sub:r.line||"",key:"r"+X.i});X.i++;S.after(q.rest||3000,next)};
  next();
}
const quizTap=(S,p,m)=>{const X=S.x;if(!X.open||X.v[p.pid]!=null||!X.q.opts[m.v]||X.q.notme&&X.q.opts[m.v].p===p.pid)return;X.v[p.pid]=m.v;S.mark(p.pid,"in");S.snd("ui-blip",{vol:.3},"vote")};
const quizCpu=(S,p)=>{const X=S.x;if(!X.open||X.v[p.pid]!=null)return null;const q=X.q,slow=q.after&&!S.hum.every(h=>X.v[h.pid]!=null)&&S.t-X.t<q.secs-1.6;if(slow||!S.soon(p,"q"+X.i,q.after?.2:1.2,q.after?1:4))return null;return {v:q.cpu?q.cpu(p):rnd(q.opts.length)}};
const quizTick=S=>{const X=S.x;if(!X.open)return;const left=X.q.secs-(S.t-X.t),s=Math.max(0,Math.ceil(left));if(S.clock.textContent!==String(s)){S.clock.textContent=s;S.clock.classList.toggle("low",s<=3);if(s<=3&&s>0)S.snd("tick-hi",{vol:.3},"tick")}
  if(left<=0||S.pl.every(p=>X.v[p.pid]!=null)){X.close()}};
const Q={tap:quizTap,cpu:quizCpu,tick:quizTick,fixed:1};
/* one answer is right; the crew gets it when at least half do */
const rightIs=(S,right,line,head)=>v=>{const good=S.pl.filter(p=>v[p.pid]===right).map(p=>p.pid);return {ok:good.length>=half(S),good,right,line,head}};
const smart=(S,right,n,p)=>()=>Math.random()<(p||.62)?right:rnd(n);

/* side-story.js builds on the same tools */
window.GN_MINI_KIT={half,rnd,between,plus,img,quiz,Q,rightIs,smart};

const SIGNS=[["★","Star",523.25,"#ffc62e"],["☾","Moon",659.25,"#8fb8ff"],["♥","Heart",783.99,"#ff6f7d"],["⚡","Bolt",1046.5,"#54e0a0"]];

const list=[
/* ---------- fast hands ---------- */
{id:"pump",name:"Pump It Up",tag:"move",kinds:["quick"],secs:15,bed:["runback","peak"],bg:"space",say:"Both thumbs. Left, right, left, right, as fast as you can.",
 frames:[["We're out of gas","In space. Everybody pump."],["Blow up the bounce house","It has a slow leak. Naturally."],["Blip's battery is at one percent","It's always one percent. Charge it by hand."],["Outrun that rock","The engine only runs on thumbs."]],
 start(S){const X=S.x;X.n={};X.goal=S.secs*(S.hum.length*S.lv(3.6,7.6)+(S.pl.length-S.hum.length)*S.lv(2.6,5.4));X.tank=S.mk("div","mx-tank");X.fill=S.mk("i");X.pct=S.mk("b","","0%");X.tank.append(X.fill,X.pct);X.ship=S.mk("div","mx-ship");X.ship.append(img(S,"avatars/ship/core.webp"));S.box.append(X.ship,X.tank);S.meter(0,"Pump!");S.pad({t:"mash",l:["Left","Right"],q:"Both thumbs!"})},
 tap(S,p,m){S.x.n[p.pid]=Math.max(S.x.n[p.pid]||0,Math.min(Number(m.n)||0,(S.t+1)*16));S.mark(p.pid,"in",Math.floor(S.x.n[p.pid]))},
 cpu(S,p){return {n:(S.x.n[p.pid]||0)+between(.5,1.7)}},
 tick(S){const X=S.x,v=Object.values(X.n).reduce((a,b)=>a+b,0)/X.goal,q=Math.min(10,Math.floor(v*10));X.fill.style.transform="scaleY("+Math.min(1,v)+")";X.pct.textContent=Math.min(100,Math.floor(v*100))+"%";X.ship.style.setProperty("--v",Math.min(1,v).toFixed(2));
  if(q>(X.q||0)){X.q=q;S.tone(180+q*46,.16,{to:260+q*60,vol:.22})}if(v>=1){S.snd("rocket-whoosh",{vol:.5},"whoosh");S.finish({won:true,line:"Full with "+Math.max(1,Math.ceil(S.left))+" seconds to spare.",rows:X.n})}},
 end(S){const X=S.x,v=Object.values(X.n).reduce((a,b)=>a+b,0)/X.goal;S.finish({won:false,line:"We got it to "+Math.floor(v*100)+"%.",rows:X.n})}},

{id:"tiptoe",name:"Don't Wake Sahab",tag:"move",kinds:["aim"],secs:36,bed:["mafia","tension"],bg:"quarters",say:"Hold the button to sneak. Let go the second Sahab wakes up.",
 frames:[["The last plate is right there","Sahab is asleep next to it. Mostly."],["Get past the cat","The snack hatch is on the other side."],["Shhh","Somebody has to turn off that light, and the cat is a light sleeper."]],
 start(S){const X=S.x;X.pos={};X.h={};X.home=[];X.late={};X.need=Math.max(1,Math.ceil(S.pl.length*.6));X.v=S.lv(11,8);X.st="nap";X.at=S.t+between(2,3.6);
  X.cat=S.mk("div","mx-cat");X.el=S.AV.el("sahab","nap","xl full");X.cat.append(X.el);X.z=S.mk("b","","z z z");X.cat.append(X.z);const f=S.mk("div","mx-floor");X.l={};S.pl.slice(0,12).forEach(p=>{const r=S.mk("div","mx-lane"),w=S.mk("span");w.append(S.AV.el(p.av,"walk","xl full",p.name));r.append(w);f.append(r);X.l[p.pid]=w});f.classList.toggle("tight",S.pl.length>5);S.box.append(f,X.cat);S.meter(0,"0 of "+X.need+" across");S.pad({t:"hold",l:"Hold to sneak",q:"Let go when Sahab wakes up"})},
 tap(S,p,m){S.x.h[p.pid]=!!m.h},
 cpu(S,p){const X=S.x,k=X.st+X.at;if(X.st==="nap")return S.soon(p,"g"+k,.2,.8)?{h:1}:null;if(X.r==null||X.rk!==k){X.r={};X.rk=k}if(X.r[p.pid]==null)X.r[p.pid]=Math.random()<.12;return X.r[p.pid]?null:S.soon(p,"s"+k,.1,.5)?{h:0}:null},
 tick(S){const X=S.x,t=S.t;
  if(t>=X.at){if(X.st==="nap"){X.st="stir";X.at=t+S.lv(1,.55);X.z.textContent="hm?";S.AV.pose(X.el,"think");S.snd("huh",{vol:.25},"tick")}
   else if(X.st==="stir"){X.st="up";X.up=t;X.at=t+between(1.3,2.4);X.z.textContent="!";S.AV.pose(X.el,"shock");X.cat.classList.add("up");S.snd("crowd-gasp",{vol:.3},"reject")}
   else{X.st="nap";X.at=t+between(1.5,S.lv(4.2,2.6));X.z.textContent="z z z";S.AV.pose(X.el,"nap");X.cat.classList.remove("up")}}
  S.pl.forEach(p=>{const id=p.pid,mv=X.h[id]&&!X.home.includes(id)&&!(X.late[id]>t);
   if(mv&&X.st==="up"&&t-X.up>.55){X.late[id]=t+1.6;X.pos[id]=Math.max(0,(X.pos[id]||0)-30);S.mark(id,"bad","caught!");S.snd("scratch",{vol:.35},"lose")}
   else if(mv){X.pos[id]=Math.min(100,(X.pos[id]||0)+X.v*.1);if(X.pos[id]>=100){X.home.push(id);S.mark(id,"ok","made it");S.snd("ding",{vol:.3},"accept")}else if(!(X.late[id]>t-.4))S.mark(id,"in")}
   const e=X.l[id];if(e){e.style.left=(X.pos[id]||0)*.78+"%";e.classList.toggle("go",!!mv)}});
  S.meter(X.home.length/X.need,X.home.length+" of "+X.need+" across");
  if(X.home.length>=X.need)this.end(S)},
 end(S){const X=S.x,rows={};X.home.forEach((p,i)=>rows[p]=100-i);S.finish({won:X.home.length>=X.need,line:X.home.length>=X.need?"The cat never knew. Probably.":"Sahab has the plate now.",rows})}},

{id:"grab",name:"Grab It",tag:"nerve",kinds:["quick"],secs:0,bed:["glitch","suspicion"],bg:"vault",say:"Tap only when the TV says GRAB. Too early and you're out for the round.",
 frames:[["The key is on the hook","One hand, one chance, and a guard who turns around a lot."],["Last piece of chicken","Everybody's looking at it. Nobody's moving."],["The Static left a door open","Wait for it."]],
 start(S){const X=S.x;X.i=0;X.won=0;X.rows={};X.n=3;X.guard=S.lv(1.9,1.05);const go=()=>{if(X.won>=X.n||X.gone){X.over=1;return S.finish({won:X.won>=X.n,line:"We grabbed it "+X.won+" out of "+X.i+" times.",rows:X.rows})}
   X.in={};X.out={};X.live=0;S.clear();S.big("Wait…","");S.meter(X.won/X.n,"Round "+(X.i+1)+" · "+X.won+" of "+X.n);S.pad({t:"btns",q:"Eyes on the TV",b:[{l:"Grab!"}],cols:1,once:1,key:X.i,tall:1});
   let d=between(1600,3000);const fake=Math.min(3,rnd(2)+(Math.random()<S.lv(.3,1)?1:0));for(let k=0;k<fake;k++){const w=S.pick(["GRAPE!","GRITS!","GRAVY!","CRAB!","GRASS!","GRANNY!","GRIN!"]);S.after(d,()=>{S.big(w,"");S.snd("tech-text-glitch",{vol:.3},"pop")});d+=between(900,1900)}
   S.after(d,()=>{S.big("GRAB!","");S.box.firstChild.classList.add("now");X.live=Date.now();S.snd("impact",{vol:.55},"slam");S.after(X.guard*1000+350,close)})};
  const close=()=>{X.live=0;const ok=Object.keys(X.in).length,good=ok>=half(S);if(good)X.won++;else X.gone=S.miss();const f=Object.entries(X.in).sort((a,b)=>a[1]-b[1])[0];S.pl.forEach(p=>{if(X.in[p.pid]!=null){S.mark(p.pid,"ok",(X.in[p.pid]/1000).toFixed(2)+"s")}else S.mark(p.pid,"bad",X.out[p.pid]?"too early":"too slow")});if(f)plus(X.rows,f[0],2);Object.keys(X.in).forEach(p=>plus(X.rows,p));
   S.big(good?"Got it!":"Too slow!",f?S.who(f[0]).name+" was quickest.":"Nobody? Nobody.");S.snd(good?"ding":"buzzer-wrong",{vol:.35},good?"accept":"reject");X.i++;S.after(2300,go)};go()},
 tap(S,p){const X=S.x;if(X.in[p.pid]!=null||X.out[p.pid])return;if(!X.live){if(!X.over){X.out[p.pid]=1;S.mark(p.pid,"bad","too early")}return}X.in[p.pid]=Date.now()-X.live;S.mark(p.pid,"in")},
 cpu(S,p){const X=S.x;return X.live&&X.in[p.pid]==null&&!X.out[p.pid]&&S.soon(p,"g"+X.i,.4,1.7)?{v:0}:null}},

{id:"shapes",name:"Say What You See",tag:"brain",kinds:["quick","aim"],secs:20,bed:["uno","peak"],bg:"circuit",say:"Tap the shape you see. Ignore the word on it.",
 frames:[["Somebody scrambled the signs","The words are lying. The shapes aren't."],["Morpheus is testing your eyes","\u201cThis should be easy. It won't be.\u201d"],["The signs on this street are wrong","Trust the picture."]],
 start(S){const X=S.x;X.n={};X.goal=Math.round(S.hum.length*S.lv(8,14)+(S.pl.length-S.hum.length)*S.lv(6,11));const q=[];for(let i=0;i<40;i++){const a=rnd(4),b=Math.random()<S.lv(.55,.85)?(a+1+rnd(3))%4:a;q.push([SIGNS[a][0],SIGNS[b][1]])}
  const g=S.mk("div","mx-signs");SIGNS.forEach((s,i)=>{const d=S.mk("div");d.style.setProperty("--c",s[3]);d.append(S.mk("i","",s[0]),S.mk("b","",SIGNS[(i+1)%4][1]));g.append(d)});S.box.append(g);X.big=S.mk("p","mx-count","0");S.box.append(X.big);S.meter(0,"0 of "+X.goal);S.pad({t:"shapes",q:"Tap the shape, not the word",q2:q,b:SIGNS.map(s=>[s[0],s[1]])})},
 tap(S,p,m){const X=S.x,n=Math.min(40,Number(m.n)||0);if(n>(X.n[p.pid]||0)){X.n[p.pid]=n;S.mark(p.pid,"in",n);S.snd("ui-blip",{vol:.2},"pop")}},
 cpu(S,p){const n=S.x.n[p.pid]||0;return S.soon(p,"s"+n,.9,2)?{n:n+1}:null},
 tick(S){const X=S.x,v=Object.values(X.n).reduce((a,b)=>a+b,0);X.big.textContent=v;S.meter(v/X.goal,v+" of "+X.goal);if(v>=X.goal)S.finish({won:true,line:v+" signs, no lies.",rows:X.n})},
 end(S){const v=Object.values(S.x.n).reduce((a,b)=>a+b,0);S.finish({won:false,line:v+" of "+S.x.goal+" signs.",rows:S.x.n})}},

/* ---------- timing ---------- */
{id:"clock",name:"Stop the Clock",tag:"nerve",kinds:["aim"],secs:0,bed:null,suite:"ladder",bg:"snowtrain",say:"Count in your head. Stop at the exact time.",
 frames:[["The clock is broken","So the train leaves when we say so. Say it on time."],["Time travel is all timing","Morpheus covered the clock. On purpose."],["Take the pie out of the oven","Not early. Not late. No timer."]],
 start(S){const X=S.x;X.i=0;X.won=0;X.rows={};X.tol=S.lv(1.1,.4);X.face=S.mk("div","mx-clock");X.num=S.mk("b");X.sub=S.mk("span");X.face.append(X.num,X.sub);S.box.append(X.face);
  const go=()=>{if(X.won>=2||X.gone)return S.finish({won:X.won>=2,line:"On time "+X.won+" out of "+X.i+" tries.",rows:X.rows});X.v={};X.goal=5+rnd(Math.round(S.lv(4,8)));S.clear();S.meter(X.won/2,"Try "+(X.i+1)+" · "+X.won+" of 2");X.run=false;X.num.textContent=X.goal;X.sub.textContent="seconds";S.pad({t:"word",big:X.goal+" seconds",sub:"Get ready",key:X.i});S.snd("chess-bell",{vol:.3,len:2},"accept");
   S.after(2400,()=>{X.run=true;X.t0=Date.now();S.pad({t:"stop",l:"Stop!",q:"Stop at "+X.goal+" seconds",key:X.i});S.snd("tick-lo",{vol:.5},"tick")})};X.go=go;go()},
 tap(S,p,m){const X=S.x;if(!X.run||m.key!==X.i||X.v[p.pid]!=null)return;const ms=p.cpu?Number(m.ms):Math.min(Number(m.ms)||0,Date.now()-X.t0+50);X.v[p.pid]=ms/1000;S.mark(p.pid,"in","?");S.snd("ui-blip",{vol:.3},"vote")},
 cpu(S,p){const X=S.x;if(!X.run||X.v[p.pid]!=null)return null;X.c=X.c||{};const k=p.pid+X.i;if(X.c[k]==null)X.c[k]=X.goal+between(-1.3,1.3);const e=(Date.now()-X.t0)/1000;return e>=X.c[k]?{ms:e*1000,key:X.i}:null},
 tick(S){const X=S.x;if(!X.run)return;const e=(Date.now()-X.t0)/1000,see=S.lv(3.2,1.2);X.num.textContent=e<see?e.toFixed(1):"?";X.sub.textContent=e<see?"":"keep counting";X.face.classList.toggle("hid",e>=see);
  if(e>X.goal+3||S.pl.every(p=>X.v[p.pid]!=null)){X.run=false;let ok=0,best=null;S.pl.forEach(p=>{const v=X.v[p.pid],d=v==null?9:Math.abs(v-X.goal);if(d<=X.tol){ok++;plus(X.rows,p.pid)}if(v!=null&&(!best||d<best.d))best={p,d};S.mark(p.pid,d<=X.tol?"ok":"bad",v==null?"never":v.toFixed(2)+"s")});
   const good=ok>=half(S);if(good)X.won++;else X.gone=S.miss();if(best)plus(X.rows,best.p.pid);X.face.classList.remove("hid");X.num.textContent=X.goal;X.sub.textContent=best?best.p.name+" was "+best.d.toFixed(2)+" off":"";S.snd(good?"ding":"buzzer-wrong",{vol:.35},good?"accept":"reject");S.pad({t:"word",big:good?"Right on time":"Not quite",sub:"",key:"r"+X.i});X.i++;S.after(3000,X.go)}}},

{id:"beat",name:"Keep the Beat",tag:"nerve",kinds:["aim","quick"],secs:0,bed:null,suite:"buckets",bg:"stadium",say:"Tap along with the ball. When it goes quiet, keep the same beat going.",
 frames:[["Eden's dribbling","Now Eden's not. Keep it going."],["The drummer dropped the sticks","Nobody in the crowd can know."],["The engine needs a rhythm","It had one a second ago."]],
 start(S){const X=S.x;X.i=0;X.won=0;X.rows={};X.tol=S.lv(.13,.065);X.ball=S.mk("div","mx-ball");X.sh=S.mk("div","mx-ballsh");S.box.append(X.sh,X.ball);
  const go=()=>{if(X.won>=2||X.gone)return S.finish({won:X.won>=2,line:"We held the beat "+X.won+" out of "+X.i+" times.",rows:X.rows});X.taps={};X.from={};X.bpm=Math.round(S.lv(88,112)+X.i*S.lv(8,16));X.T=60000/X.bpm;X.quiet=false;S.clear();S.meter(X.won/2,"Beat "+(X.i+1)+" · "+X.won+" of 2");S.big("Tap along","");S.pad({t:"beat",l:"Tap",q:"Tap along, then keep going",key:X.i});
   const hit=k=>{X.ball.style.setProperty("--b",X.T+"ms");X.ball.classList.remove("hit");void X.ball.offsetWidth;X.ball.classList.add("hit");S.tone(120,.14,{to:62,vol:.6});S.tone(1900,.03,{type:"square",vol:.05});if(k===7)S.big("Keep going!","")};
   for(let k=0;k<8;k++)S.after(900+k*X.T,()=>hit(k));
   S.after(900+7.6*X.T,()=>{X.quiet=true;X.ball.classList.add("gone");S.pl.forEach(p=>X.from[p.pid]=(X.taps[p.pid]||{n:0}).n)});S.after(900+16.4*X.T,close)};
  const close=()=>{X.ball.classList.remove("gone");X.quiet=false;let ok=0,best=null;S.pl.forEach(p=>{const q=X.taps[p.pid],k=q?Math.min(8,q.n-(X.from[p.pid]||0)):0,ts=q&&k?q.ts.slice(-k):[],iv=ts.slice(1).map((t,i)=>t-ts[i]),e=iv.length>=4?iv.reduce((a,b)=>a+Math.abs(b-X.T),0)/iv.length/X.T:9;const g=e<=X.tol;if(g){ok++;plus(X.rows,p.pid)}if(e<9&&(!best||e<best.e))best={p,e};S.mark(p.pid,g?"ok":"bad",e<9?Math.max(0,Math.round(100-e*100))+"%":"no beat")});
   const good=ok>=half(S);if(good)X.won++;else X.gone=S.miss();if(best)plus(X.rows,best.p.pid);S.big(good?"In the pocket!":"We lost it",best?best.p.name+" was the steadiest.":"");S.snd(good?"ding":"scratch",{vol:.35},good?"accept":"reject");S.pad({t:"word",big:good?"In the pocket!":"We lost it",key:"r"+X.i});X.i++;S.after(2800,go)};go()},
 tap(S,p,m){const X=S.x;if(m.key!==X.i||!Array.isArray(m.ts))return;X.taps[p.pid]={n:Number(m.n)||0,ts:m.ts.map(Number).slice(-12)};if(!X.quiet)S.mark(p.pid,"in")},
 cpu(S,p){const X=S.x;if(!X.quiet||X.taps[p.pid])return null;const w=Math.random()<.7?.05:.2,ts=[];let t=0;for(let k=0;k<8;k++){t+=X.T*(1+between(-w,w)*1.6);ts.push(t)}X.from[p.pid]=0;return {key:X.i,ts,n:8}}},

/* ---------- moving together ---------- */
{id:"rocks",name:"The Shortcut",tag:"team",kinds:["aim"],secs:28,late:"end",bed:["racer","peak"],bg:"space",say:"Pick a lane. The ship goes where most of us point.",
 frames:[["Who said this was a shortcut?","Rocks. So many rocks."],["The scenic route","The scenery is trying to hit us."],["Fly through the middle of it","Everybody has a steering wheel. That's the problem."]],
 start(S){const X=S.x;X.v={};X.y=2;X.hits=0;X.rows={};X.r=[];X.next=1;X.f=S.mk("div","mx-field");for(let i=0;i<5;i++){const l=S.mk("div","mx-air");l.append(S.mk("b","",String(i+1)),S.mk("span"));X.f.append(l)}X.ship=S.mk("div","mx-flyer");X.ship.append(img(S,"avatars/ship/rover.webp"));X.f.append(X.ship);S.box.append(X.f);X.safe=2;X.moved=0;S.pad({t:"btns",q:"Where to?",b:[1,2,3,4,5].map(i=>({l:"Lane "+i})),cols:1,once:1,change:1})},
 tap(S,p,m){if(m.v>=0&&m.v<5)S.x.v[p.pid]=Math.floor(m.v)},
 cpu(S,p){const X=S.x,w=X.r.find(r=>!r.done);if(!w||!S.soon(p,"w"+w.id,.2,1.1)||(X.cw=X.cw||{})[p.pid]===w.id)return null;X.cw[p.pid]=w.id;return {v:Math.random()<.72?S.pick([0,1,2,3,4].filter(i=>!w.b.includes(i))):rnd(5)}},
 tick(S){const X=S.x,t=S.t,c=[0,0,0,0,0];Object.values(X.v).forEach(i=>c[i]++);const m=Math.max(...c);
  if(m&&t-X.moved>S.lv(.26,.2)){const to=c.map((n,i)=>n===m?i:-1).filter(i=>i>=0).sort((a,b)=>Math.abs(a-X.y)-Math.abs(b-X.y))[0];if(to!==X.y){X.y+=Math.sign(to-X.y);X.moved=t}}
  X.ship.style.top=X.y*20+"%";[...X.f.querySelectorAll(".mx-air>span")].forEach((e,i)=>{const w=S.pl.filter(p=>X.v[p.pid]===i),k=w.map(p=>p.pid).join();if(e.dataset.k!==k){e.dataset.k=k;e.textContent="";w.slice(0,8).forEach(p=>e.append(S.AV.el(p.av,"idle","",p.name)))}});
  if(t>=X.next&&S.left>3){const open=S.pick([X.safe-2,X.safe-1,X.safe+1,X.safe+2,X.safe].filter(i=>i>=0&&i<5)),n=Math.min(4,2+rnd(Math.round(S.lv(1,3))+1)),b=S.shuffle([0,1,2,3,4].filter(i=>i!==open)).slice(0,n);X.safe=open;const w={id:t,b,x:108,v:100/S.lv(4.2,2.3),e:b.map(i=>{const e=S.mk("div","mx-rock");e.style.top=i*20+"%";X.f.append(e);return e})};X.r.push(w);X.next=t+S.lv(2.5,1.35);S.snd("meteor-pass",{vol:.16,len:1.6})}
  X.r.forEach(w=>{w.x-=w.v*.1;w.e.forEach(e=>e.style.left=w.x+"%");if(!w.done&&w.x<17){w.done=1;const hit=w.b.includes(X.y);S.pl.forEach(p=>{if(X.v[p.pid]!=null&&!w.b.includes(X.v[p.pid]))plus(X.rows,p.pid)});
    if(hit){X.hits++;X.gone=S.miss();S.snd("dragon-hit",{vol:.6},"slam");X.f.classList.remove("shake");void X.f.offsetWidth;X.f.classList.add("shake");w.e[w.b.indexOf(X.y)].classList.add("boom")}else S.snd("transition-fast",{vol:.2},"swoosh")}if(w.x<-12&&!w.gone){w.gone=1;w.e.forEach(e=>e.remove())}});
  S.meter(t/S.secs,X.hits?X.hits+(X.hits===1?" dent":" dents"):"Not a scratch");if(X.gone)S.finish({won:false,line:"She's going to need a new everything.",rows:X.rows})},
 end(S){S.finish({won:true,line:S.x.hits?S.x.hits+(S.x.hits===1?" dent.":" dents.")+" Nobody tell the League.":"Not one scratch.",rows:S.x.rows})}},

{id:"echo",name:"Echo",max:150,tag:"team",kinds:["memory"],secs:0,bed:null,suite:"chess",bg:"crystal",say:"Watch the order. Your signs are on your phone. Press yours when it's their turn.",
 frames:[["The crystals want it back","Same notes, same order, all of us."],["It's a door, and it hums","Hum it back. Together."],["Blip taught us a song","It's short. At first."]],
 start(S){const X=S.x;X.goal=Math.round(S.lv(5,9));X.len=3;X.bad=0;X.rows={};X.own=SIGNS.map(()=>[]);const l=S.shuffle(S.pl);for(let i=0;i<Math.max(4,l.length);i++)X.own[i%4].push(l[i%l.length].pid);
  const g=S.mk("div","mx-echo");X.e=SIGNS.map((s,i)=>{const d=S.mk("div");d.style.setProperty("--c",s[3]);const w=S.mk("span");X.own[i].slice(0,5).forEach(id=>{const p=S.who(id);w.append(S.AV.el(p.av,"idle","",p.name))});d.append(S.mk("i","",s[0]),S.mk("b","",s[1]),w);g.append(d);return d});S.box.append(g);X.seq=[];while(X.seq.length<X.goal)X.seq.push(rnd(4));
  X.lit=i=>{const e=X.e[i];e.classList.remove("lit");void e.offsetWidth;e.classList.add("lit");S.tone(SIGNS[i][2]/2,.42,{vol:.4});S.tone(SIGNS[i][2],.3,{vol:.12,type:"sine"})};
  X.pads=on=>{const m={};S.hum.forEach(p=>{const b=[];SIGNS.forEach((s,i)=>{if(X.own[i].includes(p.pid))b.push({l:s[1],i:s[0],v:i})});m[p.pid]={t:"btns",q:on?"Your turn? Press it":"Watch the TV",b,cols:1}});S.pad({t:"word",big:"Watch"},m)};
  X.show=()=>{X.at=-1;X.turn=false;X.pads(false);S.big("Watch","");S.meter((X.len-3)/(X.goal-2),X.len+" in a row");const d=S.lv(720,430);for(let k=0;k<X.len;k++)S.after(900+k*d,()=>X.lit(X.seq[k]));S.after(1000+X.len*d,()=>{X.at=0;X.turn=true;X.w=S.t;S.big("Now us!","");X.pads(true)})};
  X.miss=line=>{X.turn=false;X.bad++;const out=S.miss();S.snd("buzzer-wrong",{vol:.35},"reject");if(out)return S.finish({won:false,line:"We got to "+(X.len-1)+" in a row.",rows:X.rows});S.big(line,"Same signs, one more time.");S.after(1700,X.show)};X.show()},
 tap(S,p,m){const X=S.x;if(!X.turn||!X.own[m.v]||!X.own[m.v].includes(p.pid))return;X.lit(m.v);if(m.v!==X.seq[X.at]){S.mark(p.pid,"bad");return X.miss("Wrong one!")}plus(X.rows,p.pid);S.mark(p.pid,"ok");X.w=S.t;X.at++;
  if(X.at>=X.len){X.turn=false;X.len++;S.after(500,()=>{S.clear();if(X.len>X.goal)return S.finish({won:true,line:X.goal+" in a row. Sahab is impressed.",rows:X.rows});S.big("Longer!","");S.snd("ding",{vol:.3},"accept");S.after(900,X.show)})}},
 cpu(S,p){const X=S.x;if(!X.turn)return null;const i=X.seq[X.at];if(!X.own[i].includes(p.pid))return null;const shared=X.own[i].some(id=>!S.who(id).cpu);return S.soon(p,"e"+X.len+"|"+X.at+"|"+X.bad,shared?2.4:.35,shared?3.2:.9)?{v:Math.random()<.97?i:(i+1)%4}:null},
 tick(S){const X=S.x;if(X.turn&&S.t-X.w>5.5)X.miss("Whose turn was that?")}},

{id:"potato",name:"Hot Package",tag:"team",kinds:["quick"],min:3,secs:34,bed:["floor","peak"],bg:["market","harbor","beale"],say:"Got the package? Throw it to somebody. Quick, before it pops.",
 frames:[["Special delivery","It ticks. Don't be holding it."],["The Static mailed us something","Keep it moving until it runs out."],["Who ordered this?","Nobody. Pass it."]],
 start(S){const X=S.x;X.goal=Math.round(S.lv(12,24));X.n=0;X.bad=0;X.rows={};X.hold=S.lv(4.2,2.3);const r=S.mk("div","mx-ring");X.pl=S.pl.slice(0,10);X.at={};X.pl.forEach((p,i)=>{const a=i/X.pl.length*Math.PI*2-Math.PI/2,x=50+Math.cos(a)*40,y=50+Math.sin(a)*38,f=S.mk("div","mx-seat");f.style.left=x+"%";f.style.top=y+"%";f.append(S.AV.el(p.av,"idle","lg",p.name),S.mk("span","",p.name));r.append(f);X.at[p.pid]={x,y,f}});X.box=S.mk("div","mx-pack","📦");r.append(X.box);S.box.append(r);
  X.to=(pid,from)=>{X.who=pid;X.from=from;X.w=S.t;const q=X.at[pid];X.box.style.left=q.x+"%";X.box.style.top=q.y+"%";Object.values(X.at).forEach(v=>v.f.classList.toggle("has",v===q));const o=S.shuffle(X.pl.filter(p=>p.pid!==pid&&(p.pid!==from||X.pl.length<3))).slice(0,3);X.o=o;const m={};if(!S.who(pid).cpu)m[pid]={t:"btns",q:"You've got it! Throw it!",b:o.map(p=>({l:p.name,av:p.av,p:p.pid})),cols:1,once:1,key:X.n+"|"+X.bad};S.pad({t:"word",big:"Hands ready",sub:"It could come to you next"},m)};X.to(S.pick(S.hum.filter(p=>X.at[p.pid]).concat(X.pl.slice(0,1))).pid);S.meter(0,"0 of "+X.goal+" throws")},
 tap(S,p,m){const X=S.x;if(X.who!==p.pid||X.pop||!X.o[m.v])return;X.n++;plus(X.rows,p.pid);S.snd("transition-fast",{vol:.22,rate:1.3},"swoosh");S.meter(X.n/X.goal,X.n+" of "+X.goal+" throws");if(X.n>=X.goal){X.box.classList.add("safe");return S.finish({won:true,line:"It stopped ticking. It was socks.",rows:X.rows})}X.to(X.o[m.v].pid,p.pid)},
 cpu(S,p){const X=S.x;return X.who===p.pid&&!X.pop&&S.soon(p,"p"+X.n+"|"+X.bad,.7,Math.min(2,X.hold-.3))?{v:rnd(X.o.length)}:null},
 tick(S){const X=S.x;if(X.pop)return;const h=S.t-X.w;X.box.style.setProperty("--h",Math.min(1,h/X.hold).toFixed(2));if(Math.floor(h*(h>X.hold*.6?6:3))!==X.k){X.k=Math.floor(h*(h>X.hold*.6?6:3));S.snd("tick-hi",{vol:.22},"tick")}
  if(h>=X.hold){X.pop=1;X.bad++;const out=S.miss();S.mark(X.who,"bad","pop!");S.snd("impact",{vol:.6},"slam");X.box.classList.add("pop");if(out)return S.finish({won:false,line:"There's confetti in everything.",rows:X.rows});S.big("Pop!",S.who(X.who).name+" held on too long.");S.after(1500,()=>{X.pop=0;X.box.classList.remove("pop");S.big("");S.mark(X.who,"");X.to(S.pick(X.pl.filter(p=>p.pid!==X.who)).pid)})}},
 end(S){S.finish({won:false,line:S.x.n+" of "+S.x.goal+" throws.",rows:S.x.rows})}},

{id:"saywhat",name:"Say What?!",tag:"team",kinds:["word"],secs:50,bed:["escape","peak"],bg:"deck",open:"ship-alarm",say:"Shout what your phone tells you. The right button is probably on somebody else's phone.",
 frames:[["Red alert, sort of","The buttons have names now. Somebody let the kids label them."],["Morpheus lost the manual","Everybody got one page of it."],["Hands on the console","Use your outside voice."]],
 start(S){const X=S.x,T=S.T.knobs,h=S.hum.slice(0,12);X.h=h;X.rows={};X.n=0;X.bad=0;X.goal=Math.max(6,Math.round(h.length*S.lv(4,7)));X.max=Math.max(2,Math.ceil((3+h.length)/3));X.life=S.lv(15,8);const per=h.length>6?3:4,at=2*rnd(18),pairs=[];for(let i=0;i<18;i++)pairs.push([T[(at+i*2)%36],T[(at+i*2+1)%36]]);const pr=S.shuffle(pairs),twins=S.L>3,all=twins?S.shuffle(pr.slice(0,Math.ceil(h.length*per/2)).flat()):pr.map(p=>p[rnd(2)]).concat(pr.map(p=>p[1])).filter((x,i,a)=>a.indexOf(x)===i);
  X.k={};h.forEach((p,i)=>X.k[p.pid]=all.slice(i*per,i*per+per));X.ord={};X.paint=()=>{const m={};h.forEach(p=>m[p.pid]={t:"say",o:X.ord[p.pid]?X.ord[p.pid].t:"…",b:X.k[p.pid].map(k=>({l:k[1]})),cols:2});S.pad({t:"word",big:"Watch the TV"},m)};
  X.give=p=>{const busy=Object.values(X.ord).map(o=>o.k),o=h.length>1?h.filter(q=>q.pid!==p.pid):h,q=S.shuffle(o.flatMap(q=>X.k[q.pid].map(k=>({k,who:q.pid})))).find(z=>!busy.includes(z.k));if(q)X.ord[p.pid]={k:q.k,t:q.k[0]+" the "+q.k[1]+"!",at:S.t}};
  h.forEach(X.give);X.log=S.mk("div","mx-log");S.box.append(X.log);X.paint();S.meter(0,"0 of "+X.goal+" done")},
 tap(S,p,m){const X=S.x,k=(X.k[p.pid]||[])[m.v];if(!k)return;const r=Object.keys(X.ord).find(id=>X.ord[id].k===k);
  if(!r){X.wrong=(X.wrong||0)+1;S.snd("hud-reject",{vol:.3},"reject");S.mark(p.pid,"bad","not that one");if(X.wrong%3===0)this.miss(S,p.name+" is just pressing things now.");return}
  X.n++;plus(X.rows,p.pid);plus(X.rows,r);const l=S.mk("p","ok",X.ord[r].t.replace("!","")+": done");X.log.prepend(l);while(X.log.children.length>4)X.log.lastChild.remove();S.mark(p.pid,"ok");S.snd("ui-confirm",{vol:.4},"accept");delete X.ord[r];S.meter(X.n/X.goal,X.n+" of "+X.goal+" done");if(X.n>=X.goal)return S.finish({won:true,line:"Everything is fine. Nobody knows why.",rows:X.rows});X.give(S.who(r));X.paint()},
 miss(S,t){const X=S.x;X.bad++;const l=S.mk("p","no",t);X.log.prepend(l);while(X.log.children.length>4)X.log.lastChild.remove();if(X.bad%X.max===0&&S.miss("Too many mistakes!"))S.finish({won:false,line:"The ship did a full spin. We're okay.",rows:X.rows})},
 tick(S){const X=S.x;let ch=0;X.h.forEach(p=>{const o=X.ord[p.pid];if(o&&S.t-o.at>X.life){delete X.ord[p.pid];S.snd("alarm-ring",{vol:.22,len:.7},"reject");this.miss(S,"Nobody did it: "+o.t.replace("!",""));X.give(p);ch=1}else if(!o){X.give(p);if(X.ord[p.pid])ch=1}});if(ch)X.paint()},
 end(S){S.finish({won:false,line:S.x.n+" of "+S.x.goal+" done.",rows:S.x.rows})}},

/* ---------- think ---------- */
{id:"headcount",name:"Head Count",tag:"brain",kinds:["memory","guess"],secs:0,bed:["runback","main"],bg:["harbor","jungle","dunes"],say:"Count the Sahabs. Only the Sahabs.",...Q,
 frames:[["There's more than one Sahab","The copy machine was left on."],["Parade of cats","Count fast. They don't line up."],["How many got out?","The door was open for two seconds."]],
 start(S){quiz(S,{need:2,make:(S,i)=>{const n=Math.round(S.lv(5,11))+rnd(5)+i,ms=S.lv(5200,4000);return {q:"How many Sahabs?",pre:ms+1500,wait:"Count!",waitSub:"Eyes on the TV",secs:9,cols:2,show:1,
   draw(b){const w=S.mk("div","mx-run");b.append(w);const mix=[];for(let k=0;k<n;k++)mix.push(1);for(let k=0;k<Math.round(S.lv(2,8));k++)mix.push(0);S.shuffle(mix).forEach((c,k)=>{const e=S.mk("span",c?"":"no");e.append(c?S.AV.el("sahab","run","xl full"):img(S,"avatars/ship/rover.webp"));e.style.cssText="top:"+(rnd(70)+2)+"%;animation-delay:"+Math.round(k/mix.length*(ms-1500))+"ms;animation-duration:"+Math.round(between(1700,2500))+"ms";w.append(e)});S.snd("transition-air",{vol:.3},"whoosh")},
   ...(()=>{const lo=n-rnd(4),o=[0,1,2,3].map(k=>lo+k),r=o.indexOf(n);return {opts:o.map(x=>({l:String(x)})),judge:rightIs(S,r,"There were "+n+"."),cpu:smart(S,r,4,.55)}})()}}})}},

{id:"oddone",name:"Spot the Fake",tag:"brain",kinds:["aim","guess"],secs:0,bed:["glitch","main"],bg:"library",say:"One face isn't like the others. Which box is it in?",...Q,
 frames:[["One of these is a copy","The Static got close. Not close enough."],["Somebody blinked","Thirty-six pictures. One mistake."],["Morpheus printed too many","And one came out wrong."]],
 start(S){let used=[];quiz(S,{need:3,make:(S,i)=>{if(used.length>4)used=[];const id=S.pick(["ennis","coral","essence","eden","sahab"].filter(x=>!used.includes(x)));used.push(id);const hard=S.L>5&&Math.random()<.6,pr=S.pick(S.L>3?[["idle","point"],["think","idle"]]:[["idle","shock"],["win","think"],["think","shock"],["point","win"]]),r=rnd(6),z=rnd(6);
   return {plain:1,q:"Which box?",secs:Math.round(S.lv(13,8)),cols:2,opts:"ABCDEF".split("").map(l=>({l})),judge:rightIs(S,r,"Box "+"ABCDEF"[r]+"."),cpu:smart(S,r,6,.6),
   ask(b){const g=S.mk("div","mx-six");for(let k=0;k<6;k++){const q=S.mk("div");q.append(S.mk("b","","ABCDEF"[k]));for(let j=0;j<6;j++){const odd=k===r&&j===z,m=img(S,S.AV.src(id,odd&&!hard?pr[1]:pr[0]));if(odd){m.className="odd"+(hard?" flip":"")}q.append(m)}g.append(q)}b.append(g)},done(b){const o=b.querySelector(".odd");if(o)o.classList.add("found")}}}})}},

{id:"cap",name:"True or Cap",tag:"brain",kinds:["word","guess"],secs:0,bed:["taboo","main"],bg:["academy","library","temple"],say:"Is it true, or is that cap?",...Q,
 frames:[["Class is in session","The teacher is Morpheus, and it has jokes."],["The Static has been editing the books","Find the lies."],["Somebody's uncle said it","That doesn't make it true. Or false."]],
 start(S){quiz(S,{need:S.L>5?4:3,make:()=>{const f=S.turn("facts",S.T.facts),r=f[1]?0:1;return {big:f[0],q:f[0],secs:11,cols:2,show:1,rest:4200,opts:[{l:"True"},{l:"Cap"}],cpu:smart(S,r,2,.6),judge:rightIs(S,r,f[2],f[1]?"True!":"That's cap!")}}})}},

{id:"missing",name:"Packing List",tag:"brain",kinds:["memory"],secs:0,bed:["wave","main"],bg:["snowtrain","market","yard"],say:"Look at everything on the table. Then one thing walks off. Which one?",...Q,
 frames:[["Did we pack everything?","We did. Then we didn't."],["Somebody took something","Sahab is walking away very slowly."],["Check the table","Now check it again."]],
 start(S){quiz(S,{need:2,make:(S,i)=>{const n=Math.round(S.lv(6,12))+i,it=S.shuffle(S.T.pack).slice(0,n),gone=it[rnd(n)],o=S.shuffle([gone].concat(S.shuffle(S.T.pack.filter(x=>!it.includes(x))).slice(0,3))),r=o.indexOf(gone),see=Math.round(S.lv(5200,4200)+n*180);
   const table=(b,l)=>{const g=S.mk("div","mx-table"+(n>9?" many":""));l.forEach(x=>{const d=S.mk("div");d.append(S.mk("i","",x[0]),S.mk("b","",x[1]));g.append(d)});b.append(g)};
   return {q:"What's gone?",pre:see+900,wait:"Remember it all",waitSub:"Eyes on the TV",secs:12,cols:2,opts:o.map(x=>({l:x[1],i:x[0]})),draw(b){table(b,it);S.after(see,()=>{b.textContent="";S.snd("glitch-cloak",{vol:.4},"whoosh")})},ask(b){b.textContent="";table(b,S.shuffle(it.filter(x=>x!==gone)))},judge:rightIs(S,r,gone[1]+" "+gone[0]),cpu:smart(S,r,4,.6)}}})}},

/* ---------- talk, or don't ---------- */
{id:"samebrain",name:"Same Brain",tag:"talk",kinds:["word"],secs:0,bed:["wave","peak"],bg:["cloud","shrooms","dome"],say:"No talking. Everybody pick, and try to match.",...Q,
 frames:[["One family, one brain","Prove it. No talking."],["The Static wants us all to agree","So let's see if we even can."],["Read the room","With your mouth closed."]],
 start(S){quiz(S,{need:S.L>7?4:S.L>3?3:2,line:(w,n)=>"We matched "+w+" out of "+n+" times.",make:()=>{const q=S.turn("same",S.T.same),lead=()=>{const c=[0,0,0,0];S.hum.forEach(h=>{const v=S.x.v[h.pid];if(v!=null)c[v]++});return c.indexOf(Math.max(...c))};
   return {big:q[0],q:q[0],secs:12,show:1,after:1,cols:1,opts:q[1].map(l=>({l})),cpu:()=>Math.random()<.6?lead():rnd(4),judge:v=>{const c=[0,0,0,0];Object.values(v).forEach(i=>c[i]++);const m=Math.max(...c),r=c.indexOf(m),need=S.pl.length<4?S.pl.length:Math.ceil(S.pl.length*.6),ok=m>=need&&S.pl.length>1||S.pl.length===1&&m>0;return {ok,right:m>1?r:null,good:m>1?S.pl.filter(p=>v[p.pid]===r).map(p=>p.pid):[],line:ok?m+" of "+S.pl.length+" said "+q[1][r]+".":"We needed "+need+" to match.",head:ok?"Same brain!":"Who raised you?"}}}}})}},

{id:"whowould",name:"Who Would",tag:"talk",kinds:["guess"],people:2,min:3,secs:0,bed:["copycat","main"],bg:["beale","stadium","carnival"],say:"Vote for the person who would. Match the room to win the round.",...Q,
 frames:[["We all know who","Say it with your phone."],["The League needs it in writing","Which one of you would do this?"],["No names","Okay, some names."]],
 start(S){const who=S.pl.length>8?S.hum.concat(S.pl.filter(p=>p.cpu)).slice(0,8):S.pl;quiz(S,{need:2,line:(w,n)=>"We agreed "+w+" out of "+n+" times.",make:()=>{const t=S.turn("who",S.T.who);return {big:"Who would "+t+"?",q:"Who would "+t+"?",secs:15,show:1,after:1,cols:2,opts:who.map(p=>({l:p.name,av:p.av,p:p.pid})),
   cpu:()=>{const v=Object.values(S.x.v);return v.length&&Math.random()<.6?S.pick(v):rnd(who.length)},judge:v=>{const c=who.map((_,i)=>Object.values(v).filter(x=>x===i).length),m=Math.max(...c),r=c.indexOf(m),tie=c.filter(x=>x===m).length>1,ok=m>=half(S)&&!tie;return {ok,right:tie?null:r,good:tie?[]:S.pl.filter(p=>v[p.pid]===r).map(p=>p.pid),head:tie?"Too close to call":ok?who[r].name+". Obviously.":who[r].name+", maybe",line:tie?"The room is split.":m+(m===1?" vote":" votes")+" for "+who[r].name+"."}}}}})}},

{id:"showout",name:"Show Out",tag:"talk",kinds:["any"],people:2,chances:0,secs:0,bed:["buckets","main"],bg:["carnival","stadium","beale"],say:"Phones down, everybody up. Do it for real, then vote for the best one.",...Q,
 frames:[["Talent show, no notice","The judges are all of you."],["The crowd is restless","Give them something."],["Stand up","Yes, you too."]],
 start(S){const who=S.hum.slice(0,8);quiz(S,{need:1,line:()=>"The people have spoken.",make:()=>{const t=S.turn("show",S.T.show).replace(/^Everybody: /,"");return {soft:1,draw(b){S.big(t.charAt(0).toUpperCase()+t.slice(1),"Everybody, right now, for real.");const c=S.mk("b","mx-go","15");b.append(c);let k=15;const f=()=>{k--;c.textContent=k;if(k<=3)S.snd("tick-hi",{vol:.3},"tick");if(k>0)S.after(1000,f);else{c.remove();S.snd("party-cheer",{vol:.4},"win");S.big("Who did it best?","You can't vote for yourself.")}};S.after(1000,f)},
   q:"Who did it best?",pre:15300,wait:"Phone down!",waitSub:"Do it for real",secs:16,show:1,notme:1,cols:1,opts:who.map(p=>({l:p.name,av:p.av,p:p.pid})),cpu:()=>rnd(who.length),
   judge:v=>{const c=who.map((_,i)=>Object.values(v).filter(x=>x===i).length),m=Math.max(...c),top=who.filter((_,i)=>m&&c[i]===m);top.forEach(p=>plus(S.x.rows,p.pid,5));return {ok:m>0,right:m?c.indexOf(m):null,good:top.map(p=>p.pid),head:m?top.map(p=>p.name).join(" and ")+"!":"Nobody voted",line:m?"The room has decided.":"Tough crowd."}}}}})}},

/* ---------- the secret dares (GN_SIDE hands these out) ---------- */
{id:"dares",name:"Secret dares",hidden:true,eyebrow:"Secret dares",secs:0,bed:["mafia","quiet"],suite:"mafia",bg:"vault",open:"ship-comms",card:2600,frames:[["Check your phone","Everybody just got a dare. Don't show anybody."],["Incoming message","For your eyes only. Yes, you."],["Blip slid you a note","Read it. Keep a straight face."]],
 start(S){const m={};S.x.ok={};Object.entries(S.o.dares).forEach(([p,x])=>m[p]={t:"dare",x});S.x.ids=Object.keys(m);S.big("Do it before the next break","If you pull it off, it's worth 2 trip points.");S.pad({t:"word",big:"Watch the TV"},m)},
 tap(S,p,m){if(m.ok){S.x.ok[p.pid]=1;S.mark(p.pid,"ok");S.snd("ui-blip",{vol:.3},"vote")}},tick(S){const X=S.x;if(!X.end&&(S.t>14||X.ids.every(i=>X.ok[i]))){X.end=1;S.finish({won:true,wait:900})}}},
{id:"judge",name:"Dares",max:160,hidden:true,eyebrow:"Secret dares",secs:0,bed:["agenda","tension"],suite:"agenda",bg:"vault",card:2400,frames:[["Time to come clean","Who did their dare?"],["The envelope, please","Let's hear about those dares."]],
 start(S){const X=S.x,d=S.o.dares;X.v={};X.st="ask";X.t=S.t;X.on=S.hum.filter(p=>d[p.pid]);const m={};X.on.forEach(p=>m[p.pid]={t:"btns",q:"Did you do it? \u201c"+d[p.pid]+"\u201d",b:[{l:"I did it"},{l:"Not this time"}],cols:1,once:1});S.big("Did you do your dare?","Answer on your phone.");S.pad({t:"word",big:"Watch the TV"},m);
  X.next=()=>{const p=X.q.shift();S.clear();if(!p){const n=X.yes||0;S.big(n?n+(n===1?" dare":" dares")+" done":"Nobody did it",n?"2 trip points each.":"The next ones will be easier. Maybe.");S.pad({t:"word",big:"Watch the TV",key:"z"});X.st="end";return S.finish({won:true,wait:2400})}
   X.st="vote";X.p=p;X.v={};X.t=S.t;S.big(p.name+": \u201c"+d[p.pid]+"\u201d","Did "+p.name+" really do it?");const b={};S.hum.filter(q=>q!==p).forEach(q=>b[q.pid]={t:"btns",q:"Did "+p.name+" do it?",b:[{l:"I saw it"},{l:"That's cap"}],cols:1,once:1,key:p.pid});S.snd("suspense-riser",{vol:.2,len:3});S.pad({t:"word",big:"Look innocent",key:p.pid},b)}},
 tap(S,p,m){const X=S.x;if(X.v[p.pid]!=null||X.st==="ask"&&!X.on.includes(p)||X.st==="vote"&&p===X.p)return;X.v[p.pid]=m.v;S.mark(p.pid,"in");S.snd("ui-blip",{vol:.3},"vote")},
 tick(S){const X=S.x;if(X.st==="ask"&&(S.t-X.t>14||X.on.every(p=>X.v[p.pid]!=null))){X.q=X.on.filter(p=>X.v[p.pid]===0).slice(0,6);X.next()}
  else if(X.st==="vote"){const o=S.hum.filter(p=>p!==X.p);if(S.t-X.t>13||o.every(p=>X.v[p.pid]!=null)&&S.t-X.t>1.5){X.st="show";const y=o.filter(p=>X.v[p.pid]===0).length,n=o.filter(p=>X.v[p.pid]===1).length,ok=y>=n;if(ok){X.yes=(X.yes||0)+1;S.give(X.p.pid,2)}S.mark(X.p.pid,ok?"ok":"bad");S.big(ok?"It counts!":"That's cap",ok?X.p.name+" gets 2 points.":"The room didn't see it.");S.snd(ok?"tada":"buzzer-wrong",{vol:.35},ok?"accept":"reject");S.pad({t:"word",big:ok?"It counts!":"That's cap",key:"s"+X.p.pid});S.after(2300,X.next)}}}}
];
return list;
})();
