/* Rides every ride of Front Seat by itself, by day, after dark and with the gentle setting, with crews of different sizes. Prints how long each one takes and what crews score.
   Fails if a ride never ends, a number goes bad, a track runs into itself, or a crew that tries can't do well (or one that doesn't try still does).   node tools/park-check.js [rides each] [ride] */
global.window=global;require(require("path").join(__dirname,"../games/park-sim.js"));
const P=GN_PARK,RUNS=+process.argv[2]||5,only=process.argv[3];let bad=0;const say=t=>{bad++;console.log("  ✗ "+t)};
for(const L of P.RIDES){if(only&&only!==L.id)continue;
  for(const dark of [0,1])for(const gentle of [0,1]){
    const K=P.make({ride:L.id,dark,gentle,seed:1}).K;if(K){let m=99,w="";for(let i=0;i<K.n;i+=3)for(let j=i+45;j<K.n;j+=3){const d=Math.hypot(K.P[i*3]-K.P[j*3],K.P[i*3+1]-K.P[j*3+1],K.P[i*3+2]-K.P[j*3+2]);if(d<m){m=d;w=i+" and "+j}}if(m<7)say(L.id+(gentle?" gentle":"")+": the track passes "+m.toFixed(1)+" m from itself at "+w)}
    if(gentle&&dark)continue;const row=[];
    for(const [n,skill] of [[1,.9],[1,.5],[4,.7],[8,.7],[30,.6],[4,-1]]){let sum=0,T=0,big=0;
      for(let g=0;g<RUNS;g++){const ids=Array.from({length:n},(_,i)=>"p"+i),R=P.make({ride:L.id,dark,gentle,seed:g*13+5,n}),S=P.game(R,ids),B=skill<0?[]:ids.map(p=>P.brain(S,R,p,skill));let i=0;
        for(;i<20*400&&!S.done;i++){B.forEach(f=>f());S.step(.05);S.ev.length=0;if(i%30===0){const s=JSON.stringify(S.snap());big=Math.max(big,s.length);if(/null|NaN/.test(s)){say(L.id+": bad number in the news "+s);break}}
          if(i===700){const k=JSON.parse(JSON.stringify(S.keep())),R2=P.make({ride:L.id,dark,gentle,seed:g*13+5,n}),S2=P.game(R2,ids);S2.load(k);if(S2.crew()!==S.crew())say(L.id+": a saved ride comes back different")}}
        if(!S.done)say(L.id+": never ended");if(!S.flash)say(L.id+": no photo");sum+=S.crew();T+=S.t}
      const c=sum/RUNS;if(skill>=.7&&c<60)say(L.id+(dark?" dark":"")+" "+n+": a good crew only gets "+c.toFixed(0));if(skill<0&&c>=P.PASS)say(L.id+": a crew that does nothing gets "+c.toFixed(0));
      row.push((skill<0?"idle":n+"@"+skill)+" "+c.toFixed(0)+" "+(T/RUNS).toFixed(0)+"s");if(big>380)say("news too long: "+big)}
    console.log((L.id+(dark?" dark":"")+(gentle?" gentle":"")).padEnd(15),row.join(" | "))}}
process.exit(bad?1:0);
