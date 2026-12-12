// Tarifa de AMS compartida por las dos páginas del Plan Renove.
window.amsPrecioRenove = function (element) {
  let timer, revision = 0;
  const euro = new Intl.NumberFormat('es-ES', {style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
  return function (windows, grant) {
    clearTimeout(timer);
    const current = ++revision;
    element.hidden = true;
    element.replaceChildren();
    if (!windows.length || windows.some(w => !w || !w.width || !w.height || !w.count)) return;
    const items = windows.map(({width:w,height:h,count:n,door,motor}) => ({
      tipo:door?'balconera':'ventana',n,hab:'',w:Math.round(w),h:Math.round(h),
      hojas:door||w<=100?1:w<=170?2:3,mat:'pvc',gama:'confort',col:'blanco',
      vid:'doble',pers:motor?'motor':'no',mosq:'no',fijo:'no',umbral:false,elev:false,aper:[]
    }));
    timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/configurador',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items})});
        if (!response.ok) return;
        const quote = await response.json();
        if (current !== revision || quote.hay_presupuestar || !(quote.total > 0) || !Number.isFinite(+quote.total)) return;
        const price = Math.round(quote.total), aid = Math.round(grant);
        if (aid > price) return;
        const line = (label,value) => {
          const row = document.createElement('span'), number = document.createElement('strong');
          row.style.cssText='display:flex;justify-content:space-between;gap:8px;align-items:baseline';
          number.style.whiteSpace='nowrap';
          number.textContent=value;
          row.append(label,number);
          element.append(row);
        };
        line('Precio instalado con IVA',euro.format(price));
        line('Ayuda estimada ('+Math.round(grant/quote.total*100)+' %)', '−'+euro.format(aid));
        line('Coste tras la ayuda',euro.format(price-aid));
        const note=document.createElement('small');
        note.textContent='Estimación para PVC blanco con doble cristal. La ayuda se cobra después, si se concede.';
        element.append(note);
        element.hidden=false;
      } catch { /* La estimación de la ayuda funciona también sin tarifa. */ }
    },350);
  };
};
