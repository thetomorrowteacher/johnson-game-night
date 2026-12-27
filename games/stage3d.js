/* 3D stage for the TV: low-poly heroes, monsters, dungeon sets and the battlefield, shared by
   Dungeons & Johnsons (games/dnd.js) and Check Yaself (games/chess.js). Every model is built from simple shapes
   in code, so there are no model files. three.js (vendor/) loads only when a TV opens one of those two games;
   phones never load it. If a TV can't do WebGL, both games fall back to flat drawings.
   The light, the glow and the reflections come from games/look3d.js; behind each set hangs one of the paintings in worlds/plates. */
window.GN_STAGE=(function(){
"use strict";
let T=null,loading=null,S=null;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let glOK=null;
function supported(){
  if(glOK===null){try{const g=document.createElement("canvas").getContext("webgl2");glOK=!!g;const l=g&&g.getExtension("WEBGL_lose_context");if(l)l.loseContext()}catch(e){glOK=false}}
  return glOK;
}
function load(){
  if(!loading)loading=(supported()?import("../vendor/three.module.min.js").then(m=>{T=m;S=make();return S}):Promise.reject(new Error("no WebGL"))).catch(e=>{glOK=false;console.warn("3D stage off:",e.message);return null});
  return loading;
}

function make(){
  const box=document.createElement("div");box.className="rpg-3d";
  const labels=document.createElement("div");labels.className="rpg-labels";
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  let ratio=Math.min(1.5,window.devicePixelRatio||1);
  renderer.setPixelRatio(ratio);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const F=window.GN_FILM3D&&window.GN_LOOK3D?GN_FILM3D(T,{}):null,L=window.GN_LOOK3D?GN_LOOK3D(T,renderer,{flat:true,vignette:.3,film:F}):null;
  renderer.domElement.setAttribute("aria-hidden","true");
  box.append(renderer.domElement,labels);
  const scene=new T.Scene();const cam=new T.PerspectiveCamera(38,16/9,.1,140);
  const world=new T.Group();scene.add(world);          // set pieces, replaced by each scene
  const cast=new T.Group();scene.add(cast);            // actors and effects
  const hemi=new T.HemisphereLight(0xffffff,0x334433,1.1);
  const sun=new T.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});
  scene.add(hemi,sun,sun.target);

  /* ---------- shapes and materials (shared, never disposed) ---------- */
  const mats={},geos={};
  /* Painted things take the light like painted wood and cloth; steel and gold shine; a rock keeps its hard edges. */
  const METAL={"#f6c21c":1,"#b9c0c8":1};
  /* what the set pieces are made of (the skins in games/film3d.js), by colour: every set has its own rock, leaves and ground */
  const MADE={};[["rock","#6d6a62 #3a3446 #5c5470 #1d4a5e #33201f #b9a27c #b9d8ea"],["leaf","#2c6b34 #347a3c #dff0f8 #5d8f8a #3a8f3e"],["wood","#7a4a22 #6b4326 #6b4526 #573619 #4a2f1a #9a7040 #7a5236 #9a6432"],["sand","#e6cf98 #d9bf84"],["grass","#3c6b35 #345e2e #4d5a34"],["rock","#4a4456 #3f3a4b #4a3230 #3d2927 #7d6a92 #6d5b82 #2a6f86 #25637a #7a6240 #e9f4fb #d5e8f4"],["wall","#8f6c38 #c9a566 #b08a4e #a37e44 #5a4d64 #4c4057 #3f3349 #d9d0c2"],["metal","#262f40 #171048 #1a1346 #241a5e #1f1752"]].forEach(([k,l])=>l.split(" ").forEach(c=>{MADE[c]=k}));
  const mat=(c,o)=>{const k=c+JSON.stringify(o||0);if(mats[k])return mats[k];const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:METAL[c]?.3:.78,metalness:METAL[c]?.72:0},o||{}));
    const s=F&&!(o&&o.side)&&MADE[c],q=L?L.patch(m,{grain:METAL[c]?.25:s?.3:.8,bump:METAL[c]?.2:s?0:.8,rim:.5,scale:3}):m;return mats[k]=s?F.skin(q,s,{over:true,keep:true,wear:.5,size:s==="rock"?.6:s==="leaf"?.45:s==="wall"||s==="metal"?.55:.7,bump:s==="rock"?.8:1}):q};
  /* a light is brighter than white, so it glows */
  const glow=c=>{const k="g"+c;if(mats[k])return mats[k];const m=new T.MeshBasicMaterial({color:c}),q=m.color,dark=q.r+q.g+q.b<.5||c==="#ffffff"||c==="#fffaee";if(L&&!dark)q.multiplyScalar(1.45);return mats[k]=m};
  /* a box with soft corners */
  function soft(x,y,z){const m=Math.min(x,y,z),rd=Math.min(.09,m*.34);if(m<.035)return new T.BoxGeometry(x,y,z);
    const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),d=[x/2-rd,y/2-rd,z/2-rd];
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const s=[Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)];v.normalize();p.setXYZ(i,d[0]*s[0]+v.x*rd,d[1]*s[1]+v.y*rd,d[2]*s[2]+v.z*rd);n.setXYZ(i,v.x,v.y,v.z)}return g}
  const hard=g=>{const f=g.index?g.toNonIndexed():g;f.computeVertexNormals();if(g.type==="ConeGeometry")f.userData.cone=g;if(g.type==="IcosahedronGeometry")f.userData.st=g.parameters.radius;return f};
  const G=(type,...a)=>{const k=type+a.join();return geos[k]||(geos[k]=type==="Box"?soft(...a):new T[type+"Geometry"](...a))};
  /* round things are round; four and five sided ones stay cut like gems */
  const cut=(type,s,...a)=>{const k="cut"+type+a.join();return geos[k]||(geos[k]=s<6?hard(new T[type+"Geometry"](...a)):new T[type+"Geometry"](...a))};
  const boxG=(x,y,z)=>G("Box",x,y,z),cyl=(a,b,h,s=8)=>cut("Cylinder",s,a,b,h,s<6&&a>.12?s:Math.max(s,20)),cone=(r,h,s=8)=>cut("Cone",s,r,h,s<6?s:22),ball=(r,d=1)=>G("Sphere",r,d>1?32:20,d>1?20:14),stone=r=>geos["st"+r]||(geos["st"+r]=hard(new T.IcosahedronGeometry(r,1))),ring=(r,t,arc)=>G("Torus",r,t,10,30,arc||Math.PI*2);
  const WHITE=glow("#ffffff");
  /* standing stones are broken, not turned on a lathe */
  const crag=g=>{const p=g.parameters,k="crag"+p.radius+"/"+p.height;if(geos[k])return geos[k];const c=new T.ConeGeometry(p.radius,p.height,26,14),a=c.attributes.position,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const u=.5-v.y/p.height,t=Math.atan2(v.z,v.x),n=1+.20*Math.sin(t*3+u*5)+.13*Math.sin(t*5-u*11)+.09*Math.sin(t*9+u*23)-.10*Math.abs(Math.sin(u*13+t));a.setXYZ(i,v.x*n+Math.sin(u*4)*p.radius*.12*(1-u),v.y,v.z*n)}c.computeVertexNormals();return geos[k]=c};
  function put(par,geo,m,x,y,z,o){if(F&&MADE[m]==="rock"){if(geo.type==="ConeGeometry"||geo.userData.cone)geo=crag(geo.type==="ConeGeometry"?geo:geo.userData.cone);else if(geo.userData.st)geo=geos["as"+geo.userData.st]||(geos["as"+geo.userData.st]=F.lump(4,7,.75,geo.userData.st))}const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(o){if(o.r)q.rotation.set(...o.r);if(o.s)Array.isArray(o.s)?q.scale.set(...o.s):q.scale.setScalar(o.s)}q.castShadow=!(o&&o.flat);par.add(q);return q}
  const grp=(par,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);par.add(g);return g};

  /* The ink line around everybody, like in the drawings: one dark shell for each limb, a little bigger than the limb and seen from behind. */
  const INK=new T.MeshBasicMaterial({color:"#0b0812",side:T.BackSide}),shells={};
  function ink(root,key){
    const all=[];root.traverse(q=>{if(!q.isMesh)all.push(q)});const v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
    all.forEach((q,at)=>{const id=key+at;let g=shells[id];
      if(g===undefined){const out=[],idx=[];q.children.forEach(m=>{if(!m.isMesh||!m.castShadow||m.material.transparent||m.userData.ink)return;m.updateMatrix();nm.getNormalMatrix(m.matrix);const p=m.geometry.attributes.position,o=m.geometry.attributes.normal,ix=m.geometry.index,b=out.length/3;
          m.geometry.computeBoundingSphere();const w=Math.min(.02,m.geometry.boundingSphere.radius*.16);
          for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);n.fromBufferAttribute(o,i).applyMatrix3(nm).normalize();out.push(v.x+n.x*w,v.y+n.y*w,v.z+n.z*w)}
          if(ix)for(let i=0;i<ix.count;i++)idx.push(b+ix.getX(i));else for(let i=0;i<p.count;i++)idx.push(b+i)});
        g=null;if(idx.length){g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(out,3));g.setIndex(idx)}shells[id]=g}
      if(g){const m=new T.Mesh(g,INK);m.userData.ink=1;q.add(m)}});
    return root}

  /* ---------- people ---------- */
  const GOLD="#f6c21c",STEEL="#b9c0c8",WOOD="#7a4a22",DARK="#2a2320";
  const HATS={
    crown(h,big){put(h,cyl(.2,.18,big?.16:.12,8),GOLD,0,.24,0);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put(h,cone(.05,big?.2:.14,4),GOLD,Math.cos(a)*.18,big?.4:.36,Math.sin(a)*.18)}put(h,ball(.05,0),"#c8211a",0,.27,.2)},
    wizard(h,c){put(h,cyl(.36,.36,.04,12),c,0,.17,0);put(h,cone(.24,.62,8),c,0,.49,-.02,{r:[-.14,0,.08]});put(h,ball(.05,0),glow(GOLD),.05,.78,-.08)},
    hood(h,c){put(h,ball(.27),c,0,.05,-.075,{s:[1.04,1.08,.98]});put(h,cone(.17,.34,8),c,0,.27,-.17,{r:[-.75,0,0]});put(h,ring(.215,.04),c,0,.03,.075,{r:[-.12,0,0],s:[1,1.14,1]})},
    helm(h,c){put(h,ball(.25),STEEL,0,.09,-.01,{s:[1,.92,1]});put(h,boxG(.06,.2,.42),c,0,.33,-.04);put(h,boxG(.3,.05,.06),DARK,0,.04,.22)},
    mitre(h,c){put(h,cone(.23,.52,4),"#fffaee",0,.42,0,{r:[0,Math.PI/4,0],s:[1,1,.6]});put(h,boxG(.05,.24,.02),c,0,.36,.12);put(h,boxG(.16,.05,.02),c,0,.38,.12)},
    tower(h,c){put(h,cyl(.29,.27,.3,8),STEEL,0,.18,0);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put(h,boxG(.12,.13,.1),c,Math.cos(a)*.24,.38,Math.sin(a)*.24,{r:[0,-a,0]})}put(h,boxG(.34,.06,.05),DARK,0,.08,.27)},
    cap(h,c){put(h,ball(.24),c,0,.11,0,{s:[1.02,.7,1.02]});put(h,cone(.04,.4,4),"#fffaee",.18,.32,-.06,{r:[-.6,0,-.4]})},
    pot(h,c){put(h,ball(.24),STEEL,0,.1,0,{s:[1.05,.72,1.05]});put(h,cyl(.3,.32,.04,10),c,0,.08,0)},
    pirate(h,c){put(h,boxG(.66,.16,.22),c,0,.26,.02);put(h,ball(.22),c,0,.22,0,{s:[1,.8,1]});put(h,ball(.06,0),"#fffaee",0,.28,.15)},
    nemes(h){put(h,boxG(.56,.4,.26),"#2f6fd0",0,.02,-.12);put(h,boxG(.58,.1,.28),GOLD,0,.2,-.1);put(h,cone(.06,.26,5),GOLD,0,.36,.08)},
    hair(h,c){put(h,ball(.27),c,0,.13,-.09,{s:[1.08,.86,1]});[-1,1].forEach(s=>put(h,ball(.13),c,.2*s,.02,-.08))}
  };
  const ARMS={
    sword(a,c,big){const k=big?1.35:1;put(a,boxG(.07*k,.7*k,.03),STEEL,0,.4*k,0);put(a,boxG(.26*k,.05,.07),GOLD,0,.05,0);put(a,cyl(.025,.025,.16,5),WOOD,0,-.05,0)},
    dagger(a){put(a,boxG(.05,.3,.03),STEEL,0,.2,0);put(a,boxG(.15,.04,.05),DARK,0,.04,0)},
    staff(a,c){put(a,cyl(.03,.035,1.25,5),WOOD,0,.22,0);put(a,ball(.12,0),glow(c||"#7cd0ff"),0,.92,0)},
    mace(a){put(a,cyl(.03,.03,.5,5),WOOD,0,.16,0);put(a,ball(.14,0),GOLD,0,.46,0)},
    bow(a){put(a,ring(.4,.025,Math.PI),WOOD,0,0,0,{r:[0,Math.PI/2,-Math.PI/2+Math.PI/2]});put(a,cyl(.006,.006,.8,3),"#fffaee",0,0,0,{r:[Math.PI/2,0,0]})},
    lute(a){put(a,ball(.2),"#c9782e",0,.02,.06,{s:[1,1.2,.5]});put(a,boxG(.06,.5,.04),WOOD,0,.42,.04)},
    spear(a){put(a,cyl(.025,.025,1.35,5),WOOD,0,.24,0);put(a,cone(.07,.24,4),STEEL,0,1,0)},
    lance(a,c){put(a,cone(.09,1.7,6),c,0,0,.6,{r:[Math.PI/2,0,0]});put(a,cone(.16,.18,8),STEEL,0,0,-.05,{r:[Math.PI/2,0,0]})},
    club(a){put(a,cyl(.1,.04,.6,6),WOOD,0,.2,0)}
  };
  /* A person: feet at y=0, facing +z, about 1.45 tall. Limbs are kept so they can swing. */
  function person(o){
    const g=new T.Group(),b=grp(g);const sk=o.skin||"#8d5a34",cl=o.cloth;
    const parts={body:b,legs:[],arms:[]};
    if(o.robe)put(b,cone(.36,.95,9),cl,0,.47,0);
    else{[-1,1].forEach(s=>{const l=grp(b,.12*s,.46,0);put(l,boxG(.16,.44,.18),o.pants||DARK,0,-.22,0);put(l,boxG(.17,.1,.26),"#4a2f1a",0,-.41,.04);parts.legs.push(l)})}
    put(b,boxG(o.wide?.6:.44,.46,.28),cl,0,.68,0);
    put(b,boxG(o.wide?.62:.46,.07,.3),o.belt||GOLD,0,.5,0);
    if(o.plate)put(b,boxG(o.wide?.5:.36,.3,.06),STEEL,0,.74,.14);
    if(o.cape)put(b,boxG(.5,.84,.04),o.cape,0,.52,-.2,{r:[.14,0,0]});
    const h=grp(b,0,1.08,0);put(h,ball(.22),sk,0,0,0);parts.head=h;
    [-1,1].forEach(s=>{if(o.eye)return put(h,ball(.036,0),glow(o.eye),.085*s,.02,.2,{flat:1});
      put(h,ball(.05,0),"#fffaf0",.085*s,.02,.182,{flat:1,s:[1,1.15,.6]});put(h,ball(.028,0),glow("#15130e"),.082*s,.018,.206,{flat:1,s:[1,1.15,.6]});put(h,ball(.008,0),WHITE,.092*s,.034,.222,{flat:1});
      put(h,boxG(.085,.02,.02),"#1b120d",.088*s,.098,.196,{flat:1,r:[0,.35*s,-.14*s]})});
    if(!o.eye&&!o.beard)put(h,ring(.055,.011,Math.PI),"#3a1512",0,-.075,.2,{flat:1,r:[.1,0,Math.PI]});
    if(!o.eye||o.beard)put(h,ball(.034,0),sk,0,-.028,.222,{flat:1,s:[.9,.8,.7]});
    if(o.beard)put(h,cone(.17,.3,6),o.beard,0,-.2,.1,{r:[Math.PI,0,0]});
    if(o.ears)[-1,1].forEach(s=>put(h,cone(.07,.34,4),sk,.28*s,.03,0,{r:[0,0,-1.35*s]}));
    if(o.hat)HATS[o.hat](h,o.hatC||cl,o.big);
    [-1,1].forEach(s=>{const a=grp(b,(o.wide?.38:.29)*s,.86,0);put(a,boxG(.13,.4,.15),o.sleeve||cl,0,-.17,0);put(a,ball(.075,0),sk,0,-.4,0);if(o.wide)put(a,ball(.16,0),STEEL,0,.02,0);parts.arms.push(a)});
    if(o.weapon){const w=grp(parts.arms[1],0,-.4,.08);w.rotation.x=.35;ARMS[o.weapon](w,o.wc||cl,o.big);parts.weapon=w}
    if(o.off){const w=grp(parts.arms[0],0,-.4,.08);w.rotation.x=.35;ARMS[o.off](w,cl)}
    if(o.shield){const w=grp(parts.arms[0],-.04,-.22,.16);const k=o.shield;put(w,boxG(.42*k,.56*k,.06),cl,0,0,0);put(w,boxG(.1*k,.42*k,.08),GOLD,0,0,0);put(w,boxG(.3*k,.1*k,.08),GOLD,0,.06,0)}
    if(o.scale)b.scale.setScalar(o.scale);
    if(o.see)b.traverse(q=>{if(q.isMesh){q.material=mat("#"+q.material.color.getHexString(),{transparent:true,opacity:.6});q.castShadow=false}});
    g.userData=parts;return g;
  }
  const SKIN=["#8d5a34","#6b4226","#a9744a","#5a3620","#c08a5c"];
  const legsBug=(b,n,c,r,y)=>{const out=[];for(let i=0;i<n;i++)[-1,1].forEach(s=>{const l=grp(b,r*.7*s,y,(i-(n-1)/2)*.24);put(l,boxG(.42,.05,.05),c,.18*s,.06,0,{r:[0,0,.45*s]});put(l,boxG(.05,.3,.05),c,.37*s,-.02,0);out.push(l)});return out};
  const MODELS={
    /* Dungeons & Johnsons heroes */
    warrior:(c,i)=>person({skin:SKIN[i%5],cloth:c,plate:1,wide:1,hat:"helm",weapon:"sword",shield:1,cape:"#c8211a"}),
    wizard:(c,i)=>person({skin:SKIN[i%5],cloth:c,robe:1,hat:"wizard",weapon:"staff",wc:"#7cd0ff",beard:"#e8e4da"}),
    rogue:(c,i)=>person({skin:SKIN[i%5],cloth:"#2f2b36",sleeve:c,hat:"hood",hatC:c,weapon:"dagger",off:"dagger",cape:c}),
    cleric:(c,i)=>person({skin:SKIN[i%5],cloth:"#fffaee",sleeve:c,robe:1,hat:"hair",hatC:"#1d1512",weapon:"mace",shield:.8,belt:c}),
    ranger:(c,i)=>person({skin:SKIN[i%5],cloth:c,hat:"cap",weapon:"bow",pants:"#5b4327",cape:"#2c4a24"}),
    bard:(c,i)=>person({skin:SKIN[i%5],cloth:c,hat:"cap",hatC:"#9b4dca",weapon:"lute",pants:"#5a2a6e",belt:GOLD}),
    /* Check Yaself pieces */
    K:(c,i)=>person({skin:SKIN[i%5],cloth:c,robe:1,hat:"crown",big:1,weapon:"sword",cape:"#5a120e",beard:"#2a1d16",scale:1.16}),
    Q:(c,i)=>person({skin:SKIN[i%5],cloth:c,robe:1,hat:"crown",weapon:"staff",wc:"#ff8ad8",cape:"#fffaee",scale:1.1}),
    R:(c,i)=>person({skin:SKIN[i%5],cloth:c,wide:1,plate:1,hat:"tower",weapon:"mace",shield:1.35,scale:1.08}),
    B:(c,i)=>person({skin:SKIN[i%5],cloth:c,robe:1,hat:"mitre",weapon:"staff",wc:"#8ee07e"}),
    P:(c,i)=>person({skin:SKIN[i%5],cloth:c,hat:"pot",weapon:"spear",scale:.86}),
    N(c,i){
      const g=new T.Group(),b=grp(g);const hide=["#5b3a20","#3a2a22","#8a6844"][i%3];const legs=[];
      put(b,boxG(.4,.42,.95),hide,0,.72,0);put(b,boxG(.43,.3,.6),c,0,.76,-.05);
      const n=grp(b,0,.86,.42);put(n,boxG(.22,.6,.28),hide,0,.2,.08,{r:[.45,0,0]});put(n,boxG(.2,.22,.46),hide,0,.5,.32);put(n,boxG(.06,.5,.14),DARK,0,.34,-.06,{r:[.45,0,0]});[-1,1].forEach(s=>put(n,cone(.05,.14,4),hide,.07*s,.66,.18));
      put(b,cone(.09,.5,5),DARK,0,.68,-.58,{r:[-.5,0,0]});
      [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([s,f])=>{const l=grp(b,.14*s,.54,.34*f);put(l,boxG(.12,.54,.13),hide,0,-.27,0);legs.push(l)});
      const r=person({skin:SKIN[i%5],cloth:c,plate:1,hat:"helm",weapon:"lance",scale:.82});r.position.set(0,.55,-.05);b.add(r);
      r.userData.legs.forEach((l,k)=>{l.rotation.z=(k?1:-1)*.7});
      g.userData={body:b,legs,arms:r.userData.arms,weapon:r.userData.weapon,head:n,horse:1};return g;
    },
    /* Sahab, the family cat */
    sahab(){const g=new T.Group(),b=grp(g);const c="#f7f3ea",u="#e2d8c8";const legs=[],arms=[];put(b,ball(.24),c,0,.4,-.04,{s:[.95,.95,1.5]});put(b,ball(.17),u,0,.35,.12,{s:[.8,.9,1.1]});
      const h=grp(b,0,.66,.34);put(h,ball(.2),c,0,0,0,{s:[1.12,.95,.95]});put(h,ball(.09,0),u,0,-.06,.15,{s:[1.2,.8,.8]});[-1,1].forEach(s=>{put(h,cone(.08,.2,4),c,.12*s,.2,-.02,{r:[0,0,-.18*s]});put(h,ball(.05,0),glow("#f2d64b"),.085*s,.03,.17);put(h,boxG(.016,.07,.02),glow("#15130e"),.085*s,.03,.22)});
      put(b,ring(.15,.03),"#E8762C",0,.53,.27,{r:[1.1,0,0]});put(b,ball(.04,0),GOLD,0,.46,.4);
      [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([s,f])=>{const l=grp(b,.12*s,.3,.22*f-.02);put(l,boxG(.09,.3,.1),c,0,-.14,0);legs.push(l)});
      const t=grp(b,0,.5,-.36);put(t,cyl(.04,.05,.42,6),c,0,.17,-.08,{r:[-.45,0,0]});put(t,cyl(.035,.04,.26,6),c,0,.45,-.1,{r:[.35,0,0]});
      g.userData={body:b,legs,arms,head:h,horse:1};return g},
    /* monsters */
    goblin:()=>person({skin:"#6fa03a",cloth:"#7a4a22",ears:1,eye:"#ffe14a",weapon:"club",scale:.82}),
    skeleton:()=>person({skin:"#efe8d2",cloth:"#d8cfb4",sleeve:"#efe8d2",pants:"#efe8d2",eye:"#ff5a3c",weapon:"sword",shield:.8,belt:"#5b4327"}),
    mummy:()=>person({skin:"#d9c79c",cloth:"#cdb884",sleeve:"#d9c79c",pants:"#b8a374",eye:"#7cffb0",belt:"#a08a58",scale:1.05}),
    ghost:()=>person({skin:"#8fe3d8",cloth:"#3aa89c",robe:1,hat:"pirate",hatC:"#1f5a66",eye:"#ffffff",weapon:"sword",see:1}),
    bandit:()=>person({skin:SKIN[1],cloth:"#4b4b57",hat:"pirate",hatC:"#2a2320",weapon:"sword"}),
    pharaoh:()=>person({skin:"#7a8f6a",cloth:GOLD,robe:1,hat:"nemes",weapon:"staff",wc:"#7cffb0",eye:"#7cffb0",cape:"#2f6fd0",scale:1.75}),
    guardian(){const g=person({skin:"#8f8a7c",cloth:"#7c776a",sleeve:"#8f8a7c",pants:"#6b675c",belt:"#4d9e5a",eye:"#5dff8a",wide:1,weapon:"club",scale:1.45});return g},
    slime(){const g=new T.Group(),b=grp(g);put(b,ball(.55,2),mat("#58c04a",{transparent:true,opacity:.85}),0,.36,0,{s:[1,.75,1]});[-1,1].forEach(s=>put(b,ball(.09),glow("#15130e"),.17*s,.48,.42));put(b,boxG(.24,.05,.05),glow("#15130e"),0,.3,.5);g.userData={body:b,legs:[],arms:[],squash:1};return g},
    scarab(){const g=new T.Group(),b=grp(g);const c="#1f7a8c";put(b,ball(.42),c,0,.36,-.05,{s:[1,.65,1.25]});put(b,boxG(.03,.06,.9),GOLD,0,.62,-.05);put(b,ball(.2),"#14505c",0,.34,.5);[-1,1].forEach(s=>{put(b,ball(.05,0),glow("#ff5a3c"),.09*s,.42,.66);put(b,cone(.05,.3,4),GOLD,.1*s,.36,.76,{r:[1.4,0,.3*s]})});g.userData={body:b,legs:legsBug(b,3,"#14505c",.42,.24),arms:[]};return g},
    crab(){const g=new T.Group(),b=grp(g);const c="#d8452b";put(b,ball(.45),c,0,.42,0,{s:[1.35,.62,.95]});const arms=[];[-1,1].forEach(s=>{put(b,cyl(.03,.03,.22,5),c,.15*s,.74,.24);put(b,ball(.075),glow("#fffaee"),.15*s,.88,.24);put(b,ball(.035,0),glow("#15130e"),.15*s,.88,.31);const a=grp(b,.58*s,.46,.2);put(a,boxG(.12,.12,.38),c,.05*s,0,.14);put(a,ball(.2),c,.05*s,.05,.42,{s:[1,.7,1.2]});put(a,cone(.08,.26,4),c,.05*s-.08,.08,.66,{r:[1.57,0,0]});put(a,cone(.08,.26,4),c,.05*s+.08,.08,.66,{r:[1.57,0,0]});arms.push(a)});g.userData={body:b,legs:legsBug(b,3,"#a83420",.6,.26),arms};return g},
    chick(){const g=new T.Group(),b=grp(g);const c="#7b6a52";put(b,ball(.4),c,0,.92,0,{s:[1,1.15,.95]});put(b,ball(.3),"#b9a581",0,.86,.16,{s:[1,1.1,.8]});const h=grp(b,0,1.42,.05);put(h,ball(.3),c,0,0,0);[-1,1].forEach(s=>{put(h,ball(.115),glow("#ff3b2a"),.12*s,.04,.23);put(h,ball(.045,0),glow("#15130e"),.12*s,.04,.33);put(h,cone(.07,.26,4),c,.19*s,.27,0,{r:[0,0,-.35*s]})});put(h,cone(.06,.16,4),GOLD,0,-.08,.31,{r:[1.7,0,0]});const legs=[],arms=[];[-1,1].forEach(s=>{const l=grp(b,.14*s,.6,0);put(l,cyl(.03,.03,.56,5),GOLD,0,-.28,0);[-.5,0,.5].forEach(a=>put(l,boxG(.05,.04,.22),GOLD,Math.sin(a)*.1,-.57,.1,{r:[0,a,0]}));legs.push(l);const w=grp(b,.36*s,1.08,0);put(w,ball(.28),"#5d4f3b",.05*s,-.16,-.03,{s:[.35,1.1,.8]});arms.push(w)});g.userData={body:b,legs,arms,head:h};return g},
    spider(){const g=new T.Group(),b=grp(g);const c="#3a2b46";put(b,ball(.42),c,0,.5,-.35,{s:[1,.85,1.1]});put(b,ball(.24),c,0,.44,.2);put(b,ball(.1,0),"#c8211a",0,.86,-.38);[[-.1,.52],[.1,.52],[-.05,.6],[.05,.6]].forEach(([x,y])=>put(b,ball(.04,0),glow("#ff5a3c"),x,y,.4));g.userData={body:b,legs:legsBug(b,4,"#241a2c",.34,.34),arms:[]};return g},
    /* Lusca: half shark, half octopus, from Bahamian blue-hole stories */
    lusca(){const g=new T.Group(),b=grp(g);const c="#3d6f8f",u="#dfe9ea";put(b,cone(.95,2.4,9),c,0,1.9,.1,{r:[.35,0,0]});put(b,ball(.92),c,0,1.05,0,{s:[1,.9,1]});const h=grp(b,0,2.45,.55);put(h,cone(.62,1.35,7),c,0,.05,.35,{r:[1.45,0,0]});put(h,cone(.5,1,7),u,0,-.2,.35,{r:[1.6,0,0]});for(let i=-3;i<=3;i++)put(h,cone(.06,.2,3),glow("#ffffff"),i*.11,-.18,.72-Math.abs(i)*.07,{r:[Math.PI,0,0]});[-1,1].forEach(s=>put(h,ball(.1),glow("#ffe14a"),.36*s,.2,.42));put(b,cone(.3,.9,4),c,0,2.6,-.5,{r:[-.6,0,0],s:[.35,1,1]});const arms=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;const t=grp(b,Math.cos(a)*.75,.5,Math.sin(a)*.75);t.rotation.y=-a;let p=t;for(let k=0;k<5;k++){const r=.2-.033*k;put(p,cyl(r*.82,r,.5,6),k%2?"#7a4a86":"#8f5a9c",.2,.02,0,{r:[0,0,-1.35]});const nx=grp(p,.46,.02,0);nx.rotation.z=k<2?-.12:.42;p=nx}arms.push(t)}g.userData={body:b,legs:[],arms,tent:1,head:h};return g},
    dragon:()=>MODELS.drawn("dragon-dragon",3.1,367,320),frost:()=>MODELS.drawn("dragon-frost",3.7,379,300),thunder:()=>MODELS.drawn("dragon-thunder",3.7,360,290),chrome:()=>MODELS.drawn("dragon-chrome",3.6,325,300),
    moss:()=>MODELS.drawn("dragon-moss",3.7,376,290),nana:()=>MODELS.drawn("dragon-nana",3.7,372,310),shade:()=>MODELS.wyrm("#2f2145","#b06bff","#4a2f70"),
    collector:()=>person({skin:"#17131d",cloth:"#6d6072",robe:1,hat:"hood",hatC:"#574b5e",eye:"#17131d",weapon:"staff",wc:"#fffaee",cape:"#3d2a4a",scale:1.7}),
    agent:()=>person({skin:"#17131d",cloth:"#7a6c80",hat:"pirate",hatC:"#574b5e",eye:"#17131d",weapon:"club",cape:"#5a4a62"}),
    knight:()=>person({skin:"#15130e",cloth:"#7d8590",sleeve:"#7d8590",pants:"#5a616b",plate:1,hat:"helm",eye:"#8fd8ff",weapon:"sword",shield:1,scale:1.06}),
    wolf(){const g=new T.Group(),b=grp(g),c="#cfe2ee",u="#8fb0c4",legs=[];put(b,ball(.4),c,0,.72,-.1,{s:[.85,.9,1.6]});put(b,ball(.34),u,0,.86,.28,{s:[1,1,.9]});const h=grp(b,0,1.08,.56);put(h,ball(.24),c,0,0,0);put(h,boxG(.18,.14,.32),u,0,-.05,.26);put(h,ball(.05,0),glow("#15130e"),0,0,.43);[-1,1].forEach(s=>{put(h,cone(.09,.24,4),c,.13*s,.24,-.03);put(h,ball(.04,0),glow("#4ad2ff"),.1*s,.06,.2)});put(b,ring(.24,.04),"#e8425a",0,.94,.42,{r:[1.1,0,0]});
      [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([s,f])=>{const l=grp(b,.2*s,.55,.36*f-.08);put(l,boxG(.13,.55,.15),u,0,-.27,0);legs.push(l)});put(b,cone(.13,.7,5),u,0,.9,-.86,{r:[-2.1,0,0]});g.userData={body:b,legs,arms:[],head:h,horse:1};return g},
    snowman(){const g=new T.Group(),b=grp(g),w="#f4fbff",arms=[];put(b,ball(.52),w,0,.46,0);put(b,ball(.38),w,0,1.12,0);const h=grp(b,0,1.62,0);put(h,ball(.27),w,0,0,0);put(h,cone(.06,.34,5),"#ff8a2b",0,0,.36,{r:[Math.PI/2,0,0]});[-1,1].forEach(s=>put(h,ball(.045,0),glow("#15130e"),.1*s,.08,.23));put(h,cyl(.3,.3,.05,10),DARK,0,.2,0);put(h,cyl(.2,.2,.32,10),DARK,0,.36,0);put(b,ring(.28,.07),"#d83a4a",0,1.38,0,{r:[Math.PI/2,0,0]});[-1,1].forEach(s=>{const a=grp(b,.34*s,1.2,0);put(a,cyl(.03,.04,.7,5),WOOD,.26*s,.12,.1,{r:[.3,0,-1.1*s]});arms.push(a)});g.userData={body:b,legs:[],arms,head:h,squash:1};return g},
    spark(){const g=new T.Group(),b=grp(g);put(b,ball(.32,1),glow("#ffe14a"),0,.9,0);for(let i=0;i<7;i++){const a=i/7*6.28;put(b,cone(.1,.5,3),glow(i%2?"#8fd8ff":"#fff6b0"),Math.cos(a)*.4,.9+Math.sin(a)*.4,0,{r:[0,0,a-1.57]})}[-1,1].forEach(s=>put(b,ball(.06,0),glow("#15130e"),.11*s,.96,.29));put(b,boxG(.16,.04,.04),glow("#15130e"),0,.8,.31);g.userData={body:b,legs:[],arms:[],squash:1};return g},
    bot(){const g=new T.Group(),b=grp(g),c="#d8a02a",u="#3a4654",arms=[];put(b,boxG(.8,.7,.6),c,0,.86,0);put(b,boxG(.6,.1,.62),u,0,.98,0);const h=grp(b,0,1.42,0);put(h,boxG(.5,.32,.4),u,0,0,0);put(h,boxG(.38,.12,.05),glow("#5df0ff"),0,.02,.21);put(h,cyl(.02,.02,.26,4),u,0,.28,0);put(h,ball(.06,0),glow("#ff4a3a"),0,.44,0);[-1,1].forEach(s=>{const a=grp(b,.5*s,1.08,0);put(a,boxG(.14,.56,.16),u,0,-.26,0);put(a,boxG(.22,.14,.26),c,0,-.58,.03);arms.push(a);put(b,cyl(.26,.26,.2,10),u,.3*s,.27,0,{r:[0,0,Math.PI/2]})});g.userData={body:b,legs:[],arms,head:h};return g},
    toad(){const g=new T.Group(),b=grp(g),c="#7a9440",u="#d8d08a";put(b,ball(.55),c,0,.44,0,{s:[1.25,.8,1.1]});put(b,ball(.46),u,0,.34,.2,{s:[1.1,.7,1]});[-1,1].forEach(s=>{put(b,ball(.17),c,.27*s,.86,.18);put(b,ball(.11),glow("#ffe14a"),.27*s,.9,.28);put(b,ball(.05,0),glow("#15130e"),.27*s,.9,.38);put(b,ball(.2),c,.56*s,.17,.3,{s:[1,.6,1.4]})});put(b,boxG(.62,.03,.05),glow("#3a4a1c"),0,.48,.64);for(let i=0;i<6;i++)put(b,ball(.07,0),"#5d7430",(i%3-1)*.28,.82,-.1-.2*(i>2));g.userData={body:b,legs:[],arms:[],squash:1};return g},
    vine(){const g=new T.Group(),b=grp(g),c="#4d8a3a";let p=b;for(let i=0;i<6;i++){put(p,cyl(.12-.012*i,.14-.012*i,.4,6),c,0,.2,0);if(i%2)put(p,ball(.13,0),"#7fc04a",.16*(i%4===1?1:-1),.2,0,{s:[1.4,.5,.8]});const n=grp(p,0,.36,0);n.rotation.x=i<3?-.12:.34;p=n}put(p,ball(.26),"#d64593",0,.16,0,{s:[1,.8,1]});[-1,1].forEach(s=>{put(p,cone(.05,.18,4),"#fffaee",.1*s,.14,.22,{r:[1.8,0,0]});put(p,ball(.05,0),glow("#ffe14a"),.12*s,.28,.18)});put(b,ball(.4),"#5a4326",0,.05,0,{s:[1.2,.4,1.2]});g.userData={body:b,legs:[],arms:[],squash:1};return g},
    /* six dragons are Dot's drawings: waiting, breathing and giving up, side by side. Nightwing is still a model */
    drawn(f,tall,px,ax){const g=new T.Group(),b=grp(g),t=new T.TextureLoader().load("games/art/"+f+".webp");t.colorSpace=T.SRGBColorSpace;t.repeat.set(1/3,1);const q=new T.Sprite(new T.SpriteMaterial({map:t,alphaTest:.08,transparent:true})),z=tall*512/px;q.scale.set(z,z,1);q.center.set(ax/512,22/512);b.add(q);
      const d=put(g,cyl(1,1,.02,24),new T.MeshBasicMaterial({color:"#000",transparent:true,opacity:.35,depthWrite:false}),0,.03,0,{s:[tall*.5,1,tall*.2],flat:1});d.castShadow=false;
      g.userData={body:b,legs:[],arms:[],squash:.35,sprite:q,show:i=>{t.offset.x=i/3}};return g},
    /* every dragon: body, belly and wing colors */
    wyrm(c,u,wing){const g=new T.Group(),b=grp(g);put(b,ball(.95),c,0,1.25,-.2,{s:[1,.92,1.45]});put(b,ball(.78),u,0,1.05,.12,{s:[.9,.85,1.4]});const n=grp(b,0,1.7,.85);put(n,cyl(.26,.44,1.15,8),c,0,.42,.22,{r:[.5,0,0]});const h=grp(n,0,1.05,.5);put(h,boxG(.56,.42,.6),c,0,0,0);put(h,boxG(.42,.22,.55),c,0,.02,.5);const jaw=put(h,boxG(.36,.1,.5),u,0,-.18,.45,{r:[.22,0,0]});[-1,1].forEach(s=>{put(h,ball(.075),glow("#ffe14a"),.24*s,.14,.28);put(h,cone(.08,.5,5),GOLD,.2*s,.36,-.22,{r:[-.7,0,-.2*s]});put(h,cone(.04,.14,3),glow("#ffffff"),.14*s,-.1,.7,{r:[Math.PI,0,0]})});
      const legs=[],arms=[];[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([s,f])=>{const l=grp(b,.66*s,.9,.6*f-.2);put(l,boxG(.34,.9,.4),c,0,-.42,0);put(l,boxG(.4,.14,.55),u,0,-.83,.1);legs.push(l)});
      [-1,1].forEach(s=>{const w=grp(b,.6*s,1.9,-.2);const sh=new T.BufferGeometry();const v=[0,0,.3, 2.2*s,1.2,.1, 1.9*s,-.1,-.9, 0,0,.3, 1.9*s,-.1,-.9, .9*s,-.25,-1.1, 0,0,.3, .9*s,-.25,-1.1, 0,-.1,-.9];sh.setAttribute("position",new T.Float32BufferAttribute(v,3));sh.computeVertexNormals();const q=new T.Mesh(sh,mat(wing,{side:T.DoubleSide}));q.castShadow=true;w.add(q);put(w,cyl(.05,.08,2.5,5),c,1.1*s,.6,.2,{r:[0,0,-1.07*s]});arms.push(w)});
      let p=grp(b,0,1.1,-1.4);for(let k=0;k<5;k++){put(p,cyl(.34-.06*k,.28-.055*k,.55,7),c,0,0,-.2,{r:[Math.PI/2,0,0]});put(p,cone(.1,.24,4),GOLD,0,.32-.04*k,-.2);const nx=grp(p,0,-.03,-.46);nx.rotation.y=.2;p=nx}
      g.userData={body:b,legs,arms,wings:1,head:n,jaw};return g}
  };
  const TALL={frost:3.5,thunder:3.5,chrome:3.5,moss:3.5,nana:3.5,shade:3.5,collector:2.9,wolf:1.5,snowman:2.1,spark:1.5,bot:2,toad:1.2,vine:2.2,sahab:1.05,lusca:3.6,dragon:3.5,pharaoh:2.9,guardian:2.35,N:2.15,K:2.05,Q:1.95,R:1.85,B:1.95,P:1.45,slime:1.05,crab:1.25,scarab:1.05,spider:1.2,chick:2};

  /* ---------- tweens ---------- */
  const tweens=new Set();
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  function tw(ms,fn){return new Promise(ok=>{tweens.add({t:0,ms:Math.max(1,ms),fn,ok})})}
  const wait=ms=>tw(ms,()=>{});

  /* ---------- actors ---------- */
  const actors=new Map();let seed=0;
  function add(id,o){
    remove(id);
    const g=(MODELS[o.kind]||MODELS.goblin)(o.color||"#888888",o.look!=null?o.look:seed++);if(!g.userData.sprite)ink(g,o.kind);
    const root=new T.Group();root.add(g);if(o.scale)g.scale.setScalar(o.scale);
    if(o.color&&o.base)put(root,cyl(.42,.46,.07,14),o.color,0,.035,0,{flat:1});
    root.position.set(o.x,0,o.z);root.rotation.y=o.rot||0;cast.add(root);
    const lb=document.createElement("div");lb.className="rpg-label"+(o.cls?" "+o.cls:"");
    const nm=document.createElement("b");nm.textContent=o.name||"";const bar=document.createElement("i"),fill=document.createElement("u");bar.append(fill);lb.append(nm,bar);labels.append(lb);
    const A={id,root,g,p:g.userData,lb,fill,nm,h:(TALL[o.kind]||1.65)*(o.scale||1)+.15,ph:Math.random()*6,walk:0,down:false,q:Promise.resolve(),home:[o.x,o.z,o.rot||0],kind:o.kind,gone:false};
    actors.set(id,A);setHp(id,1);
    if(!reduce){g.scale.multiplyScalar(.01);const s=o.scale||1;tw(420,k=>g.scale.setScalar(Math.max(.01,s*(k<.7?k/.7*1.12:1.12-(k-.7)/.3*.12))))}
    return A;
  }
  function remove(id){const A=actors.get(id);if(!A)return;A.gone=true;cast.remove(A.root);A.lb.remove();actors.delete(id)}
  function setHp(id,f){const A=actors.get(id);if(!A)return;A.fill.style.transform="scaleX("+Math.max(0,Math.min(1,f))+")";A.fill.className=f<.3?"low":""}
  function tag(id,name,cls){const A=actors.get(id);if(!A)return;if(name!=null)A.nm.textContent=name;A.lb.className="rpg-label"+(cls?" "+cls:"")}
  const face=(A,x,z)=>{const dx=x-A.root.position.x,dz=z-A.root.position.z;if(Math.abs(dx)+Math.abs(dz)<.01)return;turn(A,Math.atan2(dx,dz))};
  function turn(A,to){let d=(to-A.root.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;const from=A.root.rotation.y;tw(160,k=>{A.root.rotation.y=from+d*k})}
  function go(A,x,z,o){
    o=o||{};const fx=A.root.position.x,fz=A.root.position.z;const d=Math.hypot(x-fx,z-fz);if(d<.02)return Promise.resolve();
    face(A,x,z);const ms=Math.min(o.max||1300,Math.max(260,d*(o.per||230)));A.walk=1;
    return tw(ms,k=>{const e=ease(k);A.root.position.x=fx+(x-fx)*e;A.root.position.z=fz+(z-fz)*e;A.root.position.y=o.jump?Math.sin(k*Math.PI)*o.jump:0}).then(()=>{A.walk=0;A.root.position.y=0});
  }
  /* Actions on one actor run in order; different actors move at the same time. */
  const queue=(id,fn)=>{const A=actors.get(id);if(!A)return Promise.resolve();A.q=A.q.then(()=>A.gone?null:fn(A)).catch(()=>{});return A.q};
  const move=(id,x,z,o)=>queue(id,A=>go(A,x,z,o));
  function swing(A){if(A.p.show){A.p.show(1);return tw(620,k=>{A.p.body.position.x=-Math.sin(k*Math.PI)*.35}).then(()=>{if(!A.down)A.p.show(0)})}const a=A.p.arms[A.p.arms.length>1?1:0];if(A.p.tent||A.p.wings||!a)return tw(320,k=>{A.p.body.position.z=Math.sin(k*Math.PI)*.7;if(A.p.jaw)A.p.jaw.rotation.x=.22+Math.sin(k*Math.PI)*.5});A.busy=1;return tw(330,k=>{a.rotation.x=k<.4?-2.6*(k/.4):-2.6+3.4*((k-.4)/.6);A.p.body.position.z=Math.sin(k*Math.PI)*.32}).then(()=>{A.busy=0;a.rotation.x=0;A.p.body.position.z=0})}
  function flash(A,m){const old=[];A.g.traverse(q=>{if(q.isMesh&&!q.userData.ink){old.push([q,q.material]);q.material=m||WHITE}});tw(110,()=>{}).then(()=>old.forEach(([q,o])=>{q.material=o}))}
  function hurt(id,text,big){const A=actors.get(id);if(!A)return;if(A.p.sprite){const c=A.p.sprite.material.color;c.set("#ff8a7a");tw(150,()=>{}).then(()=>c.set("#ffffff"))}if(!A.flashing){A.flashing=1;flash(A);setTimeout(()=>{A.flashing=0},260)}float(id,text,big?"crit":"dmg");burst(A.root.position.x,A.h*.55,A.root.position.z,big?"#f6c21c":"#ff6b5e",big?18:9);if(!reduce)tw(260,k=>{A.g.position.x=Math.sin(k*18)*.09*(1-k)});if(big)shake=.35}
  function fall(id,stay){return queue(id,A=>{A.down=true;if(A.p.show){A.p.show(2);return tw(1500,()=>{}).then(()=>{if(!stay&&actors.get(id)===A)remove(id)})}return tw(520,k=>{A.g.rotation.x=-Math.PI/2*ease(k);A.g.position.y=.12*k}).then(()=>{if(stay)return;burst(A.root.position.x,.4,A.root.position.z,"#fffaee",16);return tw(260,k=>A.g.scale.setScalar(Math.max(.01,1-k))).then(()=>{if(actors.get(id)===A)remove(id)})})})}
  function rise(id){return queue(id,A=>{if(!A.down)return;A.down=false;if(A.p.show)A.p.show(0);return tw(420,k=>{A.g.rotation.x=-Math.PI/2*(1-k);A.g.position.y=.12*(1-k)})})}
  function float(id,text,cls){const A=actors.get(id);if(!A||!text)return;const d=document.createElement("span");d.className="rpg-float "+(cls||"");d.textContent=text;labels.append(d);floats.push({d,A,x:A.root.position.x,y:A.h+.1,z:A.root.position.z,t:0})}
  const floats=[];

  /* ---------- effects ---------- */
  const bits=[];
  function burst(x,y,z,c,n){if(reduce)return;for(let i=0;i<n&&bits.length<160;i++){const q=new T.Mesh(ball(.07,0),glow(c));q.position.set(x,y,z);cast.add(q);bits.push({q,v:[(Math.random()-.5)*4,Math.random()*3.5+1,(Math.random()-.5)*4],t:0})}}
  function aura(id,c){const A=actors.get(id);if(!A)return;const m=new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide});const q=new T.Mesh(ring(.5,.05),m);q.rotation.x=Math.PI/2;cast.add(q);tw(900,k=>{q.position.set(A.root.position.x,.1+k*A.h,A.root.position.z);m.opacity=1-k}).then(()=>{cast.remove(q);m.dispose()});burst(A.root.position.x,.5,A.root.position.z,c,8)}
  function blast(x,z,c,r){const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8});const q=new T.Mesh(ball(1,2),m);q.position.set(x,.5,z);cast.add(q);shake=.3;burst(x,.6,z,c,20);return tw(480,k=>{q.scale.setScalar(.2+k*(r||1.6));m.opacity=.8*(1-k)}).then(()=>{cast.remove(q);m.dispose()})}
  function shot(A,B,c){const q=new T.Mesh(ball(.16,1),glow(c));cast.add(q);const a=A.root.position,b=B.root.position;const ay=A.h*.7,by=B.h*.5;return tw(Math.max(200,a.distanceTo(b)*75),k=>{q.position.set(a.x+(b.x-a.x)*k,ay+(by-ay)*k+Math.sin(k*Math.PI)*.5,a.z+(b.z-a.z)*k)}).then(()=>cast.remove(q))}
  /* One attack: walk up (or fire from range), swing, then run `land` at the moment it connects. */
  function strike(id,to,o){
    o=o||{};
    return queue(id,async A=>{
      const B=actors.get(to);if(!B){if(o.land)o.land();return}
      const b=B.root.position;const back=[A.root.position.x,A.root.position.z];
      if(o.stop)await go(A,o.stop[0],o.stop[1],o);
      face(A,b.x,b.z);
      if(o.shot){swing(A);await wait(150);await shot(A,B,o.shot)}
      else{
        if(!o.stop&&o.run){const d=Math.hypot(b.x-A.root.position.x,b.z-A.root.position.z)||1;const k=Math.max(0,(d-(o.reach||1.1))/d);await go(A,A.root.position.x+(b.x-A.root.position.x)*k,A.root.position.z+(b.z-A.root.position.z)*k,{per:110,max:480})}
        const s=swing(A);await wait(200);s.catch(()=>{});
      }
      if(o.land)o.land();
      await wait(240);
      if(o.end)await go(A,o.end[0],o.end[1],{per:200});
      else if(o.run&&!o.stop&&!A.down){await go(A,back[0],back[1],{per:90,max:420});turn(A,A.home[2])}
    });
  }

  /* ---------- sets ---------- */
  let torches=[],drift=[];
  function clearWorld(){[...world.children].forEach(c=>world.remove(c));torches=[];drift=[]}
  function sky(top,bottom,near,far){
    const c=document.createElement("canvas");c.width=4;c.height=128;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,top);gr.addColorStop(.62,bottom);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fillRect(0,0,4,128);
    if(scene.background&&scene.background.dispose)scene.background.dispose();
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;scene.background=t;scene.fog=new T.Fog(bottom,near,far);
    if(L){L.U.uSun.value.set(bottom);L.U.uRim.value.set(bottom).lerp(new T.Color("#ffffff"),.35);
      t.mapping=T.EquirectangularReflectionMapping;pm=pm||new T.PMREMGenerator(renderer);const old=env;env=pm.fromEquirectangular(t);scene.environment=env.texture;scene.environmentIntensity=.55;t.mapping=T.UVMapping;t.needsUpdate=true;if(old)old.dispose()}
  }
  /* the painting behind a set, on a wide curved wall far back. It moves a little less than the set does, so the place feels deep. */
  let pm=null,env=null;const walls={};
  function behind(name,o){
    o=o||{};const P=window.GN_PLATES,src=P&&P.src(name);if(!src)return;
    const m=walls[name]||(walls[name]=(()=>{const t=new T.TextureLoader().load(src,()=>{x.visible=true});t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=-1;const x=new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false});x.visible=false;return x})());
    m.color.setScalar(o.lit||.92);const R=o.r||34,arc=o.arc||1.6,h=R*arc*9/16,q=new T.Mesh(geos["w"+R+arc]||(geos["w"+R+arc]=new T.CylinderGeometry(R,R,h,48,1,true,Math.PI-arc/2,arc)),m);
    q.position.set(0,h/2+(o.y==null?-h*.42:o.y),8);q.renderOrder=-5;world.add(q)}
  const rand=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(20261222);
  const tree=(x,z,s,c)=>{const g=grp(world,x,0,z);put(g,cyl(.12,.18,.8,6),WOOD,0,.4,0);put(g,cone(.8,1.3,7),c||"#2c6b34",0,1.3,0);put(g,cone(.6,1.1,7),c||"#347a3c",0,2,0);g.scale.setScalar(s);return g};
  const rock=(x,z,s,c)=>put(world,stone(.6),c||"#6d6a62",x,.2*s,z,{s:[s,s*.8,s],r:[rand()*3,rand()*3,0]});
  const torch=(x,z,c,h)=>{put(world,cyl(.05,.07,h||1.4,5),WOOD,x,(h||1.4)/2,z);const f=put(world,cone(.13,.36,6),glow(c||"#ffb13b"),x,(h||1.4)+.18,z,{flat:1});torches.push(f)};
  const lamp=(c,x,y,z,i,d)=>{const l=new T.PointLight(c,i||30,d||14);l.position.set(x,y,z);world.add(l);return l};
  const pillar=(x,z,h,c)=>{put(world,cyl(.4,.46,h,8),c,x,h/2,z);put(world,boxG(1.1,.24,1.1),c,x,h,z);put(world,boxG(1.1,.24,1.1),c,x,.12,z)};
  const around=(n,r0,r1,fn,skip)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rand()*.4,r=r0+rand()*(r1-r0);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(skip&&skip(x,z))continue;fn(x,z,.7+rand()*.9)}};
  const front=(x,z)=>z>2&&Math.abs(x)<z*1.3;            // keep the space before the camera clear
  function floor(c,r){const q=put(world,cyl(r||17,r||17,.4,40),c,0,-.2,0,{flat:1});q.receiveShadow=true;return q}
  /* worn spots in the ground, with soft ragged edges */
  let blots=null;
  function patches(n,c,r){
    blots=blots||[0,1,2,3].map(k=>{const v=document.createElement("canvas");v.width=v.height=128;const g=v.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,128,128);g.fillStyle="#fff";g.filter="blur(5px)";g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,q=40+Math.sin(a*3+k*2)*6+Math.sin(a*7+k*5)*4+Math.sin(a*13+k)*2.5;g.lineTo(64+Math.cos(a)*q,64+Math.sin(a)*q)}g.fill();return new T.CanvasTexture(v)});
    for(let i=0;i<n;i++){const a=rand()*6.3,d=rand()*r,z=.7+rand()*1.5,m=mat(c,{transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
      const k=c+"b"+i%4,mm=mats[k]||(mats[k]=(()=>{const x=m.clone();x.alphaMap=blots[i%4];if(L)L.patch(x,{grain:.8,bump:.8,rim:0,scale:3});return x})());
      const q=put(world,G("Plane",2,2),mm,Math.cos(a)*d,.012+i*.0004,Math.sin(a)*d,{flat:1,r:[-Math.PI/2,0,rand()*6],s:z});q.receiveShadow=true}}
  /* grass, or little crystals: one mesh however many there are */
  function tufts(n,c,r0,r1,o){
    o=o||{};const k="tuft"+(o.wide||1);let g=geos[k];if(!g){const v=[],ix=[],nn=[];for(let i=0;i<5;i++){const a=i*1.256,x=Math.cos(a),z=Math.sin(a),w=.035*(o.wide||1);v.push(x*.03-z*w,0,z*.03+x*w, x*.03+z*w,0,z*.03-x*w, x*.13,.3+(i%2)*.1,z*.13);nn.push(0,1,0,0,1,0,0,1,0);ix.push(i*3,i*3+1,i*3+2)}g=geos[k]=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("normal",new T.Float32BufferAttribute(nn,3));g.setIndex(ix)}
    const q=new T.InstancedMesh(g,mat(c,{side:T.DoubleSide}),n),M=new T.Object3D(),C=new T.Color();for(let i=0;i<n;i++){const a=rand()*6.3,d=r0+Math.sqrt(rand())*(r1-r0),z=(.6+rand()*.9)*(o.s||1);M.position.set(Math.cos(a)*d,0,Math.sin(a)*d);M.rotation.y=rand()*6;M.scale.set(z,z*(.7+rand()*.7),z);M.updateMatrix();q.setMatrixAt(i,M.matrix);q.setColorAt(i,C.setScalar(.75+rand()*.5))}q.receiveShadow=true;world.add(q)}
  const palm=(x,z,s)=>{const g=grp(world,x,0,z);for(let i=0;i<5;i++)put(g,cyl(.1,.13,.55,6),"#9a7040",i*i*.03,.27+i*.5,0,{r:[0,0,-i*.06]});for(let i=0;i<7;i++){const a=i/7*6.28;put(g,cone(.16,1.5,4),"#3a8f3e",.5+Math.cos(a)*.6,2.55,Math.sin(a)*.6,{r:[Math.sin(a)*1.9,0,-Math.cos(a)*1.9],s:[1,1,.4]})}g.scale.setScalar(s)};
  const light=(hc,hg,hi,sc,si,px,py,pz)=>{hemi.color.set(hc);hemi.groundColor.set(hg);hemi.intensity=hi;sun.color.set(sc);sun.intensity=si;sun.position.set(px,py,pz);if(F){hemi.intensity*=.82;sun.intensity*=1.35;L.film({cool:new T.Color(hg).lerp(new T.Color("#4a6cc8"),.5),warm:sc,k:.5})}};
  const SETS={
    forest(){sky("#0f2547","#3d6b57",14,34);light("#cfe6ff","#23402a",1.5,"#ffe9b8",2.4,-6,11,7);floor("#3c6b35");tufts(700,"#4d8a3f",1.5,13);tufts(60,"#e8c85a",3,11,{s:.6});patches(26,"#345e2e",9);patches(10,"#7a6240",4);around(30,8,15,(x,z,s)=>tree(x,z,s),front);around(9,5.5,8,(x,z,s)=>rock(x,z,s*.7),front);torch(-4.6,-2.6);torch(4.6,-2.6);lamp("#ffb13b",0,3,-3,24)},
    cave(){sky("#07060c","#1e1a2b",10,26);light("#9aa4ff","#1a1420",1.05,"#b9c4ff",1.5,4,12,6);floor("#4a4456");tufts(140,"#6a6190",3,11,{wide:1.6});patches(26,"#3f3a4b",9);around(26,7,11,(x,z,s)=>put(world,cone(.8*s,3.4*s,6),"#3a3446",x,1.6*s,z),front);around(12,5,9,(x,z,s)=>put(world,cone(.35*s,1.6*s,5),"#5c5470",x,7-.6*s,z-3,{r:[Math.PI,0,0]}));around(9,5,8,(x,z,s)=>{put(world,cone(.16*s,.9*s,4),glow("#6fe0ff"),x,.4,z,{r:[.2,0,.3],flat:1})},front);torch(-4.4,-3);torch(4.4,-3);lamp("#6fe0ff",-5,2.4,-3,30);lamp("#ffb13b",4,2.6,-2,26)},
    pyramid(){sky("#120b06","#4a3216",12,30);light("#ffe0a8","#3a2410",1.25,"#ffdca0",2,-5,12,6);const f=floor("#b08a4e");f.receiveShadow=true;for(let i=-6;i<=6;i++)for(let j=-5;j<=4;j++)if((i+j)%2)put(world,boxG(1.1,.02,1.1),"#a37e44",i*1.1,.01,j*1.1,{flat:1}).receiveShadow=true;for(let i=-3;i<=3;i++)if(i)pillar(i*2.1,-5.4,4.4,"#c9a566");put(world,boxG(18,6,.6),"#8f6c38",0,3,-7.4);[-1,1].forEach(s=>{pillar(6.8*s,-1.6,4.4,"#c9a566");put(world,boxG(1.4,.4,1.4),"#c9a566",3.1*s,.2,-4.1);put(world,cone(.5,1.3,4),GOLD,3.1*s,1.05,-4.1);torch(4.8*s,-3.4)});for(let i=0;i<9;i++)put(world,boxG(.5,.5,.05),glow(i%2?"#2f9ad0":"#f6c21c"),-6+i*1.5,3.4+(i%3)*.5,-7.05,{flat:1,r:[0,0,i%2?.78:0]});lamp("#ffb13b",0,3.4,-4,44,16)},
    beach(){sky("#1a4a8c","#f0a46a",18,46);light("#fff0d0","#6a7a5a",1.5,"#ffd29a",2.6,-8,9,5);floor("#e6cf98",13);tufts(90,"#a8b45a",5,12);const w=put(world,cyl(60,60,.1,40),"#1f8fa8",0,-.3,0,{flat:1});w.receiveShadow=false;patches(18,"#d9bf84",9);around(9,8,12,(x,z,s)=>palm(x,z,s),front);around(7,6,10,(x,z,s)=>rock(x,z,s*.6,"#b9a27c"),front);const h=grp(world,-3.6,.2,-6.6);put(h,boxG(4.4,1.2,1.7),"#6b4326",0,.5,0,{r:[0,0,.16]});put(h,cyl(.1,.13,4.4,6),WOOD,.3,2.6,0,{r:[0,0,.2]});put(h,boxG(1.9,1.5,.04),"#efe6cc",-.05,3,.1,{r:[0,.1,.2]});torch(4.4,-2.6);lamp("#ffb13b",4,2.5,-2,16)},
    bluehole(){sky("#021226","#0c5074",9,27);light("#9ee6ff","#06283a",1.35,"#c8f4ff",1.6,2,13,5);floor("#2a6f86");tufts(420,"#3f9a7a",2.5,11,{s:1.3});patches(26,"#25637a",9);around(16,7,11,(x,z,s)=>put(world,stone(1.5),"#1d4a5e",x,.9*s,z,{s:[s,1.8*s,s]}),front);const cc=["#ff7a6b","#f6c21c","#d64593","#8ee07e"];around(18,5,8.5,(x,z,s)=>{for(let k=0;k<3;k++)put(world,cone(.13*s,1.1*s,5),cc[Math.floor(rand()*4)],x+(k-1)*.22,.5*s,z,{r:[(k-1)*.3,0,(k-1)*.35]})},front);for(let i=0;i<14;i++){const b=put(world,ball(.08+rand()*.1),mat("#c8f4ff",{transparent:true,opacity:.5}),(rand()-.5)*14,rand()*6,-1-rand()*5,{flat:1});drift.push(b)}lamp("#3fd6ff",0,4,-4,46,17)},
    lair(){sky("#120303","#4a120a",11,29);light("#ffb59a","#3a0f08",1.05,"#ffb080",1.9,-5,12,6);floor("#4a3230");patches(18,"#3d2927",9);for(let i=0;i<9;i++){const a=rand()*6.3,d=5.2+rand()*4;const x=Math.cos(a)*d,z=Math.sin(a)*d;if(!front(x,z))put(world,cyl(.5+rand()*.7,.5+rand()*.7,.03,8),glow("#ff6a1f"),x,.03,z,{flat:1})}around(20,8,12,(x,z,s)=>put(world,cone(1*s,4*s,5),"#33201f",x,1.9*s,z),front);[-1,1].forEach(s=>{const g=grp(world,4.6*s,0,-4.4);for(let i=0;i<30;i++)put(g,cyl(.16,.16,.07,8),GOLD,(rand()-.5)*2,.05+rand()*.55,(rand()-.5)*1.4,{r:[rand(),0,rand()]});put(g,boxG(.8,.5,.5),WOOD,0,.4,.3);torch(3*s,-4.6)});lamp("#ff6a1f",0,2,-5,60,18);lamp("#f6c21c",5,2,-3,16)},
    snow(){sky("#16305c","#a9cfe8",15,38);light("#eef8ff","#7a9ab8",1.5,"#ffffff",2.1,-6,12,7);floor("#e9f4fb");tufts(160,"#b9d8ea",3,13,{s:.7});patches(24,"#d5e8f4",9);around(24,8,15,(x,z,s)=>tree(x,z,s,rand()<.5?"#dff0f8":"#5d8f8a"),front);around(10,5.5,9,(x,z,s)=>rock(x,z,s*.8,"#b9d8ea"),front);[-1,1].forEach(s=>{put(world,boxG(2,1.5,1.7),"#7a5236",5.6*s,.75,-5.2);put(world,cone(1.75,1.2,4),"#ffffff",5.6*s,2.1,-5.2,{r:[0,.785,0]});put(world,boxG(.5,.5,.05),glow("#ffd76a"),5.6*s,.85,-4.33);torch(3.4*s,-3)});for(let i=0;i<16;i++)drift.push(put(world,ball(.05,0),glow("#ffffff"),(rand()-.5)*14,rand()*6,-1-rand()*5,{flat:1}));lamp("#ffd76a",0,3,-4,26,15)},
    sky(){sky("#1c1140","#e08a5a",16,44);light("#ffe6d0","#5a3a7a",1.35,"#ffd0a0",2.2,-7,10,6);floor("#7d6a92",8.4);patches(12,"#6d5b82",6);const cl=(x,y,z,s)=>{for(let k=0;k<4;k++)put(world,ball(.9,1),"#f3d9e6",x+(k-1.5)*s*.9,y+(k%2)*.3*s,z,{s:[s,s*.6,s],flat:1})};for(let i=0;i<9;i++)cl(-14+i*3.6,-1.2+rand()*2.2,-9-rand()*4,1+rand());put(world,cyl(.16,.4,9,6),"#4a4a66",0,4.5,-6);for(let i=1;i<5;i++)put(world,boxG(2.4-.4*i,.1,.1),"#8d8db0",0,1.7*i,-6);put(world,ball(.26,1),glow("#ff4a5a"),0,9.1,-6,{flat:1});[-1,1].forEach(s=>{for(let i=0;i<4;i++)put(world,cyl(.05,.05,1,5),"#c8b8e0",(4+i)*s,.5,-3.4+i*.8);torch(3.6*s,-4,"#8fd8ff",2)});lamp("#8fd8ff",0,5,-4,40,18)},
    circuit(){sky("#04060f","#152a4a",12,30);light("#bcd8ff","#101a30",1.2,"#dfeaff",1.7,4,12,6);floor("#262f40");for(let i=-5;i<=5;i++){put(world,boxG(.05,.02,14),glow(i%2?"#1f8fb8":"#2a4a7a"),i*1.4,.012,0,{flat:1});put(world,boxG(14,.02,.05),glow("#23406a"),0,.013,i*1.3,{flat:1})}const cc=["#8a5a3a","#5b6a7c","#9a8a4a","#6d4a5a","#4a7a74"];around(28,7,12,(x,z,s)=>{const c=cc[Math.floor(rand()*5)];put(world,rand()<.5?boxG(1.4,1.2,1.4):cyl(.6,.7,1.6,8),c,x,.6*s,z,{s:[s,s,s],r:[rand()*.6,rand()*3,rand()*.6]});if(rand()<.4)put(world,ball(.1,0),glow("#ff6a3a"),x,1.7*s,z,{flat:1})},front);[-1,1].forEach(s=>{put(world,boxG(.3,5,.3),"#e0a82a",6*s,2.5,-5);put(world,boxG(3,.3,.3),"#e0a82a",4.8*s,5,-5);torch(3.4*s,-3.6,"#5df0ff",1.8)});lamp("#5df0ff",0,3.6,-4,40,17);lamp("#ff8a3a",5,2,-2,18)},
    swamp(){sky("#1a1030","#5d8a6a",10,28);light("#e6ffd8","#2a3a2a",1.35,"#fff0b8",1.7,-5,11,6);floor("#4d5a34");tufts(600,"#6d8a3f",1.5,12);tufts(80,"#c77fd8",3,10,{s:.7});patches(16,"#3a4a3c",9);for(let i=0;i<8;i++){const a=rand()*6.3,d=4.5+rand()*4,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!front(x,z))put(world,cyl(.7+rand(),.7+rand(),.03,10),"#3f7a7a",x,.02,z,{flat:1})}const mc=["#d8506a","#e0a03a","#9b5fd0","#4ab0a0"];around(18,6.5,12,(x,z,s)=>{const c=mc[Math.floor(rand()*4)];put(world,cyl(.18*s,.3*s,2.2*s,7),"#efe2c4",x,1.1*s,z);put(world,ball(1,1),c,x,2.3*s,z,{s:[1.15*s,.6*s,1.15*s]});put(world,ball(.16*s,0),glow("#fff2b8"),x+.5*s,2.65*s,z+.5*s,{flat:1})},front);around(7,5,8,(x,z,s)=>rock(x,z,s*.6,"#5d6a4a"),front);for(let i=0;i<14;i++)drift.push(put(world,ball(.05,0),glow("#d8ff8a"),(rand()-.5)*13,rand()*5,-rand()*5,{flat:1}));lamp("#b8ff8a",0,3,-3,30,16)},
    castle(){sky("#0d0714","#3b2c48",12,30);light("#efe6f2","#241a2e",1.2,"#fff4e6",1.7,-4,12,6);floor("#5a4d64");for(let i=-6;i<=6;i++)for(let j=-5;j<=4;j++)if((i+j)%2)put(world,boxG(1.1,.02,1.1),"#4c4057",i*1.1,.01,j*1.1,{flat:1}).receiveShadow=true;put(world,boxG(18,7,.6),"#3f3349",0,3.4,-7.4);for(let i=-3;i<=3;i++)if(i)pillar(i*2.2,-5.6,5,"#d9d0c2");for(let i=0;i<9;i++){const x=-4.4+i*1.1;put(world,boxG(.62,i===4?3.2:2.5,.16),"#efe6d6",x,i===4?1.6:1.25,-6.4);put(world,boxG(.62,.12,.6),"#6d5278",x,.7,-6.1)}put(world,ring(.7,.08),glow("#efe6d6"),0,5,-7,{flat:1});put(world,boxG(1.3,.07,.05),glow("#efe6d6"),0,5,-7,{flat:1});[-1,1].forEach(s=>torch(6*s,-3,"#d9b8ff",1.8));lamp("#d9b8ff",0,4,-4,42,17)},
    tavern(){sky("#1a0f08","#3a2412",11,28);light("#ffe2b8","#3a2412",1.35,"#ffd9a0",1.9,-4,11,7);floor("#6b4526");for(let i=-8;i<=8;i++)put(world,boxG(.05,.02,15),"#573619",i*1.05,.012,0,{flat:1});put(world,boxG(18,6,.5),"#4a2f1a",0,3,-6.4);[-1,1].forEach(s=>{put(world,cyl(.8,.8,.12,12),WOOD,4.4*s,.85,-2.6);put(world,cyl(.12,.2,.8,6),WOOD,4.4*s,.4,-2.6);put(world,cyl(.1,.09,.24,7),GOLD,4.2*s,1.03,-2.5);put(world,cyl(.55,.6,1.1,10),"#8a5a2c",6.4*s,.55,-4.6);torch(2.7*s,-5.6,null,2.4)});put(world,boxG(2.4,2,.6),"#6d6a62",0,1,-6);put(world,cone(.5,1,6),glow("#ff8a2b"),0,.7,-5.6,{flat:1});lamp("#ff9a3b",0,2,-4.4,50,16)}
  };
  /* the painting that hangs behind each set */
  const WALL={forest:["dnd"],cave:["p-crystal"],pyramid:["dnd-pyramid"],bluehole:["dnd-bluehole"],lair:["p-volcano"],snow:["p-snow"],sky:["p-cloud"],circuit:["p-circuit"],swamp:["p-shrooms"],castle:["p-haunt"]};
  function set(name){onBoard=false;lift=.08;aim();clearWorld();clearCast();(SETS[name]||SETS.cave)();if(WALL[name])behind(...WALL[name]);shot0([0,4.9,10.6],[0,1,-.7])}

  /* The Check Yaself battlefield. Tile (r,c) sits at x=(r-3.5), z=(c-3.5): the two teams face each other left and right. */
  function board(colors){
    onBoard=true;    clearWorld();clearCast();sky("#070320","#5a1d86",26,64);light("#cfd6ff","#2a1a5a",1.35,"#e6dcff",2.3,-5,13,8);
    /* Inside the game console: a glass board on a grid that runs to the horizon, one glowing castle for each side. */
    const NEON="#3fe6ff",ground=put(world,cyl(30,30,.4,40),mat("#140c3a",{roughness:.3,metalness:.4}),0,-.62,0,{flat:1});ground.receiveShadow=true;
    for(let i=-9;i<=9;i++){put(world,boxG(.035,.02,60),glow("#4a2fa8"),i*2.4,-.4,-8,{flat:1});put(world,boxG(60,.02,.035),glow("#4a2fa8"),0,-.4,i*2.4-8,{flat:1})}
    put(world,boxG(9,.6,9),"#171048",0,-.32,0);[-1,1].forEach(k=>{put(world,boxG(9.1,.07,.07),glow(NEON),0,-.02,4.52*k,{flat:1});put(world,boxG(.07,.07,9.1),glow(colors[k>0?1:0]),4.52*k,-.02,0,{flat:1})});
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const q=put(world,boxG(.95,.14,.95),mat((r+c)%2?"#7488ff":"#2c2590",{roughness:.2,metalness:.35}),r-3.5,-.06+rand()*.02,c-3.5);q.castShadow=false;q.receiveShadow=true}
    [0,1].forEach(t=>{const s=t?1:-1,c=colors[t],L=glow(c);const g=grp(world,7.6*s,-.4,0);
      put(g,boxG(1.6,2.5,8),"#1a1346",0,1.25,0);for(let i=0;i<8;i++)put(g,boxG(1.6,.4,.5),"#241a5e",0,2.7,-3.5+i);
      put(g,boxG(.06,.07,8),L,-.82*s,2.46,0,{flat:1});put(g,boxG(.06,.07,8),L,-.82*s,.1,0,{flat:1});
      [-1,1].forEach(k=>{put(g,cyl(.9,1,4,9),"#1f1752",0,2,4.3*k);put(g,cyl(.94,.94,.08,9),L,0,3.2,4.3*k,{flat:1});put(g,cyl(1.01,1.01,.08,9),L,0,1,4.3*k,{flat:1});put(g,cone(1.15,1.5,9),c,0,4.75,4.3*k);put(g,cyl(.03,.03,1.3,4),"#9aa4d8",0,6,4.3*k);put(g,boxG(.04,.4,.75),L,0,6.4,4.3*k+.36,{flat:1})});
      put(g,boxG(.1,1.7,1.3),"#0b0724",-.82*s,.85,0);put(g,boxG(.08,1.2,.9),L,-.84*s,1.7,2.4,{flat:1});put(g,boxG(.08,1.2,.9),L,-.84*s,1.7,-2.4,{flat:1})});
    for(let i=0;i<26;i++){const q=put(world,boxG(.5,.5,.5),i%3?"#3a2f9c":glow(i%2?NEON:"#ff5ac8"),(rand()-.5)*30,rand()*7,-8-rand()*12,{r:[rand()*3,rand()*3,0],s:.4+rand()*1.3,flat:1});drift.push(q)}
    for(let i=0;i<7;i++){const x=-24+i*8,z=-24-rand()*4,H=7+rand()*5;put(world,cone(4+rand()*3,H,4),"#1d1450",x,2,z,{flat:1})}
    [[-4.8,-4.8],[4.8,-4.8],[-4.8,4.8],[4.8,4.8]].forEach(([x,z])=>torch(x,z,NEON,1));
    behind("chess",{r:44,arc:1.5});lift=.03;aim();shot0([0,10.6,11.4],[0,-.2,.1]);
  }
  const chests=new Map();
  function chest(id,x,z){if(chests.has(id))return;const g=grp(cast,x,0,z);put(g,boxG(.5,.3,.36),WOOD,0,.17,0);put(g,cyl(.18,.18,.5,8),"#9a6432",0,.33,0,{r:[0,0,Math.PI/2]});put(g,boxG(.1,.16,.05),GOLD,0,.3,.19);put(g,boxG(.06,.42,.4),GOLD,-.18,.2,0);put(g,boxG(.06,.42,.4),GOLD,.18,.2,0);chests.set(id,g);burst(x,.5,z,GOLD,10)}
  function unchest(id){const g=chests.get(id);if(!g)return;burst(g.position.x,.5,g.position.z,GOLD,16);cast.remove(g);chests.delete(id)}
  function clearCast(){[...actors.keys()].forEach(remove);[...cast.children].forEach(c=>cast.remove(c));chests.clear();bits.length=0;floats.splice(0).forEach(f=>f.d.remove());tweens.forEach(t=>t.ok());tweens.clear()}

  /* ---------- camera and loop ---------- */
  let base=[[0,5,10],[0,1,0]],pos=new T.Vector3(0,5,10),look=new T.Vector3(),foc=null,shake=0,still=false;
  const wantP=new T.Vector3(),wantL=new T.Vector3(),v3=new T.Vector3();
  function shot0(p,l){base=[p,l];foc=null;still=false;if(!reduce)pos.set(p[0]+2.5,p[1]+3,p[2]+4);else pos.set(...p);look.set(...l)}
  /* Lean the camera toward a spot for a moment. */
  function focus(x,z,ms,amt){foc={x,z,until:clock+(ms||1500),amt:amt==null?.38:amt}}
  let onBoard=false,clock=0,last=0,w=0,h=0,slow=0,frames=0;
  function size(){const a=box.clientWidth,b=box.clientHeight;if(a&&b&&(a!==w||b!==h)){w=a;h=b;renderer.setSize(a,b,false);aim()}}
  /* The words sit over the bottom of the picture, so the middle of the scene moves up a little. */
  let lift=0;function aim(){if(!w||!h)return;cam.aspect=w/h;cam.setViewOffset(w,h,0,h*lift,w,h);cam.updateProjectionMatrix()}
  /* A camera that stays where it is put, whoever is in the scene: behind the party, at eye height. */
  function view(p,l,up){shot0(p,l);still=true;if(up!==lift){lift=up||0;aim()}}
  function step(dt){
    clock+=dt;const t=clock/1000;
    [...tweens].forEach(q=>{q.t+=dt;const k=Math.min(1,q.t/q.ms);q.fn(k);if(k>=1){tweens.delete(q);q.ok()}});
    actors.forEach(A=>{
      const p=A.p;if(A.down)return;const s=Math.sin(t*2.2+A.ph);
      if(A.walk){const f=Math.sin(t*13);p.legs.forEach((l,i)=>{l.rotation.x=(i%2?1:-1)*(i>1?-1:1)*f*.7});if(!A.busy&&!p.horse)p.arms.forEach((a,i)=>{a.rotation.x=(i?1:-1)*f*.45});p.body.position.y=Math.abs(f)*.07}
      else{p.legs.forEach(l=>{l.rotation.x*=.8});p.body.position.y=reduce?0:s*.018+.018;
        if(p.squash)p.body.scale.set(1-s*.05*p.squash,1+s*.07*p.squash,1-s*.05*p.squash);
        if(p.wings)p.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.1+s*.22)});
        else if(p.tent)p.arms.forEach((a,i)=>{a.rotation.z=Math.sin(t*1.7+i)*.2});
        else if(!A.busy)p.arms.forEach((a,i)=>{a.rotation.x=s*.06*(i?1:-1)});
        if(p.head)p.head.rotation.y=reduce?0:Math.sin(t*.7+A.ph)*.16}
    });
    for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;const d=dt/1000;b.v[1]-=9*d;b.q.position.x+=b.v[0]*d;b.q.position.y+=b.v[1]*d;b.q.position.z+=b.v[2]*d;b.q.scale.setScalar(Math.max(.01,1-b.t/750));if(b.t>750){cast.remove(b.q);bits.splice(i,1)}}
    if(!reduce){torches.forEach((f,i)=>{f.scale.set(1,1+Math.sin(t*9+i*2)*.18,1)});drift.forEach((b,i)=>{b.position.y+=dt*.0006;b.position.x+=Math.sin(t+i)*.002;if(b.position.y>6.5)b.position.y=0});chests.forEach(g=>{g.rotation.y=Math.sin(t*1.6)*.4;g.position.y=.05+Math.abs(Math.sin(t*2))*.08})}
    const [bp,bl]=base;wantP.set(...bp);wantL.set(...bl);
    /* A wide TV panel can sit closer: as near as the cast allows. */
    if(!onBoard&&!still){let m=3;actors.forEach(A=>{m=Math.max(m,Math.abs(A.root.position.x))});v3.copy(wantP).sub(wantL).multiplyScalar(Math.min(1.15,Math.max(.52,(m+1.3)/(4*cam.aspect))));wantP.copy(wantL).add(v3)}
    if(!reduce){wantP.x+=Math.sin(t*.13)*(still?.35:1.3);if(still)wantP.y+=Math.sin(t*.9)*.03}
    if(foc){if(clock>foc.until)foc=null;else if(!reduce){v3.set(foc.x,.8,foc.z);wantL.lerp(v3,foc.amt);wantP.lerp(v3,foc.amt*(still?.3:.62))}}
    const e=1-Math.pow(.12,dt/1000);pos.lerp(wantP,e);look.lerp(wantL,e);cam.position.copy(pos);
    if(shake>.01&&!reduce){cam.position.x+=(Math.random()-.5)*shake*.5;cam.position.y+=(Math.random()-.5)*shake*.5}shake*=Math.pow(.02,dt/1000);
    cam.lookAt(look);
  }
  function place(){
    cam.updateMatrixWorld();
    actors.forEach(A=>{v3.set(A.root.position.x,A.root.position.y+(A.down?.6:A.h),A.root.position.z).project(cam);A.lb.style.transform=`translate(-50%,-100%) translate(${((v3.x+1)/2*w).toFixed(1)}px,${((1-v3.y)/2*h).toFixed(1)}px)`;A.lb.style.zIndex=String(1000-Math.round(v3.z*900))});
  }
  function drawFloats(dt){for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;if(f.t>1250){f.d.remove();floats.splice(i,1);continue}v3.set(f.x,f.y+f.t/1250*1.1,f.z).project(cam);f.d.style.transform=`translate(-50%,-50%) translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px)`;f.d.style.opacity=f.t>850?String(1-(f.t-850)/400):"1"}}
  function draw(dt){size();step(dt);if(F){F.fine.value=L.level()<3?1:0;L.film({t:clock/1000})}if(L)L.render(scene,cam);else renderer.render(scene,cam);place();drawFloats(dt)}
  let manual=false;
  function loop(now){
    requestAnimationFrame(loop);if(manual)return;const raw=now-last;last=now;if(!box.isConnected||document.hidden)return;
    draw(Math.min(100,raw));
    /* Weak TV or laptop: drop the resolution first, then the glow, then the shadows. */
    frames++;if(raw>45&&raw<1000)slow++;
    if(frames>=90){if(slow>45){if(ratio>.8){ratio=Math.max(.75,ratio-.35);renderer.setPixelRatio(ratio);w=0}else if(L&&L.level()<3)L.step();else if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;sun.castShadow=false}}frames=slow=0}
  }
  requestAnimationFrame(loop);
  return {el:box,set,board,view,add,remove,has:id=>actors.has(id),setHp,tag,move,strike,hurt,fall,rise,float,aura,blast,focus,chest,unchest,burst,
    face:(id,rot)=>{const A=actors.get(id);if(A)A.root.rotation.y=rot},
    at:id=>{const A=actors.get(id);return A?[A.root.position.x,A.root.position.z]:[0,0]},
    /* tests: stop the loop and draw by hand */
    test:{hold(v){manual=v},draw,info:()=>renderer.info.render}};
}
return {load,supported,get now(){return S}};
})();
