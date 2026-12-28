/* UYC · Edición manual de fichas. Los registros originales y la caja fuerte se mantienen separados. */
(function(){
"use strict";
const KEY="uyc:records:manual:v1",copy=x=>JSON.parse(JSON.stringify(x)),base=Array.isArray(window.UYC_RECORDS)?window.UYC_RECORDS:[];
const empty=()=>({version:1,upserts:{},deleted:[]});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function read(){
 try{const raw=localStorage.getItem(KEY);if(!raw)return empty();const o=JSON.parse(raw);
 if(o.version!==1||!o.upserts||typeof o.upserts!=="object"||Array.isArray(o.upserts)||!Array.isArray(o.deleted))throw Error();
 return o;
 }catch{throw Error("No se pudo leer el registro local. No se sobrescribirán tus datos.");}
}
function merge(state){
 const result=[],seen=new Set();
 for(const r of base){if(state.deleted.includes(r.id))continue;result.push(copy(own(state.upserts,r.id)?state.upserts[r.id]:r));seen.add(r.id)}
 for(const [id,r] of Object.entries(state.upserts)){if(!seen.has(id)&&!state.deleted.includes(id))result.push(copy(r))}
 return result;
}
function records(){try{return merge(read())}catch{return copy(base)}}
function persist(state){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{throw Error("No se pudo guardar. Revisa el espacio o los permisos de almacenamiento del navegador.")}return merge(state)}
function save(original,draft){
 const state=read();
 if(!draft.nombre?.trim())throw Error("Escribe el nombre de la empresa.");
 if(original){draft.id=original.id;if(state.deleted.includes(draft.id))throw Error("Esta empresa ya fue eliminada en otra pestaña.")}
 else{
  const stem=draft.nombre.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"empresa";
  let id=stem,i=2;while(base.some(r=>r.id===id)||own(state.upserts,id)||state.deleted.includes(id))id=stem+"-"+i++;
  draft.id=id;
 }
 state.upserts[draft.id]=copy(draft);
 return {id:draft.id,records:persist(state)};
}
function remove(id){
 const state=read();
 if(!state.deleted.includes(id))state.deleted.push(id);
 delete state.upserts[id];
 return persist(state);
}
const S="text",L="long",A="list";
const group=fields=>({fields}),rows=fields=>({rows:fields});
const schema={
 nombre:S,nombre_corto:S,tipo:S,categoria:S,estado:S,empresa_matriz:S,razon_social:S,actividad_principal:L,fecha_creacion:S,fecha_lanzamiento:S,eslogan:S,
 descripcion:L,mision:L,vision:L,proposito:L,objetivo:L,valores:A,servicios:A,
 contacto:group({correo:S,correo_estado:S,correo_propuesto:S,usuario:S,usuario_estado:S,telefono:S,whatsapp:S}),
 soporte:group({correo:S,canal:S,enlace:S,atencion:L,telefono:S,whatsapp:S}),
 redes:rows({plataforma:S,nombre:S,usuario:S,correo:S,url:S,estado:S,dos_pasos:S}),
 repositorios:group({sistema:group({nombre:S,url:S,descripcion:L,version:S,actualizacion:S,pagina:S}),presentacion:group({nombre:S,url:S,descripcion:L,version:S,actualizacion:S,pagina:S})}),
 aplicacion:group({estado:S,version:S,compilacion:S,disponibilidad:S,plataformas:A,lanzamiento:S,descarga_url:S,fuente_descarga:S,google_play_estado:S,google_play_url:S}),
 web:group({nombre:S,url:S,original:S,dominio:S,ruta:S,alojamiento:S,protocolo:S,estado:S,propietario:S,repositorio:S,nota_repositorio:L,anterior:S,tipo_proyecto:S,independencia:S,version:S,ultima_actualizacion:S}),
 cuentas:rows({nombre:S,correo:S,usuario:S,estado:S,url:S,notas:L}),
 identidad:group({nombre_oficial:S,nombre_visible:S,nombre_corto:S,usuario:S,correo:S,estado:S,paleta:S,estilo:L,colores:A,estetica:A}),
 seguridad:group({correo_dos_pasos:S,dos_pasos_correo:S,dos_pasos_redes:S,dos_pasos:A}),
 pendientes:A,notas:A,informacion_adicional:rows({nombre:S,valor:L})
};
const sections=[
 ["Identificación empresarial",["nombre","nombre_corto","tipo","categoria","estado","empresa_matriz","razon_social","actividad_principal","fecha_creacion","fecha_lanzamiento","eslogan"]],
 ["Información institucional",["descripcion","mision","vision","proposito","objetivo","valores","servicios"]],
 ["Contacto y soporte",["contacto","soporte"]],
 ["Redes sociales",["redes"]],
 ["Repositorios y página web",["repositorios","web"]],
 ["Aplicación o sistema",["aplicacion"]],
 ["Cuentas e identidad de marca",["cuentas","identidad"]],
 ["Seguridad (solo estados)",["seguridad"]],
 ["Pendientes, notas y otros datos",["pendientes","notas","informacion_adicional"]]
];
const labels={nombre:"Nombre",nombre_corto:"Nombre corto",tipo:"Tipo",categoria:"Categoría",estado:"Estado",empresa_matriz:"Empresa matriz",razon_social:"Razón social",actividad_principal:"Actividad principal",fecha_creacion:"Fecha de creación",fecha_lanzamiento:"Fecha de lanzamiento",eslogan:"Eslogan",descripcion:"Descripción",mision:"Misión",vision:"Visión",proposito:"Propósito",objetivo:"Objetivo general",valores:"Valores institucionales",servicios:"Servicios",contacto:"Contacto principal",soporte:"Soporte",correo:"Correo electrónico",correo_estado:"Estado del correo",correo_propuesto:"Correo propuesto",usuario:"Usuario",usuario_estado:"Estado del usuario",telefono:"Teléfono",whatsapp:"WhatsApp",canal:"Canal",enlace:"Enlace",atencion:"Atención",redes:"Perfiles sociales",plataforma:"Plataforma",url:"URL",dos_pasos:"Verificación en dos pasos",repositorios:"Repositorios",sistema:"Sistema o programa",presentacion:"Presentación",pagina:"Página publicada",actualizacion:"Última actualización",aplicacion:"Aplicación",descarga_url:"URL de descarga",fuente_descarga:"Fuente de descarga",google_play_estado:"Estado de Google Play",google_play_url:"URL de Google Play",web:"Página web",cuentas:"Cuentas de servicios",identidad:"Identidad institucional",seguridad:"Estados de seguridad",correo_dos_pasos:"2FA del correo",dos_pasos_correo:"2FA del correo",dos_pasos_redes:"2FA de redes",pendientes:"Pendientes",notas:"Notas",informacion_adicional:"Información adicional",valor:"Información",nombre_oficial:"Nombre oficial",nombre_visible:"Nombre visible",nombres_no_oficiales:"Nombres no oficiales",ultima_actualizacion:"Última actualización",tipo_proyecto:"Tipo de proyecto",nota_repositorio:"Nota del repositorio"};
const label=k=>labels[k]||k.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
function button(txt,cls,fn){const b=el("button","btn "+cls,txt);b.type="button";b.addEventListener("click",fn);return b}
const infer=v=>Array.isArray(v)?(v.some(x=>x&&typeof x==="object"&&!Array.isArray(x))?rows({}):A):v&&typeof v==="object"?group({}):typeof v==="boolean"?"boolean":typeof v==="number"?"number":typeof v==="string"&&v.length>100?L:S;
function control(key,kind,value,required=false){
 const wrap=el("div","uyc-edit-field"),caption=el("label","form-field",label(key));wrap.append(caption);
 if(kind===A||kind?.rows){
  wrap.classList.add("edit-list");
  const box=el("div","uyc-edit-items"),entries=[];
  const list=Array.isArray(value)?value:[];
  function add(item){
   const row=el("div","uyc-edit-row"),reader=kind===A?control("valor",S,item):objectEditor(kind.rows,item||{});
   const removeBtn=button("Quitar","uyc-danger small",()=>{entries.splice(entries.findIndex(e=>e.row===row),1);row.remove()});
   row.append(reader.node,removeBtn);box.append(row);entries.push({row,reader});
  }
  list.forEach(add);wrap.append(box,button("＋ Añadir elemento","small",()=>add(kind===A?"":{})));
  return {node:wrap,get:()=>entries.map(x=>x.reader.get()).filter(x=>x!==undefined&&(typeof x!=="object"||Object.keys(x).length))};
 }
 if(kind?.fields){
  wrap.classList.add("edit-group");
  const child=objectEditor(kind.fields,value||{});wrap.append(child.node);return {node:wrap,get:child.get};
 }
 const input=el(kind===L?"textarea":kind==="boolean"?"select":"input");
 if(kind==="boolean"){for(const [v,t] of [["","Sin registrar"],["true","Sí"],["false","No"]]){const o=el("option","",t);o.value=v;input.append(o)}}
 else if(kind!==L)input.type=kind==="number"?"number":"text";
 if(kind===L)input.rows=3;
 if(kind===L||/_url$/.test(key)||["razon_social","eslogan","url","pagina"].includes(key))wrap.classList.add("edit-wide");
 if(required)caption.append(el("span","field-required","Obligatorio"));
 input.value=value==null?"":String(value);
 input.required=required;
 input.autocomplete="off";
 if(/(^url$|_url$|^pagina$|^original$|^anterior$)/.test(key))input.inputMode="url";
 caption.append(input);
 return {node:wrap,get:()=>{const v=input.value.trim();return v===""?undefined:kind==="boolean"?v==="true":kind==="number"?Number(v):v}};
}
const secretField=k=>/^(password(s)?|contrase[nñ]a(s)?|clave_(privada|maestra)|token(s)?|api_key|otp)$/i.test(k);
function objectEditor(fields,value){
 const box=el("div","uyc-edit-object"),readers={};
 const all={...fields};for(const [k,v] of Object.entries(value||{}))if(!own(all,k)&&!secretField(k))all[k]=infer(v);
 for(const [k,kind] of Object.entries(all)){
  if(["__proto__","prototype","constructor"].includes(k)||secretField(k))continue;
  const reader=control(k,kind,value?.[k]);readers[k]=reader;box.append(reader.node);
 }
 return {node:box,get:()=>{
  const next={};for(const [k,r] of Object.entries(readers)){const v=r.get();if(v!==undefined&&!(v!==null&&typeof v==="object"&&!Object.keys(v).length))next[k]=v}return next;
 }};
}
function form(original,onSave,onCancel){
 const r=original||{},root=el("div","uyc-editor");
 root.append(el("h2","",original?"Editar "+r.nombre:"Nueva empresa"),el("p","","Los cambios se guardan en este navegador. Evita ingresar contraseñas o códigos."));
 const f=el("form","uyc-edit-form"),readers={};
 for(const [title,keys] of sections){
  const d=el("details","uyc-edit-section");d.open=title==="Identificación empresarial";d.append(el("summary","",title));
  const fields=el("div","uyc-edit-fields");
  for(const key of keys){const reader=control(key,schema[key],r[key],key==="nombre");readers[key]=reader;fields.append(reader.node)}
  d.append(fields);f.append(d);
 }
 const remaining=Object.keys(r).filter(k=>!own(readers,k)&&!["id","activos","visual","imagenes"].includes(k)&&!secretField(k));
 if(remaining.length){
  const d=el("details","uyc-edit-section");d.append(el("summary","","Otros datos existentes"));const fields=el("div","uyc-edit-fields");
  for(const k of remaining){const c=control(k,infer(r[k]),r[k]);readers[k]=c;fields.append(c.node)}d.append(fields);f.append(d);
 }
 const footer=el("div","uyc-edit-footer"),error=el("p","uyc-edit-error");error.setAttribute("role","alert");
 const saveBtn=el("button","btn primary","Guardar cambios");saveBtn.type="submit";
 footer.append(error,button("Cancelar","",onCancel),saveBtn);f.append(footer);root.append(f);
 f.addEventListener("submit",e=>{
  e.preventDefault();error.textContent="";
  try{
   const draft=copy(r);
   for(const [k,c] of Object.entries(readers)){const v=c.get();if(v===undefined||(v!==null&&typeof v==="object"&&!Object.keys(v).length))delete draft[k];else draft[k]=v;}
   const result=save(original,draft);onSave(result);
  }catch(e){error.textContent=e.message||"No se pudo guardar."}
 });
 return root;
}
window.UYC_EDITOR={records,form,remove};
})();
