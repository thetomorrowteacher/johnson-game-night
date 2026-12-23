/* Shared by the booth and the listening page: the secret key from the link, the server call, and a small element maker. */
window.VB=(function(){
"use strict";
const URL_="https://hyxiagexyptzvetqjmnj.supabase.co/functions/v1/gamenight-voices";
const key=new URLSearchParams(location.search).get("k")||"";
async function call(method,params,body,type){
  let r;
  try{r=await fetch(URL_+(params?"?"+new URLSearchParams(params):""),{method,headers:Object.assign({"x-key":key},type?{"content-type":type}:{}),body})}
  catch(e){throw new Error("No connection. Check your internet and try again.")}
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||"The server had a problem. Try again.");
  return d;
}
function el(tag,props,...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(props||{})){
    if(v==null||v===false)continue;
    if(k.startsWith("on"))n.addEventListener(k.slice(2),v);
    else if(k==="style")n.style.cssText=v;
    else n.setAttribute(k,v===true?"":v);
  }
  n.append(...kids.flat().filter(x=>x!=null&&x!==false));
  return n;
}
return {key,call,el};
})();
