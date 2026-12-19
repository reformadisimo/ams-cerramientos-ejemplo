// Recibe los contactos y los clics de la web y los guarda en el CRM de AMS (Supabase).
// Si es un contacto nuevo, manda un aviso por correo (Resend) a CRM_AVISOS_PARA.
// La clave publicable de Supabase es pública por diseño: la base de datos solo deja usar las funciones permitidas.
const SB_URL = process.env.CRM_SUPABASE_URL || 'https://jrfqllllhweswhvwylog.supabase.co';
const SB_KEY = process.env.CRM_SUPABASE_KEY || 'sb_publishable_6w-UFyFVPWAvq7OOr9F-BQ_8e7HMvuP';
const AV = require('../../lib/avisos.js');
const AVISO_PARA = AV.PARA_TXT;
const DE = require('../../lib/remitente').DE;
const CRM_URL = process.env.CRM_URL || 'https://www.amscerramientos.es/mis-contactos/';
const visitas = {};

async function rpc(fn, args) {
  const r = await fetch(SB_URL + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error('supabase ' + r.status);
  return r.json();
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const euroSeguro = v => {
  const s = String(v == null ? '' : v).replace(/\\u00a0/g, ' ').replace(/^[−-]\\s*/, '').trim();
  return /^(?:\\d{1,3}(?:\\.\\d{3})*|\\d+)(?:,\\d{2})?\\s€$/.test(s) ? s : '';
};


// Filtro para que Javi vaya primero a las visitas que le compensan (reglas que él nos ha contado, 31-oct-2026).
// Interesa: su zona (Corredor del Henares) y ventanas o cancelas normales. No encaja: Madrid capital, áticos, piezas enormes.
const ZONA_SI = /alcal[aá]|villalbilla|torrej[oó]n|meco|azuqueca|camarma|daganzo|santos de la humosa|anchuelo|corpa|santorcaz|pezuela|nuevo bazt[aá]n|loeches|torres de la alameda|valverde|ajalvir|cabanillas|alovera|chiloeches|marchamalo|villanueva de la torre|quer|yunquera|fontanar|el casar|valdeavero|fresno de torote|serracines|ribatejada|campo real|pozuelo del rey|olmeda|coslada|san fernando|mejorada|velilla|alcobendas|san sebasti[aá]n de los reyes|algete|cobe[ñn]a|san agust[ií]n|guadalix|^guadalajara$|guadalajara capital|pioz|el pozo/; // zonas de Javi (1-nov-2026; 20-nov: Guadalajara capital, Pioz y El Pozo)
const ZONA_DUDA = /guadalajara|arganda|rivas|fuente el saz/;
const ZONA_NO = /getafe|alcorc[oó]n|\bpinto\b|\bparla\b|fuenlabrada|tres cantos|colmenar|las rozas|pozuelo de alarc|^pozuelo$|majadahonda|canillejas/; // donde Javi no trabaja
const ZONA_LEJOS = /alicante|alacant|tarragona|barcelona|valencia|castell[oó]n|murcia|m[aá]laga|sevilla|c[oó]rdoba|granada|almer[ií]a|c[aá]diz|huelva|ja[eé]n|badajoz|c[aá]ceres|coru[ñn]a|lugo|ourense|pontevedra|asturias|oviedo|gij[oó]n|cantabria|santander|bilbao|vizcaya|guip[uú]zcoa|san sebasti[aá]n$|vitoria|[aá]lava|navarra|pamplona|zaragoza|huesca|teruel|lleida|l[eé]rida|girona|gerona|baleares|mallorca|ibiza|canarias|tenerife|las palmas|albacete|ciudad real|cuenca|toledo|[aá]vila|segovia|salamanca|zamora|valladolid|le[oó]n|burgos|palencia|soria|la rioja|logro[ñn]o|ceuta|melilla|molina de arag|siguenza|cifuentes|sacedon|pastrana|brihuega|mondejar|atienza|cogolludo|jadraque|maranchon|corduente/; // fuera de zona (3-nov-2026; Guadalajara lejana 6-nov)
const CP_NO = /^(2890\d|2891\d|2892[0-5]|28320|2898[0-4]|2894[0-6]|28760|28770|2823[0-2]|28290|2822[0-4])$/; // igual que en fotos.js (21-nov: suma Leganés, 2891x)
const CP_SI = /^(288\d\d|2810[08]|2870\d|28750|28110|192\d\d|1917\d)$/; // igual que en fotos.js
const ZONA_NORTE = /moraleja|encinar|conde orgaz|piovera|alameda de osuna|paracuellos|santo domingo|ciudalcampo|fuente del fresno|\b(28109|28050|28043|28042|28860|28120|28707)\b/;
const quitaAcentos = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function encaje(d) {
  const z = quitaAcentos(d.zona), t = quitaAcentos(d.trabajo + ' ' + d.pide);
  // Código postal (6-nov-2026): solo Madrid (28) y la parte de Guadalajara cercana; lo demás no encaja
  const cpm = z.match(/\b(\d{5})\b/), cp = cpm ? cpm[1] : '';
  if (cp && !ZONA_NORTE.test(z)) {
    if (!/^(28|19)/.test(cp)) return ['No encaja', 'fuera de Madrid y Guadalajara (CP ' + cp + ')'];
    if (/^19/.test(cp) && !/^(1900\d|1916\d|1917\d|1918\d|192[01]\d)$/.test(cp)) return ['No encaja', 'Guadalajara lejos de nuestra zona (CP ' + cp + ')'];
    if (CP_NO.test(cp)) return ['No encaja', 'zona donde no trabajamos (CP ' + cp + ')'];
  }
  // Urbanizaciones de chalets del norte de Madrid (1-nov-2026): solo obras de 6 ventanas o más
  if (ZONA_NORTE.test(z)) {
    const n = Number((t.match(/(\d+)\s*ventanas?/) || [])[1] || 0);
    if (n >= 6) return ['Interesa', 'zona norte, obra de ' + n + ' ventanas'];
    if (n > 0) return ['No encaja', 'zona norte, solo ' + n + ' ventana' + (n === 1 ? '' : 's')];
    return ['A valorar', 'zona norte: preguntar cuántas ventanas'];
  }
  if (ZONA_LEJOS.test(z) && !ZONA_SI.test(z)) return ['No encaja', 'muy lejos de nuestra zona'];
  if (ZONA_NO.test(z)) return ['No encaja', 'zona donde no trabajamos'];
  if (/\batico\b/.test(t) && /cerramiento|terraza|cerrar/.test(t)) return ['No encaja', 'cerramiento de ático'];
  if (/^madrid( capital)?$|madrid capital|\b280[0-5]\d\b/.test(z) && !ZONA_SI.test(z)) return ['No encaja', 'Madrid capital'];
  if (ZONA_SI.test(z) || (cp && CP_SI.test(cp))) return /ventana|pvc|cancela|puerta|cerramiento|terraza|persiana|mosquitera/.test(t) || !t.trim() ? ['Interesa', 'su zona'] : ['A valorar', 'trabajo poco habitual'];
  if (ZONA_DUDA.test(z)) return ['A valorar', 'zona algo lejos'];
  // 21-nov-2026 (Ig): lo que no esté en las zonas de Javi se descarta solo (llega como «No encaja», sin correo a Javi)
  if (z) return ['No encaja', 'fuera de las zonas de Javi (' + String(d.zona).trim().slice(0, 40) + ')'];
  return ['A valorar', 'sin pueblo'];
}

function deDonde(origen, d) {
  const o = String(origen || '').trim();
  let t = !o ? 'sin dato' : /entró directo/i.test(o) ? 'directo o sin dato (escribió la dirección, un favorito, un buscador sin anuncio o una app que no dice de dónde viene)' : o;
  if (d && d.pagina_entrada) t += ' · entró por ' + String(d.pagina_entrada).slice(0, 120);
  return t;
}
async function aviso(d, res, detalle, precioInfo) {
  const clave = require('../../lib/remitente').CLAVE;
  if (!clave || !res || !res.ok || res.repetido) return;
  const tel = String(d.telefono || '').replace(/\D/g, '');
  const filas = [
    ['Encaje', d.encaje], ['Nombre', d.nombre], ['Teléfono', d.telefono], ['Correo', d.correo], ['Pueblo', d.zona],
    ['Qué pide', d.pide],
    ['Precio total orientativo (instalado, IVA incluido)', precioInfo && precioInfo.precio],
    ['Ayuda estimada (la recibe el cliente si se concede)', precioInfo && precioInfo.ayuda],
    ['Coste neto orientativo si se concede', precioInfo && precioInfo.coste],
    ['De dónde viene', deDonde(res.origen, d)], ['Campaña', d.utm_campaign], ['Palabra buscada', d.utm_term],
    ['Desde', (d.canal || 'formulario') + ' · ' + (d.pagina_envio || '') + ' · ' + (d.dispositivo || '')]
  ].filter(f => f[1]);
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1F2A36;max-width:560px">' +
    '<p style="font-size:18px;font-weight:700;margin:0 0 12px">Nuevo contacto desde la web</p>' +
    '<table cellpadding="6" style="border-collapse:collapse">' + filas.map(f => '<tr><td style="color:#5B6B79;vertical-align:top">' + esc(f[0]) + '</td><td><b>' + esc(f[1]) + '</b></td></tr>').join('') + '</table>' +
    (detalle ? '<p style="margin:14px 0 4px;font-weight:700">Todo lo que ha pedido y el precio que ha visto</p><div style="white-space:pre-line;background:#F4F7FA;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.5">' + esc(detalle) + '</div>' : '') +
    (tel ? '<p style="margin:18px 0 6px"><a href="tel:' + tel + '" style="background:#1B3247;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700">Llamar</a> &nbsp; ' +
      '<a href="https://wa.me/34' + tel.slice(-9) + '" style="background:#1FA855;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700">WhatsApp</a></p>' : '') +
    '<p style="color:#5B6B79;font-size:13px;margin-top:18px">Ya está apuntado en <a href="' + CRM_URL + '">tus contactos</a>.</p></div>';
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: DE, to: AVISO_PARA.split(',').map(s => s.trim()).filter(Boolean), bcc: AV.bcc, reply_to: 'info@amscerramientos.es', subject: (d.encaje ? d.encaje.split(' (')[0] + ' · ' : '') + 'Nuevo contacto: ' + String(d.nombre).slice(0, 40) + ' (' + (res.origen || 'sin dato') + ')', html })
    });
  } catch (e) { /* el aviso no puede tumbar el guardado */ }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  const ahora = Date.now();
  visitas[ip] = (visitas[ip] || []).filter(t => ahora - t < 600000);
  if (visitas[ip].length >= 30) return res.status(429).json({ ok: false });
  visitas[ip].push(ahora);
  let d = req.body;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
  d = d && typeof d === 'object' ? d : {};
  try {
    if (d.tipo === 'clic') {
      const r = await rpc('web_clic', { d: { tipo: d.clic, pagina: d.pagina, utm_source: d.utm_source, utm_medium: d.utm_medium, utm_campaign: d.utm_campaign, utm_term: d.utm_term, gclid: d.gclid, fbclid: d.fbclid, referente: d.referente, dispositivo: d.dispositivo } });
      return res.json(r);
    }
    if (d.tipo === 'contacto') {
      const [nivel, motivo] = encaje(d);
      d.encaje = nivel + ' (' + motivo + ')';
      d.pide = '[' + nivel + '] ' + String(d.pide || '');
      const detalle = String(d.detalle || '').slice(0, 4000); delete d.detalle; // texto largo solo para el correo a Javi
      const precioInfo = {
        precio: euroSeguro(d.precio_estimado),
        ayuda: euroSeguro(d.ayuda_estim),
        coste: euroSeguro(d.coste_neto_estimado)
      };
      delete d.precio_estimado; delete d.ayuda_estim; delete d.coste_neto_estimado;
      if (precioInfo.precio && !d.pide.includes('Precio total orientativo')) {
        d.pide = (d.pide + ' Precio total orientativo instalado (IVA incluido): ' + precioInfo.precio +
          (precioInfo.ayuda ? '. Ayuda estimada: ' + precioInfo.ayuda : '') +
          (precioInfo.coste ? '. Coste neto orientativo si se concede: ' + precioInfo.coste : '') + '.').slice(0, 1800);
      }
      const r = await rpc('web_contacto', { d });
      if (nivel !== 'No encaja') await aviso(d, r, detalle, precioInfo); // lo que no encaja queda en la libreta, sin correo a Javi
      return res.json({ ok: !!(r && r.ok), nuevo: !!(r && r.ok && !r.repetido) });
    }
    return res.status(400).json({ ok: false });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
module.exports.default = module.exports;
