/* What hangs in the cockpit at Christmas: editions/christmas/cockpit/{frame,bulbs-a,bulbs-b,tree,drone}.webp
   node tools/editions/cockpit-art.js     Needs Playwright and Pillow. frame and bulbs lie over the cockpit's own 1600x900 drawing (SHELL in cockpit.js). */
const fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),R=path.join(__dirname,"..","..");
const {wreath,string,garland,bow,gift,tree}=require("./props.js"),{drone}=require("./hat.js");
/* the window's edge: two curves, the same ones as HOLE in cockpit.js */
const cub=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const L=[[96,300],[96,150],[250,84],[800,78]],left=[.1,.24,.38,.52,.68,.84,.985].map(t=>cub(L,t)),top=left.concat(left.slice(0,-1).reverse().map(([x,y])=>[1600-x,y]));
const dash=[[150,598],[330,568],[560,552],[800,548],[1040,552],[1270,568],[1450,598]];
const PICS={
  frame:[1600,900,garland(dash,10,12)+`<g style="filter:brightness(.55)">${string(top,15,6.5)}</g>`+bow(top[0][0],top[0][1],26)+bow(1600-top[0][0],top[0][1],26)+wreath(470,44,27)+wreath(1130,44,27)],
  "bulbs-a":[1600,900,string(top,15,6.5,0)],"bulbs-b":[1600,900,string(top,15,6.5,1)],
  tree:[420,480,tree(200,452,430)+gift(70,470,76,70,"#8d5cff","#fff")+gift(330,472,84,60,"#29bf6c","#ffd23f")+gift(272,476,52,40,"#33bfe0","#e3202b")],
  drone:[400,320,`<g transform="translate(200 160) scale(2.4)">${drone}</g>`]};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined}),D=path.join(R,"editions/christmas/cockpit");
  await Promise.all(Object.entries(PICS).map(async([k,[w,h,s]])=>{const p=await b.newPage({viewport:{width:w,height:h}}),t=path.join(os.tmpdir(),"cp-"+k+".png");
    await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block"><defs><filter id="s" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>${s}</svg>`);
    await p.screenshot({path:t,omitBackground:true});execFileSync("python3",["-c","import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=86,method=5)",t,path.join(D,k+".webp")]);await p.close()}));await b.close()})();
