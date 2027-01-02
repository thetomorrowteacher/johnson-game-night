/* The jobs of Ain't Me (games/aintme.js). Every job pays up to two gold bars, and the Snake can spoil each one without anybody seeing who did it.
   One job: {name, line, crew, snake, room, start(x,j), act(x,j,p), tick(x,j), cpu(x,j,pid), pub(x,j), tv(x,j,el), phone(x,el,send,me), key(x,me)}
     line    the one sentence everybody hears      crew, snake   the small tip on the phone, the same size for both
     start   sets j up and arms the clock          tick          called every 100 ms once the clock has started, and ends the job with D.done()
   D.done(x, {bars, why, sab, deeds}): bars 0 to 2, why it went like that (never who), sab = the Snakes who really spoiled it, deeds = {pid: what they did}
   D is lent by aintme.js: {K, Q, ids, snakes, hard, arm, push, done, timer}. */
window.GN_AINTME=(function(){
"use strict";
const now=()=>Date.now(),sum=o=>Object.values(o).reduce((a,b)=>a+b,0),each=(l,f)=>Object.fromEntries(l.map(p=>[p,f(p)]));
const plural=(n,a,b)=>n+" "+(n===1?a:b||a+"s");
const DISH=[["🥞","Pancakes"],["🍤","Shrimp"],["🍕","Pizza"],["🍉","Melon"],["🌮","Tacos"],["🍩","Donuts"],["🍝","Spaghetti"],["🍦","Ice cream"],["🥗","Salad"],["🍗","Chicken"],["🧇","Waffles"],["🍔","Burger"]];
const ABC="ABCDE";
function make(D){
const K=()=>D.K,rnd=n=>D.K.rnd(n),FX=(n,v)=>D.K.FX.play(n,v);

/* ---------- 1. the lift: say a number out loud, then load it in secret ---------- */
const lift={name:"The Lift",line:"Agree on who loads how many bags. The lift needs the exact number.",room:"lift",
  crew:"Load exactly what you said.",snake:"Load a different number than you said.",
  start(x,j){const n=D.ids().length;j.target=n*5+rnd(n*2+1)-n;j.say={};j.load={};j.st="plan";D.arm(x,70)},
  act(x,j,p){
    const v=p.v|0;if(v<1||v>9)return;
    if(p.type==="say"&&j.st==="plan"){j.say[p.pid]=v;j.okAt=0;FX("tick");D.push()}
    if(p.type==="load"&&j.st==="load"){const had=p.pid in j.load;j.load[p.pid]=v;if(!had)FX("vote");D.push()}
  },
  tick(x,j){
    const ids=D.ids(),on=D.Q.here(),left=D.timer(x);
    if(j.st==="plan"){
      const all=ids.every(p=>j.say[p]),ok=all&&sum(j.say)===j.target;
      if(ok&&!j.okAt){j.okAt=now();FX("accept")}
      if(ok&&now()-j.okAt>2500||left<=0){
        /* nobody agreed in time: the bellhop evens it out */
        ids.forEach(p=>{if(!j.say[p])j.say[p]=5});let d=j.target-sum(j.say),i=0;while(d&&i<400){const p=ids[i++%ids.length],s=Math.sign(d);if(j.say[p]+s>=1&&j.say[p]+s<=9){j.say[p]+=s;d-=s}}
        j.st="load";D.arm(x,25);FX("whoosh");D.push()}
      return;
    }
    if(j.st==="load"&&(left<=0||on.filter(p=>ids.includes(p)).every(p=>j.load[p]))){
      ids.forEach(p=>{if(!j.load[p])j.load[p]=j.say[p]});j.sum=sum(j.load);const d=j.sum-j.target,a=Math.abs(d);
      D.done(x,{bars:a===0?2:a<=2?1:0,why:a===0?"The lift took exactly "+j.target+" bags.":"The lift needed "+j.target+" bags. It got "+j.sum+", so "+a+(d>0?" too many.":" too few."),
        sab:D.snakes().filter(p=>j.load[p]!==j.say[p]),deeds:each(ids,p=>j.load[p]===j.say[p]?"Loaded "+j.say[p]+", just like they said.":"Said "+j.say[p]+", then loaded "+j.load[p]+".")});
    }
  },
  cpu(x,j,pid){
    const C=D.K.cpu,ids=D.ids();
    if(j.st==="plan"){
      const miss=ids.filter(p=>!j.say[p]),mine=j.say[pid],rest=j.target-(sum(j.say)-(mine||0)),hum=C.humans(ids).filter(p=>miss.includes(p));
      if(!mine){if(hum.length&&now()-x.startsAt<16000)return null;if(!C.soon(pid,"say"+x.tok,1,5))return null;const v=Math.round(rest/miss.length);return {type:"say",v:Math.max(1,Math.min(9,v))}}
      if(!miss.length&&sum(j.say)!==j.target&&C.soon(pid,"fix"+x.tok+"."+sum(j.say),1.5,5)){const v=Math.max(1,Math.min(9,rest));return v===mine?null:{type:"say",v}}
      return null;
    }
    if(j.st!=="load"||j.load[pid]||!C.soon(pid,"load"+x.tok,2,8))return null;
    const s=j.say[pid],bad=D.snakes().includes(pid)&&Math.random()<.75,o=[s-2,s-1,s+1,s+2,s+3].filter(v=>v>0&&v<10);
    return {type:"load",v:bad?o[rnd(o.length)]:s};
  },
  pub(x,j){return {target:j.target,say:j.say,load:Object.keys(j.load),ok:!!j.okAt}},
  tv(x,j,el){
    const t=sum(j.say),d=j.target-t,plan=j.st==="plan",box=el("div",{class:"am-lift"+(j.st==="load"?" shut":"")+(j.okAt?" ok":"")});
    box.append(el("div",{class:"am-dial"},el("small",{text:plan?"Bags so far":j.st==="load"?"Doors closed":"On the lift"}),el("b",{text:plan?String(t):j.st==="load"?"?":String(j.sum)}),el("span",{text:"needs "+j.target})),
      el("div",{class:"am-tags"},...D.ids().map(p=>el("div",{class:"am-tag"+(plan?j.say[p]?" on":"":j.load[p]?" on":"")},el("span",{text:D.K.nameOf(p)}),el("b",{text:j.say[p]?String(j.say[p]):"?"})))));
    const note=plan?j.okAt?"That's it! Hold still.":d===0?"The number's right. Waiting on the rest.":d>0?plural(d,"more bag")+" to go. Talk it out!":plural(-d,"bag")+" too many. Somebody go lower!":j.st==="load"?"Now load what you said. Nobody can see your number.":"";
    return [box,el("p",{class:"so-note am-note",text:note})];
  },
  phone(x,el,send,me){
    const j=x.job,plan=j.st==="plan",cur=plan?j.say[me]:sentOf(x,"load"),pad=el("div",{class:"am-pad"});
    for(let i=1;i<10;i++)pad.append(el("button",{type:"button",class:"btn-chalk"+(cur===i?" lit":"")+(!plan&&j.say[me]===i?" said":""),"aria-pressed":String(cur===i),text:String(i),onclick:()=>{if(!plan)remember(x,"load",i);send(plan?"say":"load",{v:i})}}));
    const t=sum(j.say),d=j.target-t;
    return [el("p",{class:"big-msg",text:plan?"How many bags will you load?":"You said "+j.say[me]+". Load it."}),pad,
      el("p",{class:"sub",text:plan?d===0?"Together that's "+j.target+". Perfect.":"Everybody together needs "+j.target+". You're at "+t+".":cur?"Loaded. Tap another number to change it.":"Nobody sees this number, just the total."})];
  }};

/* ---------- 2. the suitcases: follow the gold, then vote ---------- */
const cases={name:"The Suitcases",line:"One suitcase has the gold. Keep your eyes on it, then vote together.",room:"cases",
  crew:"Vote for the one you followed.",snake:"Talk them into the wrong suitcase.",
  start(x,j){j.k=0;j.won=[];j.hist={};j.num=Math.min(5,3+D.hard());cases.deal(x,j)},
  deal(x,j){
    const n=j.num,m=5+D.hard()*2+j.k*2;j.gold=rnd(n);j.swaps=[];let last="";
    while(j.swaps.length<m){const a=rnd(n),b=rnd(n);if(a===b)continue;const q=[a,b].sort().join();if(q===last)continue;last=q;j.swaps.push([a,b])}
    j.pace=Math.max(330,720-D.hard()*110-j.k*130);j.votes={};j.end=j.swaps.reduce((g,[a,b])=>g===a?b:g===b?a:g,j.gold);j.st="look";D.arm(x,2.6);
  },
  act(x,j,p){const v=p.v|0;if(p.type!=="vote"||j.st!=="pick"||v<0||v>=j.num)return;const had=p.pid in j.votes;j.votes[p.pid]=v;j.fullAt=0;if(!had)FX("vote");D.push()},
  tick(x,j){
    const ids=D.ids(),left=D.timer(x,j.st!=="pick");
    if(j.st==="look"&&left<=0){j.st="mix";D.arm(x,j.swaps.length*j.pace/1000+.4);return D.push()}
    if(j.st==="mix"&&left<=0){j.st="pick";D.arm(x,35);FX("pop");return D.push()}
    if(j.st==="pick"){
      const all=D.Q.here().filter(p=>ids.includes(p)).every(p=>p in j.votes);if(all&&!j.fullAt)j.fullAt=now();
      if(all&&now()-j.fullAt>1600||left<=0){
        const c=Array(j.num).fill(0);Object.values(j.votes).forEach(v=>c[v]++);const max=Math.max(...c),top=c.map((v,i)=>v===max?i:-1).filter(i=>i>=0);
        j.count=c;j.open=max&&top.length===1?top[0]:-1;j.won.push(j.open===j.end);
        ids.forEach(p=>{(j.hist[p]=j.hist[p]||[]).push(p in j.votes?j.votes[p]===j.end:null)});
        j.st="open";D.arm(x,3.6);FX("drum",.7);setTimeout(()=>FX(j.open===j.end?"win":"lose"),700);return D.push();
      }
    }
    if(j.st==="open"&&left<=0){
      if(j.k===0){j.k=1;cases.deal(x,j);return D.push()}
      const b=j.won.filter(Boolean).length;
      D.done(x,{bars:b,why:b===2?"Right suitcase, both times.":b===1?"One right suitcase and one full of old towels.":"Two suitcases, and nothing in them but old towels.",
        sab:D.snakes().filter(p=>j.hist[p].some((r,i)=>r===false&&!j.won[i])),deeds:each(ids,p=>{const w=j.hist[p].filter(r=>r===false).length;return w?w>1?"Voted for the wrong suitcase, twice.":"Voted for a wrong suitcase.":"Voted for the right suitcase."})});
    }
  },
  cpu(x,j,pid){
    const C=D.K.cpu;if(j.st!=="pick"||pid in j.votes)return null;const hum=C.humans(D.ids()),wait=hum.some(p=>!(p in j.votes))?7:2;
    if(!C.soon(pid,"c"+x.tok,wait,wait+6))return null;
    const good=D.snakes().includes(pid)?Math.random()<.3:Math.random()<(C.skill==null?.6:C.skill)+.1;
    return {type:"vote",v:good?j.end:(j.end+1+rnd(j.num-1))%j.num};
  },
  pub(x,j){return {k:j.k,num:j.num,in:Object.keys(j.votes),open:j.st==="open"?j.open:null,hit:j.st==="open"?j.open===j.end:null}},
  tv(x,j,el){
    const n=j.num,st=el("div",{class:"am-cases",style:"--n:"+n}),on=[];
    for(let i=0;i<n;i++){const has=i===j.gold,c=el("div",{class:"am-case"+(j.st==="look"&&has||j.st==="open"&&(has||pos(j,i,1e9)===j.open)?" open":"")+(has?" gold":"")},el("i"),el("b"));on.push(c);st.append(c)}
    if(j.st==="pick"||j.st==="open")for(let i=0;i<n;i++)st.append(el("span",{class:"am-letter",style:"--x:"+i},el("b",{text:ABC[i]}),j.st==="open"?el("small",{text:plural(j.count[i],"vote")}):null));
    const draw=()=>{const t=j.st==="look"?-1:j.st==="mix"?now()-x.startsAt:1e9;on.forEach((c,i)=>{const p=pos(j,i,t),z=lift2(j,i,t);c.style.setProperty("--x",p.toFixed(3));c.style.setProperty("--z",z.toFixed(3))});if(j.st==="mix"&&st.isConnected)requestAnimationFrame(draw)};
    draw();if(j.st==="mix")requestAnimationFrame(draw);
    return [st,el("p",{class:"so-note am-note",text:j.st==="look"?"The gold is in this one. Don't lose it.":j.st==="mix"?"Watch it…":j.st==="pick"?"Which one? Talk, then vote.":j.open===j.end?"There it is! One bar.":j.open<0?"You split the vote, so nobody opened one.":"Towels. Just towels."}),
      j.st==="pick"?D.K.chipsFor(D.K.H.roster.filter(r=>D.ids().includes(r.pid)),r=>r.pid in j.votes):null];
  },
  phone(x,el,send){
    const j=x.job;if(j.st!=="pick")return [el("p",{class:"big-msg",text:j.st==="open"?j.hit?"You found it!":"Not that one.":"Eyes on the TV!"}),el("p",{class:"sub",text:j.st==="open"?"":"Follow the suitcase with the gold."})];
    const cur=sentOf(x,"v"),g=el("div",{class:"am-abc"});
    for(let i=0;i<j.num;i++)g.append(el("button",{type:"button",class:"btn-big"+(cur===i?" lit":""),"aria-pressed":String(cur===i),text:ABC[i],onclick:()=>{remember(x,"v",i);send("vote",{v:i})}}));
    return [el("p",{class:"big-msg",text:"Which one has the gold?"}),g,el("p",{class:"sub",text:cur==null?"The suitcase with the most votes gets opened.":"You voted "+ABC[cur]+". Tap another to change it."})];
  }};
/* where case i is at time t, and how far it swings toward or away from the camera while it moves */
function pos(j,i,t){let p=i;for(let k=0;k<j.swaps.length;k++){const[a,b]=j.swaps[k],q=p===a?b:p===b?a:p;if(t<(k+1)*j.pace){if(t<k*j.pace)return p;let e=(t-k*j.pace)/j.pace;e=Math.min(1,e/.86);e=e*e*(3-2*e);return p+(q-p)*e}p=q}return p}
function lift2(j,i,t){let p=i;for(let k=0;k<j.swaps.length;k++){const[a,b]=j.swaps[k],q=p===a?b:p===b?a:p;if(t<(k+1)*j.pace){if(t<k*j.pace||q===p)return 0;const e=Math.min(1,(t-k*j.pace)/j.pace/.86);return Math.sin(e*Math.PI)*(p===a?1:-1)}p=q}return 0}

/* ---------- 3. the boiler: keep the needle in the green ---------- */
const boiler={name:"The Boiler",line:"Keep the needle in the green. Tap Up or Down, all of you at once.",room:"boiler",
  crew:"Too low? Tap Up. Too high? Tap Down.",snake:"Tap the wrong way now and then.",
  start(x,j){j.v=50;j.d=0;j.good=0;j.all=0;j.push={};j.turn=0;j.st="run";j.at=0;D.arm(x,26)},
  act(x,j,p){
    if(p.type!=="tap"||j.st!=="run"||now()<x.startsAt)return;const up=p.up?1:-1,q=j.push[p.pid]||(j.push[p.pid]={ok:0,bad:0,t:0});
    if(now()-q.t<200)return;q.t=now();const far=j.v>58?1:j.v<42?-1:0;if(far)q[up===far?"bad":"ok"]++;
    j.v=Math.max(2,Math.min(98,j.v+up*17/Math.max(2.5,D.ids().length)));
  },
  tick(x,j){
    const t=now();if(t>(j.ask||0)){j.ask=t+300;D.K.H.roster.filter(r=>r.cpu&&D.ids().includes(r.pid)).forEach(r=>{const m=boiler.tap(j,r.pid);if(m)boiler.act(x,j,Object.assign({pid:r.pid},m))})}
    const dt=j.at?Math.min(.4,(t-j.at)/1000):.1;j.at=t;
    if(t>j.turn){j.turn=t+1300+rnd(1700);const s=(j.v>50?1:-1)*(Math.random()<.35?-1:1);j.d=s*(9+rnd(8)+D.hard()*4)}
    j.v=Math.max(2,Math.min(98,j.v+j.d*dt));j.all+=dt;const ok=j.v>=38&&j.v<=62;if(ok)j.good+=dt;
    const n=document.getElementById("amNeedle"),g=document.getElementById("amGood");if(n){n.style.setProperty("--v",j.v.toFixed(1));n.parentNode.classList.toggle("bad",!ok)}if(g)g.style.setProperty("--p",Math.round(j.good/26*100)+"%");
    if(D.timer(x)>0)return;
    const pc=Math.round(j.good/j.all*100),f=Object.values(j.push).filter(q=>q.bad>=3),b=f.reduce((a,q)=>a+q.bad,0);
    D.done(x,{bars:pc>=75?2:pc>=50?1:0,why:"The needle was in the green "+pc+"% of the time."+(f.length?" "+plural(b,"tap")+" went the wrong way, from "+plural(f.length,"phone")+".":""),
      sab:D.snakes().filter(p=>j.push[p]&&j.push[p].bad>=3),deeds:each(D.ids(),p=>{const q=j.push[p];return q?q.bad>=3?"Tapped the wrong way "+q.bad+" times.":"Tapped the right way.":"Never touched it."})});
  },
  /* computer players are only asked about once a second, which is too slow for this one: tick() asks them itself */
  cpu(){return null},
  tap(j,pid){
    /* a computer player looks up now and then and keeps tapping on what it saw, like people do */
    const m=j.mind||(j.mind={}),q=m[pid]||(m[pid]={t:0,d:0});if(now()>q.t){q.t=now()+600+rnd(900);const s=D.snakes().includes(pid);q.d=j.v<44?1:j.v>56?-1:0;if(s&&Math.random()<.7)q.d=q.d?-q.d:Math.random()<.5?1:-1}
    return q.d&&Math.random()<.85?{type:"tap",up:q.d>0?1:0}:null;
  },
  pub(){return {}},
  tv(x,j,el){
    const d=el("div",{class:"am-gauge",role:"img","aria-label":"Boiler gauge"});
    d.innerHTML='<svg viewBox="0 0 400 244" aria-hidden="true"><path d="M30 210A170 170 0 0 1 370 210" fill="none" stroke="#2a1420" stroke-width="58"/><path d="M34 210A166 166 0 0 1 138.900 55.700" fill="none" stroke="#3f8fd0" stroke-width="40"/><path d="M138.900 55.700A166 166 0 0 1 261.100 55.700" fill="none" stroke="#39c47a" stroke-width="40"/><path d="M261.100 55.700A166 166 0 0 1 366 210" fill="none" stroke="#e0452e" stroke-width="40"/><text x="62" y="232" class="t">TOO LOW</text><text x="338" y="232" class="t" text-anchor="end">TOO HIGH</text></svg>';
    const n=el("i",{id:"amNeedle",style:"--v:"+j.v.toFixed(1)});d.append(n);
    return [d,el("div",{class:"am-meter"},el("i",{id:"amGood",style:"--p:"+Math.round(j.good/26*100)+"%"}),el("span",{text:"Time in the green"}),el("u",{style:"left:50%",title:"1 bar"}),el("u",{style:"left:75%",title:"2 bars"}))];
  },
  phone(x,el,send){
    let last=0;const b=(t,up)=>{const q=el("button",{type:"button",class:"am-push "+(up?"up":"down")},el("i",{text:up?"▲":"▼"}),el("b",{text:t}));q.addEventListener("pointerdown",e=>{e.preventDefault();if(Date.now()-last<170)return;last=Date.now();send("tap",{up},1);D.K.FX.vibrate(8);q.classList.remove("hit");void q.offsetWidth;q.classList.add("hit")});return q};
    return [el("p",{class:"big-msg",text:"Watch the needle on the TV!"}),el("div",{class:"am-pushes"},b("Up",1),b("Down",0))];
  }};

/* ---------- 4. room service: remember who ordered what ---------- */
const tray={name:"Room Service",line:"Remember every order. Then bring your own rooms the right plate.",room:"tray",
  crew:"Not sure? Ask the others.",snake:"Bring the wrong plate, or give bad advice.",
  start(x,j){
    const ids=D.K.shuffle(D.ids()),n=ids.length,m=Math.min(n<5?n*2:n,10),d=D.K.shuffle(DISH.map((_,i)=>i));
    const own=d.slice(0,Math.min(7,m+1));j.order=Array.from({length:m},(_,i)=>i<own.length-1?own[i]:own[rnd(own.length)]);j.order=D.K.shuffle(j.order);j.opts=D.K.shuffle(own);
    j.rooms=each(ids,()=>[]);const k=Math.max(n,m);for(let i=0;i<k;i++)j.rooms[ids[i%n]].push(i%m);j.total=k;j.put=each(ids,()=>({}));j.st="look";D.arm(x,4+m*(1-.15*D.hard()));
  },
  act(x,j,p){const r=p.r|0,v=p.v|0;if(p.type!=="plate"||j.st!=="fill"||!(j.rooms[p.pid]||[]).includes(r)||!j.opts.includes(v))return;const had=r in j.put[p.pid];j.put[p.pid][r]=v;j.fullAt=0;if(!had)FX("vote");D.push()},
  full:(j,p)=>j.rooms[p].every(r=>r in j.put[p]),
  tick(x,j){
    const ids=D.ids(),left=D.timer(x);
    if(j.st==="look"){if(left<=0){j.st="fill";D.arm(x,45);FX("whoosh");D.push()}return}
    const all=D.Q.here().filter(p=>ids.includes(p)).every(p=>tray.full(j,p));if(all&&!j.fullAt)j.fullAt=now();
    if(j.st==="fill"&&(all&&now()-j.fullAt>1800||left<=0)){
      const bad=p=>j.rooms[p].filter(r=>j.put[p][r]!==j.order[r]),w=ids.reduce((a,p)=>a+bad(p).length,0),ok=Math.max(1,Math.round(j.total*.15));
      D.done(x,{bars:w===0?2:w<=ok?1:0,why:w?plural(w,"plate")+" out of "+j.total+" went out wrong.":"All "+j.total+" plates went to the right room.",
        sab:D.snakes().filter(p=>bad(p).length),deeds:each(ids,p=>{const q=bad(p);return q.length?"Room "+(q[0]+1)+" wanted "+DISH[j.order[q[0]]][1].toLowerCase()+". "+(j.put[p][q[0]]==null?"They got nothing.":"They got "+DISH[j.put[p][q[0]]][1].toLowerCase()+"."):"Brought every plate to the right room."})});
    }
  },
  cpu(x,j,pid){
    const C=D.K.cpu;if(j.st!=="fill")return null;const r=j.rooms[pid].find(r=>!(r in j.put[pid]));if(r==null||!C.soon(pid,"p"+x.tok+"."+r,3,10))return null;
    const ok=D.snakes().includes(pid)?Math.random()<.35:Math.random()<.95;return {type:"plate",r,v:ok?j.order[r]:j.opts[rnd(j.opts.length)]};
  },
  pub(x,j){return {rooms:j.rooms,opts:j.st==="fill"?j.opts:[],done:D.ids().filter(p=>tray.full(j,p))}},
  tv(x,j,el){
    const look=j.st==="look",g=el("div",{class:"am-rooms",style:"--c:"+Math.min(5,Math.ceil(j.order.length/2))});
    j.order.forEach((d,i)=>g.append(el("div",{class:"am-room"+(look?"":" shut")},el("b",{text:String(i+1)}),el("span",{text:look?DISH[d][0]:"?"}),el("small",{text:look?DISH[d][1]:"Room "+(i+1)}))));
    return [g,el("p",{class:"so-note am-note",text:look?"Remember all of it. Your rooms come after.":"Who had what? Help each other out."}),look?null:D.K.chipsFor(D.K.H.roster.filter(r=>D.ids().includes(r.pid)),r=>tray.full(j,r.pid))];
  },
  phone(x,el,send,me){
    const j=x.job;if(j.st==="look")return [el("p",{class:"big-msg",text:"Eyes on the TV!"}),el("p",{class:"sub",text:"Remember who ordered what."})];
    const out=[];(j.rooms[me]||[]).forEach(r=>{const cur=sentOf(x,"r"+r),g=el("div",{class:"am-menu"});j.opts.forEach(o=>g.append(el("button",{type:"button",class:"btn-chalk"+(cur===o?" lit":""),"aria-pressed":String(cur===o),onclick:()=>{remember(x,"r"+r,o);send("plate",{r,v:o})}},el("i",{text:DISH[o][0]}),el("span",{text:DISH[o][1]}))));
      out.push(el("p",{class:"big-msg am-q",text:"What did room "+(r+1)+" order?"}),g)});
    out.push(el("p",{class:"sub",text:"You can change it until everybody's done."}));return out;
  }};

/* ---------- 5. the chandelier: everybody lets go at zero ---------- */
const drop={name:"The Chandelier",line:"Hold the rope. When the count hits zero, everybody lets go together.",room:"drop",
  crew:"Keep counting in your head after the TV stops.",snake:"Let go a little early, or a little late.",
  start(x,j){j.hold={};j.let={};j.st="grab";j.tol=D.hard()>1?600:800;D.arm(x,30)},
  act(x,j,p){
    if(p.type==="grab"&&j.st==="grab"){j.hold[p.pid]=1;FX("tick");return D.push()}
    if(p.type==="off"&&j.st==="grab"){delete j.hold[p.pid];return D.push()}
    if(p.type==="let"&&j.st==="count"&&j.hold[p.pid]&&!(p.pid in j.let)){/* the phone says when, because a message takes a moment; it can't have been much earlier than it got here */
      const at=now()-x.endsAt,ms=Math.max(-9000,at-1200,Math.min(3000,at+150,Number(p.ms)||0));j.let[p.pid]=ms;if(now()<x.endsAt-300)FX("reject")}
  },
  tick(x,j){
    const ids=D.ids(),h=D.Q.here().filter(p=>ids.includes(p));
    if(j.st==="grab"){
      const left=D.timer(x),all=h.every(p=>j.hold[p]);
      if(all&&!j.fullAt){j.fullAt=now();D.push()}if(!all)j.fullAt=0;
      if(all&&now()-j.fullAt>1500||left<=0){if(!Object.keys(j.hold).length)return D.done(x,{bars:0,why:"Nobody grabbed the rope.",sab:[],deeds:{}});j.st="count";D.arm(x,7);x.lastSec=null;D.push()}
      return;
    }
    const left=(x.endsAt-now())/1000,s=Math.ceil(left),e=document.getElementById("amCount");
    if(s!==x.lastSec){x.lastSec=s;if(e)e.textContent=s>3?String(s):left>0?"…":"0";if(s>3&&s<8)FX("tick",.9)}
    const held=Object.keys(j.hold);
    if(j.st==="count"&&(left<-2.6||left<-.9&&held.every(p=>p in j.let))){
      held.forEach(p=>{if(!(p in j.let))j.let[p]=3000});
      const out=held.filter(p=>Math.abs(j.let[p])>j.tol),w=out.length,ok=Math.max(1,Math.floor(held.length*.2)),s1=v=>(Math.abs(v)/1000).toFixed(1);
      const far=out.map(p=>j.let[p]).sort((a,b)=>Math.abs(b)-Math.abs(a))[0];
      D.done(x,{bars:w===0?2:w<=ok?1:0,why:w===0?"Everybody let go together. Not a scratch on it.":(w===1?"One hand":w+" hands")+" let go at the wrong time. The worst was "+s1(far)+" seconds "+(far<0?"early.":"late."),
        sab:D.snakes().filter(p=>out.includes(p)),deeds:each(ids,p=>p in j.let?Math.abs(j.let[p])<=j.tol?"Let go right on time.":"Let go "+s1(j.let[p])+" seconds "+(j.let[p]<0?"early.":"late."):"Never grabbed the rope.")});
      j.dots=held.map(p=>j.let[p]).sort((a,b)=>a-b);
    }
  },
  cpu(x,j,pid){
    if(j.st==="grab")return !j.hold[pid]&&D.K.cpu.soon(pid,"g"+x.tok,1,4)?{type:"grab"}:null;
    if(j.st!=="count"||pid in j.let)return null;const a=j.aim||(j.aim={});if(a[pid]==null)a[pid]=D.snakes().includes(pid)&&Math.random()<.7?(Math.random()<.5?-1:1)*(1000+rnd(900)):rnd(1100)-550;
    return now()>=x.endsAt+a[pid]?{type:"let",ms:a[pid]}:null;
  },
  pub(x,j){return {hold:Object.keys(j.hold)}},
  tv(x,j,el){
    const c=j.st==="count",s=Math.ceil((x.endsAt-now())/1000);
    return [el("div",{class:"am-drop"+(c?" live":"")},el("div",{class:"am-lamp"}),c?el("b",{id:"amCount",text:s>3?String(Math.min(7,s)):"…"}):el("b",{class:"sm",text:"Hold on tight"})),
      el("p",{class:"so-note am-note",text:c?"Let go at zero. The numbers stop at 4, so keep counting.":"Everybody, put your thumb on the rope."}),c?null:D.K.chipsFor(D.K.H.roster.filter(r=>D.ids().includes(r.pid)),r=>j.hold[r.pid])];
  },
  phone(x,el,send,me){
    const b=el("button",{type:"button",class:"am-rope",id:"amRope"},el("b",{text:"Hold the rope"}),el("small",{text:"Let go at zero"}));let held=false;
    const st=()=>D.K.P.state&&D.K.P.state.ext||x;
    b.addEventListener("pointerdown",e=>{e.preventDefault();if(held||st().job.st!=="grab")return;held=true;try{b.setPointerCapture(e.pointerId)}catch(q){}b.classList.add("on");b.firstChild.textContent="Keep holding!";D.K.FX.vibrate(20);send("grab",{},1);
      /* a message can get lost: as long as the thumb is down and the TV doesn't know, say it again */
      const again=setInterval(()=>{const q=st().job;if(!held||!q||q.st!=="grab")return clearInterval(again);if(!q.hold.includes(me))send("grab",{},1)},1200)});
    const off=()=>{if(!held)return;held=false;b.classList.remove("on");const y=st();D.K.FX.vibrate(30);if(y.job&&y.job.st==="grab"){b.firstChild.textContent="Hold the rope";send("off",{},1)}else{b.firstChild.textContent="You let go";b.disabled=true;send("let",{ms:Math.round(tvTime(y)-y.endsAt)},1)}};
    b.addEventListener("pointerup",off);b.addEventListener("pointercancel",off);b.addEventListener("contextmenu",e=>e.preventDefault());
    return [el("p",{class:"big-msg",text:x.job.st==="grab"?"Put your thumb here and hold.":"Count with the TV!"}),b];
  }};
return {lift,cases,boiler,tray,drop};
}
/* what this phone tapped in a step nobody else may see. It's gone when the step is. */
let mem={k:"",v:{}};
const at=x=>{const k=[x.round,x.n,x.tok].join("|");if(mem.k!==k)mem={k,v:{}};return mem.v};
const remember=(x,k,v)=>{at(x)[k]=v},sentOf=(x,k)=>at(x)[k];
/* what time it is on the TV. Every state says when it left; the one that got here quickest tells how far apart the two clocks are. */
let clock={k:"",d:0};
function sync(x){const k=x.round+"|"+x.n,d=Date.now()-x.snap;if(clock.k!==k)clock={k,d};else if(d<clock.d)clock.d=d}
const tvTime=x=>{sync(x);return Date.now()-clock.d};
return {make,sync,remember,sentOf,IDS:["lift","cases","boiler","tray","drop"]};
})();
