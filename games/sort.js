/* Get It Together (id "sort"): a word sort the whole crew does at once.
   The Static knocked the gravity out of the Floating Archive, a ring of shelves above Earth, and every word drifted off. Each wing has
   16 loose words that belong on four shelves, four to a shelf, dealt out across the phones, plus one word that belongs nowhere. That
   word is from Blip, the small signal that got away from the Static. The fourth word on a shelf checks it. The clock is the air. Air runs out: that wing is gone and so is one of three chances.
   The boards, the ten wings and their twists are in games/sort-words.js.
   There is a second, calmer way to play with stacks of cards and no clock: games/sort-cards.js. A round is one or the other (x.mode). */
(function(){
"use strict";
const ID="sort";
const D=window.GN_SORT||{says:{},wings:[]};
const WING={};D.wings.forEach(w=>WING[w.id]=w);
const LETTER="ABCD",MISS=15,HINT=20,RUSH=25,EVERY=40000;
/* how much of the air a wing gets */
const AIR={half:.8,rush:.5,mirror:1.2,dark:1.2,steal:1.2};
const PLAN={3:[[1],[2,3],[4]],5:[[1],[1],[2],[3],[4]],7:[[1],[1],[2],[2],[3],[3],[4]]};
let K=null;
const X=()=>K.H&&K.H.ext;
/* what the crew has earned (upgrades.js), when that is loaded */
const perk=id=>K.mode==="host"&&window.GN_UP&&GN_UP.ready()?GN_UP.crew(id):0;
const NUM=["No","One","Two","Three","Four","Five"];
const left=n=>NUM[n]+(n===1?" chance":" chances")+" left";
const flip=w=>[...w].reverse().join("");
/* The Card Drawers is what an ordinary night plays; the settings can switch it. A stop on a trip is always the floating shelves. */
const MODE="flaudjer:cfg:sort",cardNight=()=>{if(window.GN_TOUR&&GN_TOUR.on())return false;try{return (JSON.parse(localStorage.getItem(MODE)||"{}")||{}).mode!=="air"}catch(e){return true}};
const isCards=x=>!!x&&x.mode==="cards";
const list=a=>a.length<3?a.join(" and "):a.slice(0,-1).join(", ")+" and "+a[a.length-1];

function cfgRows(box,c,set,segRow){
  const cards=cardNight();
  box.append(segRow("How to play",[["cards","Card drawers"],["air","Floating shelves"]],cards?"cards":"air",set("mode"),cards?"Sort stacks of word cards into topics. No clock, and it gets harder level by level.":"Four shelves, sixteen words, a clock, and everybody has different words."));
  if(cards)return;
  box.append(segRow("Wings per trip",[[3,"3"],[5,"5"],[7,"7"]],c.wings,set("wings"),"Ten wings, each with its own trick. The Core is always last."));
  box.append(segRow("Air per wing",[[120,"2 min"],[180,"3 min"],[240,"4 min"]],c.air,set("air")));
  box.append(segRow("Shelf names",[["twist","Hidden in most wings"],["show","Always up"]],c.names,set("names"),"Always up is easier for little ones."));
}

/* ---------- setting up a trip ---------- */
/* The wings nobody has seen for the longest go first; `want` is a wing that has to be on this trip. */
function pickWings(n,want){
  const seen=K.H.sortSeen=K.H.sortSeen||[],age=id=>seen.lastIndexOf(id),out=[],plan=PLAN[n]||PLAN[3];
  const fresh=!seen.length;
  plan.forEach(tiers=>{
    const pool=K.shuffle(D.wings.filter(w=>tiers.includes(w.tier)&&!out.includes(w.id)).map(w=>w.id)).sort((a,b)=>age(a)-age(b));
    out.push(fresh&&!out.length?"pantry":pool[0]);
  });
  if(WING[want]&&!out.includes(want))out[plan.findIndex(t=>t.includes(WING[want].tier))]=want;
  seen.push(...out);return out;
}
function ears(){return window.GN_UP&&GN_UP.ready()?K.H.roster.filter(r=>!r.cpu&&GN_UP.has(r.pid,"sort-ear")).map(r=>r.pid):[]}
function pickBoard(id,says){
  const used=K.H.sortUsed=K.H.sortUsed||{},all=WING[id].boards.map((_,i)=>i),fits=all.filter(i=>!(WING[id].boards[i].bar||[]).includes(says));
  const u=used[id]=used[id]||[];const pool=fits.filter(i=>!u.includes(i));
  const pick=pool.length?pool[K.rnd(pool.length)]:fits.slice().sort((a,b)=>u.lastIndexOf(a)-u.lastIndexOf(b))[0];
  u.push(pick);return WING[id].boards[pick].g.map(s=>{const k=s.indexOf(":");return {name:s.slice(0,k),words:s.slice(k+1).split(",")}});
}
async function deal(ids){
  if(cardNight())return CARDS.deal(ids);
  const c=K.cfg(ID),n=PLAN[c.wings]?c.wings:3;
  const cards={};ids.forEach(id=>cards[id]={on:true});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;
  const L=D.says[n],turn=K.H.sortTrip=(K.H.sortTrip||0)+1;
  const score={};ids.forEach(id=>score[id]=0);
  K.H.ext={trip:pickWings(n,c.wing||(K.H.level&&K.H.level.id)),says:L[(turn-1)%L.length].split(" "),idx:-1,lives:GN_TOUR.left(ID),score,done:[],air:Math.round((c.air||180)*(1+.1*perk("clock"))),names:c.names,friend:K.H.sortDoor==="in",door:null};
  K.H.ext.max=Math.max(K.H.ext.lives,GN_TOUR.full());
  startWing();
}
function startWing(){
  const x=X();x.idx++;const id=x.room=x.trip[x.idx],w=WING[id],g=pickBoard(id,x.says[x.idx]);
  x.twist=w.twist;x.groups=g.map(q=>q.name);
  x.words=K.shuffle(g.flatMap((q,i)=>q.words.map(t=>({w:t,g:i}))).concat({w:x.says[x.idx],g:-1})).map(o=>Object.assign(o,{at:-1,by:[]}));
  /* which name hangs over which shelf, when names are up */
  const up=x.names==="show"&&w.twist!=="vowels"?4:w.twist==="labels"||w.twist==="vowels"?4:w.twist==="half"?Math.min(4,2+perk("sort-label")):Math.min(4,perk("sort-label")),order=K.shuffle([0,1,2,3]);
  x.shelves=[0,1,2,3].map(i=>({pin:i<up?order[i]:null,lit:null}));
  x.told=[];x.gone=false;x.note=null;x.moved=0;x.doneAt=0;x.end=null;x.miss=MISS-4*Math.min(2,perk("sort-hands"));x.ears=ears();
  hand();
  /* the cut scene plays first; if somebody skips it, the count to three starts late rather than early */
  const show=x.idx?2900:firstVisit()?4600:3200;
  x.startsAt=Date.now()+show+3200;
  x.endsAt=x.startsAt+Math.round(x.air*(AIR[w.twist]||1)+(x.friend&&!x.idx?20:0))*1000;x.cd=null;x.lastSec=null;
  x.show=show;K.setPhase("sort");
}
function firstVisit(){return !(K.H.beenTo||{})[ID]}

/* ---------- who holds what ---------- */
/* phones that are connected, and computer players, who always are */
const online=()=>new Set(K.phones().map(p=>p.pid).concat(K.H.roster.filter(r=>r.cpu).map(r=>r.pid)));
const here=()=>{const on=online(),all=K.H.roster.map(r=>r.pid),l=all.filter(id=>on.has(id));return l.length?l:all};
/* Deal the loose words again: everybody gets about the same number, and with more people than words some words are shared. */
function hand(){
  const x=X(),ids=K.shuffle(here()),loose=K.shuffle(x.words.filter(o=>o.at===-1));if(!loose.length)return;
  loose.forEach(o=>o.by=[]);const n=Math.max(ids.length,loose.length);
  for(let i=0;i<n;i++)loose[i%loose.length].by.push(ids[i%ids.length]);
}
/* Somebody's phone went dark: after eight seconds their words float over to whoever has the fewest. */
let away={};
function rescue(){
  const x=X(),on=online(),now=Date.now();if(!on.size)return false;let hit=false;
  K.H.roster.forEach(r=>{if(on.has(r.pid))delete away[r.pid];else away[r.pid]=away[r.pid]||now});
  x.words.forEach(o=>{
    if(o.at!==-1||o.by.some(id=>!away[id]||now-away[id]<8000))return;
    const n=id=>x.words.filter(q=>q.at===-1&&q.by.includes(id)).length,ids=K.H.roster.map(r=>r.pid).filter(id=>on.has(id)).sort((a,b)=>n(a)-n(b));
    if(ids.length){o.by=[ids[0]];hit=true}
  });
  return hit;
}

/* ---------- playing ---------- */
const running=x=>K.H.phase==="sort"&&!x.end&&!x.doneAt&&Date.now()>=x.startsAt&&Date.now()<x.endsAt;
const openShelf=x=>x.twist==="one"?x.shelves.findIndex(s=>s.lit==null):-1;
const say=(x,t,ok,more)=>{x.note=Object.assign({t,ok,n:(x.note?x.note.n:0)+1,at:Date.now()},more||{})};
const lose=(x,s)=>{x.endsAt=Math.max(Date.now()+1000,x.endsAt-s*1000)};
const gain=(x,m)=>{Object.entries(m).forEach(([id,n])=>{if(id in x.score)x.score[id]+=n});K.addScores(m)};
function onAct(p){
  const x=X();if(isCards(x))return CARDS.onAct(p);if(!x||p.idx!==x.idx)return;
  if(K.H.phase==="door"&&p.type==="door"){const had=x.votes[p.pid]!=null;x.votes[p.pid]=!!p.yes;if(!had)K.FX.play("vote");return push()}
  if(!running(x))return;
  if(p.type==="hint")return hint();
  const o=x.words[p.i];if(!o)return;
  if(p.type==="back"){
    if(o.at<0||o.at>3||x.shelves[o.at].lit!=null)return;
    o.at=-1;K.FX.play("swoosh");return push();
  }
  if(o.at!==-1||!o.by.includes(p.pid))return;
  if(p.type==="out")return airlock(o,p.pid);
  if(p.type==="put"){
    const s=x.shelves[p.s],one=openShelf(x);if(!s||s.lit!=null||(one>=0&&one!==p.s))return;
    if(x.words.filter(q=>q.at===p.s).length>3)return;
    o.at=p.s;const on=x.words.filter(q=>q.at===p.s);
    if(on.length===4)check(p.s,on);else K.FX.play("pop");
    push();
  }
}
const push=()=>{K.broadcast();K.renderHost()};
function check(i,on){
  const x=X(),s=x.shelves[i],n=[0,1,2,3].map(g=>on.filter(o=>o.g===g).length),most=Math.max(...n),g=n.indexOf(4);
  if(g<0||(s.pin!=null&&s.pin!==g)){
    on.forEach(o=>o.at=-1);
    const t=g>=0?"Those four belong together, but not on that shelf.":most===3?"Three of those belong together. One doesn't.":most===2?"Only two of those belong together.":"None of those belong together.";
    if(g<0)lose(x,x.miss);
    say(x,t+(g<0?" -"+x.miss+" seconds.":""),false,{s:i,tried:on.map(o=>o.w)});K.FX.play("reject");return;
  }
  s.lit=g;const m={};on.forEach(o=>o.by.forEach(id=>m[id]=(m[id]||0)+1));gain(x,m);
  let t=x.groups[g]+"!";if(x.twist==="rush"){x.endsAt+=RUSH*1000;t+=" +"+RUSH+" seconds of air."}
  say(x,t,true,{s:i});
  if(x.shelves.every(q=>q.lit!=null)){x.doneAt=Date.now()+2200;x.left=x.endsAt-Date.now();K.FX.play("solve");K.FX.confetti(90)}
  else{K.FX.play("accept");K.FX.confetti(24)}
}
function airlock(o,pid){
  const x=X();
  if(o.g===-1){o.at=9;x.gone=true;gain(x,{[pid]:2});say(x,"That one belonged nowhere. "+K.nameOf(pid)+" gets +2.",true,{air:1});K.FX.play("whoosh");K.FX.confetti(30)}
  else{lose(x,x.miss);say(x,show(x,o.w)+" belongs in here somewhere. -"+x.miss+" seconds.",false,{air:1});K.FX.play("reject")}
  push();
}
/* Morpheus gives away the name of one group nobody has yet. */
function hint(){
  const x=X(),lit=x.shelves.map(s=>s.lit),up=x.twist==="vowels"&&x.names!=="show"?[]:x.shelves.map(s=>s.pin);
  const left=[0,1,2,3].filter(g=>!lit.includes(g)&&!up.includes(g)&&!x.told.includes(g));if(!left.length)return;
  const g=left[K.rnd(left.length)];x.told.push(g);lose(x,HINT);say(x,"Morpheus says one group is "+x.groups[g]+". -"+HINT+" seconds.",true);K.FX.play("pop");push();
}
const show=(x,w)=>x.twist==="mirror"?flip(w):w;
/* What the wing does by itself every 40 seconds. */
function trick(x){
  if(x.twist==="hop"){hand();say(x,"The animals moved the words. Check your phone.",false);K.FX.play("boing");return push()}
  if(x.twist==="steal"){
    const on=K.shuffle(x.words.filter(o=>o.at>=0&&o.at<4&&x.shelves[o.at].lit==null));
    if(on.length){on[0].at=-1;say(x,"The Static pulled "+on[0].w+" back off the shelf.",false)}else{hand();say(x,"The Static mixed up everybody's words.",false)}
    if(!(K.FX.rec&&K.FX.rec("glitch-surge",{vol:.35,len:1.2})))K.FX.play("buzzer");push();
  }
}
/* A computer player's next move, or null while it thinks. It sorts like a good cousin: slower than us, right most of the time, and it
   leaves the hard part to the family. It never opens a wrong shelf on purpose with somebody else's three. */
let mind={},told={};
function cpu(pid){
  const x=X();if(!x)return null;if(isCards(x))return CARDS.cpu(pid);const now=Date.now();
  if(K.H.phase==="door")return x.votes[pid]==null&&now-K.H.epoch>6000?{type:"door",idx:x.idx,yes:Math.random()<.7}:null;
  if(!running(x)){mind[pid]=told[pid]=0;return null}
  if(!mind[pid]){mind[pid]=now+6000+Math.random()*6000;return null}
  if(now<mind[pid])return null;
  mind[pid]=now+9000+Math.random()*8000;
  const mine=K.shuffle(x.words.map((o,i)=>[o,i]).filter(([o])=>o.at===-1&&o.by.includes(pid))),one=openShelf(x);
  const on=s=>x.words.filter(o=>o.at===s);
  /* in the dark nobody can see its words, so it says them */
  if(x.twist==="dark"&&mine.length&&K.cpu&&now>(told[pid]||0)){told[pid]=now+45000;K.cpu.say(pid,"I've got "+list(mine.map(([o])=>o.w))+".");return null}
  for(const [o,i] of mine){
    if(o.g<0){if(now-x.startsAt>60000)return {type:"out",idx:x.idx,i};continue}
    const open=[0,1,2,3].filter(s=>x.shelves[s].lit==null&&(one<0||one===s)&&on(s).length<4);
    const fits=open.filter(s=>x.shelves[s].pin!=null?x.shelves[s].pin===o.g:on(s).length&&on(s).every(q=>q.g===o.g));
    if(fits.length)return {type:"put",idx:x.idx,i,s:fits[0]};
    const near=open.filter(s=>x.shelves[s].pin==null&&!on(s).length),out=[0,1,2,3].some(s=>on(s).some(q=>q.g===o.g));
    if(near.length&&!out)return {type:"put",idx:x.idx,i,s:near[0]};
  }
  return null;
}
let last=0;
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="sort"||K.mode!=="host")return;const x=h.ext;if(isCards(x))return CARDS.tick();if(!x||!x.words)return;const now=Date.now();
  if(now<x.startsAt){const s=Math.ceil((x.startsAt-now)/1000);if(s!==x.cd){x.cd=s;if(s<=3){K.ANN.count(s);K.renderHost()}}return}
  if(x.cd!==0){x.cd=0;K.ANN.say("go");K.FX.play("whoosh");push()}
  if(x.doneAt){if(now>=x.doneAt)endWing(true);return}
  if(now-last>2000){last=now;if(rescue())push()}
  const turn=Math.floor((now-x.startsAt)/EVERY);if(turn>x.moved){x.moved=turn;trick(x)}
  const left=(x.endsAt-now)/1000,t=document.getElementById("sortTimer");
  if(t){t.textContent=K.fmt(Math.max(0,left));t.classList.toggle("hurry",left<=20)}
  const sec=Math.ceil(left);
  if(sec!==x.lastSec){x.lastSec=sec;if(sec===30)K.ANN.line("hurry");else if(sec>0&&sec<=3)K.ANN.count(sec);else if(sec>0&&sec<=10)K.FX.play("tick")}
  if(left<=0){K.FX.play("buzzer");K.ANN.line("timeout");endWing(false)}
}
function endWing(ok){
  const x=X();if(K.H.phase!=="sort"||x.end)return;x.end=ok?"ok":"lost";
  if(ok){const m={};K.H.roster.forEach(r=>m[r.pid]=1);gain(x,m)}else x.lives--;
  x.done.push({id:x.room,ok,word:ok?x.says[x.idx]:null,left:ok?Math.max(0,Math.round(x.left/1000)):0});
  x.endsAt=0;K.setPhase("wing");
}
function next(){
  const x=X();if(K.H.phase!=="wing")return;
  if(x.lives<=0)return finish(false);
  if(x.idx<x.trip.length-1)return startWing();
  x.votes={};K.setPhase("door");
}
function openDoor(){
  const x=X();if(K.H.phase!=="door")return;const v=Object.values(x.votes),yes=v.filter(Boolean).length;
  x.door=yes*2>=v.length?"in":"out";x.tally=[yes,v.length-yes];K.H.sortDoor=x.door;finish(true);
}
function finish(won){
  const x=X(),rp={};if(won){K.H.roster.forEach(r=>rp[r.pid]=2);gain(x,rp)}
  K.H.reveal={rp,won};K.setPhase("result");
}

/* ---------- what the phones get ---------- */
const noVowels=s=>s.replace(/[AEIOU]/g,"_");
function pub(){
  const x=X();if(isCards(x))return CARDS.pub();if(!x||!x.words)return null;const end=K.H.phase!=="sort";
  const name=s=>s.lit!=null?x.groups[s.lit]:s.pin==null?null:x.twist==="vowels"&&x.names!=="show"?noVowels(x.groups[s.pin]):x.groups[s.pin];
  return {room:x.room,trip:x.trip,idx:x.idx,lives:x.lives,max:x.max,twist:x.twist,startsAt:x.startsAt,endsAt:x.endsAt,snap:Date.now(),
    words:x.words.map(o=>({w:show(x,o.w),at:o.at,by:o.by})),shelves:x.shelves.map(s=>({name:name(s),lit:s.lit!=null})),one:openShelf(x),
    told:x.told.filter(g=>!x.shelves.some(s=>s.lit===g)).map(g=>x.groups[g]),canHint:canHint(x),note:x.note,gone:x.gone,score:x.score,
    done:x.done,said:said(x),votes:x.votes?Object.keys(x.votes):null,door:x.door,
    answer:end?x.groups.map((n,g)=>({n,w:x.words.filter(o=>o.g===g).map(o=>o.w),lit:x.shelves.some(s=>s.lit===g)})):null,stray:end?x.words.find(o=>o.g===-1).w:null,ear:!end&&x.ears.length&&!x.gone?{i:x.words.findIndex(o=>o.g===-1),p:x.ears}:null};
}
function canHint(x){const lit=x.shelves.map(s=>s.lit),up=x.twist==="vowels"&&x.names!=="show"?[]:x.shelves.map(s=>s.pin);return [0,1,2,3].some(g=>!lit.includes(g)&&!up.includes(g)&&!x.told.includes(g))}
/* Blip's words so far: null for a wing that was lost, nothing for one that is still ahead. */
const said=x=>x.done.map(d=>d.word);

/* ---------- drawing ---------- */
const hearts=(n,m)=>K.el("span",{class:"so-lives",role:"img","aria-label":n+" of "+(m||3)+" chances left"},...Array.from({length:m||3},(_,i)=>i).map(i=>K.el("i",{class:i<n?"on":"",text:"♥"})));
const sentence=(l,n)=>K.el("p",{class:"so-said"},...Array.from({length:n},(_,i)=>K.el("b",{class:i>=l.length?"wait":l[i]?"":"lost",text:i>=l.length?"?":l[i]||"____"})));
const len=w=>w.length>11?" long":"";
function shelfView(x,p,i){
  const el=K.el,s=p.shelves[i],on=p.words.filter(o=>o.at===i),shut=p.one>=0&&p.one!==i&&!s.lit,dark=x.twist==="dark"&&!s.lit;
  const bad=p.note&&!p.note.ok&&p.note.s===i&&Date.now()-p.note.at<4500;
  const box=el("div",{class:"so-shelf"+(s.lit?" lit":"")+(shut?" shut":"")+(bad?" bad":"")},
    el("div",{class:"so-name"},el("i",{text:LETTER[i]}),el("b",{class:s.name?"":"none",text:shut?"Shut":s.name||"No name"})));
  const row=el("div",{class:"so-slots"});
  for(let k=0;k<4;k++){const o=on[k];row.append(o?el("span",{class:"so-w"+len(o.w),text:dark?"• • •":o.w}):bad&&!on.length&&p.note.tried&&!(x.twist==="dark")?el("span",{class:"so-w off"+len(p.note.tried[k]),text:show(x,p.note.tried[k])}):el("span",{class:"so-w empty"}))}
  box.append(row);return box;
}
function answers(p){
  const el=K.el,box=el("div",{class:"so-answers"});
  p.answer.forEach(a=>box.append(el("div",{class:a.lit?"lit":""},el("b",{text:a.n}),el("span",{text:a.w.join(", ")}))));return box;
}
const TIP={labels:"Shelf names are up",half:"Two shelf names are missing",vowels:"The vowels are gone from the names",hop:"Words change phones every 40 seconds",rush:"Every shelf brings back air",one:"One shelf at a time",mirror:"Every word is backwards",dark:"Say your words out loud",steal:"The Static pulls words off"};
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(isCards(x))return CARDS.renderHost(main,side);if(!x||!x.words)return;const p=pub(),w=WING[x.room],n=x.trip.length;
  if(h.phase==="sort"){
    const now=Date.now(),wait=now<x.startsAt,loose=p.words.map((o,i)=>[o,i]).filter(([o])=>o.at===-1);
    main.append(el("p",{class:"eyebrow",text:"Wing "+(x.idx+1)+" of "+n+" · "+w.name}),
      el("div",{class:"so-top"},el("div",{class:"timer",id:"sortTimer",text:K.fmt(Math.max(0,(x.endsAt-(x.doneAt?x.endsAt-x.left:Math.max(now,x.startsAt)))/1000))}),hearts(x.lives,x.max),
        el("p",{class:"so-note"+(p.note?p.note.ok?" ok":" no":""),text:p.note?p.note.t:TIP[x.twist]||"Four groups of four. One word belongs nowhere."})));
    const sh=el("div",{class:"so-shelves"});for(let i=0;i<4;i++)sh.append(shelfView(x,p,i));main.append(sh);
    if(wait){const c=Math.ceil((x.startsAt-now)/1000);main.append(el("div",{class:"duel-count",text:c<=3?String(c):""}));return}
    const air=el("div",{class:"so-air"+(x.twist==="dark"?" dark":"")});
    loose.forEach(([o,i])=>{const d=5+i%4;air.append(el("span",{class:"so-w float"+len(o.w),style:"animation-duration:"+d+"s;animation-delay:-"+((now/1000+i*1.7)%d).toFixed(2)+"s",text:x.twist==="dark"?"• • •":o.w}))});
    main.append(air);
    if(p.told.length)main.append(el("p",{class:"so-told",text:"Morpheus says: "+p.told.join(" · ")}));
    main.querySelector(".so-top").append(el("div",{class:"row so-btns"},p.canHint?el("button",{class:"btn-chalk btn-small",text:"Ask Morpheus for a group (-"+HINT+" s)",onclick:hint}):null,
      el("button",{class:"btn-chalk btn-small",text:"Deal the loose words again",onclick:()=>{if(!running(x))return;hand();say(x,"Fresh words on every phone.",true);K.FX.play("swoosh");push()}})));
    return;
  }
  if(h.phase==="wing"){
    const d=x.done[x.done.length-1],over=x.lives<=0,end=x.idx>=n-1;
    main.append(el("p",{class:"eyebrow",text:"Wing "+(x.idx+1)+" of "+n+" · "+w.name}),
      el("p",{class:"verdict "+(d.ok?"win":"lose"),text:d.ok?"Lights on!":"Out of air!"}),
      el("div",{class:"so-top"},hearts(x.lives,x.max),el("p",{class:"so-note "+(d.ok?"ok":"no"),text:d.ok?"Everybody gets +1. "+K.fmt(d.left)+" of air to spare.":over?"That was the last chance.":left(x.lives)+". The wing went dark."})),
      el("div",{class:"panel"},el("h3",{text:"What was on the shelves"}),answers(p)));
    side.append(el("div",{class:"panel so-static"},el("h3",{text:d.ok?"The word that belonged nowhere: "+p.stray:"The word that belonged nowhere got away"}),sentence(p.said,n),el("p",{class:"sub",text:p.said.filter(Boolean).length>1?"Read them in order. Is somebody trying to say something?":"Hold on to it. There's one in every wing."})),K.scoreboard());
    main.append(el("button",{class:"btn-big",text:over?"See how it ends":end?"To the last door":"Next wing",onclick:next}));
    return;
  }
  if(h.phase==="door"){
    main.append(el("p",{class:"eyebrow",text:"The last door"}),el("p",{class:"big-msg",text:"The Static didn't leave these words. Blip did."}),
      el("div",{class:"so-door"},sentence(p.said,n)),
      el("p",{class:"sub",text:"Blip is a small, lonely signal that ran away from the Static. It's right outside this door, and it's cold out there. Do we let it in? Vote on your phone."}));
    side.append(el("div",{class:"panel"},el("h3",{text:"Votes in · "+Object.keys(x.votes).length+" of "+h.roster.length}),K.chipsFor(h.roster,r=>x.votes[r.pid]!=null)));
    main.append(el("button",{class:"btn-big",text:"Count the votes",onclick:openDoor}));return;
  }
  if(h.phase==="result"){
    const won=x.lives>0,e=ending(x);
    main.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"The Archive is back together!":"The Archive went dark."}),el("p",{class:"reveal-line",text:e}));
    main.append(el("div",{class:"panel so-static"},el("h3",{text:"What Blip was saying"}),sentence(x.says.map((w,i)=>x.done[i]&&x.done[i].word),n),x.tally?el("p",{class:"sub",text:"Let it in: "+x.tally[0]+". Keep it out: "+x.tally[1]+"."}):null));
    const best=Math.max(...Object.values(x.score)),top=Object.keys(x.score).filter(id=>x.score[id]===best).map(K.nameOf);
    side.append(el("div",{class:"panel"},el("h3",{text:"The trip"}),el("ul",{class:"turn-log"},...x.done.map(d=>el("li",{class:d.ok?"k-got":"k-buzz"},el("span",{text:WING[d.id].name}),el("b",{text:d.ok?"✓ "+K.fmt(d.left)+" left":"✗ out of air"})))),best>0?el("p",{class:"sub",text:"Best librarian: "+list(top)+", "+best+" points."}):null));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for each of your words on a shelf that lights, +2 for throwing out the word that belongs nowhere, +1 each for every wing, +2 each for making it out."}));side.append(sb);const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);K.resultFooter(main);
  }
}
function ending(x){
  if(x.lives<=0)return "The crew got out with no air left. The words are still floating up there.";
  if(x.door==="in")return "The door opened, and Blip ran in and hid behind Sahab. Somewhere far off, the Static is taking notes.";
  return "The door stayed shut. All night long, Blip tapped on the glass.";
}

/* ---------- phones ---------- */
let sel=null,seenKey="",snapSeen={},noteSeen="";
function tvNow(x){if(!x||!x.snap)return Date.now();if(!(x.snap in snapSeen))snapSeen={[x.snap]:Date.now()};return x.snap+(Date.now()-snapSeen[x.snap])}
const act=(t,d)=>K.act(t,Object.assign({idx:K.P.state.ext.idx},d||{}));
/* a long word in a shelf name gets smaller letters, so it stays on one line on a small phone */
const fit=n=>{const m=Math.max(...n.split(/\s+/).map(w=>w.length));return m>9?"long xl":m>6?"long":""};
function renderPlayer(v,s){
  const x=s.ext,el=K.el,P=K.P;if(!x)return;if(isCards(x))return CARDS.renderPlayer(v,s);const me=P.pid;
  if(s.phase==="wing"){
    const d=x.done[x.done.length-1];
    v.append(el("p",{class:"verdict "+(d.ok?"win":"lose"),text:d.ok?"Lights on!":"Out of air!"}),el("div",{class:"so-top"},hearts(x.lives,x.max)),el("div",{class:"panel"},el("h3",{text:"What was on the shelves"}),answers(x)),
      el("div",{class:"panel so-static"},el("h3",{text:"The words that belonged nowhere"}),sentence(x.said,x.trip.length)));return;
  }
  if(s.phase==="door"){
    const mine=sel&&sel.door===s.round?sel.yes:null;
    v.append(el("p",{class:"big-msg",text:"Do we let Blip in?"}),el("div",{class:"so-door"},sentence(x.said,x.trip.length)),
      el("div",{class:"so-vote"},...[[true,"Open the door"],[false,"Keep it shut"]].map(([y,t])=>el("button",{type:"button",class:"btn-big"+(mine===y?" lit":""),"aria-pressed":String(mine===y),text:(mine===y?"✓ ":"")+t,onclick:()=>{sel={door:s.round,yes:y};act("door",{yes:y});K.FX.play("vote");K.FX.vibrate(15);K.renderPlayer()}}))),
      el("p",{class:"sub",text:mine==null?"Everybody gets a vote.":"Vote's in. You can still change it."}));return;
  }
  if(s.phase==="result"){
    const won=x.lives>0;v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"We got it together!":"Out of chances."}),el("p",{class:"sub",text:ending(x)}),K.myScore(s));return;
  }
  const key=s.round+"|"+x.idx;if(seenKey!==key){seenKey=key;sel=null;noteSeen=x.note?x.note.n:""}
  if(!x.words.length)return;
  const now=tvNow(x),W=WING[x.room],mine=x.words.map((o,i)=>[o,i]).filter(([o])=>o.at===-1&&o.by.includes(me));
  if(now<x.startsAt){
    v.append(el("p",{class:"eyebrow",text:"Wing "+(x.idx+1)+" of "+x.trip.length}),el("p",{class:"big-msg",text:W.name}),el("p",{class:"sub",text:W.say}),
      el("p",{class:"sub",text:"Look at the words on your phone. Every one belongs with three others, except one."}));
    const c=(x.startsAt-now)/1000;if(c<=3)v.append(el("div",{class:"duel-count sm",text:String(Math.ceil(c))}));
    setTimeout(()=>{if(K.P&&K.P.state===s)K.renderPlayer()},Math.max(80,Math.min(1000,(x.startsAt-now)%1000+30)));return;
  }
  if(typeof sel==="object"||!mine.some(([,i])=>i===sel))sel=null;
  if(x.note&&x.note.n!==noteSeen){noteSeen=x.note.n;K.FX.vibrate(x.note.ok?25:[50,40,50])}
  const t=el("div",{class:"timer"}),upd=()=>{const l=(x.endsAt-tvNow(x))/1000;t.textContent=l>0?K.fmt(l):"0:00";t.classList.toggle("hurry",l>0&&l<=20)};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},400);
  v.append(el("div",{class:"so-top phone"},t,hearts(x.lives,x.max)),
    el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:TIP[x.twist]||"Four groups of four. One word belongs nowhere."}));
  if(x.shelves.every(q=>q.lit)){v.append(el("p",{class:"verdict win",text:"Every shelf is lit!"}));return}
  v.append(el("p",{class:"so-step",text:!mine.length?"Your hands are empty. Help somebody out!":sel==null?"1. Tap one of your words":"2. Tap the shelf it goes on"}));
  const hears=x.ear&&x.ear.p.includes(me);
  const hand=el("div",{class:"so-hand"});
  mine.forEach(([o,i])=>hand.append(el("button",{type:"button",class:"so-w"+len(o.w)+(sel===i?" sel":"")+(hears&&x.ear.i===i?" ear":""),"aria-pressed":String(sel===i),text:o.w,onclick:()=>{sel=sel===i?null:i;K.FX.play("tap");K.FX.vibrate(8);K.renderPlayer()}})));
  v.append(hand);
  const grid=el("div",{class:"so-grid"+(sel!=null?" aim":"")});
  x.shelves.forEach((q,i)=>{
    const on=x.words.map((o,k)=>[o,k]).filter(([o])=>o.at===i),shut=x.one>=0&&x.one!==i&&!q.lit,can=sel!=null&&!q.lit&&!shut;
    const put=()=>{act("put",{i:sel,s:i});sel=null;K.FX.play("pop");K.FX.vibrate(15);K.renderPlayer()};
    const box=el("div",{class:"so-shelf"+(q.lit?" lit":"")+(shut?" shut":"")},
      el("button",{type:"button",class:"so-name",disabled:can?null:"","aria-label":"Shelf "+LETTER[i]+(q.name?", "+q.name:"")+", "+on.length+" of 4",onclick:put},el("i",{text:LETTER[i]}),el("b",{class:q.name?fit(q.name):"none",text:shut?"Shut":q.name||(on.length?"No name":"Empty")}),q.lit?null:el("small",{text:on.length+"/4"})));
    const row=el("div",{class:"so-slots"});
    on.forEach(([o,k])=>row.append(q.lit?el("span",{class:"so-w"+len(o.w),text:o.w}):el("button",{type:"button",class:"so-w on"+len(o.w),"aria-label":"Take "+o.w+" back off",text:x.twist==="dark"&&!o.by.includes(me)?"• • •":o.w+" ↩",onclick:()=>{if(can)return put();act("back",{i:k});K.FX.play("swoosh");K.FX.vibrate(8)}})));
    box.append(row);if(can)box.addEventListener("click",e=>{if(!e.target.closest("button"))put()});grid.append(box);
  });
  v.append(grid);
  if(!x.gone&&mine.length)v.append(el("button",{type:"button",class:"so-lock",disabled:sel==null?"":null,text:sel==null?"Airlock: for the word that belongs nowhere":"Throw "+x.words[sel].w+" out the airlock",onclick:()=>{act("out",{i:sel});sel=null;K.FX.play("whoosh");K.renderPlayer()}}));
  if(x.told.length)v.append(el("p",{class:"so-told",text:"Morpheus says: "+x.told.join(" · ")}));
  if(x.canHint)v.append(el("button",{class:"btn-chalk btn-small",text:"Ask Morpheus for a group (-"+HINT+" s)",onclick:()=>act("hint")}));
}

/* ---------- cut scenes ---------- */
function cine(p,prev){
  const x=X();if(isCards(x))return CARDS.cine(p);if(!x||!x.words)return null;const w=WING[x.room],who=K.cineCast(K.H.roster.map(r=>r.pid)),n=x.trip.length;
  if(p==="sort"){
    if(!x.idx){
      const first=firstVisit();(K.H.beenTo=K.H.beenTo||{})[ID]=1;
      return ["intro",{eyebrow:"Wing 1 of "+n+" · "+w.name,title:"Get it together",sub:x.friend?"Blip left the lights on for us. Twenty extra seconds of air.":K.H.sortDoor==="out"?"Something is still tapping on the glass. "+w.say:w.say,who,sahab:"shock",where:first?["The Floating Archive","2391, high over Earth"]:null,ms:x.show}];
    }
    return ["act",{eyebrow:"Wing "+(x.idx+1)+" of "+n,title:w.name,sub:w.say,who:who.slice(0,5),mood:x.twist==="dark"?"think":x.twist==="steal"?"guard":"walk",cue:x.twist==="steal"||x.twist==="dark"?"danger":"transition",ms:x.show}];
  }
  if(p==="wing"){
    const d=x.done[x.done.length-1];
    return d.ok?["reward",{eyebrow:"Something whispered on the way out","title":"“"+d.word+"”",sub:x.idx?["Same voice as before.","It sounded closer that time.","Nobody moved their lips.","Sahab heard it too."][(x.idx+K.H.round)%4]:["That word didn't belong to anybody. So who said it?","Nobody in this family said that.","It came from the vent. Or behind the vent."][K.H.round%3],cue:"reward",ms:2600}]
      :["act",{eyebrow:w.name+" went dark",title:x.lives>0?left(x.lives):"No air left",who,mood:"shock",cue:"danger",ms:2400}];
  }
  if(p==="door")return ["reveal",{eyebrow:"All this time, somebody small was saying…",title:said(x).map(w=>w||"____").join(" "),sub:"Its name is Blip. It ran away from the Static, and it's been lost ever since.",who,mood:"think",cue:"gotaway",tone:"gotaway"}];
  if(p==="result")return x.lives<=0?["lose",{eyebrow:"The Archive went dark",title:"Out of chances",sub:"Everybody made it back to the ship. The words didn't.",who}]
    :["win",{eyebrow:x.door==="in"?"The door opened":"The door stayed shut",title:"We got it together!",sub:x.door==="in"?"And Blip came in out of the cold.":"But Blip is still tapping on the glass.",who,sahab:x.door==="in"?"shock":"win"}];
  return null;
}

const CARDS=window.GN_SORT_CARDS({hearts,left});
const RULES=["The Static knocked out the gravity, and 16 words floated off four shelves. Every shelf holds four words that belong together.","Your words are on your phone. Everybody has different ones, so talk! Tap a word, then tap the shelf it goes on.","The fourth word checks the shelf. Right, and it lights up. Wrong, and all four float away and you lose "+MISS+" seconds of air.","One word belongs nowhere. Throw it out the airlock for +2, and remember it.","Out of air? That wing is gone, and so is one of your three chances. Each wing has its own trick, and the Core is last.","+1 for each of your words on a shelf that lights, +1 each for every wing, +2 each for making it out."];
const WINGS=D.wings.map(w=>({id:w.id,name:w.name,say:w.say,set:{wing:w.id}}));
/* The practice before a first round is about the shelves. The drawers teach themselves on the first table, so the TV has no steps for
   them, and the "?" on a phone shows the ones that go with what is being played. */
function practice(){
  const all=window.GN_WALK_STEPS;if(!all||!all.sort)return;const air=all.sort;
  Object.defineProperty(all,"sort",{configurable:true,get(){const s=K.P&&K.P.state;return s&&K.mode==="player"?isCards(s.ext)?CARDS.STEPS:air:cardNight()?[]:air}});
}
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Get It Together",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody sorts words from their own phone."},
    get rules(){return cardNight()?CARDS.RULES:RULES},
    /* the drawers get harder as you go; the wings come in any order */
    get ladder(){return cardNight()}},
  defaults:{mode:"cards",wings:3,air:180,names:"twist"},
  /* for tournaments: a level is a wing that has to be on the trip; the three chances are the game's own */
  get levels(){return cardNight()?CARDS.levels:WINGS},
  /* the "how to play" film is about the shelves */
  film:()=>!cardNight(),
  goal:()=>cardNight()?"Sort stacks of word cards into topics before the moves run out.":"",
  hud:"own",upgrades:[
    {id:"sort-label",icon:"🏷",name:"Label Maker",say:"One more shelf name stays up in every wing. With cards, one more drawer starts open",max:2},
    {id:"sort-hands",icon:"🧤",name:"Steady Hands",say:"A wrong shelf costs 4 seconds less. With cards, one wrong guess is free",max:2},
    {id:"sort-ear",icon:"👂",name:"Good Ear",say:"The word that belongs nowhere crackles when it's on your phone. With cards, Morpheus helps one more time",max:1}],
  tour:{set:{wings:3,air:120},own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.lives>0:null},
  startPhase:"sort",cardPhases:["sort","wing","door","result"],
  init(core){K=core;CARDS.init(core);practice();setInterval(tick,200)},
  thaw(){away={};mind={};told={}},
  auto(ph){
    const x=X();if(!x)return null;if(isCards(x))return CARDS.auto(ph);
    if(ph==="wing")return {secs:x.lives<=0?8:14,label:x.lives<=0?"How it ends":x.idx>=x.trip.length-1?"The last door":"Next wing",next:x.lives<=0?"See how it ends":x.idx>=x.trip.length-1?"To the last door":"Next wing",go:next};
    if(ph==="door")return {secs:30,all:K.allIn(K.H.roster.map(r=>r.pid),id=>x.votes[id]!=null),wait:1600,label:"Counting the votes",go:openDoor};
    return null;
  },
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){
    if(!x)return;x.score[pid]=0;if(isCards(x)){x.put[pid]=0;return}
    /* their fair share of the loose words, from whoever holds the most */
    const loose=x.words.filter(o=>o.at===-1),n=Math.floor(loose.length/Object.keys(x.score).length)||1,has=o=>loose.filter(q=>q.by[0]===o.by[0]).length;
    for(let i=0;i<n;i++){const o=loose.filter(q=>!q.by.includes(pid)).sort((a,b)=>has(b)-has(a))[0];if(!o)break;if(has(o)>1)o.by=[pid];else o.by.push(pid)}
  },
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(phase){
    const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(isCards(x))return CARDS.scene(phase,x);if(!x||!x.trip)return null;
    if(phase==="sort")return [WING[x.room].name,"Wing "+(x.idx+1)+" of "+x.trip.length];
    if(phase==="wing")return [x.done[x.done.length-1].ok?"Lights on":"Out of air",WING[x.room].name];
    if(phase==="door")return ["The last door","The Floating Archive"];
    if(phase==="result")return ["The Archive","Get It Together"];
    return null;
  },
  music(ph){const x=K.H&&X();if(isCards(x)&&ph==="sort")return ["lobby",.14];return ph==="sort"?[x&&(x.lives===1||x.twist==="steal")?"tense":"lobby",.14]:ph==="door"?["deal",.2]:ph==="wing"||ph==="result"?["party",.25]:["deal",.25]}
};
})();
