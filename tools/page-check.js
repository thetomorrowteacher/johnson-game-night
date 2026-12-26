/* Plays every chapter of Same Page with computer players and says where a crew gets stuck. Run it after changing a room, a chapter or a rule.
     node tools/page-check.js            every chapter, with crews of 1, 2 and 4
     node tools/page-check.js rain       one chapter
     node tools/page-check.js rain 2 v   one chapter, crews of 2, with times and falls for every room */
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..","games");
const w={};w.window=w;const c=vm.createContext(w);["page-sim","page-chapters","page-cpu"].forEach(f=>vm.runInContext(fs.readFileSync(path.join(R,f+".js"),"utf8"),c,{filename:f}));
const [,,only,size,loud]=process.argv,P=w.GN_PAGE,LIST=w.GN_PAGES.LIST.filter(q=>!only||only==="all"||q.id===only);let bad=0;
for(const ch of LIST)for(const n of size?[+size]:[1,2,4])for(let seed=1;seed<=(loud?1:3);seed++){
  const order=[],crew={};for(let i=0;i<n*2;i++){order.push("p"+i);crew["p"+i]=i%2}
  /* cpu:{} means their falls cost ink, like a person's */
  const S=P.make({ch,d:ch.hard,order,crew,lives:99,seed}),rooms=[];let room=0,t0=0,falls=0,stuck="";const why={};
  order.forEach(p=>{S.players[p].cpu=true});
  while(!S.done&&!S.over&&!stuck){for(const p of order)S.input(p,w.GN_PAGECPU.think(S,p));S.step(1/60);
    for(const e of S.ev.splice(0)){if(e[0]==="oops"){falls++;const k=S.R().kind+":"+e[5];why[k]=(why[k]||0)+1}if(e[0]==="room"){rooms.push(S.L.rooms[room].kind+" "+(S.t-t0).toFixed(0)+"s"+(falls?" "+falls+"x":""));room=S.room;t0=S.t;falls=0}}
    if(S.t-t0>150)stuck=S.R().kind+" (room "+S.room+") "+order.map(p=>{const m=S.players[p];return p+(m.st)+" x"+m.x.toFixed(1)+" y"+m.y.toFixed(1)+" s"+(m.s-S.R().s0).toFixed(1)}).join(" | ")}
  if(stuck)bad++;const tot=Object.values(why).reduce((a,b)=>a+b,0);
  if(stuck||loud||seed===1)console.log((stuck?"STUCK ":"ok    ")+ch.id+" crews of "+n+" seed "+seed+"  "+Math.floor(S.t/60)+":"+String(Math.floor(S.t%60)).padStart(2,"0")+"  "+tot+" falls  "+S.words+"/"+S.L.words.length+" words"+(stuck?"  "+stuck:""));if(loud)console.log("   "+rooms.join(", ")+"\n   "+JSON.stringify(why));
}
console.log(bad?bad+" stuck":"Every chapter can be finished.");process.exit(bad?1:0);
