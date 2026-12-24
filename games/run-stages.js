/* Run It Back: the first ten stages, as data (games/run-more.js adds the rest). Nothing here draws or moves: games/run-sim.js plays a stage, games/run-worlds.js dresses it.
   Each stage has its own place, one idea of its own (belts, spinning signs, drums, ice, wind...) and its own boss.
   A stage is laid from left to right with a small kit. Inside a piece, `off` is metres from where that piece starts and `dy` is metres above it.
   A normal jump clears about 2.5 up and 5 across, so keep steps under 2.2 and gaps under 4.2. tools/run-check.js plays every stage and says if one can't be finished. */
window.GN_STAGES=(function(){
"use strict";
function lay(fn){
  const L={solids:[],thin:[],movers:[],gates:[2],pads:[],boards:[],bots:[],bars:[],recs:[],jets:[],springs:[],winds:[],hints:[]};let x=-10,y=0,s=-10;
  const K={
    to(ny){y=ny;return K},
    run(w,o){s=x;L.solids.push(Object.assign({x,w,y,h:7,k:"ground"},o));x+=w;return K},
    /* a gap with an arc of records over it, so the jump shows itself */
    gap(w,bare){if(!bare)K.recAt(x+w/2-1.2,y+2.1,3,1.2,.7);x+=w;return K},
    skip(w){s=x;x+=w;return K},
    recAt(rx,ry,n,step,arc,up){for(let i=0;i<n;i++)L.recs.push([rx+i*(step||0),ry+(arc&&n>1?Math.sin(i/(n-1)*Math.PI)*arc:0)+i*(up||0)]);return K},
    rec(off,dy,n,step,arc,up){return K.recAt(s+off,y+dy,n,step==null?1.3:step,arc,up)},
    thin(off,dy,w,o){L.thin.push(Object.assign({x:s+off,w,y:y+dy},o));return K},
    mover(off,dy,w,ax,ay,T){L.movers.push({x:s+off,w,y:y+dy,ax,ay,T});return K},
    bot(k,off,dy,a,b){L.bots.push([k,s+off,y+(dy||0),a==null?null:s+a,b==null?null:s+b]);return K},
    bar(off,dy,r,v){L.bars.push({x:s+off,y:y+dy,r,v});return K},
    jet(off,T,ph,h){L.jets.push({x:s+off,y,T:T||3,ph:ph||0,h:h||3.4});return K},
    spring(off,dy,v){L.springs.push({x:s+off,y:y+(dy||0),v:v||18.5});return K},
    wind(a,b,v){L.winds.push({a:s+a,b:s+b,v});return K},
    gate(off){L.gates.push(s+off);return K},
    /* a wall too tall to jump: Sahab waits at the foot of it */
    wall(h,w,o){L.hints.push([x-10,"Stand on Sahab to bounce up the wall."]);L.pads.push({x:x-2.4,y,nap:o&&o.nap});K.recAt(x-2.4,y+3.4,3,0,0,1.1);y+=h;return K.run(w,{k:"wall",h:h+7})},
    /* a gap too wide to jump: Sahab turns into a hoverboard */
    ride(len){s=x;L.hints.push([x-7,"Everybody on the hoverboard."]);L.boards.push({x0:x+3,x1:x+len-3,y,w:5.6});x+=len;return K},
    end(w){s=x;L.solids.push({x,w:w+30,y,h:7,k:"ground"});L.end=x+w;return K}
  };
  fn(K);if(L.gates.length<5)console.warn("a stage needs five gates");
  /* where the boss waits: a flat floor that every stage shares, so a fight is about the boss and not the ground */
  const E=L.end;L.arena={a:E+1.5,b:E+20,mid:E+12,teeth:E+18.8,x:E+24,y};return L;
}

/* ---------- 1: the scrapyard on the rings of Saturn. Belts that push you. ---------- */
const yard=lay(K=>{
  K.run(26).rec(15,1,4).bot("crawl",21,0,19,25);
  K.gap(2.5).run(9.5).thin(4,1.8,3).rec(4.4,2.7,3,1);
  K.gap(3).to(1).run(13).thin(3,2.1,3).thin(7.2,4,3).rec(7.6,5,3,1).bot("crawl",9,0,5,12.4);
  K.gap(4).to(0).run(16).gate(8).bot("hop",13,0,10,15).rec(4,1,3);
  K.gap(2.5).run(9.5).bot("crawl",3.5,0,1.5,5.5).wall(5.2,10).thin(2,2,3).rec(2.4,3,3,1).bot("crawl",6,0,3.5,9);
  K.to(2).run(6);
  K.skip(11).mover(.8,0,3.4,6.4,0,5.4).rec(2,1.5,6,1.4,.5);
  K.to(1).run(15).gate(9).bot("hop",5,0,2,8).bot("crawl",13,0,10.5,14.5);
  K.ride(32).rec(4,1.4,4,1.2,.8).thin(13,2.6,3).rec(13.4,3.5,3,1).thin(22,2.6,3).rec(22.4,3.5,3,1).bot("fly",10,3).bot("fly",19,3);
  K.run(10).rec(3,1,4,1.2,1.2).bot("spike",5,0,2.5,9);
  K.skip(5.5).mover(1,-.2,3.6,0,4.6,5).rec(2.8,2,3,0,0,1.2);
  K.to(5).run(16.5).gate(10.5).bar(7.3,.1,2.5,1.7).bot("crawl",3.5,0,1.5,5.5);
  K.to(4);[-2.6,2.6,-2.6].forEach((v,i)=>{K.gap(1.6,true).run(8,{k:"belt",v,h:1}).rec(1.5,1,4,1.5);if(i===1)K.bot("crawl",4.2,0,1.5,7)});
  K.skip(9.6).thin(1.6,-.6,2).thin(4.6,-1.6,2).thin(7.3,-2.8,1.8);
  K.to(0).end(21).gate(15).bot("spike",8,0,5,12);
});

/* ---------- 2: the rooftops of Neo Memphis. Spinning signs and steam. ---------- */
const bluff=lay(K=>{
  K.run(24).rec(14,1,4).bot("crawl",19,0,16,23);
  K.gap(3.2).to(1.4).run(11).jet(6,3.2,0).rec(8,1,3);
  K.gap(3.4).to(2.8).run(12).bot("hop",7,0,4,11).rec(3,1,3);
  K.gap(3.6).to(1).run(14).gate(3).bar(8,1.9,1.9,1.5).rec(11,1,3);
  K.gap(3.2).run(10).jet(3.5,3.2,0).jet(6.5,3.2,1.6).rec(4,3.4,2);
  K.wall(5.2,12).bot("crawl",7,0,3,11).rec(4,1,3);
  K.skip(13).thin(1.8,-.4,2.8).thin(5.6,.6,2.8).thin(9.4,-.2,2.8).rec(2.5,.7,2,1).rec(6.3,1.7,2,1).rec(10.1,.9,2,1).bot("fly",8.5,2.2);
  K.to(4.4).run(13).gate(2).bar(7.5,1.9,2.1,-1.7).bot("crawl",11.5,0,10.5,12.6);
  K.ride(30).rec(5,1.4,4,1.3,.8).bot("fly",12,3).rec(14,1.5,4,1.3,.9).bot("fly",21,3);
  K.to(3).run(12).gate(2).jet(5,2.8,0).jet(9,2.8,1.4).rec(6.3,1,2);
  K.gap(3.4).to(2).run(9).bot("spike",5,0,2,8.5);
  K.skip(12).mover(1,-.4,3.2,0,3.4,4.6).mover(6.4,2.4,3.2,0,-3.4,4.6).rec(2.6,2.2,3,0,0,1);
  K.to(3).run(13).gate(4).bar(9,1.9,2,1.6).rec(5,1,2);
  K.gap(3).to(1.4).run(9).bot("hop",5,0,2,8);
  K.gap(3).to(0).end(18).bot("crawl",7,0,3,12).rec(11,1,4);
});

/* ---------- 3: Junkanoo Cay, the Bahamas, on the parade morning. Drums you bounce on. ---------- */
const cay=lay(K=>{
  K.run(25).rec(14,1,4).bot("crawl",20,0,17,24);
  K.gap(3).run(9).spring(5,0).rec(5,3,3,0,0,1).thin(6.6,3.8,3.4).rec(7.2,4.7,3,1);
  K.skip(8.5).spring(2.5,-.6,16).spring(6,-.6,16).rec(2.5,1.8,2,0,0,1).rec(6,1.8,2,0,0,1);
  K.run(12).bot("hop",6,0,3,10).rec(3,1,3);
  K.gap(3.4).to(1).run(12).gate(3).thin(5,2,3).rec(5.4,2.9,3,1).bot("crawl",8,0,4,11);
  K.skip(10).thin(1.6,-.5,2.6,{sink:1}).thin(5.6,-.5,2.6,{sink:1}).rec(2.2,.7,2,1).rec(6.2,.7,2,1);
  K.run(10).spring(7,0,20).rec(7,3,3,0,0,1.1).to(6).run(12).gate(3).bot("crawl",7,0,4,11).rec(6,1,3);
  K.to(2).run(8).bot("spike",5,0,2.5,7.4);
  K.ride(32).rec(5,1.4,4,1.3,.9).bot("fly",11,3).rec(14,1.4,4,1.3,.9).bot("fly",22,3);
  K.to(1).run(12).gate(2).bot("hop",7,0,4,11);
  K.skip(12.5).spring(2.5,-.6,16).spring(6.2,-.2,16).spring(10,-.6,16).rec(2.5,1.8,2,0,0,1).rec(6.2,2.2,2,0,0,1).rec(10,1.8,2,0,0,1).bot("fly",4.4,4.8);
  K.run(12).bot("crawl",6,0,3,10).rec(4,1,3);
  K.gap(3.6).to(0).run(12).gate(3).thin(4,2,3).thin(8,3.8,3).rec(8.4,4.7,3,1).bot("spike",7,0,4,11);
  K.gap(3).end(18).bot("crawl",8,0,4,13).rec(11,1,4);
});

/* ---------- 4: under the ice of Europa. Slippery floors and geysers. ---------- */
const ice={ice:1};
const europa=lay(K=>{
  K.run(18).run(12,ice).rec(2,1,4).bot("crawl",8,0,5,11);
  K.gap(2.6).run(14,ice).jet(8,3.4,0).rec(3,1,3);
  K.gap(3).to(1.2).run(11,ice).bot("hop",6,0,3,9.5).rec(3,1,3);
  K.gap(3).to(2.4).run(8).gate(2).run(9,ice).bot("crawl",5,0,2,8);
  K.skip(11).thin(1.8,0,3,{crumble:1}).thin(6.2,.4,3,{crumble:1}).rec(2.4,1,2,1).rec(6.8,1.4,2,1);
  K.run(15,ice).jet(5,3.2,0).jet(9.5,3.2,1.6).rec(6.4,1,2);
  K.wall(5,12).gate(3).bot("crawl",8,0,5,11).rec(5,1,3);
  K.to(4.4).run(10,ice).bot("spike",6,0,3,9);
  K.skip(11).mover(1,-.2,3.6,6,0,5.2).rec(2.5,1.3,5,1.4,.5).bot("fly",6,3);
  K.run(15,ice).bar(9,1.9,2.1,1.5).rec(3,1,3);
  K.gap(3).to(3).run(12).gate(3).bot("hop",7,0,4,11);
  K.ride(28).rec(5,1.4,4,1.3,.9).bot("fly",11,3).rec(15,1.4,4,1.3,.9);
  K.to(2).run(14,ice).gate(2).jet(6,3,0).jet(10,3,1).rec(7.3,1,2);
  K.gap(2.8).to(1).run(10,ice).bot("crawl",5,0,2,9);
  K.gap(2.8).to(0).end(18).rec(8,1,4).bot("crawl",9,0,5,13);
});

/* ---------- 5: the desert of Kesh, two suns. Wind, and stones that fall away. ---------- */
const kesh=lay(K=>{
  K.run(26).rec(15,1,4).bot("crawl",20,0,17,25);
  K.skip(12).thin(1.6,.4,3,{crumble:1}).thin(6.2,1,3,{crumble:1}).rec(2.2,1.4,2,1).rec(6.8,2,2,1);
  K.to(1).run(16).wind(1,15,-4.2).rec(5,1,4).bot("crawl",10,0,6,14);
  K.gap(3).to(2.2).run(11).gate(3).bot("hop",7,0,4,10);
  K.gap(3).to(3.4).run(10).bot("spike",6,0,3,9.2).thin(3.5,2,3).rec(4,2.9,3,1);
  K.skip(16).wind(0,16,3.6).thin(1.8,-.2,3).thin(6.6,.2,3).thin(11.4,-.2,3).rec(2.4,.9,2,1).rec(7.2,1.3,2,1).rec(12,.9,2,1);
  K.to(3).run(13).bot("crawl",7,0,4,12);
  K.wall(5.2,11).gate(3).rec(4,1,4).bot("crawl",7,0,4.5,10);
  K.skip(14).thin(1.5,-.8,2.8,{crumble:1}).thin(5.7,-1.6,2.8,{crumble:1}).thin(9.9,-2.4,2.8,{crumble:1}).rec(2.2,.2,2,1).rec(6.4,-.6,2,1).rec(10.6,-1.4,2,1);
  K.to(5).run(14).wind(1,13,-4.6).bot("hop",7,0,4,11).rec(9,1,3);
  K.gap(3).to(4).run(12).gate(2).bar(7.5,1.9,2.1,-1.6);
  K.ride(30).rec(5,1.4,4,1.3,.9).bot("fly",12,3).rec(15,1.4,4,1.3,.9).bot("fly",22,3);
  K.to(2.6).run(12).gate(2).bot("spike",7,0,4,11).rec(4,1,3);
  K.skip(8).thin(2.4,-.6,3,{crumble:1}).rec(3,.6,2,1);
  K.to(1).run(10).bot("crawl",5,0,2,9);
  K.gap(2.6).to(0).end(18).rec(8,1,4);
});

/* ---------- 6: Planet Polly, a jungle that glows. Mushrooms, vines and leaves. ---------- */
const polly=lay(K=>{
  K.run(24).rec(14,1,4).bot("hop",19,0,16,23);
  K.gap(3).run(8).spring(5.5,0,19).rec(5.5,3,3,0,0,1);
  K.to(4).run(11).bot("crawl",6,0,3,10).rec(4,1,3);
  K.skip(12).mover(1,-.3,2.8,3.4,0,4.2).mover(8.2,-.3,2.8,0,2,3.8).rec(3,1,3,1.2,.4);
  K.run(12).gate(3).thin(4,2.1,3).thin(7.6,4,3).rec(8,4.9,3,1).bot("spike",7,0,4,11);
  K.to(2).run(9).bot("fly",5,2.8).rec(3,1,3);
  K.skip(14).spring(2.2,-1,17).spring(6.6,-.4,17).spring(11,-1,17).rec(2.2,1.6,2,0,0,1).rec(6.6,2.2,2,0,0,1).rec(11,1.6,2,0,0,1);
  K.to(3).run(12).gate(3).bot("hop",7,0,4,11).rec(4,1,2);
  K.wall(5.2,11).bot("crawl",7,0,3.5,10).rec(4,1,3);
  K.skip(12).thin(1.6,-.6,2.8,{sink:1}).thin(6,-1.2,2.8,{sink:1}).rec(2.2,.5,2,1).rec(6.6,-.1,2,1).bot("fly",9.6,2);
  K.to(6).run(12).gate(3).bar(8,1.9,2.1,1.5);
  K.ride(30).rec(5,1.4,4,1.3,.9).bot("fly",12,3).thin(14,2.5,3).rec(14.4,3.4,3,1).bot("fly",22,3);
  K.to(4).run(12).gate(2).bot("crawl",6,0,3,8).spring(10.5,0,17).rec(10.5,2.8,2,0,0,1);
  K.gap(4).to(2.4).run(10).bot("spike",6,0,3,9);
  K.gap(3).to(1.2).run(9).bot("hop",5,0,2,8);
  K.gap(3).to(0).end(18).rec(8,1,4);
});

/* ---------- 7: the kitchens of Io, a moon made of volcanoes. Fire on a timer, floors that melt. ---------- */
const io=lay(K=>{
  K.run(25).rec(14,1,4).bot("crawl",20,0,17,24);
  K.gap(3).run(13).jet(4.5,3,0).jet(9,3,1.5).rec(6.2,1,2);
  K.skip(12).thin(1.6,.2,3,{crumble:1}).thin(6.2,.8,3,{crumble:1}).rec(2.2,1.2,2,1).rec(6.8,1.8,2,1);
  K.to(1.2).run(12).gate(3).bot("hop",7,0,4,11).rec(4,1,2);
  K.gap(1.6,true).run(9,{k:"belt",v:-2.8,h:1}).jet(5,3.2,0).rec(2,1,2);
  K.gap(1.6,true).run(9,{k:"belt",v:2.8,h:1}).bot("spike",5,0,2.5,8);
  K.gap(2.6).to(2).run(12).bar(7,1.9,2.1,1.7).rec(9.6,1,2);
  K.wall(5.2,12).gate(3).bot("crawl",7,0,4,11).rec(4,1,3);
  K.skip(13).thin(1.4,-.6,2.8,{crumble:1}).thin(5.3,-1,2.8,{crumble:1}).thin(9.2,-1.4,2.8,{crumble:1}).rec(2,.4,2,1).rec(5.9,0,2,1).rec(9.8,-.4,2,1);
  K.to(5).run(14).jet(4,2.8,0).jet(7.5,2.8,.9).jet(11,2.8,1.8).rec(5.2,1,1).rec(8.7,1,1);
  K.gap(3).to(4).run(11).gate(3).bot("hop",7,0,4,10);
  K.ride(30).rec(5,1.4,4,1.3,.9).bot("fly",12,3).rec(15,1.4,4,1.3,.9).bot("fly",22,3);
  K.to(3).run(12).gate(2).bot("crawl",6,0,3.5,8).jet(10,3,0);
  K.skip(10).mover(1,-.2,3.2,4.6,0,4.6).rec(2.5,1.1,4,1.3,.5);
  K.to(1.4).run(10).bot("spike",6,0,3,9);
  K.gap(3).to(0).end(18).rec(8,1,4);
});

/* ---------- 8: the cloud decks of Jupiter. Light feet, long jumps, big wind. ---------- */
const cloud=lay(K=>{
  K.run(24).rec(14,1.6,4,1.4,.8).bot("crawl",19,0,16,23);
  K.gap(5).to(1).run(11).bot("hop",7,0,4,10);
  K.skip(15).thin(2.5,.4,3.2,{sink:1}).thin(9,1,3.2,{sink:1}).rec(3.2,1.6,2,1).rec(9.7,2.2,2,1);
  K.to(2).run(13).gate(3).bot("spike",8,0,5,12).rec(4,1,2);
  K.skip(18).wind(0,18,3.2).thin(4,1,3.2).thin(11.5,.4,3.2).rec(4.7,2.2,2,1).rec(12.2,1.6,2,1);
  K.run(14).wind(1,13,-4).bot("crawl",8,0,5,12).rec(4,1,3);
  K.gap(5.5).to(4).run(11).gate(3).bar(7,2.1,2.2,1.5);
  K.skip(14).mover(2,0,3.2,0,3.6,5).mover(8.5,3.6,3.2,0,-3.6,5).rec(3.6,2.4,3,0,0,1.2);
  K.to(5).run(11).bot("fly",6,3).rec(3,1,3);
  K.gap(5).to(3).run(12).gate(2).bot("hop",7,0,4,11);
  K.ride(34).rec(5,1.6,4,1.4,1).bot("fly",12,3.3).rec(16,1.6,4,1.4,1).bot("fly",25,3.3);
  K.to(2).run(12).gate(2).bot("crawl",7,0,4,11);
  K.skip(16).thin(2.5,0,3,{sink:1}).thin(9.5,-.6,3,{sink:1}).rec(3,1.4,2,1).rec(10,.8,2,1).bot("fly",7,3.6);
  K.to(1).run(12).wind(1,11,-4).bot("spike",7,0,4,10);
  K.gap(4.5).to(0).end(18).rec(8,1,4);
});

/* ---------- 9: inside the game console. Steps that blink with the beat. ---------- */
const beat=k=>({beat:k});
const consoleL=lay(K=>{
  K.run(24).rec(14,1,4).bot("hop",19,0,16,23);
  K.skip(14).thin(1.5,.4,3.4,beat(0)).thin(5.5,.8,3.4,beat(1)).thin(9.5,.4,3.4,beat(0)).rec(2.2,1.4,2,1).rec(6.2,1.8,2,1).rec(10.2,1.4,2,1);
  K.run(12).bot("crawl",6,0,3,10).rec(4,1,3);
  K.gap(3).to(1.4).run(12).gate(3).jet(8,2.8,0).rec(4,1,2);
  K.gap(1.6,true).run(8,{k:"belt",v:3,h:1}).rec(2,1,3).gap(1.6,true).run(8,{k:"belt",v:-3,h:1}).bot("spike",4,0,2,7);
  K.gap(2.6).run(9).spring(6.5,0,20).rec(6.5,3,3,0,0,1.1);
  K.to(6.4).run(12).gate(3).bar(8,1.9,2.1,-1.8);
  K.skip(18).thin(1.5,-.4,3.4,beat(1)).thin(5.5,-.8,3.4,beat(0)).thin(9.5,-.4,3.4,beat(1)).thin(13.5,-.8,3.4,beat(0)).rec(2.2,.7,2,1).rec(6.2,.3,2,1).rec(10.2,.7,2,1).rec(14.2,.3,2,1);
  K.to(5).run(12).bot("hop",7,0,4,11);
  K.to(2).run(10).gate(3).bot("crawl",6,0,4,9).rec(3,1,2);
  K.ride(32).rec(5,1.4,4,1.3,.9).bot("fly",12,3).thin(15,2.5,3.4,beat(0)).rec(15.7,3.4,2,1).bot("fly",23,3);
  K.run(12).gate(2).jet(5.5,2.6,0).jet(9,2.6,1.3).rec(6.7,1,1);
  K.skip(12).mover(1,-.2,3,4,0,4.2).mover(8.2,-.2,3,0,2,3.6).rec(3,1.1,3,1.2,.4);
  K.to(1).run(10).bot("spike",6,0,3,9);
  K.gap(2.8).to(0).end(18).rec(8,1,4);
});

/* ---------- 10: Mane Frame's record vault. A bit of everything. ---------- */
const vault=lay(K=>{
  K.run(24).rec(14,1,4).bot("crawl",19,0,16,23);
  K.gap(3).to(1.2).run(12).jet(4.5,3,0).jet(8.5,3,1.5).rec(6,1,2);
  K.skip(10).thin(1.4,.3,3,beat(0)).thin(5.6,.6,3,beat(1)).rec(2,1.3,2,1).rec(6.2,1.6,2,1);
  K.to(2).run(12).gate(3).bar(8,1.9,2.2,1.8);
  K.gap(1.6,true).run(9,{k:"belt",v:-2.8,h:1}).bot("crawl",5,0,2,8).rec(2,1,3);
  K.gap(2.6).run(9,ice).bot("hop",5,0,2,8);
  K.wall(5.2,12).gate(3).bot("spike",7,0,4,11).rec(4,1,2);
  K.skip(13).thin(1.4,-.5,2.8,{crumble:1}).thin(5.3,-.9,2.8,{crumble:1}).thin(9.2,-1.3,2.8,{crumble:1}).rec(2,.5,2,1).rec(5.9,.1,2,1).rec(9.8,-.3,2,1).bot("fly",7,3);
  K.to(5).run(9).spring(6.5,0,19).rec(6.5,3,2,0,0,1.1).to(9).run(11).bot("crawl",6,0,3,10);
  K.to(5).run(14).gate(4).wind(4,13,-4.2).jet(8,3,0).rec(10,1,2);
  K.ride(32).rec(5,1.4,4,1.3,.9).bot("fly",11,3).thin(14,2.5,3).rec(14.4,3.4,3,1).bot("fly",23,3);
  K.to(3).run(12).gate(2).bot("hop",7,0,4,11);
  K.skip(11).mover(1,-.2,3.2,0,2.8,4.4).mover(6.4,2.6,3.2,0,-2.8,4.4).rec(2.6,2,2,0,0,1);
  K.run(12).bar(4.5,1.9,2,1.6).bot("spike",9.5,0,7.8,11);
  K.gap(3).to(1.4).run(8).bot("crawl",4,0,1.5,7);
  K.gap(3).to(0).end(18).rec(8,1,4);
});

/* zones: what the TV calls each of the five parts. tip: the one thing worth knowing there; it shows for a few seconds and goes away.
   boss.moves: one list for each part of the fight (games/run-sim.js knows the moves). w and h: half its width and its height. */
const LIST=[
{id:"yard",name:"The Ring Yard",where:"Saturn's rings, 2164",say:"The first crate of records is in a scrapyard on Saturn's rings. Watch the belts.",L:yard,
  zones:["The loading dock","The crusher wall","The long gap","The spinning arm","The last stretch"],tips:["Jump on bots. The red spiky ones need a power.","Stand on Sahab to bounce up the wall.","Everybody on the hoverboard.","Watch that arm. Then push back on the belts.","Something big is up ahead."],
  boss:{id:"clamp",name:"Big Clamp",moves:[["aim","roll","aim","pull"],["aim","aim","roll","aim","pull"]],w:1.45,h:2.1}},
{id:"bluff",name:"Bluff City Rooftops",where:"Neo Memphis, 2147",say:"Memphis soul is locked in a speaker on the rooftops. Mind the steam.",L:bluff,
  zones:["Rooftop row","The big sign","Over the avenue","The steam works","The last roof"],tips:["Steam shoots up right after it hisses.","Stand still and time the sign.","Everybody on the hoverboard.","One vent at a time.","You can hear the bass from here."],
  boss:{id:"feedback",name:"DJ Feedback",moves:[["waves","low","heat"],["waves","low","high","waves","heat"]],w:1.7,h:3}},
{id:"cay",name:"Junkanoo Cay",where:"The Bahamas, parade morning",say:"The goatskin drums still work. Bounce on them to reach the parade records.",L:cay,
  zones:["Down on the dock","Floating barrels","Out past the reef","Drum row","The far beach"],tips:["Bounce on the drums.","Barrels sink. Keep it moving.","Everybody on the hoverboard.","Drum to drum. Don't stop.","That shell just moved."],
  boss:{id:"conch",name:"King Conch",moves:[["charge"],["roll","charge","waves","charge"]],w:1.6,h:2.1}},
{id:"europa",name:"Under Europa",where:"Jupiter's ice moon",say:"Cool jazz, on ice. The floor is slick, so start stopping early.",L:europa,
  zones:["The thin ice","Geyser hall","The ice shelf","The deep crossing","The cold door"],tips:["Ice is slick. Let go early.","Cracked ice drops out from under you.","Take it slow up here.","Everybody on the hoverboard.","Somebody big is stomping."],
  boss:{id:"frost",name:"Big Frosty",moves:[["hop","hop","slam"],["rain","hop","hop","hop","slam"]],w:1.6,h:2.5,quake:1}},
{id:"kesh",name:"The Dunes of Kesh",where:"A desert with two suns",say:"The oldest drum songs are out past the gate. The wind has opinions.",L:kesh,
  zones:["The old road","Windy ridge","The high wall","The long dune","The buried court"],tips:["Old stones fall. Don't stand around.","Lean into the wind, or ride it.","Stand on Sahab to bounce up the wall.","Everybody on the hoverboard.","The sand is moving."],
  boss:{id:"claws",name:"Sandy Claws",moves:[["dig","digup"],["dig","dig","rain","digup"]],w:1.6,h:1.9}},
{id:"polly",name:"Planet Polly",where:"A jungle that glows in the dark",say:"The birds here learned every song we lost. Bounce on the mushrooms.",L:polly,
  zones:["The glow path","The vines","Mushroom hop","The canopy","The nest"],tips:["Bounce on the mushrooms.","Wait for the vine to come to you.","Mushroom to mushroom.","Everybody on the hoverboard.","Somebody is repeating us."],
  boss:{id:"macaw",name:"Mama Macaw",moves:[["dive","dive","tired"],["rain","dive","dive","dive","tired"]],w:1.6,h:2,fly:1}},
{id:"io",name:"The Kitchens of Io",where:"A moon made of volcanoes",say:"Somebody is frying our funk records. Get them off the stove.",L:io,
  zones:["The prep line","The hot belts","The top shelf","Over the fryer","The big burner"],tips:["Fire comes up right after the glow.","The belts push. Push back.","Stand on Sahab to bounce up the wall.","Everybody on the hoverboard.","Smells like something burning."],
  boss:{id:"skillet",name:"Hot Skillet",moves:[["rain","slam"],["roll","rain","hop","slam"]],w:1.7,h:1.5,quake:1}},
{id:"cloud",name:"Cloud Nine",where:"The sky of Jupiter",say:"You're light up here, so jump big. The gospel records are above the storm.",L:cloud,grav:.62,
  zones:["The first cloud","The crosswind","The high deck","The jet stream","The eye"],tips:["You're light here. Jump big.","Let the wind carry you.","Clouds sink. Keep it moving.","Everybody on the hoverboard.","It got quiet all of a sudden."],
  boss:{id:"cyclone",name:"Auntie Cyclone",moves:[["gust","tired"],["gust","dive","gust","tired"]],w:1.7,h:2.3,fly:1}},
{id:"console",name:"Inside the Console",where:"Morpheus' game room, on the wrong side of the glass",say:"The bounce tapes are in the machine. Some steps are only there on the beat.",L:consoleL,
  zones:["Press start","The conveyor bus","The high score","The memory lane","The last save"],tips:["Blue and pink steps take turns.","Ride the belt, then fight it.","Wait for the blink.","Everybody on the hoverboard.","This part looks glitchy."],
  boss:{id:"lag",name:"Sir Lagsalot",moves:[["low","blink"],["low","blink","high","blink"]],w:1.3,h:2.5}},
{id:"vault",name:"The Record Vault",where:"Mane Frame's tower, off the map",say:"This is it. Mane Frame is in there, and so is everything Mane Frame took.",L:vault,
  zones:["The front door","The guard room","The stacks","The wind shaft","The last door"],tips:["You've seen all of this before.","Stand on Sahab to bounce up the wall.","Don't stand around.","Everybody on the hoverboard.","Deep breath. Here we go."],
  boss:{id:"mane",name:"Mane Frame",moves:[["low","aim"],["rain","low","high","charge"],["waves","hop","hop","blink","gust","charge"]],w:1.7,h:2.6,quake:1}}
];
const by={};
/* finishes a stage and puts it at the end of the list */
function add(s){s.n=LIST.indexOf(s)+1||LIST.push(s);by[s.id]=s;s.tips=s.tips.map(t=>/hoverboard|bounce up the wall/.test(t)?"":t);s.tips.forEach((t,k)=>{if(t)s.L.hints.push([s.L.gates[k],t])});s.L.hints.sort((a,b)=>a[0]-b[0])}
LIST.forEach(add);
return {LIST,lay,add,get:id=>by[id]||LIST[0],VILLAIN:"Mane Frame"};
})();
