/* Get Off My Lawn: the rules. No drawing and no sound in here, so a computer can play it by itself (tools/lawn-check.js).
   The TV runs the one real yard. make() starts it, step(dt) moves it, act(pid, ...) is somebody doing something, and ev collects what happened for the TV to show.
   Everything that matters is in S.d, plain data, so a room that gets interrupted can be put back (keep, load).
   snap() is the yard in short form for the phones, and read() turns it back into something games/lawn3d.js can draw.
   Juice buys plants. It comes from right answers on the phone and from the glowing drops in the yard. With questions off there are more drops. */
(function(){
"use strict";
const L=window.GN_LAWN,{W,H,PLANTS,PK,FOES,FK,POWER,TWIST}=L,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),r1=v=>Math.round(v*10)/10;
const AMMO=6,SLIP=.95,REACH=6.5,SPEED=7,PREP=14,REST=9;
/* o: {order:[pid], stage, chances, quiz: true, feel: "easy"|"normal"|"hard", kit: {pid:{arm,cup}}, crew:{hedge}} */
function make(o){
  const st=L.get(o.stage),n=o.order.length,rnd=o.rnd||Math.random,hard=({easy:.7,normal:1,hard:1.3}[o.feel]||1)*(1.4+.12*Math.min(9,L.LIST.indexOf(st)));
  /* a bigger crew brings more juice and more hands, so more folks come, and they sleep deeper */
  const step=L.LIST.indexOf(st),fast=1.12+.03*Math.min(step,9),crowd=Math.min(2.7,(n===1?.95:1.2)+.13*n),deep=hard*(.33+.52*Math.pow(n,.95))/crowd*(n===1?.68:n===2?.9:1)*(o.quiz===false&&n<3?1-(n===1?.05:.02)*Math.min(step,9):1);
  const kit=p=>(o.kit||{})[p]||{};
  const d={t:0,stage:st.id,phase:"prep",left:PREP,wave:0,queue:[],plants:{},foes:[],shots:[],drops:[],lives:o.chances||3,cats:Array(H).fill(1),id:1,call:null,boss:0,yawnAt:0,asleep:0,tw:null,twAt:14,frost:[0,0,0,0,0],dropAt:2,woke:0,over:false,done:false,rush:0,balloon:0,
    ppl:Object.fromEntries(o.order.map((p,i)=>[p,{x:-.8,z:n<2?2:(i*(H-1)/Math.max(1,n-1))%H,a:0,j:Math.round(75+75/Math.sqrt(n)),am:AMMO,cd:0,nap:0,run:0,ack:0,dmg:0,got:0,right:0,asked:0,grown:0,woke:0,save:0}]))};
  const S={st,ev:[],quiz:o.quiz!==false,n,deep,get d(){return d},get over(){return d.over},get done(){return d.done},wait:0};
  const say=(...a)=>S.ev.push(a),cell=(c,r)=>c+r*W,at=(c,r)=>d.plants[cell(c,r)],near=(a,b)=>Math.abs(a-b);
  const has=k=>st.twist===k||st.twist==="all"&&k==="tide";
  const drop=(x,z,v)=>{if(d.drops.length<24)d.drops.push({id:d.id++,x:r1(x),z:r1(z),v,t:11})};
  function spawn(k,r,x){const F=FOES[k];if(r==null){/* lanes take turns, so nobody is buried */const c=Array(H).fill(0);d.foes.forEach(f=>{c[f.r]+=FOES[f.k].hp});const low=Math.min(...c);const l=c.map((v,i)=>[v,i]).filter(q=>q[0]<=low+12);r=l[Math.floor(rnd()*l.length)][1]}
    const hp=F.hp*deep*(k==="yawn"?st.boss*crowd:1);const f={id:d.id++,k,r,x:x==null?W+.9+rnd()*.5:x,hp,m:hp,sh:(F.sh||0)*deep,slow:0,hop:has("hop")&&k!=="recl"&&k!=="yawn"?1:0,held:0};d.foes.push(f);return f}
  function wave(){
    const l=st.waves[d.wave],q=[];l.forEach(([k,c])=>{const m=k==="recl"?Math.max(1,Math.round(c*Math.min(crowd,1.4)*.7)):Math.max(1,Math.round(c*crowd));for(let i=0;i<m;i++)q.push(k)});
    for(let i=q.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[q[i],q[j]]=[q[j],q[i]]}
    q.sort((a,b)=>(FOES[a].hp>40)-(FOES[b].hp>40));const span=26+d.wave*6;d.queue=q.map((k,i)=>({k,at:d.t+1+span*Math.pow(i/Math.max(1,q.length),.82)}));
    /* from the second wave on, a whole group picks one lane */
    if(d.wave){const r=Math.floor(rnd()*H),at=d.t+span*(.45+rnd()*.2),m=1+d.wave+Math.round(crowd);for(let i=0;i<m;i++)d.queue.push({k:"nod",at:at+i*.7,r,g:i===0?1:0});d.queue.sort((a,b)=>a.at-b.at)}
    d.phase="wave";say("wave",d.wave);if(d.wave===st.waves.length-1)say("last");
  }
  function hurt(f,dmg,pid,front){
    if(f.hp<=0)return;if(front&&f.sh>0){f.sh-=dmg;say("clank",f.id);if(f.sh<=0)say("shield",f.id);return}
    const q=Math.min(f.hp,dmg);f.hp-=dmg;if(d.ppl[pid])d.ppl[pid].dmg+=q;if(f.hp<=0){d.woke++;if(d.ppl[pid])d.ppl[pid].woke++;say("woke",f.id,pid,f.k,f.x,f.r);if(f.k==="yawn"){d.boss=0;d.foes.forEach(g=>{if(g!==f&&g.hp>0){g.hp=0;say("woke",g.id,pid,g.k,g.x,g.r)}});d.queue=[]}}
  }
  const inLane=(f,r)=>f.r===r||f.k==="yawn";
  const first=(r,x,far)=>{let b=null;d.foes.forEach(f=>{if(f.hp>0&&inLane(f,r)&&f.x>x-.2&&f.x<(far||W+.4)&&(!b||f.x<b.x))b=f});return b};
  /* ---------- plants ---------- */
  function grow(dt){
    for(const key in d.plants){
      const p=d.plants[key],P=PLANTS[p.k],c=+key%W,r=(+key-c)/W,pow=POWER[p.s]*(d.rush>0?2:1);
      if(p.hp<=0){delete d.plants[key];say("eaten",+key,p.k);continue}
      p.z=d.asleep>0||d.frost[r]>0||d.foes.some(f=>f.k==="snore"&&f.hp>0&&f.r===r&&near(f.x,c+.5)<1.7)?1:0;if(!P.each||p.z&&p.k!=="pepper")continue;p.cd-=dt;if(p.cd>0)continue;
      const go=e=>{p.cd=P.each*(e||1);p.f=(p.f||0)+1};
      if(p.k==="tea"){go(1/(.7+.3*p.s));if(d.phase!=="end")drop(c+.5+(rnd()-.5)*.5,r+(rnd()-.5)*.5,p.s>2?50:25)}
      else if(p.k==="pepper"){d.foes.forEach(f=>{if(inLane(f,r))hurt(f,P.dmg*pow*Math.max(1,deep*.8),p.o)});say("fire",r);delete d.plants[key]}
      else if(p.k==="okra"||p.k==="snow"){if(first(r,c+.3)){go();d.shots.push({r,x:c+.7,k:p.k==="snow"?1:0,dmg:P.dmg*pow,o:p.o});say("pop",+key,p.k)}else p.cd=.15}
      else if(p.k==="mango"){const f=first(r,c+.8);if(f){go();const x=f.x-(f.held?0:FOES[f.k].v*.9);d.shots.push({r,x,k:2,dmg:P.dmg*pow,o:p.o,t:.9,from:c+.5});say("lob",+key)}else p.cd=.2}
      else if(p.k==="hose"){const l=d.foes.filter(f=>f.hp>0&&f.r===r&&f.k!=="yawn"&&f.x>c&&f.x<c+3.6);if(l.length){go();l.forEach(f=>{hurt(f,P.dmg*pow,p.o);f.x=Math.min(W+.6,f.x+(f.k==="recl"?.35:.85)*(.8+.2*p.s))});say("spray",+key)}else p.cd=.25}
      else if(p.k==="boom"){const l=d.foes.filter(f=>f.hp>0&&near(f.x,c+.5)<1.9&&(f.k==="yawn"||near(f.r,r)<1.6));if(l.length){go();l.forEach(f=>hurt(f,P.dmg*pow,p.o));say("bass",+key)}else p.cd=.2}
    }
    d.shots=d.shots.filter(s=>{
      if(s.k===2){s.t-=dt;if(s.t>0)return true;d.foes.forEach(f=>{if(f.hp>0&&(f.k==="yawn"?near(f.x,s.x)<1.4:f.r===s.r&&near(f.x,s.x)<.95))hurt(f,s.dmg,s.o)});say("splat",s.x,s.r);return false}
      const x0=s.x;s.x+=SPEED*dt;const f=first(s.r,x0,s.x+.15);if(!f)return s.x<W+1;hurt(f,s.dmg,s.o,1);if(s.k===1&&f.k!=="yawn")f.slow=3.2;say("hit",f.id);return false;
    });
  }
  /* ---------- the Nodders ---------- */
  function shuffle(dt){
    const tide=has("tide")&&d.tw&&d.tw.on&&d.tw.k==="tide";
    d.foes=d.foes.filter(f=>{
      if(f.hp<=0)return false;const F=FOES[f.k];f.slow=Math.max(0,f.slow-dt);f.held=0;if(f.stun>0){f.stun-=dt;f.held=1;return true}
      if(f.k==="yawn"){if(f.x>5.4)f.x-=F.v*dt*(f.x>7.4?9:1);return true}
      let v=F.v*fast*(f.slow>0?.45:1)*(tide&&f.x>5.8?.35:1);
      const c=Math.floor(f.x-.32),p=c>=0&&c<W&&f.x-.32-c<1?at(c,f.r):null;
      if(p&&f.k!=="dream"&&p.k!=="pepper"&&f.x-(c+.5)<.85&&f.x>c+.2){
        if(f.hop){f.hop=0;f.x-=1.1;say("hop",f.id);return true}
        f.held=1;v=0;p.hp-=F.bite*Math.pow(deep,.6)*dt*(f.slow>0?.5:1);
      }
      f.x-=v*dt;
      /* close enough to breathe on somebody: they nod off for a moment */
      for(const q in d.ppl){const u=d.ppl[q];if(!u.nap&&u.x>-.5&&!(u.safe>0)&&near(u.x,f.x)<.42&&near(u.z,f.r)<.45){u.nap=3;u.x=-.8;say("nap",q)}}
      if(f.x<-.15){
        if(d.cats[f.r]){d.cats[f.r]=0;say("cat",f.r);d.foes.forEach(g=>{if(g.r===f.r&&g.k!=="yawn"){const h=g.k==="recl"&&g!==f?g.m*.6:g.hp;g.hp-=h;if(g.hp<=0){d.woke++;say("woke",g.id,"",g.k,g.x,g.r)}}});return f.hp>0}
        d.lives=Math.max(0,d.lives-1);say("light",d.lives,f.r);if(d.lives<=0){d.over=true;d.phase="end"}
        return false;
      }
      return true;
    });
  }
  /* ---------- the one thing each place does ---------- */
  const KINDS=st.twist==="all"?["wind","ice","beat","tide"]:TWIST[st.twist]?[st.twist]:[];
  function twist(dt){
    d.rush=Math.max(0,d.rush-dt);d.balloon=Math.max(0,d.balloon-dt);
    d.frost=d.frost.map((v,r)=>{if(v<=0)return 0;const warm=o.order.some(q=>Math.round(d.ppl[q].z)===r&&d.ppl[q].x>-.6&&!d.ppl[q].nap);const w=v-dt*(warm?5:1);if(w<=0)say("thaw",r);return Math.max(0,w)});
    if(!KINDS.length||d.phase==="prep")return;const w=d.tw;
    if(!w){d.twAt-=dt;if(d.twAt<=0){const k=KINDS[Math.floor(rnd()*KINDS.length)],q={k,left:2.6,on:0};
        if(k==="bus")q.c=2+Math.floor(rnd()*4);if(k==="ice")q.r=Math.floor(rnd()*H);if(k==="glitch"){q.r=Math.floor(rnd()*H);q.b=(q.r+1+Math.floor(rnd()*(H-1)))%H}if(k==="wind")q.v=rnd()<.6?1:-1;d.tw=q;say("warn",TWIST[k][0],k)}return}
    w.left-=dt;
    if(!w.on){if(w.left>0)return;w.on=1;w.left=TWIST[w.k][2];say("twist",w.k,w.c==null?w.r:w.c);
      if(w.k==="ice")d.frost[w.r]=9;if(w.k==="beat")d.rush=8;if(w.k==="splash")d.balloon=8;
      if(w.k==="glitch")d.foes.forEach(f=>{if(f.k==="yawn")return;if(f.r===w.r)f.r=w.b;else if(f.r===w.b)f.r=w.r});
      if(w.k==="bus"){d.foes.forEach(f=>{if(near(f.x,w.c+.5)<.8&&f.k!=="yawn")hurt(f,14*deep,"")});for(let r=0;r<H;r++){const p=at(w.c,r);if(p)p.hp-=PLANTS[p.k].hp*.55*POWER[p.s]}o.order.forEach(q=>{const u=d.ppl[q];if(near(u.x,w.c+.5)<.7&&!u.nap){u.nap=2;u.x=-.8;say("nap",q)}})}
      return}
    if(w.k==="wind")d.foes.forEach(f=>{if(f.k!=="yawn"&&f.k!=="recl")f.x=Math.min(W+.6,f.x+w.v*(w.v>0?.55:.28)*dt)});
    if(w.k==="tide")for(let r=0;r<H;r++)for(let c=6;c<W;c++){const p=at(c,r);if(p)p.hp-=dt*1.1}
    if(w.left<=0){d.tw=null;d.twAt=TWIST[w.k][1]*(.8+rnd()*.4)}
  }
  /* ---------- the Big Yawn ---------- */
  function boss(dt){
    const b=d.foes.find(f=>f.k==="yawn"&&f.hp>0);d.asleep=Math.max(0,d.asleep-dt);if(!b)return;
    if(d.call){d.call.left-=dt;const l=Object.values(d.call.in),all=S.voters?S.voters():o.order;if(d.call.left<=0||all.every(p=>d.call.in[p]!=null)){const ok=l.filter(v=>v>=1).length,need=Math.max(1,Math.ceil(all.length/2)),won=ok>=need;say("called",won?1:0,ok,all.length);
        if(won){d.asleep=0;hurt(b,b.m*.17,"");d.foes.forEach(f=>{if(f!==b){hurt(f,6*deep,"");f.stun=2.5}});for(const p in d.call.in)if(d.call.in[p]>=1)d.ppl[p].dmg+=8*deep}else d.asleep=Math.min(d.asleep,1.5);d.call=null;d.yawnAt=d.t+15}return}
    if(d.t>d.yawnAt&&b.x<7.6){d.asleep=14;d.call={id:d.id++,left:13,in:{}};say("yawn",d.call.id)}
    b.next=(b.next==null?3:b.next)-dt;if(b.next<=0){b.next=Math.max(2.6,5.2/crowd);const l=st.waves[st.waves.length-1].map(q=>q[0]).filter(k=>k!=="recl");if(d.foes.length<8+n)spawn(rnd()<.6?"nod":l[Math.floor(rnd()*l.length)],null,b.x+.2)}
  }
  function flow(dt){
    if(d.phase==="prep"||d.phase==="rest"){d.left-=dt;if(d.left<=0)wave();return}
    if(d.phase!=="wave")return;
    while(d.queue.length&&d.queue[0].at<=d.t){const q=d.queue.shift();if(q.g)say("crowd",q.r);spawn(q.k,q.r)}
    if(d.queue.length||d.foes.some(f=>f.hp>0))return;
    if(d.wave<st.waves.length-1){d.wave++;d.phase="rest";d.left=REST;say("clear",d.wave);o.order.forEach(p=>{d.ppl[p].j+=25});return}
    if(!d.boss&&!d.met){d.met=1;d.boss=1;d.yawnAt=d.t+7;spawn("yawn",2,W+1.4);say("boss");return}
    d.done=true;d.phase="end";say("home");
  }
  S.step=dt=>{
    if(d.over||d.done||S.wait)return;d.t+=dt;flow(dt);if(d.over||d.done)return;twist(dt);grow(dt);shuffle(dt);boss(dt);
    /* drops: more of them for more people, and twice as many when there are no questions */
    d.dropAt-=dt;if(d.dropAt<=0){d.dropAt=(S.quiz?5.6:n<3?1.45+.2*n:2.6)/Math.pow(n,.72)*(.75+rnd()*.5);drop(rnd()*(W-1.5)+.3,rnd()*(H-1),25)}
    d.drops=d.drops.filter(q=>(q.t-=dt)>0);
    for(const p in d.ppl){const u=d.ppl[p];u.cd=Math.max(0,u.cd-dt);u.am=Math.min(AMMO+(kit(p).arm||0)*2,u.am+dt*.95);if(u.safe>0)u.safe-=dt;if(u.nap>0){u.nap=Math.max(0,u.nap-dt);if(!u.nap)u.safe=1.5}
      if(!u.nap)d.drops=d.drops.filter(q=>{if(near(q.x,u.x)<.55&&near(q.z,u.z)<.55){take(p,q);return false}return true})}
  };
  function take(p,q){const u=d.ppl[p],v=q.v+(kit(p).cup||0)*5;u.j+=v;u.got+=v;say("got",p,v,q.x,q.z)}
  /* what a person can do. Returns true if it happened, or a short word for why not */
  S.act=(p,k,a,b,c)=>{
    const u=d.ppl[p];if(!u||d.over||d.done)return "no";
    if(k==="nudge"){if(u.nap>0)u.nap=Math.max(.01,u.nap-.3);return true}
    if(k==="call"){if(d.call&&d.call.id===a&&d.call.in[p]==null){d.call.in[p]=b?1:0;u.asked++;if(b)u.right++;say("voted",p);return true}return "no"}
    if(k==="quiz"){if(!S.quiz||d.t-(u.qAt==null?-9:u.qAt)<1.1)return "no";u.qAt=d.t;u.asked++;if(a){u.run++;u.right++;const v=50+Math.min(25,(u.run-1)*5)+(kit(p).cup||0)*5;u.j+=v;say("right",p,v)}else{u.run=0;say("wrong",p)}return true}
    if(u.nap>0)return "nap";
    if(k==="drop"){const i=d.drops.findIndex(q=>q.id===a);if(i<0)return "gone";take(p,d.drops.splice(i,1)[0]);return true}
    if(k==="throw"){const f=d.foes.find(q=>q.id===a&&q.hp>0);if(!f)return "gone";if(u.am<1||u.cd>0)return "wait";const z=f.k==="yawn"?u.z:f.r;if(Math.hypot(f.x-u.x,z-u.z)>REACH+2)return "far";
      u.am--;u.cd=.22;const wet=d.balloon>0;say("throw",p,f.id,wet?1:0);const pw=SLIP*(1+(kit(p).arm||0)*.15)*Math.pow(deep,.4);
      if(wet)d.foes.forEach(g=>{if(g!==f&&g.hp>0&&near(g.r,f.r)<1.2&&near(g.x,f.x)<1.1)hurt(g,pw,p)});
      hurt(f,pw*(wet?1.8:1),p,u.x<f.x);return true}
    if(k==="plant"){const key=b|0,cc=key%W,r=(key-cc)/W,P=PLANTS[a];if(!P||!st.hand.includes(a)||key<0||key>=W*H)return "no";const have=d.plants[key];
      if(have&&have.k!==a)return "taken";if(have&&(have.s>=3||a==="pepper"))return "big";if(u.j<P.cost)return "broke";
      u.j-=P.cost;u.grown++;const s=have?have.s+1:1;d.plants[key]={k:a,s,o:p,hp:P.hp*POWER[s]*(1+.25*((o.crew||{}).hedge||0)),m:P.hp*POWER[s]*(1+.25*((o.crew||{}).hedge||0)),cd:a==="tea"?5:a==="pepper"?.9:.4,f:have?have.f:0,z:0};say("grow",key,a,s,p);return true}
    if(k==="dig"){const key=a|0,h=d.plants[key];if(!h)return "no";if(h.o!==p&&!(o.any&&o.any(h.o)))return "notyours";u.j+=Math.round(PLANTS[h.k].cost*h.s/2/5)*5;delete d.plants[key];say("dug",key,p);return true}
    return "no";
  };
  S.walk=(p,x,z,a)=>{const u=d.ppl[p];if(!u||u.nap>0)return;if(isFinite(x)&&isFinite(z)){u.x=clamp(x,-1.1,W-.3);u.z=clamp(z,-.6,H-.4)}if(isFinite(a))u.a=r1(a)};
  /* points: waking folks up counts most, then juice, then answers */
  S.pts=p=>{const u=d.ppl[p];return u?Math.round(u.dmg/deep*2+u.got/10+u.right*4+u.grown*2):0};
  S.keep=()=>JSON.parse(JSON.stringify(d));S.load=x=>{Object.keys(d).forEach(k=>{if(x[k]!==undefined)d[k]=x[k]});d.met=x.met};
  S.snap=()=>{const b=d.foes.find(f=>f.k==="yawn"&&f.hp>0);return {t:r1(d.t),p:d.phase[0],l:Math.ceil(d.left),w:d.wave,L:d.lives,c:d.cats.join(""),h:S.wait?1:0,
    g:Object.keys(d.plants).map(k=>{const p=d.plants[k];return [+k,PK.indexOf(p.k),p.s,Math.max(1,Math.round(p.hp/p.m*9)),p.z,p.f%100]}),
    f:d.foes.filter(f=>f.hp>0).map(f=>[f.id,FK.indexOf(f.k),f.r,Math.round(f.x*100),Math.max(1,Math.round(f.hp/f.m*20)),(f.sh>0?1:0)|(f.slow>0?2:0)|(f.held?4:0)|(f.stun>0?8:0)]),
    s:d.shots.slice(0,40).map(s=>s.k===2?[s.r,Math.round(s.x*10),2,Math.round(s.t*100),Math.round(s.from*10)]:[s.r,Math.round(s.x*10),s.k]),
    d:d.drops.map(q=>[q.id,Math.round(q.x*10),Math.round(q.z*10),q.v]),u:o.order.map(p=>{const u=d.ppl[p];return [Math.round(u.x*10),Math.round(u.z*10),u.a,u.nap>0?1:0]}),
    b:b?Math.max(1,Math.round(b.hp/b.m*100)):0,z:d.asleep>0?1:0,q:d.call?[d.call.id,Math.ceil(d.call.left),Object.keys(d.call.in).length]:0,
    k:d.tw?[d.tw.k,d.tw.on,d.tw.c==null?d.tw.r==null?-1:d.tw.r:d.tw.c,d.tw.b==null?-1:d.tw.b]:0,i:d.frost.map(v=>v>0?1:0).join(""),r:d.rush>0?1:0,o:d.balloon>0?1:0}};
  /* what only this person needs to know */
  S.mine=p=>{const u=d.ppl[p];return u?[u.j,Math.floor(u.am),r1(u.nap),u.run,u.ack,S.pts(p)]:null};
  return S;
}
/* the short form, spelled out again */
const read=s=>({t:s.t,phase:{p:"prep",r:"rest",w:"wave",e:"end"}[s.p],left:s.l,wave:s.w,lives:s.L,cats:[...s.c].map(Number),hold:!!s.h,boss:s.b,asleep:!!s.z,call:s.q?{id:s.q[0],left:s.q[1],n:s.q[2]}:null,tw:s.k?{k:s.k[0],on:s.k[1],at:s.k[2],b:s.k[3]}:null,frost:[...s.i].map(Number),rush:!!s.r,wet:!!s.o,
  plants:s.g.map(p=>({key:p[0],c:p[0]%W,r:Math.floor(p[0]/W),k:PK[p[1]],s:p[2],hp:p[3]/9,z:p[4],f:p[5]})),
  foes:s.f.map(f=>({id:f[0],k:FK[f[1]],r:f[2],x:f[3]/100,hp:f[4]/20,sh:f[5]&1,slow:f[5]&2,held:f[5]&4,stun:f[5]&8})),
  shots:s.s.map(q=>({r:q[0],x:q[1]/10,k:q[2],t:(q[3]||0)/100,from:(q[4]||0)/10})),drops:s.d.map(q=>({id:q[0],x:q[1]/10,z:q[2]/10,v:q[3]})),folk:s.u.map(u=>({x:u[0]/10,z:u[1]/10,a:u[2],nap:u[3]}))});

/* ---------- computer players: they answer, grab, throw and plant like somebody who has played twice ---------- */
function brain(S,p,skill){
  const m={q:4+Math.random()*3,g:2,t:1,b:2+Math.random()*2,c:0},sk=skill||.7;
  return dt=>{
    const d=S.d,u=d.ppl[p];if(!u)return;for(const k in m)m[k]-=dt;
    if(d.call&&d.call.in[p]==null){if(m.c<-20)m.c=3+Math.random()*5;else if(m.c<=0){S.act(p,"call",d.call.id,Math.random()<sk+.08);m.c=-99}}else m.c=-99;
    if(u.nap>0)return;
    if(S.quiz&&m.q<=0){m.q=6.5+Math.random()*3.5;S.act(p,"quiz",Math.random()<sk?1:0)}
    if(m.g<=0){m.g=((S.quiz?2.4:1.5)+Math.random())/sk;const q=d.drops[Math.floor(Math.random()*d.drops.length)];if(q)S.act(p,"drop",q.id)}
    const l=d.foes.filter(f=>f.hp>0&&!(f.sh>0)).sort((a,b)=>a.x-b.x);
    if(m.t<=0){m.t=.75+Math.random()*.6;if(l[0]&&l[0].x<6.6&&Math.random()<sk+.25){const f=l[Math.random()<.75?0:Math.min(l.length-1,1)];u.z+=clamp((f.k==="yawn"?u.z:f.r)-u.z,-1,1);S.act(p,"throw",f.id)}
      const cold=d.frost.findIndex(v=>v>0);if(cold>=0&&Math.random()<.5&&d.ppl[p].x<0){u.z=cold;u.x=-.3}else if(u.x>-.7)u.x=-.8}
    if(m.b<=0){m.b=(1+Math.random())/sk;const w=want(S,u);if(w)S.act(p,"plant",w[0],w[1])}
  };
}
/* what the yard needs most, for the computer players and for the hint on a phone */
function want(S,u){
  const d=S.d,hand=S.st.hand,can=k=>hand.includes(k)&&u.j>=PLANTS[k].cost,at=(c,r)=>d.plants[c+r*W],free=(r,cs)=>cs.find(c=>!at(c,r)),L_=[...Array(H).keys()];
  const all=Object.keys(d.plants).map(k=>({k:d.plants[k].k,s:d.plants[k].s,c:+k%W,r:Math.floor(+k/W)})),num=k=>all.filter(p=>p.k===k).length,threat=L_.map(r=>d.foes.filter(f=>f.r===r&&f.hp>0).reduce((a,f)=>a+f.hp*(1.4-f.x/W),0)),guns=L_.map(r=>all.filter(p=>p.r===r&&["okra","snow","mango","boom","hose"].includes(p.k)).reduce((a,p)=>a+POWER[p.s],0));
  const worst=L_.slice().sort((a,b)=>threat[b]/(guns[b]+.5)-threat[a]/(guns[a]+.5)||guns[a]-guns[b]||Math.random()-.5),r=worst[0];
  const close=d.foes.filter(f=>f.r===r&&f.x<3.2&&f.hp>0);if(close.length&&can("pepper")&&(close.length>1||close[0].hp>14*S.deep)&&!all.some(p=>p.k==="pepper"&&p.r===r)){const c=free(r,[0,1,2,3,4]);if(c!=null)return ["pepper",c+r*W]}
  if(num("tea")<Math.min(5,1+Math.round(S.n/2)+(S.quiz?0:2))&&threat[r]<14*S.deep&&can("tea")){const q=L_.find(z=>!at(0,z));if(q!=null)return ["tea",q*W]}
  const gun=["mango","snow","boom","okra"].filter(k=>hand.includes(k)),fine=guns[r]>0?gun:["okra"];
  if(guns[r]>=1&&num("collard")<S.n+3&&threat[r]>0&&can("collard")){const c=[4,5].find(c=>!at(c,r));if(c!=null&&!all.some(p=>p.k==="collard"&&p.r===r))return ["collard",c+r*W]}
  const k=fine.find(k=>can(k)&&(k==="okra"||Math.random()<.45));if(k){const c=free(r,k==="boom"?[3,2]:[1,2,3]);if(c!=null)return [k,c+r*W];const g=all.find(p=>p.r===r&&p.k===k&&p.s<3);if(g)return [k,g.c+r*W]}
  if(u.j>220){const g=all.filter(p=>p.s<3&&can(p.k)&&p.k!=="tea").sort((a,b)=>a.s-b.s)[0];if(g)return [g.k,g.c+g.r*W];for(const q of worst){const c=free(q,[1,2,3]);if(c!=null&&can("okra"))return ["okra",c+q*W]}}
  return null;
}
window.GN_LAWNSIM={make,read,brain,want,AMMO,REACH};
})();
