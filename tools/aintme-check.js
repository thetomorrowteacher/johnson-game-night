/* node tools/aintme-check.js [nights]: plays Ain't Me with pretend players on a fast clock and checks that every night ends, that nothing secret leaves the TV,
   that the tracks always hold a Snake, and how often each job pays and the Snake gets away. */
const fs=require("fs"),path=require("path"),vm=require("vm"),NIGHTS=+process.argv[2]||60;
let T=1e12;Date.now=()=>T;global.window=global;global.document={getElementById:()=>null};global.setTimeout=()=>0;let tick=null;global.setInterval=f=>{tick=f};
const load=f=>vm.runInThisContext(fs.readFileSync(path.join(__dirname,"../games",f),"utf8"),{filename:f});
const rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let H,once,cards;
window.GN_KIT={init(){},here:()=>H.ids,tvClock:(id,x)=>(x.endsAt-T)/1000,list:l=>l.join(", ")};
load("aintme-jobs.js");load("aintme.js");const G=GN_PLUGINS.aintme;
const K={mode:"host",CINE:true,rnd,shuffle,nameOf:p=>p,cfg:()=>H.cfg,api:q=>{cards=q.cards;return Promise.resolve({round:1})},broadcast(){},renderHost(){},setPhase(p){H.phase=p},addScores(r){H.scores=r},FX:{play(){},confetti(){}},allIn:(l,f)=>l.every(f),
  cpu:{humans:()=>[],skill:.7,say(){},once:()=>false,soon(pid,k,a,b){const q=pid+k;if(!once[q])once[q]=T+(a+Math.random()*(b-a))*1000;return T>=once[q]}},get H(){return H}};
G.init(K);let bad=0;const no=t=>{bad++;console.log("FAIL "+t)},pay={},why={};
async function night(n,cfg){
  const ids=Array.from({length:n},(_,i)=>"P"+(i+1));H={game:"aintme",code:"",phase:"roles",ids,roster:ids.map(pid=>({pid,cpu:1})),cfg};once={};await G.deal(ids);const x=H.ext,S=x.snakes;let wait=0,t0=T;
  if(S.length!==(n>=9?2:1))no("number of Snakes for "+n);ids.forEach(p=>{if((cards[p].role==="snake")!==S.includes(p))no("card")});
  while(H.phase!=="result"){
    T+=100;if(T-t0>3.6e6){no("stuck in "+H.phase+" "+JSON.stringify(x.job));return null}
    const a=G.auto(H.phase);if(a&&a.all){wait+=100;if(wait>=(a.wait||0)){wait=0;a.go()}}else wait=0;
    if(T%1000===0)ids.forEach(p=>{const m=G.cpu(p);if(m)G.onAct(Object.assign({pid:p},m))});tick();
    if(T%700===0&&H.phase!=="result"){const q=G.pub(),s=JSON.stringify(q);if(q.snakes||/"(deeds|sab|end|gold|order|load":\{|votes|put)"/.test(s))no("a secret left the TV: "+s.slice(0,300))}
  }
  x.log.forEach(l=>{const q=pay[l.id]=pay[l.id]||[0,0,0];q[l.bars]++;if(l.names&&!l.names.some(p=>S.includes(p)))no("tracks without a Snake");if(l.names&&l.names.length>=n)no("tracks name everybody");if(l.bars<2&&!l.why)no("no reason");why[l.why.replace(/\d+(\.\d)?/g,"#")]=1});
  const P=x.log.reduce((a,l)=>a+l.bars,0);x.got.forEach(p=>{if(H.scores[p]!==1+P)no("score")});return {caught:x.caught,min:(T-t0)/60000,P};
}
(async()=>{
  for(const n of [3,4,6,9,16,30]){let c=0,m=0,P=0,N=n>9?Math.ceil(NIGHTS/4):NIGHTS;for(let i=0;i<N;i++){const r=await night(n,{count:3,hard:i%3});if(r){c+=r.caught;m+=r.min;P+=r.P}}
    console.log(n+" players: Snake caught "+Math.round(c/N*100)+"%, pot "+(P/N).toFixed(1)+" of 6 bars, "+(m/N).toFixed(1)+" minutes")}
  for(const l of G.levels)await night(4,Object.assign({count:3,hard:0},l.set));
  Object.entries(pay).forEach(([k,v])=>{const s=v[0]+v[1]+v[2];console.log(k.padEnd(7)+" no bar "+Math.round(v[0]/s*100)+"%, one "+Math.round(v[1]/s*100)+"%, two "+Math.round(v[2]/s*100)+"%")});
  console.log(bad?bad+" problems":"All good.");process.exit(bad?1:0);
})();
