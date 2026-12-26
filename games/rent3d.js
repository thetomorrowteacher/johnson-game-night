/* Rent's Due on the TV: the board as a little city you look down on. Tiles are painted with their names, buildings grow on them,
   and the family walks it as tokens. It only draws: games/rent.js hands it the table (sync) and what just happened (play).
   three.js loads only when a TV opens the game; phones never load it. Without WebGL, rent.js draws a flat board instead. */
window.GN_RENT3D=(function(){
"use strict";
const R=window.GN_RENT,AV=window.GN_AV;let T=null,V=null,loading=null;
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function load(){return loading||(loading=import("../vendor/three.module.min.js").then(m=>{T=m;return V=make()}).catch(e=>{console.warn("3D off:",e.message);return null}))}
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
/* the ring: corners 2.1 square, the rest 1.55 across. Space 0 is the near left corner, and the walk goes right along the front */
const S=1.55,C=2.1,HW=C+S*3.5,HD=C+S*2.5;
function cell(i){
  if(i===0)return [-HW+C/2,HD-C/2,C,C];if(i<8)return [-HW+C+S*(i-.5),HD-C/2,S,C];if(i===8)return [HW-C/2,HD-C/2,C,C];
  if(i<14)return [HW-C/2,HD-C-S*(i-8.5),C,S];if(i===14)return [HW-C/2,-HD+C/2,C,C];if(i<22)return [HW-C-S*(i-14.5),-HD+C/2,S,C];
  if(i===22)return [-HW+C/2,-HD+C/2,C,C];return [-HW+C/2,-HD+C+S*(i-22.5),C,S];
}

function make(){
  const box=document.createElement("div");box.className="rpg-3d rd-view";const tags=document.createElement("div");tags.className="rpg-labels";
  const G3=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});let ratio=Math.min(1.5,window.devicePixelRatio||1);G3.setPixelRatio(ratio);G3.shadowMap.enabled=true;G3.domElement.setAttribute("aria-hidden","true");box.append(G3.domElement,tags);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.5,200);
  const hemi=new T.HemisphereLight("#ffffff","#50406a",1.9),sun=new T.DirectionalLight("#fff2dc",2.1);sun.position.set(-7,15,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0015;Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:40});scene.add(hemi,sun);
  const mats={},geos={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,flatShading:true})),glow=c=>mats["g"+c]||(mats["g"+c]=new T.MeshBasicMaterial({color:c}));
  const G=(t,...a)=>geos[t+a]||(geos[t+a]=new T[t+"Geometry"](...a)),grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
  const put=(p,geo,m,x,y,z,r,s)=>{const q=new T.Mesh(geo,typeof m==="string"?mat(m):m);q.position.set(x||0,y||0,z||0);if(r)q.rotation.set(...r);if(s)Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);q.castShadow=true;p.add(q);return q};
  const cube=(p,w,h,d,m,x,y,z,r)=>put(p,G("Box",1,1,1),m,x,y,z,r,[w,h,d]);
  const paint=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const world=grp(scene),city=grp(scene),actors=grp(scene),sparks=grp(scene);let trash=[];const keep=o=>{trash.push(o);return o};
  let B=null,key="",tiles=[],toks=[],coins=[],w=0,h=0,time=0,last=0,shake=0,look={x:0,z:0,k:0},dragon=null,herd=null,dice=null,hot=null,want=null;

  /* ---------- buildings: four sizes, five styles ---------- */
  const WALL={town:["#e8a35c","#c96a4a","#7fb0a0"],tower:["#5f7fc0","#8a6ad0","#3f9ab0"],dome:["#d8dff0","#b8c4e0","#a8d8e0"],tent:["#f06a4a","#f2b02e","#2fae9a"],stone:["#b8a78f","#9f8f86","#c9b8a0"]};
  function windows(g,W,H,D,y,n){for(let r=0;r<n;r++)for(let c=0;c<3;c++)cube(g,W*.18,H/n*.42,.02,glow((r*3+c)%4?"#ffe7a0":"#4a5080"),(c-1)*W*.29,y+H/n*(r+.5),D/2+.011).castShadow=false}
  function house(st,l,c,seed){
    const g=new T.Group(),wl=WALL[st][seed%3];
    if(l===1){cube(g,.62,.34,.34,c,0,.27,0);cube(g,.2,.26,.32,"#f4f0e6",.4,.22,0);cube(g,.44,.03,.22,"#fff7e0",-.04,.42,.24,[.35,0,0]);cube(g,.4,.14,.02,glow("#ffe7a0"),-.04,.3,.175);[[-.2,.15],[.36,.15],[-.2,-.15],[.36,-.15]].forEach(([x,z])=>put(g,G("Cylinder",.08,.08,.06,10),"#241f2a",x,.08,z,[Math.PI/2,0,0]))}
    if(l===2){cube(g,.86,.5,.5,wl,0,.25,0);cube(g,.92,.06,.2,c,0,.42,.33,[.3,0,0]);cube(g,.2,.3,.02,"#4a2e1c",-.24,.16,.26);cube(g,.34,.22,.02,glow("#ffe7a0"),.16,.22,.26);
      if(st==="dome")put(g,G("Sphere",.3,14,8,0,6.3,0,1.57),"#f4f8ff",0,.5,0);else if(st==="tent")put(g,G("Cone",.6,.42,4),c,0,.71,0,[0,Math.PI/4,0]);else if(st==="stone"||st==="town")put(g,G("Cylinder",.36,.36,.88,3),c,0,.58,0,[Math.PI/2,Math.PI/2,Math.PI/2],[1,1,.7]);else cube(g,.5,.12,.3,c,0,.56,0)}
    if(l===3){const H=1.25;cube(g,.66,H,.5,wl,0,H/2,0);windows(g,.66,H,.5,.02,5);cube(g,.72,.07,.56,c,0,H+.03,0);if(st==="dome")put(g,G("Sphere",.28,14,8,0,6.3,0,1.57),"#f4f8ff",0,H+.06,0);else if(st==="tent"||st==="stone")put(g,G("Cone",.42,.5,4),c,0,H+.3,0,[0,Math.PI/4,0]);else{cube(g,.2,.18,.2,"#4a4458",.1,H+.14,0);put(g,G("Cylinder",.015,.015,.4,5),"#dfe6f0",-.18,H+.25,0)}}
    if(l===4){const H=1.5;cube(g,.95,.22,.62,"#f4ecd8",0,.11,0);cube(g,.6,H,.46,wl,0,.22+H/2,0);windows(g,.6,H,.46,.24,6);cube(g,.42,.45,.36,c,0,.22+H+.22,0);
      if(st==="dome")put(g,G("Sphere",.3,16,10),glow("#bff6ff"),0,H+.95,0);else put(g,G("Cone",.26,.62,st==="tower"?16:4),"#ffd23a",0,H+.98,0,[0,Math.PI/4,0]);
      const s=put(g,G("Octahedron",.13,0),glow("#fff6c0"),0,H+1.45,0);g.userData.star=s;[-1,1].forEach(k=>cube(g,.05,.6,.05,glow(c),k*.42,.5,.26))}
    return g;
  }

  /* ---------- tiles ---------- */
  const FACE=()=>getComputedStyle(document.body).getPropertyValue("--display")||'"Bowlby One"';
  function wrap(g,t,max,size,face,lines,tall){let px=size;for(;px>15;px-=2){g.font=px+"px "+face;const o=[];let l="";t.split(" ").forEach(q=>{const n=l?l+" "+q:q;if(g.measureText(n).width>max&&l){o.push(l);l=q}else l=n});o.push(l);if(o.length<=lines&&(!tall||o.length*px*1.06<=tall)&&o.every(q=>g.measureText(q).width<=max))return {o,px}}return {o:[t],px:15}}
  const ICON={porch:"🏠",sit:"🪑",cookout:"🍖",mama:"📞"};
  function drawTile(t,x,colors){
    const g=t.c.getContext("2d"),W=t.c.width,H=t.c.height,d=x.map[t.i],own=x.own[d],num=typeof d==="number",hd=num?R.hood(d):-1,col=hd>=0?R.COLOR[hd]:num?"#33405e":"#5a3a86",face='"Bowlby One","Arial Black",sans-serif';
    g.fillStyle=num?x.pawn[d]?"#8d879a":"#fff6e2":d==="card"?"#ffd76a":"#f7e3c0";g.fillRect(0,0,W,H);
    const band=H*.46;g.fillStyle=col;if(num){g.fillRect(0,0,W,band);g.fillStyle="rgba(0,0,0,.16)";g.fillRect(0,band-10,W,10);g.fillStyle="rgba(255,255,255,.9)";g.font="42px sans-serif";g.textAlign="left";g.textBaseline="top";if(hd>=0)g.fillText(R.MARK[hd],14,10);else{g.font="46px sans-serif";g.fillText("🚀",10,10)}}
    g.textAlign="center";g.textBaseline="middle";const ink="#1f1530";
    if(num){
      const nm=d<18?B.lots[d]:B.docks[d-18],room=H-60-band,q=wrap(g,nm,W-30,46,face,3,room),st=q.px*1.06,mid=band+4+room/2;g.fillStyle=ink;q.o.forEach((l,j)=>g.fillText(l,W/2,mid+(j-(q.o.length-1)/2)*st));
      g.font="800 34px Figtree,sans-serif";const tag=x.pawn[d]?"PAWNED":own!=null?"Rent $"+t.rent:"$"+t.price;g.fillStyle=own!=null?colors[own]:"#1f1530";const tw=g.measureText(tag).width+30;if(own!=null){g.beginPath();g.roundRect(W/2-tw/2,H-54,tw,42,21);g.fill();g.fillStyle="#fff"}g.fillText(tag,W/2,H-31);
    }else if(d==="card"){const q=wrap(g,"What Had Happened Was…",W-22,42,face,4);g.fillStyle=ink;q.o.forEach((l,j)=>g.fillText(l,W/2,H*.5+(j-(q.o.length-1)/2)*q.px*1.1))}
    else{g.font=H*.3+"px sans-serif";g.fillText(ICON[d],W/2,H*.27);const q=wrap(g,R.CORNER[d].name,W-26,46,face,3);g.fillStyle=ink;q.o.forEach((l,j)=>g.fillText(l,W/2,H*.62+(j-(q.o.length-1)/2)*q.px*1.08));
      g.font="800 28px Figtree,sans-serif";const sub=d==="porch"?"Pass by, get $"+(B.rule.id==="rich"?300:200):d==="cookout"?"On the plate: $"+x.pot:d==="sit"?"Just visiting":"Go sit down";g.fillText(sub,W/2,H-30)}
    if(own!=null){g.lineWidth=16;g.strokeStyle=colors[own];g.strokeRect(8,8,W-16,H-16)}else{g.lineWidth=5;g.strokeStyle="rgba(31,21,48,.55)";g.strokeRect(2.5,2.5,W-5,H-5)}
    if(num&&(hd>=0&&(x.off===hd||x.flood===hd)||x.quiet[d])){g.fillStyle="rgba(20,12,40,.84)";g.fillRect(0,0,W,H);g.fillStyle="#fff";g.font="40px "+face;g.fillText(x.flood===hd?"HIGH WATER":"QUIET",W/2,H*.62,W-20);g.font="800 28px Figtree,sans-serif";g.fillText("no rent",W/2,H*.76)}
    t.tex.needsUpdate=true;
  }

  /* ---------- the world round the board ---------- */
  function build(x,b){
    B=b;world.clear();city.clear();sparks.clear();coins=[];trash.forEach(o=>o.dispose());trash=[];tiles=[];dragon=herd=hot=null;
    scene.background=keep(paint(16,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,b.sky[0]);q.addColorStop(.75,b.sky[1]);q.addColorStop(1,b.ground);g.fillStyle=q;g.fillRect(0,0,W,H)}));scene.fog=new T.Fog(b.sky[1],26,75);
    const dark=["night","danger","glitch"].includes(b.tone);hemi.intensity=dark?1.55:2;sun.intensity=dark?1.7:2.3;hemi.groundColor.set(b.ground);
    const floor=put(world,G("Plane",1,1),b.ground,0,-.32,0,[-Math.PI/2,0,0],[160,160,1]);floor.castShadow=false;floor.receiveShadow=true;
    cube(world,HW*2+.5,.3,HD*2+.5,"#241833",0,-.17,0).receiveShadow=true;
    /* the middle: the name of the place, painted on the ground */
    const mw=(HW-C)*2-.1,md=(HD-C)*2-.1,mid=keep(paint(1024,Math.round(1024*md/mw),(g,W,H)=>{const q=g.createRadialGradient(W/2,H/2,40,W/2,H/2,W*.6);q.addColorStop(0,b.sky[1]);q.addColorStop(1,b.sky[0]);g.fillStyle=q;g.fillRect(0,0,W,H);
      g.strokeStyle="rgba(255,255,255,.09)";g.lineWidth=4;for(let i=1;i<12;i++){g.beginPath();g.arc(W/2,H/2,i*62,0,7);g.stroke()}
      g.textAlign="center";g.textBaseline="middle";g.fillStyle="rgba(255,255,255,.9)";const f='"Bowlby One","Arial Black",sans-serif';let p=100;do{g.font=p+"px "+f;p-=4}while(g.measureText(b.name).width>W*.84);g.fillText(b.name,W/2,H*.8);g.fillStyle=b.glow;g.font="800 34px Figtree,sans-serif";g.fillText(b.rule.name,W/2,H*.8+p*.5+38)}));
    const md3=put(world,G("Plane",1,1),keep(new T.MeshLambertMaterial({map:mid})),0,.002,0,[-Math.PI/2,0,0],[mw,md,1]);md3.castShadow=false;md3.receiveShadow=true;
    for(let i=0;i<28;i++){const [cx,cz,cw,cd]=cell(i),c=document.createElement("canvas");c.width=Math.round(cw*170);c.height=Math.round(cd*170);const tex=keep(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
      const top=keep(new T.MeshLambertMaterial({map:tex})),g=grp(world,cx,0,cz);cube(g,cw-.05,.14,cd-.05,"#d9c4a0",0,-.02,0);const p=put(g,G("Plane",1,1),top,0,.056,0,[-Math.PI/2,0,0],[cw-.06,cd-.06,1]);p.castShadow=false;p.receiveShadow=true;
      tiles.push({i,g,c,tex,cx,cz,cw,cd,sig:"",lot:grp(city,cx,.06,cz-cd*.24),lv:-1,pop:0})}
    /* the neighborhood behind it, soft and out of the way */
    const pal=WALL[b.build];
    for(let i=0;i<54;i++){const a=i<34?mix(-1,1,rnd(i)):0,back=i<34,x0=back?a*26:(i%2?1:-1)*(HW+2.4+rnd(i+9)*10),z0=back?-HD-3-rnd(i+5)*12:-HD+rnd(i+7)*13,hgt=(b.build==="tower"?3.6:b.build==="tent"||b.build==="dome"?1.2:2)*(.5+rnd(i+30));
      const c="#"+new T.Color(pal[i%3]).lerp(new T.Color(b.sky[1]),.5).getHexString(),g=grp(world,x0,-.3,z0);
      if(b.build==="dome"&&i%2)put(g,G("Sphere",1,14,8,0,6.3,0,1.57),c,0,0,0,null,.7+rnd(i));else if(b.build==="tent"&&i%2)put(g,G("Cone",1,1.5,5),c,0,.75,0,null,.7+rnd(i)*.8);
      else{cube(g,.9+rnd(i+2),hgt,.9+rnd(i+3),c,0,hgt/2,0);if(b.build==="stone"||b.build==="town")put(g,G("Cone",.9,.8,4),pal[(i+1)%3],0,hgt+.4,0,[0,Math.PI/4,0]);if(dark)for(let k=0;k<3;k++)cube(g,.12,.16,.02,glow(b.glow),(k-1)*.28,hgt*(.35+.2*k),.99).castShadow=false}}
    if(b.id==="savanna"||b.id==="dragon"||b.id==="moon"||b.id==="desert")for(let i=0;i<9;i++)put(world,G("Cone",1,1,b.id==="moon"?9:5),"#"+new T.Color(b.ground).lerp(new T.Color(b.sky[1]),.35).getHexString(),(i-4)*7+rnd(i)*3,-.3,-HD-16-rnd(i+2)*5,[0,rnd(i)*3,0],[5+rnd(i+1)*3,5+rnd(i+4)*6,4]);
    const st=[];for(let i=0;i<(dark?160:0);i++)st.push(mix(-40,40,rnd(i+100)),mix(5,24,rnd(i+300)),-34);if(st.length){const q=keep(new T.BufferGeometry());q.setAttribute("position",new T.Float32BufferAttribute(st,3));world.add(new T.Points(q,keep(new T.PointsMaterial({color:"#ffffff",size:.16,fog:false}))))}
    if(b.rule.id==="dragon"){dragon=grp(world);const m=keep(new T.MeshBasicMaterial({transparent:true,alphaTest:.3,fog:false}));new T.TextureLoader().load("games/art/dragon-dragon.webp",t=>{t.colorSpace=T.SRGBColorSpace;m.map=t;m.needsUpdate=true;q.scale.set(2.5*t.image.width/t.image.height,2.5,1);q.visible=true});const q=put(dragon,G("Plane",1,1),m,0,1.25,0);q.visible=false;dragon.userData={at:-1}}
    if(b.rule.id==="herd"){herd=grp(world);for(let i=0;i<5;i++){const e=grp(herd,(i-2)*.62,0,(i%2)*.3),s=i%3?1:.62;cube(e,.42*s,.34*s,.3*s,"#8d8794",0,.36*s,0);put(e,G("Icosahedron",.17*s,1),"#98929f",.28*s,.46*s,0);cube(e,.05*s,.32*s,.05*s,"#8d8794",.42*s,.28*s,0,[0,0,.25]);[-1,1].forEach(k=>{cube(e,.04*s,.2*s,.18*s,"#a39cab",.24*s,.48*s,k*.17*s);[-.13,.13].forEach(q=>cube(e,.09*s,.24*s,.09*s,"#7a7482",q*s,.12*s,k*.09*s))})}}
    hot=[0,1,2].map(()=>{const m=keep(new T.MeshBasicMaterial({color:b.glow,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending})),q=put(world,G("Plane",1,1),m,0,.07,0,[-Math.PI/2,0,0]);q.castShadow=false;q.visible=false;return q});
  }

  /* ---------- people ---------- */
  const pics={},img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  function pic(av,m){const k=av+m;if(pics[k])return pics[k];const p=pics[k]={tex:null,asp:.5};
    (async()=>{let c;if(AV.isFamily(av)){c=await img(AV.src(av,m,true))}else{const a=AV.LIST.find(a=>a.id===av)||AV.LIST[5],s=AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="464" height="496" ');c=await img("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s))}
      const W=c.naturalWidth||464,H=c.naturalHeight||496;p.asp=W/H;p.bust=!AV.isFamily(av);p.tex=new T.Texture(c);p.tex.colorSpace=T.SRGBColorSpace;p.tex.anisotropy=4;p.tex.needsUpdate=true})().catch(()=>{});return p}
  function token(i,f){
    const g=grp(actors),m=new T.MeshBasicMaterial({transparent:true,alphaTest:.2,side:T.DoubleSide,fog:false}),p=put(g,G("Plane",1,1),m,0,.8,0);p.visible=false;
    const base=put(g,G("Cylinder",.27,.31,.13,22),f.color,0,.07,0);put(g,G("Torus",.27,.03,6,24),glow("#fff6d8"),0,.14,0,[Math.PI/2,0,0]);
    const tag=document.createElement("div");tag.className="rpg-label rd-tag";const b=document.createElement("b");b.textContent=f.name;b.style.background=f.color;tag.append(b);tags.append(tag);
    return {g,p,m,base,tag,f,i,mood:"idle",until:0,x:0,z:0,at:0,hop:null,face:1};
  }
  const pose=(t,m,ms)=>{t.mood=m;t.until=time+(ms||2600)/1000};
  /* several tokens can share a space: they stand in a little crowd at the front of it */
  function spot(t,i){const c=cell(i),l=toks.filter(q=>q.at===i),k=Math.max(0,l.indexOf(t)),n=Math.max(1,l.length),row=Math.min(4,n),r=Math.floor(k/row),m=Math.min(row,n-r*row);return [c[0]+(k%row-(m-1)/2)*Math.min(.46,(c[2]-.5)/Math.max(1,row-1)),c[1]+c[3]*.3-r*.4]}

  /* ---------- dice ---------- */
  const PIP={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.27,.22],[.73,.22],[.27,.5],[.73,.5],[.27,.78],[.73,.78]]};
  function makeDice(){
    const f=n=>new T.MeshLambertMaterial({map:paint(128,128,g=>{g.fillStyle="#fffaf0";g.fillRect(0,0,128,128);g.strokeStyle="#c8b48a";g.lineWidth=8;g.strokeRect(4,4,120,120);g.fillStyle=n===1?"#d3281d":"#1f1530";PIP[n].forEach(([a,b])=>{g.beginPath();g.arc(a*128,b*128,n===1?20:13,0,7);g.fill()})})});
    const m=[3,4,1,6,2,5].map(f);/* right, left, top, bottom, front, back */
    dice={on:0,d:[0,1].map(()=>{const q=new T.Mesh(new T.BoxGeometry(.95,.95,.95),m);q.castShadow=true;q.visible=false;scene.add(q);return q}),a:1,b:1,t:0};
  }
  const TURN={1:[0,0,0],6:[Math.PI,0,0],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2]};
  makeDice();

  /* ---------- the table changed ---------- */
  function sync(x,info,colors,rent,price){
    const k=info.key;if(k!==key){key=k;build(x,R.BY[x.b]);toks.forEach(t=>{actors.remove(t.g);t.tag.remove()});toks=info.units.map((f,i)=>token(i,f));toks.forEach(t=>{t.at=x.u[t.i].pos});toks.forEach(t=>{[t.x,t.z]=spot(t,t.at)});look={x:0,z:0,k:0};["idle","win","lose","think","shock"].forEach(m=>info.units.forEach(f=>pic(f.av,m)))}
    toks.forEach((t,i)=>{const f=info.units[i];if(f.av!==t.f.av||f.name!==t.f.name){t.f=f;t.tag.firstChild.textContent=f.name}t.jail=!!x.u[i].jail;if(!t.hop)t.at=x.u[i].pos});
    tiles.forEach(t=>{const d=x.map[t.i],num=typeof d==="number";t.rent=num?rent(x,d):0;t.price=num?price(x,d):0;const hd=num?R.hood(d):-1;const sig=[d,x.own[d],t.rent,t.price,x.pawn[d],x.quiet[d],x.off===hd,x.flood===hd,d==="cookout"?x.pot:0].join();if(sig!==t.sig){t.sig=sig;drawTile(t,x,colors)}
      const l=num&&d<18?x.lv[d]||0:0,lk=l+"|"+d;if(lk!==t.lv){const up=t.lv!==-1&&l>0;t.lv=lk;t.lot.clear();if(l){const q=house(B.build,l,R.COLOR[hd],d);t.lot.add(q);t.star=q.userData.star}else t.star=null;t.pop=up&&!reduce?time:0}});
    const H=x.herd>=0?x.herd:x.hot;hot.forEach((q,j)=>{const at=H>=0?x.map.indexOf(H*3+j):-1;q.visible=at>=0;if(at>=0){const c=cell(at);q.position.set(c[0],.07,c[1]);q.scale.set(c[2],c[3],1)}});
    if(herd&&x.herd>=0){const c=cell(x.map.indexOf(x.herd*3+1));herd.userData.to=[c[0]*.72,c[1]*.68];if(herd.userData.x==null){herd.userData.x=herd.userData.to[0];herd.userData.z=herd.userData.to[1]}}
    if(dragon&&x.drag>=0){const c=cell(x.drag),d=dragon.userData;d.to=[c[0],c[1]-.25];if(d.at===-1){d.x=d.to[0];d.z=d.to[1];d.at=x.drag}}
    want=x.step&&["roll","pick","buy","owe","card"].includes(x.step.k)?x.step.u:null;
  }
  /* ---------- things that just happened ---------- */
  const head=i=>toks[i]?[toks[i].x,1.1,toks[i].z]:[0,1,0];
  function toss(from,to,n,c){if(reduce)return;const k=clamp(Math.round(n/18),3,16);for(let i=0;i<k&&coins.length<70;i++){const m=put(sparks,G("Cylinder",.13,.13,.035,12),glow(c||"#ffd23a"),...from,[Math.PI/2,0,0]);m.castShadow=false;coins.push({m,from,to,t:-i*.05,x:(rnd(i+time)-.5)*.6})}}
  function float(at,t,cls){const e=document.createElement("b");e.className="rpg-float "+(cls||"");e.textContent=t;const v=new T.Vector3(...at).project(cam);e.style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px) translate(-50%,-100%)`;tags.append(e);const go=()=>e.remove();if(reduce||!e.animate)return setTimeout(go,1500);e.animate([{opacity:0,translate:"0 10px"},{opacity:1,translate:"0 -8px",offset:.15},{opacity:1,offset:.7},{opacity:0,translate:"0 -64px"}],{duration:1700,easing:"ease-out"}).onfinish=go}
  function burst(at,c,n){if(reduce)return;for(let i=0;i<(n||18);i++){const m=put(sparks,G("Box",.12,.12,.12),glow([c,"#fff6c0","#ffffff"][i%3]),...at);m.castShadow=false;const a=rnd(i+time)*6.3,s=1+rnd(i*3+time)*2;coins.push({m,v:[Math.cos(a)*s,2.5+rnd(i+7+time)*2.5,Math.sin(a)*s],t:0,p:at.slice()})}}
  const place=(x,d)=>{const c=cell(x.map.indexOf(d));return [c[0],.6,c[1]]};
  function play(f,x){
    const t=toks[f.u];
    switch(f.k){
      case "dice":dice.on=1;dice.a=f.a;dice.b=f.b;dice.t=time;dice.d.forEach(q=>{q.visible=true});if(t)pose(t,"think",1400);break;
      case "hop":if(t){const n=Math.abs(f.n);t.hop={from:f.from,n,dir:f.n<0?-1:1,t:time,step:Math.min(.23,2.75/Math.max(1,n))};dice.on=2}break;
      case "sit":if(t){t.at=8;t.hop=null;pose(t,"lose",4000);shake=.25}break;
      case "home":case "pot":if(t){toss([0,.4,0],head(f.u),f.n);float(head(f.u),"+$"+f.n,"heal");pose(t,"win")}break;
      case "parade":toks.forEach(q=>{burst(head(q.i),B.glow,8);pose(q,"win")});break;
      case "pay":if(t){const to=f.to==="all"?null:typeof f.to==="number"?f.to:-1;float(head(f.u),"-$"+f.n,"dmg");if(to===null)toks.forEach(q=>{if(q!==t)toss(head(f.u),head(q.i),20)});else toss(head(f.u),to>=0?head(to):[cell(14)[0],.4,cell(14)[1]],f.n);if(f.n>90)pose(t,f.n>200?"shock":"lose");if(to>=0&&toks[to])pose(toks[to],"win")}break;
      case "buy":burst(place(x,f.d),t?t.f.color:"#ffd23a",22);if(t)pose(t,"win");break;
      case "build":burst(place(x,f.d),R.COLOR[R.hood(f.d)],16);if(f.l===4)shake=.3;break;
      case "trade":[f.u,f.to].forEach(i=>toks[i]&&pose(toks[i],"win"));f.l.forEach(d=>burst(place(x,d),"#ffd23a",10));break;
      case "broke":if(t){pose(t,"shock",5000);shake=.4;burst(head(f.u),"#ff6a4d",24)}break;
      case "stomp":shake=.45;burst(place(x,f.d),"#ff7a3a",26);break;
      case "dragon":if(dragon)dragon.userData.fly=time;break;
      case "party":if(t){burst(head(f.u),B.glow,34);toks.forEach(q=>pose(q,"win",3500))}break;
      case "toll":float(head(f.u),"-$"+f.n,"dmg");shake=.2;break;
      case "swap":[f.a,f.b].forEach(i=>{const c=cell(i);burst([c[0],.5,c[1]],"#49ffb0",20)});break;
      case "flood":[0,1,2].forEach(j=>burst(place(x,f.h*3+j),"#4ab8ff",12));break;
    }
  }

  /* ---------- every frame ---------- */
  const v3=new T.Vector3();
  function size(){const a=box.clientWidth,b=box.clientHeight;if(!a||!b)return false;if(a!==w||b!==h){w=a;h=b;G3.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix()}return true}
  let slow=0;
  function draw(now){
    if(!B||!size())return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;time+=dt;const t0=performance.now();let mover=null;
    toks.forEach(t=>{
      let y=0;
      if(t.hop){const q=t.hop,u=(time-q.t)/q.step,k=Math.floor(u);mover=t;if(u>=q.n){t.at=(q.from+q.dir*q.n+28*9)%28;t.hop=null}else{const a=cell((q.from+q.dir*k+280)%28),b=cell((q.from+q.dir*(k+1)+280)%28),e=reduce?0:ease(u-k);t.x=mix(a[0],b[0],e);t.z=mix(a[1]+a[3]*.22,b[1]+b[3]*.22,e);y=reduce?0:Math.sin((u-k)*Math.PI)*.55;if(Math.abs(b[0]-a[0])>.1)t.face=b[0]>a[0]?1:-1;if(k!==q.k){q.k=k;if(on.step)on.step(k)}}}
      if(!t.hop){const [a,b]=spot(t,t.at),k=reduce?1:Math.min(1,dt*9);t.x+=(a-t.x)*k;t.z+=(b-t.z)*k}
      if(time>t.until)t.mood=t.jail?"lose":"idle";const pc=pic(t.f.av,t.mood),ok=pc.tex?pc:pic(t.f.av,"idle");if(ok.tex&&t.m.map!==ok.tex){t.m.map=ok.tex;t.m.needsUpdate=true}
      if(ok.tex){const H=ok.bust?1.05:1.55;t.p.visible=true;t.p.scale.set(H*ok.asp,H,1);t.p.position.y=.12+H/2+(want===t.i&&!t.hop&&!reduce?Math.abs(Math.sin(time*3.2))*.12:0)}
      t.g.position.set(t.x,.06+y,t.z);t.p.rotation.x=-.5;t.base.scale.setScalar(want===t.i&&!reduce?1.12+Math.sin(time*5)*.08:1);
    });
    tiles.forEach(t=>{if(t.pop){const k=(time-t.pop)/.55;if(k>=1){t.lot.scale.setScalar(1);t.pop=0}else{const s=1+Math.sin(k*Math.PI*2.2)*.22*(1-k);t.lot.scale.set(s,Math.max(.01,Math.min(1,k*1.7))*(2-s),s)}}if(t.star)t.star.rotation.y=time*1.6});
    hot.forEach(q=>{q.material.opacity=reduce?.3:.24+Math.sin(time*2.2)*.12});
    if(herd&&herd.userData.to){const d=herd.userData;d.x+=(d.to[0]-d.x)*Math.min(1,dt*1.2);d.z+=(d.to[1]-d.z)*Math.min(1,dt*1.2);herd.position.set(d.x,.05,d.z);if(!reduce)herd.children.forEach((e,i)=>{e.position.y=Math.abs(Math.sin(time*2.5+i))*.04})}
    if(dragon&&dragon.userData.to){const d=dragon.userData,far=Math.hypot(d.to[0]-d.x,d.to[1]-d.z);d.x+=(d.to[0]-d.x)*Math.min(1,dt*1.7);d.z+=(d.to[1]-d.z)*Math.min(1,dt*1.7);dragon.position.set(d.x,Math.min(2.2,far*.6)+.05+(reduce?0:Math.sin(time*2)*.05),d.z-.25);dragon.rotation.x=-.4}
    if(dice.on){const k=(time-dice.t)/1.05,fade=dice.on===2;dice.d.forEach((q,i)=>{const n=i?dice.b:dice.a,r=TURN[n],e=reduce?1:clamp(k,0,1),b=reduce?0:Math.abs(Math.cos(e*Math.PI*2.5))*(1-e)*2.6;q.position.set((i?1:-1)*(.85+(1-e)*.6),.5+b,mix(3,-.7,e)+(i?.15:-.1));const s=(1-e)*(1-e)*9;q.rotation.set(r[0]+s*(i?1:1.3),r[1]+(i?.3:-.25)*e+s*.7,r[2]+s*(i?-1:.8));const z=fade?Math.max(0,q.scale.x-dt*4):1;q.scale.setScalar(z||.001);if(fade&&z<=0){q.visible=false}});if(fade&&!dice.d[0].visible)dice.on=0}
    coins=coins.filter(c=>{c.t+=dt;if(c.v){c.v[1]-=9*dt;c.p=c.p.map((q,i)=>q+c.v[i]*dt);c.m.position.set(...c.p);c.m.rotation.x+=dt*7;c.m.scale.setScalar(Math.max(.01,1-c.t/1.1))}else{const k=clamp(c.t/.75,0,1);c.m.visible=c.t>0;c.m.position.set(mix(c.from[0],c.to[0],k)+c.x*(1-k),mix(c.from[1],c.to[1],k)+Math.sin(k*Math.PI)*1.7,mix(c.from[2],c.to[2],k));c.m.rotation.z+=dt*9}
      const over=c.v?c.t>1.1:c.t>.75;if(over)sparks.remove(c.m);return !over});
    /* the camera sits still and leans toward whoever is walking */
    const go=mover?1:0;look.k+=((reduce?0:go)-look.k)*Math.min(1,dt*(go?2.6:1.5));if(mover){look.x+=(mover.x-look.x)*Math.min(1,dt*4);look.z+=(mover.z-look.z)*Math.min(1,dt*4)}
    const wide=Math.max(1,1.7/cam.aspect),px=look.x*.34*look.k,pz=look.z*.3*look.k;let sx=0;if(shake>0){shake-=dt;if(!reduce)sx=Math.sin(time*50)*shake*.3}
    cam.position.set(px+sx+(reduce?0:Math.sin(time*.13)*.35),mix(16.8,12.5,look.k)*wide,mix(14.2,11.8,look.k)*wide+pz);cam.lookAt(px+sx,0,.95+pz);cam.updateMatrixWorld();G3.render(scene,cam);
    toks.forEach(t=>{v3.set(t.x,t.g.position.y+(pic(t.f.av,"idle").bust?1.25:1.7),t.z-.55).project(cam);t.tag.style.transform=`translate(${((v3.x+1)/2*w).toFixed(1)}px,${((1-v3.y)/2*h).toFixed(1)}px) translate(-50%,-100%)`;t.tag.style.opacity=want===t.i||t.hop?1:0});
    if(performance.now()-t0>26){if(++slow>40&&ratio>.6){ratio=Math.max(.6,ratio*.8);G3.setPixelRatio(ratio);w=0;slow=0}}else slow=Math.max(0,slow-1);
  }
  const on={step:null};let raf=0;
  function loop(now){raf=0;if(!box.isConnected)return;draw(now);raf=requestAnimationFrame(loop)}
  return {el:box,sync,play,on,cell,wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}},draw,moving:()=>toks.some(t=>t.hop),info:()=>Object.assign({ratio},G3.info.render)};
}
return {load};
})();
