/* The Card Drawers: the calm way to play Get It Together, close to the word solitaire games on phones.
   Word cards sit in stacks, mostly face down, with a pile beside them. A topic card opens a drawer, and its words go in after it. A full
   drawer clears off and makes room for the next topic. No clock: the table has so many moves, and a move is a card moved, a card
   turned or a wrong try. Everybody plays the same table at once. Out of moves costs one of the three chances and deals it again.
   Everything on the table is shared, so nobody waits for a turn. The decks are in games/sort-cards-words.js.
   sort.js owns the game; it hands over to this file whenever the round is a card round (x.mode === "cards").

   The state, all plain JSON so a round can be saved:
     slots  [topic number or null]            cnt  words in the drawer, per topic      done  topics cleared
     cols   [{d:[face down], u:[face up]}]    pile, waste  the draw pile and what was turned over, last one on top
     card   {w: word, g: topic number, t: 1 for a topic card} */
window.GN_SORT_CARDS=function(S){
"use strict";
const DECKS=window.GN_SORT_DECKS||[],DECK={};DECKS.forEach(d=>DECK[d.id]=d);
const ID="sort",HELPS=3;
let K=null;const X=()=>K.H&&K.H.ext;

/* ---------- the rules, for the table and for Morpheus thinking ahead ---------- */
const copy=s=>({need:s.need,slots:s.slots.slice(),cnt:s.cnt.slice(),done:s.done,cols:s.cols.map(c=>({d:c.d.slice(),u:c.u.slice()})),pile:s.pile.slice(),waste:s.waste.slice()});
const all=s=>s.cnt.length,won=s=>s.done===all(s);
const held=(s,from)=>from==="p"?s.waste.slice(-1):s.cols[from]?s.cols[from].u:[];
function fits(s,from,to,i){
  const c=held(s,from);if(!c.length)return false;const g=c[0].g;
  if(to==="s"){if(i<0||i>=s.slots.length)return false;return s.slots[i]==null?!s.slots.includes(g)&&c.some(q=>q.t):s.slots[i]===g}
  const t=s.cols[i];if(!t||from===i)return false;return t.u.length?t.u[0].g===g:true;
}
/* Moves the cards and says what happened: {put: words that went in a drawer, full: a topic that got finished} */
function move(s,from,to,i){
  const c=from==="p"?[s.waste.pop()]:s.cols[from].u.splice(0);if(from!=="p"&&s.cols[from].d.length)s.cols[from].u=[s.cols[from].d.pop()];
  if(to==="c"){s.cols[i].u.push(...c);return {put:0}}
  const g=c[0].g,n=c.filter(q=>!q.t).length;s.slots[i]=g;s.cnt[g]+=n;
  if(s.cnt[g]>=s.need){s.slots[i]=null;s.done++;return {put:n,full:g}}
  return {put:n};
}
function draw(s){if(!s.pile.length){s.pile=s.waste.reverse();s.waste=[]}if(s.pile.length)s.waste.push(s.pile.pop())}
/* Every move that gets somewhere, with how much Morpheus likes it. A word whose drawer is open always goes in. */
function moves(s){
  const l=[],free=s.slots.indexOf(null);
  for(const from of ["p",...s.cols.keys()]){
    const c=held(s,from);if(!c.length)continue;const g=c[0].g,at=s.slots.indexOf(g);
    if(at>=0)return [[from,"s",at,1]];
    if(free>=0&&c.some(q=>q.t))l.push([from,"s",free,3]);
    let room=false;
    s.cols.forEach((t,i)=>{if(i===from)return;if(t.u.length){if(t.u[0].g===g)l.push([from,"c",i,from==="p"?1.5:3])}
      else if(!room&&(from==="p"||s.cols[from].d.length)){room=true;l.push([from,"c",i,from==="p"?.25:.6])}});
  }
  if(s.pile.length||s.waste.length>1)l.push(["d",null,null,1]);
  return l;
}
/* Plays the table out a few dozen times and keeps the shortest way: {n: moves, first: the next one}, or null when none got there. */
function think(s0,tries,cap){
  let best=null;
  for(let k=0;k<tries;k++){
    const s=copy(s0);let n=0,first=null;const top=best?best.n:cap;
    while(!won(s)&&n<top){
      const l=moves(s);if(!l.length)break;let r=Math.random()*l.reduce((a,m)=>a+m[3],0),m=l[l.length-1];for(const q of l){r-=q[3];if(r<=0){m=q;break}}
      if(!first)first=m;if(m[0]==="d")draw(s);else move(s,m[0],m[1],m[2]);n++;
    }
    if(won(s)&&(!best||n<best.n))best={n,first};
  }
  return best;
}
/* Nothing on the table or in the pile has anywhere to go. */
function stuck(s){
  if(won(s)||moves(s).some(m=>m[0]!=="d"))return false;
  return !s.pile.concat(s.waste).some(c=>s.slots.includes(c.g)||c.t&&s.slots.includes(null)||s.cols.some(t=>!t.u.length||t.u[0].g===c.g));
}

/* ---------- a new table ---------- */
function build(L,open){
  const sh=K.shuffle,top=sh(L.t).slice(0,L.topics).map(s=>{const k=s.indexOf(":");return {n:s.slice(0,k),w:sh(s.slice(k+1).split(",")).slice(0,L.words)}});
  let out=null;
  for(let k=0;k<12;k++){
    const cards=sh(top.flatMap((t,g)=>[{w:t.n,g,t:1},...t.w.map(w=>({w,g}))])),slots=Array(L.slots).fill(null);
    for(let i=0;i<Math.min(open,L.slots-1);i++){const j=cards.findIndex(c=>c.t);slots[i]=cards.splice(j,1)[0].g}
    const cols=Array.from({length:L.cols},()=>({d:[],u:[]})),n=Math.round(cards.length*.58);
    for(let i=0;i<n;i++)cols[i%L.cols].d.push(cards.pop());cols.forEach(c=>c.u=[c.d.pop()]);
    const s={need:L.words,slots,cnt:top.map(()=>0),done:0,cols,pile:cards,waste:[]},b=think(s,60,160);
    if(b){out={s,n:b.n};break}
  }
  if(!out)throw new Error("The cards wouldn't line up. Try again.");
  return Object.assign(out.s,{topics:top,left:Math.ceil(out.n*L.slack)+2,par:out.n});
}
const perk=id=>K.mode==="host"&&window.GN_UP&&GN_UP.ready()?GN_UP.crew(id):0;
async function deal(ids){
  const L=DECK[String(K.H.level&&K.H.level.id).slice(3)]||DECKS[0],cards={};ids.forEach(id=>cards[id]={on:true});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const score={},put={};ids.forEach(id=>{score[id]=0;put[id]=0});
  K.H.ext={mode:"cards",deck:L.id,room:L.room,idx:-1,lives:GN_TOUR.left(ID),score,put};K.H.ext.max=Math.max(K.H.ext.lives,GN_TOUR.full());
  start();
}
function start(){
  const x=X(),L=DECK[x.deck];x.idx++;
  Object.assign(x,build(L,Math.min(2,perk("sort-label"))),{helps:HELPS+Math.min(1,perk("sort-ear")),oops:Math.min(2,perk("sort-hands")),note:null,tip:null,end:null,doneAt:0,extra:0});
  x.start=x.left;K.setPhase("sort");
}

/* ---------- playing ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const say=(x,t,ok,more)=>{x.note=Object.assign({t,ok,n:(x.note?x.note.n:0)+1,at:Date.now()},more||{})};
const gain=(x,pid,n)=>{if(!n||!(pid in x.score))return;x.score[pid]+=n;K.addScores({[pid]:n})};
const live=x=>K.H.phase==="sort"&&!x.end&&!x.doneAt;
const faces=(s,from)=>held(s,from).map(c=>c.w).join("|");
function onAct(p){
  const x=X();if(!x||p.idx!==x.idx||!live(x))return;const who=K.nameOf(p.pid);
  if(p.type==="help")return help(x);
  if(p.type==="draw"){
    /* two people who turn a card at the same moment meant the same one */
    if(p.n!==x.pile.length+x.waste.length*100||x.pile.length+x.waste.length<1||!x.pile.length&&x.waste.length<2)return;
    draw(x);x.left--;x.tip=null;const c=x.waste[x.waste.length-1];say(x,who+" turned over "+c.w+".",null,{draw:1,by:p.pid});K.FX.play("swoosh");return after(x);
  }
  if(p.type!=="move")return;
  const from=p.from==="p"?"p":Number(p.from),i=Number(p.i),to=p.to==="s"?"s":"c";
  /* somebody else moved these cards first: a tap on what isn't there any more costs nothing */
  if(!p.w||faces(x,from)!==p.w||(to==="s"?String(x.slots[i])!==String(p.on):faces(x,i)!==p.on))return;
  const c=held(x,from).slice(),name=c.length>1?c.length+" cards":c[0].w;x.tip=null;
  if(!fits(x,from,to,i)){
    const lone=to==="s"&&x.slots[i]==null;
    /* an empty drawer only takes a topic card. That is a rule, not a guess, so it's free. */
    if(lone){say(x,x.slots.includes(c[0].g)?"That one's drawer is already open.":"A drawer opens with a topic card. Those have a gold edge.",false,{at2:["s",i]});K.FX.play("pop");return push()}
    if(x.oops>0){x.oops--;say(x,name+(c.length>1?" don't":" doesn't")+" go there. Steady Hands: no move lost.",false,{at2:[to,i]})}
    else{x.left--;say(x,who+" tried "+name+". Not there, and that's a move.",false,{at2:[to,i]})}
    K.FX.play("reject");return after(x);
  }
  const r=move(x,from,to,i);x.left--;
  if(r.put){x.put[p.pid]=(x.put[p.pid]||0)+r.put;gain(x,p.pid,r.put)}
  if(r.full!=null){gain(x,p.pid,2);say(x,x.topics[r.full].n+" is done! "+who+" finished it.",true,{at2:["s",i],full:x.topics[r.full].n});K.FX.play("solve");K.FX.confetti(40)}
  else{say(x,r.put?name+" went in "+x.topics[c[0].g].n+".":to==="s"?who+" opened "+c.find(q=>q.t).w+".":who+" moved "+name+".",r.put||to==="s"?true:null,{at2:[to,i]});K.FX.play(r.put||to==="s"?"accept":"pop")}
  after(x);
}
function after(x){
  if(won(x)){x.doneAt=Date.now()+2000;x.end="ok";K.FX.confetti(110)}
  else if(x.left<=0){x.left=0;x.doneAt=Date.now()+1600;x.end="lost";K.FX.play("buzzer")}
  else if(stuck(x)){x.cols.push({d:[],u:[]});x.extra++;say(x,"Nothing fits, so Morpheus cleared one more spot on the table.",true)}
  push();
}
/* Morpheus points at a good next move. It costs a help, not a move. */
function help(x){
  if(x.helps<1||x.tip)return;const b=think(x,40,160),m=b?b.first:moves(x)[0];if(!m)return;x.helps--;
  x.tip=m[0]==="d"?{from:"d"}:{from:m[0],to:m[1],i:m[2]};
  say(x,m[0]==="d"?"Morpheus says turn over a card.":"Morpheus says look at "+held(x,m[0]).map(c=>c.w)[0]+".",true);K.FX.play("pop");push();
}
/* A computer player: waits for the family, then makes one good move. */
let mind={};
function cpu(pid){
  const x=X(),now=Date.now();if(!x||!live(x)){mind={};return null}
  const l=x.note?x.note.at:0,k=x.idx+"|"+l;if(!mind[pid]||mind[pid].k!==k){mind[pid]={k,at:now+7000+Math.random()*6000};return null}
  if(now<mind[pid].at)return null;delete mind[pid];
  const b=think(x,16,160),m=b?b.first:moves(x)[0];if(!m)return null;return act(x,m);
}
const act=(x,m)=>m[0]==="d"?{type:"draw",idx:x.idx,n:x.pile.length+x.waste.length*100}:{type:"move",idx:x.idx,from:m[0],to:m[1],i:m[2],w:faces(x,m[0]),on:m[1]==="s"?String(x.slots[m[2]]):faces(x,m[2])};
function tick(){
  const x=X();if(!x||K.H.phase!=="sort"||!x.doneAt||Date.now()<x.doneAt)return;x.doneAt=0;
  if(x.end==="ok")return finish(true);
  x.lives--;K.setPhase("wing");
}
function next(){const x=X();if(K.H.phase!=="wing")return;if(x.lives<=0)return finish(false);start()}
function finish(ok){
  const x=X(),rp={};if(ok)K.H.roster.forEach(r=>{rp[r.pid]=2;gain(x,r.pid,2)});
  K.H.reveal={rp,won:ok};K.setPhase("result");
}

/* ---------- what the phones get: nothing about a card that is face down ---------- */
const face=c=>c.t?{w:c.w,t:1}:{w:c.w};
function pub(){
  const x=X();if(!x||!x.cols)return null;const over=K.H.phase!=="sort",L=DECK[x.deck];
  return {mode:"cards",deck:x.deck,room:x.room,idx:x.idx,lives:x.lives,max:x.max,left:x.left,start:x.start,need:x.need,total:x.topics.length,done:x.done,
    slots:x.slots.map(g=>g==null?null:{g,n:x.topics[g].n,c:x.cnt[g]}),cols:x.cols.map(c=>({d:c.d.length,u:c.u.map(face)})),pile:x.pile.length,waste:x.waste.slice(-1).map(face),wn:x.waste.length,
    note:x.note,tip:x.tip,helps:x.helps,end:x.end,score:x.score,put:x.put,answer:over?x.topics:null,blip:over&&x.end==="ok"?L.blip:null};
}

/* ---------- drawing: one table, on the TV and on the phones ---------- */
let sel=null,seen="",tvSeen="";
/* a card is as wide as the phone allows, so the letters shrink until the longest word fits on one line */
const ems=w=>Math.max(...w.split(" ").map(q=>[...q].reduce((n,c)=>n+(/[MW]/.test(c)?.98:/[I.\-]/.test(c)?.36:/[OQGNDHU]/.test(c)?.8:.7),0)));
const wide=w=>{const m=Math.max(...w.split(" ").map(q=>q.length));return m>8?" xl":m>6?" long":""},room=w=>"--w:"+ems(w).toFixed(2);
/* tap: null on the TV, or the function that gets every tap: tap("p") · tap(column) · tap("s",slot) · tap("d") */
function table(p,tap,fresh){
  const el=K.el,n=fresh&&p.note,hit=(k,i)=>n&&n.at2&&n.at2[0]===k&&n.at2[1]===i?n.ok===false?" bad":" hit":"",tip=p.tip||{};
  const card=(c,cls)=>el("span",{class:"sc-card"+(c.t?" topic":"")+wide(c.w)+(cls||""),style:room(c.w),text:c.w});
  const spot=(cls,label,on,...kids)=>tap?el("button",{type:"button",class:cls,"aria-label":label,onclick:on},...kids):el("div",{class:cls},...kids);
  const aim=sel!=null&&tap?" aim":"",gone=!p.pile&&p.wn<2;
  const top=el("div",{class:"sc-top"},
    spot("sc-pile"+(tip.from==="d"?" tip":"")+(gone?" none":""),p.pile?"Turn over a card. "+p.pile+" left in the pile":"Flip the pile over",()=>tap("d"),
      el("span",{class:"sc-back"+(p.pile?"":" empty")},el("b",{text:p.pile?String(p.pile):gone?"":"↻"})),el("small",{text:p.pile?"Pile":gone?"Empty":"Flip it over"})),
    spot("sc-waste"+(sel==="p"?" sel":"")+(tip.from==="p"?" tip":"")+(n&&n.draw?" hit":""),p.waste.length?p.waste[0].w:"No card turned over yet",()=>tap("p"),p.waste.length?card(p.waste[0]):el("span",{class:"sc-card empty"}),el("small",{text:p.waste.length?"Turned over":""})),
  );
  const slots=el("div",{class:"sc-slots",style:"--n:"+p.slots.length});
  p.slots.forEach((s,i)=>slots.append(spot("sc-slot"+(s?" on":"")+aim+hit("s",i)+(tip.to==="s"&&tip.i===i?" tip":""),s?"Drawer: "+s.n+", "+s.c+" of "+p.need:"Empty drawer",()=>tap("s",i),
    s?el("b",{class:"sc-n"+wide(s.n),style:room(s.n),text:s.n}):el("b",{class:"sc-n none",text:"Empty drawer"}),
    s?el("span",{class:"sc-dots","aria-hidden":"true"},...Array.from({length:p.need},(_,k)=>el("i",{class:k<s.c?"on":""}))):el("small",{text:"needs a topic card"}))));
  /* a phone is too narrow for five stacks side by side, so an extra spot starts a second row */
  const cols=el("div",{class:"sc-cols",style:"--n:"+(tap&&p.cols.length>4?3:p.cols.length)});
  p.cols.forEach((c,i)=>cols.append(spot("sc-col"+aim+(sel===i?" sel":"")+hit("c",i)+(tip.from===i||tip.to==="c"&&tip.i===i?" tip":"")+(c.u.length?"":" bare"),c.u.length?c.u.map(q=>q.w).join(", ")+(c.d?". "+c.d+" more underneath":""):"Empty spot",()=>tap(i),
    ...Array.from({length:c.d},()=>el("i",{class:"sc-down"})),...(c.u.length?c.u.map(q=>card(q)):[el("span",{class:"sc-card empty",text:"Any card"})]))));
  return el("div",{class:"sc-table"+(tap?" phone":"")},top,slots,cols);
}
const meter=p=>K.el("div",{class:"sc-moves"+(p.left<=6?" low":"")},K.el("b",{text:String(p.left)}),K.el("small",{text:p.left===1?"move left":"moves left"}));
const HELLO="Tap a card, then tap where it goes. Gold cards open a drawer.";
const noteOf=p=>K.el("p",{class:"so-note"+(p.note?p.note.ok?" ok":p.note.ok===false?" no":"":""),"aria-live":"polite",text:p.note?p.note.t:HELLO});
function answers(p){return K.el("div",{class:"so-answers"},...p.answer.map(a=>K.el("div",{class:"lit"},K.el("b",{text:a.n}),K.el("span",{text:a.w.join(", ")}))))}
const letter=p=>K.el("div",{class:"panel so-static"},K.el("h3",{text:"On the back of the last card"}),K.el("p",{class:"so-said"},K.el("b",{text:p.blip})),K.el("p",{class:"sub",text:"It's signed “Blip.”"}));

function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.cols)return;const p=pub(),L=DECK[x.deck];
  if(h.phase==="sort"){
    const key=h.round+"|"+x.idx+"|"+(p.note?p.note.n:0),fresh=key!==tvSeen;tvSeen=key;
    main.append(el("div",{class:"so-top sc-head"},meter(p),S.hearts(x.lives,x.max),el("div",{class:"sc-line"},el("p",{class:"eyebrow",text:L.name+" · "+x.done+" of "+x.topics.length+" topics done"}),noteOf(p))),table(p,null,fresh));
    return;
  }
  if(h.phase==="wing"){
    main.append(el("p",{class:"eyebrow",text:L.name}),el("p",{class:"verdict lose",text:"Out of moves!"}),
      el("div",{class:"so-top"},S.hearts(x.lives,x.max),el("p",{class:"so-note no",text:x.lives>0?S.left(x.lives)+". Same level, new cards.":"That was the last chance."})),
      el("div",{class:"panel"},el("h3",{text:"What went together"}),answers(p)));
    side.append(K.scoreboard());main.append(el("button",{class:"btn-big",text:x.lives>0?"Deal it again":"See how it ends",onclick:next}));return;
  }
  if(h.phase==="result"){
    const ok=x.lives>0&&x.end==="ok";
    main.append(el("p",{class:"verdict "+(ok?"win":"lose"),text:ok?"Every drawer is closed!":"The drawers stay a mess."}),el("p",{class:"reveal-line",text:ok?L.name+" is done with "+x.left+(x.left===1?" move":" moves")+" to spare.":"Out of moves three times. The cards will still be here."}));
    if(ok)main.append(letter(p));main.append(el("div",{class:"panel"},el("h3",{text:"What went together"}),answers(p)));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for every word you put in a drawer, +2 for finishing a topic, +2 each for clearing the table."}));side.append(sb);K.resultFooter(main);
  }
}

function renderPlayer(v,s){
  const p=s.ext,el=K.el;if(!p||!p.cols)return;
  if(s.phase==="wing"){v.append(el("p",{class:"verdict lose",text:"Out of moves!"}),el("div",{class:"so-top"},S.hearts(p.lives,p.max)),el("div",{class:"panel"},el("h3",{text:"What went together"}),answers(p)));return}
  if(s.phase==="result"){const ok=p.lives>0&&p.end==="ok";v.append(el("p",{class:"verdict "+(ok?"win":"lose"),text:ok?"Every drawer is closed!":"Out of chances."}));if(ok)v.append(letter(p));v.append(K.myScore(s));return}
  const key=s.round+"|"+p.idx+"|"+(p.note?p.note.n:0),fresh=key!==seen;
  if(fresh){seen=key;if(p.note&&p.note.ok!=null&&p.note.at2)K.FX.vibrate(p.note.ok?20:[50,40,50])}
  /* what is picked up has to still be there */
  if(sel!=null&&(sel==="p"?!p.waste.length:!p.cols[sel]||!p.cols[sel].u.length)||sel!=null&&words(p,sel)!==was)sel=null;
  const send=(t,d)=>K.act(t,Object.assign({idx:p.idx},d||{})),again=()=>K.renderPlayer(),pick=k=>{sel=k;was=words(p,k);K.FX.play("tap");K.FX.vibrate(8);again()};
  const go=(to,i,on)=>{send("move",{from:sel,to,i,w:was,on});sel=null;K.FX.vibrate(12);again()};
  function tap(k,i){
    if(p.end)return;
    if(k==="d"){if(!p.pile&&p.wn<2)return;sel=null;K.FX.vibrate(10);return send("draw",{n:p.pile+p.wn*100})}
    if(k==="s"){if(sel==null)return;return go("s",i,p.slots[i]?String(p.slots[i].g):"null")}
    if(sel===k){sel=null;K.FX.play("tap");return again()}
    if(k==="p"){if(p.waste.length)pick("p");return}
    if(sel==null){if(p.cols[k].u.length)pick(k);return}
    go("c",k,words(p,k));
  }
  v.append(el("div",{class:"so-top phone sc-head"},meter(p),el("span",{class:"sc-of",text:p.done+" of "+p.total+" done"}),S.hearts(p.lives,p.max)),noteOf(p),table(p,tap,fresh),
    el("p",{class:"so-step",text:p.end==="ok"?"The table is clear!":p.end?"Out of moves.":sel==null?"Tap a card to pick it up":"Now tap where it goes, or tap it again to put it back"}));
  if(!p.end)v.append(el("button",{type:"button",class:"btn-chalk btn-small sc-help",disabled:p.helps>0&&!p.tip?null:"",text:p.helps>0?"Ask Morpheus ("+p.helps+" left)":"No more help from Morpheus",onclick:()=>send("help")}));
}
let was="";
const words=(p,k)=>k==="p"?p.waste.map(c=>c.w).join("|"):p.cols[k]?p.cols[k].u.map(c=>c.w).join("|"):"";

/* ---------- cut scenes: short, because the next level is right behind it ---------- */
function cine(ph){
  const x=X();if(!x||!x.cols)return null;const L=DECK[x.deck],who=K.cineCast(K.H.roster.map(r=>r.pid));
  if(ph==="sort")return ["act",{eyebrow:"The Card Drawers",title:x.idx?"One more time":L.name,sub:x.idx?"Same level, new cards.":L.say,who:who.slice(0,5),mood:"think",cue:"transition",ms:2600}];
  if(ph==="result")return x.lives>0&&x.end==="ok"?["win",{eyebrow:L.name,title:"All put away!",sub:"There's something written on the back of the last card.",who,sahab:"win"}]:["lose",{eyebrow:L.name,title:"Out of chances",sub:"The cards will still be here.",who}];
  return null;
}
const RULES=["Word cards are stacked on the table, and there's a pile next to them. Sort every word into its topic. There's no clock, so take your time.","Tap a card, then tap where it goes. A topic card has a gold edge, and it opens an empty drawer. Then its words go in.","Cards that belong together can also stack on each other. That turns over whatever is hiding underneath.","Everybody plays the same table at the same time, so talk before you tap.","Moving a card, turning over the pile, and a wrong guess each use up one move. Run out, and you lose one of your three chances.","+1 for every word you put in a drawer, +2 for finishing a topic, +2 each for clearing the table."];
const STEPS=[
  {t:"Open a drawer",s:"A card with a gold edge is a topic. Tap it, then tap an empty drawer.",seq:{rows:[["big",["Empty drawer"]],["word",["APPLE","★ FRUIT"]]],go:["★ FRUIT","Empty drawer"],set:[{},{"Empty drawer":"FRUIT 0/4"}]},ok:"Now its words can go in.",no:"Tap FRUIT first. That's the topic."},
  {t:"Put its words in",s:"Tap a word, then tap its drawer. A wrong guess costs a move.",seq:{rows:[["big",["FRUIT","COLORS"]],["word",["APPLE","TEAL"]]],go:["APPLE","FRUIT"]},ok:"A full drawer clears off and makes room.",no:"Tap APPLE, then FRUIT."},
  {t:"Nothing fits? Turn one over",s:"The pile has more cards. Turning one over is a move too.",seq:{rows:[["card",["Pile"]]],go:["Pile"],set:[{Pile:"GRAPE"}]},ok:"There's one more fruit."}
];
return {init(core){K=core},deal,tick,next,onAct,cpu,pub,renderHost,renderPlayer,cine,RULES,STEPS,
  levels:DECKS.map(d=>({id:"cd-"+d.id,name:d.name,say:d.say,set:{}})),deck:d=>DECK[d],
  auto(ph){const x=X();return ph==="wing"?{secs:x.lives<=0?7:10,label:x.lives<=0?"How it ends":"New cards",next:x.lives<=0?"See how it ends":"Deal it again",go:next}:null},
  scene(ph,x){return ph==="sort"?[DECK[x.deck].name,"The Card Drawers"]:ph==="wing"?["Out of moves",DECK[x.deck].name]:ph==="result"?["The Card Drawers","Get It Together"]:null},
  test:{DECKS,build,think,moves,move,draw,stuck,won,copy,setK:k=>K=k}};
};
