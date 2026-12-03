/* El Guineo Dulce · service worker de la app instalable.
   - La página (HTML) se pide primero a internet, para que siempre salga lo último; sin señal se abre la guardada.
   - Estilos, programas, fotos, fuentes y Bootstrap salen al instante de lo guardado y se actualizan por detrás.
   - En esta computadora (127.0.0.1 o la red de la casa) todo se pide primero al servidor, para ver los cambios al tiro.
   - Nunca guarda /api/ (ventas, voz en vivo) ni lo que no sea GET.
   Al cambiar este archivo, sube VERSION para que los celulares tomen la versión nueva. */
const VERSION = 'guineo-2026-12-03d';
const NUCLEO = [
  './', 'index.html', 'manifest.webmanifest',
  'css/estilos.css', 'css/asistentes.css',
  'js/config.js', 'js/app.js', 'js/ventas.js', 'js/asistentes.js', 'js/app-instalable.js',
  'img/logo-el-guineo-dulce.webp', 'img/qr-deuna.png',
  'img/app/pwa-icon-192.png', 'img/app/pwa-icon-512.png', 'img/app/apple-touch-icon.png', 'img/app/favicon-48.png',
  'img/asistentes/orbis.png', 'img/asistentes/bichota.png',
  'img/productos/torta-banano-chocolate-portada.jpeg', 'img/productos/torta-banano-rebanadas.jpeg',
  'img/productos/torta-banano-chispas-cobertura.jpeg', 'img/productos/panelada-botella.jpeg',
  'img/productos/promo-porcion-panelada-1-00.jpeg', 'img/productos/promo-porcion-panelada-1-25.jpeg',
];
const TERCEROS = /^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/;
const EN_CASA = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(self.location.hostname);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(NUCLEO.map(u => c.add(new Request(u, {cache: 'reload'}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function guardar(req, r){ if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(req, copia)).catch(() => {}); } return r; }
async function deLoGuardado(req, nav){
  const c = await caches.open(VERSION);
  return (await c.match(req)) || (await c.match(req, {ignoreSearch: true})) || (nav ? (await c.match('index.html')) || (await c.match('./')) : null);
}
// primero internet (con un tope de espera para la página), si no, lo guardado
async function redPrimero(req, nav){
  const red = fetch(req).then(r => guardar(req, r));
  red.catch(() => {});
  try {
    return nav ? await Promise.race([red, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 6000))]) : await red;
  } catch (e) {
    const g = await deLoGuardado(req, nav); if (g) return g;
    try { return await red; } catch (e2) { /* sin señal y sin copia */ }
    return nav ? new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;background:#120b2e;color:#fff;text-align:center;padding:3rem 1rem"><h1>Sin conexión</h1><p>Abre El Guineo Dulce una vez con internet para poder usarlo sin señal.</p></body>', {headers: {'Content-Type': 'text/html; charset=utf-8'}}) : Response.error();
  }
}
// primero lo guardado (al instante) y se actualiza por detrás
async function guardadoPrimero(e, req){
  const c = await caches.open(VERSION);
  const hay = await c.match(req);
  const red = fetch(req).then(r => guardar(req, r)).catch(() => null);
  if (hay) { e.waitUntil(red); return hay; }
  return (await red) || (await c.match(req, {ignoreSearch: true})) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!/^https?:$/.test(url.protocol) || url.pathname.includes('/api/')) return;
  if (req.mode === 'navigate') { if (url.origin === self.location.origin) e.respondWith(redPrimero(req, true)); return; }
  if (url.origin === self.location.origin) e.respondWith(EN_CASA ? redPrimero(req, false) : guardadoPrimero(e, req));
  else if (TERCEROS.test(url.hostname)) e.respondWith(guardadoPrimero(e, req));
});
