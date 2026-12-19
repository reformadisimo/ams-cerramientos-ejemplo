// Tarifa de AMS compartida por las dos páginas del Plan Renove.
window.amsPrecioRenove = function (element) {
  let finish, timer, revision=0, controller;
  const euro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
  return function (windows, grant) {
    finish?.();
    element.amsQuote = null;
    clearTimeout(timer);
    controller?.abort();
    const current=++revision;
    element.hidden=true;
    element.replaceChildren();
    if(!windows.length || windows.some(w=>!w || !w.width || !w.height || !w.count))return;
    const items=windows.map(({width:w,height:h,count:n,door,motor})=>({
      tipo:door?'balconera':'ventana',n,hab:'',w:Math.round(w),h:Math.round(h),
      hojas:door||w<=100?1:w<=170?2:3,mat:'pvc',gama:'confort',col:'blanco',
      vid:'doble',pers:motor?'motor':'no',mosq:'no',fijo:'no',umbral:false,elev:false,aper:[]
    }));
    element.hidden=false;
    element.textContent='Calculando el precio instalado…';
    function unavailable(){
      if(current===revision)element.textContent='Necesitamos confirmar el precio de esta selección. Pide un presupuesto sin compromiso.';
    }
    element.amsQuote = new Promise(resolve => { finish = resolve; });
    const done = finish;
    timer=setTimeout(async()=>{
      const request=controller=new AbortController();
      const timeout=setTimeout(()=>request.abort(),9000);
      try{
        const response=await fetch('/api/configurador',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items}),signal:request.signal});
        if(!response.ok)return unavailable();
        const quote=await response.json();
        if(current!==revision)return;
        if(quote.hay_presupuestar || !(quote.total>0) || !Number.isFinite(+quote.total))return unavailable();
        const price=Math.round(quote.total),aid=Math.round(grant);
        if(aid>price)return unavailable();
        element.replaceChildren();
        const line=(label,value)=>{
          const row=document.createElement('span'),number=document.createElement('strong');
          row.style.cssText='display:flex;justify-content:space-between;gap:8px;align-items:baseline';
          number.style.whiteSpace='nowrap';
          number.textContent=value;
          row.append(label,number);
          element.append(row);
        };
        line('Precio instalado con IVA',euro.format(price));
        if(aid){
          line('Ayuda estimada','−'+euro.format(aid));
          line('Coste si se concede',euro.format(price-aid));
        }
        const note=document.createElement('small');
        note.textContent='Precio orientativo para PVC blanco con doble cristal.'+(aid?' La ayuda se cobra después, si se concede.':'');
        element.append(note);
        done({price, aid});
      }catch{unavailable();}finally{done();clearTimeout(timeout);}
    },350);
  };
};
