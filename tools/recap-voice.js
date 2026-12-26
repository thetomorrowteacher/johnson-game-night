/* What the narrator of "Last time on" says, for recording. Every episode, ending and game: nobody has to record what the family chose, those parts are the same words for everybody.
   node tools/recap-voice.js            id and line, one per row
   node tools/recap-voice.js --write    lists the clips in voice/cast in saga-voices.js (the same as saga-lines.js --write) */
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
if(!global.GN_SAGA){global.window=global;global.matchMedia=()=>({matches:true});global.document={addEventListener(){}};
  ["saga-episodes","saga-scenes","saga-talk","saga-branches","saga-more","saga-places","saga-road","saga-ways","saga-recap","saga-shots","saga-stage","saga"].forEach(f=>require(path.join(root,f+".js")))}
const C=GN_SAGA_RECAP,E=GN_SAGA_EPISODES,R=GN_SAGA_ROAD,S=GN_SAGA_SCENES,app=fs.readdirSync(root).filter(f=>f.endsWith(".js")).map(f=>fs.readFileSync(path.join(root,f),"utf8")).join("\n");
/* the names as the title cards have them */
const names=Object.keys(GN_SAGA_TALK.PLACE).map(id=>{const m=new RegExp("\\b"+id+':\\{art:"[^"]*",name:"([^"]+)"').exec(app);if(!m)throw Error("No name found for "+id);return m[1]});
const more=Object.values(R.END).map(e=>C.brief(e[1][0],150)).concat(Object.values(R.CROSS).flat().map(x=>C.brief(x,120)),R.FORK.opts.map(o=>C.brief(o[3],120)));
const list=C.lines(E.L.concat(R.PATH.seat,R.PATH.table),e=>(S[e.t]||{}).turn,names,more).map(x=>[GN_SAGA.lineId("recap",x),x]);
module.exports=list;
if(require.main===module){if(process.argv[2]==="--write")require("child_process").execFileSync(process.execPath,[path.join(__dirname,"saga-lines.js"),"--write"],{stdio:"inherit"});else list.forEach(([i,x])=>console.log(i+"\t"+x))}
