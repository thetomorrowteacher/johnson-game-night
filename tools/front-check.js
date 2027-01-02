/* node tools/front-check.js: reads the pages and every question of Frontin', and plays the guessing through for 3 to 30 people. */
global.window=global;const fs=require("fs"),path=require("path"),vm=require("vm"),R=path.join(__dirname,"..");
["front-pages.js","front-questions.js","front-sim.js"].forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(R,"games",f),"utf8"),{filename:f}));
const F=GN_FRONT;let bad=0;const no=t=>{bad++;console.log("FAIL "+t)};
if(new Set(F.pages.map(p=>p.n)).size!==F.pages.length)no("two pages have the same name");
F.pages.forEach(p=>{if(!p.b||p.b.length>44||p.n.length>22)no("page "+p.n);if(!fs.existsSync(path.join(R,p.src)))no("no picture "+p.src)});
if(F.pages.length<F.MAX*2)no("not enough pages to deal two each");
F.rooms.forEach(r=>{if(r.q.length<6)no(r.id+" has "+r.q.length+" questions");r.q.forEach(q=>{if(q.s.length!==6)no(r.id+": "+q.q+" has "+q.s.length+" answers");if(q.q.length>70)no("long question: "+q.q);
  q.s.forEach(s=>{if(s.length>60)no("long answer: "+s);const f=F.fix(r.rule,s);if(f.t!==s||f.no)no(r.id+" breaks its own rule: "+s)})})});
const T=(rule,t,want)=>{const f=F.fix(rule,t),got=f.no?null:f.t;if(got!==want)no(JSON.stringify([rule,t])+" gave "+got)};
T("three","one two three four",null);T("three","not  today, y'all","not today, y'all");T("emoji","ha 😀",null);T("emoji"," 😀 🎉 ","😀 🎉");T("emoji","123",null);T("","   ",null);T("","hey\nthere","hey there");T("emoji","👩🏾‍🚀❤️","👩🏾‍🚀❤️");
/* who guesses which page: never your own, nobody twice, and every page is guessed about the same number of times */
for(let n=3;n<=F.MAX;n++)for(const fans of [0,1,18]){
  const own={};for(let i=0;i<n;i++)own[i*2]="p"+i;const ring=Object.keys(own).map(Number),c={},a={},ids=Object.values(own).concat(Array.from({length:fans},(_,i)=>"f"+i));ring.forEach(g=>a[own[g]]=F.turn(ring,g));for(let i=0;i<fans;i++)a["f"+i]=F.turn(ring,null,i);
  ids.forEach(id=>{const l=a[id];if(new Set(l).size!==l.length||l.some(g=>own[g]===id))no("bad list for "+id+" of "+n);if(l.length!==Math.min(F.GUESSES,Object.keys(own).filter(g=>own[g]!==id).length))no("short list "+n);l.forEach(g=>c[g]=(c[g]||0)+1)});
  const v=Object.keys(own).map(g=>c[g]||0);if(Math.max(...v)-Math.min(...v)>2)no("uneven with "+n+" and "+fans+": "+v)}
console.log(F.pages.length+" pages, "+F.rooms.length+" floors, "+F.rooms.reduce((n,r)=>n+r.q.length,0)+" questions. "+(bad?bad+" problems":"All good"));process.exit(bad?1:0);
