/* Holler! (id "bingo"): bingo on the phones, with a hall on the TV. Sahab drops a ball, everybody looks for it on their own card, and the first
   one to fill the round's pattern hits the big button. Tapping while the ball is still up fills a plate: two bites pour gravy on a cousin's card,
   four buy a free square. The rules, the halls and the cards are in games/bingo-sim.js. tools/bingo-check.js plays them.
   The caller's voice is three long recordings (voice/bingo-*.mp3). AT says where each line starts and how long it is. */
(function(){
"use strict";
const ID="bingo",Q=window.GN_KIT,S=window.GN_BINGOSIM,WAIT=5000,PLATE=4,GRAVY=2,POINTS={first:3,next:2,near:1};
const AT={num:[0.0,1.24,1.39,1.15,2.69,1.11,3.95,1.19,5.28,1.15,6.58,1.13,7.87,1.1,9.12,1.06,10.33,1.11,11.59,1.11,12.85,1.11,14.11,1.15,15.41,1.26,16.82,1.23,18.2,1.22,19.57,1.39,21.11,1.34,22.6,1.25,24.01,1.29,25.45,1.08,26.68,1.21,28.04,1.25,29.44,1.32,30.91,1.34,32.4,1.4,33.94,1.43,35.52,1.3,36.97,1.2,38.32,1.29,39.76,1.06,40.97,1.39,42.51,1.32,43.98,1.39,45.52,1.4,47.07,1.48,48.7,1.46,50.3,1.4,51.85,1.31,53.31,1.34,54.8,1.01,55.96,1.29,57.4,1.31,58.86,1.35,60.37,1.4,61.91,1.48,63.54,1.51,65.2,1.49,66.85,1.35,68.35,1.49,69.99,1.22,71.36,1.37,72.88,1.48,74.51,1.46,76.12,1.42,77.69,1.48,79.31,1.49,80.95,1.47,82.57,1.38,84.1,1.46,85.71,1.23,87.08,1.34,88.57,1.38,90.1,1.46,91.71,1.46,93.32,1.52,94.99,1.45,96.59,1.44,98.18,1.32,99.65,1.44,101.25,1.12,102.52,1.24,103.91,1.38,105.44,1.4,106.99,1.45,108.59,1.44],food:[0.0,1.15,1.3,2.37,3.81,0.89,4.86,1.04,6.05,1.27,7.47,1.62,9.24,0.93,10.32,0.76,11.23,1.15,12.53,0.91,13.59,1.77,15.5,1.31,16.96,1.12,18.23,1.41,19.8,1.22,21.17,0.96,22.28,0.83,23.26,0.8,24.21,0.85,25.21,1.11,26.47,0.82,27.44,0.92,28.51,0.87,29.53,1.12,30.8,1.43,32.38,0.9,33.43,0.72,34.3,1.92,36.37,0.74,37.26,0.85,38.27,0.69,39.11,0.75,40.01,0.79,40.96,1.32,42.42,1.13,43.7,1.04,44.9,0.79,45.84,1.69,47.68,1.1,48.93,1.1],fact:[0.0,3.34,3.49,2.94,6.59,2.67,9.41,2.12,11.68,1.5,13.33,3.0,16.48,3.18,19.81,4.1,24.05,1.99,26.19,1.03,27.37,1.26,28.77,1.72,30.65,1.19,31.98,1.68,33.81,1.72,35.68,1.91,37.74,1.29,39.18,1.78,41.12,1.95,43.22,2.33,45.69,2.05,47.89,1.9,49.95,2.59,52.68,2.0,54.83,1.19,56.17,1.64,57.96,1.47,59.58,1.59,61.32,1.92,63.38,1.99,65.52,1.36,67.03,1.66,68.84,1.72,70.71,1.47,72.33,2.58,75.06,1.65,76.85,2.05,79.06,1.61,80.82,1.6,82.56,1.95]};
let K=null,dirty=false;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),hall=x=>S.HALL[x.hall],mod=(x,m)=>hall(x).mod===m;
const memo={},cardOf=(x,pid)=>{const k=[x.hall,x.seed,x.idx,pid].join("|");return memo[k]||(memo[k]=S.card(hall(x),x.seed,x.idx,pid))};
const need=(x,pid)=>S.togo(S.seen(x.marks[pid],x.order),x.pat);
const push=()=>{dirty=false;K.broadcast();K.renderHost()};
const hit=(x,pid)=>x.now.filter(v=>cardOf(x,pid).includes(v)),got=(x,pid,v)=>x.marks[pid]>>cardOf(x,pid).indexOf(v)&1;
const open=x=>K.H.phase==="call"&&now()>=x.startsAt;

/* ---------- a game ---------- */
function cfgRows(box,c,set,segRow){
  box.append(segRow("How fast Sahab calls",[[1.35,"Easy"],[1,"Regular"],[.72,"Fast"]],c.pace,set("pace")),
    segRow("If you miss one",[["on","It glows"],["off","You're on your own"]],c.glow,set("glow")));
  GN_LIVES.row(box,c,set,segRow,"The half of the room that's furthest from the pattern loses one each round.");
}
async function deal(ids){
  const c=K.cfg(ID),cards={};ids.forEach(id=>cards[id]={on:true});
  const h=S.HALL[c.hall]?c.hall:"ring",r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  const x=K.H.ext={hall:h,seed:K.H.code+"|"+r.round+"|"+K.rnd(1e8),idx:-1,pace:c.pace||1,glow:c.glow!=="off"&&S.HALL[h].mod!=="dark",ids:ids.slice(),score:{},plate:{},done:[],news:null};
  const bite=Math.min(PLATE,Q.perk("bingo-bite"));ids.forEach(id=>{x.score[id]=0;x.plate[id]=bite});
  if(GN_LIVES.on(c))x.ch=GN_LIVES.make(ids.map(id=>({id,name:K.nameOf(id)})),Q.full());
  x.rounds=Math.min(5,Number(c.rounds)||(x.ch?5:3));start();
}
function start(){
  const x=X(),i=++x.idx,show=i?2600:4600;
  Object.assign(x,{pat:hall(x).pats[i%5],marks:{},order:"01234",out:[],now:[],prev:[],wild:0,n:0,k:0,wins:[],winAt:0,gravy:{},grab:null,news:null,over:0,show});x.ids.forEach(id=>x.marks[id]=S.ONE);
  x.startsAt=now()+show+300;x.nextAt=x.startsAt+900;x.ballAt=0;K.setPhase("call");
}
const clockMs=x=>7000*x.pace*(hall(x).quick||1)*(1+.1*Q.perk("clock"));
/* The next ball, or two, or every number that ends the same way. */
function drop(x){
  const h=hall(x),R=Math.random,cards={},out=new Set(x.out);x.ids.forEach(id=>cards[id]=cardOf(x,id));
  const pull=()=>{const v=S.next(h,cards,x.marks,x.pat,out,x.order,R);if(v>=0)out.add(v);return v};
  x.k++;if(h.mod==="wind"&&x.k>1&&x.k%4===1){const o=x.order;x.order=S.gust(o,R);const a=o.split("").filter((c,i)=>x.order[i]!==c).map(c=>S.L[c]);say(x,"💨 "+a.join(" and ")+" traded places!");K.FX.play("whoosh")}
  if(h.mod==="grab"&&x.k%5===0)grab(x);
  let l=[pull()];x.wild=0;
  if(l[0]<0){if(!x.over){x.over=1;x.nextAt=now()+12000;say(x,"The cage is empty. Check your card!");return push()}return finish()}
  if(h.mod==="twins"){const b=pull();if(b>=0)l.push(b)}
  if(h.mod==="wild"&&x.k%4===0){x.wild=(l[0]+1)%10+1;for(let v=0;v<h.per*5;v++)if((v+1)%10===x.wild-1&&!out.has(v)){out.add(v);l.push(v)}}
  x.prev=x.now.slice(-1).concat(x.prev).slice(0,3);x.now=l;x.out=[...out];x.n++;x.ballAt=now();x.nextAt=x.ballAt+clockMs(x);
  if(x.news&&x.n>x.news.n+1)x.news=null;speak(x);push();
}
const say=(x,t,pid)=>{x.news={t,pid:pid||null,n:x.n,at:now()}};
/* The Static takes one marked square from whoever is closest. They only have to tap it again. */
function grab(x){
  const l=x.ids.filter(id=>S.bits(x.marks[id])>1&&need(x,id)>0),low=Math.min(...l.map(id=>need(x,id)));if(!l.length||low>3)return;
  const c=l.filter(id=>need(x,id)===low),id=c[K.rnd(c.length)],a=S.near(S.seen(x.marks[id],x.order),x.pat),cells=[];
  for(let i=0;i<25;i++)if(i!==S.FREE&&x.marks[id]>>i&1&&a>>i&1)cells.push(i);if(!cells.length)return;
  const cell=cells[K.rnd(cells.length)];x.marks[id]&=~(1<<cell);x.grab={pid:id,cell,n:x.k};say(x,"The Static grabbed a square off "+K.nameOf(id)+"'s card!",id);K.FX.play("reject");
}
function onAct(p){
  const x=X(),id=p.pid;if(!x||K.H.phase!=="call"||p.idx!==x.idx||!(id in x.marks)||!open(x))return;const won=x.wins.includes(id);
  if(p.type==="mark"){
    const c=p.c|0,v=cardOf(x,id)[c];if(!(v>=0)||!x.out.includes(v)||x.marks[id]>>c&1)return;x.marks[id]|=1<<c;
    if(x.now.includes(v)&&!x.winAt)x.plate[id]=Math.min(PLATE,x.plate[id]+1);dirty=true;return;
  }
  if(p.type==="holler"){
    if(won||need(x,id)>0)return;x.wins.push(id);const first=x.wins.length===1;
    if(first){x.winAt=now()+WAIT;x.news=null;K.FX.play("solve");K.FX.confetti(90);Q.rec("crowd-victory",{vol:.35,len:2.4})}else{K.FX.play("accept");K.FX.confetti(30)}
    if(x.wins.length>=x.ids.length)x.winAt=now()+1200;return push();
  }
  if(x.winAt||won)return;
  if(p.type==="gravy"){
    const to=p.to,g=x.gravy[to];if(to===id||!(to in x.marks)||x.plate[id]<GRAVY||g&&x.n-g.n<4)return;
    const a=S.near(S.seen(x.marks[to],x.order),x.pat),rows=[0,1,2,3,4].filter(r=>a>>r*5&31&~(r===2?4:0));x.plate[id]-=GRAVY;
    x.gravy[to]={row:rows[K.rnd(rows.length)],n:x.n,by:id,id:(x.gid=(x.gid||0)+1),size:5-Math.min(2,Q.perk("bingo-bib"))};say(x,K.nameOf(id)+" poured gravy on "+K.nameOf(to)+"'s card!",id);Q.rec("slime",{vol:.4},"boing");return push();
  }
  if(p.type==="free"){
    const c=p.c|0;if(x.plate[id]<PLATE||c<0||c>24||x.marks[id]>>c&1)return;x.plate[id]=0;x.marks[id]|=1<<c;say(x,K.nameOf(id)+" cleaned the plate and took a free square.",id);K.FX.play("accept");return push();
  }
}
function finish(){
  const x=X(),left={},pts={},rank={};if(K.H.phase!=="call")return;
  x.ids.forEach(id=>{const t=left[id]=need(x,id),w=x.wins.indexOf(id);pts[id]=w===0?POINTS.first:w>0?POINTS.next:t<=1?POINTS.near:0;x.score[id]+=pts[id];rank[id]=w>=0?100:-t});K.addScores(pts);
  if(x.ch)GN_LIVES.lose(x.ch,GN_LIVES.half(rank));
  x.done.push({pat:x.pat,wins:x.wins.slice(),left,pts,balls:x.n});x.now=[];K.setPhase("round");
}
const last=x=>x.ch&&GN_LIVES.out(x.ch).length>0||x.idx+1>=x.rounds;
function next(){
  const x=X();if(K.H.phase!=="round")return;if(!last(x))return start();
  const most=x.ch?Math.max(...x.ch.u.map(u=>u.h)):0,l=x.ids.filter(id=>!x.ch||GN_LIVES.left(x.ch,id)===most),best=Math.max(...l.map(id=>x.score[id]));
  x.champs=l.filter(id=>x.score[id]===best);const rp={};x.champs.forEach(id=>rp[id]=2);K.addScores(rp);K.H.reveal={rp};K.setPhase("result");
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="call"||K.mode!=="host")return;const x=h.ext;if(!x||!x.marks)return;const t=now();
  if(dirty)push();if(t<x.startsAt)return;if(x.winAt){if(t>=x.winAt)finish();return}
  /* nobody has to wait for the clock once every person has found the ball */
  const ppl=x.ids.filter(id=>!K.cpu.is(id)),has=ppl.filter(id=>hit(x,id).length),done=has.length&&has.every(id=>hit(x,id).every(v=>got(x,id,v)));
  if(t>=x.nextAt||x.n&&!x.over&&done&&t-x.ballAt>Math.min(4200,clockMs(x)*.6))drop(x);
}
/* Computer players look at their card a moment longer than people do, and they holler late. */
function cpu(pid){
  const x=X();if(!x||K.H.phase!=="call"||!open(x)||!(pid in x.marks)||x.wins.includes(pid))return null;const c=cardOf(x,pid),k=x.idx+"."+x.n;
  const g=x.gravy[pid],wet=g&&!K.cpu.soon(pid,"g"+g.id,3,6);
  if(!need(x,pid)&&!wet&&K.cpu.soon(pid,"h"+x.idx,3.2,7))return {type:"holler",idx:x.idx};
  if(x.winAt)return null;
  if(!wet){const v=c.find((v,i)=>v>=0&&x.out.includes(v)&&!(x.marks[pid]>>i&1)&&K.cpu.soon(pid,"m"+x.idx+"."+v+(x.grab&&x.grab.pid===pid&&x.grab.cell===i?"s"+x.grab.n:""),1.6,x.pace*(9-3*(K.cpu.skill||.5))));if(v!=null)return {type:"mark",idx:x.idx,c:c.indexOf(v)}}
  if(x.plate[pid]>=PLATE&&K.cpu.soon(pid,"f"+k,3,30)){const a=S.near(S.seen(x.marks[pid],x.order),x.pat),l=[];for(let i=0;i<25;i++){const at=Math.floor(i/5)*5+x.order.indexOf(String(i%5));if(!(x.marks[pid]>>i&1)&&a>>at&1)l.push(i)}if(l.length>1)return {type:"free",idx:x.idx,c:l[0]}}
  if(x.plate[pid]>=GRAVY&&x.n>4&&K.cpu.soon(pid,"p"+k,4,70)){const o=x.ids.filter(i=>i!==pid&&!(x.gravy[i]&&x.n-x.gravy[i].n<6)).sort((a,b)=>need(x,a)-need(x,b))[0];if(o)return {type:"gravy",idx:x.idx,to:o}}
  return null;
}
function pub(){
  const x=X();if(!x||!x.marks)return null;const d=x.done[x.done.length-1]||null;
  return {hall:x.hall,seed:x.seed,idx:x.idx,rounds:x.rounds,pat:x.pat,marks:x.marks,order:x.order,out:x.out,now:x.now,wild:x.wild,prev:x.prev,n:x.n,over:x.over,startsAt:x.startsAt,ballAt:x.ballAt,snap:now(),
    wins:x.wins,winAt:x.winAt,plate:x.plate,gravy:x.gravy,grab:x.grab,glow:x.glow,score:x.score,last:d,champs:x.champs||null};
}

/* ---------- the caller ---------- */
const bufs={},asked={};
function load(k){
  const b=K.FX.bus&&K.FX.bus();if(!b||asked[k])return;asked[k]=1;
  fetch("voice/bingo-"+k+".mp3?v=1").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>b.ctx.decodeAudioData(d)).then(q=>{bufs[k]=q}).catch(()=>{setTimeout(()=>{asked[k]=0},15000)});
}
const tape=x=>{const k=hall(x).kind;return k==="sum"?null:k||"num"};
function speak(x){
  K.FX.play("pop");const k=tape(x);if(!k||x.wild||!K.FX.isOn()){if(x.wild)K.FX.play("swoosh");return}
  load(k);const b=K.FX.bus&&K.FX.bus(),q=bufs[k];if(!b||!q)return;let t=b.ctx.currentTime+.25;
  x.now.slice(0,2).forEach(v=>{const s=b.ctx.createBufferSource(),g=b.ctx.createGain();s.buffer=q;g.gain.value=1.15;s.connect(g);g.connect(b.out);s.start(t,AT[k][v*2],AT[k][v*2+1]+.06);s.onended=()=>g.disconnect();t+=AT[k][v*2+1]+.25});
}

/* ---------- drawing, both screens ---------- */
const tint=(e,pid,who)=>{const a=who||K.avOf(pid);e.style.setProperty("--me",window.GN_AV?GN_AV.color(a.av,a.name):"#e5484d");return e};
function shape(p,m){const el=K.el,a=m==null?S.PAT[p].alt[0]:S.near(m,p),e=el("div",{class:"bg-pat",role:"img","aria-label":S.PAT[p].name+": "+S.PAT[p].say});for(let i=0;i<25;i++)e.append(el("i",{class:(a>>i&1?"on":"")+(i===S.FREE?" free":"")+(m!=null&&m>>i&1&&a>>i&1?" got":"")}));return e}
/* "any line" has twelve ways to win, so its picture takes turns */
const turns=p=>S.PAT[p].alt.length>1;
function ball(x,v,small,dim){
  const el=K.el,h=hall(x),c=S.call(h,v,x.seed),e=el("div",{class:"bg-ball c"+S.colOf(h,v)+(small?" sm":"")+(c.long?" long":"")+(dim?" dim":"")+(h.kind==="sum"&&!small?" sum":"")});
  e.append(el("b",{text:S.letter(h,v)}),el("span",{text:small?c.ans:c.big}));return e;
}
function faceCard(x,pid,o){
  const el=K.el,h=hall(x),c=cardOf(x,pid),m=x.marks[pid],a=o.lit?S.near(S.seen(m,x.order),x.pat):0,e=el("div",{class:"bg-card "+(o.cls||"")+(h.kind?" k-"+h.kind:"")});
  for(let p=0;p<5;p++)e.append(el("b",{class:"bg-l c"+x.order[p],text:S.L[x.order[p]]}));
  for(let r=0;r<5;r++)for(let p=0;p<5;p++){const i=r*5+ +x.order[p];e.append(o.cell(i,c[i],m>>i&1,a>>r*5+p&1,r,p))}
  return e;
}
const lg=(h,v)=>S.label(h,v).length>8?" lg":"";   // a long word gets smaller letters
const togo=n=>n?n+" to go":"Holler!";

/* ---------- the TV ---------- */
let iv=0;
function board(x){
  const el=K.el,h=hall(x),hide=h.kind==="sum"||h.kind==="fact",now0=hide?x.now:[],e=el("div",{class:"bg-board"+(h.per<15?" wide":"")+(h.kind?" k-"+h.kind:""),role:"img","aria-label":x.out.length+" called so far"});
  e.style.setProperty("--n",h.per);
  if(h.mod==="dark"){e.classList.add("dark");e.append(el("p",{text:"The board's out. Nobody's keeping the list for you."}));return e}
  for(let c=0;c<5;c++){e.append(el("b",{class:"c"+c,text:S.L[c]}));for(let i=0;i<h.per;i++){const v=c*h.per+i,on=x.out.includes(v)&&!now0.includes(v);e.append(el("i",{class:(on?"on c"+c:"")+(on&&x.now.includes(v)?" now":""),text:h.kind==="fact"&&!on?"·":S.label(h,v)}))}}
  return e;
}
function crowd(x){
  const el=K.el,l=x.ids.map(id=>[id,need(x,id)]).sort((a,b)=>(x.wins.includes(b[0])-x.wins.includes(a[0]))||a[1]-b[1]),many=l.length>6,e=el("ul",{class:"bg-crowd"+(many?" many":"")});
  l.slice(0,many?14:8).forEach(([id,n])=>{const w=x.wins.includes(id),g=x.gravy[id],h=x.ch?GN_LIVES.left(x.ch,id):0;
    e.append(tint(el("li",{class:w?"won":n<=1?"hot":""},many?null:K.pic(id,w?"win":n<=1?"power":"idle","sm"),el("span",{class:"bg-who"},el("b",{text:K.nameOf(id)}),x.ch?Q.hearts(h,x.ch.max):null),el("em",{text:w?"Hollered!":n?n+" to go":"Has it!"}),g&&x.n-g.n<2?el("i",{class:"bg-wet",text:"gravy!"}):null),id))});
  if(l.length>14)e.append(el("li",{class:"more"},el("span",{text:"and "+(l.length-14)+" more"})));return e;
}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;clearInterval(iv);if(!x||!x.marks)return;const H=hall(x),P=S.PAT[x.pat];
  if(h.phase==="call"){
    const st=el("div",{class:"bg-hall m-"+(H.mod||"none")}),age=now()-x.ballAt,win=x.wins.length>0,first=x.wins[0],lit=age<3000||H.mod!=="dark";
    const pat=el("div",{class:"bg-goal"},el("small",{text:"Round "+(x.idx+1)+(x.ch?"":" of "+x.rounds)}),el("h2",{text:P.name}),shape(x.pat),el("p",{text:P.say}));
    if(turns(x.pat)){const p=pat.querySelector(".bg-pat"),t0=x.startsAt;const go=()=>{const a=P.alt[Math.max(0,Math.floor((now()-t0)/1400))%P.alt.length];[...p.children].forEach((q,i)=>q.classList.toggle("on",!!(a>>i&1)))};go();iv=setInterval(()=>p.isConnected?go():clearInterval(iv),350)}
    let mid;
    if(win){const w=Math.max(0,Math.ceil((x.winAt-now())/1000));mid=el("div",{class:"bg-stage win"},Q.shot(first,"win","med",null),el("p",{class:"bg-shout",text:"HOLLER!"}),el("p",{class:"bg-nick",text:x.wins.length>1?Q.list(x.wins.slice(0,4).map(K.nameOf))+" filled it up!":K.nameOf(first)+" filled it up!"}),w&&x.wins.length<x.ids.length?el("p",{class:"bg-more",text:"Anybody else? Holler now!"}):null)}
    else if(!x.n)mid=el("div",{class:"bg-stage"},el("p",{class:"bg-nick",text:H.tip}));
    else{
      const c=S.call(H,x.now[0],x.seed),balls=el("div",{class:"bg-drop"+(age<700?" fresh":"")+(lit?"":" out")});if(age<700)balls.style.setProperty("--late",-age+"ms");
      if(x.wild)balls.append(el("div",{class:"bg-ball wild"},el("b",{text:"WILD"}),el("span",{text:"_"+(x.wild-1)})));else x.now.forEach(v=>balls.append(ball(x,v)));
      if(H.mod==="dark"&&age<3000)setTimeout(()=>{if(K.H&&K.H.phase==="call"&&X()===x&&now()-x.ballAt>=2990)balls.classList.add("out")},3000-age);
      mid=el("div",{class:"bg-stage"},balls,el("p",{class:"bg-nick"+(lit?"":" out"),text:x.over&&x.news?x.news.t:x.wild?"Every number that ends in "+(x.wild-1):x.now.length>1?"Two balls!":lit?c.say:""}));
      const pr=x.prev.filter(v=>v>=0);if(pr.length&&H.mod!=="dark")mid.append(el("div",{class:"bg-prev"},el("small",{text:"Before that"}),...pr.map(v=>ball(x,v,true))));
    }
    if(x.news&&!win&&!x.over)mid.append(el("p",{class:"bg-news"},x.news.pid?K.pic(x.news.pid,"talk","sm"):null,el("span",{text:x.news.t})));
    st.append(el("div",{class:"bg-top"},pat,mid,crowd(x)),board(x));main.append(st);return;
  }
  if(h.phase==="round"){
    const d=x.done[x.done.length-1],w=d.wins[0],lost=x.ch&&x.ch.last.length,slept=x.ids.filter(id=>!d.left[id]&&!d.wins.includes(id)),box=el("div",{class:"bg-hall end"});
    const show=w||x.ids.slice().sort((a,b)=>d.left[a]-d.left[b])[0],rank=x.ids.slice().sort((a,b)=>d.pts[b]-d.pts[a]||d.left[a]-d.left[b]);
    const list=el("ul",{class:"bg-table"},...rank.slice(0,8).map(id=>el("li",{class:(x.ch&&x.ch.last.includes(id)?"lost":"")},K.pic(id,d.pts[id]?"win":"idle","sm"),el("b",{text:K.nameOf(id)}),el("span",{text:d.wins.includes(id)?"Hollered":d.left[id]?d.left[id]+" to go":"Had it, never hollered"}),el("em",{text:d.pts[id]?"+"+d.pts[id]:""}),x.ch?Q.hearts(GN_LIVES.left(x.ch,id),x.ch.max):null)));
    box.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?Q.list(d.wins.slice(0,3).map(K.nameOf))+(d.wins.length>1?" hollered!":" hollered first!"):"Nobody hollered!"}),
      el("div",{class:"bg-two"},el("div",{class:"bg-won"},Q.shot(show,w?"win":"think","close",null),tint(faceCard(x,show,{lit:1,cls:"tv",cell:(i,v,on,a)=>el("i",{class:(on?"on":"")+(a?" win":"")+(v<0?" free":lg(H,v)),text:v<0?"★":S.label(H,v)})}),show)),
        el("div",{class:"panel"},el("h3",{text:x.ch?GN_LIVES.said(x.ch):"Round "+(x.idx+1)+" of "+x.rounds}),list,slept.length&&w?el("p",{class:"sub",text:K.nameOf(slept[0])+" had it the whole time and didn't say a word."}):null,rank.length>8?el("p",{class:"sub",text:"and "+(rank.length-8)+" more"}):null)),
      el("button",{class:"btn-big",text:last(x)?"See who won":"Next: "+S.PAT[H.pats[(x.idx+1)%5]].name,onclick:next}));
    main.append(box);return;
  }
  if(h.phase==="result"){
    const c=x.champs||[],sb=K.scoreboard();
    main.append(el("p",{class:"verdict win",text:c.length>1?"It's a tie!":K.nameOf(c[0])+" wins Holler!"}),el("p",{class:"reveal-line",text:"Every light in the hall is back on."}),el("div",{class:"bg-champs"},...c.slice(0,3).map(id=>Q.shot(id,"win","med",K.nameOf(id)))),
      el("div",{class:"panel"},el("h3",{text:H.name}),el("ul",{class:"turn-log"},...x.done.map(d=>el("li",{class:d.wins.length?"k-got":"k-buzz"},el("span",{text:S.PAT[d.pat].name}),el("b",{text:d.wins.length?d.wins.slice(0,2).map(K.nameOf).join(", ")+" in "+d.balls+" balls":"nobody"}))))));
    sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"First to holler +3, right behind +2, one square away +1. The winner gets 2 more."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}

/* ---------- the phones ---------- */
/* mine: squares this phone tapped that the TV hasn't confirmed. wiped: gravy squares already cleaned off. pour, pick: choosing a cousin, or a free square */
let key="",mine={},wiped={},gid=0,pour=false,pick=false,grabbed=0,no=null,sent=0,ready=false;
const press=(e,fn)=>{e.addEventListener("pointerdown",v=>{if(v.button)return;v.preventDefault();fn()});e.addEventListener("click",v=>{if(v.detail===0)fn()});return e};
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;const H=hall(x),nm=id=>{const r=(s.roster||[]).find(p=>p.pid===id);return r?r.name:"Somebody"};
  if(!(me in x.marks)){v.append(el("p",{class:"sub",text:"You're watching this one. You get a card in the next game."}));return}
  if(s.phase==="result"){const w=(x.champs||[]).includes(me);v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You win Holler!":"Good game!"}),el("p",{class:"sub",text:w?"Loudest one in space.":nm((x.champs||[])[0])+" took this one."}),K.myScore(s));return}
  if(s.phase==="round"){
    const d=x.last,n=d.left[me],w=d.wins.includes(me);v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"You hollered!":n?togo(n):"You had it!"}),el("p",{class:"sub",text:w?"+"+d.pts[me]+" points.":!n?"Next time, hit the button.":n===1?"One square away. +1 point.":"New card coming."}));
    v.append(tint(faceCard(x,me,{lit:1,cls:"flat",cell:(i,c,on,a)=>el("i",{class:(on?"on":"")+(a?" win":"")+(c<0?" free":lg(H,c)),text:c<0?"★":S.label(H,c)})}),me,(s.roster||[]).find(p=>p.pid===me)));return;
  }
  const k=s.round+"|"+x.idx+"|"+x.seed;if(k!==key){key=k;mine={};wiped={};gid=0;pour=pick=ready=false;no=null;sent=0;grabbed=0}
  const t=Q.tvNow(x),wait=t<x.startsAt,win=x.winAt>0,in1=x.wins.includes(me),card=cardOf(x,me);let m=x.marks[me];
  /* the Static took one: forget that this phone ever tapped it */
  if(x.grab&&x.grab.pid===me&&x.grab.n!==grabbed){grabbed=x.grab.n;delete mine[x.grab.cell];K.FX.vibrate([60,40,60])}
  Object.keys(mine).forEach(c=>{if(m>>c&1||Date.now()-mine[c]>4000)delete mine[c];else m|=1<<c});
  const g=x.gravy[me];if(g&&g.id!==gid){gid=g.id;wiped={};if(g.n===x.n&&!in1)K.FX.vibrate([30,30,90])}
  const wet=g?Array.from({length:g.size||5},(_,p)=>g.row*5+p).filter(q=>!wiped[q]):[],sm=S.seen(m,x.order),n=S.togo(sm,x.pat),plate=x.plate[me],full=!n&&!wet.length;
  if(full&&!ready){ready=true;K.FX.vibrate([80,50,80,50,160])}if(n)ready=false;
  const again=()=>K.renderPlayer(),wrap=tint(el("div",{class:"bg-ph"+(H.mod?" m-"+H.mod:"")}),me,(s.roster||[]).find(p=>p.pid===me));

  /* the ball */
  const strip=el("div",{class:"bg-strip"}),dark=H.mod==="dark"&&t-x.ballAt>3000;
  if(wait||!x.n)strip.append(el("p",{class:"bg-nick",text:H.tip}));
  else if(win)strip.append(el("p",{class:"bg-nick",text:in1?"Everybody heard you.":Q.list(x.wins.slice(0,2).map(nm))+" hollered!"}));
  else if(dark)strip.append(el("p",{class:"bg-nick",text:"Lights out. What did they call?"}));
  else{if(x.wild)strip.append(el("div",{class:"bg-ball wild"},el("b",{text:"WILD"}),el("span",{text:"_"+(x.wild-1)})),el("p",{class:"bg-hint",text:"Everything that ends in "+(x.wild-1)}));else strip.append(...x.now.map(q=>ball(x,q)));
    if(H.mod==="dark")setTimeout(()=>{if(K.P&&K.P.state===s)again()},Math.max(60,3050-(t-x.ballAt)));else if(!x.wild&&x.now.length<2&&!S.call(H,x.now[0],x.seed).long)strip.append(el("div",{class:"bg-prev"},...x.prev.slice(0,2).map(q=>ball(x,q,true))))}
  const goal=el("div",{class:"bg-aim"},shape(x.pat,turns(x.pat)&&S.bits(m)<3?null:sm),el("p",null,el("b",{text:S.PAT[x.pat].name}),el("span",{class:n<=1?"hot":"",text:n?togo(n):"Got it!"})));

  /* the card */
  const tap=(i,c)=>{
    if(wait||win&&n===0||in1)return;
    if(pick){if(m>>i&1)return;pick=false;mine[i]=Date.now();K.act("free",{idx:x.idx,c:i});K.FX.play("accept");K.FX.vibrate(25);return again()}
    if(m>>i&1)return;if(!x.out.includes(c)){no=i;K.FX.play("reject");K.FX.vibrate(15);again();setTimeout(()=>{if(no===i){no=null;if(K.P&&K.P.state&&K.P.state.phase==="call")K.renderPlayer()}},450);return}
    mine[i]=Date.now();K.act("mark",{idx:x.idx,c:i});K.FX.play("tap");K.FX.vibrate(12);again();
  };
  const cardEl=faceCard(x,me,{cls:(pick?"pick ":"")+(in1?"flat":""),cell:(i,c,on,a,r,p)=>{
    const at=r*5+p,gone=wet.includes(at),late=x.glow&&!on&&c>=0&&x.out.includes(c)&&!x.now.includes(c),free=c<0,st=x.grab&&x.grab.pid===me&&x.grab.cell===i&&!on;
    const b=el("button",{type:"button",class:(on?"on":"")+(free?" free":lg(H,c))+(gone?" wet":"")+(late&&!gone?" late":"")+(st?" zap":"")+(no===i?" no":""),"aria-label":(gone?"Gravy. Tap to wipe":free?"Free square":S.letter(H,c)+" "+(H.kind==="food"?S.FOOD[c][1]:S.label(H,c))+(on?", marked":"")),text:free?"★":S.label(H,c)});
    if(!free||gone)press(b,()=>{if(gone){wiped[at]=1;K.FX.play("swoosh");K.FX.vibrate(10);again()}else tap(i,c)});return b}});

  /* the plate, or who gets the gravy */
  const low=el("div",{class:"bg-low"});
  if(pour&&!win&&plate>=GRAVY){
    const l=x.ids||Object.keys(x.marks),o=l.filter(id=>id!==me).map(id=>[id,S.togo(S.seen(x.marks[id],x.order),x.pat)]).sort((a,b)=>a[1]-b[1]).slice(0,5);
    low.classList.add("pour");low.append(el("p",{class:"bg-ask",text:"Pour it on who?"}),el("div",{class:"bg-names"},...o.map(([id,q])=>{const c=x.gravy[id]&&x.n-x.gravy[id].n<4,b=el("button",{type:"button",disabled:c?"":null},el("b",{text:nm(id)}),el("small",{text:c?"still wiping":q?q+" to go":"has it"}));if(!c)press(b,()=>{pour=false;K.act("gravy",{idx:x.idx,to:id});K.FX.vibrate(30);again()});return b}),press(el("button",{type:"button",class:"x"},el("b",{text:"Never mind"})),()=>{pour=false;again()})));
  }else if(pick)low.append(el("p",{class:"bg-ask",text:"Tap any square. It's yours."}),press(el("button",{type:"button",class:"btn-chalk btn-small",text:"Never mind"}),()=>{pick=false;again()}));
  else if(!win&&!full){
    const pips=el("div",{class:"bg-plate",role:"img","aria-label":plate+" of "+PLATE+" bites on your plate"},...Array.from({length:PLATE},(_,i)=>el("i",{class:i<plate?"on":""})));
    low.append(el("div",{class:"bg-pow"},el("div",null,pips,el("small",{text:plate?"Your plate":"Tap fast to fill it"})),
      press(el("button",{type:"button",class:"gravy",disabled:plate<GRAVY||wait?"":null},el("b",{text:"Gravy"}),el("small",{text:"2 bites"})),()=>{if(plate<GRAVY||wait)return;pour=true;pick=false;K.FX.play("tap");again()}),
      press(el("button",{type:"button",class:"freebie",disabled:plate<PLATE||wait?"":null},el("b",{text:"Free square"}),el("small",{text:"4 bites"})),()=>{if(plate<PLATE||wait)return;pick=true;pour=false;K.FX.play("tap");again()})));
  }
  if(full&&!in1)low.append(press(el("button",{type:"button",class:"bg-holler",text:"HOLLER!"}),()=>{if(Date.now()-sent<1500)return;sent=Date.now();K.act("holler",{idx:x.idx});K.FX.play("solve");K.FX.vibrate([60,30,140])}));
  else if(wet.length)low.append(el("p",{class:"bg-ask",text:nm(g.by)+" got gravy on your card. Tap it off!"}));
  else if(in1)low.append(el("p",{class:"bg-ask big",text:"HOLLER!"}));
  else if(win)low.append(el("p",{class:"bg-ask",text:"New card in a second."}));
  wrap.append(strip,goal,cardEl,low);v.append(wrap);if(wait)Q.tiny(s,again);
}

function cine(p){
  const x=X();if(!x||!x.pat)return null;const H=hall(x),P=S.PAT[x.pat],who=K.cineCast(x.ids);
  if(p==="call")return x.idx?["act",{eyebrow:"Round "+(x.idx+1),title:P.name,sub:P.say,who:who.slice(0,4),mood:"think",cue:"transition",ms:x.show}]
    :["intro",{eyebrow:"Holler!",title:H.name,sub:H.say,who,sahab:"talk",where:Q.first(ID)?[H.where,"First one to fill it, holler"]:H.where,ms:x.show}];
  if(p==="result"){const c=x.champs||[];return ["win",{eyebrow:H.name,title:c.length>1?"It's a tie!":K.nameOf(c[0])+" wins!",sub:"Every light in the hall is back on.",who:K.cineCast(c.slice(0,6)),sahab:"win"}]}
  return null;
}
setInterval(tick,250);
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Holler!",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Sahab calls the balls on the TV, and everybody's card is on their phone."},
    rules:["Everybody gets their own card. When a ball drops, find it on yours and tap it. Missed one? It still counts, so go back and get it.","The TV shows the shape you need. Fill it in and a big gold button comes up. Hit it, and holler!","Tap while the ball is still up and you get a bite on your plate. Two bites pour gravy on somebody's card. Four bites buy any square you want.","The half of the room that's furthest away loses one of three chances each round. When somebody runs out, whoever has the most left wins."]},
  defaults:{hall:"ring",pace:1,glow:"on",chances:"on",rounds:5},
  levels:S.HALLS.map(h=>({id:h.id,name:h.name,say:h.say,where:h.where,place:h.place,set:{hall:h.id}})),
  upgrades:[{id:"bingo-bite",icon:"🍽",name:"Head Start Plate",say:"Everybody starts Holler! with a bite on their plate",max:2},{id:"bingo-bib",icon:"🧻",name:"Good Napkins",say:"Gravy covers one square less",max:2}],
  startPhase:"call",cardPhases:["call","round","result"],hud:"own",tour:{set:{rounds:3}},won(){return null},
  init(core){K=core;Q.init(core)},
  /* a saved game goes on where it stopped */
  thaw(x){if(!x||!x.startsAt)return;const d=now()-(x.ballAt||x.startsAt)-1500;if(d>0){x.startsAt+=d;x.nextAt+=d;if(x.ballAt)x.ballAt+=d;if(x.winAt)x.winAt+=d}},
  /* somebody new comes in halfway: an empty card. Every ball that was already called still counts, so they can catch up. */
  join(x,pid){if(!x||x.ids.includes(pid))return;x.ids.push(pid);x.score[pid]=0;x.plate[pid]=0;x.marks[pid]=S.ONE;
    if(x.ch)x.ch.u.push({id:pid,name:K.nameOf(pid),pids:[pid],h:x.ch.max});const d=x.done[x.done.length-1];if(d&&!(pid in d.left)){d.left[pid]=5;d.pts[pid]=0}},
  auto(ph){const x=X();return ph==="round"&&x?{secs:10,label:last(x)?"Who won":"Next card",next:last(x)?"See who won":"Next card",go:next}:null},
  cfgRows,deal,pub,onAct,cpu,renderHost,renderPlayer,cine,
  scene(ph){const x=K&&K.H?X():K&&K.P&&K.P.state&&K.P.state.ext;if(!x||!x.pat)return null;return {call:[S.PAT[x.pat].name,hall(x).name],round:["Check that card",hall(x).name],result:["Lights on","Holler!"]}[ph]||null},
  music(ph){return ph==="call"?["lobby",.14]:["party",.25]},
  score(ph){const x=X();return ph==="call"?x&&x.marks&&x.ids&&x.ids.some(id=>need(x,id)<=1)?"peak":"main":ph==="round"?"after":"after"},
  test:{S,cardOf,need}
};
})();
