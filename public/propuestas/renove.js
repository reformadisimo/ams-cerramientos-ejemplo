const zona = document.getElementById('zona');
const metros = document.getElementById('metros');
const euros = new Intl.NumberFormat('es-ES', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always'});
const decimal = new Intl.NumberFormat('es-ES');

function actualizar() {
  const enMadrid = zona.value === 'alcala' || zona.value === 'meco';
  document.getElementById('madrid').hidden = !enMadrid;
  document.getElementById('medidas').hidden = !enMadrid;
  document.getElementById('castilla').hidden = enMadrid;

  const area = metros.valueAsNumber;
  const medida = decimal.format(area);
  const estimacion = area * 120;
  const recorrido = (area - Number(metros.min)) / (Number(metros.max) - Number(metros.min));
  metros.style.setProperty('--fill', recorrido * 100 + '%');
  metros.setAttribute('aria-valuetext', medida + ' metros cuadrados');
  document.getElementById('surface').textContent = medida + ' m²';
  const importe = euros.format(Math.min(3000, estimacion));
  document.getElementById('importe').textContent = importe;
  document.getElementById('importe-movil').textContent = importe;
  document.getElementById('formula').textContent = estimacion > 3000
    ? medida + ' m² × 120 €/m². Se aplica el tope de 3.000 €.'
    : medida + ' m² de vidrio × 120 €/m²';
}
zona.addEventListener('change', actualizar);
metros.addEventListener('input', actualizar);
actualizar();

const film = document.getElementById('luz');
const boton = document.getElementById('control-luz');
const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

function mostrarEstado() {
  boton.textContent = film.paused ? 'Ver vídeo' : 'Pausar vídeo';
}
function reproducir() {
  film.play().catch(mostrarEstado);
}
boton.hidden = false;
boton.addEventListener('click', () => {
  if (film.paused) reproducir();
  else film.pause();
});
film.addEventListener('play', mostrarEstado);
film.addEventListener('pause', mostrarEstado);
movimientoReducido.addEventListener('change', () => {
  if (movimientoReducido.matches) film.pause();
});
if (!movimientoReducido.matches) reproducir();
