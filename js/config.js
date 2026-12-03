/**
 * ============================================================================
 * EL GUINEO DULCE · Configuración del emprendimiento (edita aquí)
 * Carrera de Desarrollo de Software · ISTAE · San Lorenzo, Ecuador
 * ============================================================================
 */
window.GUINEO_CONFIG = {
  NOMBRE: 'El Guineo Dulce',
  /* A quién saludan Orbis y la Bichota cuando les dices «hola Orbis» o «hola Bichota». */
  DUENO: 'Máster Jonathan Arana',
  /* Número de WhatsApp en formato internacional SIN "+", por ejemplo Ecuador: '593991234567'.
     Mientras esté vacío, el pedido se arma y se puede copiar, pero el botón avisa que falta el número. */
  WHATSAPP_NUMBER: '593969397893',
  /* WhatsApp al que se envía el REPORTE DE VENTAS (el del dueño). Vacío = el mismo de arriba. */
  REPORTE_WHATSAPP: '',
  /* Regalo: por cada porción (de $1,00 o de $1,25) va una botellita de panelada gratis. */
  REGALO: {nombre: 'Panelada', foto: 'img/productos/panelada-botella.jpeg', con: ['porcion', 'cobertura', 'porcion_higos', 'cobertura_higos', 'porcion_arandanos', 'cobertura_arandanos'],
    texto: 'Por cada porción, de $1,00 o de $1,25, te regalamos una botellita de panelada bien fría: la bebida de panela de toda la vida, perfecta con la torta de banano.'},
  /* Precios reales (confirmados por el emprendimiento). */
  PRODUCTOS: {
    porcion: {
      id: 'porcion', nombre: 'Porción de torta de banano con chocolate', corto: 'Porción con chispas de chocolate',
      precio: 1.00, foto: 'img/productos/torta-banano-rebanadas.jpeg', etiqueta: '¡Promoción!',
      detalle: ['Banano maduro y chispas de chocolate', 'Horneada artesanalmente', 'Porción individual']
    },
    cobertura: {
      id: 'cobertura', nombre: 'Porción con cobertura de chocolate', corto: 'Bañada en chocolate',
      precio: 1.25, foto: 'img/productos/torta-banano-chispas-cobertura.jpeg', etiqueta: 'La más pedida',
      detalle: ['Cobertura de chocolate derretido', 'Chispas de chocolate por dentro', 'Ideal con café']
    },
    entera: {
      id: 'entera', nombre: 'Torta entera sin cobertura', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 9.00, foto: 'img/productos/torta-banano-chocolate-portada.jpeg', etiqueta: 'Para compartir',
      detalle: ['Molde completo de 23 × 13 × 8 cm', 'Con chispas de chocolate, sin baño', 'Pídela con un día de anticipación']
    },
    entera_banada: {
      id: 'entera_banada', nombre: 'Torta entera bañada en chocolate', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 11.00, foto: 'img/productos/torta-banano-chispas-cobertura.jpeg', etiqueta: 'Para celebrar',
      detalle: ['Toda la torta bañada en chocolate', 'Chispas de chocolate por dentro', 'Pídela con un día de anticipación']
    },
    /* sabor HIGOS (mismos precios) */
    porcion_higos: {
      id: 'porcion_higos', sabor: 'higos', nombre: 'Porción de torta de banano con higos', corto: 'Con higos frescos encima',
      precio: 1.00, foto: 'img/productos/torta-banano-higos.jpg', etiqueta: '¡Nuevo sabor!',
      detalle: ['Banano maduro y higos', 'Horneada artesanalmente', 'Porción individual']
    },
    cobertura_higos: {
      id: 'cobertura_higos', sabor: 'higos', nombre: 'Porción de banano con higos y chocolate', corto: 'Con higos y cobertura de chocolate',
      precio: 1.25, foto: 'img/productos/torta-banano-higos.jpg', etiqueta: 'Con chocolate',
      detalle: ['Higos y cobertura de chocolate', 'Banano maduro', 'Ideal con café']
    },
    entera_higos: {
      id: 'entera_higos', sabor: 'higos', nombre: 'Torta entera de banano con higos', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 9.00, foto: 'img/productos/torta-banano-higos.jpg', etiqueta: 'Para compartir',
      detalle: ['Molde completo de 23 × 13 × 8 cm', 'Con higos, sin baño de chocolate', 'Pídela con un día de anticipación']
    },
    entera_banada_higos: {
      id: 'entera_banada_higos', sabor: 'higos', nombre: 'Torta entera de banano con higos y chocolate', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 11.00, foto: 'img/productos/torta-banano-higos.jpg', etiqueta: 'Para celebrar',
      detalle: ['Con higos y bañada en chocolate', 'Banano maduro', 'Pídela con un día de anticipación']
    },
    /* sabor ARÁNDANOS (mismos precios) */
    porcion_arandanos: {
      id: 'porcion_arandanos', sabor: 'arandanos', nombre: 'Porción de torta de banano con arándanos', corto: 'Con arándanos por dentro',
      precio: 1.00, foto: 'img/productos/torta-banano-arandanos.jpg', etiqueta: '¡Nuevo sabor!',
      detalle: ['Banano maduro y arándanos', 'Horneada artesanalmente', 'Porción individual']
    },
    cobertura_arandanos: {
      id: 'cobertura_arandanos', sabor: 'arandanos', nombre: 'Porción de banano con arándanos y chocolate', corto: 'Con arándanos y cobertura de chocolate',
      precio: 1.25, foto: 'img/productos/torta-banano-arandanos.jpg', etiqueta: 'Con chocolate',
      detalle: ['Arándanos y cobertura de chocolate', 'Banano maduro', 'Ideal con café']
    },
    entera_arandanos: {
      id: 'entera_arandanos', sabor: 'arandanos', nombre: 'Torta entera de banano con arándanos', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 9.00, foto: 'img/productos/torta-banano-arandanos.jpg', etiqueta: 'Para compartir',
      detalle: ['Molde completo de 23 × 13 × 8 cm', 'Con arándanos, sin baño de chocolate', 'Pídela con un día de anticipación']
    },
    entera_banada_arandanos: {
      id: 'entera_banada_arandanos', sabor: 'arandanos', nombre: 'Torta entera de banano con arándanos y chocolate', corto: 'Molde 23 × 13 cm · unas 10 porciones',
      precio: 11.00, foto: 'img/productos/torta-banano-arandanos.jpg', etiqueta: 'Para celebrar',
      detalle: ['Con arándanos y bañada en chocolate', 'Banano maduro', 'Pídela con un día de anticipación']
    }
  },
  /* sabores del catálogo (botones encima de los productos); los productos sin «sabor» son de chocolate */
  SABORES: [
    {id: 'chocolate', nombre: 'Chocolate', icono: '🍫'},
    {id: 'higos', nombre: 'Higos', icono: '🟣'},
    {id: 'arandanos', nombre: 'Arándanos', icono: '🫐'},
  ],
  /* Datos de la feria (también se pueden editar en la página con «Editar datos»). */
  FERIA: { fecha: 'Jueves 3 de diciembre de 2026', horario: 'Desde las 2:00 p. m.', stand: 'Por confirmar' },
  /* Pago con Deuna: guarda la imagen del QR en img/qr-deuna.png, escribe aquí qr: 'img/qr-deuna.png'
     y el nombre de quien recibe. Mientras qr esté vacío se muestra un aviso en su lugar. */
  DEUNA: { qr: 'img/qr-deuna.png', beneficiario: 'Chávez Bernal Ana Belén', banco: 'Banco Pichincha', cartel: 'docs/PAGO_PICHINCHA_Deuna.pdf' },
  /* Estudiantes emprendedores del proyecto (1.º A · Desarrollo de Software). Fotos en img/equipo/. */
  CURSO: '1.º A · Desarrollo de Software',
  EQUIPO: [
    {nombre: 'Emilsen Betancurt', foto: 'img/equipo/emilsen-betancurt.jpg'},
    {nombre: 'Silvia Isabel Caicedo Mina', foto: 'img/equipo/silvia-caicedo.jpg'},
    {nombre: 'Ana Chávez Bernal', foto: 'img/equipo/ana-chavez.jpg'},
    {nombre: 'Melany Falconez Canga', foto: 'img/equipo/melany-falconez.jpg'},
    {nombre: 'Erika Paulina García Cuajiboy', foto: 'img/equipo/erika-garcia.jpg'},
    {nombre: 'Patrick Guaita Santacruz', foto: 'img/equipo/patrick-guaita.jpg'},
    {nombre: 'Briyit Guerrero Nazareno', foto: 'img/equipo/briyit-guerrero.jpg'},
    {nombre: 'María Luisa Gutiérrez Cabezas', foto: 'img/equipo/maria-gutierrez.jpg'},
    {nombre: 'Michael Hernández Peñafiel', foto: 'img/equipo/michael-hernandez.jpg'},
    {nombre: 'María Lisseeth Jiménez Mejía', foto: 'img/equipo/maria-jimenez.jpg'},
    {nombre: 'Ostin Morales', foto: 'img/equipo/ostin-morales.jpg'},
    {nombre: 'Melani Nazareno', foto: 'img/equipo/melani-nazareno.jpg'},
    {nombre: 'Ariana Karolay Prado Mina', foto: 'img/equipo/ariana-prado.jpg'},
    {nombre: 'Nayeli Silvana Quiñones Cuero', foto: 'img/equipo/nayeli-quinones.jpg'},
    {nombre: 'Jean Piere Rodríguez Vernaza', foto: 'img/equipo/jean-rodriguez.jpg'},
    {nombre: 'Kimberlin Villa Nazareno', foto: 'img/equipo/kimberlin-villa.jpg'},
    {nombre: 'Carlos Villamar', foto: 'img/equipo/carlos-villamar.jpg'},
  ],
  /* Música que ponen los asistentes (videos oficiales de YouTube, en un reproductor pequeño; no se descargan):
     «Bichota, canta tu canción» → oficial · «dedícame una música (para Jonathan)» → dedicatoria · «cántate una canción» → lista */
  MUSICA: {
    oficial:     {id: 'QaXhVryxVBk', titulo: 'Bichota · KAROL G'},
    dedicatoria: {id: 'Ou2c2aj5Fcw', titulo: 'Ay, DiOs Mío! · KAROL G'},
    lista:       {id: 'xfdG6vwIGGU', titulo: 'Culpables · KAROL G, Anuel AA', lista: 'RDxfdG6vwIGGU'},
  },
  /* Voz en vivo de Gemini en la página publicada (Puck para Orbis, Zephyr para la Bichota): dirección del servidor de
     voz de Cloudflare (carpeta _voz_cloudflare). Vacío = en internet se usa la voz del navegador. */
  VOZ_EN_VIVO: 'https://el-guineo-dulce-voz.voz-cloudflare.workers.dev/token',
  /* Docente tutor del proyecto */
  DOCENTES: [
    {nombre: 'MSc. Jonathan Arana', rol: 'Docente tutor del proyecto', foto: 'img/equipo/jonathan-arana.jpg'},
  ],
  /* Redes sociales: { nombre: 'Instagram', url: 'https://instagram.com/tu_cuenta', icono: 'bi-instagram' } */
  REDES: [],
  /* Descargas de la app (sección «Llévanos contigo»). Vacío = el botón dice «Muy pronto». */
  APP: {
    ANDROID_APK: 'https://github.com/jonederbailador/el-guineo-dulce/releases/latest/download/El-Guineo-Dulce.apk',
    WINDOWS_EXE: 'https://github.com/jonederbailador/el-guineo-dulce/releases/latest/download/El-Guineo-Dulce.exe'
  }
};
