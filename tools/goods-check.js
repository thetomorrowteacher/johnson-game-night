/* Plays every store of Put It Back! by itself, five rounds deep. Fails if goods go missing, a store can't be cleared without a shake,
   a shake leaves no room, or two copies of the same store stop agreeing. Run: node tools/goods-check.js [stores per round] [only this level] */
const S=require("../games/goods-sim.js"),N=+process.argv[2]||12,ONLY=process.argv[3];let bad=0;const fail=t=>{bad++;if(bad<15)console.error("✗ "+t)};
const tally=b=>{const c={};b.s.forEach(s=>s.l.forEach(r=>r.forEach(v=>{if(v!=null)c[v]=(c[v]||0)+1})));return c},rows=[];
Object.entries(S.THEMES).forEach(([k,l])=>{if(l.length!==24||new Set(l).size!==24)fail(k+": needs 24 different names")});
S.LEVELS.filter(L=>!ONLY||L.id===ONLY).forEach(L=>[0,1,2,3,4].forEach(round=>{
  const t={moves:0,jam:0,cash:0,first:0};let ms=0;
  for(let i=0;i<N;i++){
    const R=S.rng(i*7919+round*31+L.id.length*101),t0=Date.now(),seed=S.find(L.id,round,R);ms=Math.max(ms,Date.now()-t0);
    const a=S.open(L.id,round,seed),b=S.open(L.id,round,seed),name=L.id+" round "+(round+1);
    if(!S.clears(a,80,R))fail(name+": can't be cleared, seed "+seed);
    if(a.s.some(s=>s.l.some(r=>r.length===3&&r[0]!=null&&r[0]===r[1]&&r[1]===r[2])))fail(name+": a free three");
    if(Object.values(tally(a)).some(n=>n%3))fail(name+": a set is missing something");
    if(a.s.some(s=>s.l.some(r=>r.every(v=>v==null))))fail(name+": an empty row");
    let n=0,shook=0,dry=0,was=0;
    while(S.left(a)&&n<400){
      const m=S.think(a,R),mv=!m||dry>24?["s",n*2500]:[...m,n*2500];if(!m){shook++;if(!S.stuck(a))fail(name+": no move, but not stuck")}
      const x=S.play(a,mv),y=S.play(b,JSON.parse(JSON.stringify(mv)));if(!x||JSON.stringify(x)!==JSON.stringify(y)||JSON.stringify(a)!==JSON.stringify(b)){fail(name+": two copies disagree");break}
      if(x.shook&&S.stuck(a))fail(name+": no room after a shake");if(Object.values(tally(a)).some(v=>v%3))fail(name+": goods went missing");n++;dry=a.sold>was||x.shook?0:dry+1;was=a.sold;if(x.shook&&m)shook++;
    }
    if(S.left(a))fail(name+": never ended");if(a.sold*3!==a.all)fail(name+": sold "+a.sold+" of "+a.all/3);t.moves+=n;t.jam+=shook;t.cash+=a.cash;
  }
  rows.push({store:L.name,round:round+1,sets:L.sets+round,moves:(t.moves/N).toFixed(0),"shakes a store":(t.jam/N).toFixed(2),cash:Math.round(t.cash/N),"slowest ms":ms});
}));
console.table(rows);console.log(bad?bad+" problems":"✓ all good");process.exit(bad?1:0);
