/* Run It Back on the TV: a 3D side view of whichever stage is on, drawn from the state that games/run-sim.js keeps.
   games/run-worlds.js holds each stage's colours, sky and boss; this file builds them, and draws the crew, the bots and everything that moves.
   The family are Dot's drawings: they walk, run, brake, turn, dash, slide, jump, fall, get up and use each power in poses drawn for that, facing right and facing left.
   Guests are cut at the hip so their legs can run. The first ten bosses and four of the bots are Dot's drawings too (games/art); the rest are built from shapes.
   Square Up is drawn here too: its state (games/brawl-sim.js) has the same shape, and S.paint adds what only that game has (games/brawl-show.js).
   three.js loads only when a TV opens the game; phones never load it. */
window.GN_RUN3D=(function(){
"use strict";
const WD=window.GN_WORLDS,SIM=window.GN_RUN;let T=null,V=null,loading=null;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function load(){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return V=make()}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;

function make(){
  const box=document.createElement("div");box.className="rpg-3d rb-view";const tags=document.createElement("div");tags.className="rpg-labels";
  const R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});let ratio=Math.min(1.5,window.devicePixelRatio||1);R.setPixelRatio(ratio);R.domElement.setAttribute("aria-hidden","true");box.append(R.domElement,tags);
  /* the glow comes from games/look3d.js. It leaves the drawings exactly as Dot coloured them; only what is brighter than white shines */
  const F=window.GN_FILM3D&&window.GN_LOOK3D?GN_FILM3D(T,{}):null,L3=window.GN_LOOK3D?GN_LOOK3D(T,R,{flat:true,vignette:.26,film:F}):null,hot=(c,k)=>L3?new T.Color(c).multiplyScalar(k):c;
  const scene=new T.Scene();scene.fog=new T.Fog("#1a1040",60,220);
  const cam=new T.PerspectiveCamera(40,16/9,1,400);
  const hemi=new T.HemisphereLight(0xffffff,0x444444,2);scene.add(hemi);const sun=new T.DirectionalLight(0xffffff,1.9);sun.position.set(-6,14,10);scene.add(sun,sun.target);
  /* the film look (games/film3d.js): stages made of real stuff, with light and shadow on them. Dot's drawings keep their own colours */
  const DIR=new T.Vector3(-6,11,13),AT=new T.Vector3(),shadeS=F?F.shade(sun,2048):null;if(F){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap}
  const STUFF={panel:"metal",brick:"brick",coral:"rock",ice:"ice",stone:"rock",root:"wood",tile:"rock",puff:"paint",grid:"metal",rack:"metal",plank:"wood",swirl:"paint",rivet:"metal"};let stuff="paint";const real=(m,kind,o)=>F.skin(m,kind||stuff,Object.assign({wear:.55},o));
  const dark=c=>{const q=new T.Color(c);return q.r+q.g+q.b<.5||c==="#ffffff"||c==="#fff"};
  const mats={},geos={},mat=c=>{if(mats[c])return mats[c];const m=new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.1});return mats[c]=F?F.skin(m,"paint",{keep:true}):m},glow=c=>mats["g"+c]||(mats["g"+c]=new T.MeshBasicMaterial({color:hot(c,dark(c)?1:1.4),fog:false}));
  const ROUND={Cylinder:[3,24],Sphere:[1,24],Cone:[2,20]},G=(t,...a)=>{const k=t+a;if(geos[k])return geos[k];/* round things are round, gems stay cut */const q=ROUND[t];if(q&&a[q[0]]>6)a[q[0]]=Math.max(q[1],a[q[0]]);if(t==="Sphere")a[2]=Math.max(16,a[2]||0);let g=new T[t+"Geometry"](...a);if(q&&a[q[0]]<7&&g.index){g=g.toNonIndexed();g.computeVertexNormals()}return geos[k]=g},grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);if(F&&q.material.isMeshStandardMaterial)q.castShadow=q.receiveShadow=true;p.add(q);return q};
  const cube=(p,w,h,d,m,x,y,z,r)=>put(p,G("Box",1,1,1),m,x,y,z,r,[w,h,d]);
  const canvasTex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
  const M4=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),V3=(x,y,z)=>new T.Vector3(x,y,z),C=new T.Color();
  /* ---------- a stage: painted sky, two layers of quiet shapes, plain ground ---------- */
  const world=grp(scene);let look=null,built="",sky=null,trash=[],live1=null;
  const plane=(p,w,h,m,x,y,z)=>put(p,G("Plane",1,1),m,x,y,z,null,[w,h,1]);
  function text(s,w,h,color){return new T.MeshBasicMaterial({map:canvasTex(256,Math.round(256*h/w),(g,W,H)=>{g.font=H*.7+'px "Bowlby One","Arial Black",sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillStyle=color;g.fillText(s,W/2,H*.54)}),transparent:true,fog:false})}
  const keep=o=>{trash.push(o);return o},tint=(a,b,k)=>"#"+C.set(a).lerp(new T.Color(b),k).getHexString();
  /* ground whose colour melts into the haze below, so the floor you can stand on is always the clearest line on screen */
  function block(s,top,face,edge,d=4){
    const H=13,g=keep(new T.BoxGeometry(s.w,H,d,1,4,1)),n=g.attributes.position,uv=g.attributes.uv,nz=g.attributes.normal,col=[],a=new T.Color(face),b=new T.Color(look.sky[2]);
    for(let i=0;i<n.count;i++){const y=H/2-n.getY(i),k=clamp((y-2.5)/8,0,1),c=a.clone().lerp(b,k*k*(3-2*k));if(!nz.getZ(i))c.multiplyScalar(mix(.84,1,k));col.push(c.r,c.g,c.b);uv.setXY(i,(s.x+n.getX(i)+(Math.abs(nz.getX(i))>.5?n.getZ(i):0))/4,-y/4)}
    g.setAttribute("color",new T.Float32BufferAttribute(col,3));const m=new T.Mesh(g,live1.face);m.position.set(s.x+s.w/2,s.y-H/2-.14,0);world.add(m);
    plane(world,s.w,1.1,under(),s.x+s.w/2,s.y-.88,d/2+.02);cube(world,s.w,.05,.05,live1.basic("#120c1e"),s.x+s.w/2,s.y-.36,d/2+.07);cube(world,s.w,.34,d+.12,live1.basic(top),s.x+s.w/2,s.y-.17,0);cube(world,s.w,.13,.06,live1.basic(edge),s.x+s.w/2,s.y-.07,d/2+.08);
  }
  /* the shade under the lip of every floor */
  let shadeU=null;const under=()=>shadeU||(shadeU=new T.MeshBasicMaterial({map:canvasTex(4,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,"rgba(10,4,24,.62)");q.addColorStop(.35,"rgba(10,4,24,.3)");q.addColorStop(1,"rgba(10,4,24,0)");g.fillStyle=q;g.fillRect(0,0,4,64)}),transparent:true,depthWrite:false}));
  const live2={thin:[],movers:[],belts:[],jets:[],springs:[],winds:[],bars:[]},gates=[];
  /* the painted sky (worlds/skies), once it has loaded. It sinks into the stage's haze the same way */
  const GROUND={deep:"train",lagos:"bluff"};let farLayer=null;
  function paintSky(stage,id,W){const i=new Image(),mine=sky;i.onload=()=>{if(sky!==mine)return;if(farLayer)farLayer.visible=false;const c=mine.image,g=c.getContext("2d"),w=c.width,h=c.height;g.drawImage(i,0,0,w,h*.94);
    const f=g.createLinearGradient(0,h*.4,0,h*.74);f.addColorStop(0,W.sky[2]+"00");f.addColorStop(.55,W.sky[2]+"88");f.addColorStop(1,W.sky[2]);g.fillStyle=f;g.fillRect(0,h*.4,w,h);mine.needsUpdate=true};i.src="worlds/skies/"+id+".webp"}
  function build(S){
    const L=S.L,id=S.stage.side||S.stage.id,W=look=WD.get(S.stage.id);built=S.stage.id;
    world.clear();trash.forEach(o=>o.dispose());trash=[];Object.keys(live2).forEach(k=>{live2[k]=[]});gates.length=0;
    const own={};stuff=STUFF[W.tex]||"paint";live1={basic:c=>own[c]||(own[c]=keep(F&&c!==W.edge?real(new T.MeshStandardMaterial({color:c})):new T.MeshBasicMaterial({color:F?hot(c,c==="#ffffff"?1:1.15):c}))),face:null};
    sky=keep(canvasTex(2048,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h*.62);W.sky.forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.fillRect(0,0,w,h);W.land(g);
      /* the landmark sinks into the haze instead of ending on a line */
      const f=g.createLinearGradient(0,h*.42,0,h*.56);f.addColorStop(0,W.sky[2]+"00");f.addColorStop(1,W.sky[2]);g.fillStyle=f;g.fillRect(0,h*.42,w,h)}));
    paintSky(S.stage.id,id,W);sky.repeat.x=.8;scene.background=sky;scene.fog.color.set(W.sky[2]);hemi.color.set(W.light[0]);hemi.groundColor.set(W.light[1]);sun.color.set(W.light[2]);if(F){hemi.intensity=W.day?2:2.1;sun.intensity=W.day?2.7:3;L3.film({cool:C3(W.sky[0]).lerp(C3("#4a6cc8"),.4),warm:C3(W.light[2]),k:.4})}
    /* a layer is one colour that fades into the haze, cut out by a painted shape */
    const layer=(fn,c,z,wide,high,y)=>{const t=keep(canvasTex(1024,256,(g,w,h)=>{g.fillStyle="#000";g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle="#fff";fn(g,h)}));t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=2400/wide;
      const q=keep(new T.PlaneGeometry(2400,high,1,4)),n=q.attributes.position,col=[],a=new T.Color(c),b=new T.Color(W.sky[2]);for(let i=0;i<n.count;i++){const f=a.clone().lerp(b,clamp((.5-n.getY(i)/high-.35)/.65,0,1));col.push(f.r,f.g,f.b)}q.setAttribute("color",new T.Float32BufferAttribute(col,3));
      const m=new T.Mesh(q,keep(new T.MeshBasicMaterial({alphaMap:t,vertexColors:true,transparent:true,depthWrite:false,fog:false})));m.position.set(600,y,z);m.renderOrder=z<-40?-3:-2;world.add(m);return m};
    farLayer=layer(W.farS,W.far,-70,130,32,1);layer(W.nearS,W.near,-30,74,16,0);
    const tex=keep(canvasTex(256,256,g=>{g.fillStyle="#fff";g.fillRect(0,0,256,256);g.strokeStyle="rgba(0,0,0,.13)";g.lineWidth=5;WD.TEX[W.tex](g)}));tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;const face=live1.face=keep(F?real(new T.MeshStandardMaterial({map:tex,vertexColors:true}),"rock",{bump:.35,size:1.4}):new T.MeshBasicMaterial({map:tex,vertexColors:true}));
    /* the painted ground (worlds/ground), once it has loaded. Every other tile is mirrored, so no seam shows */
    const gi=new Image();gi.onload=()=>{if(live1.face!==face)return;const p=keep(new T.Texture(gi));p.colorSpace=T.SRGBColorSpace;p.wrapS=p.wrapT=T.MirroredRepeatWrapping;p.repeat.set(.8,.8);p.anisotropy=8;p.needsUpdate=true;face.map=p;if(F){face.bumpMap=p;face.bumpScale=5}face.needsUpdate=true};gi.src="worlds/ground/"+(GROUND[id]||id)+".webp";
    L.solids.forEach(s=>{
      if(s.k==="slab")return;
      if(s.k==="belt"){
        cube(world,s.w,1,3.6,live1.basic("#3a3a4e"),s.x+s.w/2,s.y-.56,0);const t=keep(canvasTex(64,32,g=>{g.fillStyle="#55556e";g.fillRect(0,0,64,32);g.fillStyle="#ffb84a";const d=s.v>0?1:-1;g.beginPath();[[32-d*10,3],[32+d*4,16],[32-d*10,29],[32-d*2,29],[32+d*12,16],[32-d*2,3]].forEach((q,i)=>g[i?"lineTo":"moveTo"](...q));g.fill()}));t.wrapS=T.RepeatWrapping;t.repeat.x=s.w/1.6;
        const m=keep(new T.MeshBasicMaterial({map:t}));plane(world,s.w,.8,m,s.x+s.w/2,s.y-.42,1.83);cube(world,s.w,.1,3.7,live1.basic("#ffd98a"),s.x+s.w/2,s.y-.05,0);live2.belts.push([t,s]);
      }else block(s,s.ice?"#f2fcff":W.top,s.ice?tint(W.face,"#bfeaff",.45):W.face,s.ice?"#8fe6ff":W.edge);
    });
    if(W.prop)L.solids.forEach((s,i)=>{if(s.k==="ground"&&s.w>8.5&&s.x<L.end){const g=grp(world,s.x+(i%2?1.6:s.w-1.8),s.y,-1.45);WD.PROP[W.prop](kit,g)}});
    S.thin.forEach(s=>{
      const g=grp(world),beat=s.beat!=null,c=beat?["#5ab8ff","#ff8ac8"][s.beat]:s.crumble?"#c98a5a":W.thin,m=keep(F&&!beat?real(new T.MeshStandardMaterial({color:c})):new T.MeshBasicMaterial({color:c,transparent:beat})),e=keep(new T.MeshBasicMaterial({color:beat?"#ffffff":s.crumble?"#ffd0a0":W.edge,transparent:beat}));
      if(s.sink){put(g,G("Cylinder",.5,.42,.5,20),m,0,-.25,0,null,[s.w,1,2.2]);cube(g,s.w*.8,.08,.06,e,0,-.05,1.1)}
      else{cube(g,s.w,.34,2.4,m,0,-.17,0);cube(g,s.w,.11,.06,e,0,-.06,1.22)}
      if(s.crumble)[-.28,.02,.3].forEach((x,i)=>cube(g,.07,.3,.06,live1.basic("#7a4a34"),x*s.w,-.2,1.24,[0,0,(i-1)*.5]));
      live2.thin.push({g,m,e});
    });
    S.movers.forEach(m=>{const g=grp(world);cube(g,m.w,.42,2.6,live1.basic(W.thin),0,-.21,0);cube(g,m.w,.12,.06,live1.basic(W.edge),0,-.07,1.32);cube(g,.8,.3,1.4,live1.basic(W.face),0,-.55,0);live2.movers.push(g)});
    L.bars.forEach(b=>{const g=grp(world,b.x,b.y,.2);cube(g,b.r*2+.3,.3,.34,live1.basic("#ff5f55"),0,0,0);[-1,1].forEach(k=>put(g,G("Sphere",.3,12,8),glow("#ffe08a"),k*b.r,0,0));put(g,G("Cylinder",.32,.32,.6,14),live1.basic("#f4f4ff"),0,0,0,[Math.PI/2,0,0]);live2.bars.push([g,b])});
    L.jets.forEach(j=>{const g=grp(world,j.x,j.y,0),lamp=keep(new T.MeshBasicMaterial({color:"#8a8a9a"}));cube(g,1.3,.2,1.3,lamp,0,.1,0);const c=id==="io"?"#ff9a4a":id==="console"||id==="vault"?"#8af4ff":"#ffffff",m=keep(new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,depthWrite:false})),q=put(g,G("Cylinder",.62,.4,1,14,1,true),m,0,.5,.1),core=put(g,G("Cylinder",.34,.2,1,10),keep(new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.75,depthWrite:false})),0,.5,.12);live2.jets.push({j,lamp,q,core,k:0})});
    L.springs.forEach(q=>{const g=grp(world,q.x,q.y,0);
      if(id==="polly"){put(g,G("Cylinder",.35,.5,1.2,10),"#e4f6e4",0,-.3,0);put(g,G("Sphere",1.15,18,8,0,Math.PI*2,0,Math.PI/2),"#ff8ab0",0,.2,0,null,[1,.5,1]);[-.5,.1,.6].forEach(x=>put(g,G("Sphere",.16,8,6),"#fff0f4",x,.52,.75))}
      else{put(g,G("Cylinder",1.05,.8,1.5,20),id==="cay"?"#3aa8b8":W.face,0,-.35,0);put(g,G("Cylinder",1.02,1.02,.1,20),"#fff0d0",0,.42,0);put(g,G("Torus",1.05,.09,8,24),id==="cay"?"#ff6a8a":W.edge,0,.4,0,[Math.PI/2,0,0])}
      live2.springs.push(g)});
    L.winds.forEach(z=>{const list=[];for(let i=0;i<9;i++)list.push(cube(world,2.4,.05,.05,live1.wind||(live1.wind=keep(new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.55}))),0,0,0));const f=L.solids.filter(s=>s.x<z.b&&s.x+s.w>z.a);live2.winds.push({z,list,y:f.length?Math.min(...f.map(s=>s.y)):0,o:0})});
    /* a gate is one post with a flag that goes up and turns green */
    L.gates.slice(1).forEach(x=>{const s=L.solids.find(q=>x>=q.x&&x<=q.x+q.w),g=grp(world,x,s?s.y:0,-1.3),m=keep(new T.MeshBasicMaterial({color:"#ffffff"}));cube(g,.12,3.5,.12,live1.basic(W.day?"#6a6a80":"#d0d4e8"),0,1.75,0);const f=cube(g,1.1,.7,.05,m,.6,1.2,0);gates.push({m,f})});
    if(PARTS&&S.L.traps)PARTS.build(S,W,id,{keep,basic:live1.basic,world,ground:(x,y)=>{const f=L.solids.filter(s=>x>=s.x&&x<=s.x+s.w&&s.y<=y).map(s=>s.y);return f.length?Math.max(...f):0}});
    boss=S.stage.boss?makeBoss(S):null;
  }
  /* presses, blades, doors and the rest (games/run-parts3d.js). Square Up has none of those */
  const PARTS=window.GN_RUNPARTS?GN_RUNPARTS.make({T,G,put,cube,grp,glow,canvasTex,reduce}):null;
  /* everything in a stage that moves by itself */
  function moveStage(S,dt){if(PARTS&&S.L.traps)PARTS.tick(S,dt);
    const t=S.t,l=live2;
    S.thin.forEach((s,i)=>{const q=l.thin[i],beat=s.beat!=null,on=S.solidNow(s);q.g.visible=!s.gone;q.g.position.set(s.x+s.w/2+(s.use&&!s.gone&&!reduce?Math.sin(t*50)*.05:0),s.y,0);if(beat){const o=on?SIM.beatSoon(s,t)?.62:1:.16;q.m.opacity=mix(q.m.opacity,o,Math.min(1,dt*14));q.e.opacity=on?1:.4}});
    S.movers.forEach((m,i)=>l.movers[i].position.set(m.x+m.w/2,m.y,0));l.bars.forEach(([g,b])=>{g.rotation.z=t*b.v});l.belts.forEach(([x,s])=>{x.offset.x=-t*s.v/1.6%1});
    l.jets.forEach(q=>{const m=SIM.jetAt(q.j,t),to=m===2?1:m===1?.16:0;q.k=mix(q.k,to,Math.min(1,dt*(m===2?18:9)));q.lamp.color.set(m?"#ff5a50":"#8a8a9a");q.q.visible=q.core.visible=q.k>.02;const h=Math.max(.01,q.j.h*q.k)*(1+Math.sin(t*23+q.j.x)*.03);q.q.scale.y=q.core.scale.y=h;q.q.position.y=q.core.position.y=h/2+.2});
    S.springs.forEach((s,i)=>{const k=s.hit>0?Math.sin(s.hit/.35*Math.PI):0;l.springs[i].scale.set(1+k*.14,1-k*.3,1+k*.14)});
    l.winds.forEach(w=>{const v=SIM.windAt(w.z,t),n=w.z.b-w.z.a;w.o+=v*dt*2.4;w.list.forEach((q,i)=>{const u=(((rnd(i)+w.o/n)%1)+1)%1;q.visible=!reduce||i<4;q.position.set(w.z.a+u*n,w.y+.8+rnd(i+20)*5.5,-1+rnd(i+40)*2.4);q.scale.x=.6+Math.abs(v)*.35})});
  }

  /* ---------- people ---------- */
  const AV=window.GN_AV,pics={};
  const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  /* until a guest's moves have loaded: the bust, with a jumpsuit in that guest's own colour underneath */
  async function guest(a,m){
    if(/^(moves|fight|stand)-/.test(m))return img("avatars/"+a.id+"/"+m+".webp");
    const s=AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="464" height="496" '),i=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s));
    const c=document.createElement("canvas");c.width=300;c.height=470;const g=c.getContext("2d"),INK="#15130e";g.lineWidth=8;g.strokeStyle=INK;g.lineJoin="round";
    [[92,-1],[158,1]].forEach(([x])=>{g.fillStyle=a.c;g.beginPath();g.roundRect(x,318,50,112,10);g.fill();g.stroke();g.fillStyle="#2a2440";g.beginPath();g.roundRect(x-8,418,66,38,14);g.fill();g.stroke();g.fillStyle="#43e0ff";g.fillRect(x+2,440,46,6)});
    g.fillStyle=a.c;g.beginPath();g.roundRect(84,240,132,100,22);g.fill();g.stroke();g.fillStyle="rgba(0,0,0,.35)";g.fillRect(88,314,124,12);g.drawImage(i,0,0,300,321);return c;
  }
  function pic(av,m){
    const k=av+m;if(pics[k])return pics[k];const p=pics[k]={tex:null,asp:.5,cut:.5};
    (async()=>{let i;if(AV.isFamily(av)||av==="sahab")i=await img(AV.src(av,m,true));else i=await guest(AV.LIST.find(a=>a.id===av)||AV.LIST[5],m);
      const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height;p.asp=w/h;p.k=AV.size(av,m,h);p.tex=new T.Texture(i);p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=4;p.tex.needsUpdate=true;
      if(m==="idle"){const c=document.createElement("canvas");c.width=60;c.height=100;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0,60,100);const d=g.getImageData(0,70,60,20).data;let best=1e9;for(let x=20;x<40;x++){let a=0;for(let y=0;y<20;y++)a+=d[(y*60+x)*4+3];a+=Math.abs(x-30)*30;if(a<best){best=a;p.cut=(x+.5)/60}}}
      p.ok=1})().catch(()=>{});return p;
  }
  const quad=(u0,v0,u1,v1,px)=>{const g=new T.PlaneGeometry(1,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++){const a=u.getX(i),b=u.getY(i);u.setXY(i,mix(u0,u1,a),mix(v0,v1,b));p.setXYZ(i,mix(u0,u1,a)-px,mix(v0,v1,b),0)}return g};
  /* Every person has a thin light line round them, and round that a thick one in their own colour, so they stand out from any sky and from each other.
     band is that colour (none for bots and bosses). rng is the part of the picture on show, so the next frame over never leaks in */
  const flat=band=>{const u={band:{value:C3(band||"#000")},on:{value:band?1:0},rng:{value:new T.Vector2(0,1)}},m=new T.MeshBasicMaterial({transparent:true,alphaTest:.25,side:T.DoubleSide,fog:false});m.userData.u=u;m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);q.fragmentShader=("uniform vec3 band;uniform float on;uniform vec2 rng;\n"+q.fragmentShader).replace("void main() {",`#ifdef USE_MAP
    float ink(vec2 p){return p.x<rng.x||p.x>rng.y||p.y<0.||p.y>1.?0.:texture2D(map,p).a;}
    #endif
    void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
    #ifdef USE_MAP
      vec2 sz=vec2(textureSize(map,0)),k=vec2(sz.y/sz.x,1.);float me=ink(vMapUv),near=0.,wide=0.;diffuseColor.a=opacity*me;
      for(int i=0;i<8;i++){float a=float(i)*.7854;near=max(near,ink(vMapUv+k*.0085*vec2(cos(a),sin(a))));}
      if(on>.5)for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=k*vec2(cos(a),sin(a));wide=max(wide,max(ink(vMapUv+d*.044),max(ink(vMapUv+d*.031),ink(vMapUv+d*.018))));}
      float line=smoothstep(.35,.75,near)*(1.-smoothstep(.3,.8,me)),far=smoothstep(.35,.75,wide)*(1.-smoothstep(.3,.8,max(me,near)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.97,.9),line);diffuseColor.rgb=mix(diffuseColor.rgb,band,far);diffuseColor.a=max(diffuseColor.a,opacity*max(line,far));
    #endif`)};return m};
  const C3=c=>new T.Color(c);
  const shade=new T.MeshBasicMaterial({map:canvasTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,"rgba(0,0,0,.6)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
  const bubT=canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,30,64,64,62);q.addColorStop(0,"rgba(160,230,255,.06)");q.addColorStop(.82,"rgba(140,220,255,.28)");q.addColorStop(.95,"rgba(230,250,255,.95)");q.addColorStop(1,"rgba(230,250,255,0)");g.fillStyle=q;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle="rgba(255,255,255,.8)";g.beginPath();g.ellipse(42,36,12,7,-.7,0,7);g.fill()});
  const HIP=.37;let men={};
  function man(p,info,i){
    const g=grp(actors),lean=grp(g),m=flat(info.color),full=put(lean,new T.PlaneGeometry(1,1),flat(info.color),0,.5,0),doll=grp(lean);
    const bub=plane(g,2.700,2.700,new T.MeshBasicMaterial({map:bubT,transparent:true,depthWrite:false,fog:false}),0,.95,.15),sh=plane(g,5.600,5.600,new T.MeshBasicMaterial({map:bubT,color:"#ff9a8a",transparent:true,depthWrite:false,fog:false}),0,.8,.2);
    const dot=put(actors,G("Plane",1,1),shade,0,0,0,[-Math.PI/2,0,0],[1.300,1,1]);dot.scale.set(1.300,.9,1);
    const ring=put(actors,G("Ring",.62,.86,32),new T.MeshBasicMaterial({color:info.color,transparent:true,opacity:.95,depthWrite:false,fog:false,side:T.DoubleSide}),0,0,0,[-Math.PI/2,0,0]);
    const tag=document.createElement("div");tag.className="rb-tag";tag.style.setProperty("--c",info.color);tag.style.setProperty("--t",info.ink);tag.textContent=info.name;tags.append(tag);
    return {g,lean,m,full,doll,bub,sh,dot,ring,tag,info,z:(i%4)*.12-.1,sq:0,turn:1,mood:"",last:null};
  }
  function dress(q){const p=pic(q.info.av,"idle");if(!p.ok||q.dressed)return;q.dressed=1;q.m.map=p.tex;q.m.needsUpdate=true;const c=p.cut,wide=g=>g.scale(p.asp,1,1);q.torso=new T.Mesh(wide(quad(0,HIP-.03,1,1,.5)),q.m);q.legs=[[0,c],[c,1]].map(([a,b])=>{const h=grp(q.doll,((a+b)/2-.5)*p.asp,HIP,-.01);const l=new T.Mesh(wide(quad(a,0,b,HIP,(a+b)/2)),q.m);l.position.y=-HIP;h.add(l);return h});q.doll.add(q.torso);q.asp=p.asp}
  /* H: Ennis standing in one whole picture, the same height as in the frames below, so nobody changes size between a run and a win */
  const actors=grp(scene),H=2.19,BIG=1.25;
  /* Dot's moving pictures are frames side by side. Each plane shows one frame, or the whole picture when f is null. They are all drawn
     facing right (-r) and facing left (-l), so nobody in the family is ever mirrored.
       walk 6 (walk, walk-l) · run 6 · jump 5: take off, going up, coming down, ready to land, landed
       fight 4 (Square Up): guard, punch, kick, knocked back · stop 3: braking, settling, standing · special 3: wind up, the move, after · dash 5: two of the dash, then slide down, sliding, up again
       hit 4: knocked back, down, getting up, and the step in the middle of a turn · use 4: platform, shield, slam, bounce (the four powers) */
  const CELL=2.3,FEET=.05,FRAMES={run:6,jump:5,stop:3,dash:5,hit:4,use:4,walk:6,special:3,moves:4,fight:4,stand:2},USE={build:0,shield:1,smash:2,ball:3};
  /* what a member of the family looks like right now: [picture, frame]. q keeps the small clocks: how long since the last turn, stop, dash, knock and power */
  function act(q,p,S,dt,run,air,fly){
    const way=p.face<0?"-l":"-r",st=p.st,go=!!p.in&&!!p.on&&Math.abs(p.in.x)>.15,sp=Math.abs(p.vx),dash=p.smash>0&&!p.slam,c=q.c||(q.c={face:p.face,turn:9,stop:9,slide:9,hit:9,up:9,st,skin:p.skin,top:0});
    ["turn","stop","slide","hit","up"].forEach(k=>{c[k]+=dt});
    if(p.face!==c.face){c.face=p.face;if(run&&!air)c.turn=0}
    if(c.dash&&!dash&&!air)c.slide=0;c.dash=dash;
    if(st==="bub"&&c.st!=="bub"||p.skin<c.skin)c.hit=0;if(st==="on"&&c.st==="bub")c.up=0;c.st=st;c.skin=p.skin;
    if(run&&go){c.top=Math.max(sp,c.top*.96);c.stop=9}else if(!air&&!go&&c.top>2.6&&c.stop>8){c.stop=0;c.top=0}
    if(p.show>0)return ["special"+way,p.show>.72?0:p.show>.16?1:2];
    /* Square Up (games/brawl-sim.js) says which drawing it wants */
    if(p.pose)return p.pose;
    if(st==="bub")return c.hit<.45?["hit"+way,0]:["shock",null];
    if(dash)return ["dash"+way,p.smash>.24?0:1];
    if(p.slam&&air)return ["use"+way,2];
    if(c.hit<.4&&air)return ["hit"+way,0];
    if(p.cd>0&&p.cd0-p.cd<.32&&p.power!=="smash")return ["use"+way,USE[p.power]];
    if(c.up<1.1&&!air&&!go)return ["hit"+way,c.up<.65?1:2];
    if(c.slide<.42&&!air)return ["dash"+way,c.slide<.08?2:c.slide<.3?3:4];
    if(fly)return ["jump"+way,q.fly<.07&&p.vy>0?0:p.vy>1.5?1:p.vy>-7?2:3];
    if(!run&&!air&&q.land>0)return ["jump"+way,4];
    if(S.won&&!air)return ["win",null];
    if(c.turn<.12&&!air)return ["hit"+way,3];
    if(run&&go||run&&c.stop>.5){const quick=sp>(q.fast?3:4.2);q.fast=quick;return quick?["run"+way,Math.floor(p.run/3.8*6)%6]:[p.face<0?"walk-l":"walk",Math.floor(p.run*2.2)%6]}
    q.fast=false;return ["stop"+way,c.stop<.13?0:c.stop<.26?1:2];
  }
  /* the guests have these drawings for each way they face: moves 4 (both feet down, push, stride, jump), fight 4 (as the family's)
     and stand 2 (breathing in and out) */
  function guestAct(q,p,run,air,fly,t){
    const w=p.pose&&p.pose[0]||"",side=w.endsWith("-r")?"-r":p.face<0||w.endsWith("-l")?"-l":"-r",way="moves"+side,k=w.split("-")[0],n=p.pose&&p.pose[1];
    if(k==="fight"&&pic(q.info.av,w).ok)return p.pose;
    if(w&&k==="hit"&&p.on&&pic(q.info.av,"fight"+side).ok)return ["fight"+side,3];
    if(w)return [way,k==="dash"||k==="fight"&&(n===1||n===2)?2:k==="jump"||k==="use"&&n>1||k==="hit"&&!p.on?3:0];
    if(p.show>0)return [way,p.show>.72?0:p.show>.16?2:0];
    if(p.st==="bub"||p.slam&&air||fly)return [way,3];
    if(p.smash>0)return [way,2];
    if(!run&&pic(q.info.av,"stand"+side).ok)return ["stand"+side,!reduce&&(t*.55+q.z*3)%1>.5?1:0];
    return [way,run?Math.floor(p.run/3.8*5)%3:0];
  }
  /* asp is how wide one frame is next to its height. The plane is a little bigger than the drawing, so the line round it has room */
  const PAD=.055;
  function frame(mesh,f,n,asp=1){const k=(f==null?"":f+"/"+n)+"@"+asp.toFixed(3);if(mesh.f===k)return;mesh.f=k;const u=mesh.geometry.attributes.uv,q=mesh.geometry.attributes.position,a=f==null?0:f/n,b=f==null?1:(f+1)/n,px=PAD/asp,pu=px*(b-a);
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,y],i)=>{q.setXY(i,x*(.5+px),y*(.5+PAD));u.setXY(i,x<0?a-pu:b+pu,y<0?-PAD:1+PAD)});u.needsUpdate=q.needsUpdate=true;mesh.material.userData.u.rng.value.set(a,b)}
  function pose(q,p,S,dt,ground){
    const t=S.t,st=p.st;q.g.visible=q.dot.visible=st!=="bench";q.ring.visible=false;q.tag.hidden=st==="bench";if(st==="bench")return;dress(q);
    const run=st==="on"&&p.on&&Math.abs(p.vx)>.8,air=st==="on"&&!p.on;q.fly=air?(q.fly||0)+dt:0;const fly=q.fly>.05||air&&Math.abs(p.vy)>3,fam=q.info.fam;
    const [mood,fr]=fam?act(q,p,S,dt,run,air,fly):guestAct(q,p,run,air,fly,t);
    const pc=mood&&pic(q.info.av,mood),useFull=!!(pc&&pc.ok);q.full.visible=useFull;q.doll.visible=!useFull;
    if(useFull){if(q.mood!==mood){q.mood=mood;q.full.material.map=pc.tex;q.full.material.needsUpdate=true}
      const n=fr==null?1:FRAMES[mood.split("-")[0]],cell=n>1&&mood.slice(0,4)!=="walk",h=cell?CELL*AV.cell(q.info.av,mood):H*pc.k;frame(q.full,fr,n,pc.asp/n);
      q.full.scale.set(h*pc.asp/n,h,1);q.full.position.y=h/2-(cell?h*FEET:0)}
    q.doll.scale.setScalar(fam?H*AV.tall(q.info.av):1.95);
    if(q.legs){const s=Math.sin(p.run*2.300)*(run?.62:0);const k=air?.35:0;q.legs[0].rotation.z=s+k;q.legs[1].rotation.z=-s-k*.4}
    q.land=Math.max(0,(q.land||0)-dt);if(q.wasOn===false&&p.on){q.sq=1;q.land=.24}q.wasOn=!!p.on;q.sq=Math.max(0,q.sq-dt*6);
    const bob=run&&!useFull?Math.abs(Math.sin(p.run*2.300))*.1:0,still=st==="on"&&!run&&!air&&!(p.show>0)&&!reduce,sq=(still?Math.sin(t*2.7+q.z*23)*.016:0)+q.sq*.16-(air?clamp(p.vy*.006,-.08,.08):0);
    q.turn+=(p.face-q.turn)*Math.min(1,dt*20);q.lean.scale.set((useFull?1:Math.abs(q.turn)<.12?.12*p.face:q.turn)*(1+sq),1-sq,1);q.lean.position.y=bob;q.lean.rotation.z=st==="bub"?Math.sin(t*2+q.z*9)*.35:p.slam||useFull?0:-clamp(p.vx,-14,14)*.018;
    /* leaning into a punch, or tumbling through the air round your own middle */
    if(p.rot){q.lean.rotation.z+=p.rot;const a=q.lean.rotation.z,k=Math.abs(p.rot)>.5?.85:0;q.lean.position.x=Math.sin(a)*k;q.lean.position.y=bob+(1-Math.cos(a))*k}else q.lean.position.x=0;
    q.g.position.set(p.x,p.y,q.z);q.g.scale.setScalar(p.show>0?BIG+.25*Math.sin(Math.min(1,p.show/.9)*Math.PI):BIG);const op=p.inv>0&&st==="on"?.68+.24*Math.cos(t*9):1;q.full.material.opacity=op;q.m.opacity=op;
    q.bub.visible=st==="bub";q.sh.visible=p.shield>0;if(p.shield>0){const k=1+Math.sin(t*10)*.03;q.sh.scale.set(5.600*k,5.600*k,1)}
    const gy=ground(p.x,p.y);q.dot.visible=gy!=null&&st==="on";if(gy!=null){q.dot.position.set(p.x,gy+.03,q.z);const k=clamp(1-(p.y-gy)*.13,.35,1);q.dot.scale.set(1.300*k,.9*k,1);q.ring.position.set(p.x,gy+.05,q.z);q.ring.scale.set(1.25*k,1*k,1)}q.ring.visible=q.dot.visible
  }

  /* ---------- Sahab ---------- */
  const cat=grp(scene),catP=put(cat,new T.PlaneGeometry(1,1),flat("#ffffff"),0,0,.1),coil=grp(cat);for(let i=0;i<4;i++)put(coil,G("Torus",.55,.07,6,16),"#c9d0e8",0,.12+i*.15,0,[Math.PI/2,0,0]);put(coil,G("Cylinder",.75,.75,.12,16),glow("#43e0ff"),0,.72,0);
  const twins=[0,1,2].map(()=>{const m=new T.Mesh(catP.geometry,catP.material);m.visible=false;scene.add(m);return m});
  const showKit={G,put,cube,grp,glow,see:(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,fog:false}),sheet(g,w,h,draw){const W=Math.round(w*64),H2=Math.round(h*64),t=canvasTex(W,H2,x=>draw(x,W,H2)),m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});return put(g,new T.PlaneGeometry(w,h),m,0,0,0)}},SHOW=window.GN_RUNSHOW,MV=window.GN_MOVES;
  const WEAR=Object.fromEntries(Object.keys(SHOW.WEAR).map(k=>{const g=grp(cat);g.visible=false;return [k,{g,tick:SHOW.WEAR[k](showKit,g)}]}));
  const deckG=grp(scene);cube(deckG,1,.22,2.600,"#2a2348",0,-.14,0);cube(deckG,1,.08,.06,glow("#43e0ff"),0,-.1,1.320);cube(deckG,1,.08,.06,glow("#c06aff"),0,-.24,1.320);
  const zz=plane(cat,1.400,.7,text("Z z z",2,1,"#ffffff"),.7,1.500,.1);
  const FORM={big:"big",magnet:"magnet",lives:"nine",copy:"copycat"};
  function drawCat(S){
    const c=S.cat,pad=c.mode==="pad"&&c.set&&!c.nap,moving=Math.abs(c.x-(cat.lx||0))>.004;cat.lx=c.x;
    /* running and jumping, right or left, as Dot drew them */
    const quick=c.mode==="board"&&c.go||moving&&(c.mode==="fetch"||S.on().some(p=>Math.abs(p.vx)>4)&&c.mode==="follow"),dy=c.y-(cat.ly==null?c.y:cat.ly),way=c.face<0?"-l":"-r";cat.ly=c.y;cat.air=c.deck?0:Math.abs(dy)>.03?.12:Math.max(0,(cat.air||0)-1/60);
    /* a short stop after a run, and a step to turn round */
    const dt=1/60;if(c.face!==cat.face){cat.face=c.face;cat.tn=moving?.14:0}cat.tn=Math.max(0,(cat.tn||0)-dt);if(quick&&!c.deck)cat.st=.4;else if(moving)cat.st=Math.min(cat.st||0,.4);else cat.st=Math.max(0,(cat.st||0)-dt);
    /* standing still in a form, she is Dot's drawing of that form. On the move she runs as always, with the form's colour and kit on */
    const still=c.form&&FORM[c.form]&&!moving&&!pad&&!c.nap&&!(cat.air>0)&&pic("sahab","form-"+FORM[c.form]+way),posed=!!(still&&still.ok);
    const m=c.nap&&c.set?"nap":posed?"form-"+FORM[c.form]+way:cat.air>0&&moving?"jump"+way:cat.tn>0?"hit"+way:quick?(c.mode==="fetch"?"dash":"run")+way:moving?c.face<0?"walk-l":"walk":c.spring>0?"win":cat.st>0&&!pad||c.face<0&&!pad?"stop"+way:"idle",p=pic("sahab",m),
      n=FRAMES[m.split("-")[0]]||1,cell=n>1&&m.slice(0,4)!=="walk",h=cell?CELL:m==="nap"?.75:posed?1.3:1.150;
    if(p.ok){if(catP.material.map!==p.tex){catP.material.map=p.tex;catP.material.needsUpdate=true}
      frame(catP,n===1?null:n===5?dy>0?1:2:n===4?3:n===3?cat.st>.26?0:cat.st>.12?1:2:m.startsWith("dash")?Math.floor(Math.abs(c.x)*.7)%2:Math.floor(c.deck?S.t*9:Math.abs(c.x)*(cell?1.9:2.2))%6,n,p.asp/n);cat.h=h;cat.n=n;cat.cell=cell;cat.asp=p.asp}
    coil.visible=pad;{const q=1/(cat.k||c.small||1);coil.scale.set(c.small?q:1,(pad?(c.spring>0?1.900:1+Math.sin(S.t*6)*.05):1)*(c.small?q:1),c.small?q:1)}zz.visible=!!(c.nap&&c.set);zz.position.y=1.300+Math.sin(S.t*2)*.12;
    /* one of that cat's forms: the line round Sahab takes its colour, and what goes with it appears */
    const F=c.form?MV.form(c.form):null,sm=c.small||0,want=sm?(c.form==="big"?2.35:F?.74:sm):F?(c.form==="big"?2.35:1.2):1;/* in Run It Back she is cat sized (Big Sahab stays big), without the thick line the people have, and always behind them */catP.material.userData.u.on.value=sm&&!F?0:1;cat.k=mix(cat.k||want,want,Math.min(1,.12));catP.material.userData.u.band.value.set(F?F.c:"#ffffff");
    Object.keys(WEAR).forEach(k=>{WEAR[k].g.visible=c.form===k&&!c.nap&&!posed});if(WEAR[c.form])WEAR[c.form].tick(S.t,(cat.h||1.150)*(c.form==="big"?.5:.8));cat.scale.setScalar(cat.k);
    const lift=pad?.76*coil.scale.y:0,H1=cat.h||1.15;catP.scale.set(H1*(cat.asp||1)/(cat.n||1),H1,1);catP.position.set(0,H1/2+lift-(cat.cell?H1*FEET:0),c.deck?-.9:.12);cat.position.set(c.x+(c.deck?c.deck.w*.36:0),c.y,sm?-.5:.1);
    deckG.visible=!!c.deck;if(c.deck){deckG.position.set(c.x,c.y,0);deckG.scale.x=c.deck.w}
    /* Copycat: two more of the same cat, running along */
    const cp=c.form==="copy"&&!c.nap?S.copies():[];twins.forEach((q,i)=>{const a=cp[i];q.visible=!!a&&p.ok;if(a){q.material=catP.material;const z=sm?cat.k:1;q.scale.copy(catP.scale).multiplyScalar(z);q.position.set(a[0],a[1]+catP.position.y*z,(sm?-.5:.05)-i*.1)}});
  }

  /* ---------- bots, balls, steps, records, stars ---------- */
  /* Dot's drawings of the bots and the bosses: frames side by side, all facing left, so they turn over when they go the other way */
  const art={},artOf=(f,n)=>{const p=art[f]||(art[f]={n});if(!p.tex){p.tex=new T.TextureLoader().load("games/art/"+f+".webp",()=>{p.ok=1});p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=4}return p};
  const drawn=(g,p,i,size,foot)=>{const m=flat();m.map=p.tex;const q=put(g,new T.PlaneGeometry(1,1),m,0,size/2-size*foot,0,null,size);frame(q,i,p.n);return q};
  const BOTS={crawl:[0,1.5,.04],fly:[1,1.6,.04],scrap:[2,1.35,.5],hop:[3,1.45,.04],dash:[0,1.55,.04],tank:[0,2.05,.04],gun:[3,1.45,.04]};
  const EYE=glow("#ff3a4a");
  const eyes=(g,y,z,m,s=1)=>[-1,1].forEach(k=>put(g,G("Sphere",.09,8,6),m||EYE,k*.17*s-.05,y,z));
  const MAKE={
    crawl(g){put(g,G("Sphere",.55,12,8,0,Math.PI*2,0,Math.PI/2),"#e8803a",0,.22,0);put(g,G("Cylinder",.62,.62,.16,14),"#3a3358",0,.2,0);[-.35,.35].forEach(x=>put(g,G("Cylinder",.17,.17,.9,10),"#1c1830",x,.15,0,[Math.PI/2,0,0]));eyes(g,.45,.5);put(g,G("Cylinder",.03,.03,.4,5),"#3a3358",0,.9,0);put(g,G("Sphere",.08,8,6),glow("#ffd23a"),0,1.120,0)},
    spike(g){put(g,G("Icosahedron",.5,0),"#8a2f4a",0,.5,0);for(let i=0;i<7;i++){const a=-.3+i/6*(Math.PI+.6);put(g,G("Cone",.14,.45,5),"#f0f2ff",Math.cos(a)*.6,.5+Math.sin(a)*.6,0,[0,0,a-Math.PI/2])}put(g,G("Cone",.14,.4,5),"#f0f2ff",0,.6,.55,[Math.PI/2,0,0]);eyes(g,.5,.48,glow("#ffd23a"),1.300)},
    fly(g){put(g,G("Cylinder",.3,.62,.3,12),"#4fae9a",0,.45,0);put(g,G("Sphere",.3,10,8),"#c8fff0",0,.65,0);eyes(g,.42,.55);const r=grp(g,0,1.080,0);cube(r,1.300,.04,.14,"#f0f2ff",0,0,0);g.userData.spin=r},
    hop(g){for(let i=0;i<3;i++)put(g,G("Torus",.22,.05,5,12),"#c9d0e8",0,.1+i*.12,0,[Math.PI/2,0,0]);cube(g,.8,.62,.7,"#c04a8a",0,.75,0);eyes(g,.8,.37,glow("#ffd23a"));cube(g,.5,.08,.04,"#1c1830",0,.58,.36)},
    scrap(g){const r=grp(g,0,.5,0);put(r,G("Icosahedron",.5,0),"#8a7a9a",0,0,0);for(let i=0;i<6;i++)cube(r,.3,.3,.3,["#c98c54","#5a6a9a","#c04a4a"][i%3],Math.cos(i)*.42,Math.sin(i*1.700)*.42,Math.sin(i)*.3,[i,i,0]);put(r,G("Torus",.52,.05,5,14),glow("#ff5a5a"),0,0,0);g.userData.roll=r}
  };
  if(PARTS)Object.keys(PARTS.BOTS).forEach(k=>{MAKE[k]=k==="gun"?MAKE.hop:MAKE.crawl});
  /* the drawing when it has loaded, the shape until then. The spiky one stays a shape: it has to look like something nobody should land on */
  Object.keys(BOTS).forEach(k=>{const shape=MAKE[k],[i,size,foot]=BOTS[k];artOf("bots",4);artOf("bots-r",4);MAKE[k]=g=>{const p=artOf("bots",4);if(!p.ok)return shape(g);g.userData.ways=[p,artOf("bots-r",4)];
    if(k==="scrap"){const r=grp(g,0,.5,0);g.userData.ball=drawn(r,p,i,size,foot);g.userData.roll=r}else g.userData.pic=drawn(g,p,i,size,foot);if(PARTS&&PARTS.BOTS[k])PARTS.BOTS[k](g)}});
  /* one drawing for each way it faces. Until the one that faces right has loaded, the other is turned round */
  function faceWay(q,ways,right,size){const r=ways[1].ok&&right,p=ways[r?1:0];if(q.material.map!==p.tex){q.material.map=p.tex;q.material.needsUpdate=true}q.scale.x=right&&!r?-size:size}
  const live=new Map();let frameNo=0;
  function thing(o,make1){let g=live.get(o);if(!g){g=grp(scene);make1(g);live.set(o,g)}g.userData.f=frameNo;return g}
  function sweep(){live.forEach((g,o)=>{if(g.userData.f!==frameNo){scene.remove(g);live.delete(o);if(g.userData.own)g.traverse(q=>{if(q.material&&!q.material.isMeshStandardMaterial&&q.material.transparent){if(q.material.map)q.material.map.dispose();q.material.dispose()}})}})}
  const recG=(()=>{const N=320,a=new T.InstancedMesh(G("Cylinder",.3,.3,.08,20),new T.MeshStandardMaterial({color:"#ffcf4a",emissive:"#c88a1c",emissiveIntensity:.9,roughness:.25,metalness:.5}),N),b=new T.InstancedMesh(G("Cylinder",.12,.12,.1,14),new T.MeshBasicMaterial({color:"#3a2a20",fog:false}),N);[a,b].forEach(m=>{m.frustumCulled=false;scene.add(m)});return [a,b]})();
  const Q2=new T.Quaternion(),tip=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),none=V3(0,0,0),one=V3(1,1,1);
  function records(S){S.recs.forEach((r,i)=>{Q.setFromEuler(E3.set(0,S.t*1.500+i*.2,0));Q2.copy(Q).multiply(tip);const s=r.by?none:one,p=V3(r.x,r.y,0);M4.compose(p,Q2,s);recG[0].setMatrixAt(i,M4);recG[1].setMatrixAt(i,M4)});recG.forEach(m=>{m.count=S.recs.length;m.instanceMatrix.needsUpdate=true})}

  /* ---------- sparks ---------- */
  const PN=220,bits=[],spark=new T.InstancedMesh(G("Box",1,1,1),new T.MeshBasicMaterial({fog:false}),PN);spark.frustumCulled=false;scene.add(spark);for(let i=0;i<PN;i++){spark.setMatrixAt(i,M4.makeScale(0,0,0));spark.setColorAt(i,C.set("#fff"))}let pi=0;
  function burst(x,y,cols,n,v=5){if(reduce)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.300,s=v*(.4+Math.random());bits[pi]={x,y,z:Math.random()*.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s+2,t:.7,s:.08+Math.random()*.14};spark.setColorAt(pi,C.set(cols[i%cols.length]));pi=(pi+1)%PN}if(spark.instanceColor)spark.instanceColor.needsUpdate=true}
  function sparks(dt){for(let i=0;i<PN;i++){const b=bits[i];if(!b||b.t<=-1)continue;b.t-=dt;if(b.t<=0){b.t=-1;spark.setMatrixAt(i,M4.makeScale(0,0,0));continue}b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const s=b.s*Math.min(1,b.t*3);M4.makeScale(s,s,s);M4.setPosition(b.x,b.y,b.z);spark.setMatrixAt(i,M4)}spark.instanceMatrix.needsUpdate=true}

  /* ---------- the bosses: built in games/run-worlds.js, acted out here ---------- */
  let boss=null;
  /* two big cartoon eyes. Call what comes back with "", "mad", "dizzy" or "out" */
  function face(g,y,z,s){
    const e=[-1,1].map(k=>{const q=grp(g,k*.36*s,y,z),p=put(q,G("Sphere",.13,10,8),glow("#15131e"),0,0,.17,null,s);put(q,G("Sphere",.3,14,10),glow("#ffffff"),0,0,0,null,[s,s*1.15,.5]);const b=cube(q,.62*s,.13*s,.12,"#2a2030",0,.4*s,.12);const x=grp(q,0,0,.2);[-1,1].forEach(r=>cube(x,.5*s,.09*s,.05,glow("#15131e"),0,0,0,[0,0,r*.78]));return {q,p,b,x,k}});
    return m=>e.forEach(o=>{const t=performance.now()/1000;o.x.visible=m==="out";o.p.visible=m!=="out";o.p.position.x=m==="dizzy"?Math.cos(t*7+o.k)*.12*s:-.05*s;o.p.position.y=m==="dizzy"?Math.sin(t*7+o.k)*.14*s:0;o.b.rotation.z=m==="mad"?o.k*.5:m==="dizzy"?-o.k*.35:o.k*.16;o.b.position.y=(m==="mad"?.27:.4)*s});
  }
  const kit={G,put,cube,grp,glow,root:null,A:null,face:null};
  /* eleven bosses as Dot drew them: waiting, attacking and beaten, facing left and (-r) facing right. [how tall, in the game's metres, how much of the 512 canvas the waiting drawing fills] */
  const DRAWN={clamp:[3,309],feedback:[4.1,429],conch:[3.4,392],frost:[3.5,345],claws:[2.8,281],macaw:[3.4,396],skillet:[3.1,383],cyclone:[4.1,459],lag:[3.9,410],mane:[3.7,325],danfo:[3.9,418]};
  const ATTACK=["charge","waves","low","high","roll","heat","pull","gust","dive","slam","rain","digup"];
  function drawnBoss(g,lean,ID,A){
    const [tall,px]=DRAWN[ID],size=tall*512/px,p=artOf("boss-"+ID,3),ways=[p,ID==="danfo"?{}:artOf("boss-"+ID+"-r",3)],q=drawn(lean,p,0,size,22/512),cable=ID==="clamp"?cube(g,.14,1,.14,"#2a2440",0,0,-.1):null;let aside=0;
    return {g,lean,fs:[],yaw:0,tick(b,S,dt){
      const m=b.mode,down=m==="dead"||m==="stuck"||m==="hot";frame(q,down?2:ATTACK.includes(m)&&b.t>.12||(m==="aim"||m==="hop")&&b.k?1:0,3);
      g.rotation.y=0;lean.rotation.z=down?0:lean.rotation.z*.6;faceWay(q,ways,b.side<0,size);if(m==="dead")q.material.opacity=clamp(3.4-b.t,0,1);
      /* Big Clamp hangs from the crane, and climbs down to the junk pile to pull and to throw. That is also where he can be hit when he's worn out */
      if(cable){aside=mix(aside,m==="hot"||m==="pull"||m==="roll"?1:0,Math.min(1,dt*6));g.position.x=mix(g.position.x,A.b-2.2,aside);g.position.y=mix(g.position.y,A.y,aside);cable.visible=m!=="dead";const h=Math.max(.1,A.y+14-g.position.y-2);cable.scale.y=h;cable.position.set(size*.12,2+h/2,-.1)}
    }};
  }
  function makeBoss(S){
    const D={root:grp(world),faces:[],who:[]},ID=S.stage.boss.id,def=S.stage.boss;D.root.visible=false;
    const one=()=>{const g=grp(D.root),lean=grp(g),fs=[];if(DRAWN[ID])return drawnBoss(g,lean,ID,S.A);kit.root=D.root;kit.A=S.A;kit.face=(...a)=>{const f=face(...a);fs.push(f);return f};const tick=WD.BOSS[ID](kit,lean,S.A);return {g,lean,fs,tick,yaw:-.5}};
    D.me=one();D.fakes=def.moves.flat().includes("blink")?[one(),one()]:[];
    const see=(c,o)=>keep(new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,fog:false}));
    D.warn=put(D.root,G("Ring",.72,1,32),see("#ff3a4a",.8),0,0,0,[-Math.PI/2,0,0]);D.lane=cube(D.root,1,.06,2.4,see("#ff5a5a",.35),0,0,0);
    D.mark=grp(D.root);put(D.mark,G("Cone",.42,.75,4),glow("#7dff8a"),0,.4,0,[Math.PI,.78,0]);D.stars=[0,1,2].map(()=>put(D.root,G("Octahedron",.2,0),glow("#ffe27a"),0,0,0));
    D.lines=[];for(let i=0;i<12;i++)D.lines.push(cube(D.root,2,.06,.06,see("#ffffff",.6),0,0,0));D.o=0;return D;
  }
  function drawBoss(S,dt){
    const D=boss,A=S.A;if(!D)return;D.root.visible=S.cam.x>A.a-34;if(!D.root.visible)return;
    const def=S.stage.boss,b=S.boss||{mode:"wait",cx:def.id==="clamp"?A.mid:A.x-4.500,cy:A.y+(def.id==="clamp"?6.500:def.fly?4:0),t:0,q:0,side:1,hp:1,max:1,flash:0},t=S.t,m=b.mode,dead=m==="dead",wk=S.boss&&S.weak(),k=Math.min(1,dt*9);
    const up=m==="charge"&&b.t<1||m==="heat",q=D.me,act=(q,x,y,bend)=>{q.g.position.set(x,y,-.7);q.yaw=mix(q.yaw,def.id==="clamp"?0:-b.side*.6,k);q.g.rotation.y=q.yaw;q.lean.rotation.z=bend;if(q.tick)q.tick(b,S,dt);q.fs.slice(0,1).forEach(f=>f(dead?"out":wk&&m!=="hot"?"dizzy":up||b.q||m==="charge"?"mad":""))};
    const y=dead?Math.max(A.y-1.500,b.cy-Math.max(0,b.t-1)*1.200):b.cy;act(q,b.cx,y,dead?Math.min(1.300,b.t*1.500)*.9:up?Math.sin(t*38)*.05:m==="charge"?b.side*.16:m==="stuck"?Math.sin(t*6)*.07:Math.sin(t*2.200)*.025);
    const pop=b.flash>0?1+b.flash*.7:1,br=m==="stuck"?1+Math.sin(t*6)*.03:1+Math.sin(t*3)*.012;q.lean.scale.set(pop/br,pop*br,pop);q.g.visible=!(dead&&b.t>3.600);
    D.fakes.forEach((f,i)=>{const x=b.fakes&&b.fakes[i];f.g.visible=x!=null;if(x!=null){act(f,x,b.cy,Math.sin(t*2.200+i)*.025);f.lean.scale.set(1+Math.sin(t*31+i*2)*.03,1,1)}});
    const drop=m==="aim"||m==="hop"||m==="slam",dig=(m==="dig"||m==="digup")&&b.cy<A.y-.6;D.warn.visible=drop||dig;D.warn.position.set(b.cx,A.y+.08,0);D.warn.material.opacity=.6+.3*Math.sin(t*9);D.warn.scale.setScalar(def.w*(drop?1.700-Math.min(.6,b.t*.4):1.200));
    const lane=m==="charge"&&b.t<1;D.lane.visible=lane;if(lane){const to=b.side>0?A.a:A.b;D.lane.position.set((b.cx+to)/2,A.y+.05,0);D.lane.scale.x=Math.abs(b.cx-to)}
    D.mark.visible=!!wk;if(wk){D.mark.position.set(wk.x,wk.y+wk.h+1.350+Math.sin(t*7)*.22,0);D.mark.rotation.y=t*2}D.stars.forEach((s,i)=>{s.visible=!!wk;if(wk)s.position.set(wk.x+Math.cos(t*4+i*2.100)*1.300,wk.y+wk.h+.65,Math.sin(t*4+i*2.100)*.7)});
    const v=S.pull||S.wind||0;D.o+=v*dt*.12;D.lines.forEach((l,i)=>{l.visible=!!v&&(!reduce||i<4);const u=(((rnd(i)+D.o)%1)+1)%1;l.position.set(A.a+u*(A.b-A.a),A.y+.5+rnd(i+3)*4.500,rnd(i+9)*2-1)});
    if(dead&&b.t<2.600&&Math.random()<dt*9)burst(b.cx+(Math.random()-.5)*3,A.y+1+Math.random()*3,["#ffd23a","#ff8a4a","#fff"],10,6);
  }
  /* what a boss sends at you. Everything shows where it will be before it can hurt */
  const HAZ={
    wave(g){const m=glow("#ff6a4a");put(g,G("Cone",.55,1,4),m,0,.42,0,[0,.78,0]);[-1,1].forEach(k=>put(g,G("Cone",.4,.7,4),glow("#ffb04a"),0,.3,k*.8,[0,.78,0]))},
    drop(g){g.userData.ring=put(g,G("Ring",.6,.85,28),new T.MeshBasicMaterial({color:"#ff3a4a",transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}),0,.07,0,[-Math.PI/2,0,0]);g.userData.rock=put(g,G("Icosahedron",.62,0),"#ff9a5a",0,9,0)},
    beam(g){g.userData.m=new T.MeshBasicMaterial({color:"#ff5a5a",transparent:true,depthWrite:false,fog:false});g.userData.b=cube(g,1,1,1.600,g.userData.m,0,0,0)}
  };
  function drawHaz(S){
    const A=S.A;S.haz.forEach(h=>{const g=thing(h,HAZ[h.k]),u=g.userData;
      if(h.k==="wave")g.position.set(h.x,h.y,0);
      else if(h.k==="drop"){g.position.set(h.x,A.y,0);const d=h.t-.95,y=9-16*Math.max(0,d);u.ring.scale.setScalar(d<0?1.500-h.t*.5:1);u.ring.material.opacity=d<.6?.9:0;u.rock.visible=y>-.3;u.rock.position.y=Math.max(.3,y)+(d<0?3-h.t*3:0);u.rock.rotation.set(h.t*4,h.t*3,0)}
      else{const on=h.t>1.050&&h.t<1.350,lo=h.hi?2.500:0,hi=h.hi?4.300:.85;g.position.set(A.mid-.8,A.y+(lo+hi)/2,0);u.b.scale.set(A.b-A.a+2,(hi-lo)*(on?1:.8),on?1.600:.4);u.m.color.set(on?"#fff0b0":"#ff5a5a");u.m.opacity=on?.92:h.t>1.350?0:.16+h.t*.22}
    });
  }

  /* ---------- the frame ---------- */
  let swing=0,ride=0,w=0,h=0,focus=null,near2=0;const foc=new T.Vector3();
  function start(S,infos){
    build(S);
    Object.values(men).forEach(q=>{actors.remove(q.g,q.dot,q.ring);q.tag.remove()});men={};
    S.order.forEach((p,i)=>{men[p]=man(S.players[p],infos[p],i);(infos[p].fam?["idle","win","shock",...(infos[p].more||[]),"surge","walk","walk-l",...["run","jump","stop","dash","hit","use"].flatMap(m=>[m+"-r",m+"-l"])]:["idle","moves-r","moves-l","stand-r","stand-l",...(infos[p].more||[])]).forEach(m=>pic(infos[p].av,m))});["idle","walk","walk-l","run-r","run-l","jump-r","jump-l","stop-r","stop-l","hit-r","hit-l","dash-r","dash-l","win","nap","surge","power"].forEach(m=>pic("sahab",m));
    swing=ride=near2=0;focus=null;
  }
  function size(){const a=box.clientWidth,b=box.clientHeight;if(!a||!b)return false;if(a!==w||b!==h){w=a;h=b;R.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix()}return true}
  const pA=new T.Vector3(),pB=new T.Vector3(),lA=new T.Vector3(),lB=new T.Vector3();let slow=0;
  function draw(S,dt){
    if(!size())return;frameNo++;const t0=performance.now();
    const fl=[...S.L.solids,...S.thin.filter(S.solidNow),...S.movers,...S.steps];if(S.cat.deck)fl.push(S.cat.deck);
    const ground=(x,y)=>{let v=null;for(const s of fl)if(x>s.x&&x<s.x+s.w&&s.y<=y+.3&&(v==null||s.y>v))v=s.y;return v};
    S.order.forEach(p=>{const q=men[p];if(q)pose(q,S.players[p],S,dt,ground)});drawCat(S);records(S);
    moveStage(S,dt);
    S.bots.forEach(b=>{const near=Math.abs(b.x-S.cam.x)<30;if(!near)return;const g=thing(b,MAKE[b.k]),u=g.userData;g.position.set(b.x,b.y,0);if(u.ball)faceWay(u.ball,u.ways,b.v>0,u.ball.scale.y);if(u.pic){faceWay(u.pic,u.ways,b.v>0,u.pic.scale.y);if(!reduce&&b.k!=="hop")u.pic.rotation.z=S.calm>0?0:Math.sin(S.t*(b.k==="fly"?5:11)+b.x*2)*.05;u.pic.material.color.set(S.calm>0?"#7fb8ff":u.tint||"#ffffff")}else g.rotation.y=b.k!=="hop"&&b.k!=="fly"&&b.k!=="scrap"?(b.v<0?-.5:.5):b.k==="hop"?(b.v<0?-.35:.35):0;if(u.spin)u.spin.rotation.y=S.t*22;if(u.roll)u.roll.rotation.z-=b.v*dt*2;if(b.k==="hop")g.scale.y=b.y>b.y0+.05?1.100:.92+.08*Math.sin(b.t*8);if(PARTS)PARTS.bot(b,g,S)});
    if(PARTS&&S.shots)S.shots.forEach(b=>{const g=thing(b,g=>PARTS.shot(g));g.position.set(b.x,b.y,0);g.scale.x=b.v>0?-1:1});
    S.balls.forEach(b=>{if(b.big){const g=thing(b,g=>(SHOW.BIG[b.prop]||SHOW.BIG.ball)(showKit,g));g.position.set(b.x,b.y,.2);g.scale.x=b.vx<0?-1:1;if(g.userData.roll)g.userData.roll.rotation.z-=dt*9;return}const g=thing(b,g=>{put(g,G("Sphere",.27,14,10),"#5ab8ff",0,0,0);put(g,G("Torus",.27,.025,5,18),glow("#0b1a3a"),0,0,0);put(g,G("Torus",.27,.025,5,18),glow("#0b1a3a"),0,0,0,[0,Math.PI/2,0])});g.position.set(b.x,b.y,0);g.rotation.z-=dt*12});
    /* what a special move brings with it */
    S.fx.forEach(f=>{const c=men[f.pid]?men[f.pid].info.color:"#ffd23a",g=thing(f,g=>{g.userData.own=1;g.userData.tick=(SHOW.PROP[f.k]||SHOW.PROP.ball)(showKit,g,c);g.userData.ring=put(g,G("Ring",.86,1,48),showKit.see(c,.9),0,.12,0,[-Math.PI/2,0,0])}),u=Math.min(1,f.t/SHOW.secs);g.position.set(f.x,f.y,0);g.scale.x=f.face<0&&f.k==="grid"?-1:1;g.userData.tick(u);const r=g.userData.ring;r.scale.setScalar(1+u*13);r.material.opacity=.9*(1-u)});
    S.steps.forEach(s=>{const g=thing(s,g=>{if(s.road){cube(g,s.w,.3,2.500,showKit.see("#f5c518",.62),0,-.15,0);cube(g,s.w,.08,.07,glow("#ffffff"),0,-.03,1.270);for(let i=0;i<4;i++)cube(g,.05,.02,2.500,glow("#fff6c8"),(i-1.5)*s.w/4,.01,0);return}cube(g,s.w,.26,2.200,new T.MeshBasicMaterial({color:"#ffd23a",transparent:true,opacity:.75,fog:false}),0,-.13,0);cube(g,s.w,.06,.06,glow("#fff"),0,-.02,1.120)});g.position.set(s.x+s.w/2,s.y,0);g.visible=s.t>1||Math.floor(S.t*10)%2===0});
    S.stars.forEach(s=>{if(s.got)return;const g=thing(s,g=>{put(g,G("Octahedron",.42,0),glow("#ffd23a"),0,0,0);put(g,G("Octahedron",.62,0),new T.MeshBasicMaterial({color:"#fff6b0",wireframe:true,fog:false}),0,0,0)});g.position.set(s.x,s.y+Math.sin(S.t*4)*.15,.2);g.rotation.y=S.t*3});
    drawBoss(S,dt);drawHaz(S);if(S.paint)S.paint({thing,showKit,men,scene,reduce,glow,put,G,grp,cube},dt);sweep();sparks(dt);gates.forEach((q,i)=>{const on=S.gate>i;q.m.color.set(on?"#7dff8a":"#ffffff");q.f.position.y=mix(q.f.position.y,on?3.1:1.2,Math.min(1,dt*5))});
    /* the camera: a side view that follows the crew, and swings round for the ride and for the boss */
    const c=S.cam,d=c.hw/(Math.tan(cam.fov*Math.PI/360)*cam.aspect);
    pA.set(c.x-1.500,c.y+4.100,Math.max(d,9));lA.set(c.x,c.y+2.700,0);
    const on=S.boss&&S.boss.mode==="enter"&&S.boss.t<2.300?1:0,rd=S.cat.deck&&S.cat.go===1?1:0;swing+=(on-swing)*Math.min(1,dt*3.200);ride+=(rd-ride)*Math.min(1,dt*1.800);
    /* while a special move has the floor, the camera leans in on whoever used it */
    const fp=focus&&S.players[focus];near2+=((fp?1:0)-near2)*Math.min(1,dt*(fp?9:3.500));if(fp)foc.set(fp.x,fp.y,0);if(near2>.002&&!reduce){pB.set(foc.x-1,foc.y+2.800,8.500);lB.set(foc.x+.4,foc.y+1.500,0);pA.lerp(pB,near2*.75);lA.lerp(lB,near2*.75)}
    if(!reduce){if(ride>.002){pB.set(S.cat.x-9.500,S.cat.y+5,11.500);lB.set(S.cat.x+4.500,S.cat.y+1.600,0);pA.lerp(pB,ride);lA.lerp(lB,ride)}if(swing>.002){pB.set(S.A.mid-7,S.A.y+3,10.500);lB.set(S.A.mid+4,S.A.y+2.600,-1);pA.lerp(pB,swing);lA.lerp(lB,swing)}
      if(S.shake>0){pA.x+=Math.sin(S.t*41)*S.shake*.3;pA.y+=Math.sin(S.t*53)*S.shake*.3}}
    cam.position.copy(pA);cam.lookAt(lA);cam.updateMatrixWorld();if(sky){sky.offset.x=clamp(.02+c.x/Math.max(400,S.L.end||0)*.16+(ride+swing)*.05,0,.2);sky.repeat.y=Math.min(1,1.6/cam.aspect);sky.offset.y=1-sky.repeat.y}if(F){const lv=L3.level();F.time.value=reduce?0:S.t;F.fine.value=lv<3?1:0;if(sun.castShadow!==lv<2)sun.castShadow=lv<2;shadeS.at(AT.set(lA.x+2,lA.y,0),DIR,Math.min(30,Math.max(16,c.hw*1.35)));L3.film({t:S.t})}
    if(L3)L3.render(scene,cam);else R.render(scene,cam);
/* names step up out of each other's way when the crew bunches up */
    const put1=[],TG=Math.max(30,w*.026);S.order.map(p=>[men[p],S.players[p]]).filter(([q,m])=>q&&m.st!=="bench").sort((a,b)=>b[1].x-a[1].x).forEach(([q,m])=>{pB.set(m.x,m.y+2.900,q.z).project(cam);const x=(pB.x+1)/2*w,wide=q.wide||(q.wide=q.tag.offsetWidth||70);let y=Math.max(TG+4,(1-pB.y)/2*h),up=0;const full=u=>put1.some(o=>Math.abs(o[0]-x)<(o[2]+wide)/2&&Math.abs(o[1]-y+u*TG)<TG-1);while(full(up)&&y-(up+1)*TG>=TG+4)up++;if(full(up)){up=-1;while(up>-9&&full(up))up--}put1.push([x,y-up*TG,wide]);q.lift=mix(q.lift||0,up*TG,Math.min(1,dt*10));q.tag.hidden=x<-40||x>w+40||!!m.away;q.tag.style.transform=`translate(${x.toFixed(1)}px,${Math.max(TG+4,y-q.lift).toFixed(1)}px) translate(-50%,-100%)`});
    /* a slow TV loses the glow first, then gets fewer dots instead of a slow game */
    if(performance.now()-t0>24){if(++slow>40&&L3&&L3.level()<3){L3.step();slow=0}else if(slow>40&&ratio>.6){ratio=Math.max(.6,ratio*.8);R.setPixelRatio(ratio);w=0;slow=0}}else slow=Math.max(0,slow-1);
  }
  return {el:box,start,draw,burst,focus(p){focus=p},info:()=>Object.assign({ratio},R.info.render)};
}
return {load};
})();
