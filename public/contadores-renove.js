// Cada modelo mantiene su cantidad. Las dos páginas comparten cálculo y tarifa.
window.contadoresRenove = function(root, report) {
  const byId=id=>document.getElementById(id);
  const zone=byId('zone'), variantB=!!zone;
  const money=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
  const decimal=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2});
  const quote=window.amsPrecioRenove?.(byId(variantB?'precio':'ahorro')) || (()=>{});
  const models=[
    ['peq','Baño / cocina',60,90],['una','1 hoja',80,120],['dos','2 hojas',120,120],
    ['gra','2 hojas grandes',150,130],['tre','Ventanal',200,130],['bal','Balconera',90,220]
  ];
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
      `<button type="button" class="rc-photo" aria-label="Sumar una ventana de ${name}"><img width="360" height="270" loading="lazy" src="/img/obras/mini/${id}.webp" alt=""><b>${name}</b><small>${w} × ${h} cm</small></button>`)+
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
    if(!manual)card.querySelector('.rc-photo').onclick=()=>change(1);
    qty.onchange=()=>change(0);
    card.oninput=()=>update(true);
    select.onchange=()=>update(true);
    return entry;
  }
  models.forEach(args=>make(...args));
  function extra(){return make(null,'Medida '+(entries.length-5),0,0);}
  extra();
  root.querySelector('.rc-new').onclick=()=>{const row=extra();row.card.querySelector('input').focus();update(false);};
  function update(interacted){
    let area=0,count=0,motors=0,incomplete=false,glassOnly=false;
    const items=[],lines=[];
    for(const e of entries){
      const n=Math.max(0,Math.min(100,Math.floor(+e.qty.value)));
      e.minus.disabled=n===0;e.plus.disabled=n===100;
      e.card.classList.toggle('rc-active',n>0);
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
      lines.push(n+' × '+label+(m?' ('+m+(m===1?' motor':' motores')+')':''));
      if(n>m)items.push({width,height,count:n-m,door:e.id==='bal',motor:false});
      if(m)items.push({width,height,count:m,door:e.id==='bal',motor:true});
    }
    const outside=zone?.value==='outside',special=zone?.value==='special';
    area=Math.round(area*1e8)/1e8;
    const valid=!outside&&!incomplete&&area>=2;
    const aid=valid?Math.min(3000,area*(special?180:120)+motors*40):0;
    const amount=money.format(aid), units=count+(count===1?' ventana':' ventanas');
    const hint=!count?'Pulsa + debajo de cada foto para empezar.':incomplete?'Revisa las medidas introducidas.':outside?'Esta ayuda solo se aplica en la Comunidad de Madrid.':!valid?'El mínimo es 2 m² de vidrio. Llevas '+decimal.format(area)+' m².':'';
    motorsBox.hidden=!count;
    motorsBox.querySelector('summary').textContent=motors?'Persianas con motor · '+motors:'¿Quieres persianas con motor?';
    total.textContent=units+(valid?' · '+amount+' de ayuda estimada':'')+' ↓';
    total.hidden=!count;
    byId(variantB?'amount':'importe').textContent=valid||!count?amount:'—';
    byId(variantB?'amount-copy':'formula').textContent=hint||units+' · '+decimal.format(area)+' m² de vidrio'+(motors?' · '+motors+(motors===1?' motor':' motores'):'');
    quote(valid&&!glassOnly?items:[],aid);
    const message='Hola, AMS. Quiero pedir presupuesto y una medición gratuita.'+(count&&!incomplete?' Mi selección: '+lines.join(', ')+'.'+(valid?' Ayuda orientativa: '+amount+'.':''):'');
    document.querySelectorAll('#pedir-resultado,.wa-link').forEach(link=>link.href='https://wa.me/34639788220?text='+encodeURIComponent(message));
    if(variantB){
      byId('zone-note').hidden=!special;
      byId('count').textContent=count;byId('area').textContent=decimal.format(area)+' m²';byId('motors').textContent=motors;
      byId('price-note').hidden=!glassOnly||!valid;
      byId('eligibility').hidden=!valid;
      byId('eligibility').textContent=aid===3000?'Has alcanzado el máximo de ayuda por actuación.':'La medición permite confirmar el presupuesto y preparar la solicitud.';
      const sticky=byId('sticky-cta');
      sticky.href=count?'#resultado':'#ayuda';
      sticky.textContent=count?units+(valid?' · '+amount:'')+' · Ver detalle':'Calcular mi ayuda →';
    }else{
      byId('aviso').hidden=aid!==3000;byId('aviso').textContent='Has alcanzado el máximo de 3.000 € por actuación.';
    }
    report({uds:count,m2:area,motores:motors,ayuda:aid,ok:valid},interacted);
  }
  if(zone)zone.onchange=()=>update(true);
  document.querySelectorAll('[data-example]').forEach(button=>button.onclick=()=>{
    for(const e of entries){e.qty.value=e.id==='dos'?button.dataset.example:0;e.select.value='0';}
    update(false);
    if(button.dataset.motor==='1')entries[2].select.value=button.dataset.example;
    update(true);byId('resultado').focus();
  });
  update(false);
};
