/* The family trip: a tournament of 3, 5 or 7 stops, with the whole family in it from the start.
   One stop is one game at a level nobody has seen lately. After a stop the next one starts by itself; "Hold on" stops the countdown.
   A game gives the crew 3 chances. The family stays on the game, one level after another, until the chances are used up:
   losing costs one, winning costs nothing. A phone can say "Fly on" after a win, and after STAY minutes the next win is the last.
   Out of chances without a single level beaten, nothing moves until the family decides; with one beaten, the stop is done.
   Games where people play against each other give every player or team 3 chances of their own (lives.js).
   The same countdown and chances run outside a trip too, so an ordinary round leads into the next.

   State lives in the room (H, see app.js):
     H.run   {g, hearts, own, cleared, ch}: chances left in the game being played, levels beaten with them, or a list per player
     H.tour  {n, i, plan, pts, log, base, stop, done, season, saga}: the trip; stop is "play", "won", "more", "retry" or "out"; season: with the story
   A game can bring: won() -> true, false or null (null: people play against each other, so there's no losing as a crew),
   tour {set, own}: settings for a stop, and whether the game counts its own chances in H.ext.lives. Such a game starts with
   GN_TOUR.left(id), so chances lost on one level stay lost on the next. */
window.GN_TOUR=(function(){
"use strict";
let A=null;
/* three chances, plus the crew's Extra Heart upgrade */
const UP=()=>window.GN_UP&&GN_UP.ready()?window.GN_UP:null,SV=()=>window.GN_SAVE||null,GR=()=>window.GN_GEAR&&GN_GEAR.ready()?window.GN_GEAR:null;
const full=()=>3+(UP()?Math.min(2,UP().crew("heart")):0);
const TW=()=>window.GN_TWISTS||null,LV=()=>window.GN_LIVES||null;
/* minutes on one game before the next win ends the stop, by the length of the trip */
const STAY={3:15,5:12,7:9};
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const FAMILY=["ennis","coral","essence","eden"];
/* What kind of night each game is, so two alike never sit next to each other. */
const KIND={flaugin:"talk",copycat:"talk",glitch:"talk",agenda:"talk",mafia:"talk",front:"talk",capcity:"talk",aintme:"talk",taboo:"word",says:"word",wave:"word",rules:"word",think:"word",ladder:"word",floor:"word",sort:"word",court:"talk",heist:"big",rush:"big",lawn:"big",chairs:"word",spades:"table",rent:"table",pot:"talk",goods:"big",uno:"table",chess:"table",escape:"big",dnd:"big",buckets:"big",runback:"big",brawl:"big",page:"big",racer:"big",ride:"big"};
/* the long ones: one per trip, two on the longest */
const LONG=["dnd","escape","spades","mafia","rent"];
/* A stop is one sitting, so games that can run all night get a shorter setting. */
const SET={flaugin:{study:12,turn:0,timer:45},copycat:{study:12,turn:20,timer:45},glitch:{study:20,ask:15,timer:45},agenda:{study:20,turn:20,timer:60},rules:{timer:240},
  taboo:{laps:1},wave:{laps:1},floor:{duels:8},ladder:{count:3},spades:{to:200},rent:{rounds:6},goods:{time:90,shifts:2},pot:{rounds:4,talk:60},mafia:{day:75},escape:{time:600},chess:{mode:"live",mins:6},buckets:{worlds:2,word:"CAT"}};
/* and a level can't make a stop longer than this */
const CAP={escape:{time:600},spades:{to:200},rent:{most:8},chess:{mins:6},buckets:{worlds:3},taboo:{laps:1,turn:60},wave:{laps:1},rules:{timer:240},ladder:{count:4,time:240},uno:{start:7},agenda:{timer:75}};
const el=(...a)=>A.el(...a);
const T=()=>A.H&&A.H.tour||null;
const on=()=>!!T()&&!T().done;
const G=id=>A.GAMES[id];
let gl;function has3d(){if(gl==null){try{const c=document.createElement("canvas");gl=!!(c.getContext("webgl2")||c.getContext("webgl"))}catch(e){gl=false}}return gl}
const NEEDS3D=["buckets","runback","brawl","page","racer"];
/* a game that the story hasn't reached yet stays out of a season trip (saga.js); free play has them all */
const hid=g=>!!(G(g)&&G(g).story&&!(window.GN_SAGA&&GN_SAGA.found(g)));
const fits=(g,n,story)=>!!G(g)&&!((story==null?on()&&T().season:story)&&hid(g))&&G(g).min<=n&&(has3d()||!NEEDS3D.includes(g));

/* ---------- planning ---------- */
/* Games nobody has had on a trip lately come first. */
function plan(n,season){
  const all=Object.keys(A.GAMES).filter(g=>fits(g,A.CPU&&A.CPU.on()?5:4,!!season));let seen=A.store.get("tour:seen",[]).filter(g=>all.includes(g));
  const out=[];let long=0;const room=n>5?2:1;
  while(out.length<n){
    const last=out.length?KIND[out[out.length-1]]:"";
    const ok=g=>!out.includes(g)&&!(LONG.includes(g)&&(long>=room||!out.length));
    let pool=all.filter(g=>ok(g)&&!seen.includes(g)&&KIND[g]!==last);
    if(!pool.length)pool=all.filter(g=>ok(g)&&!seen.includes(g));
    if(!pool.length&&seen.length){seen=seen.filter(g=>out.includes(g));continue}
    if(!pool.length)pool=all.filter(g=>!out.includes(g));if(!pool.length)break;
    const g=A.shuffle(pool)[0];out.push(g);if(LONG.includes(g))long++;
  }
  A.store.set("tour:seen",seen.concat(out).slice(-Math.max(1,all.length-3)));
  return out;
}
const fresh=(n,season)=>({season:!!season,n,i:0,plan:plan(n,season),pts:{},log:[],base:null,stop:"play",done:false,at:Date.now()});
/* If somebody left and the next game needs more people, a game that fits takes its place. */
function fitStop(){const t=T(),n=Math.max(1,A.phones().length);if(fits(t.plan[t.i],Math.max(n,2)))return;
  const g=A.shuffle(Object.keys(A.GAMES).filter(x=>fits(x,n)&&!t.plan.includes(x)))[0];if(g)t.plan[t.i]=g}
function begin(){const t=T();if(!t)return;t.stop="play";t.base=null;t.since=0;A.H.run=null;A.goLobby(t.plan[t.i])}
/* Story mode records from the first second. The browser only shows its question right after a press, so that comes before anything else. */
const REC=()=>window.GN_SAGA_REC||null;
let starting=false;
async function board0(season,go){if(starting)return;starting=true;try{if(season&&REC())await REC().ready()}finally{starting=false}hidePick();go();if(season&&REC())REC().roll()}
function start(n,season){return board0(season,()=>A.launch(fresh(n,season)))}
/* ---------- a trip that isn't finished ----------
   Every step of the trip is saved (save.js, drawer "trip"), so it can go on another night, in another room. */
function keep(){const s=SV(),t=T();if(!s||!t)return;if(t.done){s.del("trip");return}if(t.i||t.log.length||t.routed)s.set("trip",{at:Date.now(),t:Object.assign({},t,{base:null}),run:A.H.run?{g:A.H.run.g,hearts:A.H.run.hearts,max:A.H.run.max,own:A.H.run.own,cleared:A.H.run.cleared||0}:null})}
function waiting(){const x=SV()&&SV().get("trip",null);return x&&x.t&&!x.t.done&&Array.isArray(x.t.plan)&&x.t.plan.every(G)&&Date.now()-x.at<120*864e5?x:null}
function goOn(){const x=waiting();if(!x)return;return board0(x.t.season,()=>A.launch(x.t,x.run))}
/* Somebody picked a single game while a trip was on: the trip waits in its drawer and the picker offers it again. */
function park(){const H=A.H,t=T();if(!t)return;if(!t.done)keep();H.tour=null;H.run=null;if(t.season&&REC())REC().stop()}
function end(){const H=A.H;if(!H||!H.tour)return;if(H.tour.season&&REC())REC().stop();H.tour=null;H.run=null;if(SV())SV().del("trip");A.saveHost();A.broadcast();A.renderHost()}

/* ---------- chances ---------- */
/* Did the crew win? null when people play against each other. */
function crewWon(){
  const H=A.H,g=H.game,p=A.PLUG[g],x=H.ext||{},r=H.reveal||{};
  if(p&&p.won)return p.won();
  if(g==="flaugin")return H.outcome==="caught";
  if(g==="copycat"||g==="glitch")return !!r.caught;
  if(g==="rules")return !!(r.solved&&r.solved.length);
  if(g==="mafia")return x.winner==="fam";
  if(g==="escape"||g==="dnd")return !!x.won;
  if(g==="runback")return !!x.clear;
  return null;
}
const ownLives=g=>{const p=A.PLUG[g];return !!(p&&p.tour&&p.tour.own)};
/* A fresh deal: three chances unless this is a retry. */
function dealt(){
  const H=A.H,g=H.game,own=ownLives(g);
  if(!H.run||H.run.g!==g||H.run.hearts<1){H.run={g,hearts:full(),max:full(),own,cleared:0};
    /* the story had one behind a locked door (saga-locks.js) */
    const s=T();if(s&&!s.done&&g===s.plan[s.i]&&window.GN_SAGA&&GN_SAGA.spare&&GN_SAGA.spare(s.i,g)&&!own&&crewGame(g)){H.run.hearts++;H.run.max++}}
  H.run.ch=hands(g)?table(H.run.ch):null;
  H.run.at=Object.assign({},H.scores);H.run.from=null;
  const t=T();if(t&&!t.done&&g===t.plan[t.i]){t.stop="play";if(!t.since)t.since=Date.now();if(!t.base)t.base=Object.assign({},H.scores)}
}
/* what a game that counts its own chances starts a level with */
const left=g=>{const r=A&&A.H&&A.H.run;return r&&r.g===g&&r.hearts>0?r.hearts:full()};
/* Stack and Secret Agenda: one hand is one round, so everybody's chances carry over from hand to hand.
   HANDS says who loses one. Somebody new gets as many as whoever has the fewest. */
const HANDS={uno:()=>{const g=A.PLUG.uno;if(g&&g.handLosers)return g.handLosers();const x=A.H.ext,s={};x.order.forEach(p=>s[p]=-x.hands[p].length);return LV().half(s)},agenda:()=>(A.H.reveal&&A.H.reveal.rows||[]).filter(r=>!r.done).map(r=>r.pid)};
const hands=g=>!!(LV()&&HANDS[g]&&(on()||LV().on(A.cfg(g))));
function table(old){
  const was=old&&!LV().out(old).length?old:null,ch=LV().make(A.H.roster.map(p=>({id:p.pid,name:p.name})),full());if(!was)return ch;
  const low=Math.min(...was.u.map(u=>u.h));ch.max=was.max;ch.u.forEach(u=>{const o=LV().of(was,u.id);u.h=o?o.h:low});return ch;
}
const chOf=()=>{const H=A.H;return H&&H.phase!=="lobby"?H.ext&&H.ext.ch||H.run&&H.run.ch||null:null};
const stayed=t=>!!t.since&&Date.now()-t.since>(STAY[t.n]||12)*60e3;
/* For side quests: add or take a chance of the game coming up, or give somebody trip points. */
function heart(d){const r=A.H&&A.H.run;if(!r||r.own||!crewGame(A.H.game)||d>0&&r.hearts>=5)return false;r.hearts=Math.max(0,Math.min(5,r.hearts+d));r.max=Math.max(r.max||3,r.hearts);A.saveHost();paintHud();return true}
function give(pid,n){const t=T(),p=A.H&&(A.H.roster.concat(A.phones())).find(x=>x.pid===pid);if(!t||!p)return;const k=A.whoKey(p.av,p.name),b=t.pts[k]=t.pts[k]||{name:p.name,av:p.av,pts:0,wins:0};b.pts=Math.max(0,b.pts+n);A.saveHost()}
/* what somebody scored since the last result */
const gain=pid=>{const f=A.H.run&&A.H.run.from||A.H.run&&A.H.run.at||{};return (A.H.scores[pid]||0)-(f[pid]||0)};
/* Called once when a round reaches its result. */
function settle(){
  const H=A.H,key=H.round+"|"+H.game;if(!H.run||H.run.done===key)return;H.run.done=key;
  const won=crewWon(),r=H.run;r.won=won;
  const max=r.max||3,top=Math.max(0,...H.roster.map(p=>gain(p.pid)));r.cat=false;
  if(r.own){const n=Number((H.ext||{}).lives);r.hearts=won===false?0:n>=0?Math.min(max,n):max}
  else if(won===false&&TW()&&TW().get()){const l=TW().loss(r);r.cat=l.free;r.hearts=Math.max(0,r.hearts-l.cost)}
  else if(won===false){const box=on()?T():r;if(UP()&&(box.cats||0)<UP().crew("cat")){box.cats=(box.cats||0)+1;r.cat=true}else r.hearts=Math.max(0,r.hearts-1)}
  else if(won===true&&TW()&&TW().gain()&&r.hearts<5){r.hearts++;r.max=Math.max(max,r.hearts)}
  if(won===true)r.cleared=(r.cleared||0)+1;
  if(r.ch)LV().lose(r.ch,HANDS[H.game]());
  if(SV()&&H.level)SV().played(H.game,H.level.id,won);
  const best=top>0?H.roster.filter(p=>gain(p.pid)===top).map(p=>p.pid):[],ranked=UP()?UP().earn(won,best,TW()?TW().xp():1):[];if(GR())GR().round({won,top:best,up:ranked||[]});if(window.GN_SAHAB&&GN_SAHAB.ready())GN_SAHAB.round({won});r.from=Object.assign({},H.scores);
  const t=T();if(!t||t.done||H.game!==t.plan[t.i]||t.stop!=="play")return;
  if(won===false){t.stop=r.hearts>0?"retry":"out";if(t.stop==="out"&&r.cleared)finishStop(true);return}
  if(!stayed(t)&&(won===true?r.hearts>0:r.ch&&!LV().out(r.ch).length)){t.stop="more";return}
  finishStop(won);
}
/* Points for a stop go by place, so a game with big scores doesn't decide the whole trip. A crew win gives everybody 2 more. */
function finishStop(won){
  const H=A.H,t=T(),base=t.base||{},rows=H.roster.map(p=>({pid:p.pid,cpu:p.cpu,k:A.whoKey(p.av,p.name),name:p.name,av:p.av,n:(H.scores[p.pid]||0)-(base[p.pid]||0)})).sort((a,b)=>b.n-a.n);
  const top=rows.length?rows[0].n:0;let place=0;
  const bd=board(t),ld=bd[0]&&bd[0].pts>0?bd[0].name:"",la=bd.length>1?bd[bd.length-1].name:"",ldRow=rows.find(r=>r.name===ld);
  const raw=(r,pl)=>(won===false?0:r.n>0?[5,3,2][pl]||1:1)+(won===true?2:0),most=rows.length?raw(rows[0],0):0;
  rows.forEach((r,i)=>{if(i&&r.n!==rows[i-1].n)place=i;const got=TW()?TW().pts(raw(r,place),{won,first:place===0&&r.n>0,last:r.name===la,beat:!!ldRow&&r.name!==ld&&r.n>ldRow.n,all:most}):raw(r,place);const p=t.pts[r.k]=t.pts[r.k]||{name:r.name,av:r.av,pts:0,wins:0};const plus=!UP()||r.cpu||won===false?0:UP().has(r.pid,"finish")+(place===rows.length-1&&place>0?2*UP().has(r.pid,"back"):0);p.name=r.name;p.av=r.av;p.pts+=got+plus;p.got=got+plus;if(top>0&&r.n===top&&won!==false)p.wins++});
  const run=H.run||{};t.log.push({g:H.game,lv:H.level?H.level.name:"",won,cleared:run.cleared||0,hearts:run.won==null?null:run.hearts,out:run.won===false&&run.hearts<1,tw:TW()&&TW().get()?TW().get().name:""});t.stop="won";
}
const board=t=>Object.values((t||T()).pts).sort((a,b)=>b.pts-a.pts||b.wins-a.wins);

/* ---------- moving on by itself ---------- */
function step(){
  const H=A.H,ph=H.phase,t=T();if(H.err)return null;
  if(ph==="result"){
    if(t&&!t.done&&H.game===t.plan[t.i]){
      if(t.stop==="out"){if(storyOut())askStory();return null}
      if(t.stop==="more")return {secs:14,label:H.run.ch?"Next hand":"Level "+((H.run.cleared||0)+1),next:H.run.ch?"Next hand":"Next level",go:more};
      if(t.stop==="retry")return {secs:12,label:"Trying a new level",next:"Try a new level",go:retry};
      return {secs:14,label:t.i+1>=t.n?"The finish line":"Stop "+(t.i+2)+" of "+t.n,next:t.i+1>=t.n?"See who won":"Next stop",go:onward};
    }
    if(H.run&&(H.run.hearts<1||H.run.ch&&LV().out(H.run.ch).length)||A.phones().length<G(H.game).min)return null;
    return {secs:20,label:H.run&&H.run.won===false?"Trying a new level":H.run&&H.run.won===true?"Next level":"Next round",next:H.run&&H.run.won===false?"Try a new level":H.run&&H.run.won===true?"Next level":"Next round",go:nextRound};
  }
  if(ph==="lobby"&&on()){
    if(t.stop==="won"&&A.people().length)return {secs:12,label:t.i+1>=t.n?"The finish line":"Stop "+(t.i+2)+" of "+t.n,next:t.i+1>=t.n?"See who won":"Next stop",go:onward};
    const list=A.people(),n=A.phones().length;if(H.savedNote||!list.length||n<G(H.game).min||H.game!==t.plan[t.i])return null;
    const here=list.map(p=>A.whoKey(p.av,p.name)),crew=t.crew&&t.crew.length?t.crew:FAMILY;
    if(A.lost&&A.lost(t.plan[t.i]))return {secs:6,label:"Picking up where you left off",next:"Keep going",go:takeOff};
    /* everybody is in, or nobody new has come for a while: computer players take the empty seats */
    return {all:crew.every(k=>here.includes(k)),wait:t.i?5000:7000,secs:t.i?25:n>list.length?45:0,label:t.i?"Landing":"Taking off",next:"Start now",go:takeOff};
  }
  return null;
}
/* The first take-off: the cold open in a season, then the family votes for the first stop. */
const open=()=>on()&&!T().i&&!T().routed;
function takeOff(){const t=T();if(moving||GO().voting())return;if(t.stop==="won")return onward();const back=A.lost&&A.lost(t.plan[t.i]);if(back)return back();t.crew=A.people().map(p=>A.whoKey(p.av,p.name));
  if(!open())return twist(()=>A.hostDeal());
  t.routed=true;const was=t.plan[0];story("begin",{id:t.at,stops:t.plan.slice(),options:routes(0),crew:A.phones().map(p=>({pid:p.pid,name:p.name,av:p.av,cpu:!!p.cpu}))},r=>route(0,r,()=>{if(t.plan[0]===was&&!A.watch(was))twist(()=>A.hostDeal());else begin()}))}
/* how the family wants to play it (twists.js) */
function twist(next){const t=T(),m=t&&saga("mode")&&S().mode(t.i,A.H.game);if(m){A.H.nextLevel=m.level;const x=m.odd&&TW()?TW().some(A.H.game,1)[0]:null;A.H.nextTwist=x?x.id:null;return next()}if(!TW())return next();TW().ask(A.H.game,next)}
/* ---------- the family picks the way ---------- */
const GO=()=>window.GN_GO;
const scout=()=>UP()&&UP().crew("scout")?1:0;
/* Three games for a stop, each a different kind of night. The one the trip had in mind is always one of them. */
function routes(i){const t=T(),n=Math.max(A.phones().length,2),out=[t.plan[i]],used=t.plan.slice(0,i),seen=A.store.get("tour:seen",[]);
  const all=A.shuffle(Object.keys(A.GAMES)).filter(g=>fits(g,n)&&!used.includes(g)).sort((a,b)=>seen.lastIndexOf(a)-seen.lastIndexOf(b));
  for(const g of all){if(out.length>2+scout())break;if(!out.includes(g)&&!out.some(o=>KIND[o]===KIND[g]))out.push(g)}
  return A.shuffle(out)}
const TEASE={talk:"Somebody's hiding something",word:"Think fast, talk faster",table:"Everybody to the table",big:"An adventure"};
/* r: what the story said, {next: game id} when its choice already picked the way. */
function route(i,r,next){const t=T();if(r&&r.next&&G(r.next)){t.plan[i]=r.next;return next()}
  const o=routes(i);if(o.length<2||!A.people().length)return next();moving=true;const h=A.H;
  GO().vote({eyebrow:"Stop "+(i+1)+" of "+t.n,title:i?"Where to next?":"Where to first?",opts:o.map(g=>({label:G(g).name,sub:TEASE[KIND[g]]||"",img:"tiles/"+g+".jpg"})),secs:18,done:k=>{moving=false;if(A.H!==h)return;t.plan[i]=o[k];A.saveHost();next()}})}
/* Another round of the same game: the family picks which level. */
function pickLevel(next){const H=A.H,g=H.game,seen=A.store.get("lv:"+g,[]),all=A.levelsOf(g).filter(l=>!(l.min>A.phones().length));
  const list=G(g).ladder?A.ladder(g,all).slice(0,3+scout()):A.shuffle(all.filter(l=>!seen.includes(l.id))).concat(A.shuffle(all.filter(l=>seen.includes(l.id)&&l.id!==(H.level||{}).id))).slice(0,3+scout());
  if(plain()||list.length<2||!A.people().length||A.store.get("lvpick:"+g,"")&&!on())return next();moving=true;
  /* the last one on the list comes with a twist: a level they know, but not like this */
  const tw=TW()?TW().some(g,1)[0]:null,z=list.length-1;H.nextTwist=null;
  GO().vote({eyebrow:G(g).name,title:"Which one next?",opts:list.map((l,i)=>({label:l.name+(tw&&i===z?", remixed":""),sub:tw&&i===z?tw.name+": "+tw.say:l.say})),secs:16,done:k=>{moving=false;if(A.H!==H)return;H.nextLevel=list[k].id;H.nextTwist=tw&&k===z?tw.id:null;next()}})}
let moving=false;
/* ---------- the season (saga.js) ----------
   In season mode a trip is an episode: GN_SAGA plays the cold open, a story choice between stops and the ending. Each is a promise; the trip waits for it.
   Without saga.js, or in free play, the trip goes on without them. H.tour.saga is its own drawer: it is saved with the room, so a reload keeps the story. */
const S=()=>window.GN_SAGA||null;
const saga=f=>!!(S()&&S()[f]&&T()&&T().season);
/* The calm story (GN_SAGA.calm): nothing comes between the family and the next round or the next place except what the story itself says. */
const plain=()=>saga("calm")&&S().calm();
function story(f,o,next){if(!saga(f))return next();wait(()=>S()[f](o),next)}
/* Side quests and mini games (side.js, window.GN_SIDE), in a season and in free play: between(o) may return a promise, and the trip waits for it. */
function side(kind,next){const t=T();if(!window.GN_SIDE||!GN_SIDE.between||plain())return next();wait(()=>GN_SIDE.between({kind,i:t?t.i:0,n:t?t.n:0,game:A.H.game,won:A.H.run?A.H.run.won:null,hearts:A.H.run?A.H.run.hearts:0}),next)}
function wait(f,next){
  if(moving)return next();moving=true;const h=A.H;let over=false,guard=0;
  const go=r=>{if(over)return;over=true;clearTimeout(guard);moving=false;A.saveHost();if(A.H===h)next(r)};
  guard=setTimeout(()=>go(),8*60e3);
  try{Promise.resolve(f()).then(go,()=>go())}catch(e){go()}
}
const stops=t=>t.log.map(l=>({game:l.g,level:l.lv,won:l.won}));
/* A scene, then whatever comes after it. Nothing else can move the room while it runs. */
function then(kind,f){if(moving)return;moving=true;const h=A.H;const go=()=>{if(!moving)return;moving=false;if(A.H===h)f()};if(plain()||!scene(kind,go))go()}
function onward(){const t=T();if(!t||moving)return;
  if(t.i+1>=t.n)return side("last",()=>then("last",()=>story("finale",{stops:stops(t),standings:board(t)},finale)));
  const p=t.log[t.log.length-1]||{};story("between",{i:t.i,n:t.n,prev:{game:p.g,won:p.won,cleared:p.cleared||0,hearts:p.hearts,out:!!p.out},next:t.plan[t.i+1],options:saga("between")?routes(t.i+1):[]},r=>side("stop",()=>route(t.i+1,r,()=>then(t.log.length&&t.log[t.log.length-1].won===false?"limp":"next",()=>{t.i++;fitStop();begin()}))));
}
function retry(){const H=A.H;if(A.phones().length<G(H.game).min){A.renderHost();return}const go=()=>pickLevel(()=>then("retry",()=>A.hostDeal()));if(H.run.bonus)go();else side("retry",go)}
/* Out of chances: one mini game, once per stop, can win one back. */
const canPlay=()=>!!(window.GN_SIDE&&GN_SIDE.chance&&A.H.run&&!A.H.run.bonus&&A.people().length);
function playFor(){const H=A.H,t=T();H.run.bonus=true;wait(()=>GN_SIDE.chance("One more way back in","Win this and we get one chance."),()=>{if(H.run&&H.run.hearts>0){if(t)t.stop="retry";retry()}else if(storyOut())moveOn();   /* the story asked already, and that was the answer */
  else{A.broadcast();A.renderHost()}})}
/* In a season the story answers for the family when the chances are gone (saga.js, GN_SAGA.out). */
const storyOut=()=>{const t=T();return !!(t&&t.season&&window.GN_SAGA&&GN_SAGA.out)};
let outAt="";
function askStory(){
  const H=A.H,t=T(),key=H.round+"|"+H.game+"|"+t.i;if(outAt===key||moving)return;outAt=key;
  wait(()=>GN_SAGA.out({i:t.i,n:t.n,game:H.game,cleared:H.run.cleared||0}),a=>{const d=a&&a.do;if(t.stop!=="out")return;if(d==="more")moreChances();else if(d==="play"&&canPlay())playFor();else moveOn()});
}
/* a win keeps the family on the same game, on another level */
function more(){if(A.phones().length<G(A.H.game).min){A.renderHost();return}nextRound()}
function flyOn(){finishStop(A.H.run.ch?null:true);onward()}
function moreChances(){const H=A.H,t=T();H.run.hearts=H.run.max=full();if(t)t.stop="retry";retry()}
function moveOn(){finishStop(false);onward()}
function nextRound(){side("round",()=>pickLevel(()=>then("round",()=>A.hostDeal())))}
function finale(){
  const H=A.H,t=T();t.done=true;t.end=Date.now();if(GR())GR().trip(!!t.season);const b=board(t);H.run=null;A.goLobby(H.game);
  const w=b.filter(r=>b[0]&&r.pts===b[0].pts);A.FX.confetti(200);
  A.CINE.play("win",{game:H.game,eyebrow:t.n+" stops, one champion",title:w.length===1?w[0].name+" takes the trip!":w.length?w.map(r=>r.name).join(" and ")+" share it!":"Home safe",sub:"And everybody made it back. Even the cat.",who:w.map(r=>({av:r.av,name:r.name})),mood:"power",sahab:"win",sound:A.FX.isOn()});
}

/* ---------- the scenes between stops ---------- */
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const room=n=>b=>{const i=mk("img","leg-room");i.src=GN_EDITION.art("worlds/rooms/"+n+".jpg");i.alt="";b.prepend(i)};
/* somebody standing in the scene: x in % from the left, h in % of the height */
function put(b,who,mood,x,h,o){o=o||{};const w=mk("div","leg-p "+(o.c||""));w.style.cssText=`left:${x}%;height:${h}%;bottom:${o.y==null?17:o.y}%;--f:${o.f||1};animation-delay:${o.d||0}s`;w.append(A.AV.el(who.av||who,mood,"xl full",who.name));b.append(w);return w}
function ship(b,form,c){const w=mk("div","leg-ship "+(c||""));const i=mk("img");i.src=GN_EDITION.art("avatars/ship/"+form+".webp");i.alt="";w.append(i);b.append(w);return w}
const space=b=>{const s=mk("div","leg-space");for(let i=0;i<46;i++){const d=mk("i");d.style.cssText=`left:${(i*61.8)%100}%;top:${(i*37.7)%100}%;--s:${1+i%3};animation-delay:-${(i*.29%3).toFixed(2)}s`;s.append(d)}b.prepend(s)};
const planet=(b,c,x,y,s)=>{const p=mk("div","leg-planet");p.style.cssText=`left:${x}%;top:${y}%;width:${s}vh;height:${s}vh;--c:${c}`;b.append(p)};
const noise=(b,c)=>b.append(mk("div","leg-static "+(c||"")));
const rocks=(b,n)=>{for(let i=0;i<n;i++){const r=mk("div","leg-rock");r.style.cssText=`top:${(i*29+8)%74}%;--z:${(5+i*7%9)}vh;animation-delay:${(i*.42).toFixed(2)}s;animation-duration:${(1.5+i%3*.35).toFixed(2)}s`;b.append(r)}};
const orb=b=>{const o=mk("div","leg-orb");o.append(mk("i"),mk("i"),mk("b"));b.append(o)};
/* one of the painted worlds as the background; as a picture of its own, so its colors never mix with the world behind the scene */
const where=()=>{const ids=Object.keys(window.GN_PLACES?GN_PLACES.all:{});return ids.length?turnOf("legplace",ids):null};
let legAt=null;
function world(b){const id=legAt;if(!id){space(b);return}const i=mk("img","leg-room");i.alt="";i.src=window.GN_PLATES&&GN_PLATES.place(id)||"data:image/svg+xml,"+encodeURIComponent(GN_PLACES.art(id));b.prepend(i)}
/* Dot's drawn cycles: k is "run" or "jump", going right */
function dash(b,who,k,o){o=o||{};const id=who.av||who;if(!["ennis","coral","essence","eden","sahab"].includes(id)){return put(b,who,"run",o.x||20,o.h||34,{c:"leg-go",d:o.d,y:o.y})}
  const w=mk("div","leg-dash "+k);w.style.cssText=`bottom:${o.y==null?16:o.y}%;--h:${o.h||40}vh;animation-delay:${o.d||0}s`;const i=mk("i");i.style.backgroundImage=`url(${GN_EDITION.art("avatars/"+id+"/"+k+"-r.webp")})`;w.style.setProperty("--h",((o.h||40)*A.AV.cell(id,k)).toFixed(2)+"vh");w.append(i);b.append(w);return w}
/* the nine: chairs in a half circle around one closed eye. Nobody ever sees a face. */
function nine(b){const r=mk("div","leg-nine");r.append(mk("u"));for(let i=0;i<9;i++){const c=mk("i",i===4?"head":"");c.style.setProperty("--k",i-4);r.append(c)}b.append(r)}
function blip(b,x,o){const t=mk("div","leg-tv");t.style.left=x+"%";t.append(mk("i"),mk("i"));b.append(t)}
/* c: the crew in the room, shuffled. n: the game coming up. say: [title, line] */
const SCENES=[
  {id:"cruise",k:["next","round"],draw(b,c){space(b);planet(b,"#e08a4a",72,8,34);ship(b,"core","fly")},say:[["Next world, coming up","Seat belts. Yes, the cat too."],["Smooth sailing","For about eleven more seconds."],["Wheels up","Somebody left their shoes back there. Too late."]]},
  {id:"rocks",k:["next","limp"],draw(b,c){space(b);ship(b,"rover","dodge");rocks(b,9)},say:[["Rocks!","Who said this was a shortcut?"],["Hold on to something","Left. LEFT. Your other left."],["Asteroid season","The Banneker has dents with better stories than ours."]]},
  {id:"chase",k:["next","limp"],draw(b,c){space(b);noise(b,"wave");ship(b,"transport","flee")},say:[["The Static is behind us","It wants the next world before we get there."],["We've got company","Kill the lights. Turn the music down. Down, not off."],["Faster","It doesn't get tired. Good thing we don't either."]]},
  {id:"quarters",k:["next","round"],draw(b,c){room("quarters")(b);put(b,c[0],"talk",12,52);if(c[1])put(b,c[1],"idle",31,50,{d:.12});if(c[2])put(b,c[2],"point",67,52,{f:-1,d:.2});put(b,"sahab","nap",50,17,{y:15,d:.3})},say:[["Five-minute break","It lasted two."],["Meanwhile, on the ship","Everybody has a theory about that last one."],["Who ate my plate?","Sahab is not taking questions."]]},
  {id:"plot",k:["next","round"],draw(b,c){room("deck")(b);orb(b);put(b,c[0],"think",15,54);if(c[1])put(b,c[1],"point",72,54,{f:-1,d:.15})},say:[["Morpheus has a signal","\u201cI found the next one. You are not going to like it.\u201d"],["New course","\u201cTurn right at the big moon. Not that big moon.\u201d"],["Coming into range","\u201cI ran the odds. I'm keeping them to myself.\u201d"]]},
  {id:"vault",k:["next"],win:1,draw(b,c){room("vault")(b);put(b,c[0],"win",26,56);if(c[1])put(b,c[1],"surge",56,56,{d:.15});const g=mk("div","leg-prize");b.append(g)},say:[["That one goes in the Vault","The Static doesn't get it back."],["Another piece home","The shelf is starting to look like something."],["Put it where Sahab can't reach","So, nowhere."]]},
  {id:"cat",k:["next","round","limp"],draw(b,c){room("deck")(b);put(b,"sahab","power",44,38,{y:30,c:"hop"});put(b,c[0],"shock",14,55);if(c[1])put(b,c[1],"shock",73,55,{f:-1,d:.1});b.append(mk("div","leg-alarm"))},say:[["Sahab sat on the console","New destination, apparently."],["What did you press?","That look says everything. Nobody's sorry."],["Cat has the wheel","This is not a drill."]]},
  {id:"suit",k:["next"],draw(b,c){room("chamber")(b);orb(b);c.slice(0,4).forEach((p,i)=>put(b,p,["guard","land","leap","run"][i],[8,27,58,77][i],[46,40,50,48][i],{f:i>1?-1:1,d:i*.12}))},say:[["Suit up","Same crew. Whole new problem."],["Morpheus is loading it now","Stretch something."],["Ready?","That was not really a question."]]},
  {id:"tight",k:["next","last"],close:1,draw(b,c,t){space(b);const r=board(t);put(b,r[0],"guard",17,64);put(b,r[1],"point",62,64,{f:-1,d:.15});b.append(mk("div","leg-vs","VS"))},say:[["It's that close","One stop can flip this whole thing."],["Look who's catching up","Nobody is safe up there."]]},
  {id:"spin",k:["retry"],draw(b,c){space(b);noise(b);ship(b,"core","spin")},say:[["The Static got us","Shake it off. We're going back in."],["That did not go like we said","New level. Same family."],["Okay. Okay okay okay.","Nobody tell the League about that one."]]},
  {id:"huddle",k:["retry"],draw(b,c){room("quarters")(b);c.slice(0,3).forEach((p,i)=>put(b,p,["lose","talk","think"][i],[14,40,68][i],[50,54,52][i],{f:i===2?-1:1,d:i*.12}))},say:[["Family meeting","Point fingers later. Plan now."],["Run that back","This time, listen to each other."],["Everybody breathe","We've come back from worse."]]},
  {id:"patch",k:["retry"],draw(b,c){room("chamber")(b);orb(b);put(b,c[0],"sleuth",16,55);if(c[1])put(b,c[1],"surge",70,55,{f:-1,d:.15});b.append(mk("div","leg-alarm"))},say:[["Morpheus changed the level","\u201cSame rules. I moved everything else.\u201d"],["Back online","\u201cYou have what it takes. Statistically, somebody does.\u201d"]]},
  {id:"limp",k:["limp"],draw(b,c){space(b);planet(b,"#6a5a8a",10,12,26);ship(b,"rover","limp");noise(b)},say:[["We lost that one","The next world doesn't know that."],["Leave it","You can't win them all. You can win the next one."]]},
  {id:"stopover",world:1,k:["next","round"],draw(b,c){world(b);put(b,c[0],"point",14,54);if(c[1])put(b,c[1],"talk",40,52,{d:.12});if(c[2])put(b,c[2],"idle",68,53,{f:-1,d:.2});},say:[["Quick stop: @","@@. Nobody wander off."],["Welcome to @","We're only here for gas and snacks."],["@","Looks different from the brochure."],["Stretch your legs","This is @. Don't touch anything that hums."]]},
  {id:"photo",world:1,k:["next","round"],win:1,draw(b,c){world(b);c.slice(0,4).forEach((q,i)=>put(b,q,["win","power","point","champ"][i],[13,33,54,74][i],[52,50,53,49][i],{f:i>1?-1:1,d:i*.08}));put(b,"sahab","win",48,20,{y:14,d:.3});b.append(mk("div","leg-snap"));},say:[["Everybody say Banneker!","One of you blinked. It's always the same one."],["That's going on the fridge","Look at us, out here looking like somebody."],["One more, one more","Okay, now a silly one. That WAS the silly one?"]]},
  {id:"footrace",world:1,k:["next","limp","retry"],draw(b,c){world(b);c.slice(0,3).forEach((q,i)=>dash(b,q,"run",{h:[42,40,41][i],d:.15+i*.42}));dash(b,"sahab","run",{h:24,d:1.5});noise(b,"wave");},say:[["Run!","Don't look back. Okay, one look."],["Back to the ship","Last one in does the dishes."],["Gray coats","They never run. That's the scary part."],["Who told them we were here?","Everybody looks at the cat."]]},
  {id:"gap",world:1,k:["next","retry"],draw(b,c){world(b);c.slice(0,2).forEach((q,i)=>dash(b,q,"jump",{h:44,d:.25+i*.7,y:20}));dash(b,"sahab","jump",{h:24,d:1.7,y:20});},say:[["It's not that far","It's a little far."],["On three","One, two, and there they go."],["Jump now, worry later","That's the whole plan. It's a good plan."]]},
  {id:"nine",k:["next","limp","retry"],draw(b){nine(b)},say:[["Meanwhile, somewhere very quiet","Nine chairs. Nobody speaks. Somebody writes your names down."],["The Static has a file on you","Most of it is about the cat."],["\u201cThey got away again\u201d","Nobody says it out loud. Nobody there says anything out loud."],["One chair turns, just a little","Then it turns back."]]},
  {id:"blip",k:["next","round"],draw(b,c){room("quarters")(b);blip(b,50);put(b,c[0],"shock",14,54);if(c[1])put(b,c[1],"think",72,54,{f:-1,d:.15})},say:[["There's a kid in the TV","\u201cHi. I'm Blip. Is this a bad time?\u201d"],["Blip has a question","\u201cWhen you lose, why do you laugh?\u201d"],["Blip made popcorn","It's mostly static. Everybody eats it anyway."],["\u201cDon't tell them I'm here\u201d","Tell who? The TV goes off. Oh. Them."]]},
  {id:"drill",k:["round","retry","next"],draw(b,c){room("chamber")(b);orb(b);c.slice(0,3).forEach((q,i)=>put(b,q,["surge","guard","leap"][i],[12,40,68][i],[54,50,52][i],{f:i===2?-1:1,d:i*.14}))},say:[["Practice round","It doesn't count. Everybody's keeping score."],["Morpheus turned it up","\u201cThat was level one.\u201d"],["Show me what you got","Show somebody else what YOU got."]]},
  {id:"home",k:["last"],draw(b,c){space(b);planet(b,"#3a8fd8",60,18,58);ship(b,"core","home")},say:[["There she is","Home. Let's see who earned the good seat."],["Last stop","Morpheus is adding it up."]]}
];
/* Scenes and lines take turns, so a long night doesn't repeat itself early. */
function turnOf(key,list){let s=A.store.get(key,[]);let p=list.filter(x=>!s.includes(x));if(!p.length){s=s.filter(x=>!list.includes(x));p=list}const x=A.shuffle(p)[0];A.store.set(key,s.concat(x).slice(-80));return x}
function hearts(n,lost,m){const MAX=m||A.H&&A.H.run&&A.H.run.max||3;const h=mk("span","hearts");h.setAttribute("role","img");h.setAttribute("aria-label",n+" of "+MAX+" chances left");for(let i=0;i<MAX;i++)h.append(mk("i",i<n?"":"gone"+(lost&&i===n?" pop":"")));return h}
/* The road: every stop of the trip with the ship on it. to: where the ship is going. */
function road(t,to){
  const r=mk("ol","leg-road");r.style.setProperty("--n",t.n);
  for(let i=0;i<t.n;i++){const l=t.log[i],li=mk("li",l?l.won===false?"miss":"did":i===to?"now":"");if(l||i===to){const im=mk("img");im.src="tiles/"+(l?l.g:t.plan[i])+".jpg";im.alt="";li.append(im)}else li.append(mk("b","","?"));li.append(mk("span","",l||i===to?G(l?l.g:t.plan[i]).name:""));r.append(li)}
  const s=mk("img","leg-dot");s.src="avatars/ship/core.webp";s.alt="";s.style.setProperty("--a",Math.max(0,to-1));s.style.setProperty("--b",Math.min(t.n-1,to));r.append(s);return r;
}
function scene(kind,done){
  if(!A.AV||!A.CINE.play)return 0;
  const H=A.H,t=on()?T():null,crew=A.shuffle((H.roster.length?H.roster:A.phones()).map(p=>({av:A.AV.norm(p.av,p.name),name:p.name})));if(!crew.length)return 0;
  const b=t?board(t):[],close=b.length>1&&b[0].pts-b[1].pts<=3&&b[0].pts>0;
  const last=t&&t.log[t.log.length-1];
  const list=SCENES.filter(s=>s.k.includes(kind)&&(!s.close||close)&&(!s.win||last&&last.won!==false));
  const id=turnOf("legs",list.map(x=>x.id)),s=SCENES.find(x=>x.id===id),said=s.say[Number(turnOf("legsay:"+s.id,s.say.map((_,i)=>i)))];
  legAt=s.world?where():null;const pn=legAt?GN_PLACES.name(legAt):["the next moon","Nobody knows"],line=said.map(x=>x.replace("@@",pn[1]).replace("@",pn[0]));
  const nx=t&&!["retry","last","round"].includes(kind)?t.plan[t.i+1]:null,n=H.run?H.run.hearts:3,cat=!!(H.run&&H.run.cat);
  const eyebrow=kind==="retry"?n+(n===1?" chance left":" chances left"):nx?"Stop "+(t.i+2)+" of "+t.n+": "+G(nx).name:kind==="last"?"All "+t.n+" stops done":G(H.game).name+", one more round";
  return A.CINE.play("leg",{game:"home",eyebrow,title:cat&&kind==="retry"?"Sahab took the hit":line[0],sub:cat&&kind==="retry"?"That one didn't cost you anything. The cat will remember this.":line[1],cue:"transition",sound:A.FX.isOn(),ms:reduce?2600:t?5600:3800,done,
    build(box,mid){const st=mk("div","leg-stage");box.insertBefore(st,mid);s.draw(st,crew,t);if(A.FX.moment)setTimeout(()=>A.FX.moment(s.id),350);if(kind==="retry"){const h=hearts(n,true);mid.append(h)}if(!t)box.classList.add("low");if(t)box.append(road(t,kind==="retry"||kind==="round"?t.i:kind==="last"?t.n:t.i+1))}});
}

/* ---------- on the TV ---------- */
function boardList(t,o){const r=board(t);return r.length?A.leaderList(r.map(p=>[p.name,p.av,p.pts,p.wins,t.log.length]),o):null}
function tripPanel(){const t=T();if(!t)return null;return el("div",{class:"panel lb-panel trip-panel"},el("h3",{text:"The family trip · "+(t.done?"final standings":"stop "+(t.i+1)+" of "+t.n)}),road(t,t.done?t.n:t.i),boardList(t,{max:8})||el("p",{class:"sub",text:"Win a stop for 5 points. When the crew wins together, everybody gets 2 more."}))}
/* top of the lobby while a trip is on */
function lobbyTop(main){
  const t=T();if(!t)return false;
  if(t.done){const b=board(t);if(t.season&&window.GN_HOME)main.append(GN_HOME.over());main.append(el("p",{class:"eyebrow",text:"The trip is over"}),el("p",{class:"big-msg",text:b[0]?b.length>1&&b[1].pts===b[0].pts?"It's a tie at the top!":b[0].name+" wins the trip!":"Home safe"}),tripPanel(),
    el("p",{class:"sub",text:"Go again? The whole crew is still on board."}),el("div",{class:"row trip-again"},...(t.season&&window.GN_HOME?[]:[3,5,7]).map(n=>el("button",{class:"btn-felt",type:"button",text:n+" stops",onclick:()=>start(n,t.season)})),el("button",{class:"btn-chalk btn-small",type:"button",text:"Pick one game",onclick:end})));return true}
  main.append(el("p",{class:"eyebrow",text:"The family trip · Stop "+(t.i+1)+" of "+t.n}),el("p",{class:"big-msg",text:open()?"Grab your phones!":G(t.plan[t.i]).name}));if(open())main.append(el("p",{class:"sub",text:"Once the crew is in, everybody votes on where we go first."}));return false;
}
/* A question for the whole room, answered on any phone (go.js). */
function choices(){
  const H=A.H,t=T();
  if(t&&t.done&&t.season&&H.phase==="lobby"&&window.GN_HOME)return document.body.dataset.making||window.GN_KEEP&&GN_KEEP.playing()?null:{key:"again|"+t.at,label:"Refresh for the next episode",run:()=>GN_HOME.refresh(document.querySelector(".ep-next"),"story")};
  if(t&&t.done&&H.phase==="lobby")return {key:"again|"+t.at,opts:[3,5,7].map(n=>({label:n+" more stops",run:()=>start(n,t.season)}))};
  if(H.phase!=="result")return null;
  if(t&&!t.done&&t.stop==="more"&&H.game===t.plan[t.i])return {key:"on|"+H.epoch,opts:[{label:H.run.ch?"Next hand":"Next level",run:more},{label:t.i+1>=t.n?"Finish the trip":"Fly on",run:flyOn}]};
  if(t&&!t.done&&t.stop==="out"&&H.game===t.plan[t.i])return storyOut()?null:{key:"out|"+H.epoch,opts:[{label:"Three more chances",run:moreChances}].concat(canPlay()?{label:"Play for a chance",run:playFor}:[],{label:t.i+1>=t.n?"Finish the trip":"Leave it and fly on",run:moveOn})};
  if(!on()&&H.run&&(H.run.hearts<1||H.run.ch&&LV().out(H.run.ch).length)&&A.phones().length>=G(H.game).min)return {key:"more|"+H.epoch,label:"Go again",run:()=>{H.run.hearts=H.run.max=full();H.run.cleared=0;nextRound()}};
  return null;
}
/* the end of a round: what happens next, and a way to stop it */
function footer(main){
  const H=A.H,t=T(),r=H.run;if(!r)return false;const tour=on()&&H.game===t.plan[t.i];
  const ch=chOf();if(ch)main.append(el("p",{class:"sub",text:LV().said(ch)}));const beat=r.cleared||0;
  if(beat&&(r.won===true||r.hearts<1))main.append(el("p",{class:"sub",text:(beat===1?"One level":beat+" levels")+" beaten"+(r.hearts<1?" before the chances ran out.":" and still going.")}));
  const chances=r.won===false||r.won===true||r.own?el("div",{class:"chance-row"},hearts(r.hearts,r.won===false),el("b",{text:r.hearts?r.hearts+(r.hearts===1?" chance left":" chances left"):"Out of chances"})):null;
  if(chances)main.append(chances);
  if(!tour){if(r.hearts<1||r.ch&&LV().out(r.ch).length)main.append(el("p",{class:"sub",text:"The countdown stopped. Take a break, or go again with three new chances."}));return false}
  if(t.stop==="out"&&storyOut())main.append(el("p",{class:"big-msg",text:"Hold on, family…"}));
  else if(t.stop==="out")main.append(el("p",{class:"big-msg",text:"What do we do, family?"}),el("div",{class:"row trip-again"},el("button",{class:"btn-big",type:"button",text:"Three more chances",onclick:moreChances}),canPlay()?el("button",{class:"btn-felt",type:"button",text:"Play for a chance",onclick:playFor}):null,el("button",{class:"btn-felt",type:"button",text:t.i+1>=t.n?"Finish the trip":"Leave it and fly on",onclick:moveOn})));
  else if(t.stop==="more")main.append(el("div",{class:"row trip-again"},el("button",{class:"btn-big",type:"button",text:r.ch?"Next hand now":"Next level now",onclick:more}),el("button",{class:"btn-felt",type:"button",text:t.i+1>=t.n?"Finish the trip":"Fly on",onclick:flyOn})));
  else main.append(el("button",{class:"btn-big",type:"button",text:t.stop==="retry"?"Try a new level now":t.i+1>=t.n?"See who won the trip":"Fly to stop "+(t.i+2)+" now",onclick:t.stop==="retry"?retry:onward}));
  main.append(tripPanel(),el("div",{class:"row"},el("button",{class:"btn-chalk btn-small",type:"button",text:"End the trip here",onclick:e=>{const b=e.currentTarget;if(b.dataset.sure)end();else{b.dataset.sure=1;b.textContent="Tap again to end it"}}})));
  return true;
}
/* the small line in the header */
function tag(){const H=A.H;if(!H)return "";const t=T();return (on()?"Stop "+(t.i+1)+" of "+t.n+(ownHud()?"":" · "):"")+(H.level&&!ownHud()?H.level.name:"")+(TW()&&TW().get()&&H.phase!=="lobby"?" · "+TW().get().name:"")}
/* a game that shows its own hearts and level name (hud:"own") gets only the stop number here */
const ownHud=()=>(A.PLUG[A.H.game]||{}).hud==="own";
function paintHud(){
  {const ch=A.mode==="host"&&chOf(),side=document.getElementById("hostSide");if(ch&&side&&!side.querySelector(".gl-board"))side.prepend(LV().board(ch));
   const was=document.getElementById("chStrip"),key=ch?JSON.stringify([ch.u.map(u=>[u.name,u.h]),ch.last]):"";
   if(!ch||A.H.phase==="lobby"){if(was)was.remove()}else if(!was||was.dataset.k!==key){const s=LV().strip(ch);s.id="chStrip";s.dataset.k=key;if(was)was.replaceWith(s);else{const logo=document.getElementById("homeLink");logo.parentNode.insertBefore(s,logo.nextSibling)}}}
  let h=document.getElementById("tourHud");const H=A.H,show=H&&A.mode==="host"&&H.phase!=="lobby"&&H.run&&(on()||H.level);
  if(!show||!on()&&ownHud()){if(h)h.remove();return}
  const s=tag(),n=H.run.own&&H.phase!=="result"&&H.ext&&H.ext.lives>=0?H.ext.lives:H.run.hearts,key=s+"|"+n+"|"+H.game;
  if(!h){h=mk("div","");h.id="tourHud";const at=document.getElementById("roundTag");at.parentNode.insertBefore(h,at)}
  if(h.dataset.k===key)return;h.dataset.k=key;h.textContent="";h.append(mk("span","",s));if(!ownHud()&&!chOf()&&H.run.won!==null&&(crewGame(H.game)||H.run.own))h.append(hearts(n));
}
/* games the whole crew wins or loses together */
const crewGame=g=>{const p=A.PLUG[g];return p&&p.won?p.crew!==false:["flaugin","copycat","glitch","rules","mafia","escape","dnd","runback"].includes(g)};

/* ---------- on the phones ---------- */
function pub(){const H=A.H,t=T(),r=H.run;return {h:r&&(crewGame(H.game)||r.own)?r.hearts:null,m:r&&r.max||3,won:r?r.won:null,ch:LV()?LV().pub(chOf()):null,lv:H.level?{name:H.level.name,say:H.level.say,place:H.level.place||null}:null,tw:TW()&&H.phase!=="lobby"?TW().pub():null,t:t?{n:t.n,i:t.i,stop:t.stop,story:storyOut()||undefined,done:t.done,open:open()&&H.phase==="lobby"||undefined,next:t.plan[t.i+1]&&t.stop==="won"?G(t.plan[t.i+1]).name:"",rows:board(t).slice(0,12).map(p=>[p.name,p.av,p.pts,p.wins,t.log.length])}:null}}
function phone(v,s,me){
  v.querySelectorAll(":scope>.gl-mine,:scope>.tw-line").forEach(n=>n.remove()); /* Buckets keeps its pad on the screen between updates, so these would pile up */
  const o=s.tour;if(!o)return;const t=o.t,res=s.phase==="result";
  if(s.phase==="lobby"&&t&&!t.done)v.prepend(el("p",{class:"eyebrow",text:"The family trip · Stop "+(t.i+1)+" of "+t.n}));
  if(o.ch&&LV()){const m=(s.roster||[]).find(p=>p.name===me),q=m&&LV().mine(o.ch,m.pid);if(q)v.prepend(q)}
  if(res&&o.h!=null&&o.won!=null)v.append(el("div",{class:"chance-row"},hearts(o.h,o.won===false,o.m),el("b",{text:o.h?o.h+(o.h===1?" chance left":" chances left"):"Out of chances"})));
  if(res&&t&&t.stop==="more")v.append(el("p",{class:"sub",text:"Keep going while you've got chances, or fly on. It starts by itself."}));
  if(res&&t&&t.stop==="out"&&!t.story)v.append(el("p",{class:"sub",text:"Talk it over. Three more chances, or fly on? Any phone can answer."}));
  if(!res&&s.phase!=="lobby"&&o.tw)v.append(el("p",{class:"tw-line"},el("b",{text:o.tw[0]+". "}),document.createTextNode(o.tw[1])));
  if(res&&t&&t.next)v.append(el("p",{class:"sub",text:"Next stop: "+t.next+". It starts by itself, so keep your phone handy."}));
  if((res||s.phase==="lobby")&&t&&t.rows.length)v.append(el("div",{class:"panel lb-panel"},el("h3",{text:t.done?"The family trip · final standings":"The family trip"}),A.leaderList(t.rows,{me,max:8})));
  if(s.phase==="lobby"&&t&&t.done){const k=window.GN_KEEP&&GN_KEEP.phone();if(k)v.insertBefore(k,v.querySelector(":scope>.row"))}
}

/* ---------- the first question of the night ---------- */
let pick=null;
function hidePick(){if(!pick)return;const p=pick;pick=null;document.removeEventListener("keydown",keys,true);p.classList.add("out");setTimeout(()=>p.remove(),reduce?0:350);document.dispatchEvent(new Event("gn:aboard"))}
function keys(e){if(!pick||e.metaKey||e.ctrlKey||e.altKey)return;if(["3","5","7"].includes(e.key)){e.preventDefault();e.stopPropagation();return start(Number(e.key),pick.dataset.mode==="season")}
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();return hidePick()}
  const b=[...pick.querySelectorAll("button")],i=b.indexOf(document.activeElement);if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();b[(i+(e.key==="ArrowRight"?1:b.length-1))%b.length].focus()}}
function progress(){
  const s=SV();if(!s||s.empty())return null;let b=0,n=0;Object.keys(A.GAMES).forEach(g=>{const c=s.count(g,A.levelsOf(g));b+=c[0];n+=c[1]});const u=window.GN_UP?GN_UP.total():0;
  const p=mk("p","trip-done",(n?b+" of "+n+" levels beaten":"Progress saved")+(u?", "+u+(u===1?" upgrade":" upgrades"):"")+". "),w=mk("button","","Erase progress");w.type="button";
  w.onclick=()=>{if(!w.dataset.sure){w.dataset.sure=1;w.textContent="Tap again to erase levels, upgrades and the season";return}s.wipe();Object.keys(A.GAMES).forEach(g=>A.store.del("lv:"+g));if(S()&&S().reset)S().reset();const m=pick&&pick.dataset.mode;hidePick();setTimeout(()=>showPick(m),400)};p.append(w);return p}
function showPick(want){
  if(pick||!A||!A.ready())return;
  pick=mk("div","trip");pick.setAttribute("role","dialog");pick.setAttribute("aria-modal","true");pick.setAttribute("aria-label","Pick how many stops");
  const bg=mk("img","trip-bg");bg.src=GN_EDITION.art("worlds/rooms/deck.jpg");bg.alt="";
  const crew=mk("div","trip-crew");[["coral","point"],["ennis","hero"],["essence","surge"],["eden","ball"]].forEach(([id,m],i)=>{const f=mk("figure");f.style.setProperty("--i",i);f.append(A.AV.el(id,m,"xl full"),mk("figcaption","",A.AV.LIST.find(a=>a.id===id).name));crew.append(f)});
  const box=mk("div","trip-box");box.append(mk("p","eyebrow",want==="season"?"Story Mode":"Game Run"),mk("h2","trip-title",want==="season"?"How far are we going tonight?":"How many games tonight?"));
  /* season: tonight is an episode of the story. free: the same trips without the story, or any one game. */
  const hasS=!!(S()&&S().begin),slot=mk("div","trip-slot"),note=mk("p","trip-note","");
  const setMode=m=>{pick.dataset.mode=m;
    slot.textContent="";if(m==="season"&&S().card)slot.append(S().card());note.textContent=m==="season"?"Tonight is an episode. What the family picks changes the story.":"A new game at every stop. Three chances at each one."};
  const row=mk("div","trip-row");[[3,"The quick trip"],[5,"The family night"],[7,"The long way home"]].forEach(([n,s])=>{const b=mk("button","trip-n");b.type="button";b.append(mk("b","",String(n)),mk("span","","stops"),mk("small","",s));b.onclick=()=>start(n,pick.dataset.mode==="season");row.append(b)});
  const one=mk("button","trip-one",want==="season"?"Back to the home screen":"Pick one game instead");one.type="button";one.onclick=()=>{hidePick();if(want!=="season"&&window.GN_HOME)GN_HOME.free()};
  /* somebody's birthday is near: their adventure waits in the lobby, once people have joined */
  const party=window.GN_PARTY?GN_PARTY.offer()[0]:null;if(party){const b=mk("button","trip-on trip-party");b.type="button";b.append(mk("b","",party.label),mk("span","",party.sub));b.onclick=()=>{hidePick();GN_PARTY.come();A.launch(null)};box.append(b)}
  /* a trip from before, and everything the family has done so far */
  const old=waiting();if(old&&!!old.t.season===(want==="season")){const t=old.t,left=t.n-t.log.length,b=mk("button","trip-on");b.type="button";b.append(mk("b","","Keep going"),mk("span","",(t.season?"Your episode":"Your trip")+": "+(left?left+(left===1?" stop":" stops")+" left of "+t.n:"one last scene")+(board(t)[0]?". "+board(t)[0].name+" is ahead.":"")));b.onclick=goOn;box.append(b)}
  const done=progress();
  if(hasS)box.append(slot);box.append(row,note,one);setMode(hasS&&want==="season"?"season":"free");pick.append(bg,crew,box);document.body.append(pick);
  document.addEventListener("keydown",keys,true);if(done)box.append(done);setTimeout(()=>{if(pick)(pick.querySelector(".trip-on")||row.children[1]).focus({preventScroll:true})},60);A.FX.play("swoosh");
}
/* who is ahead: trip points first, then this game's score */
function standing(){const H=A.H,t=T();return H.roster.map(p=>({pid:p.pid,name:p.name,n:(t&&t.pts[A.whoKey(p.av,p.name)]||{pts:0}).pts*1000+(H.scores[p.pid]||0)})).sort((a,b)=>b.n-a.n)}
return {left,full,standing,crewGame,ownLives,busy:v=>{moving=!!v},heart,give,keep,waiting,goOn,park,open,takeOff,init(a){A=a;if(S()&&S().init)S().init(A)},on,choices,step,dealt,settle,footer,lobbyTop,tripPanel,pub,phone,showPick,hidePick,picking:()=>!!pick,paintHud,hearts,end,begin,crewWon,moving:()=>moving,cap(g,c){if(on()&&T().plan[T().i]===g)Object.entries(CAP[g]||{}).forEach(([k,v])=>{if(c[k]>v)c[k]=v});return c},set:g=>{const p=A.PLUG[g];return on()&&T().plan[T().i]===g?Object.assign({},SET[g],p&&p.tour&&p.tour.set):null},_:{plan,scene,SCENES,onward,retry}};
})();
