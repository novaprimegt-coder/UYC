/* UYC 7.1.0 · Directorio visual y fichas adaptables. */
(function(){
"use strict";
const store=window.UYC_STORE,editor=window.UYC_EDITOR,cloud=window.UYC_GITHUB;
let records=[],prefs={},page="home",arranging=false,ready=false;
const darkQuery=window.matchMedia("(prefers-color-scheme:dark)");
const $=(q,context=document)=>context.querySelector(q);
const esc=s=>String(s===null||s===undefined?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function validUrl(s){
 if(typeof s!=="string"||!/^(https?:\/\/|www\.)/i.test(s))return null;
 try{const u=new URL(/^www\./i.test(s)?"https://"+s:s);if(!u.username&&!u.password&&["https:","http:"].includes(u.protocol))return u.href}catch{}
 return null;
}
const exists=v=>!(v===null||v===undefined||String(v).trim()==="");
const missingText=v=>!exists(v)||/^(PENDIENTE|NO APLICA|PROPONER)$/i.test(String(v));
const clipboardSupported=()=>!!navigator.clipboard?.writeText;
const quickDrafts=new Map();
let selectedId=null,tab="ficha",filter="",imageIndex=0;
let vaultValues=null,revealed=new Set(),toastTimer,working=false;
const homeButton=$("#brandHome"),directoryButton=$("#goDirectory"),search=$("#search"),mount=$("#app"),menuToggle=$("#menuToggle"),menuClose=$("#menuClose"),menu=$("#siteMenu"),menuBackdrop=$("#menuBackdrop"),menuLinks=$("#menuLinks"),mobileDock=$("#mobileDock");
const sectionTitles={agenda:"Agenda",ficha:"Ficha empresarial",imagenes:"Identidad visual",redes:"Redes y contacto",enlaces:"Repositorios y enlaces",claves:"Claves protegidas"};
function current(){return records.find(r=>r.id===selectedId)||null}
function textBlock(v){return esc(v||"PENDIENTE").replace(/\n/g,"<br>")}
// Iconos locales, sin fuentes ni dependencias externas.
const glyphs={
 globe:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a15 15 0 0 1 0 19 15 15 0 0 1 0-19Z"/>',
 cloud:'<path d="M6 17a5 5 0 0 1-.5-9.97 7 7 0 0 1 13.32 2.06A4 4 0 0 1 19 17h-1"/><path d="M12 21V11m-4 4 4-4 4 4"/>',
 agenda:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
 palette:'<path d="M20 15a3 3 0 0 0 2-3 10 10 0 1 0-10 10 2 2 0 0 0 2-3c-1-3 1-4 3-4z"/><circle cx="7" cy="12" r=".8"/><circle cx="10" cy="7" r=".8"/><circle cx="16" cy="8" r=".8"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3"/>',
 order:'<path d="M7 4v16M3 8l4-4 4 4m6 12V4m-4 12 4 4 4-4"/>',
 backup:'<path d="M3 7h18v13H3zM3 7l3-4h12l3 4M9 11h6M12 15v6m-3-3 3 3 3-3"/>',
 restore:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l3 2"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
 device:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M9 21h6m-3-3v3m-4-10 3 3 5-6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 moon:'<path d="M20.8 14.8A9.2 9.2 0 0 1 9.2 3.2a9.2 9.2 0 1 0 11.6 11.6Z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 headset:'<path d="M3 14v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-5"/><rect x="3" y="11" width="4" height="7" rx="1.5"/><rect x="17" y="11" width="4" height="7" rx="1.5"/>',
 facebook:'<path fill="currentColor" stroke="none" d="M14 22v-9h3l.5-3.5H14v-2c0-1.1.5-1.8 1.8-1.8H18V2.4c-1-.2-2-.3-3.1-.3-3.3 0-5.1 2-5.1 5.2v2.2H6.5V13h3.3v9Z"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.6" cy="6.6" r=".5"/>',
 tiktok:'<path fill="currentColor" stroke="none" d="M14 2h3a5.6 5.6 0 0 0 5 5.4v3.4A9.4 9.4 0 0 1 17 9v6.2A6.8 6.8 0 1 1 9 8.5V12a3.4 3.4 0 1 0 4.5 3.2V2Z"/>',
 clapper:'<path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm0 0L2 6l18-4 1 4Z M6 5l3 3m3-4 3 3"/>',
 directory:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 company:'<path d="M3 21h18M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17m0-12h4a1 1 0 0 1 1 1v11M8.5 7h3M8.5 11h3M9 21v-5h2v5"/>',
 ficha:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6m-6 4h3"/>',
 imagenes:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m21 14-4-4a1.5 1.5 0 0 0-2 0L5 20"/>',
 redes:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
 enlaces:'<path d="m10 13 4-4m-1-3 2-2a4 4 0 1 1 5.7 5.7l-3 3a4 4 0 0 1-5.7 0M11 18l-2 2a4 4 0 1 1-5.7-5.7l3-3a4 4 0 0 1 5.7 0"/>',
 claves:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 external:'<path d="M5 19 19 5M6 5h13v13"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 edit:'<path d="m15 5 4 4m-10 10-6 2 2-6L17 3a3 3 0 0 1 4 4Z"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 at:'<circle cx="12" cy="12" r="4"/><path d="M16 8v6c0 4 6 3 6-2a10 10 0 1 0-5 8.7"/>',
 tag:'<path d="M4 3h7l10 10a1.5 1.5 0 0 1 0 2l-6 6a1.5 1.5 0 0 1-2 0L3 11V4Z"/><circle cx="8" cy="8" r="1"/>',
 mission:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
 eye:'<path d="M1.5 12Q12-4 22.5 12Q12 28 1.5 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>'
};
function icon(name){return glyphs[name]?'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+glyphs[name]+'</svg>':""}
const actionIcons={github:"cloud",sync:"cloud",backup:"backup",personalize:"palette",export:"download",import:"upload",manage:"imagenes",order:"order","company-new":"plus","company-edit":"edit","company-delete":"trash","vault-start":"claves","vault-edit":"edit","vault-lock":"claves","vault-delete":"trash"};
function btn(label,action,style=""){return '<button class="btn '+style+'" type="button" data-action="'+esc(action)+'"'+(action==="company-delete"?' title="'+esc(label)+'"':'')+'>'+icon(actionIcons[action])+'<span>'+esc(label)+'</span></button>'}
function external(label,link,style=""){
 const url=validUrl(link);
 return url?'<a class="btn '+style+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+icon("external")+'</a>':'<span class="under">Enlace pendiente de confirmar</span>';
}
function copyBtn(text,label="Copiar",style=""){
 if(!exists(text)||missingText(text))return "";
 return '<button class="btn small copy-button '+style+'" type="button" data-copy="'+esc(text)+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+icon("copy")+'</button>';
}
function status(s){
 const live=/^(activ[ao]|lanzad[ao] oficialmente)$/i.test((s||"").toString().trim());
 return '<span class="status'+(live?' live':'')+'">'+esc(s||"Pendiente")+'</span>';
}
function heading(t,description="",suffix=""){return '<div class="section-heading"><div><h2>'+esc(t)+'</h2>'+(description?'<p>'+esc(description)+'</p>':"")+'</div>'+(suffix?'<span>'+esc(suffix)+'</span>':"")+'</div>'}
function field(label,value,canCopy=false){
 const raw=exists(value)?String(value):"Pendiente de registrar";
 const isLong=/^https?:\/\//i.test(raw)||raw.length>57;
 const classes="data-row"+(isLong&&canCopy?" data-row--long":"");
 return '<div class="'+classes+'"><div class="data-meta"><span class="data-label">'+esc(label)+'</span><span class="data-value '+(!exists(value)?'missing':'')+'">'+esc(raw)+'</span></div>'+(canCopy?copyBtn(value):"")+'</div>';
}
function card(title,body,copyValue=null,symbol=""){
 return '<section class="surface pad"><div class="card-heading"><h3>'+icon(symbol)+esc(title)+'</h3>'+(copyValue===null?"":copyBtn(copyValue))+'</div>'+body+'</section>';
}

function iconBtn(label,symbol,attrs,style=""){
 return '<button type="button" class="icon-button '+style+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+attrs+'>'+icon(symbol)+'</button>';
}
function editBtn(section,label="Editar",target="",index=-1){
 return '<button type="button" class="section-edit" data-edit="'+section+'" data-target="'+target+'" data-index="'+index+'">'+icon("edit")+esc(label)+'</button>';
}
function head(title,section,label,target){
 return '<div class="section-heading"><h2>'+esc(title)+'</h2>'+editBtn(section,label,target)+'</div>';
}
function labelFor(key){return String(prefs["tab_"+key]||editor.tabNames[key])}
function initials(r){return esc((r.nombre||"?").trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join("").toUpperCase())}
const allAssets=r=>r?store.assets(r):[];
function thumbImg(r,source,alt){
 const asset=allAssets(r).find(a=>a.src===source);
 return '<img src="'+esc(asset?.thumb||source)+'" data-original-src="'+esc(source)+'" decoding="async" loading="lazy" draggable="false" alt="'+esc(alt)+'">';
}
function logo(r){
 const a=store.selected(r,"logo");
 return '<span class="company-mark">'+(a?thumbImg(r,a.src,"Logo de "+r.nombre):initials(r))+'</span>';
}
function dimension(a){return a.ancho&&a.alto?a.ancho+" × "+a.alto+" px":"Original sin dimensiones registradas"}
function officialAsset(src){return !!(current()&&allAssets(current()).some(a=>a.src===src))}
const covers=new Map([
 ["assets/taskflow/image1.png","assets/taskflow/optimized/portada.webp"],
 ["assets/novavisiongt/arte-hero.png","assets/novavisiongt/optimized/portada.webp"]
]);

function cover(r,index){
 const art=store.selected(r,"portada");
 if(!art)return '<span class="cover-monogram" data-brand="'+esc(r.id)+'" aria-hidden="true">'+initials(r)+'</span>';
 const preview=esc(art.thumb||art.src),source=esc(covers.get(art.src)||art.src);
 const loading=index<2?'loading="eager"':'loading="lazy"';
 return '<img class="cover-thumb" '+loading+' alt="" src="'+preview+'">'
 +(preview===source?'':'<img class="cover-full" '+loading+' fetchpriority="low" decoding="async" alt="" src="'+source+'">');
}
function jump(r,key,symbol,count,single,plural){
 return '<button type="button" data-open-tab="'+esc(r.id)+':'+key+'" aria-label="Ver '+plural+' de '+esc(r.nombre)+'">'+icon(symbol)+count+' '+(count===1?single:plural)+'</button>';
}
function directoryItem(r,index){
 const id=esc(r.id),name=esc(r.nombre);
 const website=validUrl(r.web?.url)||validUrl(r.repositorios?.presentacion?.pagina);
 const site=website?'<a class="company-site" href="'+esc(website)+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir página de '+name+' en otra pestaña" title="Abrir página de '+name+'">'+icon("globe")+'<span>Sitio web</span></a>':"";
 const controls=arranging?'<div class="move-controls"><button type="button" data-order="up" data-id="'+id+'" aria-label="Mover antes '+name+'" '+(index===0?'disabled':'')+'>↑</button><button type="button" data-order="down" data-id="'+id+'" aria-label="Mover después '+name+'" '+(index===records.length-1?'disabled':'')+'>↓</button></div>':
 iconBtn("Editar "+r.nombre,"edit",'data-edit="general" data-id="'+id+'"',"quick-edit");
 return '<article class="company-row"><div class="cover-frame">'
 +'<button class="company-cover" data-open="'+id+'" type="button" aria-label="Abrir ficha de '+name+'">'+cover(r,index)+'</button>'+controls+'</div>'
 +'<div class="card-content"><div class="company-row-copy"><div class="company-row-title"><h2>'+name+'</h2>'+(r.estado?status(r.estado):'')+'</div>'
 +'<p>'+esc(r.actividad_principal||r.categoria||r.tipo||"Empresa")+'</p></div>'
 +'<div class="company-row-actions"><div class="company-row-metrics">'
 +jump(r,"imagenes","imagenes",allAssets(r).length,"logo","logos")+jump(r,"redes","redes",(r.redes||[]).length,"red","redes")+site+'</div>'
 +'<button class="open-company" data-open="'+id+'" type="button">Abrir empresa'+icon("arrow")+'</button></div></div></article>';
}
function matchesCompany(r,query){
 if(!query)return true;
 const details=[r.nombre,r.nombre_corto,r.codigo,r.tipo,r.categoria,r.estado,r.descripcion,r.empresa_matriz,r.direccion_general,r.estructura_empresarial,r.actividad_principal,r.contacto?.usuario,r.contacto?.correo,r.eslogan,r.web?.url,
  ...(r.redes||[]).flatMap(n=>[n.plataforma,n.usuario]),...(r.pendientes||[]),...(r.servicios||[])];
 const normalized=norm(details.join(" "));
 return query.split(/\s+/).every(word=>normalized.includes(word));
}
function overview(list){
 const pending=list.filter(r=>pendingCount(r));
 if(!pending.length||arranging)return "";
 const count=pending.reduce((n,r)=>n+pendingCount(r),0);
 return '<section class="up-next"><div class="next-heading"><h2>Pendientes <span>'+count+'</span></h2><button data-page="agenda" type="button">Ver agenda'+icon("arrow")+'</button></div>'
 +'<div class="next-list">'+pending.slice(0,4).map(r=>{
  const id=esc(r.id),n=pendingCount(r);
  return '<article class="next-company"><button type="button" class="next-title" data-open-tab="'+id+':agenda">'+logo(r)+'<strong>'+esc(r.nombre)+'</strong><span>'+n+(n===1?' pendiente':' pendientes')+'</span></button>'
   +taskLine(r,r.pendientes[0],0,false)+'</article>';
 }).join("")+'</div></section>';
}
function directory(){
 const query=norm(filter.trim()),list=records.filter(r=>matchesCompany(r,query));
 const director=list.length&&list.every(r=>r.direccion_general===list[0].direccion_general)?list[0].direccion_general:null;
 const mode=prefs.view==="list"?"list":"grid";
 const buttons='<div class="view-toolbar">'+(records.length>1&&!filter?btn(arranging?"Listo":"Ordenar","order","small "+(arranging?"primary":"")):"")
 +'<div class="view-switch">'+["grid","list"].map(x=>iconBtn(x==="grid"?"Ver tarjetas":"Ver lista",x==="grid"?"directory":"list",'data-view="'+x+'" aria-pressed="'+(mode===x)+'"')).join("")+'</div></div>';
 return '<section class="directory-view"><header class="directory-header"><div><span class="eyebrow">'+icon("directory")+esc(prefs.eyebrow||"Directorio")+'</span>'
 +'<h1>'+esc(prefs.title||"Mis empresas")+' <span class="directory-counter">'+list.length+'</span></h1></div>'+buttons+'</header>'
 +(director?'<div class="directory-director">Dirección general <strong>'+esc(director)+'</strong></div>':'')
 +'<div id="directoryList">'+(list.length?'<div class="company-list '+(mode==="list"?"list-mode":"")+'">'+list.map(directoryItem).join("")+'</div>':
 '<div class="empty">'+icon(filter?"search":"company")+'<strong>'+(filter?'No se encontraron empresas':'Aún no hay empresas')+'</strong>'+(filter?'Prueba con otro nombre o categoría.':btn("Nueva empresa","company-new","primary"))+'</div>')+'</div>'
 +overview(list)+'</section>';
}
function companyHeading(r){
 const image=store.selected(r,"portada");
 return '<section class="company-header"><div class="company-banner">'
 +(image?'<div class="profile-art" aria-hidden="true">'+cover(r,0)+'</div>':'')
 +'<div class="company-banner-main">'+logo(r)+'<div class="company-identity"><div class="company-title"><h1>'+esc(r.nombre)+'</h1>'+(r.estado?status(r.estado):'')+'</div>'
 +'<p>'+esc(r.actividad_principal||r.tipo||r.categoria||"Empresa")+'</p>'
 +(r.estructura_empresarial?'<p class="parent-affiliation">'+icon("company")+esc(r.estructura_empresarial)+'</p>':"")
 +(r.direccion_general?'<p class="company-director">Dirección general · '+esc(r.direccion_general)+'</p>':"")
 +(r.empresa_matriz?'<p class="parent-affiliation">'+icon("company")+esc(r.empresa_matriz)+'</p>':"")+'</div></div>'
 +'<div class="uyc-company-actions">'+btn("Editar información","company-edit","primary")+btn("Eliminar empresa","company-delete","uyc-danger")+'</div></div>'
 +'<nav class="company-shortcuts" aria-label="Información de '+esc(r.nombre)+'">'
 +Object.keys(editor.tabNames).map(key=>'<button type="button" data-tab="'+key+'" class="shortcut '+(tab===key?"active":"")+'" aria-current="'+(tab===key?"page":"false")+'">'+icon(key)+'<span>'+esc(labelFor(key))+'</span></button>').join("")
 +'</nav></section>';
}
function readable(value){
 if(typeof value==="boolean")return value?"Sí":"No";
 return Array.isArray(value)?value.join(" · "):value;
}
function rows(o,hidden=[]){
 return Object.entries(o||{}).filter(([k,v])=>!store.protectedKey(k)&&!hidden.includes(k)&&exists(readable(v))).map(([k,v])=>{
  const raw=readable(v),url=validUrl(raw);
  return field(editor.label(k),raw,true)+(url?'<a class="row-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Abrir enlace '+icon("external")+'</a>':"");
 }).join("");
}
function customRows(list){
 return (list||[]).map(o=>field(o.nombre||"Dato",o.valor,true)+(validUrl(o.valor)?external("Abrir",o.valor,"small"):"")).join("");
}
function more(label,description,body){
 return '<details class="detail-group"><summary><span><strong>'+esc(label)+'</strong><small>'+esc(description)+'</small></span><span class="detail-toggle"><span class="detail-expand" aria-hidden="true"></span></span></summary><div class="detail-group-body"><div class="grid-two">'+body+'</div></div></details>';
}
function contactTile(symbol,label,value){
 return '<div class="info-rail-item"><span>'+icon(symbol)+esc(label)+'</span><strong>'+(!exists(value)||/^pendiente$/i.test(String(value))?'<span class="unconfirmed">'+esc(value||"Pendiente")+'</span>':esc(value))+'</strong>'+copyBtn(value,"Copiar "+label.toLowerCase())+'</div>';
}

function profile(r){
 const business={...r,codigo:r.codigo||r.id};
 const excluded=["id","activos","visual","imagenes","galeria","mision","vision","valores","servicios","descripcion","proposito","objetivo","contacto","soporte","repositorios","web","aplicacion","cuentas","identidad","seguridad","redes","pendientes","completados","notas","informacion_adicional","secciones","enlaces_extra"];
 const paragraphs=["descripcion","proposito","objetivo"].filter(k=>r[k]).map(k=>card(editor.label(k),'<div class="copy-text">'+textBlock(r[k])+'</div>',r[k])).join("");
 const services=(r.servicios||[]).map(v=>'<li>'+esc(v)+'</li>').join("");
 const values=(r.valores||[]).map(x=>'<span class="tag">'+esc(x)+'</span>').join("");
 const mission=["mision","vision"].map((k,i)=>card(editor.label(k),'<div class="copy-text">'+(r[k]?textBlock(r[k]):"Pendiente de registrar")+'</div>'+editBtn("institution","Editar "+editor.label(k).toLowerCase(),k),r[k],i?"eye":"mission")).join("");
 return '<div class="profile-page">'+head("Información esencial","general","Editar datos")
 +'<div class="info-rail">'+contactTile("mail","Correo oficial",r.contacto?.correo)
 +contactTile("at","Usuario principal",r.contacto?.usuario)
 +contactTile("tag","Categoría empresarial",r.categoria||r.tipo)+'</div>'
 +'<div class="grid-two feature-cards">'+mission+'</div>'
 +more("Información complementaria","Datos empresariales, objetivos, servicios y valores",
 card("Datos empresariales",rows(business,excluded)+editBtn("general"))+paragraphs
 +card("Valores institucionales",'<div class="taglist">'+values+'</div>'+editBtn("institution","Editar valores","valores"))
 +card("Servicios",'<ul class="services">'+services+'</ul>'+editBtn("institution","Editar servicios","servicios"))
 +(r.aplicacion?card("Aplicación",rows(r.aplicacion)+editBtn("app")):""))
 +more("Identidad de marca","Nombres, estilo y colores",card("Identidad",rows(r.identidad)+editBtn("brand","Editar identidad","identidad")))
 +head("Campos propios","custom","Añadir o editar")
 +'<div class="grid-two">'+(r.informacion_adicional?.length?card("Información adicional",customRows(r.informacion_adicional)):"")
 +(r.secciones||[]).map((section,i)=>card(section.titulo||"Apartado",customRows(section.campos)+editBtn("custom","Editar apartado","secciones",i))).join("")+'</div>'
 +(!r.secciones?.length&&!r.informacion_adicional?.length?'<p class="hint">Puedes crear apartados con tus propios títulos y campos.</p>':"")+'</div>';
}
function social(r){
 const items=r.redes||[];
 return head("Redes y contacto","contact","Editar contacto")
 +'<div class="grid-two">'+card("Contacto principal",rows(r.contacto)||"Pendiente",null,"at")
 +card("Soporte y atención",rows(r.soporte)||"Pendiente",null,"headset")+'</div>'
 +head("Perfiles sociales","social","Gestionar redes","redes")
 +(items.length?'<div class="social-grid">'+items.map((a,i)=>{
   const platform=norm(a.plataforma).trim(),name=a.plataforma||a.nombre||"Red social";
   const mark=["facebook","instagram","tiktok","clapper"].includes(platform)?platform:"redes";
   return '<article class="surface social-card"><div class="social-head"><h3><span class="platform '+mark+'">'+icon(mark)+'</span>'+esc(name)+'</h3>'+status(a.estado)+'</div>'
    +'<div class="social-record">'+rows(a,["plataforma","estado","url"])+field("Enlace oficial",a.url,true)
    +'</div><div class="social-actions">'+editBtn("social","Editar","redes",i)+external("Abrir "+name,a.url,"primary")+'</div></article>';
  }).join("")+'</div>':'<div class="empty"><strong>Sin redes registradas</strong>'+editBtn("social","Añadir red social")+'</div>')
 +more("Cuentas de servicios","Correos, usuarios y enlaces", (r.cuentas||[]).map((o,i)=>card(o.nombre||"Cuenta",rows(o,["nombre"])+editBtn("brand","Editar cuenta","cuentas",i))).join("")+editBtn("brand","Gestionar cuentas","cuentas"))
 +more("Estados de seguridad","Verificación en dos pasos y observaciones",card("Seguridad",rows(r.seguridad)+editBtn("security","Editar estados")));
}
function repositories(r){
 const repos=r.repositorios||{},app=r.aplicacion||{};
 return head("Repositorios","links","Editar repositorios","repositorios")
 +'<div class="grid-two">'+["sistema","presentacion"].map(key=>{
  const o=repos[key]||{},title=key==="sistema"?"Sistema o programa":"Página de presentación";
  return card(title,rows(o,["url","pagina"])+(o.url?field("Repositorio GitHub",o.url,true):'<p>Repositorio pendiente</p>')+(o.pagina?field("Página publicada",o.pagina,true):"")
  +'<div class="repo-actions">'+(o.url?external("Abrir repositorio",o.url,"primary"):"")+(o.pagina?external("Ver página",o.pagina):"")+'</div>',null,"enlaces");
 }).join("")+'</div>'
 +head("Sitio web y aplicación","links","Editar web","web")
 +'<div class="grid-two">'+card("Página web",(r.web?.url?external("Abrir sitio",r.web.url,"primary"):"")+rows(r.web),null,"external")+
 card("Aplicación o sistema",(app.descarga_url?external("Descarga oficial",app.descarga_url,"primary"):"")+rows(app)+editBtn("app","Editar aplicación"),null,"download")+'</div>'
 +head("Otros enlaces","links","Gestionar enlaces","enlaces_extra")
 +'<div class="grid-two">'+(r.enlaces_extra||[]).map((o,i)=>card(o.nombre||"Enlace",rows(o,["nombre"])+editBtn("links","Editar","enlaces_extra",i))).join("")+'</div>';
}
const pendingCount=r=>r.pendientes?.length||0;
function taskLine(r,t,i,checked){
 const k=checked?"completados":"pendientes";
 return '<div class="task-line'+(checked?" finished":"")+'"><label><input type="checkbox" data-task="'+k+'" data-id="'+esc(r.id)+'" data-index="'+i+'" '+(checked?"checked":"")+'><span>'+esc(t)+'</span></label>'
 +iconBtn("Editar tarea de "+r.nombre,"edit",'data-edit="agenda" data-target="'+k+'" data-id="'+esc(r.id)+'" data-index="'+i+'"')+'</div>';
}
function tasks(r,global=false){
 const pending=r.pendientes||[],done=r.completados||[],total=pending.length+done.length;
 const entries=(items,checked)=>items.map((t,i)=>taskLine(r,t,i,checked)).join("");
 return '<article class="surface task-board"><div class="task-title">'+(global?'<button data-open-tab="'+esc(r.id)+':agenda">'+logo(r)+esc(r.nombre)+'</button>':'<h3>Tareas</h3>')+
 '<span>'+done.length+' de '+total+' listas</span></div><progress aria-label="Avance de '+esc(r.nombre)+'" value="'+done.length+'" max="'+(total||1)+'"></progress>'
 +entries(pending,false)+entries(done,true)+'<div class="task-bottom"><form class="quick-task" data-id="'+esc(r.id)+'"><input value="'+esc(quickDrafts.get(r.id)||"")+'" aria-label="Nueva tarea para '+esc(r.nombre)+'" placeholder="Añadir una tarea…" required autocomplete="off"><button class="btn primary small" type="submit">'+icon("plus")+'Añadir</button></form></div></article>';
}
function agenda(r){
 return head("Agenda","agenda","Editar agenda")+tasks(r)+head("Notas","agenda","Editar notas","notas")
 +'<div class="surface pad">'+((r.notas||[]).map((note,i)=>'<div class="note">'+textBlock(note)+editBtn("agenda","Editar","notas",i)+'</div>').join("")||'<p>Sin notas.</p>')+'</div>';
}
function workspacePage(){
 const trash=page==="trash",list=trash?store.trash():records;
 return '<div class="workspace-page"><h1>'+ (trash?"Papelera":"Agenda") +'</h1><p class="hint">'+(trash?"Puedes restaurar una empresa con su información e imágenes. La caja fuerte se conserva por separado.":"Marca las tareas completadas o añade nuevas por empresa.")+'</p>'
 +(list.length?'<div class="'+(trash?"bin-list":"grid-two")+'">'+list.map(r=>trash?'<div class="surface bin-line">'+logo(r)+'<strong>'+esc(r.nombre)+'</strong><button class="btn" data-recover="'+esc(r.id)+'">'+icon("restore")+'Restaurar</button>'+iconBtn("Eliminar definitivamente","trash",'data-purge="'+esc(r.id)+'"',"uyc-danger")+'</div>':tasks(r,true)).join("")+'</div>':
 '<div class="empty">'+icon(trash?"trash":"agenda")+'<strong>'+(trash?"Papelera vacía":"Crea una empresa para organizar tus tareas")+'</strong></div>')+'</div>';
}
function identity(r){
 const entries=allAssets(r);
 if(!entries.length)return head("Identidad visual","media","Añadir imágenes")+
 '<div class="empty">'+icon("imagenes")+'<strong>Identidad visual pendiente</strong>Elige un logo y una portada desde tu dispositivo.<br>'+editBtn("media","Gestionar imágenes")+'</div>';
 imageIndex=(imageIndex+entries.length)%entries.length;
 const chosen=entries[imageIndex];
 return head("Identidad visual","media","Gestionar imágenes")
 +'<div class="surface asset-stage"><div class="asset-visual" id="assetVisual">'
 +'<button class="asset-step prev" data-step="-1" aria-label="Imagen anterior" type="button">'+icon("left")+'</button>'
 +'<img src="'+esc(covers.get(chosen.src)||chosen.thumb||chosen.src)+'" data-original-src="'+esc(chosen.src)+'" alt="'+esc(chosen.nombre)+'" decoding="async" fetchpriority="high">'
 +'<div class="asset-error">No se pudo cargar la imagen. '+btn("Reintentar","retry-image","small")+'</div>'
 +'<button class="asset-step next" data-step="1" aria-label="Siguiente imagen" type="button">'+icon("right")+'</button></div>'
 +'<div class="asset-panel"><span class="small-overline">RECURSO '+(imageIndex+1)+' / '+entries.length+'</span><h2>'+esc(chosen.nombre)+'</h2><p>'+esc(chosen.uso||"Imagen oficial de la empresa")+'</p>'
 +'<div class="asset-attributes">'+field("Resolución original",dimension(chosen))+field("Formato",chosen.format+" original")+field("Transparencia",chosen.transparente===true?"Con transparencia":chosen.transparente===false?"Con fondo":"Según el archivo original")+field("Nombre del archivo",chosen.archivo)+'</div>'
 +'<div class="asset-actions"><a class="btn primary" download="'+esc(chosen.archivo)+'" href="'+esc(chosen.src)+'">'+icon("download")+'Descargar '+esc(chosen.format)+'</a>'
 +'<button type="button" class="btn" data-preview="'+esc(chosen.src)+'">'+icon("expand")+'Ver tamaño original</button>'
 +'<button type="button" class="btn subtle" data-copy-png="'+esc(chosen.src)+'">'+icon("copy")+'Copiar imagen</button></div></div></div>'
 +heading("Todos los recursos oficiales")
 +'<div class="asset-grid">'+entries.map((a,i)=>'<article class="surface asset-card '+(i===imageIndex?"chosen":"")+'"><button class="asset-card-select" type="button" data-image="'+i+'" aria-label="Ver '+esc(a.nombre)+'">'
 +'<span class="asset-card-image">'+thumbImg(r,a.src,a.nombre)+'</span><strong>'+esc(a.nombre)+'</strong><small>'+esc(dimension(a))+'</small></button>'
 +'<div class="btn-row"><button type="button" class="btn" data-image="'+i+'">Ver</button><a class="btn primary" href="'+esc(a.src)+'" download="'+esc(a.archivo)+'">'+icon("download")+esc(a.format)+'</a></div></article>').join("")+'</div>';
}
const vaultKey=()=>current()?"uyc:vault:"+current().id+":v1":null;
function hasVault(){try{return !!localStorage.getItem(vaultKey())}catch{return false}}
const encoder=new TextEncoder(),decoder=new TextDecoder();
function toB64(u){let s="";for(const n of u)s+=String.fromCharCode(n);return btoa(s)}
function fromB64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function deriveKey(master,salt,iterations=220000){
 const secret=await crypto.subtle.importKey("raw",encoder.encode(master),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations,hash:"SHA-256"},secret,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function seal(master,values){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await deriveKey(master,salt);
 const payload=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,encoder.encode(JSON.stringify(values)));
 return {v:1,salt:toB64(salt),iv:toB64(iv),ct:toB64(new Uint8Array(payload))};
}
async function unseal(master){
 const item=JSON.parse(localStorage.getItem(vaultKey()));
 if(!item||item.v!==1)throw Error("Datos cifrados no compatibles");
 const key=await deriveKey(master,fromB64(item.salt));
 const result=await crypto.subtle.decrypt({name:"AES-GCM",iv:fromB64(item.iv)},key,fromB64(item.ct));
 const v=JSON.parse(decoder.decode(result));
 if(!v||typeof v!=="object")throw Error("Datos inválidos");
 return {email:typeof v.email==="string"?v.email:"",redes:typeof v.redes==="string"?v.redes:""};
}
function vault(r){
 const hasCrypto=!!crypto?.subtle;
 const hdr='<div class="vault-hero"><span class="vault-symbol">'+icon("claves")+'</span><div><h2>Claves generales de '+esc(r.nombre)+'</h2><p>Las contraseñas se editan por separado. Los datos se cifran en este navegador y nunca se incluyen en GitHub.</p></div></div>';
 if(!hasCrypto)return heading("Contraseñas protegidas")+hdr+'<p class="notice">Este navegador no permite almacenar contraseñas cifradas. Abre la página mediante HTTPS con un navegador compatible.</p>';
 const intro=heading("Caja fuerte local","");
 if(!vaultValues)return intro+hdr+'<section class="surface pad" style="margin-top:16px"><h3>'+(hasVault()?"Caja fuerte bloqueada":"Caja fuerte sin configurar")+'</h3><p class="under">'+(hasVault()?"Introduce tu clave maestra para consultar las contraseñas guardadas.":"Crea una clave maestra para guardar las contraseñas de forma cifrada únicamente en este dispositivo.")+'</p><div class="btn-row">'+btn(hasVault()?"Desbloquear":"Crear caja fuerte","vault-start","primary")+'</div></section>'
 +'<p class="vault-warning">La clave maestra no se almacena y no existe recuperación automática. Si borras los datos del navegador, también se perderán las contraseñas. Para cuentas importantes, se recomienda un gestor de contraseñas especializado.</p>';
 return intro+hdr+'<div class="grid-two" style="margin-top:18px">'
 +secretRow("Contraseña del correo principal","email")+secretRow("Contraseña general de redes sociales","redes")+'</div>'
 +'<div class="btn-row" style="margin-top:17px">'+btn("Actualizar contraseñas","vault-edit","primary")+btn("Bloquear caja fuerte","vault-lock")+btn("Eliminar claves locales","vault-delete","subtle")+'</div>'
 +'<p class="vault-warning">Estas claves no se sincronizan entre dispositivos ni se publican en el repositorio. Usa contraseñas distintas para servicios independientes cuando sea posible.</p>';
}
function secretRow(label,key){
 const value=vaultValues?.[key]||"",show=revealed.has(key);
 return '<div class="vault-secret"><div><strong>'+esc(label)+'</strong><span class="secret">'+(show?esc(value||"No registrada"):"••••••••••")+'</span></div>'
 +'<div class="btn-row"><button class="btn small" type="button" data-secret-show="'+key+'">'+(show?"Ocultar":"Mostrar")+'</button>'+('<button class="btn small primary" type="button" data-secret-copy="'+key+'">Copiar</button>')+'</div></div>';
}
function vaultForm(isNew=false){
 return '<h2>'+(isNew?"Crear caja fuerte de "+esc(current().nombre):"Desbloquear caja fuerte")+'</h2>'
 +'<p>'+(isNew?"Una clave maestra larga protege los dos campos de contraseña. No se comparte ni se publica.":"Introduce la clave maestra creada en este dispositivo.")+'</p>'
 +'<form id="'+(isNew?"vaultCreate":"vaultUnlock")+'"><label class="form-field">Clave maestra<input type="password" name="master" minlength="12" autocomplete="'+(isNew?"new-password":"current-password")+'" required></label>'
 +(isNew?'<label class="form-field">Repetir clave maestra<input type="password" name="repeat" minlength="12" required autocomplete="new-password"></label><label class="form-field">Contraseña del correo<input type="password" name="email" autocomplete="off"></label><label class="form-field">Contraseña compartida de redes<input type="password" name="redes" autocomplete="off"></label>':"")
 +'<div class="btn-row"><button class="btn primary" type="submit">'+(isNew?"Guardar cifrado":"Desbloquear")+'</button>'+btn("Cancelar","modal-close")+'</div></form>';
}
function editForm(){
 return '<h2>Actualizar claves generales</h2><p>Introduce tu clave maestra para autenticar el cambio. Se actualizarán exclusivamente las contraseñas de esta empresa en este dispositivo.</p>'
 +'<form id="vaultEdit"><label class="form-field">Clave maestra actual<input type="password" name="master" minlength="12" required autocomplete="current-password"></label>'
 +'<label class="form-field">Contraseña del correo<input type="password" name="email" autocomplete="off" value="'+esc(vaultValues?.email||"")+'"></label>'
 +'<label class="form-field">Contraseña general de redes<input type="password" name="redes" autocomplete="off" value="'+esc(vaultValues?.redes||"")+'"></label>'
 +'<div class="btn-row"><button class="btn primary" type="submit">Actualizar cifrado</button>'+btn("Cancelar","modal-close")+'</div></form>';
}

let previousFocus=null;
function showModal(content,wide=false){
 previousFocus=document.activeElement;
 const box=$("#modalBox");box.className="modal"+(wide?" wide":"");
 $("#modalBody").innerHTML=content;
 $("#modalCover").hidden=false;
 $(".app-shell").inert=true;menu.inert=true;mobileDock.inert=true;document.body.style.overflow="hidden";box.scrollTop=0;
 $("#closeModal").focus({preventScroll:true});
}
function hideModal(force=false){
 if($("#modalCover").hidden)return;
 const form=$(".uyc-editor");
 if(force!==true&&form?.busy)return;
 if(force!==true&&form?.dirty&&!confirm("¿Descartar los cambios sin guardar?"))return;
 form?.dispose?.();
 $("#modalCover").hidden=true;$("#modalBody").replaceChildren();$("#modalBox").className="modal";
 $(".app-shell").inert=false;menu.inert=false;mobileDock.inert=false;document.body.style.overflow="";
 previousFocus?.focus({preventScroll:true});
}
function toast(message,undo){
 const el=$("#toast");
 if(!el.hidden&&el.querySelector("button")&&message==="Directorio sincronizado con GitHub")return;
 clearTimeout(toastTimer);el.textContent=message;el.hidden=false;
 const dismiss=()=>{el.hidden=true;el.replaceChildren()};
 if(undo){
  const rev=store.revision,action=document.createElement("button");
  action.type="button";action.textContent="Deshacer";
  action.onclick=async()=>{
   clearTimeout(toastTimer);dismiss();
   if(store.revision!==rev){toast("La información cambió. Revisa la ficha antes de continuar.");return}
   try{await undo(rev);render();toast("Cambio deshecho")}catch(e){toast(e.message)}
  };
  el.append(action);
 }
 toastTimer=setTimeout(dismiss,undo?7000:2700);
}
async function writeText(value){
 try{
  if(clipboardSupported())await navigator.clipboard.writeText(value);
  else{
   const t=document.createElement("textarea");t.value=value;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();
   if(!document.execCommand("copy"))throw Error("clipboard");
   t.remove();
  }
  toast("Copiado al portapapeles");
 }catch{toast("No se pudo copiar en este navegador")}
}

function openEditor(original,options={}){
 closeSiteMenu();
 const creation=!original,fromDirectory=!selectedId;
 let editorNode;
 try{
  editorNode=editor.form(original,result=>{
   records=result.records;hideModal(true);
   if(creation)openCompany(result.id);
   else{
    if(fromDirectory&&page==="home"){filter="";search.value=""}
    if(options.section==="media"&&current()){tab="imagenes";saveRoute(true)}
    render();
   }
   toast(cloud.state().connected?"Guardado en el dispositivo · Pendiente de sincronizar":"Guardado en el dispositivo · Conecta GitHub para subirlo");
  },hideModal,options);
 }catch(e){toast(e.message);return}
 showModal("",true);$("#modalBox").classList.add("uyc-edit-modal");
 $("#modalBody").append(editorNode);editorNode.focusStart();
}
function preferences(){
 closeSiteMenu();showModal("",true);$("#modalBox").classList.add("uyc-edit-modal","preferences-modal");
 $("#modalBody").append(editor.preferences(result=>{
  records=result;hideModal(true);render();toast("Página personalizada");
 },hideModal));
}
const githubPermissionLink="https://github.com/settings/personal-access-tokens/new?name=UYC%20Directorio&target_name=novaprimegt-coder&contents=write";
function cloudDialog(){
 closeSiteMenu();
 if(!$("#modalCover").hidden)hideModal(true);
 showModal('<div id="syncPanel"><h2>Sincronizar con GitHub</h2><p>novaprimegt-coder / UYC · uyc-datos</p>'
 +'<div class="sync-summary" role="status">'+icon("cloud")+'<div><strong id="syncTitle"></strong><p id="syncMessage"></p></div></div>'
 +'<div id="syncControls"></div></div>');
 updateCloudUI();
}
function cloudForm(){
 const s=cloud.state();
 const pass='<label class="form-field">Frase de cifrado para sincronizar<input id="syncPhrase" type="password" required minlength="16" autocomplete="off" placeholder="Al menos 16 caracteres"></label>';
 const repeat=s.last?"":'<label class="form-field">Repetir frase<input type="password" id="syncRepeat" minlength="16" required autocomplete="off"></label>';
 const signIn='<p class="sync-warning" id="syncWarning" role="alert"></p>'
  +'<button type="submit" class="btn primary">'+icon("cloud")+'Conectar y sincronizar</button>';
 if(s.remembered)return '<form id="syncForm" data-remembered="true" autocomplete="off"><p>Desbloquea el permiso cifrado que guardaste en este dispositivo. La sesión terminará al cerrar o recargar la página.</p>'
 +pass+signIn+btn("Olvidar token de este dispositivo","forget-access","subtle")+'</form>';
 return '<form id="syncForm" autocomplete="off">'
 +'<p>UYC cifra tus cambios antes de subirlos. La ficha pública permanece igual. La caja fuerte de contraseñas queda fuera.</p>'
 +'<div class="sync-permission">'+external("Crear token en GitHub",githubPermissionLink,"small")+'<p>En <b>Only select repositories</b>, elige solo <b>UYC</b> y asigna <b>Contents → Read and write</b>.</p></div>'
 +'<label class="form-field">Token de GitHub para UYC<input id="syncAccess" type="password" required autocomplete="off" placeholder="github_pat_…" spellcheck="false" autocapitalize="off"></label>'
 +pass+'<small>Usa la misma frase en todos tus dispositivos. Guárdala en un lugar seguro. Si la pierdes, no podrás descifrar la copia.</small>'
 +repeat+'<label class="remember-access"><input type="checkbox" id="syncRemember"><span>Recordar token cifrado en este dispositivo<small>Solo para dispositivos propios. Al volver, bastará tu frase de cifrado mientras el token sea válido.</small></span></label>'
 +signIn+'<small>La frase nunca se guarda. El token queda fuera del repositorio y de las copias de seguridad.</small></form>';
}
function updateCloudUI(){
 const s=cloud.state(),title=s.text;
 document.documentElement.dataset.sync=s.code;
 document.querySelectorAll("[data-cloud-status]").forEach(el=>el.textContent=title);
 const top=$(".sync-icon");
 if(top){top.title="GitHub · "+title;top.setAttribute("aria-label",top.title)}
 if(!$("#syncPanel"))return;
 const time=iso=>new Date(iso).toLocaleString("es-GT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
 $("#syncTitle").textContent=title;
 const last=s.last?"Última sincronización · "+time(s.last.when):"";
 $("#syncMessage").textContent=s.failed||(s.busy?"Comprobando las versiones del directorio…":s.conflict?"Hay cambios en ambos dispositivos. Elige una versión para todo el directorio.":s.connected?(s.dirty?"Tus cambios aún están en este dispositivo.":last):s.dirty?"Hay cambios locales por subir.":last||"Conecta tu cuenta para guardar los próximos cambios en GitHub.");
 const node=$("#syncControls");
 if(s.conflict){
  node.innerHTML='<div class="sync-conflict"><p>Guarda una copia local antes de elegir. Las versiones no se combinarán.</p>'
   +btn("Descargar copia local","save-conflict","small")
   +'<div class="sync-choice"><strong>Este dispositivo · '+s.conflict.local+' fichas</strong>'+btn("Usar este dispositivo","local-choice")+'</div>'
   +'<div class="sync-choice"><strong>GitHub · '+s.conflict.count+' fichas · '+esc(time(s.conflict.date))+'</strong>'+btn("Usar GitHub","remote-choice")+'</div>'
   +btn("Desconectar","disconnect","subtle")+'</div>';
 }else if(s.connected){
  node.innerHTML='<p>Mientras esta conexión esté abierta, UYC subirá los cambios cifrados automáticamente. La caja fuerte permanece en este dispositivo.</p>'
  +'<div class="btn-row">'+btn("Sincronizar ahora","sync","primary")+btn("Desconectar","disconnect")+'</div>'
  +(s.remembered?btn("Olvidar token de este dispositivo","forget-access","subtle"):"")
  +(s.last?external("Ver última versión sincronizada","https://github.com/novaprimegt-coder/UYC/commit/"+s.last.head,"small"):"");
 }else if(!$("#syncForm")||($("#syncForm").dataset.remembered==="true")!==s.remembered){
  node.innerHTML=cloudForm();
  $("#syncForm").onsubmit=async e=>{
   e.preventDefault();
   const input=$("#syncAccess"),pass=$("#syncPhrase"),repeat=$("#syncRepeat"),notice=$("#syncWarning");
   notice.textContent="";
   if(repeat&&pass.value!==repeat.value){notice.textContent="Las frases no coinciden.";repeat.focus();return}
   const action=cloud.connect(input?.value.trim()||"",pass.value,!!$("#syncRemember")?.checked);
   if(input)input.value="";
   pass.value="";if(repeat)repeat.value="";
   await action;
   $("#syncTitle")?.scrollIntoView({block:"nearest"});
  };
 }
 node.querySelectorAll("button,input").forEach(control=>control.disabled=s.busy);
}
async function downloadConflict(){
 try{
  const url=URL.createObjectURL(await store.backup()),a=document.createElement("a");
  a.href=url;a.download="UYC-antes-de-sincronizar.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch(e){toast(e.message)}
}
let previousSync="";
cloud.events.addEventListener("status",()=>{
 const s=cloud.state();updateCloudUI();
 if(!$("#syncPanel")&&previousSync!==s.code){
  if(s.code==="error")toast("No se pudo sincronizar. Revisa GitHub.");
  if(s.code==="conflict")toast("Hay dos versiones. Abre GitHub en UYC para revisarlas.");
  if(s.code==="synced"&&previousSync==="busy"&&s.last&&Date.now()-Date.parse(s.last.when)<1500)toast("Directorio sincronizado con GitHub");
 }
 previousSync=s.code;
});
store.changes.addEventListener("pulled",()=>{
 records=store.records();vaultValues=null;revealed.clear();
 if(selectedId&&!current())goHome();else render();
});

function backupDialog(){
 closeSiteMenu();
 showModal('<h2>Copias de seguridad</h2><p>Guarda una copia del directorio para llevarla a otro dispositivo.</p>'
 +'<div class="backup-block">'+icon("device")+'<strong>'+records.length+' empresas · '+store.trash().length+' en la papelera</strong><p>Incluye fichas, agenda, imágenes añadidas y preferencias. Los originales de UYC se conservan por referencia. Las claves quedan fuera de la copia.</p></div>'
 +'<p class="backup-info">El archivo contiene información empresarial sin cifrar. Guárdalo en un lugar privado.</p>'
 +'<div class="btn-row">'+btn("Sincronizar con GitHub","github")+btn("Descargar copia","export","primary")+btn("Restaurar copia","import")+'</div><input id="importFile" type="file" hidden accept=".json,application/json"><p id="backupStatus" role="status"></p>');
 const input=$("#importFile"),message=$("#backupStatus");
 input.onchange=async()=>{
  const file=input.files[0],revision=store.revision;
  if(!file)return;
  input.value="";message.textContent="Validando la copia…";
  try{
   const s=await store.readBackup(file);
   if(!message.isConnected)return;
   const count=Object.keys(s.upserts).filter(k=>!s.deleted.includes(k)).length;
   if(!confirm("La copia contiene "+count+" empresas en el directorio. ¿Reemplazar tus fichas, imágenes, papelera y preferencias actuales? Esta acción no cambia las claves. Descarga tu copia actual antes de continuar si necesitas conservarla.")){
    message.textContent="Restauración cancelada.";return;
   }
   records=await store.restore(s,revision);hideModal(true);goHome();toast("Copia restaurada");
  }catch(e){message.textContent=e.message}
 };
}
async function exportBackup(){
 const message=$("#backupStatus");message.textContent="Preparando tu copia…";
 try{
  const blob=await store.backup();
  if(!message.isConnected)return;
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="UYC-"+new Date().toISOString().slice(0,10)+".json";
  a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);message.textContent="Copia preparada. Revisa tus descargas.";
 }catch(e){message.textContent=e.message}
}
let drawerOpen=false;
const desktop=()=>window.matchMedia("(min-width: 1100px)").matches;
function sidebarAction(name,symbol,action,selected=false,count=null){
 return '<button type="button" class="menu-link '+(selected?"selected":"")+'" '+action+'>'+icon(symbol)+'<span>'+esc(name)+'</span>'+(count===null?"":'<small>'+count+'</small>')+'</button>';
}
function updateMenu(){
 const dark=document.documentElement.dataset.theme==="dark",active=current(),total=records.reduce((n,r)=>n+pendingCount(r),0);
 const emblem=store.objectURL(prefs.emblem);
 const brand=(emblem?'<img class="custom-emblem" src="'+esc(emblem)+'" alt="">':'<span class="brand-icon" aria-hidden="true"><i></i></span>')+
 '<span class="brand-text"><strong class="brand-wordmark">'+esc(prefs.name||"UYC")+(prefs.name?"":"<span>.</span>")+'</strong><span class="brand-suffix">'+esc(prefs.subtitle||"Archivo empresarial")+'</span></span>';
 homeButton.innerHTML=$("#sideBrand").innerHTML=brand;
 const nav=sidebarAction("Directorio","directory","data-menu-home",!active&&page==="home",records.length)
 +sidebarAction("Agenda","agenda",'data-page="agenda"',!active&&page==="agenda",total);
 const fullNav=nav+sidebarAction("Papelera","trash",'data-page="trash"',!active&&page==="trash",store.trash().length||null);
 menuLinks.innerHTML='<span class="menu-section-label">Espacio de trabajo</span>'+fullNav
 +(active?'<span class="menu-section-label tab-index">'+esc(active.nombre)+'</span>'+Object.keys(editor.tabNames).map(key=>sidebarAction(labelFor(key),key,'data-menu-tab="'+key+'"',tab===key)).join(""):"")
 +'<div class="menu-section-label">Empresas'+iconBtn("Crear empresa","plus",'data-action="company-new"')+'</div>'
 +records.map(r=>'<button class="menu-link company-jump '+(active?.id===r.id?"selected":"")+'" type="button" data-menu-company="'+esc(r.id)+'">'+logo(r)+'<span>'+esc(r.nombre)+'</span></button>').join("");
 $("#workspaceTools").innerHTML=sidebarAction("Personalizar","palette",'data-action="personalize"')+sidebarAction("Copias de seguridad","backup",'data-action="backup"')
 +'<button type="button" class="storage-note" data-action="github">'+icon("cloud")+'<span>GitHub<small data-cloud-status></small></span>'+icon("arrow")+'</button>';
 $("#headActions").innerHTML=iconBtn("Sincronización con GitHub","cloud",'data-action="github"',"sync-icon")+iconBtn(dark?"Usar tema claro":"Usar tema oscuro",dark?"sun":"moon",'data-theme-toggle')+btn("Nueva empresa","company-new","primary");
 updateCloudUI();
 mobileDock.innerHTML=nav
 +sidebarAction("Personalizar","palette",'data-action="personalize"')+sidebarAction("Copias","backup",'data-action="backup"');
}
function syncNavigation(){
 const fixed=desktop();if(fixed)drawerOpen=false;
 const shown=fixed||drawerOpen;
 menu.hidden=!shown;menuBackdrop.hidden=!drawerOpen;menu.setAttribute("aria-hidden",String(!shown));
 menuToggle.setAttribute("aria-expanded",String(drawerOpen));
 document.body.classList.toggle("menu-open",drawerOpen);
 mobileDock.hidden=fixed;
}
function setMenuOpen(open){
 drawerOpen=open;syncNavigation();
 if(drawerOpen){updateMenu();menuClose.focus()}
 else menuToggle.focus({preventScroll:true});
}
function closeSiteMenu(){if(drawerOpen)setMenuOpen(false)}
function render(){
 prefs=store.preferences;
 const selected=current(),root=document.documentElement;
 document.title=(prefs.name||"UYC")+" · "+(selected?selected.nombre:page==="agenda"?"Agenda":page==="trash"?"Papelera":prefs.title||"Directorio empresarial");
 const dark=prefs.theme==="dark"||(prefs.theme==="auto"&&darkQuery.matches);
 root.dataset.theme=dark?"dark":"light";
 root.dataset.palette=Object.hasOwn(editor.palettes,prefs.palette)?prefs.palette:"violeta";
 root.dataset.fit=prefs.fit==="contain"?"contain":"cover";
 $('meta[name="theme-color"]').content=dark?"#11131f":"#f6f7fc";
 document.body.classList.toggle("is-company",!!selected);
 directoryButton.hidden=!selected;
 updateMenu();syncNavigation();
 const body=selected?companyHeading(selected)+'<div class="content-in">'+({ficha:profile,imagenes:identity,redes:social,enlaces:repositories,agenda,claves:vault}[tab]||profile)(selected)+'</div>':page==="home"?directory():workspacePage();
 mount.innerHTML=(store.notice?'<p class="notice">'+esc(store.notice)+'</p>':"")+body;
}
function saveRoute(replace=false){
 const path=current()?"#empresa/"+current().id+"/"+tab:page==="agenda"?"#agenda":page==="trash"?"#papelera":"";
 if(location.hash===path)return;
 history[replace?"replaceState":"pushState"](null,"",location.pathname+location.search+path);
}
function loadRoute(){
 if(!ready)return;
 if(!$("#modalCover").hidden){
  hideModal();
  if(!$("#modalCover").hidden){saveRoute(true);return}
 }
 const parts=location.hash.slice(1).split("/");
 const r=parts[0]==="empresa"&&records.find(r=>r.id===parts[1]);
 if(r)openCompany(r.id,parts[2],true);
 else goHome(parts[0]==="agenda"?"agenda":parts[0]==="papelera"?"trash":"home",true);
}
function goHome(target="home",replace=false){
 closeSiteMenu();selectedId=null;page=["agenda","trash"].includes(target)?target:"home";tab="ficha";filter=search.value="";arranging=false;imageIndex=0;vaultValues=null;revealed.clear();
 saveRoute(replace);render();window.scrollTo(0,0);
}
function openCompany(id,which="ficha",replace=false){
 if(!records.some(r=>r.id===id))return;
 closeSiteMenu();
 vaultValues=null;revealed.clear();
 selectedId=id;page="home";arranging=false;tab=Object.hasOwn(sectionTitles,which)?which:"ficha";imageIndex=0;filter=search.value="";
 saveRoute(replace);render();window.scrollTo(0,0);
}
function openTab(which){
 if(!Object.hasOwn(sectionTitles,which))return;
 closeSiteMenu();
 if(which!=="claves"){vaultValues=null;revealed.clear()}
 tab=which;saveRoute();render();window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",loadRoute);
document.addEventListener("visibilitychange",()=>{
 if(document.hidden&&vaultValues){vaultValues=null;revealed.clear();if($("#vaultEdit"))hideModal(true);render()}
});
async function submitVault(form){
 if(working)return;working=true;
 const submit=$('[type="submit"]',form);if(submit)submit.disabled=true;
 const type=form.id,values=new FormData(form),master=String(values.get("master")||"");
 try{
  if(master.length<12)throw Error("La clave maestra debe tener al menos 12 caracteres");
  if(type==="vaultCreate"){
   if(hasVault())throw Error("La caja fuerte ya existe");
   if(values.get("repeat")!==master)throw Error("Las claves maestras no coinciden");
   const next={email:String(values.get("email")||""),redes:String(values.get("redes")||"")};
   if(!next.email&&!next.redes)throw Error("Escribe al menos una contraseña para guardar");
   const item=await seal(master,next);localStorage.setItem(vaultKey(),JSON.stringify(item));vaultValues=next;
   toast("Claves cifradas y guardadas");
  }else if(type==="vaultUnlock"){
   vaultValues=await unseal(master);toast("Caja fuerte desbloqueada");
  }else if(type==="vaultEdit"){
   await unseal(master);
   const next={email:String(values.get("email")||""),redes:String(values.get("redes")||"")};
   if(!next.email&&!next.redes)throw Error("Escribe al menos una contraseña");
   const item=await seal(master,next);localStorage.setItem(vaultKey(),JSON.stringify(item));vaultValues=next;
   toast("Contraseñas actualizadas");
  }
  revealed.clear();hideModal();render();
 }catch(error){toast(error.message?.includes("clave")||error.message?.includes("contraseña")||error.message?.includes("caja")||error.message?.includes("Escribe")?error.message:"Clave incorrecta o almacenamiento no disponible")}
 finally{working=false;if(submit?.isConnected)submit.disabled=false}
}

async function copyPng(source){
 if(!officialAsset(source)){toast("Archivo no autorizado");return}
 try{
  const response=await fetch(source);
  if(!response.ok)throw Error();
  let image=await response.blob();
  if(image.type!=="image/png"){
   const pixels=await createImageBitmap(image),canvas=document.createElement("canvas");
   canvas.width=pixels.width;canvas.height=pixels.height;canvas.getContext("2d").drawImage(pixels,0,0);pixels.close();
   image=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  }
  await navigator.clipboard.write([new ClipboardItem({"image/png":image})]);toast("Imagen copiada");
 }catch{toast("No se pudo copiar. Puedes descargar el archivo original.")}
}
async function changeTask(id,key,index,text){
 const r=records.find(r=>r.id===id);if(!r)return;
 if(!text&&(!["pendientes","completados"].includes(key)||!Number.isInteger(index)||!r[key]?.[index]))return;
 const draft=store.clone(r);
 if(text){(draft.pendientes??=[]).push(text)}
 else{
  const [task]=draft[key].splice(index,1);
  (draft[key==="pendientes"?"completados":"pendientes"]??=[]).push(task);
 }
 try{
  records=(await store.save(r,draft)).records;
  if(text&&quickDrafts.get(id)?.trim()===text)quickDrafts.delete(id);
  render();
  toast(text?"Tarea añadida":key==="pendientes"?"Tarea completada":"Tarea reabierta",async rev=>{
   records=(await store.save(r,r,{},rev)).records;
  });
 }
 catch(e){if(!text)render();toast(e.message)}
}
document.addEventListener("input",e=>{
 const task=e.target.closest(".quick-task");
 if(task)quickDrafts.set(task.dataset.id,e.target.value);
});
document.addEventListener("change",e=>{
 const {task,id,index}=e.target.dataset;
 if(task)changeTask(id,task,Number(index));
});
document.addEventListener("submit",e=>{
 if(e.target.matches(".quick-task")){
  e.preventDefault();const text=e.target.querySelector("input").value.trim();
  if(text)changeTask(e.target.dataset.id,null,null,text);
 }
});
document.addEventListener("click",async event=>{
 if(!ready)return;
 const el=event.target,button=el.closest("button");
 const d=button?.dataset;
 if(d){
  const r=d.id?records.find(r=>r.id===d.id):current();
  if(d.page){goHome(d.page);return}
  if(d.edit&&r){openEditor(r,{section:d.edit,target:d.target,index:Number(d.index)});return}
  if(d.view||"themeToggle" in d){
   try{records=await store.settings(d.view?{view:d.view}:{theme:document.documentElement.dataset.theme==="dark"?"light":"dark"});render()}catch(e){toast(e.message)}
   return;
  }
  if(d.order||d.recover||d.purge){
   try{
    if(d.purge&&!confirm("¿Eliminar esta empresa y sus imágenes del directorio? Las claves se conservan aparte y GitHub conserva su historial si ya se sincronizó."))return;
    records=await store.modify(d.id||d.recover||d.purge,d.order||(d.purge?"purge":"restore"));render();
    if(!d.order)toast(d.purge?"Empresa eliminada":"Empresa restaurada");
   }catch(e){toast(e.message)}
   return;
  }
 }
 const menuHome=el.closest("[data-menu-home]");if(menuHome){goHome();return}
 const menuTab=el.closest("[data-menu-tab]");if(menuTab){openTab(menuTab.dataset.menuTab);return}
 const menuCompany=el.closest("[data-menu-company]");if(menuCompany){openCompany(menuCompany.dataset.menuCompany);return}
 const tileTab=el.closest("[data-open-tab]");if(tileTab){const [id,targetTab]=String(tileTab.dataset.openTab||"").split(":");openCompany(id,targetTab);return}
 const download=el.closest("a[download]");
 if(download){
  const path=download.getAttribute("href");
  if(!officialAsset(path)){event.preventDefault();toast("Solo se descargan imágenes oficiales");}
  return;
 }
 const open=el.closest("[data-open]");if(open){openCompany(open.dataset.open);return}
 const switcher=el.closest("[data-tab]");if(switcher){openTab(switcher.dataset.tab);return}
 const copy=el.closest("[data-copy]");if(copy){writeText(copy.dataset.copy);return}
 const image=el.closest("[data-image]");if(image){imageIndex=Number(image.dataset.image);tab="imagenes";render();$("#assetVisual")?.scrollIntoView({behavior:"smooth",block:"center"});return}
 const step=el.closest("[data-step]");if(step){const n=allAssets(current()).length;if(n){imageIndex=(imageIndex+Number(step.dataset.step)+n)%n;render()}return}
 const preview=el.closest("[data-preview]");
 if(preview){
  const source=preview.dataset.preview;
  if(!officialAsset(source))return;
  const a=allAssets(current()).find(x=>x.src===source);
  showModal('<h2>'+esc(a.nombre)+'</h2><p>Visualización del archivo original. La descarga conserva el archivo original.</p><figure><img src="'+esc(a.src)+'" alt="'+esc(a.nombre)+'" draggable="false"></figure><div class="btn-row" style="margin-top:14px"><a href="'+esc(a.src)+'" class="btn primary" download="'+esc(a.archivo)+'">Descargar '+esc(a.format)+'</a></div>',true);
  return;
 }
 const png=el.closest("[data-copy-png]");if(png){copyPng(png.dataset.copyPng);return}
 const secret=el.closest("[data-secret-show]");
 if(secret){
  if(!vaultValues)return;
  const key=secret.dataset.secretShow;
  if(!vaultValues[key]){toast("No hay contraseña guardada");return}
  revealed.has(key)?revealed.delete(key):revealed.add(key);
  render();if(revealed.has(key))setTimeout(()=>{revealed.delete(key);if(tab==="claves"&&current())render()},12000);
  return;
 }
 const secretCopy=el.closest("[data-secret-copy]");
 if(secretCopy){const value=vaultValues?.[secretCopy.dataset.secretCopy];value?writeText(value):toast("Contraseña no registrada");return}
 const action=el.closest("[data-action]");if(!action)return;
 switch(action.dataset.action){
 case "company-new":openEditor(null);break;
 case "company-edit":if(current())openEditor(current(),{section:({imagenes:"media",redes:"social",enlaces:"links",agenda:"agenda",claves:"security"})[tab]||"general"});break;
 case "company-delete":{
  const r=current();if(!r||!confirm("¿Mover «"+r.nombre+"» a la papelera del directorio? Podrás restaurarla después."))return;
  try{records=await store.modify(r.id,"delete");goHome();toast("Empresa en la papelera",async()=>{records=await store.modify(r.id,"restore")})}catch(e){toast(e.message)}break;
 }
 case "personalize":preferences();break;
 case "backup":closeSiteMenu();backupDialog();break;
 case "github":cloudDialog();break;
 case "sync":cloud.sync();break;
 case "disconnect":cloud.disconnect();break;
 case "forget-access":
  if(confirm("¿Quitar el token cifrado de este navegador? Conserva tu token y tu frase para volver a conectar. La copia en GitHub se mantendrá.")){
   cloud.forget();if(!cloud.state().remembered)toast("Token local eliminado");
  }break;
 case "remote-choice":case "local-choice":{
  const useRemote=action.dataset.action==="remote-choice";
  if(!confirm(useRemote?"¿Sustituir los datos de este dispositivo por la copia de GitHub? Se perderán los cambios locales sin subir.":"¿Reemplazar el directorio de GitHub con la versión de este dispositivo? Los demás dispositivos recibirán esta versión."))break;
  cloud.resolve(useRemote?"github":"device");break;
 }
 case "save-conflict":downloadConflict();break;
 case "export":exportBackup();break;
 case "import":$("#importFile").click();break;
 case "order":arranging=!arranging;render();break;
 case "vault-start":if(!crypto?.subtle){toast("Cifrado no disponible");return}showModal(vaultForm(!hasVault()));break;
 case "vault-edit":if(vaultValues)showModal(editForm());break;
 case "vault-lock":vaultValues=null;revealed.clear();render();toast("Caja fuerte bloqueada");break;
 case "vault-delete":
  if(!confirm("¿Eliminar todas las contraseñas cifradas de esta empresa guardadas en ESTE navegador? La acción no se puede deshacer."))return;
  try{localStorage.removeItem(vaultKey());vaultValues=null;revealed.clear();render();toast("Claves locales eliminadas")}
  catch{toast("No se pudo eliminar el almacenamiento local")}break;
 case "modal-close":hideModal();break;
 case "retry-image":{
  const img=$("#assetVisual img");if(img){img.dataset.failed="";$("#assetVisual")?.classList.remove("broken");img.src=img.dataset.originalSrc+(img.dataset.originalSrc.startsWith("blob:")?"":"?r="+Date.now())}break;
 }
 }
});
document.addEventListener("submit",e=>{
 if(e.target.matches("#vaultCreate,#vaultUnlock,#vaultEdit")){e.preventDefault();submitVault(e.target)}
});
homeButton.addEventListener("click",goHome);
directoryButton.addEventListener("click",goHome);
menuToggle.addEventListener("click",()=>setMenuOpen(!drawerOpen));
menuClose.addEventListener("click",closeSiteMenu);
menuBackdrop.addEventListener("click",closeSiteMenu);
window.addEventListener?.("resize",syncNavigation);
window.addEventListener("storage",async e=>{
 if(e.key===store.signal||e.key===null)try{
  if(await store.refresh()){
   records=store.records();vaultValues=null;revealed.clear();
   if(selectedId&&!current())goHome();else render();
   if($(".uyc-editor"))toast("Hay cambios en otra pestaña. Reabre la ficha antes de guardar.");
  }
 }catch{toast("No se pudo actualizar el directorio.")}
});
window.addEventListener("beforeunload",e=>{if($(".uyc-editor")?.dirty||cloud.state().connected&&cloud.state().dirty){e.preventDefault();e.returnValue=""}});
darkQuery.addEventListener?.("change",()=>{if(prefs.theme==="auto")render()});
search.addEventListener("input",e=>{filter=e.target.value;selectedId=null;arranging=false;page="home";vaultValues=null;revealed.clear();tab="ficha";saveRoute();render()});
$("#closeModal").addEventListener("click",hideModal);
$("#modalCover").addEventListener("click",e=>{if(e.target.id==="modalCover")hideModal()});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){hideModal();closeSiteMenu();}
 else if(e.key==="Tab"&&(!$("#modalCover").hidden||drawerOpen)){
  const area=drawerOpen?menu:$("#modalBox"),focusable=[...area.querySelectorAll("button,input,textarea,select,a[href]")].filter(x=>!x.disabled&&x.getClientRects().length);
  const first=focusable[0],last=focusable.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
  if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
 }
 else if(tab==="imagenes"&&current()&&["ArrowLeft","ArrowRight"].includes(e.key)&&!e.target.closest("input,textarea,select")&&$("#modalCover").hidden){
  const n=allAssets(current()).length;if(!n)return;
  imageIndex=(imageIndex+(e.key==="ArrowRight"?1:-1)+n)%n;render();
 }
});
let touchStart=null;
document.addEventListener("touchstart",e=>{
 if(tab!=="imagenes"||!e.target.closest("#assetVisual"))return;
 const t=e.changedTouches?.[0];if(t)touchStart={x:t.clientX,y:t.clientY};
},{passive:true});
document.addEventListener("touchend",e=>{
 if(!touchStart||tab!=="imagenes"||!current())return;
 const t=e.changedTouches?.[0];if(!t)return;
 const dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){
  const n=allAssets(current()).length;if(n){imageIndex=(imageIndex+(dx<0?1:-1)+n)%n;render()}
 }
},{passive:true});
document.addEventListener("error",e=>{
 const img=e.target;
 if(img?.tagName!=="IMG"||!img.dataset.originalSrc)return;
 if(img.dataset.failed!=="yes"&&img.src.indexOf(img.dataset.originalSrc)===-1){
  img.dataset.failed="yes";img.src=img.dataset.originalSrc;return;
 }
 const area=img.closest(".asset-visual");
 if(area)area.classList.add("broken");
 else{img.style.visibility="hidden";img.setAttribute("aria-label","Imagen no disponible")}
},true);
document.addEventListener("load",e=>{
 const img=e.target;if(img?.tagName!=="IMG")return;
 if(img.classList.contains("cover-full"))img.classList.add("loaded");
 img.closest(".asset-visual")?.classList.remove("broken");
},true);
document.addEventListener("selectstart",e=>{if(!e.target.closest("input,textarea"))e.preventDefault()});
document.addEventListener("copy",e=>{if(!e.target.closest("input,textarea"))e.preventDefault()});
document.addEventListener("contextmenu",e=>{if(!e.target.closest("input,textarea"))e.preventDefault()});
document.addEventListener("dragstart",e=>{if(e.target.tagName==="IMG")e.preventDefault()});
document.addEventListener("wheel",e=>{if(e.ctrlKey||e.metaKey)e.preventDefault()},{passive:false});
document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
document.addEventListener("gesturechange",e=>e.preventDefault(),{passive:false});
document.addEventListener("touchmove",e=>{if(e.touches?.length>1)e.preventDefault()},{passive:false});
document.addEventListener("keydown",e=>{
 if((e.ctrlKey||e.metaKey)&&["=","+","-","0"].includes(e.key))e.preventDefault();
},{capture:true});
store.init().then(()=>{records=store.records();ready=true;loadRoute()}).catch(()=>{mount.textContent="No se pudo abrir el directorio. Recarga la página."});
})();
