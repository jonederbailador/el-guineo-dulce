/* ==========================================================================
   El Guineo Dulce como APP:
   - App instalable desde el navegador (Chrome/Edge en computadora y Android, Safari en iPhone): botón «Instalar app».
   - Funciona sin señal (sw.js guarda la página, las fotos y los estilos).
   - Sección «Llévanos contigo»: APK de Android y programa de Windows (enlaces en js/config.js, APP).
   Dentro de la app (instalada, APK o programa de Windows) se esconden los botones de instalar y descargar.
   ========================================================================== */
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const CFG = window.GUINEO_CONFIG || {};
  const ua = navigator.userAgent || '';
  const params = new URLSearchParams(location.search);
  if (params.get('origen') === 'windows') try { sessionStorage.setItem('guineo_app', 'windows'); } catch (e) { /* */ }
  const esIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const esAndroid = /android/i.test(ua);
  const enApk = /ElGuineoDulceApp/i.test(ua);
  const enWindowsApp = (() => { try { return sessionStorage.getItem('guineo_app') === 'windows'; } catch (e) { return false; } })();
  const instalada = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  const dentroDeApp = () => enApk || enWindowsApp || instalada();
  const toast = (m, t) => (window.GUINEO && window.GUINEO.toast ? window.GUINEO.toast(m, t) : alert(m));

  /* ---------- funciona sin señal ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin señal */ }); });
  }

  /* ---------- instalar desde el navegador ---------- */
  let aviso = null; // el «beforeinstallprompt» que Chrome/Edge guardan para cuando toquemos el botón
  const botones = () => document.querySelectorAll('[data-instalar]');
  function pintar(){
    const dentro = dentroDeApp();
    document.documentElement.classList.toggle('en-app', dentro);
    // en la app de Android no hay reconocimiento de voz: se esconden la oreja y el micrófono (se escribe o se toca)
    document.documentElement.classList.toggle('en-apk', enApk);
    const li = $('#liInstalar'); if (li) li.hidden = dentro || !(aviso || esIOS);
    const sec = $('#app'); if (sec) sec.hidden = dentro;
    const est = $('#estadoInstalar');
    if (est) est.textContent = aviso ? 'Tu navegador ya la puede instalar: toca el botón.' : esIOS ? 'En iPhone: Compartir › «Agregar a pantalla de inicio».' : 'Si no aparece el aviso, usa el menú ⋮ del navegador › «Instalar app» o «Agregar a la pantalla principal».';
    // descargas: APK y Windows
    const apk = $('#descApk'), win = $('#descWindows'), app = CFG.APP || {};
    [[apk, app.ANDROID_APK], [win, app.WINDOWS_EXE]].forEach(([a, url]) => {
      if (!a) return;
      if (url) { a.href = url; a.classList.remove('disabled'); a.removeAttribute('aria-disabled'); }
      else { a.removeAttribute('href'); a.classList.add('disabled'); a.setAttribute('aria-disabled', 'true'); a.querySelector('span').textContent = 'Muy pronto'; }
    });
    // se resalta la opción del equipo que está usando la persona
    document.querySelectorAll('.tarjeta-app').forEach(t => t.classList.remove('sugerida'));
    const sug = esAndroid ? '#tarjetaApk' : esIOS ? '#tarjetaNavegador' : /windows/i.test(ua) ? '#tarjetaWindows' : '#tarjetaNavegador';
    const el = $(sug); if (el) el.classList.add('sugerida');
  }
  function instrucciones(){
    if (esIOS) return toast('En el iPhone: toca Compartir (el cuadrito con la flecha) y luego «Agregar a pantalla de inicio».', 'info');
    if (esAndroid) return toast('Abre el menú ⋮ de Chrome y toca «Instalar app» o «Agregar a la pantalla principal».', 'info');
    toast('En Chrome o Edge: toca el ícono de instalar en la barra de direcciones, o el menú ⋮ › «Instalar El Guineo Dulce».', 'info');
  }
  async function instalar(){
    if (!aviso) { instrucciones(); return; }
    const a = aviso; aviso = null;
    try { a.prompt(); const r = await a.userChoice; if (r && r.outcome === 'accepted') toast('¡Listo! Ya tienes El Guineo Dulce como app. 🍫🍌'); } catch (e) { instrucciones(); }
    pintar();
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; pintar(); });
  window.addEventListener('appinstalled', () => { aviso = null; toast('¡Listo! El Guineo Dulce quedó instalada en tu equipo. 🍫🍌'); pintar(); });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', pintar);
  document.addEventListener('click', e => { const b = e.target.closest('[data-instalar]'); if (b) { e.preventDefault(); instalar(); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('#descApk, #descWindows'); if (!a || a.classList.contains('disabled')) return;
    toast(a.id === 'descApk' ? 'Descargando la app de Android… Ábrela desde Descargas para instalarla.' : 'Descargando el programa… Ábrelo desde Descargas para instalarlo.', 'info');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintar); else pintar();
  window.GUINEO_APP = {instalar, dentroDeApp, estado: () => ({aviso: !!aviso, instalada: instalada(), enApk, enWindowsApp, botones: botones().length})};
})();
