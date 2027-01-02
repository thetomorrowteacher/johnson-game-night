/* The puzzles of Don't Overthink It (games/think.js). All written for this game.
   One line a puzzle: P(floor 1 to 10, kind, id, question, answer, why, more)
     kind     w words, n numbers, l logic. more.pic (a drawing) makes it a picture puzzle too.
     answer   ["right","wrong","wrong","wrong"]  tap one; the right one comes first here and the game shuffles them (more.keep: leave the order of more.keep)
              12                                 type a number
              "HEART"                            type a word; more.also: other spellings that count
     why      one short sentence, shown with the answer
   After a change run: node tools/think-check.js. It works the answers out again by itself wherever a computer can. */
(function(root){
"use strict";
const INK="#1b2140",GOLD="#e0a030",BLUE="#2f62c4",TEAL="#1f8a7a",RED="#b8324a",PAPER="#fff";
const ln=`stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const svg=(w,h,s,say)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${say}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
const txt=(x,y,t,z,c)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-weight="900" font-size="${z||40}" text-anchor="middle" fill="${c||INK}">${t}</text>`;
/* one shape in a 100 by 100 box around x,y */
function shape(t,x,y,r){
  const g=s=>`<g transform="translate(${x} ${y}) rotate(${r||0})" ${ln}>${s}</g>`;
  if(t==="circle")return g(`<circle r="38" fill="${BLUE}"/>`);
  if(t==="square")return g(`<rect x="-35" y="-35" width="70" height="70" fill="${GOLD}"/>`);
  if(t==="tri")return g(`<path d="M0-40L40 32H-40Z" fill="${TEAL}"/>`);
  if(t==="arrow")return g(`<path d="M0-44L36-4H14V42H-14V-4H-36Z" fill="${RED}"/>`);
  if(t==="ef")return g(`<path d="M-24-42H28V-18H4V-4H22V18H4V42H-24Z" fill="${BLUE}"/>`);
  if(t==="fe")return g(`<path d="M24-42H-28V-18H-4V-4H-22V18H-4V42H24Z" fill="${BLUE}"/>`);
  return g(`<circle r="38" fill="none" stroke-dasharray="10 12"/>`)+txt(x,y+18,"?",52);
}
const row=(l,say,names)=>svg(l.length*120,names?160:120,l.map((a,i)=>{const [t,r]=[].concat(a);return shape(t,60+i*120,60,r)+(names?txt(60+i*120,152,"ABCDEF"[i],40):"")}).join(""),say);
const grid=(n,say)=>svg(300,300,`<g ${ln} fill="none"><rect x="20" y="20" width="260" height="260" fill="${PAPER}"/>${Array.from({length:n-1},(_,i)=>{const p=20+260/n*(i+1);return `<path d="M${p} 20V280M20 ${p}H280"/>`}).join("")}</g>`,say);
function clock(h,m,flip,say){
  const hand=(a,l,w,c)=>`<path d="M0 0V-${l}" transform="rotate(${a})" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return svg(240,240,`<g transform="translate(120 120)${flip?" scale(-1 1)":""}"><circle r="106" fill="${PAPER}" stroke="${INK}" stroke-width="9"/>${Array.from({length:12},(_,i)=>`<path d="M0-96V-${i%3?86:78}" transform="rotate(${i*30})" stroke="${INK}" stroke-width="${i%3?4:8}"/>`).join("")}${hand((h%12+m/60)*30,50,12,INK)}${hand(m*6,76,7,RED)}<circle r="9" fill="${INK}"/></g>`,say);
}
function die(n){const s={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n];
  return svg(220,200,`<rect x="40" y="30" width="140" height="140" rx="22" fill="${PAPER}" ${ln}/>${s.map(([a,b])=>`<circle cx="${110+a*40}" cy="${100+b*40}" r="13" fill="${INK}"/>`).join("")}`,"The top of a die shows "+n+" dots")}
/* a big triangle cut into n rows */
function tri(n,say){const S=270/n,H=S*.866,at=(r,c)=>[150+(c-r/2)*S,16+r*H];let p="";for(let r=0;r<n;r++)for(let c=0;c<=r;c++){const a=at(r,c),b=at(r+1,c),d=at(r+1,c+1);p+=`M${a}L${b}L${d}Z`}return svg(300,30+270*.866,`<path d="${p}" fill="${PAPER}" ${ln}/>`,say)}
/* stacks of blocks seen from the front corner: h[row from the back][column] */
function blocks(h,say){const u=44,px=(x,y,z)=>[(x-y)*u*.866,(x+y)*u*.5-z*u],out=[],R=h.length,C=h[0].length;let a=1e9,b=-1e9,c=1e9,d=-1e9;
  const f=(pts,col)=>{pts.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)});out.push(`<path d="M${pts.map(p=>p.map(v=>v.toFixed(1))).join("L")}Z" fill="${col}"/>`)};
  for(let y=0;y<R;y++)for(let x=0;x<C;x++)for(let z=0;z<h[y][x];z++){f([px(x,y+1,z),px(x+1,y+1,z),px(x+1,y+1,z+1),px(x,y+1,z+1)],"#c9821f");f([px(x+1,y,z),px(x+1,y+1,z),px(x+1,y+1,z+1),px(x+1,y,z+1)],"#8f5713");f([px(x,y,z+1),px(x+1,y,z+1),px(x+1,y+1,z+1),px(x,y+1,z+1)],"#ffd88a")}
  return svg(Math.ceil(b-a+12),Math.ceil(d-c+12),`<g transform="translate(${6-a} ${6-c})" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${out.join("")}</g>`,say)}
function dots(rows){return svg(rows.length*130+110,150,rows.map((n,i)=>{let s="";for(let r=0;r<n;r++)for(let c=0;c<=r;c++)s+=`<circle cx="${70+i*130+(c-r/2)*24}" cy="${130-(n-1-r)*24}" r="10" fill="${BLUE}"/>`;return s}).join("")+txt(rows.length*130+50,130,"?",64),"Triangles made of dots: "+rows.map(n=>n*(n+1)/2).join(", ")+", and then a question mark")}
function scales(l){const S={c:"circle",s:"square",t:"tri"};const side=(k,x,y)=>[...k].map((q,i)=>`<g transform="translate(${x+(i-(k.length-1)/2)*52} ${y}) scale(.56)">${shape(S[q]||"what",0,0)}</g>`).join("");
  return svg(l.length*330,170,l.map(([a,b],i)=>`<g transform="translate(${i*330} 0)"><path d="M35 86H295M165 86V146M115 150H215" ${ln} fill="none"/><path d="M35 86h110M185 86h110" stroke="${GOLD}" stroke-width="12" stroke-linecap="round"/>${side(a,90,54)}${side(b,240,54)}</g>`).join(""),"Two balanced scales, and a third with a question mark")}
const dotgrid=n=>svg(260,260,Array.from({length:n*n},(_,i)=>`<circle cx="${34+(i%n)*192/(n-1)}" cy="${34+Math.floor(i/n)*192/(n-1)}" r="13" fill="${BLUE}"/>`).join(""),n+" rows of "+n+" dots");
const mirror=w=>svg(w.length*64+40,120,`<rect x="6" y="6" width="${w.length*64+28}" height="108" rx="18" fill="#dcecf8" ${ln}/><g transform="translate(${w.length*64+40} 0) scale(-1 1)">${txt((w.length*64+40)/2,86,w,76)}</g>`,"A word, seen in a mirror");

const LIST=[],P=(f,k,id,q,a,why,more)=>LIST.push(Object.assign({f,k,id,q,a,why},more||{}));

/* ---------- floor 1 ---------- */
P(1,"w","cat","Which of these words has a pet hiding in it?",["SCATTER","DOLLAR","WINDOW","PURPLE"],"There's a CAT in sCATter.");
P(1,"l","sahab-lamp","Sahab sits between the lamp and the plant. The plant is on Sahab's right. Where is the lamp?",["On Sahab's left","On Sahab's right","Behind the plant","On top of Sahab"],"Between means one on each side. For now, the lamp is still standing.");
P(1,"n","down-two","10, 8, 6, ?, 2. What number is missing?",4,"It goes down by two each time.");
P(1,"l","next-shape","What comes next?",["A square","A circle","A triangle","Nothing"],"Circle, square, circle, square. It just keeps taking turns.",{pic:()=>row(["circle","square","circle","square","circle","?"],"Circle, square, circle, square, circle, and a question mark")});
P(1,"n","bus","Three people are on the bus. Two more get on and one gets off. How many are riding now?",4,"3 and 2 make 5, and one went home.");
P(1,"w","plate","Take the first letter off PLATE. What word is left?","LATE","PLATE without the P is LATE.");
P(1,"l","upside","Which one is not like the others?",["C","A","B","D"],"C is standing on its head.",{keep:["A","B","C","D"],pic:()=>row([["tri",0],["tri",0],["tri",180],["tri",0]],"Four triangles. A, B and D point up. C points down.",1)});
P(1,"l","after-friday","Today is the day after Friday. What day is it?",["Saturday","Sunday","Thursday","Monday"],"Friday, then Saturday. Cartoons are on.");
P(1,"w","mom","Which word is the same backward?",["MOM","CAT","HAT","SUN"],"M, O, M. She's the same whichever way you look at it.");
P(1,"n","legs","Two dogs and one chicken walk in. How many legs is that?",10,"4 and 4 and 2 make 10.");
/* ---------- floor 2 ---------- */
P(2,"w","chair","Which word is still a real word when you take off its first letter?",["CHAIR","HOUSE","GREEN","PIZZA"],"CHAIR turns into HAIR.");
P(2,"n","coins","Which pile is worth the most money?",["8 dimes","3 quarters","14 nickels","60 pennies"],"The dimes make 80 cents. The quarters only make 75.");
P(2,"l","boats","The red boat beat the blue boat. The blue boat beat the green boat. Who came in last?",["The green boat","The red boat","The blue boat","It was a tie"],"Red, blue, green. That's the order they came in.");
P(2,"n","four-squares","How many squares can you find?",5,"Four little ones, and the big one around them.",{pic:()=>grid(2,"A square cut into four smaller squares")});
P(2,"w","coat","Change the first letter of BOAT and you get something you can wear. What is it?","COAT","BOAT turns into COAT.");
P(2,"n","doubles","1, 2, 4, 8, 16. What comes next?",32,"Each number is the one before it, doubled.");
P(2,"l","three-days","What day comes three days after Sunday?",["Wednesday","Tuesday","Thursday","Monday"],"Monday, Tuesday, Wednesday. Don't count Sunday itself.");
P(2,"l","half-hour","What time will it be in half an hour?",["3:30","4:00","2:30","3:15"],"It's 3:00 now, so it will be 3:30.",{pic:()=>clock(3,0,0,"A clock that shows three o'clock")});
P(2,"n","line-five","Five people are in line, and Eden is the last one. How many people are ahead of Eden?",4,"Five in line, and one of them is Eden.");
P(2,"w","near","Three of these words rhyme. Which one doesn't?",["NEAR","BEAR","CHAIR","SHARE"],"NEAR looks just like BEAR, but it doesn't sound like it.");
/* ---------- floor 3 ---------- */
P(3,"w","month","Which month has the shortest name?","MAY","Three letters. June and July have four.");
P(3,"n","pizza","A pizza has 8 slices. Four people eat one slice each. Then two of them come back for one more. How many slices are left?",2,"4 slices, then 2 more, makes 6 gone.");
P(3,"n","die","On a die, opposite sides always add up to 7. This is the top. How many dots are on the bottom?",2,"5 and 2 make 7.",{pic:()=>die(5)});
P(3,"l","lamp-room","Every lamp in the library is lit. This lamp is not lit. What do you know for sure?",["It isn't in the library","It's broken","Somebody blew it out","The library is closed"],"If it were in the library, it would be lit.");
P(3,"w","stone","Which word has a number hiding in it?",["STONE","BREAD","CLOUD","GRAPE"],"There's a ONE in stONE.");
P(3,"n","wrong-three","3, 6, 9, 13, 15. One of these numbers doesn't belong. Which one?",["13","9","6","15"],"Counting by threes goes 3, 6, 9, 12, 15.");
P(3,"l","yesterday","Yesterday was Monday. What day is the day after tomorrow?",["Thursday","Wednesday","Friday","Tuesday"],"Today is Tuesday, tomorrow is Wednesday, and then it's Thursday.");
P(3,"w","mirror","You see this word in a mirror. What does it say?","RIVER","Read it from right to left: RIVER.",{pic:()=>mirror("RIVER")});
P(3,"n","eggs","One egg takes 8 minutes to boil. How many minutes do three eggs take, all in the same pot?",8,"They boil together. Same pot, same 8 minutes.");
P(3,"w","chain","MOON, NEST, TIGER. Which word comes next?",["RAIN","SUN","GOLD","APPLE"],"Each word starts with the last letter of the word before it.");
/* ---------- floor 4 ---------- */
P(4,"w","earth","Mix up the letters of EARTH. You get something inside your chest. What is it?","HEART","Same five letters: HEART.");
P(4,"n","twins","I'm a number with two digits. Both digits are the same, and they add up to 12. What number am I?",66,"6 and 6 make 12.");
P(4,"l","drums","Everybody who plays the drums wears gloves. Blip isn't wearing gloves. What do you know for sure?",["Blip doesn't play the drums","Blip plays the drums","Blip has cold hands","Everybody with gloves plays the drums"],"If Blip played the drums, Blip would have gloves on.");
P(4,"l","arrows","Which way will the next arrow point?",["Left","Right","Up","Down"],"It makes a quarter turn to the right every time.",{pic:()=>row([["arrow",0],["arrow",90],["arrow",180],"?"],"Arrows that point up, then right, then down, then a question mark")});
P(4,"n","ten-and-21","Two numbers add up to 10. Multiply them and you get 21. Which two numbers?",["3 and 7","4 and 6","2 and 8","5 and 5"],"3 and 7 make 10, and 3 times 7 is 21.");
P(4,"w","bow","One little word finishes all three: RAIN__, CROSS__, EL__. What is it?","BOW","RAINBOW, CROSSBOW, ELBOW.");
P(4,"l","fast-clock","The kitchen clock runs 10 minutes fast. It says 6:05. What time is it really?",["5:55","6:15","5:45","6:05"],"Fast means it's ahead, so take 10 minutes away.");
P(4,"n","blocks-5","How many blocks are in this pile? Every block sits on the floor or on another block.",5,"Four on the floor and one on top. The one in the back counts too.",{pic:()=>blocks([[2,1],[1,1]],"A small pile of blocks, two high in the back corner")});
P(4,"n","ones","Write down every number from 1 to 12. How many times do you write the digit 1?",5,"1, 10, 12, and two of them in 11.");
P(4,"w","pocket","Which word never uses the same letter twice?",["POCKET","LETTER","BANANA","COFFEE"],"P, O, C, K, E, T. Six letters, all different.");
/* ---------- floor 5 ---------- */
P(5,"w","four","Which number has just as many letters as it says?",["FOUR","FIVE","SIX","TEN"],"F, O, U, R. Four letters. It's the only number in English that does that.");
P(5,"n","dot-triangles","How many dots will the next triangle have?",15,"Every triangle gets one more row: add 2, add 3, add 4, and now add 5.",{pic:()=>dots([1,2,3,4])});
P(5,"l","cups","Sahab knocks a cup off the table every 5 minutes. There are 6 cups, and the first one falls at 7:00. When does the last one fall?",["7:25","7:30","7:35","7:20"],"Six cups, but only five waits in between.");
P(5,"w","kayak","LEVEL, NOON, RADAR. Which word belongs with them?",["KAYAK","CANOE","TRAIN","MIRROR"],"They all read the same backward.");
P(5,"n","shakes","Four friends meet, and everybody shakes hands with everybody else once. How many handshakes is that?",6,"3 for the first friend, then 2 new ones, then 1.");
P(5,"n","triangles-5","How many triangles can you find?",5,"Four small ones, and the big one.",{pic:()=>tri(2,"A triangle cut into four smaller triangles")});
P(5,"n","rope","You have one long rope, and you cut one piece at a time. How many cuts until you have 5 pieces?",4,"Every cut makes one more piece, and you started with one.");
P(5,"w","dog","Read these letter by letter. Which one has an animal hiding in it?",["DO GO INSIDE","COME SIT DOWN","PLAY THE SONG","CALL ME LATER"],"DO GO. Close up the gap and there's a DOG.");
P(5,"n","couch","Two grown-ups and three kids sit in a row. The grown-ups take the two ends. How many kids sit right next to a grown-up?",2,"The kid in the middle only has kids on both sides.");
P(5,"l","fifteenth","The 1st of the month is a Tuesday. What day is the 15th?",["Tuesday","Wednesday","Monday","Thursday"],"The 8th and the 15th are one week and two weeks later. Same day.");
/* ---------- floor 6 ---------- */
P(6,"w","planet","Take the last letter off. Then do it again. Which one is a real word both times?",["PLANET","MARKET","BASKET","TICKET"],"PLANET, PLANE, PLAN.");
P(6,"n","double-one","1, 3, 7, 15. What comes next?",31,"Double it and add one.");
P(6,"l","front-row","Ennis, Coral, Esse and Eden sit in four seats in a row. Ennis has the seat all the way on the left. Esse is not on an end. Coral and Eden sit next to each other. Who sits next to Ennis?",["Esse","Coral","Eden","Nobody"],"Put Esse anywhere else, and Coral and Eden get split up.");
P(6,"l","mirror-clock","You see this clock in a mirror. What time is it really?",["7:30","4:30","5:30","8:30"],"A mirror swaps left and right, so 4:30 is really 7:30.",{pic:()=>clock(7,30,1,"A clock in a mirror. In the mirror it looks like half past four.")});
P(6,"n","pears","Two pears and a mango cost 7 dollars. One pear and a mango cost 5 dollars. How many dollars is a pear?",2,"The only difference is one pear, and it costs 2 dollars.");
P(6,"w","code","In a secret code, CAT is written DBU. How do you write SUN?","TVO","Every letter moves one step ahead in the alphabet.");
P(6,"n","sisters","A family has three sisters, and each sister has one brother. How many children are there?",4,"It's the same brother for all three.");
P(6,"l","flipped","Three of these are the same shape, only turned. One has been flipped over. Which one?",["B","A","C","D"],"Turn B any way you like. It never matches the others.",{keep:["A","B","C","D"],pic:()=>row([["ef",0],["fe",90],["ef",180],["ef",270]],"Four shapes like the letter F, each turned a different way",1)});
P(6,"n","lamps-34","Every 3rd lamp on the stairs is blue. Every 4th lamp is gold. Which lamp is the first one that should be both?",12,"12 is the first number you reach by threes and by fours.");
P(6,"w","drawer","Which word turns into a different word when you read it backward?",["DRAWER","PILLOW","CARPET","WINDOW"],"DRAWER backward is REWARD.");
P(6,"n","fence","A straight fence is 30 steps long, with a post every 5 steps and one at each end. How many posts is that?",7,"Six gaps, and one more post than gaps.");
P(6,"n","socks","A drawer has red, blue and green socks, all mixed up, and the lights are out. How many socks do you take to be sure you have two that match?",4,"Three could all be different. The fourth has to match one of them.");
/* ---------- floor 7 ---------- */
P(7,"n","blip-stairs","Blip climbs 3 steps every day and slides back 2 every night. The stairs have 6 steps. On which day does Blip reach the top?",4,"After three nights Blip is on step 3. On day four it climbs the last 3.");
P(7,"n","bike","A bike costs 100 dollars. The price goes up 10 percent. Then the new price goes down 10 percent. How many dollars is it now?",99,"Up to 110. Then 10 percent of 110 is 11, and that leaves 99.");
P(7,"l","one-true","A key is in one of three boxes, and only ONE of these signs is true. Red box: “The key is in here.” Blue box: “The key is not in here.” Gold box: “The key is not in the red box.” Where is the key?",["The blue box","The red box","The gold box","No way to know"],"In the blue box, only the gold sign is true. Anywhere else, two signs are.");
P(7,"w","silent","THUMB, KNEE, GHOST, WRIST. Which word belongs with them?",["LAMB","TOOTH","FINGER","HAND"],"They all have a letter you don't say out loud.");
P(7,"n","squares-14","How many squares can you find, of every size?",14,"9 small ones, 4 that are two wide, and the big one.",{pic:()=>grid(3,"A square cut into three rows of three smaller squares")});
P(7,"n","sevens","How many numbers from 1 to 100 have at least one 7 in them?",19,"Ten in the seventies, and nine more that end in 7.");
P(7,"l","race-five","Five friends race, and nobody ties. Ana finishes ahead of Bo. Cy finishes behind Bo and ahead of Di. Ed finishes between Ana and Bo. Who is third?",["Bo","Ed","Cy","Ana"],"Ana, Ed, Bo, Cy, Di.");
P(7,"w","level","Put the same letter on both ends of EVE and you get a real word. What's the word?","LEVEL","L, EVE, L.");
P(7,"n","lamp-candle","A lamp is 10 years old and a candle is 2 years old. In how many years will the lamp be exactly three times as old as the candle?",2,"In two years they're 12 and 4.");
P(7,"n","scales","The first two scales are balanced. How many circles balance one triangle?",3,"A square is two circles. So a triangle and a circle weigh four circles, and the triangle is three of them.",{pic:()=>scales([["cc","s"],["tc","ss"],["t","?"]])});
P(7,"w","add-dog","A is 1, B is 2, C is 3, and so on. Which animal's letters add up to 26?",["DOG","CAT","HEN","ANT"],"D is 4, O is 15 and G is 7. That's 26.");
P(7,"w","emanate","Take the first letter of EMANATE and move it to the end. What animal do you get?","MANATEE","Move the E and EMANATE turns into MANATEE.");
/* ---------- floor 8 ---------- */
P(8,"w","forty","Spell it out. Which number has all its letters in alphabetical order?",["FORTY","SEVEN","TWELVE","THIRTY"],"F, O, R, T, Y. It's the only number in English that does that.");
P(8,"n","same-digits","A digital clock runs from noon to midnight. How many times does it show only one digit, all the way across, like 1:11?",6,"1:11, 2:22, 3:33, 4:44, 5:55 and 11:11.");
P(8,"l","both-fib","In this room, everybody either always tells the truth or always fibs. Zee says, “Max and I both fib.” Max says nothing. What are they?",["Zee fibs, Max tells the truth","Both of them fib","Max fibs, Zee tells the truth","Both tell the truth"],"Somebody who tells the truth could never say that. So Zee fibs, and it isn't true that both do.");
P(8,"n","full-cube","Every block sits on the floor or on another block. How many more do you need to make a full cube, 3 wide, 3 deep and 3 high?",14,"A full cube has 27 blocks, and there are 13 here.",{pic:()=>blocks([[3,2,1],[2,1,1],[1,1,1]],"A pile of blocks like stairs, three high in the back corner")});
P(8,"n","seventeen","2, 3, 5, 9, 17. What comes next?",33,"It grows by 1, 2, 4, 8, and then 16.");
P(8,"w","frog","Move every letter of COLD three steps ahead in the alphabet. What animal do you get?","FROG","C to F, O to R, L to O, D to G.");
P(8,"n","blue-socks","A drawer has 6 red, 6 blue and 6 green socks, and the lights are out. How many do you take to be sure you have two BLUE ones?",14,"You could pull all 12 red and green ones first. Then two more.");
P(8,"n","knockout","16 players are in a contest. One loss and you're out. How many games until there's a winner?",15,"15 people have to lose, and every game sends one home.");
P(8,"l","hundred-days","The day before yesterday was Thursday. What day will it be 100 days from today?",["Monday","Sunday","Tuesday","Saturday"],"Today is Saturday. 98 days is 14 full weeks, and then two more days.");
P(8,"w","peach","Read it letter by letter. What fruit is hiding in this line? “Help each other up.”","PEACH","helP EACH other up.");
/* ---------- floor 9 ---------- */
P(9,"n","pages","You number the pages of a book from 1 to 100, by hand. How many digits do you write?",192,"9 for the first nine pages, 180 for the next ninety, and 3 for page 100.");
P(9,"n","triangles-13","How many triangles can you find, of every size?",13,"9 small ones, 3 middle ones, and the big one.",{pic:()=>tri(3,"A triangle cut into three rows of smaller triangles")});
P(9,"n","shakes-45","Everybody at the party shook hands with everybody else once. That made 45 handshakes. How many people were there?",10,"10 people shake 9 hands each. That's 90, but each shake was counted twice.");
P(9,"n","nine-coins","Nine coins look the same, but one is a little heavier. You have a scale with two sides. How many weighings do you need to be sure which one it is?",2,"Three against three shows you which three it's in. Then one against one.");
P(9,"n","leftover","You have more than one cookie. Share them by 2, by 3, by 4 or by 5, and there's always exactly one left over. What's the smallest number you could have?",61,"60 is the first number all four go into. Then add the one left over.");
P(9,"l","jars","Three jars say PLUMS, NUTS, and BOTH. Every label is wrong. You may take out one thing, from one jar, without looking in. Which jar tells you what's in all three?",["The one that says BOTH","The one that says PLUMS","The one that says NUTS","One is never enough"],"The BOTH jar holds only one kind. Once you know which, the other two have to switch.");
P(9,"n","half-past-angle","It's half past three. How many degrees are between the two hands?",75,"The hour hand is already halfway to the 4. That's two and a half hours apart, at 30 degrees each.",{pic:()=>clock(3,30,0,"A clock that shows half past three")});
P(9,"n","bell","A big clock takes 10 seconds to strike six. How many seconds does it take to strike twelve?",22,"Six strikes have five gaps of 2 seconds. Twelve strikes have eleven gaps.");
P(9,"n","paint","A big cube is painted all over, then cut into 27 small cubes, 3 by 3 by 3. How many small cubes have paint on exactly two sides?",12,"Just the middle ones on the edges, and a cube has 12 edges.");
P(9,"w","cold-warm","Turn COLD into WARM. You change one letter at a time, and it has to be a real word every time. What's the fewest changes you need?",4,"COLD, CORD, CARD, WARD, WARM. All four letters are different, so it can't be fewer.");
/* ---------- floor 10 ---------- */
P(10,"n","bridge","Four people cross a dark bridge with one lamp. Only two can cross at a time, and the lamp has to go with them. They need 1, 3, 4 and 6 minutes, and two together go as slow as the slower one. What's the fewest minutes to get everybody across?",15,"The fastest walks each of the others over: 6, back 1, 4, back 1, 3.");
P(10,"n","ten-lamps","Ten lamps are off. Player 1 flips every lamp. Player 2 flips every 2nd lamp, player 3 every 3rd lamp, and so on up to player 10. How many lamps are on at the end?",3,"Lamps 1, 4 and 9. Only square numbers get flipped an odd number of times.");
P(10,"n","brothers","In one family, every boy has as many brothers as sisters, and every girl has twice as many brothers as sisters. How many children are there?",7,"Four boys and three girls.");
P(10,"n","cake","You cut a flat cake with 4 straight cuts, without moving any pieces. What's the most pieces you can get?",11,"Every cut crosses all the cuts before it: 2, 4, 7, and then 11.");
P(10,"w","this-line","W, L, C, N, I, T. What letter comes next in this line?","L","What Letter Comes Next In This Line. You were reading the answer.");
P(10,"l","three-fibbers","Each person either always tells the truth or always fibs. Ana: “Bo is fibbing.” Bo: “Cy is fibbing.” Cy: “Ana and Bo are both fibbing.” Who tells the truth?",["Only Bo","Only Ana","Only Cy","Ana and Cy"],"If Bo tells the truth, Ana and Cy both fib, and all three lines fit. Nothing else works.");
P(10,"n","dot-squares","How many squares can you draw with all four corners on dots? Tilted ones count.",20,"14 straight ones, and 6 that are tilted.",{pic:()=>dotgrid(4)});
P(10,"n","zeros","Multiply every number from 1 to 25 together. How many zeros are at the end of the answer?",6,"Every zero needs a 5. There's one each in 5, 10, 15 and 20, and two in 25.");
P(10,"l","fib-days","Zee fibs on Monday, Tuesday and Wednesday. Max fibs on Thursday, Friday and Saturday. On all other days they tell the truth. Today both of them say, “Yesterday I was fibbing.” What day is it?",["Thursday","Sunday","Monday","Wednesday"],"On Thursday, Zee says it truthfully and Max says it as a fib. No other day works for both.");
P(10,"w","sprint","Take away one letter, and then another, until only one letter is left. It has to be a real word every time. Which word can do that?",["SPRINT","GARDEN","POCKET","MONKEY"],"SPRINT, PRINT, PINT, PIN, IN, I.");

/* ---------- looking things up, and checking what somebody typed ---------- */
const BY=Object.fromEntries(LIST.map(p=>[p.id,p])),clean=t=>String(t==null?"":t).toUpperCase().replace(/[^A-Z0-9]/g,"");
const type=p=>Array.isArray(p.a)?"tap":typeof p.a==="number"?"num":"word";
const right=p=>String(Array.isArray(p.a)?p.a[0]:p.a);
function ok(p,t){
  if(t==null||t==="")return false;if(type(p)==="tap")return t===p.a[0];
  if(type(p)==="num"){const n=String(t).replace(/[,\s$]/g,"");return /^\d+$/.test(n)&&Number(n)===p.a}
  return [p.a].concat(p.also||[]).some(a=>clean(a)===clean(t));
}
const api={LIST,BY,ok,type,right,pic:id=>BY[id]&&BY[id].pic?BY[id].pic():""};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GN_THINK=api;
})(this);
