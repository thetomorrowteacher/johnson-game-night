/* Run It Back: what a stage is made of. A stage is a plan: five or six acts, each a line of parts, like "press1 fork2 saws2:ice room2".
   The number is how far the part goes: 1 shows the trick by itself, 2 asks for it, 3 mixes it with something else. After the colon is the floor it's on.
   `hard` (0 to 1) is the stage's place in the list, and makes everything tighter. The seed fixes the small choices, so a stage is the same every time.
   After changing anything here run tools/run-check.js. A jump clears about 2.5 up and 5 across: keep steps under 2.2 and gaps under 4.2. */
(function(){
"use strict";
const ST=window.GN_STAGES;
function build(plan,seed,hard,o){
  let n=seed*7919+13;const r=()=>{n=(n*16807)%2147483647;return n/2147483647},pick=a=>a[Math.floor(r()*a.length)],T=(a,b)=>a+(b-a)*hard,G=(o||{}).grav||1;for(let i=0;i<5;i++)r();
  /* who walks around: the plain ones first, then the ones that charge, shoot and take two hits */
  const BOTS=["crawl","hop","crawl"].concat(hard>.08?["spike","dash"]:[],hard>.2?["gun","dash"]:[],hard>.35?["tank","spike"]:[],hard>.6?["gun","tank"]:[]);
  return ST.lay(K=>{
    let y=0;const to=d=>{y=Math.max(0,Math.min(5.4,y+d));K.to(+y.toFixed(1));return K},at=v=>{y=v;K.to(+v.toFixed(2));return K},step=()=>to(pick([-1.4,-1,1,1.2,1.4]));
    const low=v=>{if(y>v){while(y-v>4){at(y-3.2);K.run(6).rec(2,1,2)}at(v)}return K};
    const said={},hint=(k,t)=>{if(!said[k]){said[k]=1;K.hint(t)}};
    const bot=(off,a,b,k)=>K.bot(k||pick(BOTS),off,0,a,b);
    const land=w=>{K.run(w);return bot(w*.6,w*.34,w*.9)};
    /* a stretch of floor of some kind. wind blows over plain ground */
    const floor=(w,g)=>{if(g==="belt"){hint("belt","The floor is moving. Push against it.");return K.run(w,{k:"belt",v:-T(1.2,2),h:1})}if(g==="ice"){hint("ice","Ice is slick. Let go early.");return K.run(w,{ice:1})}K.run(w);if(g==="wind"){hint("wind","Lean into the wind.");K.wind(1,w-1,-T(2.8,4))}return K};
    const three=(f,dy)=>{[0,1,2].forEach(i=>{const q=dy+(i%2?.4:0);K.thin(1.5+i*4,q,3.5,f(i)).rec(2.1+i*4,q+1,2,1)});return K};
    const P={
      /* ---- the first set of parts ---- */
      gap(lv){K.gap(2.8+r()*.8);step();land(11).rec(3,1,3);if(lv>1){K.gap(3.2);step();land(9)}},
      jets(lv,g){hint("jets","Steam shoots up right after it hisses.");K.gap(3);step();floor(13+(lv-1)*4,g);for(let i=0;i<=lv;i++)K.jet(4.5+i*4.2,T(3.2,2.7),i*(lv>2?.9:1.5));K.rec(6.4,1,2)},
      fall(lv){hint("fall","Cracked steps drop. Don't stand around.");K.skip(13.4);three(()=>({crumble:1}),0);if(lv>1){land(5+r()*2);K.skip(13.4);three(()=>({crumble:1}),.3);K.bot("fly",6.4,2.6)}land(9)},
      sink(lv){hint("sink","These sink. Keep it moving.");K.skip(13.4);three(()=>({sink:1}),0);if(lv>1)K.bot("fly",8.4,2.7);land(10)},
      beat(lv){hint("beat","Blue and pink steps take turns.");const m=3+lv;K.skip(2+m*4);for(let i=0;i<m;i++)K.thin(1.5+i*4,i%2?.7:.3,3.6,{beat:i%2}).rec(2.2+i*4,i%2?1.7:1.3,2,1);land(10).rec(2,1,2)},
      drums(lv){hint("drums","Bounce from one to the next.");const m=2+lv;K.skip(1.4+m*3.7);for(let i=0;i<m;i++)K.spring(2.5+i*3.7,i%2?-.2:-.6,16).rec(2.5+i*3.7,i%2?2.2:1.8,2,0,0,1);if(lv>1)K.bot("fly",4.4,4.6);land(11)},
      belts(lv){const v=T(2.2,3);hint("belt","The floor is moving. Push against it.");K.gap(1.6,true).run(9,{k:"belt",v:-v,h:1}).rec(2,1,3);if(lv>1)bot(5,2,8.4);K.gap(1.6,true).run(9,{k:"belt",v,h:1});bot(5,2.5,8);K.gap(2.4).run(6)},
      raft(lv){hint("raft","Wait for your ride.");K.skip(11).mover(1,-.2,3.6,6,0,T(5.4,4.6)).rec(2.5,1.3,5,1.4,.5);if(lv>1)K.bot("fly",5.6,2.9);land(9);if(lv>2){K.skip(11).mover(1,-.2,3.2,6,1,4.6).swing(5.5,6.8,5,.9,3.1,1);land(8)}},
      lifts(lv){K.skip(12).mover(1,-.4,3.2,0,3,4.6).mover(6.4,2.2,3.2,0,-3,4.6).rec(2.6,2.2,3,0,0,1);if(lv>1)K.bot("fly",5.4,3.4);land(10)},
      arm(lv,g){hint("arm","Stand still and time the arm.");K.gap(3);step();floor(13,g).bar(8,1.9,g==="ice"?1.7:2.1,pick([1,-1])*T(1.45,2)*(g?.72:1)).rec(3,1,2).rec(11.2,1,2);if(lv>1)floor(11,g).bar(6,1.9,g==="ice"?1.7:2.1,T(1.6,2.1)*(g?.72:1))},
      sail(lv){hint("sail","Let the wind carry you.");K.skip(16).wind(0,16,3.6);[1.8,6.6,11.4].forEach((x,i)=>K.thin(x,i%2?.2:-.2,3,lv>1?{crumble:1}:null).rec(x+.6,1.2,2,1));land(9)},
      wind(lv){hint("wind","Lean into the wind.");K.run(16).wind(1,15,-T(3.4,4.6)).rec(4,1,3);bot(9,5,14);if(lv>1){K.gap(2.2);K.run(12).wind(0,12,-4);bot(7,4,11)}},
      tower(){low(1);K.run(10).spring(7,0,20).rec(7,3,3,0,0,1.1);at(y+4.4);land(11)},
      flyers(lv){for(let i=0;i<1+lv;i++)K.gap(3).run(7).bot("fly",3.3,2.9).rec(2.4,1,2)},
      wall(){hint("pad","Stand on Sahab to bounce up the wall.");low(1.6);K.run(11);K.wall(5.2,12);y+=5.2;bot(7,3.5,11);K.rec(4,1,3)},
      /* ---- the second set ---- */
      /* something heavy comes down, waits and goes back up */
      press(lv,g){hint("press","It shakes before it drops. Then run.");if(r()>.4){K.gap(2.6);step()}const m=1+lv,w=g==="belt"?5.6:4.7;floor(6+m*w,g);for(let i=0;i<m;i++){K.press(5+i*w,T(3.4,2.5),i*(lv>2?1.3:.8));if(i)K.rec(5+(i-.5)*w,1,1)}},
      /* shots along the floor to jump, and later some over your head that you must not jump into */
      guns(lv,g){hint("guns","Jump the low ones. Stay under the high ones.");K.run(6);floor(20,g).gun(19,.5,-1,T(2.5,1.75),0,18);if(lv>1)K.gun(19,2.05,-1,T(3.6,2.6),1.1,18);if(lv>2)K.thin(7,2.1,3).tape(8.5,3.2);K.rec(5,1,3).rec(12,1,3);K.run(4)},
      /* big balls on long chains */
      swings(lv,g){hint("swings","Wait for the swing, then go under.");const m=1+lv;if(lv<3){floor(8+m*4.6,g);for(let i=0;i<m;i++){K.swing(6+i*4.6,6.6,5.5,.95,T(3.5,2.7),i*.8);K.rec(6+i*4.6,1,1)}}
        else{K.skip(1+m*4.4);for(let i=0;i<m;i++)K.thin(1.2+i*4.4,i%2?.3:0,3.1).swing(2.7+i*4.4+(i%2?.3:0),6.8,5.4,.95,T(3.5,2.7),i*.9);K.run(6)}},
      /* blades on a track */
      saws(lv,g){hint("saws","Jump the blade as it comes to you.");floor(9+lv*6,g);for(let i=0;i<lv;i++)K.saw(5+i*6,.3,4,0,T(3.8,2.9),i*.9).rec(6.4+i*6,2,2);if(lv>1){K.skip(4).saw(2,-1.4,0,4.4,T(3.2,2.5));K.run(6)}},
      /* what hangs over your head lets go when you come near */
      drips(lv,g){hint("drips","It falls when you come close. Keep moving.");const m=2+lv*2;floor(5+m*2.7,g);for(let i=0;i<m;i++)K.drip(4+i*2.7,7.6);K.rec(5,1,3).rec(5+m*1.5,1,2);if(lv>1)bot(m*2.2,m*1.6,m*2.7)},
      /* straight up. At 3, something rises underneath */
      climb(lv){hint("climb",lv>2?"It's rising. Climb!":"Up we go. Left, right, left.");low(1.2);const m=lv>2?6:4,H=m*2+1.2;K.run(3).run(11.6);const nodes=[];
        for(let i=0;i<m;i++){const x=i%2?6.4:1.8,dy=2*(i+1),w=i%2?3.4:3.2;K.thin(x,dy,w,lv===2&&i%3===1?{crumble:1}:null).rec(x+1,dy+1,2,1);nodes.push([x+w/2,dy])}
        if(lv===2)K.bot("fly",5.4,5.4);K.tape(.6,H-1.8);K.climb(0,11.6,nodes,H,lv>2?T(.75,1.1):0);at(y+H);K.run(9,{k:"wall",h:H+7}).rec(3,1,3);if(y>6)low(3)},
      /* two roads: one under the roof, one on top of it. The top is harder to stay on and pays better */
      fork(lv,g){hint("fork","Two ways to go. High pays better.");low(1.4);K.run(8).spring(6,0,20.6);const m=2+lv,W=8*m;K.run(W);
        for(let i=0;i<m;i++){const x=i*8;if(i%2===0||i===m-1)K.slab(x+(i?.6:0),4.9,7.2).bot(lv>1&&i?pick(["crawl","dash"]):"crawl",x+4,4.9,x+2,x+7).rec(x+2.4,5.9,4);else K.thin(x+.4,4.9,3,lv>1?{crumble:1}:null).thin(x+4.4,5.3,2.8,lv>1?{crumble:1}:null).rec(x+1,6.1,2).rec(x+5,6.5,2)}
        K.tape(8*(m-1)+1,7.5);
        for(let i=0;i<m;i++){const x=i*8+4.6;if(lv===1)bot(x,x-2,x+2.4,"crawl");else if(i%2)K.press(x,T(3.2,2.5),i*.7,3.9);else if(i===0)K.saw(x-1.4,.3,3.6,0,T(3.6,2.9));else bot(x,x-2.4,x+2.4)}at(y+pick([0,1]));K.gap(2.4).run(6)},
      /* a door, and lamps that open it. Two or three have to be lit at the same time */
      lock(lv){hint("lock",lv>1?"Light every lamp before the first one goes out.":"The lamp opens the door.");low(2.4);K.run(9);const W=lv>2?27:21;K.run(W).thin(3.6,2.1,3).thin(8,4.2,4).rec(4,3.1,2).door(W-1.5,[[10,4.2,[[5.1,2.1]]],[14.6,0],[-4.5,0]].slice(0,lv).concat(lv>2?[]:[]),lv>1);
        if(lv>1)K.saw(9.6,.3,3,0,T(3.8,3));if(lv>2)K.press(20,T(3.2,2.6),0);bot(6,2,8.6);K.tape(4.9,6.4);K.run(6)},
      /* the doors close until every bot is broken */
      room(lv){hint("room","The doors are shut. Break every bot.");low(3);K.run(5).run(23).thin(6.4,2.1,3).thin(13.6,2.1,3);const W=[["crawl","fly","crawl"],["dash","crawl","fly"],["tank","fly","dash"],["gun","tank","dash","fly"]],s=Math.min(3,Math.floor(hard*3.2));
        K.room(1,22,[0,1,2].slice(0,lv<2?2:3).map(i=>W[Math.min(3,Math.min(s,lv-1)+i)]));K.run(5)},
      /* the giant record rolls after you */
      chase(lv){hint("chase","It's coming. Run!");low(3);K.run(8);K.chase(1,T(4.5,5.9));for(let i=0;i<3+lv;i++){const k=(i+Math.floor(r()*4))%5;
          if(k===0){K.gap(2.8);K.run(10).rec(3,1,4);bot(6,4,9,"crawl")}
          else if(k===1){K.gap(2.4);step();K.run(8).rec(2,1,3)}
          else if(k===2){K.skip(9.6).thin(1.3,.2,3.4,lv>1?{crumble:1}:null).thin(5.6,.5,3.4,lv>1?{crumble:1}:null).rec(2,1.3,2).rec(6.3,1.6,2);K.run(7)}
          else if(k===3){K.run(12).drip(4,7.6).drip(7.5,7.6).rec(4,1,4)}
          else{K.run(6).spring(4.6,0,17).rec(4.6,3,2,0,0,1);at(Math.min(5.4,y+1.8));K.run(9);bot(6,4,8.4,"crawl")}}
        K.chaseEnd(3).run(8)},
      /* four steps going round */
      wheel(lv){hint("wheel","Get on as it comes past.");K.skip(13).wheel(6.5,.1,3.7,4,2.9,T(10,7.6)*pick([1,-1])).rec(5.8,1,2).rec(6.5,5.4,2,0,0,1);if(lv>1)K.tape(6.5,6.9);land(9);if(lv>2){K.skip(13).wheel(6.5,.1,3.7,4,2.7,T(9,7)).bot("fly",6.5,3);land(8)}},
      /* a swinging step over a long drop */
      vines(lv){hint("vines","Wait for it to swing to you.");const m=lv<2?1:2;K.skip(1+m*7.4);for(let i=0;i<m;i++)K.vine(4.2+i*7.4,-.4,2.5,1.1,2.9,T(4.6,3.7),i*1.3).rec(3.4+i*7.4,1.2,2);if(lv>2)K.bot("fly",7.6,2.8);land(9)},
      /* the hoverboard, with something to jump */
      ride(lv){hint("ride","Everybody on the hoverboard.");low(4);K.run(6);const len=26+lv*8;K.ride(len);for(let i=0;i<2+lv;i++){const x=11+i*7.4;K.rec(x-4,1.4,3,1.3,.9);if(lv>1&&(lv>2?i%2:i===2))K.saw(x,.35,0.01,0,3);else K.bot("fly",x,3)}if(lv>1)K.tape(18.4,3.6);to(-1);K.run(9).rec(3,1,3)}
    };
    K.run(20).rec(12,1,4).bot("crawl",17,0,14,19.4);
    plan.forEach((act,i)=>{
      if(i){if(y>5.4)low(4);K.run(6).gate(2.5)}
      act.trim().split(/\s+/).forEach(t=>{const m=/^([a-z]+)(\d?)(?::(\w+))?$/.exec(t);if(!m||!P[m[1]]){console.warn("no such part: "+t);return}K.part(m[1],+(m[2]||1));P[m[1]](+(m[2]||1),m[3]);if(y>5.4)low(4)});
    });
    low(0);K.gap(2.8);at(0);K.end(18).rec(8,1,4).bot(hard>.3?"tank":"crawl",9,0,5,13);
  });
}
ST.build=build;
})();
