/* The rooms and the cockpit for Black History Month and Valentine's Day. Writes editions/{bhm,valentine}/{rooms,cockpit}.
   node tools/editions/february-art.js [bhm|valentine]     Needs Playwright and Pillow. The rooms are Dot's paintings; everything on top is drawn here.
   Black History Month turns the ship into a gallery: framed drawings from history.js, one row for each week of the month. */
const fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),R=path.join(__dirname,"..","..");
const {PICS,coin}=require("../../history.js"),I="#15130e",st=w=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* things on a string: each piece of string hangs a little */
const string=(p,gap,draw)=>p.slice(0,-1).map(([a,b],i)=>{const [c,d]=p[i+1],L=Math.hypot(c-a,d-b),sag=L*.09,n=Math.max(1,Math.round(L/gap));return `<path d="M${a} ${b}Q${(a+c)/2} ${(b+d)/2+2*sag} ${c} ${d}" fill="none" ${st(4)}/>`+[...Array(n)].map((_,k)=>{const t=(k+.5)/n;return draw(a+(c-a)*t,b+(d-b)*t+4*sag*t*(1-t),k+i*n)}).join("")}).join("");
const inner=s=>s.replace(/^<svg[^>]*>|<\/svg>$/g,"");
/* small coins with this week's drawings, and pennants in between */
const coins=(p,r,gap,pics)=>string(p,gap,(x,y,k)=>k%2?`<path d="M${x-r*.7} ${y}H${x+r*.7}L${x} ${y+r*1.7}Z" fill="${["#d3452c","#7a3fb0","#2f9a5a"][(k>>1)%3]}" ${st(3)}/>`:`<g transform="translate(${x-r*1.3} ${y-r*.3}) scale(${r*2.6/200})">${inner(coin(pics[(k>>1)%pics.length],0,true))}</g>`);
const heart=(x,y,r,c,w)=>`<path d="M${x} ${y+r}C${x-r*1.9} ${y-r*.2} ${x-r} ${y-r*1.35} ${x} ${y-r*.35}C${x+r} ${y-r*1.35} ${x+r*1.9} ${y-r*.2} ${x} ${y+r}Z" fill="${c}" ${w?st(w):""}/>`;
const hearts=(p,r,gap)=>string(p,gap,(x,y,k)=>`<circle cx="${x}" cy="${y+r*1.1}" r="${r*2.1}" fill="#ff5a8a" opacity=".14"/>`+heart(x,y+r*1.1,r,["#ff4d7d","#ffd0dd","#d3232c"][k%3],3.5)+`<path d="M${x-r*.6} ${y+r*.75}q${r*.1} ${-r*.35} ${r*.4} ${-r*.35}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
const WEEK=[["plane","orbit","shuttle","star","clock","wings"],["bulb","signal","game","globe","jar","soaker"],["mic","camera","dance","harp","page","quill"],["lantern","bus","medal","podium","signs","boat"]],ALL=["shuttle","bulb","mic","lantern"];
/* a picture on an easel: x is its middle, y the floor */
const easel=(x,y,k,pic)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="86" ry="10" fill="#05030f" opacity=".5"/><g ${st(5)}><path d="M-58 0L-14 -250H-2L-44 0ZM58 0L14 -250H2L44 0Z" fill="#7b4119"/><path d="M-78 -84H78V-70H-78Z" fill="#a55f2b"/><path d="M-78 -226H78V-84H-78Z" fill="#f0b431"/><path d="M-66 -214H66V-96H-66Z" fill="#3b2a6b"/></g><g transform="translate(-50 -205)">${PICS[pic]}</g></g>`;
const row=(xs,y,k)=>xs.map((x,i)=>easel(x,y,k,ALL[i])).join("");
const rose=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0V70" fill="none" stroke="#1c6e3c" stroke-width="7"/><circle r="19" fill="#d3232c" ${st(4)}/><path d="M-9 2q9 -16 18 0q-9 13 -18 0M-3 0q4-6 7 1" fill="none" ${st(3)}/></g>`;
const vase=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${rose(-42,-132,-24)}${rose(42,-132,24)}${rose(-18,-160,-9)}${rose(20,-158,10)}${rose(0,-128,0)}<path d="M-34 -84H34L24 -46Q34 -20 22 0H-22Q-34 -20 -24 -46Z" fill="#cfe9ff" ${st(5)}/>${heart(0,-30,12,"#ff4d7d",3)}</g>`;
const table=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="230" ry="18" fill="#05030f" opacity=".5"/><g ${st(6)}><path d="M-190 -140L-200 0H-168L-160 -140ZM190 -140L200 0H168L160 -140Z" fill="#54290f"/><path d="M-216 -178H216L206 -134H-206Z" fill="#7b4119"/></g><path d="M-120 -180H120L104 -112H-104Z" fill="#ff8fae" ${st(5)}/>${heart(-52,-144,13,"#fff3f6",0)}${heart(0,-144,13,"#fff3f6",0)}${heart(52,-144,13,"#fff3f6",0)}${vase(0,-178,1)}<g transform="translate(-150 -178)"><path d="M-44 -46H44V0H-44Z" fill="#fff3d6" ${st(5)}/><path d="M-44 -46L0 -14L44 -46" fill="none" ${st(5)}/>${heart(0,-18,11,"#d3232c",3)}</g><g transform="translate(150 -178)">${heart(0,-34,34,"#d3232c",5)}<path d="M-44 -34Q0 -14 44 -34" fill="none" stroke="#f0b431" stroke-width="7"/></g></g>`;
const E0=[[126,170],[250,112],[520,88],[800,80],[1080,88],[1350,112],[1474,170]],Q=[[215,122],[430,78],[800,62],[1170,78],[1385,122]],K=[[262,134],[520,160],[800,166],[1080,160],[1340,134]],C=[[430,170],[800,178],[1186,170]],V1=[[330,190],[560,226],[760,214]],V2=[[850,214],[1050,226],[1290,190]];
const E={
  bhm:{frames:Object.fromEntries(WEEK.map((w,i)=>["frame-"+(i+1),coins(E0.map(([x,y])=>[x,y-14]),22,74,w)])),moment:coins(K,19,64,ALL),
    rooms:{quarters:coins(Q,19,64,ALL)+easel(330,570,.72,"book")+easel(1235,590,.72,"star"),deck:coins(K,19,64,ALL)+easel(400,600,.72,"clock")+easel(1200,600,.72,"boat"),chamber:coins(C,19,64,ALL)+row([530,710,890,1070],690,.95),vault:coins(V1,18,64,ALL)+coins(V2,18,64,ALL)+row([480,620,760],690,.72)}},
  valentine:{frames:{frame:hearts(E0,13,56)},vase:vase(80,220,1),
    rooms:{quarters:hearts(Q,15,60)+table(560,570,.72),deck:hearts(K,14,60)+table(480,610,.7),chamber:hearts(C,15,60)+table(800,720,1),vault:hearts(V1,14,60)+hearts(V2,14,60)+table(620,650,.72)}}
};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const draw=async(out,w,h,s,under)=>{fs.mkdirSync(path.dirname(out),{recursive:true});const p=await b.newPage({viewport:{width:w,height:h}}),t=under?out:path.join(os.tmpdir(),"feb-"+path.basename(out)+".png"),u=under?`<image href="data:image/jpeg;base64,${fs.readFileSync(path.join(R,under)).toString("base64")}" width="${w}" height="${h}"/>`:"";
    await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${u}${s}</svg>`);
    await p.screenshot(under?{path:t,type:"jpeg",quality:84}:{path:t,omitBackground:true});if(!under)execFileSync("python3",["-c","import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=86,method=5)",t,out]);await p.close()};
  for(const id of process.argv[2]?[process.argv[2]]:Object.keys(E)){const e=E[id],D=path.join(R,"editions",id);
    await Promise.all([...Object.entries(e.frames).map(([k,s])=>draw(path.join(D,"cockpit",k+".webp"),1600,900,s)),...Object.entries(e.rooms).map(([k,s])=>draw(path.join(D,"rooms",k+".jpg"),1600,900,s,"worlds/rooms/"+k+".jpg")),
      ...(e.moment?[draw(path.join(D,"cockpit/moment.jpg"),1600,900,e.moment,"worlds/rooms/deck.jpg")]:[]),...(e.vase?[draw(path.join(D,"cockpit/vase.webp"),160,226,e.vase)]:[])])}
  await b.close()})();
