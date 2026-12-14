(() => {
  const box = document.getElementById('llamada-renove');
  const result = document.getElementById('resultado');
  if (!box || !result || !window.amsOrigen) return;
  const variant = document.getElementById('rows') ? 'B' : 'A';
  const track = name => window.amsEvento?.(name, {landing_variant:variant, pagina:location.pathname});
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
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      const data = {...window.amsOrigen(), tipo:'contacto', canal:'formulario', trabajo:'ventanas',
        nombre:name.value.trim(), telefono:tel, pide:'Plan Renove '+variant+'. '+result.dataset.resumen};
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
      canal:'formulario', landing_variant:variant, pagina:location.pathname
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
