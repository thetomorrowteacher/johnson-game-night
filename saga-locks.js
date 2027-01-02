/* The locks on the way into a game: one small puzzle from an escape room, right after a decision (saga.js, chooseWorld). Every phone holds a part of it, so they
   have to talk. Solved: the way opens, with a spare chance behind it. Not solved in three tries: it jams, and they go in somewhere else. Never the end of anything.
     pick({i,n})   the lock for this stop: {id, hard, say}. They take turns; the first stop of a night is easy, the last one is hard
     open(lock)    plays it: true open, false jammed, null skipped or nobody on a phone
   Each one is a hidden mini game (see the top of side.js) called lock-<id>. For one phone up to about ten:
     dials     a dial for everybody, and somebody else knows where it goes · letters  everybody holds letters of one word · path  a row of lights to play back
     wires     everybody knows one thing about the right wire · scale  everybody has a weight, and the door wants an exact number · same  pick the same thing without a word
   The puzzles are made by make.*, without anything on the screen, so tools/check-saga.js can see that each can be solved. */
window.GN_SAGA_LOCKS=(function(){
"use strict";
const rnd=n=>Math.floor(Math.random()*n),pick=l=>l[rnd(l.length)],mix=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=rnd(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const SIGN=[["⭐","star"],["🌙","moon"],["🐟","fish"],["🔔","bell"]];
const LIGHT=[["⭐","Star","#ffc62e",523],["🌙","Moon","#43e0ff",392],["❤️","Heart","#ff7ac0",659],["🍀","Clover","#54e0a0",784]];
const WIRE=[["Red","#ff5a4d"],["Blue","#4f8dff"],["Yellow","#ffc62e"],["Green","#4fd18b"],["White","#fff8e6"],["Pink","#ff7ac0"]];
const WORDS=[[["HOME","It's where we're trying to get to."],["SHIP","We live on it."],["MOON","Big Mama's kitchen is on it."],["STAR","Mr. Banneker counted these."],["SONG","It has a verse, and a bridge."],["DOOR","You're looking at one."],["GAME","We're about to play one."],["CATS","Sahab is one of these."]],
  [["FAMILY","All of us, together."],["PLANET","We live on one. We just can't find it."],["SIGNAL","Blip is one."],["COUSIN","Everybody here has at least forty."],["SILENCE","It's what the Static likes best."],["KITCHEN","It's where every party ends up."],["CAPTAIN","Sahab says it's her."],["DRAGON","Smokey is one."]]];
const SAME=[["Breakfast",["🥞 Pancakes","🍕 Pizza","🍣 Sushi","🥗 Salad"]],["Something loud",["🥁 Drums","🪶 A feather","🧦 A sock","🕯️ A candle"]],["A good pet",["🐈 Cat","🦈 Shark","🐝 Bee","🐘 Elephant"]],["Summer",["☀️ Sun","⛄ Snowman","🧤 Gloves","🍂 Leaves"]],["What you take to the beach",["🏖️ Towel","🧊 Ice skates","🎿 Skis","🪑 Armchair"]],["Dessert",["🍰 Cake","🍦 Ice cream","🍪 Cookies","🥧 Pie"]],["Home",["🏠 A house","🍲 Dinner","🛋️ The couch","👵 Grandma"]],["Something round",["🏀 A ball","🌕 The moon","🍩 A donut","🪙 A coin"]],["Music",["🎷 Saxophone","🎤 Microphone","🥁 Drums","🎹 Piano"]],["Something scary",["🕷️ A spider","👻 A ghost","🦷 The dentist","🌩️ Thunder"]]];
const list=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" or "+l[l.length-1];

/* ---------- the puzzles ---------- */
const make={
  /* p phones. goal[k]: where dial k goes; own[k]: whose it is; know[p]: what each phone knows */
  dials(p,hard){const n=Math.max(3,Math.min(8,p)),goal=Array.from({length:n},()=>rnd(4)),at=goal.map(g=>(g+1+rnd(3))%4),own=goal.map((_,k)=>k%p),know=Array.from({length:p},()=>[]);
    goal.forEach((g,k)=>know[(own[k]+1)%p].push("Dial "+(k+1)+(hard?" isn't on the "+list(mix(SIGN.filter((_,j)=>j!==g)).map(x=>x[1]))+".":" goes on the "+SIGN[g][1]+".")));return {n,goal,at,own,know}},
  letters(p,hard){const [word,clue]=pick(WORDS[hard?1:0]),has=Array.from({length:p},()=>[]);mix(word.split("").map((c,i)=>({c,i}))).forEach((x,k)=>has[k%p].push(x));return {word,clue,has}},
  path(p,hard){const n=hard?6:4,seq=[];while(seq.length<n){const x=rnd(4);if(seq[seq.length-1]!==x)seq.push(x)}return {seq,own:Array.from({length:p},(_,i)=>p>=4?[i%4]:[0,1,2,3].filter(k=>k%p===i))}},
  wires(p,hard){const n=hard?6:4,w=mix(WIRE.map((_,i)=>i)).slice(0,n).map(c=>({c,s:Math.random()<.5})),t=rnd(n),nm=i=>WIRE[w[i].c][0].toLowerCase();
    const all=[[w[t].s?"It has stripes.":"It has no stripes.",i=>w[i].s===w[t].s],[t===0||t===n-1?"It's the first or the last one.":"It isn't the first or the last one.",i=>(i===0||i===n-1)===(t===0||t===n-1)]];
    w.forEach((_,j)=>{if(j===t)return;all.push(["It isn't the "+nm(j)+" one.",i=>i!==j],[t<j?"It's somewhere left of "+nm(j)+".":"It's somewhere right of "+nm(j)+".",i=>t<j?i<j:i>j])});
    let left=w.map((_,i)=>i);const use=[],spare=[];mix(all).forEach(c=>{const l=left.filter(c[1]);if(left.length>1&&l.length<left.length){use.push(c);left=l}else spare.push(c)});
    while(use.length<p&&spare.length)use.push(spare.pop());const know=Array.from({length:p},()=>[]);use.forEach((c,k)=>know[k%p].push(c[0]));return {w,t,use,know}},
  scale(p,hard){const n=Math.max(p<3?4:3,p),kg=Array.from({length:n},()=>1+rnd(hard?9:5)),k=Math.max(1,Math.min(n-1,Math.round(n/2)+(rnd(3)-1))),on=mix(kg.map((_,i)=>i)).slice(0,k);return {kg,own:kg.map((_,i)=>i%p),want:on.reduce((s,i)=>s+kg[i],0),on}},
  same(p,hard){return {need:hard?3:2,q:mix(SAME.slice(0,hard?10:7)).slice(0,hard?6:5)}}
};

/* ---------- the door ---------- */
const hardOf=S=>S.L>5;
function door(S,say){const d=S.mk("div","lk-door");d.append(S.mk("i","a"),S.mk("i","b"));S.box.append(d);const h=S.mk("p","lk-say",say);S.box.append(h);S.x.door=d;S.x.say=h;S.x.over=false;const f=S.mk("div","lk-face");S.box.append(f);return S.x.face=f}
function open(S){if(S.x.over)return;S.x.over=true;S.pl.forEach(p=>{if(!p.cpu)S.mark(p.pid,"ok")});S.meter(1,"Unlocked");S.snd("hud-code-lock",{vol:.5},"good");S.pad({t:"word",big:"It's open!",sub:"Look up."});
  S.after(500,()=>{S.box.classList.add("lk-open");S.x.say.textContent="It's open!";S.snd("metal-door",{vol:.5},"whoosh")});S.after(2300,()=>S.finish({won:true}))}
/* one try gone; after the last one it jams */
function wrong(S,text){if(S.x.over)return true;S.snd("hud-reject",{vol:.45},"reject");S.x.door.classList.remove("bad");void S.x.door.offsetWidth;S.x.door.classList.add("bad");if(S.miss(text)){jam(S);return true}return false}
function jam(S){if(S.x.over)return;S.x.over=true;S.x.say.textContent="Something clicks, and it jams shut.";S.pad({t:"word",big:"It jammed",sub:"There's another way in."});S.snd("ship-door",{vol:.45},"reject");S.after(1900,()=>S.finish({won:false}))}
const late=S=>{if(S.x.over)return S.finish({won:false});S.x.over=true;S.pad({t:"word",big:"It jammed",sub:"There's another way in."});S.finish({won:false,wait:600})};
const lock=(id,name,frame,o)=>Object.assign({id:"lock-"+id,name,hidden:true,eyebrow:"Locked",secs:75,chances:3,card:3800,bed:["escape","main"],suite:"escape",bg:"vault",open:"hud-code-lock",frames:[[name,frame]],end:late},o);
const people=S=>S.hum.length;

const DEFS=[
lock("dials","The dials","Set every dial, then pull the handle. Somebody else knows where yours goes.",{
  start(S){const x=Object.assign(S.x,make.dials(people(S),hardOf(S)));door(S,"Ask around: who knows where your dial goes?");
    x.el=x.at.map((_,k)=>{const d=S.mk("div","lk-dial"),p=S.hum[x.own[k]];d.append(S.mk("b","","Dial "+(k+1)),S.mk("i"),S.mk("span","",p.name));x.face.append(d);return d});this.draw(S)},
  draw(S){const x=S.x;x.el.forEach((d,k)=>{d.querySelector("i").textContent=SIGN[x.at[k]][0];d.style.setProperty("--t",x.at[k])});
    S.pad({t:"word",big:"Look up"},Object.fromEntries(S.hum.map((p,i)=>[p.pid,{t:"btns",cols:1,q:"You know this. Say it out loud:",note:x.know[i].join(" ")||"Nothing. Help the others.",b:x.own.map((o,k)=>o===i&&{l:"Turn dial "+(k+1),i:SIGN[x.at[k]][0],v:k}).filter(Boolean).concat({l:"Pull the handle",v:"go"})}])))},
  tap(S,p,m){const x=S.x;if(x.over||S.now()<(x.wait||0))return;const i=S.hum.indexOf(p);
    if(m.v==="go"){x.wait=S.now()+1500;if(x.at.every((v,k)=>v===x.goal[k]))return open(S);const n=x.at.filter((v,k)=>v===x.goal[k]).length;x.say.textContent=n+" of "+x.n+" dials are right.";return wrong(S,"Not yet.")}
    if(x.own[m.v]!==i)return;x.at[m.v]=(x.at[m.v]+1)%4;S.snd("tick-lo",{vol:.4},"tick");this.draw(S)}}),
lock("letters","The password","You each hold some letters. Spell the word, one letter at a time.",{
  start(S){const x=Object.assign(S.x,make.letters(people(S),hardOf(S)));x.k=0;door(S,x.clue);x.el=x.word.split("").map(()=>{const d=S.mk("div","lk-slot");x.face.append(d);return d});this.draw(S)},
  draw(S){const x=S.x;x.el.forEach((d,k)=>{d.textContent=k<x.k?x.word[k]:"";d.classList.toggle("in",k<x.k);d.classList.toggle("now",k===x.k)});
    S.pad({t:"word",big:"Look up"},Object.fromEntries(S.hum.map((p,i)=>[p.pid,x.has[i].length?{t:"btns",cols:x.has[i].length>2?2:1,q:x.clue+" Tap your letter when it's next.",b:x.has[i].map(l=>({l:l.c,v:l.i}))}:{t:"word",big:"Out of letters",sub:x.clue+" Tell them what's next."}])))},
  tap(S,p,m){const x=S.x,i=S.hum.indexOf(p),l=x.has[i]&&x.has[i].find(q=>q.i===m.v);if(x.over||!l)return;
    if(l.c!==x.word[x.k]){S.mark(p.pid,"bad");S.after(900,()=>S.mark(p.pid,""));return wrong(S,"Not that letter.")}
    x.has[i]=x.has[i].filter(q=>q!==l);x.k++;S.tone(392*Math.pow(2,x.k*2/12),.3);S.meter(x.k/x.word.length,x.k+" of "+x.word.length);this.draw(S);if(x.k===x.word.length)open(S)}}),
lock("path","The lights","Watch the lights, then play them back in the same order.",{
  start(S){const x=Object.assign(S.x,make.path(people(S),hardOf(S)));door(S,"Watch.");x.el=LIGHT.map(l=>{const d=S.mk("div","lk-light");d.style.setProperty("--c",l[2]);d.append(S.mk("i","",l[0]),S.mk("b","",l[1]));x.face.append(d);return d});this.show(S)},
  lit(S,k){const e=S.x.el[k];e.classList.remove("on");void e.offsetWidth;e.classList.add("on");S.tone(LIGHT[k][3],.34)},
  show(S){const x=S.x;x.k=0;x.busy=true;x.say.textContent="Watch.";S.pad({t:"word",big:"Look up",sub:"Remember the order."});x.seq.forEach((c,i)=>S.after(900+i*850,()=>this.lit(S,c)));
    S.after(1100+x.seq.length*850,()=>{if(x.over)return;x.busy=false;x.say.textContent="Now you. Same order.";S.pad({t:"word",big:"Look up"},Object.fromEntries(S.hum.map((p,i)=>[p.pid,{t:"btns",cols:x.own[i].length>2?2:1,q:x.seq.length+" lights, in the same order. "+(S.hum.length>1?"You hold these:":""),b:x.own[i].map(k=>({l:LIGHT[k][1],i:LIGHT[k][0],v:k}))}])))})},
  tap(S,p,m){const x=S.x;if(x.over||x.busy||!LIGHT[m.v]||!x.own[S.hum.indexOf(p)].includes(m.v))return;this.lit(S,m.v);
    if(m.v!==x.seq[x.k]){S.mark(p.pid,"bad");S.after(900,()=>S.mark(p.pid,""));x.busy=true;S.meter(0,"");if(!wrong(S,"Wrong light."))S.after(1500,()=>this.show(S));return}
    x.k++;S.meter(x.k/x.seq.length,x.k+" of "+x.seq.length);if(x.k===x.seq.length)open(S)}}),
lock("wires","The wires","Only one wire opens it. Each of you knows something about it. Agree on one.",{
  start(S){door(S,"Put together what you know. Then all pick the same wire.");this.deal(S)},
  deal(S){const x=Object.assign(S.x,make.wires(people(S),hardOf(S)));x.v={};x.same=0;x.face.textContent="";x.el=x.w.map(w=>{const d=S.mk("div","lk-wire"+(w.s?" st":""));d.style.setProperty("--c",WIRE[w.c][1]);d.append(S.mk("i"),S.mk("b","",WIRE[w.c][0]),S.mk("span"));x.face.append(d);return d});
    S.hum.forEach(p=>S.mark(p.pid,""));S.pad({t:"word",big:"Look up"},Object.fromEntries(S.hum.map((p,i)=>[p.pid,{t:"btns",cols:2,once:1,change:1,q:"You know this. Say it out loud:",note:x.know[i].join(" ")||"Nothing. Help the others.",b:x.w.map((w,k)=>({l:WIRE[w.c][0],v:k}))}])))},
  tap(S,p,m){const x=S.x;if(x.over||x.busy||!x.w[m.v])return;x.v[p.pid]=m.v;x.same=S.now();S.mark(p.pid,"in",WIRE[x.w[m.v].c][0]);x.el.forEach((d,k)=>{d.lastChild.textContent="";S.hum.filter(q=>x.v[q.pid]===k).forEach(q=>d.lastChild.append(S.AV.el(q.av,"idle","",q.name)))})},
  tick(S){const x=S.x,v=S.hum.map(p=>x.v[p.pid]);if(x.over||x.busy||v[0]==null||v.some(a=>a!==v[0])||S.now()-x.same<1300)return;x.busy=true;x.el[v[0]].classList.add("cut");S.snd("tick-hi",{vol:.5},"tick");
    S.after(700,()=>{if(v[0]===x.t)return open(S);if(!wrong(S,"Not that one. New wires."))S.after(1400,()=>{x.busy=false;this.deal(S)})})}}),
lock("scale","The scale","The door opens for one exact weight. Put the right ones on.",{
  start(S){const x=Object.assign(S.x,make.scale(people(S),hardOf(S)));x.in=x.kg.map(()=>false);door(S,"Everybody knows what their own crate weighs. Work it out together.");const g=S.mk("div","lk-scale");x.g=g;g.append(S.mk("b","","0"),S.mk("span","","The door wants "+x.want));x.face.append(g);const r=S.mk("div","lk-crates");x.face.append(r);
    x.el=x.kg.map((_,k)=>{const d=S.mk("div","lk-crate"),p=S.hum[x.own[k]];d.append(S.mk("b","",String(k+1)),S.mk("span","",p.name));r.append(d);return d});this.draw(S)},
  sum:x=>x.kg.reduce((s,w,k)=>s+(x.in[k]?w:0),0),
  draw(S){const x=S.x,n=this.sum(x),hard=hardOf(S);x.g.firstChild.textContent=!n?"Empty":n===x.want?"Just right":hard?n<x.want?"Too light":"Too heavy":String(n);x.g.classList.toggle("ok",n===x.want);x.el.forEach((d,k)=>d.classList.toggle("in",x.in[k]));
    S.pad({t:"word",big:"Look up"},Object.fromEntries(S.hum.map((p,i)=>[p.pid,{t:"btns",cols:1,q:"The door wants exactly "+x.want+". Say what yours weighs.",b:x.kg.map((w,k)=>x.own[k]===i&&{l:"Crate "+(k+1)+" weighs "+w,s:x.in[k]?"It's on the scale. Tap to take it off":"Tap to put it on",v:k,on:x.in[k]}).filter(Boolean)}])))},
  tap(S,p,m){const x=S.x;if(x.over||x.own[m.v]!==S.hum.indexOf(p))return;x.in[m.v]=!x.in[m.v];x.at=S.now();S.snd("tick-lo",{vol:.5},"tick");this.draw(S)},
  tick(S){const x=S.x;if(x.over||!x.at)return;const ok=this.sum(x)===x.want;S.meter(ok?(S.now()-x.at)/1800:0,ok?"Hold it":"");if(ok&&S.now()-x.at>1800)open(S)}}),
lock("same","Same thought","All pick the same thing. And nobody says a word.",{people:2,
  start(S){const x=Object.assign(S.x,make.same(people(S),hardOf(S)));x.k=0;x.done=0;door(S,"Shh. Don't talk, don't point. Just think the same.");x.bolts=S.mk("div","lk-bolts");for(let i=0;i<x.need;i++)x.bolts.append(S.mk("i"));x.q1=S.mk("h3","lk-q");x.ops=S.mk("div","mini-opts n4");x.face.append(x.bolts,x.q1,x.ops);this.ask(S)},
  ask(S){const x=S.x,[q,o]=x.q[x.k++%x.q.length];x.v={};x.busy=false;x.q1.textContent=q;x.ops.textContent="";x.el=o.map(t=>{const d=S.mk("div","mini-opt",t);x.ops.append(d);return d});S.hum.forEach(p=>S.mark(p.pid,""));S.pad({t:"btns",cols:1,once:1,q:q+". Pick what everybody else will pick.",b:o.map((l,v)=>({l,v})),key:x.k})},
  tap(S,p,m){const x=S.x;if(x.over||x.busy||x.v[p.pid]!=null||!(m.v>=0&&m.v<4))return;x.v[p.pid]=m.v;S.mark(p.pid,"in");S.snd("tick-lo",{vol:.4},"tick");if(S.hum.some(q=>x.v[q.pid]==null))return;
    x.busy=true;S.after(700,()=>{x.el.forEach((d,k)=>{const l=S.hum.filter(q=>x.v[q.pid]===k);if(l.length){const r=S.mk("span","mini-voters");l.forEach(q=>r.append(S.AV.el(q.av,"idle","",q.name)));d.append(r)}});
      const v=S.hum.map(q=>x.v[q.pid]),ok=v.every(a=>a===v[0]);if(ok){x.el[v[0]].classList.add("right");x.bolts.children[x.done++].classList.add("in");S.snd("accept",{vol:.4},"accept");S.meter(x.done/x.need,x.done+" of "+x.need);if(x.done>=x.need)return S.after(900,()=>open(S))}
      else if(wrong(S,"Not the same."))return;S.after(2400,()=>this.ask(S))})}})
];
if(window.GN_MINI_GAMES)GN_MINI_GAMES.push(...DEFS);

const SAY={dials:"But there's a door in the way, and it has a lock with a dial for each of us.",letters:"But there's a door in the way, and it wants a password.",path:"But there's a door in the way, with four lights on it. And they're blinking at us.",wires:"But there's a door in the way, and somebody took the cover off the lock. It's all wires.",
  scale:"But there's a door in the way, with a scale in front of it. It wants an exact weight.",same:"But there's a door in the way. It only opens for people who think the same thing."};
let bag=[];
return {make,SIGN,WORDS,SAY,DEFS,
  pick({i,n}){const M=window.GN_MINI,k=Object.keys(SAY);const id=M&&M.turn?M.turn("locks",k):(bag=bag.length?bag:mix(k)).pop();return {id,hard:n>1&&i===n-1,say:SAY[id]}},
  async open(x){const M=window.GN_MINI;if(!M)return null;const play=id=>M.play({id:"lock-"+id,level:x.hard?8:2,from:"lock"});const r=await play(x.id);return !r||r.skipped?null:!!r.won}};
})();
