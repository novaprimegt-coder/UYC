/* UYC 7.1 · Formularios por secciones y gestión de imágenes. */
(function(){
"use strict";
const store=window.UYC_STORE,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const S="text",L="long",A="list";
const group=fields=>({fields}),rows=fields=>({rows:fields});
const schema={
 nombre:S,nombre_corto:S,estructura_empresarial:"structure",direccion_general:S,modelo_administracion:L,codigo:S,tipo:S,categoria:S,estado:S,empresa_matriz:S,razon_social:S,actividad_principal:L,fecha_creacion:S,fecha_lanzamiento:S,eslogan:S,
 descripcion:L,mision:L,vision:L,proposito:L,objetivo:L,valores:A,servicios:A,
 contacto:group({correo:S,correo_estado:S,correo_propuesto:S,usuario:S,usuario_estado:S,telefono:S,whatsapp:S}),
 soporte:group({correo:S,canal:S,enlace:S,atencion:L,telefono:S,whatsapp:S}),
 redes:rows({plataforma:S,nombre:S,usuario:S,correo:S,url:S,estado:S,dos_pasos:S}),
 repositorios:group({sistema:group({nombre:S,url:S,descripcion:L,version:S,actualizacion:S,pagina:S}),presentacion:group({nombre:S,url:S,descripcion:L,version:S,actualizacion:S,pagina:S})}),
 aplicacion:group({estado:S,version:S,compilacion:S,disponibilidad:S,plataformas:A,lanzamiento:S,descarga_url:S,fuente_descarga:S,google_play_estado:S,google_play_url:S}),
 web:group({nombre:S,url:S,original:S,dominio:S,ruta:S,alojamiento:S,protocolo:S,estado:S,propietario:S,repositorio:S,nota_repositorio:L,anterior:S,tipo_proyecto:S,independencia:S,version:S,ultima_actualizacion:S}),
 cuentas:rows({nombre:S,correo:S,usuario:S,estado:S,url:S,notas:L}),
 identidad:group({nombre_oficial:S,nombres_no_oficiales:A,nombre_visible:S,nombre_corto:S,usuario:S,correo:S,estado:S,paleta:S,estilo:L,colores:A,estetica:A,fuente:S,observacion:L}),
 seguridad:group({contrasenas_en_sitio:"boolean",separacion:L,politica:L,correo_dos_pasos:S,dos_pasos_correo:S,dos_pasos_redes:S,dos_pasos:A}),
 pendientes:A,completados:A,notas:A,informacion_adicional:rows({nombre:S,valor:L}),
 secciones:rows({titulo:S,campos:rows({nombre:S,valor:L})}),enlaces_extra:rows({nombre:S,url:S,descripcion:L})
};
const sections=[
 ["general","Datos generales",["nombre","nombre_corto","estructura_empresarial","direccion_general","estado","codigo","tipo","categoria","empresa_matriz","modelo_administracion","razon_social","actividad_principal","fecha_creacion","fecha_lanzamiento","eslogan"]],
 ["media","Logos y portada",[]],
 ["institution","Misión y servicios",["descripcion","mision","vision","proposito","objetivo","valores","servicios"]],
 ["contact","Contacto y soporte",["contacto","soporte"]],
 ["social","Redes sociales",["redes"]],
 ["links","Web y repositorios",["web","repositorios","enlaces_extra"]],
 ["app","Aplicación o sistema",["aplicacion"]],
 ["brand","Cuentas e identidad",["cuentas","identidad"]],
 ["security","Seguridad",["seguridad"]],
 ["agenda","Agenda y notas",["pendientes","completados","notas"]],
 ["custom","Campos propios",["informacion_adicional","secciones"]]
];
const labels={estructura_empresarial:"Estructura empresarial",direccion_general:"Dirección general",modelo_administracion:"Modelo de administración",codigo:"Código de empresa",completados:"Completados",titulo:"Título del apartado",secciones:"Apartados personalizados",campos:"Campos del apartado",enlaces_extra:"Otros enlaces",contrasenas_en_sitio:"Contraseñas en el sitio",separacion:"Separación de cuentas",politica:"Política",observacion:"Observación",estetica:"Estética",version:"Versión",compilacion:"Compilación",dominio:"Dominio",nombre:"Nombre",nombre_corto:"Nombre corto",tipo:"Tipo",categoria:"Categoría",estado:"Estado",empresa_matriz:"Empresa matriz",razon_social:"Razón social",actividad_principal:"Actividad principal",fecha_creacion:"Fecha de creación",fecha_lanzamiento:"Fecha de lanzamiento",eslogan:"Eslogan",descripcion:"Descripción",mision:"Misión",vision:"Visión",proposito:"Propósito",objetivo:"Objetivo general",valores:"Valores institucionales",servicios:"Servicios",contacto:"Contacto principal",soporte:"Soporte",correo:"Correo electrónico",correo_estado:"Estado del correo",correo_propuesto:"Correo propuesto",usuario:"Usuario",usuario_estado:"Estado del usuario",telefono:"Teléfono",whatsapp:"WhatsApp",canal:"Canal",enlace:"Enlace",atencion:"Atención",redes:"Perfiles sociales",plataforma:"Plataforma",url:"URL",dos_pasos:"Verificación en dos pasos",repositorios:"Repositorios",sistema:"Sistema o programa",presentacion:"Presentación",pagina:"Página publicada",actualizacion:"Última actualización",aplicacion:"Aplicación",descarga_url:"URL de descarga",fuente_descarga:"Fuente de descarga",google_play_estado:"Estado de Google Play",google_play_url:"URL de Google Play",web:"Página web",cuentas:"Cuentas de servicios",identidad:"Identidad institucional",seguridad:"Estados de seguridad",correo_dos_pasos:"2FA del correo",dos_pasos_correo:"2FA del correo",dos_pasos_redes:"2FA de redes",pendientes:"Pendientes",notas:"Notas",informacion_adicional:"Información adicional",valor:"Información",nombre_oficial:"Nombre oficial",nombre_visible:"Nombre visible",nombres_no_oficiales:"Nombres no oficiales",ultima_actualizacion:"Última actualización",tipo_proyecto:"Tipo de proyecto",nota_repositorio:"Nota del repositorio"};
const label=k=>labels[k]||k.replace(/_/g," ").replace(/^./,c=>c.toUpperCase());
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
function button(txt,cls,fn){const b=el("button","btn "+cls,txt);b.type="button";b.addEventListener("click",fn);return b}
const infer=v=>Array.isArray(v)?(v.some(x=>x&&typeof x==="object"&&!Array.isArray(x))?rows({}):A):v&&typeof v==="object"?group({}):typeof v==="boolean"?"boolean":typeof v==="number"?"number":typeof v==="string"&&v.length>100?L:S;

const actions={redes:"red social",notas:"nota",valores:"valor",servicios:"servicio",cuentas:"cuenta",enlaces_extra:"enlace",pendientes:"pendiente",completados:"tarea completada",secciones:"apartado",campos:"campo",informacion_adicional:"dato"};
const secretField=store.protectedKey;
function mark(node){node.dispatchEvent(new Event("input",{bubbles:true}))}
function setFocus(node){node.querySelector("input:not([type=file]),textarea,select")?.focus()}
function control(key,kind,value,required=false){
 if(kind==="structure"){
  const box=el("fieldset","uyc-edit-field edit-wide structure-field"),options=el("div","structure-options");
  box.dataset.field=key;
  box.append(el("legend","",label(key)),options);
  for(const [title,detail] of [["Empresa independiente","Administrar como una sola empresa"],["Sociedad anónima (proyecto)","Planificar la creación de una S.A."]]){
   const card=el("label","structure-choice"),radio=el("input"),text=el("span");
   radio.type="radio";radio.name=key;radio.value=title;radio.checked=value===title;
   text.append(el("strong","",title),el("small","",detail));card.append(radio,text);options.append(card);
  }
  box.append(el("p","structure-help","Esta elección solo organiza la ficha en UYC. No constituye legalmente una sociedad."));
  return {node:box,get:()=>box.querySelector("input:checked")?.value};
 }
 const composite=kind===A||kind?.rows||kind?.fields;
 const wrap=el("div","uyc-edit-field"),caption=el(composite?"div":"label","form-field",label(key));
 wrap.dataset.field=key;wrap.append(caption);
 if(kind===A||kind?.rows){
  wrap.classList.add("edit-list");
  const box=el("div","uyc-edit-items"),entries=[];
  function renumber(){
   entries.forEach(({row,up,down},i)=>{
    row.querySelector(".entry-index").textContent=String(i+1).padStart(2,"0");
    up.disabled=i===0;down.disabled=i===entries.length-1;
   });
  }
  function move(row,delta){
   const i=entries.findIndex(e=>e.row===row),to=i+delta;if(!entries[to])return;
   const [entry]=entries.splice(i,1);entries.splice(to,0,entry);
   if(delta<0)box.insertBefore(row,entries[i].row);else box.insertBefore(entries[i].row,row);
   mark(box);renumber();row.scrollIntoView({block:"nearest"});
  }
  function add(item){
   const row=el("div","uyc-edit-row"+(kind===A?" simple-entry":"")),reader=kind===A?control("valor",key==="notas"||key==="pendientes"||key==="completados"||String(item||"").length>70?L:S,item):objectEditor(kind.rows,item||{});
   const tools=el("div","entry-tools"),up=button("↑","small",()=>move(row,-1)),down=button("↓","small",()=>move(row,1));
   up.setAttribute("aria-label","Subir elemento");down.setAttribute("aria-label","Bajar elemento");
   const removeBtn=button("Quitar","uyc-danger small",()=>{entries.splice(entries.findIndex(e=>e.row===row),1);row.remove();mark(wrap);renumber()});
   tools.append(el("span","entry-index"),up,down,removeBtn);row.append(tools,reader.node);box.append(row);
   entries.push({row,reader,up,down});return row;
  }
  function insert(){const row=add(kind===A?"":{});renumber();mark(wrap);setFocus(row);row.scrollIntoView({block:"nearest"})}
  (Array.isArray(value)?value:[]).forEach(add);renumber();
  const plus=button("+ Añadir "+(actions[key]||"elemento"),"small add-entry",insert);
  wrap.append(plus,box);
  return {node:wrap,get:()=>entries.map(x=>x.reader.get()).filter(x=>x!==undefined&&(typeof x!=="object"||Object.keys(x).length))};
 }
 if(kind?.fields){
  wrap.classList.add("edit-group");
  const child=objectEditor(kind.fields,value||{});wrap.append(child.node);return {node:wrap,get:child.get};
 }
 const input=el(kind===L?"textarea":kind==="boolean"?"select":"input");
 if(kind==="boolean"){for(const [v,t] of [["","Sin registrar"],["true","Sí"],["false","No"]]){const o=el("option","",t);o.value=v;input.append(o)}}
 else if(kind!==L){input.type=kind==="number"?"number":"text";if(kind==="number")input.step="any"}
 if(kind===L)input.rows=key==="valor"?2:3;
 if(kind===L||/_url$/.test(key)||["razon_social","eslogan","url","pagina"].includes(key))wrap.classList.add("edit-wide");
 if(required)caption.append(el("span","field-required","Obligatorio"));
 input.value=value==null?"":String(value);input.required=required;input.autocomplete="off";
 if(/(^url$|_url$|^pagina$|^original$|^anterior$)/.test(key)){input.inputMode="url";input.placeholder="https://"}
 if(key==="correo")input.inputMode="email";
 caption.append(input);
 return {node:wrap,get:()=>{const v=input.value.trim();return v===""?undefined:kind==="boolean"?v==="true":kind==="number"?Number(v):v}};
}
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

function imagePicker(multiple=false){
 const input=el("input");input.type="file";input.hidden=true;input.multiple=multiple;
 input.accept="image/png,image/jpeg,image/webp,image/gif";return input;
}
function galleryEditor(r,root){
 const catalog=store.media({...r,galeria:null}),gallery=store.media(r),items=gallery.items,files={},temp=new Map(),box=el("div","album");
 const add=imagePicker(true),replace=imagePicker(),preview=el("div","album-preview"),list=el("div","album-grid");
 const message=el("p","album-note"),selectFiles=button("＋ Añadir imágenes","primary",()=>add.click());
 const top=el("div","album-head");top.append(selectFiles,el("small","","PNG, JPG, WebP o GIF"));
 const reset=button("Recuperar originales","small",()=>{
  const existing=new Set(items.map(x=>x.original));
  const missing=catalog.items.filter(x=>!existing.has(x.original));
  active=items.length;
  for(const item of missing){
   const restored={...item,key:store.rand()};
   items.push(restored);
   for(const role of ["logo","portada"])if(!gallery[role]&&item.key===catalog[role])gallery[role]=restored.key;
  }
  change();draw();
 });
 top.append(reset);
 box.append(top,add,replace,message,list,preview);
 let active=0,touched=false;
 function change(){touched=true;mark(box)}
 function describe(item){return store.describe(r,item,temp.get(item.file))}
 function draw(){
  list.replaceChildren();preview.replaceChildren();
  reset.hidden=catalog.items.every(a=>items.some(item=>item.original===a.original));
  if(!items.length){
   preview.append(el("p","album-empty","Elige imágenes de tu dispositivo. Puedes usar una misma imagen como logo y portada."));return;
  }
  items.forEach((item,i)=>{
   const b=button("","album-item"+(i===active?" is-chosen":""),()=>{active=i;draw()});
   b.setAttribute("aria-label","Seleccionar "+(item.nombre||"imagen "+(i+1)));
   const img=el("img");img.src=describe(item).thumb;img.alt="";b.append(img);
   const roles=[gallery.logo===item.key?"Logo":"",gallery.portada===item.key?"Portada":""].filter(Boolean);
   if(roles.length)b.append(el("span","album-role",roles.join(" + ")));
   list.append(b);
  });
  const item=items[active],asset=describe(item),meta=el("div","album-meta"),picture=el("div","album-picture");
  const img=el("img");img.src=asset.thumb;img.alt=item.nombre;picture.append(img);
  const sides=el("div","album-sides"),roles=el("div","album-roles");
  for(const [key,title] of [["logo","Logo de empresa"],["portada","Portada"]]){
   const label=el("label"),check=el("input");check.type="checkbox";check.checked=gallery[key]===item.key;
   check.addEventListener("change",()=>{gallery[key]=check.checked?item.key:"";change();draw()});
   label.append(check,title);roles.append(label);
  }
  function move(delta){const to=active+delta;if(!items[to])return;items.splice(to,0,items.splice(active,1)[0]);active=to;change();draw()}
  const buttons=el("div","album-buttons"),prev=button("←","small",()=>move(-1)),next=button("→","small",()=>move(1));
  prev.disabled=active===0;next.disabled=active===items.length-1;prev.setAttribute("aria-label","Mover antes");next.setAttribute("aria-label","Mover después");
  buttons.append(prev,next,button("Reemplazar","small",()=>replace.click()),button("Quitar","small uyc-danger",()=>{
   items.splice(active,1);for(const key of ["portada","logo"])if(gallery[key]===item.key)gallery[key]="";
   active=Math.max(0,Math.min(active,items.length-1));change();draw();
  }));
  const dimension=el("small","",asset.ancho+" × "+asset.alto+" px · "+asset.format);
  meta.append(dimension,roles,buttons);sides.append(picture,meta);preview.append(sides);
  const fields=el("div","uyc-edit-fields");
  for(const [k,title] of [["nombre","Nombre de la imagen"],["archivo","Nombre de descarga"],["uso","Descripción y uso"]]){
   const label=el("label","form-field",title),input=el(k==="uso"?"textarea":"input");
   if(k==="uso"){input.rows=3;label.classList.add("edit-wide")}
   input.value=item[k]||"";input.addEventListener("input",()=>{touched=true;item[k]=k==="archivo"?store.filename(input.value,asset.format):input.value});
   label.append(input);fields.append(label);
  }
  preview.append(fields);
 }
 async function load(input,isReplacement){
  const chosen=Array.from(input.files);input.value="";if(!chosen.length||root.busy)return;
  root.busy=true;message.textContent="Preparando imágenes…";list.inert=preview.inert=top.inert=true;
  try{
   const loaded=[];
   for(const file of chosen){const info=await store.inspect(file);loaded.push({file,info})}
   for(const {file,info} of loaded){
    const id=store.rand();files[id]=file;temp.set(id,URL.createObjectURL(file));
    if(isReplacement){
     const item=items[active];delete item.original;Object.assign(item,info,{file:id});
    }else{
     const key=store.rand();
     items.push({...info,file:id,key,nombre:file.name.replace(/\.[^.]*$/,""),uso:""});
     if(items.length===1){gallery.logo=key;gallery.portada=key}
    }
   }
   if(!isReplacement)active=items.length-loaded.length;
   message.textContent="";change();draw();
  }catch(e){message.textContent=e.message}
  finally{root.busy=false;list.inert=preview.inert=top.inert=false}
 }
 add.onchange=()=>load(add,false);replace.onchange=()=>load(replace,true);
 draw();
 return {node:box,files,get:()=>touched?gallery:r.galeria,dispose:()=>temp.forEach(url=>URL.revokeObjectURL(url))};
}
function editorFrame(title){
 const root=el("div","uyc-editor"),form=el("form","uyc-edit-form"),footer=el("div","uyc-edit-footer");
 const error=el("p","uyc-edit-error"),saveBtn=el("button","btn primary","Guardar cambios");
 error.setAttribute("role","alert");saveBtn.type="submit";
 root.append(el("h2","",title),form);form.addEventListener("input",e=>{if(!e.target.matches(".section-picker,[type=file]"))root.dirty=true});
 function finish(cancel,save){
  footer.append(error,button("Cancelar","",()=>cancel()),saveBtn);form.append(footer);
  form.addEventListener("submit",async e=>{
   e.preventDefault();if(root.busy)return;
   error.textContent="";root.busy=saveBtn.disabled=true;
   try{await save()}catch(err){error.textContent=err.message||"No se pudo guardar."}
   finally{root.busy=saveBtn.disabled=false}
  });
 }
 return {root,form,finish,error};
}
function form(original,onSave,onCancel,{section="general",target="",index=-1}={}){
 const rev=store.revision,r=original||{},readers={},all=[...sections],reserved=new Set(["id","activos","visual","imagenes","galeria"]);
 const remaining=Object.keys(r).filter(k=>!own(schema,k)&&!reserved.has(k)&&!secretField(k));
 if(remaining.length)all.push(["more","Otros datos",remaining]);
 const {root,form:f,finish,error}=editorFrame(original?"Editar "+r.nombre:"Nueva empresa");
 const shell=el("div","edit-shell"),sidebar=el("nav","edit-index"),select=el("select","section-picker"),panels=el("div","edit-panes");
 sidebar.setAttribute("aria-label","Secciones del editor");select.setAttribute("aria-label","Sección a editar");
 const sectionsById=new Map(),gallery=galleryEditor(r,root);root.dispose=gallery.dispose;
 function show(id){
  if(!sectionsById.has(id))id="general";
  for(const [key,{b,pane}] of sectionsById){pane.hidden=key!==id;b.setAttribute("aria-current",id===key?"true":"false")}
  select.value=id;panels.scrollTop=0;sidebar.querySelector('[aria-current="true"]')?.scrollIntoView({block:"nearest"});
 }
 for(const [id,title,keys] of all){
  const opt=el("option","",title);opt.value=id;select.append(opt);
  const b=button(title,"edit-nav",()=>show(id));sidebar.append(b);
  const pane=el("section","edit-pane");pane.dataset.section=id;pane.hidden=true;
  pane.append(el("h3","",title));
  if(id==="general")pane.append(el("p","edit-hint","Solo el nombre es obligatorio."));
  if(id==="security")pane.append(el("p","edit-hint","Registra solo estados de seguridad. Guarda las contraseñas por separado en Claves."));
  if(id==="custom")pane.append(el("p","edit-hint","Añade un dato suelto o agrupa varios campos bajo un título propio."));
  if(id==="media")pane.append(gallery.node);
  const fields=el("div","uyc-edit-fields");
  for(const key of keys){
   const reader=control(key,schema[key]||infer(r[key]),!original&&key==="estructura_empresarial"?"Empresa independiente":r[key],key==="nombre");readers[key]=reader;
   if(key==="codigo")reader.node.querySelector("input").placeholder=r.id||"Automático";
   reader.node.addEventListener("input",()=>reader.dirty=true);
   reader.node.addEventListener("change",()=>reader.dirty=true);
   fields.append(reader.node);
  }
  if(keys.length)pane.append(fields);panels.append(pane);sectionsById.set(id,{pane,b});
 }
 select.onchange=()=>show(select.value);shell.append(sidebar,select,panels);f.append(shell);
 f.addEventListener("invalid",e=>{const pane=e.target.closest(".edit-pane");if(pane)show(pane.dataset.section)},true);
 show(section);
 root.focusStart=()=>{
  const pane=panels.querySelector(".edit-pane:not([hidden])"),field=target&&pane.querySelector('[data-field="'+target+'"]');
  if(field){
   const row=field.querySelector(".uyc-edit-items")?.children[index];
   const chosen=row||field;chosen.scrollIntoView({block:"start"});chosen.classList.add("jump-target");
  }
  if(section==="general"&&!target&&window.innerWidth>740)setFocus(pane);
  else select.offsetParent?select.focus({preventScroll:true}):sidebar.querySelector('[aria-current="true"]')?.focus({preventScroll:true});
 };
 finish(onCancel,async()=>{
  const draft=store.clone(r);
  for(const [k,c] of Object.entries(readers)){
   if(original&&!c.dirty)continue;
   const v=c.get();
   if(v===undefined||(v!==null&&typeof v==="object"&&!Object.keys(v).length))delete draft[k];else draft[k]=v;
  }
  if(!draft.nombre?.trim()){show("general");setFocus(readers.nombre.node);throw Error("Escribe el nombre de la empresa.")}
  if(gallery.get())draft.galeria=gallery.get();
  const result=await store.save(original,draft,gallery.files,rev);root.dirty=false;onSave(result);
 });
 return root;
}

const palettes={violeta:"Violeta",azul:"Azul",verde:"Esmeralda",rosa:"Frambuesa",naranja:"Terracota"};
const tabNames={ficha:"Ficha",imagenes:"Logos",redes:"Redes",enlaces:"Enlaces",agenda:"Agenda",claves:"Claves"};
function preferences(onSave,onCancel){
 const rev=store.revision,config=store.preferences,files={},fields={};
 const {root,form:f,finish}=editorFrame("Personalizar página");
 const body=el("div","options-body"),grid=el("div","uyc-edit-fields");
 const picker=imagePicker(),image=el("div","emblem-preview"),bar=el("div","emblem-bar");
 let emblem=config.emblem||"",temp="";
 function preview(url){
  image.replaceChildren();if(url){const img=el("img");img.src=url;img.alt="Logo del archivo";image.append(img)}else image.textContent="UYC";
 }
 function add(k,title,placeholder,choices){
  const label=el("label","form-field",title),input=el(choices?"select":"input");
  if(choices){for(const [v,t] of Object.entries(choices)){const opt=el("option","",t);opt.value=v;input.append(opt)}input.value=config[k]||Object.keys(choices)[0]}
  else{input.value=config[k]||"";input.placeholder=placeholder;input.maxLength=k==="name"?28:60}
  label.append(input);fields[k]=input;grid.append(label);
 }
 preview(store.objectURL(emblem));root.dispose=()=>{if(temp)URL.revokeObjectURL(temp)};
 picker.onchange=async()=>{
  const file=picker.files[0];if(!file)return;
  root.busy=true;
  try{await store.inspect(file);root.dispose();emblem=store.rand();files[emblem]=file;temp=URL.createObjectURL(file);preview(temp);mark(bar)}
  catch(e){alert(e.message)}finally{root.busy=false;picker.value=""}
 };
 bar.append(image,picker,button("Cambiar logo","small",()=>picker.click()),button("Usar original","small",()=>{emblem="";preview("");mark(bar)}));
 body.append(el("h3","","Identidad del directorio"),bar,grid);
 add("name","Nombre","UYC");add("subtitle","Subtítulo","Archivo empresarial");add("title","Título principal","Mis empresas");add("eyebrow","Encabezado","Directorio");
 add("theme","Apariencia","",{light:"Clara",dark:"Oscura",auto:"Según el dispositivo"});add("palette","Color principal","",palettes);
 add("view","Vista del directorio","",{grid:"Tarjetas",list:"Lista"});add("fit","Ajuste de portadas","",{cover:"Llenar el espacio",contain:"Imagen completa"});
 grid.append(el("h3","edit-wide","Nombres de las pestañas"));
 for(const [key,title] of Object.entries(tabNames))add("tab_"+key,title,title);
 body.append(el("p","edit-hint","Deja un nombre en blanco para recuperar el título original."));
 f.append(body);
 finish(onCancel,async()=>{
  const prefs={emblem};
  for(const [k,field] of Object.entries(fields))prefs[k]=field.value.trim();
  const result=await store.settings(prefs,files,rev);root.dirty=false;onSave(result);
 });
 return root;
}
window.UYC_EDITOR={form,preferences,label,tabNames,palettes};
})();
