/* Plays Holler! by itself in every hall: 2 to 30 players, many games. Fails if a card is wrong, a square can't be told from another one,
   a round can't be won, or a game goes on too long. Prints how many balls and minutes a round takes. Run: node tools/bingo-check.js [games] */
const S=require("../games/bingo-sim.js"),GAMES=+process.argv[2]||40;let bad=0;const fail=t=>{bad++;if(bad<15)console.error("✗ "+t)};
if(S.NICK.length!==75||new Set(S.NICK).size!==75)fail("the caller needs 75 different names, has "+new Set(S.NICK).size);
[["food",S.FOOD.map(f=>f[0])],["fact",S.FACT.map(f=>f[1])]].forEach(([n,l])=>{if(l.length!==40||new Set(l).size!==40)fail(n+": 40 different squares needed, has "+new Set(l).size)});
S.FACT.forEach(f=>{if(f[1].length>10)fail("too long for a square: "+f[1]);if(f[0].length>56)fail("too long for a ball: "+f[0])});
Object.entries(S.PAT).forEach(([id,p])=>p.alt.forEach(a=>{const n=S.bits(a&~S.ONE);if(n<3||n>16)fail(id+": "+n+" squares")}));
const row=[];
S.HALLS.forEach(h=>{
  h.pats.forEach(p=>{if(!S.PAT[p])fail(h.id+": no pattern "+p)});if(h.pats.length!==5)fail(h.id+" needs five patterns");
  if(h.kind==="sum")for(let v=0;v<75;v++)for(let s=0;s<20;s++){const c=S.call(h,v,"q"+s),q=c.big.replace("×","*").replace("−","-");if(eval(q)!==v+1)fail("sum "+c.big+" is not "+(v+1))}
  [2,4,6,10,30].forEach(n=>{
    const balls=[],secs=[],by=h.pats.map(()=>[]);let shared=0,rounds=0;
    for(let g=0;g<GAMES;g++)h.pats.forEach((pat,ri)=>{
      const R=S.rng(g*977+n*13+ri+h.id.length*7),ids=Array.from({length:n},(_,i)=>"p"+i),cards={},marks={};ids.forEach(p=>{cards[p]=S.card(h,"g"+g,ri,p);marks[p]=S.ONE;
        const v=cards[p].filter(x=>x>=0);if(v.length!==24||new Set(v).size!==24||cards[p].some((x,i)=>x>=0&&S.colOf(h,x)!==i%5))fail(h.id+": bad card")});
      let o="01234",t=0,b=0,k=0;const out=new Set();
      for(;;){k++;let got=[];
        if(h.mod==="wind"&&k>1&&k%4===1)o=S.gust(o,R);
        const v=S.next(h,cards,marks,pat,out,o,R);if(v<0){fail(h.id+" "+pat+" "+n+"p: ran out of balls");break}got=[v];out.add(v);
        if(h.mod==="twins"){const w=S.next(h,cards,marks,pat,out,o,R);if(w>=0){got.push(w);out.add(w)}}
        if(h.mod==="wild"&&k%4===0)for(let w=0;w<75;w++)if((w+1)%10===(v+1)%10&&!out.has(w)){out.add(w);got.push(w)}
        b++;const pace=7*(h.quick||1);t+=Math.min(pace,3.6+R()*pace*.6);
        ids.forEach(p=>got.forEach(w=>{const i=cards[p].indexOf(w);if(i>=0&&R()>.06)marks[p]|=1<<i}));
        /* what somebody missed, they find a little later */
        ids.forEach(p=>cards[p].forEach((v,i)=>{if(v>=0&&out.has(v)&&!(marks[p]>>i&1)&&!got.includes(v)&&R()<.4)marks[p]|=1<<i}));
        const win=ids.filter(p=>!S.togo(S.seen(marks[p],o),pat));if(win.length){if(win.length>1)shared++;break}
        if(b>75){fail(h.id+" "+pat+": never ends");break}
      }
      rounds++;balls.push(b);secs.push(t);by[ri].push(b);
    });
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,max=Math.max(...balls);if(avg(secs)>150)fail(h.id+" "+n+"p: a round takes "+avg(secs).toFixed(0)+" s");
    row.push({hall:h.id,players:n,balls:avg(balls).toFixed(1),most:max,"sec a round":avg(secs).toFixed(0),"each round":by.map(q=>avg(q).toFixed(0)).join(" "),"two at once":(100*shared/rounds).toFixed(0)+"%"});
  });
});
console.table(row);console.log(bad?bad+" problems":"All good.");process.exit(bad?1:0);
