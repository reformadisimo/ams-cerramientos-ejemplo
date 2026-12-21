(() => {
  const box = document.getElementById('llamada-renove');
  const result = document.getElementById('resultado');
  if (!box || !result || !window.amsOrigen) return;
  const variant = document.getElementById('rows') ? 'B' : 'A';
  const source = box.dataset.planSource || variant;
  const track = name => window.amsEvento?.(name, {landing_variant:source, pagina:location.pathname});
  // El formulario general de origen.js busca campos "nombre" y "telefono".
  // Este formulario tiene su propio envío y espera confirmación del CRM.
  const form = box.querySelector('form');
  const name = form.elements.rnNombre;
  const phone = form.elements.rnTelefono;
  const submit = form.querySelector('button');
  const status = box.querySelector('[role=status]');
  const fallback = result.querySelector('.rc-callback, #result-cta');
  box.hidden = false;
  fallback.hidden = true;
  form.addEventListener('focusin', () => track('ams_renove_callback_start'), {once:true});
  phone.oninput = () => phone.setCustomValidity('');
  name.oninput = () => name.setCustomValidity('');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const tel = phone.value.replace(/[\s().-]/g, '').replace(/^(\+34|0034)/, '');
    if (!name.value.trim()) name.setCustomValidity('Indica tu nombre.');
    if (!/^[6789]\d{8}$/.test(tel)) phone.setCustomValidity('Escribe un teléfono español de 9 cifras.');
    if (!form.reportValidity()) return;
    submit.disabled = true;
    status.textContent = 'Enviando…';
    const panel = document.getElementById(variant === 'B' ? 'precio' : 'ahorro');
    const summary = result.dataset.resumen;
    const pending = panel?.amsQuote;
    const quote = await pending;
    if (pending !== panel?.amsQuote || summary !== result.dataset.resumen) {
      submit.disabled = false;
      status.textContent = 'La selección ha cambiado. Revisa los datos y vuelve a enviar.';
      return;
    }
    const plan = box.dataset.planSource || (variant === 'B' && document.documentElement.classList.contains('b-plus') ? 'B+' : variant);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      const data = {...window.amsOrigen(), tipo:'contacto', canal:'formulario', trabajo:'ventanas',
        nombre:name.value.trim(), telefono:tel, pide:'Plan Renove '+plan+'. '+summary, renoveQuote:quote};
      const r = await fetch('/api/contacto', {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data), signal:controller.signal});
      if (!r.ok || !(response = await r.json())?.ok) throw Error();
    } catch {
      status.textContent = 'No hemos podido confirmar el envío. Inténtalo de nuevo o escríbenos por WhatsApp.';
      submit.disabled = false;
      track('ams_renove_callback_error');
      return;
    } finally { clearTimeout(timer); }
    form.hidden = true;
    status.textContent = 'Solicitud recibida. Te llamaremos para revisar tus ventanas y la ayuda.';
    window.dispatchEvent(new Event('ams-contacto'));
    if (response.nuevo === true) window.amsEvento?.('solicitud_recibida', {
      canal:'formulario', landing_variant:source, pagina:location.pathname
    });
  });
  document.querySelectorAll('a[href="/contacto#renove"], .vb-b').forEach(link => {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || (link.hash !== '#renove' && !link.matches('.vb-b'))) return;
      e.preventDefault();
      box.scrollIntoView({block:'center'});
      if (!form.hidden) name.focus({preventScroll:true});
    });
  });
  const video = document.querySelector('.vb video');
  if (video) {
    video.addEventListener('playing', () => track('ams_renove_video_start'), {once:true});
    video.addEventListener('ended', () => {
      video.hidden = true;
      video.nextElementSibling.hidden = false;
      track('ams_renove_video_complete');
    });
    video.nextElementSibling.querySelector('button').onclick = () => {
      video.nextElementSibling.hidden = true;
      video.hidden = false;
      video.play().catch(() => {});
    };
  }
})();

// Galería de trabajos y acceso directo desde las páginas del Plan.
(() => {
  const box = document.getElementById('llamada-renove');
  if (location.hash === '#llamada-renove' && box && !box.hidden) {
    requestAnimationFrame(() => box.scrollIntoView({block:'center'}));
  }
  const viewer = document.createElement('dialog');
  viewer.className = 'rn-gallery';
  viewer.setAttribute('aria-label','Fotografía ampliada');
  viewer.innerHTML = '<button type="button">Cerrar</button><img alt="">';
  document.body.append(viewer);
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.onclick = e => { if(e.target === viewer) viewer.close(); };
  document.querySelectorAll('.gallery img').forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role','button');
    img.setAttribute('aria-label','Ampliar foto de obra. '+img.alt);
    img.onclick = () => {
      const photo = viewer.querySelector('img');
      photo.src = img.src;
      photo.alt = img.alt;
      viewer.showModal();
    };
    img.onkeydown = e => {
      if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); }
    };
  });
  const hero = document.getElementById('hero-film') || document.getElementById('luz');
  const toggle = document.getElementById('film-toggle') || document.getElementById('control-luz');
  if (hero && toggle) hero.parentElement.addEventListener('click', e => {
    if (e.target === hero || (hero.id === 'hero-film' && (e.target === hero.parentElement || e.target.tagName === 'IMG'))) toggle.click();
  });
})();
