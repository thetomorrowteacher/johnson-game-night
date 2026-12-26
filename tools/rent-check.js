/* Plays Rent's Due by itself: every board, 2 to 8 players, many games. Fails if a game gets stuck, money goes below zero, a street has two
   owners or floors it can't have, or one seat wins far more than its share. Run: node tools/rent-check.js [games per board and size] [boards, with commas] */
global.window={};require("../games/rent-boards.js");require("../games/rent-sim.js");
const R=window.GN_RENT,S=window.GN_RENTSIM,GAMES=+process.argv[2]||60,ONLY=(process.argv[3]||"").split(",").filter(Boolean);let bad=0;const fail=t=>{bad++;if(bad<15)console.error("✗ "+t)};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
R.B.forEach(b=>{
  const nums=R.LAY.filter(d=>typeof d==="number");if(R.LAY.length!==28||new Set(nums).size!==21)fail("the ring is wrong");
  if(b.lots.length!==18||new Set(b.lots).size!==18||b.hood.length!==6||b.docks.length!==3)fail(b.id+": names missing");
  if(b.lots.concat(b.docks).some(n=>n.length>24))fail(b.id+": a name is too long for its tile");
});
const row=[];
R.B.filter(b=>!ONLY.length||ONLY.includes(b.id)).forEach(b=>[2,3,4,6,8].forEach(n=>{
  if(n<(b.min||2)/2)return;const st={mins:0,broke:0,built:0,sets:0,trades:0,own:0,first:0,lead:0,wins:Array(n).fill(0),top:0,rents:0};
  for(let g=0;g<GAMES;g++){
    const r=rng(g*7919+n*31+b.id.length*101+1);S.seed(r);let now=1e6;const x=S.make(b.id,Array.from({length:n},(_,i)=>({id:"p"+i,pids:["p"+i]})),{rounds:10},now),lives=Array(n).fill(3);let guard=0,seen=0,half=null;const asked={};
    while(!x.done&&guard++<60000){
      now+=400;
      x.u.forEach((u,i)=>{const a=S.think(x,i);if(a&&(x.step.k!=="roll"||now-x.step.at>2500)&&(x.step.k==="roll"||x.step.k==="owe"||now-x.step.at>1500))S.act(x,i,a,now);if(!asked[x.round+"|"+i]&&r()<.02){asked[x.round+"|"+i]=1;const o=S.dream(x,i);if(o)S.act(x,i,o,now)}});
      S.tick(x,now);
      while(x.lost.length){const i=x.lost.pop();st.broke++;if(--lives[i]<1)S.close(x,now)}
      x.fx.filter(f=>f.n>seen).forEach(f=>{if(f.k==="trade")st.trades++;if(f.k==="rent"){st.rents++;st.top=Math.max(st.top,f.n)}});seen=x.fn;
      if(x.round===6&&half==null)half=S.rank(x)[0];
      if(x.u.some(u=>!(u.cash>=0)||u.cash!==Math.floor(u.cash)))fail(b.id+" "+n+"p game "+g+": bad cash "+x.u.map(u=>u.cash));
      Object.keys(x.lv).forEach(d=>{if(x.lv[d]&&(x.own[d]==null||x.lv[d]>4||x.pawn[d]))fail(b.id+": floors on "+d+" that shouldn't be there")});
      if(x.pot<0||x.u.some(u=>u.pos<0||u.pos>27))fail(b.id+": off the board");
    }
    if(!x.done)fail(b.id+" "+n+"p game "+g+" never ended, stuck in "+x.step.k);
    st.mins+=(now-1e6)/6e4;st.built+=Object.values(x.lv).reduce((a,q)=>a+q,0);st.own+=Object.keys(x.own).length;const w=S.rank(x)[0];st.wins[w]++;if(half===w)st.lead++;
    const h=new Set();Object.keys(x.own).forEach(d=>{if(d<18&&S.count(x,x.own[d],+d)===3)h.add(R.hood(+d))});st.sets+=h.size;
  }
  const f=v=>(v/GAMES).toFixed(1);if(GAMES>=100&&Math.max(...st.wins)/GAMES>1/n+.17)fail(b.id+" "+n+"p: seat "+st.wins.indexOf(Math.max(...st.wins))+" wins too often");
  row.push([b.id.padEnd(9),n+"p","min "+f(st.mins),"broke "+f(st.broke),"floors "+f(st.built),"full sets "+f(st.sets),"deals "+f(st.trades),"owned "+f(st.own),"top rent "+st.top,"half-time leader wins "+Math.round(st.lead/GAMES*100)+"%","seats "+st.wins.map(w=>Math.round(w/GAMES*100)).join("/")].join("  "));
}));
console.log(row.join("\n"));console.log(bad?"✗ "+bad+" problems":"✓ Rent's Due: every board played out");process.exit(bad?1:0);
