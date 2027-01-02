/* Square Up: computer players fight on every arena, in every mode, and the numbers are printed. Run it after changing the rules or an arena:
     node tools/brawl-check.js [fights per arena]
   It fails if a fight never ends, a number stops being a number, or somebody ends up inside the floor. */
const fs=require("fs"),path=require("path"),vm=require("vm");
global.window=global;["run-moves","run-stages","run-parts","run-more","run-sim","brawl-stages","brawl-sim","brawl-cpu"].forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(__dirname,"../games/"+f+".js"),"utf8"),{filename:f}));
const B=GN_BRAWL,AV=Object.keys(B.F),N=+process.argv[2]||4,win={},seen={},bad=[];
const line=(...a)=>console.log(a.map((x,i)=>String(x).padEnd(i?9:22)).join(""));line("arena","mode","seconds","each life","KOs","self","supers");
for(const st of GN_BRAWLSTAGES.LIST)for(const mode of ["last","teams","records"]){
  let T=0,K=0,self=0,sup=0,outs=0,life=0;
  for(let n=0;n<N;n++){
    const ids=[0,1,2,3,...(n%2?[4,5,6,7]:[])].map(i=>"p"+n+"_"+i),av={},team={};ids.forEach((p,i)=>{av[p]=AV[(i*5+n*3+GN_BRAWLSTAGES.LIST.indexOf(st))%12];team[p]=i%2});
    const S=B.make({order:ids,av,team,mode,stage:st.id,seed:n});let k=0;
    while(!S.over&&k++<60*330){ids.forEach(p=>S.input(p,GN_BRAWLCPU.think(S,p,1)));S.step(1/60);
      for(const e of S.ev.splice(0)){if(e[0]==="ko"){outs++;if(e[4])K++;else self++}if(e[0]==="special")sup++}
      for(const p of S.on()){if(![p.x,p.y,p.vx,p.vy,p.pct,p.mt].every(Number.isFinite))bad.push(st.id+" "+mode+": not a number");if(S.L.solids.some(s=>p.x>s.x+.5&&p.x<s.x+s.w-.5&&p.y<s.y-.6))bad.push(st.id+" "+mode+": inside the floor")}
      if(bad.length)break}
    if(!S.over)bad.push(st.id+" "+mode+": never ended");T+=S.t;life+=S.t*ids.length;ids.forEach(p=>{seen[av[p]]=(seen[av[p]]||0)+1});if(mode==="last"){const w=S.ranks()[0];win[w.av]=(win[w.av]||0)+1}
  }
  line(st.name,mode,(T/N).toFixed(0),(life/Math.max(1,outs)).toFixed(0),(K/N).toFixed(1),(self/N).toFixed(1),(sup/N).toFixed(1));
}
console.log("Wins, everybody for themselves:",AV.map(a=>a+" "+(win[a]||0)).join(", "));
if(bad.length){console.error([...new Set(bad)].join("\n"));process.exit(1)}console.log("Every fight ended.");
