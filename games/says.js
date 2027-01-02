/* Says Who? (id "says"): our own survey game show. Blip asked 100 neighbors a question, and two teams guess what most of them said.
   The survey is in games/says-questions.js, the matching of typed answers in games/says-sim.js. Every answer is typed on a phone, and nobody has to judge.
   One question: one person from each team types at the same time (face), the better answer decides who plays it, that team answers in turn (play),
   three misses and the other team gets one try at the whole pot (steal), then the rest of the board flips over (board).
   After the last question, two people from the winning team answer five quick ones together (fast), and the TV counts it up (tally).
   Answers that nobody has found stay on the TV: pub() sends the phones only what is face up. */
(function(){
"use strict";
const ID="says",Q=window.GN_KIT,S=window.GN_SAYSIM,PACKS=window.GN_SAYS.packs;
const TEAMS={A:{name:"Team Red",cls:"t-red"},B:{name:"Team Green",cls:"t-green"}},other=t=>t==="A"?"B":"A";
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),has=(l,id)=>l.includes(id);
const teamOf=(x,id)=>has(x.teams.A,id)?"A":has(x.teams.B,id)?"B":null;
const B=x=>S.board(x.qs[x.n]);
const mult=x=>x.n===x.qs.length-1&&x.qs.length>1?2:1;
/* people whose phone is still here; if a whole team dropped out, everybody counts */
const on=(x,t)=>{const h=Q.here(),l=x.teams[t].filter(id=>has(h,id));return l.length?l:x.teams[t]};

function cfgRows(box,c,set,segRow){
  box.append(segRow("Questions",[[3,"3"],[4,"4"],[5,"5"]],c.count,set("count"),"The last one is worth double."));
  box.append(segRow("Time to answer",[[15,"15 s"],[25,"25 s"],[40,"40 s"]],c.secs,set("secs")));
}

/* ---------- setting up ---------- */
function pick(all,seen,n){const fresh=all.filter(b=>!has(seen,b.id)),l=K.shuffle(fresh);return (l.length>=n?l:l.concat(K.shuffle(all.filter(b=>has(seen,b.id))))).slice(0,n).map(b=>b.id)}
async function deal(ids){
  const c=K.cfg(ID),seen=K.H.saysSeen=K.H.saysSeen||[],teams={A:[],B:[]};
  const hum=K.shuffle(K.cpu.humans(ids)),bots=ids.filter(p=>!has(hum,p));
  hum.forEach((id,i)=>teams[i%2?"B":"A"].push(id));bots.forEach(id=>teams[teams.A.length<=teams.B.length?"A":"B"].push(id));
  const own=S.BOARDS.filter(b=>b.pack===c.pack),qs=pick(own.length>=(c.count||4)?own:S.BOARDS,seen,c.count||4),quick=pick(S.QUICK,seen,5);
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(ids.map(p=>[p,{ok:1}]))});
  seen.push(...qs,...quick);if(seen.length>90)seen.splice(0,seen.length-60);
  K.H.round=r.round;
  K.H.ext={teams,qs,quick,score:{A:0,B:0},n:-1,tok:0,turn:{A:0,B:0},hits:{},secs:c.secs||25,st:"",note:null,startsAt:0,endsAt:0};
  open(3600);K.setPhase("face");
}

/* ---------- one question ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const say=(x,t,ok)=>{x.note={t,ok,n:(x.note?x.note.n:0)+1}};
const arm=(x,secs,wait)=>{x.tok++;x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+secs*1000;x.lastSec=null};
function open(wait){
  const x=X();x.n++;x.slots=B(x).a.map(()=>null);x.pot=0;x.miss=0;x.ctl=null;x.up=null;x.last=null;x.ideas={};x.tries=0;x.winner=null;x.note=null;x.stole=null;
  pair(x,wait);
}
/* the next one from each team steps up */
function pair(x,wait){
  const next=t=>{const l=on(x,t);return l[x.turn[t]++%l.length]};
  x.face={A:next("A"),B:next("B")};x.ans={};x.st="type";arm(x,x.secs,wait);
}
function flip(x,i,by){x.slots[i]={by:by||null,at:now()};if(by){x.pot+=B(x).a[i].p;x.hits[by]=(x.hits[by]||0)+1}}
function hit(x,id,i){flip(x,i,id);K.addScores({[id]:1});K.FX.play("accept");Q.rec("tada",{vol:.22,len:1.4},"accept")}
function buzz(){K.FX.play("buzzer");const m=document.getElementById("hostMain");if(m){m.classList.remove("shake-it");void m.offsetWidth;m.classList.add("shake-it")}}
function judgeFace(x){
  const b=B(x),r=["A","B"].map(t=>{const id=x.face[t],a=x.ans[id];return {t,id,i:a?a.i:-1,at:a?a.at:Infinity}});
  const good=r.filter(q=>q.i>=0).sort((a,c)=>a.i-c.i||a.at-c.at);
  x.st="show";
  if(good.length){good.forEach(q=>{if(!x.slots[q.i])hit(x,q.id,q.i)});x.winner=good[0].t;x.up=good[0].id;say(x,K.nameOf(good[0].id)+(good.length>1&&good[0].i===good[1].i?" was faster!":good[0].i===0?" got the number one answer!":" got the better answer!"),true);arm(x,3.6)}
  else{buzz();x.tries++;say(x,"Not one neighbor said that. Next two, step up!",false);
    if(x.tries>=3){x.winner=x.score.A===x.score.B?(K.rnd(2)?"A":"B"):x.score.A<x.score.B?"A":"B";const l=on(x,x.winner);x.up=l[x.turn[x.winner]%l.length];say(x,"Still nothing. "+TEAMS[x.winner].name+" gets to choose.",false)}
    arm(x,3.6)}
  push();
}
function choose(play){
  const x=X();if(K.H.phase!=="face"||x.st!=="choose")return;
  x.ctl=play?x.winner:other(x.winner);const l=on(x,x.ctl);x.at=has(l,x.up)?l.indexOf(x.up)+1:x.turn[x.ctl]||0;
  x.ideas={};nextUp(x,2300);K.setPhase("play");
}
function nextUp(x,wait){const l=on(x,x.ctl);x.up=l[x.at++%l.length];x.st="type";x.last=null;arm(x,x.secs,wait)}
function answer(x,id,t){
  const b=B(x),i=t?S.match(b,t):-1;
  if(i>=0&&x.slots[i]){say(x,"“"+b.a[i].t+"” is already up there. Try another one!",false);K.tell(id,{again:b.a[i].t});K.FX.play("reject");return push()}
  x.last={id,t:t||"",i};x.st="show";
  if(i>=0){hit(x,id,i);say(x,b.a[i].p+" neighbors said it!",true)}
  else{x.miss++;buzz();say(x,t?"No neighbor said that.":"Out of time.",false)}
  arm(x,2.6);push();
}
function toSteal(x){
  const t=other(x.ctl),l=on(x,t),h=K.cpu.humans(l),c=h.length?h:l;x.cap=c[x.n%c.length];x.up=x.cap;x.st="type";x.last=null;x.note=null;arm(x,Math.max(25,x.secs),2300);K.setPhase("steal");
}
function steal(x,id,t){
  const b=B(x),m=t?S.match(b,t):-1,i=m>=0&&!x.slots[m]?m:-1;
  if(m>=0&&i<0&&!x.again){x.again=1;say(x,"“"+b.a[m].t+"” is already up there. One more try!",false);K.tell(id,{again:b.a[m].t});K.FX.play("reject");return push()}
  x.last={id,t:t||"",i};x.st="show";x.stole=i>=0;
  if(i>=0){hit(x,id,i);say(x,"They stole it!",true);K.FX.confetti(30)}else{buzz();say(x,t?"No neighbor said that. "+TEAMS[x.ctl].name+" keeps the pot.":"Out of time. "+TEAMS[x.ctl].name+" keeps the pot.",false)}
  arm(x,3.2);push();
}
/* the pot goes to somebody, then the TV flips over what nobody found */
function award(x,t){x.again=0;x.gain=x.pot*mult(x);x.to=t;x.score[t]+=x.gain;x.st="flip";x.up=null;x.hidden=x.slots.filter(s=>!s).length;arm(x,1.4);K.setPhase("board")}
function next(){
  const x=X();if(K.H.phase!=="board")return;
  if(x.n>=x.qs.length-1)return fast(x);
  open(2700);K.setPhase("face");
}

/* ---------- the last five ---------- */
function lead(x){
  if(x.score.A!==x.score.B)return x.score.A>x.score.B?"A":"B";
  const h=t=>x.teams[t].reduce((s,id)=>s+(x.hits[id]||0),0);return h("A")===h("B")?(K.rnd(2)?"A":"B"):h("A")>h("B")?"A":"B";
}
function fast(x){
  const t=lead(x),l=on(x,t).slice().sort((a,b)=>(K.cpu.is(a)-K.cpu.is(b))||((x.hits[b]||0)-(x.hits[a]||0))),ids=l.slice(0,2);
  x.win=t;x.fast={ids,ans:Object.fromEntries(ids.map(id=>[id,[]])),goal:S.GOAL(ids.length),bet:{},shown:0,sum:0};x.st="type";x.note=null;arm(x,60,4200);K.setPhase("fast");
}
function quick(x,p){
  const f=x.fast,a=f.ans[p.pid];if(!a||p.k!==a.length||a.length>=x.quick.length)return;
  const b=S.board(x.quick[p.k]),t=String(p.t||"").slice(0,30),i=t?S.match(b,t):-1,mate=f.ids.find(id=>id!==p.pid),m=mate&&f.ans[mate][p.k];
  if(i>=0&&m&&m.i===i){K.tell(p.pid,{again:b.a[i].t,by:mate});K.FX.play("reject");return}
  a.push({t,i});K.FX.play("vote");
  if(f.ids.every(id=>f.ans[id].length>=x.quick.length))return count(x);push();
}
function count(x){if(K.H.phase!=="fast")return;x.st="count";x.fast.shown=0;arm(x,1.6);K.setPhase("tally")}
const worth=(x,k)=>x.fast.ids.reduce((s,id)=>{const a=x.fast.ans[id][k];return s+(a&&a.i>=0?S.board(x.quick[k]).a[a.i].p:0)},0);
function finish(){
  const x=X(),f=x.fast,rp={};if(K.H.phase!=="tally")return;
  while(f.shown<x.quick.length)f.sum+=worth(x,f.shown++);f.made=f.sum>=f.goal;
  x.teams[x.win].forEach(id=>rp[id]=3+(f.made?2:0));
  Object.entries(f.bet).forEach(([id,y])=>{if(y===f.made)rp[id]=(rp[id]||0)+1});
  K.addScores(rp);K.H.reveal={rp,win:x.win};K.setPhase("result");
}

/* ---------- the clock ---------- */
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host"||!has(["face","play","steal","board","fast","tally"],h.phase))return;
  const x=h.ext;if(!x||!x.endsAt||now()<x.startsAt)return;
  const typing=x.st==="type"||x.st==="choose",left=typing?Q.tvClock("syTimer",x,5):(x.endsAt-now())/1000;
  if(h.phase==="face"&&x.st==="type"&&["A","B"].every(t=>x.ans[x.face[t]]))return judgeFace(x);
  if(left>0)return;
  if(h.phase==="face"){
    if(x.st==="type")return judgeFace(x);
    if(x.st==="show"){if(!x.winner){pair(x,600);return push()}if(x.slots.every(Boolean))return award(x,x.winner);x.st="choose";x.note=null;arm(x,9);return push()}
    return choose(true);
  }
  if(h.phase==="play"){
    if(x.st==="type")return answer(x,x.up,"");
    if(x.slots.every(Boolean)){say(x,"The whole board!",true);K.FX.confetti();return award(x,x.ctl)}
    if(x.miss>=3)return toSteal(x);
    x.note=null;nextUp(x,300);return push();
  }
  if(h.phase==="steal"){
    if(x.st==="type"){const l=Object.values(x.ideas);return steal(x,x.cap,l.length?l[0]:"")}
    return award(x,x.stole?other(x.ctl):x.ctl);
  }
  if(h.phase==="board"&&x.st==="flip"){
    let i=x.slots.length-1;while(i>=0&&x.slots[i])i--;
    if(i<0){x.st="done";return push()}
    flip(x,i);K.FX.play("pop");arm(x,.9);return push();
  }
  if(h.phase==="fast")return count(x);
  if(h.phase==="tally"&&x.st==="count"){
    const f=x.fast;if(f.shown>=x.quick.length){f.made=f.sum>=f.goal;x.st="done";if(f.made){K.FX.confetti();Q.rec("tada",{vol:.4},"accept")}else buzz();return push()}
    const w=worth(x,f.shown++);f.sum+=w;K.FX.play(w?"accept":"reject");arm(x,1.5);push();
  }
}

/* ---------- what the phones send ---------- */
function onAct(p){
  const x=X(),ph=K.H.phase,id=p.pid;if(!x)return;const t=teamOf(x,id);if(!t)return;
  if(ph==="fast"){if(p.type==="quick")return quick(x,p);if(p.type==="bet"&&!has(x.fast.ids,id)){const had=x.fast.bet[id]!=null;x.fast.bet[id]=!!p.yes;if(!had)K.FX.play("vote");return push()}return}
  const text=String(p.t||"").trim().slice(0,30);
  if(p.type==="idea"&&text&&x.ctl&&t!==x.ctl&&(ph==="play"||ph==="steal"&&x.st==="type")){delete x.ideas[id];x.ideas[id]=text;return push()}
  if(p.tok!==x.tok)return;
  if(ph==="face"){
    if(x.st==="choose"&&id===x.up&&p.type==="choose")return choose(!!p.play);
    if(x.st!=="type"||p.type!=="say"||x.face[t]!==id||x.ans[id]||!text)return;
    x.ans[id]={t:text,i:S.match(B(x),text),at:now()};K.FX.play("vote");return push();
  }
  if(p.type!=="say"||x.st!=="type"||id!==x.up||!text)return;
  if(ph==="play")return answer(x,id,text);
  if(ph==="steal")return steal(x,id,text);
}

/* ---------- computer players ---------- */
function cpu(pid){
  const x=X();if(!x)return null;const ph=K.H.phase,k=K.cpu.skill==null?.6:K.cpu.skill,up=()=>x.slots.map((s,i)=>s?i:-1).filter(i=>i>=0),S1=(key,a,b)=>K.cpu.soon(pid,key,a,b);
  if(ph==="fast"){const f=x.fast,a=f.ans[pid];if(a){if(now()<x.startsAt||a.length>=x.quick.length)return null;const m=f.ids.find(i=>i!==pid),q=m&&f.ans[m][a.length];return S1("q"+x.tok+"."+a.length,4,8)?{type:"quick",k:a.length,t:S.guess(S.board(x.quick[a.length]),q&&q.i>=0?[q.i]:[],k+.1)}:null}
    return f.bet[pid]==null&&S1("bet"+x.tok,4,14)?{type:"bet",yes:Math.random()<.55}:null}
  if(!x.endsAt||now()<x.startsAt)return null;
  if(ph==="face"){
    if(x.st==="choose")return pid===x.up&&S1("ch"+x.tok,2,4)?{type:"choose",tok:x.tok,play:Math.random()<.85}:null;
    const t=teamOf(x,pid);return x.st==="type"&&x.face[t]===pid&&!x.ans[pid]&&S1("f"+x.tok,5,11)?{type:"say",tok:x.tok,t:S.guess(B(x),[],k+.1)}:null;
  }
  if(x.st!=="type"||x.up!==pid)return null;
  /* a computer captain listens to its people first */
  if((ph==="play"||ph==="steal")&&S1(ph+x.tok,4,9)){const i=ph==="steal"&&Object.values(x.ideas)[0];return {type:"say",tok:x.tok,t:i||S.guess(B(x),up(),k)}}
  return null;
}

function pub(){
  const x=X();if(!x||!x.teams)return null;const ph=K.H.phase,b=B(x),f=x.fast,shown=x.st==="show";
  return {teams:x.teams,score:x.score,n:x.n,of:x.qs.length,mult:mult(x),q:b.q,slots:x.slots.map((s,i)=>s?{a:b.a[i].t,p:b.a[i].p,by:s.by}:null),pot:x.pot,miss:x.miss,st:x.st,tok:x.tok,face:x.face,
    in:Object.keys(x.ans||{}),said:shown&&ph==="face"?Object.fromEntries(Object.entries(x.ans).map(([id,a])=>[id,a.t])):null,winner:x.winner,ctl:x.ctl,up:x.up,cap:x.cap,last:x.last,note:x.note,ideas:x.ideas,
    startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),gain:x.gain,to:x.to,stole:x.stole,win:x.win,
    fast:f?{ids:f.ids,goal:f.goal,qs:has(["fast","tally","result"],ph)?x.quick.map(q=>S.board(q).q):[],at:Object.fromEntries(f.ids.map(id=>[id,f.ans[id].length])),bet:Object.keys(f.bet),sum:f.sum,shown:f.shown,made:ph==="result"||x.st==="done"?f.made:null}:null};
}

/* ---------- the TV ---------- */
const el=(...a)=>K.el(...a),nm=id=>K.nameOf(id);
function teamBoard(x){
  const box=el("div",{class:"team-board vert"});
  ["A","B"].forEach(t=>box.append(el("div",{class:"team-box "+TEAMS[t].cls+(x.ctl===t&&K.H.phase==="play"||x.ctl&&x.ctl!==t&&K.H.phase==="steal"?" sy-on":"")},el("b",{text:TEAMS[t].name}),el("span",{class:"team-score",text:String(x.score[t])}),el("small",{text:x.teams[t].map(nm).join(", ")}))));
  return box;
}
const strikes=n=>el("span",{class:"sy-miss",role:"img","aria-label":n+" of 3 misses"},...[0,1,2].map(i=>el("i",{class:i<n?"on":"",text:"✕"})));
function board(x){
  const b=B(x),g=el("div",{class:"sy-board",style:"--rows:"+Math.ceil(b.a.length/2)});
  b.a.forEach((a,i)=>{const s=x.slots[i];g.append(el("div",{class:"sy-slot"+(s?" up":"")+(s&&!s.by?" lost":"")+(s&&now()-s.at<900?" new":"")},...(s?[el("span",{text:a.t}),el("b",{text:String(a.p)})]:[el("i",{text:String(i+1)})])))});
  return g;
}
const timer=(x)=>el("div",{class:"timer",id:"syTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))});
const bubble=(t,c)=>el("p",{class:"sy-said"+(c||""),text:t});
function renderHost(main,side){
  const h=K.H,x=X(),ph=h.phase;if(!x||!x.teams)return;const b=B(x);
  if(ph==="face"||ph==="play"||ph==="steal"||ph==="board"){
    main.append(el("p",{class:"eyebrow",text:"Question "+(x.n+1)+" of "+x.qs.length+(mult(x)>1?" · Double points":"")+" · We asked 100 neighbors"}),el("p",{class:"big-msg sy-q",text:b.q}),board(x));
    const row=el("div",{class:"sy-row"});
    if(ph==="face"){
      const live=x.st==="type";
      ["A","B"].forEach(t=>{const id=x.face[t],a=x.ans[id];row.append(el("div",{class:"sy-duel "+TEAMS[t].cls+(x.winner===t?" won":"")},Q.shot(id,live?a?"point":"think":x.winner===t?"win":"shock","close",nm(id)),bubble(live?a?"Locked in":"Typing…":a?"“"+a.t+"”":"No answer",live&&!a?" wait":"")))});
      row.append(el("div",{class:"sy-mid"},live||x.st==="choose"?timer(x):null,el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.st==="choose"?nm(x.up)+" decides: play it, or pass it?":x.note?x.note.t:"Best answer takes the board."})));
    }else if(ph==="board"){
      row.append(el("div",{class:"sy-mid wide"},el("p",{class:"sy-pot "+TEAMS[x.to].cls+"-txt",text:TEAMS[x.to].name+" +"+x.gain}),el("p",{class:"so-note",text:x.stole?"They stole it.":x.stole===false?"The steal missed.":"They cleared the board."})),
        el("button",{class:"btn-big",text:x.n>=x.qs.length-1?"On to the last five":"Next question",onclick:next}));
    }else{
      const L=x.last,t=teamOf(x,x.up);
      row.append(el("div",{class:"sy-duel wide "+TEAMS[t].cls},Q.shot(x.up,L?L.i>=0?"win":"lose":"think","close",nm(x.up)),bubble(L?L.t?"“"+L.t+"”":"…":"Typing…",L?"":" wait")),
        el("div",{class:"sy-mid"},x.st==="type"?timer(x):null,el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:ph==="steal"?"One answer steals "+x.pot*mult(x)+" points."+(x.teams[t].length>1?" Team, send "+nm(x.cap)+" your ideas!":""):"Helping out loud is allowed."})),
        strikes(ph==="steal"?3:x.miss));
    }
    main.append(row);
    side.append(teamBoard(x));if(ph!=="board")side.append(el("div",{class:"panel sy-potbox"},el("span",{text:mult(x)>1?"In the pot, times two":"In the pot"}),el("b",{text:String(x.pot)})));
    return;
  }
  const f=x.fast;if(!f)return;
  if(ph==="fast"){
    main.append(el("p",{class:"eyebrow",text:TEAMS[x.win].name+" · the last five"}),el("p",{class:"big-msg",text:f.ids.map(nm).join(" and ")+(f.ids.length>1?" need ":" needs ")+f.goal+" points"}),
      el("div",{class:"sy-row"},...f.ids.map(id=>el("div",{class:"sy-duel "+TEAMS[x.win].cls},Q.shot(id,"think","close",nm(id)),el("div",{class:"sy-dots",role:"img","aria-label":nm(id)+" has answered "+f.ans[id].length+" of 5"},...x.quick.map((_,i)=>el("i",{class:i<f.ans[id].length?"on":""}))))),el("div",{class:"sy-mid"},timer(x),el("p",{class:"so-note",text:f.ids.length>1?"Same five questions. The same answer only counts once, so talk to each other!":"Five questions, one minute."}))));
    side.append(teamBoard(x),el("div",{class:"panel"},el("h3",{text:"Will they make it?"}),K.chipsFor(h.roster.filter(r=>!has(f.ids,r.pid)),r=>f.bet[r.pid]!=null)));return;
  }
  if(ph==="tally"){
    const t=el("div",{class:"sy-tally"});
    x.quick.forEach((q,k)=>{const b2=S.board(q),up=k<f.shown;t.append(el("div",{class:"sy-line"+(up?" up":"")},el("p",{text:b2.q.replace(/^Name /,"").replace(/^./,c=>c.toUpperCase())}),...f.ids.map(id=>{const a=f.ans[id][k],p=a&&a.i>=0?b2.a[a.i].p:0;return el("span",{class:p?"":"zero"},el("em",{text:up?a&&a.t||"No answer":"?"}),el("b",{text:up?String(p):""}))})))});
    main.append(el("p",{class:"eyebrow",text:"The last five · "+f.goal+" to win"}),t,el("p",{class:"verdict "+(x.st==="done"?f.made?"win":"lose":""),text:x.st==="done"?f.sum+(f.made?"! They made it!":". So close."):String(f.sum)}));
    if(x.st==="done")main.append(el("button",{class:"btn-big",text:"See the final score",onclick:finish}));
    side.append(teamBoard(x));return;
  }
  if(ph==="result"){
    main.append(el("p",{class:"verdict win",text:TEAMS[x.win].name+" wins!"}),el("p",{class:"reveal-line",text:x.score[x.win]+" to "+x.score[other(x.win)]+". "+(f.made?f.ids.map(nm).join(" and ")+" got "+f.sum+" in the last five.":"The last five came to "+f.sum+" of "+f.goal+".")}),
      el("div",{class:"sy-row"},...x.teams[x.win].slice(0,5).map(id=>Q.shot(id,"win","close",nm(id)))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for every answer you found, +3 for each winner, +2 more if the last five was made, +1 for a right guess about it."}));
    side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
/* like Q.clock, but it waits at the full time while the scene before it is still on */
function clockOf(x){
  const t=el("div",{class:"timer"}),upd=()=>{const l=(x.endsAt-Math.max(Q.tvNow(x),x.startsAt))/1000;t.textContent=K.fmt(Math.max(0,l));t.classList.toggle("hurry",l>0&&l<=5)};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},300);return t;
}
let key="",told=null,sent="",draft={k:"",t:""};   /* draft: an idea half typed when the steal starts is kept */
const keyOf=s=>{const x=s.ext,f=x.fast,wait=s.phase==="play"&&teamOf(x,K.P.pid)!==x.ctl;return [s.round,s.phase,x.n,wait?"idea":x.st+x.tok,f&&f.at[K.P.pid]].join("|")};
const act=(t,d)=>{K.act(t,Object.assign({tok:K.P.state.ext.tok},d||{}));K.FX.vibrate(15)};
function form(label,btn,go){
  const inp=el("input",{type:"text",id:"syIn",maxlength:"30",autocomplete:"off",autocorrect:"on",enterkeyhint:"send","aria-label":label,placeholder:label}),st=K.P.state,dk=st.round+"."+st.ext.n,steal=st.phase==="play"||st.phase==="steal";
  if(steal&&teamOf(st.ext,K.P.pid)!==st.ext.ctl){if(draft.k===dk)inp.value=draft.t;inp.addEventListener("input",()=>{draft={k:dk,t:inp.value}})}
  const f=el("form",{class:"sy-form",onsubmit:e=>{e.preventDefault();const t=inp.value.trim();if(!t){inp.focus();return}draft.t="";go(t,inp)}},inp,el("button",{class:"btn-big",type:"submit",text:btn}));
  return f;
}
const ideas=(x,me,tap)=>{const l=Object.entries(x.ideas||{}).filter(([id])=>teamOf(x,id)===teamOf(x,me));return el("div",{class:"sy-ideas",id:"syIdeas"},...l.map(([id,t])=>el(tap?"button":"p",tap?{type:"button",class:"btn-chalk",onclick:()=>tap(t)}:null,el("b",{text:t}),el("small",{text:K.rosterName(K.P.state,id)}))))};
const hint=x=>el("p",{class:"status on-felt err",id:"syHint",role:"status",text:told&&told.tok===x.tok?told.t:""});
function mini(x){return el("div",{class:"sy-mini"},...x.slots.map((s,i)=>el("p",{class:s?"up":""},el("span",{text:s?s.a:String(i+1)}),s?el("b",{text:String(s.p)}):null)))}
/* the same question again: keep the box and what is typed in it, and refresh only what's around it */
function live(v,s){
  const x=s.ext,box=document.getElementById("syIn");if(!x||!box||!v.contains(box)||key!==keyOf(s))return false;
  const c=v.querySelector(".so-top .timer");if(c)c.replaceWith(clockOf(x));
  const i=document.getElementById("syIdeas");if(i)i.replaceWith(ideas(x,K.P.pid,i.querySelector("button")||x.cap===K.P.pid&&s.phase==="steal"?t=>act("say",{t}):null));
  const h=document.getElementById("syHint");if(h)h.replaceWith(hint(x));
  const m=v.querySelector(".sy-mini");if(m)m.replaceWith(mini(x));
  return true;
}
function onTell(d){
  const x=K.P.state&&K.P.state.ext;if(!x||!d||!d.again)return;told={tok:x.tok,t:d.by?K.rosterName(K.P.state,d.by)+" already said “"+d.again+"”. Say something else!":"“"+d.again+"” is already up there. Say something else!"};
  K.FX.vibrate([50,40,50]);const h=document.getElementById("syHint"),i=document.getElementById("syIn");if(h)h.replaceWith(hint(x));if(i){i.disabled=false;i.value="";i.focus()}
}
function renderPlayer(v,s){
  const x=s.ext,me=K.P.pid,ph=s.phase;if(!x||!x.teams)return;const t=teamOf(x,me),rn=id=>K.rosterName(s,id),fresh=key!==keyOf(s);key=keyOf(s);if(fresh)sent="";
  if(!t){v.append(el("p",{class:"big-msg",text:"You're in on the next game."}));return}
  const big=q=>el("p",{class:"big-msg",text:q}),sub=q=>el("p",{class:"sub",text:q}),clock=()=>el("div",{class:"so-top phone"},clockOf(x)),buzzMe=()=>{if(fresh)K.FX.vibrate([80,60,80])};
  v.append(el("div",{class:"team-pill "+TEAMS[t].cls},el("span",{text:"You're on "+TEAMS[t].name}),el("b",{text:x.score[t]+" to "+x.score[other(t)]})));
  const ask=(btn,more)=>{buzzMe();v.append(clock(),el("p",{class:"sy-ask",text:x.q}),form("Type your answer",btn,(q,i)=>{act("say",{t:q});K.FX.play("vote");i.blur()}),hint(x));if(more)v.append(more)};
  if(ph==="face"){
    const mine=x.face[t]===me;
    if(x.st==="type"&&mine&&!has(x.in,me))return ask("Lock it in",sub("You're up against "+rn(x.face[other(t)])+". The better answer wins the board."));
    if(x.st==="choose"&&x.up===me){buzzMe();v.append(clock(),big("Your team's choice"),el("div",{class:"so-vote"},el("button",{type:"button",class:"btn-big",text:"Play it",onclick:()=>act("choose",{play:1})}),el("button",{type:"button",class:"btn-chalk",text:"Pass it",onclick:()=>act("choose",{play:0})})),sub("Play it: your team fills the board, and three misses lets them steal. Pass it: they have to."));return}
    v.append(el("p",{class:"sy-ask",text:x.q}),big(x.st==="type"?mine?"Locked in!":rn(x.face.A)+" against "+rn(x.face.B):x.st==="choose"?rn(x.up)+" is choosing.":x.note?x.note.t:""));
    if(x.st==="type"&&!mine)v.append(sub("No helping on this one."));return;
  }
  if(ph==="play"){
    if(x.st==="type"&&x.up===me)return ask("Say it",mini(x));
    if(t===x.ctl){v.append(el("p",{class:"sy-ask",text:x.q}),big(x.st==="show"&&x.note?x.note.t:"Help "+rn(x.up)+" out!"),mini(x));return}
    const had=x.ideas[me];
    v.append(el("p",{class:"sy-ask",text:x.q}),sub("Three misses and your team can steal it. Get an idea ready."),form("Your idea","Save my idea",(q,i)=>{act("idea",{t:q});K.FX.play("tap");i.value="";i.blur()}),ideas(x,me),mini(x));return;
  }
  if(ph==="steal"){
    if(t===x.ctl||x.st!=="type"){v.append(el("p",{class:"sy-ask",text:x.q}),big(x.st==="type"?"They're trying to steal it. Look innocent.":x.note?x.note.t:""),mini(x));return}
    if(x.cap===me){ask("Steal with this",ideas(x,me,q=>act("say",{t:q})));v.append(sub("One answer. Tap an idea from your team or type your own."));return}
    v.append(clock(),el("p",{class:"sy-ask",text:x.q}),sub("Send "+rn(x.cap)+" your idea."),form("Your idea","Send it",(q,i)=>{act("idea",{t:q});i.value="";i.blur();K.FX.play("tap")}),ideas(x,me));return;
  }
  if(ph==="board"){v.append(big(TEAMS[x.to].name+" +"+x.gain),mini(x));return}
  const f=x.fast;if(!f)return;const run=has(f.ids,me);
  if(ph==="fast"){
    if(run){
      const k=f.at[me];if(k>=f.qs.length){v.append(clock(),big("That's all five!"),sub(f.ids.length>1?"Help your partner. Out loud!":"Look at the TV."));return}
      buzzMe();v.append(clock(),el("p",{class:"eyebrow",text:k+1+" of "+f.qs.length}),el("p",{class:"sy-ask",text:f.qs[k]}),form("First thing you think of","Next",(q,i)=>{act("quick",{k,t:q});i.disabled=true;setTimeout(()=>{i.disabled=false},900)}),hint(x),el("button",{type:"button",class:"btn-chalk btn-small",text:"Skip this one",onclick:()=>act("quick",{k,t:""})}));
      if(k>0){const i=v.querySelector("#syIn");setTimeout(()=>i.isConnected&&i.focus(),30)}return;
    }
    v.append(big("Will they get "+f.goal+"?"),el("div",{class:"so-vote"},...[[true,"They got this"],[false,"No way"]].map(([y,q])=>el("button",{type:"button",class:"btn-big"+(sent===String(y)?" lit":""),"aria-pressed":String(sent===String(y)),text:(sent===String(y)?"✓ ":"")+q,onclick:()=>{sent=String(y);act("bet",{yes:y});K.renderPlayer()}}))),sub("Guess right for +1. "+f.ids.map(rn).join(" and ")+(f.ids.length>1?" have":" has")+" one minute."));return;
  }
  if(ph==="tally"){v.append(big(x.st==="done"?f.made?"They made it!":"Not this time.":"Look at the TV!"),el("p",{class:"verdict",text:String(f.sum)}),sub(f.goal+" to win"));return}
  v.append(el("p",{class:"verdict "+(x.win===t?"win":"lose"),text:x.win===t?"Your team wins!":TEAMS[x.win].name+" wins!"}),el("p",{class:"reveal-line",text:x.score[x.win]+" to "+x.score[other(x.win)]+"."}),K.myScore(s));
}

/* ---------- cut scenes ---------- */
function cine(p,prev){
  const x=X();if(!x||!x.teams)return null;const c=ids=>K.cineCast(ids);
  if(p==="face")return x.n===0?["intro",{eyebrow:"Live from the Banneker",title:"Says Who?",sub:"We asked 100 neighbors. Guess what most of them said.",who:c(K.H.roster.map(r=>r.pid)),sahab:"point",ms:3400}]:["act",{eyebrow:"Question "+(x.n+1)+(mult(x)>1?" · double points":""),title:nm(x.face.A)+" and "+nm(x.face.B),sub:"Step up",who:c([x.face.A,x.face.B]),mood:"think",cue:"transition",ms:2300}];
  if(p==="play")return ["act",{eyebrow:"They've got the board",title:TEAMS[x.ctl].name+" plays",who:c(x.teams[x.ctl]).slice(0,4),mood:"point",cue:"transition",ms:1900}];
  if(p==="steal")return ["act",{eyebrow:"Three misses",title:TEAMS[other(x.ctl)].name+" can steal it",who:c(x.teams[other(x.ctl)]).slice(0,4),mood:"think",cue:"danger",ms:1900}];
  if(p==="fast")return ["act",{eyebrow:TEAMS[x.win].name+" made it to the end",title:"The Last Five",sub:x.fast.goal+" points, one minute",who:c(x.fast.ids),mood:"think",sahab:"talk",cue:"danger",ms:3600}];
  if(p==="result")return ["win",{eyebrow:"That's our show",title:TEAMS[x.win].name+" wins",sub:x.fast.made?"And they made the last five.":"Says who? Says 100 neighbors.",who:c(x.teams[x.win]),sahab:"win"}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Says Who?",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone joins on their phone, and teams are picked for you."},
    rules:["We asked 100 neighbors a question. Guess what most of them said.","One person from each team types an answer at the same time. The better answer wins the board: play it or pass it.","The team that plays answers one by one. Three misses, and the other team gets one try to steal all the points.","The last question is worth double. Then two people from the winning team take on the last five."]},
  defaults:{count:4,secs:25},
  levels:PACKS.map(p=>({id:p.id,name:p.name,say:p.say,set:{pack:p.id}})),
  hud:"own",tour:{set:{count:3},own:true},
  won(){return null},
  startPhase:"face",cardPhases:[],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  auto(ph){
    const x=X();if(!x)return null;
    if(ph==="board")return {secs:Math.ceil((x.hidden||0)*1.1)+7,label:x.n>=x.qs.length-1?"The last five":"Next question",next:"Next",go:next};
    if(ph==="tally")return {secs:19,label:"Final score",next:"Final score",go:finish};
    return null;
  },
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){if(x)x.teams[x.teams.A.length<=x.teams.B.length?"A":"B"].push(pid)},
  cfgRows,deal,pub,onAct,onTell,cpu,live,renderHost,renderPlayer,cine,
  scene(ph){return {face:["Face to face","Says Who?"],play:["On the board","Says Who?"],steal:["The steal","Says Who?"],board:["The whole board","Says Who?"],fast:["The last five","Says Who?"],tally:["Adding it up","Says Who?"],result:["That's our show","Says Who?"]}[ph]||null},
  music(ph){return ph==="steal"||ph==="fast"?["tense",.2]:ph==="result"?["party",.3]:["lobby",.14]}
};
})();
