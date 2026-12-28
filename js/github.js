/* UYC 7.1 · Sincronización de un único directorio privado sobre la rama de datos.
   Solo se recuerda el permiso si el usuario lo pide, cifrado en el dispositivo. */
(function(){
"use strict";
const store=window.UYC_STORE,repo="novaprimegt-coder/UYC",branch="uyc-datos";
const root="https://api.github.com/repos/"+repo,manifest="directorio.uyc",marker="uyc:github:checkpoint:v1";
const devicePermission="uyc:github:encrypted-permission:v1";
const events=new EventTarget(),enc=new TextEncoder(),dec=new TextDecoder();
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const validSHA=s=>typeof s==="string"&&/^[a-f0-9]{40}$/.test(s);
const validID=s=>/^[a-f0-9-]{36}$/.test(s);
const error=msg=>{throw new Error(msg)};
const check=test=>{if(!test)error("La versión de GitHub está incompleta o no es compatible. Se conservaron tus datos locales.")};
const filePath=id=>"imagen-"+id+".uyc";
const authMessage="GitHub rechazó el acceso. Revisa el vencimiento y el permiso de lectura y escritura de Contents en UYC.";
const concurrent="GitHub cambió durante la operación. Vuelve a sincronizar para comparar las versiones.";
let session=null,busy=false,failed="",conflict=null,timeout=null,dirtyDuringSync=false;
let memoryCheckpoint=null;
function checkpoint(){
 try{const c=JSON.parse(localStorage.getItem(marker));return validSHA(c?.head)&&typeof c?.stamp==="string"?c:memoryCheckpoint}
 catch{return memoryCheckpoint}
}
function remember(head,stamp){
 memoryCheckpoint={head,stamp,when:new Date().toISOString()};
 try{localStorage.setItem(marker,JSON.stringify(memoryCheckpoint))}catch{}
}
function pending(){return store.stamp!=="initial"&&store.stamp!==checkpoint()?.stamp}
function state(){
 const last=checkpoint(),dirty=pending();
 const code=conflict?"conflict":busy?"busy":failed?"error":dirty?"pending":session?"synced":last?"locked":"off";
 const text={off:"Conectar GitHub",locked:"Reconectar GitHub",pending:session?"Cambios pendientes":"Pendiente de subir",busy:"Sincronizando…",synced:"Sincronizado",conflict:"Revisar versiones",error:"Revisar conexión"}[code];
 return {code,text,dirty,connected:!!session,busy,failed,last,remembered:!!savedPermission(),conflict:conflict?.info||null};
}
function update(){events.dispatchEvent(new Event("status"))}
function json(v){return enc.encode(JSON.stringify(v))}
function b64(data){
 let s="";
 for(let i=0;i<data.length;i+=16384)s+=String.fromCharCode(...data.subarray(i,i+16384));
 return btoa(s);
}
async function derive(pass,salt){
 const raw=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function seal(key,tag,bytes){
 const iv=random(12),algorithm={name:"AES-GCM",iv,additionalData:enc.encode("UYC/1/"+tag)};
 const body=await crypto.subtle.encrypt(algorithm,key,bytes);
 const out=new Uint8Array(12+body.byteLength);out.set(iv);out.set(new Uint8Array(body),12);
 return out;
}
async function open(key,tag,bytes){
 check(bytes.length>28);
 try{
  return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(0,12),additionalData:enc.encode("UYC/1/"+tag)},key,bytes.subarray(12)));
 }catch{error("No se pudo descifrar la copia. Comprueba la frase de sincronización y la integridad del archivo.")}
}
function savedPermission(){
 try{return localStorage.getItem(devicePermission)}catch{return null}
}
async function rememberPermission(token,phrase){
 const salt=random(16),key=await derive(phrase,salt);
 const box=await seal(key,devicePermission,enc.encode(token));
 localStorage.setItem(devicePermission,b64(salt)+"."+b64(box));
}
async function unlockPermission(phrase){
 try{
  const [salt,box]=savedPermission().split(".").map(v=>Uint8Array.from(atob(v),c=>c.charCodeAt(0)));
  check(salt.length===16);
  return dec.decode(await open(await derive(phrase,salt),devicePermission,box));
 }catch{error("No se pudo desbloquear el permiso local. Revisa tu frase o elimina el permiso guardado e introduce el token otra vez.")}
}
function forget(){
 if(busy)return;
 try{localStorage.removeItem(devicePermission);failed=""}
 catch{failed="El navegador no permitió quitar el permiso local."}
 update();
}
async function api(token,path,method="GET",body,raw=false){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000);
 const headers={Authorization:"Bearer "+token,Accept:raw?"application/vnd.github.raw+json":"application/vnd.github+json"};
 if(body)headers["Content-Type"]="application/json";
 try{
  const r=await fetch(root+path,{method,headers,body:body?JSON.stringify(body):undefined,signal:controller.signal,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
  if(r.status===429||r.status===403&&r.headers.get("x-ratelimit-remaining")==="0")error("GitHub ha limitado las solicitudes. Reintenta en unos minutos.");
  if(r.status===401||r.status===403)error(authMessage);
  if(r.status===409||r.status===422&&method==="PATCH")error(concurrent);
  if(r.status===404)error("No se encontró la rama de datos o el permiso no incluye el repositorio UYC.");
  if(!r.ok)error("GitHub no completó la solicitud ("+r.status+"). Los cambios locales se conservan.");
  return raw?new Uint8Array(await r.arrayBuffer()):await r.json();
 }catch(e){
  if(e.name==="AbortError"||e.name==="TypeError")error("No se pudo conectar con GitHub. Los cambios locales se conservan. Revisa tu conexión y reintenta.");
  throw e;
 }finally{clearTimeout(timer)}
}
async function head(token){
 const b=await api(token,"/branches/"+branch);
 const sha=b.commit?.sha,tree=b.commit?.commit?.tree?.sha;
 check(b.name===branch&&validSHA(sha)&&validSHA(tree));return {sha,tree};
}
async function blob(token,sha){check(validSHA(sha));return api(token,"/git/blobs/"+sha,"GET",undefined,true)}
async function upload(token,bytes){
 const result=await api(token,"/git/blobs","POST",{content:b64(bytes),encoding:"base64"});
 check(validSHA(result.sha));return result.sha;
}
async function inspectRemote(token,h,phrase){
 const tree=await api(token,"/git/trees/"+h.tree);
 check(!tree.truncated&&tree.sha===h.tree&&Array.isArray(tree.tree));
 const entries=new Map(tree.tree.map(x=>[x.path,x.sha]));
 const remote={...h,entries,media:{},data:null};
 if(!entries.has(manifest)){
  if(checkpoint()||session||tree.tree.some(x=>x.path.endsWith(".uyc")))error("Falta la copia cifrada que existía en GitHub. Se ha detenido la sincronización para proteger tus datos.");
  return {...remote,salt:random(16)};
 }
 const payload=await blob(token,entries.get(manifest));
 check(dec.decode(payload.slice(0,4))==="UYC1"&&payload.length>48);
 const salt=payload.slice(4,20);
 if(!phrase&&session&&b64(salt)!==b64(session.salt))error("Cambió la clave de sincronización. Desconecta la sesión y vuelve a entrar.");
 const key=phrase?await derive(phrase,salt):session.key;
 const plain=await open(key,manifest,payload.subarray(20));
 const parsed=JSON.parse(dec.decode(plain));
 check(parsed?.data?.format==="UYC"&&parsed.data.document?.version===2&&parsed.media&&typeof parsed.media==="object"&&parsed.data.document.upserts);
 for(const [id,m] of Object.entries(parsed.media)){
  check(validID(id)&&validSHA(m.sha)&&entries.get(filePath(id))===m.sha&&/^image\/(?:jpeg|png|webp|gif)$/.test(m.type));
 }
 return {...remote,salt,key,media:parsed.media,data:parsed.data};
}
async function push(remote){
 const {key,token,salt}=session;
 if(await store.refresh()){
  store.changes.dispatchEvent(new Event("pulled"));
  error("Otra pestaña guardó nuevos cambios. Revisa la ficha y sincroniza otra vez.");
 }
 const stamp=store.stamp,{data,files}=store.pack();
 const media={},tree=[],entry=(path,sha)=>tree.push({path,mode:"100644",type:"blob",sha});
 // Solo se escriben imágenes nuevas o modificadas. El resto reutiliza sus objetos cifrados.
 for(const [id,file] of Object.entries(files)){
  check(validID(id));
  if(file.size>50*1024*1024)error("Hay una imagen de más de 50 MB. Reduce su tamaño antes de sincronizar.");
  const bytes=await file.arrayBuffer(),digest=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)));
  const old=remote.media[id];
  if(old?.digest===digest&&old.type===file.type){media[id]=old;continue}
  const sha=await upload(token,await seal(key,id,bytes));
  entry(filePath(id),sha);media[id]={sha,type:file.type,digest};
 }
 for(const id of Object.keys(remote.media))if(!media[id])entry(filePath(id),null);
 const body=await seal(key,manifest,json({data,media})),payload=new Uint8Array(20+body.length);
 payload.set(enc.encode("UYC1"));payload.set(salt,4);payload.set(body,20);
 entry(manifest,await upload(token,payload));
 const t=await api(token,"/git/trees","POST",{base_tree:remote.tree,tree});check(validSHA(t.sha));
 const commit=await api(token,"/git/commits","POST",{message:"UYC · Actualizar directorio cifrado",tree:t.sha,parents:[remote.sha]});
 check(validSHA(commit.sha));
 // Una actualización simultánea impedirá el avance de la rama. Nunca se fuerza la escritura.
 const ref=await api(token,"/git/refs/heads/"+branch,"PATCH",{sha:commit.sha,force:false});
 check(ref.object?.sha===commit.sha);
 session.remote={sha:commit.sha,tree:t.sha,media,data};
 remember(commit.sha,stamp);
}
async function pull(remote,revision){
 const files={};
 for(const [id,item] of Object.entries(remote.media)){
  const bytes=await open(session.key,id,await blob(session.token,item.sha));
  files[id]=new Blob([bytes],{type:item.type});
 }
 const local=await store.readBackup(new Blob([json(remote.data)]),files);
 if(document.querySelector(".uyc-editor"))error("Termina de editar y vuelve a sincronizar para aplicar los datos de GitHub.");
 await store.pull(local,revision);
 remember(remote.sha,store.stamp);session.remote=remote;
}
function queue(delay=550){
 clearTimeout(timeout);
 if(session&&!conflict)timeout=setTimeout(()=>sync(),delay);
}
async function run(fn){
 if(busy)return;
 clearTimeout(timeout);busy=true;dirtyDuringSync=false;failed="";update();
 try{
  if(store.readonly)error("No se pudo abrir el archivo local. La sincronización está bloqueada para evitar pérdida de datos.");
  if(!isSecureContext||!crypto.subtle)error("Abre UYC mediante HTTPS en un navegador compatible con cifrado.");
  if(!navigator.onLine)error("Sin conexión. Tus cambios se mantienen en el dispositivo.");
  await fn();
 }catch(e){
  failed=e.message||"No se pudo sincronizar.";
  if(failed===authMessage){session=null;conflict=null}
 }finally{
  busy=false;update();
  if(dirtyDuringSync&&!failed&&pending())queue();
 }
}
async function reconcile(remote,revision){
 if(!remote.data){await push(remote);return}
 session.remote=remote;
 const mark=checkpoint();
 if(remote.sha===mark?.head&&!(store.stamp==="initial"&&mark.stamp!=="initial")){
  if(pending())await push(remote);
  return;
 }
 if(!pending()){await pull(remote,revision);return}
 const doc=remote.data.document;
 conflict={remote,stamp:store.stamp,info:{count:Object.keys(doc.upserts).filter(k=>!doc.deleted.includes(k)).length,date:remote.data.date,local:store.records().length}};
}
async function connect(token,phrase,savePermission=false){
 if(session||busy)return;
 await run(async()=>{
  if(window.top!==window.self)error("Abre UYC en una pestaña propia antes de conectar GitHub.");
  if(!token&&savedPermission())token=await unlockPermission(phrase);
  if(!/^github_pat_[a-zA-Z0-9_]+$/.test(token))error("Usa un token específico de GitHub para UYC (fine-grained).");
  if(phrase.trim().length<16||phrase===token)error("Usa una frase de cifrado distinta al token y de al menos 16 caracteres.");
  const revision=store.revision,h=await head(token);
  const remote=await inspectRemote(token,h,phrase);
  const key=remote.key||await derive(phrase,remote.salt);
  session={token,key,salt:remote.salt,remote};
  try{await reconcile(remote,revision)}catch(e){session=null;throw e}
  if(savePermission){
   try{await rememberPermission(token,phrase)}
   catch{failed="Conexión activa. El navegador no permitió recordar el permiso en este dispositivo."}
  }
 });
}
async function sync(){
 if(!session||busy||conflict)return;
 await run(async()=>{
  const revision=store.revision,h=await head(session.token);
  const remote=h.sha===session.remote.sha?session.remote:await inspectRemote(session.token,h);
  await reconcile(remote,revision);
 });
}
async function resolve(which){
 if(!session||!conflict||busy||!["device","github"].includes(which))return;
 await run(async()=>{
  const {remote,stamp}=conflict,revision=store.revision,h=await head(session.token);
  if(h.sha!==remote.sha||stamp!==store.stamp){
   conflict=null;error("Una versión ha cambiado. Sincroniza otra vez antes de elegir.");
  }
  if(which==="device")await push(remote);
  else await pull(remote,revision);
  conflict=null;
 });
}
function disconnect(){
 if(busy)return;
 clearTimeout(timeout);session=null;conflict=null;failed="";update();
}
store.changes.addEventListener("saved",()=>{
 update();if(busy)dirtyDuringSync=true;else queue();
});
function recheck(){
 if(!session||busy||conflict||document.hidden||document.querySelector(".uyc-editor"))return;
 queue(300);
}
window.addEventListener("online",recheck);
document.addEventListener("visibilitychange",recheck);
window.addEventListener("storage",e=>{
 if(e.key===marker||e.key===devicePermission)update();
 if(e.key===store.signal&&session&&!busy&&!conflict)queue(950);
});
setInterval(()=>{if(session&&!failed)recheck()},120000);
window.UYC_GITHUB={events,state,connect,sync,resolve,disconnect,forget};
})();
