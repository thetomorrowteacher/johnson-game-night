/* Rent's Due, the town: real streets you stand in and see through your own eyes. The TV looks through the eyes of whoever is moving;
   every phone looks through its own player's. It only draws: games/rent.js hands it the table (sync) and what just happened (play).
   three.js loads only when the game opens. Without WebGL, rent.js draws a flat map instead.
   The town is one road round a park. Every stop has its own frame: x runs the way you walk, z points at the lot, and the road is at 0. */
window.GN_RENT3D=(function(){
"use strict";
const R=window.GN_RENT,AV=window.GN_AV;let T=null,loading=null;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function load(phone){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return make(!!phone)}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,PI=Math.PI;
const near=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
/* meters: stops are U apart, 8 along the front and back, 6 on each side */
const U=11,HX=4*U,HZ=3*U,N=28,EYE=1.72,FRONT=8;
function cell(i){i=(i%N+N)%N;if(i<=8)return [(i-4)*U,HZ];if(i<=14)return [HX,HZ-(i-8)*U];if(i<=22)return [HX-(i-14)*U,-HZ];return [-HX,-HZ+(i-22)*U]}
/* how far a stop is turned: the corners look out over the corner */
const ang=i=>i===0?-PI/4:i<8?0:i===8?PI/4:i<14?PI/2:i===14?3*PI/4:i<22?PI:i===22?5*PI/4:3*PI/2,corner=i=>i===0||i===8||i===14||i===22;
/* a point in a stop's own frame, out in the town */
const at=(i,x,y,z)=>{const [cx,cz]=cell(i),a=ang((i%N+N)%N),c=Math.cos(a),s=Math.sin(a);return [cx+x*c+z*s,y,cz-x*s+z*c]};
/* anywhere along the road, between stops too */
const along=s=>{const k=Math.floor(s),a=cell(k),b=cell(k+1),e=s-k;return [mix(a[0],b[0],e),mix(a[1],b[1],e)]};
const heading=s=>{const k=Math.floor(s+1e-4),a=cell(k),b=cell(k+1);return Math.atan2(b[0]-a[0],b[1]-a[1])};

/* what each town is made of: walls, what grows by the road, and what stands in the park */
const LOOK={loop:{w:["#8a6ad0","#4f8fb8","#c9764a","#5aa07a"],tree:"fern",park:"ship"},memphis:{w:["#4a5fa8","#7a4a9a","#2f7f98","#a84a72"],tree:"neon",park:"pyramid"},nassau:{w:["#ff9fb0","#ffd36a","#8fe0c8","#8ab8ff"],tree:"palm",park:"light"},
  moon:{w:["#d8dff0","#b8c4e0","#a8d8e0","#c8c0e8"],tree:"mast",park:"rocket"},express:{w:["#d8b890","#c98f78","#a8a890","#d0a0a0"],tree:"pine",park:"clock"},market:{w:["#d86a4a","#e8b04a","#3a9f90","#a85a9a"],tree:"palm",park:"lantern"},
  savanna:{w:["#d89a5a","#c9774a","#e8c48a","#a8845a"],tree:"acacia",park:"baobab"},desert:{w:["#f0dcb0","#8fc0d8","#d8b070","#c8e0e8"],tree:"palm",park:"tower"},dragon:{w:["#b8a78f","#9f8f86","#c9b8a0","#8f9a8a"],tree:"pine",park:"keep"},
  harlem:{w:["#8a4438","#6f3a34","#a8604a","#7a5448"],tree:"round",park:"marquee"},glitch:{w:["#0f6a54","#1a4a6a","#5a2a7a","#0a8a6a"],tree:"neon",park:"cube"},partners:{w:["#e88aa8","#a87ad8","#f0b070","#78b8d8"],tree:"round",park:"heart"}};

function make(phone){
  const box=document.createElement("div");box.className=phone?"rd-eyes":"rpg-3d rd-view";const tags=document.createElement("div");tags.className="rpg-labels";const lid=document.createElement("div");lid.className="rd-blink";
  const G3=new T.WebGLRenderer({antialias:!phone,powerPreference:"high-performance"});let ratio=Math.min(phone?1.6:1.5,window.devicePixelRatio||1);G3.setPixelRatio(ratio);G3.domElement.setAttribute("aria-hidden","true");box.append(G3.domElement,tags,lid);
  /* the glow (games/look3d.js) is for the TV: phones stay light */
  const F=!phone&&window.GN_FILM3D&&window.GN_LOOK3D?GN_FILM3D(T,{}):null,L3=!phone&&window.GN_LOOK3D?GN_LOOK3D(T,G3,{flat:true,vignette:.18,film:F}):null;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,16/9,.15,420);cam.rotation.order="YXZ";
  const hemi=new T.HemisphereLight("#ffffff","#50406a",1.6),sun=new T.DirectionalLight("#fff2dc",2);scene.add(hemi,sun);
  if(!phone){G3.shadowMap.enabled=true;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:150})}
  const GEO={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,12),cone:new T.ConeGeometry(.5,1,10),pyr:new T.ConeGeometry(.7071,1,4).rotateY(PI/4),roof:new T.CylinderGeometry(.5774,.5774,1,3).rotateX(PI/2).rotateZ(PI).translate(0,-.2887,0).scale(1,-1.1547,1),ball:new T.IcosahedronGeometry(.5,1),dome:new T.SphereGeometry(.5,18,8,0,2*PI,0,PI/2),plane:new T.PlaneGeometry(1,1)};
  /* the prism is mirrored by its scale, so its faces are turned back round */
  {const p=GEO.roof.index;for(let i=0;i<p.count;i+=3){const a=p.getX(i);p.setX(i,p.getX(i+1));p.setX(i+1,a)}GEO.roof.computeVertexNormals()}
  const LIT=new T.MeshLambertMaterial({flatShading:true}),GLOW=new T.MeshBasicMaterial();
  /* on the TV every wall and road gets a painted grain, a little soot near the ground and light near the top, and lit windows glow */
  if(L3){GLOW.color.multiplyScalar(1.45);const brick=new T.TextureLoader().load("worlds/ground/bluff.webp");brick.wrapS=brick.wrapT=T.MirroredRepeatWrapping;brick.anisotropy=8;LIT.onBeforeCompile=q=>{q.uniforms.rdT={value:brick};
    q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 rdW;varying float rdB;").replace("#include <project_vertex>","#include <project_vertex>\nvec4 rdP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrdP=instanceMatrix*rdP;rdB=step(2.4,min(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)))*step(2.4,length(instanceMatrix[1].xyz));\n#else\nrdB=0.;\n#endif\nrdW=(modelMatrix*rdP).xyz;");
    q.fragmentShader=q.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 rdW;varying float rdB;uniform sampler2D rdT;
float rdH(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rdN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(rdH(i),rdH(i+vec3(1,0,0)),f.x),mix(rdH(i+vec3(0,1,0)),rdH(i+vec3(1,1,0)),f.x),f.y),mix(mix(rdH(i+vec3(0,0,1)),rdH(i+vec3(1,0,1)),f.x),mix(rdH(i+vec3(0,1,1)),rdH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace("#include <color_fragment>",`#include <color_fragment>
{float n=rdN(rdW*vec3(.9,.5,.9))*.6+rdN(rdW*vec3(5.,2.4,5.))*.4;diffuseColor.rgb*=.82+n*.36;if(rdW.y>.16)diffuseColor.rgb*=mix(.7,1.06,smoothstep(.1,3.2,rdW.y));
  vec3 k=normalize(cross(dFdx(rdW),dFdy(rdW)));if(rdB>.5&&abs(k.y)<.3){vec2 u=vec2(abs(k.x)>abs(k.z)?rdW.z:rdW.x,rdW.y)*.21;float b=dot(texture2D(rdT,u).rgb,vec3(.3,.5,.2));diffuseColor.rgb*=mix(1.,b*1.5,.6);}}`)}}
  /* the film look (games/film3d.js): roofs get shingles, trees get leaves, steel is steel, and the small things a coat of paint */
  const MADE={};if(F){F.skin(LIT,"town",{over:true,relief:0});const m=(k,o)=>F.skin(new T.MeshStandardMaterial(o),k);MADE.roof=MADE.pyr=m("roof",{flatShading:true});MADE.cone=MADE.ball=m("bush",{});MADE.dome=m("paint",{});MADE.cyl=m("paint",{});GEO.ball=F.lump(3,4,.4,.52);GEO.cone=new T.ConeGeometry(.5,1,22);GEO.cyl=new T.CylinderGeometry(.5,.5,1,20)}
  const world=new T.Group(),city=new T.Group(),actors=new T.Group(),sparks=new T.Group();scene.add(world,city,actors,sparks);
  let trash=[];const keep=o=>{trash.push(o);return o};
  let B=null,L=null,key="",lots=[],toks=[],bits=[],w=0,h=0,time=0,last=0,shake=0,dragon=null,herd=null,water=null,beams=[],ways=[],sky=null,spin=[],colors=[],me=null;

  /* ---------- a batch: hundreds of simple shapes drawn in a handful of calls ---------- */
  const tmp=new T.Object3D(),col=new T.Color(),frame=new T.Object3D(),mm=new T.Matrix4();
  function batch(){
    const l={};
    const add=(kind,c,sx,sy,sz,x,y,z,o)=>{o=o||{};tmp.position.set(x,y,z);tmp.rotation.set(o.rx||0,o.ry||0,o.rz||0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();const k=kind+(o.glow?"*":"");(l[k]=l[k]||[]).push([frame.matrix.clone().multiply(tmp.matrix),c])};
    return {add,box:(c,sx,sy,sz,x,y,z,o)=>add("box",c,sx,sy,sz,x,y+sy/2,z,o),
      to(i,x,z,ry){const [cx,,cz]=at(i,x||0,0,z||0);frame.position.set(cx,0,cz);frame.rotation.set(0,ang(i)+(ry||0),0);frame.updateMatrix();return this},free(x,y,z,ry){frame.position.set(x,y||0,z);frame.rotation.set(0,ry||0,0);frame.updateMatrix();return this},
      done(p){Object.entries(l).forEach(([k,a])=>{const g=k.endsWith("*"),q=new T.InstancedMesh(GEO[g?k.slice(0,-1):k],g?GLOW:MADE[k]||LIT,a.length);a.forEach(([m,c],i)=>{q.setMatrixAt(i,m);q.setColorAt(i,col.set(c))});q.castShadow=!g&&!phone;q.receiveShadow=!phone;q.computeBoundingSphere();p.add(q)})}};
  }
  const paint=(W,H,fn)=>{const c=document.createElement("canvas");c.width=W;c.height=H;fn(c.getContext("2d"),W,H);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const shade=(c,k)=>"#"+new T.Color(c).lerp(new T.Color(k<0?"#000000":"#ffffff"),Math.abs(k)).getHexString(),blend=(a,b,k)=>"#"+new T.Color(a).lerp(new T.Color(b),k).getHexString();
  const LAMP="#ffe7a0",OFF="#39405e";

  /* ---------- buildings, seen from the sidewalk. The front is at z=0 and faces the road (-z) ---------- */
  function win(b,x,y,W,H,on,c){b.box(c||"#f4ecd8",W+.24,H+.24,.12,x,y-.12,-.05);b.box(on?LAMP:OFF,W,H,.1,x,y,-.1,{glow:on});b.box(c||"#f4ecd8",.07,H,.06,x,y,-.17)}
  function door(b,x,c,W,H){b.box("#f4ecd8",(W||1.2)+.3,(H||2.3)+.2,.12,x,0,-.05);b.box(c,W||1.2,H||2.3,.12,x,0,-.1);b.add("ball","#ffd23a",.12,.12,.12,x+.4,1.1,-.2)}
  function awning(b,c,W,y,out){const n=Math.round(W/.7);for(let i=0;i<n;i++)b.box(i%2?"#fff7e8":c,W/n,.1,out||1.5,-W/2+W/n*(i+.5),y,-(out||1.5)/2,{rx:-.32})}
  function topOff(b,W,D,H,c,st,seed){
    if(st==="dome")b.add("dome","#f4f8ff",W*.98,W*.7,D*.98,0,H,D/2);
    else if(st==="tent")b.add("pyr",c,W*1.15,W*.42,D*1.15,0,H+W*.21,D/2);
    else if(st==="stone"){b.add("roof",c,W*1.1,W*.42,D*1.04,0,H,D/2);b.box("#6a4a40",.7,2,.7,W*.28,H+.6,D*.6)}
    else if(st==="tower"){b.box(shade(c,-.2),W+.3,.4,D+.3,0,H,D/2);b.box("#4a4458",W*.3,1.1,D*.3,W*.2,H+.4,D*.6);b.box(c,.12,H*.9,.12,-W/2+.1,.2,-.08,{glow:1});b.box(c,.12,H*.9,.12,W/2-.1,.2,-.08,{glow:1})}
    else if(seed%2)b.add("roof",c,W*1.1,W*.36,D*1.04,0,H,D/2);else{b.box(shade(c,-.1),W+.5,.45,D+.3,0,H,D/2);b.box("#fff3da",W+.7,.16,D+.4,0,H+.45,D/2)}
  }
  /* the old house on a lot nobody has built on yet: dark until somebody buys it */
  function home(b,st,seed,c,on){
    const wl=L.w[seed%4],W=6.4+rnd(seed)*1.2,H=5.6+rnd(seed+4)*1.6,D=6,wall=on?wl:blend(wl,"#6d6a80",.5);
    b.box(wall,W,H,D,0,0,D/2);b.box(shade(wall,-.3),W+.12,.6,D+.1,0,0,D/2);b.box("#b9a68c",2.2,.18,1.3,-W*.22,0,-.65);b.box("#c9b69c",1.8,.34,.8,-W*.22,0,-.4);
    b.box(shade(wall,-.45),.1,H,.1,W/2,0,0);door(b,-W*.22,on?c:"#5a4a52");win(b,W*.2,1.1,1.7,1.5,on);[-.27,.05,.32].forEach((k,i)=>win(b,W*k,3.5,1.05,1.45,on&&(seed+i)%3!==0));
    if(!on)[[W*.2,1.75],[W*.05,4.2]].forEach(([x,y])=>{b.box("#8a6a48",2.1,.22,.08,x,y,-.24,{rz:.3});b.box("#8a6a48",2.1,.22,.08,x,y+.1,-.27,{rz:-.24})});
    if(st==="town"||st==="stone"){[-1,1].forEach(k=>b.box("#f4ecd8",.16,2.7,.16,-W*.22+k*.95,0,-1.2));b.box(shade(c,-.1),2.4,.16,1.5,-W*.22,2.7,-.7)}
    topOff(b,W,D,H,on?shade(c,-.15):"#5f5a70",st,seed);
  }
  function truck(b,c){/* parked at the curb */const x=2.6,z=-3.3;b.box(c,4,2.1,2,x,.55,z);b.box("#fff7e8",4.04,.3,2.04,x,1.2,z);b.box("#f4f0e6",1.4,1.6,1.9,x+2.6,.55,z);b.box("#9fd8ff",.1,.7,1.5,x+3.32,1.3,z);b.box("#2a2030",2.6,1,.06,x-.2,1.3,z-1.02);b.box(LAMP,2.5,.9,.04,x-.2,1.35,z-1.05,{glow:1});b.box("#e8ddc8",2.8,.1,.6,x-.2,1.22,z-1.3);
    for(let i=0;i<5;i++)b.box(i%2?"#fff7e8":c,.62,.08,1.1,x-1.44+i*.62,2.45,z-1.5,{rx:-.3});[[-1.3],[1.2],[2.8]].forEach(([k])=>[-1,1].forEach(q=>b.add("cyl","#1c1822",.9,.3,.9,x+k,.45,z+q*.95,{rx:PI/2})));b.add("cyl","#fff7e8",.9,.12,.9,x-.8,2.75,z);b.add("cone",c,.7,1.1,.7,x-.8,3.4,z)}
  function shop(b,st,seed,c){
    const W=8.4,D=6.4,H=6.4,wl=L.w[seed%4];b.box(wl,W,H,D,0,0,D/2);b.box(shade(c,-.25),W+.1,3.1,.2,0,0,-.05);[-1,1].forEach(k=>{b.box("#f4ecd8",2.7,2.1,.1,k*2.45,.55,-.14);b.box("#fff0b8",2.45,1.85,.1,k*2.45,.67,-.18,{glow:1});[-.8,0,.8].forEach((q,i)=>b.add(i%2?"ball":"cyl",[c,"#ff8a5a","#5ab0a0"][i],.5,.6,.4,k*2.45+q,.98,-.3));b.box("#6a4a3a",2.6,.2,.5,k*2.45,.45,-.3)});door(b,0,c,1.4,2.4);awning(b,c,W,3.05,1.7);[-.32,0,.32].forEach(k=>win(b,W*k,4.3,1.3,1.4,1));
    [-3.2,3.2].forEach(k=>{b.box("#8a5a3a",.9,.5,.5,k,0,-1.6);b.add("ball","#4a9a4a",1,.9,.8,k,.85,-1.6)});topOff(b,W,D,H,c,st,seed);
  }
  function rise(b,st,seed,c,W,H,D,n){const wl=L.w[seed%4];b.box(wl,W,H,D,0,0,D/2);b.box("#f4ecd8",W+.3,3.4,.3,0,0,-.05);b.box("#fff0b8",W-1.4,2.3,.12,0,.3,-.2,{glow:1});door(b,0,c,1.6,2.6);awning(b,c,3.4,3,2);
    const f=(H-4.6)/n;for(let r=0;r<n;r++){for(let k=0;k<4;k++)win(b,(k-1.5)*W*.23,4.5+f*r,1.15,Math.min(1.6,f*.6),(r*4+k+seed)%5!==0);if(r%2)b.box(shade(wl,-.18),W+.2,.18,.3,0,4.2+f*r,-.05)}}
  function tower(b,st,seed,c){rise(b,st,seed,c,7.4,25,7,8);topOff(b,7.4,7,25,c,st,seed)}
  function landmark(b,st,seed,c){
    [0,1,2].forEach(i=>b.box("#f4ecd8",9.6-i*.7,.22,1.6-i*.45,0,i*.22,-.5+i*.12));rise(b,st,seed,c,7.6,27,7,9);[-3.4,-1.8,1.8,3.4].forEach(x=>{b.add("cyl","#fff7e8",.6,4.2,.6,x,2.2,-.8);b.box("#ffd23a",.8,.25,.8,x,4.2,-.8)});b.box("#fff7e8",8.6,.7,1.6,0,4.4,-.6);
    b.box(shade(c,.1),5.6,5,5.2,0,27,3.5);[-1,1].forEach(k=>b.box(c,.3,24,.3,k*3.75,4,-.15,{glow:1}));if(st==="dome")b.add("dome","#ffd23a",5.6,5,5.4,0,32,3.5);else b.add(st==="tower"?"cone":"pyr","#ffd23a",5.4,8,5.2,0,36,3.5);
  }

  /* ---------- things along the road ---------- */
  function plant(b,k,s,c){
    if(k==="palm"){b.add("cyl","#9a6a42",.34*s,5*s,.34*s,0,2.5*s,0,{rz:.06});for(let i=0;i<7;i++){const a=i*PI*2/7;b.box(i%2?"#3a9a58":"#2f8450",2.5*s,.1*s,.5*s,Math.cos(a)*1.1*s,4.8*s,-Math.sin(a)*1.1*s,{ry:a,rz:-.35})}}
    else if(k==="pine")[0,1,2].forEach(i=>b.add("cone",["#2f6a4a","#357552","#3d8259"][i],(2.6-i*.6)*s,2*s,(2.6-i*.6)*s,0,(1.6+i*1.15)*s,0)),b.box("#6a4a38",.3*s,.9*s,.3*s,0,0,0);
    else if(k==="acacia"){b.add("cyl","#7a5a3c",.3*s,3.4*s,.3*s,0,1.7*s,0,{rz:.12});b.add("cyl","#6f9a48",4.4*s,.6*s,4*s,-.3*s,3.7*s,0);b.add("cyl","#82ac54",2.8*s,.5*s,2.8*s,.1*s,4.15*s,0)}
    else if(k==="neon"){b.box("#262040",.3,4.6*s,.3,0,0,0);b.box(c,.12,4.2*s,.34,0,.2,0,{glow:1});b.box(c,1.6,.12,.12,.6,4.5*s,0,{glow:1})}
    else if(k==="mast"){b.add("cyl","#c8d0e8",.16,4.4,.16,0,2.2,0);b.add("dome","#dfe6f8",1.7,.7,1.7,0,4.3,0,{rx:.7});b.add("ball","#ff5a5a",.25,.25,.25,0,5.1,0,{glow:1})}
    else if(k==="fern"){b.add("cyl","#5a4a7a",1.3*s,.8*s,1.3*s,0,.4*s,0);for(let i=0;i<6;i++){const a=i*PI/3;b.add("cone",i%2?"#4fc08a":"#3aa878",.5*s,2.6*s,.5*s,Math.cos(a)*.6*s,1.8*s,Math.sin(a)*.6*s,{rz:-Math.cos(a)*.5,rx:Math.sin(a)*.5})}}
    else{b.box("#6a4a38",.34*s,2*s,.34*s,0,0,0);b.add("ball","#4a9a58",2.8*s,2.6*s,2.8*s,0,3*s,0);b.add("ball","#5aae64",1.8*s,1.7*s,1.8*s,.7*s,3.8*s,.3*s)}
  }
  function lamp(b,c){b.add("cyl","#2a2438",.16,4.4,.16,0,2.2,0);b.box("#2a2438",.14,.14,1.4,0,4.35,-.6);b.add("ball",c,.55,.55,.55,0,4.2,-1.25,{glow:1})}
  function park(b,k,c){
    if(k==="pyramid"){b.add("pyr","#5a78b8",26,20,26,0,10,0);[0,1,2,3].forEach(i=>b.box(c,.4,25,.4,Math.cos(i*PI/2+PI/4)*9,-3,Math.sin(i*PI/2+PI/4)*9,{glow:1}))}
    else if(k==="rocket"||k==="ship"){b.add("cyl","#eef2ff",6,20,6,0,13,0);b.add("cone","#e84a4a",6,8,6,0,27,0);[0,1,2].forEach(i=>b.box("#e84a4a",.6,8,5,Math.cos(i*2.1)*3.4,1,Math.sin(i*2.1)*3.4,{ry:-i*2.1+PI/2}));[10,15,20].forEach(y=>b.add("cyl",c,6.2,.5,6.2,0,y,0,{glow:1}))}
    else if(k==="light"){[0,1,2,3,4].forEach(i=>b.add("cyl",i%2?"#ffffff":"#e8485a",7-i*.8,5,7-i*.8,0,2.5+i*5,0));b.add("cyl",c,3.6,3,3.6,0,26.5,0,{glow:1});b.add("cone","#e8485a",4.6,3,4.6,0,29.5,0)}
    else if(k==="clock"||k==="keep"){b.box("#b09a80",8,26,8,0,0,0);b.add("pyr","#7a4a4a",10,9,10,0,30.5,0);[0,1,2,3].forEach(i=>b.add("cyl","#fff3c8",5,.3,5,Math.sin(i*PI/2)*4.1,21,Math.cos(i*PI/2)*4.1,{glow:1,rx:PI/2,ry:0,rz:i%2?PI/2:0}));if(k==="keep")[[-7,-7],[7,-7],[-7,7],[7,7]].forEach(([x,z])=>{b.add("cyl","#9a8a78",4,15,4,x,7.5,z);b.add("cone","#a84a3a",5.4,5,5.4,x,17.5,z)})}
    else if(k==="tower"){[0,1,2,3,4].forEach(i=>b.box(i%2?"#8fc0d8":"#c8e4f0",11-i*2,12,11-i*2,0,i*12,0));b.add("cone","#ffd23a",2,14,2,0,67,0)}
    else if(k==="baobab"){b.add("cyl","#8a6248",7,15,7,0,7.5,0);for(let i=0;i<7;i++){const a=i*.9;b.box("#7a563e",7,1.2,1.2,Math.cos(a)*3.5,14.5,-Math.sin(a)*3.5,{ry:a,rz:.5});b.add("ball","#6f9a48",6,3,6,Math.cos(a)*7,18,-Math.sin(a)*7)}}
    else if(k==="lantern"){[0,1,2,3].forEach(i=>{b.box(i%2?"#e84a3a":"#f2b02e",12-i*2,3.6,12-i*2,0,i*5,0);b.add("pyr","#3a7a6a",17-i*3,1.8,17-i*3,0,i*5+4.4,0)});b.add("ball",c,4,4,4,0,23,0,{glow:1})}
    else if(k==="marquee"){b.box("#7a3a34",18,13,12,0,0,0);b.box("#f2b02e",19,2.4,14,0,5,0);[-1,1].forEach(s=>{b.box("#fff0b8",17,1.6,.2,0,5.4,s*7.05,{glow:1});b.box(c,1.6,14,.4,s*6,9,s*6.2,{glow:1})});b.box(c,1.2,20,1.2,0,13,0,{glow:1})}
    else if(k==="cube")for(let i=0;i<14;i++)b.box(i%3?blend("#0f6a54",c,rnd(i)*.6):c,4+rnd(i)*4,4+rnd(i)*4,4+rnd(i)*4,(rnd(i+1)-.5)*14,rnd(i+2)*22,(rnd(i+3)-.5)*14,{glow:!(i%3)});
    else{b.box("#f4ecd8",7,3,7,0,0,0);[-1,1].forEach(s=>b.add("ball","#ff5a8a",7,7,4,s*2.4,11,0,{glow:1}));b.add("pyr","#ff5a8a",9.4,9,4,0,5.5,0,{glow:1,rx:PI})}
  }

  /* ---------- the signs ---------- */
  const FACE='"Bowlby One","Arial Black",sans-serif';
  function wrap(g,t,max,size,lines){let px=size;for(;px>22;px-=3){g.font=px+"px "+FACE;const o=[];let l="";t.split(" ").forEach(q=>{const n=l?l+" "+q:q;if(g.measureText(n).width>max&&l){o.push(l);l=q}else l=n});o.push(l);if(o.length<=lines&&o.every(q=>g.measureText(q).width<=max))return {o,px}}return {o:[t],px:22}}
  const ICON={porch:"🏠",sit:"🪑",cookout:"🍖",mama:"📞",card:"💬"};
  function drawSign(q,x){
    const g=q.c.getContext("2d"),W=q.c.width,H=q.c.height,d=x.map[q.i],num=typeof d==="number",own=x.own[d],hd=num?R.hood(d):-1,c=hd>=0?R.COLOR[hd]:num?"#33405e":"#5a3a86";
    g.clearRect(0,0,W,H);g.fillStyle="#1f1530";g.beginPath();g.roundRect(0,0,W,H,30);g.fill();g.fillStyle=x.pawn[d]?"#b8b0c4":"#fff6e2";g.beginPath();g.roundRect(9,9,W-18,H-18,22);g.fill();g.save();g.clip();g.fillStyle=c;g.fillRect(0,0,W,70);g.restore();
    g.textBaseline="middle";g.fillStyle="#fff";g.font="800 36px Figtree,sans-serif";g.textAlign="left";g.fillText(hd>=0?R.MARK[hd]+"  "+B.hood[hd]:num?"🚀  Dock":ICON[d]+"  "+(d==="card"?"Pick a card":"Corner"),30,41,W-60);
    const nm=num?d<18?B.lots[d]:B.docks[d-18]:d==="card"?"What Had Happened Was…":R.CORNER[d].name,z1=wrap(g,nm,W-50,66,1),z=z1.px>46?z1:wrap(g,nm,W-50,50,2),st=z.px*1.06;g.textAlign="center";g.fillStyle="#1f1530";z.o.forEach((l,j)=>g.fillText(l,W/2,130+(j-(z.o.length-1)/2)*st));
    const dead=num&&(hd>=0&&(x.off===hd||x.flood===hd)||x.quiet[d]),t=dead?x.flood===hd?"High water. No rent":"Gone quiet. No rent":x.pawn[d]?"Pawned":own!=null?"Rent $"+q.rent:num?"For sale, $"+q.price:d==="porch"?"Pass by, get $"+(B.rule.id==="rich"?300:200):d==="cookout"?"On the plate: $"+x.pot:d==="sit"?"Just visiting":d==="mama"?"Go sit down":"Could be anything";
    g.font="800 40px Figtree,sans-serif";const tw=Math.min(W-40,g.measureText(t).width+46);g.fillStyle=dead?"#4a4458":own!=null?colors[own]:num?"#1f1530":c;g.beginPath();g.roundRect(W/2-tw/2,H-68,tw,50,25);g.fill();g.fillStyle="#fff";g.fillText(t,W/2,H-42,tw-20);q.tex.needsUpdate=true;
  }

  /* the painted sky (worlds/skies) goes over the drawn one, in the town's own colours */
  const SKY={loop:"yard",memphis:"bluff",nassau:"cay",express:"train",market:"polly",savanna:"cloud",desert:"kesh",dragon:"cloud",harlem:"juke",glitch:"console",partners:"sugar"};
  function paintSky(id,t){const i=new Image();i.onload=()=>{if(!sky||sky.material.map!==t)return;const src=t.image,W=2048,H=1024,p=keep(paint(W,H,g=>{g.drawImage(src,0,0,W,H);
      const c=document.createElement("canvas");c.width=W/2;c.height=H*.54;const q=c.getContext("2d");q.drawImage(i,0,0,c.width,c.height);q.globalCompositeOperation="destination-in";const m=q.createLinearGradient(0,0,0,c.height);m.addColorStop(0,"rgba(0,0,0,0)");m.addColorStop(.16,"#000");m.addColorStop(.8,"#000");m.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=m;q.fillRect(0,0,c.width,c.height);
      const lay=(op,a)=>{g.globalCompositeOperation=op;g.globalAlpha=a;for(const k of [0,1]){g.save();if(k){g.translate(W,0);g.scale(-1,1)}g.drawImage(c,0,H*.02);g.restore()}};lay("luminosity",.5);lay("source-over",.5)}));
    sky.material.map=p;sky.material.needsUpdate=true};if(SKY[id])i.src="worlds/skies/"+SKY[id]+".webp"}
  /* ---------- the town ---------- */
  function build(b){
    B=b;L=LOOK[b.id]||LOOK.loop;[world,city,sparks].forEach(g=>{g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()});bits=[];trash.forEach(o=>o.dispose());trash=[];lots=[];spin=[];dragon=herd=null;
    const dark=["night","danger","glitch"].includes(b.tone),q=batch(),road=blend(b.ground,"#23202e",.62),walk=blend(b.ground,"#d8cfc0",.62);
    scene.fog=new T.Fog(b.sky[1],60,230);hemi.intensity=F?(dark?1.8:1.6):dark?1.75:2;sun.intensity=F?(dark?2.2:3.1):dark?1.25:2.2;if(F)L3.film({cool:new T.Color(b.sky[0]).lerp(new T.Color("#4a6cc8"),.4),warm:b.glow,k:.5});hemi.groundColor.set(shade(b.ground,.15));sun.color.set(dark?"#c8d0ff":"#fff0d8");
    /* the sky goes all the way round */
    const st=keep(paint(1024,512,(g,W,H)=>{const k=g.createLinearGradient(0,0,0,H);k.addColorStop(0,b.sky[0]);k.addColorStop(.2,b.sky[0]);k.addColorStop(.5,b.sky[1]);k.addColorStop(1,b.sky[1]);g.fillStyle=k;g.fillRect(0,0,W,H);
      if(dark)for(let i=0;i<420;i++){g.globalAlpha=.3+rnd(i)*.7;g.fillStyle="#fff";g.fillRect(rnd(i+1)*W,rnd(i+2)*H*.46,1+rnd(i+3)*1.4,1+rnd(i+3)*1.4)}else for(let i=0;i<34;i++){g.globalAlpha=.16;g.fillStyle="#fff";g.beginPath();g.ellipse(rnd(i)*W,H*(.22+rnd(i+5)*.2),30+rnd(i+6)*50,5+rnd(i+7)*7,0,0,7);g.fill()}
      g.globalAlpha=1;const mx=W*.62,my=H*.27;if(b.id==="moon"){g.fillStyle="#3a7ad8";g.beginPath();g.arc(mx,my,34,0,7);g.fill();g.fillStyle="#5ac088";g.beginPath();g.ellipse(mx-9,my-6,15,10,.4,0,7);g.ellipse(mx+14,my+13,9,7,0,0,7);g.fill()}else{const s=g.createRadialGradient(mx,my,4,mx,my,70);s.addColorStop(0,b.glow);s.addColorStop(.28,b.glow);s.addColorStop(.32,"rgba(255,255,255,.22)");s.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=s;g.fillRect(mx-80,my-80,160,160)}}));
    sky=new T.Mesh(keep(new T.SphereGeometry(300,32,18)),keep(new T.MeshBasicMaterial({map:st,side:T.BackSide,fog:false,depthWrite:false})));world.add(sky);if(!phone)paintSky(b.id,st);
    const g0=new T.Mesh(GEO.plane,keep(F?F.skin(new T.MeshLambertMaterial({color:b.ground}),/savanna|desert|moon|dragon/.test(b.id)?"sand":"road"):new T.MeshLambertMaterial({color:b.ground})));g0.rotation.x=-PI/2;g0.scale.set(700,700,1);g0.position.y=-.06;g0.receiveShadow=!phone;world.add(g0);
    /* road, curbs and sidewalks */
    q.free(0,0,0);[[0,HZ,1],[0,-HZ,1],[HX,0,0],[-HX,0,0]].forEach(([x,z,a],i)=>{const len=a?HX*2+8:HZ*2-8,o=x?Math.sign(x):0,p=z?Math.sign(z):0;q.box(road,a?len:8,.05,a?8:len,x,-.04,z);q.box(walk,a?len+6:3.4,.16,a?3.4:len+14.8,x+o*5.7,-.02,z+p*5.7);q.box(walk,a?len-16:2.4,.16,a?2.4:len-4.8,x-o*5.2,-.02,z-p*5.2)});
    q.box(blend(b.ground,"#5a9a58",b.id==="moon"||b.id==="glitch"||b.id==="desert"?.12:.55),HX*2-13,.06,HZ*2-13,0,-.02,0);
    for(let i=0;i<N;i++){q.to(i);const c=corner(i);if(!c)for(let k=0;k<3;k++)q.box("#ffe9a8",1.6,.02,.18,(k-1)*U/3,.012,0);
      if(c)[-1,1].forEach(s=>{for(let k=0;k<6;k++)q.free(...at(i,0,0,0)).box("#f4ecd8",s<0?.55:3,.02,s<0?3:.55,s<0?(k-2.5)*1.2:-Math.sign(cell(i)[0])*6,.013,s<0?-Math.sign(cell(i)[1])*6:(k-2.5)*1.2)});
      if(!c){q.to(i,-U/2,-4.7,PI);lamp(q,b.glow);if(i%2){q.to(i,U/2-.6,5.1);lamp(q,b.glow)}
        q.to(i,U/2,6.2);plant(q,L.tree,.75+rnd(i)*.25,b.glow);
        /* the park side: trees, benches, and low houses with gaps so the middle of town shows */
        q.to(i,rnd(i+60)*3-1.5,-10-rnd(i+61)*3);if(i%3){plant(q,L.tree,1+rnd(i+62)*.5,b.glow)}
        q.to(i,-1,-6.9);q.box("#7a5038",2.2,.12,.6,0,.45,0);q.box("#7a5038",2.2,.6,.1,0,.6,-.3);[-.9,.9].forEach(x=>q.box("#2a2438",.1,.45,.5,x,0,0));
        /* behind the lots the town goes on */
        for(let k=0;k<2;k++){const hgt=(b.build==="tower"?22:b.build==="tent"||b.build==="dome"?8:12)*(.6+rnd(i*7+k)*.9)*(1+k*.5),W=8+rnd(i+k*31)*4,z=20+k*17+rnd(i+k)*4,c2=blend(L.w[(i+k)%4],b.sky[1],.3+k*.22);q.to(i,(rnd(i*3+k)-.5)*5,z);q.box(c2,W,hgt,8,0,0,4);topOff(q,W,8,hgt,blend(L.w[(i+k+1)%4],b.sky[1],.3+k*.2),b.build==="tower"?"town":b.build,i+k);if(k===0||dark)for(let r=0;r<Math.min(9,Math.floor(hgt/2.6));r++)for(let j=0;j<3;j++)if(rnd(i*31+r*7+j+k)>.45)q.box(dark?LAMP:shade(c2,.4),1.1,1.3,.1,(j-1)*W*.28,1.6+r*2.5,-.04,{glow:dark})}
        /* strings of lights over the road */
        if(i%2===0){q.to(i,U/2-1);for(let k=0;k<11;k++){const u=k/10;q.add("ball",[b.glow,"#ff8a8a","#8ad8ff"][k%3],.24,.24,.24,0,5.4-Math.sin(u*PI)*.9,mix(-5,5,u),{glow:1})}}}}
    for(let i=0;i<4;i++){const n=[0,8,14,22][i];for(let k=0;k<5;k++){q.to(n,(k-2)*13,25+Math.abs(k-2)*-3+rnd(k+i)*6);const hgt=10+rnd(i*5+k)*16;q.box(blend(L.w[(i+k)%4],b.sky[1],.4),10,hgt,8,0,0,4);topOff(q,10,8,hgt,blend(L.w[(i+k+1)%4],b.sky[1],.4),b.build==="tower"?"town":b.build,k)}}
    if(["savanna","dragon","moon","desert","express"].includes(b.id))for(let i=0;i<18;i++){const a=i/18*2*PI;q.free(Math.cos(a)*170,-2,Math.sin(a)*150,i);q.add(b.id==="moon"?"dome":"cone",blend(b.ground,b.sky[1],.5),70+rnd(i)*50,(b.id==="dragon"?80:34)+rnd(i+4)*30,70,0,b.id==="moon"?0:20,0);if(b.id==="dragon")q.add("cone","#f4f8ff",24,22,24,0,50+rnd(i+4)*15,0)}
    q.free(0,0,0);park(q,L.park,b.glow);[[-22,0],[22,0],[-14,13],[14,-13],[-14,-13],[14,13]].forEach(([x,z],i)=>{q.free(x,0,z,i);plant(q,L.tree,1.7,b.glow)});
    q.done(world);
    for(let i=0;i<N;i++){const g=new T.Group();city.add(g);const c=document.createElement("canvas");c.width=512;c.height=268;const tex=keep(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
      const m=keep(new T.MeshBasicMaterial({map:tex,transparent:true})),face=new T.Mesh(GEO.plane,m),blade=new T.Mesh(GEO.plane,m),back=new T.Mesh(GEO.plane,m);back.rotation.y=PI;back.position.z=-.03;blade.add(back);/* readable from both ways down the street */
      face.position.set(...at(i,0,4.25,FRONT-1.75));face.rotation.y=ang(i)+PI;face.scale.set(4.8,2.5,1);world.add(face);
      blade.position.set(...at(i,-U*.36,4.1,5.2));blade.rotation.y=ang(i)-PI/2-.35;blade.scale.set(3.2,1.68,1);world.add(blade);
      lots.push({i,g,c,tex,face,blade,sig:"",lv:"",pop:0})}
    if(b.rule.id==="dragon"){dragon=new T.Group();world.add(dragon);const m=keep(new T.MeshBasicMaterial({transparent:true,alphaTest:.3,fog:false,side:T.DoubleSide})),p=new T.Mesh(GEO.plane,m);p.visible=false;new T.TextureLoader().load("games/art/dragon-dragon.webp",t=>{t.colorSpace=T.SRGBColorSpace;m.map=t;m.needsUpdate=true;p.scale.set(8*t.image.width/t.image.height,8,1);p.position.y=4;p.visible=true});dragon.add(p)}
    if(b.rule.id==="herd"){herd=new T.Group();world.add(herd);for(let i=0;i<5;i++){const s=i%3?1:.6,e=new T.Group(),k=batch().free(0,0,0);k.box("#8d8794",2.6*s,1.7*s,1.7*s,0,1.3*s,0);k.add("ball","#98929f",1.7*s,1.7*s,1.5*s,1.6*s,2.9*s,0);k.box("#8d8794",.35*s,2*s,.35*s,2.4*s,.8*s,0,{rz:.2});[-1,1].forEach(z=>{k.box("#a39cab",.2*s,1.3*s,1*s,1.4*s,2.2*s,z*1.05*s);k.box("#fff7e8",.8*s,.14*s,.14*s,2.3*s,2.2*s,z*.45*s,{rz:.3});[-.8,.8].forEach(x=>k.box("#7a7482",.55*s,1.5*s,.55*s,x*s,0,z*.5*s))});k.done(e);e.position.set((i-2)*4.6,0,(i%2)*2.2);e.userData.i=i;herd.add(e)}}
    water=new T.Mesh(GEO.plane,keep(new T.MeshLambertMaterial({color:"#3aa0e8",transparent:true,opacity:.72,depthWrite:false})));water.rotation.order="YXZ";water.visible=false;world.add(water);
    beams=[0,1,2].map(()=>{const m=new T.Mesh(GEO.cyl,keep(new T.MeshBasicMaterial({color:b.glow,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false})));m.visible=false;world.add(m);return m});
    ways=[0,1,2].map(()=>{const m=new T.Mesh(GEO.cyl,keep(new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,fog:false})));m.visible=false;world.add(m);const e=document.createElement("div");e.className="rpg-label rd-way";e.append(document.createElement("b"));tags.append(e);return {m,e}});
  }
  /* one lot, as it stands right now */
  function raise(q,x){
    const d=x.map[q.i],num=typeof d==="number",hd=num?R.hood(d):-1,l=num&&d<18?x.lv[d]||0:0,own=x.own[d],on=own!=null&&!x.pawn[d],c=hd>=0?R.COLOR[hd]:"#5b7ac0",b=batch(),st=B.build,i=q.i;
    q.g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});q.g.clear();q.star=null;
    /* the ground in front carries the neighborhood's color, and the owner's mat lies on it */
    b.to(i,0,0);if(num){b.box(c,U-1.4,.05,.45,0,.14,4.25);if(own!=null)b.box(colors[own],3.4,.04,1.5,0,.15,6.4)}
    b.to(i,0,FRONT);
    if(num&&d<18){if(l<2)home(b,st,d*3+1,c,on);if(l===1)truck(b,c);if(l===2)shop(b,st,d,c);if(l===3)tower(b,st,d,c);if(l===4)landmark(b,st,d,c);
      b.box("#2a2438",.12,3.2,.12,-1.9,2,-1.65);b.box("#2a2438",.12,3.2,.12,1.9,2,-1.65);
      if(own!=null)[-1,1].forEach(k=>{b.add("cyl","#e8e0f0",.1,6.6,.1,k*4.5,3.3,-1.4);b.box(colors[own],1.5,1,.06,k*4.5+.8,5.4,-1.4,{glow:1});b.add("ball","#ffd23a",.3,.3,.3,k*4.5,6.7,-1.4)})}
    else if(num){b.add("cyl","#4a5070",10,.5,10,0,.25,5);b.add("cyl",on?colors[own]:"#ffd23a",8.6,.06,8.6,0,.54,5,{glow:1});b.add("cyl","#4a5070",7.8,.08,7.8,0,.56,5);b.add("ball","#dfe6f8",6.2,2.6,5,0,2.4,5);b.add("dome","#8fe0ff",3,2.6,3,0,3.2,5,{glow:1});[-1,1].forEach(k=>{b.box("#c04a5a",2.4,.3,2.2,k*3.6,2,5.6);b.add("cyl","#3a4060",.9,1.6,.9,k*4.2,2,6.4,{rx:PI/2});b.add("ball","#8fe0ff",.7,.7,.7,k*4.2,2,7.3,{glow:1})});[-4.6,4.6].forEach(k=>{b.box("#2a2438",.3,5,.3,k,0,0);b.box("#ffd23a",.36,.5,.36,k,5,0,{glow:1})})}
    else if(d==="porch"){b.box("#f4ecd8",11,6,7,0,.6,5);b.add("roof","#b84a3a",13,4.4,8,0,6.6,5);b.box("#c9a06a",12,.6,3.4,0,0,0);[-5.4,-2.7,2.7,5.4].forEach(k=>b.box("#ffffff",.3,3.4,.3,k,.6,-1.3));b.box("#b84a3a",12.4,.3,3.8,0,4,.1);b.to(i,0,FRONT+1.5);door(b,0,"#2f7a6a",1.5,3);[-3.4,3.4].forEach(k=>win(b,k,1.6,1.8,1.7,1));[-2,2].forEach(k=>{b.box("#fff7e8",.9,.12,.9,k*1.9,1.1,-1.8);b.box("#fff7e8",.9,1.1,.12,k*1.9,1.1,-1.4)});[-1,0,1].forEach(k=>b.add("ball",LAMP,.3,.3,.3,k*2.4,3.8,-2.4,{glow:1}))}
    else if(d==="sit"){b.box("#c98a4a",6,1,6,0,2.6,4);b.box("#c98a4a",6,7,1,0,2.6,6.6);[[-2.5,1.5],[2.5,1.5],[-2.5,6.5],[2.5,6.5]].forEach(([a,z])=>b.box("#a86a34",1,3,1,a,0,z));b.box("#e84a5a",5.4,.5,5,0,3.6,3.8);[-6,6].forEach(k=>{b.box("#7a5038",2.6,.15,.8,k,.5,-1);b.box("#7a5038",2.6,.8,.1,k,.65,-.6)})}
    else if(d==="cookout"){[-4.5,4.5].forEach(k=>[0,6].forEach(z=>b.box("#f4ecd8",.25,4,.25,k,0,z)));for(let k=0;k<8;k++)b.box(k%2?"#fff7e8":"#e8485a",1.25,.14,7.4,-4.4+k*1.26,4,3);b.box("#8a5a3a",5,.18,1.6,-1.2,1,2);b.box("#fff7e8",4.6,.05,1.2,-1.2,1.19,2);["#e8a04a","#5aae64","#c04a3a","#f2d05a"].forEach((c2,k)=>b.add("dome",c2,.8,.6,.8,-2.9+k*1.1,1.24,2));b.add("cyl","#2a2430",1.8,.9,1.8,3.2,1.1,0);b.add("dome","#3a3444",1.8,1.4,1.8,3.2,1.55,.5,{rx:-.5});b.add("cyl","#ff7a3a",1.5,.05,1.5,3.2,1.57,0,{glow:1});[0,1,2].forEach(k=>b.add("ball","#d8d0e0",.8+k*.4,.8+k*.4,.8+k*.4,3.2+k*.3,2.8+k*1.2,.6))}
    else if(d==="mama"){b.box("#c0304a",3,5,3,0,0,2);b.box("#9fe0ff",2.3,3.4,.1,0,1,.45,{glow:1});b.box("#ffffff",3.3,.8,3.3,0,5,2);b.box("#1f1530",.9,1.3,.4,0,1.8,.2);b.box("#1f1530",.35,.9,.5,-.75,2,.1);b.to(i,-6,FRONT+2,.3);home(b,"town",2,"#f0a0b8",1);b.to(i,6.4,FRONT+3,-.3);home(b,"town",7,"#8ab8ff",1)}
    else{/* the corner where everybody tells it */b.box("#6a4a8a",6.4,3.4,3,0,0,2);b.box("#ffd76a",6.8,.4,3.6,0,3.4,1.8);b.box("#fff0b8",5,1.7,.1,0,1.2,.44,{glow:1});b.box("#4a2f6a",5.6,1.1,.8,0,0,.2);[-2,-1,0,1,2].forEach((k,j)=>b.box(["#e8485a","#5ab0a0","#f2b02e","#4a7dff","#f06aa8"][j],.7,.95,.06,k*.95,1.3,.36));b.add("ball","#ffd76a",2.6,2.6,.7,0,5.6,1.6,{glow:1});b.add("cone","#ffd76a",.7,1.1,.5,.7,4.2,1.6,{glow:1,rx:PI});home(b.to(i,0,FRONT+6),st,i,"#8a7aa8",1)}
    b.done(q.g);
    if(l===4){const s=new T.Mesh(keep(new T.OctahedronGeometry(1.6,0)),GLOW.clone());s.material.color.set("#fff6c0");s.position.set(...at(i,0,42,FRONT+3.5));q.g.add(s);q.star=s}
    q.face.position.set(...at(i,0,corner(i)?d==="porch"?5.7:6.3:num&&d>17?5.6:d==="card"?4.7:l<2?4.3:l===2?4.6:l===3?5.1:6.2,FRONT-1.78));
  }

  /* ---------- people ---------- */
  const pics={},img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  function pic(av,m){const k=av+m;if(pics[k])return pics[k];const p=pics[k]={tex:null,asp:.5};
    (async()=>{let c;if(AV.isFamily(av)){c=await img(AV.src(av,m,true))}else{const a=AV.LIST.find(a=>a.id===av)||AV.LIST[5],s=AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="464" height="496" ');c=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s))}
      p.asp=(c.naturalWidth||464)/(c.naturalHeight||496);p.bust=!AV.isFamily(av);p.k=AV.size(av,m,c.naturalHeight);p.tex=new T.Texture(c);p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=4;p.tex.needsUpdate=true})().catch(()=>{});return p}
  function token(i,f){
    const g=new T.Group(),m=new T.MeshBasicMaterial({transparent:true,alphaTest:.2,side:T.DoubleSide,fog:false}),p=new T.Mesh(GEO.plane,m);p.visible=false;g.add(p);actors.add(g);
    const base=new T.Mesh(GEO.cyl,new T.MeshBasicMaterial({color:f.color}));base.scale.set(1,.06,1);base.position.y=.04;g.add(base);
    const tag=document.createElement("div");tag.className="rpg-label rd-tag";const b=document.createElement("b");b.textContent=f.name;b.style.background=f.color;tag.append(b);tags.append(tag);
    return {g,p,m,base,tag,f,i,mood:"idle",until:0,at:0,s:0,x:0,z:0,hop:null};
  }
  const pose=(t,m,ms)=>{t.mood=m;t.until=time+(ms||2600)/1000};
  /* people at one stop line up on both sides of the door, so whoever looks at the place still sees it */
  function spot(t){const l=toks.filter(q=>q.at===t.at&&!q.hop),k=Math.max(0,l.indexOf(t)),s=k%2?1:-1,n=Math.floor(k/2);return at(t.at,s*(2+n*.95),0,3.1+n*.35)}

  /* ---------- dice as big as a suitcase ---------- */
  const PIP={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.27,.22],[.73,.22],[.27,.5],[.73,.5],[.27,.78],[.73,.78]]};
  const TURN={1:[0,0,0],6:[PI,0,0],2:[-PI/2,0,0],5:[PI/2,0,0],3:[0,0,PI/2],4:[0,0,-PI/2]};
  const dice={on:0,t:0,a:1,b:1,g:new T.Group(),d:null};{const f=n=>new T.MeshLambertMaterial({emissive:"#4a4438",map:paint(128,128,g=>{g.fillStyle="#fffaf0";g.fillRect(0,0,128,128);g.strokeStyle="#c8b48a";g.lineWidth=8;g.strokeRect(4,4,120,120);g.fillStyle=n===1?"#d3281d":"#1f1530";PIP[n].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,n===1?20:13,0,7);g.fill()})})}),m=[3,4,1,6,2,5].map(f);dice.d=[0,1].map(()=>{const q=new T.Mesh(GEO.box,m),o=new T.Group();q.castShadow=!phone;o.add(q);dice.g.add(o);return q});dice.g.visible=false;scene.add(dice.g)}

  /* ---------- the table changed ---------- */
  const eye={u:-1,x:0,z:0,y:EYE,yaw:0,pitch:0,cut:1,dx:0,dy:0,go:null,free:0};
  let step=null,ring=null;
  function sync(x,info,cs,rent,price){
    colors=cs;me=info.me;const k=info.key;ring=x;
    if(k!==key){key=k;tags.replaceChildren();build(R.BY[x.b]);toks.forEach(t=>actors.remove(t.g));toks=info.units.map((f,i)=>token(i,f));toks.forEach(t=>{t.at=t.s=x.u[t.i].pos});toks.forEach(t=>{const p=spot(t);t.x=p[0];t.z=p[2]});eye.u=-1;eye.go=null;["idle","win","lose","think","shock"].forEach(m=>info.units.forEach(f=>pic(f.av,m)))}
    toks.forEach((t,i)=>{const f=info.units[i];if(f.av!==t.f.av||f.name!==t.f.name){t.f=f;t.tag.firstChild.textContent=f.name}t.jail=!!x.u[i].jail;t.to=x.u[i].pos;t.sync=time});
    lots.forEach(q=>{const d=x.map[q.i],num=typeof d==="number",hd=num?R.hood(d):-1;q.rent=num?rent(x,d):0;q.price=num?price(x,d):0;
      const sig=[d,x.own[d],q.rent,q.price,x.pawn[d],x.quiet[d],x.off===hd,x.flood===hd,d==="cookout"?x.pot:0].join();if(sig!==q.sig){q.sig=sig;drawSign(q,x)}
      const lk=[d,num&&d<18?x.lv[d]||0:0,x.own[d],!!x.pawn[d]].join();if(lk!==q.lv){const was=q.lv;q.lv=lk;raise(q,x);if(was&&!reduce)q.pop=time}});
    const H=x.herd>=0?x.herd:x.hot;beams.forEach((m,j)=>{const i=H>=0?x.map.indexOf(H*3+j):-1;m.visible=i>=0;if(i>=0){m.position.set(...at(i,0,30,FRONT+3));m.scale.set(9,60,9)}});
    if(water){const i=x.flood>=0?x.map.indexOf(x.flood*3+1):-1,a=i>=0&&[0,1,2].map(j=>x.map.indexOf(x.flood*3+j));water.visible=i>=0;if(i>=0){const p=a.map(cell),mx=(Math.min(...p.map(q=>q[0]))+Math.max(...p.map(q=>q[0])))/2,mz=(Math.min(...p.map(q=>q[1]))+Math.max(...p.map(q=>q[1])))/2,len=(Math.max(...a)-Math.min(...a)+1)*U,o=at(i,0,0,5);water.userData.on=1;water.position.set(mx+(o[0]-cell(i)[0]),.4,mz+(o[2]-cell(i)[1]));water.rotation.set(-PI/2,ang(i),0);water.scale.set(len,20,1)}}
    if(herd&&x.herd>=0){const i=x.map.indexOf(x.herd*3+1),p=at(i,0,0,-8.4);herd.userData.to=[p[0],p[2],ang(i)];if(herd.userData.x==null){herd.userData.x=p[0];herd.userData.z=p[2]}}
    if(dragon&&x.drag>=0){const p=at(x.drag,2.6,0,6.2),d=dragon.userData;d.to=[p[0],p[2]];if(d.x==null){d.x=p[0];d.z=p[2]}}
    step=x.step||null;
    ways.forEach((q,j)=>{const v=step&&step.k==="pick"&&(me==null||step.u===me)?step.ways[j]:null;q.at=v?v[2]:-1;q.m.visible=!!v;q.e.style.opacity=0;if(v){const d=x.map[v[2]],hd=typeof d==="number"?R.hood(d):-1,c=hd>=0?R.COLOR[hd]:"#ffffff";q.m.material.color.set(c);q.m.position.set(...at(v[2],0,14,0));q.m.scale.set(2.6,28,2.6);q.e.firstChild.textContent=step.train?v[0]==="ride"?"Ride":"Stay":v[1]}});
    /* whose eyes: on a phone always your own; on the TV, whoever the town is waiting for */
    const u=me!=null?me:step&&step.u!=null?step.u:eye.u<0?0:eye.u;if(u!==eye.u){const first=eye.u<0;eye.u=u;eye.cut=1;if(!first&&!reduce&&lid.animate)lid.animate([{opacity:1},{opacity:0}],{duration:420,easing:"ease-out"})}
  }
  /* ---------- things that just happened ---------- */
  const fwd=()=>[Math.sin(eye.yaw),Math.cos(eye.yaw)];
  /* where money leaves from or lands: a person's hands, or just under your own eyes */
  function hands(i){const t=toks[i];if(!t)return [0,1,0];if(i===eye.u&&!eye.go){const f=fwd();return [cam.position.x+f[0]*2,cam.position.y-.85,cam.position.z+f[1]*2]}return [t.x,1.3,t.z]}
  const mesh=(geo,c,p,s)=>{const m=new T.Mesh(GEO[geo],new T.MeshBasicMaterial({color:c}));m.position.set(...p);m.scale.set(...s);sparks.add(m);return m};
  function toss(from,to,n){if(reduce)return;const k=clamp(Math.round(n/18),3,14);for(let i=0;i<k&&bits.length<70;i++)bits.push({m:mesh("cyl","#ffd23a",from,[.3,.05,.3]),from,to,t:-i*.05,x:(rnd(i+time)-.5)*.8})}
  function float(i,t,cls){const e=document.createElement("b");e.className="rpg-float "+(cls||"");e.textContent=t;let X=.5,Y=phone?.42:.74;if(i!==eye.u){const v=new T.Vector3(...hands(i)).setY(2.6).project(cam);if(v.z>1||Math.abs(v.x)>1)return;X=(v.x+1)/2;Y=(1-v.y)/2}
    e.style.transform=`translate(${X*w}px,${Y*h}px) translate(-50%,-100%)`;tags.append(e);const go=()=>e.remove();if(reduce||!e.animate)return setTimeout(go,1500);e.animate([{opacity:0,translate:"0 10px"},{opacity:1,translate:"0 -8px",offset:.15},{opacity:1,offset:.7},{opacity:0,translate:"0 -64px"}],{duration:1700,easing:"ease-out"}).onfinish=go}
  function burst(p,c,n){if(reduce)return;for(let i=0;i<(n||18)&&bits.length<110;i++){const a=rnd(i+time)*6.3,s=2+rnd(i*3+time)*4;bits.push({m:mesh("box",[c,"#fff6c0","#ffffff"][i%3],p,[.28,.28,.28]),v:[Math.cos(a)*s,6+rnd(i+7+time)*5,Math.sin(a)*s],t:0,p:p.slice()})}}
  const place=(x,d,y)=>at(x.map.indexOf(d),0,y||3,FRONT-2.5);
  function play(f,x){
    const t=toks[f.u];
    switch(f.k){
      case "dice":{dice.on=1;dice.a=f.a;dice.b=f.b;dice.t=time;if(t){const p=along(t.s),a=heading(t.s);dice.g.position.set(p[0]+Math.sin(a)*6.4,0,p[1]+Math.cos(a)*6.4);dice.g.rotation.y=a+PI;pose(t,"think",1400)}break}
      case "hop":if(t){const n=Math.abs(f.n);t.hop={from:f.from,n,dir:f.n<0?-1:1,t:time,step:.46*Math.min(1,12/Math.max(1,n))};t.at=-1;dice.on=2}break;
      case "sit":if(t){t.at=t.s=8;t.hop=null;eye.cut=eye.u===f.u?1:eye.cut;pose(t,"lose",4000);shake=.25}break;
      case "home":case "pot":if(t){const h=hands(f.u);toss([h[0],h[1]+4,h[2]],h,f.n);float(f.u,"+$"+f.n,"heal");pose(t,"win")}break;
      case "parade":toks.forEach(q=>{burst([q.x,1.5,q.z],B.glow,10);pose(q,"win")});break;
      case "pay":if(t){const to=f.to==="all"?null:typeof f.to==="number"?f.to:-1;float(f.u,"-$"+f.n,"dmg");if(to===null)toks.forEach(q=>{if(q!==t)toss(hands(f.u),hands(q.i),20)});else{const s=at(t.at<0?0:t.at,0,2,FRONT-1);toss(hands(f.u),to>=0&&toks[to]&&Math.hypot(toks[to].x-t.x,toks[to].z-t.z)<30?hands(to):s,f.n)}if(f.n>90)pose(t,f.n>200?"shock":"lose");if(to>=0&&toks[to]){pose(toks[to],"win");if(me===to)float(to,"+$"+f.n,"heal")}}break;
      case "buy":burst(place(x,f.d),t?t.f.color:"#ffd23a",30);if(t)pose(t,"win");break;
      case "build":burst(place(x,f.d,2),R.COLOR[R.hood(f.d)],30);if(f.l===4)shake=.4;if(me!=null&&f.u===me)eye.go={i:x.map.indexOf(f.d),until:time+3.2};break;
      case "trade":[f.u,f.to].forEach(i=>toks[i]&&pose(toks[i],"win"));f.l.forEach(d=>burst(place(x,d),"#ffd23a",14));break;
      case "broke":if(t){pose(t,"shock",5000);shake=.4;burst(hands(f.u),"#ff6a4d",20)}break;
      case "stomp":shake=.5;burst(place(x,f.d,4),"#ff7a3a",34);break;
      case "party":toks.forEach(q=>{burst([q.x,1.5,q.z],B.glow,12);pose(q,"win",3500)});break;
      case "toll":float(f.u,"-$"+f.n,"dmg");shake=.2;break;
      case "swap":[f.a,f.b].forEach(i=>burst(at(i,0,3,FRONT-1),"#49ffb0",24));break;
    }
  }

  /* ---------- every frame ---------- */
  const v3=new T.Vector3();let slow=0;
  function size(){const a=box.clientWidth,b=box.clientHeight;if(!a||!b)return false;if(a!==w||b!==h){w=a;h=b;G3.setSize(a,b,false);cam.aspect=a/b;cam.fov=a<b?74:phone?58:54;/* a phone has its controls over part of the view: shift the lens so the street sits in the open part */if(phone)a<b?cam.setViewOffset(a,b,0,-b*.07,a,b):cam.setViewOffset(a,b,-a*.17,-b*.1,a,b);cam.updateProjectionMatrix()}return true}
  function draw(now){
    if(!B||!size())return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;time+=dt;const t0=performance.now(),still=reduce;
    toks.forEach(t=>{
      if(t.hop){const q=t.hop,u=(time-q.t)/q.step,k=Math.floor(u);if(u>=q.n){t.at=((q.from+q.dir*q.n)%N+N)%N;t.s=t.at;t.hop=null}else{t.s=((q.from+q.dir*(still?k:u))%N+N)%N;const p=along(t.s);t.x=p[0];t.z=p[1];if(k!==q.k){q.k=k;if(on.step)on.step(k,t.i)}}}
      /* a move this screen never saw happen: just be there */
      if(!t.hop&&t.at!==t.to&&time-t.sync>.15){t.at=t.s=t.to;if(eye.u===t.i)eye.cut=1}
      if(!t.hop){const p=spot(t),k=still?1:Math.min(1,dt*6);t.x+=(p[0]-t.x)*k;t.z+=(p[2]-t.z)*k}
      if(time>t.until)t.mood=t.jail?"lose":"idle";const pc=pic(t.f.av,t.mood),ok=pc.tex?pc:pic(t.f.av,"idle");if(ok.tex&&t.m.map!==ok.tex){t.m.map=ok.tex;t.m.needsUpdate=true}
      if(ok.tex){const H=ok.bust?1.25:2.12*ok.k;t.p.visible=true;t.p.scale.set(H*ok.asp,H,1);t.p.position.y=(ok.bust?.85:.06)+H/2+(t.hop&&!still?Math.abs(Math.sin(time*11))*.16:0);t.base.scale.y=ok.bust?.8:.06;t.base.position.y=t.base.scale.y/2}
    });
    const self=toks[eye.u];
    if(eye.go&&eye.go.until&&time>eye.go.until&&(self&&!self.hop)){eye.go=null}
    if(eye.go&&self&&self.hop)eye.go=null;
    /* where the eyes are and what they look at */
    if(self||eye.go){
      let p,yaw,pitch=0,bob=0;const out=i=>{const a=ang(i);return Math.atan2(Math.sin(a),Math.cos(a))};
      if(eye.go){const i=eye.go.i;p=at(i,0,0,-2.2);yaw=out(i);pitch=phone&&w<h?.17:.09}
      else if(self.hop){p=[self.x,0,self.z];const a=heading(self.hop.dir>0?self.s:self.s-.001);yaw=a-(self.hop.dir>0?.16:PI);bob=still?0:Math.sin(time*12)*.035;pitch=.03}
      else{const i=self.at<0?0:self.at,ahead=step&&step.u===eye.u&&["roll","toss","pick"].includes(step.k);p=at(i,ahead?-1.2:0,0,ahead?-.4:-2.2);
        if(ahead){yaw=heading(self.s)-(step.k==="roll"?.3:.05);pitch=step.k==="toss"?-.1:.02}else{yaw=out(i);const l=ring&&typeof ring.map[i]==="number"?ring.lv[ring.map[i]]||0:ring?3:0;pitch=phone&&w<h?.17:l>2?.2:.08}}
      const k=eye.cut||still?1:Math.min(1,dt*(self&&self.hop&&!eye.go?14:3.4)),r=eye.cut||still?1:Math.min(1,dt*(self&&self.hop&&!eye.go?4.5:3));
      /* a long way off is a blink, not a flight through the houses */
      const far=Math.hypot(p[0]-eye.x,p[2]!=null?p[2]-eye.z:0)>16&&!eye.cut;if(far&&!(self&&self.hop&&!eye.go)){eye.x=p[0];eye.z=p[2];eye.yaw=yaw;eye.pitch=pitch;if(!still&&lid.animate)lid.animate([{opacity:1},{opacity:0}],{duration:420,easing:"ease-out"})}
      else{eye.x+=(p[0]-eye.x)*k;eye.z+=(p[2]-eye.z)*k;eye.yaw+=near(yaw-eye.yaw)*r;eye.pitch+=(pitch-eye.pitch)*r}eye.cut=0;
      if(!eye.held){const b=Math.min(1,dt*(self&&self.hop?3:.5));if(time>eye.free){eye.dx-=eye.dx*b;eye.dy-=eye.dy*b}}
      const sw=still?0:Math.sin(time*.5)*.018,sx=shake>0&&!still?Math.sin(time*50)*shake*.05:0;if(shake>0)shake-=dt;
      cam.position.set(eye.x,EYE+.12+bob+(water&&water.visible&&!still?.04*Math.sin(time*1.4):0),eye.z);cam.rotation.set(eye.pitch+eye.dy+sx*.4,eye.yaw+PI+eye.dx+sw+sx,0);cam.updateMatrixWorld();
    }
    if(sky)sky.position.set(cam.position.x,0,cam.position.z);
    if(!phone){sun.position.set(cam.position.x-34,62,cam.position.z+26);sun.target.position.set(cam.position.x,0,cam.position.z);sun.target.updateMatrixWorld()}else sun.position.set(-34,62,26);
    toks.forEach(t=>{const mine=t.i===eye.u&&!eye.go;const by=Math.hypot(t.x-cam.position.x,t.z-cam.position.z);/* somebody brushing past fades instead of filling the screen */t.g.visible=!mine&&by>1.9;t.p.material.opacity=clamp((by-1.9)/1.1,0,1);t.g.position.set(t.x,.14,t.z);t.g.rotation.y=Math.atan2(cam.position.x-t.x,cam.position.z-t.z);v3.set(t.x,2.75,t.z);const d=v3.distanceTo(cam.position);v3.project(cam);const ok=t.g.visible&&v3.z<1&&Math.abs(v3.x)<1.05&&d<46&&d>1.6;t.tag.style.opacity=ok?1:0;if(ok)t.tag.style.transform=`translate(${((v3.x+1)/2*w).toFixed(1)}px,${((1-v3.y)/2*h).toFixed(1)}px) translate(-50%,-100%)`});
    ways.forEach(q=>{if(q.at<0||!q.m.visible)return;v3.set(...at(q.at,0,3.2,0)).project(cam);const ok=v3.z<1&&Math.abs(v3.x)<1;q.e.style.opacity=ok?1:0;if(ok)q.e.style.transform=`translate(${((v3.x+1)/2*w).toFixed(1)}px,${((1-v3.y)/2*h).toFixed(1)}px) translate(-50%,-100%)`;q.m.material.opacity=still?.4:.34+Math.sin(time*4)*.1});
    lots.forEach(q=>{if(q.pop){const k=(time-q.pop)/.6;q.g.scale.y=k>=1?1:Math.max(.02,Math.min(1,k*1.6)+Math.sin(k*PI*2)*.12*(1-k));if(k>=1)q.pop=0}if(q.star&&!still)q.star.rotation.y=time*1.6});
    beams.forEach(m=>{m.material.opacity=still?.16:.13+Math.sin(time*2.2)*.05});if(water&&water.visible)water.position.y=.36+(still?0:Math.sin(time*1.4)*.05);
    if(herd&&herd.userData.to){const d=herd.userData,k=still?1:Math.min(1,dt*.9);d.x+=(d.to[0]-d.x)*k;d.z+=(d.to[1]-d.z)*k;herd.position.set(d.x,0,d.z);herd.rotation.y=d.to[2];if(!still)herd.children.forEach((e,i)=>{e.position.y=Math.abs(Math.sin(time*2+i))*.12;e.rotation.z=Math.sin(time*2+i)*.02})}
    if(dragon&&dragon.userData.to){const d=dragon.userData,far=Math.hypot(d.to[0]-d.x,d.to[1]-d.z),k=still?1:Math.min(1,dt*1.2);d.x+=(d.to[0]-d.x)*k;d.z+=(d.to[1]-d.z)*k;dragon.position.set(d.x,Math.min(26,far*.8)+(still?0:Math.sin(time*2)*.15),d.z);dragon.rotation.y=Math.atan2(cam.position.x-d.x,cam.position.z-d.z)}
    if(dice.on){const k=still?1:clamp((time-dice.t)/1.05,0,1),b=still?0:Math.abs(Math.cos(k*PI*2.5))*(1-k)*6;dice.g.visible=true;if(dice.on===2){const s=dice.g.scale.x-dt*4;if(s<=0||still){dice.on=0;dice.g.visible=false}else dice.g.scale.setScalar(s)}else dice.g.scale.setScalar(1);
      dice.d.forEach((q,i)=>{const r=TURN[i?dice.b:dice.a],s=(1-k)*(1-k)*9;q.parent.position.set((i?1:-1)*(.95+(1-k)*.8),1.45+b,mix(5,0,k)+(i?.2:-.1));/* the winning face leans toward whoever threw */q.parent.rotation.set(1.12*k,(i?-.2:.2)*k,0);q.scale.setScalar(1.15);q.rotation.set(r[0]+s*(i?1:1.3),r[1]+s*.7,r[2]+s*(i?-1:.8))})}
    bits=bits.filter(c=>{c.t+=dt;if(c.v){c.v[1]-=15*dt;c.p=c.p.map((q,i)=>q+c.v[i]*dt);c.m.position.set(...c.p);c.m.rotation.x+=dt*7;c.m.scale.setScalar(Math.max(.01,.28*(1-c.t/1.5)))}else{const k=clamp(c.t/.8,0,1);c.m.visible=c.t>0;c.m.position.set(mix(c.from[0],c.to[0],k)+c.x*(1-k),mix(c.from[1],c.to[1],k)+Math.sin(k*PI)*1.2,mix(c.from[2],c.to[2],k));c.m.rotation.x=1.2;c.m.rotation.z+=dt*9}const over=c.v?c.t>1.5:c.t>.8;if(over){sparks.remove(c.m);c.m.material.dispose()}return !over});
    if(F){const lv=L3.level();F.fine.value=lv<3?1:0;F.time.value=still?0:time;if(sun.castShadow!==lv<3)sun.castShadow=lv<3;L3.film({t:time})}
    if(L3)L3.render(scene,cam);else G3.render(scene,cam);
    if(performance.now()-t0>26){if(++slow>40&&L3&&L3.level()<3){L3.step();slow=0}else if(slow>40&&ratio>.6){ratio=Math.max(.6,ratio*.8);G3.setPixelRatio(ratio);w=0;slow=0}}else slow=Math.max(0,slow-1);
  }
  const on={step:null};let raf=0,prev=0;
  /* a phone draws at half speed when nothing moves, to save its battery */
  function loop(now){raf=0;if(!box.isConnected||document.hidden)return;const calm=phone&&!toks.some(t=>t.hop)&&!bits.length&&!dice.on&&!eye.held;if(!calm||now-prev>31){prev=now;draw(now)}raf=requestAnimationFrame(loop)}
  return {el:box,sync,play,on,wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}},draw,moving:()=>toks.some(t=>t.hop),info:()=>Object.assign({ratio},G3.info.render),
    /* look around by hand; go and look at another stop; come back */
    turn(dx,dy,held){eye.held=held;eye.free=time+4;eye.dx=clamp(eye.dx+dx,-PI,PI);eye.dy=clamp(eye.dy+dy,-.5,.8)},visit(i){eye.go=i==null?null:{i:((i%N)+N)%N};eye.dx=eye.dy=0;eye.held=false},visiting:()=>eye.go&&!eye.go.until?eye.go.i:null,here:()=>toks[eye.u]?toks[eye.u].at:0};
}
return {load};
})();
