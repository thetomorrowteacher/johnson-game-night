/* Connected scoring for the immersive games. Each game is one suite: one key, one tempo, one short melody (the motif)
   and its own instruments. Every cue is built from that motif, so the opening, the scenes, the transitions, the rewards and the
   endings all belong together, and changes land on the beat.
     GN_SCORE.go(game, scene)  keep playing `scene` (see SCENES), changing over on the next bar
     GN_SCORE.cue(game, name)  a one-off: intro, transition, hit, reward, power, danger, win, lose
     GN_SCORE.stop()
   Recorded tracks (ACE Music) in music/games/ take over from the built-in players wherever they are listed in FILES. */
window.GN_SCORE=(function(){
"use strict";
/* recorded cues that exist, for example {dnd:{main:1,peak:1,intro:1}} -> music/games/dnd-main.mp3 */
const FILES={};
const MINOR=[0,2,3,5,7,8,10],MAJOR=[0,2,4,5,7,9,11],DORIAN=[0,2,3,5,7,9,10];
/* root: MIDI note. prog: chord degrees, one per bar. motif: [step (16ths), scale degree, length in steps].
   k/s/h: kick, snare, hat patterns over 16 steps. x: the game's own percussion. */
const SUITES={
  glitch:{bpm:84,root:50,scale:MINOR,prog:[0,5,3,4],motif:[[0,0,3],[3,2,3],[6,4,4],[10,3,2],[12,2,4]],lead:"mute",chord:"keys",bass:"upright",swing:.16,
    k:"x.....x...x.....",s:"....x.......x..x",h:"x.x.x.x.x.x.x.x.",x:["vinyl","................"]},
  escape:{bpm:100,root:52,scale:MINOR,prog:[0,0,3,4],motif:[[0,0,2],[2,0,2],[4,2,2],[6,3,2],[8,4,3],[12,6,4]],lead:"clav",chord:"stab",bass:"synth",swing:.08,
    k:"x..x..x.x..x....",s:"....x.......x...",h:"xxx.xxx.xxx.xxxx",x:["clock","x...o...x...o..."]},
  agenda:{bpm:92,root:48,scale:MINOR,prog:[0,5,1,4],motif:[[0,4,2],[2,5,2],[4,4,4],[8,2,2],[10,1,2],[12,0,4]],lead:"vibes",chord:"trem",bass:"upright",swing:.12,
    k:"x.......x.......",s:"............x...",h:"..x...x...x...x.",x:["bongo","x.ox..xox.o.x.oo"]},
  dnd:{bpm:96,root:45,scale:DORIAN,prog:[0,6,3,4],motif:[[0,0,4],[4,4,4],[8,3,2],[10,4,2],[12,6,4]],lead:"flute",chord:"strings",bass:"808",swing:0,
    k:"x.....x.x.......",s:"....x.......x...",h:"x.x.x.xxx.x.x.x.",x:["tom","x..............x"]},
  chess:{bpm:110,root:43,scale:MINOR,prog:[0,5,6,4],motif:[[0,0,3],[3,0,1],[4,4,4],[8,5,2],[10,4,2],[12,2,4]],lead:"brass",chord:"strings",bass:"808",swing:0,
    k:"x..x....x.x.....",s:"....x..x....x.xx",h:"x.xxx.x.x.xxx.xx",x:["line","x.xxx.xxx.xxxxxx"]}
};
/* what plays in each kind of scene */
const SCENES={
  quiet:{pad:.5,bass:0,dr:0,x:.25,lead:.18,arp:0},
  main:{pad:.42,bass:.5,dr:.35,x:.4,lead:.25,arp:.25},
  tension:{pad:.5,bass:.55,dr:0,x:.7,lead:0,arp:.35,pulse:1,cut:900},
  peak:{pad:.45,bass:.75,dr:.9,x:.8,lead:.55,arp:.6},
  after:{pad:.5,bass:.5,dr:.6,x:.4,lead:.6,arp:.4,major:1}
};
let C=null,bus=null,wet=null,echo=null,noiseB=null,vol=.5,cur=null,timer=0,ducked=1;
const hz=m=>440*Math.pow(2,(m-69)/12);
function ctx(){
  if(!C){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;C=new A();
    const comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.connect(C.destination);
    bus=C.createGain();bus.gain.value=vol;bus.connect(comp);
    const n=C.sampleRate*2.6,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
    const rv=C.createConvolver();rv.buffer=ir;wet=C.createGain();wet.gain.value=.34;wet.connect(rv);rv.connect(bus);
    echo=C.createDelay(1);const fb=C.createGain();fb.gain.value=.32;echo.connect(fb);fb.connect(echo);const eg=C.createGain();eg.gain.value=.3;echo.connect(eg);eg.connect(bus);
    noiseB=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(C.state==="suspended")C.resume().catch(()=>{});
  return C;
}
/* ---------- players ---------- */
function env(t,a,d,v,dest,rev,del){const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.setValueAtTime(Math.max(.0002,v),t+Math.max(a,d*.55));g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(dest);if(rev){const r=C.createGain();r.gain.value=rev;g.connect(r);r.connect(wet)}if(del){const e=C.createGain();e.gain.value=del;g.connect(e);e.connect(echo)}return g}
function osc(type,f,t,d,to,det){const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d+.05);return o}
function lp(f,q,to){const x=C.createBiquadFilter();x.type="lowpass";x.frequency.value=f;x.Q.value=q||.7;x.connect(to);return x}
function hiss(t,d,v,type,f,q,to,rev){const s=C.createBufferSource();s.buffer=noiseB;s.loop=true;const b=C.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);b.Q.value=q||1;const g=env(t,.003,d,v,to,rev);s.connect(b);b.connect(g);s.start(t,Math.random()*.5);s.stop(t+d+.05);return b}
const VOICE={
  mute(f,t,d,v,to){const g=env(t,.03,d+.12,v*.5,to,.5,.5),x=lp(f*2,3,g);x.frequency.setValueAtTime(f*1.2,t);x.frequency.linearRampToValueAtTime(f*4,t+.09);x.frequency.linearRampToValueAtTime(f*2.2,t+d);const o=osc("sawtooth",f,t,d+.1,x);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.4;lg.gain.value=f*.011;l.connect(lg);lg.connect(o.frequency);l.start(t+.12);l.stop(t+d+.2)},
  clav(f,t,d,v,to){const g=env(t,.003,Math.min(.24,d+.05),v*.6,to,.2,.3),x=lp(3200,5,g);x.frequency.setValueAtTime(3600,t);x.frequency.exponentialRampToValueAtTime(500,t+.2);osc("square",f,t,.24,x);osc("sawtooth",f*2,t,.12,x)},
  vibes(f,t,d,v,to){const g=env(t,.004,d+1.1,v*.7,to,.7,.4);osc("sine",f*2,t,d+1.1,g);const h=env(t,.002,.35,v*.22,to,.4);osc("sine",f*8,t,.35,h)},
  flute(f,t,d,v,to){const g=env(t,.06,d+.16,v*.62,to,.8,.4);const o=osc("triangle",f*2,t,d+.2,g);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5;lg.gain.value=f*.018;l.connect(lg);lg.connect(o.frequency);l.start(t+.1);l.stop(t+d+.25);hiss(t,d*.8,v*.05,"bandpass",f*4,3,to,.4)},
  brass(f,t,d,v,to){const g=env(t,.025,d+.1,v*.42,to,.5),x=lp(700,1.4,g);x.frequency.setValueAtTime(500,t);x.frequency.linearRampToValueAtTime(3200,t+.07);x.frequency.linearRampToValueAtTime(1500,t+d);[0,-9,9].forEach(c=>osc("sawtooth",f,t,d+.1,x,c));osc("sawtooth",f/2,t,d+.1,x)},
  bell(f,t,d,v,to){[[1,1],[2.76,.45],[5.4,.2]].forEach(([m,a])=>osc("sine",f*m,t,d+.9,env(t,.003,(d+.9)/m*1.4,v*a*.5,to,.7,.35)))},
  strings(f,t,d,v,to){const g=env(t,Math.min(.35,d*.3),d+.35,v*.17,to,.7),x=lp(1900,.6,g);[-8,0,8].forEach(c=>osc("sawtooth",f,t,d+.4,x,c))},
  keys(f,t,d,v,to){const g=env(t,.01,Math.min(d,2.2),v*.3,to,.4,.15);osc("sine",f,t,2.2,g);osc("triangle",f*2,t,1,env(t,.004,.6,v*.07,to,.3))},
  stab(f,t,d,v,to){const g=env(t,.005,.17,v*.3,to,.25,.25),x=lp(1500,4,g);x.frequency.setValueAtTime(2600,t);x.frequency.exponentialRampToValueAtTime(600,t+.16);osc("sawtooth",f*2,t,.2,x)},
  trem(f,t,d,v,to){const g=env(t,.02,d,v*.26,to,.6);const m=C.createGain();m.gain.value=.6;m.connect(g);osc("triangle",f,t,d,m);osc("sine",f*2,t,d,m);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=6.2;lg.gain.value=.38;l.connect(lg);lg.connect(m.gain);l.start(t);l.stop(t+d)}
};
const BASS={
  upright(f,t,d,v,to){const g=env(t,.008,Math.min(.75,d+.1),v*.8,to,.08),x=lp(620,1,g);osc("triangle",f,t,.8,x);osc("sine",f/2,t,.6,x);hiss(t,.03,v*.12,"bandpass",900,2,to)},
  synth(f,t,d,v,to){const g=env(t,.005,Math.min(.3,d+.04),v*.55,to),x=lp(700,6,g);x.frequency.setValueAtTime(1100,t);x.frequency.exponentialRampToValueAtTime(180,t+.22);osc("sawtooth",f,t,.34,x);osc("square",f/2,t,.34,x)},
  808(f,t,d,v,to){const g=env(t,.004,d+.35,v*1,to);const o=osc("sine",f*2.2,t,d+.4,g);o.frequency.exponentialRampToValueAtTime(f,t+.05);osc("triangle",f*2,t,.2,env(t,.002,.2,v*.16,to))}
};
const DR={
  k(t,v,to){const o=osc("sine",150,t,.3,env(t,.002,.3,v*.95,to));o.frequency.exponentialRampToValueAtTime(44,t+.11)},
  s(t,v,to){hiss(t,.17,v*.42,"highpass",1500,.7,to,.3);const o=osc("triangle",220,t,.12,env(t,.002,.12,v*.35,to));o.frequency.exponentialRampToValueAtTime(140,t+.1)},
  h(t,v,to){hiss(t,.045,v*.16,"highpass",8200,.8,to)},
  tom(t,v,to,hi){const o=osc("sine",hi?150:95,t,.5,env(t,.003,.5,v*.75,to,.6));o.frequency.exponentialRampToValueAtTime(hi?90:52,t+.3);hiss(t,.06,v*.12,"bandpass",400,1,to,.4)},
  clock(t,v,to,hi){hiss(t,.03,v*.4,"bandpass",hi?3400:2300,14,to,.5);osc("square",hi?2100:1500,t,.02,env(t,.001,.022,v*.07,to,.4))},
  bongo(t,v,to,hi){const o=osc("sine",hi?430:300,t,.13,env(t,.002,.14,v*.45,to,.25));o.frequency.exponentialRampToValueAtTime(hi?360:240,t+.1)},
  line(t,v,to,hi){hiss(t,hi?.09:.05,v*(hi?.3:.17),"highpass",2300,1,to,.2)},
  vinyl(t,v,to){if(Math.random()<.5)hiss(t,.012,v*.12,"bandpass",2600+Math.random()*3000,8,to)}
};
/* ---------- the band ---------- */
const deg=(S,d,maj)=>{const sc=maj?MAJOR:S.scale,n=sc.length;return S.root+12*Math.floor(d/n)+sc[((d%n)+n)%n]};
function step(now){
  const c=cur,S=c.S,st=60/S.bpm/4;
  while(c.t<now+.18){
    const i=c.n%16,bar=Math.floor(c.n/16);
    if(i===0&&c.next){c.scene=c.next;c.next=null;fade(c)}
    const L=SCENES[c.scene]||SCENES.main,t=c.t+(i%2?st*S.swing:0),ch=S.prog[bar%S.prog.length],m=!!L.major,to=c.out;
    if(!c.file){
      if(i===0&&L.pad){const chord=[0,2,4,L.pulse?6:7].map(k=>deg(S,ch+k,m)+12);
        if(S.chord==="stab")[0,3,6,11].forEach(q=>chord.forEach(n=>VOICE.stab(hz(n),t+q*st,.1,L.pad*.8,to)));else chord.forEach(n=>VOICE[S.chord](hz(n),t,st*15,L.pad,to));
        VOICE.strings(hz(deg(S,ch,m)),t,st*15,L.pad*.7,to)}
      if(L.bass){if(L.pulse){if(i%2===0)BASS[S.bass](hz(S.root-12),t,st,L.bass*(i%4?.45:.8),to)}else if("x.....x.x..x....".charAt(i)==="x")BASS[S.bass](hz(deg(S,ch+(i===11?4:0),m)-12),t,st*2.4,L.bass,to)}
      if(L.dr){if(S.k[i]==="x")DR.k(t,L.dr*.8,to);if(S.s[i]==="x")DR.s(t,L.dr*(i%4?.4:.8),to);if(S.h[i]==="x")DR.h(t,L.dr*(i%4?.6:1),to)}
      if(L.x&&S.x[1][i]!=="."||S.x[0]==="vinyl")DR[S.x[0]](t,L.x*.8,to,S.x[1][i]==="x");
      if(L.arp&&i%2===0&&(bar%2||c.scene==="peak"))VOICE[S.lead==="brass"?"clav":S.lead==="mute"?"keys":S.lead](hz(deg(S,ch+[0,2,4,7,4,2,4,2][i/2],m)+12),t,st,L.arp*.45,to);
      if(L.lead&&bar%4>=(c.scene==="peak"||c.scene==="after"?0:2)&&bar%2===0)S.motif.forEach(([s,d,l])=>{if(s===i)VOICE[S.lead](hz(deg(S,d,m)+12),t,l*st,L.lead,to)});
    }
    c.t+=st;c.n++;
  }
}
function fade(c){const L=SCENES[c.scene]||SCENES.main;c.lpf.frequency.cancelScheduledValues(C.currentTime);c.lpf.frequency.linearRampToValueAtTime(L.cut&&c.file?L.cut:18000,C.currentTime+1.2);if(FILES[c.id])bed(c)}
const bufs={};
function load(id,name){const k=id+"-"+name;if(!bufs[k])bufs[k]=fetch("music/games/"+k+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>C.decodeAudioData(b)).catch(()=>null);return bufs[k]}
/* recorded beds: crossfade, and keep the place in the bar when the scene changes */
function bed(c){
  const F=FILES[c.id],want=c.scene==="peak"&&F.peak?"peak":F.main?"main":null;if(!want||c.playing===want)return;c.playing=want;
  load(c.id,want).then(b=>{if(!b||cur!==c||c.playing!==want)return;c.file=true;const now=C.currentTime,s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=true;
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.8,now+1.1);s.connect(g);g.connect(c.lpf);
    const bar=240/c.S.bpm;s.start(now,((now-c.t0)%(bar*4))%b.duration);
    if(c.src){const o=c.src;o.g.gain.cancelScheduledValues(now);o.g.gain.setValueAtTime(o.g.gain.value,now);o.g.gain.exponentialRampToValueAtTime(.0001,now+1.3);o.s.stop(now+1.4)}c.src={s,g}});
}
function go(id,scene){
  const S=SUITES[id];if(!S)return stop();if(!ctx())return;
  if(cur&&cur.id===id){if(cur.scene!==scene&&cur.next!==scene)cur.next=scene;else if(cur.scene===scene)cur.next=null;return}
  stop();echo.delayTime.value=60/S.bpm*.75;
  const out=C.createGain(),lpf=C.createBiquadFilter();lpf.type="lowpass";lpf.frequency.value=18000;lpf.connect(out);out.connect(bus);out.gain.setValueAtTime(.0001,C.currentTime);out.gain.exponentialRampToValueAtTime(1,C.currentTime+1.2);
  cur={id,S,scene,next:null,out:lpf,end:out,lpf,n:0,t:C.currentTime+.12,t0:C.currentTime+.12,file:false};
  if(FILES[id])fade(cur);
  clearInterval(timer);timer=setInterval(()=>{if(cur&&C.state==="running"){if(cur.t<C.currentTime-.5)cur.t=C.currentTime+.05;step(C.currentTime)}},50);
}
function stop(){if(!cur)return;const c=cur;cur=null;clearInterval(timer);const t=C.currentTime;c.end.gain.cancelScheduledValues(t);c.end.gain.setValueAtTime(Math.max(.0001,c.end.gain.value),t);c.end.gain.exponentialRampToValueAtTime(.0001,t+.7);setTimeout(()=>{if(c.src)try{c.src.s.stop()}catch(e){}c.end.disconnect()},900)}
/* bend the bed down while a cue speaks */
function dip(ms,to){if(!cur)return;const g=cur.end.gain,t=C.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(Math.max(.0001,g.value),t);g.linearRampToValueAtTime(to==null?.22:to,t+.12);g.setValueAtTime(to==null?.22:to,t+ms/1000);g.linearRampToValueAtTime(1,t+ms/1000+.8)}
/* ---------- cues ---------- */
function riser(t,d,to){const b=hiss(t,d,.2,"bandpass",300,1.2,to,.5);b.frequency.exponentialRampToValueAtTime(6500,t+d)}
function boom(S,t,v,to){DR.k(t,v,to);DR.tom(t,v,to);BASS["808"](hz(S.root-12),t,1.1,v*.55,to);hiss(t,1.3,v*.17,"highpass",5200,.5,to,.7)}
function motif(S,t,st,o){S.motif.forEach(([s,d,l])=>{const n=deg(S,d+(o.up||0),o.maj)+(o.oct==null?12:o.oct);VOICE[o.v||S.lead](hz(n),t+s*st,l*st*(o.len||1),o.vol,o.to);if(o.harm)VOICE.strings(hz(deg(S,d+(o.up||0)+2,o.maj)+(o.oct==null?12:o.oct)),t+s*st,l*st,o.vol,o.to)})}
const CUES={
  intro(S,t,to,st){riser(t,st*8,to);boom(S,t+st*8,1,to);[0,2,4,7].forEach(k=>VOICE.strings(hz(deg(S,k)+12),t+st*8,st*26,.9,to));motif(S,t+st*8,st,{vol:.8,to,harm:1});
    motif(S,t+st*24,st,{vol:.6,to,up:2,harm:1});for(let i=0;i<8;i++)DR.tom(t+st*(32+i),.3+i*.09,to,i%2);boom(S,t+st*40,1,to);VOICE[S.lead](hz(S.root+24),t+st*40,st*10,.7,to);return st*52},
  transition(S,t,to,st){riser(t,st*6,to);for(let i=0;i<4;i++)DR.tom(t+st*(2+i),.3+i*.14,to,i%2);boom(S,t+st*6,.85,to);[0,4,7].forEach(k=>VOICE.strings(hz(deg(S,k)+12),t+st*6,st*8,.7,to));S.motif.slice(0,3).forEach(([,d],i)=>VOICE[S.lead](hz(deg(S,d)+12),t+st*(6+i*2),st*2,.6,to));return st*14},
  hit(S,t,to,st){boom(S,t,.9,to);VOICE.brass(hz(S.root),t,st*3,.5,to);return st*6},
  reward(S,t,to,st){S.motif.slice(0,4).forEach(([,d],i)=>{VOICE.bell(hz(deg(S,d,1)+24),t+i*st*1.2,st*2,.5,to);VOICE[S.lead](hz(deg(S,d,1)+12),t+i*st*1.2,st*1.2,.35,to)});[0,2,4,7].forEach((k,i)=>VOICE.bell(hz(deg(S,k,1)+24),t+st*(5+i*.35),st*7,.4,to));return st*13},
  power(S,t,to,st){riser(t,st*3,to);[0,2,4,7,9,11].forEach((k,i)=>VOICE.clav(hz(deg(S,k,1)+12),t+i*st*.5,st,.5,to));boom(S,t+st*3,.7,to);VOICE.brass(hz(deg(S,0,1)+12),t+st*3,st*4,.5,to);VOICE.brass(hz(deg(S,4,1)+12),t+st*3,st*4,.4,to);return st*9},
  danger(S,t,to,st){[0,1,0,1].forEach((k,i)=>{VOICE.brass(hz(S.root+k),t+i*st*2,st*1.8,.6,to);DR.tom(t+i*st*2,.7,to)});boom(S,t+st*8,.9,to);return st*13},
  win(S,t,to,st){boom(S,t,.9,to);motif(S,t,st,{vol:.75,to,maj:1,harm:1});motif(S,t+st*16,st,{vol:.8,to,maj:1,up:2,harm:1,v:"brass"});for(let b=0;b<2;b++)for(let i=0;i<16;i++){if(S.k[i]==="x")DR.k(t+st*(b*16+i),.7,to);if(S.s[i]==="x")DR.s(t+st*(b*16+i),.6,to);if(S.h[i]==="x")DR.h(t+st*(b*16+i),.7,to)}
    boom(S,t+st*32,1,to);[0,2,4,7,9].forEach(k=>{VOICE.brass(hz(deg(S,k,1)+12),t+st*32,st*10,.32,to);VOICE.bell(hz(deg(S,k,1)+24),t+st*(32+k*.3),st*10,.25,to)});return st*48},
  lose(S,t,to,st){[4,3,2].forEach((d,i)=>VOICE[S.lead==="clav"?"mute":S.lead](hz(deg(S,d)+12),t+i*st*3,st*2.6,.6,to));const f=hz(S.root),g=env(t+st*9,.04,st*9,.35,to,.5),x=lp(900,2,g),o=osc("sawtooth",f*1.06,t+st*9,st*9,x);o.frequency.linearRampToValueAtTime(f*.86,t+st*18);DR.tom(t+st*9,.8,to);return st*22}
};
const REC={intro:"intro",transition:"transition",reward:"reward",win:"win",power:"sting",hit:"sting"};
let cueOut=null;
function cue(id,name){
  const S=SUITES[id];if(!S||!CUES[name]||!ctx())return 0;
  const st=60/S.bpm/4,out=C.createGain();out.gain.value=.6;out.connect(bus);
  /* land on the beat if the bed is playing */
  let t=C.currentTime+.03;if(cur&&cur.id===id&&C.state==="running"){const b=st*2,k=(t-cur.t0)/b;t=cur.t0+Math.ceil(k)*b}
  if(cueOut&&name!=="hit"&&name!=="reward"){const o=cueOut;o.gain.setValueAtTime(o.gain.value,C.currentTime);o.gain.linearRampToValueAtTime(.0001,C.currentTime+.25)}
  cueOut=out;let len=6;
  if(FILES[id]&&FILES[id][REC[name]]){load(id,REC[name]).then(b=>{if(!b){CUES[name](S,t,out,st);return}const s=C.createBufferSource();s.buffer=b;s.connect(out);s.start(Math.max(t,C.currentTime))});len=FILES[id][REC[name]]>1?FILES[id][REC[name]]:6}
  else len=CUES[name](S,t,out,st);
  dip(len*1000*(name==="hit"?.3:.8),name==="win"||name==="lose"||name==="intro"?.05:.3);
  setTimeout(()=>out.disconnect(),(len+4)*1000);
  return len;
}
return {go,cue,stop,has:id=>!!SUITES[id],unlock:ctx,playing:()=>cur&&{id:cur.id,scene:cur.next||cur.scene},
  volume(v){if(v===vol)return;vol=v;if(bus)bus.gain.linearRampToValueAtTime(v,C.currentTime+.35)},SUITES,FILES,
  /* render a cue or a scene to samples (for checking levels) */
  async _bounce(id,what,secs){const keep=[C,bus,wet,echo,noiseB,cur];C=null;const A=window.AudioContext;window.AudioContext=function(){return new OfflineAudioContext(2,44100*secs,44100)};
    try{ctx();const S=SUITES[id];bus.gain.value=.5;if(CUES[what])CUES[what](S,.05,bus,60/S.bpm/4);else{cur={id,S,scene:what,out:bus,lpf:lp(18000,.7,bus),n:0,t:.05,t0:.05};while(cur.t<secs-1){const x=cur.t;step(x)}}
      const b=await C.startRendering();return b}finally{window.AudioContext=A;[C,bus,wet,echo,noiseB,cur]=keep}}
};
})();
