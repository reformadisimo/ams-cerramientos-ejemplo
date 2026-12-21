// Cada modelo mantiene su cantidad. Las dos páginas comparten cálculo y tarifa.
window.contadoresRenove = function(root, report) {
  const byId=id=>document.getElementById(id);
  const zone=byId('zone'), variantB=root.id==='rows';
  const money=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
  const decimal=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
  const precision=new Intl.NumberFormat('es-ES',{maximumFractionDigits:6});
  const surface=area=>area<2&&area>=1.995?precision.format(area):decimal.format(area);
  const quote=window.amsPrecioRenove?.(byId(variantB?'precio':'ahorro')) || (()=>{});
  const models=[
    ['peq','Baño / cocina',60,90],['una','1 hoja',80,120],['dos','2 hojas',120,120],
    ['gra','2 hojas grandes',150,130],['tre','Ventanal',200,130],['bal','Balconera',90,220]
  ];
  // Una segunda obra del mismo tipo. La lupa nunca modifica el presupuesto.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const shots={
    peq:['10','06-despues'],una:['11','02-despues'],dos:['10-despues','04-despues'],
    gra:['09-despues','11-despues'],tre:['01','03'],bal:['04','03-despues']
  };
  const path=key=>'/img/'+(key.includes('-')?'antes-despues/'+key:'obras/ventana-'+key)+'.webp';
  // Las tarjetas usan miniaturas. La lupa mantiene la obra original.
  const thumb=key=>'/img/renove-295/'+path(key).split('/').pop();
  const viewer=document.createElement('dialog');
  viewer.className='rc-viewer';
  viewer.setAttribute('aria-labelledby','rc-view-title');
  viewer.innerHTML=`<header><strong id="rc-view-title"></strong><button type="button" class="rc-close" autofocus aria-label="Cerrar foto">×</button></header>
    <div><img alt=""></div><footer><span aria-live="polite"></span><button type="button" class="rc-detail">Ver perfil</button><button type="button" class="rc-next">Otra foto →</button></footer>`;
  document.body.append(viewer);
  viewer.querySelector('.rc-close').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close();};
  function showPhoto(id,name,w,h,index,detail){
    const show=()=>{
      const img=new Image();
      img.src=detail?profile:path(shots[id][index]);
      img.alt=detail?'Sección de un perfil de PVC con doble vidrio':'Ejemplo instalado de '+name.toLowerCase();
      viewer.classList.toggle('rc-detail-open',detail);
      viewer.querySelector('div').replaceChildren(img);
      byId('rc-view-title').textContent=detail?'Perfil de PVC con doble vidrio':name+' · '+w+' × '+h+' cm aprox.';
      viewer.querySelector('footer span').textContent=detail?'Ejemplo de sección':'Foto '+(index+1)+' de 2';
      viewer.querySelector('.rc-detail').textContent=detail?'Ver ventana':'Ver perfil';
      viewer.querySelector('.rc-next').hidden=detail;
    };
    viewer.querySelector('.rc-next').onclick=()=>{index=1-index;show();};
    viewer.querySelector('.rc-detail').onclick=()=>{detail=!detail;show();};
    show();viewer.showModal();
  }
  // Una tarjeta muestra el corte de PVC. El resto sigue mostrando las obras
  // para poder comparar los modelos sin que se muevan todos a la vez.
  const profile='/img/cfg/perfil-pvc-confort.webp';
  const visible=new Set();
  let active=null,cursor=0,timer=0,paused=reduced.matches||!!navigator.connection?.saveData;
  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.className='rc-motion';
  function endProfile(advance){
    if(!active)return;
    const card=active;
    active=null;
    const zoom=card.querySelector('.rc-zoom');
    card.classList.remove('rc-show-cut');
    zoom.href=path(shots[card.dataset.model][Number(zoom.dataset.index)]);
    if(!advance)return;
    const next=1-Number(zoom.dataset.index);
    const img=new Image();
    const original=path(shots[card.dataset.model][next]);
    img.alt='';img.src=thumb(shots[card.dataset.model][next]);
    img.decode().then(()=>{
      if(paused||active===card||viewer.open||!visible.has(card)||busy(card))return;
      card.querySelector('.rc-frame').replaceChildren(img);
      zoom.href=original;zoom.dataset.index=String(next);
    }).catch(()=>{});
  }
  function busy(card){
    return card.matches('.rc-active,:focus-within')||
      (matchMedia('(hover:hover)').matches&&card.matches(':hover'));
  }
  function schedule(){
    clearTimeout(timer);
    if(paused||document.hidden||viewer.open||!visible.size){
      endProfile(false);return;
    }
    timer=setTimeout(()=>{
      if(active){
        endProfile(true);
      }else{
        const cards=[...grid.children];
        for(let i=0;i<cards.length;i++){
          const card=cards[cursor++%cards.length];
          if(!visible.has(card)||busy(card))continue;
          active=card;
          card.classList.add('rc-show-cut');
          card.querySelector('.rc-zoom').href=profile;
          break;
        }
      }
      schedule();
    },active?2200:1800);
  }
  function setPause(value){
    paused=value;
    toggle.textContent=paused?'Activar fotos':'Pausar fotos';
    schedule();
  }
  toggle.onclick=()=>setPause(!paused);
  reduced.addEventListener('change',()=>{if(reduced.matches)setPause(true);});
  viewer.addEventListener('close',schedule);
  document.addEventListener('visibilitychange',schedule);
  const reveal='IntersectionObserver' in window?new IntersectionObserver(records=>{
    for(const {target:card,intersectionRatio} of records){
      if(intersectionRatio>=.5){
        visible.add(card);
        if(!paused)card.querySelector('.rc-frame').classList.add('rc-enter');
      }else visible.delete(card);
    }
    if(!visible.has(active))endProfile(false);
    schedule();
  },{threshold:[0,.5]}):null;
  function picture(card,id,name,w,h){
    const zoom=card.querySelector('.rc-zoom');
    card.dataset.model=id;
    zoom.onclick=event=>{
      if(!viewer.showModal||event.ctrlKey||event.metaKey||event.shiftKey)return;
      event.preventDefault();
      showPhoto(id,name,w,h,Number(zoom.dataset.index),active===card);
      schedule();
    };
    reveal?.observe(card);
  }
  // El valor accesible y los enlaces son definitivos desde el primer instante.
  const output=byId(variantB?'amount':'importe'), roll=document.createElement('span');
  roll.className='rc-roll';roll.setAttribute('aria-hidden','true');
  output.before(roll);
  let frameId,displayed=0;
  function showAmount(value){
    const target=Math.round(value);
    const final=value===null?'—':money.format(target);
    if(output.textContent===final)return;
    cancelAnimationFrame(frameId);
    output.textContent=final;
    const finish=()=>{roll.hidden=true;output.style.opacity='';displayed=target;};
    if(reduced.matches||!target||!output.getClientRects().length)return finish();
    const start=performance.now(),from=displayed;
    function tick(now){
      const t=Math.max(0,Math.min(1,(now-start)/280));
      if(t===1||reduced.matches)return finish();
      displayed=from+(target-from)*(1-(1-t)**3);
      roll.textContent=money.format(Math.round(displayed));
      roll.hidden=false;output.style.opacity='0';
      frameId=requestAnimationFrame(tick);
    }
    tick(start);
  }
  roll.hidden=true;
  root.classList.add('rc');
  root.innerHTML=`<div class="rc-grid"></div>
    <a class="rc-total" href="#resultado" aria-live="polite"></a>
    <details class="rc-motors" hidden><summary>¿Quieres persianas con motor?</summary>
    <p>Indica cuántas llevan motor en cada modelo. Cada motor elegible suma 40 € a la ayuda.</p><div></div></details>
    <details class="rc-custom"><summary>${variantB?'Conozco los m² de vidrio':'Conozco las medidas exactas'}</summary>
    <p>Usa esta opción solo para ventanas que no hayas contado en las fotos.</p>
    <div></div><button type="button" class="rc-new">+ Otra medida exacta</button></details>`;
  const grid=root.querySelector('.rc-grid'),custom=root.querySelector('.rc-custom'),motorsBox=root.querySelector('.rc-motors');
  const total=root.querySelector('.rc-total'), entries=[];
  function make(id,name,w,h){
    const manual=!id;
    const card=document.createElement('div');
    card.className='rc-card';
    card.innerHTML=(manual?(variantB?'<label>m² de vidrio por ventana<input type="number" min="0.01" max="100" step="0.01" value="1"></label>':'<label>Ancho (cm)<input type="number" min="30" max="400" value="120"></label><label>Alto (cm)<input type="number" min="30" max="400" value="120"></label>'):
      `<button type="button" class="rc-photo" aria-label="Sumar una ventana de ${name}"><span class="rc-frame"><img width="360" height="270" loading="lazy" decoding="async" src="${thumb(shots[id][0])}" alt=""></span><b>${name}</b><small>${w} × ${h} cm</small></button>
       <a class="rc-zoom" href="${path(shots[id][0])}" data-index="0" aria-label="Ampliar foto de ${name}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6m-3 -3v6"/></svg></a>`)+
      `<div class="rc-buttons"><button type="button" aria-label="Quitar una de ${name}">−</button><input type="number" inputmode="numeric" min="0" max="100" value="0" aria-label="Cantidad de ${name}"><button type="button" aria-label="Añadir una de ${name}">+</button></div>`;
    (manual?custom.querySelector('div'):grid).append(card);
    const qty=card.querySelector('.rc-buttons input'),[minus,plus]=card.querySelectorAll('.rc-buttons button');
    const motor=document.createElement('label');
    motor.innerHTML=`<span></span><select aria-label="Motores de ${name}"></select>`;
    motorsBox.querySelector('div').append(motor);
    const select=motor.querySelector('select');
    const entry={id,name,w,h,qty,card,minus,plus,motor,select};
    entries.push(entry);
    function change(delta){qty.value=Math.min(100,Math.max(0,Math.floor(+qty.value)+delta));update(true);}
    minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
    if(!manual){picture(card,id,name,w,h);card.querySelector('.rc-photo').onclick=()=>change(1);}
    qty.onchange=()=>change(0);
    card.oninput=()=>update(true);
    select.onchange=()=>update(true);
    return entry;
  }
  if(reveal){
    const motion=document.createElement('div');
    motion.className='rc-photo-settings';
    motion.append('Ventanas y perfil de PVC',toggle);
    grid.before(motion);
    setPause(paused);
  }
  models.forEach(args=>make(...args));
  function extra(){return make(null,'Medida '+(entries.length-5),0,0);}
  extra();
  root.querySelector('.rc-new').onclick=()=>{const row=extra();row.card.querySelector('input').focus();update(false);};
  function update(interacted){
    if(interacted)discardExample();
    let area=0,count=0,motors=0,incomplete=false,glassOnly=false;
    const items=[],lines=[];
    for(const e of entries){
      const n=Math.max(0,Math.min(100,Math.floor(+e.qty.value)));
      e.minus.disabled=n===0;e.plus.disabled=n===100;
      e.card.classList.toggle('rc-active',n>0);
      if(n&&active===e.card)endProfile(false);
      e.motor.hidden=!n;
      const previous=+e.select.value;
      if(e.select.options.length!==n+1){
        e.select.replaceChildren(...Array.from({length:n+1},(_,i)=>new Option(String(i),String(i))));
        e.select.value=String(Math.min(n,previous));
      }
      if(!n)continue;
      const m=+e.select.value;
      let width=e.w,height=e.h,glass=0,label=e.name;
      if(!e.id){
        const fields=[...e.card.querySelectorAll('label input')];
        if(fields.some(input=>!input.value||!input.validity.valid))incomplete=true;
        if(variantB){glass=+fields[0].value;glassOnly=true;label+=' ('+decimal.format(glass)+' m² de vidrio)';}
        else {width=+fields[0].value;height=+fields[1].value;label+=' ('+width+' × '+height+' cm)';}
      }
      e.motor.querySelector('span').textContent=label+' · '+n+' en total';
      count+=n;motors+=m;area+=n*(glass||width*height*.72/10000);
      lines.push(n+' × '+label+(e.id?' ('+width+' × '+height+' cm)':'')+(m?' ('+m+(m===1?' motor':' motores')+')':''));
      if(n>m)items.push({width,height,count:n-m,door:e.id==='bal',motor:false});
      if(m)items.push({width,height,count:m,door:e.id==='bal',motor:true});
    }
    const outside=zone?.value==='outside',special=zone?.value==='special';
    area=Math.round(area*1e8)/1e8;
    const valid=!outside&&!incomplete&&area>=2;
    const aid=valid?Math.min(3000,area*(special?180:120)+motors*40):0;
    const amount=money.format(aid), units=count+(count===1?' ventana':' ventanas');
    const hint=!count&&variantB?'Añade una ventana con + para ver el precio.':!count?'Pulsa + en cada modelo que tengas. Aquí verás el precio instalado y la ayuda que podrías recibir.':incomplete?'Revisa las medidas introducidas.':outside?'Esta ayuda solo se aplica en la Comunidad de Madrid.':!valid?'Llevas '+surface(area)+' m² de vidrio. El mínimo para la ayuda es 2 m².':'';
    motorsBox.hidden=!count;
    motorsBox.querySelector('summary').textContent=motors?'Persianas con motor · '+motors:'Añadir motores de persiana (opcional)';
    total.textContent=valid?(glassOnly?'Ver ayuda para ':'Ver precio y ayuda para ')+units+' ↓':hint+' ↓';
    total.hidden=!count;
    output.parentElement.hidden=!valid;
    showAmount(valid||!count?aid:null);
    byId(variantB?'amount-copy':'formula').textContent=hint||units+' · '+surface(area)+' m² de vidrio'+(motors?' · '+motors+(motors===1?' motor':' motores'):'');
    const rate=byId('rc-rate');
    rate.hidden=!valid;
    rate.textContent=(special?'180':'120')+' €/m² de vidrio'+(motors?' + 40 € por motor elegible':'')+' · Máx. 3.000 €';
    // El precio sigue siendo útil aunque no se alcance el mínimo de vidrio.
    quote(!incomplete&&!glassOnly?items:[],aid);
    const selection=count&&!incomplete?'\n'+lines.join('\n')+(valid?'\nAyuda orientativa de '+amount+(special?' (zona especial por confirmar)':'')+'.':''):'';
    const message=(document.documentElement.classList.contains('b-plus')
      ? 'Hola, AMS. Quiero saber cuánto podría ahorrar con la ayuda para cambiar mis ventanas.'
      : 'Hola, AMS. Quiero pedir presupuesto y una medición gratuita.')+selection;
    callbackText='Me gustaría que me llamarais para cambiar mis ventanas.'+selection;
    whatsApp='https://wa.me/34654128999?text='+encodeURIComponent(root.dataset.waIntro ? root.dataset.waIntro+selection : message);
    document.querySelectorAll('a[href^="https://wa.me/34654128999"]').forEach(link=>link.href=whatsApp);
    byId('resultado').dataset.resumen=callbackText+(outside?' Fuera de la Comunidad de Madrid.':incomplete?' Medidas pendientes de confirmar.':'');
    summary=count?(valid?units+' · '+amount+' de ayuda':!incomplete&&!outside?surface(area)+' m² de vidrio · Mínimo 2 m²':units+' · Ver detalle'):'';
    updateBar();
    byId('zone-note').hidden=!special;
    if(variantB){
      byId('count').textContent=count;byId('area').textContent=surface(area)+' m²';byId('motors').textContent=motors;
      byId('price-note').hidden=!glassOnly||incomplete;
      byId('eligibility').hidden=aid!==3000;
      byId('eligibility').textContent='Has alcanzado el máximo de ayuda por beneficiario.';
    }else{
      byId('aviso').hidden=aid!==3000;byId('aviso').textContent='Has alcanzado el máximo de 3.000 € por beneficiario.';
    }
    report({uds:count,m2:area,motores:motors,ayuda:aid,ok:valid,tarifa:special?180:120,fuera:outside,incompleto:incomplete},interacted);
  }
  let whatsApp='',callbackText='',summary='',atResult=false;
  const mobile=matchMedia('(max-width:859px)');
  const contact='/contacto#renove';
  document.querySelectorAll('a[href="/contacto"]').forEach(a=>a.href=contact);
  // Solo se transfiere el resumen al abrir el formulario en esta pestaña.
  document.addEventListener('click',e=>{
    if(!e.target.closest('a[href="/contacto#renove"]'))return;
    try{sessionStorage.setItem('ams-renove-contacto',callbackText);}catch{}
  },true);
  function updateBar(){
    const a=variantB?byId('sticky-cta'):document.querySelector('#pbar .pb1');
    if(!a)return;
    const showDetail=summary&&!atResult&&(variantB||mobile.matches);
    if(showDetail){
      a.href='#resultado';a.textContent=summary+' →';
      a.setAttribute('aria-label',summary+'. Ver mi cálculo');
    }else{
      a.removeAttribute('aria-label');
      if(variantB){
        a.href='#ayuda';
        a.textContent=atResult&&summary?'Editar mi selección ↑':'Calcular mi ayuda →';
      }else{
        a.href=document.querySelector('#llamada-renove:not([hidden])')?'#llamada-renove':contact;a.textContent='Pedir presupuesto gratis →';
      }
    }
    if(!variantB){
      const wa=document.querySelector('#pbar .pb2');
      if(wa)wa.href=whatsApp;
    }
  }
  document.addEventListener('DOMContentLoaded',updateBar);
  mobile.addEventListener('change',updateBar);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      atResult=entry.isIntersecting;updateBar();
    },{rootMargin:'0px 0px -80px 0px'}).observe(byId(variantB?'amount-copy':'formula'));
  }
  const undo=byId('rc-undo');
  let saved=null;
  function discardExample(){saved=null;if(undo)undo.hidden=true;}
  if(undo)undo.onclick=()=>{
    if(!saved)return;
    zone.value=saved.zone;
    entries.forEach((e,i)=>e.qty.value=saved.rows[i]?.[0]||0);
    update(false);
    entries.forEach((e,i)=>e.select.value=saved.rows[i]?.[1]||'0');
    update(true);byId('resultado').focus();
  };
  zone.onchange=()=>update(true);
  document.querySelectorAll('[data-example]').forEach(button=>button.onclick=()=>{
    if(!saved&&entries.some(e=>+e.qty.value>0))saved={zone:zone.value,rows:entries.map(e=>[e.qty.value,e.select.value])};
    zone.value='general';
    for(const e of entries){e.qty.value=e.id==='dos'?button.dataset.example:0;e.select.value='0';}
    update(false);
    if(button.dataset.motor==='1')entries[2].select.value=button.dataset.example;
    update(false);undo.hidden=!saved;byId('resultado').focus();
  });
  update(false);
};
