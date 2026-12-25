/* Run It Back: how each of the sixteen worlds looks, by day or by night, and what its boss looks like. games/run-stages.js says where things are; games/run3d.js puts the two together.
   One rule for every stage, so the crew is always the brightest, busiest thing on the TV: a soft sky with ONE landmark,
   two layers of quiet shapes in nearly the same colour, plain ground with one bright edge to land on, and no signs.
   Loaded on every screen but only used on the TV, after three.js has arrived. */
window.GN_WORLDS=(function(){
"use strict";
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},TAU=Math.PI*2;
/* ---------- small painting helpers. The sky is 2048 x 1024; a layer of shapes is 1024 x 256 and repeats sideways. ---------- */
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const halo=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+"00");g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g[i?"lineTo":"moveTo"](p[i],p[i+1]);g.closePath();g.fill()};
const stars=(g,n,h,o)=>{for(let i=0;i<n;i++)disc(g,rnd(i)*2048,rnd(i+70)*h,.8+rnd(i+9)*1.4,`rgba(255,255,255,${o*(.4+rnd(i+31)*.6)})`)};
/* rolling line made of whole waves, so both ends meet */
const roll=(g,H,base,...w)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=1024;x+=8){let y=base;w.forEach(([n,a,p])=>{y+=Math.sin(x/1024*TAU*n+(p||0))*a});g.lineTo(x,y)}g.lineTo(1024,H);g.fill()};
/* the same shape again one tile over, so nothing is cut at the seam */
const many=(g,n,k,fn)=>{for(let i=0;i<n;i++){const x=(i+.2+rnd(i+k)*.6)*1024/n;[x,x-1024,x+1024].forEach(q=>fn(q,i+k))}};

const THEMES={
  yard:{sky:["#191338","#33265c","#5d467e"],top:"#93a3d2",face:"#5f6d9e",edge:"#ffdf9a",thin:"#8a93c8",far:"#4b3a70",near:"#3a2c5c",light:[0xdfe4ff,0x4a3a70,0xffe6c0],tex:"panel",prop:"lamp",
    land(g){stars(g,110,520,.7);g.save();g.translate(1380,300);g.rotate(-.3);const q=g.createLinearGradient(0,-170,0,170);[["#c99a66",0],["#f0d3a0",.3],["#d8a872",.45],["#f6dfae",.6],["#b98a62",1]].forEach(([c,k])=>q.addColorStop(k,c));
      const ring=(a,b)=>{[[330,"rgba(240,216,176,.55)",26],[285,"rgba(214,184,150,.4)",34],[240,"rgba(240,216,176,.3)",18]].forEach(([r,c,w])=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(0,0,r,r*.2,0,a,b);g.stroke()})};ring(Math.PI,TAU);disc(g,0,0,170,q);ring(0,Math.PI);g.restore()},
    farS(g,H){many(g,7,3,(x,i)=>{const r=40+rnd(i)*50;g.beginPath();g.ellipse(x,H-30,r,r*(.6+rnd(i+5)*.6),0,0,TAU);g.fill()});many(g,2,9,x=>{g.fillRect(x,60,12,200);g.fillRect(x-30,60,150,10);g.fillRect(x+108,60,4,60)});g.fillRect(0,H-60,1024,60)},
    nearS(g,H){many(g,6,40,(x,i)=>{const w=70+rnd(i)*90;poly(g,g.fillStyle,x-w,H,x-w*.5,H-60-rnd(i+2)*60,x+w*.3,H-80-rnd(i+4)*60,x+w,H)})}},
  bluff:{sky:["#1b2447","#5a3d6c","#c7787a"],top:"#d8b09a",face:"#8d5551",edge:"#ffe7b0",thin:"#b98f8a",far:"#8d567a",near:"#6b4168",light:[0xffe3d8,0x5a3d6c,0xffc79a],tex:"brick",prop:"tank",
    /* the Pyramid and the M bridge, at sundown on the river */
    land(g){halo(g,1240,440,420,"#ffd9a0cc");disc(g,1240,430,88,"#ffe2b0");const c="#7c4a74";poly(g,c,620,500,800,250,980,500);poly(g,"#8b577c",800,250,860,500,980,500);g.strokeStyle=c;g.lineWidth=13;[0,1].forEach(k=>{g.beginPath();g.arc(1210+k*300,500,150,Math.PI,TAU);g.stroke()});g.lineWidth=4;for(let i=1;i<14;i++){const x=1060+i*43,d=((x-1060)%300)-150;const y=500-Math.sqrt(Math.max(0,150*150-d*d));g.beginPath();g.moveTo(x,y);g.lineTo(x,500);g.stroke()}g.fillStyle=c;g.fillRect(1040,496,640,12)},
    farS(g,H){many(g,12,5,(x,i)=>{const w=40+rnd(i)*40,h=60+rnd(i+3)*110;g.fillRect(x-w/2,H-h,w,h)})},
    nearS(g,H){many(g,7,60,(x,i)=>{const w=80+rnd(i)*60,h=50+rnd(i+3)*80;g.fillRect(x-w/2,H-h,w,h);if(rnd(i+8)>.5)g.fillRect(x,H-h-26,5,26)})}},
  cay:{sky:["#4aa9de","#94d6ec","#dff4ea"],top:"#fbe6b4",face:"#d98f78",edge:"#ffffff",thin:"#c98a5a",far:"#8fd0d8",near:"#6dbcc6",light:[0xffffff,0xc9a890,0xfff0d0],tex:"coral",prop:"palm",day:1,
    land(g){halo(g,1420,210,330,"#fff6d0dd");disc(g,1420,210,80,"#fffbe6");const c=(x,y,s)=>{[[0,0,60],[60,10,46],[-62,12,44],[20,-26,46]].forEach(([a,b,r])=>disc(g,x+a*s,y+b*s,r*s,"rgba(255,255,255,.55)"))};c(520,190,1);c(960,120,.7);c(1760,330,.8)},
    farS(g,H){g.fillRect(0,H-90,1024,90);many(g,3,4,(x,i)=>{g.beginPath();g.ellipse(x,H-88,90+rnd(i)*50,26,0,Math.PI,TAU);g.fill();palm(g,x+20,H-100,.8);palm(g,x-26,H-100,.6)})},
    nearS(g,H){roll(g,H,H-62,[5,5],[9,3,1])}},
  europa:{sky:["#0a2c44","#175878","#3f93ab"],top:"#e2f6ff",face:"#5ba6c6",edge:"#ffffff",thin:"#a9d8ea",far:"#2f7f9b",near:"#226a88",light:[0xe6f7ff,0x24607c,0xffffff],tex:"ice",prop:"crystal",
    /* Jupiter, soft through the ice overhead */
    land(g){const q=g.createLinearGradient(0,90,0,430);[["#d9b89a",0],["#efd9c0",.3],["#c79a80",.5],["#ecd2b8",.7],["#a98474",1]].forEach(([c,k])=>q.addColorStop(k,c));g.globalAlpha=.5;disc(g,1300,250,190,q);g.globalAlpha=1;for(let i=0;i<6;i++){const x=200+i*330;poly(g,"rgba(200,240,255,.07)",x,0,x+110,0,x-60,700,x-330,700)}},
    farS(g,H){many(g,9,2,(x,i)=>{const w=26+rnd(i)*34,h=90+rnd(i+1)*140;poly(g,g.fillStyle,x-w,H,x-w*.3,H-h,x+w*.3,H-h*.9,x+w,H)})},
    nearS(g,H){many(g,8,30,(x,i)=>{const w=50+rnd(i)*50,h=40+rnd(i+1)*80;poly(g,g.fillStyle,x-w,H,x-w*.2,H-h,x+w,H)});g.fillRect(0,H-20,1024,20)}},
  kesh:{sky:["#d98a5c","#f0b87c","#fbdfae"],top:"#ffd890",face:"#b0683f",edge:"#fff3cc",thin:"#c98a58",far:"#eab57c",near:"#dc9c64",light:[0xfff0dc,0xb0683f,0xfff0c8],tex:"stone",prop:"column",day:1,
    land(g){halo(g,1290,230,300,"#fff2c8dd");disc(g,1290,230,72,"#fffbe8");disc(g,1450,320,34,"#ffeccb");g.strokeStyle="#cf8c5c";g.lineWidth=34;g.beginPath();g.arc(760,440,150,Math.PI*.96,Math.PI*2.04);g.stroke();g.fillStyle="#cf8c5c";g.fillRect(560,452,400,40)},
    farS(g,H){roll(g,H,H-110,[2,34],[3,16,1])},nearS(g,H){roll(g,H,H-80,[2,30,2],[5,8])}},
  polly:{sky:["#082a33","#0f4c4c","#227a68"],top:"#74dba6",face:"#23585a",edge:"#d8ffd0",thin:"#4fae8c",far:"#17605a",near:"#10504e",light:[0xd8fff0,0x14484a,0xd8ffe8],tex:"root",prop:"glowcap",
    land(g){stars(g,60,380,.5);halo(g,1330,230,300,"#d8fff088");disc(g,1330,230,92,"#e8fff2");disc(g,1300,205,18,"rgba(150,210,190,.4)");disc(g,1360,262,26,"rgba(150,210,190,.35)")},
    farS(g,H){many(g,6,8,(x,i)=>{const h=90+rnd(i)*110,r=50+rnd(i+1)*50;g.fillRect(x-8,H-h,16,h);g.beginPath();g.ellipse(x,H-h,r,r*.62,0,Math.PI,TAU);g.fill()});g.fillRect(0,H-30,1024,30)},
    nearS(g,H){many(g,14,50,(x,i)=>{const h=50+rnd(i)*80,w=16+rnd(i+1)*14,d=(rnd(i+2)-.5)*60;g.beginPath();g.moveTo(x-w,H);g.quadraticCurveTo(x+d-w*.5,H-h*.7,x+d,H-h);g.quadraticCurveTo(x+w,H-h*.5,x+w,H);g.fill()});g.fillRect(0,H-24,1024,24)}},
  io:{sky:["#2b1020","#6a2428","#b85030"],top:"#ead9c4",face:"#7c4640",edge:"#ffe3a8",thin:"#b9a08e",far:"#8a3428",near:"#6a2826",light:[0xffe8d8,0x7a3428,0xffd0a0],tex:"tile",prop:"pot",
    land(g){halo(g,1260,250,330,"#ff9a50aa");poly(g,"#7a2c2a",880,520,1190,262,1330,262,1660,520);poly(g,"#ffb060",1196,262,1324,262,1300,276,1280,350,1262,282,1240,400,1222,276);[[1240,190,44],[1300,150,58],[1370,190,40]].forEach(([x,y,r])=>disc(g,x,y,r,"rgba(120,60,56,.6)"))},
    farS(g,H){many(g,4,6,(x,i)=>{const w=70+rnd(i)*60;poly(g,g.fillStyle,x-w*1.6,H,x-w*.3,H-90-rnd(i)*50,x+w*.3,H-90-rnd(i)*50,x+w*1.6,H)});g.fillRect(0,H-30,1024,30)},
    nearS(g,H){many(g,5,20,(x,i)=>{const w=44+rnd(i)*24,h=60+rnd(i+1)*30;g.fillRect(x-w,H-h,w*2,h);g.fillRect(x-w-8,H-h-8,w*2+16,10);g.fillRect(x-7,H-h-22,14,16)});g.fillRect(0,H-20,1024,20)}},
  cloud:{sky:["#5f86d2","#a9bfee","#f6e6ec"],top:"#ffffff",face:"#b4c1ea",edge:"#ffffff",thin:"#8fa0dc",far:"#cfd6f4",near:"#e6e4f6",light:[0xffffff,0x9fb0e0,0xfff4e0],tex:"puff",prop:"",day:1,round:1,
    land(g){g.globalAlpha=.55;const q=g.createLinearGradient(0,60,0,560);[["#f0dcc8",0],["#d9b49a",.22],["#f3e2d0",.4],["#cfa288",.55],["#f0dcc8",.75],["#c9a894",1]].forEach(([c,k])=>q.addColorStop(k,c));disc(g,1320,330,250,q);g.fillStyle="#c98470";g.beginPath();g.ellipse(1400,400,52,26,0,0,TAU);g.fill();g.globalAlpha=1},
    farS(g,H){many(g,9,2,(x,i)=>{g.beginPath();g.arc(x,H-20,50+rnd(i)*60,0,TAU);g.fill()});g.fillRect(0,H-40,1024,40)},nearS(g,H){many(g,8,22,(x,i)=>{g.beginPath();g.arc(x,H+10,60+rnd(i)*50,0,TAU);g.fill()})}},
  console:{sky:["#0d0c30","#221c5e","#3d3a94"],top:"#6f78ea",face:"#2c2e80",edge:"#9ff4ff",thin:"#5a63d8",far:"#2f2c7c",near:"#26236a",light:[0xe0e4ff,0x2a2a78,0xffffff],tex:"grid",prop:"",
    /* the sun on the title screen, seen from behind */
    land(g){const q=g.createLinearGradient(0,170,0,470);q.addColorStop(0,"#ffd98a");q.addColorStop(1,"#e06aa8");g.globalAlpha=.8;disc(g,1240,330,150,q);g.globalAlpha=1;g.fillStyle="#2a246c";for(let i=0;i<5;i++)g.fillRect(1080,350+i*28,320,5+i*3)},
    farS(g,H){many(g,8,3,(x,i)=>{const n=1+Math.floor(rnd(i)*4);for(let k=0;k<n;k++)g.fillRect(Math.round((x-(n-k)*16)/16)*16,H-(k+1)*32,(n-k)*32,32)});g.fillRect(0,H-20,1024,20)},
    nearS(g,H){many(g,5,33,(x,i)=>{const w=60+rnd(i)*40;g.fillRect(x-w,H-54,w*2,54);for(let k=0;k<5;k++)g.fillRect(x-w+8+k*w*.4,H-70,8,18)})}},
  vault:{sky:["#0d151c","#1c313a","#3a5c62"],top:"#b2c4c6",face:"#435a62",edge:"#ffd76a",thin:"#7f9698",far:"#2c484f",near:"#223a41",light:[0xeaf6f6,0x2a4048,0xffefc8],tex:"rack",prop:"",
    land(g){halo(g,1240,210,300,"#ffd76a55");poly(g,"#2a444c",1130,560,1160,190,1240,120,1320,190,1350,560);disc(g,1240,232,44,"#ffd76a");disc(g,1240,232,30,"#2a444c");disc(g,1240,232,11,"#ffd76a")},
    farS(g,H){many(g,8,5,(x,i)=>{const w=70+rnd(i)*26,h=110+rnd(i+1)*90;g.fillRect(x-w/2,H-h,w,h)})},
    nearS(g,H){for(let k=0;k<2;k++)g.fillRect(0,H-50-k*50,1024,10);many(g,30,7,(x,i)=>g.fillRect(x,H-44-(i%2)*50,16+rnd(i)*10,44))}},
  /* ---- the backup tapes ---- */
  train:{sky:["#0c1430","#25305e","#6a6a9a"],top:"#c9a27a",face:"#6d3b46",edge:"#ffe2a0",thin:"#a8786a",far:"#3d4378",near:"#2f3360",light:[0xe2e6ff,0x3a3a68,0xffe2b8],tex:"plank",prop:"signal",
    /* Earth, low over the Moon */
    land(g){stars(g,130,520,.75);disc(g,1310,270,150,"#3f7fc4");[[1260,220,60,34],[1350,300,74,40],[1300,360,50,22],[1390,215,36,20]].forEach(([x,y,a,b])=>{g.fillStyle="#6fae86";g.beginPath();g.ellipse(x,y,a,b,.4,0,TAU);g.fill()});const q=g.createLinearGradient(1160,0,1470,0);q.addColorStop(.35,"rgba(12,20,48,0)");q.addColorStop(1,"rgba(12,20,48,.75)");disc(g,1310,270,152,q)},
    farS(g,H){roll(g,H,H-70,[2,26],[5,14,1],[9,6,2])},
    nearS(g,H){many(g,4,14,(x,i)=>{g.fillRect(x-7,H-120,14,120);g.fillRect(x-60,H-112,120,8);g.fillRect(x-46,H-94,92,6)});g.fillRect(0,H-26,1024,26)}},
  deep:{sky:["#06283f","#0b5570","#1f8f9c"],top:"#d8c79a",face:"#3f7a86",edge:"#eafff4",thin:"#7fc0b8",far:"#17788a",near:"#0f6176",light:[0xd8fbff,0x1d5a6a,0xffffff],tex:"coral",prop:"weed",
    /* the way up: a ring of daylight a long way overhead */
    land(g){halo(g,1180,120,420,"#b8fff0aa");g.fillStyle="rgba(214,255,246,.85)";g.beginPath();g.ellipse(1180,110,210,62,0,0,TAU);g.fill();for(let i=0;i<6;i++){const x=1000+i*70;poly(g,"rgba(200,255,244,.07)",x,120,x+46,120,x+(i-2.5)*150+90,640,x+(i-2.5)*150-60,640)}},
    farS(g,H){many(g,7,6,(x,i)=>{const w=50+rnd(i)*50,h=70+rnd(i+2)*120;g.beginPath();g.moveTo(x-w,H);g.quadraticCurveTo(x-w*.6,H-h,x,H-h);g.quadraticCurveTo(x+w*.7,H-h*.9,x+w,H);g.fill()})},
    nearS(g,H){g.lineWidth=12;g.lineCap="round";many(g,9,21,(x,i)=>{const h=60+rnd(i)*70;[-16,6,24].forEach((d,j)=>{g.beginPath();g.moveTo(x+d,H);g.quadraticCurveTo(x+d-18+j*14,H-h*.5,x+d+12-j*10,H-h+j*16);g.stroke()})});g.fillRect(0,H-22,1024,22)}},
  sugar:{sky:["#f49cc0","#ffc6d4","#fff0dc"],top:"#fff6f8",face:"#d9789c",edge:"#ffffff",thin:"#c98ad0",far:"#f5b6cc",near:"#ea9dbc",light:[0xffffff,0xd08aa8,0xfff4e0],tex:"swirl",prop:"lolly",day:1,
    /* one big peppermint for a sun */
    land(g){halo(g,1290,250,330,"#fff8f0dd");disc(g,1290,250,120,"#fffafa");for(let i=0;i<8;i++){g.fillStyle="#f08aa8";g.beginPath();g.moveTo(1290,250);const a=i/8*TAU;g.quadraticCurveTo(1290+Math.cos(a+.1)*70,250+Math.sin(a+.1)*70,1290+Math.cos(a+.35)*120,250+Math.sin(a+.35)*120);g.arc(1290,250,120,a+.35,a+.72);g.quadraticCurveTo(1290+Math.cos(a+.5)*70,250+Math.sin(a+.5)*70,1290,250);g.fill()}},
    farS(g,H){many(g,6,8,(x,i)=>{const r=60+rnd(i)*46;g.beginPath();g.arc(x,H-20-rnd(i+4)*26,r,Math.PI,TAU);g.lineTo(x+r,H);g.lineTo(x-r,H);g.fill()})},
    nearS(g,H){g.lineWidth=16;g.lineCap="round";many(g,4,19,(x,i)=>{const h=90+rnd(i)*50;g.beginPath();g.moveTo(x,H);g.lineTo(x,H-h);g.arc(x+24,H-h,24,Math.PI,TAU+.4);g.stroke()});roll(g,H,H-34,[4,8],[7,4,2])}},
  juke:{sky:["#101b2e","#263f52","#55786f"],top:"#a98d68",face:"#4b4438",edge:"#d9ffb8",thin:"#8f7a5c",far:"#35564f",near:"#28453f",light:[0xe4fff0,0x2c4a44,0xfff0c0],tex:"plank",prop:"lantern",
    /* the moon, and the joint itself with the lights on */
    land(g){stars(g,60,420,.5);halo(g,1330,220,300,"#e6ffd088");disc(g,1330,220,84,"#eef6d4");const c="#1f3a3a";poly(g,c,690,500,690,380,650,384,800,300,950,384,910,380,910,500);g.fillStyle=c;g.fillRect(860,310,26,50);[[730,410],[840,410]].forEach(([x,y])=>{g.fillStyle="#ffc86a";g.fillRect(x,y,34,40)});g.fillStyle="#ffc86a";g.fillRect(784,410,34,90)},
    farS(g,H){many(g,8,12,(x,i)=>{const h=120+rnd(i)*90,w=8+rnd(i+1)*8;poly(g,g.fillStyle,x-w*2.4,H,x-w*.6,H-h*.5,x-w*.5,H-h,x+w*.5,H-h,x+w*.6,H-h*.5,x+w*2.4,H);g.beginPath();g.ellipse(x,H-h,44+rnd(i+3)*24,18,0,0,TAU);g.fill()})},
    nearS(g,H){g.lineWidth=5;many(g,14,31,(x,i)=>{const h=36+rnd(i)*50;g.beginPath();g.moveTo(x,H);g.lineTo(x+4,H-h);g.stroke();g.beginPath();g.ellipse(x+4,H-h,6,16,0,0,TAU);g.fill()});roll(g,H,H-20,[3,4])}},
  tock:{sky:["#2a1a2c","#5c3a3e","#a8764e"],top:"#e0b46a",face:"#6a4538",edge:"#fff0c0",thin:"#b88a4a",far:"#7a5240",near:"#5e3c34",light:[0xfff0dc,0x5a3a34,0xffdca0],tex:"rivet",prop:"",
    /* the clock face from the inside, with uptown behind the glass */
    land(g){halo(g,1240,270,430,"#ffe0a0aa");disc(g,1240,270,200,"#ffe9bc");g.strokeStyle="#6a4030";g.lineWidth=16;g.beginPath();g.arc(1240,270,200,0,TAU);g.stroke();g.lineWidth=8;for(let i=0;i<12;i++){const a=i/12*TAU,r=i%3?168:152;g.beginPath();g.moveTo(1240+Math.cos(a)*r,270+Math.sin(a)*r);g.lineTo(1240+Math.cos(a)*184,270+Math.sin(a)*184);g.stroke()}g.lineCap="round";g.lineWidth=12;g.beginPath();g.moveTo(1240,270);g.lineTo(1226,130);g.moveTo(1240,270);g.lineTo(1190,186);g.stroke();disc(g,1240,270,14,"#6a4030")},
    farS(g,H){many(g,6,15,(x,i)=>cog(g,x,H-50-rnd(i)*80,44+rnd(i+2)*34,12))},
    nearS(g,H){many(g,5,44,(x,i)=>cog(g,x,H-14,60+rnd(i)*30,14));g.fillRect(0,H-14,1024,14)}},
  lagos:{sky:["#0d0b2e","#3a1660","#a83a86"],top:"#5fe3ea",face:"#2c2a5e",edge:"#ffffff",thin:"#ff6ac0",far:"#4a2478",near:"#2c1a58",light:[0xf0e4ff,0x3a2468,0xffd0f0],tex:"panel",prop:"sign",
    /* one tower with rings of light, the long bridge, and the lagoon giving it all back */
    land(g){stars(g,40,300,.4);halo(g,1240,330,460,"#ff5ab0aa");const c="#1c1145";poly(g,c,1176,520,1200,190,1240,60,1280,190,1304,520);[[210,46],[262,58],[320,70],[384,82]].forEach(([y,r],i)=>{g.strokeStyle=i%2?"#ff7ac8":"#6af0ff";g.lineWidth=9;g.beginPath();g.ellipse(1240,y,r,r*.22,0,0,TAU);g.stroke()});disc(g,1240,60,9,"#ffffff");
      for(let i=0;i<26;i++){const x=i*80,h=70+rnd(i+3)*190,w=54+rnd(i)*26;if(Math.abs(x-1240)<110)continue;g.fillStyle="#24154f";g.fillRect(x,520-h,w,h);g.fillStyle=["#6af0ff","#ff7ac8","#ffd76a"][i%3];if(rnd(i+8)>.45)g.fillRect(x+w*.4,520-h+16,8,h*.45);for(let k=0;k<4;k++)if(rnd(i*7+k)>.5)g.fillRect(x+8,520-h+30+k*26,10,5)}
      g.strokeStyle="#ffd76a";g.lineWidth=5;g.beginPath();g.moveTo(0,498);g.quadraticCurveTo(600,466,1190,498);g.stroke();for(let i=0;i<60;i++){g.globalAlpha=.3;g.fillStyle=["#6af0ff","#ff7ac8","#ffd76a"][i%3];g.fillRect(rnd(i)*2048,524+rnd(i+40)*60,30+rnd(i+9)*70,4)}g.globalAlpha=1},
    farS(g,H){many(g,11,7,(x,i)=>{const w=40+rnd(i)*44,h=80+rnd(i+3)*130;g.fillRect(x-w/2,H-h,w,h);if(i%3===0)g.fillRect(x-3,H-h-34,6,34)})},
    nearS(g,H){many(g,6,52,(x,i)=>{const w=90+rnd(i)*50,h=44+rnd(i+3)*50;g.fillRect(x-w/2,H-h,w,h);poly(g,g.fillStyle,x-w*.62,H-h,x+w*.62,H-h,x+w*.5,H-h-18,x-w*.5,H-h-18)});g.fillRect(0,H-22,1024,22)}}
};
function cog(g,x,y,r,n){g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.arc(0,0,r*.42,0,TAU,true);g.fill();for(let i=0;i<n;i++){g.rotate(TAU/n);g.fillRect(-r*.13,-r*1.18,r*.26,r*.24)}g.restore()}
function palm(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineCap="round";g.lineWidth=9;g.beginPath();g.moveTo(0,40);g.quadraticCurveTo(2,-20,14,-60);g.stroke();g.lineWidth=10;[[-46,-46],[-34,-84],[4,-100],[44,-92],[72,-66],[62,-36]].forEach(([a,b])=>{g.beginPath();g.moveTo(14,-60);g.quadraticCurveTo(14+(a-14)*.55,Math.min(b,-60)-14,a,b);g.stroke()});g.restore()}
/* what the front of the ground is made of: white with faint grey lines, tinted by the stage. 256 px is 4 metres. */
const TEX={
  panel(g){g.strokeRect(0,0,256,128);g.strokeRect(-128,128,256,128);g.strokeRect(128,128,256,128)},
  brick(g){for(let r=0;r<8;r++)for(let c=-1;c<4;c++)g.strokeRect(c*64+(r%2)*32,r*32,64,32)},
  coral(g){for(let i=0;i<9;i++){g.beginPath();g.arc(20+rnd(i)*216,20+rnd(i+9)*216,8+rnd(i+20)*12,0,TAU);g.stroke()}},
  ice(g){[[0,40,120,110,90,256],[256,30,170,120,210,256]].forEach(p=>{g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.stroke()})},
  stone(g){for(let r=0;r<4;r++)for(let c=-1;c<3;c++)g.strokeRect(c*128+(r%2)*64,r*64,128,64)},
  root(g){for(let i=0;i<4;i++){g.beginPath();g.moveTo(32+i*64,0);g.bezierCurveTo(10+i*64,90,60+i*64,150,32+i*64,256);g.stroke()}},
  tile(g){for(let i=0;i<4;i++){g.strokeRect(i*64,0,64,256);g.strokeRect(0,i*64,256,64)}},
  puff(g){for(let i=0;i<3;i++){g.beginPath();g.arc(50+i*85,60+(i%2)*90,38,Math.PI,TAU);g.stroke()}},
  grid(g){for(let i=0;i<2;i++){g.strokeRect(i*128,0,128,256);g.strokeRect(0,i*128,256,128)}},
  rack(g){for(let i=0;i<6;i++)g.strokeRect(20,i*43+6,216,30)},
  plank(g){for(let r=0;r<6;r++){g.strokeRect(-4,r*43,264,43);g.strokeRect((r*97)%256,r*43,1,43)}},
  swirl(g){[[70,70],[196,180]].forEach(([x,y])=>{g.beginPath();for(let a=0;a<TAU*2.2;a+=.2)g.lineTo(x+Math.cos(a)*a*3.6,y+Math.sin(a)*a*3.6);g.stroke()})},
  rivet(g){g.strokeRect(0,0,256,128);g.strokeRect(0,128,256,128);g.fillStyle="rgba(0,0,0,.13)";for(let r=0;r<2;r++)for(let i=0;i<4;i++){g.beginPath();g.arc(32+i*64,r*128+20,6,0,TAU);g.fill()}}
};
/* one quiet thing now and then behind the path */
const PROP={
  lamp(k,g){k.cube(g,.16,3,.16,"#4b4a78",0,1.5,0);k.put(g,k.G("Sphere",.26,12,8),k.glow("#ffdf9a"),0,3.1,0)},
  tank(k,g){[-.7,.7].forEach(x=>k.cube(g,.14,1.6,.14,"#6b4a4e",x,.8,0));k.put(g,k.G("Cylinder",1,1,1.5,14),"#a8746c",0,2.3,0);k.put(g,k.G("Cone",1.1,.6,14),"#7d5250",0,3.35,0)},
  palm(k,g){k.put(g,k.G("Cylinder",.12,.2,3.4,8),"#a87850",.15,1.7,0,[0,0,-.1]);for(let i=0;i<7;i++){const a=i/7*TAU;k.put(g,k.G("Sphere",.8,8,6),"#4fa86a",.32+Math.cos(a)*.75,3.35-.12,Math.sin(a)*.75,[Math.sin(a)*.4,-a,-.35],[1,.14,.3])}},
  crystal(k,g){[[0,2.4,.42,0],[.55,1.5,.3,-.3],[-.5,1.2,.28,.35]].forEach(([x,h,r,a])=>k.put(g,k.G("Cone",1,1,5),"#a9dcf0",x,h/2,0,[0,.3,a],[r,h,r]))},
  column(k,g){k.put(g,k.G("Cylinder",.45,.55,2.6,10),"#cf9462",0,1.3,0);k.cube(g,1.3,.3,1.3,"#dba571",0,2.7,0)},
  glowcap(k,g){k.put(g,k.G("Cylinder",.14,.24,1.7,8),"#bfe8d0",0,.85,0);k.put(g,k.G("Sphere",.8,14,8,0,TAU,0,Math.PI/2),"#5fcfc0",0,1.6,0,null,[1,.75,1])},
  pot(k,g){k.put(g,k.G("Cylinder",.8,.75,1.1,16),"#9a8a86",0,.55,0);k.put(g,k.G("Cylinder",.85,.85,.12,16),"#b9a8a0",0,1.15,0);k.put(g,k.G("Sphere",.14,8,6),"#6a4a44",0,1.3,0)},
  signal(k,g){k.cube(g,.14,3,.14,"#4a4a72",0,1.5,0);k.cube(g,.6,1,.3,"#33335a",0,3,0);k.put(g,k.G("Sphere",.16,10,8),k.glow("#ffb04a"),0,3.2,.16);k.put(g,k.G("Sphere",.16,10,8),"#5a5a80",0,2.8,.16)},
  weed(k,g){[[-.4,2.2,.15],[0,3,-.08],[.42,1.8,-.2]].forEach(([x,h,a])=>k.put(g,k.G("Sphere",.5,8,8),"#4fa88a",x,h/2,0,[0,0,a],[.36,h,.3]))},
  lolly(k,g){k.cube(g,.12,2.4,.12,"#fff4f4",0,1.2,0);k.put(g,k.G("Cylinder",.8,.8,.2,24),"#f08aa8",0,2.9,0,[Math.PI/2,0,0]);k.put(g,k.G("Torus",.45,.09,8,24),"#fff4f4",0,2.9,.1)},
  sign(k,g){k.cube(g,.14,3.2,.14,"#2a2050",0,1.6,0);k.cube(g,.8,1.7,.12,"#1c1445",.5,2.5,0);[["#ff7ac8",.55],["#6af0ff",0],["#ffd76a",-.55]].forEach(([c,y])=>k.cube(g,.5,.2,.04,k.glow(c),.5,2.5+y,.09))},
  lantern(k,g){k.cube(g,.14,2.6,.14,"#5a4a38",0,1.3,0);k.cube(g,.8,.1,.1,"#5a4a38",.32,2.55,0);k.put(g,k.G("Cylinder",.2,.24,.5,10),k.glow("#ffd88a"),.62,2.15,0)}
};

/* ---------- the bosses. Each is built facing us, feet at 0, and run3d turns, shakes and drops it.
   `k` is run3d's building kit. Hand back tick(b,S,dt) if something on it moves. k.face() makes eyes that can look angry or dizzy. ---------- */
const BOSS={
  /* a crane claw, and the junk pile that works it */
  clamp(k,g,A){
    k.put(g,k.G("Cylinder",1.45,1.2,.8,18),"#d9483f",0,1.65,0);const jaws=[-1,1].map(s=>{const j=k.grp(g,s*.95,1.4,0);k.cube(j,.5,1.3,1.1,"#d9483f",s*.1,-.6,0);k.cube(j,.56,.42,1.16,"#eef0ff",s*.04,-1.18,0);return j});k.face(g,1.72,1.28,.8);
    const cable=k.cube(k.root,.14,1,.14,"#2a2440",0,0,0),h=k.grp(k.root,A.b+2.6,A.y+4,-1);k.cube(h,3.4,2.6,2.6,"#c98c54",0,0,0);k.cube(h,3.7,.5,2.9,"#7a4c30",0,1.3,0);k.cube(k.root,5,9,3,"#5f4a78",A.b+4.4,A.y+.5,-3);
    const f=k.face(h,.35,1.35,1.5),jaw=k.cube(h,2.6,.5,2.4,"#8a5a3a",0,-1.45,.1);h.rotation.y=-.5;
    return (b,S,dt)=>{const m=b.mode,hot=m==="hot",dead=m==="dead",q=Math.min(1,dt*6);cable.position.set(b.cx,(b.cy+A.y+12)/2+1,0);cable.scale.y=Math.max(.1,A.y+10-b.cy);jaws.forEach((j,i)=>{j.rotation.z=(i?1:-1)*(m==="stuck"?.05:.28)});
      h.position.x+=((hot?A.b-2.3:m==="pull"?A.b+.9:A.b+2.6)-h.position.x)*q;h.position.y+=((dead?A.y+.9:hot||m==="pull"?A.y+1.4:A.y+4+Math.sin(S.t*1.6)*.2)-h.position.y)*q;h.rotation.z=dead?.4:Math.sin(S.t*2)*.03;jaw.position.y=m==="pull"?-1.95:-1.45;f(dead?"out":hot?"dizzy":b.q?"mad":"")}},
  feedback(k,g){
    k.cube(g,3.2,3,1.8,"#3a3350",0,1.5,0);k.cube(g,3.4,.24,2,"#e8b04a",0,3.05,0);const c=[[0,.95,.85]].map(([x,y,r])=>{k.put(g,k.G("Cylinder",r+.12,r+.12,.12,24),"#e8b04a",x,y,.9,[Math.PI/2,0,0]);return k.put(g,k.G("Cylinder",r,r*.45,.2,24),"#1b1828",x,y,.95,[Math.PI/2,0,0])});
    k.put(g,k.G("Torus",1.3,.14,8,20,Math.PI),"#ff6a5a",0,3,0);[-1.3,1.3].forEach(x=>k.put(g,k.G("Cylinder",.45,.45,.4,14),"#ff6a5a",x,3,0,[0,0,Math.PI/2]));k.face(g,2.35,.92,1);
    return (b,S)=>{const p=1+Math.max(0,Math.sin(S.t*8))*.12;c[0].scale.set(p,1,p)}},
  conch(k,g){
    k.put(g,k.G("Sphere",1.25,18,12),"#f0967e",0,1.15,-.1,null,[1.2,.85,.95]);for(let i=0;i<5;i++)k.put(g,k.G("Torus",.85-i*.17,.24-i*.03,8,18),i%2?"#ffd9b8":"#f0967e",0,1.75+i*.27,-.2,[Math.PI/2,0,0]);k.put(g,k.G("Sphere",.72,14,10),"#ffc6b8",0,.75,.75,null,[1.3,.85,.7]);
    [["#ff5a8a",-.5],["#ffd23a",0],["#3ac8b0",.5]].forEach(([c,a])=>k.put(g,k.G("Cone",.22,1.3,6),c,Math.sin(-a)*.9,3.1+Math.cos(a)*.3,-.2,[0,0,a]));[-1,1].forEach(s=>k.put(g,k.G("Sphere",.42,10,8),"#e0604a",s*1.45,.45,.7,null,[1.2,.8,.8]));k.face(g,1.35,1.2,.85)},
  frost(k,g){
    k.put(g,k.G("Icosahedron",1.35,1),"#dff3ff",0,1.05,0);k.put(g,k.G("Icosahedron",.95,1),"#f4fbff",0,2.3,.1);k.put(g,k.G("Torus",.82,.17,8,20),"#e0604a",0,1.75,.1,[Math.PI/2,0,0]);k.cube(g,.3,.9,.14,"#e0604a",.5,1.35,1.02,[0,0,.2]);
    const arms=[-1,1].map(s=>{const a=k.grp(g,s*1.25,1.6,.2);k.put(a,k.G("Icosahedron",.5,1),"#c4e6f6",s*.3,-.3,.2);return a});for(let i=0;i<5;i++)k.put(g,k.G("Cone",.16,.6,5),"#8fd0ea",(i-2)*.32,3.15-Math.abs(i-2)*.12,0,[0,0,-(i-2)*.25]);k.face(g,2.4,.95,.9);
    return b=>arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(b.cy>k.A.y+1?1.5:.1)})},
  /* half cat, half crab, all sand */
  claws(k,g){
    k.put(g,k.G("Sphere",1.25,18,12),"#d9935a",0,.95,0,null,[1.2,.8,.95]);k.put(g,k.G("Sphere",.85,16,12),"#eab278",0,1.45,.45);[-1,1].forEach(s=>{k.put(g,k.G("Cone",.34,.6,4),"#c67f4a",s*.5,2.2,.4,[0,.78,-s*.25]);for(let i=0;i<2;i++)k.cube(g,.6,.04,.04,"#7a4630",s*.95,1.25+i*.14,1.05,[0,0,s*(i*.2-.05)])});
    const arms=[-1,1].map(s=>{const a=k.grp(g,s*1.5,.9,.5);k.put(a,k.G("Sphere",.46,12,8),"#c4553c",0,0,0);[-1,1].forEach(q=>k.put(a,k.G("Cone",.22,.75,6),"#c4553c",q*.2,.55,0,[0,0,-q*.25]));return a});k.put(g,k.G("Sphere",.1,8,6),"#7a4630",0,1.35,1.28);k.face(g,1.62,1.2,.8);
    return (b,S)=>arms.forEach((a,i)=>{a.rotation.z=(i?-1:1)*(b.mode==="stuck"?1.2:Math.sin(S.t*5+i)*.2)})},
  macaw(k,g){
    k.put(g,k.G("Sphere",1.1,18,14),"#e8503c",0,1.05,0,null,[.95,1.05,.95]);k.put(g,k.G("Sphere",.72,14,10),"#ffd9a0",0,.85,.55,null,[1,1.1,.75]);[-.32,0,.32].forEach((a,i)=>k.put(g,k.G("Cone",.16,.9,6),["#ffd23a","#3a9ae8","#ffd23a"][i],-a*1.2,2.45,0,[-.2,0,a]));
    const w=[-1,1].map(s=>{const a=k.grp(g,s*.9,1.3,0);k.put(a,k.G("Sphere",1,12,8),"#3a9ae8",s*.8,0,0,null,[1,.2,.55]);k.put(a,k.G("Sphere",.8,12,8),"#ffd23a",s*1.35,-.05,.02,null,[.8,.14,.42]);return a});k.put(g,k.G("Cone",.34,.7,8),"#3a3348",0,1.22,1.2,[2.3,0,0]);k.face(g,1.6,.98,.9);
    return (b,S)=>w.forEach((a,i)=>{const f=b.mode==="stuck"||b.mode==="dead"?-.7:Math.sin(S.t*(b.mode==="dive"?5:9))*.6;a.rotation.z=(i?1:-1)*f})},
  skillet(k,g){
    k.put(g,k.G("Cylinder",1.65,1.35,.75,26),"#3c3a48",0,.75,0);k.put(g,k.G("Torus",1.62,.11,8,28),"#6a6878",0,1.12,0,[Math.PI/2,0,0]);k.cube(g,1.9,.26,.42,"#8a4a34",2.35,1,0,[0,0,.18]);k.put(g,k.G("Sphere",.95,16,8),"#fff8ec",-.1,1.15,0,null,[1.15,.18,1]);k.put(g,k.G("Sphere",.42,14,10),"#ffc83a",-.1,1.32,0,null,[1,.7,1]);
    const f=[0,1,2,3,4].map(i=>k.put(g,k.G("Cone",.3,.7,7),k.glow(i%2?"#ffb03a":"#ff7a3a"),(i-2)*.55,.18,.3));k.face(g,.82,1.52,.95);return (b,S)=>f.forEach((q,i)=>{q.scale.y=.8+Math.sin(S.t*7+i*2)*.25})},
  /* Sunday hat, pearls, and a whole storm for a skirt */
  cyclone(k,g){
    const r=[];for(let i=0;i<6;i++)r.push(k.put(g,k.G("Torus",.35+i*.2,.17,8,22),i%2?"#8fa2dc":"#b9c6f0",0,.2+i*.3,0,[Math.PI/2,0,0]));k.put(g,k.G("Sphere",.78,16,12),"#8a5a44",0,2.35,0);k.put(g,k.G("Cylinder",1.35,1.35,.1,24),"#f0d060",0,2.85,0,[.08,0,0]);k.put(g,k.G("Cylinder",.7,.78,.5,18),"#f0d060",0,3.1,0);k.put(g,k.G("Sphere",.3,10,8),"#e86a9a",.55,3.05,.55);
    for(let i=0;i<7;i++)k.put(g,k.G("Sphere",.1,8,6),"#ffffff",(i-3)*.2,1.72-Math.cos((i-3)*.4)*.12,.75);k.face(g,2.42,.7,.8);return (b,S)=>r.forEach((q,i)=>{const s=b.mode==="stuck"?.03:.13;q.position.x=Math.sin(S.t*6+i*.9)*s;q.position.z=Math.cos(S.t*6+i*.9)*s})},
  /* a knight in chunky blocks who takes a second to load */
  lag(k,g){
    k.cube(g,1.7,1.2,1.1,"#8a94f0",0,1.1,0);[-.45,.45].forEach(x=>k.cube(g,.55,.55,.8,"#5a62c8",x,.28,0));k.cube(g,1.5,1.1,1.2,"#b4bcff",0,2.2,0);k.cube(g,1.16,.5,.1,"#23256a",0,2.22,.62);k.cube(g,.3,.6,1,"#ff6aa8",0,3,-.1);[-1,1].forEach(s=>k.cube(g,.5,.9,.6,"#5a62c8",s*1.15,1.2,.1));
    const s=k.grp(g,1.3,1.2,.6);k.cube(s,.2,1.9,.1,"#e8f8ff",0,1.1,0);k.cube(s,.7,.16,.2,"#ffd23a",0,.2,0);const d=[0,1,2].map(i=>k.cube(g,.2,.2,.06,k.glow("#9ff4ff"),(i-1)*.36,1.15,.6));k.face(g,2.24,.66,.72);return (b,S)=>{d.forEach((q,i)=>{q.visible=Math.floor(S.t*2.5)%4>i});s.rotation.z=b.mode==="stuck"?-1.5:-.2}},
  /* a mainframe with a lion's mane of cables */
  mane(k,g){
    k.cube(g,2.7,1.9,1.5,"#4a5a66",0,.95,0);for(let i=0;i<3;i++)k.cube(g,2.1,.12,.06,k.glow(i===1?"#ffd76a":"#7fd8d0"),0,.4+i*.34,.78);
    const m=[];for(let i=0;i<14;i++){const a=i/14*TAU;m.push(k.put(g,k.G("Cone",.34,1.15,7),i%2?"#e8a03a":"#c9782a",Math.cos(a)*1.35,2.35+Math.sin(a)*1.15,-.15,[0,0,a-Math.PI/2]))}k.put(g,k.G("Cylinder",1.25,1.25,.5,22),"#e8a03a",0,2.35,-.1,[Math.PI/2,0,0]);k.cube(g,1.8,1.4,1,"#2a3640",0,2.35,.2);k.cube(g,1.56,1.14,.06,"#12323a",0,2.35,.72);
    [-1,0,1].forEach(i=>k.put(g,k.G("Cone",.18,.55,4),k.glow("#ffd76a"),i*.4,3.75+(i?-.08:.06),.1));k.cube(g,.7,.09,.05,k.glow("#ffd76a"),0,1.98,.77);k.face(g,2.5,.76,.95);return (b,S)=>m.forEach((q,i)=>{const s=1+Math.sin(S.t*3+i*1.3)*(b.q>1?.16:.07);q.scale.set(1,s,1)})},
  /* the front of a steam engine in a conductor's cap */
  conductor(k,g){
    const R=[Math.PI/2,0,0];k.put(g,k.G("Cylinder",1.25,1.25,1.8,24),"#33365e",0,1.55,-.2,R);k.put(g,k.G("Torus",1.25,.13,8,28),"#e8b04a",0,1.55,.7);k.put(g,k.G("Cylinder",1.12,1.12,.1,24),"#4a4e80",0,1.55,.72,R);
    [-1,0,1].forEach(i=>k.cube(g,.2,.9,.2,"#c0483f",i*.55,.36,1.05,[-.5,0,-i*.2]));k.cube(g,2.4,.24,.5,"#c0483f",0,.72,.75);k.put(g,k.G("Cylinder",.95,.85,.5,20),"#25305e",0,2.95,0);k.put(g,k.G("Cylinder",1.02,1.02,.14,20),"#e8b04a",0,2.72,0);k.cube(g,1.5,.1,.6,"#15182e",0,2.68,.85,[.2,0,0]);
    const w=[-1,1].map(s=>{const q=k.grp(g,s*1.35,.55,.1);k.put(q,k.G("Cylinder",.55,.55,.3,16),"#c0483f",0,0,0,[0,0,Math.PI/2]);k.cube(q,.34,.14,.9,"#e8b04a",0,0,0);return q}),p=[0,1,2].map(()=>k.put(g,k.G("Sphere",.3,10,8),"#eef0ff",0,3.4,-.4));k.cube(g,.9,.12,.08,"#15182e",0,1.02,.8);k.face(g,1.75,.86,1);
    return (b,S)=>{const go=b.mode==="charge"?14:3;w.forEach(q=>{q.rotation.x=S.t*go});p.forEach((q,i)=>{const u=(S.t*.7+i/3)%1;q.position.set(Math.sin(i*2)*.2,3.3+u*1.3,-.4);q.scale.setScalar(.4+u*.9)})}},
  /* a yellow city bus that stood up. Headlights for eyes, wheels for shoulders */
  danfo(k,g){
    k.cube(g,2.7,1.7,1.7,"#ffc61a",0,1.85,0);k.cube(g,2.74,.2,1.74,"#15131e",0,1.5,0);k.cube(g,2.74,.1,1.74,"#15131e",0,1.24,0);k.cube(g,2.3,.72,.08,"#1c2a58",0,2.3,.86);k.cube(g,2.2,.34,1.2,"#ffc61a",0,2.86,-.1);k.cube(g,1.5,.3,.08,"#15131e",0,2.88,.52);[-.45,-.15,.15,.45].forEach((x,i)=>k.cube(g,.18,.14,.05,k.glow(i%2?"#ff7ac8":"#6af0ff"),x,2.88,.57));
    [-.75,.75].forEach(x=>{k.cube(g,.62,1,.8,"#3a3658",x,.5,0);k.cube(g,.8,.3,1.1,"#15131e",x,.15,.1);k.cube(g,.5,.08,.05,k.glow("#6af0ff"),x,.62,.42)});k.cube(g,1.1,.26,.1,"#e8ecff",0,1.36,.88);for(let i=0;i<4;i++)k.cube(g,.06,.26,.03,"#15131e",(i-1.5)*.26,1.36,.94);
    const w=[-1,1].map(s=>{const a=k.grp(g,s*1.62,1.95,0);k.put(a,k.G("Cylinder",.56,.56,.36,18),"#15131e",0,0,0,[0,0,Math.PI/2]);k.put(a,k.G("Cylinder",.3,.3,.4,14),k.glow("#ff7ac8"),0,0,0,[0,0,Math.PI/2]);k.cube(a,.4,1,.5,"#ffc61a",s*.16,-.75,.1);k.cube(a,.5,.4,.6,"#3a3658",s*.16,-1.3,.1);return a});k.face(g,2.3,.95,1);
    return (b,S)=>w.forEach((a,i)=>{a.rotation.x=b.mode==="charge"?S.t*16:b.mode==="stuck"?.2:Math.sin(S.t*3+i*3)*.3})},
  /* an octopus in shades who never hurries */
  ink(k,g){
    k.put(g,k.G("Sphere",1.15,20,14),"#8a5ac8",0,1.95,0,null,[1,1.12,.95]);[[-.5,2.9,.55],[.35,3,.5],[.75,2.4,.65]].forEach(([x,y,z])=>k.put(g,k.G("Sphere",.16,8,6),"#b48ae8",x,y,z,null,[1,1,.5]));
    const a=[];for(let i=0;i<8;i++){const t=(i+.5)/8*Math.PI,q=k.grp(g,Math.cos(t)*.8,1.05,Math.sin(t)*.45);[0,1,2].forEach(j=>k.put(q,k.G("Sphere",.3-j*.05,10,8),i%2?"#8a5ac8":"#7a4ab8",Math.cos(t)*j*.34,-.28-j*.3,Math.sin(t)*j*.2));a.push(q)}
    k.cube(g,.5,.12,.1,"#3a2458",0,1.25,1.02);k.face(g,2.05,.98,1);[-1,1].forEach(s=>k.put(g,k.G("Cylinder",.45,.45,.3,14),"#ffd23a",s*1.18,2.1,0,[0,0,Math.PI/2]));k.put(g,k.G("Torus",1.18,.1,8,24,Math.PI),"#ffd23a",0,2.1,0);
    return (b,S)=>a.forEach((q,i)=>{q.rotation.z=Math.sin(S.t*2.2+i*.8)*(b.mode==="stuck"?.08:.24)})},
  /* a wad of bubble gum, still being chewed */
  gum(k,g){
    k.put(g,k.G("Sphere",1.4,20,14),"#f27aa8",0,1.15,0,null,[1.1,.85,.95]);[[-.9,.45,.5,.55],[.95,.4,.4,.5],[.2,.35,.85,.5]].forEach(([x,y,z,r])=>k.put(g,k.G("Sphere",r,12,8),"#e8609a",x,y,z));k.put(g,k.G("Sphere",.8,14,10),"#ff94ba",-.15,2,.05,null,[1,.7,.9]);
    k.cube(g,1.1,.22,.12,"#8a2c58",0,.88,1.3);[-.3,.05,.36].forEach(x=>k.cube(g,.2,.16,.06,"#ffffff",x,.92,1.37));const p=k.put(g,k.G("Sphere",.6,16,12),k.glow("#ffb8d4"),.35,.9,1.5);k.put(g,k.G("Cone",.3,.6,8),"#5ab8e8",.2,2.75,0,[0,0,-.2]);k.face(g,1.6,1.22,1);
    return (b,S)=>{const u=b.mode==="think"||b.mode==="hop"?.5+.5*Math.sin(S.t*3):.05;p.scale.setScalar(Math.max(.05,u))}},
  /* a ghost with a guitar and good manners */
  boo(k,g){
    k.put(g,k.G("Sphere",1,18,14),"#e4fff0",0,1.75,0,null,[1,1.05,.85]);k.put(g,k.G("Cylinder",.98,1.2,1.2,18),"#e4fff0",0,1.05,0,null,[1,1,.8]);const t=[-2,-1,0,1,2].map(i=>k.put(g,k.G("Cone",.3,.7,8),"#c4f0dc",i*.46,.28,.1,[Math.PI,0,0]));
    k.put(g,k.G("Cylinder",1.05,1.05,.1,22),"#3a3040",0,2.55,0,[.06,0,-.08]);k.put(g,k.G("Cylinder",.6,.66,.5,18),"#3a3040",0,2.82,0,[0,0,-.08]);k.put(g,k.G("Cylinder",.67,.67,.13,18),"#d9504a",0,2.66,0,[0,0,-.08]);
    const q=k.grp(g,.15,1,.95);q.rotation.z=.35;k.put(q,k.G("Cylinder",.44,.44,.2,18),"#d9504a",-.35,0,0,[Math.PI/2,0,0]);k.put(q,k.G("Cylinder",.34,.34,.2,18),"#d9504a",.12,0,0,[Math.PI/2,0,0]);k.put(q,k.G("Cylinder",.14,.14,.02,12),"#2a1c20",-.1,0,.11,[Math.PI/2,0,0]);k.cube(q,1.3,.14,.1,"#6a4a34",.95,0,0);k.cube(q,.32,.24,.1,"#3a2a24",1.65,0,0);
    const h=k.put(g,k.G("Sphere",.22,10,8),"#e4fff0",-.25,.95,1.25);k.face(g,1.88,.82,.95);
    return (b,S)=>{t.forEach((o,i)=>{o.position.y=.28+Math.sin(S.t*4+i)*.08});h.position.y=.95+Math.sin(S.t*(b.mode==="stuck"?2:12))*.13}},
  /* a grandfather clock with somewhere to be */
  tock(k,g){
    k.cube(g,1.7,2.1,1.1,"#8a4f34",0,1.2,0);k.cube(g,2,.3,1.3,"#6a3a28",0,.15,0);k.cube(g,2.1,1.5,1.2,"#9a5c3c",0,2.75,0);k.put(g,k.G("Cone",1.5,.6,4),"#6a3a28",0,3.8,0,[0,Math.PI/4,0]);k.cube(g,1.1,1.3,.08,"#2a1a18",0,1.2,.54);
    k.put(g,k.G("Cylinder",.72,.72,.08,28),"#fff2d0",0,2.75,.62,[Math.PI/2,0,0]);k.put(g,k.G("Torus",.74,.08,8,28),"#ffd76a",0,2.75,.64);const p=k.grp(g,0,1.8,.62);k.cube(p,.08,.85,.05,"#ffd76a",0,-.42,0);k.put(p,k.G("Cylinder",.24,.24,.08,18),k.glow("#ffd76a"),0,-.88,0,[Math.PI/2,0,0]);
    [-.5,-.17,.17,.5].forEach((x,i)=>k.cube(g,.16,.26,.1,"#f4f0ea",x,2.24-Math.abs(x)*.1,.68,[0,0,x*.6]));const m=[-1,1].map(s=>k.cube(g,.5,.1,.06,"#2a1a18",s*.24,2.5,.72,[0,0,s*.2])),a=[-1,1].map(s=>{const q=k.grp(g,s*1.05,1.9,.1);k.cube(q,.24,1,.3,"#6a3a28",s*.12,-.45,0);k.put(q,k.G("Sphere",.26,10,8),"#ffd76a",s*.12,-1,0);return q});k.face(g,2.85,.66,.72);
    return (b,S)=>{const v=b.mode==="stuck"||b.mode==="dead"?0:Math.sin(S.t*3.3);p.rotation.z=v*.42;m.forEach((q,i)=>{q.rotation.z=(i?1:-1)*(.2+v*.05)});a.forEach((q,i)=>{q.rotation.z=(i?1:-1)*(b.mode==="aim"||b.mode==="hop"||b.mode==="slam"?1.6:.2+v*.1)})}}
};
/* Side B is the same place at another hour: day turns to night, and night turns to first light. */
const px=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,k)=>{const q=px(b);return "#"+px(a).map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,"0")).join("")},side={};
function flip(W){
  const n=!!W.day,sky=n?["#0f1638","#28336a","#6a5f94"]:["#4a6cae","#d79aae","#ffd9b4"],to=n?"#2c2f62":"#e8a894",k=n?.74:.6,num=c=>parseInt(c.slice(1),16),hex=v=>"#"+v.toString(16).padStart(6,"0");
  return Object.assign({},W,{sky:W.sky.map((c,i)=>blend(c,sky[i],k)),top:blend(W.top,n?"#9aa4d8":"#ffe6cc",n?.5:.35),face:blend(W.face,to,n?.45:.25),far:blend(W.far,to,n?.6:.55),near:blend(W.near,n?"#22264f":"#c98a94",n?.66:.45),thin:blend(W.thin,n?"#7f86c0":"#e0a890",.35),light:[num(blend(hex(W.light[0]),n?"#cdd6ff":"#fff0e4",.6)),num(blend(hex(W.light[1]),n?"#34386a":"#a87880",.5)),num(blend(hex(W.light[2]),n?"#dfe4ff":"#ffd8b0",.5))],day:n?0:1,
    land(g){if(n)stars(g,90,430,.7);W.land(g);g.fillStyle=n?"rgba(18,22,66,.42)":"rgba(255,176,140,.2)";g.fillRect(0,0,2048,1024)}});
}
return {THEMES,TEX,PROP,BOSS,rnd,get(id){const b=id.replace(/-b$/,""),W=THEMES[b]||THEMES.yard;return b===id?W:side[b]||(side[b]=flip(W))}};
})();
