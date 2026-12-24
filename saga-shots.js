/* The camera: large close and medium shots of the family, for every decision and all through the story. Dot's drawings are in worlds/story/cast.
   SHOT: for every character, the drawings that fit a mood. A name that ends in "!" is so close that it fills the picture edge to edge.
     think: weighing it up · look: watching what happens · worry · shock · sure: made up their mind · smile
   GN_SAGA_SHOTS.pick(who, mood) -> file name, not the same one twice in a row. GN_SAGA_SHOTS.el(file, o) -> the picture, o: {right, tight, back} */
window.GN_SAGA_SHOTS=(function(){
"use strict";
const SHOT={
 ennis:{think:["ennis-expressions-05","ennis-extra-medium-close-05","ennis-extra-medium-close-03"],look:["ennis-extra-medium-close-06","ennis-off-camera-dialogue-03","ennis-extra-medium-close-03"],worry:["ennis-extra-medium-close-06","ennis-extra-medium-close-05"],shock:["ennis-extra-medium-close-06"],sure:["ennis-expressions-06","ennis-extra-medium-close-04"],smile:["ennis-extra-medium-close-04","ennis-off-camera-dialogue-01","ennis-extra-medium-close-02"]},
 coral:{think:["coral-dialogue-05!","coral-expressions-04","coral-expressions-06"],look:["coral-dialogue-extended-06","coral-dialogue-extended-05","coral-expressions-04"],worry:["coral-expressions-06","coral-dialogue-extended-05"],shock:["coral-expressions-03"],sure:["coral-dialogue-extended-05","coral-expressions-06","coral-dialogue-extended-01"],smile:["coral-dialogue-extended-04","coral-cinematic-01"]},
 essence:{think:["essence-cinematic-03","essence-glasses-modes-03","essence-narrative-portraits-04"],look:["essence-narrative-portraits-06","essence-narrative-portraits-05","essence-dialogue-off-camera-04"],worry:["essence-narrative-portraits-04","essence-narrative-portraits-06"],shock:["essence-narrative-portraits-06"],sure:["essence-cinematic-03","essence-dialogue-off-camera-04","essence-glasses-modes-03"],smile:["essence-dialogue-off-camera-02","essence-narrative-portraits-02"]},
 eden:{think:["eden-expressions-05","eden-narrative-portraits-03","eden-narrative-portraits-05"],look:["eden-narrative-portraits-06","eden-narrative-portraits-05","eden-narrative-portraits-01"],worry:["eden-narrative-portraits-01","eden-narrative-portraits-06"],shock:["eden-expressions-03"],sure:["eden-expressions-05","eden-expressions-04","eden-dialogue-off-camera-04"],smile:["eden-narrative-portraits-04","eden-expressions-04","eden-cinematic-basketball-03"]},
 sahab:{think:["sahab-gaze-05!","sahab-gaze-06"],look:["sahab-narrative-portraits-06","sahab-narrative-portraits-05"],worry:["sahab-narrative-portraits-06"],shock:["sahab-expressions-03"],sure:["sahab-gaze-05!","sahab-narrative-portraits-01"],smile:["sahab-gaze-06","sahab-cockpit-02"]}
};
const last={};
function pick(who,mood){const l=SHOT[who]&&(SHOT[who][mood]||SHOT[who].look);if(!l)return null;const f=l.filter(x=>x!==last[who]),x=(f.length?f:l)[Math.random()*(f.length||l.length)|0];last[who]=x;return x}
const src=f=>"worlds/story/cast/"+f.replace("!","")+".webp";
function el(f,o){o=o||{};const d=document.createElement("div");d.className="saga-shot"+(f.endsWith("!")?" fill":"")+(o.right?" r":"")+(o.tight?" tight":"")+(o.back?" behind":"");const i=document.createElement("img");i.alt="";i.src=src(f);d.append(i);return d}
return {SHOT,has:w=>!!SHOT[w],pick,src,el};
})();
