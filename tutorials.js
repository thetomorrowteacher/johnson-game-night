/* Entry tutorials: a short voiced motion piece for each game, shown on the TV when a game's room opens.
   Voice: voice/<id>.mp3 (ElevenLabs, "Dontae"). `cut` holds the second each scene ends, so pictures, captions and voice stay together.
   Every frame is drawn from the clock alone (canvas), so a piece can be skipped, replayed or run silently with captions. */
window.GN_TUT=(function(){
"use strict";
const reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const W=1600,H=900,TAU=Math.PI*2;
const GOLD="#f6c21c",RED="#c8211a",GREEN="#2f9a2b",INK="#15130e",CREAM="#fffaee",BLUE="#3f8fd6",PLUM="#8c4bd0",ORANGE="#ef7f2e";
const DISPLAY='"Bowlby One","Arial Black",Impact,sans-serif',BODY='Figtree,system-ui,sans-serif';

/* ---------- drawing kit ---------- */
let g=null,U=0;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const at=(k,a,b)=>cl((k-a)/(b-a));
const out=x=>1-Math.pow(1-cl(x),3);
const io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const back=x=>{x=cl(x);const c=1.9;return x===0?0:1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const mix=(a,b,x)=>a+(b-a)*x;
const pulse=(sp=1,amt=1)=>Math.sin(U*TAU*sp)*amt;
const rand=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
function on(x,y,s,rot,fn,a){g.save();g.translate(x,y);if(rot)g.rotate(rot);if(s!==1)g.scale(s,s);if(a!=null)g.globalAlpha*=cl(a);fn();g.restore()}
function rr(x,y,w,h,r,fill,stroke,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||4;g.stroke()}}
function disc(x,y,r,fill,stroke,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||4;g.stroke()}}
function txt(s,x,y,size,color,o){o=o||{};g.font=(o.body?"800 ":"")+size+"px "+(o.body?BODY:DISPLAY);g.textAlign=o.align||"center";g.textBaseline="middle";
  if(o.max){const w=g.measureText(s).width;if(w>o.max){size*=o.max/w;g.font=(o.body?"800 ":"")+size+"px "+(o.body?BODY:DISPLAY)}}
  if(o.shadow){g.fillStyle=o.shadow;g.fillText(s,x+size*.05,y+size*.07)}g.fillStyle=color;g.fillText(s,x,y)}
function popT(s,x,y,size,color,k,o){if(k<=0)return;on(x,y,back(k),(o&&o.rot)||0,()=>txt(s,0,0,size,color,Object.assign({shadow:INK},o||{})))}
function rays(x,y,color,a){g.save();g.translate(x,y);g.rotate(U*.12);g.globalAlpha*=a==null?.12:a;g.fillStyle=color;for(let i=0;i<14;i++){g.rotate(TAU/14);g.beginPath();g.moveTo(0,0);g.lineTo(1400,-130);g.lineTo(1400,130);g.fill()}g.restore()}
function burst(x,y,k,color,n,far){if(k<=0||k>=1)return;const e=out(k);g.save();g.globalAlpha*=1-k;for(let i=0;i<(n||18);i++){const a=i/(n||18)*TAU+rand(i)*.5,d=(far||320)*e*(.5+rand(i+9)*.6);on(x+Math.cos(a)*d,y+Math.sin(a)*d+k*k*120,1,a+k*6,()=>{g.fillStyle=Array.isArray(color)?color[i%color.length]:color;g.fillRect(-9,-5,18,10)})}g.restore()}
function ring(x,y,k,color,r){if(k<=0||k>=1)return;g.save();g.globalAlpha*=1-k;disc(x,y,(r||420)*out(k),null,color,22*(1-k)+2);g.restore()}
function glow(x,y,r,color,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color);q.addColorStop(1,"rgba(0,0,0,0)");g.save();g.globalAlpha*=a==null?.5:a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function sky(a,b){const q=g.createLinearGradient(0,-200,0,H+200);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(-1600,-900,W+3200,H+1800)}
function dust(color,n){g.save();g.fillStyle=color;for(let i=0;i<(n||34);i++){const z=.4+rand(i);const y=((rand(i+50)*1100-U*26*z)%1100+1100)%1100-100;g.globalAlpha=.12+.3*rand(i+3);disc(rand(i+20)*2200-300+Math.sin(U*.5+i)*20,y,2+z*4,color)}g.restore()}
/* the family */
const FAM=[{c:GOLD,s:"#8a5230",h:"afro"},{c:RED,s:"#6b3d22",h:"bun"},{c:GREEN,s:"#a4693f",h:"fade"},{c:BLUE,s:"#5a321c",h:"locs"},{c:PLUM,s:"#94592f",h:"afro"},{c:ORANGE,s:"#7a4628",h:"bun"}];
function person(i,x,y,s,o){o=o||{};const f=FAM[i%6],bob=Math.sin(U*2.4+i*1.7)*4,blink=((U*.6+i*.37)%1)>.95;
  on(x,y+bob,s,o.rot||0,()=>{
    rr(-78,58,156,150,[70,70,12,12],f.c);rr(-20,30,40,46,14,f.s);
    g.fillStyle="#1d130d";
    if(f.h==="afro")disc(0,-34,78,"#1d130d");if(f.h==="bun"){disc(0,-100,30,"#1d130d");disc(0,-24,64,"#1d130d")}if(f.h==="locs")for(let j=-3;j<=3;j++)rr(j*18-9,-76,18,Math.abs(j)>1?128:50,9,"#1d130d");if(f.h==="fade")rr(-56,-76,112,60,[34,34,6,6],"#1d130d");
    disc(0,-8,56,f.s);disc(-55,-4,11,f.s);disc(55,-4,11,f.s);
    const lx=(o.look||0)*8;
    if(blink||o.sleep){g.strokeStyle=INK;g.lineWidth=5;[-21,21].forEach(e=>{g.beginPath();g.arc(e,-14,9,.2,Math.PI-.2);g.stroke()})}
    else [-21,21].forEach(e=>{disc(e,-14,12,"#fff");disc(e+lx,-13,6,INK)});
    g.strokeStyle=INK;g.lineWidth=5;g.lineCap="round";
    if(o.sly||o.mad){g.beginPath();g.moveTo(-34,-34);g.lineTo(-10,-27);g.moveTo(34,-34);g.lineTo(10,-27);g.stroke()}
    g.beginPath();if(o.talk){g.ellipse(0,20,13,5+Math.abs(Math.sin(U*13))*10,0,0,TAU);g.fillStyle="#4b130f";g.fill()}else if(o.shock){g.ellipse(0,22,9,13,0,0,TAU);g.fillStyle="#4b130f";g.fill()}else if(o.sad){g.arc(0,34,15,Math.PI+.4,-.4);g.stroke()}else{g.arc(o.sly?6:0,10,17,.3,Math.PI-.5);g.stroke()}
    if(o.over)o.over(f)},o.a)}
function phone(x,y,s,rot,fn,a){on(x,y,s,rot,()=>{rr(-104,-196,208,392,34,"#050505","#3b3a36",6);rr(-90,-180,180,360,22,CREAM);g.save();g.beginPath();g.roundRect(-90,-180,180,360,22);g.clip();fn&&fn();g.restore()},a)}
function tv(x,y,w,h,fn){glow(x,y,w*.8,"rgba(255,236,170,.5)",.35);rr(x-w/2-14,y-h/2-14,w+28,h+28,22,"#050505","#3b3a36",6);g.fillStyle="#050505";g.fillRect(x-60,y+h/2+12,120,26);rr(x-150,y+h/2+34,300,14,7,"#050505");g.save();g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,12);g.clip();g.fillStyle="#17301c";g.fillRect(x-w/2,y-h/2,w,h);g.translate(x,y);fn&&fn();g.restore()}
function card(x,y,s,rot,face,bg,flip){const f=flip==null?1:Math.cos(flip*Math.PI);on(x,y,s,rot,()=>{g.scale(Math.max(.02,Math.abs(f)),1);rr(-90,-130,180,260,18,"rgba(0,0,0,.35)");g.translate(-5,-8);if(f>0){rr(-90,-130,180,260,18,bg||CREAM);face&&face()}else{rr(-90,-130,180,260,18,RED);rr(-74,-114,148,228,12,null,GOLD,6);txt("J",0,4,110,GOLD)}})}
function bubble(x,y,s,k,o){if(k<=0)return;o=o||{};on(x,y,back(k),o.rot||0,()=>{g.font="50px "+DISPLAY;const w=Math.max(130,g.measureText(s).width+70);rr(-w/2,-52,w,104,40,o.bg||CREAM);g.beginPath();g.fillStyle=o.bg||CREAM;const d=o.tail||0;g.moveTo(d-20,44);g.lineTo(d+24,44);g.lineTo(d+4,88);g.fill();txt(s,0,3,50,o.c||INK)})}
function tile(ch,x,y,s,bg,c,k){on(x,y,(k==null?1:back(k))*s,0,()=>{rr(-62,-58,124,132,20,"rgba(0,0,0,.4)");rr(-62,-66,124,132,20,bg);txt(ch,0,4,82,c||INK)})}
function word(w,x,y,s,goal,k){[...w].forEach((c,i)=>tile(c,x+(i-(w.length-1)/2)*136*s,y,s,goal&&goal[i]===c?GOLD:CREAM,INK,k==null?1:at(k,i*.12,.5+i*.12)))}
function stamp(s,x,y,size,color,k,rot){if(k<=0)return;on(x,y,mix(3.2,1,out(cl(k*1.6))),rot==null?-.12:rot,()=>{g.font=size+"px "+DISPLAY;const w=g.measureText(s).width+size*.9;rr(-w/2,-size*.78,w,size*1.56,size*.25,"rgba(10,10,7,.82)",color,size*.1);txt(s,0,size*.05,size,color)},cl(k*4))}
function clock(x,y,r,left,hot){disc(x,y,r+12,INK);disc(x,y,r,CREAM);g.fillStyle=hot?RED:GREEN;g.beginPath();g.moveTo(x,y);g.arc(x,y,r-12,-Math.PI/2,-Math.PI/2+TAU*cl(left));g.fill();disc(x,y,r*.16,INK)}
function tick(x,y,s,k,c){if(k<=0)return;g.save();g.strokeStyle=c||GREEN;g.lineWidth=22*s;g.lineCap=g.lineJoin="round";g.beginPath();const a=cl(k*2.2),b=cl(k*2.2-1);g.moveTo(x-40*s,y);g.lineTo(x-40*s+30*s*a,y+32*s*a);if(b>0)g.lineTo(x-10*s+58*s*b,y+32*s-78*s*b);g.stroke();g.restore()}
function cross(x,y,s,k,c){if(k<=0)return;g.save();g.strokeStyle=c||RED;g.lineWidth=22*s;g.lineCap="round";g.beginPath();const e=36*s*out(k);g.moveTo(x-e,y-e);g.lineTo(x+e,y+e);g.moveTo(x+e,y-e);g.lineTo(x-e,y+e);g.stroke();g.restore()}
function suit(s,x,y,size,c){g.font=size+"px serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle=c;g.fillText(s+"\uFE0E",x,y)}
function row(n,y,s,fn){for(let i=0;i<n;i++)fn(i,W/2+(i-(n-1)/2)*(1250/n),y,s)}

/* ---------- the pieces: k runs 0..1 across the scene, so beats land on the words ---------- */
const T={
flaugin:{art:"flaudjer-cat.jpg",name:"FLAUGIN",hi:GOLD,bg:["#3a120c","#0a0a07"],cut:[4.05,8.9,12.65,16.7],
  say:["Welcome to Flaugin! Somebody at this table is lying.","Check your secret card. Everybody gets the same word... except the Flauger.","Take turns saying one word that fits. Not too obvious, now!","Then vote out whoever's flaugin'. Catch 'em, and the family wins!"],
  s:[k=>{row(4,470,1,(i,x,y)=>{const f=io(at(k,.12+i*.07,.32+i*.07)),odd=i===2;card(x,y+(1-out(at(k,i*.05,.2+i*.05)))*700,1.45,(i-1.5)*.05,()=>odd?(txt("?",0,-10,150,RED),txt("NO WORD",0,96,26,RED)):(txt("🐧",0,-26,96,INK,{body:1}),txt("PENGUIN",0,72,28,INK)),odd?"#ffd9d2":CREAM,1-f)});const h=at(k,.62,.72);if(h>0){ring(W/2+156,470,at(k,.64,.95),RED,520);popT("THE FLAUGER",W/2+156,170,64,RED,h,{shadow:"#000"})}},
     k=>{row(4,560,1.15,(i,x,y,s)=>{const m=at(k,.05+i*.17,.16+i*.17);person(i,x,y,s*1.15,{talk:m>0&&m<1,sly:i===2,look:i<2?1:-1});bubble(x,y-250,["COLD!","WADDLE!","UM... FUR?","TUXEDO!"][i],m,i===2?{bg:"#ffd9d2",c:RED}:{})});},
     k=>{row(4,520,1.3,(i,x,y,s)=>{const c=i===2,z=at(k,.35,.5);person(i,x,y-(c?out(z)*30:0),s*(c?1+.25*out(z):1),{shock:c&&k>.35,look:i<2?1:i>2?-1:0,a:c?1:1-.45*z});if(!c){const p=io(at(k,.08+i*.06,.36));const tx=W/2+156;on(mix(x,tx,p),mix(y-120,y-210,p),.9,0,()=>txt("👉",0,0,90,INK,{body:1}),p<1&&p>0?1:0)}});stamp("CAUGHT!",W/2+156,300,110,RED,at(k,.38,.55));burst(W/2,330,at(k,.62,1),[GOLD,RED,GREEN],40,900)}]},
copycat:{art:"art-copycat.svg",name:"PARROT",hi:"#7fe07a",bg:["#0d4a3a","#06140f"],cut:[3.65,9.4,13.15,18.2],
  say:["Welcome to Parrot! Everybody's got a secret mission.","But one person's mission is a little different. That's the Parrot, and they have to blend in.","Debate the topic on the TV, and sneak your mission in while you talk.","Then vote. Catch the Parrot for two points, or the Parrot flies away with four!"],
  s:[k=>{row(4,470,1,(i,x,y)=>{const odd=i===1;phone(x,y+(1-out(at(k,i*.05,.2+i*.05)))*800,1.05,(i-1.5)*.05,()=>{const a=odd&&k>.42;g.fillStyle=a?"#fff1bf":CREAM;g.fillRect(-90,-180,180,360);txt("MISSION",0,-120,24,"#5f5843");txt(a?"🦜":"🤫",0,-20,88,INK,{body:1});txt(a?"SAY “MAYBE”":"SAY “FOR SURE”",0,80,22,a?RED:GREEN,{max:160})})});if(k>.42)parrot(W/2-156,150+Math.sin(U*5)*10,1.1*back(at(k,.42,.56)));},
     k=>{tv(W/2,250,620,300,()=>{txt("DEBATE",0,-70,40,GOLD);txt("BEACH OR MOUNTAINS?",0,20,46,CREAM,{max:560})});row(4,680,1,(i,x,y,s)=>{const m=at(k,.15+i*.18,.27+i*.18);person(i,x,y,1,{talk:m>0&&k<.33+i*.18,look:i<2?1:-1});bubble(x,y-190,["FOR SURE!","MAYBE...","FOR SURE!","FOR SURE!"][i],m,i===1?{c:RED,bg:"#fff1bf"}:{})})},
     k=>{const fly=io(at(k,.6,.95));row(4,620,1.1,(i,x,y,s)=>person(i,x,y,s*1.1,{look:fly>.1?0:-1,shock:k>.62}));glow(420,300,300,"rgba(246,194,28,.6)",at(k,.1,.3)*.6);popT("+2",420,250,150,GOLD,at(k,.26,.38));popT("CAUGHT IT",420,370,48,CREAM,at(k,.3,.42));parrot(mix(700,1900,fly),mix(330,-150,fly)+Math.sin(U*7)*14,1.8);popT("+4",1180,300,170,"#ff8a7a",at(k,.78,.9),{rot:.08})}]},
glitch:{art:"art-glitch.svg",name:"TWEAKIN",hi:"#6fe3ff",bg:["#112a4a","#07080f"],cut:[5.96,9.9,15.22,18.9],
  say:["Welcome to Tweakin! A mystery just went down, and everybody's got the case file.","But one file has some details wrong. And it might be yours!","When it's your turn in the hot seat, answer straight from your file. Does it match everybody else's?","Then vote for whoever's tweakin'. Even they don't know it's them!"],
  s:[k=>{row(4,460,1,(i,x,y)=>{const o=i===3&&k>.38,j=o?(rand(Math.floor(U*18))-.5)*18:0;on(x+j,y+(1-out(at(k,i*.05,.2+i*.05)))*800,1,(i-1.5)*.04,()=>{rr(-130,-170,260,340,14,"#c79a52");rr(-130,-196,120,50,12,"#c79a52");rr(-108,-140,216,290,6,CREAM);[["TIME","9 PM"],["PLACE","KITCHEN"],["TOOK","THE CAKE"]].forEach((r,n)=>{const bad=o&&n<2;txt(r[0],-92,-104+n*92,22,"#5f5843",{align:"left"});if(bad)rr(-98,-84+n*92,196,46,8,"#ffd9d2");txt(bad?["11 PM","GARAGE"][n]:r[1],-92,-62+n*92,32,bad?RED:INK,{align:"left",max:184})})})});stamp("IS IT YOU?",W/2,790,70,"#6fe3ff",at(k,.7,.85),-.03)},
     k=>{const q=at(k,.1,.25);glow(W/2,430,520,"rgba(255,225,140,.8)",.55);g.save();g.globalAlpha=.16;g.fillStyle="#fff3c4";g.beginPath();g.moveTo(W/2-60,-200);g.lineTo(W/2+60,-200);g.lineTo(W/2+330,820);g.lineTo(W/2-330,820);g.fill();g.restore();person(3,W/2,520,1.7,{talk:k>.34&&k<.6});popT("WHAT TIME?",W/2-430,190,62,GOLD,q);bubble(W/2+360,270,"11 PM",at(k,.36,.46),{tail:-60});[0,1,2].forEach(i=>{const x=[200,1400,1400][i],y=[600,400,690][i],m=at(k,.66+i*.07,.76+i*.07);person(i,x,y,.85,{look:x<800?1:-1,mad:m>0});const ok=false;ok?tick(x,y-170,1,m):cross(x,y-165,1,m)})},
     k=>{row(4,500,1.2,(i,x,y,s)=>{const c=i===3;const j=c&&k>.4?(rand(Math.floor(U*22))-.5)*16:0;person(i,x+j,y,s*(c?1.3:1.05),{shock:c&&k>.4,look:c?0:1,a:c?1:mix(1,.55,at(k,.3,.5))})});stamp("TWEAKIN’!",W/2+320,190,100,"#6fe3ff",at(k,.34,.5));burst(W/2+468,480,at(k,.36,.9),["#6fe3ff","#ff5a8a",CREAM],34,700);popT("ME?!",W/2+468,790,70,CREAM,at(k,.68,.8))}]},
agenda:{art:"art-agenda.svg",name:"SECRET AGENDA",hi:"#ff6d5a",bg:["#2b0d12","#08070a"],cut:[4.65,10.74,14.27,19.1],
  say:["Welcome to Secret Agenda! The family has a big decision to make.","Your phone gives you a secret agenda. Maybe you need one choice to win. Maybe you need it to lose!","Make your case, cut some deals, and change some minds.","Then cast your final vote. If your agenda comes true, that's three points!"],
  s:[k=>{const A=["PIZZA","FISH FRY","TACOS","WINGS"];tv(W/2-300,400,720,440,()=>{txt("WHAT’S FOR DINNER?",0,-160,44,GOLD,{max:640});A.forEach((a,i)=>{const x=(i%2-.5)*330,y=-40+(i>1?120:0);const w=i===0&&k>.42&&k<.68,l=i===0&&k>=.68;rr(x-150,y-46,300,92,16,w?GREEN:l?RED:CREAM);txt(a,x,y+3,38,w||l?CREAM:INK)})});phone(W-370,450+(1-out(at(k,.05,.25)))*700,1.6,.06,()=>{txt("TOP SECRET",0,-130,24,RED);txt(k<.68?"PIZZA":"PIZZA",0,-30,44,INK);txt(k<.68?"MUST WIN":"MUST LOSE",0,40,28,k<.68?GREEN:RED);txt("🤐",0,120,56,INK,{body:1})})},
     k=>{[0,1,2,3].forEach(i=>{const x=[280,620,980,1320][i];person(i,x,620,1.25,{talk:Math.floor(k*8)%4===i,look:i%2?-1:1,sly:i===1})});bubble(310,280,"TRUST ME!",at(k,.05,.17));const h=out(at(k,.34,.5));if(h>0)on(W/2,640+Math.sin(U*9)*8,1.6*h,0,()=>txt("🤝",0,0,110,INK,{body:1}));bubble(980,290,"DEAL?",at(k,.36,.48));bubble(1330,250,"OK, OK!",at(k,.7,.82),{bg:"#e2f2dc",c:GREEN})},
     k=>{[["PIZZA",.9],["FISH FRY",.35],["TACOS",.2],["WINGS",.5]].forEach(([n,v],i)=>{const y=210+i*135,e=out(at(k,.05+i*.04,.45));rr(180,y-44,780,88,18,"rgba(255,255,255,.1)");rr(180,y-44,Math.max(40,780*v*e),88,18,i?["#7b6b45","#7b6b45","#7b6b45"][i-1]:GREEN);txt(n,214,y+3,42,CREAM,{align:"left"})});person(1,1290,520,1.6,{sly:k<.6});stamp("AGENDA COMPLETE",1240,200,54,GOLD,at(k,.52,.64),-.06);popT("+3",1290,790,130,GOLD,at(k,.76,.88));burst(1290,460,at(k,.76,1),[GOLD,GREEN,RED],34,620)}]},
rules:{art:"art-rules.svg",name:"RULEBREAKERS",hi:"#7ef0c0",bg:["#1b1040","#07060f"],cut:[4.1,9.32,12.42,17.1],
  say:["Welcome to RuleBreakers! The gate has a secret rule.","Type a word on your phone, and send it to the gate. Accepted... or rejected!","Watch what everybody tries, and look for the pattern.","Think you know the rule? Pick it fast! First one to crack it gets five points."],
  s:[k=>{const send=(w,a,b,ok,y)=>{const p=io(at(k,a,b)),r=at(k,b,b+.1);if(p<=0)return;on(mix(420,ok?1500:1010,ok?p+at(k,b,b+.2)*.3:p-Math.sin(r*Math.PI)*.12),y,1,0,()=>{rr(-130,-44,260,88,18,ok?"#7ef0c0":"#ff8a7a");txt(w,0,3,46,INK)});if(!ok)stamp("REJECTED",1080,y-170,64,"#ff5a4a",r);else stamp("ACCEPTED",1080,y-170,64,"#7ef0c0",r)};gate(1120,at(k,.5,.56)*(1-at(k,.7,.74)));phone(300,470,1.35,-.06,()=>{txt("TEST IT",0,-120,26,"#5f5843");rr(-74,-80,148,66,12,"#fff",GREEN,5);txt(k<.7?"BOOK":"DOG",0,-46,34,INK);rr(-74,10,148,56,28,GOLD);txt("SEND",0,39,26,INK)});send("BOOK",.32,.52,true,430);send("DOG",.72,.84,false,430)},
     k=>{[["BOOK",1],["DOG",0],["PIZZA",1],["CAT",0],["BALLOON",1]].forEach(([w,ok],i)=>{const e=out(at(k,.04+i*.1,.16+i*.1));if(!e)return;on(mix(-400,W/2,e),160+i*140,1,0,()=>{rr(-430,-54,860,108,20,"rgba(255,255,255,.09)");const hot=ok&&k>.66;const L=[...w];g.font="70px "+DISPLAY;let x=-390;L.forEach((c,n)=>{const dbl=L[n+1]===c||L[n-1]===c;g.font="70px "+DISPLAY;const cw=g.measureText(c).width;if(hot&&dbl)rr(x-3,-42,cw+6,84,8,GOLD);txt(c,x+cw/2,4,70,hot&&dbl?INK:CREAM);x+=cw});ok?tick(330,-4,.9,1,"#7ef0c0"):cross(330,0,.8,1,"#ff5a4a")})})},
     k=>{gate(W/2+330,out(at(k,.42,.6)));person(0,430,520,1.7,{shock:k>.1&&k<.3});if(k>.08)on(430,180,back(at(k,.08,.2)),0,()=>{glow(0,0,170,"rgba(255,230,120,.9)",.8);txt("💡",0,0,130,INK,{body:1})});stamp("CRACKED IT!",W/2+330,250,72,GOLD,at(k,.46,.6));popT("+5",W/2+330,560,220,GOLD,at(k,.8,.9));burst(W/2+330,520,at(k,.8,1),[GOLD,"#7ef0c0",CREAM],44,800)}]},
taboo:{art:"art-taboo.svg",name:"TALMBOUT",hi:"#ff9d3b",bg:["#4a1f08","#0a0705"],cut:[5.3,9.46,14.5,19.2],
  say:["Welcome to Talmbout! Two teams. One clock. No banned words!","When it's your turn, describe the word on your phone, so your team can guess it.","But don't say the banned words! The other team is watching, and they will buzz you.","Every word your team gets is a point. What you talmbout? Let's go!"],
  s:[k=>{person(0,520,500,1.7,{talk:k>.2&&k<.85,look:1});phone(200,560,1,-.1,()=>{g.fillStyle=GOLD;g.fillRect(-90,-180,180,90);txt("BEACH",0,-130,38,INK);["SAND","WATER","OCEAN"].forEach((w,i)=>txt(w,0,-40+i*66,30,RED))});bubble(760,190,"IT’S SUNNY!",at(k,.24,.36),{tail:-130});[1,2].forEach((p,i)=>person(p+1,1060+i*280,600,1.15,{look:-1,talk:k>.7&&i===0}));bubble(1130,330,"THE BEACH!",at(k,.72,.84),{bg:"#e2f2dc",c:GREEN})},
     k=>{["SAND","WATER","OCEAN"].forEach((w,i)=>{const y=230+i*190,e=at(k,.05+i*.08,.15+i*.08);on(430,y,back(e),0,()=>{rr(-260,-74,520,148,24,CREAM);txt(w,0,4,84,RED)});if(k>.28+i*.05){g.strokeStyle=RED;g.lineWidth=20;g.lineCap="round";const q=out(at(k,.28+i*.05,.4+i*.05));g.beginPath();g.moveTo(200,y+40);g.lineTo(200+460*q,y+40-80*q);g.stroke()}});person(1,1080,560,1.5,{look:-1,mad:k>.72});const b=at(k,.74,.84);on(1330,520,1.5,0,()=>{rr(-100,20,200,70,16,INK);g.fillStyle=RED;g.beginPath();g.ellipse(0,14+(b>0&&b<1?18:0),80,46,0,Math.PI,0);g.fill()});if(b>0){ring(1330,520,at(k,.76,1),RED,700);popT("BZZZT!",1240,210,120,RED,b,{rot:Math.sin(U*40)*.03})}},
     k=>{const a=Math.floor(at(k,.04,.5)*7),b=Math.floor(at(k,.1,.5)*5);g.fillStyle=RED;g.fillRect(-900,-900,900+W/2,3000);g.fillStyle="#1f7a24";g.fillRect(W/2,-900,1800,3000);txt("TEAM RED",400,170,64,CREAM);txt("TEAM GREEN",1200,170,64,CREAM);on(400,440,1+.12*Math.max(0,Math.sin(at(k,.04,.5)*7*Math.PI)),0,()=>txt(String(a),0,0,300,GOLD,{shadow:INK}));on(1200,440,1,0,()=>txt(String(b),0,0,300,GOLD,{shadow:INK}));[2,0].forEach((p,i)=>person(p,220+i*360,780,.9,{talk:true}));[1,3].forEach((p,i)=>person(p,1020+i*360,780,.9,{talk:true}));clock(W/2,430,110,1-k,k>.7);stamp("LET’S GO!",W/2,430,130,GOLD,at(k,.78,.9),-.05)}]},
wave:{art:"art-wave.svg",name:"VIBE CHECK",hi:"#c79bff",bg:["#2c1360","#080412"],cut:[3.45,8.65,12.9,17.4],
  say:["Welcome to Vibe Check! Are y'all on the same wavelength?","One player is the Psychic. Only they can see the secret spot on the scale.","They give one clue. Like, a cup of cocoa. How hot is that?","Slide your guess, and lock it in. Hit the bullseye for four points!"],
  s:[k=>{dial(W/2+230,690,.72,out(at(k,.45,.65)),null);person(4,300,520,1.6,{look:1,over:()=>{disc(0,-52,13,"#c79bff",CREAM,4)}});if(k>.3)for(let i=0;i<3;i++)ring(300,440,(U*.5+i/3)%1,"#c79bff",330)},
     k=>{dial(W/2+230,690,.72,0,null);person(4,300,540,1.6,{talk:k>.12&&k<.7,look:1,over:()=>disc(0,-52,13,"#c79bff",CREAM,4)});bubble(480,190,"CUP OF COCOA",at(k,.3,.42),{tail:-110});if(k>.36)on(W/2+230,300,1.6*back(at(k,.36,.5)),0,()=>{txt("☕",0,0,130,INK,{body:1})})},
     k=>{const n=k<.42?mix(.2,.8,.5+.5*Math.sin(U*2.2)):mix(.5,.73,out(at(k,.42,.52)));dial(W/2,730,.72,out(at(k,.52,.64)),n,1.15);if(k<.52)popT("LOCK IT IN",W/2,130,60,CREAM,at(k,.25,.38));else{stamp("BULLSEYE!",W/2,120,96,GOLD,at(k,.58,.7),-.03);popT("+4",W/2,580,150,GOLD,at(k,.76,.88));burst(W/2,400,at(k,.6,1),["#c79bff",GOLD,CREAM],44,900)}}]},
mafia:{art:"art-mafia.svg",name:"MAN GONE",hi:"#9db8ff",bg:["#0c1a3d","#03050d"],cut:[4.62,10.5,15.65,20.95],
  say:["Welcome to Man Gone. Night has fallen on the neighborhood.","Check your secret role. You could be Big Mama, the Nosy Neighbor, family, or one of the Opps.","At night, the Opps snatch somebody. Big Mama protects, and the Neighbor peeks.","In the morning, talk it out, and vote somebody out. Get every Opp, before they get you!"],
  s:[k=>{night();const R=[["BIG MAMA","🛡️",GREEN],["NEIGHBOR","👀",BLUE],["FAMILY","🏠",GOLD],["OPP","😈",RED]];row(4,470,1,(i,x,y)=>{const f=io(at(k,.24+i*.15,.36+i*.15));card(x,y+(1-out(at(k,i*.04,.18+i*.04)))*700,1.5,(i-1.5)*.04,()=>{txt(R[i][1],0,-30,96,INK,{body:1});txt(R[i][0],0,76,30,R[i][2],{max:160})},CREAM,1-f)});ring(W/2+468,470,at(k,.84,1),RED,500)},
     k=>{night();[300,800,1300].forEach((x,i)=>house(x,650,i,k>.5&&i===2));const sn=io(at(k,.1,.34));person(2,300,mix(610,560,sn)-sn*20,.75,{shock:sn>0,a:1-at(k,.3,.38)});if(sn>0)shade(mix(-150,300,cl(sn*1.6)),600,1.1);popT("MAN GONE!",300,250,60,"#ff8a7a",at(k,.32,.42));person(1,800,600,.8,{a:at(k,.45,.5)});const sh=at(k,.5,.62);if(sh>0){g.save();g.globalAlpha=.8;disc(800,590,190*back(sh),"rgba(142,224,126,.18)","#8ee07e",10);g.restore()}const pk=at(k,.76,.88);if(pk>0)on(1300,440,back(pk),0,()=>txt("👀",0,0,150,INK,{body:1}))},
     k=>{const d=io(at(k,0,.22));sky(d>.5?"#f7a54a":"#7a4a5a",d>.5?"#7a2f1c":"#1b1022");disc(W/2,mix(950,260,d),150,"#ffe08a");[0,1,2,3].forEach(i=>person(i,[230,560,1040,1370][i],640,1.15,{talk:k<.5,look:i<2?1:-1,mad:true}));const v=out(at(k,.5,.7));person(4,W/2,mix(620,-500,v*v),1.3,{shock:true,rot:v*4});stamp("OPP!",W/2,330,130,RED,at(k,.5,.6));burst(W/2,560,at(k,.55,1),[GOLD,RED,CREAM],36,800)}]},
spades:{art:"art-spades.svg",name:"SPADES",hi:GOLD,bg:["#0d3b2a","#050a07"],cut:[5,8.4,14.45,18.95],
  say:["Welcome to Spades! Two teams, and your partner sits right across from you.","Look at your hand, and bid how many books you think you'll win.","Follow suit if you can. If you can't, cut it with a spade! Big Joker beats everything.","Make your bid, and stack those points. Miss it, and you get set!"],
  s:[k=>{const C=[["A","♠"],["K","♠"],["9","♥"],["Q","♦"],["7","♣"]];C.forEach(([r,s],i)=>{const e=out(at(k,i*.05,.25+i*.05));face(r,s,W/2-250+(i-2)*140,mix(1300,520+Math.abs(i-2)*22,e),1.35,(i-2)*.12)});const n=Math.min(4,Math.floor(at(k,.38,.72)*5));on(1290,430,1,0,()=>{rr(-170,-190,340,380,30,CREAM);txt("MY BID",0,-130,42,"#5f5843");on(0,20,1+.2*Math.abs(Math.sin(at(k,.38,.72)*5*Math.PI)),0,()=>txt(String(n),0,0,210,RED));if(k>.74)tick(120,140,.8,at(k,.74,.86))})},
     k=>{disc(W/2,480,430,"rgba(255,255,255,.05)");const t=[["9","♥",-230,0,.02],["K","♥",0,-150,.1],["4","♥",230,0,.2],["2","♠",0,130,.42]];t.forEach(([r,s,x,y,a],i)=>{const e=out(at(k,a,a+.12));if(e)face(r,s,W/2+x*mix(4,1,e),480+y*mix(4,1,e),1.15,(i-1.5)*.1+mix(2,0,e))});ring(W/2,610,at(k,.52,.8),GOLD,600);popT("CUT!",W/2-520,250,130,GOLD,at(k,.52,.62),{rot:-.1});const j=out(at(k,.76,.88));if(j){glow(W/2,470,520,"rgba(246,194,28,.8)",j*.8);on(W/2,mix(-400,460,j),1.9,mix(1,-.05,j),()=>{rr(-90,-130,180,260,18,INK,GOLD,8);txt("🃏",0,-20,110,CREAM,{body:1});txt("BIG JOKER",0,90,24,GOLD)})}},
     k=>{const n=Math.floor(at(k,.05,.4)*5);for(let i=0;i<n;i++)on(400,700-i*70,1,(rand(i)-.5)*.2,()=>rr(-130,-26,260,52,12,RED,GOLD,6));popT("MADE IT",400,200,76,GOLD,at(k,.4,.5));popT("+40",400,310,110,CREAM,at(k,.42,.52));const s=at(k,.62,.74);person(3,1180,540,1.6,{sad:s>0});stamp("SET!",1180,260,140,RED,s,.1)}]},
uno:{art:"art-stack.svg",name:"STACK",hi:"#ffd84a",bg:["#5a0f0a","#0a0a07"],cut:[3.6,8.65,13.05,17.4],
  say:["Welcome to Stack! First one to empty their hand wins.","Match the top card by color, or by number. Wild cards go on anything.","Got hit with a plus two? Stack another one on top, and pass the pain!","Down to one card? Hit Last Card on your phone, before somebody catches you!"],
  s:[k=>{const pile=[["7",RED,.0],["3",RED,.2],["3",BLUE,.42],["★",null,.68]];pile.forEach(([n,c,a],i)=>{const e=out(at(k,a,a+.12));if(e)stk(n,c,mix(i%2?1900:-300,W/2,e),mix(900,470,e),1.9,(i-1.5)*.12+mix(2,0,e))});popT(k<.42?"SAME COLOR":k<.68?"SAME NUMBER":"WILD!",W/2,110,76,k<.42?"#ff8a7a":k<.68?"#8cc8ff":GOLD,at(k,k<.42?.24:k<.68?.46:.72,k<.42?.34:k<.68?.56:.82))},
     k=>{const n=k<.4?1:k<.62?2:3;for(let i=0;i<n;i++){const a=[.04,.4,.62][i],e=out(at(k,a,a+.1));stk("+2",[RED,GREEN,BLUE][i],W/2-280+i*44,mix(-300,470-i*36,e),1.8,(i-1)*.1+mix(1.5,0,e));ring(W/2-280,470,at(k,a+.08,a+.3),GOLD,460)}on(W/2+100,190,1,0,()=>popT("+"+n*2,0,0,170,GOLD,at(k,[.1,.46,.68][n-1],[.18,.54,.76][n-1])));person(k<.4?1:k<.62?2:3,1220,560,1.7,{shock:k>.62,sly:k<.62&&k>.4})},
     k=>{person(0,420,540,1.6,{look:1});phone(840,480,1.5,.04,()=>{on(0,-80,.62,0,()=>stk("5",GREEN,0,0,1,0));const p=at(k,.36,.46);on(0,100,1-.12*Math.sin(p*Math.PI),0,()=>{rr(-80,-40,160,80,40,RED);txt("LAST CARD!",0,2,22,CREAM)})});ring(840,630,at(k,.4,.7),RED,600);popT("LAST CARD!",840,90,80,GOLD,at(k,.42,.54));person(3,mix(1900,1280,out(at(k,.6,.74))),560,1.5,{shock:true,look:-1});bubble(1270,250,"MAN!",at(k,.76,.88))}]},
escape:{art:"art-escape.svg",name:"LOCKED IN",hi:"#ffb04a",bg:["#2a2016","#070605"],cut:[5.3,8.9,12.3,16.95],
  say:["Welcome to Locked In! Five locks. One clock. One team.","Every phone gets different clues, so read yours out loud.","Put the pieces together, and type the code on any phone.","Crack all five locks before time runs out, and everybody escapes!"],
  s:[k=>{row(4,500,1,(i,x,y)=>{phone(x,y+(1-out(at(k,i*.05,.2+i*.05)))*800,1.1,(i-1.5)*.05,()=>{txt("CLUE",0,-120,26,"#5f5843");txt(["🔴","➕","🕘","🪞"][i],0,-20,92,INK,{body:1});txt(["RED = 4","ADD 2","LOOK UP","FLIP IT"][i],0,90,28,INK,{max:160})});bubble(x,150,["RED IS 4","ADD 2","UP HERE","FLIP IT"][i],at(k,.4+i*.12,.52+i*.12))})},
     k=>{[["4",-1],["+2",0],["=6",1]].forEach(([s,i],n)=>{const e=io(at(k,.04+n*.06,.34));on(W/2+mix(i*900,i*190,e),230,1,mix(i,0,e),()=>{rr(-86,-80,172,160,22,"#ffb04a");txt(s,0,4,80,INK)})});on(W/2,600,1,0,()=>{rr(-430,-120,860,240,34,"#050505","#8a6a35",10);[..."6274"].forEach((c,i)=>{const s=k>.5+i*.09;rr(-370+i*190,-84,170,168,18,s?GOLD:"#2a2720");txt(s?c:"•",-285+i*190,6,110,s?INK:"#6b624e")})});if(k>.88)ring(W/2,600,at(k,.88,1),"#8ee07e",700)},
     k=>{row(5,360,1,(i,x,y)=>lock(x*.86+W*.07,y,1.05,out(at(k,.08+i*.09,.18+i*.09))));const o=io(at(k,.66,.84));if(o>0){glow(W/2,520,900,"rgba(255,240,190,1)",o);g.fillStyle="#fff6da";g.fillRect(W/2-430*o,-300,860*o,1500);[0,1,2,3].forEach(i=>person(i,W/2+(i-1.5)*220,mix(1100,600,back(at(k,.72+i*.03,.88+i*.03))),1.05,{}));popT("FREE!",W/2,220,170,GREEN,at(k,.8,.9))}else clock(W/2,690,110,.5-k*.55,k>.4)}]},
floor:{art:"art-floor.svg",name:"RUN THE BLOCK",hi:"#59e0ff",bg:["#07304a","#04070d"],cut:[5.7,9.25,13.05,19.5],
  say:["Welcome to Run the Block! Everybody owns a square, and every square has a category.","When you're picked, challenge a neighbor, in their category.","Answer right, and your clock stops, while theirs keeps running.","Run out of time, and you're off the block. Winner takes the squares. Last one standing runs the block!"],
  s:[k=>{block(k,0);if(k>.1){const x=W/2-190;ring(x,480,at(k,.1,.4),GOLD,360)}popT("SNACKS?",W/2+195,190,80,GOLD,at(k,.62,.76))},
     k=>{const sw=.5,a=k<sw;person(0,330,560,1.6,{look:1,talk:a&&k>.1});person(3,1270,560,1.6,{look:-1,talk:!a&&k>.8,sad:!a&&k<.8});clock(620,430,120,a?mix(.8,.62,k*2):.62,false);clock(980,430,120,a?.7:mix(.7,.2,(k-sw)*2),!a);bubble(360,190,"HOT CHIPS!",at(k,.16,.28));tick(620,250,1.3,at(k,.34,.46),"#8ee07e");if(!a){popT("RUNNING!",980,250,56,"#ff8a7a",at(k,.56,.66));ring(980,430,(U*1.2)%1,RED,240)}},
     k=>{block(1,at(k,.3,.92),k);if(k<.26)stamp("TIME’S UP!",W/2,470,130,RED,at(k,.08,.18));if(k>.74){person(0,W/2,430,1.7*back(at(k,.74,.84)),{over:()=>txt("👑",0,-118,92,INK,{body:1})});burst(W/2,420,at(k,.8,1),[GOLD,"#59e0ff",CREAM],50,1000)}}]},
ladder:{art:"art-ladder.svg",name:"SWITCH IT",hi:GOLD,bg:["#123d1d","#0a0a07"],cut:[6.76,12.1,16.2,22.4],
  say:["Welcome to Switch It! Get from the start word to the goal word, by changing just one letter at a time.","Tap a letter on your phone, then tap the new one. Shoe... shop... ship!","But every step has to be a real word. No making stuff up, now!","First one to the goal takes the most points, and the fewest steps gets a bonus. Ready? Switch it!"],
  s:[k=>{phone(330,480,1.7,-.05,()=>{txt("TAP A LETTER",0,-140,18,"#5f5843");const w=k<.62?"SHOE":k<.82?"SHOP":"SHIP";[...w].forEach((c,i)=>{const hot=(k>.14&&k<.62&&i===3)||(k>=.7&&k<.82&&i===2);rr(-84+i*43,-108,39,46,8,hot?GOLD:"#eadfbf");txt(c,-64.5+i*43,-83,26,INK)});for(let i=0;i<20;i++){const x=-80+(i%5)*33,y=-34+Math.floor(i/5)*42,h=i===15&&k>.4&&k<.62;rr(x,y,29,36,7,h?GREEN:"#fff","#eadfbf",2);txt("ABCDEFGHIJKLMNOPQRST"[i],x+14.5,y+19,17,h?CREAM:INK)}});const L=[["SHOE",.05],["SHOP",.62],["SHIP",.82]];L.forEach(([w,a],i)=>{const e=at(k,a,a+.12);if(e>0)word(w,1040,220+i*220,1.15,null,e*1.0);if(i&&e>0){const c=i===1?3:2;ring(1040+(c-1.5)*156,220+i*220,at(k,a+.05,a+.25),GOLD,260)}})},
     k=>{word("SHAP",W/2,360,1.6,null,at(k,.02,.2));const x=at(k,.38,.5);if(x>0){g.save();g.globalAlpha=.25*x;g.fillStyle=RED;g.fillRect(-900,-900,3600,2700);g.restore()}stamp("NOT A WORD!",W/2,370,130,RED,x);person(2,W/2,760,1.1,{sad:x>.3,shock:x>0&&x<.3})},
     k=>{const L=["SHOE","SHOT","SOOT","FOOT","FORT","FORK"];const n=at(k,.02,.4)*L.length;L.forEach((w,i)=>{if(n>i)word(w,560,800-i*138,.86,"FORK",cl((n-i)*1.4))});person(0,mix(1000,960,0),mix(860,170,io(at(k,.02,.42))),.85,{});popT("+3",1260,270,170,GOLD,at(k,.3,.4));popT("FIRST!",1260,390,60,CREAM,at(k,.32,.42));popT("+1",1260,560,130,"#8ee07e",at(k,.54,.64));popT("FEWEST STEPS",1260,660,48,CREAM,at(k,.56,.66));stamp("SWITCH IT!",W/2,450,150,GOLD,at(k,.86,.95),-.05);burst(560,150,at(k,.42,.8),[GOLD,GREEN,RED],40,700)}]}
};
/* bigger props */
function parrot(x,y,s){on(x,y,s,Math.sin(U*3)*.06,()=>{const f=Math.sin(U*12)*.6;g.fillStyle="#c8211a";g.beginPath();g.ellipse(0,20,44,70,.2,0,TAU);g.fill();disc(8,-52,38,"#c8211a");disc(18,-56,17,"#fff");disc(22,-56,8,INK);g.fillStyle=GOLD;g.beginPath();g.moveTo(40,-66);g.quadraticCurveTo(84,-56,56,-22);g.quadraticCurveTo(50,-40,38,-40);g.fill();on(-14,4,1,f,()=>{g.fillStyle=BLUE;g.beginPath();g.ellipse(-34,26,24,64,.7,0,TAU);g.fill();g.fillStyle=GOLD;g.beginPath();g.ellipse(-26,14,14,40,.7,0,TAU);g.fill()});g.fillStyle=GREEN;g.beginPath();g.ellipse(-26,110,12,52,.35,0,TAU);g.fill()})}
function gate(x,open){glow(x+150,450,420,"rgba(126,240,192,.6)",.3+.5*open);rr(x-40,90,60,720,14,"#3a2a7a","#7ef0c0",5);rr(x+330,90,60,720,14,"#3a2a7a","#7ef0c0",5);rr(x-60,60,470,70,18,"#3a2a7a","#7ef0c0",5);txt("???",x+175,96,46,"#7ef0c0");for(let i=0;i<5;i++)rr(x+34+i*60,140-open*560,26,660,10,"#7ef0c0")}
function dial(x,y,target,open,needle,s){on(x,y,s||1,0,()=>{g.beginPath();g.arc(0,0,440,Math.PI,0);g.closePath();g.fillStyle=CREAM;g.fill();g.save();g.clip();if(open>0){const a=Math.PI+Math.PI*target;[[.17,"#e2c7ff"],[.1,"#b57bff"],[.04,GOLD]].forEach(([w,c])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.arc(0,0,430*open,a-w*Math.PI,a+w*Math.PI);g.fill()})}g.restore();g.beginPath();g.arc(0,0,440,Math.PI,0);g.closePath();g.strokeStyle=PLUM;g.lineWidth=16;g.stroke();if(needle!=null)on(0,0,1,Math.PI*needle-Math.PI/2,()=>rr(-10,-420,20,420,10,RED));disc(0,0,52,RED);txt("COLD",-330,58,44,"#8cc8ff");txt("HOT",340,58,44,"#ff8a7a")})}
function night(){sky("#0c1a3d","#03050d");for(let i=0;i<60;i++){g.globalAlpha=.3+.6*Math.abs(Math.sin(U+i));disc(rand(i)*W,rand(i+40)*420,1.5+rand(i+7)*2,"#fff")}g.globalAlpha=1;glow(1330,150,260,"rgba(220,230,255,.8)",.6);disc(1330,150,74,"#eef2ff");disc(1300,136,66,"#0f1f47")}
function house(x,y,i,lit){g.fillStyle="#0a1022";g.fillRect(x-190,y-150,380,420);g.beginPath();g.moveTo(x-230,y-150);g.lineTo(x,y-330);g.lineTo(x+230,y-150);g.fill();rr(x-85,y-100,170,170,10,lit?"#ffe08a":"#24345f","#050812",8);g.fillStyle="#050812";g.fillRect(x-4,y-100,8,170)}
function shade(x,y,s){on(x,y,s,0,()=>{g.fillStyle="#010208";g.beginPath();g.ellipse(0,60,90,150,0,0,TAU);g.fill();disc(0,-80,56,"#010208");disc(-18,-84,8,"#ff5a4a");disc(18,-84,8,"#ff5a4a")})}
function face(r,s,x,y,sc,rot){const red=s==="♥"||s==="♦";card(x,y,sc,rot,()=>{txt(r,-60,-98,40,red?RED:INK);suit(s,-60,-58,36,red?RED:INK);suit(s,0,20,120,red?RED:INK)})}
function stk(n,c,x,y,s,rot){on(x,y,s,rot,()=>{rr(-80,-118,170,250,20,"rgba(0,0,0,.4)");rr(-85,-125,170,250,20,CREAM);if(c)rr(-73,-113,146,226,14,c);else [RED,BLUE,GREEN,GOLD].forEach((q,i)=>{g.fillStyle=q;g.fillRect(i%2?0:-73,i>1?0:-113,73,113)});on(0,0,1,-.4,()=>{g.fillStyle=CREAM;g.beginPath();g.ellipse(0,0,58,88,0,0,TAU);g.fill()});txt(n,0,4,n.length>1?60:84,c||INK)})}
function lock(x,y,s,o){on(x,y,s,0,()=>{on(o*34,-o*46,1,o*.5,()=>{g.strokeStyle="#d8cfb4";g.lineWidth=24;g.beginPath();g.arc(0,-46,48,Math.PI,0);g.lineTo(48,10);g.moveTo(-48,-46);g.lineTo(-48,o>.2?-10:10);g.stroke()});rr(-82,0,164,140,22,o>.5?GREEN:"#b98a2f",INK,6);if(o>.5)tick(0,70,.9,1,CREAM);else{disc(0,56,17,INK);g.fillStyle=INK;g.fillRect(-7,60,14,40)}});ring(x,y+60,o<1?o:0,GOLD,260)}
const CATS=["SNACKS","90s R&B","ANIMALS","SHOES","MOVIES","CHURCH","CARS","SPORTS","MAMA SAYS"];
function block(k,win,q){const C=[GOLD,BLUE,GREEN,RED,PLUM,ORANGE,"#1a9c94","#c2557f","#8a6a35"];for(let i=0;i<9;i++){const ord=[4,5,1,3,7,0,2,8,6].indexOf(i);const e=back(at(k,.02+i*.05,.16+i*.05));if(k<.99&&!e&&!win)continue;const x=W/2+(i%3-1)*390,y=470+(Math.floor(i/3)-1)*250;const own=win&&win*9>ord;on(x,y,(win?1:e),0,()=>{rr(-180,-108,360,216,22,own?GOLD:C[i==4?0:i===0?4:i]);if(!win||win<.8){person(own?0:i===4?0:i,-100,-14,.55,{});txt(CATS[i===4?0:i===0?4:i],60,6,30,own||i===4?INK:CREAM,{max:170})}});if(own)ring(x,y,at(win*9-ord,0,1.4),CREAM,260)}}

/* scene one is the same dramatic title for every game, over that game's own artwork */
const imgs={};
function art(src){if(!imgs[src]){const i=new Image();i.src=src;imgs[src]=i}return imgs[src]}
function title(p,k){
  const im=art(p.art);sky(p.bg[0],p.bg[1]);
  if(im.complete&&im.naturalWidth){const z=mix(1.35,1.02,out(k)),r=Math.max(W/im.naturalWidth,H/im.naturalHeight)*1.25*z;g.save();g.globalAlpha=.85;g.drawImage(im,W/2-im.naturalWidth*r/2,H/2-im.naturalHeight*r/2,im.naturalWidth*r,im.naturalHeight*r);g.restore()}
  const q=g.createLinearGradient(0,150,0,H);q.addColorStop(0,"rgba(0,0,0,.15)");q.addColorStop(1,"rgba(0,0,0,.9)");g.fillStyle=q;g.fillRect(-1600,-900,W+3200,H+1800);
  rays(W/2,560,p.hi,.1);
  const L=[...p.name];let size=250;g.font=size+"px "+DISPLAY;const tot=g.measureText(p.name).width;if(tot>1420)size*=1420/tot;g.font=size+"px "+DISPLAY;const ws=L.map(c=>g.measureText(c).width),sum=ws.reduce((a,b)=>a+b,0);let x=W/2-sum/2;
  const t0=.1,st=Math.min(.03,.25/L.length);
  L.forEach((c,i)=>{const e=at(k,t0+i*st,t0+.13+i*st),cx=x+ws[i]/2;x+=ws[i];if(e<=0)return;on(cx,560+Math.sin(U*3+i*.6)*6,mix(4,1,out(e)),mix((rand(i)-.5)*2,0,out(e)),()=>txt(c,0,0,size,i%2?CREAM:p.hi,{shadow:INK}),cl(e*3))});
  const hit=t0+.13+L.length*st;ring(W/2,560,at(k,hit,hit+.3),p.hi,1100);burst(W/2,560,at(k,hit,hit+.45),[p.hi,GOLD,RED,GREEN],56,1100);
  return at(k,hit,hit+.12);
}
function wipe(x){if(x<=0||x>=1)return;const cs=[RED,GOLD,GREEN,INK];cs.forEach((c,i)=>{const p=io(cl(x*1.5-i*.1));const p2=io(cl(x*1.5-.45-i*.06));g.save();g.transform(1,0,-.3,1,150,0);g.fillStyle=c;const a=mix(-1200,W+900,p2),b=mix(-1200,W+900,p);g.fillRect(a,i*225-(i?0:900),b-a,i===0||i===3?1125:225);g.restore()})}

/* ---------- player ---------- */
let cur=null;
function frame(p,t,w,h,cv){
  const c=p.cut,end=c[c.length-1];let i=c.findIndex(e=>t<e);if(i<0)i=c.length-1;const a=i?c[i-1]:0,d=c[i]-a;let k=cl((t-a)/d);U=t;if(reduce)k=Math.max(.93,k)*.97;
  g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle=p.bg[1];g.fillRect(0,0,cv.width,cv.height);
  const s=Math.min(cv.width/W,cv.height/H);g.setTransform(s,0,0,s,(cv.width-W*s)/2,(cv.height-H*s)/2);
  const shake=i===0?0:0;g.save();g.translate(W/2+shake,H/2);const z=reduce?1:1+.035*k;g.scale(z,z);g.translate(-W/2,-H/2);
  if(i===0)title(p,k);else{sky(p.bg[0],p.bg[1]);rays(W/2,H/2,p.hi,.05);dust(p.hi);p.s[i-1](k)}
  g.restore();
  if(!reduce)c.slice(0,-1).forEach(e=>wipe((t-e+.28)/.75));
  const f=Math.max(1-t/.35,(t-end+.3)/.3);if(f>0){g.setTransform(1,0,0,1,0,0);g.fillStyle="rgba(0,0,0,"+cl(f)+")";g.fillRect(0,0,cv.width,cv.height)}
  return i;
}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function stop(){if(!cur)return;const c=cur;cur=null;cancelAnimationFrame(c.raf);clearTimeout(c.guard);if(c.audio){c.audio.pause();c.audio.src=""}document.removeEventListener("keydown",c.key,true);document.body.classList.remove("tut-on");c.box.remove();if(c.back&&c.back.isConnected)c.back.focus({preventScroll:true});if(c.o.onEnd)c.o.onEnd()}
function play(id,o){
  const p=T[id];if(!p)return false;stop();o=o||{};
  const box=el("div","tut");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","How to play "+p.name);
  const cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");
  const foot=el("div","tut-foot"),cap=el("p","tut-cap"),bar=el("div","tut-dots");cap.setAttribute("aria-live","polite");
  const dots=p.cut.map(()=>{const d=el("i");d.append(el("b"));bar.append(d);return d.firstChild});
  const skip=el("button","btn-big tut-skip","Skip");skip.type="button";skip.onclick=stop;
  foot.append(cap,bar);box.append(cv,foot,skip);
  if(o.code){const pin=el("div","tut-pin");pin.append(el("span",null,"Join with PIN"),el("b",null,o.code));box.append(pin)}
  document.body.append(box);document.body.classList.add("tut-on");
  const c=cur={id,o,box,back:document.activeElement,raf:0,t0:performance.now(),audio:null,scene:-1};
  c.key=e=>{if(e.key==="Escape"||e.key===" "||e.key==="Enter"){e.preventDefault();e.stopPropagation();stop()}else if(e.key==="Tab"){e.preventDefault();skip.focus()}};document.addEventListener("keydown",c.key,true);skip.focus({preventScroll:true});
  function size(){const d=Math.min(1.5,window.devicePixelRatio||1),w=Math.round(box.clientWidth*d),h=Math.round(box.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
  const end=p.cut[p.cut.length-1];
  if(o.sound!==false){const a=new Audio("voice/"+id+".mp3?v=1");c.audio=a;a.preload="auto";a.play().catch(()=>{if(c.audio===a)c.audio=null})}
  let last=0;
  const loop=now=>{if(cur!==c)return;
    /* the voice is the clock while it plays; the wall clock covers silence, a slow load or a blocked sound */
    const wall=(now-c.t0)/1000;let t=wall;const a=c.audio;
    if(a&&!a.ended&&!a.paused&&a.currentTime>0){t=a.currentTime;if(Math.abs(t-last)<.25&&t<last)t=last;c.t0=now-t*1000}
    else if(a&&!a.error&&a.currentTime===0&&wall<1.5){t=0}
    else if(a&&a.currentTime===0&&wall>=1.5&&!c.mute){c.mute=true;a.pause();c.audio=null;c.t0=now;t=0}
    last=t;size();
    const i=frame(p,t,0,0,cv);if(i!==c.scene){c.scene=i;cap.textContent=p.say[i];if(o.fx)o.fx(i?"swoosh":"whoosh")}
    p.cut.forEach((e,n)=>{const s=n?p.cut[n-1]:0;dots[n].style.transform="scaleX("+cl((t-s)/(e-s))+")"});
    if(t>=end)return stop();c.raf=requestAnimationFrame(loop)};
  c.raf=requestAnimationFrame(loop);
  return true;
}
return {play,stop,has:id=>!!T[id],playing:()=>!!cur,data:T,frame};
})();
