/* The cockpit, the rooms and the ship at New Year's and on a birthday. Writes editions/<newyear|birthday>/{cockpit,rooms,avatars/ship}
   node tools/editions/party-art.js [newyear|birthday]     Needs Playwright and Pillow. The rooms and ships are Dot's paintings; everything on top is drawn by party-props.js. */
const fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),R=path.join(__dirname,"..","..");
const {string:bulbs,arc,gift,LIGHTS}=require("./props.js"),{flags,balloon,bunch,cake,foil,ball,burst}=require("./party-props.js");
const GOLD=["#ffd23f","#fff3c4","#33e0ff","#b04bff","#ffb000"],PARTY=["#ff4d8d","#ffd23f","#33e0ff","#3df08a","#b04bff"];
/* the Christmas bulbs in party colors */
const tinted=C=>(...a)=>LIGHTS.reduce((s,c,i)=>s.split(`fill="${c}"`).join(`fill="${C[i]}"`),bulbs(...a).split('stroke="#2fc777"').join('stroke="#8b89a5"')),gold=tinted(GOLD),string=tinted(PARTY);
/* the window's edge, as in cockpit-art.js */
const cub=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const L=[[96,300],[96,150],[250,84],[800,78]],left=[.1,.24,.38,.52,.68,.84,.985].map(t=>cub(L,t)),top=left.concat(left.slice(0,-1).reverse().map(([x,y])=>[1600-x,y]));
const dash=[[150,598],[330,568],[560,552],[800,548],[1040,552],[1270,568],[1450,598]];
const gifts=(x,y,k)=>gift(x,y,64*k,58*k,"#b04bff","#ffd23f")+gift(x+66*k,y+8,58*k,40*k,"#33bfe0","#fff")+gift(x+34*k,y+18,48*k,36*k,"#ff4d8d","#ffd23f");
const E={
 newyear:{
  cockpit:{frame:[1600,900,foil(112,300,46,170,GOLD,5)+foil(1442,300,46,170,GOLD,11)+`<g style="filter:brightness(.55)">${gold(top,12,6,null)}</g>`+flags(dash,12,14,GOLD,5)],"bulbs-a":[1600,900,gold(top,12,6,0)],"bulbs-b":[1600,900,gold(top,12,6,1)],
   tree:[300,480,ball(150,330,92,0)],"burst-a":[300,300,`<g transform="translate(150 150) scale(1.35)">${burst("#ffd23f","#ff8a5c")}</g>`],"burst-b":[300,300,`<g transform="translate(150 150) scale(1.35)">${burst("#33e0ff","#b04bff")}</g>`],"burst-c":[300,300,`<g transform="translate(150 150) scale(1.35)">${burst("#ff6ad5","#fff3c4")}</g>`]},
  rooms:{quarters:flags([[96,214],[215,128],[430,82],[800,66],[1170,82],[1385,128],[1508,214]],34,26,GOLD,6)+ball(800,214,62,70)+bunch(330,396,.95,GOLD)+bunch(1290,396,.95,GOLD),
   deck:flags([[262,140],[520,166],[800,172],[1080,166],[1340,140]],36,24,GOLD,7)+ball(800,262,46,172)+bunch(420,420,.95,GOLD)+bunch(1190,420,.95,GOLD),
   chamber:flags([[70,190],[318,226]],36,24,GOLD,7)+flags([[1290,226],[1530,190]],36,24,GOLD,7)+gold([[430,176],[560,184],[690,180],[800,184],[925,180],[1060,184],[1186,176]],26,8)+ball(800,330,70,0)+bunch(520,500,1,GOLD)+bunch(1080,500,1,GOLD),
   vault:flags([[330,196],[560,232],[760,220]],30,24,GOLD,6)+flags([[850,220],[1050,232],[1290,196]],30,24,GOLD,6)+bunch(560,440,1,GOLD)+bunch(1060,440,1,GOLD)}},
 birthday:{
  cockpit:{frame:[1600,900,`<g style="filter:brightness(.55)">${string(top,12,6,null)}</g>`+flags(dash,12,16,PARTY,5)+bunch(150,250,.62,PARTY)+bunch(1450,250,.62,PARTY)],"bulbs-a":[1600,900,string(top,12,6,0)],"bulbs-b":[1600,900,string(top,12,6,1)],
   tree:[420,480,cake(210,470,400,PARTY)],balloon:[160,300,balloon(80,90,2.6,"#ff4d8d",70)],"balloon-b":[160,300,balloon(80,90,2.6,"#33e0ff",70)],"balloon-c":[160,300,balloon(80,90,2.6,"#ffd23f",70)]},
  rooms:{quarters:flags([[96,214],[215,128],[430,82],[800,66],[1170,82],[1385,128],[1508,214]],34,28,PARTY,6)+bunch(330,390,1,PARTY)+bunch(1290,390,1,PARTY)+cake(482,528,190,PARTY)+gifts(560,540,1),
   deck:flags([[262,140],[520,166],[800,172],[1080,166],[1340,140]],36,26,PARTY,7)+bunch(400,410,1,PARTY)+bunch(1200,410,1,PARTY)+cake(452,560,190,PARTY)+gifts(540,566,.9),
   chamber:flags([[70,190],[318,226]],36,26,PARTY,7)+flags([[1290,226],[1530,190]],36,26,PARTY,7)+string([[430,176],[560,184],[690,180],[800,184],[925,180],[1060,184],[1186,176]],26,8)+cake(800,690,270,PARTY)+gifts(1000,640,.95)+gifts(520,640,.95)+bunch(560,440,1,PARTY)+bunch(1050,440,1,PARTY),
   vault:flags([[330,196],[560,232],[760,220]],30,26,PARTY,6)+flags([[850,220],[1050,232],[1290,196]],30,26,PARTY,6)+cake(610,610,200,PARTY)+gifts(700,616,.9)+bunch(500,430,1,PARTY)+bunch(1090,430,1,PARTY)}}};
/* the same points on the ship's hull as the Christmas lights in ships.js */
const HULL={core:[921,559,[441,165,318,172,172,8,7],26,8],empty:[913,378,[411,116,300,120,170,10,7],20,7],rover:[1000,659,[477,182,318,152,176,4,6],24,8],transport:[1240,592,[617,146,236,166,172,8,6],20,7]};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const draw=async(out,w,h,s,under)=>{fs.mkdirSync(path.dirname(out),{recursive:true});const p=await b.newPage({viewport:{width:w,height:h}}),jpg=out.endsWith(".jpg"),t=jpg?out:path.join(os.tmpdir(),"pa-"+Buffer.from(out).toString("hex").slice(-24)+".png");
    const u=under?`<image href="data:image/${under.endsWith("jpg")?"jpeg":"webp"};base64,${fs.readFileSync(path.join(R,under)).toString("base64")}" width="${w}" height="${h}"/>`:"";
    await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block"><defs><filter id="s" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>${u}${s}</svg>`);
    await p.screenshot(jpg?{path:t,type:"jpeg",quality:84}:{path:t,omitBackground:true});if(!jpg)execFileSync("python3",["-c","import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=86,method=5)",t,out]);await p.close()};
  for(const [id,e] of Object.entries(E)){if(process.argv[2]&&process.argv[2]!==id)continue;const D=path.join(R,"editions",id),C=id==="newyear"?GOLD:PARTY;
    await Promise.all([...Object.entries(e.cockpit).map(([k,[w,h,s]])=>draw(path.join(D,"cockpit",k+".webp"),w,h,s)),...Object.entries(e.rooms).map(([k,s])=>draw(path.join(D,"rooms",k+".jpg"),1600,900,s,"worlds/rooms/"+k+".jpg")),
      ...Object.entries(HULL).map(([k,[w,h,a,d,z]])=>draw(path.join(D,"avatars/ship",k+".webp"),w,h,flags(arc(...a),d,z*2.600,C,3),"avatars/ship/"+k+".webp"))])}
  await b.close()})();
