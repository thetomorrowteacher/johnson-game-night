/* Game Night sound effects, haptics, confetti and number count-ups.
   Every sound here is synthesized with Web Audio. The recorded ones for the big moments are in sfx.js. */
window.GN_FX=(function(){
  "use strict";
  const KEY="flaudjer:sfx";
  let on=true;try{const v=localStorage.getItem(KEY);if(v!==null)on=JSON.parse(v)}catch(e){}
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ctx=null,master=null,quiet=1;
  function ac(){
    if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();master=ctx.createGain();master.gain.value=0.55;master.connect(ctx.destination)}
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    return ctx;
  }
  function tone(freq,dur,o){
    o=o||{};const c=ac();if(!c)return;
    const t=c.currentTime+(o.delay||0);
    const osc=c.createOscillator(),g=c.createGain();
    osc.type=o.type||"sine";osc.frequency.setValueAtTime(freq,t);
    if(o.slide)osc.frequency.exponentialRampToValueAtTime(o.slide,t+dur);
    if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=freq*0.03;l.connect(lg);lg.connect(osc.frequency);l.start(t);l.stop(t+dur)}
    const v=(o.vol||0.3)*quiet;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.attack||0.008));
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+dur+0.05);
  }
  let noiseBuf=null;
  function noise(dur,o){
    o=o||{};const c=ac();if(!c)return;
    if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const t=c.currentTime+(o.delay||0);
    const src=c.createBufferSource();src.buffer=noiseBuf;
    const f=c.createBiquadFilter();f.type=o.ftype||"bandpass";f.frequency.setValueAtTime(o.filter||1500,t);f.Q.value=o.q||1;
    if(o.sweep)f.frequency.exponentialRampToValueAtTime(o.sweep,t+dur);
    const g=c.createGain();const v=(o.vol||0.2)*quiet;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.attack||0.01));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+dur+0.05);
  }
  const notes=(arr,o)=>arr.forEach(([f,d,at])=>tone(f,d,Object.assign({},o,{delay:(o&&o.delay||0)+at})));
  const S={
    tap:()=>tone(720,0.05,{type:"triangle",vol:0.1}),
    pop:()=>tone(420,0.08,{slide:980,vol:0.18,type:"sine"}),
    join:()=>notes([[523,0.1,0],[784,0.16,0.08],[1047,0.2,0.16]],{type:"triangle",vol:0.22}),
    flip:()=>{noise(0.16,{vol:0.22,filter:1800,sweep:6500,q:0.7});tone(300,0.08,{slide:600,vol:0.06})},
    deal:()=>{for(let i=0;i<6;i++)noise(0.06,{vol:0.16,filter:3200,q:1.5,delay:i*0.075})},
    whoosh:()=>noise(0.45,{vol:0.2,filter:350,sweep:3200,q:0.8}),
    tick:()=>tone(1250,0.035,{type:"square",vol:0.07}),
    buzzer:()=>{tone(130,0.7,{type:"sawtooth",vol:0.2});tone(138,0.7,{type:"sawtooth",vol:0.16})},
    vote:()=>tone(880,0.09,{type:"sine",vol:0.16,slide:1400}),
    drum:(len)=>{len=len||0.9;let t=0,gap=0.09;while(t<len){noise(0.05,{vol:0.13+0.12*(t/len),filter:1800,q:0.9,delay:t});t+=gap;gap=Math.max(0.03,gap*0.9)}noise(0.25,{vol:0.3,filter:900,q:0.6,delay:len})},
    win:()=>{notes([[523,0.14,0],[659,0.14,0.12],[784,0.14,0.24],[1047,0.5,0.36]],{type:"square",vol:0.12});notes([[262,0.5,0.36],[392,0.5,0.36]],{type:"triangle",vol:0.14})},
    lose:()=>notes([[392,0.32,0],[370,0.32,0.32],[349,0.32,0.64],[330,0.9,0.96]],{type:"sawtooth",vol:0.12,vib:6}),
    accept:()=>notes([[784,0.12,0],[1175,0.24,0.09]],{type:"triangle",vol:0.24}),
    reject:()=>tone(190,0.3,{type:"square",vol:0.14,slide:110}),
    solve:()=>notes([[1047,0.1,0],[1319,0.1,0.07],[1568,0.1,0.14],[2093,0.3,0.21]],{type:"sine",vol:0.18}),
    tie:()=>{tone(260,0.18,{slide:560,vol:0.2});tone(560,0.22,{slide:240,vol:0.2,delay:0.18})},
    swoosh:()=>noise(0.25,{vol:0.12,filter:2400,sweep:600,q:0.6}),
    /* on the court */
    shoot:()=>{noise(0.18,{vol:0.1,filter:900,sweep:2600,q:0.8});tone(210,0.07,{slide:320,vol:0.08})},
    swish:()=>{noise(0.32,{vol:0.3,filter:5200,sweep:1500,q:0.9});noise(0.12,{vol:0.14,filter:2400,q:0.7,delay:0.09});notes([[1319,0.16,0.05],[1976,0.3,0.12]],{type:"sine",vol:0.09})},
    rim:()=>notes([[415,0.4,0],[1130,0.3,0],[1890,0.16,0]],{type:"triangle",vol:0.13,attack:0.002}),
    board:()=>{tone(150,0.16,{slide:90,vol:0.3,type:"triangle",attack:0.002});noise(0.06,{vol:0.2,filter:1200,q:2})},
    dribble:()=>{tone(120,0.14,{slide:62,vol:0.34,attack:0.002});noise(0.04,{vol:0.1,filter:800,q:1})},
    green:()=>{tone(880,0.5,{vol:0.22,type:"square"});tone(1320,0.5,{vol:0.12});noise(0.9,{vol:0.22,filter:200,sweep:2600,q:0.9})},
    /* on the run */
    hop:()=>tone(300,0.16,{slide:640,vol:0.13,type:"triangle"}),
    stomp:()=>{tone(240,0.12,{slide:90,vol:0.3,type:"square"});tone(520,0.12,{slide:880,vol:0.12,delay:0.06})},
    crunch:()=>{noise(0.16,{vol:0.3,filter:1500,sweep:400,q:1.4});tone(170,0.16,{slide:70,vol:0.24,type:"square"})},
    record:()=>notes([[988,0.06,0],[1480,0.14,0.05]],{type:"triangle",vol:0.13}),
    boing:()=>{tone(180,0.42,{slide:900,vol:0.24,vib:18});tone(90,0.12,{vol:0.2})},
    ouch:()=>{tone(520,0.3,{slide:130,vol:0.2,type:"sawtooth"});noise(0.12,{vol:0.16,filter:900})},
    popb:()=>{noise(0.07,{vol:0.3,filter:2600,q:0.8});tone(700,0.14,{slide:1500,vol:0.16})},
    slam:()=>{tone(110,0.4,{slide:34,vol:0.5});noise(0.3,{vol:0.3,filter:500,sweep:120,q:0.8})},
    zap:()=>{tone(420,0.2,{slide:1250,vol:0.11,type:"sawtooth"});noise(0.12,{vol:0.08,filter:4200})},
    thud:()=>tone(130,0.18,{slide:60,vol:0.3,type:"triangle"}),
    whistle:()=>{tone(2350,0.3,{vol:0.09,vib:34});tone(2480,0.3,{vol:0.06,vib:31})}
  };
  /* Some games answer in their own voice: a pulse and heavy locks where nobody can be trusted, chip sounds inside the console. */
  const heart=v=>{tone(66,0.16,{slide:38,vol:v});tone(58,0.18,{slide:34,vol:v*0.7,delay:0.17})};
  const clunk=(f,v)=>{noise(0.05,{vol:v,filter:f,q:5});tone(f/5,0.14,{slide:f/9,vol:v*0.8,type:"triangle"})};
  const chip=(a,o)=>notes(a,Object.assign({type:"square",vol:0.09},o));
  const LOOK={
    dark:{tick:()=>heart(0.5),vote:()=>{clunk(900,0.3);clunk(500,0.26)},pop:()=>clunk(700,0.22),join:()=>{noise(0.3,{vol:0.14,filter:600,sweep:2400,q:2});notes([[294,0.12,0.1],[440,0.22,0.2]],{type:"triangle",vol:0.16})},
      flip:()=>{tone(1400,0.05,{type:"square",vol:0.05});tone(900,0.3,{slide:2100,vol:0.05,delay:0.05});noise(0.12,{vol:0.1,filter:3000,q:2,delay:0.3})},
      deal:()=>{for(let i=0;i<4;i++)setTimeout(()=>clunk(600+i*70,0.16),i*110)},whoosh:()=>{noise(0.7,{vol:0.2,filter:240,sweep:1400,q:1.4});tone(70,0.7,{slide:46,vol:0.2})},
      buzzer:()=>{for(let i=0;i<3;i++){tone(780,0.2,{type:"sawtooth",slide:560,vol:0.12,delay:i*0.26})}},reject:()=>{tone(150,0.35,{type:"sawtooth",vol:0.14,slide:70});noise(0.2,{vol:0.12,filter:1200,q:3})},
      lose:()=>{tone(220,1.4,{type:"sawtooth",slide:80,vol:0.13,vib:5});heart(0.4)}},
    chip:{tap:()=>chip([[880,0.03,0]],{vol:0.06}),pop:()=>chip([[523,0.04,0],[784,0.05,0.04]]),join:()=>chip([[392,0.06,0],[523,0.06,0.07],[784,0.12,0.14]]),vote:()=>chip([[988,0.05,0],[1319,0.12,0.06]]),
      accept:()=>chip([[659,0.05,0],[988,0.12,0.05]]),reject:()=>chip([[196,0.1,0],[147,0.18,0.1]]),solve:()=>chip([[523,0.06,0],[659,0.06,0.06],[784,0.06,0.12],[1047,0.2,0.18]]),flip:()=>chip([[330,0.03,0],[494,0.04,0.03]]),
      deal:()=>chip([0,1,2,3,4,5].map(i=>[330+i*55,0.03,i*0.06])),whoosh:()=>{tone(160,0.35,{type:"square",slide:1300,vol:0.07})},swoosh:()=>{tone(900,0.25,{type:"square",slide:220,vol:0.06})},
      win:()=>chip([[523,0.09,0],[659,0.09,0.09],[784,0.09,0.18],[1047,0.09,0.27],[1319,0.3,0.36]]),lose:()=>chip([[494,0.12,0],[440,0.12,0.13],[392,0.12,0.26],[262,0.4,0.39]]),tick:()=>chip([[1568,0.025,0]],{vol:0.05})}
  };
  const LOOKS={flaugin:"dark",glitch:"dark",mafia:"dark",chess:"chip",uno:"chip",ladder:"chip"};
  let look=null,route=null;
  function play(name,arg){if(!on||!S[name])return;if(route&&route(name))return;try{(look&&look[name]||S[name])(arg)}catch(e){}}
  /* what you feel doesn't depend on whether the sounds are on. haptics.js asks when the last one was */
  let buzzed=-1e9;function vibrate(p){try{if(navigator.vibrate){buzzed=performance.now();navigator.vibrate(p)}}catch(e){}}

  /* confetti in the family colors */
  let cv=null,parts=[],raf=0;
  function confetti(amount){
    if(reduce)return;
    if(!cv){cv=document.createElement("canvas");cv.className="confetti";document.body.appendChild(cv)}
    const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;
    const cols=["#c8211a","#f6c21c","#2f9a2b","#fffaee","#3fb02f"];
    const n=amount||160;
    for(let i=0;i<n;i++)parts.push({x:innerWidth*(0.15+Math.random()*0.7),y:innerHeight*0.35,vx:(Math.random()-0.5)*14,vy:-Math.random()*16-6,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-0.5)*0.4,c:cols[i%cols.length],life:0});
    cancelAnimationFrame(raf);
    const g=cv.getContext("2d");
    (function step(){
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,innerWidth,innerHeight);
      parts.forEach(p=>{p.life++;p.vy+=0.45;p.vx*=0.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
        g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.globalAlpha=Math.max(0,1-p.life/160);g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()});
      parts=parts.filter(p=>p.y<innerHeight+40&&p.life<170);
      if(parts.length)raf=requestAnimationFrame(step);else g.clearRect(0,0,innerWidth,innerHeight);
    })();
  }
  function countUp(el,from,to,ms){
    if(reduce||from===to){el.textContent=String(to);return}
    const t0=performance.now();ms=ms||900;
    (function f(t){const k=Math.min(1,(t-t0)/ms);const e=1-Math.pow(1-k,3);el.textContent=String(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(f)})(t0);
  }
  return {
    play,tone,vibrate,buzzedAt:()=>buzzed,confetti,countUp,reduce,
    unlock(){ac()},
    /* where sfx.js plugs in its recordings */
    bus(){const c=ac();return c?{ctx:c,out:master}:null},
    /* setGame: which game's sounds to use. setRoute: lets the page hand a sound to the score instead (return true when it did). */
    setGame(id){look=LOOK[LOOKS[id]]||null},setRoute(f){route=f},
    isOn(){return on},
    setOn(v){on=!!v;try{localStorage.setItem(KEY,JSON.stringify(on))}catch(e){}},
    setQuiet(q){quiet=q}
  };
})();

/* Announcer: the PFLX voice (Kenney Voiceover Pack #1, CC0), same clips as X-Live and Battle Arena.
   Female is the default, like the Arena; the host can switch to male or off. Plays on the TV only. */
window.GN_ANN=(function(){
  "use strict";
  const KEY="flaudjer:voice";
  let voice="female";try{const v=JSON.parse(localStorage.getItem(KEY));if(v==="male"||v==="off"||v==="female")voice=v}catch(e){}
  const cache={};let queue=[],busy=false,onDuck=null;const lastAt={};
  const LINES={
    win:["mission_completed","objective_achieved","you_win","congratulations"],
    lose:["mission_failed","game_over","you_lose"],
    tie:["its_a_tie"],hurry:["hurry_up"],timeout:["time_over"],
    correct:["correct"],wrong:["wrong"],solved:["objective_achieved"],first:["new_highscore"],
    agenda:["congratulations"],power:["power_up"],level:["level_up"]
  };
  function src(name){return "announcer/"+voice+"/"+name+".mp3"}
  function clip(name){const k=voice+"/"+name;if(!cache[k]){const a=new Audio(src(name));a.preload="auto";cache[k]=a}return cache[k]}
  function next(){
    if(busy||!queue.length)return;
    const n=queue.shift();const a=clip(n).cloneNode();a.volume=1;busy=true;
    if(onDuck)onDuck(true);
    const done=()=>{busy=false;if(!queue.length&&onDuck)onDuck(false);setTimeout(next,40)};
    a.onended=done;a.onerror=done;a.play().catch(done);
  }
  function enabled(){return voice!=="off"&&(!window.GN_FX||window.GN_FX.isOn())}
  function say(){if(!enabled())return;for(const n of arguments)queue.push(n);next()}
  function line(key,o){
    o=o||{};if(!enabled())return;
    const now=Date.now();if(o.throttle&&now-(lastAt[key]||0)<o.throttle)return;lastAt[key]=now;
    const list=LINES[key];if(!list)return;say(list[Math.floor(Math.random()*list.length)]);
  }
  function round(n){if(n>=1&&n<=10)say("round",String(n));else say("round")}
  function readySetGo(){say("ready","set","go")}
  function count(n){if(n>=1&&n<=10)say(String(n))}
  function preload(){["round","ready","set","go","1","2","3","hurry_up","time_over","its_a_tie","mission_completed","mission_failed","correct","wrong"].forEach(clip)}
  return {say,line,round,readySetGo,count,preload,
    voice(){return voice},
    setVoice(v){voice=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}if(v!=="off")setTimeout(()=>say("ready"),50)},
    setDuck(fn){onDuck=fn},
    clear(){queue=[]}};
})();
