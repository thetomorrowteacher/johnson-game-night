/* Stack, mode "count": count to 12 and empty your stash first (Skip-Bo with Stack's cards).
   Everybody has a stash with only the top card showing, five cards in hand, and four piles of their own to put cards down on.
   Four piles in the middle count up from 1 to 12. Any top card can go there: stash, hand or your own piles. Wilds are any number.
   Putting a hand card down on one of your own piles ends the turn. +2 puts two cards under somebody's stash, Skip skips somebody.
     x.stash[pid]  cards, the last one is the top      x.side[pid]  four piles, the last card of each is the top
     x.build       four of {n, cards}: n is the number it has reached       x.skip  who misses their next turn */
(function(){
"use strict";
(window.GN_STACK=window.GN_STACK||{modes:{}}).modes.count=function(S){
const {val,num,isWild,nice}=S,HAND=5,ends=a=>a[a.length-1]||null,act2=c=>val(c)==="S"||val(c)==="D2";
const fits=(c,n)=>!!c&&(isWild(c)||num(c)===n+1);
function deck(x,k){
  const d=[],add=(c,v,n)=>{for(let i=0;i<n;i++)d.push(c+v+"#"+(k++))};
  for(let t=0;t<(x.order.length>6?2:1);t++){S.LIGHT.forEach(c=>{for(let v=1;v<13;v++)add(c,v,3);add(c,"D2",1);add(c,"S",1)});add("W","W",18)}
  return {cards:d,twin:{}};
}
function deal(x,c){
  x.stash={};x.side={};x.skip={};x.build=[0,1,2,3].map(()=>({n:0,cards:[]}));S.refill(x);
  /* only cards that count go in a stash */
  x.order.forEach(p=>{const s=[];while(s.length<(Number(c.stash)||8)){const i=x.draw.findIndex(q=>!act2(q));s.push(x.draw.splice(i,1)[0])}x.stash[p]=s;x.side[p]=[[],[],[],[]]});
  x.order.forEach(p=>x.hands[p]=x.draw.splice(0,HAND));fill(x,S.cur(x));
}
const fill=(x,p)=>S.give(x,p,Math.max(0,HAND-x.hands[p].length));
function next(x){S.step(x,1);let g=0;while(x.skip[S.cur(x)]&&g++<20){delete x.skip[S.cur(x)];x.last+=". "+S.K.nameOf(S.cur(x))+" is skipped";S.step(x,1)}fill(x,S.cur(x))}
function onAct(x,p){
  const K=S.K,pid=p.pid,hand=x.hands[pid],name=K.nameOf(pid);if(pid!==S.cur(x))return;
  const c=String(p.card||""),to=Number(p.to);
  const refill=()=>{if(!hand.length){fill(x,pid);x.last+=". Five new cards!"}};
  if(p.type==="put"&&x.build[to]){
    const b=x.build[to],piles=[x.stash[pid],...x.side[pid]],i=piles.findIndex(a=>ends(a)===c),from=i>=0?piles[i]:hand;
    if(!from.includes(c)||!fits(c,b.n))return;from.splice(from.indexOf(c),1);b.cards.push(c);b.n++;
    S.say(x,name+" plays "+(isWild(c)?"a wild as "+b.n:b.n)+(i===0?" from the stash! "+from.length+" left":""));K.FX.play(i===0?"accept":"flip");
    if(b.n===12){x.discard.push(...b.cards);x.build[to]={n:0,cards:[]};x.last+=". That's 12! The pile clears";K.cue("reward","solve")}
    if(i===0&&!from.length){S.push([pid]);return S.finish(pid)}
    refill();if(from===hand)S.push([pid]);S.show();return;
  }
  if(p.type==="mean"&&hand.includes(c)&&act2(c)&&p.target!==pid&&x.order.includes(p.target)){
    hand.splice(hand.indexOf(c),1);x.discard.push(c);
    if(val(c)==="S"){x.skip[p.target]=true;S.say(x,name+" skips "+K.nameOf(p.target)+"!");K.FX.play("reject")}
    else{const two=[];while(two.length<2){const d=S.drawOne(x);if(act2(d))x.discard.unshift(d);else two.push(d)}x.stash[p.target].unshift(...two);S.say(x,name+" slides 2 cards under "+K.nameOf(p.target)+"'s stash!");K.FX.play("vote")}
    refill();S.push([pid]);S.show();return;
  }
  if(p.type==="down"&&hand.includes(c)&&x.side[pid][to]){
    hand.splice(hand.indexOf(c),1);x.side[pid][to].push(c);S.say(x,name+" puts down a "+nice(c));K.FX.play("flip");
    next(x);S.push([pid,S.cur(x)]);S.show();
  }
}
/* Plays its stash whenever it can, and only moves a pile along when that gets it closer to its stash card. */
function cpu(x,pid){
  const K=S.K;if(pid!==S.cur(x)||!K.cpu.soon(pid,"c"+x.n,.9,2))return null;
  const h=x.hands[pid],top=ends(x.stash[pid]),B=x.build,to=c=>B.findIndex(b=>fits(c,b.n)),put=(c,i)=>({type:"put",card:c,to:i});
  if(to(top)>=0)return put(top,isWild(top)?B.map((b,i)=>[b.n,i]).sort((a,b)=>b[0]-a[0])[0][1]:to(top));
  const mean=h.find(act2);if(mean)return {type:"mean",card:mean,target:x.order.filter(o=>o!==pid).sort((a,b)=>x.stash[a].length-x.stash[b].length)[0]};
  const goal=isWild(top)?1:num(top),open=x.side[pid].map(ends).filter(Boolean).concat(h),plain=open.filter(c=>!isWild(c)&&num(c)!=null),wild=open.filter(isWild);
  /* can a pile be walked up to the stash card with what is showing? */
  let way=null;B.forEach((b,i)=>{let w=0,first=null,ok=b.n<goal,used=[];for(let v=b.n+1;v<goal&&ok;v++){const c=plain.find(q=>num(q)===v);if(!c){w++;const j=wild[w-1];if(!j)ok=false;first=first||j}else{used.push(c);first=first||c}}if(ok&&first&&(!way||w<way.w))way={w,i,first}});
  if(way)return put(way.first,way.i);
  const soft=plain.find(c=>{const i=to(c);return i>=0&&(h.includes(c)||B[i].n+1<goal)&&(B[i].n>=goal||B[i].n+1<goal)});if(soft)return put(soft,to(soft));
  const nums=h.filter(c=>num(c)!=null),c=(nums.length?nums:h).slice().sort((a,b)=>num(b)-num(a))[0],sd=x.side[pid],same=sd.findIndex(a=>a.length&&val(ends(a))===val(c)),free=sd.findIndex(a=>!a.length),step=sd.findIndex(a=>a.length&&num(ends(a))===num(c)+1);
  return {type:"down",card:c,to:same>=0?same:step>=0?step:free>=0?free:sd.map((a,i)=>[a.length,i]).sort((a,b)=>a[0]-b[0])[0][1]};
}
const tag=(x,p)=>{const n=x.extra.stash[p][0];return n+(n===1?" left!":" left")};
/* the four piles in the middle; pick(i): what a tap does, or null */
function middle(x,pick){
  const el=S.K.el;return el("div",{class:"uno-build"},...x.extra.build.map(([n,c],i)=>{const go=pick&&pick(i);
    return el(go?"button":"div",{type:go?"button":null,class:"uno-spot"+(go?" ok":""),"aria-label":"Pile "+(i+1)+", needs "+(n+1),onclick:go||null},c?S.cardEl(c,{badge:isWild(c)?n:null}):el("div",{class:"uc empty"}),el("small",{text:"Needs "+(n+1)}))}));
}
/* ---------- the phone ---------- */
let sel=null;
function phone(v,x,hand,o){
  const K=S.K,el=K.el,e=x.extra,mine=x.order[x.turn]===o.me&&o.fresh,[left,top]=e.stash[o.me],side=e.side[o.me];
  if(!mine||sel&&![top,...side.map(s=>s[1]),...hand].includes(sel))sel=null;
  const inHand=sel&&hand.includes(sel),mean=sel&&act2(sel),act=(t,d)=>{K.act(t,Object.assign({card:sel},d));sel=null;K.FX.vibrate(15);K.renderPlayer()};
  const src=(c,cls)=>S.cardEl(c,{button:true,sel:sel===c,cls,dim:mine&&!sel&&!hand.includes(c)&&!e.build.some(b=>fits(c,b[0])),onclick:()=>{if(!mine){K.FX.play("reject");return}sel=sel===c?null:c;K.FX.play("tap");K.renderPlayer()}});
  v.append(el("p",{class:"status on-felt"+(mine?" your-turn":""),text:!mine?o.rn(x.order[x.turn])+"'s turn.":!sel?"Your turn! Tap a card, then tap where it goes.":mean?"Pick who gets it.":e.build.some(b=>fits(sel,b[0]))?"Tap a pile that lights up.":inHand?"It doesn't fit yet. Put it on one of your piles to end your turn.":"That one doesn't fit yet."}),
    middle(x,i=>sel&&!mean&&fits(sel,e.build[i][0])?()=>act("put",{to:i}):null));
  if(mean)v.append(el("p",{class:"sub",text:val(sel)==="S"?"Skip who?":"Two cards under whose stash?"}),S.whoRow(x,o.rn,o.me,t=>act("mean",{target:t})));
  v.append(el("div",{class:"uno-mine"},
    el("div",{class:"uno-stash"},el("b",{text:"Your stash"}),src(top,"stash"),el("small",{text:left+(left===1?" card left":" cards left")})),
    el("div",{class:"uno-own"},el("b",{text:"Your piles"}),el("div",{class:"uno-build"},...side.map(([n,c],i)=>{const go=inHand&&!mean?()=>act("down",{to:i}):null;
      return el("div",{class:"uno-spot"+(go?" ok end":"")},c&&!go?src(c):go?el("button",{type:"button",class:"uno-put","aria-label":"Put it down on your pile "+(i+1)+" and end your turn",onclick:go},c?S.cardEl(c):el("div",{class:"uc empty"})):el("div",{class:"uc empty"}),el("small",{text:n>1?n+" cards":go?"End turn":" "}))})))));
  const row=el("div",{class:"hand uno-hand"});hand.forEach(c=>row.append(src(c)));v.append(el("b",{class:"on-felt",text:"Your hand"}),row);
}
function table(x,rn,big){
  const el=S.K.el,t=el("div",{class:"uno-table count"+(big?" big":"")},middle(x));
  if(big)t.append(el("div",{class:"uno-stashes"},...x.order.map((p,i)=>el("div",{class:"uno-stash"+(i===x.turn?" turn":"")},el("b",{text:rn(p).replace(/^CPU /,"")}),x.extra.stash[p][1]?S.cardEl(x.extra.stash[p][1]):el("div",{class:"uc empty"})))));
  return t;
}
return {deal,deck,onAct,cpu,phone,table,tag,won:" emptied the stash! 🏆",title:()=>"count to 12",
  pub:x=>({build:x.build.map(b=>[b.n,ends(b.cards)]),stash:Object.fromEntries(x.order.map(p=>[p,[x.stash[p].length,ends(x.stash[p])]])),side:Object.fromEntries(x.order.map(p=>[p,x.side[p].map(a=>[a.length,ends(a)])]))}),
  left:(x,p)=>{const n=x.stash[p].length;return {n,text:n+(n===1?" card left":" cards left")}},
  tips:()=>["Empty your stash first and you win. You only see its top card.","The four piles in the middle count from 1 to 12. Play from your stash, your hand or your own piles.","Out of moves? Put a hand card on one of your own piles. That ends your turn.","Use all five hand cards and you get five more.","+2 slides two cards under somebody's stash. Skip skips whoever you pick."]};
};
})();
