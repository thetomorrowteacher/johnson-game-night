/* Mini games, secret dares and crew challenges: the short things that happen between rounds, or when a side quest calls for one.

     GN_MINI.play({tag|kind|id, title, sub, level, secs, from}) -> promise of {id, name, won, skipped, stars, best:[pid], rows:{pid:points}}
        everything is optional. tag: move, brain, talk, nerve or team (kind: quick, aim, memory, word, guess). won is null and skipped true
        when somebody skipped it or nobody is on a phone. It always resolves.
     GN_MINI.playing()   true from the opening card to the end of the result        GN_MINI.list()   [{id,name,tag,min,say}]
     GN_MINI.has(id)     is there a game with this id? Also true for one the story hasn't reached yet
     GN_SIDE.between(o)  what a break brings (called by tourney.js)                 GN_SIDE.mix(n)   n mini games in a row, from the lobby

   The games themselves are in side-games.js, their words in side-text.js. A mini game is an entry in GN_MINI_GAMES:
     {id, name, tag, kinds, secs, say, bed:[suite, scene] (or a function that says so) or null for silence, bg, people: fewest phones it needs,
      start(S), tap(S,p,m): p sent m from a phone, tick(S): ten times a second, cpu(S,p): four times a second, returns a tap or null, end(S): time is up}
   Everybody shares three chances per game (chances: another number, 0 for none; hidden games have none unless they ask). A game spends one with
   S.miss(), true when that was the last. When a game with secs runs out of time that costs one too, and the clock gets more time, until
   the last one is gone and end(S) is called. late:"end" calls end(S) at the first time up, for games where lasting that long is the win.
   story:true keeps a game out of every random pick until the season reaches it (GN_SAGA.found(id)); play({id}) always starts it. Those are in side-story.js.
   and it ends itself with S.finish({won, line, rows}). S is described at `stage` below.
   A win raises that game's level (1 to 10) for next time, a loss lowers it by one, so it stays hard enough. Kept in GN_SAVE, drawer "side".
   The TV decides everything. Phones only draw a pad and send taps: event "mini" both ways (see app.js). */
window.GN_MINI=(function(){
"use strict";
let A=null,M=null,last="";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const DEFS=()=>window.GN_MINI_GAMES||[];
const found=d=>!d.story||!!(window.GN_SAGA&&GN_SAGA.found&&GN_SAGA.found(d.id));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SV=()=>window.GN_SAVE;
const FX=()=>A.FX;
/* one from a list, not seen until the others have been */
function turn(key,list){let out;SV().patch("side",d=>{const s=d.seen=d.seen||{};let l=s[key]||[];let p=list.map((_,i)=>i).filter(i=>!l.includes(i));if(!p.length){l=l.slice(-Math.floor(list.length/3));p=list.map((_,i)=>i).filter(i=>!l.includes(i));if(!p.length)p=[0]}out=pick(p);s[key]=l.concat(out)});return list[out]}
const stat=id=>((SV().get("side",{}).lv||{})[id])||{l:1,n:0,w:0};

/* ---------- sound ----------
   Recorded effects first, a built-in one when the recording isn't there. Notes for the games that need a pitch. */
function snd(n,o,alt){if(!FX().isOn())return;if(!(FX().rec&&FX().rec(n,o||{vol:.4}))&&alt)FX().play(alt)}
function tone(f,d,o){o=o||{};if(!FX().isOn()||!FX().bus)return;const b=FX().bus();if(!b)return;const c=b.ctx,t=c.currentTime+(o.delay||0),s=c.createOscillator(),g=c.createGain();s.type=o.type||"triangle";s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.vol||.3,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(b.out);s.start(t);s.stop(t+d+.05)}
const SC=()=>window.GN_SCORE;
const cue=n=>{if(FX().isOn()&&SC())SC().cue(M.d.suite||(M.d.bed||["home"])[0],n)};

/* ---------- choosing ---------- */
const alias=t=>t==="any"?"":t||"";
function choose(o){
  const hum=A.humans().length,all=A.phones().length,ok=DEFS().filter(d=>!d.hidden&&hum>=(d.people||1)&&all>=(d.min||1));
  if(o.id){const d=DEFS().find(x=>x.id===o.id);if(d&&(d.hidden||ok.includes(d)))return d}
  const free=ok.filter(found),want=alias(o.tag||o.kind);let l=want?free.filter(d=>d.tag===want||(d.kinds||[]).includes(want)):free;if(!l.length)l=free;if(!l.length)return null;
  const seen=SV().get("side",{}).last||[];l=l.slice().sort((a,b)=>seen.lastIndexOf(a.id)-seen.lastIndexOf(b.id));
  const never=l.filter(d=>!seen.includes(d.id));return pick(never.length?never:l.slice(0,Math.max(1,Math.ceil(l.length/3))));
}

/* ---------- one mini game from start to end ---------- */
const none=()=>({id:null,name:"",won:null,skipped:true,stars:0,best:[],rows:{}});
function play(o){
  o=o||{};
  return new Promise(done=>{
    if(!A||!A.H||A.mode!=="host"||M||!A.humans().length)return done(none());
    const d=choose(o);if(!d)return done(none());
    const L=Math.max(1,Math.min(10,Math.round(o.level||stat(d.id).l)));
    M={k:"m"+Date.now().toString(36),d,L,o,done,ph:"card",pads:null,pad:null,off:null,timers:[],H:A.H};
    if(!d.hidden)SV().patch("side",x=>{x.last=(x.last||[]).filter(i=>i!==d.id).concat(d.id).slice(-40)});   /* a skipped one counts too */
    open();
  });
}
const names=l=>{const n=l.map(p=>p.name);return n.length>2?n.slice(0,-1).join(", ")+" and "+n[n.length-1]:n.join(" and ")};
const players=()=>A.phones().map(p=>({pid:p.pid,name:p.name,av:A.AV.norm(p.av,p.name),cpu:!!p.cpu}));
function open(){
  const d=M.d,frame=d.frames?turn("f:"+d.id,d.frames):[d.name,d.say],title=M.o.title||frame[0],sub=M.o.sub||(M.o.say&&!d.hidden?M.o.say:frame[1]);
  const box=M.box=mk("div","mg mg-"+d.id);box.setAttribute("role","dialog");box.setAttribute("aria-label",d.name);
  const bg=mk("div","mini-bg");paintBg(bg,d.bg);const card=mk("div","mini-card");
  const met=stat(d.id).n>0,crew=mk("div","mini-crew");M.pl=players();
  M.pl.slice(0,8).forEach((p,i)=>{const f=mk("span");f.style.setProperty("--i",i);f.append(A.AV.el(p.av,pick(["point","guard","think","surge","power"]),"xl full",p.name));crew.append(f)});
  card.append(mk("p","eyebrow",d.hidden?d.eyebrow:d.story&&!met?"New mini game · "+d.name:d.name+" · Level "+M.L),mk("h2","mini-title",title),mk("p","mini-sub",sub));
  if(!d.hidden&&!(M.o.from==="story"&&M.o.id&&M.o.sub))card.append(mk("p","mini-how",d.say));   /* the story has just said how it works */
  box.append(bg,card,crew);document.body.append(box);document.body.classList.add("mini-on");
  M.how={t:"word",big:d.hidden?title:d.name,sub:d.hidden?sub:d.say};M.pad=M.how;
  M.off=window.GN_GO?GN_GO.add({label:"Skip",run:()=>close(null)}):null;
  A.music();snd(d.open||"transition-fast",{vol:.4},"whoosh");cue("transition");sync();
  after(d.hidden?d.card||1800:M.o.from==="story"&&M.o.id?2600:reduce?3400:met?3600:5600,()=>d.hidden?go():count());
}
function count(){
  M.ph="count";const n=mk("div","mini-count","3");M.box.append(n);let i=3;
  const t=()=>{if(i){n.textContent=i;n.classList.remove("hit");void n.offsetWidth;n.classList.add("hit");snd("tick-lo",{vol:.5},"tick");i--;after(650,t)}else{n.remove();go()}};t();
}
function go(){
  const d=M.d;M.ph="play";M.box.classList.add("live");M.box.querySelector(".mini-crew").remove();const c=M.box.querySelector(".mini-card");if(c)c.remove();
  if(!d.hidden)snd("transition-tech",{vol:.35},"whoosh");
  const S=M.S=stage();M.t0=Date.now();
  d.start(S);sync();
  M.tick=setInterval(()=>run(S),100);
}
/* What a game works with.
     S.pl players [{pid,name,av,cpu}], S.hum the ones on phones, S.L level, S.lv(a,b) a value from a (level 1) to b (level 10)
     S.t seconds since the start, S.secs its length, S.left what remains, S.box where it draws
     S.pad(p) the same pad for every phone, S.pad(p, map) different ones by pid. Pads: see `phone` below.
     S.mark(pid, "ok"|"bad"|"in"|"", text) the row of faces, S.meter(0..1, text) the bar at the top, S.big(text, small)
     S.after(ms, f), S.soon(p, key, a, b) for computer players, S.chances what's left, S.miss(text) spend one, S.snd, S.tone, S.turn(key, list), S.give(pid, trip points), S.finish */
function stage(){
  const d=M.d,my=M,box=mk("div","mini-stage"),top=mk("div","mini-top"),lab=mk("b"),bar=mk("div","mini-meter"),fill=mk("i"),clock=mk("span","mini-clock"),lives=mk("span","hearts"),row=mk("div","mini-row"),chips={};
  bar.append(fill);top.append(lab,bar,lives,clock);M.box.append(top,box,row);const pl=M.pl=players();
  pl.forEach(p=>{const c=mk("div","mini-chip"+(p.cpu?" cpu":""));c.append(A.AV.el(p.av,"idle","",p.name),mk("span","",p.name),mk("em"));chips[p.pid]=c;row.append(c)});row.classList.toggle("many",pl.length>8);
  if(d.noRow)row.hidden=true;const soonT={};
  const full=d.chances!=null?d.chances:d.hidden?0:3;let left=full;
  const paint=lost=>{lives.textContent="";lives.setAttribute("role","img");lives.setAttribute("aria-label",left+" of "+full+" chances left");for(let i=0;i<full;i++)lives.append(mk("i",i<left?"":"gone"+(lost&&i===left?" pop":"")))};
  if(full)paint();else lives.hidden=true;
  const S={music:()=>A.music(),pl,hum:pl.filter(p=>!p.cpu),L:M.L,secs:M.o.secs&&!d.fixed?Math.max(15,Math.min(60,M.o.secs)):d.secs,box,mk,AV:A.AV,reduce,pick,shuffle:A.shuffle,snd,tone,turn,T:window.GN_SIDE_TEXT,o:M.o,x:{},
    lv:(a,b)=>a+(b-a)*(my.L-1)/9,
    get t(){return (Date.now()-my.t0)/1000},get left(){return S.secs-S.t},
    pad(p,map){my.pad=p;my.pads=map||null;sync()},
    mark(pid,c,x){const e=chips[pid];if(!e)return;e.classList.remove("ok","bad","in");if(c)e.classList.add(c);e.lastChild.textContent=x==null?"":x;A.AV.pose(e.firstChild,c==="ok"?"win":c==="bad"?"shock":"idle")},
    clear(){pl.forEach(p=>S.mark(p.pid,""))},
    meter(v,x){fill.style.transform="scaleX("+Math.max(0,Math.min(1,v))+")";if(x!=null&&lab.textContent!==x)lab.textContent=x},
    big(x,s){let b=box.querySelector(".mini-big");if(!x){if(b)b.remove();return null}if(!b){b=mk("div","mini-big");box.append(b)}b.className="mini-big";b.textContent="";b.append(mk("b","",x));if(s)b.append(mk("span","",s));b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");return b},
    get chances(){return left},
    miss(x){if(!full||left<1)return false;left--;paint(true);box.classList.remove("lost");void box.offsetWidth;box.classList.add("lost");if(x&&left){const n=mk("p","mini-note",x+" "+left+(left===1?" chance left":" chances left"));M.box.append(n);after(2400,()=>n.remove())}return !left},
    after,now:()=>Date.now(),
    soon(p,k,a,b){const q=p.pid+"|"+k;if(soonT[q]==null)soonT[q]=Date.now()+1000*(a+Math.random()*(b-a));return Date.now()>=soonT[q]},
    give(pid,n){if(window.GN_TOUR&&GN_TOUR.on())GN_TOUR.give(pid,n);if(window.GN_UP)GN_UP.give(pid,n*4)},
    who:pid=>pl.find(p=>p.pid===pid),clock:clock,finish};
  return S;
}
function run(S){
  if(!M||M.S!==S||M.ph!=="play")return;if(A.H!==M.H)return close(null);
  const d=M.d;let left=S.left;
  if(d.secs){const s=Math.max(0,Math.ceil(left));if(S.clock.textContent!==String(s)){S.clock.textContent=s;if(s<=5&&s>0){S.clock.classList.add("low");snd("tick-hi",{vol:.3},"tick")}}}
  M.beat=(M.beat||0)+1;
  try{
    if(d.cpu&&M.beat%3===0)S.pl.filter(p=>p.cpu).forEach(p=>{const m=M&&M.ph==="play"&&d.cpu(S,p);if(m)d.tap(S,p,m)});
    if(M&&M.ph==="play"&&d.tick)d.tick(S);
    left=S.left;
    if(M&&M.ph==="play"&&d.secs&&left<=0&&d.late!=="end"&&S.chances){
      if(!S.miss("Time!")){S.secs=Math.ceil(S.t)+Math.max(8,Math.round(d.secs*.45));S.clock.classList.remove("low");snd("buzzer-wrong",{vol:.3},"reject");left=S.left}}
    if(M&&M.ph==="play"&&(d.secs&&left<=0||S.t>Math.max(d.max||180,d.secs?S.secs+5:0))){if(d.end)d.end(S);if(M&&M.ph==="play")finish({won:false})}
  }catch(e){console.error("mini",d.id,e);close(null)}
  sync();
}
function finish(r){
  if(!M||M.ph!=="play")return;const d=M.d,S=M.S;M.ph="end";clearInterval(M.tick);
  const rows=r.rows||{},hum=S.hum.filter(p=>rows[p.pid]>0),top=Math.max(0,...hum.map(p=>rows[p.pid])),best=top?hum.filter(p=>rows[p.pid]===top).slice(0,3):[];
  M.res={id:d.id,name:d.name,won:!!r.won,skipped:false,stars:r.won?r.stars||(best.length&&M.L>6?3:M.L>3?2:1):0,best:best.map(p=>p.pid),rows};
  if(d.hidden)return after(r.wait||200,()=>close(M.res));
  const trip=window.GN_TOUR&&GN_TOUR.on(),pay=p=>(r.won?1:0)+(M.res.best.includes(p.pid)?1:0);
  if(trip)S.hum.forEach(p=>{if(pay(p))GN_TOUR.give(p.pid,pay(p))});
  if(window.GN_UP)S.hum.forEach(p=>GN_UP.give(p.pid,(r.won?6:2)+(M.res.best.includes(p.pid)?3:0)));
  SV().patch("side",x=>{const l=x.lv=x.lv||{},q=l[d.id]=l[d.id]||{l:1,n:0,w:0};q.n++;if(r.won)q.w++;q.l=Math.max(1,Math.min(10,M.L+(r.won?1:-1)))});
  /* a breath of silence, then the verdict */
  M.quiet=true;A.music();M.box.classList.add("over");
  after(reduce?200:650,()=>{
    const e=mk("div","mini-end "+(r.won?"won":"lost")),cast=mk("div","mini-endcast");
    (best.length?best:S.shuffle(S.hum).slice(0,3)).forEach((p,i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(A.AV.el(p.av,r.won?pick(["win","surge","leap"]):best.length?"point":"lose","xl full",p.name),mk("figcaption","",p.name));cast.append(f)});
    e.append(cast,mk("h2","mini-title",r.won?pick(["Got it!","That's the crew!","Handled!","Too easy!"]):pick(["So close!","Not this time","Shake it off","We'll get it back"])));
    if(r.line)e.append(mk("p","mini-sub",r.line));
    if(best.length)e.append(mk("p","mini-best",names(best)+" led the way"));
    if(trip&&(r.won||best.length))e.append(mk("p","mini-pay",(r.won?"1 trip point for everybody":"")+(r.won&&best.length?", ":"")+(best.length?"1 "+(r.won?"more ":"point ")+"for the best":"")));
    if(M.o.stakes&&r.won)e.append(mk("p","mini-pay",M.o.stakes));
    M.box.append(e);cue(r.won?"win":"lose");if(r.won){FX().confetti(110);snd("crowd-victory",{vol:.35})}else snd(pick(["crowd-ohhh","sad-trombone"]),{vol:.35});
    M.pad={t:"end",won:!!r.won,line:r.line||""};M.pads=trip?Object.fromEntries(S.hum.map(p=>[p.pid,{t:"end",won:!!r.won,line:r.line||"",pts:pay(p)}])):null;sync();
    after(reduce?3000:4600,()=>close(M.res));
  });
}
function after(ms,f){const my=M,t=setTimeout(()=>{if(M===my)try{f()}catch(e){console.error("mini",my.d.id,e);close(null)}},ms);if(M)M.timers.push(t);return t}
function close(res){
  if(!M)return;const m=M;M=null;clearInterval(m.tick);m.timers.forEach(clearTimeout);if(m.off)m.off();if(m.S&&m.S.x.stop)m.S.x.stop();
  document.body.classList.remove("mini-on");m.box.classList.add("out");setTimeout(()=>m.box.remove(),reduce?0:300);sync();
  A.music();if(A.H)A.broadcast();m.done(res||Object.assign(none(),{id:m.d.id,name:m.d.name}));
}
function paintBg(b,k){
  if(!k||k==="space"){const s=mk("div","leg-space");for(let i=0;i<40;i++){const d=mk("i");d.style.cssText=`left:${(i*61.8)%100}%;top:${(i*37.7)%100}%;--s:${1+i%3};animation-delay:-${(i*.29%3).toFixed(2)}s`;s.append(d)}return b.append(s)}
  const id=Array.isArray(k)?pick(k):k;
  if(["deck","vault","quarters","chamber"].includes(id)){const i=mk("img");i.src=GN_EDITION.art("worlds/rooms/"+id+".jpg");i.alt="";return b.append(i)}
  if(window.GN_PLACES&&GN_PLACES.has(id))b.innerHTML=GN_PLACES.art(id);
}

/* ---------- TV to phones ---------- */
function pub(){const d=dares();return M?{k:M.k,ph:M.ph,id:M.d.id,pad:M.pad,pads:M.pads,d}:d?{d}:null}
const dares=()=>window.GN_SIDE&&GN_SIDE.dares?GN_SIDE.dares():null;
function sync(){if(!A||!A.H||A.mode!=="host")return;const p=pub(),j=JSON.stringify(p);if(j===last)return;last=j;A.tell(p)}
function act(p){if(!M||M.ph!=="play"||!p||p.k!==M.k)return;const w=M.S.who(p.pid);if(!w||w.cpu)return;try{M.d.tap(M.S,w,p)}catch(e){console.error("mini",M.d.id,e)}sync()}

/* ---------- a phone ----------
   Pads: {t:"word",big,sub}                          nothing to press
         {t:"btns",q,note,b:[{l,i,s,p,av,on}],cols,big,once} buttons; note: something this phone knows; on: it is pressed; i a picture sign, p the person it stands for, once: one answer and it stays
         {t:"mash",l:[a,b]}  {t:"hold",l}  {t:"stop",l,key}  {t:"beat",l,key}  {t:"shapes",q2:[[sign,word]],b:[[sign,name]]}  {t:"say",o,b}  {t:"dare",x}  {t:"end",won,line,pts}
         {t:"aim",key}                              drag, let go: sends {a: angle in degrees, 0 is up, -80 to 80}
         {t:"dig",it:[emoji...],f:index,key}        a pile; tap to toss a thing out, sends {f:1} for the right one and {n} for how many were tossed
   A pad with the same content is left alone, so a thumb in the middle of something is never interrupted. */
let P={k:null,j:"",el:null,stop:null};
function phone(s,send,me){
  chip(s&&s.d&&s.d[me]);
  if(!s||!s.k){if(P.el){if(P.stop)P.stop();P.el.remove();P={k:null,j:"",el:null,stop:null};document.body.classList.remove("has-mini")}return}
  const p=s.pads&&s.pads[me]||s.pad;if(!p)return;const j=s.k+JSON.stringify(p);if(j===P.j)return;
  if(P.stop)P.stop();P.stop=null;P.j=j;const was=P.k;P.k=s.k;
  if(!P.el){P.el=mk("div");P.el.id="miniPad";document.body.append(P.el);document.body.classList.add("has-mini")}
  const e=P.el,F=window.GN_FX,out=o=>send(Object.assign({k:s.k},o)),buzz=n=>F.vibrate(n);
  e.className="p-"+p.t;e.textContent="";if(was!==s.k){buzz([40,40,40]);e.scrollTop=0}
  if(p.q)e.append(mk("p","mp-q",p.q));if(p.note)e.append(mk("p","mp-order small",p.note));
  const press=(b,f)=>{b.addEventListener("pointerdown",ev=>{ev.preventDefault();if(!b.disabled)f(b)});b.addEventListener("keydown",ev=>{if((ev.key==="Enter"||ev.key===" ")&&!ev.repeat){ev.preventDefault();if(!b.disabled)f(b)}})};
  const big=(l,c)=>{const b=mk("button","mp-big "+(c||""),l);b.type="button";e.append(b);return b};
  const face=(b,q)=>{if(q.av&&window.GN_AV)b.append(GN_AV.el(q.av,"idle","",q.l));if(q.i)b.append(mk("i","",q.i));b.append(mk("b","",q.l));if(q.s)b.append(mk("small","",q.s))};
  if(p.t==="word"){e.append(mk("p","mp-word",p.big));if(p.sub)e.append(mk("p","mp-sub",p.sub))}
  else if(p.t==="end"){e.append(mk("p","mp-word",p.won?"We did it!":"So close!"));if(p.line)e.append(mk("p","mp-sub",p.line));if(p.pts)e.append(mk("p","mp-pts","+"+p.pts+(p.pts===1?" trip point":" trip points")));buzz(p.won?[30,40,30,40,120]:200)}
  else if(p.t==="btns"||p.t==="say"){
    if(p.o){e.append(mk("p","mp-sub","Shout this:"),mk("p","mp-order",p.o));buzz(60)}
    const g=mk("div","mp-grid c"+(p.cols||(p.b.length>4?2:p.b.length>2&&p.b.every(b=>b.l.length<12)?2:1))+(p.tall?" tall":""));
    p.b.forEach((q,i)=>{if(q.p&&q.p===me&&p.notme)return;const b=mk("button");b.type="button";if(p.once||q.on!=null)b.setAttribute("aria-pressed",String(!!q.on));face(b,q);
      press(b,()=>{if(p.once&&g.dataset.in&&!p.change)return;g.dataset.in=1;if(p.once)[...g.children].forEach(c=>{c.setAttribute("aria-pressed",String(c===b));if(!p.change)c.disabled=c!==b});else{b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit")}buzz(18);F.play("tap");out({v:q.v==null?i:q.v})});g.append(b)});e.append(g)}
  else if(p.t==="mash"){
    let n=0,lastB=-1,sent=0;const r=mk("div","mp-mash"),c=mk("p","mp-count","0");e.append(c,r);
    p.l.forEach((l,i)=>{const b=mk("button","",l);b.type="button";press(b,()=>{if(lastB===i)return;lastB=i;n++;c.textContent=n;b.classList.add("down");r.children[1-i].classList.remove("down");buzz(8)});r.append(b)});
    const t=setInterval(()=>{if(n!==sent){sent=n;out({n})}},200);P.stop=()=>clearInterval(t)}
  else if(p.t==="hold"){
    const b=big(p.l,"hold");let on=false;const set=v=>{if(v===on)return;on=v;b.classList.toggle("down",v);buzz(v?15:8);out({h:v?1:0})};
    b.addEventListener("pointerdown",ev=>{ev.preventDefault();try{b.setPointerCapture(ev.pointerId)}catch(x){}set(true)});["pointerup","pointercancel","lostpointercapture"].forEach(n=>b.addEventListener(n,()=>set(false)));
    b.addEventListener("keydown",ev=>{if(ev.key===" "||ev.key==="Enter"){ev.preventDefault();set(true)}});b.addEventListener("keyup",()=>set(false));b.addEventListener("contextmenu",ev=>ev.preventDefault());
    const t=setInterval(()=>{if(on)out({h:1})},700);P.stop=()=>clearInterval(t)}   /* said again, in case a message gets lost */
  else if(p.t==="stop"){const t0=performance.now(),b=big(p.l,"stop");press(b,()=>{b.disabled=true;b.textContent="Locked in";buzz(40);out({ms:Math.round(performance.now()-t0),key:p.key})})}
  else if(p.t==="beat"){const ts=[],b=big(p.l,"beat");press(b,()=>{ts.push(Math.round(performance.now()));b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");buzz(12);out({ts:ts.slice(-12),n:ts.length,key:p.key})})}
  else if(p.t==="shapes"){
    let i=0,right=0;const sign=mk("div","mp-sign"),g=mk("div","mp-grid c2"),show=()=>{if(i>=p.q2.length){sign.textContent="Done!";g.remove();return}sign.textContent="";sign.append(mk("i","",p.q2[i][0]),mk("b","",p.q2[i][1]))};
    p.b.forEach(q=>{const b=mk("button","",q[1]);b.type="button";press(b,()=>{const ok=p.q2[i]&&p.q2[i][0]===q[0];if(ok)right++;i++;buzz(ok?12:120);F.play(ok?"tap":"reject");out({n:right,d:i});show();if(!ok){[...g.children].forEach(c=>c.disabled=true);setTimeout(()=>[...g.children].forEach(c=>c.disabled=false),900)}});g.append(b)});e.append(sign,g);show()}
  else if(p.t==="aim"){
    let a=0,on=false;const z=mk("div","mp-aim"),ar=mk("i"),ball=mk("b");z.tabIndex=0;z.setAttribute("role","slider");z.setAttribute("aria-label","Aim");z.setAttribute("aria-valuemin","-80");z.setAttribute("aria-valuemax","80");z.append(ar,ball,mk("p","","Drag to aim, let go to shoot"));e.append(z);
    const set=v=>{a=Math.max(-80,Math.min(80,Math.round(v)));z.style.setProperty("--a",a+"deg");z.setAttribute("aria-valuenow",a)},shoot=()=>{z.classList.remove("go");void z.offsetWidth;z.classList.add("go");buzz(25);F.play("swoosh");out({a})};set(0);
    const at=ev=>{const r=z.getBoundingClientRect(),q=ball.getBoundingClientRect(),y=q.top+q.height/2-ev.clientY,x=ev.clientX-r.left-r.width/2;set(y<6?Math.sign(x)*80:Math.atan2(x,y)*180/Math.PI)};
    z.addEventListener("pointerdown",ev=>{ev.preventDefault();try{z.setPointerCapture(ev.pointerId)}catch(x){}on=true;z.classList.add("on");at(ev)});z.addEventListener("pointermove",ev=>{if(on)at(ev)});
    z.addEventListener("pointerup",()=>{if(on){on=false;z.classList.remove("on");shoot()}});z.addEventListener("pointercancel",()=>{on=false;z.classList.remove("on")});
    z.addEventListener("keydown",ev=>{if(ev.key==="ArrowLeft"||ev.key==="ArrowRight"){ev.preventDefault();set(a+(ev.key==="ArrowLeft"?-5:5))}else if((ev.key==="Enter"||ev.key===" ")&&!ev.repeat){ev.preventDefault();shoot()}})}
  else if(p.t==="dig"){
    let n=0,busy=false;const z=mk("div","mp-dig");e.append(z);
    p.it.forEach((x,i)=>{const b=mk("button","",x[0]);b.type="button";b.setAttribute("aria-label",x[1]);const c=(i*61.8+17)%100,d=(i*37.7+i*i*7)%100;b.style.cssText=`left:${8+c*.68}%;top:${4+d*.74}%;--r:${(i*47)%50-25}deg;z-index:${i+1}`;
      press(b,()=>{if(busy||b.classList.contains("out"))return;if(i===p.f){busy=true;b.classList.add("got");buzz([30,30,60]);F.play("accept");[...z.children].forEach(q=>q!==b&&q.classList.add("out"));out({f:1,n})}
        else{busy=true;setTimeout(()=>busy=false,170);b.classList.add("out");b.style.setProperty("--x",(i%2?1:-1)*(60+i%5*20)+"vw");n++;buzz(10);F.play("tap");out({n});setTimeout(()=>b.remove(),380)}});z.append(b)})}
  else if(p.t==="boss"&&window.GN_BOSS)P.stop=GN_BOSS.pad(p,{e,out,press,buzz,mk});   /* a boss battle draws its own (boss.js) */
  else if(p.t==="dare"){e.append(mk("p","mp-sub","Your secret dare"),mk("p","mp-order",p.x),mk("p","mp-sub","Do it before the next break. Don't show anybody."));const b=big("Got it","small");press(b,()=>{b.disabled=true;b.textContent="Shh…";out({ok:1})})}
}
/* the dare stays on the phone, folded up, until it's settled */
function chip(x){let c=document.getElementById("dareChip");if(!x){if(c)c.remove();return}if(c&&c.dataset.x===x)return;if(c)c.remove();c=mk("button","","My dare");c.id="dareChip";c.type="button";c.dataset.x=x;c.setAttribute("aria-expanded","false");c.onclick=()=>{const o=c.getAttribute("aria-expanded")!=="true";c.setAttribute("aria-expanded",String(o));c.textContent=o?x:"My dare"};document.body.append(c)}

return {init(a){A=a;if(window.GN_SIDE)GN_SIDE.init(a)},play,playing:()=>!!M,stop:()=>close(null),pub,act,phone,sync,turn,
  /* the music while one is on: [suite, scene], or null for silence */
  bed:()=>{const b=M&&!M.quiet&&M.d.bed;return (typeof b==="function"?b(M):b)||null},
  has:id=>DEFS().some(d=>d.id===id),list:()=>DEFS().filter(d=>!d.hidden&&found(d)).map(d=>({id:d.id,name:d.name,tag:d.tag,min:d.people||1,say:d.say})),stat,get _(){return M}};
})();

/* ---------- what a break brings ----------
   On a trip: a mini game, then a secret dare for everybody; at the next break the dares are settled and the crew may take on a challenge
   for the next stop. With one chance left, a mini game can win one back. In the season the story can keep a break for itself:
   H.tour.saga.noMini (no mini game) and H.tour.saga.noDares (no dares, no challenge).
   H.tour.mini = {dares:{pid:text}, bet:{id,i,pair,key}, asked:{game:1}} is saved with the trip. */
window.GN_SIDE=(function(){
"use strict";
let A=null,mixing=false,rounds=0;
const box=()=>{const t=A.H.tour;return t?t.mini||(t.mini={}):{}};
const saga=k=>{const t=A.H.tour;return !!(t&&t.season&&t.saga&&t.saga[k])};
const key=p=>A.whoKey(p.av,p.name);
/* what everybody scored at the stop that just ended */
function scored(){const H=A.H,b=H.tour&&H.tour.base||{};return H.roster.map(p=>({pid:p.pid,name:p.name,av:p.av,cpu:!!p.cpu,k:key(p),n:(H.scores[p.pid]||0)-(b[p.pid]||0)})).sort((a,c)=>c.n-a.n)}
const board=()=>Object.entries(A.H.tour.pts||{}).map(([k,p])=>({k,name:p.name,pts:p.pts})).sort((a,b)=>b.pts-a.pts);
/* Crew challenges. ok(o): did it work out? They fit any game, because nobody knows yet which one comes next. */
const BETS=[
  {id:"clean",name:"Clean run",say:"Win the next stop without losing a chance. If we play each other there, everybody has to score.",pts:3,ok:o=>o.won===null?o.rows.filter(r=>!r.cpu).every(r=>r.n>0):o.won===true&&!o.lost},
  {id:"hands",name:"All hands",say:"Everybody on a phone scores at the next stop.",pts:2,ok:o=>o.won!==false&&o.rows.filter(r=>!r.cpu).every(r=>r.n>0)},
  {id:"new",name:"Somebody new",say:b=>"Anybody but "+b.lead+" comes out on top of the next stop.",pts:2,need:()=>{const b=board();return b.length>1&&b[0].pts>b[1].pts?{lead:b[0].name,key:b[0].k}:null},ok:(o,b)=>o.won!==false&&o.rows.length>0&&o.rows[0].n>0&&!o.rows.some(r=>r.k===b.key&&r.n===o.rows[0].n)},
  {id:"up",name:"Lift them up",say:b=>b.lead+" finishes in the top half of the next stop. Help however you can.",pts:3,need:()=>{const b=board().filter(x=>A.humans().some(h=>key(h)===x.k));const l=b[b.length-1];return b.length>2&&l.pts<b[0].pts?{lead:l.name,key:l.k}:null},ok:(o,b)=>{const i=o.rows.findIndex(r=>r.k===b.key);return i>=0&&o.rows[i].n>0&&o.rows.filter(r=>r.n>o.rows[i].n).length<o.rows.length/2}},
  {id:"pair",name:"Partners",say:b=>b.lead+" are partners. One of them has to win the next stop.",pts:3,need:()=>{const h=A.shuffle(A.humans());return h.length>2?{lead:h[0].name+" and "+h[1].name,key:[key(h[0]),key(h[1])]}:null},ok:(o,b)=>o.won!==false&&o.rows.some(r=>b.key.includes(r.k)&&r.n>0&&r.n===o.rows[0].n)},
  {id:"double",name:"Double or nothing",say:"Win the next stop and everybody gets 4. Lose it and everybody drops 2.",pts:4,lose:2,ok:o=>o.won===null?o.rows.filter(r=>!r.cpu).every(r=>r.n>0):o.won===true}
];
const sayOf=(b,x)=>typeof b.say==="function"?b.say(x):b.say;
const scene=(kind,o)=>new Promise(done=>{let over=false;const end=()=>{if(!over){over=true;done()}};const ms=A.CINE.play(kind,Object.assign({game:A.H.game,sound:A.FX.isOn(),done:end},o));setTimeout(end,(ms||0)+900)});
/* a challenge for the next stop, or not */
async function offer(i){
  const l=A.shuffle(BETS).map(b=>({b,x:b.need?b.need():{}})).filter(q=>q.x).slice(0,2);if(l.length<2||!A.humans().length)return;
  const k=await new Promise(r=>GN_GO.vote({eyebrow:"Crew challenge",title:"Feeling brave?",sub:"One challenge for the next stop. Everybody's in it together.",secs:18,
    opts:l.map(q=>({label:q.b.name,sub:sayOf(q.b,q.x)+" +"+q.b.pts+" each"})).concat({label:"Play it safe",sub:"No challenge. No shame."}),done:r}));
  if(k<2&&A.H&&A.H.tour)box().bet={id:l[k].b.id,i:i+1,lead:l[k].x.lead||"",key:l[k].x.key||null};
}
async function settle(o){
  const m=box(),b=m.bet;if(!b)return;m.bet=null;const d=BETS.find(x=>x.id===b.id);if(!d||b.i!==o.i)return;
  const r=A.H.run||{},won=o.won,ok=!!d.ok({won,lost:r.hearts<(r.max||3)||(A.H.tour.log.length&&A.H.tour.log[A.H.tour.log.length-1].won===false),rows:scored().filter(r=>!r.cpu)},b),hum=A.humans();
  hum.forEach(p=>{if(ok)GN_TOUR.give(p.pid,d.pts);else if(d.lose)GN_TOUR.give(p.pid,-d.lose);if(ok&&window.GN_UP)GN_UP.give(p.pid,10)});
  await scene(ok?"reward":"act",{eyebrow:"Crew challenge: "+d.name,title:ok?"We called it!":"Not this time",sub:ok?"+"+d.pts+" trip points for everybody.":d.lose?"Everybody drops "+d.lose+". Nobody say a word.":"Nothing lost. It was worth a try.",who:A.shuffle(hum).slice(0,4).map(p=>({av:p.av,name:p.name})),mood:ok?"win":"think",ms:ok?3800:3200});
}
async function dealDares(){
  const T=window.GN_SIDE_TEXT.dares,d={};A.humans().forEach(p=>{let x;for(let i=0;i<4;i++){x=GN_MINI.turn("dares",T);if(!Object.values(d).includes(x))break}d[p.pid]=x});
  if(!Object.keys(d).length)return;const r=await GN_MINI.play({id:"dares",dares:d});if(!r.skipped)box().dares=d;GN_MINI.sync();
}
async function judge(){
  const m=box(),d=m.dares;if(!d)return;const on=A.humans().filter(p=>d[p.pid]);if(on.length)await GN_MINI.play({id:"judge",dares:d});m.dares=null;GN_MINI.sync();
}
/* The trip waits for this one. o: {kind:"stop"|"last"|"round"|"retry", i, n, game, won, hearts} */
async function between(o){
  if(!A||!A.H||!A.humans().length||GN_MINI.playing())return;const t=A.H.tour;
  if(o.kind==="retry"){const m=t?box():A.H.run||{};m.asked=m.asked||{};if(o.hearts!==1||m.asked[o.game+o.i])return;m.asked[o.game+o.i]=1;return chance("One chance left","Win this and we get one back.")}
  if(o.kind==="round"){if(++rounds%3===0)await GN_MINI.play();return}
  if(!t)return;
  await settle(o);if(!alive(t))return;
  const last=o.kind==="last",more=!last&&o.i+1<o.n,talk=!saga("noDares");
  if(box().dares){await judge();if(alive(t)&&more&&talk)await offer(o.i);return}
  if(last)return;
  if(!saga("noMini"))await GN_MINI.play();
  if(alive(t)&&more&&talk)await dealDares();
}
const alive=t=>!!(A.H&&A.H.tour===t);
async function chance(title,sub){const r=await GN_MINI.play({title,sub,stakes:"And one chance back"});if(r.won&&A.H&&A.H.run)GN_TOUR.heart(1);return r}
/* from the lobby: a run of mini games, for when nobody wants to sit through a whole game */
async function mix(n){if(mixing||GN_MINI.playing())return;mixing=true;const H=A.H;let w=0,k=0,i=0;try{for(;i<n;i++){const r=await GN_MINI.play();if(A.H!==H||!r.id)break;if(!r.skipped)k++;if(r.won)w++}}finally{mixing=false}if(A.H===H&&k)await scene("win",{eyebrow:k+(k===1?" mini game":" mini games"),title:w+" out of "+k,sub:w===k?"A perfect run. Tell somebody.":w*2>=k?"The crew still has it.":"Same time tomorrow?",who:A.humans().slice(0,4).map(p=>({av:p.av,name:p.name})),sahab:w*2>=k?"win":"nap"});if(A.H===H)A.renderHost()}
return {init(a){A=a},between,chance,mix,busy:()=>mixing||!!(window.GN_PARTY&&GN_PARTY.busy()),BETS,dares:()=>A&&A.H&&A.H.tour&&A.H.tour.mini&&A.H.tour.mini.dares||null};
})();
