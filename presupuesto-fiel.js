const A=window.AMSFiel,$=id=>document.getElementById(id);
let pages=[],rows=[],sourceTotals=[],active=0,selected=-1,original=false,busy=false,id=0,start=null,result=null;
const status=(id,t)=>$(id).textContent=t;
const make=(tag,txt,cls)=>{let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
function makeCanvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function invalid(pageOnly=false){$('finalOK').checked=false;if(!pageOnly)$('sourceCheck').checked=false;if(!pageOnly)pages.forEach(p=>p.ok=false);gate()}
function gate(){const audit=A.audit(rows,sourceTotals);const need=!!rows.length&&(audit.uncertain.length>0||!audit.source);$('sourceCheckWrap').hidden=!need;$('read').disabled=busy||!pages.length||!$('consent').checked; $('generate').disabled=audit.blocked||(need&&!$('sourceCheck').checked)||busy||!pages.length||!pages.every(p=>p.ok&&p.boxes.length)||!result||!$('client').value.trim()||!$('ref').value.trim()||!$('finalOK').checked;status('reviewStatus',pages.length?pages.filter(p=>p.ok).length+' de '+pages.length+' páginas revisadas.':'Carga una oferta para empezar.')}
function recalc(){
 try{result=A.calculate(rows,$('percent').value,$('montaje').value,$('iva').value);$('totals').replaceChildren(make('span','Base '+A.money(result.base)),make('span','IVA '+A.money(result.tax)),make('strong','Total '+A.money(result.total)));}
 catch(e){result=null;status('totals',e.message)}
 const audit=A.audit(rows,sourceTotals);
 status('checks',[audit.mismatch?'La base de origen ('+A.money(A.cents(audit.source.base))+') no coincide con la suma de partidas ('+A.money(audit.cost)+'). Corrige antes de generar.':'',audit.errors.length?audit.errors.length+' partida(s) no coinciden con el importe original. Revisa el coste y el importe original.':'',audit.duplicates.length?'Hay referencias duplicadas en una misma página. Corrige o elimina la repetición.':'',audit.uncertain.length?'Comprueba '+audit.uncertain.length+' partida(s) no contrastadas por la segunda lectura.':'',rows.length&&!audit.source?'El documento no indica una base total comprobable. Confirma los precios con el original.':''].filter(Boolean).join(' '));
 document.querySelectorAll('[data-price]').forEach((e,i)=>e.textContent=result?A.money(result.rows[i].amount):'—');draw();gate();
}
function renderRows(){
 const dest=$('rows');dest.replaceChildren();let options=$('rowChoice'),old=options.value;options.replaceChildren();
 for(const r of rows){
  let option=make('option',r.pos);option.value=r.id;options.append(option);
  let d=make('div',undefined,'listrow');let p=make('input'),q=make('input'),u=make('input'),sale=make('span','—'),del=make('button','×','secondary');
  p.value=r.pos;p.setAttribute('aria-label','Referencia posición');q.type=u.type='number';q.min='0.001';u.min='0';q.step='any';u.step='.01';q.value=r.qty??'';u.value=r.unit??'';q.setAttribute('aria-label','Unidades');u.setAttribute('aria-label','Coste unitario');sale.dataset.price='1';del.setAttribute('aria-label','Quitar partida');
  [p,q,u].forEach((el,i)=>el.oninput=()=>{r[['pos','qty','unit'][i]]=el.value;r.verify=false;if(i===0)option.textContent=el.value;invalid();recalc()});
  del.onclick=()=>{rows=rows.filter(x=>x!==r);for(const pg of pages)pg.boxes=pg.boxes.filter(b=>b.rowId!==r.id);invalid();renderRows();renderPages()};
  d.append(p,q,u,sale,del);if(r.desc)d.append(make('div',r.desc,'desc'));if(r.originalAmount!=null||r.verify===false){let check=make('label','Importe original de esta partida (sin IVA, para contrastar)','desc'),orig=make('input');orig.type='number';orig.step='.01';orig.min='0';orig.value=r.originalAmount??'';orig.oninput=()=>{r.originalAmount=orig.value===''?null:Number(orig.value);r.verify=false;invalid();recalc()};check.append(orig);d.append(check)}dest.append(d);
 }
 if([...options.options].some(o=>o.value===old))options.value=old;
 recalc();
}
function draw(){
 if(!pages[active])return;let p=pages[active],c=$('canvas');c.width=p.src.width;c.height=p.src.height;
 A.render(c,p.src,original?[]:p.boxes,result,selected,!original);
 $('pageOK').checked=p.ok;
}
function renderPages(){
 $('pageButtons').replaceChildren();pages.forEach((p,i)=>{let b=make('button','Pág. '+(i+1)+(p.ok?' ✓':''),'secondary pagebtn'+(i===active?' active':''));b.onclick=()=>{active=i;selected=-1;original=false;renderPages()};$('pageButtons').append(b)});
 $('editor').hidden=!pages.length;$('boxList').replaceChildren();
 const boxes=pages[active]?.boxes||[];
 boxes.forEach((r,i)=>{let b=make('button',i+1+' · '+(r.type==='mask'?'Ocultar':r.type==='unit'?'€/ud.':'Importe')+(r.label?' · '+r.label:''),'secondary'+(selected===i?' active':''));b.onclick=()=>{selected=i;original=false;$('kind').value=r.type;if(r.rowId)$('rowChoice').value=r.rowId;renderPages()};$('boxList').append(b)});
 $('removeBox').disabled=selected<0;$('showOriginal').textContent=original?'Ver cambios':'Ver original';draw();gate();
}
function addPage(c){if(pages.length>=12)throw Error('Máximo 12 páginas.');pages.push({src:c,boxes:[],ok:false})}
async function loadFiles(fileList){
 if(busy)return;busy=true;gate();try{
  for(const f of fileList){ if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
    const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs';
    const doc=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
    try{if(pages.length+doc.numPages>12)throw Error('El PDF supera las 12 páginas permitidas. Divide el documento.');
    for(let i=1;i<=doc.numPages;i++){let p=await doc.getPage(i),v=p.getViewport({scale:1}),v2=p.getViewport({scale:Math.min(3,2400/Math.max(v.width,v.height))}),c=makeCanvas(Math.ceil(v2.width),Math.ceil(v2.height));await p.render({canvasContext:c.getContext('2d'),viewport:v2}).promise;addPage(c);p.cleanup()}}finally{await doc.destroy()}
   }else{const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();let s=Math.min(1,3000/Math.max(img.naturalWidth,img.naturalHeight)),c=makeCanvas(Math.round(img.naturalWidth*s),Math.round(img.naturalHeight*s));c.getContext('2d').drawImage(img,0,0,c.width,c.height);addPage(c)}finally{URL.revokeObjectURL(url)}}
  }
 }catch(e){status('fileStatus',e.message);return}finally{busy=false;invalid();renderPages()}
 status('fileStatus',pages.length+' página(s) cargada(s).');
}
$('pick').onclick=()=>$('files').click();$('cameraBtn').onclick=()=>$('camera').click();
for(let k of ['files','camera'])$(k).onchange=async e=>{await loadFiles([...e.target.files]);e.target.value=''};
document.addEventListener('paste',async e=>{const images=[...(e.clipboardData?.items||[])].filter(x=>x.kind==='file'&&x.type.startsWith('image/')).map(x=>x.getAsFile()).filter(Boolean);if(!images.length)return;e.preventDefault();if(busy){status('fileStatus','Espera a que termine la carga.');return}await loadFiles(images)});
$('sourceCheck').onchange=gate;
$('consent').onchange=gate;
function jpg(c){let s=Math.min(3,2400/Math.max(c.width,c.height)),t=makeCanvas(Math.round(c.width*s),Math.round(c.height*s));t.getContext('2d').drawImage(c,0,0,t.width,t.height);let d=t.toDataURL('image/jpeg',.94);if(d.length>3100000)d=t.toDataURL('image/jpeg',.85);if(d.length>3100000)d=t.toDataURL('image/jpeg',.7);return d}
$('read').onclick=async()=>{
 if(busy||!$('consent').checked)return;if((rows.length||pages.some(p=>p.boxes.length))&&!confirm('¿Sustituir las partidas y los recuadros por una nueva lectura?'))return;
 busy=true;gate();let allRows=[],allBoxes=[],allTotals=[],notices=[];
 try{
  for(let offset=0;offset<pages.length;offset+=1){
   status('aiStatus','Leyendo páginas '+(offset+1)+'–'+Math.min(offset+1,pages.length)+' de '+pages.length+'…');
   let photos=pages.slice(offset,offset+1).map(p=>jpg(p.src));let response=await fetch('/api/leer-fiel',{method:'POST',headers:{'Content-Type':'application/json','X-AMS':'__AMS_TOKEN__'},body:JSON.stringify({photos}),signal:AbortSignal.timeout(60000)});
   let data=await response.json();if(!response.ok)throw Error(data.error||'No se pudo leer la oferta.');
   let local=(data.partidas||[]).map(r=>({id:'r'+(++id),pos:r.pos,desc:r.desc,qty:r.qty,unit:r.unit,originalAmount:r.amount,verify:r.verified===true,page:Number(r.page)+offset}));
   allRows.push(...local);
   for(const b of data.recuadros||[]){let pg=Number(b.page)+offset-1,match=local.find(r=>r.page===pg+1&&r.pos===b.pos);let box=A.normalize({x:b.x,y:b.y,w:b.w,h:b.h,type:b.type,rowId:match?.id,label:b.label});if(box&&pg>=offset&&pg<Math.min(offset+1,pages.length)){if(box.type!=='mask'&&!match)box.type='mask';allBoxes.push({pg,box})}}
   const aligned=A.gridBoxes(pages[offset].src,local,data.grid)||A.positionBoxes(pages[offset].src,local,data.grid);
   if(aligned){const retained=allBoxes.filter(x=>x.pg===offset&&x.box.type==='mask');allBoxes=allBoxes.filter(x=>x.pg!==offset);
   if(data.grid?.kind==='positions'){for(const item of retained){const box=item.box,start=box.y,end=box.y+box.h;
    // Only keep the portion of a suggested commercial mask outside technical bands.
    for(const [a,b] of [[start,Math.min(end,aligned.protectedStart-2)],[Math.max(start,aligned.protectedEnd+2),end]]){if(b-a>=4){const clipped=A.normalize({...box,y:a,h:b-a});if(clipped)allBoxes.push({pg:offset,box:clipped})}}
   }}for(const box of aligned)allBoxes.push({pg:offset,box});notices.push('Tabla alineada con las líneas reales de la captura. Revisa las celdas y cualquier cabecera comercial.')}
   if(data.base!=null||data.iva!=null)allTotals.push({base:data.base,iva:data.iva});notices.push(...(data.avisos||[]));
  }
  if(!allRows.length)throw Error('No se han reconocido partidas. Puedes añadirlas manualmente.');
  rows=allRows;sourceTotals=allTotals;pages.forEach(p=>p.boxes=[]);allBoxes.forEach(({pg,box})=>pages[pg].boxes.push(box));let rate=sourceTotals.filter(t=>t.iva!=null).at(-1)?.iva;if(rate!=null)$('iva').value=rate;
  status('aiStatus','Lectura terminada: '+rows.length+' partidas. Los recuadros son sugerencias; revísalos uno a uno. '+notices.join(' '));
 }catch(e){status('aiStatus',e.message+' Puedes continuar manualmente, sin enviar las páginas.')}finally{busy=false;invalid();renderRows();renderPages()}
};
$('addRow').onclick=()=>{rows.push({id:'r'+(++id),pos:'Pos. '+(rows.length+1),qty:1,unit:'',desc:''});invalid();renderRows()};
$('applyText').onclick=()=>{let x=A.parseInstruction($('instruction').value);if(x.percent!==null)$('percent').value=x.percent;if(x.montaje!==null)$('montaje').value=x.montaje;status('instructionStatus',x.percent===null&&x.montaje===null?'No he identificado un porcentaje ni el precio del montaje. Introduce los campos directamente.':'Revisa los valores aplicados antes de continuar.');invalid();recalc()};
for(let k of ['percent','montaje','iva'])$(k).oninput=()=>{invalid();recalc()};
for(let k of ['client','ref'])$(k).oninput=()=>{invalid(true);gate()};
$('kind').onchange=()=>{if(selected>=0){let b=pages[active].boxes[selected];b.type=$('kind').value;b.rowId=$('rowChoice').value;invalid();renderPages()}};
$('rowChoice').onchange=()=>{if(selected>=0){pages[active].boxes[selected].rowId=$('rowChoice').value;invalid();renderPages()}};
$('removeBox').onclick=()=>{if(selected<0)return;pages[active].boxes.splice(selected,1);selected=-1;invalid();renderPages()};
$('clearSelection').onclick=()=>{selected=-1;renderPages()};
$('showOriginal').onclick=()=>{original=!original;renderPages()};
function point(e){let r=$('canvas').getBoundingClientRect();return {x:Math.max(0,Math.min(1000,(e.clientX-r.left)/r.width*1000)),y:Math.max(0,Math.min(1000,(e.clientY-r.top)/r.height*1000))}}
$('canvas').onpointerdown=e=>{if(original){original=false;draw()}start=point(e);$('canvas').setPointerCapture(e.pointerId)};
$('canvas').onpointermove=e=>{if(!start)return;let p=point(e);draw();let c=$('canvas'),ctx=c.getContext('2d');ctx.strokeStyle='#bd4900';ctx.lineWidth=3;ctx.strokeRect(start.x*c.width/1000,start.y*c.height/1000,(p.x-start.x)*c.width/1000,(p.y-start.y)*c.height/1000)};
$('canvas').onpointercancel=()=>{start=null;draw()};
$('canvas').onpointerup=e=>{if(!start)return;let p=point(e),b=A.normalize({x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y),type:$('kind').value,rowId:$('rowChoice').value,label:''});start=null;if(b){if(b.type!=='mask'&&!rows.some(r=>r.id===b.rowId)){alert('Añade y selecciona primero una partida.');draw();return}if(selected>=0)pages[active].boxes[selected]=b;else{pages[active].boxes.push(b);selected=pages[active].boxes.length-1}invalid();renderPages()}else draw()};
$('pageOK').onchange=()=>{const p=pages[active];if($('pageOK').checked&&!p.boxes.length){$('pageOK').checked=false;alert('Marca primero los datos que haya que ocultar.');return}p.ok=$('pageOK').checked;invalid(true);renderPages()};
$('finalOK').onchange=gate;
function demo(){if(pages.length&&!confirm('¿Sustituir las páginas actuales por el ejemplo?'))return;pages=[];rows=[];sourceTotals=[];active=0;selected=-1;original=false;const c=makeCanvas(1000,1300),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#20374d';ctx.font='bold 34px Arial';ctx.fillText('PROVEEDOR FICTICIO · Oferta interna',40,70);ctx.font='22px Arial';ctx.fillText('Cliente de ejemplo · Ref. INTERNA-34',40,115);ctx.fillText('Pos. 1 · Ventana PVC 1200 × 1200',40,210);ctx.strokeStyle='#20374d';ctx.lineWidth=5;ctx.strokeRect(45,235,220,220);ctx.beginPath();ctx.moveTo(155,235);ctx.lineTo(155,455);ctx.stroke();ctx.font='20px Arial';ctx.fillText('Dos hojas, vidrio 4/16/4 bajo emisivo.',300,265);ctx.fillText('Marco PVC blanco. Apertura oscilobatiente.',300,298);ctx.fillText('2 unidades',300,450);ctx.fillText('250,00 €',590,450);ctx.fillText('500,00 €',810,450);ctx.font='22px Arial';ctx.fillText('Pos. 2 · Balconera PVC 900 × 2200',40,570);ctx.strokeRect(75,595,150,350);ctx.font='20px Arial';ctx.fillText('Una hoja, vidrio doble y herraje de seguridad.',300,640);ctx.fillText('Medidas en milímetros. Color blanco.',300,673);ctx.fillText('1 unidad',300,940);ctx.fillText('450,00 €',590,940);ctx.fillText('450,00 €',810,940);ctx.fillText('BASE 950,00 € · IVA 199,50 € · TOTAL 1.149,50 €',250,1100);addPage(c);rows=[{id:'r'+(++id),pos:'Pos. 1',qty:2,unit:250,desc:'Ventana 1200 × 1200',originalAmount:500,verify:true},{id:'r'+(++id),pos:'Pos. 2',qty:1,unit:450,desc:'Balconera 900 × 2200',originalAmount:450,verify:true}];const B=(x,y,w,h,type,rowId,label)=>({x,y:y/1.3,w,h:h/1.3,type,rowId,label});pages[0].boxes=[B(25,20,950,115,'mask',null,'cabecera de proveedor'),B(580,420,150,42,'unit',rows[0].id,'precio posición 1'),B(800,420,170,42,'amount',rows[0].id,'importe posición 1'),B(580,910,150,42,'unit',rows[1].id,'precio posición 2'),B(800,910,170,42,'amount',rows[1].id,'importe posición 2'),B(230,1070,740,45,'mask',null,'totales anteriores')];sourceTotals=[{base:950,iva:21}];$('client').value='Cliente de prueba';$('ref').value='AMS-DEMO';$('percent').value=20;$('montaje').value=200;$('iva').value=21;status('fileStatus','Ejemplo ficticio cargado.');status('aiStatus','Ejemplo con recuadros de muestra. No se ha llamado a la IA.');invalid();renderRows();renderPages()}
$('demo').onclick=demo;
function brand(sheet){let h=make('div',undefined,'brand'),img=make('img');img.src='logo.png';img.alt='AMS Cerramientos';h.append(img,make('span','AMS Cerramientos · info@amscerramientos.es · 654 12 89 99'));sheet.append(h,make('h2','Presupuesto '+$('ref').value.trim()),make('p',$('client').value.trim()));return h}
function sheet(){let s=make('section',undefined,'sheet');$('output').append(s);brand(s);return s}
$('generate').onclick=()=>{
 gate();if($('generate').disabled)return;$('output').replaceChildren();
 for(const [i,p] of pages.entries()){let s=sheet();let c=makeCanvas(p.src.width,p.src.height);A.render(c,p.src,p.boxes,result);let img=make('img',undefined,'original');img.src=c.toDataURL('image/png');img.alt='Página técnica '+(i+1);s.append(img,make('footer','Página técnica '+(i+1)+' de '+pages.length+' · Presupuesto AMS'));c.width=c.height=0}
 let s=sheet();s.append(make('h2','Resumen de importes'));let table=make('table'),head=make('tr');for(const t of ['Posición','Uds.','Precio unitario','Importe'])head.append(make('th',t));table.append(head);for(const r of result.rows){let tr=make('tr');for(const t of [r.pos,r.qty,A.money(r.unit),A.money(r.amount)])tr.append(make('td',String(t)));table.append(tr)}
 let tr=make('tr');for(const t of ['Montaje','1',A.money(result.installation),A.money(result.installation)])tr.append(make('td',t));table.append(tr);let total=make('div',undefined,'total');total.append(make('p','Base imponible: '+A.money(result.base)),make('p','IVA '+$('iva').value+'%: '+A.money(result.tax)),make('h2','Total: '+A.money(result.total)));s.append(table,total);document.querySelector('main').hidden=true;$('output').style.display='block';$('printbar').hidden=false;scrollTo(0,0)
};
$('back').onclick=()=>{$('output').replaceChildren();$('output').style.display='none';$('printbar').hidden=true;document.querySelector('main').hidden=false;scrollTo(0,0)};$('downloadPDF').onclick=async()=>{if(!$('output').children.length||!result)return;const b=$('downloadPDF');b.disabled=true;status('pdfStatus','Preparando el archivo…');try{const images=[...$('output').querySelectorAll('img.original')].map(img=>img.src);const logoData=await fetch('logo.png').then(r=>r.arrayBuffer());const bytes=await window.AMSPDF.makePDF(window.PDFLib,{logo:logoData,images,client:$('client').value,ref:$('ref').value,result,iva:$('iva').value});const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const link=make('a');link.href=url;link.download='AMS-'+$('ref').value.replace(/[^a-zA-Z0-9_-]/g,'_')+'.pdf';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);status('pdfStatus','PDF generado. Revisa el archivo descargado.')}catch(e){status('pdfStatus','No se pudo guardar el archivo. Puedes usar Imprimir.')}finally{b.disabled=false}};
$('print').onclick=()=>window.print();renderRows();renderPages();
