/* Plays every level of Stack with computer players and no screen:  node tools/stack-check.js [level] [games per table size]
   Fails when a card is lost or doubled, or when a game doesn't end. */
const fs=require('fs'),vm=require('vm');const D=require('path').join(__dirname,'../');let bad=0;
let now=1e12;class FD extends Date{static now(){return now}}
const win={};const ctx=vm.createContext({window:win,Date:FD,Math,JSON,console,Promise,setInterval(){},Object,Set,Map,Array,Number,String,isNaN});
['lives.js','levels.js','games/stack-phase.js','games/stack-count.js','games/stack.js'].forEach(f=>{vm.runInContext(fs.readFileSync(D+f,'utf8'),ctx,{filename:f});if(win.GN_LIVES)ctx.GN_LIVES=win.GN_LIVES});
const G=win.GN_PLUGINS.uno;let H,cfg;const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const K={get H(){return H},mode:'host',rnd,shuffle,cfg:()=>cfg,nameOf:p=>p,api:async()=>({round:1}),setCards:async()=>{},broadcast(){G.pub()},renderHost(){},cue(){},FX:{play(){}},ANN:{say(){}},addScores(m){H.sc=m},setPhase(p){H.phase=p},cpu:{soon:()=>true}};
G.init(K);
(async()=>{const only=process.argv[2],N=+process.argv[3]||5;
for(const lv of win.GN_LEVELS.uno){if(only&&only!==lv.id)continue;const r={};
 for(const n of [2,3,4,6,10]){if(lv.min>n)continue;let T=[],stuck=0;
  for(let g=0;g<N;g++){cfg=Object.assign({},G.defaults,lv.set);const ids=[...Array(n)].map((_,i)=>'p'+i);H={roster:ids.map(p=>({pid:p})),phase:'play',code:'x'};await G.deal(ids);
   const x=H.ext;let base=0;let acts=0,turns=0,lt=-1,idle=0;const tot=()=>x.mode?0:x.draw.length+x.discard.length+(x.pile?x.pile.cards.length:0)+x.order.reduce((s,p)=>s+x.hands[p].length,0);
   while(H.phase==='play'&&acts<1500){if(ids.some(p=>x.hands[p].length>150))break; /* a hand that keeps growing counts as stuck */
     acts++;now+=1000;let did=false;const n0=x.n;for(const p of ids){if(H.phase!=='play')break;const a=G.cpu(p);if(a){G.onAct(Object.assign({},a,{pid:p}));did=true}}
     if(x.turn!==lt){lt=x.turn;turns++}
     const all=[].concat(x.draw,x.discard,x.pile?x.pile.cards:[],...Object.values(x.hands),...(x.stash?Object.values(x.stash):[]),...(x.side?[].concat(...Object.values(x.side)):[]),...(x.build?x.build.map(b=>b.cards):[]),...(x.table?x.table.map(b=>b.cards):[]));
     if(all.some(c=>typeof c!=='string'))throw Error('bad card '+lv.id);if(new Set(all).size!==all.length)throw Error('dup '+lv.id+' '+x.last);
     if(x.k===(x._k||x.k)&&base&&all.length!==base)throw Error('lost cards '+lv.id+' '+x.last);if(x.k!==x._k){x._k=x.k}base=all.length;idle=x.n===n0?idle+1:0;if(idle>50){break}}
   if(H.phase!=='result'){stuck++;bad++}T.push(turns);G.handLosers();}
  T.sort((a,b)=>a-b);r[n]=T[N>>1]+'/'+T[Math.floor(N*.95)]+(stuck?' STUCK'+stuck:'');}
 console.log(lv.id.padEnd(11),Object.entries(r).map(([n,t])=>n+' players '+t).join('   '))}process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
