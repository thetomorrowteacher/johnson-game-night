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
S.SHIP.forEach(c=>ask(c,"ship"));Object.keys(S.QUICK).forEach(k=>S.QUICK[k].forEach(c=>ask(c,"quick "+k)));
const B=window.GN_SAGA_BRANCHES,M=window.GN_SAGA_MORE;let more=0;
Object.entries(B.CH).forEach(([k,h])=>{t(h.name&&h.n&&h.say&&h.open.length&&h.end.length,"channel "+k);h.q.forEach(c=>{ask(c,"channel "+k);more++})});
M.TIME.forEach(x=>{t(x.t&&x.at&&x.open.length===2,x.t+": parts missing");x.open.concat(x.f||[]).forEach(l=>t(l.length<=190,x.t+": long line"));ask(x.a,x.t);ask(x.b,x.t);more+=2});
M.QUEST.forEach(x=>{t(x.talk&&x.do&&x.win&&x.lose&&x.item.length===2,x.t+": parts missing");ask(x.q,x.t);more++});
M.WILD.forEach(w=>t(w.length===3&&w[0].length<=40&&w[1].length<=130&&TR.test(w[2]),"wild: "+w[0]));
const names=M.TIME.map(x=>x.t);t(new Set(names).size===names.length,"two trips with the same name");
console.log(bad.length?bad.join("\n"):"60 episodes to play, "+ALL.length+" written, "+(ALL.length*4+S.SHIP.length+Object.values(S.QUICK).flat().length)+" choices in the episodes, "+more+" on the side, "+((ALL.length-1)*4)+" episode endings, 12 endings of the story. All good.");process.exit(bad.length?1:0);
