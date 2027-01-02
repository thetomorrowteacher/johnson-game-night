/* Don't Overthink It (id "think"): one puzzle a floor, all the way up the Stair Library, and every floor is harder than the last.
   The puzzles, and the matching of what people type, are in games/think-puzzles.js. Everybody answers every puzzle, in secret, on a phone.
   Everybody carries a lamp. A miss puts it out and drops a point in the pot. Two right in a row lights it again, once.
   From halfway up, each person can skip one puzzle and keep the lamp lit. Before the top, the people whose lamps are lit choose: three sure points, or a try at the pot.
   Phases: ask (answering), show (the answer and why), choice, ask and show once more for the top floor (x.top), result.
   The answer stays on the TV until it is shown: pub() sends the phones the question and the choices, nothing else. */
(function(){
"use strict";
const ID="think",Q=window.GN_KIT,T=window.GN_THINK,SHORT=[1,3,5,7,8,10],SURE=3,POT=5,POTMAX=20;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),has=(l,id)=>l.includes(id),ids=()=>K.H.roster.map(r=>r.pid);
const PZ=x=>T.BY[x.qs[x.n]],last=x=>x.n===x.qs.length-1,lit=x=>ids().filter(id=>x.lit[id]);
/* skips open on the floor after the middle one, and there is none on the top floor */
const skipFrom=x=>Math.ceil(x.qs.length/2),skipOpen=x=>x.n>=skipFrom(x)&&!last(x);
const canSkip=(x,id)=>skipOpen(x)&&!!x.lit[id]&&!x.used[id];

function cfgRows(box,c,set,segRow){
  box.append(segRow("Floors",[[6,"6"],[10,"10"]],c.floors,set("floors"),"Every floor is harder than the one before."));
  box.append(segRow("Time for each one",[[30,"30 s"],[45,"45 s"],[70,"70 s"]],c.secs,set("secs"),"It moves on as soon as everybody has answered."));
}

/* ---------- setting up ---------- */
function choose(f,want,seen){
  const all=T.LIST.filter(p=>p.f===f),fits=want==="pic"?all.filter(p=>p.pic):want?all.filter(p=>p.k===want):all,pool=fits.length?fits:all,fresh=pool.filter(p=>!has(seen,p.id));
  return K.shuffle(fresh.length?fresh:pool.length<4?all.filter(p=>!has(seen,p.id)).concat(pool):pool)[0].id;
}
async function deal(who){
  const c=K.cfg(ID),seen=K.H.thinkSeen=K.H.thinkSeen||[],qs=(c.floors===6?SHORT:[1,2,3,4,5,6,7,8,9,10]).map(f=>choose(f,c.kind,seen));
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(who.map(p=>[p,{ok:1}]))});
  seen.push(...qs);if(seen.length>80)seen.splice(0,seen.length-60);
  const all=v=>Object.fromEntries(who.map(p=>[p,v]));
  K.H.round=r.round;
  K.H.ext={qs,opts:qs.map(q=>{const p=T.BY[q];return Array.isArray(p.a)?p.keep||K.shuffle(p.a):null}),secs:c.secs||45,relight:c.relight!==0,n:-1,tok:0,lit:all(true),run:all(0),back:{},used:{},pts:all(0),far:all(-1),
    pot:POT,ans:{},draft:{},res:null,top:false,up:null,pick:{},climb:[],won:[],share:0,startsAt:0,endsAt:0};
  floor(3500);
}

/* ---------- one floor ---------- */
const push=()=>{K.broadcast();K.renderHost()};
const arm=(x,secs,wait)=>{x.tok++;x.startsAt=now()+(wait||0);x.endsAt=x.startsAt+secs*1000;x.lastSec=null};
function floor(wait){const x=X();x.n++;x.ans={};x.draft={};x.res=null;x.top=last(x);arm(x,Math.round(x.secs*(PZ(x).f>=8?1.5:1)),wait||(x.n===skipFrom(x)?2400:300));K.setPhase("ask")}
function drop(x,n){x.pot=Math.min(POTMAX,x.pot+(n||1))}
/* time is up, or everybody is in: light and put out the lamps, then show the answer */
function show(){
  const x=X(),p=PZ(x),give={};if(K.H.phase!=="ask"||x.res)return;x.res={};
  ids().forEach(id=>{
    /* chosen or half typed, but never locked in: it counts anyway */
    const a=x.ans[id]||(x.draft[id]!=null?{t:x.draft[id]}:null),r=x.res[id]={};
    if(a&&a.skip){r.skip=1;x.used[id]=1;drop(x);return}
    if(a)r.t=String(a.t);
    if(a&&T.ok(p,a.t)){
      r.ok=1;give[id]=1;x.pts[id]++;x.far[id]=x.n;x.run[id]++;
      if(!x.lit[id]&&x.relight&&!x.back[id]&&!x.top&&x.run[id]>=2){x.lit[id]=true;x.back[id]=1;r.back=1}
    }else{x.run[id]=0;if(x.lit[id]&&!x.top){x.lit[id]=false;r.out=1;drop(x)}}
  });
  K.addScores(give);
  if(x.top){x.won=x.climb.filter(id=>x.res[id]&&x.res[id].ok);x.share=x.won.length?Math.ceil(x.pot/x.won.length):0}
  const n=Object.keys(give).length;if(n){K.FX.play("accept");if(x.top?x.won.length:n===ids().length)K.FX.confetti()}else K.FX.play("buzzer");
  K.setPhase("show");
}
function next(){
  const x=X();if(K.H.phase!=="show")return;
  if(x.top)return finish();
  if(x.n<x.qs.length-2)return floor();
  /* the last stairs: the lit ones, or whoever got furthest when every lamp is out */
  const l=lit(x),best=Math.max(...ids().map(id=>x.far[id]));x.dark=!l.length;
  x.up=l.length?l:ids().filter(id=>x.far[id]===best);x.pick={};arm(x,20,2600);K.setPhase("choice");
}
function climb(){
  const x=X();if(K.H.phase!=="choice")return;
  x.up.forEach(id=>{if(x.pick[id]==null)x.pick[id]=0});x.climb=x.up.filter(id=>x.pick[id]);floor(2400);
}
function finish(){
  const x=X(),rp={};if(K.H.phase!=="show"||!x.top)return;
  (x.up||[]).forEach(id=>{if(x.pick[id]===0)rp[id]=SURE});x.won.forEach(id=>{rp[id]=x.share});
  Object.entries(rp).forEach(([id,n])=>{x.pts[id]+=n});
  K.addScores(rp);K.H.reveal={rp,win:x.won};K.setPhase("result");
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host"||!has(["ask","choice"],h.phase))return;
  const x=h.ext;if(!x||!x.endsAt||now()<x.startsAt)return;
  const left=Q.tvClock("tkTimer",x,5),on=Q.here();
  if(h.phase==="ask"){if(left<=0||on.every(id=>x.ans[id]))show();return}
  if(left<=0||on.filter(id=>has(x.up,id)).every(id=>x.pick[id]!=null)&&x.up.some(id=>x.pick[id]!=null))climb();
}

/* ---------- what the phones send ---------- */
function onAct(p){
  const x=X(),id=p.pid,ph=K.H.phase;if(!x||p.tok!==x.tok)return;
  if(ph==="choice"){if(p.type==="go"&&has(x.up,id)&&x.pick[id]==null){x.pick[id]=p.yes?1:0;K.FX.play("vote");push()}return}
  if(ph!=="ask"||x.ans[id]||x.res)return;
  if(p.type==="skip"){if(!canSkip(x,id))return;x.ans[id]={skip:1}}
  else{
    const t=String(p.t==null?"":p.t).trim().slice(0,40);
    if(p.type==="draft"){if(t)x.draft[id]=t;else delete x.draft[id];return}
    if(p.type!=="lock"||!t)return;x.ans[id]={t};
  }
  K.FX.play("vote");push();
}

/* ---------- computer players ---------- */
function cpu(pid){
  const x=X();if(!x||now()<x.startsAt)return null;const ph=K.H.phase,sk=K.cpu.skill==null?.6:K.cpu.skill,tok=x.tok;
  if(ph==="choice")return has(x.up,pid)&&x.pick[pid]==null&&K.cpu.soon(pid,"go"+tok,3,7)?{type:"go",tok,yes:Math.random()<.5?1:0}:null;
  if(ph!=="ask"||x.ans[pid]||!K.cpu.soon(pid,"a"+tok,6,Math.min(20,x.secs*.5)))return null;
  const p=PZ(x),chance=Math.max(.08,Math.min(.97,1.04-.085*p.f+(sk-.6)*.6)),good=Math.random()<chance;
  if(!good&&canSkip(x,pid)&&Math.random()<.5)return {type:"skip",tok};
  if(good)return {type:"lock",tok,t:T.right(p)};
  return {type:"lock",tok,t:Array.isArray(p.a)?p.a[1+K.rnd(p.a.length-1)]:typeof p.a==="number"?String(p.a+1+K.rnd(3)):"?"};
}

function pub(){
  const x=X();if(!x||!x.qs||x.n<0)return null;const ph=K.H.phase,p=PZ(x),open=!!x.res;
  return {n:x.n,of:x.qs.length,f:p.f,q:p.q,id:p.pic?p.id:null,type:T.type(p),opts:x.opts[x.n],tok:x.tok,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),lit:x.lit,back:x.back,run:x.run,relight:x.relight,used:x.used,skip:skipOpen(x),pts:x.pts,pot:x.pot,
    in:Object.keys(x.ans),top:x.top,right:open?T.right(p):null,why:open?p.why:null,res:open?x.res:null,up:x.up,dark:!!x.dark,chose:Object.keys(x.pick),pick:ph==="choice"?null:x.pick,climb:x.climb,won:open&&x.top?x.won:[],share:open&&x.top?x.share:0};
}

/* ---------- the TV ---------- */
const el=(...a)=>K.el(...a),nm=id=>K.nameOf(id),AB="ABCD";
const FLAME='<svg viewBox="0 0 40 46" aria-hidden="true"><path class="fl" d="M20 2C27 11 29 16 29 21A9 9 0 0 1 11 21C11 16 15 11 20 2Z" fill="#ffb52e" stroke="#7a3d00" stroke-width="2.5"/><path class="fl" d="M20 13C23 17 24 19 24 22A4 4 0 0 1 16 22C16 19 18 17 20 13Z" fill="#fff3b8"/><path d="M3 31Q20 37 37 29Q35 43 21 43Q6 43 3 31Z" fill="#b8742e" stroke="#4a2608" stroke-width="3" stroke-linejoin="round"/></svg>';
function lamp(on,c){const e=el("span",{class:"tk-lamp"+(on?" on":"")+(c||""),role:"img","aria-label":on?"Lamp lit":"Lamp out"});e.innerHTML=FLAME;return e}
function art(id){const e=el("div",{class:"tk-pic"});e.innerHTML=T.pic(id);return e}
const floorName=x=>x.top?"The top floor":"Floor "+(x.n+1)+" of "+x.qs.length;
/* a wide drawing goes above the question, a square one beside it */
const wide=id=>{const b=/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(T.pic(id));return !!b&&b[1]/b[2]>1.9};
function card(x){
  const p=PZ(x),o=x.opts[x.n],r=x.res?T.right(p):null,long=p.q.length>150?" long":"";
  const words=el("div",{class:"tk-words"},el("p",{class:"tk-q"+long,text:p.q}));
  if(o)words.append(el("div",{class:"tk-opts"+(o.some(t=>t.length>13)?" wide":o.every(t=>t.length<3)?" line":"")},...o.map((t,i)=>el("div",{class:r==null?"":t===r?"yes":"off"},el("i",{text:p.keep?"":AB[i]}),el("span",{text:t})))));
  else words.append(el("p",{class:"tk-blank"+(r==null?"":" yes"),text:r==null?T.type(p)==="num"?"Type a number on your phone":"Type your answer on your phone":r}));
  if(r!=null){const why=el("p",{class:"tk-why",text:p.why});if(o)words.append(why);else words.append(el("div",{class:"tk-ans"},words.lastChild,why))}
  return el("div",{class:"tk-card"+(p.pic?wide(p.id)?" has-wide":" has-pic":"")+(r==null?"":" open")},p.pic?art(p.id):null,words);
}
function people(x){
  const ph=K.H.phase,l=K.H.roster,box=el("div",{class:"tk-crew"+(l.length>6?l.length>12?" tiny":" small":"")});
  l.forEach(r=>{const id=r.pid,a=ph==="show"&&x.res&&x.res[id],done=ph==="ask"?!!x.ans[id]:ph==="choice"?x.pick[id]!=null:false,
    mood=a?a.ok?"win":a.skip?"idle":"lose":done?"point":"think",tag=a?a.skip?"Skipped":a.ok?a.back?"Lit again!":"+1":a.out?"Lamp out":"Missed it":done?"Locked in":"";
    box.append(el("figure",{class:"tk-p"+(x.lit[id]?" lit":"")+(a?a.ok?" good":a.skip?"":" bad":done?" done":"")},K.pic(id,mood,"")||"",lamp(x.lit[id],a&&a.out?" puff":a&&a.back?" flare":""),el("figcaption",null,el("b",{text:nm(id)}),el("small",{text:tag||"\u00a0"}))))});
  return box;
}
function tower(x){
  const n=x.qs.length,t=el("ol",{class:"tk-tower","aria-label":x.top?"At the top floor":"On floor "+(x.n+1)+" of "+n});
  for(let i=n-1;i>=0;i--)t.append(el("li",{class:i===x.n?"at":i<x.n?"been":"","aria-hidden":"true"},i===n-1?lamp(x.n===i&&x.won.length>0," big"):el("span",{text:String(i+1)})));
  return t;
}
const side=(s,x)=>s.append(el("div",{class:"tk-side"},tower(x),el("div",{class:"panel tk-pot"},el("span",{text:"In the pot"}),el("b",{text:String(x.pot)}),el("small",{text:lit(x).length+" of "+ids().length+" lamps lit"}))));
const timer=x=>el("div",{class:"timer",id:"tkTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))});
function renderHost(main,sd){
  const x=X(),ph=K.H.phase;if(!x||!x.qs||x.n<0)return;
  if(ph==="ask"||ph==="show"){
    const all=ids().length,g=x.res?ids().filter(id=>x.res[id].ok).length:0;
    main.append(el("div",{class:"tk-head"},el("p",{class:"eyebrow",text:floorName(x)}),
      ph==="ask"?timer(x):el("p",{class:"tk-count",text:g===all?all===1?"Got it!":"Everybody got it!":g?g+" of "+all+" got it":"Nobody got that one"}),
      ph==="show"?el("button",{class:"btn-big",text:x.top?"See who won":x.n>=x.qs.length-2?"To the last stairs":"Next floor",onclick:next}):null),card(x),people(x));
    side(sd,x);return;
  }
  if(ph==="choice"){
    main.append(el("div",{class:"tk-head"},el("p",{class:"eyebrow",text:"The last stairs"}),timer(x)),
      el("p",{class:"big-msg",text:Q.list(x.up.slice(0,4).map(nm).concat(x.up.length>4?[(x.up.length-4)+" more"]:[]))+(x.up.length>1?" have a choice":" has a choice")}),
      el("div",{class:"tk-two"},el("div",null,el("b",{text:"Take "+SURE}),el("span",{text:SURE+" sure points, and you're done."})),el("div",{class:"hot"},el("b",{text:"Go for the pot"}),el("span",{text:x.pot+" points, shared by everybody who gets the top one right. Miss it and you get nothing."}))),
      x.dark?el("p",{class:"so-note",text:"Every lamp is out, so whoever got the furthest goes up."}):x.up.length<ids().length?el("p",{class:"so-note",text:"Everybody else can still play the top one for a point."}):"",people(x));
    side(sd,x);return;
  }
  if(ph==="result"){
    const w=x.won,sure=(x.up||[]).filter(id=>x.pick[id]===0);
    main.append(el("p",{class:"verdict "+(w.length?"win":"lose"),text:w.length?Q.list(w.map(nm))+" lit the big lamp!":"The top floor keeps its secret"}),
      el("p",{class:"reveal-line",text:(w.length?w.length>1?"They split the pot: "+x.share+" points each.":"That's the whole pot: "+x.share+" points.":x.climb.length?"Nobody who went for the pot got it.":"Nobody went for the pot.")+(sure.length?" "+Q.list(sure.map(nm))+" took the "+SURE+" sure points.":"")}),
      el("div",{class:"tk-crew"+(K.H.roster.length>6?" small":"")},...K.H.roster.slice().sort((a,b)=>x.pts[b.pid]-x.pts[a.pid]).slice(0,10).map(r=>el("figure",{class:"tk-p"+(has(w,r.pid)?" good":"")},K.pic(r.pid,has(w,r.pid)?"win":"idle","")||"",el("figcaption",null,el("b",{text:nm(r.pid)}),el("small",{text:"+"+x.pts[r.pid]+" this round"}))))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 for every right answer. At the top: +"+SURE+" for the sure points, or a share of the pot."}));
    sd.append(sb);const l=Q.lesson(ID);if(l)sd.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
function clockOf(x){
  const t=el("div",{class:"timer"}),upd=()=>{const l=(x.endsAt-Math.max(Q.tvNow(x),x.startsAt))/1000;t.textContent=K.fmt(Math.max(0,l));t.classList.toggle("hurry",l>0&&l<=5)};upd();
  const iv=setInterval(()=>{if(!t.isConnected)return clearInterval(iv);upd()},300);return t;
}
let key="",mine={k:"",t:""},wait=0;
const keyOf=s=>[s.round,s.phase,s.ext.tok,has(s.ext.in,K.P.pid)].join("|");
const send=(t,d)=>K.act(t,Object.assign({tok:K.P.state.ext.tok},d||{}));
/* tell the TV what is chosen so far, so it counts when the time runs out */
const draft=t=>{mine.t=t;clearTimeout(wait);wait=setTimeout(()=>{if(K.P&&K.P.state&&K.P.state.ext&&K.P.state.phase==="ask")send("draft",{t})},250)};
const waiting=x=>el("p",{class:"sub",id:"tkIn",text:x.in.length+" locked in so far"});
/* somebody else locked in: leave the choice or the half typed answer alone */
function live(v,s){
  const x=s.ext;if(!x||s.phase!=="ask"||key!==keyOf(s)||!v.querySelector(".tk-phone"))return false;
  const c=v.querySelector(".so-top .timer"),i=document.getElementById("tkIn");if(c)c.replaceWith(clockOf(x));if(i)i.replaceWith(waiting(x));return true;
}
function renderPlayer(v,s){
  const x=s.ext,me=K.P.pid,ph=s.phase,rn=id=>K.rosterName(s,id);if(!x||x.n==null)return;
  const fresh=key!==keyOf(s),k=s.round+"."+x.tok;key=keyOf(s);if(mine.k!==k)mine={k,t:""};
  const big=t=>el("p",{class:"big-msg",text:t}),sub=t=>el("p",{class:"sub",text:t}),buzz=()=>{if(fresh)K.FX.vibrate([70,50,70])};
  if(x.lit[me]==null){v.append(big("You're in on the next game."));return}
  v.append(el("div",{class:"tk-me"},lamp(x.lit[me]),el("span",{text:x.lit[me]?"Your lamp is lit":x.relight&&!x.back[me]&&!x.top?x.run[me]===1?"One more right lights your lamp":"Two right in a row lights your lamp":"Your lamp is out. Right answers still score"}),el("b",{text:"+"+x.pts[me]})));
  if(ph==="ask"){
    if(has(x.in,me)){v.append(el("div",{class:"tk-phone"},big(mine.skip?"You skipped this one":"Locked in!"),mine.t&&!mine.skip?el("p",{class:"tk-mine",text:mine.t}):null,sub(mine.skip?"Your lamp stays lit.":"No talking yet."),waiting(x)));return}
    buzz();
    const box=el("div",{class:"tk-phone"}),go=el("button",{type:"button",class:"btn-big",text:"Lock it in"}),lock=()=>{const t=mine.t.trim();if(!t)return;clearTimeout(wait);send("lock",{t});K.FX.play("vote");K.FX.vibrate(20);go.disabled=true;setTimeout(()=>{if(go.isConnected)go.disabled=false},1500)};
    go.onclick=lock;go.disabled=!mine.t;
    box.append(el("div",{class:"so-top phone"},el("b",{class:"tk-fl",text:x.top?"The top floor":"Floor "+(x.n+1)+" of "+x.of}),clockOf(x)),el("p",{class:"tk-ask"+(x.q.length>150?" long":""),text:x.q}));
    if(x.id)box.append(art(x.id));
    if(x.opts)box.append(el("div",{class:"tk-tap"+(x.opts.every(t=>t.length<12)?" two":"")},...x.opts.map(t=>el("button",{type:"button",class:"btn-chalk"+(mine.t===t?" on":""),"aria-pressed":String(mine.t===t),text:t,onclick:e=>{draft(t);go.disabled=false;K.FX.play("tap");K.FX.vibrate(12);box.querySelectorAll(".tk-tap button").forEach(b=>{const on=b===e.currentTarget;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))})}}))),go);
    else{
      const num=x.type==="num",inp=el("input",{type:"text",id:"tkInput",maxlength:num?"7":"20",inputmode:num?"numeric":"text",autocomplete:"off",autocorrect:"off",spellcheck:"false",enterkeyhint:"send","aria-label":num?"Your number":"Your answer",placeholder:num?"Your number":"Your answer"});
      inp.value=mine.t;inp.addEventListener("input",()=>{if(num)inp.value=inp.value.replace(/[^\d]/g,"");draft(inp.value);go.disabled=!inp.value.trim()});
      go.type="submit";go.onclick=null;box.append(el("form",{class:"tk-form",onsubmit:e=>{e.preventDefault();if(go.disabled)return;inp.blur();lock()}},inp,go));
    }
    if(x.skip&&x.lit[me]&&!x.used[me])box.append(el("button",{type:"button",class:"btn-chalk btn-small",text:"Use my one skip",onclick:()=>{clearTimeout(wait);mine.skip=1;send("skip");K.FX.play("swoosh")}}));
    box.append(waiting(x));v.append(box);return;
  }
  if(ph==="show"){
    const a=x.res[me]||{},up=x.top&&has(x.climb,me);if(fresh)K.FX.vibrate(a.ok?[30,40,30,40,90]:[160]);
    v.append(el("p",{class:"verdict "+(a.ok?"win":"lose"),text:a.skip?"Skipped":a.ok?up?"You lit the big lamp!":a.back?"Right! Your lamp is lit again":"You got it!":a.t?"Not this time":"Out of time"}),
      el("div",{class:"tk-told"},el("small",{text:"The answer"}),el("b",{text:x.right}),el("p",{text:x.why}),!a.ok&&a.t?el("small",{text:"You said "+a.t}):null));
    if(a.out)v.append(sub("Your lamp went out. You still play every floor."));if(up)v.append(sub(a.ok?"Your share of the pot is "+x.share+" points.":"The pot stays up there."));return;
  }
  if(ph==="choice"){
    if(has(x.up,me)&&!has(x.chose,me)){buzz();
      v.append(el("div",{class:"so-top phone"},el("b",{class:"tk-fl",text:"The last stairs"}),clockOf(x)),big("What will you do?"),el("button",{type:"button",class:"btn-big",text:"Go for the pot: "+x.pot,onclick:()=>{send("go",{yes:1});K.FX.vibrate(20)}}),el("button",{type:"button",class:"btn-chalk",text:"Take "+SURE+" sure points",onclick:()=>{send("go",{yes:0});K.FX.vibrate(20)}}),
        sub("The pot is shared by everybody who gets the top one right. Miss it and you get nothing from it."));return}
    v.append(big(has(x.up,me)?"Locked in. Don't tell.":Q.list(x.up.slice(0,3).map(rn).concat(x.up.length>3?["the others"]:[]))+(x.up.length>1?" are":" is")+" choosing"),sub("Everybody plays the top one. It's worth a point."));return;
  }
  const w=has(x.won,me);
  v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You lit the big lamp!":x.won.length?Q.list(x.won.map(rn))+" lit the big lamp":"Nobody lit the big lamp"}),el("p",{class:"reveal-line",text:"You made "+x.pts[me]+(x.pts[me]===1?" point":" points")+" on the way up."}),K.myScore(s));
}

/* ---------- cut scenes: the first floor, the skip, the last stairs, the top and the end. The other floors just begin. ---------- */
function cine(p){
  const x=X();if(!x||!x.qs||x.n<0)return null;const c=l=>K.cineCast(l).slice(0,5);
  if(p==="ask"&&x.n===0)return ["intro",{eyebrow:"The Stair Library",title:"Don't Overthink It",sub:"One puzzle a floor, all the way to the big lamp.",who:K.cineCast(ids()),sahab:"point",ms:3300}];
  if(p==="ask"&&x.top)return ["act",{eyebrow:x.climb.length?x.pot+" points in the pot":"For a point, and for the story",title:"The top floor",sub:x.climb.length?Q.list(c(x.climb).map(a=>a.name))+" went for it":"Nobody went for the pot",who:c(x.climb),mood:"think",cue:"danger",ms:2300}];
  if(p==="ask"&&x.n===skipFrom(x)&&lit(x).some(id=>!x.used[id]))return ["act",{eyebrow:"Halfway up",title:"You can skip one",sub:"Just one, and your lamp stays lit.",who:c(lit(x)),mood:"point",cue:"transition",ms:2300}];
  if(p==="choice")return ["act",{eyebrow:x.dark?"Every lamp is out":x.up.length+(x.up.length>1?" lamps":" lamp")+" still lit",title:"The last stairs",who:c(x.up),mood:"think",cue:"transition",ms:2500}];
  if(p==="result")return x.won.length?["win",{eyebrow:"All the way up",title:Q.list(x.won.slice(0,3).map(nm))+" lit the big lamp",who:c(x.won),sahab:"win"}]:["lose",{eyebrow:"So close",title:"The lamp stays dark tonight",sub:"The stairs will still be here.",who:c(ids())}];
  return null;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Don't Overthink It",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everyone joins on their phone and answers in secret."},
    rules:["Every floor is one puzzle, and every floor is harder. Everybody answers in secret.","Get it right for a point. Miss it and your lamp goes out, but you keep playing. Two right in a row lights it again, once.","From halfway up you can skip one puzzle and keep your lamp lit.","Before the top, if your lamp is lit, take three sure points or go for the pot."]},
  defaults:{floors:10,secs:45},
  levels:[
    {id:"short",name:"The Short Stairs",say:"Six floors. Good for a school night",set:{floors:6}},
    {id:"tower",name:"The Whole Tower",say:"All ten floors, a bit of everything",set:{floors:10}},
    {id:"pics",name:"Look Again",say:"Six floors, all with something to look at",set:{floors:6,kind:"pic"}},
    {id:"words",name:"Word for Word",say:"Ten floors of letters and words",set:{floors:10,kind:"w"}},
    {id:"numbers",name:"It Adds Up",say:"Ten floors of numbers",set:{floors:10,kind:"n"}},
    {id:"fast",name:"First Thought",say:"Ten floors, 25 seconds each",set:{floors:10,secs:25}},
    {id:"once",name:"One Lamp",say:"Ten floors, and a lamp that goes out stays out",set:{floors:10,relight:0}}
  ],
  hud:"own",tour:{set:{floors:6},own:true},
  won(){return null},
  startPhase:"ask",cardPhases:[],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  auto(ph){const x=X();return x&&ph==="show"?{secs:Math.min(14,Math.round(8+PZ(x).why.length/22)),label:x.top?"Who won":x.n>=x.qs.length-2?"The last stairs":"Next floor",next:"Next",go:next}:null},
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){if(!x)return;x.lit[pid]=!x.relight||x.n<1;x.run[pid]=0;x.pts[pid]=0;x.far[pid]=-1;if(x.res)x.res[pid]={}},
  cfgRows,deal,pub,onAct,cpu,live,renderHost,renderPlayer,cine,
  scene(ph){return ph==="result"?["The big lamp","Don't Overthink It"]:ph==="choice"?["The last stairs","Don't Overthink It"]:null},
  music(ph){const x=X()||K.P&&K.P.state&&K.P.state.ext;return ph==="result"?["party",.28]:ph==="choice"||x&&x.top?["tense",.18]:["lobby",.12]}
};
})();
