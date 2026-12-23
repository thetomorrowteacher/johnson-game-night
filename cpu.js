/* Computer players: they fill the seats nobody took, so the whole family is always in the game.
   Each one is a real player in the room (the TV joins for it), so cards, turns and votes work the same as for a phone.
   When the person a seat belongs to logs in, the computer gets up before the next deal.

   A game plays its computer players with cpu(pid): called on the TV about once a second for each one in the round.
   It returns {type, ...data}, the same thing a phone would send with K.act, or null for "not now".
   K.cpu.soon(pid, key, a, b): true from a random moment a to b seconds after it is first asked. One key per decision.
   K.cpu.is(pid), K.cpu.say(pid, text), K.cpu.humans(ids), K.cpu.skill (0 to 1, how good they are). */
window.GN_CPU=(function(){
"use strict";
let A=null;
const EXTRA=["smooth","auntie","unc","puffs","locs","fro","cap","queen"],CAP=8;
const opt=()=>Object.assign({mode:"auto",extra:0},A.store.get("cpu",{}));
const setOpt=(k,v)=>{const o=opt();o[k]=v;A.store.set("cpu",o);seat(true);A.renderHost()};
const family=()=>A.AV.LIST.filter(a=>a.role).map(a=>a.id);
const label=av=>"CPU "+A.AV.LIST.find(a=>a.id===av).name;

/* ---------- who sits down ---------- */
/* auto: enough to start a game, or the whole family on a trip. crew: always the whole family. off: nobody but the ones you add. */
function wanted(humans){
  const o=opt(),H=A.H,trip=A.trip(),miss=family().filter(a=>!humans.some(h=>h.av===a)),free=EXTRA.filter(a=>!humans.some(h=>h.av===a));
  if(!humans.length)return [];
  const need=A.GAMES[H.game].min,out=[];
  if(o.mode!=="off"){
    if(trip||o.mode==="crew")out.push(...miss);
    while(humans.length+out.length<need){const a=miss.concat(free).find(x=>!out.includes(x));if(!a)break;out.push(a)}
  }
  for(let i=0;i<o.extra;i++){const a=(o.mode==="off"?miss.concat(free):free.concat(miss)).find(x=>!out.includes(x));if(a)out.push(a)}
  return out.slice(0,CAP);
}
const joining={};
/* Between rounds only: who is sitting where. A seat needs its place in the room once, and keeps it. */
function seat(now){
  const H=A.H;if(!H||A.mode!=="host"||!now&&H.phase!=="lobby"&&H.phase!=="result")return;
  H.cpu=H.cpu||[];const want=wanted(A.humans()),old=(H.cpuOn||[]).join();H.cpuOn=want;
  want.filter(av=>!H.cpu.some(c=>c.av===av)&&!joining[av]).forEach(av=>{joining[av]=1;
    A.api({action:"join",code:H.code,name:label(av)}).then(r=>{if(A.H!==H)return;H.cpu.push({pid:r.playerId,token:r.token,name:r.name||label(av),av,cpu:true});H.known.add(r.playerId);A.saveHost();A.broadcast();A.renderHost()})
      .catch(()=>{}).finally(()=>{setTimeout(()=>{delete joining[av]},4000)})});
  if(old!==want.join()){A.saveHost();A.broadcast();A.renderHost()}
}
/* The computer players at the table now, for phones() in app.js. */
function list(){
  const H=A.H;if(!H||!H.cpu)return [];const between=H.phase==="lobby"||H.phase==="result";
  return H.cpu.filter(c=>between?(H.cpuOn||[]).includes(c.av):H.roster.some(r=>r.pid===c.pid)).map(c=>({pid:c.pid,name:c.name,av:c.av,cpu:true}));
}
const is=pid=>!!(A.H&&A.H.cpu&&A.H.cpu.some(c=>c.pid===pid));
const humans=ids=>ids.filter(p=>!is(p));

/* ---------- thinking ---------- */
function soon(pid,key,a,b){
  const H=A.H,t=H.cpuT||(H.cpuT={}),k=H.round+"|"+pid+"|"+key;if(t[k]==null){t[k]=Date.now()+1000*(a+Math.random()*(b-a));if(Object.keys(t).length>900)H.cpuT={[k]:t[k]}}
  return Date.now()>=t[k];
}
/* once(pid,key): true the first time only */
function once(pid,key){const H=A.H,t=H.cpuD||(H.cpuD={}),k=H.round+"|"+pid+"|"+key;if(t[k])return false;t[k]=1;return true}
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* What they say goes up on the TV, since nobody can hear them. */
function say(pid,text){
  const H=A.H;if(!H||!text)return;const l=H.cpuSaid||(H.cpuSaid=[]);l.push({pid,text,at:Date.now(),k:H.round+"|"+H.game});if(l.length>12)l.shift();A.FX.play("pop");
  let box=document.getElementById("cpuSay");if(!box){box=A.el("div",{id:"cpuSay","aria-live":"polite"});document.body.append(box)}
  const c=A.cast(pid),b=A.el("div",{class:"cpu-say"},A.AV.el(c.av,"talk","md",c.name),A.el("p",null,A.el("b",{text:c.name}),A.el("span",{text})));box.append(b);while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>{b.classList.add("out");setTimeout(()=>b.remove(),400)},Math.max(6000,text.length*95));
}
/* Everything the computer players said this round, for the side of the TV. */
function log(){
  const H=A.H,l=(H&&H.cpuSaid||[]).filter(x=>x.k===H.round+"|"+H.game);if(!l.length)return null;
  return A.el("div",{class:"panel cpu-log"},A.el("h3",{text:"What the computer players said"}),A.el("ul",null,...l.map(x=>A.el("li",null,A.el("b",{text:A.nameOf(x.pid)+": "}),A.el("span",{text:x.text})))));
}

/* ---------- the games in app.js ---------- */
/* A vote: they notice some things, they follow the room some of the time, and sometimes they are just wrong. */
function suspect(pid,ids,odd,votes){
  const o=ids.filter(x=>x!==pid),seen=Object.entries(votes).filter(([v,t])=>!is(v)&&t!==pid).map(x=>x[1]),r=Math.random(),real=odd.filter(x=>x!==pid);
  if(odd.includes(pid)){const f=seen.filter(x=>!odd.includes(x));return pick(f.length&&r<.6?f:o.filter(x=>!odd.includes(x)).length?o.filter(x=>!odd.includes(x)):o)}
  return r<.38&&real.length?pick(real):r<.72&&seen.length?pick(seen):pick(o);
}
const people=()=>humans(A.H.roster.map(r=>r.pid));
/* They never close a phase on the people: they're ready once everybody on a phone is. */
const roomDone=f=>{const p=people().filter(x=>A.humans().some(h=>h.pid===x));return !p.length||p.every(f)};
function core(pid){
  const H=A.H,g=H.game,ph=H.phase,E=A.EV,ids=H.roster.map(r=>r.pid),me=ids.filter(is).indexOf(pid),S=H.secret||{};
  if(ph==="cards"){
    if(g==="agenda"){if(H.first[pid]==null&&soon(pid,"first",3,9)){const a=S.agendas[pid];E.pick({pid,round:H.round,kind:"first",option:a.type==="win"?a.opt:a.opt!=null&&(a.type==="not"||a.type==="zero")?pick([0,1,2,3].filter(i=>i!==a.opt)):A.rnd(4)})}return}
    if(!H.ready[pid]&&soon(pid,"ready",2,6))E.ready({pid,round:H.round});return;
  }
  if(ph==="clues"||ph==="talk"){
    const s=A.seg(),turn=s&&(s.k==="turn"||s.k==="ask")?s:null;
    if(turn&&turn.k==="ask")return ask(pid,s,E);
    if(turn){if(turn.who===pid&&soon(pid,"turn"+H.clock.i,1.2,2.6)){if(once(pid,"line"))speak(pid);if(soon(pid,"done"+H.clock.i,4,6))E.skip({pid,i:H.clock.i})}return}
    if(s&&s.k==="count")return;
    if(soon(pid,"talk",3+me*6,6+me*7)&&once(pid,"line"))speak(pid);
    if(g==="agenda"&&soon(pid,"lean",8,20)&&H.lean[pid]==null)E.lean({pid,round:H.round,o:want(pid)});
    if(!H.rv[pid]&&soon(pid,"rv",9,16)&&roomDone(p=>H.rv[p]))E.voteready({pid,round:H.round});
    return;
  }
  if(ph==="vote"){
    if(H.votes[pid]||!(soon(pid,"v"+H.voteRound,5,16)&&(Object.keys(H.votes).some(v=>!is(v))||soon(pid,"w"+H.voteRound,14,22))))return;
    const card=(H.cpuCard||{})[pid],odd=g==="flaugin"?(card&&card.isFib?[pid]:[]):S.odd||[];
    let t=suspect(pid,ids,odd,H.votes);
    if(g==="flaugin"&&!odd.length){const off=(H.cpuClue||[]).filter(c=>c.pid!==pid&&!c.fit),seen=Object.entries(H.votes).filter(([v,x])=>!is(v)&&x!==pid).map(x=>x[1]);t=off.length&&Math.random()<.55?pick(off).pid:seen.length&&Math.random()<.5?pick(seen):pick(ids.filter(x=>x!==pid))}
    if(g==="flaugin"&&card&&card.isClown&&once(pid,"clown"))say(pid,"Okay, fine. Maybe it WAS me. Maybe.");
    return E.vote({pid,r:H.voteRound,target:t});
  }
  if(ph==="final"&&H.final[pid]==null&&soon(pid,"f"+H.voteRound,4,14))return E.pick({pid,round:H.round,kind:"final",r:H.voteRound,option:want(pid)});
  if(ph==="guess"&&g==="flaugin"&&H.voted===pid&&!H.showWord&&soon(pid,"guess",3,4)){
    if(once(pid,"steal")){const w=A.pack(),hit=Math.random()<.3;H.cpuHit=hit;say(pid,"Is it… "+(hit?H.word:pick(w.words.filter(x=>x!==H.word)))+"?")}
    if(soon(pid,"guessed",4,5)&&once(pid,"end"))A.finishGuess(H.cpuHit);return;
  }
  if(ph==="play"&&g==="rules")return rules(pid,E);
}
/* What a computer player votes for in Secret Agenda: whatever makes its own agenda come true. */
function want(pid){
  const H=A.H,a=H.secret.agendas[pid],n=A.lean(),top=n.indexOf(Math.max(...n)),f=H.first[pid]||0;
  if(a.type==="win")return a.opt;if(a.type==="match")return H.final[a.target]!=null?H.final[a.target]:H.lean[a.target]!=null?H.lean[a.target]:H.first[a.target]!=null?H.first[a.target]:f;
  if(a.type==="not"||a.type==="zero")return top!==a.opt&&n[top]?top:f!==a.opt?f:(a.opt+1)%4;
  if(a.type==="pop"){const c=[0,0,0,0];Object.values(H.first).forEach(x=>c[x]++);const t=c.indexOf(Math.max(...c));return f!==t?f:(t+1)%4}
  return f;
}
const SAYS={
  win:o=>[o+". Say it with me.","I ran the numbers. "+o+".",o+", or I'm going back in my box.","Everybody happy with "+o+"? Good."],
  not:o=>["Anything but "+o+".","I have a bad feeling about "+o+".",o+"? With this family?"],
  zero:o=>["Nobody's really picking "+o+", right?","Let's just take "+o+" off the table."],
  other:()=>["I could change my mind. Could you?","What does everybody else think?","I'm with whoever makes the best point.","First picks are usually wrong. That's just math."]
};
function speak(pid){
  const H=A.H,g=H.game,S=H.secret||{};
  if(g==="agenda"){const a=S.agendas[pid],o=H.meta.options[a.opt];return say(pid,pick((SAYS[a.type]||SAYS.other)(o)))}
  if(g==="copycat"){const l=(S.odd.includes(pid)?S.copyLines:S.crowdLines)||[],used=H.cpuUsed||(H.cpuUsed=[]);const k=l.filter(x=>!used.includes(x)),t=pick(k.length?k:l.length?l:["I have thoughts. I'm keeping them short."]);used.push(t);return say(pid,t)}
  if(g==="glitch"){const c=(S.odd.includes(pid)?S.glitched:S.truth),i=A.rnd(c.length);return say(pid,"My file says "+c[i][0].toLowerCase()+": "+c[i][1]+".")}
  if(g==="flaugin")clue(pid);
}
/* Flaugin: a clue from the word's own list, or a Flauger's guess at one that could fit. */
async function clue(pid){
  const H=A.H,c=H.cpu.find(x=>x.pid===pid),round=H.round;let card;
  try{card=await A.api({action:"card",code:H.code,playerId:pid,token:c.token})}catch(e){return}
  if(A.H!==H||H.round!==round)return;(H.cpuCard||(H.cpuCard={}))[pid]=card;if(H.cpuClueR!==round){H.cpuClueR=round;H.cpuClue=[]}
  const C=window.GN_CLUES||{},words=A.pack().words,from=card.isFib?pick(words):card.word,l=(C[from]||[]).filter(x=>!H.cpuClue.some(q=>q.t===x)),t=pick(l.length?l:["Classic","Everyday","Familiar"]);
  H.cpuClue.push({pid,t,fit:!card.isFib});say(pid,t+".");
}
/* Tweakin: on the hot seat they read what their own file says. When somebody else talks they go with what the room hears. */
function ask(pid,s,E){
  const H=A.H,S=H.secret,i=H.clock.i,file=p=>(S.odd.includes(p)?S.glitched:S.truth)[s.fact];
  if(s.who===pid){if(soon(pid,"ask"+i,1,2.4)&&once(pid,"ask"+i))say(pid,file(pid)[1]+".");return}
  const c=H.checks[i]||{};if(pid in c)return;let ok=null;
  if(is(s.who)){if(soon(s.who,"ask"+i,1,2.4)&&soon(pid,"chk"+i,2.6,5))ok=file(s.who)[1]===file(pid)[1]}
  else{const h=Object.entries(c).filter(([p])=>!is(p)).map(x=>x[1]),others=people().filter(p=>p!==s.who).length;
    if(h.length&&h.length>=Math.ceil(others/2))ok=h.filter(Boolean).length*2>=h.length;else if(!others&&soon(pid,"chk"+i,6,9))ok=true}
  if(ok!=null)E.check({pid,i,round:H.round,ok});
}
/* RuleBreakers: send words, cross out the rules that can't be it. They leave the people time to crack it first. */
const WORDS="apple cat bubble tiger orange banana dog tree happy sad elephant mouse frog horse kite rocket pizza lemon window table water cookie train moon sister purple jazz ship river candy level noon rhythm summer guitar yellow ocean island queen dance bread mango turtle kick night eagle igloo umbrella unicorn zebra party puppy sky fly echo treat area civic radar".split(" ");
function rules(pid,E){
  const H=A.H,num=H.meta.kind==="number";if(H.solved.includes(pid)||(H.guesses[pid]||0)>=(H.maxGuesses||2))return;
  const pool=A.rulePool(H.meta.kind),left=H.meta.options.map((t,i)=>[i,pool.find(r=>r.text===t)]).filter(([i,r])=>!(H.cpuNo||{})[H.round+"|"+i]&&(!r||H.log.every(l=>A.testEntry(r,H.meta.kind,l.entry)===l.ok)));
  const mine=H.log.filter(l=>l.pid===pid).length;
  if(left.length&&(soon(pid,"rg",45,80)&&left.length<3||soon(pid,"rh",95,150))&&soon(pid,"rg"+(H.guesses[pid]||0),2,30)){const c=pick(left)[0];E.guess({pid,round:H.round,choice:c});if(c!==H.secret.answer)(H.cpuNo||(H.cpuNo={}))[H.round+"|"+c]=1;return}
  if(mine<7&&soon(pid,"try"+mine,mine?7:4,mine?15:9))E.try({pid,round:H.round,entry:num?String(pick([3,7,9,10,12,15,17,20,22,28,33,37,42,50,55,64,70,77,82,91,100,125,300])):pick(WORDS)});
}

/* ---------- the clock ---------- */
let last=0;
function tick(){
  const H=A.H,now=Date.now();if(!H||A.mode!=="host"||now-last<900)return;last=now;
  if(H.phase==="lobby"||H.phase==="result")return seat();
  if(A.busy())return;const g=A.PLUG[H.game];
  H.roster.filter(r=>r.cpu).forEach(r=>{if(A.H!==H||H.roster.every(x=>x.pid!==r.pid))return;
    try{if(!g)return core(r.pid);const a=g.cpu&&g.cpu(r.pid);if(a&&g.onAct)g.onAct(Object.assign({},a,{pid:r.pid,game:H.game,round:H.round}))}
    catch(e){if(window.console)console.error("cpu",H.game,e)}});
}
/* ---------- the row in the lobby ---------- */
function row(){
  const o=opt(),n=A.humans().length,el=A.el,seg=el("div",{class:"seg cpu-seg",role:"group","aria-label":"Empty seats"},...[["auto","Fill what's needed"],["crew","Fill the whole crew"],["off","Leave empty"]].map(([k,t])=>el("button",{type:"button","aria-pressed":String(o.mode===k),text:t,onclick:()=>setOpt("mode",k)})));
  const less=el("button",{class:"btn-chalk btn-small",type:"button",text:"One less",onclick:()=>setOpt("extra",Math.max(0,o.extra-1))}),more=el("button",{class:"btn-chalk btn-small",type:"button",text:"Add a computer player",onclick:()=>setOpt("extra",Math.min(6,o.extra+1))});less.disabled=!o.extra;more.disabled=!n||o.extra>5;
  return el("div",{class:"cpu-row"},A.trip()?null:el("b",{text:"Empty seats"}),A.trip()?null:seg,el("div",{class:"row"},more,o.extra?less:null));
}
return {init(a){A=a},list,seat,tick,is,humans,soon,once,say,log,row,pick,skill:.6,on:()=>opt().mode!=="off",label,opt};
})();
