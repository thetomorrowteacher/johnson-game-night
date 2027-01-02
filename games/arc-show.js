/* I Got Next: draws the four cabinets on the TV, on one flat canvas that is 1600 by 900 inside, whatever the real size is.
   The people, robots and bosses are Dot's drawings (avatars/<who>/ and games/art/), the places are the painted plates (worlds/plates/) and the ground is worlds/ground/.
   GN_ARC.show() -> {el, start(S,infos), draw(S,dt), event(e), shot()}. infos: pid -> {av, name, color, ink, fam}. */
(function(){
"use strict";
const A=window.GN_ARC,{W,H,clamp,mix}=A,TAU=Math.PI*2,INK="#15130e",reduce=()=>!!(window.GN_FX&&GN_FX.reduce);
/* ---------- pictures ---------- */
const pics={};
const pic=src=>pics[src]||(pics[src]=(()=>{const i=new Image(),p={i,ok:false};i.onload=()=>{p.ok=true};i.decoding="async";i.src=src;return p})());
const sheet=(info,m)=>pic("avatars/"+info.av+"/"+m+".webp");
const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* one frame cut out of a sheet, with a light line round it and a thicker one in that person's colour, so nobody loses themselves in a crowd. Made once, then kept */
const cuts=new Map(),PAD=18;
function cut(p,cell,n,o){
  if(!p.ok)return null;o=o||{};const k=p.i.src+"|"+cell+"|"+(o.c||"")+"|"+(o.hue||"")+"|"+(o.white?1:0);let c=cuts.get(k);if(c)return c;
  const h=p.i.naturalHeight,w=p.i.naturalWidth/n,R=o.res||256,cw=w*R/h,base=canvas(cw+PAD*2,R+PAD*2),g=base.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(p.i,cell*w,0,w,h,PAD,PAD,cw,R);
  if(o.hue){g.globalCompositeOperation="hue";g.fillStyle=o.hue;g.fillRect(0,0,base.width,base.height);g.globalCompositeOperation="destination-in";g.drawImage(p.i,cell*w,0,w,h,PAD,PAD,cw,R)}
  const flat=col=>{const f=canvas(base.width,base.height),q=f.getContext("2d");q.drawImage(base,0,0);q.globalCompositeOperation="source-in";q.fillStyle=col;q.fillRect(0,0,f.width,f.height);return f};
  if(o.white)c=flat("#ffffff");
  else if(!o.c&&!o.line)c=base;
  else{c=canvas(base.width,base.height);const q=c.getContext("2d");if(o.c){const f=flat(o.c);for(let i=0;i<16;i++)q.drawImage(f,Math.cos(i/16*TAU)*8,Math.sin(i/16*TAU)*8)}const l=flat(o.line||"#fff8e6");for(let i=0;i<10;i++)q.drawImage(l,Math.cos(i/10*TAU)*2.6,Math.sin(i/10*TAU)*2.6);q.drawImage(base,0,0)}
  c.res=R;cuts.set(k,c);return c;
}
const BOT={crawl:0,fly:1,roll:2,shell:3,turret:3,bug:1,tank:3},HUES=[null,"#2fd6c4","#ff5fb0"];
const glowCache={};
function glow(col){return glowCache[col]||(glowCache[col]=(()=>{const c=canvas(64,64),g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,col);q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,64,64);return c})())}

window.GN_ARC.show=function(){
  const cv=canvas(W,H),el=document.createElement("div");el.className="arc-view";el.append(cv);cv.setAttribute("role","img");let g=cv.getContext("2d");
  let S=null,info={},parts=[],words=[],bg=null,bgKey="",street=null,streetKey="",stars=[],ink={},scale=1;
  const font=(px,big)=>g.font=(big?"400 ":"800 ")+px+"px "+(big?"\"Bowlby One\",\"Arial Black\",Impact,sans-serif":"Figtree,system-ui,sans-serif");
  const round=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
  const put=(c,x,y,size,o)=>{if(!c)return;o=o||{};const k=size/c.res,w=c.width*k*(o.sx||1),h=c.height*k*(o.sy||1);g.save();if(o.a!=null)g.globalAlpha=o.a;g.translate(x,y);if(o.rot)g.rotate(o.rot);g.drawImage(c,-w/2,o.mid?-h/2:-(c.res*.95+PAD)*k*(o.sy||1),w,h);g.restore()};
  const orb=(x,y,r,col,a)=>{g.save();g.globalCompositeOperation="lighter";g.globalAlpha=a==null?1:a;g.drawImage(glow(col),x-r,y-r,r*2,r*2);g.restore()};
  const oval=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU)};
  const shadow=(x,y,r,a)=>{g.fillStyle="rgba(8,4,20,"+(a||.38)+")";oval(x,y,r,r*.24);g.fill()};
  function tag(x,y,pid){const f=info[pid];if(!f)return;font(25);const w=(f.tw||(f.tw=g.measureText(f.name).width))+22;x=clamp(x,w/2+6,W-w/2-6);y=Math.max(20,y);g.fillStyle=INK;round(x-w/2-3,y-17,w+6,37,11);g.fill();g.fillStyle=f.color;round(x-w/2,y-14,w,31,8);g.fill();g.fillStyle=f.ink;g.textAlign="center";g.textBaseline="middle";g.fillText(f.name,x,y+3)}

  /* ---------- places ---------- */
  function place(B,dim){const p=pic("worlds/plates/"+B.plate+".webp");if(!p.ok){g.fillStyle=B.tint||B.sky||"#1a1240";g.fillRect(0,0,W,H);return}
    const k=B.id+dim;if(bgKey!==k){bgKey=k;bg=canvas(2200,1100);const q=bg.getContext("2d");q.imageSmoothingQuality="high";q.drawImage(p.i,0,-90,2200,2200*p.i.naturalHeight/p.i.naturalWidth);const l=q.createLinearGradient(0,0,0,1100);l.addColorStop(0,"rgba(10,4,30,"+dim*.75+")");l.addColorStop(1,"rgba(10,4,30,"+dim+")");q.fillStyle=l;q.fillRect(0,0,2200,1100)}
    const pan=S.L?(S.cam/Math.max(1,S.L-W)):.5+Math.sin(S.t*.05)*.4;g.drawImage(bg,-clamp(pan,0,1)*600,S.L?-60:-100+Math.sin(S.t*.07)*60)}
  /* a strip of ground that repeats, drawn once: [top light, the paint, darker towards you] */
  function ground(B,h){const p=pic("worlds/ground/"+B.ground+".webp"),k=B.id+h+p.ok,flat=h>200?.27:.55;if(streetKey===k)return street;streetKey=k;street=canvas(1024,h);const q=street.getContext("2d");q.fillStyle=B.tint;q.fillRect(0,0,1024,h);
    if(p.ok){q.save();q.scale(1,flat);for(let y=0;y<h/flat;y+=512)for(let x=0;x<1024;x+=512)q.drawImage(p.i,x,y,512,512);q.restore();q.globalAlpha=h>200?.8:.38;q.fillStyle=B.tint;q.fillRect(0,0,1024,h);q.globalAlpha=1}
    /* a street you walk up and down: slanted paving that gets bigger towards you, so it lies flat */
    if(h>200){const ys=[0,34,80,142,226,h];for(let r=0;r<5;r++)for(let i=-3;i<8;i++){const a=ys[r],b=ys[r+1],sl=.62,x=i*256+(r%2)*128;q.beginPath();q.moveTo(x-a*sl,a);q.lineTo(x+256-a*sl,a);q.lineTo(x+256-b*sl,b);q.lineTo(x-b*sl,b);q.closePath();q.fillStyle=((i%4+4)%4+r)%3?"rgba(255,240,220,.05)":"rgba(10,4,30,.09)";q.fill();q.lineWidth=2+r*.6;q.strokeStyle="rgba(12,5,30,.34)";q.stroke()}}
    const l=q.createLinearGradient(0,0,0,h);l.addColorStop(0,"rgba(255,240,210,.20)");l.addColorStop(.2,"rgba(255,240,210,0)");l.addColorStop(.55,"rgba(10,4,30,.06)");l.addColorStop(1,"rgba(10,4,30,.55)");q.fillStyle=l;q.fillRect(0,0,1024,h);return street}

  /* ---------- people ---------- */
  /* which drawing somebody is in: [sheet, frame, how many frames]. Guests have fewer drawings than the family */
  function look(p){
    const f=info[p.pid],d=p.face<0?"-l":"-r",fam=f.fam,a=p.act,still=fam?["stop"+d,2,3]:["stand"+d,!reduce()&&(S.t*.6+p.i*.3)%1>.5?1:0,2];
    if(p.st==="down")return fam?["hit"+d,p.down>1?0:1,4]:["fight"+d,3,4];if(p.stun>0)return ["fight"+d,3,4];
    if(S.won&&S.t-S.endT>.4)return fam?["special"+d,1,3]:["moves"+d,3,4];
    if(a){if(a.k==="super")return fam?["special"+d,a.t<.28?0:a.t<.6?1:2,3]:["fight"+d,a.t<.28?0:1,4];if(a.k==="air")return ["fight"+d,2,4];if(a.k==="hit")return a.t<[.04,.04,.09][a.n]?["fight"+d,0,4]:["fight"+d,a.n===2?2:1,4]}
    const air=S.cab==="fight"?p.h>4:!p.on,vy=S.cab==="fight"?-(p.vh||0):p.vy;if(air)return fam?["jump"+d,vy<-420?1:vy<160?2:3,5]:["moves"+d,3,4];
    if(p.duck)return fam?["jump"+d,4,5]:["stand"+d,0,2];
    if(Math.hypot(p.vx,p.vz||0)>55)return fam?["run"+d,Math.floor(p.run/56)%6,6]:["moves"+d,Math.floor(p.run/66)%3,4];
    if(S.cab==="soak"&&p.in.ah)return ["fight"+d,p.aim[1]<-.5?0:1,4];if(S.cab==="fight"&&S.locked&&!S.over)return ["fight"+d,0,4];return still;
  }
  function person(p,x,y,size){
    const f=info[p.pid],l=look(p),c=cut(sheet(f,l[0]),l[1],l[2],{c:f.color})||cut(sheet(f,f.fam?"stop-r":"stand-r"),0,f.fam?3:2,{c:f.color}),sq=!f.fam&&p.duck?.66:1;
    if(p.st==="down"&&!reduce())g.globalAlpha=clamp(p.down*1.4,0,1);put(c,x,y,size*(f.fam&&window.GN_AV&&GN_AV.cell?GN_AV.cell(f.av,l[0]):1),{sy:sq,a:p.st==="down"?clamp(p.down*1.4,.05,1):1});g.globalAlpha=1;
    if(p.inv>.2&&p.st==="on"&&p.inv<9){g.save();g.globalAlpha=Math.min(.75,p.inv);g.strokeStyle="#bff3ff";g.lineWidth=5;oval(x,y-size*.4,size*.34,size*.5);g.stroke();g.fillStyle="rgba(150,230,255,.14)";g.fill();g.restore()}
    return size*.86*sq;
  }

  /* ---------- Skeeters ---------- */
  function pod(p){
    const f=info[p.pid],x=p.x,y=p.y,tilt=clamp(p.vx/690,-1,1)*.24;g.save();g.translate(x,y);g.rotate(tilt);if(p.st==="down")g.globalAlpha=clamp(p.down,.05,1);
    const fl=reduce()?1:.8+Math.sin(S.t*38+p.i)*.2;[-24,24].forEach(k=>{const l=g.createLinearGradient(0,34,0,34+46*fl);l.addColorStop(0,"#fff6c8");l.addColorStop(.4,"#ff9a3a");l.addColorStop(1,"rgba(255,80,40,0)");g.fillStyle=l;g.beginPath();g.moveTo(k-9,32);g.lineTo(k+9,32);g.lineTo(k,36+46*fl);g.fill()});
    g.lineJoin="round";g.lineWidth=5;g.strokeStyle=INK;g.fillStyle=f.color;
    g.beginPath();g.moveTo(0,-62);g.quadraticCurveTo(30,-44,34,-6);g.lineTo(66,26);g.lineTo(62,40);g.lineTo(26,34);g.lineTo(-26,34);g.lineTo(-62,40);g.lineTo(-66,26);g.lineTo(-34,-6);g.quadraticCurveTo(-30,-44,0,-62);g.closePath();g.fill();g.stroke();
    g.fillStyle="rgba(255,255,255,.35)";g.beginPath();g.moveTo(-6,-52);g.quadraticCurveTo(-26,-34,-28,-6);g.lineTo(-20,-6);g.quadraticCurveTo(-18,-34,-6,-52);g.fill();
    g.fillStyle=INK;[-58,58].forEach(k=>{g.fillRect(k-4,6,8,22)});
    /* whoever is flying it, looking out of the window */
    g.save();g.beginPath();g.arc(0,2,27,0,TAU);g.fillStyle="#bfeaff";g.fill();g.clip();const c=cut(sheet(f,f.fam?"stop-r":"stand-r"),f.fam?2:0,f.fam?3:2);if(c){const k=.62;g.drawImage(c,-(c.width/2)*k,-(38+PAD)*k-16,c.width*k,c.height*k)}g.fillStyle="rgba(255,255,255,.22)";g.beginPath();g.ellipse(-11,-9,8,13,.6,0,TAU);g.fill();g.restore();
    g.beginPath();g.arc(0,2,27,0,TAU);g.lineWidth=4;g.stroke();g.restore();
    if(p.st!=="on")return;if(p.shield||p.inv>.2){g.strokeStyle=p.shield?"#8dffb0":"#bff3ff";g.lineWidth=5;g.globalAlpha=p.shield?.9:Math.min(.8,p.inv);oval(x,y,76,76);g.stroke();g.globalAlpha=1}
    tag(x,y+(y>800?-88:72),p.pid);
  }
  function bug(e){
    if(e.t<=0&&e.st==="in")return;const r=e.x<800!==(e.st==="dive"&&e.vx<0),p=pic("games/art/bots"+(r?"-r":"")+".webp"),tank=e.k==="tank",size=tank?148:122,o=tank?{line:"#ffd23a"}:{hue:HUES[e.look],line:"#fff8e6"},cell=BOT[e.k],bob=reduce()?0:Math.sin(S.t*30+e.id*2)*.05;
    if(e.st==="dive")orb(e.x,e.y,84,"#ff5a3a",.55);put(cut(p,cell,4,o),e.x,e.y,size,{mid:1,rot:e.rot,sy:1+bob});if(e.flash>0)put(cut(p,cell,4,{white:1}),e.x,e.y,size,{mid:1,rot:e.rot,a:.75});
    if(tank&&e.st==="line"&&S.t%2<.1)orb(e.x,e.y,60,"#ffd23a",.4);
  }
  function crown(x,y,k){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle="#ffd23a";g.strokeStyle=INK;g.lineWidth=5;g.lineJoin="round";g.beginPath();g.moveTo(-36,18);g.lineTo(-44,-22);g.lineTo(-20,-4);g.lineTo(0,-34);g.lineTo(20,-4);g.lineTo(44,-22);g.lineTo(36,18);g.closePath();g.fill();g.stroke();g.fillStyle="#ff5fb0";oval(0,4,7,7);g.fill();g.restore()}
  function boss(b,x,y,size,mid,mode){
    const a=mode==="tired"?2:mode==="hit"?1:0,sh=S.shake>0&&!reduce()&&b.flash>0?Math.sin(S.t*90)*4:0;let o={mid};
    if(b.m==="dead"){o.a=clamp(1.5-(S.t-(S.endT||S.t))*.9,0,1);o.rot=(S.t-(S.endT||S.t))*.25;if(o.a<=0)return}
    if(b.id==="queen"){const p=pic("games/art/bots.webp"),bob=reduce()?0:Math.sin(S.t*26)*.03;orb(x,y,size*.7,"#c43ae0",.5);put(cut(p,1,4,{hue:"#b04af0",line:"#ffd23a"}),x+sh,y,size,Object.assign({sy:1+bob},o));if(b.flash>0&&b.m!=="dead")put(cut(p,1,4,{white:1}),x+sh,y,size,{mid,a:.55});if(b.m!=="dead")crown(x-size*.1,y-size*.36,size/300);return}
    const right=b.face>0&&b.id!=="danfo",p=pic("games/art/boss-"+b.id+(right?"-r":"")+".webp"),flip=b.face>0&&b.id==="danfo"?-1:1,go=(c,o)=>{if(!c)return;g.save();g.translate(x+sh,0);g.scale(flip,1);put(c,0,y,size,o);g.restore()};
    go(cut(p,a,3,{line:"#ffd23a",res:512}),o);if(b.flash>0&&b.m!=="dead")go(cut(p,a,3,{white:1,res:512}),{mid,a:.5});
  }
  function bugs(dt){
    const B=S.B;place(B,.62);
    if(!stars.length)for(let i=0;i<70;i++)stars.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.7});g.fillStyle="#fff";stars.forEach(s=>{if(!reduce())s.y=(s.y+dt*170*s.z)%H;g.globalAlpha=s.z*.6;g.fillRect(s.x,s.y,2.5,5+s.z*12)});g.globalAlpha=1;
    if(S.wind&&!reduce()){g.strokeStyle="rgba(255,235,200,.22)";g.lineWidth=3;for(let i=0;i<12;i++){const x=(i*317+S.t*S.wind*7)%1900,y=(i*173)%860+20;const q=((x%1900)+1900)%1900-150;g.beginPath();g.moveTo(q,y);g.lineTo(q+S.wind*1.6,y+4);g.stroke()}}
    const b=S.boss;if(b&&b.m==="rush"&&b.t<1.75){g.fillStyle="rgba(255,70,60,"+(.16+(b.t<1?b.t*.16:0))+")";g.fillRect(b.tx-125,0,250,H);g.fillStyle="#ffd23a";[250,450,650].forEach(y=>{g.beginPath();g.moveTo(b.tx-34,y);g.lineTo(b.tx+34,y);g.lineTo(b.tx,y+44);g.fill()})}
    S.puffs.forEach(f=>{const y=f.y-f.t*1150;const l=g.createLinearGradient(0,y-90,0,y+150);l.addColorStop(0,"rgba(190,255,150,0)");l.addColorStop(.3,"rgba(190,255,150,.85)");l.addColorStop(1,"rgba(120,230,140,0)");g.fillStyle=l;g.fillRect(0,y-90,W,240)});
    S.gifts.forEach(q=>gift(q.x,q.y,q.k,q.t));S.bugs.forEach(bug);if(b)boss(b,b.x,b.y,b.id==="queen"?350:330,1,b.m==="float"||b.m==="in"?"wait":"hit");
    S.shots.forEach(s=>{const c=(info[s.p.pid]||{}).color||"#fff";g.fillStyle=c;round(s.x-6,s.y-20,12,40,6);g.fill();g.fillStyle="#fff";round(s.x-2.5,s.y-16,5,30,3);g.fill()});
    S.stings.forEach(s=>{orb(s.x,s.y,s.r*2.6,"#ff4a2a",.8);g.fillStyle=INK;oval(s.x,s.y,s.r+4,s.r+4);g.fill();g.fillStyle="#ff6a3a";oval(s.x,s.y,s.r,s.r);g.fill();g.fillStyle="#fff3c0";oval(s.x,s.y,s.r*.5,s.r*.5);g.fill()});
    S.order.forEach(k=>{const p=S.players[k];if(p.st==="on"||p.st==="down")pod(p)});
  }
  /* what you can pick up, always on the same yellow badge so everybody knows to grab it */
  function gift(x,y,k,t){
    const b=reduce()?0:Math.sin(t*4)*5;y+=b;orb(x,y,62,"#ffd23a",.55);g.fillStyle=INK;oval(x,y,35,35);g.fill();g.fillStyle="#ffd23a";oval(x,y,31,31);g.fill();g.save();g.translate(x,y);g.fillStyle=g.strokeStyle=INK;g.lineWidth=5;g.lineCap=g.lineJoin="round";
    if(k==="heart"){g.fillStyle="#e8334a";g.beginPath();g.moveTo(0,18);g.bezierCurveTo(-28,-2,-16,-22,0,-8);g.bezierCurveTo(16,-22,28,-2,0,18);g.fill()}
    else if(k==="wide"||k==="triple")[-13,0,13].forEach((d,i)=>{g.beginPath();g.moveTo(d*.4,14);g.lineTo(d,-14);g.stroke()});
    else if(k==="quick"){g.beginPath();g.moveTo(5,-19);g.lineTo(-11,3);g.lineTo(0,3);g.lineTo(-5,19);g.lineTo(12,-4);g.lineTo(1,-4);g.closePath();g.fill()}
    else if(k==="shield"){g.beginPath();g.moveTo(0,-19);g.lineTo(16,-12);g.quadraticCurveTo(16,12,0,20);g.quadraticCurveTo(-16,12,-16,-12);g.closePath();g.fill()}
    else if(k==="big"){g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(20,8,0,19);g.quadraticCurveTo(-20,8,0,-20);g.fill()}
    else if(k==="disc"){oval(0,0,20,20);g.fill();g.fillStyle="#ffd23a";oval(0,0,7,7);g.fill()}
    g.restore();
  }

  /* ---------- Take It Outside ---------- */
  const fx=x=>x-S.cam,fy=z=>620+z;
  function fight(){
    const B=S.B;place(B,.28);const s=ground(B,345),o=-(S.cam%1024);for(let x=o;x<W;x+=1024)g.drawImage(s,x,555);g.fillStyle="rgba(10,4,24,.5)";g.fillRect(0,549,W,8);g.fillStyle="rgba(255,240,210,.55)";g.fillRect(0,557,W,4);
    /* the end of each block, so you can see the street go by */
    for(let r=0;r<4;r++)for(let k=0;k<3;k++){const x=fx(r*1500+k*500+90);if(x<-80||x>W+80)continue;g.fillStyle=INK;g.fillRect(x-5,300,10,260);orb(x,296,120,"#ffcf7a",.55);g.fillStyle="#fff1c8";oval(x,296,19,19);g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke()}
    S.rings.forEach(r=>{const k=r.t/.45;g.save();g.globalAlpha=1-k;g.strokeStyle=r.c?"#ffd23a":"#ffffff";g.lineWidth=16*(1-k)+3;oval(fx(r.x),fy(r.z),r.r*k,r.r*k*.5);g.stroke();g.restore()});
    const b=S.boss;
    if(b&&b.warn){const k=clamp(b.t/.95,0,1),x=fx(b.warn[0]),y=fy(b.warn[1]);g.fillStyle="rgba(255,60,50,.25)";oval(x,y,b.warn[2],b.warn[2]*.62);g.fill();g.fillStyle="rgba(255,60,50,.45)";oval(x,y,b.warn[2]*k,b.warn[2]*.62*k);g.fill();g.strokeStyle="#ffd23a";g.lineWidth=5;oval(x,y,b.warn[2],b.warn[2]*.62);g.stroke()}
    if(b&&b.m==="charge"&&b.lane){const y=fy(b.z);g.fillStyle="rgba(255,60,50,.35)";g.fillRect(b.face>0?fx(b.x):0,y-34,b.face>0?W-fx(b.x):fx(b.x),68);g.fillStyle="#ffd23a";for(let i=1;i<8;i++){const x=fx(b.x)+b.face*i*190;g.beginPath();g.moveTo(x,y-22);g.lineTo(x+b.face*30,y);g.lineTo(x,y+22);g.fill()}}
    const all=[];S.boxes.forEach(q=>{if(q.hp>0)all.push([q.z,()=>crate(fx(q.x),fy(q.z))])});S.items.forEach(q=>all.push([q.z,()=>{shadow(fx(q.x),fy(q.z),34);gift(fx(q.x),fy(q.z)-46,q.k,q.t)}]));
    S.foes.forEach(e=>all.push([e.z,()=>foe(e,fx(e.x),fy(e.z)-e.h,fy(e.z))]));
    if(b)all.push([b.z,()=>{shadow(fx(b.x),fy(b.z),130,.5);boss(b,fx(b.x),fy(b.z)+6,430,0,b.m==="tired"?"tired":b.m==="slam"||b.m==="charge"&&!b.lane||b.m==="call"?"hit":"wait");if(b.m==="tired")words2("Now!",fx(b.x),fy(b.z)-400)}]);
    S.order.forEach(k=>{const p=S.players[k];if(p.st!=="on"&&p.st!=="down")return;all.push([p.z+.1,()=>{const x=fx(p.x),y=fy(p.z);shadow(x,y,54);if(p.act&&p.act.k==="super")orb(x,y-100,230,info[k].color,.8);const h=person(p,x,y-p.h,236);swing(p,x,y-p.h);if(p.st==="on")tag(x,y-p.h-h-20,k)}])});
    all.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
    if(S.go&&!S.over&&(reduce()||S.t%1<.65))arrow();
  }
  const words2=(t,x,y)=>{font(44,1);g.textAlign="center";g.lineWidth=10;g.lineJoin="round";g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle="#7dff8a";g.fillText(t,x,y)};
  function arrow(){g.save();g.translate(1440,330);font(58,1);g.textAlign="right";g.textBaseline="middle";g.lineWidth=14;g.lineJoin="round";g.strokeStyle=INK;g.strokeText("Go",-10,0);g.fillStyle="#ffd23a";g.fillText("Go",-10,0);g.beginPath();g.moveTo(10,-20);g.lineTo(60,-20);g.lineTo(60,-44);g.lineTo(116,0);g.lineTo(60,44);g.lineTo(60,20);g.lineTo(10,20);g.closePath();g.stroke();g.fill();g.restore()}
  /* the streak of a punch or a kick, right where it lands */
  function swing(p,x,y){const a=p.act;if(!a||a.k==="super")return;const t=a.k==="air"?.5:(a.t-[.05,.05,.11][a.n])/.14;if(t<0||t>1)return;const big=a.k==="air"||a.n===2,r=big?92:66;g.save();g.translate(x+p.face*(big?58:52),y-(a.k==="air"?70:big?112:118));g.scale(p.face,1);g.globalAlpha=(1-t)*.9;g.strokeStyle=big?"#ffd23a":"#ffffff";g.lineWidth=big?18:11;g.lineCap="round";g.beginPath();g.arc(0,0,r,-1+t*.5,.75+t*.5);g.stroke();g.restore()}
  function crate(x,y){shadow(x,y,54);g.fillStyle="#b5763a";g.strokeStyle=INK;g.lineWidth=5;round(x-44,y-78,88,80,8);g.fill();g.stroke();g.strokeStyle="#7a4a20";g.lineWidth=8;g.beginPath();g.moveTo(x-34,y-68);g.lineTo(x+34,y-10);g.moveTo(x+34,y-68);g.lineTo(x-34,y-10);g.stroke();g.strokeStyle="#e0a860";g.lineWidth=4;round(x-37,y-71,74,66,5);g.stroke()}
  function foe(e,x,y,base){
    const f=e.f,wind=e.st==="wind"||e.wind,right=e.face>0,p=pic("games/art/bots"+(right?"-r":"")+".webp"),cell=BOT[e.k],size=f.size*1.12,fall=e.st==="fall",rot=fall?clamp((e.vx||0)*.0016,-.9,.9)*(e.h>0?1:.35):e.k==="roll"&&(e.go||e.st==="hit")?0:0,sh=wind&&!reduce()?Math.sin(S.t*70)*3:0,hop=e.st==="walk"&&!f.air&&!reduce()?Math.abs(Math.sin(S.t*9+e.id))*5:0;
    if(x<-160||x>W+160)return;shadow(x,base==null?y:base,size*.3);if(wind)orb(x,y-size*.4,size*.75,"#ff5a2a",.75);
    const air=S.cab==="soak"&&e.k==="fly";put(cut(p,cell,4,{line:wind?"#ff7a4a":"#fff8e6"}),x+sh,y-hop,size,{rot,mid:air});if(e.flash>0)put(cut(p,cell,4,{white:1}),x+sh,y-hop,size,{rot,mid:air,a:.7});
    if(wind){const yy=y-size-14;g.fillStyle=INK;oval(x,yy,23,23);g.fill();g.fillStyle="#ff5a2a";oval(x,yy,19,19);g.fill();g.fillStyle="#fff";g.fillRect(x-3.5,yy-12,7,14);g.fillRect(x-3.5,yy+5,7,7)}
    if(e.hp<(e.max||f.hp)&&!fall&&S.cab==="fight"){g.fillStyle=INK;g.fillRect(x-32,y-size-2,64,9);g.fillStyle="#ff5a4a";g.fillRect(x-30,y-size,60*clamp(e.hp/e.max,0,1),5)}
  }

  /* ---------- Soak City ---------- */
  function soak(){
    const B=S.B,D=S.road,c=S.cam,F=S.FLOOR;place(B,.3);
    /* down in the gaps */
    const l=g.createLinearGradient(0,F,0,H);l.addColorStop(0,"rgba(30,6,20,.55)");l.addColorStop(1,"rgba(255,110,40,.75)");g.fillStyle=l;g.fillRect(0,F+20,W,H-F-20);
    const s=ground(B,175);D.s.forEach(q=>{const a=Math.max(-20,q.x-c),b=Math.min(W+20,q.x+q.w-c);if(b<=a)return;g.save();g.beginPath();g.rect(a,F-8,b-a,190);g.clip();for(let x=-(((c%1024)+1024)%1024);x<b;x+=1024)if(x+1024>a)g.drawImage(s,x,F-8);g.restore();g.fillStyle="rgba(255,244,214,.85)";g.fillRect(a,F-8,b-a,5);g.fillStyle="rgba(20,8,30,.55)";g.fillRect(a,F+24,b-a,4);
      const prev=D.s.some(o=>Math.abs(o.x+o.w-q.x)<3),next=D.s.some(o=>Math.abs(q.x+q.w-o.x)<3);g.fillStyle=INK;if(!prev&&q.x-c>-20)g.fillRect(q.x-c,F-8,7,190);if(!next&&q.x+q.w-c<W+20)g.fillRect(q.x+q.w-c-7,F-8,7,190)});
    D.p.forEach(q=>{const x=q.x-c;if(x>W||x+q.w<0)return;g.fillStyle="rgba(10,4,24,.35)";g.fillRect(x+14,q.y+24,q.w-28,8);g.fillStyle=INK;round(x-4,q.y-6,q.w+8,34,9);g.fill();g.fillStyle="#c98a4a";round(x,q.y-2,q.w,26,6);g.fill();g.fillStyle="#f0bd7a";g.fillRect(x+5,q.y-1,q.w-10,6);g.fillStyle="rgba(90,50,20,.6)";for(let k=52;k<q.w-10;k+=52)g.fillRect(x+k,q.y+5,3,18)});
    S.gifts.forEach(q=>gift(q.x-c,q.y,q.k,q.t));S.foes.forEach(e=>foe(e,e.x-c,e.y,e.k==="fly"?F:e.y));
    const b=S.boss;if(b){shadow(b.x-c,F,120,.5);boss(b,b.x-c,b.y+4,350,0,["lob","aim","call","hop"].includes(b.m)||b.m==="wave"&&b.t>.2?"hit":b.hp<b.max*.18?"tired":"wait");if(b.m==="wave"&&b.t>0&&!b.n)orb(b.x-c+b.face*110,F-40,110,"#ff7a2a",.9)}
    S.order.forEach(k=>{const p=S.players[k];if(p.st!=="on"&&p.st!=="down")return;const x=p.x-c,h=person(p,x,p.y+3,186);if(p.st==="on"){soaker(p,x,p.y);tag(x,p.y-h-18,k)}});
    S.shots.forEach(q=>{const x=q.x-c;g.strokeStyle="rgba(90,205,255,.75)";g.lineWidth=q.r*1.1;g.lineCap="round";g.beginPath();g.moveTo(x-q.vx*.022,q.y-q.vy*.022);g.lineTo(x,q.y);g.stroke();g.fillStyle="#e9fbff";oval(x,q.y,q.r*.62,q.r*.62);g.fill()});
    S.embers.forEach(q=>{const x=q.x-c,r=q.r;orb(x,q.y,r*2.8,"#ff5a1a",.9);if(q.low){const f=reduce()?0:Math.sin(S.t*22+q.x*.1)*7;g.fillStyle=INK;flame(x,F-4,r*1.12+3,r*2.5+f+5);g.fillStyle="#ff6a1a";flame(x,F-5,r*1.05,r*2.4+f);g.fillStyle="#ffd84a";flame(x,F-5,r*.62,r*1.5+f*.5)}else{g.fillStyle=INK;oval(x,q.y,r+4,r+4);g.fill();g.fillStyle="#ff6a1a";oval(x,q.y,r,r);g.fill();g.fillStyle="#ffe27a";oval(x,q.y,r*.55,r*.55);g.fill()}});
    S.waves.forEach(w=>{const x=w.x-c;g.fillStyle="rgba(70,180,255,.72)";g.beginPath();g.moveTo(x-900,H);g.lineTo(x-900,430);for(let i=0;i<=9;i++)g.lineTo(x-900+i*88,400+Math.sin(i*1.3+S.t*14)*26);g.quadraticCurveTo(x+60,300,x+20,430);g.quadraticCurveTo(x-60,470,x-20,H);g.fill();g.strokeStyle="#f2fdff";g.lineWidth=16;g.lineCap="round";g.beginPath();for(let i=0;i<=9;i++){const X=x-900+i*88,Y=400+Math.sin(i*1.3+S.t*14)*26;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.quadraticCurveTo(x+60,300,x+20,430);g.stroke()});
    if(!b&&!S.over&&S.t>1.5&&S.t<5)arrow();
  }
  const flame=(x,y,r,h)=>{g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x-r*1.1,y-h*.5,x-r*.3,y-h*.7);g.quadraticCurveTo(x-r*.1,y-h*.55,x+r*.1,y-h);g.quadraticCurveTo(x+r*1.3,y-h*.45,x+r,y);g.closePath();g.fill()};
  function soaker(p,x,y){const a=Math.atan2(p.aim[1],p.aim[0]*p.face),c=info[p.pid].color;g.save();g.translate(x+p.face*16,y-(p.duck?52:80));g.scale(p.face,1);g.rotate(a);g.strokeStyle=INK;g.lineWidth=4;g.fillStyle=c;round(-6,-9,48,16,5);g.fill();g.stroke();g.fillStyle="#5ad0ff";round(2,-22,24,15,6);g.fill();g.stroke();g.fillStyle="#fff";round(40,-6,13,10,3);g.fill();g.stroke();g.fillStyle=c;round(-2,5,11,15,4);g.fill();g.stroke();g.restore()}

  /* ---------- Pack the Trunk: everybody's trunk, side by side ---------- */
  function trunk(){
    const C=A.CABS.trunk,l=S.order,n=l.length;place(S.B,.6);const cols=n<=4?n:n<=8?Math.ceil(n/2):Math.ceil(n/3),rows=Math.ceil(n/cols),cw=Math.min(480,(W-60)/cols),ch=Math.min(690,(H-190)/rows),x0=(W-cw*cols)/2,y0=150+(H-190-ch*rows)/2;
    l.forEach((k,i)=>{
      const p=S.players[k],f=info[k],x=x0+(i%cols)*cw+10,y=y0+Math.floor(i/cols)*ch+8,w=cw-20,h=ch-16,done=p.k>=S.trunks,T=S.set[Math.min(p.k,S.trunks-1)],pop=clamp(1-(S.t-(p.at||-9))/.5,0,1);
      g.fillStyle=INK;round(x-4,y-4,w+8,h+8,22);g.fill();g.fillStyle="#fff4dc";round(x,y,w,h,18);g.fill();g.fillStyle=f.color;round(x,y,w,54,18);g.fill();g.fillRect(x,y+30,w,24);
      const c=cut(sheet(f,f.fam?"stop-r":"stand-r"),f.fam?2:0,f.fam?3:2,{line:"#fff8e6"});if(c){g.save();round(x,y-4,90,58,18);g.clip();g.drawImage(c,x-52,y-24,c.width*.75,c.height*.75);g.restore()}
      font(28);g.fillStyle=f.ink;g.textAlign="left";g.textBaseline="middle";g.fillText(f.name,x+88,y+28,w-100);
      for(let q=0;q<S.trunks;q++){const px=x+w/2+(q-(S.trunks-1)/2)*40,py=y+78;g.fillStyle=INK;round(px-16,py-11,32,22,6);g.fill();g.fillStyle=q<p.k?"#35b56a":q===p.k?"#ffd23a":"#d9c9a8";round(px-13,py-8,26,16,4);g.fill()}
      if(done){words2("Packed!",x+w/2,y+h/2+30);return}
      const s=Math.min((w-40)/T.w,(h-120)/T.h,84),gx=x+(w-s*T.w)/2,gy=y+100+(h-108-s*T.h)/2;g.save();if(pop>0&&!reduce()){g.globalAlpha=1-pop*.6;g.translate(0,-pop*16)}
      g.fillStyle="#2a2430";round(gx-10,gy-10,s*T.w+20,s*T.h+20,14);g.fill();g.fillStyle="#4a4252";for(let a=0;a<T.w;a++)for(let b=0;b<T.h;b++){round(gx+a*s+2,gy+b*s+2,s-4,s-4,6);g.fill()}
      T.wall.forEach(q=>{const X=gx+(q%T.w+.5)*s,Y=gy+(Math.floor(q/T.w)+.5)*s;g.fillStyle="#15130e";oval(X,Y,s*.44,s*.44);g.fill();g.fillStyle="#9a93a5";oval(X,Y,s*.2,s*.2);g.fill()});
      for(const id in p.put){const b=T.bags[id],[bx,by]=p.put[id];g.fillStyle=b.color;b.cells.forEach(q=>{g.fillRect(gx+(bx+q[0])*s+2,gy+(by+q[1])*s+2,s-4+(b.cells.some(o=>o[0]===q[0]+1&&o[1]===q[1])?4:0),s-4+(b.cells.some(o=>o[0]===q[0]&&o[1]===q[1]+1)?4:0))})}
      g.restore();
    });
    const t=Math.max(0,Math.ceil(S.left)),low=t<=15;font(54,1);g.textAlign="center";g.textBaseline="middle";const s=Math.floor(t/60)+":"+String(t%60).padStart(2,"0");g.fillStyle=INK;round(W/2-112,22,224,84,20);g.fill();g.fillStyle=low?"#ff8a6a":"#ffd23a";g.fillText(s,W/2,67);
  }

  /* ---------- sparks and words ---------- */
  function burst(x,y,cols,n,sp,o){if(reduce())n=Math.ceil(n/3);for(let i=0;i<n&&parts.length<340;i++){const a=Math.random()*TAU,v=sp*(.35+Math.random()*.65);parts.push(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.35+Math.random()*.4,r:4+Math.random()*7,c:cols[i%cols.length],g:500},o))}}
  function word(t,x,y,c,px){words.push({t,x,y,c:c||"#ffd23a",px:px||34,a:0});if(words.length>9)words.shift()}
  function event(e){
    const [k,x,y,pid,m]=e,col=(info[pid]||{}).color||"#ffd23a",w=S&&S.cab==="trunk";if(w)return;
    if(k==="pop"){burst(x,y,["#ffd23a","#ff8a3a","#ffffff","#5a5468"],18,430);burst(x,y,["#ffe9a8"],1,0,{r:70,life:.2,g:0,soft:1});if(m>=150)word("+"+m,x,y-20,"#fff3c0",30)}
    else if(k==="hit")burst(x,y,["#ffffff","#ffd23a"],7,330);else if(k==="smack"){burst(x,y,["#ffffff","#ffd23a",col],16,520);burst(x,y,["#fff6cc"],1,0,{r:80,life:.16,g:0,soft:1})}
    else if(k==="tink")burst(x,y,["#ffffff","#9fe6ff"],2,220);else if(k==="hurt")burst(x,y,["#ff4a5a","#ffffff"],12,380);else if(k==="down")burst(x,y-40,[col,"#ffffff"],24,480);
    else if(k==="gift"){burst(x,y,["#ffd23a","#ffffff"],14,330);word(m,x,y-60,"#ffd23a",36)}else if(k==="ready")word("Ready!",x,y-(S.cab==="bugs"?70:200),"#7dff8a",34);
    else if(k==="box")burst(x,y,["#b5763a","#e0a860","#7a4a20"],16,430);else if(k==="bossdown"){for(let i=0;i<6;i++)setTimeout(()=>burst(x+(Math.random()-.5)*230,y+(Math.random()-.5)*200,["#ffd23a","#ff8a3a","#ffffff"],22,560),i*170)}
    else if(k==="slam"||k==="land")burst(x,y,["#e8dcc8","#b8a88c"],k==="slam"?22:4,k==="slam"?460:140);else if(k==="steam"){burst(x,y,["#eafcff","#bfeeff"],14,240,{g:-420,soft:1,r:26});if(m)word("+"+m,x,y-30,"#d9f7ff",28)}
    else if(k==="drip")burst(x,y,["#bfeeff","#6ad0ff"],3,210);else if(k==="splash")burst(x,y,["#bfeeff","#ffffff","#6ad0ff"],30,620);else if(k==="super")burst(x,y,[col,"#ffffff","#ffd23a"],36,760);else if(k==="next")word("I got next!",x,y-(S.cab==="bugs"?80:230),"#ffffff",38);else if(k==="shield")burst(x,y,["#8dffb0","#fff"],14,360);
  }
  function loose(dt){
    const c=S.cam||0;parts.forEach(p=>{p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.t/p.life;if(k<=0){p.dead=1;return}g.globalAlpha=p.soft?k*.55:Math.min(1,k*1.8);g.fillStyle=p.c;const r=p.soft?p.r*(1.25-k*.35):p.r*k+1;oval(p.x-c,p.y,r,r);g.fill()});g.globalAlpha=1;parts=parts.filter(p=>!p.dead);
    words.forEach(w=>{w.a+=dt;const k=w.a/1.1;if(k>=1){w.dead=1;return}g.globalAlpha=Math.min(1,(1-k)*2.5);font(w.px,1);g.textAlign="center";g.textBaseline="middle";g.lineWidth=9;g.lineJoin="round";g.strokeStyle=INK;const x=clamp(w.x-c,110,W-110),y=Math.max(40,w.y-k*54);g.strokeText(w.t,x,y);g.fillStyle=w.c;g.fillText(w.t,x,y)});g.globalAlpha=1;words=words.filter(w=>!w.dead);
  }
  /* the line across the top: how many times the crew can still come back, how far along they are, and the boss */
  function top(){
    if(S.cab==="trunk")return;const b=S.boss;g.textBaseline="middle";
    g.fillStyle="rgba(10,4,24,.72)";round(18,16,66+Math.max(1,S.quarters)*38,58,16);g.fill();
    for(let i=0;i<Math.max(1,S.quarters);i++){const x=50+i*38;g.globalAlpha=S.quarters?1:.35;g.fillStyle=INK;oval(x+8,45,20,20);g.fill();g.fillStyle="#d9dee8";oval(x+8,45,17,17);g.fill();g.fillStyle="#8a93a8";font(18,1);g.textAlign="center";g.fillText("25",x+8,46);g.globalAlpha=1}
    if(b&&b.m!=="in"){const w=620,x=(W-w)/2,k=clamp(b.hp/b.max,0,1);g.fillStyle="rgba(10,4,24,.78)";round(x-16,14,w+32,74,16);g.fill();font(28,1);g.textAlign="center";g.fillStyle="#fff";g.fillText(S.B.bossName,W/2,38);g.fillStyle="#3a2a4a";round(x,60,w,17,8);g.fill();if(k>0){g.fillStyle=k<.35?"#ffd23a":"#ff5a4a";round(x,60,Math.max(14,w*k),17,8);g.fill()}return}
    const t=S.cab==="bugs"?S.wave?"Wave "+S.wave+" of 4":"":S.cab==="fight"?"Block "+Math.min(3,S.room+1)+" of 3":"";
    if(t){font(28,1);const w=g.measureText(t).width+44;g.fillStyle="rgba(10,4,24,.72)";round(W/2-w/2,16,w,54,16);g.fill();g.fillStyle="#fff";g.textAlign="center";g.fillText(t,W/2,44)}
    else if(S.cab==="soak"){const w=460,x=(W-w)/2,k=clamp(S.cam/S.road.arena,0,1);g.fillStyle="rgba(10,4,24,.72)";round(x-20,20,w+40,48,16);g.fill();g.fillStyle="#3a4a6a";round(x,37,w,14,7);g.fill();g.fillStyle="#5ad0ff";round(x,37,Math.max(14,w*k),14,7);g.fill();g.fillStyle="#ff5a4a";oval(x+w,44,13,13);g.fill()}
  }
  const DRAW={bugs,fight,soak,trunk};
  function warm(s,inf){s.order.forEach(k=>{const f=inf[k];(f.fam?["stop","run","jump","fight","hit","special"]:["stand","moves","fight"]).forEach(m=>["-r","-l"].forEach(d=>sheet(f,m+d)))});
    ["games/art/bots.webp","games/art/bots-r.webp","worlds/plates/"+s.B.plate+".webp"].forEach(pic);if(s.B.ground)pic("worlds/ground/"+s.B.ground+".webp");if(s.B.boss&&s.B.boss!=="queen"){pic("games/art/boss-"+s.B.boss+".webp");if(s.B.boss!=="danfo")pic("games/art/boss-"+s.B.boss+"-r.webp")}}
  return {el,cv,event,
    start(s,inf){S=s;info=inf;parts=[];words=[];bgKey=streetKey="";cuts.clear();warm(s,inf);cv.setAttribute("aria-label",A.CABS[s.cab].name)},
    ready(){return !!S&&pic("worlds/plates/"+S.B.plate+".webp").ok&&pic("games/art/bots.webp").ok&&S.order.slice(0,A.CAP).every(k=>sheet(info[k],info[k].fam?"stop-r":"stand-r").ok)},
    draw(s,dt){S=s;const bw=el.clientWidth||1280,dpr=Math.min(2,window.devicePixelRatio||1),w=clamp(Math.round(bw*dpr/2)*2,640,W);if(cv.width!==w){cv.width=w;cv.height=Math.round(w*9/16)}scale=w/W;g.setTransform(scale,0,0,scale,0,0);g.imageSmoothingQuality="medium";g.clearRect(0,0,W,H);g.save();
      if(s.shake>0&&!reduce())g.translate(Math.sin(s.t*71)*s.shake*22,Math.cos(s.t*83)*s.shake*16);DRAW[s.cab](dt);loose(dt);g.restore();top()}
  };
};
})();
