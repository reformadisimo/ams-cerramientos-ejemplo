(function () {
  var EUR_M2=120,EUR_MOTOR=40,vivo={},parte='perfil';
  var euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
  var dec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 4 });
  var RX = {
    perfil: ['El perfil: la estructura', 'Este es un corte real del perfil Kömmerling 76 AD Xtrem que montamos. Por dentro tiene varias cámaras y aloja el cristal. La ayuda no se calcula por el perfil, pero es lo que sostiene todo lo demás.'],
    cristal: ['El cristal: lo que mide la ayuda', 'La ayuda se calcula por metros cuadrados de cristal. La cuantía general es de 120 €/m² y en las zonas especiales es de 180 €/m². Un cristal con cámara y capa de bajo emisivo hace de barrera entre el interior y la calle. De serie lleva doble cristal 4/16/4; si quieres más aislamiento, se puede pedir. Es una ilustración genérica de cómo es por dentro.'],
    persiana: ['La persiana: 40 € más por motor', 'Si tu persiana lleva motor eléctrico, cada motor suma 40 € a la ayuda. Márcalo en el cálculo, en cada ventana que lo lleve, y se suma solo.']
  };
  function rayos() {
    var v = document.getElementById('rx-v'); if (!v) return;
    var t;
    if (!vivo.uds) t = 'Tu cálculo: añade ventanas arriba y verás aquí tus cifras.';
    else if (vivo.incompleto) t='Revisa las medidas de tus ventanas para ver el cálculo.';
    else if (vivo.fuera) t='Esta ayuda solo se aplica a viviendas de la Comunidad de Madrid.';
    else if (!vivo.ok) t='El mínimo de vidrio sustituido es de 2 m².';
    else if (parte === 'cristal') t = 'Tu cálculo: ' + dec.format(vivo.m2) + ' m² de cristal × ' + EUR_M2 + ' € = ' + euros.format(Math.round(vivo.m2 * EUR_M2)) + '.';
    else if (parte === 'persiana') t = vivo.motores ? 'Tu cálculo: ' + vivo.motores + ' motor' + (vivo.motores === 1 ? '' : 'es') + ' × ' + EUR_MOTOR + ' € = ' + euros.format(vivo.motores * EUR_MOTOR) + '.' : 'Tu cálculo: ninguna persiana con motor. Si alguna lo lleva, márcalo y suma 40 € por unidad.';
    else t = 'Tu cálculo: ' + vivo.uds + ' ventana' + (vivo.uds === 1 ? '' : 's') + ' con ' + dec.format(vivo.m2) + ' m² de cristal en total.';
    v.textContent = t;
  }
  var rx = document.getElementById('rayos');
  if (rx) rx.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]'); if (!b) return;
    parte = b.getAttribute('data-p');
    rx.querySelectorAll('button[data-p]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
    ['perfil', 'cristal', 'persiana'].forEach(function (k) { document.getElementById('rx-' + k).classList.toggle('on', k === parte); });
    document.getElementById('rx-t').textContent = RX[parte][0]; document.getElementById('rx-p').textContent = RX[parte][1];
    rayos();
  });

  let started=false,completed=false;
  window.contadoresRenove(document.getElementById('filas'),function(data,interacted){vivo=data;EUR_M2=data.tarifa;rayos();
    if(!interacted||!window.amsEvento)return;
    const event=name=>window.amsEvento('ams_renove_'+name,{landing_variant:'A',cta_location:'calculator',pagina:location.pathname});
    if(!started){event('calculator_start');started=true;}
    if(data.ok&&!completed){event('calculator_valid_result');completed=true;}});
  /* Vídeo de la portada: se mueve solo salvo que la persona prefiera menos movimiento. */
  var film = document.getElementById('luz'), boton = document.getElementById('control-luz');
  if (film && boton) {
    var red = window.matchMedia('(prefers-reduced-motion: reduce)');
    var est = function () { boton.textContent = film.paused ? 'Ver vídeo' : 'Pausar vídeo'; };
    boton.hidden = false;
    boton.addEventListener('click', function () { if (film.paused) film.play().catch(est); else film.pause(); });
    film.addEventListener('play', est); film.addEventListener('pause', est);
    red.addEventListener('change', function () { if (red.matches) film.pause(); });
    if (!red.matches && !navigator.connection?.saveData && !matchMedia('(max-width: 760px)').matches) film.play().catch(est);
  }

})();
