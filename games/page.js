/* Same Page (id "page"): two crews, two stories, one screen. Everybody sees both pages, and neither crew can finish without the other.
   games/page-chapters.js holds the chapters, games/page-sim.js the rules, games/page-cpu.js the computer partner, games/page-worlds.js the places and
   games/page3d.js the picture. Every phone is a controller: a stick, Jump and Power. A phone can also show the story from right behind its own person ("See it on my phone"):
   the TV sends it the numbers, and the phone draws them itself.
   A press says the whole state of the pad, so a lost message never loses a jump. link.js carries it straight from phone to TV. */
(function(){
"use strict";
const ID="page",SIM=window.GN_PAGE,CH=window.GN_PAGES,CPU=window.GN_PAGECPU,AV=window.GN_AV,CREW=[{name:"Left Crew",c:"#35d0ff",t:"#15130e"},{name:"Right Crew",c:"#ffb02a",t:"#15130e"}];
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),SV=()=>window.GN_SAVE,chOf=x=>CH.get(x&&x.chap);
/* partners nobody is holding a phone for. A helper is made up here when a crew has nobody in it. Computer players have a seat in the room and score like anybody else */
const drone=p=>/^cpu\d/.test(p),seat=p=>{const q=K.H&&K.H.roster.find(q=>q.pid===p);return !!(q&&q.cpu)},nameOf=p=>drone(p)?((X().who||{})[p]||{}).name||"Helper":K.nameOf(p),avId=p=>drone(p)?((X().who||{})[p]||{}).av||"fro":AV.norm(K.avOf(p).av,K.nameOf(p));
const pic=(p,mood,cls)=>drone(p)?AV.el(avId(p),mood||"idle",cls):K.pic(p,mood,cls),colOf=p=>(X().col||{})[p]||AV.color(avId(p)),clock=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const SPARE=["#ff7a1a","#12b5c9","#ff5fa8","#8a5cff","#7ac70c","#ffffff","#b8743a","#ff4d4d","#00d1a0","#ffd9a0"];
function colours(ids,av){const o={},taken=new Set();ids.forEach(p=>{const c=AV.color(av(p));if(!taken.has(c)){taken.add(c);o[p]=c}});ids.forEach(p=>{if(!o[p]){const c=SPARE.find(q=>!taken.has(q))||"#ffffff";taken.add(c);o[p]=c}});return o}
const inkOn=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.04?v/12.92:Math.pow((v+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return (l+.05)/.055>1.05/(l+.05)?"#15130e":"#ffffff"};
const infos=(ids,av,name,col)=>Object.fromEntries(ids.map(p=>{const a=AV.LIST.find(q=>q.id===av(p))||AV.LIST[4],c=col(p);return [p,{av:a.id,name:name(p),color:c,ink:inkOn(c),skin:a.skin}]}));

/* ---------- whose picture goes where on the TV ---------- */
const SC=window.GN_PAGESCREENS,scrKey="flaudjer:page:screens";
const botIn=x=>p=>drone(p)||!!(x.bots||[]).includes(p);
function scrOf(x){const n=x.order.filter(p=>!botIn(x)(p)).length;let d={};try{d=JSON.parse(localStorage.getItem(scrKey)||"{}")}catch(e){}return SC.clean(x.scr,{mode:d.mode,split:d.split&&n>2?d.split:n>2?4:2})}
const panesOf=(x,split)=>SC.panes(x.order,x.crew,botIn(x),split);
function setScr(s){const x=X();if(!x)return;x.scr=SC.clean(s,scrOf(x));try{localStorage.setItem(scrKey,JSON.stringify({mode:x.scr.mode,split:x.scr.split}))}catch(e){}place();tell();if(ui&&ui.arr)ui.arr.paint()}
/* tell the picture and the words under it where everybody sits */
function place(){
  const x=X();if(!x||!view||!ui||!ui.say)return;let s=scrOf(x),box=view.el;const l=SC.sort(panesOf(x,s.split),s.slots),tall=box.clientWidth<box.clientHeight*.9,R=SC.rects(l.length,s.mode!=="row"?s.mode:tall?"stack":l.length>2&&box.clientWidth<520?"grid":"row");l.forEach((p,i)=>{p.r=R[i]});view.tiles(l);ui.tiles=l;ui.box=box.clientWidth+"x"+box.clientHeight;ui.shared=null;
}
function captions(shared){
  const l=shared?[0,1].map(c=>({crew:c,r:view.el.clientWidth<view.el.clientHeight*.9?[0,0,1,1-c*.13]:[c/2,0,.5,1]})):ui.tiles;
  ui.say.forEach((b,i)=>{const p=l[i];b.box.hidden=!p;if(!p)return;b.c=p.crew;b.t=b.n=null;const [a,q,w,h]=p.r,m=Math.min(.015,w*.03);b.box.style.cssText=`left:${(a+m)*100}%;width:${(w-m*2)*100}%;bottom:calc(${(1-q-h)*100}% + 16px);--c:${CREW[p.crew].c}`;b.i.textContent=CREW[p.crew].name;b.box.classList.toggle("slim",w<.3||h<.34)})
}
function screens(open){
  if(!ui||!ui.stage)return;if(ui.arr){ui.arr.remove();ui.arr=null}if(!open){last=performance.now();return}const x=X();
  ui.arr=SC.panel({el,get:()=>scrOf(X()),set:setScr,panes:n=>panesOf(X(),n),can4:()=>SC.most(x.order,x.crew),name:nameOf,col:colOf,crew:CREW,done:()=>screens(false)});view.el.append(ui.arr);const b=ui.arr.querySelector(".sp-done");if(b)b.focus({preventScroll:true});
}

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,eyeAt=0,goAt=0,heard={},wire=null,ui=null,fxAt={},news={},sent={},eyes={},back=null,steps={};
function cfgRows(box,c,set,segRow){box.append(segRow("How tough",[["chill","Chill"],["regular","Regular"]],c.tough,set("tough"),c.tough==="regular"?"A fall costs the family a drop of ink. Run dry and that's one of your three chances.":"More ink in the bottle, and The Editor takes its time."))}
/* the way the pictures were set up stays from one chapter to the next */
let keepScr=null;
/* two crews as even as they can be. Nobody plays alone: an empty crew gets a helper */
async function deal(ids){
  const c=K.cfg(ID),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))}),q=K.H.level&&K.H.level.set&&K.H.level.set.ch||c.ch,T=window.GN_TOUR,lives=T?T.left(ID):3;
  K.H.round=r.round;stop();{const was=X();if(was&&was.scr)keepScr=was.scr}const ppl=K.shuffle(ids.filter(p=>!seat(p))).concat(ids.filter(seat)),x=K.H.ext={chap:CH.LIST.some(z=>z.id===q)?q:CH.LIST[0].id,order:ppl,crew:{},who:{},ready:{},lives,max:Math.max(lives,T?T.full():3),chill:c.tough!=="regular",bots:ids.filter(seat),scr:keepScr,clear:false,time:0,words:0,note:null};
  ppl.forEach((p,i)=>{x.crew[p]=i%2});helpers(x);x.col=colours(x.order,avId);
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
function helpers(x){x.order=x.order.filter(p=>!drone(p));x.who={};const taken=x.order.map(avId),names=K.H.roster.map(p=>p.name.trim().toLowerCase()),free=AV.LIST.filter(a=>!AV.isFamily(a.id)&&!taken.includes(a.id));[0,1].forEach(c=>{if(x.order.some(p=>x.crew[p]===c))return;const a=free[(K.H.round||0)%free.length]||AV.LIST[5],p="cpu"+c;x.who[p]={av:a.id,name:names.includes(a.name.toLowerCase())?a.name+" Bot":a.name};x.crew[p]=c;x.order.push(p)})}
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="scr"&&X()){setScr(p.s);return}
  if(p.type==="crew"&&K.H.phase==="crew"){
    if(p.swap){const c=x.crew[p.pid],n=k=>x.order.filter(q=>x.crew[q]===k&&!drone(q)).length;if(n(1-c)-n(c)<2){x.crew[p.pid]=1-c;delete x.ready[p.pid];helpers(x);x.col=colours(x.order,avId);K.FX.play("pop")}}
    if(p.ready&&!x.ready[p.pid]){x.ready[p.pid]=1;K.FX.play("join")}tell();K.renderHost()}
}
function input(pid,t){
  if(typeof t!=="string")return;if(t[0]==="e"){eyes[pid]=t[1]==="1"?1:0;return}
  if(!S||!S.players[pid])return;const v=t.split("|").map(Number);if(v.length<6||!v.every(Number.isFinite))return;const [x,y,jh,j,ph,p]=v,m=S.players[pid];if(!heard[pid]){m.sj=j;m.sp=p}
  heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,x)),y:Math.max(-1,Math.min(1,y)),jh:jh?1:0,j,ph:ph?1:0,p});
}
const begin=()=>{if(X()&&K.H.phase==="crew")K.setPhase("play")},bots=()=>X().order.filter(p=>drone(p)||seat(p));
function setup(){
  const x=X(),k=K.H.round+"."+K.H.code;if(simKey===k&&S)return;simKey=k;heard={};news={};sent={};steps={};said={};hush();const ch=chOf(x);
  S=SIM.make({ch,d:ch.hard,order:x.order,crew:x.crew,lives:x.lives,max:x.max,chill:x.chill,seed:K.H.round||1,cpu:Object.fromEntries(bots().map(p=>[p,1]))});S.cpus=bots();if(back){S.load(back);back=null}goAt=0;acc=0;
  if(view){view.start(S,infos(x.order,avId,nameOf,colOf));view.maps([0,1].map(c=>!x.order.some(p=>x.crew[p]===c&&!drone(p)&&!seat(p))))}
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
function stop(){cancelAnimationFrame(raf);raf=0;S=null;simKey="";hush()}
function big(t,ms,cls){if(!ui||!ui.big)return;ui.big.textContent=t;ui.big.className="rb-big sp-big "+(cls||"");void ui.big.offsetWidth;ui.big.classList.add("in");clearTimeout(ui.bt);ui.bt=setTimeout(()=>ui.big.classList.remove("in"),ms||900)}
/* The Editor writes in the margin */
let said={};function margin(t){if(!ui||!ui.note)return;ui.noteT.textContent=t;ui.note.classList.add("in");rec("tech-text-glitch",.12,1.3,{len:.8});clearTimeout(ui.nt);ui.nt=setTimeout(()=>ui.note.classList.remove("in"),5200)}
/* something a phone should be able to feel: o fell, h helped, s same page, w somebody made your way, d door, t traded, j landed on a ride hit, b boss hit, c chance lost, x a word */
function feelIt(p,k){if(!S||!S.players[p]||drone(p))return;const n=news[p]||(news[p]=[0,""]);n[0]++;n[1]=(n[1]+k).slice(-4);if(k!=="x")postAt=0}
const every=k=>S.order.forEach(p=>feelIt(p,k)),crewFeel=(c,k)=>S.order.forEach(p=>{if(S.players[p].crew===c)feelIt(p,k)});
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="play"){raf=0;hush();return}raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;
  const busy=K.CINE.playing()||!!(ui&&ui.arr);
  if(!goAt&&!busy&&view&&view.el.isConnected){goAt=now+2400;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S){big(String(n),650);K.FX.play("tick")}},i*800))}
  if(goAt&&goAt!==1&&now>=goAt){goAt=1;big("Go!",900);K.FX.play("whistle")}
  if(goAt===1&&!busy){
    for(const p in heard){const i=S.players[p].in;if((i.x||i.y||i.jh)&&now-heard[p]>(wire&&wire.up(p)?700:2600))S.input(p,{x:0,y:0,jh:0})}
    acc+=dt;while(acc>=1/60){acc-=1/60;S.cpus.forEach(p=>S.input(p,CPU.think(S,p)));S.step(1/60)}
    events(now);feet(now);if((S.over||S.done)&&!S.endAt)S.endAt=now;
  }
  if(view)view.draw(S,dt);
  if(now-hudAt>110){hudAt=now;hud();room()}
  if(now-postAt>140){postAt=now;push(now)}
  if(now-eyeAt>62&&wire){eyeAt=now;let t="";for(const p in eyes)if(eyes[p]&&S.players[p]&&wire.up(p)){if(!t)t="s"+JSON.stringify(S.snap());wire.post(p,t)}}
  if(S&&S.endAt&&now-S.endAt>2600)finish(S.done);
}
/* the way across a floor their partners can't see. Only the crew on the other page gets it, and it's on their phones, not on the TV */
function mapFor(c){const b=S.bag().boards.find(b=>b.st===S.story(c));if(!b||S.R().shared)return null;const o=S.team(1-c),far=Math.max(...o.map(m=>m.safe.s));if(o.every(m=>m.s>b.s0+b.rows*3))return null;return {lane:b.lane,at:Math.max(-1,Math.min(b.rows-1,Math.floor((Math.max(far,...o.filter(m=>m.g).map(m=>m.s))-b.s0)/3)))}}
/* what each phone needs to know, several times a second when the straight line is open */
function push(now){
  const x=X(),r=S.R(),h=[S.hint(0),S.hint(1)],mp=[mapFor(0),mapFor(1)],note=[h,S.room,r.flip,S.lives,mp,r.kind,S.pilot()],k=JSON.stringify([h,S.room,S.lives,mp.map(m=>!!m)]);x.time=S.t;x.words=S.words;
  if(x.noteK!==k){x.noteK=k;x.note=note;if(x.lives!==S.lives)x.lives=S.lives;tell()}
  if(!wire)return;S.order.forEach(p=>{if(drone(p))return;const m=S.players[p],c=m.crew,near=!S.ride&&!r.shared&&m.st==="on"&&S.near(m)&&!S.lit(S.near(m).id)?1:0,t=JSON.stringify([m.st,h[c],r.flip,r.kind,S.lives,Math.round(S.ink),S.inkMax,S.pilot()===c?1:0,mp[c],near,S.room,...(news[p]||[0,""])]);if(sent[p]&&sent[p][0]===t&&now-sent[p][1]<900)return;sent[p]=[t,now];wire.post(p,t)});
}
/* ---------- what it sounds like ---------- */
const BED={neon:["rain-loop",.16,"metal"],pine:["run-jungle",.3,"wood"],kitchen:["run-kitchen",.28,"wood"],moon:["engine-hum-loop",.12,"metal"],kingdom:["wind-loop",.16,"wood"],arcade:["run-computer",.28,"metal"],deep:["run-deep",.36,"sand"],desert:["wind-loop",.2,"sand"],juke:["run-swamp",.34,"wood"],candy:["run-candy",.26,"sand"],ice:["run-ice",.28,"stone"],block:["run-roof",.24,"stone"],clock:["run-clock",.26,"metal"],toys:["run-candy",.2,"wood"],dino:["run-jungle",.3,"sand"],museum:["wind-loop",.1,"stone"],junkanoo:["run-beach",.28,"stone"],pirate:["storm-loop",.2,"wood"],paper:["run-clock",.16,"sand"],ink:["storm-loop",.12,"sand"]};
const rec=(n,vol,rate,o)=>!!(window.GN_FX&&GN_FX.rec&&GN_FX.rec(n,Object.assign({vol,rate:rate||1},o))),wob=k=>1+(Math.random()-.5)*(k||.12);let beds=[null,null],stepAt=0;
function hush(){beds.forEach(b=>b&&b.stop());beds=[null,null]}
function room(){if(!S||!window.GN_FX||!GN_FX.loop)return;const ch=S.ch;[0,1].forEach(q=>{const b=BED[ch.stories[q].look];if(!beds[q])beds[q]=GN_FX.loop(b[0]);if(beds[q])beds[q].vol(GN_FX.isOn()&&!document.hidden?b[1]*.8:0)})}
const HEAR={jump:[["jump",.1],"hop"],double:[["jump",.18,1.35],"hop"],dash:[["transition-air",.16,1.8,{len:.4}],"swoosh"],glide:[["transition-air",.12,1.1,{len:.8}],"swoosh"],dive:[["transition-air",.14,1.9,{len:.3}],"swoosh"],spring:[["bounce",.42],"boing"],land:[["land",.14],null],crack:[["crumble",.4],"crunch"],oops:[["powerdown",.2,1.3,{len:1}],"ouch"],back:[["chime",.16,1.2],"popb"],
  light:[["chime",.42,1.1],"solve"],tap:[["ui-blip",.4,.9],"popb"],same:[["shock",.45,1.1],"accept"],swing:[null,"tick"],word:[["chime",.1,1.8],"record"],ink:[["chime",.35,1.5],"accept"],wipe:[["powerdown",.4],"buzzer"],door:[["tech-door-open",.35],"swoosh"],tag:[["bounce",.2,1.4],"join"],blast:[["fire",.35],"slam"],crash:[["collapse",.35,1.3,{len:1}],"slam"],trade:[["transition-magic",.35],"whoosh"],rideout:[["transition-air",.3],"swoosh"],aim:[["warn",.12,1.2],"tick"],slam:[["thud",.5],"slam"],open:[["riser",.3,1,{len:2}],"tick"],shut:[["powerdown",.25],"thud"],bosshit:[["impact",.55],"slam"]};
function sound(k,now){const h=HEAR[k];if(!h||now-(fxAt[k]||0)<70)return;fxAt[k]=now;const r=h[0];if(r&&rec(r[0],r[1],(r[2]||1)*wob(),r[3]))return;if(h[1])K.FX.play(h[1])}
function feet(now){if(!S||S.ride)return;S.order.forEach(p=>{const m=S.players[p],n=Math.floor(m.run/1.9);if(steps[p]===n)return;steps[p]=n;if(m.st!=="on"||!m.g||now-stepAt<110)return;stepAt=now;rec("step-"+BED[S.ch.stories[S.at(m)].look][2],.06,wob(.2))})}
function events(now){
  const L=S.ev.splice(0),x=X();for(const [k,px,py,ps,pid,e] of L){
    const m=pid&&S.players[pid],q=m?S.at(m):null,W=q!=null&&view&&view.look(q),B=(c,n,p)=>{if(view)view.burst(q,px,py+.5,ps,c,n,p)};if(k!=="trade"||S.ride)sound(k,now);
    if(k==="oops"){B(["#ffffff","#cfd8e8"],12,4);feelIt(pid,"o");if(view)view.shake(m.crew,.35)}
    else if(k==="light"){const n=S.L.nodes[e];if(view)view.burst(n.st,n.x,n.y+1,n.s,["#6bff7a","#ffffff","#ffd23a"],16,5);feelIt(pid,"h");if(n.k!=="plate"||now-(fxAt["w"+e]||0)>3000){fxAt["w"+e]=now;crewFeel(1-m.crew,"w")}}
    else if(k==="same"){big("Same page!",1100,"same");every("s");const n=S.L.nodes[e];if(view)[n,S.L.nodes[n.twin]].forEach(n=>view.burst(n.st,0,2,n.s,["#ffffff","#ffd23a","#35d0ff"],24,7));K.FX.confetti&&K.FX.confetti(30)}
    else if(k==="tap"){B(["#ffffff",colOf(pid)],8,4)}
    else if(k==="word"){B(["#ffd23a","#fff6d8"],4,2.5);feelIt(pid,"x")}
    else if(k==="double"||k==="spring"||k==="dash")B(W?[W.glow,"#ffffff"]:["#fff"],7,3);else if(k==="land"&&m&&m.run>1)B(["#ffffff"],3,1.6);
    else if(k==="crack")B(W?[W.trim,W.under]:["#fff"],12,4);
    else if(k==="ink"){big("One drop back",800)}
    else if(k==="wipe"){x.lives=S.lives;big(S.lives===1?"Last chance!":S.lives+" chances left",1500);every("c");wipe("spill");K.cue("danger")}
    else if(k==="over"){x.lives=0;big("Out of ink",2300);every("c");K.cue("lose","buzzer")}
    else if(k==="door"){every("d");if(e){big("Trade pages!",1500);sound("trade",now);setTimeout(()=>wipe("turn"),650)}}
    else if(k==="tag"){big(nameOf(pid)+" is in",800);feelIt(pid,"d")}
    else if(k==="room"){const r=S.L.rooms[e],ch=S.ch;K.Music.sync();if(r.kind==="ride"){big(ch.ride.name,1700);margin(ch.ride.say)}else if(r.kind==="boss"){big("The Editor",2200,"ed");margin(ch.boss);K.cue("danger","buzzer")}else if(r.kind==="seam"){big("Both pages at once",1500);margin("Watch the line.")}
      else if(S.L.rooms[e-1]&&S.L.rooms[e-1].trade){every("t");big("You're in their story now",1700)}const t=ch.says[e];if(t&&!said[e]){said[e]=1;setTimeout(()=>{if(S&&S.room===e)margin(t)},900)}}
    else if(k==="trade"&&S.ride){big("Swap! "+CREW[1].name+" steers",1500);every("t")}
    else if(k==="blast"){if(e&&view)view.burst(null,S.ride?S.ride.x:0,2.5,e,["#ff8a3a","#ffd23a","#ffffff"],30,9)}
    else if(k==="crash"){if(view){view.burst(null,px,1.5,ps,["#ffffff","#ffd23a"],16,6);view.shake(null,.8)}every("j")}
    else if(k==="slam"){if(view)view.shake(null,.5)}
    else if(k==="open"){big("Hit it together!",1300);every("d")}
    else if(k==="bosshit"){big("Same page!",1100,"same");every("b");if(view){view.shake(null,1);view.burst(null,0,3,S.R().s0+22,["#ff3f3f","#ffffff","#ffd23a"],40,10)}}
    else if(k==="bossdown"){every("b");K.cue("win","win");big("The end is ours",2400,"same");if(view)view.shake(null,1);K.FX.confetti(140)}
  }
}
function wipe(cls){if(!ui||!ui.wipe||K.FX.reduce)return;ui.wipe.className="sp-wipe "+cls;void ui.wipe.offsetWidth;ui.wipe.classList.add("go")}
const best=(x,k)=>{const ppl=x.order.filter(p=>!drone(p)),m=Math.max(0,...ppl.map(p=>x.st[p][k]));return m?ppl.filter(p=>x.st[p][k]===m):[]};
function finish(clear){
  const x=X();if(!x||K.H.phase!=="play")return;const rp={},ppl=x.order.filter(p=>!drone(p));x.clear=!!clear;x.room=S?S.room:0;x.words=S?S.words:0;x.time=S?S.t:0;if(S)x.lives=S.lives;x.st=Object.fromEntries(x.order.map(p=>{const m=S?S.players[p]:{helps:0,words:0,oops:0};return [p,[m.helps,m.words,m.oops]]}));
  if(clear){ppl.forEach(p=>{rp[p]=3});if(SV()){const b=SV().beat(ID,x.chap),was=b&&b.best;if(SV().best(ID,x.chap,x.words)&&was)x.top=1}}
  best(x,0).forEach(p=>{rp[p]=(rp[p]||0)+2});best(x,1).forEach(p=>{rp[p]=(rp[p]||0)+1});
  cancelAnimationFrame(raf);raf=0;hush();K.addScores(rp);K.H.reveal={rp};K.setPhase("result");if(clear)K.FX.confetti(180);
}
function pub(){const x=X();if(!x)return null;const end=K.H.phase==="result";return {chap:x.chap,order:x.order,crew:x.crew,who:x.who,ready:x.ready,col:x.col,lives:x.lives,max:x.max,chill:x.chill,bots:x.bots,scr:x.scr||scrOf(x),note:x.note,clear:x.clear,st:end?x.st:null,words:end?x.words:0}}
const hearts=(n,m)=>"\u2665".repeat(Math.max(0,n))+"\u2661".repeat(Math.max(0,m-Math.max(0,n)));
function hud(){
  if(!ui||!ui.ink||!ui.ink.isConnected||!S)return;const r=S.R(),h=[S.hint(0),S.hint(1)];ui.stage.classList.toggle("one",r.shared);
  if(ui.box!==view.el.clientWidth+"x"+view.el.clientHeight)place();if(ui.shared!==!!r.shared){ui.shared=!!r.shared;captions(ui.shared)}
  ui.say.forEach(s=>{if(s.box.hidden)return;const c=s.c,t=h[c]||"";if(s.t!==t){s.t=t;s.p.textContent=t;s.box.classList.toggle("on",!!t)}const n=r.shared?"":S.ch.stories[S.story(c)].name;if(s.n!==n){s.n=n;s.w.textContent=n}});
  const k=S.ink+"/"+S.inkMax;if(ui.k!==k){ui.k=k;ui.fill.style.width=S.ink/S.inkMax*100+"%";ui.bar.setAttribute("aria-label",S.ink+" of "+S.inkMax+" drops of ink");ui.bar.classList.toggle("low",S.ink<4)}
  if(ui.lv!==S.lives){ui.lv=S.lives;ui.lives.textContent=hearts(S.lives,S.max);ui.lives.setAttribute("aria-label",S.lives+" chances left")}const top=document.getElementById("tourHud");ui.lives.hidden=!!(top&&top.offsetParent);
  if(ui.w!==S.words){ui.w=S.words;ui.words.textContent=S.words+" words"}const pr=Math.round(S.room/(S.L.rooms.length-1)*100);if(ui.pr!==pr){ui.pr=pr;ui.prog.style.width=pr+"%"}
  S.order.forEach(p=>{const c=ui.chips[p],m=S.players[p];if(c&&c.st!==m.st){c.st=m.st;c.d.className="rb-chip sp-chip "+m.st;c.s.textContent=m.st==="bench"?"Next door":""}});
}
function load3d(){if(window.GN_PAGE3D&&!view&&!noView)GN_PAGE3D.load().then(ok=>{try{view=ok?GN_PAGE3D.make():null}catch(e){console.warn("3D off:",e.message)}noView=!view;if(K.H&&K.H.game===ID)K.renderHost()})}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;const ch=chOf(x);
  if(ph==="crew"){
    const us=x.order.filter(p=>!drone(p)&&!seat(p)),n=us.filter(p=>x.ready[p]).length;load3d();
    main.append(el("p",{class:"eyebrow",text:"Chapter "+(ch.d+1)+" \u00B7 "+ch.name}),el("p",{class:"big-msg",text:"Which page are you on?"}),el("p",{class:"sub",text:ch.say}),
      el("div",{class:"sp-crews"},...[0,1].map(c=>{const d=el("div",{class:"sp-crew"},el("h3",{text:CREW[c].name}),el("p",{text:"Starts in "+ch.stories[c].name}),el("div",{class:"sp-line"},...x.order.filter(p=>x.crew[p]===c).map(p=>{const f=el("div",{class:"sp-face"+(x.ready[p]||drone(p)||seat(p)?" on":"")},pic(p,x.ready[p]?"win":"idle"),el("b",{text:nameOf(p)}),el("small",{text:drone(p)||seat(p)?"Computer":x.ready[p]?"Ready":"Not ready"}));f.style.setProperty("--p",colOf(p));return f})));d.style.setProperty("--p",CREW[c].c);return d})),
      el("button",{class:"btn-big",text:n<us.length?"Start anyway":"Open the book",onclick:begin}));
    side.append(el("div",{class:"panel"},el("h3",{text:"How it goes"}),el("ul",{class:"turn-log"},...["Two stories got stuck together. Each crew runs through its own.","You can't finish without the other crew. Look at their half of the TV, and talk to them.","Slide to move. Jump, and jump again in the air for the page's own trick. Power hits what's in front of you.","Falling costs ink. "+x.max+" chances, and an empty bottle costs one.",x.order.length>8?"Four from each crew go at a time. You trade in at every door.":"Pick up loose words. Twenty-five of them make a drop of ink."].map(t=>el("li",{text:t})))));return;
  }
  if(ph==="play"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Same Page needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>finish(false)}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Opening the book\u2026"}));load3d();return}
    ui={chips:{},say:[0,1,2,3].map(n=>{const p=el("b"),w=el("small"),i=el("i"),box=el("div",{class:"sp-say"},el("span",null,i,w),p);return {box,p,w,i,c:n%2,t:null,n:null}}),fill:el("u"),lives:el("b",{class:"rb-lives",role:"img"}),words:el("small"),prog:el("u"),big:el("div",{class:"rb-big sp-big","aria-live":"polite"}),noteT:el("b"),wipe:el("i",{class:"sp-wipe","aria-hidden":"true"})};
    ui.bar=el("div",{class:"sp-ink",role:"img"},ui.fill,el("em",{text:"Ink","aria-hidden":"true"}));ui.ink=el("div",{class:"sp-top"},ui.lives,ui.bar,ui.words,el("i",{class:"sp-prog","aria-hidden":"true"},ui.prog));ui.note=el("div",{class:"sp-note","aria-live":"polite"},el("small",{text:"The Editor"}),ui.noteT);
    const chips=el("div",{class:"rb-chips"},...x.order.map(p=>{const c={s:el("small"),st:""};c.d=el("span",{class:"rb-chip sp-chip"},pic(p,"idle","sm"),el("span",{text:nameOf(p)}),c.s);c.d.style.setProperty("--c",colOf(p));c.d.style.setProperty("--t",CREW[x.crew[p]].c);ui.chips[p]=c;return c.d}));
    ui.stage=el("div",{class:"rpg-stage bk sp"},view.el,el("div",{class:"rpg-foot"},chips,el("button",{class:"btn-chalk btn-small sp-scr",text:"Screens",onclick:()=>screens(!ui.arr)}),el("button",{class:"btn-chalk btn-small",text:"Close the book",onclick:()=>finish(false)})));main.append(ui.stage);
    view.el.querySelectorAll(".sp-top,.sp-say,.rb-big,.sp-note,.sp-wipe,.sp-arr").forEach(n=>n.remove());view.el.append(ui.ink,ui.wipe,...ui.say.map(s=>s.box),ui.note,ui.big);setup();place();hud();return;
  }
  if(ph==="result"){
    const r=rank(x);main.append(el("p",{class:"verdict win",text:x.clear?"That's our story":x.lives<=0?"Out of ink":"To be continued"}),el("p",{class:"sub",text:x.clear?"You finished "+ch.name+" in "+clock(x.time)+" with "+x.words+" words."+(x.top?" That's the most words we've ever brought home from here.":""):"You made it to page "+((x.room||0)+1)+" of "+ch.rooms.length+" in "+ch.name+"."}),el("div",{class:"bk-faces"},...r.slice(0,6).map(p=>pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Finish the chapter: +3 for everybody. Helped the other crew most: +2. Most words: +1."}));main.append(sb);K.resultFooter(main);
    const ul=el("ul",{class:"turn-log"});r.forEach(p=>ul.append(el("li",{class:drone(p)?"":"k-got"},el("span",{class:"bk-row"},pic(p,"idle","sm"),nameOf(p)),el("b",{text:x.st[p].join(" \u00B7 ")}))));
    side.append(el("div",{class:"panel"},el("h3",{text:"Helps \u00B7 words \u00B7 falls"}),ul));const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}
const rank=x=>x.order.slice().sort((a,b)=>x.st[b][0]-x.st[a][0]||x.st[b][1]-x.st[a][1]);

/* ---------- on the phone ---------- */
const pName=p=>{const s=K.P&&K.P.state;return drone(p)?((s.ext.who||{})[p]||{}).name||"Helper":K.rosterName(s,p)};
let pad=null,line=null,lineRound=0,stat=null,sentAt=0,sentT="",late=0;const fresh0=()=>({x:0,y:0,jh:0,j:0,ph:0,p:0});let me=fresh0(),want=false;try{want=localStorage.getItem("flaudjer:page:eye")==="1"}catch(e){}
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{try{if(m[0]==="s"){glass.take(JSON.parse(m.slice(1)));return}const a=JSON.parse(m),was=stat;stat=a;felt(was,a);paint()}catch(e){}},()=>paint());line.start();
}
const BUZZ={o:[70,40,70],h:[20,25,40],s:[40,40,40,40,140],w:[25,30,25],d:30,t:[30,40,30,40,30],j:[90,40,60],b:[60,30,160],c:[160,60,160],x:7},LOUDEST="cbsojtwhdx";let flashAt=0;
function flash(c,soft){const n=performance.now();if(!pad||n-flashAt<520)return;flashAt=n;const f=pad.flash;f.className="rb-flash";f.style.setProperty("--f",c);void f.offsetWidth;f.className="rb-flash go"+(soft||K.FX.reduce?" soft":"")}
function felt(was,a){if(!was)return;const n=(a[11]||0)-(was[11]||0),l=n>0?String(a[12]||"").slice(-n):"";if(!l)return;const k=[...LOUDEST].find(k=>l.includes(k));K.FX.vibrate(BUZZ[k]);if(!window.GN_HAPTICS||!GN_HAPTICS.ios)return;if(k==="o"||k==="c"||k==="j"){flash("#fff3d6",k==="j");K.FX.play("ouch")}else if(k==="s"||k==="b"){flash("#ffe27a",1);K.FX.play("popb")}else if(k==="w")flash("#7dff8a",1)}
const say=()=>[me.x.toFixed(2),me.y.toFixed(2),me.jh,me.j,me.ph,me.p].join("|");
function send(force){const t=say(),now=performance.now();if(line&&line.post(t)){sentT=t;return}if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t})}
let eyeSaid=0;setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up){send();if(performance.now()-eyeSaid>1500){eyeSaid=performance.now();line.post("e"+(want?1:0))}}else if((me.x||me.y||me.jh)&&performance.now()-sentAt>1000)send(true)},70);
/* the story from right behind you, drawn by the phone itself from what the TV sends */
const glass=(function(){
  let G=null,Z=null,key="",raf=0,last=0,prev=null,at=0,gap=70,busy=false,off=false;
  function open(x,s){const k=s.round+"."+x.chap+x.order.join();if(key===k&&Z)return;key=k;const ch=CH.get(x.chap),who=p=>drone(p)?x.who[p].av:AV.norm(K.avOf(p).av,pName(p));Z=SIM.make({ch,d:ch.hard,order:x.order,crew:x.crew,lives:x.max,chill:x.chill});prev=null;G.start(Z,infos(x.order,who,pName,p=>x.col[p]));G.eye(K.P.pid)}
  function take(a){if(!G||!Z)return;const n=performance.now(),m=Z.players;prev={};for(const p in m)prev[p]=[m[p].x,m[p].y,m[p].s];prev.r=Z.ride&&[Z.ride.x,Z.ride.y,Z.ride.s];gap=Math.max(40,Math.min(200,gap*.8+(n-at)*.2));at=n;Z.apply(a);prev.t=Z.t}
  function frame(now){raf=0;if(!pad||!pad.box.isConnected||!want||!Z){return}raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;if(!prev||document.hidden)return;
    const k=Math.min(1.15,(now-at)/gap),keep=[],mv=(o,q)=>{if(!o||!q)return;keep.push([o,o.x,o.y,o.s]);if(Math.abs(o.s-q[2])<6){o.x=q[0]+(o.x-q[0])*k;o.y=q[1]+(o.y-q[1])*k;o.s=q[2]+(o.s-q[2])*k}};for(const p in Z.players)mv(Z.players[p],prev[p]);mv(Z.ride,prev.r);const t=Z.t;Z.t+=Math.min(.25,(now-at)/1000);G.draw(Z,dt);Z.t=t;keep.forEach(([o,x,y,s])=>{o.x=x;o.y=y;o.s=s})}
  function on(x,s){if(off||!want||!pad)return;if(!G){if(busy)return;busy=true;GN_PAGE3D.load().then(ok=>{busy=false;try{G=ok?GN_PAGE3D.make({phone:true}):null}catch(e){G=null}if(!G){off=true;want=false;eyeSaid=0;paint();return}const z=K.P&&K.P.state;if(z&&z.ext)on(z.ext,z)});return}
    if(!G.el.isConnected||G.el.parentNode!==pad.glass)pad.glass.replaceChildren(G.el);open(x,s);if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function shut(){cancelAnimationFrame(raf);raf=0;if(pad)pad.glass.replaceChildren();if(G)G.gone();G=null;Z=null;key=""}
  return {on,take,shut,ok:()=>!off&&!!window.GN_PAGE3D};
})();
function makePad(){
  const knob=el("i"),ring=el("div",{class:"rb-ring"},knob),zone=el("div",{class:"rb-zone sp-zone",role:"application","aria-label":"Slide your thumb to move"},ring),mk=(cls,t)=>{const n=el("span",{text:t}),s=el("small"),b=el("button",{type:"button",class:cls},n,s);return [b,n,s]},[jump,jn,js]=mk("rb-jump sp-jump","Jump"),[pow,pn,ps]=mk("sp-pow","Power");
  const flash=el("i",{class:"rb-flash","aria-hidden":"true"}),head=el("b"),note=el("span",{"aria-live":"polite"}),heart=el("em",{role:"img"}),face=el("div",{class:"rb-face"}),map=el("div",{class:"sp-map",hidden:""}),glassBox=el("div",{class:"sp-glass"}),eye=el("button",{type:"button",class:"sp-eye",text:"See it on my phone"}),scr=el("button",{type:"button",class:"sp-eye sp-scr",text:"TV screens",onclick:()=>phoneScreens(!arr)});
  const box=el("div",{class:"rb-pad sp-pad"},glassBox,el("div",{class:"rb-top"},face,el("div",null,head,note),heart),map,zone,el("div",{class:"rb-btns sp-btns"},pow,jump),scr,eye,flash);
  let id=null,ox=0,oy=0;const RAD=54;
  const move=e=>{let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy);if(d>RAD){dx*=RAD/d;dy*=RAD/d}const l=Math.min(1,d/RAD),k=l<.16?0:Math.min(1,(l-.16)/.6)/(Math.hypot(dx,dy)||1);me.x=dx*k;me.y=-dy*k;knob.style.transform=`translate(${dx}px,${dy}px)`;send()};
  zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}ring.style.transform="";const r=ring.getBoundingClientRect(),z=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,m=r.width/2;
    if(Math.hypot(e.clientX-cx,e.clientY-cy)<40){ox=cx;oy=cy}else{ox=Math.max(z.left+m,Math.min(z.right-m,e.clientX));oy=Math.max(z.top+m,Math.min(z.bottom-m,e.clientY));ring.style.transform=`translate(${ox-cx}px,${oy-cy}px)`}zone.classList.add("on");move(e)});
  zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});
  const off=e=>{if(e.pointerId!==id)return;id=null;me.x=me.y=0;knob.style.transform=ring.style.transform="";zone.classList.remove("on");send()};["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,off));
  const press=(b,down,up)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");down();send()});["pointerup","pointercancel"].forEach(k=>b.addEventListener(k,()=>{b.classList.remove("on");if(up)up();send()}))};
  press(jump,()=>{me.jh=1;me.j++;K.FX.vibrate(10)},()=>{me.jh=0});press(pow,()=>{me.ph=1;me.p++;K.FX.vibrate(16)},()=>{me.ph=0});
  eye.addEventListener("click",()=>{want=!want;try{localStorage.setItem("flaudjer:page:eye",want?"1":"0")}catch(e){}eyeSaid=0;if(!want)glass.shut();paint()});
  box.addEventListener("touchstart",e=>{if(e.target!==eye&&e.target!==scr&&!(e.target.closest&&e.target.closest(".sp-arr")))e.preventDefault()},{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  return {box,head,note,heart,face,jump,jn,js,pow,pn,ps,map,glass:glassBox,eye,flash,zone,mk:""};
}
/* a phone can move the pictures on the TV too */
let arr=null,mine=null;
function phoneScreens(open){
  if(arr){arr.remove();arr=null}if(!open||!pad)return;const x=()=>K.P.state.ext,get=()=>SC.clean(mine||x().scr);mine=null;
  arr=SC.panel({el,get,set:s=>{mine=s;K.act("scr",{s})},panes:n=>panesOf(x(),n),can4:()=>SC.most(x().order,x().crew),name:pName,col:p=>(x().col||{})[p]||"#fff",crew:CREW,done:()=>phoneScreens(false)});arr.scr=JSON.stringify(x().scr);pad.box.append(arr);
}
/* a keyboard works too: arrows or WASD, space to jump, J or Enter for Power */
const keys={},KEYS={" ":"j",j:"p",x:"p",enter:"p",arrowleft:"l",a:"l",arrowright:"r",d:"r",arrowup:"u",w:"u",arrowdown:"d",s:"d"};
function key(e,down){
  if(arr||ui&&ui.arr&&ui.arr.isConnected||!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey||e.altKey||e.target&&e.target.closest&&e.target.closest("button")&&e.key==="Enter")return;const k=KEYS[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(e.repeat)return;keys[k]=down;
  if(k==="j"){me.jh=down?1:0;if(down)me.j++}else if(k==="p"){me.ph=down?1:0;if(down)me.p++}else{me.x=(keys.r?1:0)-(keys.l?1:0);me.y=(keys.u?1:0)-(keys.d?1:0)}send();
}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{Object.keys(keys).forEach(k=>{keys[k]=false});if(me.x||me.y||me.jh){me.x=me.y=me.jh=me.ph=0;send()}});
/* stat = [state, what to do, are the pages traded, kind of room, chances, ink, most ink, do you steer, the map, something to hit, room, how many things happened, the last four] */
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const id=K.P.pid,c=x.crew[id],up=!!(line&&line.up),n=x.note,a=up&&stat?stat:n?["on",n[0][c],n[2],n[5],n[3],0,0,n[6]===c?1:0,n[4][c],0,n[1]]:["on","",0,"open",x.lives,0,0,0,null,0,0],ch=CH.get(x.chap),q=c^a[2],W=ch.stories[q],R=a[3]==="ride",air=SIM.AIR[ch.air[q]],hand=ch.hand[q];
  pad.box.dataset.st=a[0]==="bench"?"bench":"on";pad.head.textContent=a[0]==="bench"?"You're in at the next door":W.name;pad.note.textContent=a[0]==="bench"?"Watch how they do it.":a[1]||(a[3]==="open"?"Slide to move. Keep up with your crew.":"");
  pad.heart.textContent=hearts(a[4],x.max);pad.heart.setAttribute("aria-label",a[4]+" chances left");const col=(x.col||{})[id]||CREW[c].c;pad.box.style.setProperty("--me",col);pad.box.style.setProperty("--ink",inkOn(col));pad.box.dataset.look=W.look;
  pad.jn.textContent="Jump";pad.js.textContent=R?"":"Twice: "+air.name;pad.pn.textContent=R?"Blast":a[3]==="boss"?"Hit it":hand.name;pad.ps.textContent="";pad.pow.classList.toggle("near",!!a[9]);
  pad.jump.classList.toggle("wait",R&&!!a[7]);pad.pow.classList.toggle("wait",R&&!!a[7]);pad.zone.classList.toggle("wait",R&&!a[7]);
  if(arr&&JSON.stringify(x.scr)!==arr.scr){arr.scr=JSON.stringify(x.scr);mine=null;arr.paint()}
  const k=a[8]?a[8].lane.join("")+a[8].at:"";if(pad.mk!==k){pad.mk=k;pad.map.hidden=!k;pad.box.classList.toggle("mapped",!!k);if(k){const m=a[8];pad.map.replaceChildren(el("b",{text:"Their floor. Tell them!"}),el("div",{class:"sp-tiles",role:"img","aria-label":"From where they stand: "+m.lane.map(l=>["left","middle","right"][l]).join(", ")},...m.lane.map((l,r)=>el("p",{class:r===m.at+1?"next":r<=m.at?"past":""},...[0,1,2].map(i=>el("i",{class:i===l?"ok":"",text:i===l?r===m.at+1?["Left","Middle","Right"][l]:"\u2191":""})))).reverse()))}}
  pad.eye.hidden=!up||!glass.ok();pad.eye.textContent=want?"Back to the pad":"See it on my phone";pad.eye.setAttribute("aria-pressed",String(want));pad.box.classList.toggle("eyed",want&&up);if(want&&up)glass.on(x,s);
}
function live(v,s){if(s.phase!=="play"||!pad||!pad.box.isConnected||pad.round!==s.round||!s.ext||!s.ext.order.includes(K.P.pid))return false;paint();return true}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;const ch=CH.get(x.chap),c=x.crew[id];if(s.phase!=="play")glass.shut();
  if(s.phase==="crew"&&x.order.includes(id)){
    connect(s);const row=(n,t)=>el("p",{class:"rb-yours"},el("b",{text:n}),el("span",{text:t})),mates=x.order.filter(p=>p!==id&&x.crew[p]===c).map(pName),n=k=>x.order.filter(p=>x.crew[p]===k&&!drone(p)).length;
    const h=el("p",{class:"big-msg sp-you",text:CREW[c].name});h.style.setProperty("--p",CREW[c].c);
    v.append(h,el("p",{class:"sub",text:"You start in "+ch.stories[c].name+(mates.length?" with "+mates.join(", ")+".":".")}),row("Jump twice: "+SIM.AIR[ch.air[c]].name,SIM.AIR[ch.air[c]].say),row("Power: "+ch.hand[c].name,ch.hand[c].say),
      el("button",{class:"btn-big",type:"button",text:x.ready[id]?"Waiting for the others":"I'm ready",disabled:x.ready[id]?"":null,onclick:()=>{K.act("crew",{ready:1});K.FX.play("pop")}}),n(1-c)-n(c)<2?el("button",{class:"btn-chalk",type:"button",text:"Go to the "+CREW[1-c].name,onclick:()=>K.act("crew",{swap:1})}):null);return;
  }
  if(s.phase==="play"&&x.order.includes(id)){connect(s);if(!pad)pad=makePad();if(pad.round!==s.round){pad.round=s.round;phoneScreens(false);stat=null;me=fresh0();sentT="";pad.face.replaceChildren(K.pic(id,"idle"))}v.append(pad.box);paint();send(true);return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0,t=(x.st||{})[id];v.append(el("p",{class:"verdict "+(x.clear?"win":""),text:x.clear?"That's our story!":x.lives<=0?"Out of ink":"To be continued"}),el("p",{class:"sub",text:(t?"You helped the other crew "+t[0]+(t[0]===1?" time":" times")+" and picked up "+t[1]+(t[1]===1?" word. ":" words. "):"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next chapter."}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Same Page",min:1,ladder:true,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. Both stories are on the TV, and your phone is the controller."},
    rules:["The family splits into two crews. Each crew is in its own story, side by side on the TV.","Neither crew can finish alone. You make their bridge, they stop your presses. Watch both halves and talk.","Slide your left thumb to move. Tap Jump, and tap it again in the air for that page's trick: a second jump, a glide, a dash or a bounce.","Power hits the switch in front of you. On some pages it throws, and reaches switches out over the edge.","Some floors aren't real. The other crew has the way across on their phones. Ask them.","When both switches say so, both crews hit at the same time. Count it down.","Sometimes the crews trade stories, and then you've got their tricks.","Some rooms are both stories in one place, with a line that moves. The floor is only there on its own side.","Falling costs ink. An empty bottle costs one of your three chances, and you start that room again.","At the end The Editor wants one clean page. Step over the line to get away from the black bars, then hit your marks together.","Ten chapters, twenty places. Four from each crew go at a time, and bigger families trade in at every door.","Playing alone? A computer partner takes the other page."]},
  defaults:{tough:"chill",ch:""},levels:CH.LIST.map(q=>({id:q.id,name:q.name,say:q.say,set:{ch:q.id}})),tour:{set:{},own:true},won(){const x=X();return !!(x&&x.clear)},
  cpu(pid){const x=X();return x&&K.H.phase==="crew"&&!x.ready[pid]?{type:"crew",ready:1}:null},
  freeze(){return S&&K.H.phase==="play"&&!S.over&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"crew",cardPhases:[],
  init(core){K=core;window.__spHost=()=>({H:K.H,S,view,wire})},
  auto(ph){const x=X();if(!x||ph!=="crew")return null;const on=x.order.filter(p=>!drone(p)&&!seat(p)&&here(p));return {secs:90,all:on.length>0&&on.every(p=>x.ready[p]),wait:2500,label:"Starting",next:"Open the book",go:begin}},
  /* Fix controls: a new pad, same counters, so the TV doesn't take it for a press. hello: that phone may have started from zero, so the TV listens first */
  fresh(){if(!pad)return;const o=pad;pad=makePad();pad.round=o.round;pad.face.append(...o.face.childNodes);o.box.remove();me.x=me.y=me.jh=me.ph=0},hello(pid){delete heard[pid]},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,screens:()=>screens(!(ui&&ui.arr)),
  onTell(s){if(line)line.signal(s)},
  scene(ph){return ph==="crew"?["Which page are you on?","Same Page"]:ph==="play"?[chOf(X()).name,"Same Page"]:ph==="result"?["Final score","Same Page"]:null},
  cine(p){const x=X();if(!x)return null;const ch=chOf(x),us=l=>K.cineCast(l.filter(q=>!drone(q)));
    if(p==="crew")return ["intro",{eyebrow:"Chapter "+(ch.d+1),title:ch.name,sub:ch.say,who:us(x.order),sahab:"nap",by:"trip",ms:4600}];
    if(p==="result")return ["win",{eyebrow:x.clear?ch.name+", "+clock(x.time):"To be continued",title:x.clear?"We're on the same page":"Good read, crew",sub:x.clear?ch.end:"The Editor's still got the red pencil.",who:us(rank(x)).slice(0,6),sahab:"win"}];return null},
  music(ph){return ph==="play"?["tense",.13]:["party",.3]},
  score(ph){return ph==="play"?(S&&["boss","ride"].includes(S.R().kind)?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
