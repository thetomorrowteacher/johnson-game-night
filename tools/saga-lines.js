/* The script of the season, for the family's voices.
   node tools/saga-lines.js            every spoken line as CSV: id, who, line
   node tools/saga-lines.js coral      only one person's
   node tools/saga-lines.js --write    lists the clips that are in voice/cast in saga-voices.js, so the game plays them */
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
global.window=global;global.matchMedia=()=>({matches:true});global.document={addEventListener(){}};
["saga-episodes","saga-scenes","saga-talk","saga-branches","saga-more","saga-places","saga-road","saga-ways","saga-recap","saga-shots","saga-stage","saga"].forEach(f=>require(path.join(root,f+".js")));
const E=GN_SAGA_EPISODES,S=GN_SAGA_SCENES,K=GN_SAGA_TALK,out=new Map(),add=(who,x)=>{if(x&&x!=="…")out.set(GN_SAGA.lineId(who,x),[who,x])};
["won","lost","ship","friend","round","retry","pick","tag"].forEach(k=>K[k].forEach(l=>l.forEach(([w,x])=>add(w,x))));
Object.values(K.react).forEach(l=>l.forEach(([w,x])=>add(w,x)));K.nobody.concat(K.disagree).forEach(([w,x])=>add(w,x));
Object.values(S).forEach(s=>{(s.talk||[]).forEach(([w,x])=>add(w,x));add("narrator",s.cost);add("narrator",s.turn)});
const q=c=>{add("narrator",c[2]);add("narrator",c[5])};
/* the long story, its roads and endings, the ways in, and the new things */
const R=GN_SAGA_ROAD,Y=GN_SAGA_WAYS;E.L.concat(R.PATH.seat,R.PATH.table).forEach(e=>{(e.sting||[]).forEach(x=>add("chair",x));e.open.forEach(x=>add("narrator",x));e.q.forEach(q);e.ends.forEach(x=>add("narrator",x));e.late.forEach(x=>add("narrator",x));add("narrator",e.f);if(e.m)e.m.slice(1).forEach(x=>add("narrator",x))});
/* last time on: every sentence its narrator can say (recap-voice.js) */
require("./recap-voice.js").forEach(([,x])=>add("recap",x));
/* the chapters, read by the narrator (saga-book.js) */
require(path.join(root,"saga-book.js"));require(path.join(root,"saga-book-2.js"));require(path.join(root,"saga-book-3.js"));require(path.join(root,"saga-book-4.js"));[0].concat(Object.keys(GN_SAGA_BOOK.L)).forEach(n=>GN_SAGA_BOOK.lines(+n).forEach(x=>add("read",x)));Object.values(GN_SAGA_BOOK.GO).forEach(x=>add("read",x));
/* the beginning of every chapter, the arrival at every game, and the locks in the way (saga-intro-text.js, saga-leads.js, saga-locks.js) */
["saga-intro-text","saga-leads","saga-locks"].forEach(f=>require(path.join(root,f+".js")));const I=GN_SAGA_INTRO_TEXT;I.ARC.forEach(a=>a.slice(1).forEach(l=>add("read",l[1])));
[I.T,I.ROAD.seat,I.ROAD.table].forEach(t=>Object.values(t).forEach(l=>l.forEach(x=>add("read",x))));Object.values(GN_SAGA_LEADS.GO).concat(Object.values(GN_SAGA_LOCKS.SAY)).forEach(x=>add("read",x));
const long=x=>typeof x==="string"?add("narrator",x):Array.isArray(x)&&/^[a-z]+$/.test(x[0])&&x.length===2?add(x[0],x[1]):null;
Object.values(R.THREAD).forEach(x=>(x.of?[x.a,x.b]:x.by?[x.pull,x.seat,x.table]:[x]).forEach(l=>l.forEach(long)));Object.values(R.CROSS).concat(Object.values(R.AFTER),Object.values(R.END).map(e=>e[1].concat(e[2]))).flat().forEach(x=>add("narrator",x));
R.FORK.opts.forEach(o=>add("narrator",o[3]));R.NEW.forEach(x=>{add(x[4][0],x[4][1]);[x[5],x[7],x[8]].forEach(y=>add("narrator",y))});
Object.values(Y.MIDDLE).forEach(x=>{add("narrator",x[0]);add(x[1],x[2])});Object.values(Y.WAY).forEach(w=>w.won.concat(w.lost).forEach(x=>add("narrator",x)));Y.OUT.open.concat(Y.OUT.more,Y.OUT.on).forEach(x=>add("narrator",x));
E.SHIP.forEach(q);Object.values(E.QUICK).forEach(l=>l.forEach(q));K.WRONG.forEach(w=>{add("narrator",w[4]);add("narrator",w[5])});
/* the realities, trips, side quests and deals: anything that is [who, line], a decision's two results, or a line of the story */
const B=GN_SAGA_BRANCHES,M=GN_SAGA_MORE,WHO=["ennis","coral","essence","eden","sahab","morpheus","blip","chair"],nar=l=>[].concat(l||[]).forEach(x=>add("narrator",x));
const walk=x=>{if(Array.isArray(x)){if(WHO.includes(x[0])&&typeof x[1]==="string")add(x[0],x[1]);else if(x.length===7&&/^[hnbk][+-]?$/.test(x[3]))q(x);else x.forEach(walk)}else if(x&&typeof x==="object")Object.entries(x).forEach(([k,v])=>["open","end","f","win","lose","say"].includes(k)?nar(v):walk(v))};
walk(B.CH);walk(B.splitTalk);walk(M.TIME);walk(M.QUEST);walk(M.LATER);nar(B.SPLIT);nar(B.WATCH);nar(M.REDO.flat().filter(x=>typeof x==="string"));M.WILD.forEach(w=>nar(w[1]));M.PAPER.forEach(w=>nar(w[0]));M.QUEST.forEach(x=>nar(x.item[1]));
B.DEAL.forEach(d=>{add("chair",d[0]);nar(d[2]);nar(d[4])});B.STING.flat().concat(Object.values(B.READ).flat()).forEach(x=>add("chair",x));
/* the few lines that are written in saga.js itself */
const src=fs.readFileSync(path.join(root,"saga.js"),"utf8");let m;
const r1=/drive\("(\w+)",(\[[^\]]*\])/g,r2=/who:"(\w+)",text:"([^"]*)"/g;while((m=r1.exec(src)))JSON.parse(m[2]).forEach(x=>add(m[1],x));while((m=r2.exec(src)))add(m[1],m[2]);
const arg=process.argv[2];
if(arg==="--write"){const d=path.join(root,"voice/cast"),have=fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith(".mp3")).map(f=>f.slice(0,-4)).filter(i=>out.has(i)):[];
  const f=path.join(root,"saga-voices.js"),t=fs.readFileSync(f,"utf8");fs.writeFileSync(f,t.replace(/window\.GN_SAGA_VOICES=.*;/,"window.GN_SAGA_VOICES="+JSON.stringify(Object.fromEntries(have.sort().map(i=>[i,1])))+";"));console.log(have.length+" of "+out.size+" lines have a voice.")}
else if(arg==="--count"){const n={};out.forEach(([w])=>n[w]=(n[w]||0)+1);console.log(n,out.size)}
else{console.log("id,who,line");out.forEach(([w,x],i)=>{if(!arg||w===arg)console.log(i+","+w+',"'+x.replace(/"/g,'""')+'"')})}
