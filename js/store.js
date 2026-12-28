/* UYC 7.1 · Almacén de trabajo y validación de copias. La caja fuerte queda separada. */
(function(){
"use strict";
const base=window.UYC_RECORDS, legacyKey="uyc:records:manual:v1", signal="uyc:workspace:changed",fallback="uyc:workspace:v2";
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), fail=message=>{throw new Error(message)};
const clone=x=>JSON.parse(JSON.stringify(x)),rand=()=>crypto.randomUUID();
const initial=()=>({version:2,revision:0,upserts:{},deleted:[],purged:[],settings:{},order:[],files:{}});
const protectedKey=k=>/^(?:__proto__|prototype|constructor|passwords?|contrase[nñ]as?|clave_(?:privada|maestra)|tokens?|api_key|otp|vault)$/i.test(k);
let state=initial(),db=null,readonly=false,notice="",urls=new Map();
const changes=new EventTarget();
const formats={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
function legacy(){
 const modern=localStorage.getItem(fallback);
 if(modern)return JSON.parse(modern);
 const raw=localStorage.getItem(legacyKey);
 if(!raw)return initial();
 const old=JSON.parse(raw);
 if(old.version!==1||!old.upserts||typeof old.upserts!=="object"||!Array.isArray(old.deleted))fail("Registro anterior inválido");
 return {...initial(),upserts:old.upserts,deleted:old.deleted};
}
function connect(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open("uyc-workspace",1);
  request.onupgradeneeded=()=>request.result.createObjectStore("data");
  request.onsuccess=()=>resolve(request.result);
  request.onerror=request.onblocked=()=>reject(Error("Almacenamiento no disponible"));
 });
}
function snapshot(){
 if(!db)return legacy();
 return new Promise((resolve,reject)=>{
  const req=db.transaction("data").objectStore("data").get("workspace");
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>resolve(req.result);
 });
}
function activeList(s,trash=false){
 const ids=new Set([...s.order,...base.map(r=>r.id),...Object.keys(s.upserts)]);
 return [...ids].filter(id=>!s.purged.includes(id)&&s.deleted.includes(id)===trash)
  .map(id=>own(s.upserts,id)?s.upserts[id]:base.find(r=>r.id===id)).filter(Boolean);
}
function upgradeLegacy(s){
 for(const seed of base){
  const r=s.upserts[seed.id];
  if(!r||!seed.estructura_empresarial)continue;
  if(r.empresa_matriz==="OmniForce Evolution S.A.")delete r.empresa_matriz;
  if(!r.empresa_matriz){
   for(const k of ["direccion_general","estructura_empresarial","modelo_administracion","actividad_principal"])r[k]??=seed[k];
  }
  if(seed.id==="novavisiongt"){
   if(Array.isArray(r.notas))r.notas=r.notas.map(x=>x==="NovaVision GT está activa y pertenece oficialmente a OmniForce Evolution S.A."?"NovaVision GT está activa.":x);
   if(r.seguridad?.politica?.endsWith("La caja fuerte local es la única sección editable de UYC."))r.seguridad.politica=seed.seguridad.politica;
  }
 }
}
// La migración solo afecta a los cuatro registros precargados en 7.0.
// Una ficha creada después puede volver a usar el mismo identificador.
function upgradeDirectory(s){
 if(s.orgVersion===2)return s;
 if(s.orgVersion!==1)upgradeLegacy(s);
 const retired=new Set(["crulox","novaprime-gt","zoryvo","agronex-gt"]);
 const fields=new Set(["id","nombre","tipo","categoria","actividad_principal","direccion_general","modelo_administracion","estructura_empresarial"]);
 for(const id of retired){
  const r=s.upserts[id];
  if(!r)continue;
  const name=String(r.nombre).toLowerCase().replace(/[^a-z0-9]/g,"");
  if(name!==id.replace(/-/g,"")){retired.delete(id);continue}
  const custom=Object.keys(r).some(k=>!fields.has(k)&&!(k==="pendientes"&&id==="agronex-gt"&&r[k]?.length===1&&r[k][0]==="Definir la actividad específica de Agronex GT."));
  if(custom){
   // Conservar en la papelera cualquier información agregada por el usuario.
   if(!s.deleted.includes(id))s.deleted.push(id);
   retired.delete(id);
  }else delete s.upserts[id];
 }
 for(const key of ["order","deleted","purged"])s[key]=s[key].filter(id=>!retired.has(id));
 s.orgVersion=2;
 return s;
}
function adopt(next){
 upgradeDirectory(next);
 const previous=state;state=next;
 for(const [key,url] of urls)if(!next.files[key]||previous.files[key]!==next.files[key]){URL.revokeObjectURL(url);urls.delete(key)}
}
async function init(){
 try{db=await connect()}catch{notice="El navegador solo permite guardar texto. Activa el almacenamiento de sitios para añadir imágenes."}
 try{
  const loaded=await snapshot()||legacy();
  if(loaded.version!==2||!loaded.files||!loaded.upserts||!Array.isArray(loaded.deleted))fail("Archivo inválido");
  const migrate=loaded.orgVersion!==2&&(Object.keys(loaded.upserts).length||loaded.order.length||loaded.deleted.length||loaded.purged.length);
  adopt(loaded);
  if(migrate){
   try{await commit(nextState(),state.revision)}
   catch{notice="Se aplicó la actualización en memoria. Guarda una copia del directorio antes de cerrar esta pestaña."}
  }
 }catch{readonly=true;notice="No se pudo abrir tu archivo local. Se muestra el directorio inicial en modo de lectura para proteger tus cambios."}
}
const changed="El archivo cambió en otra pestaña. Vuelve a abrirlo antes de guardar.";
async function commit(next,expected=state.revision,fromCloud=false){
 if(readonly)fail(notice);
 if(expected!==state.revision)fail(changed);
 const refs=new Set([next.settings.emblem]);
 for(const r of Object.values(next.upserts))for(const item of r.galeria?.items||[])if(item.file)refs.add(item.file);
 next.files=Object.fromEntries(Object.entries(next.files).filter(([k])=>refs.has(k)));
 next.revision=expected+1;
 next.changeId=rand();
 if(db){
  await new Promise((resolve,reject)=>{
   const tx=db.transaction("data","readwrite"),store=tx.objectStore("data"),get=store.get("workspace");
   let conflict=false;
   get.onsuccess=()=>{
    if(get.result&&get.result.revision!==expected){conflict=true;tx.abort();return}
    store.put(next,"workspace");
   };
   tx.oncomplete=()=>resolve();
   tx.onabort=()=>reject(Error(conflict?changed:"No se pudo guardar. Comprueba el espacio disponible en el dispositivo."));
  });
 }else{
  if(Object.keys(next.files).length)fail(notice);
  if(legacy().revision!==expected)fail(changed);
  localStorage.setItem(fallback,JSON.stringify(next));
 }
 adopt(next);
 try{localStorage.setItem(signal,rand())}catch{}
 changes.dispatchEvent(new Event(fromCloud?"pulled":"saved"));
 return activeList(state);
}
async function refresh(){
 const s=await snapshot()||legacy();
 if(s.revision!==state.revision){adopt(s);return true}
 return false;
}
function nextState(){
 const {files,...meta}=state;
 return {...clone(meta),files:{...files}};
}
function uniqueId(text){
 const stem=text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"empresa";
 let id=stem,n=2;
 while(protectedKey(id)||base.some(r=>r.id===id)||own(state.upserts,id)||state.deleted.includes(id)||state.purged.includes(id)||localStorage.getItem("uyc:vault:"+id+":v1"))id=stem+"-"+n++;
 return id;
}
async function save(original,draft,files={},revision=state.revision){
 if(!draft.nombre?.trim())fail("Escribe el nombre de la empresa.");
 const businessName=s=>s.trim().replace(/\s+/g," ").toLocaleLowerCase("es");
 if((!original||businessName(original.nombre)!==businessName(draft.nombre))&&activeList(state).some(r=>r.id!==original?.id&&businessName(r.nombre)===businessName(draft.nombre)))fail("Ya hay una empresa con ese nombre. Edita su ficha o elige otro nombre.");
 if(original&&!activeList(state).some(r=>r.id===original.id))fail("La empresa ya no está en el directorio.");
 const next=nextState(),id=original?.id||uniqueId(draft.nombre);
 next.upserts[id]=clone({...draft,id});
 Object.assign(next.files,files);
 return {id,records:await commit(next,revision)};
}
async function modify(id,action){
 const next=nextState(),order=activeList(state).map(r=>r.id),idx=order.indexOf(id);
 if(action==="delete"&&idx>=0)next.deleted.push(id);
 else if(action==="restore"&&next.deleted.includes(id))next.deleted=next.deleted.filter(x=>x!==id);
 else if(action==="purge"&&next.deleted.includes(id)){
  next.deleted=next.deleted.filter(x=>x!==id);next.purged.push(id);delete next.upserts[id];next.order=next.order.filter(x=>x!==id);
 }else if((action==="up"||action==="down")&&idx>=0){
  const dest=idx+(action==="up"?-1:1);
  if(dest<0||dest>=order.length)return activeList(state);
  [order[idx],order[dest]]=[order[dest],order[idx]];next.order=order;
 }else fail(changed);
 return commit(next);
}
function settings(patch,files={},expected){
 const next=nextState();
 Object.assign(next.settings,patch);Object.assign(next.files,files);
 return commit(next,expected);
}
function objectURL(key){
 if(!key||!own(state.files,key))return "";
 if(!urls.has(key))urls.set(key,URL.createObjectURL(state.files[key]));
 return urls.get(key);
}
function originals(r){
 if(!r)return [];
 if(r.id==="taskflow"){
  const files=["image2.png","image3.png","image4.png","image5.png","image6.png","image1.png","image7.png","image8.png"];
  const ids=[2,3,4,5,6,1,7,8],dims=[[256,384],[1254,1254],[1254,1254],[2172,724],[1254,1254],[1672,941],[1254,1254],[1254,1254]];
  const filenames=["TaskFlow_logo-principal_256x384.png","TaskFlow_logo-secundario_1254x1254.png","TaskFlow_logo-cuadrado_1254x1254.png","TaskFlow_logo-horizontal_2172x724.png","TaskFlow_isotipo_1254x1254.png","TaskFlow_arte-hero_1672x941.png","TaskFlow_variante-complementaria-A_1254x1254.png","TaskFlow_variante-complementaria-B_1254x1254.png"];
  return (r.activos||[]).map((a,i)=>({nombre:a.nombre,uso:a.uso,src:"assets/taskflow/"+files[i],thumb:"assets/taskflow/optimized/thumb-image"+ids[i]+".webp",archivo:filenames[i],ancho:dims[i][0],alto:dims[i][1],transparente:i!==5})).filter(x=>x.src);
 }
 return (r.activos||[]).filter(a=>a.src||a.archivo).map(a=>{
  const src=a.src||a.archivo;
  return {nombre:a.nombre||"Recurso gráfico",uso:a.uso||"",src,thumb:a.thumb||a.miniatura||src,archivo:a.filename||src.split("/").pop(),ancho:a.w||a.ancho||null,alto:a.h||a.alto||null,transparente:a.transparent??a.transparente??null};
 });
}

function media(r){
 if(r.galeria)return clone(r.galeria);
 const items=originals(r).map((a,i)=>({key:"original-"+i,original:i,nombre:a.nombre,uso:a.uso,archivo:a.archivo}));
 const find=id=>items[r.activos?.findIndex(a=>a.id===id)]?.key||"";
 return {items,logo:find("logo-cuadrado"),portada:find("arte-hero")};
}
function describe(r,item,draftUrl){
 let asset;
 if(item.file){
  const src=draftUrl||objectURL(item.file);
  asset={src,thumb:src,ancho:item.ancho,alto:item.alto,transparente:null};
 }else asset=originals(r)[item.original];
 return {...asset,key:item.key,nombre:item.nombre||"Imagen",uso:item.uso||"",archivo:item.archivo,format:item.archivo.split(".").pop().toUpperCase()};
}
function assets(r){return media(r).items.map(item=>describe(r,item)).filter(a=>a.src)}
function selected(r,role){
 const m=media(r),item=m.items.find(x=>x.key===m[role]);
 return item?describe(r,item):null;
}
function filename(name,type){
 const stem=(name||"Imagen").replace(/\.(png|jpe?g|webp|gif)$/i,"").replace(/[\/\\:*?"<>|\x00-\x1f]/g,"-").trim().slice(0,150);
 return (stem||"Imagen")+"."+type.toLowerCase();
}
async function inspect(file){
 const ext=formats[file.type];
 if(!own(formats,file.type)||!ext)fail("Elige una imagen PNG, JPG, WebP o GIF.");
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const prefix=String.fromCharCode(...bytes);
 const valid={jpg:bytes[0]===255&&bytes[1]===216&&bytes[2]===255,png:prefix.startsWith("\x89PNG\r\n\x1a\n"),gif:prefix.startsWith("GIF8"),webp:prefix.startsWith("RIFF")&&prefix.slice(8,12)==="WEBP"};
 if(!valid[ext])fail("El contenido de la imagen no coincide con su formato.");
 const tmp=URL.createObjectURL(file),image=new Image();
 try{image.src=tmp;await image.decode();return {ancho:image.naturalWidth,alto:image.naturalHeight,archivo:filename(file.name,ext)}}
 catch{fail("No se pudo leer la imagen. Prueba con otra.")}
 finally{URL.revokeObjectURL(tmp)}
}
function dataURL(blob){
 return new Promise((resolve,reject)=>{
  const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=()=>reject(fr.error);fr.readAsDataURL(blob);
 });
}
function pack(){
 if(readonly)fail(notice);
 const {files,changeId,...other}=state,document=clone(other);
 document.upserts=Object.fromEntries([...activeList(state),...activeList(state,true)].map(r=>{
  const data=clone(r);delete data.activos;delete data.visual;delete data.imagenes;
  return [r.id,data];
 }));
 document.files={};
 return {data:{format:"UYC",date:new Date().toISOString(),document},files:{...files}};
}
async function backup(){
 const {data,files}=pack(),{document}=data;
 for(const [key,file] of Object.entries(files))document.files[key]=await dataURL(file);
 return new Blob([JSON.stringify(data)],{type:"application/json"});
}
function verify(test){if(!test)fail("El archivo no es un respaldo válido de UYC. No se modificaron tus datos.")}
const simple=x=>x===null||typeof x==="string"||typeof x==="number"||typeof x==="boolean";
const object=x=>x&&typeof x==="object"&&!Array.isArray(x);
const idOK=id=>typeof id==="string"&&/^[a-z0-9][a-z0-9-]*$/.test(id)&&!protectedKey(id);
function validateRecord(r){
 verify(object(r)&&typeof r.nombre==="string"&&r.nombre.trim()&&idOK(r.id));
 for(const [key,value] of Object.entries(r)){
  if(key==="galeria")continue;
  if(["activos","visual","imagenes"].includes(key))fail("Usa una copia creada desde UYC.");
  if(["redes","cuentas","informacion_adicional","secciones","enlaces_extra"].includes(key)){
   verify(Array.isArray(value)&&value.every(o=>object(o)&&Object.entries(o).every(([k,v])=>k==="campos"&&key==="secciones"?Array.isArray(v)&&v.every(c=>object(c)&&Object.values(c).every(simple)):simple(v))));
  }else if(["notas","valores","pendientes","servicios","completados"].includes(key)){
   verify(Array.isArray(value)&&value.every(x=>typeof x==="string"));
  }else if(key==="repositorios"){
   verify(object(value)&&Object.values(value).every(o=>object(o)&&Object.values(o).every(simple)));
  }else if(["contacto","web","identidad","soporte","aplicacion","seguridad"].includes(key)){
   verify(object(value)&&Object.values(value).every(v=>simple(v)||Array.isArray(v)&&v.every(simple)));
   if(key==="aplicacion"&&value.plataformas)verify(Array.isArray(value.plataformas));
  }else verify(simple(value));
 }
}
async function readBackup(file,attachments){
 let parsed;
 try{parsed=JSON.parse(await file.text(),(k,v)=>{verify(!protectedKey(k));return v})}
 catch{fail("Elige un archivo JSON exportado desde UYC.")}
 verify(parsed?.format==="UYC"&&parsed.document?.version===2);
 const s=parsed.document;
 delete s.changeId;
 verify(object(s.upserts)&&object(s.files)&&object(s.settings)&&Object.values(s.settings).every(simple));
 for(const list of [s.order,s.deleted,s.purged])verify(Array.isArray(list)&&list.every(idOK));
 if(attachments){
  verify(Object.keys(s.files).length===0);
  for(const [key,blob] of Object.entries(attachments)){
   verify(/^[\da-f-]{36}$/.test(key)&&blob instanceof Blob);
   await inspect(blob);
  }
 }
 for(const [key,file] of Object.entries(s.files)){
  verify(/^[\da-f-]{36}$/.test(key)&&typeof file==="string");
  const header=/^data:(image\/(?:png|jpeg|webp|gif));base64,/.exec(file);
  verify(header);
  const bytes=Uint8Array.from(atob(file.slice(header[0].length)),c=>c.charCodeAt(0));
  const blob=new Blob([bytes],{type:header[1]});
  await inspect(blob);s.files[key]=blob;
 }
 if(attachments)s.files=attachments;
 if(s.settings.emblem)verify(own(s.files,s.settings.emblem));
 for(const [id,r] of Object.entries(s.upserts)){
  verify(r?.id===id&&idOK(id));validateRecord(r);
  const original=base.find(x=>x.id===id);
  for(const k of ["activos","visual","imagenes"])if(original?.[k])r[k]=clone(original[k]);
  const m=r.galeria;
  if(!m)continue;
  verify(object(m)&&Array.isArray(m.items)&&typeof m.logo==="string"&&typeof m.portada==="string");
  const keys=new Set();
  for(const item of m.items){
   verify(object(item)&&Object.values(item).every(simple)&&idOK(item.key)&&!keys.has(item.key)&&typeof item.nombre==="string"&&typeof item.archivo==="string");
   keys.add(item.key);
   if(item.file){
    verify(own(s.files,item.file));
    const blob=s.files[item.file],dim=await inspect(blob);
    item.ancho=dim.ancho;item.alto=dim.alto;item.archivo=filename(item.archivo,formats[blob.type]);
   }else{
    verify(original&&Number.isInteger(item.original)&&originals(original)[item.original]);
    item.archivo=filename(item.archivo,"png");
   }
  }
  verify((!m.logo||keys.has(m.logo))&&(!m.portada||keys.has(m.portada)));
 }
 return upgradeDirectory({version:2,orgVersion:s.orgVersion,revision:0,upserts:s.upserts,deleted:s.deleted,purged:s.purged,settings:s.settings,order:s.order,files:s.files});
}
window.UYC_STORE={
 init,refresh,signal,changes,pack,backup,readBackup,restore:(s,rev)=>commit(s,rev),save,modify,settings,
 pull:(s,rev)=>commit(s,rev,true),
 get stamp(){return state.changeId||(state.revision||Object.keys(state.upserts).length||state.deleted.length?"legacy-"+state.revision:"initial")},
 get readonly(){return readonly},
 get preferences(){return {...state.settings}},get revision(){return state.revision},get notice(){return notice},
 records:()=>activeList(state),trash:()=>activeList(state,true),
 selected,assets,media,describe,filename,inspect,objectURL,clone,rand,protectedKey
};
})();
