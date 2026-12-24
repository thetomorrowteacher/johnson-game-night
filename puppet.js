/* Makes a drawing move: breathing, shoulders, a turning head, hair that follows late, blinking, eyes that widen, a jaw that talks.
   Dot's drawings are single pictures. This bends one like a puppet, on a net of small triangles, so a face in a decision is alive instead of a slide.

   GN_PUPPET.on(img, {file, act, talk})  the picture becomes a moving one (a canvas in the same place). Gives back the puppet, or null when it can't (no WebGL, reduced motion)
     p.act(name)         play a feeling: a wind-up, the action, and how it settles. ACT below. It goes on from wherever the body is now
     p.swap(src, file)   another drawing of the same person, changed at the fastest point of the move, where nobody sees the cut
     p.talk(seconds)     the jaw and the head go with the words
   RIG says where things are in each drawing, in percent: neck x, neck y, eye x, eye y, other eye x, other eye y, how wide an eye is, mouth x, mouth y, chin y.
   A drawing that isn't in the list still breathes and leans; it just doesn't blink. */
window.GN_PUPPET=(function(){
"use strict";
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const RIG={
 "coral-cinematic-01":[60,33,43,20,55,16,5.5,51,25,32],"coral-dialogue-02":[47,46,48,27,57,25,5,54,36,43],"coral-dialogue-05":[50,140,27,67,57,58,11],
 "coral-dialogue-extended-01":[57,38,39,21,47,20,5,42,29,36],"coral-dialogue-extended-02":[47,48,49,25,57,23,5,55,33,41],"coral-dialogue-extended-04":[62,60,40,33,52,28,6,50,44,55],
 "coral-dialogue-extended-05":[57,65,63,34,77,33,6,76,48,58],"coral-dialogue-extended-06":[57,60,43,25,56,25,6,44,37,49],"coral-expressions-03":[60,55,46,28,62,28,6,53,42,50],
 "coral-expressions-04":[60,55,40,33,57,29,6,50,43,51],"coral-expressions-06":[54,56,45,32,61,31,6,53,44,52],
 "eden-cinematic-basketball-03":[40,48,24,29,38,23,5,35,37,45],"eden-dialogue-off-camera-02":[48,38,50,22,59,20,4,55,31,37],"eden-dialogue-off-camera-04":[47,47,34,36,47,32,5,47,43,48],
 "eden-expressions-03":[43,57,27,32,46,28,6,39,45,53],"eden-expressions-04":[43,58,28,37,45,33,5.5,40,47,54],"eden-expressions-05":[48,60,34.5,40,52,36,6,46,51,56],
 "eden-narrative-portraits-01":[45,36,33,18,47,20,5,39,27,33],"eden-narrative-portraits-02":[50,38,50,20,61,17,4.5,57,27,35],"eden-narrative-portraits-03":[47,43,41,30.5,53,28,5,45,36,41],
 "eden-narrative-portraits-04":[50,60,31.5,32,46.6,26,6,44,42,56],"eden-narrative-portraits-05":[58,62,69.5,28.5,81,30,5,78,44,54],"eden-narrative-portraits-06":[52,62,46,28,62,24.5,6,59,41,51],
 "ennis-expressions-05":[47,53,34.3,27.3,50.3,22.7,6,45,38,47],"ennis-expressions-06":[42,50,28.8,32,43.3,29.5,6,38.7,43.5,51],"ennis-extra-medium-close-02":[53,35,55,19.4,64,18.3,4.5,62,27.4,35],
 "ennis-extra-medium-close-03":[46,38,40,28.5,51,26.3,4.5,48,36,39],"ennis-extra-medium-close-04":[50,66,28,41,43.5,34.5,6,41,51.5,68],"ennis-extra-medium-close-05":[47,68,35.7,36.4,53.5,30.3,6.5,49,48.5,66],
 "ennis-extra-medium-close-06":[55,66,51.5,31.3,66.7,28,6.5,66,44.7,62],"ennis-off-camera-dialogue-01":[45,30,35.5,18.5,48,19.5,5.5,38.7,26.3,31],"ennis-off-camera-dialogue-03":[45,31,43,14.3,55,12.6,5.5,55,20.6,29],
 "essence-cinematic-03":[56,70,57,37.3,77.7,45,5.5,65.4,56.4,66],"essence-dialogue-off-camera-02":[43,47,42,28.5,53.5,26.4,4,48.7,40,47],"essence-dialogue-off-camera-04":[46,47,49.4,33.6,62,36.8,4,52,43,49],
 "essence-glasses-modes-03":[56,60,0,0,0,0,0,66.6,47.4,55],"essence-narrative-portraits-02":[43,44,43.5,24.6,54.5,22.5,4.5,51.6,32.6,40],"essence-narrative-portraits-04":[56,66,55,39.5,74,35,6,66,51,60],
 "essence-narrative-portraits-05":[22,60,16.3,36,0,0,5,10,52,62],"essence-narrative-portraits-06":[57,62,51.7,30,69.4,29.7,5.5,64.8,43.3,54],
 "sahab-cockpit-02":[50,140],"sahab-expressions-03":[51,64,41,36,65.5,36.5,9,56,50.5,60],"sahab-gaze-05":[50,140,37.5,45,85,36,14],"sahab-gaze-06":[60,80,75.5,39,0,0,8,94,53,72],
 "sahab-narrative-portraits-01":[35,45,25,26,43,33,6.5,31,39,44],"sahab-narrative-portraits-05":[42,70,28,39,0,0,8,16.5,53,64],"sahab-narrative-portraits-06":[52,66,38.5,29.5,63,32.2,7.5,47,43.5,58],
 "pair-coral-eden":[50,140],"pair-coral-sahab":[50,140],"pair-eden-sahab":[50,140],"pair-ennis-coral":[50,140],"pair-ennis-sahab":[50,140],"pair-essence-eden":[50,140],"pair-essence-sahab":[50,140],   /* two heads: they breathe and lean together */
 /* the close-ups: one place for everything in all nine drawings of a person */
 "ennis-close":[54,62,46,35,62,33.7,5.5,54,50,59],"coral-close":[55,58,43.5,35,59,33,5.5,52.5,47,54],"essence-close":[54,62,45,39,62.5,39,5,54,51.5,59],"eden-close":[54,64,44,38,62,37,5.5,54,52.5,60],"sahab-close":[57,72,45.5,42.5,74,42,10.5],
 "ennis-worried-big":[47,26,37,15.7,47.5,15,5.5,39,23,27],"coral-worried-big":[57,40,46,24.7,59,25,5,49.6,34.5,39],"essence-worried-big":[58,34,60,22,73,22,4,68,30.5,34],"eden-worried-big":[59.5,36,54,21,70,20,4.5,65,29,33],"sahab-worried-big":[34,43,17.5,24,39,25,7],
 "ennis-shocked-big":[45,36,49,19,61,19,5,57,30.5,35],"essence-shocked-big":[49,44,32,26,50.5,25,5,41.5,37.5,42.5]};
/* drawings with the eyes already closed don't blink */
const SHUT=/-(blink|trying-not-to-laugh|sleepy)$/;
const rigOf=f=>RIG[f]||RIG[(/^\w+-close(?=-)/.exec(f)||[])[0]]||null;

/* ---------- the feelings ----------
   what moves: rot the head tips (degrees) · hx, hy the head goes sideways, down (percent) · sh shoulders up · lean toward us · sway the body
   lid how far the eyes close · wide how far they open · br how deep a breath is · hz how many a second · shake a tremble · look the head glances around
   each line: [seconds, value], and it holds the last one. bounce: ups and downs at the end */
const ACT={
  calm:{lean:[[1,.1]],br:[[0,1]],hz:[[0,.24]],look:[[1,.6]]},
  stress:{sh:[[.25,.15],[.8,.9]],rot:[[.8,-1]],lean:[[.3,-.1],[1.6,.35]],br:[[.8,.75]],hz:[[0,.8]],shake:[[.9,.5]],wide:[[.7,.3]],look:[[1,1.5]]},
  suspense:{lean:[[2.4,.75]],rot:[[2.4,2]],br:[[.8,.3]],hz:[[0,.2]],sh:[[1.6,.35]],wide:[[1.4,.3]],look:[[1,.25]]},
  surprise:{hy:[[.09,1.3],[.2,-2.6],[.34,-1.4],[.9,-1],[1.8,0]],lean:[[.09,.3],[.22,-1.5],[.8,-1.2],[2,-.2]],sh:[[.09,-.3],[.2,1.8],[.8,1.4],[1.9,.4]],rot:[[.09,1.5],[.22,-5.5],[.36,-3.6],[1.8,-1]],
    sway:[[.22,-1.4],[.42,-.8],[1.8,0]],lid:[[.07,1],[.16,0]],wide:[[.16,0],[.24,1],[1.1,.8],[2.2,.25]],br:[[.4,0],[.9,1.6],[2.6,1]],hz:[[0,.65]],swap:.13},
  joy:{hy:[[.16,1.4],[.34,-2],[.5,.6],[.68,-1.5],[.86,.4],[1.04,-.8],[1.25,0]],sh:[[.16,-.5],[.34,1.4],[.5,0],[.68,1.1],[.86,0],[1.04,.6],[1.3,.1]],rot:[[.16,-2],[.42,4],[.86,-2.6],[1.4,2]],lean:[[.16,-.3],[.4,.8],[1.4,.4]],
    lid:[[.3,0],[.44,.55],[1.1,.5],[1.5,.1]],br:[[1,1.2]],hz:[[0,.36]],look:[[1.4,.7]],swap:.16},
  sadness:{hy:[[1.7,2.6]],rot:[[1.8,4.5]],sh:[[.5,.3],[1.9,-1.5]],lean:[[1.9,-.45]],lid:[[.7,.2],[1.7,.5]],br:[[1.5,1.5]],hz:[[0,.16]],look:[[1,.15]],swap:.6},
  frustration:{sh:[[.3,.9]],lean:[[.35,.6]],hx:[[.3,-1.5],[.5,1.5],[.7,-1.3],[.9,1.1],[1.1,-.5],[1.3,0]],rot:[[.3,-2],[.5,2],[.7,-2],[.9,1.5],[1.3,-1]],lid:[[.3,.3],[1.3,.25]],br:[[.5,1.5]],hz:[[0,.45]],shake:[[.4,.3],[1.8,.1]],swap:.3},
  awe:{lean:[[.35,-.25],[2.2,1.1]],rot:[[2,-3.4]],hy:[[1.6,-1.2]],wide:[[.7,.9],[2.6,.6]],br:[[.4,.2],[1.6,1.1]],hz:[[0,.22]],sh:[[.6,.5],[2,0]],swap:.4},
  relief:{sh:[[.55,1.5],[1.7,-1.1],[2.6,-.6]],hy:[[.55,-1.5],[1.8,1.2],[2.8,.3]],lean:[[.55,-.3],[1.8,.3]],rot:[[1.8,3.6],[3,2]],lid:[[.5,.1],[.95,.95],[1.6,.85],[2.1,.1]],br:[[.5,.2],[1.9,1.5]],hz:[[0,.2]],swap:1},
  comedy:{hx:[[.22,-1.8],[.82,-1.8],[.96,1],[1.12,0]],rot:[[.22,-4],[.82,-4],[.96,4.5],[1.14,2.4]],lean:[[.82,-.1],[.98,1.4],[1.2,1]],lid:[[.5,0],[.58,1],[.68,0],[.84,1],[.94,0]],wide:[[.94,0],[1.04,.9],[2,.7]],sh:[[.94,0],[1.04,.9],[1.5,.3]],br:[[1,.5]],hz:[[0,.3]],swap:.9}
};
const NUM=["rot","hx","hy","sh","lean","sway","lid","wide","br","hz","shake","look"];
const smooth=x=>x*x*(3-2*x);
function at(keys,from,t,rest){if(!keys)return from+(rest-from)*smooth(Math.min(1,t/.7));let a=0,v=from;for(const [k,q] of keys){if(t<k)return v+(q-v)*smooth((t-a)/(k-a));a=k;v=q}return v}

/* ---------- one WebGL picture that draws for every puppet ---------- */
let gl=null,cv=null,U=null,bad=false,count=0;const TEX=new Map(),COLS=20,ROWS=34;
const VS="attribute vec2 a;uniform vec4 n,b,h,m;uniform vec3 k;varying vec2 v;\n"+
 /* n: neck x, neck y, aspect, soft edge · b: breath, shoulders, lean, sway · h: rot, x, y, hair lag · m: mouth x, mouth y, chin y, jaw · k: padding side, top, whether edges stay */
 "void main(){v=a;vec2 p=a;float hw=1.-smoothstep(n.y-.13,n.y+.1,a.y),cw=smoothstep(n.y-.08,n.y+.28,a.y);"+
 "if(m.w>0.){float j=smoothstep(m.y,m.y+(m.z-m.y)*.45,a.y)*(1.-smoothstep(m.z,m.z+.07,a.y))*(1.-smoothstep(.06,.2,abs(a.x-m.x)));p.y+=m.w*j;}"+
 "float hair=hw*smoothstep(.12,.42,abs(a.x-n.x))*smoothstep(0.,.5,a.y);float r=(h.x-h.w*hair*1.6)*hw;vec2 d=vec2((p.x-n.x)*n.z,p.y-n.y);p=vec2(n.x,n.y)+vec2((d.x*cos(r)-d.y*sin(r))/n.z,d.x*sin(r)+d.y*cos(r));"+
 "p+=vec2(h.y,h.z)*hw;p.x+=h.w*.05*hair;"+
 "float up=1.-smoothstep(n.y+.05,1.,a.y);p.y-=(b.x*.007+b.y*.011)*up;p.y-=b.y*.013*smoothstep(n.y-.05,n.y+.12,a.y)*(1.-smoothstep(n.y+.12,1.,a.y));"+
 "p.x+=(a.x-n.x)*(b.x*.016-b.y*.012)*cw;"+
 "float z=1.+b.z*.045*(.45+.55*(1.-a.y));p=vec2(n.x,1.)+(p-vec2(n.x,1.))*z;p.x+=b.w*(1.-a.y)*(1.-a.y);"+
 "if(k.z>0.){float e=min(min(a.x,1.-a.x),min(a.y,1.-a.y));p=mix(a,p,smoothstep(0.,.16,e));}"+
 "p=vec2(k.x+p.x*(1.-2.*k.x),k.y+p.y*(1.-k.y));gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}";
const FS="precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec4 e;uniform vec4 l;uniform vec3 s;uniform float g;\n"+
 /* e: the two eyes · l: width, height, lid, wide. g: the other eye is this much smaller, since a turned face shows less of it. s: the color of this person's cheek, for the lid. The lid comes down with a lash line on its edge */
 "vec4 eye(vec2 u,vec2 c,vec4 o,float z){if(c.x<=0.)return o;vec2 d=(u-c)/(l.xy*vec2(z,.5+.5*z));float r=length(d*vec2(.92,.8));if(r>=1.)return o;"+
 "if(l.w>0.){float f=1.-smoothstep(.2,1.,r);o=texture2D(t,c+(u-c)/(1.+.3*l.w*f));}"+
 "if(l.z>.02){float q=mix(-1.05,.42,l.z)+.34*(.5-d.x*d.x)*(l.z*2.-1.);float m=(1.-smoothstep(q-.06,q+.02,d.y))*(1.-smoothstep(.78,1.,abs(d.x)))*(1.-smoothstep(.8,1.,length(d*vec2(.9,1.))));"+
 "o=mix(o,vec4(s*(d.y<q-.16?1.:.9),1.)*o.a,m);float w=(1.-smoothstep(.07,.15,abs(d.y-q)))*(1.-smoothstep(.74,.96,abs(d.x)));o=mix(o,vec4(.07,.03,.04,1.)*o.a,w*smoothstep(.05,.3,l.z));}return o;}"+
 "void main(){vec4 o=texture2D(t,v);o=eye(v,e.xy,o,g>0.?1.:-g);o=eye(v,e.zw,o,g>0.?g:1.);gl_FragColor=o;}";
function setup(){
  if(gl||bad)return gl;
  try{cv=document.createElement("canvas");gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)throw 0;
    const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);
    const v=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const q=[x/COLS,y/ROWS,(x+1)/COLS,(y+1)/ROWS];v.push(q[0],q[1],q[2],q[1],q[0],q[3],q[2],q[1],q[2],q[3],q[0],q[3])}
    count=v.length/2;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    U={};["n","b","h","m","k","e","l","s","g"].forEach(x=>U[x]=gl.getUniformLocation(p,x));
    cv.addEventListener("webglcontextlost",()=>{bad=true;gl=null;TEX.clear();live.forEach(q=>q.off())});
  }catch(e){bad=true;gl=null}
  return gl;
}
function texture(im){
  const k=im.src;let t=TEX.get(k);if(t){TEX.delete(k);TEX.set(k,t);return t}
  t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  TEX.set(k,t);if(TEX.size>20){const [o,x]=TEX.entries().next().value;gl.deleteTexture(x);TEX.delete(o)}
  return t;
}

/* ---------- the puppets on the screen now ---------- */
const live=new Set();let raf=0,last=0;
const clean=f=>String(f||"").replace(/^.*\//,"").replace(/\.webp.*$|!$/g,"");
function loop(now){
  raf=0;live.forEach(p=>{if(!p.cv.isConnected)live.delete(p)});if(!live.size)return;raf=requestAnimationFrame(loop);
  if(now-last<30||document.hidden)return;last=now;live.forEach(p=>{try{p.draw(now)}catch(e){p.off()}});
}
function load(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
/* the color of a lid: the skin (or the fur) next to the eye, in this drawing's own light. Pixels that aren't near the person's color, like a beard or a frame, don't count. */
const TINT={ennis:[219,126,69],coral:[201,106,60],essence:[195,114,63],eden:[203,125,75],sahab:[231,211,206]},SKIN=new Map();
function cheek(im,r,who){
  const base=TINT[who];if(!r||!r[6]||!base)return null;const k=im.src;if(SKIN.has(k))return SKIN.get(k);let out=base;
  try{const c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true}),W=im.naturalWidth,H=im.naturalHeight,l=[];c.width=c.height=12;
    [[r[2],r[3]+r[6]*1.3],[r[2],r[3]-r[6]*.8],r[4]?[r[4],r[5]+r[6]*1.3]:null,r[7]?[(r[2]+r[7])/2,(r[3]+r[8])/2]:null].filter(Boolean).forEach(([x,y])=>{g.clearRect(0,0,12,12);g.drawImage(im,x/100*W-6,y/100*H-6,12,12,0,0,12,12);const d=g.getImageData(0,0,12,12).data;
      for(let i=0;i<d.length;i+=4)if(d[i+3]>240&&Math.abs(d[i]-base[0])+Math.abs(d[i+1]-base[1])+Math.abs(d[i+2]-base[2])<60)l.push([d[i],d[i+1],d[i+2]])});
    if(l.length>20)out=[0,1,2].map(j=>l.reduce((a,p)=>a+p[j],0)/l.length)}catch(e){}
  out=out.map(v=>v/255);
  SKIN.set(k,out);return out;
}
/* Dot drew these faces with the mouth closed, half open and open, and with the eyes closed. So here the real drawings take turns instead of the net being bent */
function frames(p,src,file){
  p.fr=null;const m=/^(\w+)-close-(mouth-closed|neutral)$/.exec(file);if(!m)return;const fr={},one=(k,f)=>load(src.replace(file,m[1]+"-close-"+f)).then(i=>{fr[k]=i}).catch(()=>{});
  Promise.all([one("shut","blink")].concat(m[2]==="neutral"?[]:[one("half","mouth-half"),one("open","mouth-open")])).then(()=>{if(clean(p.im.src)===file)p.fr=fr});
}
function on(img,o){
  o=o||{};if(reduce||!img||!setup())return null;
  const c=document.createElement("canvas"),g=c.getContext("2d");c.className="puppet";c.setAttribute("aria-hidden","true");
  const p={cv:c,im:null,rig:null,from:{},now:{hz:.24,br:1},name:"calm",t0:0,ph:Math.random()*6,blink:1.2+Math.random()*2.5,lag:0,vel:0,sayTill:0,seed:Math.random()*99,want:null,fill:false};
  NUM.forEach(k=>{if(p.now[k]==null)p.now[k]=0});
  const wear=(im,file)=>{p.im=im;c.classList.toggle("low",/-close-/.test(clean(file)));p.rig=rigOf(clean(file));p.shut=SHUT.test(clean(file));frames(p,im.src,clean(file));p.skin=cheek(im,p.rig,clean(file).split("-")[0]);const s=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight));/* small drawings are drawn bigger, so bending them stays smooth */const k=s<1?s:Math.min(1.7,1100/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k)};
  p.act=n=>{if(!ACT[n])n="calm";p.from=Object.assign({},p.now);p.name=n;p.t0=performance.now();return p};
  p.talk=s=>{p.sayTill=performance.now()+s*1000;return p};
  p.swap=(src,file)=>{load(src).then(im=>{p.want=[im,file]}).catch(()=>{});return p};
  p.off=()=>{live.delete(p);if(c.isConnected&&img)c.replaceWith(img)};
  p.draw=now=>{
    const A=ACT[p.name],t=(now-p.t0)/1000,q=p.now,dt=.033;NUM.forEach(k=>{q[k]=at(A[k],p.from[k]||0,t,k==="br"?1:k==="hz"?.24:0)});
    if(p.want&&t>=(A.swap||.2)){wear(...p.want);p.want=null}
    p.ph+=dt*q.hz*Math.PI*2;const T=now/1000+p.seed,r=p.rig||[50,46],cat=/^sahab/.test(p.id||"");
    /* a glance is quick and then rests, the way eyes and heads really move */
    const gl0=Math.floor(T/1.9),f=Math.min(1,(T/1.9-gl0)*6),g1=i=>Math.sin(i*12.9898+p.seed)*1.1,gz=(g1(gl0-1)+(g1(gl0)-g1(gl0-1))*smooth(f))*q.look;
    const say=now<p.sayTill,syl=say?Math.abs(Math.sin(T*10.4)*Math.sin(T*3.7+1)):0,tr=q.shake*(Math.sin(T*61)+Math.sin(T*47))*.0011;
    const rot=q.rot+gz*.8+Math.sin(T*.7)*.5+(say?Math.sin(T*4.3)*1.5:0)+(cat&&q.wide>.2?Math.sin(T*23)*.35:0);
    p.vel+=((rot-p.lag)*46-p.vel*7.5)*dt;p.lag+=p.vel*dt;const drag=Math.max(-7,Math.min(7,rot-p.lag));
    p.blink-=dt;if(p.blink<-.2)p.blink=(q.wide>.6?2.8:q.shake>.2?.9:1.9)+Math.random()*2.8;const b=p.blink<0?Math.sin(Math.min(1,-p.blink/.2)*Math.PI):0,lid=Math.min(1,Math.max(q.lid,b*1.15));
    const W=c.width,H=c.height;if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H)}
    gl.viewport(0,cv.height-H,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,cv.height-H,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    /* the mouth holds each shape for a moment, the way it does in a cartoon */
    if(p.fr&&now-(p.mt||0)>85){p.mt=now;p.mo=say?syl>.55?"open":syl>.2?"half":"":""}
    const pic=p.fr&&(p.fr[p.mo]||lid>.8&&p.fr.shut)||p.im,own=pic!==p.im,bend=p.fr&&p.fr.half?0:1;
    gl.bindTexture(gl.TEXTURE_2D,texture(pic));const D=Math.PI/180;
    gl.uniform4f(U.n,r[0]/100,r[1]/100,W/H,0);gl.uniform4f(U.b,Math.sin(p.ph)*q.br,q.sh,q.lean,q.sway*.02+Math.sin(T*.43)*.003);gl.uniform4f(U.h,rot*D,(q.hx+gz*.35)/100+tr,q.hy/100+(say?-syl*.004:0)+tr*.6,drag*D);
    gl.uniform4f(U.m,(r[7]||0)/100,(r[8]||0)/100,(r[9]||0)/100,r[9]?syl*.013*bend:0);gl.uniform3f(U.k,p.fill?0:.02,p.fill?0:.04,p.fill?1:0);
    gl.uniform4f(U.e,(r[2]||0)/100,(r[3]||0)/100,(r[4]||0)/100,(r[5]||0)/100);const gap=r[4]?Math.abs(r[4]-r[2]):99,off=r[4]&&r[7]?(r[7]-(r[2]+r[4])/2)/(gap/2):0,far=1-.38*Math.min(1,Math.abs(off)*1.6),ex=Math.min((r[6]||1)*1.12,gap*.47)/100;
    gl.uniform1f(U.g,off*(r[4]-r[2])>=0?far:-far);gl.uniform4f(U.l,ex,ex*.66*W/H,r[6]&&p.skin&&!p.shut&&!(own&&pic===p.fr.shut)?lid:0,q.wide);
    gl.uniform3f(U.s,...(p.skin||[0,0,0]));gl.drawArrays(gl.TRIANGLES,0,count);g.clearRect(0,0,W,H);g.drawImage(cv,0,0,W,H,0,0,W,H);
  };
  p.id=clean(o.file||img.src);p.fill=!!o.fill;p.act(o.act||"calm");if(o.talk)p.talk(o.talk);
  /* the still picture stays out of sight until the moving one is there, so nobody sees one change into the other */
  const show=()=>{img.style.visibility=""};img.style.visibility="hidden";setTimeout(show,900);
  load(img.src).then(im=>{show();if(!img.isConnected||bad)return;wear(im,o.file||img.src);p.draw(performance.now());img.replaceWith(c);live.add(p);if(!raf)raf=requestAnimationFrame(loop)}).catch(show);
  return p;
}
return {on,ACTS:Object.keys(ACT),RIG,live,get ok(){return !reduce&&!bad}};
})();
