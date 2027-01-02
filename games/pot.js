/* Don't Touch the Pot (id "pot"): one pot of money that belongs to everybody, and a secret offer every Sunday. Leave it alone and the pot grows.
   Take it, and it's yours, but the pot loses double. Then the whole table talks it out and votes. At the end every hand that was in the pot is read out loud.
   The rules and the levels are in games/pot-sim.js. tools/pot-check.js plays them.
   Who took what never goes out with pub(): it sits in H.ext on the TV, and each phone gets its own pocket through its private card. */
(function(){
"use strict";
const ID="pot",Q=window.GN_KIT,S=window.GN_POTSIM,DAY=["First Sunday","Second Sunday","Third Sunday","Fourth Sunday","Fifth Sunday","Sixth Sunday","Seventh Sunday"],STEP=3400,QUIET=12000;
let K=null,busy=false;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),lv=x=>S.LV[x.g.level],mod=(x,m)=>lv(x).mod===m,money=n=>"$"+Math.round(n).toLocaleString("en-US");
const push=()=>{K.broadcast();K.renderHost()},hands=n=>n===1?"1 hand":(n||"No")+" hands";
const people=(x,l)=>{const on=new Set(Q.here());return l.filter(p=>on.has(p))};
const day=i=>DAY[i]||"Sunday "+(i+1);

/* ---------- a game ---------- */
function cfgRows(box,c,set,segRow){
  box.append(segRow("Sundays",[[4,"4"],[5,"5"],[6,"6"]],c.rounds,set("rounds"),"The last one is always The Last Plate."),
    segRow("Time to talk",[[45,"45 s"],[75,"75 s"],[120,"2 min"]],c.talk,set("talk"),"It ends early once everybody has voted."),
    segRow("When you get cut",[["on","You lose a chance"],["off","You're out"]],c.chances==="off"?"off":"on",set("chances"),c.chances==="off"?"No share of the pot, but you still get a vote. It stops when two are left.":"Three chances each. Every chance you have left is a share of the pot."));
}
const pocket=(x,p)=>({v:x.cv,cash:x.g.cash[p],gift:x.g.gift[p],clean:!x.g.ever[p],note:x.notes[p]||null});
async function deal(ids){
  const c=K.cfg(ID),gone=c.chances==="off",max=gone?1:Q.full(),g=S.start(ids,{level:S.LV[c.level]?c.level:"sunday",max,gone,rounds:Math.max(2,Number(c.rounds)||5)});
  const x={g,cv:0,notes:{},talk:c.talk||75,picks:{},votes:{},step:0,endsAt:0,lastSec:null};
  const more=100*Q.perk("pot-fat")*ids.length;g.pot+=more;g.first+=more;
  const cards={};ids.forEach(p=>cards[p]=pocket(x,p));const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  if(!gone)x.ch=GN_LIVES.make(ids.map(id=>({id,name:K.nameOf(id)})),max);
  K.H.ext=x;sunday();
}
function sunday(){const x=X();S.next(x.g,Math.random);x.picks={};x.votes={};x.notes={};x.endsAt=0;K.setPhase("pick")}
/* Everybody has chosen: the money moves, each phone learns what it got, and the TV only learns how many hands there were. */
async function closeLid(){
  const x=X();if(!x||K.H.phase!=="pick"||busy)return;busy=true;
  try{
    const d=S.settle(x.g,S.live(x.g).filter(p=>x.picks[p]==="take"),Math.random);x.cv++;x.notes={};
    Object.entries(d.note).forEach(([p,n])=>x.notes[p]=n.who?K.nameOf(n.who)+(n.did?" had a hand in the pot last Sunday.":" left it alone last Sunday."):n.t);
    const cards={};x.g.ids.forEach(p=>cards[p]=pocket(x,p));try{await K.setCards(cards)}catch(e){}
    if(X()!==x)return;if(d.offer.final||S.broke(x.g))return receipts();
    x.endsAt=now()+x.talk*1000*(lv(x).quick||1)*(1+.1*Q.perk("clock"))+SHOW;x.openAt=now()+SHOW;x.lastSec=null;K.setPhase("vote");
  }finally{busy=false}
}
const SHOW=3000;
async function count(){
  const x=X();if(!x||K.H.phase!=="vote"||busy)return;busy=true;
  try{
    const d=S.judge(x.g,x.votes);x.endsAt=0;if(x.ch)GN_LIVES.lose(x.ch,d.cut);
    x.cv++;x.notes={};const cards={};x.g.ids.forEach(p=>cards[p]=pocket(x,p));try{await K.setCards(cards)}catch(e){}
    if(X()!==x)return;K.setPhase("cut");if(d.cut.length)K.FX.play(d.clean?"lose":"solve");
  }finally{busy=false}
}
function on(){const x=X();if(!x||K.H.phase!=="cut")return;if(S.over(x.g))return receipts();sunday()}
function receipts(){const x=X();x.step=0;x.endsAt=0;x.stepAt=now()+SHOW+STEP*.6;x.split=S.split(x.g);K.setPhase("receipts")}
function finish(){
  const x=X();if(!x||K.H.phase!=="receipts")return;const o=x.split.out,l=x.g.ids.slice().sort((a,b)=>o[b].total-o[a].total),top=o[l[0]].total,rp={};
  x.rank=l;x.champs=l.filter(p=>o[p].total===top);const second=l.find(p=>o[p].total<top),two=second?o[second].total:-1;
  l.forEach(p=>{rp[p]=(o[p].total===top?3:o[p].total===two?2:0)+(o[p].bonus?1:0)});if(x.ch)x.ch.last=l.filter(p=>GN_LIVES.left(x.ch,p)<x.g.max);K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
function onAct(p){
  const x=X(),id=p.pid;if(!x||p.i!==x.g.i||!x.g.ids.includes(id))return;
  if(p.type==="pick"&&K.H.phase==="pick"&&S.live(x.g).includes(id)&&(p.c==="take"||p.c==="leave")){const had=id in x.picks;x.picks[id]=p.c;if(!had){K.FX.play("vote");push()}return}
  if(p.type==="vote"&&K.H.phase==="vote"){const t=String(p.target);if(t!=="trust"&&(t===id||!S.live(x.g).includes(t)))return;const had=id in x.votes;x.votes[id]=t;if(!had){K.FX.play("vote");push()}}
}
const allPicked=x=>{const l=people(x,S.live(x.g));return l.length>0&&l.every(p=>x.picks[p])},allVoted=x=>{const l=people(x,x.g.ids);return l.length>0&&l.every(p=>x.votes[p])};
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host")return;const x=h.ext;if(!x||!x.g)return;
  if(h.phase==="vote"&&x.endsAt){const l=now()<x.openAt?99:Q.tvClock("ptTimer",x,10);if(l<=0||allVoted(x)&&now()>x.openAt+QUIET*(lv(x).quick||1))count();return}
  if(h.phase==="receipts"&&x.step<x.g.log.length&&now()>=x.stepAt){x.step++;x.stepAt=now()+STEP;const d=x.g.log[x.step-1];K.FX.play(d.in.length?"drum":"accept",d.in.length?.5:undefined);if(d.in.length>1||d.won)Q.rec("crowd-gasp",{vol:.3});push()}
}

/* ---------- computer players ---------- */
const TALK=["#'s pockets look heavy.","#, why are you sweating?","I smell gravy on #.","# got real quiet.","I was in the living room. Ask anybody.","Somebody's lying, and it isn't me.","# said “what pot?” That's a whole confession.","I'm just here for the macaroni."];
function cpu(pid){
  const x=X(),ph=K.H.phase;if(!x||!x.g)return null;const g=x.g,k=g.i,R=l=>l[K.rnd(l.length)];
  if(ph==="pick"&&!x.picks[pid]&&S.live(g).includes(pid)&&K.cpu.soon(pid,"p"+k,2.5,9))return {type:"pick",i:k,c:Math.random()<S.tempt(g,pid,S.now(g).offer.k)?"take":"leave"};
  if(ph!=="vote"||now()<x.openAt)return null;const d=S.now(g),o=S.live(g).filter(p=>p!==pid);
  const spot=K.H.roster.filter(r=>r.cpu).findIndex(r=>r.pid===pid);
  if(o.length&&spot<3&&K.cpu.soon(pid,"s"+k,4+5*spot,9+6*spot)&&K.cpu.once(pid,"s"+k))K.cpu.say(pid,R(TALK).replace("#",K.nameOf(d.hint?R(d.hint.filter(p=>p!==pid).concat(o[0]).slice(0,1)):R(o))));
  if(!x.votes[pid]&&o.length&&K.cpu.soon(pid,"v"+k,8,22)){
    const seen=Object.entries(x.votes).filter(([v,t])=>!K.cpu.is(v)&&t!==pid).map(e=>e[1]),r=Math.random(),hot=d.in.filter(p=>p!==pid),hint=(d.hint||[]).filter(p=>p!==pid);
    return {type:"vote",i:k,target:!d.in.length&&r<.6?"trust":hint.length&&r<.5?R(hint):seen.length&&r<.5?R(seen):hot.length&&r<.5+.2*(K.cpu.skill||.5)?R(hot):r<.82?"trust":R(o)};
  }
  return null;
}
/* What every phone may know. The names of who took it only go out once the game is over and the TV is reading them. */
/* Lights out, or the Static on the counter: the money would give the true count away, so it stays hidden until the votes are in. */
const hush=x=>K.H.phase==="vote"&&(mod(x,"dark")||mod(x,"static"));
function pub(){
  const x=X();if(!x||!x.g)return null;const g=x.g,d=S.now(g),ph=K.H.phase,o=d.offer,after=ph!=="pick",end=ph==="receipts"||ph==="result";
  return {level:g.level,i:g.i,rounds:g.rounds,ids:g.ids,live:S.live(g),hearts:g.hearts,max:g.max,gone:g.gone,pot:hush(x)?d.from:g.pot,cv:x.cv,
    offer:{k:o.k,name:o.name,say:o.say,take:o.take,leave:o.leave,final:o.final},chose:ph==="pick"?Object.keys(x.picks):null,voted:ph==="vote"?Object.keys(x.votes):null,
    count:after&&d.show?d.count:null,from:d.from,to:after&&!hush(x)?d.to:d.from,hint:after?d.hint||null:null,endsAt:x.endsAt,openAt:x.openAt||0,snap:now(),
    res:ph==="cut"?{cut:d.cut,clean:d.clean||[],back:d.back,sorry:d.sorry,safe:d.safe,tie:!!d.tie}:null,
    log:end?g.log.slice(0,ph==="result"?99:x.step).map(d=>({name:d.offer.name,in:d.in})):null,step:x.step,out:ph==="result"?x.split.out:null,dry:end?S.broke(g):null,champs:x.champs||null};
}

/* ---------- drawing ---------- */
/* The pot itself. full: 0 to 1. The bills stand as high as the money. */
function pot(full,cls){
  const e=document.createElement("div"),f=Math.max(0,Math.min(1,full)),n=Math.round(f*9),up=Math.round(34*f);e.className="pt-pot "+(cls||"");e.setAttribute("aria-hidden","true");
  const bills=Array.from({length:n},(_,i)=>{const a=(i*37%50)-25,x=96+(i*53%208),y=112-up*(.5+(i*29%50)/100)-(i%3)*10;return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-34" y="-19" width="68" height="38" rx="5" fill="${i%2?"#2f9e6a":"#47b981"}" stroke="#0e2a24" stroke-width="5"/><circle r="10" fill="#d9f5dc" stroke="#0e2a24" stroke-width="3"/></g>`}).join("");
  e.innerHTML=`<svg viewBox="0 0 400 330"><ellipse cx="200" cy="116" rx="158" ry="34" fill="#3a1606" stroke="#1d0b04" stroke-width="9"/>${bills}<path d="M42 116C34 232 70 306 200 306S366 232 358 116C358 136 290 152 200 152S42 136 42 116Z" fill="#d98a1e" stroke="#1d0b04" stroke-width="9" stroke-linejoin="round"/><path d="M62 160C64 232 96 284 176 292C116 270 92 226 88 166Z" fill="#ffc95a" opacity=".85"/><path d="M42 150C6 142 2 206 52 206M358 150C394 142 398 206 348 206" fill="none" stroke="#1d0b04" stroke-width="22" stroke-linecap="round"/><path d="M42 150C6 142 2 206 52 206M358 150C394 142 398 206 348 206" fill="none" stroke="#a75c12" stroke-width="9" stroke-linecap="round"/></svg>`;
  return e;
}
const sum=(x,was)=>{const g=x.g,v=was==null?g.pot:was;return K.el("div",{class:"pt-sum"},pot(hush(x)?.5:v/(g.first*1.25)),K.el("p",{class:"pt-cash"},K.el("small",{text:"In the pot"}),K.el("b",{text:hush(x)?"$ ???":money(v)})))};
function table(x,done,said){
  const el=K.el,g=x.g,many=g.ids.length>8,e=el("ul",{class:"pt-folk"+(many?" many":"")});
  g.ids.slice(0,many?18:8).forEach(p=>{const ok=done(p),out=g.gone&&!g.hearts[p];e.append(el("li",{class:(ok?"ok":"")+(out?" out":"")},many?null:K.pic(p,out?"lose":ok?"idle":"think","sm"),el("span",null,el("b",{text:K.nameOf(p)}),g.gone?null:Q.hearts(g.hearts[p],g.max)),el("em",{text:out?(ok?"Voted":"Cut"):ok?said:""})))});
  if(g.ids.length>18)e.append(el("li",{class:"more"},el("span",{text:"and "+(g.ids.length-18)+" more"})));return e;
}
function bars(x,d){
  const el=K.el,c=d.tally||{},top=Math.max(1,...Object.values(c)),l=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,6),face=mod(x,"face"),e=el("div",{class:"pt-bars"});
  l.forEach(t=>{const who=Object.keys(d.votes).filter(v=>d.votes[v]===t).map(K.nameOf),r=el("div",{class:d.cut.includes(t)?"cut":t==="trust"?"trust":""},el("b",{text:t==="trust"?"I trust y'all":K.nameOf(t)}),el("i",null,el("u",{style:"width:"+c[t]/top*100+"%"})),el("em",{text:c[t]}));if(face)r.append(el("small",{text:Q.list(who.slice(0,8))}));e.append(r)});
  if(!l.length)e.append(el("p",{class:"sub",text:"Nobody voted."}));return e;
}
const faces=(l,mood,n)=>K.el("div",{class:"pt-faces"},...l.slice(0,n||6).map(p=>K.el("span",null,K.pic(p,mood,"sm"),K.el("b",{text:K.nameOf(p)}))),l.length>(n||6)?K.el("span",{class:"more"},K.el("b",{text:"+"+(l.length-(n||6))})):null);

/* ---------- the TV ---------- */
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.g||!x.g.log.length)return;const g=x.g,d=S.now(g),o=d.offer,st=el("div",{class:"pt-kit p-"+h.phase+(mod(x,"dark")?" m-dark":"")});
  if(h.phase==="pick"){
    const n=S.live(g).filter(p=>x.picks[p]).length;
    st.append(sum(x),el("div",{class:"pt-mid"},el("p",{class:"eyebrow",text:o.final?"The last one":day(g.i)+" of "+g.rounds}),el("h2",{class:"pt-name",text:o.name}),el("p",{class:"pt-say",text:o.say}),
      el("p",{class:"pt-ask",text:"Choose on your phone. Keep a straight face."}),el("button",{class:"btn-chalk btn-small",text:"Go on without the rest",disabled:n?null:"",onclick:closeLid})),table(x,p=>x.picks[p],"Chose"));main.append(st);return;
  }
  if(h.phase==="vote"){
    const diff=d.to-d.from,txt=!d.show?"It's too dark to count hands.":d.won?"One hand got away with it.":d.count?hands(d.count)+" went in.":"Nobody touched it.";
    st.append(sum(x),el("div",{class:"pt-mid"},el("p",{class:"eyebrow",text:o.name}),el("h2",{class:"pt-name",text:txt}),el("p",{class:"pt-diff "+(hush(x)||diff<0?"down":"up"),text:hush(x)?"You'll see the money after the vote.":diff<0?"The pot lost "+money(-diff)+".":diff?"The pot grew "+money(diff)+".":"The pot didn't move."}),
      d.hint?el("p",{class:"pt-hint"},el("span",{text:"The neighbor saw one of them do it:"}),faces(d.hint,"shock",2)):null,
      el("p",{class:"pt-ask",text:d.count||!d.show?"Who was it? Talk it out, then vote.":"Do y'all trust each other? Talk, then vote."}),el("div",{class:"timer",id:"ptTimer",text:K.fmt(Math.max(0,(x.endsAt-now())/1000))}),
      el("div",{class:"row"},el("button",{class:"btn-chalk btn-small",text:"Count the votes",onclick:count}),el("button",{class:"btn-chalk btn-small",text:"+30 sec",onclick:()=>{x.endsAt+=30000;x.lastSec=null;push()}}))),table(x,p=>x.votes[p],"Voted"));main.append(st);return;
  }
  if(h.phase==="cut"){
    const c=d.cut,who=c[0]||d.safe,cl=(d.clean||[]).length,nm=Q.list(c.map(K.nameOf)),head=c.length?nm+(c.length>1?" get cut!":" gets cut!"):d.safe?"The apron saved "+K.nameOf(d.safe)+"!":d.tie?"It's a tie. Nobody gets cut.":"Nobody gets cut.";
    const why=[];if(d.back)why.push(money(d.back)+" came out of those pockets and went back in the pot.");else if(c.length>cl)why.push("There were hands in the pot, but nothing in the pockets.");
    if(cl)why.push(Q.list(d.clean.map(K.nameOf))+(cl>1?" never touched it. The pot pays them ":" never touched it. The pot pays ")+money(d.sorry)+" to say sorry.");if(d.safe)why.push("Nobody can cut you in Big Mama's apron. Now everybody knows who took it.");if(!c.length&&!d.safe)why.push(d.tie?"It takes one clear name.":"It takes at least two people to agree.");
    st.append(el("div",{class:"pt-who"},who?Q.shot(who,d.safe||d.clean&&d.clean.includes(who)?"shock":"lose","med",K.nameOf(who)):sum(x)),el("div",{class:"pt-mid"},el("p",{class:"verdict "+(cl||!c.length?"lose":"win"),text:head}),...why.map(t=>el("p",{class:"pt-say",text:t})),
      c.length&&!g.gone?el("p",{class:"pt-ask",text:GN_LIVES.said(x.ch)}):null,el("button",{class:"btn-big",text:S.over(g)?"Read the receipts":g.i+2>=g.rounds?"Next: The Last Plate":"Next Sunday",onclick:on})),el("div",{class:"panel"},el("h3",{text:"The votes"}),bars(x,d),who?el("p",{class:"pt-left",text:"In the pot: "+money(g.pot)}):null));main.append(st);return;
  }
  if(h.phase==="receipts"){
    const all=x.step>=g.log.length,l=el("ol",{class:"pt-rec"});
    g.log.forEach((d,i)=>{const s=i<x.step;l.append(el("li",{class:(s?"on":"")+(i===x.step-1?" new":"")+(s&&!d.in.length?" clean":"")},el("span",null,el("small",{text:d.offer.final?"The last one":day(i)}),el("b",{text:d.offer.name})),s?d.in.length?faces(d.in,d.won?"win":"shock",7):el("em",{text:"Nobody touched it"}):el("em",{text:"· · ·"})))});
    const clean=g.ids.filter(p=>!g.ever[p]);
    st.append(el("div",{class:"pt-mid wide"},el("p",{class:"eyebrow",text:S.broke(g)?"The pot is empty":"Big Mama kept every receipt"}),el("h2",{class:"pt-name",text:S.broke(g)?"Y'all ate the whole pot!":"Who had a hand in it?"}),l,
      all?el("p",{class:"pt-say",text:S.broke(g)?"Big Mama empties every pocket. "+(x.split.money?Q.list(x.split.who.slice(0,4).map(K.nameOf))+(x.split.who.length>1?" took the least, so they split ":" took the least, so they get ")+money(x.split.money)+".":"There was nothing in them."):clean.length?Q.list(clean.slice(0,5).map(K.nameOf))+(clean.length>1?" never touched it. ":" never touched it. ")+money(x.split.out[clean[0]].bonus)+(clean.length>1?" each from Big Mama.":" from Big Mama."):"Every single one of you."}):null,
      all?el("button",{class:"btn-big",text:S.broke(g)?"See who won":"Split the pot",onclick:finish}):el("button",{class:"btn-chalk btn-small",text:"Show them all",onclick:()=>{x.step=g.log.length;push()}})));main.append(st);return;
  }
  if(h.phase==="result"){
    const c=x.champs,out=x.split.out,sb=K.scoreboard(),tb=el("tbody");
    x.rank.slice(0,10).forEach(p=>{const r=out[p];tb.append(el("tr",{class:c.includes(p)?"top":""},el("th",{scope:"row",text:K.nameOf(p)}),el("td",{text:money(r.share)}),el("td",{text:r.kept?money(r.kept):"·"}),el("td",{text:r.gift+r.bonus?money(r.gift+r.bonus):"·"}),el("td",null,el("b",{text:money(r.total)}))))});
    main.append(el("p",{class:"verdict win",text:c.length>1?"It's a tie!":K.nameOf(c[0])+" goes home with "+money(out[c[0]].total)+"!"}),el("p",{class:"reveal-line",text:x.split.dry?"Next time, leave some for everybody.":c.some(p=>g.ever[p])?"And some of it was even honest.":"And never touched the pot once."}),
      el("div",{class:"pt-champs"},...c.slice(0,3).map(p=>Q.shot(p,"win","med",K.nameOf(p)))),
      el("div",{class:"panel"},el("h3",{text:"Where the money went"}),el("table",{class:"pt-ledger"},el("thead",null,el("tr",null,...["",x.split.dry?"Pockets split":"Share","Kept","From Big Mama","Total"].map(t=>el("th",{scope:"col",text:t})))),tb),g.gone||x.split.dry?null:el("p",{class:"sub",text:"The pot is split by chances: one share for every chance you have left."}),x.rank.length>10?el("p",{class:"sub",text:"and "+(x.rank.length-10)+" more"}):null));
    sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Most money +3, second +2. Never touched the pot +1."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- the phones ---------- */
let key="",mine=null,asked=0;
const pockets=(c,x,me)=>K.el("div",{class:"pt-pocket"},K.el("p",null,K.el("small",{text:"Your pocket"}),K.el("b",{text:c?money(c.cash+c.gift):"…"})),K.el("p",null,K.el("small",{text:"Only you can see this"}),K.el("b",{text:!c?"…":c.clean?"Clean hands":"You took some"})));
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid,nm=p=>K.rosterName(s,p);if(!x)return;
  if(!x.ids.includes(me)){v.append(el("p",{class:"sub",text:"You're watching this one. You get a seat in the next game."}));return}
  const c=K.card();if(!c){if(K.cardErr())v.append(el("div",{class:"panel"},el("p",{class:"status err",text:K.cardErr()}),el("button",{class:"btn-felt",text:"Try again",onclick:K.retryCard})));else v.append(el("p",{class:"status on-felt",text:"Finding your pocket…"}));return}
  const want=s.round+"|"+x.cv;if((c.v||0)<x.cv&&!K.P.fetching&&asked!==want){asked=want;K.retryCard()}const fresh=(c.v||0)>=x.cv;
  const k=s.round+"|"+x.i+"|"+s.phase;if(k!==key){key=k;mine=null}
  const box=el("div",{class:"pt-ph"}),out=x.gone&&!x.hearts[me];v.append(box);
  const choose=(type,val,data)=>{mine=val;K.act(type,Object.assign({i:x.i},data));K.FX.play("tap");K.FX.vibrate(15);K.renderPlayer()};
  if(s.phase==="pick"){
    if(out){box.append(el("p",{class:"big-msg",text:"You got cut."}),el("p",{class:"sub",text:"No more offers for you, but you still get a vote."}));return}
    const b=(val,t,cls)=>el("button",{type:"button",class:"pt-pick "+cls,"aria-pressed":String(mine===val),text:t,onclick:()=>choose("pick",val,{c:val})});
    box.append(el("div",{class:"pt-offer"},el("p",{class:"eyebrow",text:x.offer.final?"The last one":day(x.i)}),el("h2",{text:x.offer.name}),el("p",{text:x.offer.say}),x.offer.k==="cash"||x.offer.k==="auntie"||x.offer.k==="mail"?el("p",{class:"pt-rule",text:"Whatever you take, the pot loses double."}):null),
      b("leave",x.offer.leave,"leave"),b("take",x.offer.take,"take"),mine||(x.chose||[]).includes(me)?el("p",{class:"status on-felt",text:"Got it. Keep a straight face."}):pockets(c,x,me));return;
  }
  if(s.phase==="vote"){
    const note=fresh&&c.note;
    if(note)box.append(el("p",{class:"pt-note",text:note}));box.append(el("p",{class:"big-msg",text:"Who gets cut?"}));
    const g=el("div",{class:"vote-grid"}),add=(id,t,cls)=>g.append(el("button",{type:"button",class:cls||"",text:t,"aria-pressed":String(mine===id),onclick:()=>choose("vote",id,{target:id})}));
    add("trust","I trust y'all","trust");x.live.filter(p=>p!==me).forEach(p=>add(p,nm(p)));box.append(g,el("p",{class:"status on-felt",text:mine||(x.voted||[]).includes(me)?"Your vote is in. You can still change it.":"Talk first. It takes two votes to cut somebody."}),pockets(c,x,me));return;
  }
  if(s.phase==="cut"){
    const r=x.res,got=r.cut.includes(me),clean=r.clean.includes(me);
    box.append(el("p",{class:"verdict "+(got?"lose":"win"),text:got?"You got cut!":r.safe===me?"The apron saved you!":r.cut.length?"You're still good.":"Nobody got cut."}),el("p",{class:"sub",text:got?clean?"And your hands were clean. That's "+money(r.sorry/r.clean.length)+" from the pot, to say sorry.":"What was in your pocket went back in the pot.":r.cut.length?Q.list(r.cut.map(nm))+" got cut.":"Look up at the TV."}),pockets(fresh?c:null,x,me));return;
  }
  if(s.phase==="receipts"){const n=(x.log||[]).filter(d=>d.in.includes(me)).length;box.append(el("p",{class:"big-msg",text:"Look up."}),el("p",{class:"sub",text:n?"Your name came up "+(n===1?"once.":n+" times."):x.step?"Nothing on you so far.":"Big Mama's reading the receipts."}));return}
  const r=x.out&&x.out[me];if(!r)return;const w=(x.champs||[]).includes(me),row=(t,n)=>n?el("li",null,el("span",{text:t}),el("b",{text:money(n)})):null;
  box.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You win!":"You got "+money(r.total)}),el("ul",{class:"pt-slip"},row(x.dry?"Your part of the pockets":"Your share of the pot",r.share),row("What you took and kept",r.kept),row("The pot said sorry",r.gift),row("Clean hands bonus",r.bonus),el("li",{class:"sum"},el("span",{text:"Total"}),el("b",{text:money(r.total)}))),K.myScore(s));
}

function cine(p){
  const x=X();if(!x||!x.g||!x.g.log.length)return null;const g=x.g,l=lv(x),d=S.now(g),who=K.cineCast(S.live(g));
  if(p==="pick")return g.i?["act",{eyebrow:d.offer.final?"One more, and then we count it":day(g.i),title:d.offer.name,sub:money(g.pot)+" in the pot.",who:who.slice(0,4),mood:"think",cue:d.offer.final?"danger":"transition",ms:2600}]
    :["intro",{eyebrow:"Don't Touch the Pot",title:l.name,sub:l.say,who,sahab:"think",where:Q.first(ID)?["Big Mama's kitchen","The pot belongs to everybody"]:l.where,ms:4600}];
  if(p==="vote")return ["act",{eyebrow:"The lid comes off",title:!d.show?"Somebody's in the kitchen":d.won?"One hand got it":d.count?hands(d.count)+" in the pot":"Nobody touched it",sub:hush(x)?"The money stays hidden until y'all vote.":money(d.from)+" before. "+money(d.to)+" now.",who:who.slice(0,5),mood:d.in.length||!d.show?"shock":"win",cue:d.in.length||!d.show?"danger":"reward",ms:SHOW-200}];
  if(p==="cut")return ["reveal",{eyebrow:"The table has spoken",title:d.cut.length?Q.list(d.cut.map(K.nameOf)):d.safe?"Saved by the apron":"Nobody",sub:d.cut.length?(d.clean?"Clean hands. Y'all were wrong.":"Turn out your pockets."):d.tie?"It's a tie.":"Everybody stays.",who:K.cineCast(d.cut.length?d.cut:d.safe?[d.safe]:S.live(g).slice(0,4)),mood:d.cut.length&&!d.clean?"lose":"shock",cue:"hit"}];
  if(p==="receipts")return ["act",{eyebrow:S.broke(g)?"The pot is empty":"That was the last one",title:"The receipts",sub:"Big Mama writes everything down.",who:who.slice(0,5),mood:"shock",sahab:"point",cue:"danger",ms:SHOW-200}];
  if(p==="result"){const c=x.champs;return ["win",{eyebrow:l.name,title:c.length>1?"It's a tie!":K.nameOf(c[0])+" wins!",sub:money(x.split.out[c[0]].total)+(c.length>1?" each.":"."),who:K.cineCast(c.slice(0,6)),sahab:"win"}]}
  return null;
}
setInterval(tick,250);
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Don't Touch the Pot",min:3,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. There's one pot of money, it belongs to everybody, and every phone gets a secret offer."},
    rules:["The money in the pot belongs to all of you. Every Sunday your phone makes you an offer. Leave it alone and the pot grows, or take it. Whatever you take is yours, but the pot loses double.","The TV only says how many hands went in. Talk it out, then vote somebody out of the kitchen, or vote “I trust y'all”. It takes two votes to cut somebody, and a tie cuts nobody.","Get cut and you lose one of three chances, and what you took goes back in. If your hands were clean, the pot pays you to say sorry.","At the end, the TV reads out every hand that was in the pot. Then you split what's left: every chance you still have is one share. Most money wins. If the pot runs dry, the cleanest hands split what was in everybody's pockets."]},
  defaults:{level:"sunday",rounds:5,talk:75,chances:"on"},
  levels:S.LEVELS.map(l=>({id:l.id,name:l.name,say:l.say,where:l.where,set:{level:l.id}})),
  upgrades:[{id:"pot-fat",icon:"🍲",name:"Bigger Pot",say:"Don't Touch the Pot starts with $100 more for each player",max:2}],
  startPhase:"pick",cardPhases:["pick","vote","cut","receipts","result"],hud:"own",tour:{set:{rounds:4,talk:60}},won(){return null},
  init(core){K=core;Q.init(core)},
  thaw(x){if(!x||!x.g)return;busy=false;if(x.endsAt&&x.endsAt<now()+20000)x.endsAt=now()+20000;if(x.stepAt)x.stepAt=now()+1500},
  auto(ph){const x=X();if(!x||!x.g)return null;
    if(ph==="pick"){const l=S.live(x.g),n=l.filter(p=>x.picks[p]).length;return {secs:n*2>=l.length?60:0,all:allPicked(x),wait:900,label:"The lid goes back on",go:closeLid}}
    if(ph==="cut")return {secs:14,label:S.over(x.g)?"The receipts":"Next Sunday",next:S.over(x.g)?"Read the receipts":"Next Sunday",go:on};
    if(ph==="receipts"&&x.step>=x.g.log.length)return {all:true,wait:11000,label:"Splitting the pot",next:"Split the pot",go:finish};return null},
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():null,l=x&&x.g?lv(x).name:"Don't Touch the Pot";return {pick:["A secret offer",l],vote:["Who was it?",l],cut:["The vote",l],receipts:["The receipts",l],result:["Counting it out",l]}[ph]||null},
  music(ph){return ph==="vote"?["tense",.2]:ph==="result"?["party",.3]:["lobby",.14]},
  score(ph){return ph==="pick"?"main":ph==="vote"?"tension":ph==="cut"?"after":ph==="receipts"?"peak":"after"},
  test:{S}
};
})();
