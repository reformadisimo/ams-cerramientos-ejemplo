// Recibe las respuestas del cuestionario de Javi y las manda por correo a Ignacio con Resend.
// Necesita la variable RESEND_API_KEY (clave solo de envio). Sin ella responde 503 y la web usa el boton de correo.
const PARA = 'delarubiaignacio@gmail.com';
const DE = require('../../lib/remitente').DE;
const visitas = {};
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const clave = require('../../lib/remitente').CLAVE;
  if (!clave) return res.status(503).json({ ok: false, motivo: 'sin-clave' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  const ahora = Date.now();
  visitas[ip] = (visitas[ip] || []).filter(t => ahora - t < 3600000);
  if (visitas[ip].length >= 20) return res.status(429).json({ ok: false });
  visitas[ip].push(ahora);
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const texto = String((body && body.texto) || '').slice(0, 20000);
  if (texto.trim().length < 5) return res.status(400).json({ ok: false });
  const adj = (Array.isArray(body && body.adjuntos) ? body.adjuntos : []).slice(0, 4)
    .map(a => ({ filename: String((a && a.nombre) || 'archivo').replace(/[^\w.\- ]/g, '_').slice(0, 80), content: String((a && a.contenido) || '').replace(/[^A-Za-z0-9+/=]/g, '') }))
    .filter(a => a.content.length > 100);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: DE, to: [PARA], reply_to: 'info@amscerramientos.es', subject: 'Respuestas de Javi - AMS Cerramientos', text: texto, ...(adj.length ? { attachments: adj } : {}) })
    });
    if (!r.ok) return res.status(502).json({ ok: false });
    return res.json({ ok: true });
  } catch (e) { return res.status(502).json({ ok: false }); }
};

/* Next.js (pages/api) pide la función como exportación "default" */
module.exports.default = module.exports;
module.exports.config = { api: { bodyParser: { sizeLimit: '4mb' } } };
