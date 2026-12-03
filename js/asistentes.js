/* ==========================================================================
   Asistentes virtuales de El Guineo Dulce (arriba a la derecha):
   - ORBIS: el asistente de Orbis, de San Lorenzo del Pailón (Esmeraldas), costeño, alegre y amiguero.
   - BICHOTA: personaje original colombiano, caribeña con toque paisa, segura, pulida y muy cariñosa.
     (Es un personaje propio del asistente Orbis; no representa ni imita a ninguna artista real.)
   Voz: la misma voz en vivo del aula virtual de Orbis (Gemini Live: Orbis = Puck, Bichota = Zephyr) con el
   token temporal /api/live-token que entrega servidor.js (pidiéndoselo a Orbis) o el propio Orbis; si no hay
   token, la voz natural del navegador (en Edge: Luis de Ecuador y Salomé de Colombia).
   Micrófono: reconocimiento de voz del navegador (Chrome/Edge). Saben de: productos de guineo, receta,
   pedidos, pagos y feria. «Danos una presentación» recorre la página hablando; «toma mi pedido» pide
   productos, nombre, celular, pago y observaciones, llena el formulario y lo deja listo para WhatsApp.
   ========================================================================== */
'use strict';
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();

  const ASIS = {
    orbis: {
      id: 'orbis', nombre: 'Orbis', color: '#22d3ee', oscuro: '#0e7490', fondo: '#083344', lang: 'es-EC', vozLive: 'Puck', femenina: false,
      sub: 'De San Lorenzo del Pailón · tu pana costeño',
      rig: {img: 'img/asistentes/orbis.png', crop: [510, 430, 560], mouth: {x: 510, y: 482, halfWidth: 75, maxOpen: 30}, chinY: 575, eyes: [[428, 352, 30, 13], [556, 334, 30, 13]], tilt: -8},
      persona: 'Eres Orbis, el asistente virtual alegre, enérgico y muy amiguero de San Lorenzo del Pailón, Esmeraldas, Ecuador. Hablas con la calidez, el ritmo y el acento de la Costa Norte del Ecuador, con muy buena dicción.',
      hola: ['¡Qué más, pana! Soy Orbis, de aquí mismito de San Lorenzo. ¿Le provoca una tortica de guineo con chocolate? Pregúnteme lo que quiera: precios, pedidos, pagos o la receta.'],
      ok: ['¡Vé, qué bacán!', '¡Así mismo, pana!', '¡De una!', '¡Qué chévere!'],
      cierre: ['A lo pana, cualquier cosita me pregunta.', '¡Aquí estoy pa’ lo que necesite!', '¡Eso es todo, mi pana!'],
      noEntiendo: 'Uy, pana, esa no me la sé todavía. Pregúnteme por los precios, cómo pedir, la receta, los pagos o la feria.',
      voz: {hombre: true, pref: ['luis', 'gonzalo', 'jorge', 'raul', 'andres'], regiones: ['ec', 'co', '419', 'mx', 'us'], rate: 1.02, pitch: 1}
    },
    bichota: {
      id: 'bichota', nombre: 'Bichota', color: '#f472b6', oscuro: '#be185d', fondo: '#4a044e', lang: 'es-CO', vozLive: 'Zephyr', femenina: true,
      sub: 'Colombiana, caribeña con toque paisa · la que manda',
      rig: {img: 'img/asistentes/bichota.png', crop: [512, 268, 300], mouth: {x: 513, y: 300, halfWidth: 36, maxOpen: 13}, chinY: 343, eyes: [[467, 238, 18, 10], [555, 225, 18, 10]], tilt: -6},
      persona: 'Eres Bichota, una asistente virtual colombiana con estilo caribeño y toque paisa: segura, elegante, pulida, alegre y muy cariñosa. Es un personaje original; no eres ni imitas a ninguna artista real. Usas un español colombiano natural y sano, apto para todo público.',
      hola: ['¡Ay, holaaa, mi amor! Soy la Bichota, y aquí la que manda en los postres soy yo. ¿Te antojas de una torta de banano con chocolate? Dime qué necesitas: precios, pedidos, pagos o la receta.',
        '¡Ay, qué más, pues, mor! Aquí la Bichota, lista pa’ endulzarte el día. ¿Qué se te antoja: una porción, una torta entera o te cuento los precios?',
        '¡Uy, hola, mi vida! ¿Cómo vas? Soy la Bichota y esta torta de guineo con chocolate es una chimba, ¿sí o qué? Pregúntame lo que quieras.'],
      ok: ['¡Uy, qué rico, mor!', '¡Dale, pues!', '¡Eso, mi vida!', '¡Ay, qué bacano!', '¡Hágale, pues, mor!', '¡Ay, qué chimba!', '¡Uy, qué nota, parce!', '¡Listo, mi amor, de una!'],
      cierre: ['Lo que necesites, aquí está tu Bichota.', '¡Y con flow, mi amor!', 'Pídeme lo que quieras, bebé, que yo te ayudo.', '¿Sí o qué, mor?', '¡Avíseme, pues, que aquí estoy!', 'Cualquier cosita me dices, ¿listo, mi vida?'],
      noEntiendo: 'Ay, no, mor, eso sí no lo tengo todavía. Pregúntame por los precios, cómo pedir, la receta, los pagos o la feria, ¿sí o qué?',
      voz: {hombre: false, pref: ['salome', 'ximena', 'paloma', 'valentina', 'camila', 'andrea', 'sabina', 'helena', 'laura'], regiones: ['co', 'ec', '419', 'mx', 'us'], rate: 1.04, pitch: 1.08}
    }
  };

  /* ================= voz ================= */
  const TTS = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const FEM = /(salome|ximena|paloma|valentina|camila|andrea|sabina|helena|laura|elvira|dalia|lucia|paulina|elena|monica|isabela|francisca|angelica|marisol|female|mujer)/i;
  const MAS = /(luis|gonzalo|jorge|raul|andres|pablo|alvaro|diego|carlos|tomas|gerardo|juan|male|hombre)/i;
  // primero la calidad: las voces viejas de Windows (Helena, Laura, Pablo, Raúl, Sabina…) suenan a robot, así que
  // ganan las naturales de Edge, las de Google (Chrome) y las del celular, aunque no coincida el país
  const NOVEDAD = /\b(eddy|flo|grandma|grandpa|abuel|reed|rocko|sandy|shelley|albert|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|fred|ralph)\b/i;
  function calidadVoz(v){
    if (NOVEDAD.test(norm(v.name))) return -100;
    if (/natural|neural|online|premium|enhanced|mejorad/i.test(v.name)) return 100;
    if (/^microsoft /i.test(v.name)) return -80;
    if (/google/i.test(v.name) || v.localService === false) return 70;
    return 20; // voces del celular (Android, iPhone)
  }
  function vozPara(a){
    const vs = TTS ? TTS.getVoices().filter(v => /^es/i.test(v.lang)) : []; if (!vs.length) return null;
    const reg = v => (v.lang || '').toLowerCase().replace('_', '-').split('-')[1] || '';
    const puntos = v => { const n = norm(v.name); let p = calidadVoz(v);
      if (a.voz.pref.some(x => n.includes(x))) p += 25;
      if ((a.voz.hombre ? MAS : FEM).test(n)) p += 35; else if ((a.voz.hombre ? FEM : MAS).test(n)) p -= 45;
      const i = a.voz.regiones.indexOf(reg(v)); p += i < 0 ? (reg(v) === 'es' ? -10 : 0) : 20 - i * 3;
      return p; };
    return vs.slice().sort((x, y) => puntos(y) - puntos(x))[0];
  }
  // frases enteras juntas (hasta ~130 letras por bloque, unos 11 segundos): menos cortes y menos pausas; Chrome
  // corta los bloques de más de ~15 segundos, por eso no se manda todo de una sola vez
  function bloquesVoz(texto, max = 130){
    const frases = String(texto).match(/[^.!?…]+[.!?…]*\s*/g) || [String(texto)];
    const out = []; let cur = '';
    const poner = p => { if (cur && (cur + p).length > max) { out.push(cur.trim()); cur = ''; } cur += p; };
    frases.forEach(f => { if (f.length > max) (f.match(/[^,;:]+[,;:]?\s*/g) || [f]).forEach(poner); else poner(f); });
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  }
  if (TTS) { TTS.getVoices(); TTS.onvoiceschanged = () => {}; }

  // audio propio para la voz en vivo (y para mover la boca)
  let ctx = null, analizador = null, bins = null, tocandoHasta = 0, fuentes = [];
  function audio(){
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); analizador = ctx.createAnalyser(); analizador.fftSize = 512; bins = new Uint8Array(analizador.frequencyBinCount); analizador.connect(ctx.destination); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  let falsoHabla = false, falsoT = 0, turno = 0;
  function nivelBoca(){
    if (analizador && ctx && tocandoHasta > ctx.currentTime) { analizador.getByteFrequencyData(bins); let s = 0; for (let i = 2; i < 40; i++) s += bins[i]; return Math.min(1, s / 38 / 255 * 1.5); }
    if (falsoHabla) { const t = (performance.now() - falsoT) / 1000; return Math.max(0, Math.sin(t * 27) * .5 + Math.sin(t * 15.3) * .5) * .9; }
    return 0;
  }

  /* --- voz en vivo de Orbis (solo cuando la página está dentro de Orbis) --- */
  // voz en vivo (la misma del aula virtual de Orbis): el servidor del sitio (servidor.js) o el de Orbis entregan
  // un token temporal en /api/live-token. Abierto como archivo, o si no hay token, se usa la voz del navegador.
  // solo en esta computadora o en la red de la casa hay quien entregue el token (servidor.js u Orbis);
  // publicada en internet (GitHub Pages) no se intenta, así la primera frase no espera
  const EN_LOCAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(location.hostname);
  // publicada en internet, el permiso lo da el servidor de voz de Cloudflare (config.js › VOZ_EN_VIVO), que guarda la clave
  const VOZ_NUBE = (window.GUINEO_CONFIG && window.GUINEO_CONFIG.VOZ_EN_VIVO) || '';
  const URL_TOKEN = EN_LOCAL ? '/api/live-token' : VOZ_NUBE;
  const live = {disponible: /^https?:$/.test(location.protocol) && URL_TOKEN ? null : false, sesiones: {}, conectando: {}};
  function conectarLive(a){
    if (live.disponible === false) return Promise.resolve(null);
    if (live.sesiones[a.id]) return Promise.resolve(live.sesiones[a.id]);
    if (!live.conectando[a.id]) live.conectando[a.id] = abrirLive(a).finally(() => { delete live.conectando[a.id]; });
    return live.conectando[a.id];
  }
  async function abrirLive(a){
    try {
      const r = await fetch(URL_TOKEN, {method: 'POST', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.token) throw new Error('sin token');
      const {GoogleGenAI, Modality} = await import('https://esm.run/@google/genai');
      const ai = new GoogleGenAI({apiKey: j.token, httpOptions: {apiVersion: 'v1alpha'}});
      const ses = {cola: [], actual: null, socket: null};
      ses.socket = await ai.live.connect({
        model: 'gemini-3.1-flash-live-preview',
        config: {responseModalities: [Modality.AUDIO], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: a.vozLive}}},
          systemInstruction: {parts: [{text: a.persona + '\nTu voz es pulida, clara, cálida, natural y fluida, con excelente dicción y un ritmo ágil y animado (sin hablar lento ni hacer pausas largas), como una locutora o locutor profesional.\nTu ÚNICA tarea es decir en voz alta, exactamente y completo, el texto que recibes entre <<< y >>>, con tu acento y tu estilo. Lee los precios como dinero (por ejemplo, «once dólares», «un dólar con veinticinco centavos») y los números de celular dígito por dígito. No agregues, no quites y no respondas nada más.'}]}},
        callbacks: {
          onmessage: m => { const sc = m.serverContent; if (!sc || !ses.actual) return;
            for (const p of (sc.modelTurn && sc.modelTurn.parts) || []) { const d = p.inlineData && p.inlineData.data; if (d) ses.actual.trozo(d); }
            if (sc.turnComplete || sc.interrupted) { const j2 = ses.actual; ses.actual = null; j2.fin(); } },
          onclose: () => { if (live.sesiones[a.id] === ses) delete live.sesiones[a.id]; if (ses.actual) { const j2 = ses.actual; ses.actual = null; j2.fin(); } },
        },
      });
      live.disponible = true; live.funciono = true; live.sesiones[a.id] = ses; return ses;
    } catch (e) { if (!live.funciono) live.disponible = false; return null; } // si ya funcionó antes, se reintenta la próxima vez
  }
  // interrumpir a media frase: esa sesión se cierra (si no, el resto de la frase vieja se mezcla con la nueva)
  // y se abre otra al instante para que la siguiente respuesta salga con la misma voz
  function cortarLive(){
    Object.keys(live.sesiones).forEach(id => {
      const s = live.sesiones[id]; if (!s.actual) return;
      const j = s.actual; s.actual = null; delete live.sesiones[id]; try { s.socket.close(); } catch (e) { /* */ } j.fin();
      conectarLive(ASIS[id]);
    });
  }
  function pcm(b64){ const s = atob(b64), n = s.length >> 1, out = new Float32Array(n); for (let i = 0; i < n; i++) { const v = (s.charCodeAt(i * 2 + 1) << 8) | s.charCodeAt(i * 2); out[i] = (v << 16 >> 16) / 32768; } return out; }
  async function hablarLive(a, texto, t){
    const c = audio(); const ses = c && await conectarLive(a); if (!ses || t !== turno) return false;
    return new Promise(res => {
      let empezo = false;
      ses.actual = {
        trozo: b64 => { if (t !== turno) return; const f = pcm(b64), buf = c.createBuffer(1, f.length, 24000); buf.getChannelData(0).set(f);
          const s = c.createBufferSource(); s.buffer = buf; s.connect(analizador); const at = Math.max(c.currentTime + .05, tocandoHasta); s.start(at); tocandoHasta = at + buf.duration; fuentes.push(s); empezo = true; },
        fin: () => { const esperar = () => { if (t !== turno || !ctx || tocandoHasta <= ctx.currentTime + .05) res(empezo); else setTimeout(esperar, 120); }; esperar(); },
      };
      try { ses.socket.sendClientContent({turns: [{role: 'user', parts: [{text: `<<< ${texto} >>>`}]}], turnComplete: true}); } catch (e) { ses.actual = null; res(false); }
      setTimeout(() => { if (!empezo && ses.actual) { ses.actual = null; res(false); } }, 12000);
    });
  }
  // las voces de Google (Chrome) y las naturales de Edge hablan pausado a velocidad 1: se les da más ritmo
  function velocidad(a, v){
    const nom = v ? v.name : '', base = a.voz.rate;
    if (/google/i.test(nom)) return base * 1.2;
    if (/natural|online|neural/i.test(nom)) return base * 1.12;
    if (v && !v.localService) return base * 1.15; // voces de red del celular
    return base * 1.05;
  }
  let colaVoz = []; // Chrome a veces bota las frases de la memoria antes de terminarlas si no se guardan
  function hablarNavegador(a, texto, t){
    return new Promise(res => {
      if (!TTS) { res(); return; }
      // las de Google (Chrome) cortan después de ~15 s: bloques de 190 letras (≈10 s a su velocidad); las demás no cortan
      // y van en bloques largos, que suenan de corrido sin pausas entre frase y frase
      const v = vozPara(a), partes = bloquesVoz(texto, v && /google/i.test(v.name) ? 190 : 420);
      // si no hay voz de hombre buena (Chrome en la computadora solo trae voces naturales de mujer), Orbis
      // usa la natural un poquito más grave en vez de la de Windows que suena a robot
      const pitch = a.voz.hombre && !(v && MAS.test(norm(v.name))) ? .9 : a.voz.pitch;
      let quedan = partes.length, listo = false;
      const tope = setTimeout(() => terminar(), (texto.length / 11 + 6) * 1000);
      function terminar(){ if (listo) return; listo = true; clearTimeout(tope); if (t === turno) falsoHabla = false; res(); }
      const arrancar = () => {
        if (t !== turno) { terminar(); return; }
        // todas las frases a la cola de una vez: el navegador las encadena sin esperar entre una y otra
        colaVoz = partes.map(p => {
          const u = new SpeechSynthesisUtterance(p);
          if (v) { u.voice = v; u.lang = v.lang; } else u.lang = a.lang;
          u.rate = velocidad(a, v); u.pitch = pitch;
          u.onstart = () => { if (t === turno) { falsoHabla = true; falsoT = performance.now(); } };
          u.onend = u.onerror = () => { if (t !== turno || --quedan <= 0) terminar(); };
          return u;
        });
        colaVoz.forEach(u => TTS.speak(u));
        if (TTS.paused) TTS.resume();
      };
      // justo después de cancelar, Chrome a veces se traga la primera frase: se espera un instante
      setTimeout(arrancar, TTS.speaking || TTS.pending ? 120 : 50);
    });
  }
  const dinero = (e, c) => { const d = +e === 1 ? 'un dólar' : `${+e} dólares`; return +c ? `${d} con ${+c} centavos` : d; };
  const limpiarParaVoz = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\p{Extended_Pictographic}|️/gu, ' ')
    .replace(/\$\s?(\d+)[,.](\d\d)(\s*USD)?/g, (m, e, c) => dinero(e, c)).replace(/\s×\s/g, ' de ').replace(/[•«»]/g, ' ')
    .replace(/23 × 13 × 8 cm|23 × 13 cm/g, '23 por 13 centímetros').replace(/\s+/g, ' ').trim();
  let vozActiva = true, ultimoDicho = new Set();
  async function decir(a, texto){
    callar(); const t = turno; if (!vozActiva || !texto) return;
    marcarHabla(a.id, true);
    const limpio = limpiarParaVoz(texto);
    ultimoDicho = new Set(norm(limpio).split(' ').filter(w => w.length > 2)); // para reconocer su propio eco
    const ok = live.disponible !== false && await hablarLive(a, limpio, t);
    if (!ok && t === turno) await hablarNavegador(a, limpio, t);
    if (t === turno) marcarHabla(a.id, false);
  }
  function callar(){
    turno++; falsoHabla = false; if (TTS) try { TTS.cancel(); } catch (e) { /* */ }
    cortarLive();
    fuentes.forEach(s => { try { s.stop(); } catch (e) { /* */ } }); fuentes = []; tocandoHasta = 0;
    Object.keys(ASIS).forEach(id => marcarHabla(id, false));
  }
  function marcarHabla(id, on){ const b = document.querySelector(`.asis-boton[data-asis="${id}"]`); if (b) b.classList.toggle('habla', on); }

  /* ================= cerebro: respuestas con la información de la página ================= */
  const G = () => window.GUINEO;
  const NUM = {un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20};
  function ir(id){
    const el = document.getElementById(id); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
    // en pantallas medianas o pequeñas el panel se minimiza para que se vea la sección
    const p = document.getElementById('asisPanel'); if (p && !p.hidden && window.innerWidth < 1200) p.classList.add('mini');
  }
  function productoDe(n){
    const sinBano = /sin (cobertura|bano|banar|chocolate encima)/.test(n);
    // sabor: «de higos», «de arándanos»; si no dice nada, es el de chocolate de siempre
    const sab = /(higo|higos)/.test(n) ? '_higos' : /(arandan)/.test(n) ? '_arandanos' : '';
    const bano = !sinBano && /(banad|cobertura|banar|con chocolate encima)/.test(n) || (sab && !sinBano && /\bchocolate\b/.test(n));
    if (/(entera|completa|molde|toda la torta|torta grande|la torta)/.test(n) && !/porcion/.test(n)) return (bano ? 'entera_banada' : 'entera') + sab;
    if (bano) return 'cobertura' + sab;
    if (sab) return 'porcion' + sab;
    if (/(porcion|pedazo|tajada|rebanada|torta|pastel|guineo|banano|dulce)/.test(n)) return 'porcion';
    return null;
  }
  function cantidadDe(n){ const m = n.match(/\b(\d{1,2})\b/); if (m) return +m[1]; for (const [w, v] of Object.entries(NUM)) if (new RegExp('\\b' + w + '\\b').test(n)) return v; return 1; }
  // «dos porciones y una torta entera bañada» → [{id:'porcion',q:2},{id:'entera_banada',q:1}]
  function itemsDe(n){
    n = String(n).replace(/\btotal\b.*$/, ' ').replace(/\$?\s?\d+([.,]\d+)?\s*(dolares|dolar|centavos|usd)\b/g, ' '); // «total 25 dólares» no es una cantidad
    return n.split(/\s(?:y|e|mas|tambien|ademas)\s|,/).map(s => s.trim()).filter(Boolean)
      .map(s => ({id: productoDe(s), q: Math.min(20, cantidadDe(s))})).filter(x => x.id);
  }
  const nombreDe = id => G().productos.find(p => p.id === id).nombre;
  function listaProductos(){ return G().productos.filter(p => !p.sabor).map(p => `• ${p.nombre}: ${G().usd(p.precio)}`).join('\n') + '\n' + SABORES_TXT; }
  function listaHablada(){ const ps = G().productos.filter(p => !p.sabor).map(p => `${p.nombre.toLowerCase()} a ${G().usd(p.precio)}`); return ps.slice(0, -1).join(', ') + ' y ' + ps[ps.length - 1]; }
  function resumenCarrito(){ const t = G().totales(); return t.qty ? `${t.items.map(i => `${i.q} × ${i.nombre}`).join(', ')}${t.regalo ? `, más ${t.regalo === 1 ? 'una panelada' : t.regalo + ' paneladas'} de regalo` : ''}. Total: ${G().usd(t.total)}` : ''; }
  // el equipo del proyecto (js/config.js: EQUIPO, DOCENTES, CURSO)
  function equipoTexto(conNombres){
    const C = window.GUINEO_CONFIG || {}, est = C.EQUIPO || [], doc = (C.DOCENTES || [])[0];
    if (!est.length && !doc) return 'El equipo está en la sección «Detrás de El Guineo Dulce», al final de la página.';
    const tutor = doc ? `, guiados por su docente tutor, el ${doc.nombre.replace(/^MSc\.\s*/, 'Máster ')}` : '';
    const nombres = est.map(p => p.nombre.split(' ')[0]);
    const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres.join('');
    return `El Guineo Dulce lo hacen ${est.length} estudiantes emprendedores de primero A de Desarrollo de Software del ISTAE${tutor}.${conNombres && est.length ? ` Son: ${lista}. Sus fotos están al final de la página.` : ''}`;
  }
  const SABORES_TXT = 'Y también tenemos los sabores de higos y de arándanos, todos al mismo precio.';
  const REGALO_TXT ='Y por cada porción, de un dólar o de un dólar con veinticinco, te regalamos una botellita de panelada bien fría.';
  function feriaTexto(){ const f = window.GUINEO_FERIA ? window.GUINEO_FERIA() : {}; return `${String(f.fecha || 'el día que anuncie el ISTAE').replace(/^(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)/i, d => d.toLowerCase())}, ${String(f.horario || '').toLowerCase().replace(/\.\s*$/, '')}`; }
  const SI = /^(si|sii|claro|dale|de una|ok|okay|bueno|listo|confirmo|confirma|confirmalo|correcto|exacto|asi es|por favor|envialo|envia|enviar|enviemos|mandalo|manda|hazlo|perfecto|esta bien)\b/;
  const NO = /^(no|nop|todavia no|espera|cambia|cambiar|corrige)\b/;

  /* ---------- presentación guiada (Orbis o Bichota recorren la página hablando) ---------- */
  let presId = 0;
  function guion(a){
    const D = window.GUINEO_CONFIG.DEUNA || {}, yo = a.femenina ? 'yo misma' : 'yo mismo';
    return [
      {sec: 'inicio', t: a.femenina
        ? '¡Holaaa a todos! Yo soy la Bichota, asistente virtual de El Guineo Dulce, y hoy, con todo el flow, les presento nuestro emprendimiento. El Guineo Dulce es una pastelería artesanal de la carrera de Desarrollo de Software del Instituto Superior Tecnológico Alberto Enríquez, el ISTAE, en San Lorenzo. Nuestro lema: donde el código y el chocolate se encuentran.'
        : '¡Muy buenas a todos, mis panas! Yo soy Orbis, el asistente virtual de El Guineo Dulce, y hoy les presento nuestro emprendimiento. El Guineo Dulce es una pastelería artesanal de la carrera de Desarrollo de Software del Instituto Superior Tecnológico Alberto Enríquez, el ISTAE, aquí en San Lorenzo. Nuestro lema: donde el código y el chocolate se encuentran.'},
      {sec: 'nosotros', t: 'Nuestro propósito es ofrecer un postre delicioso, fresco, casero y económico, aprovechando el guineo maduro de nuestra tierra. Y como somos estudiantes de Desarrollo de Software, los pedidos, los pagos y la atención los hacemos con tecnología, con la ayuda de los asistentes virtuales Orbis y Bichota.'},
      {sec: 'producto', t: `Estos son nuestros productos: ${listaHablada()}. Todo hecho a mano, con banano maduro y chispas de chocolate. ${REGALO_TXT}`},
      {sec: 'elaboracion', t: '¿Y cómo la preparamos? Mezclamos harina, azúcar, mantequilla, huevos y tres bananos bien maduros, le ponemos chispas de chocolate y la horneamos a 163 grados durante una hora y diez minutos. Todo con guantes, gorro y utensilios desinfectados, porque la higiene va primero.'},
      {sec: 'pedidos', t: `Pedir es facilito: agregas lo que quieras al carrito, escribes tu nombre y tu número, y el pedido sale listo por WhatsApp. Y si prefieres, me dices «${a.nombre}, toma mi pedido» y ${yo} te tomo los datos.`},
      {sec: 'pagoDeuna', t: `Puedes pagar con Deuna, escaneando nuestro código QR${D.banco ? ' del ' + D.banco : ''}, o en efectivo cuando recibes tu pedido.`},
      {sec: 'feria', t: `Y nos encuentras en la feria gastronómica: ${feriaTexto()}.`},
      {sec: 'equipo', t: equipoTexto(false)},
      {sec: 'inicio', t: a.femenina
        ? '¡Y eso es El Guineo Dulce, mi amor! Dulce de guineo con sabor a casa y con tecnología. ¿Te tomo tu pedido de una vez?'
        : '¡Y eso es El Guineo Dulce, pana! Dulce de guineo con sabor a casa y con tecnología. ¿Le tomo su pedido de una vez?'},
    ];
  }
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  async function presentar(a){
    const mio = ++presId;
    for (const s of guion(a)) {
      if (mio !== presId || !actual || actual.id !== a.id || panel.hidden) return;
      ir(s.sec); decirMsg(a, s.t, false);
      await decir(a, s.t);
      if (mio !== presId) return;
      await esperar(vozActiva ? 350 : Math.min(9000, s.t.length * 45));
    }
    if (mio === presId) ofrecioPedido = true;
  }
  let ofrecioPedido = false;

  /* ---------- toma del pedido paso a paso ---------- */
  let flujo = null; // {paso}
  const campo = id => document.getElementById(id);
  function iniciarPedido(a, n){
    flujo = {paso: 'productos'}; ofrecioPedido = false; ir('pedidos');
    G().nuevoPedido(); // cada «toma mi pedido» empieza de cero: se borra el pedido anterior
    const its = n ? itemsDe(n.replace(/.*\bpedido\b/, '')) : [];
    its.forEach(x => G().agregar(x.id, x.q, true));
    const r = resumenCarrito(), ok = pick(a.ok);
    if (r) return `${ok} Empezamos un pedido nuevo. Llevas ${r}. ¿Quieres agregar algo más? Si ya está, dime «eso es todo».`;
    return `${ok} Empezamos un pedido nuevo. Tenemos ${listaHablada()}. Cada porción viene con una panelada de regalo. ¿Qué deseas y cuántas?`;
  }
  function pedido(a, texto){
    const n = norm(texto), g = G();
    if (/(cancela|cancelar|olvidalo|ya no quiero|ya no|deten|para el pedido)/.test(n)) { flujo = null; return 'Listo, dejé de tomar el pedido. Tu carrito queda como estaba.'; }
    switch (flujo.paso) {
      case 'productos': {
        if (/(vacia|borra todo|quita todo)/.test(n)) { g.productos.forEach(p => { const q = g.totales().items.find(i => i.id === p.id); if (q) g.agregar(p.id, -q.q, true); }); return 'Vacié el carrito. ¿Qué te anoto?'; }
        if (/(quita|saca|elimina|borra|menos)/.test(n)) {
          const its = itemsDe(n); its.forEach(x => g.agregar(x.id, -x.q, true));
          const r = resumenCarrito(); return its.length ? `Listo, lo quité. ${r ? 'Llevas ' + r + '.' : 'El carrito quedó vacío.'} ¿Algo más?` : '¿Qué quieres quitar? Dime, por ejemplo, «quita una porción».';
        }
        if (/(precio|cuanto|que tienen|que hay|opciones)/.test(n)) return `Tenemos ${listaHablada()}. ¿Qué te anoto?`;
        const its = itemsDe(n);
        if (its.length) { its.forEach(x => g.agregar(x.id, x.q, true)); return `Anotado: ${its.map(x => `${x.q} × ${nombreDe(x.id)}`).join(' y ')}. Llevas ${resumenCarrito()}. ¿Algo más? Si ya está, dime «eso es todo».`; }
        if (/(eso es todo|es todo|nada mas|ya esta|listo|seguimos|sigue|continua|solo eso|ya no mas|^no\b|^ya\b|termine)/.test(n)) {
          if (!g.totales().qty) return 'Todavía no tienes nada en el carrito. Dime, por ejemplo, «dos porciones» o «una torta entera bañada».';
          if (flujo.volver) return alConfirmar();
          flujo.paso = 'nombre'; return `Perfecto. Llevas ${resumenCarrito()}. ¿A nombre de quién va el pedido?`;
        }
        return 'No te entendí el producto. Dime, por ejemplo, «tres porciones», «una porción con cobertura», «una torta entera» o «una torta entera bañada».';
      }
      case 'nombre': {
        const nom = String(texto).replace(/^[\s,.¡!]*(hola[,\s]*)?(me llamo|mi nombre es|soy|a nombre de|el nombre es|es|ponle|pon)\s+/i, '').replace(/[^\p{L}\s'.-]/gu, '').trim().replace(/\s+/g, ' ')
          .split(' ').slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        if (nom.length < 2) return '¿Me repites tu nombre, por favor?';
        campo('customerName').value = nom; flujo.nombre = nom; flujo.paso = 'telefono';
        if (flujo.volver) return alConfirmar();
        return `Mucho gusto, ${nom.split(' ')[0]}. ¿Cuál es tu número de celular?`;
      }
      case 'telefono': {
        let d = String(texto).replace(/\D/g, '');
        if (d.startsWith('593') && d.length === 12) d = '0' + d.slice(3);
        if (d.length < 7 || d.length > 13) return 'No me quedó claro el número. Dímelo dígito por dígito, por ejemplo: cero nueve, nueve, uno, dos, tres…';
        campo('customerPhone').value = d; flujo.tel = d; flujo.paso = 'pago';
        if (flujo.volver) return alConfirmar();
        return `Anotado el ${d.split('').join(' ')}. ¿Vas a pagar con Deuna o en efectivo al recibir?`;
      }
      case 'pago': {
        const v = /(deuna|de una app|qr|transferencia|pichincha|tarjeta|app)/.test(n) ? 'Deuna (QR)' : /(efectivo|cash|al recibir|contra entrega|en mano|billete)/.test(n) ? 'Efectivo' : '';
        if (!v) return '¿Pagas con Deuna o en efectivo?';
        const s = campo('payMethod'); s.value = v; s.dispatchEvent(new Event('change')); flujo.pago = v; flujo.paso = 'notas';
        if (flujo.volver) return alConfirmar();
        return `${v === 'Efectivo' ? 'En efectivo, perfecto.' : 'Con Deuna, perfecto: al final te muestro el QR.'} ¿Alguna observación, como el lugar o la hora de entrega? Si no, dime «ninguna».`;
      }
      case 'notas': {
        const nada = /^(no|ninguna|ninguno|nada|no gracias|asi esta bien|sin observaciones|todo bien)\b/.test(n);
        campo('orderNotes').value = nada ? '' : String(texto).trim().slice(0, 300); flujo.notas = campo('orderNotes').value;
        return alConfirmar();
      }
      case 'confirmar': {
        if (SI.test(n)) {
          const pago = flujo.pago; flujo = null; ir('pedidos');
          setTimeout(() => campo('orderForm').requestSubmit(), 400);
          return `¡Listo! Tu pedido está armado: toca «Abrir WhatsApp» para enviarlo.${pago !== 'Efectivo' ? ' Para pagar, escanea el QR de Deuna y manda la captura por el mismo chat.' : ''} ${a.femenina ? '¡Gracias, mi amor, que lo disfrutes!' : '¡Gracias, pana, que lo disfrute!'}`;
        }
        if (NO.test(n)) { flujo.paso = 'cambiar'; return '¿Qué quieres cambiar: los productos, el nombre, el número, el pago o las observaciones?'; }
        return '¿Lo confirmo? Dime «sí» para enviarlo o «no» para cambiar algo.';
      }
      case 'cambiar': {
        const m = [['productos', /(producto|torta|porcion|carrito|cantidad)/, 'Dime qué agrego o qué quito. Cuando esté, dime «eso es todo».'], ['nombre', /nombre/, '¿A nombre de quién va?'], ['telefono', /(numero|telefono|celular)/, '¿Cuál es el número correcto?'], ['pago', /(pago|deuna|efectivo)/, '¿Deuna o efectivo?'], ['notas', /(observ|nota|entrega|lugar|hora)/, '¿Cuál es la observación?']].find(x => x[1].test(n));
        if (!m) return 'Dime qué cambio: productos, nombre, número, pago u observaciones.';
        flujo.paso = m[0]; flujo.volver = true; return m[2];
      }
    }
    flujo = null; return a.noEntiendo;
  }
  function alConfirmar(){
    flujo.paso = 'confirmar'; flujo.volver = false;
    return `Te leo tu pedido: ${resumenCarrito()}. A nombre de ${flujo.nombre}, celular ${flujo.tel}, pago ${flujo.pago === 'Efectivo' ? 'en efectivo' : 'con Deuna'}${flujo.notas ? '. Observaciones: ' + flujo.notas : ''}. ¿Lo confirmo y lo enviamos por WhatsApp?`;
  }

  /* ---------- música: videos oficiales de YouTube en un reproductor pequeño (los asistentes los ponen, no los cantan) ---------- */
  const NO_NOMBRE = new Set(['mi', 'ti', 'el', 'la', 'los', 'las', 'un', 'una', 'nosotros', 'todos', 'ella', 'ellos', 'usted', 'ustedes', 'que', 'con', 'de', 'y']);
  function paraQuien(n, texto){
    const m = /\b(?:para|pa|a)\s+([a-zñ]+)(?:\s+([a-zñ]+))?/.exec(n.replace(/^.*?\b(dedica\w*)\b/, ''));
    if (!m || NO_NOMBRE.has(m[1]) || /^(musica|cancion|tema)$/.test(m[1])) return '';
    if (m[1] === 'jonathan' || m[1] === 'jona') return 'Jonathan';
    // el nombre como lo escribiste (con tildes: «María»)
    const tal = w => (String(texto || '').split(/[\s,.;:!¡?¿]+/).find(x => norm(x) === w) || w);
    const cap = w => { w = tal(w); return w.charAt(0).toUpperCase() + w.slice(1); };
    return cap(m[1]) + (m[2] && !NO_NOMBRE.has(m[2]) && !/^(musica|cancion|tema|por|porfa|porfavor)$/.test(m[2]) ? ' ' + cap(m[2]) : '');
  }
  function textoMusica(a, tipo, para){
    const M = (window.GUINEO_CONFIG && window.GUINEO_CONFIG.MUSICA) || {}, t = (M[tipo] || {}).titulo || 'una canción';
    const f = a.femenina;
    if (tipo === 'parar') return f ? 'Listo, mi amor, ya paré la música.' : 'Listo, pana, ya paré la música.';
    if (tipo === 'oficial') return f ? `¡Uy, sí, mi amor! Te pongo «${t.split(' · ')[0]}», la canción que lleva mi nombre. ¡Súbele el volumen y a gozar, bebé!` : `¡De una, pana! Le pongo «${t.split(' · ')[0]}», la canción que lleva el nombre de la Bichota. ¡A gozar!`;
    if (tipo === 'dedicatoria') {
      if (para) return f ? `¡Ay, ${para}, esta va con todo mi cariño pa' ti, mi amor! «${t.split(' · ')[0]}». Disfrútala, que te la mereces, ¿sí o qué?` : `¡Esta va dedicada a ${para}, con todo el cariño de El Guineo Dulce! «${t.split(' · ')[0]}». ¡Que la disfrute!`;
      return f ? `¡Ay, mi amor, esta te la dedico con todo el corazón! «${t.split(' · ')[0]}». Ponte cómodo y disfrútala, bebé.` : `¡Con todo gusto, pana! Esta va dedicada para usted: «${t.split(' · ')[0]}». ¡Disfrútela!`;
    }
    return f ? `¡Ay, música es lo que hay, mi amor! Te pongo «${t.split(' · ')[0]}», y después siguen más. Si quieres otra, toca «Siguiente».` : `¡De una, pana! Le pongo «${t.split(' · ')[0]}» y después siguen más. Para cambiar, toque «Siguiente».`;
  }
  let reproductor = null;
  function cerrarMusica(){ if (reproductor) { reproductor.remove(); reproductor = null; } }
  function ponerMusica(tipo, color){
    const M = (window.GUINEO_CONFIG && window.GUINEO_CONFIG.MUSICA) || {}, v = M[tipo]; if (!v) return;
    cerrarMusica();
    const p = new URLSearchParams({autoplay: '1', rel: '0', playsinline: '1', enablejsapi: '1'});
    if (/^https?:$/.test(location.protocol)) p.set('origin', location.origin);
    if (v.lista) p.set('list', v.lista);
    const ver = `https://www.youtube.com/watch?v=${v.id}${v.lista ? '&list=' + v.lista : ''}`;
    reproductor = document.createElement('div');
    reproductor.className = 'asis-musica'; reproductor.style.setProperty('--asis-color', color || '#ff4fa3');
    reproductor.innerHTML = `<div class="asis-musica-barra"><i class="bi bi-music-note-beamed"></i><span>${esc(v.titulo || 'Música')}</span>
        ${v.lista ? '<button type="button" data-mus="sig" title="Siguiente canción"><i class="bi bi-skip-forward-fill"></i></button>' : ''}
        <a href="${ver}" target="_blank" rel="noopener" title="Abrir en YouTube"><i class="bi bi-youtube"></i></a>
        <button type="button" data-mus="cerrar" title="Cerrar la música"><i class="bi bi-x-lg"></i></button></div>
      <iframe src="https://www.youtube.com/embed/${v.id}?${p}" title="${esc(v.titulo || 'Música')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    reproductor.addEventListener('click', e => {
      const b = e.target.closest('[data-mus]'); if (!b) return;
      if (b.dataset.mus === 'cerrar') cerrarMusica();
      else { const f = $('iframe', reproductor); f.contentWindow && f.contentWindow.postMessage(JSON.stringify({event: 'command', func: 'nextVideo', args: []}), '*'); }
    });
    document.body.appendChild(reproductor);
  }

  function responder(a, texto){
    const n = norm(texto).replace(/^(oye |hey |ey )?(orbis|orbiz|orbit|orbits|orbitz|orvis|orbi|bichota|vichota)\b[ ,]*/, ''), ok = pick(a.ok), cierre = pick(a.cierre), g = G();
    if (!n) return a.noEntiendo;
    // reporte de ventas (para el dueño): «dame el reporte de ventas», «¿cuánto hemos vendido hoy?»
    if (/((reporte|informe|resumen|balance|cuadre)\b.{0,25}\b(venta|ventas|pedidos|vendido)|cuanto (hemos|he|se ha|llevamos|vendimos|vendi)\s*(vendido)?|cuantos pedidos (hay|llevamos|hemos|se han|van|tenemos)|^(reporte|informe)( de)?( (hoy|ayer|la semana|el mes|este mes))?$|ventas de (hoy|ayer|la semana|esta semana|este mes|el mes))/.test(n)) {
      const clave = /\bayer\b/.test(n) ? 'ayer' : /\b(hoy|del dia|de este dia)\b/.test(n) ? 'hoy' : /semana/.test(n) ? 'semana' : /\bmes\b/.test(n) ? 'mes' : 'todo';
      return {reporte: clave};
    }
    // música (videos oficiales de YouTube en un reproductor pequeño): «para la música», «dedícame una música…», «canta tu canción», «cántate una canción»
    if (/^(para|quita|apaga|deten|detener|calla|cierra|silencia)\b.{0,15}\b(musica|cancion|video|tema)/.test(n)) return {musica: 'parar'};
    if (/\b(dedica|dedicame|dedicale|dedicales|dedicanos|dedicatoria|dedicar)\b/.test(n) && !/\b(pedido|torta)\b/.test(n)) return {musica: 'dedicatoria', para: paraQuien(n, texto)};
    if (/(tu|la|su) (cancion|tema|musica) oficial|cancion oficial|\b(canta|cantame|cantanos|cantate|cante|cantar|pon|ponme|ponnos|reproduce)\b.{0,12}\b(tu|la|su) (cancion|tema|musica)\b/.test(n)) return {musica: 'oficial'};
    if (/\b(canta|cantame|cantanos|cantate|cante|cantar|ponme|ponnos|reproduce)\b.{0,25}\b(cancion|cancioncita|musica|musiquita|tema|algo)\b|^(canta|cantate|cantame|cantanos)\b|\bpon(me|nos)? musica\b/.test(n)) return {musica: 'lista'};
    if (flujo) return pedido(a, texto);
    // «envía el pedido» con el pedido ya armado: el navegador solo deja abrir WhatsApp con un toque
    if (/(envia|enviar|enviemos|manda|mandar)\b.{0,20}\b(pedido|orden|whatsapp)/.test(n) && document.querySelector('#orderConfirmModal.show'))
      return 'Toca el botón verde «Abrir WhatsApp» y dale enviar. Apenas lo envías, ese pedido se borra y queda todo listo para uno nuevo.';
    if (/(presentacion|presentanos|presentenos|presenta (el|la|tu|su|nuestro|nuestra) (emprendimiento|negocio|proyecto|pagina|empresa)|exposicion|exponer|expon|preséntate formalmente)/.test(n)) return {presentacion: true};
    if (/((toma|tomame|tomar|tomarme|haz|hazme|hacer|hacerme|realiza|realizame|realizar|arma|armame|armar|registra|registrame|levanta|levantame).{0,25}\b(pedido|orden|compra)|toma (mis|los) datos|quiero (hacer|realizar|dejar) (un|mi) pedido)/.test(n)) return iniciarPedido(a, n);
    // pantalla blanca o negra por voz: «pon la pantalla negra», «modo claro»…
    const pide = /(pantalla|modo|tema|fondo|pagina)\s+(en\s+|de\s+)?(negr[ao]|oscur[ao]|noche|blanc[ao]|clar[ao]|dia)\b/.exec(n);
    if (pide && g.tema) {
      const t = g.tema(/(negr|oscur|noche)/.test(pide[3]) ? 'oscuro' : 'claro');
      return t === 'oscuro' ? (a.femenina ? '¡Listo, mi amor! Pantalla negra, elegante y con todo el flow.' : '¡De una, pana! Le puse la pantalla negra.') : (a.femenina ? '¡Hecho, bebé! Pantalla blanca, clarita como tú la quieres.' : '¡Listo, pana! Volvimos a la pantalla blanca.');
    }
    if (ofrecioPedido && SI.test(n)) return iniciarPedido(a);
    ofrecioPedido = false;
    if (/^(hola|buenas|buenos|que tal|que mas|hey|saludos)/.test(n)) return pick(a.hola);
    if (/(gracias|chao|adios|hasta luego|bye)/.test(n)) return a.femenina ? '¡Ay, con todo el gusto, mi amor! Que disfrutes tu torta. ¡Chao, bebé!' : '¡Con gusto, pana! Que la disfrute. ¡Nos vemos!';
    if (/(quien eres|como te llamas|que eres|presentate)/.test(n)) return pick(a.hola);
    // agregar al carrito
    if (/(agrega|agregar|añade|anade|pon|ponme|quiero|dame|compra|comprar|me das|deseo|anota|anotame)/.test(n) && itemsDe(n).length && !/(como|donde|cuanto cuesta|precio)/.test(n)) {
      const its = itemsDe(n); its.forEach(x => g.agregar(x.id, x.q, true));
      ir('pedidos');
      return `${ok} Te agregué ${its.map(x => `${x.q} × ${nombreDe(x.id)}`).join(' y ')}. Llevas ${resumenCarrito()}. Si quieres, dime «toma mi pedido» y te tomo los datos. ${cierre}`;
    }
    if (/(carrito|cuanto llevo|mi pedido|total)/.test(n)) { ir('pedidos'); const r = resumenCarrito(); return r ? `Llevas ${r}.` : 'Tu carrito está vacío todavía. Dime, por ejemplo, «agrega dos porciones» o «toma mi pedido».'; }
    if (/(precio|cuanto cuesta|cuanto vale|cuanto valen|costo|menu|que venden|productos|catalogo|ofrecen)/.test(n)) { ir('producto'); return `${ok} Esto es lo que tenemos en El Guineo Dulce:\n${listaProductos()}\n${REGALO_TXT}\n${cierre}`; }
    if (/(panelada|panela|bebida|refresco|regalo|regalan|gratis|de tomar|para tomar|jugo)/.test(n)) { ir('panelada'); return a.femenina ? `¡Ay, sí, mi amor! ${REGALO_TXT} Es la bebida de panela de toda la vida, y con la torta de banano queda divina. Pide tu porción y la panelada va por mi cuenta.` : `¡Claro, pana! ${REGALO_TXT} Es la bebida de panela de toda la vida, y con la torta de banano queda bacán. Pida su porción y la panelada va de regalo.`; }
    if (/(receta|ingrediente|como se hace|como la hacen|preparacion|horno|hornea|elaboracion)/.test(n)) { ir('elaboracion'); return 'La torta de banano con chocolate lleva harina, sal, bicarbonato, polvo para hornear, tres bananos maduros, mantequilla, azúcar, dos huevos, leche, vainilla y chispas de chocolate. Se hornea a 163 grados durante 70 minutos en un molde de 23 por 13 centímetros. Te dejo la receta abierta en la página, y la puedes descargar.'; }
    if (/(pedido|pedir|ordenar|encargar|como compro|whatsapp)/.test(n)) { ir('pedidos'); return `${ok} Es facilito: agrega lo que quieras al carrito, escribe tu nombre y tu número, elige cómo pagar y toca «Confirmar pedido por WhatsApp». O dime «toma mi pedido» y te tomo los datos. ${cierre}`; }
    if (/(pago|pagar|deuna|efectivo|transferencia|qr)/.test(n)) { ir('pagoDeuna'); const D = window.GUINEO_CONFIG.DEUNA || {}; return `Puedes pagar con Deuna escaneando el código QR${D.banco ? ' del ' + D.banco : ''}${D.beneficiario ? ', a nombre de ' + D.beneficiario : ''}, y mandas la captura del comprobante por WhatsApp. O en efectivo al recibir tu pedido.`; }
    if (/(feria|fecha|cuando|horario|hora|stand|evento)/.test(n)) { const f = window.GUINEO_FERIA ? window.GUINEO_FERIA() : {}; ir('feria'); return `La feria gastronómica es el ${feriaTexto()}. Ubicación del stand: ${String(f.stand || 'por confirmar').toLowerCase()}. ¡Te esperamos!`; }
    if (/(equipo|integrantes|docente|profesor|tutor|estudiantes|emprendedores|quienes lo hacen|quienes trabajan|companeros)/.test(n)) { ir('equipo'); return equipoTexto(true); }
    if (/(nosotros|quienes son|istae|emprendimiento|carrera)/.test(n)) { ir('nosotros'); return 'El Guineo Dulce es un emprendimiento de pastelería artesanal de la carrera de Desarrollo de Software del ISTAE, aquí en San Lorenzo. Hacemos torta de banano con chocolate, y la tecnología nos ayuda con los pedidos. Si quieres, dime «danos una presentación».'; }
    if (/(contacto|telefono|celular|numero|redes|instagram|facebook)/.test(n)) { ir('contacto'); return 'Puedes escribirnos por WhatsApp desde la sección de contacto, o dejarnos un mensaje en el formulario.'; }
    // productos de guineo: lo único que maneja el sitio por ahora
    if (/(guineo|banano|platano maduro)/.test(n) && /(beneficio|nutri|sano|saludable|por que|vitamina|potasio)/.test(n)) { ir('producto'); return 'El guineo maduro le da a la torta dulzor natural, humedad y suavidad, y aporta potasio y fibra. Por eso usamos tres bananos bien maduros en cada molde.'; }
    if (/(guineo|banano)/.test(n)) { ir('producto'); return `${ok} Todo lo nuestro es de guineo:\n${listaProductos()}\nDime cuál quieres y te lo agrego al carrito. ${cierre}`; }
    if (/(ubicacion|direccion|donde estan|donde quedan|donde los encuentro)/.test(n)) { ir('feria'); return 'Estamos en San Lorenzo, Ecuador. En la feria nos encuentras en el stand de El Guineo Dulce, y también puedes pedir por WhatsApp.'; }
    if (/(encocado|ceviche|tapao|tapado|plato|gastronomia|comida tipica|restaurante|mapa|cultura|marimba)/.test(n)) { ir('producto'); return a.femenina ? 'Ay, mi amor, por ahora aquí solo tenemos lo nuestro: los productos de guineo. ¿Te muestro las tortas?' : 'Por ahora, pana, aquí solo manejamos productos de guineo. ¿Le muestro las tortas?'; }
    return a.noEntiendo;
  }

  /* ================= interfaz ================= */
  const raiz = document.getElementById('asistentes'); if (!raiz) return;
  const fondoCara = (r, px) => { const [cx, cy, cs] = r.crop; return `background-image:url('${r.img}');background-size:${1024 / cs * 100}%;background-position:${(cx - cs / 2) / (1024 - cs) * 100}% ${(cy - cs / 2) / (1024 - cs) * 100}%`; };
  raiz.innerHTML = `<div class="asis-barra">${Object.values(ASIS).map(a => `
    <button class="asis-boton" type="button" data-asis="${a.id}" style="--asis-color:${a.color}" aria-label="Hablar con ${a.nombre}">
      <span class="asis-cara" style="${fondoCara(a.rig)}"></span><span class="asis-punto"></span><span class="asis-nombre">${a.nombre}</span></button>`).join('')}</div>
    <section class="asis-panel" id="asisPanel" hidden aria-live="polite">
      <header class="asis-cabecera"><div class="foto-viva"><div class="quieta"></div><canvas></canvas></div>
        <div><h3 id="asisNombre"></h3><small id="asisSub"></small><span class="estado-voz" id="asisEstadoVoz"></span></div>
        <button class="btn-icono" type="button" id="asisMini" title="Minimizar o agrandar"><i class="bi bi-dash-lg"></i></button>
        <button class="btn-icono" type="button" id="asisVoz" title="Silenciar o activar la voz"><i class="bi bi-volume-up-fill"></i></button>
        <button class="btn-icono" type="button" id="asisCerrar" title="Cerrar"><i class="bi bi-x-lg"></i></button></header>
      <div class="asis-mensajes" id="asisMensajes"></div>
      <div class="asis-chips" id="asisChips"></div>
      <form class="asis-entrada" id="asisForm"><input id="asisTexto" type="text" maxlength="200" placeholder="Escribe o toca el micrófono…" autocomplete="off">
        <button class="mic" type="button" id="asisMic" title="Hablar"><i class="bi bi-mic-fill"></i></button><button type="submit" title="Enviar"><i class="bi bi-send-fill"></i></button></form>
      <p class="asis-nota">Di «hola Orbis» o «hola Bichota» y conversa por voz. Bichota es un personaje original del asistente Orbis.</p>
    </section>`;
  const panel = $('#asisPanel'), msgs = $('#asisMensajes');
  let actual = null, quitarFoto = null;
  const historial = {orbis: [], bichota: []};
  const CHIPS = ['Danos una presentación', 'Toma mi pedido', '¿Cuánto cuesta?', 'La receta', '¿Cómo pago con Deuna?', '¿Cuándo es la feria?', '¿Por qué guineo?', 'Canta tu canción', 'Dedícame una música'];
  const CHIPS_PEDIDO = ['Eso es todo', 'Una torta entera bañada', 'Dos porciones', 'Deuna', 'Efectivo', 'Ninguna', 'Sí, confirmo', 'Cancelar pedido'];

  function pintarMensajes(){ msgs.innerHTML = historial[actual.id].map((m, k) => m.de === 'asis' ? `<div class="asis-msg de-asis"><b class="quien">${actual.nombre}</b>${esc(m.t)}${m.rep ? botonesReporte(k, m.rep) : ''}</div>` : `<div class="asis-msg de-usuario">${esc(m.t)}</div>`).join(''); msgs.scrollTop = msgs.scrollHeight; }
  /* ---------- reporte de ventas: en voz, PDF descargado y botones para mandarlo al WhatsApp ---------- */
  function botonesReporte(k, rep){
    const V = window.GUINEO_VENTAS;
    return `<div class="asis-acciones">
      <button type="button" class="asis-accion wa" data-rep="wa" data-i="${k}"><i class="bi bi-whatsapp"></i> Enviar a mi WhatsApp</button>
      ${V && V.puedeCompartir() ? `<button type="button" class="asis-accion" data-rep="compartir" data-i="${k}"><i class="bi bi-share-fill"></i> Compartir el PDF</button>` : ''}
      <button type="button" class="asis-accion" data-rep="pdf" data-i="${k}"><i class="bi bi-file-earmark-pdf-fill"></i> Descargar PDF</button></div>
      <small class="asis-accion-nota">${esc(rep.nombre)}</small>`;
  }
  async function darReporte(a, clave){
    const V = window.GUINEO_VENTAS;
    if (!V) { const r = 'No encuentro el control de ventas en esta página.'; decirMsg(a, r); decir(a, r); return; }
    const rep = await V.reporte(clave), habla = V.textoVoz(rep, a);
    if (!rep.r.pedidos) { decirMsg(a, habla); decir(a, habla); return; }
    const nombre = V.nombreArchivo(rep); let blob = null;
    try { blob = await V.pdf(rep, `${a.nombre}, asistente virtual`); V.descargar(blob, nombre); }
    catch (e) { const r = habla.replace(/Ya te descargué.*$/, 'No pude armar el PDF porque no cargó la librería (revisa el internet). Pídemelo otra vez en un momento.'); decirMsg(a, r); decir(a, r); return; }
    historial[a.id].push({de: 'asis', t: habla, rep: {blob, nombre, texto: V.textoWhatsapp(rep, nombre)}});
    if (actual && actual.id === a.id) pintarMensajes();
    decir(a, habla);
  }
  msgs.addEventListener('click', async e => {
    const b = e.target.closest('[data-rep]'); if (!b || !actual) return;
    const m = historial[actual.id][+b.dataset.i], V = window.GUINEO_VENTAS; if (!m || !m.rep || !V) return;
    const {blob, nombre, texto} = m.rep;
    if (b.dataset.rep === 'pdf') V.descargar(blob, nombre);
    else if (b.dataset.rep === 'compartir') { if (!(await V.compartir(blob, nombre, texto))) { V.descargar(blob, nombre); V.abrirWhatsapp(texto); } }
    else { V.abrirWhatsapp(texto); G().toast('En WhatsApp toca el clip 📎 › Documento y adjunta el PDF de tu carpeta Descargas', 'info'); }
  });
  function pintarChips(){ $('#asisChips').innerHTML = (flujo ? CHIPS_PEDIDO : CHIPS).map(c => `<button class="asis-chip" type="button">${esc(c)}</button>`).join(''); }
  function estadoVoz(){
    let t;
    if (!vozActiva) t = 'Voz silenciada';
    else if (live.disponible) t = 'Voz en vivo de Orbis (Gemini)';
    else if (live.disponible === null) t = 'Preparando la voz en vivo…';
    else { const v = actual && vozPara(actual); t = v && calidadVoz(v) < 0 ? 'Voz básica del navegador · en Edge o en el celular suena más natural' : 'Voz natural del navegador'; }
    $('#asisEstadoVoz').textContent = t;
  }
  function decirMsg(a, t){ historial[a.id].push({de: 'asis', t}); if (actual && actual.id === a.id) pintarMensajes(); }
  function detener(){ presId++; callar(); }
  function abrir(id, saludo){
    const a = ASIS[id]; const cambio = !actual || actual.id !== id; if (cambio) detener(); actual = a;
    panel.hidden = false; acomodar(); panel.style.setProperty('--asis-color', a.color); panel.style.setProperty('--asis-oscuro', a.oscuro); panel.style.setProperty('--asis-fondo', a.fondo);
    document.querySelectorAll('.asis-boton').forEach(b => b.classList.toggle('activo', b.dataset.asis === id));
    $('#asisNombre').textContent = a.nombre; $('#asisSub').textContent = a.sub;
    estadoVoz(); conectarLive(a).then(estadoVoz); pintarChips();
    if (cambio) {
      if (quitarFoto) quitarFoto();
      const fv = $('.foto-viva', panel); $('.quieta', fv).setAttribute('style', fondoCara(a.rig));
      const nuevo = document.createElement('canvas'); $('canvas', fv).replaceWith(nuevo); // un lienzo nuevo por asistente (el anterior pierde su WebGL)
      quitarFoto = montarFoto(nuevo, a.rig);
    }
    if (saludo) { if (!cambio) detener(); decirMsg(a, saludo); return decir(a, saludo); }
    if (!historial[id].length) { const h = pick(a.hola); decirMsg(a, h); decir(a, h); } else pintarMensajes();
    if (window.innerWidth > 991) setTimeout(() => $('#asisTexto').focus(), 50);
    return Promise.resolve();
  }
  function enviar(t, porVoz = false){
    t = String(t || '').trim(); if (!t || !actual) return;
    const a = actual; detener();
    historial[a.id].push({de: 'usuario', t}); pintarMensajes();
    const r = responder(a, t);
    if (r && r.presentacion) { pintarChips(); presentar(a); return; }
    if (r && r.reporte) { pintarChips(); darReporte(a, r.reporte); return; }
    if (r && r.musica) {
      const txt = textoMusica(a, r.musica, r.para); decirMsg(a, txt); pintarChips();
      if (r.musica === 'parar') { cerrarMusica(); decir(a, txt); return; }
      cerrarMusica(); decir(a, txt).then(() => { if (actual === a) { conversar(false); ponerMusica(r.musica, a.color); } });
      return;
    }
    decirMsg(a, r); pintarChips();
    decir(a, r).then(() => { if (porVoz && flujo && actual === a && !panel.hidden) escuchar(); }); // en el pedido, vuelve a escuchar solo
  }
  // el panel no tapa la página: en pantallas anchas la página se corre a la izquierda (acoplado);
  // en cualquier pantalla se puede minimizar a una barrita con el botón «–» o tocando la cabecera
  function acomodar(){
    const ver = !panel.hidden && !panel.classList.contains('mini');
    document.documentElement.classList.toggle('asis-dock', ver);
    $('#asisMini').innerHTML = `<i class="bi ${panel.classList.contains('mini') ? 'bi-arrows-angle-expand' : 'bi-dash-lg'}"></i>`;
  }
  new MutationObserver(acomodar).observe(panel, {attributes: true, attributeFilter: ['class', 'hidden']});
  $('#asisMini').addEventListener('click', e => { e.stopPropagation(); panel.classList.toggle('mini'); });
  $('.asis-cabecera', panel).addEventListener('click', e => { if (!e.target.closest('button') && panel.classList.contains('mini')) panel.classList.remove('mini'); });
  raiz.addEventListener('click', e => {
    const b = e.target.closest('.asis-boton'); if (b) { audio(); if (actual && actual.id === b.dataset.asis && !panel.hidden) { panel.hidden = true; detener(); b.classList.remove('activo'); } else { panel.classList.remove('mini'); abrir(b.dataset.asis); } return; }
    const c = e.target.closest('.asis-chip'); if (c) { audio(); enviar(c.textContent); }
  });
  $('#asisCerrar').addEventListener('click', () => { panel.hidden = true; detener(); document.querySelectorAll('.asis-boton').forEach(b => b.classList.remove('activo')); });
  $('#asisVoz').addEventListener('click', () => { vozActiva = !vozActiva; if (!vozActiva) callar(); estadoVoz(); $('#asisVoz').innerHTML = `<i class="bi ${vozActiva ? 'bi-volume-up-fill' : 'bi-volume-mute-fill'}"></i>`; });
  $('#asisForm').addEventListener('submit', e => { e.preventDefault(); audio(); enviar($('#asisTexto').value); $('#asisTexto').value = ''; });

  /* micrófono: escucha una frase; durante la toma del pedido vuelve a escuchar después de cada respuesta */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $('#asisMic');
  let rec = null;
  function escuchar(){
    if (oido.activo) { if (!oido.conversando) conversar(true); return; } // con la escucha activa, el micrófono ya está abierto
    if (!SR || rec || !actual) return;
    detener(); rec = new SR(); rec.lang = actual.lang; rec.interimResults = true; rec.maxAlternatives = 1;
    mic.classList.add('escuchando');
    rec.onresult = ev => { const r = ev.results[ev.results.length - 1]; $('#asisTexto').value = r[0].transcript; if (r.isFinal) { const t = r[0].transcript; $('#asisTexto').value = ''; try { rec.stop(); } catch (e) { /* */ } enviar(t, true); } };
    rec.onerror = () => {}; rec.onend = () => { rec = null; mic.classList.remove('escuchando'); };
    try { rec.start(); } catch (e) { rec = null; mic.classList.remove('escuchando'); }
  }
  if (!SR) { mic.disabled = true; mic.title = 'Tu navegador no permite hablar (usa Chrome o Edge)'; }
  else mic.addEventListener('click', () => { audio(); if (oido.activo) { conversar(!oido.conversando); return; } if (rec) { try { rec.stop(); } catch (e) { /* */ } return; } escuchar(); });

  /* ================= escucha activa: «hola Orbis» / «hola Bichota» despiertan al asistente ================= */
  // El micrófono queda abierto escuchando el nombre. Al oírlo, abre ese asistente, saluda al dueño y conversa por voz:
  // cada frase que digas se envía sola, hasta 2 minutos de silencio o hasta que digas «chao».
  const DUENO = (window.GUINEO_CONFIG && window.GUINEO_CONFIG.DUENO) || '';
  const SALUDO_DUENO = {
    orbis: d => `¡Hola, ${d || 'mi pana'}! ¡Qué más, qué más! ¡Qué chévere tenerlo por aquí, a lo bien! Aquí está su Orbis, listo y con toda la energía de San Lorenzo del Pailón. ¿Qué hacemos hoy: una presentación, un pedido o le cuento los precios?`,
    bichota: d => `¡Ayyy, hola, ${d || 'mi amor'}! ¡Qué alegría tan bacana, mi amor! Aquí está tu Bichota, lista y con todo el flow. ¿Qué hacemos hoy, bebé: una presentación, un pedido o te antojo con los precios?`,
  };
  const SALUDOS = '(?:hola|ola|oye|hey|ey|buenas|buenos dias|buenas tardes|buenas noches|que mas|que tal)';
  const DESPIERTA = [
    ['orbis', new RegExp(`\\b${SALUDOS}\\s+(?:mi\\s+)?(?:orbis|orbit|orbits|orbi|orbiz|orbes|orvis|orbys|corbis|orbitz)\\b`)],
    ['bichota', new RegExp(`\\b${SALUDOS}\\s+(?:mi\\s+|la\\s+)?(?:bichota|vichota|bichotas|pichota|bichot|bicho)\\b`)],
  ];
  const PARAR = /^(para|parale|silencio|callate|detente|stop|espera|alto)\b/;
  const ESC_KEY = 'guineo_escucha';
  // otra orden sin saludo: «Orbis, toma mi pedido», «Bichota, ¿cuánto cuesta?»
  const LLAMA = [
    ['orbis', /^(?:oye |hey |ey )?(?:orbis|orbit|orbits|orbiz|orvis|orbitz)\b[\s,]*/],
    ['bichota', /^(?:oye |hey |ey )?(?:bichota|vichota|pichota)\b[\s,]*/],
  ];
  const ESPERA_RESPUESTA = 20000; // tras una pregunta suya, espera tu respuesta 20 s; si no, vuelve a dormir
  const oido = {activo: false, rec: null, conversando: false, hasta: 0, finHabla: 0, reintentos: 0, pausado: false, esperaRespuesta: false};
  // ¿es su propia voz que se coló por el micrófono? (frase larga casi igual a lo que acaba de decir)
  function esEco(n){ const ws = n.split(' ').filter(w => w.length > 2); if (ws.length < 5 || !ultimoDicho.size) return false; return ws.filter(w => ultimoDicho.has(w)).length / ws.length >= .7; }
  const hablandoYa = () => !!document.querySelector('.asis-boton.habla');
  $('.asis-barra').insertAdjacentHTML('afterbegin', `<button class="asis-oido" type="button" id="asisOido"><i class="bi bi-ear-fill"></i><span class="asis-oido-txt"></span></button>`);
  const btnOido = $('#asisOido');
  function pintarOido(msg){
    const est = !SR ? 'no' : oido.bloqueado ? 'bloqueado' : !oido.activo ? 'apagado' : oido.pausado ? 'pausa' : oido.conversando ? 'conversando' : 'escuchando';
    btnOido.dataset.estado = est;
    if (actual) btnOido.style.setProperty('--asis-color', actual.color);
    const txt = msg || {no: 'Usa Chrome o Edge', bloqueado: 'Permite el micrófono', apagado: 'Escucha apagada', pausa: 'Micrófono en pausa', escuchando: 'Di «hola Orbis»', conversando: `Te escucho (${actual ? actual.nombre : 'asistente'})`}[est];
    $('.asis-oido-txt', btnOido).textContent = txt;
    btnOido.title = est === 'apagado' ? 'Activar la escucha: di «hola Orbis» o «hola Bichota»' : est === 'escuchando' ? 'Escuchando el nombre del asistente (toca para apagar)' : est === 'pausa' ? 'El asistente está hablando: el micrófono se apaga para que no se escuche a sí mismo' : txt;
    mic.classList.toggle('escuchando', est === 'conversando');
  }
  function conversar(on){
    oido.conversando = !!on && !!actual && !panel.hidden;
    oido.hasta = performance.now() + ESPERA_RESPUESTA; pintarOido();
  }
  // cuando termina de hablar: si hizo una pregunta (pedido, saludo, «¿le tomo el pedido?») espera tu respuesta;
  // si no, el micrófono vuelve a dormir y solo despierta con su nombre («Orbis, …»)
  function trasHablar(){
    if (!oido.conversando) return;
    if (flujo || ofrecioPedido || oido.esperaRespuesta) oido.hasta = performance.now() + ESPERA_RESPUESTA;
    else oido.conversando = false;
    oido.esperaRespuesta = false; pintarOido();
  }
  function iniciarOido(){
    if (!SR || oido.rec || !oido.activo || oido.pausado) return;
    const r = new SR(); r.lang = 'es-EC'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
    r.onresult = ev => { for (let i = ev.resultIndex; i < ev.results.length; i++) { const res = ev.results[i]; oirFrase(Array.from(res, x => x.transcript), res.isFinal); } };
    r.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { oido.bloqueado = true; oido.activo = false; pintarOido(); }
    };
    r.onstart = () => { oido.reintentos = 0; oido.bloqueado = false; pintarOido(); };
    r.onend = () => { if (oido.rec !== r) return; oido.rec = null; if (oido.activo && !oido.pausado && oido.reintentos++ < 30) setTimeout(iniciarOido, 250); else pintarOido(); };
    try { r.start(); oido.rec = r; } catch (e) { oido.rec = null; }
    pintarOido();
  }
  function activarOido(on){
    oido.activo = !!on && !!SR; oido.pausado = oido.activo && hablandoYa(); try { localStorage.setItem(ESC_KEY, oido.activo ? '1' : '0'); } catch (e) { /* */ }
    if (oido.activo) { oido.bloqueado = false; oido.reintentos = 0; iniciarOido(); }
    else { conversar(false); if (oido.rec) try { oido.rec.abort(); } catch (e) { /* */ } oido.rec = null; }
    pintarOido();
  }
  function oirFrase(alts, final){
    const ns = alts.map(norm), ahora = performance.now();
    // mientras el asistente habla (y un segundo después) no se le hace caso a nada: así no se contesta solo
    if (oido.pausado || hablandoYa() || ahora - oido.finHabla < 1000) return;
    if (!final) { if (oido.conversando) $('#asisTexto').value = alts[0]; return; }
    $('#asisTexto').value = '';
    if (esEco(ns[0])) return; // su propia voz que llegó tarde al micrófono
    // con música sonando, la letra (que dice «Bichota») no despierta a nadie: solo se oye «para la música»
    if (reproductor) {
      if (ns.some(x => /\b(para|parale|quita|quitale|apaga|cierra|deten|detener|calla)\w*\b.{0,15}\b(musica|cancion|video)\b/.test(x)) && actual) { conversar(false); enviar('para la música', true); }
      return;
    }
    // 1) «hola Orbis» / «hola Bichota»: despierta y saluda (también sirve para cambiar de asistente)
    for (const [id, re] of DESPIERTA) {
      const k = ns.findIndex(x => re.test(x)); if (k < 0) continue;
      const resto = ns[k].replace(re, ' ').replace(/^[\s,]+/, '').trim();
      audio(); panel.classList.remove('mini'); oido.esperaRespuesta = true;
      abrir(id, SALUDO_DUENO[id](DUENO)).then(() => { if (resto.split(' ').length >= 2 && actual && actual.id === id) enviar(resto, true); });
      conversar(true); return;
    }
    // 2) «Orbis, toma mi pedido» / «Bichota, ¿cuánto cuesta?»: una orden nueva con su nombre
    for (const [id, re] of LLAMA) {
      const k = ns.findIndex(x => re.test(x)); if (k < 0) continue;
      const resto = ns[k].replace(re, '').trim();
      audio(); panel.classList.remove('mini');
      if (!actual || actual.id !== id || panel.hidden) abrir(id);
      conversar(true);
      if (resto) enviar(resto, true);
      else { const a = ASIS[id], r = a.femenina ? '¡Dime, mi amor! ¿Qué necesitas?' : '¡Dígame, pana! ¿Qué necesita?'; oido.esperaRespuesta = true; decirMsg(a, r); decir(a, r); }
      return;
    }
    // 3) sin su nombre solo se le hace caso si acaba de preguntarte algo (pedido o saludo), por 20 segundos
    if (oido.conversando && actual && !panel.hidden) {
      if (ahora > oido.hasta) { conversar(false); return; }
      const t = alts[0].trim(); if (!t) return;
      enviar(t, true);
      if (!hablandoYa()) trasHablar(); // con la voz silenciada no hay «fin de habla»
      if (/\b(chao|adios|hasta luego|nos vemos|bye)\b/.test(ns[0])) setTimeout(() => conversar(false), 300);
    }
  }
  // mientras el asistente habla, el micrófono se apaga de verdad (no solo se ignora) y vuelve 0,9 s después
  const marcarHablaBase = marcarHabla;
  let reanudar = 0;
  marcarHabla = (id, on) => {
    const antes = hablandoYa(); marcarHablaBase(id, on);
    if (on) {
      clearTimeout(reanudar);
      if (oido.activo && !oido.pausado) { oido.pausado = true; const r = oido.rec; oido.rec = null; if (r) try { r.abort(); } catch (e) { /* */ } $('#asisTexto').value = ''; pintarOido(); }
    } else if (antes && !hablandoYa()) {
      oido.finHabla = performance.now(); clearTimeout(reanudar);
      reanudar = setTimeout(() => { if (hablandoYa()) return; oido.pausado = false; trasHablar(); iniciarOido(); pintarOido(); }, 900);
    }
  };
  btnOido.addEventListener('click', () => { audio(); activarOido(!oido.activo); });
  $('#asisCerrar').addEventListener('click', () => conversar(false));
  setInterval(() => { if (oido.conversando && !oido.pausado && !hablandoYa() && performance.now() > oido.hasta) conversar(false); }, 3000);
  // queda activa por defecto (se recuerda si la apagas); el navegador pide permiso del micrófono la primera vez
  let pref = '1'; try { pref = localStorage.getItem(ESC_KEY) || '1'; } catch (e) { /* */ }
  if (SR && pref === '1') {
    activarOido(true);
    // el audio de la voz necesita un primer toque en la página; con eso también se reintenta el micrófono
    const primerToque = () => { audio(); if (oido.activo && !oido.rec) iniciarOido(); };
    ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, primerToque, {once: true, capture: true}));
  } else pintarOido();

  /* ================= foto que habla (mismo efecto del avatar «Foto» de Orbis) ================= */
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 uv;uniform sampler2D tx;uniform vec2 isz;uniform vec3 crop;uniform vec4 mo;uniform float chin;uniform float tilt;uniform vec4 e1;uniform vec4 e2;uniform float blink;uniform vec4 head;uniform vec2 piv;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
vec4 smp(vec2 q){return texture2D(tx,clamp(q/isz,vec2(.001),vec2(.999)));}
vec4 eye(vec4 col,vec2 q,vec4 e){if(blink<.02)return col;vec2 d=rot(q-e.xy,-tilt)/e.zw;float ins=1.-smoothstep(.85,1.05,length(d));if(ins<=0.)return col;float ly=-1.+2.1*blink;float cov=1.-smoothstep(ly-.08,ly+.08,d.y);vec2 sk=vec2(d.x*e.z,-e.w*1.45+(d.y+1.)*e.w*.12);col=mix(col,smp(e.xy+rot(sk,tilt)),cov*ins);col.rgb*=1.-.6*exp(-pow((d.y-ly)/.09,2.))*ins*smoothstep(.05,.3,blink);return col;}
void main(){vec2 q=crop.xy+(uv-.5)*crop.z;q=piv+rot((q-piv-head.yz)/head.w,-head.x);vec2 d=rot(q-mo.xy,-tilt);float hw=mo.z,op=mo.w;float wx=exp(-pow(d.x/(hw*1.2),2.)*1.6);float jl=max((chin-mo.y)*1.8,1.);float vf=1.-smoothstep(0.,jl,d.y);float ds=d.y>0.?op*wx*vf:0.;vec2 r=vec2(d.x,max(d.y-ds,0.));if(d.y<=0.)r.y=d.y;vec4 col=smp(mo.xy+rot(r,tilt));float ln=op*pow(max(0.,1.-pow(d.x/(hw*.82),2.)),.6);if(ln>.3){float ins=smoothstep(0.,1.2,d.y)*smoothstep(0.,1.2,ln-d.y);float t=clamp(d.y/ln,0.,1.);vec3 dk=mix(vec3(.16,.04,.05),vec3(.42,.13,.14),smoothstep(.45,1.,t));dk*=.75+.25*(1.-abs(d.x)/(hw*.82));col.rgb=mix(col.rgb,dk,ins);}col=eye(col,q,e1);col=eye(col,q,e2);gl_FragColor=vec4(col.rgb,1.);}`;
  function montarFoto(canvas, rig){
    const gl = canvas.getContext('webgl', {premultipliedAlpha: false}); if (!gl) { canvas.style.display = 'none'; return () => {}; }
    canvas.style.display = '';
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.style.display = 'none'; return () => {}; }
    gl.useProgram(pr);
    const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const img = new Image(); let raf = 0, vivo = true, boca = 0, env = 0, proxParpadeo = performance.now() + 1800, parpadeo = -1; const t0 = performance.now();
    const dibujar = now => {
      if (!vivo) return;
      const t = (now - t0) / 1000, size = Math.round((canvas.clientWidth || 84) * Math.min(2, devicePixelRatio || 1));
      if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
      gl.viewport(0, 0, size, size);
      const lv = nivelBoca(), meta = Math.pow(Math.min(1, lv), .8); boca += (meta - boca) * (meta > boca ? .55 : .28); env += (lv - env) * .05;
      let bl = 0; if (parpadeo < 0 && now >= proxParpadeo) parpadeo = now;
      if (parpadeo >= 0) { const ph = (now - parpadeo) / 150; if (ph >= 1) { parpadeo = -1; proxParpadeo = now + 2200 + Math.random() * 3500; } else bl = Math.sin(Math.PI * ph); }
      const [cx, cy, cs] = rig.crop;
      gl.uniform2f(U('isz'), img.naturalWidth, img.naturalHeight); gl.uniform3f(U('crop'), cx, cy, cs);
      gl.uniform4f(U('mo'), rig.mouth.x, rig.mouth.y, rig.mouth.halfWidth, boca * rig.mouth.maxOpen); gl.uniform1f(U('chin'), rig.chinY);
      gl.uniform1f(U('tilt'), rig.tilt * Math.PI / 180); gl.uniform4f(U('e1'), ...rig.eyes[0]); gl.uniform4f(U('e2'), ...rig.eyes[1]); gl.uniform1f(U('blink'), bl);
      gl.uniform4f(U('head'), .012 * Math.sin(t * .7) + env * .035 * Math.sin(t * 2.3), 2 * Math.sin(t * .45) + env * 4 * Math.sin(t * 1.7), 2.5 * Math.sin(t * 1.15) - env * 6 - boca * 1.5, 1 + .006 * Math.sin(t * 1.15));
      gl.uniform2f(U('piv'), cx, rig.chinY + (rig.chinY - rig.mouth.y) * 1.5);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); raf = requestAnimationFrame(dibujar);
    };
    img.onload = () => { if (!vivo) return; const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); raf = requestAnimationFrame(dibujar); };
    img.src = rig.img;
    return () => { vivo = false; cancelAnimationFrame(raf); const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); };
  }

  // las voces del navegador llegan tarde: se precargan
  if (TTS) setTimeout(() => TTS.getVoices(), 500);
  window.ASISTENTES_GUINEO = {abrir, enviar, detener, responder: (id, t) => responder(ASIS[id], t), estado: () => ({flujo, voz: live.disponible, escucha: btnOido.dataset.estado}),
    oir: t => oirFrase([t], true)}; // «oir» simula una frase del micrófono (para probar)
})();
