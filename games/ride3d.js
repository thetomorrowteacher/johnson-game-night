/* Ride Out in 3D: the room around the rider, the worlds outside it, and everything that climbs in.
   GN_RIDE3D.load("ar") for a phone, where the walls are see-through and the camera picture shows behind them, or load("tv") for the big screen,
   where the walls are a painted living room. The room stays still and the world moves, so the real walls and the drawn ones line up.
   A wall is one flat sheet with a grid of pieces. A little picture (one dot for each piece) says which are gone and which are cracking.
   Everything is built from simple shapes in code. three.js loads only when a ride is about to start. */
window.GN_RIDE3D=(function(){
"use strict";
let T=null;const made={},RD=window.GN_RIDE,{clamp,mix,ease}=RD,TAU=Math.PI*2;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function load(kind){return made[kind]||(made[kind]=import("../vendor/three.module.min.js").then(m=>{T=m;return make(kind)}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const LOOK={
  launch:{sky:["#040414","#17408e","#8fd0ff"],fog:["#5f9ce0",60,420],hemi:["#e8f2ff","#4a5a90",2],sun:["#fff0c8",2.2,[60,90,-30]],glow:"#ffd23a",rail:"#ffd23a",tie:"#7a86b8"},
  city:{sky:["#050318","#2a0f52","#a02c78"],fog:["#1c0c40",40,300],hemi:["#b8a8ff","#3a1450",1.7],sun:["#ff9ad8",1.4,[60,80,-40]],glow:"#35e6ff",rail:"#ff3ea5",tie:"#4a3a80"},
  rings:{sky:["#03020e","#120f38","#34205e"],fog:["#0e0a2c",80,460],hemi:["#cfd8ff","#4a2f60",1.7],sun:["#ffe2b0",2.4,[-90,60,-60]],glow:"#ffd98a",rail:"#8fe8ff",tie:"#5a6cae"},
  reef:{sky:["#8ff0f0","#1590b0","#04304e"],fog:["#0d6a8c",12,120],hemi:["#c8fff8","#0a4a6a",2],sun:["#e8ffff",1.6,[10,100,0]],glow:"#5dffd8",rail:"#ffcf5c",tie:"#c07a50"},
  junk:{sky:["#160a44","#8a2a8a","#ff9a5c"],fog:["#7a2f7c",60,360],hemi:["#ffe6f4","#5a2a7a",1.9],sun:["#ffd08a",2.2,[80,50,-90]],glow:"#ffcf3a",rail:"#2fd8c0",tie:"#ff5a8a"},
  dream:{sky:["#ffd9f2","#b79cff","#6fd0ff"],fog:["#c9b0ff",50,330],hemi:["#fff4ff","#9a8ae0",2.2],sun:["#fff0e0",1.6,[40,80,30]],glow:"#ff7ad0",rail:"#fff3c8",tie:"#ff9ac8"},
  lava:{sky:["#120308","#4a0c0c","#ff5a1a"],fog:["#3a0c0a",30,260],hemi:["#ffb890","#ff4a10",1.6],sun:["#ffcf9a",1.4,[20,60,-60]],glow:"#ff8a2a",rail:"#ffcf5c",tie:"#6a3a34"},
  kitchen:{sky:["#fff2d8","#ffd9a0","#e8a868"],fog:["#f3c896",70,380],hemi:["#fffaf0","#c08a5a",2.1],sun:["#fff4d8",2,[60,120,40]],glow:"#ffe27a",rail:"#e8343c",tie:"#fff3d8"},
  train:{sky:["#010208","#050a1c","#0c1630"],fog:["#03060f",8,95],hemi:["#5a78b8","#0a0c18",.42],sun:["#8aa8e0",.16,[-60,90,-60]],glow:"#ffd98a",rail:"#8a90a8",tie:"#4a3428"},
  static:{sky:["#050208","#1c0630","#06262e"],fog:["#0a0414",30,240],hemi:["#c8b8ff","#2a0a3a",1.6],sun:["#ff9ae0",1.2,[40,80,-20]],glow:"#ff3ea5",rail:"#35f0ff",tie:"#3a1a4a"}
};
const MORE=window.GN_RIDEWORLDS;if(MORE)Object.assign(LOOK,MORE.LOOK);
const GRID={F:[7,5],L:[7,5],R:[7,5],C:[7,7],D:[7,7],B:[6,4]};

function make(kind){
  const ar=kind==="ar",box=document.createElement("div");box.className="ro-view ro-"+kind;
  const G3=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});let ratio=Math.min(ar?1.75:1.5,window.devicePixelRatio||1);G3.setPixelRatio(ratio);G3.setClearColor(0,0);G3.domElement.setAttribute("aria-hidden","true");box.append(G3.domElement);
  /* the glow (games/look3d.js) is for the TV only: a phone's picture has to stay see-through over the camera */
  const F=!ar&&window.GN_FILM3D?GN_FILM3D(T,{}):null,L3=!ar&&window.GN_LOOK3D?GN_LOOK3D(T,G3,{flat:true,vignette:.16,film:F}):null;/* F: the film look (games/film3d.js), TV only too */
  const scene=new T.Scene();scene.fog=new T.Fog("#000",60,300);const hemi=new T.HemisphereLight(0xffffff,0x333333,2),sun=new T.DirectionalLight(0xffffff,2),shade=F?F.shade(sun,2048):null,lamp=new T.SpotLight("#fff2cf",0,75,.36,.55,1.1);scene.add(hemi,sun,sun.target,lamp,lamp.target);if(F){G3.shadowMap.enabled=true;G3.shadowMap.type=T.PCFShadowMap}const fill=new T.DirectionalLight("#fff4e6",0);if(F){fill.position.set(.35,.5,1);scene.add(fill)}let shades=!!F,fields=[],orb=null;
  const cam=new T.PerspectiveCamera(64,1,.05,900);
  const mats={},geos={},mat=c=>mats[c]||(mats[c]=ar?new T.MeshLambertMaterial({color:c,flatShading:true}):F?F.skin(new T.MeshStandardMaterial({color:c}),"paint"):new T.MeshStandardMaterial({color:c,roughness:.7,flatShading:true})),glow=c=>mats["g"+c]||(mats["g"+c]=new T.MeshBasicMaterial({color:L3&&c!=="#ffffff"?new T.Color(c).multiplyScalar(1.4):c,fog:false})),shell=c=>mats["s"+c]||(mats["s"+c]=new T.MeshBasicMaterial({color:c,side:T.BackSide,fog:false}));
  const G=(t,...a)=>geos[t+a]||(geos[t+a]=new T[t+"Geometry"](...a)),grp=p=>{const g=new T.Group();p.add(g);return g};
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);p.add(q);return q};
  const tex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const M4=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),E3=new T.Euler(),C=new T.Color(),B=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3(),ONE=new T.Vector3(1,1,1);
  const DISPLAY='"Bowlby One","Arial Black",sans-serif';
  const sign=(s,color,bg)=>tex(512,128,(g,w,h)=>{g.fillStyle=bg||"#0c0622";g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);let f=80;g.font=f+"px "+DISPLAY;const m=g.measureText(s).width;if(m>w-60)g.font=f*(w-60)/m+"px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";g.shadowColor=color;g.shadowBlur=16;g.fillStyle=color;g.fillText(s,w/2,h/2+4)});
  /* kind: what a thing is made of on the TV (the skins in film3d.js). lit: a window or a lamp, bright enough to glow */
  const HARD={roof:1,metal:1},Lam=(kind,o)=>!F?new T.MeshLambertMaterial({flatShading:true}):kind==="rock"&&!o?F.stone():F.skin(new T.MeshStandardMaterial({flatShading:!!(o&&o.hard)||!!HARD[kind]}),kind||"paint",o),Bas=lit=>{const m=new T.MeshBasicMaterial();if(F&&lit)m.color.setScalar(lit===true?1.35:lit);return m},
    Cloud=(c,k)=>F?F.cloud({emissive:c,emissiveIntensity:k*.8}):new T.MeshLambertMaterial({emissive:c,emissiveIntensity:k});
  /* on the TV the simple balls become what they stand for: rocks with craters, crowns of leaves, soft clouds, smooth hulls */
  const lumps={},LUMP={leaf:[3,.62],cloud:[3,.8],grass:[4,.3]},round=(geo,kind)=>{if(geo.type!=="IcosahedronGeometry")return geo;const [n,q]=LUMP[kind]||[3,0],r=geo.parameters.radius,k=n+"/"+q+"/"+r;return lumps[k]||(lumps[k]=geos["lump"+k]=F.lump(n,5,q,r*(q?1.06:1)))};
  /* list: [x,y,z, w,h,d, color, turn y, turn x, turn z] */
  const many=(p,geo,m,list)=>{if(!list.length)return;const kind=m.userData.skin,stone=F&&m.vertexColors;
    if(stone&&geo.type==="IcosahedronGeometry"){const g=F.rocks(list.map(l=>[l[0],l[1],l[2],[l[3],l[4],l[5]],l[7]||0,l[6],l[8]||0]),{material:m,cell:70});fields.push(g);p.add(g);return g}
    if(F&&kind)geo=round(geo,kind);const q=new T.InstancedMesh(geo,m,list.length);list.forEach(([x,y,z,w,h,d,c,ry,rx,rz],i)=>{M4.compose(U.set(x,y,z),Q.setFromEuler(E3.set(rx||0,ry||0,rz||0)),B.set(w,h,d));q.setMatrixAt(i,M4);q.setColorAt(i,C.set(c))});q.frustumCulled=false;if(F&&kind!=="cloud"&&!m.isMeshBasicMaterial){q.castShadow=q.receiveShadow=true}p.add(q);return q};
  const flare=tex(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.35,"rgba(255,255,255,.45)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64)});
  const halo=(p,c,s,o)=>{const q=new T.Sprite(new T.SpriteMaterial({map:flare,color:c,transparent:true,opacity:o||.6,depthWrite:false,blending:T.AdditiveBlending,fog:false}));q.scale.setScalar(s);q.renderOrder=5;p.add(q);return q};

  /* ---------- the world outside ---------- */
  let world=null,skyG=null,ride=null,K=null,roll=[],pathN=0;
  const at=i=>{i=clamp(i|0,0,K.n-1);return [K.P[i*3],K.P[i*3+1],K.P[i*3+2]]},rot=i=>Q.setFromEuler(E3.set(K.A[i*3],K.A[i*3+1],K.A[i*3+2],"YXZ"));
  /* a point beside, above or ahead of the track */
  const off=(i,x,y,z)=>{rot(clamp(i|0,0,K.n-1));const p=at(i);V.set(x,y,z||0).applyQuaternion(Q);return [p[0]+V.x,p[1]+V.y,p[2]+V.z]};
  /* random spots beside the track that stay clear of all of it */
  function spots(n,seed,near,far,fn){for(let i=0;i<n;i++){const k=seed+i*7.3,s=Math.floor((i+rnd(k))/n*(K.n-1)),a=K.A[s*3+1],q=rnd(k+1)>.5?1:-1,d=q*(near+rnd(k+2)**1.6*(far-near)),p=at(s),x=p[0]+Math.cos(a)*d,z=p[2]-Math.sin(a)*d;let ok=1;for(let j=0;j<K.n;j+=8)if(Math.hypot(K.P[j*3]-x,K.P[j*3+2]-z)<near-.5){ok=0;break}if(ok)fn(x,p[1],z,k,i,s,q)}}
  function each(gap,fn){let d=0,c=0;for(let i=1;i<K.n;i++){d+=K.V[i]/20;if(d>=gap){d=0;fn(i,c++)}}}
  function rails(L){
    const P=[],I=[],R2=[-.95,.95];let step=3;R2.forEach(x=>{const b=P.length/3;let c=0;for(let i=0;i<K.n;i+=step){[[x-.09,-1.75],[x+.09,-1.75],[x,-1.6]].forEach(([a,y])=>P.push(...off(i,a,y)));if(c++){const q=b+(c-1)*3,o=q-3;for(let k=0;k<3;k++){const e=(k+1)%3;I.push(o+k,o+e,q+k,o+e,q+e,q+k)}}}});
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:F?new T.Color(L.rail).multiplyScalar(1.25):L.rail,side:T.DoubleSide}));m.frustumCulled=false;world.add(m);
    const ties=[];each(2.4,i=>{const p=off(i,0,-1.86);ties.push([...p,2.5,.14,.42,L.tie,K.A[i*3+1],K.A[i*3],K.A[i*3+2]])});const q=new T.InstancedMesh(G("Box",1,1,1),Lam("wood"),ties.length);ties.forEach((t,i)=>{E3.set(t[8],t[7],t[9],"YXZ");M4.compose(U.set(t[0],t[1],t[2]),Q.setFromEuler(E3),B.set(t[3],t[4],t[5]));q.setMatrixAt(i,M4);q.setColorAt(i,C.set(t[6]))});q.frustumCulled=false;q.castShadow=q.receiveShadow=!!F;world.add(q);E3.order="XYZ";
  }
  /* hoops the couch flies through */
  function hoops(gap,cols,r,sides){each(gap,(i,c)=>{const g=grp(world);g.position.set(...at(i));g.quaternion.copy(rot(i));put(g,G("Torus",r||4.2,.16,6,sides||28),glow(cols[c%cols.length]),0,0,0)});E3.order="XYZ"}
  /* which painted sky (worlds/skies) hangs in which world. It takes on the colours of that world, and sinks into its haze */
  const SKY={launch:"cloud",city:"bluff",rings:"europa",reef:"deep",junk:"lagos",dream:"sugar",lava:"io",train:"train",static:"console",spice:"cay",giants:"cloud",falls:"polly",clock:"tock",canals:"kesh",lantern:"juke",garden:"lagos",gold:"vault",bazaar:"kesh",iron:"cloud"};
  function paintSky(dome,id,L){const f=SKY[id];if(!f||ar)return;const i=new Image(),t=dome.material.map;i.onload=()=>{if(skyG!==dome.parent)return;const W=2048,H=1024,p=tex(W,H,g=>{g.drawImage(t.image,0,0,W,H);
      const c=document.createElement("canvas");c.width=W/2;c.height=H*.56;const q=c.getContext("2d");q.drawImage(i,0,0,c.width,c.height);q.globalCompositeOperation="destination-in";const m=q.createLinearGradient(0,0,0,c.height);m.addColorStop(0,"rgba(0,0,0,0)");m.addColorStop(.16,"#000");m.addColorStop(.72,"#000");m.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=m;q.fillRect(0,0,c.width,c.height);
      const lay=(op,a)=>{g.globalCompositeOperation=op;g.globalAlpha=a;for(const k of [0,1]){g.save();if(k){g.translate(W,0);g.scale(-1,1)}g.drawImage(c,0,H*.02);g.restore()}};lay("luminosity",.6);lay("source-over",.45)});
    dome.material.map=p;t.dispose();dome.material.needsUpdate=true};i.src="worlds/skies/"+f+".webp"}
  function build(r){
    if(world){[world,skyG].forEach(w=>{scene.remove(w);w.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry&&!Object.values(geos).includes(o.geometry))o.geometry.dispose();if(o.material&&!Object.values(mats).includes(o.material)){if(o.material.map&&o.material.map!==flare)o.material.map.dispose();o.material.dispose()}})})}
    ride=r;K=r.K;world=new T.Group();world.matrixAutoUpdate=false;skyG=new T.Group();scene.add(world,skyG);roll=[];fields=[];orb=null;const id=r.L.sky,L=LOOK[id];
    scene.fog.color.set(L.fog[0]);scene.fog.near=L.fog[1];scene.fog.far=L.fog[2];hemi.color.set(L.hemi[0]);hemi.groundColor.set(L.hemi[1]);hemi.intensity=L.hemi[2];sun.color.set(L.sun[0]);sun.intensity=L.sun[1];sun.position.set(...L.sun[2]);shades=!!F&&!/gold|train|static|dream/.test(id)&&(!L3||L3.level()<2);if(F){fill.intensity=0;sun.castShadow=shades;if(shades){hemi.intensity*=.78;sun.intensity*=1.5;fill.intensity=.55}}
    const dome=put(skyG,G("Sphere",600,32,20),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:tex(8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,L.sky[0]);q.addColorStop(.32,L.sky[1]);q.addColorStop(.52,L.sky[2]);q.addColorStop(.6,L.fog[0]);q.addColorStop(1,id==="launch"?"#3a78c8":id==="lava"?"#ff6a1a":id==="dream"?L.sky[0]:L.sky[0]);g.fillStyle=q;g.fillRect(0,0,w,h)})}));dome.renderOrder=-10;
    paintSky(dome,id,L);
    if(!/reef|kitchen|dream/.test(id)&&!L.day){const pts=[];for(let i=0;i<700;i++){const a=rnd(i)*TAU,y=id==="rings"||id==="static"?rnd(i+7)*2-1:rnd(i+7),q=Math.sqrt(1-y*y);pts.push(Math.cos(a)*q*560,y*560,Math.sin(a)*q*560)}const sg=new T.BufferGeometry();sg.setAttribute("position",new T.Float32BufferAttribute(pts,3));skyG.add(new T.Points(sg,new T.PointsMaterial({color:id==="static"?0x35f0ff:0xffffff,size:ar?2.6:1.8,sizeAttenuation:false,fog:false,transparent:true,opacity:.85})))}
    let low=1e9,mx=0,mz=0;for(let i=0;i<K.n;i+=5){low=Math.min(low,K.P[i*3+1]);mx+=K.P[i*3];mz+=K.P[i*3+2]}mx/=K.n/5;mz/=K.n/5;
    rails(L);PLACES[id](low,mx,mz,L);
    if(F){/* the sun or moon in the sky glows, and light streams away from it */
      skyG.children.forEach(m=>{if(m.geometry&&m.geometry.type==="CircleGeometry"&&!m.material.map){F.skin(m.material,"orb",{relief:0,r:m.geometry.parameters.radius});m.material.color.multiplyScalar(L.day||!L.stars&&L.sun[1]>1.5?1.7:1.25);if(!orb)orb=m.position}});
      L3.film({cool:new T.Color(L.sky[0]).lerp(C.set("#4a6cc8"),.4),warm:L.sun[0],k:.5,shaft:0})}
  }
  const SOIL={launch:"grass",reef:"sand",junk:"grass",train:"grass",clock:"wall",garden:"grass",gold:"sand",bazaar:"brick",iron:"sand",kitchen:"paint",spice:"water",giants:"water",falls:"water",canals:"water"};
  const ground=(m,y,mx,mz,s)=>put(world,G("Plane",1,1),F&&SOIL[ride.L.sky]?F.skin(m,SOIL[ride.L.sky],{wear:SOIL[ride.L.sky]==="water"?1:.4,bump:1.4}):m,mx,y,mz,[-Math.PI/2,0,0],[s||2600,s||2600,1]),pick=(a,k)=>a[Math.floor(rnd(k)*a.length)];
  const grid=(bg,line,rep,fill)=>{const t=tex(128,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(fill)fill(g,w,h);g.strokeStyle=line;g.lineWidth=4;if(F&&ride.L.sky!=="city")g.globalAlpha=.3;g.strokeRect(0,0,w,h)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;return t};
  const boards=(list,gap,x,y,w)=>each(gap,(i,c)=>{const [s,col]=list[c%list.length],q=c%2?1:-1,g=grp(world),p=off(i,q*x,0);g.position.set(p[0],at(i)[1]+y,p[2]);g.rotation.y=K.A[i*3+1]-q*.55;put(g,G("Plane",1,1),new T.MeshBasicMaterial({map:sign(s,col),side:T.DoubleSide}),0,0,0,null,[w||12,(w||12)/4,1]);put(g,G("Box",1,1,1),"#2a2050",0,-15,-.3,null,[.5,28,.5])});
  const PLACES={
    launch(low,mx,mz){
      ground(new T.MeshLambertMaterial({map:grid("#3f9a4a","#5fc05a",120,(g)=>{g.fillStyle="#4a4a58";g.fillRect(0,50,128,28)})}),low-9,mx,mz);
      const H=[],Rf=[],W=[],Cl=[],St=[];spots(70,3,11,90,(x,y,z,k,i,s)=>{if(s>K.n*.3)return;const w=7+rnd(k+3)*5,h=4+rnd(k+4)*3,c=pick(["#e8a05c","#7fb0d8","#f0d8a8","#d87a6a"],k+5);H.push([x,low-9+h/2,z,w,h,w,c,rnd(k)]);Rf.push([x,low-8+h,z,w*.85,3,w*.85,"#5a3040",rnd(k)+Math.PI/4]);W.push([x,low-9+h*.5,z,w+.1,1.2,w*.5,"#fff2a0",rnd(k)])});
      many(world,G("Box",1,1,1),Lam("wall"),H);many(world,G("Cone",.8,1,4),Lam("roof"),Rf);many(world,G("Box",1,1,1),Bas(true),W);
      spots(230,17,7,110,(x,y,z,k,i,s)=>{if(s<K.n*.14)return;const up=s/K.n;if(up<.62)for(let j=0;j<3;j++){const q=5+rnd(k+j)*9;Cl.push([x+(rnd(k+j+4)-.5)*10,y+(rnd(k+j+5)-.5)*50,z+(rnd(k+j+6)-.5)*10,q,q*.6,q,"#ffffff",0])}else{const q=1+rnd(k+3)*4;St.push([x,y+(rnd(k+4)-.5)*70,z,q,q,q,pick(["#8a90a8","#6a6f8a","#c0b8a8"],k),rnd(k)*6,rnd(k+1)*6])}});
      many(world,G("Icosahedron",.6,1),Cloud("#a8c8f0",.5),Cl);many(world,G("Icosahedron",1,0),Lam("rock"),St);hoops(75,["#ffd23a","#ff5a8a","#35e6ff"]);
      put(skyG,G("Circle",34,40),new T.MeshBasicMaterial({color:"#fff6d8",fog:false}),-190,250,-380).lookAt(0,0,0);
    },
    city(low,mx,mz){
      ground(new T.MeshBasicMaterial({map:grid("#0a0620","#6a2ad0",90,g=>{g.fillStyle="#241050";g.fillRect(14,14,40,40);g.fillRect(74,70,40,44)})}),low-16,mx,mz);const X=[],N=[],S=low-16;
      spots(300,11,12,150,(x,y,z,k)=>{const w=8+rnd(k+3)*12,h=(y-S)*.6+16+rnd(k+4)**2*80,d=8+rnd(k+5)*12,ry=rnd(k+6);X.push([x,S+h/2,z,w,h,d,pick(["#3a2a80","#4c2a92","#2c3486","#5a2c86"],k+7),ry]);const c=pick(["#35e6ff","#ff3ea5","#ffcf5c","#9b5cff"],k+8);for(let j=0;j<4;j++)N.push([x,S+h*(.25+j*.22),z,w+.3,.5,d+.3,c,ry])});
      many(world,G("Box",1,1,1),Lam("tower"),X);many(world,G("Box",1,1,1),Bas(true),N);boards([["GRITS & GRAVITY","#ffcf5c"],["SOULSVILLE","#35e6ff"],["BLUFF CITY","#ff3ea5"],["RIDE OUT","#7dff8a"],["BEALE ST. 2147","#ff8a3a"]],85,11,3);
      const p=off(K.n*.42|0,80,0);put(world,G("Cone",1,1,4),mat("#3a2a78"),p[0],S+38,p[2],[0,Math.PI/4,0],[50,76,50]);put(world,G("Cone",1,1,4),glow("#35e6ff"),p[0],S+72,p[2],[0,Math.PI/4,0],[5.2,8,5.2]);
      put(skyG,G("Circle",60,40),new T.MeshBasicMaterial({color:"#ffd9f0",fog:false}),-240,210,-440).lookAt(0,0,0);hoops(140,["#35e6ff","#ff3ea5"],4.4,4);
    },
    rings(low,mx,mz){
      const bands=tex(32,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[["#8a5a3a",0],["#d9a868",.14],["#f3d59a",.27],["#c98c54",.36],["#ffe6b4",.46],["#e8b878",.55],["#fbe0a8",.64],["#b87a4c",.76],["#7a4a34",1]].forEach(([c,k])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,w,h)});
      const p=grp(skyG);p.position.set(220,50,-420);p.rotation.set(.34,0,-.36);put(p,G("Sphere",125,48,32),new T.MeshLambertMaterial({map:bands,fog:false,emissive:"#5a3450",emissiveIntensity:.7}));
      const rt=tex(512,4,(g,w)=>{for(let x=0;x<w;x++){const k=x/w,q=k>.62&&k<.67?0:1;g.fillStyle=`rgba(${230+rnd(x)*25|0},${200+rnd(x+9)*35|0},${160+rnd(x+3)*50|0},${q*(.35+.55*rnd(Math.floor(x/5)))*Math.min(1,k*8)*Math.min(1,(1-k)*8)})`;g.fillRect(x,0,1,4)}}),rg=new T.RingGeometry(155,300,96,1),uv=rg.attributes.uv,ps=rg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.hypot(ps.getX(i),ps.getY(i))-155)/145,.5);put(p,rg,new T.MeshBasicMaterial({map:rt,transparent:true,side:T.DoubleSide,fog:false,depthWrite:false}),0,0,0,[-Math.PI/2+.05,0,0]);
      const I=[],F=[];spots(620,5,6,120,(x,y,z,k)=>{const s=.8+rnd(k+3)**3*12;I.push([x,y+(rnd(k+4)-.5)*80,z,s,s*.75,s,pick(["#c9d8ff","#8fa6e0","#e8dcff","#b8a8d8"],k+5),rnd(k)*6,rnd(k+1)*6])});spots(260,71,0.6,40,(x,y,z,k)=>F.push([x,y-14-rnd(k+4)*16,z,5+rnd(k+2)*10,3.4,5+rnd(k+3)*10,pick(["#5a6cae","#7384c0","#4a5594"],k),rnd(k)*6,rnd(k+1)*.5]));
      many(world,G("Icosahedron",1,0),Lam("rock"),I);many(world,G("Icosahedron",1,0),Lam("rock"),F);hoops(70,["#7fd8ff","#ffd23a","#ff7ad0"],4,6);
    },
    reef(low,mx,mz){
      ground(new T.MeshLambertMaterial({map:grid("#d8c48a","#cbb478",140)}),low-7,mx,mz);const sf=tex(256,256,(g,w,h)=>{g.fillStyle="#7fe8ee";g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(255,255,255,${.2+rnd(i)*.5})`;g.lineWidth=3+rnd(i+2)*4;const x=rnd(i+3)*w,y=rnd(i+4)*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+20,y-14,x+44,y);g.stroke()}});sf.wrapS=sf.wrapT=T.RepeatWrapping;sf.repeat.set(60,60);
      put(world,G("Plane",1,1),new T.MeshBasicMaterial({map:sf,side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false}),mx,46,mz,[Math.PI/2,0,0],[2400,2400,1]);roll.push(t=>{sf.offset.set(t*.01,t*.016)});
      const A=[],F=[],W=[],Fs=[],Tl=[],S=low-7;spots(420,9,4.5,48,(x,y,z,k)=>{const c=pick(["#ff6a7a","#ff9a4a","#c86aff","#ffd24a","#5affc0","#ff7ad0"],k),h=2+rnd(k+3)*9,t=rnd(k+4);if(t<.4)A.push([x,S+h/2,z,1+rnd(k)*1.5,h,1+rnd(k)*1.5,c,rnd(k),.1]);else if(t<.7)F.push([x,S+1.4,z,2+rnd(k)*3,2+rnd(k+1)*3,2+rnd(k)*3,c,0]);else for(let j=0;j<4;j++)W.push([x+rnd(k+j)*3,S+h*.7,z+rnd(k+j+3)*3,.3,h*1.4,.7,"#2aa06a",rnd(k+j),.15*(rnd(k+j)-.5)])});
      spots(260,41,3.5,30,(x,y,z,k)=>{const n=2+Math.floor(rnd(k+7)*4),c=pick(["#ffd23a","#ff8a3a","#6ab0ff","#ff6ab0","#ffffff"],k),a=rnd(k)*6;for(let j=0;j<n;j++){const px=x+(rnd(k+j)-.5)*6,py=Math.max(S+2,y+(rnd(k+j+3)-.4)*16),pz=z+(rnd(k+j+6)-.5)*6;Fs.push([px,py,pz,.35,.6,1.1,c,a]);Tl.push([px-Math.sin(a)*-.75,py,pz+Math.cos(a)*.75,.1,.6,.5,c,a,.6])}});
      many(world,G("Cylinder",.5,.9,1,7),Lam("rock",{bump:1.2}),A);many(world,G("Icosahedron",.6,0),Lam("leaf"),F);many(world,G("Box",1,1,1),Lam("leaf"),W);const fs=many(world,G("Icosahedron",.7,1),Lam("paint"),Fs),tl=many(world,G("Box",1,1,1),Lam("paint"),Tl);roll.push(t=>{const y=Math.sin(t*1.2)*.3;fs.position.set(Math.sin(t*.5),y,Math.cos(t*.4));tl.position.copy(fs.position)});
      const Cg=[];spots(26,77,8,22,(x,y,z,k)=>{const h=8+rnd(k)*9;Cg.push([x,S+h/2,z,2,h,2,"#f0e0c8",0,rnd(k+2)*.2]);Cg.push([x,S+h+.4,z,3,.9,3,"#f0e0c8",0])});many(world,G("Cylinder",.5,.5,1,12),Lam("rock",{bump:1.2}),Cg);
      for(let i=0;i<3;i++){const g=grp(world),c=K.n*(.3+i*.22)|0;const bd=put(g,G("Icosahedron",1,1),"#5a86a8",0,0,0,null,[2,1.5,6]);put(g,G("Icosahedron",1,1),"#cfe4ee",0,-.5,-.4,null,[1.7,1.2,5]);put(g,G("Cone",1,1,4),"#5a86a8",0,1.9,.4,[.3,0,0],[.3,2.2,1.2]);const tail=put(g,G("Cone",1,1,4),"#5a86a8",0,0,6.4,[-Math.PI/2,0,0],[.4,3,2]);[-1,1].forEach(q=>{put(g,G("Box",1,1,1),"#5a86a8",q*2.4,-.5,-.6,[0,q*-.5,q*-.3],[3,.2,1.2]);put(g,G("Sphere",.22,8,6),"#111",q*1.35,.4,-4.1)});roll.push(t=>{const p=off(clamp(c+Math.sin(t*.12+i)*200,2,K.n-2),(i%2?1:-1)*(9+Math.sin(t*.4)*2),2);g.position.set(...p);g.rotation.y=K.A[c*3+1]+Math.sin(t*.2)*.6;tail.rotation.z=Math.sin(t*3)*.4});}
      boards([["NASSAU","#ffcf5c"],["CONCH THIS WAY","#5dffd8"],["NO WAKE ZONE","#ff8a9a"]],110,8,1,8);
    },
    junk(low,mx,mz){
      ground(new T.MeshLambertMaterial({map:grid("#5a3a78","#7a4a98",160)}),low-8,mx,mz);const H=[],Rf=[],Wn=[],Fl=[],Ft=[],Dr=[],PC=["#ff5a8a","#ffcf3a","#2fd8c0","#8a6aff","#ff8a3a","#f4f0ff"],S=low-8;
      spots(200,31,9,70,(x,y,z,k)=>{const w=7+rnd(k+6)*5,h=(y-S)*.5+7+rnd(k+7)*8,c=pick(PC,k+8),ry=rnd(k);H.push([x,S+h/2,z,w,h,w,c,ry]);Rf.push([x,S+h+1.6,z,w*.95,3.4,w*.95,"#fff4e0",ry+Math.PI/4]);for(let j=0;j<2;j++)Wn.push([x,S+h*(.35+j*.35),z,w+.1,1.4,w*.5,"#fff2a0",ry])});
      each(26,(i,c)=>{for(let j=-6;j<=6;j++){const p=off(i,j*1.5,5.6-(1-(j/6)**2)*1.5);Fl.push([...p,1.1,1.3,.08,PC[(c+j+12)%6],K.A[i*3+1]])}});
      each(34,(i,c)=>[-1,1].forEach(q=>{const b=off(i,q*7.5,-1);for(let k=0;k<9;k++){const a=(k/8-.5)*2.6;Ft.push([b[0]+Math.cos(K.A[i*3+1])*Math.sin(a)*3.4,b[1]+2+Math.cos(a)*3.4,b[2]-Math.sin(K.A[i*3+1])*Math.sin(a)*3.4,.95,4.4,.2,PC[(k+c)%6],K.A[i*3+1],0,-a])}Dr.push([b[0],b[1]+.4,b[2],2,1.8,2,"#e8c08a",0])}));
      many(world,G("Box",1,1,1),Lam("wall"),H);many(world,G("Cone",.8,1,4),Lam("roof"),Rf);many(world,G("Box",1,1,1),Bas(true),Wn);many(world,G("Box",1,1,1),Bas(),Fl);const ft=many(world,G("Box",1,1,1),Bas(),Ft),dr=many(world,G("Cylinder",.6,.45,1,14),Lam("wood"),Dr);roll.push(t=>{const b=Math.abs(Math.sin(t*Math.PI*.82));ft.position.y=b*.45;dr.position.y=b*.3});
      put(skyG,G("Circle",44,48),new T.MeshBasicMaterial({color:"#fff0b8",fog:false}),260,150,-460).lookAt(0,0,0);boards([["JUNKANOO!","#ffcf3a"],["BAY STREET","#2fd8c0"],["RUSH!","#ff5a8a"]],90,9,3.4,10);
      const FW=[];for(let i=0;i<7;i++){const g=grp(skyG);g.position.set(Math.cos(i*.9)*300,90+rnd(i)*120,-Math.abs(Math.sin(i*.9+.4))*340);const pp=[];for(let j=0;j<60;j++){const a=rnd(j)*TAU,y=rnd(j+3)*2-1,r=Math.sqrt(1-y*y);pp.push(Math.cos(a)*r,y,Math.sin(a)*r)}const bg=new T.BufferGeometry();bg.setAttribute("position",new T.Float32BufferAttribute(pp,3));const m=new T.PointsMaterial({color:PC[i%6],size:4,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false});g.add(new T.Points(bg,m));FW.push([g,m,i])}roll.push(t=>FW.forEach(([g,m,i])=>{const k=(t*.35+i*.31)%1;g.scale.setScalar(6+ease(k*1.6)*48);m.opacity=Math.max(0,1-k)}));
    },
    dream(low,mx,mz){
      const D=[],F=[],S=[],St=[],Cl=[],PC=["#ff9ac8","#9adfff","#ffe27a","#b0ffd0","#c8a8ff"];
      spots(130,5,6,55,(x,y,z,k)=>{const h=y+(rnd(k+3)-.5)*46,t=rnd(k+4),ry=rnd(k)*6;if(t<.4){D.push([x,h,z,2.6,5.2,.3,pick(["#e8343c","#2f8fe8","#38c04a","#ffc62e","#8a4aff"],k),ry,0,rnd(k+1)*1.2-.6]);F.push([x,h,z,3.2,5.8,.2,"#fff8ea",ry,0,rnd(k+1)*1.2-.6])}else if(t<.7){const r=2+rnd(k+5)*6;S.push([x,h,z,r,r,r,pick(PC,k+6),0])}else for(let j=0;j<8;j++)St.push([x+j*1.1*Math.cos(ry),h+j*.8,z+j*1.1*Math.sin(ry),1.2,.5,3.4,j%2?"#fff":"#d8c8ff",-ry])});
      spots(120,55,9,110,(x,y,z,k)=>{for(let j=0;j<3;j++){const q=6+rnd(k+j)*8;Cl.push([x+j*5,y+(rnd(k+3)-.5)*90+rnd(k+j)*3,z,q,q*.6,q,pick(["#ffffff","#ffe0f4","#e0e8ff"],k+j),0])}});
      many(world,G("Box",1,1,1),Lam("paint"),D);many(world,G("Box",1,1,1),Lam("paint"),F);many(world,G("Icosahedron",1,2),new T.MeshLambertMaterial(),S);many(world,G("Box",1,1,1),Lam("wood"),St);many(world,G("Icosahedron",.6,1),Cloud("#c8b0ff",.45),Cl);
      const ck=tex(256,256,(g)=>{g.fillStyle="#fff8ea";g.beginPath();g.arc(128,128,122,0,7);g.fill();g.lineWidth=12;g.strokeStyle="#3a2a5a";g.stroke();g.fillStyle="#3a2a5a";g.font="38px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";for(let i=1;i<=12;i++){const a=(rnd(i)*12|0)/12*TAU+i/12*TAU;g.fillText(String(i),128+Math.sin(i/12*TAU)*92,130-Math.cos(i/12*TAU)*92)}g.lineCap="round";g.beginPath();g.moveTo(128,128);g.lineTo(180,90);g.moveTo(128,128);g.lineTo(110,50);g.stroke()}),cm=new T.MeshBasicMaterial({map:ck,transparent:true,alphaTest:.5,side:T.DoubleSide});each(70,(i,c)=>{const p=off(i,(c%2?1:-1)*9,3),q=put(world,G("Circle",1,40),cm,...p,null,4.5);roll.push(t=>{q.rotation.set(0,K.A[i*3+1],t*(c%2?.5:-.5))})});
      hoops(80,["#ff7ad0","#fff3c8","#7ad0ff"],4.4,40);
    },
    lava(low,mx,mz){
      const lt=tex(256,256,(g,w,h)=>{g.fillStyle="#ff6a10";g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=pick(["#ffb02a","#ff8a1a","#ffe27a","#c8300a","#8a1a08"],i);g.beginPath();g.ellipse(rnd(i+1)*w,rnd(i+2)*h,8+rnd(i+3)*30,5+rnd(i+4)*14,rnd(i)*3,0,7);g.fill()}});lt.wrapS=lt.wrapT=T.RepeatWrapping;lt.repeat.set(70,70);ground(new T.MeshBasicMaterial({map:lt}),low-6,mx,mz);roll.push(t=>{lt.offset.set(Math.sin(t*.1)*.2,t*.02)});
      const X=[],N=[],E=[],S=low-6;spots(420,13,5.5,90,(x,y,z,k)=>{const h=(y-S)+4+rnd(k+3)*26,w=3+rnd(k+4)*8;X.push([x,S+h/2,z,w,h,w,pick(["#5a2c2c","#6e3630","#4a2430","#84443a"],k),rnd(k)*3]);if(rnd(k+6)>.5)N.push([x,S+h*rnd(k+7)*.6,z,w*1.02,.6,w*1.02,"#ff8a2a",rnd(k)*3])});
      many(world,G("Cylinder",.45,.6,1,6),Lam("magma",{hard:1}),X);many(world,G("Cylinder",.52,.6,1,6),Bas(1.5),N);
      const hot=F&&["#6a3a30","#4a2624"].map(c=>F.skin(new T.MeshStandardMaterial({color:c}),"magma",{size:.6})),boulder=F?geos.hot||(geos.hot=F.lump(3,9,.45,1.05)):G("Icosahedron",1,0);
      each(40,(i,c)=>{const g=grp(world);g.position.set(...at(i));g.quaternion.copy(rot(i));for(let k=0;k<7;k++){const a=k/6*Math.PI;put(g,boulder,hot?hot[k%2]:k%2?"#3a1c1c":"#54281f",Math.cos(a)*6.4,Math.sin(a)*5.6-1.4,0,[a,k,0],2+rnd(c+k)*.8)}});E3.order="XYZ";
      const pp=[];for(let i=0;i<500;i++){const p=off(rnd(i)*K.n,(rnd(i+3)-.5)*40,(rnd(i+5)-.3)*24);pp.push(...p)}const pg=new T.BufferGeometry();pg.setAttribute("position",new T.Float32BufferAttribute(pp,3));const em=new T.Points(pg,new T.PointsMaterial({color:"#ffb04a",size:.35,transparent:true,opacity:.9}));em.frustumCulled=false;world.add(em);roll.push(t=>{em.position.y=t*.8%6});
      const J=[];each(60,(i,c)=>{const p=off(i,(c%2?1:-1)*7,0),m=put(world,G("Cone",1,1,10),glow("#ffb02a"),p[0],0,p[2]);roll.push(t=>{const h=Math.max(.2,Math.sin(t*1.1+c*1.7))*9;m.scale.set(1.3,h,1.3);m.position.y=S+h/2})});
    },
    kitchen(low,mx,mz){
      ground(new T.MeshLambertMaterial({map:tex(64,64,()=>{})}),low-30,mx,mz);const fl=grid("#fff6e4","#d8b890",70,g=>{g.fillStyle="#e2574c";g.fillRect(0,0,64,64);g.fillRect(64,64,64,64)});world.children[world.children.length-1].material=new T.MeshLambertMaterial({map:fl});const S=low-30,Pt=[],Rm=[],Pl=[],Bx=[],Gr=[],Sp=[],Bw=[];
      spots(210,19,10,110,(x,y,z,k)=>{const t=rnd(k+3),base=S;if(t<.25){const r=8+rnd(k+4)*6,h=(y-base)*.8+8+rnd(k+5)*12;Pt.push([x,base+h/2,z,r,h,r,pick(["#c0392b","#4a7a8a","#3a3a44","#e0a03a"],k),0]);Rm.push([x,base+h,z,r*1.08,1,r*1.08,"#e8e4dc",0])}else if(t<.5){const n=3+rnd(k+4)*9|0;for(let j=0;j<n;j++)Pl.push([x,base+(y-base)*.6+j*1.3,z,9,1,9,j%2?"#fff":"#9adfe8",0]);Pt.push([x,base+(y-base)*.3,z,4,(y-base)*.6,4,"#b07a4a",0])}else if(t<.75){const h=(y-base)+10+rnd(k+4)*24,c=pick(["#ffcf3a","#e8343c","#2f8fe8","#5ab04a"],k+5);Bx.push([x,base+h/2,z,10,h,5,c,rnd(k)*3]);Bx.push([x,base+h*.62,z,10.2,h*.2,5.2,"#fff8ea",rnd(k)*3])}else{const h=(y-base)+20+rnd(k)*18;Sp.push([x,base+h/2,z,.9,h,.5,"#d8dce4",rnd(k)*3,.08]);Bw.push([x,base+h,z,4,5.4,1.1,"#e8ecf4",rnd(k)*3,.08])}});
      spots(380,83,3,34,(x,y,z,k)=>{const q=.5+rnd(k+1)*.9,h=y+(rnd(k+2)-.35)*24;for(let j=0;j<3;j++)Gr.push([x+rnd(k+j)*q,h+rnd(k+j+2)*q,z+rnd(k+j+4)*q,q,q,q,j?"#fff8e0":"#ffe9a0",rnd(k)*3])});
      many(world,G("Cylinder",1,.92,1,22),Lam("metal"),Pt);many(world,G("Cylinder",1,1,1,22),Lam("metal"),Rm);many(world,G("Cylinder",1,.7,1,22),Lam("paint"),Pl);many(world,G("Box",1,1,1),Lam("paint"),Bx);many(world,G("Box",1,1,1),Lam("metal"),Sp);many(world,G("Icosahedron",1,1),Lam("metal"),Bw);const pop=many(world,G("Icosahedron",1,0),Lam("paint"),Gr);roll.push(t=>{pop.position.y=Math.sin(t*1.4)*.8});
      boards([["STONE GROUND GRITS","#ffcf3a"],["HOT SAUCE","#ff5a4a"],["BIG MAMA SAID NO","#7dff8a"],["SALT","#ffffff"]],80,10,4,12);hoops(90,["#ffcf3a","#fff8ea"],4.6,30);
    },
    train(low,mx,mz){
      ground(new T.MeshLambertMaterial({color:"#26382c"}),low-3.4,mx,mz);const S=low-3.4,Tk=[],Lf=[],H=[],Rf=[],Wn=[],E=[];
      spots(520,23,4.6,45,(x,y,z,k,i)=>{const h=7+rnd(k+3)*11+(y-S);if(i%9===0){H.push([x,S+(y-S)*.6+2.4,z,8,5+(y-S)*1.2,6,"#6a4a38",rnd(k)*3]);Rf.push([x,S+(y-S)*1.2+6.2,z,7,3,6,"#4a3a44",rnd(k)*3+Math.PI/4]);Wn.push([x,S+(y-S)+2.6,z,3,1.5,6.1,"#ffce6a",rnd(k)*3]);return}Tk.push([x,S+h/2,z,.6,h,.6,"#6a5444",0,(rnd(k)-.5)*.14]);for(let j=0;j<3;j++){const q=3+rnd(k+j)*2.6;Lf.push([x+(rnd(k+j)-.5)*3,S+h+(rnd(k+j+4)-.6)*3,z+(rnd(k+j+7)-.5)*3,q,q*.8,q,pick(["#2c5a44","#3a6a4a","#284a48"],k+j),0])}if(rnd(k+8)>.86)E.push([x,y+rnd(k+4)*4,z])});
      many(world,G("Cylinder",.4,.6,1,6),Lam("wood"),Tk);many(world,G("Icosahedron",.7,0),Lam("leaf"),Lf);many(world,G("Box",1,1,1),Lam("wood"),H);many(world,G("Cone",.8,1,4),Lam("roof"),Rf);many(world,G("Box",1,1,1),Bas(true),Wn);const Ey=[];E.forEach(([x,y,z])=>{Ey.push([x-.22,y,z,.16,.24,.16,"#d8ff6a",0],[x+.22,y,z,.16,.24,.16,"#d8ff6a",0])});many(world,G("Sphere",1,8,6),Bas(),Ey);
      each(46,(i,c)=>{const p=off(i,(c%2?1:-1)*3.6,1.6);put(world,G("Box",1,1,1),"#5a4a40",p[0],p[1]-2,p[2],null,[.18,5,.18]);put(world,G("Sphere",.28,10,8),glow("#ffd98a"),...p);const h=halo(world,"#ffb84a",3.4,.5);h.position.set(...p)});
      put(skyG,G("Circle",15,40),new T.MeshBasicMaterial({color:"#c8d4e8",fog:false}),-170,150,-400).lookAt(0,0,0);boards([["CLARKSDALE","#ffd98a"],["JUKE JOINT","#ff8a5a"],["TUNICA","#ffd98a"],["MEMPHIS","#7dd8ff"]],100,6,1.6,7);
    },
    static(low,mx,mz){
      const X=[],N=[],Tv=[],PC=["#ff3ea5","#35f0ff","#ffffff"];spots(520,7,6,90,(x,y,z,k)=>{const s=2+rnd(k+3)**2*14,h=y+(rnd(k+4)-.5)*90;X.push([x,h,z,s,s,s,pick(["#160a22","#0c1420","#220a2a"],k),0]);if(rnd(k+5)>.45)N.push([x,h+s*(rnd(k+6)-.5)*.8,z,s*1.03,.22,s*1.03,pick(PC,k+7),0])});
      many(world,G("Box",1,1,1),Lam("metal"),X);const nb=many(world,G("Box",1,1,1),Bas(true),N);roll.push(t=>{nb.position.x=Math.sin(Math.floor(t*2.5)*9)*.5});
      const nz=tex(96,72,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=rnd(i)*255;d.data.set([v,v,v*1.05,255],i*4)}g.putImageData(d,0,0);g.fillStyle="#0a0412";g.beginPath();g.moveTo(16,18);g.lineTo(42,32);g.lineTo(18,36);g.moveTo(80,18);g.lineTo(54,32);g.lineTo(78,36);g.fill();g.fillRect(24,50,48,7)}),nm=new T.MeshBasicMaterial({map:nz});each(38,(i,c)=>{const q=c%2?1:-1,p=off(i,q*(6.5+rnd(c)*3),(rnd(c+4)-.4)*5),g=grp(world);g.position.set(...p);g.rotation.y=K.A[i*3+1]-q*.7;put(g,G("Box",1,1,1),"#2a2230",0,0,0,null,[4.4,3.4,1.6]);put(g,G("Plane",1,1),nm,0,0,.84,null,[3.8,2.8,1])});
      hoops(48,PC,4.4,4);
    }
  };

  if(MORE)Object.assign(PLACES,MORE.places({T,get K(){return K},get world(){return world},get sky(){return skyG},ar,film:!!F,put,many,G,grp,Lam,Bas,Cloud,spots,each,off,at,rot,hoops,boards,ground,grid,tex,pick,rnd,glow,mat,halo,roll:f=>roll.push(f)}));

  /* ---------- the room: six sheets ---------- */
  const skin=ar?null:1,sheets={};let hasCam=false,room=RD.ROOM,holes={},tv=!ar;
  const VERT="varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  const FRAG=`precision highp float;varying vec2 vUv;uniform sampler2D st,wall;uniform vec2 grid,size;uniform vec3 hot;uniform float cam,time,shade,film;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    vec4 cell(vec2 c){vec2 q=clamp(c,vec2(0.),grid-1.);return texture2D(st,(q+.5)/grid);}
    void main(){
      vec2 m=vUv*size;vec2 uv=vUv+(vec2(n(m*5.),n(m*5.+9.))-.5)*.11/size*1.4;
      vec2 g=clamp(uv,0.,.9999)*grid,c=floor(g),f=g-c;vec4 s=cell(c);
      if(s.r>.98)discard;
      vec2 e=.5-abs(f-.5);float edge=min(e.x,e.y),gone=s.r*.5;if(edge<gone)discard;
      float lit=s.r>.01?smoothstep(.09,.0,edge-gone):0.;vec2 d=vec2(f.x<.5?-1.:1.,f.y<.5?-1.:1.);
      if(cell(c+vec2(d.x,0.)).r>.5)lit=max(lit,smoothstep(.10,.0,e.x));if(cell(c+vec2(0.,d.y)).r>.5)lit=max(lit,smoothstep(.10,.0,e.y));
      float crack=smoothstep(.05,.0,abs(n(m*2.6)-.5))*s.g+smoothstep(.03,.0,abs(n(m*6.+4.)-.5))*s.g*.7;
      float a=clamp(max(lit,crack),0.,1.);
      vec4 base=cam>.5?vec4(0.):vec4(texture2D(wall,vUv).rgb*shade,1.);
      if(film>.5&&cam<.5){vec2 r=min(m,size-m);float ao=.5+.5*smoothstep(0.,.75,min(r.x,r.y)),g=n(m*38.)*.5+n(m*90.)*.5;base.rgb*=ao*(.9+g*.14)*(1.06-.16*vUv.y);base.rgb*=mix(1.,.55,smoothstep(.16,.0,edge-gone)*step(.01,s.r));}
      gl_FragColor=mix(base,vec4(hot*(1.+.25*sin(time*5.))*(film>.5?1.+1.1*lit:1.),1.),a);
      #include <colorspace_fragment>
      gl_FragColor=mix(base.a>.5?gl_FragColor:vec4(gl_FragColor.rgb*a,a),gl_FragColor,step(.999,a));
    }`;
  const PAINT={
    F(g,w,h){wallp(g,w,h);g.fillStyle="#6b4530";g.fillRect(w*.2,h*.74,w*.6,h*.12);g.fillStyle="#17131c";g.fillRect(w*.27,h*.28,w*.46,h*.42);g.fillStyle="#2b3f7a";g.fillRect(w*.285,h*.3,w*.43,h*.38);g.fillStyle="#ffd23a";g.font=h*.09+"px "+DISPLAY;g.textAlign="center";g.fillText("RIDE OUT",w/2,h*.52);frame(g,w*.1,h*.36,w*.1,h*.2,"#e8a05c");frame(g,w*.86,h*.36,w*.1,h*.2,"#7fb0d8")},
    L(g,w,h){wallp(g,w,h);g.fillStyle="#fff4e0";g.fillRect(w*.3,h*.16,w*.34,h*.5);g.fillStyle="#26407a";g.fillRect(w*.32,h*.18,w*.14,h*.46);g.fillRect(w*.48,h*.18,w*.14,h*.46);g.fillStyle="#fff";for(let i=0;i<14;i++)g.fillRect(w*(.33+rnd(i)*.28),h*(.2+rnd(i+4)*.3),3,3);g.fillStyle="#c0392b";g.fillRect(w*.24,h*.12,w*.08,h*.6);g.fillRect(w*.62,h*.12,w*.08,h*.6)},
    R(g,w,h){wallp(g,w,h);[[.14,.2,"#c86a8a"],[.4,.14,"#5ab0a0"],[.66,.22,"#e0a03a"],[.3,.5,"#8a6ac8"]].forEach(([x,y,c])=>frame(g,w*x+30,h*y+40,w*.16,h*.24,c))},
    B(g,w,h){wallp(g,w,h)},
    C(g,w,h){g.fillStyle="#f4ecdc";g.fillRect(0,0,w,h);g.fillStyle="#fff8d8";g.beginPath();g.arc(w/2,h/2,w*.07,0,7);g.fill();g.strokeStyle="#d8ccb4";g.lineWidth=16;for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;g.beginPath();g.moveTo(w/2+Math.cos(a)*w*.08,h/2+Math.sin(a)*w*.08);g.lineTo(w/2+Math.cos(a)*w*.24,h/2+Math.sin(a)*w*.24);g.stroke()}},
    D(g,w,h){for(let i=0;i<9;i++)for(let j=0;j<4;j++){g.fillStyle=["#a8703f","#9a6438","#b57c48","#8f5c33"][(i*3+j*5)%4];g.fillRect(i*w/9,(j+(i%2)*.5)*h/4-h/8,w/9-2,h/4-2)}g.fillStyle="rgba(200,60,70,.9)";g.fillRect(w*.22,h*.24,w*.56,h*.5);g.strokeStyle="#ffcf5c";g.lineWidth=10;g.strokeRect(w*.25,h*.28,w*.5,h*.42)}
  };
  function wallp(g,w,h){g.fillStyle="#7fae9a";g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.09)";for(let i=0;i<12;i+=2)g.fillRect(i*w/12,0,w/12,h);g.fillStyle="#f4ecdc";g.fillRect(0,h*.93,w,h*.07)}
  function frame(g,x,y,w,h,c){g.fillStyle="#3a2418";g.fillRect(x-w/2-8,y-h/2-8,w+16,h+16);g.fillStyle=c;g.fillRect(x-w/2,y-h/2,w,h);g.fillStyle="#2a1a14";g.beginPath();g.arc(x,y-h*.05,h*.18,0,7);g.fill();g.fillRect(x-h*.25,y+h*.14,h*.5,h*.36)}
  const blank=tex(2,2,g=>{g.fillStyle="#999";g.fillRect(0,0,2,2)});
  const painted={};const paint=s=>painted[s]||(painted[s]=tex(s==="B"?256:640,s==="B"?192:448,PAINT[s]));
  Object.keys(GRID).forEach(s=>{const [c,r]=GRID[s],data=new Uint8Array(c*r*4),st=new T.DataTexture(data,c,r);st.magFilter=st.minFilter=T.NearestFilter;
    const m=new T.Mesh(G("Plane",1,1),new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,blending:T.NoBlending,side:T.DoubleSide,uniforms:{st:{value:st},wall:{value:blank},grid:{value:new T.Vector2(c,r)},size:{value:new T.Vector2(4,2.5)},hot:{value:new T.Color("#ffd23a")},cam:{value:1},time:{value:0},shade:{value:1},film:{value:F?1:0}}}));m.renderOrder=10;m.frustumCulled=false;scene.add(m);
    /* the order the pieces go: from somewhere near the middle outward, never twice the same look */
    const ord=[];for(let i=0;i<c*r;i++){const x=(i%c+.5)/c-.5,y=(Math.floor(i/c)+.5)/r-.5;ord.push(Math.hypot(x,y)+rnd(i+s.charCodeAt(0)*13)*.35)}const rk=ord.slice().sort((a,b)=>a-b);
    sheets[s]={m,st,data,c,r,rank:ord.map(v=>rk.indexOf(v)/(c*r)),was:new Uint8Array(c*r)}});
  /* the edges of the room as the phone understands them, so a rider can check them against the real ones */
  const edges=new T.Group(),bars=[];edges.visible=false;scene.add(edges);for(let i=0;i<12;i++){const m=new T.Mesh(G("Box",1,1,1),new T.MeshBasicMaterial({color:"#ffd23a",fog:false,depthTest:false,transparent:true,opacity:.95}));m.renderOrder=40;m.frustumCulled=false;edges.add(m);bars.push(m)}
  function setRoom(R){
    room=R=R||RD.ROOM;const w=R.l+R.r,h=R.up+R.dn,x=(R.r-R.l)/2,y=(R.up-R.dn)/2,z1=R.b*.25,dp=R.d+z1,z=(z1-R.d)/2;edges.position.set(x,y,z);bars.forEach((m,i)=>{const k=i>>2,a=i&1?.5:-.5,b=i&2?.5:-.5,q=.025;m.position.set(k===0?0:a*w,k===0?a*h:k===1?0:b*h,k===2?0:b*dp);m.scale.set(k===0?w:q,k===1?h:q,k===2?dp:q)});
    const P={F:[[x,y,-R.d],[0,0,0],w,h],L:[[-R.l,y,z],[0,Math.PI/2,0],dp,h],R:[[R.r,y,z],[0,-Math.PI/2,0],dp,h],C:[[x,R.up,z],[Math.PI/2,0,0],w,dp],D:[[x,-R.dn,z],[-Math.PI/2,0,0],w,dp],B:[[x,y,z1],[0,Math.PI,0],w,h]};
    for(const s in P){const [p,r,a,b]=P[s],m=sheets[s].m;m.position.set(...p);m.rotation.set(...r);m.scale.set(a,b,1);m.material.uniforms.size.value.set(a,b);m.updateMatrixWorld()}
  }
  /* which piece covers a spot given in surface coordinates (the ones ride-sim uses) */
  function pieceAt(s,u,v){const q=sheets[s];let a=u,b=v;if(s==="L")a=1-u;else if(s==="D")b=1-v;else if(s==="C")b=v;if(s==="L")a=1-u;if(s==="R")a=u;return clamp(Math.floor(a*q.c),0,q.c-1)+clamp(Math.floor(b*q.r),0,q.r-1)*q.c}
  function camera(on){hasCam=!!on;for(const s in sheets){const u=sheets[s].m.material.uniforms;u.cam.value=on?1:0;if(!on)u.wall.value=paint(s)}}

  /* pieces of the real wall, flying off: they carry a picture of what the camera saw there */
  const shot=document.createElement("canvas");shot.width=384;shot.height=384;const shotT=new T.CanvasTexture(shot);shotT.colorSpace=T.SRGBColorSpace;let shotAt=-9,shotM=new T.Matrix4(),grab=null;
  const chips=[];for(let i=0;i<(reduce?0:44);i++){const g=new T.PlaneGeometry(1,1),m=new T.Mesh(g,new T.MeshBasicMaterial({map:shotT,side:T.DoubleSide,fog:false}));m.visible=false;m.frustumCulled=false;scene.add(m);chips.push({m,t:0})}
  function chip(s,i,t){
    const q=chips.find(c=>c.t<=0);if(!q)return;const sh=sheets[s],m=q.m,cx=((i%sh.c)+.5)/sh.c-.5,cy=(Math.floor(i/sh.c)+.5)/sh.r-.5;let seen=true;
    const uv=m.geometry.attributes.uv;[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b],k)=>{const lx=cx+a*.5/sh.c,ly=cy+b*.5/sh.r;if(!hasCam){uv.setXY(k,lx+.5,ly+.5);return}V.set(lx,ly,0).applyMatrix4(sh.m.matrixWorld);const w=V.clone().applyMatrix4(shotM);U.set(V.x,V.y,V.z).transformDirection(shotV);if(U.z>-.1)seen=false;uv.setXY(k,clamp(w.x*.5+.5,0,1),clamp(w.y*.5+.5,0,1));if(Math.abs(w.x)>1.3||Math.abs(w.y)>1.3)seen=false});uv.needsUpdate=true;
    if(hasCam&&!seen)return;m.material.map=hasCam?shotT:paint(s);m.material.needsUpdate=true;
    V.set(cx,cy,0).applyMatrix4(sh.m.matrixWorld);m.position.copy(V);m.quaternion.copy(sh.m.quaternion);m.scale.set(sh.m.scale.x/sh.c*.94,sh.m.scale.y/sh.r*.94,1);q.t=q.T=1.5+rnd(i)*.5;const d=V.clone().normalize();q.v=[d.x*(1.6+rnd(i+1)*2),d.y*(1.6+rnd(i+2)*2)+.6,d.z*1.4+rnd(i+3)*1.5];q.w=[(rnd(i+4)-.5)*7,(rnd(i+5)-.5)*7,(rnd(i+6)-.5)*5];m.visible=true;
  }
  const shotV=new T.Matrix4();
  function snapshot(t){if(!grab||t-shotAt<.7&&t>=shotAt)return;shotAt=t;const g=shot.getContext("2d");if(grab(g,shot.width,shot.height)){shotT.needsUpdate=true;shotM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);shotV.copy(cam.matrixWorldInverse)}}

  function walls(t,opt){
    const calm=opt.calm?.55:1;for(const s in holes)holes[s].length=0;
    /* whatever climbs in makes its own hole first */
    ride.foes.forEach(q=>{if(q.k!=="bug"&&q.k!=="node"||t<q.t0-1.1||t>q.t1+.6)return;const cr=ease((t-q.t0+1.1)/1),op=q.k==="node"?0:ease((t-q.t0)/.3)*(1-ease((t-q.t1+.2)/.7));(holes[q.s]=holes[q.s]||[]).push([pieceAt(q.s,q.u,q.v),op,cr])});
    let broke=0;for(const s in sheets){
      const q=sheets[s];let a=s==="B"?0:ride.gone(s,t);if(tv&&s==="F")a=Math.max(a,ease((t-4)/1.6)*(1-ease((t-ride.T+4.6)/2.6)));a=Math.min(a,s==="F"&&tv?1:calm);const next=s==="B"?0:ride.gone(s,t+1.4);
      const uf=q.m.material.uniforms;uf.time.value=reduce?0:t;uf.shade.value=ride.L.dark?.35:1;const D=q.data;
      for(let i=0;i<q.c*q.r;i++){const k=q.rank[i];let o=a>=.999?1:clamp((a*1.12-k)*9,0,1),cr=clamp((next-k)*3,0,1)*(o<.99?1:0);const H=holes[s];if(H)for(const z of H)if(z[0]===i){o=Math.max(o,z[1]);cr=Math.max(cr,z[2])}
        D[i*4]=o*255;D[i*4+1]=cr*255;D[i*4+3]=255;if(o>.05&&!q.was[i]){q.was[i]=1;if(opt.live){if(!broke++)snapshot(t);chip(s,i,t)}}else if(o<=.05)q.was[i]=0}
      q.st.needsUpdate=true;
    }
    return broke;
  }

  /* ---------- who climbs in ---------- */
  const MAG="#ff3ea5",CY="#35f0ff",eyeM=glow("#ffffff"),BLK=mat("#17101f");
  const eyes=(g,x,y,z,s)=>[-1,1].forEach(q=>put(g,G("Box",1,1,1),eyeM,q*x,y,z,[0,0,q*-.4],[s*1.5,s*.7,s*.4]));
  const BUG={
    mite(g){put(g,G("Icosahedron",.17,0),BLK);put(g,G("Icosahedron",.17,0),shell(MAG),0,0,0,null,1.16);eyes(g,.07,.07,.15,.05);const L=[];for(let i=0;i<6;i++){const a=(i<3?-1:1),z=(i%3-1)*.12;L.push(put(g,G("Box",1,1,1),glow(i%2?CY:MAG),a*.2,-.05,z,[0,0,a*.6],[.2,.025,.025]))}return t=>L.forEach((l,i)=>{l.rotation.y=Math.sin(t*14+i*2)*.5})},
    drone(g){put(g,G("Octahedron",.18,0),BLK);put(g,G("Octahedron",.18,0),shell(CY),0,0,0,null,1.18);const r=put(g,G("Torus",.27,.022,6,20),glow(MAG),0,0,0,[Math.PI/2,0,0]);put(g,G("Sphere",.07,10,8),glow("#ffffff"),0,.02,.14);put(g,G("Sphere",.035,8,6),glow("#ff2a5a"),0,.02,.205);return t=>{r.rotation.set(Math.PI/2+Math.sin(t*3)*.4,t*4,0)}},
    jelly(g){put(g,G("Sphere",.19,14,8,0,TAU,0,Math.PI/2),BLK);put(g,G("Sphere",.19,14,8,0,TAU,0,Math.PI/2),shell(CY),0,-.01,0,null,1.14);eyes(g,.07,.07,.17,.045);const L=[];for(let i=0;i<6;i++){const a=i/6*TAU;L.push(put(g,G("Cylinder",.014,.006,.3,5),glow(i%2?MAG:CY),Math.cos(a)*.11,-.15,Math.sin(a)*.11))}return t=>{const b=1+Math.sin(t*5)*.12;g.scale.set(b,1/b,b);L.forEach((l,i)=>{l.rotation.x=Math.sin(t*5+i)*.35})}},
    bat(g){put(g,G("Icosahedron",.13,0),BLK);put(g,G("Icosahedron",.13,0),shell(MAG),0,0,0,null,1.2);eyes(g,.05,.04,.12,.045);[-1,1].forEach(q=>put(g,G("Cone",.045,.12,4),BLK,q*.07,.15,0));const W=[-1,1].map(q=>{const w=grp(g);put(w,G("Cone",.16,.34,3),BLK,q*.23,0,0,[Math.PI/2,0,q*Math.PI/2],[1,1,.12]);put(w,G("Box",1,1,1),glow(CY),q*.2,.07,-.03,null,[.32,.018,.018]);return [w,q]});return t=>W.forEach(([w,q])=>{w.rotation.z=q*Math.sin(t*13)*.7})},
    ember(g){put(g,G("Icosahedron",.17,0),mat("#4a1c14"));put(g,G("Icosahedron",.17,0),shell("#ff8a2a"),0,0,0,null,1.2);eyes(g,.07,.05,.15,.05);const f=[0,1,2].map(i=>put(g,G("Cone",.07,.2,6),glow(["#ffcf3a","#ff8a2a","#ff5a1a"][i]),(i-1)*.08,.2,-.02));return t=>f.forEach((q,i)=>{q.scale.y=1+Math.sin(t*12+i*2)*.4})}
  };
  if(MORE)Object.assign(BUG,MORE.bugs({T,put,G,grp,glow,mat,shell,eyes,BLK,MAG,CY}));
  const TL=new T.TextureLoader(),catT=TL.load(window.GN_EDITION?GN_EDITION.art("avatars/sahab/leap.webp"):"avatars/sahab/leap.webp",t=>{t.colorSpace=T.SRGBColorSpace});
  const bubM=new T.MeshBasicMaterial({color:"#8fe8ff",transparent:true,opacity:.25,depthWrite:false,fog:false});
  const live={},UP={F:[0,0,1],L:[1,0,0],R:[-1,0,0],C:[0,-1,0],D:[0,1,0]};
  function body(q){
    const g=new T.Group(),b=grp(g);let run=null;
    if(q.k==="spark"){put(b,G("Octahedron",.24,0),glow("#ffd23a"));put(b,G("Octahedron",.24,0),shell("#fff8d8"),0,0,0,null,1.15);halo(b,"#ffcf3a",1.3,.55);run=t=>{b.rotation.y=t*3}}
    else if(q.k==="cat"){const s=new T.Sprite(new T.SpriteMaterial({map:catT,transparent:true,fog:false}));s.scale.set(.62,.62,1);s.renderOrder=21;b.add(s);const m=put(b,G("Sphere",.42,20,14),bubM);m.renderOrder=22;run=t=>{s.material.rotation=Math.sin(t*1.7)*.35}}
    else if(q.k==="node"){const c=put(b,G("Icosahedron",.17,1),glow("#ffffff")),r=[0,1,2].map(i=>put(b,G("Torus",.24+i*.1,.022,6,28),glow(i%2?CY:MAG)));const h=halo(b,MAG,1.5,.6);h.renderOrder=20;run=(t,a)=>{r.forEach((m,i)=>{m.scale.setScalar(1+.18*Math.sin(t*4-i*.9));m.rotation.z=t*(i%2?1.2:-1.2)});c.scale.setScalar(.9+.12*Math.sin(t*6))};b.scale.setScalar(.62)}
    else{run=BUG[ride.L.bug](b);if(ride.L.dark){const h=halo(b,MAG,.55,.3);h.renderOrder=20}if(q.k==="fly")b.scale.setScalar(1.35)}
    scene.add(g);return live[q.id]={g,b,run,q,hit:0};
  }
  const drop=id=>{const o=live[id];if(o){scene.remove(o.g);o.g.traverse(m=>{if(m.isSprite)m.material.dispose()});delete live[id]}};
  function foes(t,dead,dt){
    ride.foes.forEach(q=>{const on=RD.alive(q,t)&&dead[q.id]==null;if(!on){if(live[q.id])drop(q.id);return}
      const o=live[q.id]||body(q),p=RD.where(q,t,room),a=t-q.t0,grow=ease(a/.45);o.g.position.set(...p);
      if(q.k==="cat"||q.k==="spark")o.g.quaternion.identity();else{/* feet on the surface, face to the rider */V.set(-p[0],-p[1],-p[2]).normalize();const u=q.k==="bug"&&t<q.t1-RD.LEAP?UP[q.s]:[0,1,0];U.set(...u);if(Math.abs(U.dot(V))>.96){Q.setFromUnitVectors(B.set(0,0,1),V);o.g.quaternion.copy(Q)}else{B.crossVectors(U,V).normalize();const f=B.clone().cross(U).normalize();if(q.k==="node"||q.k==="fly"){const u2=V.clone().cross(B).normalize();M4.makeBasis(B,u2,V)}else M4.makeBasis(B,U,f);o.g.quaternion.setFromRotationMatrix(M4)}}
      o.hit=Math.max(0,o.hit-dt*5);const angry=q.k==="bug"||q.k==="fly"?clamp((t-q.t1+2)/1.2,0,1):0;o.g.scale.setScalar(Math.max(.01,grow)*(1+o.hit*.35+(angry?Math.sin(t*16)*.08*angry:0)));if(o.run)o.run(t+q.w,a)});
  }
  /* the Static, when it finally shows its face outside the front wall */
  const boss=new T.Group();boss.visible=false;scene.add(boss);const bits=[];for(let i=0;i<46;i++){const m=put(boss,G("Box",1,1,1),i%3?BLK:glow(i%2?MAG:CY),(rnd(i)-.5)*13,(rnd(i+3)-.5)*9,(rnd(i+6)-.5)*2-1.5,null,i%3?1.6+rnd(i+9)*2.6:[2+rnd(i)*3,.14,.4]);bits.push([m,m.position.x])}
  const eL=[-1,1].map(q=>put(boss,G("Box",1,1,1),glow("#ffffff"),q*2.3,1.2,1.4,[0,0,q*-.36],[2.7,1.1,.3])),pu=[-1,1].map(q=>put(boss,G("Box",1,1,1),glow("#ff2a5a"),q*2.1,1.1,1.7,null,[.6,.8,.2])),mo=[];for(let i=0;i<7;i++)mo.push(put(boss,G("Box",1,1,1),glow("#ffffff"),(i-3)*.85,-2,1.4,null,[.7,.7,.3]));
  function face(t,state){
    const a=ride.boss[0],b=ride.boss[1],on=t>a-1&&t<b+3;boss.visible=on;if(!on)return;const k=ease((t-a+1)/2.5),out=ease((t-b)/2.2),beat=state===1;boss.position.set(Math.sin(t*.7)*1.6,1+Math.sin(t*1.1)*.5-out*(beat?14:0),-mix(60,15,k)-out*(beat?10:-5));boss.scale.setScalar(1+(beat?-.7*out:0));boss.rotation.z=beat?out*2:Math.sin(t*.9)*.08;
    const j=Math.floor(t*3);bits.forEach(([m,x],i)=>{m.position.x=x+(rnd(i+j)>.86&&!reduce?(rnd(i+j+2)-.5)*2:0)});mo.forEach((m,i)=>{m.scale.y=.35+Math.abs(Math.sin(t*6+i*1.4))*(beat?.2:1.3)});pu.forEach((m,i)=>{m.position.x=(i?1:-1)*2.2+Math.sin(t*1.3)*.5})
  }

  /* ---------- sparks and beams ---------- */
  const PN=220,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pl=[];const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pp,3));pg.setAttribute("color",new T.BufferAttribute(pc,3));for(let i=0;i<PN;i++)pp[i*3+1]=-999;const pm=new T.Points(pg,new T.PointsMaterial({size:.06,vertexColors:true,transparent:true,map:flare,depthWrite:false,fog:false}));pm.renderOrder=30;pm.frustumCulled=false;scene.add(pm);
  function burst(p,cols,n,v){if(reduce)n=Math.ceil(n/4);for(let i=0;i<n;i++){const k=pl.length<PN?pl.length:Math.floor(Math.random()*PN);pl[k]={x:p[0],y:p[1],z:p[2],a:(Math.random()-.5)*v,b:Math.random()*v*.7,c:(Math.random()-.5)*v,t:.35+Math.random()*.45,q:cols[i%cols.length]}}}
  const beams=[];for(let i=0;i<8;i++){const m=new T.Mesh(G("Cylinder",1,.35,1,6,1,true),new T.MeshBasicMaterial({color:"#fff",transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}));m.renderOrder=31;m.visible=false;m.frustumCulled=false;scene.add(m);beams.push({m,t:0})}
  function beam(p,color,from){const b=beams.reduce((a,q)=>q.t<a.t?q:a);b.t=.16;const f=from?V.set(...from):V.set(0,-.3,-.35).applyQuaternion(cam.quaternion),d=U.set(...p).sub(f),l=d.length();b.m.position.copy(f).addScaledVector(d,.5);b.m.quaternion.setFromUnitVectors(B.set(0,1,0),d.normalize());b.m.scale.set(.012*Math.max(1,l*.5),l,.012*Math.max(1,l*.5));b.m.material.color.set(color);b.m.visible=true}

  /* ---------- the picture ---------- */
  let W=0,Hh=0,slow=0;const eye={position:new T.Vector3()};
  /* v: {dt, quat or null, fov, dead, calm, live, boss} */
  function draw(t,v){
    const t0=performance.now(),w=box.clientWidth,h=box.clientHeight;if(!w||!h||!ride)return;if(w!==W||h!==Hh){W=w;Hh=h;G3.setSize(w,h,false)}
    const s=ride.pose(t);E3.set(s[3],s[4],s[5]*(v.calm?.35:1),"YXZ");Q2.setFromEuler(E3);E3.order="XYZ";U.set(s[0],s[1],s[2]);M4.compose(U,Q2,ONE);world.matrix.copy(M4).invert();world.matrixWorldNeedsUpdate=true;skyG.quaternion.copy(Q2).invert();
    V.set(...LOOK[ride.L.sky].sun[2]);if(orb&&F)V.normalize().multiplyScalar(1.5).add(B.copy(orb).normalize());
    if(shades){/* worked out where the world stands still, then carried into the room, so the edges don't crawl */U.set(0,0,-34).applyQuaternion(Q2).add(B.set(s[0],s[1],s[2]));shade.at(U,V.clone(),78);sun.position.applyMatrix4(world.matrix);sun.target.position.applyMatrix4(world.matrix);sun.shadow.camera.up.set(0,1,0).applyQuaternion(skyG.quaternion);sun.target.updateMatrixWorld()}else{V.applyQuaternion(skyG.quaternion);sun.position.copy(V);sun.target.position.set(0,0,0)}
    if(F){F.time.value=reduce?0:t;const lv=L3?L3.level():0;F.fine.value=lv<3?1:0;eye.position.set(s[0],s[1],s[2]);fields.forEach(f=>f.see(eye,scene.fog.far,[1,.8,.55,.35][lv]));if(shades&&lv>1){shades=sun.castShadow=false}
      if(orb){V.copy(orb).applyQuaternion(skyG.quaternion).applyMatrix4(cam.matrixWorldInverse);const f=V.z<0?ease(-V.z/V.length()*1.6-.5):0;V.applyMatrix4(cam.projectionMatrix);L3.film({t,sun:[V.x*.5+.5,V.y*.5+.5],shaft:f*.6})}else L3.film({t})}
hemi.position.set(0,1,0).applyQuaternion(skyG.quaternion);
    if(v.quat)cam.quaternion.copy(v.quat);else cam.quaternion.identity();cam.fov=v.fov||64;cam.aspect=w/h;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    if(tv&&!v.quat&&!reduce){const k=Math.min(1,s[6]/20);cam.rotateX(Math.sin(t*9)*.0025*k);cam.fov+=k*4;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
    if(ride.L.dark){lamp.intensity=230;lamp.position.set(0,0,0);V.set(tv&&!v.quat?Math.sin(t*.7)*.45:0,tv&&!v.quat?Math.sin(t*.45)*.12:0,-1).applyQuaternion(cam.quaternion);lamp.target.position.copy(V.multiplyScalar(10))}else lamp.intensity=0;
    if(!reduce||t<1)roll.forEach(f=>f(t));const broke=walls(t,v);foes(t,v.dead||{},v.dt);face(t,v.boss||0);
    chips.forEach(q=>{if(q.t<=0)return;q.t-=v.dt;if(q.t<=0){q.m.visible=false;return}const p=q.m.position;p.x+=q.v[0]*v.dt;p.y+=q.v[1]*v.dt;p.z+=(q.v[2]+s[6]*.12*(q.T-q.t))*v.dt;q.v[1]-=1.6*v.dt;q.m.rotation.x+=q.w[0]*v.dt;q.m.rotation.y+=q.w[1]*v.dt;q.m.rotation.z+=q.w[2]*v.dt;if(q.t<.4)q.m.scale.multiplyScalar(1-v.dt*4)});
    for(let i=0;i<PN;i++){const p=pl[i];if(!p||p.t<=0){pp[i*3+1]=-999;continue}p.t-=v.dt;p.b-=3*v.dt;p.x+=p.a*v.dt;p.y+=p.b*v.dt;p.z+=p.c*v.dt;pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;C.set(p.q);pc[i*3]=C.r;pc[i*3+1]=C.g;pc[i*3+2]=C.b}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
    beams.forEach(b=>{if(b.t<=0)return;b.t-=v.dt;b.m.material.opacity=Math.max(0,b.t/.16);if(b.t<=0)b.m.visible=false});
    if(L3)L3.render(scene,cam);else G3.render(scene,cam);
    if(performance.now()-t0>26){if(++slow>40&&L3&&L3.level()<3){L3.step();slow=0}else if(slow>40&&ratio>.7){ratio=Math.max(.7,ratio*.8);G3.setPixelRatio(ratio);W=0;slow=0}}else slow=Math.max(0,slow-1);
    return broke;
  }
  function start(r,R,opt){opt=opt||{};Object.keys(live).forEach(drop);build(r);setRoom(R);camera(opt.cam);grab=opt.grab||null;shotAt=-9;const c=LOOK[r.L.sky].glow;for(const s in sheets){sheets[s].m.material.uniforms.hot.value.set(c);sheets[s].was.fill(0)}chips.forEach(q=>{q.t=0;q.m.visible=false});pl.length=0;W=0}
  const project=p=>{V.set(...p).project(cam);return {x:(V.x+1)/2,y:(1-V.y)/2,in:V.z<1&&Math.abs(V.x)<1&&Math.abs(V.y)<1}};
  return {el:box,canvas:G3.domElement,start,setRoom,guide(on){edges.visible=!!on},draw,burst,beam,project,hit(id){if(live[id])live[id].hit=1},room:()=>room,THREE:T,cam,info:()=>Object.assign({ratio},G3.info.render)};
}
return {load,LOOK};
})();
