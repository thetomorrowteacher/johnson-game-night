/* One place for everything that should still be there next time: levels beaten, upgrades, the season, and where a trip stopped.
   Kept on the TV in one record made of named drawers. After every round the family's phones get a copy, so a new or wiped TV can ask for it back.

     GN_SAVE.get(drawer, fallback)      GN_SAVE.set(drawer, value)      GN_SAVE.del(drawer)
     GN_SAVE.patch(drawer, fn)          fn gets a copy of the drawer (or {}), changes it, and it is saved
     GN_SAVE.beat(game, levelId)        {n: times played, w: times won, best}, or null when it has never been played
     GN_SAVE.best(game, levelId, n)     keep the highest score for a level; true when it is a new best
     GN_SAVE.count(game, levels)        [beaten, all]
   Drawers in use: "lv" (levels, written here), "crew" (upgrades.js), "trip" (tourney.js), "saga" (the season, saga.js), and one per game
   for anything else it wants to keep, named after the game's id. Keep it plain JSON and small: no pictures or sound. */
window.GN_SAVE=(function(){
"use strict";
const KEY="flaudjer:progress",COPY="flaudjer:progressCopy";
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&v.d?v:null}catch(e){return null}};
let R=read(KEY)||{v:1,at:0,d:{}},t=0,said=false;
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
function write(){clearTimeout(t);t=0;R.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(R));said=false}catch(e){if(!said){said=true;console.warn("Progress could not be saved on this screen.")}}}
/* several changes in a row are written once */
const later=()=>{if(!t)t=setTimeout(write,250)};
const get=(k,f)=>k in R.d?clone(R.d[k]):f;
function set(k,v){R.d[k]=clone(v);later()}
function del(k){delete R.d[k];later()}
function patch(k,f){const v=get(k,{});f(v);set(k,v);return v}
const beat=(g,id)=>((R.d.lv||{})[g]||{})[id]||null;
function played(g,id,won){if(!id)return;const a=R.d.lv=R.d.lv||{},b=a[g]=a[g]||{},x=b[id]=b[id]||{n:0,w:0};x.n++;if(won!==false)x.w++;later()}
function best(g,id,n){const a=R.d.lv=R.d.lv||{},b=a[g]=a[g]||{},x=b[id]=b[id]||{n:0,w:0};if(x.best>=n)return false;x.best=n;later();return true}
const count=(g,levels)=>[levels.filter(l=>(beat(g,l.id)||{}).w).length,levels.length];
const empty=()=>!R.d.lv&&!R.d.crew&&!R.d.saga;
window.addEventListener("pagehide",()=>{if(t)write()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&t)write()});
/* ---------- the copy on the phones ---------- */
const pack=()=>({v:1,at:R.at,d:Object.fromEntries(Object.entries(R.d).filter(([k])=>k!=="trip"))});
const ok=x=>x&&x.v===1&&x.at>0&&x.d&&typeof x.d==="object"&&!Array.isArray(x.d);
function keep(x){if(!ok(x))return;const old=read(COPY);if(old&&old.at>=x.at)return;try{localStorage.setItem(COPY,JSON.stringify(x))}catch(e){}}
/* a phone's copy fills the drawers this TV doesn't have; it never replaces one */
function adopt(x){if(!ok(x)||JSON.stringify(x).length>3e5)return false;let any=false;["lv","crew","saga"].concat(Object.keys(x.d)).forEach(k=>{if(k!=="trip"&&x.d[k]&&!(k in R.d)&&/^\w{1,24}$/.test(k)&&k!=="__proto__"){R.d[k]=clone(x.d[k]);any=true}});if(any)write();return any}
function wipe(){R={v:1,at:0,d:{}};clearTimeout(t);t=0;try{localStorage.removeItem(KEY)}catch(e){}}
return {get,set,del,patch,beat,played,best,count,empty,pack,keep,copy:()=>read(COPY),adopt,wipe,flush:()=>{if(t)write()}};
})();
