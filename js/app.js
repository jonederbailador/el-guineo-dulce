/**
 * ============================================================================
 * EL GUINEO DULCE · Lógica principal (catálogo, carrito, pedidos por WhatsApp,
 * Deuna, feria con QR, contacto, aportes y equipo).
 * Basado en el funcionamiento de Empanaditas Delicias (ISTAE · Desarrollo de Software).
 * ============================================================================
 */
'use strict';
(function () {
  const CFG = window.GUINEO_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const usd = n => `$${n.toFixed(2).replace('.', ',')} USD`;
  const LS_CARRITO = 'guineo_carrito', LS_FERIA = 'guineo_feria';

  /* ---------- notificaciones ---------- */
  function toast(msg, tipo = 'success'){
    const icon = {success: 'bi-check-circle-fill text-success', warning: 'bi-exclamation-triangle-fill text-warning', danger: 'bi-x-circle-fill text-danger', info: 'bi-info-circle-fill text-info'}[tipo];
    const el = document.createElement('div');
    el.className = 'toast align-items-center text-bg-dark border-0 shadow-lg'; el.setAttribute('role', 'alert');
    el.innerHTML = `<div class="d-flex"><div class="toast-body d-flex align-items-center gap-2"><i class="bi ${icon} fs-5"></i><span>${esc(msg)}</span></div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>`;
    $('#toastContainer').appendChild(el);
    const t = new bootstrap.Toast(el, {delay: 3200}); t.show(); el.addEventListener('hidden.bs.toast', () => el.remove());
  }

  /* ---------- catálogo de productos ---------- */
  const productos = Object.values(CFG.PRODUCTOS);
  const REGALO = CFG.REGALO || null, conRegalo = id => !!REGALO && REGALO.con.includes(id);
  const paneladas = items => items.reduce((s, i) => s + (conRegalo(i.id) ? i.q : 0), 0);
  const sello = `<span class="sello-panelada"><img src="${REGALO ? esc(REGALO.foto) : ''}" alt=""><b>+ Panelada<br>gratis</b></span>`;
  // sabores: botones «Chocolate · Higos · Arándanos» encima del catálogo y del carrito (mismos precios en todos)
  const SABORES = CFG.SABORES || [{id: 'chocolate', nombre: 'Chocolate', icono: '🍫'}];
  const saborDe = p => p.sabor || 'chocolate';
  let saborVisto = 'chocolate';
  const botonesSabor = donde => SABORES.length < 2 ? '' : `<div class="sabores" role="tablist" aria-label="Sabores">${SABORES.map(s =>
    `<button type="button" class="sabor${s.id === saborVisto ? ' activo' : ''}" role="tab" aria-selected="${s.id === saborVisto}" data-sabor="${s.id}" data-donde="${donde}"><span aria-hidden="true">${s.icono || ''}</span> ${esc(s.nombre)}</button>`).join('')}</div>`;
  function pintarCatalogo(){
    const lista = productos.filter(p => saborDe(p) === saborVisto);
    $('#catalogoSabores').innerHTML = botonesSabor('catalogo');
    $('#catalogoProductos').innerHTML = lista.map(p => `
    <div class="col-md-6 col-xl-3"><article class="tarjeta producto">
      <div class="foto"><img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy"><span class="etiqueta">${esc(p.etiqueta)}</span>${conRegalo(p.id) ? sello : ''}</div>
      <div class="cuerpo"><h3 class="h5 mb-1">${esc(p.nombre)}</h3><div class="precio">${usd(p.precio)}</div><small class="text-muted-suave">${esc(p.corto)}</small>
        <ul>${p.detalle.map(d => `<li><i class="bi bi-check2-circle"></i>${esc(d)}</li>`).join('')}</ul>
        <button class="btn btn-oro mt-auto" type="button" data-agregar="${p.id}"><i class="bi bi-cart-plus"></i> Agregar al pedido</button></div>
    </article></div>`).join('');
    $('#miniProductos').innerHTML = botonesSabor('mini') + lista.map(p => `
    <div class="mini-producto"><img src="${esc(p.foto)}" alt=""><div class="flex-fill"><h4>${esc(p.nombre)}</h4><span class="precio">${usd(p.precio)}</span>${conRegalo(p.id) ? ' <small class="regalo-mini"><i class="bi bi-gift-fill"></i> + panelada</small>' : ''}</div>
    <button class="btn btn-sm btn-neon" type="button" data-agregar="${p.id}"><i class="bi bi-plus-lg"></i> Agregar</button></div>`).join('');
  }
  if (!$('#catalogoSabores')) $('#catalogoProductos').insertAdjacentHTML('beforebegin', '<div id="catalogoSabores"></div>');
  pintarCatalogo();
  document.addEventListener('click', e => { const b = e.target.closest('[data-sabor]'); if (!b) return; verSabor(b.dataset.sabor); });
  function verSabor(id){ if (!SABORES.some(s => s.id === id)) return; saborVisto = id; pintarCatalogo(); }

  /* ---------- carrito ---------- */
  const carrito = {};
  try { Object.assign(carrito, JSON.parse(localStorage.getItem(LS_CARRITO) || '{}')); } catch (e) { /* */ }
  productos.forEach(p => { carrito[p.id] = Math.max(0, Math.min(99, +carrito[p.id] || 0)); });
  function totales(){
    let qty = 0, total = 0; const items = [];
    productos.forEach(p => { const q = carrito[p.id]; if (q > 0) { qty += q; total += q * p.precio; items.push({...p, q, linea: q * p.precio}); } });
    return {qty, total, items, regalo: paneladas(items)};
  }
  const textoRegalo = n => `${n} ${n === 1 ? 'panelada' : 'paneladas'} de regalo`;
  if (REGALO && $('#paneladaTexto')) $('#paneladaTexto').textContent = REGALO.texto;
  function pintarCarrito(){
    const {qty, total, items, regalo} = totales();
    try { localStorage.setItem(LS_CARRITO, JSON.stringify(carrito)); } catch (e) { /* */ }
    $('#navCartBadge').textContent = qty;
    const u = `${qty} ${qty === 1 ? 'unidad' : 'unidades'}`;
    $('#cartTotalQty').textContent = u; $('#cartSubtotal').textContent = usd(total); $('#cartTotal').textContent = usd(total);
    $('#formSummaryText').textContent = `${u} — Total: ${usd(total)}`;
    $('#formItemsBreakdown').textContent = items.length ? items.map(i => `${i.q} × ${i.nombre}`).join(' · ') + (regalo ? ` · 🎁 ${textoRegalo(regalo)}` : '') : 'Agrega al menos una porción desde el catálogo o el carrito.';
    $('#cartItemsContainer').innerHTML = items.length ? items.map(i => `
      <div class="linea-carrito"><span class="nombre">${esc(i.nombre)}<br><small class="text-muted-suave">${usd(i.precio)} c/u</small></span>
      <span class="cantidad"><button type="button" data-menos="${i.id}" aria-label="Quitar uno">−</button><span>${i.q}</span><button type="button" data-agregar="${i.id}" aria-label="Agregar uno">+</button></span>
      <b>${usd(i.linea)}</b></div>`).join('') + (regalo ? `
      <div class="linea-carrito linea-regalo"><img src="${esc(REGALO.foto)}" alt=""><span class="nombre">${esc(textoRegalo(regalo))}<br><small class="text-muted-suave">una por cada porción</small></span><b>GRATIS</b></div>` : '')
      : '<div class="carrito-vacio"><i class="bi bi-cart"></i><p class="mb-0 mt-2"><b>Tu carrito está vacío</b><br>Haz clic en «Agregar» en cualquiera de nuestras opciones.</p></div>';
  }
  function agregar(id, n = 1, silencio = false){
    if (!(id in carrito)) return false;
    carrito[id] = Math.max(0, Math.min(99, carrito[id] + n)); pintarCarrito();
    if (!silencio && n > 0) toast(`Agregaste ${CFG.PRODUCTOS[id].nombre}`);
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-agregar]'), m = e.target.closest('[data-menos]');
    if (a) agregar(a.dataset.agregar, 1); if (m) agregar(m.dataset.menos, -1);
  });
  function vaciar(){ productos.forEach(p => { carrito[p.id] = 0; }); pintarCarrito(); }
  // pedido nuevo: carrito vacío y datos del formulario en blanco
  function nuevoPedido(){
    vaciar();
    ['#customerName', '#customerPhone', '#orderNotes'].forEach(s => { $(s).value = ''; });
    $('#payMethod').value = 'Deuna (QR)'; $('#payMethod').dispatchEvent(new Event('change'));
  }
  $('#clearCartBtn').addEventListener('click', () => { vaciar(); toast('Carrito vacío', 'info'); });
  pintarCarrito();

  /* ---------- pedido por WhatsApp ---------- */
  const modalPedido = new bootstrap.Modal($('#orderConfirmModal'));
  const waUrl = texto => `https://wa.me/${CFG.WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
  $('#payMethod').addEventListener('change', e => { $('#payHint').textContent = e.target.value === 'Efectivo' ? 'Pagas en efectivo al recibir tu pedido.' : 'Ver el QR de Deuna y envía el comprobante por WhatsApp.'; });
  $('#orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const {qty, total, items, regalo} = totales();
    const nombre = $('#customerName').value.trim(), tel = $('#customerPhone').value.trim();
    if (!qty) { toast('Agrega al menos un producto a tu carrito', 'warning'); return; }
    if (nombre.length < 2) { toast('Escribe tu nombre', 'warning'); $('#customerName').focus(); return; }
    if (!/^[0-9+ ]{7,15}$/.test(tel)) { toast('Escribe un número de contacto válido', 'warning'); $('#customerPhone').focus(); return; }
    const pago = $('#payMethod').value, notas = $('#orderNotes').value.trim();
    const msg = [`¡Hola, ${CFG.NOMBRE}! 🍌🍫 Quiero hacer este pedido:`, '', ...items.map(i => `• ${i.q} × ${i.nombre} — ${usd(i.linea)}`), ...(regalo ? [`🎁 ${textoRegalo(regalo)[0].toUpperCase() + textoRegalo(regalo).slice(1)} — GRATIS`] : []), '',
      `Total: ${usd(total)} (${qty} ${qty === 1 ? 'unidad' : 'unidades'})`, `Nombre: ${nombre}`, `Contacto: ${tel}`, `Forma de pago: ${pago}`, notas ? `Observaciones: ${notas}` : ''].filter(l => l !== null).join('\n').trim();
    $('#whatsappMessagePreview').textContent = msg;
    const ok = /^[0-9]{10,15}$/.test(CFG.WHATSAPP_NUMBER);
    $('#whatsappConfigAlert').hidden = ok; $('#openWhatsappLink').classList.toggle('disabled', !ok);
    $('#openWhatsappLink').href = ok ? waUrl(msg) : '#';
    modalPedido.show();
  });
  // al enviarlo por WhatsApp, ese pedido se borra y la página queda lista para uno nuevo
  $('#openWhatsappLink').addEventListener('click', e => {
    if (e.currentTarget.classList.contains('disabled')) return;
    // control de ventas: este pedido queda registrado para el reporte
    const {items} = totales();
    if (items.length && window.GUINEO_VENTAS) window.GUINEO_VENTAS.registrar({
      id: `P${Date.now()}`, cliente: $('#customerName').value.trim(), telefono: $('#customerPhone').value.trim(),
      pago: $('#payMethod').value, notas: $('#orderNotes').value.trim(),
      items: items.map(i => ({id: i.id, nombre: i.nombre, q: i.q, precio: i.precio, linea: i.linea})),
    });
    setTimeout(() => { nuevoPedido(); modalPedido.hide(); toast('Pedido enviado. Ya puedes hacer uno nuevo.'); document.dispatchEvent(new CustomEvent('guineo:pedido-enviado')); }, 300);
  });
  $('#copyOrderMsgBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#whatsappMessagePreview').textContent); toast('Mensaje copiado'); } catch (e) { toast('No se pudo copiar', 'danger'); }
  });

  /* ---------- Deuna ---------- */
  const qr = new Image(); qr.alt = 'Código QR de Deuna para pagar'; qr.onload = () => { $('#deunaQr').innerHTML = ''; $('#deunaQr').appendChild(qr); };
  qr.onerror = () => { $('#deunaQr').innerHTML = '<div class="qr-pendiente"><span><i class="bi bi-qr-code fs-1 d-block"></i>Coloca el QR de Deuna en <b>img/qr-deuna.png</b></span></div>'; };
  if (CFG.DEUNA.qr) qr.src = CFG.DEUNA.qr; else qr.onerror();
  $('#deunaBeneficiario').innerHTML = (CFG.DEUNA.beneficiario ? `Beneficiaria: <b>${esc(CFG.DEUNA.beneficiario)}</b>${CFG.DEUNA.banco ? ' · ' + esc(CFG.DEUNA.banco) : ''}` : '')
    + (CFG.DEUNA.cartel ? `<br><a class="btn btn-sm btn-light mt-2" href="${esc(CFG.DEUNA.cartel)}" download><i class="bi bi-file-earmark-pdf"></i> Descargar QR de pago (PDF)</a>` : '');

  /* ---------- feria (editable, se guarda en este navegador) ---------- */
  let feria = {...CFG.FERIA}; try { Object.assign(feria, JSON.parse(localStorage.getItem(LS_FERIA) || '{}')); } catch (e) { /* */ }
  const pintarFeria = () => { $('#fairDateDisplay').textContent = feria.fecha; $('#fairHoursDisplay').textContent = feria.horario; $('#fairStandDisplay').textContent = feria.stand; };
  pintarFeria();
  const editar = on => { $('#fairEditForm').hidden = !on; $('#fairDisplayMode').hidden = on; if (on) { $('#fairDateInput').value = feria.fecha; $('#fairHoursInput').value = feria.horario; $('#fairStandInput').value = feria.stand; } };
  $('#toggleEditFairBtn').addEventListener('click', () => editar($('#fairEditForm').hidden));
  $('#cancelEditFairBtn').addEventListener('click', () => editar(false));
  $('#fairEditForm').addEventListener('submit', e => { e.preventDefault(); feria = {fecha: $('#fairDateInput').value.trim() || CFG.FERIA.fecha, horario: $('#fairHoursInput').value.trim() || CFG.FERIA.horario, stand: $('#fairStandInput').value.trim() || CFG.FERIA.stand};
    try { localStorage.setItem(LS_FERIA, JSON.stringify(feria)); } catch (er) { /* */ } pintarFeria(); editar(false); toast('Datos de la feria guardados'); });
  window.GUINEO_FERIA = () => feria;

  /* ---------- QR de la página ---------- */
  const urlPedidos = location.href.split('#')[0] + '#pedidos';
  try { new QRCode($('#qrcodeContainer'), {text: urlPedidos, width: 200, height: 200, colorDark: '#120b2e', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M}); } catch (e) { $('#qrcodeContainer').textContent = 'No se pudo generar el QR.'; }
  $('#downloadQrBtn').addEventListener('click', () => {
    const c = $('#qrcodeContainer canvas'), img = $('#qrcodeContainer img'); const src = c ? c.toDataURL('image/png') : img && img.src;
    if (!src) return; const a = document.createElement('a'); a.href = src; a.download = 'QR-El-Guineo-Dulce.png'; a.click();
  });

  /* ---------- contacto ---------- */
  $('#directWhatsappBtn').addEventListener('click', () => {
    if (!/^[0-9]{10,15}$/.test(CFG.WHATSAPP_NUMBER)) { toast('Falta configurar el número de WhatsApp (js/config.js)', 'warning'); return; }
    window.open(waUrl(`¡Hola, ${CFG.NOMBRE}! Quisiera información.`), '_blank', 'noopener');
  });
  $('#socialLinksList').innerHTML = CFG.REDES.length ? CFG.REDES.map(r => `<a class="me-3" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><i class="bi ${esc(r.icono)}"></i> ${esc(r.nombre)}</a>`).join('') : 'Redes sociales disponibles próximamente (configurables en js/config.js).';
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#contactName').value.trim(), r = $('#contactReach').value.trim(), m = $('#contactMsg').value.trim();
    if (!n || !r || !m) { toast('Completa todos los campos', 'warning'); return; }
    const texto = `¡Hola, ${CFG.NOMBRE}! Soy ${n} (${r}).\n${m}`;
    if (/^[0-9]{10,15}$/.test(CFG.WHATSAPP_NUMBER)) window.open(waUrl(texto), '_blank', 'noopener');
    else { navigator.clipboard?.writeText(texto).catch(() => {}); toast('Mensaje copiado: falta configurar el WhatsApp del emprendimiento', 'info'); }
    e.target.reset();
  });

  /* ---------- aportes (solo en este navegador) ---------- */
  $('#suggestion-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const s = {nombre: $('#suggestion-name').value.trim(), correo: $('#suggestion-email').value.trim(), tipo: $('#suggestion-type').value, mensaje: $('#suggestion-message').value.trim(), fecha: new Date().toISOString()};
    if (!s.tipo || !s.mensaje) { $('#suggestion-status').textContent = 'Elige una categoría y escribe tu mensaje.'; return; }
    let lista = []; try { lista = JSON.parse(localStorage.getItem('guineo_sugerencias') || '[]'); } catch (er) { /* */ }
    lista.push(s); try { localStorage.setItem('guineo_sugerencias', JSON.stringify(lista.slice(-50))); } catch (er) { /* */ }
    e.target.reset(); $('#suggestion-status').textContent = `✅ Sugerencia guardada en este dispositivo (${lista.length} en total).`;
  });

  /* ---------- equipo ---------- */
  const ini = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
  const caraDe = p => p.foto ? `<img class="foto-integrante" src="${esc(p.foto)}" alt="Foto de ${esc(p.nombre)}" loading="lazy">` : `<div class="avatar-iniciales">${esc(ini(p.nombre))}</div>`;
  const tarjetaPersona = (p, rol) => `<div class="col-6 col-md-4 col-lg-3 col-xxl-2"><div class="tarjeta integrante">${caraDe(p)}<h3>${esc(p.nombre)}</h3><small>${esc(p.rol || rol)}</small></div></div>`;
  const tarjetaDocente = p => `<div class="col-md-8 col-lg-6"><div class="tarjeta integrante docente">${caraDe(p)}<div class="text-start"><span class="rol-docente"><i class="bi bi-mortarboard-fill"></i> ${esc(p.rol || 'Docente tutor')}</span><h3>${esc(p.nombre)}</h3><small>Carrera de Desarrollo de Software · ISTAE</small></div></div></div>`;
  $('#gridEquipo').innerHTML = (CFG.EQUIPO.length || CFG.DOCENTES.length)
    ? CFG.DOCENTES.map(tarjetaDocente).join('')
      + (CFG.EQUIPO.length ? `<div class="col-12 text-center mt-4"><h3 class="subtitulo-equipo"><i class="bi bi-people-fill"></i> Estudiantes emprendedores · ${esc(CFG.CURSO || 'Desarrollo de Software')}</h3></div>` : '')
      + CFG.EQUIPO.map(p => tarjetaPersona(p, CFG.CURSO || 'Desarrollo de Software')).join('')
    : '<div class="col-md-8 text-center"><p class="text-muted-suave mb-0"><i class="bi bi-people"></i> Los nombres del equipo y de los docentes responsables se agregan en <b>js/config.js</b> (EQUIPO y DOCENTES).</p></div>';

  /* lo que usan los asistentes */
  /* ---------- pantalla blanca o negra ---------- */
  function tema(t){
    const oscuro = t === 'oscuro', raiz = document.documentElement;
    if (oscuro) { raiz.dataset.tema = 'oscuro'; raiz.setAttribute('data-bs-theme', 'dark'); } else { delete raiz.dataset.tema; raiz.removeAttribute('data-bs-theme'); }
    try { localStorage.setItem('guineo_tema', oscuro ? 'oscuro' : 'claro'); } catch (e) { /* */ }
    const b = $('#btnTema'), txt = oscuro ? 'Pantalla blanca' : 'Pantalla negra';
    b.innerHTML = `<i class="bi ${oscuro ? 'bi-sun-fill' : 'bi-moon-stars-fill'}"></i><span class="d-lg-none ms-2">${txt}</span>`;
    b.title = `Cambiar a ${txt.toLowerCase()}`; b.setAttribute('aria-label', b.title);
    return oscuro ? 'oscuro' : 'claro';
  }
  const temaActual = () => document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro';
  tema(temaActual());
  $('#btnTema').addEventListener('click', () => tema(temaActual() === 'oscuro' ? 'claro' : 'oscuro'));

  window.GUINEO = {agregar, totales, usd, toast, productos, tema, temaActual, vaciar, nuevoPedido, conRegalo, paneladas};
})();
