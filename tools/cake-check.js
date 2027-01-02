/* Checks Cut It Out! without a screen: every thing has its six pictures, every setup has exactly one cake, the cake is as likely in every case,
   the scoring holds up, and things come back only after the others. Run: node tools/cake-check.js */
global.window=global.window||{};const fs=require("fs"),path=require("path"),C=require("../games/cake-things.js");let bad=0;const fail=t=>{bad++;if(bad<20)console.error("✗ "+t)},eq=(a,b,t)=>{if(JSON.stringify(a)!==JSON.stringify(b))fail(t+": "+JSON.stringify(a))};
const ids=Object.keys(C.THING),R=Math.random;
ids.concat("gold").forEach(o=>{for(let v=1;v<=6;v++)if(!fs.existsSync(path.join(__dirname,"../games/art/cake",o+"-"+v+".webp")))fail("no picture "+o+"-"+v)});
ids.forEach(o=>["name","one","d","tell","in"].forEach(k=>{if(!C.THING[o][k])fail(o+" has no "+k)}));
if(ids.length<10)fail("needs ten things or more");if(new Set(C.ROOMS.map(r=>r.id)).size!==C.ROOMS.length)fail("two rooms with one id");
const at=[0,0,0,0,0],N=20000;
for(let i=0;i<N;i++){const m=i%4===0,l=m?C.mix(ids,R).slice(0,5):[ids[i%ids.length]],s=C.setup(l,R);at[s.fake]++;
  if(s.cases.length!==5||s.cases.filter(c=>c.v===5).length!==1||s.cases[s.fake].v!==5)fail("one cake in five");
  if(new Set(s.cases.map(c=>c.o+c.v)).size!==5)fail("two cases with the same picture");if(m&&new Set(s.cases.map(c=>c.o)).size!==5)fail("a mixed shelf needs five things")}
at.forEach((n,i)=>{if(Math.abs(n/N-.2)>.02)fail("case "+(i+1)+" holds the cake "+(n/N*100).toFixed(1)+"% of the time")});
let seen=[];for(let g=0;g<6;g++){const l=C.choose(5,seen,R);if(new Set(l).size!==5)fail("the same thing twice in a game");if(g<Math.floor(ids.length/5)&&l.some(o=>seen.includes(o)))fail("game "+(g+1)+" repeats something too soon");seen=seen.filter(o=>!l.includes(o)).concat(l)}
let s=C.score({a:2,b:2,c:1,d:null},2,["c","b","a"],"z");eq(s.pts,{a:2,b:3,c:0,d:0,z:2},"points");eq(s.lose,["c","d"],"who loses a chance");eq(s.first,"b","first right one");
s=C.score({a:2},2,["a"],"z");eq(s.lose,["z"],"nobody fooled");eq(s.pts,{a:3,z:0},"nobody fooled, points");s=C.score({a:0,b:0,c:0,d:0},2,["a"],"z");eq(s.pts.z,3,"the Baker's most");
eq(C.decoy({a:1,b:1,c:3,d:2,e:null},2),1,"where the knife bounces");eq(C.decoy({a:2},2),null,"no bounce when nobody's wrong");
if(bad){console.error(bad+" problems");process.exit(1)}console.log("✓ "+ids.length+" things, "+C.ROOMS.length+" rooms, "+N+" setups");
