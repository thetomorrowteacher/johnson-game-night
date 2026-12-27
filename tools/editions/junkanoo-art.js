/* The rooms and the cockpit for Junkanoo. Writes editions/junkanoo/{rooms,cockpit}.
   node tools/editions/junkanoo-art.js     Needs Playwright and Pillow. The rooms are Dot's paintings; the crepe paper, the costume and the drums are drawn here and in junkanoo.js. */
const fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),R=path.join(__dirname,"..",".."),D=path.join(R,"editions","junkanoo");
const {costume,drum,bell,COL}=require("../../junkanoo.js"),I="#15130e",st=w=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* fringed crepe paper along a string: two rows of strips, the back one longer, the color changes every few strips */
const fringe=(p,len,w)=>p.slice(0,-1).map(([a,b],i)=>{const [c,d]=p[i+1],L=Math.hypot(c-a,d-b),sag=L*.07,n=Math.round(L/w),pt=t=>[a+(c-a)*t,b+(d-b)*t+4*sag*t*(1-t)];
  const strips=(l,o)=>[...Array(n)].map((_,k)=>{const [x,y]=pt(k/n),[X,Y]=pt((k+1)/n),e=l*(.86+.14*((k*7)%3));return `<path d="M${x} ${y}L${X} ${Y}L${X-1} ${Y+e*.8}L${(x+X)/2} ${(y+Y)/2+e}L${x+1} ${y+e*.8}Z" fill="${COL[(Math.floor(k/5)+o+i)%6]}" stroke="${I}" stroke-width="1.8" stroke-linejoin="round"/>`}).join("");
  return strips(len,3)+strips(len*.55,0)+`<path d="M${a} ${b}Q${(a+c)/2} ${(b+d)/2+2*sag} ${c} ${d}" fill="none" ${st(5)}/>`}).join("");
const inner=n=>costume(n).replace(/^<svg[^>]*>|<\/svg>$/g,"");
/* the costume on a stand, and drums on the floor: x is the middle, y the floor */
const suit=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="200" ry="14" fill="#05030f" opacity=".5"/><path d="M-6 -60H6V0H-6ZM-54 0Q0 -22 54 0Z" fill="#7b4119" ${st(5)}/><g transform="translate(-210 -330)">${inner(4)}</g></g>`;
const kit=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="100" ry="12" fill="#05030f" opacity=".5"/>${drum(-44,0,"#ff3f7f")}${drum(36,2,"#8d4dff")}${bell(96,-10,12)}</g>`;
const E0=[[126,156],[250,98],[520,74],[800,66],[1080,74],[1350,98],[1474,156]],Q=[[215,122],[430,78],[800,62],[1170,78],[1385,122]],K=[[262,134],[520,160],[800,166],[1080,160],[1340,134]],C=[[430,170],[800,178],[1186,170]],V1=[[330,190],[560,226],[760,214]],V2=[[850,214],[1050,226],[1290,190]];
const ROOMS={quarters:fringe(Q,38,13)+suit(330,590,.72)+kit(1235,610,.8),deck:fringe(K,36,13)+suit(420,640,.74)+kit(1190,620,.8),chamber:fringe(C,40,13)+suit(800,720,1.05)+kit(400,690,.95)+kit(1190,690,.95),vault:fringe(V1,36,13)+fringe(V2,36,13)+suit(620,680,.72)+kit(1000,670,.72)};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const draw=async(out,w,h,s,under)=>{fs.mkdirSync(path.dirname(out),{recursive:true});const p=await b.newPage({viewport:{width:w,height:h}}),t=under?out:path.join(os.tmpdir(),"jk-"+path.basename(out)+".png"),u=under?`<image href="data:image/jpeg;base64,${fs.readFileSync(path.join(R,under)).toString("base64")}" width="${w}" height="${h}"/>`:"";
    await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="display:block">${u}${s}</svg>`);
    await p.screenshot(under?{path:t,type:"jpeg",quality:84}:{path:t,omitBackground:true});if(!under)execFileSync("python3",["-c","import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=86,method=5)",t,out]);await p.close()};
  await Promise.all([draw(path.join(D,"cockpit/frame.webp"),1600,900,fringe(E0,30,12)),draw(path.join(D,"cockpit/suit.webp"),420,330,inner(4)),...Object.entries(ROOMS).map(([k,s])=>draw(path.join(D,"rooms",k+".jpg"),1600,900,s,"worlds/rooms/"+k+".jpg"))]);
  await b.close()})();
