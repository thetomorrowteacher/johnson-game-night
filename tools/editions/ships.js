/* Lights and a wreath on the Banneker's three shapes: avatars/ship/*.webp -> editions/christmas/avatars/ship/*.webp
   node tools/editions/ships.js     Needs Playwright and Pillow. Points are in each picture's own pixels. */
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process"),R=path.join(__dirname,"..","..");
const {wreath,string,arc}=require("./props.js");
const SHIPS={
  core:[921,559,string(arc(441,165,318,172,172,8,7),26,8)+wreath(368,392,52)],
  empty:[913,378,string(arc(411,116,300,120,170,10,7),20,7)+wreath(344,292,40)],
  rover:[1000,659,string(arc(477,182,318,152,176,4,6),24,8)+wreath(264,376,50)],
  transport:[1240,592,string(arc(617,146,236,166,172,8,6),20,7)+wreath(617,472,44)]};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined}),D=path.join(R,"editions/christmas/avatars/ship");fs.mkdirSync(D,{recursive:true});
  for(const [k,[w,h,s]] of Object.entries(SHIPS)){const p=await b.newPage({viewport:{width:w,height:h}}),u=fs.readFileSync(path.join(R,"avatars/ship",k+".webp")).toString("base64");
    await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block"><defs><filter id="s" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="6"/></filter></defs><image href="data:image/webp;base64,${u}" width="${w}" height="${h}"/>${s}</svg>`);
    const t=path.join(require("os").tmpdir(),"ship-"+k+".png");await p.screenshot({path:t,omitBackground:true});execFileSync("python3",["-c","import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=86,method=5)",t,path.join(D,k+".webp")]);await p.close()}
  await b.close()})();
