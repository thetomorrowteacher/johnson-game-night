/* Cut It Out! (id "cake"): five things in glass cases on the TV, and one of them is cake. Every round one player is the Baker. Their phone says which
   one is the cake (it comes from the server, like the Psychic's spot in Vibe Check), and they try to send everybody to the wrong case.
   Everybody else gets one close look on their own phone, then locks in a number. Then the knife comes out.
   The things, the rooms and the scoring are in games/cake-things.js. tools/cake-check.js checks them. */
(function(){
"use strict";
const ID="cake",Q=window.GN_KIT,C=window.GN_CAKETHINGS,T=C.THING,SEEN="flaudjer:cake:seen";
const LOOK=4500,CLANG=1300,SLICE=3500,DONE=4500,TRICK=5000,GOLD=15000;
const TRICKS=[["smoke","Smoke","Nobody sees a thing for 5 seconds"],["lights","Lights out","The whole TV goes dark for 5 seconds"],["shake","Shake it","Everything rattles for 5 seconds"]];
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),room=x=>C.ROOM[x.room]||C.ROOMS[0];
const src=(o,v)=>"games/art/cake/"+o+"-"+v+".webp?v=1";
const kept={};function fetchPics(l){l.forEach(u=>{if(!kept[u]){kept[u]=new Image();kept[u].src=u}})}
const push=()=>{K.broadcast();K.renderHost()};
const title=x=>room(x).mod==="mixed"?"Lost and Found":T[x.cases[0].o].name;

/* ---------- a game ---------- */
function cfgRows(box,c,set,segRow){
  box.append(segRow("Time to look",[[40,"40 sec"],[25,"25 sec"],[15,"15 sec"]],c.secs,set("secs")));
  GN_LIVES.row(box,c,set,segRow,"Picking the wrong case costs one. If nobody is fooled, the Baker loses one.");
}
const seen=()=>{try{return JSON.parse(localStorage.getItem(SEEN))||[]}catch(e){return []}};
async function deal(ids){
  const c=K.cfg(ID),h=C.ROOM[c.room]?c.room:"front",n=Number(c.rounds)||5,x={room:h,secs:Number(c.secs)||25,ids:ids.slice(),order:K.shuffle(ids.slice()),idx:-1,rounds:n,score:{},done:[],turn:-1,looks:1+Math.min(1,Q.perk("cake-look"))};
  ids.forEach(id=>x.score[id]=0);if(GN_LIVES.on(c))x.ch=GN_LIVES.make(ids.map(id=>({id,name:K.nameOf(id)})),Q.full());
  const old=seen(),l=C.choose(Math.min(n,15),old,Math.random);x.things=l;try{localStorage.setItem(SEEN,JSON.stringify(old.filter(o=>!l.includes(o)).concat(l)))}catch(e){}
  await round(x);K.H.ext=x;
}
/* The next Baker is the next person in line who is still here. */
async function round(x){
  const on=Q.here(),n=x.order.length;let t=x.turn;do{t++}while(!on.includes(x.order[t%n])&&t<x.turn+n);
  const i=x.idx+1,thing=x.things[i%x.things.length],l=room(x).mod==="mixed"?[thing].concat(C.mix(Object.keys(T).filter(o=>o!==thing),Math.random).slice(0,4)):[thing];
  const s=C.setup(l,Math.random),baker=x.order[t%n],cards={};x.ids.forEach(id=>cards[id]=id===baker?{role:"baker",n:s.fake}:{role:"guest"});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const show=i?3000:5200;
  Object.assign(x,{idx:i,turn:t,baker,cases:s.cases,fake:s.fake,guess:{},first:[],peek:{},claim:null,trick:null,res:null,cutAt:0,settled:false,beat:0,show,startsAt:now()+show,endsAt:now()+show+x.secs*1000*(1+.1*Q.perk("clock")),allAt:0,lastSec:null});
  fetchPics(s.cases.map(c=>src(c.o,c.v)).concat(src(s.cases[s.fake].o,6)));
}
const guests=x=>x.ids.filter(id=>id!==x.baker);
const waitingOn=x=>{const on=Q.here();return guests(x).filter(id=>on.includes(id)&&x.guess[id]==null)};
function onAct(p){
  const x=X(),id=p.pid,ph=K.H.phase;if(!x||!x.ids.includes(id)||p.idx!==x.idx)return;const t=now(),n=Number(p.n);
  if(ph==="gold"){if(p.type==="gold"&&x.champs.includes(id)&&x.picks[id]==null&&(n===0||n===1)){x.picks[id]=n;K.FX.play("vote");push()}return}
  if(ph!=="look"||t<x.startsAt)return;const ok=Number.isInteger(n)&&n>=0&&n<5;
  if(id===x.baker){
    if(p.type==="claim"&&ok&&(!x.claim||t-x.claim.at>4000)){x.claim={n,at:t,t:C.CLAIMS[(x.idx+(x.said=(x.said||0)+1))%C.CLAIMS.length].replace("#",n+1)};K.FX.play("pop");return push()}
    if(p.type==="trick"&&!x.trick&&TRICKS.some(k=>k[0]===p.k)){x.trick={k:p.k,at:t};Q.rec({smoke:"steam",lights:"powerdown",shake:"dragon-rumble"}[p.k],{vol:.4,len:3},"whoosh");return push()}
    return;
  }
  if(p.type==="peek"&&ok){const l=x.peek[id]=x.peek[id]||[];if(l.length>=x.looks||x.guess[id]!=null)return;l.push({n,at:t});K.FX.play("tap");return push()}
  if(p.type==="guess"&&ok&&x.guess[id]==null){x.guess[id]=n;x.first.push(id);K.FX.play("vote");return push()}
}
function cut(){
  const x=X();if(K.H.phase!=="look")return;const on=Q.here(),g={};guests(x).forEach(id=>{if(x.guess[id]!=null||on.includes(id))g[id]=x.guess[id]==null?null:x.guess[id]});
  x.all=g;x.res=C.score(g,x.fake,x.first,on.includes(x.baker)?x.baker:null);x.hit=C.decoy(g,x.fake);x.cutAt=now();K.FX.play("drum",.8);K.setPhase("cut");
}
/* points and chances wait until the cake has been cut, so nothing on the TV gives it away early */
function settle(x){
  if(x.settled)return;x.settled=true;x.ids.forEach(id=>x.score[id]+=x.res.pts[id]||0);K.addScores(x.res.pts);if(x.ch)GN_LIVES.lose(x.ch,x.res.lose);
  x.done.push({o:x.cases[x.fake].o,right:x.res.right.length,of:Object.keys(x.all).length,baker:x.baker});push();
}
const last=x=>x.ch&&GN_LIVES.out(x.ch).length>0||x.idx+1>=x.rounds;
async function next(){
  const x=X();if(!x||K.H.phase!=="cut"||x.busy)return;settle(x);
  if(last(x)){
    const most=x.ch?Math.max(...x.ch.u.map(u=>u.h)):0,l=x.ids.filter(id=>!x.ch||GN_LIVES.left(x.ch,id)===most),best=Math.max(...l.map(id=>x.score[id]));
    x.champs=l.filter(id=>x.score[id]===best);x.picks={};x.goldFake=K.rnd(2);x.goldReal=1+K.rnd(4);x.startsAt=now()+3200;x.endsAt=x.startsAt+GOLD;x.lastSec=null;
    fetchPics([src("gold",5),src("gold",6),src("gold",x.goldReal)]);return K.setPhase("gold");
  }
  x.busy=true;K.renderHost();
  try{await round(x);K.H.err="";x.busy=false;K.setPhase("look")}catch(e){K.H.err=e.message}finally{x.busy=false;K.renderHost()}
}
function finish(){
  const x=X();if(K.H.phase!=="gold")return;const rp={};x.rich=x.champs.filter(id=>x.picks[id]===1-x.goldFake);x.rich.forEach(id=>rp[id]=2);
  if(x.rich.length&&x.champs.length>1)x.champs=x.rich.slice();   // the gold settles a tie
  K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host")return;const x=h.ext;if(!x||!x.cases)return;const t=now();
  if(h.phase==="look"){
    /* the opening scene covers the cases, so the clock waits for it */
    if(!x.idx&&window.GN_CINE&&GN_CINE.playing()&&!x.first.length){const d=t+2600-x.startsAt;if(d>1400){x.startsAt+=d;x.endsAt+=d;push()}return}
    if(t<x.startsAt)return;const l=Q.tvClock("ckClock",x,5),all=!waitingOn(x).length;
    if(all){if(!x.allAt)x.allAt=t}else x.allAt=0;if(l<=0||x.allAt&&t-x.allAt>1100)cut();return;
  }
  if(h.phase==="cut"){
    const a=t-x.cutAt;
    if(x.beat<1&&a>=CLANG){x.beat=1;if(x.hit!=null){Q.rec("sword",{vol:.5},"reject");Q.rec("crowd-ohhh",{vol:.35,delay:.25},"lose")}}
    if(x.beat<2&&a>=SLICE){x.beat=2;const w=x.res.right.length;Q.rec("sword-slash",{vol:.45},"swoosh");Q.rec(w?"crowd-laugh-clap":"crowd-gasp",{vol:.4,delay:.3},w?"win":"lose");if(w)K.FX.confetti(70)}
    if(a>=DONE)settle(x);return;
  }
  if(h.phase==="gold"&&t>=x.startsAt){const l=Q.tvClock("ckClock",x,5),on=Q.here();if(l<=0||x.champs.every(id=>x.picks[id]!=null||!on.includes(id)))finish()}
}
/* Computer players have decent eyes, not X-ray ones: a good one is right about two times in three. */
function cpu(pid){
  const x=X();if(!x||!x.cases)return null;const ph=K.H.phase,k=x.idx,sk=K.cpu.skill==null?.5:K.cpu.skill,t=now();
  if(ph==="gold"&&t>x.startsAt&&x.champs.includes(pid)&&x.picks[pid]==null&&K.cpu.soon(pid,"gold",3,7))return {type:"gold",idx:x.idx,n:Math.random()<.5+.2*sk?1-x.goldFake:x.goldFake};
  if(ph!=="look"||t<x.startsAt)return null;
  if(pid===x.baker){
    if(!x.claim&&K.cpu.soon(pid,"c"+k,2.5,6)){let n=K.rnd(5);if(n===x.fake&&Math.random()<.8)n=(n+1+K.rnd(4))%5;return {type:"claim",idx:k,n}}
    if(!x.trick&&K.cpu.soon(pid,"t"+k,5,14))return {type:"trick",idx:k,k:TRICKS[K.rnd(3)][0]};return null;
  }
  if(x.guess[pid]!=null)return null;
  if(!(x.peek[pid]||[]).length&&K.cpu.soon(pid,"p"+k,3,9))return {type:"peek",idx:k,n:K.rnd(5)};
  if(K.cpu.soon(pid,"g"+k,7,Math.min(17,x.secs-4)))return {type:"guess",idx:k,n:Math.random()<.25+.45*sk?x.fake:x.claim&&Math.random()<.5?x.claim.n:K.rnd(5)};
  return null;
}
/* The cake's number only leaves the TV once the knife is out. */
function pub(){
  const x=X();if(!x||!x.cases)return null;const ph=K.H.phase,open=ph!=="look",o={room:x.room,idx:x.idx,rounds:x.ch?0:x.rounds,baker:x.baker,ids:x.ids,cases:x.cases,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),looks:x.looks,
    locked:x.ids.filter(id=>x.guess[id]!=null),peek:x.peek,claim:x.claim,trick:x.trick&&x.trick.k,settled:x.settled,cutAt:x.cutAt};
  if(open)Object.assign(o,{fake:x.fake,guess:x.all,pts:x.res.pts,lost:x.ch?x.res.lose:[],by:x.res.first});
  if(ph==="gold"||ph==="result")Object.assign(o,{champs:x.champs,picked:Object.keys(x.picks),goldReal:x.goldReal,goldFake:x.goldFake,rich:x.rich||[]});
  return o;
}

/* ---------- drawing, both screens ---------- */
const pic=(c,v,cls)=>K.el("img",{src:src(c.o,v||c.v),alt:"",draggable:"false",class:(cls||"")+(c.f?" flip":"")});
const KNIFE='<svg viewBox="0 0 120 300" aria-hidden="true"><path d="M44 4h32q10 0 10 12v86H34V16Q34 4 44 4Z" fill="#3b1a10" stroke="#15090f" stroke-width="6"/><circle cx="60" cy="30" r="6" fill="#f0c05a"/><circle cx="60" cy="74" r="6" fill="#f0c05a"/><path d="M30 102h62v120q0 52-62 72Z" fill="#dfe6ea" stroke="#15090f" stroke-width="6" stroke-linejoin="round"/><path d="M44 112v158" stroke="#fff" stroke-width="7" opacity=".8"/></svg>';
function knife(cls){const s=K.el("span",{class:"ck-knife "+cls});s.innerHTML=KNIFE;return s}
const face=(id,mood)=>K.pic(id,mood,"sm");
function pair(x,done){   // the two piles of gold
  return K.el("div",{class:"ck-gold"},...[0,1].map(i=>{const fake=i===x.goldFake;return K.el("figure",{class:"ck-case"+(done&&fake?" fake open":"")},K.el("span",{class:"ck-glass"},K.el("img",{src:src("gold",fake?done?6:5:x.goldReal),alt:"Pile "+"AB"[i]})),K.el("figcaption",{text:"AB"[i]}),done?K.el("b",{class:"ck-tag",text:fake?"Cake":"Real gold"}):null)}));
}

/* ---------- the TV ---------- */
function row(x,ph){
  const el=K.el,t=now(),m=ph==="look"?room(x).mod:"plain",wrap=el("div",{class:"ck-row m-"+m}),tr=el("div",{class:"ck-track"}),secs=s=>s+"s";
  wrap.style.setProperty("--age",secs(-(t-(ph==="look"?x.startsAt:x.cutAt))/1000));wrap.style.setProperty("--len",secs(x.secs));
  const one=(c,i,copy)=>{
    const cs=el("figure",{class:"ck-case",style:"--i:"+i,role:"img","aria-label":copy?null:"Case "+(i+1)+", "+T[c.o].one,"aria-hidden":copy?"true":null}),gl=el("span",{class:"ck-glass"},pic(c));cs.append(gl,el("figcaption",{text:String(i+1)}));
    if(ph==="look"){if(!copy&&t>=x.startsAt){const who=x.ids.filter(id=>(x.peek[id]||[]).some(p=>p.n===i&&t-p.at<LOOK));if(who.length)cs.append(el("div",{class:"ck-who"},...who.slice(0,4).map(id=>face(id,"think"))))}return cs}
    const who=Object.keys(x.all).filter(id=>x.all[id]===i),fake=i===x.fake;
    if(fake){cs.classList.add("fake");gl.append(pic(c,6,"cutup"));cs.append(knife("yes"),el("b",{class:"ck-shout",text:"CAKE!"}))}
    if(i===x.hit){cs.classList.add("hit");cs.append(knife("no"),el("b",{class:"ck-shout",text:"CLANG!"}))}
    if(who.length)cs.append(el("div",{class:"ck-who"},...who.slice(0,6).map(id=>face(id,x.settled?fake?"win":"lose":"idle")),who.length>6?el("em",{text:"+"+(who.length-6)}):null));return cs;
  };
  x.cases.forEach((c,i)=>tr.append(one(c,i)));if(m==="belt")x.cases.forEach((c,i)=>tr.append(one(c,i,1)));
  wrap.append(tr);if(m==="dark")wrap.append(el("div",{class:"ck-night"}));if(m==="peek")wrap.append(el("div",{class:"ck-drape l"}),el("div",{class:"ck-drape r"}));
  if(ph==="look"&&x.trick&&t-x.trick.at<TRICK){const o=el("div",{class:"ck-trick k-"+x.trick.k});o.style.setProperty("--age",secs(-(t-x.trick.at)/1000));if(x.trick.k==="shake"){wrap.classList.add("shaking");setTimeout(()=>wrap.classList.remove("shaking"),TRICK-(t-x.trick.at))}else wrap.append(o)}
  return wrap;
}
/* an avatar leaves the case when the look is over, even if nobody does anything */
let pt=0;
function crowd(x,ph){
  const el=K.el,t=now(),l=(ph==="look"?guests(x):x.ids).slice(),many=l.length>8,ul=el("ul",{class:"ck-crowd"+(many?" many":"")});
  l.slice(0,16).forEach(id=>{const look=(x.peek[id]||[]).some(p=>t-p.at<LOOK),p=x.res&&x.res.pts[id]||0,done=ph==="cut"&&x.settled;
    ul.append(el("li",{class:(ph==="look"&&x.guess[id]!=null?"in":"")+(done&&x.res.lose.includes(id)?" lost":done&&p?" up":"")},many?null:face(id,done?p?"win":"lose":"idle"),el("span",null,el("b",{text:K.nameOf(id)}),x.ch?Q.hearts(GN_LIVES.left(x.ch,id),x.ch.max):null),
      el("em",{text:ph==="look"?x.guess[id]!=null?"Locked":look?"Looking":"…":done?p?"+"+p:"0":""})))});
  if(l.length>16)ul.append(el("li",{class:"more",text:"and "+(l.length-16)+" more"}));return ul;
}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el,n=K.nameOf;clearTimeout(pt);if(!x||!x.cases)return;const R=room(x),t=now();
  if(h.phase==="look"){
    const st=el("div",{class:"ck-hall"+(x.ids.length>8?" full":"")}),soon=Math.min(...Object.values(x.peek).flat().map(p=>p.at+LOOK-t).filter(v=>v>0),x.startsAt>t?x.startsAt-t+30:1e9);if(soon<1e8)pt=setTimeout(()=>{if(K.H&&K.H.phase==="look"&&X()===x)K.renderHost()},soon+40);
    const talk=x.claim?el("p",{class:"ck-bubble",text:"“"+x.claim.t+"”"}):el("p",{class:"ck-bubble dim",text:n(x.baker)+" knows which one is cake. Don't trust "+n(x.baker)+"."});
    st.append(el("div",{class:"ck-top"},el("div",{class:"ck-baker"},Q.shot(x.baker,x.claim?"talk":"think","close",null),el("div",null,el("small",{text:n(x.baker)+" is the Baker"}),talk)),
      el("div",{class:"ck-ask"},el("small",{text:"Shelf "+(x.idx+1)+(x.ch?"":" of "+x.rounds)+" · "+title(x)}),el("h2",{text:"Which one is cake?"})),el("div",{class:"timer",id:"ckClock",text:K.fmt(Math.max(0,(x.endsAt-Math.max(t,x.startsAt))/1000))})),row(x,"look"),crowd(x,"look"));
    main.append(st);return;
  }
  if(h.phase==="cut"){
    const st=el("div",{class:"ck-hall cut"+(x.settled?" done":"")+(x.ids.length>4?" full":"")}),f=x.cases[x.fake],r=x.res,w=r.right;
    const head=x.settled?el("div",{class:"ck-ask"},el("h2",{text:"Number "+(x.fake+1)+" was cake"}),el("p",{text:T[f.o].tell})):el("div",{class:"ck-ask"},el("h2",{text:"Bring out the knife…"}),el("p",{text:x.hit!=null?"Starting with number "+(x.hit+1)+".":"\u00a0"}));
    st.append(el("div",{class:"ck-top one"},head),row(x,"cut"));
    if(x.settled)st.append(el("p",{class:"ck-line",text:(w.length?w.length===Object.keys(x.all).length?"Everybody caught "+n(x.baker)+".":(w.length>3?w.length+" people":Q.list(w.map(n)))+" called it"+(r.first&&w.length>1?", and "+n(r.first)+" was first.":"."):n(x.baker)+" fooled the whole room.")+(x.ch?" "+GN_LIVES.said(x.ch):"")}),crowd(x,"cut"),
      el("button",{class:"btn-big",text:x.busy?"Setting up…":last(x)?"On to the gold":"Next shelf",onclick:next}),K.errLine());
    main.append(st);return;
  }
  if(h.phase==="gold"){
    main.append(el("div",{class:"ck-hall gold"},el("div",{class:"ck-top"},el("span"),el("div",{class:"ck-ask"},el("small",{text:x.champs.length>1?"It's a tie, so the gold decides":n(x.champs[0])+" has the best eyes in the house"}),el("h2",{text:"One pile is real gold"}),el("p",{text:"Pick the gold, not the cake. Two more points."})),el("div",{class:"timer",id:"ckClock",text:K.fmt(Math.max(0,(x.endsAt-Math.max(t,x.startsAt))/1000))})),
      el("div",{class:"ck-final"},Q.shot(x.champs[0],"think","med",n(x.champs[0])),pair(x),x.champs[1]?Q.shot(x.champs[1],"think","med",n(x.champs[1])):null),
      el("p",{class:"ck-line",text:x.champs.length>2?x.champs.length+" people are picking on their phones.":"Everybody else: help them out. Or don't."})));return;
  }
  if(h.phase==="result"){
    const c=x.champs,rich=x.rich,sb=K.scoreboard();
    main.append(el("p",{class:"verdict win",text:c.length>1?"It's a tie!":n(c[0])+" has the sharpest eyes!"}),el("p",{class:"reveal-line",text:rich.length?Q.list(rich.slice(0,3).map(n))+" picked the real gold.":n(c[0])+" picked the cake. It's good cake, though."}),
      el("div",{class:"ck-final"},Q.shot(c[0],rich.includes(c[0])?"win":"shock","med",n(c[0])),pair(x,1),c[1]?Q.shot(c[1],"win","med",n(c[1])):null),
      el("div",{class:"panel"},el("h3",{text:R.name}),el("ul",{class:"turn-log"},...x.done.map(d=>el("li",{class:d.right?"k-got":"k-skip"},el("span",{text:T[d.o].name+", baked by "+n(d.baker)}),el("b",{text:d.right+" of "+d.of+" caught it"}))))));
    sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Right case +2, first one right +1 more. The Baker gets +1 for each person fooled, up to 3. Real gold +2."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- the phones ---------- */
let key="",sel=null,sent=null,sentAt=0,view=null,claimAt=0,tricked=false,gp=null,pz=0;
const again=s=>{if(K.P&&K.P.state&&K.P.state.ext&&K.P.state.ext.idx===s.ext.idx&&K.P.state.phase===s.phase)K.renderPlayer()};
const later=(s,ms)=>{clearTimeout(pz);pz=setTimeout(()=>again(s),Math.max(30,ms))};
function nums(on,tap,off,label){return K.el("div",{class:"ck-nums",role:"group","aria-label":label},...[0,1,2,3,4].map(i=>{const b=K.el("button",{type:"button",class:on===i?"on":"","aria-pressed":on===i?"true":"false","aria-label":"Case "+(i+1),text:String(i+1),onclick:()=>tap(i)});b.disabled=!!off;return b}))}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;const nm=id=>K.rosterName(s,id),t=Q.tvNow(x),wrap=el("div",{class:"ck-ph"});v.append(wrap);
  if(!x.ids.includes(me)){wrap.append(el("p",{class:"sub",text:"You're watching this one. You get to guess in the next game."}));return}
  const k=s.round+"|"+x.idx;if(k!==key){key=k;sel=sent=view=null;claimAt=0;tricked=false;gp=null}
  const bake=x.baker===me;
  if(s.phase==="result"){const w=x.champs.includes(me),r=x.rich.includes(me);wrap.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You win Cut It Out!":"Good eyes!"}),el("p",{class:"sub",text:w?r?"And that was the real gold.":"You bit the gold. It was cake.":nm(x.champs[0])+" won this one."}),K.myScore(s));return}
  if(s.phase==="gold"){
    if(!x.champs.includes(me)){wrap.append(el("p",{class:"big-msg",text:Q.list(x.champs.slice(0,2).map(nm))+" gets to pick the gold."}),el("p",{class:"sub",text:"Look at the TV and yell what you think."}));return}
    const got=x.picked.includes(me)||gp!=null;if(t<x.startsAt)later(s,x.startsAt-t);
    wrap.append(el("p",{class:"big-msg",text:got?"Locked in.":"Which pile is real gold?"}),el("p",{class:"sub",text:got?"No take-backs. Look up!":"Real gold is worth 2 more points. The other one is cake."}));
    if(!got)wrap.append(el("div",{class:"ck-ab"},...[0,1].map(i=>{const b=el("button",{type:"button",text:"AB"[i],"aria-label":"Pile "+"AB"[i],onclick:()=>{gp=i;K.act("gold",{idx:x.idx,n:i});K.FX.play("vote");K.FX.vibrate(30);again(s)}});b.disabled=t<x.startsAt;return b})));return;
  }
  if(s.phase==="cut"){
    if(!x.settled){wrap.append(el("p",{class:"big-msg",text:"Here comes the knife."}),el("p",{class:"sub",text:"Look at the TV!"}));return}
    const p=x.pts[me]||0,g=x.guess[me],lost=x.lost.includes(me);
    wrap.append(el("p",{class:"verdict "+(p?"win":"lose"),text:bake?p?"You fooled "+p+(p>2?" or more":"")+"!":"Nobody bought it":p?x.by===me?"First one to catch it!":"You caught it!":g==null?"Too slow!":"That one was real"}),
      el("div",{class:"ck-view"},pic(x.cases[x.fake],6)),el("p",{class:"sub",text:"Number "+(x.fake+1)+" was the cake. "+T[x.cases[x.fake].o].in+"."}),el("p",{class:"ck-pts",text:(p?"+"+p:"No")+(p===1?" point":" points")+(lost?", and you lose a chance":"")}));return;
  }
  /* look */
  const wait=t<x.startsAt;if(wait)later(s,x.startsAt-t+30);
  if(bake){
    const card=K.card();
    if(!card){if(K.cardErr())wrap.append(el("div",{class:"panel"},el("p",{class:"status err",text:K.cardErr()}),el("button",{class:"btn-felt",text:"Try again",onclick:K.retryCard})));else wrap.append(el("p",{class:"status on-felt",text:"Checking the oven…"}));return}
    const c=x.cases[card.n],can=!wait&&Date.now()-claimAt>4000;if(!wait&&!can)later(s,4050-(Date.now()-claimAt));
    wrap.append(el("div",{class:"ck-secret"},el("div",{class:"ck-view"},pic(c,5),el("b",{class:"ck-no",text:String(card.n+1)})),el("div",null,el("small",{text:"You're the Baker"}),el("p",{class:"big-msg",text:"Number "+(card.n+1)+" is the cake"}),el("p",{class:"sub",text:"Keep a straight face and send them to another one."}))),
      el("p",{class:"ck-step",text:"Blame a number on the TV"}),nums(x.claim?x.claim.n:null,i=>{claimAt=Date.now();K.act("claim",{idx:x.idx,n:i});K.FX.play("pop");K.FX.vibrate(20);again(s)},!can,"Blame a number"),
      el("p",{class:"ck-step",text:x.trick||tricked?"Trick used. Now talk!":"One trick a round"}),el("div",{class:"ck-tricks"},...TRICKS.map(([id,name,say])=>{const b=el("button",{type:"button",class:x.trick===id?"on":"",onclick:()=>{tricked=true;K.act("trick",{idx:x.idx,k:id});K.FX.play("whoosh");K.FX.vibrate(30);again(s)}},el("b",{text:name}),el("small",{text:say}));b.disabled=wait||!!x.trick||tricked;return b})),
      el("p",{class:"ck-count",text:x.locked.length+" of "+(x.ids.length-1)+" locked in"}));return;
  }
  if(sent!=null&&!x.locked.includes(me)){const w=sentAt+4000-Date.now();if(w<0)sent=null;else later(s,w+50)}   // the TV never heard it: let them try again
  const mine=x.locked.includes(me)||sent!=null;
  if(mine){wrap.append(el("p",{class:"big-msg",text:sent!=null?"You said number "+(sent+1):"You're locked in"}),el("p",{class:"sub",text:"Watch "+nm(x.baker)+"'s face. "+x.locked.length+" of "+(x.ids.length-1)+" are in."}));if(sent!=null)wrap.append(el("div",{class:"ck-view"},pic(x.cases[sent]),el("b",{class:"ck-no",text:String(sent+1)})));return}
  const used=Math.max((x.peek[me]||[]).length,view?view.k:0),left=x.looks-used,lk=view&&Date.now()<view.till;if(lk&&!wait)later(s,view.till-Date.now()+20);
  const box=el("div",{class:"ck-view"+(lk?" live":"")});if(lk){box.append(pic(x.cases[view.n]),el("b",{class:"ck-no",text:String(view.n+1)}),el("i",{class:"ck-left",style:"animation-delay:"+(Date.now()-view.till+LOOK)/-1000+"s;animation-duration:"+LOOK/1000+"s"}))}
  else box.append(el("p",{text:wait?"Look at the TV. "+C.ROOM[x.room].tip:left>0?"Pick a number. You get "+(left>1?left+" close looks.":"one close look."):"That was your close look. Go with your gut."}));
  const look=el("button",{type:"button",class:"btn-chalk",text:left>0?sel==null?"Close look":"Close look at "+(sel+1):"No looks left",onclick:()=>{view={n:sel,till:Date.now()+LOOK,k:used+1};K.act("peek",{idx:x.idx,n:sel});K.FX.play("tap");K.FX.vibrate(15);again(s)}});look.disabled=wait||sel==null||left<1||!!lk;
  const lock=el("button",{type:"button",class:"btn-big",text:sel==null?"Which one is cake?":"Number "+(sel+1)+" is cake",onclick:()=>{sent=sel;sentAt=Date.now();K.act("guess",{idx:x.idx,n:sel});K.FX.play("vote");K.FX.vibrate([30,20,60]);again(s)}});lock.disabled=wait||sel==null;
  wrap.append(nums(sel,i=>{sel=i;K.FX.play("tap");K.FX.vibrate(8);again(s)},wait,"Pick a case"),box,el("div",{class:"ck-do"},look,lock));
  fetchPics(x.cases.map(c=>src(c.o,c.v)));
}

function cine(p){
  const x=X();if(!x||!x.cases)return null;const R=room(x),who=K.cineCast(x.ids);
  if(p==="look")return x.idx?["act",{eyebrow:"Shelf "+(x.idx+1),title:title(x),sub:K.nameOf(x.baker)+" is the Baker.",who:K.cineCast([x.baker]),mood:"think",cue:"transition",ms:x.show-200}]
    :["intro",{eyebrow:"Cut It Out!",title:R.name,sub:R.say,who,sahab:"talk",where:Q.first(ID)?[R.where,"One of these is cake"]:R.where,ms:x.show-200}];
  if(p==="gold")return ["act",{eyebrow:"The last case",title:"Gold or Cake?",sub:Q.list(x.champs.slice(0,3).map(K.nameOf))+(x.champs.length>1?" pick.":" picks."),who:K.cineCast(x.champs.slice(0,4)),mood:"think",cue:"transition",ms:3000}];
  if(p==="result"){const c=x.champs;return ["win",{eyebrow:R.name,title:c.length>1?"It's a tie!":K.nameOf(c[0])+" wins!",sub:x.rich.length?"That was the real gold.":"That gold was cake.",who:K.cineCast(c.slice(0,6)),sahab:"win"}]}
  return null;
}
setInterval(tick,200);
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Cut It Out!",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The cases are on the TV, and everybody guesses on their own phone."},
    rules:["Five things sit in glass cases on the TV. One of them is cake.","Every round one player is the Baker. Their phone shows which one is cake. Their job is to lie about it.","Everybody else gets one close look on their phone, then locks in a number. Then the knife comes out.","Right is +2, and the first one right gets 1 more. The Baker gets +1 for each person they fool. Picking wrong costs one of your three chances.","At the end, the winner picks between two piles of gold. One of those is cake, too."]},
  defaults:{room:"front",secs:25,chances:"on",rounds:5},
  levels:C.ROOMS.map(r=>({id:r.id,name:r.name,say:r.say,where:r.where,place:r.place,set:{room:r.id}})),
  upgrades:[{id:"cake-look",icon:"🔍",name:"Second Look",say:"Everybody gets two close looks each round in Cut It Out!",max:1}],
  startPhase:"look",cardPhases:["look"],hud:"own",tour:{set:{rounds:3}},won(){return null},
  init(core){K=core;Q.init(core)},
  /* a saved game goes on where it stopped: a look starts over with a full clock */
  thaw(x){if(!x||!x.cases)return;const t=now();x.busy=false;if(x.cutAt){x.cutAt=t-(x.settled?DONE+1:0);if(!x.settled)x.beat=0}x.startsAt=t+1500;x.endsAt=x.startsAt+(x.champs?GOLD:x.secs*1000);x.allAt=0;x.trick=null;Object.values(x.peek||{}).flat().forEach(p=>p.at=0)},
  auto(ph){const x=X();return ph==="cut"&&x&&x.settled?{secs:12,label:last(x)?"The gold":"Next case",next:last(x)?"On to the gold":"Next shelf",go:next}:null},
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():K&&K.P&&K.P.state&&K.P.state.ext;if(!x||!x.cases)return null;return {look:["Which one is cake?",title(x)],cut:["Here comes the knife","Cut It Out!"],gold:["Gold or cake?","The last case"],result:["The museum is open","Cut It Out!"]}[ph]||null},
  music(ph){return ph==="look"?["tense",.14]:ph==="cut"||ph==="gold"?["tense",.18]:["party",.25]},
  score(ph){return ph==="look"?"main":ph==="cut"||ph==="gold"?"peak":"after"},
  test:{C,cut,next}
};
})();
