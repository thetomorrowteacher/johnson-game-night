/* Square Up: the arenas. Each one is built out of a place the crew has already been, so it borrows that world's look from games/run-worlds.js.
   Metres. The middle of the arena is x = 0, the main floor is y = 0. They go from easy to tricky.
   solids  thick ground you can't drop through         thin    ledges you can jump up through and drop down from (crumble: they break, beat: they blink)
   movers  ledges that travel                           jets    steam or fire that shoots up on a clock        springs  bounce you
   bars    spinning arms that knock you away            winds   pushes everybody in it
   zone    how far out you can fly before you're gone: [sideways, down, up] */
window.GN_BRAWLSTAGES=(function(){
"use strict";
const g=(x,w,y,o)=>Object.assign({k:"ground",x,w,y,h:13},o),t=(x,w,y,o)=>Object.assign({k:"thin",x,w,y},o),m=(x,w,y,ax,ay,T)=>({x,w,y,ax,ay,T});
const LIST=[
  {id:"juke",name:"Juke Joint Porch",say:"One big floor and two ledges. Good place to learn.",solids:[g(-11,22,0)],thin:[t(-8.5,5,3.3),t(3.5,5,3.3)],tip:"Knock them off the porch."},
  {id:"cay",name:"Parade Route",say:"Drums on both ends bounce you sky high.",solids:[g(-12,24,0)],thin:[t(-3.5,7,4.4)],springs:[[-10.4,0],[10.4,0]],tip:"The drums bounce you."},
  {id:"bluff",name:"Two Roofs",say:"Two rooftops with a drop in the middle.",solids:[g(-13,10.5,0),g(2.5,10.5,0)],thin:[t(-3,6,2.9),t(-11,4,3.6),t(7,4,3.6)],tip:"Watch the gap in the middle."},
  {id:"lagos",name:"Friday Night Flyover",say:"The ledges drive back and forth.",solids:[g(-9,18,0)],movers:[m(-15,4.5,1.8,8,1.6,7),m(10.5,4.5,3.4,-8,1.6,8.5)],thin:[t(-2.5,5,6.4)],tip:"Ledges move. Ride one back."},
  {id:"sugar",name:"Sweet Tooth",say:"The candy ledges break under you, then grow back.",solids:[g(-7,14,0)],thin:[t(-13,4.4,1.4,{crumble:1}),t(8.6,4.4,1.4,{crumble:1}),t(-6.8,4.4,3.7,{crumble:1}),t(2.4,4.4,3.7,{crumble:1})],tip:"Don't stand still on candy."},
  {id:"io",name:"Hot Kitchen",say:"The stove kicks on. When it glows, move.",solids:[g(-11.5,23,0)],jets:[[-6,0,4.6,5.2,0],[0,0,4.6,5.2,1.7],[6,0,4.6,5.2,3.4]],thin:[t(-10,4.6,3.5),t(5.4,4.6,3.5)],tip:"When the stove glows, move."},
  {id:"cloud",name:"Windy Nine",say:"The wind changes its mind. Lean into it.",solids:[g(-8,16,0),g(-15.5,4,1.8),g(11.5,4,1.8)],thin:[t(-2.8,5.6,3.8)],winds:[[-20,20,2.6]],tip:"Lean into the wind."},
  {id:"europa",name:"Black Ice",say:"No grip at all. Brake early.",solids:[g(-11,22,0,{ice:1})],thin:[t(-9.5,4.5,3.2),t(5,4.5,3.2),t(-2.4,4.8,6)],tip:"It's ice. Brake early."},
  {id:"tock",name:"Inside the Clock",say:"Two arms sweep the floor. Jump them or eat them.",solids:[g(-12,24,0)],bars:[[-6.6,1.5,2.6,1.7],[6.6,1.5,2.6,-1.7]],thin:[t(-2.6,5.2,3.6)],tip:"Jump the clock arms."},
  {id:"console",name:"Last Level",say:"Pink, then blue. Half the ledges are never there.",solids:[g(-5.5,11,0)],thin:[t(-12.5,5,.6,{beat:0}),t(7.5,5,.6,{beat:1}),t(-8.2,4.6,3.6,{beat:1}),t(3.6,4.6,3.6,{beat:0}),t(-2.3,4.6,6.4)],tip:"Pink and blue ledges take turns."}
];
LIST.forEach(s=>{
  s.where="Built on the Banneker's hard-light deck";
  s.L={solids:s.solids,thin:s.thin||[],movers:s.movers||[],bars:(s.bars||[]).map(([x,y,r,v])=>({x,y,r,v})),jets:(s.jets||[]).map(([x,y,h,T,ph])=>({x,y,h,T,ph})),springs:(s.springs||[]).map(([x,y])=>({x,y})),winds:(s.winds||[]).map(([a,b,v])=>({a,b,v})),gates:[0],arena:{a:-40,b:40,x:0,y:0,mid:0},end:99,boards:[],pads:[]};
  s.zone=s.zone||[21,-10,15.5];
  const w=s.solids.slice().sort((a,b)=>b.w-a.w)[0];s.home=[w.x+1.2,w.x+w.w-1.2,w.y];
});
return {LIST,get:id=>LIST.find(s=>s.id===id)||LIST[0]};
})();
