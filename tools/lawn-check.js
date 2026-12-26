/* Plays Get Off My Lawn by itself: every yard, crews of different sizes, with and without questions. Prints how often a computer crew gets home and how long it takes.
   Fails if a yard never ends, a number goes bad, or a yard is hopeless or can't be lost.   node tools/lawn-check.js [games each] [yard] [sizes, like 1,4,8] */
global.window=global;const p=f=>require("path").join(__dirname,"../games",f);["lawn-stages.js","lawn-sim.js"].forEach(f=>require(p(f)));
const GAMES=+process.argv[2]||6,only=process.argv[3]&&process.argv[3]!=="all"?process.argv[3]:null,sizes=(process.argv[4]||"1,2,4,8,16,30").split(",").map(Number);let bad=0;const say=t=>{bad++;console.log("  ✗ "+t)};
for(const st of GN_LAWN.LIST){if(only&&st.id!==only)continue;const row=[];
  if(!st.hand.every(k=>GN_LAWN.PLANTS[k])||!st.waves.flat().every(([k])=>GN_LAWN.FOES[k]))say(st.id+": names something that isn't there");
  for(const quiz of [true,false])for(const n of sizes){let won=0,time=0,lights=0,big=0;
    for(let g=0;g<GAMES;g++){const ids=Array.from({length:n},(_,i)=>"p"+i),S=GN_LAWNSIM.make({order:ids,stage:st.id,chances:3,quiz}),B=ids.map(q=>GN_LAWNSIM.brain(S,q,.72));let i=0;
      for(;i<20*900&&!S.done&&!S.over;i++){B.forEach(f=>f(.05));S.step(.05);S.ev.length=0;if(i%40===0){const s=JSON.stringify(S.snap());big=Math.max(big,s.length);if(/null|NaN/.test(s)){say(st.id+" "+n+": bad number in the snapshot");break}GN_LAWNSIM.read(JSON.parse(s))}}
      if(!S.done&&!S.over)say(st.id+" "+n+": never ended");if(ids.some(q=>S.d.ppl[q].j<0))say("somebody owes juice");won+=S.done;time+=S.d.t;lights+=S.d.lives}
    row.push(n+(quiz?"q ":"- ")+Math.round(won/GAMES*100)+"% "+Math.round(time/GAMES)+"s ♥"+(lights/GAMES).toFixed(1)+" "+(big/1000).toFixed(1)+"k")}
  console.log(st.id.padEnd(9),row.join(" | "))}
process.exit(bad?1:0);
