/* Rush! (id "rush"): a Junkanoo parade, and every phone is a part of the band. Four stretches of road: line up, find the groove, call and answer, the last rush.
   The TV plays the road itself and every part that is being held; a part that falls apart drops out of the mix until its people find it again.
   Phones judge their own taps, because a trip over the room channel is longer than the beat. They set their clock by the TV's first, then keep
   nudging it toward how that person really taps, so a slow speaker doesn't cost anybody anything. They only send totals, so a lost message costs nothing.
   Miss too much of a stretch and it costs one of three chances, and you go again. The parts, the notes and the sounds are in games/rush-band.js. */
(function(){
"use strict";
const ID="rush",Q=window.GN_KIT,B=window.GN_BAND,RT={};B.routes.forEach(r=>RT[r.id]=r);
const STRETCH=["Line up","Find the groove","Call and answer","The last rush"],PASS=.55,GOOD=.135,GREAT=.07;
let K=null;
const X=()=>K.H&&K.H.ext,now=()=>Date.now(),R=x=>RT[x.room];
const beatMs=x=>60000/B.bpm(R(x),x.idx),length=x=>B.BARS[x.idx]*4*beatMs(x);
const pass=x=>(x.easy?.42:PASS)-(x.fails||0)*.05;

function cfgRows(box,c,set,segRow){box.append(segRow("How tight",[["easy","Family pace"],["band","Band practice"]],c.feel,set("feel"),"Family pace lets more misses go by."))}
async function deal(ids){
  const c=K.cfg(ID),cards={};ids.forEach(id=>cards[id]={on:true});
  const seen=K.H.rushSeen=K.H.rushSeen||[],r0=RT[c.route]||(seen.length?K.shuffle(B.routes.slice()).sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id))[0]:RT.shack);seen.push(r0.id);
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});K.H.round=r.round;
  /* people first, so four people are the whole band */
  const q=K.shuffle(ids).sort((a,b)=>K.cpu.is(a)-K.cpu.is(b)),part={},turn=K.H.rushTurn=(K.H.rushTurn||0)+1;q.forEach((id,i)=>part[id]=B.PARTS[(i+turn)%4]);
  const n=Q.lives(),score={};ids.forEach(id=>score[id]=0);
  K.H.ext={room:r0.id,idx:-1,lives:n,max:Math.max(n,Q.full()),easy:c.feel==="easy",part,score,done:[],tries:0,fails:0};
  start(0,true);
}
function start(i,fresh){
  const x=X(),r=R(x);x.idx=i;x.tries++;if(fresh){x.fails=0;if(i&&B.has(r,"switch"))Object.keys(x.part).forEach(id=>x.part[id]=B.PARTS[(B.PARTS.indexOf(x.part[id])+1)%4])}
  x.star=B.has(r,"solo")?B.PARTS[(i+K.H.round)%4]:null;x.sum={};x.bots={};K.H.roster.forEach(p=>{if(K.cpu.is(p.pid))x.bots[p.pid]=.66+Math.random()*.27});
  const show=x.tries===1?4600:2700;x.show=show;x.startsAt=now()+show+400+Math.round(beatMs(x)*4);x.endsAt=x.startsAt+Math.round(length(x))+900;x.last=null;
  K.setPhase("rush");
}

/* ---------- how it's going ---------- */
const total=(x,part)=>B.notes(R(x),x.idx,part).reduce((n,q)=>n+(q.hold?2:1),0);
function onAct(p){
  const x=X();if(!x)return;
  if(p.type==="ping"){K.tell(p.pid,{c:p.c,t:now()});return}
  if(p.type==="sum"&&p.t===x.tries&&K.H.phase==="rush"&&x.part[p.pid]){const m=total(x,x.part[p.pid]),n=Math.max(0,Math.min(m,p.n|0));x.sum[p.pid]={n,h:Math.max(0,Math.min(n,p.h|0)),s:p.s|0,r:Math.max(0,Math.min(1,+p.r||0)),at:now()}}
}
function bots(x,t){
  const b=(t-x.startsAt)/beatMs(x);
  Object.keys(x.bots).forEach(id=>{const n=B.notes(R(x),x.idx,x.part[id]).filter(q=>q.b<b-.4).reduce((s,q)=>s+(q.hold?2:1),0),k=x.bots[id];x.sum[id]={n,h:Math.round(n*k),s:0,r:k,at:t}});
}
/* everybody who is playing counts the same; the part in the light counts double. People always outweigh the computer */
function acc(x){
  let a=0,w=0;Object.entries(x.sum).forEach(([id,s])=>{if(!s.n)return;const k=(x.part[id]===x.star?2:1)*(x.bots[id]!=null?.35:1);a+=k*s.h/s.n;w+=k});return w?a/w:0;
}
const level=(x,part)=>{const l=Object.entries(x.sum).filter(([id])=>x.part[id]===part).map(([,s])=>s);if(!Object.values(x.part).includes(part))return .8;if(!l.length)return .5;const r=l.reduce((t,s)=>t+s.r,0)/l.length;return r<.3?0:Math.min(1,.25+r*.85)};
const sun=x=>(x.done.length+(K.H.phase==="rush"?Math.min(1,acc(x)/Math.max(.5,pass(x)+.25))*progress(x):0))/B.SECS;
const progress=x=>Math.max(0,Math.min(1,(now()-x.startsAt)/length(x)));

/* ---------- the TV: sound and time ---------- */
let made=null;
function play(x,t){
  if(!K.FX.isOn())return;const bus=K.FX.bus&&K.FX.bus();if(!bus)return;
  if(!made||made.k!==x.tries+"|"+K.H.round||made.at!==x.startsAt){
    const r=R(x),l=[];B.PARTS.forEach(p=>B.notes(r,x.idx,p).forEach((n,i)=>l.push({b:n.b,p,n,i})));B.calls(r,x.idx).forEach((n,i)=>l.push({b:n.b,p:n.part,n,i,call:1}));
    for(let i=0;i<4;i++)l.push({b:i-4,k:i});for(let h=0;h<B.BARS[x.idx]*8;h++)l.push({b:h/2,h});l.push({b:B.BARS[x.idx]*4,end:1});
    made={k:x.tries+"|"+K.H.round,at:x.startsAt,l:l.sort((a,b)=>a.b-b.b),i:0,lv:{}};
  }
  const ms=beatMs(x),c=bus.ctx;B.PARTS.forEach(p=>made.lv[p]=level(x,p));
  while(made.i<made.l.length){
    const e=made.l[made.i],at=x.startsAt+e.b*ms;if(at>t+420)break;made.i++;if(at<t-60)continue;const when=c.currentTime+(at-t)/1000;
    if(e.k!=null)B.click(bus,when,e.k===3);else if(e.h!=null)B.bed(bus,e.h,when,.8);else if(e.end){B.hit(bus,"drum",0,when,1);B.hit(bus,"horn",0,when,1,2,3);B.hit(bus,"bell",1,when,1)}
    else B.hit(bus,e.p,e.n.lane,when,e.call?.95:made.lv[e.p]*(x.star===e.p?1.2:.9),e.n.hold,e.i);
  }
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="rush"||K.mode!=="host")return;const x=h.ext;if(!x||!x.sum)return;const t=now();
  if(t<x.startsAt-beatMs(x)*4-250)return;
  play(x,t);bots(x,t);paint(x,t);if(t>=x.endsAt)finishStretch(x);
}
function finishStretch(x){
  const a=acc(x),anybody=Object.values(x.sum).some(s=>s.n),ok=anybody&&a>=pass(x),pts={};
  Object.entries(x.sum).forEach(([id,s])=>{const q=s.n?s.h/s.n:0;pts[id]=q>=.88?3:q>=.7?2:q>=.4?1:0;x.score[id]+=pts[id]});K.addScores(pts);
  x.last={ok,a:Math.round(a*100),need:Math.round(pass(x)*100),pts,best:Object.keys(pts).sort((p,q)=>(x.sum[q].n?x.sum[q].h/x.sum[q].n:0)-(x.sum[p].n?x.sum[p].h/x.sum[p].n:0))[0]||K.H.roster[0].pid,part:Object.assign({},x.part)};
  x.endsAt=0;if(ok)x.done.push({a:x.last.a});else{x.lives--;x.fails++}
  if(ok&&x.done.length>=B.SECS||x.lives<=0)return finish(ok);
  K.setPhase("corner");
}
const next=()=>{if(K.H.phase!=="corner")return;const x=X();x.last.ok?start(x.idx+1,true):start(x.idx,false)};
function finish(won){const x=X(),rp={};if(won){K.H.roster.forEach(r=>rp[r.pid]=2);K.addScores(rp)}K.H.reveal={rp,won};K.setPhase("result")}
/* The computer players keep time inside tick(). All they do here is talk. */
function cpu(pid){const x=X();if(x&&K.H.phase==="corner"&&K.cpu.soon(pid,"c"+x.tries,1,9)&&!x["c"+x.tries]){x["c"+x.tries]=1;K.cpu.say(pid,x.last.ok?["Who told the bell to be that good?","My arms are gone. Keep going.","The crowd's following us now."][x.tries%3]:["Listen for the tuba. It never lies.","From the top. Slower in the head, same in the hands.","Somebody rushed. It was me. I rushed."][x.tries%3])}return null}

function pub(){const x=X();if(!x)return null;const o={};Object.entries(x.sum||{}).forEach(([k,s])=>o[k]=s.n?Math.round(s.h/s.n*100):null);return {room:x.room,idx:x.idx,tries:x.tries,part:x.part,star:x.star,lives:x.lives,max:x.max,startsAt:x.startsAt,endsAt:x.endsAt,snap:now(),done:x.done,last:x.last,score:x.score,sum:o,help:x.easy?1:0}}

/* ---------- drawing on the TV ---------- */
/* the street the band comes down (games/depth.js). It moves as well as the band holds the beat, and stands still when they lose it */
let road=null;const street={go:0,sun:0,beat:null,bpm:100,dark:false};
function hour(v,won){const x=X(),p=K.H.phase,l=x.last,t=(now()-x.startsAt)/beatMs(x);street.sun=Math.max(0,Math.min(1,v));street.bpm=B.bpm(R(x),x.idx);street.dark=R(x).mod==="dark";street.beat=p==="rush"&&t>0?t:null;street.go=p==="rush"?t<0?.3:t<4?.8:Math.min(1,.12+acc(x)*1.05):p==="result"?won?.7:0:l&&l.ok?.35:0}
function sky(v,won){const s=document.createElement("div");s.className="ru-sky";s.style.setProperty("--sun",v.toFixed(3));s.innerHTML='<svg viewBox="0 0 900 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="ru-sun"><circle cx="450" cy="260" r="150" fill="#ff8a1f" opacity=".35"/><circle cx="450" cy="260" r="112" fill="#ffd91f"/>'+Array.from({length:16},(_,i)=>`<path d="M450 260L${(450+215*Math.cos(i*Math.PI/8-.07)).toFixed(0)} ${(260+215*Math.sin(i*Math.PI/8-.07)).toFixed(0)}L${(450+215*Math.cos(i*Math.PI/8+.07)).toFixed(0)} ${(260+215*Math.sin(i*Math.PI/8+.07)).toFixed(0)}Z" fill="#ffb51f"/>`).join("")+'</g><path d="M0 216Q120 196 230 214T470 210T700 214T900 204V260H0Z" fill="#0b6f86"/><path d="M0 236H900" stroke="#7ff0ff" stroke-width="4" stroke-dasharray="60 34" opacity=".6"/></svg>';if(window.GN_DEPTH){road=road||GN_DEPTH.street({who:()=>K.H.roster.slice(0,8).map(p=>({av:(K.avOf(p.pid)||p).av,color:GN_AV.color?GN_AV.color((K.avOf(p.pid)||p).av):"#ffd91f"})),now:()=>street});s.classList.add("deep");hour(v,won);road.put(s)}return s}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el;if(!x)return;const r=R(x),step=el("ol",{class:"ru-road"},...STRETCH.map((s,i)=>el("li",{class:i<x.done.length?"done":i===x.idx&&h.phase!=="result"?"on":"",text:s})));
  if(h.phase==="rush"){
    const t=now();
    main.append(el("p",{class:"eyebrow",text:r.name+" · "+Math.round(B.bpm(r,x.idx))+" beats a minute"}),el("div",{class:"so-top"},el("p",{class:"big-msg",id:"ruSay",text:STRETCH[x.idx]}),Q.hearts(x.lives,x.max),el("p",{class:"so-note",text:x.star?"In the light: "+B.INFO[x.star].name.toLowerCase()+". Counts double.":r.tip})),
      sky(sun(x)),el("div",{class:"ru-band",style:"--beat:"+beatMs(x)+"ms;--off:"+(-(((t-x.startsAt)%(beatMs(x)*2))+beatMs(x)*2)%(beatMs(x)*2)).toFixed(0)+"ms"},...h.roster.slice(0,8).map((p,i)=>{const pt=x.part[p.pid];return el("div",{class:"ru-man"+(x.star===pt?" star":""),"data-p":p.pid},Q.shot(p.pid,["power","point","win","talk"][B.PARTS.indexOf(pt)],"med",p.name),el("b",{text:B.INFO[pt].icon+" "+B.INFO[pt].name}),el("i",{class:"ru-bar"},el("u")))})),step);
    paint(x,t);return;
  }
  if(h.phase==="corner"){
    const l=x.last;main.append(el("p",{class:"eyebrow",text:r.name+" · "+STRETCH[x.idx]}),el("p",{class:"verdict "+(l.ok?"win":"lose"),text:l.ok?"The road is moving!":"We lost the beat"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max),el("p",{class:"so-note "+(l.ok?"ok":"no"),text:"Together you hit "+l.a+"%. "+(l.ok?"":"You need "+l.need+"%. "+Q.left(x.lives)+". Same stretch again, a little kinder.")})),
      sky(sun(x)),el("div",{class:"hs-two"},Q.shot(l.best,l.ok?"win":"think","med",K.nameOf(l.best)+" held it best"),el("div",{class:"panel"},el("h3",{text:l.ok?"Up next":"Once more"}),el("p",{class:"big-msg",style:"color:var(--ink)",text:STRETCH[l.ok?x.idx+1:x.idx]}),el("p",{class:"sub",text:l.ok?["","Everybody at once now.","Listen to the bar, then give it right back.","Everything you've got. The sun's almost here."][x.idx+1]:"Listen for the tuba. Tap with it, not at it."}))),step,el("button",{class:"btn-big",text:l.ok?"Move":"Again",onclick:next}));
    side.append(K.scoreboard());return;
  }
  if(h.phase==="result"){
    const won=x.lives>0,best=Math.max(...Object.values(x.score)),top=Object.keys(x.score).filter(i=>x.score[i]===best)[0];
    main.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"The sun came up!":"Still dark out"}),el("p",{class:"reveal-line",text:won?"It took its time, and it came up dancing. Nobody on "+r.name+" has gone home yet.":"The drums went quiet one by one. The sun rolled over and pulled the covers up."}),sky(won?1:x.done.length/B.SECS*.8,won),
      el("div",{class:"hs-two"},Q.shot(top,won?"win":"lose","med",K.nameOf(top)+" · "+B.INFO[x.part[top]].name),el("div",{class:"panel"},el("h3",{text:"The road"}),el("ul",{class:"turn-log"},...STRETCH.map((s,i)=>el("li",{class:x.done[i]?"k-got":"k-buzz"},el("span",{text:s}),el("b",{text:x.done[i]?"✓ "+x.done[i].a+"%":"✗"})))))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Up to +3 for how well you held your part on each stretch, +2 each for waking the sun."}));side.append(sb);const l=Q.lesson(ID);if(l)side.append(l);K.resultFooter(main);
  }
}
/* what changes many times a second is changed in place */
let saidAt="";
function paint(x,t){
  const s=document.getElementById("ruSay");if(!s)return;const ms=beatMs(x),b=(t-x.startsAt)/ms,bar=Math.floor(b/4),c=B.call(R(x),x.idx);
  const say=b<-4?STRETCH[x.idx]:b<0?String(4-Math.floor(b+4)):bar>=B.BARS[x.idx]?"Hey!":c?(bar%2?"YOUR TURN!":"Listen…"):x.idx===3&&bar>=6?"BRING IT HOME!":STRETCH[x.idx];
  if(say!==saidAt||s.textContent!==say){saidAt=say;s.textContent=say;s.classList.toggle("hot",say==="YOUR TURN!"||say==="BRING IT HOME!")}
  const k=document.querySelector(".ru-sky");if(k)k.style.setProperty("--sun",sun(x).toFixed(3));if(road){hour(sun(x));road.look()}
  document.querySelectorAll(".ru-man").forEach(m=>{const q=x.sum[m.dataset.p],v=q?q.r:0;m.style.setProperty("--v",v.toFixed(2));m.classList.toggle("off",b>8&&v<.3)});
}

/* ---------- the phone ---------- */
let pad=null,off=null,rtt=1e9,pings=0,pingAt=0,lag=0,lags=[];
/* the TV's clock: ask a few times, trust the quickest answer */
function onTell(d){if(!d||d.t==null)return;const c=performance.now(),w=c-d.c;if(w<rtt){rtt=w;off=d.t+w/2-c}}
function ping(){const c=performance.now();if(c-pingAt<(pings<6?260:5000))return;pingAt=c;pings++;if(pings%30===0)rtt+=30;K.act("ping",{c:Math.round(c*10)/10})}
const tvt=x=>off==null?Q.tvNow(x):performance.now()+off;
function build(s){
  const x=s.ext,me=K.P.pid,part=x.part[me],I=B.INFO[part],el=K.el,ms=60000/B.bpm(RT[x.room],x.idx),cv=el("canvas",{class:"ru-lane","aria-hidden":"true"}),box=el("div",{class:"ru-pad"}),msg=el("p",{class:"ru-hit",text:I.say,"aria-live":"off"}),n=B.notes(RT[x.room],x.idx,part).map(q=>Object.assign({s:0},q));
  const p={key:s.round+"|"+x.tries,box,cv,msg,x,n,part,ms,i:0,h:0,k:0,st:0,rec:[],down:{},fl:[-1e4,-1e4],sent:0,lost:0};
  const press=(l,e)=>{if(e){e.preventDefault()}if(p.down[l])return;p.down[l]=1;tap(p,l)},rel=l=>{if(!p.down[l])return;p.down[l]=0;let_go(p)};
  const btns=I.lanes.map((t,l)=>{const b=el("button",{type:"button",class:"ru-key k"+l,"aria-label":t},el("i",{text:I.icon}),el("b",{text:t}));b.addEventListener("pointerdown",e=>press(l,e));["pointerup","pointercancel","pointerleave"].forEach(q=>b.addEventListener(q,()=>rel(l)));b.addEventListener("contextmenu",e=>e.preventDefault());b.addEventListener("keydown",e=>{if(!e.repeat&&(e.key===" "||e.key==="Enter"))press(l,e)});b.addEventListener("keyup",()=>rel(l));return b});
  p.hearts=el("div",{class:"so-top phone"},el("b",{class:"ru-part",text:I.icon+" "+I.name}),Q.hearts(x.lives,x.max));
  box.append(p.hearts,cv,msg,el("div",{class:"ru-keys n"+btns.length},...btns));requestAnimationFrame(()=>frame(p));return p;
}
const T=p=>(tvt(p.x)-lag-p.x.startsAt)/1000;
const word=(p,t,c)=>{p.msg.textContent=t;p.msg.className="ru-hit "+c};
function judge(p,ok,n){p.k++;if(ok){p.h++;p.st++}else p.st=0;p.rec.push(ok?1:0);if(p.rec.length>8)p.rec.shift()}
function tap(p,l){
  const t=T(p);p.fl[l]=performance.now();K.FX.vibrate(12);const bus=K.FX.isOn()&&K.FX.bus&&K.FX.bus();if(bus)B.hit(bus,p.part,l,0,.3,.4,p.k);
  let best=null,d=1;p.n.forEach(q=>{if(q.s||q.lane!==l)return;const e=Math.abs(t-q.b*p.ms/1000);if(e<d){d=e;best=q}});
  const win=GOOD+(p.x.help?.035:0);if(!best||d>win){word(p,"","");return}
  best.s=1;const e=t-best.b*p.ms/1000;judge(p,true);if(best.hold){best.on=1;p.holding=best}
  /* the middle of the last taps is how late this person hears the TV */
  lags.push(e*1000+lag);if(lags.length>14)lags.shift();if(lags.length>4){const m=lags.slice().sort((a,b)=>a-b)[lags.length>>1];lag+=Math.max(-12,Math.min(12,(m-lag)*.3));lag=Math.max(-220,Math.min(260,lag))}
  word(p,d<GREAT?p.st>=8?p.st+" in a row!":"Right on it":e<0?"A little early":"A little late",d<GREAT?"great":"good");
}
function let_go(p){const q=p.holding;if(!q)return;p.holding=null;const need=(q.b+q.hold*.7)*p.ms/1000;const ok=T(p)>=need;q.on=0;judge(p,ok);if(!ok)word(p,"Hold it longer","miss")}
function frame(p){
  if(pad!==p)return;requestAnimationFrame(()=>frame(p));if(!p.box.isConnected){if(++p.lost>90)pad=null;return}p.lost=0;ping();
  const t=T(p),c=p.cv,w=c.clientWidth,h=c.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!==Math.round(w*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
  const g=c.getContext("2d"),L=B.INFO[p.part].lanes.length,lw=w/L,Y=h-46,sp=(h-46)/(4*Math.max(.42,p.ms/1000)),r=RT[p.x.room],hide=B.has(r,"hide"),dark=B.has(r,"dark");
  if(p.holding&&t>(p.holding.b+p.holding.hold)*p.ms/1000){p.holding.on=0;p.holding=null;judge(p,true);word(p,"Beautiful","great")}
  p.n.forEach(q=>{if(!q.s&&t>q.b*p.ms/1000+GOOD+(p.x.help?.035:0)){q.s=2;judge(p,false);if(q.hold)judge(p,false);word(p,"Missed it","miss")}});
  g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);const col=["#ffd91f","#ff5fa2"];
  for(let l=0;l<L;l++){const a=Math.max(0,1-(performance.now()-p.fl[l])/220);g.fillStyle=l%2?"rgba(255,95,162,.13)":"rgba(255,217,31,.12)";g.fillRect(l*lw+3,0,lw-6,h);if(a){g.fillStyle="rgba(255,255,255,"+(a*.32)+")";g.fillRect(l*lw+3,0,lw-6,h)}}
  const beat=t*1000/p.ms;for(let b=Math.ceil(beat);b<beat+5;b++){const y=Y-(b*p.ms/1000-t)*sp;g.fillStyle=b%4?"rgba(255,255,255,.12)":"rgba(255,255,255,.4)";g.fillRect(0,y-1,w,b%4?2:3)}
  g.fillStyle="#fff";g.fillRect(0,Y-3,w,6);
  const call=B.call(r,p.x.idx),bar=Math.floor(beat/4);
  p.n.forEach(q=>{const dt=q.b*p.ms/1000-t,y=Y-dt*sp;if(q.s===1&&!q.on||y>h+30||y<-40-(q.hold||0)*p.ms/1000*sp)return;let al=q.s===2?.25:1;if(hide)al*=Math.max(0,Math.min(1,(dt*1000/p.ms-.9)*1.4));if(dark&&dt*1000/p.ms>1.15)al=0;if(q.on)al=1;if(al<=0)return;
    const cx=(q.lane+.5)*lw,rw=Math.min(lw*.36,58);g.globalAlpha=al;if(q.hold){const e=Y-((q.b+q.hold)*p.ms/1000-t)*sp;g.fillStyle="rgba(255,217,31,.55)";g.fillRect(cx-rw*.45,e,rw*.9,Math.max(0,(q.on?Y:y)-e))}
    g.fillStyle=col[q.lane];g.strokeStyle="#1a0838";g.lineWidth=4;g.beginPath();if(q.lane){g.moveTo(cx,(q.on?Y:y)-17);g.lineTo(cx+rw,q.on?Y:y);g.lineTo(cx,(q.on?Y:y)+17);g.lineTo(cx-rw,q.on?Y:y);g.closePath()}else if(g.roundRect)g.roundRect(cx-rw,(q.on?Y:y)-14,rw*2,28,14);else g.rect(cx-rw,(q.on?Y:y)-14,rw*2,28);g.fill();g.stroke();g.globalAlpha=1});
  const big=beat<-4?"Get ready":beat<0?String(4-Math.floor(beat+4)):call&&bar%2===0&&bar<B.BARS[p.x.idx]?"Listen…":"";if(big){g.font="800 34px sans-serif";g.textAlign="center";g.lineWidth=8;g.strokeStyle="#1a0838";g.strokeText(big,w/2,h*.4);g.fillStyle="#fff";g.fillText(big,w/2,h*.4)}
  if(performance.now()-p.sent>900&&beat>0){p.sent=performance.now();K.act("sum",{t:p.x.tries,n:p.k,h:p.h,s:p.st,r:p.rec.length?p.rec.reduce((a,b)=>a+b,0)/p.rec.length:0})}
}
const playing=s=>s.phase==="rush"&&s.ext&&s.ext.part[K.P.pid];
function live(v,s){if(!playing(s)||!pad||!pad.box.isConnected||pad.key!==s.round+"|"+s.ext.tries)return false;pad.x=s.ext;return true}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;
  if(playing(s)){if(!pad||pad.key!==s.round+"|"+x.tries){pings=0;pad=build(s)}else pad.x=x;v.append(pad.box);return}
  pad=null;
  if(s.phase==="corner"){const l=x.last,i=x.idx+(l.ok?1:0),sw=B.has(RT[x.room],"switch")&&l.ok;
    v.append(el("p",{class:"verdict "+(l.ok?"win":"lose"),text:l.ok?"The road is moving!":"We lost the beat"}),el("div",{class:"so-top"},Q.hearts(x.lives,x.max)),el("p",{class:"big-msg",text:"You hit "+(x.sum[me]==null?0:x.sum[me])+"%"+(l.pts[me]?" · +"+l.pts[me]:"")}),el("p",{class:"sub",text:sw?"Hand your "+B.INFO[x.part[me]].name.toLowerCase()+" to the person next to you. New part coming.":"Next: "+STRETCH[i]+". "+(l.ok?"Shake your hands out.":"Listen for the tuba.")}));return}
  if(s.phase==="result"){const won=x.lives>0;v.append(el("p",{class:"verdict "+(won?"win":"lose"),text:won?"The sun came up!":"Still dark out"}),el("p",{class:"sub",text:"Your part: "+B.INFO[x.part[me]].name+"."}),K.myScore(s))}
}

function cine(p){
  const x=X();if(!x)return null;const r=R(x),who=K.cineCast(K.H.roster.map(q=>q.pid));
  if(p==="rush")return x.tries===1?["intro",{eyebrow:"Rush!",title:r.name,sub:r.say,who,sahab:"win",where:Q.first(ID)?["The street before sunrise","Junkanoo morning"]:null,ms:x.show}]:["act",{eyebrow:x.last&&!x.last.ok&&x.fails?"One more time":r.name,title:STRETCH[x.idx],sub:x.star?"In the light: "+B.INFO[x.star].name.toLowerCase()+".":x.idx===2?"Listen, then give it back.":r.tip,who:who.slice(0,5),mood:"power",cue:"transition",ms:x.show}];
  if(p==="corner")return x.last.ok?["reward",{eyebrow:STRETCH[x.idx],title:x.last.a+"% together",sub:"The sky's getting lighter.",cue:"reward",ms:2000}]:["act",{eyebrow:"The beat fell apart",title:Q.left(x.lives),who,mood:"shock",cue:"danger",ms:2000}];
  if(p==="result")return x.lives>0?["win",{eyebrow:r.name,title:"Good morning!",sub:"The sun came up to see who was making all that noise.",who,sahab:"win"}]:["lose",{eyebrow:r.name,title:"Five more minutes",sub:"That's what the sun said.",who}];
  return null;
}
window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Rush!",min:2,local:false,seg:null,timer:0,timerLabel:"",story:true,
    sub:{host:"Open a room. Turn the TV up. Everybody gets a part."},
    rules:["It's Junkanoo morning, and every phone is a part of the band: goatskin drum, cowbell, horn or dancer.","Tap when the note reaches the white line. Go by ear: the TV keeps the road, and it plays you louder when you're on it.","On call and answer, listen to one bar, then give it right back.","Four stretches of road. Miss too much of one and it costs one of three chances. Make it to the end and the sun comes up."]},
  defaults:{feel:"easy"},
  levels:B.routes.map(r=>({id:r.id,name:r.name,say:r.say,set:{route:r.id}})),
  hud:"own",upgrades:[],tour:{own:true},
  won(){const x=X();return x&&K.H.phase==="result"?x.lives>0:null},
  startPhase:"rush",cardPhases:["rush","corner","result"],
  init(core){K=core;Q.init(core);setInterval(tick,100)},
  auto(ph){const x=X();return x&&ph==="corner"?{secs:9,label:x.last.ok?"Next stretch":"Same stretch",next:x.last.ok?"Move":"Again",go:next}:null},
  /* somebody gets in while it is going (app.js, continueGame). x: the saved round, d: everything that was saved */
  join(x,pid){if(!x)return;x.score[pid]=0;const l=Object.values(x.part),n=p=>l.filter(q=>q===p).length;x.part[pid]=B.PARTS.slice().sort((a,b)=>n(a)-n(b))[0]},
  cfgRows,deal,pub,onAct,onTell,cpu,renderHost,renderPlayer,live,cine,
  scene(ph){const x=K&&K.H?X():(K&&K.P&&K.P.state&&K.P.state.ext);if(!x||!x.room)return null;return {rush:[STRETCH[x.idx],RT[x.room].name],corner:["On the corner",RT[x.room].name],result:["Morning","Rush!"]}[ph]||null},
  /* the band is the music */
  music(ph){return ph==="rush"?[null,0]:["party",.25]},
  score(ph){return ph==="rush"?null:ph==="corner"?"quiet":"after"}
};
})();
