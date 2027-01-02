/* I Got Next (id "arcade"): what the action cabinets share. No drawing in here, so tools/arcade-check.js can play them without a screen.
   A cabinet registers itself: GN_ARC.CABS[id]={name, say, where, how, pad, boards:[{id,name,say,plate,...}], make(o) -> S, cpu(S,pid)}.
   S (one game being played) steps 60 times a second: S.step(dt). Everything is measured on a picture of 1600 by 900.
     S.players[pid]  st: "on" playing, "down" just lost their last heart, "line" waiting for a turn, "gone" out for good
     S.quarters      how many times somebody can come back. The whole crew shares them
     S.ev            what just happened, for sounds, sparks and buzzes: [kind, x, y, pid, more]
     S.over, S.won   finished, and did the crew beat it
   Six play at once. The rest stand in line, and walk up when somebody goes down: that's the name of the game. */
window.GN_ARC=(function(){
"use strict";
const W=1600,H=900,CAP=6,CABS={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
function rng(seed){let s=(Math.abs(Math.floor(seed))%2147483646)+1;return ()=>(s=s*16807%2147483647)/2147483647}
/* o: order (pids), av {pid:avatar}, quarters, seed, board (a number), hearts */
function crew(o){
  const r=rng(o.seed*7919+13),S={t:0,order:o.order.slice(),players:{},ev:[],over:false,won:false,quarters:o.quarters==null?3:o.quarters,board:o.board||0,rnd:r,shake:0,stop:0,W,H,
    n:Math.min(CAP,o.order.length),hearts:o.hearts||3};
  S.order.forEach((pid,i)=>{S.players[pid]={pid,av:o.av[pid]||"ennis",i,st:i<CAP?"on":"line",hp:S.hearts,inv:2,score:0,beat:0,mt:0,x:0,y:0,vx:0,vy:0,face:1,run:0,seen:null,
    in:{x:0,y:0,jh:0,j:0,ah:0,a:0,s:0},hit:{j:0,a:0,s:0}}});
  S.line=S.order.slice(CAP);
  S.on=()=>S.order.map(p=>S.players[p]).filter(p=>p.st==="on");
  S.add=(k,x,y,pid,m)=>{S.ev.push([k,x,y,pid,m])};
  /* a phone says how many times each button was pressed so far, so nothing gets lost and nothing counts twice */
  S.input=(pid,i)=>{const p=S.players[pid];if(!p)return;if(p.seen)["j","a","s"].forEach(k=>{if(i[k]>p.seen[k])p.hit[k]=.13});p.seen={j:i.j,a:i.a,s:i.s};Object.assign(p.in,i)};
  /* was this button just pressed? Asking uses it up. A press waits a moment, so tapping a little early still works */
  S.tap=(p,k)=>{if(p.hit[k]>0){p.hit[k]=0;return true}return false};
  S.charge=(p,v)=>{const was=p.mt;p.mt=Math.min(1,p.mt+v);if(was<1&&p.mt>=1)S.add("ready",p.x,p.y,p.pid)};
  S.points=(p,v)=>{if(p)p.score+=v};
  S.hurt=(p,x,y)=>{
    if(p.st!=="on"||p.inv>0||S.over)return false;
    if(p.shield){p.shield=0;p.inv=1;S.add("shield",p.x,p.y,p.pid);return false}
    p.hp--;p.inv=1.7;S.shake=Math.max(S.shake,.25);S.add("hurt",x==null?p.x:x,y==null?p.y:y,p.pid,p.hp);
    if(p.hp<=0){p.st="down";p.down=1.3;S.add("down",p.x,p.y,p.pid)}return true;
  };
  const up=p=>{p.st="on";p.hp=S.hearts;p.inv=2.6;p.shield=0;p.hit={j:0,a:0,s:0};S.enter(p);S.add("next",p.x,p.y,p.pid)};
  /* somebody is down: the next in line walks up for free, and coming back yourself costs one of the crew's quarters */
  S.people=dt=>{
    S.order.forEach(pid=>{const p=S.players[pid];p.inv=Math.max(0,p.inv-dt);["j","a","s"].forEach(k=>{p.hit[k]=Math.max(0,p.hit[k]-dt)});
      if(p.st!=="down")return;p.down-=dt;if(p.down>0)return;
      const q=S.line.shift();
      if(q&&!S.players[q].been){S.players[q].been=1;up(S.players[q]);p.been=1;p.st="line";S.line.push(pid);return}
      if(q){if(S.quarters>0){S.quarters--;S.add("quarter",800,450,q);up(S.players[q]);p.st="line";S.line.push(pid)}else{S.line.unshift(q);p.st="gone"}return}
      if(S.quarters>0){S.quarters--;S.add("quarter",800,450,pid);up(p)}else p.st="gone";
    });
    if(!S.over&&!S.order.some(p=>["on","down"].includes(S.players[p].st)))S.end(false);
  };
  S.end=won=>{if(S.over)return;S.over=true;S.won=won;S.endT=S.t;S.add(won?"won":"lost",800,450)};
  S.enter=()=>{};
  S.ranks=()=>S.order.slice().sort((a,b)=>S.players[b].score-S.players[a].score);
  S.near=(x,y)=>S.on().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||null;
  S.any=()=>{const l=S.on();return l.length?l[Math.floor(r()*l.length)]:null};
  S.keep=()=>null;
  return S;
}
/* what a computer player's thumbs start as */
const thumbs=p=>p.ai||(p.ai={x:0,y:0,jh:0,j:p.in.j,ah:0,a:p.in.a,s:p.in.s,at:0});
return {W,H,CAP,CABS,clamp,mix,rng,crew,thumbs};
})();
