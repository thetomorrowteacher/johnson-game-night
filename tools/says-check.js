/* node tools/says-check.js: reads the whole survey of Says Who? and tries the matching and the odds of the last round. */
global.window=global;const fs=require("fs"),path=require("path"),vm=require("vm");
["says-questions.js","says-sim.js"].forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(__dirname,"../games",f),"utf8"),{filename:f}));
const S=GN_SAYSIM;let bad=0;const no=t=>{bad++;console.log("FAIL "+t)};
S.BOARDS.concat(S.QUICK).forEach(b=>{
  const sum=b.a.reduce((s,a)=>s+a.p,0),board=!b.id.startsWith("quick");
  if(sum>100||sum<90)no(b.id+" adds up to "+sum);
  if(board&&(b.a.length<5||b.a.length>8))no(b.id+" has "+b.a.length+" answers");
  b.a.forEach((a,i)=>{if(i&&a.p>b.a[i-1].p)no(b.id+" is out of order at "+a.t);if(a.t.length>30)no(b.id+": too long for the board: "+a.t);a.w.forEach(w=>{const m=S.match(b,w);if(m!==i)no(b.id+": \""+w+"\" lands on "+(m<0?"nothing":b.a[m].t)+", not "+a.t)})});
  if(S.MISS.filter(m=>S.match(b,m)<0).length<6)no(b.id+": computer players have too few wrong answers");
});
const find=q=>S.BOARDS.concat(S.QUICK).find(b=>b.q.includes(q)),T=(q,t,want)=>{const b=find(q),m=S.match(b,t),got=m<0?null:b.a[m].t;if(got!==want)no("\""+t+"\" for \""+b.q+"\" gave "+got+", not "+want)};
T("lose around the house","the TV remot","Remote");T("lose around the house","My car keys!!","Keys");T("lose around the house","kyes","Keys");T("lose around the house","fone",null);T("lose around the house","a banana",null);
T("mess up at the cookout","potatoe salad","Potato salad");T("mess up at the cookout","mac & cheese","Mac and cheese");T("mess up at the cookout","salad",null);
T("something with wheels","a red car","Car");T("a tail","hot dog",null);T("a tail","my dog","Dog");T("something cold","ice cream","Ice cream");T("something cold","icecream","Ice cream");
T("Bahamas","conk salad","Conch");T("porch to do","gossiping","Talk");T("the TV watches","falling asleep","Sleep");T("school day","6:30","Six");T("toast","peanut butter","Peanut butter");T("lose around the house","",null);
T("Christmas and pretend","sox",null);T("New Year's Day plate","blackeyed peas","Black-eyed peas");T("name for grandmother".slice(9),"big mama","Big Mama");
/* the last round: five questions, one or two people of about the computers' skill */
const R=(n,k)=>{let won=0;for(let g=0;g<4000;g++){let sum=0;const qs=S.QUICK.slice().sort(()=>Math.random()-.5).slice(0,5);qs.forEach(b=>{const up=[];for(let i=0;i<n;i++){const m=S.match(b,S.guess(b,up,k));if(m>=0)up.push(m)}sum+=S.total(b,up)});if(sum>=S.GOAL(n))won++}return Math.round(won/40)};
console.log("Last round won: two people "+[.6,.8,.95].map(k=>R(2,k)+"%").join(" / ")+", one person "+[.6,.8,.95].map(k=>R(1,k)+"%").join(" / ")+" (skill .6 / .8 / .95)");
console.log(S.BOARDS.length+" board questions, "+S.QUICK.length+" quick ones, "+S.BOARDS.concat(S.QUICK).reduce((n,b)=>n+b.a.reduce((m,a)=>m+a.w.length,0),0)+" ways to answer. "+(bad?bad+" problems":"All good"));
process.exit(bad?1:0);
