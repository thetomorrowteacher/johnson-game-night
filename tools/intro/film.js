/* The series opening, drawn frame by frame: FILM.draw(g,t) paints the moment t (seconds) at 1920x1080. */
window.FILM=(function(){
"use strict";
const W=1920,H=1080,TAU=Math.PI*2,B=2.6002,S0=.18;
const at=n=>S0+B*n;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},out=x=>1-Math.pow(1-cl(x),4),inn=x=>Math.pow(cl(x),3);
const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const seed=n=>{let s=n*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}};
const I={},cache={};
let g;
const cvs=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingQuality="high";f&&f(x,w,h);return c};
async function load(list){for(const [k,src,trim] of list){const i=new Image();i.src=src;await i.decode();let c=cvs(i.naturalWidth,i.naturalHeight,x=>x.drawImage(i,0,0));
  if(trim){const w=c.width,h=c.height,d=c.getContext("2d").getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>40){if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}
    c=cvs(e-a+2,f-b+2,x=>x.drawImage(i,-a,-b))}I[k]=c}}
/* the shape of a cutout in one colour, softened: used for light behind people, and for silhouettes */
function shape(k,col,blur){const id=k+col+blur;if(cache[id])return cache[id];const s=I[k],q=blur?.25:1,p=blur?blur*3:0,w=Math.ceil((s.width+p*2)*q),h=Math.ceil((s.height+p*2)*q);
  return cache[id]={p,c:cvs(w,h,x=>{const t=cvs(w,h,y=>{y.drawImage(s,p*q,p*q,s.width*q,s.height*q);y.globalCompositeOperation="source-in";y.fillStyle=col;y.fillRect(0,0,w,h)});if(blur)x.filter=`blur(${blur*q}px)`;x.drawImage(t,0,0)})}}
/* a cutout standing at x,y (middle of the feet), h tall */
function sp(k,x,y,h,o={}){const s=I[k],z=h/s.height,w=s.width*z;g.save();g.translate(x,y);if(o.rot){g.translate(0,-h/2);g.rotate(o.rot);g.translate(0,h/2)}g.scale((o.flip?-1:1)*(o.sx||1),o.sy||1);g.globalAlpha*=o.a==null?1:o.a;
  if(o.glow){const q=shape(k,o.glow,o.gb||26),p=q.p*z;g.save();g.globalCompositeOperation="lighter";g.globalAlpha*=o.ga||.8;g.drawImage(q.c,-w/2-p,-h-p,w+p*2,h+p*2);g.restore()}
  if(o.fill){g.drawImage(shape(k,o.fill,0).c,-w/2,-h,w,h)}else g.drawImage(s,-w/2,-h,w,h);
  if(o.shade){g.globalAlpha*=o.sa||.5;g.drawImage(shape(k,o.shade,0).c,-w/2,-h,w,h)}g.restore()}
/* a picture filling the frame. z zoom, cx,cy the point of the picture (0..1) in the middle of the frame */
function pic(k,z=1,cx=.5,cy=.5,o={}){const s=I[k],q=Math.max(W/s.width,H/s.height)*z,w=s.width*q,h=s.height*q;let x=W/2-cx*w,y=H/2-cy*h;x=cl(x,W-w,0);y=cl(y,H-h,0);g.save();if(o.a!=null)g.globalAlpha*=o.a;if(o.rot){g.translate(W/2,H/2);g.rotate(o.rot);g.translate(-W/2,-H/2)}g.drawImage(s,x,y,w,h);g.restore()}
const glow=(x,y,r,c,a=1)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.4,`rgba(${c},${a*.35})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const add=f=>{g.save();g.globalCompositeOperation="lighter";f();g.restore()};
const fill=(c,a=1)=>{g.save();g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,W,H);g.restore()};
const shake=(t,a)=>g.translate(Math.sin(t*61)*a+Math.sin(t*37)*a*.6,Math.cos(t*53)*a+Math.sin(t*29)*a*.5);
const cam=(z,x=W/2,y=H/2,r=0)=>{g.translate(W/2,H/2);g.rotate(r);g.scale(z,z);g.translate(-x,-y)};
function text(s,x,y,px,o={}){g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(o.sk)g.transform(1,0,o.sk,1,0,0);if(o.z)g.scale(o.z,o.z);g.font=`${o.w||400} ${px}px ${o.f||"Bowlby"}`;g.textAlign=o.al||"center";g.textBaseline="middle";g.lineJoin="round";if(o.ls)g.letterSpacing=o.ls+"px";
  if(o.drop){g.fillStyle=o.dc||"#070510";g.strokeStyle=o.dc||"#070510";g.lineWidth=px*.16;g.strokeText(s,0,o.drop);g.fillText(s,0,o.drop)}if(o.st!==0){g.strokeStyle=o.sc||"#070510";g.lineWidth=o.st||px*.14;g.strokeText(s,0,0)}g.fillStyle=o.c||"#fff";g.fillText(s,0,0);g.restore()}
/* ---- painted once ---- */
let neb,noise,dots,scan;
function prep(){
  neb=cvs(1920,1080,(x,w,h)=>{const r=seed(7);x.fillStyle="#05030f";x.fillRect(0,0,w,h);x.globalCompositeOperation="lighter";const s=cvs(480,270,(y)=>{y.globalCompositeOperation="lighter";const cs=["96,30,190","170,40,190","30,70,200","20,130,190","200,40,130"];
      for(let i=0;i<90;i++){const a=r()*480,b=135+Math.sin(a/70)*50+(r()-.5)*150,q=15+r()*65,c=cs[r()*5|0];y.save();y.translate(a,b);y.rotate(r()*3);y.scale(1,.35+r()*.5);const G=y.createRadialGradient(0,0,0,0,0,q);G.addColorStop(0,`rgba(${c},${.1+r()*.16})`);G.addColorStop(1,`rgba(${c},0)`);y.fillStyle=G;y.fillRect(-q,-q,q*2,q*2);y.restore()}});x.drawImage(s,0,0,w,h);
    for(let i=0;i<1500;i++){const z=r();x.fillStyle=`rgba(${200+r()*55|0},${210+r()*45|0},255,${.15+z*z*.85})`;const q=.8+z*z*z*2.6;x.beginPath();x.arc(r()*w,r()*h,q,0,TAU);x.fill()}});
  noise=[0,1,2,3].map(n=>cvs(480,270,(x,w,h)=>{const d=x.createImageData(w,h),r=seed(n+3);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0)}));
  dots=cvs(24,24,x=>{x.fillStyle="#000";for(const [a,b] of [[6,6],[18,18]]){x.beginPath();x.arc(a,b,4.2,0,TAU);x.fill()}});
  scan=cvs(8,6,x=>{x.fillStyle="#000";x.fillRect(0,0,8,2)});
}
const F=n=>Math.floor(n*24);
const statik=(t,a,c)=>{g.save();g.globalAlpha*=a;if(c)g.globalCompositeOperation=c;g.imageSmoothingEnabled=false;g.drawImage(noise[F(t)%4],0,0,W,H);g.restore()};
const half=(a)=>{g.save();g.globalAlpha=a;g.fillStyle=g.createPattern(dots,"repeat");g.fillRect(0,0,W,H);g.restore()};
/* stars and streaks rushing out of a point */
const ST=(()=>{const r=seed(21);return Array.from({length:420},()=>[r()*TAU,.12+r()*1.3,r(),["255,255,255","34,227,255","176,75,255","255,62,165"][r()*4|0],r()])})();
function rush(t,sp0,len,n,x0=W/2,y0=H/2,a=1){add(()=>{g.lineCap="round";for(let i=0;i<n;i++){const [an,rad,ph,c,w]=ST[i];const z=1-((t*sp0*(.6+w*.8)+ph)%1),z2=z+len*(.4+w);const f=620*rad,x=x0+Math.cos(an)*f/z,y=y0+Math.sin(an)*f/z,xa=x0+Math.cos(an)*f/z2,ya=y0+Math.sin(an)*f/z2;if(Math.abs(xa-W/2)>W||Math.abs(ya-H/2)>H)continue;g.strokeStyle=`rgba(${c},${a*cl((1-z)*1.7)})`;g.lineWidth=cl(1.7/z,1,11);g.beginPath();g.moveTo(xa,ya);g.lineTo(x,y);g.stroke()}})}
/* the way in: a square tunnel of light, each frame made of the family's emblem colours */
function tee(x,y,s,c,lw){g.save();g.translate(x,y);g.scale(s,s);g.translate(-205,-160);g.lineWidth=lw/s;g.strokeStyle=c;g.beginPath();[[0,0,406,0,376,46,229,46,229,300,204,320,179,300,179,46,31,46],[36,52,173,52,173,294,126,270,126,98,67,98],[235,52,372,52,341,98,282,98,282,270,235,294]].forEach(p=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()});g.stroke();g.restore()}
const teeFill=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.translate(-205,-160);g.fillStyle=c;g.beginPath();[[0,0,406,0,376,46,229,46,229,300,204,320,179,300,179,46,31,46],[36,52,173,52,173,294,126,270,126,98,67,98],[235,52,372,52,341,98,282,98,282,270,235,294]].forEach(p=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()});g.fill();g.restore()};
function tunnel(t,v){fill("#04020c");add(()=>{glow(W/2,H/2,520,"90,40,255",.55);glow(W/2,H/2,220,"190,250,255",.95);
  const n=26,off=(t*v)%1;for(let i=n;i>=1;i--){const z=(i-off)/3.2,s=1/z;if(z<.1)continue;const a=cl(1.25-z/8),tw=Math.sin((i-off)*.22+t*.7)*.6*Math.min(1,z/3),col=["34,227,255","176,75,255","255,62,165"][((i-Math.floor(t*v))%3+3)%3];
    g.save();g.translate(W/2,H/2);g.rotate(tw);const w=520*s,h=300*s;g.strokeStyle=`rgba(${col},${a*.22})`;g.lineWidth=cl(16*s,3,70);g.strokeRect(-w,-h,w*2,h*2);g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=cl(3.4*s,1,16);g.strokeRect(-w,-h,w*2,h*2);
    const r=seed(i-Math.floor(t*v)+900);for(let k=0;k<9;k++){const e=r()*4|0,q=r()*2-1,l=(.05+r()*.2),X=e<2?q*w:(e==2?-w:w),Y=e<2?(e?h:-h):q*h;g.fillStyle=`rgba(${r()>.5?"255,255,255":col},${a*.8})`;const u=26*s*(.5+r());e<2?g.fillRect(X,Y-u*.2,w*l,u*.4):g.fillRect(X-u*.2,Y,u*.4,h*l)}g.restore()}});rush(t,1.2,.12,130)}
/* rushing lines from the edges, for hits */
function burst(x,y,n,c,r0,seedN,a=1){const r=seed(seedN);g.save();g.globalAlpha*=a;g.fillStyle=c;for(let i=0;i<n;i++){const an=r()*TAU,w=.006+r()*.022,q=r0*(.7+r()*.8);g.beginPath();g.moveTo(x+Math.cos(an)*q,y+Math.sin(an)*q);g.lineTo(x+Math.cos(an-w)*2400,y+Math.sin(an-w)*2400);g.lineTo(x+Math.cos(an+w)*2400,y+Math.sin(an+w)*2400);g.fill()}g.restore()}
/* ---- shots: (seconds in, length) ---- */
function room(t,d){ /* the family on the couch, seen from behind; the TV wakes up and pulls the camera in */
  const on=cl((t-.55)/.12),k=inn((t-2.05)/1.35),z=1+t*.035+k*13;const fl=on*(t<1.1?(Math.sin(t*90)>-.3?1:.35):1);
  g.save();cam(z,mix(W/2,960,cl(k*4)),mix(540,430,cl(k*3+t*.1)));fill("#05040c");g.fillStyle="#0a0818";g.fillRect(-400,-200,2800,1500);
  const wall=g.createRadialGradient(960,430,60,960,430,1250);wall.addColorStop(0,`rgba(40,120,200,${.75*fl})`);wall.addColorStop(.45,`rgba(70,40,150,${.38*fl})`);wall.addColorStop(1,"rgba(6,4,16,0)");g.fillStyle=wall;g.fillRect(-400,-200,2800,1500);
  /* shelves and a lamp, just shapes */
  g.fillStyle=`rgba(8,6,20,.85)`;g.fillRect(90,210,300,22);g.fillRect(90,400,300,22);g.fillRect(1530,210,300,22);g.fillRect(1530,400,300,22);[[110,130,34,80],[150,110,26,100],[182,140,40,70],[300,150,60,60],[120,320,60,80],[230,300,30,100],[266,320,28,80],[1560,120,28,90],[1596,140,34,70],[1740,130,60,80],[1550,330,70,70],[1680,300,26,100],[1712,316,30,84],[1748,308,26,92]].forEach(r=>g.fillRect(...r));
  g.fillStyle="#08061a";g.fillRect(520,150,880,540);g.fillStyle=on?"#0b2c66":"#0a0a14";g.fillRect(540,170,840,473);
  if(on){g.save();g.beginPath();g.rect(540,170,840,473);g.clip();g.translate(960,406);g.scale(.4375,.4375);g.translate(-960,-540);tunnel(t*.6,1.6);const p=1+Math.sin(t*7)*.03;const e=back((t-.75)/.4);if(t>.75)add(()=>{glow(960,520,560,"34,227,255",.5);teeFill(960,530,1.5*p*e,`rgba(120,245,255,${1-k*2>0?1-k*2:0})`)});if(t<1.1)statik(t,.5);g.restore();add(()=>{g.globalAlpha=fl*.5;glow(960,406,900,"60,150,255",.35)})}
  /* couch and backs */
  const bob=i=>Math.sin(t*2.2+i*1.7)*3;const rim=`rgba(70,190,255,1)`;
  [["b-essence",560,300],["b-coral",790,320],["b-ennis",1070,345],["b-eden",1320,322]].forEach(([k2,x,h],i)=>{const j=t>1.75?-Math.abs(Math.sin((t-1.75)*9+i))*9:0;sp(k2,x,1000+bob(i)+j,h*1.18,{glow:"#2fb9ff",ga:fl*.8,gb:20,shade:"#05040f",sa:.72})});
  g.fillStyle="#0b0819";g.beginPath();g.roundRect(330,905,1260,400,60);g.fill();g.strokeStyle=`rgba(70,150,255,${.55*fl})`;g.lineWidth=5;g.beginPath();g.roundRect(330,905,1260,400,60);g.stroke();
  sp("b-sahab",1530,916+(t>1.75?-6:0),190,{glow:"#2fb9ff",ga:fl*.8,gb:18,shade:"#05040f",sa:.45});
  g.restore();if(k>0){add(()=>fill("#9ff3ff",cl((k-.35)*1.1)*.5))}
  if(t<.55){fill("#000",1-t*.6)}else fill("#000",cl(.28-(t-.55)*.4));}
function dive(t,d){const k=t/d;g.save();cam(1+k*.5,W/2,H/2,Math.sin(t*1.4)*.12+k*k*.5);tunnel(t+4,3.2+k*3.4);g.restore();add(()=>{const q=inn(k);glow(W/2,H/2,200+q*1900,"200,250,255",.25+q*.75)});if(t<.25)fill("#c8f8ff",1-t*4);if(k>.85)fill("#fff",(k-.85)/.15)}
function space(t,d){const k=t/d;g.save();cam(1.12-k*.08,W/2+k*60,H/2,-.03+k*.03);g.drawImage(neb,-120,-70,2160,1215);
  /* the corridor through time */
  add(()=>{glow(1560,330,620,"60,110,255",.5);glow(1560,330,170,"210,250,255",1);g.save();g.translate(1560,330);g.scale(1,.72);for(let i=0;i<54;i++){const a=i*.62+t*1.5,r=60+i*17;g.strokeStyle=`rgba(${i%3?"60,190,255":"190,90,255"},${.62-i/110})`;g.lineWidth=2+i*.16;g.beginPath();g.arc(0,0,r,a,a+1.5+Math.sin(i)*.7);g.stroke()}g.restore()});
  g.save();g.beginPath();g.arc(330,1190,520,0,TAU);const e=g.createRadialGradient(480,900,60,330,1190,560);e.addColorStop(0,"#4fb1ff");e.addColorStop(.5,"#1d58b8");e.addColorStop(1,"#071335");g.fillStyle=e;g.fill();g.clip();g.fillStyle="#2f9a57";g.strokeStyle="#0a1430";g.lineWidth=5;[[230,850,170,31],[520,930,190,32],[90,1010,130,33],[350,1090,150,34]].forEach(([x,y,a,n])=>{const q=seed(n),P=[];for(let i=0;i<13;i++){const e=i*TAU/13,m=a*(.45+q()*.75);P.push([x+t*10+Math.cos(e)*m,y+Math.sin(e)*m*.5])}g.beginPath();P.forEach((p,i)=>{const w=P[(i+1)%13],c=[(p[0]+w[0])/2,(p[1]+w[1])/2];i?g.quadraticCurveTo(p[0],p[1],c[0],c[1]):g.moveTo(c[0],c[1])});g.quadraticCurveTo(P[0][0],P[0][1],(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);g.closePath();g.fill();g.stroke()});g.fillStyle="rgba(255,255,255,.55)";[[300,800,190],[120,900,120],[560,1010,170],[640,860,90]].forEach(([x,y,w])=>{g.beginPath();g.roundRect(x-w/2+t*22,y,w,15,8);g.roundRect(x-w/3+t*22,y+20,w*.8,12,6);g.fill()});g.restore();add(()=>{g.lineWidth=16;g.strokeStyle="rgba(120,210,255,.35)";g.beginPath();g.arc(330,1190,528,0,TAU);g.stroke()});
  g.restore();rush(t,.55,.1,120,1560,330,.8);
  /* the ship comes in over our heads and falls away toward the light */
  const q=out(t/1.9),h=mix(1500,455,q)*(1-inn((t-1.9)/.75)*.5),x=mix(820,900,q)+inn((t-1.8)/.8)*330,y=mix(1040,900,q)-Math.sin(t*2)*8-inn((t-1.8)/.8)*200;
  add(()=>{g.globalAlpha=.5;glow(x,y-h*.4,h*1.5,"40,160,255",.4)});sp("ship",x,y,h,{rot:mix(.22,-.07,q)+Math.sin(t*1.7)*.012,glow:"#22e3ff",ga:.45});
  if(t<.45){fill("#fff",1-t/.45)}}
function crew(t,d){const k=t/d;g.save();shake(t,3);cam(mix(1.16,1.04,out(t/1.4)),mix(W/2-70,W/2+20,k),H/2+10);pic("crew",1);add(()=>{const a=.35+Math.sin(t*9)*.1;glow(960,960,520,"34,227,255",a)});g.restore();
  add(()=>{for(let i=0;i<5;i++){const x=((t*900+i*520)%2600)-300;const q=g.createLinearGradient(x-160,0,x+160,0);q.addColorStop(0,"rgba(120,200,255,0)");q.addColorStop(.5,`rgba(${i%2?"190,110,255":"90,220,255"},.13)`);q.addColorStop(1,"rgba(120,200,255,0)");g.fillStyle=q;g.save();g.transform(1,0,-.35,1,200,0);g.fillRect(x-160,0,320,H);g.restore()}});if(t<.2)fill("#bff6ff",.8-t*4)}
/* a name card: eyes first, then the person in their world */
function card(name,role,col,rgb,eyes,ez,scene){return (t,d)=>{const b=.65;
  if(t<b){const k=t/b;fill("#06040f");g.save();burst(W/2,H/2,60,col,520,F(t/ .08|0)+2,.28);const hh=mix(20,460,out(t/.13));const pb=new Path2D(`M-10 ${H/2-hh/2+40}L${W+10} ${H/2-hh/2-40}L${W+10} ${H/2+hh/2-40}L-10 ${H/2+hh/2+40}Z`);g.save();g.clip(pb);ez(k);g.restore();g.strokeStyle=col;g.lineWidth=14;g.stroke(pb);g.restore();if(t<.09)fill("#fff",.8);return}
  t-=b;d-=b;const k=t/d;g.save();shake(t,14*Math.exp(-t*9));scene(t,k);g.restore();
  /* dark side for the name */
  const L=name.length;const v=g.createLinearGradient(0,H,0,H-560);v.addColorStop(0,"rgba(4,2,12,.88)");v.addColorStop(1,"rgba(4,2,12,0)");g.fillStyle=v;g.fillRect(0,H-560,W,560);
  const e=back(t/.26),x=mix(-900,110,cl(e,0,1.06));g.save();g.transform(1,-.035,0,1,0,40);g.fillStyle=col;g.beginPath();const bw=role.length*27+120;g.moveTo(x-200,956);g.lineTo(x+bw,956);g.lineTo(x+bw-40,1022);g.lineTo(x-200,1022);g.fill();text(name,x,850,230,{al:"left",sk:-.12,c:"#fff",drop:16,dc:col,st:30});text(role,x+6,991,40,{al:"left",f:"Orbitron",w:900,c:"#070510",st:0,ls:2});g.restore();
  add(()=>{const q=t/.5;if(q<1){glow(mix(0,W,q),900,500,rgb,.5*(1-q))}});if(t<.08)fill(col,.7);if(d-t<.09)fill("#fff",.5)}}
const eyePic=(k,z,cx0,cx1,cy)=>q=>pic(k,z,mix(cx0,cx1,q),cy);
const cards=[
  card("ENNIS","BUILDS THE IMPOSSIBLE","#ffb21a","255,178,26","eEnnis",eyePic("eEnnis",1.0,.42,.52,.42),(t,k)=>{cam(mix(1.13,1.03,out(t/1.6)),W/2+mix(70,0,k),H/2-20);pic("sEnnis");add(()=>{const p=.5+Math.sin(t*8)*.12;glow(860,640,430,"34,227,255",p*.6);const r=seed(4);for(let i=0;i<46;i++){const a=r()*TAU,q=(r()+t*.55)%1,x=860+Math.cos(a)*(60+r()*330)*(1-q*.4),y=800-q*560;g.fillStyle=`rgba(140,245,255,${(1-q)*.9})`;const u=4+r()*9;g.fillRect(x,y,u,u)}})}),
  card("CORAL","SEES THE WHOLE BOARD","#ff3b30","255,59,48","eCoral",eyePic("eCoral",1.0,.6,.46,.62),(t,k)=>{cam(mix(1.04,1.13,k),W/2+mix(0,60,k),H/2-10);pic("sCoral");add(()=>{glow(1370,300,360,"34,227,255",.3+Math.sin(t*7)*.08);g.strokeStyle="rgba(120,240,255,.9)";g.lineWidth=5;g.lineCap="round";const P=[[1240,350],[1330,270],[1400,330],[1500,230],[1590,290]],n=cl(t/1.1)*4;g.beginPath();P.forEach(([x,y],i)=>{if(i<=n)i?g.lineTo(x,y):g.moveTo(x,y);else if(i-1<n){const f=n-(i-1);g.lineTo(mix(P[i-1][0],x,f),mix(P[i-1][1],y,f))}});g.stroke();P.forEach(([x,y],i)=>{if(i<=n){g.fillStyle="#fff";g.beginPath();g.arc(x,y,10,0,TAU);g.fill()}})})}),
  card("ESSE","FLIES BY THOUGHT","#7dff3a","125,255,58","eEsse",eyePic("eEsse",1.05,.42,.56,.5),(t,k)=>{const r=Math.sin(t*2.6)*.035;cam(1.12,W/2+Math.sin(t*2.6)*36,H/2,r);pic("sEsse");add(()=>{for(let i=0;i<7;i++){const a=t*1.9+i*.9;g.strokeStyle=`rgba(${i%2?"125,255,120":"60,225,255"},.42)`;g.lineWidth=3;g.beginPath();g.ellipse(840,470,420+i*78,120+i*34,Math.sin(i)*.12,a,a+1.5);g.stroke()}});rush(t,1.5,.16,90,1500,240,.75)}),
  card("EDEN","SCORES IN ANY GALAXY","#3aa0ff","58,160,255","eEden",(q)=>{fill("#2a1766");burst(W/2,H/2,40,"#5e2bd0",100,5);sp("eEden",mix(900,1010,q),1720,1900)},(t,k)=>{cam(mix(1.04,1.16,k),W/2+mix(-40,80,k),H/2+mix(0,30,k));pic("sEden");const y=Math.abs(Math.sin(t*6.5));add(()=>{glow(1392,650,190,"34,227,255",.55-y*.35);g.strokeStyle=`rgba(120,240,255,${.8-((t*2.07)%1)*.8})`;g.lineWidth=7;g.beginPath();g.ellipse(1400,880,60+((t*2.07)%1)*260,18+((t*2.07)%1)*70,0,0,TAU);g.stroke()})}),
  card("SAHAB","JUST HERE FOR THE SEAT","#c9b8ff","201,184,255","eSahab",q=>{fill("#1a1330");sp("eSahab",mix(990,930,q),1560,2290)},(t,k)=>{/* everything rattles; the cat does not */
    g.save();shake(t,t>.35&&t<1.5?16:3);cam(1.1);pic("bFwd",1.25,.5,.86);add(()=>{if(t>.35&&t<1.5&&Math.sin(t*40)>0){g.fillStyle="rgba(255,30,60,.22)";g.fillRect(-200,-200,2400,1500)}const r=seed(9);for(let i=0;i<26;i++){const q=(r()+t*1.3)%1,x=r()*W;g.fillStyle=`rgba(255,${180+r()*70|0},90,${1-q})`;g.fillRect(x,q*H*.8,5,14)}});g.restore();sp("catSit",1010,880,760,{sy:1+Math.sin(t*3)*.006,glow:"#22e3ff",ga:.35})})
];
/* ---- quick adventures ----
   The shots of December 24, 2026 (the Chair's back, the dragon, the racers, the boss and the choice) use art that is in the game. Two others are kept from the
   first cut: when Dot's first packs aren't at hand, render.js patch gives this file the old film's frames in OLD, and was() shows those. */
let OLD=null,plain=false;const was=(t,f)=>{const q=OLD&&OLD(t);if(!q)return f();g.setTransform(1,0,0,1,0,0);g.drawImage(q,0,0,W,H);plain=true};
/* one drawing out of a strip of n, standing at x,y */
const strip=(k,n,i,x,y,h,o)=>{const id=k+"#"+i;if(!I[id]){const s=I[k],w=s.width/n;I[id]=cvs(w,s.height,c=>c.drawImage(s,-i*w,0))}sp(id,x,y,h,o)};
const fire=(x,y,t,n,len,sd)=>add(()=>{const r=seed(sd);for(let i=0;i<n;i++){const q=(r()+t*1.9)%1,a=(r()-.5)*.62,z=28+q*150*(.6+r()*.7);g.globalAlpha=(1-q)*.75;glow(x-q*len*(.75+r()*.35),y+Math.sin(a)*q*len+Math.sin(t*20+i)*8,z,q<.12?"255,235,160":q<.6?"255,170,40":"255,60,20",1)}g.globalAlpha=1});
/* somebody is watching all of this. Only ever from behind */
function chairRoom(t,d){const k=t/d;g.save();shake(t,3);pic("chair",1.04+out(k)*.2,mix(.5,.62,k),.42);g.restore();add(()=>{const f=Math.sin(t*70)>.2?1:.55;glow(1420,330,760,"255,40,150",.2*f);glow(1380,420,300,"255,190,220",.18*f)});statik(t,.1,"overlay");const v=g.createLinearGradient(0,0,900,0);v.addColorStop(0,"rgba(4,0,8,.55)");v.addColorStop(1,"rgba(4,0,8,0)");g.fillStyle=v;g.fillRect(0,0,W,H);if(t<.08)fill("#fff",.5);if(d-t<.09)statik(t,.85)}
const scene=(k,t,z=1.05,x=W/2)=>{g.save();cam(z,x,H/2);pic(k);g.restore()};
const quick=[
 (t,d)=>{if(t<.62)return chairRoom(t,.62);t=.2+(t-.62)*1.2;was(at(9)+t,()=>{const k=t/d;scene("wGlitch",t,1.08+k*.05); /* the Static stands up over Neo Memphis */
  const y=mix(620,0,out(t/.7)),c=cvs(960,540,x=>{const j=i=>Math.sin(i*2.7+F(t)*1.9)*7;x.beginPath();
    [[480,24],[540,40],[566,110],[556,170],[640,190],[720,230],[800,170],[850,70],[866,10],[884,72],[918,30],[912,96],[946,76],[912,150],[884,250],[800,340],[700,360],[680,540],[280,540],[260,360],[160,340],[76,250],[48,150],[14,76],[48,96],[42,30],[76,72],[94,10],[110,70],[160,170],[240,230],[320,190],[404,170],[394,110],[420,40]].forEach((p,i)=>x.lineTo(p[0]+j(i),p[1]+j(i+5)));x.closePath();x.save();x.clip();x.imageSmoothingEnabled=false;x.drawImage(noise[F(t)%4],0,0,960,540);x.fillStyle="rgba(50,6,80,.55)";x.fillRect(0,0,960,540);x.restore();x.strokeStyle="#ff3ea5";x.lineWidth=6;x.stroke();x.fillStyle="#fff";[[446,112,-1],[514,112,1]].forEach(([a,b,s])=>{x.beginPath();x.moveTo(a-24,b-8*s);x.lineTo(a+24,b+8*s);x.lineTo(a+14*s,b+16);x.closePath();x.fill()})});
  add(()=>{glow(960,460+y,900,"255,40,150",.4)});const q=seed(F(t)+5);for(let i=0;i<27;i++){const o=q()>.8?(q()-.5)*170:0;g.drawImage(c,0,i*20,960,20,130+o,50+y+i*36,1660,36.5)}add(()=>[901,1019].forEach(x=>glow(x,262+y,120,"255,60,110",.95)));
  [["dEsse",390,1090,640,0],["dEden",640,1110,680,0],["dCoral",1290,1110,690,1],["dEnnis",1560,1100,720,1]].forEach(([q,x,y2,h,f],i)=>{const e=out((t-i*.05)/.35);sp(q,x+(f?1:-1)*(1-e)*900,y2+40-Math.abs(Math.sin(t*6+i))*8,h,{flip:f,glow:"#ff3ea5",ga:.6})})})},
 (t,d)=>{const k=t/d,st=Math.exp(-(((t-.12+3)%.3))*14);g.save();shake(t,16*st);scene("wDnd",t,1.14,W/2-120+k*200); /* a dragon, and everybody who thought it was a small one */
  const x=mix(1640,1430,k),blow=t>.42,y=1130-Math.abs(Math.sin((t-.12)*TAU/.6))*34;add(()=>glow(x,640,760,blow?"255,120,30":"160,80,255",.55));
  strip("dragon",3,blow?1:0,x,y,1130,{rot:blow?-.05:.03,sy:1+st*.02,glow:"#ff7a2a",ga:.55});if(blow)fire(x-560,y-478,t,40,760*out((t-.42)/.35),3);
  [["rEnnis",900,470],["rEsse",660,390],["rCoral",430,450],["rEden",200,450],["cat",20,170]].forEach(([q,x0,h],i)=>{const X=x0+130-k*190;if(q==="cat")sp("fSahab",X,1040-Math.abs(Math.sin(t*13))*60,h,{rot:Math.sin(t*13)*.1});else strip(q,6,F(t*.62+i*.1)%6,X,1050,h,{glow:blow?"#ff9a3a":"#b98cff",ga:.6})});
  g.restore()},
 (t,d)=>{const k=t/d;fill("#0a0626");g.save();const sw=Math.sin(t*4.6);cam(1.06,W/2+sw*26,H/2,sw*.03);pic("wRacer",1.15,.5,.45);rush(t,2.8,.34,260,960,430,1);
  /* the cars from the game, seen from right behind them, with the family at the wheel */
  const car=(q,x,y,h,c,rgb,tilt)=>{const u=h/256;add(()=>{glow(x,y-20*u,250*u,rgb,.75);for(const s of [-1,1]){const l=(170+Math.random()*60)*u,G=g.createLinearGradient(0,y-20*u,0,y+l);G.addColorStop(0,"rgba(255,255,255,.95)");G.addColorStop(.25,`rgba(${rgb},.85)`);G.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=G;g.beginPath();g.moveTo(x+s*92*u-24*u,y-24*u);g.lineTo(x+s*92*u+24*u,y-24*u);g.lineTo(x+s*(92+20)*u,y+l);g.fill()}});
    g.save();g.translate(x,y);g.rotate(tilt*.1);g.lineJoin="round";g.strokeStyle="#07050f";g.lineWidth=9*u;const P=(l,f)=>{g.beginPath();l.forEach(p=>g.lineTo(p[0]*u,p[1]*u));g.closePath();g.fillStyle=f;g.fill();g.stroke()};P([[-190,-58],[190,-58],[150,-8],[-150,-8]],"#17132c");P([[-190,-58],[-232,-128],[-206,-132],[-150,-58]],c);P([[190,-58],[232,-128],[206,-132],[150,-58]],c);
    strip(q,8,tilt<-.25?0:tilt>.25?2:1,0,-30*u,h);P([[-150,-52],[150,-52],[112,14],[-112,14]],c);P([[-104,-40],[104,-40],[84,2],[-84,2]],"#120e26");g.fillStyle="#fff";g.fillRect(-62*u,-28*u,124*u,9*u);g.restore()};
  const b=Math.sin(t*31)*4;car("vEden",mix(760,1130,k)+sw*50,600+b,230,"#3aa0ff","58,160,255",sw);car("vCoral",mix(1240,1500,out(k))+sw*60,770-b,330,"#ff3b30","255,80,60",sw);car("vEsse",mix(150,560,out(t/.9))+sw*70,790+b,350,"#7dff3a","125,255,90",sw);car("vEnnis",mix(1200,980,k)+sw*110,1000-b,520,"#ffb21a","255,180,50",sw);g.restore()},
 (t,d)=>{const k=t/d,hit=t-.38;g.save();if(hit>0)shake(t,26*Math.exp(-hit*7));scene("wSpades",t,1.06);const j=hit>0?Math.exp(-hit*5)*70*Math.abs(Math.sin(hit*13)):0;sp("gEsse",330,960-j,560);sp("gEnnis",1590,1000-j*.6,700);sp("gEden",1270,930-j*.8,540);const up=t<.38?Math.sin(t/.38*1.57)*-70:0;sp("gCoral",820,990+up,820,{rot:t<.38?-.05:.05,glow:"#ffcf7a",ga:.5});
  const T=g.createLinearGradient(0,880,0,1080);T.addColorStop(0,"#19805f");T.addColorStop(1,"#0a3a2e");g.fillStyle=T;g.strokeStyle="#5a3a1a";g.lineWidth=26;g.beginPath();g.ellipse(960,1130,1150,250,0,0,TAU);g.fill();g.stroke();if(hit>0)add(()=>glow(900,910,700*out(hit*3),"255,220,120",.8*Math.exp(-hit*5)));
  const r=seed(12),SU=["♠","A♠","♥","K♠","♦","Q♣"];for(let i=0;i<16;i++){const a=-Math.PI*(.08+.84*r()),v=700+r()*900,z=1+r()*1.6,rr=r()*6;if(hit<=0)continue;const x=900+Math.cos(a)*v*hit*1.5,y=900+Math.sin(a)*v*hit*1.5+hit*hit*650,s=1+hit*z*1.6;g.save();g.translate(x,y);g.rotate(rr+hit*6*(r()-.5));g.scale(s*Math.cos(hit*5+rr)*.4+s*.6,s);g.fillStyle=i%4==3?"#1c2f6e":"#fffaf0";g.strokeStyle="#0b0a14";g.lineWidth=7;g.beginPath();g.roundRect(-46,-64,92,128,12);g.fill();g.stroke();if(i%4!=3){g.fillStyle=/[♥♦]/.test(SU[i%6])?"#d4213d":"#0b0a14";g.font="700 50px DejaVu Sans";g.textAlign="center";g.textBaseline="middle";g.fillText(SU[i%6],0,4)}g.restore()}g.restore()},
 (t,d)=>{const k=t/d;g.save();const hit=t-.62;if(hit>0)shake(t,22*Math.exp(-hit*6));scene("wRun",t,1.15,W/2-60+k*140); /* DJ Feedback turns it all the way up. Nobody stops running */
  const bx=1480,by=1130+Math.sin(t*5)*16,at2=t>.18;add(()=>{glow(bx-60,560,900,"176,75,255",.55);if(at2)for(let i=0;i<7;i++){const q=((t-.18)*1.5+i/7)%1,X=bx-330-q*1300;g.strokeStyle=`rgba(${i%2?"34,227,255":"255,62,220"},${(1-q)*.85})`;g.lineWidth=26*(1-q)+5;g.beginPath();g.arc(X+260,600,240+q*330,Math.PI*.76,Math.PI*1.24);g.stroke()}});
  strip("dj",3,at2?1:0,bx,by,1120,{rot:at2?-.03:.02,glow:"#22e3ff",ga:.5});
  [["jEnnis2",5,1,.0,520,300],["jCoral2",5,1,.13,490,430],["jEsse2",5,1,.26,400,250],["jEden2",5,1,.39,490,360]].forEach(([q,n,fr,dl,h,up],i)=>{const go=p2=>{const p=cl(p2);return[mix(-420,960-i*215,p),1040-Math.sin(p*Math.PI*.86)*up]},p=(t+.28-dl)/1.15,[x,y]=go(p),c=["#ffb21a","#ff3b30","#7dff3a","#3aa0ff"][i];[3,2,1].forEach(m=>{const[a,b]=go(p-m*.05);strip(q,n,fr,a,b,h,{fill:c,a:.24})});strip(q,n,p<.12?0:p<.8?1:3,x,y,h,{rot:(p-.5)*.22,glow:c,ga:.6})});g.restore()},
 (t,d)=>{const k=t/d,p=.5+.5*Math.sin(t*12);scene("wFlaug",t,1.05);fill("#ff0a2c",.1+p*.16);add(()=>{for(const a of [t*5,t*5+Math.PI]){g.save();g.translate(960,60);g.rotate(a);const q=g.createLinearGradient(0,0,0,1300);q.addColorStop(0,"rgba(255,60,60,.5)");q.addColorStop(1,"rgba(255,60,60,0)");g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.lineTo(-260,1300);g.lineTo(260,1300);g.fill();g.restore()}});
  /* everybody blames the cat */const e=i=>back((t-.08-i*.1)/.22);add(()=>glow(960,860,430,"255,240,200",.75));
  sp("pEden",mix(-400,330,e(0)),1130,980,{glow:"#ff5a5a",ga:.5});sp("pEnnis",mix(2400,1585,e(1)),1150,1010,{glow:"#ff5a5a",ga:.5});sp("pEsse",mix(-300,640,e(2)),1060,700);sp("pCoral",mix(2300,1290,e(3)),1060,740,{flip:1});
  sp(t<.75?"loaf":"smug",960,1010,t<.75?300:420,{sy:t>.75&&t<.9?1.07:1})}
];
/* the way in is a decision, asked the way the game asks it: the picture, a white line that runs out, and two answers */
function doors(t,d){was(at(12)+t,()=>doors0(t,d));g.setTransform(1,0,0,1,0,0);const a=out((t-.16)/.25)*(1-inn((t-1.5)/.4));if(a<=0)return;const pk=out((t-1.12)/.16),y=930+(1-a)*60;g.save();g.globalAlpha=a;const G=g.createLinearGradient(0,620,0,H);G.addColorStop(0,"rgba(0,0,0,0)");G.addColorStop(.5,"rgba(0,0,0,.8)");G.addColorStop(1,"rgba(0,0,0,.95)");g.fillStyle=G;g.fillRect(0,620,W,460);
  const l=1500*(1-cl((t-.2)/1.5));g.fillStyle="rgba(255,255,255,.2)";g.fillRect(210,846,1500,6);g.fillStyle="#fff";g.fillRect(W/2-l/2,845,l,8);
  text("Where to?",W/2,775,74,{f:"Figtree",w:800,drop:0,st:12});text("The past",580,y,76,{f:"Figtree",w:800,c:`rgba(255,255,255,${1-pk*.65})`,st:0});text("The future",1340,y,76,{f:"Figtree",w:800,st:0,z:1+pk*.12});if(pk>0){g.fillStyle="#22e3ff";g.fillRect(1340-215*pk,y+56,430*pk,8)}g.restore()}
function doors0(t,d){const k=t/d,z=mix(1.02,1.1,out(t/1.2))+inn((t-1.15)/.85)*3.4;g.save();cam(z,mix(W/2,955,cl(k*2)),mix(H/2,420,inn((t-1)/.9)));pic("doors");g.restore();add(()=>{glow(W/2,H/2-60,700,"34,200,255",.16+.08*Math.sin(t*9));const q=inn((t-1.2)/.8);if(q>0)fill("#dffbff",q)});rush(t,.9+k*2,.12,110,960,470,.6*cl((t-.6)))}
function hush(t){fill("#000");const o=t<.1?.15:t<.36?1:.0;if(o){g.save();g.globalAlpha=1;sp("blink",960,980,760,{});g.restore()}}
function title(t,d){const k=t/d;g.save();shake(t,34*Math.exp(-t*5));g.save();cam(1.2-out(t/5)*.12+inn((t-6.1)/.95)*1.5,W/2,mix(H/2,470,cl((t-6)*2)));g.drawImage(neb,-60,-34,2040,1148);
  const p=out(t/.7);add(()=>{glow(960,430,1050*p,"70,60,255",.75);glow(960,430,640*p,"60,220,255",.75);glow(960,430,340*p,"255,255,255",.55+.45*Math.exp(-t*3));g.save();g.translate(960,430);g.rotate(t*.05);g.globalAlpha=.3;for(let i=0;i<18;i++){g.rotate(TAU/18);g.fillStyle=i%2?"rgba(120,220,255,.55)":"rgba(190,110,255,.45)";g.beginPath();g.moveTo(0,0);g.lineTo(1500,-70);g.lineTo(1500,70);g.fill()}g.restore();
    const r=t*1500;if(r<2200){g.strokeStyle=`rgba(190,250,255,${1-r/2200})`;g.lineWidth=40;g.beginPath();g.arc(960,430,r,0,TAU);g.stroke()}});
  rush(t,.35+3*Math.exp(-t*3),.08+.3*Math.exp(-t*3),170,960,430,.8);
  const s=t<.16?mix(3.4,.94,out(t/.16)):1+(-.06*Math.exp(-(t-.16)*12))+t*.006,lw=1330*s,lh=lw*I.logo.height/I.logo.width;g.save();g.translate(960,372);if(t>.02&&t<.5){const j=(1-t*2)*26;add(()=>{g.globalAlpha=.6;g.drawImage(shape("logo","#ff2a6a",0).c,-lw/2-j,-lh/2,lw,lh);g.drawImage(shape("logo","#22e3ff",0).c,-lw/2+j,-lh/2,lw,lh)})}g.drawImage(I.logo,-lw/2,-lh/2,lw,lh);
  /* light runs over the letters */const q=(t-1.1)/.8;if(q>0&&q<1){if(!cache.lx)cache.lx=cvs(1330,Math.round(1330*I.logo.height/I.logo.width));const x=cache.lx.getContext("2d"),lw2=1330,lh2=cache.lx.height;x.globalCompositeOperation="copy";x.drawImage(I.logo,0,0,lw2,lh2);x.globalCompositeOperation="source-in";const X=mix(-200,lw2+200,q),G=x.createLinearGradient(X-130,0,X+130,60);G.addColorStop(0,"rgba(255,255,255,0)");G.addColorStop(.5,"rgba(255,255,255,.85)");G.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=G;x.fillRect(0,0,lw2,lh2);g.drawImage(cache.lx,-lw/2,-lh/2,lw,lh)}g.restore();g.restore();
  /* the family, looking out at where they are going */
  const gone=inn((t-6)/.8);const e=i=>out((t-.45-i*.09)/.55)-gone*1.15;const v=g.createLinearGradient(0,620,0,H);v.addColorStop(0,"rgba(5,2,18,0)");v.addColorStop(1,`rgba(5,2,18,${.85*(1-gone)})`);g.fillStyle=v;g.fillRect(0,600,W,480);
  [["tCoral",625,500,"#ff3b30"],["tEsse",235,500,"#7dff3a"],["tEden",1690,520,"#3aa0ff"],["tEnnis",1290,530,"#ffb21a"]].forEach(([q,x,h,c],i)=>sp(q,x+Math.sin(t*.8+i)*4,(i==3?1185:1160)+(1-e(i))*760,h,{glow:c,ga:.75,gb:22,flip:i==2}));
  sp("tSahab",955,1105+(1-e(4))*600,330,{glow:"#fff",ga:.5,gb:16});
  const a=back((t-1.3)/.3)*(1-gone);if(t>1.3&&a>0)text("FAMILY GAME NIGHT",960,622,96,{z:a,c:"#ffd23a",drop:9,dc:"#7a1fa8",st:22,sk:-.08});
  g.restore();if(t<.12)fill("#fff",1-t/.12);if(t>6.3)fill("#bff6ff",inn((t-6.3)/.7))}
/* ---- order ---- */
const T=[];let c0=0;const put=(f,end)=>{T.push([c0,end,f]);c0=end};
put(room,3.4);put(dive,at(2));put(space,at(3));put(crew,at(4));cards.forEach((c,i)=>put(c,at(5+i)));quick.forEach((q,i)=>put(q,at(9.5+i/2)));put(doors,at(13)-.48-.12);put(hush,at(13));put(title,at(13)+7.05);
const END=c0;
function draw(ctx,t){g=ctx;plain=false;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
  const s=T.find(x=>t<x[1])||T[T.length-1];g.save();s[2](t-s[0],s[1]-s[0]);g.restore();
  /* finish: vignette, grain, bars that open for the title. An old frame has them already */
  if(plain)return;
  const v=g.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,H*1.12);v.addColorStop(0,"rgba(0,0,10,0)");v.addColorStop(1,"rgba(0,0,10,.5)");g.fillStyle=v;g.fillRect(0,0,W,H);g.save();g.globalCompositeOperation="overlay";g.globalAlpha=.06;g.drawImage(noise[F(t)%4],0,0,W,H);g.restore();
  /* a tear of static on some cuts */
  const near=T.reduce((m,x)=>Math.min(m,Math.abs(t-x[0])),9);if(near<.045&&t>9&&t<33){const r=seed(F(t));for(let i=0;i<7;i++){const y=r()*H,h=12+r()*70;g.drawImage(g.canvas,0,y,W,h,(r()-.5)*150,y,W,h)}}
  const bar=t<at(4)?74:t>=at(13)?0:74*(1-io((t-at(4))/.2));if(bar>0){g.fillStyle="#000";g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar)}}
return {old(f){OLD=f},load,prep,draw,END,T,W,H};
})();
