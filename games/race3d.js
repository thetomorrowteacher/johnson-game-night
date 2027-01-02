/* Space Racer in 3D: the road, the ships, the light and the camera, drawn from the state games/race-sim.js keeps. The thirteen places are in games/race-worlds.js.
   The TV draws one picture per racer (split screen) or a trackside camera; a phone that is somebody's cockpit draws just that ship's view.
   Everything but the faces is built from shapes in code, so there are no model files. three.js loads only when a race is about to start.
   On a TV each picture is drawn in high range first, then gets its glow, colour and speed blur. A slow screen steps down by itself, and starts one step higher next time.
   The film look (worn metal, asteroids, nebula, planet air, plasma, shadows, grade) comes from games/film3d.js. Add ?fps=1 to the address to see how fast this screen draws. */
window.GN_RACE3D=(function(){
"use strict";
let T=null,loading=null;const RC=window.GN_RACE,WORLDS=window.GN_RACEWORLDS;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
/* o.phone: a cockpit phone skips the glow and draws straight to the screen */
function load(o){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return make(o||{})}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},TAU=Math.PI*2;
const vnoise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b),h=(i,j)=>rnd(i*1.31+j*57.17);return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)};
const fbm=(x,y)=>vnoise(x,y)*.55+vnoise(x*2.1+7,y*2.1)*.28+vnoise(x*4.3,y*4.3+3)*.17;

function make(opt){
  const box=document.createElement("div");box.className="sr-view";const phone=!!opt.phone,F=window.GN_FILM3D(T,{phone});
  const R=new T.WebGLRenderer({antialias:phone,powerPreference:"high-performance"});R.setPixelRatio(1);R.domElement.setAttribute("aria-hidden","true");box.append(R.domElement);R.toneMapping=T.ACESFilmicToneMapping;R.info.autoReset=false;
  const hdr=!phone&&!!R.getContext().getExtension("EXT_color_buffer_float");
  /* how much drawing this screen can take: 0 is everything */
  const KEEP="gn.race.look",TIER=[{r:1.5,aa:4,bloom:1,sh:2048,rocks:1},{r:1,aa:2,bloom:1,sh:1024,rocks:.7},{r:1,aa:0,bloom:1,sh:0,rocks:.45},{r:.72,aa:0,bloom:0,sh:0,rocks:.25},{r:.55,aa:0,bloom:0,sh:0,rocks:.12}];
  let level=phone?2:0;if(!phone&&!opt.fixed)try{level=clamp((+localStorage.getItem(KEEP)||0)-1,0,4)}catch(e){}
  const ratio=()=>phone?Math.min(1.4,window.devicePixelRatio||1)*TIER[level].r:Math.min(TIER[level].r,Math.max(1,window.devicePixelRatio||1));
  const scene=new T.Scene();scene.fog=new T.Fog("#000",60,300);const hemi=new T.HemisphereLight(0xffffff,0x333333,1),sun=new T.DirectionalLight(0xffffff,2);scene.add(hemi,sun,sun.target);R.shadowMap.type=T.PCFShadowMap;R.shadowMap.enabled=!phone;const shade=hdr&&TIER[level].sh?F.shade(sun,TIER[level].sh):null,sunDir=new T.Vector3(0,1,0);sun.castShadow=!!shade;
  const time={value:0},v3=a=>new T.Vector3(a[0],a[1],a[2]),M4=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),C=new T.Color(),A=new T.Vector3(),B=new T.Vector3(),U=new T.Vector3();
  const DISPLAY='"Bowlby One","Arial Black",sans-serif';
  const grp=p=>{const g=new T.Group();p.add(g);return g},lin=(c,k)=>new T.Color(c).multiplyScalar(k||1);
  const tex=(w,h,fn,o)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(!(o&&o.data))t.colorSpace=T.SRGBColorSpace;if(o&&o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
  const glow=(c,k,o)=>new T.MeshBasicMaterial(Object.assign({color:lin(c,k||2)},o));
  const sign=(s,color,bg)=>tex(512,128,(g,w,h)=>{g.fillStyle=bg||"#0c0622";g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);let f=80;g.font=f+"px "+DISPLAY;const m=g.measureText(s).width;if(m>w-60)g.font=f*(w-60)/m+"px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";g.fillStyle=color;g.fillText(s,w/2,h/2+4)});
  const board=(s,c,bg,k)=>new T.MeshBasicMaterial({map:sign(s,c,bg),side:T.DoubleSide,color:lin("#fff",k||1.5)});

  /* ---------- shapes. A model is a list of parts baked into one mesh, each part with its own colour and its own light ---------- */
  const box3=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||12),ball=(r,n)=>new T.SphereGeometry(r,n||14,Math.max(6,(n||14)*.7|0)),cone=(r,h,n)=>new T.ConeGeometry(r,h,n||10),ring=(r,t,n,a)=>new T.TorusGeometry(r,t,8,n||24,a||TAU),rock=(r,n)=>{const g=new T.IcosahedronGeometry(r,n||0),p=g.attributes.position;if(n)for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.84+rnd(Math.round(x/r*50)*1.3+Math.round(y/r*50)*7.7+Math.round(z/r*50)*3.1)*.32;p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g},lathe=(p,n)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n||16);
  const slab=(pts,depth,bevel)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelSize:bevel||0,bevelThickness:bevel||0,bevelSegments:2,curveSegments:6});g.translate(0,0,-depth/2);return g};
  /* a smooth body from cross sections: [z, half width, top, bottom, squareness] */
  function loft(secs,n,flat){n=n||18;const P=[],I=[];secs.forEach(([z,w,t,b,e])=>{for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),p=2/(e||2.4),x=Math.sign(c)*Math.abs(c)**p*w,y=Math.sign(s)*Math.abs(s)**p;P.push(x,y>0?y*t:y*b,z)}});
    for(let k=0;k<secs.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}[0,secs.length-1].forEach((k,q)=>{const m=P.length/3,s=secs[k];P.push(0,(s[2]-s[3])/2,s[0]);for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;q?I.push(m,b,a):I.push(m,a,b)}});
    let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);if(flat)g=g.toNonIndexed();g.computeVertexNormals();return g}
  /* parts: [geometry, colour, glow, x, y, z, rx, ry, rz, scale, flat] */
  function model(parts){
    const P=[],N=[],K=[],L=[],I=[];let base=0;parts.forEach(([g0,c,k,x,y,z,rx,ry,rz,s,flat])=>{let g=g0;if(flat){g=g.index?g.toNonIndexed():g.clone();g.computeVertexNormals()}
      M4.compose(U.set(x||0,y||0,z||0),Q.setFromEuler(E3.set(rx||0,ry||0,rz||0)),Array.isArray(s)?B.set(...s):B.setScalar(s||1));const nm=new T.Matrix3().getNormalMatrix(M4),p=g.attributes.position,n=g.attributes.normal;C.set(c);
      for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i).applyMatrix4(M4);P.push(A.x,A.y,A.z);A.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(A.x,A.y,A.z);K.push(C.r,C.g,C.b);L.push(k||0)}
      if(g.index)for(let i=0;i<g.index.count;i++)I.push(base+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(base+i);base+=p.count});
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setAttribute("color",new T.Float32BufferAttribute(K,3));g.setAttribute("glow",new T.Float32BufferAttribute(L,1));g.setIndex(I);return g}
  /* the paint every model wears. bob: a crowd that jumps. sway: leaves and weeds in the wind */
  function paint(o,move){const m=new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.8,metalness:0},o));
    m.onBeforeCompile=sh=>{sh.uniforms.uT=time;sh.vertexShader="attribute float glow;varying float vGlow;uniform float uT;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvGlow=glow;"+(move?"\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*1.3;\n"+(move==="bob"?"transformed.y+=abs(sin(uT*5.+ph*3.))*.45;":"float sw=max(0.,transformed.y)*.035;transformed.x+=sin(uT*1.4+ph+transformed.y*.12)*sw;transformed.z+=cos(uT*1.1+ph)*sw*.6;")+"\n#endif":""));
      sh.fragmentShader="varying float vGlow;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vGlow;")};m.customProgramCacheKey=()=>"sr"+(move||"");return m}
  const propM=paint(),bobM=paint({},reduce?"":"bob"),swayM=paint({side:T.DoubleSide},reduce?"":"sway"),shinyM=paint({roughness:.22,metalness:.35}),shipM=F.worn({roughness:.3,metalness:.5},{size:.85,wear:.65}),frameM=F.worn({roughness:.42,metalness:.45},{size:1.25,wear:.8}),stoneM=F.stone(),goldM=new T.MeshStandardMaterial({color:"#ffbf2e",roughness:.16,metalness:1,emissive:"#8a5200",emissiveIntensity:.7});
  /* lit windows drawn by the shader, at a real size on any building */
  function towers(a,b,lit){const m=new T.MeshStandardMaterial({roughness:.35,metalness:.3});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{wa:{value:lin(a,1)},wb:{value:lin(b,1)},lit:{value:lit}});
      sh.vertexShader="varying vec3 vP,vS;flat varying float vI;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vP=position*sc;vS=normal;vI=fract(sin(instanceMatrix[3].x*12.98+instanceMatrix[3].z*78.2)*4375.5);");
      sh.fragmentShader="varying vec3 vP,vS;flat varying float vI;uniform vec3 wa,wb;uniform float lit;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nif(abs(vS.y)<.5){vec2 q=vec2(abs(vS.x)>.5?vP.z:vP.x,vP.y)/vec2(1.7,2.3),c=floor(q),f=fract(q);float r=h2(c+floor(vI*91.)),far=clamp(max(fwidth(q.x),fwidth(q.y))*1.6-.5,0.,1.),on=step(1.-lit,r)*step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.78);totalEmissiveRadiance+=mix(wa,wb,step(.5,h2(c.yy+floor(vI*70.))))*mix(on*(.5+r*1.1),lit*.4,far);diffuseColor.rgb*=1.-.35*step(.2,f.y)*step(f.y,.78);}")};return m}
  /* the same thing in many places: [x, y, z, size or [x,y,z], turn, tint, lean]. Big crowds are cut into squares of land, so what's behind you or lost in the fog isn't drawn */
  let chunks=[];const CELL=95;
  function many(geo,m,list,p,far){
    if(!list.length)return null;if(list.length<50||p&&p!==world)return batch(geo,m,list,p);
    const g=grp(world),by={};list.forEach(l=>{const k=Math.floor(l[0]/CELL)+","+Math.floor(l[2]/CELL);(by[k]=by[k]||[]).push(l)});
    Object.values(by).forEach(l=>{const q=batch(geo,m,l,g);q.computeBoundingSphere();q.boundingSphere.radius+=5;q.frustumCulled=true;chunks.push({q,c:q.boundingSphere.center.clone(),r:q.boundingSphere.radius,far:far||1e9})});return g}
  function batch(geo,m,list,p){const q=new T.InstancedMesh(geo,m||propM,list.length);list.forEach(([x,y,z,s,ry,c,rx,rz],i)=>{M4.compose(U.set(x,y,z),Q.setFromEuler(E3.set(rx||0,ry||0,rz||0)),Array.isArray(s)?B.set(...s):B.setScalar(s==null?1:s));q.setMatrixAt(i,M4);q.setColorAt(i,C.set(c||"#fff"))});q.computeBoundingSphere();q.boundingSphere.radius+=5;(p||world).add(q);return q}
  /* asteroids by the thousand: [x, y, z, size, turn, tint, lean] */
  function rocks(list,o){const g=F.rocks(list,Object.assign({material:stoneM},o));world.add(g);fields.push(g);return g}
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,m||propM);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);p.add(q);return q};
  /* put a thing on the road: x to the right, y up out of it, -z is forward */
  function seat(o,tr,s,d,h){const f=RC.at(tr,s,d,h);M4.makeBasis(v3(f.r),v3(f.u),v3(f.t).negate());o.quaternion.setFromRotationMatrix(M4);o.position.set(...f.p);return f}

  /* ---------- the sky, painted once by a shader and used again as the light on everything ---------- */
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.BufferGeometry();tri.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute("uv",new T.Float32BufferAttribute([0,0,2,0,0,2],2));const quad=new T.Mesh(tri),qs=new T.Scene();quad.frustumCulled=false;qs.add(quad);
  const pass=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"varying vec2 v;\n"+f});
  const skyM=pass({top:{value:C.clone()},mid:{value:C.clone()},low:{value:C.clone()},bot:{value:C.clone()},na:{value:C.clone()},nb:{value:C.clone()},neb:{value:0},star:{value:0},cloud:{value:0},cc:{value:C.clone()},aur:{value:0},sd:{value:A.clone()},sc:{value:C.clone()},ss:{value:.03}},
"#define FM_STEPS "+(phone?7:14)+"\n"+F.NEBULA+`uniform vec3 top,mid,low,bot,na,nb,cc,sd,sc;uniform float neb,star,cloud,aur,ss;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+3.1;a*=.5;}return s;}
void main(){float a=(v.x-.5)*6.28318,e=(v.y-.5)*3.14159;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));
float y=d.y;vec3 c=y>0.?mix(mix(low,mid,smoothstep(0.,.28,y)),top,smoothstep(.2,.85,y)):mix(low,bot,smoothstep(0.,-.35,y));
float back=1.;if(neb>0.){vec3 q=nebula(d,normalize(sd),na,nb,sc,min(1.3,neb*1.5),back);c=c*back+q;}
if(star>0.){for(int k=0;k<3;k++){vec3 p=d*(90.+float(k)*70.),i=floor(p);float r=h(i+float(k));if(r>.985){vec3 o=vec3(h(i+1.),h(i+2.),h(i+3.))*.6+.2;float m=length(fract(p)-o);c+=mix(vec3(.7,.85,1.),vec3(1.,.8,.65),h(i+5.))*smoothstep(.17,0.,m)*star*back*(1.+3.*h(i+7.));}}}
if(aur>0.&&y>0.){float w=fb(vec3(d.xz*2.6/(y+.35),1.)),b=pow(1.-abs(w-.5)*2.,9.);c+=mix(vec3(.1,1.,.6),vec3(.55,.2,1.),smoothstep(.1,.6,y))*b*aur*smoothstep(.04,.2,y)*smoothstep(.95,.4,y);}
if(cloud>0.&&y>-.02){vec2 p=d.xz/(y+.16);float q=fb(vec3(p*.75,2.)),k=smoothstep(.62-cloud*.24,.82,q)*smoothstep(.0,.14,y);float l=smoothstep(.4,.9,fb(vec3(p*.75+.12,2.)));c=mix(c,mix(cc,cc*.62+low*.2,l),k*.9);}
float m=max(0.,dot(d,normalize(sd)));c+=sc*(smoothstep(1.-ss*ss*.5,1.-ss*ss*.36,m)*6.+pow(m,350.)*.7+pow(m,24.)*.16);
gl_FragColor=vec4(c,1.);}`);
  let skyT=null,envT=null;const pm=new T.PMREMGenerator(R);
  function paintSky(K){const u=skyM.uniforms,S=K.sky;["top","mid","low","bot"].forEach((k,i)=>u[k].value.set(S[i]));u.na.value.set((K.neb||["#000","#000",0])[0]);u.nb.value.set((K.neb||["#000","#000",0])[1]);u.neb.value=(K.neb||[0,0,0])[2];u.star.value=K.stars||0;u.cloud.value=(K.cloud||[0])[0];u.cc.value.set((K.cloud||[0,"#fff"])[1]);u.aur.value=K.aurora||0;u.sd.value.set(...K.sun[2]);u.sc.value.set(K.sun[0]);u.ss.value=K.disc==null?.05:K.disc;
    if(skyT)skyT.dispose();if(envT)envT.dispose();skyT=new T.WebGLRenderTarget(phone?1024:level?2048:3072,phone?512:level?1024:1536,{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping});quad.material=skyM;/* in bands, so a small graphics chip never chokes on it */for(let i=0,n=8,b=skyT.height/n;i<n;i++){skyT.scissorTest=true;skyT.scissor.set(0,i*b,skyT.width,b);R.setRenderTarget(skyT);R.render(qs,flat);R.getContext().flush()}skyT.scissorTest=false;R.setRenderTarget(null);skyT.texture.mapping=T.EquirectangularReflectionMapping;scene.background=skyT.texture;envT=pm.fromEquirectangular(skyT.texture);scene.environment=envT.texture;scene.environmentIntensity=K.env==null?.8:K.env}

  /* ---------- the course ---------- */
  let world=null,tr=null,K=null,boxesM=[],scroll=[],roll=[],movers=[],jets=[],fields=[],starM=null,skyG=null,hugY=null;
  /* a strip that follows the road. pts: its cross section, [side, height] */
  function strip(pts,m,o){o=o||{};const n=tr.N,a0=o.from==null?0:Math.floor(o.from*n),a1=o.to==null?n:Math.ceil(o.to*n),P=[],I=[],W=[],w=pts.length;for(let i=a0;i<=a1;i++){const a=i%n,p=tr.pos[a],r=tr.right[a],u=tr.up[a];pts.forEach(([d,h],k)=>{P.push(p[0]+r[0]*d+u[0]*h,p[1]+r[1]*d+u[1]*h,p[2]+r[2]*d+u[2]*h);W.push(k/(w-1),(i-a0)*tr.L/n/(o.step||12))});if(i<a1)for(let k=0;k<w-1;k++){const q=(i-a0)*w+k;I.push(q,q+1,q+w,q+1,q+w+1,q+w)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(W,2));g.setIndex(I);g.computeVertexNormals();const q=new T.Mesh(g,m);q.frustumCulled=false;q.userData.flat=o.flat;(o.on||world).add(q);return q}
  const both=(pts,m,o)=>[1,-1].map(q=>strip(pts.map(([d,h])=>[d*q,h]),m,o));
  /* how far the nearest bit of road is from here, and how low it hangs */
  function road(x,z){let b=1e9,y=0,lo=1e9;for(let j=0;j<tr.N;j+=2){const p=tr.pos[j],d=(p[0]-x)**2+(p[2]-z)**2;if(d<b){b=d;y=hugY[j]}if(d<(tr.w+11)**2)lo=Math.min(lo,hugY[j])}return [Math.sqrt(b),Math.min(y,lo)]}
  /* random spots beside the road, never on it */
  function spots(n,seed,near,far,fn){for(let i=0;i<n;i++){const k=seed+i*7.3,s=Math.floor(rnd(k)*tr.N),q=rnd(k+1)>.5?1:-1,d=q*(tr.w+near+rnd(k+2)**1.7*(far-near)),p=tr.pos[s],r=tr.right[s],m=Math.hypot(r[0],r[2])||1,x=p[0]+r[0]/m*d,z=p[2]+r[2]/m*d;if(road(x,z)[0]>tr.w+near-1)fn(x,p[1],z,k,i,s)}}
  /* land. It meets the road where the road is low (hug) and always stays under it */
  function land(o){
    const xs=tr.pos.map(p=>p[0]),zs=tr.pos.map(p=>p[2]),m=o.margin||230,x0=Math.min(...xs)-m,x1=Math.max(...xs)+m,z0=Math.min(...zs)-m,z1=Math.max(...zs)+m,n=o.n||130,f=o.f||.012;
    const h=(x,z)=>{const [d,y]=road(x,z),b=o.shape?o.shape(x,z,fbm(x*f+40,z*f+40)):o.low+fbm(x*f+40,z*f+40)*o.amp,k=smooth((d-tr.w-7)/(o.span||42));return o.hug?mix(Math.min(y-.5,o.max==null?1e9:o.max),b,k):Math.min(b,mix(y-(o.drop||5),b,k))};
    const P=[],K2=[],I=[],H=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,j/n);H.push(h(x,z));P.push(x,H[H.length-1],z)}
    const at=(i,j)=>H[clamp(j,0,n)*(n+1)+clamp(i,0,n)],cw=(x1-x0)/n;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const y=at(i,j),sl=Math.hypot(at(i+1,j)-at(i-1,j),at(i,j+1)-at(i,j-1))/(2*cw),q=j*(n+1)+i;C.set(o.col(y,sl,vnoise(i*.7,j*.7),P[q*3],P[q*3+2]));const s=.86+vnoise(i*1.7,j*1.7)*.28;K2.push(C.r*s,C.g*s,C.b*s);if(i<n&&j<n){I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("color",new T.Float32BufferAttribute(K2,3));g.setIndex(I);g.computeVertexNormals();const q=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:o.rough==null?.95:o.rough,metalness:0,flatShading:!!o.flat,map:grain(),envMapIntensity:o.env==null?1:o.env}));const uv=[];for(let i=0;i<P.length;i+=3)uv.push(P[i]/14,P[i+2]/14);g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));q.frustumCulled=false;q.userData.flat=1;world.add(q);return h}
  let grainT=null;const grain=()=>grainT||(grainT=tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,v=205+rnd(i)*34+Math.sin(x/w*TAU*3+Math.sin(y/h*TAU*2)*2)*8;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0)},{rep:1}));
  let ripT=null;const ripple=()=>ripT||(ripT=tex(256,256,(g,w,h)=>{const H=(x,y)=>{let s=0;for(let k=1;k<9;k++){const a=k*2.4,fx=Math.round(Math.cos(a)*(1+k*.8)),fy=Math.round(Math.sin(a)*(1+k*.8));s+=Math.sin((x*fx+y*fy)/w*TAU+k*k)/(1+k*.35)}return s},d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0;d.data[i*4]=128+(H(x-1,y)-H(x+1,y))*52;d.data[i*4+1]=128+(H(x,y-1)-H(x,y+1))*52;d.data[i*4+2]=235;d.data[i*4+3]=255}g.putImageData(d,0,0)},{rep:1,data:1}));
  function sea(y,color,o){o=o||{};const t=ripple().clone();t.repeat.set(60,60);t.needsUpdate=true;const m=new T.MeshStandardMaterial(Object.assign({color,roughness:.12,metalness:.1,normalMap:t,normalScale:new T.Vector2(.5,.5),envMapIntensity:1.5},o));const q=put(world,new T.PlaneGeometry(1500,1500),m,60,y,-40,[-Math.PI/2,0,0]);scroll.push(s=>t.offset.set(s*.02,s*.013));return q}
  /* a hot, slow or strange liquid that lights itself */
  const lavaT=(a,b,c)=>tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),ca=new T.Color(a),cb=new T.Color(b),cc=new T.Color(c);const n=(x,y)=>{let s=0;for(let k=1;k<7;k++)s+=Math.sin((x*Math.round(Math.cos(k*1.9)*k)+y*Math.round(Math.sin(k*1.9)*k))/w*TAU+k*1.7+Math.sin(y/h*TAU*2+k)*.9)/k;return s/2.4};for(let i=0;i<w*h;i++){const v=Math.abs(n(i%w,i/w|0)),q=v<.12?ca.clone().lerp(cb,v/.12):cb.clone().lerp(cc,clamp((v-.12)/.3,0,1));d.data[i*4]=q.r*255;d.data[i*4+1]=q.g*255;d.data[i*4+2]=q.b*255;d.data[i*4+3]=255}g.putImageData(d,0,0)},{rep:1});
  /* legs under the road wherever it stands clear of the land */
  function legs(h,c,o){o=o||{};const L=[],X=[];for(let i=0;i<tr.N;i+=o.every||10){const p=tr.pos[i],g=typeof h==="function"?h(p[0],p[2]):h,y=hugY[i]-1.2;if(y-g<2||tr.up[i][1]<.75)continue;let ok=1;for(let j=0;j<tr.N;j+=2)if(Math.min(Math.abs(i-j),tr.N-Math.abs(i-j))>20&&Math.hypot(tr.pos[j][0]-p[0],tr.pos[j][2]-p[2])<tr.w+5)ok=0;if(!ok)continue;L.push([p[0],(y+g)/2,p[2],[o.r||1.5,y-g+1,o.r||1.5],0,c]);X.push([p[0],y,p[2],[(o.r||1.5)*4.6,1.3,2.2],Math.atan2(-tr.right[i][2],tr.right[i][0]),c])}many(model([[cyl(.8,1,1,10),"#fff"]]),propM,L);many(model([[box3(1,1,1),"#fff"]]),propM,X)}
  /* a planet far away in the sky. bands: [[colour, where]...] */
  function planet(x,y,z,r,bands,o){o=o||{};const t=tex(512,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);bands.forEach(([c,k])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,w,h);const src=g.getImageData(0,0,w,h),d=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i/w*TAU,n=fbm(3+Math.cos(a)*(o.lump||1.2)+9,j/h*(o.stretch||14)+Math.sin(a)*(o.lump||1.2)),y2=clamp(Math.round(j+(n-.5)*(o.swirl||26)),0,h-1),k=(y2*w+i)*4,l=(j*w+i)*4,s=.82+n*.4;d.data[l]=src.data[k]*s;d.data[l+1]=src.data[k+1]*s;d.data[l+2]=src.data[k+2]*s;d.data[l+3]=255}g.putImageData(d,0,0);if(o.draw)o.draw(g,w,h)});
    const p=grp(skyG);p.position.set(x,y,z);if(o.tilt)p.rotation.set(...o.tilt);put(p,new T.SphereGeometry(r,48,32),new T.MeshStandardMaterial({map:t,roughness:1,fog:false,emissive:o.self||"#fff",emissiveMap:t,emissiveIntensity:(o.light==null?.25:o.light)*.8}));p.add(F.air(r,o.halo||bands[1][0],v3(K.sun[2])));
    put(skyG,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:halo(),color:lin(o.halo||bands[1][0],.22),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}),x*1.02,y*1.02,z*1.02,null,r*2.9).lookAt(0,0,0);return p}
  let haloT=null;const halo=()=>haloT||(haloT=tex(128,128,g=>{const q=g.createRadialGradient(64,64,8,64,64,63);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.55,"rgba(255,255,255,.42)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,128,128)}));
  /* drifting dots in the air around the course */
  function dust(n,color,o){o=o||{};const P=[],hi=o.hi||50,lo=o.lo||-10;for(let i=0;i<n;i++){const s=Math.floor(rnd(i+3)*tr.N),p=tr.pos[s];P.push(p[0]+(rnd(i)-.5)*110,p[1]+lo+rnd(i+1)*(hi-lo),p[2]+(rnd(i+2)-.5)*110)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));const m=new T.PointsMaterial({color:lin(color,o.k||1.5),size:o.size||.5,map:halo(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:o.a||.8}),q=new T.Points(g,m);q.frustumCulled=false;world.add(q);roll.push(t=>{q.position.set(Math.sin(t*.13)*(o.sway||4),((t*(o.up||0))%14+14)%14-7*(o.up?1:0),Math.cos(t*.11)*(o.sway||4))})}
  const kit={T,THREE:T,put,many,model,grp,tex,glow,board,sign,spots,seat,land,sea,lavaT,legs,planet,dust,strip,both,paint,towers,loft,slab,box3,cyl,ball,cone,ring,rock,lathe,rnd,clamp,mix,smooth,fbm,vnoise,TAU,lin,halo,road,propM,bobM,swayM,shinyM,frameM,stoneM,rocks,asteroid:F.asteroid,DISPLAY,RC,reduce,get tr(){return tr},get world(){return world},get skyG(){return skyG},get K(){return K},roll:f=>roll.push(f),scroll:f=>scroll.push(f)};

  /* road surfaces: a colour picture, and a second one for what shines in the dark */
  function surface(k){
    const w=512,h=512,mapT=tex(w,h,g=>{g.fillStyle=K.road;g.fillRect(0,0,w,h);const S=K.surf;
      if(S==="stone"||S==="tile"){for(let y=0;y<8;y++)for(let x=0;x<8;x++){const o=y%2*32;g.fillStyle=`rgba(${rnd(x+y*9)>.5?"255,240,210":"40,20,0"},${.05+rnd(x*3+y)*.13})`;g.fillRect(x*64+o-32+2,y*64+2,60,60)}}
      else if(S==="wood"){for(let y=0;y<16;y++){g.fillStyle=`rgba(${y%2?"255,220,170":"50,20,0"},${.06+rnd(y)*.14})`;g.fillRect(0,y*32,w,30);g.fillStyle="rgba(30,10,0,.5)";g.fillRect(0,y*32+30,w,2)}}
      else if(S==="grid"){for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)%2?"rgba(255,255,255,.07)":"rgba(0,0,0,.12)";g.fillRect(x*32,y*32,32,32)}}
      for(let i=0;i<(S==="glass"||S==="ice"?500:3200);i++){g.fillStyle=`rgba(${i%2?"255,255,255":"0,0,0"},${rnd(i)*.1})`;const l=S==="dirt"?6+rnd(i+4)*14:2+rnd(i+4)*3;g.fillRect(rnd(i+1)*w,rnd(i+2)*h,l,l*.5+1)}
      if(S==="ice")for(let i=0;i<26;i++){g.strokeStyle=`rgba(255,255,255,${.15+rnd(i)*.4})`;g.lineWidth=1+rnd(i+5)*2;let x=rnd(i+1)*w,y=rnd(i+2)*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=(rnd(i*7+j)-.5)*130;y+=(rnd(i*9+j)-.5)*130;g.lineTo(x,y)}g.stroke()}
      if(S!=="ice"&&S!=="glass")[.3,.7].forEach(x=>{const q=g.createLinearGradient(x*w-46,0,x*w+46,0);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(.5,"rgba(0,0,0,.26)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(x*w-46,0,92,h)});
      g.fillStyle=K.line;g.globalAlpha=K.paintA||.85;[.333,.666].forEach(x=>g.fillRect(x*w-5,0,10,h*.42));[.018,.976].forEach(x=>g.fillRect(x*w-3,0,6,h));g.globalAlpha=1},{rep:1});
    const lit=tex(256,256,g=>{g.fillStyle="#000";g.fillRect(0,0,256,256);g.fillStyle=K.line;[.333,.666].forEach(x=>g.fillRect(x*256-2,0,4,107));[.018,.976].forEach(x=>g.fillRect(x*256-1.5,0,3,256));g.globalAlpha=.35;g.beginPath();g.moveTo(98,243);g.lineTo(128,174);g.lineTo(158,243);g.lineTo(158,210);g.lineTo(128,141);g.lineTo(98,210);g.fill()},{rep:1});
    return new T.MeshStandardMaterial({map:mapT,emissiveMap:lit,emissive:"#fff",emissiveIntensity:K.lit,side:T.DoubleSide,roughness:K.gloss,metalness:K.metal||0,envMapIntensity:K.shine||1});
  }
  function rails(){
    const W=tr.w,E=W+3.3,curb=tex(8,64,(g,w,h)=>{g.fillStyle=K.edge;g.fillRect(0,0,w,h/2);g.fillStyle=K.edge2||"#fff";g.fillRect(0,h/2,w,h/2)},{rep:1});
    both([[W,.03],[W+.4,.14],[W+.9,.05]],new T.MeshStandardMaterial({map:curb,emissive:"#fff",emissiveMap:curb,emissiveIntensity:K.lit*.4,side:T.DoubleSide,roughness:.5}),{step:4,flat:1});
    both([[W+.9,.05],[E-.3,.12],[E,.3]],new T.MeshStandardMaterial({color:K.side||K.road,side:T.DoubleSide,roughness:.85,map:grain()}),{step:5,flat:1});
    /* the road is a real slab, seen from under and over */
    strip([[-E,.3],[-E-.5,-.2],[-E+.6,-1],[-W*.5,-2],[W*.5,-2],[E-.6,-1],[E+.5,-.2],[E,.3]],new T.MeshStandardMaterial({color:K.under||"#2a2440",side:T.DoubleSide,roughness:.7,map:grain()}),{step:6});
    const r=K.rail,post=(geo,every,h,c,m)=>{const L=[],n=Math.round(tr.L/every);const q=new T.InstancedMesh(geo,m||propM,n*2);for(let i=0;i<n;i++)[-1,1].forEach((s,j)=>{const f=RC.at(tr,i*every,s*(E+.1),h||0);M4.makeBasis(v3(f.r),v3(f.u),v3(f.t).negate()).setPosition(...f.p);q.setMatrixAt(i*2+j,M4);q.setColorAt(i*2+j,C.set(Array.isArray(c)?c[(i+j)%c.length]:c||"#fff"))});q.frustumCulled=false;world.add(q)};
    if(r==="neon"){both([[E,.3],[E+.12,1.35]],new T.MeshBasicMaterial({color:lin(K.wall,.8),side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false}));both([[E+.02,1.3],[E+.2,1.42],[E+.02,1.54]],glow(K.wall,2.2,{side:T.DoubleSide}));post(model([[box3(.22,1.4,.5),"#241c44",0,0,.7,0],[box3(.3,.12,.6),K.edge,2,0,.35,0]]),7)}
    else if(r==="rope"){post(model([[cyl(.16,.2,1.7,8),"#fff",0,0,.8,0],[ball(.27,8),"#ffd23a",.3,0,1.7,0]]),5,0,K.posts);[.75,1.35].forEach((h,i)=>both([[E,h],[E+.12,h+.09],[E,h+.18]],new T.MeshStandardMaterial({color:i?K.wall:"#f4e6c8",side:T.DoubleSide,roughness:.8,emissive:K.wall,emissiveIntensity:i*.35})))}
    else if(r==="stone"){both([[E-.1,.1],[E,1.1],[E+.9,1.1],[E+1,-.6]],new T.MeshStandardMaterial({color:K.wall,side:T.DoubleSide,roughness:.9,map:grain()}),{step:3});post(model([[box3(.95,.6,1.3),"#fff",0,.45,1.3,0]]),3.4,0,K.wall)}
    else if(r==="ice"){both([[E,.1],[E+.35,1.5],[E+.8,.1]],new T.MeshStandardMaterial({color:K.wall,side:T.DoubleSide,transparent:true,opacity:.62,roughness:.08,metalness:.1,envMapIntensity:2}));post(model([[cone(.4,2.4,5),"#cfeaff",.12,.4,1.2,0,0,0,.12,1,1]]),6)}
    else if(r==="block"){post(model([[box3(1,1,1.8),"#fff",.22,.5,.6,0]]),3.6,0,K.posts,shinyM)}
    else if(r==="rock"){post(model([[F.asteroid(phone?1:3,8),"#fff",0,.5,.2,0,.4,1,.2,1.15,1.6]]),4.2,0,K.posts,stoneM)}
  }
  /* a mesh whose cross section changes along the road. at(u) gives its points u metres in */
  function run2(s0,len,at,m){const n=Math.max(4,Math.round(len/2)),P=[],I=[],V=[];let w=0;for(let i=0;i<=n;i++){const u=i/n*len,l=at(u);w=l.length;l.forEach(([d,h],k)=>{P.push(...RC.at(tr,s0+u,d,h).p);V.push(k/(w-1),u/4)});if(i<n)for(let k=0;k<w-1;k++){const q=i*w+k;I.push(q,q+1,q+w,q+1,q+w+1,q+w)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return put(world,g,m)}
  /* the wall that splits the road, with a sign over its nose: which way is quick, and which way has the boxes */
  function isle(z,c,e){
    const top=u=>Math.min(1.25,.2+Math.min(u,z.l-u)*.13),W=u=>RC.wide(z,u);
    run2(z.s,z.l,u=>{const w=W(u),h=top(u);return [[z.d-w,0],[z.d-w,h],[z.d+w,h],[z.d+w,0]]},new T.MeshStandardMaterial({color:K.gate||"#2c2456",roughness:.6,side:T.DoubleSide,map:grain()}));
    [-1,1].forEach(q=>run2(z.s,z.l,u=>{const w=W(u),h=top(u);return [[z.d+q*(w+.04),h-.28],[z.d+q*(w+.08),h+.04],[z.d+q*Math.max(0,w-.25),h+.05]]},glow(q===z.near?"#8dff5a":e,2,{side:T.DoubleSide})));
    const g=grp(world),k=z.near;seat(g,tr,z.s+7,z.d,0);put(g,model([[cyl(.16,.2,5.4,8),c,0,0,2.7,0],[box3(7,1.75,.24),c,0,0,5.6,-.16]]),shinyM);
    put(g,new T.PlaneGeometry(3.3,1.4),board(k>0?"FAST \u203A":"\u2039 FAST","#8dff5a","#0c1a10",1.6),k*1.7,5.6,0);put(g,new T.PlaneGeometry(3.3,1.4),board(k>0?"\u2039 BOXES":"BOXES \u203A","#ffd23a","#1c140a",1.6),-k*1.7,5.6,0);
  }
  function hole(a,b,d,w){
    const s=a*tr.L,l=(b-a)*tr.L,W=u=>w*(.82+.18*Math.sin(u*1.7+a*90))*Math.min(1,.45+Math.min(u,l-u)*.3);
    run2(s,l,u=>[[d-W(u),.075],[d+W(u),.075]],new T.MeshBasicMaterial({color:"#000004",side:T.DoubleSide}));
    [-1,1].forEach(q=>run2(s,l,u=>[[d+q*W(u),.09],[d+q*(W(u)+.45),.09]],glow("#ff2a4a",2.4,{side:T.DoubleSide})));
    [0,1].forEach(i=>{const g=grp(world);seat(g,tr,s+i*l,d,.1);put(g,model([[box3(W(i*l)*2,.06,.45),"#ff2a4a",2.4]]))});
  }
  /* a blast: a ring on the road that lights up first, then a column */
  function jet([f,d,w]){
    const g=grp(world),J=K.jet||["#ff8a3a","#ffe08a"];seat(g,tr,f*tr.L,d,.1);const r=put(g,new T.RingGeometry(w*.72,w,28),glow(J[0],2,{side:T.DoubleSide}),0,.02,0,[-Math.PI/2,0,0]);put(g,new T.CircleGeometry(w*.72,28),new T.MeshStandardMaterial({color:"#120c18",roughness:.9}),0,0,0,[-Math.PI/2,0,0]);
    const m=J.map((q,i)=>put(g,new T.CylinderGeometry(w*(i?.42:.8),w*(i?.3:.6),7,20,1,true),new T.MeshBasicMaterial({color:lin(q,i?2.2:1.3),transparent:true,opacity:i?.8:.5,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,3.5,0));
    return {step(j,t){m.forEach((q,i)=>{q.visible=j.on;const k=Math.min(1,j.k*7,(1-j.k)*5);q.scale.set(1+Math.sin(t*31+i)*.07,Math.max(.02,k),1+Math.cos(t*27+i)*.07);q.position.y=3.5*k});r.material.color.copy(lin(j.on||j.warn?"#ff2a3a":J[0],j.on?3:j.warn?1.4+(reduce?1:Math.sin(t*14)*.9):.8))}};
  }
  /* one model, many times along the road, standing the way the road stands */
  function along(geo,m,at){const q=new T.InstancedMesh(geo,m,at.length);at.forEach(([s,k],i)=>{const f=RC.at(tr,s,0,0);M4.makeBasis(v3(f.r),v3(f.u),v3(f.t).negate()).setPosition(...f.p);if(k)M4.scale(U.set(k,1,1));q.setMatrixAt(i,M4)});q.frustumCulled=false;world.add(q);return q}
  /* big lit rings you fly through, and tunnels of ribs that cut the sun into stripes */
  function frames(){
    const W=tr.w,H=K.hoops||0,tun=K.tunnel||[],inT=(f,m)=>tun.some(([a,b])=>f>a-m&&f<b+m),A=K.frame||["#a8322c","#cfc8bc","#ffb648"];
    if(H){const r=W+6.6,n=26,P=[],l=r*TAU/n;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),y=Math.sin(a),at=(q,z)=>[x*q,y*q+3.4,z||0,0,0,a];P.push([box3(1.5,l*.95,1.8),i%2?A[0]:A[1],0,...at(r)],[box3(.9,l*.5,2.3),"#4a4650",0,...at(r+.35)],[box3(.16,l*.62,.7),A[2],3.4,...at(r-.8)]);
          if(i%2)P.push([box3(.5,.5,.9),"#3a3642",0,...at(r+1.05,.4)],[box3(.12,1.5,.12),"#77727e",0,...at(r+.95,-.8)]);if(i%4===0)P.push([cyl(.05,.05,2.2,5),"#8a8590",0,x*(r+2),y*(r+2)+3.4,0,0,0,a-Math.PI/2],[ball(.16,6),"#ff4a4a",4,x*(r+3.1),y*(r+3.1)+3.4,0])}
      const at=[];for(let i=0;i<H;i++){const f=(i+.5)/H;if(!inT(f,.012)&&[0,.25,.5,.75,1].every(g=>Math.abs(f-g)>.018))at.push([f*tr.L])}along(model(P),frameM,at)}
    tun.forEach(([a,b])=>{const n=Math.round((b-a)*tr.L/5),x=W+5.2,P=[],Z=[];[-1,1].forEach(q=>P.push([box3(.75,8.4,.95),A[1],0,q*x,3.2,0],[box3(1.05,1.2,1.3),"#4a4650",0,q*x,2.2,0],[box3(.7,4.6,.9),A[0],0,q*(x-1.5),8.7,0,0,0,q*.72],[box3(.1,3.4,.3),A[2],3,q*(x-.45),3.4,0],[box3(.5,1.1,.5),"#3a3642",0,q*(x+.6),5.8,.2]));P.push([box3(x*2-5.2,.8,1.05),A[1],0,0,10.2,0],[box3(2.2,.45,1.4),"#4a4650",0,0,10,0],[box3(3,.1,.3),A[2],3,0,9.72,0]);
      Z.push([box3(x*1.1,.22,1.5),"#5a5560",0,0,10.5,2.5],...[-1,1].flatMap(q=>[[box3(.2,1.7,3.9),q>0?A[0]:"#5a5560",0,q*(x+.1),5.7,2.5],[box3(.2,1.1,3.9),"#6a6470",0,q*(x+.1),1.4,2.5]]));
      const at=[...Array(n+1)].map((_,i)=>[a*tr.L+i*5]);along(model(P),frameM,at);along(model(Z),frameM,at.slice(0,-1).filter((_,i)=>i%5!==3));
      [[x,7.3],[x-3,10.1]].forEach(([d,h])=>both([[d-.2,h-.2],[d+.2,h-.2],[d+.2,h+.2],[d-.2,h+.2],[d-.2,h-.2]],new T.MeshStandardMaterial({color:"#8a8490",roughness:.45,metalness:.6,side:T.DoubleSide}),{from:a,to:b}))});
  }
  function dress(){
    const W=tr.w;
    /* start line, its gate, and the people who came to see it */
    const ck=tex(128,32,g=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?"#fff":"#111";g.fillRect(x*8,y*8,8,8)}}),st=grp(world);seat(st,tr,0,0,0);put(st,new T.PlaneGeometry(W*2,2.6),new T.MeshStandardMaterial({map:ck,roughness:.5}),0,.05,0,[-Math.PI/2,0,0]);
    const c=K.gate||"#2c2456",e=K.edge;put(st,model([...[-1,1].flatMap(q=>[[box3(1.5,10,1.6),c,0,q*(W+4.6),5,0],[box3(.3,9,1.7),e,2.2,q*(W+3.8),5,0],[box3(2.4,1,2.4),c,0,q*(W+4.6),.2,0]]),[box3(W*2+11,3.7,1.4),c,0,0,10.2,0],[box3(W*2+11,.2,1.6),e,2.2,0,8.3,0],[box3(W*2+11,.2,1.6),e,2.2,0,12.1,0]]),frameM);frames();
    const nm=board("SPACE RACER","#ffd23a","#0c0622",1.7);put(st,new T.PlaneGeometry(W*2+2,3),nm,0,10.2,.78);put(st,new T.PlaneGeometry(W*2+2,3),nm,0,10.2,-.78,[0,Math.PI,0]);
    if(!K.quiet){const D=[],F=[],HC=["#8a5a3a","#5a3424","#c08a5c","#3e241a"],SC=["#e8343c","#ffc62e","#38c04a","#2f8fe8","#ff7ad0","#f4f0e4","#8a5cff"],pg=model([[loft([[-.24,.4,.62,.62],[.24,.4,.62,.62]],10),"#fff"],[ball(.33,10),"#fff",0,0,1,0]]);[-1,1].forEach(q=>{const s=grp(world);seat(s,tr,-26,q*(W+8),-.2);const steps=[];for(let r=0;r<4;r++)steps.push([box3(1.9,1.1+r*1.1,34),K.side||c,0,q*r*1.9,(r*1.1)/2-.4,0]);steps.push([box3(.2,.2,34),e,2,q*-1,.3,0]);put(s,model(steps));
        for(let r=0;r<4;r++)for(let i=0;i<20;i++){const n=r*31+i*7+q*3;if(rnd(n)<.12)continue;D.push([q*r*1.9,.75+r*1.1,-16+i*1.7+rnd(n+1)*.7,.85+rnd(n+2)*.3,q*-Math.PI/2,SC[Math.floor(rnd(n+4)*7)]])}many(pg,bobM,D.splice(0),s)})}
    /* gates along the way */
    [.25,.5,.75].forEach((f,i)=>{const a=grp(world);seat(a,tr,f*tr.L,0,0);const cc=[K.edge,K.wall,"#ffd23a"][i],P=[];for(let k=0;k<13;k++){const an=k/12*Math.PI;P.push([box3(1.5,(W+4.6)*.29,1.5),k%2?c:K.side||c,0,Math.cos(an)*(W+4.8),Math.sin(an)*(W+1)-.4,0,0,0,an]);P.push([box3(.2,(W+4.2)*.27,1.6),cc,2.2,Math.cos(an)*(W+4),Math.sin(an)*(W+.2)-.4,0,0,0,an])}put(a,model(P),frameM);put(a,new T.PlaneGeometry(9,2.3),board(["SAHAB WAS HERE",K.text,"RUN IT!"][i],cc),0,W-1.2,1)});
    /* pads, ramps, slippery and slow spots */
    const chev=(bg,c)=>tex(128,128,g=>{g.fillStyle=bg;g.fillRect(0,0,128,128);g.fillStyle=c;[0,64].forEach(y=>{g.beginPath();g.moveTo(8,y+56);g.lineTo(64,y+8);g.lineTo(120,y+56);g.lineTo(120,y+32);g.lineTo(64,y-16);g.lineTo(8,y+32);g.fill()})},{rep:1}),ch=chev("#04222c","#5dffd8"),cm=new T.MeshBasicMaterial({map:ch,color:lin("#fff",1.7)});scroll.push(t=>{ch.offset.y=-t*1.6%1});
    tr.pads.forEach(p=>{const g=grp(world);seat(g,tr,p[0]*tr.L,p[1],.08);put(g,new T.PlaneGeometry(4.2,5),cm,0,0,0,[-Math.PI/2,0,0]);put(g,model([[box3(.25,.2,5.2),"#5dffd8",2.5,-2.2,.05,0],[box3(.25,.2,5.2),"#5dffd8",2.5,2.2,.05,0]]))});
    const rm=chev("#3a1a10","#ffb43a");rm.repeat.set(2,2);scroll.push(t=>{rm.offset.y=-t*1.1%1});const orange=new T.MeshBasicMaterial({map:rm,color:lin("#fff",1.35)});
    tr.ramps.forEach(([f,d,w])=>{const g=grp(world),l=RC.RAMP,h=RC.RISE;seat(g,tr,f*tr.L-l,d,.02);const wedge=slab([[0,0],[l,0],[l,h],[l*.6,h*.42]],w*2);put(g,wedge,new T.MeshStandardMaterial({color:"#3a2f6a",roughness:.4}),0,0,0,[0,Math.PI/2,0]);const P=[],I=[],V=[];[[0,.03],[.3,.13],[.6,.42],[.8,.71],[1,1]].forEach(([k,y],i)=>{P.push(-w+.2,y*h+.05,-k*l,w-.2,y*h+.05,-k*l);V.push(0,k,1,k);if(i<4)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)});const q=new T.BufferGeometry();q.setAttribute("position",new T.Float32BufferAttribute(P,3));q.setAttribute("uv",new T.Float32BufferAttribute(V,2));q.setIndex(I);put(g,q,orange);put(g,model([-1,1].map(s=>[box3(.2,.2,l*1.03),"#ffb84a",2.5,s*w,h*.5+.1,-l/2,.23,0,0])))});
    /* a way that carries you, and a hole in the road with a lit edge */
    const cv=chev("#0a2a1c","#8dff5a"),belt=new T.MeshBasicMaterial({map:cv,color:lin("#fff",1.1),side:T.DoubleSide});scroll.push(t=>{cv.offset.y=-t*2.2%1});
    tr.patch.forEach(([a,b,d,w,k])=>{let m;if(k==="fast")m=belt;else if(k==="hole")return hole(a,b,d,w);else if(k==="ice")m=new T.MeshStandardMaterial({color:"#bff0ff",roughness:.03,metalness:.25,envMapIntensity:2.4,transparent:true,opacity:.72,side:T.DoubleSide});else{const S=K.slow||["#6a4a2a","#4a3018","#3a2412",0],t=lavaT(S[0],S[1],S[2]);t.repeat.set(1,1);scroll.push(s=>{t.offset.y=s*.05});m=new T.MeshStandardMaterial({map:t,emissive:"#fff",emissiveMap:t,emissiveIntensity:S[3],roughness:.45,side:T.DoubleSide})}strip([[Math.max(-W,d-w),.07],[d,.12],[Math.min(W,d+w),.07]],m,{from:a,to:b,step:8})});
    tr.isles.forEach(z=>isle(z,c,e));jets=tr.jet.map(j=>jet(j));
    /* item boxes: a glass cube with a light inside */
    const qt=tex(128,128,g=>{const q=g.createLinearGradient(0,0,128,128);["#ff7ad0","#ffd23a","#5dffd8","#6aa8ff"].forEach((x,i)=>q.addColorStop(i/3,x));g.strokeStyle=q;g.lineWidth=16;g.strokeRect(8,8,112,112);g.fillStyle="rgba(255,255,255,.16)";g.fillRect(0,0,128,128);g.fillStyle="#fff";g.font="84px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";g.fillText("?",64,70)}),gm=new T.MeshBasicMaterial({map:qt,color:lin("#fff",1.6),transparent:true,depthWrite:false}),bg=box3(1.55,1.55,1.55);
    tr.boxes.forEach(e=>RC.row(tr,e)[1].forEach(d=>{const g=grp(world);seat(g,tr,RC.row(tr,e)[0]*tr.L,d,1.3);const s=new T.Sprite(new T.SpriteMaterial({map:halo(),color:lin("#ffe9a0",.8),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(2.6);g.add(s);const m=put(g,bg,gm);m.userData.g=g;boxesM.push(m)}));
    /* stars */
    const sp=[];for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.3:.68;sp.push([Math.cos(a)*r,Math.sin(a)*r])}starM=new T.InstancedMesh(model([[slab(sp,.12,.07),"#ffc62e",.9]]),shinyM,tr.lay.length);starM.frustumCulled=false;world.add(starM);
    /* things that cross the road */
    movers=tr.move.map(()=>{const g=grp(world),m=K.mover?K.mover(kit,g):put(g,model([[box3(3,2,3),"#c33"]]));return {g,m}});
  }
  function build(id){
    if(world){scene.remove(world,skyG);[world,skyG].forEach(w=>w.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.userData.keep)o.geometry.dispose();const m=o.material;if(m&&![propM,bobM,swayM,shinyM,frameM,stoneM].includes(m)){["map","emissiveMap","normalMap"].forEach(k=>{if(m[k]&&![haloT,grainT,ripT].includes(m[k]))m[k].dispose()});m.dispose()}}))}
    world=grp(scene);skyG=grp(scene);tr=RC.track(id);K=WORLDS[id];boxesM=[];scroll=[];roll=[];movers=[];jets=[];chunks=[];fields=[];
    hugY=tr.pos.map((p,i)=>p[1]-Math.abs(tr.right[i][1])*(tr.w+4)-(tr.up[i][1]<0?12:0));
    scene.fog.color.set(K.fog[0]);scene.fog.near=K.fog[1];scene.fog.far=K.fog[2];hemi.color.set(K.hemi[0]);hemi.groundColor.set(K.hemi[1]);hemi.intensity=K.hemi[2];sun.color.set(K.sun[0]);sun.intensity=K.sun[1];sunDir.set(...K.sun[2]).normalize();if(!shade)sun.position.set(...K.sun[2]);else{hemi.intensity*=.92;sun.intensity*=1.25}endM.uniforms.cool.value.set(K.sky[1]).offsetHSL(0,.1,0);endM.uniforms.warm.value.set(K.sun[0]);[endM.uniforms.cool.value,endM.uniforms.warm.value].forEach(c=>c.multiplyScalar(1/Math.max(.05,c.r,c.g,c.b)));expo=K.expo||1;bloomK=K.bloom==null?.75:K.bloom;R.toneMappingExposure=expo;
    paintSky(K);
    strip([[-tr.w,0],[-tr.w/2,0],[0,0],[tr.w/2,0],[tr.w,0]],surface(),{step:14,flat:1});rails();dress();K.build(kit);if(shade)world.traverse(casts);
  }
  /* solid things stop the sun. Glass, glowing things and flat ground don't */
  const casts=o=>{const m=o.material;if(!o.isMesh||!m||o.userData.keep||m.isMeshBasicMaterial||m.isShaderMaterial||m.transparent)return;o.receiveShadow=true;o.castShadow=!o.userData.flat&&o.geometry.type!=="PlaneGeometry"&&o.geometry.type!=="CircleGeometry"};
  let expo=1,bloomK=.7;

  /* ---------- ships ---------- */
  const AV=window.GN_AV,pics={},img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  function face(av,m,c){const k=av+m;if(pics[k])return pics[k];const cv=document.createElement("canvas");cv.width=cv.height=192;const g=cv.getContext("2d"),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const base=()=>{g.clearRect(0,0,192,192);g.beginPath();g.roundRect?g.roundRect(4,4,184,184,34):g.rect(4,4,184,184);const q=g.createRadialGradient(96,84,12,96,96,116);q.addColorStop(0,c);q.addColorStop(1,"#0c0622");g.fillStyle=q;g.fill()};base();
    (async()=>{let i;if(AV.isFamily(av)||av==="sahab")i=await img(AV.src(av,m));else{const a=AV.LIST.find(x=>x.id===av)||AV.LIST[5];i=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="320" ')))}
      const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,r=Math.max(178/w,178/h);base();g.save();g.clip();g.drawImage(i,96-w*r/2,12,w*r,h*r);g.restore();g.strokeStyle=c;g.lineWidth=9;g.stroke();t.needsUpdate=true;t.ok=1})().catch(()=>{});return pics[k]=t}
  /* the family at the wheel, as Dot drew them: seen from behind and from the right, each steering left, straight and right, and cheering (8 frames side by side).
     From in front and from the left there is no drawing, so the face card shows there and nobody is mirrored. */
  const wheels={},wheelT=av=>wheels[av]||(wheels[av]=new T.TextureLoader().load("avatars/"+av+"/drive.webp",t=>{t.ok=1})),SEAT=2.35;
  function wheel(b,av,y){const t=wheelT(av);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const g=new T.PlaneGeometry(1,1);g.translate(0,.5-22/512,0);const q=put(b,g,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,color:lin("#fff",1.35),side:T.DoubleSide}),0,y,.75);q.scale.setScalar(SEAT*AV.tall(av));q.visible=false;q.tex=t;q.f=-1;return q}
  /* which side of the driver this camera sees */
  function seats(S){Object.keys(ships).forEach(id=>{const m=ships[id],q=S.ships[id],w=m.drv;if(!w||!q)return;m.b.updateWorldMatrix(true,false);A.copy(cam.position);m.b.worldToLocal(A);const a=Math.atan2(A.x,A.z-.75),view=a>-1.25&&a<.95?0:a>=.95&&a<2.2?4:-1,on=view>=0&&!!w.tex.ok;
    w.visible=on;m.card.forEach(c=>{c.visible=!on});if(!on)return;w.rotation.y=a;const f=view+(q.end&&q.place<=3||q.gold>0?3:q.st>.22?2:q.st<-.22?0:1);if(w.f!==f){w.f=f;const u=w.geometry.attributes.uv;[0,1,0,1].forEach((k,i)=>u.setX(i,(f+k)/8));u.needsUpdate=true}})}
  const catT=new T.TextureLoader().load(GN_EDITION.art("avatars/sahab/win.webp"),t=>{t.colorSpace=T.SRGBColorSpace});
  const add=o=>new T.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,blending:T.AdditiveBlending},o)),flameM=add({color:lin("#5fd8ff",2.2),opacity:.7,vertexColors:true,side:T.DoubleSide}),hotM=add({color:lin("#ff7a30",2.4),opacity:.8,vertexColors:true,side:T.DoubleSide}),bubM=new T.MeshStandardMaterial({color:"#8fe8ff",transparent:true,opacity:.26,roughness:.02,metalness:.2,envMapIntensity:3,depthWrite:false,emissive:"#2a90c0",emissiveIntensity:.6}),shadeM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,"rgba(0,0,0,.72)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,64,64)})});
  /* five hulls. Each returns its parts, where the engines sit, and how high the driver rides */
  const DK="#14102a",HULL=[
    c=>({eng:[[-1.05,.1,2.2,.42],[1.05,.1,2.2,.42]],y:1.15,parts:[[loft([[-2.5,.5,.2,.18,3],[-2,.95,.34,.26,3.4],[-.6,1.12,.44,.32,3.6],[.6,1.25,.55,.34,3.6],[1.7,1.32,.6,.34,3.6],[2.1,1.1,.45,.28,3.2]]),c],[loft([[-1.6,.2,.12,.1],[-.7,.42,.24,.1],[.1,.42,.2,.1]],12),DK,0,0,.42,0],[box3(.14,.05,2),"#fff",1.2,-.55,.47,-.9],[box3(.14,.05,2),"#fff",1.2,.55,.47,-.9],...[-1,1].flatMap(q=>[[loft([[-1.1,.18,.2,.2],[0,.42,.4,.4],[1,.5,.46,.46],[2,.44,.42,.42]],14),c,0,q*1.05,.05,.3],[loft([[-2.4,.2,.16,.16],[-1.4,.36,.26,.26],[-.6,.2,.16,.16]],12),DK,0,q*1.02,-.05,0],[box3(.5,.12,.08),"#fff6d0",4,q*.62,.05,-2.35],[box3(.07,.07,3),c,2.4,q*1.46,-.1,.4]]),[box3(2.9,.09,.6),DK,0,0,1.05,2],[box3(2.9,.05,.1),c,2.4,0,1.1,2.3],[box3(.1,.6,.4),DK,0,-1.1,.75,2],[box3(.1,.6,.4),DK,0,1.1,.75,2]]}),
    c=>({eng:[[-.62,.08,2,.36],[.62,.08,2,.36]],y:1.05,parts:[[loft([[-2.6,.12,.08,.08],[-1.9,.55,.26,.2],[-.8,1,.42,.28],[.5,1.1,.46,.3],[1.9,.8,.34,.26]]),c],...[-1,1].flatMap(q=>[[slab([[0,-1.7],[1.4,-.2],[2.3,1.5],[1.6,1.2],[0,1.7]].map(([x,y])=>[x*q,-y]),.08,.07),c,0,q*.6,0,0,-Math.PI/2,0,0],[slab([[.2,-1.1],[1.25,-.05],[1.9,1],[.2,1.1]].map(([x,y])=>[x*q,-y]),.1,.04),DK,0,q*.6,.05,0,-Math.PI/2,0,0],[box3(.07,.09,2.6),c,2.6,q*1.95,.02,.15,0,q*.62,0],[loft([[-.5,.06,.3,.1],[.5,.07,.75,.1]],8),c,0,q*2.2,.1,1.3,0,0,q*-.3]]),[loft([[-1.8,.12,.1,.05],[-.6,.4,.26,.1],[.4,.35,.2,.1]],12),DK,0,0,.34,0],[box3(.9,.08,.08),"#fff6d0",4,0,.04,-2.35]]}),
    c=>({eng:[[0,.2,2.3,.5],[-1.35,0,1.9,.3],[1.35,0,1.9,.3]],y:1.2,parts:[[loft([[-3.2,.06,.06,.06],[-2.2,.36,.24,.2],[-.8,.62,.44,.34],[.8,.72,.56,.4],[2.2,.58,.5,.36]],18),c],[loft([[-1.9,.1,.08,.05],[-.9,.36,.32,.1],[.1,.32,.24,.1]],12),DK,0,0,.34,0],...[-1,1].flatMap(q=>[[slab([[0,-.4],[1.9,-1.3],[2,-.8],[1.3,1],[0,1.2]].map(([x,y])=>[x*q,-y]),.07,.05),c,0,q*.4,-.05,.4,-Math.PI/2,0,0],[loft([[-1.5,.12,.12,.12],[-.6,.3,.3,.3],[1.5,.34,.34,.34]],14),DK,0,q*1.35,0,.3],[ring(.33,.05,16),c,2.6,q*1.35,0,-.5],[box3(.06,.95,.8),c,0,q*.62,.75,1.8,-.4,0,q*-.35],[box3(.07,.05,1.6),c,2.6,q*2.1,-.02,-.35,0,q*-.12,0]]),[ball(.12,8),"#fff6d0",4,0,0,-3.15]]}),
    c=>({eng:[[-.7,.15,2.05,.4],[.7,.15,2.05,.4]],y:1.2,parts:[[loft([[-2.6,1.05,.05,.12,8],[-.9,1.3,.5,.2,8],[.7,1.4,.78,.28,8],[2,1.3,.62,.3,8]],16,1),c],[loft([[-1.5,.5,.06,.02,8],[-.8,.78,.4,.02,8],[.2,.8,.5,.02,8]],16,1),DK,0,0,.36,0],...[-1,1].flatMap(q=>[[box3(.5,.42,1.5),DK,0,q*1.5,0,-1.1],[box3(.6,.5,1.6),DK,0,q*1.6,0,1.2],[box3(.62,.08,1.5),c,2.6,q*1.6,.24,1.2],[box3(.52,.08,1.3),c,2.6,q*1.5,.2,-1.1],[box3(.14,.75,.5),DK,0,q*1.2,.95,1.8]]),[box3(3.3,.1,.75),c,0,0,1.35,1.95],[box3(3.3,.12,.08),c,2.4,0,1.35,2.34],[box3(2,.07,.06),"#fff6d0",4,0,.06,-2.6]]}),
    c=>({eng:[[-.75,.05,1.75,.34],[.75,.05,1.75,.34],[0,.05,1.95,.34]],y:1.1,parts:[[lathe([[0,-.42],[.9,-.4],[1.9,-.08],[2.05,.04],[1.85,.16],[1.1,.4],[0,.5]],30),c],[lathe([[.9,.42],[.8,.72],[.4,.95],[0,1]],20),DK,0,0,0,-.3],[ring(1.98,.07,36),c,2.6,0,.04,0,Math.PI/2,0,0],...[0,1,2,3,4,5,6,7].map(i=>[ball(.12,8),"#fff6d0",2.6,Math.cos(i/8*TAU)*1.45,.31,Math.sin(i/8*TAU)*1.45]),...[-1,1].map(q=>[loft([[-.5,.06,.25,.1],[.7,.08,.9,.1]],8),c,0,q*1.3,.2,1.2,0,0,q*-.3])]})];
  const KIND={ennis:0,coral:1,eden:2,essence:3,sahab:4};
  let ships={};
  /* what makes a hull look built: rings and petals on the engines, pipes between them, vents, hatches and an aerial */
  function greebles(H,c){const o=[],MT="#6a6674",Y=H.y-.62;H.eng.forEach(([x,y,z,r])=>{[.3,.62,.94].forEach((d,i)=>o.push([ring(r*(1.1-i*.03),.045,18),i%2?c:MT,0,x,y,z-d]));for(let i=0;i<10;i++){const a=i/10*TAU;o.push([box3(r*.42,.05,.42),i%2?"#4a4652":MT,0,x+Math.cos(a)*r*1.08,y+Math.sin(a)*r*1.08,z+.12,0,0,a+Math.PI/2])}o.push([ring(r*.5,.035,14),"#8a8694",0,x,y,z+.14],[ball(r*.24,8),"#1a1822",0,x,y,z+.12]);for(let i=0;i<9;i++){const a=i/9*TAU;o.push([box3(r*.5,r*.09,.05),"#161a2a",0,x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.44,z+.17,.5,0,a])}});
    const [p,q]=H.eng;if(q)[.06,.2].forEach((h,i)=>o.push([cyl(.045,.045,Math.abs(p[0]-q[0]),6),i?"#b8743a":MT,0,(p[0]+q[0])/2,p[1]+h,p[2]-.32-i*.16,0,0,Math.PI/2]));
    for(let i=0;i<4;i++)o.push([box3(.62,.05,.07),"#1c1826",0,0,Y+.12,1.32+i*.15,-.5]);[-1,1].forEach(s=>o.push([box3(.24,.1,.34),MT,0,s*.42,Y,.72],[box3(.1,.12,.5),"#4a4652",0,s*.62,Y-.06,1.2],[cyl(.018,.03,.9,5),"#a8a4b2",0,s*.7,Y+.4,1.55,.35,0,s*-.15],[ball(.045,6),s>0?"#5dff8a":"#ff4a4a",5,s*.77,Y+.83,1.7]));return o}
  const TR=14;function trail(c){const g=new T.BufferGeometry(),n=TR*2;g.setAttribute("position",new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute("color",new T.BufferAttribute(new Float32Array(n*3),3));const I=[];for(let i=0;i<TR-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);const m=new T.Mesh(g,trailM);m.frustumCulled=false;scene.add(m);return {m,g,c:lin(c,1),pts:[]}}
  const trailM=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  /* whatever they bolted on in the garage shows up on the ship */
  const bolts=(u,H,c)=>{const o=[],n=k=>u[k]||0;if(n("engine"))H.eng.forEach(([x,y,z,r])=>{for(let i=0;i<n("engine");i++)o.push([ring(r*1.16,.05,18),"#ffd23a",1.6,x,y,z+.12-i*.2])});
    [-1,1].forEach(q=>{if(n("tank"))o.push([cyl(.15+.04*n("tank"),.15+.04*n("tank"),1.1,14),"#ff7ad0",.7,q*.62,H.y-.4,1.75,Math.PI/2,0,0]);if(n("slide"))o.push([box3(.06,.4+.18*n("slide"),.7),c,1.5,q*1.25,.75+.09*n("slide"),1.95,-.45,0,q*-.3]);
      if(n("skids"))o.push([box3(.14,.1,2.6+.3*n("skids")),"#c8ccd8",.1,q*.9,-.5,.1],[box3(.08,.4,.1),"#c8ccd8",.1,q*.9,-.3,-.7],[box3(.08,.4,.1),"#c8ccd8",.1,q*.9,-.3,.9])});
    if(n("hull"))o.push([box3(1.5+.2*n("hull"),.2+.06*n("hull"),.16),"#c8ccd8",.15,0,.05,-2.55]);if(n("pockets"))for(let i=0;i<n("pockets");i++)o.push([box3(.42,.3,.42),"#ffd23a",.35,(i-(n("pockets")-1)/2)*.5,H.y-.35,1.35]);return o};
  function ship(info,i){
    const g=grp(scene),b=grp(g),c=info.color,k=KIND[info.av]==null?i%5:KIND[info.av],H=HULL[k](c);
    const nozzles=H.eng.flatMap(([x,y,z,r])=>[[cyl(r,r*1.12,.5,16),"#3a3658",0,x,y,z-.1,Math.PI/2,0,0],[cyl(r*.78,r*.78,.52,14),"#3aa8ff",.95,x,y,z-.08,Math.PI/2,0,0]]),hull=put(b,model([...H.parts,...nozzles,[box3(1.25,.5,.16),DK,0,0,H.y-.55,.95,.15,0,0],...greebles(H,c),...bolts(info.up||{},H,c)]),shipM);
    const fm=new T.MeshBasicMaterial({map:face(info.av,"idle",c),transparent:true,color:lin("#fff",1.05)}),scr=put(b,new T.PlaneGeometry(1.45,1.45),fm,0,H.y+.25,1.08,[-.12,0,0]),scr2=put(b,new T.PlaneGeometry(1.45,1.45),fm,0,H.y+.25,1.02,[-.12,Math.PI,0]),drv=AV.isFamily(info.av)?wheel(b,info.av,H.y-.72):null;
    const cold=lin("#1a86ff").lerp(lin(c),.3),fire=F.plasma(cold,"#e8fbff");fire.userData={cold,hot:lin("#ff7a2a"),k:0};const fl=H.eng.map(([x,y,z,r])=>{const f=put(b,F.flame(r*(.86+.1*((info.up||{}).engine||0))),fire,x,y,z,[Math.PI/2,0,0]);f.userData={z,r};return f});
    const bub=put(g,ball(2.7,28),bubM,0,.4,0),sh=put(g,new T.PlaneGeometry(4.8,5.6),shadeM,0,-.68,.2,[-Math.PI/2,0,0]),cat=new T.Sprite(new T.SpriteMaterial({map:catT,transparent:true}));cat.scale.set(1.7,1.7,1);cat.position.set(0,1.3,-1.1);g.add(cat);
    if(shade)hull.castShadow=true;return {g,b,hull,fl,fire,bub,cat,sh,fm,drv,card:[scr,scr2],info,mood:"idle",spin:0,lean:0,size:1,flip:0,hop:0,tr:H.eng.slice(0,2).map(([x,y,z])=>Object.assign(trail(c),{x,y,z}))};
  }
  /* sparks and dust, one shared pool */
  const PN=420,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pl=[];const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pp,3));pg.setAttribute("color",new T.BufferAttribute(pc,3));const pmesh=new T.Points(pg,Object.assign(new T.PointsMaterial({size:.55,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:halo()}),{onBeforeCompile(sh){sh.vertexShader=sh.vertexShader.replace("#include <logdepthbuf_vertex>","gl_PointSize=min(gl_PointSize,46.0);\n#include <logdepthbuf_vertex>")}}));pmesh.frustumCulled=false;scene.add(pmesh);for(let i=0;i<PN;i++)pp[i*3+1]=-999;
  function spark(p,cols,n,v,up){for(let i=0;i<n;i++){let k=pl.findIndex(q=>q.t<=0);if(k<0)k=pl.length<PN?pl.length:Math.floor(Math.random()*PN);pl[k]={x:p[0],y:p[1],z:p[2],a:(Math.random()-.5)*v,b:Math.random()*v*(up||.8),c:(Math.random()-.5)*v,t:.35+Math.random()*.5,q:cols[i%cols.length]}}}
  function burst(S,id,cols,n,v){const q=S.ships[id];if(q&&!reduce)spark(RC.at(tr,q.s+1,q.d,.8+q.h).p,cols,n,v)}
  /* streaks past the glass when you're flying */
  const SN=44,streak=new T.InstancedMesh(box3(.022,.022,1),add({color:lin("#cfeaff",1.6),opacity:.32}),SN);streak.frustumCulled=false;scene.add(streak);
  /* things in flight */
  const conchG=()=>model([[lathe([[0,-1],[.3,-.75],[.62,-.2],[.72,.15],[.5,.42],[.56,.5],[.32,.72],[.36,.78],[0,1.15]],16),"#ffb8a0",.25],[loft([[-.3,.1,.2,.2],[0,.3,.5,.5],[.3,.1,.2,.2]],10),"#ff6a8a",.6,.4,-.2,0],...[0,1,2,3,4].map(i=>[cone(.13,.4,6),"#fff0dc",.1,Math.cos(i*1.25)*.66,.2,Math.sin(i*1.25)*.66,Math.sin(i*1.25)*1.4,0,-Math.cos(i*1.25)*1.4])]);
  const slipG=()=>model([[loft([[-1.1,.36,.1,.1],[-.5,.52,.12,.12],[.4,.4,.12,.12],[1.1,.44,.12,.12]],16),"#ff7ad0",.35],[loft([[-1,.34,.3,.02],[-.5,.52,.5,.02],[-.05,.5,.42,.02]],16),"#ffd0ec",.3,0,.08,0],[ball(.24,10),"#fff",.6,0,.56,-.55]]);

  const keep=()=>{if(!phone&&!opt.fixed)try{localStorage.setItem(KEEP,level)}catch(e){}};
  let ms=16;const meter=/[?&]fps=1/.test(location.search)?box.appendChild(Object.assign(document.createElement("div"),{style:"position:absolute;left:8px;bottom:8px;z-index:9;font:16px monospace;color:#fff;background:#000a;padding:4px 8px"})):null;
  let now="",hzM=[],shM=[],shG=null;
  function start(S,infos){
    if(now!==S.T.id){build(S.T.id);now=S.T.id}Object.values(ships).forEach(q=>{scene.remove(q.g);q.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});q.tr.forEach(t=>{scene.remove(t.m);t.g.dispose()})});ships={};hzM.concat(shM).forEach(h=>h.parent&&h.parent.remove(h));hzM=[];shM=[];cams={};shot=null;
    S.order.forEach((id,i)=>{ships[id]=ship(infos[id],i);["power","shock","win"].forEach(m=>face(infos[id].av,m,infos[id].color))});pl.length=0;bad=0;keep();if(shade&&!TIER[level].sh)sun.castShadow=false;
  }
  let sweep=0,cruise=0,cams={},W=0,Hh=0,bad=0,shot=null,lastT=0;const cam=new T.PerspectiveCamera(66,1,.3,1400);
  const ground=(S,q)=>{let y=0;for(const r of tr.ramps){const g=S.gap(q.s,r[0]*tr.L);if(g<0&&g>-RC.RAMP&&Math.abs(r[1]-q.d)<r[2]&&!q.h)y=Math.max(y,RC.RISE*(1+g/RC.RAMP)**1.6)}return y};
  function chase(S,id,dt,asp){
    const q=S.ships[id],m=ships[id],c=cams[id]||(cams[id]={d:q.d,fov:66,h:0,sh:0,orb:0}),fast=q.boost>0||q.burn||q.warp>0||q.gold>0;c.d+=(q.d-c.d)*Math.min(1,dt*7.5);c.h+=((q.h+m.hop)-c.h)*Math.min(1,dt*6);
    /* on the grid the camera swings round from the front; once you finish it circles you */
    const pre=!S.go&&!reduce?clamp(1-S.t/2.8,0,1):0;c.orb=q.end?c.orb+dt*.5:0;const a0=pre?smooth(pre)*2.7:q.end&&!reduce?Math.min(2.6,c.orb*1.4):0;
    const low=clamp((asp-2.2)/2.5,0,1),wide=(asp<.8?9.6:7.6)+low*3+(q.warp>0?2:0),up=(asp<.8?4.4:3.1)+c.h*.72+(pre?smooth(pre)*1.6:0),back=Math.cos(a0)*wide,side=Math.sin(a0)*wide;
    const a=RC.at(tr,q.s-back,clamp(c.d*.94+side,-tr.w-(a0?9:3),tr.w+(a0?9:3)),up),k=a0?clamp(1-a0*2,0,1):1,b=RC.at(tr,q.s+(11-low*6)*k,c.d*(k?.82:1)+q.yaw*5*k,mix(1.1,asp<.8?.6:1.05,k)+c.h*.8);cam.position.set(...a.p);cam.up.set(...a.u);cam.lookAt(...b.p);
    if(!reduce){cam.rotateZ(-q.drift*.05-q.st*.035);c.sh=Math.max(0,c.sh-dt*2.4);if(q.spin>0&&!c.was)c.sh=1;c.was=q.spin>0;if(m.bump){c.sh=Math.max(c.sh,.5);m.bump=0}if(c.sh){cam.position.x+=Math.sin(S.t*71)*c.sh*.16;cam.position.y+=Math.sin(S.t*83)*c.sh*.16}}
    c.fov+=((fast&&!reduce?79:asp<.8?74:65)-c.fov)*Math.min(1,dt*(fast?6:3));cam.fov=asp>2.4?2*Math.atan(Math.tan(c.fov*Math.PI/360)*2.4/asp)*180/Math.PI:c.fov;/* a long low window shows less sky, not a stretched road */c.turn=(c.turn||0)+(q.st*.7+q.drift*.5-(c.turn||0))*Math.min(1,dt*5);sweep=reduce?0:c.turn*clamp(q.v/45,0,1);cruise=reduce?0:clamp((q.v-14)/40,0,1)*.3;return fast&&!reduce?clamp((c.fov-66)/16,0,1):0;
  }
  /* trackside: wait up ahead, let them go by, then cut to the next spot */
  /* is the line from here to there over the road, not through a building? */
  function clear(s,d,h,to){const a=RC.at(tr,s,d,h).p,b=RC.at(tr,to,0,1).p;for(let i=1;i<6;i++){const f=i/6,c=RC.at(tr,s+(to-s)*f,0,0).p;if(Math.hypot(a[0]+(b[0]-a[0])*f-c[0],a[2]+(b[2]-a[2])*f-c[2])>tr.w)return false}return true}
  function spot(s,q,t){const h=3+rnd(t)*4;for(const far of [36,28,21,15])for(const d of [q*(tr.w-1),-q*(tr.w-1),0])if(clear(s+far,d,h,s)&&clear(s+far,d,h,s+far+9))return {s:s+far,d,h};return {s:s+13,d:0,h:4.5}}
  function cast(S){sweep=cruise=0;
    const l=(S.rank().find(q=>!q.end)||S.rank()[0]);if(!shot||l.s-shot.s>9||shot.s-l.s>60||shot.id!==l.id&&S.t-shot.t>3){const q=shot?-shot.q:1;shot=Object.assign(spot(l.s,q,S.t),{q,id:l.id,t:S.t})}
    const a=RC.at(tr,shot.s,shot.d,shot.h),b=RC.at(tr,l.s-3,l.d,1);cam.position.set(...a.p);cam.up.set(...a.u);cam.lookAt(...b.p);const far=Math.hypot(...a.p.map((v,i)=>v-b.p[i]));cam.fov=clamp(1200/far,26,72);return 0;
  }

  /* ---------- light: glow, colour, speed blur ---------- */
  let rt=null,b1=null,b2=null,c1=null,c2=null,rw=0,rh=0,raa=-1;const sets=new Map();
  const TEX={value:null},brightM=pass({t:TEX,px:{value:new T.Vector2()}},"uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*px;vec3 q=min(texture2D(t,v+o).rgb,vec3(9.));c+=q/(1.+max(q.r,max(q.g,q.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.7,l),1.);}");
  const blurM=pass({t:{value:null},dir:{value:new T.Vector2()}},"uniform sampler2D t;uniform vec2 dir;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+dir*1.385).rgb+texture2D(t,v-dir*1.385).rgb)*.316;c+=(texture2D(t,v+dir*3.231).rgb+texture2D(t,v-dir*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}");
  const endM=pass({t:{value:null},a:{value:null},b:{value:null},k:{value:1},ex:{value:1},fast:{value:0},ice:{value:0},turn:{value:0},film:{value:1},tm:time,cool:{value:new T.Color()},warm:{value:new T.Color()}},
"uniform vec3 cool,warm;uniform float turn,film,tm;"+F.GRADE+`uniform sampler2D t,a,b;uniform float k,ex,fast,ice;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=v-.5;vec3 c;float tw=abs(turn);if(fast+tw>.02){c=vec3(0.);/* the world streaks past, the ship in the middle stays sharp */float far=smoothstep(.03,.42,dot(q,q));vec2 e=q*far*fast*.034+vec2(turn*.0042,0.)*smoothstep(.02,.3,dot(q*vec2(1.,1.3)+vec2(0.,.12),q*vec2(1.,1.3)+vec2(0.,.12)));float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);for(int i=0;i<8;i++)c+=texture2D(t,v-e*(float(i)+j)).rgb;c/=8.;}else c=texture2D(t,v).rgb;
c+=(texture2D(a,v).rgb*.8+texture2D(b,v).rgb*1.15)*k;c=aces(c*ex*.82);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05);c=grade(c,v,cool,warm,film,tm);
c=mix(c,vec3(.8,.95,1.),ice*smoothstep(.16,.5,dot(q,q)));c*=1.-dot(q,q)*.42;c=max(c,0.);
gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`);
  function targets(w,h){const q=TIER[level];if(rt&&rw===w&&rh===h&&raa===level)return;
    /* the windows on the TV can have two sizes, so keep a set for each */
    if(raa!==level||sets.size>3){sets.forEach(l=>l.forEach(t=>t.dispose()));sets.clear()}rw=w;rh=h;raa=level;const key=w+"x"+h,old=sets.get(key);if(old){[rt,b1,b2,c1,c2]=old;return}const o={type:T.HalfFloatType,depthBuffer:false};rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:q.aa});const m=n=>new T.WebGLRenderTarget(Math.max(2,w/n|0),Math.max(2,h/n|0),o);b1=m(4);b2=m(4);c1=m(14);c2=m(14);sets.set(key,[rt,b1,b2,c1,c2])}
  const run=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,flat)};
  function develop(x,y,w,h,fast,ice){
    R.setScissorTest(false);const bloom=TIER[level].bloom;
    if(bloom){TEX.value=rt.texture;brightM.uniforms.px.value.set(1/rw,1/rh);run(brightM,b1);const bl=(from,to,dx,dy)=>{blurM.uniforms.t.value=from.texture;blurM.uniforms.dir.value.set(dx,dy);run(blurM,to)};bl(b1,b2,1/b1.width,0);bl(b2,b1,0,1/b1.height);bl(b1,c1,1.4/c1.width,0);bl(c1,c2,0,1.4/c1.height);bl(c2,c1,1.4/c1.width,0);bl(c1,c2,0,1.4/c1.height)}
    const u=endM.uniforms;u.t.value=rt.texture;u.a.value=b1.texture;u.b.value=c2.texture;u.k.value=bloom?bloomK:0;u.ex.value=expo;u.fast.value=Math.max(fast,cruise);u.turn.value=sweep;u.ice.value=ice;quad.material=endM;R.setRenderTarget(null);R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setScissorTest(true);R.render(qs,flat);
  }

  function pose(S,dt){
    const t=S.t;
    S.order.forEach(id=>{
      const q=S.ships[id],m=ships[id];if(!m)return;const g0=ground(S,q);m.hop+=(g0-m.hop)*Math.min(1,dt*20);const h=q.h>0?q.h:m.hop,fl=.82+Math.sin(t*3+q.i)*.07+h;seat(m.g,tr,q.s,q.d,fl);m.spin=q.spin>0?m.spin+dt*13:0;m.lean+=((-q.st*.38-q.drift*.2)-m.lean)*Math.min(1,dt*9);
      m.flip=q.trick>0?Math.min(TAU,m.flip+dt*11):0;m.b.rotation.set((q.wob>0?Math.sin(t*30)*.1:0)+(h>.05?clamp((q.vh||0)*.03,-.22,.3):0),-q.yaw*.85-q.drift*.45+m.spin,m.lean+m.flip*(q.i%2?1:-1));
      m.size+=((q.small>0?.5:q.gold>0?1.14:1)-m.size)*Math.min(1,dt*9);m.b.scale.setScalar(m.size);m.sh.position.y=.1-fl+.02;m.sh.scale.setScalar(m.size*clamp(1-h*.1,.4,1));
      const fast=q.boost>0||q.burn>0||q.warp>0||q.gold>0,L=q.v<2?.35:fast?4.6+Math.sin(t*50)*.4:2.2+clamp(q.v/40,0,1)+Math.sin(t*37+q.i)*.14;const fu=m.fire;fu.userData.k+=((fast?1:0)-fu.userData.k)*Math.min(1,(dt||.02)*8);fu.uniforms.c.value.copy(fu.userData.cold).lerp(fu.userData.hot,fu.userData.k);fu.uniforms.power.value=q.v<2?.1:.4+fu.userData.k*.6;m.fl.forEach(f=>{f.scale.set(fast?1.3:1,L,fast?1.3:1);f.position.z=f.userData.z+L/2+.1});m.bub.visible=q.shield>0||q.warp>0;m.cat.visible=q.cat>0;m.cat.position.y=1.3+Math.abs(Math.sin(t*9))*.2;const hm=q.gold>0?goldM:shipM;if(m.hull.material!==hm)m.hull.material=hm;
      const mood=q.end?(q.place<=3?"win":"idle"):q.spin>0||q.cat>0||q.wob>0||q.small>0?"shock":fast?"power":"idle";if(mood!==m.mood){const f=face(m.info.av,mood,m.info.color);if(f.ok){m.mood=mood;m.fm.map=f}}
      if(!reduce&&dt>0){const tier=[["#8fb4ff","#fff"],["#5dc8ff","#fff"],["#ffa03a","#ffe08a"],["#ff5ad8","#fff"]][q.tier||0];
        if(q.drift&&Math.random()<.9)[-1,1].forEach(s=>spark(RC.at(tr,q.s-1.9,q.d+s*1.1-q.drift*.6,.2).p,tier,q.tier?2:1,3+q.tier*1.6));
        if(Math.abs(q.d)>tr.w&&q.v>12&&q.h<.1&&Math.random()<.5)spark(RC.at(tr,q.s-1.5,q.d,.2).p,[K.puff||"#8a7a9a"],1,4);
        if(q.ice>0&&Math.random()<.4)spark(RC.at(tr,q.s,q.d,1).p,["#cff4ff","#fff"],1,4);if(q.gold>0&&Math.random()<.7)spark(RC.at(tr,q.s-1,q.d,1).p,["#ffd23a","#fff2b0"],1,4)}
      /* engine trails */
      m.tr.forEach(e=>{A.set(e.x*m.size,e.y,e.z).applyEuler(m.b.rotation).applyQuaternion(m.g.quaternion).add(m.g.position);const p=e.pts;if(p.length&&Math.hypot(A.x-p[0].x,A.y-p[0].y,A.z-p[0].z)>30)p.length=0;if(!p.length||dt>0&&A.distanceTo(p[0])>.8)p.unshift(A.clone());else p[0].copy(A);if(p.length>TR)p.length=TR;U.set(1,0,0).applyQuaternion(m.g.quaternion);const P=e.g.attributes.position,Cc=e.g.attributes.color,w=(fast?.3:.16)*m.size,k0=q.v<8?0:fast?1.5:.5;C.copy(e.c);if(fast)C.lerp(B2,.5);
        for(let i=0;i<TR;i++){const a=p[Math.min(i,p.length-1)],f=1-i/(TR-1),r=w*(.35+f*.65);P.setXYZ(i*2,a.x-U.x*r,a.y-U.y*r,a.z-U.z*r);P.setXYZ(i*2+1,a.x+U.x*r,a.y+U.y*r,a.z+U.z*r);const k=k0*f*f;Cc.setXYZ(i*2,C.r*k,C.g*k,C.b*k);Cc.setXYZ(i*2+1,C.r*k,C.g*k,C.b*k)}P.needsUpdate=Cc.needsUpdate=true});
    });
    time.value=F.time.value=t;if(!reduce||t<1){roll.forEach(f=>f(t));scroll.forEach(f=>f(t))}
    boxesM.forEach((b,i)=>{const o=S.boxes[i],g=b.userData.g;g.visible=!!o&&!o.off;b.rotation.set(t*.7+i,t*1.1+i,0)});
    S.stars.forEach((o,i)=>{const f=RC.at(tr,o.s,o.d,1.15+Math.sin(t*3+i)*.12);if(!starM._b){starM._b=[]}M4.makeBasis(v3(f.r),v3(f.u),v3(f.t).negate());Q.setFromRotationMatrix(M4).multiply(Q2.setFromAxisAngle(UP,t*2.6+i*.5));M4.compose(U.set(...f.p),Q,B.setScalar(o.off?0:1));starM.setMatrixAt(i,M4)});starM.instanceMatrix.needsUpdate=true;
    jets.forEach((q,i)=>q.step(S.jet(i),t));
    movers.forEach((m,i)=>{const p=S.mover(i);seat(m.g,tr,p.s,p.d,0);if(m.m&&m.m.step)m.m.step(t,p.dir)});
    while(hzM.length<S.hazards.length){const g=grp(world);put(g,model([[loft([[-1.4,.5,.14,.02],[-.5,1.3,.3,.02],[.5,1.25,.28,.02],[1.4,.5,.12,.02]],16),"#fff3d0",.22],[box3(.62,.22,.62),"#ffd23a",.8,.1,.34,0,0,.5,.1],[ball(.3,8),"#fffbe8",.2,.7,.18,.6],[ball(.24,8),"#fffbe8",.2,-.7,.16,-.5]]),shinyM);hzM.push(g)}
    hzM.forEach((g,i)=>{const z=S.hazards[i];g.visible=!!z;if(z)seat(g,tr,z.s,z.d,.06)});
    if(S.shots.length&&!shG)shG={conch:conchG(),slipper:slipG()};while(shM.length<S.shots.length){const g=grp(world);g.userData.m=put(g,shG.conch,shinyM);shM.push(g)}
    shM.forEach((g,i)=>{const z=S.shots[i];g.visible=!!z;if(!z)return;seat(g,tr,z.s,z.d,1);const m=g.userData.m;m.geometry=shG[z.k];z.k==="conch"?m.rotation.set(0,t*14,1.3):m.rotation.set(-t*12,0,0);if(!reduce&&dt>0)spark(g.position.toArray(),z.k==="conch"?["#ffb8a0"]:["#ff7ad0","#fff"],1,2)});
    for(let i=0;i<PN;i++){const p=pl[i];if(!p||p.t<=0){pp[i*3+1]=-999;continue}p.t-=dt;p.b-=9*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;C.set(p.q);const k=Math.min(2.2,p.t*5);pc[i*3]=C.r*k;pc[i*3+1]=C.g*k;pc[i*3+2]=C.b*k}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
  }
  const B2=lin("#ff9a5a",1),UP=new T.Vector3(0,1,0),Q2=new T.Quaternion();
  function draw(S,dt,views){
    const w=box.clientWidth,h=box.clientHeight;if(!w||!h||!tr)return;const pr=ratio();if(w!==W||h!==Hh||R.getPixelRatio()!==pr){W=w;Hh=h;R.setPixelRatio(pr);R.setSize(w,h,false)}
    /* too slow for this screen, for a while? Take the next step down */
    const t0=performance.now(),gap=t0-lastT;lastT=t0;if(gap<1500&&dt>0){ms+=(gap-ms)*.05;bad=clamp(bad+(gap>27?Math.min(12,gap/27):-.6),0,120);if(bad>70&&level<TIER.length-1&&!opt.fixed){level++;bad=0;keep()}
      if(meter)meter.textContent=Math.round(1000/ms)+" pictures a second, step "+level+" of 4"}
    R.info.reset();pose(S,dt);const nearOf=r=>{const a=r[2]*r[3];return (a<.4?.6:a<.6?.75:views.length>1?.85:1)*(level>1?.75:1)};/* small things stop sooner when the picture is small or the screen is slow */
    views.forEach(v=>{const near=nearOf(v.r),x=v.r[0]*w,y=h-(v.r[1]+v.r[3])*h,vw=v.r[2]*w,vh=v.r[3]*h,me=v.id&&S.ships[v.id];S.order.forEach(id=>{const o=S.ships[id],m=ships[id];if(m){m.g.visible=!(me&&o!==me&&S.gap(o.s,me.s)<-1.8&&S.gap(o.s,me.s)>-12&&Math.abs(o.d-me.d)<4);m.tr.forEach(e=>{e.m.visible=m.g.visible})}});/* nobody on your bumper blocks your view */
      const fast=v.id?chase(S,v.id,dt,vw/vh):cast(S);cam.aspect=vw/vh;cam.updateProjectionMatrix();cam.updateMatrixWorld();seats(S);skyG.position.copy(cam.position);const fog=scene.fog.far;chunks.forEach(k=>{k.q.visible=cam.position.distanceTo(k.c)-k.r<Math.min(fog,k.far*near)});fields.forEach(f=>f.see(cam,fog*1.05,TIER[level].rocks*(views.length>2?.6:views.length>1?.8:1)));
      if(shade&&sun.castShadow){const on=!!TIER[level].sh;sun.shadow.intensity=on?1:0;sun.shadow.autoUpdate=on;if(on){cam.getWorldDirection(A);shade.at(B.copy(cam.position).addScaledVector(A,34),sunDir,views.length>1?46:58)}}else if(shade)sun.position.copy(sun.target.position).addScaledVector(sunDir,200);
      streak.visible=fast>.15;if(streak.visible){for(let i=0;i<SN;i++){const a=rnd(i)*TAU,r=5+rnd(i+5)*8,z=-((rnd(i+9)*70-S.t*95)%70+70)%70;M4.compose(U.set(Math.cos(a)*r,Math.sin(a)*r*.7,z),Q.identity(),B.set(1,1,3+rnd(i+2)*7));M4.premultiply(cam.matrixWorld);streak.setMatrixAt(i,M4)}streak.instanceMatrix.needsUpdate=true}
      if(!hdr){R.setRenderTarget(null);R.setScissorTest(true);R.setViewport(x,y,vw,vh);R.setScissor(x,y,vw,vh);R.render(scene,cam);return}
      targets(Math.round(vw*pr),Math.round(vh*pr));R.setRenderTarget(rt);R.render(scene,cam);develop(x,y,vw,vh,fast,me&&me.ice>0?.8:0)});
  }
  return {el:box,start,draw,burst,bump(id){if(ships[id])ships[id].bump=1},info:()=>Object.assign({level,hdr},R.info.render),peek:{scene,cam,R,set level(v){level=v},get level(){return level}}};
}
return {load};
})();
