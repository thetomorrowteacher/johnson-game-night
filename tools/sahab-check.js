/* Plays months of raising Sahab to see how fast she grows: node tools/sahab-check.js
   Also checks that nothing gets stuck, goes below zero or breaks on an old save. */
const K=require("../sahab-sim.js"),assert=require("assert"),H=3600e3;
function play(name,{every,rounds,skill,drills}){
  let t=1.8e12;const s=K.born(t),at={};let nights=0;
  while(s.lv<K.MAX&&nights<400){
    nights++;t+=every*24*H;K.wake(s,t);K.gift(s,nights,(nights*.37)%1);K.unbox(s,t,(nights*.61)%1);
    const look=()=>{Object.keys(K.NEEDS).forEach(k=>{if(s.need[k]<60)K.care(s,k)});for(let i=0;i<drills&&s.en>0;i++){s.en--;t+=60e3;K.tick(s,t);K.train(s,Object.keys(K.DRILLS)[i%3],skill)}Object.keys(K.POWERS).forEach(p=>K.power(s,p))};
    look();K.start(s,"half",t);for(let r=0;r<rounds;r++){t+=12*60e3;K.tick(s,t);K.round(s,r%2);look()}
    [4,8,12,16,20].forEach(l=>{if(s.lv>=l&&!at[l])at[l]=nights});
    assert(s.tr>=0&&s.en>=0&&s.en<=K.ENERGY&&Object.values(s.need).every(n=>n>=0&&n<=100));
  }
  console.log(name.padEnd(34),"nights to level",Object.entries(at).map(([l,n])=>l+": "+n).join(", "),"| treats left",s.tr,"| powers",Object.values(s.pw).join(""));return nights;
}
assert(play("Game night twice a week, 6 games",{every:3.5,rounds:6,skill:.75,drills:5})<30);
play("Same, but nobody trains her",{every:3.5,rounds:6,skill:0,drills:0});
play("Ten minutes a day, no games",{every:1,rounds:0,skill:.75,drills:5});
play("Little kids, most tries missed",{every:3.5,rounds:4,skill:.25,drills:5});
/* a clock set back, a half-empty save, silly scores */
const s=K.whole({lv:3,need:{food:10}},1000);K.tick(s,0);assert.equal(s.need.fun,45);assert(K.train(s,"wits",99).xp<30);assert.equal(K.train(s,"nope",1),null);assert.equal(K.power(s,"star"),null);
const p=K.born(0);p.tr=0;p.need.food=0;assert.equal(K.care(p,"food").k,"poor");assert(K.wake(p,9*H).xp>0);assert.equal(K.low(p),"food");
/* a week of gifts with days skipped: the count goes on, day 7 is the big one, and one gift a day is all there is */
const g=K.born(0),big=[1,3,4,9,10,20,31].map(d=>{const e=K.gift(g,d,.5);assert.equal(K.gift(g,d,.5),null);return e});assert.deepEqual(big.map(e=>e.n),[1,2,3,4,5,6,7]);assert(big[6].toy&&big[6].tr===12);assert.equal(K.giftNo(g),1);
/* boxes: one at a time, never early, still there a month later, and a clock that was set back can't lock one for years */
const b=K.born(0);assert(K.start(b,"four",0));assert.equal(K.start(b,"hour",0),null);assert.equal(K.unbox(b,4*H-1,0),null);assert.equal(K.unbox(b,720*H,0).tr,5);K.start(b,"half",1e12);K.tick(b,0);assert.equal(b.box.at,12*H);
for(let i=0;i<40;i++){b.box=null;K.start(b,"half",0);K.unbox(b,12*H,0)}assert.equal(Object.keys(b.toys).length,Object.keys(K.TOYS).length);
/* a visit happens once a year and leaves its own keepsake, also for an edition that didn't exist yet */
const v={id:"birthday-coral",key:"birthday-coral-2027"};assert.equal(K.visit(b,v).toy,"birthday-coral");assert.equal(K.visit(b,v),null);assert(K.visit(b,{id:v.id,key:"birthday-coral-2028"}));assert.equal(K.thing(v.id).name,"Coral's Birthday Ribbon");assert.equal(K.thing("halloween").name,"Souvenir");
assert.equal(K.whole({box:{k:"nope",at:5}},0).box,null);
console.log("ok");
