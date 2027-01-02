/* Put It Back! (id "goods"): the shelf sorting race. Everybody gets the same messed-up store on their own phone. Three of a kind on one shelf are sold,
   and whatever was behind them comes forward. Customers on the TV want one thing each, and the first person to sell it gets the tip.
   The rules, the ten stores and the computer players' brain are in games/goods-sim.js. tools/goods-check.js plays every store.
   A phone plays its own copy of the store right away and sends its moves in order ("mv"). The TV plays them again on its copy and counts them (ext.n),
   so a lost message is simply sent again, and a phone that was refreshed asks for its store back ("sync", onTell). */
(function(){
"use strict";
const ID="goods",Q=window.GN_KIT,S=window.GN_GOODSSIM,GRACE=700,LAST=30000,MOST=5;
const WHO=["Sister Pearl","Uncle Junior","The mailman","Cousin Tay","Auntie Vee","Coach","Deacon Brown","The crossing guard","Somebody's grandbaby","The night shift","A man in house shoes","The choir"];
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),lv=x=>S.LV[x.level],money=n=>"$"+Math.round(n).toLocaleString("en-US"),SHIFT=["First shift","Second shift","Third shift","Fourth shift","Last shift"];
const sum=(x,p)=>x.b[p].cash+(x.tip[p]||0)+(x.bonus[p]||0),sets=x=>lv(x).sets+x.k,what=(x,t)=>S.THEMES[lv(x).theme][t];

/* ---------- a game ---------- */
function cfgRows(box,c,set,segRow){
  box.append(segRow("Until the doors open",[[90,"90 s"],[120,"2 min"],[180,"3 min"]],c.time,set("time"),"Once somebody clears the whole store, everybody else gets 30 more seconds."));
  GN_LIVES.row(box,c,set,segRow,"Three each. Clear the store, or finish a shift in the top half, and you keep yours. Everybody else loses one. Playing alone, you have to clear it.");
  if(c.chances==="off")box.append(segRow("Shifts",[[2,"2"],[3,"3"],[4,"4"]],c.shifts,set("shifts")));
}
async function deal(ids){
  const c=K.cfg(ID),cards={};ids.forEach(p=>cards[p]={on:true});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const x={level:S.LV[c.level]?c.level:"corner",ids,k:-1,time:c.time||120,shifts:c.shifts||3,shakes:S.SHAKES+Q.perk("goods-shake"),total:{},score:{},hist:[]};
  ids.forEach(p=>{x.total[p]=0;x.score[p]=0});if(GN_LIVES.on(c))x.ch=GN_LIVES.make(ids.map(id=>({id,name:K.nameOf(id)})),Q.full());
  K.H.ext=x;open();
}
function open(){
  const x=X();x.k++;x.seed=S.find(x.level,x.k,Math.random);x.b={};x.tip={};x.bonus={};x.done=[];x.dry={};x.ids.forEach(p=>{x.b[p]=S.open(x.level,x.k,x.seed,x.shakes);x.dry[p]=0});
  x.show=x.k?2400:4600;x.startsAt=now()+x.show+3200;x.endsAt=x.startsAt+x.time*1000*(lv(x).quick||1);x.full=x.endsAt-x.startsAt;x.cust=[];x.cid=0;x.came=x.startsAt+5000;x.was=-1;x.cd=null;x.lastSec=null;x.allAt=0;
  K.setPhase("shift");
}
let dirty={},castAt=0,popAt=0;
const soonCast=p=>{dirty[p]=1};
function play(x,p,m){
  const b=x.b[p],g=S.play(b,m);if(!g)return null;soonCast(p);if(g.sold.length||g.shook)x.dry[p]=0;else x.dry[p]++;
  g.sold.forEach(t=>{const c=x.cust.find(c=>c.t===t&&!c.by);if(!c)return;c.by=p;c.gone=now()+2600;x.tip[p]=(x.tip[p]||0)+S.TIP;x.fast=1;K.FX.play("accept")});
  if(g.sold.length&&now()-popAt>700){popAt=now();K.FX.play("pop")}
  if(g.done){const left=Math.max(0,x.endsAt-now())/1000;x.done.push(p);x.bonus[p]=S.CLEAR+Math.round(left);if(x.done.length===1&&x.ids.length>1)x.endsAt=Math.min(x.endsAt,now()+LAST);x.fast=1;K.FX.play("solve");K.FX.confetti(70);if(x.done.length===1)K.ANN.line("first")}
  return g;
}
function onAct(p){
  const x=X(),id=p.pid;if(!x||!x.b||!x.b[id]||p.k!==x.k||K.H.phase!=="shift")return;const b=x.b[id];
  if(p.type==="sync"||p.type==="mv"&&p.n0>b.n){K.tell(id,{k:x.k,b});return}
  if(p.type!=="mv"||!Array.isArray(p.m)||now()<x.startsAt-400||now()>x.endsAt+GRACE)return;
  /* moves this TV already has are skipped, so a phone can send them twice */
  p.m.slice(Math.max(0,b.n-p.n0),60).every(m=>Array.isArray(m)&&play(x,id,m));soonCast(id);
}
const here=x=>{const on=new Set(Q.here());return x.ids.filter(p=>on.has(p))};
/* who walks in: they only ask for something at least one store still has, and mostly for what many of them have */
function line(x,t){
  const L=lv(x),most=L.rush||x.ids.length>5?2:1,stay=L.rush?13000:20000;let ch=false;
  x.cust=x.cust.filter(c=>{if(t<c.gone)return true;ch=true;if(!x.cust.some(d=>d!==c&&!d.by))x.came=Math.max(x.came,t+(L.rush?900:2600));return false});
  if(t>=x.came&&x.cust.filter(c=>!c.by).length<most&&x.cust.length<3&&x.endsAt-t>7000){
    const n={},open=x.ids.filter(p=>!x.done.includes(p));open.forEach(p=>S.THEMES[L.theme].forEach((_,i)=>{if(S.has(x.b[p],i))n[i]=(n[i]||0)+1}));x.cust.forEach(c=>delete n[c.t]);if(Object.keys(n).length>1)delete n[x.was];
    const top=Math.max(0,...Object.values(n)),l=Object.keys(n).filter(i=>n[i]>=top/2);
    if(l.length){const w=Number(l[K.rnd(l.length)]);x.was=w;x.cust.push({id:++x.cid,t:w,who:WHO[(x.cid*5+x.k*3+x.seed)%WHO.length],at:t,gone:t+stay});x.came=t+(L.rush?3500:9000);ch=true;Q.rec("ding",{vol:.3},"vote")}
  }
  return ch;
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||K.mode!=="host"||h.phase!=="shift")return;const x=h.ext;if(!x||!x.b)return;const t=now();x.seen=t;
  if(t<x.startsAt){const s=Math.ceil((x.startsAt-t)/1000);if(s!==x.cd){x.cd=s;if(s<=3){K.ANN.count(s);const e=document.getElementById("gdTimer");if(e)e.textContent=String(s)}}return}
  if(x.cd!==0){x.cd=0;K.ANN.say("go");K.FX.play("whoosh");K.renderHost();K.broadcast()}
  const left=Q.tvClock("gdTimer",x,10),ch=line(x,t);if(ch||x.fast)paintLine(x);
  const l=Object.keys(dirty);l.forEach(p=>paintStore(x,p));if(ch||x.fast||l.length){x.cast=1;dirty={}}
  if(x.cast&&(x.fast||ch||t-castAt>900)){x.cast=x.fast=0;castAt=t;K.broadcast()}
  const on=here(x);if(on.length&&on.every(p=>x.done.includes(p))){x.allAt=x.allAt||t+1800}else x.allAt=0;
  if(x.allAt&&t>x.allAt||left*1000<-GRACE)close();
}
function close(){
  const x=X();if(!x||K.H.phase!=="shift")return;const cash={},solo=x.ids.length<2,r={};
  x.ids.forEach(p=>{cash[p]=sum(x,p);x.total[p]+=cash[p];r[p]={cash:cash[p],sold:x.b[p].sold,tip:x.tip[p]||0,clear:x.bonus[p]||0,left:S.left(x.b[p])}});
  const rank=x.ids.slice().sort((a,b)=>cash[b]-cash[a]),vals=[...new Set(rank.map(p=>cash[p]))].filter(n=>n>0),rp={};
  rank.forEach(p=>{const i=vals.indexOf(cash[p]);rp[p]=i>=0&&i<3?3-i:0;x.score[p]+=rp[p]});K.addScores(rp);
  if(x.ch){const s={};x.ids.forEach(p=>s[p]=(solo?x.done.includes(p):cash[p]>0)?cash[p]:null);GN_LIVES.lose(x.ch,GN_LIVES.half(s).filter(p=>!x.done.includes(p)))}
  x.hist.push({r,rank,rp,lost:x.ch?x.ch.last.slice():[]});x.endsAt=0;x.cust=[];K.setPhase("count");K.FX.play(x.done.length?"win":"buzzer");
}
const over=x=>x.ch?GN_LIVES.out(x.ch).length>0||x.k+1>=MOST:x.k+1>=x.shifts;
function next(){
  const x=X();if(!x||K.H.phase!=="count")return;if(!over(x))return open();
  const most=x.ch?Math.max(...x.ch.u.map(u=>u.h)):0,l=x.ids.filter(p=>!x.ch||GN_LIVES.left(x.ch,p)===most),top=Math.max(...l.map(p=>x.total[p]));
  x.champs=top>0?l.filter(p=>x.total[p]===top):[];x.rank=x.ids.slice().sort((a,b)=>(x.ch?GN_LIVES.left(x.ch,b)-GN_LIVES.left(x.ch,a):0)||x.total[b]-x.total[a]);
  const rp={};x.champs.forEach(p=>rp[p]=2);K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
/* ---------- computer players ---------- */
function cpu(pid){
  const x=X();if(!x||!x.b||!x.b[pid]||K.H.phase!=="shift"||now()<x.startsAt||now()>x.endsAt)return null;const b=x.b[pid];if(!S.left(b))return null;
  const q=1.5-(K.cpu.skill||.6);if(!K.cpu.soon(pid,"g"+x.k+"."+b.n,1.3+q,2.2+1.5*q))return null;
  const at=now()-x.startsAt,m=x.dry[pid]>16?null:S.think(b,Math.random);return {type:"mv",k:x.k,n0:b.n,m:[m?[...m,at]:["s",at]]};
}
function pub(){
  const x=X();if(!x||!x.b)return null;const map=f=>Object.fromEntries(x.ids.map(p=>[p,f(p)])),h=x.hist[x.hist.length-1],ph=K.H.phase;
  return {level:x.level,k:x.k,ids:x.ids,seed:x.seed,shakes:x.shakes,sets:sets(x),startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),n:map(p=>x.b[p].n),tip:x.tip,bonus:x.bonus,done:x.done,cust:x.cust.map(c=>({id:c.id,t:c.t,who:c.who,by:c.by||null})),
    last:ph!=="shift"&&h?h:null,over:ph==="count"?over(x):false,total:x.total,champs:x.champs||null};
}

/* ---------- drawing ---------- */
const item=(th,t,cls)=>K.el("span",{class:"gd-i "+th+(cls?" "+cls:""),style:"background-position:"+(t%6*20)+"% "+(Math.floor(t/6)*100/3).toFixed(3)+"%","aria-hidden":"true"});
/* One shelf: what's in front, and a dim look at what's behind it. */
function shelf(x,s,i,mk){
  const el=K.el,L=lv(x),th=L.theme,f=s.l[0]||[],back=s.l[1]||[],e=el("div",{class:"gd-sh"+(s.c<2?" rack":"")+(s.k?" lock":""),"data-s":String(i)});
  for(let j=0;j<s.c;j++){const v=f[j];e.append(el("span",{class:"gd-sl"},back[j]!=null&&!L.dark?item(th,back[j],"bk"):null,v!=null?mk?mk(v,j):item(th,v):null))}
  const deep=s.l.length-1;if(deep>(L.dark?0:1))e.append(el("small",{class:"gd-deep",text:"+"+(L.dark?deep:deep-1),title:"More rows behind"}));
  if(s.k)e.append(el("span",{class:"gd-chain"},el("b",{text:"🔒 "+s.k+(s.k>1?" more sales":" more sale")})));return e;
}

/* ---------- the TV ---------- */
const many=x=>x.ids.length>6;
function store(x,p){
  const el=K.el,b=x.b[p],done=x.done.includes(p),pc=Math.round(b.sold/sets(x)*100),head=el("div",{class:"gd-hd"},K.pic(p,done?"win":"idle","sm"),el("p",null,el("b",{text:K.nameOf(p)}),x.ch?Q.hearts(GN_LIVES.left(x.ch,p),x.ch.max):null),el("strong",{text:money(sum(x,p))}));
  const e=el("section",{class:"gd-store"+(done?" done":""),"data-p":p},head);
  if(!many(x))e.append(done?el("p",{class:"gd-clean",text:"Store's clean!"}):el("div",{class:"gd-mini"},...b.s.map((s,i)=>shelf(x,s,i))));
  e.append(el("i",{class:"gd-bar",role:"img","aria-label":pc+"% sold"},el("u",{style:"width:"+pc+"%"})));return e;
}
function paintStore(x,p){const e=document.querySelector('.gd-kit .gd-store[data-p="'+CSS.escape(p)+'"]');if(!e)return;const was=Number(e.dataset.sold||0),n=store(x,p);n.dataset.sold=x.b[p].sold;if(x.b[p].sold>was&&!x.done.includes(p))n.classList.add("sale");e.replaceWith(n)}
function tickets(x){
  const el=K.el,l=x.cust.slice(0,2).map(c=>el("div",{class:"gd-tick"+(c.by?" got":"")},item(lv(x).theme,c.t),el("p",null,el("b",{text:c.by?K.nameOf(c.by)+" got it!":c.who}),el("span",{text:c.by?"+"+money(S.TIP)+" tip":"Wants: "+what(x,c.t)})),c.by?null:el("i",{class:"gd-wait",style:"animation-duration:"+(c.gone-c.at)+"ms;animation-delay:"+(c.at-now())+"ms"})));
  if(!l.length)l.push(el("p",{class:"gd-none",text:now()<x.startsAt?"The customers are still outside.":"Nobody at the counter. Keep sorting."}));return l;
}
function paintLine(x){const e=document.getElementById("gdLine");if(e)e.replaceChildren(...tickets(x))}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x||!x.b)return;const L=lv(x),t=now();
  if(h.phase==="shift"){
    const wait=t<x.startsAt;dirty={};
    main.append(el("div",{class:"gd-kit"+(wait?" wait":"")},el("div",{class:"gd-side"},el("div",{class:"gd-top"},el("p",{class:"eyebrow"},el("span",{text:L.name}),el("span",{text:SHIFT[x.k]||"Shift "+(x.k+1)})),el("p",{class:"gd-lab",text:wait?"Look at your phone":x.done.length?K.nameOf(x.done[0])+" cleared the store! Hurry up!":"The doors open in"}),el("div",{class:"timer",id:"gdTimer",text:wait?String(Math.min(9,Math.ceil((x.startsAt-t)/1000))):K.fmt(Math.max(0,(x.endsAt-t)/1000))})),
      el("div",{class:"gd-line"},el("h3",{text:"At the counter"}),el("div",{id:"gdLine"},...tickets(x))),el("p",{class:"gd-tip",text:L.tip})),
      el("div",{class:"gd-stores n"+Math.min(7,x.ids.length)+(x.ids.length<13?" mid":"")},...x.ids.slice(0,30).map(p=>{const e=store(x,p);e.dataset.sold=x.b[p].sold;return e}))));return;
  }
  if(h.phase==="count"){
    const c=x.hist[x.hist.length-1],top=c.rank[0],solo=x.ids.length<2,any=c.r[top].cash>0,clean=x.done.length,tb=el("tbody");
    c.rank.slice(0,8).forEach(p=>{const r=c.r[p];tb.append(el("tr",{class:c.lost.includes(p)?"lost":p===top&&any?"top":""},el("th",{scope:"row"},el("span",{class:"gd-nm"},K.pic(p,c.lost.includes(p)?"lose":"idle","sm"),el("span",null,el("b",{text:K.nameOf(p)}),x.ch?Q.hearts(GN_LIVES.left(x.ch,p),x.ch.max):null))),el("td",{text:String(r.sold)}),el("td",{text:r.tip?money(r.tip):"·"}),el("td",{text:r.clear?money(r.clear):r.left+" left"}),el("td",null,el("b",{text:money(r.cash)}))))});
    main.append(el("div",{class:"gd-count"},Q.shot(top,any?"win":"lose","med",K.nameOf(top)),el("div",{class:"gd-card"},el("p",{class:"eyebrow",text:L.name+" · "+(SHIFT[x.k]||"Shift "+(x.k+1))}),
      el("p",{class:"verdict "+(any&&(!solo||clean)?"win":"lose"),text:solo?clean?"You cleared the whole store!":"Customers saw the mess!":any?K.nameOf(top)+" ran that store!":"Nobody sold a thing."}),
      el("table",{class:"gd-tab"+(c.rank.length>5?" small":"")},el("thead",null,el("tr",null,...["","Sets sold","Tips","Cleared","Money"].map(q=>el("th",{scope:"col",text:q})))),tb),c.rank.length>8?el("p",{class:"sub",text:"and "+(c.rank.length-8)+" more"}):null,
      x.ch?el("p",{class:"gd-said",text:GN_LIVES.said(x.ch)}):null,el("button",{class:"btn-big",text:over(x)?"Count the register":"Next shift",onclick:next}))));return;
  }
  if(h.phase==="result"){
    const c=x.champs,sb=K.scoreboard(),solo=x.ids.length<2,ul=el("ol",{class:"gd-final"});
    x.rank.slice(0,10).forEach(p=>ul.append(el("li",{class:c.includes(p)?"top":""},K.pic(p,c.includes(p)?"win":"idle","sm"),el("b",{text:K.nameOf(p)}),x.ch?Q.hearts(GN_LIVES.left(x.ch,p),x.ch.max):el("span"),el("strong",{text:money(x.total[p])}))));
    main.append(el("p",{class:"verdict win",text:!c.length?"Nobody got paid.":solo?"You made "+money(x.total[c[0]])+"!":c.length>1?"It's a tie!":K.nameOf(c[0])+" gets the keys to the store!"}),el("p",{class:"reveal-line",text:!c.length?"Miss Opal is going to remember this.":solo?"Over "+(x.k+1)+(x.k?" shifts. ":" shift. ")+"Miss Opal almost smiled.":"Miss Opal says you can come back tomorrow. That's the highest praise she has."}),
      el("div",{class:"gd-champs"},...c.slice(0,3).map(p=>Q.shot(p,"win","med",K.nameOf(p)))),el("div",{class:"panel"},el("h3",{text:"The register"}),ul,x.rank.length>10?el("p",{class:"sub",text:"and "+(x.rank.length-10)+" more"}):null));
    sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Each shift: most money +3, then +2, +1. Winning the night +2."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- the phones ---------- */
let pad=null;
const clockOf=p=>Q.tvNow(p.x);
function build(s){
  const x=s.ext,el=K.el,me=K.P.pid,p={key:s.round+"|"+x.k,x,q:[],sel:null,sent:0,asked:0,served:{},b:x.n[me]?null:S.open(x.level,x.k,x.seed,x.shakes)};
  p.cash=el("b",{class:"gd-cash",text:"$0"});p.time=el("b",{class:"gd-time",text:""});p.want=el("div",{class:"gd-want"});p.board=el("div",{class:"gd-board",role:"group","aria-label":"Your shelves"});p.msg=el("p",{class:"gd-msg","aria-live":"polite",text:"Tap something, then tap a shelf."});
  p.shake=el("button",{type:"button",class:"gd-shake",onclick:()=>{if(!ready(p))return;p.sel=null;done(p,["s",at(p)])}});
  p.veil=el("div",{class:"gd-veil"},el("b"),el("span"));
  p.box=el("div",{class:"gd-ph"},el("div",{class:"gd-hud"},p.time,p.want,p.cash),el("div",{class:"gd-wrap"},p.board,p.veil),el("div",{class:"gd-foot"},p.msg,p.shake));
  hands(p);paint(p);beat(p);p.iv=setInterval(()=>{if(pad!==p){clearInterval(p.iv);return}beat(p)},200);return p;
}
const at=p=>Math.max(0,Math.round(clockOf(p)-p.x.startsAt)),live_=p=>{const t=clockOf(p);return t>=p.x.startsAt&&t<p.x.endsAt},ready=p=>!!p.b&&live_(p)&&S.left(p.b)>0;
function send(p){if(!p.q.length)return;p.sent=performance.now();K.act("mv",{k:p.x.k,n0:p.b.n-p.q.length,m:p.q.slice(0,40)})}
function done(p,m){
  const b=p.b,g=S.play(b,m);if(!g){K.FX.play("reject");K.FX.vibrate([40,30,40]);return null}
  p.q.push(m);const wait=260-(performance.now()-p.sent);clearTimeout(p.tm);if(wait<=0)send(p);else p.tm=setTimeout(()=>{if(pad===p)send(p)},wait);
  if(g.shook){K.FX.play("boing");K.FX.vibrate([60,40,60]);say(p,b.shakes?b.shakes+(b.shakes>1?" shakes left.":" shake left."):"From now on, a shake costs "+money(S.SHAKE)+".");paint(p,"shook");return g}
  const ch=new Set([m[0],m[2],...g.open]);if(g.open.length)b.s.forEach((s,i)=>{if(s.k)ch.add(i)});if(g.sold.length)b.s.forEach((s,i)=>{if(s.k)ch.add(i)});
  ch.forEach(i=>draw(p,i,g));top(p);
  if(g.sold.length){K.FX.play("accept");K.FX.vibrate([20,30,50]);say(p,(b.run>1?b.run+" in a row! ":"Sold! ")+"+"+money(g.pay),"good");flash(p,g.sold.length?m[2]:m[0],"+"+money(g.pay))}
  else{K.FX.play("tap");K.FX.vibrate(12);if(S.stuck(b))say(p,"No room anywhere. Shake the shelves!","bad");else if(g.next.length)say(p,"Look what was back there.")}
  if(g.open.length)say(p,"The chain's off!","good");
  if(g.done){send(p);K.FX.play("win");K.FX.confetti(90);K.FX.vibrate([40,60,40,60,140])}
  return g;
}
const say=(p,t,c)=>{p.msg.textContent=t;p.msg.className="gd-msg"+(c?" "+c:"")};
function flash(p,i,t){const e=p.board.children[i];if(!e)return;const f=K.el("span",{class:"gd-pop",text:t});e.append(f);setTimeout(()=>f.remove(),900)}
function draw(p,i,g){
  const b=p.b,s=b.s[i],L=lv(p.x),names=S.THEMES[L.theme],e=shelf(p.x,s,i,(v,j)=>{const on=p.sel&&p.sel[0]===i&&p.sel[1]===j;return K.el("button",{type:"button",class:"gd-b"+(on?" on":"")+(g&&g.to===i&&g.at===j&&!g.sold.length?" in":""),"data-j":String(j),"aria-pressed":String(!!on),"aria-label":names[v]+", shelf "+(i+1),disabled:s.k?"":null},item(L.theme,v))});
  if(!s.k&&S.room(s)){const to=K.el("button",{type:"button",class:"gd-to","aria-label":"Put it on shelf "+(i+1),tabindex:p.sel&&p.sel[0]!==i?"0":"-1"});e.append(to)}
  if(p.sel&&p.sel[0]!==i&&S.room(s))e.classList.add("open");if(g&&g.next.includes(i))e.classList.add("next");if(g&&g.open.includes(i))e.classList.add("freed");
  const old=p.board.children[i];if(old)old.replaceWith(e);else p.board.append(e);
}
function paint(p,cls){p.board.textContent="";p.board.className="gd-board s"+(p.b?p.b.s.length:0)+(cls?" "+cls:"");if(p.b)p.b.s.forEach((_,i)=>draw(p,i));top(p)}
function top(p){
  const b=p.b,x=p.x,me=K.P.pid;if(!b)return;p.cash.textContent=money(b.cash+(x.tip[me]||0)+(x.bonus[me]||0));
  const k=Math.max(0,b.shakes);p.shake.replaceChildren(K.el("b",{text:"Shake the shelves"}),K.el("small",{text:k?k+" left":"costs "+money(S.SHAKE)}));p.shake.classList.toggle("now",S.stuck(b));
}
function wants(p){
  const x=p.x,me=K.P.pid,l=x.cust.filter(c=>!c.by),key=l.map(c=>c.id).join();
  if(key!==p.wk){p.wk=key;const th=lv(x).theme;p.want.replaceChildren(...(l.length?[...l.slice(0,2).map(c=>K.el("span",{class:"gd-ask",role:"img","aria-label":"Wanted: "+what(x,c.t)},item(th,c.t))),K.el("small",{text:"+"+money(S.TIP)})]:[K.el("small",{text:p.b?p.b.sold+" of "+x.sets+" sold":""})]))}
  else if(!l.length&&p.b&&p.want.firstChild)p.want.firstChild.textContent=p.b.sold+" of "+x.sets+" sold";
  x.cust.forEach(c=>{if(c.by&&!p.served[c.id]){p.served[c.id]=1;if(c.by===me){say(p,"You got the "+money(S.TIP)+" tip!","good");K.FX.play("solve")}}});
}
function beat(p){
  const x=p.x,t=clockOf(p),me=K.P.pid,v=p.veil,show=(a,b)=>{v.hidden=false;v.children[0].textContent=a;v.children[1].textContent=b};
  if(!p.b){show("…","Getting your store back");if(performance.now()-p.asked>1200){p.asked=performance.now();K.act("sync",{k:x.k})}return}
  const l=(x.endsAt-t)/1000;p.time.textContent=K.fmt(Math.max(0,t<x.startsAt?(x.endsAt-x.startsAt)/1000:l));p.time.classList.toggle("hurry",l<=10&&l>0);
  if(p.q.length&&performance.now()-p.sent>1500)send(p);wants(p);
  if(t<x.startsAt){const s=Math.ceil((x.startsAt-t)/1000);show(s>3?"Get ready":String(s),s>3?lv(x).say:"Three of a kind, and it's sold")}
  else if(!S.left(p.b))show("Store's clean!",x.done[0]===me||!x.done.length?"You were first. Watch everybody else sweat.":"Nice work. Look up at the TV.");
  else if(l<=0){if(p.sel){p.sel=null;paint(p)}show("Time!","The doors are open")}
  else v.hidden=true;
}
/* Tap something, then a shelf. Or drag it there. */
function hands(p){
  const B=p.board;let d=null;
  const pick=(i,j)=>{const was=p.sel;p.sel=was&&was[0]===i&&was[1]===j?null:[i,j];K.FX.play("tap");K.FX.vibrate(8);p.b.s.forEach((_,k)=>draw(p,k))};
  const put=i=>{const f=p.sel;if(!f)return;p.sel=null;const ok=i!==f[0]&&S.can(p.b,f[0],f[1],i);p.b.s.forEach((_,k)=>draw(p,k));if(ok)done(p,[f[0],f[1],i,at(p)])};
  const spot=e=>{const s=e&&e.closest&&e.closest(".gd-sh");return s&&B.contains(s)?Number(s.dataset.s):-1};
  const touch=(i,j)=>{if(p.sel&&p.sel[0]!==i&&S.room(p.b.s[i])>0)return put(i);if(j>=0)return pick(i,j);if(p.sel){if(i===p.sel[0])return pick(i,p.sel[1]);K.FX.play("reject");say(p,p.b.s[i].k?"That one's chained up.":"No room on that shelf.","bad")}else say(p,p.b.s[i].k?"That one's chained up.":"Pick something up first.")};
  B.addEventListener("pointerdown",e=>{if(!ready(p)||d||e.button)return;const i=spot(e.target),b=e.target.closest(".gd-b");if(i<0)return;e.preventDefault();d={id:e.pointerId,i,j:b&&!b.disabled?Number(b.dataset.j):-1,x:e.clientX,y:e.clientY,on:false};try{B.setPointerCapture(e.pointerId)}catch(_){}});
  B.addEventListener("pointermove",e=>{
    if(!d||e.pointerId!==d.id||d.j<0)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>9){d.on=true;const v=p.b.s[d.i].l[0][d.j];p.sel=[d.i,d.j];p.b.s.forEach((_,k)=>draw(p,k));d.g=item(lv(p.x).theme,v,"gd-ghost");document.body.append(d.g)}
    if(d.on){d.g.style.transform="translate("+e.clientX+"px,"+e.clientY+"px) translate(-50%,-72%)";const o=spot(document.elementFromPoint(e.clientX,e.clientY));if(o!==d.o){[...B.children].forEach((c,k)=>c.classList.toggle("over",k===o&&c.classList.contains("open")));d.o=o}}
  });
  const end=e=>{if(!d||e.pointerId!==d.id)return;const q=d;d=null;if(q.g)q.g.remove();if(!ready(p)){p.sel=null;return}if(!q.on){if(e.type==="pointerup")touch(q.i,q.j);return}const o=e.type==="pointerup"?spot(document.elementFromPoint(e.clientX,e.clientY)):-1;if(o<0||o===q.i){p.sel=null;p.b.s.forEach((_,k)=>draw(p,k))}else put(o)};
  B.addEventListener("pointerup",end);B.addEventListener("pointercancel",end);B.addEventListener("contextmenu",e=>e.preventDefault());
  /* a keyboard or a screen reader: the same two steps */
  B.addEventListener("click",e=>{if(e.detail||!ready(p))return;const i=spot(e.target),b=e.target.closest(".gd-b");if(i<0)return;touch(i,b?Number(b.dataset.j):-1);const f=p.board.children[i];const n=f&&f.querySelector("button");if(n)n.focus()});
}
const on=s=>s.phase==="shift"&&s.ext&&s.ext.ids.includes(K.P.pid);
/* what the TV already has comes off the list; if it has something else, its copy is the one that counts */
function catchUp(p){const n=p.x.n[K.P.pid]||0;if(!p.b)return;const k=n-(p.b.n-p.q.length);if(k<0||k>p.q.length){p.b=null;p.q=[];p.sel=null;p.asked=0}else p.q.splice(0,k);top(p);beat(p)}
function live(v,s){if(!on(s)||!pad||!pad.box.isConnected||pad.key!==s.round+"|"+s.ext.k)return false;pad.x=s.ext;catchUp(pad);return true}
function onTell(d){if(!d||!d.b||!pad||pad.b||d.k!==pad.x.k)return;pad.b=d.b;pad.q=[];pad.sel=null;pad.sent=performance.now();paint(pad);beat(pad)}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;
  if(!x.ids.includes(me)){pad=null;v.append(el("p",{class:"sub",text:"You're watching this one. You get a seat in the next game."}));return}
  if(on(s)){if(!pad||pad.key!==s.round+"|"+x.k)pad=build(s);else{pad.x=s.ext;catchUp(pad)}v.append(pad.box);return}
  pad=null;
  if(s.phase==="count"&&x.last){
    const r=x.last.r[me],i=x.last.rank.indexOf(me),lost=x.last.lost.includes(me),solo=x.ids.length<2,row=(t,n)=>el("li",null,el("span",{text:t}),el("b",{text:n}));
    v.append(el("div",{class:"gd-end"},el("p",{class:"verdict "+(lost?"lose":"win"),text:lost?"You lose a chance!":solo?r.clear?"Store's clean!":"Time's up!":i===0&&r.cash?"You ran that store!":"You're still good."}),
      el("ul",{class:"gd-slip"},row("Sets sold",String(r.sold)),row("Tips",money(r.tip)),row("Cleared the store",r.clear?money(r.clear):r.left+" left"),el("li",{class:"sum"},el("span",{text:"This shift"}),el("b",{text:money(r.cash)}))),el("p",{class:"sub",text:x.over?"That was the last shift. Look up at the TV.":"The next shift has more to put away."})));return;
  }
  if(s.phase==="result"){const w=(x.champs||[]).includes(me);v.append(el("div",{class:"gd-end"},el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You win!":"You made "+money(x.total[me])}),el("p",{class:"sub",text:w?money(x.total[me])+" in the register. Miss Opal is almost smiling.":"The shelves look good, though."}),K.myScore(s)))}
}

function cine(p){
  const x=X();if(!x||!x.b)return null;const L=lv(x),who=K.cineCast(x.ids);
  if(p==="shift")return x.k?["act",{eyebrow:L.name,title:SHIFT[x.k]||"Shift "+(x.k+1),sub:"The Static came back. More shelves, more mess.",who:who.slice(0,5),mood:"think",cue:"transition",ms:x.show}]
    :["intro",{eyebrow:"Put It Back!",title:L.name,sub:L.say,who,sahab:"shock",where:Q.first(ID)?["Ceres, the asteroid belt","The last store before Jupiter"]:null,ms:x.show}];
  if(p==="count"){const c=x.hist[x.hist.length-1],t=c.rank[0];return ["act",{eyebrow:"The doors are open",title:x.done.length?K.nameOf(x.done[0])+" cleared it all":"Time!",sub:c.r[t].cash?"Most money: "+K.nameOf(t)+", "+money(c.r[t].cash)+".":"Nothing in the register.",who:who.slice(0,5),mood:x.done.length?"win":"shock",cue:x.done.length?"reward":"danger",ms:2400}]}
  if(p==="result"){const c=x.champs;return c.length?["win",{eyebrow:L.name,title:x.ids.length<2?money(x.total[c[0]]):c.length>1?"It's a tie!":K.nameOf(c[0])+" wins!",sub:x.ids.length<2?"In the register.":money(x.total[c[0]])+" in the register.",who:K.cineCast(c.slice(0,6)),sahab:"win"}]:["lose",{eyebrow:L.name,title:"Nobody got paid",sub:"The store's still a mess.",who}]}
  return null;
}
setInterval(tick,200);
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Put It Back!",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Everybody gets the same messed-up store on their own phone."},
    rules:["Everybody has the same messy shelves. Tap something, then tap the shelf where it goes, or drag it there.","Three of the same thing on one shelf are sold, and what was behind them comes forward. Sell again within six seconds and each sale pays more.","Customers show up on the TV. The first person to sell what they want gets a $25 tip. Clear the whole store for $50 and a dollar for every second left.","Stuck? Shake the shelves. You get three shakes each shift, and after that each one costs $20. The bottom half loses one of three chances, unless they cleared the store, and when somebody runs out, the night is over."]},
  defaults:{level:"corner",time:120,shifts:3,chances:"on"},
  levels:S.LEVELS.map(l=>({id:l.id,name:l.name,say:l.say,set:{level:l.id}})),
  upgrades:[{id:"goods-shake",icon:"🛒",name:"Extra Shake",say:"Put It Back! gives everybody one more shake each shift",max:2}],
  startPhase:"shift",cardPhases:["shift","count","result"],hud:"own",tour:{set:{time:90,shifts:2}},won(){return null},
  init(core){K=core;Q.init(core)},
  /* a saved game picks the shift up where it stopped */
  thaw(x){if(!x||!x.b||!x.endsAt)return;const d=now()-(x.seen||now())+4000;x.startsAt+=d;x.endsAt+=d;x.came+=d;x.cust.forEach(c=>{c.at+=d;c.gone+=d});x.allAt=0;x.cd=null;x.lastSec=null},
  auto(ph){const x=X();return x&&ph==="count"?{secs:13,label:over(x)?"The register":"Next shift",next:over(x)?"Count the register":"Next shift",go:next}:null},
  cfgRows,deal,pub,onAct,onTell,cpu,live,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():null,l=x&&x.level?lv(x).name:"Put It Back!";return {shift:["Put it back!",l],count:["Counting the money",l],result:["The register",l]}[ph]||null},
  music(ph){return ph==="result"?["party",.3]:["lobby",.14]},
  score(ph){return ph==="shift"?"main":"after"},
  test:{S}
};
})();
