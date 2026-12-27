/* Junkanoo: the Bahamian parade of Boxing Day and New Year's Day. It is a visit (editions.js): Kwanzaa and New Year's keep the ship on those days,
   and a button on the home screen flies the crew to Bay Street and back. The family builds a costume there, layer by layer, and then rushes.
     GN_JUNKANOO.costume(n)   the costume as SVG after n steps, 0 to 4
     GN_JUNKANOO.open(o)      the parade morning. o: {closed()}
   Only facts from these pages, checked on December 27, 2026:
     - ich.unesco.org/en/RL/junkanoo-01988: the early 1800s, enslaved Africans and their three-day holiday, the shacks, cardboard and crepe paper, listed in 2023
     - bahamas.gov.bs, Culture, Junkanoo: Boxing Day and New Year's morning, nobody knows the true origin and the name has several stories,
       sponge, leaves and newspaper before crepe paper, goatskin drums, cowbells, whistles and horns
     - folklife-media.si.edu, Festival of American Folklife 1994, "Junkanoo": themes kept secret, seven to twelve months ahead, brass added later, "rushing"
   No real group is named and no real group's costume is copied. The history is told straight, without jokes. */
(function(){
"use strict";
const I="#15130e",st=w=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const COL=["#ff3f7f","#ffd23f","#16c7c0","#ff7a2f","#8d4dff","#5fd34a"];
const at=(r,a)=>[210+r*Math.cos(a),232+r*Math.sin(a)].map(v=>+v.toFixed(1)).join(" ");
/* one row of fringe round the fan: strips side by side, each cut to a point */
const row=(r,len,col,i)=>{const n=Math.round(r*.30),A=-Math.PI-.16,W=(Math.PI+.32)/n;let a="",b="";for(let k=0;k<n;k++){const x=A+k*W,p=`M${at(r-len,x)}L${at(r-3+(k%2)*5,x+W*.1)}L${at(r+6-(k%3)*3,x+W*.5)}L${at(r-3,x+W*.9)}L${at(r-len,x+W)}Z`;if((k+i)%2)a+=p;else b+=p}return `<path d="${a}" fill="${col}" stroke="${I}" stroke-width="1.6"/><path d="${b}" fill="${col}" stroke="${I}" stroke-width="1.6"/><path d="${b}" fill="#fff" opacity=".22"/>`};
const fan=r=>`M${at(r,-Math.PI-.16)}A${r} ${r} 0 1 1 ${at(r,.16)}L210 268Z`;
/* the middle: a flamingo, the national bird, in front of the sunrise */
const bird=c=>`<circle cx="210" cy="222" r="56" fill="${c?"#ffb52e":"#c99657"}" ${st(5)}/>${c?`<path d="M156 236a56 56 0 0 0 108 0z" fill="#1597c4"/><path d="M160 244q12-8 25 0t25 0 25 0 25 0" fill="none" stroke="#bdf3ff" stroke-width="4"/>`:""}<path d="M206 236V268M217 236V268" fill="none" ${st(5)}/><path d="M196 178Q178 184 192 200Q206 212 194 222" fill="none" stroke="${I}" stroke-width="15" stroke-linecap="round"/><path d="M196 178Q178 184 192 200Q206 212 194 222" fill="none" stroke="${c?"#ff6f9f":"#e2b67c"}" stroke-width="8" stroke-linecap="round"/><path d="M186 222Q196 206 220 212L246 220Q232 240 206 238Q188 236 186 222Z" fill="${c?"#ff6f9f":"#e2b67c"}" ${st(4)}/><path d="M204 222Q220 218 234 222" fill="none" stroke="${c?"#ffc2d6":"#f3d8ae"}" stroke-width="4" stroke-linecap="round"/><path d="M196 174Q210 172 212 188Q204 188 199 182Z" fill="${c?"#fff3d6":"#e2b67c"}" ${st(3)}/><circle cx="196" cy="179" r="2" fill="${I}"/>`;
const drum=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-30 -58L-22 0H22L30 -58Z" fill="${c}" ${st(5)}/><path d="M-27 -44L-13 -8L0 -44L13 -8L27 -44" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linejoin="round"/><ellipse cy="-58" rx="30" ry="10" fill="#f6e3bd" ${st(5)}/></g>`;
const bell=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-9 -34Q0 -46 9 -34" fill="none" ${st(5)}/><path d="M-13 -34H13L21 4H-21Z" fill="#cfd6e4" ${st(5)}/><path d="M-8 -28L-12 -2" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cy="9" r="6" fill="#ffd23f" ${st(3)}/></g>`;
function costume(n){
  const bones=`<path d="${fan(150)}" fill="${n?"#c99657":"none"}" stroke="${n?I:"#fff3d6"}" stroke-width="${n?5:4}" ${n?"":'stroke-dasharray="10 9"'} stroke-linejoin="round"/>`+(n===1?[...Array(9)].map((_,i)=>`<path d="M210 232L${at(144,-Math.PI+i*Math.PI/8)}" stroke="#8a5f2c" stroke-width="4"/>`).join("")+`<path d="M92 196A124 124 0 0 1 328 196" fill="none" stroke="#8a5f2c" stroke-width="4"/>`:"");
  const paper=n>1?[[160,26],[140,26],[120,26],[100,26],[80,24]].map(([r,l],i)=>row(r,l,COL[i],i)).join(""):"";
  /* the finishing touches come out for the parade: plumes on top, and mirrors that catch the light */
  const plume=n>3?[...Array(11)].map((_,i)=>{const a=-Math.PI+i*Math.PI/10,d=a*180/Math.PI+90,[x,y]=at(154,a).split(" ");return `<g transform="translate(${x} ${y}) rotate(${d.toFixed(1)})"><path d="M0 8Q-15 -18 0 -46Q15 -18 0 8Z" fill="${COL[(i+3)%6]}" ${st(3.500)}/><path d="M0 4V-34" stroke="#fff" stroke-width="2.500" opacity=".7"/></g>`}).join(""):"";
  const gems=n>3?[...Array(8)].map((_,i)=>{const [x,y]=at(113,-Math.PI+.2+i*(Math.PI-.4)/7).split(" ");return `<g class="jk-gem"><circle cx="${x}" cy="${y}" r="7" fill="#e8fbff" ${st(3)}/><circle cx="${+x-2}" cy="${+y-2}" r="2" fill="#fff"/></g>`}).join(""):"";
  const band=n>2?drum(52,322,"#e0402f")+drum(368,322,"#16a5a0")+bell(116,306,-14)+bell(304,306,14):"";
  return `<svg viewBox="0 0 420 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="jk-suit">${plume}${bones}${paper}${gems}${n?bird(n>1):`<circle cx="210" cy="222" r="56" fill="none" stroke="#fff3d6" stroke-width="4" stroke-dasharray="10 9"/>`}</g>${band}</svg>`;
}
const STEPS=[
  {eye:"Nassau, before sunrise",h:"Junkanoo!",say:"Bay Street is still dark, the crowd is already here, and the groups are lining up in costumes they made themselves. We need a costume, and we need a band.",go:"Start with cardboard"},
  {eye:"In the shack",h:"Nobody peek",say:"Costumes are built in workshops called shacks. The big groups start seven to twelve months ahead, and they keep the theme secret until the day.",go:"Paste the crepe paper"},
  {eye:"Row by row",h:"Now it's a costume",say:"Fringed crepe paper goes on in layers, over cardboard and wire. Before crepe paper, people used cloth, sponges, leaves and newspaper.",go:"Get the band"},
  {eye:"Goatskin drums, cowbells, whistles, horns",h:"Hear that?",say:"In the early 1800s, enslaved Africans in The Bahamas had a three-day holiday, and they used it to bring back the festivals of home. That's what's in this sound.",go:"Onto Bay Street"},
  {eye:"Boxing Day and New Year's morning",h:"Now we rush!",say:"That's the word for it, rushing. Nobody is certain where the name Junkanoo comes from. Everybody knows what to do when the drums start.",ask:"Talk about it: If our family had a group, what would this year's secret theme be?"}
];
/* two bars of the band, made on the spot by the same drums as Rush! */
const PLAY={drum:"1..12.1.1.112.1.",bell:"1.2.1212121.1212",dance:"............1.1.",horn:"........1..11..."};
function band(parts){
  const F=window.GN_FX,B=window.GN_BAND,bus=B&&F&&F.isOn&&F.isOn()&&F.bus&&F.bus();if(!bus)return;const t=bus.ctx.currentTime+.08,b=60/112/2;
  parts.forEach(p=>[...PLAY[p]].forEach((c,i)=>{if(c!==".")B.hit(bus,p,+c-1,t+i*b,p==="drum"?.8:.55,.6,i)}));
}
let card=null;
function open(o){
  if(card)return false;o=o||{};let n=0;
  const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},was=document.activeElement;
  card=mk("div","ed-card td-card jk-card");card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-label","Junkanoo");
  const bg=mk("img","ed-bg"),crew=mk("div","ed-crew"),pic=mk("figure","td-pic"),box=mk("div","ed-box"),cast=[];bg.alt="";bg.src="worlds/plates/rush.webp";
  [["ennis","win"],["coral","win"],null,["essence","win"],["eden","win"]].forEach((p,i)=>{if(!p)return crew.append(pic);if(!window.GN_AV)return;const f=mk("figure"),a=GN_AV.el(p[0],"idle","xl full");f.style.setProperty("--i",i);f.append(a);crew.append(f);cast.push([a,p[1]])});
  box.setAttribute("aria-live","polite");card.append(bg,crew,box);
  const close=()=>{if(!card)return;const c=card;card=null;document.removeEventListener("keydown",key,true);c.classList.add("out");setTimeout(()=>c.remove(),reduce?0:350);if(was&&was.isConnected&&was!==document.body)was.focus({preventScroll:true});if(o.closed)o.closed()};
  /* Rush! is the parade itself. Only a TV can open its room; a phone joins it there */
  const rush=()=>{close();const b=document.querySelector('[data-host="rush"]');if(b)b.click()},tv=()=>document.body.classList.contains("cpit-on");
  const show=()=>{const s=STEPS[n],end=n===4,bs=end?[...(tv()?[["Rush with the band",rush]]:[]),["Look around the ship",close]]:[[s.go,()=>{n++;show()}]];
    pic.innerHTML=costume(n);card.classList.toggle("rush",end);box.textContent="";box.append(mk("p","eyebrow",s.eye),mk("h2","",s.h),mk("p","ed-say",s.say));if(s.ask)box.append(mk("p","kz-ask",s.ask));
    const r=mk("div","td-row");bs.forEach(([t,f],i)=>{const b=mk("button",i?"ed-no":"btn-big",t);b.type="button";b.onclick=f;r.append(b)});box.append(r);setTimeout(()=>{const b=r.querySelector("button");if(b&&card)b.focus({preventScroll:true})},80);
    if(end)cast.forEach(([a,m])=>GN_AV.pose(a,m));
    if(n===3)band(["drum","bell"]);else if(end){band(["drum","bell","horn","dance"]);if(window.GN_FX&&GN_FX.confetti&&!reduce)GN_FX.confetti(120)}else if(n&&window.GN_FX)GN_FX.play("pop")};
  const key=x=>{if(x.metaKey||x.ctrlKey||x.altKey||x.key==="f"||x.key==="F")return;x.stopPropagation();const bs=[...box.querySelectorAll("button")],i=bs.indexOf(document.activeElement);
    if(x.key==="Escape"){x.preventDefault();close()}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(x.key)){x.preventDefault();const back=x.key==="ArrowUp"||x.key==="ArrowLeft"||x.key==="Tab"&&x.shiftKey;bs[(i+(back?-1:1)+bs.length)%bs.length].focus()}};
  show();document.addEventListener("keydown",key,true);document.body.append(card);return true;
}
const api={costume,drum,bell,COL,STEPS,open,busy:()=>!!card};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.GN_JUNKANOO=api;
})();
