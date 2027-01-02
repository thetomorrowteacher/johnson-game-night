/* Cap City (id "capcity"): a bluffing quiz. "Cap" is a lie, and in this town a tower only grows when somebody tells a good story.
   One turn: somebody takes the chair, gets a question and picks one of three answers on their phone (pick). Only their phone says if it's right.
   They tell everybody how they know it (tale). Everybody else says "No cap" or "That's cap" (vote). Then the TV tells the truth (reveal).
   Questions and story starters: games/capcity-questions.js. Who gets floors and who sits next: games/capcity-sim.js.
   The secret: whether the answer is right goes to one phone with K.tell and is never in pub() before the reveal. */
(function(){
"use strict";
const ID="capcity",Q=window.GN_KIT,S=window.GN_CAPSIM,C=window.GN_CAP;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),has=(l,id)=>l.includes(id);
const fl=n=>n+(n===1?" floor":" floors");

function cfgRows(box,c,set,segRow){
  box.append(segRow("Turns each",[[1,"1"],[2,"2"],[3,"3"]],c.each,set("each"),"Twelve turns at most. The last time around is worth double."));
  box.append(segRow("Time to tell it",[[30,"30 s"],[45,"45 s"],[60,"60 s"]],c.talk,set("talk"),"Done early? There's a button for that."));
}

/* ---------- setting up ---------- */
function draw(pack,n,seen){
  const order=l=>K.shuffle(l.filter(q=>!has(seen,q.id))).concat(K.shuffle(l.filter(q=>has(seen,q.id)))),own=S.ALL.filter(q=>q.pack===pack);
  return (own.length?order(own).concat(order(S.ALL.filter(q=>q.pack!==pack))):order(S.ALL)).slice(0,n).map(q=>q.id);
}
async function deal(ids){
  const c=K.cfg(ID),seen=K.H.capSeen=K.H.capSeen||[],of=S.turns(ids.length,c.each||2),qs=draw(c.pack,of,seen);
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(ids.map(p=>[p,{ok:1}]))});
  seen.push(...qs);if(seen.length>80)seen.splice(0,seen.length-60);
  K.H.round=r.round;
  K.H.ext={qs,of,people:ids.length,n:-1,tok:0,talk:c.talk||45,floors:Object.fromEntries(ids.map(p=>[p,0])),sat:{},reads:{},lines:K.shuffle(C.lines),starts:K.shuffle(C.starts),startsAt:0,endsAt:0};
  open(3600);
}

/* ---------- one turn ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const arm=(x,secs,wait)=>{x.tok++;x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+secs*1000;x.lastSec=null};
const QN=x=>S.get(x.qs[x.n]);
const double=x=>x.of>=x.people*2&&x.n>=x.of-x.people;
function open(wait){
  const x=X();x.n++;x.opts=K.shuffle([0,1,2]);   /* opts: the order on the screen; 0 is the right one */
  sit(x,wait);
}
function sit(x,wait){
  x.chair=S.seat(Q.here(),x.sat,x.reads,id=>K.cpu.is(id));x.sat[x.chair]=(x.sat[x.chair]||0)+1;
  Object.assign(x,{pick:null,line:null,votes:{},voters:[],need:1,st:"",up:null,gone:0});
  arm(x,25,wait);K.setPhase("pick");
}
const right=x=>x.opts[x.pick]===0;
const secret=x=>{const q=QN(x),s=x.starts;K.tell(x.chair,{k:x.n+"|"+x.chair,right:right(x),answer:q.a[0],why:q.why,starts:[0,1,2].map(i=>s[(x.n*3+i)%s.length])})};
const listeners=x=>{const l=Q.here().filter(id=>id!==x.chair);return l.length?l:K.H.roster.map(r=>r.pid).filter(id=>id!==x.chair)};
function choose(i){
  const x=X();if(K.H.phase!=="pick")return;
  x.pick=i;x.voters=listeners(x);x.need=S.need(x.voters.length);K.FX.play("vote");arm(x,x.talk,700);K.setPhase("tale");secret(x);
}
function ask(){const x=X();if(K.H.phase!=="tale")return;x.voters=listeners(x);x.need=S.need(x.voters.length);arm(x,20,400);K.setPhase("vote")}
function reveal(){
  const x=X();if(K.H.phase!=="vote")return;
  const t=S.settle({chair:x.chair,voters:x.voters,votes:x.votes,right:right(x),mult:double(x)?2:1});
  x.ok=t.ok;x.up=t.up;x.believed=t.believed.length;x.st="votes";arm(x,2.6);K.setPhase("reveal");
}
function truth(x){
  x.st="truth";x.endsAt=0;x.at=now();
  Object.entries(x.up).forEach(([id,n])=>{x.floors[id]=(x.floors[id]||0)+n;if(id!==x.chair)x.reads[id]=(x.reads[id]||0)+1});
  if(x.ok){K.FX.play("accept");Q.rec("tada",{vol:.3},"accept");if(!right(x))K.FX.confetti(40)}else K.FX.play("buzzer");
  push();
}
function next(){const x=X();if(K.H.phase!=="reveal")return;if(x.st!=="truth")truth(x);if(x.n>=x.of-1)return finish(x);open(1900)}
function finish(x){
  const rp=S.points(x.floors),top=Math.max(...Object.values(x.floors));K.addScores(rp);
  K.H.reveal={rp,win:top>0?Object.keys(x.floors).filter(id=>x.floors[id]===top):[]};K.setPhase("result");
}

/* ---------- the clock ---------- */
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host"||!has(["pick","tale","vote","reveal"],h.phase))return;
  const x=h.ext;if(!x||!x.endsAt||now()<x.startsAt)return;
  if(h.phase==="reveal"){if(x.st==="votes"&&now()>=x.endsAt)truth(x);return}
  /* the person in the chair is gone: somebody else takes the same turn */
  if(h.phase!=="vote"){
    const on=Q.here();if(has(on,x.chair)||on.length<2)x.gone=0;else if(!x.gone)x.gone=now();else if(now()-x.gone>10000)return sit(x,1900);
  }
  const left=Q.tvClock("ccTimer",x,5);
  if(h.phase==="vote"){const on=Q.here(),w=x.voters.filter(id=>has(on,id));if(w.length&&w.every(id=>id in x.votes)){if(!x.full)x.full=now();else if(now()-x.full>700){x.full=0;return reveal()}}else x.full=0}
  if(left>0)return;
  if(h.phase==="pick")return choose(K.rnd(3));
  if(h.phase==="tale")return ask();
  return reveal();
}

/* ---------- what the phones send ---------- */
function onAct(p){
  const x=X(),ph=K.H.phase,id=p.pid;if(!x||!(id in x.floors))return;
  if(p.type==="remind"){if(id===x.chair&&(ph==="tale"||ph==="vote"))secret(x);return}
  if(p.tok!==x.tok)return;
  if(p.type==="pick"&&ph==="pick"&&id===x.chair&&x.opts[p.i]!=null)return choose(+p.i);
  if(p.type==="done"&&ph==="tale"&&id===x.chair)return ask();
  if(p.type==="vote"&&ph==="vote"&&id!==x.chair){if(!has(x.voters,id))x.voters.push(id);const had=id in x.votes;x.votes[id]=!!p.yes;if(!had)K.FX.play("vote");push()}
}

/* ---------- computer players ---------- */
function cpu(pid){
  const x=X();if(!x||!x.endsAt||now()<x.startsAt)return null;const ph=K.H.phase,k=K.cpu.skill==null?.6:K.cpu.skill,soon=(key,a,b)=>K.cpu.soon(pid,key+x.tok,a,b);
  if(pid===x.chair){
    if(ph==="pick"&&soon("p",3,6)){const r=Math.random()<.3+.4*k?0:1+K.rnd(2);return {type:"pick",tok:x.tok,i:x.opts.indexOf(r)}}
    if(ph==="tale"){if(!x.line&&soon("l",1.5,3)){x.line=x.lines[x.n%x.lines.length];K.FX.play("pop");push();return null}if(x.line&&soon("d",9,12))return {type:"done",tok:x.tok}}
    return null;
  }
  return ph==="vote"&&has(x.voters,pid)&&!(pid in x.votes)&&soon("v",3,8)?{type:"vote",tok:x.tok,yes:Math.random()<.5+.2*k?right(x):!right(x)}:null;
}

function pub(){
  const x=X();if(!x||!x.floors||x.n<0)return null;const ph=K.H.phase,q=QN(x),open=ph==="reveal"||ph==="result",done=ph==="result"||open&&x.st==="truth";
  return {n:x.n,of:x.of,double:double(x),chair:x.chair,q:q.q,opts:x.opts.map(i=>q.a[i]),pick:x.pick,need:x.need,voters:x.voters,voted:Object.keys(x.votes),floors:x.floors,st:x.st,tok:x.tok,
    startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),votes:open?x.votes:null,truth:done?{right:right(x),ok:x.ok,i:x.opts.indexOf(0),why:q.why,up:x.up,believed:x.believed}:null,win:ph==="result"&&K.H.reveal?K.H.reveal.win:null};
}

/* ---------- the TV ---------- */
const el=(...a)=>K.el(...a),nm=id=>K.nameOf(id);
/* once the truth is out, only the answer they gave and the right one stay up */
const plates=(opts,pick,ok)=>el("div",{class:"cc-opts"},...opts.map((t,i)=>ok!=null&&i!==ok&&i!==pick?null:el("p",{class:"cc-opt"+(pick===i?" on":pick!=null?" off":"")+(ok===i?" ok":ok!=null&&pick===i?" bad":"")},ok===i?el("i",{"aria-hidden":"true",text:"✓"}):ok!=null&&pick===i?el("i",{"aria-hidden":"true",text:"✕"}):null,el("span",{text:t}))));
const timer=x=>el("div",{class:"timer",id:"ccTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))});
/* the skyline: a tower for everybody, one floor for every floor they have */
function skyline(x,big){
  /* everybody keeps their spot and their color, so you can see a tower grow. Only the last picture goes by height */
  const all=Object.keys(x.floors),ids=all.slice().sort((a,b)=>x.floors[b]-x.floors[a]),show=ids.slice(0,big?10:8),top=Math.max(big?4:6,x.floors[ids[0]]||0),up=K.H.phase==="reveal"&&x.st==="truth"&&x.up||{};
  const s=el("div",{class:"cc-sky"+(big?" big":"")+(show.length>5?" many":"")});
  if(!big&&x.chair&&all.includes(x.chair)&&!show.includes(x.chair))show[show.length-1]=x.chair;
  if(!big)show.sort((a,b)=>all.indexOf(a)-all.indexOf(b));
  show.forEach(id=>{const n=x.floors[id];s.append(el("figure",{class:"cc-lot c"+all.indexOf(id)%5+(id===x.chair&&!big?" seat":"")},el("div",{class:"cc-air"},el("div",{class:"cc-tower"+(up[id]?" up":""),style:"--n:"+n+";--top:"+top},K.pic(id,big&&x.floors[ids[0]]===n&&n?"win":"","sm")||"",n?el("i",{class:"cc-floors"}):null)),el("figcaption",null,el("b",{text:String(n)}),el("span",{text:nm(id).replace(/^CPU /,"")}))))});
  const w=el("div",{class:"cc-skybox"},el("h3",{text:big?"The skyline":"Floors"}),s);if(ids.length>show.length)w.append(el("p",{class:"sub",text:"and "+(ids.length-show.length)+" more"}));
  return w;
}
const side2=(t,c,ids)=>el("div",{class:"cc-camp "+c},el("h3",{text:t}),ids.length?el("div",{class:"cc-faces"},...ids.slice(0,8).map(id=>el("span",null,K.pic(id,"","sm")||"",el("b",{text:nm(id)}))),ids.length>8?el("b",{text:"+"+(ids.length-8)}):null):el("p",{text:"Nobody"}));
function renderHost(main,side){
  const h=K.H,x=X(),ph=h.phase;if(!x||!x.floors||x.n<0)return;const q=QN(x),opts=x.opts.map(i=>q.a[i]),who=nm(x.chair);
  if(ph==="result"){
    const win=(h.reveal||{}).win||[];
    main.append(el("p",{class:"verdict win",text:win.length?Q.list(win.map(nm))+(win.length>1?" share the tallest tower!":" built the tallest tower!"):"Nobody built a thing tonight."}),skyline(x,true));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Tallest tower: +5. Second: +3. Third: +2. Everybody else who built something: +1."}));
    side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);return;
  }
  const truth=ph==="reveal"&&x.st==="truth",r=truth&&right(x);
  main.append(el("p",{class:"eyebrow",text:"Turn "+(x.n+1)+" of "+x.of+(double(x)?" · Double floors":"")}),el("p",{class:"big-msg cc-q",text:q.q}));
  const mood=ph==="pick"?"think":ph==="tale"?"talk":truth?x.ok?"win":"shock":"point",body=el("div",{class:"cc-body"}),desk=el("div",{class:"cc-stage"+(ph==="reveal"?" small":"")},Q.shot(x.chair,mood,"close",who),body);
  body.append(plates(opts,x.pick,truth?x.opts.indexOf(0):null));
  if(ph==="pick")body.append(el("div",{class:"cc-line"},timer(x),el("p",{class:"cc-note",text:who+" is picking an answer. Only one phone will know if it's right."})));
  if(ph==="tale"){if(x.line)body.append(el("p",{class:"cc-said",text:"“"+x.line+"”"}));body.append(el("div",{class:"cc-line"},timer(x),el("p",{class:"cc-note",text:"How do you know that, "+who+"? Everybody else, listen close."})))}
  if(ph==="vote")body.append(el("div",{class:"cc-line"},timer(x),el("p",{class:"cc-note big",text:"Do you believe "+who+"?"})),el("p",{class:"cc-note",text:"If it's made up, "+who+" has to fool "+(x.voters.length===1?"you":"at least "+x.need+" of "+x.voters.length)+"."}));
  if(truth)body.append(el("p",{class:"cc-stamp "+(r?"no":"cap"),text:r?"No cap!":"That was cap!"}),el("p",{class:"cc-note",text:q.why}));
  main.append(desk);
  if(ph==="vote")main.append(el("div",{class:"panel cc-in"},K.chipsFor(h.roster.filter(p=>has(x.voters,p.pid)),p=>p.pid in x.votes)));
  if(ph==="reveal"){
    main.append(el("div",{class:"cc-camps"},side2("No cap","no",x.voters.filter(id=>x.votes[id]!==false)),side2("That's cap","cap",x.voters.filter(id=>x.votes[id]===false))));
    if(truth){const m=double(x)?2:1,g=x.voters.filter(id=>x.up[id]).length;
      main.append(el("p",{class:"cc-sum",text:(x.ok?who+" goes up "+fl(S.CHAIR*m)+(r?".":" for fooling "+x.believed+"."):who+" got caught. No floors.")+(g?" "+(g===1?"One person":g+" people")+" read it right: "+fl(m)+(g>1?" each.":"."):" Nobody read it right.")}),
        el("button",{class:"btn-big",text:x.n>=x.of-1?"See the skyline":"Next turn",onclick:next}))}
  }
  side.append(skyline(x));
}

/* ---------- phones ---------- */
/* like Q.clock, but it waits at the full time while the scene before it is still on */
function clockOf(x){
  const t=el("div",{class:"timer"}),upd=()=>{const l=(x.endsAt-Math.max(Q.tvNow(x),x.startsAt))/1000;t.textContent=K.fmt(Math.max(0,l));t.classList.toggle("hurry",l>0&&l<=5)};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},300);return t;
}
let key="",told=null,sent=null,asked=0;
const act=(t,d)=>{K.act(t,Object.assign({tok:K.P.state.ext.tok},d||{}));K.FX.vibrate(15)};
function onTell(d){if(!d||!d.k)return;const s=K.P.state;told=Object.assign({round:s&&s.round},d);K.renderPlayer()}
function renderPlayer(v,s){
  const x=s.ext,me=K.P.pid,ph=s.phase;if(!x||!x.floors)return;
  const rn=id=>K.rosterName(s,id),k=[s.round,ph,x.n,x.chair].join("|"),fresh=k!==key;key=k;if(fresh)sent=null;
  const big=q=>el("p",{class:"big-msg",text:q}),sub=q=>el("p",{class:"sub",text:q}),asks=()=>el("p",{class:"cc-ask",text:x.q}),clock=()=>el("div",{class:"so-top phone"},clockOf(x)),buzz=()=>{if(fresh)K.FX.vibrate([80,60,80])};
  if(!(me in x.floors)){v.append(big("You're in on the next game."));return}
  const mine=x.chair===me,who=rn(x.chair),said=x.pick!=null?x.opts[x.pick]:"";
  if(ph!=="result")v.append(el("div",{class:"cc-mine"},el("span",{text:"Your tower"}),el("b",{text:fl(x.floors[me])})));
  if(ph==="pick"){
    if(!mine){v.append(big(who+" is in the chair."),sub("They pick an answer. Then they tell you how they know it."),asks());return}
    buzz();v.append(clock(),el("p",{class:"eyebrow",text:"You're in the chair"}),asks(),el("div",{class:"cc-pick"},...x.opts.map((t,i)=>el("button",{type:"button",class:"btn-big",text:t,onclick:e=>{e.currentTarget.parentNode.querySelectorAll("button").forEach(b=>b.disabled=true);act("pick",{i})}}))),sub("Not sure? Pick one anyway. You can sell it."));return;
  }
  if(ph==="tale"){
    if(!mine){v.append(clock(),big("Listen to "+who+"."),asks(),el("p",{class:"cc-saypick",text:said}),sub("Do they know it, or is it cap? You vote next."));return}
    const t=told&&told.round===s.round&&told.k===x.n+"|"+me?told:null;
    if(!t){if(Date.now()-asked>1500){asked=Date.now();act("remind")}v.append(big("One second…"),el("button",{type:"button",class:"btn-chalk",text:"Ask again",onclick:()=>act("remind")}));return}
    buzz();
    /* the same card, the same colors either way, so nobody can read it from across the room */
    v.append(clock(),el("div",{class:"cc-card"},el("small",{text:"Only you can see this"}),el("b",{text:t.right?"You're right.":"You're wrong."}),el("p",{text:t.right?t.why:"It's really “"+t.answer+"”. Don't say that. Sell them “"+said+"”."})),
      el("div",{class:"cc-starts"},el("p",{text:"Tell them how you know. You could start with:"}),...t.starts.map(q=>el("p",{class:"cc-start",text:q}))),el("button",{type:"button",class:"btn-big",text:"I'm done",onclick:()=>act("done")}));return;
  }
  if(ph==="vote"){
    if(mine){v.append(clock(),big("Keep a straight face."),sub(x.voted.length+" of "+x.voters.length+" voted."));return}
    buzz();const was=sent==null&&has(x.voted,me)?"in":sent;
    v.append(clock(),asks(),el("p",{class:"cc-saypick",text:said}),el("p",{class:"cc-do",text:"Do you believe "+who+"?"}),el("div",{class:"cc-vote"},...[[true,"No cap","I believe it"],[false,"That's cap","They made it up"]].map(([y,a,b])=>el("button",{type:"button",class:(y?"no":"cap")+(was===y?" lit":""),"aria-pressed":String(was===y),onclick:()=>{sent=y;act("vote",{yes:y});K.renderPlayer()}},el("b",{text:(was===y?"✓ ":"")+a}),el("small",{text:b})))),was!=null?sub("Your vote is in. You can still change it."):"");return;
  }
  if(ph==="reveal"){
    const t=x.truth;if(!t){v.append(big("The votes are in."),sub("Look at the TV."));return}
    if(fresh||sent!=="seen"){sent="seen";K.FX.vibrate(t.up[me]?[40,40,40,40,90]:120)}
    const up=t.up[me]||0,y=x.votes&&x.votes[me];
    v.append(el("p",{class:"verdict "+(up?"win":"lose"),text:up?"+"+fl(up):"No floors"}),big(mine?t.right?"You knew it.":t.ok?"They bought it!":"They caught you.":y==null?"You didn't vote.":up?"You read it right.":y?"You got played.":"They were telling the truth."),el("p",{class:"cc-saypick",text:x.opts[t.i]}),sub(t.why));return;
  }
  const won=has(x.win||[],me);
  v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"Tallest tower!":fl(x.floors[me])}),el("p",{class:"reveal-line",text:won?"You built "+fl(x.floors[me])+".":(x.win||[]).length?Q.list(x.win.map(rn))+" built "+fl(x.floors[x.win[0]])+".":"Nobody built a thing."}),K.myScore(s));
}

/* ---------- cut scenes ---------- */
function cine(p){
  const x=X();if(!x||!x.floors)return null;
  if(p==="pick")return x.n===0?["intro",{eyebrow:"A town that runs on good stories",title:"Cap City",sub:"Tell it like you know it.",who:K.cineCast(K.H.roster.map(r=>r.pid)),sahab:"point",ms:3400}]:["act",{eyebrow:double(x)&&x.n===x.of-x.people?"Last time around · double floors":"Turn "+(x.n+1)+" of "+x.of,title:nm(x.chair),sub:"Take the chair",who:K.cineCast([x.chair]),mood:"point",cue:"transition",ms:1700}];
  if(p==="result"){const w=(K.H.reveal||{}).win||[];return ["win",{eyebrow:"The tallest tower in town",title:w.length?Q.list(w.slice(0,3).map(nm)):"Nobody",sub:"Now that's a good story.",who:K.cineCast(w.length?w:K.H.roster.map(r=>r.pid)),sahab:"win"}]}
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Cap City",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone joins on their phone, and you take turns in the chair."},
    rules:["One person takes the chair, gets a question and picks an answer. Only their phone says if it's right.","They tell everybody how they know it. If it's wrong, they have to make it up.","Everybody else votes: No cap means you believe them, That's cap means they made it up.","In the chair, a right answer builds three floors. So does a wrong one, if at least half the room believes it. Reading it right builds one. The tallest tower wins."]},
  defaults:{each:2,talk:45},
  levels:C.packs.map(p=>({id:p.id,name:p.name,say:p.say,set:{pack:p.id}})),
  hud:"own",tour:{set:{each:1},own:true},
  won(){return null},
  startPhase:"pick",cardPhases:[],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  auto(ph){const x=X();return x&&ph==="reveal"?{secs:16,label:x.n>=x.of-1?"The skyline":"Next turn",next:"Next",go:next}:null},
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){if(x)x.floors[pid]=0},
  cfgRows,deal,pub,onAct,onTell,cpu,renderHost,renderPlayer,cine,
  scene(ph){return {pick:["In the chair","Cap City"],tale:["Tell it","Cap City"],vote:["Cap or no cap","Cap City"],reveal:["The truth","Cap City"],result:["The skyline","Cap City"]}[ph]||null},
  music(ph){return ph==="vote"?["tense",.2]:ph==="result"?["party",.3]:["lobby",ph==="tale"?.07:.14]}
};
})();
