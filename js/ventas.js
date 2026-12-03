/**
 * EL GUINEO DULCE · Control de pedidos y reporte de ventas
 * - Cada pedido que se envía por WhatsApp («Abrir WhatsApp») queda registrado:
 *   en el servidor local (servidor.js → _ventas\pedidos.json) y, de respaldo, en este navegador.
 * - Orbis o la Bichota dan el reporte en voz, arman el PDF y lo dejan listo para enviarlo al WhatsApp del dueño.
 */
(function () {
  'use strict';
  const CFG = window.GUINEO_CONFIG || {};
  const LS = 'guineo_ventas';
  const usd = n => (window.GUINEO ? window.GUINEO.usd(n) : `$${Number(n).toFixed(2)}`);
  const conServidor = /^https?:$/.test(location.protocol);
  const diaDe = f => new Date(f).toLocaleDateString('sv-SE'); // AAAA-MM-DD en hora local
  const fechaHora = f => new Date(f).toLocaleString('es-EC', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
  const fechaCorta = d => new Date(d + 'T12:00:00').toLocaleDateString('es-EC', {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'});

  function locales() { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } }

  /* ---------- registrar un pedido ---------- */
  function registrar(p) {
    const reg = {...p, fecha: new Date().toISOString()};
    reg.unidades = reg.items.reduce((s, i) => s + i.q, 0);
    reg.total = Math.round(reg.items.reduce((s, i) => s + i.linea, 0) * 100) / 100;
    const l = locales(); l.push(reg);
    try { localStorage.setItem(LS, JSON.stringify(l.slice(-2000))); } catch (e) { /* */ }
    if (conServidor) fetch('/api/pedidos', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(reg), keepalive: true}).catch(() => {});
    return reg;
  }

  /* ---------- todos los pedidos: los del servidor más los que solo quedaron en este navegador ---------- */
  async function todos() {
    let srv = null;
    if (conServidor) {
      try { const r = await fetch('/api/pedidos', {cache: 'no-store'}); if (r.ok) srv = (await r.json()).pedidos; } catch (e) { /* sin servidor */ }
    }
    const l = locales();
    if (!srv) return l.sort((a, b) => a.fecha.localeCompare(b.fecha));
    const ids = new Set(srv.map(x => x.id));
    return srv.concat(l.filter(x => !ids.has(x.id))).sort((a, b) => a.fecha.localeCompare(b.fecha));
  }

  /* ---------- período: hoy, ayer, semana, mes o todo ---------- */
  function periodo(clave) {
    const hoy = new Date(), d = n => { const x = new Date(hoy); x.setDate(x.getDate() - n); return x.toLocaleDateString('sv-SE'); };
    const mes = hoy.toLocaleDateString('sv-SE').slice(0, 7);
    const nombreMes = hoy.toLocaleDateString('es-EC', {month: 'long', year: 'numeric'});
    return ({
      hoy: {clave, titulo: `Hoy, ${fechaCorta(d(0))}`, voz: 'de hoy', ok: p => diaDe(p.fecha) === d(0)},
      ayer: {clave, titulo: `Ayer, ${fechaCorta(d(1))}`, voz: 'de ayer', ok: p => diaDe(p.fecha) === d(1)},
      semana: {clave, titulo: `Últimos 7 días (${fechaCorta(d(6))} al ${fechaCorta(d(0))})`, voz: 'de los últimos siete días', ok: p => diaDe(p.fecha) >= d(6)},
      mes: {clave, titulo: `Mes de ${nombreMes}`, voz: `del mes de ${nombreMes.replace(/ de \d+$/, '')}`, ok: p => diaDe(p.fecha).slice(0, 7) === mes},
    })[clave] || {clave: 'todo', titulo: 'Todas las ventas registradas', voz: 'de todas las ventas', ok: () => true};
  }

  function resumir(lista) {
    const prod = {}, pago = {}, dia = {};
    let unidades = 0, total = 0;
    lista.forEach(p => {
      unidades += p.unidades; total += p.total;
      p.items.forEach(i => { const x = prod[i.nombre] = prod[i.nombre] || {nombre: i.nombre, q: 0, precio: i.precio, total: 0}; x.q += i.q; x.total += i.linea; });
      const k = /efectivo/i.test(p.pago) ? 'Efectivo' : 'Deuna (QR)'; const y = pago[k] = pago[k] || {forma: k, pedidos: 0, total: 0}; y.pedidos++; y.total += p.total;
      const dd = diaDe(p.fecha); const z = dia[dd] = dia[dd] || {dia: dd, pedidos: 0, unidades: 0, total: 0}; z.pedidos++; z.unidades += p.unidades; z.total += p.total;
    });
    const porProducto = Object.values(prod).sort((a, b) => b.q - a.q);
    const con = (CFG.REGALO && CFG.REGALO.con) || [];
    const paneladas = lista.reduce((s, p) => s + p.items.reduce((t, i) => t + (con.includes(i.id) ? i.q : 0), 0), 0);
    return {pedidos: lista.length, unidades, paneladas, total: Math.round(total * 100) / 100, promedio: lista.length ? total / lista.length : 0,
      porProducto, porPago: Object.values(pago), porDia: Object.values(dia).sort((a, b) => a.dia.localeCompare(b.dia))};
  }

  async function reporte(clave) {
    const per = periodo(clave), lista = (await todos()).filter(per.ok);
    return {per, lista, r: resumir(lista), generado: new Date()};
  }

  /* ---------- textos: voz y WhatsApp ---------- */
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  function textoVoz(rep, a) {
    const {per, r} = rep;
    if (!r.pedidos) return `Todavía no hay pedidos registrados ${per.voz === 'de todas las ventas' ? '' : per.voz}. Un pedido se cuenta cuando se toca «Abrir WhatsApp» para enviarlo.`.replace(/\s+\./, '.');
    const top = r.porProducto[0], pagos = r.porPago.map(x => `${x.forma === 'Efectivo' ? 'en efectivo' : 'con Deuna'}, ${plural(x.pedidos, 'pedido', 'pedidos')} por ${usd(x.total)}`).join('; ');
    return `Reporte de ventas ${per.voz}: ${plural(r.pedidos, 'pedido', 'pedidos')}, ${plural(r.unidades, 'unidad', 'unidades')} y un total de ${usd(r.total)}. `
      + `Lo más vendido: ${top.nombre.toLowerCase()}, con ${plural(top.q, 'unidad', 'unidades')}. Pagos: ${pagos}. `
      + (r.paneladas ? `Paneladas regaladas: ${r.paneladas}. ` : '')
      + `Ya te descargué el reporte en PDF. ${a && a.femenina ? 'Toca «Enviar a mi WhatsApp» y te lo mando, mi amor.' : 'Toca «Enviar a mi WhatsApp» y se lo mando, pana.'}`;
  }
  function textoWhatsapp(rep, nombre) {
    const {per, r} = rep;
    return [`📊 *Reporte de ventas · ${CFG.NOMBRE || 'El Guineo Dulce'}*`, `Período: ${per.titulo}`, '',
      `Pedidos: ${r.pedidos}`, `Unidades: ${r.unidades}`, `Total vendido: ${usd(r.total)}`, `Promedio por pedido: ${usd(r.promedio)}`, `Paneladas regaladas: ${r.paneladas}`, '',
      '*Por producto*', ...r.porProducto.map(p => `• ${p.q} × ${p.nombre}: ${usd(p.total)}`), '',
      '*Por forma de pago*', ...r.porPago.map(p => `• ${p.forma}: ${p.pedidos} · ${usd(p.total)}`), '',
      `📎 PDF: ${nombre}`].join('\n');
  }

  /* ---------- PDF (jsPDF desde cdnjs, se carga solo cuando se pide el reporte) ---------- */
  const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
  let cargando = null;
  function script(src) { return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => mal(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); }); }
  function libs() { if (window.jspdf && window.jspdf.jsPDF.API.autoTable) return Promise.resolve(); return cargando || (cargando = script(LIBS[0]).then(() => script(LIBS[1])).catch(e => { cargando = null; throw e; })); }
  function logoPng() {
    return new Promise(ok => { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); const s = Math.min(200 / im.width, 200 / im.height); g.drawImage(im, (200 - im.width * s) / 2, (200 - im.height * s) / 2, im.width * s, im.height * s); ok(c.toDataURL('image/png')); } catch (e) { ok(null); } }; im.onerror = () => ok(null); im.src = 'img/logo-el-guineo-dulce.webp'; });
  }
  const nombreArchivo = rep => `Reporte_ventas_El_Guineo_Dulce_${rep.per.clave}_${rep.generado.toLocaleDateString('sv-SE')}_${String(rep.generado.getHours()).padStart(2, '0')}h${String(rep.generado.getMinutes()).padStart(2, '0')}.pdf`;

  async function pdf(rep, quien) {
    await libs();
    const {jsPDF} = window.jspdf, doc = new jsPDF({unit: 'mm', format: 'a4'}), W = 210, logo = await logoPng();
    const {per, r, lista} = rep, VIOLETA = [46, 16, 101], ORO = [245, 180, 0];
    // cabecera
    doc.setFillColor(...VIOLETA); doc.rect(0, 0, W, 36, 'F');
    doc.setFillColor(...ORO); doc.rect(0, 36, W, 1.6, 'F');
    if (logo) doc.addImage(logo, 'PNG', 12, 6, 24, 24);
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(19); doc.text('Reporte de ventas', logo ? 41 : 14, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(`${CFG.NOMBRE || 'El Guineo Dulce'} · ISTAE · San Lorenzo, Esmeraldas`, logo ? 41 : 14, 23);
    doc.text(`Período: ${per.titulo}`, logo ? 41 : 14, 29);
    doc.setFontSize(8.5); doc.text(`Generado: ${fechaHora(rep.generado)}`, W - 12, 12, {align: 'right'});
    if (quien) doc.text(`Por: ${quien}`, W - 12, 17, {align: 'right'});
    // tarjetas de resumen
    const tarjetas = [['Pedidos', String(r.pedidos)], ['Unidades', String(r.unidades)], ['Total vendido', usd(r.total)], ['Promedio por pedido', usd(r.promedio)]];
    const ancho = (W - 24 - 9) / 4;
    tarjetas.forEach(([t, v], k) => {
      const x = 12 + k * (ancho + 3); doc.setFillColor(248, 244, 255); doc.setDrawColor(200, 180, 245); doc.roundedRect(x, 44, ancho, 22, 2.5, 2.5, 'FD');
      doc.setTextColor(110, 90, 150); doc.setFontSize(8.5); doc.text(t.toUpperCase(), x + 4, 51);
      doc.setTextColor(...VIOLETA); doc.setFont('helvetica', 'bold'); doc.setFontSize(k >= 2 ? 12 : 16); doc.text(v, x + 4, 61); doc.setFont('helvetica', 'normal');
    });
    let y = 76;
    if (r.pedidos) { doc.setTextColor(180, 83, 9); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(`Paneladas regaladas (una por cada porción): ${r.paneladas}`, 12, 73); doc.setFont('helvetica', 'normal'); y = 84; }
    const titulo = t => { if (y > 260) { doc.addPage(); y = 18; } doc.setTextColor(...VIOLETA); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(t, 12, y); doc.setFont('helvetica', 'normal'); y += 3; };
    const tabla = (head, body, extra = {}) => {
      doc.autoTable({startY: y, head: [head], body, margin: {left: 12, right: 12}, theme: 'grid',
        styles: {font: 'helvetica', fontSize: 9, cellPadding: 2, lineColor: [225, 215, 245], textColor: [40, 30, 60]},
        headStyles: {fillColor: VIOLETA, textColor: 255, fontStyle: 'bold'}, alternateRowStyles: {fillColor: [251, 249, 255]}, ...extra});
      y = doc.lastAutoTable.finalY + 10;
    };
    if (!r.pedidos) {
      doc.setTextColor(90, 80, 110); doc.setFontSize(11); doc.text('No hay pedidos registrados en este período.', 12, y + 4);
      doc.setFontSize(9); doc.text('Un pedido se registra cuando el cliente toca «Abrir WhatsApp» para enviarlo.', 12, y + 11);
    } else {
      titulo('Ventas por producto');
      tabla(['Producto', 'Unidades', 'Precio', 'Subtotal'], r.porProducto.map(p => [p.nombre, p.q, usd(p.precio), usd(p.total)]).concat([[{content: 'TOTAL', styles: {fontStyle: 'bold'}}, {content: r.unidades, styles: {fontStyle: 'bold'}}, '', {content: usd(r.total), styles: {fontStyle: 'bold'}}]]),
        {columnStyles: {1: {halign: 'center'}, 2: {halign: 'right'}, 3: {halign: 'right'}}});
      titulo('Por forma de pago');
      tabla(['Forma de pago', 'Pedidos', 'Total'], r.porPago.map(p => [p.forma, p.pedidos, usd(p.total)]), {columnStyles: {1: {halign: 'center'}, 2: {halign: 'right'}}});
      if (r.porDia.length > 1) { titulo('Por día'); tabla(['Día', 'Pedidos', 'Unidades', 'Total'], r.porDia.map(d => [fechaCorta(d.dia), d.pedidos, d.unidades, usd(d.total)]), {columnStyles: {1: {halign: 'center'}, 2: {halign: 'center'}, 3: {halign: 'right'}}}); }
      titulo('Detalle de pedidos');
      tabla(['N.º', 'Fecha y hora', 'Cliente', 'Celular', 'Productos', 'Pago', 'Total'],
        lista.map((p, k) => [k + 1, fechaHora(p.fecha), p.cliente || '-', p.telefono || '-', p.items.map(i => `${i.q} × ${i.nombre}`).join('\n') + (p.notas ? `\nObs.: ${p.notas}` : ''), /efectivo/i.test(p.pago) ? 'Efectivo' : 'Deuna', usd(p.total)]),
        {styles: {font: 'helvetica', fontSize: 8, cellPadding: 1.6, lineColor: [225, 215, 245], textColor: [40, 30, 60]}, columnStyles: {0: {halign: 'center', cellWidth: 9}, 1: {cellWidth: 27}, 3: {cellWidth: 22}, 5: {cellWidth: 15}, 6: {halign: 'right', cellWidth: 21}}});
    }
    // pie de página
    const paginas = doc.internal.getNumberOfPages();
    for (let i = 1; i <= paginas; i++) {
      doc.setPage(i); doc.setDrawColor(...ORO); doc.line(12, 285, W - 12, 285);
      doc.setTextColor(130, 120, 150); doc.setFontSize(8);
      doc.text(`${CFG.NOMBRE || 'El Guineo Dulce'} · Donde el código y el chocolate se encuentran`, 12, 290);
      doc.text(`Página ${i} de ${paginas}`, W - 12, 290, {align: 'right'});
    }
    return doc.output('blob');
  }

  /* ---------- descargar, enviar a WhatsApp, compartir ---------- */
  function descargar(blob, nombre) {
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  const numeroReporte = () => String(CFG.REPORTE_WHATSAPP || CFG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
  function abrirWhatsapp(texto) { const n = numeroReporte(); window.open(`https://wa.me/${n}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener'); return !!n; }
  // con un toque: menú de compartir del sistema con el PDF adjunto (ahí se elige WhatsApp); si no se puede, devuelve false
  async function compartir(blob, nombre, texto) {
    try {
      const f = new File([blob], nombre, {type: 'application/pdf'});
      if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: 'Reporte de ventas', text: texto}); return true; }
    } catch (e) { if (e && e.name === 'AbortError') return true; }
    return false;
  }

  window.GUINEO_VENTAS = {registrar, todos, reporte, textoVoz, textoWhatsapp, pdf, nombreArchivo, descargar, abrirWhatsapp, compartir,
    puedeCompartir: () => !!(navigator.canShare && window.File && navigator.canShare({files: [new File([''], 'x.pdf', {type: 'application/pdf'})]}))};
})();
