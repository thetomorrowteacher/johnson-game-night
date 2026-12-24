/* The crew's hats (Christmas, party cone, birthday crown), and the drone that carries presents. One drawing each, in code.
   node tools/editions/hat.js <folder> [hat|party|crown]   writes hat-<who>.png (1000 wide) and drone.png, see through behind.
   The hat's own measure: the brim is 100 wide and its middle is 0,0. hats.py puts it on every picture. Needs Playwright. */
const fs=require("fs"),path=require("path");
const INK="#15130e";
const LIGHTS=["#ff4d4d","#ffd23f","#3df08a","#33e0ff","#ff6ad5"];
const TINT={ennis:"#ffc72e",coral:"#ff8a5c",essence:"#a8ff3e",eden:"#5bc0ff",sahab:"#33e0ff",guest:"#ffd23f"};
function hat(tint){
  /* the fur: a cloud along a curve that wraps the forehead */
  const puffs=[];for(let i=0;i<=10;i++){const t=i/10,x=-46+92*t,y=5.5*Math.sin(Math.PI*t);puffs.push([x,y,i%2?10.6:11.6])}
  const cloud=(d,f,s)=>puffs.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]+d}" fill="${f}" ${s||""}/>`).join("");
  const bulbs=[-37,-24.500,-12,12,24.500,37].map((x,i)=>{const y=5.5*Math.sin(Math.PI*(x+46)/92)+.6,c=LIGHTS[i%5];return `<circle cx="${x}" cy="${y}" r="6.500" fill="${c}" opacity=".45" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="3.500" fill="${c}" stroke="${INK}" stroke-width="1"/><circle cx="${x-1}" cy="${y-1.200}" r="1.200" fill="#fff"/>`}).join("");
  const cap="M-45 2C-50 -26 -36 -55 -6 -62C22 -68 48 -56 58 -34C63 -24 66 -14 66 -4C58 -12 52 -20 42 -24C46 -14 46 -6 45 4Z";
  const tr=`fill="none" stroke="${tint}" stroke-linecap="round" stroke-linejoin="round"`;
  const trace="M-34 -8V-26L-24 -36V-46M-14 -6V-20L-2 -32V-52M10 -6V-18L20 -28L20 -44L32 -50";
  return `<defs><linearGradient id="red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4a45"/><stop offset=".5" stop-color="#d8161f"/><stop offset="1" stop-color="#8d0716"/></linearGradient>
  <radialGradient id="orb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#b9fbff"/><stop offset=".75" stop-color="#2fd4f2"/><stop offset="1" stop-color="#1487b8"/></radialGradient>
  <filter id="soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.200"/></filter><filter id="wide" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="in"><path d="${cap}"/></clipPath></defs>
  <path d="${cap}" fill="url(#red)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <g clip-path="url(#in)"><path d="M70 6C62 -14 52 -26 36 -30C44 -18 44 -6 42 8Z" fill="#5d0410" opacity=".75"/><path d="M-60 10C-30 -12 20 -12 60 10Z" fill="#5d0410" opacity=".5"/>
  <path d="M-38 -24C-34 -44 -18 -56 0 -58" fill="none" stroke="#ff8d84" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <path d="${trace}" ${tr} stroke-width="5" opacity=".35" filter="url(#soft)"/><path d="${trace}" ${tr} stroke-width="1.900"/>
  ${[[-24,-46],[-2,-52],[32,-50]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.600" fill="${tint}" stroke="${INK}" stroke-width=".8"/>`).join("")}</g>
  <path d="M34 -36C42 -34 50 -28 56 -20" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  <circle cx="66" cy="4" r="17" fill="#33e0ff" opacity=".5" filter="url(#wide)"/>
  <circle cx="66" cy="4" r="11.500" fill="url(#orb)" stroke="${INK}" stroke-width="3"/>
  <path d="M66 -3L68 2L73.500 2.300L69.300 5.800L70.700 11L66 8L61.300 11L62.700 5.800L58.500 2.300L64 2Z" fill="#fff" opacity=".95"/>
  <ellipse cx="66" cy="4" rx="17" ry="4.500" transform="rotate(-22 66 4)" fill="none" stroke="${tint}" stroke-width="2"/>
  ${cloud(2.4,INK)}${cloud(0,"#dfe9f5")}<g transform="translate(0 -2.500)">${cloud(-2,"#fff")}</g>
  <path d="M-49 -1Q0 11 49 -1L48.500 5.500Q0 17 -48.500 5.500Z" transform="translate(0 -3.200)" fill="#1b1a26" stroke="${INK}" stroke-width="1.500"/>${bulbs}
  <path d="M-8 1.500L0 -4L8 1.500V8.500L0 14L-8 8.500Z" transform="translate(0 .5)" fill="#22202f" stroke="${INK}" stroke-width="2"/><path d="M0 -.8V11M-5 2.300L5 8M5 2.300L-5 8" transform="translate(0 .2)" stroke="${tint}" stroke-width="1.700" stroke-linecap="round"/>`;
}
/* a party cone in the person's own color, with a ring of light round the top: New Year's and birthdays */
function party(tint){
  const cone="M-40 3Q-22 -34 -3 -72Q0 -76 3 -72Q22 -34 40 3Q0 17 -40 3Z",N=[...Array(13)].map((_,i)=>{const t=i/12,x=-42+84*t,y=3+10*Math.sin(Math.PI*t);return [x,y,i]});
  return `<defs><linearGradient id="cn" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#4a4668"/><stop offset=".45" stop-color="#28243f"/><stop offset="1" stop-color="#100d1f"/></linearGradient><radialGradient id="orb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${tint}"/><stop offset="1" stop-color="${tint}"/></radialGradient>
  <filter id="soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.200"/></filter><filter id="wide" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="in"><path d="${cone}"/></clipPath></defs>
  <path d="${cone}" fill="url(#cn)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <g clip-path="url(#in)"><path d="M-44 -6Q0 12 44 -22V-8Q0 28 -44 8Z" fill="${tint}"/><path d="M-34 -30Q0 -16 34 -46V-35Q0 -4 -34 -18Z" fill="#fff"/><path d="M-24 -52Q0 -42 22 -64V-55Q0 -32 -24 -43Z" fill="${tint}"/>
  <path d="M14 -60Q26 -30 44 8L20 14Q18 -24 4 -72Z" fill="#05030f" opacity=".38"/><path d="M-9 -54Q-20 -30 -30 -8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>
  ${N.map(([x,y,i])=>`<circle cx="${x}" cy="${y}" r="7.600" fill="${INK}"/>`).join("")}${N.map(([x,y,i])=>`<circle cx="${x}" cy="${y}" r="5.600" fill="${i%2?"#ffd23f":"#fff3c4"}"/><circle cx="${x-1.500}" cy="${y-1.800}" r="1.700" fill="#fff"/>`).join("")}
  <circle cx="0" cy="-65" r="10" fill="${tint}" opacity=".6" filter="url(#soft)"/><circle cx="0" cy="-66" r="8.500" fill="url(#orb)" stroke="${INK}" stroke-width="3"/><circle cx="-2.500" cy="-69" r="2.400" fill="#fff"/>
  <ellipse cx="0" cy="-60" rx="19" ry="5" transform="rotate(-12 0 -60)" fill="none" stroke="${INK}" stroke-width="4.500"/><ellipse cx="0" cy="-60" rx="19" ry="5" transform="rotate(-12 0 -60)" fill="none" stroke="#33e0ff" stroke-width="2.200"/>`;
}
/* the crown for the person whose birthday it is */
function crown(tint){
  const back="M-44 0L-36 -34L-20 -14L0 -44L20 -14L36 -34L44 0Z",d="M-48 4L-54 -36L-30 -13L-24 -46L-6 -16L0 -56L6 -16L24 -46L30 -13L54 -36L48 4Q0 22 -48 4Z",tips=[[-54,-38],[-24,-48],[0,-58],[24,-48],[54,-38]];
  return `<defs><linearGradient id="gd" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".4" stop-color="#ffc72e"/><stop offset="1" stop-color="#b86a00"/></linearGradient><filter id="soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.200"/></filter><filter id="wide" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <path d="${back}" fill="#8a4f00" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="url(#gd)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-47 -4Q0 13 47 -4L46 3Q0 20 -46 3Z" fill="#1b1a26" stroke="${INK}" stroke-width="1.500"/><path d="M-44 .5Q0 17 44 .5" fill="none" stroke="${tint}" stroke-width="5" opacity=".6" filter="url(#soft)"/><path d="M-44 0Q0 16.500 44 0" fill="none" stroke="${tint}" stroke-width="2.400"/>
  <path d="M0 -22L9 -9L0 5L-9 -9Z" fill="${tint}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-1 -17L-5.500 -9.500L-1 -6Z" fill="#fff" opacity=".85"/><path d="M-46 -22L-42 -6M-19 -32L-15 -18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>
  ${tips.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="${tint}" opacity=".5" filter="url(#wide)"/><circle cx="${x}" cy="${y}" r="5.500" fill="${tint}" stroke="${INK}" stroke-width="2.500"/><circle cx="${x-1.500}" cy="${y-1.700}" r="1.600" fill="#fff"/>`).join("")}`;
}
const drone=`<defs><radialGradient id="g" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#565468"/><stop offset="1" stop-color="#1b1a26"/></radialGradient><filter id="b" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-52 -34L-20 -24M52 -34L20 -24" stroke-width="9"/><path d="M-52 -34L-20 -24M52 -34L20 -24" stroke="#4a4860" stroke-width="4"/>
  <ellipse cx="-54" cy="-41" rx="25" ry="4" fill="#9ff4ff" opacity=".75"/><ellipse cx="54" cy="-41" rx="25" ry="4" fill="#9ff4ff" opacity=".75"/><rect x="-59" y="-42" width="10" height="12" rx="3" fill="#2b2938"/><rect x="49" y="-42" width="10" height="12" rx="3" fill="#2b2938"/>
  <path d="M-30 -30Q0 -46 30 -30L24 -10H-24Z" fill="url(#g)"/><circle cx="0" cy="-23" r="7" fill="#33e0ff"/></g><circle cx="0" cy="-23" r="10" fill="#33e0ff" opacity=".5" filter="url(#b)"/><circle cx="-2" cy="-25" r="2" fill="#fff"/>
  <circle cx="0" cy="-41" r="5" fill="#ff3b3b" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-41" r="9" fill="#ff3b3b" opacity=".5" filter="url(#b)"/>
  <path d="M-16 -10L-20 8M16 -10L20 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-16 -10L-20 8M16 -10L20 8" stroke="#8b89a5" stroke-width="2"/>
  <g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="-27" y="12" width="54" height="40" rx="3" fill="#1f9e57"/><rect x="-31" y="5" width="62" height="13" rx="3" fill="#29bf6c"/><rect x="-6" y="5" width="12" height="47" fill="#ffd23f"/><path d="M0 5C-20 -10 -24 6 0 5C20 -10 24 6 0 5Z" fill="#ffd23f"/></g><path d="M-22 22V46" stroke="#7df0ac" stroke-width="3" stroke-linecap="round"/>`;
module.exports={hat,party,crown,drone,TINT,INK,LIGHTS};
if(require.main===module)(async()=>{
  const out=path.resolve(process.argv[2]||".");fs.mkdirSync(out,{recursive:true});
  const {chromium}=require("playwright"),b=await chromium.launch({executablePath:process.env.CHROME||undefined}),p=await b.newPage({viewport:{width:1000,height:800}});
  const shot=async(name,box,s)=>{await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="1000" height="800" style="display:block">${s}</svg>`);await p.screenshot({path:path.join(out,name),omitBackground:true})};
  const draw={hat,party,crown}[process.argv[3]||"hat"];
  for(const [k,c] of Object.entries(TINT))await shot("hat-"+k+".png","-70 -80 160 128",draw(c));
  await shot("drone.png","-80 -64 160 128",drone);await b.close();
})();
