/* The four rooms of the Banneker, decorated: worlds/rooms/*.jpg -> editions/christmas/rooms/*.jpg
   node tools/editions/rooms.js     Needs Playwright. The rooms are Dot's paintings; everything on top is drawn by props.js. */
const fs=require("fs"),path=require("path"),R=path.join(__dirname,"..","..");
const {wreath,string,garland,gift,tree,stocking}=require("./props.js");
const OWN=["#ffc72e","#ff8a5c","#a8ff3e","#5bc0ff","#33e0ff"];
const gifts=(x,y,k)=>gift(x,y,64*k,58*k,"#29bf6c","#ffd23f")+gift(x+66*k,y+8,58*k,40*k,"#8d5cff","#fff")+gift(x+34*k,y+18,48*k,36*k,"#33bfe0","#e3202b");
const ROOMS={
  quarters:garland([[96,214],[215,128],[430,82],[800,66],[1170,82],[1385,128],[1508,214]],34,17)+wreath(800,232,40)+tree(482,520,330)+gifts(350,528,1)+[0,1,2,3,4].map(i=>stocking(228+i*40,332,.62,OWN[i])).join(""),
  deck:garland([[262,140],[520,166],[800,172],[1080,166],[1340,140]],36,16)+string([[612,196],[706,190],[800,188],[894,190],[998,196]],16,6)+tree(452,540,350)+gifts(316,556,1)+[0,1,2,3,4].map(i=>stocking([575,625,960,1010,1060][i],416,.6,OWN[i])).join(""),
  chamber:string([[430,176],[560,184],[690,180],[800,184],[925,180],[1060,184],[1186,176]],26,8)+garland([[70,190],[200,196],[318,236]],26,14)+garland([[1290,232],[1420,206],[1530,190]],26,14)+tree(800,690,430,1)+gifts(1010,640,.95)+gifts(520,640,.95),
  vault:garland([[330,196],[470,232],[640,226],[760,220]],30,15)+garland([[850,220],[980,226],[1140,232],[1290,196]],30,15)+wreath(800,176,36)+tree(610,600,330)+gifts(690,612,.9)+string([[60,360],[200,344],[340,344]],22,7)};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined}),D=path.join(R,"editions/christmas/rooms");fs.mkdirSync(D,{recursive:true});
  await Promise.all(Object.entries(ROOMS).map(async([k,s])=>{const p=await b.newPage({viewport:{width:1600,height:900}}),u=fs.readFileSync(path.join(R,"worlds/rooms",k+".jpg")).toString("base64");
    await p.setContent(`<style>*{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" style="display:block"><defs><filter id="s" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs><image href="data:image/jpeg;base64,${u}" width="1600" height="900"/>${s}</svg>`);
    await p.screenshot({path:path.join(D,k+".jpg"),type:"jpeg",quality:84});await p.close()}));await b.close()})();
