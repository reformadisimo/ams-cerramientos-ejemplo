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
  var dentro = false, vivo = { m2: 0, motores: 0, uds: 0, ayuda: 0, ok: false }, parte = 'perfil';
  var cont = document.getElementById('filas');
  var euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
  var dec = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  var WA = 'https://wa.me/34639788220?text=';

  function tipo(id) { for (var i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i]; return TIPOS[2]; }
  function medidas(f) { var t = tipo(f.tipo); return t.id === 'med' ? { w: f.ancho, h: f.alto } : { w: t.w, h: t.h }; }

  function ayudaUna(t) {
    if (!t.w) return '';
    var m2 = t.w * t.h / 10000 * CRISTAL, e = Math.round(m2 * EUR_M2);
    return '<em class="ayu"><i>' + dec.format(Math.round(m2 * 100) / 100) + ' m² de cristal</i><strong>≈ ' + euros.format(e) + '</strong></em>';
  }
  function icono(id) {
    var d = { peq: [20, 14, 24, 20, 1], una: [22, 8, 20, 32, 1], dos: [12, 10, 40, 28, 2], gra: [8, 8, 48, 32, 2], tre: [4, 10, 56, 28, 3], bal: [18, 2, 28, 44, 1], med: [10, 10, 44, 28, 1] }[id];
    var x = d[0], y = d[1], w = d[2], h = d[3], n = d[4], g = '';
    for (var k = 1; k < n; k++) g += '<line x1="' + (x + w * k / n) + '" y1="' + y + '" x2="' + (x + w * k / n) + '" y2="' + (y + h) + '"/>';
    var ex = id === 'med' ? '<path d="M10 6h44M10 4v4M54 4v4M6 10v28M4 10h4M4 38h4" />' : '';
    return '<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5"/>' + g + ex + '</svg>';
  }

  var auto = true;
  function vista(d) {
    dentro = d;
    cont.querySelectorAll('.tipos').forEach(function (g) { g.classList.toggle('dentro', dentro); });
    cont.querySelectorAll('button[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === 'dentro') === dentro)); });
  }
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    setInterval(function () { if (auto && !document.hidden) vista(!dentro); }, 3000);
  }
  function pintar() {
    cont.innerHTML = '';
    filas.forEach(function (f, i) {
      var d = document.createElement('div'); d.className = 'fila';
      var cards = TIPOS.map(function (t) { return '<button type="button" class="tipo' + (t.id === f.tipo ? ' on' : '') + '" data-i="' + i + '" data-t="' + t.id + '" aria-pressed="' + (t.id === f.tipo) + '">' + '<span class="ph"><img class="fuera" src="/img/obras/mini/' + t.id + '.webp" alt="' + t.nombre + '" width="360" height="270" loading="lazy"><img class="dentro" src="/img/cfg/perfil-pvc-confort.webp" alt="" width="274" height="274" loading="lazy">' + ayudaUna(t) + '</span>' + '<b>' + t.nombre + '</b><small>' + t.med + '</small></button>'; }).join('');
      d.innerHTML =
        '<div class="f-tipo"><span>Tipo de ventana</span><div class="vista" role="group" aria-label="Cómo ver las ventanas"><button type="button" data-v="fuera" aria-pressed="' + (!dentro) + '">Por fuera</button><button type="button" data-v="dentro" aria-pressed="' + dentro + '">Por dentro</button></div><div class="tipos' + (dentro ? ' dentro' : '') + '">' + cards + '</div></div>' +
        '<div class="f-n"><span>Cuántas</span><div class="step"><button type="button" data-i="' + i + '" data-a="menos" aria-label="Quitar una">−</button><output>' + f.n + '</output><button type="button" data-i="' + i + '" data-a="mas" aria-label="Añadir una">+</button></div></div>' +
        (f.tipo === 'med' ? '<div class="f-med"><label><span>Ancho (cm)</span><input type="number" inputmode="numeric" min="30" max="400" value="' + f.ancho + '" data-i="' + i + '" data-k="ancho"></label><label><span>Alto (cm)</span><input type="number" inputmode="numeric" min="30" max="300" value="' + f.alto + '" data-i="' + i + '" data-k="alto"></label></div>' : '') +
        '<label class="f-motor"><input type="checkbox" data-i="' + i + '" data-k="motor"' + (f.motor ? ' checked' : '') + '> Con persiana motorizada <small>(+40 € por ventana)</small></label>' +
        (filas.length > 1 ? '<button type="button" class="quitar" data-i="' + i + '" data-a="borrar">Quitar esta línea</button>' : '');
      cont.appendChild(d);
    });
  }

  var RX = {
    perfil: ['El perfil: la estructura', 'Este es un corte real del perfil Kömmerling 76 AD Xtrem que montamos. Por dentro tiene varias cámaras y aloja el cristal. La ayuda no se calcula por el perfil, pero es lo que sostiene todo lo demás.'],
    cristal: ['El cristal: lo que mide la ayuda', 'La ayuda se calcula por metros cuadrados de cristal: 120 € por m². Un cristal con cámara y capa de bajo emisivo hace de barrera entre el interior y la calle. De serie lleva doble cristal 4/16/4; si quieres más aislamiento, se puede pedir. Es una ilustración genérica de cómo es por dentro.'],
    persiana: ['La persiana: 40 € más por motor', 'Si tu persiana lleva motor eléctrico, cada motor suma 40 € a la ayuda. Márcalo en el cálculo, en cada ventana que lo lleve, y se suma solo.']
  };
  function rayos() {
    var v = document.getElementById('rx-v'); if (!v) return;
    var t;
    if (!vivo.uds) t = 'Tu cálculo: añade ventanas arriba y verás aquí tus cifras.';
    else if (parte === 'cristal') t = 'Tu cálculo: ' + dec.format(Math.round(vivo.m2 * 10) / 10) + ' m² de cristal × ' + EUR_M2 + ' € = ' + euros.format(Math.round(vivo.m2 * EUR_M2)) + (vivo.ok ? '' : ' (aún por debajo del mínimo de ' + MIN_M2 + ' m²)') + '.';
    else if (parte === 'persiana') t = vivo.motores ? 'Tu cálculo: ' + vivo.motores + ' motor' + (vivo.motores === 1 ? '' : 'es') + ' × ' + EUR_MOTOR + ' € = ' + euros.format(vivo.motores * EUR_MOTOR) + '.' : 'Tu cálculo: ninguna persiana con motor. Si alguna lo lleva, márcalo y suma 40 € por unidad.';
    else t = 'Tu cálculo: ' + vivo.uds + ' ventana' + (vivo.uds === 1 ? '' : 's') + ' con ' + dec.format(Math.round(vivo.m2 * 10) / 10) + ' m² de cristal en total.';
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

  /* Ahorro en %: precio orientativo del configurador (PVC blanco, doble cristal, con IVA) frente a la ayuda. */
  var ahT = 0, ahN = 0;
  function ahorro(ayuda) {
    var el = document.getElementById('ahorro'); if (!el) return;
    clearTimeout(ahT); var mi = ++ahN;
    var items = [];
    filas.forEach(function (f) {
      var m = medidas(f); if (!(m.w > 0 && m.h > 0) || !(f.n > 0)) return;
      var bal = f.tipo === 'bal';
      items.push({ tipo: bal ? 'balconera' : 'ventana', n: f.n, hab: '', w: Math.round(m.w), h: Math.round(m.h), hojas: bal || m.w <= 100 ? 1 : (m.w <= 170 ? 2 : 3), mat: 'pvc', gama: 'confort', col: 'blanco', vid: 'doble', pers: f.motor ? 'motor' : 'no', mosq: 'no', fijo: 'no', umbral: false, elev: false, aper: [] });
    });
    if (!items.length) { el.hidden = true; return; }
    ahT = setTimeout(function () {
      fetch('/api/configurador', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (mi !== ahN) return;
          if (!j || !(j.total > 0) || j.hay_presupuestar) { el.hidden = true; return; }
          var pct = Math.round(Math.min(ayuda, j.total) / j.total * 100), paga = Math.max(0, Math.round(j.total - ayuda));
          el.innerHTML = '<strong>Ahorras ≈ ' + pct + ' %</strong> sobre el precio de tus ventanas: costarían unos ' + euros.format(Math.round(j.total)) + ' y pagarías unos ' + euros.format(paga) + '. <small>Precio orientativo con IVA, PVC blanco con doble cristal, instalado. La ayuda cubre 120 € por m² de cristal, así que siempre pones la mayor parte.</small>';
          el.hidden = false;
        }).catch(function () { if (mi === ahN) el.hidden = true; });
    }, 350);
  }
  function calcular() {
    var m2 = 0, motores = 0, uds = 0;
    filas.forEach(function (f) {
      var m = medidas(f); var a = (m.w / 100) * (m.h / 100) * CRISTAL;
      if (isFinite(a) && a > 0) m2 += a * f.n;
      if (f.motor) motores += f.n; uds += f.n;
    });
    var bruto = m2 * EUR_M2 + motores * EUR_MOTOR, ayuda = Math.min(TOPE, bruto);
    vivo = { m2: m2, motores: motores, uds: uds, ayuda: ayuda, ok: m2 >= MIN_M2 }; rayos();
    var out = document.getElementById('importe'), frm = document.getElementById('formula'), av = document.getElementById('aviso');
    av.hidden = true; av.textContent = '';
    if (m2 < MIN_M2) {
      var ah0 = document.getElementById('ahorro'); if (ah0) ah0.hidden = true; ahN++;
      out.textContent = '—';
      frm.textContent = dec.format(m2) + ' m² de cristal en ' + uds + ' ventana' + (uds === 1 ? '' : 's');
      av.textContent = 'La ayuda pide un mínimo de ' + MIN_M2 + ' m² de cristal en total. Añade alguna ventana más.'; av.hidden = false;
      return;
    }
    out.textContent = euros.format(ayuda);
    frm.textContent = uds + ' ventana' + (uds === 1 ? '' : 's') + ' · ' + dec.format(m2) + ' m² de cristal × ' + EUR_M2 + ' €/m²' + (motores ? ' + ' + motores + ' motor' + (motores === 1 ? '' : 'es') + ' × ' + EUR_MOTOR + ' €' : '');
    if (bruto > TOPE) { av.textContent = 'Con esas ventanas llegarías al tope de ' + euros.format(TOPE) + ' por actuación.'; av.hidden = false; }
    ahorro(ayuda);
    var txt = 'Hola, AMS Cerramientos. He calculado en vuestra web la ayuda del Plan Renove: ' + uds + ' ventana' + (uds === 1 ? '' : 's') + ', unos ' + dec.format(m2) + ' m² de cristal, ayuda orientativa de ' + euros.format(ayuda) + '. Quiero pedir la medición gratis.';
    document.getElementById('pedir-resultado').setAttribute('href', WA + encodeURIComponent(txt));
    document.getElementById('pedir-resultado').setAttribute('target', '_blank');
    document.getElementById('pedir-resultado').setAttribute('rel', 'noopener');
  }

  cont.addEventListener('click', function (e) {
    var v = e.target.closest('button[data-v]');
    if (v) { auto = false; vista(v.getAttribute('data-v') === 'dentro'); return; }
    if (e.target.closest('button[data-t]')) auto = false;
    var c = e.target.closest('button[data-t]');
    if (c) { filas[+c.getAttribute('data-i')].tipo = c.getAttribute('data-t'); pintar(); calcular(); return; }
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
