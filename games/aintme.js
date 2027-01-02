/* Ain't Me (id "aintme"): the whole crew works the night shift at a hotel in orbit, and fills a pot of gold together.
   One of you is the Snake (two with nine people or more), and messes the jobs up on purpose.
   Each job (games/aintme-jobs.js) is worth up to two gold bars. After a job the TV says what went wrong, never who did it. When the Snake did spoil it, there are
   tracks: a few names, and the Snake is one of them. Then everybody talks and locks in a name. After the last job that name counts, and the Snake is shown.
   Who the Snake is only leaves this TV on that person's own card (dealCards). pub() says it once, at the result. */
(function(){
"use strict";
const ID="aintme",Q=window.GN_KIT,A=window.GN_AINTME;
let K=null,J=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),has=(l,i)=>l.includes(i),el=(...a)=>K.el(...a),nm=id=>K.nameOf(id);
const ids=()=>X().ids,crew=x=>x.ids.filter(p=>!has(x.snakes,p)),push=()=>{K.broadcast();K.renderHost()};
const bars=n=>n+" gold "+(n===1?"bar":"bars"),num=["no","one","two","three","four","five"];
/* the jobs with a painting of their own (worlds/plates/aintme-<place>.webp); the rest happen in the lobby */
const PLACE={boiler:"boiler",tray:"tray",drop:"drop"};
const pot=x=>x.log.reduce((a,l)=>a+l.bars,0),lost=x=>x.log.reduce((a,l)=>a+2-l.bars,0);

function cfgRows(box,c,set,segRow){
  box.append(segRow("Jobs",[[3,"3"],[4,"4"],[5,"5"]],c.count,set("count")));
  box.append(segRow("How hard",[[0,"Easy"],[1,"Medium"],[2,"Hard"]],c.hard,set("hard")));
}

/* ---------- the night ---------- */
async function deal(all){
  const c=K.cfg(ID),hum=K.cpu.humans(all),from=hum.length>2?hum:all,mix=K.shuffle(from),snakes=mix.slice(0,all.length>=9?2:1);
  const cards=Object.fromEntries(all.map(p=>[p,has(snakes,p)?{role:"snake",mates:snakes.filter(q=>q!==p).map(nm)}:{role:"crew",mates:[]}]));
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  /* the jobs this room hasn't done for the longest time come first */
  const seen=K.H.aintSeen=K.H.aintSeen||[],want=(c.list?String(c.list).split(","):[]).filter(i=>J[i]),rest=K.shuffle(A.IDS.filter(i=>!has(want,i))).sort((a,b)=>seen.lastIndexOf(a)-seen.lastIndexOf(b));
  const list=want.concat(rest).slice(0,Math.max(c.count||3,0));seen.push(...list);if(seen.length>30)seen.splice(0,seen.length-30);
  K.H.round=r.round;
  K.H.ext={ids:all.slice(),snakes,ready:{},list:c.list?list:K.shuffle(list),hard:c.hard||0,n:-1,tok:0,log:[],picks:{},hist:[],job:null,st:"",right:0,startsAt:0,endsAt:0,wait:0};
}
function arm(x,secs){x.tok++;x.startsAt=now()+(x.wait||0);x.wait=0;x.endsAt=x.startsAt+secs*1000;x.lastSec=null}
function timer(x,quiet){return quiet?(x.endsAt-now())/1000:Q.tvClock("amTimer",x,6)}
function nextJob(){
  const x=X();if(!x||K.H.phase!=="roles"&&K.H.phase!=="talk")return;
  x.n++;x.st="";x.picks={};x.job={id:x.list[x.n]};x.room=PLACE[x.job.id]||null;x.wait=K.CINE?4700:400;J[x.job.id].start(x,x.job);K.setPhase("job");
}
/* the job is over: write it down, and find the tracks */
function done(x,r){
  const g=J[x.job.id],n=x.ids.length,l={id:x.job.id,name:g.name,bars:r.bars,why:r.why,deeds:r.deeds||{},snake:r.bars<2&&r.sab.length>0,names:null};
  if(l.snake&&n>3){const cut=Math.max(1,Math.round((n-1)*(n>5?.55:.4))),clear=K.shuffle(x.ids.filter(p=>!has(r.sab,p))).slice(0,cut);l.names=x.ids.filter(p=>!has(clear,p))}
  x.log.push(l);x.picks={};x.st="pick";x.endsAt=0;x.tok++;K.setPhase("talk");K.FX.play(l.bars===2?"win":l.bars?"tie":"lose");
}
const last=x=>x.n>=x.list.length-1;
function closeTalk(){
  const x=X();if(K.H.phase!=="talk"||x.st!=="pick")return;
  const c=crew(x);x.hist.push(Object.assign({},x.picks));x.right=c.filter(p=>has(x.snakes,x.picks[p])).length;
  if(last(x))return finish(x);
  x.st="count";arm(x,6);K.FX.play(x.right?"accept":"reject");push();
}
function finish(x){
  const c=crew(x),got=c.filter(p=>has(x.snakes,x.picks[p])),P=pot(x),rp={};x.got=got;x.caught=got.length*2>=c.length;
  got.forEach(p=>rp[p]=1+P);x.snakes.forEach(p=>{const v=lost(x)+(x.caught?0:P);if(v)rp[p]=v});
  K.addScores(rp);x.room=null;K.H.reveal={rp,caught:x.caught};K.setPhase("result");if(x.caught)K.FX.confetti();
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host")return;const x=h.ext;if(!x||!x.endsAt||now()<x.startsAt)return;
  if(h.phase==="job"&&x.job)return J[x.job.id].tick(x,x.job);
  if(h.phase==="talk"&&x.st==="count"&&now()>=x.endsAt)nextJob();
}
function onAct(p){
  const x=X(),ph=K.H.phase;if(!x||!has(x.ids,p.pid))return;
  if(ph==="roles"){if(p.type==="ready"&&!x.ready[p.pid]){x.ready[p.pid]=1;K.FX.play("pop");push()}return}
  if(ph==="job"){if(p.tok===x.tok)J[x.job.id].act(x,x.job,p);return}
  if(ph==="talk"&&x.st==="pick"&&p.type==="pick"){
    if(p.who==null){if(x.picks[p.pid]){delete x.picks[p.pid];push()}return}
    const w=String(p.who);if(!has(x.ids,w)||w===p.pid)return;const had=x.picks[p.pid];x.picks[p.pid]=w;if(!had)K.FX.play("vote");push();
  }
}
/* ---------- computer players ---------- */
const TALK=["% was real quiet on that one.","I'm watching %. That's all I'm saying.","% said “oops” before anything happened.","Why is % smiling?","I did my part. Ask % about theirs."];
function cpu(pid){
  const x=X(),ph=K.H.phase;if(!x||!has(x.ids,pid))return null;const S=(k,a,b)=>K.cpu.soon(pid,k+x.n,a,b);
  if(ph==="roles")return !x.ready[pid]&&S("ready",2,6)?{type:"ready"}:null;
  if(ph==="job"){if(now()<x.startsAt)return null;const a=J[x.job.id].cpu(x,x.job,pid);return a?Object.assign({tok:x.tok},a):null}
  if(ph!=="talk"||x.st!=="pick"||x.picks[pid])return null;
  const g=x.guess||(x.guess={}),key=pid+"."+x.n,o=x.ids.filter(p=>p!==pid&&!(has(x.snakes,pid)&&has(x.snakes,p)));
  if(!g[key]){const t=x.log.filter(l=>l.names).reduce((a,l)=>a.filter(p=>has(l.names,p)),o),f=has(x.snakes,pid)||!t.length?o:t;g[key]=f[K.rnd(f.length)]}
  const me=K.H.roster.filter(r=>r.cpu).findIndex(r=>r.pid===pid);
  if(S("say",3+me*3,8+me*4)&&K.cpu.once(pid,"say"+x.n)&&me<3)K.cpu.say(pid,TALK[K.rnd(TALK.length)].replace("%",nm(g[key])));
  const ppl=K.cpu.humans(x.ids).filter(p=>has(Q.here(),p));
  return S("pick",ppl.length?6:12,ppl.length?14:20)&&(ppl.length<1||ppl.some(p=>x.picks[p]))?{type:"pick",who:g[key]}:null;
}

function pub(){
  const x=X();if(!x)return null;const ph=K.H.phase,end=ph==="result",j=x.job;
  return {ids:x.ids,room:x.room||null,of:x.list.length,n:x.n,round:K.H.round,tok:x.tok,st:x.st,ready:Object.keys(x.ready),startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),two:x.snakes.length>1,
    job:ph==="job"&&j?Object.assign({id:j.id,st:j.st},J[j.id].pub(x,j)):null,
    log:x.log.map(l=>({name:l.name,bars:l.bars,why:l.why,snake:l.snake,names:l.names})),in:Object.keys(x.picks),right:x.st==="count"?x.right:null,
    snakes:end?x.snakes:null,got:end?x.got:null,caught:end?x.caught:null};
}

/* ---------- the TV ---------- */
const barRow=(n,of)=>el("span",{class:"am-bars",role:"img","aria-label":n+" of "+of+" gold bars"},...Array.from({length:of},(_,i)=>el("i",{class:i<n?"on":""})));
function potBox(x){
  const box=el("div",{class:"panel am-pot"},el("h3",{text:"The pot"}));
  x.list.forEach((id,i)=>{const l=x.log[i];box.append(el("div",{class:"am-line"+(l?"":i===x.n?" on":" off")},el("span",{text:l||i===x.n?J[id].name:"Job "+(i+1)}),l?barRow(l.bars,2):el("small",{text:i===x.n?"Now":"2 bars"})))});
  return box;
}
function tracks(x,l,name){
  if(l.bars===2)return el("p",{class:"am-tracks clean",text:"No snake tracks. Clean work."});
  if(!l.snake)return el("p",{class:"am-tracks clean",text:"No snake tracks on this one. That was all y'all."});
  if(!l.names)return el("p",{class:"am-tracks",text:"Snake tracks! Somebody did that on purpose."});
  return el("div",{class:"am-tracks"},el("p",{text:"Snake tracks! "+(x.two||x.snakes&&x.snakes.length>1?"At least one Snake":"The Snake")+" is one of these:"}),el("div",{class:"am-sus"},...l.names.map(name)));
}
/* the screen is drawn again with every lock in, and the bars should only drop in once */
let shown="";
function renderHost(main,side){
  const h=K.H,x=X(),ph=h.phase;if(!x)return;const who=h.roster.filter(r=>has(x.ids,r.pid));
  if(ph==="roles"){
    main.append(el("p",{class:"eyebrow",text:"The night shift"}),el("p",{class:"big-msg",text:"Look at your phone. Are you the Snake?"}),
      el("p",{class:"sub",text:(x.snakes.length>1?"Two of you are Snakes. They mess":"One of you is the Snake. They mess")+" up the jobs on purpose. Everybody else fills the pot with gold, and works out who it is."}),
      el("div",{class:"panel"},el("h3",{text:"Seen their card · "+Object.keys(x.ready).length+" of "+x.ids.length}),K.chipsFor(who,r=>x.ready[r.pid])),
      el("button",{class:"btn-big",text:"Start the first job",onclick:nextJob}));
    side.append(potBox(x));return;
  }
  if(ph==="job"){
    const g=J[x.job.id],t=x.endsAt?el("div",{class:"timer",id:"amTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))}):null;
    main.append(el("p",{class:"eyebrow",text:"Job "+(x.n+1)+" of "+x.list.length+" · "+g.name}),el("p",{class:"big-msg am-do",text:g.line}));
    g.tv(x,x.job,el).forEach(e=>{if(e)main.append(e)});
    if(!(x.job.id==="drop"&&x.job.st==="count")&&!(x.job.id==="cases"&&x.job.st!=="pick"))side.append(el("div",{class:"panel am-clock"},t));
    side.append(potBox(x));return;
  }
  if(ph==="talk"){
    const l=x.log[x.n];
    main.append(el("p",{class:"eyebrow",text:"Job "+(x.n+1)+" of "+x.list.length+" · "+l.name}),el("div",{class:"am-sum"+(shown===K.H.round+"."+x.n?"":" new")},barRow(l.bars,2),el("p",{class:"reveal-line",text:l.why})),
      tracks(x,l,p=>Q.shot(p,"think","close",nm(p))));
    shown=K.H.round+"."+x.n;
    if(x.st==="count"){const c=crew(x).length;
      main.append(el("p",{class:"verdict "+(x.right?"win":"lose"),text:x.right?(x.right===c?"All of you have it right.":(num[x.right]||String(x.right)).replace(/^./,q=>q.toUpperCase())+" of you "+(x.right===1?"has":"have")+" it right."):"Nobody has it right."}),el("p",{class:"sub",text:"Next job coming up."}))}
    else main.append(el("p",{class:"big-msg",text:last(x)?"Last chance. Who's the Snake?":"Who's the Snake? Talk it out."}),
      el("div",{class:"panel"},el("h3",{text:"Locked in · "+Object.keys(x.picks).length+" of "+x.ids.length}),K.chipsFor(who,r=>x.picks[r.pid])),
      el("button",{class:"btn-chalk btn-small",text:last(x)?"Show the Snake now":"Move on now",onclick:closeTalk}));
    side.append(potBox(x));return;
  }
  if(ph==="result"){
    const two=x.snakes.length>1,names=Q.list(x.snakes.map(nm)),P=pot(x),c=crew(x);
    main.append(el("p",{class:"verdict "+(x.caught?"win":"lose"),text:x.caught?"You caught "+(two?"the Snakes!":"the Snake!"):names+" got away with it!"}),
      el("div",{class:"am-end"},el("div",{class:"am-who"},...x.snakes.map(p=>Q.shot(p,x.caught?"shock":"win","med",nm(p)))),
        el("div",{class:"panel am-deeds"},el("h3",{text:"What "+names+" did"}),...x.log.map(l=>el("div",null,el("b",{text:l.name}),...x.snakes.map(p=>el("p",{text:(two?nm(p)+": ":"")+(l.deeds[p]||"Nothing.")})))))),
      el("p",{class:"reveal-line",text:x.got.length?Q.list(x.got.map(nm))+" named "+(two?"a Snake":"the Snake")+" and got the pot: "+bars(P)+(x.got.length>1?" each":"")+", and one more for being right.":"Not one of you named "+(two?"a Snake.":"the Snake.")}));
    const first=c.filter(p=>x.hist.length>1&&x.hist.every(o=>has(x.snakes,o[p])));if(first.length)main.append(el("p",{class:"sub",text:Q.list(first.map(nm))+" had it right from the first job."}));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Name the Snake: +1 and every bar in the pot. The Snake: +1 for every bar you lost, and the whole pot too if fewer than half of you got it."}));
    side.append(potBox(x),sb);const ls=Q.lesson(ID);if(ls)side.append(ls);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
let peek=false,pick={k:"",who:null},key="";
const act=(t,d,quiet)=>{K.act(t,Object.assign({tok:K.P.state.ext.tok},d||{}));if(!quiet){K.FX.vibrate(15);setTimeout(()=>{if(K.P&&K.P.state&&K.P.state.game===ID)K.renderPlayer()},0)}};
function roleCard(c,x){
  const s=c.role==="snake";
  return el("div",{class:"am-card"+(s?" snake":"")},el("small",{text:"Your secret card"}),el("b",{text:s?"You're the Snake":"It ain't you"}),
    el("p",{text:s?"Mess up the jobs, and don't get caught. Every bar they lose is yours.":(x.two?"Two Snakes are":"The Snake is")+" somebody else here. Do the jobs right, and work out who."}),s&&c.mates.length?el("p",{text:"The other Snake: "+c.mates.join(", ")}):null);
}
/* the same button and the same small tip for everybody, so a look at somebody's phone says nothing */
function foot(c,x,tip){
  const box=el("div",{class:"am-foot"}),draw=()=>{box.textContent="";box.append(peek?el("div",{class:"am-peek"},el("b",{text:c.role==="snake"?"You're the Snake":"It ain't you"}),tip?el("span",{text:tip[c.role]}):null):"",el("button",{type:"button",class:"btn-chalk btn-small",text:peek?"Hide":"Peek at my card",onclick:()=>{peek=!peek;draw();if(peek)setTimeout(()=>{peek=false;if(box.isConnected)draw()},4000)}}))};
  draw();return box;
}
const keyOf=s=>{const x=s.ext;return [s.round,s.phase,x.n,x.tok,x.job&&x.job.st].join("|")};
/* a thumb that's down has to stay down: these screens are left alone until the step changes */
function live(v,s){const x=s.ext;if(x)A.sync(x);return !!(x&&x.job&&s.phase==="job"&&(x.job.id==="drop"||x.job.id==="boiler")&&v.querySelector(".am-rope,.am-push")&&(key===keyOf(s)||x.job.id==="drop"&&key.split("|").slice(0,3).join()===[s.round,s.phase,x.n].join()&&v.querySelector(".am-rope.on")))}
function renderPlayer(v,s){
  const x=s.ext,me=K.P.pid,ph=s.phase,rn=p=>K.rosterName(s,p);if(!x)return;A.sync(x);const fresh=key!==keyOf(s);key=keyOf(s);
  const big=t=>el("p",{class:"big-msg",text:t}),sub=t=>el("p",{class:"sub",text:t});
  if(!has(x.ids,me)){v.append(big("You're in on the next game."));return}
  const c=K.card();
  if(!c){v.append(K.cardErr()?el("div",{class:"panel"},el("p",{class:"status err",text:K.cardErr()}),el("button",{class:"btn-felt",text:"Try again",onclick:K.retryCard})):el("p",{class:"status on-felt",text:"Getting your card…"}));return}
  if(ph==="roles"){
    const ok=has(x.ready,me);
    if(ok)v.append(big("Keep it to yourself."),sub("The first job starts when everybody has looked."),foot(c,x));
    else{const rc=roleCard(c,x);if(fresh)rc.classList.add("new");v.append(rc,el("button",{class:"btn-big",text:"Got it. Hide my card",onclick:()=>{act("ready");K.FX.play("pop")}}))}
    return;
  }
  if(ph==="job"){
    const g=J[x.job.id];v.append(el("p",{class:"eyebrow",text:g.name}));
    g.phone(x,el,act,me).forEach(e=>{if(e)v.append(e)});v.append(foot(c,x,{crew:g.crew,snake:g.snake}));
    if(fresh&&["pick","fill","load","grab","run"].includes(x.job.st))K.FX.vibrate([60,50,60]);return;
  }
  if(ph==="talk"){
    const l=x.log[x.n],k=s.round+"."+x.n,end=x.n>=x.of-1;if(pick.k!==k)pick={k,who:null,sent:false};
    if(x.st==="count"){v.append(big(x.right?(x.right===1?"One person has":x.right+" people have")+" it right.":"Nobody has it right."),sub("The TV won't say who."),foot(c,x));return}
    if(pick.sent&&has(x.in,me)){v.append(big("Locked in: "+rn(pick.who)),sub(x.in.length<x.ids.length?"Waiting on "+(x.ids.length-x.in.length)+" more.":"That's everybody."),el("button",{class:"btn-chalk",text:"Change my mind",onclick:()=>{pick.sent=false;act("pick",{who:null})}}),foot(c,x));return}
    const g=el("div",{class:"vote-grid"});x.ids.filter(p=>p!==me).forEach(p=>g.append(el("button",{type:"button",text:rn(p),"aria-pressed":String(pick.who===p),onclick:()=>{pick.who=p;pick.sent=false;K.FX.play("tap");K.renderPlayer()}})));
    v.append(l.names?el("p",{class:"am-tracks small",text:"Snake tracks: "+l.names.map(rn).join(", ")}):"",big(end?"Last chance. Who's the Snake?":"Who's the Snake?"),sub(end?"This one counts.":"Talk it out first. Nobody sees your pick."),g);
    const b=el("button",{class:"btn-big",text:pick.who?"Lock in "+rn(pick.who):"Tap a name",onclick:()=>{pick.sent=true;act("pick",{who:pick.who});K.FX.play("vote")}});b.disabled=!pick.who;v.append(b,foot(c,x,{crew:"Work out who it is.",snake:"Pick somebody too, so nobody can tell."}));return;
  }
  const s1=c.role==="snake",got=has(x.got||[],me);
  v.append(el("p",{class:"verdict "+(s1?x.caught?"lose":"win":got?"win":"lose"),text:s1?x.caught?"They caught you!":"You got away with it!":got?"You knew it!":"It was "+Q.list((x.snakes||[]).map(rn))+"!"}),K.myScore(s));
}

/* ---------- cut scenes ---------- */
function cine(p,prev){
  const x=X();if(!x)return null;const c=l=>K.cineCast(l);
  if(p==="roles"){const f=Q.first(ID);return ["intro",{eyebrow:"The night shift",title:"Ain't Me",sub:x.snakes.length>1?"Two of you are Snakes.":"One of you is the Snake.",who:c(x.ids),sahab:"shock",where:f?["The Grand Meridian","A gold hotel in orbit, 2199"]:null,ms:f?5200:3000}]}
  if(p==="job"){const g=J[x.job.id];return ["act",{eyebrow:"Job "+(x.n+1)+" of "+x.list.length,title:g.name,sub:g.line,cue:"transition",ms:4300}]}
  if(p==="talk"){const l=x.log[x.n];return l.bars===2?["reward",{title:"Two bars!",sub:"Into the pot they go.",cue:"reward",ms:2200}]:["act",{title:l.bars?"One bar got away":"No gold at all",sub:l.snake?"And somebody left tracks.":"Who did that?",cue:"danger",ms:2400}]}
  if(p==="result")return ["reveal",{eyebrow:x.snakes.length>1?"The Snakes were…":"The Snake was…",title:Q.list(x.snakes.map(nm)),sub:x.caught?"And you saw right through it.":"Smiling the whole time.",who:c(x.snakes),mood:x.caught?"hit":"win",cue:x.caught?"caught":"gotaway",tone:x.caught?"caught":"gotaway"}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Ain't Me",min:3,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody gets a secret card on their phone, and one of you is the Snake."},
    rules:["You all work the night shift together. Every job can put two gold bars in the pot.","One of you is the Snake, and messes the jobs up on purpose. With nine people or more, there are two.","After each job, the TV says what went wrong, but not who did it. Talk, then lock in a name on your phone.","After the last job, everybody who named the Snake gets the pot. If fewer than half of you did, the Snake gets it too."]},
  defaults:{count:3,hard:0},
  levels:[
    {id:"first",name:"The Lobby",say:"Carry the bags, find the gold, and keep an eye on each other.",set:{list:"lift,cases,drop",hard:0}},
    {id:"kitchen",name:"The Kitchen",say:"Everybody's hungry, and nobody wrote anything down.",set:{list:"tray,boiler,cases",hard:0}},
    {id:"pipes",name:"The Basement",say:"It's hot down here. Somebody likes it that way.",set:{list:"boiler,lift,tray",hard:0}},
    {id:"ball",name:"The Ballroom",say:"That chandelier cost more than the ship.",set:{list:"drop,tray,lift",hard:1}},
    {id:"casino",name:"The Casino Floor",say:"Four suitcases tonight. Don't blink.",set:{list:"cases,boiler,drop",hard:1}},
    {id:"four",name:"The Long Hall",say:"Four jobs. Plenty of time to slip up.",set:{count:4,hard:1}},
    {id:"pool",name:"The Zero G Pool",say:"Nothing stays where you put it. Nobody does either.",set:{list:"boiler,drop,tray",hard:1}},
    {id:"vault",name:"The Vault",say:"Faster hands, longer lists.",set:{list:"cases,lift,tray",hard:2}},
    {id:"roof",name:"The Roof Garden",say:"Nice view. Watch who's behind you.",set:{list:"drop,boiler,lift",hard:2}},
    {id:"owner",name:"The Owner's Suite",say:"All five jobs. One of you has been waiting for this.",set:{count:5,hard:2}}
  ],
  hud:"own",
  won(){const x=X();return x&&K.H.phase==="result"?x.caught:null},
  startPhase:"roles",cardPhases:["roles","job","talk","result"],
  init(core){K=core;Q.init(core);J=A.make({K:core,Q,ids,snakes:()=>X().snakes,hard:()=>X().hard,arm,push,done,timer});setInterval(tick,100)},
  auto(ph){
    const x=X();if(!x)return null;
    if(ph==="roles")return {secs:40,all:K.allIn(x.ids,p=>x.ready[p]),wait:1200,label:"First job",go:nextJob};
    if(ph==="talk"&&x.st==="pick")return {all:K.allIn(x.ids,p=>x.picks[p]),wait:2500,label:last(x)?"Showing the Snake":"Counting",go:closeTalk};
    return null;
  },
  cfgRows,deal,pub,onAct,cpu,live,renderHost,renderPlayer,cine,
  scene(ph){const x=X()||K.P&&K.P.state&&K.P.state.ext;return {roles:["Secret cards","Ain't Me"],job:[x&&x.job&&J[x.job.id]?J[x.job.id].name:"The job","Ain't Me"],talk:["Who's the Snake?","Ain't Me"],result:["Checking out","Ain't Me"]}[ph]||null},
  music(ph){return ph==="talk"?["tense",.14]:ph==="result"?["party",.3]:ph==="job"?["lobby",.16]:["deal",.22]}
};
})();
