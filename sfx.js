/* Recorded sound effects for the big moments, on the TV only. All of them live in one file, sfx/sprite.mp3 (see CREDITS in README).
     FX.rec(name, {vol, len, rate, delay})  one effect; returns false when it isn't ready, so the caller can fall back to a built-in sound
     FX.loop(name)                          a sound that keeps going: {vol(v), rate(r), stop()}, or null
     FX.scene(game, cue)                    what a game adds on top of its score at an intro, a reveal, a win and so on
   Phones never load the file. */
(function(){
  "use strict";
  const FX=window.GN_FX;if(!FX||!FX.bus)return;
  const AT={"chess-bell":[0,5],"chess-cannon":[5.75,1.384],"chess-capture":[7.75,1.931],"chess-punch":[10.25,.205],"dragon-explosion":[11,5],"dragon-fireball":[16.75,4.6],"dragon-hit":[22,.388],"dragon-rumble":[23,5],
    "dragon-smash":[28.75,1.28],"dragon-treasure":[30.75,2.091],"glitch-cloak":[33.5,.897],"glitch-hit":[35,.983],"glitch-static":[36.5,3],"glitch-surge":[40.25,3.492],"glitch-warble":[44.25,1.098],"racer-boost":[46,1.7],
    "racer-crash":[48.25,4],"racer-idle":[53,8],"racer-rev":[61.75,7],"ship-alarm":[69.5,3.838],"ship-comms":[74,2.8],"ship-computer":[77.5,4],"ship-door":[82.25,.659],"ship-scan":[83.5,2.595],"ui-blip":[86.75,.153],
    "ui-chime":[87.5,.643],"ui-confirm":[88.75,.28],"win-firework":[89.75,4.793],cheer:[95.85,4.818],roar:[101.268,2.969],sword:[104.836,1],magic:[106.436,2],
    laugh:[109.036,2.879],scratch:[112.515,0.857],flyby:[113.972,2.689],thunder:[117.261,4.386]};
  /* The score's own hit lands 1.72 seconds into a reveal (see REC in score.js), so whatever goes with it waits for that. */
  const HIT=1.72,WIN=[["cheer",.5,.5],["win-firework",.6,.45],["win-firework",2.1,.35]];
  const SCENES={
    glitch:{intro:[["glitch-surge",.2,1.4]],transition:[["glitch-warble",0,.28]],danger:[["glitch-static",0,.28,1.6]],caught:[["glitch-cloak",.5,.25],["glitch-hit",HIT,.5]],gotaway:[["glitch-cloak",.5,.25],["glitch-static",HIT,.4]]},
    flaugin:{intro:[["ship-alarm",.2,.3]],transition:[["ship-door",0,.45]],danger:[["ship-alarm",0,.2,1.9]],caught:[["ship-door",HIT,.5]],gotaway:[["ship-alarm",HIT,.3]]},
    agenda:{intro:[["ship-comms",.2,.28]],transition:[["ship-door",0,.4]],caught:[["ship-scan",.2,.25,1.3]]},
    copycat:{intro:[["ship-comms",.2,.2]],caught:[["glitch-hit",HIT,.35],["laugh",HIT+1.1,.3]]},
    mafia:{danger:[["dragon-rumble",0,.3,3]],gotaway:[["thunder",HIT-.55,.45]]},
    escape:{intro:[["ship-door",.3,.4]],transition:[["ship-door",0,.4]],danger:[["ship-alarm",0,.25,1.9]],reward:[["dragon-treasure",0,.3]]},
    dnd:{intro:[["dragon-rumble",0,.35]],danger:[["dragon-rumble",0,.3,2.6],["roar",.45,.6]],reward:[["dragon-treasure",.1,.35]],power:[["magic",0,.45]],lose:[["dragon-rumble",.2,.4]]},
    chess:{intro:[["chess-bell",.6,.45]],transition:[["chess-bell",0,.4,2.5]],hit:[["chess-capture",0,.5]],danger:[["chess-bell",0,.45,2.5]],power:[["magic",0,.4]]},
    racer:{intro:[["racer-rev",0,.35,6]],danger:[["ship-alarm",0,.2,1.9]]},
    runback:{intro:[["ship-computer",.2,.2,2.5]],danger:[["dragon-rumble",0,.35,3],["ship-alarm",.2,.2,1.9]],win:[["dragon-explosion",0,.5]].concat(WIN)},
    ladder:{intro:[["glitch-surge",.2,1.1]]},uno:{intro:[["glitch-surge",.2,1.1]]},taboo:{intro:[["ship-comms",.2,.25],["laugh",1.6,.22]]},rules:{intro:[["ship-scan",.2,.22]]},floor:{danger:[["ship-alarm",0,.18,1.9]]}
  };
  let buf=null,asked=false,seq=0;
  function load(){
    if(asked)return;asked=true;const b=FX.bus();if(!b){asked=false;return}
    fetch("sfx/sprite.mp3?v=1").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>b.ctx.decodeAudioData(d)).then(x=>{buf=x}).catch(()=>{setTimeout(()=>{asked=false},20000)});
  }
  function rec(name,o){
    const a=AT[name];o=o||{};if(!a||!FX.isOn())return false;if(!buf){load();return false}
    const b=FX.bus();if(!b)return false;
    const c=b.ctx,t=c.currentTime+(o.delay||0),r=o.rate||1,len=Math.min(o.len||99,a[1]/r),fade=Math.min(.35,len*.3),v=o.vol==null?.6:o.vol;
    const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.playbackRate.value=r;
    g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+len-fade);g.gain.linearRampToValueAtTime(0,t+len);
    s.connect(g);g.connect(b.out);s.start(t,a[0],len*r+.02);s.onended=()=>g.disconnect();return true;
  }
  /* The end is mixed into the start, so the loop has no seam. */
  const loops={},going=new Set();
  document.addEventListener("visibilitychange",()=>{if(document.hidden)going.forEach(l=>l.vol(0))});
  function loop(name){
    const a=AT[name];if(!a||!FX.isOn())return null;if(!buf){load();return null}
    const b=FX.bus();if(!b)return null;const c=b.ctx,R=buf.sampleRate;
    if(!loops[name]){const from=Math.round((a[0]+.5)*R),n=Math.round((a[1]-1)*R),x=Math.round(.8*R),d=buf.getChannelData(0),L=c.createBuffer(1,n-x,R),o=L.getChannelData(0);
      for(let i=0;i<n-x;i++){const k=i/x;o[i]=i<x?d[from+i]*Math.sqrt(k)+d[from+n-x+i]*Math.sqrt(1-k):d[from+i]}loops[name]=L}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=loops[name];s.loop=true;g.gain.value=0;s.connect(g);g.connect(b.out);s.start();let live=true;
    const me={vol(v){if(live)g.gain.setTargetAtTime(v,c.currentTime,.12)},rate(r){if(live)s.playbackRate.setTargetAtTime(r,c.currentTime,.15)},stop(){if(!live)return;live=false;going.delete(me);g.gain.setTargetAtTime(0,c.currentTime,.12);s.stop(c.currentTime+.8)}};going.add(me);return me;
  }
  function scene(game,cue){
    if(!FX.isOn())return;load();const l=(SCENES[game]||{})[cue]||(cue==="win"&&game!=="home"?WIN:null);if(!l)return;
    const me=cue==="hit"||cue==="reward"||cue==="power"?seq:++seq;
    l.forEach(([n,at,v,len])=>{if(at<.05)FX.rec(n,{vol:v,len});else setTimeout(()=>{if(me===seq&&!document.hidden)FX.rec(n,{vol:v,len})},at*1000)});
  }
  /* a tie stops the record */
  const play=FX.play;FX.play=(n,a)=>{if(n==="tie"&&rec("scratch",{vol:.5}))return;play(n,a)};
  Object.assign(FX,{rec,loop,scene,ready:()=>!!buf,load,names:()=>Object.keys(AT),SCENES});
})();
