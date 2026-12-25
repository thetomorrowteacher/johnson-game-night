/* Plays every stage of Run It Back with computer players and no screen:  node tools/run-check.js [stage] [crew sizes, like 1,2,4] [v: say where they got hit] [gear: everybody carries something from gear.js]
   A stage passes when the crew reaches the boss and beats it with chances left. */
global.window=global;const p=f=>require("path").join(__dirname,"../games",f);
["run-stages.js","run-more.js","run-moves.js","run-sim.js","run-cpu.js"].forEach(f=>require(p(f)));
const only=process.argv[2]&&process.argv[2]!=="all"?process.argv[2]:null,sizes=(process.argv[3]||"1,2,4").split(",").map(Number),loud=process.argv[4]==="v",TOOL=process.argv.includes("gear")?["shield","step","ball","recover"]:null;let bad=0;
for(const st of GN_STAGES.LIST){if(only&&st.id!==only)continue;
  for(const n of sizes)for(const chill of [true,false]){
    const ids=["a","bb","ccc","dddd","ab","abb","ac","bcc"].slice(0,n),pw=["build","shield","smash","ball"],S=GN_RUN.make({order:ids,power:Object.fromEntries(ids.map((q,i)=>[q,pw[i%4]])),stage:st.id,chill,tool:TOOL?Object.fromEntries(ids.map((q,i)=>[q,TOOL[(i+st.id.length)%4]])):{}});S.cpus=Object.fromEntries(ids.map(q=>[q,1]));
    const t0=Date.now();let far=0,stuck=0,bossAt=0,why="",falls=[];
    for(let i=0;i<60*600&&!S.done&&!S.over;i++){ids.forEach(q=>S.input(q,GN_RUNCPU.think(S,q)));S.step(1/60);for(const e of S.ev.splice(0)){if(e[0]==="fall"||e[0]==="hurt")falls.push(e[0][0]+(S.boss?"B:"+S.boss.mode:Math.round(e[1])));if(e[0]==="boss")bossAt=S.t}const f=S.front();if(f&&(f.x>far+.3||S.boss)){far=Math.max(far,f.x);stuck=S.t}if(S.t-stuck>45){why="stuck at x="+far.toFixed(1)+" y="+(f?f.y.toFixed(1):"-");break}}
    const ok=S.done;if(!ok)bad++;console.log((ok?"ok   ":"FAIL ")+st.id.padEnd(8),n+(chill?" easy ":" hard "),"run",(bossAt||S.t).toFixed(0)+"s","boss",bossAt?((S.won||S.t)-bossAt).toFixed(0)+"s":"-","chances",S.lives,"lost",S.wipes,"hits",falls.length,why,S.over?"out of chances at "+far.toFixed(0):"",((Date.now()-t0)/S.t/10).toFixed(1)+"% cpu",loud?falls.join(" "):"");
  }}
process.exit(bad?1:0);
