/* Boss battles: the eight fights in the season's story. They run on the mini game engine (side.js) as hidden games with ids "boss-…",
   so phones, skipping, computer players and "it always resolves" work the same way there and here.

     GN_BOSS.play({id, title, sub, level, road}) -> promise of {id, name, won, skipped, stars, best:[pid], rows:{pid:points}, rounds:{won,of,left}}
        won is null and skipped true when somebody skipped it or nobody is on a phone. Without level a boss remembers its own (1 to 10).
     GN_BOSS.has(id)   is it built        GN_BOSS.playing()   true while one is on        GN_BOSS.list()   [{id,name,say}]
     GN_BOSS.open()    the ones the story has reached        GN_BOSS.rematch()   the family picks one of those, from the lobby

   A boss is an entry in B: {name, sub, say: what to do in one line, bg, bed: music (or a function that says so, asked again before every round) or null for silence, start: its first level, art(): the picture on the title card,
     n: rounds, names: [[title, what's new]], play(S, i): start round i, tick(S), tap(S,p,m), cpu(S,p), and out: {won, lost} the last line}.
   play ends its round with S.x.over(ok, line). S is described at `stage` in side.js. Between rounds nobody has to press anything.
   Every fight has three chances (LIVES). A lost round costs one and is played again, one level easier. All rounds cleared: won. No chances left: lost.
   Rules that stay: the Chair is only ever seen from behind or from the side and is never hit. The Quiet can't be beaten, only held off or sung to sleep.
   Phone pads of their own ("boss" pads, see `pad`): slide, tap and wires. */
window.GN_BOSS=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd=n=>Math.floor(Math.random()*n),between=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),plus=(o,k,n)=>{o[k]=(o[k]||0)+(n==null?1:n)};
const half=S=>Math.ceil(S.pl.length/2);
const semi=(n,b)=>(b||293.66)*Math.pow(2,n/12);
const PENTA=[0,3,5,7,10,12,15,17];
const lines=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const html=(S,c,h)=>{const e=S.mk("div",c);e.innerHTML=h;return e};
/* a sound that goes on until it is told otherwise */
function drone(type,cut){
  const F=window.GN_FX,b=F&&F.isOn()&&F.bus&&F.bus();if(!b)return {f(){},v(){},stop(){}};
  const c=b.ctx,o=c.createOscillator(),l=c.createBiquadFilter(),g=c.createGain();o.type=type;l.type="lowpass";l.frequency.value=cut||900;g.gain.value=0;o.connect(l);l.connect(g);g.connect(b.out);o.start();let on=true;
  return {f(x){if(on)o.frequency.setTargetAtTime(x,c.currentTime,.05)},v(x){if(on)g.gain.setTargetAtTime(x,c.currentTime,.1)},stop(){if(!on)return;on=false;g.gain.setTargetAtTime(0,c.currentTime,.08);o.stop(c.currentTime+.6)}};
}
/* runs f every frame until the fight is over */
function frames(S,f){let id=0,on=true;const go=()=>{if(!on)return;try{f()}catch(e){on=false;console.error("boss",e);return}id=requestAnimationFrame(go)};id=requestAnimationFrame(go);S.x.stops.push(()=>{on=false;cancelAnimationFrame(id)})}
const clock=(S,left)=>{const s=Math.max(0,Math.ceil(left));if(S.clock.textContent!==String(s)){S.clock.textContent=s;S.clock.classList.toggle("low",s<=5);if(s<=5&&s>0)S.snd("tick-hi",{vol:.2},"tick")}};

/* ---------- the family, up close ----------
   Between rounds somebody from the crew fills the screen, with a thin line and the words under it, like the story's decisions. Dot's close ups and medium shots: saga-shots.js knows which drawing fits which mood. */
let last="";
function shot(S,mood,title,sub,eyebrow){
  const X=S.x,C=window.GN_SAGA_SHOTS;hideShot(S);let l=C?S.pl.filter(p=>C.has(p.av)).map(p=>p.av):[];if(C&&(!l.length||mood!=="smile"&&Math.random()<.12))l=["sahab"];
  const f=l.filter(a=>a!==last),who=last=S.pick(f.length?f:l),pic=who&&C.pick(who,mood),im=S.mk("img");im.alt="";if(pic)im.src=C.src(pic);
  const e=X.shot=S.mk("div","bx-shot "+mood+(X.side=!X.side?" r":"")+(pic&&pic.endsWith("!")?" fill":"")),w=S.mk("div","bx-words");w.setAttribute("aria-live","polite");if(eyebrow)w.append(S.mk("p","eyebrow",eyebrow));w.append(S.mk("h2","",title));if(sub)w.append(S.mk("p","",sub));e.append(im,w);X.root.append(e);X.root.classList.add("bx-talk");
}
const hideShot=S=>{const X=S.x;if(X.shot)X.shot.remove();X.shot=null;X.root.classList.remove("bx-talk")};

/* ---------- rounds and chances, the same for every boss ---------- */
const LIVES=3;
/* what the music listens to: rounds won in this fight (the Chair's song grows with them), a round is on (the howl has to be heard), nobody is making a sound */
let turned=0,fighting=false,silent=false;
const leftSay=n=>n===1?"Last chance.":n+" chances left.";
function begin(S,b){
  const X=S.x;turned=0;fighting=silent=false;X.b=b;X.i=0;X.won=0;X.lives=LIVES;X.again=false;X.rows={};X.stops=[];X.live=false;X.stop=()=>X.stops.splice(0).forEach(f=>f());
  X.root=S.box.closest(".mg");X.field=S.mk("div","bx-field");S.box.append(X.field);X.hearts=S.mk("div","bx-lives");for(let i=0;i<LIVES;i++)X.hearts.append(S.mk("i","","♥"));const skip=S.mk("button","bx-skip","Skip");skip.type="button";skip.onclick=()=>G().stop();X.root.querySelector(".mini-top").append(X.hearts,skip);
  const hearts=()=>{[...X.hearts.children].forEach((h,i)=>h.classList.toggle("gone",i>=X.lives));X.hearts.setAttribute("aria-label",leftSay(X.lives))};hearts();
  if(b.setup)b.setup(S);
  X.label=()=>"Round "+Math.min(X.i+1,b.n)+" of "+b.n;
  X.next=()=>{
    if(X.i>=b.n||!X.lives)return finale(S);
    turned=X.i;
    if(typeof b.bed==="function")S.music();
    const [t,x]=b.names[X.i],say=X.again?leftSay(X.lives)+" "+x:x;S.clock.textContent="";S.clear();S.meter(X.i/b.n,X.label());shot(S,X.again?"think":X.i===b.n-1?"sure":"think",t,say,X.label()+(X.again?", again":""));S.pad({t:"word",big:t,sub:say,key:"n"+X.i+"."+X.lives});S.snd("impact",{vol:.4},"slam");
    S.after(reduce?3000:2400+say.length*36,()=>{hideShot(S);X.t=S.t;X.live=true;b.play(S,X.i);if(typeof b.bed==="function"){fighting=true;S.music()}});
  };
  X.over=(ok,line)=>{
    if(!X.live)return;X.live=fighting=silent=false;X.again=!ok;if(ok){X.won++;X.i++}else{X.lives--;hearts();const M=window.GN_MINI._;if(M)M.L=Math.max(1,M.L-1)}
    if(b.calm)b.calm(S,ok);S.clock.textContent="";S.meter(X.won/b.n,X.won+" of "+b.n+" rounds won");
    const t=ok?S.pick(["Round to us!","That's one!","Held it!"]):X.lives?"That cost us a chance":"That was the last one";S.snd(ok?"hud-target-lock":"powerdown",{vol:.4},ok?"accept":"reject");S.pad({t:"word",big:t,sub:line||"",key:"o"+X.i+"."+X.lives});
    S.after(500,()=>shot(S,ok?"smile":"shock",t,line||""));S.after(3700,X.next);
  };
  X.next();
}
function finale(S){
  const X=S.x,b=X.b,won=X.won>=b.n,rows=X.rows,hum=S.hum.filter(p=>rows[p.pid]>0),top=Math.max(0,...hum.map(p=>rows[p.pid])),best=top?hum.filter(p=>rows[p.pid]===top).slice(0,3):[],line=won?b.out.won:b.out.lost;
  X.live=false;X.stop();S.big("");if(b.end)b.end(S,won);X.root.classList.add("bx-over",won?"won":"lost");hideShot(S);S.clock.textContent="";S.clear();
  const e=S.mk("div","mini-end "+(won?"won":"lost")),cast=S.mk("div","mini-endcast");
  (best.length?best:S.shuffle(S.hum).slice(0,3)).forEach((p,i)=>{const f=S.mk("figure");f.style.setProperty("--i",i);f.append(S.AV.el(p.av,won?S.pick(["win","surge","leap"]):"point","xl full",p.name),S.mk("figcaption","",p.name));cast.append(f)});
  e.append(cast,S.mk("h2","mini-title",won?b.out.w||"We did it!":b.out.l||"Not tonight"),S.mk("p","mini-sub",line));if(best.length)e.append(S.mk("p","mini-best",lines(best.map(p=>p.name))+" led the way"));
  X.root.append(e);
  if(won){S.snd("crowd-victory",{vol:.35},"win");if(window.GN_FX&&!b.soft)GN_FX.confetti(140)}else S.snd("crowd-ohhh",{vol:.3},"lose");
  const pay=p=>(won?2:0)+(best.includes(p)?1:0),trip=window.GN_TOUR&&GN_TOUR.on();S.hum.forEach(p=>{if(pay(p))S.give(p.pid,pay(p))});
  S.pad({t:"end",won,line},Object.fromEntries(S.hum.map(p=>[p.pid,{t:"end",won,line,pts:trip?pay(p):0}])));
  X.done={won:X.won,of:b.n,left:X.lives};
  if(window.GN_SAVE)GN_SAVE.patch("side",x=>{const l=x.lv=x.lv||{},k="boss-"+b.id,q=l[k]=l[k]||{l:S.L,n:0,w:0};q.n++;if(won)q.w++;q.l=clamp(S.L+(won?1:-1),1,10)});
  S.finish({won,rows,line,wait:reduce?3600:6000});
}

/* ---------- the pictures ---------- */
/* The Quiet: a tall soft shape with folded hands and nothing where a face would be. */
let copies=0;
const QUIET=()=>{const id="bq"+(++copies);return '<svg viewBox="0 0 200 420" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6f2"/><stop offset=".5" stop-color="#a9a4c0"/><stop offset="1" stop-color="#57506e"/></linearGradient></defs><path d="M100 8C64 8 54 42 58 78C28 96 14 150 14 230L6 414H194L186 230C186 150 172 96 142 78C146 42 136 8 100 8Z" fill="url(#'+id+')" stroke="#15130e" stroke-width="5" stroke-linejoin="round"/><path d="M58 78Q100 108 142 78" fill="none" stroke="#6d6788" stroke-width="5"/><path d="M66 240Q100 264 134 240L128 268Q100 284 72 268Z" fill="#dcd8ea" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/><path d="M46 150Q40 236 72 254M154 150Q160 236 128 254M60 300L52 410M100 306V410M140 300L148 410" fill="none" stroke="#6d6788" stroke-width="5" stroke-linecap="round"/></svg>'};
const HORN='<svg viewBox="0 0 400 400" aria-hidden="true"><g class="bx-rings" fill="none" stroke-linecap="round">'+[190,160,130,100].map((r,i)=>'<path d="'+Array.from({length:49},(_,k)=>{const a=k/48*Math.PI*2,q=r+Math.sin(a*(7+i*2))*(9-i);return (k?"L":"M")+(200+Math.cos(a)*q).toFixed(1)+" "+(200+Math.sin(a)*q).toFixed(1)}).join("")+'Z" stroke="'+["#ff5a4d","#ff8a3c","#ffc62e","#fff8e6"][i]+'" stroke-width="'+(16-i*2)+'"/>').join("")+'</g><circle cx="200" cy="200" r="78" fill="#15130e" stroke="#ff5a4d" stroke-width="10"/><path d="M146 196Q200 150 254 196Q240 254 200 254T146 196Z" fill="#5a0f14"/><path d="M152 194L168 212L184 186L200 208L216 186L232 212L248 194" fill="none" stroke="#fff8e6" stroke-width="8" stroke-linejoin="round"/></svg>';
/* A Yes Man: hat, collar, coat. The face is just the color of the wall. */
const COAT='<svg viewBox="0 0 120 230" aria-hidden="true"><path d="M60 62Q26 66 20 110L10 226H110L100 110Q94 66 60 62Z" fill="#8d8f98" stroke="#15130e" stroke-width="5" stroke-linejoin="round"/><path d="M60 64L38 100L60 118L82 100Z" fill="#c9cbd2" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/><path d="M60 118V224" stroke="#15130e" stroke-width="4"/><circle cx="68" cy="146" r="4" fill="#15130e"/><circle cx="68" cy="178" r="4" fill="#15130e"/><g class="nod"><ellipse cx="60" cy="46" rx="23" ry="27" fill="#c9cbd2" stroke="#15130e" stroke-width="4"/><path d="M18 34Q60 22 102 34Q100 42 60 40T18 34Z" fill="#5c5e68" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/><path d="M36 31Q36 6 60 6T84 31Q60 24 36 31Z" fill="#6d6f79" stroke="#15130e" stroke-width="4" stroke-linejoin="round"/></g></svg>';
/* The same chair as in the story (saga.js), from behind. */
const CHAIR='<svg viewBox="0 0 300 360" aria-hidden="true"><path d="M58 360V150Q50 20 150 14Q250 20 242 150V360Z" fill="#23131f"/><path d="M74 360V152Q70 36 150 30Q230 36 226 152V360Z" fill="#3a1d33"/><g fill="#23131f">'+[[110,90],[150,80],[190,90],[96,140],[132,134],[168,134],[204,140],[110,190],[150,186],[190,190],[132,240],[168,240]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5"/>').join("")+'</g><path d="M22 226h52v134H22zM226 226h52v134h-52z" fill="#2b1626"/><path d="M16 214q0-14 14-14h38q12 0 12 14v18H16z" fill="#4a2541"/><path d="M220 232v-18q0-14 12-14h38q14 0 14 14v18z" fill="#4a2541"/><path d="M222 206q-2-18 14-20l34 2q14 2 14 14l-2 8h-14l-2 8h-12l-2 6h-12l-4-6h-12z" fill="#f6f1e6"/><circle cx="262" cy="200" r="5.5" fill="#ffc62e"/></svg>';
const HOUSE='<svg viewBox="0 0 400 360" aria-hidden="true"><path d="M30 180L200 30L370 180V350H30Z" fill="#6a3f58" stroke="#15130e" stroke-width="7" stroke-linejoin="round"/><path d="M10 190L200 18L390 190" fill="none" stroke="#2c1626" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><g fill="#ffcf5c" stroke="#15130e" stroke-width="6"><path d="M80 190h60v54H80zM260 190h60v54h-60zM172 96h56v52h-56z"/></g><path d="M158 350V240q0-22 42-22t42 22v110z" fill="#2c1626" stroke="#15130e" stroke-width="6"/><circle cx="224" cy="292" r="6" fill="#ffc62e"/><path d="M104 262h40v88h-40zM270 262h36v88h-36z" fill="#2c1626" opacity=".55"/></svg>';
const WALL='<svg viewBox="0 0 400 320" aria-hidden="true"><rect x="10" y="10" width="380" height="300" rx="14" fill="#2b2e38" stroke="#15130e" stroke-width="8"/>'+Array.from({length:20},(_,i)=>'<circle cx="'+(58+i%5*71)+'" cy="'+(58+(i/5|0)*68)+'" r="15" fill="#0b0c12" stroke="#8d8f98" stroke-width="5"/>').join("")+'<g fill="none" stroke-width="11" stroke-linecap="round"><path d="M58 58C90 200 180 20 200 194" stroke="#ff5a4d"/><path d="M129 58C150 170 300 90 342 262" stroke="#43e0ff"/><path d="M271 58C230 150 90 130 58 262" stroke="#ffc62e"/><path d="M342 58C380 180 240 160 271 262" stroke="#54e0a0"/></g></svg>';
const STORM='<svg viewBox="0 0 600 260" aria-hidden="true"><g stroke="#15130e" stroke-width="7" stroke-linejoin="round"><path d="M60 180Q0 176 14 126Q26 84 80 92Q92 30 164 40Q210 4 262 40Q318 2 366 40Q440 18 466 80Q536 66 566 116Q594 172 530 184Z" fill="#4b4468"/><path d="M130 190Q100 150 150 130Q190 94 238 124Q290 92 330 126Q392 104 420 146Q460 176 420 192Z" fill="#6e6591"/></g><path d="M236 186L206 236H236L220 258M366 188L340 224H366L354 252" fill="none" stroke="#ffc62e" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/></svg>';

/* ---------- 1. The Feedback ----------
   A howl as big as a house. Everybody has one note on a slider. Get into its band together and hold: it moves, and gets smaller. */
const B={};
B.feedback={name:"The Feedback",sub:"A howl as big as a house. And it's inside the signal with us.",say:"Slide your note into the howl's band. Everybody holds it there together.",bg:"storm",bed:()=>["loud",fighting?"quiet":"main"],suite:"loud",start:2,art:()=>HORN,n:3,
  names:[["Find its note","Slide up and down until your face is in the band. Then hold."],["It moves","The band drifts now. Follow it together."],["It jumps","Hold it, lose it, find it again. Listen to each other."]],
  out:{w:"It's just a hum now",l:"Cover your ears!",won:"A howl is only one note that never got an answer. We answered.",lost:"It's still howling. But it knows our note now."},
  setup(S){const X=S.x;X.v={};X.off={};X.band=.5;X.horn=html(S,"bx-horn",HORN);X.bandEl=S.mk("div","bx-band");X.bandEl.append(S.mk("b","","Match this"));X.cv={};const row=S.mk("div","bx-notes");
    S.pl.slice(0,14).forEach((p,i)=>{const n=S.mk("div","bx-note");n.append(S.AV.el(p.av,"idle","",p.name),S.mk("i"));row.append(n);X.cv[p.pid]=n});row.style.setProperty("--n",Math.min(14,S.pl.length));row.classList.toggle("many",S.pl.length>7);X.field.append(X.horn,X.bandEl,row);
    X.howl=drone("sawtooth",700);X.us=drone("triangle",1400);X.stops.push(()=>{X.howl.stop();X.us.stop()})},
  play(S,i){const X=S.x;X.hold=0;X.got=0;X.goal=i?3:2;X.base=.5;X.tol=S.lv(.13,.075);X.secs=S.lv(46,40);S.pl.forEach(p=>{X.v[p.pid]=.5;X.off[p.pid]=[between(-.12,.12),S.L>=4&&i&&Math.random()<.4?-1:1]});this.move(S);S.pad({t:"boss",x:"slide",q:"Your note. Slide until your face is in the band.",key:"f"+i})},
  move(S){const X=S.x;let n;do n=between(.2,.8);while(Math.abs(n-X.base)<.22);X.base=n;X.at=S.t;X.root.classList.remove("bx-jump");void X.root.offsetWidth;X.root.classList.add("bx-jump")},
  pitch(X,id){const [o,d]=X.off[id]||[0,1];return clamp((X.v[id]-.5)*1.3*d+.5+o,0,1)},
  tap(S,p,m){const v=Number(m.v);if(S.x.live&&v>=0&&v<=1)S.x.v[p.pid]=v},
  cpu(S,p){const X=S.x;if(!X.live)return null;const [o,d]=X.off[p.pid],want=(X.band-.5-o)/1.3*d+.5;return {v:clamp(X.v[p.pid]+(want-X.v[p.pid])*.3+between(-.03,.03),0,1)}},
  tick(S){const X=S.x;if(!X.live)return;const t=S.t-X.at,i=X.i;X.band=clamp(X.base+(i?Math.sin(t*S.lv(.5,.95))*S.lv(.05,.12):0),.1,.9);
    if(i===2&&t>S.lv(9,6.5))this.move(S);
    let n=0,sum=0;S.pl.forEach(p=>{const y=this.pitch(X,p.pid),ok=Math.abs(y-X.band)<=X.tol;sum+=y;if(ok){n++;plus(X.rows,p.pid,.1)}const e=X.cv[p.pid];if(e){e.style.top=(1-y)*100+"%";e.classList.toggle("ok",ok)}S.mark(p.pid,ok?"in":"",ok?"in it":y<X.band?"go up":"go down")});
    const need=S.pl.length<4?S.pl.length:Math.ceil(S.pl.length*.75),all=n>=need;X.hold=clamp(X.hold+(all?.1/S.lv(2.6,4):-.03),0,1);
    X.bandEl.style.top=(1-X.band)*100+"%";X.bandEl.style.height=X.tol*200+"%";X.bandEl.classList.toggle("ok",all);X.field.style.setProperty("--p",clamp(1-(X.won+(X.got+X.hold)/X.goal)*.3,.2,1).toFixed(3));
    X.howl.f(semi(X.band*24-12,110));X.howl.v(all?.02:.045);X.us.f(semi(sum/S.pl.length*24-12,220));X.us.v(all?.09:.045);
    S.meter((X.got+X.hold)/X.goal,all?"Hold it!":n+" of "+need+" in the band");
    if(X.hold>=1){X.hold=0;X.got++;S.snd("ding",{vol:.4},"accept");[0,4,7,12].forEach((k,j)=>S.tone(semi(X.band*24-12+k,220),.7,{delay:j*.07,vol:.12}));if(X.got>=X.goal)return X.over(true,"It shrank.");this.move(S)}
    const left=X.secs-(S.t-X.t);clock(S,left);if(left<=0)X.over(false,"We never all held it long enough.")},
  calm(S){S.x.howl.v(0);S.x.us.v(0)}};

/* ---------- 2. The Long Hallway ----------
   The Quiet walks whenever nobody makes a sound. One phone has the sound and passes it on before it fades. */
B.hallway={name:"The Long Hallway",sub:"The Quiet is at the other end. It only walks when it's quiet.",say:"When your phone has the sound, pass it on before it fades. Any silence, and it walks.",bg:null,bed:()=>silent?null:["lull","main"],suite:"lull",start:2,art:QUIET,n:3,soft:true,
  names:[["Keep it going","Pass the sound to somebody. Don't let it stop."],["The lights go out","The TV won't say who has it. Watch your own phone."],["Two at once","Two sounds in the room. Neither one can stop."]],
  out:{w:"The lights came back on",l:"So quiet…",won:"It isn't beaten. It just stopped walking, and nodded, and waited.",lost:"It walked right past us. For a second, nobody could remember any songs."},
  setup(S){const X=S.x;X.root.classList.add("bx-hall");const h=S.mk("div","bx-corr");for(let i=0;i<6;i++){const d=S.mk("i");d.style.setProperty("--k",i);h.append(d)}X.q=html(S,"bx-quiet",QUIET());X.say=S.mk("p","bx-say","");X.hold=S.mk("div","bx-holds");X.field.append(h,X.q,X.hold,X.say);X.d=100},
  play(S,i){const X=S.x;X.d=100;X.ring=S.lv(2.7,1.7)*(i===2&&S.pl.length<4?.82:1);X.speed=S.lv(9,17);X.secs=27;X.k=(X.k||0);X.n=0;const l=S.shuffle(S.hum);X.tk=[{h:l[0].pid}];if(i===2&&S.pl.length>=4)X.tk.push({h:S.shuffle(S.pl.filter(p=>p.pid!==l[0].pid))[0].pid});X.tk.forEach(t=>{t.at=S.t+.8;t.until=S.t+1+X.ring});this.pads(S)},
  opts(S,t){const X=S.x;if(S.pl.length<2)return t.o=[{l:t.last==="c"?"Stomp!":"Clap!",v:t.last==="c"?"s":"c"}];
    const busy=X.tk.map(q=>q.h),l=S.pl.filter(p=>!busy.includes(p.pid)&&(p.pid!==t.from||S.pl.length-busy.length<2));return t.o=S.shuffle(l).slice(0,4).map(p=>({l:p.name,p:p.pid,v:p.pid,av:p.av}))},
  pads(S){const X=S.x,map={},dark=X.i===1;X.tk.forEach(t=>{t.n=++X.n;map[t.h]={t:"btns",q:"You have the sound! "+(S.pl.length>1?"Pass it on:":"Keep going:"),b:this.opts(S,t),once:1,cols:1,key:t.n}});X.map=map;this.show(S,dark)},
  show(S,dark){const X=S.x;S.pl.forEach(p=>{const has=X.tk.some(t=>t.h===p.pid);S.mark(p.pid,has&&!dark?"in":"",has&&!dark?"♪ has it":"")});X.hold.textContent="";(dark?[]:X.tk).forEach(t=>{const p=S.who(t.h),f=S.mk("div","bx-hold");f.append(S.AV.el(p.av,"idle","xl full",p.name),S.mk("i","","♪"));X.hold.append(f)});X.say.textContent=dark?"Somebody has it…":lines(X.tk.map(t=>S.who(t.h).name))+(X.tk.length>1?" have it":" has it");S.pad({t:"word",big:"Listen…",sub:"Be ready. It could come to you.",key:"h"+X.i},X.map)},
  tap(S,p,m){const X=S.x;if(!X.live)return;const t=X.tk.find(q=>q.h===p.pid);if(!t||!t.o||!t.o.some(o=>o.v===m.v))return;this.pass(S,t,m.v,S.t<=t.until)},
  pass(S,t,to,ok){const X=S.x;if(ok){plus(X.rows,t.h);X.d=Math.min(100,X.d+1.4)}
    if(S.pl.length<2)t.last=to;else{t.from=t.h;t.h=to}t.at=S.t;t.until=S.t+X.ring;t.n=++X.n;const k=PENTA[S.pl.findIndex(p=>p.pid===t.h)%8]+(t===X.tk[1]?-12:0);X.k++;
    if(S.pl.length<2)S.snd(to==="s"?"thud":"tick-hi",{vol:.6},to==="s"?"thud":"tap");S.tone(semi(S.pl.length<2?PENTA[X.k%8]:k),X.ring,{vol:.26});S.tone(semi(S.pl.length<2?PENTA[X.k%8]:k)*2,X.ring*.5,{vol:.07,type:"sine"});
    const map={};X.tk.forEach(q=>{map[q.h]=q===t?{t:"btns",q:"You have the sound! "+(S.pl.length>1?"Pass it on:":"Keep going:"),b:this.opts(S,q),once:1,cols:1,key:q.n}:X.map[q.h]});X.map=map;this.show(S,X.i===1)},
  cpu(S,p){const X=S.x;if(!X.live)return null;const t=X.tk.find(q=>q.h===p.pid);return t&&t.o&&t.o.length&&S.soon(p,"h"+X.i+"."+t.n,.6,Math.min(1.5,X.ring))?{v:S.pick(t.o).v}:null},
  tick(S){const X=S.x;if(!X.live)return;let hush=0;X.tk.forEach(t=>{if(S.t>t.until){hush++;if(S.t>t.until+3){const o=S.shuffle(S.hum).find(p=>!X.tk.some(q=>q.h===p.pid));if(o)this.pass(S,t,o.pid,false)}}});
    if(hush){X.d-=X.speed*.1*hush;if(!X.hush){S.snd("heartbeat",{vol:.5},"tick")}}if(silent!==!!hush){silent=!!hush;S.music()}X.hush=hush;X.root.classList.toggle("bx-hush",!!hush);
    X.field.style.setProperty("--d",clamp(X.d/100,0,1).toFixed(3));S.meter(X.d/100,hush?"It's walking!":"How far away it is");
    const left=X.secs-(S.t-X.t);clock(S,left);if(X.d<=0)return X.over(false,"It reached us. Back up to the next door!");if(left<=0)X.over(true,"The hallway held.")},
  calm(S){S.x.root.classList.remove("bx-hush")}};

/* ---------- 3. Lullaby ----------
   The same Quiet, sung to sleep. Every light belongs to one phone and is touched when it reaches the water. Slower and softer each verse. */
const TUNE=[0,4,7,4,2,5,9,5,4,7,12,9,7,4,2,0];
B.lullaby={name:"Lullaby",sub:"It isn't a monster. It's tired. Somebody has to sing it down.",say:"Tap when your light touches the water. Only yours. Too loud, and it wakes.",bg:"trench",bed:["lull","tension"],start:3,art:QUIET,n:3,soft:true,
  names:[["First verse","Each light has a face. Tap yours when it touches the water."],["Slower","The same song, slower. Don't rush it."],["Softer","The lights go dim halfway down. Feel when they land."]],
  out:{w:"Shhh. It's asleep.",l:"It's wide awake",won:"It lay down like somebody who's been standing for a thousand years.",lost:"It sat up, looked at us, and asked for one more. That's something."},
  setup(S){const X=S.x;X.q=html(S,"bx-sleeper",QUIET());X.z=S.mk("b","bx-z","z z z");X.q.append(X.z);X.sky=S.mk("div","bx-sky");X.water=S.mk("div","bx-water");X.wk=S.mk("div","bx-wake");X.wk.append(S.mk("span","","Awake"),S.mk("i"));X.field.append(X.q,X.sky,X.water,X.wk);X.notes=[];X.cols=Math.min(7,Math.max(3,S.pl.length));
    frames(S,()=>{X.notes.forEach(n=>{const k=1-(n.at-S.t)/n.fall;n.el.style.transform="translateY("+(clamp(k,-.2,1.12)*X.h).toFixed(1)+"px)";n.el.style.visibility=k<0?"hidden":"";if(X.i===2&&!n.hit)n.el.style.opacity=k<.5?1:clamp(1-(k-.5)*4,.08,1)})})},
  play(S,i){const X=S.x;X.wake=i?25:12;X.hit=0;X.loud=0;X.notes.forEach(n=>n.el.remove());X.notes=[];X.h=X.sky.clientHeight;const gap=[1.3,1.65,2.05][i],fall=[2.7,3.2,3.8][i],n=[15,12,10][i];X.win=S.lv(.6,.36);let who=[],t=S.t+fall+.4;
    for(let k=0;k<n;k++){if(!who.length)who=S.shuffle(S.pl);const add=()=>{if(!who.length)who=S.shuffle(S.pl);const p=who.pop(),e=S.mk("div","bx-light"),c=S.pl.indexOf(p)%X.cols;e.style.left=(c+.5)/X.cols*100+"%";e.append(S.AV.el(p.av,"idle","",p.name));e.style.transform="translateY(-30vh)";X.sky.append(e);X.notes.push({at:t,fall,pid:p.pid,el:e,k:TUNE[k%16]+(X.notes.length&&X.notes[X.notes.length-1].at===t?-5:0)})};add();if(S.L>=6&&i===1&&k%4===3&&S.pl.length>1)add();t+=gap}
    X.total=X.notes.length;X.endAt=t+.6;S.pad({t:"boss",x:"tap",q:"Tap only when your own light touches the water.",l:"Hum",key:"l"+i})},
  tap(S,p,m){const X=S.x;if(!X.live)return;const lag=p.cpu?0:.12,n=X.notes.find(q=>q.pid===p.pid&&!q.hit&&!q.gone&&Math.abs(S.t-lag-q.at)<=X.win);
    if(n){n.hit=true;X.hit++;plus(X.rows,p.pid,Math.abs(S.t-lag-n.at)<X.win*.4?2:1);n.el.classList.add("ok");S.tone(semi(n.k),1.6,{vol:.2,type:"sine"});S.tone(semi(n.k-12),1.8,{vol:.1});S.mark(p.pid,"ok");X.wake=Math.max(0,X.wake-3)}
    else{X.wake+=S.lv(8,14)*Math.min(1,4/S.pl.length+.3);S.mark(p.pid,"bad","shh!");S.tone(150,.25,{type:"square",vol:.12});X.root.classList.remove("bx-jump");void X.root.offsetWidth;X.root.classList.add("bx-jump")}},
  cpu(S,p){const X=S.x;if(!X.live)return null;const n=X.notes.find(q=>q.pid===p.pid&&!q.hit&&!q.gone&&S.t>=q.at-.16);if(!n)return null;if(n.r==null)n.r=Math.random();return n.r<.9?{n:1}:null},
  tick(S){const X=S.x;if(!X.live)return;X.notes.forEach(n=>{if(!n.hit&&!n.gone&&S.t-.12>n.at+X.win){n.gone=true;n.el.classList.add("gone");X.wake+=S.lv(6,10);S.mark(n.pid,"","missed")}});
    X.wk.lastChild.style.transform="scaleY("+clamp(X.wake/100,0,1)+")";X.root.classList.toggle("bx-up",X.wake>55);X.z.textContent=X.wake>75?"!":X.wake>45?"hm?":"z z z";const need=Math.ceil(X.total*.6);S.meter(X.hit/need,Math.min(X.hit,need)+" of "+need+" notes");
    if(X.wake>=100)return X.over(false,"Too loud. It sat right up.");if(S.t>=X.endAt)X.over(X.hit>=need,X.hit>=need?"It's breathing slower.":"There were holes in the song.")},
  end(S,won){S.x.root.classList.toggle("bx-up",!won)}};

/* ---------- 4. The House That Won't Let Go ----------
   Every room is full of copies. Each phone remembers one thing about the real one. Put it together before the front door is gone. */
const COLORS=[["red","#d8402f"],["blue","#3f8fd8"],["gold","#f5c518"],["green","#3f9f4a"]],MARKS=[["a star",'<path d="M50 40l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>'],["stripes",'<path d="M34 46h32v6H34zM34 57h32v6H34zM34 68h32v6H34z"/>'],["dots",'<circle cx="38" cy="50" r="5"/><circle cx="58" cy="48" r="5"/><circle cx="48" cy="62" r="5"/><circle cx="64" cy="66" r="5"/>'],["a heart",'<path d="M50 74Q30 60 33 50Q38 42 50 51Q62 42 67 50Q70 60 50 74Z"/>']];
const LEANS=[["It leans left",-11],["It stands up straight",0],["It leans right",11]],ODDS=[["There's a crack in it",'<path d="M66 30l-7 10 8 6-9 10" fill="none" stroke="#15130e" stroke-width="4"/>',"crack"],["There's a ribbon on it",'<path d="M70 28l-12-8v16zM70 28l12-8v16z" fill="#ff7ac0" stroke="#15130e" stroke-width="3"/>',"ribbon"],["There's a sticky note on it",'<path d="M62 74h22v20H62z" fill="#fff27a" stroke="#15130e" stroke-width="3"/><path d="M66 81h13M66 87h9" stroke="#15130e" stroke-width="2"/>',"sticky note"],["Nothing is stuck on it, and it isn't cracked","","plain"]];
const THINGS={
  clock:["clock","The kitchen",'<circle cx="50" cy="56" r="36"/><path d="M50 56V34M50 56l14 6M24 92l8-10M76 92l-8-10" fill="none"/>'],
  mug:["mug","The breakfast nook",'<path d="M22 32h50v54q0 8-8 8H30q-8 0-8-8z"/><path d="M72 44q18 0 18 16T72 76" fill="none"/>'],
  lamp:["lamp","The living room",'<path d="M46 78h8v16h14v6H32v-6h14z"/><path d="M30 26h40l16 52H14z"/>'],
  frame:["picture frame","The stairs",'<path d="M16 22h68v74H16z"/><path d="M27 33h46v52H27z" fill="#fff8e6"/>'],
  chest:["toy chest","The attic",'<path d="M12 50q0-24 38-24t38 24v44H12z"/><path d="M12 50h26M62 50h26" fill="none"/>'],
  door:["door key","The front hall",'<circle cx="50" cy="38" r="24"/><path d="M45 62h10v36H45zM55 78h14v7H55zM55 90h11v7H55z"/>'],
  pot:["cooking pot","Grandma's stove",'<path d="M16 42h68v40q0 14-14 14H30q-14 0-14-14z"/><path d="M12 34h76v8H12zM44 24h12v10H44zM4 50h12M84 50h12"/>'],
  radio:["radio","The back porch",'<path d="M14 38h72v56H14z"/><path d="M30 38L64 16M24 88h52" fill="none"/>']
};
const thing=(k,a)=>'<svg viewBox="0 0 100 110" aria-hidden="true"><g transform="rotate('+LEANS[a[2]][1]+' 50 90)"><g fill="'+COLORS[a[0]][1]+'" stroke="#15130e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+THINGS[k][2]+'</g><g fill="'+(a[0]===2||k==="frame"?"#15130e":"#fff8e6")+'"'+(k==="lamp"?' transform="translate(0 -4)"':k==="door"?' transform="translate(20 13) scale(.6 .43)"':"")+'>'+MARKS[a[1]][1]+'</g>'+ODDS[a[3]][1]+'</g></svg>';
B.house={name:"The House That Won't Let Go",sub:"It looks like home. It has nine kitchens.",say:"Every phone remembers one thing about the real one. Talk, find it, and pick its letter.",bg:null,bed:["lull","peak"],start:3,art:()=>HOUSE,n:3,
  names:[["The first room","Say out loud what your phone remembers."],["The rooms trade places","Watch the letters. They move."],["The last room","One real thing, and we're out. The house is getting nervous."]],
  out:{w:"The front door!",l:"Still inside",won:"It was only ever a house. It let go, and it left the porch light on.",lost:"The house kept us for dinner. The food was good, actually."},
  setup(S){const X=S.x;X.kinds=S.shuffle(Object.keys(THINGS));X.root.classList.add("bx-house")},
  play(S,i){
    const X=S.x,k=X.kinds[(X.go=(X.go||0)+1)%X.kinds.length],n=Math.round(S.lv(6,10)),real=[rnd(4),rnd(4),rnd(3),rnd(4)],set=[real];let guard=0;
    /* every clue has to matter: for each of the four things, one copy is wrong only there */
    const near=j=>{const a=real.slice(),m=[4,4,3,4][j];a[j]=(a[j]+1+rnd(m-1))%m;return a};S.shuffle([0,1,2,3]).forEach(j=>set.push(near(j)));
    while(set.length<n&&guard++<200){const a=near(rnd(4)),j=rnd(4);a[j]=rnd([4,4,3,4][j]);if(!set.some(s=>s.join()===a.join()))set.push(a)}
    X.items=S.shuffle(set);X.right=X.items.indexOf(real);X.v={};X.kind=k;X.secs=S.lv(36,24);X.swap=S.t+S.lv(9,5);
    const f=X.field;f.textContent="";f.style.setProperty("--hue",[20,200,320,90,260][X.go%5]+"deg");const door=S.mk("div","bx-door");f.append(door);X.door=door;f.append(S.mk("p","bx-room",THINGS[k][1]+": which "+THINGS[k][0]+" is real?"));
    const g=S.mk("div","bx-shelf"),cols=Math.ceil(X.items.length/2);X.cols=cols;X.pos=X.items.map((_,q)=>q);X.el=X.items.map((a,q)=>{const e=html(S,"bx-thing",thing(k,a));e.append(S.mk("b","","ABCDEFGHIJKL"[q]));g.append(e);return e});f.append(g);this.place(S);
    const clue=[["It's "+COLORS[real[0]][0],COLORS[real[0]][0]],["It has "+MARKS[real[1]][0]+" on it",MARKS[real[1]][0].replace("a ","")],[LEANS[real[2]][0],["leans left","straight","leans right"][real[2]]],[ODDS[real[3]][0],ODDS[real[3]][2]]],l=S.shuffle([0,1,2,3]),P=S.shuffle(S.hum).concat(S.shuffle(S.pl.filter(p=>p.cpu))),got={};
    for(let q=0;q<Math.max(4,P.length);q++){const p=P[q%P.length];(got[p.pid]=got[p.pid]||[]).push(clue[l[q%4]])}X.said=S.pl.filter(p=>p.cpu).map(p=>[p.pid,got[p.pid].map(c=>c[1]).join(", ")]);X.said.forEach(([p,t])=>S.mark(p,"",t));
    const b=X.items.map((_,q)=>({l:"ABCDEFGHIJKL"[q]}));S.pad({t:"word",big:"Listen to the others"},Object.fromEntries(S.hum.map(p=>[p.pid,{t:"btns",q:"You remember: "+got[p.pid].map(c=>c[0].toLowerCase().replace(/^it's/,"it's")).join(". And ")+".",b,cols:3,once:1,change:1,key:"r"+i}])))},
  place(S){const X=S.x,rows=2;X.el.forEach((e,q)=>{const c=X.pos[q]%X.cols,r=Math.floor(X.pos[q]/X.cols);e.style.left=(c+.5)/X.cols*100+"%";e.style.top=(r+.5)/rows*100+"%"})},
  tap(S,p,m){const X=S.x;if(!X.live||!(m.v>=0&&m.v<X.items.length))return;if(X.v[p.pid]==null)S.snd("ui-blip",{vol:.3},"vote");X.v[p.pid]=m.v;const c=X.said.find(q=>q[0]===p.pid);S.mark(p.pid,"in",c?c[1]:"picked")},
  cpu(S,p){const X=S.x;if(!X.live||X.v[p.pid]!=null)return null;const wait=S.hum.some(h=>X.v[h.pid]==null)&&S.t-X.t<X.secs-5;if(wait||!S.soon(p,"r"+X.i,.4,1.6))return null;return {v:Math.random()<.45?X.right:rnd(X.items.length)}},
  tick(S){const X=S.x;if(!X.live)return;const t=S.t-X.t,left=X.secs-t;
    if(S.t>=X.swap&&left>4&&X.i){X.swap=S.t+S.lv(9,5);const q=S.shuffle(X.pos.map((_,j)=>j)).slice(0,X.i>1?4:2),was=X.pos[q[0]];q.forEach((j,z)=>{X.pos[j]=z+1<q.length?X.pos[q[z+1]]:was});this.place(S);S.snd("ship-door",{vol:.25,rate:.7},"whoosh")}
    X.door.style.left=4+t/X.secs*88+"%";S.meter(left/X.secs,"The front door is leaving");clock(S,left);
    const all=S.pl.every(p=>X.v[p.pid]!=null);if(all&&!X.all)X.all=S.t;if(!all)X.all=0;if(left<=0||X.all&&S.t-X.all>1.6){X.all=0;this.close(S)}},
  close(S){const X=S.x,c=X.items.map((_,q)=>Object.values(X.v).filter(v=>v===q).length),top=Math.max(...c),ok=top>0&&c[X.right]===top;X.el.forEach((e,q)=>e.classList.add(q===X.right?"right":"wrong"));
    S.pl.forEach(p=>{const y=X.v[p.pid]===X.right;if(y)plus(X.rows,p.pid);S.mark(p.pid,y?"ok":X.v[p.pid]==null?"":"bad")});S.pad({t:"word",big:ok?"That's the one!":"That was a copy",sub:"The real one was "+"ABCDEFGHIJKL"[X.right]+".",key:"c"+X.i});X.live=false;
    S.snd(ok?"ding":"buzzer-wrong",{vol:.35},ok?"accept":"reject");S.after(2400,()=>{X.live=true;X.over(ok,ok?"That one's really ours.":"The real one was "+"ABCDEFGHIJKL"[X.right]+". The house put it away.")})}};

/* ---------- 5. The Switchboard ----------
   Everybody unplugs, the wall plugs itself back in, and one person cranks the last light. */
const CABLE=["#ff5a4d","#43e0ff","#ffc62e","#54e0a0","#ff7ac0","#b48cff"];
B.switchboard={name:"The Switchboard",sub:"Every quiet world is plugged in here. So we pull the plug.",say:"Pull your cables, and keep pulling: they plug themselves back in. One person cranks the last light.",bg:null,bed:["loud","peak"],start:6,art:()=>WALL,n:3,
  names:[["The first bank","Pull your cables. Keep them out."],["It fights back","They plug back in faster now. New hands on the light."],["The main line","Everything at once. Don't let the light go out."]],
  out:{w:"Dial tone",l:"Still connected",won:"The whole wall went dark, except for one light. Ours.",lost:"The wall is humming again. But it had to work for it."},
  setup(S){const X=S.x;X.root.classList.add("bx-board");X.bulb=S.mk("div","bx-bulb");X.bulb.append(S.mk("i"),S.mk("span","","The last light"));X.wall=S.mk("div","bx-wall");X.field.append(X.bulb,X.wall);X.keep=S.shuffle(S.hum).concat(S.shuffle(S.pl.filter(p=>p.cpu)))},
  play(S,i){const X=S.x,solo=S.pl.length<2;X.solo=solo;X.keeper=solo?null:X.keep[i%X.keep.length].pid;const pull=S.pl.filter(p=>p.pid!==X.keeper),n=clamp(pull.length*4,5,24);X.pull=pull;X.c=Array.from({length:n},(_,q)=>({in:true,at:0,c:CABLE[q%6]}));X.own={};
    pull.forEach((p,k)=>{const l=[];for(let j=0;j<Math.max(2,Math.ceil(n/pull.length));j++){const q=(k+j*pull.length);if(q<n)l.push(q);else if(l.length<2)l.push(q%n)}X.own[p.pid]=[...new Set(l)]});
    X.wall.textContent="";X.wall.style.setProperty("--c",n>12?8:n>8?6:n>5?4:5);X.c.forEach((c,q)=>{const e=S.mk("div","bx-plug");e.style.setProperty("--c",c.c);e.append(S.mk("i"),S.mk("b","",String(q+1)));X.wall.append(e);c.el=e});
    X.power=100;X.light=70;X.secs=34;X.life=S.lv(7,4)*[1,.85,.75][i];X.m=0;X.crank=0;if(X.keeper)S.mark(X.keeper,"in","the light");this.pads(S)},
  pads(S){const X=S.x,map={};X.pull.forEach(p=>{if(!p.cpu)map[p.pid]={t:"boss",x:"wires",q:"Pull them out!",b:X.own[p.pid].map(q=>[q,X.c[q].in?1:0,X.c[q].c]),crank:X.solo?1:0,key:"w"+X.i}});if(X.keeper)map[X.keeper]={t:"mash",l:["Crank","Crank"],q:"Keep the last light on! Left, right, left, right.",key:"k"+X.i};S.pad({t:"word",big:"Hold on"},map)},
  tap(S,p,m){const X=S.x;if(!X.live)return;
    if(p.pid===X.keeper){const n=Math.min(Number(m.n)||0,(S.t-X.t+1)*16);if(n>X.m){X.light=Math.min(100,X.light+(n-X.m)*1.9);plus(X.rows,p.pid,(n-X.m)*.12);X.m=n}return}
    if(m.crank&&X.solo){X.light=Math.min(100,X.light+6);return}
    const c=X.c[m.v];if(!c||!c.in||!(X.own[p.pid]||[]).includes(m.v))return;c.in=false;c.at=S.t+X.life*between(.7,1.35);c.el.classList.add("out");plus(X.rows,p.pid);S.snd("ship-door",{vol:.14,rate:1.6},"pop");S.tone(300+m.v*22,.1,{to:120,vol:.12,type:"square"});this.pads(S)},
  cpu(S,p){const X=S.x;if(!X.live)return null;if(p.pid===X.keeper)return {n:X.m+between(1,2.4)};const q=(X.own[p.pid]||[]).find(j=>X.c[j].in);return q!=null&&Math.random()<.5?{v:q}:null},
  tick(S){const X=S.x;if(!X.live)return;let ch=false;X.c.forEach(c=>{if(!c.in&&S.t>=c.at){c.in=true;c.el.classList.remove("out");ch=true}});if(ch){S.snd("tech-sparks",{vol:.08,len:.4});this.pads(S)}
    const out=X.c.filter(c=>!c.in).length/X.c.length;X.power=clamp(X.power-(out-.45)*S.lv(1.5,1.15),0,100);X.light=clamp(X.light-(X.solo?S.lv(4,6):S.lv(8,11))*.1,0,100);
    X.field.style.setProperty("--l",(X.light/100).toFixed(3));X.root.classList.toggle("bx-dim",X.light<30);S.meter(X.power/100,X.light<30?"The light's going out!":"Power left in the wall");const left=X.secs-(S.t-X.t);clock(S,left);
    if(X.light<=0)return X.over(false,"The last light went out.");if(X.power<=0)return X.over(true,"That whole bank is dead.");if(left<=0)X.over(false,"The wall still has power.")}};

/* ---------- 6. The Yes Men ----------
   Nine gray coats, one question at a time. They win when the family sounds like them. [question, what they want to hear, two answers of our own] */
const ASKED=[
  ["Whose driving is the best in the family?","Everybody's, equally","Mine, obviously","Nobody's. Call a ship."],["What should be for dinner?","Whatever is easiest","Something fried","Breakfast"],["How loud should music be?","So nobody notices it","So the neighbors dance","So Mama yells once"],
  ["What do you do when you're lost?","Wait to be told","Turn the radio down","Say you're not lost"],["Is it OK to be late?","Never","If you bring food","I was on time in my heart"],["What makes a good story?","A short one","One that isn't quite true","Somebody falls down"],
  ["Who gets the last piece?","Nobody. It stays there.","Whoever is fastest","The cat, somehow"],["What's the best kind of day?","The same as yesterday","One with a surprise","One with a nap"],["What should we do with old jokes?","Retire them","Tell them louder","Explain them"],
  ["How do you fix an argument?","Agree right away","Laugh first","Feed everybody"],["What's a good hat for?","Fitting in","Church","Hiding a bad idea"],["What should a house sound like?","Nothing","A party in the kitchen","Somebody singing badly"],
  ["What's worth staying up for?","Nothing is","One more round","The end of the movie"],["Would you like a coat? They're free.","Yes, please","Not in gray","Does it come with a snack?"],["What do you do with a rule that makes no sense?","Follow it","Ask who made it","Make a better one"],
  ["What's the right way to dance?","Sitting down","Like nobody's filming","Like Uncle did that one time"],["How many questions is too many?","One","There's no such thing","Ask me again later"],["What should you say at the door?","Nothing. Go in.","Who all here?","I can't stay long"],
  ["What's a birthday for?","Getting it over with","Singing it both ways","Cake"],["What do you keep in a drawer?","Nothing. It's empty.","Every sauce packet","Things that might be keys"]];
B.yesmen={name:"The Yes Men",sub:"Nine gray coats, one table, and they've agreed with you since before you sat down.",say:"Answer their question. If the family sounds too much alike, they win the round.",bg:null,bed:["loud","main"],start:6,art:()=>'<div class="bx-three">'+COAT+COAT+COAT+"</div>",n:4,
  names:[["Question one","Not everybody can give the same answer. Talk about it, or don't."],["They lean in","No answer can have more than half of us."],["They stand up","Only one of us can say what they want to hear."],["The last question","Nobody says what they want to hear. And we still can't all agree."]],
  out:{w:"Nine empty coats",l:"We all agree",won:"They'd never heard three opinions at one table. One of them asked to stay for dinner.",lost:"Everybody nodded. It was so pleasant that nobody noticed."},
  setup(S){const X=S.x;X.root.classList.add("bx-gray");X.left=9;X.coats=S.mk("div","bx-coats");for(let i=0;i<9;i++){const c=html(S,"bx-coat",COAT);c.style.setProperty("--i",i);X.coats.append(c)}X.talk=S.mk("div","bx-talkbox");X.field.append(X.coats,X.talk)},
  play(S,i){const X=S.x,q=S.turn("yesmen",ASKED);X.v={};X.order=S.shuffle([0,1,2]);X.q=q;X.secs=S.lv(22,14);X.talk.textContent="";X.talk.append(S.mk("p","bx-room",q[0]));const g=S.mk("div","mini-opts n3");X.op=X.order.map(k=>{const b=S.mk("div","mini-opt"+(k===0?" bait":""));b.append(S.mk("b","",q[1+k]));const w=S.mk("div","mini-voters");b.append(w);g.append(b);return b});X.talk.append(g,S.mk("p","bx-rule",this.names[i][1]));
    S.pad({t:"btns",q:q[0],b:X.order.map(k=>Object.assign({l:q[1+k]},k?{}:{s:"They'd love that. Counts double."})),cols:1,once:1,change:1,key:"y"+i})},
  tap(S,p,m){const X=S.x;if(!X.live||!(m.v>=0&&m.v<3))return;if(X.v[p.pid]==null)S.snd("ui-blip",{vol:.3},"vote");X.v[p.pid]=m.v;S.mark(p.pid,"in","answered")},
  cpu(S,p){const X=S.x;if(!X.live||X.v[p.pid]!=null||!S.soon(p,"y"+X.i,1.5,6))return null;const bait=X.order.indexOf(0),taken=Object.values(X.v).includes(bait);return {v:!taken&&X.i<3&&Math.random()<.4?bait:S.pick([0,1,2].filter(k=>k!==bait))}},
  tick(S){const X=S.x;if(!X.live)return;const left=X.secs-(S.t-X.t);clock(S,left);S.meter(left/X.secs,X.label());const all=S.pl.every(p=>X.v[p.pid]!=null);if(all&&!X.all)X.all=S.t;if(!all)X.all=0;if(left<=0||X.all&&S.t-X.all>1.8){X.all=0;this.close(S)}},
  close(S){const X=S.x,n=S.pl.length,c=[0,1,2].map(k=>Object.values(X.v).filter(v=>v===k).length),top=Math.max(...c),bait=X.order.indexOf(0),sum=c[0]+c[1]+c[2];let ok,why;
    /* a crew of one plays against the bait itself */
    if(!sum){ok=false;why="Nobody said a word. They liked that."}
    else if(n<2){ok=!c[bait];why=ok?"That isn't what they wanted to hear.":"That's exactly what they wanted to hear."}
    else if(X.i<1){ok=top<sum;why=ok?"More than one answer at the table.":"Everybody said the same thing."}
    else if(X.i<2){ok=n<4?top<sum:top<=Math.ceil(sum/2);why=ok?"No answer took over the table.":"Too many of us said the same thing."}
    else{const max=X.i<3?1:0;ok=c[bait]<=max&&top<sum;why=c[bait]>max?c[bait]+" of us told them what they wanted to hear.":ok?"They have nothing to nod at.":"Everybody said the same thing."}
    X.live=false;X.op.forEach((b,k)=>{const w=b.querySelector(".mini-voters");S.pl.filter(p=>X.v[p.pid]===k).forEach(p=>w.append(S.AV.el(p.av,"idle","",p.name)))});
    S.pl.forEach(p=>{if(X.v[p.pid]==null)return S.mark(p.pid,"");if(ok)plus(X.rows,p.pid,X.v[p.pid]===bait?2:1);S.mark(p.pid,ok?"ok":"bad")});S.pad({t:"word",big:ok?"They don't like that":"They're nodding",sub:why,key:"yc"+X.i});
    X.coats.classList.toggle("yes",!ok);S.snd(ok?"scratch":"glitch-warble",{vol:.35},ok?"accept":"reject");if(ok){const go=X.won===0?3:2;[...X.coats.children].filter(e=>!e.classList.contains("gone")).slice(-go).forEach(e=>e.classList.add("gone"))}
    S.after(3000,()=>{X.live=true;X.coats.classList.remove("yes");X.talk.textContent="";X.over(ok,why)})}};

/* ---------- 7. The Old Argument ----------
   Words fly at the table. Whoever's face is on one answers it. [what it says, the better words, two that make it worse] */
const WORDS=[
  ["You always do this.","I did it today. I'm sorry.","No, YOU always do this.","Here we go."],["You never listen.","Say it again. I'm listening.","What?","I heard you the first time."],["I told you so.","You did. You were right.","Nobody asked you.","You tell everybody so."],
  ["You forgot.","I did. Let me fix it.","You forget things too.","It wasn't important."],["That's not how it happened.","How do you remember it?","Yes it is.","You weren't even there."],["You didn't even call.","I should have. I missed you.","Phones work both ways.","I was busy."],
  ["Why is it always me?","It shouldn't be. I'll take a turn.","Because you're good at it.","It's not always you."],["You think you're so smart.","I need your help with this one.","I am.","Smarter than some people."],["Fine.","That didn't sound fine. What's up?","Fine!","Good."],
  ["Whatever.","I still want to know.","Whatever yourself.","That's mature."],["You broke it.","I'll help put it back together.","It was already broken.","Prove it."],["Nobody helped me.","I'm here now. What's left?","You didn't ask.","Nobody helps me either."],
  ["You're too loud.","I'll bring it down for you.","You're too quiet.","THIS ISN'T LOUD."],["Don't tell me to calm down.","OK. I'll just sit here with you.","Calm down.","Then calm down."],["You like them more than me.","Never. Come sit by me.","Well, they're on time.","It's close."],
  ["You said you'd be there.","I did. I let you down.","Something came up.","I said maybe."],["It's just a game.","It matters to you, so it matters.","That's what losers say.","Then stop crying."],["You ate my plate.","I did. I'll make you a new one.","It didn't have a name on it.","It was dry anyway."],
  ["Nobody ever told me.","Then let me tell you now.","Everybody knew.","You should've asked."],["You left early.","I wanted to stay. Next time I will.","It was boring.","You didn't even notice."],["I don't need anybody.","OK. I'm still saving you a seat.","Good, then go.","Nobody needs you either."],
  ["That was my chair.","Take it. I'll pull up another one.","I was here first.","I don't see a name."],["You're just like your cousin.","The funny one? Thank you.","Take that back.","You're just like YOURS."],["We had a deal.","We did. I'll keep my side.","You broke it first.","I had my fingers crossed."]];
B.argument={name:"The Old Argument",sub:"Nobody remembers how it started. It has its own weather now.",say:"When a word has your face on it, answer it on your phone. Pick the better words.",bg:"storm",bed:["loud","peak"],start:6,art:()=>STORM,n:3,
  names:[["The first gust","Your face, your word. Answer before it hits the table."],["It's picking up","More of them now. Save the dishes!"],["The eye of it","This is what it was really about."]],
  out:{w:"Pass the rice",l:"Dinner's on the floor",won:"The storm had one thing left to say. It was “I missed you.”",lost:"The storm took the tablecloth. Everybody's still at the table, though."},
  setup(S){const X=S.x;X.cloud=html(S,"bx-storm",STORM);X.table=html(S,"bx-table",'<svg viewBox="0 0 1200 200" aria-hidden="true"><ellipse cx="600" cy="110" rx="580" ry="84" fill="#7a4a24" stroke="#15130e" stroke-width="8"/><ellipse cx="600" cy="96" rx="560" ry="74" fill="#fff8e6"/>'+[170,330,600,870,1030].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(i%2?70:112)+'" rx="58" ry="20" fill="#d8ccb0" stroke="#15130e" stroke-width="5"/><ellipse cx="'+x+'" cy="'+(i%2?66:108)+'" rx="36" ry="12" fill="'+["#e0662a","#3f9f4a","#ffc62e","#c8211a","#8a5532"][i]+'"/>').join("")+'</svg>');X.air=S.mk("div","bx-air");X.field.append(X.cloud,X.air,X.table);X.w=[];X.lane=0;X.bag=S.shuffle(WORDS);
    frames(S,()=>{X.w.forEach(w=>{if(w.done)return;const k=clamp((S.t-w.at)/w.fly,0,1);w.el.style.transform="translate(-50%,"+(k*X.h).toFixed(1)+"px) rotate("+(reduce?0:Math.sin(k*9+w.x)*5*(1-k)).toFixed(1)+"deg)"})})},
  play(S,i){const X=S.x;X.storm=50;X.secs=30;X.h=X.air.clientHeight*.86;X.gap=clamp(S.lv(3.4,2.2)*[1,.85,.75][i]*3/Math.max(2,S.pl.length),.85,4.2);X.fly=S.lv(10,7)*[1,.94,.88][i];X.at=S.t+.3;X.last={};X.map={};this.send(S)},
  /* what one word is worth: with eight right out of ten the storm is just about gone when the time is up */
  size(X){return (X.secs-6)/X.gap},
  send(S){S.pad({t:"word",big:"Here it comes…",sub:"Watch for your face.",key:"a"+S.x.i},S.x.map)},
  tap(S,p,m){const X=S.x;if(!X.live)return;const w=X.w.find(q=>q.pid===p.pid&&!q.done);if(!w||!(m.v>=0&&m.v<3))return;this.land(S,w,w.o[m.v]===0,w.word[1+w.o[m.v]])},
  land(S,w,ok,text){const X=S.x,z=Math.max(4,this.size(X));w.done=true;delete X.map[w.pid];X.last[w.pid]=S.t;X.storm=clamp(X.storm+(ok?-95/z:text?80/z:100/z),0,100);w.el.classList.add(ok?"ok":"bad");if(text)w.el.lastChild.textContent=text;else w.el.lastChild.textContent="Crash!";
    if(ok){plus(X.rows,w.pid);S.snd("ui-chime",{vol:.35},"accept");S.mark(w.pid,"ok","kind words")}else{S.snd(text?"thunder-fast":"metal-pipe",{vol:.22,len:1.4},"reject");S.mark(w.pid,"bad",text?"worse!":"crash!");X.root.classList.remove("bx-jump");void X.root.offsetWidth;X.root.classList.add("bx-jump")}
    S.after(1900,()=>{w.el.remove();X.w=X.w.filter(q=>q!==w)});this.send(S)},
  cpu(S,p){const X=S.x;if(!X.live)return null;const w=X.w.find(q=>q.pid===p.pid&&!q.done);if(!w||!S.soon(p,"a"+w.n,2,5.5))return null;return {v:Math.random()<.78?w.o.indexOf(0):rnd(3)}},
  tick(S){const X=S.x;if(!X.live)return;const left=X.secs-(S.t-X.t);
    if(S.t>=X.at&&left>5){const free=S.pl.filter(p=>!X.w.some(w=>w.pid===p.pid&&!w.done)).sort((a,b)=>(X.last[a.pid]||0)-(X.last[b.pid]||0)||Math.random()-.5);
      if(free.length&&X.w.filter(w=>!w.done).length<6){X.at=S.t+X.gap;const p=free[0];if(!X.bag.length)X.bag=S.shuffle(WORDS);const word=X.bag.pop(),n=X.n=(X.n||0)+1,e=S.mk("div","bx-word"),x=[18,50,82,34,66][n%5];e.style.left=x+"%";e.append(S.AV.el(p.av,"idle","",p.name),S.mk("b","",word[0]));X.air.append(e);const w={n,pid:p.pid,word,o:S.shuffle([0,1,2]),at:S.t,fly:X.fly,el:e,x};X.w.push(w);X.last[p.pid]=S.t;S.mark(p.pid,"in","answer it!");
        X.map[p.pid]={t:"btns",q:"“"+word[0]+"”",b:w.o.map(k=>({l:word[1+k]})),cols:1,once:1,key:"w"+n};S.snd("transition-air",{vol:.18,len:1},"whoosh");this.send(S)}}
    X.w.forEach(w=>{if(!w.done&&S.t-w.at>=w.fly)this.land(S,w,false,"")});
    X.field.style.setProperty("--s",(X.storm/100).toFixed(3));S.meter(X.storm/100,"The storm");clock(S,left);
    if(X.storm>=100)return X.over(false,"It blew the candles out.");if(X.storm<=0)return X.over(true,"The wind just stopped.");if(left<=0&&!X.w.some(w=>!w.done)||left<-6)X.over(X.storm<50,X.storm<50?"It's getting tired.":"It's still blowing.")},
  calm(S){const X=S.x;X.w.forEach(w=>w.el.remove());X.w=[];X.map={}}};

/* ---------- 8. The Chair ----------
   Four rounds, each with the rule of a reality the family has been in. It never raises its voice. Every round won turns the chair a little further. */
const SIGNS=[["🎺","Trumpet"],["🍲","Gumbo"],["🚲","Bicycle"],["🌙","Moon"],["🐚","Conch"],["🎂","Cake"],["☂️","Umbrella"],["🪁","Kite"],["🥁","Drum"],["🔑","Key"],["🎩","Hat"],["🌻","Sunflower"]];
/* [what the Chair says, should we say yes, why] */
const OFFERS=[["You're tired. Let me decide.",0],["Somebody saved you a plate.",1],["Quiet is the same as peace.",0],["Your family is loud.",1],["You'd be happier alone.",0],["You may want to call home.",1],["Nobody would miss one song.",0],["You were kind to Blip.",1],["Everybody should agree.",0],["You could forgive somebody tonight.",1],["Forgetting is easier.",0],["That cat is up to something.",1],
  ["One voice is plenty.",0],["You've come a long way.",1],["Laughing wastes time.",0],["You can change your mind.",1],["Sit down. Stay down.",0],["There's room for one more.",1],["Nothing should ever change.",0],["Mistakes make good stories.",1]];
const LAST=[["Something for the empty seat",["A clean plate","A paper crown","The good blanket","A song","A house key","An old photo"]],["Something to say first",["Hello","We saved you some","Is this seat taken?","You're late","Sit with us","What's your name?"]]];
B.chair={name:"The Chair",sub:"“You came all this way. Please. There's no need to shout.”",say:"Four rounds, four rules. The chair turns a little every time we get one right.",bg:null,suite:"showdown",bed:()=>["showdown",["quiet","main","tension","peak"][Math.min(3,turned)]],start:7,art:()=>CHAIR,n:4,soft:true,
  names:[["Everybody agrees","Only one thing is on every phone. Find it, and all pick it."],["The fewest votes win","As long as somebody picks it. So how do we get what we want?"],["Decide fast","It says something. Yes or no, right away. Most of us have to get it right."],["One person decides","Everybody else knows something. Tell them."]],
  out:{w:"It's turning around",l:"“Thank you for coming.”",won:"There's light on the other side of the chair. A lot of it.",lost:"The chair didn't move. But the ring stopped tapping."},
  setup(S){const X=S.x;X.root.classList.add("bx-chairroom");X.box=S.mk("div","bx-turn");X.box.append(html(S,"back",CHAIR),S.mk("i","side"));X.glow=S.mk("div","bx-glow");X.ask=S.mk("div","bx-talkbox");X.field.append(X.glow,X.box,X.ask);const ST=window.GN_SAGA_STAGE;if(ST&&ST.amb){ST.amb("chair");X.stops.push(()=>ST.amb(null))}},
  speak(S,t){const ST=window.GN_SAGA_STAGE;S.x.ask.textContent="";S.x.ask.append(S.mk("p","bx-room",t));if(ST&&ST.hum)ST.hum("chair",t,false)},
  play(S,i){const X=S.x;X.v={};[this.agree,this.fewest,this.fast,this.sole][i].call(this,S)},
  opts(S,l,cls){const X=S.x,g=S.mk("div","mini-opts n"+(l.length>6?8:l.length));X.op=l.map(o=>{const b=S.mk("div","mini-opt "+(o.c||""));if(o.i)b.append(S.mk("i","",o.i));b.append(S.mk("b","",o.l));b.append(S.mk("div","mini-voters"));g.append(b);return b});g.classList.add(cls||"plain");X.ask.append(g)},
  /* the votes as they come in */
  show(S){const X=S.x;if(!X.op)return;X.op.forEach((b,k)=>{const w=b.querySelector(".mini-voters");w.textContent="";S.pl.filter(p=>X.v[p.pid]===k).forEach(p=>w.append(S.AV.el(p.av,"idle","",p.name)))})},
  agree(S){const X=S.x,n=Math.round(S.lv(4,6)),all=S.shuffle(SIGNS).slice(0,Math.min(12,n*2)),same=all[0];X.k="agree";X.v={};X.has={};X.all=0;X.secs=S.lv(34,24);X.t=S.t;X.all12=all;X.same=0;
    /* everything else is missing from at least one phone */
    const gone={};all.forEach((_,k)=>{if(k)gone[k]=S.pick(S.pl).pid});S.pl.forEach(p=>{const l=S.shuffle(all.map((_,k)=>k).filter(k=>k&&(S.pl.length<2||gone[k]!==p.pid))).slice(0,n-1);X.has[p.pid]=S.shuffle(l.concat(0))});
    this.speak(S,"“Do you people ever agree on anything?”");X.op=null;X.pick=S.mk("div","bx-picks");X.ask.append(X.pick);
    S.pad({t:"word",big:"Find the one everybody has"},Object.fromEntries(S.hum.map(p=>[p.pid,{t:"btns",q:"One of these is on every phone. Which?",b:X.has[p.pid].map(k=>({l:all[k][1],i:all[k][0],v:k})),cols:2,once:1,change:1,key:"g"+S.t}])))},
  fewest(S){const X=S.x,l=S.shuffle([["Go home",1],["Stay here",0],["Forget it all",0]]);X.k="fewest";X.v={};X.all=0;X.secs=S.lv(26,18);X.t=S.t;X.goal=l.findIndex(o=>o[1]);this.speak(S,"“The least popular answer wins here. What would you like?”");this.opts(S,l.map(o=>({l:o[0],c:o[1]?"goal":""})));X.ask.append(S.mk("p","bx-rule","We want “Go home” to win. It needs the fewest votes, but at least one."));
    S.pad({t:"btns",q:"We want “Go home”. The fewest votes win, but it needs at least one.",b:l.map(o=>({l:o[0]})),cols:1,once:1,change:1,key:"w"+S.t})},
  fast(S){const X=S.x;X.k="fast";X.n=0;X.good=0;X.bag=S.shuffle(OFFERS);X.need=5;this.offer(S)},
  offer(S){const X=S.x;if(X.n>=8||X.good>=X.need||X.good+8-X.n<X.need)return X.over(X.good>=X.need,X.good+" of "+X.n+". "+(X.good>=X.need?"No hesitation.":"It's very convincing."));X.o=X.bag.pop();X.v={};X.all=0;X.secs=S.lv(6,4);X.t=S.t;X.k="fast";S.clear();this.speak(S,"“"+X.o[0]+"”");this.opts(S,[{l:"Yes, that's true"},{l:"No, thank you"}]);S.meter(X.good/X.need,X.good+" of "+X.need+" right");S.pad({t:"btns",q:"“"+X.o[0]+"”",b:[{l:"Yes, that's true"},{l:"No, thank you"}],cols:1,once:1,key:"o"+X.n})},
  sole(S){const X=S.x,q=S.pick(LAST),n=Math.round(S.lv(4,6)),l=S.shuffle(q[1]).slice(0,n),good=rnd(n),wrong=S.shuffle(l.map((_,k)=>k).filter(k=>k!==good)),who=S.pick(S.hum),rest=S.shuffle(S.hum.filter(p=>p!==who)).concat(S.pl.filter(p=>p.cpu)),clue={};X.k="sole";X.v={};X.all=0;X.secs=S.lv(36,26);X.t=S.t;X.goal=good;X.who=who.pid;
    wrong.forEach((k,j)=>{const p=rest.length?rest[j%rest.length]:who;(clue[p.pid]=clue[p.pid]||[]).push(l[k])});rest.forEach((p,j)=>{if(!clue[p.pid])clue[p.pid]=[l[wrong[j%wrong.length]]]});
    this.speak(S,"“"+who.name+". Only you. "+q[0]+"?”");this.opts(S,l.map(x=>({l:x})));X.ask.append(S.mk("p","bx-rule","Everybody else knows what it isn't. Tell "+who.name+"."));S.pl.filter(p=>p.cpu&&clue[p.pid]).forEach(p=>S.mark(p.pid,"","not “"+clue[p.pid].join("”, “")+"”"));S.mark(who.pid,"in","decides");
    const no=p=>"It isn't “"+clue[p.pid].join("” or “")+"”.",map={};S.hum.forEach(p=>{map[p.pid]=p===who?{t:"btns",q:clue[p.pid]?no(p):q[0]+"? Ask the others what it isn't.",b:l.map(x=>({l:x})),cols:n>4?2:1,once:1,key:"s"}:{t:"word",big:no(p),sub:"Tell "+who.name+"!",key:"s"}});S.pad({t:"word",big:"Watch"},map)},
  tap(S,p,m){const X=S.x,v=m.v;if(!X.live||X.shut||!(v>=0))return;if(X.k==="agree"?!X.has[p.pid].includes(v):!X.op[v]||X.k==="sole"&&p.pid!==X.who||X.k==="fast"&&X.v[p.pid]!=null)return;if(X.v[p.pid]!==v)S.snd("ui-blip",{vol:.25},"vote");X.v[p.pid]=v;S.mark(p.pid,"in",X.k==="agree"?X.all12[v][0]+" "+X.all12[v][1]:"");if(X.k!=="agree")this.show(S)},
  cpu(S,p){const X=S.x;if(!X.live||X.shut||X.k==="sole")return null;const id=X.k+X.i+"."+X.t;
    if(X.k==="agree")return X.v[p.pid]==null&&S.soon(p,id,5,11)?{v:0}:null;
    if(X.k==="fast")return X.v[p.pid]==null&&S.soon(p,id,1,3)?{v:Math.random()<.75?(X.o[1]?0:1):rnd(2)}:null;
    /* the fewest votes: a computer player waits, and fills in what is missing */
    const c=X.op.map((_,k)=>S.pl.filter(q=>q!==p&&X.v[q.pid]===k).length),oth=[0,1,2].filter(k=>k!==X.goal).sort((a,b)=>c[b]-c[a]),wait=S.hum.some(h=>X.v[h.pid]==null)&&S.t-X.t<X.secs-5,want=c[X.goal]?oth[0]:X.goal;return !wait&&X.v[p.pid]!==want&&Math.random()<.35?{v:want}:null},
  tick(S){const X=S.x;if(!X.live||X.shut)return;const left=X.secs-(S.t-X.t),on=X.k==="sole"?[S.who(X.who)]:S.pl,all=on.every(p=>X.v[p.pid]!=null);clock(S,left);if(X.k!=="fast")S.meter(left/X.secs,X.label());
    const set=all&&(X.k!=="agree"||S.pl.every(p=>X.v[p.pid]===X.v[S.pl[0].pid]));if(set&&!X.all)X.all=S.t;if(!set)X.all=0;if(left<=0||X.all&&S.t-X.all>(X.k==="fast"?.4:X.k==="fewest"?3:1.2)){X.all=0;this.close(S)}},
  close(S){const X=S.x,n=S.pl.length,vals=Object.values(X.v),c=k=>vals.filter(v=>v===k).length;let ok,why,good=[];X.shut=true;S.clock.textContent="";
    if(X.k==="agree"){ok=vals.length===n&&vals.every(v=>v===vals[0]);good=S.pl.filter(p=>X.v[p.pid]===0);why=ok?"Everybody. At the same time.":"It was “"+X.all12[0][1]+"”. It was on every phone."}
    else if(X.k==="fewest"){const m=[0,1,2].map(c),low=Math.min(...m.filter(x=>x)),w=[0,1,2].filter(k=>m[k]===low);ok=m[X.goal]>0&&m[X.goal]===low&&(w.length<2||n<3);good=ok?S.pl.filter(p=>X.v[p.pid]!=null):[];why=ok?"The least popular idea in the room. Ours.":!m[X.goal]?"Nobody picked it, so it couldn't win.":w.length>1&&m[X.goal]===low?"It was a tie, and ties go to the Chair.":"It was too popular."}
    else if(X.k==="fast"){const r=X.o[1]?0:1;good=S.pl.filter(p=>X.v[p.pid]===r);ok=good.length>=half(S);X.op[r].classList.add("right")}
    else{ok=X.v[X.who]===X.goal;good=ok?S.pl:[];X.op[X.goal].classList.add("right");why=ok?S.who(X.who).name+" listened.":X.v[X.who]==null?"Nobody decided. So it did.":"That wasn't it."}
    good.forEach(p=>plus(X.rows,p.pid,X.k==="fast"?.5:1));if(X.k==="agree")S.pl.forEach(p=>S.mark(p.pid,ok?"ok":good.includes(p)?"in":"bad",X.v[p.pid]==null?"":X.all12[X.v[p.pid]][1]));else S.pl.forEach(p=>S.mark(p.pid,good.includes(p)?"ok":X.v[p.pid]==null?"":"bad"));
    if(X.k==="fast"){X.n++;if(ok)X.good++;S.snd(ok?"ding":"glitch-warble",{vol:.25},ok?"accept":"reject");return S.after(1300,()=>{X.shut=false;this.offer(S)})}
    S.snd(ok?"ding":"glitch-warble",{vol:.3},ok?"accept":"reject");
    S.after(1900,()=>{X.shut=false;X.ask.textContent="";X.over(ok,why)})},
  calm(S,ok){const X=S.x;X.shut=false;if(ok){X.field.style.setProperty("--t",X.won);S.snd("metal-door",{vol:.3,rate:.7},"thud")}},
  end(S){S.x.ask.textContent=""}};
Object.keys(B).forEach(id=>{B[id].id=id});

/* ---------- into the mini game engine ---------- */
const G=()=>window.GN_MINI;
(window.GN_MINI_GAMES=window.GN_MINI_GAMES||[]).push(...Object.values(B).map(b=>({id:"boss-"+b.id,name:b.name,hidden:true,eyebrow:"Boss battle",tag:"boss",kinds:[],secs:0,max:480,card:5200,bed:b.bed,suite:b.suite||(b.bed?b.bed[0]:"glitch"),bg:b.bg||"none",say:b.say,open:"riser",
  start(S){begin(S,b)},tap(S,p,m){b.tap(S,p,m)},tick(S){if(b.tick)b.tick(S)},cpu(S,p){return b.cpu(S,p)},end(S){finale(S)}})));
const has=id=>!!B[id];
const none=id=>({id:id||null,name:has(id)?B[id].name:"",won:null,skipped:true,stars:0,best:[],rows:{},rounds:{won:0,of:0,left:0}});
let on=null;
const esc=e=>{if(e.key==="Escape"&&on&&!document.querySelector("dialog[open]")){e.preventDefault();G().stop()}};
async function play(o){
  o=o||{};const b=B[o.id];if(!b||!G()||on)return none(o.id);
  const tale=o.from!=="lobby",d=window.GN_MINI_GAMES.find(x=>x.id==="boss-"+o.id);d.card=reduce?3600:tale?2800:5200;   /* the story has already said its name and how to play */
  const st=G().stat("boss-"+o.id),L=o.level||(st.n?st.l:b.start);on=o.id;
  try{
    const run=G().play({id:"boss-"+o.id,title:o.title||b.name,sub:tale?b.say:o.sub||b.sub,level:L,road:o.road,from:o.from||"story"}),m=G()._;
    if(m&&m.d.id==="boss-"+o.id){m.box.classList.add("bx","bx-"+o.id);const c=m.box.querySelector(".mini-card"),a=document.createElement("div"),h=document.createElement("p");a.className="bx-art";a.innerHTML=b.art();m.box.insertBefore(a,c);if(!tale){h.className="mini-how";h.textContent=b.say;c.append(h)}}
    /* the TV can skip it too: Escape, or the button next to the chances */
    document.addEventListener("keydown",esc,true);
    const r=await run;if(!r||r.id!=="boss-"+o.id)return none(o.id);
    return {id:o.id,name:b.name,won:r.won,skipped:r.skipped,stars:r.stars,best:r.best,rows:r.rows,rounds:m&&m.S&&m.S.x.done||{won:0,of:b.n,left:0}};
  }finally{on=null;document.removeEventListener("keydown",esc,true)}
}
const list=()=>Object.values(B).map(b=>({id:b.id,name:b.name,say:b.say}));
const open=()=>{const s=window.GN_SAGA;return s&&s.found?list().filter(b=>s.found(b.id)):[]};
/* from the lobby: one the family has already met */
async function rematch(){
  const l=open().sort(()=>Math.random()-.5).slice(0,3);if(!l.length||on||G().playing()||window.GN_GO&&GN_GO.voting())return;
  const k=l.length<2||!window.GN_GO?0:await new Promise(r=>GN_GO.vote({eyebrow:"Boss rematch",title:"Who do we want back?",secs:18,opts:l.map(b=>({label:b.name,sub:b.say})),done:r}));if(l[k])return play({id:l[k].id,from:"lobby"});
}

/* ---------- on a phone ----------
   {t:"boss",x:"slide",q}            a note on a string, sends v from 0 (low) to 1 (high)
   {t:"boss",x:"tap",q,l}            one big soft button, sends n
   {t:"boss",x:"wires",q,b:[[number, plugged in, color]],crank}   cables to pull, sends v. crank: the light too, for a crew of one
   Called by side.js with what a pad needs. Returns what to do when it goes away. */
function pad(p,o){
  const {e,out,press,buzz,mk}=o;
  if(p.x==="slide"){
    let v=.5,sent=.5,held=false;const t=mk("div","bp-track"),k=mk("i");t.append(mk("span","","High"),k,mk("span","","Low"));t.tabIndex=0;t.setAttribute("role","slider");t.setAttribute("aria-label","Your note");t.setAttribute("aria-valuemin","0");t.setAttribute("aria-valuemax","100");e.append(t);
    const set=x=>{v=clamp(x,0,1);k.style.top="calc((100% - 68px)*"+(1-v).toFixed(4)+")";t.setAttribute("aria-valuenow",String(Math.round(v*100)))},at=ev=>{const r=t.getBoundingClientRect();set(1-(ev.clientY-r.top-34)/(r.height-68))};set(.5);
    t.addEventListener("pointerdown",ev=>{ev.preventDefault();held=true;try{t.setPointerCapture(ev.pointerId)}catch(x){}at(ev);buzz(10)});t.addEventListener("pointermove",ev=>{if(held)at(ev)});["pointerup","pointercancel"].forEach(n=>t.addEventListener(n,()=>{held=false}));
    t.addEventListener("keydown",ev=>{const d={ArrowUp:.03,ArrowRight:.03,ArrowDown:-.03,ArrowLeft:-.03}[ev.key];if(d){ev.preventDefault();set(v+d)}});
    let last=0;const go=setInterval(()=>{const now=Date.now();if(Math.abs(v-sent)>.004||now-last>900){sent=v;last=now;out({v:Math.round(v*1000)/1000})}},130);return ()=>clearInterval(go);
  }
  if(p.x==="tap"){let n=0;const b=mk("button","mp-big bp-soft",p.l);b.type="button";e.append(b);press(b,()=>{b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");buzz(10);out({n:++n})});return null}
  if(p.x==="wires"){
    const g=mk("div","bp-wires");p.b.forEach(([i,inn,c])=>{const b=mk("button",inn?"in":"");b.type="button";b.style.setProperty("--c",c);b.append(mk("i"),mk("b","",String(i+1)),mk("small","",inn?"Pull!":"Out"));b.disabled=!inn;press(b,()=>{b.disabled=true;b.classList.remove("in");b.lastChild.textContent="Out";buzz(20);out({v:i})});g.append(b)});e.append(g);
    if(p.crank){const b=mk("button","mp-big small","Crank the light");b.type="button";e.append(b);press(b,()=>{buzz(8);out({crank:1})})}return null;
  }
  return null;
}
return {play,has,list,open,rematch,pad,playing:()=>!!on,_:{B,WORDS,ASKED,OFFERS}};
})();
