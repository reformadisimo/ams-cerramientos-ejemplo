/* CRM de AMS Cerramientos para el móvil.
   window.CRM = {modo:'demo'} -> datos de ejemplo guardados solo en el móvil.
   window.CRM = {modo:'real', url, key} -> datos en la base de datos de AMS, con enlace personal (#k=...).
   La facturación en euros nunca sale del móvil: al servidor solo llega el porcentaje frente a la media (100 = trabajo medio). */
(function(){
const CFG=window.CRM||{modo:'demo'};
const REAL=CFG.modo==='real';
const K=REAL?'ams-crm-real-v1':'ams-crm-movil-v3';
const P={
 tel:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
 sobre:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 gente:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.2 2.5 3.5 5.5"/>',
 estrella:'<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
 casco:'<path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
 globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 puntos:'<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
 ventana:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M12 4v16M4 12h16"/>',
 cancela:'<path d="M4 20V9M8 20V7M12 20V6M16 20V7M20 20V9"/><path d="M4 9c2-3 5-4 8-4s6 1 8 4"/><path d="M4 14h16"/>',
 cerr:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6M12 14v6"/>',
 perg:'<path d="M3 8h18"/><path d="M5 8v12M19 8v12"/><path d="M4 8l2-3h12l2 3"/><path d="M8 8v3M12 8v3M16 8v3"/>',
 puerta:'<rect x="6" y="3" width="12" height="18" rx="1"/><circle cx="15" cy="12" r="1"/>',
 check:'<path d="M5 12l4 4L19 7"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 lapiz:'<path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M13 7l3 3"/>',
 graf:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 bocadillo:'<path d="M4 5h16v10H9l-5 4z"/>',
 casa:'<path d="M3 11l9-7 9 7v9H3z"/>',
 doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
 medalla:'<circle cx="12" cy="14" r="5"/><path d="M8 3l2 6M16 3l-2 6M9 3h6"/>',
 cafe:'<path d="M4 8h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v2M11 3v2M14 3v2"/>',
 atras:'<path d="M15 5l-7 7 7 7"/>',
 lupa:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 persona:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-7 8-7s7.2 2.5 8 7"/>',
 mas:'<path d="M12 5v14M5 12h14"/>',
 movil:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 ojo:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
 nube:'<path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
 mapa:'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 arroba:'<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/>',
 camara:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 llave:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'
};
const ic=(n,c)=>'<svg class="i'+(c?' '+c:'')+'" viewBox="0 0 24 24">'+P[n]+'</svg>';
const WA='<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z"/></svg>';

const ORIG=[
 {k:'buzoneo',n:'Buzoneo',i:'sobre'},
 {k:'reco',n:'Me lo han recomendado',i:'gente'},
 {k:'antiguo',n:'Ya era cliente',i:'estrella'},
 {k:'reformista',n:'Reformista o constructor',i:'casco'},
 {k:'llamada',n:'Me ha llamado',i:'tel'},
 {k:'web',n:'Por la web',i:'globo'},
 {k:'otro',n:'Otra cosa',i:'puntos'}
];
const TRAB=[
 {k:'ventanas',n:'Ventanas',i:'ventana'},{k:'cancela',n:'Cancela',i:'cancela'},{k:'cerramiento',n:'Cerramiento',i:'cerr'},
 {k:'pergola',n:'Pérgola',i:'perg'},{k:'puerta',n:'Puerta',i:'puerta'},{k:'otro',n:'Otra cosa',i:'puntos'}
];
const PASOS=[
 {k:'hablado',n:'Ya hemos hablado',i:'bocadillo',d:'Le has llamado o escrito'},
 {k:'visita',n:'Visita hecha',i:'casa',d:'Has ido a verlo y a medir'},
 {k:'presupuesto',n:'Presupuesto dado',i:'doc',d:'Le has pasado el precio'}
];
const ETN={nuevo:'Sin llamar',hablado:'Ya hemos hablado',visita:'Visita hecha',presupuesto:'Presupuesto dado',si:'Contratado',no:'No ha salido'};
const MOT=['Está lejos, fuera de mi zona','No hago ese producto','Por el precio','Lo deja para más adelante','No contesta','Se ha ido con otro','Otra cosa'];
const OR=k=>ORIG.find(o=>o.k===k)||ORIG[ORIG.length-1];
const TR=k=>TRAB.find(t=>t.k===k)||{k:'',n:'Sin concretar',i:'puntos'};

const hoy=()=>Date.now(), dias=n=>hoy()-n*864e5;
function demo(){return {yo:'Javi',equipo:['Javi','Óscar'],media:6000,id:20,tour:0,L:[
 {id:1,nombre:'Marta Gil',tel:'600111222',ok:'web',origen:'Anuncio de Google',tk:'ventanas',zona:'Villalbilla',f:dias(0),est:'nuevo',pide:'6 ventanas de PVC, oscilobatientes, blancas',h:[{f:dias(0),q:'Web',x:'Ha pedido presupuesto desde la web'}]},
 {id:2,nombre:'Luis Ortega',tel:'600333444',ok:'web',origen:'Calculadora de la web',tk:'cancela',zona:'Alcalá de Henares',f:dias(1),est:'nuevo',pide:'Cancela corredera motorizada, 4,5 m',h:[{f:dias(1),q:'Web',x:'Ha usado la calculadora: unos 3.100 €'}]},
 {id:3,nombre:'Pilar Romero',tel:'600555666',ok:'buzoneo',origen:'Buzoneo',tk:'ventanas',zona:'Torres de la Alameda',f:dias(6),est:'visita',fv:dias(4),quien:'Javi',h:[{f:dias(6),q:'Javi',x:'Apuntada (buzoneo)'},{f:dias(4),q:'Javi',x:'Visita hecha. Chalet, 8 ventanas de aluminio viejas.'}]},
 {id:4,nombre:'Andrés Molina',tel:'600777888',ok:'reco',origen:'Me lo han recomendado',tk:'cerramiento',zona:'Loeches',f:dias(12),est:'presupuesto',fp:dias(8),quien:'Óscar',h:[{f:dias(12),q:'Javi',x:'Lo manda su cuñado (cliente de 2024)'},{f:dias(8),q:'Óscar',x:'Presupuesto dado'}]},
 {id:5,nombre:'Sonia Prieto',tel:'600999000',ok:'web',origen:'Facebook / Instagram',tk:'cancela',zona:'Meco',f:dias(9),est:'si',quien:'Javi',h:[{f:dias(9),q:'Web',x:'Ha pedido presupuesto desde Instagram'},{f:dias(4),q:'Javi',x:'Contratado'}]},
 {id:6,nombre:'Raúl Benito',tel:'611222333',ok:'buzoneo',origen:'Buzoneo',tk:'ventanas',zona:'Villalbilla',f:dias(12),est:'si',importe:4800,rel:80,quien:'Javi',h:[{f:dias(2),q:'Javi',x:'Contratado'}]},
 {id:7,nombre:'Elena Vidal',tel:'611444555',ok:'web',origen:'Anuncio de Google',tk:'ventanas',zona:'Torrejón de Ardoz',f:dias(14),est:'no',motivo:'Por el precio',quien:'Javi',h:[{f:dias(5),q:'Javi',x:'No ha salido: por el precio'}]},
 {id:8,nombre:'Jorge Pastor',tel:'611666777',ok:'antiguo',origen:'Ya era cliente',tk:'pergola',zona:'Alcalá de Henares',f:dias(16),est:'si',importe:3900,rel:65,quien:'Óscar',h:[{f:dias(7),q:'Óscar',x:'Contratado'}]},
 {id:9,nombre:'Carmen Ruiz',tel:'611888999',ok:'web',origen:'Google (sin anuncio)',tk:'ventanas',zona:'Camarma de Esteruelas',f:dias(18),est:'hablado',h:[{f:dias(17),q:'Javi',x:'Hablado por teléfono. Quiere visita después de Reyes.'}]},
 {id:10,nombre:'Tomás Herrero',tel:'622111222',ok:'reformista',origen:'Reformista o constructor',tk:'ventanas',zona:'Alcobendas',f:dias(20),est:'si',importe:8700,rel:145,quien:'Javi',h:[{f:dias(10),q:'Javi',x:'Contratado'}]},
 {id:11,nombre:'Nuria Sanz',tel:'622333444',ok:'buzoneo',origen:'Buzoneo',tk:'cancela',zona:'Daganzo',f:dias(22),est:'no',motivo:'Lo deja para más adelante',h:[{f:dias(12),q:'Javi',x:'No ha salido: lo deja para más adelante'}]}
]}}
const $=i=>document.getElementById(i);
const lsg=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const lss=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nombre=x=>String(x.nombre||'').split(' ')[0];
function cuando(t){const d=Math.floor((hoy()-t)/864e5);return d<=0?'hoy':d==1?'ayer':'hace '+d+' días'}
function fecha(t){const d=new Date(t);return d.toLocaleDateString('es-ES',{day:'numeric',month:'short'})+', '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}
const esWeb=x=>x.ok==='web';
const vibra=()=>{if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}};
function txtRel(rel){if(!rel)return '';const p=Math.round(rel-100);return p===0?'justo en tu media':(p>0?'un '+p+' % por encima':'un '+(-p)+' % por debajo')+' de tu media'}
function aviso(txt,ico){const t=$('toast');t.innerHTML=(ico?ic(ico):'')+'<span>'+txt+'</span>';t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2600)}
function fiesta(){const c=$('cf'),ctx=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;c.style.display='block';const col=['#E8742A','#C2410C','#1FA855','#F5C542','#3B82F6','#ffffff'];const Q=[];for(let i=0;i<150;i++)Q.push({x:Math.random()*c.width,y:-20-Math.random()*c.height*.6,r:5+Math.random()*5,c:col[i%col.length],v:2.5+Math.random()*3.5,a:Math.random()*6.28,s:(Math.random()-.5)*.25});let t=0;(function f(){ctx.clearRect(0,0,c.width,c.height);Q.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.a)*1.4;p.a+=p.s;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);ctx.restore()});if(++t<150)requestAnimationFrame(f);else c.style.display='none'})()}

// ---------- capturas de la conversación: solo en este móvil ----------
// Se guardan en el navegador (IndexedDB), comprimidas, y en el modo real también en la base de datos de AMS (copia de seguridad y para otro móvil).
// Local primero: cada captura lleva `sid` (id en el servidor) cuando ya está subida, y `del` si hay que borrarla allí.
const CAP=new Set();let _bd=null,URLS=[];
function bd(){return _bd||(_bd=new Promise((ok,fail)=>{
 if(!window.indexedDB){fail(Error('sin bd'));return}
 const r=indexedDB.open('ams-crm-capturas-'+(REAL?'real':'demo'),1);
 r.onupgradeneeded=()=>{r.result.createObjectStore('c',{keyPath:'k'})};
 r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
}))}
const idb=(modo,fn)=>bd().then(db=>new Promise((ok,fail)=>{
 const t=db.transaction('c',modo);let r;
 try{r=fn(t.objectStore('c'))}catch(e){fail(e);return}
 t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>fail(t.error);
}));
const rango=id=>IDBKeyRange.bound(id+'|',id+'|\uffff');
const capLista=id=>idb('readonly',s=>s.getAll(rango(String(id)))).then(L=>(L||[]).filter(c=>!c.del));
const capGuarda=(id,blob,extra)=>{const f=hoy();return idb('readwrite',s=>s.put(Object.assign({k:id+'|'+f+Math.random().toString(36).slice(2,6),id:String(id),f,b:blob},extra||{}))).then(()=>CAP.add(String(id)))};
const capBorra=(id,c)=>idb('readwrite',s=>{if(REAL&&c.sid)s.put(Object.assign({},c,{del:true}));else s.delete(c.k)}).then(()=>capLista(id)).then(L=>{if(!L.length&&!(CAPS_SRV[String(id)]>0&&!c.sid))CAP.delete(String(id))}).then(()=>{if(REAL)capSync()});
function capMueve(a,b){ // al sincronizar un contacto nuevo, sus capturas pasan a su identificador definitivo
 return bd().then(db=>{const t=db.transaction('c','readwrite'),s=t.objectStore('c'),r=s.getAll(rango(String(a)));
  r.onsuccess=()=>r.result.forEach(c=>{s.delete(c.k);c.id=String(b);c.k=b+'|'+c.k.split('|').slice(1).join('|');s.put(c)});
  return new Promise(ok=>{t.oncomplete=ok;t.onerror=t.onabort=ok})}).then(()=>{if(CAP.delete(String(a)))CAP.add(String(b))}).catch(()=>{});
}
function capCarga(){return idb('readonly',s=>s.getAllKeys()).then(K=>{CAP.clear();(K||[]).forEach(k=>CAP.add(String(k).split("|")[0]));if(D)vista()}).catch(()=>{})}
async function comprime(file){
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const k=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('jpeg')),'image/jpeg',.7));
 }finally{URL.revokeObjectURL(url)}
}
const aDataUrl=b=>new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(r.error);r.readAsDataURL(b)});
let CAPS_SRV={},capOcupado=false;
// Sincroniza las capturas con el servidor: sube las que faltan, borra las quitadas y baja las de otro móvil (solo del contacto abierto).
async function capSync(idAbierto){
 if(!REAL||!TOKEN||(typeof COLA!=='undefined'&&COLA.length&&!idAbierto))return;
 if(capOcupado){if(idAbierto)setTimeout(()=>capSync(idAbierto),2500);return}
 capOcupado=true;let cambio=false;
 try{
  const todas=await idb('readonly',s=>s.getAll());
  for(const c of todas||[]){
   if(String(c.id).startsWith('tmp-'))continue;
   if(c.del){try{await rpc('crm_captura_borrar',{p_token:TOKEN,p_cid:c.sid});await idb('readwrite',s=>s.delete(c.k));cambio=true}catch(e){if(e.status===400||e.status===404)await idb('readwrite',s=>s.delete(c.k))}continue}
   if(!c.sid){try{const r=await rpc('crm_captura_subir',{p_token:TOKEN,p_id:c.id,p_img:await aDataUrl(c.b)});await idb('readwrite',s=>s.put(Object.assign({},c,{sid:r.id})));cambio=true}catch(e){}}
  }
  const ids=await rpc('crm_capturas_ids',{p_token:TOKEN});
  const por={};(ids||[]).forEach(r=>{por[r.c]=(por[r.c]||0)+1});CAPS_SRV=por;
  Object.keys(por).forEach(k=>CAP.add(k));
  if(idAbierto){
   const tengo=new Set((await idb('readonly',s=>s.getAll())||[]).map(c=>c.sid).filter(Boolean));
   for(const r of ids||[]){
    if(String(r.c)!==String(idAbierto)||tengo.has(r.i))continue;
    try{const v=await rpc('crm_captura_ver',{p_token:TOKEN,p_cid:r.i});const blob=await (await fetch(v.img)).blob();await capGuarda(String(r.c),blob,{sid:v.i,f:v.f});cambio=true}catch(e){}
   }
  }
 }catch(e){}
 finally{capOcupado=false}
 if(cambio&&typeof window.__capRepinta==='function')window.__capRepinta();
 if(cambio&&D&&!$('sh').classList.contains('on'))vista();
}
const telBonito=t=>{const d=String(t||'').replace(/\D/g,'').slice(-9);return d.length===9?d.replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3'):String(t||'').trim()};

// ---------- datos ----------
let D;            // {yo, equipo, media, tour, L, rol}
let TOKEN='';
const LOCAL=REAL?lsg(K+'-local',{media:0,tour:0,imp:{},ll:{},pos:{}}):null; // en el modo real, lo que solo vive en este móvil
const COLA=REAL?lsg(K+'-cola',[]):[];
function guarda(){
 if(!REAL){lss(K,D);return}
 LOCAL.media=D.media;LOCAL.tour=D.tour;lss(K+'-local',LOCAL);lss(K+'-cola',COLA);
 lss(K+'-copia',{t:hoy(),L:D.L,yo:D.yo,equipo:D.equipo,rol:D.rol});
}
async function rpc(fn,args){
 const r=await fetch(CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key,'Content-Type':'application/json'},body:JSON.stringify(args)});
 if(!r.ok){const e=new Error('http '+r.status);e.status=r.status;throw e}
 return r.json();
}
function deServidor(c){
 const x=Object.assign({},c);x.h=c.h||[];
 if(LOCAL.imp[x.id])x.importe=LOCAL.imp[x.id];
 if(LOCAL.ll[x.id])x.ll=LOCAL.ll[x.id];
 LOCAL.pos=LOCAL.pos||{};if(LOCAL.pos[x.id])x.pos=LOCAL.pos[x.id];
 return x;
}
let enviando=false;
async function vaciaCola(){
 if(!REAL||enviando||!COLA.length)return;
 enviando=true;pintaNube();
 try{
  while(COLA.length){
   const op=COLA[0];let r;
   if(op.fn==='crear'){
    r=await rpc('crm_crear',{p_token:TOKEN,d:op.d});
    const tmp=op.id,x=D.L.find(y=>y.id===tmp);
    COLA.forEach(o=>{if(o.id===tmp)o.id=r.id});
    if(LOCAL.imp[tmp]){LOCAL.imp[r.id]=LOCAL.imp[tmp];delete LOCAL.imp[tmp]}
    if(CAP.has(String(tmp)))await capMueve(tmp,r.id);
    if(x){Object.assign(x,deServidor(r))}
   }else{
    r=await rpc('crm_cambiar',{p_token:TOKEN,p_id:op.id,d:op.d});
    const x=D.L.find(y=>y.id===op.id);if(x){const ll=x.ll,imp=x.importe;Object.assign(x,deServidor(r));if(ll)x.ll=ll;if(imp)x.importe=imp}
   }
   COLA.shift();guarda();
  }
 }catch(e){
  if(e.status===400||e.status===404){COLA.shift();guarda()} // operación imposible: se descarta para no bloquear
 }finally{enviando=false;pintaNube();if(!COLA.length)vista()}
}
function encola(op){COLA.push(op);guarda();vaciaCola()}
async function recarga(silencio){
 if(!REAL||COLA.length)return;
 try{const L=await rpc('crm_listar',{p_token:TOKEN});D.L=L.map(deServidor);guarda();if(!$('sh').classList.contains('on'))vista()}
 catch(e){if(!silencio)aviso('Sin conexión. Te enseño lo último que había.','nube')}
}
function pintaNube(){const n=$('nube');if(!n)return;n.style.display=COLA.length?'flex':'none';n.innerHTML=ic('nube')+(navigator.onLine===false?'Sin conexión: '+COLA.length+' cambio'+(COLA.length>1?'s':'')+' por enviar':'Guardando…')}
addEventListener('online',vaciaCola);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){vaciaCola();recarga(true)}});

// Acciones (iguales en los dos modos)
const A={
 crear(n){
  const o=n.origen?{n:n.origen}:OR(n.ok);
  if(!REAL){D.id++;const x={id:D.id,nombre:n.nombre,tel:n.tel,correo:n.correo,dir:n.dir,ok:n.ok,origen:o.n,pide:n.pide||'',tk:n.tk,zona:n.zona,f:hoy(),est:'nuevo',quien:D.yo,h:[{f:hoy(),q:D.yo,x:'Apuntado ('+o.n.toLowerCase()+')'}]};D.L.unshift(x);guarda();return x}
  const tmp='tmp-'+hoy(),x={id:tmp,nombre:n.nombre,tel:n.tel,correo:n.correo,dir:n.dir,ok:n.ok,origen:o.n,pide:n.pide||'',tk:n.tk,zona:n.zona,f:hoy(),est:'nuevo',quien:D.yo,h:[{f:hoy(),q:D.yo,x:'Apuntado ('+o.n.toLowerCase()+')'}]};
  D.L.unshift(x);encola({fn:'crear',id:tmp,d:{nombre:n.nombre,tel:n.tel,correo:n.correo,dir:n.dir,ok:n.ok,origen:o.n,pide:n.pide||'',tk:n.tk,zona:n.zona,quien:D.yo}});return x;
 },
 cambiar(x,cambios,evento){
  if('est' in cambios){x.est=cambios.est;if(x.est==='visita'&&!x.fv)x.fv=hoy();if(x.est==='presupuesto'&&!x.fp)x.fp=hoy();delete x.pos;if(REAL)delete LOCAL.pos[x.id];if(x.est!=='si'){delete x.rel}if(x.est!=='no'){delete x.motivo}}
  ['motivo','quien','tel','correo','dir','zona','rel'].forEach(k=>{if(k in cambios)x[k]=cambios[k]});
  if(evento)x.h.push({f:hoy(),q:D.yo,x:evento});
  if(!REAL){guarda();return}
  const d=Object.assign({},cambios);if(evento)d.evento=evento;
  encola({fn:'cambiar',id:x.id,d});
 },
 importe(x,euros){ // los euros se quedan en el móvil; al servidor va el porcentaje
  x.importe=euros;const rel=D.media?Math.max(1,Math.min(2000,Math.round(euros/D.media*100))):null;
  if(REAL){LOCAL.imp[x.id]=euros}
  A.cambiar(x,{rel},rel?'Factura '+txtRel(rel):'Importe apuntado');
 },
 posponer(x,diasN){x.pos=hoy()+diasN*864e5;if(REAL)LOCAL.pos[x.id]=x.pos;guarda()},
 llamado(x,v){if(v)x.ll=v;else delete x.ll;if(REAL){if(v)LOCAL.ll[x.id]=v;else delete LOCAL.ll[x.id]}guarda()}
};

let tab='hoy',filtro='todos',q='';
const mes=()=>D.L.filter(x=>hoy()-x.f<30*864e5);

// ---------- tarjetas ----------
// El teléfono va junto al nombre; si el nombre ya es el número (contactos de WhatsApp sin nombre) no se repite.
function telVis(x){const d=String(x.tel||'').replace(/\D/g,'');if(d.length<9)return '';if(String(x.nombre||'').replace(/\D/g,'').includes(d.slice(-9)))return '';return esc(telBonito(x.tel))}
function card(x,conLlamar,resumen){
 const o=OR(x.ok),t=TR(x.tk),tl=String(x.tel||'').replace(/\D/g,'');
 let h='<div class="card"><div class="top" data-f="'+x.id+'"><div class="ic '+(esWeb(x)?'web':x.est==='si'?'si':x.est==='no'?'no':'')+'">'+ic(x.est==='si'?'check':x.est==='no'?'x':o.i)+'</div><div class="t"><b>'+esc(x.nombre)+'</b>'+(telVis(x)?'<small class="tf">'+ic('tel')+telVis(x)+(CAP.has(String(x.id))?'<span class="cam">'+ic('camara')+'Captura</span>':'')+'</small>':(CAP.has(String(x.id))?'<small class="tf"><span class="cam">'+ic('camara')+'Captura</span></small>':''))+'<small>'+esc(t.k?t.n:(x.pide||t.n))+(x.zona?' · '+esc(x.zona):'')+'</small><small>'+esc(x.origen||o.n)+' · '+cuando(x.f)+'</small>'+(x.est==='nuevo'&&diasDe(x.f)>=1?'<small class="tarde">Lleva '+(diasDe(x.f)===1?'un día':diasDe(x.f)+' días')+' esperando tu llamada</small>':'')+'</div><span class="st '+x.est+'">'+ETN[x.est]+'</span></div>';
 if(resumen){
  const hh=x.h||[],u=hh.length?hh[hh.length-1]:null,rec=t=>{t=String(t||'');return t.length>150?t.slice(0,147)+'...':t},ex=[];
  if(x.pide)ex.push('<div><span class="k">Pide:</span> '+esc(x.pide)+'</div>');
  if(x.est==='no'&&x.motivo)ex.push('<div><span class="k">Por qué no:</span> '+esc(x.motivo)+'</div>');
  if(u)ex.push('<div><span class="k">Último apunte:</span> '+esc(rec(u.x))+' <em>('+cuando(u.f)+(hh.length>1?', '+hh.length+' apuntes':'')+')</em></div>');
  if(ex.length)h+='<div class="resu">'+ex.join('')+'</div>';
 }
 if(conLlamar){
  if(x.ll&&x.est==='nuevo')h+='<div class="preg"><span>¿Hablaste ya con '+esc(nombre(x))+'?</span><button class="si" data-h="'+x.id+'">Sí</button><button data-n="'+x.id+'">Aún no</button></div>';
  else if(tl)h+='<div class="acts"><a href="tel:'+tl+'" data-ll="'+x.id+'">'+ic('tel')+'Llamar</a><a class="wa" data-ll="'+x.id+'" href="https://wa.me/34'+tl.slice(-9)+'?text='+encodeURIComponent('Hola'+(nombre(x)==='WhatsApp'?'':' '+nombre(x))+', soy '+D.yo+' de AMS Cerramientos. ')+'" target="_blank" rel="noopener">'+WA+'WhatsApp</a></div>';
 }
 return h+'</div>';
}
function desde(x,k,txt){if(x[k])return x[k];const e=(x.h||[]).slice().reverse().find(e=>String(e.x).indexOf(txt)===0);return e?e.f:x.f}
const DIA=864e5,diasDe=t=>Math.floor((hoy()-t)/DIA);
function tocaHacer(){
 const out=[];
 D.L.forEach(x=>{
  if(x.pos&&x.pos>hoy())return;
  if(x.est==='visita'&&diasDe(desde(x,'fv','Visita hecha'))>=3)out.push({x,tipo:'vis',q:'¿Le pasaste el presupuesto a '+esc(nombre(x))+'?',d:'Fuiste a verle hace '+diasDe(desde(x,'fv','Visita hecha'))+' días.'});
  else if(x.est==='presupuesto'&&diasDe(desde(x,'fp','Presupuesto dado'))>=7)out.push({x,tipo:'pre',q:'¿Qué te dijo '+esc(nombre(x))+' del presupuesto?',d:'Se lo pasaste hace '+diasDe(desde(x,'fp','Presupuesto dado'))+' días.'});
  else if(x.est==='si'&&!x.rel&&D.media)out.push({x,tipo:'imp',q:'¿Cuánto factura el trabajo de '+esc(nombre(x))+'?',d:'La cifra se queda en tu móvil.'});
 });
 return out;
}
function cardToca(t){
 const x=t.x;let b='';
 if(t.tipo==='vis')b='<button class="si" data-tv="'+x.id+'">Sí</button><button data-tp="'+x.id+'" data-dd="2">Aún no</button>';
 if(t.tipo==='pre')b='<button class="si" data-tc="'+x.id+'">¡Contratado!</button><button data-tn="'+x.id+'">No ha salido</button><button data-tp="'+x.id+'" data-dd="7">Lo está pensando</button>';
 if(t.tipo==='imp')b='<button class="si" data-f2="'+x.id+'">Ponerlo</button>';
 return '<div class="card toca"><div class="top" data-f="'+x.id+'"><div class="ic web">'+ic(t.tipo==='imp'?'medalla':t.tipo==='pre'?'doc':'casa')+'</div><div class="t"><b class="q2">'+t.q+'</b><small>'+t.d+'</small></div></div><div class="preg botones">'+b+'</div></div>';
}
const lista=(a,txt,ico)=>a.length?a.map(x=>card(x,x.est==='nuevo')).join(''):'<div class="vacio">'+ic(ico||'cafe')+txt+'</div>';
function medalla(n){return n>=5?'¡Mes redondo!':n>=3?'Buen ritmo.':n>=1?'Ya hay uno. A por más.':'Todavía ninguno. Llegarán.'}
const buscar=x=>D.L.find(y=>String(y.id)===String(x));

// ---------- Mis mensajes: biblioteca de plantillas de este dispositivo ----------
function claveMensajes(){return K+'-mensajes-'+encodeURIComponent(D.rol||'')+'-'+encodeURIComponent(D.yo||'')}
function mensajesIniciales(){
 const agente=String(D.yo||'Javi').trim().split(/\s+/)[0],saludo='Hola, soy '+(agente==='Javi'?'Javier':agente)+' de AMS. ';
 return [
  {id:'presupuesto',titulo:'Consultar un presupuesto',texto:saludo+'¿Has podido mirar el presupuesto? Si tienes otro, mándamelo y lo vemos juntos, sin compromiso. Si te encaja, también te cuento opciones de pago y de ayudas.'},
  {id:'medidas',titulo:'Pedir fotos o medidas',texto:saludo+'Para darte un precio orientativo, envíame unas fotos de las ventanas desde dentro y, si puedes, sus medidas aproximadas. Con eso empezamos.'},
  {id:'seguimiento',titulo:'Saber por qué no sigue',texto:saludo+'¿Al final lo has decidido? Si ha sido por precio, plazo u otra cosa, dímelo con confianza. Me ayuda mucho a mejorar. Gracias.'},
  {id:'recomendados',titulo:'Pedir una recomendación',texto:saludo+'Si conoces a alguien que esté pensando en cambiar sus ventanas o instalar una cancela, estaremos encantados de ayudarle. Muchas gracias por recomendarnos y por confiar en nosotros.'}
 ];
}
function misMensajes(){
 const guardados=lsg(claveMensajes(),null);
 return Array.isArray(guardados)?guardados.filter(m=>m&&typeof m.id==='string'&&typeof m.titulo==='string'&&typeof m.texto==='string'):mensajesIniciales();
}
function guardarMensajes(lista){
 try{localStorage.setItem(claveMensajes(),JSON.stringify(lista));return true}
 catch(e){aviso('No se pudo guardar en este navegador.','x');return false}
}
function vistaMensajes(){
 const lista=misMensajes();
 return '<button class="big" id="mensaje-nuevo">'+ic('mas')+'Añadir un mensaje</button>'+
 '<p class="pista" style="margin:12px 0 16px">Guarda tus textos habituales, cópialos y pégalos donde quieras. No se envían solos.</p>'+
 (lista.length?lista.map((m,i)=>'<article class="card" style="padding:16px"><b style="white-space:normal;overflow-wrap:anywhere">'+esc(m.titulo)+'</b><p style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;margin:10px 0 14px">'+esc(m.texto)+'</p><div class="acts" style="flex-wrap:wrap"><button type="button" class="wa" data-mcopy="'+i+'">'+ic('doc')+'Copiar</button><button type="button" data-medit="'+i+'">'+ic('lapiz')+'Editar</button></div></article>').join(''):'<div class="vacio">'+ic('bocadillo')+'Todavía no tienes mensajes. Añade uno con el botón de arriba.</div>')+
 '<p class="pista">'+ic('ojo')+' Tus mensajes se guardan en este navegador, no en la nube. Evita añadir datos personales de clientes.</p>';
}
async function copiarMensaje(m){
 if(!m)return;
 try{await navigator.clipboard.writeText(m.texto);aviso('Copiado. Pégalo en WhatsApp o donde quieras.','check')}
 catch(e){
  abre(cab('Copiar mensaje','Mantén pulsado el texto y selecciona Copiar.')+'<textarea id="mensaje-copia" class="t" rows="7" readonly></textarea>');
  $('mensaje-copia').value=m.texto;$('mensaje-copia').focus();$('mensaje-copia').select()
 }
}
function editarMensaje(i){
 const lista=misMensajes(),m=Number.isInteger(i)?lista[i]:null;
 abre(cab(m?'Editar mensaje':'Nuevo mensaje','Dale un nombre para encontrarlo fácilmente.')+
 '<label class="l" for="mensaje-titulo">Nombre del mensaje</label><input id="mensaje-titulo" class="t" maxlength="80" placeholder="Ej.: Presupuesto pendiente">'+
 '<label class="l" for="mensaje-texto">Texto</label><textarea id="mensaje-texto" class="t" rows="7" maxlength="3000" placeholder="Escribe tu mensaje aquí."></textarea>'+
 '<p id="mensaje-error" class="pista" role="status"></p><button class="big" id="mensaje-save" style="margin-top:12px">Guardar mensaje</button>'+
 (m?'<button type="button" class="peq" id="mensaje-delete" style="width:100%;margin-top:12px;color:var(--ko)">Eliminar mensaje</button>':''));
 $('mensaje-titulo').value=m?m.titulo:'';$('mensaje-texto').value=m?m.texto:'';
 $('mensaje-save').onclick=()=>{
  const titulo=$('mensaje-titulo').value.trim(),texto=$('mensaje-texto').value.trim();
  if(!titulo||!texto){$('mensaje-error').textContent='Escribe un nombre y un mensaje.';return}
  const actual=misMensajes(),pos=m?actual.findIndex(x=>x.id===m.id):-1;
  if(m&&pos<0){$('mensaje-error').textContent='Este mensaje ya no está disponible.';return}
  const item={id:m?m.id:'m-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),titulo,texto};
  if(m)actual[pos]=item;else actual.unshift(item);
  if(!guardarMensajes(actual))return;cierra();vista();aviso('Mensaje guardado en este navegador.','check');
 };
 if(m){let confirmar=false;$('mensaje-delete').onclick=()=>{
  if(!confirmar){confirmar=true;$('mensaje-delete').textContent='¿Seguro? Toca otra vez para eliminar';return}
  if(!guardarMensajes(misMensajes().filter(x=>x.id!==m.id)))return;cierra();vista();aviso('Mensaje eliminado.','check')
 }}
}
function enlazaMensajes(){
 const n=$('mensaje-nuevo');if(n)n.onclick=()=>editarMensaje();
 document.querySelectorAll('[data-mcopy]').forEach(b=>b.onclick=()=>copiarMensaje(misMensajes()[+b.dataset.mcopy]));
 document.querySelectorAll('[data-medit]').forEach(b=>b.onclick=()=>editarMensaje(+b.dataset.medit));
}

// ---------- vistas ----------
function vista(){
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 $('yo').innerHTML=ic('persona')+'Soy '+esc(D.yo);
 let h='';
 if(tab==='hoy'){
  const nuevos=D.L.filter(x=>x.est==='nuevo'),curso=D.L.filter(x=>['hablado','visita','presupuesto'].includes(x.est));
  const si=mes().filter(x=>x.est==='si');
  $('tit').textContent='Hola, '+D.yo;
  $('sub').textContent=nuevos.length?(nuevos.length===1?'Una persona espera tu llamada':nuevos.length+' personas esperan tu llamada'):'Nadie esperando. Todo al día.';
  const TH=tocaHacer();
  h='<button class="big" id="nuevo">'+ic('mas')+'Apuntar a alguien</button>'+botonCaptura+'<button class="big gris" data-ir="mensajes" style="min-height:50px;padding:12px;margin:0 0 16px">'+ic('bocadillo')+'Mis mensajes</button>'+
   '<section style="border:1px solid #cfe7df;border-radius:14px;background:#eef8f3;padding:15px;margin:0 0 16px"><strong style="font-size:17px">Javi, prueba tu nuevo presupuestador</strong><p style="font-size:15px;margin:8px 0">Ya lo hemos adaptado a tu manera de trabajar. Sube una foto o PDF sin datos personales ni bancarios, cambia los precios y añade el montaje. Conserva los dibujos y textos técnicos. Revisa antes de descargar.</p><a href="https://ams-cerramientos-ejemplo-git-javi-ig-refomadisimo-s-projects.vercel.app/presupuesto-fiel.html" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#174e42;color:#fff;text-decoration:none;padding:11px 15px;border-radius:9px;font-weight:700">Probar ahora →</a><p style="font-size:13px;margin:9px 0 0">Si Vercel pide acceso, entra desde el enlace privado del correo del 23 de diciembre. Pruébalo cuando puedas y dinos si es exactamente lo que estabas esperando. Si no, cuéntanos qué cambiarías o qué falta y lo adaptamos.</p></section>'+
   (TH.length?'<h2>Toca preguntar<span class="n">'+TH.length+'</span></h2>'+TH.map(cardToca).join(''):'')+
   '<h2>Para llamar'+(nuevos.length?'<span class="n">'+nuevos.length+'</span>':'')+'</h2>'+lista(nuevos,'Nadie esperando. Los que piden presupuesto por la web aparecerán aquí solos.')+
   '<h2>En marcha'+(curso.length?'<span class="n">'+curso.length+'</span>':'')+'</h2>'+lista(curso,'Nada en marcha ahora mismo.','casa')+
   '<div class="mes"><div class="md">'+ic('medalla')+'</div><div><b>'+si.length+(si.length===1?' trabajo contratado':' trabajos contratados')+'</b><span>en los últimos 30 días. '+medalla(si.length)+'</span><button data-ir="num">Ver cómo va el mes</button></div></div>';
 }
 if(tab==='todos'){
  $('tit').textContent='Contactos';$('sub').textContent=D.L.length+' personas en total';
  const a=D.L.filter(x=>{
   if(filtro==='marcha'&&!['nuevo','hablado','visita','presupuesto'].includes(x.est))return false;
   if(filtro==='si'&&x.est!=='si')return false;
   if(filtro==='no'&&x.est!=='no')return false;
   return busca(x,q)});
  h=botonCaptura+'<div class="busca">'+ic('lupa')+'<input class="t" id="q" placeholder="Nombre, teléfono, pueblo o nota" value="'+esc(q)+'"></div>'+
   '<div class="seg">'+[['todos','Todos'],['marcha','En marcha'],['si','Contratados'],['no','No salió']].map(s=>'<button data-fl="'+s[0]+'"'+(filtro===s[0]?' class="on"':'')+'>'+s[1]+'</button>').join('')+'</div>'+
   (a.length?a.map(x=>card(x,false,true)).join(''):'<div class="vacio">'+ic('lupa')+'No hay nadie así.</div>');
 }
 if(tab==='num'){
  $('tit').textContent='Cómo va el mes';$('sub').textContent='Últimos 30 días';
  const M=mes(),si=M.filter(x=>x.est==='si'),no=M.filter(x=>x.est==='no'),en=M.length-si.length-no.length;
  const rels=si.map(x=>x.rel).filter(Boolean),rm=rels.length?rels.reduce((a,b)=>a+b,0)/rels.length:0;
  h='<div class="frase">En los últimos 30 días han entrado <b>'+M.length+(M.length===1?' persona':' personas')+'</b>. '+(si.length?'<b>'+si.length+'</b> '+(si.length===1?'ha':'han')+' contratado':'Ninguna ha contratado todavía')+(no.length?', <b>'+no.length+'</b> no'+(en?' y <b>'+en+'</b> siguen en marcha':''):en?' y <b>'+en+'</b> siguen en marcha':'')+'.'+(si.length+no.length>=3?' De cada 10 que deciden, <b>'+Math.round(si.length/(si.length+no.length)*10)+' dicen que sí</b>.':'')+
   '<div class="gente">'+M.map(x=>'<svg class="i '+(x.est==='si'?'si':x.est==='no'?'no':'en')+'" viewBox="0 0 24 24">'+P.persona+'</svg>').join('')+'</div>'+
   '<div class="ley"><span><i style="background:var(--ok)"></i>Contratado</span><span><i style="background:#C9A227"></i>En marcha</span><span><i style="background:var(--ko)"></i>No ha salido</span></div></div>';
  if(si.length)h+='<div class="dos" style="margin-top:12px"><div><b>'+(rm?(rm>=100?'+':'')+Math.round(rm-100)+' %':'—')+'</b><span>lo que facturan tus trabajos frente a tu media</span></div><div><b>'+si.length+'</b><span>trabajos contratados. '+medalla(si.length)+'</span></div></div>';
  const rows=ORIG.filter(o=>o.k!=='web').map(o=>{const f=M.filter(x=>x.ok===o.k);return{o,n:f.length,s:f.filter(x=>x.est==='si').length}});
  [...new Set(M.filter(esWeb).map(x=>x.origen||'Web'))].forEach(og=>{const f=M.filter(x=>esWeb(x)&&(x.origen||'Web')===og);rows.push({o:{k:'web',n:og,i:'globo'},n:f.length,s:f.filter(x=>x.est==='si').length})});
  const rows2=rows.filter(r=>r.n).sort((a,b)=>b.n-a.n),mx=Math.max(1,...rows2.map(r=>r.n));
  if(rows2.length)h+='<h2>De dónde vienen</h2>'+rows2.map(r=>'<div class="fila"><div class="ic '+(r.o.k==='web'?'web':'')+'">'+ic(r.o.i)+'</div><div class="t"><b>'+esc(r.o.n)+'</b><div class="bar"><i style="width:'+Math.round(r.n/mx*100)+'%"></i></div></div><div class="n"><b>'+r.n+'</b><br>'+r.s+' sí</div></div>').join('');
  const wb=M.filter(esWeb),ot=M.filter(x=>!esWeb(x));
  h+='<h2>Internet frente a lo de siempre</h2><div class="dos"><div><b>'+wb.length+'</b><span>por la web y los anuncios<br>('+wb.filter(x=>x.est==='si').length+' han contratado)</span></div><div><b>'+ot.length+'</b><span>por buzoneo, recomendados y demás<br>('+ot.filter(x=>x.est==='si').length+' han contratado)</span></div></div>';
  const mot={};no.forEach(x=>{mot[x.motivo||'Sin motivo']=(mot[x.motivo||'Sin motivo']||0)+1});
  const mk=Object.keys(mot).sort((a,b)=>mot[b]-mot[a]);
  if(mk.length)h+='<h2>Por qué no han salido</h2>'+mk.map(m=>'<div class="fila"><div class="ic">'+ic('x')+'</div><div class="t"><b>'+esc(m)+'</b></div><div class="n"><b>'+mot[m]+'</b></div></div>').join('');
  if(D.rol==='agencia'){ // solo para nosotros: por campaña y palabra
   const C={};M.filter(x=>x.camp).forEach(x=>{const k=x.camp;C[k]=C[k]||{n:0,v:0,p:0,s:0,r:[]};C[k].n++;if(['visita','presupuesto','si'].includes(x.est))C[k].v++;if(['presupuesto','si'].includes(x.est))C[k].p++;if(x.est==='si'){C[k].s++;if(x.rel)C[k].r.push(x.rel)}});
   const ck=Object.keys(C).sort((a,b)=>C[b].n-C[a].n);
   h+='<h2>Por campaña (solo lo veis vosotros)</h2>'+(ck.length?ck.map(k=>{const c=C[k],r=c.r.length?Math.round(c.r.reduce((a,b)=>a+b,0)/c.r.length):0;return '<div class="fila"><div class="ic web">'+ic('graf')+'</div><div class="t"><b>'+esc(k)+'</b><small style="color:var(--mut);font-size:.84rem">'+c.v+(c.v===1?' visita':' visitas')+' · '+c.p+(c.p===1?' presupuesto':' presupuestos')+(r?' · valor '+r+' (100 = medio)':'')+'</small></div><div class="n"><b>'+c.n+'</b><br>'+c.s+' sí</div></div>'}).join(''):'<div class="vacio">Todavía no hay contactos con campaña.</div>');
  }
  h+='<p class="nota">'+ic('ojo')+' Tu facturación es tuya: las cifras que pones se quedan en tu móvil. Solo nos llega el porcentaje de cada trabajo frente a tu media. Con eso sabemos qué anuncios traen los mejores trabajos y dónde poner el dinero.</p>';
 }
 if(tab==='mensajes'){
  $('tit').textContent='Mis mensajes';$('sub').textContent='Tus textos, siempre a mano';h=vistaMensajes();
 }
 if(tab==='aj'){
  $('tit').textContent='Ajustes';$('sub').textContent='Se tocan una vez y ya';
  if(REAL)h='<div class="caja">'+ic('persona')+' Estás como <b>'+esc(D.yo)+'</b>. Este enlace es solo tuyo: no lo reenvíes. Para dar de alta a alguien de tu equipo, escríbenos y le mandamos el suyo.</div>';
  else h='<label class="l">¿Quién usa este móvil?</label><div class="chips">'+D.equipo.map(p=>'<button class="chip'+(p===D.yo?' on':'')+'" data-yo="'+esc(p)+'">'+ic('persona')+esc(p)+'</button>').join('')+'</div><p class="pista">Así queda apuntado quién ha hecho cada visita.</p>'+
   '<label class="l">Añadir a alguien del equipo</label><div class="linea"><input class="t" id="np" placeholder="Nombre"><button class="peq" id="npok">Añadir</button></div>';
  h+='<div class="caja" style="margin-top:22px"><b>'+ic('ojo')+' Tu facturación es solo tuya.</b><br>Pones una vez lo que facturas de media por trabajo. Después, cuando cierras un trabajo, pones lo que factura. Las cifras se quedan en este móvil: nosotros solo vemos si cada trabajo está por encima o por debajo de tu media, en porcentaje.</div>'+
   '<label class="l">Tu facturación media por trabajo (€)</label><div class="linea"><input class="t" id="med" inputmode="numeric" value="'+(D.media||'')+'"><button class="peq" id="medok">Guardar</button></div><p class="pista">Más o menos. Por ejemplo, 6.000 €. Se puede cambiar cuando quieras.</p>'+
   '<h2>Ponlo como una app en tu móvil</h2><div class="caja"><b>'+ic('movil')+' iPhone:</b> abre esta página en Safari, pulsa el botón de compartir (el cuadrado con la flecha hacia arriba) y elige «Añadir a pantalla de inicio».<br><br><b>'+ic('movil')+' Android:</b> abre esta página en Chrome, pulsa los tres puntos de arriba a la derecha y elige «Añadir a pantalla de inicio».<br><br>Te queda un icono de AMS como cualquier otra app.</div>'+
   '<h2>Tus contactos son tuyos</h2><div class="caja">'+ic('ojo')+' Descárgalos cuando quieras en un Excel, con todo lo que sabemos de cada uno. Los puedes guardar o llevar a donde quieras.</div><button class="peq" id="xls" style="width:100%;margin-top:10px">Descargar todos mis contactos (Excel)</button>'+
   '<h2>Ayuda</h2><button class="peq" id="guia" style="width:100%">Ver otra vez la explicación</button>'+
   (REAL?'':'<h2>Demostración</h2><button class="peq" id="rst" style="width:100%">Volver a los datos de ejemplo</button>');
 }
 $('v').innerHTML=h;enlaza();
}
function enlaza(){
 enlazaMensajes();
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>ficha(b.dataset.f));
 document.querySelectorAll('[data-ll]').forEach(a=>a.addEventListener('click',()=>{const x=buscar(a.dataset.ll);if(x){A.llamado(x,hoy());setTimeout(vista,800)}}));
 document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.h);A.llamado(x,0);A.cambiar(x,{est:'hablado'},'Ya hemos hablado');vibra();aviso('Apuntado: ya habéis hablado','check');vista()});
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.n);A.llamado(x,0);vista()});
 document.querySelectorAll('[data-tv]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.tv);A.cambiar(x,{est:'presupuesto'},'Presupuesto dado');vibra();aviso('Apuntado: presupuesto dado','check');vista()});
 document.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.tp);A.posponer(x,+b.dataset.dd);aviso('Vale, te vuelvo a preguntar en '+b.dataset.dd+' días','check');vista()});
 document.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.tc);A.cambiar(x,{est:'si'},'Contratado');vibra();fiesta();const n=mes().filter(y=>y.est==='si').length;aviso('¡Enhorabuena, '+D.yo+'! '+(n===1?'Primer trabajo del mes.':'Ya van '+n+' este mes.'),'medalla');vista();ficha(x.id)});
 document.querySelectorAll('[data-tn]').forEach(b=>b.onclick=()=>{const x=buscar(b.dataset.tn);A.cambiar(x,{est:'no'},'No ha salido');vibra();vista();ficha(x.id)});
 document.querySelectorAll('[data-f2]').forEach(b=>b.onclick=()=>ficha(b.dataset.f2));
 document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{tab=b.dataset.ir;vista();scrollTo(0,0)});
 document.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{filtro=b.dataset.fl;vista()});
 document.querySelectorAll('[data-yo]').forEach(b=>b.onclick=()=>{D.yo=b.dataset.yo;guarda();vista()});
 if($('captura')){$('captura').onclick=()=>$('imagenWA').click();$('imagenWA').onchange=e=>{const f=e.target.files[0];e.target.value='';capturaWA(f)}}
 const n=$('nuevo');if(n)n.onclick=nuevo;
 const qi=$('q');if(qi)qi.oninput=()=>{q=qi.value;const p=qi.selectionStart;vista();const z=$('q');z.focus();z.setSelectionRange(p,p)};
 if($('npok'))$('npok').onclick=()=>{const v=$('np').value.trim();if(v&&!D.equipo.includes(v)){D.equipo.push(v);guarda();aviso(v+' ya está en el equipo','check');vista()}};
 if($('medok'))$('medok').onclick=()=>{D.media=+$('med').value.replace(/\D/g,'')||0;guarda();aviso('Guardado en este móvil. Solo lo ves tú.','check')};
 if($('guia'))$('guia').onclick=()=>{tour(0)};
 if($('xls'))$('xls').onclick=descargaExcel;
 if($('rst'))$('rst').onclick=()=>{const t=D.tour;D=demo();D.tour=t;guarda();aviso('Datos de ejemplo recuperados','check');vista()};
}

// Descarga de todos los contactos en un CSV que abre Excel (punto y coma y BOM para los acentos).
function descargaExcel(){
 const cel=v=>{v=v==null?'':String(v).replace(/\s+/g,' ').trim();return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const fe=t=>t?new Date(t).toLocaleString('es-ES'):'';
 const cab=['Fecha','Nombre','Teléfono','Correo','Dirección','Pueblo','Qué pide','De dónde viene','Cómo va','Motivo si no salió','Quién lo lleva','Historial'];
 const filas=D.L.map(x=>[fe(x.f),x.nombre,x.tel,x.correo,x.dir,x.zona,x.pide,x.origen,ETN[x.est]||x.est,x.motivo,x.quien,(x.h||[]).map(e=>fe(e.f)+' '+(e.q||'')+': '+(e.x||'')).join(' | ')]);
 const csv='\ufeff'+[cab].concat(filas).map(r=>r.map(cel).join(';')).join('\r\n');
 const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download='contactos-ams-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
 aviso('Descargados '+D.L.length+' contactos','check');
}

// ---------- hoja ----------
function abre(h){$('pan').innerHTML=h;$('sh').classList.add('on');document.body.style.overflow='hidden';$('pan').scrollTop=0;const c=$('cx');if(c)c.onclick=cierra}
function cierra(){$('sh').classList.remove('on');document.body.style.overflow=''}
$('sh').onclick=e=>{if(e.target.id==='sh')cierra()};
const cab=(t,s)=>'<div class="cab"><div><h3>'+t+'</h3>'+(s?'<p class="sub">'+s+'</p>':'')+'</div><button class="x" id="cx">'+ic('x')+'</button></div>';
function chips(id,ops,sel){return '<div class="chips" id="'+id+'">'+ops.map(o=>'<button type="button" class="chip'+(o===sel?' on':'')+'" data-v="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>'}
function chipsVivos(id,fn){document.querySelectorAll('#'+id+' .chip').forEach(c=>c.onclick=()=>{document.querySelectorAll('#'+id+' .chip').forEach(o=>o.classList.remove('on'));c.classList.add('on');if(fn)fn(c.dataset.v)})}
$('yo').onclick=()=>{
 if(REAL){abre(cab('Eres '+esc(D.yo),'Este enlace es solo tuyo.')+'<p class="pista" style="margin-top:12px">Si este móvil lo usa otra persona del equipo, que abra su propio enlace.</p>');return}
 abre(cab('¿Quién eres?','Para apuntar quién hace cada cosa.')+'<div style="margin-top:14px">'+chips('qy',D.equipo,D.yo)+'</div><p class="pista">Si falta alguien, se añade en Ajustes.</p>');chipsVivos('qy',v=>{D.yo=v;guarda();cierra();vista()})};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;vista();scrollTo(0,0)});

// ---------- apuntar a alguien (paso a paso) ----------
// Lectura local de WhatsApp. No persistir la imagen ni la conversación.
const botonCaptura='<button class="big verde" id="captura" style="margin:10px 0 16px">'+ic('mas')+'Añadir desde captura</button><input hidden type="file" id="imagenWA" accept="image/*">';
function telefonoES(s){
 const t=String(s||'').replace(/[\s().+-]/g,'').replace(/^(?:00)?34(?=\d{9}$)/,'');
 return /^[6789]\d{8}$/.test(t)?t:'';
}
function datosWA(texto){
 const numeros=new Set();
 for(const linea of texto.split('\n')){
  for(const m of linea.matchAll(/(?:^|[^\d])((?:(?:\+|00)?34[ .-]*)?[6789](?:[ .-]*\d){8})(?!\d)/g)){
   const n=telefonoES(m[1]);if(n)numeros.add(n);
  }
 }
 const refs=new Set();let dudosa=false;
 for(const m of texto.matchAll(/\bref(?:erencia)?[.:# ]*([a-z]{1,4})\s*[-–—]\s*([0-9goil]{1,8})\b/ig)){
  const suf=m[2].toLowerCase().replace(/g/g,'9').replace(/o/g,'0').replace(/[il]/g,'1');
  if(suf!==m[2])dudosa=true;
  refs.add(m[1].toUpperCase()+'-'+suf);
 }
 const plan=/plan\s+renove/i.test(texto),ventanas=/\bventanas?\b/i.test(texto);
 const pide=[plan?'Ayuda del Plan Renove':ventanas?'Ventanas':'',/medici[oó]n\s+gratis/i.test(texto)?'medición gratuita':''].filter(Boolean).join(' y ');
 return {numeros:[...numeros],ref:refs.size===1?[...refs][0]:'',dudosa,pide,ventanas};
}
async function capturaWA(file){
 if(!file)return;
 abre(cab('Leyendo captura','La imagen se procesa en este dispositivo.')+'<p class="por" id="lecturaWA" role="status">Preparando el lector…</p>');
 const estado=$('lecturaWA'),activo=()=>estado.isConnected&&$('sh').classList.contains('on');
 let worker,timer,info=datosWA(''),error=false;
 const url=URL.createObjectURL(file),canvas=document.createElement('canvas');
 try{
  if(file.size>15*1024*1024)throw Error('tamaño');
  const img=new Image();img.src=url;await img.decode();
  const k=Math.min(1,1800/Math.max(img.width,img.height));
  canvas.width=Math.round(img.width*k);canvas.height=Math.round(img.height*k);
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const base=location.origin+'/crm/ocr';
  const leer=async()=>{
   if(!window.Tesseract)await new Promise((ok,fail)=>{
    const s=document.createElement('script');s.src=base+'/tesseract.min.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s);
   });
   if(!activo())return;
   worker=await window.Tesseract.createWorker('spa',1,{workerPath:base+'/worker.min.js',corePath:base,langPath:base,workerBlobURL:false,logger:e=>{
    if(e.status==='recognizing text')estado.textContent='Leyendo texto… '+Math.round(e.progress*100)+' %';
   }});
   if(!activo()){worker.terminate();return}
   await worker.setParameters({tessedit_pageseg_mode:'11'});
   info=datosWA((await worker.recognize(canvas)).data.text);
  };
  await Promise.race([leer(),new Promise((_,fail)=>{timer=setTimeout(fail,45000)})]);
 }catch{error=true}
 finally{clearTimeout(timer);URL.revokeObjectURL(url);canvas.width=0;if(worker)worker.terminate()}
 if(!activo())return;
 const varios=info.numeros.length>1;
 abre(cab('Contacto de WhatsApp',error?'No se pudo leer. Rellena los datos o prueba otra captura.':'Comprueba los datos antes de guardar.')+
  (varios?'<p class="por">Hay varios números. Elige el del cliente.</p>'+info.numeros.map(n=>'<button class="tile" data-wa="'+n+'">'+n.replace(/(\d{3})(\d{3})/,'$1 $2 ')+'</button>').join(''):'')+
  '<label class="l" for="waTel">Teléfono del cliente</label><input class="t" id="waTel" type="tel" placeholder="Número español" value="'+(varios?'':info.numeros[0]||'')+'">'+
  '<label class="l" for="waRef">Referencia'+(info.dudosa?' · comprueba el último dígito':'')+'</label><input class="t" id="waRef" maxlength="30" placeholder="Ej. A-9" value="'+esc(info.ref)+'">'+
  '<label class="l" for="waNombre">Nombre (opcional)</label><input class="t" id="waNombre" maxlength="80" placeholder="Si no lo sabes, déjalo vacío">'+
  '<label class="l" for="waPide">Qué pide</label><input class="t" id="waPide" maxlength="480" value="'+esc(info.pide)+'">'+
  '<p class="por" id="waEstado" role="status"></p><button id="waGuardar" class="big verde">Guardar contacto</button>');
 const tel=$('waTel'),btn=$('waGuardar'),msg=$('waEstado');
 const existe=(L,t)=>L.find(x=>telefonoES(x.tel)===t);
 function revisar(){
  const t=telefonoES(tel.value),x=t&&existe(D.L,t);
  msg.textContent=x?'Ya existe · '+x.nombre:!t?'Introduce o elige un teléfono de 9 cifras.':'';
  btn.textContent=x?'Abrir ficha existente':'Guardar contacto';btn.disabled=!t;
 }
 document.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{tel.value=b.dataset.wa;revisar()});
 tel.oninput=revisar;revisar();
 btn.onclick=async()=>{
  const t=telefonoES(tel.value);if(!t||btn.disabled)return;
  const previo=existe(D.L,t);if(previo){ficha(previo.id);return}
  btn.disabled=true;tel.disabled=true;msg.textContent='Comprobando contactos…';
  try{
   if(REAL){
    const L=await rpc('crm_listar',{p_token:TOKEN});
    if(!btn.isConnected||!$('sh').classList.contains('on'))return;
    if(!Array.isArray(L))throw Error();
    const x=existe(L,t)||existe(D.L,t);
    if(x){if(!buscar(x.id))D.L.unshift(deServidor(x));revisar();return}
   }
   if(telefonoES(tel.value)!==t){revisar();return}
   const ref=$('waRef').value.trim().toUpperCase(),pide=$('waPide').value.trim();
   const nombre=$('waNombre').value.trim()||'WhatsApp '+t;
   A.crear({nombre,tel:t,ok:'otro',origen:'WhatsApp',tk:/ventana/i.test(pide)||info.ventanas?'ventanas':'otro',pide:[ref?'Ref. '+ref:'',pide].filter(Boolean).join(' · '),correo:'',dir:'',zona:''});
   cierra();tab='todos';q=t;filtro='todos';vista();aviso(REAL?'Contacto añadido · revisa la sincronización':'Contacto añadido','check');
  }catch{msg.textContent='No se pudo comprobar la agenda. Revisa la conexión y vuelve a intentarlo.'}
  finally{tel.disabled=false;btn.disabled=false}
 };
}

function nuevo(){
 const N={nombre:'',ok:'',tk:'',tel:'',correo:'',zona:'',dir:''};let paso=0;
 function puntos(){return '<div class="puntos">'+[0,1,2,3].map(i=>'<i'+(i===paso?' class="on"':'')+'></i>').join('')+'</div>'}
 function pinta(){
  let h=cab(paso?'<button class="volver" id="atras">'+ic('atras')+'Atrás</button>':'Apuntar a alguien','');
  h+=puntos();
  if(paso===0)h+='<p class="q">¿Cómo se llama?</p><p class="por">Con el nombre de pila vale.</p><input class="t" id="w1" value="'+esc(N.nombre)+'" autocomplete="off" placeholder="Por ejemplo, Marta"><p class="pista">'+ic('mic')+'Puedes dictarlo con el micrófono del teclado.</p><button class="big" id="sig" style="margin-top:22px">Siguiente</button>';
  if(paso===1)h+='<p class="q">¿Cómo te ha llegado?</p><p class="por">Esto es lo que más nos ayuda. Toca uno.</p><div class="tiles">'+ORIG.map(o=>'<button class="tile'+(N.ok===o.k?' on':'')+'" data-o="'+o.k+'">'+ic(o.i)+esc(o.n)+'</button>').join('')+'</div>';
  if(paso===2)h+='<p class="q">¿Qué quiere?</p><p class="por">Más o menos. Se puede cambiar luego.</p><div class="tiles">'+TRAB.map(t=>'<button class="tile'+(N.tk===t.k?' on':'')+'" data-tk="'+t.k+'">'+ic(t.i)+esc(t.n)+'</button>').join('')+'</div>';
  if(paso===3)h+='<p class="q">¿Cómo le localizamos?</p><p class="por">Lo que tengas a mano. Lo que falte se pone después.</p><label class="l">Teléfono</label><input class="t" id="w4" inputmode="tel" value="'+esc(N.tel)+'" autocomplete="off"><label class="l">Correo electrónico</label><input class="t" id="w6" type="email" inputmode="email" value="'+esc(N.correo)+'" autocomplete="off" placeholder="Muy útil: pídeselo si puedes"><label class="l">Pueblo</label><input class="t" id="w5" value="'+esc(N.zona)+'" autocomplete="off"><label class="l">Dirección de la obra</label><input class="t" id="w7" value="'+esc(N.dir)+'" autocomplete="off" placeholder="Calle y número"><button class="big verde" id="fin" style="margin-top:24px">'+ic('check')+'Guardar</button>';
  abre(h);
  if($('atras'))$('atras').onclick=()=>{paso--;pinta()};
  if(paso===0){const i=$('w1');setTimeout(()=>i.focus(),50);const ok=()=>{N.nombre=i.value.trim();if(!N.nombre){i.focus();i.style.borderColor='var(--ko)';return}paso=1;pinta()};$('sig').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
  if(paso===1)document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{N.ok=b.dataset.o;vibra();paso=2;pinta()});
  if(paso===2)document.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{N.tk=b.dataset.tk;vibra();paso=3;pinta()});
  if(paso===3){$('w4').oninput=()=>N.tel=$('w4').value;$('w5').oninput=()=>N.zona=$('w5').value;$('w6').oninput=()=>N.correo=$('w6').value;$('w7').oninput=()=>N.dir=$('w7').value;$('fin').onclick=()=>{
   N.tel=$('w4').value.trim();N.zona=$('w5').value.trim();N.correo=$('w6').value.trim();N.dir=$('w7').value.trim();
   A.crear(N);vibra();
   abre('<div class="okgrande"><div class="ci">'+ic('check')+'</div><h3>¡Apuntado!</h3><p class="sub">'+esc(N.nombre)+' ya está en tu lista. Cuando le llames o vayas a verle, tócalo y marca cómo va.</p><button class="big" id="cx" style="margin-top:22px">Vale</button></div>');
   $('cx').onclick=()=>{cierra();tab='hoy';vista();scrollTo(0,0)};tab='hoy';vista();
  }}
 }
 pinta();
}

// ---------- guardar en la agenda del movil (tarjeta de contacto .vcf) ----------
function busca(x,q){
 const f=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),w=f(q).trim();
 if(!w)return true;
 const dig=w.replace(/\D/g,''),tel=String(x.tel||'').replace(/\D/g,'');
 if(dig.length>=3&&dig.length===w.replace(/[\s+\-().]/g,'').length&&tel.includes(dig.slice(-9)))return true;
 const t=f([x.nombre,x.tel,x.zona,x.origen,x.pide,x.correo,x.dir,x.motivo,x.quien].concat((x.h||[]).map(e=>e.x)).join(' '));
 return w.split(/\s+/).every(p=>t.includes(p));
}
function guardaEnMovil(x){
 const vc=t=>String(t||'').replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
 const n=String(x.nombre||'').trim()||'Contacto AMS',d=String(x.tel||'').replace(/\D/g,'').slice(-9);
 const L=['BEGIN:VCARD','VERSION:3.0','N:;'+vc(n)+';;;','FN:'+vc(n)];
 if(d.length===9)L.push('TEL;TYPE=CELL:+34'+d);
 if(x.correo)L.push('EMAIL:'+vc(x.correo));
 L.push('NOTE:'+vc('Contacto de AMS Cerramientos'+(x.pide?'. Pide: '+x.pide:'')),'END:VCARD');
 const b=new Blob([L.join('\r\n')+'\r\n'],{type:'text/vcard;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download=n.replace(/[^\wáéíóúüñÁÉÍÓÚÜÑ \-]/g,'').trim()+'.vcf';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 vibra();aviso('Ábrelo y pulsa «Añadir contacto»','check');
}

// ---------- ficha ----------
// Ayuda de consulta en la ficha. Abrirla no cambia el estado del contacto.
function guiaLlamada(x){
 const nombreAgente=String(D.yo||'').trim().split(/\s+/)[0];
 const agente=nombreAgente==='Javi'?'Javier':nombreAgente;
 const saludo='Hola, '+(agente?'soy '+esc(agente)+' de AMS Cerramientos':'te llamo de AMS Cerramientos')+'.';
 const inicio={
  nuevo:'Te llamo por tu consulta. ¿Te viene bien hablar un minuto? En AMS primero vemos qué necesitas y luego te explicamos las opciones y el precio. Cuéntame, ¿qué te gustaría resolver?',
  hablado:'Retomo lo que hablamos. ¿Te viene bien ahora? ¿Qué te falta por aclarar para poder avanzar?',
  visita:'Te llamo por la visita. ¿Te viene bien hablar un minuto? Antes de cerrar la propuesta, ¿hay algún detalle que quieras que tengamos en cuenta?',
  presupuesto:'Te llamo por el presupuesto. ¿Te viene bien hablar un minuto? ¿Qué te ha parecido?'
 };
 const esJavi=agente.toLowerCase()==='javier';
 const presentacion=(esJavi?'Hola, soy Javier Ramírez, de AMS Cerramientos.':saludo)+' Te llamo por tu consulta. Si te viene bien, déjame que te cuente en un minuto quiénes somos y cómo trabajamos. ¿Te parece?';
 const relato=(esJavi?'Llevo 27 años instalando ventanas y, si algo he aprendido, es que antes de hablar de precios hay que entender qué quieres mejorar en casa.':'Antes de hablar de precios, nos gusta entender qué quieres mejorar en casa.')+' Por ejemplo, si te molesta el ruido de la calle, me interesa saber en qué habitaciones lo notas y a qué horas. Eso nos ayuda a elegir el vidrio y a ver cómo conviene hacer el montaje. En AMS tenemos taller propio. Te explicamos qué opciones tienes, qué incluye la instalación y cuánto cuesta cada cosa. Así puedes comparar y decidir con tranquilidad. Y ahora cuéntame, ¿qué te ha hecho pensar en cambiar las ventanas?';
 const opciones='<details style="margin-top:10px"><summary style="cursor:pointer;padding:9px 0;font-weight:700">B · Presentar AMS en un minuto · Ventanas</summary><p>'+presentacion+'</p><em>Espera a que te diga que sí. Si tiene prisa, pasa a su consulta.</em><p>'+relato+'</p></details>'+
 '<details><summary style="cursor:pointer;padding:9px 0;font-weight:700">C · Mi propia presentación</summary><label for="guia-texto">Escribe tu versión sin datos de clientes.</label><textarea id="guia-texto" rows="5" maxlength="1600" style="width:100%;font-size:16px" placeholder="¿Cómo te presentarías tú?"></textarea><button type="button" class="peq" id="guia-save">Guardar en este dispositivo</button><small id="guia-info" role="status" style="display:block">Solo en este navegador.</small></details>'+
 '<p class="pista">Anota en la ficha qué opción usaste y qué paso acordaste. Si la persona empieza a contarte su caso, escucha.</p>';
 const respuestas=[
  ['Me parece caro','¿Qué te preocupa más, el importe total o la diferencia con otra oferta? Si quieres, repasamos qué incluye cada una.'],
  ['Tengo otra oferta más barata','¿Comparamos las mismas medidas, materiales y montaje? A veces la diferencia está en la retirada o los remates.'],
  ['Me lo tengo que pensar','Claro. ¿Hay algo que te ayudaría a decidir o prefieres que lo dejemos para más adelante?'],
  ['Solo quiero saber la ayuda','¿Tienes ya contratada la instalación o estás valorando cambiar las ventanas? Si aún lo estás mirando, podemos revisar qué ayuda podría encajar.'],
  ['No tengo las medidas','¿Te viene bien enviarme una foto y unas medidas aproximadas? Para empezar me sirven de orientación.'],
  ['Ahora no puedo hablar','Sin problema. ¿Prefieres que te llame en otro momento o lo dejamos aquí?']
 ];
 return '<details id="guia-llamada" style="border:1px solid var(--ln);border-radius:14px;background:#f4f8fc;margin:10px 0;color:var(--navy2);font-size:15px;line-height:1.45">'+
 '<summary style="padding:12px;cursor:pointer;font-weight:750">Guía para la llamada</summary>'+
 '<div style="padding:0 12px 12px"><b>A · Entrada breve</b><div style="background:white;padding:11px;border-radius:10px">'+saludo+' '+(inicio[x.est]||inicio.hablado)+'</div>'+opciones+
 '<p style="margin:10px 0">'+(x.est==='presupuesto'?'Deja que responda antes de explicar el precio.':'Escucha primero. Si procede, pregunta dónde es el trabajo y para cuándo lo necesita.')+'</p>'+
 '<b>Si te dice…</b>'+respuestas.map(([obj,resp])=>'<details style="border-top:1px solid var(--ln)"><summary style="padding:11px 0;cursor:pointer;font-weight:650">'+obj+'</summary><div style="padding:0 0 12px">'+resp+'</div></details>').join('')+
 '<div style="padding-top:10px;border-top:1px solid var(--ln)"><b>Para terminar</b><br>Si hay interés, acordad un paso concreto y una fecha. Por ejemplo, «¿Te parece que lo revisemos el jueves por la tarde?». Si no quiere continuar, agradécele su tiempo.</div></div></details>';
}
function ficha(id){
 const x=buscar(id);if(!x)return;
 const orden=['nuevo','hablado','visita','presupuesto'];
  async function pintaCap(){
   const z=$('fcap');if(!z)return;
   let L;try{L=await capLista(x.id)}catch(e){z.innerHTML='<p class="pista">Este navegador no deja guardar capturas.</p>';return}
   if(!z.isConnected)return;
   L.sort((a,b)=>b.f-a.f);URLS.forEach(u=>URL.revokeObjectURL(u));URLS=L.map(c=>URL.createObjectURL(c.b));
   z.innerHTML=(L.length?'<div class="caps">'+L.map((c,i)=>'<button class="cp" data-cv="'+i+'"><img src="'+URLS[i]+'" alt="Captura del '+fecha(c.f)+'"><small>'+fecha(c.f)+'</small></button>').join('')+'</div>':'')+
    '<button class="peq" id="fcapb" style="width:100%;margin-top:8px">'+ic('camara')+(L.length?' Añadir otra captura':' Añadir captura')+'</button><input hidden type="file" id="fcapi" accept="image/*">';
   $('fcapb').onclick=()=>$('fcapi').click();
   $('fcapi').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    const sc=$('pan').scrollTop;
    try{await capGuarda(x.id,await comprime(f))}catch(err){aviso('No se pudo guardar la captura. Prueba otra vez.','x');return}
    A.cambiar(x,{},'Captura de la conversación guardada');vibra();aviso(REAL?'Captura guardada':'Captura guardada en este móvil','check');
    pinta();vista();$('pan').scrollTop=sc;capSync(x.id);
   };
   z.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{
    const c=L[+b.dataset.cv],o=document.createElement('div');o.className='vcap';
    o.innerHTML='<img src="'+URLS[+b.dataset.cv]+'" alt="Captura"><div class="vb"><button class="peq" id="vcq">Quitar captura</button><button class="peq" id="vcx">Cerrar</button></div>';
    document.body.appendChild(o);let seguro=false;
    $('vcx').onclick=()=>o.remove();
    $('vcq').onclick=async()=>{
     if(!seguro){seguro=true;$('vcq').textContent='¿Seguro? Toca otra vez';return}
     try{await capBorra(x.id,c)}catch(err){}
     o.remove();aviso('Captura quitada','check');pintaCap();vista();
    };
   });
  }
 function pinta(){
  const o=OR(x.ok),t=TR(x.tk),tl=String(x.tel||'').replace(/\D/g,'');
  const idx=orden.indexOf(x.est),cerrado=x.est==='si'||x.est==='no';
  let h=cab('¿Cómo va con '+esc(nombre(x))+'?',esc(t.k?t.n:'')+(x.zona?(t.k?' · ':'')+esc(x.zona):'')+(t.k||x.zona?' · ':'')+'entró '+cuando(x.f));
  h+='<div class="caja" style="margin-top:8px">'+ic(o.i)+' <b>'+esc(x.origen||o.n)+'</b>'+(x.pide?'<br>Pide: '+esc(x.pide):'')+'</div>';
  if(tl)h+='<div class="acts"><a href="tel:'+tl+'">'+ic('tel')+'Llamar</a><a class="wa" href="https://wa.me/34'+tl.slice(-9)+'?text='+encodeURIComponent('Hola'+(nombre(x)==='WhatsApp'?'':' '+nombre(x))+', soy '+D.yo+' de AMS Cerramientos. ')+'" target="_blank" rel="noopener">'+WA+'WhatsApp</a><a class="wa chat" href="https://wa.me/34'+tl.slice(-9)+'" target="_blank" rel="noopener">'+WA+'Ver chat</a></div>';
  if(!cerrado)h+=guiaLlamada(x);
  const mapa=x.dir?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.dir+(x.zona?', '+x.zona:'')):'';
  h+='<div class="datos">'+(x.correo?'<a href="mailto:'+esc(x.correo)+'">'+ic('arroba')+esc(x.correo)+'</a>':'')+(x.dir?'<a href="'+mapa+'" target="_blank" rel="noopener">'+ic('mapa')+esc(x.dir)+(x.zona?', '+esc(x.zona):'')+'<span class="ir">Cómo llegar</span></a>':'')+(tl.length>=9?'<button class="peq" id="gtel">'+ic('persona')+'Guardar en mi móvil</button>':'')+'<button class="peq" id="fdat">'+ic('lapiz')+(x.tel&&x.correo&&x.dir?'Cambiar datos':'Añadir '+[!x.tel?'teléfono':'',!x.correo?'correo':'',!x.dir?'dirección':''].filter(Boolean).join(', '))+'</button></div>';
  h+='<label class="l">Capturas de la conversación</label><div id="fcap"></div><p class="pista">'+(REAL?'Se guardan en este móvil y también en la base de datos de AMS, con copia de seguridad. Solo las ve tu equipo.':'Se guardan solo en este móvil, no en internet.')+'</p>';
  h+='<label class="l">Marca lo que ya has hecho</label>';
  PASOS.forEach((p,i)=>{const k=i+1;const hecho=cerrado||idx>=k,sig=!cerrado&&idx===k-1;
   h+='<button class="paso'+(hecho?' hecho':sig?' sig':'')+'" data-p="'+p.k+'"><div class="ic">'+ic(hecho?'check':p.i)+'</div><div><b>'+p.n+'</b><small>'+p.d+'</small></div>'+(sig?'<span class="tag">Siguiente</span>':'')+'</button>'});
  h+='<label class="l">¿Y al final?</label><div class="fin"><button class="si'+(x.est==='si'?' on':'')+'" data-fin="si">'+ic('check')+'¡Contratado!</button><button class="no'+(x.est==='no'?' on':'')+'" data-fin="no">'+ic('x')+'No ha salido</button></div>';
  if(x.est==='si'){
   if(D.media)h+='<div class="caja ok"><label class="l" style="margin-top:0">¿Cuánto factura este trabajo? (€)</label><div class="linea"><input class="t" id="fimp" inputmode="numeric" value="'+(x.importe||'')+'"><button class="peq" id="fimpok">Guardar</button></div><p class="pista" id="fmed" style="color:#14532D"></p></div>';
   else h+='<div class="caja ok">'+(x.rel?'Este trabajo está '+txtRel(x.rel)+'.':'Para apuntar lo que factura, pon antes tu facturación media en Ajustes (o que lo apunte Javi desde su móvil).')+'</div>';
  }
  if(x.est==='no')h+='<div class="caja av"><label class="l" style="margin-top:0">¿Por qué no?</label>'+chips('fmot',MOT,x.motivo||'')+'</div>';
  if(D.equipo.length>1)h+='<label class="l">¿Quién lo lleva?</label>'+chips('fq',D.equipo,x.quien||'');
  h+='<label class="l">Apuntar algo</label><textarea class="t" id="fnt" placeholder="Ej.: chalet, 8 ventanas viejas, lo quieren antes de Navidad"></textarea><p class="pista">'+ic('mic')+'O díctalo con el micrófono del teclado.</p><button class="big gris" id="fntok" style="margin-top:10px">Guardar la nota</button>';
  h+='<h2>Lo que ha pasado</h2><div class="hist">'+x.h.slice().reverse().map(e=>'<div>'+esc(e.x)+'<small>'+fecha(e.f)+' · '+esc(e.q)+'</small></div>').join('')+'</div>';
  abre(h);
  if($('guia-texto')){
   const key=K+'-guion-'+String(D.yo||'');
   $('guia-texto').value=lsg(key,'')||'';
   $('guia-save').onclick=()=>{
    const valor=$('guia-texto').value.trim();
    try{
     if(valor)localStorage.setItem(key,JSON.stringify(valor));else localStorage.removeItem(key);
     $('guia-info').textContent=valor?'Guardado en este navegador.':'Versión eliminada.';
    }catch(e){$('guia-info').textContent='No se pudo guardar en este navegador.'}
   };
  }
  pintaCap();window.__capRepinta=()=>{if($('fcap')&&$('fcap').isConnected)pintaCap()};if(REAL)capSync(x.id);
  document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const k=b.dataset.p,i=orden.indexOf(k);
   if(x.est===k)A.cambiar(x,{est:orden[i-1]},'Vuelve a «'+ETN[orden[i-1]]+'»');else A.cambiar(x,{est:k},ETN[k]);
   A.llamado(x,0);vibra();aviso('Guardado','check');pinta();vista()});
  document.querySelectorAll('[data-fin]').forEach(b=>b.onclick=()=>{const k=b.dataset.fin;
   if(x.est===k){A.cambiar(x,{est:'presupuesto'},'Vuelve a «Presupuesto dado»');pinta();vista();return}
   A.cambiar(x,{est:k},k==='si'?'Contratado':'No ha salido');A.llamado(x,0);vibra();
   if(k==='si'){fiesta();const n=mes().filter(y=>y.est==='si').length;aviso('¡Enhorabuena, '+D.yo+'! '+(n===1?'Primer trabajo del mes.':'Ya van '+n+' este mes.'),'medalla')}else aviso('Apuntado. Dinos por qué, si lo sabes.');
   pinta();vista();const f=$(k==='si'?'fimp':'fmot');if(f){f.scrollIntoView({block:'center',behavior:'smooth'});if(k==='si'&&!x.importe)setTimeout(()=>f.focus(),350)}});
  if($('fimp')){const m=()=>{const v=+$('fimp').value.replace(/\D/g,'');$('fmed').textContent=v&&D.media?'Está '+txtRel(Math.round(v/D.media*100))+'. Nosotros solo vemos ese porcentaje, no la cifra.':'La cifra se queda en tu móvil.'};$('fimp').oninput=m;m();$('fimpok').onclick=()=>{const v=+$('fimp').value.replace(/\D/g,'');if(!v)return;A.importe(x,v);vibra();aviso('Guardado. La cifra solo la ves tú.','check');vista()}}
  if($('fmot'))chipsVivos('fmot',v=>{A.cambiar(x,{motivo:v},'Motivo: '+v.toLowerCase());vibra();aviso('Guardado','check');vista()});
  if($('fq'))chipsVivos('fq',v=>{A.cambiar(x,{quien:v});vibra();aviso('Lo lleva '+v,'check')});
  if($('gtel'))$('gtel').onclick=()=>guardaEnMovil(x);
  $('fdat').onclick=()=>{const b=$('fdat');b.outerHTML='<div class="caja" id="fdatc"><label class="l" style="margin-top:0">Teléfono</label><input class="t" id="dtel" inputmode="tel" value="'+esc(x.tel||'')+'"><label class="l">Correo electrónico</label><input class="t" id="dcor" type="email" inputmode="email" value="'+esc(x.correo||'')+'"><label class="l">Pueblo</label><input class="t" id="dzon" value="'+esc(x.zona||'')+'"><label class="l">Dirección de la obra</label><input class="t" id="ddir" value="'+esc(x.dir||'')+'" placeholder="Calle y número"><button class="big verde" id="ddok" style="margin-top:14px">'+ic('check')+'Guardar datos</button></div>';
   $('ddok').onclick=()=>{const c={tel:$('dtel').value.trim(),correo:$('dcor').value.trim(),zona:$('dzon').value.trim(),dir:$('ddir').value.trim()};if(c.correo&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo)){$('dcor').style.borderColor='var(--ko)';$('dcor').focus();return}A.cambiar(x,c,'Datos actualizados');vibra();aviso('Datos guardados','check');pinta();vista()}};
  $('fntok').onclick=()=>{const v=$('fnt').value.trim();if(!v)return;A.cambiar(x,{},v);vibra();aviso('Nota guardada','check');pinta()};
 }
 pinta();
}

// ---------- explicación inicial ----------
function tour(i){
 const S=[
  {i:'lapiz',t:'Apunta a cada persona que te pide presupuesto',p:'Nombre y de dónde viene. Diez segundos. Los que entran por la web se apuntan solos.'},
  {i:'check',t:'Después de cada visita, marca cómo va',p:'Un toque: visita hecha, presupuesto dado, contratado. Sin escribir nada.'},
  {i:'graf',t:'El móvil hace los números por ti',p:'Y nosotros sabemos qué anuncios te traen trabajo. Tu facturación no la vemos: solo porcentajes.'}
 ];
 if(!REAL)S.push({i:'persona',t:'¿Quién va a usar este móvil?',p:'Para que quede apuntado quién hace cada cosa.'});
 const u=S.length-1,s=S[i],T=$('tour');
 T.innerHTML='<button class="saltar" id="saltar">Saltar</button><div class="il">'+ic(s.i)+'</div><h3>'+s.t+'</h3><p>'+s.p+'</p>'+(!REAL&&i===u?'<div class="chips">'+D.equipo.map(p=>'<button class="chip'+(p===D.yo?' on':'')+'" data-v="'+esc(p)+'">'+esc(p)+'</button>').join('')+'</div>':'')+'<div class="puntos">'+S.map((_,k)=>'<i'+(k===i?' class="on"':'')+'></i>').join('')+'</div><button class="big" id="tsig">'+(i===u?'Empezar':'Siguiente')+'</button>';
 T.classList.add('on');
 const fin=()=>{D.tour=1;guarda();T.classList.remove('on');vista()};
 $('saltar').onclick=fin;
 $('tsig').onclick=()=>{if(i<u)tour(i+1);else fin()};
 T.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{T.querySelectorAll('.chip').forEach(o=>o.classList.remove('on'));c.classList.add('on');D.yo=c.dataset.v;guarda()});
}

// ---------- arranque ----------
function sinAcceso(msg){
 $('v').innerHTML='<div class="okgrande"><div class="ci" style="background:var(--am);color:var(--or)">'+ic('llave')+'</div><h3>'+msg+'</h3><p class="sub">Ábrela desde el enlace personal que te hemos mandado por WhatsApp o por correo. Si no lo encuentras, escríbenos y te lo volvemos a mandar.</p></div>';
 $('tit').textContent='Tus contactos';$('sub').textContent='';document.querySelector('nav').style.display='none';$('yo').style.display='none';
}
async function arranca(){
 if(!REAL){let d=lsg(K,null);D=d&&d.L?d:demo();vista();if(!D.tour)tour(0);return}
 const m=location.hash.match(/k=([A-Za-z0-9_-]{20,})/);
 TOKEN=m?m[1]:(lsg(K+'-token','')||'');
 if(!TOKEN){sinAcceso('Esta página es privada');return}
 lss(K+'-token',TOKEN);
 const copia=lsg(K+'-copia',null);
 D={yo:copia?copia.yo:'',equipo:copia?copia.equipo:[],rol:copia?copia.rol:'',media:LOCAL.media||0,tour:LOCAL.tour||0,L:copia?copia.L:[]};
 if(copia){vista()}else{$('v').innerHTML='<div class="vacio">'+ic('nube')+'Cargando tus contactos…</div>'}
 try{
  const yo=await rpc('crm_yo',{p_token:TOKEN});
  if(!yo.ok){try{localStorage.removeItem(K+'-token');localStorage.removeItem(K+'-copia')}catch(e){}sinAcceso('Este enlace ya no vale');return}
  D.yo=yo.nombre;D.rol=yo.rol;D.equipo=yo.equipo||[yo.nombre];
  if(!COLA.length){const L=await rpc('crm_listar',{p_token:TOKEN});D.L=L.map(deServidor)}
  guarda();vista();vaciaCola();capSync();
  if(!D.tour)tour(0);
 }catch(e){
  if(copia){aviso('Sin conexión. Te enseño lo último que había.','nube')}
  else $('v').innerHTML='<div class="vacio">'+ic('nube')+'No hay conexión ahora mismo. Prueba en un momento.</div>';
 }
 setInterval(()=>{if(document.visibilityState==='visible'){vaciaCola();recarga(true);capSync()}},60000);
}
capCarga();
arranca();
})();
