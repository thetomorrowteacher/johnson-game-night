/* Dungeons & Johnsons (id "dnd"): the whole family plays one adventure together.
   The TV tells the story and shows the 3D battle. Every phone is one hero: vote on the plan, roll the d20, pick a move.
   Adventures live in games/dnd-stories.js. Nobody sits out: a hero who is down keeps rolling to get back up. */
(function(){
"use strict";
const ID="dnd",D=window.GN_DND;
const CLASSES={
  warrior:{name:"Warrior",line:"Biggest muscles, thickest armor",hp:24,ac:15,sk:{STR:3,DEX:1,CHA:1},hit:5,dmg:[1,8,3],sp:"Mighty Swing",spLine:"Hit every foe",shot:null},
  bard:{name:"Bard",line:"Talks and sings the way out",hp:18,ac:13,sk:{CHA:3,DEX:1,INT:1},hit:5,dmg:[1,6,2],sp:"Hype Song",spLine:"Everybody heals a little and swings with advantage",shot:"#f6c21c"},
  cleric:{name:"Cleric",line:"Keeps the family standing",hp:20,ac:14,sk:{WIS:3,CHA:1,STR:1},hit:5,dmg:[1,6,2],sp:"Healing Prayer",spLine:"Heal everybody and lift up the fallen",shot:null},
  wizard:{name:"Wizard",line:"Smart, squishy, explosive",hp:16,ac:12,sk:{INT:3,WIS:1},hit:5,dmg:[1,8,3],sp:"Fireball",spLine:"Burn every foe, even on a miss",shot:"#ff7a2a"},
  rogue:{name:"Rogue",line:"Quick hands, bigger crits",hp:18,ac:14,sk:{DEX:3,CHA:1,INT:1},hit:5,dmg:[1,6,3],sp:"Sneak Attack",spLine:"One huge hit",shot:null,crit:18},
  ranger:{name:"Ranger",line:"Never misses the trail",hp:20,ac:14,sk:{DEX:2,WIS:2,STR:1},hit:5,dmg:[1,8,2],sp:"Twin Arrows",spLine:"Shoot two foes",shot:"#8ee07e"}
};
const CK=Object.keys(CLASSES);
const QUESTS={
  kills:["Finish off 2 foes",h=>h.st.kills>=2],
  help:["Help or heal somebody 2 times",h=>h.st.help>=2],
  nat:["Roll a natural 20",h=>h.st.nat>=1],
  tank:["Defend in 2 different rounds",h=>h.st.def>=2],
  safe:["Never get knocked down",h=>!h.st.downs],
  voice:["Vote for the winning plan 3 times",h=>h.st.votes>=3],
  passer:["Pass 3 skill rolls",h=>h.st.pass>=3]
};
const QK=Object.keys(QUESTS);
/* stories without a drawing of their own borrow a painted world (places.js) */
window.GN_PLANET_PLACES=Object.assign(window.GN_PLANET_PLACES||{},Object.fromEntries(Object.keys(D.STORIES).filter(k=>D.STORIES[k].place).map(k=>[k,D.STORIES[k].place])));
let K=null;
const X=()=>K.H&&K.H.ext;
const d=n=>1+K.rnd(n);
const dice=a=>{let t=a[2]||0;for(let i=0;i<a[0];i++)t+=d(a[1]);return t};
const alive=x=>x.foes.filter(f=>f.hp>0);
const list=x=>x.order.map(id=>x.heroes[id]);
const up=x=>list(x).filter(h=>h.hp>0);
const cat=(m,c)=>window.GN_AV?GN_AV.el("sahab",m,c):K.el("span");
const node=x=>D.STORIES[x.story].nodes[x.at];
const nm=h=>h.name;

/* ---------- rules ---------- */
function newHero(pid,name,cls){const c=CLASSES[cls];return {pid,name,cls,hp:c.hp,max:c.hp,ac:c.ac,plus:0,spMax:2,sp:2,pot:1,st:{kills:0,help:0,nat:0,def:0,downs:0,votes:0,pass:0,dmg:0}}}
function newGame(story,players,diff){return {story,diff,at:D.STORIES[story].start,step:1,heroes:{},order:players.map(p=>p.pid),names:Object.fromEntries(players.map(p=>[p.pid,p.name])),
  gold:0,clues:0,edge:0,ambush:0,weak:0,foes:[],round:0,fight:0,in:{},votes:{},rolls:{},line:"",saved:false,mercy:false,won:null,ending:null}}
function startFight(x){
  const n=x.order.length,N=node(x);x.fight++;x.round=0;x.foes=[];x.mercy=false;
  N.foes.forEach(([k,per,lo,hi])=>{
    const f=D.FOES[k],boss=!!f.boss;const want=boss?1:Math.max(lo,Math.round(n*per)),count=Math.min(hi,want);
    const total=(boss?n:Math.max(want,n*per))*f.hp*(1+x.diff)/2;const each=Math.max(4,Math.round(total/count));
    for(let i=0;i<count;i++){const hp=x.weak?Math.round(each*x.weak):each;
      x.foes.push({id:"f"+x.fight+"_"+i,k,name:count>1?f.name+" "+(i+1):f.name,hp,max:each,boss,swings:boss?Math.max(1,Math.ceil(n*.55)):Math.max(1,Math.round(want/count))})}
  });
  list(x).forEach(h=>{h.sp=h.spMax;h.def=0});
}
/* Bigger families bring more healing and more swings, so the foes hit harder too. */
const heat=x=>(HEAT[0]+HEAT[1]*Math.log2(x.order.length))*(1+(x.diff-1)*.8);
const HEAT=[.7,.5];
/* Which round is it, and is the boss winding up? */
const winding=x=>x.foes.some(f=>f.boss&&f.hp>0)&&x.round%3===0;
function applyFx(x,fx){
  const out=[];if(!fx)return out;
  if(fx.hp){list(x).forEach(h=>{h.hp=Math.max(1,h.hp-fx.hp)});out.push(["bad","Everybody loses "+fx.hp+" HP"])}
  if(fx.heal){list(x).forEach(h=>{h.hp=Math.min(h.max,h.hp+fx.heal)});out.push(["good","Everybody heals "+fx.heal])}
  if(fx.potion){list(x).forEach(h=>h.pot+=fx.potion);out.push(["good","+1 potion each"])}
  if(fx.gold){x.gold+=fx.gold;out.push(["good","+"+fx.gold+" gold"])}
  if(fx.edge){x.edge=1;out.push(["good","You get the jump on the next fight"])}
  if(fx.ambush){x.ambush=1;out.push(["bad","The next foes go first"])}
  if(fx.weak){x.weak=fx.weak;out.push(["good","The boss starts out weaker"])}
  if(fx.clue){x.clues++;out.push(["clue","You learned something about the boss"])}
  return out;
}
/* One round of battle. Returns what happened, in order, with HP after each step, so the TV can play it back. */
function resolve(x,acts){
  const ev=[];const say=(k,o)=>{ev.push(Object.assign({k},o))};
  const dmgFoe=(h,f,n)=>{const was=f.hp;f.hp=Math.max(0,f.hp-n);h.st.dmg+=was-f.hp;if(was>0&&!f.hp)h.st.kills++;return f.hp};
  const heal=(h,by,n)=>{const w=h.hp;h.hp=Math.min(h.max,h.hp+n);if(h!==by&&h.hp>w)by.st.help++;return h.hp};
  let hype=x.edge&&x.round===1?1:0;
  const swing=(h,f,o)=>{
    o=o||{};const c=CLASSES[h.cls];if(!f)return;const adv=o.adv||hype;let r=d(20);if(adv)r=Math.max(r,d(20));if(r===20)h.st.nat++;
    const crit=r>=(c.crit||20),hit=crit||(r!==1&&r+c.hit>=D.FOES[f.k].ac);let n=0;
    if(hit){n=dice(o.dmg||c.dmg)+h.plus;if(crit)n+=dice([o.dmg?o.dmg[0]:c.dmg[0],o.dmg?o.dmg[1]:c.dmg[1],0])}
    else if(o.half)n=Math.ceil(dice(o.dmg)/2);
    if(n)dmgFoe(h,f,n);
    say("hit",{by:h.pid,to:f.id,r,crit,miss:!hit,n,hp:f.hp/f.max,dead:f.hp<=0,shot:o.shot!==undefined?o.shot:c.shot,area:o.area||0});
  };
  const heroes=()=>{
    const go=K.shuffle(list(x));
    /* Songs and prayers first, so everybody feels them this round. */
    go.sort((a,b)=>pri(acts[a.pid],a)-pri(acts[b.pid],b));
    go.forEach(h=>{
      let a=acts[h.pid]||{a:"atk"};const c=CLASSES[h.cls];
      if(h.hp<=0){const r=d(20);if(r===20)h.st.nat++;if(r>=12){h.hp=r===20?Math.ceil(h.max/2):6;say("up",{by:h.pid,r,hp:h.hp/h.max})}else say("stay",{by:h.pid,r});return}
      if(!alive(x).length)return;
      const T=alive(x);let f=T.find(q=>q.id===a.t)||T.slice().sort((p,q)=>p.hp-q.hp)[0];
      if(a.a==="sp"&&h.sp<=0||a.a==="pot"&&h.pot<=0)a={a:"atk"};
      if(a.a==="help"){const t=x.heroes[a.t];if(!t||t.hp>0)a={a:"atk"};else{t.hp=8;h.st.help++;say("help",{by:h.pid,to:t.pid,hp:t.hp/t.max});return}}
      if(a.a==="def"){h.def=1;h.st.def++;h.hp=Math.min(h.max,h.hp+2);say("def",{by:h.pid,hp:h.hp/h.max});return}
      if(a.a==="pot"){h.pot--;const n=dice([2,4,4]);heal(h,h,n);say("heal",{by:h.pid,to:h.pid,n,hp:h.hp/h.max,potion:1});return}
      if(a.a==="sp"){
        h.sp--;say("power",{by:h.pid,name:c.sp});
        if(h.cls==="warrior")T.forEach(q=>swing(h,q,{dmg:[1,8,2],area:1}));
        else if(h.cls==="wizard")T.forEach(q=>swing(h,q,{dmg:[2,6,0],half:1,area:1}));
        else if(h.cls==="rogue")swing(h,f,{dmg:[3,6,3],adv:1});
        else if(h.cls==="ranger"){swing(h,f);const g=alive(x).find(q=>q!==f)||(f.hp>0?f:null);swing(h,g)}
        else if(h.cls==="cleric")list(x).forEach(q=>{const was=q.hp;heal(q,h,dice([1,8,3]));say(was?"heal":"help",{by:h.pid,to:q.pid,n:q.hp-was,hp:q.hp/q.max,area:1})});
        else if(h.cls==="bard"){hype=1;up(x).forEach(q=>{const was=q.hp;heal(q,h,3);say("heal",{by:h.pid,to:q.pid,n:q.hp-was,hp:q.hp/q.max,area:1})})}
        return;
      }
      swing(h,f);
    });
  };
  const foeHit=(f,h,n,o)=>{n=Math.max(1,Math.round(n*heat(x)));h.hp=Math.max(0,h.hp-n);if(!h.hp)h.st.downs++;say("foe",Object.assign({by:f.id,to:h.pid,n,hp:h.hp/h.max,down:!h.hp},o))};
  const foes=()=>{
    alive(x).forEach(f=>{
      const F=D.FOES[f.k];
      if(f.boss&&winding(x)){say("big",{by:f.id,name:F.big[0]});up(x).forEach(h=>{let n=dice([2,6,2]);if(h.def)n=Math.ceil(n/3);else if(d(20)+(CLASSES[h.cls].sk.DEX||0)>=13)n=Math.ceil(n/2);foeHit(f,h,n,{area:1})});return}
      for(let i=0;i<f.swings;i++){const T=up(x);if(!T.length)return;const h=T[K.rnd(T.length)];const r=d(20),hit=r===20||(r!==1&&r+F.hit>=h.ac+(h.def?4:0));
        if(hit)foeHit(f,h,dice(F.dmg)+(r===20?dice([F.dmg[0],F.dmg[1],0]):0),{crit:r===20});else say("foe",{by:f.id,to:h.pid,miss:1,hp:h.hp/h.max})}
    });
  };
  list(x).forEach(h=>h.def=0);
  if(x.ambush&&x.round===1){say("say",{t:"They were waiting for you!"});foes();heroes()}else{heroes();foes()}
  if(alive(x).length&&!up(x).length&&!x.saved&&x.diff<1.2){x.saved=true;list(x).forEach(h=>{h.hp=Math.ceil(h.max*.6)});say("sahab",{hp:.6})}
  x.edge=x.ambush=0;
  return ev;
}
const pri=(a,h)=>h.hp<=0?0:a&&a.a==="sp"&&(h.cls==="bard"||h.cls==="cleric")?1:a&&a.a==="def"?1:2;
function rest(x){x.weak=0;list(x).forEach(h=>{h.hp=Math.min(h.max,Math.max(h.hp,0)+Math.ceil(h.max*.5));h.sp=h.spMax;h.def=0})}
function levelUp(h,k){if(k==="hp"){h.max+=6;h.hp+=6}else if(k==="dmg")h.plus+=2;else h.spMax++;h.sp=h.spMax}
const autoLevel=h=>levelUp(h,["hp","dmg","sp"][K.rnd(3)]);

/* ---------- running the game on the TV ---------- */
const go=p=>{const x=X();x.in={};x.since=Date.now();K.setPhase(p)};
async function deal(ids){
  const c=K.cfg(ID);let story=c.story;const SK=Object.keys(D.STORIES);
  if(!D.STORIES[story]){const i=((K.H.lastDnd==null?-1:K.H.lastDnd)+1)%SK.length;K.H.lastDnd=i;story=SK[i]}
  const q=K.shuffle(QK);const cards={};ids.forEach((id,i)=>cards[id]={quest:q[i%q.length]});
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;stopPlay();
  K.H.ext=newGame(story,ids.map(id=>({pid:id,name:K.nameOf(id)})),c.diff||1);
  K.H.ext.lives=GN_TOUR.left(ID);K.H.ext.quests=Object.fromEntries(ids.map(id=>[id,cards[id].quest]));
}
const here=x=>{const on=K.phones().map(p=>p.pid).filter(id=>x.order.includes(id));return on.length?on:x.order};
const allDone=x=>here(x).every(id=>x.in[id]);
function begin(){const x=X();const cnt={};CK.forEach(k=>cnt[k]=0);Object.values(x.heroes).forEach(h=>cnt[h.cls]++);
  const pref=["warrior","cleric","rogue","wizard","bard","ranger"];
  x.order.forEach(id=>{if(!x.heroes[id]){const k=pref.slice().sort((a,b)=>cnt[a]-cnt[b])[0];cnt[k]++;x.heroes[id]=newHero(id,x.names[id],k)}});arrive()}
function arrive(){const x=X(),N=node(x);x.votes={};x.rolls={};x.out=null;if(N.t==="fight"){startFight(x);nextRound()}else go("story")}
function nextRound(){const x=X();x.round++;x.acts={};go("battle")}
function tally(x,n){const t=Array(n).fill(0);Object.values(x.votes).forEach(v=>t[v]++);return t}
function closeVote(){
  const x=X();if(K.H.phase==="mercy"){const t=tally(x,2);creditVotes(x,t[1]>=t[0]?1:0);if(t[1]>=t[0]&&t[1]>0||!t[0]){x.check=mercyOf(x);x.rolls={};go("check")}else{x.mercy=true;nextRound()}return}
  const N=node(x),t=tally(x,N.opts.length);const top=Math.max(...t);const best=t.map((v,i)=>v===top?i:-1).filter(i=>i>=0);const pick=best[K.rnd(best.length)];creditVotes(x,pick);
  if(N.t==="riddle"){finish(pick===N.ans?N.win:N.lose,pick===N.ans);return}
  x.pick=pick;x.check={skill:N.opts[pick].skill,dc:N.opts[pick].dc,label:N.opts[pick].label};x.rolls={};go("check");
}
const creditVotes=(x,p)=>Object.entries(x.votes).forEach(([id,v])=>{if(v===p&&x.heroes[id])x.heroes[id].st.votes++});
const mercyOf=x=>{const m=D.STORIES[x.story].mercy;return {skill:m.skill,dc:Math.max(5,m.dc-3*Math.min(3,x.clues)),label:m.talk,mercy:1}};
function rollFor(x,h){const r=d(20),m=CLASSES[h.cls].sk[x.check.skill]||0;const ok=r===20||(r!==1&&r+m>=x.check.dc);if(r===20)h.st.nat++;if(ok)h.st.pass++;x.rolls[h.pid]={r,m,ok}}
function closeCheck(){
  const x=X();list(x).forEach(h=>{if(!x.rolls[h.pid])rollFor(x,h)});
  const R=Object.values(x.rolls);const score=R.reduce((t,q)=>t+(q.r===20?2:q.ok?1:0),0),ok=score*2>=R.length;
  if(x.check.mercy){const m=D.STORIES[x.story].mercy;x.mercy=true;if(ok){x.ending="mercy";return end(true,m.win)}finish({text:m.lose},false);return}
  const o=node(x).opts[x.pick];finish(ok?o.win:o.lose,ok);
}
function finish(o,ok){const x=X();x.out={ok,text:o.text,fx:applyFx(x,o.fx),go:o.go||null};go("outcome")}
function leaveOutcome(){const x=X();if(!x.out)return;const g=x.out.go;if(!g)return nextRound();x.at=g;x.step++;arrive()}
function fightRound(){
  const x=X();if(K.H.phase!=="battle")return;const ev=resolve(x,x.acts||{});x.ev=ev;x.mine=summary(x,ev);go("resolve");playback(ev,afterRound);
}
function afterRound(){
  const x=X();if(K.H.phase!=="resolve")return;const N=node(x);
  if(!alive(x).length){if(N.go==="end")return end(true,D.STORIES[x.story].winText);rest(x);x.at=N.go;x.step++;x.picks={};return go("level")}
  if(!up(x).length){
    x.lives--;if(x.lives<1)return end(false,D.STORIES[x.story].loseText);
    /* everybody down costs a chance; then the whole party stands up in the same fight */
    list(x).forEach(h=>{h.hp=Math.ceil(h.max*.6);h.sp=h.spMax});
    K.playCine("act",{eyebrow:x.lives===1?"Last chance":x.lives+" chances left",title:"Get up, family!",sub:"Everybody was down. Nobody stays down.",who:K.cineCast(list(x).map(h=>h.pid)),mood:"power",cue:"danger",ms:2800});return nextRound();
  }
  const b=x.foes.find(f=>f.boss&&f.hp>0);
  if(b&&b.k!=="guardian"&&!x.mercy&&b.hp<=b.max*.35){x.votes={};return go("mercy")}
  nextRound();
}
function closeLevel(){const x=X();list(x).forEach(h=>{if(!x.in[h.pid])autoLevel(h)});arrive()}
function end(won,text){
  const x=X();x.won=won;x.text=text;const rp={};const H=list(x);
  const top=H.slice().sort((a,b)=>score(b)-score(a))[0];x.mvp=top?top.pid:null;x.quest={};
  H.forEach(h=>{const q=QUESTS[x.quests[h.pid]];x.quest[h.pid]=!!(q&&q[1](h));rp[h.pid]=(won?3:1)+(h===top?2:0)+(x.quest[h.pid]?2:0)});
  K.H.reveal={rp,won};K.addScores(rp);go("result");
}
const score=h=>h.st.dmg+h.st.help*8+h.st.pass*4;
/* What each phone says about its own turn. */
function summary(x,ev){
  const m={};const add=(id,t)=>{if(x.heroes[id]&&t)(m[id]=m[id]||[]).push(t)};const F=id=>{const f=x.foes.find(q=>q.id===id);return f?f.name:""};
  ev.forEach(e=>{
    if(e.k==="hit")add(e.by,e.miss?(e.n?`Rolled ${e.r}. Still singed ${F(e.to)} for ${e.n}.`:`Rolled ${e.r}. Missed ${F(e.to)}.`):`${e.crit?"CRITICAL! ":""}Rolled ${e.r}. ${e.n} damage to ${F(e.to)}${e.dead?". Down!":"."}`);
    else if(e.k==="up")add(e.by,`Rolled ${e.r}. You're back up!`);else if(e.k==="stay")add(e.by,`Rolled ${e.r}. You need 12 to get up.`);
    else if(e.k==="def")add(e.by,"You raised your guard.");else if(e.k==="help"){add(e.by,"You lifted up "+nm(x.heroes[e.to])+"!");if(e.to!==e.by)add(e.to,nm(x.heroes[e.by])+" lifted you up!")}
    else if(e.k==="heal"&&e.n>0&&(e.potion||e.to!==e.by))add(e.to,(e.potion?"Potion: ":nm(x.heroes[e.by])+": ")+"+"+e.n+" HP");
    else if(e.k==="foe"&&!e.miss)add(e.to,F(e.by)+" hit you for "+e.n+(e.down?". You're down!":"."));
  });return m;
}

/* ---------- playing a round back on the TV ---------- */
let S=null,noStage=false,castKey="",playId=0,skipPlay=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function stopPlay(){playId++;if(skipPlay){const f=skipPlay;skipPlay=null;f()}}
/* Steel for the ones who swing, fire for the wizard, and the boss falls loud. */
const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o));
let lastHit=0;
function heroHit(e){
  const h=X().heroes[e.by],f=X().foes.find(q=>q.id===e.to),now=Date.now(),many=e.area&&now-lastHit<90;lastHit=now;
  if(e.miss&&!e.n)return K.FX.play("swoosh");
  if(e.dead&&f&&f.boss)return rec("dragon-explosion",{vol:.65})||K.FX.play("slam");
  if(many)return;
  const c=h&&h.cls;
  if(c==="wizard")rec("dragon-fireball",{vol:.4,len:1.4,rate:1.15})||K.FX.play("pop");
  else if(c==="warrior"||c==="rogue"){rec(Math.random()<.5?"sword-slash":"sword",{vol:.5,rate:.94+Math.random()*.14})||rec("sword",{vol:.5})||K.FX.play("pop");rec("dragon-hit",{vol:.4,delay:.05})}
  else rec("dragon-hit",{vol:.6,rate:.95+Math.random()*.15})||K.FX.play("pop");
  if(e.crit){K.FX.play("solve");rec("dragon-smash",{vol:.45,delay:.06})}
}
function foeHit(e,f){
  const now=Date.now(),many=e.area&&now-lastHit<90;lastHit=now;if(e.miss){if(!many&&!(f&&f.boss)&&rec("sword-parry",{vol:.4}))return;return K.FX.play("swoosh")}if(many)return;
  if(f&&f.boss)rec("dragon-fireball",{vol:.42,len:1.5})||K.FX.play("reject");else rec("chess-punch",{vol:.7})||K.FX.play("reject");
}
async function playback(ev,done){
  const me=++playId;const x=X();let fast=false;const box={};box.p=new Promise(r=>{skipPlay=()=>{fast=true;r()}});
  const wait=ms=>fast?Promise.resolve():Promise.race([sleep(ms),box.p]);
  /* About a second a move for a family, quicker for a crowd. A round never runs much past 15 seconds. */
  const solo=ev.filter(e=>!e.area).length,unit=Math.max(240,Math.min(1150,14000/Math.max(1,solo)));
  const F=id=>x.foes.find(q=>q.id===id),H=id=>x.heroes[id];const on=S&&!noStage;
  const cap=(t,r)=>{const c=document.getElementById("rpgCap");if(c){c.replaceChildren(...[r!=null?K.el("b",{class:"d20"+(r===20?" nat":r===1?" one":""),text:String(r)}):null,K.el("span",{text:t})].filter(Boolean))}};
  await wait(500);
  for(let i=0;i<ev.length&&!fast;i++){
    const e=ev[i];if(me!==playId)return;
    const who=H(e.by)||F(e.by);const name=who?who.name:"";
    if(e.k==="power"){cap(name+": "+e.name+"!");if(on){S.aura(e.by,"#f6c21c");const [a,b]=S.at(e.by);S.focus(a,b,1300,.45)}K.cue("power","solve");await wait(unit*.8)}
    else if(e.k==="hit"){
      const land=()=>{if(!on)return;if(e.n)S.hurt(e.to,"-"+e.n,e.crit);else S.float(e.to,"miss","miss");S.setHp(e.to,e.hp);if(e.dead)S.fall(e.to)};
      cap(e.miss&&!e.n?name+" misses "+F(e.to).name:(e.crit?"CRITICAL! ":"")+name+" hits "+F(e.to).name+" for "+e.n,e.area?null:e.r);
      if(on&&!e.area)S.strike(e.by,e.to,{run:!e.shot,shot:e.shot||undefined,reach:F(e.to).boss?2.1:1.1,land});
      else if(on){if(e.shot||H(e.by).cls==="wizard"){const [a,b]=S.at(e.to);S.blast(a,b,"#ff7a2a",1.1)}land()}
      setTimeout(()=>{if(me===playId)heroHit(e)},e.area?0:Math.min(500,unit*.45));
      if(e.crit&&on){const [a,b]=S.at(e.to);S.focus(a,b,900,.4)}
      await wait(e.area?120:unit);
    }
    else if(e.k==="heal"||e.k==="def"){if(e.k==="def"||!e.area)cap(e.k==="def"?name+" gets behind the shield":name+" drinks a potion. +"+e.n);if(on){S.aura(e.to||e.by,e.k==="def"?"#8fc4ff":"#7cffb0");S.setHp(e.to||e.by,e.hp);if(e.n>0)S.float(e.to,"+"+e.n,"heal")}await wait(e.area?70:unit*.6)}
    else if(e.k==="help"||e.k==="up"){const id=e.to||e.by;cap(e.k==="up"?name+" gets back up!":name+" lifts up "+H(id).name,e.r);if(on){S.rise(id);S.setHp(id,e.hp);S.aura(id,"#7cffb0")}K.FX.play("accept");await wait(unit*.8)}
    else if(e.k==="stay"){cap(name+" needs a 12 to get up",e.r);await wait(unit*.5)}
    else if(e.k==="say"){cap(e.t);await wait(900)}
    else if(e.k==="big"){cap(name+": "+e.name+"!");K.cue("danger","reject");if(on){S.focus(S.at(e.by)[0],S.at(e.by)[1],1500,.5);S.aura(e.by,"#ff5a3c");await wait(900);S.blast(-2,0,"#ff5a3c",4.5);rec("dragon-fireball",{vol:.6,len:3})}await wait(500)}
    else if(e.k==="foe"){
      const land=()=>{if(!on)return;if(e.miss)S.float(e.to,"miss","miss");else S.hurt(e.to,"-"+e.n,e.crit);S.setHp(e.to,e.hp);if(e.down)S.fall(e.to,true)};
      if(!e.area)cap(e.miss?name+" swings at "+H(e.to).name+" and misses":name+" hits "+H(e.to).name+" for "+e.n+(e.down?". Down!":""));
      if(on&&!e.area)S.strike(e.by,e.to,{run:!F(e.by).boss,shot:F(e.by).boss?"#7cffb0":undefined,land});else land();
      setTimeout(()=>{if(me===playId)foeHit(e,F(e.by))},e.area?0:Math.min(500,unit*.45));
      await wait(e.area?110:unit*.85);
    }
    else if(e.k==="sahab"){
      if(on){S.focus(-1.5,1,2400,.5);S.aura("sahab","#f6c21c")}
      K.playCine("power",{eyebrow:"Everybody is down",title:"Sahab said get up",sub:"Sahab knocks one last potion off a high shelf. It rains on the whole family.",who:[],sahab:"point",mood:"power",ms:3800,cue:"reward"});
      await wait(3600);if(on)list(x).forEach(h=>{S.rise(h.pid);S.setHp(h.pid,h.hp/h.max)});
    }
  }
  if(me!==playId)return;skipPlay=null;await wait(fast?0:700);if(me!==playId)return;castKey=fast?"":castKey;done();
}

/* ---------- the stage ---------- */
const COLORS=["#F5C518","#C8211A","#2E9B2E","#3F8FD8","#9b4dca","#e0662a","#1f9a94","#e0559a"];
const colorOf=pid=>window.GN_AV?GN_AV.color(K.avOf(pid).av,K.avOf(pid).name):COLORS[0];
/* We look over the party's shoulders: the heroes stand left and right of the middle with their backs to us,
   whatever is coming stands across from them, in the gap. */
function spot(i,n,s){
  if(s>0){const cols=Math.min(n,5),row=Math.floor(i/cols),k=i%cols,m=Math.min(cols,n-row*cols);return [(k-(m-1)/2)*1.6,-1.7-row*1.3]}
  const side=i%2?1:-1,j=Math.floor(i/2),c=n>12?4:3,k=j%c;return [side*(1.15+k*(c>3?.8:.95)),2.15-k*.28-Math.floor(j/c)*1.15]}
let wrap=null,asked=0;
function stageBox(){
  if(!wrap)wrap=K.el("div",{class:"rpg-stage"});
  if(!S&&!noStage&&!window.GN_STAGE)noStage=true;
  if(!S&&!noStage&&!asked)asked=1,GN_STAGE.load().then(s=>{if(!s)throw new Error("no 3D here");S=s;castKey="";if(K.H&&K.H.game===ID&&K.mode==="host")K.renderHost()}).catch(()=>{noStage=true;if(K.H&&K.H.game===ID)K.renderHost()});
  return wrap;
}
function dress(x,ph){
  if(!S)return;const N=node(x);const fight=N.t==="fight"&&x.foes.length&&(ph==="battle"||ph==="resolve"||ph==="mercy"||(ph==="check"||ph==="outcome")&&x.foes.length&&x.round);
  const set=ph==="heroes"?"tavern":ph==="level"?castSet:N.set;const key=[K.H.round,ph==="heroes"?"h":ph==="level"?castKey.split("|")[1]:x.at,fight?x.fight:""].join("|");
  if(key!==castKey&&!(ph==="resolve"&&castKey)){castKey=key;if(ph!=="level"){castSet=set;S.set(set)}
    if(ph!=="heroes"&&ph!=="level"||ph==="level"&&!S.has(x.order[0])){list(x).forEach((h,i)=>addHero(x,h,i));S.add("sahab",{kind:"sahab",x:.35,z:1.9,rot:Math.PI*.9,name:"Sahab",cls:"cat"});S.view([0,fight?3.5:2.75,7.4],[0,1.15,-1.6],fight?.11:.2)}
    if(fight)x.foes.forEach((f,i)=>{if(f.hp<=0)return;const [a,b]=f.boss?[0,-2]:spot(i,x.foes.length,1);S.add(f.id,{kind:D.FOES[f.k].model||f.k,x:a,z:b,rot:0,name:f.name,cls:"foe"+(f.boss?" boss":"")})});
  }
  if(ph==="heroes")x.order.forEach((id,i)=>{const h=x.heroes[id];if(h&&(!S.has(id)||x.shown&&x.shown[id]!==h.cls)){(x.shown=x.shown||{})[id]=h.cls;addHero(x,h,i,true)}});
  if(ph==="heroes"&&!S.has("sahab"))S.add("sahab",{kind:"sahab",x:.7,z:1.1,rot:.1,name:"Sahab",cls:"cat"});
  if(ph!=="resolve"){list(x).forEach(h=>{if(!h||!S.has(h.pid))return;S.setHp(h.pid,h.hp/h.max)});x.foes.forEach(f=>{if(S.has(f.id))S.setHp(f.id,f.hp/f.max)})}
}
let castSet="tavern";
function addHero(x,h,i,front){const n=x.order.length;const cols=Math.min(10,n);const [a,b]=front?[((i%cols)-(cols-1)/2)*Math.min(1.5,8.5/cols),Math.floor(i/cols)*1.2-.4]:spot(i,n,-1);
  S.add(h.pid,{kind:h.cls,color:colorOf(h.pid),base:1,look:i,x:a,z:b,rot:front?0:Math.PI,name:h.name});if(h.hp<=0)S.fall(h.pid,true)}

/* ---------- TV screens ---------- */
function flat(x,ph){ /* no 3D on this TV: the same fight as two lists */
  const el=K.el,row=(n,f,cls)=>el("div",{class:"rf "+cls},el("b",{text:n}),el("i",{},el("u",{style:"width:"+Math.max(0,f*100)+"%"})));
  return el("div",{class:"rpg-flat"},el("div",{},...list(x).filter(Boolean).map(h=>row(h.name+" · "+CLASSES[h.cls].name,h.hp/h.max,h.hp>0?"":"down"))),el("div",{},...(ph==="battle"||ph==="resolve"||ph==="mercy"?x.foes:[]).map(f=>row(D.FOES[f.k].e+" "+f.name,f.hp/f.max,f.hp>0?"foe":"down"))));
}
function who(x,test,mood){return K.el("div",{class:"rpg-who"},...x.order.map(id=>{const e=K.pic(id,test(id)?(mood||"win"):"idle","sm");e.classList.toggle("off",!test(id));e.title=x.names[id];return e}))}
function renderHost(main,side){
  const h=K.H,x=X(),el=K.el,ph=h.phase;if(!x)return;const ST=D.STORIES[x.story];
  if(ph==="result")return renderEnd(main,side,x,ST);
  const w=stageBox(),N=node(x);const top=el("div",{class:"rpg-top"}),low=el("div",{class:"rpg-low"});
  const eyebrow=t=>el("p",{class:"eyebrow",text:t});const chap="Chapter "+Math.min(x.step,ST.steps)+" · "+N.title;
  w.className="rpg-stage p-"+ph;
  if(ph==="heroes"){
    top.append(eyebrow(ST.name),el("p",{class:"big-msg",text:"Who are you tonight?"}));
    low.append(el("div",{class:"panel"},el("h3",{text:"Heroes ready · "+Object.keys(x.in).length+" of "+x.order.length}),el("div",{class:"chips"},...x.order.map(id=>el("span",{class:"chip face"+(x.in[id]?" on":"")},K.pic(id,x.in[id]?"win":"idle","sm"),document.createTextNode(x.names[id]+(x.heroes[id]?" the "+CLASSES[x.heroes[id].cls].name:" …")))))));
  }else if(ph==="story"||ph==="mercy"){
    const m=ST.mercy,opts=ph==="mercy"?[{label:m.hit},{label:m.talk,skill:m.skill}]:N.t==="riddle"?N.opts.map(o=>({label:o})):N.opts;const t=tally(x,opts.length);
    top.append(eyebrow(ph==="mercy"?chap:chap),el("p",{class:"big-msg",text:ph==="mercy"?m.q:N.title}));
    low.append(el("div",{class:"panel rpg-tale"},ph==="mercy"?el("p",{text:x.clues?"You found "+x.clues+(x.clues>1?" clues":" clue")+" along the way. Each one makes talking easier.":"You never did find out why the boss is so mad. Talking will be hard."}):el("p",{text:N.text}),
        ph==="mercy"?null:el("p",{class:"cat"},cat("think","sm"),el("span",{text:N.cat})),
        el("div",{class:"rpg-opts n"+opts.length},...opts.map((o,i)=>el("div",{class:"ro"+(t[i]&&t[i]===Math.max(...t)?" lead":"")},el("b",{text:o.label}),o.skill?el("small",{text:"Roll "+D.SKILLS[o.skill][1]}):null,
          el("div",{class:"rpg-who"},...Object.entries(x.votes).filter(([,v])=>v===i).map(([id])=>K.pic(id,"point","sm"))))))));
  }else if(ph==="check"){
    const c=x.check,R=x.rolls;top.append(eyebrow(c.label),el("p",{class:"big-msg",text:"Everybody roll! "+D.SKILLS[c.skill][1]+", "+c.dc+" or better."}));
    low.append(el("div",{class:"rpg-rolls"},...x.order.map(id=>{const r=R[id];return el("div",{class:"rr"+(r?r.ok?" ok":" no":"")},K.pic(id,r?r.ok?"win":"lose":"idle","sm"),el("b",{class:"d20"+(r?r.r===20?" nat":r.r===1?" one":"":" wait"),text:r?String(r.r):"?"}),el("small",{text:r?(x.names[id]+(r.m?" +"+r.m:"")):x.names[id]}))})),
      el("p",{class:"sub",text:"Half the family has to make it. A natural 20 counts twice."}));
  }else if(ph==="outcome"){
    const o=x.out;top.append(eyebrow(chap),el("p",{class:"verdict "+(o.ok?"win":"lose"),text:o.ok?"It worked!":"Uh oh."}));
    low.append(el("div",{class:"panel rpg-tale"},el("p",{text:o.text}),o.fx.length?el("div",{class:"rpg-fx"},...o.fx.map(([k,t])=>el("span",{class:k,text:t}))):null));
  }else if(ph==="battle"){
    const b=x.foes.find(f=>f.boss&&f.hp>0),warn=winding(x)&&b;
    top.append(eyebrow(chap+" · round "+x.round),el("p",{class:"big-msg"+(warn?" warn":""),text:warn?b.name+" "+D.FOES[b.k].big[1]+". Defend!":x.round===1&&x.ambush?"Ambush!":"Pick your move!"}));
    if(x.round===1)low.append(el("div",{class:"panel rpg-tale slim"},el("p",{text:N.text}),el("p",{class:"cat"},cat("idle","sm"),el("span",{text:N.cat}))));
    low.append(el("div",{class:"rpg-foot"},el("div",{class:"timer",id:"rpgTimer"}),who(x,id=>x.in[id],"power"),el("button",{class:"btn-felt",text:"Go now",onclick:fightRound})));
  }else if(ph==="resolve"){
    top.append(eyebrow(chap+" · round "+x.round));
    low.append(el("div",{class:"rpg-foot"},el("p",{id:"rpgCap",class:"rpg-cap"}),el("button",{class:"btn-chalk btn-small",text:"Skip",onclick:()=>{if(skipPlay){const f=skipPlay;skipPlay=null;f()}}})));
  }else if(ph==="level"){
    top.append(eyebrow("Fight won"),el("p",{class:"big-msg",text:"Level up!"}));
    low.append(el("div",{class:"panel"},el("h3",{text:"Pick your reward on your phone"}),el("div",{class:"chips"},...x.order.map(id=>el("span",{class:"chip face"+(x.in[id]?" on":"")},K.pic(id,x.in[id]?"power":"idle","sm"),document.createTextNode(x.names[id]+(x.in[id]?": "+LV[x.in[id]][0]:" …")))))));
  }
  if(noStage)w.replaceChildren(top,flat(x,ph),low);
  else{if(S&&S.el.parentNode!==w)w.replaceChildren(S.el);
    [...w.children].forEach(c=>{if(!S||c!==S.el)c.remove()});w.prepend(top);w.append(low)}
  main.append(w);dress(x,ph);
}
const LV={hp:["Tougher","+6 max HP"],dmg:["Stronger","+2 damage every hit"],sp:["Gifted","+1 special move every fight"]};
function renderEnd(main,side,x,ST){
  const el=K.el;main.append(el("p",{class:"verdict "+(x.won?"win":"lose"),text:x.won?(x.ending==="mercy"?"Y'all made a friend.":"Y'all did it!"):"The adventure ends here… tonight."}),el("p",{class:"reveal-line",text:x.text}),
    el("p",{class:"reveal-line cat"},cat(x.won?"win":"idle","sm"),el("span",{text:x.won?ST.sahab:"Sahab is already at the trailhead, waiting for you to try again."})));
  const ul=el("ul",{class:"turn-log"});list(x).slice().sort((a,b)=>score(b)-score(a)).forEach(h=>ul.append(el("li",{class:x.quest[h.pid]?"k-got":""},el("span",{},K.pic(h.pid,x.won?"win":"lose","sm"),document.createTextNode(" "+h.name+" the "+CLASSES[h.cls].name+(h.pid===x.mvp?" · MVP":""))),el("b",{text:QUESTS[x.quests[h.pid]][0]+(x.quest[h.pid]?" ✓":" ✗")}))));
  main.append(el("div",{class:"panel"},el("h3",{text:"Secret quests"}),ul));
  const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Win: +3 each. Loss: +1 each. MVP: +2. Secret quest: +2."}));side.append(sb,window.GN_LEAGUE&&GN_LEAGUE.lesson("dnd",x.story)||"");K.resultFooter(main);
}
function tick(){
  const h=K&&K.H;if(!h||h.game!==ID||h.phase!=="battle"||K.mode!=="host")return;const t=document.getElementById("rpgTimer");if(!t)return;const s=K.cfg(ID).time;
  const left=Math.max(0,s-(Date.now()-(h.epoch||0))/1000);t.textContent=s?Math.ceil(left):"";t.classList.toggle("hurry",!!s&&left<=5);
}

/* ---------- phone to TV ---------- */
function onAct(p){
  const x=X(),ph=K.H.phase;if(!x||!x.order.includes(p.pid))return;const id=p.pid,h=x.heroes[id];
  if(ph==="heroes"&&p.type==="cls"&&CLASSES[p.cls]){x.heroes[id]=newHero(id,x.names[id],p.cls);x.in[id]=p.cls;K.FX.play("join")}
  else if((ph==="story"||ph==="mercy")&&p.type==="vote"){const n=ph==="mercy"?2:node(x).opts.length;if(!(p.v>=0&&p.v<n))return;x.votes[id]=p.v;x.in[id]=1;K.FX.play("vote")}
  else if(ph==="check"&&p.type==="roll"){if(x.rolls[id])return;rollFor(x,h);x.in[id]=1;K.FX.play(x.rolls[id].ok?"accept":"reject")}
  else if(ph==="outcome"&&p.type==="next")x.in[id]=1;
  else if(ph==="battle"&&p.type==="do"){if(!["atk","sp","def","pot","help","up"].includes(p.a))return;x.acts[id]={a:p.a,t:String(p.t||"")};x.in[id]=p.a;K.FX.play("tap");if(S&&S.has(id))S.aura(id,colorOf(id))}
  else if(ph==="level"&&p.type==="lv"&&LV[p.v]){if(x.in[id])return;levelUp(h,p.v);x.in[id]=p.v;K.FX.play("solve");if(S&&S.has(id))S.aura(id,"#f6c21c")}
  else return;
  K.broadcast();K.renderHost();
}
/* A computer player: takes the class the party is missing, votes with its best skill, heals before it swings. */
function cpu(pid){
  const x=X(),ph=K.H.phase;if(!x||!x.order.includes(pid))return null;const h=x.heroes[pid],S=(k,a,b)=>K.cpu.soon(pid,k+"."+x.step+"."+x.round+"."+x.fight,a,b),R=l=>l[K.rnd(l.length)];
  if(ph==="heroes"){if(h||!S("cls",5,12))return null;const n={};CK.forEach(k=>n[k]=0);Object.values(x.heroes).forEach(q=>n[q.cls]++);return {type:"cls",cls:["cleric","warrior","wizard","rogue","bard","ranger"].sort((a,b)=>n[a]-n[b])[0]}}
  if(!h)return null;
  if(ph==="mercy")return x.votes[pid]==null&&S("mercy",3,9)?{type:"vote",v:x.clues||Math.random()<.6?1:0}:null;
  if(ph==="story"){if(x.votes[pid]!=null||!S("vote",5,14))return null;const N=node(x),seen=Object.entries(x.votes).filter(([v])=>!K.cpu.is(v)).map(e=>e[1]);
    if(N.t==="riddle")return {type:"vote",v:Math.random()<.45?N.ans:seen.length?R(seen):K.rnd(N.opts.length)};
    const best=N.opts.map((o,i)=>[(CLASSES[h.cls].sk[o.skill]||0)-(o.dc||10)/4+Math.random()*2+seen.filter(v=>v===i).length,i]).sort((a,b)=>b[0]-a[0])[0];return {type:"vote",v:best[1]}}
  if(ph==="check")return !x.rolls[pid]&&S("roll",1.5,6)?{type:"roll"}:null;
  if(ph==="outcome")return !x.in[pid]&&S("next",5,8)?{type:"next"}:null;
  if(ph==="level")return !x.in[pid]&&S("lv",2,7)?{type:"lv",v:R(["hp","dmg","sp"])}:null;
  if(ph!=="battle"||x.acts[pid]||!S("do",2.5,8))return null;
  if(h.hp<=0)return {type:"do",a:"up"};const down=list(x).find(q=>q.hp<=0),weak=h.hp<h.max*.35;
  if(winding(x)&&Math.random()<.6)return {type:"do",a:"def"};
  if(h.cls==="cleric"&&h.sp>0&&(down||up(x).filter(q=>q.hp<q.max*.55).length>1))return {type:"do",a:"sp"};
  if(down)return {type:"do",a:"help",t:down.pid};if(weak&&h.pot>0)return {type:"do",a:"pot"};
  const f=alive(x).slice().sort((a,b)=>a.hp-b.hp)[0];
  return {type:"do",a:h.sp>0&&h.cls!=="cleric"&&(alive(x).length>1||alive(x).some(q=>q.boss))&&Math.random()<.65?"sp":"atk",t:f?f.id:""};
}
function auto(ph){
  const x=X();if(!x)return null;const all=allDone(x),c=K.cfg(ID);
  if(ph==="heroes")return {secs:45,all,wait:1600,label:"The story starts",go:begin};
  if(ph==="story"||ph==="mercy")return {secs:60,all,wait:1200,label:"The votes close",go:closeVote};
  if(ph==="check")return {secs:14,all:x.order.every(id=>x.rolls[id])||all,wait:2200,label:"Rolling for everybody",go:closeCheck};
  if(ph==="outcome")return {secs:Math.min(16,6+x.out.text.length/16),all,wait:300,label:"The story goes on",next:"Go on",go:leaveOutcome};
  if(ph==="battle")return {secs:c.time||0,all,wait:600,go:fightRound};
  if(ph==="level")return {secs:20,all,wait:900,label:"Back on the road",go:closeLevel};
  return null;
}
function pub(){
  const x=X();if(!x)return null;const ph=K.H.phase,fight=ph==="battle"||ph==="resolve"||ph==="mercy";
  const me={};x.order.forEach(id=>{const h=x.heroes[id];if(h)me[id]=[h.cls,h.hp,h.max,h.sp,h.pot,h.plus]});
  return {story:x.story,at:x.at,step:x.step,me,foes:fight?x.foes.filter(f=>f.hp>0).map(f=>[f.id,f.name,D.FOES[f.k].e,Math.ceil(f.hp/f.max*100)]):[],round:x.round,warn:ph==="battle"&&winding(x),
    in:x.in,check:ph==="check"?x.check:null,rolls:ph==="check"?x.rolls:{},out:ph==="outcome"?{ok:x.out.ok,text:x.out.text,fx:x.out.fx}:null,mine:ph==="resolve"?x.mine:null,clues:x.clues,
    won:x.won,text:x.text||"",quest:x.quest||null,mvp:x.mvp||null};
}

/* ---------- phones ---------- */
let menu=null,menuKey="";
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;const card=K.card();const ph=s.phase,ST=D.STORIES[x.story],N=ST.nodes[x.at],m=x.me[me],C=m&&CLASSES[m[0]];
  const key=s.epoch+"";if(menuKey!==key){menuKey=key;menu=null}
  const quest=()=>card&&card.quest?el("p",{class:"rpg-quest"},el("small",{text:"Your secret quest"}),el("span",{text:QUESTS[card.quest][0]})):null;
  const bar=()=>m?el("div",{class:"panel rpg-me"},K.pic(me,m[1]>0?"idle":"hit","md"),el("div",{},el("b",{text:K.rosterName(s,me)+" the "+C.name}),el("div",{class:"hpbar"+(m[1]/m[2]<.35?" low":"")},el("u",{style:"width:"+Math.max(0,m[1]/m[2]*100)+"%"}),el("span",{text:m[1]+" / "+m[2]+" HP"})))):null;
  const wait=t=>el("p",{class:"status on-felt",id:"rpgWait",text:t});const cnt=()=>Object.keys(x.in).length+" of "+s.roster.length+" in";
  if(ph==="result"){
    v.append(el("p",{class:"verdict "+(x.won?"win":"lose"),text:x.won?"Y'all did it!":"Not tonight."}),el("p",{class:"reveal-line",text:x.text}));
    if(x.quest&&card)v.append(el("p",{class:"rpg-quest"},el("small",{text:x.quest[me]?"Secret quest done, +2":"Secret quest missed"}),el("span",{text:QUESTS[card.quest][0]})));
    if(x.mvp===me)v.append(el("p",{class:"reveal-line",text:"You're the MVP! +2"}));v.append(K.myScore(s));return;
  }
  if(ph==="heroes"){
    v.append(el("p",{class:"big-msg",text:"Pick your hero"}),quest(),el("div",{class:"rpg-classes"},...CK.map(k=>{const c=CLASSES[k];return el("button",{type:"button","aria-pressed":String(x.in[me]===k),onclick:()=>{K.act("cls",{cls:k});K.FX.play("tap");K.FX.vibrate(20)}},el("b",{text:c.name}),el("span",{text:c.line}),el("small",{text:c.hp+" HP · "+c.sp+": "+c.spLine}))})));
    if(x.in[me])v.append(wait("You're in. You can still switch. "+cnt()));return;
  }
  if(ph==="story"||ph==="mercy"){
    const opts=ph==="mercy"?[{label:ST.mercy.hit},{label:ST.mercy.talk,skill:ST.mercy.skill}]:N.t==="riddle"?N.opts.map(o=>({label:o})):N.opts;
    v.append(el("p",{class:"big-msg",text:ph==="mercy"?ST.mercy.q:N.title}));if(ph==="story")v.append(el("p",{class:"sub",text:N.t==="riddle"?N.text:"What should the family do?"}));
    v.append(el("div",{class:"rpg-picks"},...opts.map((o,i)=>el("button",{type:"button","aria-pressed":String(votePick(s)===i),onclick:()=>{lastVote={k:s.epoch,i};K.act("vote",{v:i});K.FX.play("tap");K.renderPlayer()}},el("b",{text:o.label}),o.skill?el("small",{text:"Rolls "+D.SKILLS[o.skill][1]+(C&&C.sk[o.skill]?". You get +"+C.sk[o.skill]:"")}):null))));
    if(x.in[me])v.append(wait(cnt()));v.append(bar(),quest());return;
  }
  if(ph==="check"){
    const c=x.check,r=x.rolls[me],b=C&&C.sk[c.skill]||0;v.append(el("p",{class:"big-msg",text:D.SKILLS[c.skill][1]+": "+c.dc+" or better"}),el("p",{class:"sub",text:c.label}));
    const die=el("button",{type:"button",class:"die"+(r?" done"+(r.r===20?" nat":r.ok?" ok":" no"):""),disabled:r?"":null,"aria-label":"Roll the die",onclick:()=>{die.classList.add("spin");die.querySelector("b").textContent="…";K.act("roll",{});K.FX.vibrate([20,30,20,30,40]);K.FX.play("tap")}},el("b",{text:r?String(r.r):"d20"}));
    v.append(die,el("p",{class:"verdict "+(r?r.ok?"win":"lose":""),style:"text-align:center",text:r?(r.r===20?"NATURAL 20! Counts twice!":r.ok?(b?r.r+" + "+b+" = "+(r.r+b)+". You made it!":"You made it!"):(b?r.r+" + "+b+" = "+(r.r+b)+". ":"")+"Not this time."):b?"You get +"+b:"Tap to roll"}));return;
  }
  if(ph==="outcome"){const o=x.out;v.append(el("p",{class:"verdict "+(o.ok?"win":"lose"),text:o.ok?"It worked!":"Uh oh."}),el("div",{class:"panel rpg-tale"},el("p",{text:o.text}),o.fx.length?el("div",{class:"rpg-fx"},...o.fx.map(([k,t])=>el("span",{class:k,text:t}))):null),
    x.in[me]?wait(cnt()):el("button",{class:"btn-big",text:"Keep going",onclick:()=>{K.act("next",{});K.FX.play("whoosh")}}),bar());return}
  if(ph==="level"){v.append(el("p",{class:"big-msg",text:"Level up!"}),el("div",{class:"rpg-picks"},...Object.keys(LV).map(k=>el("button",{type:"button","aria-pressed":String(x.in[me]===k),disabled:x.in[me]&&x.in[me]!==k?"":null,onclick:()=>{K.act("lv",{v:k});K.FX.vibrate(30)}},el("b",{text:LV[k][0]}),el("small",{text:LV[k][1]})))));if(x.in[me])v.append(wait(cnt()));v.append(bar(),quest());return}
  if(ph==="resolve"){v.append(bar(),el("p",{class:"big-msg",text:"Watch the TV!"}));const M=x.mine&&x.mine[me];if(M)v.append(el("div",{class:"panel rpg-log"},...M.slice(0,8).map(t=>el("p",{text:t}))));return}
  if(ph==="battle"){
    v.append(bar());const done=x.in[me];const send=(a,t)=>{menu=null;K.act("do",{a,t:t||""});K.FX.play("tap");K.FX.vibrate(20)};
    if(m[1]<=0){v.append(el("p",{class:"big-msg",text:"You're down!"}),el("p",{class:"sub",text:"Roll 12 or better to get back up, or somebody can lift you."}),el("button",{class:"btn-big",text:done?"Rolling when everybody is ready":"Roll to get up",disabled:done?"":null,onclick:()=>send("up")}));return}
    if(x.warn)v.append(el("p",{class:"rpg-warn",text:"A big hit is coming. Defend cuts it to a third!"}));
    const foeBtns=a=>el("div",{class:"rpg-picks foes"},...x.foes.map(f=>el("button",{type:"button",onclick:()=>send(a,f[0])},el("b",{text:f[2]+" "+f[1]}),el("i",{class:"mini"},el("u",{style:"width:"+f[3]+"%"})))),el("button",{type:"button",class:"back",onclick:()=>{menu=null;K.renderPlayer()}},el("b",{text:"Back"})));
    const down=s.roster.filter(r=>x.me[r.pid]&&x.me[r.pid][1]<=0);const pick=a=>{if(x.foes.length===1)return send(a,x.foes[0][0]);menu=a;K.renderPlayer()};
    if(menu==="help"){v.append(el("p",{class:"big-msg",text:"Lift up who?"}),el("div",{class:"rpg-picks foes"},...down.map(r=>el("button",{type:"button",onclick:()=>send("help",r.pid)},K.pic(r.pid,"hit","sm"),el("b",{text:r.name})))));return}
    if(menu){v.append(el("p",{class:"big-msg",text:"Hit who?"}),foeBtns(menu));return}
    const aim=m[0]==="rogue"||m[0]==="ranger";
    const B=(a,t,line,fn,off)=>el("button",{type:"button",class:"act-"+a,"aria-pressed":String(done===a),disabled:off?"":null,onclick:fn},el("b",{text:t}),el("small",{text:line}));
    v.append(el("div",{class:"rpg-acts"},B("atk","Attack","Swing at a foe",()=>pick("atk")),B("sp",C.sp,m[3]?C.spLine+" · "+m[3]+" left":"None left this fight",()=>aim?pick("sp"):send("sp"),!m[3]),
      B("def","Defend","Harder to hit, heal 2",()=>send("def")),B("pot","Potion",m[4]?"Heal about 9 · "+m[4]+" left":"All gone",()=>send("pot"),!m[4]),
      down.length?B("help","Lift up",down.map(r=>r.name).slice(0,2).join(", ")+(down.length>2?"…":"")+" "+(down.length>1?"are":"is")+" down",()=>{if(down.length===1)return send("help",down[0].pid);menu="help";K.renderPlayer()}):null));
    v.append(wait(done?"Locked in. You can still switch. "+cnt():cnt()),quest());
  }
}
let lastVote=null;const votePick=s=>lastVote&&lastVote.k===s.epoch?lastVote.i:-1;
/* Somebody else tapped: only the count changes, so nothing jumps under your finger. */
function update(s,prev){
  const me=K.P.pid,A=s.ext,B=prev.ext;if(!A||!B||A.in[me]!==B.in[me]||(A.rolls[me]||0)!==(B.rolls[me]||0)&&JSON.stringify(A.rolls[me])!==JSON.stringify(B.rolls[me]))return false;
  const strip=q=>JSON.stringify(Object.assign({},q,{in:0,rolls:0,me:s.phase==="heroes"||s.phase==="level"?0:q.me}));if(strip(A)!==strip(B))return false;
  const w=document.getElementById("rpgWait");if(w)w.textContent=w.textContent.replace(/\d+ of \d+ in$/,Object.keys(A.in).length+" of "+s.roster.length+" in");return true;
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Dungeons & Johnsons",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"One story, one team. Pick a hero, vote on the plan, roll the d20 and fight the boss."},
    rules:["The whole family is one team on one adventure. The TV tells the story.","Pick a hero on your phone. Vote on what the family does, then everybody rolls a 20-sided die. Half of you have to make it.","In a fight, pick one move each round: attack, your special, defend, drink a potion or lift somebody up.","Look for clues. Every boss has a reason, and there may be a better way to end it than fighting.","Win: +3 each. MVP: +2. Your secret quest: +2."]},
  levels:D.LEVELS,tour:{set:{},own:true},won(){const x=X();return !!(x&&x.won)},defaults:{story:"next",diff:1,time:30},
  startPhase:"heroes",cardPhases:["heroes","story","check","outcome","battle","resolve","level","mercy","result"],
  init(core){K=core;setInterval(tick,250)},
  /* a round that was still being shown has already happened, so go on to what comes after it */
  thaw(){stopPlay();castKey=""},thawed(ph){if(ph==="resolve")afterRound()},
  cfgRows(box,c,set,segRow){
    box.append(segRow("Adventure",Object.entries(D.STORIES).map(([k,s])=>[k,s.name]).concat([["next","Next one"]]),c.story,set("story")));
    box.append(segRow("How tough",[[.8,"Chill"],[1,"Real"],[1.25,"No mercy"]],c.diff,set("diff")));
    box.append(segRow("Time to pick a move",[[20,"20 sec"],[30,"30 sec"],[45,"45 sec"],[0,"No timer"]],c.time,set("time")));
  },
  cpu,deal,pub,onAct,auto,renderHost,renderPlayer,update,
  cine(ph,prev){
    const x=X();if(!x)return null;const ST=D.STORIES[x.story],N=node(x),all=()=>K.cineCast(x.order);
    if(ph==="heroes")return ["intro",{eyebrow:"Tonight's adventure",title:ST.name,sub:ST.blurb,who:all(),sahab:"think",where:ST.where}];
    if(ph==="story")return ["act",{eyebrow:"Chapter "+x.step,title:N.title}];
    if(ph==="battle"&&x.round===1){const b=x.foes.find(f=>f.boss);return b?["reveal",{eyebrow:"The boss",title:b.name,sub:N.text,who:[],ms:5200,cue:"danger",sahab:"shock"}]:["act",{eyebrow:"Chapter "+x.step,title:N.title,cue:"danger"}]}
    if(ph==="level")return ["reward",{eyebrow:"Fight won",title:"Level up!",who:K.cineCast(up(x).slice().sort((a,b)=>score(b)-score(a)).slice(0,1).map(h=>h.pid)),mood:"win",sahab:"win"}];
    if(ph==="mercy")return ["act",{title:"One chance",cue:"transition"}];
    if(ph==="result")return x.won?["win",{eyebrow:ST.name,title:x.ending==="mercy"?"A new friend":"Victory!",sub:ST.sahab,who:all(),sahab:"win",ms:6500}]:["lose",{eyebrow:ST.name,title:"Not tonight",sub:x.text,who:all(),sahab:"idle"}];
    return null;
  },
  score(ph){const x=X();if(!x||ph==="heroes")return "quiet";if(ph==="result")return "after";if(ph==="battle"||ph==="resolve"){const b=x.foes.find(f=>f.boss);return b?"peak":"tension"}return ph==="mercy"||ph==="check"?"tension":"main"},
  scene(ph){return ph==="result"?["The end","Dungeons & Johnsons"]:null},
  music(ph){return ph==="battle"||ph==="resolve"?["tense",.16]:ph==="result"?["party",.33]:["deal",.2]},
  engine:{newGame,newHero,startFight,resolve,rest,levelUp,autoLevel,rollFor,applyFx,alive,up,list,node,CLASSES,winding,HEAT,use(core){K=core}}
};
})();
