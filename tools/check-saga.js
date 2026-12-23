/* node tools/check-saga.js: is the season complete, and does every line fit its place on the TV? */
global.window=global;["episodes","scenes","talk","branches","more","places"].forEach(f=>require("../saga-"+f+".js"));
const S=window.GN_SAGA_EPISODES,C=window.GN_SAGA_SCENES,bad=[];
const t=(ok,m)=>{if(!ok)bad.push(m)},TR=/^[hnbk][+-]?$/;
const ask=(c,w)=>{t(c.length===7,w+": 7 parts");t(TR.test(c[3])&&TR.test(c[6]),w+": trait");t(c[1].length<=40&&c[4].length<=40,w+": button too long");t(c[0].length<=110&&c[2].length<=130&&c[5].length<=130,w+": line too long")};
t(S.L.length===52,"52 episodes, not "+S.L.length);
S.L.forEach(e=>{const w=e.n+" "+e.t;e.q.forEach(c=>ask(c,w));t(e.fin.length===5&&TR.test(e.fin[2])&&TR.test(e.fin[4]),w+": last choice");t(e.ends.length===4&&e.late.length===2&&e.open.length===2,w+": parts missing");
  e.ends.concat(e.open).forEach(x=>t(x.length<=190,w+": long scene ("+x.length+")"));t(!e.m||e.m[0]<e.n,w+": remembers the future");t(!!e.season===(e.n%13===0),w+": season finales are 13, 26, 39, 52");
  const s=C[e.t];t(s&&s.talk.length===3,w+": no middle");if(s)[s.cost,s.turn].forEach(x=>t(x.length<=170,w+": long middle"))});
Object.keys(C).forEach(k=>t(S.L.some(e=>e.t===k),"scene without an episode: "+k));
S.SHIP.forEach(c=>ask(c,"ship"));Object.keys(S.QUICK).forEach(k=>S.QUICK[k].forEach(c=>ask(c,"quick "+k)));
const B=window.GN_SAGA_BRANCHES,M=window.GN_SAGA_MORE;let more=0;
Object.entries(B.CH).forEach(([k,h])=>{t(h.name&&h.n&&h.say&&h.open.length&&h.end.length,"channel "+k);h.q.forEach(c=>{ask(c,"channel "+k);more++})});
M.TIME.forEach(x=>{t(x.t&&x.at&&x.open.length===2,x.t+": parts missing");x.open.concat(x.f||[]).forEach(l=>t(l.length<=190,x.t+": long line"));ask(x.a,x.t);ask(x.b,x.t);more+=2});
M.QUEST.forEach(x=>{t(x.talk&&x.do&&x.win&&x.lose&&x.item.length===2,x.t+": parts missing");ask(x.q,x.t);more++});
M.WILD.forEach(w=>t(w.length===3&&w[0].length<=40&&w[1].length<=130&&TR.test(w[2]),"wild: "+w[0]));
const names=M.TIME.map(x=>x.t);t(new Set(names).size===names.length,"two trips with the same name");
console.log(bad.length?bad.join("\n"):"52 episodes, "+(52*4+S.SHIP.length+Object.values(S.QUICK).flat().length)+" choices in the episodes, "+more+" on the side, "+52*4+" endings. All good.");process.exit(bad.length?1:0);
