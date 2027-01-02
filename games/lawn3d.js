/* Get Off My Lawn in 3D: the porch of The Banneker, the yard, the street, and everybody in it. The TV and the phones draw the same yard with this file.
   It draws whatever GN_LAWNSIM.read() gives it and keeps no rules of its own. From one picture to the next it works out what happened:
   a Nodder that is gone woke up and walks home, a ball of yarn that is gone sent Sahab down the lane, a light that is gone went out.
   A phone sees through its owner's eyes (cam.eye). The TV stands on the porch behind the family and turns round to look at them now and then (cam.shot).
   In here: a lane is x (left to right from the porch), the street is far away on -z, up is y. three.js loads only when somebody opens the game. */
window.GN_LAWN3D=(function(){
"use strict";
const LW=window.GN_LAWN,{W,H,FOES,PLANTS}=LW,A=window.GN_LAWNART,reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const LANE=1.75,DEEP=1.6,FLOOR=.34,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,wx=r=>(r-(H-1)/2)*LANE,wz=x=>-x*DEEP,near=(a,b,r)=>a+(b-a)*r;
let T=null,ready=null;
const load=()=>ready||(ready=import(new URL("vendor/three.module.min.js",document.baseURI).href).then(m=>{T=m;return true}).catch(e=>{console.warn("3D off:",e.message);return false}));
const seed=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
async function open(o){if(!await load())return null;try{return make(o||{})}catch(e){console.warn("3D off:",e.message);return null}}
function make(o){
  const phone=!!o.phone,box=document.createElement("div");box.className="lw-view";const tags=document.createElement("div");tags.className="lw-tags";
  const R=new T.WebGLRenderer({antialias:!phone,powerPreference:"high-performance"});let ratio=Math.min(phone?1.6:1.5,window.devicePixelRatio||1);R.setPixelRatio(ratio);R.domElement.setAttribute("aria-hidden","true");box.append(R.domElement,tags);
  /* the glow (games/look3d.js) is for the TV: phones stay light */
  const F=!phone&&window.GN_FILM3D&&window.GN_LOOK3D?GN_FILM3D(T,{}):null,L3=!phone&&window.GN_LOOK3D?GN_LOOK3D(T,R,{flat:true,vignette:.2,film:F}):null,bright=(c,k)=>L3?new T.Color(c).multiplyScalar(k):c;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,120),world=new T.Group(),live=new T.Group();scene.add(world,live);scene.fog=new T.Fog("#88a",14,60);
  let trash=[],stage="",night=0,TINT=new T.Color("#fff"),dead=false;const keep=q=>{trash.push(q);return q};
  const tex=(c,own)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return own?keep(t):t};
  const canvas=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);return c};
  const flat=(c,x)=>keep(new T.MeshBasicMaterial(Object.assign({color:c},x)));
  /* what a painted thing is made of, on the TV (the skins in games/film3d.js) */
  const made=(m,kind,o)=>F?F.skin(m,kind,Object.assign({wear:.5,relief:1.3},o)):m,CROWN=F?F.lump(4,6,.5,1):null;
  const mesh=(p,g,m,x,y,z,sx,sy,sz)=>{const q=new T.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.scale.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz);p.add(q);return q};
  const BOX=new T.BoxGeometry(1,1,1),PLANE=new T.PlaneGeometry(1,1),CARD=new T.PlaneGeometry(1,1);CARD.translate(0,.5,0);const BALL=new T.SphereGeometry(1,14,10),CYL=new T.CylinderGeometry(1,1,1,12),RING=new T.RingGeometry(.82,1,28);
  /* boxes get the same ink line as the drawings: a slightly bigger black one, seen from the inside */
  const INKM=new T.MeshBasicMaterial({color:"#15130e",side:T.BackSide});
  const block=(p,c,x,y,z,w,h,d,e)=>{const m=typeof c==="string"?flat(c):c,q=mesh(p,BOX,m,x,y,z,w,h,d);if(e!==0){const k=e||.035;mesh(p,BOX,INKM,x,y,z,w+k*2,h+k*2,d+k*2)}return q};
  const shadowT=tex(canvas(64,64,g=>{const q=g.createRadialGradient(32,32,3,32,32,31);q.addColorStop(0,"rgba(10,8,30,.55)");q.addColorStop(1,"rgba(10,8,30,0)");g.fillStyle=q;g.fillRect(0,0,64,64)})),shadowM=new T.MeshBasicMaterial({map:shadowT,transparent:true,depthWrite:false,fog:false});
  const glowT=tex(canvas(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.25,"rgba(255,255,255,.5)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64)}));
  const glowM=c=>new T.MeshBasicMaterial({map:glowT,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  const floorFlat=(p,m,x,z,w,d,y)=>{const q=mesh(p,PLANE,m,x,y||.02,z,w,d,1);q.rotation.x=-Math.PI/2;return q};
  const pics={},pic=c=>{if(!c.__t){c.__t=tex(c)}return c.__t};
  const mats=new Map(),sprite=t=>{let m=mats.get(t);if(!m){m=new T.MeshBasicMaterial({map:t,alphaTest:.42,side:T.DoubleSide,color:TINT});mats.set(t,m)}return m};
  /* ---------- the place ---------- */
  let bulbs=[],yarns=[],waterM=null,frostM=[],bus=null,backM=null,rushM=null,lampM=null,wallG=null;
  function build(id){
    if(stage===id)return;stage=id;const L=LW.get(id);A.load(["yawn",...new Set(L.waves.flat().map(q=>q[0]).flatMap(k=>k==="matt"?[k,"bare"]:[k]))],L.hand);const [ga,gb,road,light,dark]=L.look;world.clear();trash.forEach(q=>q.dispose&&q.dispose());trash=[];bulbs=[];yarns=[];frostM=[];night=dark;
    const place=window.GN_PLACES&&GN_PLACES.all[L.place],sky=place?place.sky:["#2a3a7a","#8a6a9a","#ffc08a"];
    TINT.set("#ffffff").lerp(new T.Color(sky[1]),dark*.5);mats.forEach(m=>m.color.copy(TINT));scene.background=tex(canvas(8,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[0,.45,.8].forEach((k,i)=>q.addColorStop(k,"#"+new T.Color(sky[i]).lerp(new T.Color(sky[0]),i*.12).getHexString()));g.fillStyle=q;g.fillRect(0,0,w,h)}),1);const haze=new T.Color(sky[2]).lerp(new T.Color(sky[0]),.35);scene.fog.color.copy(haze);
    const tw=L.twist;scene.fog.near=tw==="fog"?4:tw==="dark"?3.5:16;scene.fog.far=tw==="fog"?13:tw==="dark"?15:70;if(tw==="dark")scene.fog.color.set("#0a0a24");if(tw==="fog")scene.fog.color.set("#5a7468");
    const tint=(c,k)=>"#"+new T.Color(c).multiply(TINT).multiplyScalar(k==null?1:k).getHexString();
    /* what's past the street: the painted world the rest of Game Night uses, wrapped round the far side */
    backM=flat(tw==="dark"?"#5a5a80":tw==="fog"?"#8a9a90":"#ffffff",{fog:false,side:T.BackSide,depthWrite:false});const cyl=keep(new T.CylinderGeometry(46,46,72,40,1,true,Math.PI*.5+.0,Math.PI)),bk=mesh(world,cyl,backM,0,17,0);bk.renderOrder=-5;bk.rotation.y=0;
    backM.map=tex(canvas(8,64,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);sky.forEach((c,i)=>q.addColorStop(i/2*.8,c));g.fillStyle=q;g.fillRect(0,0,w,h)}),1);
    if(window.GN_PLACES&&GN_PLACES.art){const i=new Image(),was=id;i.onload=()=>{if(stage!==was||dead)return;const c=canvas(phone?1200:1600,phone?675:900,(g,w,h)=>{g.save();g.translate(w,0);g.scale(-1,1);g.drawImage(i,0,0,w,h);g.restore()});backM.map=tex(c,1);backM.needsUpdate=true};const drawn="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(GN_PLACES.art(L.place,true));i.onerror=()=>{i.onerror=null;i.src=drawn};i.src=window.GN_PLATES&&GN_PLATES.place(L.place)||drawn}
    /* the ground: mown squares you can count, a sidewalk, a street */
    floorFlat(world,made(flat(tint(ga,.72)),"grass"),0,-20,120,90,-.03);
    const lawn=canvas(700,1024,(g,w,h)=>{for(let r=0;r<H;r++)for(let c=0;c<W;c++){g.fillStyle=(r+c)%2?ga:gb;g.fillRect(r*w/H,h-(c+1)*h/W,w/H+1,h/W+1);g.fillStyle=(r+c)%2?"rgba(255,255,220,.10)":"rgba(0,20,10,.10)";for(let i=0;i<7;i++){const x=(r+seed(i+c*9+r*31))*w/H,y=h-(c+seed(i*3+c*7+r))*h/W;g.beginPath();g.moveTo(x-5,y);g.lineTo(x-3,y-12);g.lineTo(x,y-2);g.lineTo(x+4,y-14);g.lineTo(x+6,y);g.fill()}}g.strokeStyle="rgba(10,30,14,.32)";g.lineWidth=5;g.strokeRect(2,2,w-4,h-4)});
    floorFlat(world,made(flat(TINT.clone(),{map:tex(lawn,1)}),/moon|woods|ship/.test(id)?"sand":"grass",{size:.5,relief:.55,much:.5}),0,wz(W/2),LANE*H,DEEP*W,0);
    floorFlat(world,made(flat(tint("#c8c0b8")),"road",{size:.7}),0,wz(W+.45),60,DEEP*.9,.01);floorFlat(world,made(flat(tint(road)),"road"),0,wz(W+2.6),120,DEEP*3.4,0);for(let i=-9;i<10;i++)floorFlat(world,flat(tint("#ffe08a",.9)),i*4.4,wz(W+2.6),2.2,.16,.02);floorFlat(world,made(flat(tint("#c8c0b8",.85)),"road",{size:.7}),0,wz(W+4.7),60,DEEP*.8,.01);
    /* fences down both sides, a mailbox, hedges, street lamps */
    const wood=made(flat(tint("#fff6e6")),"wood",{size:.5}),side=LANE*H/2+.35;[-1,1].forEach(q=>{for(let i=0;i<10;i++)block(world,wood,q*side,.42,wz(i*.88+.1),.07,.84,.34,.02);block(world,wood,q*side,.62,wz(W/2),.05,.09,DEEP*W,.015);
      for(let i=0;i<4;i++){const s=.7+seed(i+q)*.5;mesh(world,CROWN||BALL,made(flat(tint(gb,F?.85:.62+.1*(i%2))),"leaf",{size:.42,bump:1.6}),q*(side+1.1+seed(i)*.6),s*.55,wz(i*2.3+.6),s,s*.9,s)}
      const lx=q*(side+.6),z=wz(W+1);block(world,flat(tint("#3a3a4a")),lx,1.9,z,.12,3.8,.12,.02);block(world,flat(tint("#3a3a4a")),lx-q*.4,3.8,z,.9,.1,.12,.02);mesh(world,BALL,flat(bright(light,1.7),{fog:false}),lx-q*.8,3.68,z,.17,.13,.17);const gl=mesh(world,PLANE,keep(glowM(light)),lx-q*.8,3.6,z+.05,3.6,3.6,1);gl.material.opacity=.35+dark*.5;const pool=floorFlat(world,keep(glowM(light)),lx-q*.8,z,5,3.4,.03);pool.material.opacity=.14+dark*.35});
    block(world,flat(tint("#4a5ad8")),side-.2,.95,wz(W+.25),.34,.3,.5,.03);block(world,flat(tint("#6b4326")),side-.2,.4,wz(W+.25),.1,.8,.1,.02);block(world,flat("#ff5a5a"),side+.02,1.1,wz(W+.2),.04,.24,.12,.015);
    /* the ship's porch */
    const plank=canvas(512,256,(g,w,h)=>{for(let i=0;i<12;i++){g.fillStyle=["#a8693c","#9c5f35","#b07242"][i%3];g.fillRect(i*w/12,0,w/12,h);g.fillStyle="rgba(30,10,10,.45)";g.fillRect(i*w/12,0,3,h)}});
    block(world,made(flat(tint("#7a4626")),"wood",{size:.5}),0,FLOOR/2-.01,2.2,10.4,FLOOR-.02,3.6,.04);floorFlat(world,made(flat(TINT.clone(),{map:tex(plank,1)}),"wood",{size:.5}),0,2.2,10.4,3.6,FLOOR+.005);
    for(let i=0;i<2;i++)block(world,made(flat(tint(["#8a5230","#7a4626"][i])),"wood",{size:.5}),0,.1-i*.05,.3-i*.22,9.4,.2-i*.1,.24,.02);
    const wall=canvas(1024,420,(g,w,h)=>{g.fillStyle="#2f3f7a";g.fillRect(0,0,w,h);g.fillStyle="rgba(10,14,40,.35)";for(let y=0;y<h;y+=34)g.fillRect(0,y,w,4);const win=x=>{g.fillStyle="#15130e";g.fillRect(x-8,90,196,196);g.fillStyle="#ffd98a";g.fillRect(x,98,180,180);g.fillStyle="#fff2c4";g.fillRect(x,98,180,80);g.fillStyle="#15130e";g.fillRect(x+86,98,8,180);g.fillRect(x,184,180,8);g.fillStyle="#c8402a";g.beginPath();g.moveTo(x,98);g.lineTo(x+60,98);g.quadraticCurveTo(x+40,190,x,230);g.fill();g.beginPath();g.moveTo(x+180,98);g.lineTo(x+120,98);g.quadraticCurveTo(x+140,190,x+180,230);g.fill()};win(130);win(714);
      g.fillStyle="#15130e";g.fillRect(420,56,184,364);g.fillStyle="#c8402a";g.fillRect(430,66,164,354);g.fillStyle="#8a2418";g.fillRect(450,90,124,130);g.fillRect(450,244,124,150);g.fillStyle="#ffe08a";g.fillRect(460,100,104,110);g.fillStyle="#f6c21c";g.beginPath();g.arc(574,250,9,0,7);g.fill();g.fillStyle="#f6c21c";g.font='34px "Bowlby One","Arial Black",sans-serif';g.textAlign="center";g.fillText("THE BANNEKER",512,42)});
    wallG=new T.Group();world.add(wallG);const wq=mesh(wallG,PLANE,flat(TINT.clone(),{map:tex(wall,1),side:T.DoubleSide}),0,FLOOR+1.75,3.98,10.4,3.5);wq.rotation.y=Math.PI;block(wallG,flat(tint("#223060")),0,2.4,4.4,14,4.8,.7,.05);
    if(phone||o.roof){const roof=block(world,flat(tint("#24305e")),0,3.62,2.1,11,.16,4.3,.05);roof.name="roof"}
    [-4.9,4.9].forEach(x=>{block(world,flat(tint("#fff6e6")),x,1.95,.62,.2,3.3,.2,.03);block(world,flat(tint("#fff6e6")),x,1.05,2.3,.08,.1,3.2,.02);for(let i=0;i<6;i++)block(world,flat(tint("#fff6e6")),x,.7,.95+i*.55,.06,.7,.06,.015)});
    /* the three porch lights are the three chances */
    [-1.75,0,1.75].forEach((x,i)=>{const g=new T.Group();world.add(g);g.position.set(x,2.92,.42);mesh(g,CYL,flat("#2a2634"),0,.42,0,.015,.7,.015);mesh(g,CYL,flat("#2a2634"),0,.17,0,.09,.1,.09);const b=mesh(g,BALL,flat(bright("#ffe9a0",1.7),{fog:false}),0,0,0,.17,.2,.17),h=mesh(g,PLANE,keep(glowM("#ffc85a")),0,0,.02,1.9,1.9);bulbs.push({b,h,on:1})});
    for(let r=0;r<H;r++){const g=new T.Group();g.position.set(wx(r)+.5,.13,wz(.12));world.add(g);mesh(g,BALL,flat("#ff6ab0"),0,0,0,.14,.14,.14);[0,1,2].forEach(k=>{const t=mesh(g,RING,flat("#c83a80",{side:T.DoubleSide}),0,0,0,.146,.146,.146);t.rotation.set(k*1.1,k*.8,0)});yarns.push(g);
      const f=flat("#dff6ff",{transparent:true,opacity:0,depthWrite:false});floorFlat(world,f,wx(r),wz(W/2),LANE*.98,DEEP*W,.025);frostM.push(f)}
    waterM=flat("#3ac0e0",{transparent:true,opacity:0,depthWrite:false});floorFlat(world,waterM,0,wz(7.4),60,DEEP*2.9,.05);rushM=flat("#ffd23a",{transparent:true,opacity:0,depthWrite:false});floorFlat(world,rushM,0,wz(W/2),LANE*H,DEEP*W,.03);
    /* the danfo, parked out of sight until it is needed */
    bus=new T.Group();world.add(bus);bus.visible=false;block(bus,"#f6b81c",0,.95,0,3.6,1.3,1.3,.05);block(bus,"#15130e",0,.8,0,3.64,.16,1.34,0);block(bus,"#bfe8ff",-.1,1.25,0,3,.4,1.36,.02);[-1.1,1.1].forEach(x=>[-.6,.6].forEach(z=>{const w=mesh(bus,CYL,flat("#1c1a24"),x,.32,z,.32,.2,.32);w.rotation.x=Math.PI/2}));
  }
  /* ---------- pictures that stand up and face you ---------- */
  const card=(w,h)=>{const g=new T.Group(),m=mesh(g,CARD,sprite(pic(A.plant("okra",0))),0,0,0,w,h,1),s=floorFlat(g,shadowM,0,0,w*.95,w*.5,.035);live.add(g);return {g,m,s}};
  /* how wide the picture it is showing is, next to its height */
  const wide=m=>{const i=m.material.map.image;return i.width/i.height};
  const plants={},foes={},walkers=[],drops={},folk=[];let shots=[],runs=[],lastS=null,lastWave=0;
  const slipT=canvas(96,64,g=>{g.lineWidth=7;g.strokeStyle="#15130e";g.fillStyle="#e0607a";g.beginPath();g.ellipse(48,36,40,20,-.1,0,7);g.fill();g.stroke();g.fillStyle="#ff9ab0";g.beginPath();g.ellipse(36,30,22,13,-.1,0,7);g.fill();g.stroke()}),balT=canvas(64,64,g=>{g.lineWidth=5;g.strokeStyle="#15130e";g.fillStyle="#5ac8ff";g.beginPath();g.arc(32,32,26,0,7);g.fill();g.stroke();g.fillStyle="#fff";g.beginPath();g.ellipse(24,22,7,5,-.6,0,7);g.fill()});
  const seedM=new T.MeshBasicMaterial({color:"#d8f08a"}),iceM=new T.MeshBasicMaterial({color:"#8fe0ff"}),manM=new T.MeshBasicMaterial({color:"#ff9a2e"});
  const dropM=glowM("#ffb02e"),dropB=new T.MeshBasicMaterial({color:"#ffc84a",fog:false}),dropI=new T.MeshBasicMaterial({color:"#fff6c8",fog:false});
  /* sparks */
  const N=phone?140:260,sp=new T.InstancedMesh(BOX,new T.MeshBasicMaterial({color:"#fff",fog:false}),N),SP=[];sp.frustumCulled=false;live.add(sp);const M4=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),V2=new T.Vector3(),C=new T.Color();
  for(let i=0;i<N;i++){sp.setMatrixAt(i,M4.makeScale(0,0,0));sp.setColorAt(i,C.set("#fff"))}let spi=0;
  function burst(x,y,z,cols,n,f){for(let i=0;i<(reduce?Math.ceil(n/3):n);i++){const a=Math.random()*7,k=(f||2.4)*(.4+Math.random()*.7);SP[spi]={x,y,z,vx:Math.cos(a)*k,vz:Math.sin(a)*k,vy:1.4+Math.random()*(f||2.4),t:.5+Math.random()*.4,s:.05+Math.random()*.06};sp.setColorAt(spi,C.set(cols[i%cols.length]));spi=(spi+1)%N}if(sp.instanceColor)sp.instanceColor.needsUpdate=true}
  /* ---------- the family ---------- */
  const AV=window.GN_AV,art={};
  const image=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),BACKS=["ennis","coral","essence","eden"];
  /* the four of them from behind, slipper in hand: ready, winding up, letting go. [how much of the cell they fill standing] */
  const TOSS={ennis:.987,coral:.965,essence:.974,eden:.985},throwing=av=>TOSS[av]&&[0,1,2].map(n=>look(av,"toss"+n));
  /* guests stand and throw in Dot's drawings, seen from the side. For the rest they are drawn as busts, with a jumpsuit in their own colour; from behind they are simple shapes */
  const SIDE={back:["stand-r",2,0],idle:["stand-r",2,0],point:["fight-r",4,1]};
  const aside=(a,m)=>{const [f,n,i]=SIDE[m];return image("avatars/"+a.id+"/"+f+".webp").then(s=>canvas(256,234,g=>g.drawImage(s,-256*i,-9)))};
  async function guest(a,m){const s=AV.el(a.id,m).innerHTML.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="464" height="496" '),i=await image("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s));return suit(a,g=>g.drawImage(i,0,0,300,321))}
  const suit=(a,top)=>canvas(300,470,g=>{g.lineWidth=8;g.strokeStyle="#15130e";g.lineJoin="round";[92,158].forEach(x=>{g.fillStyle=a.c;g.beginPath();g.roundRect(x,318,50,112,10);g.fill();g.stroke();g.fillStyle="#2a2440";g.beginPath();g.roundRect(x-8,418,66,38,14);g.fill();g.stroke()});g.fillStyle=a.c;g.beginPath();g.roundRect(84,220,132,120,26);g.fill();g.stroke();g.fillStyle="rgba(0,0,0,.35)";g.fillRect(88,314,124,12);top(g)});
  const behind=a=>suit(a,g=>{[[66,-1],[234,1]].forEach(([x])=>{g.fillStyle=a.c;g.beginPath();g.roundRect(x-20,226,40,104,20);g.fill();g.stroke();g.fillStyle=a.skin;g.beginPath();g.arc(x,336,17,0,7);g.fill();g.stroke()});g.fillStyle=a.skin;g.beginPath();g.roundRect(130,176,40,52,12);g.fill();g.stroke();const hat=["wrap","cap","crown"].includes(a.hair);g.fillStyle=hat&&a.hair!=="crown"?a.c:"#1b1410";g.beginPath();g.ellipse(150,120,a.hair==="fro"?96:72,a.hair==="fro"?92:78,0,0,7);g.fill();g.stroke();if(a.hair==="puffs")[66,234].forEach(x=>{g.beginPath();g.arc(x,74,36,0,7);g.fill();g.stroke()});if(a.hair==="locs"){for(let i=0;i<6;i++){g.beginPath();g.roundRect(82+i*23,140,20,90,9);g.fill();g.stroke()}}if(a.hair==="crown"){g.fillStyle="#f6c21c";g.beginPath();g.moveTo(96,66);g.lineTo(90,10);g.lineTo(122,38);g.lineTo(150,4);g.lineTo(178,38);g.lineTo(210,10);g.lineTo(204,66);g.closePath();g.fill();g.stroke()}});
  function look(av,m){const k=av+m;if(art[k])return art[k];const q=art[k]={t:null,asp:.5,toss:/^toss/.test(m)&&TOSS[av]};(async()=>{let i;const fam=AV&&(AV.isFamily(av)||av==="sahab"),a=AV&&(AV.LIST.find(l=>l.id===av)||AV.LIST[5]);if(/^toss/.test(m)){const s=await image("avatars/"+av+"/toss.webp"),w=s.naturalWidth/3,h=s.naturalHeight;i=canvas(w,h,g=>g.drawImage(s,-w*m.slice(4),0))}else if(!fam&&SIDE[m])i=await aside(a,m).catch(()=>m==="back"?behind(a):guest(a,m));else if(m==="back")i=BACKS.includes(av)?await image("worlds/story/cast/"+av+"-turnarounds-05.webp"):behind(a);else i=fam?await image("avatars/"+av+"/"+m+".webp"):await guest(a,m==="idle"?"idle":m);
    const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;q.asp=w/h;q.k=!fam?1:q.toss?AV.tall(av)/q.toss:m==="back"?AV.tall(av):AV.size(av,m,h);q.t=t})().catch(()=>{});return q}
  const back=(av,t)=>{const l=throwing(av);return l&&l[0].t&&l[1].t&&l[2].t?"toss"+(t>.24?1:t>0?2:0):t>0&&!AV.isFamily(av)?"point":"back"};
  let who=[];
  function crew(l){who=l;folk.splice(0).forEach(f=>{live.remove(f.g);f.tag.remove()});l.forEach((p,i)=>{const c=card(1,1.7),tag=document.createElement("div");tag.className="lw-tag";tag.style.setProperty("--c",p.color);tag.textContent=p.name;tags.append(tag);const ring=floorFlat(c.g,new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.9,depthWrite:false,fog:false}),0,0,.9,.9,.045);ring.geometry=RING;ring.scale.set(.48,.48,1);folk.push(Object.assign(c,{tag,x:0,z:2,i,ring,toss:0}))})}
  /* ---------- Sahab ---------- */
  const catM=new T.MeshBasicMaterial({alphaTest:.4,side:T.DoubleSide,transparent:true});let catN={run:null,sit:null};image("avatars/sahab/run-r.webp").then(i=>{const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.repeat.x=1/6;t.needsUpdate=true;catN.run=t}).catch(()=>{});
  const sitter=card(.62,.62);sitter.g.position.set(-4.1,FLOOR,1.15);sitter.g.visible=false;const sit=look("sahab","idle");
  function zoom(r){const m=mesh(live,CARD,catM.clone(),wx(r),0,0,1.25,1.25,1);runs.push({m,r,t:0})}
  /* ---------- one frame ---------- */
  let clock=0,shake=0,hot=null,fps=60,slow=0,size=[0,0];const pops=[],camP=new T.Vector3(0,2,3),camT=new T.Vector3(0,1,-6);
  function pop(t,x,y,z,c){if(pops.length>(phone?5:10))return;const e=document.createElement("b");e.className="lw-pop";e.textContent=t;e.style.color=c||"#fff";tags.append(e);pops.push({e,x,y,z,t:0})}
  const SORRY=["My bad!","Huh? Who?","I'm up, I'm up!","Whose yard is this?","Was I snoring?","Good looking out!","Aw man, my slippers!","Tell your mama I said hey!","I was resting my eyes!","What day is it?"];let sorry=0;
  function size_(){const w=box.clientWidth||1,h=box.clientHeight||1;if(w!==size[0]||h!==size[1]){size=[w,h];R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}}
  /* s: from read(). c: {eye:{x,z,yaw,pitch}} for a phone or {shot,k} for the TV. me: which of the crew is looking */
  function draw(s,c,dt,me){
    if(dead)return;size_();dt=Math.min(.1,dt);clock+=dt;const e=s.hold?0:dt;
    /* the camera first, because everything turns to face it */
    if(c.eye){const q=c.eye,b=reduce?0:Math.sin(q.step*7)*.035;cam.position.set(wx(q.z),(q.x<-.25?FLOOR:0)+1.52+b,wz(q.x)+0);cam.rotation.order="YXZ";cam.rotation.set(q.pitch,q.yaw,0);const f=cam.aspect<1?72:58;if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}}
    else{const lean=c.lean||0,sway=reduce?0:Math.sin(clock*.35)*.22;let p,t,f=50;if(c.shot==="street"){const k=c.k||0;p=[mix(3.4,1.6,k),.85,wz(W+.6)];t=[0,1.35,1.2];f=56}else if(c.shot==="faces"){p=[mix(-1.5,1.5,c.k||0),1.55,-.75];t=[mix(-.5,.5,c.k||0),1.32,1.4];f=68}else if(c.shot==="boss"){p=[-1.2,1,wz(4.6)];t=[.2,2.4,wz(W)];f=54}else{p=[lean*.55+sway,3.25,4.55];t=[lean*.9,.55,-5.4];f=54}
      const k=c.cut?1:1-Math.exp(-dt*3);camP.lerp(V.set(...p),k);camT.lerp(V.set(...t),k);if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}cam.position.copy(camP);if(shake>0&&!reduce){cam.position.x+=(Math.random()-.5)*shake*.25;cam.position.y+=(Math.random()-.5)*shake*.2}cam.lookAt(camT)}
    shake=Math.max(0,shake-dt*2);if(wallG)wallG.visible=cam.position.z<3.4;const cx=cam.position.x,cz=cam.position.z,yawTo=(x,z)=>Math.atan2(cx-x,cz-z);
    /* plants */
    const seen={};s.plants.forEach(p=>{seen[p.key]=1;let q=plants[p.key];if(q&&q.k!==p.k){live.remove(q.g);q=null}if(!q){q=plants[p.key]=Object.assign(card(1,1),{k:p.k,f:p.f,t:9,born:0,s:p.s});const bar=mesh(q.g,PLANE,new T.MeshBasicMaterial({color:"#7dff8a",depthTest:false,fog:false}),0,1.35,0,.7,.07,1);bar.renderOrder=5;q.bar=bar;if(lastS)burst(wx(p.r),.15,wz(p.c+.5),["#8a5a34","#6ac46a"],8,1.5)}
      if(q.f!==p.f){q.f=p.f;q.t=0}if(q.s!==p.s){q.s=p.s;q.born=0;burst(wx(p.r),.6,wz(p.c+.5),["#ffe04a","#fff"],12,2)}q.t+=e;q.born+=dt;
      const g=Math.min(1,q.born*3.4),grow=g<1?1.15*Math.sin(g*Math.PI*.62)/.93:1,big=[0,.84,1.02,1.2][p.s],on=q.t<.24,puff=on?1+.16*Math.sin(q.t/.24*Math.PI):1+(reduce?0:Math.sin(clock*2.2+p.key)*.018);
      q.m.material=sprite(pic(A.plant(p.k,p.z?2:on||p.k==="pepper"&&q.born>.3?1:0)));q.g.position.set(wx(p.r),0,wz(p.c+.5));const w=(p.k==="collard"||p.k==="boom"?1.24:1.08)*big;q.m.scale.set(w*(2-puff)*grow,w*puff*grow,1);q.s_=w;q.m.rotation.y=yawTo(q.g.position.x,q.g.position.z);q.bar.visible=p.hp<.95;q.bar.position.y=w+.1;q.bar.scale.x=.7*p.hp;q.bar.rotation.y=q.m.rotation.y;q.bar.material.color.set(p.hp<.4?"#ff6a5a":"#7dff8a")});
    for(const k in plants)if(!seen[k]){const q=plants[k];if(q.k!=="pepper")burst(q.g.position.x,.4,q.g.position.z,["#6ac46a","#3f8a3c","#8a5a34"],10,2);live.remove(q.g);delete plants[k]}
    /* Nodders. They slide smoothly toward where the last news put them */
    const here={};s.foes.forEach(f=>{here[f.id]=1;let q=foes[f.id];if(!q){const h=A.SIZE[f.k];q=foes[f.id]=Object.assign(card(h*(f.k==="recl"?1:f.k==="yawn"?.9:.64),h),{k:f.k,x:f.x,r:f.r,hp:f.hp,hit:9,L:f.id%6,h,ph:seed(f.id)*7});if(f.k==="yawn")shake=1}
      q.hit+=dt;if(f.hp<q.hp-.001){q.hit=0;q.hp=f.hp}q.sh=f.sh;q.stun=f.stun;const v=f.held||s.hold?0:FOES[f.k].v*1.2*(f.slow?.45:1);q.x=near(q.x-v*dt,f.x,Math.min(1,dt*5));q.r=near(q.r,f.r,Math.min(1,dt*6));
      const back=cz<wz(q.x)-.2,rate=f.k==="run"?7:f.k==="yawn"?1:2.6,frame=f.k==="yawn"?s.asleep||s.call?1:0:f.stun?2:Math.floor((clock+q.ph)*rate)%2;const kind=f.k==="matt"&&!f.sh?"bare":f.k;q.m.material=sprite(pic(A.foe(kind,q.L,frame,back)));
      const x=wx(q.r),z=wz(q.x),lift=f.k==="dream"?.18+Math.sin(clock*2+q.ph)*.07:0;q.g.position.set(x,0,z);q.m.position.y=lift;const y=yawTo(x,z);q.m.rotation.set(0,y,(reduce?0:Math.sin((clock+q.ph)*rate*Math.PI)*.035)*(f.held?2:1));
      const k=q.hit<.18?1-.1*Math.sin(q.hit/.18*Math.PI):1;q.m.scale.set(q.h*wide(q.m)*(2-k),q.h*k,1);
      if(f.slow!==q.wasSlow){q.wasSlow=f.slow}if(f.slow&&!q.ice){q.ice=mesh(q.g,PLANE,new T.MeshBasicMaterial({map:glowT,color:"#8fe0ff",transparent:true,opacity:.6,depthWrite:false,fog:false}),0,.3,0,1.2,.8,1)}if(q.ice){q.ice.visible=!!f.slow;q.ice.rotation.y=y}});
    for(const k in foes)if(!here[k]){const q=foes[k];delete foes[k];if(q.x<.1&&q.k!=="yawn"){live.remove(q.g);continue}burst(q.g.position.x,q.h*.6,q.g.position.z,["#ffe04a","#fff","#ff8ac8"],q.k==="yawn"?70:12,q.k==="yawn"?6:2.6);if(q.k==="yawn")shake=1.4;walkers.push(Object.assign(q,{t:0}));if(q.k==="yawn"||(++sorry%(s.foes.length>14?4:2)===0))pop(q.k==="yawn"?"...Good morning?":SORRY[(sorry*7)%SORRY.length],q.g.position.x,q.h+.2,q.g.position.z,"#fff6c8")}
    for(let i=walkers.length-1;i>=0;i--){const q=walkers[i];q.t+=dt;const y=yawTo(q.g.position.x,q.g.position.z),go=q.t>.8;if(go){q.x+=dt*(q.k==="run"?3.4:2);q.g.position.z=wz(q.x)}const back=go?cz>wz(q.x):cz<wz(q.x),kind=q.k==="matt"?"bare":q.k==="pillow"&&back?"pal":q.k;q.m.material=sprite(pic(A.foe(kind,q.L,go&&back?Math.floor(clock*6)%2:2,back)));q.m.rotation.set(0,y,0);q.m.position.y=go?Math.abs(Math.sin(q.t*9))*.07:Math.sin(Math.min(1,q.t*3)*Math.PI)*.3;q.m.scale.set(q.h*wide(q.m),q.h,1);if(q.ice)q.ice.visible=false;if(q.x>W+3.4||q.t>5){live.remove(q.g);walkers.splice(i,1)}}
    /* seeds, ice and mangoes in the air */
    shots.forEach(q=>q.visible=false);s.shots.forEach((q,i)=>{const m=shots[i]||(shots[i]=mesh(live,BALL,seedM,0,0,0,.09,.09,.09));m.visible=true;const a=(s.age||0);if(q.k===2){const k=clamp(1-(q.t-a)/.9,0,1);m.material=manM;m.scale.setScalar(.17);m.position.set(wx(q.r),.9+Math.sin(k*Math.PI)*2.3-k*.6,wz(mix(q.from,q.x,k)))}else{m.material=q.k?iceM:seedM;m.scale.setScalar(q.k?.12:.09);m.position.set(wx(q.r),.78,wz(q.x+a*7))}});
    /* drops of juice */
    const dn={};s.drops.forEach(d=>{dn[d.id]=1;let q=drops[d.id];if(!q){const g=new T.Group();live.add(g);q=drops[d.id]={g,h:mesh(g,PLANE,dropM,0,0,0,1.15,1.15),b:mesh(g,BALL,dropB,0,0,0,.17,.2,.17),i:mesh(g,BALL,dropI,-.05,.07,.1,.05,.06,.05),t:0};mesh(g,new T.ConeGeometry(.13,.2,10),dropB,0,.23,0)}q.t+=dt;const y=Math.max(0,1-q.t*1.3)*3;q.g.position.set(wx(d.z),.48+y+(reduce?0:Math.sin(clock*3+d.id)*.07),wz(d.x));q.g.rotation.y=yawTo(q.g.position.x,q.g.position.z);q.g.scale.setScalar(d.v>25?1.3:1)});
    for(const k in drops)if(!dn[k]){const p=drops[k].g.position;burst(p.x,p.y,p.z,["#ffc84a","#fff6c8"],7,1.8);live.remove(drops[k].g);delete drops[k]}
    /* everybody else in the yard */
    folk.forEach((q,i)=>{const u=s.folk[i];if(!u)return;const mv=Math.hypot(u.x-q.x,u.z-q.z)>.06;q.x=near(q.x,u.x,Math.min(1,dt*8));q.z=near(q.z,u.z,Math.min(1,dt*8));let c=0;for(let j=0;j<i;j++)if(j!==me&&s.folk[j]&&Math.abs(folk[j].z-q.z)<.45&&Math.abs(folk[j].x-q.x)<.8)c++;q.side=near(q.side||0,(c%2?1:-1)*Math.ceil(c/2)*.72,Math.min(1,dt*6));const x=wx(q.z)+q.side,z=wz(q.x),y=q.x<-.25?FLOOR:0;q.g.position.set(x,y,z);const hid=i===me;q.g.visible=!hid;q.tag.hidden=hid;if(hid)return;
      const p=who[i],a=yawTo(x,z),rel=Math.cos(a-u.a),pose=u.nap?"shock":s.phase==="end"?(s.lives>0?"win":"lose"):q.toss>0?"point":"idle",l=look(p.av,rel>-.1&&!u.nap&&pose!=="win"&&pose!=="lose"?back(p.av,q.toss):pose);q.toss=Math.max(0,q.toss-dt);if(l.t){q.m.material=sprite(l.t);const h=p.av&&AV&&AV.isFamily(p.av)?1.78*l.k:1.62;q.m.scale.set(h*l.asp,h,1)}q.m.rotation.set(0,a,u.nap?Math.sin(clock*2)*.06+.22:q.toss>0?-.12:0);q.m.position.y=mv&&!reduce?Math.abs(Math.sin(clock*9+i))*.07:0});
    /* the lane cats */
    if(sit.t&&!sitter.on){sitter.on=1;sitter.m.material=sprite(sit.t);sitter.m.scale.set(.75*sit.asp,.75,1)}sitter.g.visible=!!sitter.on&&!runs.length;sitter.m.rotation.y=yawTo(-4.1,1.15);
    for(let i=runs.length-1;i>=0;i--){const q=runs[i];q.t+=dt;const x=q.t*8.5-.8;if(catN.run&&!q.m.material.map){q.m.material.map=catN.run.clone();q.m.material.map.needsUpdate=true;q.m.material.needsUpdate=true}if(q.m.material.map)q.m.material.map.offset.x=(Math.floor(q.t*18)%6)/6;q.m.position.set(wx(q.r)+Math.sin(q.t*16)*.25,0,wz(x));q.m.rotation.y=yawTo(q.m.position.x,q.m.position.z);if(Math.random()<.6)burst(q.m.position.x,.2,q.m.position.z,["#fff","#ff6ab0"],2,1.6);if(x>W+2){live.remove(q.m);runs.splice(i,1)}}
    /* what changed since the last picture */
    if(lastS){for(let r=0;r<H;r++)if(lastS.cats[r]&&!s.cats[r]){zoom(r);pop("SAHAB!",wx(r),1.6,wz(1),"#ff9ad0");shake=Math.max(shake,.6)}if(s.lives<lastS.lives){shake=1;const b=bulbs[s.lives];if(b)burst(b.b.parent.position.x,2.9,.42,["#ffe9a0","#fff"],16,2.6)}}
    yarns.forEach((g,r)=>{g.visible=!!s.cats[r];g.rotation.y=clock*.4});bulbs.forEach((b,i)=>{const on=i<Math.min(3,s.lives),k=on&&s.lives===1&&!reduce?.8+Math.sin(clock*5)*.2:1;b.b.material.color.set(on?"#ffe9a0":"#4a4650");b.h.visible=on;b.h.material.opacity=.75*k;b.h.lookAt(cam.position)});
    /* the place doing its thing */
    const w=s.tw;waterM.opacity=near(waterM.opacity,w&&w.k==="tide"?w.on?.62:.18:0,Math.min(1,dt*2));frostM.forEach((m,r)=>{m.opacity=near(m.opacity,s.frost[r]?.62:w&&!w.on&&w.k==="ice"&&w.at===r?.25+Math.sin(clock*6)*.1:w&&!w.on&&w.k==="glitch"&&(w.at===r||w.b===r)?.35:0,Math.min(1,dt*5))});rushM.opacity=near(rushM.opacity,s.rush?.2+(reduce?0:Math.sin(clock*8)*.06):0,Math.min(1,dt*5));
    if(w&&w.k==="bus"){bus.visible=true;const k=w.on?clamp((bus.k=(bus.k||0)+dt*.95),0,1):(bus.k=0);bus.position.set(mix(-15,15,k),0,wz(w.at+.5))}else bus.visible=false;
    if(hot){hot.visible=false}if(c.aim!=null&&c.aim>=0){if(!hot){hot=floorFlat(live,new T.MeshBasicMaterial({color:"#fff6a0",transparent:true,opacity:.5,depthWrite:false,fog:false}),0,0,LANE*.94,DEEP*.94,.06)}hot.visible=true;hot.position.set(wx(Math.floor(c.aim/W)),.06,wz(c.aim%W+.5))}
    for(let i=0;i<N;i++){const p=SP[i];if(!p)continue;p.t-=dt;if(p.t<=0){SP[i]=null;sp.setMatrixAt(i,M4.makeScale(0,0,0));continue}p.vy-=dt*6;p.x+=p.vx*dt;p.y=Math.max(.03,p.y+p.vy*dt);p.z+=p.vz*dt;sp.setMatrixAt(i,M4.compose(V.set(p.x,p.y,p.z),Q.identity(),V2.setScalar(p.s*Math.min(1,p.t*4))))}sp.instanceMatrix.needsUpdate=true;
    toss.forEach(q=>{q.t+=dt/.28;const k=Math.min(1,q.t),f=foes[q.f]||null;if(f)q.b=[f.g.position.x,f.h*.62,f.g.position.z];q.m.position.set(mix(q.a[0],q.b[0],k),mix(q.a[1],q.b[1],k)+Math.sin(k*Math.PI)*.45,mix(q.a[2],q.b[2],k));q.m.rotation.set(0,yawTo(q.m.position.x,q.m.position.z),q.t*14);if(k>=1){live.remove(q.m);q.gone=1;burst(q.b[0],q.b[1],q.b[2],q.wet?["#5ac8ff","#fff"]:["#fff","#ffe04a"],q.wet?14:6,2)}});for(let i=toss.length-1;i>=0;i--)if(toss[i].gone)toss.splice(i,1);
    if(F){F.fine.value=L3.level()<3?1:0;L3.film({t:performance.now()/1000,cool:night?"#4a60d0":"#5a78c0",warm:"#ffc070",k:.5})}
    if(L3)L3.render(scene,cam);else R.render(scene,cam);lastS=s;lastWave=s.wave;
    /* names and words over the picture */
    const put=(el,x,y,z)=>{V.set(x,y,z).project(cam);const ok=V.z<1&&Math.abs(V.x)<1.05;el.style.visibility=ok?"":"hidden";if(ok)el.style.transform=`translate(${((V.x+1)/2*size[0]).toFixed(1)}px,${((1-V.y)/2*size[1]).toFixed(1)}px) translate(-50%,-100%)`};
    folk.forEach((q,i)=>{if(i!==me)put(q.tag,q.g.position.x,q.g.position.y+1.8,q.g.position.z)});for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;if(p.t>1.5){p.e.remove();pops.splice(i,1);continue}p.e.style.opacity=Math.min(1,(1.5-p.t)*3);put(p.e,p.x,p.y+p.t*.5,p.z)}
    /* an old phone gets a softer picture instead of a slow one */
    fps=fps*.95+(1/Math.max(.001,dt))*.05;if(fps<33&&(ratio>.75||L3&&L3.level()<3)&&++slow>90){slow=0;if(L3&&L3.level()<3){L3.step();return}ratio=Math.max(.75,ratio-.25);R.setPixelRatio(ratio);size=[0,0]}
  }
  const toss=[];
  function thrown(i,id,wet,own){const f=foes[id],q=folk[i];if(!f)return;const a=own?[cam.position.x+Math.cos(cam.rotation.y)*.28,cam.position.y-.3,cam.position.z-Math.sin(cam.rotation.y)*.28]:q?[q.g.position.x+.3,q.g.position.y+1.2,q.g.position.z]:[0,1.5,1];if(q)q.toss=.3;if(toss.length>24)return;const m=mesh(live,PLANE,sprite(pic(wet?balT:slipT)),...a,wet?.34:.5,wet?.34:.33,1);toss.push({m,a,b:[f.g.position.x,f.h*.62,f.g.position.z],f:id,t:0,wet})}
  /* what is under a finger: a drop, a Nodder or a square, in that order */
  const ray=new T.Raycaster();
  function pick(px,py){
    const r=box.getBoundingClientRect(),x=px-r.left,y=py-r.top,scr=(a,b,c)=>{V.set(a,b,c).project(cam);return V.z<1?[(V.x+1)/2*size[0],(1-V.y)/2*size[1]]:null};let best=null,bd=46;
    for(const k in drops){const p=drops[k].g.position,q=scr(p.x,p.y,p.z);if(q){const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best={k:"drop",id:+k}}}}if(best)return best;let bz=1e9;
    for(const k in foes){const f=foes[k],p=f.g.position,a=scr(p.x,0,p.z),b=scr(p.x,f.h,p.z);if(!a||!b)continue;const h=a[1]-b[1],w=Math.max(20,h*.3),d=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);if(Math.abs(x-a[0])<w&&y<a[1]+8&&y>b[1]-8&&d<bz){bz=d;best={k:"foe",id:+k}}}
    ray.setFromCamera(new T.Vector2(x/size[0]*2-1,1-y/size[1]*2),cam);const d=ray.ray,t=-d.origin.y/d.direction.y;let key=-1;if(t>0&&t<60){const gx=d.origin.x+d.direction.x*t,gz=d.origin.z+d.direction.z*t,c=Math.floor(-gz/DEEP),rr=Math.round(gx/LANE+(H-1)/2);if(c>=0&&c<W&&rr>=0&&rr<H)key=c+rr*W}
    if(best){best.key=key;return best}return key>=0?{k:"cell",key}:null;
  }
  return {el:box,canvas:R.domElement,build,crew,draw,pick,thrown,pop:(t,r,x,c,y)=>pop(t,wx(r),y||1.4,wz(x),c),burst:(r,x,cols,n,f,y)=>burst(wx(r),y||.5,wz(x),cols,n,f),shake:v=>{shake=Math.max(shake,v)},
    fire(r){for(let i=0;i<W;i++)burst(wx(r),.3,wz(i+.5),["#ff7a2a","#ffe04a","#ff3a1a"],8,3)},foeAt:id=>foes[id]&&{x:foes[id].x,r:foes[id].r},
    reset(){[plants,foes,drops].forEach(o=>{for(const k in o){live.remove(o[k].g);delete o[k]}});walkers.splice(0).forEach(q=>live.remove(q.g));runs.splice(0).forEach(q=>live.remove(q.m));pops.splice(0).forEach(p=>p.e.remove());lastS=null},
    stop(){dead=true;box.remove();R.dispose();if(R.forceContextLoss)R.forceContextLoss()}};
}
return {open,load};
})();
