/* The camera: large close and medium shots of the family, for every decision and all through the story. Dot's drawings are in worlds/story/cast.
   SHOT: for every character, the drawings that fit a mood. A name that ends in "!" is so close that it fills the picture edge to edge.
     think: weighing it up · look: watching what happens · worry · shock · sure: made up their mind · smile
   FACES and GROUP: Dot's talking close-ups and the reactions of all four together; src(name) gives the file.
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
const last={};
function pick(who,mood){const l=SHOT[who]&&(SHOT[who][mood]||SHOT[who].look);if(!l)return null;const f=l.filter(x=>x!==last[who]),x=(f.length?f:l)[Math.random()*(f.length||l.length)|0];last[who]=x;return x}
const src=f=>"worlds/story/cast/"+f.replace("!","")+".webp";
function el(f,o){o=o||{};const d=document.createElement("div");d.className="saga-shot"+(f.endsWith("!")?" fill":"")+(o.right?" r":"")+(o.tight?" tight":"")+(o.back?" behind":"");const i=document.createElement("img");i.alt="";i.src=src(f);d.append(i);return d}
return {SHOT,FACES,GROUP,has:w=>!!SHOT[w],pick,src,el};
})();
