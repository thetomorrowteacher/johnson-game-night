/* node tools/check-saga.js: is the season complete, does the long story hang together, and does every line fit its place on the TV? */
global.window=global;["episodes","scenes","talk","branches","more","places","road","ways","recap","plain","shots"].forEach(f=>require("../saga-"+f+".js"));
const S=window.GN_SAGA_EPISODES,C=window.GN_SAGA_SCENES,R=window.GN_SAGA_ROAD,Y=window.GN_SAGA_WAYS,bad=[];
const t=(ok,m)=>{if(!ok)bad.push(m)},TR=/^[hnbk][+-]?$/;
const ask=(c,w)=>{t(c.length===7,w+": 7 parts");t(TR.test(c[3])&&TR.test(c[6]),w+": trait");t(c[1].length<=40&&c[4].length<=40,w+": button too long");t(c[0].length<=110&&c[2].length<=130&&c[5].length<=130,w+": line too long")};
const long=(x,w,n)=>t(x&&x.length<=(n||190),w+": long scene ("+(x||"").length+")");
t(S.L.length===60,"60 episodes, not "+S.L.length);S.L.forEach((e,i)=>t(e.n===i+1,"episode "+(i+1)+" is numbered "+e.n));
const ALL=S.L.concat(R.PATH.seat,R.PATH.table);
ALL.forEach(e=>{const w=e.n+" "+e.t;e.q.forEach(c=>ask(c,w));t(e.fin.length===5&&TR.test(e.fin[2])&&TR.test(e.fin[4]),w+": last choice");t(e.ends.length===4&&e.late.length===2&&e.open.length===2,w+": parts missing");
  e.ends.concat(e.open,e.late).forEach(x=>long(x,w));t(!e.m||e.m[0]<e.n,w+": remembers the future");t(!!e.season===(e.n%13===0||e.n===60),w+": season finales are 13, 26, 39, 52 and 60");
  t(e.n<53||e.n===60||e.sting,w+": no sting");const s=C[e.t];t(s&&s.talk.length===3,w+": no middle");if(s)[s.cost,s.turn].forEach(x=>long(x,w+" middle",170))});
Object.keys(C).forEach(k=>t(ALL.some(e=>e.t===k),"scene without an episode: "+k));
/* the long story */
const shot=(y,w)=>typeof y==="string"?long(y,w):y.card?t(y.name,w+": card"):(t(y.length===2,w+": line"),long(y[1],w));
const cards=[];for(let n=1;n<=60;n++){const x=R.THREAD[n],own=n>52&&n!==58&&n!==59;t(!!x!==own,"thread "+n);if(!x)continue;(x.of?[x.a,x.b]:x.by?[x.pull,x.seat,x.table]:[x]).forEach(l=>l.forEach(y=>{shot(y,"thread "+n);if(y.card)cards.push(y.card)}));t(!x.of||x.of<n,"thread "+n+" remembers the future")}
t(cards.join()==="1,2,3,4,5,6,7,8,9","the nine place cards: "+cards);
Object.keys(R.CROSS).forEach(n=>{R.CROSS[n].concat(R.AFTER[n]).forEach(x=>long(x,"crossroad "+n));t(R.CROSS[n].length===2&&R.AFTER[n].length===2,"crossroad "+n)});
t(R.FORK.opts.length===3&&R.FORK.opts.every(o=>R.PATH[o[0]]&&R.PATH[o[0]].length===4&&R.ROADS[o[0]]&&R.ROADOPT[o[0]]&&R.AFTER[o[0]]),"three roads of four episodes");
Object.keys(R.PATH).forEach(k=>R.PATH[k].forEach((e,i)=>t(e.n===54+i,"road "+k+" "+e.t)));
t(Object.keys(R.END).length===12,"12 endings");Object.entries(R.END).forEach(([k,e])=>{t(e.length===3&&e[1].length===3,"ending "+k);e[1].forEach(x=>long(x,"ending "+k,260))});
Object.keys(R.OPT).forEach(k=>t(R.END[k]&&R.OPT[k][0].length<=40,"last vote "+k));
const TAG=["move","brain","talk","nerve","team"];R.NEW.forEach(x=>{const w="new "+x[2];t(["game","mini","boss"].includes(x[1])&&TAG.includes(x[6]),w+": kind or tag");long(x[4][1],w);long(x[5],w,130);if(x[1]!=="game"){long(x[7],w);long(x[8],w)}});
t(new Set(R.NEW.map(x=>x[2])).size===R.NEW.length,"the same new thing twice");
/* last time on: a question for every night, that fits in the time it's on */
const Q=window.GN_SAGA_RECAP;for(let n=1;n<=60;n++)(n>53&&n<58?["pull","seat","table"]:["pull"]).forEach(k=>{const h=Q.hook(n,k);t(h&&h.length<=140&&/[?!.]$/.test(h),"recap question "+n+" "+k+" ("+(h||"").length+")")});
/* the calm story: a plain goal, a reason to play and a plain ending for every night, on every road */
const P=window.GN_SAGA_PLAIN;ALL.forEach(e=>{const k=Object.keys(R.PATH).find(r=>R.PATH[r].includes(e))||"pull",x=P.of(e.n,k),w="plain "+e.n+" "+k;t(x&&x.length===4,w);if(!x)return;
  t(x[0].length<=70&&!/[.!]$/.test(x[0]),w+": goal");t(x[1].length<=75,w+": why we play");t(x[2].length<=110&&x[3].length<=110&&/[.!?]$/.test(x[2])&&/[.!?]$/.test(x[3]),w+": ending")});
Object.keys(P.KNOW).forEach(n=>t(P.KNOW[n].length<=130,"plain, what we know "+n));P.FIRST.forEach((x,i)=>long(x.text,"plain, first night "+i));
/* ways in, chances */
Object.keys(Y.MIDDLE).forEach(n=>{long(Y.MIDDLE[n][0],"middle "+n);t(+n<=52&&Y.MIDDLE[n].length===3,"middle "+n)});
["quiet","loud","odd"].forEach(w=>{t(Y.SAY[w].length>=5&&Y.SAY[w].every(x=>x.length<=40),"way "+w);Y.WAY[w].won.concat(Y.WAY[w].lost).forEach(x=>long(x,"way "+w))});
Y.CAUGHT.forEach((x,i)=>{long(x[0],"caught "+i);t(x.length===5,"caught "+i);x.slice(2).forEach(a=>{t(a[0].length<=44&&TR.test(a[2]),"caught "+i+": "+a[0]);long(a[1],"caught "+i)})});
const fs=require("fs");Object.values(window.GN_SAGA_SHOTS.SHOT).forEach(m=>Object.values(m).flat().forEach(f=>t(fs.existsSync(require("path").join(__dirname,"..",window.GN_SAGA_SHOTS.src(f))),"no drawing "+f)));
/* the chapters told as a graphic novel */
require("../saga-book.js");require("../saga-book-2.js");require("../saga-book-3.js");require("../saga-book-4.js");require("../keep-props.js");require("../keep-props-2.js");{const DR=["sound","hand","button","socks","folded"].concat(Object.keys(window.GN_KEEP_PROPS)),SP=["ennis","coral","essence","eden","morpheus","blip","chair","mama","six","weather","odessa","banneker","dell","pearl","rewind","winnie","loretta"],BK=window.GN_SAGA_BOOK,A=["ennis","coral","essence","eden"],at=f=>require("path").join(__dirname,"..",f),has=(f,w)=>t(!f||/^(chair|space|game:|tile:)/.test(f)||/^drawn:/.test(f)&&window.GN_KEEP_PROPS[f.slice(6)]||fs.existsSync(at(f)),w+": no picture "+f);
 const page=(p,w)=>{t(Array.isArray(p)&&p.length>=1&&p.length<=3,w+": rows");p.forEach(r=>{t(r.length>=1&&r.length<=3,w+": panels in a row");r.forEach(x=>{const s=x.t||x.q;t(s&&s.length<=130,w+": long panel: "+s);t(!x.q||x.w&&x.say,w+": who says it, or what the narrator reads: "+s);has(x.art,w);has(x.bg,w);[].concat(x.pic||[]).forEach(p=>{if(!DR.includes(p.src))has(p.src,w)});t(!x.q||SP.includes(x.w),w+": nobody is called "+x.w);t(!/photo\.webp/.test(x.bg||x.art||""),w+": that picture is the finale's")})})},pages=(l,w)=>{t(l&&l.length,w+": missing");(l||[]).forEach(p=>page(p,w))};
 pages(BK.FIRST,"book, first pages");Object.keys(BK.L).forEach(n=>{const b=BK.L[n],w="book "+n,e=+n===1?null:window.GN_SAGA_EPISODES.L[n-2];
  ["open","trail","more","clue","turn","coda"].forEach(k=>pages(b[k],w+" "+k));b.call.forEach(x=>pages(x,w+" call"));t(b.call.length===2&&b.ends.length===4&&b.won.length===2&&b.lost.length===2&&b.late.length===2&&b.last&&b.next,w+": parts missing");b.ends.forEach(x=>pages(x,w+" ending"));
  [b.won,b.lost,b.late,b.fork.map(f=>f.echo)].forEach(l=>l.forEach(x=>page([[typeof x==="string"?{t:x}:x]],w+" one line")));t(b.ask.length===2&&b.a.length===2&&b.fork.length===2,w+": decisions");b.a.forEach(q=>{t(q.length===2,w+": answers");q.forEach(x=>pages(x,w+" answer"))});
  b.fork.forEach((f,i)=>{const v=w+" branch "+i;pages(f.more,v);t(f.ask&&f.echo,v+": parts missing");t(!f.opts||f.opts.length===4&&TR.test(f.opts[1])&&TR.test(f.opts[3])&&f.opts[0].length<=44&&f.opts[2].length<=44,v+": options");t(f.a.length===2,v+": answers");f.a.forEach(x=>pages(x,v+" answer"))});
  const who=b.who.concat(b.fork.map(f=>f.who));who.forEach(x=>t(!x||A.includes(x),w+": who decides "+x));t(who.some(Boolean)&&who.some(x=>!x),w+": some decisions are one person's, some are the family's")})}
S.SHIP.forEach(c=>ask(c,"ship"));Object.keys(S.QUICK).forEach(k=>S.QUICK[k].forEach(c=>ask(c,"quick "+k)));
const B=window.GN_SAGA_BRANCHES,M=window.GN_SAGA_MORE;let more=0;
Object.entries(B.CH).forEach(([k,h])=>{t(h.name&&h.n&&h.say&&h.open.length&&h.end.length,"channel "+k);h.q.forEach(c=>{ask(c,"channel "+k);more++})});
M.TIME.forEach(x=>{t(x.t&&x.at&&x.open.length===2,x.t+": parts missing");x.open.concat(x.f||[]).forEach(l=>t(l.length<=190,x.t+": long line"));ask(x.a,x.t);ask(x.b,x.t);more+=2});
M.QUEST.forEach(x=>{t(x.talk&&x.do&&x.win&&x.lose&&x.item.length===2,x.t+": parts missing");ask(x.q,x.t);more++});
M.WILD.forEach(w=>t(w.length===3&&w[0].length<=40&&w[1].length<=130&&TR.test(w[2]),"wild: "+w[0]));
const names=M.TIME.map(x=>x.t);t(new Set(names).size===names.length,"two trips with the same name");
/* what every answer leads to, the beginning of every chapter, and the locks */
["leads","intro-text","intro","locks"].forEach(f=>require("../saga-"+f+".js"));{const D=window.GN_SAGA_LEADS,X=window.GN_SAGA_INTRO_TEXT,IN=window.GN_SAGA_INTRO,K=window.GN_SAGA_LOCKS,GAMES=Object.keys(window.GN_SAGA_TALK.PLACE),words=s=>s.split(/\s+/).length;
 GAMES.forEach(g=>t(D.GO[g]&&D.GO[g].length<=125,"no arrival line for "+g));
 const lead=(x,w)=>{t(x&&x.g.length&&x.g.every(g=>GAMES.includes(g)),w+": leads to a game that isn't there");t(x&&x.why&&x.why.length<=130,w+": why this game")};
 const road=(n,k)=>{const book=n<14;for(const i of [0,1,2])for(const b of i===2&&book?[false,true]:[false]){const two=[0,1].map(a=>{const x=D.of(n,k,i,a,b);lead(x,"leads "+n+" "+k+" "+i+a);return x?x.g:[]});t(!two[0].some(g=>two[1].includes(g)),"leads "+n+" "+k+" "+i+": both answers lead to the same game")}};
 for(let n=1;n<=60;n++)(n>53&&n<58?["pull","seat","table"]:["pull"]).forEach(k=>{road(n,k);const l=X.of(n,k);t(l&&l.length===2&&/^Tonight\b/.test(l[0])&&l.every(x=>words(x)<=40&&/[.!?]$/.test(x)),"beginning of "+n+" "+k)});
 X.ARC.forEach((a,i)=>{t(a.length===3&&(!i||a[0]>X.ARC[i-1][0]),"big story "+a[0]);a.slice(1).forEach(l=>t(IN.LOOK.includes(l[0])&&words(l[1])<=40,"big story "+a[0]+": "+l[1]))});X.FIRST.forEach(k=>t(IN.LOOK.includes(k),"look "+k));t(X.FIRST.length===window.GN_SAGA_BOOK.FIRST.flat(2).length,"first night: a look for every line");
 Object.values(IN.PIC).forEach(f=>t(f.startsWith("drawn:")?window.GN_KEEP_PROPS[f.slice(6)]:fs.existsSync(require("path").join(__dirname,"..",f)),"no picture "+f));
 /* every lock can be opened, by one phone or by ten, and everybody has a part in it when there is enough to go round */
 for(let p=1;p<=10;p++)for(const hard of [false,true])for(let z=0;z<40;z++){const w=" for "+p+(hard?", hard":"");let x=K.make.dials(p,hard);t(x.at.every((v,k)=>v!==x.goal[k])&&x.own.every(o=>o<p)&&x.know.flat().length===x.n,"dials"+w);
  x=K.make.letters(p,hard);t(x.has.flat().sort((a,b)=>a.i-b.i).map(l=>l.c).join("")===x.word,"letters"+w);
  x=K.make.path(p,hard);t([0,1,2,3].every(k=>x.own.some(o=>o.includes(k)))&&x.own.every(o=>o.length),"path"+w);
  x=K.make.scale(p,hard);t(x.on.reduce((n,i)=>n+x.kg[i],0)===x.want&&x.own.every(o=>o<p)&&new Set(x.own).size===p,"scale"+w);
  x=K.make.wires(p,hard);const N=x.w.length,CO=["red","blue","yellow","green","white","pink"],nm=i=>CO[x.w[i].c],fit=c=>i=>{let m;if(/has stripes/.test(c))return x.w[i].s;if(/no stripes/.test(c))return !x.w[i].s;if(/It's the first/.test(c))return i===0||i===N-1;if(/It isn't the first/.test(c))return i>0&&i<N-1;if(m=/isn't the (\w+) one/.exec(c))return nm(i)!==m[1];if(m=/(left|right) of (\w+)/.exec(c)){const j=[...Array(N).keys()].find(j=>nm(j)===m[2]);return m[1]==="left"?i<j:i>j}throw c};
  t([...Array(N).keys()].filter(i=>x.know.flat().every(c=>fit(c)(i))).join()===String(x.t),"wires"+w);x=K.make.same(p,hard);t(x.q.length>=x.need+1,"same"+w)}
 Object.keys(K.SAY).forEach(k=>t(K.make[k]&&K.DEFS.some(d=>d.id==="lock-"+k)&&K.SAY[k].length<=130,"lock "+k))}
console.log(bad.length?bad.join("\n"):"60 episodes to play, "+ALL.length+" written, "+(ALL.length*4+S.SHIP.length+Object.values(S.QUICK).flat().length)+" choices in the episodes, "+more+" on the side, "+((ALL.length-1)*4)+" episode endings, 12 endings of the story. All good.");process.exit(bad.length?1:0);
