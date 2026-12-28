/* How the season sounds and moves. saga.js says what is happening; this file makes it heard and seen.

   SOUND. One key and one clock for everything: D minor (or F major, which is the same seven notes) at 92.3 beats a minute, like the ship's own theme.
   A note outside that scale is a mistake, except where a sound bends on purpose (time, reality breaking). When a game's own music is playing in another key,
   short sounds move to that key (tuned), and the longer story music has the room to itself (alone).
     Everybody has a voice made of notes (hum) until their real one is recorded: Ennis a low warm one, Coral a steady one, Esse cool and short, Eden high and quick,
     Morpheus a chord, Sahab a purr, Blip square and wobbly. The Chair has almost nothing: a low breath and a ring on wood, and the music stops for it.
     S: one sound for each thing that happens (a question, the votes, a tie, each trait, time travel, reality breaking, a quest).
     AMB: what the air sounds like in each reality, in a time trip and in the Chair's room. It only plays during the story, under the voices.
     UNDERSCORE: strings and a pulse that build toward the big moment of a scene, stop dead right before it, and land with it (under, level, riser, cutoff, hit).
     BEDS: recorded music for a feeling takes the place of those strings when saga-beds.js lists it. It changes over on the bar line and keeps its place in the phrase.
     heart: a quiet heartbeat that locks to the beat, for a hard decision (feel.js). sting: a small fright.
   MOTION, a light canvas over the picture (paint), at half size and 30 frames a second, gone with the scene:
     dust, tunnel (time), tear (reality splits), hearts, sparks, ideas, coins (what a decision did), and one kind of weather for each reality.
   Everything honors the sound switch and reduced motion (one still picture instead). */
window.GN_SAGA_STAGE=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const D2=73.42;let shift=0,bright=false;
/* everything is counted in half steps from a low D. shift and bright move it to the key of the music that is playing now */
const semi=n=>D2*Math.pow(2,(n+shift+(bright&&((n%12)+12)%12===3?1:0))/12);
const bus=()=>{const F=window.GN_FX;if(!F||!F.isOn()||!F.bus)return null;try{return F.bus()}catch(e){return null}};
const rec=(n,o)=>{const F=window.GN_FX;return !!(F&&F.isOn()&&F.rec&&F.rec(n,o))};
const rnd=(a,b)=>a+Math.random()*(b-a);
let noiseB=null;
function noiseBuf(c){if(noiseB&&noiseB.sampleRate===c.sampleRate)return noiseB;const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noiseB=b}
/* one note. o: type, vol, to (glide), at (attack), pan, out, cut (low pass) */
function note(f,when,len,o){
  const B=bus();if(!B)return;o=o||{};const c=B.ctx,t=c.currentTime+.02+(when||0),g=c.createGain(),s=c.createOscillator(),v=o.vol||.06,at=Math.min(o.at||.008,len*.6);
  s.type=o.type||"sine";s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  let n=s;if(o.cut){const x=c.createBiquadFilter();x.type="lowpass";x.frequency.value=o.cut;n.connect(x);n=x}
  n.connect(g);let end=g;if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.pan;g.connect(p);end=p}end.connect(o.out||B.out);s.start(t);s.stop(t+len+.05);
}
function air(when,len,o){
  const B=bus();if(!B)return;const c=B.ctx,t=c.currentTime+.02+(when||0),s=c.createBufferSource(),x=c.createBiquadFilter(),g=c.createGain(),at=o.at==null?.01:o.at;
  s.buffer=noiseBuf(c);s.loop=true;x.type=o.kind||"bandpass";x.frequency.setValueAtTime(o.f,t);if(o.to)x.frequency.exponentialRampToValueAtTime(o.to,t+len);x.Q.value=o.q||1;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.vol||.08,t+Math.max(.005,at));g.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.connect(x);x.connect(g);g.connect(o.out||B.out);s.start(t,Math.random());s.stop(t+len+.05);
}
/* ---------- the clock: when the next beat is, whatever is playing ---------- */
const BEAT=60/92.3;let zero=performance.now();
const score=()=>{const S=window.GN_SCORE;try{return S&&S.clock?S.clock():null}catch(e){return null}};
const ours=k=>k.root===2&&!k.major&&Math.abs(k.q-BEAT)<.004;
/* does the music that is on now belong to another key or another tempo? Then the story's music shouldn't play over it */
const alone=()=>{const k=score();return !!k&&!ours(k)};
function clock(){if(bd)return {q:BEAT,pos:bd.c.currentTime-bd.t0};const k=score();return k&&ours(k)?k:{q:BEAT,pos:(performance.now()-zero)/1000}}
/* seconds until the next beat (n: every how many beats), at least min from now */
function toBeat(n,min){const {q,pos}=clock(),step=q*(n||1),at=pos+(min||0);return Math.ceil(at/step-1e-4)*step-pos}
function tuned(){const k=U?null:score();shift=k?((k.root-2+18)%12)-6:0;bright=!!(k&&k.major)}
const run=(ns,gap,len,o,from)=>ns.forEach((n,i)=>note(semi(n),(from||0)+i*gap,len,o));
const boom=(w,v)=>{note(90,w,.9,{to:34,vol:v||.3});air(w,.5,{f:900,to:200,vol:(v||.3)*.3,kind:"lowpass"})};

/* ---------- the voices ---------- */
const PENTA=[0,3,5,7,10,12];
const VOICE={
  ennis:{base:12,type:"triangle",vol:.09,gap:.125,cut:900},coral:{base:24,type:"triangle",vol:.075,gap:.13,cut:1500},essence:{base:19,type:"sine",vol:.085,gap:.1},
  eden:{base:31,type:"triangle",vol:.06,gap:.085,cut:2600},blip:{base:36,type:"square",vol:.028,gap:.07,cut:2600}};
function hum(who,text,right){tuned();
  const pan=right?.35:-.35,n=Math.max(2,Math.min(7,Math.round(String(text).split(/\s+/).length*.6)));
  if(who==="chair"){note(D2/2,0,2.4,{vol:.2,at:.5});note(D2/2*1.012,0,2.4,{vol:.12,at:.6});[0,.16].forEach((w,i)=>{note(1900-i*300,.5+w,.05,{vol:.05});air(.5+w,.05,{f:1400,q:3,vol:.09})});return}
  if(who==="morpheus"){[24,31,36].forEach((s,i)=>note(semi(s),i*.05,.7,{vol:.035,at:.08,pan}));return}
  if(who==="sahab"){if(text==="…"){note(semi(26),0,.3,{to:semi(31),vol:.05,type:"triangle",cut:1200,pan});return}for(let i=0;i<9;i++)air(i*.055,.05,{f:170,q:2,vol:.12});return}
  const v=VOICE[who];if(!v)return;const q=/\?$/.test(text),loud=/!$/.test(text)||text===text.toUpperCase();let p=2;
  for(let i=0;i<n;i++){p=Math.max(0,Math.min(5,p+Math.round(rnd(-1.6,1.6))));const last=i===n-1,s=v.base+PENTA[last?(q?5:0):p];note(semi(s),i*v.gap*rnd(.9,1.15),v.gap*(last?1.9:1.25),{type:v.type,vol:v.vol*(loud?1.35:1),cut:v.cut,pan,to:semi(s+(last&&q?2:who==="blip"?rnd(-1,3):0))})}
}

/* ---------- one sound for each thing that happens ---------- */
const S={
  cap(){note(semi(12),0,.9,{vol:.05,at:.05});note(semi(19),.06,.9,{vol:.03,at:.05})},
  cut(){air(0,.32,{f:900,to:240,vol:.07,at:.02,kind:"lowpass"});note(70,.02,1.1,{to:32,vol:.26})},
  title(){boom(0,.34);[0,7,12,15].forEach((s,i)=>note(semi(12+s),.03*i,2.4,{vol:.05,type:"sawtooth",cut:1100,at:.04}));rec("transition-epic",{vol:.3})},
  knock(){[0,.27,.54].forEach(w=>{boom(w,.34);air(w,.05,{f:900,to:300,vol:.12,kind:"lowpass"});note(150,w,.09,{to:80,vol:.12})})},
  question(){run([24,31],.16,.5,{vol:.07,type:"triangle",cut:2200});air(0,.4,{f:500,to:3000,vol:.04,at:.3})},
  strip(){run([31,36],.09,.2,{vol:.05,type:"triangle"})},
  tick(){note(semi(43),0,.05,{vol:.035,type:"triangle"});air(0,.03,{f:2400,q:5,vol:.05})},
  /* a small fright: quick, short, and never louder than the big moment of a scene */
  sting(){note(90,0,.35,{to:40,vol:.2});[24,26,32].forEach((s,i)=>note(semi(s),i*.012,.42,{vol:.04,type:"sawtooth",cut:1700,at:.012}));air(0,.12,{f:2200,to:700,vol:.08})},
  /* the way feelings start: a breath out, a warm lift, a shimmer, a wink */
  relief(){air(0,1.1,{f:1500,to:420,q:.6,vol:.035,at:.35});run([15,19,22,27],.16,1.3,{vol:.035,type:"triangle",cut:1700,at:.04})},
  joy(){run([15,19,22,27,31],.1,.8,{vol:.045,type:"triangle",cut:2400})},
  awe(){[24,31,36,38].forEach((s,i)=>note(semi(s),i*.22,2.2,{vol:.026,at:.3}));air(.2,1.6,{f:5200,vol:.014,at:.8})},
  sadness(){[19,17,15].forEach((s,i)=>note(semi(s),i*.42,1.4,{vol:.045,type:"triangle",cut:900,at:.06}))},
  comedy(){run([12,15],.14,.16,{vol:.06,type:"triangle",cut:1500});note(semi(10),.42,.4,{vol:.06,type:"triangle",cut:1300,to:semi(7)})},
  frustration(){note(semi(-12),0,.7,{vol:.18,at:.02});air(0,.25,{f:300,vol:.08,kind:"lowpass"})},
  surprise(){air(0,.16,{f:700,to:3600,vol:.05,at:.1});note(semi(24),.1,.5,{vol:.05,type:"triangle",cut:2200});note(semi(31),.1,.5,{vol:.035,type:"triangle",cut:2200})},
  beat(){note(62,0,.2,{to:36,vol:.32});note(58,.18,.2,{to:32,vol:.2})},
  lock(){boom(0,.22);run([12,19,24],0,.6,{vol:.05,type:"triangle",cut:1800})},
  tie(){for(let i=0;i<9;i++)note(semi(43+(i%2)),i*.055,.05,{vol:.03,type:"triangle"});boom(.52,.2)},
  nobody(){note(semi(2),0,1.4,{vol:.14,at:.1});note(semi(8),0,1.4,{vol:.07,at:.1});air(0,.5,{f:3000,q:.5,vol:.04})},
  /* what the family led with: heart opens up, nerve jumps, brains click into place, hustle rings the till */
  h(){run([12,15,19,24],.11,.9,{vol:.055,type:"triangle",cut:1800})},
  n(){air(0,.35,{f:300,to:4200,vol:.12,at:.25});run([12,24],.3,.5,{vol:.08,type:"sawtooth",cut:1700});boom(.34,.22)},
  b(){run([31,29,34,36],.08,.3,{vol:.045});note(semi(48),.36,.9,{vol:.035})},
  k(){run([39,43,46],.055,.25,{vol:.04,type:"square",cut:3500});[0,.05,.11].forEach(w=>note(3100+w*4000,.2+w,.3,{vol:.022}))},
  wrong(){run([12,10,8,2],.16,.4,{vol:.08,type:"sawtooth",cut:900});rec("crowd-gasp",{vol:.3})},
  rewind(){air(0,.8,{f:5200,to:400,q:2,vol:.12,at:.6});for(let i=0;i<10;i++)note(semi(40-i*2.4),i*.07,.07,{vol:.035,type:"triangle"});note(semi(24),.82,.8,{vol:.07})},
  /* time travel: clocks run faster and faster until they are one note, then the floor drops into another year */
  jump(){let w=0,g=.32;for(let i=0;i<22;i++){note(i%2?1500:1150,w,.03,{vol:.05,type:"square",cut:4000});w+=g;g=Math.max(.028,g*.8)}air(.3,w,{f:200,to:5000,q:1.5,vol:.1,at:w*.9});boom(w+.05,.36);[24,31,38].forEach((s,i)=>note(semi(s),w+.1+i*.05,2,{vol:.04,at:.05}));rec("transition-magic",{vol:.26,delay:w})},
  back(){S.rewind();boom(.85,.25)},
  /* reality breaks: one chord bends into two that don't agree */
  tear(){[12,15,19].forEach(s=>{note(semi(s),0,1.8,{to:semi(s+1),vol:.05,type:"sawtooth",cut:1300,pan:-.7});note(semi(s),0,1.8,{to:semi(s-2),vol:.05,type:"sawtooth",cut:1300,pan:.7})});air(.2,1.1,{f:700,to:6000,q:.7,vol:.12,at:.05});rec("transition-glitch",{vol:.3});boom(1.2,.3)},
  dial(){for(let i=0;i<5;i++)air(i*.09,.06,{f:rnd(900,4000),q:4,vol:.1});note(semi(24),.5,.7,{vol:.06});note(semi(31),.5,.7,{vol:.04})},
  chair(){air(0,.9,{f:3800,q:.4,vol:.07,at:.02});note(D2/2,.2,3,{vol:.24,at:.9});[0,1.02,1.49].forEach(m=>m&&note(D2*m,.4,3,{vol:.05,at:1.2,type:"triangle",cut:400}))},
  stamp(){air(0,.6,{f:2600,to:1800,q:5,vol:.06});boom(.62,.3)},
  hang(){[0,.24,.48].forEach(w=>note(semi(32),w,.12,{vol:.05}))},
  watch(){note(semi(43),0,1.6,{vol:.03,at:.4});note(semi(44),.05,1.6,{vol:.03,at:.4});note(1900,.7,.05,{vol:.03})},
  quest(){run([12,19,17,24],.13,.4,{vol:.07,type:"triangle",cut:2000});air(.5,.3,{f:4000,vol:.03})},
  good(){run([12,15,19,24,27],.09,.7,{vol:.055,type:"triangle",cut:2600});rec("ui-chime",{vol:.35,delay:.45})},
  bad(){run([19,15,12],.17,.5,{vol:.07,type:"triangle",cut:1000})},
  item(){run([24,27,31,36],.07,.8,{vol:.045});air(.1,.6,{f:6000,vol:.025,at:.3})},
  danger(){note(semi(0),0,1.6,{vol:.16,type:"sawtooth",cut:260,at:.05});note(semi(2),0,1.6,{vol:.1,type:"sawtooth",cut:260,at:.05});note(semi(8),0,1.6,{vol:.05,type:"sawtooth",cut:260,at:.05});boom(0,.3)},
  course(){air(0,1.1,{f:200,to:3400,vol:.12,at:.8});boom(1.05,.3);note(semi(12),1.05,1.2,{vol:.07});note(semi(19),1.05,1.2,{vol:.05})},
  end(){[0,7,12,15,19].forEach((s,i)=>note(semi(12+s),i*.08,3.4,{vol:.045,at:.08,type:"triangle",cut:1700}))}
};
function play(n){if(S[n])try{tuned();S[n]()}catch(e){}}

/* ---------- the air of a place ---------- */
const lfo=(c,hz,amt,to)=>{const l=c.createOscillator(),g=c.createGain();l.frequency.value=hz;g.gain.value=amt;l.connect(g);g.connect(to);l.start();return l};
const drone=(A,f,v,type,wob)=>{const o=A.c.createOscillator(),g=A.c.createGain(),x=A.c.createBiquadFilter();o.type=type||"sine";o.frequency.value=f;g.gain.value=v;x.type="lowpass";x.frequency.value=1200;o.connect(x);x.connect(g);g.connect(A.out);o.start();A.n.push(o);if(wob)A.n.push(lfo(A.c,wob,v*.6,g.gain))};
const wash=(A,f,q,v,wob)=>{const s=A.c.createBufferSource(),x=A.c.createBiquadFilter(),g=A.c.createGain();s.buffer=noiseBuf(A.c);s.loop=true;x.type="bandpass";x.frequency.value=f;x.Q.value=q;g.gain.value=v;s.connect(x);x.connect(g);g.connect(A.out);s.start();A.n.push(s);if(wob)A.n.push(lfo(A.c,wob,v*.7,g.gain))};
const every=(A,ms,f)=>{let i=0;f(i++);A.t.push(setInterval(()=>{if(!document.hidden)f(i++)},ms))};
const AMB={
  one(A){drone(A,350,.012);drone(A,440,.012);drone(A,60,.05)},                                                             // a dial tone the whole world hums
  flip(A){every(A,2600,i=>[36,34,31,29][i%4]&&note(semi([36,34,31,29][i%4]),0,1.4,{vol:.035,at:1.25,out:A.out}));wash(A,900,1,.02,.2)},   // bells played backwards
  loud(A){wash(A,800,.7,.06,.3);every(A,1300,i=>{note(80,0,.2,{to:44,vol:.16,out:A.out});air(.65,.12,{f:1900,vol:.07,out:A.out});if(i%2)note(semi([24,27,31,34][i%4]),.32,.3,{vol:.04,type:"sawtooth",cut:1500,out:A.out})})},
  rerun(A){every(A,1000,i=>{note(i%2?1150:1500,0,.03,{vol:.05,type:"square",cut:3000,out:A.out});if(i%8===0)[24,31,29,26].forEach((s,k)=>note(semi(s),k*.5,.7,{vol:.03,out:A.out}))})},   // the same four notes, for ever
  other(A){drone(A,semi(12),.035,"triangle",.11);drone(A,semi(12)*1.011,.035,"triangle",.07);drone(A,semi(19)*.992,.02,"triangle",.13)},
  paper(A){every(A,900,()=>{const n=2+Math.random()*4|0;for(let i=0;i<n;i++)air(i*.11,.09,{f:rnd(2600,5200),q:1.4,vol:.05,at:.04,out:A.out})})},   // a pencil
  hours(A){wash(A,4300,18,.03,7);every(A,9000,()=>{note(semi(17),1,2.2,{vol:.02,at:.6,out:A.out});note(semi(20),1,2.2,{vol:.015,at:.6,out:A.out})});wash(A,300,.8,.03,.08)},   // crickets, and a train far away
  time(A){wash(A,600,1.6,.05,.17);every(A,2000,i=>{note(semi(i%2?24:31),0,1.8,{vol:.022,at:.5,out:A.out})})},
  chair(A){for(let i=0;i<9;i++)drone(A,D2/2*(1+(i-4)*.0035),.022,"triangle",.05+i*.013);every(A,3400,()=>note(3600,0,.04,{vol:.008,out:A.out}))}    // nine chairs, not quite together
};
let cur=null;
function amb(id){
  if(cur&&cur.id===id)return;
  if(cur){const A=cur;cur=null;A.t.forEach(clearInterval);try{const t=A.c.currentTime;A.out.gain.cancelScheduledValues(t);A.out.gain.setValueAtTime(Math.max(.0001,A.out.gain.value),t);A.out.gain.exponentialRampToValueAtTime(.0001,t+.6)}catch(e){}setTimeout(()=>{A.n.forEach(x=>{try{x.stop()}catch(e){}});try{A.out.disconnect()}catch(e){}},800)}
  const B=id&&AMB[id]?bus():null;if(!B)return;const g=B.ctx.createGain();g.gain.setValueAtTime(.0001,B.ctx.currentTime);g.gain.exponentialRampToValueAtTime(1,B.ctx.currentTime+1.4);g.connect(B.out);cur={id,c:B.ctx,out:g,n:[],t:[]};try{AMB[id](cur)}catch(e){}
}

/* ---------- the underscore: music that is played to the picture ----------
   A low string chord under a scene, always in the ship's key. The closer to the big moment, the brighter and louder it gets, and the faster the pulse.
     under(tone)   starts it, or bends it to another feeling     level(0 to 1)   how far the scene is
     riser(secs)   pulls up into the next moment                 cutoff()        silence, at once     hit(tone)   the moment itself, and the strings come back
     under(null)   lets go */
const PAD={night:[0,7,12,15],gold:[3,10,15,19],wonder:[0,7,14,22],dream:[0,7,15,22],cold:[0,7,12,14],dread:[0,8,12,14],danger:[0,8,14,20]};   // gold is F major; the tense ones rub E against D and B flat, all notes of the scale
const TENSE=["dread","danger","cold"];
/* ---------- recorded beds ---------- */
const BEDOF={night:"calm",gold:"joy",wonder:"awe",dream:"awe",cold:"sadness",dread:"suspense",danger:"stress"};
const beds={};let bd=null,want=null;const kept=[];   // a decoded song is about 15 MB, so only the last four stay
const listed=(tone,feel)=>{const L=window.GN_SAGA_BEDS||{};return [feel,BEDOF[tone]].find(x=>x&&L[x])||null};
function fetchBed(c,name){const k=kept.indexOf(name);if(k>=0)kept.splice(k,1);kept.push(name);while(kept.length>4)delete beds[kept.shift()];return beds[name]||(beds[name]=fetch("music/story/"+name+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).then(b=>{
  /* what comes after the loop point is laid over the opening, so the repeat can't be heard */
  const L=Math.round(window.GN_SAGA_BEDS[name].bars*4*BEAT*b.sampleRate),n=Math.min(b.length-L,Math.round(1.5*b.sampleRate));
  if(n<-.05*b.sampleRate)throw new Error(name+" is shorter than its bars");
  for(let k=0;n>b.sampleRate*.2&&k<b.numberOfChannels;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++){const q=i/n*Math.PI/2;d[i]=d[i]*Math.sin(q)+d[L+i]*Math.cos(q)}}
  return b}).catch(e=>{console.warn("story music",name,e);return null}))}
function bed(name){
  if(want===name)return;want=name;const u=U;if(!name){dropBed(.6);return}
  fetchBed(u.c,name).then(b=>{
    if(!b||U!==u||want!==name)return;const c=u.c,now=c.currentTime,len=window.GN_SAGA_BEDS[name].bars*4*BEAT,{pos}=clock(),wait=toBeat(4,.06),go=now+wait,at=((pos+wait)%len+len)%len,s=c.createBufferSource(),g=c.createGain();
    s.buffer=b;s.loop=true;s.loopEnd=Math.min(len,b.duration);g.gain.setValueAtTime(.0001,go);g.gain.exponentialRampToValueAtTime(1,go+.35);s.connect(g);g.connect(u.out3);s.start(go,at);
    dropBed(1.3,go);bd={c,s,g,name,t0:go-pos-wait};level(u.lv)});
}
function dropBed(secs,when){if(!bd)return;const o=bd;bd=null;const t=when||o.c.currentTime;try{o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(1,t);o.g.gain.exponentialRampToValueAtTime(.0001,t+secs);o.s.stop(t+secs+.1)}catch(e){}if(!when)zero=performance.now()-(o.c.currentTime-o.t0)*1000}

/* the music switch is the host's; saga.js says how to ask it */
let music=()=>true;
let U=null;
function under(tone,feel){
  if(!music())tone=null;
  if(!tone||!PAD[tone]){
    if(!U)return;const u=U;want=null;dropBed(.7);U=null;clearTimeout(u.p);try{const t=u.c.currentTime;u.out.gain.cancelScheduledValues(t);u.out.gain.setTargetAtTime(.0001,t,.35)}catch(e){}
    setTimeout(()=>{u.n.forEach(x=>{try{x.stop()}catch(e){}});try{u.out.disconnect();u.out3.disconnect()}catch(e){}},1900);return}
  const B=bus();if(!B){if(U)under(null);return}
  try{
    if(!U){
      const c=B.ctx,out=c.createGain(),x=c.createBiquadFilter();out.gain.value=.0001;x.type="lowpass";x.frequency.value=220;x.Q.value=.8;x.connect(out);out.connect(B.out);
      U={c,out,x,n:[],v:[],lv:0,k:0,tone};
      for(let i=0;i<4;i++)[-1,1].forEach(d=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;o.type="sawtooth";o.detune.value=d*(5+i);o.frequency.value=semi(PAD[tone][i]);g.gain.value=[.3,.2,.16,.12][i];o.connect(g);if(p){p.pan.value=d*(.2+i*.18);g.connect(p);p.connect(x)}else g.connect(x);o.start();U.n.push(o);U.v.push([o,i])});
      const u=U,step=()=>{if(U!==u)return;const tense=TENSE.includes(u.tone);u.p=setTimeout(step,1000*toBeat(tense?(u.lv>.55?1:2):.5,.08));if(document.hidden||u.off||bd||tense&&hrt)return;
        if(tense)note(semi(0),0,.24,{to:semi(-12),vol:.1+.13*u.lv,out:u.out2});
        else if(u.lv>.25){const q=[0,2,1,3,2,1][u.k++%6];note(semi(PAD[u.tone][q]+24),0,.5,{type:"triangle",cut:2200,vol:.012+.026*u.lv,pan:q%2?.4:-.4,out:u.out2})}};
      U.out2=c.createGain();U.out2.connect(B.out);U.out3=c.createGain();U.out3.gain.value=.4;U.out3.connect(B.out);u.p=setTimeout(step,1000*toBeat(1,.6));
    }
    if(U.tone!==tone){U.tone=tone;U.v.forEach(([o,i])=>o.frequency.setTargetAtTime(semi(PAD[tone][i]),U.c.currentTime,.3))}
    bed(listed(tone,feel));level(U.lv);
  }catch(e){}
}
function level(v){if(!U)return;U.lv=Math.max(0,Math.min(1,v));if(U.off)return;const t=U.c.currentTime;U.out.gain.cancelScheduledValues(t);U.out.gain.setTargetAtTime(bd?.0001:.09+.2*U.lv,t,bd?.25:.7);U.out3.gain.cancelScheduledValues(t);U.out3.gain.setTargetAtTime(.32+.3*U.lv,t,.7);U.x.frequency.setTargetAtTime(230+1500*U.lv*U.lv,t,.9)}
function riser(secs){if(!U||U.off)return;const o={out:U.out2};air(0,secs,Object.assign({f:260,to:5200,q:1.3,vol:.1,at:secs*.92},o));[12,19].forEach(q=>note(semi(q),0,secs,Object.assign({to:semi(q+12),type:"sawtooth",cut:1500,vol:.035,at:secs*.85},o)))}
function cutoff(){if(!U)return;U.off=true;const t=U.c.currentTime;[U.out,U.out2,U.out3].forEach(g=>{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,.03)})}
/* the strings come back after a silence, without a hit */
function back(){if(!U||!U.off)return;U.off=false;const t=U.c.currentTime;U.out2.gain.cancelScheduledValues(t);U.out2.gain.setTargetAtTime(1,t,.3);level(U.lv)}
function hit(tone){
  if(U){U.off=false;const t=U.c.currentTime;U.out2.gain.cancelScheduledValues(t);U.out2.gain.setTargetAtTime(1,t,.02);
    /* the riser that was on its way must not come back with it */
    const g=U.c.createGain();g.connect(bus()?bus().out:U.c.destination);U.out2.disconnect();U.out2=g;level(Math.max(.55,U.lv))}
  boom(0,.24);note(37,.02,2.6,{vol:.13,at:.03});const l=TENSE.includes(tone)?[0,2,8,14]:[3,7,10,15];l.forEach((q,i)=>note(semi(12+q),.01*i,2.6,{type:"sawtooth",cut:TENSE.includes(tone)?700:1500,vol:.045,at:.02}));
  if(TENSE.includes(tone))rec("dragon-rumble",{vol:.2,len:2.6});else rec("transition-epic",{vol:.26});
}

/* ---------- a heartbeat ----------
   heart(k, seen): k 0 to 1 is how tense it is. Slow on every second beat, then a beat and a half, then every beat (46, 62 and 92 a minute), so it never fights the music.
   seen(k, seconds to the next one) runs with every beat, also when the sound is off: the picture pulses with it. heart(null) lets go. */
let hrt=null;
function heart(k,seen,soft){
  if(k==null){if(hrt)clearTimeout(hrt.p);hrt=null;return}
  if(hrt){hrt.k=k;hrt.soft=soft;return}
  const h=hrt={k,seen,soft,p:0},wait=()=>toBeat(h.k<.4?2:h.k<.78?1.5:1,.5),go=()=>{if(hrt!==h)return;const n=wait();h.p=setTimeout(go,n*1000);if(document.hidden)return;
    shift=0;const v=(.1+.1*h.k)*(h.soft?.5:1);note(semi(0),0,.2,{to:semi(-12),vol:v,cut:240});note(semi(-3),BEAT/4,.18,{to:semi(-14),vol:v*.62,cut:220});if(h.seen)h.seen(h.k,n)};
  h.p=setTimeout(go,wait()*1000);
}

/* ---------- the moving layer ---------- */
const TAU=Math.PI*2;
const seeds=n=>Array.from({length:n},(_,i)=>({x:(i*.618034)%1,y:(i*.381966+.13)%1,z:.35+((i*7)%10)/14,r:(i*2.399)%TAU}));
const P=seeds(70);
const heartAt=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y+s*.35);g.bezierCurveTo(x-s,y-s*.3,x-s*.5,y-s,x,y-s*.4);g.bezierCurveTo(x+s*.5,y-s,x+s,y-s*.3,x,y+s*.35);g.fill()};
/* big effects step back after their moment, so the words on top stay readable */
const calm=t=>1-.68*Math.min(1,Math.max(0,(t-.8)/.7));
const DRAW={
  dust(g,w,h,t){g.fillStyle="#bfeaff";P.slice(0,40).forEach(p=>{g.globalAlpha=.12+.3*p.z*Math.abs(Math.sin(t*.4+p.r));g.beginPath();g.arc((p.x*w+t*9*p.z)%w,(p.y*h+Math.sin(t*.3+p.r)*14+h)%h,1+p.z*1.8,0,TAU);g.fill()})},
  /* time: rings of clock marks come at us, and turn */
  tunnel(g,w,h,t){const R=Math.hypot(w,h)*.62;g.translate(w/2,h*.46);const s=Math.min(1,t/1.2);for(let i=0;i<13;i++){const d=((i/13+t*.34*s)%1),r=R*Math.pow(d,2.3)+4;g.globalAlpha=Math.min(1,d*1.7)*.85*calm(t);g.strokeStyle=["#43e0ff","#ffc62e","#ff7ac0"][i%3];g.lineWidth=1+d*5;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();const a0=t*(i%2?.7:-.7)+i;for(let k=0;k<12;k++){const a=a0+k*TAU/12,q=k%3?.93:.84;g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a)*r*q,Math.sin(a)*r*q);g.stroke()}}
    g.globalAlpha=.9*calm(t);g.lineCap="round";g.strokeStyle="#fff8e6";[[t*5.2,h*.12,4],[t*.9,h*.075,6]].forEach(([a,l,lw])=>{g.lineWidth=lw;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(-a)*l,Math.sin(-a)*l);g.stroke()})},
  /* reality comes apart along a crooked line, and light gets in */
  tear(g,w,h,t){const o=Math.min(1,Math.max(0,(t-.35)/.7)),e=1-Math.pow(1-o,3),gap=w*.05*e;const pts=[];for(let i=0;i<=14;i++)pts.push([w/2+Math.sin(i*2.7)*w*.035+(i%2?1:-1)*w*.012+Math.sin(t*1.4+i)*2,h*i/14]);
    const reach=Math.min(1,t/.35);g.save();g.beginPath();g.rect(0,0,w,h*reach);g.clip();const lg=g.createLinearGradient(w/2-gap,0,w/2+gap,0);lg.addColorStop(0,"#43e0ff");lg.addColorStop(.5,"#ffffff");lg.addColorStop(1,"#ffc62e");
    g.globalAlpha=.8*calm(t);g.fillStyle=lg;g.beginPath();pts.forEach(([x,y],i)=>g[i?"lineTo":"moveTo"](x-gap-1,y));pts.slice().reverse().forEach(([x,y])=>g.lineTo(x+gap+1,y));g.closePath();g.fill();
    g.fillStyle="#fff";P.slice(0,34).forEach(p=>{const d=(p.x+t*.35*p.z)%1,s=p.r>Math.PI?1:-1;g.globalAlpha=(1-d)*e;g.save();g.translate(w/2+s*(gap+d*w*.42),p.y*h+Math.sin(p.r+t)*16);g.rotate(p.r+t*2);g.beginPath();g.moveTo(-5*p.z,4);g.lineTo(6*p.z,2);g.lineTo(0,-7*p.z);g.fill();g.restore()});g.restore()},
  /* what a decision did */
  h(g,w,h,t){g.fillStyle="#ff7ac0";P.slice(0,24).forEach(p=>{const d=(t*.28*(.6+p.z)+p.y)%1;g.globalAlpha=Math.min(1,(1-d)*1.5)*.85;heartAt(g,p.x*w+Math.sin(t*2+p.r)*14,h*(1.02-d),7+p.z*15)})},
  n(g,w,h,t){g.strokeStyle="#ff8a3c";g.lineCap="round";P.slice(0,34).forEach(p=>{const d=(t*1.5*(.6+p.z)+p.x)%1.3;g.globalAlpha=.15+p.z*.5;g.lineWidth=1.5+p.z*4;const x=w*(1.15-d*1.15);g.beginPath();g.moveTo(x,p.y*h);g.lineTo(x+60+p.z*150,p.y*h);g.stroke()})},
  b(g,w,h,t){g.strokeStyle=g.fillStyle="#43e0ff";g.lineWidth=1.4;const q=P.slice(0,20).map(p=>[(p.x*.94+.03)*w,(p.y*.62+.04)*h+Math.sin(t*.7+p.r)*7]);q.forEach((a,i)=>{if(i/20>t*1.1)return;const b=q[(i+3)%20];g.globalAlpha=.42;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.globalAlpha=.95;g.beginPath();g.arc(a[0],a[1],3+2.4*Math.abs(Math.sin(t*3+i)),0,TAU);g.fill()})},
  k(g,w,h,t){P.slice(0,28).forEach(p=>{const d=(t*.55*(.7+p.z)+p.y)%1.1,s=8+p.z*10,q=Math.abs(Math.cos(t*5+p.r));g.globalAlpha=.95;g.fillStyle="#a8780a";g.beginPath();g.ellipse(p.x*w,d*h+2,s*q+1,s,0,0,TAU);g.fill();g.fillStyle="#ffc62e";g.beginPath();g.ellipse(p.x*w,d*h,s*q,s,0,0,TAU);g.fill()})},
  /* each reality's weather */
  one(g,w,h,t){g.fillStyle="#cfd6df";const n=16;for(let i=0;i<n;i++)for(let j=0;j<9;j++){g.globalAlpha=.16;const s=2.4+1.6*Math.sin(t*2);g.fillRect((i+.5)*w/n-s/2,(j+.5)*h/9-s/2,s,s)}g.globalAlpha=.12;g.fillRect(0,(t*.12%1)*h,w,3)},
  flip(g,w,h,t){g.strokeStyle="#a7f0ff";g.lineCap="round";P.slice(0,54).forEach(p=>{const d=(t*.8*(.6+p.z)+p.y)%1;g.globalAlpha=.2+p.z*.35;g.lineWidth=1+p.z*1.6;g.beginPath();g.moveTo(p.x*w,h*(1-d));g.lineTo(p.x*w,h*(1-d)+16+p.z*18);g.stroke()})},
  loud(g,w,h,t){const n=26;for(let i=0;i<n;i++){const v=Math.abs(Math.sin(t*3.1+i*.9)*Math.sin(t*1.7+i*.43));g.globalAlpha=.42;g.fillStyle=["#ff7ac0","#ffc62e","#43e0ff"][i%3];g.fillRect(i*w/n+2,0,w/n-4,h*(.03+.2*v))}},
  rerun(g,w,h,t){const c=[w*.86,h*.2],r=h*.12;g.strokeStyle="#ffe9b0";g.globalAlpha=.55;g.lineWidth=3;g.beginPath();g.arc(...c,r,0,TAU);g.stroke();const k=t%2;const a=-Math.PI/2+Math.floor(k*4)/8*TAU;[[a,r*.82],[TAU*.09,r*.5]].forEach(([q,l])=>{g.beginPath();g.moveTo(...c);g.lineTo(c[0]+Math.cos(q)*l,c[1]+Math.sin(q)*l);g.stroke()});DRAW.dust(g,w,h,k)},
  other(g,w,h,t){[["#43e0ff",0],["#ff7ac0",Math.PI]].forEach(([c,o])=>{g.fillStyle=c;P.slice(0,22).forEach(p=>{const x=p.x*w*.5;g.globalAlpha=.4*p.z;const y=(p.y*h+Math.sin(t*.8+p.r+o)*24);g.beginPath();g.arc(o?w-x:x,y,2+p.z*3,0,TAU);g.fill()})});g.globalAlpha=.25;g.fillStyle="#fff";g.fillRect(w/2-1,0,2,h)},
  paper(g,w,h,t){const k=Math.floor(t*6);g.strokeStyle="#e9ecff";g.lineWidth=1.6;for(let i=0;i<9;i++){const p=P[(i*5+Math.floor(k/9))%70];g.globalAlpha=.4;g.beginPath();for(let q=0;q<12;q++)g.lineTo(p.x*w+q*15,p.y*h*.7+(q%2?13:-13)+Math.sin(k+q+i)*3);g.stroke()}},
  hours(g,w,h,t){g.fillStyle="#ffe48a";P.slice(0,26).forEach(p=>{g.globalAlpha=Math.max(0,Math.sin(t*1.1+p.r*3))*.8;g.beginPath();g.arc(p.x*w+Math.sin(t*.5+p.r)*30,(p.y*.8+.1)*h+Math.cos(t*.4+p.r)*20,1.6+p.z*2,0,TAU);g.fill()})}
};
/* draws one kind on a layer in the box; a new kind takes the place of the last one */
function paint(box,kind){
  let cv=box.querySelector(".saga-fx");if(!DRAW[kind]){if(cv)cv.remove();return}
  if(!cv){cv=document.createElement("canvas");cv.className="saga-fx";cv.setAttribute("aria-hidden","true");const s=box.querySelector(".saga-shade");s?s.after(cv):box.append(cv)}
  if(cv._k===kind)return;cv._k=kind;const w=cv.width=Math.min(960,Math.round(innerWidth/2)),h=cv.height=Math.round(w*innerHeight/innerWidth),g=cv.getContext("2d"),t0=performance.now();let last=0;
  const one=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h);g.save();DRAW[kind](g,w,h,t);g.restore()};
  if(reduce)return one(kind==="tear"||kind==="tunnel"?3:1.4);
  const f=now=>{if(!cv.isConnected||cv._k!==kind)return;if(now-last>32){last=now;one(Math.max(0,now-t0)/1000)}requestAnimationFrame(f)};requestAnimationFrame(f);
}
/* ---------- somewhere else: a painted backdrop for every trip, made from the name and the year ----------
   Past: warm and dusty. Future: tall and lit. Another planet: two suns, floating land. A world that went differently: the picture is doubled.
   MARK gives a place its landmark as a shadow on the horizon. */
const MARK={
  "The Bridge of Peace":"bow","The Sun's Front Porch":"temple","The Sea Organ":"sea","Sixteen Lakes":"falls","The Emperor's Cabbages":"arches","The Walls That Moved In":"walls","The Shortest Beach":"sea","The Fjords of Sand and Salt":"peaks",
  "The City With Two Mornings":"domes","The Book That Draws Back":"roundtower","Low Tide in Galway":"sea","The Spice Clouds":"palms","The Golden City":"towers","The City on Tiptoe":"canal","The Quiet Canals":"canal","The Little Fountain":"canal","Josephine's Dressing Room":"eiffel","The Tower's Night Off":"eiffel",
  "The Clock That Kept Something":"clock","The Opera of No":"basilica","Buda, Meet Pest":"chain","The Dragons Off Duty":"chain","The City That Swam Away":"basilica","The Colosseum, Flooded":"colosseum","The Smallest Country in Space":"basilica","The Island That Rests":"pagoda","Two Hundred and Seventy-Two Steps":"steps","The Garden That Glows":"trees",
  "The Day They Invented Losing":"temple","The Neon Harbor":"towers","A Thousand Lanterns":"lanterns","The Elephant's Library":"palms","The Temple in the Roots":"angkor","The Hands on the Mountain":"hands","The Tailor of Tomorrow":"lanterns","The Motorbike River":"towers","The Night Market of Everything":"domes","North of the Weather":"needle","The Double Decker":"clock","The Bird That Knew the Way":"peaks","Two Doors on One Street":"houses",
  "The Steps":"temple","Ten Seconds in Berlin":"colosseum","The Fastest":"colosseum","Number 42":"colosseum","One Dollar at the Door":"colosseum","The Mail Always Comes":"peaks","Top of the World":"peaks","The New Flag":"palms","Lunch, Interrupted":"palms","The Knight Who Said Nah":"walls","The Poet":"houses","The Shuttle Window":"none","The Dragon Under Postojna":"falls","The City Cut From One Rock":"arches","The Towers That Hold Hands":"towers","The Coconut River":"canal","The Pearl Under the Tower":"towers","The Reflection That Stayed":"domes","The Island That Went Back":"palms","Pumpkin Season":"trees","The Biggest Engine":"needle","The Bowl of the World":"peaks","The Clock Market":"none","The First Fire":"peaks"};
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const SHAPE={
  none:()=>"",
  bow:()=>'<path d="M470 700Q800 420 1130 700h-26Q800 470 496 700z"/>'+rep(13,i=>'<path d="M'+(520+i*47)+' 700v-'+(60+Math.sin(i/12*Math.PI)*110)+'h5v200z"/>'),
  temple:()=>'<path d="M560 480l240-96 240 96v26H560zM540 690h520v30H540zM520 720h560v40H520z"/>'+rep(7,i=>'<path d="M'+(576+i*70)+' 506h28v186h-28z"/>'),
  sea:()=>rep(3,i=>'<path opacity="'+(.5+i*.25)+'" d="M0 '+(640+i*34)+rep(11,k=>'q75 -'+(26-i*4)+' 150 0')+'V900H0z"/>'),
  falls:()=>rep(5,i=>'<path d="M'+(300+i*200)+' '+(420+i*58)+'h230v44h-230z"/><path class="glow" d="M'+(480+i*200)+' '+(430+i*58)+'h34v64h-34z"/>'),
  arches:()=>'<path fill-rule="evenodd" d="M420 480h760v280H420z'+rep(8,i=>'M'+(446+i*92)+' 760V610a34 34 0 0 1 68 0v150z')+'"/><path d="M400 460h800v26H400z"/>',
  walls:()=>'<path d="M380 540'+rep(14,i=>'h30v-26h30v26')+'V760H380z"/><path d="M430 420h110v340H430zM1060 400h120v360h-120z"/><path d="M424 420v-30h26v30h22v-30h26v30h22v-30h26v30zM1054 400v-30h30v30h24v-30h24v30h24v-30h30v30z"/>',
  peaks:()=>'<path d="M250 760L560 330l120 150 150-240 330 520z"/><path class="glow" opacity=".7" d="M560 330l-42 58 40-12 30 24 26-14zM830 240l-50 80 46-16 34 30 32-22z"/>',
  domes:()=>'<path d="M640 760V560q0-150 160-170q160 20 160 170v200z"/><path d="M794 390v-60h12v60zM560 420h26v340h-26zM1014 420h26v340h-26z"/><path d="M556 420l17-54 17 54zM1010 420l17-54 17 54z"/><path d="M470 760V640q0-70 80-80q80 10 80 80v120zM970 760V640q0-70 80-80q80 10 80 80v120z"/>',
  basilica:()=>'<path d="M640 760V560q10-140 160-160q150 20 160 160v200zM770 400v-46h60v46zM794 354v-44h12v44z"/><path d="M430 580h740v180H430zM420 566h760v18H420z"/>'+rep(9,i=>'<path class="glow" d="M'+(470+i*80)+' 640a14 14 0 0 1 28 0v50h-28z"/>'),
  roundtower:()=>'<path d="M760 360h72l10 400h-92zM752 360l44-90 44 90z"/><path d="M420 640l120-70 120 70v120H420zM940 650l110-60 110 60v110H940z"/>',
  palms:()=>rep(4,i=>{const x=380+i*250,h=300-(i%2)*70;return '<path d="M'+x+' 760q24 -'+(h/2)+' 10 -'+h+'h12q16 '+(h/2)+' -2 '+h+'z"/>'+rep(6,k=>'<path transform="rotate('+(k*60-20)+' '+(x+16)+' '+(760-h)+')" d="M'+(x+16)+' '+(760-h)+'q60 -40 120 14q-60 -14 -120 -14z"/>')}),
  towers:()=>rep(13,i=>{const h=180+((i*137)%5)*70;return '<path d="M'+(230+i*92)+' '+(760-h)+'h74v'+h+'h-74z"/>'+rep(Math.floor(h/34),k=>(i+k)%3?'<path class="glow" d="M'+(242+i*92+((i*k)%3)*18)+' '+(776-h+k*34)+'h12v14h-12z"/>':"")}),
  canal:()=>rep(9,i=>{const h=230+((i*3)%4)*34,x=360+i*100;return '<path d="M'+x+' '+(760-h)+'h24v-22h24v-24h28v24h24v22h0v'+h+'h-100z"/>'+rep(6,k=>'<path class="glow" d="M'+(x+20+(k%2)*36)+' '+(790-h+(k>>1)*62)+'h20v32h-20z"/>')}),
  eiffel:()=>'<path fill-rule="evenodd" d="M790 210h20l20 220 40 150 70 180h-84q-56-110-112 0h-84l70-180 40-150z"/><path d="M732 560h136v18H732zM762 420h76v14h-76z"/>',
  clock:()=>'<path d="M720 380h160v380H720zM706 370l94-150 94 150z"/><circle class="glow" cx="800" cy="470" r="56"/><path d="M797 424h6v48h-6zM800 468h36v6h-36z"/><path d="M480 600h230v160H480zM890 600h230v160H890z"/>',
  chain:()=>'<path d="M300 660h1000v22H300zM540 440h50v320h-50zM1010 440h50v320h-50z"/><path fill="none" stroke="currentColor" stroke-width="8" d="M300 640Q440 610 565 450Q800 760 1035 450Q1160 610 1300 640"/>',
  colosseum:()=>'<path fill-rule="evenodd" d="M340 760V470q460-120 920 0v290z'+rep(2,r=>rep(13,i=>'M'+(364+i*68)+' '+(610+r*130)+'v-50a20 20 0 0 1 40 0v50z'))+'"/>',
  pagoda:()=>rep(5,i=>'<path d="M'+(620+i*28)+' '+(680-i*76)+'h'+(360-i*56)+'l-30-40h-'+(300-i*56)+'z"/><path d="M'+(680+i*26)+' '+(640-i*76)+'h'+(240-i*52)+'v-40h-'+(240-i*52)+'z"/>'),
  steps:()=>rep(15,i=>'<path class="'+(i%3===1?"glow":"")+'" d="M'+(600+i*10)+' '+(750-i*24)+'h'+(400-i*20)+'v14h-'+(400-i*20)+'z"/>')+'<path d="M300 760Q360 300 620 330Q800 200 980 330Q1240 300 1300 760H1060L960 380H640L540 760z"/>',
  trees:()=>rep(6,i=>{const x=330+i*180,h=380-((i*7)%3)*80;return '<path d="M'+(x-14)+' 760q12 -'+(h*.6)+' -62 -'+h+'h152q-74 '+(h*.4)+' -62 '+h+'z"/><path class="glow" d="M'+(x-66)+' '+(754-h)+'h160v8h-160z"/>'}),
  lanterns:()=>rep(16,i=>'<path class="glow" d="M'+(180+(i*311)%1240)+' '+(120+(i*173)%440)+'q-26 24 0 52h30q26 -28 0 -52z"/>')+'<path d="M300 700l100-60 100 60 120-70 120 70 140-80 140 80 130-70 150 70v60H300z"/>',
  angkor:()=>[[800,360,1],[660,450,.8],[940,450,.8],[520,530,.66],[1080,530,.66]].map(([x,y,k])=>'<path d="M'+x+' '+y+'q'+(56*k)+' '+(90*k)+' '+(50*k)+' '+(190*k)+'V760h-'+(100*k)+'V'+(y+190*k)+'q-6 -'+(100*k)+' '+(50*k)+' -'+(190*k)+'z"/>').join("")+'<path d="M380 680h840v80H380z"/>',
  hands:()=>'<path class="glow" d="M200 470Q800 330 1400 470v22Q800 356 200 492z"/><path d="M500 760V520q-34-60 0-96l22 60 6-92 34 6 4 86 14-80 32 10-6 92 22-54 26 14-20 110q-4 60-20 80v104zM1100 760V520q34-60 0-96l-22 60-6-92-34 6-4 86-14-80-32 10 6 92-22-54-26 14 20 110q4 60 20 80v104z"/>',
  needle:()=>'<path d="M788 120h24l10 330h22l-8 34 26 276H738l26-276-8-34h22z"/><path d="M740 420h120l-16 40H756z"/>'+rep(8,i=>'<path d="M'+(330+i*120)+' '+(600-((i*5)%3)*40)+'h84v200h-84z"/>'),
  houses:()=>rep(7,i=>'<path d="M'+(320+i*140)+' 640l58-46 58 46v120h-116z"/><path class="glow" d="M'+(346+i*140)+' 664h24v26h-24z"/>')
};
const hash=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h};
const eraOf=at=>{const y=+(String(at).match(/\b\d{3,4}\b/)||[])[0]||0;return /planet|gravity|moons|suns|lake|Orbit/i.test(at)?"alien":/world|where |giants/i.test(at)?"other":y>2060||/came back/i.test(at)?"future":"past"};
const SKY={past:[["#3b1f3f","#c4553a","#f3b562"],["#27304f","#a3556a","#f0c07c"],["#1f3a4c","#4d8a8a","#f2d6a0"]],future:[["#0a0a2e","#3a1c71","#e0529c"],["#071a33","#14507a","#5ee0e6"],["#140a33","#5b2a9d","#ff9d5c"]],alien:[["#0d2b2a","#1c7a6b","#f6e27a"],["#2a0d3d","#a03a8f","#ffb3c7"],["#0b1f45","#3d64c9","#b5f0ff"]],other:[["#20173d","#5d4a9c","#ffd1e8"],["#12283a","#2f7f8f","#ffe0a6"]]};
function place(x){
  if(/Banneker/.test(x.at))return null;   // it happens on the ship: use its rooms
  const at=x.at||"",era=eraOf(at),h=hash(x.t+at),c=SKY[era][h%SKY[era].length],mark=MARK[x.t]||{past:"houses",future:"towers",alien:"falls",other:"canal"}[era],b=document.createElement("div");b.className="saga-place "+era;b.setAttribute("aria-hidden","true");
  const hills=(y,n,k)=>'<path d="M0 900V'+y+rep(n,i=>'q'+(800/n)+' -'+(30+((h>>>i)%5)*k)+' '+(1600/n)+' 0')+'V900z"/>',id="g"+h;
  const sun='<g class="sun"><circle cx="'+(300+h%900)+'" cy="'+(230+h%90)+'" r="'+(era==="alien"?70:96)+'" fill="'+c[2]+'"/>'+(era==="alien"?'<circle cx="'+(430+h%900)+'" cy="'+(170+h%60)+'" r="42" fill="#fff3d0"/>':"")+'</g>';
  const stars=era==="past"?"":rep(50,i=>'<circle cx="'+(i*337%1600)+'" cy="'+(i*191%480)+'" r="'+(1+i%3)+'" fill="#fff" opacity="'+(.3+i%5*.12)+'"/>');
  const extra=era==="future"?rep(5,i=>'<path class="fly" style="--d:'+(i*2.3)+'s;--s:'+(9+i*2)+'s" d="M-80 '+(180+i*74)+'h54l14 8-14 8h-54l8-8z" fill="#fff8e6"/>'):era==="alien"?rep(4,i=>'<path class="float" style="--d:'+(i*1.3)+'s" d="M'+(140+i*390)+' '+(300+(i%2)*90)+'h150q-20 60-74 78q-58-20-76-78z" fill="'+c[0]+'"/>'):era==="past"?rep(6,i=>'<path class="bird" style="--d:'+(i*1.7)+'s" d="M'+(300+i*50)+' '+(250+(i%3)*30)+'q12-14 24 0q12-14 24 0q-12-6-24 6q-12-12-24-6z" fill="'+c[0]+'"/>'):"";
  b.innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset=".62" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient></defs><rect width="1600" height="900" fill="url(#'+id+')"/>'+stars+sun+extra+'<g class="far" fill="'+c[1]+'" opacity=".75">'+hills(690,4,34)+'</g><g transform="translate(-120 -190) scale(1.15)"><g class="mark" fill="'+c[0]+'" style="color:'+c[0]+';--glow:'+c[2]+'">'+(SHAPE[mark]||SHAPE.none)()+(era==="other"?'<g class="twin">'+(SHAPE[mark]||SHAPE.none)()+'</g>':"")+'</g></g><path d="M0 900V664q200 -18 400 0t400 0 400 0 400 0V900z" fill="'+c[0]+'"/><g class="near" fill="#0b0618">'+hills(790,5,12)+'</g></svg>';
  return b;
}
return {get music(){return music},set music(f){music=f},back,heart,toBeat,alone,bedFor:listed,get bed(){return bd&&bd.name},hum,play,amb,under,level,riser,cutoff,hit,paint,place,has:n=>!!S[n],kinds:Object.keys(DRAW),sounds:Object.keys(S),airs:Object.keys(AMB)};
})();
