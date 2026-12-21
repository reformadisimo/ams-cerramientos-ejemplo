(() => {
  const panel = document.getElementById('ayuda');
  const box = document.getElementById('llamada-renove');
  const result = document.getElementById('resultado');
  const dock = document.querySelector('.plan-dock');
  const source = box.dataset.planSource;
  result.dataset.resumen = 'Me gustaría que me llamarais para cambiar mis ventanas.';
  let started = false;
  function openCalc(){
    if (location.hash === '#ayuda' || location.hash === '#resultado') panel.open = true;
  }
  openCalc();
  window.addEventListener('hashchange', openCalc);
  panel.addEventListener('toggle', () => {
    if (!panel.open || started) return;
    started = true;
    window.contadoresRenove(document.getElementById('rows'), (selection, interacted) => {
      if (interacted) window.amsEvento?.('ams_plan_calculo', {pagina:location.pathname, tema:source, unidades:selection.uds});
    });
  });
  document.querySelectorAll('.plan-call').forEach(link => link.addEventListener('click', e => {
    if (box.hidden) return;
    e.preventDefault();
    box.scrollIntoView({block:'center'});
    if (!box.querySelector('form').hidden) box.querySelector('input').focus({preventScroll:true});
  }));
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      dock.hidden = visible.size > 0;
    });
    document.querySelectorAll('.plan-actions,#llamada-renove').forEach(el => observer.observe(el));
  }
})();