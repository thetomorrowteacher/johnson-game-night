/* Run It Back on the TV: a 3D side view of the Ring Yard, drawn from the state that games/run-sim.js keeps.
   Everything but the people is built from simple shapes in code. The family are Dot's drawings, who walk on Dot's walk frames, then run, jump, fall, dash and land in Dot's action poses; guests are cut at the hip so their legs can run.
   three.js loads only when a TV opens the game; phones never load it. */
window.GN_RUN3D=(function(){
"use strict";
let T=null,V=null,loading=null;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function load(){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return V=make()}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;

function make(){
  const box=document.createElement("div");box.className="rpg-3d rb-view";const tags=document.createElement("div");tags.className="rpg-labels";
  const R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});let ratio=Math.min(1.5,window.devicePixelRatio||1);R.setPixelRatio(ratio);R.domElement.setAttribute("aria-hidden","true");box.append(R.domElement,tags);
  const scene=new T.Scene();scene.background=new T.Color("#0b0722");scene.fog=new T.Fog("#1a1040",34,120);
  const cam=new T.PerspectiveCamera(40,16/9,.1,400);
  scene.add(new T.HemisphereLight(0xcfd8ff,0x3a2350,1.5));const sun=new T.DirectionalLight(0xffe2b0,2.4);sun.position.set(-6,14,10);scene.add(sun);
  const mats={},geos={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,flatShading:true})),glow=c=>mats["g"+c]||(mats["g"+c]=new T.MeshBasicMaterial({color:c,fog:false}));
  const G=(t,...a)=>geos[t+a]||(geos[t+a]=new T[t+"Geometry"](...a)),grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);p.add(q);return q};
  const cube=(p,w,h,d,m,x,y,z,r)=>put(p,G("Box",1,1,1),m,x,y,z,r,[w,h,d]);
  const canvasTex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const M4=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),V3=(x,y,z)=>new T.Vector3(x,y,z),C=new T.Color();
  /* hundreds of plain boxes drawn in one go */
  function boxes(parent,list,material){const m=new T.InstancedMesh(G("Box",1,1,1),material,list.length);list.forEach(([x,y,z,w,h,d,c,rz,ry],i)=>{M4.compose(V3(x,y,z),Q.setFromEuler(E3.set(0,ry||0,rz||0)),V3(w,h,d));m.setMatrixAt(i,M4);m.setColorAt(i,C.set(c))});m.frustumCulled=false;parent.add(m);return m}

  /* ---------- the sky: Saturn, its rings, and the ice they are made of ---------- */
  const sky=grp(scene);
  (function(){
    const bands=canvasTex(32,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[["#8a5a3a",0],["#d9a868",.14],["#f3d59a",.27],["#c98c54",.36],["#ffe6b4",.46],["#e8b878",.55],["#fbe0a8",.64],["#b87a4c",.76],["#e0b078",.88],["#7a4a34",1]].forEach(([c,k])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,w,h)});
    const s=new T.Mesh(new T.SphereGeometry(34,48,32),new T.MeshLambertMaterial({map:bands,fog:false,emissive:"#4a2c50",emissiveIntensity:.5}));const p=grp(sky,30,24,-150);p.rotation.set(.32,0,-.32);p.add(s);
    const ringT=canvasTex(512,4,(g,w,h)=>{for(let x=0;x<w;x++){const k=x/w,gap=k>.62&&k<.67?0:1;g.fillStyle=`rgba(${230+rnd(x)*25|0},${200+rnd(x+9)*35|0},${160+rnd(x+3)*50|0},${gap*(.35+.55*rnd(Math.floor(x/5)))*Math.min(1,k*8)*Math.min(1,(1-k)*8)})`;g.fillRect(x,0,1,h)}});
    const rg=new T.RingGeometry(42,82,96,1),uv=rg.attributes.uv,ps=rg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.hypot(ps.getX(i),ps.getY(i))-42)/40,.5);
    const r=new T.Mesh(rg,new T.MeshBasicMaterial({map:ringT,transparent:true,side:T.DoubleSide,fog:false,depthWrite:false}));r.rotation.x=-Math.PI/2+.05;p.add(r);
    const pts=[];for(let i=0;i<700;i++)pts.push((rnd(i)-.5)*420,(rnd(i+800)-.3)*200,-190-rnd(i+99)*40);const sg=new T.BufferGeometry();sg.setAttribute("position",new T.Float32BufferAttribute(pts,3));sky.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.8,sizeAttenuation:false,fog:false})));
  })();
  const world=grp(scene);
  function text(s,w,h,color,bg){return new T.MeshBasicMaterial({map:canvasTex(512,Math.round(512*h/w),(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}let f=H*.7;const face='"Bowlby One","Arial Black",sans-serif';g.font=f+"px "+face;const m=g.measureText(s).width;if(m>W*.9){f*=W*.9/m;g.font=f+"px "+face}g.textAlign="center";g.textBaseline="middle";g.shadowColor=color;g.shadowBlur=18;g.fillStyle=color;g.fillText(s,W/2,H*.54)}),transparent:true,fog:false})}
  const plane=(p,w,h,m,x,y,z)=>put(p,G("Plane",1,1),m,x,y,z,null,[w,h,1]);

  function build(L){
    const B=[],N=[];const b=(...a)=>B.push(a),n=(...a)=>N.push(a);
    const deck=(x,w,y,c,d=4)=>{b(x+w/2,y-.2,0,w,.4,d,c);n(x+w/2,y-.13,d/2+.02,w,.1,.05,"#43e0ff")};
    L.solids.forEach((s,si)=>{
      const cx=s.x+s.w/2;
      if(s.k==="ground"||s.k==="wall"){
        deck(s.x,s.w,s.y,"#6d7aa6");
        const cols=Math.ceil(s.w/2.2),depth=s.k==="wall"?s.h:5;
        for(let i=0;i<cols;i++)for(let j=0;j*1.7<depth;j++){const k=si*91+i*13+j*7,edge=Math.min(i,cols-1-i),fall=j*1.7-.9;if(s.k==="ground"&&edge<fall/1.7-rnd(k)*1.4)continue;b(s.x+(i+.5)*s.w/cols,s.y-1.2-j*1.7,-.2+rnd(k)*.5,s.w/cols*1.02,1.75,3.2+rnd(k+1)*.7,["#8fa2cc","#7386b8","#a9bbe0","#5f6fa0"][Math.floor(rnd(k+2)*4)],0,0)}
        for(let i=0;i<s.w/3.4;i++){const k=si*31+i*17,x=s.x+1+rnd(k)*(s.w-2),h=.5+rnd(k+1)*1.5;b(x,s.y+h/2,-1.500-rnd(k+4)*.3,.6+rnd(k+2)*1.2,h,.7,["#7a4a6a","#4a4f7a","#8a5a3a","#3f6a78"][Math.floor(rnd(k+3)*4)],(rnd(k+5)-.5)*.3,rnd(k)*.6);if(rnd(k+6)>.55)n(x,s.y+h*.6,-1.1,.22,.12,.05,["#ff5aa8","#ffd23a","#7dff8a"][Math.floor(rnd(k+7)*3)])}
      }else if(s.k==="crate"){b(cx,s.y-s.h/2,0,s.w,s.h,3,"#a8643a");n(cx,s.y-.12,1.520,s.w,.1,.05,"#ffd23a");for(let i=0;i<3;i++)b(s.x+.5+i*(s.w-1)/2,s.y-s.h/2,1.52,.16,s.h,.1,"#5e3420")}
      else if(s.k==="belt"){b(cx,s.y-.25,0,s.w,.5,3.4,"#2c2848");b(cx,s.y-1.6,-.3,s.w-.8,2,2.6,"#7a3f52");b(cx,s.y-1.6,1.020,s.w-1.4,.5,.06,"#c98c54");n(cx,s.y-.42,1.720,s.w,.08,.05,"#ff8a3a");for(let i=0;i<3;i++)b(s.x+1.2+i*(s.w-2.400)/2,s.y-2.9,0,1,1,2.8,"#1c1830",.78)}
    });
    L.thin.forEach(s=>{b(s.x+s.w/2,s.y-.14,0,s.w,.28,2.600,"#8a93c8");n(s.x+s.w/2,s.y-.1,1.320,s.w,.09,.05,"#ff7ad0");b(s.x+s.w/2,s.y-.5,0,s.w*.4,.5,1,"#4a4f7a")});
    /* yard machinery behind the path */
    for(let i=0;i<19;i++){const x=-14+i*15.4+rnd(i)*5,z=-9-rnd(i+40)*9,h=9+rnd(i+7)*8,c=["#3a2f5e","#2f3a66","#4a2f56"][i%3];b(x,h/2-7,z,1.200,h+6,1.200,c);const w=8+rnd(i+3)*5;b(x+w/2-2,h-4,z,w,.9,1,c);b(x+w-3,h-6.600,z,.12,4.500,.12,"#141026");b(x+w-3,h-9.500,z,2.200,1.600,1.800,["#8a5a3a","#5a6a9a","#7a3f52"][i%3],.2);n(x,h-3.300,z+.5,.5,.3,.4,i%2?"#ff4a5a":"#ffd23a")}
    for(let i=0;i<40;i++){const k=i*3.3,x=-20+rnd(k)*300,z=-6-rnd(k+1)*7,w=2+rnd(k+2)*4,h=1.500+rnd(k+3)*3.500;b(x,-5+rnd(k+4)*3,z,w,h,w*.8,["#4a4f7a","#5b3f66","#3f5a78","#6e4a44"][i%4],(rnd(k+5)-.5)*.8,rnd(k)*2)}
    boxes(world,B,new T.MeshLambertMaterial({flatShading:true}));boxes(world,N,new T.MeshBasicMaterial({fog:false}));
    const ice=new T.InstancedMesh(G("Icosahedron",1,0),new T.MeshLambertMaterial({flatShading:true,color:0xffffff}),260);for(let i=0;i<260;i++){const s=.4+rnd(i+5)**3*4.500;M4.compose(V3(-30+rnd(i)*330,-16+rnd(i+300)*34-(rnd(i+2)>.5?4:0),-18-rnd(i+600)*52),Q.setFromEuler(E3.set(rnd(i)*6,rnd(i+1)*6,0)),V3(s,s*.75,s));ice.setMatrixAt(i,M4);ice.setColorAt(i,C.set(["#c9d8ff","#9fb2e8","#e8dcff","#b8a8d8"][i%4]))}ice.frustumCulled=false;world.add(ice);
    [["RUN IT BACK",8,5.6,-3,8,1.300,"#ffd23a"],["JUMP!",17.300,4.300,-2.500,3,.9,"#7dff8a"],["SAHAB'S GOT YOU",73.500,8.600,-3,6.500,1.100,"#5df0ff"],["HOLD ON",117,4.800,-3,4,1,"#ff7ad0"],["MIND THE SPIN",172.700,9.400,-3,5.500,1,"#ff5a5a"],["SCRAP DADDY'S",237,5.200,-3,7,1.300,"#ff5a5a"]].forEach(([s,x,y,z,w,h,c])=>{plane(world,w,h,text(s,w,h,c,"rgba(12,6,34,.86)"),x,y,z)});
    L.gates.slice(1).forEach(x=>{const s=L.solids.find(q=>x>=q.x&&x<=q.x+q.w),y=s?s.y:0;[-1.700,1.700].forEach(z=>cube(world,.35,4.400,.35,"#2c2848",x,y+2.200,z));cube(world,.4,.4,3.800,"#2c2848",x,y+4.400,0);gates.push([x,[-1.700,1.700].map(z=>cube(world,.2,3.900,.12,new T.MeshBasicMaterial({color:"#ff4a5a",fog:false}),x,y+2.100,z+(z<0?.2:-.2)))])});
  }
  const gates=[];

  /* ---------- people ---------- */
  const AV=window.GN_AV,pics={};
  const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  /* guests are drawn as busts, so they get a jumpsuit in their own colour underneath */
  async function guest(a,m){
    const s=AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="464" height="496" '),i=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s));
    const c=document.createElement("canvas");c.width=300;c.height=470;const g=c.getContext("2d"),INK="#15130e";g.lineWidth=8;g.strokeStyle=INK;g.lineJoin="round";
    [[92,-1],[158,1]].forEach(([x])=>{g.fillStyle=a.c;g.beginPath();g.roundRect(x,318,50,112,10);g.fill();g.stroke();g.fillStyle="#2a2440";g.beginPath();g.roundRect(x-8,418,66,38,14);g.fill();g.stroke();g.fillStyle="#43e0ff";g.fillRect(x+2,440,46,6)});
    g.fillStyle=a.c;g.beginPath();g.roundRect(84,240,132,100,22);g.fill();g.stroke();g.fillStyle="rgba(0,0,0,.35)";g.fillRect(88,314,124,12);g.drawImage(i,0,0,300,321);return c;
  }
  function pic(av,m){
    const k=av+m;if(pics[k])return pics[k];const p=pics[k]={tex:null,asp:.5,cut:.5};
    (async()=>{let i;if(AV.isFamily(av)||av==="sahab")i=await img(AV.src(av,m,true));else i=await guest(AV.LIST.find(a=>a.id===av)||AV.LIST[5],m);
      const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height;p.asp=w/h;p.tex=new T.Texture(i);p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=4;p.tex.needsUpdate=true;
      if(m==="idle"){const c=document.createElement("canvas");c.width=60;c.height=100;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0,60,100);const d=g.getImageData(0,70,60,20).data;let best=1e9;for(let x=20;x<40;x++){let a=0;for(let y=0;y<20;y++)a+=d[(y*60+x)*4+3];a+=Math.abs(x-30)*30;if(a<best){best=a;p.cut=(x+.5)/60}}}
      p.ok=1})().catch(()=>{});return p;
  }
  const quad=(u0,v0,u1,v1,px)=>{const g=new T.PlaneGeometry(1,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++){const a=u.getX(i),b=u.getY(i);u.setXY(i,mix(u0,u1,a),mix(v0,v1,b));p.setXYZ(i,mix(u0,u1,a)-px,mix(v0,v1,b),0)}return g};
  const flat=()=>new T.MeshBasicMaterial({transparent:true,alphaTest:.25,side:T.DoubleSide,fog:false});
  const shade=new T.MeshBasicMaterial({map:canvasTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,"rgba(0,0,0,.6)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
  const bubT=canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,30,64,64,62);q.addColorStop(0,"rgba(160,230,255,.06)");q.addColorStop(.82,"rgba(140,220,255,.28)");q.addColorStop(.95,"rgba(230,250,255,.95)");q.addColorStop(1,"rgba(230,250,255,0)");g.fillStyle=q;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle="rgba(255,255,255,.8)";g.beginPath();g.ellipse(42,36,12,7,-.7,0,7);g.fill()});
  const HIP=.37;let men={};
  function man(p,info,i){
    const g=grp(actors),lean=grp(g),m=flat(),full=put(lean,new T.PlaneGeometry(1,1),flat(),0,.5,0),doll=grp(lean);
    const bub=plane(g,2.700,2.700,new T.MeshBasicMaterial({map:bubT,transparent:true,depthWrite:false,fog:false}),0,.95,.15),sh=plane(g,5.600,5.600,new T.MeshBasicMaterial({map:bubT,color:"#ff9a8a",transparent:true,depthWrite:false,fog:false}),0,.8,.2);
    const dot=put(actors,G("Plane",1,1),shade,0,0,0,[-Math.PI/2,0,0],[1.300,1,1]);dot.scale.set(1.300,.9,1);
    const tag=document.createElement("div");tag.className="rb-tag";tag.style.setProperty("--c",info.color);tag.textContent=info.name;tags.append(tag);
    return {g,lean,m,full,doll,bub,sh,dot,tag,info,z:(i%4)*.12-.1,sq:0,mood:"",last:null};
  }
  function dress(q){const p=pic(q.info.av,"idle");if(!p.ok||q.dressed)return;q.dressed=1;q.m.map=p.tex;q.m.needsUpdate=true;const c=p.cut,wide=g=>g.scale(p.asp,1,1);q.torso=new T.Mesh(wide(quad(0,HIP-.03,1,1,.5)),q.m);q.legs=[[0,c],[c,1]].map(([a,b])=>{const h=grp(q.doll,((a+b)/2-.5)*p.asp,HIP,-.01);const l=new T.Mesh(wide(quad(a,0,b,HIP,(a+b)/2)),q.m);l.position.y=-HIP;h.add(l);return h});q.doll.add(q.torso);q.asp=p.asp}
  const actors=grp(scene),H=1.95;
  /* Dot's walk is six frames side by side. Each plane shows one of them, or the whole picture when f is null. */
  const TALL={ennis:.9,coral:.76,eden:1,essence:.8},UP={eden:"win"},FALL={ennis:.92,coral:.98,eden:1.050,essence:.93},LEFT={ennis:1,eden:1};  /* Eden goes up with the ball under one arm and comes down with it overhead */
  function frame(mesh,f){if(mesh.f===f)return;mesh.f=f;const u=mesh.geometry.attributes.uv,a=f==null?0:f/6,b=f==null?1:(f+1)/6;u.setX(0,a);u.setX(1,b);u.setX(2,a);u.setX(3,b);u.needsUpdate=true}
  function pose(q,p,S,dt,ground){
    const t=S.t,st=p.st;q.g.visible=q.dot.visible=st!=="bench";q.tag.hidden=st==="bench";if(st==="bench")return;dress(q);
    const run=st==="on"&&p.on&&Math.abs(p.vx)>.8,air=st==="on"&&!p.on;q.fly=air?(q.fly||0)+dt:0;const fly=q.fly>.05||air&&Math.abs(p.vy)>3,fam=q.info.fam;
    /* up while rising, down from the top of the jump on, and straight down when somebody runs off an edge */
    if(!air)q.down=0;else if(p.vy<-.6)q.down=1;else if(p.vy>.6)q.down=0;
    const fast=fam&&run&&Math.abs(p.vx)>5.2,dash=fam&&st==="on"&&p.smash>0&&!p.slam;
    const mood=st==="bub"?"shock":dash?"run":p.cd>0&&p.cd0-p.cd<.32?(q.info.fam?"surge":"power"):S.won?"win":p.slam&&air&&fam?"land":fly&&fam?q.down?"fall":UP[q.info.av]||"leap":!run&&q.sq>.45&&fam?"land":fast?"run":run&&fam?"walk":"";
    const pc=mood&&pic(q.info.av,mood),useFull=!!(pc&&pc.ok);q.full.visible=useFull;q.doll.visible=!useFull;
    if(useFull){if(q.mood!==mood){q.mood=mood;q.full.material.map=pc.tex;q.full.material.needsUpdate=true}const w=mood==="walk",h=H*(mood==="leap"?TALL[q.info.av]||1:mood==="fall"?FALL[q.info.av]||1:mood==="land"?.74:mood==="run"?.96:1);frame(q.full,w?Math.floor(p.run*2.2)%6:null);q.full.scale.set(h*pc.asp/(w?6:1)*(fam?1:.98)*(mood==="run"&&LEFT[q.info.av]?-1:1),h,1);q.full.position.y=h/2}
    q.doll.scale.setScalar(H);
    if(q.legs){const s=Math.sin(p.run*2.300)*(run?.62:0);const k=air?.35:0;q.legs[0].rotation.z=s+k;q.legs[1].rotation.z=-s-k*.4}
    if(q.wasOn===false&&p.on)q.sq=1;q.wasOn=!!p.on;q.sq=Math.max(0,q.sq-dt*6);
    const bob=mood==="run"&&!dash?Math.abs(Math.sin(p.run*1.6))*.2:run&&!useFull?Math.abs(Math.sin(p.run*2.300))*.1:0,sq=q.sq*.16-(air?clamp(p.vy*.006,-.08,.08):0);
    q.lean.scale.set(p.face*(1+sq),1-sq,1);q.lean.position.y=bob;q.lean.rotation.z=st==="bub"?Math.sin(t*2+q.z*9)*.35:p.slam?0:fly&&fam?p.face*clamp(p.vy*.017,-.2,.2):dash?-p.face*.42:-p.vx*.018+(mood==="run"?Math.sin(p.run*3.2)*.06:0);
    q.g.position.set(p.x,p.y,q.z);q.lean.visible=!(p.inv>0&&st==="on"&&Math.floor(t*14)%3===0);
    q.bub.visible=st==="bub";q.sh.visible=p.shield>0;if(p.shield>0){const k=1+Math.sin(t*10)*.03;q.sh.scale.set(5.600*k,5.600*k,1)}
    const gy=ground(p.x,p.y);q.dot.visible=gy!=null&&st==="on";if(gy!=null){q.dot.position.set(p.x,gy+.03,q.z);const k=clamp(1-(p.y-gy)*.13,.35,1);q.dot.scale.set(1.300*k,.9*k,1)}
  }

  /* ---------- Sahab ---------- */
  const cat=grp(scene),catP=put(cat,new T.PlaneGeometry(1,1),flat(),0,0,.1),coil=grp(cat);for(let i=0;i<4;i++)put(coil,G("Torus",.55,.07,6,16),"#c9d0e8",0,.12+i*.15,0,[Math.PI/2,0,0]);put(coil,G("Cylinder",.75,.75,.12,16),glow("#43e0ff"),0,.72,0);
  const deckG=grp(scene);cube(deckG,1,.22,2.600,"#2a2348",0,-.14,0);cube(deckG,1,.08,.06,glow("#43e0ff"),0,-.1,1.320);cube(deckG,1,.08,.06,glow("#c06aff"),0,-.24,1.320);
  const zz=plane(cat,1.400,.7,text("Z z z",2,1,"#ffffff"),.7,1.500,.1);
  function drawCat(S){
    const c=S.cat,pad=c.mode==="pad"&&c.set&&!c.nap,moving=Math.abs(c.x-(cat.lx||0))>.004;cat.lx=c.x;const rise=c.y-(cat.ly??c.y),jump=!c.deck&&Math.abs(rise)>.05&&Math.abs(rise)<1.5;cat.ly=c.y;
    const p=pic("sahab",c.nap&&c.set?"nap":c.mode==="board"&&c.go?"dash":jump?rise>0?"hop":"leap":moving?(S.on().some(p=>Math.abs(p.vx)>5.2)&&c.mode==="follow"?"dash":"walk"):c.spring>0?"win":"idle"),h=c.nap&&c.set?.75:1.150;
    if(p.ok&&catP.material.map!==p.tex){catP.material.map=p.tex;catP.material.needsUpdate=true}
    const w=p.ok&&p===pic("sahab","walk");frame(catP,w?Math.floor(Math.abs(c.x)*2.2)%6:null);
    coil.visible=pad;coil.scale.y=pad?(c.spring>0?1.900:1+Math.sin(S.t*6)*.05):1;zz.visible=!!(c.nap&&c.set);zz.position.y=1.300+Math.sin(S.t*2)*.12;
    const lift=pad?.76*coil.scale.y:0;const d=p===pic("sahab","dash");catP.scale.set(h*p.asp/(w?6:1)*((c.face<0)!==d?-1:1),h,1);catP.position.set(0,h/2+lift+(d&&!c.deck?Math.abs(Math.sin(c.x*1.6))*.18:0),c.deck?-.9:.12);cat.position.set(c.x+(c.deck?c.deck.w*.36:0),c.y,.1);
    deckG.visible=!!c.deck;if(c.deck){deckG.position.set(c.x,c.y,0);deckG.scale.x=c.deck.w}
  }

  /* ---------- bots, balls, steps, records, stars ---------- */
  const EYE=glow("#ff3a4a");
  const eyes=(g,y,z,m,s=1)=>[-1,1].forEach(k=>put(g,G("Sphere",.09,8,6),m||EYE,k*.17*s-.05,y,z));
  const MAKE={
    crawl(g){put(g,G("Sphere",.55,12,8,0,Math.PI*2,0,Math.PI/2),"#e8803a",0,.22,0);put(g,G("Cylinder",.62,.62,.16,14),"#3a3358",0,.2,0);[-.35,.35].forEach(x=>put(g,G("Cylinder",.17,.17,.9,10),"#1c1830",x,.15,0,[Math.PI/2,0,0]));eyes(g,.45,.5);put(g,G("Cylinder",.03,.03,.4,5),"#3a3358",0,.9,0);put(g,G("Sphere",.08,8,6),glow("#ffd23a"),0,1.120,0)},
    spike(g){put(g,G("Icosahedron",.5,0),"#8a2f4a",0,.5,0);for(let i=0;i<7;i++){const a=-.3+i/6*(Math.PI+.6);put(g,G("Cone",.14,.45,5),"#f0f2ff",Math.cos(a)*.6,.5+Math.sin(a)*.6,0,[0,0,a-Math.PI/2])}put(g,G("Cone",.14,.4,5),"#f0f2ff",0,.6,.55,[Math.PI/2,0,0]);eyes(g,.5,.48,glow("#ffd23a"),1.300)},
    fly(g){put(g,G("Cylinder",.3,.62,.3,12),"#4fae9a",0,.45,0);put(g,G("Sphere",.3,10,8),"#c8fff0",0,.65,0);eyes(g,.42,.55);const r=grp(g,0,1.080,0);cube(r,1.300,.04,.14,"#f0f2ff",0,0,0);g.userData.spin=r},
    hop(g){for(let i=0;i<3;i++)put(g,G("Torus",.22,.05,5,12),"#c9d0e8",0,.1+i*.12,0,[Math.PI/2,0,0]);cube(g,.8,.62,.7,"#c04a8a",0,.75,0);eyes(g,.8,.37,glow("#ffd23a"));cube(g,.5,.08,.04,"#1c1830",0,.58,.36)},
    scrap(g){const r=grp(g,0,.5,0);put(r,G("Icosahedron",.5,0),"#8a7a9a",0,0,0);for(let i=0;i<6;i++)cube(r,.3,.3,.3,["#c98c54","#5a6a9a","#c04a4a"][i%3],Math.cos(i)*.42,Math.sin(i*1.700)*.42,Math.sin(i)*.3,[i,i,0]);put(r,G("Torus",.52,.05,5,14),glow("#ff5a5a"),0,0,0);g.userData.roll=r}
  };
  const live=new Map();let frameNo=0;
  function thing(o,make1){let g=live.get(o);if(!g){g=grp(scene);make1(g);live.set(o,g)}g.userData.f=frameNo;return g}
  function sweep(){live.forEach((g,o)=>{if(g.userData.f!==frameNo){scene.remove(g);live.delete(o)}})}
  const recG=(()=>{const N=140,a=new T.InstancedMesh(G("Cylinder",.36,.36,.07,20),new T.MeshLambertMaterial({color:"#1a1626",emissive:"#2a2040"}),N),b=new T.InstancedMesh(G("Cylinder",.17,.17,.09,16),new T.MeshBasicMaterial({color:"#ffd23a",fog:false}),N),c=new T.InstancedMesh(G("Torus",.36,.03,5,22),new T.MeshBasicMaterial({color:"#ffe89a",fog:false}),N);[a,b,c].forEach(m=>{m.frustumCulled=false;scene.add(m)});return [a,b,c]})();
  const Q2=new T.Quaternion(),tip=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),none=V3(0,0,0),one=V3(1,1,1);
  function records(S){S.recs.forEach((r,i)=>{Q.setFromEuler(E3.set(0,S.t*2.600+i*.3,0));Q2.copy(Q).multiply(tip);const s=r.by?none:one,p=V3(r.x,r.y,0);M4.compose(p,Q2,s);recG[0].setMatrixAt(i,M4);recG[1].setMatrixAt(i,M4);M4.compose(p,Q,s);recG[2].setMatrixAt(i,M4)});recG.forEach(m=>{m.count=S.recs.length;m.instanceMatrix.needsUpdate=true})}

  /* ---------- sparks ---------- */
  const PN=220,bits=[],spark=new T.InstancedMesh(G("Box",1,1,1),new T.MeshBasicMaterial({fog:false}),PN);spark.frustumCulled=false;scene.add(spark);for(let i=0;i<PN;i++){spark.setMatrixAt(i,M4.makeScale(0,0,0));spark.setColorAt(i,C.set("#fff"))}let pi=0;
  function burst(x,y,cols,n,v=5){if(reduce)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.300,s=v*(.4+Math.random());bits[pi]={x,y,z:Math.random()*.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s+2,t:.7,s:.08+Math.random()*.14};spark.setColorAt(pi,C.set(cols[i%cols.length]));pi=(pi+1)%PN}if(spark.instanceColor)spark.instanceColor.needsUpdate=true}
  function sparks(dt){for(let i=0;i<PN;i++){const b=bits[i];if(!b||b.t<=-1)continue;b.t-=dt;if(b.t<=0){b.t=-1;spark.setMatrixAt(i,M4.makeScale(0,0,0));continue}b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const s=b.s*Math.min(1,b.t*3);M4.makeScale(s,s,s);M4.setPosition(b.x,b.y,b.z);spark.setMatrixAt(i,M4)}spark.instanceMatrix.needsUpdate=true}

  /* ---------- Scrap Daddy ---------- */
  let D=null;
  function daddy(){
    const g=grp(scene),b=grp(g,266,0,-2);D={g,b};
    cube(b,7,9,5,"#6a3a58",1,1.500,-1);cube(b,7.400,1,5.400,"#3a2348",1,6,-1);for(let i=0;i<5;i++)cube(b,1.200+rnd(i),1.200,1.200,["#c98c54","#5a6a9a","#8a4a4a"][i%3],-2+i*1.500,-2.500+rnd(i+4)*2,1.800,[i,i,0]);
    [-1.600,1.600].forEach(z=>put(b,G("Cylinder",.45,.6,3.600,8),"#2a2440",3,8,z));plane(b,5,1.300,text("SCRAP DADDY",5,1.300,"#ffd23a","#2a1030"),.8,4.600,1.560);
    cube(g,30,.6,1,"#3a2f5e",252,9.600,-2);cube(g,30,.1,.1,glow("#ffd23a"),252,9.260,-1.460);cube(g,.8,18,1,"#3a2f5e",238.500,1,-3);
    const h=D.head=grp(g,262,6,0);cube(h,3.400,2.600,3,"#c98c54",0,0,0);cube(h,3.700,.5,3.300,"#5e3420",0,1.300,0);cube(h,1.200,.35,3.600,"#5e3420",-2,1.150,0);D.eyes=[-.8,.8].map(z=>put(h,G("Sphere",.42,12,8),new T.MeshBasicMaterial({color:"#fff36a",fog:false}),-1.600,.45,z));[-.8,.8].forEach(z=>cube(h,.2,.16,.9,"#2a1810",-1.800,.95,z,[z*.4,0,0]));
    D.jaw=grp(h,-.3,-1.100,0);cube(D.jaw,3,.6,2.800,"#8a5a3a",0,-.2,0);for(let i=0;i<5;i++)cube(D.jaw,.3,.4,.34,i===2?glow("#ffd23a"):"#f0f2ff",-1.400,.2,-1+i*.5);put(h,G("Sphere",.8,10,8),"#8a5a3a",0,-1.100,1.500);
    const c=D.claw=grp(g,252,6.500,0);put(c,G("Cylinder",1.350,1.150,.8,16),"#d8303a",0,1.500,0);[-1,1].forEach(k=>{cube(c,.5,1.500,1.100,"#d8303a",k*.95,.75,0);cube(c,.56,.45,1.160,"#eef0ff",k*.95,.22,0)});D.bolt=put(c,G("Sphere",.35,10,8),new T.MeshBasicMaterial({color:"#43e0ff",fog:false}),0,2,0);
    D.cable=cube(g,.14,1,.14,"#141026",252,8,0);D.warn=put(g,G("Ring",1.200,1.700,28),new T.MeshBasicMaterial({color:"#ff3a4a",transparent:true,fog:false,depthWrite:false,side:T.DoubleSide}),252,.05,0,[-Math.PI/2,0,0]);
    D.pull=[];for(let i=0;i<14;i++)D.pull.push(cube(g,1.600,.05,.05,glow("#b48aff"),0,0,0));
  }
  function drawBoss(S,dt){
    if(!D)daddy();const b=S.boss;D.g.visible=S.cam.x>205;if(!D.g.visible)return;
    const t=S.t,m=b?b.mode:"wait",hot=m==="hot"||m==="pull",dead=m==="dead",k=Math.min(1,dt*6),flash=b&&b.flash>0;
    const hx=dead?259:m==="hot"?257.800:m==="pull"?260:262,hy=dead?1.200-b.t*.6:hot?1.700:6+Math.sin(t*1.600)*.25;
    D.head.position.x=mix(D.head.position.x,hx,k);D.head.position.y=mix(D.head.position.y,hy,k);D.head.rotation.z=dead?-.4:Math.sin(t*2)*.04+(m==="hot"?.1:0);D.jaw.rotation.z=m==="pull"?.55+Math.sin(t*22)*.12:m==="roll"&&b.t%.7<.3?.5:m==="enter"?Math.abs(Math.sin(t*9))*.35:.04;
    D.eyes.forEach(e=>{e.material.color.set(dead?"#333":flash?"#fff":m==="hot"?"#43e0ff":b&&b.hp<=b.max/2?"#ff3a2a":"#fff36a");e.scale.y=m==="hot"?.45:1});
    const cx=b?b.cx:252,cy=b?(dead?mix(D.claw.position.y,0,k):b.cy):6.500;D.claw.position.set(cx,cy,0);D.claw.rotation.z=m==="aim"?Math.sin(t*26)*.03:m==="stuck"?Math.sin(t*34)*.05*Math.max(0,b.t-1.200):0;D.cable.position.set(cx,(cy+2+9.500)/2,0);D.cable.scale.y=Math.max(.1,9.500-cy-2);
    D.bolt.material.color.set(flash?"#fff":m==="stuck"?"#7dff8a":m==="aim"||m==="slam"?"#ff3a4a":"#43e0ff");D.bolt.scale.setScalar(m==="stuck"?1.500+Math.sin(t*12)*.3:1);
    D.warn.visible=m==="aim"||m==="slam";D.warn.position.x=cx;D.warn.material.opacity=.45+.5*Math.abs(Math.sin(t*(b&&b.t>1?22:9)));D.warn.scale.setScalar(m==="aim"?1.500-Math.min(.5,b.t*.4):1);
    D.pull.forEach((q,i)=>{q.visible=!!S.pull&&!reduce;const f=(t*1.600+rnd(i))%1;q.position.set(242+f*16,.5+rnd(i+3)*4*(1-f*.5),rnd(i+9)*2-1)});
    if(dead&&b.t<2.600&&Math.random()<dt*14)burst(cx+(Math.random()-.5)*4+(Math.random()<.5?7:0),1+Math.random()*4,["#ffd23a","#ff6a2a","#fff"],12,7);
  }

  /* ---------- the frame ---------- */
  const spinners=[];let mv=[],swing=0,ride=0,sim=null,w=0,h=0;
  function start(S,infos){
    sim=S;if(!world.children.length){build(S.L);S.L.bars.forEach(b=>{const g=grp(world,b.x,b.y,0);cube(g,b.r*2+.3,.22,.3,"#3a2f5e",0,0,0);for(let i=0;i<9;i++)cube(g,.3,.26,.36,glow(i%2?"#ff3a4a":"#ffd23a"),-b.r+i*b.r/4,0,0);put(g,G("Cylinder",.35,.35,.7,12),"#c9d0e8",0,0,0,[Math.PI/2,0,0]);spinners.push([g,b])});S.movers.forEach(m=>{const g=grp(world);cube(g,m.w,.4,2.800,"#8a5a3a",0,-.2,0);cube(g,m.w,.1,.05,glow("#ffd23a"),0,-.14,1.420);cube(g,.5,.7,1.200,"#3a2f5e",0,-.7,0);mv.push(g)})}
    Object.values(men).forEach(q=>{scene.remove(q.g);actors.remove(q.g,q.dot);q.tag.remove()});men={};
    S.order.forEach((p,i)=>{men[p]=man(S.players[p],infos[p],i);["idle","win","shock",...(infos[p].fam?["walk","run","leap","fall","land","surge"]:["power"])].forEach(m=>pic(infos[p].av,m))});["idle","walk","dash","win","nap","hop","leap"].forEach(m=>pic("sahab",m));
    if(D){D.head.position.set(262,6,0);D.claw.position.set(252,6.500,0)}swing=ride=0;gates.forEach(g=>g[1].forEach(q=>q.material.color.set("#ff4a5a")));
  }
  function size(){const a=box.clientWidth,b=box.clientHeight;if(!a||!b)return false;if(a!==w||b!==h){w=a;h=b;R.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix()}return true}
  const pA=new T.Vector3(),pB=new T.Vector3(),lA=new T.Vector3(),lB=new T.Vector3();let slow=0;
  function draw(S,dt){
    if(!size())return;frameNo++;const t0=performance.now();
    const fl=[...S.L.solids,...S.L.thin,...S.movers,...S.steps];if(S.cat.deck)fl.push(S.cat.deck);
    const ground=(x,y)=>{let v=null;for(const s of fl)if(x>s.x&&x<s.x+s.w&&s.y<=y+.3&&(v==null||s.y>v))v=s.y;return v};
    S.order.forEach(p=>{const q=men[p];if(q)pose(q,S.players[p],S,dt,ground)});drawCat(S);records(S);
    S.movers.forEach((m,i)=>mv[i].position.set(m.x+m.w/2,m.y,0));spinners.forEach(([g,b])=>{g.rotation.z=S.t*b.v});
    S.bots.forEach(b=>{const near=Math.abs(b.x-S.cam.x)<30;if(!near)return;const g=thing(b,MAKE[b.k]),u=g.userData;g.position.set(b.x,b.y,0);g.rotation.y=b.k==="crawl"||b.k==="spike"?(b.v<0?-.5:.5):b.k==="hop"?(b.v<0?-.35:.35):0;if(u.spin)u.spin.rotation.y=S.t*22;if(u.roll)u.roll.rotation.z-=b.v*dt*2;if(b.k==="hop")g.scale.y=b.y>b.y0+.05?1.100:.92+.08*Math.sin(b.t*8)});
    S.balls.forEach(b=>{const g=thing(b,g=>{put(g,G("Sphere",.27,14,10),"#5ab8ff",0,0,0);put(g,G("Torus",.27,.025,5,18),glow("#0b1a3a"),0,0,0);put(g,G("Torus",.27,.025,5,18),glow("#0b1a3a"),0,0,0,[0,Math.PI/2,0])});g.position.set(b.x,b.y,0);g.rotation.z-=dt*12});
    S.steps.forEach(s=>{const g=thing(s,g=>{cube(g,s.w,.26,2.200,new T.MeshBasicMaterial({color:"#ffd23a",transparent:true,opacity:.75,fog:false}),0,-.13,0);cube(g,s.w,.06,.06,glow("#fff"),0,-.02,1.120)});g.position.set(s.x+s.w/2,s.y,0);g.visible=s.t>1||Math.floor(S.t*10)%2===0});
    S.stars.forEach(s=>{if(s.got)return;const g=thing(s,g=>{put(g,G("Octahedron",.42,0),glow("#ffd23a"),0,0,0);put(g,G("Octahedron",.62,0),new T.MeshBasicMaterial({color:"#fff6b0",wireframe:true,fog:false}),0,0,0)});g.position.set(s.x,s.y+Math.sin(S.t*4)*.15,.2);g.rotation.y=S.t*3});
    drawBoss(S,dt);sweep();sparks(dt);gates.forEach(([x,q],i)=>{if(S.gate>i)q.forEach(m=>m.material.color.set("#7dff8a"))});
    /* the camera: a side view that follows the crew, and swings round for the ride and for the boss */
    const c=S.cam,d=c.hw/(Math.tan(cam.fov*Math.PI/360)*cam.aspect);sky.position.x=c.x*.93;sky.position.y=c.y*.6;
    pA.set(c.x-1.500,c.y+4.100,Math.max(d,9));lA.set(c.x,c.y+2.700,0);
    const on=S.boss&&S.boss.mode==="enter"&&S.boss.t<2.300?1:0,rd=S.cat.deck&&S.cat.go===1?1:0;swing+=(on-swing)*Math.min(1,dt*3.200);ride+=(rd-ride)*Math.min(1,dt*1.800);
    if(!reduce){if(ride>.002){pB.set(S.cat.x-9.500,S.cat.y+5,11.500);lB.set(S.cat.x+4.500,S.cat.y+1.600,0);pA.lerp(pB,ride);lA.lerp(lB,ride)}if(swing>.002){pB.set(238.500,3.400,7.500);lB.set(262,5,-1);pA.lerp(pB,swing);lA.lerp(lB,swing)}
      if(S.shake>0){pA.x+=(Math.random()-.5)*S.shake*.7;pA.y+=(Math.random()-.5)*S.shake*.7}}
    cam.position.copy(pA);cam.lookAt(lA);cam.updateMatrixWorld();R.render(scene,cam);
    S.order.forEach(p=>{const q=men[p],m=S.players[p];if(!q||m.st==="bench")return;pB.set(m.x,m.y+2.350,q.z).project(cam);const x=(pB.x+1)/2*w,y=(1-pB.y)/2*h;q.tag.hidden=x<-40||x>w+40;q.tag.style.transform=`translate(${x.toFixed(1)}px,${Math.max(26,y).toFixed(1)}px) translate(-50%,-100%)`});
    /* a slow TV gets fewer dots instead of a slow game */
    if(performance.now()-t0>24){if(++slow>40&&ratio>.6){ratio=Math.max(.6,ratio*.8);R.setPixelRatio(ratio);w=0;slow=0}}else slow=Math.max(0,slow-1);
  }
  return {el:box,start,draw,burst,info:()=>Object.assign({ratio},R.info.render)};
}
return {load};
})();
