/* Order in the Court (id "court"): one person is charged with something silly. The GUILTY side says they did it, the NOT GUILTY side says they didn't,
   and everybody else is the jury. The cases are in games/court-cases.js.
   One turn is three steps, and every screen says which one it is:
     pick   somebody picks a piece of evidence on their phone. Only they know if it's TRUE (1 point) or MADE UP (2 points)
     talk   they argue it out loud. The other side can hit OBJECTION! once: made up is thrown out, true counts right away and costs a chance
     vote   the jury believes it or not. Then `seen` tells everybody what it was
   The side with more points wins the case, and a tie means not guilty. The room shares three chances. At zero Sahab walks out: a mistrial, the only way to lose.
   It grows during the night: the second trial adds the house rule and a third round, the third one adds the appeal. */
(function(){
"use strict";
const ID="court",Q=window.GN_KIT,CASES=window.GN_COURT||[];
const C={};CASES.forEach(c=>C[c.id]=c);
const SIDE={p:"GUILTY side",d:"NOT GUILTY side"},OTHER={p:"d",d:"p"},STEPS=[["pick","Pick evidence"],["talk","Argue it out loud"],["vote","The jury votes"]];
let K=null;
const X=()=>K.H&&K.H.ext;
const fill=(t,x)=>t.replace(/\{A\}/g,x.accName);
const text=(x,e)=>fill(C[x.room][e.s][e.i],x);
const now=()=>Date.now();
const pts=n=>n+(n===1?" point":" points");

function cfgRows(box,c,set,segRow){
  box.append(segRow("Time to argue",[[25,"25 s"],[40,"40 s"],[60,"60 s"]],c.talk,set("talk"),"You can always stop early."));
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
  const seats=seat(ids,k),hands={},fib={p:[],d:[]},cards={},nth=seen.length;ids.forEach(id=>cards[id]={role:"j"});
  ["p","d"].forEach(s=>{
    /* half of the evidence is true and half is made up, and everybody on a side gets some of both */
    const w=seats[s],per=w.length>1?3:4,deck=K.shuffle(k[s].map((_,i)=>i));fib[s]=k[s].map(()=>false);
    w.forEach((id,n)=>{hands[id]=deck.slice(n*per,n*per+per);hands[id].forEach((i,j)=>{fib[s][i]=(j+n)%2===1});
      cards[id]={role:s,hand:K.shuffle(hands[id]).map(i=>({i,fib:fib[s][i],t:k[s][i].replace(/\{A\}/g,k.acc||K.nameOf(seats.acc))}))}});
  });
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;
  const turns=[];for(let i=0;i<(nth>1?3:2);i++)["p","d"].forEach(s=>turns.push({s,who:seats[s][i%seats[s].length]}));
  const n=Q.lives();
  K.H.ext={room:k.id,accName:k.acc||K.nameOf(seats.acc),seats,hands,fib,turns,rule:nth>1,news:nth===2?"rule":nth===3?"appeal":"",mayAppeal:nth>2,n:-1,st:"",played:[],lives:n,max:Math.max(n,Q.full()),talk:Math.round((c.talk||40)*(1+.1*Q.perk("clock"))),had:n,note:0,appeals:0,verdict:null};
  K.setPhase("charge");
}

/* ---------- the trial ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const turn=x=>x.turns[x.n],ex=x=>x.played[x.n];
const cost=x=>{x.lives=Math.max(0,x.lives-1);x.note++};
const free=(x,id)=>x.hands[id].filter(i=>!x.played.some(e=>e.who===id&&e.i===i));
const jury=x=>{const on=Q.here();return x.seats.j.filter(id=>on.includes(id))};
function begin(){if(K.H.phase!=="charge")return;const x=X();nextTurn(x,3000);K.setPhase("trial")}
function nextTurn(x,wait){
  x.n++;const t=turn(x);if(!t)return false;
  x.st="pick";x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+25000;x.lastSec=null;x.played[x.n]={s:t.s,who:t.who,i:null,bel:{},foul:{},obj:null,pts:0};return true;
}
function show(x,i){
  const e=ex(x);if(!e||x.st!=="pick"||!free(x,e.who).includes(i))return;
  e.i=i;x.st="talk";const more=8*Q.has(e.who,"court-voice"),secs=K.cpu.is(e.who)?16:x.talk+more;x.endsAt=now()+secs*1000;x.talkAt=now();x.lastSec=null;
  K.FX.play("swoosh");push();
}
function toVote(x){if(x.st!=="talk")return;x.st="vote";x.voteAt=now();x.endsAt=now()+15000;x.lastSec=null;K.FX.play("pop");push()}
/* everybody finds out what it was. how: caught, true (a wrong objection), yes, no, none */
function seen(x,how){
  const e=ex(x),f=e.i!=null&&x.fib[e.s][e.i],J=x.seats.j;
  e.fib=f;e.how=how;e.done=true;e.pts=how==="yes"?(f?2:1):how==="true"?1:0;x.st="seen";x.lastSec=null;
  if(how==="yes"||how==="no")J.forEach(id=>{if(e.bel[id]!=null&&e.bel[id]===!f)K.addScores({[id]:1})});
  const b=Object.keys(e.foul).length;e.foulUp=x.rule&&(how==="yes"||how==="no")&&b>0&&b*2>=J.length;if(e.foulUp)cost(x);
  x.endsAt=now()+(how==="none"?2500:e.foulUp||how==="true"?7500:6000);
  Q.rec(e.pts?"chess-punch":"boing",{vol:.5,len:1});push();
}
/* The other side stands up. Made up: out the window. True: it counts right away, and the judge is annoyed. */
function object(pid){
  const x=X(),e=ex(x);if(!e||x.st!=="talk"||e.obj||!x.seats[OTHER[e.s]].includes(pid))return;
  const ok=!!x.fib[e.s][e.i];e.obj={by:pid,ok,at:now()};
  if(ok){K.addScores({[pid]:1+(Q.has(pid,"court-eye")?1:0)});K.FX.confetti(20);seen(x,"caught")}else{cost(x);seen(x,"true")}
}
function count(x){const b=Object.values(ex(x).bel),yes=b.filter(Boolean).length;seen(x,yes>=b.length-yes?"yes":"no")}
const scale=x=>["p","d"].map(s=>x.played.filter(e=>e.s===s).reduce((t,e)=>t+(e.pts||0),0));
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="trial"||K.mode!=="host")return;const x=h.ext;if(!x||!x.st)return;
  if(now()<x.startsAt)return;
  const e=ex(x),left=Q.tvClock("ctTimer",x,x.st==="seen"?0:5);
  if(x.st==="vote"&&left>1&&now()-x.voteAt>1500&&jury(x).every(id=>e.bel[id]!=null)){x.endsAt=now()+900;return}
  if(left>0)return;
  if(x.st==="pick"){const f=free(x,e.who);return f.length?show(x,f[K.rnd(f.length)]):seen(x,"none")}
  if(x.st==="talk")return toVote(x);
  if(x.st==="vote")return count(x);
  if(x.lives<=0)return finish("mistrial");
  if(nextTurn(x))return push();
  const [p,d]=scale(x);x.verdict=p>d?"guilty":"free";K.setPhase("ruling");
}
function onAct(p){
  const x=X(),ph=K.H.phase,id=p.pid;if(!x)return;
  if(ph==="trial"){
    const e=ex(x);if(!e||p.n!==x.n)return;
    if(p.type==="show"&&e.who===id)return show(x,p.i);
    if(p.type==="rest"&&e.who===id&&x.st==="talk"&&now()-x.talkAt>2500)return toVote(x);
    if(p.type==="object")return object(id);
    if(x.st!=="vote"||!x.seats.j.includes(id))return;
    if(p.type==="buy"){e.bel[id]=!!p.yes;return push()}
    if(p.type==="foul"&&x.rule){if(e.foul[id])delete e.foul[id];else e.foul[id]=1;return push()}
  }
  if(ph==="ruling"&&p.type==="appeal"&&canAppeal(x)&&x.seats[loser(x)].includes(id))appeal(id);
}

/* ---------- the verdict ---------- */
const loser=x=>x.verdict==="guilty"?"d":"p";
/* an appeal needs a chance to spend, and a card to play on both sides */
const canAppeal=x=>x.mayAppeal&&x.lives>1&&x.appeals<1&&["p","d"].every(s=>x.seats[s].some(id=>free(x,id).length));
function appeal(by){
  const x=X(),s=loser(x),who=q=>x.seats[q].slice().sort((a,b)=>free(x,b).length-free(x,a).length)[0];
  x.appeals++;x.by=by;cost(x);x.turns.push({s,who:who(s)},{s:OTHER[s],who:who(OTHER[s])});
  x.verdict=null;x.n--;nextTurn(x,2600);K.setPhase("trial");
}
function finish(end){
  const x=X(),rp={};if(K.H.phase==="result")return;
  if(end==="mistrial")x.verdict="mistrial";
  else{x.seats[OTHER[loser(x)]].forEach(id=>rp[id]=3);
    if(x.lives===x.had)K.H.roster.forEach(r=>rp[r.pid]=(rp[r.pid]||0)+1);
    K.addScores(rp)}
  K.H.reveal={rp,won:end!=="mistrial"};K.setPhase("result");
}

/* ---------- computer players ---------- */
const LINES=["Members of the jury, look at me. Now look at the evidence.","I don't like doing this. I love doing this.","I'll say it slowly, for the people in the back.","My mother raised me to tell the truth, so listen.","Write this down. You with the snacks, you too."];
let spoke="";
function cpu(pid){
  const x=X();if(!x)return null;const ph=K.H.phase,S=(k,a,b)=>K.cpu.soon(pid,k+x.n+"."+x.appeals,a,b);
  if(ph==="trial"){
    const e=ex(x);if(!e||now()<x.startsAt)return null;const f=e.i!=null&&x.fib[e.s][e.i];
    if(e.who===pid){
      if(x.st==="pick"&&S("pick",2,5)){const l=free(x,pid),t=l.filter(i=>!x.fib[e.s][i]),q=t.length&&Math.random()<.6?t:l;return {type:"show",n:x.n,i:q[K.rnd(q.length)]}}
      if(x.st==="talk"){const k=K.H.round+"|"+x.n;if(spoke!==k){spoke=k;K.cpu.say(pid,LINES[K.rnd(LINES.length)]);return null}if(S("rest",11,14))return {type:"rest",n:x.n}}
      return null;
    }
    if(x.st==="talk"&&!e.obj&&x.seats[OTHER[e.s]].includes(pid)&&!e["no"+pid]&&S("obj",6,10)){e["no"+pid]=1;if(Math.random()<(f?.4:.06))return {type:"object",n:x.n}}
    if(x.st==="vote"&&x.seats.j.includes(pid)&&e.bel[pid]==null&&S("buy",2,5))return {type:"buy",n:x.n,yes:Math.random()<(f?.45:.7)};
    return null;
  }
  if(ph==="ruling"&&canAppeal(x)&&x.seats[loser(x)].includes(pid)&&!x.seats[loser(x)].some(id=>!K.cpu.is(id))&&x.lives===x.had&&!x["ap"+pid]&&S("ap",5,7)){x["ap"+pid]=1;if(Math.random()<.35)return {type:"appeal"}}
  return null;
}

/* ---------- what the phones get. Whether something is made up stays here until it has been seen ---------- */
function pub(){
  const x=X();if(!x||!x.seats)return null;
  return {room:x.room,accName:x.accName,seats:x.seats,n:x.n,of:x.turns.length,st:x.st,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),lives:x.lives,max:x.max,note:x.note,rule:x.rule,news:x.news,
    played:x.played.map(q=>({s:q.s,who:q.who,i:q.i,obj:q.obj,pts:q.pts,done:q.done,how:q.how,fib:q.fib,foul:Object.keys(q.foul||{}),bel:q.bel,foulUp:q.foulUp})),
    verdict:x.verdict,can:K.H.phase==="ruling"&&canAppeal(x)?loser(x):null,scale:scale(x)};
}
/* what just happened, in one line for the TV and the phones: [headline, why] */
function what(x,e,name){
  if(e.how==="none")return ["Nothing left to show","No points this time."];
  const s=x.accName+(e.s==="p"?" looks more guilty.":" looks less guilty.");
  return {caught:["It was MADE UP!",name(e.obj&&e.obj.by)+" caught it. It's thrown out, so no points."],true:["It was TRUE!","Wrong objection. It counts for 1 point, and that costs us a chance."],
    yes:e.fib?["It was MADE UP!","And nobody noticed. That's 2 points. "+s]:["It was TRUE!","The jury believed it. That's 1 point. "+s],
    no:e.fib?["It was MADE UP!","The jury could tell. No points."]:["It was TRUE!","But the jury didn't believe it. No points."]}[e.how];
}

/* ---------- drawing ---------- */
function scales(p,d){
  const t=Math.max(-14,Math.min(14,(d-p)*4)),s=document.createElement("div");s.className="ct-scale";s.setAttribute("role","img");s.setAttribute("aria-label","Points: guilty "+p+", not guilty "+d);
  const pan=(cx,c,n,l)=>`<g transform="translate(${cx} 58)"><g transform="rotate(${-t})"><path d="M0 0L-46 74M0 0L46 74" stroke="#e7c98a" stroke-width="3"/><path d="M-56 74H56Q48 108 0 108T-56 74Z" fill="${c}" stroke="#1c0f0a" stroke-width="5"/><text y="68" text-anchor="middle" font-size="44" font-weight="900" fill="#fff">${n}</text><text y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${l}</text></g></g>`;
  s.innerHTML=`<svg viewBox="0 0 420 230"><path d="M210 40V206M150 214H270" stroke="#d8a94e" stroke-width="12" stroke-linecap="round"/><g transform="rotate(${t} 210 58)"><path d="M90 58H330" stroke="#d8a94e" stroke-width="10" stroke-linecap="round"/><circle cx="210" cy="58" r="13" fill="#ffdf94"/>${pan(90,"#a3322b",p,"GUILTY")}${pan(330,"#2c6a8f",d,"NOT GUILTY")}</g></svg>`;
  return s;
}
function log(x){
  const el=K.el,box=el("div",{class:"ct-log"});
  x.played.forEach(e=>{if(!e.done||e.i==null)return;box.append(el("div",{class:"s-"+e.s+(e.pts?"":" out")},el("i",{class:e.fib?"fib":"",text:e.fib?"MADE UP":"TRUE"}),el("span",{text:text(x,e)}),el("b",{text:e.pts?"+"+e.pts:"0"})))});
  return box;
}
const sahab=(mood,size,cap)=>Q.shot({av:"sahab",name:"Sahab"},mood,size,cap);
const accShot=(x,mood,size,cap)=>x.seats.acc?Q.shot(x.seats.acc,mood,size,cap):K.el("figure",{class:"gk-shot ct-morph "+size},K.el("span",{class:"ct-eye"}),cap?K.el("figcaption",{text:cap}):null);
/* the three groups, always in the same order and the same colours as the scale. on: who has something to do right now */
function teams(x,on,mood,tag){
  const el=K.el,s=x.seats,g=(k,t,sub,ids)=>el("div",{class:"ct-team t-"+k+(on===k?" on":"")},el("h3",{text:t}),sub?el("p",{text:sub}):null,el("div",{class:"ct-faces"},...ids.slice(0,6).map(id=>Q.shot(id,mood(id,k),"close",K.nameOf(id)+(tag?tag(id,k):""))),ids.length>6?el("b",{class:"ct-more",text:"+"+(ids.length-6)}):null));
  const full=!tag;return el("div",{class:"ct-teams"+(full?" big":"")},g("p",SIDE.p,full&&"Says "+x.accName+" did it",s.p),g("j","The jury",full&&"Decides who to believe",s.j),g("d",SIDE.d,full&&"Says "+x.accName+" didn't",s.d));
}
const steps=x=>{const at=x.st==="seen"?3:STEPS.findIndex(s=>s[0]===x.st);return K.el("ol",{class:"ct-steps"},...STEPS.map(([k,t],i)=>K.el("li",{class:i===at?"on":i<at?"did":"","aria-current":i===at?"step":null},K.el("b",{text:i<at?"✓":i+1}),t)))};
const news=x=>x.news==="rule"?["New this time: the house rule",C[x.room].rule[1]+" If the jury catches you breaking it, that costs a chance."]:x.news==="appeal"?["New this time: the appeal","If your side loses, you can ask for one more try each. It costs a chance."]:null;
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.seats)return;const c=C[x.room],ph=h.phase;
  if(ph==="charge"){
    const w=news(x);
    main.append(el("p",{class:"eyebrow",text:"The case · "+c.name}),el("div",{class:"ct-stage ct-open"},accShot(x,"shock","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:x.accName+" is accused"}),el("p",{class:"ct-big",text:fill(c.charge,x)}),el("p",{text:"Did "+x.accName+" really do it? The court decides."}))),
      teams(x,"",()=>"idle"),el("button",{class:"btn-big",text:"All rise",onclick:begin}));
    side.append(el("div",{class:"panel ct-how"},el("h3",{text:"How it goes"}),el("ol",{},el("li",{text:"The two sides take turns showing evidence. Some of it is made up."}),el("li",{text:"Think they made it up? The other side can object."}),el("li",{text:"No objection? The jury votes: believe it or not."})),el("p",{class:"ct-win",text:"More points wins. A tie means not guilty."})),
      el("div",{class:"panel ct-how"},Q.hearts(x.lives,x.max),el("p",{text:"The whole room shares these chances. A wrong objection costs one. Lose them all, and Sahab walks out and everybody loses."})),
      w?el("div",{class:"panel ct-how ct-new"},el("h3",{text:w[0]}),el("p",{text:w[1]})):"");return;
  }
  if(ph==="trial"){
    const e=ex(x),t=turn(x),st=x.st,who=K.nameOf(t.who),opp=Q.list(x.seats[OTHER[t.s]].map(K.nameOf)),[p,d]=scale(x),done=st==="seen",say=done?what(x,e,K.nameOf):null,made=done&&e.how!=="none";
    const line=st==="pick"?[who+", pick your evidence","It has to show that "+x.accName+(t.s==="p"?" did it.":" didn't do it.")]:st==="talk"?[who+", make us believe it!",opp+": think it's made up? Hit OBJECTION!"]:st==="vote"?["Jury, do you believe "+who+"?","Vote on your phones."]:say;
    main.append(el("div",{class:"ct-top"},steps(x),el("span",{class:"ct-round",text:x.appeals?"Appeal":"Round "+(Math.floor(x.n/2)+1)+" of "+x.turns.length/2}),Q.hearts(x.lives,x.max)),
      el("div",{class:"ct-line"+(done?e.fib?" fib":" tru":"")},el("div",{},el("p",{class:"ct-now",text:line[0]}),el("p",{class:"ct-next",text:line[1]+(e.foulUp?" The jury also says "+who+" broke the house rule. That costs a chance.":"")})),el("div",{class:"timer"+(done?" ct-off":""),id:done?null:"ctTimer",text:done?"":K.fmt(Math.max(0,(x.endsAt-now())/1000))})),
      el("div",{class:"ct-stage s-"+t.s},Q.shot(t.who,st==="pick"?"think":e.how==="caught"?"shock":done&&e.pts?"win":done?"lose":"point","med",who+" · "+SIDE[t.s]),
        e.i==null?el("div",{class:"ct-paper wait"},el("h3",{text:"The evidence"}),el("p",{class:"ct-big",text:"Coming up…"})):
        el("div",{class:"ct-paper"+(done&&!e.pts?" out":"")},el("h3",{text:done?"The evidence":"True, or made up?"}),el("p",{class:"ct-big",text:text(x,e)}),made?el("b",{class:"ct-stamp"+(e.fib?"":" ok"),text:(e.fib?"MADE UP":"TRUE")+" · "+(e.pts?"+"+e.pts:"no points")}):null)),
      x.rule?el("p",{class:"ct-rule"},el("b",{text:"House rule: "}),c.rule[1]):"",
      teams(x,st==="pick"?t.s:st==="talk"?OTHER[t.s]:st==="vote"?"j":"",(id,k)=>{const o=e.obj&&e.obj.by===id;if(o)return e.obj.ok?"win":"shock";if(k==="j"&&done&&e.bel[id]!=null)return e.bel[id]===!e.fib?"win":"shock";return st==="talk"||k==="j"?"think":"idle"},
        (id,k)=>e.obj&&e.obj.by===id?": objection!":k!=="j"?"":done&&e.bel[id]!=null?e.bel[id]?": believed it":": didn't":st==="vote"&&e.bel[id]!=null?" ✓":""));
    side.append(el("div",{class:"panel ct-dark"},scales(p,d),log(x)));return;
  }
  const g=x.verdict==="guilty",mis=x.verdict==="mistrial",[p,d]=scale(x),why=p===d?"It's a tie, "+p+" to "+d+". A tie means not guilty.":(g?"GUILTY":"NOT GUILTY")+" had more points, "+Math.max(p,d)+" to "+Math.min(p,d)+".";
  if(ph==="ruling"){
    main.append(el("p",{class:"eyebrow",text:"The verdict · "+c.name}),el("p",{class:"verdict "+(g?"lose":"win"),text:x.accName+" is "+(g?"GUILTY":"NOT GUILTY")}),
      el("div",{class:"ct-stage"},accShot(x,g?"lose":"win","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:why}),el("p",{class:"ct-big",text:fill(g?c.guilty:c.free,x)}))),
      canAppeal(x)?el("p",{class:"ct-rule",text:Q.list(x.seats[loser(x)].map(K.nameOf))+": you can appeal on your phone. One more try each, and it costs a chance."}):"",
      el("button",{class:"btn-big",text:"Court is closed",onclick:()=>finish()}));
    side.append(el("div",{class:"panel ct-dark"},scales(p,d),log(x)));return;
  }
  if(ph==="result"){
    main.append(el("p",{class:"verdict "+(mis?"lose":"win"),text:mis?"Mistrial!":g?"Guilty as charged":"Free to go"}),
      el("p",{class:"reveal-line",text:mis?"That was the last chance. Sahab knocked the gavel off the table and left. "+x.accName+" is legally neither.":fill(g?c.guilty:c.free,x)}),
      el("div",{class:"ct-stage"},mis?sahab("lose","med","Court is a mess"):accShot(x,g?"lose":"win","med",x.accName),el("div",{class:"ct-paper"},el("h3",{text:mis?"What we heard":why}),log(x))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+3 for the side that won, +1 to a juror for every right call, +1 for a right objection, +1 for everybody if we kept all our chances."}));
    side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones: who you are on top, one thing to do under it ---------- */
let sel=null,selKey="",noteSeen=0;
const act=(t,d)=>{K.act(t,Object.assign({n:K.P.state.ext.n},d||{}));K.FX.vibrate(15)};
const btn=(cls,text,on,more)=>K.el("button",Object.assign({type:"button",class:cls,text,onclick:on},more||{}));
function hand(v,x,me){
  const el=K.el,c=K.card();
  if(!c||!c.hand){v.append(el("p",{class:"sub",text:K.cardErr()||"Your evidence is on the way…"}),K.cardErr()?btn("btn-chalk btn-small","Try again",()=>K.retryCard()):"");return}
  const used=x.played.filter(e=>e.who===me).map(e=>e.i),l=el("div",{class:"ct-hand"});
  c.hand.forEach(k=>{if(used.includes(k.i))return;l.append(el("button",{type:"button",class:"ct-card"+(k.fib?" bad":"")+(sel===k.i?" sel":""),"aria-pressed":String(sel===k.i),onclick:()=>{sel=sel===k.i?null:k.i;K.FX.play("tap");K.renderPlayer()}},
    el("small",{},el("b",{text:k.fib?"MADE UP":"TRUE"}),k.fib?" 2 points, if nobody catches you":" 1 point, and it's safe"),el("p",{text:k.t})))});
  v.append(l);
}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x||!x.seats)return;const c=C[x.room],S=x.seats,juror=S.j.includes(me),side=S.p.includes(me)?"p":S.d.includes(me)?"d":null,acc=me===S.acc,name=id=>K.rosterName(s,id);
  const key=s.round+"|"+s.phase+"|"+x.n;if(selKey!==key){selKey=key;sel=null}
  if(x.note!==noteSeen){if(x.note>noteSeen)K.FX.vibrate([50,40,50]);noteSeen=x.note}
  const badge=()=>el("p",{class:"ct-you t-"+(side||"j")},side?"You're on the "+SIDE[side]:"You're on the jury");
  const big=(t,u)=>v.append(el("p",{class:"big-msg",text:t}),u?el("p",{class:"sub",text:u}):"");
  if(s.phase==="charge"){
    v.append(badge());big(juror?"You decide who to believe":acc?"They say you did it. Say you didn't!":side==="p"?"Make everybody think "+x.accName+" did it":"Make everybody think "+x.accName+" didn't do it",
      juror?"Both sides will show evidence. Some of it is true, some of it is made up. Listen, then vote.":"When it's your turn, your evidence shows up here. Some is true, some is made up, and only you know which.");
    if(x.rule)v.append(el("div",{class:"ct-paper sm"},el("h3",{text:"House rule"}),el("p",{text:c.rule[1]})));
    return;
  }
  if(s.phase==="trial"){
    const e=x.played[x.n],mine=e.who===me,opp=side&&side!==e.s,who=name(e.who);
    v.append(el("div",{class:"so-top phone"},badge(),x.st==="seen"?"":Q.clock(x,5)));
    if(x.st==="pick"){
      if(!mine)return big(who+" is picking evidence",opp?"Get ready. Is it true, or made up?":juror?"You'll vote on it in a minute.":"That's your side. Help them choose!");
      v.append(el("p",{class:"so-step",text:"Your turn! Tap one, then show it"}));hand(v,x,me);
      v.append(btn("btn-big ct-stick","Show it to the court",()=>{act("show",{i:sel});K.FX.play("pop")},{disabled:sel==null?"":null}));return;
    }
    if(e.i!=null)v.append(el("div",{class:"ct-paper sm"+(e.done&&!e.pts?" out":"")},el("h3",{text:mine?"Your evidence":who+" says"}),el("p",{text:c[e.s][e.i].replace(/\{A\}/g,x.accName)})));
    if(x.st==="seen"){const w=what(x,e,name),r=juror&&e.bel[me]!=null&&(e.how==="yes"||e.how==="no")?e.bel[me]===!e.fib:null;big(w[0],w[1]);if(r!=null)v.append(el("p",{class:"ct-call "+(r?"ok":"no"),text:r?"You called it! +1":"They got you."}));return}
    if(x.st==="talk"){
      if(mine){const k=(K.card()&&K.card().hand||[]).find(k=>k.i===e.i);big("Say it out loud. Sell it!",k&&k.fib?"It's made up, so keep a straight face.":"It's true, so act like it.");if(x.rule)v.append(el("p",{class:"ct-rule",text:c.rule[1]}));return void v.append(btn("btn-big ct-stick","I'm done talking",()=>act("rest")))}
      if(opp)return void v.append(el("p",{class:"sub",text:"Think it's MADE UP? Hit the button. If it's true, we lose a chance."}),btn("ct-object","OBJECTION!",()=>{act("object");K.FX.vibrate([30,30,80])}));
      return big(juror?"Listen to "+who:"That's your side. Back them up!",juror?"True, or made up? You vote next.":"");
    }
    if(!juror)return big("The jury is voting",mine?"Look innocent.":"");
    const b=e.bel[me];
    v.append(el("p",{class:"big-msg",text:"Do you believe it?"}),el("div",{class:"so-vote ct-two"},...[[true,"I believe it"],[false,"No way"]].map(([y,t])=>btn("btn-big"+(b===y?" lit":""),(b===y?"✓ ":"")+t,()=>{act("buy",{yes:y});K.FX.play("vote")},{"aria-pressed":String(b===y)}))));
    if(x.rule){const f=e.foul.includes(me);v.append(el("p",{class:"sub",text:"House rule: "+c.rule[1]}),btn("so-lock",(f?"✓ ":"")+"They broke the house rule",()=>act("foul"),{"aria-pressed":String(f)}))}
    return;
  }
  const g=x.verdict==="guilty",mis=x.verdict==="mistrial",won=side&&(side==="p")===g;
  v.append(badge(),el("p",{class:"verdict "+(mis||side&&!won?"lose":"win"),text:mis?"Mistrial!":x.accName+" is "+(g?"guilty":"not guilty")}),el("p",{class:"sub",text:mis?"We ran out of chances.":(side?won?"Your side won! ":"Your side lost. ":"")+(g?c.guilty:c.free).replace(/\{A\}/g,x.accName)}));
  if(s.phase==="ruling"){if(x.can&&x.can===side)v.append(el("p",{class:"sub",text:"Not over yet? An appeal gives each side one more try. It costs a chance."}),btn("btn-big","Appeal!",()=>act("appeal")));return}
  v.append(K.myScore(s));
}

/* ---------- cut scenes ---------- */
function cine(p){
  const x=X();if(!x||!x.seats)return null;const c=C[x.room],who=K.cineCast(K.H.roster.map(r=>r.pid)),acc=x.seats.acc?K.cineCast([x.seats.acc]):[];
  if(p==="charge")return ["intro",{eyebrow:"Order in the Court",title:c.name,sub:c.say,who,sahab:"point",where:Q.first(ID)?["The Core Hub, courtroom mode","Judge Sahab presiding"]:null,ms:4200}];
  if(p==="trial")return ["act",{eyebrow:x.appeals?"The "+SIDE[turn(x).s]+" won't let it go":"All rise",title:x.appeals?"Appeal!":"Court is in session",sub:"First up: "+K.nameOf(turn(x).who),who:acc.length?acc:who.slice(0,3),mood:"shock",sahab:"talk",cue:"transition",ms:2600}];
  if(p==="ruling"){const [a,b]=scale(x),g=x.verdict==="guilty";return ["reveal",{eyebrow:"The court finds "+x.accName,title:g?"GUILTY":"NOT GUILTY",sub:Math.max(a,b)+" to "+Math.min(a,b),who:acc.length?acc:who,mood:g?"lose":"win",cue:"hit"}]}
  if(p==="result")return x.verdict==="mistrial"?["lose",{eyebrow:"Sahab has left the building",title:"Mistrial",sub:"That was the last chance.",who}]:["win",{eyebrow:"Case closed",title:"Justice, sort of",sub:fill(x.verdict==="guilty"?c.guilty:c.free,x),who:K.cineCast(x.seats[OTHER[loser(x)]]),sahab:"win"}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Order in the Court",min:3,local:false,seg:null,timer:0,timerLabel:"",story:true,
    sub:{host:"Open a room. One of you is about to be charged with something."},
    rules:["Somebody in this family is accused. One side says they did it, one side says they didn't, and everybody else is the jury.","On your turn, show a piece of evidence and argue it out loud. True is worth 1 point. Made up is worth 2, if nobody catches you.","Think the other side made it up? Hit OBJECTION! Made up is thrown out. If it was true, it costs the room one of three chances.","No objection? The jury votes: believe it or not. The side with more points wins, and a tie means not guilty."]},
  defaults:{talk:40},
  levels:CASES.map(c=>({id:c.id,name:c.name,say:c.say.split(". ")[0].replace(/\.?$/,"."),set:{case:c.id}})),
  hud:"own",upgrades:[
    {id:"court-voice",icon:"🗣",name:"Silver Tongue",say:"8 more seconds to argue in Order in the Court",max:2},
    {id:"court-eye",icon:"🔍",name:"Eagle Eye",say:"A right objection is worth one more point",max:1}],
  tour:{set:{talk:30},own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.verdict!=="mistrial":null},
  startPhase:"charge",cardPhases:["charge","trial","ruling","result"],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  thaw(){spoke=""},
  auto(ph){
    const x=X();if(!x)return null;
    if(ph==="charge")return {secs:25,label:"All rise",next:"All rise",go:begin};
    if(ph==="ruling")return {secs:canAppeal(x)?16:12,label:"Court is closed",next:"Court is closed",go:()=>finish()};
    return null;
  },
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){
    const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x||!x.seats)return null;const n=C[x.room].name;
    return {charge:["The charge",n],trial:["The trial",n],ruling:["The verdict",n],result:["Case closed","Order in the Court"]}[ph]||null;
  },
  music(ph){const x=K.H&&X();return ph==="trial"?[x&&x.lives===1?"tense":"lobby",.12]:ph==="result"||ph==="ruling"?["party",.25]:["deal",.25]}
};
})();
