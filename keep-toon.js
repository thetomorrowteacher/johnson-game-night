/* The cartoon: the same frames as the graphic novel (keep.js), as a film. Faces talk, the camera moves, and it has the ship's music, the story's own sounds,
   and what the family said into their phones that night (saga-rec.js, on the TV, until the page is closed).
   The film is a function of time: paint(film, canvas, seconds). So it can be watched, stopped, moved to another moment and turned from wide to tall while it plays.
     film(book, o) -> {shots, secs}, with every picture loaded · paint(g, W, H, film, t)
     show(dialog, book, o) the player. "Save the film" plays it once more while a MediaRecorder writes it down: nothing leaves this device.
   Reduced motion: cuts and still pictures, only the mouths and the words move. */
window.GN_KEEP_TOON=(function(){
"use strict";
const K=window.GN_KEEP_ART,WIDE=[1280,720],TALL=[720,1280],still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const VIDEO=["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
const type=()=>window.MediaRecorder?VIDEO.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||"":"";
const say=t=>.55+String(t).split(/\s+/).length*.27,hold=t=>Math.max(2.1,say(t)+1);
const SG=()=>window.GN_SAGA_STAGE,ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const back=x=>{x=clamp(x,0,1)-1;return 1+2.7*x*x*x+1.7*x*x};   // a little too far, and back

/* ---------- the edit ---------- */
const BUDGET={short:62,full:190,all:9999};
async function faces(who){const F=window.GN_SAGA_SHOTS&&GN_SAGA_SHOTS.FACES[who];if(!F)return null;const l=await Promise.all(["closed","half","open","blink","worried","proud","neutral","alert"].map(async k=>[k,F[k]?await K.load(GN_SAGA_SHOTS.src(F[k])):null])),o=Object.fromEntries(l),R=window.GN_PUPPET&&GN_PUPPET.RIG||{};o.rig=R[who+"-close"];return o.closed?o:null}
/* sound files a shot brings along: a line somebody recorded, or the family's own voices */
const buf=async(c,url)=>{try{const a=await(await fetch(url)).arrayBuffer();return await c.decodeAudioData(a)}catch(e){return null}};
async function film(b,o,step){
  await K.fonts();const bus=o.FX&&o.FX.isOn()&&o.FX.bus?o.FX.bus():null,c=bus&&bus.ctx,V=window.GN_SAGA_VOICES||{},id=window.GN_SAGA&&GN_SAGA.lineId,shots=[];
  const rough=f=>f.k==="talk"?f.lines.reduce((n,l)=>n+hold(l.text),0):f.k==="pick"?5.6:f.k==="stop"?3.2:f.k==="title"?3:hold(f.text);
  let l=b.frames.slice(),sum=l.reduce((n,f)=>n+rough(f),0);const max=BUDGET[o.size]||BUDGET.full;
  if(sum>max)l.slice().sort((x,y)=>x.w-y.w||rough(y)-rough(x)).forEach(f=>{if(sum>max&&l.length>4){sum-=rough(f);l=l.filter(q=>q!==f)}});
  const cast=K.crewOf(b.cast);let n=0;
  shots.push({k:"open",d:4.4,bodies:await Promise.all(cast.slice(0,4).map((p,i)=>K.body(p,["hero","power","win","point"][i%4]))),cat:await K.body(["Sahab","sahab"],"idle"),bg:await K.bg((l.find(f=>/^(place|game):/.test(f.bg||""))||{}).bg||"worlds/rooms/chamber.jpg",true,0),r:.5});
  for(const f of l){
    if(step&&step(++n,l.length)===false)return null;const A=await K.dress(f,b.cast,f.i),base={f,bg:A.bg,figs:A.figs,r:A.r};
    if(f.k==="talk")for(const [i,q] of f.lines.entries()){const url=id&&V[id(q.who,q.text)]?"voice/cast/"+id(q.who,q.text)+".mp3":null,v=c&&url?await buf(c,url):null;
      shots.push(Object.assign({},base,{k:"talk",q,i,same:i>0,face:await faces(q.who),fig:A.figs[i]||null,right:(f.i+i)%2>0,say:v?v.duration:say(q.text),voice:v,d:v?v.duration+.5:hold(q.text)}))}
    else if(f.k==="pick"){const clips=[];if(c&&f.key&&window.GN_SAGA_REC)for(const q of GN_SAGA_REC.clips(f.key).slice(0,2)){const v=await buf(c,q.url);if(v)clips.push({v,name:q.name,face:await K.body([q.name,q.av],"win")})}
      let at=5.6;clips.forEach(q=>{q.at=at-.5;at+=Math.min(6.2,q.v.duration)+.3});shots.push(Object.assign(base,{k:"pick",d:at,clips}))}
    else shots.push(Object.assign(base,{k:f.k,d:rough(f)}))}
  shots.push({k:"end",d:7.5,bodies:shots[0].bodies,cat:shots[0].cat,r:.3});
  let t=0;shots.forEach((s,i)=>{s.at=t;t+=s.d;const p=shots[i-1];s.cut=!p||p.f&&s.f&&(s.same||p.f.bg===s.f.bg&&p.f.ch===s.f.ch)?0:.42});
  const bed=c?await buf(c,"music/games/home-main.mp3"):null;
  return {shots,secs:t,b,look:o.look,bed};
}

/* ---------- one moment of it ---------- */
/* the camera: where the background and the people are at x (0 to 1) of the shot */
function cam(s,x){if(still)return {z:1.08,x:.5,y:.5,n:1};const m=Math.floor((s.r||0)*4),e=x*x*(3-2*x);if(s.k==="stop")return {z:1.02+.08*e,x:.42+.16*e,y:.4,n:1};return m===0?{z:1.06+.14*e,x:.5,y:.5,n:1+.07*e}:m===1?{z:1.2,x:.25+.5*e,y:.5,n:1.02}:m===2?{z:1.22-.14*e,x:.5,y:.6-.2*e,n:1.07-.06*e}:{z:1.2,x:.75-.5*e,y:.45,n:1.02}}
function room(g,W,H,s,x,f){
  const t=K.tone(f&&f.tone),c=cam(s,x);if(s.bg)K.cover(g,s.bg,0,0,W,H,c.x,c.y,c.z);else K.rays(g,0,0,W,H,W/2,H*.62,t[0],t[1],14,(s.r||0)*6+x*.3);
  if(f&&f.k!=="stop"){g.save();g.globalCompositeOperation="multiply";g.globalAlpha=f.bg==="chair"?.25:.5;const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,t[1]);q.addColorStop(1,t[0]);g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()}
  return c;
}
/* somebody, alive: they breathe, and lean in when they talk */
function live(g,p,x,y,h,w,s,k){k=k||0;const a=still?0:Math.sin(s*1.9+k)*.006;g.save();g.translate(x,y);g.rotate(still?0:Math.sin(s*1.1+k)*.008);g.scale(1-a,1+a*1.6);const m=K.fig(g,p,0,0,h,w,s*.7);g.restore();return {x:m.x+x,y:m.y+y}}
/* which mouth: talking is open and shut about nine times a second, and rests between words */
function mouth(s,x,t){if(!s.face)return null;const F=s.face,talk=t<s.say-.15,b=(t+s.r*3)%3.3<.13&&!talk;let i=F.closed;if(talk&&F.open){const v=Math.abs(Math.sin(Math.floor(t*9.5)*12.9898+s.r*78)*43758.5)%1;i=v<.3?F.closed:v<.66?F.half:F.open}else if(talk&&F.alert)i=t%1.1<.55?F.alert:F.neutral||F.closed;else if(b&&F.blink)i=F.blink;else if(!talk)i=["danger","dread","cold"].includes(s.f.tone)?F.worried||F.closed:/!/.test(s.q.text)?F.proud||F.closed:F.closed;return {who:s.q.who,img:i||F.closed,rig:F.rig}}
const shake=(t,k)=>still||t<0||t>.45?[0,0]:[Math.sin(t*70)*k*(1-t/.45),Math.cos(t*61)*k*(1-t/.45)];
function shot(g,W,H,F,s,t){
  const f=s.f,x=clamp(t/s.d,0,1),wide=W>H,S=wide?31:35,M=wide?40:30,o={max:S,min:S*.62},b=F.b;g.save();
  if(s.k==="open"||s.k==="end"){
    const end=s.k==="end",pal=end?["#1b1240","#2c1e63"]:[["#c8211a","#ff7a2e"],["#4a2bb0","#b06bff"],["#0d6f8a","#4fe0d0"],["#b03076","#ff9ac8"],["#1f7a3a","#9be36a"]][(b.n||0)%5],turn=still?0:t*.09;K.rays(g,0,0,W,H,W/2,H*.62,pal[0],pal[1],18,turn);
    if(s.bg){const R=(wide?H*.42:W*.46)*(still?1:back(t/.7)),cy=H*(wide?.6:.56);g.save();g.beginPath();g.arc(W/2,cy,Math.max(1,R),0,7);g.clip();K.cover(g,s.bg,W/2-R,cy-R,R*2,R*2,.5,.5,1.1);g.restore();g.beginPath();g.arc(W/2,cy,Math.max(1,R),0,7);g.lineWidth=10;g.strokeStyle=K.INK;g.stroke()}
    const n=s.bodies.length,sw=(wide?W*.62:W*.96)/Math.max(3,n);s.bodies.forEach((p,i)=>{const e=still?1:back((t-.35-i*.16)/.5);if(e>0)live(g,p,W/2+(i-(n-1)/2)*sw,H*(wide?1.01:end?.98:.9)+(1-e)*H*.6,H*(wide?.62:.36),sw*1.7,t,i)});
    const cx=still?1:ease((t-1.3)/.6);live(g,s.cat,W*(wide?.93:.88)+(1-cx)*W*.3,H*(wide?.99:end?.98:.92),H*(wide?.27:.14),W*.3,t,5);
    K.look(g,0,0,W,H,F.look,13);
    if(end){const e=still?1:back(t/.6);K.letters(g,b.done?"The end":"To be continued",W/2,H*(wide?.13:.1),{w:W*.9,h:H*.2,max:wide?120:130,fill:["#fff6b8",K.GOLD],rot:-.02,k:Math.max(.01,e)});
      const rows=[b.cast.length?"Starring "+b.cast.map(p=>p[0]).join(", ")+", and Sahab as Sahab":"",b.next?"Next time: "+b.next:"","Characters drawn by Dot. Made at home by the Johnson family."].filter(Boolean);let y=H*(wide?.24:.2);rows.forEach((r,i)=>{g.globalAlpha=clamp((t-.8-i*.6)/.4,0,1);const q=K.fit(g,r,W*(wide?.7:.88),S*2.6,S*.92,S*.5);K.lines(g,q,W/2,y,"#fff8e6",true);y+=q.h+S*.3});g.globalAlpha=1}
    else{K.letters(g,"Game Night with the Johnsons",W/2,H*(wide?.075:.08),{w:W*.8,h:90,max:wide?48:52,fill:"#fff",rot:-.01});const e=still?1:back((t-.9)/.45);if(e>0)K.letters(g,b.t,W/2,H*(wide?.21:.19),{w:W*.92,h:H*(wide?.2:.15),max:wide?112:118,min:30,fill:["#fff6b8",K.GOLD],rot:-.025,k:e});
      if(t>1.6)K.caption(g,b.where||"Episode "+b.n,M,H-M-S*3,W*.6,S*3,Object.assign({eyebrow:b.season},o))}
  }else if(s.k==="talk"){
    const c=room(g,W,H,s,x,f),who=s.q.who,ch=who==="chair";let m={x:W*.5,y:H*.35};
    if(!ch){const p=mouth(s,x,t)||s.fig,fx=wide?W*(s.right?.72:.28):W*.5,enter=still||s.same?1:ease(t/.28);if(p)m=live(g,p,fx+(1-enter)*(s.right?1:-1)*W*.2,H*(wide?1.03:1.02),H*(wide?.92:.6)*c.n*(t<s.say&&!still?1.012+Math.sin(t*7)*.004:1),W*(wide?.56:1.2),t,s.r*9)}
    K.look(g,0,0,W,H,F.look,13);const words=s.q.text.split(/\s+/).length,out=still?words:Math.ceil(words*clamp(t/Math.max(.4,s.say-.5),0,1)+.4),bo=Object.assign({name:K.NAME[who]+(s.q.later?", later":""),color:K.COLOR[who],n:out,dark:ch},o,{max:S*1.12});
    if(ch)K.balloon(g,s.q.text,M+S,H-M-S*5,W-M*2-S*2,S*5,null,bo);else if(wide)K.balloon(g,s.q.text,s.right?M:W*.47,H*.14,W*.5-M,H*.6,m,Object.assign(bo,{right:!s.right}));else K.balloon(g,s.q.text,M,H*.1,W-M*2,H*.27,m,bo);
  }else if(s.k==="cap"){
    const c=room(g,W,H,s,x,f),figs=s.figs,dark=f.bg==="chair",boom=!!f.sfx;if(boom){const q=shake(t-.1,9);g.translate(q[0],q[1])}
    if(figs.length&&["danger","gold"].includes(f.tone))K.rush(g,0,0,W,H,W/2,H*.55,window.GN_KEEP.dice(still?1:Math.floor(t*8)),f.tone==="gold"?"rgba(255,246,200,.42)":"rgba(20,4,10,.4)");
    const foot=wide?H*.99:H*.72;
    if(figs[0]&&figs[0].group)live(g,figs[0],W/2,foot+H*.03,H*(wide?.86:.6)*c.n,W*1.15,t);
    else if(figs[0]&&figs[0].full){const n=figs.length,sw=W*(wide?.66:.94)/Math.max(n,wide?3:2);figs.forEach((p,i)=>{const e=still?1:back((t-.05-i*.12)/.42),hop=still||!f.act?0:Math.abs(Math.sin(t*4.4+i*1.3))*H*.018*(t<2.2?1:.25);if(e>0)live(g,p,W/2+(i-(n-1)/2)*sw+(1-e)*(i%2?1:-1)*W*.6,foot-hop,H*(wide?.64:.42)*c.n,sw*1.7,t,i*2)})}
    else if(figs[0])live(g,figs[0],W*(wide?s.r>.5?.66:.34:.5),wide?H*1.03:H*.76,H*(wide?.92:.58)*c.n,W*(wide?.6:1.2),t);
    K.look(g,0,0,W,H,F.look,13);
    const cw=wide?W*.84:W-M*2,ch=wide?H*.34:H*.25,q=K.caption(g,f.text,0,0,cw,ch,Object.assign({eyebrow:f.eyebrow,dry:1},o)),e=still?1:ease(t/.25);
    if(boom&&t>.12){const z=still?1:back((t-.12)/.3);K.letters(g,f.sfx,W*(wide?.8:.68),H*(wide?.2:.16),{w:W*(wide?.36:.6),h:H*.2,max:wide?104:100,min:30,fill:f.tone==="gold"?["#fff3b0","#ff9d1c"]:["#ffe14d","#ff3b1f"],rot:-.1,k:Math.max(.01,z)})}
    K.caption(g,f.text,(W-q.w)/2,(wide?H-M-q.h:H*.77)+(1-e)*H*.12,cw,ch,Object.assign({eyebrow:f.eyebrow,dark},o));
  }else if(s.k==="pick"){
    const c=room(g,W,H,s,x,f),p=s.figs[0],right=s.r>.5,at=2.9,done=t>at,n=f.opts.length;if(p)live(g,p,wide?W*(right?.77:.23):W*.5,wide?H*1.03:H*.46,H*(wide?.9:.36)*c.n,W*(wide?.5:.9),t);K.look(g,0,0,W,H,F.look,13);
    const cw=wide?W*.52:W-M*2,cx=wide?(right?M:W-M-cw):M;let y=wide?H*.09:H*.48;const m=K.caption(g,f.q,cx,y,cw,H*(wide?.28:.17),Object.assign({dark:1,eyebrow:f.eyebrow||"The family decides"},o,{max:S*1.1}));y+=m.h+S*.7;
    const room2=(wide?H*.88:H*.93)-y,bh=Math.min(S*2.7,(room2-(n-1)*S*.4)/n);
    f.opts.forEach((q,i)=>{const e=still?1:ease((t-.5-i*.2)/.35);if(e<=0)return;const on=done&&i===f.pick,off=done&&!on,hot=!done&&!still&&t>1.3&&Math.floor((t-1.3)*(4+(t-1.3)*2))%n===i,k=on&&!still?1+.05*(back((t-at)/.35)-.2):1,ww=cw*k,xx=cx+(right?-1:1)*(1-e)*W*.4-(ww-cw)/2,yy=y+i*(bh+S*.4);
      g.globalAlpha=off?.45:1;g.beginPath();K.round(g,xx,yy,ww,bh,S*.45);g.fillStyle=on?K.GOLD:hot?"#fff":"#d9d2e6";g.fill();g.lineWidth=S*.12;g.strokeStyle=K.INK;g.stroke();const tt=K.fit(g,q,ww-S*2.7,bh*.84,S*1.05,S*.55);K.lines(g,tt,xx+S*2,yy+(bh-tt.h)/2,K.INK);g.beginPath();g.arc(xx+S*1.05,yy+bh/2,S*.5,0,7);g.fillStyle=on?K.INK:"#fff";g.fill();if(on){g.strokeStyle=K.GOLD;g.lineWidth=S*.17;g.beginPath();g.moveTo(xx+S*.8,yy+bh/2);g.lineTo(xx+S,yy+bh/2+S*.2);g.lineTo(xx+S*1.34,yy+bh/2-S*.22);g.stroke()}g.globalAlpha=1});
    const v=s.clips.find(q=>t>=q.at&&t<q.at+q.v.duration+.2);
    if(v){/* the family's own voice from that night */const R=wide?H*.2:W*.2,vx=wide?W*(right?.8:.2):W*.5,vy=wide?H*.42:H*.27;g.save();g.beginPath();g.arc(vx,vy,R,0,7);g.fillStyle="#2c1e63";g.fill();g.save();g.clip();K.fig(g,v.face,vx,vy+R*(v.face.full?3.1:1),R*4,R*2.4);g.restore();g.lineWidth=8+(still?0:Math.abs(Math.sin(t*11))*9);g.strokeStyle=K.GOLD;g.stroke();g.restore();K.letters(g,v.name,vx,vy+R*1.18,{w:R*2.6,h:70,max:54,fill:"#fff"})}
    else if(done){const foot=f.by==="static"?"Nobody picked. The Static did.":f.by==="wheel"?"It was a tie. The wheel decided.":f.no.length?"Outvoted: "+f.no.slice(0,3).join(", "):"";if(foot)K.caption(g,foot,cx,(wide?H*.95:H*.99)-S*1.9,cw,S*1.9,Object.assign({dark:1},o,{max:S*.8}))}
  }else if(s.k==="stop"){
    room(g,W,H,s,x,f);const q=shake(t-1.25,13);g.translate(q[0],q[1]);const v=g.createLinearGradient(0,H*.4,0,H);v.addColorStop(0,"rgba(8,4,24,0)");v.addColorStop(1,"rgba(8,4,24,.9)");g.fillStyle=v;g.fillRect(-20,H*.4,W+40,H*.6+20);K.look(g,0,0,W,H,F.look,13);
    K.caption(g,(f.place?f.place+". ":"")+"Stop "+(f.i0+1)+" of "+f.n,M,M,W*.8,S*3,o);const e=still?1:back((t-.2)/.45);if(e>0)K.letters(g,f.name,W/2,H*(wide?.83:.8),{w:W*.9,h:H*.24,max:wide?130:120,min:30,fill:["#fff","#ffd45e"],rot:-.03,k:e});
    if(t>1.15||still){const z=still?1:1+2.2*(1-ease((t-1.15)/.16)),sx=W*(wide?.82:.72),sy=H*(wide?.33:.34);g.save();g.translate(sx,sy);g.rotate(.18);g.scale(z,z);g.fillStyle=f.won?"#1f9a3d":"#c8211a";g.strokeStyle="#fff";g.lineWidth=7;g.beginPath();for(let i=0;i<32;i++){const a=i/32*6.283,d=i%2?104:128;g.lineTo(Math.cos(a)*d*1.14,Math.sin(a)*d*.86)}g.closePath();g.fill();g.stroke();g.restore();K.letters(g,f.won?"We won!":"Got away",sx,sy,{w:200,h:140,max:66,min:26,fill:"#fff",rot:.18,line:.1,k:z})}
  }else{const u=K.tone(f.tone);K.rays(g,0,0,W,H,W/2,H*.6,u[0],u[1],14,s.r*6+(still?0:t*.1));g.globalAlpha=.5;g.fillStyle=u[0];g.fillRect(0,0,W,H);g.globalAlpha=1;K.look(g,0,0,W,H,F.look,13);if(f.eyebrow)K.letters(g,f.eyebrow,W/2,H*(wide?.2:.3),{w:W*.9,h:S*2.4,max:S*1.2,min:S*.6,fill:"#fff",line:.2});K.letters(g,f.title,W/2,H*.47,{w:W*.9,h:H*.32,max:wide?130:120,min:30,fill:["#fffbe0",K.GOLD],rot:-.02,k:still?1:Math.max(.01,back(t/.45))});if(f.sub){const m=K.fit(g,f.sub,W*.8,S*4,S,S*.6);K.lines(g,m,W/2,H*(wide?.7:.64),"#fff8e6",true)}}
  g.restore();
}
function paint(g,W,H,F,t){
  t=clamp(t,0,F.secs-.001);let i=F.shots.findIndex(s=>t<s.at+s.d);if(i<0)i=F.shots.length-1;const s=F.shots[i],u=t-s.at;g.clearRect(0,0,W,H);K.fast(true);
  if(s.cut&&u<s.cut&&!still){/* a new place comes in from the side, behind a line of ink */
    const p=F.shots[i-1],e=1-Math.pow(1-u/s.cut,2),k=H*.22,x=W+k-(W+k*2)*e;shot(g,W,H,F,p,p.d-.001);g.save();g.beginPath();g.moveTo(x+k,0);g.lineTo(W+k,0);g.lineTo(W+k,H);g.lineTo(x-k,H);g.closePath();g.clip();shot(g,W,H,F,s,u);g.restore();g.save();g.lineWidth=22;g.strokeStyle=K.INK;g.beginPath();g.moveTo(x+k,-20);g.lineTo(x-k,H+20);g.stroke();g.lineWidth=8;g.strokeStyle="#fff";g.stroke();g.restore()}
  else shot(g,W,H,F,s,u);
  const last=F.secs-t;if(last<.7){g.fillStyle="rgba(0,0,0,"+(1-last/.7)+")";g.fillRect(0,0,W,H)}
  K.fast(false);
}

/* ---------- its sound ---------- */
function sound(F,FX){
  const bus=FX&&FX.isOn()&&FX.bus?FX.bus():null;let on=[],m=null;const c=bus&&bus.ctx;
  const play=(b,at,vol,loop,off)=>{const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.loop=!!loop;v.gain.value=vol;s.connect(v);v.connect(bus.out);s.start(c.currentTime+Math.max(0,at),off||0);const o={s,v};on.push(o);s.onended=()=>{on=on.filter(q=>q!==o)};return o};
  const quiet=()=>{on.forEach(o=>{try{o.s.stop()}catch(e){}});on=[];m=null;const S=SG();if(S)S.cutoff()};
  return {bus,quiet,
    /* the ship's song under everything: up for the title and the end, down when somebody talks, out for the Chair */
    bed(s,t){if(!c)return;const b=F.bed;if(!b)return;if(!m){m=play(b,0,.0001,true,t%b.duration)}const v=s.k==="open"||s.k==="end"?.5:s.f&&s.f.bg==="chair"?.0001:s.k==="talk"||s.clips&&s.clips.length?.16:.27;m.v.gain.setTargetAtTime(v,c.currentTime,.25)},
    /* what a shot sounds like when it starts */
    shot(s){const S=SG();if(!c||!S)return;const f=s.f,p=n=>{if(S.has(n))S.play(n)};try{
      if(s.k==="open")p("title");else if(s.k==="talk"){if(s.voice)play(s.voice,0,1);else S.hum(s.q.who,s.q.text,s.right)}
      else if(s.k==="cap")p(f.act||{danger:"danger",dread:"watch",gold:"good",cold:"bad"}[f.tone]||"cap");
      else if(s.k==="stop"){p("cap");on.push(timer(()=>{p(f.won?"good":"bad")},1150))}
      else if(s.k==="pick"){p("question");on.push(timer(()=>p(f.by==="static"?"nobody":"lock"),2900));s.clips.forEach(q=>play(q.v,q.at,1.3))}
      else if(s.k==="end"){if(window.GN_SCORE)p("good")}else p("reveal")}catch(e){console.warn(e)}}};
}
const timer=(f,ms)=>{const t=setTimeout(f,ms);return {s:{stop:()=>clearTimeout(t)}}};

/* ---------- the player ---------- */
function show(d,b,o){
  const {mk}=o.say,box=mk("div","keep-read"),stage=mk("div","keep-stage film"),bar=mk("div","keep-bar"),btn=(t,c,f)=>{const e=mk("button",c||"",t);e.type="button";e.onclick=f;return e};
  const cv=mk("canvas"),line=mk("div","keep-line"),fill=mk("i"),say=mk("div","keep-say","Drawing the film"),go=btn("Pause","keep-on",()=>F&&(run?pause():play())),save=btn("Save the film","",ask),nav=mk("div","keep-nav");say.setAttribute("role","status");line.append(fill);nav.append(go,line);
  cv.setAttribute("role","img");cv.setAttribute("aria-label","The cartoon of "+b.t);stage.append(cv);bar.append(btn("Change it","",o.back),nav,save,btn("Close","",o.close));box.append(stage,say,bar);d.append(box);go.disabled=save.disabled=true;
  let F=null,snd=null,t=0,run=false,last=0,cur=null,raf=0,dead=false,rec=null,free=null,size=[0,0];const g=cv.getContext("2d");
  const shape=()=>{const r=stage.getBoundingClientRect(),q=rec?rec.size:r.width>r.height?WIDE:TALL,k=rec?1:clamp(Math.min(r.width/q[0],r.height/q[1])*Math.min(2,devicePixelRatio||1),.5,1.5),w=Math.round(q[0]*k/2)*2,h=Math.round(q[1]*k/2)*2;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}size=q;g.setTransform(w/q[0],0,0,h/q[1],0,0)};
  const draw=()=>{if(!F)return;shape();paint(g,size[0],size[1],F,t);fill.style.transform="scaleX("+t/F.secs+")"};
  function tick(now){if(!run||dead)return;t+=clamp((now-last)/1000,0,.25);last=now;if(t>=F.secs){t=F.secs;draw();return over()}
    const s=F.shots.find(q=>t<q.at+q.d)||F.shots[F.shots.length-1];if(s!==cur){cur=s;snd.shot(s)}snd.bed(s,t);draw();raf=requestAnimationFrame(tick)}
  function play(){if(!F||run)return;if(t>=F.secs-.05)t=0;cur=F.shots.find(q=>t<q.at+q.d);if(t<.1||t-cur.at<.2)cur=null;run=true;last=performance.now();go.textContent="Pause";if(rec&&rec.r.state==="paused")rec.r.resume();raf=requestAnimationFrame(tick)}
  function pause(){run=false;cancelAnimationFrame(raf);snd.quiet();go.textContent="Play";if(rec&&rec.r.state==="recording")rec.r.pause()}
  function over(){run=false;snd.quiet();go.textContent="Play again";if(rec){const r=rec.r;try{if(r.state!=="inactive")r.stop()}catch(e){}}}
  const seek=x=>{if(!F||rec)return;const was=run;if(run)pause();t=clamp(x,0,1)*F.secs;draw();if(was)play()};
  line.onclick=e=>{const r=line.getBoundingClientRect();seek((e.clientX-r.left)/r.width)};stage.onclick=()=>{if(F)run?pause():play()};
  d.keys=e=>{if(e.key===" "&&!/^(BUTTON|A)$/.test(e.target.tagName)){e.preventDefault();stage.onclick()}else if(e.key==="ArrowRight"&&F)seek((t+5)/F.secs);else if(e.key==="ArrowLeft"&&F)seek((t-5)/F.secs)};
  /* a tab nobody sees doesn't draw, so the film waits */
  const vis=()=>{if(document.hidden&&run){pause();vis.was=1}else if(!document.hidden&&vis.was){vis.was=0;play()}};document.addEventListener("visibilitychange",vis);
  const ro=new ResizeObserver(()=>{if(!run)draw()});ro.observe(stage);
  function ask(){
    if(rec){try{rec.off=1;pause();rec.r.stop()}catch(e){}return}
    if(!type()||!cv.captureStream){say.textContent="This browser can't save films. The graphic novel can be saved on every device.";return}
    if(run)pause();say.textContent="";const w=mk("div","keep-file");w.append(mk("span","","It plays once while it saves. Which shape?"),btn("Wide, for a TV","keep-go",()=>write(WIDE)),btn("Tall, for a phone","keep-go",()=>write(TALL)));say.append(w);w.children[1].focus({preventScroll:true});
  }
  function write(sz){
    const mime=type();let dest=null,up=null;rec={size:sz};shape();const st=cv.captureStream(30);if(snd.bus){const c=snd.bus.ctx;dest=c.createMediaStreamDestination();up=c.createGain();up.gain.value=2.4;const lim=c.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=12;snd.bus.out.connect(up);up.connect(lim);lim.connect(dest);   /* the game mixes low, a film by itself doesn't */dest.stream.getAudioTracks().forEach(a=>st.addTrack(a))}
    const parts=[];let r;try{r=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:5e6,audioBitsPerSecond:160e3})}catch(e){rec=null;say.textContent="The film couldn't be saved on this device.";return}
    rec.r=r;const me=rec;r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
    r.onstop=()=>{st.getTracks().forEach(a=>a.stop());if(up)try{snd.bus.out.disconnect(up)}catch(e){}rec=null;save.textContent="Save the film";if(dead)return;draw();
      if(me.off){say.textContent="Stopped. Nothing was saved.";return}const f=new Blob(parts,{type:mime.split(";")[0]});if(free)free();free=o.say.give(say,f,o.say.file(b,mime.includes("mp4")?"mp4":"webm"))};
    save.textContent="Stop saving";say.textContent="Saving. Keep this open until the end: about "+Math.max(1,Math.round(F.secs/60))+(F.secs<90?" minute.":" minutes.");t=0;cur=null;draw();r.start(1000);play();
  }
  film(b,o,(i,n)=>{if(dead)return false;say.textContent="Drawing the film, picture "+i+" of "+n}).then(f=>{if(!f||dead)return;F=f;snd=sound(F,o.FX);say.textContent="";go.disabled=save.disabled=false;play();go.focus({preventScroll:true})}).catch(e=>{console.warn(e);say.textContent="The film couldn't be made on this device. Try the graphic novel."});
  return ()=>{dead=true;run=false;cancelAnimationFrame(raf);if(rec){rec.off=1;try{rec.r.stop()}catch(e){}}if(snd)snd.quiet();document.removeEventListener("visibilitychange",vis);ro.disconnect();if(free)free()};
}
return {film,paint,show,WIDE,TALL};
})();
