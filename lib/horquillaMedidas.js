// Horquilla para el aviso de contacto cuando la persona escribe las medidas a mano (20-dic-2026, Ig).
// Solo va en el correo a Javi, nunca al CRM (los euros no salen del móvil de Javi ni se guardan en la libreta).
// Si no se leen bien las medidas, devuelve null y el aviso no inventa ninguna cifra.
const { calcula } = require('../pages/api/precio.js');
const { esNorte, RECARGO_NORTE } = require('./norte.js');

const limpia = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[×✕*]/g, 'x').replace(/\bpor\b/g, 'x').replace(/\s+/g, ' ');

function lee(texto) {
  const t = limpia(texto);
  const items = [];
  const re = /(\d{1,2})\s*(?:ventanas?|vent)\s*(?:de|con)?\s*(\d{2,3})\s*x\s*(\d{2,3})\s*(?:cm)?/g;
  let m;
  const mete = m => {
    const n = Number(m[1]), w = Number(m[2]), h = Number(m[3]);
    if (n >= 1 && w >= 20 && w <= 600 && h >= 20 && h <= 300) items.push({ n, w, h, label: 'Ventana' });
  };
  while ((m = re.exec(t))) mete(m);
  // «2 de 80x100» (sin la palabra ventana): se lee también para no quedarse corto
  const re2 = /(?:^|[^\d])(\d{1,2})\s*de\s*(\d{2,3})\s*x\s*(\d{2,3})/g;
  while ((m = re2.exec(t))) mete(m);
  const total = items.reduce((s, i) => s + i.n, 0);
  // Cuántas dice que son en total (p. ej. «las 18 ventanas que habría que cambiar»), sin medidas a continuación
  let declarado = 0;
  const rd = /(\d{1,2})\s*ventanas?\b(?!\s*(?:de|con)?\s*\d{2,3}\s*x)/g;
  while ((m = rd.exec(t))) declarado = Math.max(declarado, Number(m[1]));
  let motores = 0;
  const mm = t.match(/(\d{1,2})?\s*motor(?:es)?\s*(?:de|para)?\s*persianas?/);
  if (mm) motores = Number(mm[1] || 1);
  return { items, total, declarado, motores };
}

const miles = n => Math.round(n / 100) * 100;
const fmt = n => miles(n).toLocaleString('es-ES', { useGrouping: 'always' });

function horquilla(d) {
  try {
    const { items, total, declarado, motores } = lee(String(d.pide || '') + ' ' + String(d.trabajo || ''));
    if (!items.length || total < 1) return null;
    // Sin material ni apertura: se calcula lo más barato (aluminio corredera) y lo más caro (PVC oscilobatiente)
    const a = calcula({ svc: 'ventanas', material: 'aluminio', apertura: 'corredera', vidrio: 'termico', ventanas: items });
    const b = calcula({ svc: 'ventanas', material: 'pvc', apertura: 'oscilobatiente', vidrio: 'termico', ventanas: items });
    if (!a || !b) return null;
    let low = Math.min(a.low, b.low), high = Math.max(a.high, b.high);
    const norte = esNorte(d.cp, d.zona);
    if (norte) { low *= RECARGO_NORTE; high *= RECARGO_NORTE; }
    if (motores) { low += 120 * motores; high += 140 * motores; }
    let txt = fmt(low) + ' a ' + fmt(high) + ' € + IVA · ' + total + ' ventana' + (total === 1 ? '' : 's') + ' leída' + (total === 1 ? '' : 's') + ' del mensaje';
    txt += ' · falta saber aluminio o PVC y la apertura (aluminio corredera es lo más barato, PVC oscilobatiente lo más caro)';
    if (norte) txt += ' · incluye el 25 % de la zona norte; si es un piso y no un chalet, Javi decide si se aplica';
    if (motores) txt += ' · incluye ' + motores + ' motor' + (motores === 1 ? '' : 'es') + ' de persiana';
    if (declarado && declarado !== total) txt += ' · OJO: dice ' + declarado + ' ventanas y se leen ' + total + ', revisa las medidas';
    return txt;
  } catch (e) { return null; }
}
module.exports = { horquilla, lee };
