/* Contador propio de AMS, sin cookies (el mismo que Reformadísimo y Casiopea, 31-oct-2026).
   Cuenta a todos, acepten o no las cookies: página, de dónde viene, móvil u ordenador,
   si es la primera página de la visita (entrada) y si es la primera vez hoy de este navegador
   (nuevo = una persona distinta del día). Además, el TIEMPO con la página a la vista y el REBOTE
   (visita de una sola página y menos de 10 s), mandados a /api/tiempo al ocultar la pestaña o salir.
   No viaja nada que identifique a nadie. Los robots no cuentan. Las páginas internas tampoco. */
(function () {
  var INTERNAS = /^\/(mesa|crm|mis-contactos|guia-javi|panel|lupa)(\/|\.|$)/;
  var ruta = (location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/').slice(0, 150);
  if (document.documentElement.classList.contains('b-plus')) ruta += '?ams_b=plus';
  if (navigator.webdriver || INTERNAS.test(ruta) || !navigator.sendBeacon) return;

  function atribucion() {
    try { var g = sessionStorage.getItem('ams-atrib'); if (g) return g; } catch (e) {}
    var f = 'directo';
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('gclid') || q.get('gbraid') || q.get('wbraid')) f = 'google-ads';
      else if (q.get('fbclid')) f = 'meta';
      else if (q.get('utm_source')) f = String(q.get('utm_source')).toLowerCase().slice(0, 60);
      else if (document.referrer) {
        var h = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (h && h !== location.hostname.replace(/^www\./, '')) f = h.slice(0, 60);
      }
    } catch (e) {}
    try { sessionStorage.setItem('ams-atrib', f); } catch (e) {}
    return f;
  }
  var fuente = atribucion();
  var disp = window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'movil' : 'pc';
  function manda(url, o) { try { navigator.sendBeacon(url, JSON.stringify(o)); } catch (e) {} }

  setTimeout(function () {
    var entrada = false, nuevo = false;
    try { if (!sessionStorage.getItem('ams-visita')) { sessionStorage.setItem('ams-visita', '1'); entrada = true; } } catch (e) {}
    try {
      var hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
      if (localStorage.getItem('ams-dia') !== hoy) { localStorage.setItem('ams-dia', hoy); nuevo = true; }
    } catch (e) {}
    try { sessionStorage.setItem('ams-pags', String(Number(sessionStorage.getItem('ams-pags') || 0) + 1)); } catch (e) {}
    manda('/api/vista', { pagina: ruta, fuente: fuente, disp: disp, entrada: entrada, nuevo: nuevo });
    if (entrada) clicAnuncio();
  }, 1200);

  // Clic de anuncio (24-nov-2026): SOLO si la visita llega por un anuncio de pago, una vez por visita y en su primera
  // página, se manda la IP (la lee el servidor) a /api/clic-anuncio para detectar quien pincha sin pedir nada. Se borra a los 30 días.
  function clicAnuncio() {
    try {
      var q = new URLSearchParams(location.search), pl = '';
      if (q.get('gclid') || q.get('gbraid') || q.get('wbraid')) pl = 'google';
      else if (q.get('fbclid')) pl = 'meta';
      else if (q.get('ttclid')) pl = 'tiktok';
      else if (q.get('msclkid')) pl = 'microsoft';
      else if (q.get('li_fat_id')) pl = 'linkedin';
      else if (/^(cpc|ppc|paid|paid_social|paidsocial|display|cpm)$/i.test(q.get('utm_medium') || '')) pl = 'otra';
      if (!pl) return;
      sessionStorage.setItem('ams-clic', '1');
      manda('/api/clic-anuncio', { tipo: 'clic', plataforma: pl, campana: (q.get('utm_campaign') || '').slice(0, 80), landing: ruta, disp: disp });
    } catch (e) {}
  }
  // Si esa visita acaba pidiendo algo (WhatsApp, llamada o formulario), se marca para no tratarla como sospechosa.
  function marcaContacto() {
    try { if (!sessionStorage.getItem('ams-clic') || sessionStorage.getItem('ams-clic-c')) return; sessionStorage.setItem('ams-clic-c', '1'); } catch (e) { return; }
    manda('/api/clic-anuncio', { tipo: 'contacto' });
  }
  window.addEventListener('ams-contacto', marcaContacto);

  // Tiempo con la página a la vista: se acumula mientras la pestaña está visible y se manda en trozos.
  var desde = document.visibilityState === 'visible' ? Date.now() : 0, acumulado = 0, total = 0, navega = false;
  // Pasar a otra página de la web no es rebote (la web es de varias páginas, no una sola).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && a.host === location.host && (a.pathname !== location.pathname || a.search !== location.search)) navega = true;
  }, true);
  function esRebote() {
    try {
      if (navega || sessionStorage.getItem('ams-rebote')) return false;
      if (Number(sessionStorage.getItem('ams-pags') || 0) !== 1 || total >= 10) return false;
      sessionStorage.setItem('ams-rebote', '1');
      return true;
    } catch (e) { return false; }
  }
  function parar() { if (desde) { acumulado += Date.now() - desde; desde = 0; } }
  function mandar() {
    parar();
    var s = Math.round(acumulado / 1000);
    acumulado = 0; total += s;
    var rebote = esRebote();
    if (s < 1 && !rebote) return;
    manda('/api/tiempo', { pagina: ruta, fuente: fuente, disp: disp, s: s, rebote: rebote });
  }
  // Toques en WhatsApp y en llamar: uno de cada tipo por visita, sin datos de la persona.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var h = a.getAttribute('href') || '', tipo = '', marca = '';
    if (h.indexOf('tel:') === 0) { tipo = 'contacto_tel'; marca = 'ams-ctel'; }
    else if (/wa\.me|api\.whatsapp|whatsapp:/.test(h)) { tipo = 'contacto_wa'; marca = 'ams-cwa'; }
    if (!tipo) return;
    marcaContacto();
    try { if (sessionStorage.getItem(marca)) return; sessionStorage.setItem(marca, '1'); } catch (er) {}
    manda('/api/evento', { tipo: tipo, pagina: ruta, fuente: fuente, disp: disp });
  }, true);
  // Una observación por carga. Sin identificadores, cantidades ni datos del formulario.
  if (/^\/ventanas-ayuda-madrid(?:-b)?\/?$/.test(location.pathname.replace(/\.html$/, '')) && window.IntersectionObserver && window.MutationObserver) {
    (function () {
      var panel = document.getElementById('precio') || document.getElementById('ahorro');
      if (!panel) return;
      var visto = false, contacto = false, fin = false;
      var cifra, reloj, observador;
      function anotar(tipo) {
        manda('/api/evento', { tipo: tipo, pagina: ruta, fuente: fuente, disp: disp });
      }
      function parar() {
        clearTimeout(reloj);
        if (observador) observador.disconnect();
        observador = null;
      }
      function vigilar() {
        parar();
        cifra = panel.querySelector('strong');
        if (fin || visto || !cifra || panel.hidden || document.visibilityState !== 'visible') return;
        observador = new IntersectionObserver(function (entries, origen) {
          if (origen !== observador || fin || visto) return;
          var dato = entries[entries.length - 1];
          clearTimeout(reloj);
          if (dato.intersectionRatio < 0.5 || !dato.isIntersecting) return;
          reloj = setTimeout(function () {
            if (fin || visto || panel.hidden || document.visibilityState !== 'visible' ||
                !cifra.isConnected || !cifra.getClientRects().length || getComputedStyle(cifra).visibility !== 'visible') return;
            visto = true;
            parar();
            cambios.disconnect();
            anotar('vh_precio');
            if (contacto) anotar('vh_previo');
          }, 1000);
        }, { threshold: [0, 0.5] });
        observador.observe(cifra);
      }
      function contactar() {
        if (fin || contacto) return;
        contacto = true;
        if (visto) anotar('vh_contacto_post');
      }
      var cambios = new MutationObserver(vigilar);
      cambios.observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
      document.addEventListener('visibilitychange', vigilar);
      document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest && e.target.closest('a[href]');
        if (a && /^(tel:|whatsapp:|https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\/)/i.test(a.href)) contactar();
      }, true);
      window.addEventListener('ams-contacto', contactar);
      window.addEventListener('pagehide', function () {
        parar();
        if (visto && !fin && !contacto) anotar('vh_salida_precio');
        fin = true;
        cambios.disconnect();
      });
      vigilar();
    })();
  }
  // Pasos propios de la landing del Plan Renove (sin cookies, una vez por visita cada uno): hasta donde baja y si toca la calculadora.
  if (/ventanas-ayuda/.test(ruta)) {
    var paso = function (t) { try { if (sessionStorage.getItem('ams-' + ruta + ':' + t)) return; sessionStorage.setItem('ams-' + ruta + ':' + t, '1'); } catch (er) {} manda('/api/evento', { tipo: t, pagina: ruta, fuente: fuente, disp: disp }); };
    var prof = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight; if (h < 200) return;
      var r = (window.pageYOffset || document.documentElement.scrollTop) / h;
      if (r > 0.25) paso('vh_scroll25'); if (r > 0.5) paso('vh_scroll50'); if (r > 0.9) paso('vh_scroll90');
    };
    window.addEventListener('scroll', prof, { passive: true });
    document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#ayuda')) paso('vh_calc'); }, true);
    // Reproducción del vídeo explicativo (el que tiene controles; los de fondo no cuentan). Una vez por visita.
    document.addEventListener('play', function (e) { if (e.target && e.target.matches && e.target.matches('video[controls]')) paso('vh_video'); }, true);
    document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#ayuda button:not(.rc-motion), #ayuda .mas, #ayuda .menos')) paso('vh_calc'); }, true);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { if (!desde) desde = Date.now(); } else mandar();
  });
  window.addEventListener('pagehide', mandar);
})();
