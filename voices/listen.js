/* Ennis' page: hear every recording, and download one MP3 per person for the voice copy. */
(function(){
"use strict";
const {key,call,el}=window.VB,PEOPLE=window.BOOTH.PEOPLE,app=document.getElementById("app");
const titles=PEOPLE[0].read.map(p=>p.title);
const nameOf=x=>(x.about&&x.about.name)||PEOPLE.find(p=>p.id===x.who).name;
async function join(x){
  // Every part has the same MP3 settings, so the files play on from each other when put end to end.
  const bufs=[];
  for(const t of x.takes){const r=await fetch(t.url);if(!r.ok)throw new Error("These links have timed out. Reload the page.");bufs.push(await r.arrayBuffer())}
  const a=el("a",{href:URL.createObjectURL(new Blob(bufs,{type:"audio/mpeg"})),download:`${nameOf(x).replace(/[^\w-]+/g,"-")}-voice.mp3`});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function card(x){
  const bad=el("p",{class:"note bad",role:"alert",hidden:true});
  const run=async(b,label,fn)=>{const was=b.textContent;b.disabled=true;b.textContent=label;bad.hidden=true;try{await fn()}catch(e){bad.hidden=false;bad.textContent=e.message}b.disabled=false;b.textContent=was};
  const dl=el("button",{class:"btn",type:"button",onclick:()=>run(dl,"Getting it ready…",()=>join(x))},`Download ${nameOf(x)}'s voice`);
  const del=el("button",{class:"btn quiet",type:"button",onclick:()=>{del.hidden=true;sure.hidden=false}},"Delete these recordings");
  const really=el("button",{class:"btn rec",type:"button",onclick:()=>run(really,"Deleting…",async()=>{await call("DELETE",{who:x.who,session:x.session});load()})},"Delete them");
  const sure=el("div",{class:"two",hidden:true},el("button",{class:"btn quiet",type:"button",onclick:()=>{sure.hidden=true;del.hidden=false}},"Keep them"),really);
  const n=x.takes.length;
  return el("section",{class:"panel person"},
    el("h2",{},nameOf(x)),
    el("p",{class:"sub"},(n<5?`${n} of 5 parts so far`:"All five parts")+(x.about?`. Agreed ${new Date(x.about.at).toLocaleString([],{dateStyle:"medium",timeStyle:"short"})}`:"")),
    x.takes.map(t=>el("div",{class:"take"},el("span",{},titles[t.passage-1]),el("audio",{controls:true,preload:"none",src:t.url,"aria-label":titles[t.passage-1]}))),
    bad,dl,del,sure);
}
async function load(){
  const head=[el("p",{class:"eyebrow"},"Voice booth, for Ennis only"),el("h1",{},"Family recordings")];
  if(!key){app.replaceChildren(...head,el("p",{},"This link is missing a piece."));return}
  app.replaceChildren(...head,el("p",{},"Loading…"));
  try{
    const {people}=await call("GET");
    if(!people)throw new Error("This is the recording link, not the listening link.");
    app.replaceChildren(...head,
      el("p",{},people.length?"Download a voice, then add the file in ElevenLabs under Instant Voice Clone.":"Nobody has recorded yet. Their voices show up here as soon as they save a part."),
      ...people.map(card));
  }catch(e){app.replaceChildren(...head,el("p",{class:"note bad"},e.message),el("button",{class:"btn",type:"button",onclick:load},"Try again"))}
}
load();
})();
