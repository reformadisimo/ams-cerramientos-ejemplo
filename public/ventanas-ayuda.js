/* Calculadora de la ayuda Plan Renove (ams·v237). Ayuda = 120 €/m² de cristal + 40 € por motor de persiana, máximo 3.000 €. */
(function () {
  var TIPOS = [
    { id: 'peq', nombre: 'Baño o cocina pequeña', med: '60 × 90 cm', w: 60, h: 90 },
    { id: 'una', nombre: 'Ventana de 1 hoja', med: '80 × 120 cm', w: 80, h: 120 },
    { id: 'dos', nombre: 'Ventana de 2 hojas', med: '120 × 120 cm', w: 120, h: 120 },
    { id: 'gra', nombre: 'Ventana grande de 2 hojas', med: '150 × 130 cm', w: 150, h: 130 },
    { id: 'tre', nombre: 'Ventanal de 3 hojas', med: '200 × 130 cm', w: 200, h: 130 },
    { id: 'bal', nombre: 'Balconera o puerta de terraza', med: '90 × 220 cm', w: 90, h: 220 },
    { id: 'med', nombre: 'Tengo las medidas exactas', med: 'ancho × alto', w: 0, h: 0 }
  ];
  var CRISTAL = 0.72, EUR_M2 = 120, EUR_MOTOR = 40, TOPE = 3000, MIN_M2 = 2;
  var filas = [{ tipo: 'dos', n: 3, ancho: 120, alto: 120, motor: false }];
  var cont = document.getElementById('filas');
  var euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
  var dec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  var WA = 'https://wa.me/34639788220?text=';

  function tipo(id) { for (var i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i]; return TIPOS[2]; }
  function medidas(f) { var t = tipo(f.tipo); return t.id === 'med' ? { w: f.ancho, h: f.alto } : { w: t.w, h: t.h }; }

  function pintar() {
    cont.innerHTML = '';
    filas.forEach(function (f, i) {
      var d = document.createElement('div'); d.className = 'fila';
      var opts = TIPOS.map(function (t) { return '<option value="' + t.id + '"' + (t.id === f.tipo ? ' selected' : '') + '>' + t.nombre + (t.w ? ' · ' + t.med : '') + '</option>'; }).join('');
      d.innerHTML =
        '<label class="f-tipo"><span>Tipo de ventana</span><select data-i="' + i + '" data-k="tipo">' + opts + '</select></label>' +
        '<div class="f-n"><span>Cuántas</span><div class="step"><button type="button" data-i="' + i + '" data-a="menos" aria-label="Quitar una">−</button><output>' + f.n + '</output><button type="button" data-i="' + i + '" data-a="mas" aria-label="Añadir una">+</button></div></div>' +
        (f.tipo === 'med' ? '<div class="f-med"><label><span>Ancho (cm)</span><input type="number" inputmode="numeric" min="30" max="400" value="' + f.ancho + '" data-i="' + i + '" data-k="ancho"></label><label><span>Alto (cm)</span><input type="number" inputmode="numeric" min="30" max="300" value="' + f.alto + '" data-i="' + i + '" data-k="alto"></label></div>' : '') +
        '<label class="f-motor"><input type="checkbox" data-i="' + i + '" data-k="motor"' + (f.motor ? ' checked' : '') + '> Con persiana motorizada <small>(+40 € por ventana)</small></label>' +
        (filas.length > 1 ? '<button type="button" class="quitar" data-i="' + i + '" data-a="borrar">Quitar esta línea</button>' : '');
      cont.appendChild(d);
    });
  }

  function calcular() {
    var m2 = 0, motores = 0, uds = 0;
    filas.forEach(function (f) {
      var m = medidas(f); var a = (m.w / 100) * (m.h / 100) * CRISTAL;
      if (isFinite(a) && a > 0) m2 += a * f.n;
      if (f.motor) motores += f.n; uds += f.n;
    });
    var bruto = m2 * EUR_M2 + motores * EUR_MOTOR, ayuda = Math.min(TOPE, bruto);
    var out = document.getElementById('importe'), frm = document.getElementById('formula'), av = document.getElementById('aviso');
    av.hidden = true; av.textContent = '';
    if (m2 < MIN_M2) {
      out.textContent = '—';
      frm.textContent = dec.format(m2) + ' m² de cristal en ' + uds + ' ventana' + (uds === 1 ? '' : 's');
      av.textContent = 'La ayuda pide un mínimo de ' + MIN_M2 + ' m² de cristal en total. Añade alguna ventana más.'; av.hidden = false;
      return;
    }
    out.textContent = euros.format(ayuda);
    frm.textContent = uds + ' ventana' + (uds === 1 ? '' : 's') + ' · ' + dec.format(m2) + ' m² de cristal × ' + EUR_M2 + ' €/m²' + (motores ? ' + ' + motores + ' motor' + (motores === 1 ? '' : 'es') + ' × ' + EUR_MOTOR + ' €' : '');
    if (bruto > TOPE) { av.textContent = 'Con esas ventanas llegarías al tope de ' + euros.format(TOPE) + ' por actuación.'; av.hidden = false; }
    var txt = 'Hola, AMS Cerramientos. He calculado en vuestra web la ayuda del Plan Renove: ' + uds + ' ventana' + (uds === 1 ? '' : 's') + ', unos ' + dec.format(m2) + ' m² de cristal, ayuda orientativa de ' + euros.format(ayuda) + '. Quiero pedir la medición gratis.';
    document.getElementById('pedir-resultado').setAttribute('href', WA + encodeURIComponent(txt));
    document.getElementById('pedir-resultado').setAttribute('target', '_blank');
    document.getElementById('pedir-resultado').setAttribute('rel', 'noopener');
  }

  cont.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var i = +b.getAttribute('data-i'), a = b.getAttribute('data-a');
    if (a === 'mas') filas[i].n = Math.min(30, filas[i].n + 1);
    else if (a === 'menos') filas[i].n = Math.max(1, filas[i].n - 1);
    else if (a === 'borrar') filas.splice(i, 1);
    pintar(); calcular();
  });
  cont.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-k'); if (!k) return; var i = +t.getAttribute('data-i');
    if (k === 'motor') filas[i].motor = t.checked;
    else if (k === 'tipo') { filas[i].tipo = t.value; pintar(); }
    else filas[i][k] = Math.max(30, Math.min(400, +t.value || 0));
    calcular();
  });
  cont.addEventListener('input', function (e) {
    var t = e.target, k = t.getAttribute('data-k');
    if (k === 'ancho' || k === 'alto') { filas[+t.getAttribute('data-i')][k] = +t.value || 0; calcular(); }
  });
  document.getElementById('anadir').addEventListener('click', function () {
    filas.push({ tipo: 'una', n: 1, ancho: 100, alto: 120, motor: false }); pintar(); calcular();
  });

  /* Vídeo de la portada: se mueve solo salvo que la persona prefiera menos movimiento. */
  var film = document.getElementById('luz'), boton = document.getElementById('control-luz');
  if (film && boton) {
    var red = window.matchMedia('(prefers-reduced-motion: reduce)');
    var est = function () { boton.textContent = film.paused ? 'Ver vídeo' : 'Pausar vídeo'; };
    boton.hidden = false;
    boton.addEventListener('click', function () { if (film.paused) film.play().catch(est); else film.pause(); });
    film.addEventListener('play', est); film.addEventListener('pause', est);
    red.addEventListener('change', function () { if (red.matches) film.pause(); });
    if (!red.matches) film.play().catch(est);
  }
  pintar(); calcular();
})();
