/* The sound of Space Racer. Everything is made live with Web Audio, in A minor so it sits inside the race music, with a few recordings from sfx.js on top.
     Ships     each hull has its own engine: it climbs with speed, opens up on Boost and comes out of that racer's side of the TV
     Courses   each world has its own air (surf, crickets, thunder, tape hiss), and its own room: Neo Memphis and the canyons echo, the Blue Hole is under water
     Power ups each one has a sound when it's used and a sound when it lands, so you know what hit you without looking up
   A = make({ctx,out,rec,loop}): A.start(track, ships), A.tick(S, panes, opts), A.ev(event, pan, mine), A.say(name), A.stop().
   Phones get GN_RSND.phone(FX): a few quiet sounds in your own hand that nobody else hears. */
window.GN_RSND=(function(){
"use strict";
const clamp=(v,a,b)=>v<a?a:v>b?b:v,N=n=>440*2**((n-69)/12);/* A minor pentatonic, from a low A: */const PENTA=[0,3,5,7,10],at=(k,b)=>N((b||69)+PENTA[k%5]+12*Math.floor(k/5));
/* engines: [waves, base Hz, Hz at full speed, detune, growl (beats a second), hiss, filter] */
const ENG=[
  {w:["sawtooth","square"],lo:46,hi:118,mul:[1,.5],growl:11,hiss:.10,f:[260,1500]},      /* the big coupe: a V8 that never heard of space */
  {w:["sawtooth","sawtooth"],lo:88,hi:262,mul:[1,1.5],growl:0,hiss:.26,f:[420,2600]},      /* the jet */
  {w:["triangle","sawtooth"],lo:110,hi:330,mul:[1,2.01],growl:5,hiss:.12,f:[520,2300]},    /* three turbines, humming */
  {w:["square","sawtooth"],lo:38,hi:92,mul:[1,1.01],growl:15,hiss:.16,f:[220,1150]},       /* the truck */
  {w:["sine","triangle"],lo:147,hi:392,mul:[1,1.335],growl:7,hiss:.05,f:[900,3200]}];      /* the saucer: it wobbles */
const KIND={ennis:0,coral:1,eden:2,essence:3,sahab:4};
/* rooms: lp = how dull the air is, echo = [seconds, how much comes back, how loud] */
const ROOM={memphis:{echo:[.19,.34,.2]},moon:{lp:2600},yard:{echo:[.09,.1,.06]},cay:{},mansa:{echo:[.3,.2,.1]},rings:{echo:[.42,.42,.16]},mars:{echo:[.36,.4,.2]},andros:{lp:780,echo:[.12,.45,.22]},europa:{echo:[.24,.42,.2]},canopy:{echo:[.13,.2,.1]},io:{echo:[.27,.35,.16]},console:{echo:[.167,.3,.14]},static:{echo:[.11,.55,.22]}};

function make(o){
  const c=o.ctx,rec=o.rec||(()=>false),G=v=>{const g=c.createGain();g.gain.value=v;return g},T=()=>c.currentTime;
  const bus=G(1),lp=c.createBiquadFilter(),comp=c.createDynamicsCompressor(),del=c.createDelay(1),fb=G(0),wet=G(0),eng=G(0),amb=G(0),fx=G(1);
  lp.type="lowpass";lp.frequency.value=18000;lp.Q.value=.4;comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.18;
  eng.connect(lp);amb.connect(bus);fx.connect(lp);lp.connect(bus);lp.connect(del);del.connect(fb);fb.connect(del);del.connect(wet);wet.connect(bus);bus.connect(comp);comp.connect(o.out);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);{const d=nb.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}}
  const pan=(p,to)=>{if(!c.createStereoPanner)return to;const n=c.createStereoPanner();n.pan.value=clamp(p||0,-1,1);n.connect(to);return n};
  /* one note, one breath of noise. M evens out how loud they come across */
  let M=1;
  function tone(f,d,q){q=q||{};const t=T()+(q.at||0),s=c.createOscillator(),g=G(0),v=(q.vol||.2)*M;s.type=q.type||"sine";s.frequency.setValueAtTime(f,t);if(q.to)s.frequency.exponentialRampToValueAtTime(q.to,t+(q.glide||d));
    if(q.vib){const l=c.createOscillator(),m=G(f*(q.deep||.03));l.frequency.value=q.vib;l.connect(m);m.connect(s.frequency);l.start(t);l.stop(t+d+.05)}
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(q.in||.006));if(q.hold)g.gain.setValueAtTime(v,t+q.hold);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    let e=s;if(q.lp){const l=c.createBiquadFilter();l.type="lowpass";l.frequency.value=q.lp;s.connect(l);e=l}e.connect(g);g.connect(pan(q.pan,q.bus||fx));s.start(t);s.stop(t+d+.05)}
  function air(d,q){q=q||{};const t=T()+(q.at||0),s=c.createBufferSource(),b=c.createBiquadFilter(),g=G(0);s.buffer=nb;s.loop=true;b.type=q.type||"bandpass";b.frequency.setValueAtTime(q.f||1200,t);b.Q.value=q.q||1;if(q.to)b.frequency.exponentialRampToValueAtTime(q.to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime((q.vol||.2)*M,t+(q.in||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(pan(q.pan,q.bus||fx));s.start(t,(t*7.3)%1.5);s.stop(t+d+.05)}
  const run=(ks,b,step,d,q)=>ks.forEach((k,i)=>tone(at(k,b),d,Object.assign({},q,{at:(q&&q.at||0)+i*step})));

  /* ---------- power ups: what you hear when one is used ---------- */
  const USE={
    bubble:p=>{tone(260,.5,{to:1040,vol:.2,pan:p,vib:9,deep:.05});tone(520,.55,{to:1560,vol:.08,pan:p,at:.05});[0,.09,.16].forEach((t,i)=>tone(900+i*260,.07,{to:1500+i*300,vol:.09,pan:p,at:.32+t}))},
    sauce:p=>{air(.5,{f:500,to:5200,q:.7,vol:.34,pan:p});tone(110,.45,{to:330,type:"sawtooth",vol:.17,pan:p,lp:1600});air(.7,{f:5200,q:3,vol:.07,pan:p,at:.12})},                  /* a flare and a sizzle */
    grits:p=>{[0,.11,.23].forEach((t,i)=>{air(.13,{f:620-i*90,to:190,q:3,vol:.34,pan:p,at:t});tone(210-i*25,.14,{to:80,vol:.26,pan:p,at:t})});air(.7,{f:3800,q:2,vol:.05,pan:p,at:.3})},   /* three wet plops, still steaming */
    conch:p=>{tone(220,.62,{to:233,type:"sawtooth",vol:.2,pan:p,lp:900,in:.07,hold:.4});tone(330,.62,{to:349,type:"triangle",vol:.12,pan:p,in:.09,hold:.4});air(.5,{f:700,q:2,vol:.08,pan:p})}, /* the shell gets blown */
    slipper:p=>{for(let i=0;i<5;i++)air(.09,{f:900+i*170,to:2400+i*200,q:1.4,vol:.24+.02*i,pan:p,at:i*.085});tone(523,.3,{to:1047,type:"triangle",vol:.1,pan:p,at:.05})},                /* it spins, getting faster */
    bass:p=>{tone(55,1.1,{to:27.5,vol:.75,pan:p,in:.004,glide:.9});tone(110,.4,{to:41,type:"square",vol:.2,pan:p,lp:500});air(.16,{f:2600,to:300,q:.6,vol:.3,pan:p});air(1,{f:120,to:60,q:.6,vol:.24,pan:p,at:.06})},
    freeze:p=>{run([9,7,5,8,4,2],81,.055,.32,{type:"triangle",vol:.09,pan:p});air(.8,{f:7200,to:2400,q:4,vol:.12,pan:p});air(.05,{f:4200,q:5,vol:.3,pan:p,at:.36})},                        /* a slush of small bells, then it sets */
    fuzz:p=>{for(let i=0;i<7;i++)air(.05,{type:"highpass",f:1500+(i*911)%3000,vol:.17,pan:p,at:i*.07});tone(1245,.32,{type:"square",vol:.05,pan:p,vib:31,deep:.4})},
    sticky:p=>{tone(300,.13,{to:900,vol:.2,pan:p});tone(900,.12,{to:240,vol:.2,pan:p,at:.13});air(.06,{f:1700,q:6,vol:.34,pan:p,at:.26});tone(1320,.18,{type:"triangle",vol:.12,pan:p,at:.27})},  /* reach, snatch, ha */
    small:p=>{run([10,8,6,4,2,0],64,.05,.11,{type:"square",vol:.08,pan:p});tone(880,.45,{to:1760,vol:.1,pan:p,at:.3,vib:14})},
    gold:p=>{run([0,2,3,5,7],69,.075,.5,{type:"triangle",vol:.14,pan:p});run([0,2,3,5,7],81,.075,.4,{vol:.06,pan:p,at:.03});tone(110,.9,{type:"sawtooth",vol:.16,pan:p,lp:700,at:.36});air(.9,{f:9000,q:3,vol:.06,pan:p,at:.3})},
    sahab:p=>{tone(620,.16,{to:1150,type:"sawtooth",vol:.12,pan:p,lp:2600,in:.03});tone(1150,.36,{to:560,type:"sawtooth",vol:.13,pan:p,lp:2300,at:.15,vib:7,deep:.02});air(.2,{f:3200,to:900,q:2,vol:.1,pan:p,at:.5})}, /* the cat has something to say */
    warp:p=>{tone(82,1.3,{to:1318,type:"sawtooth",vol:.16,pan:p,lp:3200,in:.1});tone(83.5,1.3,{to:1330,type:"sawtooth",vol:.14,pan:p,lp:3200,in:.1});air(1.5,{f:300,to:7500,q:.8,vol:.3,pan:p,in:.4});tone(41,.8,{vol:.4,pan:p,at:.95,to:30})}};
  /* ---------- and when one lands on somebody ---------- */
  const HIT={
    grits:p=>{tone(620,.62,{to:140,vol:.2,pan:p,vib:13,deep:.12});air(.4,{f:480,to:200,q:2.5,vol:.32,pan:p})},
    conch:p=>{air(.07,{f:1900,q:5,vol:.5,pan:p});tone(740,.25,{type:"triangle",vol:.2,pan:p});tone(180,.35,{to:60,vol:.4,pan:p})},
    slipper:p=>{air(.05,{f:1300,q:1.2,vol:.75,pan:p,in:.002});air(.16,{f:3000,to:900,q:.8,vol:.3,pan:p,in:.002});tone(150,.2,{to:70,vol:.42,pan:p})},                                    /* that sound. You know the one */
    bass:p=>{tone(65,.5,{to:32,vol:.5,pan:p});air(.35,{f:260,to:90,q:1,vol:.3,pan:p})},
    freeze:p=>{air(.14,{f:5600,to:2300,q:6,vol:.32,pan:p});run([7,9,11],81,.04,.2,{type:"triangle",vol:.08,pan:p})},
    fuzz:p=>{air(.5,{type:"highpass",f:1800,vol:.2,pan:p});tone(930,.3,{type:"square",to:310,vol:.06,pan:p})},
    small:p=>tone(1040,.4,{to:2080,vol:.13,pan:p,vib:16,deep:.05}),
    cat:p=>{USE.sahab(p);air(.12,{f:900,q:2,vol:.36,pan:p});tone(170,.16,{to:80,vol:.32,pan:p})},
    gold:p=>{tone(120,.4,{to:44,vol:.5,pan:p});run([5,3,0],76,.05,.2,{type:"square",vol:.07,pan:p})},
    move:p=>{air(.3,{f:900,to:160,q:.8,vol:.45,pan:p});tone(140,.4,{to:46,type:"square",vol:.24,pan:p,lp:600})}};
  /* ---------- the driving ---------- */
  const DRIVE={
    box:p=>{for(let i=0;i<9;i++)tone(at([0,2,4,7,5,3,6,8,9][i],81),.05,{type:"square",vol:.035,pan:p,at:i*.085});run([5,7,10],81,.06,.22,{type:"triangle",vol:.11,pan:p,at:.82})},
    pad:p=>{tone(330,.3,{to:1318,type:"sawtooth",vol:.11,pan:p,lp:3600});air(.45,{f:900,to:5600,q:.9,vol:.22,pan:p})},
    boost:p=>{air(.6,{f:260,to:2600,q:.7,vol:.3,pan:p});tone(65,.4,{to:131,vol:.3,pan:p})},
    drift:p=>air(.2,{f:2200,to:3300,q:4,vol:.1,pan:p}),
    jump:p=>{tone(196,.35,{to:523,type:"triangle",vol:.16,pan:p});air(.4,{f:500,to:1900,q:.8,vol:.14,pan:p})},
    land:(p,a)=>{tone(120,.2,{to:52,vol:.4,pan:p});air(.14,{f:700,to:220,q:1,vol:.24,pan:p});if(a)run([5,7,9],76,.05,.2,{type:"triangle",vol:.12,pan:p,at:.04})},
    trick:p=>{air(.26,{f:800,to:4200,q:2.4,vol:.24,pan:p});air(.26,{f:4200,to:800,q:2.4,vol:.18,pan:p,at:.2})},
    draft:p=>{air(.75,{f:350,to:3600,q:1.1,vol:.32,pan:p});tone(220,.4,{to:660,type:"triangle",vol:.13,pan:p,at:.12})},
    rocket:p=>{USE.sauce(p);run([0,3,5,8],69,.055,.26,{type:"square",vol:.07,pan:p})},
    wall:(p,a)=>{air(a?.3:.16,{f:a?1400:3400,to:a?240:2100,q:a?1:5,vol:a?.42:.13,pan:p});if(a)tone(110,.25,{to:48,vol:.42,pan:p})},
    bump:p=>{tone(170,.13,{to:75,vol:.36,pan:p});air(.07,{f:1900,q:4,vol:.26,pan:p})},
    block:p=>{tone(1400,.3,{to:500,vol:.16,pan:p,vib:20});air(.08,{f:2700,q:1,vol:.36,pan:p})},
    steal:p=>USE.sticky(p),clack:p=>{air(.05,{f:1700,q:7,vol:.24,pan:p});tone(880,.07,{type:"triangle",vol:.08,pan:p})},
    warn:p=>[0,.15,.3,.42,.52].forEach(t=>tone(1245,.08,{type:"square",vol:.075,pan:p,at:t})),
    lap:(p,last)=>last?(run([0,3,5,7,10],69,.09,.34,{type:"square",vol:.08,pan:0}),run([5,5,5],81,.12,.1,{type:"square",vol:.06,at:.5})):run([5,8],69,.1,.3,{type:"triangle",vol:.15,pan:p}),
    finish:(p,place)=>{run(place===1?[0,3,5,8,10,13]:[0,3,5],69,.09,.6,{type:"triangle",vol:.17,pan:p});if(place===1){tone(110,1.4,{type:"sawtooth",vol:.17,lp:900,at:.45});tone(220,1.4,{type:"sawtooth",vol:.1,lp:1400,at:.45})}},
    three:()=>{tone(220,.24,{type:"square",vol:.1,lp:1800});tone(110,.3,{vol:.34})},go:()=>{tone(440,.8,{type:"square",vol:.11,lp:3200,hold:.4});tone(660,.8,{vol:.1,hold:.4});tone(55,.8,{to:110,vol:.4});air(.9,{f:300,to:4200,q:.7,vol:.3})}};
  /* stars climb the scale for as long as you keep collecting, and slide tiers climb with the sparks */
  const star=(p,n)=>{tone(at(5+Math.min(9,n),76),.22,{type:"triangle",vol:.12,pan:p});tone(at(5+Math.min(9,n),88),.14,{vol:.05,pan:p,at:.03})};
  const tier=(p,n)=>{run([n*2,n*2+2],76,.05,.17,{type:"square",vol:.055+.015*n,pan:p});air(.12,{f:2600+n*900,q:4,vol:.12,pan:p})},turbo=(p,n)=>{air(.4+n*.15,{f:500,to:3000+n*1400,q:.8,vol:.2+.06*n,pan:p});run([0,3,5,8].slice(0,n+1),69,.045,.22,{type:"sawtooth",vol:.06,pan:p,});if(n>2)tone(55,.6,{to:110,vol:.42,pan:p})};

  /* ---------- the air of each world ---------- */
  let beds=[],bits=[],next=[];
  const bed=(f,q,v,o2)=>{o2=o2||{};v*=2.8;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=G(v);s.buffer=nb;s.loop=true;s.playbackRate.value=o2.rate||1;b.type=o2.type||"bandpass";b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.connect(pan(o2.pan,amb));s.start();beds.push(s);if(o2.wave){const l=c.createOscillator(),m=G(v*(o2.deep||.8));l.frequency.value=o2.wave;l.connect(m);m.connect(g.gain);l.start();beds.push(l)}if(o2.sway){const l=c.createOscillator(),m=G(f*.4);l.frequency.value=o2.sway;l.connect(m);m.connect(b.frequency);l.start();beds.push(l)}};
  const drone=(f,v,type,o2)=>{o2=o2||{};v*=.55;f*=2;/* a TV can't play the lowest octave */const s=c.createOscillator(),g=G(v),l=c.createBiquadFilter();l.type="lowpass";l.frequency.value=o2.lp||500;s.type=type||"sine";s.frequency.value=f;s.connect(l);l.connect(g);g.connect(pan(o2.pan,amb));s.start();beds.push(s);if(o2.wave){const w=c.createOscillator(),m=G(v*.7);w.frequency.value=o2.wave;w.connect(m);m.connect(g.gain);w.start();beds.push(w)}};
  /* now and then: something far off, on one side or the other */
  const now=(every,fn)=>{bits.push([every,fn]);next.push(T()+every*(.3+.5*Math.random()))},far=()=>Math.random()*1.6-.8;
  const recd=(n,v,x)=>()=>rec(n,Object.assign({vol:v},x));
  const WORLD={
    memphis(){bed(180,.7,.14,{wave:.07});drone(55,.05,"sawtooth",{lp:160});now(7,()=>{const p=far();tone(587,1.1,{type:"sawtooth",vol:.02,lp:900,pan:p,vib:.9,deep:.16,bus:amb,in:.3})});now(4,()=>air(1.4,{f:500,to:1600,q:1.5,vol:.05,pan:far(),in:.6,bus:amb}))},
    moon(){drone(41,.10);drone(61.6,.05,"sine",{wave:.05});now(9,recd("ship-comms",.09));now(5,()=>tone(at(Math.random()*8|0,81),.9,{vol:.018,pan:far(),in:.1,bus:amb}))},
    yard(){bed(4300,14,.05,{wave:5.2,pan:-.5});bed(5100,16,.04,{wave:6.1,pan:.6});bed(400,.5,.05,{wave:.1});now(3.2,()=>{const p=far(),b=1900+Math.random()*1200;[0,.11,.2,.33].forEach((t,i)=>tone(b*(1+.12*(i%2)),.08,{to:b*1.3,vol:.035,pan:p,at:t,bus:amb}))});now(11,()=>{const p=far();[0,.35].forEach(t=>tone(310,.16,{to:190,type:"sawtooth",vol:.04,lp:900,pan:p,at:t,bus:amb}))})},   /* crickets, birds, and the neighbor's dog */
    cay(){bed(620,.6,.11,{wave:.13,deep:.9});bed(2600,.7,.05,{wave:.13,deep:.9,pan:.4});now(2.6,()=>{const p=far(),k=[0,2,3,5,7][Math.random()*5|0];[0,.18].forEach((t,i)=>{tone(at(k+i,69),.6,{vol:.05,pan:p,at:t,bus:amb});tone(at(k+i,69)*2.76,.18,{vol:.018,pan:p,at:t,bus:amb})})});now(8,()=>{const p=far();[0,.22,.4].forEach(t=>tone(1500,.2,{to:980,type:"triangle",vol:.03,pan:p,at:t,bus:amb}))})},   /* surf, steel pan, gulls */
    mansa(){bed(520,1.4,.12,{sway:.09,wave:.06});now(3.4,()=>{const p=-.4;[[0,98],[.25,147],[.38,147],[.62,98],[.75,147]].forEach(([t,f])=>{tone(f,.22,{to:f*.7,vol:.09,pan:p,at:t,bus:amb});air(.03,{f:1200,q:2,vol:.03,pan:p,at:t,bus:amb})})});now(6,()=>{const p=.5;[5,3,4,2,0].forEach((k,i)=>tone(at(k,69),.4,{type:"triangle",vol:.035,pan:p,at:i*.16,bus:amb}))})},   /* desert wind, a far drum, a kora */
    rings(){drone(55,.09,"sine",{wave:.04});drone(82.4,.05,"triangle",{wave:.07,lp:300});now(6,()=>{const p=far();tone(1760,1.6,{to:1744,vol:.022,pan:p,in:.4,bus:amb});air(.05,{f:3000,q:8,vol:.09,pan:p,bus:amb})});now(12,recd("ship-pass-by",.12,{rate:.8}))},
    mars(){bed(300,1.8,.2,{sway:.07,wave:.05});bed(1500,3,.03,{sway:.11,pan:.5});now(8,()=>[0,.4,.9].forEach((t,i)=>{tone(90-i*12,.3,{to:45,vol:.1,pan:.5-i*.3,at:t,bus:amb});air(.14,{f:700,q:2,vol:.05,pan:.5-i*.3,at:t,bus:amb})}))},   /* wind, and rocks letting go */
    andros(){bed(210,.8,.22,{wave:.09});drone(49,.08);now(1.7,()=>{const p=far(),n=2+Math.random()*4|0;for(let i=0;i<n;i++){const f=260+Math.random()*420;tone(f,.09,{to:f*2.1,vol:.055,pan:p,at:i*.08,bus:amb})}});now(10,()=>{tone(196,2.6,{to:130,vol:.07,pan:far(),in:.7,vib:2.1,deep:.03,bus:amb})})},   /* bubbles, and something big singing */
    europa(){bed(900,2.4,.12,{sway:.12,wave:.08});bed(3600,5,.03,{sway:.2,pan:-.5});now(6,()=>{const p=far();air(.05,{f:2400,q:6,vol:.2,pan:p,bus:amb});tone(1900,.7,{to:420,vol:.05,pan:p,bus:amb})});now(4,()=>tone(at(5+(Math.random()*5|0),88),1.4,{vol:.022,pan:far(),bus:amb}))},   /* the ice sings when it cracks */
    canopy(){bed(3400,.6,.05,{wave:.17});bed(4700,18,.035,{wave:8,pan:.5});now(2.3,()=>{const p=far(),b=1100+Math.random()*1500;for(let i=0;i<5;i++)tone(b,.06,{to:b*1.5,vol:.04,pan:p,at:i*.09,bus:amb})});now(7,()=>{const p=far();[0,.17,.34,.5,.64].forEach((t,i)=>tone(420+i*40,.14,{to:600+i*50,type:"triangle",vol:.045,pan:p,at:t,bus:amb}))})},   /* rain on leaves, birds, a monkey with opinions */
    io(){bed(90,.6,.32,{wave:.21});bed(2400,1.2,.035,{wave:3.1});now(6,recd("dragon-rumble",.16,{len:4}));now(2.2,()=>{const p=far();tone(150+Math.random()*80,.16,{to:320,vol:.07,pan:p,bus:amb});air(.3,{f:1800,to:500,q:1,vol:.05,pan:p,at:.05,bus:amb})})},   /* lava, thinking about it */
    console(){drone(110,.022,"square",{lp:700});now(1.334,()=>{const k=[0,3,5,3,7,5][Math.random()*6|0];[0,2,4,2].forEach((j,i)=>tone(at(k+j,81),.07,{type:"square",vol:.022,pan:i%2?.5:-.5,at:i*.1667,bus:amb}))});now(7,()=>run([0,5,10],81,.05,.09,{type:"square",vol:.03,pan:far(),bus:amb}))},
    static(){bed(6000,.5,.03,{wave:.3,type:"highpass"});drone(46,.10,"sawtooth",{lp:140,wave:.11});now(3,()=>{const p=far(),n=3+Math.random()*5|0;for(let i=0;i<n;i++)air(.03+Math.random()*.05,{f:900+Math.random()*4000,q:2,vol:.1,pan:p,at:i*.06,bus:amb})});now(8,recd("glitch-static",.1,{len:1.6}));now(5,()=>{const p=far();run([10,7,5,3],69,.12,.2,{type:"square",vol:.022,pan:p,bus:amb})})}};   /* bits of the other twelve, badly tuned in */

  const EVEN={slipper:2.6,freeze:2,small:1.9,sahab:2.1,bubble:1.5,sticky:1.5,fuzz:1.2};let E={},on=0;
  function engine(kind,n){const k=ENG[kind],f=c.createBiquadFilter(),g=G(0),p=c.createStereoPanner?c.createStereoPanner():null,am=G(1),os=k.w.map((w,i)=>{const s=c.createOscillator(),v=G([.5,.3][i]);s.type=w;s.frequency.value=k.lo*k.mul[i];s.connect(v);v.connect(f);s.start();return s});
    f.type="lowpass";f.frequency.value=k.f[0];f.Q.value=1.1;const h=c.createBufferSource(),hf=c.createBiquadFilter(),hg=G(0);h.buffer=nb;h.loop=true;hf.type="bandpass";hf.frequency.value=900;hf.Q.value=.7;h.connect(hf);hf.connect(hg);hg.connect(g);h.start();
    const sk=c.createBiquadFilter(),sg=G(0);sk.type="bandpass";sk.frequency.value=2300;sk.Q.value=5;h.connect(sk);sk.connect(sg);sg.connect(g);
    let lf=null;if(k.growl){lf=c.createOscillator();const m=G(kind===4?.22:.34);lf.frequency.value=k.growl;lf.connect(m);m.connect(am.gain);lf.start()}f.connect(am);am.connect(g);if(p){g.connect(p);p.connect(eng)}else g.connect(eng);
    return {k,os,f,g,p,hf,hg,sk,sg,lf,stop(){const t=T();g.gain.setTargetAtTime(0,t,.1);[...os,h,lf].forEach(s=>{if(s)s.stop(t+.7)})}}}
  const R={
    start(track,ships){/* ships: [[id, avatar, pan]...] the people whose engines we hear */
      R.stop();const r=ROOM[track]||{},t=T();lp.frequency.setTargetAtTime(r.lp||18000,t,.1);const e=r.echo||[.1,0,0];del.delayTime.setValueAtTime(e[0],t);fb.gain.setValueAtTime(e[1],t);wet.gain.setValueAtTime(e[2],t);
      ships.slice(0,4).forEach(([id,av,p],i)=>{E[id]=engine(KIND[av]==null?i%5:KIND[av],i);if(E[id].p)E[id].p.pan.value=clamp(p||0,-.8,.8)});if(WORLD[track])WORLD[track]();on=1},
    where(id,p){if(E[id]&&E[id].p)E[id].p.pan.setTargetAtTime(clamp(p,-.8,.8),T(),.1)},
    /* quiet: 0 while a scene plays or the sound is off */
    tick(S,quiet){if(!on)return;const t=T(),ids=Object.keys(E),each=.42/Math.sqrt(ids.length||1);eng.gain.setTargetAtTime(quiet?.0:.5,t,.12);amb.gain.setTargetAtTime(quiet?.0:S.go?.62:1,t,.5);fx.gain.setTargetAtTime(quiet?.25:1,t,.1);
      ids.forEach(id=>{const e=E[id],q=S.ships[id];if(!q)return;const k=e.k,hot=q.burn||q.boost>0||q.warp>0,rev=!S.go&&q.in&&q.in.b?.55:0,v=clamp((q.v||0)/40,0,1.35),x=Math.max(v,rev)+(hot?.13:0)+(q.h>.05?.12:0),f=(k.lo+(k.hi-k.lo)*x)*(q.small>0?1.5:1)*(q.spin>0?.6+.25*Math.sin(t*22):1);
        e.os.forEach((s,i)=>s.frequency.setTargetAtTime(Math.max(20,f*k.mul[i]),t,.07));e.f.frequency.setTargetAtTime((k.f[0]+(k.f[1]-k.f[0])*x)*(hot?1.7:1),t,.08);if(e.lf)e.lf.frequency.setTargetAtTime(k.growl*(1+x*2.4),t,.1);
        e.g.gain.setTargetAtTime(q.end?each*.25:each*(.5+.45*x),t,.12);const rough=q.on==="slow"||Math.abs(q.d)>S.T.w,ice=q.ice>0||q.on==="ice";e.hf.frequency.setTargetAtTime(rough?420:500+2400*x,t,.1);e.hg.gain.setTargetAtTime(k.hiss*(hot?2.6:.5+x)+(rough&&!q.h&&q.v>8?.55:0),t,.09);
        /* the slide sings a step higher with each color of spark. On ice it's a thin whistle */
        e.sk.frequency.setTargetAtTime(ice?5200:q.drift?[1900,2500,3300,4200][q.tier||0]:2300,t,.05);e.sg.gain.setTargetAtTime(q.drift&&!q.h?.75:ice&&Math.abs(q.st)>.2?.4:0,t,.04)});
      if(!quiet)bits.forEach(([ev,fn],i)=>{if(t>next[i]){next[i]=t+ev*(.6+.8*Math.random());M=1.8;fn();M=1}})},
    /* k: what happened. p: which side. a: what it was, or how big */
    ev(k,p,a,n){if(k==="use"){M=EVEN[a]||1;if(USE[a])USE[a](p);M=1}else if(k==="hit"){M=EVEN[a]?1.4:1;if(HIT[a])HIT[a](p);M=1}else if(k==="star")star(p,n||1);else if(k==="tier")tier(p,a);else if(k==="turbo")turbo(p,a);else if(DRIVE[k])DRIVE[k](p,a)},
    stop(){on=0;const t=T();Object.values(E).forEach(e=>e.stop());E={};amb.gain.setTargetAtTime(0,t,.1);beds.forEach(b=>b.stop(t+.7));beds=[];bits=[];next=[]},
    live:()=>on,bus:amb,names:{USE:Object.keys(USE),HIT:Object.keys(HIT),WORLD:Object.keys(WORLD)}};
  return R;
}
/* your own phone: soft, short, and only yours. FX.play keeps to the phone's own sound switch */
function phone(FX){let R=null;const ok=()=>{if(!FX.isOn())return null;if(R)return R;const b=FX.bus();if(!b)return null;const g=b.ctx.createGain();g.gain.value=.5;g.connect(b.out);return R=make({ctx:b.ctx,out:g})};
  return {warn(){const r=ok();if(r)r.ev("warn",0)},got(){const r=ok();if(r)r.ev("star",0,0,4)},tier(n){const r=ok();if(r)r.ev("tier",0,n)},hit(){const r=ok();if(r)r.ev("bump",0)}}}
return {make,phone};
})();
