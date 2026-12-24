/* Nine Chairs (id "chairs"): put nine people back in the seats they used to have. Everybody holds different clues, nobody has enough alone,
   and the table on the TV is shared: anybody can move anybody. Three courses, each with more empty chairs.
   The candles are the clock. A wrong check burns 20 seconds of candle. When they go out it costs one of three chances, the oldest guest who
   isn't seated right sits down by themselves, and the candles are lit again. The guests, the suppers and the clues are in games/chairs-seats.js.
   The chair with the coat never shows a face. The story keeps that for its last episode. */
(function(){
"use strict";
const ID="chairs",Q=window.GN_KIT,T=window.GN_TABLE,SU={};T.SUPPERS.forEach(p=>SU[p.id]=p);
const COURSE=["The soup","The big plates","The pie"],BURN=20,HOP=26,COAT=8;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),mod=(x,m)=>(SU[x.room].mod||"").split(" ").includes(m);
const nm=(x,g)=>g===COAT?"the coat":mod(x,"faces")?T.GUESTS[g].look:T.GUESTS[g].name,cap=s=>s[0].toUpperCase()+s.slice(1);
const push=()=>{K.broadcast();K.renderHost()};
const say=(x,t,ok)=>{x.note={t,ok,n:(x.note?x.note.n:0)+1}};
const people=()=>Q.here().filter(id=>!K.cpu.is(id));

function cfgRows(box,c,set,segRow){box.append(segRow("Candles",[[1.35,"Long"],[1,"Regular"],[.75,"Short"]],c.wax,set("wax")),segRow("Empty chairs",[["few","4, 5, 6"],["more","4, 6, 8"]],c.size,set("size")))}
async function deal(ids){
  const c=K.cfg(ID),seen=K.H.chairSeen=K.H.chairSeen||[],r0=SU[c.supper]||(seen.length?K.shuffle(T.SUPPERS.slice()).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id))[0]:SU.sunday);seen.push(r0.id);
  const fib=/fib/.test(r0.mod||""),ppl=people(),n=Math.max(1,ppl.length),free=c.size==="more"&&!fib?[4,6,8]:[4,5,6],hint=Q.perk("chair-ear"),tables=[],cards={},tv=[];
  ids.forEach(id=>cards[id]={c:[[],[],[]]});
  /* a clue for every phone, two if there are only a few people. What nobody can hold goes on the TV */
  free.forEach((f,i)=>{const t=T.make(1+K.rnd(1e8),f,{fib,min:Math.max(4,Math.min(9,n+(hint?1:0)))}),cl=K.shuffle(t.clues).map(q=>({s:T.text(q,r0.mod==="faces"),lie:q.lie}));tables.push({at:t.at,open:t.open});tv.push([]);
    const hold=K.shuffle(ppl.slice()),each=Math.max(1,Math.min(3,Math.ceil(cl.length/n)));cl.forEach((q,j)=>{const id=hold[j%n];if(id&&cards[id]&&cards[id].c[i].length<each)cards[id].c[i].push(q.s);else tv[i].push(q.s)})});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const l=Q.lives(),score={};ids.forEach(id=>score[id]=0);
  K.H.ext={room:r0.id,idx:-1,lives:l,max:Math.max(l,Q.full()),wax:(c.wax||1)*(1+.1*Q.perk("clock")),score,tables,tv,done:[],checks:0,note:null};
  course();
}
function course(){
  const x=X(),i=++x.idx,t=x.tables[i],show=i?2700:4600;x.pos=t.at.map((s,g)=>t.open.includes(g)?-1:s);x.lock=t.at.map((s,g)=>g).filter(g=>!t.open.includes(g));
  Object.assign(x,{by:{},ready:[],swap:null,hop:0,hopped:0,lastSec:null,note:null,wrong:0,mist:0,last:null,busy:0,secs:Math.round((70+t.open.length*22)*x.wax),show});
  x.startsAt=now()+show+300;x.endsAt=x.startsAt+x.secs*1000;K.setPhase("seat");
}
const goal=x=>{const a=x.tables[x.idx].at.slice();if(x.swap){const [p,q]=x.swap;[a[p],a[q]]=[a[q],a[p]]}return a};
const full=x=>x.pos.every(s=>s>=0),open=x=>K.H.phase==="seat"&&!x.busy&&now()>=x.startsAt;

/* ---------- moving people ---------- */
function onAct(p){
  const x=X();if(!x||K.H.phase!=="seat"||p.idx!==x.idx||!open(x))return;
  if(p.type==="put"){
    const g=p.g|0,s=p.s|0;if(!(g in x.pos)||x.lock.includes(g)||s<-1||s>8)return;const o=s<0?-1:x.pos.indexOf(s);if(o===g||o>=0&&x.lock.includes(o))return;
    if(o>=0)x.pos[o]=x.pos[g];x.pos[g]=s;x.by[g]=p.pid;x.last={g,pid:p.pid};x.ready=[];K.FX.play("tap");push();return;
  }
  if(p.type==="check"){const n=people(),need=Math.max(1,Math.ceil(n.length/2));if(!full(x))return;if(!x.ready.includes(p.pid))x.ready.push(p.pid);if(x.ready.filter(id=>n.includes(id)).length>=need)check(x);else push();return}
  if(p.type==="mist"&&mod(x,"fade")){x.endsAt-=10000;x.mist++;say(x,K.nameOf(p.pid)+" held the clues up to the candle. -10 seconds.",false);push()}
}
function check(x){
  const g=goal(x),t=x.tables[x.idx].open,right=t.filter(i=>x.pos[i]===g[i]).length;x.checks++;x.ready=[];x.mist++;
  if(right===t.length){x.busy=now()+1700;x.left=Math.max(0,x.endsAt-now());say(x,"Everybody's home.",true);K.FX.play("solve");K.FX.confetti(60);return push()}
  const b=BURN*(mod(x,"wind")?2:1)-5*Q.perk("chair-wax");x.wrong++;x.endsAt-=b*1000;
  say(x,(right?cap(NUM[right])+" of "+NUM[t.length]+" are right.":"Nobody's in the right chair yet.")+" -"+b+" seconds of candle.",false);Q.rec("candle-blow",{vol:.4},"reject");push();
}
const NUM=["none","one","two","three","four","five","six","seven","eight","nine"];
function dark(x){
  x.lives--;x.ready=[];const g=goal(x),t=x.tables[x.idx].open.filter(i=>!x.lock.includes(i));
  if(x.lives<=0){x.done.push({ok:false});x.endsAt=0;return finish(false)}
  /* a lost chance still moves things along: somebody finds their own way */
  const w=t.filter(i=>x.pos[i]!==g[i]&&!(x.swap||[]).includes(i))[0];let who="";
  if(w!=null&&t.length>2){const o=x.pos.indexOf(g[w]);if(o>=0)x.pos[o]=x.lock.includes(o)?x.pos[o]:-1;x.pos[w]=g[w];x.lock.push(w);who=" "+cap(nm(x,w))+" found the right chair in the dark."}
  x.endsAt=now()+Math.round(x.secs*700);x.lastSec=null;x.flick=now();say(x,"The candles went out. "+Q.left(x.lives)+"."+who,false);Q.rec("crowd-gasp",{vol:.4,len:1.6},"buzzer");push();
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="seat"||K.mode!=="host")return;const x=h.ext;if(!x||!x.pos)return;const t=now();
  if(x.busy){if(t>=x.busy)served(x);return}
  if(t<x.startsAt)return;if(!x.go){x.go=1;push()}
  const e=(t-x.startsAt)/1000,free=()=>x.tables[x.idx].open.filter(i=>!x.lock.includes(i));
  if(mod(x,"hop")&&Math.floor(e/HOP)>x.hop){x.hop=Math.floor(e/HOP);const up=free().filter(i=>x.pos[i]>=0);if(up.length>1){const g=K.shuffle(up)[0];x.pos[g]=-1;x.ready=[];say(x,cap(nm(x,g))+" got up to dance!",false);K.FX.play("swoosh");push()}}
  if(mod(x,"swap")&&!x.swap&&e>x.secs*.38){const f=K.shuffle(free());if(f.length>1){x.swap=[f[0],f[1]];x.ready=[];say(x,"The train rocked!",false);K.FX.play("whoosh");push()}}
  if(Q.tvClock("ncTimer",x,10)<=0)return dark(x);
  const w=document.querySelector(".nc-table.tv");if(w)w.style.setProperty("--wax",Math.max(0,Math.min(1,(x.endsAt-t)/1000/x.secs)).toFixed(3));
}
function served(x){
  const pts={},m={};Object.values(x.by).forEach(id=>{m[id]=(m[id]||0)+1});const best=Math.max(0,...Object.values(m));
  K.H.roster.forEach(r=>{pts[r.pid]=1+(x.wrong?0:1)+(m[r.pid]&&m[r.pid]===best?1:0);x.score[r.pid]+=pts[r.pid]});K.addScores(pts);
  x.done.push({ok:true,wrong:x.wrong,left:Math.round(x.left/1000)});x.top=Object.keys(m).filter(id=>m[id]===best)[0]||K.H.roster[0].pid;x.endsAt=0;x.busy=0;x.go=0;
  if(x.idx>=2)return finish(true);K.setPhase("served");
}
const next=()=>{if(K.H.phase==="served")course()};
function finish(won){const x=X(),rp={};if(won){K.H.roster.forEach(r=>rp[r.pid]=2);K.addScores(rp)}K.H.reveal={rp,won};K.setPhase("result")}
/* Computer players don't move anybody. They carry plates and talk. */
function cpu(pid){const x=X();if(x&&K.H.phase==="seat"&&open(x)&&K.cpu.soon(pid,"t"+x.idx,12,45)&&!x["t"+x.idx]){x["t"+x.idx]=1;K.cpu.say(pid,["Who's got the clue about the far end?","Start with somebody you're sure about. Build off them.","That coat gives me the creeps. I'm not moving it.","Read yours again. Slower."][(x.idx+K.H.round)%4])}return null}

function pub(){
  const x=X();if(!x||!x.pos)return null;
  return {room:x.room,idx:x.idx,pos:x.pos,lock:x.lock,open:x.tables[x.idx].open,ready:x.ready,need:Math.max(1,Math.ceil(people().length/2)),swap:x.swap,note:x.note,last:x.last,mist:x.mist,busy:!!x.busy,lives:x.lives,max:x.max,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),tv:x.tv[x.idx].length,done:x.done,score:x.score};
}

/* ---------- the table ---------- */
/* chair 0 is the head, on the left. 1 to 4 run along the window, 5 to 8 along the kitchen */
function table(x,tv,pick,onSeat){
  const el=K.el,box=el("div",{class:"nc-table"+(tv?" tv":""),role:tv?"img":null,"aria-label":tv?"The supper table":null});
  box.append(el("div",{class:"nc-cloth"},el("span",{class:"nc-side w",text:"▲ Window side"}),el("span",{class:"nc-side k",text:"▼ Kitchen side"}),...(tv?[0,1,2].map(i=>el("i",{class:"nc-candle c"+i})):[])));
  for(let s=0;s<9;s++){
    const g=x.pos.indexOf(s),lock=g>=0&&x.lock.includes(g),lab=(s?s<5?"Window side, chair "+s:"Kitchen side, chair "+(s-4):"Head of the table")+(g>=0?": "+nm(x,g):": empty");
    const b=el(tv?"div":"button",{class:"nc-seat s"+s+(g>=0?" on":"")+(lock?" lock":"")+(pick!=null&&pick===g&&g>=0?" pick":"")+(x.last&&x.last.g===g&&g>=0?" new":"")+(g===COAT?" coat":""),type:tv?null:"button","aria-label":tv?null:lab,disabled:!tv&&lock?"":null,onclick:tv?null:()=>onSeat(s,g)});
    b.append(g>=0?T.face(g):el("i",{class:"nc-empty",text:s?"":"★"}));if(g>=0&&!mod(x,"faces"))b.append(el("b",{text:T.GUESTS[g].name}));box.append(b);
  }
  return box;
}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.pos)return;const S=SU[x.room];
  if(h.phase==="seat"){
    const wait=x.pos.map((s,g)=>g).filter(g=>x.pos[g]<0),t=table(x,true),tv=x.tv[x.idx],l=x.last&&x.pos[x.last.g]>=0?x.last.pid:null;t.style.setProperty("--wax",Math.max(0,Math.min(1,(x.endsAt-Math.max(now(),x.startsAt))/1000/x.secs)).toFixed(3));
    main.append(el("p",{class:"eyebrow",text:COURSE[x.idx]+" · "+S.name}),el("div",{class:"so-top"},el("div",{class:"timer",id:"ncTimer",text:K.fmt(Math.max(0,(x.endsAt-Math.max(now(),x.startsAt))/1000))}),Q.hearts(x.lives,x.max),el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:S.tip})),t);
    side.append(el("div",{class:"nc-cam"},...(l?[Q.shot(l,x.busy?"win":"think","med",x.busy?"That's everybody.":"“"+cap(nm(x,x.last.g))+", right there.”")]:h.roster.slice(0,2).map((r,i)=>Q.shot(r.pid,i?"talk":"think","close",i?"“Read yours.”":r.name)))));
    if(x.swap)side.append(el("div",{class:"panel nc-slip"},el("h3",{text:"The train rocked"}),el("p",{text:cap(nm(x,x.swap[0]))+" and "+nm(x,x.swap[1])+" traded chairs. The clues are from before."})));
    if(wait.length)side.append(el("div",{class:"panel"},el("h3",{text:"Still standing"}),el("div",{class:"nc-wait"},...wait.map(g=>el("span",null,T.face(g),mod(x,"faces")?null:el("b",{text:T.GUESTS[g].name}))))));
    else side.append(el("p",{class:"so-note",text:x.ready.length?"Check the table? "+x.ready.length+" of "+Math.max(1,Math.ceil(people().length/2))+" say yes.":"Everybody's sitting. Is it right?"}));
    if(tv.length)side.append(el("div",{class:"panel nc-slip"},el("h3",{text:"Written on the wall"}),...tv.map(c=>el("p",{text:c}))));
    return;
  }
  if(h.phase==="served"){
    const d=x.done[x.done.length-1],w=x.tables[x.idx].open[(x.idx+h.round)%x.tables[x.idx].open.length],g=T.GUESTS[w];
    main.append(el("p",{class:"eyebrow",text:COURSE[x.idx]+" is served"}),el("p",{class:"verdict win",text:"Everybody's home"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max),el("p",{class:"so-note ok",text:d.left+" seconds of candle left"+(d.wrong?".":", and no wrong checks. +1 more each.")})),
      el("div",{class:"hs-two"},Q.shot(x.top,"win","med",K.nameOf(x.top)+" pulled out the most chairs"),el("div",{class:"panel nc-guest"},T.face(w),el("h3",{text:cap(nm(x,w))}),el("p",{class:"big-msg",style:"color:var(--ink)",text:w===COAT?g.line:"“"+g.line+"”"}))),
      el("button",{class:"btn-big",text:x.idx===1?"Bring the pie":"Clear the plates",onclick:next}));
    side.append(K.scoreboard());return;
  }
  if(h.phase==="result"){
    const won=x.lives>0,best=Math.max(...Object.values(x.score)),top=Object.keys(x.score).filter(i=>x.score[i]===best)[0];if(!won){const g=goal(x);x.pos=g.slice()}
    main.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"Nobody's missing":"The candles are out"}),el("p",{class:"reveal-line",text:won?"Nine chairs, nine people, and somebody already asking who made the pie.":"They would have sat like this. You were close enough to smell the pie."}),el("div",{class:"hs-two"},Q.shot(top,won?"win":"lose","med",K.nameOf(top)),table(x,true)));
    const log=el("div",{class:"panel"},el("h3",{text:S.name}),el("ul",{class:"turn-log"},...x.done.map((d,i)=>el("li",{class:d.ok?"k-got":"k-buzz"},el("span",{text:COURSE[i]}),el("b",{text:d.ok?"✓ "+(d.wrong?d.wrong+" wrong "+(d.wrong===1?"check":"checks"):"first try"):"✗ dark"})))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"+1 each for every course, +1 more with no wrong checks, +1 for whoever seated the most people, +2 each for the whole supper."}));side.append(sb,log);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- phones ---------- */
let pick=null,pickKey="",match=false,noteSeen="",shownAt=0,shownKey="",wasFull=false;
["pointerup","pointercancel","blur"].forEach(e=>window.addEventListener(e,()=>{if(match){match=false;document.querySelectorAll(".nc-clue.hold").forEach(c=>c.classList.add("dark"))}}));
function clue(s,x){
  const el=K.el,c=K.card(),mine=c&&c.c?c.c[x.idx]||[]:null,k=s.round+"|"+x.idx;
  if(!mine)return el("p",{class:"sub",text:"Your clue is on its way…"});
  const o=el("div",{class:"nc-clue"},el("small",{text:mod(x,"act")?"No words. Show them with your hands:":mine.length>1?"Only you have these. Read them out:":"Only you have this. Read it out:"}),...(mine.length?mine:["Nothing on yours this time. Keep the others honest."]).map(t=>el("p",{text:t})));
  if(mod(x,"hold")){
    o.classList.add("hold");if(!match)o.classList.add("dark");const b=el("button",{type:"button",class:"btn-chalk nc-match",text:"Hold to light a match"});
    b.addEventListener("pointerdown",e=>{e.preventDefault();match=true;o.classList.remove("dark");K.FX.play("tap")});b.addEventListener("contextmenu",e=>e.preventDefault());
    b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){match=true;o.classList.remove("dark")}});b.addEventListener("keyup",()=>{match=false;o.classList.add("dark")});
    return el("div",{class:"nc-hold"},o,b);
  }
  if(mod(x,"fade")){
    const kk=k+"|"+x.mist;if(shownKey!==kk){shownKey=kk;shownAt=Math.max(Date.now(),Date.now()+x.startsAt-Q.tvNow(x))}
    const left=18-(Date.now()-shownAt)/1000;if(left>0){o.classList.add("fade");o.style.animationDelay=(left-18)+"s";setTimeout(()=>{if(o.isConnected&&K.P.state&&K.P.state.phase==="seat")K.renderPlayer()},left*1000+80);return o}
    return el("button",{type:"button",class:"btn-chalk",text:"It faded. Hold it to the candle (-10 seconds)",onclick:()=>K.act("mist",{idx:x.idx})});
  }
  return o;
}
function renderPlayer(v,s){
  const x=s.ext,el=K.el;if(!x)return;const S=SU[x.room];
  if(s.phase==="served"){v.append(el("p",{class:"verdict win",text:"Everybody's home"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max)),el("p",{class:"sub",text:"Next: "+COURSE[x.idx+1].toLowerCase()+". More empty chairs, new clues."}));return}
  if(s.phase==="result"){const won=x.lives>0;v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"Nobody's missing":"The candles are out"}),el("p",{class:"sub",text:won?"Nine chairs, nine people.":"Out of chances, but the pie is still warm."}),K.myScore(s));return}
  const key=s.round+"|"+x.idx;if(pickKey!==key){pickKey=key;pick=null}if(pick!=null&&x.lock.includes(pick))pick=null;
  if(x.note&&noteSeen!==key+x.note.n){noteSeen=key+x.note.n;if(!x.note.ok)K.FX.vibrate([40,30,40])}
  const wait=x.pos.map((_,g)=>g).filter(g=>x.pos[g]<0),off=x.busy||Q.tvNow(x)<x.startsAt,done=!wait.length;
  const put=(g,to)=>{K.act("put",{idx:x.idx,g,s:to});K.FX.vibrate(12);pick=null};
  v.append(el("div",{class:"so-top phone"},Q.clock(x,10),Q.hearts(x.lives,x.max)));if(K.cardErr&&K.cardErr()){v.append(el("button",{class:"btn-chalk",text:"Get my clue again",onclick:()=>K.retryCard()}))}else v.append(clue(s,x));
  if(x.swap)v.append(el("p",{class:"so-note no",text:cap(nm(x,x.swap[0]))+" and "+nm(x,x.swap[1])+" traded chairs. The clues are from before."}));
  const tb=table(x,false,pick,(to,g)=>{if(off)return;if(pick!=null){if(pick===g){put(g,-1)}else put(pick,to)}else if(g>=0)pick=g;else return K.FX.play("reject");K.renderPlayer()});
  const step=done&&pick==null?"Everybody's sitting. Right?":pick!=null?x.pos[pick]>=0?"Tap a chair to move "+nm(x,pick)+", or tap them again to stand them up.":"Now tap a chair for "+nm(x,pick)+".":"Tap somebody, then a chair.";
  if(wait.length)v.append(el("div",{class:"nc-tray"},...wait.map(g=>el("button",{type:"button",class:"nc-chip"+(pick===g?" pick":""),"aria-pressed":pick===g?"true":"false","aria-label":cap(nm(x,g)),onclick:()=>{pick=pick===g?null:g;K.FX.play("tap");K.renderPlayer()}},T.face(g),mod(x,"faces")?null:el("b",{text:T.GUESTS[g].name})))));
  v.append(el("p",{class:"so-step",text:step}),tb);
  if(done&&!x.busy){const me=x.ready.includes(K.P.pid);v.append(el("button",{class:"btn-big",disabled:me||off?"":null,text:me?"Waiting on "+Math.max(1,x.need-x.ready.length)+" more":"Check the table",onclick:()=>{K.act("check",{idx:x.idx});K.FX.vibrate(20)}}))}
  v.append(el("p",{class:"so-note"+(x.note?x.note.ok?" ok":" no":""),text:x.note?x.note.t:S.tip}));
  if(Q.tvNow(x)<x.startsAt)Q.tiny(s,()=>K.renderPlayer());
}

function cine(p){
  const x=X();if(!x||!x.pos)return null;const S=SU[x.room],who=K.cineCast(K.H.roster.map(r=>r.pid));
  if(p==="seat")return x.idx?["act",{eyebrow:S.name,title:COURSE[x.idx],sub:x.tables[x.idx].open.length+" people still need a chair.",who:who.slice(0,5),mood:"think",cue:"transition",ms:x.show}]
    :["intro",{eyebrow:"Nine Chairs",title:S.name,sub:S.say,who,sahab:"think",where:Q.first(ID)?["A long table","Somebody set nine places"]:null,ms:x.show}];
  if(p==="served")return ["reward",{eyebrow:COURSE[x.idx],title:"Everybody's home",sub:"Pass that down here.",cue:"reward",ms:2000}];
  if(p==="result")return x.lives>0?["win",{eyebrow:S.name,title:"Nobody's missing",sub:"Every chair has somebody in it. Except the one with the coat.",who,sahab:"win"}]:["lose",{eyebrow:S.name,title:"Lights out",sub:"Out of candles. The table's still set.",who}];
  return null;
}
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Nine Chairs",min:2,local:false,seg:null,timer:0,timerLabel:"",story:true,
    sub:{host:"Open a room. Everybody holds a different clue."},
    rules:["Nine people used to eat at this table. Put them back in their own chairs before the candles burn out.","Your phone has a clue nobody else can see. Read it out loud and listen to the others.","Tap a guest, then a chair. It's one table for everybody, so anybody can move anybody.","When everybody's sitting, check the table. A wrong check burns 20 seconds. If the candles go out, that's one of three chances. Three courses, and you're done."]},
  defaults:{wax:1,size:"few"},
  levels:T.SUPPERS.map(p=>({id:p.id,name:p.name,say:p.say,set:{supper:p.id}})),
  hud:"own",upgrades:[{id:"chair-wax",icon:"🕯",name:"Slow Candles",say:"A wrong check burns 5 seconds less",max:2},{id:"chair-ear",icon:"👂",name:"Good Listeners",say:"One spare clue at every course",max:1}],
  tour:{own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.lives>0:null},
  startPhase:"seat",cardPhases:["seat","served","result"],
  init(core){K=core;Q.init(core);setInterval(tick,200)},
  auto(ph){return ph==="served"?{secs:9,label:"Next course",next:"Next course",go:next}:null},
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x||!x.room)return null;return {seat:[COURSE[x.idx],SU[x.room].name],served:["Everybody's home",SU[x.room].name],result:["After supper","Nine Chairs"]}[ph]||null},
  music(ph){const x=K.H&&X();return ph==="seat"?[x&&x.lives===1?"tense":"lobby",.12]:["party",.25]}
};
})();
