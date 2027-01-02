/* Walkthroughs: everybody tries a game's real controls on their own phone before the first round.
   They run once per person and game, right before the first deal (GN_WALK.gate in app.js), while the TV shows the same steps with a finger doing them.
   A phone first says what the game is about and asks "Show me how" or "I know this one". Then three steps at most: one sentence, one line that says exactly what to press, and that thing glows.
   The TV sends everybody to their phones, and its finger does the step that the slowest person is on.
   The "?" at the top of a phone, and "Practice first" in the lobby, bring every step, not only the first three.
   What is taught is in walk-steps.js. The phone sends the event "walk" {pid,k,i,done}: i is 0 before the first step, k names the walkthrough, so a late tap never counts for the next one. */
window.GN_WALK=(function(){
"use strict";
const STEPS=window.GN_WALK_STEPS||{},quiet=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
/* everybody gets this long; once half the room is done the rest get HALF more seconds */
const LONGEST=180,HALF=45,PAUSE=900;
let A=null;
const FIRST=window.GN_WALK_FIRST||{},LABEL="Practice · nothing counts yet",goal=g=>window.GN_PICK&&GN_PICK.goal(g)||"";
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=mk("button",c,x);b.type="button";if(f)b.onclick=f;return b};
const has=g=>!!STEPS[g]&&!!STEPS[g].length;
const fx=n=>A&&A.FX.play(n),buzz=n=>A&&A.FX.vibrate(n);

/* ---------- the controls ----------
   Each returns {box, script}. api: ok() when it's done, no() on a wrong tap. script is what the finger on the TV does: [{at(), run(), drag(k), hold}] */
const MAKE={
  seq(o,api){
    const box=mk("div","wk-seq"),all=[];let n=0,over=false;
    o.rows.forEach(([look,items])=>{const row=mk("div","wk-row r-"+look);items.forEach(it=>{const [id,sub]=Array.isArray(it)?it:[it],b=btn("wk-i i-"+look),t=mk("b","",id.trim()),hue=(id.match(/^(Red|Blue|Green) /)||[])[1];if(hue&&look==="card")b.classList.add("h-"+hue.toLowerCase());if(/[♥♦]/.test(id))b.classList.add("h-suit");b.append(t);if(sub)b.append(mk("small","",sub));const e={id,b,t};b.onclick=()=>press(e);all.push(e);row.append(b)});box.append(row)});
    const fits=(w,e)=>Array.isArray(w)?w.includes(e.id):w===e.id;
    function press(e){
      if(over)return;if(!fits(o.go[n],e)){e.b.classList.remove("wk-bad");void e.b.offsetWidth;e.b.classList.add("wk-bad");return api.no()}
      e.b.classList.add("on");e.b.classList.remove("wk-beat");void e.b.offsetWidth;e.b.classList.add("wk-beat");const s=o.set&&o.set[n];if(s)all.forEach(q=>{if(s[q.id])q.t.textContent=s[q.id].trim()});
      if(++n>=o.go.length){over=true;hint();api.ok()}else{hint();api.tap(todo())}}
    /* what to press now, in words and with a glow */
    function todo(){const w=o.go[n],again=n&&w===o.go[n-1];return Array.isArray(w)?(n?"Now pick":"Pick")+" any one that glows":(n&&!again?"Now tap ":"Tap ")+w.trim()+(again?" again":"")}
    function hint(){all.forEach(e=>e.b.classList.toggle("wk-hint",!over&&fits(o.go[n],e)))}
    return {box,todo:todo(),hint,script:o.go.map((w,i)=>({at:()=>all.find(e=>fits(w,e)).b,run:()=>press(all.find(e=>fits(w,e)))}))};
  },
  hold(o,api){
    const c=btn("wk-card"),back=mk("span","wk-back"),f=mk("span","wk-face");back.append(mk("b","","?"),mk("small","","Press and hold"));f.append(mk("small","",o.face[0]),mk("b","",o.face[1]),mk("small","",o.face[2]));c.append(back,f);let seen=0;
    return Object.assign(holding(c,()=>{c.classList.add("peek");seen||(seen=1,api.ok())},()=>c.classList.remove("peek"),300),{box:c,todo:"Press and hold the card"});
  },
  press(o,api){const b=btn("wk-hold"),fill=mk("i");b.append(fill,mk("span","",o));let done=0;return Object.assign(holding(b,()=>{b.classList.add("full");done||(done=1,api.ok())},()=>{if(!done)b.classList.remove("full")},700),{box:b,todo:"Press and hold the round button"})},
  slide(o,api){
    const box=mk("div","wk-slide l-"+o.look),r=mk("input"),pic=mk("div","wk-pic"),who=mk("i"),spot=mk("u"),ends=mk("div","wk-ends");r.type="range";r.min=0;r.max=100;r.value=o.look==="bar"?8:o.look==="dial"?30:50;r.setAttribute("aria-label","Slide from "+o.ends[0]+" to "+o.ends[1]);
    spot.style.left=o.to+"%";pic.append(spot,who);ends.append(mk("span","",o.ends[0]),mk("span","",o.ends[1]));box.append(pic,r,ends);let done=0;
    const show=()=>{box.style.setProperty("--v",r.value);if(!done&&Math.abs(r.value-o.to)<=9){done=1;box.classList.add("there");api.ok()}};r.oninput=show;box.style.setProperty("--v",r.value);const from=+r.value;
    const to=o.ends[o.to>from?1:0];
    return {box,todo:"Slide "+({"◀":"left","▶":"right",Left:"left",Right:"right"}[to]||"toward "+to),hint(){box.classList.add("wk-hint")},script:[{at:()=>r,x:k=>(from+(o.to-from)*k)/100,drag:k=>{r.value=from+(o.to-from)*k;show()}}]};
  },
  swipe(o,api){
    const box=mk("div","wk-throw"),b=btn("wk-ball"),hoop=mk("div","wk-hoop");b.append(mk("span","",o));box.append(hoop,b);let y=null,done=0;
    const go=()=>{if(done)return;done=1;b.style.transform="";b.classList.add("shot");api.ok()};
    b.onpointerdown=e=>{e.preventDefault();y=e.clientY;try{b.setPointerCapture(e.pointerId)}catch(_){}};b.onpointermove=e=>{if(y!=null&&!done)b.style.transform=`translateY(${Math.min(0,e.clientY-y)}px)`};
    b.onpointerup=e=>{if(y==null)return;const d=y-e.clientY;y=null;if(d>36)go();else{b.style.transform="";if(!done)api.no()}};b.onpointercancel=()=>{y=null;b.style.transform=""};b.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}};
    return {box,todo:"Swipe the ball up",hint(){b.classList.add("wk-hint")},script:[{at:()=>b,y:k=>-k*1.1,drag:k=>{if(!done)b.style.transform=`translateY(${-k*60}%)`;if(k>=1)go()}}]};
  },
  /* five by five tiles of the real battlefield, with the real rules for who can go where */
  board(o,api){
    const E=((window.GN_PLUGINS||{}).chess||{}).engine,box=mk("div","ck-board wk-board"),U=o.units.map(([k,t,r,c],i)=>({id:"w"+i,k,t,r,c,hp:1})),me=U[0],own=U.find(u=>u!==me&&u.t===me.t&&u.k==="K"),x={units:U},cells=[];let over=false;
    const near=(r,c)=>Math.max(Math.abs(r-own.r),Math.abs(c-own.c))<=1,can=()=>E.moves(x,me).filter(([r,c])=>r<5&&c>0&&c<6);
    const good=([r,c,id])=>o.go==="hit"?!!id&&(!o.at||U.find(u=>u.id===id).k===o.at):o.go==="guard"?!id&&near(r,c):!id;
    for(let i=0;i<25;i++){const r=4-Math.floor(i/5),c=1+i%5,b=btn(""),g=mk("b");b.append(g,mk("i"));b.onclick=()=>tap(r,c);cells.push({r,c,b,g});box.append(b)}
    function draw(){const m=over?[]:can();cells.forEach(q=>{const u=U.find(z=>!z.dead&&z.r===q.r&&z.c===q.c),w=m.find(z=>z[0]===q.r&&z[1]===q.c);q.b.className="ck-cell "+((q.r+q.c)%2?"l":"d")+(u?" t"+u.t:"")+(u===me?" mine sel":"")+(w?w[2]?" hit":" to":"");q.g.textContent=u?E.T[u.k].e+"\uFE0E":"";q.b.lastChild.style.width=u?u.hp*84+"%":"0";q.b.setAttribute("aria-label",(u?["Gold ","Red "][u.t]+E.T[u.k].name:"Empty")+(w?w[2]?", attack":", move here":""))})}
    function tap(r,c){if(over)return;const m=can().find(q=>q[0]===r&&q[1]===c);if(!m||!good(m)){if(r===me.r&&c===me.c)return;return api.no()}
      over=true;if(m[2]){const f=U.find(u=>u.id===m[2]),cell=cells.find(q=>q.r===r&&q.c===c);f.hp=0;draw();cell.b.classList.add("wk-bad");setTimeout(()=>{f.dead=1;me.r=r;me.c=c;draw();api.ok()},quiet?0:420)}else{me.r=r;me.c=c;draw();api.ok()}}
    draw();const aim=()=>{const m=can().filter(good).pop();return cells.find(q=>q.r===m[0]&&q.c===m[1])};
    return {box,todo:"Tap the square that glows",hint(){if(!over)aim().b.classList.add("wk-hint")},script:[{at:()=>aim().b,run:()=>{const q=aim();tap(q.r,q.c)}}]};
  }
};
/* press and hold, by finger or by key */
function holding(b,on,off,ms){
  let t=0;b.style.setProperty("--ms",ms+"ms");const down=()=>{if(b.classList.contains("down"))return;b.classList.add("down");t=setTimeout(on,ms)},up=()=>{clearTimeout(t);b.classList.remove("down");off()};
  b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}down()};b.onpointerup=b.onpointercancel=up;b.oncontextmenu=e=>e.preventDefault();b.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
  b.onkeydown=e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();down()}};b.onkeyup=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();up()}};b.onblur=()=>{if(b.classList.contains("down"))up()};
  return {hint(){b.classList.add("wk-hint")},script:[{at:()=>b,hold:ms+900,down,up}]};
}
const make=(st,api)=>{const k=Object.keys(MAKE).find(k=>st[k]!=null);return MAKE[k](st[k],Object.assign({ok(){},no(){},tap(){}},api))};
/* full: every step. Otherwise the few that somebody needs before a first round. */
const ready=(g,full)=>(!full&&FIRST[g]?FIRST[g].map(i=>STEPS[g][i]):STEPS[g]).filter(st=>!st.board||((window.GN_PLUGINS||{}).chess||{}).engine);

/* ---------- on a phone ---------- */
let pane=null,sent=null;   // sent: the walkthrough this phone has finished, {k}
/* o: {g, name, k (null when only this phone is looking), full, end(), at(i)} */
function openPane(o){
  closePane();const list=ready(o.g,o.full),box=mk("div","wk");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","How to play "+o.name);box.style.setProperty("--wk-art",'url("tiles/'+o.g+'.jpg")');
  const top=mk("div","wk-top"),bar=mk("div","wk-bar"),dots=mk("div","wk-dots"),num=mk("p","wk-num"),skip=btn("wk-skip",o.k?"Skip":"Close",()=>finish()),mid=mk("div","wk-mid"),eye=mk("p","wk-eye",o.name);eye.append(mk("small","",LABEL));top.append(eye,skip);const pips=list.map(()=>{const i=mk("i");dots.append(i);return i});
  bar.append(num,dots);box.append(top,bar,mid);document.body.append(box);document.body.classList.add("wk-on");const me=pane={o,box};
  function finish(){if(pane!==me)return;closePane();o.end()}
  function hello(){
    box.classList.add("hello");const h=mk("h2","","First time playing "+o.name.replace(/\?$/,"")+"?");h.tabIndex=-1;
    mid.append(h,mk("p","wk-say",goal(o.g)),btn("btn-big","Show me how",()=>{fx("swoosh");step(0)}),mk("p","wk-small",list.length+(list.length===1?" quick step":" quick steps")+". You can't mess anything up."),btn("btn-chalk","I know this one",()=>finish()));h.focus({preventScroll:true});if(o.at)o.at(0)}
  function step(i){
    box.classList.remove("hello");const st=list[i],last=i+1===list.length;pips.forEach((p,n)=>p.className=n<i?"on":n===i?"now":"");num.textContent="Step "+(i+1)+" of "+list.length;mid.textContent="";
    const h=mk("h2","",st.t),todo=mk("p","wk-do"),note=mk("p","wk-note"),next=btn("btn-big wk-next",!last?"Next":o.k?"I'm ready":"Back to the game",()=>{fx("swoosh");last?finish():step(i+1)});next.classList.add("wk-off");todo.setAttribute("aria-live","polite");note.setAttribute("aria-live","polite");h.tabIndex=-1;
    const w=make(st,{ok(){todo.textContent="✓ "+st.ok;todo.classList.add("ok");note.textContent="";fx("accept");buzz(25);next.classList.remove("wk-off")},no(){note.textContent=st.no||"Not that one. Tap the one that glows.";fx("reject");buzz([40,30,40])},tap(t){if(t)todo.textContent=t;note.textContent="";fx("tap");buzz(10)}});
    const stage=mk("div","wk-stage");stage.append(w.box);todo.textContent=w.todo;w.hint();mid.append(h,mk("p","wk-say",st.s),todo,stage,note,next);h.focus({preventScroll:true});box.scrollTop=0;if(o.at)o.at(i+1)}
  me.key=e=>{if(e.key==="Escape"){e.preventDefault();finish()}};document.addEventListener("keydown",me.key);o.full?step(0):hello();
}
function closePane(){if(!pane)return;document.removeEventListener("keydown",pane.key);pane.box.remove();pane=null;document.body.classList.remove("wk-on")}
/* while the others finish */
function waitPane(m,pid,send){
  const left=m.all-m.done.length,t=left>0?"The real game starts when everybody is done. Waiting on "+left+(left===1?" more person.":" more people."):"Here we go!",key="w"+m.k;
  if(!pane||pane.id!==key){closePane();const box=mk("div","wk wait"),p=mk("p","wk-say");box.style.setProperty("--wk-art",'url("tiles/'+m.g+'.jpg")');box.setAttribute("role","status");box.append(mk("h2","","You're ready"),p,btn("btn-chalk","Show me again",()=>{again=m.k;walk(m,pid,send)}));document.body.append(box);document.body.classList.add("wk-on");pane={id:key,box,p,key(){}}}
  if(pane.p.textContent!==t)pane.p.textContent=t;
}
let again=null;
function walk(m,pid,send){openPane({g:m.g,name:m.n,k:m.k,full:!!m.f||again===m.k,at:i=>send({k:m.k,i}),end(){again=null;sent={k:m.k};send({k:m.k,done:1});waitPane(Object.assign({},m,{done:m.done.includes(pid)?m.done:m.done.concat(pid)}),pid,send)}})}
/* Called with every state from the TV. m: {g, n, k, all, done:[pid]} or null */
function phone(m,pid,send){
  if(!m||!has(m.g)){again=null;if(pane&&(pane.id||pane.o.k))closePane();return}
  if(pane&&!pane.id&&pane.o.k===m.k)return;
  if(m.done.includes(pid)||sent&&sent.k===m.k){if(!m.done.includes(pid))send({k:m.k,done:1});if(again!==m.k)waitPane(m,pid,send);return}
  walk(m,pid,send);
}
/* the "?" on a phone */
function open(g,name){if(!has(g)||pane)return;fx("tap");openPane({g,name,k:null,full:1,end(){}})}

/* ---------- on the TV ---------- */
let W=null;
const knows=(g,p)=>(A.store.get("walked",{})[g]||[]).includes(A.whoKey(p.av,p.name));
const learn=(g,p)=>{const w=A.store.get("walked",{}),k=A.whoKey(p.av,p.name);if((w[g]=w[g]||[]).includes(k))return;w[g].push(k);A.store.set("walked",w)};
/* Is there anybody in the room who hasn't tried this game's controls? Then they do that first, and `then` runs after. true = it took over. */
function gate(then,force){
  const H=A.H,g=H&&H.game;if(W||!H||!has(g))return !!W;const all=A.people();if(!all.length||!force&&all.every(p=>knows(g,p)))return false;
  const list=ready(g,force),name=A.name(g),box=mk("div","wk-tv");box.setAttribute("role","dialog");box.setAttribute("aria-label","Practice for "+name);box.style.setProperty("--wk-art",'url("tiles/'+g+'.jpg")');
  const txt=mk("div","wk-tv-txt"),eye=mk("p","wk-eye",name),ph=mk("div","wk-tv-phone"),scr=mk("div","wk-tv-scr"),fig=mk("div","wk-tv-fig"),cap=mk("p","wk-tv-cap"),row=mk("div","wk-tv-who"),note=mk("p","wk-tv-note"),h=mk("h2","","Look at your phone");
  eye.append(mk("small","",LABEL));ph.append(scr);fig.append(mk("p","wk-tv-help","Stuck? Do this:"),ph,cap);txt.append(eye,h,mk("p","wk-tv-say",goal(g)),row);
  const foot=mk("div","wk-tv-foot"),go=btn("btn-big",force?"Done practicing":"Skip practice, start now",()=>end(true));foot.append(note,go);box.append(txt,fig,foot);document.body.append(box);
  W={H,g,name,list,k:"w"+Date.now().toString(36),then,box,row,note,force:!!force,at:{},done:{},t0:Date.now(),half:0,all:0,show:-1,stopDemo(){},demo(i){if(i===W.show)return;W.show=i;W.stopDemo();cap.textContent=list[i].t;W.stopDemo=demo(list[i],scr)}};
  if(!force)all.forEach(p=>{if(knows(g,p))W.done[p.pid]=1});
  W.iv=setInterval(tick,300);fx("whoosh");crew();A.broadcast();go.focus({preventScroll:true});return true;
}
function crew(){
  const all=A.people(),n=W.list.length,late=all.filter(p=>!W.done[p.pid]).map(p=>W.at[p.pid]||0);W.demo(late.length?Math.max(0,Math.min(...late,n)-1):Math.max(0,W.show));
  const key=all.map(p=>p.pid+(W.done[p.pid]?"d":W.at[p.pid]||0)).join();if(W.row._k===key)return;W.row._k=key;W.row.textContent="";
  all.forEach(p=>{const e=mk("div","wk-p"+(W.done[p.pid]?" ok":"")),f=A.face(p,W.done[p.pid]?"win":"think");if(f)e.append(f);e.append(mk("b","",p.name),mk("small","",W.done[p.pid]?"✓ Ready":W.at[p.pid]?"Step "+W.at[p.pid]+" of "+n:"Not started yet"));W.row.append(e)});
}
function tick(){
  if(!W)return;if(A.H!==W.H||A.mode!=="host"||W.H.game!==W.g)return stop();
  const all=A.people(),n=all.filter(p=>W.done[p.pid]).length,now=Date.now();if(all.length!==W.all){W.all=all.length;A.broadcast()}crew();
  if(all.length&&n===all.length){if(!W.full)W.full=now;if(now-W.full>PAUSE)return end()}else W.full=0;
  if(n*2>=all.length&&n){if(!W.half)W.half=now}else W.half=0;
  const by=Math.min(W.t0+LONGEST*1000,W.half?W.half+HALF*1000:Infinity),left=Math.ceil((by-now)/1000);if(left<=0)return end();
  const t=n===all.length&&n?"Everybody's ready!":left<=20?"Starting in "+left:"The real game starts when everybody's ready.";if(W.note.textContent!==t)W.note.textContent=t;
}
function clear(){const w=W;W=null;clearInterval(w.iv);w.stopDemo();w.box.remove();return w}
function stop(){if(!W)return;clear();if(A.H)A.broadcast()}
/* However it ends, everybody who was here has had their chance: it never comes up twice by itself. */
function end(){const w=clear();A.people().forEach(p=>learn(w.g,p));A.broadcast();A.after();if(w.then)w.then()}
function act(p){
  if(!W||!p||p.k!==W.k||!A.people().some(q=>q.pid===p.pid))return;
  if(p.done){if(W.done[p.pid])return;W.done[p.pid]=1;fx("pop");A.broadcast()}else W.at[p.pid]=Math.max(0,Math.min(9,Number(p.i)||0));crew();
}
const pub=()=>W?{g:W.g,n:W.name,k:W.k,f:W.force?1:undefined,all:A.people().length,done:Object.keys(W.done).filter(id=>A.people().some(p=>p.pid===id))}:null;
/* The finger on the TV: does one step, over and over. Returns how to stop it. */
function demo(step,scr){
  let live=true,raf=0,tms=[];const wait=ms=>new Promise(r=>tms.push(setTimeout(r,ms)));
  const hand=mk("div","wk-hand");
  const point=(e,x,y)=>{const a=scr.getBoundingClientRect(),b=e.getBoundingClientRect();hand.style.transform=`translate(${b.left-a.left+b.width*(x==null?.5:x)}px,${b.top-a.top+b.height*(.5+(y||0))}px)`};
  const drag=q=>new Promise(r=>{const t0=performance.now(),e=q.at(),b=e.getBoundingClientRect(),a=scr.getBoundingClientRect(),x0=b.left-a.left,y0=b.top-a.top;const f=now=>{if(!live)return;const k=Math.min(1,(now-t0)/1200),s=k*k*(3-2*k);hand.style.transform=`translate(${x0+b.width*(q.x?q.x(s):.5)}px,${y0+b.height*(.5+(q.y?q.y(s):0))}px)`;q.drag(s);k<1?raf=requestAnimationFrame(f):r()};raf=requestAnimationFrame(f)});
  (async()=>{while(live){
    const w=make(step),st=mk("div","wk-stage");st.append(w.box);scr.textContent="";scr.append(st,hand);hand.className="wk-hand";hand.style.transform=`translate(${scr.clientWidth/2}px,${scr.clientHeight+60}px)`;scr.inert=true;tms=[];await wait(900);
    for(const q of w.script){if(!live)return;point(q.at(),q.x?q.x(0):null,0);await wait(850);if(!live)return;hand.classList.add("tap");
      if(q.drag)await drag(q);else if(q.hold){q.down();await wait(q.hold);if(!live)return;q.up()}else{await wait(160);if(!live)return;q.run()}
      if(!live)return;hand.classList.remove("tap");await wait(650)}
    await wait(2200)}})().catch(()=>{});
  return ()=>{live=false;cancelAnimationFrame(raf);tms.forEach(clearTimeout)};
}
return {init(a){A=a},gate,act,pub,stop,phone,open,close:closePane,has,playing:()=>!!W};
})();
