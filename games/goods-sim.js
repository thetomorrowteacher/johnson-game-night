/* The rules of Put It Back! (games/goods.js), without any screens, so tools/goods-check.js can play thousands of stores and every phone can play its own.
   A phone and the TV both run this file on the same store and the same moves, so they always agree and a tap never waits for the TV.
     shelf  {c: places side by side (3, or 1 on a clearance rack), l: [what's in front, what's behind it, ...], k: sales until the chain comes off}
     store  {s: [shelves], n: moves so far, sold, cash, run: sales in a row, at: ms of the last sale, shakes: left, used: shakes so far, seed, all: things at the start}
     move   [from shelf, place, to shelf, ms since the doors opened]   or   ["s", ms] to shake the shelves */
(function(){
"use strict";
const SALE=10,RUN=5,RUN_MS=6000,TIP=25,CLEAR=50,SHAKE=20,SHAKES=3,ROOM=4;
/* What's on the sheets in games/art/goods: the name, for people who listen to their phone and for the customers on the TV. */
const THEMES={
  corner:["hot sauce","chips","soda","pickles","cereal","honey bun","milk","bread","soap","toilet paper","sardines","bananas","juice pouch","ice cream","coffee","cooking oil","rice","light bulb","detergent","eggs","lollipop","flashlight","peppermints","candle"],
  beauty:["bonnet","comb","hair grease","braiding hair","brush","mirror","spray bottle","edge gel","durag","beads","hair ties","nail polish","lip gloss","hoops","perfume","shampoo","afro pick","hair dryer","lashes","roller","clippers","sunglasses","shea butter","lotion"]
};
/* shelves: full shelves. racks: shelves with room for one. types: different goods. sets: threes in the first round. chain: [sales until it opens, ...] */
const LEVELS=[
  {id:"corner",name:"The Corner Store",say:"The Static shook the shelves. The doors open in a minute.",tip:"Three of a kind, and it's sold.",theme:"corner",shelves:8,types:8,sets:10},
  {id:"beauty",name:"Beauty Supply",say:"Saturday morning, and somebody mixed the bonnets in with the clippers.",tip:"Everybody needs something before church.",theme:"beauty",shelves:8,types:10,sets:11},
  {id:"lunch",name:"Lunch Rush",say:"The line's out the door. Customers come twice as fast.",tip:"Watch the line. That's where the money is.",theme:"corner",shelves:8,types:7,sets:12,rush:1},
  {id:"chain",name:"Ask Somebody to Unlock It",say:"They put a chain on the soap. Sell enough, and it comes off.",tip:"Every chain says how many sales it takes.",theme:"corner",shelves:9,types:9,sets:12,chain:[3,6]},
  {id:"rack",name:"Clearance Rack",say:"Skinny racks, one thing wide and stacked way back.",tip:"Nothing sells off a rack. Move it to a shelf.",theme:"beauty",shelves:7,racks:3,types:9,sets:11},
  {id:"dark",name:"Lights Out",say:"Somebody tripped over the cord. You can't see what's behind anything.",tip:"Try to remember what you saw.",theme:"corner",shelves:8,types:9,sets:11,dark:1},
  {id:"deep",name:"The Stockroom",say:"Nobody has been back here since 2019. It goes deep.",tip:"Dig in one spot first.",theme:"beauty",shelves:7,types:9,sets:14},
  {id:"tight",name:"Small Store, Big Family",say:"Six shelves. That's it. That's the store.",tip:"Keep one shelf open.",theme:"corner",shelves:6,types:8,sets:10},
  {id:"friday",name:"Black Friday",say:"Less time, more people, and everybody wants the same thing.",tip:"Don't get trampled.",theme:"beauty",shelves:9,types:8,sets:12,rush:1,quick:.8},
  {id:"grand",name:"Grand Opening",say:"Chains, racks and a line around the asteroid. Miss Opal is watching.",tip:"Everything you learned, all at once.",theme:"corner",shelves:7,racks:3,types:10,sets:12,chain:[4],rush:1}
];
const LV={};LEVELS.forEach(l=>{LV[l.id]=l});
function rng(a){a=a>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const mix=(a,R)=>{const o=a.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o};
const same=l=>l.length===3&&l[0]!=null&&l[0]===l[1]&&l[1]===l[2];

/* Puts things on shelves at random: some room in front, the rest behind, and never three of a kind for free. */
function spread(shelves,items,R){
  const it=mix(items,R),front=shelves.reduce((n,s)=>n+s.c,0),out=shelves.map(()=>[]);let i=0;
  for(let d=0;i<it.length;d++){
    const spots=[];shelves.forEach((s,k)=>{for(let j=0;j<s.c;j++)spots.push([k,j])});
    /* a back row only goes where something stands in front of it */
    const ok=d?spots.filter(([k])=>out[k][d-1]):spots,take=Math.min(it.length-i,d?Math.max(1,Math.round(ok.length*.8)):front-ROOM);
    mix(ok,R).slice(0,take).forEach(([k,j])=>{const s=shelves[k];if(!out[k][d])out[k][d]=Array(s.c).fill(null);out[k][d][j]=it[i++]});
  }
  out.forEach((l,k)=>l.forEach((row,d)=>{
    if(!same(row))return;
    for(let t=0;t<60;t++){const a=Math.floor(R()*out.length),b=Math.floor(R()*Math.max(1,out[a].length)),r=out[a][b];if(!r||r===row)continue;const j=r.findIndex(v=>v!=null&&v!==row[0]);if(j<0)continue;const v=r[j];r[j]=row[0];if(same(r)){r[j]=v;continue}row[0]=v;return}
  }));
  shelves.forEach((s,k)=>{s.l=out[k]});
}
/* round: 0, 1, 2 ... each one has more to sell */
function open(level,round,seed,shakes){
  const L=LV[level]||LEVELS[0],R=rng(seed),types=mix(THEMES[L.theme].map((_,i)=>i),R).slice(0,Math.min(14,L.types+Math.floor(round/2))),sets=L.sets+round,items=[];
  for(let i=0;i<sets;i++){const t=types[i%types.length];items.push(t,t,t)}
  const s=[];for(let i=0;i<L.shelves;i++)s.push({c:3,l:[],k:0});for(let i=0;i<(L.racks||0);i++)s.push({c:1,l:[],k:0});
  spread(s,items,R);(L.chain||[]).forEach((k,i)=>{s[[4,1,7][i]].k=k});
  return {s,n:0,sold:0,cash:0,run:0,at:-1e9,shakes:shakes==null?SHAKES:shakes,used:0,seed,all:items.length};
}
const left=b=>b.s.reduce((n,s)=>n+s.l.reduce((m,r)=>m+r.filter(v=>v!=null).length,0),0);
const room=s=>s.k?0:s.l.length?s.l[0].filter(v=>v==null).length:s.c;
const stuck=b=>left(b)>0&&!b.s.some(s=>room(s)>0);
const has=(b,t)=>b.s.some(s=>s.l.some(r=>r.includes(t)));
const can=(b,f,j,t)=>f!==t&&!!b.s[f]&&!!b.s[t]&&!b.s[f].k&&!!b.s[f].l.length&&b.s[f].l[0][j]!=null&&room(b.s[t])>0;
/* Sells what can be sold on one shelf and brings the next row forward. */
function settle(b,i,at,got){
  const s=b.s[i];
  for(;;){
    if(!s.l.length)return;const r=s.l[0];
    if(s.c===3&&same(r)){
      b.run=at-b.at<=RUN_MS?b.run+1:1;b.at=at;b.sold++;const pay=SALE+RUN*Math.min(3,b.run-1);b.cash+=pay;got.sold.push(r[0]);got.pay+=pay;s.l.shift();got.next.push(i);
      b.s.forEach((q,k)=>{if(q.k&&--q.k===0)got.open.push(k)});continue;
    }
    if(r.every(v=>v==null)){s.l.shift();if(s.l.length)got.next.push(i);continue}
    return;
  }
}
/* Plays one move. Gives back what happened, or null when it isn't a move. */
function play(b,m){
  const got={sold:[],pay:0,next:[],open:[],to:-1,at:-1};
  if(m[0]==="s"){
    if(!left(b))return null;if(b.shakes>0)b.shakes--;else b.cash=Math.max(0,b.cash-SHAKE);b.used++;b.n++;
    const free=b.s.filter(s=>!s.k),items=[];free.forEach(s=>s.l.forEach(r=>r.forEach(v=>{if(v!=null)items.push(v)})));spread(free,items,rng(b.seed+7919*b.used));got.shook=true;return got;
  }
  const [f,j,t,at]=m;if(!can(b,f,j,t))return null;
  const a=b.s[f],c=b.s[t],v=a.l[0][j];if(!c.l.length)c.l.push(Array(c.c).fill(null));const k=c.l[0].indexOf(null);c.l[0][k]=v;a.l[0][j]=null;got.to=t;got.at=k;b.n++;
  settle(b,t,at,got);settle(b,f,at,got);got.done=!left(b);return got;
}
/* ---------- somebody who knows what they're doing: the computer players, and the check that a store can be cleared ---------- */
const count=(s,v)=>s.l.length?s.l[0].filter(q=>q===v).length:0;
function think(b,R){
  const o=[],total=b.s.reduce((n,s)=>n+room(s),0);
  b.s.forEach((a,f)=>{if(a.k||!a.l.length)return;const row=a.l[0],alone=row.filter(v=>v!=null).length===1;
    row.forEach((v,j)=>{if(v==null)return;const mine=count(a,v);
      b.s.forEach((c,t)=>{if(!can(b,f,j,t))return;const n=c.c===3?count(c,v):0,others=c.l.length?c.l[0].filter(q=>q!=null&&q!==v).length:0;
        let w=n===2?400:n===1&&!others?24:n===1&&mine<2?8:!others&&c.c===3&&!c.l.length&&!(alone&&a.l.length<2)?4:.25;
        if(mine===2&&n<2)w*=.1;if(alone&&a.l.length>1)w*=3;if(total<2&&n<2&&!alone)w*=.05;if(c.c===1)w*=.1;o.push([w,[f,j,t]])})})});
  if(!o.length)return null;let r=R()*o.reduce((s,q)=>s+q[0],0);for(const q of o){r-=q[0];if(r<=0)return q[1]}return o[o.length-1][1];
}
const copy=b=>JSON.parse(JSON.stringify(b));
/* How many moves it takes to clear it without a shake, or 0 when none of the tries got there. */
function clears(b0,tries,R){
  let best=0;for(let k=0;k<tries;k++){const b=copy(b0);let n=0;while(left(b)&&n<220){const m=think(b,R);if(!m)break;play(b,[m[0],m[1],m[2],n*2500]);n++}if(!left(b)&&(!best||n<best))best=n}return best;
}
/* A seed whose store can be cleared without shaking it. */
function find(level,round,R){let seed=1;for(let i=0;i<40;i++){seed=1+Math.floor(R()*1e9);if(clears(open(level,round,seed),12,R))return seed}return seed}
const API={SALE,RUN,RUN_MS,TIP,CLEAR,SHAKE,SHAKES,THEMES,LEVELS,LV,rng,open,left,room,stuck,has,can,play,think,clears,find,copy};
if(typeof window!=="undefined")window.GN_GOODSSIM=API;if(typeof module!=="undefined")module.exports=API;
})();
