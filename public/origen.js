/* De dónde viene cada contacto (para saber qué anuncio trae trabajo).
   - Guarda cómo llegó la persona: anuncio de Google (gclid), Facebook/Instagram (fbclid), utm, página de entrada.
   - Sin permiso de cookies solo se guarda durante la visita (sessionStorage); con permiso, 60 días.
   - Cuando alguien deja nombre y teléfono en un formulario, se manda al CRM antes de abrir WhatsApp o el correo.
   - Los clics en WhatsApp y en llamar se cuentan, sin datos personales.
   - Uso desde otras herramientas: window.amsLead({nombre, telefono, correo, zona, trabajo, pide}, 'calculadora'). */
(function () {
  var plus = document.documentElement.classList.contains('b-plus');
  var pagina = location.pathname + (plus ? '?ams_b=plus' : '');
  var K = 'ams-origen-v2', API = '/api/contacto', DIAS = 60;
  var CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  function permiso() { try { var v = JSON.parse(localStorage.getItem('ams-cookies') || 'null'); return !!(v && v.medicion === true); } catch (e) { return false; } }
  function leer() {
    var t = null;
    try { t = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {}
    if (!t) try { var l = JSON.parse(localStorage.getItem(K) || 'null'); if (l && Date.now() - l.t < DIAS * 864e5) t = l; } catch (e) {}
    return t;
  }
  function guardar(o) {
    try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
    if (permiso()) try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
  }
  var o = leer() || {}, q;
  try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  var nuevo = {};
  if (q) CAMPOS.forEach(function (c) { var v = q.get(c); if (v) nuevo[c] = v.slice(0, 300); });
  var ref = document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer.slice(0, 300) : '';
  if (Object.keys(nuevo).length) {
    // un clic nuevo en un anuncio manda sobre lo anterior
    o = nuevo; o.pagina_entrada = pagina; o.referente = ref; o.t = Date.now();
    if (nuevo.fbclid) o.fbc = 'fb.1.' + Date.now() + '.' + nuevo.fbclid;
    guardar(o);
  } else if (!o.t) {
    // sin anuncio ni utm: directo (o la web de la que viene), con la página por la que entró
    o = { pagina_entrada: pagina, referente: ref, t: Date.now() };
    if (!ref) o.fuente = 'directo';
    guardar(o);
  }
  // primer toque de la pestaña: no se pierde al recargar (sin cookies, se borra al cerrar la pestaña)
  try { if (!sessionStorage.getItem('ams-atrib-s')) sessionStorage.setItem('ams-atrib-s', JSON.stringify({ fuente: o.gclid ? 'google-ads' : o.fbclid ? 'meta' : o.utm_source || (o.referente ? 'otra web' : 'directo'), aterrizaje: o.pagina_entrada || pagina })); } catch (e) {}
  window.addEventListener('ams-cookies', function () { if (permiso()) guardar(o); });

  function disp() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'movil' : 'ordenador'; }
  function fbp() { var m = document.cookie.match(/(?:^|;\s*)_fbp=([^;]+)/); return m ? m[1] : ''; }
  function base() {
    var d = {};
    CAMPOS.concat(['pagina_entrada', 'referente', 'fbc']).forEach(function (c) { if (o[c]) d[c] = o[c]; });
    d.pagina_envio = pagina; d.dispositivo = disp(); var f = fbp(); if (f) d.fbp = f;
    return d;
  }
  function enviar(cuerpo) {
    var s = JSON.stringify(cuerpo);
    var medirSolicitud = cuerpo.tipo === 'contacto' && permiso();
    try {
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: s, keepalive: true })
        .then(function (respuesta) {
          if (!medirSolicitud || !respuesta.ok) return;
          return respuesta.json().then(function (resultado) {
            if (resultado.nuevo === true && permiso() && window.amsEvento) {
              window.amsEvento('solicitud_recibida', { canal: cuerpo.canal });
            }
          });
        }).catch(function () {});
    }
    catch (e) { try { navigator.sendBeacon(API, new Blob([s], { type: 'application/json' })); } catch (e2) {} }
  }
  // Para la calculadora, el configurador y el chat
  window.amsLead = function (datos, canal) {
    datos = datos || {};
    if (!datos.nombre || !(datos.telefono || datos.correo)) return;
    var d = base();
    ['nombre', 'telefono', 'correo', 'zona', 'trabajo', 'pide'].forEach(function (c) { if (datos[c]) d[c] = String(datos[c]).slice(0, 600); });
    if (datos.detalle) d.detalle = String(datos.detalle).slice(0, 4000);
    d.canal = canal || 'formulario'; d.tipo = 'contacto';
    try { window.dispatchEvent(new Event('ams-contacto')); } catch (e) {}
    enviar(d);
  };
  window.amsOrigen = function () { return base(); };
  // Después del precio: cuándo quiere hacerlo y pedir la visita (public/agenda.js, se carga solo cuando hace falta)
  // 21-nov-2026 (Ig): fuera de las zonas de Javi no se ofrece visita; se dice claro que no trabajamos allí
  var ZSI = /alcal[aá]|villalbilla|torrej[oó]n|meco|azuqueca|camarma|daganzo|santos de la humosa|anchuelo|corpa|santorcaz|pezuela|nuevo bazt[aá]n|loeches|torres de la alameda|valverde|ajalvir|cabanillas|alovera|chiloeches|marchamalo|villanueva de la torre|quer|yunquera|fontanar|el casar|valdeavero|fresno de torote|serracines|ribatejada|campo real|pozuelo del rey|olmeda|coslada|san fernando|mejorada|velilla|alcobendas|san sebasti[aá]n de los reyes|algete|cobe[ñn]a|san agust[ií]n|guadalix|^guadalajara$|guadalajara capital|pioz|el pozo/, ZDUDA = /guadalajara|arganda|rivas|fuente el saz/, ZNORTE = /moraleja|encinar|conde orgaz|piovera|alameda de osuna|paracuellos|santo domingo|ciudalcampo|fuente del fresno/;
  var CPSI = /^(288\d\d|2810[08]|2870\d|28750|28110|192\d\d|1917\d|28109|28050|28043|28042|28860|28120|28707)$/, CPNO = /^(2890\d|2891\d|2892[0-5]|28320|2898[0-4]|2894[0-6]|28760|28770|2823[0-2]|28290|2822[0-4])$/;
  function fueraZona(cp, zona) {
    var z = String(zona || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), c = String(cp || '').replace(/\D/g, '');
    var m = z.match(/\b(\d{5})\b/); if (!c && m) c = m[1];
    if (c.length === 5) { if (CPNO.test(c) || /^280[0-5]\d$/.test(c) || !/^(28|19)/.test(c)) return !(ZSI.test(z) && !CPNO.test(c) && /^(28|19)/.test(c) && !/^280[0-5]\d$/.test(c)); return !(CPSI.test(c) || ZSI.test(z) || ZDUDA.test(z) || ZNORTE.test(z)); }
    if (!z.trim()) return false;
    return !(ZSI.test(z) || ZDUDA.test(z) || ZNORTE.test(z));
  }
  window.amsFueraZona = fueraZona;
  window.amsPideVisita = function (el, datos) {
    if (!el) return;
    if (fueraZona(datos && datos.cp, datos && datos.zona)) {
      el.innerHTML = '<div style="margin:16px 0;padding:14px 16px;border-radius:12px;background:#eef3f8;color:#1F2A36;font-size:16px;line-height:1.5"><b>Tu zona nos queda lejos.</b> Trabajamos en el Corredor del Henares, en el norte de Madrid (Alcobendas, San Sebastián de los Reyes, La Moraleja, Algete...) y en Guadalajara. En tu localidad no podríamos darte el servicio que queremos, así que no te ofrecemos visita. El precio que has visto te sirve como referencia.</div>';
      return;
    }
    var go = function () { window.amsAgenda(el, datos); };
    if (window.amsAgenda) return go();
    var sc = document.createElement('script'); sc.src = '/agenda.js?v=302'; sc.onload = go; document.head.appendChild(sc);
  };

  // Formularios con nombre y teléfono (contacto, landing, diagnóstico...): antes de abrir WhatsApp o el correo
  var TRAB = [['ventana', 'ventanas'], ['cancela', 'cancela'], ['puerta', 'puerta'], ['terraza', 'cerramiento'], ['cerramiento', 'cerramiento'], ['porche', 'cerramiento'], ['pérgola', 'pergola'], ['pergola', 'pergola']];
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f || !f.querySelector) return;
    var v = function (n) { var el = f.querySelector('[name=' + n + ']'); return el ? String(el.value || '').trim() : ''; };
    var nombre = v('nombre'), tel = v('telefono'), correo = v('correo') || v('email');
    if (!nombre || !(tel || correo)) return;
    var cpf = v('cp').replace(/\D/g, ''); if (f.querySelector('[name=cp]') && cpf.length !== 5) return;
    var zonaf = (cpf ? cpf + ' ' : '') + v('localidad'), callef = v('calle');
    var pc = f.querySelector('[name=privacidad]'); if (pc && !pc.checked) return;
    var serv = v('servicio'), msg = v('mensaje'), t = '', s = serv.toLowerCase();
    TRAB.forEach(function (x) { if (!t && s.indexOf(x[0]) !== -1) t = x[1]; });
    var pub = f.querySelector('[name=publicidad]'), pubOk = !!(pub && pub.checked && correo);
    window.amsLead({ nombre: nombre, telefono: tel, correo: correo, zona: zonaf, trabajo: t, pide: [pubOk ? 'Acepta recibir correos' : '', serv, callef ? 'Calle: ' + callef : '', msg].filter(Boolean).join('. ') }, 'formulario');
    try {
      if (!f.__ag) { f.__ag = document.createElement('div'); f.parentNode.insertBefore(f.__ag, f.nextSibling); }
      window.amsPideVisita(f.__ag, { nombre: nombre, telefono: tel, correo: correo, cp: cpf, zona: v('localidad'), resumen: [serv, msg].filter(Boolean).join('. '), canal: 'formulario', clave: 'form' });
    } catch (e2) {}
  }, true);

  // Código de referencia al final del mensaje de WhatsApp: "(ref A-g)" = página (A, B o W de el resto de la web) y origen (g anuncio de Google, m Meta, w el resto).
  // Así quien lo recibe sabe de dónde viene y que el mensaje sale tal como lo hemos escrito. No lleva datos personales.
  function codigoRef() {
    var r = /^\/ventanas-ayuda-madrid(\.html)?\/?$/.test(location.pathname) ? 'A' : /^\/ventanas-ayuda-madrid-b(\.html)?\/?$/.test(location.pathname) ? (plus ? 'B+' : 'B') : 'W';
    var fuente = (o.gclid || o.gbraid || o.wbraid || o.utm_medium === 'cpc') ? 'g' : o.fbclid ? 'm' : 'w';
    return r + '-' + fuente;
  }
  function conRef(h) {
    if (!h || h.indexOf('(ref ') !== -1 || (h.indexOf('wa.me') === -1 && h.indexOf('api.whatsapp.com') === -1)) return h;
    var m = h.match(/([?&])text=([^&#]*)/), t = '';
    try { t = m ? decodeURIComponent(m[2].replace(/\+/g, ' ')) : ''; } catch (e) { t = ''; }
    var nuevo = encodeURIComponent((t || 'Hola, AMS Cerramientos.') + ' (ref ' + codigoRef() + ')');
    if (m) return h.replace(m[0], m[1] + 'text=' + nuevo);
    var hash = h.indexOf('#'), cola = hash === -1 ? '' : h.slice(hash), cuerpo = hash === -1 ? h : h.slice(0, hash);
    return cuerpo + (cuerpo.indexOf('?') === -1 ? '?' : '&') + 'text=' + nuevo + cola;
  }
  window.amsWaRef = conRef;
  function marcarWa(e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', n = conRef(h);
    if (n !== h) a.setAttribute('href', n);
  }
  document.addEventListener('click', marcarWa, true);
  document.addEventListener('auxclick', marcarWa, true);

  // Clics en WhatsApp y llamar (cuántos y de qué anuncio; sin datos personales)
  var ultimo = 0;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', tipo = '';
    if (h.indexOf('tel:') === 0) tipo = 'llamada';
    else if (h.indexOf('wa.me') !== -1 || h.indexOf('api.whatsapp.com') !== -1) tipo = 'whatsapp';
    if (!tipo || Date.now() - ultimo < 3000) return;
    ultimo = Date.now();
    var d = base(); d.tipo = 'clic'; d.clic = tipo; d.pagina = pagina;
    enviar(d);
  }, true);
})();
