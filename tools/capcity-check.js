/* node tools/capcity-check.js: reads every question of Cap City, then lets made-up people play to see if the towers stay fair. */
global.window=global;const fs=require("fs"),path=require("path"),vm=require("vm");
["capcity-questions.js","capcity-sim.js"].forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(__dirname,"../games",f),"utf8"),{filename:f}));
const S=GN_CAPSIM;let bad=0;const no=t=>{bad++;console.log("FAIL "+t)},eq=(t,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))no(t+": "+JSON.stringify(a)+", not "+JSON.stringify(b))};
const seen=new Set();
S.ALL.forEach(q=>{
  if(q.a.length!==3||q.a.some(a=>!a.trim())||new Set(q.a).size!==3)no(q.id+" needs three different answers: "+q.q);
  q.a.forEach(a=>{if(a.length>35)no(q.id+": too long: "+a)});
  if(!q.why||q.why.length>150)no(q.id+": the why is missing or too long");if(!/[?]$/.test(q.q)||q.q.length>90)no(q.id+": the question is too long or has no question mark: "+q.q);
  if(seen.has(q.q))no("twice: "+q.q);seen.add(q.q);
});
GN_CAP.packs.forEach(p=>{const n=S.ALL.filter(q=>q.pack===p.id).length;if(n<10)no(p.name+" has only "+n+" questions")});
eq("need",[1,2,3,4,5,9,29].map(S.need),[1,1,2,2,3,5,15]);
eq("turns",[[2,2],[4,2],[5,2],[6,2],[7,2],[4,3],[5,3],[12,1],[30,3]].map(a=>S.turns(...a)),[4,8,10,12,7,12,10,12,12]);
const V=["b","c","d","e"],T=(votes,right,mult)=>S.settle({chair:"a",voters:V,votes,right,mult:mult||1});
eq("caught",T({b:false,c:false,d:false,e:true},false).up,{b:1,c:1,d:1});
eq("fooled two",T({b:true,c:true,d:false,e:false},false).up,{a:3,d:1,e:1});
eq("true, nobody buys it",T({b:false,c:false,d:false,e:false},true).up,{a:3});
eq("double, one didn't vote",T({b:true,c:false,d:false},true,2).up,{a:6,b:2});
eq("no vote counts as believing",T({b:false,c:false},false).ok,true);eq("one believer out of four is not enough",T({b:true,c:false,d:false,e:false},false).ok,false);
eq("points",S.points({a:9,b:9,c:4,d:1,e:0}),{a:5,b:5,c:3,d:2,e:0});
/* balance: how many floors come from the chair and from voting */
[2,3,4,6,10].forEach(n=>{const ids=Array.from({length:n},(_,i)=>"p"+i);let ok=0,chair=0,vote=0,N=20000;
  for(let g=0;g<N;g++){const right=Math.random()<.45,r=S.settle({chair:ids[0],voters:ids.slice(1),votes:Object.fromEntries(ids.slice(1).map(p=>[p,Math.random()<(right?.55:.4)])),right,mult:1});ok+=r.ok;chair+=r.up.p0||0;vote+=ids.slice(1).reduce((s,p)=>s+(r.up[p]||0),0)/(n-1)}
  console.log(n+" people: the chair is believed "+Math.round(ok/N*100)+"% of the time, "+(chair/N).toFixed(1)+" floors a turn there, "+(vote/N).toFixed(1)+" for voting")});
console.log(S.ALL.length+" questions. "+(bad?bad+" problems":"All good"));process.exit(bad?1:0);
