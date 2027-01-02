/* Space Racer (id "racer"): a race through our worlds. The ship drives itself forward; you steer by tilting your phone, and your thumbs have Boost, Slide and Item.
   games/race-sim.js holds the tracks and the rules, games/race3d.js draws them, link.js carries the steering straight from phone to TV.
   Up to four people share the TV as a split screen. With five or more, the TV shows the race like a sports broadcast and each phone becomes that
   racer's own cockpit; anybody whose phone can't do that gets a window on the TV instead. Bigger crews race in heats of eight. */
(function(){
"use strict";
const ID="racer",RC=window.GN_RACE,TR=RC.TRACKS,CUPS=RC.CUPS,ITEMS=RC.ITEMS,UPS=RC.UPS,UK=Object.keys(UPS),IK=Object.keys(ITEMS),GP=[10,8,6,5,4,3,2,1];
const DRONES=["Lil Comet","Auntie Gravity","Big Orbit","DJ Nebula","Unc Eclipse","Cousin Quasar","Pluto Slim"];
let K=null;const X=()=>K.H&&K.H.ext,el=(...a)=>K.el(...a),here=p=>K.phones().some(q=>q.pid===p),nth=n=>n+(["th","st","nd","rd"][n%100>10&&n%100<14?0:n%10]||"th"),clock=s=>Math.floor(s/60)+":"+(s%60).toFixed(1).padStart(4,"0");
/* drones are made up here to fill the grid. A bot is a computer player with a seat in the room: it scores like anybody else, but nobody holds its phone */
const cpu=id=>/^cpu/.test(id),bot=p=>{const q=K.H&&K.H.roster.find(q=>q.pid===p);return !!(q&&q.cpu)};

/* ---------- a picture for every power up ---------- */
const INK='stroke="#15130e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',ART={
  bubble:`<circle cx="24" cy="24" r="18" fill="#8fe8ff" ${INK}/><path d="M14 20a12 12 0 0 1 8-7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  sauce:`<path d="M20 5h8v8l5 7v20a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V20l5-7z" fill="#ff4a3a" ${INK}/><rect x="16" y="24" width="16" height="12" fill="#fff4d0"/><path d="M24 25c4 4 4 9 0 10-4-1-4-6 0-10z" fill="#ff7a1a"/><path d="M19 9h10" ${INK}/>`,
  grits:`<path d="M5 24h38c0 11-8 18-19 18S5 35 5 24z" fill="#2f8fe8" ${INK}/><path d="M7 24c2-9 10-10 13-7 5-6 18-4 21 7z" fill="#fffbe8" ${INK}/><rect x="21" y="13" width="9" height="8" rx="1" fill="#ffd23a" ${INK} transform="rotate(14 25 17)"/>`,
  conch:`<path d="M43 12c-6 18-14 28-32 31-5-6-4-13 2-19C20 16 30 9 43 12z" fill="#ffb8a0" ${INK}/><path d="M33 17c-6 10-11 15-20 18" fill="none" stroke="#ff5a7a" stroke-width="5" stroke-linecap="round"/><path d="M13 24 7 17M21 17l-3-8M30 13l1-7" ${INK}/>`,
  slipper:`<path d="M4 32c0-7 8-7 14-11C24 16 33 12 40 17c6 5 4 16-3 18-10 3-33 6-33-3z" fill="#ff7ad0" ${INK}/><path d="M18 21c5-7 17-12 23-3 2 5-2 11-7 12-7 1-12-3-16-9z" fill="#ffd0ec" ${INK}/><circle cx="30" cy="18" r="5" fill="#fff" ${INK}/>`,
  bass:`<rect x="9" y="4" width="30" height="40" rx="4" fill="#4a4478" ${INK}/><circle cx="24" cy="30" r="10" fill="#c8ccd8" ${INK}/><circle cx="24" cy="30" r="4" fill="#15130e"/><circle cx="24" cy="12" r="4.5" fill="#c8ccd8" ${INK}/><path d="M3 22v14M45 22v14" stroke="#5dffd8" stroke-width="3" stroke-linecap="round"/>`,
  freeze:`<path d="M10 16h28l-4 26a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2z" fill="#fff" ${INK}/><path d="M9 17c0-10 8-13 15-13s15 3 15 13z" fill="#ff5a6a" ${INK}/><path d="M24 23v14M18 26l12 8M30 26l-12 8" stroke="#2f8fe8" stroke-width="3" stroke-linecap="round"/>`,
  fuzz:`<path d="M17 4l7 8 7-8" fill="none" ${INK}/><rect x="4" y="12" width="40" height="30" rx="5" fill="#8a7a9a" ${INK}/><rect x="9" y="17" width="24" height="20" rx="2" fill="#f4f4f4" ${INK}/><path d="M12 22h6M22 22h8M12 27h12M27 27h3M12 32h4M19 32h11" stroke="#15130e" stroke-width="3"/><circle cx="38.5" cy="22" r="2" fill="#15130e"/><circle cx="38.5" cy="30" r="2" fill="#15130e"/>`,
  sticky:`<path d="M13 44V30l-7-8c-2-3 1-6 4-4l6 5V9c0-4 6-4 6 0v10V6c0-4 6-4 6 0v13V9c0-4 6-4 6 0v12-6c0-4 6-4 6 0v15c0 8-4 11-6 14z" fill="#8a5a3a" ${INK}/><path d="M16 13h6M28 12h6" stroke="#7dff8a" stroke-width="4" stroke-linecap="round"/>`,
  small:`<path d="M5 5l11 11M16 7v9H7M43 5 32 16M32 7v9h9M5 43l11-11M16 41v-9H7M43 43 32 32M32 41v-9h9" fill="none" stroke="#15130e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 5l11 11M16 7v9H7M43 5 32 16M32 7v9h9M5 43l11-11M16 41v-9H7M43 43 32 32M32 41v-9h9" fill="none" stroke="#c49aff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="4" fill="#fff" ${INK}/>`,
  gold:`<path d="M9 5c0 17 7 21 15 22 8-1 15-5 15-22" fill="none" stroke="#15130e" stroke-width="9" stroke-linecap="round"/><path d="M9 5c0 17 7 21 15 22 8-1 15-5 15-22" fill="none" stroke="#ffd23a" stroke-width="4.5" stroke-dasharray="4 3"/><path d="M24 22l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#ffd23a" ${INK}/>`,
  sahab:`<path d="M9 20 7 5l11 7h12l11-7-2 15c3 14-5 23-15 23S6 34 9 20z" fill="#fff" ${INK}/><circle cx="17" cy="24" r="3" fill="#2f8fe8" stroke="#15130e" stroke-width="2"/><circle cx="31" cy="24" r="3" fill="#2f8fe8" stroke="#15130e" stroke-width="2"/><path d="M24 30v3M18 35c3 3 9 3 12 0" fill="none" ${INK}/><path d="M22 29h4l-2 3z" fill="#ff7ad0"/>`,
  warp:`<path d="M24 3c10 8 12 20 8 30H16C12 23 14 11 24 3z" fill="#ffd23a" ${INK}/><circle cx="24" cy="18" r="5" fill="#35e6ff" ${INK}/><path d="M15 24 6 34l9 1M33 24l9 10-9 1" fill="#ff5a6a" ${INK}/><path d="M19 36v7M24 36v10M29 36v7" stroke="#ff8a3a" stroke-width="4" stroke-linecap="round"/>`};
Object.assign(ART,{
  engine:`<path d="M12 8h24l4 18H8z" fill="#c8ccd8" ${INK}/><path d="M10 26h28l-3 6H13z" fill="#ffd23a" ${INK}/><path d="M15 33c0 8 6 7 9 13 3-6 9-5 9-13z" fill="#ff7a1a" ${INK}/>`,
  tank:`<rect x="13" y="11" width="22" height="33" rx="8" fill="#ff7ad0" ${INK}/><path d="M19 11V5h10v6" fill="#c8ccd8" ${INK}/><path d="M26 18l-8 12h6l-2 9 9-13h-6z" fill="#fff" ${INK}/>`,
  slide:`<path d="M5 40C9 22 20 9 43 6c-7 9-6 20-10 34z" fill="#5dc8ff" ${INK}/><path d="M15 34c4-9 9-14 18-18M22 36c3-6 5-9 9-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  skids:`<path d="M5 34h30c5 0 8-3 8-8" fill="none" stroke="#15130e" stroke-width="11" stroke-linecap="round"/><path d="M5 34h30c5 0 8-3 8-8" fill="none" stroke="#c8ccd8" stroke-width="5" stroke-linecap="round"/><path d="M14 33V14M28 33V14M8 13h27" ${INK}/><path d="M8 13h27" stroke="#7dff8a" stroke-width="7" stroke-linecap="round"/>`,
  hull:`<path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z" fill="#c8ccd8" ${INK}/><path d="M24 4l17 6v12c0 11-7 18-17 22z" fill="#8a90a8" ${INK}/><circle cx="24" cy="22" r="6" fill="#ffd23a" ${INK}/>`,
  pockets:`<path d="M6 15h36v22a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" fill="#b8793e" ${INK}/><path d="M6 15l5-10h26l5 10-18 12z" fill="#ffd23a" ${INK}/><circle cx="24" cy="25" r="4" fill="#fff" ${INK}/>`});
const icon=k=>{const n=el("i",{class:"sr-ico","aria-hidden":"true"});n.innerHTML=k&&ART[k]?'<svg viewBox="0 0 48 48">'+ART[k]+"</svg>":"";return n};
const setIcon=(n,k)=>{if(n.dataset.k===(k||""))return;n.dataset.k=k||"";n.innerHTML=k&&ART[k]?'<svg viewBox="0 0 48 48">'+ART[k]+"</svg>":""};
/* a course drawn small, for the pickers */
const maps={};function mini(id){if(!maps[id]){const P=RC.track(id).pos,xs=P.map(p=>p[0]),zs=P.map(p=>p[2]),a=Math.min(...xs),b=Math.min(...zs),w=Math.max(...xs)-a,h=Math.max(...zs)-b,k=Math.min(108/w,60/h);maps[id]=P.filter((_,i)=>i%6===0).map((p,i)=>(i?"L":"M")+(6+(108-w*k)/2+(p[0]-a)*k).toFixed(1)+" "+(6+(60-h*k)/2+(p[2]-b)*k).toFixed(1)).join("")+"z"}
  const n=el("i",{class:"sr-mini","aria-hidden":"true"});n.innerHTML='<svg viewBox="0 0 120 72"><path d="'+maps[id]+'"/><path d="'+maps[id]+'"/></svg>';n.style.setProperty("--c",TINT[id]);return n}
const TINT={memphis:"#ff4fd8",rings:"#8fb8ff",cay:"#2ff0d0",moon:"#ffd98a",andros:"#4ac8ff",io:"#ff7a2a",europa:"#c8f0ff",mars:"#ff8a5a",canopy:"#7dff6a",yard:"#a4e85c",console:"#c08aff",mansa:"#ffc62e",static:"#ffffff"},HARD=["","Easy going","Getting tricky","Hold on tight"],
/* what makes a course harder than just its bends */
HAS=id=>{const T=RC.TRACKS[id],l=[T.isle&&"shortcuts",T.patch.some(p=>p[4]==="hole")&&"gaps",T.jet&&T.jet.length&&"blasts"].filter(Boolean);return l.length?" · "+l.join(", "):""};

/* ---------- one racer's dashboard: over their half of the TV, or over their own phone ---------- */
const HITS={cat:"Sahab!",bass:"Bass drop!",grits:"Hot grits!",conch:"Conch shell!",slipper:"Caught that slipper!",freeze:"Freeze cup!",fuzz:"Static!",small:"Fun size!",gold:"Run over!",move:"Watch the road!",jet:"Hot spot!",hole:"Mind the gap!"};
let snow="";function noise(){if(!snow){const c=document.createElement("canvas");c.width=c.height=96;const g=c.getContext("2d"),d=g.createImageData(96,96);for(let i=0;i<9216;i++){const v=90+Math.random()*130;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0);snow="url("+c.toDataURL()+")"}return snow}
function dash(id,name,hearts){
  const place=el("b",{class:"sr-place"}),lap=el("span",{class:"sr-lap"}),fuel=el("u"),big=el("div",{class:"sr-big","aria-live":"polite"}),cat=el("img",{class:"sr-cat",src:GN_EDITION.art("avatars/sahab/win.webp"),alt:"Sahab is on your windshield"}),fuzz=el("div",{class:"sr-fuzz"});
  const one=icon(),two=icon(),cnt=el("b"),nm=el("span"),item=el("div",{class:"sr-item"},el("div",{class:"sr-slot"},one,cnt),el("div",{class:"sr-slot next"},two),nm),stars=el("span",{class:"sr-stars"}),wi=icon(),warn=el("div",{class:"sr-warn"},wi,el("b",{text:"Incoming!"}));fuzz.style.backgroundImage=noise();
  const d=el("div",{class:"sr-dash"},fuzz,cat,el("div",{class:"sr-top"},place,el("div",null,name?el("b",{text:name}):el("b"),hearts?el("span",{class:"sr-hearts",role:"img","aria-label":hearts[0]+" of "+hearts[1]+" chances left"},"\u2665".repeat(hearts[0]),el("i",{text:"\u2665".repeat(Math.max(0,hearts[1]-hearts[0]))})):null,lap,stars)),item,el("i",{class:"sr-fuel"},fuel),warn,big);let bt=0,wt=0,spun=0;
  return {el:d,id,
    set(q,laps){place.textContent=nth(q.place);lap.textContent=q.end?"Done "+clock(q.end):"Lap "+Math.min(laps,Math.max(1,q.lap+1))+" of "+laps;stars.textContent=q.stars?"\u2605 "+q.stars:"";
      const roll=q.item&&q.wind>0;item.hidden=!q.item;item.classList.toggle("roll",!!roll);setIcon(one,roll?IK[spun++%IK.length]:q.item);cnt.textContent=!roll&&q.n>1?q.n:"";nm.textContent=roll?"":q.item?ITEMS[q.item].name:"";setIcon(two,q.next);two.parentNode.hidden=!q.next;
      fuel.style.width=q.fuel*100+"%";fuel.className=q.burn||q.boost>0?"on":q.tier?"t"+q.tier:"";cat.classList.toggle("on",q.cat>0);fuzz.classList.toggle("on",q.fuzz>0);d.classList.toggle("fast",!!(q.burn||q.boost>0||q.warp>0))},
    warn(k){setIcon(wi,k);warn.classList.add("on");clearTimeout(wt);wt=setTimeout(()=>warn.classList.remove("on"),1500)},
    say(t,ms){big.textContent=t;big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(bt);bt=setTimeout(()=>big.classList.remove("in"),ms||900)}};
}
/* the track from above, with a dot for everybody */
function makeMap(){
  const c=document.createElement("canvas");c.className="sr-map";c.width=c.height=260;c.setAttribute("aria-hidden","true");let key="",bg=null,f=null;
  return {el:c,draw(S,info,me){const T=S.T,g=c.getContext("2d");
    if(key!==T.id){key=T.id;const xs=T.pos.map(p=>p[0]),zs=T.pos.map(p=>p[2]),a=Math.min(...xs),b=Math.min(...zs),m=Math.max(Math.max(...xs)-a,Math.max(...zs)-b),k=216/m;f=p=>[22+(p[0]-a)*k+(216-(Math.max(...xs)-a)*k)/2,22+(p[2]-b)*k+(216-(Math.max(...zs)-b)*k)/2];bg=new Path2D();T.pos.forEach((p,i)=>{const q=f(p);i?bg.lineTo(...q):bg.moveTo(...q)});bg.closePath()}
    g.clearRect(0,0,260,260);g.lineJoin="round";g.strokeStyle="rgba(8,3,20,.85)";g.lineWidth=20;g.stroke(bg);g.strokeStyle="#fff";g.lineWidth=9;g.stroke(bg);
    S.rank().slice().reverse().forEach(q=>{const p=f(RC.at(T,q.s,0,0).p);g.beginPath();g.arc(p[0],p[1],q.id===me?14:q.cpu?7:11,0,7);g.fillStyle=info[q.id].color;g.fill();g.lineWidth=4;g.strokeStyle=q.id===me?"#fff":"#15130e";g.stroke()})}};
}

/* ---------- on the TV ---------- */
let S=null,view=null,noView=false,raf=0,last=0,acc=0,simKey="",hudAt=0,postAt=0,snapAt=0,goAt=0,heard={},wire=null,ui=null,panes=[],paneKey="",inf={},fxAt={};
const ALL=Object.values(CUPS).flatMap(c=>c.list);
/* a course you haven't seen in a while */
const SV=()=>window.GN_SAVE,UPG=()=>window.GN_UP&&GN_UP.ready()?GN_UP:null;
function surprise(){const old=(SV()?SV().get(ID,{}):{}).seen||[];const free=ALL.filter(t=>!old.slice(-9).includes(t));return K.shuffle(free.length?free:ALL)[0]}
function seen(list){if(SV())SV().patch(ID,d=>{d.seen=(d.seen||[]).filter(t=>!list.includes(t)).concat(list).slice(-12)})}
/* the family's best lap of each course, and whose it is */
const record=t=>((SV()?SV().get(ID,{}):{}).laps||{})[t];
function laps(R,t){let q=null;R.forEach(r=>{if(!cpu(r.id)&&!bot(r.id)&&r.best&&(!q||r.best<q.best))q=r});if(!q||!SV())return null;const old=record(t);SV().best(ID,t,-Math.round(q.best*100)/100);if(old&&old.s<=q.best)return null;SV().patch(ID,d=>{(d.laps=d.laps||{})[t]={s:Math.round(q.best*100)/100,who:inf[q.id].name}});return {who:inf[q.id].name,s:q.best,old:!!old}}
/* one course is a level, the same one the lobby's Level list picks. "Course" here only adds the cups on top */
const LV="flaudjer:lvpick:"+ID,level=()=>{try{const v=JSON.parse(localStorage.getItem(LV)||'""');return TR[v]?v:""}catch(e){return ""}},trip=()=>!!(K.H&&K.H.tour&&!K.H.tour.done);
const pickOf=t=>TR[t]||CUPS[t]||t==="tour"?t:t==="all"?"cup1":"random",courses=t=>TR[t]?[t]:CUPS[t]?CUPS[t].list:t==="tour"?ALL:[surprise()];
function cfgRows(box,c,set,segRow){
  const cur=level()||pickOf(c.track),again=()=>{box.textContent="";cfgRows(box,K.cfg(ID),set,segRow)},pick=t=>{try{localStorage.setItem(LV,JSON.stringify(TR[t]?t:""))}catch(e){}set("track")(TR[t]?"random":t);again()},name=cur==="random"?"A different course every time.":cur==="tour"?"All thirteen courses. Bring snacks.":CUPS[cur]?CUPS[cur].list.map(t=>TR[t].name).join(", ")+". Most points wins.":TR[cur].where+". "+TR[cur].say+(record(cur)?" Best lap: "+record(cur).who+", "+clock(record(cur).s)+".":"");
  const big=el("div",{class:"seg",role:"group","aria-label":"Race"},...[["random","Surprise us"],...Object.keys(CUPS).map(k=>[k,CUPS[k].name]),["tour","All 13"]].map(([v,t])=>el("button",{type:"button","aria-pressed":String(v===cur),text:t,onclick:()=>pick(v)})));
  const grid=el("div",{class:"sr-courses",role:"group","aria-label":"Pick one course"},...ALL.map(t=>el("button",{type:"button","aria-pressed":String(t===cur||!!CUPS[cur]&&CUPS[cur].list.includes(t)||cur==="tour"),onclick:()=>pick(t)},mini(t),el("b",{text:TR[t].name}),el("small",{text:HARD[TR[t].level]+HAS(t)}))));
  box.append(el("div",{class:"cfg-block"},el("div",{class:"cfg-row"},el("span",{class:"cfg-label",text:"Course"}),big),grid,el("p",{class:"status",style:"margin:0",text:name})));
  box.append(segRow("Laps",[["2","2"],["3","3"],["5","5"]],c.laps,set("laps")),segRow("Steering help",[["chill","A lot"],["regular","A little"]],c.tough,set("tough"),{chill:"The ship helps you round the bends and leans you off the walls.",regular:"You do the driving. It takes the bends faster if you're good."}[c.tough]),
    segRow("How it ends",[["on","Three chances"],["off","The usual way"]],c.chances==="off"?"off":"on",set("chances"),c.chances==="off"?"One race or one cup, then the podium.":"Three each. Finish in the front half of the family and you keep yours. The races keep coming until somebody runs out."),
    segRow("Drones",[["off","Just us"],["on","Fill the grid"]],c.fill,set("fill")),segRow("How good computers drive",[["0","Easy"],["1","Medium"],["2","Hard"]],c.drones,set("drones"),{0:"They're just happy to be here.",1:"They'll make you work for it.",2:"They came to win."}[c.drones]));
}
async function deal(ids){
  const c=K.cfg(ID),order=K.shuffle(ids),r=await K.api({action:"dealCards",code:K.H.code,hostToken:K.H.hostToken,game:ID,cards:Object.fromEntries(K.H.roster.map(p=>[p.pid,{ok:1}]))});
  K.H.round=r.round;stop();const races=[],heats=Math.ceil(order.length/RC.CAP),lv=K.H.level&&TR[K.H.level.id]?K.H.level.id:"",own=pickOf(c.track),what=lv&&(trip()||level()||TR[own]||own==="random")?lv:own,tracks=courses(what);seen(tracks);if(K.H.level&&what!==lv&&tracks.length){const l=window.GN_PLUGINS[ID].levels.find(l=>l.id===tracks[0]);if(l)K.H.level=l}
  tracks.forEach((t,n)=>{const o=order.slice(n*3%order.length).concat(order.slice(0,n*3%order.length));for(let h=0;h<heats;h++){const crew=o.filter((_,i)=>i%heats===h),grid=crew.slice();if(c.fill!=="off")for(let i=0;grid.length<RC.CAP;i++)grid.unshift("cpu"+i);races.push({track:t,crew,grid,heat:heats>1?h+1:0})}});
  const pts={},best={};order.forEach(p=>{pts[p]=0;best[p]=0});K.H.ext={up:{},picks:{},offer:{},order,races,n:0,laps:+c.laps||3,chill:c.tough!=="regular",skill:Math.max(0,Math.min(2,+c.drones||0)),cup:CUPS[what]?CUPS[what].name:what==="tour"?"The Grand Tour":"",even:!GEAR()||GEAR().even(),ready:{},eye:{},pts,best,last:null,many:Math.max(...races.map(q=>q.crew.filter(p=>!bot(p)).length))>4};
  if(GN_LIVES.on(c))Object.assign(K.H.ext,{ch:GN_LIVES.make(order.map(p=>({id:p,name:K.nameOf(p)})),GN_TOUR.full()),fill:c.fill!=="off",sets:1,set:0,place:{}});
  order.forEach(p=>stock(p,1+(UPG()&&!bot(p)?UPG().has(p,"racer-crew"):0)));
  if(!wire&&window.GN_LINK)wire=GN_LINK.host((pid,s)=>K.tell(pid,s),(pid,t)=>input(pid,t));
}
let back=null;
/* Another race on another course: with chances on, they keep coming until somebody runs out. */
function more(x){
  const seenHere=x.races.map(q=>q.track),pool=ALL.filter(t=>!seenHere.includes(t)),t=(pool.length?pool:ALL)[K.rnd((pool.length?pool:ALL).length)],heats=Math.ceil(x.order.length/RC.CAP),n=x.sets++,o=x.order.slice(n*3%x.order.length).concat(x.order.slice(0,n*3%x.order.length));
  for(let h=0;h<heats;h++){const crew=o.filter((_,i)=>i%heats===h),grid=crew.slice();if(x.fill)for(let i=0;grid.length<RC.CAP;i++)grid.unshift("cpu"+i);x.races.push({track:t,crew,grid,heat:heats>1?h+1:0})}
}
/* The garage. Everybody gets one upgrade before the first race and one more after each race they were in, or two if they came in the bottom half.
   The phone offers three. Anything nobody picked gets picked for them when the race starts. */
function deck(p){const x=X(),u=x.up[p]||{};x.offer[p]=x.picks[p]>0?K.shuffle(UK.filter(k=>(u[k]||0)<3)).slice(0,3):[];if(!x.offer[p].length)x.picks[p]=0}
function stock(p,n){const x=X();if(!x.picks)return;x.picks[p]=(x.picks[p]||0)+n;deck(p)}
function bolt(p,k){const x=X();if(!x.picks||!x.picks[p]||!(x.offer[p]||[]).includes(k))return false;const u=x.up[p]||(x.up[p]={});u[k]=(u[k]||0)+1;x.picks[p]--;deck(p);return true}
const picking=()=>{const x=X();return !!x.picks&&x.order.some(p=>x.picks[p]>0&&!bot(p)&&here(p))};
/* the drones get to the garage too, so they keep up */
const crewKit=x=>{const o=Object.assign({},x.up);if(x.up)x.races[x.n].grid.filter(cpu).forEach((p,i)=>{const u=o[p]={};for(let n=0;n<=Math.min(x.n,8);n++){const k=UK[(i*5+n*(i%2?1:5)+K.H.round)%6];u[k]=Math.min(3,(u[k]||0)+1)}});return o};
/* what somebody carries for driving (gear.js) counts in a race for fun. For a cup or on a trip everybody gets the same ship */
const GEAR=()=>window.GN_GEAR&&GN_GEAR.ready()?GN_GEAR:null;
const perks=race=>{const u=UPG(),g=X().even?null:GEAR(),o={};race.crew.forEach(p=>{if(!bot(p))o[p]={fuel:u?u.has(p,"racer-tank"):0,bubble:u?u.has(p,"racer-bubble"):0,gear:g?g.tool(p,"drv"):""}});return o};
const kitOf=(u,all)=>el("span",{class:"sr-kit"},...UK.filter(k=>all||u&&u[k]).map(k=>{const n=u&&u[k]||0,i=el("span",{title:UPS[k].name,"aria-label":UPS[k].name+" "+n},icon(k),el("b",{text:n>1||all?n:""}));return i}));
let bt=0;function tell(){if(bt)return;bt=setTimeout(()=>{bt=0;if(K.H&&K.H.game===ID)K.broadcast()},300)}
function onAct(p){
  const x=X();if(!x||!x.order.includes(p.pid))return;
  if(p.type==="rtc"){if(wire)wire.signal(p.pid,p.s);return}
  if(p.type==="in")return input(p.pid,p.i);
  if(p.type==="eye"){x.eye[p.pid]=p.ok?1:0;return}
  if(p.type==="bolt"&&["gear","between"].includes(K.H.phase)){if(typeof p.k==="string"&&bolt(p.pid,p.k)){K.FX.play("rim");tell();K.renderHost()}return}
  if(p.type==="tv"){if(["gear","between"].includes(K.H.phase)&&resplit(p)){K.FX.play("pop");tell();K.renderHost()}return}
  if(p.type==="gear"&&K.H.phase==="gear"){if(!x.ready[p.pid])K.FX.play("pop");x.ready[p.pid]=1;tell();K.renderHost()}
}
function input(pid,t){
  if(!S||!S.ships[pid]||S.ships[pid].cpu||typeof t!=="string")return;const [a,b,d,i]=t.split("|").map(Number);if(![a,b,d,i].every(Number.isFinite))return;
  if(!heard[pid])S.ships[pid].si=i;heard[pid]=performance.now();S.input(pid,{x:Math.max(-1,Math.min(1,a)),b:b?1:0,d:d?1:0,i});
}
function infos(race){
  const AV=window.GN_AV,guests=AV.LIST.filter(a=>!AV.isFamily(a.id)),kits=crewKit(X()),o={};
  race.grid.forEach((p,i)=>{if(cpu(p)){const a=guests[(i*3+race.track.length)%guests.length];o[p]={name:DRONES[+p.slice(3)],av:a.id,color:a.c,up:kits[p]}}else{const av=AV.norm(K.avOf(p).av,K.nameOf(p));o[p]={name:K.nameOf(p),av,color:AV.color(av),up:kits[p]}}});return o;
}
const begin=()=>{if(X()&&["gear","between"].includes(K.H.phase)){const x=X();if(x.picks)x.order.forEach(p=>{while(x.picks[p]>0&&bolt(p,x.offer[p][0]));});K.setPhase("race")}};
function setup(){
  const x=X(),k=K.H.code+"."+K.H.round+"."+x.n;if(simKey===k&&S)return;simKey=k;heard={};scrollTo(0,0);const race=x.races[x.n];inf=infos(race);
  S=RC.make({track:race.track,order:race.grid,cpu:Object.fromEntries(race.grid.filter(p=>cpu(p)||bot(p)).map(p=>[p,1])),laps:x.laps,chill:x.chill,skill:x.skill,up:crewKit(x),perk:perks(race),seed:K.H.round*7+x.n});if(back){S.load(back);S.wait=S.go?1:0;back=null}goAt=0;acc=0;paneKey="";view.start(S,inf);cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
}
function stop(){cancelAnimationFrame(raf);raf=0;hush();S=null;simKey=""}
const cockpit=p=>X().many&&!!X().eye[p]&&!!wire&&wire.up(p);
/* How the TV is shared when two to four people race. Spot 0 comes first, and it is the large one in "One big". The family's choice is kept for next time */
const SPLIT={grid:"Squares",side:"Side by side",stack:"Stacked",big:"One big"},SPLITS={2:["side","stack","big"],3:["grid","side","stack","big"],4:["grid","side","big"]};
function spots(k,n){
  if(k==="big"&&n>1)return [[0,0,.72,1],...Array.from({length:n-1},(_,i)=>[.72,i/3,.28,1/3])];
  const col=k==="side"?n:k==="stack"?1:n===1?1:n<=4?2:n<=6?3:n<=8?4:3,row=Math.ceil(n/col);return Array.from({length:n},(_,i)=>[i%col/col,Math.floor(i/col)/row,1/col,1/row]);
}
const people=x=>x.races[Math.min(x.n,x.races.length-1)].crew.filter(p=>!bot(p));
/* {k: the split, who: everybody in the order of their spots}, or null when there is nothing to choose */
function split(x){
  const crew=people(x),L=x.many?null:SPLITS[crew.length];if(!L)return null;const t=x.tv||(x.tv={}),k=t.k||((SV()?SV().get(ID,{}):{}).tv||{})[crew.length],at=p=>{const i=(t.who||[]).indexOf(p);return i<0?99:i};
  return {k:L.includes(k)?k:L[0],who:crew.map((p,i)=>[p,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(a=>a[0])};
}
function resplit(d){
  const x=X(),t=x&&split(x);if(!t||!["gear","between","race"].includes(K.H.phase))return false;
  if(SPLITS[t.who.length].includes(d.k)){x.tv.k=d.k;if(SV())SV().patch(ID,q=>{(q.tv=q.tv||{})[t.who.length]=d.k})}
  else if(Array.isArray(d.swap)){const [a,b]=d.swap.map(p=>t.who.indexOf(p));if(a<0||b<0||a===b)return false;[t.who[a],t.who[b]]=[t.who[b],t.who[a]];x.tv.who=t.who}else return false;
  return true;
}
/* the picker, the same on the TV and on the phones: small pictures of each split, then who sits where. Tap two names to trade places */
let grab=null;
function screens(t,nameOf,send){
  const n=t.who.length,box=el("div",{class:"sr-split"}),put=(r,e)=>{e.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;return e};if(!t.who.includes(grab))grab=null;
  const seats=t.who.map((p,i)=>put(spots(t.k,n)[i],el("button",{type:"button","aria-pressed":String(grab===p),onclick:()=>{const a=n===2?t.who[1-i]:grab;if(a&&a!==p){grab=null;return send({swap:[a,p]})}grab=a===p?null:p;seats.forEach((b,j)=>b.setAttribute("aria-pressed",String(t.who[j]===grab)))}},el("span",{text:nameOf(p)}))));
  box.append(el("div",{class:"sr-splits",role:"group","aria-label":"How to share the TV"},...SPLITS[n].map(k=>el("button",{type:"button","aria-pressed":String(k===t.k),onclick:()=>send({k})},el("i",{"aria-hidden":"true"},...spots(k,n).map(r=>put(r,el("u")))),el("b",{text:SPLIT[k]})))),
    el("div",{class:"sr-seats",role:"group","aria-label":"Who goes where"},...seats),el("p",{class:"sub",text:n===2?"Tap a name to trade places.":"Tap two names to trade places."}));
  return box;
}
const hostScreens=again=>{const t=split(X());return t&&screens(t,K.nameOf,d=>{if(resplit(d)){K.FX.play("pop");again()}})};
/* who gets a window on the TV right now */
function layout(){
  const x=X(),crew=x.races[x.n].crew.filter(p=>!bot(p)),big=x.many||!crew.length,t=split(x),need=big?[null,...crew.filter(p=>!cockpit(p))]:t?t.who:crew,k=t?t.k:"grid",key=k+need.join();if(key===paneKey&&ui.wall.childElementCount)return;paneKey=key;ui.wall.textContent="";setTimeout(()=>{if(AUD&&AUD.live())panes.forEach(p=>{if(p.id)AUD.where(p.id,side(p.id))})},0);
  const n=need.length,at=spots(k,n);
  panes=need.map((p,i)=>{const r=at[i],d=p?dash(p,inf[p].name,x.ch?[GN_LIVES.left(x.ch,p),x.ch.max]:null):null,w=el("div",{class:"sr-pane"+(r[0]>0&&r[0]+r[2]>.99?" right":"")+(n>1&&r[2]<.4?" slim":"")+(r[3]<.4?" low":"")},d&&d.el);w.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;ui.wall.append(w);return {id:p,r,d}});
  ui.map.el.className="sr-map"+(t&&k!=="grid"?` ${k} n${n}`:n===3&&!big?" spare":big?" cast":n===1?" solo":"");
  /* if the TV has to show some people's windows as well, the broadcast keeps the first box and the map moves into it */
  const mini=big&&n>1;ui.list.hidden=mini;ui.map.el.style.cssText=mini?`width:9%;left:8px;bottom:auto;top:${at[0][3]*100}%;transform:translateY(calc(-100% - 8px))`:"";
}
const say=(id,t,ms)=>panes.forEach(p=>{if(p.d&&(!id||p.d.id===id))p.d.say(t,ms)}),bigAll=(t,ms)=>{say(null,t,ms);if(ui)ui.big.say(t,ms)};
function loop(now){
  if(!S||!K.H||K.H.game!==ID||K.H.phase!=="race"){raf=0;hush();return}raf=requestAnimationFrame(loop);
  const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden||!ui||!ui.wall.isConnected){hush();return}const busy=K.CINE.playing();
  if(!goAt&&!busy){goAt=now+3200;[3,2,1].forEach((n,i)=>setTimeout(()=>{if(S&&(!S.go||S.wait)){bigAll(String(n),800);snd("three")}},200+i*1000))}
  if(goAt&&(!S.go||S.wait)&&now>=goAt){if(!S.go)S.start();S.wait=0;bigAll("GO!",900);snd("go");rec("racer-boost",{vol:.5,rate:.8})}
  {const q=aud();if(q)q.tick(S,busy)}
  if(!busy&&!S.wait){
    for(const p in heard){const q=S.ships[p],i=q.in;if((i.x||i.b||i.d)&&now-heard[p]>(wire&&wire.up(p)?700:2600))S.input(p,{x:0,b:0,d:0,i:i.i})}
    acc+=dt;while(acc>=1/60){acc-=1/60;S.step(1/60)}events(now);
  }
  if(now-hudAt>140){hudAt=now;layout();panes.forEach(p=>{if(p.d)p.d.set(S.ships[p.id],S.laps,S.order.length)});ui.map.draw(S,inf);board()}
  view.draw(S,dt,panes);
  if(wire&&now-snapAt>48){snapAt=now;const crew=X().races[X().n].crew.filter(p=>!bot(p));let m="";crew.forEach(p=>{if(X().eye[p]&&X().many)wire.post(p,m||(m=JSON.stringify({n:S.snap()})))});
    if(now-postAt>160){postAt=now;crew.forEach(p=>{if(!X().eye[p]||!X().many){const q=S.ships[p];wire.post(p,JSON.stringify({h:[q.place,q.lap,q.item?IK.indexOf(q.item):-1,+q.fuel.toFixed(2),BITS.reduce((n,k,i)=>n|(k&&(k==="burn"?q.burn||q.boost>0:q[k]>0)?1<<i:0),0),+q.end.toFixed(1),q.next?IK.indexOf(q.next):-1,q.n,q.tier,q.stars]}))}})}}
  if(S&&S.done)finish();
}
const rec=(n,o)=>!!(K.FX.rec&&K.FX.rec(n,o));
/* the sound of the race lives in race-sound.js. Up to four people get an engine of their own, on their side of the TV */
let AUD=null;const side=id=>{const i=panes.findIndex(p=>p.id===id);return i<0?0:((panes[i].r[0]+panes[i].r[2]/2)*2-1)*1.1};
function aud(){
  if(!window.GN_RSND)return null;if(!K.FX.isOn()){hush();return null}if(!AUD){const b=K.FX.bus();if(!b)return null;AUD=GN_RSND.make({ctx:b.ctx,out:b.out,rec})}
  if(!AUD.live()&&S){const us=S.order.filter(p=>!S.ships[p].cpu),l=us.length?us:S.order.slice(0,1);AUD.start(S.T.id,l.slice(0,4).map((p,i)=>[p,inf[p].av,panes.some(q=>q.id===p)?side(p):l.length>1?i/(Math.min(4,l.length)-1)-.5:0]))}return AUD;
}
const snd=(k,id,a,n)=>{const q=aud();if(q)q.ev(k,id?side(id):0,a,n)};
function hush(){if(AUD&&AUD.live())AUD.stop()}
const BITS=["burn","spin","","cat","ice","small","gold","wind","fuzz","h"];/* what a phone is told about its ship, one bit each */
/* what is worth a sound when it happens to one of us, and how often it may repeat (ms) */
const LOUD={pad:140,box:140,boost:200,bump:160,wall:170,block:0,drift:250,star:40,tier:0,turbo:0,rocket:0,draft:300,jump:120,land:120,trick:0,steal:0,clack:120,warn:0};
function events(now){
  S.ev.splice(0).forEach(([k,id,a,b])=>{
    const me=id&&S.ships[id]&&!S.ships[id].cpu,s=LOUD[k];if(s!=null&&me&&now-(fxAt[k+id]||0)>s){fxAt[k+id]=now;snd(k,id,k==="warn"?null:a,S.ships[id].stars);if(k==="rocket")rec("racer-boost",{vol:.4,rate:1.2})}
    if(k==="box")view.burst(S,id,["#ffd23a","#fff"],8,6);else if(k==="bump"||k==="wall"){if(k==="bump"||a)view.burst(S,id,["#fff","#ffd23a"],6,6);if(me&&(k==="bump"||a))view.bump(id)}else if(k==="pad")view.burst(S,id,["#5dffd8","#fff"],10,7);else if(k==="star")view.burst(S,id,["#ffd23a","#fff2b0"],6,5);else if(k==="turbo")view.burst(S,id,[["#5dc8ff"],["#ffa03a"],["#ff5ad8"]][a-1].concat("#fff"),6+a*5,6+a);else if(k==="land"&&a)view.burst(S,id,["#7dff8a","#ffd23a","#fff"],14,8);
    if(k==="hit"){view.burst(S,id,["#ff7ad0","#fff","#ffd23a"],22,9);const loud=me||S.ships[b]&&!S.ships[b].cpu;if(loud){snd("hit",id,a);if(["conch","gold","move"].includes(a))rec("racer-crash",{vol:.26,len:1.5})}if(me)say(id,HITS[a]||"Ouch!",1100);if(b&&b!==id&&!S.ships[b].cpu&&!["freeze","fuzz","small"].includes(a))say(b,"Got "+inf[id].name+"!",1100)}
    if(k==="warn"&&me){panes.forEach(p=>{if(p.d&&p.d.id===id)p.d.warn(a)});if(wire)wire.post(id,JSON.stringify({w:a}))}
    if(me&&k==="trick")say(id,["Barrel roll!","Too clean!","Sheesh!"][Math.floor(now/90)%3],800);if(me&&k==="rocket")say(id,"Rocket start!",1100);if(me&&k==="draft")say(id,"Slingshot!",900);if(me&&k==="turbo"&&a===3)say(id,"Super slide!",900);
    if(k==="steal"){if(me)say(id,"Took the "+ITEMS[a].name+"!",1100);if(b&&!S.ships[b].cpu)say(b,"Sticky Fingers got you!",1100)}
    if(k==="block"&&me)say(id,"Blocked!",800);
    if(k==="use"&&me){snd("use",id,a);if(a==="warp")rec("rocket-whoosh",{vol:.4});if(a==="warp"||a==="gold"){say(id,a==="warp"?"Warp!":"Drip!",900)}else if(a==="freeze"||a==="fuzz"||a==="small")say(id,{freeze:"Freeze cups for everybody!",fuzz:"Fuzzed them up!",small:"Shrunk them!"}[a],1100)}
    if(k==="lap"&&me){snd("lap",id,a===S.laps);say(id,a===S.laps?"Last lap!":"Lap "+a,1200);if(a===S.laps&&!S.lastLap){S.lastLap=1;K.cue("danger","buzzer");K.Music.sync()}}
    if(k==="finish"){if(me){say(id,nth(a)+"!",3000);snd("finish",id,a);if(a===1){K.FX.confetti(120)}}if(a===1&&ui&&X().many)ui.big.say(inf[id].name+" takes it!",2600)}
  });
}
function board(){if(!ui||!ui.list)return;const t=S.rank().map(q=>q.id).join();if(t===ui.key)return;ui.key=t;ui.list.textContent="";S.rank().slice(0,8).forEach((q,i)=>{const li=el("li",{class:cpu(q.id)?"":"us"},el("b",{text:i+1}),el("i"),el("span",{text:inf[q.id].name}));li.style.setProperty("--c",inf[q.id].color);ui.list.append(li)})}
/* one race is over: points by place, then the next race or the podium */
function finish(){
  const x=X();if(!x||K.H.phase!=="race")return;const R=S?S.rank():[],race=x.races[x.n];
  x.last=R.map((q,i)=>({id:q.id,name:inf[q.id].name,av:inf[q.id].av,end:q.end,pts:GP[i]||0}));x.fast=laps(R,race.track);if(SV()&&K.H.level&&race.track!==K.H.level.id&&!race.heat)SV().played(ID,race.track,true);x.lastTrack=race.track;x.lastHeat=race.heat;
  R.forEach((q,i)=>{if(x.pts[q.id]!=null){x.pts[q.id]+=GP[i]||0;if(q.end&&(!x.best[q.id]||q.end<x.best[q.id]))x.best[q.id]=q.end}});cancelAnimationFrame(raf);raf=0;hush();x.n++;
  if(x.ch){
    const fam=R.filter(q=>race.crew.includes(q.id)),place={};fam.forEach((q,i)=>place[q.id]=-i);GN_LIVES.half(place).forEach(p=>x.place[p]=1);
    /* racing alone: the drones are the competition */
    if(x.order.length<2&&R.length>1&&fam[0]&&R.indexOf(fam[0])>=Math.ceil(R.length/2))x.place[fam[0].id]=1;x.ch.last=[];
    /* everybody has raced this course: take the chances */
    if(x.n>=x.races.length||x.races[x.n].track!==race.track){GN_LIVES.lose(x.ch,Object.keys(x.place));x.place={};if(GN_LIVES.out(x.ch).length)x.races.length=x.n;else if(x.n>=x.races.length&&x.sets<6)more(x)}
  }
  if(x.n<x.races.length){R.forEach((q,i)=>{if(x.pts[q.id]!=null)stock(q.id,i>=R.length/2?2:1)});return K.setPhase("between")}
  const rp={},rk=rank(x);let pl=0;rk.forEach((p,i)=>{if(!i||x.pts[p]!==x.pts[rk[i-1]]||GN_LIVES.left(x.ch,p)!==GN_LIVES.left(x.ch,rk[i-1]))pl=i;rp[p]=[5,3,2][pl]||1});K.addScores(rp);K.H.reveal={rp};K.setPhase("result");K.FX.confetti(180);
}
const isGP=x=>x.races.some(q=>q.track!==x.races[0].track);
const rank=x=>x.order.slice().sort((a,b)=>GN_LIVES.left(x.ch,b)-GN_LIVES.left(x.ch,a)||x.pts[b]-x.pts[a]||(x.best[a]||1e9)-(x.best[b]||1e9));
function pub(){
  const x=X();if(!x)return null;const race=x.races[Math.min(x.n,x.races.length-1)],o={order:x.order,ready:x.ready,many:x.many,n:x.n,of:x.races.length,track:race.track,crew:race.crew,laps:x.laps,chill:x.chill,pts:x.pts,cup:x.cup,even:x.even?1:undefined};
  if(["gear","between"].includes(K.H.phase)){o.up=x.up;o.picks=x.picks;o.offer=x.offer;const t=split(x);if(t)o.tv=t}
  if(K.H.phase==="race"&&x.many){const f=infos(race);o.grid=race.grid.map(p=>[p,f[p].name,f[p].av,f[p].color,f[p].up])}if(["between","result"].includes(K.H.phase)&&x.last)o.last=x.last.map(q=>[q.id,q.name,+q.end.toFixed(1),q.pts]);return o;
}
function renderHost(main,side){
  const x=X(),ph=K.H.phase;if(!x)return;const race=x.races[Math.min(x.n,x.races.length-1)];
  const get=()=>{if(window.GN_RACE3D&&!view&&!noView)GN_RACE3D.load().then(v=>{view=v;noView=!v;if(K.H&&K.H.game===ID)K.renderHost()})};
  const tvPanel=to=>{const s=hostScreens(()=>{tell();K.renderHost()});if(s)to.append(el("div",{class:"panel"},el("h3",{text:"Your screens"}),s))};
  if(ph==="gear"){
    get();const n=x.order.filter(p=>x.ready[p]||bot(p)).length;
    main.append(el("p",{class:"eyebrow",text:isGP(x)?x.cup+" · "+new Set(x.races.map(q=>q.track)).size+" courses":TR[race.track].name+" · "+TR[race.track].where}),el("p",{class:"big-msg",text:"Start your engines"}),el("p",{class:"sub",text:"Hold your phone sideways like a steering wheel. Pick tilt or touch to get on the grid."}),
      el("div",{class:"sr-road"},...[...new Set(x.races.map(q=>q.track))].map(t=>el("div",null,mini(t),el("b",{text:TR[t].name}),el("small",{text:TR[t].where}),record(t)?el("small",{class:"sr-rec",text:"Best lap: "+record(t).who+", "+clock(record(t).s)}):null))),
      el("div",{class:"rb-gear"},...x.order.map(p=>{const on=x.ready[p]||bot(p),d=el("div",{class:on?"on":""},K.pic(p,on?"power":"idle"),el("b",{text:K.nameOf(p)}),el("span",{text:on?"Ready":"Getting in…"}),kitOf((x.up||{})[p]));d.style.setProperty("--p","var(--sky)");return d})),
      el("button",{class:"btn-big",text:n<x.order.length?"Start anyway":"Let's race",onclick:begin}));
    tvPanel(side);side.append(el("div",{class:"panel"},el("h3",{text:"Power ups"}),el("ul",{class:"sr-ups"},...IK.map(k=>el("li",null,icon(k),el("span",null,el("b",{text:ITEMS[k].name}),document.createTextNode(ITEMS[k].say)))))));
    if(x.races.some(q=>q.heat))side.append(el("div",{class:"panel"},el("h3",{text:"Heats"}),el("p",{class:"sub",text:"Eight race at a time. Your points count the same in every heat."})));return;
  }
  if(ph==="race"){
    if(noView){main.append(el("p",{class:"big-msg",text:"This screen can't draw 3D"}),el("p",{class:"sub",text:"Space Racer needs a newer browser on the TV. Try it in Chrome on a laptop."}),el("button",{class:"btn-big",text:"Go back",onclick:()=>K.setPhase("lobby")}));return}
    if(!view){main.append(el("p",{class:"big-msg",text:"Building the track…"}));get();return}
    ui={wall:el("div",{class:"sr-wall"}),map:makeMap(),big:dash("",""),list:el("ol",{class:"sr-list"}),key:""};ui.big.el.className="sr-dash sr-all";paneKey="";
    view.el.querySelectorAll(".sr-wall,.sr-map,.sr-list,.sr-all,.sr-tv").forEach(n=>n.remove());view.el.append(ui.wall,ui.map.el);if(x.many)view.el.append(ui.big.el,ui.list);
    /* change the split without stopping the race */
    const tv=el("div",{class:"sr-tv",id:"srTv",hidden:true}),fill=()=>{const s=hostScreens(()=>{layout();fill()});tv.textContent="";if(s)tv.append(s)},more=split(x)?el("button",{type:"button",class:"btn-chalk btn-small",text:"Change screens","aria-expanded":"false","aria-controls":"srTv",onclick:()=>{tv.hidden=!tv.hidden;more.setAttribute("aria-expanded",String(!tv.hidden));more.textContent=tv.hidden?"Change screens":"Done";if(!tv.hidden)fill()}}):null;if(more)view.el.append(tv);
    main.append(el("div",{class:"rpg-stage bk sr-stage"},view.el,el("div",{class:"rpg-foot"},el("span",{class:"sr-foot",text:TR[race.track].name+(race.heat?" · Heat "+race.heat:"")+(x.ch?" · Race "+(x.n+1):x.races.length>1?" · Race "+(x.n+1)+" of "+x.races.length:"")}),more,el("button",{class:"btn-chalk btn-small",text:"End this race",onclick:finish}))));setup();return;
  }
  const table=()=>{const ul=el("ul",{class:"turn-log"});(x.last||[]).forEach((q,i)=>ul.append(el("li",{class:cpu(q.id)?"":"k-got"},el("span",{class:"bk-row"},cpu(q.id)?null:K.pic(q.id,"idle","sm"),nth(i+1)+" "+q.name),el("b",{text:(q.end?clock(q.end):"Still out there")+" · +"+q.pts}))));const r=record(x.lastTrack);return el("div",{class:"panel"},el("h3",{text:TR[x.lastTrack].name+(x.lastHeat?", heat "+x.lastHeat:"")}),x.fast||r?el("p",{class:"sr-rec",text:x.fast?(x.fast.old?"New best lap! ":"First best lap here: ")+x.fast.who+", "+clock(x.fast.s):"Best lap: "+r.who+", "+clock(r.s)}):null,ul)};
  if(ph==="between"){
    const nx=x.races[x.n];main.append(el("p",{class:"eyebrow",text:(x.cup||"Next up")+" · race "+(x.n+1)+(x.ch?". "+GN_LIVES.said(x.ch):" of "+x.races.length)}),el("div",{class:"sr-road one"},el("div",null,mini(nx.track))),el("p",{class:"big-msg",text:TR[nx.track].name+(nx.heat?", heat "+nx.heat:"")}),el("p",{class:"sub",text:(nx.heat?"On the grid: "+nx.crew.map(K.nameOf).join(", ")+".":TR[nx.track].where+". "+TR[nx.track].say)}));
    const ul=el("ul",{class:"turn-log"});rank(x).forEach(p=>ul.append(el("li",{class:"k-got"},el("span",{class:"bk-row"},K.pic(p,"idle","sm"),K.nameOf(p),kitOf((x.up||{})[p])),el("b",{text:x.pts[p]+" points"}))));main.append(el("button",{class:"btn-big",text:"Next race",onclick:begin}),el("div",{class:"panel"},el("h3",{text:"So far"}),ul));side.append(table());tvPanel(side);return;
  }
  if(ph==="result"){
    const r=rank(x);main.append(el("p",{class:"verdict win",text:K.nameOf(r[0])+" wins "+(x.ch&&!x.cup?"with "+GN_LIVES.left(x.ch,r[0])+(GN_LIVES.left(x.ch,r[0])===1?" chance left!":" chances left!"):isGP(x)?(x.cup==="The Grand Tour"?"the Grand Tour!":"the "+x.cup+"!"):"the race!")}),el("p",{class:"sub",text:x.last&&x.races.length===1&&cpu(x.last[0].id)?x.last[0].name+" crossed the line first, but drones don't get trophies.":"That trophy rides on the Banneker tonight."}),el("div",{class:"bk-faces"},...r.slice(0,3).map(p=>K.pic(p,"win","xl full"))));
    const sb=K.scoreboard();sb.append(el("p",{class:"sub",style:"font-size:.82rem",text:"1st: +5. 2nd: +3. 3rd: +2. Everybody else: +1."}));main.append(sb);K.resultFooter(main);
    side.append(table());const les=window.GN_LEAGUE&&GN_LEAGUE.lesson(ID,K.H.round);if(les)side.append(les);
  }
}

/* ---------- on the phone ---------- */
const get=k=>{try{return localStorage.getItem("flaudjer:sr:"+k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem("flaudjer:sr:"+k,v)}catch(e){}};
const canTilt="DeviceOrientationEvent" in window&&(navigator.maxTouchPoints||0)>0;
let pad=null,line=null,lineRound=0,me={x:0,b:0,d:0,i:0},stat=null,sentAt=0,sentT="",late=0,gain=+get("gain")||1,swap=get("swap")==="1",zero=0,way=get("way")||(canTilt?"tilt":"touch"),tiltAt=0,listening=false,note="",eye=null,eyeLoad=null,CS=null,cinf={},craf=0,clast=0,cmap=null;
/* How far the phone is turned like a wheel. It works out by itself which way up the phone is held, so it doesn't matter if the screen flipped or its rotation is locked. */
let hold=null;
function tiltOf(beta,gamma,turn){
  const r=Math.PI/180,x=Math.cos(beta*r)*Math.sin(gamma*r),y=-Math.sin(beta*r),m=Math.hypot(x,y),a=Math.atan2(x,-y)/r,off=q=>((a-q+540)%360)-180;/* gravity across the phone's face */
  if(hold==null)hold=-turn;if(m>.6&&Math.abs(off(hold))>62){hold=Math.round(a/90)*90;zero=0}
  return Math.asin(Math.max(-1,Math.min(1,Math.sin(off(hold)*r)*m)))/r;
}
function listen(){if(listening)return;listening=true;addEventListener("deviceorientation",e=>{if(e.beta==null||e.gamma==null)return;tiltAt=Date.now();if(way!=="tilt"||!pad||!pad.box.isConnected)return;const t=tiltOf(e.beta,e.gamma,(screen.orientation&&screen.orientation.angle)??window.orientation??0),u=t-zero,m=Math.min(1,Math.max(0,Math.abs(u)-1.5)*gain/25);pad.now=t;me.x+=(Math.sign(u)*m**1.25-me.x)*.6;if(Math.abs(me.x)<.02)me.x=0;wheel()})}
async function choose(w){
  note="";if(w==="tilt"){listen();try{const D=window.DeviceOrientationEvent;if(D&&typeof D.requestPermission==="function"&&await D.requestPermission()!=="granted")throw 0;setTimeout(()=>{if(!tiltAt&&way==="tilt"){way="touch";note="This phone isn't sharing its tilt, so slide your thumb to steer.";if(pad)pad=null;K.renderPlayer()}},2000)}catch(e){w="touch";note="Tilt is off on this phone, so slide your thumb to steer."}}
  way=w;put("way",w);pad=null;K.act("gear");K.FX.play("pop");K.renderPlayer();
}
function connect(s){
  if(!window.GN_LINK||!GN_LINK.can||(line&&lineRound===s.round))return;if(line)line.stop();lineRound=s.round;
  line=GN_LINK.phone(sig=>K.act("rtc",{s:sig}),m=>{let a;try{a=JSON.parse(m)}catch(e){return}if(a.w){K.FX.vibrate([90,50,90]);own().warn();if(pad)pad.warn(a.w);if(CS&&CS.dash)CS.dash.warn(a.w)}else if(a.n&&CS){CS.mirror(a.n);CS.fresh=performance.now()}else if(a.h){const w=stat;stat={place:a.h[0],lap:a.h[1],item:a.h[2]<0?null:IK[a.h[2]],fuel:a.h[3],end:a.h[5],next:a.h[6]<0?null:IK[a.h[6]],n:a.h[7],tier:a.h[8]||0,stars:a.h[9]||0};BITS.forEach((k,i)=>{if(k)stat[k]=a.h[4]>>i&1});feel(w,stat);paint()}},()=>{const q=K.P&&K.P.state;if(q&&racing(q)&&q.ext.many)board3(q);paint()});line.start();
}
/* a few sounds in your own hand that nobody else gets */
let mine0=null;const own=()=>mine0||(mine0=window.GN_RSND?GN_RSND.phone(K.FX):{warn(){},got(){},tier(){},hit(){}});
function feel(w,q){if(!w)return;if(!w.spin&&q.spin)own().hit();else if(q.tier>(w.tier||0))own().tier(q.tier);else if(!w.item&&q.item)own().got();if(!w.spin&&q.spin||!w.cat&&q.cat)K.FX.vibrate([60,40,60]);else if(!w.ice&&q.ice||!w.small&&q.small||!w.fuzz&&q.fuzz)K.FX.vibrate([30,30,30,30,30]);else if(q.tier>(w.tier||0))K.FX.vibrate(10+q.tier*12);else if(!w.burn&&q.burn)K.FX.vibrate(40);else if(!w.item&&q.item)K.FX.vibrate(30);else if((w.h||0)>0&&!(q.h>0))K.FX.vibrate(22)}
const word=()=>[me.x.toFixed(2),me.b,me.d,me.i].join("|");
function send(force){const t=word(),now=performance.now();if(line&&line.post(t)){sentT=t;return}if(t===sentT&&!force)return;clearTimeout(late);if(now-sentAt<115){late=setTimeout(()=>send(force),120-(now-sentAt));return}sentAt=now;sentT=t;K.act("in",{i:t})}
setInterval(()=>{if(!pad||!pad.box.isConnected)return;if(line&&line.up)send();else if((me.x||me.b||me.d)&&performance.now()-sentAt>1000)send(true);else send()},40);
function wheel(){if(pad)pad.wheel.style.transform=`rotate(${me.x*38}deg)`}
function makePad(){
  const btn=(cls,t,...x)=>el("button",{type:"button",class:"sr-btn "+cls},...x,el("span",{text:t})),fill=el("u"),one=icon(),two=icon(),cnt=el("b"),boost=btn("sr-boost","Boost",fill),slide=btn("sr-slide","Slide"),item=btn("sr-use","Item",one,cnt,two),head=el("b"),line2=el("span"),face=el("div",{class:"rb-face"}),stars=el("span",{class:"sr-stars"});two.classList.add("next");
  const whl=el("div",{class:"sr-wheel"},el("i"),el("i"),el("i")),lab=el("span",{text:way==="tilt"?"Tilt to steer":"Slide to steer"}),nub=el("div",{class:"sr-nub"},el("i")),zone=el("div",{class:"sr-steer "+way,role:"application","aria-label":way==="tilt"?"Tilt your phone to steer":"Slide your thumb left or right to steer"},whl,lab,way==="touch"?nub:null),glass=el("div",{class:"sr-glass"});
  const even=way==="tilt"?el("button",{type:"button",class:"sr-even",text:"Set straight"}):null,box=el("div",{class:"sr-pad "+way+(swap?" swap":"")},glass,el("div",{class:"rb-top"},face,el("div",null,head,line2),stars,even),zone,slide,item,boost);
  /* wherever your thumb lands is the middle. Slide past the end and the middle comes along, so turning back works right away */
  let id=null,ox=0,wt=0;const span=62/gain,move=e=>{let d=e.clientX-ox;if(Math.abs(d)>span*1.15){ox=e.clientX-Math.sign(d)*span*1.15;d=e.clientX-ox}const v=Math.min(1,Math.max(0,Math.abs(d)-4)/(span-4));me.x=Math.sign(d)*v**1.15;nub.firstChild.style.transform=`translateX(${me.x*46}px)`;wheel();send()};
  if(way==="touch"){zone.addEventListener("pointerdown",e=>{e.preventDefault();if(id!=null)return;id=e.pointerId;ox=e.clientX;const r=zone.getBoundingClientRect();nub.style.left=e.clientX-r.left+"px";nub.style.top=e.clientY-r.top+"px";nub.classList.add("on");try{zone.setPointerCapture(id)}catch(_){}move(e)});zone.addEventListener("pointermove",e=>{if(e.pointerId===id)move(e)});["pointerup","pointercancel","lostpointercapture"].forEach(k=>zone.addEventListener(k,e=>{if(e.pointerId===id){id=null;me.x=0;nub.classList.remove("on");wheel();send()}}))}
  const press=(b,k)=>{b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");if(k==="i")me.i++;else me[k]=1;K.FX.vibrate(12);send(true)});["pointerup","pointercancel"].forEach(n=>b.addEventListener(n,()=>{b.classList.remove("on");if(k!=="i")me[k]=0;send(true)}))};press(boost,"b");press(slide,"d");press(item,"i");
  /* however you're holding it right now is straight ahead */
  if(even)even.addEventListener("pointerdown",e=>{e.preventDefault();zero=Math.max(-30,Math.min(30,P.now||0));me.x=0;K.FX.vibrate(20);wheel();send(true)});
  box.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});box.addEventListener("contextmenu",e=>e.preventDefault());
  const P={box,head,line2,face,item,fuel:fill,wheel:whl,glass,boost,slide,stars,one,two,cnt,now:0,warn(k){lab.textContent=ITEMS[k]?ITEMS[k].name+" coming!":"Incoming!";box.classList.add("warn");clearTimeout(wt);wt=setTimeout(()=>{box.classList.remove("warn");lab.textContent=way==="tilt"?"Tilt to steer":"Slide to steer"},1500)}};return P;
}
/* a keyboard works too: arrows to steer, space to boost, shift to slide, X for the item */
const held={};function key(e,down){if(!pad||!pad.box.isConnected||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(![" ","shift","x","arrowleft","arrowright","a","d"].includes(k))return;e.preventDefault();if(e.repeat)return;held[k]=down;if(k==="x"&&down)me.i++;me.b=held[" "]?1:0;me.d=held.shift?1:0;if(k!=="x"&&k!==" "&&k!=="shift")me.x=(held.arrowright||held.d?1:0)-(held.arrowleft||held.a?1:0);wheel();send(true)}
addEventListener("keydown",e=>key(e,true));addEventListener("keyup",e=>key(e,false));addEventListener("blur",()=>{if(me.x||me.b||me.d){me.x=me.b=me.d=0;Object.keys(held).forEach(k=>{held[k]=false});send(true)}});
function paint(){
  const s=K.P&&K.P.state,x=s&&s.ext;if(!pad||!x||!pad.box.isConnected)return;const q=(CS&&CS.ships[K.P.pid]&&CS.fresh?CS.ships[K.P.pid]:null)||(line&&line.up?stat:null);
  pad.head.textContent=q?nth(q.place)+(q.end?", done!":""):"You're in!";pad.line2.textContent=q?q.end?clock(q.end):"Lap "+Math.min(x.laps,Math.max(1,q.lap+1))+" of "+x.laps:"Hold Boost right before GO for a rocket start.";
  const roll=q&&q.wind>0;pad.item.classList.toggle("full",!!(q&&q.item&&!roll));pad.item.lastChild.textContent=q?roll?"…":q.item?ITEMS[q.item].name:"No item":"Item";setIcon(pad.one,q&&!roll?q.item:"");setIcon(pad.two,q&&q.next);pad.cnt.textContent=q&&!roll&&q.item&&q.n>1?q.n:"";
  pad.fuel.style.height=(q?q.fuel*100:35)+"%";pad.boost.classList.toggle("ready",!q||q.fuel>.14);pad.slide.dataset.t=q&&q.tier||0;pad.slide.lastChild.textContent=q&&q.h>0?"Flip!":q&&q.tier?["","Let go!","Nice!","Super!"][q.tier]:"Slide";pad.stars.textContent=q&&q.stars?"\u2605 "+q.stars:"";
}
/* the phone as a cockpit */
function wantEye(s){if(!s.ext.many||eyeLoad||!window.GN_RACE3D)return;eyeLoad=GN_RACE3D.load({phone:true}).then(v=>{eye=v;K.act("eye",{ok:v?1:0});K.renderPlayer()})}
function board3(s){
  const x=s.ext,k=s.round+"."+x.n;if(!eye||!x.grid||!pad||!line||!line.up)return;if(!CS||CS.key!==k){cinf={};x.grid.forEach(g=>{cinf[g[0]]={name:g[1],av:g[2],color:g[3],up:g[4]||undefined}});CS=RC.make({track:x.track,order:x.grid.map(g=>g[0]),cpu:{},laps:x.laps,chill:x.chill});CS.key=k;eye.start(CS,cinf);CS.dash=dash(K.P.pid,"");cmap=makeMap();K.act("eye",{ok:1})}
  if(!pad.glass.contains(eye.el)){pad.glass.textContent="";pad.glass.append(eye.el,CS.dash.el,cmap.el);pad.box.classList.add("cock")}
  cancelAnimationFrame(craf);clast=performance.now();craf=requestAnimationFrame(cloop);
}
let paintAt=0;function cloop(now){
  if(!CS||!pad||!pad.box.isConnected||!K.P||!K.P.state||K.P.state.phase!=="race"){craf=0;return}craf=requestAnimationFrame(cloop);const dt=Math.min(.1,(now-clast)/1000);clast=now;if(document.hidden)return;
  if(!line||!line.up){pad.glass.textContent="";pad.box.classList.remove("cock");CS.fresh=0;craf=0;paint();return}/* the TV has their window now */
  if(CS.fresh&&now-CS.fresh<1500){CS.t+=dt;CS.glide(dt)}eye.draw(CS,dt,[{id:K.P.pid,r:[0,0,1,1]}]);
  if(now-paintAt>140){paintAt=now;const q=CS.ships[K.P.pid],w=CS.was;CS.dash.set(q,CS.laps);if(w){feel(w,q);if(CS.go&&!w.go)CS.dash.say("GO!");else if(q.lap>w.lap&&q.lap<CS.laps&&q.lap>0)CS.dash.say(q.lap===CS.laps-1?"Last lap!":"Lap "+(q.lap+1),1200);if(q.end&&!w.end)CS.dash.say(nth(q.place)+"!",3000)}CS.was={spin:q.spin,cat:q.cat,item:q.item,ice:q.ice,small:q.small,fuzz:q.fuzz,tier:q.tier,h:q.h,burn:q.boost,lap:q.lap,end:q.end,go:CS.go};cmap.draw(CS,cinf,K.P.pid);paint()}
}
const racing=s=>s.phase==="race"&&s.ext&&s.ext.crew.includes(K.P.pid);
function live(v,s){if(!racing(s)||!pad||!pad.box.isConnected||pad.key!==s.round+"."+s.ext.n)return false;paint();if(s.ext.many&&eye&&!pad.glass.contains(eye.el))board3(s);return true}
/* how the TV is split, picked from the couch */
function couch(v,s){const t=s.ext.tv;if(t&&t.who.includes(K.P.pid))v.append(el("div",{class:"panel"},el("h3",{text:"Screens on the TV"}),screens(t,p=>K.rosterName(s,p)||"Player",d=>{K.FX.vibrate(20);K.act("tv",d)})))}
/* pick what to bolt on */
function garage(v,x,id){
  const n=(x.picks||{})[id]||0,u=(x.up||{})[id]||{},have=UK.some(k=>u[k]);if(!n&&!have)return;
  const box=el("div",{class:"panel sr-garage"},el("h3",{text:n?n>1?"Pick "+n+" upgrades":"Pick an upgrade":"Your ship"}));
  if(n)box.append(el("div",{class:"sr-offer"},...((x.offer||{})[id]||[]).map(k=>el("button",{type:"button",onclick:e=>{box.querySelectorAll("button").forEach(b=>{b.disabled=true});K.FX.vibrate(25);K.FX.play("pop");K.act("bolt",{k})}},icon(k),el("span",null,el("b",{text:UPS[k].name}),el("small",{text:UPS[k].say})),el("i",{class:"sr-pips","aria-label":"You have "+(u[k]||0)+" of 3"},...[0,1,2].map(i=>el("u",{class:i<(u[k]||0)?"on":""})))))));
  if(have)box.append(kitOf(u));v.append(box);
}
function renderPlayer(v,s){
  const x=s.ext,id=K.P.pid;if(!x)return;if(x.order.includes(id)&&s.phase!=="result"){connect(s);wantEye(s)}
  if(s.phase==="gear"&&x.order.includes(id)){
    const r=x.ready[id];v.append(el("p",{class:"big-msg",text:r?"You're on the grid":"How do you want to steer?"}),el("p",{class:"sub",text:r?"Turn your phone sideways and hold it like a wheel. Turn on your rotation lock if the screen keeps flipping.":"Your ship goes on its own. You steer, boost and slide."}));if(note)v.append(el("p",{class:"sub",text:note}));if(r)garage(v,x,id);
    v.append(el("div",{class:"rpg-picks rb-picks"},...[["tilt","Tilt my phone","Hold it sideways and turn it like a steering wheel."],["touch","Use my thumb","Slide left and right on the screen."]].filter(w=>w[0]!=="tilt"||canTilt).map(([k,t,d])=>{const b=el("button",{type:"button","aria-pressed":String(!!r&&way===k),onclick:()=>choose(k)},el("b",{text:t}),el("small",{text:d}));b.style.setProperty("--p","var(--sky)");return b})));
    const seg=(t,opts,cur,on)=>el("div",{class:"cfg-row"},el("span",{class:"cfg-label",text:t}),el("div",{class:"seg",role:"group","aria-label":t},...opts.map(([k,n])=>el("button",{type:"button","aria-pressed":String(k===cur),text:n,onclick:()=>{on(k);pad=null;K.renderPlayer()}}))));
    v.append(el("div",{class:"panel sr-feel"},seg("Steering",[[.72,"Calm"],[1,"Normal"],[1.4,"Quick"]],gain,k=>{gain=k;put("gain",k)}),seg("Boost button",[[false,"Right hand"],[true,"Left hand"]],swap,k=>{swap=k;put("swap",k?"1":"0")})));if(r)couch(v,s);v.append(
      el("ul",{class:"sr-tips"},...["Hold Boost just before GO for a rocket start.","Hold Slide in a bend, then let go when the sparks change color.","Tap Slide in the air to flip. A clean flip lands with a kick.","Stay close behind somebody, and their wind slings you past."].map(t=>el("li",{text:t}))));return;
  }
  if(racing(s)){const k=s.round+"."+x.n;if(!pad)pad=makePad();if(pad.key!==k){pad.key=k;stat=null;CS=null;me={x:0,b:0,d:0,i:0};sentT="";pad.face.textContent="";pad.face.append(K.pic(id,"idle"));pad.glass.textContent="";pad.box.classList.remove("cock")}if(way==="tilt")listen();v.append(pad.box);paint();send(true);if(x.many)board3(s);return}
  if(s.phase==="race"){v.append(el("p",{class:"big-msg",text:x.order.includes(id)?"You're in another heat":"Watch the TV"}),el("p",{class:"sub",text:"Get loud for "+x.crew.map(p=>K.rosterName(s,p)).filter(Boolean).slice(0,4).join(", ")+"."}));return}
  const mine=(x.last||[]).findIndex(q=>q[0]===id);
  if(s.phase==="between"){v.append(el("p",{class:"big-msg",text:mine<0?"Next race coming up":nth(mine+1)+" place"}),el("p",{class:"sub",text:(x.pts[id]||0)+" points so far. Next: "+TR[x.track].name+"."+(x.crew.includes(id)?" You're on the grid.":"")}));if(x.order.includes(id)){garage(v,x,id);couch(v,s)}return}
  if(s.phase==="result"){if(line){line.stop();line=null;lineRound=0}const got=((s.reveal||{}).rp||{})[id]||0;v.append(el("p",{class:"verdict "+(got===5?"win":""),text:got===5?"You won it!":"Good race!"}),el("p",{class:"sub",text:(mine>=0?nth(mine+1)+" in the last race. ":"")+(got?"+"+got+" points tonight.":"")}),K.myScore(s));return}
  v.append(el("p",{class:"big-msg",text:"Watch the TV"}),el("p",{class:"sub",text:"You're in on the next race."}));
}

window.GN_PLUGINS=window.GN_PLUGINS||{};
window.GN_PLUGINS[ID]={
  config:{name:"Space Racer",min:1,local:false,seg:null,timer:0,timerLabel:"",
    sub:{host:"Open a room. The TV is the track, and your phone is the steering wheel."},
    rules:["Your ship goes on its own. Hold your phone sideways and tilt it to steer.","Hold Slide in a bend to fill your boost. Hold Boost to use it.","Drive through the question boxes for a power up. You can hold two. Tap Item to use one.","On the harder courses the road splits. The narrow way is faster, and the wide way has the boxes.","Hit a ramp, then tap Slide in the air to flip. Land it for a kick of speed.","Pick an upgrade for your ship before every race. Finish in the back half and you get two.","Watch out for hot grits, flying slippers, and Sahab jumping on your windshield.","Thirteen courses, three cups. Let it surprise you, or pick your own.","Up to four people split the TV. Pick Side by side, Stacked, Squares or One big, and trade places. With five or more, your phone turns into your own cockpit.","First one over the line after the last lap wins."]},
  defaults:{track:"random",laps:"3",tough:"chill",fill:"on",drones:"1"},
  /* one level per course, for the family trip */
  levels:ALL.map(t=>({id:t,name:TR[t].name,say:TR[t].say,track:t})),tour:{set:{laps:"3",fill:"on"}},
  /* earned over many nights, and good in every race */
  upgrades:[{id:"racer-crew",icon:"\u2699",name:"Own Mechanic",say:"Space Racer: one more ship upgrade before the first race",max:2},{id:"racer-tank",icon:"\u26A1",name:"Topped Off",say:"Space Racer: start every race with more boost",max:2},{id:"racer-bubble",icon:"\u25CB",name:"Bubble Wrap",say:"Space Racer: the first hit of every race bounces off",max:1}],
 won(){return null},
  cpu(pid){const x=X();if(!x)return null;if(K.H.phase==="gear"&&!x.ready[pid])return {type:"gear"};return ["gear","between"].includes(K.H.phase)&&x.picks&&x.picks[pid]>0?{type:"bolt",k:x.offer[pid][0]}:null},
  freeze(){return S&&K.H.phase==="race"&&!S.done?S.keep():null},thaw(x,cards,d){stop();back=d||null},
  startPhase:"gear",cardPhases:[],
  init(core){K=core;window.__srHost=()=>({H:K.H,S,view,wire,panes});window.__srPhone=()=>({CS,eye,me,way});window.__srTilt=(b,g,t,fresh)=>{if(fresh)hold=null;return tiltOf(b,g,t)};window.__srIcons=()=>IK.map(icon)},
  auto(ph){const x=X();if(!x)return null;if(ph==="gear"){const on=x.order.filter(here);return {secs:90,all:on.length>0&&on.every(p=>x.ready[p]||bot(p)),wait:picking()?15000:2500,label:"Starting",next:on.length&&on.every(p=>x.ready[p]||bot(p))?"Start the race":"",go:begin}}if(ph==="between")return {all:true,wait:picking()?18000:9000,label:"Next race",next:"Next race",go:begin};return null},
  /* Fix controls: a new pad, same counters, so the TV doesn't take it for a press. hello: that phone may have started from zero, so the TV listens first */
  fresh(){if(!pad)return;const o=pad;pad=makePad();pad.key=o.key;pad.face.append(...o.face.childNodes);o.box.remove();me.x=me.b=me.d=0},hello(pid){delete heard[pid]},
  cfgRows,deal,pub,onAct,renderHost,renderPlayer,live,
  onTell(s){if(line)line.signal(s)},
  scene(ph){const x=X(),r=x&&x.races[Math.min(x.n,x.races.length-1)];return ph==="gear"?["On the grid","Space Racer"]:ph==="race"&&r?[TR[r.track].name,TR[r.track].where]:ph==="between"?["Pit stop","Space Racer"]:ph==="result"?["The podium","Space Racer"]:null},
  cine(p){
    const x=X();if(!x)return null;const r=x.races[Math.min(x.n,x.races.length-1)];
    if(p==="gear")return ["intro",{eyebrow:"The League needs a champion",title:"Space Racer",sub:"One road, thirteen worlds, no brakes.",who:K.cineCast(x.order),sahab:"run",where:isGP(x)?[x.cup,"First stop: "+TR[r.track].name]:[TR[r.track].name,TR[r.track].where],by:"trip",ms:4600}];
    if(p==="result")return ["win",{eyebrow:isGP(x)?x.cup+" champion":"Winner",title:K.nameOf(rank(x)[0]),who:K.cineCast(rank(x).slice(0,3)),sahab:"win"}];
    return null;
  },
  music(ph){return ph==="race"?["tense",.13]:["party",.3]},
  score(ph){return ph==="race"?(S&&S.lastLap?"peak":"main"):ph==="result"?"after":"quiet"}
};
})();
