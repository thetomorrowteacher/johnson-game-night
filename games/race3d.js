/* Space Racer in 3D: the road, the ships and three worlds, drawn from the state games/race-sim.js keeps.
   The TV draws one picture per racer (split screen) or a trackside camera; a phone that is somebody's cockpit draws just that ship's view.
   Everything but the faces is built from simple shapes in code. three.js loads only when a race is about to start. */
window.GN_RACE3D=(function(){
"use strict";
let T=null,loading=null;const RC=window.GN_RACE;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function load(){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return make()}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
const LOOK={
  memphis:{sky:["#050318","#2a0f52","#a02c78"],fog:["#1a0c3a",60,330],hemi:["#b8a8ff","#3a1450",1.500],sun:["#ff9ad8",1.300,[60,80,-40]],road:"#1b1a34",line:"#ff4fd8",edge:"#35e6ff",wall:"#ff3ea5",text:"BLUFF CITY"},
  rings:{sky:["#03020e","#0d0a2e","#2c1a52"],fog:["#0c0826",90,460],hemi:["#cfd8ff","#4a2f60",1.500],sun:["#ffe2b0",2.200,[-90,60,-60]],road:"#28306a",line:"#8fb4ff",edge:"#ffd23a",wall:"#7fd8ff",text:"RING RUN"},
  cay:{sky:["#1a1a6e","#e0569a","#ffc27a"],fog:["#f08aa0",80,470],hemi:["#ffe6f4","#2a7a9a",1.700],sun:["#ffd08a",2.300,[80,50,-90]],road:"#4a2f66",line:"#ffe27a",edge:"#2ff0d0",wall:"#ff8a3a",text:"JUNKANOO"}
};
function make(){
  const box=document.createElement("div");box.className="sr-view";
  const R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});let ratio=Math.min(1.500,window.devicePixelRatio||1);R.setPixelRatio(ratio);R.domElement.setAttribute("aria-hidden","true");box.append(R.domElement);
  const scene=new T.Scene();scene.fog=new T.Fog("#000",60,300);const hemi=new T.HemisphereLight(0xffffff,0x333333,1.500),sun=new T.DirectionalLight(0xffffff,2);scene.add(hemi,sun);
  const mats={},geos={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,flatShading:true})),glow=c=>mats["g"+c]||(mats["g"+c]=new T.MeshBasicMaterial({color:c}));
  const G=(t,...a)=>geos[t+a]||(geos[t+a]=new T[t+"Geometry"](...a)),grp=p=>{const g=new T.Group();p.add(g);return g};
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);p.add(q);return q};
  const tex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const v3=a=>new T.Vector3(a[0],a[1],a[2]),M4=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),C=new T.Color(),A=new T.Vector3(),B=new T.Vector3(),U=new T.Vector3();
  const DISPLAY='"Bowlby One","Arial Black",sans-serif';
  const sign=(s,color,bg)=>tex(512,128,(g,w,h)=>{g.fillStyle=bg||"#0c0622";g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);let f=80;g.font=f+"px "+DISPLAY;const m=g.measureText(s).width;if(m>w-60)g.font=f*(w-60)/m+"px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";g.shadowColor=color;g.shadowBlur=16;g.fillStyle=color;g.fillText(s,w/2,h/2+4)});
  /* put a thing on the road: x to the right, y up out of it, -z is forward */
  function seat(o,tr,s,d,h){const f=RC.at(tr,s,d,h);M4.makeBasis(v3(f.r),v3(f.u),v3(f.t).negate());o.quaternion.setFromRotationMatrix(M4);o.position.set(...f.p);return f}
  const many=(p,geo,m,list)=>{if(!list.length)return;const q=new T.InstancedMesh(geo,m,list.length);list.forEach(([x,y,z,w,h,d,c,ry,rx],i)=>{M4.compose(U.set(x,y,z),Q.setFromEuler(E3.set(rx||0,ry||0,0)),B.set(w,h,d));q.setMatrixAt(i,M4);q.setColorAt(i,C.set(c))});q.frustumCulled=false;p.add(q);return q};

  /* ---------- worlds ---------- */
  let world=null,tr=null,boxesM=[],padsM=[],roll=[],haz=[],water=null,skyG=null;
  const Lam=()=>new T.MeshLambertMaterial({flatShading:true}),Bas=()=>new T.MeshBasicMaterial();
  function ribbon(d0,d1,h0,h1,m,step){const n=tr.N,P=[],I=[],W=[];for(let i=0;i<=n;i++){const a=i%n,p=tr.pos[a],r=tr.right[a],u=tr.up[a];[[d0,h0],[d1,h1]].forEach(([d,h],k)=>{P.push(p[0]+r[0]*d+u[0]*h,p[1]+r[1]*d+u[1]*h,p[2]+r[2]*d+u[2]*h);W.push(k,i*tr.L/n/(step||12))});if(i<n){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(W,2));g.setIndex(I);g.computeVertexNormals();const q=new T.Mesh(g,m);q.frustumCulled=false;world.add(q);return q}
  function build(id){
    if(world){scene.remove(world);world.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry&&!Object.values(geos).includes(o.geometry))o.geometry.dispose()})}
    if(skyG)scene.remove(skyG);world=grp(scene);skyG=grp(scene);tr=RC.track(id);const K=LOOK[id],W=tr.w;boxesM=[];padsM=[];roll=[];haz=[];water=null;
    scene.fog.color.set(K.fog[0]);scene.fog.near=K.fog[1];scene.fog.far=K.fog[2];hemi.color.set(K.hemi[0]);hemi.groundColor.set(K.hemi[1]);hemi.intensity=K.hemi[2];sun.color.set(K.sun[0]);sun.intensity=K.sun[1];sun.position.set(...K.sun[2]);
    put(skyG,G("Sphere",600,32,20),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:tex(8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,K.sky[0]);q.addColorStop(.34,K.sky[1]);q.addColorStop(.52,K.sky[2]);q.addColorStop(1,K.sky[0]);g.fillStyle=q;g.fillRect(0,0,w,h)})}));
    const pts=[];for(let i=0;i<900;i++){const a=rnd(i)*TAU,y=id==="rings"?rnd(i+7)*2-1:rnd(i+7),r=Math.sqrt(1-y*y);pts.push(Math.cos(a)*r*560,y*560,Math.sin(a)*r*560)}const sg=new T.BufferGeometry();sg.setAttribute("position",new T.Float32BufferAttribute(pts,3));skyG.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.700,sizeAttenuation:false,fog:false,transparent:true,opacity:id==="cay"?.5:.9})));
    /* the road */
    const rt=tex(256,256,(g,w,h)=>{g.fillStyle=K.road;g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${rnd(i)*.05})`;g.fillRect(rnd(i+1)*w,rnd(i+2)*h,rnd(i+3)*26,2)}g.fillStyle=K.line;g.globalAlpha=.9;[.333,.666].forEach(x=>g.fillRect(x*w-2,0,4,h*.42));g.globalAlpha=.16;g.beginPath();g.moveTo(w*.38,h*.95);g.lineTo(w*.5,h*.68);g.lineTo(w*.62,h*.95);g.lineTo(w*.62,h*.82);g.lineTo(w*.5,h*.55);g.lineTo(w*.38,h*.82);g.fill();g.globalAlpha=1});rt.wrapT=T.RepeatWrapping;rt.anisotropy=8;
    ribbon(-W,W,0,0,new T.MeshLambertMaterial({map:rt,side:T.DoubleSide,emissive:K.road,emissiveIntensity:.55}));
    const curb=tex(4,64,(g,w,h)=>{g.fillStyle=K.edge;g.fillRect(0,0,w,h/2);g.fillStyle="#fff";g.fillRect(0,h/2,w,h/2)});curb.wrapT=T.RepeatWrapping;const cm=new T.MeshBasicMaterial({map:curb,side:T.DoubleSide});
    [-1,1].forEach(q=>{ribbon(q*W,q*(W+.7),.02,.06,cm,4);ribbon(q*(W+.7),q*(W+3.200),.03,.3,new T.MeshLambertMaterial({color:K.road,side:T.DoubleSide,emissive:K.wall,emissiveIntensity:.13}));ribbon(q*(W+3.200),q*(W+3.300),.3,1.400,new T.MeshBasicMaterial({color:K.wall,side:T.DoubleSide,transparent:true,opacity:.4,depthWrite:false}));ribbon(q*(W+3.300),q*(W+3.300),1.350,1.600,glow(K.wall)).material.side=T.DoubleSide;ribbon(q*W,q*W*.4,-.1,-1.500,new T.MeshLambertMaterial({color:"#1a1432",side:T.DoubleSide}))});
    /* start line and its arch */
    const ck=tex(128,32,(g,w,h)=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?"#fff":"#111";g.fillRect(x*8,y*8,8,8)}});
    const st=grp(world);seat(st,tr,0,0,0);put(st,G("Plane",1,1),new T.MeshBasicMaterial({map:ck}),0,.05,0,[-Math.PI/2,0,0],[W*2,2.400,1]);[-1,1].forEach(q=>put(st,G("Box",1,1,1),"#3a2f6a",q*(W+1.600),4.500,0,null,[1.200,9.600,1.200]));
    [[0,"SPACE RACER",Math.PI],[0,"SPACE RACER",0]].forEach(([z,s,ry])=>put(st,G("Plane",1,1),new T.MeshBasicMaterial({map:sign(s,"#ffd23a")}),0,8.600,ry?-.700:.700,[0,ry,0],[W*2+3,3,1]));put(st,G("Box",1,1,1),"#2a2250",0,8.600,0,null,[W*2+4,3.400,1.300]);
    /* mid-lap arches */
    [.25,.5,.75].forEach((f,i)=>{const a=grp(world);seat(a,tr,f*tr.L,0,0);const c=[K.edge,K.wall,"#ffd23a"][i];for(let k=0;k<9;k++){const an=k/8*Math.PI;put(a,G("Box",1,1,1),k%2?glow(c):"#3a2f6a",Math.cos(an)*(W+2.600),Math.sin(an)*(W*.9+1),0,[0,0,an],[1.200,(W+2.600)*.42,1.100])}put(a,G("Plane",1,1),new T.MeshBasicMaterial({map:sign(["SAHAB WAS HERE",K.text,"RUN IT!"][i],c)}),0,W*.9-.8,.800,null,[8,2,1])});
    /* pads and boxes */
    const pt=tex(64,64,(g,w,h)=>{g.fillStyle="#0a3a4a";g.fillRect(0,0,w,h);g.fillStyle="#5dffd8";[0,32].forEach(y=>{g.beginPath();g.moveTo(4,y+28);g.lineTo(32,y+4);g.lineTo(60,y+28);g.lineTo(60,y+16);g.lineTo(32,y-8);g.lineTo(4,y+16);g.fill()})});pt.wrapT=T.RepeatWrapping;padsM.push(pt);
    tr.pads.forEach(p=>{const g=grp(world);seat(g,tr,p[0]*tr.L,p[1],.07);put(g,G("Plane",1,1),new T.MeshBasicMaterial({map:pt}),0,0,0,[-Math.PI/2,0,0],[4.200,5,1])});
    const qt=tex(64,64,(g,w,h)=>{g.fillStyle="#ffd23a";g.fillRect(0,0,w,h);g.fillStyle="#1a1030";g.fillRect(4,4,w-8,h-8);g.fillStyle="#ffd23a";g.font="46px "+DISPLAY;g.textAlign="center";g.textBaseline="middle";g.fillText("?",32,35)}),qm=new T.MeshBasicMaterial({map:qt});
    tr.boxes.forEach(f=>[-1.5,-.5,.5,1.500].forEach(q=>{const g=grp(world);seat(g,tr,f*tr.L,q*W*.5,1.100);boxesM.push(put(g,G("Box",1.300,1.300,1.300),qm))}));
    scenery(id,K);
  }
  /* random spots beside the road, never on it */
  function spots(n,seed,near,far,fn){for(let i=0;i<n;i++){const k=seed+i*7.3,s=Math.floor(rnd(k)*tr.N),q=rnd(k+1)>.5?1:-1,d=q*(tr.w+near+rnd(k+2)**1.700*(far-near)),p=tr.pos[s],r=tr.right[s],m=Math.hypot(r[0],r[2])||1,x=p[0]+r[0]/m*d,z=p[2]+r[2]/m*d;let ok=1;for(let j=0;j<tr.N;j+=3)if(Math.hypot(tr.pos[j][0]-x,tr.pos[j][2]-z)<tr.w+near-1){ok=0;break}if(ok)fn(x,p[1],z,k,i,s)}}
  function posts(low,c){const L=[];for(let i=0;i<tr.N;i+=9){const p=tr.pos[i],h=p[1]-low-1;if(h>1)L.push([p[0],low+h/2,p[2],2.200,h,2.200,c,Math.atan2(tr.tan[i][0],tr.tan[i][2])])}many(world,G("Box",1,1,1),Lam(),L)}
  function scenery(id,K){
    if(id==="memphis"){
      const low=-9,X=[],N=[];const gt=tex(128,128,(g,w,h)=>{g.fillStyle="#0a0620";g.fillRect(0,0,w,h);g.strokeStyle="#6a2ad0";g.lineWidth=3;g.strokeRect(0,0,w,h);g.fillStyle="#241050";g.fillRect(14,14,40,40);g.fillRect(74,70,40,44)});gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set(34,34);put(world,G("Plane",1,1),new T.MeshBasicMaterial({map:gt}),90,low,0,[-Math.PI/2,0,0],[1100,1100,1]);posts(low,"#2a2050");
      spots(190,11,9,120,(x,y,z,k)=>{const w=8+rnd(k+3)*13,h=16+rnd(k+4)**2*88,d=8+rnd(k+5)*13,ry=Math.floor(rnd(k+6)*4)*.4;X.push([x,low+h/2,z,w,h,d,["#1d1446","#2a1656","#151a4a","#33184e"][Math.floor(rnd(k+7)*4)],ry]);const c=["#35e6ff","#ff3ea5","#ffcf5c","#9b5cff"][Math.floor(rnd(k+8)*4)];for(let j=0;j<3;j++)N.push([x,low+h*(.3+j*.3),z,w+.3,.45,d+.3,c,ry]);if(rnd(k+9)>.6)N.push([x,low+h+3,z,.4,6,.4,"#ff4a5a",ry])});
      many(world,G("Box",1,1,1),Lam(),X);many(world,G("Box",1,1,1),Bas(),N);
      [["GRITS & GRAVITY","#ffcf5c"],["BLUFF CITY","#ff3ea5"],["SOULSVILLE","#35e6ff"],["MOON PIES","#9b8cff"],["NO CAP CAPS","#7dff8a"],["BEALE ST. 2147","#ff8a3a"]].forEach(([s,c],i)=>{const g=grp(world),q=i%2?1:-1;seat(g,tr,(.09+i*.155)*tr.L,q*(tr.w+9),7);put(g,G("Plane",1,1),new T.MeshBasicMaterial({map:sign(s,c),side:T.DoubleSide}),0,0,0,[0,-q*.6,0],[13,3.300,1]);put(g,G("Box",1,1,1),"#2a2050",0,-8,-.4,null,[.7,14,.7])});
      put(skyG,G("Circle",70,40),new T.MeshBasicMaterial({color:"#ffd9f0",fog:false}),-260,190,-440).lookAt(0,0,0);
      /* the pyramid */ put(world,G("Cone",1,1,4),mat("#3a2a78"),90,low+26,-55,[0,Math.PI/4,0],[34,52,34]);put(world,G("Cone",1,1,4),glow("#35e6ff"),90,low+49.500,-55,[0,Math.PI/4,0],[3.600,6,3.600]);
      for(let i=0;i<16;i++){const m=put(world,G("Box",1,1,1),glow(["#fff2b0","#ff5a6a"][i%2]),0,0,0,null,[1.600,.5,4]);roll.push(t=>{const a=t*(.16+rnd(i)*.1)*(i%2?1:-1)+i;m.position.set(90+Math.cos(a)*(150+i*9),18+i*4,0+Math.sin(a)*(170+i*8));m.rotation.y=-a+(i%2?0:Math.PI)})}
    }else if(id==="rings"){
      const bands=tex(32,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[["#8a5a3a",0],["#d9a868",.14],["#f3d59a",.27],["#c98c54",.36],["#ffe6b4",.46],["#e8b878",.55],["#fbe0a8",.64],["#b87a4c",.76],["#7a4a34",1]].forEach(([c,k])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,w,h)});
      const p=grp(skyG);p.position.set(-190,60,-430);p.rotation.set(.34,0,-.36);put(p,G("Sphere",120,48,32),new T.MeshLambertMaterial({map:bands,fog:false,emissive:"#5a3450",emissiveIntensity:.6}));
      const rt=tex(512,4,(g,w,h)=>{for(let x=0;x<w;x++){const k=x/w,q=k>.62&&k<.67?0:1;g.fillStyle=`rgba(${230+rnd(x)*25|0},${200+rnd(x+9)*35|0},${160+rnd(x+3)*50|0},${q*(.35+.55*rnd(Math.floor(x/5)))*Math.min(1,k*8)*Math.min(1,(1-k)*8)})`;g.fillRect(x,0,1,h)}});
      const rg=new T.RingGeometry(150,290,96,1),uv=rg.attributes.uv,ps=rg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.hypot(ps.getX(i),ps.getY(i))-150)/140,.5);put(p,rg,new T.MeshBasicMaterial({map:rt,transparent:true,side:T.DoubleSide,fog:false,depthWrite:false}),0,0,0,[-Math.PI/2+.05,0,0]);
      const I=[],F=[];spots(420,5,8,130,(x,y,z,k)=>{const s=1+rnd(k+3)**3*13;I.push([x,y+(rnd(k+4)-.5)*70,z,s,s*.75,s,["#c9d8ff","#8fa6e0","#e8dcff","#b8a8d8"][Math.floor(rnd(k+5)*4)],rnd(k)*6,rnd(k+1)*6])});for(let i=0;i<260;i++)F.push([rnd(i)*420-110,-32-rnd(i+4)*26,rnd(i+8)*520-260,5+rnd(i+2)*13,4,5+rnd(i+3)*13,["#5a6cae","#7384c0","#4a5594"][i%3],rnd(i)*6,rnd(i+1)]);
      many(world,G("Icosahedron",1,0),Lam(),I);many(world,G("Icosahedron",1,0),Lam(),F);
      for(let i=0;i<tr.N;i+=14){const a=grp(world);seat(a,tr,i/tr.N*tr.L,0,0);const c=i%28?"#7fd8ff":"#ffd23a";[-1,1].forEach(q=>put(a,G("Octahedron",.7,0),glow(c),q*(tr.w+4.600),2.200,0))}
      const cr=grp(world);cr.position.set(100,34,0);put(cr,G("Torus",30,2.600,8,40),"#5a6090",0,0,0,[Math.PI/2.300,0,0]);put(cr,G("Torus",30.200,.5,6,40),glow("#ffd23a"),0,1.500,0,[Math.PI/2.300,0,0]);put(cr,G("Octahedron",9,0),"#8a78c8");roll.push(t=>{cr.rotation.y=t*.1});
    }else{
      water=tex(256,256,(g,w,h)=>{g.fillStyle="#1797a8";g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=`rgba(${i%3?"180,255,245":"255,200,190"},${.15+rnd(i)*.35})`;g.lineWidth=2+rnd(i+2)*3;const x=rnd(i+3)*w,y=rnd(i+4)*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+16,y-9,x+34,y);g.stroke()}});water.wrapS=water.wrapT=T.RepeatWrapping;water.repeat.set(26,26);
      put(world,G("Plane",1,1),new T.MeshLambertMaterial({map:water,emissive:"#0a5a70",emissiveIntensity:.5}),90,-2.500,0,[-Math.PI/2,0,0],[1300,1300,1]);posts(-3,"#8a5a6a");
      put(skyG,G("Circle",80,48),new T.MeshBasicMaterial({color:"#fff0b8",fog:false}),260,64,-500).lookAt(0,0,0);put(skyG,G("Circle",30,40),new T.MeshBasicMaterial({color:"#ff9ac8",fog:false}),60,190,-520).lookAt(0,0,0);
      const S=[],Tk=[],Lf=[],H=[],Rf=[],Wn=[],PC=["#ff5a8a","#ffcf3a","#2fd8c0","#8a6aff","#ff8a3a","#f4f0ff"];
      spots(64,31,12,110,(x,y,z,k)=>{const s=9+rnd(k+3)*15;S.push([x,-3,z,s,3.200,s,"#ffdf9e",rnd(k)*6]);const n=1+Math.floor(rnd(k+4)*3);for(let j=0;j<n;j++){const px=x+(rnd(k+j)-.5)*s*.9,pz=z+(rnd(k+j+9)-.5)*s*.9,h=8+rnd(k+j+3)*8;Tk.push([px,h/2-1,pz,.7,h,.7,"#7a4a6a",0,.08]);for(let l=0;l<6;l++){const a=l/6*TAU;Lf.push([px+Math.cos(a)*2.300,h-1.300,pz+Math.sin(a)*2.300,5,.35,1.500,["#2ad08a","#5af0a0","#c05aff"][Math.floor(rnd(k)*3)],-a])}}
        if(s>14){const w=5+rnd(k+6)*3,h=4+rnd(k+7)*4,c=PC[Math.floor(rnd(k+8)*6)];H.push([x,h/2,z,w,h,w,c,.4]);Rf.push([x,h+1.200,z,w*.95,2.600,w*.95,"#fff4e0",.4+Math.PI/4]);Wn.push([x,h*.55,z,w+.1,h*.22,w*.5,"#fff2a0",.4])}});
      many(world,G("Cylinder",1,1.200,1,9),Lam(),S);many(world,G("Box",1,1,1),Lam(),Tk);many(world,G("Box",1,1,1),Lam(),Lf);many(world,G("Box",1,1,1),Lam(),H);many(world,G("Cone",.8,1,4),Lam(),Rf);many(world,G("Box",1,1,1),Bas(),Wn);
      /* parade bunting over the road, and feathered headpieces along it */
      const Fl=[];for(let i=0;i<10;i++){const s=(i+.5)/10*tr.L;for(let j=-6;j<=6;j++){const f=RC.at(tr,s,j*tr.w/5.500,7.600-(1-(j/6)**2)*1.600),a=Math.atan2(f.t[0],f.t[2]);Fl.push([...f.p,1,1.300,.08,PC[(i+j+12)%6],a])}[-1,1].forEach(q=>{const f=RC.at(tr,s,q*(tr.w+4),3);Fl.push([...f.p,.4,10,.4,"#fff4e0"]);for(let k=0;k<7;k++){const a=(k/6-.5)*2.200,h=RC.at(tr,s+18,q*(tr.w+6)+Math.sin(a)*3.400,2+Math.cos(a)*3.400);Fl.push([...h.p,.9,4.200,.2,PC[(k+i)%6],Math.atan2(h.t[0],h.t[2])])}})}
      many(world,G("Box",1,1,1),Bas(),Fl);
    }
  }

  /* ---------- ships ---------- */
  const AV=window.GN_AV,pics={},img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  function face(av,m,c){const k=av+m;if(pics[k])return pics[k];const cv=document.createElement("canvas");cv.width=cv.height=160;const g=cv.getContext("2d"),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const base=()=>{const q=g.createRadialGradient(80,70,10,80,80,96);q.addColorStop(0,c);q.addColorStop(1,"#0c0622");g.fillStyle=q;g.fillRect(0,0,160,160)};base();
    (async()=>{let i;if(AV.isFamily(av)||av==="sahab")i=await img(AV.src(av,m));else{const a=AV.LIST.find(x=>x.id===av)||AV.LIST[5];i=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="320" ')))}
      const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,r=Math.max(150/w,150/h);base();g.drawImage(i,80-w*r/2,10,w*r,h*r);g.strokeStyle=c;g.lineWidth=8;g.strokeRect(4,4,152,152);t.needsUpdate=true})().catch(()=>{});return pics[k]=t}
  const catT=new T.TextureLoader().load("avatars/sahab/win.webp",t=>{t.colorSpace=T.SRGBColorSpace});
  const flameM=new T.MeshBasicMaterial({color:"#8ff4ff",transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}),bubM=new T.MeshBasicMaterial({color:"#8fe8ff",transparent:true,opacity:.28,depthWrite:false}),shadeM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(64,64,(g)=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,"rgba(0,0,0,.6)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,64,64)})});
  let ships={};
  function ship(info,i){
    const g=grp(scene),b=grp(g),c=info.color,kind=i%4;
    put(b,G("Cone",1,1,4),c,0,0,-1.250,[-Math.PI/2,Math.PI/4,0],[1.150,2.900,.62]).rotation.set(-Math.PI/2,0,0);put(b,G("Box",1,1,1),c,0,0,.9,null,[1.500,.62,2]);put(b,G("Box",1,1,1),"#1a1432",0,-.28,.3,null,[1.700,.2,3.200]);put(b,G("Box",1,1,1),glow("#fff"),0,.33,-.35,null,[.16,.04,2.200]);
    put(b,G("Sphere",.62,12,8),new T.MeshLambertMaterial({color:"#8feaff",transparent:true,opacity:.5,emissive:"#2a90c0",emissiveIntensity:.5}),0,.36,.1,null,[.85,.8,1.200]);
    const w=[2.300,1.900,2.600,2.100][kind];[-1,1].forEach(q=>{put(b,G("Box",1,1,1),c,q*w*.5,-.05,.75,[0,q*-.35,q*(kind===2?.25:-.12)],[w*.75,.14,1.200]);put(b,G("Cylinder",.36,.42,2,8),"#4a4478",q*w*.72,0,1,[Math.PI/2,0,0]);put(b,G("Cylinder",.3,.3,.1,8),glow("#8ff4ff"),q*w*.72,0,2.020,[Math.PI/2,0,0]);put(b,G("Box",1,1,1),c,q*w*.72,.55,1.500,[-.35,0,q*-.12],[.12,kind===1?1.200:.9,.8]);put(b,G("Box",1,1,1),glow(c),q*w*.72,.38,.7,null,[.12,.04,1.300])});
    const scr=put(b,G("Plane",1,1),new T.MeshBasicMaterial({map:face(info.av,"idle",c)}),0,1.020,1.900,[-.12,0,0],[1.350,1.350,1]);put(b,G("Box",1,1,1),"#1a1432",0,1,1.840,[-.12,0,0],[1.500,1.500,.08]);put(b,G("Plane",1,1),scr.material,0,1.020,1.780,[-.12,Math.PI,0],[1.350,1.350,1]);
    const fl=[-1,1].map(q=>put(b,G("Cone",.34,1,8),flameM,q*w*.72,0,2.600,[Math.PI/2,0,0]));
    const bub=put(g,G("Sphere",2.500,16,12),bubM,0,.4,0),sh=put(g,G("Plane",1,1),shadeM,0,-.62,.3,[-Math.PI/2,0,0],[4.600,5,1]),cat=new T.Sprite(new T.SpriteMaterial({map:catT,transparent:true}));cat.scale.set(1.700,1.700,1);cat.position.set(0,1.100,-1.100);g.add(cat);
    return {g,b,fl,bub,cat,scr,info,mood:"idle",spin:0,lean:0};
  }
  /* sparks and dust, one shared pool */
  const PN=260,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pl=[];const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pp,3));pg.setAttribute("color",new T.BufferAttribute(pc,3));const pm=new T.Points(pg,Object.assign(new T.PointsMaterial({size:.42,vertexColors:true,transparent:true,alphaTest:.3,map:tex(32,32,g=>{g.fillStyle="#fff";g.beginPath();g.arc(16,16,14,0,7);g.fill()})}),{onBeforeCompile(sh){sh.vertexShader=sh.vertexShader.replace("#include <logdepthbuf_vertex>","gl_PointSize=min(gl_PointSize,22.0);\n#include <logdepthbuf_vertex>")}}));pm.frustumCulled=false;scene.add(pm);for(let i=0;i<PN;i++)pp[i*3+1]=-999;
  function spark(p,cols,n,v){for(let i=0;i<n;i++){const k=pl.length<PN?pl.length:Math.floor(Math.random()*PN);pl[k]={x:p[0],y:p[1],z:p[2],a:(Math.random()-.5)*v,b:Math.random()*v*.8,c:(Math.random()-.5)*v,t:.35+Math.random()*.45,q:cols[i%cols.length]}}}
  function burst(S,id,cols,n,v){const q=S.ships[id];if(q&&!reduce)spark(RC.at(tr,q.s+1,q.d,.8).p,cols,n,v)}

  let now="",hzM=[];
  function start(S,infos){
    if(now!==S.T.id){build(S.T.id);now=S.T.id}Object.values(ships).forEach(q=>scene.remove(q.g));ships={};hzM.forEach(h=>world.remove(h));hzM=[];cams={};
    S.order.forEach((id,i)=>{ships[id]=ship(infos[id],i)});pl.length=0;
  }
  let cams={},W=0,Hh=0,slow=0,shot=null;const cam=new T.PerspectiveCamera(66,1,.3,1300);
  function chase(S,id,dt,asp){
    const q=S.ships[id],c=cams[id]||(cams[id]={d:q.d,fov:66,up:null}),fast=q.boost>0||q.burn||q.warp>0;c.d+=(q.d-c.d)*Math.min(1,dt*7);
    const wide=asp<.8?9.800:7.200,a=RC.at(tr,q.s-wide,c.d*.94,asp<.8?4.500:3.300),b=RC.at(tr,q.s+11,c.d*.8+q.yaw*5,asp<.8?.6:1.100);cam.position.set(...a.p);cam.up.set(...a.u);cam.lookAt(...b.p);if(!reduce)cam.rotateZ(q.drift*-.045-q.st*.03);
    c.fov+=((fast&&!reduce?80:asp<.8?74:64)-c.fov)*Math.min(1,dt*4);cam.fov=c.fov;
  }
  /* trackside: wait up ahead, let them go by, then cut to the next spot */
  /* is the line from here to there over the road, not through a building? */
  function clear(s,d,h,to){const a=RC.at(tr,s,d,h).p,b=RC.at(tr,to,0,1).p;for(let i=1;i<6;i++){const f=i/6,c=RC.at(tr,s+(to-s)*f,0,0).p;if(Math.hypot(a[0]+(b[0]-a[0])*f-c[0],a[2]+(b[2]-a[2])*f-c[2])>tr.w)return false}return true}
  function spot(s,q,t){const h=3+rnd(t)*4;for(const far of [36,28,21,15])for(const d of [q*(tr.w-1),-q*(tr.w-1),0])if(clear(s+far,d,h,s)&&clear(s+far,d,h,s+far+9))return {s:s+far,d,h};return {s:s+13,d:0,h:4.500}}
  function cast(S,dt){
    const l=(S.rank().find(q=>!q.end)||S.rank()[0]);if(!shot||l.s-shot.s>9||shot.s-l.s>60||shot.id!==l.id&&S.t-shot.t>3){const q=shot?-shot.q:1;shot=Object.assign(spot(l.s,q,S.t),{q,id:l.id,t:S.t})}
    const a=RC.at(tr,shot.s,shot.d,shot.h),b=RC.at(tr,l.s-3,l.d,1);cam.position.set(...a.p);cam.up.set(...a.u);cam.lookAt(...b.p);const far=Math.hypot(...a.p.map((v,i)=>v-b.p[i]));cam.fov=clamp(1200/far,26,72);
  }
  function draw(S,dt,views){
    const t0=performance.now(),w=box.clientWidth,h=box.clientHeight;if(!w||!h||!tr)return;if(w!==W||h!==Hh){W=w;Hh=h;R.setSize(w,h,false)}const t=S.t;
    S.order.forEach(id=>{
      const q=S.ships[id],m=ships[id];if(!m)return;seat(m.g,tr,q.s,q.d,.75+Math.sin(t*3+q.i)*.07);m.spin=q.spin>0?m.spin+dt*13:0;m.lean+=((-q.st*.35-q.drift*.18)-m.lean)*Math.min(1,dt*8);m.b.rotation.set(q.wob>0?Math.sin(t*30)*.1:0,-q.yaw*.8-q.drift*.42+m.spin,m.lean);
      const fast=q.boost>0||q.burn>0||q.warp>0,L=q.v<2?.3:fast?3.400+Math.sin(t*50)*.5:1.100+Math.sin(t*37+q.i)*.2;m.fl.forEach(f=>{f.scale.set(fast?1.500:1,L,fast?1.500:1);f.position.z=2.050+L/2});m.bub.visible=q.shield>0||q.warp>0;m.cat.visible=q.cat>0;m.cat.position.y=1.100+Math.abs(Math.sin(t*9))*.2;
      const mood=q.end?(q.place<=3?"win":"idle"):q.spin>0||q.cat>0||q.wob>0?"shock":fast?"power":"idle";if(mood!==m.mood){m.mood=mood;m.scr.material.map=face(m.info.av,mood,m.info.color)}
      if(q.drift&&!reduce&&Math.random()<.7)spark(RC.at(tr,q.s-1.700,q.d-q.drift*1.300,.25).p,q.fuel>.95?["#ff7ad0","#fff"]:["#ffd23a","#8ff4ff"],1,4);
    });
    if(!reduce||t<1){roll.forEach(f=>f(t));if(padsM[0])padsM[0].offset.y=-t*1.600%1;if(water){water.offset.x=t*.012;water.offset.y=t*.02}}
    boxesM.forEach((b,i)=>{const o=S.boxes[i];b.visible=o&&!o.off;b.rotation.set(t*.9+i,t*1.300+i,0)});
    while(hzM.length<S.hazards.length){const g=grp(world);put(g,G("Cylinder",1.350,1.500,.18,12),new T.MeshLambertMaterial({color:"#fff3d0",emissive:"#a89868",emissiveIntensity:.5}));put(g,G("Box",.6,.24,.6),glow("#ffd23a"),0,.2,0,[0,.5,0]);hzM.push(g)}
    hzM.forEach((g,i)=>{const z=S.hazards[i];g.visible=!!z;if(z)seat(g,tr,z.s,z.d,.1)});
    for(let i=0;i<PN;i++){const p=pl[i];if(!p||p.t<=0){pp[i*3+1]=-999;continue}p.t-=dt;p.b-=9*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;pp[i*3]=p.x;pp[i*3+1]=p.y;pp[i*3+2]=p.z;C.set(p.q);pc[i*3]=C.r;pc[i*3+1]=C.g;pc[i*3+2]=C.b}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
    R.setScissorTest(true);views.forEach(v=>{const x=v.r[0]*w,y=v.r[1]*h,vw=v.r[2]*w,vh=v.r[3]*h;const me=v.id&&S.ships[v.id];S.order.forEach(id=>{const o=S.ships[id],m=ships[id];if(m)m.g.visible=!(me&&o!==me&&o.s-me.s<-2.400&&o.s-me.s>-11&&Math.abs(o.d-me.d)<2.800)});/* nobody on your bumper blocks your view */
      if(v.id)chase(S,v.id,dt,vw/vh);else cast(S,dt);cam.aspect=vw/vh;cam.updateProjectionMatrix();skyG.position.copy(cam.position);R.setViewport(x,h-y-vh,vw,vh);R.setScissor(x,h-y-vh,vw,vh);R.render(scene,cam)});
    /* a slow screen gets fewer dots instead of a slow race */
    if(performance.now()-t0>24){if(++slow>40&&ratio>.6){ratio=Math.max(.6,ratio*.8);R.setPixelRatio(ratio);W=0;slow=0}}else slow=Math.max(0,slow-1);
  }
  return {el:box,start,draw,burst,info:()=>Object.assign({ratio},R.info.render)};
}
return {load};
})();
