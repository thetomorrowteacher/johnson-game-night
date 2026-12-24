/* Check Yaself (id "chess"): chess as a live role-playing battle. Two crowns, one board, no waiting for turns.
   Every phone runs one or more pieces. Move the way the piece moves, land on somebody to fight, level up, use a power,
   and knock out the other King. The TV is the referee: phones only ask, the TV decides and shows the 3D battlefield. */
(function(){
"use strict";
const ID="chess",TEAM=["Gold","Red"],COL=["#e0a800","#c8211a"];
/* hp, attack, seconds to recharge, name, power, what the power does */
const T={
  K:{hp:44,atk:8,cd:4,name:"King",e:"♚",pow:"Rally",line:"Heal everybody close to you",goal:"If you fall, it's over. Keep somebody beside you and hits only do half."},
  Q:{hp:24,atk:9,cd:7,name:"Queen",e:"♛",pow:"Storm",line:"Hit every enemy next to you",goal:"Strongest piece on the board. Go anywhere."},
  R:{hp:28,atk:8,cd:6,name:"Rook",e:"♜",pow:"Shield",line:"Block most damage for 8 seconds",goal:"Straight lines. Stand in front of your King."},
  B:{hp:18,atk:7,cd:5,name:"Bishop",e:"♝",pow:"Heal",line:"Heal the most hurt teammate near you",goal:"Diagonals. Keep your people standing."},
  N:{hp:20,atk:8,cd:5,name:"Knight",e:"♞",pow:"Charge",line:"Your next hit does double",goal:"Jump in an L, right over everybody."},
  P:{hp:14,atk:6,cd:3,name:"Pawn",e:"♟",pow:"Second Wind",line:"Heal, and hit harder next time",goal:"Fast feet. Reach the far side and become a Queen."}
};
/* How each piece moves, for somebody who never played chess: on the card before the battle and under the board during it. */
const HOW={K:"One step, any way you want.",Q:"Any direction, as far as you want.",R:"Straight lines, as far as you want.",B:"Diagonals, as far as you want.",N:"An L: two one way, then one to the side. Jumps over people.",P:"One step ahead or to the side. Hits only on the two tiles diagonally ahead."};
const LINE=[["K",4],["Q",3],["R",0],["B",2],["N",6],["P",4],["P",3],["P",5],["R",7],["N",1],["B",5],["P",2],["P",6],["P",1],["P",0]];
/* Other armies for other levels: who stands where, in the order pieces are handed out. */
const ARMIES={
  ponies:LINE.map(([k,c])=>[k==="B"?"N":k,c]),
  priests:LINE.map(([k,c])=>[k==="N"?"B":k,c]),
  towers:LINE.map(([k,c])=>[k==="N"||k==="B"?"R":k,c]),
  queens:LINE.map(([k,c])=>[k==="B"||k==="R"?"Q":k,c]),
  crowd:LINE.map(([k,c])=>[k==="K"?"K":"P",c]),
  nocrown:LINE.map(([k,c])=>[k==="Q"?"N":k,c])
};
const army=(name,n)=>{
  if(name!=="mixed")return ARMIES[name]||LINE;
  const back=LINE.filter(q=>q[0]!=="P"),cols=back.map(q=>q[1]).sort(()=>Math.random()-.5);let i=0;return LINE.map(([k,c])=>k==="P"?[k,c]:[k,cols[i++]]);
};
const POW=20,BACK=10,KING=n=>24+Math.min(24,n)*10;
let K=null;
const X=()=>K&&K.H&&K.H.ext;
const d=n=>1+Math.floor(Math.random()*n),inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const live=x=>x.units.filter(u=>!u.dead),at=(x,r,c)=>x.units.find(u=>!u.dead&&u.r===r&&u.c===c);
const king=(x,t)=>x.units.find(u=>u.t===t&&u.k==="K");
const cat=(m,c)=>window.GN_AV?GN_AV.el("sahab",m,c):K.el("span");

/* ---------- rules (shared by the TV and the phones) ---------- */
const DI=[[1,0],[-1,0],[0,1],[0,-1]],DD=[[1,1],[1,-1],[-1,1],[-1,-1]],DN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
/* Every tile this piece can go to: [row, column, id of the enemy standing there]. Gold walks up the rows, Red walks down. */
function moves(x,u){
  const out=[];if(u.dead)return out;const f=u.t?-1:1;
  const go=(r,c,how)=>{if(!inside(r,c))return false;const o=at(x,r,c);if(o){if(o.t!==u.t&&how!=="walk")out.push([r,c,o.id]);return false}if(how!=="hit")out.push([r,c]);return true};
  if(u.k==="P"){go(u.r+f,u.c,"walk");go(u.r,u.c-1,"walk");go(u.r,u.c+1,"walk");go(u.r+f,u.c-1,"hit");go(u.r+f,u.c+1,"hit");return out}
  if(u.k==="N"){DN.forEach(([a,b])=>go(u.r+a,u.c+b));return out}
  const dirs=u.k==="R"?DI:u.k==="B"?DD:DI.concat(DD),far=u.k==="K"?1:8;
  dirs.forEach(([a,b])=>{for(let i=1;i<=far;i++)if(!go(u.r+a*i,u.c+b*i))break});
  return out;
}
function newGame(ids,o){
  const order=ids.slice(),teams=[[],[]];order.forEach((id,i)=>teams[i%2].push(id));
  const n=Math.max(8,teams[0].length,teams[1].length),units=[],L=army(o.army),tough=o.tough||1;
  /* One piece each, then the rest are shared out, so a small family still fields two full armies. */
  [0,1].forEach(t=>{for(let i=0;i<Math.min(15,n);i++){const [k,c]=L[i],pid=teams[t][i%teams[t].length],u=unit("u"+t+"_"+i,pid,t,k,t?(k==="P"?6:7):(k==="P"?1:0),c);
    /* More phones means more hits a minute, so the King gets tougher as the family grows. */
    if(k==="K")u.max=u.hp=Math.round(KING(ids.length)*tough);units.push(u)}});
  return {units,teams,mode:o.mode||"live",speed:o.speed||1,mins:o.mins==null?8:o.mins,rain:o.rain||0,chests:[],feed:[],in:{},st:Object.fromEntries(ids.map(id=>[id,{dmg:0,ko:0,heal:0,slay:0}])),
    seq:0,start:0,endsAt:0,nextChest:0,turn:0,tn:0,turnEnds:0,used:{},won:null,check:[0,0],gone:{}};
}
const unit=(id,pid,t,k,r,c)=>({id,pid,own:pid,t,k,r,c,hp:T[k].hp,max:T[k].hp,atk:T[k].atk,lv:1,ready:0,pow:0,shield:0,charge:0,wind:0,dead:0});
const cdOf=(x,u)=>x.mode==="turns"?0:T[u.k].cd*(x.speed||1)*1000;
/* Taking turns with uneven teams: the smaller team gets extra moves so both sides move the same amount. */
const quota=(teams,pid)=>{const mine=teams.find(t=>t.includes(pid))||teams[0];return Math.max(1,Math.round(Math.max(teams[0].length,teams[1].length)/Math.max(1,mine.length)))};
const guarded=(x,k)=>live(x).some(o=>o!==k&&o.t===k.t&&Math.max(Math.abs(o.r-k.r),Math.abs(o.c-k.c))<=1);
function level(u,ev){if(u.lv>=5)return;u.lv++;u.max+=6;u.hp=Math.min(u.max,u.hp+6);u.atk+=1;ev.push({k:"level",id:u.id,lv:u.lv})}
function hurt(x,by,to,n,now,ev,o){
  if(to.shield>now)n=Math.ceil(n*.35);
  /* A King with somebody standing next to them only takes half. */
  if(to.k==="K"&&!x.late&&guarded(x,to))n=Math.ceil(n/2);const was=to.hp;to.hp=Math.max(o&&o.soft?1:0,to.hp-n);n=was-to.hp;const st=x.st[by.pid];if(st)st.dmg+=n;
  ev.push({k:"hurt",by:by.id,to:to.id,n,crit:!!(o&&o.crit),back:!!(o&&o.soft),hp:to.hp/to.max});
  /* a King with chances left gets back up, a little weaker and with a shield for a few seconds */
  if(to.hp<=0&&to.k==="K"&&GN_LIVES.left(x.ch,String(to.t))>1){GN_LIVES.lose(x.ch,[String(to.t)]);if(st)st.ko++;to.hp=Math.round(to.max*.55);to.shield=x.mode==="turns"?0:now+5000;ev.push({k:"stand",by:by.id,to:to.id,t:to.t,n:GN_LIVES.left(x.ch,String(to.t)),hp:to.hp/to.max});level(by,ev);return false}
  if(to.hp<=0){if(st){st.ko++;if(to.k==="K")st.slay=1}ev.push({k:"ko",by:by.id,to:to.id,was:to.k});level(by,ev);
    if(to.k==="K"){GN_LIVES.lose(x.ch,[String(to.t)]);x.won=by.t;x.how="king";x.slayer=by.pid}else{to.dead=now+BACK*1000}return true}
  return false;
}
/* Ask to move piece u to tile r,c. Returns what happened, in order, or null when it isn't allowed. */
function act(x,u,r,c,now){
  if(x.won!=null||u.dead||u.ready>now+120)return null;const m=moves(x,u).find(q=>q[0]===r&&q[1]===c);if(!m)return null;
  const ev=[];u.ready=now+cdOf(x,u);
  if(m[2]){
    const foe=at(x,r,c),roll=d(20),crit=roll===20,miss=roll===1;let n=u.atk+d(6)+(u.wind?4:0);if(u.charge)n*=2;if(crit)n*=2;if(x.late)n=Math.round(n*1.5);u.charge=0;u.wind=0;
    /* Sliding pieces charge up to the tile beside the target. */
    let sr=u.r,sc=u.c;if("QRB".includes(u.k)){const a=Math.sign(r-u.r),b=Math.sign(c-u.c);sr=r-a;sc=c-b}
    u.r=sr;u.c=sc;const e={k:"hit",by:u.id,to:foe.id,r:sr,c:sc,roll,crit,miss};ev.push(e);
    if(miss)return ev;
    const dead=hurt(x,u,foe,n,now,ev,{crit});
    if(dead){u.r=r;u.c=c;ev.push({k:"take",id:u.id,r,c})}
    else hurt(x,foe,u,Math.ceil(foe.atk/2),now,ev,{soft:1});
  }else{u.r=r;u.c=c;ev.push({k:"move",id:u.id,r,c,jump:u.k==="N"})}
  const ch=x.chests.findIndex(q=>q.r===u.r&&q.c===u.c);
  if(ch>=0){const q=x.chests.splice(ch,1)[0],g=["heal","power","level"][Math.floor(Math.random()*3)];
    if(g==="heal")u.hp=Math.min(u.max,u.hp+14);else if(g==="power")u.pow=0;else level(u,ev);ev.push({k:"chest",id:u.id,ch:q.id,g,hp:u.hp/u.max})}
  if(u.k==="P"&&u.r===(u.t?0:7)){u.k="Q";u.max+=10;u.hp=u.max;u.atk+=3;ev.push({k:"queen",id:u.id})}
  return ev;
}
const near=(u,o,n)=>Math.max(Math.abs(u.r-o.r),Math.abs(u.c-o.c))<=n;
function power(x,u,now){
  if(x.won!=null||u.dead||(x.mode==="turns"?u.pow>x.tn:u.pow>now+120))return null;const ev=[{k:"power",id:u.id,name:T[u.k].pow}],mates=live(x).filter(o=>o.t===u.t),st=x.st[u.pid];
  const heal=(o,n)=>{const w=o.hp;o.hp=Math.min(o.max,o.hp+n);if(st&&o!==u)st.heal+=o.hp-w;ev.push({k:"heal",to:o.id,n:o.hp-w,hp:o.hp/o.max})};
  if(u.k==="K")mates.filter(o=>near(u,o,2)).forEach(o=>heal(o,6));
  else if(u.k==="Q"){const f=live(x).filter(o=>o.t!==u.t&&near(u,o,1));if(!f.length)return null;f.forEach(o=>{if(x.won==null)hurt(x,u,o,5+d(6),now,ev)})}
  else if(u.k==="R")u.shield=now+8000;
  else if(u.k==="B"){const o=mates.filter(o=>near(u,o,3)&&o.hp<o.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!o)return null;heal(o,12)}
  else if(u.k==="N")u.charge=1;
  else{heal(u,5);u.wind=1}
  u.pow=x.mode==="turns"?x.tn+6:now+POW*1000*(x.speed||1);return ev;
}
/* Back into the fight as a Pawn, on the nearest open tile at home. */
function comeBack(x,now){
  const ev=[];x.units.forEach(u=>{if(!u.dead||u.dead>now)return;const rows=u.t?[7,6,5]:[0,1,2];
    for(const r of rows)for(const o of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7]){const c=u.c+o;if(inside(r,c)&&!at(x,r,c)){Object.assign(u,unit(u.id,u.pid,u.t,"P",r,c),{own:u.own,ready:now+1500});ev.push({k:"back",id:u.id});return}}});
  return ev;
}
function dropChest(x){
  if(x.chests.length>=(x.rain?6:3))return null;const free=[];for(let r=2;r<6;r++)for(let c=0;c<8;c++)if(!at(x,r,c)&&!x.chests.some(q=>q.r===r&&q.c===c))free.push([r,c]);
  if(!free.length)return null;const [r,c]=free[Math.floor(Math.random()*free.length)],q={id:"c"+(++x.seq),r,c};x.chests.push(q);return q;
}
const threat=(x,t)=>{const k=king(x,t);return !k.dead&&live(x).some(u=>u.t!==t&&moves(x,u).some(m=>m[2]===k.id))};
const strength=(x,t)=>GN_LIVES.left(x.ch,String(t))*10+king(x,t).hp/king(x,t).max+live(x).filter(u=>u.t===t).reduce((s,u)=>s+u.hp,0)/10000;

/* ---------- the TV runs the fight ---------- */
async function deal(ids){
  const c=K.cfg(ID),x=newGame(K.shuffle(ids),{mode:c.mode,speed:c.speed,mins:c.mins,army:c.army,tough:c.tough,rain:c.rain}),cards={};
  ids.forEach(id=>{cards[id]={t:x.teams[0].includes(id)?0:1}});
  if(GN_LIVES.on(c)){x.ch=GN_LIVES.make([0,1].map(t=>({id:String(t),name:"The "+TEAM[t]+" King",pids:x.teams[t]})),GN_TOUR.full());[0,1].forEach(t=>{const k=king(x,t);k.max=Math.round(k.max*.75);k.hp=k.max})}
  const r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards});
  K.H.round=r.round;K.H.ext=x;built="";
}
function begin(){
  const x=X(),now=Date.now(),wait=2400;x.start=now+wait;x.endsAt=x.mins?x.start+x.mins*60000:0;x.nextChest=x.start+9000;
  x.units.forEach(u=>{u.ready=x.start+(x.mode==="turns"?0:d(900));u.pow=x.mode==="turns"?2:x.start+6000});
  if(x.mode==="turns"){x.turn=d(2)-1;x.tn=1;x.used={};x.turnEnds=x.start+30000}
  K.setPhase("battle");
}
function finish(){
  const x=X();if(!x||K.H.phase!=="battle"||x.over)return;x.over=1;
  if(x.won==null){const a=strength(x,0),b=strength(x,1);x.won=a>=b?0:1;x.how="time"}
  const val=id=>{const s=x.st[id];return s.dmg+s.ko*8+s.heal+s.slay*12};
  const all=x.teams[0].concat(x.teams[1]);x.mvp=all.slice().sort((a,b)=>val(b)-val(a))[0];const rp={};
  all.forEach(id=>{rp[id]=(x.teams[x.won].includes(id)?3:0)+(id===x.mvp?2:0)+(x.st[id].slay?2:0)});
  setTimeout(()=>{if(X()!==x||K.H.phase!=="battle")return;K.H.reveal={rp,won:true};K.addScores(rp);K.setPhase("result")},x.how==="king"?2200:600);
  push();
}
let pushT=0,lastPush=0;
/* State goes out at most a few times a second, however fast people tap. */
function push(){if(pushT)return;const gap=X()&&X().teams[0].length>6?320:170;pushT=setTimeout(()=>{pushT=0;lastPush=Date.now();if(K.H&&K.H.game===ID&&K.H.ext)K.broadcast()},Math.max(0,gap-(Date.now()-lastPush)))}
function say(text,pid,mood){const x=X();x.feed=[{t:text,pid:pid||null,m:mood||"point",at:Date.now()}];caption()}
const U=id=>X().units.find(u=>u.id===id);
const nameU=u=>K.nameOf(u.pid)+"'s "+T[u.k].name;
const xz=(r,c)=>[r-3.5,c-3.5];
function play(ev){
  if(!ev)return;const x=X(),on=S&&!noStage;let big=0;
  const H=ev.find(e=>e.k==="hit");
  const land=()=>{ev.forEach(e=>{
    if(!on)return;
    if(e.k==="hurt"){if(e.back)setTimeout(()=>{if(S.has(e.to)){S.hurt(e.to,"-"+e.n);S.setHp(e.to,e.hp)}},330);else{S.hurt(e.to,"-"+e.n,e.crit);S.setHp(e.to,e.hp)}}
    else if(e.k==="ko")S.fall(e.to)})};
  if(H){const u=U(H.by),f=U(H.to);
    if(on)S.strike(H.by,H.to,{stop:xz(H.r,H.c),per:110,max:650,land:()=>{if(H.miss)S.float(H.to,"miss","miss");else land()}});
    const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o));
    if(H.miss)K.FX.play("swoosh");else{rec("chess-punch",{vol:.7,rate:.92+Math.random()*.16})||K.FX.play("pop");if(H.crit){K.FX.play("solve");rec("dragon-smash",{vol:.45,delay:.05})}}
    if(!ev.some(e=>e.k==="ko"))say(H.miss?nameU(u)+" swings and misses!":H.crit?"CRITICAL! "+nameU(u)+" lands a big one!":nameU(u)+" hits "+nameU(f),u.pid,H.miss?"shock":"point")}
  else if(ev.some(e=>e.k==="power"&&e.name==="Storm")){if(on){const [a,b]=S.at(ev[0].id);S.blast(a,b,"#ff8ad8",1.9)}if(K.FX.rec)K.FX.rec("thunder",{vol:.5});land()}
  ev.forEach(e=>{const u=e.id&&U(e.id);
    if(e.k==="move"&&on){const [a,b]=xz(e.r,e.c);S.move(e.id,a,b,{per:130,max:800,jump:e.jump?1.1:0});K.FX.play(e.jump?"whoosh":"tap")}
    else if(e.k==="take"&&on){const [a,b]=xz(e.r,e.c);S.move(e.id,a,b,{per:160})}
    else if(e.k==="stand"){big=1;say("The "+TEAM[e.t]+" King goes down and gets back up! "+e.n+(e.n===1?" chance":" chances")+" left.",U(e.to).pid,"shock");K.cue("danger","buzzer");if(on)S.setHp(e.to,e.hp)}
    else if(e.k==="ko"){const by=U(e.by),to=U(e.to);big=1;say(e.was==="K"?nameU(by)+" takes the King!":nameU(by)+" takes "+K.nameOf(to.pid)+"'s "+T[e.was].name+"!",by.pid,"win");K.cue("hit","accept");if(e.was==="K"&&K.FX.rec)K.FX.rec("chess-cannon",{vol:.6,delay:.12});if(on){const [a,b]=S.at(e.to);S.focus(a,b,1500,.4)}}
    else if(e.k==="level"&&on){S.aura(e.id,"#f6c21c");S.float(e.id,"LEVEL "+e.lv,"heal");tagU(u)}
    else if(e.k==="power"){say(K.nameOf(u.pid)+": "+e.name+"!",u.pid,"power");K.cue("power","solve");if(on)S.aura(e.id,"#8fc4ff")}
    else if(e.k==="heal"&&on&&e.n){S.aura(e.to,"#7cffb0");S.setHp(e.to,e.hp);S.float(e.to,"+"+e.n,"heal")}
    else if(e.k==="chest"){if(on){S.unchest(e.ch);S.setHp(e.id,e.hp);S.float(e.id,{heal:"+14",power:"POWER!",level:""}[e.g],"heal")}say(K.nameOf(u.pid)+" got the chest: "+{heal:"healed up",power:"power is ready",level:"level up"}[e.g]+"!",u.pid,"win");K.cue("reward","solve")}
    else if(e.k==="queen"){say(K.nameOf(u.pid)+"'s Pawn is a QUEEN now!",u.pid,"power");K.cue("reward","solve");if(on)place(u,true)}
    else if(e.k==="back"&&on){place(u,true)}
  });
  [0,1].forEach(t=>{const c=threat(x,t)?1:0;if(c&&!x.check[t]&&x.won==null){K.cue("danger","reject");say("CHECK! The "+TEAM[t]+" King is in danger!",king(x,t).pid,"shock")}x.check[t]=c});
  if(x.won!=null)finish();else hud();if(!on)flatBoard();push();
}
function onAct(p){
  const x=X(),ph=K.H.phase,now=Date.now();if(!x)return;
  if(ph==="muster"&&p.type==="go"){if(!x.in[p.pid]){x.in[p.pid]=1;K.FX.play("join");K.broadcast();K.renderHost()}return}
  if(ph!=="battle"||now<x.start-150||x.won!=null)return;const u=x.units.find(q=>q.id===p.u);if(!u||u.pid!==p.pid)return;
  if(x.mode==="turns"&&(x.turn!==u.t||(x.used[p.pid]||0)>=quota(x.teams,p.pid)))return;
  const ev=p.type==="mv"?act(x,u,+p.r,+p.c,now):p.type==="pw"?power(x,u,now):null;
  if(!ev){push();return}
  if(x.mode==="turns")x.used[p.pid]=(x.used[p.pid]||0)+1;
  play(ev);
}
/* A computer player: hits what it can hurt most, helps its own King, and otherwise pushes up the board. */
function cpu(pid){
  const x=X(),now=Date.now();if(!x)return null;if(K.H.phase==="muster")return !x.in[pid]&&K.cpu.soon(pid,"go",2,6)?{type:"go"}:null;
  if(K.H.phase!=="battle"||x.won!=null||now<x.start)return null;const t=x.teams[0].includes(pid)?0:1;
  if(x.mode==="turns"){if(x.turn!==t||(x.used[pid]||0)>=quota(x.teams,pid)||!K.cpu.soon(pid,"tn"+x.tn+"."+(x.used[pid]||0),2,5))return null}
  else{const s=x.think||(x.think={});if(now<(s[pid]||0))return null;s[pid]=now+1800+K.rnd(2600)}
  const own=live(x).filter(u=>u.pid===pid&&u.ready<=now),foe=king(x,1-t),best=[];
  own.forEach(u=>{
    if((x.mode==="turns"?u.pow<=x.tn:u.pow<=now)&&(u.k==="P"?u.hp<u.max*.6:u.k==="Q"?live(x).filter(o=>o.t!==t&&near(u,o,1)).length>1:u.k==="B"?live(x).some(o=>o.t===t&&near(u,o,3)&&o.hp<o.max*.55):u.k==="K"?live(x).filter(o=>o.t===t&&near(u,o,2)&&o.hp<o.max*.7).length>1:u.hp<u.max*.5))best.push([7+Math.random()*3,{type:"pw",u:u.id}]);
    moves(x,u).forEach(([r,c,id])=>{let s=Math.random()*3;
      if(id){const f=x.units.find(q=>q.id===id);s+=5+(u.atk+3>=f.hp?5:0)+(f.k==="K"?4:0)+({Q:3,R:2,B:2,N:1.5}[f.k]||0)-(u.k==="K"?4:0)}
      else{s+=(Math.abs(u.r-foe.r)+Math.abs(u.c-foe.c)-Math.abs(r-foe.r)-Math.abs(c-foe.c))*(u.k==="K"?-1:.7)+(x.chests.some(q=>q.r===r&&q.c===c)?5:0)-(u.k==="K"?3:0)}
      best.push([s,{type:"mv",u:u.id,r,c}])})});
  best.sort((a,b)=>b[0]-a[0]);return best.length&&best[0][0]>0?best[0][1]:null;
}
let catAt=0;
function tick(){
  const h=K&&K.H,x=h&&h.game===ID&&h.phase==="battle"&&K.mode==="host"?h.ext:null;if(!x||x.won!=null)return;const now=Date.now();if(now<x.start){hud();return}
  const back=comeBack(x,now);if(back.length)play(back);
  if(now>x.nextChest){x.nextChest=now+(x.rain>1?6000:x.rain?10000:18000)+d(x.rain?3000:6000);const q=dropChest(x);if(q){const [a,b]=xz(q.r,q.c);if(S&&!noStage){S.chest(q.id,a,b);S.move("sahab",a>0?1.5:-1.5,5.1,{max:1400});S.float("sahab","oops","miss")}else flatBoard();
    say(["Sahab knocked something off the wall. It's a chest!","Sahab slipped, and a chest fell on the board!","Sahab pushed a chest over the edge. On purpose."][x.seq%3],null,"cat");K.FX.play("deal");push()}}
  if(x.endsAt&&!x.late&&x.mins>1&&now>x.endsAt-60000){x.late=1;say("LAST MINUTE! Hits land harder, and guards can't cover the King!",null,"cat");K.cue("danger","reject");push()}
  if(x.endsAt&&now>x.endsAt)return finish();
  if(x.mode==="turns"){const on=K.phones().map(p=>p.pid),T0=x.teams[x.turn],done=T0.every(id=>(x.used[id]||0)>=quota(x.teams,id)||!on.includes(id))&&Object.keys(x.used).length;if(done||now>x.turnEnds){x.turn=1-x.turn;x.tn++;x.used={};x.turnEnds=now+30000;K.FX.play("whoosh");push()}}
  if(now-catAt>1000){catAt=now;lend(x,now)}
  hud();
}
/* A phone that drops off for 15 seconds lends its pieces to a teammate, and gets them back when it returns. */
function lend(x,now){
  const on=new Set(K.phones().map(p=>p.pid));let ch=false;
  x.units.forEach(u=>{if(on.has(u.own)){delete x.gone[u.own];if(u.pid!==u.own){u.pid=u.own;ch=true}return}
    const g=x.gone[u.own]=x.gone[u.own]||now;if(now-g<15000||u.pid!==u.own&&on.has(u.pid))return;
    const m=x.teams[u.t].filter(id=>on.has(id)).sort((a,b)=>x.units.filter(q=>q.pid===a).length-x.units.filter(q=>q.pid===b).length)[0];if(m&&m!==u.pid){u.pid=m;ch=true}});
  if(ch){x.units.forEach(tagU);push()}
}

/* ---------- the TV screen ---------- */
let S=null,noStage=false,asked=0,wrap=null,built="";
const label=u=>T[u.k].e+"\uFE0E "+K.nameOf(u.pid)+(u.lv>1?" "+u.lv:"");
function tagU(u){if(S&&u&&S.has(u.id))S.tag(u.id,label(u),"t"+u.t+(u.k==="K"?" king":""))}
function place(u,fresh){if(!S||u.dead)return;const [a,b]=xz(u.r,u.c);S.add(u.id,{kind:u.k,color:COL[u.t],x:a,z:b,rot:u.t?-Math.PI/2:Math.PI/2,name:label(u),cls:"t"+u.t+(u.k==="K"?" king":""),base:1});S.setHp(u.id,u.hp/u.max);if(fresh)S.aura(u.id,"#fff6c9")}
function stage(x){
  if(!wrap)wrap=K.el("div",{class:"rpg-stage"});
  if(!S&&!noStage&&!window.GN_STAGE)noStage=true;
  if(!S&&!noStage&&!asked){asked=1;GN_STAGE.load().then(s=>{if(!s)throw new Error("no 3D here");S=s;if(K.H&&K.H.game===ID&&K.mode==="host")K.renderHost()}).catch(()=>{noStage=true;if(K.H&&K.H.game===ID)K.renderHost()})}
  if(S&&built!==K.H.round+"|"+(x.start?1:0)+K.H.code){built=K.H.round+"|"+(x.start?1:0)+K.H.code;S.board(COL);x.units.forEach(u=>place(u));x.chests.forEach(q=>S.chest(q.id,...xz(q.r,q.c)));S.add("sahab",{kind:"sahab",x:0,z:5.1,rot:.2,name:"Sahab",cls:"cat"})}
  return wrap;
}
function hud(){
  const x=X(),b=document.getElementById("ckHud");if(!b||!x)return;const now=Date.now();
  [0,1].forEach(t=>{const k=king(x,t),e=b.querySelector(".ck-t"+t);e.classList.toggle("check",!!x.check[t]);const u=e.querySelector("u");u.style.width=Math.max(0,k.hp/k.max*100)+"%";e.querySelector("small").textContent=k.hp>0?"King "+k.hp+" HP":"King down!"});
  const c=b.querySelector(".ck-clock"),left=x.endsAt?Math.max(0,x.endsAt-Math.max(now,x.start))/1000:0;
  c.textContent=now<x.start?String(Math.max(1,Math.ceil((x.start-now)/800))):x.mode==="turns"?TEAM[x.turn]+" "+Math.max(0,Math.ceil((x.turnEnds-now)/1000)):x.endsAt?K.fmt(left):"Fight!";
  c.classList.toggle("hot",!!x.late);
}
function caption(){
  const x=X(),b=document.getElementById("ckCap"),f=x&&x.feed[0];if(!b||!f)return;b.replaceChildren(f.m==="cat"?cat("shock","sm"):f.pid?K.pic(f.pid,f.m,"sm"):"",K.el("span",{text:f.t}));
}
function flatBoard(){
  const x=X(),b=document.getElementById("ckFlat");if(!b||!x)return;b.textContent="";
  for(let c=0;c<8;c++)for(let r=0;r<8;r++){const u=at(x,r,c),q=x.chests.some(q=>q.r===r&&q.c===c),e=K.el("div",{class:(r+c)%2?"l":"d"});if(u)e.append(K.el("b",{class:"t"+u.t,text:T[u.k].e+"\uFE0E"}),K.el("small",{text:K.nameOf(u.pid)}),K.el("i",{style:"width:"+u.hp/u.max*100+"%"}));else if(q)e.append(K.el("b",{text:"🎁"}));b.append(e)}
}
function renderHost(main,side){
  const x=X(),el=K.el,ph=K.H.phase;if(!x)return;if(ph==="result")return renderEnd(main,side,x);
  const w=stage(x);w.className="rpg-stage ck p-"+ph;const top=el("div",{class:"rpg-top"}),low=el("div",{class:"rpg-low"});
  const team=t=>el("div",{class:"ck-team ck-t"+t},el("b",{text:TEAM[t]}),el("span",{class:"ck-bar"},el("u")),el("small",{text:""}));
  if(ph==="muster"){
    top.append(el("p",{class:"eyebrow",text:"The Battle Grid"}),el("p",{class:"big-msg",text:"Two halves of one crown."}));
    low.append(el("div",{class:"ck-sides"},...[0,1].map(t=>el("div",{class:"panel ck-side t"+t},el("h3",{text:TEAM[t]+" crown"}),el("div",{class:"chips"},...x.teams[t].map(id=>{const mine=x.units.filter(u=>u.pid===id);return el("span",{class:"chip face"+(x.in[id]?" on":"")},K.pic(id,x.in[id]?"win":"idle","sm"),document.createTextNode(K.nameOf(id)+" "+mine.slice(0,4).map(u=>T[u.k].e+"\uFE0E").join("")+(mine.length>4?" +"+(mine.length-4):"")))}))))));
  }else{
    top.append(el("div",{id:"ckHud",class:"ck-hud"},team(0),el("div",{class:"ck-clock"}),team(1)));
    low.append(el("div",{class:"rpg-foot"},el("p",{id:"ckCap",class:"rpg-cap"},el("span",{text:"Take the other King. Protect yours."})),el("button",{class:"btn-chalk btn-small",text:"End the battle",onclick:finish})));
  }
  if(noStage)w.replaceChildren(top,el("div",{id:"ckFlat",class:"ck-flat"}),low);
  else{if(S&&S.el.parentNode!==w)w.replaceChildren(S.el);[...w.children].forEach(c=>{if(!S||c!==S.el)c.remove()});w.prepend(top);w.append(low)}
  main.append(w);hud();caption();if(noStage)flatBoard();
}
function renderEnd(main,side,x){
  const el=K.el;main.append(el("p",{class:"verdict win",text:TEAM[x.won]+" takes the board!"}),
    el("p",{class:"reveal-line",text:(x.how==="king"?K.nameOf(x.slayer)+" took the King. ":"When the dust settled, the "+TEAM[x.won]+" King was standing taller. ")+"Then somebody held the two halves side by side, and they clicked. It was one crown the whole time."}),
    el("p",{class:"reveal-line cat"},cat("idle","sm"),el("span",{text:"Sahab is the one who knocked it off the shelf. Sahab is not going to bring it up."})));
  const all=x.teams[0].concat(x.teams[1]),ul=el("ul",{class:"turn-log"});all.sort((a,b)=>x.st[b].dmg+x.st[b].ko*8-x.st[a].dmg-x.st[a].ko*8).forEach(id=>{const s=x.st[id],t=x.teams[0].includes(id)?0:1;ul.append(el("li",{class:t===x.won?"k-got":""},el("span",{},K.pic(id,t===x.won?"win":"lose","sm"),document.createTextNode(" "+K.nameOf(id)+" · "+TEAM[t]+(id===x.mvp?" · MVP":""))),el("b",{text:s.ko+" taken · "+s.dmg+" damage"+(s.heal?" · "+s.heal+" healed":"")})))});
  main.append(el("div",{class:"panel"},el("h3",{text:"The battle"}),ul));
  const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"Win: +3 each. MVP: +2. Took the King: +2."}));side.append(sb,window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round)||"");K.resultFooter(main);
}

/* ---------- what the phones hear: times are sent as time left, so clocks don't have to agree ---------- */
function pub(){
  const x=X();if(!x)return null;const now=Date.now(),L=t=>Math.max(0,Math.round((t-now)/100)),tn=x.mode==="turns";
  return {m:x.mode,teams:x.teams,in:x.in,s:x.start?Math.round((x.start-now)/100):null,e:x.endsAt?L(x.endsAt):0,late:x.late?1:0,ch:x.chests.map(q=>[q.r,q.c]),turn:tn?x.turn:null,te:tn?L(x.turnEnds):0,used:tn?x.used:{},ck:x.check,
    u:x.units.map(u=>[u.id,u.pid,u.t,u.k,u.r,u.c,u.hp,u.max,u.lv,L(u.ready),tn?(u.pow>x.tn?u.pow-x.tn:0):L(u.pow),u.shield>now?1:0,u.charge||u.wind?1:0,u.dead?Math.max(1,L(u.dead)):0]),
    won:x.won,mvp:x.mvp||null,st:K.H.phase==="result"?x.st:null};
}

/* ---------- phones ---------- */
let sel=null,queued=null,G=null,cells=null,sentAt=0;
function unpack(s){const e=s.ext,now=Date.now();return {m:e.m,teams:e.teams,turn:e.turn,used:e.used,late:e.late,won:e.won,start:e.s==null?0:now+e.s*100,ends:e.e?now+e.e*100:0,te:now+e.te*100,check:e.ck,chests:e.ch.map(([r,c])=>({r,c})),
  units:e.u.map(a=>({id:a[0],pid:a[1],t:a[2],k:a[3],r:a[4],c:a[5],hp:a[6],max:a[7],lv:a[8],ready:now+a[9]*100,pow:e.m==="turns"?a[10]:a[10]?now+a[10]*100:0,shield:a[11],charge:a[12],dead:a[13]?now+a[13]*100:0}))}}
const mine=()=>G.units.filter(u=>u.pid===K.P.pid);
const myTurn=()=>G.m!=="turns"||mine().some(u=>u.t===G.turn)&&(G.used[K.P.pid]||0)<quota(G.teams,K.P.pid);
function send(u,r,c){queued=null;sentAt=Date.now();K.act("mv",{u:u.id,r,c});K.FX.vibrate(18);
  /* Show it right away; the TV's answer is the truth. */
  const foe=at(G,r,c);if(!foe){u.r=r;u.c=c}u.ready=Date.now()+T[u.k].cd*1000;paint()}
function tap(r,c){
  if(!G||G.won!=null)return;const u=at(G,r,c),me=mine();
  if(u&&u.pid===K.P.pid){sel=u.id;queued=null;K.FX.play("tap");return paint()}
  const s=me.find(q=>q.id===sel&&!q.dead);if(!s)return;if(!moves(G,s).some(m=>m[0]===r&&m[1]===c)){queued=null;return paint()}
  if(!myTurn())return;
  if(s.ready>Date.now()+80||Date.now()<G.start){queued={u:s.id,r,c};K.FX.vibrate(8);return paint()}
  send(s,r,c);
}
function paint(){
  if(!cells||!G||!cells[0].isConnected)return;const me=mine();
  if(!me.some(u=>u.id===sel&&!u.dead)){const n=me.filter(u=>!u.dead).sort((a,b)=>"KQRBNP".indexOf(b.k)-"KQRBNP".indexOf(a.k))[0]||me[0];sel=n?n.id:null;queued=null}
  const s=me.find(u=>u.id===sel),flip=me[0]&&me[0].t===1,go=s&&!s.dead?moves(G,s):[];
  cells.forEach((e,i)=>{const row=Math.floor(i/8),col=i%8,r=flip?row:7-row,c=flip?7-col:col,u=at(G,r,c),m=go.find(q=>q[0]===r&&q[1]===c),q=G.chests.some(q=>q.r===r&&q.c===c);
    const cls="ck-cell "+((r+c)%2?"l":"d")+(u?" t"+u.t+(u.pid===K.P.pid?" mine":""):"")+(u&&u.id===sel?" sel":"")+(m?m[2]?" hit":" to":"")+(queued&&queued.r===r&&queued.c===c?" q":"")+(u&&u.k==="K"&&G.check[u.t]?" check":"")+(u&&u.shield?" sh":"");
    if(e._c!==cls){e.className=e._c=cls}const t=u?T[u.k].e+"\uFE0E":q?"🎁":"";if(e._t!==t){e.firstChild.textContent=e._t=t}
    const h=u?Math.round(u.hp/u.max*100)+"%":"0";if(e._h!==h){e.lastChild.style.width=e._h=h}
    const al=(u?TEAM[u.t]+" "+T[u.k].name+", "+K.rosterName(K.P.state,u.pid):q?"Chest":"Empty")+(m?m[2]?", attack":", move here":"");if(e._a!==al){e.setAttribute("aria-label",al);e._a=al}});
  bars();
}
function bars(){
  const v=document.getElementById("ckMe");if(!v||!G)return;const now=Date.now(),me=mine(),s=me.find(u=>u.id===sel);if(!s)return;
  const st=document.getElementById("ckStat"),pw=document.getElementById("ckPow"),rc=document.getElementById("ckReady");
  document.getElementById("ckName").textContent=T[s.k].e+"\uFE0E "+T[s.k].name+(s.lv>1?" · Lv "+s.lv:"");
  v.querySelector(".hpbar u").style.width=s.hp/s.max*100+"%";v.querySelector(".hpbar").classList.toggle("low",s.hp/s.max<.35);v.querySelector(".hpbar span").textContent=s.dead?"Down":s.hp+" / "+s.max+" HP";
  const cd=T[s.k].cd*1000,left=Math.max(0,s.ready-now);rc.style.width=(s.dead?0:Math.max(0,1-left/cd)*100)+"%";rc.parentNode.classList.toggle("full",!left&&!s.dead);
  const go=s.dead?[]:moves(G,s),hits=go.some(m=>m[2]),how=document.getElementById("ckHow");if(how.textContent!==HOW[s.k])how.textContent=HOW[s.k];
  const t=G.won!=null?"It's over! Look at the TV.":now<G.start?"Get ready…":s.dead?"Knocked out! Back as a Pawn in "+Math.max(1,Math.ceil((s.dead-now)/1000)):G.m==="turns"&&!myTurn()?(G.used[K.P.pid]&&mine()[0].t===G.turn?"Good move. Wait for your team.":TEAM[G.turn]+" is moving"):G.check[s.t]?"CHECK! Protect your King!":queued?"Lined up. Going as soon as you're ready.":left>80?"Catching your breath…":!go.length?"This one is blocked in. Try another piece.":hits?"Red ring? Tap it to hit!":"Tap a blue dot to move";
  if(st.textContent!==t)st.textContent=t;st.classList.toggle("hot",/CHECK/.test(t));
  const pl=G.m==="turns"?s.pow:Math.ceil(Math.max(0,s.pow-now)/1000);const lab=T[s.k].pow+(pl?" · "+pl:"");if(pw.firstChild.textContent!==lab)pw.firstChild.textContent=lab;if(pw.lastChild.textContent!==T[s.k].line)pw.lastChild.textContent=T[s.k].line;
  pw.disabled=!!pl||!!s.dead||now<G.start||!myTurn();
  const list=document.getElementById("ckList");if(list){const key=me.map(u=>u.id+u.k).join();if(list._k!==key){list._k=key;list.replaceChildren(...me.map(u=>{const b=K.el("button",{type:"button",class:"ck-mini","aria-label":T[u.k].name,onclick:()=>{if(G.units.find(q=>q.id===u.id).dead)return;sel=u.id;queued=null;paint()}},K.el("b",{text:T[u.k].e+"\uFE0E"}),K.el("i"));b._u=u.id;return b}))}
    [...list.children].forEach(b=>{const u=me.find(q=>q.id===b._u);if(!u)return;b.setAttribute("aria-pressed",String(u.id===sel));b.classList.toggle("down",!!u.dead);b.classList.toggle("rdy",!u.dead&&u.ready<=now);b.lastChild.style.width=(u.dead?0:Math.min(1,1-Math.max(0,u.ready-now)/(T[u.k].cd*1000))*100)+"%"})}
  if(queued&&now>=G.start&&s.id===queued.u&&s.ready<=now&&!s.dead&&myTurn()){const q=queued;if(moves(G,s).some(m=>m[0]===q.r&&m[1]===q.c))send(s,q.r,q.c);else{queued=null;paint()}}
}
setInterval(()=>{if(K&&K.P&&G&&cells&&cells[0].isConnected)bars()},120);
/* a small picture of where a piece can go: dots to move, rings to hit */
function moveCard(k){
  const el=K.el,u={t:0,k,r:3,c:3,id:"me"},x={units:k==="P"?[u,{t:1,k:"P",r:4,c:2,id:"a"},{t:1,k:"P",r:4,c:4,id:"b"}]:[u]},go=moves(x,u),b=el("div",{class:"ck-board","aria-hidden":"true"});
  for(let r=5;r>0;r--)for(let c=1;c<6;c++){const w=at(x,r,c),m=go.find(q=>q[0]===r&&q[1]===c);b.append(el("div",{class:"ck-cell "+((r+c)%2?"l":"d")+(w?" t"+w.t:"")+(w===u?" mine":"")+(m?m[2]?" hit":" to":"")},el("b",{text:w?T[w.k].e+"\uFE0E":""})))}
  return el("div",{class:"ck-move"},b,el("div",{},el("p",{},el("b",{text:T[k].name})),el("p",{text:HOW[k]})));
}
function renderPlayer(v,s){
  const x=s.ext,el=K.el,me=K.P.pid;if(!x)return;const t=x.teams[0].includes(me)?0:1,own=x.u.filter(a=>a[1]===me);
  if(s.phase==="result"){const w=x.won===t;cells=null;v.append(el("p",{class:"verdict "+(w?"win":"lose"),text:w?"Your crown wins!":TEAM[x.won]+" wins this one."}),el("p",{class:"reveal-line",text:x.st&&x.st[me]?x.st[me].ko+" taken, "+x.st[me].dmg+" damage"+(x.mvp===me?". You're the MVP! +2":"."):""}),K.myScore(s));return}
  if(s.phase==="muster"){
    sel=null;queued=null;const top=own.map(a=>a[3]).sort((a,b)=>"KQRBNP".indexOf(a)-"KQRBNP".indexOf(b)),k=top[0]||"P";
    v.append(el("p",{class:"eyebrow",text:"You fight for the "+TEAM[t]+" crown"}),el("div",{class:"panel ck-card t"+t},K.pic(me,"power","xl"),el("div",{},el("b",{class:"ck-glyph",text:top.map(q=>T[q].e+"\uFE0E").join(" ")}),el("p",{class:"big-msg",text:top.length>1?"You run "+top.length+" pieces":"You are the "+T[k].name}),el("p",{text:T[k].goal}),el("p",{},el("b",{text:T[k].pow+": "}),document.createTextNode(T[k].line)))));
    v.append(el("p",{class:"sub",text:"Tap your piece, then tap a blue dot to move or a red ring to hit."}),el("div",{class:"ck-moves"},...[...new Set(top)].map(moveCard)));
    v.append(x.in[me]?el("p",{class:"status on-felt",text:Object.keys(x.in).length+" of "+s.roster.length+" ready"}):el("button",{class:"btn-big ck-in",text:"I'm ready",onclick:()=>{K.act("go");K.FX.vibrate(30)}}));return;
  }
  G=unpack(s);const b=el("div",{class:"ck-board",role:"group","aria-label":"Battlefield"});cells=[];const flip=t===1;
  for(let i=0;i<64;i++){const e=el("div",{role:"button",tabindex:"0"},el("b"),el("i"));const row=Math.floor(i/8),col=i%8,r=flip?row:7-row,c=flip?7-col:col;e.addEventListener("pointerdown",ev=>{ev.preventDefault();tap(r,c)});e.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();tap(r,c)}});cells.push(e);b.append(e)}
  v.append(el("div",{class:"ck-phone"},el("p",{id:"ckStat",class:"ck-stat","aria-live":"polite"}),b,el("p",{id:"ckHow",class:"ck-how"}),el("div",{class:"ck-ready"},el("i",{id:"ckReady"})),own.length>1?el("div",{id:"ckList",class:"ck-list"}):null,
    el("div",{id:"ckMe",class:"ck-me t"+t},K.pic(me,"idle","md"),el("div",{},el("b",{id:"ckName"}),el("div",{class:"hpbar"},el("u"),el("span"))),el("button",{id:"ckPow",type:"button",class:"ck-pow",onclick:()=>{const u=mine().find(q=>q.id===sel);if(u){K.act("pw",{u:u.id});K.FX.vibrate([20,20,40])}}},el("b"),el("small")))));
  paint();
}
/* The board on the phone never gets rebuilt during a battle, so a tap is never lost. */
function update(s,prev){
  if(s.phase!=="battle"||!cells||!cells[0].isConnected)return false;const a=G,b=unpack(s),me=K.P.pid;
  b.units.forEach(u=>{const o=a&&a.units.find(q=>q.id===u.id);if(!o)return;if(u.pid===me&&u.hp<o.hp){K.FX.vibrate(u.dead?[60,40,90]:30)}
    if(!u.dead&&!o.dead&&Math.abs(u.ready-o.ready)<350)u.ready=o.ready});
  const kt=b.units.find(u=>u.pid===me);if(kt&&b.check[kt.t]&&!(a&&a.check[kt.t]))K.FX.vibrate([80,40,80]);
  G=b;if(!!own(prev)!==!!own(s)||own(prev)!==own(s)&&(own(prev)<2)!==(own(s)<2))return false;paint();return true;
}
const own=s=>s.ext.u.filter(a=>a[1]===K.P.pid).length;

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Check Yaself",min:2,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Chess as a live battle. Every phone is a piece, nobody waits for a turn, and the last King standing wins."},
    rules:["Two teams, one board. Your phone is one piece, or a few if the family is small. Move the way that piece moves, whenever it's ready.","Land on an enemy to attack. Knock them out and you take the tile and level up. If they're still standing, they hit back.","Every piece has a power: Rally, Storm, Shield, Heal, Charge or Second Wind.","Get knocked out and you're back in 10 seconds as a Pawn. Walk a Pawn all the way across and it becomes a Queen.","A King with a teammate right beside them only takes half damage, so break up the guards first.","Take the other King to win: +3 each. MVP: +2. The one who took the King: +2."]},
  defaults:{mode:"live",speed:1,mins:5},startPhase:"muster",cardPhases:[],
  init(core){K=core;setInterval(tick,200)},
  thaw(){built=""},thawed(ph){const x=X();if(ph==="battle"&&x.won!=null){x.over=0;finish()}},
  cfgRows(box,c,set,segRow){
    box.append(segRow("How to play",[["live","Live, no turns"],["turns","Take turns"]],c.mode,set("mode"),"Take turns: each side gets 30 seconds, and everybody moves."));
    box.append(segRow("Speed",[[1.5,"Chill"],[1,"Real"],[.7,"Fast"]],c.speed,set("speed")));
    GN_LIVES.row(box,c,set,segRow,"Each King can be knocked down three times. The third one ends it.");
    box.append(segRow("Longest battle",[[5,"5 min"],[8,"8 min"],[12,"12 min"],[0,"No limit"]],c.mins,set("mins")));
  },
  deal,pub,onAct,renderHost,renderPlayer,update,
  cpu,
  auto(ph){const x=X();if(!x||ph!=="muster")return null;return {secs:60,all:K.allIn(K.H.roster.map(r=>r.pid),id=>x.in[id]),wait:900,label:"The battle starts",go:begin}},
  cine(ph){
    const x=X();if(!x)return null;
    if(ph==="muster")return ["intro",{eyebrow:"Tonight's battle",title:"The Battle Grid",sub:"One crown broke in two, and both halves say they're in charge. The board decides.",who:K.cineCast(x.teams[0].concat(x.teams[1])),sahab:"lose",where:["The Battle Grid","Inside the console"]}];
    if(ph==="battle")return ["act",{title:"Check yaself!",cue:"transition",ms:1700}];
    if(ph==="result")return ["win",{eyebrow:"The battle is over",title:TEAM[x.won]+" wins!",sub:"Then the two halves clicked together. It was one crown the whole time.",who:K.cineCast(x.teams[x.won]),sahab:"idle",ms:6500}];
    return null;
  },
  score(ph){const x=X();if(ph==="muster"||!x)return "quiet";if(ph==="result")return "after";return x.late||x.check[0]||x.check[1]?"peak":"main"},
  scene(ph){return ph==="result"?["Checkmate","Check Yaself"]:null},
  music(ph){return ph==="battle"?["tense",.16]:ph==="result"?["party",.33]:["deal",.2]},
  engine:{newGame,moves,act,power,comeBack,dropChest,threat,strength,live,T,use(c){K=c}}
};
})();
