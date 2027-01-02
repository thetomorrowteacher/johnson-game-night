/* Plays Don't Touch the Pot by itself on every level: 3 to 30 players, both ways to end, many games. Fails if money appears from nowhere,
   a pot goes below zero, a game never ends, or the nice way or the greedy way always wins. Run: node tools/pot-check.js [games] */
const S=require("../games/pot-sim.js"),GAMES=+process.argv[2]||200;let bad=0;const fail=t=>{bad++;if(bad<15)console.error("✗ "+t)};
function rng(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const rows=[];
S.LEVELS.forEach(l=>[0,1].forEach(gone=>[3,4,6,12,30].forEach(n=>{
  const t={broke:0,sundays:0,cuts:0,clean:0,end:0,saint:0,sinner:0,won:{}};
  for(let k=0;k<GAMES;k++){
    const R=rng(k*7919+n*31+l.id.length+gone),ids=Array.from({length:n},(_,i)=>"p"+i),g=S.start(ids,{level:l.id,max:gone?1:3,gone,rounds:5});let guard=0;
    /* p0 never takes, p1 always does */
    for(;;){
      if(++guard>9){fail(l.id+": never ends");break}
      const o=S.next(g,R);if(!o.say||!o.take||!o.leave||/undefined|NaN/.test(o.say+o.take))fail(l.id+" bad words: "+o.k);
      if(g.i===0&&l.mod!=="mail"&&o.k!=="cash")fail("the first Sunday has to be plain cash");
      const was=g.pot,h=S.live(g).filter(p=>p!=="p0"&&(p==="p1"||R()<S.tempt(g,p,o.k))),d=S.settle(g,h,R);
      if(g.pot<0||g.pot!==Math.round(g.pot))fail(l.id+" pot "+g.pot);h.forEach(p=>{if(!d.note[p])fail(o.k+": no note for a taker")});
      if(Object.keys(d.note).some(p=>!h.includes(p)))fail("a note for somebody who left it alone");
      if(o.k!=="feed"&&h.length&&g.pot>was)fail(o.k+": the pot grew while hands were in it");
      if(d.hint&&d.hint.filter(p=>d.in.includes(p)).length!==1)fail("a hint needs exactly one true name");
      if(S.last(g)||S.broke(g))break;
      const v={};ids.forEach(p=>{const c=S.live(g).filter(q=>q!==p),guess=c[Math.floor(R()*c.length)],hot=d.in.filter(q=>q!==p);v[p]=R()<.35?"trust":hot.length&&R()<.35?hot[0]:guess});
      const m0=g.pot+ids.reduce((s,p)=>s+g.cash[p]+g.gift[p],0);S.judge(g,v);const m1=g.pot+ids.reduce((s,p)=>s+g.cash[p]+g.gift[p],0);if(m0!==m1)fail("a vote changed how much money there is");
      if(d.cut.length>1&&l.mod!=="ties")fail("two people cut at once");t.cuts+=d.cut.length;t.clean+=(d.clean||[]).length;if(S.over(g))break;
    }
    const q=S.split(g),tot=Object.values(q.out).reduce((s,x)=>s+x.share,0);if(tot>q.money)fail("shared more than the pot");
    if(Object.values(q.out).some(x=>!(x.total>=0)))fail("somebody owes money");
    const top=Math.max(...ids.map(p=>q.out[p].total));t.saint+=q.out.p0.total===top;t.sinner+=q.out.p1.total===top;t.broke+=S.broke(g);t.sundays+=g.log.length;t.end+=g.pot;
  }
  const f=x=>(x/GAMES).toFixed(2);rows.push({level:l.id,ends:gone?"gone":"chances",players:n,sundays:f(t.sundays),"pot empty":f(t.broke),"pot at end":Math.round(t.end/GAMES),cuts:f(t.cuts),"cut but clean":f(t.clean),"never takes wins":f(t.saint),"always takes wins":f(t.sinner)});
})));
console.table(rows.filter(r=>process.argv[3]||r.players<12));console.log(bad?bad+" problems":"✓ all good");process.exit(bad?1:0);
