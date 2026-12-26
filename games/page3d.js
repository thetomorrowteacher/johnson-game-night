/* Same Page in 3D: two stories drawn side by side, and then, in the shared rooms, two stories in one picture with the line between them moving.
   Each story is its own scene. In a shared room both scenes are drawn from the same camera and cut along the line, so whatever crosses it changes stories, people included.
   It only reads what games/page-sim.js keeps, so the TV and a phone can draw the same moment. The places are in games/page-worlds.js.
   Everything is built from shapes in code: there are no model files. three.js loads when a chapter is about to start. */
window.GN_PAGE3D=(function(){
"use strict";
let T=null,loading=null;const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,TAU=Math.PI*2,PI=Math.PI;
function load(){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;const r=document.createElement("canvas");if(!(r.getContext("webgl2")))throw new Error("no webgl2");return true}).catch(e=>{console.warn("3D off:",e.message);return false}))}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
/* what each guest and each of the family wears and how their hair sits. Everybody else's comes from avatars.js */
const HAIR={ennis:"fade",coral:"curls",essence:"tips",eden:"locs",smooth:"fade",auntie:"wrap",unc:"fade",puffs:"puffs",locs:"locs",fro:"fro",cap:"cap",queen:"bun"};

/* one view: the TV has one, a phone that looks through somebody's eyes has its own */
function make(o){
  o=o||{};const phone=!!o.phone,box=document.createElement("div");box.className="sp-view";
  const R=new T.WebGLRenderer({antialias:!phone,powerPreference:"high-performance"});R.domElement.setAttribute("aria-hidden","true");R.setPixelRatio(1);R.autoClear=false;box.append(R.domElement);
  const V3=(x,y,z)=>new T.Vector3(x,y,z),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),A=V3(),B=V3(),C=new T.Color();
  /* ---------- shapes ---------- */
  const kit={box:(w,h,d)=>new T.BoxGeometry(w,h,d),cyl:(a,b,h,n,open)=>new T.CylinderGeometry(a,b,h,n||12,1,!!open),ball:(r,n)=>new T.SphereGeometry(r,n||12,Math.max(5,(n||12)*.7|0)),cone:(r,h,n)=>new T.ConeGeometry(r,h,n||10),ring:(r,t,n,a)=>new T.TorusGeometry(r,t,7,n||18,a||TAU),
    rock:r=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+rnd(Math.round(x*40)*1.3+Math.round(y*40)*7.7+Math.round(z*40)*3.1)*.4;p.setXYZ(i,x*k,y*k*.8,z*k)}g.computeVertexNormals();return g}};
  const {box:bx,cyl,ball,cone,ring}=kit,WORLDS=window.GN_PAGEWORLDS(kit);
  /* a list of parts baked into one mesh. "soft" is a smoothed normal, used to push the ink outline out evenly, corners included */
  function model(parts){
    const P=[],N=[],K=[],L=[],F=[],I=[];let base=0;
    parts.forEach(([g,c,gl,x,y,z,rx,ry,rz,s])=>{M.compose(A.set(x||0,y||0,z||0),Q.setFromEuler(E.set(rx||0,ry||0,rz||0)),Array.isArray(s)?B.set(...s):B.setScalar(s||1));const nm=new T.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal,sum={},key=[];C.set(c);
      for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i).applyMatrix4(M);P.push(A.x,A.y,A.z);const k=Math.round(A.x*200)+","+Math.round(A.y*200)+","+Math.round(A.z*200);key.push(k);A.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(A.x,A.y,A.z);const q=sum[k]||(sum[k]=[0,0,0]);q[0]+=A.x;q[1]+=A.y;q[2]+=A.z;K.push(C.r,C.g,C.b);L.push(gl||0)}
      key.forEach(k=>{const q=sum[k],l=Math.hypot(...q)||1;F.push(q[0]/l,q[1]/l,q[2]/l)});
      if(g.index)for(let i=0;i<g.index.count;i++)I.push(base+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(base+i);base+=p.count});
    const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f("position",P,3);f("normal",N,3);f("color",K,3);f("glow",L,1);f("soft",F,3);g.setIndex(I);return g}
  const steps=new T.DataTexture(new Uint8Array([105,105,105,255,185,185,185,255,255,255,255,255]),3,1);steps.minFilter=steps.magFilter=T.NearestFilter;steps.needsUpdate=true;
  const paintM=new T.MeshToonMaterial({vertexColors:true,gradientMap:steps});paintM.onBeforeCompile=sh=>{sh.vertexShader="attribute float glow;varying float vGlow;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvGlow=glow;");sh.fragmentShader="varying float vGlow;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow*.75;")};
  const ink=w=>{const m=new T.MeshBasicMaterial({color:"#0d0a14",side:T.BackSide,fog:true});m.onBeforeCompile=sh=>{sh.vertexShader="attribute vec3 soft;\n"+sh.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+soft*"+w.toFixed(3)+";")};m.customProgramCacheKey=()=>"ink"+w;return m},inkS=ink(.035),inkL=ink(.09);
  const solid=(geo,line)=>{const g=new T.Mesh(geo,paintM);if(line!==0)g.add(new T.Mesh(geo,line||inkS));return g};
  const tex=(w,h,fn,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=phone?2:8;return t};
  /* ---------- floors: four metres of pattern, repeated ---------- */
  function floorTex([pat,a,b,c]){return tex(256,256,(g,w)=>{const R0=Math.random;g.fillStyle=a;g.fillRect(0,0,w,w);const ln=(x1,y1,x2,y2,q,col)=>{g.strokeStyle=col||c;g.lineWidth=q;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
    if(pat==="panel"){g.fillStyle=b;g.fillRect(10,10,108,108);g.fillRect(138,138,108,108);for(const p of [0,128])ln(p,0,p,w,7),ln(0,p,w,p,7);g.fillStyle=c;for(const x of [22,106,150,234])for(const y of [22,106,150,234])g.fillRect(x-3,y-3,6,6)}
    else if(pat==="grass"){for(let i=0;i<150;i++){const x=rnd(i)*w,y=rnd(i+99)*w;g.fillStyle=i%3?b:c;g.beginPath();g.moveTo(x-6,y);g.lineTo(x,y-15-rnd(i+5)*12);g.lineTo(x+6,y);g.fill()}for(let i=0;i<7;i++){g.fillStyle=["#fff","#ffe27a","#ff9ac8"][i%3];g.beginPath();g.arc(rnd(i+40)*w,rnd(i+60)*w,5,0,7);g.fill()}}
    else if(pat==="check"){g.fillStyle=b;g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);for(const p of [0,128])ln(p,0,p,w,6),ln(0,p,w,p,6)}
    else if(pat==="stone"){for(let r=0;r<4;r++)for(let k=0;k<3;k++){g.fillStyle=(r+k)%2?a:b;const x=k*92-(r%2?46:0);g.fillRect(x,r*64,88,60);if(x<0)g.fillRect(x+276,r*64,88,60)}for(let r=0;r<4;r++){ln(0,r*64+62,w,r*64+62,6);for(let k=0;k<4;k++)ln(k*92-(r%2?46:0)-2,r*64,k*92-(r%2?46:0)-2,r*64+62,6)}}
    else if(pat==="grid"){g.fillStyle=b;for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)g.fillRect(i*32,j*32,32,32);for(const p of [0,128])ln(p,0,p,w,8),ln(0,p,w,p,8)}
    else if(pat==="plank"){for(let r=0;r<4;r++){g.fillStyle=r%2?a:b;g.fillRect(r*64,0,64,w);ln(r*64,0,r*64,w,7);ln(r*64,(r*83)%w,r*64+64,(r*83)%w,6);g.globalAlpha=.35;for(let i=0;i<3;i++)ln(r*64+16+i*16,0,r*64+16+i*16+6*(i%2?1:-1),w,2);g.globalAlpha=1}}
    else if(pat==="sand"){for(let i=0;i<9;i++){g.strokeStyle=b;g.lineWidth=9;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,i*29+Math.sin(x/w*TAU*2+i)*7);g.stroke()}for(let i=0;i<12;i++){g.fillStyle=c;g.beginPath();g.arc(rnd(i+7)*w,rnd(i+31)*w,3+rnd(i)*4,0,7);g.fill()}}
    else if(pat==="lined"){for(let i=1;i<8;i++)ln(0,i*32,w,i*32,4,b);ln(30,0,30,w,5)}
    else if(pat==="blot"){for(let i=0;i<9;i++){const x=rnd(i+3)*w,y=rnd(i+77)*w,r=14+rnd(i)*30;g.fillStyle=b;g.beginPath();g.arc(x,y,r,0,7);g.fill();for(let j=0;j<5;j++){g.beginPath();g.arc(x+Math.cos(j*1.3+i)*r*1.4,y+Math.sin(j*1.3+i)*r*1.4,r*.16,0,7);g.fill()}}g.globalAlpha=.6;for(const p of [0])ln(p,0,p,w,6),ln(0,p,w,p,6);g.globalAlpha=1}
  },true)}
  /* the far ground, way under everything */
  function belowTex([a,pat,b]){return tex(256,256,(g,w)=>{g.fillStyle=a;g.fillRect(0,0,w,w);g.strokeStyle=g.fillStyle=b;if(pat==="grid"||pat==="lines"){g.lineWidth=pat==="grid"?5:4;for(let i=0;i<=w;i+=64){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);if(pat==="grid"){g.moveTo(i,0);g.lineTo(i,w)}g.stroke()}}else if(pat==="plank"){g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,w);g.stroke()}}
    else for(let i=0;i<14;i++){const x=rnd(i+1)*w,y=rnd(i+50)*w,r=16+rnd(i)*36;for(const dx of [0,-w,w])for(const dy of [0,-w,w]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,b);q.addColorStop(1,b+"00");g.globalAlpha=pat==="dust"||pat==="dune"?.45:.6;g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,r*2,r*2)}}},true)}
  /* a floor: pattern on top in real size, plain sides, and a bright edge so you can see where it stops */
  function slab(w,h,d,mats){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++)if(Math.abs(n.getY(i))>.5)u.setXY(i,p.getX(i)/4,p.getZ(i)/4);g.translate(0,-h/2,0);const m=new T.Group(),a=new T.Mesh(g,[mats.side,mats.side,mats.top,mats.side,mats.side,mats.side]);m.add(a);
    const t=.16,e=new T.Mesh(model([[bx(t,.24,d+t),mats.W.trim,.35,-w/2,-.1,0],[bx(t,.24,d+t),mats.W.trim,.35,w/2,-.1,0],[bx(w+t,.24,t),mats.W.trim,.35,0,-.1,-d/2],[bx(w+t,.24,t),mats.W.trim,.35,0,-.1,d/2]]),paintM);m.add(e);return m}

  /* ---------- people. About 1.7 metres, big head, made to be read from behind and from across the room ---------- */
  function person(inf,W){
    const c=inf.color,sk=inf.skin,sg="#1b1a24",hair="#1c1310",h=HAIR[inf.av]||"fade",hd=[[ball(.34,14),sk,0,0,0,0],[ball(.06,6),"#fff",.2,-.12,.02,-.31],[ball(.06,6),"#fff",.2,.12,.02,-.31],[ball(.035,6),"#111",0,-.12,.02,-.36],[ball(.035,6),"#111",0,.12,.02,-.36]];
    const drape=(n,len,r,col,tip)=>Array.from({length:n},(_,i)=>{const a=-.25+(PI+.5)*i/(n-1),x=Math.cos(a)*.32,z=Math.sin(a)*.3;return [[cyl(r,r*.8,len,5),col,0,x,.02-len/2,z,z*.35,0,-x*.35],...(tip?[[ball(r*1.25,5),tip,.15,x*1.12,.02-len,z*1.12]]:[])]}).flat();
    if(h==="fade")hd.push([ball(.36,12),hair,0,0,.06,.03,0,0,0,[1,.9,1]]);
    if(h==="fro")hd.push([ball(.52,12),hair,0,0,.16,.08]);
    if(h==="curls")hd.push([ball(.38,12),"#3a2016",0,0,.07,.04],...Array.from({length:15},(_,i)=>[ball(.15,6),i%2?"#3a2016":"#4a2a1c",0,Math.cos(-.2+i%5*.88)*.36,.12-Math.floor(i/5)*.24,Math.sin(-.2+i%5*.88)*.32+.04]));
    if(h==="tips"||h==="locs")hd.push([ball(.37,12),h==="locs"?"#4a2e1e":hair,0,0,.06,.03],...drape(9,h==="tips"?.42:.72,.065,h==="locs"?"#4a2e1e":hair,h==="tips"?"#e8322a":null));
    if(h==="tips")hd.push([ring(.38,.045,12,PI),"#49d13a",.5,0,.06,0],[cyl(.13,.13,.1,10),"#49d13a",.5,-.38,0,0,0,0,PI/2],[cyl(.13,.13,.1,10),"#49d13a",.5,.38,0,0,0,0,PI/2]);
    if(h==="puffs")hd.push([ball(.36,12),hair,0,0,.05,.04],[ball(.22,8),hair,0,-.32,.3,.04],[ball(.22,8),hair,0,.32,.3,.04]);
    if(h==="wrap")hd.push([ball(.38,12),c,0,0,.1,.05],[ball(.2,8),c,0,0,.4,.1]);if(h==="bun")hd.push([ball(.36,12),hair,0,0,.05,.03],[ball(.2,8),hair,0,0,.38,.1]);
    if(h==="cap")hd.push([ball(.37,12),c,0,0,.09,.03,0,0,0,[1,.85,1]],[bx(.44,.06,.3),c,0,0,.1,-.42]);
    const up=(l,y)=>l.map(p=>{const q=p.slice();q[4]=(q[4]||0)+y;return q}),hat=h==="fro"||h==="puffs"?up(W.hat,.12):W.hat;
    const body=[...up(hd,1.42),...up(hat,1.42),[cyl(.2,.27,.5,10),sg,0,0,.86,0],[bx(.43,.06,.36),c,.7,0,1.02,0],[bx(.06,.44,.05),c,.8,0,.86,.255],[ball(.2,8),sg,0,0,1.1,0,0,0,0,[1.25,.6,.9]],[cyl(.26,.24,.14,10),"#2a2834",0,0,.6,0]];
    if(inf.av==="ennis")body.push([bx(.34,.42,.18),"#2a2834",0,0,.9,.3],[bx(.24,.05,.02),c,.9,0,1,.4]);
    if(inf.av==="eden")body.push([ball(.16,8),"#35c8e8",.4,-.3,.66,.1]);
    const leg=[[cyl(.115,.13,.44,8),sg,0,0,-.2,0],[bx(.03,.34,.03),c,.8,.11,-.2,0],[bx(.2,.14,.34),"#17151f",0,0,-.47,-.05],[bx(.21,.05,.35),"#c04ad8",.4,0,-.53,-.05]],arm=[[cyl(.085,.08,.36,8),sg,0,0,-.17,0],[bx(.03,.26,.03),c,.8,.08,-.16,0],[ball(.095,8),sk,0,0,-.38,0]];
    const g=new T.Group(),rig={g,in:new T.Group()};g.add(rig.in);const gl=geoOf(inf,W,{body,leg,arm});rig.body=solid(gl.body);rig.l=[-.13,.13].map(x=>{const q=solid(gl.leg);q.position.set(x,.56,0);return q});rig.a=[-.31,.31].map(x=>{const q=solid(gl.arm);q.position.set(x,1.1,0);return q});rig.in.add(rig.body,...rig.l,...rig.a);
    rig.wing=new T.Mesh(gl.wing||(gl.wing=model([[cone(1.1,.5,8),inf.color,.3,0,2.35,0],[cyl(.03,.03,.9,5),"#222",0,.2,1.8,0]])),paintM);rig.in.add(rig.wing);
    rig.plane=new T.Mesh(planeG||(planeG=model([[cone(.55,1.6,3),"#ffffff",.35,0,0,0,-PI/2,0,PI,[1,1,.35]]])),paintM);rig.plane.add(new T.Mesh(planeG,inkS));g.add(rig.plane);return rig}
  let planeG=null;const people={};const geoOf=(inf,W,p)=>{const k=inf.av+inf.color+W.id;return people[k]||(people[k]={body:model(p.body),leg:model(p.leg),arm:model(p.arm)})};
  function pose(r,m,t,ride){const run=m.run||0,sp=clamp(((run-(r.run||0))/Math.max(.001,t-(r.t||0)))/7,0,1.2);if(t-(r.t||0)>.012){r.sp=mix(r.sp||0,sp,.35);r.run=run;r.t=t}const v=r.sp||0,fly=m.st==="fly";r.in.visible=!fly;r.plane.visible=fly;
    const f=-m.face;let d=((f-(r.f==null?f:r.f)+PI)%TAU+TAU)%TAU-PI;r.f=(r.f==null?f:r.f)+d*.3;r.g.rotation.y=r.f;if(fly){r.g.rotation.y=Math.PI*0-.2*Math.sin(t*6);r.plane.rotation.z=Math.sin(t*9)*.25;r.plane.position.y=.8;return}
    const k=run*2.3,air=!m.g&&!ride,w=Math.sin(k)*.95*v;r.l[0].rotation.x=air?.7:w;r.l[1].rotation.x=air?-.35:-w;r.a[0].rotation.set(air?2.4:-w*.9,0,air?-.5:-.12);r.a[1].rotation.set(air?2.4:w*.9,0,air?.5:.12);
    if(m.act>0)r.a[1].rotation.set(1.7+Math.sin(m.act*14)*.3,0,0);if(ride){r.a[0].rotation.set(1,0,-.4);if(!(m.act>0))r.a[1].rotation.set(1,0,.4)}
    const gl=m.glide&&m.in&&m.in.jh&&!m.g;r.wing.visible=!!gl;if(gl)r.a[0].rotation.x=r.a[1].rotation.x=3;
    r.in.position.y=air||ride?0:Math.abs(Math.sin(k))*.07*v+Math.sin(t*2.2+k)*.012;r.in.rotation.x=-v*.16;const hot=m.inv>0&&m.blink&&Math.sin(t*22)>.2;r.in.visible=!hot||reduce}

  /* ---------- a story: its sky, its light, and whichever rooms are close ---------- */
  const mid=new T.Scene();mid.add(new T.HemisphereLight("#fff","#667",2.2));const sun2=new T.DirectionalLight("#fff",1.6);sun2.position.set(4,9,6);mid.add(sun2);
  let pages=[],S0=null,inf=null,labels={},shade=null,time=0,eye=null,cams=[],ed=null,seam=null,pads=[],vehicle=null,mapOpen=[false,false];
  const plain=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o)),shine=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c,transparent:true,depthWrite:false},o));
  function page(q,ch){
    const id=ch.stories[q].look,W=Object.assign({id},WORLDS[id]),sc=new T.Scene();sc.fog=new T.Fog(W.fog[0],W.fog[1],W.fog[2]);sc.add(new T.HemisphereLight(W.hemi[0],W.hemi[1],W.hemi[2]));const sun=new T.DirectionalLight(W.sun[0],W.sun[1]);sun.position.set(...W.sun[2]);sc.add(sun);
    /* sky: a ball around the camera, painted from the top down */
    const sg=new T.SphereGeometry(300,24,16),col=[],p=sg.attributes.position,a=new T.Color(W.sky[0]),b=new T.Color(W.sky[1]),c=new T.Color(W.sky[2]),f=new T.Color(W.fog[0]);for(let i=0;i<p.count;i++){const y=p.getY(i)/300;y>.42?C.copy(b).lerp(a,clamp((y-.42)/.5,0,1)):y>.06?C.copy(c).lerp(b,(y-.06)/.36):C.copy(f).lerp(c,clamp((y+.06)/.12,0,1));col.push(C.r,C.g,C.b)}sg.setAttribute("color",new T.Float32BufferAttribute(col,3));
    const sky=new T.Group(),dome=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-9;sky.add(dome);
    if(W.stars){const n=[],r=280;for(let i=0;i<W.stars;i++){const u=rnd(i)*TAU,v=.08+rnd(i+500)*.9;n.push(Math.cos(u)*Math.cos(v)*r,Math.sin(v)*r,Math.sin(u)*Math.cos(v)*r)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(n,3));const s=new T.Points(g,new T.PointsMaterial({color:"#fff",size:2.4,sizeAttenuation:false,fog:false,depthWrite:false}));s.renderOrder=-8;sky.add(s)}
    if(W.orb){const [oc,or,d,two]=W.orb,put=(cc,r,x,y,z)=>{const l=Math.hypot(x,y,z),m=new T.Mesh(new T.CircleGeometry(r*2,40),new T.MeshBasicMaterial({color:cc,fog:false,depthWrite:false}));m.position.set(x/l*270,y/l*270,z/l*270);m.lookAt(0,0,0);m.renderOrder=-7;sky.add(m);return m};put(oc,or,...d);if(two)put(two,or*.5,d[0]+.32,d[1]-.04,d[2])}
    sc.add(sky);const bt=belowTex(W.below);bt.repeat.set(75,75);const low=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshBasicMaterial({map:bt}));low.rotation.x=-PI/2;low.position.y=-9;sc.add(low);
    const ft=floorTex(W.floor),mats={W,top:new T.MeshLambertMaterial({map:ft}),side:plain(W.under)},geo={};
    /* what's in the air */
    const an=phone?Math.round(W.air[2]*.4):W.air[2],ap=new T.BufferGeometry(),av=new Float32Array(an*3);ap.setAttribute("position",new T.BufferAttribute(av,3));const air=new T.Points(ap,new T.PointsMaterial({color:W.air[1],size:{rain:.12,bubble:.22,fire:.16,spark:.14,bit:.22,confetti:.2,steam:.5}[W.air[0]]||.12,transparent:true,opacity:W.air[0]==="steam"?.18:.75,depthWrite:false}));air.frustumCulled=false;sc.add(air);
    const pg={q,W,sc,sky,low,mats,geo,rooms:{},rigs:{},air,av,bt};
    pg.propG=W.props.map(p=>model(p[6]));pg.shade={};inf&&S0.order.forEach(pid=>{const r=person(inf[pid],W);sc.add(r.g);pg.rigs[pid]=r;const d=new T.Mesh(new T.CircleGeometry(.42,18),shine("#000",{opacity:.38}));d.rotation.x=-PI/2;sc.add(d);pg.shade[pid]=d});
    /* sparks */
    const N=90,bg=new T.InstancedMesh(new T.BoxGeometry(.16,.16,.16),new T.MeshBasicMaterial({color:"#fff"}),N);bg.frustumCulled=false;for(let i=0;i<N;i++){bg.setMatrixAt(i,M.makeScale(0,0,0));bg.setColorAt(i,C.set("#fff"))}sc.add(bg);pg.bits={m:bg,l:Array.from({length:N},()=>({t:0})),i:0};return pg}
  /* paint something for this place once and keep it */
  const once=(pg,k,fn)=>pg.geo[k]||(pg.geo[k]=fn());
  function room(pg,i){
    const L=S0.L,r=L.rooms[i],g=new T.Group(),W=pg.W,q=pg.q,mine=o=>o.room===i&&(o.st===q||o.st===2),d={g,plats:[],nodes:[],haz:[],gates:[],words:null,ob:[],boards:[]};pg.sc.add(g);const at=(o,x,y,s)=>{o.position.set(x,y,-s);g.add(o);return o};
    L.plats.filter(mine).forEach(p=>{const w=p.x1-p.x0,l=p.s1-p.s0,h=p.lift?.5:p.y>0?p.y+1.2:1.2,m=at(slab(w,h,l,pg.mats),(p.x0+p.x1)/2,p.y,(p.s0+p.s1)/2),e={p,m};
      if(p.need!=null||p.lift){const lg=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,.3,l)),new T.LineBasicMaterial({color:W.glow,transparent:true,opacity:.8}));at(lg,(p.x0+p.x1)/2,p.y-.15+(p.lift?p.lift[1]:0),(p.s0+p.s1)/2);e.ghost=lg}d.plats.push(e)});
    L.nodes.filter(mine).forEach(n=>{const e={n};if(n.k==="plate"){e.m=at(new T.Mesh(model([[cyl(1.2,1.3,.18,22),W.trim,.2,0,.09,0],[cyl(.9,.9,.22,22),W.glow,.7,0,.09,0]]),paintM),n.x,n.y,n.s)}
      else{e.m=new T.Group();const orb=new T.Mesh(once(pg,"orb",()=>model([[ball(.42,14),W.glow,.8,0,0,0]])),paintM);orb.add(new T.Mesh(orb.geometry,inkS));e.orb=orb;e.on=new T.Mesh(once(pg,"orbOn",()=>model([[ball(.5,14),"#6bff7a",1,0,0,0]])),paintM);
        if(n.far){e.m.add(new T.Mesh(once(pg,"halo",()=>model([[ring(.85,.12,22),W.trim,.6,0,0,0]])),paintM))}else{const s=n.k==="sync"?1.5:1;e.m.add(solid(once(pg,"post"+s,()=>model([[cyl(.3*s,.5*s,.9*s,8),W.press[0],0,0,-.95*s,0],[cyl(.46*s,.46*s,.14,12),W.trim,.4,0,-.5*s,0]]))));orb.scale.setScalar(s);e.on.scale.setScalar(s);e.lift=1.4*s}
        e.m.add(orb,e.on);at(e.m,n.x,n.y+(n.far?0:e.lift),n.s)}
      e.arrow=at(new T.Mesh(once(pg,"arrow",()=>model([[cone(.36,.7,4),"#fff27a",1,0,0,0,PI]])),paintM),n.x,n.y+2.8,n.s);e.arrow.add(new T.Mesh(e.arrow.geometry,inkS));d.nodes.push(e)});
    L.haz.filter(mine).forEach(h=>{const e={h};if(h.k==="arm"){const [rad,c,gl,c2,kind]=W.arm,l=h.len;e.m=new T.Group();const parts=kind==="box"?[[bx(rad*2,rad*2,l*2),c,gl,0,0,0]]:[[cyl(rad,rad,l*2,10),c,gl,0,0,0,PI/2]];for(let j=-3;j<=3;j++)if(j&&(kind==="cane"||Math.abs(j)===3))parts.push([kind==="box"?bx(rad*2.3,rad*2.3,.4):cyl(rad*1.12,rad*1.12,.45,10),c2,gl*.5,0,0,j*l/3.15,kind==="box"?0:PI/2]);
          e.m.add(solid(model(parts)));at(e.m,h.x,.5,h.s);at(solid(once(pg,"hub",()=>model([[cyl(.4,.6,1.1,10),W.press[0],0,0,.55,0],[ball(.36,10),W.glow,.7,0,1.15,0]]))),h.x,0,h.s)}
      else if(h.k==="press"){const w=h.x1-h.x0,[c,c2,c3]=W.press;e.m=at(solid(model([[bx(w,3.4,1.5),c,0,0,2,0],[bx(w+.2,.4,1.7),c2,.3,0,.32,0],[bx(w+.2,.3,1.7),c2,.2,0,3.5,0],...Array.from({length:5},(_,j)=>[bx(.7,.7,.2),c3,.6,-3+j*1.5,1.9,.75,0,0,.78])]),inkS),0,0,h.s);const w2=new T.Mesh(new T.PlaneGeometry(w,1.9),shine("#ff3b30",{opacity:.4}));w2.rotation.x=-PI/2;e.warn=at(w2,0,.03,h.s)}
      else{const w=h.x1-h.x0,[rad,c,gl,c2]=W.bar;e.m=at(new T.Group(),0,0,h.s);e.m.add(solid(model([[cyl(rad,rad,w,8),c,gl,0,.45,0,0,0,PI/2],[bx(.3,.9,.4),c2,0,-w/2,.42,0],[bx(.3,.9,.4),c2,0,w/2,.42,0]])))}d.haz.push(e)});
    L.gates.filter(mine).forEach(o=>{const m=solid(model([[bx(8,3.2,.3),W.press[0],0,0,1.6,0],...Array.from({length:4},(_,j)=>[bx(.24,3.3,.4),W.trim,.4,-3+j*2,1.6,0]),[bx(8.2,.3,.5),W.glow,.7,0,3.2,0]]));d.gates.push({o,m:at(m,0,0,o.s)})});
    const ws=L.words.filter(mine);if(ws.length){const m=new T.InstancedMesh(once(pg,"word",()=>model([[bx(.46,.6,.06),"#fff6d8",.55,0,0,0],[bx(.3,.05,.08),"#2a2030",0,0,.16,0],[bx(.3,.05,.08),"#2a2030",0,0,.04,0],[bx(.2,.05,.08),"#e0483a",.5,-.05,-.1,0],[bx(.54,.68,.03),"#ffb81a",.5,0,0,0]])),paintM,ws.length);m.frustumCulled=false;g.add(m);d.words={m,l:ws}}
    if(r.kind==="ride")r.ob.forEach((o,j)=>{const [c,c2,c3]=W.press,w=o.k==="lane"?3.4:13,m=o.k==="low"?solid(model([[bx(w,.7,.6),c2,.3,0,.4,0],...Array.from({length:7},(_,n)=>[bx(.7,.72,.62),c3,.5,-5.4+n*1.8,.4,0,0,0,0])])):o.k==="lane"?solid(model([[bx(w,2.8,1.6),c,0,0,1.4,0],[bx(w+.2,.3,1.8),c2,.4,0,2.8,0],[bx(1.2,1.2,.2),c3,.6,0,1.4,.8,0,0,.78]])):solid(model([[bx(w,5,.7),c,0,0,2.5,0],[bx(w+.2,.35,.9),c2,.5,0,5,0],[ring(1.6,.22,24),c3,1,0,2.4,.45],[ring(.7,.2,18),c3,1,0,2.4,.45]]));d.ob.push({o,j,m:at(m,o.x,0,o.s)})});
    /* the way out: a door with a light for each crew */
    if(i<L.rooms.length-1){const D=new T.Group();g.add(D);const m=solid(model([[bx(.8,5,.8),W.press[0],0,-4.4,2.5,0],[bx(.8,5,.8),W.press[0],0,4.4,2.5,0],[bx(9.8,1,1),W.trim,.3,0,5.2,0]]));at(m,0,0,r.s1-.2);D.add(m);const leaf=at(solid(model([[bx(8,4.8,.3),"#f7f1e0",.15,0,2.4,0],...Array.from({length:7},(_,j)=>[bx(6.4-(j%3),.12,.36),j===2?"#e0483a":"#5a5668",.1,-.3,3.9-j*.5,0])])),0,0,r.s1-.2),li=[-1,1].map(x=>{const b=new T.Mesh(ball(.32,12),new T.MeshBasicMaterial({color:"#444"}));at(b,x*1.2,5.25,r.s1-.75);D.add(b);return b});D.add(leaf);d.door={leaf,li,D};
      const z=new T.Mesh(new T.PlaneGeometry(8,.5),shine(W.glow,{opacity:.6}));z.rotation.x=-PI/2;at(z,0,.03,r.e+.5)}
    L.boards.filter(b=>b.room===i&&b.st===q).forEach(b=>{const t=tex(192,64*b.rows,(c,w,h)=>{c.fillStyle="#f7f1e0";c.fillRect(0,0,w,h);for(let y=0;y<b.rows;y++)for(let x=0;x<3;x++){const on=b.lane[y]===x,Y=h-(y+1)*64;c.fillStyle=on?"#2fbf5a":"#c9c0b0";c.fillRect(x*64+4,Y+4,56,56);if(on){c.fillStyle="#fff";c.font="900 40px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("\u2191",x*64+32,Y+34)}}}),m=new T.Mesh(new T.PlaneGeometry(3.4,1.15*b.rows),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,fog:false}));at(m,0,2.2+1.15*b.rows/2,b.s0+b.rows*3+1);d.boards.push({b,m})});
    /* what stands around */
    const by=W.props.map(()=>[]),len=r.s1-r.s0,wide=r.shared?r.kind==="ride"?2:4.500:0;W.props.forEach((p,k)=>{const n=Math.max(1,Math.round(len/10*p[1]*(phone?.5:1)));for(let j=0;j<n;j++){const h=i*97+k*31+j*7.3+q*500,side=rnd(h)<.5?-1:1,x=side*(p[2]+wide+(p[3]-p[2])*Math.pow(rnd(h+1),1.4)),sz=mix(p[5][0],p[5][1],rnd(h+3));by[k].push([x,p[4]==="ground"?-9:mix(p[4][0],p[4][1],rnd(h+4)),r.s0+rnd(h+2)*len,sz,rnd(h+5)*TAU*(p[4]==="ground"?1:.12),p[4]!=="ground"])}});
    by.forEach((l,k)=>{[paintM,phone?null:inkL].forEach(mt=>{if(!mt)return;const m=new T.InstancedMesh(pg.propG[k],mt,l.length);l.forEach(([x,y,s,z,ry],j)=>{m.setMatrixAt(j,M.compose(A.set(x,y,-s),Q.setFromEuler(E.set(0,ry,0)),B.setScalar(z)))});m.computeBoundingSphere();g.add(m)})});
    if(r.kind==="ride"){d.car=new T.Group();const v=ride(S0.ch.id,W);v.add(new T.Mesh(v.geometry,inkS));d.car.add(v);g.add(d.car)}
    return d}
  /* a ride for each chapter. The riders stand about a metre up */
  function ride(id,W){const wh="#f1ede4",gr="#1c1b26";return new T.Mesh(model(({
    rain:[[ball(1.5,14),wh,0,0,-.2,.6,0,0,0,[1,.75,1.9]],[ball(1.05,14),wh,0,0,.35,-2.6],[cone(.42,.9,4),wh,0,-.6,1.35,-2.5],[cone(.42,.9,4),wh,0,.6,1.35,-2.5],[ring(.95,.16,16),gr,0,0,.05,-1.75],[ball(.2,8),"#35e0ff",1,0,.95,-1.75],...[-1,1].flatMap(x=>[-1.1,1.9].map(z=>[cyl(.32,.28,1.2,8),wh,0,x*.8,-1,z])),...Array.from({length:7},(_,i)=>[ball(.34-i*.02,8),i%2?gr:wh,0,Math.sin(i*.6)*.3,.2+i*.34,3.2+i*.22]),[ball(.18,8),"#35e0ff",1,.1,2.5,4.7]],
    stove:[[cyl(2.7,2.4,.6,22),"#26262e",0,0,.55,0],[cyl(2.4,2.4,.62,22),"#3a3a46",0,0,.6,0],[bx(.7,.35,3.6),"#8a4a24",0,0,.6,4],[ball(.7,10),"#ffc21a",.3,1.1,.92,-1.2,0,0,0,[1,.4,1]]],
    crown:[[bx(4.6,.8,2.6),"#7a2fb0",0,0,.5,0],[bx(4.6,2,.6),"#7a2fb0",0,0,1.1,1.5],[bx(.7,1.4,2.8),"#5a1f8a",0,-2.4,.9,0],[bx(.7,1.4,2.8),"#5a1f8a",0,2.4,.9,0],[ball(.3,8),"#ffcf2e",.6,-2.4,1.8,-1.2],[ball(.3,8),"#ffcf2e",.6,2.4,1.8,-1.2],[cone(.5,1,8),"#35e0ff",1.2,-1.6,-.4,0,PI],[cone(.5,1,8),"#35e0ff",1.2,1.6,-.4,0,PI]],
    deep:[[bx(3.6,.5,6),"#2f6f6a",0,0,.6,0],[bx(.2,1.2,6),"#c8872a",.1,-1.8,1.2,0],[bx(.2,1.2,6),"#c8872a",.1,1.8,1.2,0],...[-1.6,1.6].flatMap(x=>[-2,2].map(z=>[cyl(.6,.6,.3,14),gr,0,x,0,z,0,0,PI/2])),[ball(.35,8),"#fff2a0",1.4,0,1,-3.1]],
    juke:[[bx(4,1,2.6),"#17121f",0,0,.4,0],[bx(4,.9,.3),"#17121f",0,0,1.3,-1.4],[bx(3.8,.14,.8),"#fff6e6",.3,0,.95,1.55],...Array.from({length:9},(_,i)=>[bx(.18,.16,.5),"#111",0,-1.6+i*.4,1.05,1.4]),...[-1.6,1.6].flatMap(x=>[-1,1].map(z=>[cyl(.2,.14,.8,7),"#d8a02a",.2,x,-.4,z]))],
    last:[[cone(2.4,7,3),"#ffffff",.25,0,.75,-.5,-PI/2,0,PI,[1,1,.2]],[bx(.08,1.1,6),"#e6e0d0",.1,0,.3,0]]})[id]||[[bx(4,.6,5),W.trim,.2,0,.6,0]]),paintM)}
  /* The Editor: as tall as a house, black suit, tiny glasses, one very big red pencil */
  function editor(){const g=new T.Group(),b=solid(model([[cyl(1.8,5.4,11,12),"#17151f",0,0,5.5,0],[bx(2.2,6.5,.4),"#f4efe2",.1,0,7.5,2.5,-.32],[bx(.7,5,.3),"#e0322a",.4,0,7.6,2.8,-.32],[ball(2.3,16),"#e8e2d6",0,0,13,0,0,0,0,[1,1.15,1]],[ring(.72,.14,18),"#17151f",0,-.85,13.3,2.1],[ring(.72,.14,18),"#17151f",0,.85,13.3,2.1],[bx(.5,.14,.14),"#17151f",0,0,13.3,2.2],[ball(.28,8),"#ff2f2f",1.4,-.85,13.3,2],[ball(.28,8),"#ff2f2f",1.4,.85,13.3,2],[bx(1.5,.16,.3),"#17151f",0,0,11.9,2.1],[cyl(2.45,2.5,.4,18),"#17151f",0,0,14.6,0],[cyl(1.5,1.7,2.4,16),"#17151f",0,0,15.8,0]]),inkL),p=new T.Group();p.add(solid(model([[cyl(.55,.55,9,6),"#e0322a",.25,0,0,0],[cone(.55,1.5,6),"#f3d9b0",0,0,-5.2,0,PI],[cone(.2,.6,6),"#e0322a",.6,0,-5.7,0,PI],[cyl(.6,.6,.9,6),"#ff9ab0",0,0,4.8,0],[ball(.95,10),"#17151f",0,0,1.4,0]]),inkL));p.position.set(5.4,9,3.5);g.add(b,p);g.b=b;g.p=p;return g}
  function label(pid){const i=inf[pid],t=tex(256,72,(c,w,h)=>{c.font="900 38px Figtree,Arial,sans-serif";const n=i.name.length>11?i.name.slice(0,10)+"\u2026":i.name,tw=Math.min(220,c.measureText(n).width),x=(w-tw)/2-16;c.fillStyle="#15130e";c.beginPath();c.roundRect(x-5,1,tw+42,56,20);c.fill();c.fillStyle=i.color;c.beginPath();c.roundRect(x,6,tw+32,46,16);c.fill();c.beginPath();c.moveTo(w/2-11,54);c.lineTo(w/2+11,54);c.lineTo(w/2,69);c.fill();c.fillStyle=i.ink;c.textAlign="center";c.textBaseline="middle";c.fillText(n,w/2,31,220)}),s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(2.3,.65,1);s.renderOrder=20;mid.add(s);return s}

  function wipeAll(){pages.forEach(p=>p.sc.traverse(drop));pages=[];Object.values(labels).forEach(l=>{mid.remove(l);l.material.map.dispose();l.material.dispose()});labels={};if(ed){mid.remove(ed);ed=null}pads.forEach(p=>mid.remove(p));pads=[];if(seam){mid.remove(seam);seam=null}cams=[]}
  const keepG=new Set();function drop(o){if(o.isInstancedMesh)o.dispose();if(o.geometry&&!keepG.has(o.geometry))o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||m===paintM||m===inkS||m===inkL)return;if(m.map)m.map.dispose();m.dispose()})}
  function start(S,infos){wipeAll();S0=S;inf=infos;for(const k in people)delete people[k];planeG=null;pages=[page(0,S.ch),page(1,S.ch)];S.order.forEach(p=>{labels[p]=label(p)});
    seam=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:"#fff",transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false,map:tex(64,64,(g,w)=>{const q=g.createLinearGradient(0,w,0,0);q.addColorStop(0,"#fff");q.addColorStop(.12,"#8f8f9f");q.addColorStop(1,"#000");g.fillStyle=q;g.fillRect(0,0,w,w)})}));mid.add(seam);
    pads=[0,1].map(q=>{const g=new T.Group(),c=pages[q].W.glow;const d=new T.Mesh(new T.CircleGeometry(2.4,30),shine(c,{opacity:.55}));d.rotation.x=-PI/2;const r=new T.Mesh(model([[ring(2.4,.14,34),c,1,0,0,0,PI/2]]),paintM),a=new T.Mesh(model([[cone(.6,1.1,4),c,1,0,0,0,PI]]),paintM);a.add(new T.Mesh(a.geometry,inkS));g.add(d,r,a);g.a=a;mid.add(g);return g});ed=editor();mid.add(ed)}

  /* ---------- every frame ---------- */
  function updatePage(pg,S,t,dt){
    const now=S.room,r=S.R(),Lk=pg.W;for(const i of [now-1,now,now+1])if(S.L.rooms[i]&&!pg.rooms[i]&&(i<=now||pg.warm))pg.rooms[i]=room(pg,i);pg.warm=t-(pg.rt||0)>.6;if(pg.last!==now){pg.last=now;pg.rt=t;pg.warm=false}
    for(const i in pg.rooms)if(Math.abs(i-now)>1){pg.sc.remove(pg.rooms[i].g);pg.rooms[i].g.traverse(o=>{if(!Object.values(pg.geo).includes(o.geometry)&&!pg.propG.includes(o.geometry)&&o.material!==pg.mats.top&&!(Array.isArray(o.material)))drop(o)});delete pg.rooms[i]}
    const want=now>=0&&!r.shared?S.wanted(pg.q):[];
    for(const i in pg.rooms){const d=pg.rooms[i];
      d.plats.forEach(({p,m,ghost})=>{const on=S.solid(p);m.position.x=(p.x0+p.x1)/2+S.px(p);m.position.y=S.py(p);const left=p.need!=null&&on&&S.on[p.need]!==Infinity?S.on[p.need]-S.t:9;m.visible=on&&(left>2||Math.sin(t*14)>-.3);if(ghost){ghost.visible=p.lift?(S.lift[p.id]||0)<.98:!on;ghost.material.opacity=.5+Math.sin(t*4)*.3}});
      d.nodes.forEach(e=>{const n=e.n,on=S.lit(n.id),w=want.includes(n)||n.k==="sync"&&!on&&+i===now;if(e.orb){e.orb.visible=!on;e.on.visible=on;e.orb.position.y=Math.sin(t*3+n.id)*.08}else e.m.scale.y=on?.4:1;e.arrow.visible=w&&!on;e.arrow.position.y=n.y+(n.k==="plate"?1.6:n.far?2:3)+Math.abs(Math.sin(t*4))*.4;e.arrow.rotation.y=t*2});
      d.haz.forEach(e=>{const h=e.h;if(h.k==="arm")e.m.rotation.y=-S.arm(h);else if(h.k==="press"){const k=S.press(h);e.m.position.y=4.6*(1-k);e.warn.material.color.set(S.lit(h.need)?"#3fdf6a":"#ff3b30");e.warn.material.opacity=S.lit(h.need)?.35:.25+k*.4}else e.m.position.z=-S.bar(h)});
      d.gates.forEach(e=>{const up=S.lit(e.o.need);e.k=mix(e.k||0,up?1:0,.12);e.m.position.y=-3.6*e.k;e.m.visible=e.k<.97});
      if(d.words)d.words.l.forEach((w,j)=>{const got=S.gotW[w.i];d.words.m.setMatrixAt(j,got?M.makeScale(0,0,0):M.compose(A.set(w.x,w.y+Math.sin(t*2.4+w.s)*.12,-w.s),Q.setFromEuler(E.set(0,t*1.6+w.s,0)),B.setScalar(1)))}),d.words.m.instanceMatrix.needsUpdate=true;
      if(d.door){d.door.D.visible=+i>=now;const open=S.open&&+i===now||+i<now;d.dk=mix(d.dk||0,open?1:0,.1);d.door.leaf.position.y=5.4*d.dk;d.door.leaf.visible=d.dk<.95;if(+i===now)[0,1].forEach(c=>d.door.li[c].material.color.set(S.open||S.team(c).some(m=>m.st==="on"&&m.s>r.e+.6)?"#6bff7a":"#3a3646"))}
      d.boards.forEach(e=>{e.m.visible=mapOpen[S.crewOf(pg.q)]&&+i===now});
      d.ob.forEach(e=>{e.m.visible=!(S.ride&&S.ride.gone[e.j]&&e.o.k==="wall")});
      if(d.car){const v=S.ride;d.car.visible=!!v;if(v){d.car.position.set(v.x,v.y+.25+Math.sin(t*9)*.04,-v.s);d.car.rotation.z=mix(d.car.rotation.z,clamp(((d.px==null?v.x:d.px)-v.x)*2.4,-.3,.3),.2);d.px=v.x;d.car.visible=!(v.inv>0&&S.t-(S.rt||0)>3&&Math.sin(t*22)>.4)}}}
    S.order.forEach(p=>{const m=S.players[p],g=pg.rigs[p],on=m.st!=="bench"&&(r.shared||S.story(m.crew)===pg.q);g.g.visible=on;const sh=pg.shade[p];sh.visible=on&&m.st==="on"&&!S.ride;if(!on)return;g.g.position.set(m.x,m.y,-m.s);pose(g,m,t,!!S.ride);if(sh.visible){const f=S.floor(pg.q,m.x,m.s,m.y+.2);sh.visible=!!f;if(f){sh.position.set(m.x,f.y+.04,-m.s);sh.scale.setScalar(clamp(1.15-(m.y-f.y)*.12,.5,1.2))}}});
    /* the boss' bars belong to the page they land on, so the line cuts them off */
    if(S.boss||pg.bars){const B0=pg.bars||(pg.bars=[]),l=S.boss?S.boss.atk.filter(a=>a.k!=="sweep"&&a.pg===pg.q&&a.t>-.01):[];while(B0.length<l.length){const g=new T.Group(),w=new T.Mesh(new T.PlaneGeometry(1,1),shine("#ff2f2f",{opacity:.4})),b=solid(model([[bx(1,1,1),"#0b0a10",0,0,.5,0],[bx(1.01,.08,1.01),"#e0322a",.7,0,.1,0]]),0);w.rotation.x=-PI/2;w.position.y=.05;g.add(w,b);g.w=w;g.b=b;pg.sc.add(g);B0.push(g)}
      B0.forEach((g,i)=>{const a=l[i];g.visible=!!a;if(!a)return;const row=a.k==="row",k=clamp((a.t-a.w+.16)/.16,0,1);g.position.set(row?0:a.p,0,row?-a.p:-(r.s0+13));g.w.scale.set(row?16:3.1,row?3.1:26,1);g.w.material.opacity=.2+.35*clamp(a.t/a.w,0,1);g.b.scale.set(row?16:3.1,2.2,row?3.1:26);g.b.position.y=mix(14,0,k*k);g.b.visible=a.t>a.w-.16})}
    /* sparks */
    const b=pg.bits;let live=0;b.l.forEach((q,i)=>{if(q.t<=0){if(q.on){q.on=0;b.m.setMatrixAt(i,M.makeScale(0,0,0));live=1}return}live=1;q.t-=dt;q.vy-=14*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;b.m.setMatrixAt(i,M.compose(A.set(q.x,q.y,q.z),Q.setFromEuler(E.set(q.t*8,q.t*6,0)),B.setScalar(Math.min(1,q.t*2.5)*q.s)))});if(live)b.m.instanceMatrix.needsUpdate=true}
  /* move what follows the camera */
  function dress(pg,cam,t){const c=cam.position;pg.sky.position.set(c.x,0,c.z);pg.low.position.set(c.x,-9,c.z);pg.bt.offset.set(c.x/8,-c.z/8);const v=pg.av,k=pg.W.air[0],n=v.length/3,up={rain:-22,bubble:1.8,fire:.5,steam:1.4,drip:-3,confetti:-1.4,bit:-1,dust:-.2,spark:.35}[k]||0,X=36,Y=16,Z=46,wr=(a,s)=>((a%s)+s)%s;
    for(let i=0;i<n;i++){const sw=k==="rain"?0:Math.sin(t*.8+i)*.9;v[i*3]=c.x-X/2+wr(rnd(i)*X+sw-c.x,X);v[i*3+1]=c.y-7+wr(rnd(i+400)*Y+up*t-c.y,Y);v[i*3+2]=c.z-Z+6+wr(rnd(i+800)*Z-c.z,Z)}pg.air.geometry.attributes.position.needsUpdate=true}
  const plane=[new T.Plane(V3(1,0,0),1e6)],cut=[new T.Plane(V3(1,0,0),0)];
  function shoot(key,S,who,aspect,shared,dt){
    const c=cams[key]||(cams[key]={cam:new T.PerspectiveCamera(50,1,.15,420),x:0,y:0,s:-999,d:9}),l=who.filter(m=>m.st!=="bench"),r=S.R();const P=l.length?l:[{x:0,y:0,s:r.s0+2}];let lo=1e9,hi=-1e9,x=0,y=0;P.forEach(m=>{lo=Math.min(lo,m.s);hi=Math.max(hi,m.s);x+=m.x;y+=m.g||m.y<0?Math.max(0,m.y):m.y*.35+(c.y||0)*.65});x/=P.length;y/=P.length;
    const near=!!eye&&key===2,sp=clamp(hi-lo,0,15),bs=r.kind==="boss",s=bs?r.s0+(near?P[0].s-r.s0:7):S.ride?P[0].s:hi-sp*.55,d=(near?4.6:bs?10.5:S.ride?10:7.4)+sp*.5,h=(near?2.5:bs?8.2:S.ride?5.4:4.3)+sp*.16;
    const jump=Math.abs(c.s-s)>22||c.room!==S.room&&Math.abs(c.s-s)>9;c.room=S.room;const k=jump?1:1-Math.exp(-dt*(near?11:6.5));c.x=mix(c.x,x*(near?1:bs?.4:.72),k);c.y=mix(c.y,bs?0:y,jump?1:1-Math.exp(-dt*4.5));c.s=mix(c.s,s,S.ride?1:k);c.d=mix(c.d,d,jump?1:1-Math.exp(-dt*3));
    const cam=c.cam;cam.fov=near?66:aspect<1.1?clamp(56/Math.sqrt(aspect),50,66):bs?48:50;cam.aspect=aspect;cam.updateProjectionMatrix();const sh=(c.shake=Math.max(0,(c.shake||0)-dt*1.8))*(reduce?0:.5);cam.position.set(c.x+Math.sin(time*61)*sh,c.y+h+Math.cos(time*53)*sh,-(c.s-c.d));cam.lookAt(c.x*(near?1:.9),c.y+(bs?1.7:near?1.5:1.1),-(c.s+(bs?7:4.5)));cam.updateMatrixWorld();return cam}
  function pass(S,cam,x,y,w,h,q,line){
    R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setScissorTest(true);R.clippingPlanes=plane;R.clear();
    if(q!=null){dress(pages[q],cam,time);R.render(pages[q].sc,cam)}
    else{const nx=Math.cos(line.a),nz=-Math.sin(line.a),k=line.x*nx-line.s*nz;[0,1].forEach(p=>{const s=p?1:-1;cut[0].normal.set(nx*s,0,nz*s);cut[0].constant=-(line.x*nx+(-line.s)*nz)*s;R.clippingPlanes=cut;dress(pages[p],cam,time);R.render(pages[p].sc,cam)});R.clippingPlanes=plane}
    S.order.forEach(p=>{const m=S.players[p],l=labels[p],on=m.st!=="bench"&&(q==null||S.story(m.crew)===q)&&!(eye===p&&cams[2]&&cam===cams[2].cam);l.visible=on;if(on)l.position.set(m.x,m.y+2.45,-m.s)});
    R.render(mid,cam)}
  let level=0,slow=0,fast=0,lw=0,lh=0;const TIER=phone?[1.25,1,.8,.6]:[1.5,1,.75,.55];
  function size(){const w=box.clientWidth,h=box.clientHeight,k=Math.min(window.devicePixelRatio||1,TIER[level])||1,W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));if(W!==lw||H!==lh){lw=W;lh=H;R.setSize(W,H,false)}return w>1&&h>1}
  function draw(S,dt){
    if(!pages.length||!size())return;time+=dt;const r=S.R(),line=S.line();updatePage(pages[0],S,time,dt);updatePage(pages[1],S,time,dt);
    /* a slow screen gets a smaller picture, not a slower game */
    if(dt>.034){if(++slow>70&&level<TIER.length-1){level++;slow=0}}else slow=Math.max(0,slow-.5);
    const bs=S.boss;ed.visible=!!bs;if(bs){const t=time,aim=bs.atk.find(a=>a.t<a.w),down=bs.mode==="down"?clamp(bs.t/2.4,0,1):0,ow=bs.mode==="ow";ed.position.set(Math.sin(t*.5)*1.4,-8+(bs.mode==="intro"?(clamp(bs.t/1.6,0,1)-1)*18:0)-down*20,-(r.s0+37));ed.rotation.set(down*.9,ow?Math.sin(t*30)*.1:Math.sin(t*.4)*.1,ow?.16:0);const hit=aim?clamp(aim.t/aim.w,0,1):0;ed.p.rotation.set(aim?-1.1+hit*1.5:bs.mode==="open"?-.2:-.7+Math.sin(t*1.7)*.12,0,aim?.5-hit*.5:.35)}
    const P=S.pads();pads.forEach((g,q)=>{g.visible=!!(bs&&bs.mode==="open");if(g.visible){g.position.set(P[q].x,.06,-P[q].s);g.a.position.y=3.2+Math.abs(Math.sin(time*4))*.5;g.a.visible=!(bs.hit[q]!=null&&S.t-bs.hit[q]<1.5);const k=bs.hit[q]!=null?1.2:1+Math.sin(time*6)*.06;g.scale.set(k,1,k)}});
    if(bs){let sw=bs.atk.find(a=>a.k==="sweep");if(!ed.sw){ed.sw=solid(model([[bx(16.4,.7,.7),"#0b0a10",0,0,.4,0],[bx(16.5,.12,.75),"#e0322a",.8,0,.72,0]]));mid.add(ed.sw)}ed.sw.visible=!!sw;if(sw)ed.sw.position.z=-sw.s}else if(ed.sw)ed.sw.visible=false;
    seam.visible=r.shared;if(r.shared){const l=r.kind==="boss"?18:r.kind==="ride"?90:70,h=r.kind==="boss"?3.4:r.kind==="ride"?.8:5;seam.scale.set(l,h,1);const s=r.kind==="ride"?S.ride?S.ride.s+36:r.s0:r.kind==="seam"?r.s0+26:line.s;seam.position.set(line.x,h/2+(r.kind==="ride"?.03:-.2),-s);seam.rotation.y=PI/2-line.a;seam.material.opacity=.55+Math.sin(time*5)*.15}
    const all=S.order.map(p=>S.players[p]),W=lw,H=lh,on=c=>all.filter(m=>m.crew===c);box.classList.toggle("one",r.shared||!!eye);box.classList.toggle("tall",W<H*.9);
    if(eye){const m=S.players[eye],cam=shoot(2,S,[m.st==="bench"?on(m.crew).find(q=>q.st!=="bench")||m:m],W/H,r.shared,dt);pass(S,cam,0,0,W,H,r.shared?null:S.story(m.crew),line);return}
    if(r.shared){const cam=shoot(2,S,all.filter(m=>m.st!=="fly").length?all.filter(m=>m.st!=="fly"):all,W/H,true,dt);pass(S,cam,0,0,W,H,null,line)}
    else{const wide=W>=H*.9,g=2;for(const c of [0,1]){const vw=wide?Math.floor(W/2)-g:W,vh=wide?H:Math.floor(H/2)-g,x=wide&&c?W-vw:0,y=wide?0:c?0:H-vh,cam=shoot(c,S,on(c),vw/vh,false,dt);pass(S,cam,x,y,vw,vh,S.story(c),line)}}}
  function burst(q,x,y,s,cols,n,pw){(q==null?[0,1]:[q]).forEach(k=>{const pg=pages[k];if(!pg)return;const b=pg.bits;for(let i=0;i<(reduce?Math.ceil(n/3):n);i++){const p=b.l[b.i],a=Math.random()*TAU,v=(pw||4)*(.4+Math.random()*.7);Object.assign(p,{on:1,t:.35+Math.random()*.4,x,y,z:-s,vx:Math.cos(a)*v,vy:2+Math.random()*v,vz:Math.sin(a)*v,s:.7+Math.random()*.9});b.m.setColorAt(b.i,C.set(cols[i%cols.length]));b.i=(b.i+1)%b.l.length}if(b.m.instanceColor)b.m.instanceColor.needsUpdate=true})}
  return {el:box,start,draw,burst,look:q=>pages[q]&&pages[q].W,eye:p=>{eye=p},shake:(c,v)=>{(c==null?[0,1,2]:[c,2]).forEach(k=>{if(cams[k])cams[k].shake=Math.min(1,v)})},maps:m=>{mapOpen=m},stop(){wipeAll();S0=null},gone(){wipeAll();R.dispose();R.forceContextLoss();box.remove()},level:()=>level,R}}
return {load,make};
})();
