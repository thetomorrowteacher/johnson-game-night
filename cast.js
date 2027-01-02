/* The family on the TV while a game is being played. They stand inside the painted world, and what they do is the
   scoreboard: whoever has the floor steps into the light, everybody else turns to look, a check appears over a head
   when that phone is done, people who are out turn into ghosts.
   GN_CAST.update(H, seg): called after every TV redraw. It reads the round (H) and the current stretch of the clock (seg),
   works out a scene, and moves the people who are already standing there instead of drawing them again.
   GN_CAST.clear(): everybody leaves (lobby, results, other pages).
   Scenes: line (standing), seat (first person across the table), blinds (first person through a window at night),
   backs (first person, standing behind the others), table (four around a card table), versus (two face to face),
   climb (height = how far they got). Games with their own 3D stage are not in SCENES below. */
window.GN_CAST=(function(){
"use strict";
const AV=window.GN_AV,DIR="worlds/story/cast/";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* [picture, which way it looks: 1 right, -1 left, 0 at us]. "@mood" is a body from avatars/<id>/. How tall each one
   is drawn comes from avatars.js (size and tall), so everybody keeps their own height in every pose. */
const POSES={
  ennis:{listen:[["ennis-turnarounds-03",1],["ennis-turnarounds-12",0],["ennis-actions-04",0]],talk:[["ennis-actions-02",-1],["@talk",0]],peek:[["ennis-turnarounds-10",0],["ennis-turnarounds-12",0]],think:[["ennis-actions-04",0],["@think",0]],
    shock:[["ennis-actions-08",-1],["@shock",0]],point:[["@point",0]],win:[["@surge",0],["@leap",1],["@win",0],["@power",0]],lose:[["@lose",0]],back:[["ennis-turnarounds-05",0]],side:[["ennis-turnarounds-03",1]],sleuth:[["ennis-costumes-03",0]],sit:[["ennis-pilot-04",0]],
    power:[["@surge",0],["@land",0]],guard:[["@guard",1]],run:[["@run",0]],
    bust:[["ennis-extra-medium-close-04",0],["ennis-extra-medium-close-05",1],["ennis-expressions-05",0],["ennis-expressions-06",0],["ennis-off-camera-dialogue-01",0]],gulp:[["ennis-extra-medium-close-06",0],["ennis-off-camera-dialogue-03",0]]},
  coral:{listen:[["coral-turnarounds-03",1],["coral-turnarounds-04",1],["coral-actions-07",0]],talk:[["coral-actions-02",1],["@talk",0]],peek:[["coral-turnarounds-09",0],["coral-actions-07",0]],think:[["@think",0],["coral-actions-07",0]],
    shock:[["coral-actions-08",1],["@shock",0]],point:[["@point",0]],win:[["@surge",0],["@leap",1],["coral-game-reactions-02",0],["coral-actions-05",0]],lose:[["@lose",0]],back:[["coral-turnarounds-05",0]],side:[["coral-turnarounds-03",1]],sleuth:[["coral-costumes-03",0]],sit:[["coral-seated-04",0]],
    power:[["@surge",0],["@land",0]],guard:[["@guard",1]],run:[["@run",1]],
    bust:[["coral-dialogue-extended-04",0],["coral-dialogue-extended-05",1],["coral-expressions-04",0],["coral-dialogue-02",1],["coral-expressions-06",0]],gulp:[["coral-dialogue-extended-06",0],["coral-expressions-03",0]]},
  eden:{listen:[["eden-turnarounds-07",-1],["@idle",0],["eden-turnarounds-01",0]],talk:[["@talk",0]],peek:[["@think",0],["eden-turnarounds-01",0]],think:[["@think",0],["eden-turnarounds-07",-1]],
    shock:[["@shock",0]],point:[["@point",0]],win:[["@surge",0],["@leap",0],["eden-actions-06",0],["eden-game-night-02",0]],lose:[["@lose",0]],back:[["eden-turnarounds-05",0]],side:[["eden-turnarounds-07",-1]],sleuth:[["eden-costumes-03",0]],sit:[["eden-pilot-01",-1]],
    power:[["@surge",0],["@land",0]],guard:[["@guard",-1]],run:[["@run",0]],
    bust:[["eden-narrative-portraits-04",0],["eden-narrative-portraits-05",1],["eden-expressions-05",0],["eden-expressions-04",0],["eden-dialogue-off-camera-04",0]],gulp:[["eden-narrative-portraits-06",0],["eden-expressions-03",0]]},
  essence:{listen:[["essence-turnarounds-07",-1],["essence-actions-07",0],["essence-turnarounds-01",0]],talk:[["essence-actions-02",1],["@talk",0]],peek:[["essence-actions-07",0],["@think",0]],think:[["@think",0],["essence-turnarounds-07",-1]],
    shock:[["essence-actions-08",1],["@shock",0]],point:[["@point",0]],win:[["@surge",0],["@leap",-1],["essence-game-night-02",0],["essence-actions-05",0]],lose:[["@lose",0]],back:[["essence-turnarounds-05",0]],side:[["essence-turnarounds-07",-1]],sleuth:[["essence-costumes-03",0]],sit:[["essence-pilot-04",0]],
    power:[["@surge",0],["@land",0]],guard:[["@guard",0]],run:[["@run",0]],
    bust:[["essence-narrative-portraits-04",0],["essence-narrative-portraits-05",-1],["essence-cinematic-03",1],["essence-glasses-modes-03",1],["essence-dialogue-off-camera-02",1]],gulp:[["essence-narrative-portraits-06",0],["essence-dialogue-off-camera-04",0]]}
};
/* Guests are drawn from the chest up in nine moods; they get legs here so they can stand with everyone else. */
const GUEST={power:"power",guard:"point",run:"win",listen:"idle",talk:"talk",peek:"think",think:"think",shock:"shock",point:"point",win:"win",lose:"lose",sleuth:"think",side:"idle",sit:"idle",bust:"think",gulp:"shock"};
const INK="#15130e";
function legs(c){return `<svg class="oc-legs" viewBox="0 0 100 96" aria-hidden="true"><path d="M20 0H80L78 74H56L50 24L44 74H22Z" fill="#23202b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M16 74H46V90H8Q8 78 16 74ZM54 74H84Q92 78 92 90H54Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`}
function guestBack(c){return `<svg viewBox="-8 -4 116 124" aria-hidden="true"><path d="M8 122Q8 92 36 88H64Q92 92 92 122Z" fill="${c}" stroke="${INK}" stroke-width="3.5"/><path d="M24 48Q22 14 50 14T76 48Q76 74 62 82H38Q24 74 24 48Z" fill="#1b1410" stroke="${INK}" stroke-width="3.5"/></svg>`}
let box=null,crew=null,set=null,people={},mode=null,sceneKey="";
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};

function paint(p,r,pose,dir,salt){
  const id=AV.norm(r.av,r.name),fam=POSES[id];
  if(fam){
    const L=fam[pose]||fam.listen,want=L.length>1&&dir?L.filter(x=>x[1]).concat(L)[hash(r.pid+salt)%L.length]:L[hash(r.pid+salt)%L.length];
    const src=want[0][0]==="@"?AV.src(id,want[0].slice(1),true):DIR+want[0]+".webp";
    let i=p.body.querySelector("img");if(!i){p.body.textContent="";i=mk("img");i.alt="";i.draggable=false;p.body.append(i)}
    const m=want[0][0]==="@"&&want[0].slice(1),k=()=>p.body.style.setProperty("--k",(m?AV.size(id,m,i.naturalHeight):/bust|gulp/.test(pose)?1:AV.tall(id)).toFixed(4));i.onload=k;if(i.getAttribute("src")!==src)i.src=src;else if(i.complete)k();
    p.body.style.setProperty("--flip",dir&&want[1]&&want[1]!==dir?-1:1);p.root.classList.remove("guest");
  }else{
    const k=pose+"|"+id;if(p.k===k)return;p.k=k;p.root.classList.add("guest");
    if(pose==="back")p.body.innerHTML=guestBack(AV.color(r.av,r.name));
    else{p.body.textContent="";p.body.append(AV.el(r.av,GUEST[pose]||"idle","",r.name))}
    if(!/bust|gulp/.test(pose))p.body.insertAdjacentHTML("beforeend",legs(AV.color(r.av,r.name)));
  }
}
function person(r){
  let p=people[r.pid];if(p)return p;
  const root=mk("div","oc-p enter"),light=mk("i","oc-light"),body=mk("div","oc-body"),tag=mk("div","oc-tag"),mark=mk("b","oc-mark","✓");
  root.style.setProperty("--ac",AV.color(r.av,r.name));
  root.append(light,mk("i","oc-shadow"),body,tag,mark);crew.append(root);
  setTimeout(()=>root.classList.remove("enter"),reduce?0:900);
  return people[r.pid]={root,body,tag,mark,fresh:true};
}
/* ---------- what is happening, game by game ----------
   Returns null (nobody on stage) or {mode, who, order, num, pose, whoPose, ok(pid), txt(pid), out:[pids], team(pid), label, zone:[from,to] in % of the width, up(pid) 0 to 1} */
const cnt=(H,f)=>H.roster.filter(r=>f(r.pid)).length+" of "+H.roster.length;
const order=H=>H.order&&H.order.length===H.roster.length?H.order:null;
const speak=(H,g,o)=>Object.assign({mode:"line",who:g&&(g.k==="turn"||g.k==="ask")?g.who:null,order:order(H),num:!!order(H)&&!!H.clock&&H.clock.seq.some(s=>s.k==="turn"),pose:"listen",whoPose:"talk",ok:id=>H.rv[id],label:"Ready to vote: "+cnt(H,id=>H.rv[id])},o);
const ballot=(H,o)=>Object.assign({mode:"line",order:order(H),pose:"think",ok:id=>H.votes[id],label:"Votes in: "+cnt(H,id=>H.votes[id])},o);
const cards=(H,o)=>Object.assign({mode:"line",pose:"peek",ok:id=>H.ready[id],label:"Seen their card: "+cnt(H,id=>H.ready[id])},o);
const SCENES={
  flaugin:(H,g)=>H.phase==="cards"?cards(H):H.phase==="clues"?speak(H,g,{num:true}):H.phase==="vote"?ballot(H):H.phase==="guess"?{mode:"line",order:order(H),who:H.voted,pose:"point",whoPose:"shock"}:null,
  copycat:(H,g)=>H.phase==="cards"?cards(H):H.phase==="talk"?speak(H,g):H.phase==="vote"?ballot(H):null,
  glitch:(H,g)=>{
    if(H.phase==="cards")return cards(H,{pose:"sleuth",label:"Read their file: "+cnt(H,id=>H.ready[id])});
    if(H.phase==="talk"&&g&&g.k==="ask"){const c=H.checks[H.clock.i]||{},v=Object.values(c);return {mode:"seat",who:g.who,whoPose:v.some(x=>!x)?"gulp":"bust",pose:"listen",ok:id=>id in c,salt:"q"+H.clock.i}}
    return H.phase==="talk"?speak(H,g,{pose:"sleuth",num:false}):H.phase==="vote"?ballot(H,{lineup:true,pose:"side"}):null},
  agenda:(H,g)=>H.phase==="cards"?cards(H,{ok:id=>H.first[id]!=null,label:"First picks in: "+cnt(H,id=>H.first[id]!=null)}):H.phase==="talk"?speak(H,g,H.clock&&g&&g.k==="turn"?{}:{num:false}):H.phase==="final"?ballot(H,{ok:id=>H.final[id]!=null,label:"Votes in: "+cnt(H,id=>H.final[id]!=null)}):null,
  rules:H=>{if(H.phase!=="play")return null;const l=H.log[H.log.length-1],r=l&&H.roster.find(x=>x.name===l.name);return {mode:"line",who:r&&r.pid,pose:"listen",whoPose:l&&l.ok?"win":"shock",gap:32,ok:id=>H.solved.includes(id),label:"Cracked the rule: "+H.solved.length+" of "+H.roster.length,salt:"g"+H.log.length}},
  taboo:H=>{const x=H.ext,t=x&&x.turn;if(!t||H.phase==="result")return null;const A=x.teams.A,B=x.teams.B,got=(t.log||[]).filter(l=>l.k==="got").length;
    return {mode:"line",order:A.concat(B),split:A.length,team:id=>A.includes(id)?"red":"green",who:t.giver,pose:H.phase==="turnEnd"?null:"listen",poseOf:id=>got&&x.teams[t.team].includes(id)?"win":"think",whoPose:H.phase==="turnEnd"?(got?"win":"lose"):"talk",label:null}},
  wave:H=>{const x=H.ext,t=x&&x.turn;if(!t||!/clue|guess|reveal/.test(H.phase))return null;const pts=t.rp||{};
    return {mode:"line",who:t.psychic,pose:H.phase==="reveal"?null:H.phase==="guess"?"peek":"listen",poseOf:id=>(pts[id]||0)>2?"win":pts[id]?"listen":"lose",whoPose:"sit",centre:true,gap:56,ok:H.phase==="guess"?id=>t.guesses[id]!=null:null,txt:H.phase==="reveal"?id=>pts[id]?"+"+pts[id]:"":null,label:null}},
  mafia:H=>{const x=H.ext;if(!x||H.phase==="result")return null;const out=H.roster.map(r=>r.pid).filter(id=>!x.alive.includes(id)),o={mode:"line",out,pose:"listen"},n=x.alive.length;
    if(H.phase==="roles")return Object.assign(o,{pose:"peek",ok:id=>x.ready[id],label:"Seen their role: "+Object.keys(x.ready).length+" of "+H.roster.length});
    if(H.phase==="night")return {mode:"blinds",out,pose:"side",label:null};
    if(H.phase==="dawn")return Object.assign(o,{who:x.lastOut||null,whoPose:"lose",pose:x.lastOut?"shock":"win"});
    if(H.phase==="day")return Object.assign(o,{ok:id=>(x.rv||{})[id],label:"Ready to vote: "+Object.keys(x.rv||{}).length+" of "+n});
    if(H.phase==="vote")return Object.assign(o,{pose:"think",ok:id=>id in x.votes,label:"Votes in: "+Object.keys(x.votes).length+" of "+n});
    return Object.assign(o,{who:x.voted||null,whoPose:"shock",pose:x.voted?"point":"think"})},
  escape:H=>{const x=H.ext;if(!x||H.phase==="result")return null;    return {mode:"backs",pose:"back",ok:x.last?id=>(x.hold instanceof Set?x.hold.has(id):Array.isArray(x.hold)?x.hold.includes(id):!!(x.hold||{})[id]):null}},
  spades:H=>{const x=H.ext;if(!x||!/bid|play/.test(H.phase))return null;return {mode:"table",order:x.seats,who:x.seats[x.pause&&x.last?x.last.winner:x.turn],whoPose:x.pause?"win":null}},
  uno:H=>{const x=H.ext;if(!x||H.phase!=="play")return null;const c=id=>x.hands&&x.hands[id]?x.hands[id].length:0;return {mode:"line",order:x.order,who:x.order[x.turn],pose:"listen",out:Object.keys(x.out||{}),whoPose:x.pending||x.ask?"shock":"think",txt:GN_PLUGINS.uno.tag,hot:id=>!x.mode&&c(id)===1}},
  floor:H=>{const x=H.ext;if(!x)return null;const live=Object.keys(x.cat).filter(id=>x.cells.includes(id)),out=H.roster.map(r=>r.pid).filter(id=>!live.includes(id));
    if(H.phase==="floor")return {mode:"line",out,who:x.challenger,whoPose:"power",pose:"listen"};
    if(H.phase==="duel"&&x.duel)return {mode:"versus",pair:[x.duel.a,x.duel.b],who:x.duel.active,pose:"guard",whoPose:"think"};
    if(H.phase==="duelEnd"&&x.last)return {mode:"line",out,who:x.last.winner,whoPose:"win",pose:"listen"};return null},
  sort:H=>{const x=H.ext;if(x&&x.mode==="cards"&&/sort|wing/.test(H.phase))return {mode:"line",pose:H.phase==="wing"?"lose":"think",txt:id=>H.phase==="sort"&&x.put[id]?x.put[id]+" put away":"",label:null,salt:"c"+x.idx+H.phase};
    if(!x||!x.words||!/sort|wing|door/.test(H.phase))return null;const n=id=>x.words.filter(o=>o.at===-1&&o.by.includes(id)).length;
    if(H.phase==="wing"){const d=x.done[x.done.length-1];return {mode:"line",pose:d.ok?"win":"lose",label:null,salt:"w"+x.idx}}
    if(H.phase==="door")return {mode:"line",pose:"think",ok:id=>x.votes[id]!=null,label:null};
    return {mode:"line",pose:x.twist==="steal"?"guard":"think",ok:id=>!n(id),txt:id=>n(id)?n(id)+(n(id)===1?" word":" words"):"",label:null,salt:"s"+x.idx}},
  ladder:H=>{const x=H.ext;if(!x||!/climb|reveal/.test(H.phase))return null;
    const uid=id=>Object.keys(x.units).find(u=>u===id||(x.units[u].members||x.units[u].pids||[]).includes(id)),U=id=>x.units[uid(id)];
    const near=u=>{if(!u)return 0;if(u.doneAt)return 1;const w=u.ladder[u.ladder.length-1];return [...x.goal].filter((c,i)=>c===w[i]).length/x.goal.length*.85};
    return {mode:"climb",pose:"listen",up:id=>near(U(id)),poseOf:id=>U(id)&&U(id).doneAt?"win":near(U(id))>.4?"run":"think",ok:id=>U(id)&&U(id).doneAt,txt:id=>{const u=U(id),n=u?u.ladder.length-1:0;return n+(n===1?" step":" steps")}}}
};
/* ---------- the scenery each scene needs ---------- */
const SETS={
  seat:'<div class="oc-mirror"></div><div class="oc-lamp"><i></i><b></b></div><div class="oc-desk"></div>',
  blinds:'<div class="oc-blinds"></div>',
  climb:"",table:"",line:"",versus:"",backs:""
};
function ensure(){if(box)return;box=mk("div");box.id="cast";box.setAttribute("aria-hidden","true");set=mk("div","oc-set");crew=mk("div","oc-crew");box.append(set,crew);const w=document.getElementById("world");w?w.after(box):document.body.prepend(box)}
function clear(){document.body.classList.remove("staged");delete document.body.dataset.stage;mode=null;sceneKey="";if(box){crew.textContent="";set.textContent="";box.removeAttribute("class")}people={}}
const wide=()=>window.innerWidth>=860;
function update(H,seg){
  let s=null;try{s=H&&H.phase!=="lobby"&&wide()&&AV&&SCENES[H.game]?SCENES[H.game](H,seg):null}catch(e){console.warn("cast",e)}
  if(!s)return clear();
  ensure();document.body.classList.add("staged");document.body.dataset.stage=s.mode;
  const key=H.game+"|"+s.mode;if(key!==sceneKey){sceneKey=key;crew.textContent="";people={};set.innerHTML=SETS[s.mode]||""}
  mode=s.mode;box.className="m-"+mode+(s.lineup?" lineup":"")+(s.who?" lit":"")+(H.roster.length>6?" many":"");
  const by={};H.roster.forEach(r=>by[r.pid]=r);
  let ids=(s.order||H.roster.map(r=>r.pid)).filter(id=>by[id]);H.roster.forEach(r=>{if(!ids.includes(r.pid))ids.push(r.pid)});
  if(s.pair)ids=s.pair.filter(id=>by[id]);
  Object.keys(people).forEach(id=>{if(!ids.includes(id)){people[id].root.remove();delete people[id]}});
  const n=ids.length,at=ids.indexOf(s.who),salt=s.salt||H.phase+H.round;
  box.style.setProperty("--n",Math.min(n,11));
  ids.forEach((id,i)=>{
    const r=by[id],p=person(r),me=id===s.who,out=(s.out||[]).includes(id);let x=50,sc=1,y=0,z=10,dir=0,rear=false,pose=me&&s.whoPose||s.poseOf&&!s.pose&&s.poseOf(id)||s.pose||"listen";
    if(mode==="line"){
      const per=n>11?Math.ceil(n/Math.ceil(n/11)):n,row=Math.floor(i/per),inRow=Math.min(per,n-row*per),k=i%per,span=Math.min(88,inRow*17+8);
      x=50-span/2+span*(k+.5)/inRow+(row%2?span/inRow*(me?0:.5)*.8:0);if(s.split&&n<=11)x+=i<s.split?-3:3;const big=n>22?.8:1;y=row*14*big;sc=(1-row*.12)*big;z=20-row*5;rear=row>0;
      if(at>=0&&!me&&Math.floor(at/per)===row){dir=i<at?1:-1;x-=dir*Math.min(2.2,18/inRow)}
      if(s.gap){const o=s.centre?ids.filter(q=>q!==s.who):ids,j=o.indexOf(id),L=Math.ceil(o.length/2),left=j<L,m=left?L:o.length-L,q=left?j:j-L,w=47-s.gap/2,wd=Math.min(m,m>10?5:m>6?4:3),rw=Math.floor(q/wd),c=q%wd,mm=Math.min(wd,m-rw*wd);
        y=rw*15;z=20-rw*4;rear=rw>0;sc=Math.min(1,w/wd/8.5)*(1-rw*.1);x=(left?2:98-w)+w*(c+.5+(rw%2&&mm===wd?.25:0))/Math.max(mm,rw?wd:mm);dir=left?1:-1;if(me&&s.centre){x=50;y=3;sc=.62}}
      if(!dir&&!me)dir=x<50?1:-1;
      if(me){sc*=s.centre?1:1.2;z=30}
    }else if(mode==="seat"){
      if(me){x=50;sc=1;z=30}else{const o=ids.filter(q=>q!==s.who),k=o.indexOf(id);x=50-Math.min(46,o.length*8)/2+Math.min(46,o.length*8)*(k+.5)/o.length;z=5;pose="listen"}
    }else if(mode==="blinds"){x=8+84*(i+.5)/n;dir=i%2?1:-1;y=(i%3)*2}
    else if(mode==="backs"){const side=i%2?1:-1,k=Math.floor(i/2),half=Math.ceil(n/2);x=50+side*(47-k*Math.min(11,26/half));z=30-k;sc=1-k*.09;y=-k*1}
    else if(mode==="table"){const q=[[50,"back"],[13,"side"],[50,"sit"],[87,"side"]][i]||[50,"listen"];x=q[0];pose=me&&s.whoPose&&i!==0?s.whoPose:q[1];dir=i===1?1:i===3?-1:0;p.root.dataset.seat=i}
    else if(mode==="versus"){x=i?88:12;dir=i?-1:1;sc=me?1.08:.96;pose=me?s.whoPose:s.pose}
    else if(mode==="climb"){x=52+45*(i+.5)/n;y=(s.up(id)||0)*34;pose=s.poseOf(id)}
    if(out)pose="listen";
    const st=p.root.style,fresh=p.fresh;p.fresh=false;
    /* The family walks on from the nearest side, walks to a new place, and runs when it is far; everybody else pops up. */
    const was=p.x,far=was==null?0:x-was;p.x=x;
    if((fresh||Math.abs(far)>8)&&!reduce&&mode==="line"&&!out&&AV.isFamily(AV.norm(r.av,r.name))){
      const from=fresh?(x<50?x-64:x+64):was,run=!fresh&&Math.abs(far)>34,len=fresh?1500:Math.max(420,Math.abs(far)*(run?13:24)),av=AV.norm(r.av,r.name);
      clearTimeout(p.walk);if(p.strip)p.strip.remove();
      const w=p.strip=mk("i",run?"av-run":"av-walk");w.style.backgroundImage=`url("${AV.src(av,(run?"run-r run-l":"walk walk-l").split(" ")[x>from?0:1],true)}")`;w.style.height=100*(run?AV.cell(av,"run"):AV.tall(av))+"%";
      p.root.classList.remove("enter","walking");p.root.append(w);p.walk=setTimeout(()=>{p.walk=0;w.remove();p.root.classList.remove("walking");st.removeProperty("--t")},len);
      st.setProperty("--wf",1);  /* Dot drew the walk and the run in both directions */
      if(fresh){st.setProperty("--t","0ms");st.setProperty("--x",from+"%");st.setProperty("--s",sc.toFixed(3));st.setProperty("--y",y.toFixed(1)+"vh")}
      p.root.classList.add("walking");void p.root.offsetWidth;st.setProperty("--t",len+"ms");
    }
    st.setProperty("--x",x.toFixed(2)+"%");st.setProperty("--s",sc.toFixed(3));st.setProperty("--y",y.toFixed(1)+"vh");st.zIndex=z;
    const ok=!!(s.ok&&!out&&s.ok(id)),hot=!!(s.hot&&s.hot(id));
    const enter=p.root.classList.contains("enter");
    paint(p,r,pose,dir,salt);
    const g=p.root.classList.contains("guest");
    p.root.className="oc-p p-"+pose+(g?" guest":"")+(enter?" enter":"")+(me?" me":"")+(ok?" ok":"")+(out?" out":"")+(hot?" hot":"")+(rear&&!me?" rear":"")+(s.team?" t-"+s.team(id):"")+(p.walk?" walking":"");
    const t=(s.num?(i+1)+"|":"|")+r.name+"|"+(out?"out":s.txt?s.txt(id):"");
    if(p.t!==t){p.t=t;const [a,b,c]=t.split("|");p.tag.textContent="";if(a)p.tag.append(mk("i","",a));p.tag.append(mk("span","",b));if(c)p.tag.append(mk("small","",c))}
  });
  tidy(s,n);
}
/* The words on the screen, arranged around the people: the question goes up top with the headline, and the count in words
   goes on the clock, for anyone who can't see the checks from the couch. */
function tidy(s){
  const main=document.getElementById("hostMain"),side=document.getElementById("hostSide");if(!main||!side)return;
  const head=[...main.children].filter(e=>e.matches(".big-msg,.eyebrow,.sub")).pop();
  if(mode==="line")side.querySelectorAll(".tv-prompt").forEach(p=>head?head.after(p):main.prepend(p));
  if(mode==="seat")main.querySelectorAll(".evidence-panel").forEach(p=>side.append(p));
  if(s.label){const l=mk("p","oc-count",s.label),c=side.querySelector(".clock-panel");if(c)c.append(l);else if(head)head.after(l);else main.append(l)}
}
return {update,clear,mode:()=>mode};
})();
