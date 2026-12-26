/* Rent's Due, the rules. No drawing and no page in here, so tools/rent-check.js can play whole games in node.
   x is the whole table and nothing but plain data, so it can be saved and sent:
     x.u      [{id,pids,cash,pos,jail,dbl,cut,party}]  the players, or crews that share a token
     x.own    {deed: unit number}     x.lv {deed: floors 0-4}     x.pawn {deed: 1}     x.map[space] = deed or a corner's name
     x.step   {k, u, until, ...}      what the table is waiting for:
              news · roll · toss (dice in the air) · pick (which way to go) · walk · buy · bid · sold · card · owe · next · over
     x.fx     [{n, k, ...}]           what just happened, for the TV to act out; x.log the same in words
   Everything goes through act(x, unit, action, now) and tick(x, now). Money only moves through pay(), so nothing gets lost. */
window.GN_RENTSIM=(function(){
"use strict";
const R=window.GN_RENT,N=28;
const START=900,HOME=200,BAIL=50,FRESH=400,MAXBID=9999;
const T={news:4200,roll:26000,toss:1500,pick:11000,hop:230,buy:16000,bid:15000,sold:2600,card:3800,owe:30000,next:1300,away:3500};
const rule=x=>R.BY[x.b].rule.id,where=(x,d)=>x.map.indexOf(d);
const hoodOf=R.hood,sum=a=>a.reduce((p,q)=>p+q,0);
let rnd=Math.random;const pick=a=>a[Math.floor(rnd()*a.length)],die=()=>1+Math.floor(rnd()*6);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* units: [{id,pids,perk:{cash,cut,fix}}] */
function make(b,units,o,now){
  o=o||{};
  const x={b,rounds:o.rounds||10,round:0,turn:-1,map:R.LAY.slice(),own:{},lv:{},pawn:{},pot:0,news:null,hot:-1,quiet:{},off:-1,herd:-1,drag:b==="dragon"?18:-1,offers:[],on:0,fx:[],fn:0,log:[],deck:[],lost:[],
    u:units.map((q,i)=>({id:q.id,pids:q.pids.slice(),cash:START+(q.perk&&q.perk.cash||0),pos:0,jail:0,dbl:0,cut:2+(q.perk&&q.perk.cut||0),fix:q.perk&&q.perk.fix||0,party:0,paid:0,got:0}))};
  /* everybody starts with two streets in two different neighborhoods, worth about the same */
  const n=x.u.length,lo=shuffle([0,1,2,3,4,5,6,7,8]),hi=shuffle([9,10,11,12,13,14,15,16,17]);
  x.u.forEach((u,i)=>{const a=lo[i%9],c=hi[i%9];x.own[a]=i;x.own[c]=i;u.cash+=Math.round((360-R.price(a)-R.price(c))/2/10)*10});
  newRound(x,now);return x;
}
const live=x=>x.u.map((u,i)=>i);
const deeds=(x,i)=>Object.keys(x.own).map(Number).filter(d=>x.own[d]===i).sort((a,b)=>a-b);
const open=x=>[...Array(21).keys()].filter(d=>x.own[d]==null);
const count=(x,i,d)=>R.mates(d).filter(m=>x.own[m]===i).length;
/* two streets out of three: rent doubles and two floors go up. All three: triple, and four floors */
const cap=(x,d)=>{if(d>17||x.own[d]==null)return 0;const n=count(x,x.own[d],d);return n===3?4:n===2?2:0};
const floorCost=(x,i,d)=>Math.max(10,Math.round(R.BUILD[hoodOf(d)]*(x.news==="build"?.5:1)*(1-.1*(x.u[i].fix||0))/5)*5);
const cost=(x,d)=>Math.round(R.price(d)*(x.news==="sale"?.75:1)/5)*5;
const pawnFor=d=>Math.round(R.price(d)/2/5)*5,redeem=d=>Math.round(R.price(d)*.6/5)*5;
function rent(x,d){
  const o=x.own[d];if(o==null||x.pawn[d]||x.quiet[d])return 0;const h=hoodOf(d);
  if(d>17){let r=R.DOCKRENT[count(x,o,d)-1]*(x.news==="docks"?2:1);return Math.round(r*(rule(x)==="rich"?1.5:1))}
  if(x.off===h||x.flood===h)return 0;
  const n=count(x,o,d),l=x.lv[d]||0;let r=R.RENT[h]*(d%3===2?1.15:1)*(n>1?n:1)*(l?R.UP[l]/(n>1?n*.75:1):1);
  if(x.hot===h)r*=2;if(x.herd===h)r*=3;if(rule(x)==="rich")r*=1.5;return Math.round(r/2)*2;
}
const worth=(x,i)=>x.u[i].cash+sum(deeds(x,i).map(d=>(x.pawn[d]?pawnFor(d):R.price(d))+(x.lv[d]||0)*(d<18?R.BUILD[hoodOf(d)]:0)));
/* everything that could be turned into cash right now */
const raise=(x,i)=>sum(deeds(x,i).map(d=>(x.lv[d]||0)*sellFor(d)+(x.pawn[d]?0:pawnFor(d))));
const sellFor=d=>Math.round(R.BUILD[hoodOf(d)]/2/5)*5;
const rank=x=>x.u.map((u,i)=>i).sort((a,b)=>worth(x,b)-worth(x,a));

const fx=(x,k,o)=>{x.fx.push(Object.assign({n:++x.fn,k},o||{}));if(x.fx.length>14)x.fx.shift()};
const say=(x,i,t,k)=>{x.log.unshift({u:i,t,k:k||""});if(x.log.length>9)x.log.pop()};
const name=(x,d)=>d<18?R.BY[x.b].lots[d]:R.BY[x.b].docks[d-18];
const step=(x,k,ms,now,o)=>{x.step=Object.assign({k,at:now,until:now+ms,id:++x.on},o||{})};

/* ---------- money ---------- */
/* to: a unit number, "bank" or "pot". Returns true if it went through now; otherwise the table waits in "owe" */
function pay(x,i,n,to,why,now,then){
  const u=x.u[i];if(n<=0)return true;
  if(u.cash>=n){u.cash-=n;give(x,to,n);u.paid+=n;fx(x,"pay",{u:i,to,n});return true}
  step(x,"owe",T.owe,now,{u:i,n,to,why,then:then||"next"});fx(x,"owe",{u:i,n});return false;
}
function give(x,to,n){if(to==="bank")return;if(to==="pot"){x.pot+=n;return}x.u[to].cash+=n;x.u[to].got+=n}
function settle(x,now){
  const s=x.step,u=x.u[s.u];if(u.cash<s.n)return false;const t=s.then;u.cash-=s.n;u.paid+=s.n;give(x,s.to,s.n);fx(x,"pay",{u:s.u,to:s.to,n:s.n});after(x,t,s.u,now);return true;
}
/* sell floors first from the dearest street, then pawn, until the bill is covered */
function autoRaise(x,i,n){
  const u=x.u[i];let g=99;
  while(u.cash<n&&g--){const b=deeds(x,i).filter(d=>x.lv[d]).sort((p,q)=>x.lv[q]-x.lv[p])[0];const p=deeds(x,i).filter(d=>!x.pawn[d]&&!x.lv[d]).sort((a,b)=>count(x,i,a)-count(x,i,b)||R.price(a)-R.price(b))[0];
    if(p!=null&&(b==null||count(x,i,p)<2)){x.pawn[p]=1;u.cash+=pawnFor(p)}else if(b!=null){x.lv[b]--;u.cash+=sellFor(b)}else if(p!=null){x.pawn[p]=1;u.cash+=pawnFor(p)}else break}
  return u.cash>=n;
}
/* Can't cover it even with everything sold: the streets go back on the market, a chance is gone, and the bank spots them a fresh start */
function broke(x,now){
  const s=x.step,i=s.u,u=x.u[i];autoRaise(x,i,Infinity);const got=Math.min(s.n,u.cash);give(x,s.to,got);u.cash=FRESH;u.paid+=got;
  deeds(x,i).forEach(d=>{delete x.own[d];delete x.lv[d];delete x.pawn[d];delete x.quiet[d]});x.offers=x.offers.filter(o=>o.a!==i&&o.b!==i);
  x.lost.push(i);fx(x,"broke",{u:i});say(x,i,"is flat broke. The bank fronts $"+FRESH+" to start over","bad");
  after(x,"next",i,now);
}
/* the plugin takes a chance from everybody in x.lost; when one of them has none left it calls close(), and the richest player wins */

/* ---------- rounds and turns ---------- */
function over(x,now){step(x,"over",0,now);x.done=true;fx(x,"over")}
function newRound(x,now){
  x.round++;x.quiet={};x.news=null;x.hot=x.off=-1;const nm=R.BY[x.b].hood,l=[];
  if(x.round>x.rounds)return over(x,now);
  const r=rule(x);
  if(r==="flood"){let h;do h=Math.floor(rnd()*6);while(h===x.flood);x.flood=h;l.push("High water in "+nm[h]+". No rent there this round.");fx(x,"flood",{h})}
  if(r==="herd"){let h;do h=Math.floor(rnd()*6);while(h===x.herd);x.herd=h;l.push("The herd camped in "+nm[h]+". Rent there is tripled.");fx(x,"herd",{h})}
  if(r==="swap"&&x.round>1){const s=shuffle(x.map.map((d,i)=>i).filter(i=>typeof x.map[i]==="number")).slice(0,2);[x.map[s[0]],x.map[s[1]]]=[x.map[s[1]],x.map[s[0]]];l.push(name(x,x.map[s[0]])+" and "+name(x,x.map[s[1]])+" just traded spots.");fx(x,"swap",{a:s[0],b:s[1]})}
  if(r==="dragon"&&x.round>1){const m=die()+die();x.drag=(x.drag+m)%N;const d=x.map[x.drag];let t="The dragon flew over to "+(typeof d==="number"?name(x,d):d==="card"?"a corner nobody owns":R.CORNER[d].name)+".";
    if(x.lv[d]){x.lv[d]--;t+=" He stomped a floor off it.";fx(x,"stomp",{d})}l.push(t);fx(x,"dragon",{to:x.drag})}
  if(x.round>1&&!l.length||x.round>1&&x.round%3===0){
    const k=pick(R.NEWS.filter(k=>k[0]!==x.lastNews&&!(k[0]==="sale"&&(open(x).length<4||r==="bidall"))&&!(k[0]==="cut"&&r==="bounce")&&!(k[0]==="build"&&!live(x).some(i=>deeds(x,i).some(d=>cap(x,d))))));
    const h=Math.floor(rnd()*6);x.news=x.lastNews=k[0];l.push(k[1].replace("%",nm[h]));
    if(k[0]==="hot")x.hot=h;if(k[0]==="quiet")x.off=h;if(k[0]==="check")live(x).forEach(i=>{x.u[i].cash+=60});if(k[0]==="cut")live(x).forEach(i=>{x.u[i].cut++});if(k[0]==="pot")x.pot+=100;fx(x,"news",{t:k[0],h});
  }
  x.head=l;x.turn=-1;
  if(l.length)step(x,"news",T.news+(l.length-1)*2200,now);else endTurn(x,now);
}
function endTurn(x,now){
  if(x.done)return;const i=x.turn+1;
  if(i>=x.u.length)return newRound(x,now);x.turn=i;x.u[i].dbl=0;startRoll(x,i,now);
}
function startRoll(x,i,now){step(x,"roll",T.roll,now,{u:i,who:x.u[i].pids[(x.round-1)%x.u[i].pids.length]})}
/* what comes after a bill, a card or a sale. "again": doubles roll one more time */
function after(x,t,i,now){step(x,"next",T.next,now,{u:i})}
function goNext(x,now){const i=x.step.u,u=x.u[i];if(u.again&&!u.jail){u.again=0;return startRoll(x,i,now)}u.again=0;endTurn(x,now)}

function throwDice(x,now,forced){
  const i=x.step.u,a=forced?forced[0]:die(),b=forced?forced[1]:die();fx(x,"dice",{u:i,a,b});step(x,"toss",T.toss,now,{u:i,a,b});
}
function landed(x,now){
  const s=x.step,i=s.u,u=x.u[i],{a,b}=s,twin=a===b;
  if(u.jail){
    if(twin){u.jail=0;say(x,i,"rolled doubles and walked right out")}
    else if(++u.jail>2){u.jail=0;const n=Math.min(BAIL,u.cash);u.cash-=n;x.pot+=n;say(x,i,"paid $"+n+" and got up")}
    else{say(x,i,"is still sitting down");return after(x,"next",i,now)}
    return walk(x,i,a+b,now);
  }
  if(twin){u.dbl++;if(u.dbl>2){say(x,i,"rolled doubles three times. Big Mama saw it","bad");return sit(x,i,now)}u.again=1}
  const ways=[{w:"both",n:a+b}];if((u.cut>0||rule(x)==="bounce")&&!twin)ways.push({w:"a",n:a},{w:"b",n:b});
  if(ways.length>1)return step(x,"pick",T.pick,now,{u:i,ways:ways.map(q=>[q.w,q.n,(u.pos+q.n)%N])});
  walk(x,i,a+b,now);
}
function sit(x,i,now){const u=x.u[i];u.pos=8;u.jail=1;u.again=0;u.dbl=0;fx(x,"sit",{u:i});after(x,"next",i,now)}
function walk(x,i,n,now,how){const u=x.u[i],from=u.pos;u.pos=(from+n+N)%N;fx(x,"hop",{u:i,from,n,how:how||""});if(n>0&&from+n>=N)porch(x,i);step(x,"walk",Math.min(12,Math.abs(n))*T.hop+650,now,{u:i})}
function porch(x,i){
  const u=x.u[i],n=rule(x)==="rich"?300:HOME;u.cash+=n;fx(x,"home",{u:i,n});
  if(rule(x)==="parade"){live(x).forEach(j=>{x.u[j].cash+=40});fx(x,"parade",{u:i});say(x,i,"passed the Porch. $"+n+", and the whole street got $40","good")}else say(x,i,"passed the Porch. $"+n,"good");
}
function arrive(x,now){
  const i=x.step.u,u=x.u[i],d=x.map[u.pos];
  if(x.drag===u.pos&&!x.step.toll){const n=Math.min(60,u.cash);u.cash-=n;x.pot+=n;fx(x,"toll",{u:i,n});say(x,i,"paid the dragon $"+n,"bad")}
  if(d==="porch"||d==="sit")return after(x,"next",i,now);
  if(d==="cookout"){const n=x.pot;x.pot=0;u.cash+=n;if(n){fx(x,"pot",{u:i,n});say(x,i,"took the plate money. $"+n,"good")}return after(x,"next",i,now)}
  if(d==="mama"){say(x,i,"heard all three names. Go sit down","bad");return sit(x,i,now)}
  if(d==="card")return draw(x,i,now);
  if(d>17&&rule(x)==="ride"&&!x.step.rode){const nx=where(x,18+(d-17)%3);return step(x,"pick",T.pick,now,{u:i,train:1,ways:[["stay",0,u.pos],["ride",(nx-u.pos+N)%N,nx]]})}
  deal(x,i,d,now);
}
function deal(x,i,d,now){
  const o=x.own[d];
  if(o==null){if(rule(x)==="bidall")return auction(x,d,i,now);if(x.u[i].cash<cost(x,d)&&x.u[i].cash+raise(x,i)<cost(x,d))return auction(x,d,i,now);return step(x,"buy",T.buy,now,{u:i,d,n:cost(x,d)})}
  if(o===i)return after(x,"next",i,now);
  const n=rent(x,d);if(!n){say(x,i,"landed on "+name(x,d)+". No rent today","good");return after(x,"next",i,now)}
  say(x,i,"owes $"+n+" at "+name(x,d),n>150?"bad":"");fx(x,"rent",{u:i,to:o,d,n});if(pay(x,i,n,o,"rent",now))after(x,"next",i,now);
}

/* ---------- auctions: one secret bid from everybody, all at once ---------- */
function auction(x,d,i,now){const l=live(x).filter(j=>x.u[j].cash>=10);if(!l.length)return after(x,"next",i,now);step(x,"bid",T.bid,now,{u:i,d,bids:{},in:l});fx(x,"auction",{d})}
function hammer(x,now){
  const s=x.step,l=Object.entries(s.bids).map(([j,n])=>[+j,n]).filter(([j,n])=>n>0&&x.u[j].cash>=n).sort((a,b)=>b[1]-a[1]);
  let w=null;if(l.length){const top=l.filter(q=>q[1]===l[0][1]),q=pick(top);w=q[0];x.u[w].cash-=q[1];x.u[w].paid+=q[1];x.own[s.d]=w;fx(x,"buy",{u:w,d:s.d,n:q[1]});say(x,w,"won "+name(x,s.d)+" for $"+q[1],"good")}else say(x,s.u,"left "+name(x,s.d)+" on the table. No bids");
  step(x,"sold",T.sold,now,{u:s.u,d:s.d,w,l,none:w==null});
}

/* ---------- cards ---------- */
function draw(x,i,now){if(!x.deck.length)x.deck=shuffle(R.CARDS.map((c,j)=>j));const c=x.deck.pop();fx(x,"card",{u:i,c});step(x,"card",T.card,now,{u:i,c})}
function play(x,now){
  const i=x.step.u,u=x.u[i],c=R.CARDS[x.step.c][1],end=()=>after(x,"next",i,now),mine=deeds(x,i);
  if(c.cash>0){u.cash+=c.cash;fx(x,"home",{u:i,n:c.cash})}
  if(c.cash<0)return pay(x,i,-c.cash,"pot","card",now)&&end();
  if(c.each>0){let t=0;live(x).forEach(j=>{if(j===i)return;const n=Math.min(c.each,x.u[j].cash);x.u[j].cash-=n;t+=n});u.cash+=t;fx(x,"home",{u:i,n:t})}
  if(c.each<0){const l=live(x).filter(j=>j!==i),n=Math.min(-c.each,Math.floor(u.cash/l.length));l.forEach(j=>{u.cash-=n;x.u[j].cash+=n});fx(x,"pay",{u:i,to:"all",n:n*l.length})}
  if(c.last){const l=live(x).sort((a,b)=>worth(x,a)-worth(x,b))[0];x.u[l].cash+=c.last;fx(x,"home",{u:l,n:c.last});say(x,l,"got looked out for. $"+c.last,"good")}
  if(c.cut)u.cut+=c.cut;
  if(c.fix){const n=-c.fix*sum(mine.map(d=>x.lv[d]||0));if(n)return pay(x,i,n,"pot","card",now)&&end()}
  if(c.floor){const d=mine.filter(d=>d<18&&!x.pawn[d]&&(x.lv[d]||0)<cap(x,d)).sort((a,b)=>b-a)[0];if(d!=null){x.lv[d]=(x.lv[d]||0)+1;fx(x,"build",{u:i,d,l:x.lv[d]})}else{u.cash+=60;fx(x,"home",{u:i,n:60});say(x,i,"had nowhere to build, so they took $60","good")}}
  if(c.quiet){const d=pick(mine);if(d!=null){x.quiet[d]=1;fx(x,"quiet",{d})}}
  if(c.go==="mama")return sit(x,i,now);
  if(c.go){const to=where(x,c.go);return walk(x,i,(to-u.pos+N)%N||N,now,"card")}
  if(c.dock){let n=1;while(!(x.map[(u.pos+n)%N]>17))n++;return walk(x,i,n,now,"card")}
  if(c.step)return walk(x,i,c.step,now,"card");
  end();
}

/* ---------- what a player can do ---------- */
const busy=(x,d)=>x.step&&x.step.d===d&&["bid","buy"].includes(x.step.k);
function canBuild(x,i,d){return x.own[d]===i&&d<18&&!x.pawn[d]&&(x.lv[d]||0)<cap(x,d)&&x.u[i].cash>=floorCost(x,i,d)}
/* a street can change hands only if nothing is built on it or on the ones that go with it */
const free=(x,d)=>d>17||!R.mates(d).some(m=>x.lv[m]&&x.own[m]===x.own[d]);
function fair(x,o){
  const {a,b}=o,ok=(i,l)=>Array.isArray(l)&&l.length<4&&l.every(d=>x.own[d]===i&&free(x,d));
  return a!==b&&x.u[a]&&x.u[b]&&ok(a,o.give)&&ok(b,o.want)&&(o.give.length||o.want.length)&&o.cash===(o.cash|0)&&(o.cash>=0?x.u[a].cash>=o.cash:x.u[b].cash>=-o.cash);
}
function act(x,i,p,now){
  const s=x.step,u=x.u[i];if(!u||x.done||!s)return false;const mine=s.u===i;
  switch(p.type){
    case "roll":if(s.k!=="roll"||!mine)return false;throwDice(x,now);return true;
    case "bail":if(s.k!=="roll"||!mine||!u.jail||u.cash<BAIL)return false;u.cash-=BAIL;x.pot+=BAIL;u.jail=0;say(x,i,"paid $"+BAIL+" and got up");throwDice(x,now);return true;
    case "way":{if(s.k!=="pick"||!mine)return false;const w=s.ways.find(q=>q[0]===p.w);if(!w)return false;
      if(s.train){if(w[0]==="stay"){step(x,"walk",0,now,{u:i,rode:1,toll:1});return true}walk(x,i,w[1],now,"ride");x.step.rode=1;return true}
      if(w[0]!=="both"){if(rule(x)!=="bounce")u.cut--;say(x,i,"cut through and went "+w[1])}walk(x,i,w[1],now,w[0]==="both"?"":"cut");return true}
    case "buy":if(s.k!=="buy"||!mine||u.cash<s.n)return false;u.cash-=s.n;u.paid+=s.n;x.own[s.d]=i;fx(x,"buy",{u:i,d:s.d,n:s.n});say(x,i,"bought "+name(x,s.d)+" for $"+s.n,"good");after(x,"next",i,now);return true;
    case "pass":if(s.k!=="buy"||!mine)return false;auction(x,s.d,i,now);return true;
    case "bid":{if(s.k!=="bid"||!s.in.includes(i)||s.bids[i]!=null)return false;const n=Math.floor(+p.n);if(!(n>=0&&n<=MAXBID)||n>u.cash||n>0&&n<10)return false;s.bids[i]=n;if(s.in.every(j=>s.bids[j]!=null))s.until=Math.min(s.until,now+700);return true}
    case "build":if(!canBuild(x,i,p.d))return false;{const n=floorCost(x,i,p.d);u.cash-=n;u.paid+=n;x.lv[p.d]=(x.lv[p.d]||0)+1;fx(x,"build",{u:i,d:p.d,l:x.lv[p.d]});say(x,i,"put a "+R.FLOOR[x.lv[p.d]].toLowerCase()+" on "+name(x,p.d),"good")}return true;
    case "sell":if(x.own[p.d]!==i||!x.lv[p.d])return false;x.lv[p.d]--;u.cash+=sellFor(p.d);fx(x,"sell",{u:i,d:p.d});bill(x,i,now);return true;
    case "pawn":if(x.own[p.d]!==i||x.pawn[p.d]||x.lv[p.d])return false;x.pawn[p.d]=1;u.cash+=pawnFor(p.d);say(x,i,"pawned "+name(x,p.d));fx(x,"pawn",{u:i,d:p.d});bill(x,i,now);return true;
    case "redeem":if(x.own[p.d]!==i||!x.pawn[p.d]||u.cash<redeem(p.d))return false;u.cash-=redeem(p.d);delete x.pawn[p.d];fx(x,"redeem",{u:i,d:p.d});return true;
    case "party":{if(rule(x)!=="party"||s.k!=="owe"||!mine||u.party)return false;u.party=1;let t=0;live(x).forEach(j=>{if(j===i)return;const n=Math.min(60,x.u[j].cash);x.u[j].cash-=n;t+=n});u.cash+=t;fx(x,"party",{u:i,n:t});say(x,i,"threw a rent party and made $"+t,"good");bill(x,i,now);return true}
    case "offer":{const o={id:++x.on,a:i,b:p.b|0,give:(p.give||[]).map(Number),want:(p.want||[]).map(Number),cash:Math.trunc(+p.cash||0),until:now+45000};if(!fair(x,o))return false;x.offers=x.offers.filter(q=>q.a!==i);x.offers.push(o);fx(x,"offer",{u:i,to:o.b});return true}
    case "yes":{const o=x.offers.find(q=>q.id===p.id&&q.b===i);if(!o)return false;x.offers=x.offers.filter(q=>q!==o);if(!fair(x,o)||o.give.concat(o.want).some(d=>busy(x,d)))return false;
      o.give.forEach(d=>{x.own[d]=o.b});o.want.forEach(d=>{x.own[d]=o.a});x.u[o.a].cash-=o.cash;x.u[o.b].cash+=o.cash;fx(x,"trade",{u:o.a,to:o.b,l:o.give.concat(o.want)});say(x,o.a,"made a deal with @"+o.b,"good");bill(x,s.u,now);return true}
    case "no":{const o=x.offers.find(q=>q.id===p.id&&(q.b===i||q.a===i));if(!o)return false;x.offers=x.offers.filter(q=>q!==o);if(o.b===i)fx(x,"nope",{u:i,to:o.a});return true}
  }
  return false;
}
const bill=(x,i,now)=>{if(x.step.k==="owe"&&x.step.u===i)settle(x,now)};
/* the clock. away(i): nobody is holding that phone, so the table doesn't sit and wait. Returns true when something changed */
function tick(x,now,away){
  if(!x||x.done||!x.step)return false;const s=x.step,n=x.offers.length;x.offers=x.offers.filter(o=>o.until>now);
  const gone=["roll","pick","buy","owe"].includes(s.k)&&away&&away(s.u)&&now>s.at+T.away;
  if(now<s.until&&!gone)return n!==x.offers.length;
  switch(s.k){
    case "news":endTurn(x,now);break;
    case "roll":throwDice(x,now);break;
    case "toss":landed(x,now);break;
    case "pick":act(x,s.u,{type:"way",w:s.ways[0][0]},now);break;
    case "walk":arrive(x,now);break;
    case "buy":auction(x,s.d,s.u,now);break;
    case "bid":hammer(x,now);break;
    case "sold":after(x,"next",s.u,now);break;
    case "card":play(x,now);break;
    case "owe":if(rule(x)==="party"&&!x.u[s.u].party&&act(x,s.u,{type:"party"},now)&&x.step!==s)break;if(autoRaise(x,s.u,s.n))settle(x,now);else broke(x,now);break;
    case "next":goNext(x,now);break;
  }
  return true;
}

/* ---------- computer players ---------- */
/* what a street is worth to somebody: its price, more if it fills in a neighborhood, more if it stops somebody else */
function value(x,i,d){
  const n=R.mates(d).filter(m=>m!==d&&x.own[m]===i).length,left=Math.max(1,x.rounds-x.round+1)/x.rounds;let v=R.price(d)*(.75+.35*left);
  v*=n===2?1.9:n===1?1.45:1;const foe=Math.max(0,...live(x).filter(j=>j!==i).map(j=>R.mates(d).filter(m=>m!==d&&x.own[m]===j).length));if(foe===2)v*=1.25;return Math.round(v);
}
function judge(x,i,o){
  const me=o.b===i,got=me?o.give:o.want,lose=me?o.want:o.give,cash=me?o.cash:-o.cash,foe=me?o.a:o.b;
  const gain=sum(got.map(d=>value(x,i,d)*(x.pawn[d]?.55:1)))+cash,loss=sum(lose.map(d=>value(x,i,d)*(x.pawn[d]?.55:1)))+.35*sum(lose.map(d=>Math.max(0,value(x,foe,d)-R.price(d))));
  return gain-loss*1.05;
}
const safe=x=>120+18*x.round;
/* what this player would do right now, or null */
function think(x,i){
  const s=x.step,u=x.u[i];if(!s||x.done)return null;
  const o=x.offers.find(q=>q.b===i);if(o)return judge(x,i,o)>0?{type:"yes",id:o.id}:{type:"no",id:o.id};
  if(s.u===i){
    if(s.k==="roll")return u.jail&&open(x).length>5&&u.cash>250?{type:"bail"}:{type:"roll"};
    if(s.k==="pick"){const sc=q=>{const d=x.map[q[2]],home=q[0]!=="stay"&&u.pos+q[1]>=N?120:0;let v=home;if(typeof d==="number"){const w=x.own[d];v+=w==null?(u.cash>cost(x,d)+60?value(x,i,d)-cost(x,d)+40:0):w===i?0:-rent(x,d)}else if(d==="cookout")v+=x.pot;else if(d==="mama")v-=90;else if(d==="card")v+=15;if(x.drag===q[2])v-=60;return v-(q[0]==="a"||q[0]==="b"?(rule(x)==="bounce"?0:35):0)};
      return {type:"way",w:s.ways.slice().sort((a,b)=>sc(b)-sc(a))[0][0]}}
    if(s.k==="buy")return u.cash>=s.n&&(u.cash-s.n>=60||value(x,i,s.d)>s.n*1.3)&&value(x,i,s.d)>=s.n*.85?{type:"buy"}:{type:"pass"};
    if(s.k==="owe"){if(rule(x)==="party"&&!u.party)return {type:"party"};const b=deeds(x,i).filter(d=>x.lv[d]).sort((p,q)=>x.lv[q]-x.lv[p])[0],p=deeds(x,i).filter(d=>!x.pawn[d]&&!x.lv[d]).sort((a,b)=>count(x,i,a)-count(x,i,b)||R.price(a)-R.price(b))[0];return p!=null&&(b==null||count(x,i,p)<2)?{type:"pawn",d:p}:b!=null?{type:"sell",d:b}:p!=null?{type:"pawn",d:p}:null}
  }
  if(s.k==="bid"&&s.in.includes(i)&&s.bids[i]==null){const v=value(x,i,s.d)*(.55+rnd()*.5),n=Math.floor(Math.min(v,u.cash-Math.min(80,u.cash*.2))/5)*5;return {type:"bid",n:n>=20?n:0}}
  if(s.k==="over"||s.k==="owe")return null;
  /* spare money: get streets back, then build where the rent goes up the most */
  const r=deeds(x,i).filter(d=>x.pawn[d]&&u.cash>redeem(d)+safe(x))[0];if(r!=null)return {type:"redeem",d:r};
  const l=deeds(x,i).filter(d=>canBuild(x,i,d)&&u.cash-floorCost(x,i,d)>=safe(x)&&x.round<x.rounds).sort((a,b)=>(x.lv[a]||0)-(x.lv[b]||0)||b-a)[0];if(l!=null)return {type:"build",d:l};
  return null;
}
/* a deal a computer player might bring to somebody: the one street it needs, for one it doesn't, evened out with money */
function dream(x,i){
  const u=x.u[i];if(x.offers.some(o=>o.a===i))return null;const want=[];
  deeds(x,i).forEach(d=>R.mates(d).forEach(m=>{const o=x.own[m];if(o!=null&&o!==i&&free(x,m)&&!want.includes(m))want.push(m)}));
  for(const m of shuffle(want)){const b=x.own[m],spare=deeds(x,i).filter(d=>hoodOf(d)!==hoodOf(m)&&count(x,i,d)===1&&free(x,d)).sort((p,q)=>count(x,b,q)-count(x,b,p));
    for(const g of [spare.slice(0,1),[]]){const need=Math.ceil((value(x,b,m)*1.15-sum(g.map(d=>value(x,b,d))))/10)*10,cash=Math.max(-Math.min(200,x.u[b].cash),need);if(cash>u.cash-60)continue;const o={a:i,b,give:g,want:[m],cash};if(fair(x,o)&&judge(x,i,o)>0)return Object.assign({type:"offer"},o)}}
  return null;
}
return {START,HOME,BAIL,FRESH,T,make,act,tick,think,dream,judge,value,rent,rank,worth,deeds,live,open,count,cap,floorCost,cost,pawnFor,redeem,sellFor,raise,canBuild,free,fair,where,name,rule,close:over,seed(f){rnd=f||Math.random}};
})();
