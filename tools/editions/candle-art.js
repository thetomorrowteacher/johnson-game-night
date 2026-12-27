/* The birthday keepsake for the Legacy Vault: the candle that wouldn't go out. node tools/editions/candle-art.js, then it is in gear/. */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
const K="#120d1c",svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 224" width="224" height="224"><defs>
<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5a5165"/><stop offset=".45" stop-color="#37303f"/><stop offset="1" stop-color="#201a29"/></linearGradient>
<linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffe08a"/><stop offset=".5" stop-color="#d99a22"/><stop offset="1" stop-color="#8f5a10"/></linearGradient>
<linearGradient id="p" x1="0" x2="1"><stop stop-color="#d68bff"/><stop offset="1" stop-color="#7d2fc4"/></linearGradient>
<linearGradient id="w" x1="0" x2="1"><stop stop-color="#fff4ff"/><stop offset=".45" stop-color="#f3b6e6"/><stop offset="1" stop-color="#a65bb5"/></linearGradient>
<linearGradient id="a" x1="0" x2="1"><stop stop-color="#56f0ff"/><stop offset="1" stop-color="#1787b5"/></linearGradient>
<radialGradient id="f" cx=".5" cy=".72" r=".72"><stop stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd84a"/><stop offset=".75" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e2431c"/></radialGradient>
<radialGradient id="h"><stop stop-color="#ffcf5a" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
<linearGradient id="i" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff2ff"/><stop offset="1" stop-color="#c9a4e8"/></linearGradient><clipPath id="c"><path d="M95 82h34v76H95z"/></clipPath></defs>
<circle cx="112" cy="50" r="50" fill="url(#h)"/>
<g stroke="${K}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round">
<path d="M36 176L46 163H178L188 176L184 203L170 212H54L40 203Z" fill="url(#d)"/>
<path d="M57 172q0-22 24-24h62q24 2 24 24q-9 9-17 0q-8 10-19 0q-9 11-19 0q-10 10-19 0q-9 10-18 0q-9 8-18 0z" fill="url(#i)"/>
<path d="M95 82h34v76q-17 7-34 0z" fill="url(#w)"/>
<g clip-path="url(#c)" stroke="none" fill="url(#a)"><path d="M90 104l44-20v13l-44 20zM90 132l44-20v13l-44 20zM90 160l44-20v13l-44 20z"/></g>
<path d="M95 82h34v76q-17 7-34 0z" fill="none"/>
<path d="M93 88q-3-11 8-11h22q11 0 8 11q-2 8-7 3q-3 13-8 2q-7 6-10-1q-9 6-13-4z" fill="#fff4ff"/>
<path d="M112 78V66" fill="none"/>
<path d="M112 9q4 15 15 25q10 11 5 23q-5 13-20 13t-20-13q-4-10 3-19q3 5 7 5q-3-18 10-34z" fill="url(#f)"/>
<path d="M97 176h30l6 9-6 12H97l-6-12z" fill="url(#g)"/>
<path d="M45 184l28-3-4 13-22 3zM179 184l-28-3 4 13 22 3z" fill="url(#p)"/></g>
<path d="M112 38q9 12 7 20q-2 7-7 7t-7-7q-1-7 7-20z" fill="#fffce8"/>
<rect x="101" y="183" width="22" height="7" rx="2" fill="#35f0ff"/><path d="M101 98v44" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
<path d="M52 168h34M138 168h32" stroke="#83768f" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>
<g fill="#8df6ff"><path d="M56 88l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM170 104l2.500 6.500 6.500 2.500-6.500 2.500-2.500 6.500-2.500-6.500-6.500-2.500 6.500-2.500zM163 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>`;
(async()=>{
  const b=await chromium.launch(),p=await b.newPage();await p.setContent(svg);
  const u=await p.evaluate(async s=>{const i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);await i.decode();const c=document.createElement("canvas");c.width=c.height=224;c.getContext("2d").drawImage(i,0,0,224,224);return c.toDataURL("image/webp",.92)},svg);
  fs.writeFileSync(path.join(__dirname,"../../gear/r-birthday-candle.webp"),Buffer.from(u.split(",")[1],"base64"));await b.close();
})();
