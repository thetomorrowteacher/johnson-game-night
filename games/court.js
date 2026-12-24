/* Order in the Court (id "court"): one person is charged with something silly. Two sides build a case from the exhibits on their phones and argue
   out loud, the rest is the jury, and Sahab has the gavel. The cases are in games/court-cases.js.
   One turn: the lawyer picks an exhibit (pick), argues it (talk) while the other side can object and the jury buys it or doesn't, then it's weighed (mark).
   Six turns, then the jury votes, and Sahab's vote goes with the heavier side of the scale. The side that lost can appeal.
   The three chances are Sahab's patience, and the whole room shares them: a wrong objection, a broken house rule and an appeal cost one each.
   At zero the judge throws everybody out. That is a mistrial, and the only way to lose. */
(function(){
"use strict";
const ID="court",Q=window.GN_KIT,CASES=window.GN_COURT||[];
const C={};CASES.forEach(c=>C[c.id]=c);
const SIDE={p:"Prosecution",d:"Defense"},OTHER={p:"d",d:"p"};
let K=null;
const X=()=>K.H&&K.H.ext;
const fill=(t,x)=>t.replace(/\{A\}/g,x.accName);
const card=(x,side,i)=>C[x.room][side][i];
const now=()=>Date.now();

function cfgRows(box,c,set,segRow){
  box.append(segRow("Time to argue",[[25,"25 s"],[40,"40 s"],[60,"60 s"]],c.talk,set("talk"),"You can always rest your case early."));
}

/* ---------- picking the court ---------- */
function seat(ids,c){
  const seen=K.H.courtSeat=K.H.courtSeat||{},n=ids.length;
  /* people before computers, and whoever has had the floor the least before anybody else */
  const q=K.shuffle(ids).sort((a,b)=>(K.cpu.is(a)-K.cpu.is(b))||((seen[a]||0)-(seen[b]||0))),take=()=>{const id=q.shift();seen[id]=(seen[id]||0)+1;return id};
  const s={acc:null,p:[],d:[],j:[]};
  if(!c.acc)s.acc=take();
  s.p.push(take());
  if(c.acc){s.d.push(take());if(n>=6)s.d.push(take())}else{if(n>=5)s.d.push(take());s.d.push(s.acc)}
  if(n>=7)s.p.push(take());
  s.j=q;return s;
}
async function deal(ids){
  const c=K.cfg(ID),seen=K.H.courtSeen=K.H.courtSeen||[],k=C[c.case]||K.shuffle(CASES).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id))[0];seen.push(k.id);
  const seats=seat(ids,k),hands={},cards={};ids.forEach(id=>cards[id]={role:"j"});
  ["p","d"].forEach(s=>{
    /* each lawyer gets a mix: something heavy, something shaky */
    const w=seats[s],per=w.length>1?3:5,mix=K.shuffle([0,1,2,3]).concat(K.shuffle([4,5,6])),use=mix.slice(0,w.length>1?4:3).concat(mix.slice(4,w.length>1?6:6));
    const deck=K.shuffle(use);w.forEach((id,i)=>{hands[id]=deck.filter((_,j)=>j%w.length===i).slice(0,per);cards[id]={role:s,hand:hands[id].map(j=>({i:j,w:k[s][j][0],bad:!!k[s][j][1],t:k[s][j][2].replace(/\{A\}/g,k.acc||K.nameOf(seats.acc))}))}});
  });
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;
  const turns=[];for(let i=0;i<3;i++)["p","d"].forEach(s=>turns.push({s,who:seats[s][i%seats[s].length]}));
  const n=Q.lives();
  K.H.ext={room:k.id,accName:k.acc||K.nameOf(seats.acc),seats,hands,turns,n:-1,st:"",played:[],lives:n,max:Math.max(n,Q.full()),talk:Math.round((c.talk||40)*(1+.1*Q.perk("clock"))),note:null,had:n,votes:{},guess:{},appeals:0,verdict:null};
  K.setPhase("charge");
}

/* ---------- the trial ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const say=(x,t,ok)=>{x.note={t,ok,n:(x.note?x.note.n:0)+1,at:now()}};
const turn=x=>x.turns[x.n],ex=x=>x.played[x.n];
const cost=(x,why)=>{x.lives=Math.max(0,x.lives-1);say(x,why+" "+Q.left(x.lives)+".",false)};
const free=(x,id)=>x.hands[id].filter(i=>!x.played.some(e=>e.who===id&&e.i===i));
function begin(){if(K.H.phase!=="charge")return;const x=X();nextTurn(x,3000);K.setPhase("trial")}
function nextTurn(x,wait){
  x.n++;const t=turn(x);if(!t)return false;
  x.st="pick";x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+20000;x.lastSec=null;x.played[x.n]={s:t.s,who:t.who,i:null,bel:{},foul:{},obj:null,pts:0};return true;
}
function show(x,i){
  const e=ex(x);if(!e||x.st!=="pick"||!free(x,e.who).includes(i))return;
  e.i=i;x.st="talk";const more=8*Q.has(e.who,"court-voice"),secs=K.cpu.is(e.who)?16:x.talk+more;x.endsAt=now()+secs*1000;x.talkAt=now();x.lastSec=null;say(x,"The jury is listening.",true);
  K.FX.play("swoosh");push();
}
function mark(x){if(x.st!=="talk")return;x.st="mark";x.markAt=now();x.endsAt=now()+(ex(x).obj&&ex(x).obj.ok?3600:7000);x.lastSec=null;push()}
/* The other side stands up. Shaky: the exhibit goes out the window. Solid: the judge is annoyed. */
function object(pid){
  const x=X(),e=ex(x);if(!e||x.st!=="talk"||e.obj||!x.seats[OTHER[e.s]].includes(pid))return;
  const bad=!!card(x,e.s,e.i)[1];e.obj={by:pid,ok:bad,at:now()};
  if(bad){say(x,"Sustained! That exhibit is thrown out.",true);K.addScores({[pid]:1+(Q.has(pid,"court-eye")?1:0)});Q.rec("chess-punch",{vol:.6},"accept");K.FX.confetti(20);mark(x)}
  else{cost(x,"Overruled!");Q.rec("chess-punch",{vol:.6},"reject");if(x.lives<=0)x.endsAt=now()+2600;else x.endsAt+=5000;push()}
}
/* put what was argued on the scale */
function weigh(x){
  const e=ex(x),c=e.i==null?null:card(x,e.s,e.i),J=x.seats.j.length,b=Object.values(e.bel),yes=b.filter(Boolean).length,no=b.length-yes,f=Object.keys(e.foul).length;
  e.foulUp=!!c&&!(e.obj&&e.obj.ok)&&f>0&&f*2>=J;
  e.pts=!c||(e.obj&&e.obj.ok)?0:Math.max(0,c[0]+(yes>no?1:no>yes?-1:0)-(e.foulUp?1:0));e.done=true;
  if(e.foulUp)cost(x,"The jury says "+K.nameOf(e.who)+" broke the house rule.");
}
const scale=x=>["p","d"].map(s=>x.played.filter(e=>e.s===s).reduce((t,e)=>t+(e.pts||0),0));
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="trial"||K.mode!=="host")return;const x=h.ext;if(!x||!x.st)return;
  if(now()<x.startsAt)return;
  const e=ex(x),left=Q.tvClock("ctTimer",x,x.st==="mark"?0:5);
  if(x.lives<=0&&left<=0)return finish("mistrial");
  if(x.st==="mark"&&!e.done){const on=x.seats.j.filter(id=>Q.here().includes(id));if(left<=1.5||(now()-x.markAt>1800&&(e.obj&&e.obj.ok||on.every(id=>e.bel[id]!=null)))){weigh(x);x.endsAt=now()+(e.foulUp?4200:2800);Q.rec(e.pts?"chess-punch":"boing",{vol:.4,len:1});return push()}}
  if(left>0)return;
  if(x.st==="pick"){const f=free(x,e.who);return f.length?show(x,f[K.rnd(f.length)]):(mark2(x))}
  if(x.st==="talk")return mark(x);
  if(!e.done){weigh(x);x.endsAt=now()+2500;return push()}
  if(x.lives<=0)return finish("mistrial");
  if(nextTurn(x))return push();
  x.votes={};x.guess={};K.setPhase("jury");
}
const mark2=x=>{x.st="mark";x.markAt=now();x.endsAt=now()+1500};
function onAct(p){
  const x=X(),ph=K.H.phase,id=p.pid;if(!x)return;const juror=x.seats.j.includes(id);
  if(ph==="trial"){
    const e=ex(x);if(!e||p.n!==x.n)return;
    if(p.type==="show"&&e.who===id)return show(x,p.i);
    if(p.type==="rest"&&e.who===id&&x.st==="talk"&&now()-x.talkAt>2500)return mark(x);
    if(p.type==="object")return object(id);
    if(!juror||!(x.st==="talk"||x.st==="mark"&&!e.done))return;
    if(p.type==="buy"){e.bel[id]=!!p.yes;return push()}
    if(p.type==="foul"){if(e.foul[id])delete e.foul[id];else e.foul[id]=1;return push()}
  }
  if(ph==="jury"&&p.type==="vote"){const m=juror?x.votes:x.guess,had=m[id]!=null;m[id]=!!p.guilty;if(!had)K.FX.play("vote");return push()}
  if(ph==="ruling"&&p.type==="appeal"&&canAppeal(x)&&x.seats[loser(x)].includes(id))appeal(id);
}

/* ---------- the verdict ---------- */
function count(){
  const x=X();if(K.H.phase!=="jury")return;
  const [p,d]=scale(x),v=Object.values(x.votes),g=v.filter(Boolean).length,cat=p>d,G=g+(cat?1:0),F=v.length-g+(cat?0:1);
  x.verdict=G>F?"guilty":"free";x.tally=[G,F];x.cat=cat;x.lastGuess=Object.assign({},x.guess);
  K.setPhase("ruling");
}
const loser=x=>x.verdict==="guilty"?"d":"p";
/* an appeal needs a chance to spend, and a card to play on both sides */
const canAppeal=x=>x.lives>1&&x.appeals<2&&["p","d"].every(s=>x.seats[s].some(id=>free(x,id).length));
function appeal(by){
  const x=X(),s=loser(x),who=q=>x.seats[q].slice().sort((a,b)=>free(x,b).length-free(x,a).length)[0];
  x.appeals++;cost(x,K.nameOf(by)+" appeals!");x.turns.push({s,who:who(s)},{s:OTHER[s],who:who(OTHER[s])});
  x.verdict=null;x.n--;nextTurn(x,2600);K.setPhase("trial");
}
function finish(end){
  const x=X(),rp={};if(K.H.phase==="result")return;
  if(end==="mistrial")x.verdict="mistrial";
  else{const w=OTHER[loser(x)];x.seats[w].forEach(id=>rp[id]=(rp[id]||0)+3);
    x.seats.j.forEach(id=>{if(x.votes[id]===(x.verdict==="guilty"))rp[id]=(rp[id]||0)+2});
    Object.entries(x.lastGuess||{}).forEach(([id,g])=>{if(g===(x.verdict==="guilty"))rp[id]=(rp[id]||0)+1});
    if(x.lives===x.had)K.H.roster.forEach(r=>rp[r.pid]=(rp[r.pid]||0)+1);
    K.addScores(rp)}
  K.H.reveal={rp,won:end!=="mistrial"};K.setPhase("result");
}

/* ---------- computer players ---------- */
const LINES=["Members of the jury, look at me. Now look at the evidence.","I don't like doing this. I love doing this.","I'll say it slowly, for the people in the back.","My mother raised me to tell the truth, so listen.","Write this down. You with the snacks, you too."];
let spoke="";
function cpu(pid){
  const x=X();if(!x)return null;const ph=K.H.phase,S=(k,a,b)=>K.cpu.soon(pid,k+x.n+"."+x.appeals,a,b),jur=x.seats.j.includes(pid);
  if(ph==="trial"){
    const e=ex(x);if(!e||now()<x.startsAt)return null;const c=e.i==null?null:card(x,e.s,e.i);
    if(e.who===pid){
      if(x.st==="pick"&&S("pick",2,5)){const f=free(x,pid),good=f.filter(i=>!card(x,e.s,i)[1]),l=good.length&&Math.random()<.75?good:f;return {type:"show",n:x.n,i:l.slice().sort((a,b)=>card(x,e.s,b)[0]-card(x,e.s,a)[0])[0]}}
      if(x.st==="talk"){const k=K.H.round+"|"+x.n;if(spoke!==k){spoke=k;K.cpu.say(pid,LINES[K.rnd(LINES.length)]);return null}if(S("rest",11,14))return {type:"rest",n:x.n}}
      return null;
    }
    if(x.st==="talk"&&c&&!e.obj&&x.seats[OTHER[e.s]].includes(pid)&&K.cpu.soon(pid,"obj"+x.n,5,9)&&!e["no"+pid]){e["no"+pid]=1;if(Math.random()<(c[1]?.55:.05))return {type:"object",n:x.n}}
    if(jur&&c&&e.bel[pid]==null&&(x.st==="talk"||x.st==="mark"&&!e.done)&&K.cpu.soon(pid,"buy"+x.n,5,10))return {type:"buy",n:x.n,yes:Math.random()<(c[1]?.25:.35+c[0]*.17)};
    return null;
  }
  if(ph==="jury"&&(jur?x.votes:x.guess)[pid]==null&&S("vote",4,11)){const [p,d]=scale(x);return {type:"vote",guilty:Math.random()<Math.min(.9,Math.max(.1,.5+(p-d)*.12))}}
  if(ph==="ruling"&&canAppeal(x)&&x.seats[loser(x)].includes(pid)&&!x.seats[loser(x)].some(id=>!K.cpu.is(id))&&x.lives===x.had&&!x["ap"+pid]&&S("ap",5,7)){x["ap"+pid]=1;if(Math.random()<.35)return {type:"appeal"}}
  return null;
}

/* ---------- what the phones get ---------- */
function pub(){
  const x=X();if(!x||!x.seats)return null;const e=ex(x);
  return {room:x.room,accName:x.accName,seats:x.seats,n:x.n,of:x.turns.length,st:x.st,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),lives:x.lives,max:x.max,note:x.note,
    played:x.played.map(q=>({s:q.s,who:q.who,i:q.i,obj:q.obj,pts:q.pts,done:q.done,foul:Object.keys(q.foul||{}),bel:q.bel,foulUp:q.foulUp})),
    voted:Object.keys(x.votes).concat(Object.keys(x.guess)),verdict:x.verdict,tally:x.tally,cat:x.cat,can:K.H.phase==="ruling"&&canAppeal(x)?loser(x):null,scale:scale(x)};
}
const roleOf=(x,id)=>id===x.seats.acc?"The accused":x.seats.p.includes(id)?"Prosecution":x.seats.d.includes(id)?"Defense":"Jury";

/* ---------- drawing ---------- */
const stars=n=>"●".repeat(n)+"○".repeat(Math.max(0,3-n));
const paws=(n,m)=>K.el("span",{class:"ct-paws",role:"img","aria-label":"Sahab's patience: "+n+" of "+m},...Array.from({length:m},(_,i)=>K.el("i",{class:i<n?"on":"",text:"🐾"})));
function scales(p,d){
  const t=Math.max(-14,Math.min(14,(d-p)*3)),s=document.createElement("div");s.className="ct-scale";s.setAttribute("role","img");s.setAttribute("aria-label","The scale: prosecution "+p+", defense "+d);
  const pan=(cx,c,n,l)=>`<g transform="translate(${cx} 58)"><g transform="rotate(${-t})"><path d="M0 0L-46 74M0 0L46 74" stroke="#e7c98a" stroke-width="3"/><path d="M-56 74H56Q48 108 0 108T-56 74Z" fill="${c}" stroke="#1c0f0a" stroke-width="5"/><text y="68" text-anchor="middle" font-size="44" font-weight="900" fill="#fff">${n}</text><text y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${l}</text></g></g>`;
  s.innerHTML=`<svg viewBox="0 0 420 230"><path d="M210 40V206M150 214H270" stroke="#d8a94e" stroke-width="12" stroke-linecap="round"/><g transform="rotate(${t} 210 58)"><path d="M90 58H330" stroke="#d8a94e" stroke-width="10" stroke-linecap="round"/><circle cx="210" cy="58" r="13" fill="#ffdf94"/>${pan(90,"#a3322b",p,"GUILTY")}${pan(330,"#2c6a8f",d,"NOT GUILTY")}</g></svg>`;
  return s;
}
function exhibits(x){
  const el=K.el,box=el("div",{class:"ct-log"});
  x.played.forEach((e,i)=>{if(e.i==null||!e.done&&!(e.obj&&e.obj.ok))return;const out=e.obj&&e.obj.ok;box.append(el("div",{class:"s-"+e.s+(out?" out":"")},el("i",{text:String.fromCharCode(65+i)}),el("span",{text:fill(card(x,e.s,e.i)[2],x)}),el("b",{text:out?"OUT":"+"+e.pts})))});
  return box;
}
const sahab=(mood,size,cap)=>Q.shot({av:"sahab",name:"Sahab"},mood,size,cap);
const accShot=(x,mood,size,cap)=>x.seats.acc?Q.shot(x.seats.acc,mood,size,cap):K.el("figure",{class:"gk-shot ct-morph "+size},K.el("span",{class:"ct-eye"}),cap?K.el("figcaption",{text:cap}):null);
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.seats)return;const c=C[x.room],s=x.seats,ph=h.phase;
  if(ph==="charge"){
    main.append(el("p",{class:"eyebrow",text:"The case of the day · "+c.name}),el("p",{class:"big-msg",text:fill(c.charge,x)}),
      el("div",{class:"ct-stage"},accShot(x,"shock","med",x.accName+", the accused"),el("div",{class:"ct-paper"},el("h3",{text:"House rule"}),el("p",{class:"ct-big",text:c.rule[0]}),el("p",{text:c.rule[1]}),el("p",{class:"ct-judge"},"Judge Sahab has ",paws(x.lives,x.max)," left. Don't waste them."))));
    const row=(t,ids)=>ids.length?el("div",{class:"ct-side"},el("h3",{text:t}),el("div",{class:"ct-faces"},...ids.map(id=>Q.shot(id,"think","close",K.nameOf(id))))):null;
    side.append(el("div",{class:"panel"},row("Prosecution",s.p),row("Defense",s.d),row("The jury",s.j)));
    main.append(el("button",{class:"btn-big",text:"All rise",onclick:begin}));return;
  }
  if(ph==="trial"){
    const e=ex(x),t=turn(x),live=x.st==="talk",out=e.obj&&e.obj.ok,[p,d]=scale(x),opp=s[OTHER[t.s]],ob=e.obj&&K.nameOf(e.obj.by);
    main.append(el("p",{class:"eyebrow",text:(x.appeals?"Appeal · ":"")+"Exhibit "+String.fromCharCode(65+x.n)+" of "+String.fromCharCode(64+x.turns.length)+" · "+SIDE[t.s]}),
      el("div",{class:"so-top"},el("div",{class:"timer",id:"ctTimer",text:K.fmt(Math.max(0,(x.endsAt-now())/1000))}),paws(x.lives,x.max),el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.st==="pick"?K.nameOf(t.who)+" is choosing what to show the court.":x.note?x.note.t:""})),
      el("div",{class:"ct-stage s-"+t.s},Q.shot(t.who,x.st==="pick"?"think":out?"shock":e.done&&e.pts>2?"win":"point","med",K.nameOf(t.who)),
        e.i==null?el("div",{class:"ct-paper wait"},el("p",{class:"ct-big",text:"…"})):
        el("div",{class:"ct-paper"+(out?" out":"")},el("h3",{text:"Exhibit "+String.fromCharCode(65+x.n)}),el("p",{class:"ct-big",text:fill(card(x,t.s,e.i)[2],x)}),el("p",{class:"ct-w","aria-label":"Weight "+card(x,t.s,e.i)[0]+" of 3",text:"Weight "+stars(card(x,t.s,e.i)[0])}),
          out?el("b",{class:"ct-stamp",text:"THROWN OUT"}):e.done?el("b",{class:"ct-stamp ok",text:"+"+e.pts}):null)),
      el("p",{class:"ct-rule"},el("b",{text:"House rule: "}),c.rule[1]));
    const r=el("div",{class:"ct-react"});
    if(e.obj)r.append(Q.shot(e.obj.by,"point","close",ob+(out?": objection!":" was overruled")),sahab(out?"win":"shock","close",out?"Sustained":"Overruled"));
    else r.append(...opp.map(id=>Q.shot(id,live?"think":"idle","close",K.nameOf(id))));
    s.j.slice(0,6).forEach(id=>{const b=e.bel[id];r.append(Q.shot(id,b==null?"think":b?"win":"shock","close",K.nameOf(id)+(b==null?"":b?": buys it":": nope")))});
    main.append(r);
    side.append(el("div",{class:"panel ct-dark"},scales(p,d),exhibits(x)));return;
  }
  if(ph==="jury"){
    const n=Object.keys(x.votes).length,[p,d]=scale(x);
    main.append(el("p",{class:"eyebrow",text:"The jury is out"}),el("p",{class:"big-msg",text:"Did "+x.accName+" do it?"}),
      el("div",{class:"ct-stage"},accShot(x,"think","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:"Sahab gets one vote too"}),el("p",{class:"ct-big",text:p===d?"The scale is even, so the judge leans toward mercy.":"The judge votes with the scale."}),el("p",{text:"Jurors vote on their phones. Everybody else guesses what they'll say."}))),
      el("button",{class:"btn-big",text:"Read the verdict",onclick:count}));
    side.append(el("div",{class:"panel ct-dark"},scales(p,d),exhibits(x)),el("div",{class:"panel"},el("h3",{text:"Votes in · "+n+" of "+s.j.length}),K.chipsFor(h.roster.filter(r=>s.j.includes(r.pid)),r=>x.votes[r.pid]!=null)));return;
  }
  const g=x.verdict==="guilty",mis=x.verdict==="mistrial";
  if(ph==="ruling"){
    main.append(el("p",{class:"eyebrow",text:"In the matter of "+c.name}),el("p",{class:"verdict "+(g?"lose":"win"),text:g?"GUILTY":"NOT GUILTY"}),
      el("div",{class:"ct-stage"},accShot(x,g?"lose":"win","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:x.tally[0]+" said guilty, "+x.tally[1]+" said not guilty"}),el("p",{class:"ct-big",text:fill(g?c.guilty:c.free,x)}),el("p",{text:"Sahab voted "+(x.cat?"guilty.":"not guilty.")}))),
      canAppeal(x)?el("p",{class:"ct-rule",text:"The "+SIDE[loser(x)].toLowerCase()+" can appeal from their phones. It costs one of Sahab's paws."}):null,
      el("button",{class:"btn-big",text:"Court is closed",onclick:()=>finish()}));
    side.append(el("div",{class:"panel ct-dark"},scales(...scale(x)),exhibits(x)));return;
  }
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(mis?"lose":"win"),text:mis?"Mistrial!":g?"Guilty as charged":"Free to go"}),
      el("p",{class:"reveal-line",text:mis?"Sahab ran out of patience, knocked the gavel off the table and left. "+x.accName+" is legally neither.":fill(g?c.guilty:c.free,x)}),
      el("div",{class:"ct-stage"},mis?sahab("lose","med","Court is a mess"):accShot(x,g?"lose":"win","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:"The record will show"}),exhibits(x))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+3 for each lawyer who won, +2 for every juror on the side of the verdict, +1 for a good objection or a right guess, +1 for everybody if Sahab still had every paw."}));
    side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
let sel=null,selKey="",noteSeen=0,sent={};
const act=(t,d)=>{K.act(t,Object.assign({n:K.P.state.ext.n},d||{}));K.FX.vibrate(15)};
const btn=(cls,text,on,more)=>K.el("button",Object.assign({type:"button",class:cls,text,onclick:on},more||{}));
function hand(v,x,me,pick){
  const el=K.el,c=K.card();
  if(!c||!c.hand){v.append(el("p",{class:"sub",text:K.cardErr()||"Your exhibits are on the way…"}),K.cardErr()?btn("btn-chalk btn-small","Try again",()=>K.retryCard()):"");return}
  const used=x.played.filter(e=>e.who===me).map(e=>e.i),l=el("div",{class:"ct-hand"});
  c.hand.forEach(k=>{const off=used.includes(k.i);l.append(el(pick&&!off?"button":"div",{type:pick&&!off?"button":null,class:"ct-card"+(k.bad?" bad":"")+(off?" used":"")+(sel===k.i?" sel":""),"aria-pressed":pick&&!off?String(sel===k.i):null,onclick:pick&&!off?()=>{sel=sel===k.i?null:k.i;K.FX.play("tap");K.renderPlayer()}:null},
    el("p",{text:k.t}),el("small",{text:off?"Already shown":k.bad?"Weight "+stars(k.w)+" · SHAKY: gone if they object":"Weight "+stars(k.w)+" · Solid"})))});
  v.append(l);
}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x||!x.seats)return;const c=C[x.room],S=x.seats,role=roleOf(x,me),juror=S.j.includes(me),side=S.p.includes(me)?"p":S.d.includes(me)?"d":null;
  const key=s.round+"|"+s.phase+"|"+x.n;if(selKey!==key){selKey=key;sel=null;sent={}}
  if(x.note&&x.note.n!==noteSeen){noteSeen=x.note.n;if(!x.note.ok)K.FX.vibrate([50,40,50])}
  if(s.phase==="charge"){
    v.append(el("p",{class:"eyebrow",text:"You are"}),el("p",{class:"big-msg",text:role==="The accused"?"The accused":juror?"On the jury":"For the "+role.toLowerCase()}),
      el("p",{class:"sub",text:juror?"Listen, tap if you buy it or not, and catch anybody who breaks the house rule.":side==="p"?"Prove that "+x.accName+" did it.":me===S.acc?"You didn't do it. Or you did. Either way, talk.":"Get "+x.accName+" out of this."}),
      el("div",{class:"ct-paper sm"},el("h3",{text:"House rule"}),el("p",{text:c.rule[1]})));
    if(side){v.append(el("p",{class:"so-step",text:"Your exhibits. Nobody else can see them."}));hand(v,x,me,false)}return;
  }
  if(s.phase==="trial"){
    const e=x.played[x.n],mine=e.who===me,opp=side&&side!==e.s,open=x.st==="talk"||x.st==="mark"&&!e.done;
    v.append(el("div",{class:"so-top phone"},Q.clock(x,5),paws(x.lives,x.max)));
    if(x.st==="pick"){
      if(!mine){v.append(el("p",{class:"big-msg",text:K.rosterName?K.rosterName(e.who):"The other side"}),el("p",{class:"sub",text:"is choosing an exhibit."+(opp?" Get ready to object.":juror?" Get ready to judge.":" That's your side. Give them ideas.")}));if(side)hand(v,x,me,false);return}
      v.append(el("p",{class:"so-step",text:sel==null?"Your turn. Pick an exhibit":"Ready? You'll argue it out loud"}));hand(v,x,me,true);
      v.append(btn("btn-big ct-stick","Show it to the court",()=>{act("show",{i:sel});K.FX.play("pop")},{disabled:sel==null?"":null}));return;
    }
    const k=c[e.s][e.i];
    if(k)v.append(el("div",{class:"ct-paper sm"+(e.obj&&e.obj.ok?" out":"")},el("h3",{text:"Exhibit "+String.fromCharCode(65+x.n)+" · "+SIDE[e.s]}),el("p",{text:k[2].replace(/\{A\}/g,x.accName)}),e.obj&&e.obj.ok?el("b",{class:"ct-stamp",text:"THROWN OUT"}):null));
    if(mine){v.append(el("p",{class:"big-msg",text:x.st==="talk"?"Say it out loud. Sell it!":"The jury is weighing it."}),el("p",{class:"ct-rule",text:c.rule[1]}));if(x.st==="talk")v.append(btn("btn-big ct-stick","I rest my case",()=>act("rest")));return}
    if(opp){
      if(x.st==="talk"&&!e.obj)v.append(el("p",{class:"sub",text:"Does it sound made up? Object, and it's thrown out. Wrong, and Sahab loses a paw."}),btn("ct-object","OBJECTION!",()=>{act("object");K.FX.vibrate([30,30,80])},{disabled:x.st!=="talk"?"":null}));
      else v.append(el("p",{class:"big-msg",text:e.obj?e.obj.ok?"Sustained!":"Overruled.":"Your side is up next."}));return;
    }
    if(!juror){v.append(el("p",{class:"big-msg",text:"That's your side. Back them up!"}));return}
    if(!open){v.append(el("p",{class:"big-msg",text:e.obj&&e.obj.ok?"Forget you heard that.":"It's on the scale."}));return}
    const b=e.bel[me];
    v.append(el("div",{class:"so-vote ct-two"},...[[true,"I buy it"],[false,"I don't buy it"]].map(([y,t])=>btn("btn-big"+(b===y?" lit":""),(b===y?"✓ ":"")+t,()=>{act("buy",{yes:y});K.FX.play("vote")},{"aria-pressed":String(b===y)}))),
      btn("so-lock","They broke the house rule"+(e.foul.includes(me)?" ✓":""),()=>act("foul"),{"aria-pressed":String(e.foul.includes(me))}),el("p",{class:"sub",text:c.rule[1]}));return;
  }
  if(s.phase==="jury"){
    const m=sent.v,did=x.voted.includes(me);
    v.append(el("p",{class:"big-msg",text:juror?"Did "+x.accName+" do it?":"What will the jury say?"}),el("div",{class:"so-vote ct-two"},...[[true,"Guilty"],[false,"Not guilty"]].map(([y,t])=>btn("btn-big"+(m===y?" lit":""),(m===y?"✓ ":"")+t,()=>{sent.v=y;act("vote",{guilty:y});K.FX.play("vote");K.renderPlayer()},{"aria-pressed":String(m===y)}))),
      el("p",{class:"sub",text:did?"It's in. You can still change it.":juror?"The scale says "+x.scale[0]+" guilty, "+x.scale[1]+" not guilty. You don't have to agree.":"Guess right for +1."}));return;
  }
  const g=x.verdict==="guilty",mis=x.verdict==="mistrial";
  v.append(el("p",{class:"verdict "+(mis?"lose":side?((side==="p")===g?"win":"lose"):"win"),text:mis?"Mistrial!":g?"Guilty":"Not guilty"}),el("p",{class:"sub",text:mis?"Sahab ran out of patience.":(g?c.guilty:c.free).replace(/\{A\}/g,x.accName)}));
  if(s.phase==="ruling"){if(x.can&&x.can===side)v.append(el("p",{class:"sub",text:"You still have exhibits. One more each, and the jury votes again. It costs one of Sahab's paws."}),btn("btn-big","Appeal!",()=>act("appeal")));return}
  v.append(K.myScore(s));
}

/* ---------- cut scenes ---------- */
function cine(p,prev){
  const x=X();if(!x||!x.seats)return null;const c=C[x.room],who=K.cineCast(K.H.roster.map(r=>r.pid)),acc=x.seats.acc?K.cineCast([x.seats.acc]):[];
  if(p==="charge")return ["intro",{eyebrow:"Order in the Court",title:c.name,sub:c.say,who,sahab:"point",where:Q.first(ID)?["The Core Hub, courtroom mode","Judge Sahab presiding"]:null,ms:4200}];
  if(p==="trial")return ["act",{eyebrow:x.appeals?"The "+SIDE[turn(x).s].toLowerCase()+" won't let it go":"All rise",title:x.appeals?"Appeal!":"Court is in session",sub:c.rule[1],who:acc.length?acc:who.slice(0,3),mood:"shock",sahab:"talk",cue:"transition",ms:2600}];
  if(p==="jury")return ["act",{eyebrow:"The jury leaves the room",title:"Think it over",who:K.cineCast(x.seats.j).slice(0,5),mood:"think",cue:"danger",ms:2200}];
  if(p==="ruling")return ["reveal",{eyebrow:"The jury finds "+x.accName,title:x.verdict==="guilty"?"GUILTY":"NOT GUILTY",sub:x.tally[0]+" to "+x.tally[1],who:acc.length?acc:who,mood:x.verdict==="guilty"?"lose":"win",cue:"hit"}];
  if(p==="result")return x.verdict==="mistrial"?["lose",{eyebrow:"Sahab has left the building",title:"Mistrial",sub:"That was the last paw.",who}]:["win",{eyebrow:"Case closed",title:"Justice, sort of",sub:fill(x.verdict==="guilty"?c.guilty:c.free,x),who:K.cineCast(x.seats[OTHER[loser(x)]]),sahab:"win"}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Order in the Court",min:3,local:false,seg:null,timer:0,timerLabel:"",story:true,
    sub:{host:"Open a room. One of you is about to be charged with something."},
    rules:["Somebody in this family did something. Two sides argue it out loud with the exhibits on their phones, and the rest of you are the jury.","Some exhibits are shaky. If the other side sounds made up, hit OBJECTION. If you're right, it's thrown out.","Every case has a silly house rule. The jury catches whoever breaks it.","Sahab is the judge and has three paws of patience. A wrong objection, a broken rule or an appeal costs one. At zero, it's a mistrial and everybody loses."]},
  defaults:{talk:40},
  levels:CASES.map(c=>({id:c.id,name:c.name,say:c.say.split(". ")[0].replace(/\.?$/,"."),set:{case:c.id}})),
  hud:"own",upgrades:[
    {id:"court-voice",icon:"🗣",name:"Silver Tongue",say:"8 more seconds to argue in Order in the Court",max:2},
    {id:"court-eye",icon:"🔍",name:"Eagle Eye",say:"A right objection is worth one more point",max:1}],
  tour:{set:{talk:30},own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.verdict!=="mistrial":null},
  startPhase:"charge",cardPhases:["charge","trial","jury","ruling","result"],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  thaw(){spoke=""},
  auto(ph){
    const x=X();if(!x)return null;
    if(ph==="charge")return {secs:16,label:"All rise",next:"All rise",go:begin};
    if(ph==="jury")return {secs:30,all:K.allIn(x.seats.j,id=>x.votes[id]!=null),wait:2500,label:"The verdict",go:count};
    if(ph==="ruling")return {secs:canAppeal(x)?16:10,label:"Court is closed",next:"Court is closed",go:()=>finish()};
    return null;
  },
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){
    const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x||!x.seats)return null;const n=C[x.room].name;
    return {charge:["The charge",n],trial:["Exhibit "+String.fromCharCode(65+Math.max(0,x.n)),n],jury:["The jury is out",n],ruling:["The verdict",n],result:["Case closed","Order in the Court"]}[ph]||null;
  },
  music(ph){const x=K.H&&X();return ph==="trial"?[x&&x.lives===1?"tense":"lobby",.12]:ph==="jury"?["tense",.2]:ph==="result"||ph==="ruling"?["party",.25]:["deal",.25]}
};
})();
