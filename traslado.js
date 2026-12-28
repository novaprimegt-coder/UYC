"use strict";
(()=>{
 const target="https://uyc-acceso.vercel.app",id=location.hash.slice(1);
 const info=document.getElementById("info"),go=document.getElementById("go");
 if(window.top!==window.self||!window.opener||!/^[a-f0-9-]{36}$/.test(id))return;
 const send=payload=>window.opener.postMessage({id,...payload},target);
 const read=()=>new Promise((resolve,reject)=>{
  const o=indexedDB.open("uyc-workspace",1);
  o.onupgradeneeded=()=>o.result.createObjectStore("data");
  o.onerror=o.onblocked=()=>reject(Error());
  o.onsuccess=()=>{
   const db=o.result,r=db.transaction("data").objectStore("data").get("workspace");
   r.onerror=()=>reject(Error());r.onsuccess=()=>{db.close();resolve(r.result)};
  };
 });
 window.addEventListener("message",e=>{
  if(e.origin!==target||e.source!==window.opener||e.data?.id!==id)return;
  if(e.data.type==="ready"){
   go.disabled=false;
   info.textContent="Se copiarán las fichas, la agenda, las imágenes y las cajas fuertes cifradas de este navegador a tu sesión en uyc-acceso.vercel.app. El permiso de GitHub se queda en este dispositivo. La copia anterior se conserva.";
  }else if(e.data.type==="received"){window.close()}
 });
 go.onclick=async()=>{
  go.disabled=true;
  try{
   const s=await read()||JSON.parse(localStorage.getItem('uyc:workspace:v2'))||JSON.parse(localStorage.getItem('uyc:records:manual:v1'));
   const vaults={};
   for(const k of Object.keys(localStorage))if(/^uyc:vault:[a-z0-9-]+:v1$/.test(k))vaults[k]=localStorage.getItem(k);
   let doc=null,images={};
   if(s&&(s.revision||s.deleted?.length||Object.keys(s.upserts||{}).length)){
    const {upserts,deleted,settings,order,purged,orgVersion}=s;
    doc={upserts,deleted,settings:settings||{},order:order||[],purged:purged||[],files:{},version:2,orgVersion};
    for(const r of Object.values(upserts)){delete r.activos;delete r.visual;delete r.imagenes}
    images=s.files||{};
   }
   send({type:"data",doc,images,vaults});
   info.textContent="Vuelve a la pestaña privada de UYC para revisar el traslado.";
  }catch{info.textContent="No se pudo leer la copia en este navegador. Se conservó el archivo anterior.";go.disabled=false}
 };
 send({type:"hello"});
})();
