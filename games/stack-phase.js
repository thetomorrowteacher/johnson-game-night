/* Stack, mode "phase": finish the phases first (Phase 10 with Stack's cards). Everybody climbs the same list of phases.
   A turn: take one card (from the deck or off the pile), lay down the phase if the whole thing is in your hand,
   add cards to groups on the table once you have laid one, then drop a card to end the turn. Cards with the same number drop together.
   After a phase the hand fills back up for the next one. After the last phase it doesn't, and you stop taking cards: get rid of every one to win.
     x.goals   the phases, each a list of [kind, how many]; kind: "set" same number, "run" in order, "col" one color
     x.at      how many phases each player has finished        x.table   the groups on the table, {by, k, v|lo,hi|c, cards}
     x.stage   "take" or "play", for whoever's turn it is      x.skip    who misses their next turn */
(function(){
"use strict";
const HAND=10;
/* the ten phases of the original, in order */
const TEN=[[["set",3],["set",3]],[["set",3],["run",4]],[["set",4],["run",4]],[["run",7]],[["run",8]],[["run",9]],[["set",4],["set",4]],[["col",7]],[["set",5],["set",2]],[["set",5],["set",3]]];
/* shorter climbs: one phase from each group */
const CLIMB={2:[[1,2],[3,4,8]],3:[[1,2],[3,4,8],[5,7,9]],5:[[1,2],[3],[4,8],[5,7],[6,9,10]]};
const PART={set:n=>n+" of a number",run:n=>n+" in a row",col:n=>n+" of one color"};
const words=g=>g.length===2&&g[0].join()===g[1].join()?"two sets of "+g[0][1]:g.map(([k,n])=>PART[k](n)).join(" and ");
(window.GN_STACK=window.GN_STACK||{modes:{}}).modes.phase=function(S){
const {val,num,col,isWild,nice}=S;
function deck(x,k){
  const d=[],add=(c,v,n)=>{for(let i=0;i<n;i++)d.push(c+v+"#"+(k++))};
  for(let t=0;t<Math.ceil(x.order.length/3);t++){S.LIGHT.forEach(c=>{for(let v=1;v<13;v++)add(c,v,2)});add("W","W",10);S.LIGHT.forEach(c=>add(c,"S",1))}
  return {cards:d,twin:{}};
}
/* The cheapest way to make the phase from a hand: {need, use}. need: how many cards are still missing after the wilds. */
function best(goal,hand){
  const W=hand.filter(isWild),N=hand.filter(c=>num(c)!=null);let top=null;
  const ways=(k,n,left)=>{
    const o=[];
    if(k==="run")for(let lo=1;lo+n-1<13;lo++){const cards=[];for(let v=lo;v<lo+n;v++){const c=left.find(q=>num(q)===v);if(c)cards.push(c)}if(cards.length)o.push({k,lo,hi:lo+n-1,cards})}
    else{const by={};left.forEach(c=>{const v=k==="set"?num(c):col(c);(by[v]=by[v]||[]).push(c)});Object.keys(by).forEach(v=>o.push(Object.assign({k,cards:by[v].slice(0,n)},k==="set"?{v:Number(v)}:{c:v})))}
    return o.sort((a,b)=>b.cards.length-a.cards.length);
  };
  (function go(i,left,use,miss){
    if(top&&miss>=top.miss)return;if(i===goal.length){top={miss,use};return}
    const [k,n]=goal[i],o=ways(k,n,left);if(!o.length)return go(i+1,left,use.concat({k,cards:[],none:true}),miss+n+1);
    o.forEach(w=>go(i+1,left.filter(c=>!w.cards.includes(c)),use.concat(w),miss+n-w.cards.length));
  })(0,N,[],0);
  const wild=W.slice(),ok=top.miss<=W.length&&!top.use.some(u=>u.none);
  return {need:Math.max(ok?0:1,top.miss-W.length),use:ok?top.use.map((u,i)=>Object.assign({},u,{cards:u.cards.concat(wild.splice(0,goal[i][1]-u.cards.length))})):null};
}
/* May this card join a group on the table? Returns the group after it joined, or null. */
function join(g,c){
  if(val(c)==="S")return null;const o=Object.assign({},g,{cards:g.cards.concat(c)}),n=num(c);
  if(g.k==="run"){if(g.hi<12&&(isWild(c)||n===g.hi+1))o.hi++;else if(g.lo>1&&(isWild(c)||n===g.lo-1))o.lo--;else return null;return o}
  return isWild(c)||(g.k==="set"?n===g.v:col(c)===g.c)?o:null;
}
/* several cards at once, in whatever order works */
function joinAll(g,cards){let left=cards.slice();while(left.length){const c=left.slice().sort((a,b)=>isWild(a)-isWild(b)).find(q=>join(g,q));if(!c)return null;g=join(g,c);left=left.filter(q=>q!==c)}return g}
const label=g=>g.k==="run"?g.lo+" to "+g.hi:g.k==="set"?g.v+"s":S.COLORS[g.c].name;
const last=(x,p)=>x.at[p]>=x.goals.length;
function deal(x,c){
  const K=S.K,n=String(c.phases==10&&K.H.tour&&!K.H.tour.done?5:c.phases||3); // a trip has no time for all ten
  x.goals=c.goals||(CLIMB[n]?CLIMB[n].map(l=>TEN[K.shuffle(l)[0]-1]):TEN);
  x.at={};x.table=[];x.skip={};x.stage="take";S.refill(x);
  x.order.forEach(p=>{x.at[p]=0;x.hands[p]=x.draw.splice(0,HAND)});
  x.discard=[x.draw.splice(x.draw.findIndex(q=>num(q)!=null),1)[0]];
}
function next(x){S.step(x,1);let g=0;while(x.skip[S.cur(x)]&&g++<20){delete x.skip[S.cur(x)];x.last+=". "+S.K.nameOf(S.cur(x))+" is skipped";S.step(x,1)}x.stage=last(x,S.cur(x))?"play":"take"}
function onAct(x,p){
  const K=S.K,pid=p.pid,hand=x.hands[pid],name=K.nameOf(pid);if(pid!==S.cur(x))return;
  if(x.stage==="take"){
    if(p.type!=="take")return;const top=x.discard[x.discard.length-1];
    if(p.pile){if(!top||val(top)==="S")return;hand.push(x.discard.pop());S.say(x,name+" takes the "+nice(top))}else{S.give(x,pid,1);S.say(x,name+" takes a card")}
    if(hand.length<=HAND)S.give(x,pid,HAND+1-hand.length);
    x.stage="play";K.FX.play("deal");S.push([pid]);S.show();return;
  }
  if(p.type==="lay"&&!last(x,pid)){
    const b=best(x.goals[x.at[pid]],hand);if(!b.use)return;
    /* the groups of the phase before go back under the pile */
    x.table.forEach(g=>{if(g.by===pid)x.discard.unshift(...g.cards)});
    x.table=x.table.filter(g=>g.by!==pid).concat(b.use.map(u=>Object.assign({by:pid},u)));
    const used=[].concat(...b.use.map(u=>u.cards));x.hands[pid]=hand.filter(c=>!used.includes(c));x.at[pid]++;
    if(!last(x,pid))S.give(x,pid,Math.max(0,HAND+1-x.hands[pid].length));
    S.say(x,name+" finished phase "+x.at[pid]+" of "+x.goals.length+"!"+(last(x,pid)?" Now get rid of every card.":""));K.cue("reward","solve");
    S.push([pid]);if(!x.hands[pid].length)return S.finish(pid);S.show();return;
  }
  const cards=Array.isArray(p.cards)?p.cards.map(String):[];if(!cards.length||new Set(cards).size!==cards.length||cards.some(c=>!hand.includes(c)))return;
  const drop=()=>{cards.forEach(c=>hand.splice(hand.indexOf(c),1))};
  if(p.type==="hit"&&x.at[pid]){
    const i=x.table.findIndex(g=>g.by===p.by&&g.cards[0]===p.id),g=i<0?null:joinAll(x.table[i],cards);if(!g)return;
    if(cards.length===hand.length&&!last(x,pid))return;
    drop();x.table[i]=g;S.say(x,name+" adds "+cards.map(nice).join(", ")+" to "+K.nameOf(g.by)+"'s "+label(g));K.FX.play("flip");
    S.push([pid]);if(!hand.length)return S.finish(pid);S.show();return;
  }
  if(p.type==="drop"){
    if(cards.some(c=>val(c)!==val(cards[0])))return;const skip=val(cards[0])==="S";
    if(skip&&(cards.length>1||p.target===pid||!x.order.includes(p.target)))return;
    drop();x.discard.push(...cards);if(skip)x.skip[p.target]=true;
    S.say(x,name+" drops "+(cards.length>1?cards.length+"× "+val(cards[0]):nice(cards[0]))+(skip?" on "+K.nameOf(p.target)+"!":""));K.FX.play(skip?"reject":cards.length>1?"solve":"flip");
    S.push([pid]);if(!hand.length&&last(x,pid))return S.finish(pid);next(x);S.show();
  }
}
function cpu(x,pid){
  const K=S.K;if(pid!==S.cur(x)||!K.cpu.soon(pid,"p"+x.n,1.2,2.6))return null;
  const h=x.hands[pid],end=last(x,pid),goal=x.goals[x.at[pid]],top=x.discard[x.discard.length-1];
  const hits=c=>x.at[pid]?x.table.find(g=>join(g,c)):null;
  if(x.stage==="take")return {type:"take",pile:!!top&&val(top)!=="S"&&(isWild(top)||(best(goal,h.concat(top)).need<best(goal,h).need))};
  if(!end&&best(goal,h).use)return {type:"lay"};
  const hit=h.find(c=>(end||!isWild(c)&&h.length>1&&best(goal,h.filter(q=>q!==c)).need<=best(goal,h).need)&&hits(c));
  if(hit){const g=hits(hit);return {type:"hit",by:g.by,id:g.cards[0],cards:[hit]}}
  const s=h.find(c=>val(c)==="S");if(s)return {type:"drop",cards:[s],target:x.order.filter(o=>o!==pid).sort((a,b)=>x.at[b]-x.at[a]||x.hands[a].length-x.hands[b].length)[0]};
  const pool=h.filter(c=>!isWild(c)),from=pool.length?pool:h,now=c=>end?-num(c):best(goal,h.filter(q=>q!==c)).need*20-num(c),c=from.slice().sort((a,b)=>now(a)-now(b))[0];
  return {type:"drop",cards:end?from.filter(q=>val(q)===val(c)):[c]};
}
const tag=(x,p)=>{const e=x.extra,i=x.order.indexOf(p),a=e.at[p]||0;return a>=e.goals.length?x.counts[i]+(x.counts[i]===1?" card left!":" cards left"):"Phase "+(a+1)};
function groupsEl(x,rn,pick){
  const el=S.K.el,box=el("div",{class:"uno-laid"}),e=x.extra;
  x.order.forEach(p=>{const l=e.table.filter(g=>g.by===p);if(!l.length)return;
    box.append(el("div",{class:"uno-laid-p"},el("b",{text:rn(p)}),...l.map(g=>{const ok=pick&&pick(g),cs=S.sortHand(g.cards.filter(c=>!isWild(c))).sort((a,b)=>num(a)-num(b)).concat(g.cards.filter(isWild));
      return el(ok?"button":"div",{type:ok?"button":null,class:"uno-group"+(ok?" ok":""),"aria-label":rn(p)+"'s "+label(g),onclick:ok||null},el("small",{text:label(g)}),el("span",{class:"uno-mini"},...cs.map(c=>S.cardEl(c))))})))});
  return box;
}
/* ---------- the phone ---------- */
let sel=[];
function phone(v,x,hand,o){
  const K=S.K,el=K.el,e=x.extra,mine=x.order[x.turn]===o.me,a=e.at[o.me]||0,end=a>=e.goals.length,play=mine&&e.stage==="play"&&o.fresh,top=x.top[x.top.length-1];
  sel=sel.filter(c=>hand.includes(c));if(!play)sel=[];const b=end?null:best(e.goals[a],hand);
  v.append(el("div",{class:"panel uno-goal"},el("p",{class:"eyebrow",text:end?"Every phase done":"Phase "+(a+1)+" of "+e.goals.length}),el("p",{class:"big-msg",text:end?"Get rid of every card":"Get "+words(e.goals[a])}),
    end?null:el("p",{class:"sub",text:b.use?"You have it!":"You need "+b.need+(b.need===1?" more card.":" more cards.")})),S.table(x,o.rn,false));
  v.append(el("p",{class:"status on-felt"+(mine?" your-turn":""),text:!mine?o.rn(x.order[x.turn])+"'s turn.":e.stage==="take"?"Your turn! Take a card.":"Drop a card to end your turn."}));
  const acts=el("div",{class:"uno-acts"}),act=(t,d)=>{K.act(t,d);sel=[];K.FX.vibrate(15)};
  if(mine&&e.stage==="take"){
    acts.append(el("button",{class:"btn-big got-btn",text:"Take from the deck",onclick:()=>act("take",{})}));
    if(top&&val(top)!=="S")acts.append(el("button",{class:"btn-felt",text:"Take the "+nice(top),onclick:()=>act("take",{pile:true})}));
  }
  if(play&&b&&b.use)acts.append(el("button",{class:"btn-big got-btn",text:"Lay down phase "+(a+1)+"!",onclick:()=>act("lay",{})}));
  if(play&&sel.length){
    const same=sel.every(c=>val(c)===val(sel[0]));
    if(same&&val(sel[0])==="S")acts.append(el("p",{class:"sub",text:"Skip who?"}),S.whoRow(x,o.rn,o.me,t=>act("drop",{cards:[sel[0]],target:t})));
    else if(same)acts.append(el("button",{class:b&&b.use?"btn-felt":"btn-big",text:"Drop "+(sel.length>1?sel.length+" cards":nice(sel[0])),onclick:()=>act("drop",{cards:sel.slice()})}));
  }
  const row=el("div",{class:"hand uno-hand"});
  hand.forEach(c=>{const on=sel.includes(c);row.append(S.cardEl(c,{button:true,sel:on,onclick:()=>{if(!play){K.FX.play("reject");return}sel=on?sel.filter(q=>q!==c):sel.concat(c);K.FX.play("tap");K.renderPlayer()}}))});
  v.append(row,acts);
  const can=play&&a&&sel.length&&(end||sel.length<hand.length);
  if(e.table.length)v.append(el("div",{class:"panel"},el("h3",{text:"On the table"}),a?el("p",{class:"sub",text:can?"Tap a group that lights up to add your cards.":"Pick cards on your turn to add them here."}):el("p",{class:"sub",text:"Finish a phase first. Then you can add cards here."}),groupsEl(x,o.rn,g=>can&&joinAll(g,sel)?()=>act("hit",{by:g.by,id:g.cards[0],cards:sel.slice()}):null)));
}
return {deal,deck,onAct,cpu,phone,tag,won:" finished every phase! 🏆",
  pub:x=>({goals:x.goals,at:x.at,table:x.table,stage:x.stage}),
  title:x=>{const a=Math.min(x.goals.length-1,Math.max(...x.order.map(p=>x.at[p])));return "phase "+(a+1)+" is "+words(x.goals[a])},
  tv(main,x,n){if(x.extra.table.length)main.append(groupsEl(x,n))},
  left:(x,p)=>{const a=x.at[p],c=x.hands[p].length;return {n:(x.goals.length-a)*100+c,text:a>=x.goals.length?c+(c===1?" card left":" cards left"):a+" of "+x.goals.length+" phases"}},
  tips:()=>["Take one card, then drop one card. That's a turn.","Have the whole phase in your hand? Lay it down, and your hand fills up for the next one.","Once you've finished a phase you can add cards to any group on the table.","Cards with the same number drop together. A Skip makes somebody miss a turn.","After the last phase you stop taking cards. Get rid of every one to win."],
  _:{best,join,joinAll,TEN}};
};
})();
