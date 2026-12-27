/* Get Off My Lawn on a phone: the yard through your own eyes. The TV game and lawn.html (practice, no TV) both use it.
   Drag to look around, use the round pad to walk, tap a Nodder to throw your slipper, tap a glowing drop to grab it, pick a plant and tap the grass to grow it.
   The question button is the other way to get juice. The Map button shows the whole yard from above, and is all there is on a phone that can't draw 3D.
   What people do goes out as a short numbered list, and stays on it until the TV says it heard, because a message can get lost on the way (link.js). */
(function(){
"use strict";
const LW=window.GN_LAWN,SIM=window.GN_LAWNSIM,A=window.GN_LAWNART,{W,H,PLANTS,PK}=LW,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(c,x)=>{const b=mk("button",c,x);b.type="button";return b};
const shuf=l=>{const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},rnd=n=>Math.floor(Math.random()*n);
/* ---------- the questions, out of Run the Block's box ---------- */
const TOPICS=[["mix","Everything"],["snow","Easy"],["schools","School"],["lab","Science"],["numbers","Numbers"],["culture","Culture"],["tour","World"]];
function quizzer(topic){
  const all=(window.GN_TRIVIA&&(GN_TRIVIA.ALL||GN_TRIVIA.CATS))||{},l=((window.GN_TRIVIA&&GN_TRIVIA.LEVELS)||[]).find(q=>q.id===topic),ids=(l&&Array.isArray(l.cats)&&l.cats[0]!=="*"?l.cats:Object.keys(all)).filter(k=>all[k]),used=new Set();let bag=[];
  const four=(a,pool)=>{const o=shuf([a,...shuf([...new Set(pool)].filter(x=>x!==a)).slice(0,3)]);return {o,a:o.indexOf(a)}},pairs=s=>s.split("|").map(q=>{const i=q.indexOf(":");return [q.slice(0,i),q.slice(i+1)]});
  const one=()=>{
    if(!ids.length){const a=2+rnd(9),b=2+rnd(9);return Object.assign({p:a+" × "+b,big:1,c:"Quick Math"},four(String(a*b),[a*b+1,a*b-1,a*b+a,a*b+10].map(String)))}
    if(!bag.length)bag=shuf(ids);const k=bag.pop(),C=all[k],c=C.name,fresh=n=>{let f=[...Array(n).keys()].filter(i=>!used.has(k+i));if(!f.length){[...Array(n).keys()].forEach(i=>used.delete(k+i));f=[...Array(n).keys()]}const i=f[rnd(f.length)];used.add(k+i);return i};
    if(C.kind==="quiz"){const [q,a,w]=C.qs[fresh(C.qs.length)];return Object.assign({p:q,c},four(a,w))}
    if(C.kind==="text"){const P=pairs(C.pairs),[q,a]=P[fresh(P.length)];return Object.assign({p:C.ask(q),c},four(a,P.map(x=>x[1])))}
    if(C.kind==="emoji"||C.kind==="emojiText"){const P=C.kind==="emoji"?C.items:pairs(C.pairs),[q,a]=P[fresh(P.length)];return Object.assign({p:q,big:1,c},four(a,P.map(x=>x[1])))}
    if(C.kind==="letter"){const w=C.words.split("|"),s=w[fresh(w.length)],i=rnd(s.length);return Object.assign({p:s.slice(0,i)+"_"+s.slice(i+1),big:1,c},four(s[i],"ABCDEFGHIKLMNOPRSTUW".split("")))}
    const op=rnd(3),a=op===2?2+rnd(11):5+rnd(45),b=op===2?2+rnd(11):op===1?1+rnd(a-1):5+rnd(45),r=op===2?a*b:op===1?a-b:a+b;return Object.assign({p:a+" "+["+","−","×"][op]+" "+b,big:1,c},four(String(r),[r+1,r-1,r+10,r+2,r-2,r+3].filter(x=>x>=0).map(String)));
  };
  return ()=>{for(let i=0;i<9;i++){const q=one();if(q.o.length===4&&q.a>=0)return q}return one()};
}
/* ---------- the yard from above, street at the top ---------- */
function map(){
  const el=mk("div","lw-map"),cv=mk("canvas"),g=cv.getContext("2d");el.append(cv);let sz=[0,0],L=null,side=false;
  /* on a wide screen the map lies on its side, with the street on the right */
  const spot=(px,py)=>{const r=cv.getBoundingClientRect();return side?[(px-r.left)/r.width*(W+1.4)-.7,(py-r.top)/r.height*H-.5]:[(r.bottom-py)/r.height*(W+1.4)-.7,(px-r.left)/r.width*H-.5]};
  const cellAt=(px,py)=>{const [x,z]=spot(px,py),c=Math.floor(x),q=Math.floor(z+.5);return c>=0&&c<W&&q>=0&&q<H?c+q*W:-1};
  return {el,cv,stage(id){L=LW.get(id)},cellAt,
    pick(px,py,s){const [x,z]=spot(px,py);let b=null,d=.62;s.drops.forEach(q=>{const k=Math.hypot(q.x-x,q.z-z);if(k<d){d=k;b={k:"drop",id:q.id}}});if(b)return b;d=.8;s.foes.forEach(q=>{const k=Math.hypot(q.x-x,(q.k==="yawn"?z:q.r)-z);if(k<d){d=k;b={k:"foe",id:q.id}}});const key=cellAt(px,py);if(b){b.key=key;return b}return key>=0?{k:"cell",key}:null},
    draw(s,me){
      const w=el.clientWidth,h=el.clientHeight,k=Math.min(2,window.devicePixelRatio||1);if(!w||!h||!L)return;side=w>h*1.15;
      const long=side?w:h,wide=side?h:w,ch=Math.min(long/(W+1.4),wide/H*1.3),cw=Math.min(wide/H,ch*1.5),ll=ch*(W+1.4),ww=cw*H,CW=side?ll:ww,CH=side?ww:ll;if(sz[0]!==CW||sz[1]!==CH){sz=[CW,CH];cv.width=CW*k;cv.height=CH*k;cv.style.width=CW+"px";cv.style.height=CH+"px"}
      const at=(x,z)=>side?[(x+.7)*ch,(z+.5)*cw]:[(z+.5)*cw,ll-(x+.7)*ch],box=(x0,z0,x1,z1)=>{const p=at(x0,z0),q=at(x1,z1);g.fillRect(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(q[0]-p[0])+1,Math.abs(q[1]-p[1])+1)},dot=(x,z,r,c,o)=>{const p=at(x,z);g.beginPath();g.arc(p[0],p[1],r,0,7);g.fillStyle=c;g.fill();if(o){g.lineWidth=2.5;g.strokeStyle=o;g.stroke()}};
      g.setTransform(k,0,0,k,0,0);g.fillStyle=L.look[2];box(W,-.5,W+.7,H-.5);g.fillStyle="#9c5f35";box(-.7,-.5,0,H-.5);
      for(let r=0;r<H;r++)for(let c=0;c<W;c++){g.fillStyle=(r+c)%2?L.look[0]:L.look[1];box(c,r-.5,c+1,r+.5);if(s.frost[r]){g.fillStyle="rgba(220,245,255,.5)";box(c,r-.5,c+1,r+.5)}}
      const u=Math.min(cw,ch),z=u*.98;s.cats.forEach((v,r)=>{if(v)dot(-.35,r,u*.17,"#ff6ab0","#15130e")});
      s.plants.forEach(p=>{const q=z*[0,.84,.95,1.06][p.s],[x,y]=at(p.c+.5,p.r);g.drawImage(A.plant(p.k,p.z?2:0),x-q/2,y-q/2,q,q);if(p.s>1){g.fillStyle="#ffe04a";g.font="700 "+z*.26+"px sans-serif";g.fillText("★".repeat(p.s-1),x+z*.1,y-z*.26)}});
      s.drops.forEach(q=>dot(q.x,q.z,u*.2,"#ffc84a","#15130e"));s.folk.forEach((q,i)=>{if(i!==me)dot(q.x,q.z,u*.15,"rgba(20,16,40,.7)")});if(s.folk[me])dot(s.folk[me].x,s.folk[me].z,u*.18,"#fff","#15130e");
      s.foes.slice().sort((a,b)=>b.x-a.x).forEach(f=>{const im=A.foe(f.k==="matt"&&!f.sh?"bare":f.k,f.id%6,0,0),q=z*(f.k==="yawn"?2.3:f.k==="recl"?1.5:1.3),iw=q*im.width/im.height,[x,y]=at(f.x,f.k==="yawn"?2:f.r);g.drawImage(im,x-iw/2,y-q*.6,iw,q);if(f.hp<1){g.fillStyle="#15130e";g.fillRect(x-z*.32,y-q*.62,z*.64,5);g.fillStyle="#7dff8a";g.fillRect(x-z*.32,y-q*.62,z*.64*f.hp,5)}});
    }};
}
/* ---------- one seat ---------- o: {post(message), fx(name), skin, color, quiz, topic, reach} */
function seat(o){
  const box=mk("div","lw-phone"),stage=mk("div","lw-stage"),hud=mk("div","lw-hud"),top=mk("div","lw-top"),juice=mk("span","lw-juice"),jn=mk("b","","0"),lights=mk("span","lw-lights"),wave=mk("span","lw-wave"),mapB=btn("lw-mapb","Map"),hint=mk("p","lw-hint"),big=mk("div","lw-big"),red=mk("div","lw-red");
  const pad=mk("div","lw-pad"),knob=mk("i"),thr=btn("lw-throw"),dots=mk("span","lw-dots"),ask=btn("lw-ask"),tray=mk("div","lw-tray"),panel=mk("div","lw-quiz"),nap=mk("div","lw-nap"),call=mk("div","lw-call"),wait=mk("div","lw-wait"),hand=mk("img","lw-hand");
  juice.append(mk("i"),jn);juice.setAttribute("aria-label","Juice");hint.setAttribute("role","status");big.setAttribute("role","status");wait.setAttribute("role","status");pad.append(knob);pad.setAttribute("aria-hidden","true");thr.append(mk("b","","Throw"),dots);hand.src=A.hand(o.skin||A.SKIN[0],o.color||"#ffd23a").toDataURL();hand.alt="";
  top.append(juice,lights,wave,mapB);panel.hidden=nap.hidden=call.hidden=wait.hidden=true;hud.append(red,hand,top,big,hint,pad,ask,thr,tray,panel,call,nap,wait);box.append(stage,hud);
  const me={x:-.8,z:2,yaw:0,pitch:innerHeight>innerWidth?-.3:-.22,step:0},evs=[];let view=null,mp=map(),flatOnly=false,mapOn=false,s=null,mine=null,idx=0,n=0,raf=0,last=0,pick=null,hand_=[],stageId="",heard=0,sentAt=0,sentS="",next=null,q=null,qLock=0,called=0,napT=0,joy=null,keys={},lastDraw=0,fresh=false,topic=o.topic,done=false,taps=0,said=0,coach=0;
  const fx=k=>o.fx&&o.fx(k),say=(t,ms)=>{big.textContent=t;big.classList.remove("in");void big.offsetWidth;big.classList.add("in");clearTimeout(say.t);say.t=setTimeout(()=>big.classList.remove("in"),ms||1500)},tip=(t,ms)=>{hint.textContent=t;hint.classList.add("in");said=performance.now()+(ms||2200)};
  const send=(k,a,b)=>{if(evs.length<12){evs.push([++n,k,a==null?0:a,b==null?0:b]);flush(true)}};
  function flush(now){const t=performance.now();if(!now&&t-sentAt<95)return;const m={p:[Math.round(me.x*100),Math.round(me.z*100),Math.round(me.yaw*10)]};if(evs.length)m.e=evs.slice(0,8);const j=JSON.stringify(m);if(j===sentS&&t-sentAt<900)return;sentS=j;sentAt=t;o.post(m)}
  /* ---------- tray ---------- */
  const cards={};
  function deal(){tray.textContent="";hand_.forEach(k=>{const b=btn("lw-card"),i=mk("img");A.show(i,()=>A.src(k));i.alt="";b.append(i,mk("b","",PLANTS[k].cost));b.setAttribute("aria-label",PLANTS[k].n+", "+PLANTS[k].cost+" juice. "+PLANTS[k].say);b.onclick=()=>choose(pick===k?null:k);tray.append(b);cards[k]=b})}
  function choose(k){pick=k;fx("tap");hand_.forEach(q=>{cards[q].classList.toggle("on",q===k);cards[q].setAttribute("aria-pressed",q===k)});if(k)tip(PLANTS[k].n+". "+PLANTS[k].say+(mine&&mine[0]<PLANTS[k].cost?". Needs "+(PLANTS[k].cost-mine[0])+" more juice":". Tap a square"),3200)}
  /* ---------- doing things ---------- */
  function tapCell(key){
    if(!s||key<0)return;const have=s.plants.find(p=>p.key===key);if(!pick){tip(have?PLANTS[have.k].n+(have.s>1?", size "+have.s:"")+". "+PLANTS[have.k].say:"Pick a plant below first");return}
    const c=PLANTS[pick].cost;if(mine[0]<c){fx("no");tip("Needs "+(c-mine[0])+" more juice. "+(o.quiz?"Answer a question or grab a drop":"Grab the glowing drops"));return}
    if(have&&have.k!==pick){fx("no");tip("Something's growing there already");return}if(have&&(have.s>=3||pick==="pepper")){fx("no");tip("That one's as big as it gets");return}
    send("plant",PK.indexOf(pick),key);mine[0]-=c;fx("plant");fresh=true;
  }
  let shot=0;function toss(id){const t=performance.now();if(!s||t-shot<230)return;if(mine[1]<1){fx("no");tip("Out of slippers. Give it a second");return}shot=t;mine[1]--;send("throw",id);if(view)view.thrown(-1,id,s.wet,true);hand.classList.remove("go");void hand.offsetWidth;hand.classList.add("go");fx("throw")}
  function auto(){if(!s)return;const l=s.foes.filter(f=>f.x<8.3).map(f=>{const dx=f.x-me.x,dz=(f.k==="yawn"?0:f.r-me.z);return {f,d:Math.hypot(dx,dz*1.5)+(f.sh&&me.x<f.x?4:0)}}).sort((a,b)=>a.d-b.d)[0];if(l)toss(l.f.id);else tip("Nobody close enough yet")}
  function tap(px,py){if(!s||nap_())return;const h=mapOn||!view?mp.pick(px,py,s):view.pick(px,py);if(!h)return;if(h.k==="drop"){send("drop",h.id);fx("grab");s.drops=s.drops.filter(d=>d.id!==h.id)}else if(h.k==="foe"&&!(pick&&mapOn&&h.key>=0&&mine[0]>=PLANTS[pick].cost&&!s.plants.some(p=>p.key===h.key)))toss(h.id);else tapCell(h.key)}
  const nap_=()=>!!(mine&&mine[2]>0);
  /* ---------- looking and walking ---------- */
  let look=null;stage.addEventListener("pointerdown",e=>{if(look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,far:0};try{stage.setPointerCapture(e.pointerId)}catch(_){}});
  stage.addEventListener("pointermove",e=>{if(!look||e.pointerId!==look.id)return;look.far=Math.max(look.far,Math.hypot(e.clientX-look.x0,e.clientY-look.y0));if(look.far>9&&!mapOn){me.yaw+=(e.clientX-look.x)*.0055;me.pitch=clamp(me.pitch+(e.clientY-look.y)*.004,-1,.45)}look.x=e.clientX;look.y=e.clientY});
  const up=e=>{if(!look||e.pointerId!==look.id)return;const l=look;look=null;if(e.type==="pointerup"&&l.far<=9)tap(e.clientX,e.clientY)};stage.addEventListener("pointerup",up);stage.addEventListener("pointercancel",up);
  const jm=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),d=Math.max(1,Math.hypot(x,y));joy={id:e.pointerId,x:x/d,y:y/d};knob.style.transform=`translate(${joy.x*30}px,${joy.y*30}px)`};
  pad.addEventListener("pointerdown",e=>{jm(e);try{pad.setPointerCapture(e.pointerId)}catch(_){}});pad.addEventListener("pointermove",e=>{if(joy&&e.pointerId===joy.id)jm(e)});["pointerup","pointercancel"].forEach(k=>pad.addEventListener(k,e=>{if(joy&&e.pointerId===joy.id){joy=null;knob.style.transform=""}}));
  const kd=e=>{if(!box.isConnected||e.metaKey||e.ctrlKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)){keys[k]=e.type==="keydown";e.preventDefault()}else if(e.type==="keydown"&&!e.repeat){if(k===" "&&e.target.tagName!=="BUTTON"){e.preventDefault();auto()}else if(k==="q"&&o.quiz)toggleQ();else if(k==="m")mapB.click();else if(+k>=1&&hand_[+k-1])choose(hand_[+k-1])}};
  addEventListener("keydown",kd);addEventListener("keyup",kd);
  function walk(dt){let x=0,y=0;if(joy){x=joy.x;y=joy.y}if(keys.a||keys.arrowleft)x-=1;if(keys.d||keys.arrowright)x+=1;if(keys.w||keys.arrowup)y-=1;if(keys.s||keys.arrowdown)y+=1;const d=Math.hypot(x,y);if(d<.18||nap_()||s&&s.hold)return;const v=4.1*Math.min(1,d)/d,a=mapOn?0:me.yaw,wx=(x*Math.cos(a)+y*Math.sin(a))*v*dt,wz=(-x*Math.sin(a)+y*Math.cos(a))*v*dt;me.z=clamp(me.z+wx/1.75,-.5,H-.5);me.x=clamp(me.x-wz/1.6,-1.1,W-.35);me.step+=dt*Math.min(1,d)}
  /* ---------- questions ---------- */
  function newQ(){q=next();panel.textContent="";const h=mk("div","lw-qh"),x=btn("lw-x","Close");x.onclick=toggleQ;h.append(mk("span","",q.c||"Question"),mk("b","",mine&&mine[3]>1?mine[3]+" in a row!":"+50 juice"),x);const p=mk("p",q.big?"big":"",q.p),g=mk("div","lw-opts");q.o.forEach((t,i)=>{const b=btn("",t);b.onclick=()=>answer(i,g);g.append(b)});panel.append(h,p,g)}
  function answer(i,g){if(qLock)return;qLock=1;const ok=i===q.a;[...g.children].forEach((b,k)=>{b.disabled=true;if(k===q.a){b.classList.add("yes");b.textContent="✓ "+b.textContent}else if(k===i){b.classList.add("no");b.textContent="✗ "+b.textContent}});send("quiz",ok?1:0);fx(ok?"right":"wrong");if(ok)say("+"+(50+Math.min(25,(mine?mine[3]:0)*5))+" juice",900);setTimeout(()=>{qLock=0;if(!panel.hidden)newQ()},ok?1150:2900)}
  function toggleQ(){if(!o.quiz)return;panel.hidden=!panel.hidden;box.classList.toggle("asking",!panel.hidden);if(!panel.hidden&&!qLock)newQ();fx("tap")}
  ask.append(mk("b","","?"),mk("span","","Get juice"));ask.onclick=toggleQ;ask.hidden=!o.quiz;thr.onclick=auto;mapB.onclick=()=>{if(flatOnly)return;mapOn=!mapOn;show();fx("tap")};
  function show(){const m=mapOn||!view;mp.el.hidden=!m;if(view)view.el.hidden=m;box.classList.toggle("maps",m);mapB.textContent=m?"Yard":"Map";mapB.hidden=flatOnly}
  /* ---------- the Wake-up Call ---------- */
  function ring(c){if(!c){if(!call.hidden){call.hidden=true;called=0}return}if(called===c.id)return;called=c.id;call.hidden=false;call.textContent="";panel.hidden=true;box.classList.remove("asking");fx("call");const w=o.callQ&&o.callQ();
    if(w&&w.id===c.id&&w.p){const g=mk("div","lw-opts");call.append(mk("b","lw-ct","Wake-up Call!"),mk("p",w.big?"big":"",w.p),g);w.o.forEach((t,i)=>{const b=btn("",t);b.onclick=()=>{[...g.children].forEach((z,k)=>{z.disabled=true;if(k===w.a){z.classList.add("yes");z.textContent="✓ "+t_(z)}else if(k===i){z.classList.add("no");z.textContent="✗ "+t_(z)}});send("call",c.id,i===w.a?1:0);fx(i===w.a?"right":"wrong")};g.append(b)});const t_=z=>z.textContent}
    else{taps=0;const b=btn("lw-wake"),f=mk("i");b.append(f,mk("b","","WAKE UP!"),mk("span","","Tap fast"));b.onclick=()=>{taps++;fx("tap");f.style.height=Math.min(100,taps/14*100)+"%";if(taps===14){send("call",c.id,1);b.disabled=true;b.lastChild.textContent="You're loud! Keep watching"}};call.append(mk("b","lw-ct","Everybody holler!"),b)}}
  nap.append(mk("b","","You nodded off!"),mk("span","","Tap to wake up"));nap.addEventListener("pointerdown",()=>{const t=performance.now();if(t-napT<70)return;napT=t;send("nudge");fx("tap")});
  /* ---------- news from whoever keeps the rules ---------- s: read() · m: mine() */
  function news(x,m,i){
    const old=s,om=mine;s=x;idx=i;heard=performance.now();s.at=heard;if(!m)return;while(evs.length&&evs[0][0]<=m[4])evs.shift();mine=m;
    if(om){if(m[2]>0&&!(om[2]>0)){me.x=-.8;fx("nap")}if(m[3]!==om[3]&&!panel.hidden)0}if(old&&s.lives<old.lives){red.classList.remove("go");void red.offsetWidth;red.classList.add("go");fx("light");say(s.lives>0?"A light went out!":"The porch is dark",1800)}
    if(old&&s.phase==="wave"&&old.phase!=="wave")say(s.wave?"Wave "+(s.wave+1):"Here they come!",1600);if(old&&s.boss&&!old.boss)say("The Big Yawn!",2200);if(old&&s.phase==="rest"&&old.phase==="wave")say("They're awake! Breathe",1700);if(s.tw&&(!old||!old.tw))tip(LW.TWIST[s.tw.k][0],2800);
    jn.textContent=m[0];lights.textContent="●".repeat(s.lives)+"○".repeat(Math.max(0,(o.most||3)-s.lives));lights.setAttribute("aria-label",s.lives+" porch lights left");wave.textContent=s.phase==="prep"||s.phase==="rest"?"Next in "+s.left:s.boss?"Big Yawn "+s.boss+"%":"Wave "+(s.wave+1)+" of "+(LW.get(stageId).waves.length);
    const am=SIM.AMMO;if(dots.children.length!==am){dots.textContent="";for(let k=0;k<am;k++)dots.append(mk("i"))}[...dots.children].forEach((d,k)=>d.classList.toggle("on",k<m[1]));thr.firstChild.textContent=s.wet?"Balloon":"Throw";hand_.forEach(k=>cards[k].classList.toggle("poor",m[0]<PLANTS[k].cost));nap.hidden=!(m[2]>0);ring(s.call);coaching();
  }
  /* a nudge for somebody who hasn't done the next thing yet */
  function coaching(){const t=performance.now();if(t<said)return;hint.classList.remove("in");if(s.phase==="end"||s.call||nap_())return;if(t-coach<6500)return;
    const cheap=Math.min(...hand_.map(k=>PLANTS[k].cost)),l=!fresh&&mine[0]>=cheap?"Pick a plant below, then tap a square":!fresh&&o.quiz&&panel.hidden?"Tap ? and answer for juice":s.foes.some(f=>f.x<4.5)&&!shot?"Tap a Nodder to throw your slipper":s.drops.length&&mine[0]<cheap?"Grab the glowing drops for juice":"";if(l){coach=t;tip(l,3600)}}
  function loop(now){raf=requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;if(!box.isConnected||document.hidden)return;frame(now,dt)}
  function frame(now,dt){
    if(!s){return}walk(dt);flush();const quiet=now-heard>3500&&!done;if(quiet===wait.hidden){wait.hidden=!quiet;if(quiet)wait.textContent="Hold on. Waiting for the TV."}
    if(mapOn||!view){if(now-lastDraw>90){lastDraw=now;mp.draw(s,idx)}return}
    s.age=Math.min(.4,(now-s.at)/1000);const u=s.folk[idx];if(u){u.x=me.x;u.z=me.z}view.draw(s,{eye:me,aim:-1},dt,idx);
  }
  return {box,news,
    async open(){const v=window.GN_LAWN3D&&!o.flat?await GN_LAWN3D.open({phone:true}):null;view=v;flatOnly=!v;stage.append(mp.el);if(v)stage.append(v.el);show();return !!v},
    load(id,crew,i){if(stageId!==id){stageId=id;hand_=LW.get(id).hand;deal();mp.stage(id);if(view){view.reset();view.build(id)}next=quizzer(topic);const sp=Math.min(H-1,crew.length);me.z=crew.length<2?2:2-sp/2+i*sp/(crew.length-1)}idx=i;if(view)view.crew(crew)},
    start(){cancelAnimationFrame(raf);last=performance.now();heard=last;raf=requestAnimationFrame(loop)},frame,say,tip,end(){done=true},me,get view(){return view},get s(){return s},get mine(){return mine},choose,tapCell,toggleQ,toggleMap(){mapB.click()},answer:ok=>{const g=panel.querySelector(".lw-opts");if(g&&q)answer(ok?q.a:(q.a+1)%4,g)},
    close(){cancelAnimationFrame(raf);removeEventListener("keydown",kd);removeEventListener("keyup",kd);if(view)view.stop();view=null;box.remove()}};
}
/* what a phone sent, handed to the rules in order and only once */
function hear(S,pid,m){
  const u=S.d.ppl[pid];if(!u||!m||typeof m!=="object")return;if(Array.isArray(m.p))S.walk(pid,+m.p[0]/100,+m.p[1]/100,+m.p[2]/10);
  if(Array.isArray(m.e))m.e.slice(0,8).forEach(e=>{if(!Array.isArray(e)||!(e[0]>u.ack))return;u.ack=e[0];const k=String(e[1]),a=+e[2]||0,b=+e[3]||0;if(k==="plant")S.act(pid,"plant",PK[a],b);else if(["quiz","drop","throw","dig","call","nudge"].includes(k))S.act(pid,k,a,b)});
}
window.GN_LAWNSEAT={seat,hear,quizzer,map,TOPICS};
})();
