/* A moment for the day: one true story, one thing to talk about, and sometimes a promise to pick. For the holidays that are about real people.
     GN_TODAY.has(id)                 does this edition have one?
     GN_TODAY.at(id, date, n)         {key, n, label} for that day; n picks a day by hand
     GN_TODAY.open(id, n, o)          show it. o: {all: one after another, closed()}
     GN_TODAY.promise(id)             what the family promised this year, or ""
   Rules for what is written here: only facts from the sources named beside them, no invented words in a real person's mouth, no jokes about them,
   and no photos or recordings unless somebody has checked who owns them.

   MLK Day, checked on December 24, 2026: kinginstitute.stanford.edu/king-national-holiday (Conyers' bill four days after, asked again every session,
   Coretta Scott King, the signatures, Stevie Wonder, 1983, 1986, New Hampshire) and blogs.loc.gov/law/2023/01/martin-luther-king-jr-and-his-national-day-of-service
   (the third Monday of January, the day of service, "a day on, not a day off"). */
(function(){
"use strict";
const I="#15130e",st=w=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,svg=s=>`<svg viewBox="0 0 420 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
const lines=(x,y,w,n,g)=>[...Array(n)].map((_,i)=>`<path d="M${x} ${y+i*g}h${w-(i%3)*18}" stroke="#8d7a55" stroke-width="5" stroke-linecap="round"/>`).join("");
const PIC={
  bill:svg(`<g ${st(6)}><path d="M96 30H300Q330 30 330 60V270H126V62Q126 30 96 30Q70 32 72 62H126" fill="#fff3d6"/><path d="M126 270Q126 304 156 304H352Q330 300 330 270Z" fill="#e6d3a3"/></g><text x="228" y="112" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="52" fill="${I}">1968</text>${lines(158,146,140,4,24)}<path d="M160 246q18 -22 26 0t26 -4t28 2" fill="none" stroke="#2b56c8" stroke-width="6" stroke-linecap="round"/>`),
  names:svg([3,2,1,0].map(i=>`<g transform="translate(${i*13-20} ${-i*13+34}) rotate(${i*2-3} 210 160)"><path d="M110 40H310V280H110Z" fill="${i?"#ecdcb2":"#fff3d6"}" ${st(6)}/></g>`).join("")+`<g transform="translate(-20 34) rotate(-3 210 160)"><text x="210" y="92" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="34" fill="${I}">6,000,000</text>${[120,150,180,210,240].map((y,i)=>`<path d="M134 ${y}q${12+i*2} -20 22 0t24 -3t20 2t${18+i*3} -2" fill="none" stroke="${["#2b56c8","#15130e","#8d1c5a","#1c6e3c","#2b56c8"][i]}" stroke-width="4.500" stroke-linecap="round"/><path d="M134 ${y+9}H286" stroke="#cbb988" stroke-width="2.500"/>`).join("")}</g>`),
  month:svg(`<g ${st(6)}><path d="M80 60H340V300H80Z" fill="#fff3d6"/><path d="M80 60H340V116H80Z" fill="#5b2a86"/><path d="M130 40V78M290 40V78" fill="none" stroke-width="12"/></g><text x="210" y="101" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="32" fill="#fff">JANUARY</text>${[0,1,2,3].map(r=>[0,1,2,3,4,5,6].map(c=>`<rect x="${96+c*33}" y="${132+r*41}" width="26" height="30" rx="4" fill="${c===1&&r===2?"#f0b431":"#e6d3a3"}" ${c===1&&r===2?st(4):""}/>`).join("")).join("")}<path d="M142 213l-7-7q-6-7 0-11 5-2 7 4 2-6 7-4 6 4 0 11z" transform="translate(0 22)" fill="#d3232c"/>`)
};
const OUR=["Cook for somebody","Clean up a place we love","Give away books and clothes"];
const SETS={
  mlk:{of:"MLK Day weekend",room:"deck",promise:{ask:"It's a day on, not a day off. What will we do for somebody else?",list:OUR,said:"Our day on"},
    /* Saturday, Sunday, Monday */
    n:d=>({6:1,0:2,1:3})[d.getDay()]||1,
    days:[
      {pic:"bill",name:"Four days",text:"In 1968, four days after Dr. Martin Luther King Jr. was killed, Congressman John Conyers asked Congress to make his birthday a national holiday. It didn't pass, so he asked again, every session, for fifteen years.",ask:"What would you keep asking for, even after a no?"},
      {pic:"names",name:"Six million names",text:"Coretta Scott King led the work, and people signed for it: more than six million names. Stevie Wonder wrote a song for it too. If you've ever sung his “Happy Birthday,” you've sung about this day.",ask:"What is worth getting six million people to sign?"},
      {pic:"month",name:"A day on",text:"It became law in 1983 and was first celebrated in 1986. The last state joined in 1999. Now, on the third Monday of January, people all over the country spend the day helping somebody.",ask:"Who helped you this year without being asked?"}]}
};
/* Black History Month: a person a day (history.js) */
const H=window.GN_HISTORY;if(H)SETS.bhm={of:"Black History Month",n:d=>d.getDate(),days:H.P,pic:d=>H.coin(d.pic,d.yr),eye:n=>"February "+n+": "+(n===29?"leap day":H.WEEKS[H.week(n)])};
const S=id=>SETS[id],year=d=>d.getFullYear();
const at=(id,d,n)=>{const s=S(id);if(!s)return null;n=Math.max(1,Math.min(s.days.length,n||s.n(d)));return {n,key:id+"-"+year(d)+"-"+n,label:s.days[n-1].name}};
const save=()=>window.GN_SAVE&&GN_SAVE.get("editions",{})||{},pk=id=>"p-"+id+"-"+year(new Date());
const promise=id=>{const s=S(id),i=save()[pk(id)];return s&&s.promise&&s.promise.list[i-1]||""};
let card=null;
function open(id,n,o){
  const s=S(id);if(!s||!s.days[n-1]||card)return false;o=o||{};
  const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},was=document.activeElement;
  card=mk("div","ed-card td-card td-"+id);card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label",s.of);
  const bg=mk("img","ed-bg"),crew=mk("div","ed-crew"),pic=mk("figure","td-pic"),box=mk("div","ed-box");bg.alt="";bg.src="editions/"+id+"/cockpit/moment.jpg";
  [["ennis","idle"],["coral","idle"],null,["essence","idle"],["eden","idle"]].forEach((p,i)=>{if(!p)return crew.append(pic);if(!window.GN_AV)return;const f=mk("figure");f.style.setProperty("--i",i);f.append(GN_AV.el(p[0],p[1],"xl full"));crew.append(f)});
  box.setAttribute("aria-live","polite");card.append(bg,crew,box);
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(was&&was.isConnected&&was!==document.body)was.focus({preventScroll:true});if(o.closed)o.closed()};
  const put=(eye,h,ps,bs)=>{box.textContent="";box.append(mk("p","eyebrow",eye),mk("h2","",h),...ps.map(([c,t])=>mk("p",c,t)));const row=mk("div","td-row");bs.forEach(([t,f,c])=>{const b=mk("button",c||"btn-big",t);b.type="button";b.onclick=f;row.append(b)});box.append(row);setTimeout(()=>{const b=row.querySelector("button");if(b&&card)b.focus({preventScroll:true})},80)};
  const last=()=>{if(!s.promise||promise(id))return close();put(s.of,s.promise.ask,[],[...s.promise.list.map((t,i)=>[t,()=>{if(window.GN_SAVE)GN_SAVE.patch("editions",x=>{x[pk(id)]=i+1});if(window.GN_FX&&GN_FX.play)GN_FX.play("solve");put(s.promise.said,t,[["ed-say","It's on the board in the cockpit now, where everybody can see it."]],[["Let's play",close]])}]),["Decide later",close,"ed-no"]])};
  const show=()=>{const d=s.days[n-1];pic.innerHTML=s.pic?s.pic(d):PIC[d.pic]||"";put(s.eye?s.eye(n):s.of+", "+n+" of "+s.days.length,d.name,[["ed-say",d.text],["kz-ask","Talk about it: "+d.ask]],[...(o.all&&n<s.days.length?[["Next",()=>{n++;show()}]]:[]),...(o.all&&n<Math.min(s.days.length,8)&&s.days.length<8?[]:[[s.promise&&!promise(id)?"What can we do?":"Let's play",last]])])};
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();const bs=[...box.querySelectorAll("button")],i=bs.indexOf(document.activeElement);
    if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();const back=x.key==="ArrowUp"||x.key==="ArrowLeft"||x.key==="Tab"&&x.shiftKey;bs[(i+(back?-1:1)+bs.length)%bs.length].focus()}};
  show();document.addEventListener("keydown",key,true);document.body.append(card);return true;
}
window.GN_TODAY={has:id=>!!S(id),at,open,promise,busy:()=>!!card,_:{SETS}};
})();
