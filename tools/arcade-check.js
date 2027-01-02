/* Plays the action cabinets of I Got Next with computer players, without a screen.
     node tools/arcade-check.js [bugs|fight|soak|trunk] [rounds]
   It says how often a crew wins and how long that takes, and fails when a game breaks or never ends. */
const vm=require("vm"),fs=require("fs"),path=require("path");global.window=global;
["arc-kit","arc-bugs","arc-fight","arc-soak","arc-trunk"].forEach(f=>{const p=path.join(__dirname,"..","games",f+".js");if(fs.existsSync(p))vm.runInThisContext(fs.readFileSync(p,"utf8"),{filename:f})});
const A=window.GN_ARC,only=process.argv[2]&&process.argv[2]!=="all"?[process.argv[2]]:["bugs","fight","soak","trunk"],N=+process.argv[3]||6;let bad=0;
for(const k of only){const C=A.CABS[k];if(!C)continue;
  if(k==="trunk"){const r=C.check(400);console.log("trunk: "+r.made+" trunks made, "+r.bad+" that can't be packed");if(r.bad)bad++;continue}
  C.boards.forEach((b,board)=>{for(const n of [1,2,4,6,9]){let won=0,time=0,left=0,far=0;
    for(let s=0;s<N;s++){const order=Array.from({length:n},(_,i)=>"p"+i),S=C.make({order,av:Object.fromEntries(order.map(p=>[p,"ennis"])),seed:s+1,board,quarters:3});let f=0;
      while(!S.over&&f<60*420){f++;order.forEach(p=>S.input(p,Object.assign({},C.cpu(S,p))));S.step(1/60);S.ev.length=0;
        for(const p of order){const q=S.players[p];if(![q.x,q.y,q.hp,q.score].every(Number.isFinite)){console.log("BROKEN",k,b.id,n,s,q);process.exit(1)}}}
      if(!S.over){bad++;console.log("STUCK",k,b.id,"crew",n,"seed",s,"cam",S.cam,"boss",S.boss&&S.boss.m,"foes",(S.foes||S.bugs).length)}
      for(let i=0;i<120;i++)S.step(1/60);if(S.won){won++;left+=S.quarters}if(S.boss)far++;time+=S.endT||420}
    console.log((k+" "+b.id).padEnd(16)+" crew "+n+"  won "+won+"/"+N+"  boss "+far+"/"+N+"  "+Math.round(time/N)+" s  quarters left "+(won?(left/won).toFixed(1):"-"))}})}
process.exit(bad?1:0);
