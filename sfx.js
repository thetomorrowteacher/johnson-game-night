/* Recorded sound effects for the big moments, on the TV only. They live in combined files (see the credits in README): sfx/sprite.mp3,
   sfx/world.mp3 (ships, weather, scene changes, HUD and loops that play under a game; loaded last), sfx/run.mp3 (Run It Back only), and
   sfx/extra.mp3 with the comedy and meme sounds from Myinstants, whose license is unknown. To take those out, delete the file, its
   table (marked "extra") and its name in SRC (leave ""): every place that uses one falls back to the built-in sound or stays quiet.
     FX.rec(name, {vol, len, rate, delay, from})  one effect; returns false when it isn't ready, so the caller can fall back to a built-in sound
     FX.meme([names], {vol, gap})           the next of a few sound bites, or false when one played less than `gap` seconds ago (a joke told too often stops being one)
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
  Object.assign(AT,{"ship-flyover":[0,9.0,2],"ship-pass-by":[9.5,2.991,2],"ship-land":[13.0,7.0,2],"meteor-pass":[20.5,3.0,2],"rocket-whoosh":[24.0,2.6,2],"transition-fast":[27.0,1.231,2],"transition-scifi":[28.75,1.091,2],"transition-tech":[30.25,1.636,2],"transition-magic":[32.25,2.6,2],"transition-air":[35.25,3.0,2],"transition-stutter":[38.75,2.2,2],"transition-glitch":[41.25,3.651,2],"transition-epic":[45.25,3.6,2],"thunder-close":[49.25,5.0,2],"thunder-fast":[54.75,4.0,2],"dragon-roar-big":[59.25,3.6,2],"dragon-fire-breath":[63.25,3.0,2],"crowd-victory":[66.75,7.0,2],"crowd-laugh-clap":[74.25,5.612,2],"crowd-ovation":[80.25,5.0,2],"party-cheer":[85.75,5.0,2],"metal-door":[91.25,2.516,2],"rain-loop":[94.4,12.0,2],"storm-loop":[107.15,12.0,2],"wind-loop":[119.9,11.078,2],"campfire-loop":[131.65,12.0,2],"hud-reject":[144.25,1.2,2],"hud-data-scan":[145.75,1.917,2],"hud-radar":[148.0,2.203,2],"hud-target-lock":[150.75,1.122,2],"hud-code-lock":[152.25,1.5,2],"hud-calculating":[154.25,1.6,2],"tech-power-up":[156.25,4.0,2],"tech-door-open":[160.75,1.6,2],"tech-sparks":[162.75,1.6,2],"tech-signal-lost":[164.75,2.5,2],"tech-text-glitch":[167.75,3.4,2],"critical-alarm":[171.5,3.062,2],"cockpit-loop":[175.15,12.0,2],"engine-hum-loop":[187.9,12.0,2],"tick-hi":[200.5,0.17,2],"tick-lo":[201.0,0.17,2],"heartbeat":[201.5,0.3,2],"riser":[202.25,5.14,2],"powerdown":[207.75,1.49,2],"alarm-ring":[209.75,1.75,2],"impact":[212.0,2.06,2]});/* world */
  /* Run It Back, Square Up and Same Page: footsteps, vents, drums, a voice for every boss, and a background for each world. Loaded only when one of them is picked. */
  Object.assign(AT,{"jump":[0.0,0.208,3],"land":[0.508,0.26,3],"step-metal":[1.068,0.26,3],"step-sand":[1.628,0.26,3],"step-ice":[2.188,0.26,3],"step-wood":[2.748,0.168,3],"steam":[3.218,1.2,3],"fire":[4.719,0.93,3],"geyser":[5.95,1.152,3],"drum":[7.404,0.794,3],"bounce":[8.499,0.658,3],"crumble":[9.458,0.403,3],"shield":[10.163,0.649,3],"chime":[11.113,0.632,3],"thud":[12.048,0.851,3],"warn":[13.2,0.672,3],"collapse":[14.172,2.094,3],"shock":[16.567,0.742,3],"v-clamp":[17.61,1.513,3],"v-feedback":[19.424,1.178,3],"v-conch":[20.902,1.041,3],"v-frost":[22.245,1.28,3],"v-claws":[23.825,1.016,3],"v-macaw":[25.143,0.69,3],"v-skillet":[26.134,0.901,3],"v-cyclone":[27.336,1.428,3],"v-lag":[29.066,1.53,3],"v-mane":[30.896,1.19,3],"v-conductor":[32.388,1.332,3],"v-ink":[34.02,1.109,3],"v-gum":[35.431,1.006,3],"v-boo":[36.739,1.599,3],"v-tock":[38.639,1.124,3],"run-jungle":[40.183,11.6,3],"run-beach":[52.324,11.6,3],"run-ice":[64.465,11.6,3],"run-kitchen":[76.605,11.6,3],"run-computer":[88.746,11.6,3],"run-train":[100.886,11.6,3],"run-deep":[113.027,11.6,3],"run-swamp":[125.168,11.6,3],"run-clock":[137.308,11.6,3],"run-candy":[149.449,11.6,3],"run-roof":[161.589,11.6,3]});
  /* extra */
  Object.assign(AT,{"air-horn":[0,2.274,1],"boing":[2.75,3.725,1],"buzzer-wrong":[7.0,1.053,1],"crickets":[8.5,4.851,1],"ding":[14.0,1.35,1],"drum-roll":[15.75,7.531,1],"gong":[23.75,4.164,1],"rimshot":[28.5,2.885,1],"sad-trombone":[32.0,2.541,1],"suspense-riser":[35.0,9.831,1],"sword-parry":[45.25,1.678,1],"sword-slash":[47.5,1.519,1],"tada":[49.5,1.774,1],"fahhh":[51.75,1.814,1],"fahhh-long":[54.0,1.859,1],"fahhh-original":[56.5,1.773,1],"vine-boom":[58.75,1.168,1],"bruh":[60.5,0.791,1],"huh":[61.75,0.302,1],"anime-wow":[62.5,3.998,1],"what-the-sigma":[67.0,1.395,1],"yippee":[69.0,1.647,1],"crowd-gasp":[71.25,1.033,1],"crowd-ohhh":[72.75,4.234,1],"metal-pipe":[77.5,2.61,1]});
  /* The score's own hit lands 1.72 seconds into a reveal (see REC in score.js), so whatever goes with it waits for that. */
  const HIT=1.72,WIN=[["cheer",.5,.5],["win-firework",.6,.45],["win-firework",2.1,.35]];
  const LOSE=[["sad-trombone",.9,.4]],DARK=[["vine-boom",.1,.5]],FAH=["fahhh","fahhh-original","fahhh-long"];
  const HORN=[["air-horn",.2,.32]].concat(WIN);
  const SCENES={
    glitch:{intro:[["glitch-surge",.2,1.4]],transition:[["transition-glitch",0,.32]],danger:[["tech-signal-lost",0,.35]],caught:[["suspense-riser",0,.4,2,4.4],["glitch-hit",HIT,.5]],gotaway:[["glitch-cloak",.5,.25],["glitch-static",HIT,.4]],lose:DARK},
    flaugin:{intro:[["ship-alarm",.2,.3]],transition:[["ship-door",0,.45]],danger:[["critical-alarm",0,.2,2.2]],caught:[["riser",0,.3,1.72,3.4],["ship-door",HIT,.5]],gotaway:[["ship-alarm",HIT,.3],["crowd-gasp",HIT+.1,.45]],lose:DARK},
    agenda:{intro:[["ship-comms",.2,.28],["hud-data-scan",2.4,.25]],transition:[["ship-door",0,.4],["hud-radar",.5,.25]],caught:[["drum-roll",0,.5,3.4,4.07]]},
    copycat:{intro:[["ship-comms",.2,.2]],caught:[["vine-boom",HIT,.5],["rimshot",HIT+.7,.3],["laugh",HIT+1.4,.3]]},
    buckets:{win:[["air-horn",.2,.3],["crowd-victory",.4,.45],["win-firework",.6,.4]],transition:[["transition-fast",0,.35]],lose:[[FAH,0,.4]]},
    uno:{transition:[["transition-scifi",0,.5]],intro:[["glitch-surge",.2,1.1]],lose:[[FAH,0,.4]]},
    wave:{transition:[["transition-magic",0,.35]],win:[["crowd-ovation",.4,.6],["win-firework",.6,.4]],lose:[[["bruh","huh","what-the-sigma"],0,.4],["crickets",1.4,.5,3]],reward:[["tada",0,.35]]},
    spades:{win:[["party-cheer",.4,.55],["win-firework",.6,.45]],reward:[["tada",0,.3]]},
    aintme:{intro:[["ship-door",.2,.35]],transition:[["ship-door",0,.3]],danger:[["crowd-gasp",0,.35]],reward:[["dragon-treasure",0,.28]],caught:[["drum-roll",0,.45,3.4,4.07],["crowd-gasp",HIT+.1,.45]],gotaway:[["drum-roll",0,.45,3.4,4.07],["laugh",HIT+.5,.3]]},
    mafia:{intro:[["thunder-close",.2,.4]],transition:[["thunder-fast",0,.28]],danger:[["dragon-rumble",0,.3,3]],gotaway:[["thunder",HIT-.55,.45]],lose:DARK},
    escape:{intro:[["tech-door-open",.3,.45],["hud-code-lock",1.8,.35]],transition:[["ship-door",0,.4]],danger:[["ship-alarm",0,.25,1.9]],reward:[["dragon-treasure",0,.3]]},
    dnd:{intro:[["dragon-rumble",0,.35],["dragon-roar-big",1.2,.4]],transition:[["transition-epic",0,.35]],danger:[["dragon-rumble",0,.3,2.6],["roar",.45,.6]],reward:[["dragon-treasure",.1,.35]],power:[["magic",0,.45]],lose:[["dragon-rumble",.2,.4]]},
    chess:{intro:[["chess-bell",.6,.45]],transition:[["chess-bell",0,.4,2.5]],hit:[["chess-capture",0,.5],[["crowd-ohhh"],.5,.3]],danger:[["chess-bell",0,.45,2.5]],power:[["magic",0,.4]]},
    racer:{win:HORN,transition:[["rocket-whoosh",0,.4]],intro:[["racer-rev",0,.35,6],["ship-pass-by",2.2,.5]],danger:[["ship-alarm",0,.2,1.9]]},
    brawl:{intro:[["chess-bell",.5,.45,2.5]],danger:[["crowd-gasp",0,.4]],win:[["chess-bell",0,.4,2.5],["crowd-victory",.4,.45]].concat(WIN)},
    ride:{transition:[["rocket-whoosh",0,.4]],danger:[["ship-alarm",0,.2,1.9]]},
    page:{intro:[["transition-magic",.2,.35]],danger:[["crowd-gasp",0,.35]],win:[["crowd-victory",.4,.45]].concat(WIN)},
    runback:{lose:[["powerdown",0,.45]],intro:[["tech-power-up",.2,.3]],danger:[["dragon-rumble",0,.35,3],["ship-alarm",.2,.2,1.9]],win:[["dragon-explosion",0,.5]].concat(WIN)},
    sort:{transition:[["transition-air",0,.4]],intro:[["ship-pass-by",.2,.35],["glitch-static",1.6,.3]],danger:[["powerdown",0,.35]],gotaway:[["glitch-warble",.3,.35]],lose:[["powerdown",0,.45]]},
    lawn:{intro:[["glitch-static",.2,.25]],transition:[["transition-air",0,.35]],danger:[["crowd-gasp",0,.35]],reward:[["tada",0,.25]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]],lose:[["powerdown",0,.4]]},
    court:{intro:[["drum-roll",.4,.35,2.4,3]],transition:[["ship-door",0,.35]],danger:[["crowd-gasp",0,.4]],caught:[["drum-roll",0,.45,3.4,4.07],["crowd-gasp",HIT+.1,.45]]},
    front:{intro:[["glitch-static",.3,.25],["ship-pass-by",1.2,.3]],transition:[["ship-door",0,.3]],danger:[["crowd-ohhh",0,.35]],reward:[["tada",0,.28]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]]},
    says:{intro:[["drum-roll",.2,.3,2.2,3],["crowd-ovation",2.2,.3]],transition:[["transition-fast",0,.3]],danger:[["crowd-ohhh",0,.4]],reward:[["tada",0,.28]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]]},
    bingo:{intro:[["crowd-ovation",.4,.3]],transition:[["transition-magic",0,.3]],win:[["crowd-victory",.3,.5],["win-firework",.6,.4]]},
    rent:{intro:[["ship-pass-by",.2,.3]],transition:[["transition-fast",0,.3]],danger:[["crowd-ohhh",0,.35]],reward:[["tada",0,.28]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]],lose:[["sad-trombone",.4,.35]]},
    goods:{intro:[["ship-door",.2,.3],["crumble",.9,.25]],transition:[["transition-air",0,.3]],danger:[["ship-door",0,.3]],reward:[["tada",0,.25]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]],lose:[["sad-trombone",.4,.35]]},
    pot:{intro:[["ship-door",.3,.3]],transition:[["transition-air",0,.3]],danger:[["crowd-gasp",0,.38]],reward:[["tada",0,.25]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]]},
    heist:{intro:[["glitch-warble",.3,.35]],transition:[["transition-air",0,.35]],danger:[["critical-alarm",0,.18,1.6]],reward:[["dragon-treasure",0,.25]]},
    rush:{intro:[["crowd-ovation",.4,.3]],transition:[["transition-fast",0,.3]],danger:[["crowd-ohhh",0,.35]],win:[["crowd-victory",.3,.5],["win-firework",.6,.4]]},
    chairs:{transition:[["transition-magic",0,.25]],danger:[["powerdown",0,.3]],lose:[["powerdown",0,.4]]},
    ladder:{transition:[["transition-stutter",0,.35]],lose:[["powerdown",0,.4]],intro:[["tech-text-glitch",.2,.35]]},
    capcity:{intro:[["drum-roll",.2,.3,2.2,3],["crowd-ovation",2.2,.3]],transition:[["transition-fast",0,.3]],danger:[["crowd-ohhh",0,.4]],reward:[["tada",0,.28]],win:[["party-cheer",.4,.5],["win-firework",.6,.4]]},
    taboo:{win:[["crowd-laugh-clap",.3,.9],["win-firework",.6,.4]],transition:[["transition-tech",0,.6]],intro:[["ship-comms",.2,.25],["laugh",1.6,.22]]},
    think:{transition:[["transition-air",0,.3]],intro:[["gong",.3,.35]],danger:[["gong",0,.4]],reward:[["tada",0,.28]],win:[["tada",.3,.4],["win-firework",.7,.35]]},
    rules:{transition:[["transition-air",0,.35]],intro:[["gong",.3,.4]],caught:[["drum-roll",0,.45,3.4,4.07]]},
    floor:{win:HORN,transition:[["transition-fast",0,.35]],danger:[["ship-alarm",0,.18,1.9]]}
  };
  const SRC=["sfx/sprite.mp3?v=2","sfx/extra.mp3?v=1","sfx/world.mp3?v=1","sfx/run.mp3?v=1"],bufs=[null,null,null,null],ONLY={3:["runback","brawl","page"]},late={};
  let asked=false,seq=0,game=null;
  function load(){
    if(asked||innerWidth<900)return;asked=true;const b=FX.bus();if(!b){asked=false;return}
    SRC.forEach((u,i)=>{if(u&&!bufs[i]&&!ONLY[i])new Promise(r=>setTimeout(r,i*2500)).then(()=>fetch(u)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>b.ctx.decodeAudioData(d)).then(x=>{bufs[i]=x}).catch(()=>{setTimeout(()=>{asked=false},20000)})});
  }
  /* the file only one game needs */
  function pull(i){
    if(bufs[i]||late[i]||!SRC[i]||!(ONLY[i]||[]).includes(game)||innerWidth<900)return;const b=FX.bus();if(!b)return;late[i]=1;
    fetch(SRC[i]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>b.ctx.decodeAudioData(d)).then(x=>{bufs[i]=x}).catch(()=>{setTimeout(()=>{late[i]=0},20000)});
  }
  function rec(name,o){
    const a=AT[name];o=o||{};if(!a||!FX.isOn())return false;const buf=bufs[a[2]||0];if(!buf){load();pull(a[2]);return false}
    const b=FX.bus();if(!b)return false;
    const c=b.ctx,t=c.currentTime+(o.delay||0),r=o.rate||1,from=o.from||0,len=Math.min(o.len||99,(a[1]-from)/r),fade=Math.min(.35,len*.3),v=o.vol==null?.6:o.vol;
    const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.playbackRate.value=r;
    g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+len-fade);g.gain.linearRampToValueAtTime(0,t+len);
    s.connect(g);g.connect(b.out);s.start(t,a[0]+from,len*r+.02);s.onended=()=>g.disconnect();return true;
  }
  let memeAt=0;const memeN={};
  function meme(l,o){const now=Date.now();o=o||{};if(now-memeAt<(o.gap||9)*1000)return false;const k=l.join(),i=memeN[k]==null?Math.random()*l.length|0:memeN[k];if(!rec(l[i%l.length],{vol:o.vol||.4,delay:o.delay}))return false;memeAt=now;memeN[k]=i+1;return true}
  /* A room's own sound for the score to play under a game, or null until it is here. */
  const AIR={home:["cockpit-loop",.45],agenda:["engine-hum-loop",.07],flaugin:["engine-hum-loop",.08],glitch:["rain-loop",.55],mafia:["storm-loop",.13],rules:["wind-loop",.11],chess:["wind-loop",.09],spades:["campfire-loop",.9]};
  function air(id,to){const q=AIR[id],a=q&&AT[q[0]],b=a&&bufs[a[2]];if(!b)return null;const s=to.context.createBufferSource(),g=to.context.createGain();s.buffer=b;s.loop=true;s.loopStart=a[0];s.loopEnd=a[0]+a[1];g.gain.value=q[1];s.connect(g);g.connect(to);s.start(0,a[0]+Math.random()*a[1]);return s}
  air.has=id=>!!(AIR[id]&&AT[AIR[id][0]]&&bufs[AT[AIR[id][0]][2]]);
  /* The end is mixed into the start, so the loop has no seam. */
  const loops={},going=new Set();
  document.addEventListener("visibilitychange",()=>{if(document.hidden)going.forEach(l=>l.vol(0))});
  function loop(name){
    const a=AT[name];if(!a||!FX.isOn())return null;const buf=bufs[a[2]||0];if(!buf){load();pull(a[2]);return null}
    const b=FX.bus();if(!b)return null;const c=b.ctx,R=buf.sampleRate;
    if(!loops[name]){const from=Math.round((a[0]+.5)*R),n=Math.round((a[1]-1)*R),x=Math.round(.8*R),d=buf.getChannelData(0),L=c.createBuffer(1,n-x,R),o=L.getChannelData(0);
      for(let i=0;i<n-x;i++){const k=i/x;o[i]=i<x?d[from+i]*Math.sqrt(k)+d[from+n-x+i]*Math.sqrt(1-k):d[from+i]}loops[name]=L}
    const s=c.createBufferSource(),g=c.createGain();s.buffer=loops[name];s.loop=true;g.gain.value=0;s.connect(g);g.connect(b.out);s.start();let live=true;
    const me={vol(v){if(live)g.gain.setTargetAtTime(v,c.currentTime,.12)},rate(r){if(live)s.playbackRate.setTargetAtTime(r,c.currentTime,.15)},stop(){if(!live)return;live=false;going.delete(me);g.gain.setTargetAtTime(0,c.currentTime,.12);s.stop(c.currentTime+.8)}};going.add(me);return me;
  }
  function scene(game,cue){
    if(!FX.isOn())return;load();const l=(SCENES[game]||{})[cue]||(cue==="win"&&game!=="home"?WIN:cue==="lose"&&game!=="home"?LOSE:null);if(!l)return;
    const me=cue==="hit"||cue==="reward"||cue==="power"?seq:++seq;
    l.forEach(([n,at,v,len,from])=>{const go=()=>Array.isArray(n)?meme(n,{vol:v}):FX.rec(n,{vol:v,len,from});if(at<.05)go();else setTimeout(()=>{if(me===seq&&!document.hidden)go()},at*1000)});
  }
  /* Small sounds a game swaps for a recording: a bell and a buzzer in the quiz games, HUD ticks for a clock. A tie stops the record anywhere. */
  const DING=["ding",{vol:.35}],BUZZ=["buzzer-wrong",{vol:.32}],BEEP=["tick-hi",{vol:.25}],TICK=["tick-lo",{vol:.3}];
  const SWAP={
    taboo:{accept:DING,buzzer:BUZZ,tick:BEEP},floor:{accept:DING,buzzer:BUZZ,tick:BEEP},rules:{accept:DING,buzzer:BUZZ},
    ladder:{tick:BEEP,reject:["hud-reject",{vol:.35}]},uno:{tick:BEEP,buzzer:["crowd-ohhh",{vol:.35}]},wave:{accept:["yippee",{vol:.35}]},
    agenda:{tick:TICK},escape:{tick:TICK,buzzer:["alarm-ring",{vol:.35}],accept:["hud-target-lock",{vol:.4}]},
    racer:{boing:["boing",{vol:.35,len:1.2}]},court:{tick:TICK,buzzer:BUZZ},front:{tick:BEEP,accept:DING,buzzer:BUZZ},aintme:{tick:TICK,accept:DING,buzzer:BUZZ},capcity:{tick:TICK,accept:DING,buzzer:BUZZ},think:{tick:TICK,accept:DING,buzzer:BUZZ},says:{tick:TICK,accept:DING,buzzer:BUZZ},rent:{tick:TICK,buzzer:BUZZ},goods:{tick:TICK,accept:DING,buzzer:BUZZ,boing:["boing",{vol:.25,len:1}]},pot:{tick:TICK,buzzer:BUZZ},lawn:{tick:TICK,buzzer:BUZZ},heist:{tick:BEEP,accept:["hud-target-lock",{vol:.35}]},rush:{tick:BEEP},chairs:{tick:TICK,accept:DING,buzzer:BUZZ},sort:{tick:BEEP,accept:["hud-target-lock",{vol:.4}],boing:["boing",{vol:.25,len:1}]},buckets:{boing:["boing",{vol:.3,len:1}]},runback:{boing:["boing",{vol:.25,len:.8}]}};
  /* What gets a joke instead, now and then: [sound bites, seconds between two]. */
  const JOKE={floor:{reject:[FAH]},taboo:{buzzer:[["fahhh","bruh","fahhh-original"],20]},escape:{reject:[["bruh","fahhh","metal-pipe"],25]},ladder:{lose:[["what-the-sigma","huh"]]}};
  const play=FX.play,setGame=FX.setGame;FX.setGame=id=>{game=id;setGame(id);if(ONLY[3].includes(id))pull(3)};
  FX.play=(n,a)=>{const j=innerWidth>=900&&(JOKE[game]||{})[n];if(j&&meme(j[0],{gap:j[1]}))return;const s=n==="tie"?["scratch",{vol:.5}]:(SWAP[game]||{})[n];if(s&&innerWidth>=900&&FX.rec(s[0],s[1]))return;play(n,a)};
  /* The trip's own moments: twists, surprises, cut-ins, votes, upgrades and the scenes between stops. {name: [recording, options, built-in sound when it isn't here]} */
  const MOMENT={lean:["ui-blip",{vol:.35},"pop"],lead:["crowd-ohhh",{vol:.35},"pop"],tie:["crowd-gasp",{vol:.35},"tie"],hurry:["critical-alarm",{vol:.16,len:1.6},"tick"],heart1:["suspense-riser",{vol:.22,len:2.4},"pop"],
    ship:["ship-pass-by",{vol:.3},"whoosh"],surprise:["ship-comms",{vol:.35},"swoosh"],turnout:["transition-magic",{vol:.35},"swoosh"],static:["glitch-static",{vol:.3,len:1.1},null],vote:["hud-data-scan",{vol:.28},"swoosh"],voted:["hud-target-lock",{vol:.4},"win"],
    upgrade:["tech-power-up",{vol:.4},"power"],level:["ui-chime",{vol:.35},"pop"],
    cruise:["ship-pass-by",{vol:.45}],rocks:["meteor-pass",{vol:.5}],chase:["rocket-whoosh",{vol:.45}],quarters:["ship-door",{vol:.4}],plot:["ship-computer",{vol:.32}],vault:["dragon-treasure",{vol:.4}],cat:["critical-alarm",{vol:.16,len:1.8}],suit:["tech-power-up",{vol:.4}],
    tight:["drum-roll",{vol:.35,len:2.6}],spin:["glitch-warble",{vol:.45}],huddle:["ship-door",{vol:.4}],patch:["tech-text-glitch",{vol:.35}],limp:["powerdown",{vol:.4}],home:["ship-land",{vol:.4,len:4.5}],stopover:["ship-land",{vol:.35,len:4}],photo:["party-cheer",{vol:.3,len:2.5}],footrace:["critical-alarm",{vol:.14,len:1.8}],gap:["transition-air",{vol:.5}],nine:["ship-door",{vol:.25,rate:.7}],blip:["glitch-warble",{vol:.35}],drill:["tech-power-up",{vol:.35}]};
  function moment(n){const m=MOMENT[n];if(!m){FX.play(n);return}if(innerWidth>=900&&FX.rec(m[0],m[1]))return;if(m[2])FX.play(m[2])}
  /* What a place sounds like when a level moves a game there: quiet, under everything else. */
  const PLACE={storm:["rain-loop",.4],haunt:["storm-loop",.1],snow:["wind-loop",.09],europa:["wind-loop",.09],dunes:["wind-loop",.1],cloud:["wind-loop",.07],crystal:["wind-loop",.05],volcano:["campfire-loop",.6],market:["campfire-loop",.35],harbor:["campfire-loop",.3],yard:["engine-hum-loop",.09],snowtrain:["engine-hum-loop",.11],academy:["engine-hum-loop",.06],dome:["cockpit-loop",.25],arcade:["cockpit-loop",.2],circuit:["cockpit-loop",.25]};
  let bed=null,bedOf="",want="";
  function place(id){want=id&&PLACE[id]?id:""}
  setInterval(()=>{const id=innerWidth>=900&&FX.isOn()&&!document.hidden?want:"";if(bed&&bedOf!==id){bed.stop();bed=null;bedOf=""}if(id&&!bed){bed=loop(PLACE[id][0]);if(bed){bedOf=id;bed.vol(PLACE[id][1])}}},900);
  Object.assign(FX,{moment,place,rec,air,meme,loop,scene,ready:()=>!!bufs[0],load,names:()=>Object.keys(AT),SCENES});
})();
