/* The parts of the Christmas opening film that are not hats: the title ribbon and the garland along the top.
   node tools/editions/film-art.js <folder>   writes ribbon.png, garland.png, lights-a.png, lights-b.png. Needs Playwright. */
const path=require("path"),{INK,LIGHTS}=require("./hat.js");
const out=path.resolve(process.argv[2]||".");
const ribbon=`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M20 34H130V108H20L50 71Z" fill="#8d0716"/><path d="M780 34H670V108H780L750 71Z" fill="#8d0716"/><path d="M130 108L96 92V108Z" fill="#4c030b"/><path d="M670 108L704 92V108Z" fill="#4c030b"/>
  <path d="M96 12Q400 -4 704 12V92Q400 76 96 92Z" fill="url(#r)"/></g><path d="M100 20Q400 4 700 20M100 84Q400 68 700 84" fill="none" stroke="#ffd23f" stroke-width="3"/>
  <text x="400" y="41" class="a">FAMILY GAME NIGHT</text><text x="400" y="69" class="b">CHRISTMAS EDITION</text>`;
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const at=x=>{const t=(x%320)/320;return 10+44*4*t*(1-t)};
let needles="",bulbs=["",""];
for(let x=-10;x<1290;x+=5){const y=at((x+320)%320);for(let k=0;k<5;k++){const a=rnd()*6.283,l=13+rnd()*11;needles+=`<path d="M${x} ${y}l${(Math.cos(a)*l).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}" stroke="${["#0d5a33","#147a45","#1f9e57","#0a4527"][k%4]}"/>`}}
let n=0;for(let x=20;x<1280;x+=40,n++){const y=at(x)+7,c=LIGHTS[n%5];bulbs[n%2]+=`<circle cx="${x}" cy="${y}" r="17" fill="${c}" opacity=".6" filter="url(#g)"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x-2}" cy="${y-2.5}" r="2.4" fill="#fff"/>`}
const back=[...Array(33)].map((_,i)=>`<circle cx="${20+i*40}" cy="${at(20+i*40)+7}" r="7" fill="${LIGHTS[i%5]}" stroke="${INK}" stroke-width="2" style="filter:brightness(.55)"/>`).join("");
const bows=[0,320,640,960,1280].map(x=>`<g transform="translate(${x} 14)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-4 4L-20 46L-6 38L2 50L6 6ZM4 4L22 44L8 38L0 48Z" fill="#a80f1b"/><path d="M0 0C-18 -20 -40 -16 -36 2C-34 18 -14 14 0 4C14 14 34 18 36 2C40 -16 18 -20 0 0Z" fill="#e3202b"/><circle r="8" cy="2" fill="#ffd23f"/></g>`).join("");
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined}),p=await b.newPage({viewport:{width:1280,height:720}});
  const shot=async(f,w,h,v,body)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<style>*{margin:0}text{font:italic 900 31px "Inter Display","Inter","Arial Black",sans-serif;text-anchor:middle;letter-spacing:1px}.a{fill:#ffd84a;stroke:${INK};stroke-width:5;paint-order:stroke}.b{font-size:22px;letter-spacing:6px;fill:#fff}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" width="${w}" height="${h}" style="display:block"><defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a45"/><stop offset=".55" stop-color="#d8161f"/><stop offset="1" stop-color="#a50d19"/></linearGradient><filter id="g" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>${body}</svg>`);await p.screenshot({path:path.join(out,f),omitBackground:true})};
  await shot("ribbon.png",1600,240,"0 -2 800 120",ribbon);
  await shot("garland.png",1280,90,"0 0 1280 90",`<g stroke-width="3" stroke-linecap="round">${needles}</g>${back}${bows}`);
  await shot("lights-a.png",1280,90,"0 0 1280 90",bulbs[0]);await shot("lights-b.png",1280,90,"0 0 1280 90",bulbs[1]);await b.close();
})();
