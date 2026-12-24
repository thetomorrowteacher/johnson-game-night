/* Kwanzaa, December 26 to January 1: one principle a day, and the candle that goes with it. editions.js puts it on; this file knows the days.
     GN_KWANZAA.day(date)          1 to 7, or 0 when it isn't Kwanzaa
     GN_KWANZAA.kinara(n, fresh)   the candle holder as SVG with the first n candles burning; fresh: today's one lights up while you watch
     GN_KWANZAA.open(n, o)         the moment of the day: the question, the candle, the principle. o: {all: one after another to the last candle, closed()}
   Checked on December 24, 2026 against officialkwanzaawebsite.org (greeting, symbols, colors, Day of Meditation), nmaahc.si.edu (the seven principles,
   the Karamu on December 31) and kwanzaadc.org (which color burns on which day):
     - Black in the middle is Umoja and is lit first. The three red ones stand on its left (Kujichagulia, Ujamaa, Kuumba), the three green ones on its right
       (Ujima, Nia, Imani). Every day burns the candle of its own principle, so after the black one red and green take turns. Some families light all
       the red ones first; LIGHT is the place to change that.
     - "Habari gani?" is the question of the day, and the day's principle is the answer.
     - Kwanzaa isn't mixed with other holidays: no hats, no jokes about it, and on New Year's Eve and New Year's Day it keeps a screen of its own. */
(function(){
"use strict";
const DAYS=[
  {name:"Umoja",say:"oo-MOH-jah",en:"Unity",means:"Staying together, as a family, a community, a nation and a people.",ask:"When did this family feel most like one team this year?"},
  {name:"Kujichagulia",say:"koo-jee-chah-goo-LEE-ah",en:"Self-determination",means:"Defining ourselves, naming ourselves, creating for ourselves and speaking for ourselves.",ask:"What's one thing you decided for yourself this year?"},
  {name:"Ujima",say:"oo-JEE-mah",en:"Collective work and responsibility",means:"Building our community together, and making each other's problems ours to solve.",ask:"Whose problem can we help carry this week?"},
  {name:"Ujamaa",say:"oo-jah-MAH",en:"Cooperative economics",means:"Building our own stores and businesses, and profiting from them together.",ask:"Which Black-owned business should we support next?"},
  {name:"Nia",say:"NEE-ah",en:"Purpose",means:"Building up our community, to restore our people to their traditional greatness.",ask:"What do you want to be known for?"},
  {name:"Kuumba",say:"koo-OOM-bah",en:"Creativity",means:"Leaving our community more beautiful than we found it.",ask:"What will you make this year that wasn't there before?",also:"Tonight is the Karamu, the feast."},
  {name:"Imani",say:"ee-MAH-nee",en:"Faith",means:"Believing with all our heart in our people, and in the victory of our struggle.",ask:"Who believed in you this year, and did you tell them?",also:"Today is also the Day of Meditation, a quiet day to look back and ahead."}
];
const day=d=>{const n=(d.getMonth()+1)*100+d.getDate();return n>=1226&&n<=1231?n-1225:n===101?7:0};
/* where today's candle stands: 0 to 6 from left to right, 3 is the black one */
const LIGHT=[3,0,4,1,5,2,6],INK="#15130e";
function kinara(n,fresh){
  const top=[150,128,106,78,106,128,150],col=i=>i<3?["#d3232c","#ff6a5e","#7d0d14"]:i===3?["#26232c","#6a6577","#0b0a0e"]:["#1f9a4b","#62d68a","#0d5a29"];let c="",f="";
  for(let i=0;i<7;i++){const x=54+i*52,y=top[i],[a,b,d]=col(i),k=LIGHT.indexOf(i),on=k<n;
    c+=`<g stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"><path d="M${x} ${y+4}V${y-9}" stroke-linecap="round"/><path d="M${x-12} ${y}h24v112h-24z" fill="${a}"/></g><path d="M${x-7} ${y+6}v98" stroke="${b}" stroke-width="4" stroke-linecap="round"/><path d="M${x+7} ${y+3}v106" stroke="${d}" stroke-width="6"/>`;
    if(on)f+=`<g class="kz-flame${fresh&&k===n-1?" fresh":""}" style="transform-origin:${x}px ${y-6}px"><circle cx="${x}" cy="${y-24}" r="30" fill="#ffb62e" opacity=".2"/><circle cx="${x}" cy="${y-22}" r="19" fill="#ffd23f" opacity=".28"/><path d="M${x} ${y-50}Q${x+15} ${y-26} ${x+9} ${y-14}Q${x} ${y-3} ${x-9} ${y-14}Q${x-15} ${y-26} ${x} ${y-50}Z" fill="#ffb62e" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y-32}Q${x+7} ${y-19} ${x} ${y-10}Q${x-7} ${y-19} ${x} ${y-32}Z" fill="#fff6d0"/></g>`}
  const steps="M28 262V246H80V224H132V202H184V174H236V202H288V224H340V246H392V262L356 306H64Z";
  return `<svg viewBox="0 0 420 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${c}<path d="${steps}" fill="#8a4d20" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M34 251H86M86 229H138M138 207H190M190 179H232M240 207H284M292 229H336M344 251H386" stroke="#d99a55" stroke-width="5"/><path d="M48 276H372M60 291H360" stroke="#5d2f10" stroke-width="4"/><path d="M210 214l18 22-18 22-18-22zM150 238l12 14-12 14-12-14zM270 238l12 14-12 14-12-14z" fill="#e8b36c" stroke="${INK}" stroke-width="3"/><path d="M52 306h316v14H52z" fill="#6b3813" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${f}</svg>`;
}
let card=null;
function open(n,o){
  if(!DAYS[n-1]||card)return false;o=o||{};
  const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},back=document.activeElement;
  card=mk("div","ed-card kz-card");card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label","Kwanzaa, day "+n);
  const bg=mk("img","ed-bg");bg.alt="";bg.src="editions/kwanzaa/cockpit/moment.jpg";
  const crew=mk("div","ed-crew"),kin=mk("figure","kz-kinara");kin.innerHTML=kinara(n-1);const D=()=>DAYS[n-1];
  [["ennis","idle"],["coral","idle"],null,["essence","idle"],["eden","idle"]].forEach((p,i)=>{if(!p)return crew.append(kin);if(!window.GN_AV)return;const f=mk("figure");f.style.setProperty("--i",i);f.append(GN_AV.el(p[0],p[1],"xl full"));crew.append(f)});
  const box=mk("div","ed-box"),eye=mk("p","eyebrow","Kwanzaa, day "+n+" of 7"),h=mk("h2","","Habari gani?"),say=mk("p","ed-say","That's Swahili for “What's the news?” The answer changes every day. Light the candle to see "+(o.all?"the first one.":"today's.")),go=mk("button","btn-big","Light the candle");
  box.setAttribute("aria-live","polite");go.type="button";box.append(eye,h,say,go);card.append(bg,crew,box);let lit=false;
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(back&&back.isConnected&&back!==document.body)back.focus({preventScroll:true});if(o.closed)o.closed()};
  const ask=mk("p","kz-ask");
  const light=()=>{
    if(lit&&!(o.all&&n<7))return close();if(lit)n++;lit=true;const d=D();
    card.classList.add("lit");kin.innerHTML=kinara(n,true);eye.textContent="Day "+n+": "+d.en;h.textContent=d.name;say.textContent="Say “"+d.say+".” "+d.means+(d.also?" "+(o.all?d.also.replace(/^To(night|day) is/,(m,x)=>x==="night"?"This is the night of":"This is"):d.also):"");
    ask.textContent="Talk about it: "+d.ask;say.after(ask);go.textContent=o.all&&n<7?"Light the next one":"Let's play";
    const F=window.GN_FX;if(F&&F.isOn&&F.isOn()&&F.tone)[[196,0],[294,.18],[392,.36],[587,.62]].forEach(([f,t])=>F.tone(f,1.4,{type:"sine",vol:.12,delay:t}));
  };
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();go.focus()}};
  go.onclick=light;document.addEventListener("keydown",key,true);document.body.append(card);setTimeout(()=>{if(card)go.focus({preventScroll:true})},80);return true;
}
const api={DAYS,day,kinara,open,busy:()=>!!card};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.GN_KWANZAA=api;
})();
