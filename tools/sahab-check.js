/* Plays months of raising Sahab to see how fast she grows: node tools/sahab-check.js
   Also checks that nothing gets stuck, goes below zero or breaks on an old save. */
const K=require("../sahab-sim.js"),assert=require("assert"),H=3600e3;
function play(name,{every,rounds,skill,drills}){
  let t=1.8e12;const s=K.born(t),at={};let nights=0;
  while(s.lv<K.MAX&&nights<400){
    nights++;t+=every*24*H;K.wake(s,t);
    const look=()=>{Object.keys(K.NEEDS).forEach(k=>{if(s.need[k]<60)K.care(s,k)});for(let i=0;i<drills&&s.en>0;i++){s.en--;t+=60e3;K.tick(s,t);K.train(s,Object.keys(K.DRILLS)[i%3],skill)}Object.keys(K.POWERS).forEach(p=>K.power(s,p))};
    look();for(let r=0;r<rounds;r++){t+=12*60e3;K.tick(s,t);K.round(s,r%2);look()}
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
console.log("ok");
