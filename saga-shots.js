/* The camera: large close and medium shots of the family, for every decision and all through the story. Dot's drawings are in worlds/story/cast.
   SHOT: for every character, the drawings that fit a mood. A name that ends in "!" is so close that it fills the picture edge to edge.
     think: weighing it up · look: watching what happens · worry · shock · sure: made up their mind · smile
   FACES and GROUP: Dot's talking close-ups and the reactions of all four together; src(name) gives the file.
   PAIR: two of them close together. pair(a, b) gives the file, or null when those two have no picture.
   ACTS: Dot's feelings in three poses (worlds/story/feel): the wind-up, the big one, and how it settles, from the waist up. They're small, so they are for
     rows of people and for phones; whoever fills the screen gets one of the big drawings. act(who, feeling, {i, still, loop}) gives the moving picture, with
     .play(feeling) to change what it feels. Each person starts a little after the one before (i). Never mirror them.
   GN_SAGA_SHOTS.pick(who, mood) -> file name, not the same one twice in a row. GN_SAGA_SHOTS.el(file, o) -> the picture, o: {right, tight, back} */
window.GN_SAGA_SHOTS=(function(){
"use strict";
const SHOT={
 ennis:{think:["ennis-expressions-05","ennis-extra-medium-close-05","ennis-extra-medium-close-03","ennis-close-thinking"],look:["ennis-extra-medium-close-06","ennis-off-camera-dialogue-03","ennis-extra-medium-close-03"],worry:["ennis-extra-medium-close-06","ennis-extra-medium-close-05","ennis-close-worried","ennis-worried-big"],shock:["ennis-extra-medium-close-06","ennis-close-scared","ennis-shocked-big"],sure:["ennis-expressions-06","ennis-extra-medium-close-04","ennis-close-proud"],smile:["ennis-extra-medium-close-04","ennis-off-camera-dialogue-01","ennis-extra-medium-close-02","ennis-close-trying-not-to-laugh"]},
 coral:{think:["coral-dialogue-05!","coral-expressions-04","coral-expressions-06","coral-close-thinking"],look:["coral-dialogue-extended-06","coral-dialogue-extended-05","coral-expressions-04"],worry:["coral-expressions-06","coral-dialogue-extended-05","coral-close-worried","coral-worried-big"],shock:["coral-expressions-03","coral-close-scared"],sure:["coral-dialogue-extended-05","coral-expressions-06","coral-dialogue-extended-01","coral-close-proud"],smile:["coral-dialogue-extended-04","coral-cinematic-01","coral-close-trying-not-to-laugh"]},
 essence:{think:["essence-cinematic-03","essence-glasses-modes-03","essence-narrative-portraits-04","essence-close-thinking"],look:["essence-narrative-portraits-06","essence-narrative-portraits-05","essence-dialogue-off-camera-04"],worry:["essence-narrative-portraits-04","essence-narrative-portraits-06","essence-close-worried","essence-worried-big"],shock:["essence-narrative-portraits-06","essence-close-scared","essence-shocked-big"],sure:["essence-cinematic-03","essence-dialogue-off-camera-04","essence-glasses-modes-03","essence-close-proud"],smile:["essence-dialogue-off-camera-02","essence-narrative-portraits-02","essence-close-trying-not-to-laugh"]},
 eden:{think:["eden-expressions-05","eden-narrative-portraits-03","eden-narrative-portraits-05","eden-close-thinking"],look:["eden-narrative-portraits-06","eden-narrative-portraits-05","eden-narrative-portraits-01"],worry:["eden-narrative-portraits-01","eden-narrative-portraits-06","eden-close-worried","eden-worried-big"],shock:["eden-expressions-03","eden-close-scared"],sure:["eden-expressions-05","eden-expressions-04","eden-dialogue-off-camera-04","eden-close-proud"],smile:["eden-narrative-portraits-04","eden-expressions-04","eden-cinematic-basketball-03","eden-close-trying-not-to-laugh"]},
 sahab:{think:["sahab-gaze-05!","sahab-gaze-06","sahab-close-thinking"],look:["sahab-narrative-portraits-06","sahab-narrative-portraits-05","sahab-close-neutral","sahab-close-alert"],worry:["sahab-narrative-portraits-06","sahab-close-worried","sahab-worried-big"],shock:["sahab-expressions-03","sahab-close-scared"],sure:["sahab-gaze-05!","sahab-narrative-portraits-01","sahab-close-proud"],smile:["sahab-gaze-06","sahab-cockpit-02","sahab-close-trying-not-to-laugh","sahab-close-sleepy"]}
};
/* The same close-up of one person in nine states, all on one 512 canvas so they can be swapped without a jump: a mouth that talks, a blink and
   the feelings Dot drew. Sahab has no talking mouth, only looks. GROUP: the four of them in one picture. */
const face=(w,l)=>Object.fromEntries(l.map(([k,f])=>[k,w+"-close-"+(f||k)])),FEEL=[["blink"],["worried"],["thinking"],["proud"],["trying-not-to-laugh"],["scared"]];
const FACES={sahab:face("sahab",[["closed","neutral"],["neutral"],["alert"],["sleepy"],...FEEL])};
["ennis","coral","essence","eden"].forEach(w=>{FACES[w]=face(w,[["closed","mouth-closed"],["half","mouth-half"],["open","mouth-open"],...FEEL])});
const GROUP={laugh:"group-laughing",gasp:"group-gasping",argue:"group-arguing",hug:"group-hugging"};
const PAIR=["coral-eden","coral-sahab","eden-sahab","ennis-coral","ennis-sahab","essence-eden","essence-sahab"];
const pair=(a,b)=>{const k=PAIR.find(p=>p===a+"-"+b||p===b+"-"+a);return k?"pair-"+k:null};
/* ---------- a feeling in three poses ----------
   art: Dot's name for it · t: how long the wind-up and the big pose last, in ms · m: how the body goes with them, [before, big, settled], each [side %, down %, tilt, wide, tall] */
const ACTS={
 stress:{art:"stress",t:[420,680],m:[[0,.5,0,1.01,.985],[0,1.2,-1,1.015,.975],[0,.6,0,1,.99]],shake:1,again:2600},
 surprise:{art:"startle",t:[190,620],m:[[0,2,0,1.03,.95],[0,-6,-2.5,.97,1.06],[0,0,0,1,1]]},
 joy:{art:"joy",t:[230,520],m:[[0,2.5,0,1.03,.95],[0,-7,2,.98,1.05],[0,0,0,1,1]],hop:2,again:2400},
 sadness:{art:"sadness",t:[620,1300],m:[[0,0,0,1,1],[0,2.4,1.5,1.005,.985],[0,2,1,1,.985]],slow:1},
 frustration:{art:"frustration",t:[320,760],m:[[0,1,0,1.02,.97],[0,-1.5,-1.5,1.01,1.02],[0,.5,0,1,.99]],shake:1.6},
 awe:{art:"curiosity",t:[420,900],m:[[0,.5,0,1,.99],[1.5,-1.5,2,1.01,1.02],[.5,-.5,1,1,1.005]],slow:1},
 relief:{art:"relief",t:[560,900],m:[[0,-2.5,0,.99,1.03],[0,2,1.5,1.02,.97],[0,.8,.5,1,.99]],slow:1},
 comedy:{art:"comedy",t:[380,760],m:[[-1,.5,-2,1,.99],[1,-3,3,1.02,1.02],[0,0,0,1,1]],hop:1,again:2800}};
ACTS.suspense=ACTS.stress;ACTS.calm=ACTS.awe;
const loaded={};
function act(who,feel,o){
  o=o||{};const d=document.createElement("div"),b=document.createElement("div"),i=document.createElement("i");d.className="saga-act "+who;d.setAttribute("aria-hidden","true");b.append(i);d.append(b);
  let run=0,T=[],now=null;const wait=(f,ms)=>T.push(setTimeout(()=>{if(d.isConnected)f()},ms)),tf=m=>"translate("+m[0]+"%,"+m[1]+"%) rotate("+m[2]+"deg) scale("+m[3]+","+m[4]+")";
  const pose=(A,k,ms)=>{i.style.backgroundPositionX=k*50+"%";d.dataset.pose=k;const to=tf(A.m[k]);if(!b.animate||o.still)return;
    const from=now||tf([0,0,0,1,1]);now=to;b.animate(k===1&&!A.slow?[{transform:from},{transform:to,offset:.45,easing:"cubic-bezier(.2,1.4,.4,1)"},{transform:to}]:[{transform:from},{transform:to}],{duration:ms,easing:"cubic-bezier(.3,0,.2,1)",fill:"forwards"});
    if(k===1&&A.shake)i.animate([-1,1,-.8,.8,-.5,.5,0].map(x=>({transform:"translateX("+x*A.shake*.7+"%)"})),{duration:420});
    if(k===1&&A.hop)i.animate([{transform:"translateY(0)"},{transform:"translateY(-3.5%)"},{transform:"translateY(0)"}],{duration:300,iterations:A.hop,delay:ms*.45,easing:"ease-in-out"})};
  d.play=f=>{const A=ACTS[f]||ACTS.calm,me=++run,url="worlds/story/feel/"+who+"-"+A.art+".webp";T.forEach(clearTimeout);T=[];d.dataset.feel=f;
    const go=()=>{if(me!==run)return;i.style.backgroundImage="url("+url+")";d.classList.add("in");
      if(o.still)return pose(A,1,0);
      const once=()=>{pose(A,0,A.t[0]);wait(()=>pose(A,1,Math.min(A.t[1],A.slow?A.t[1]:320)),A.t[0]);wait(()=>{pose(A,2,A.slow?700:420);if(o.loop&&A.again)wait(once,A.again)},A.t[0]+A.t[1])};
      const lag=(o.i||0)*(f==="surprise"?70:130);i.style.backgroundPositionX="0%";lag?wait(once,lag):once()};
    if(loaded[url])go();else{const im=new Image();im.onload=()=>{loaded[url]=im;go()};im.onerror=()=>d.classList.add("none");im.src=url}
    return d};
  /* it starts once it's in the page */
  if(feel)requestAnimationFrame(()=>d.play(feel));return d;
}
/* so that nobody waits for a pose: called when a scene with a row of people is coming */
const ready=(ids,f)=>{const A=ACTS[f];if(A)ids.filter(w=>SHOT[w]).forEach(w=>{const u="worlds/story/feel/"+w+"-"+A.art+".webp";if(!loaded[u]){const im=new Image();im.onload=()=>{loaded[u]=im};im.src=u}})};
const last={};
function pick(who,mood){const l=SHOT[who]&&(SHOT[who][mood]||SHOT[who].look);if(!l)return null;const f=l.filter(x=>x!==last[who]),x=(f.length?f:l)[Math.random()*(f.length||l.length)|0];last[who]=x;return x}
const src=f=>"worlds/story/cast/"+f.replace("!","")+".webp";
function el(f,o){o=o||{};const d=document.createElement("div");d.className="saga-shot"+(f.endsWith("!")?" fill":"")+(o.right?" r":"")+(o.tight?" tight":"")+(o.back?" behind":"");const i=document.createElement("img");i.alt="";i.src=src(f);d.append(i);return d}
return {SHOT,FACES,GROUP,PAIR,ACTS,pair,act,ready,has:w=>!!SHOT[w],pick,src,el};
})();
