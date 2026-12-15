/* La Curaduría · landing (curaduria.html).
   1. La órbita y el selector Guía / Consola / Apps (data-producto en <html>).
   2. El vidrio del selector, con refracción.
   3. La oportunidad de cada producto y el simulador de retorno.
   4. La demo: la lista de cada producto, su mockup y «Simular».
   5. ENLACE: el carrusel de portadas.
   6. Cómo funciona: la animación de gravedad.
   7. Pedir un demo (Apps).
   8. Entradas: cada bloque sube una sola vez. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var id = function (n) { return document.getElementById(n); };
  var todos = function (s, b) { return Array.prototype.slice.call((b || document).querySelectorAll(s)); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ENTRAR = 'https://lacuraduria.net/login', GUIA = 'https://lacuraduria.net';

  // ══ Mockups dibujados (provisionales, hasta tener capturas de la plataforma) ══
  var sk = function (w, c) { return '<i class="sk' + (c ? ' ' + c : '') + '" style="width:' + w + '%"></i>'; };
  var barra = function (url) { return '<div class="vent-barra"><i></i><i></i><i></i><span>' + url + '</span></div>'; };
  var lado = function (sel) { return '<aside class="e-lado"><b>La Consola</b>' + ['Proyecto', 'Campañas', 'Contactos', 'Prensa', 'Ventas', 'Calendario', 'ENLACE'].map(function (x) { return '<span' + (x === sel ? ' class="sel"' : '') + '>' + x + '</span>'; }).join('') + '</aside>'; };
  // Una parte del mockup que se enciende en el paso n de «Simular».
  var p = function (n, html, clase) { return '<div class="' + (clase || 'e-parte') + '" data-s="' + n + '">' + html + '</div>'; };
  var campo = function (rotulo, html) { return '<div class="e-campo"><span>' + rotulo + '</span>' + html + '</div>'; };
  var checks = function (n) { var t = ''; for (var k = 0; k < n; k++) t += '<p class="e-check on">' + sk(52 + (k * 13) % 30) + '</p>'; return t; };
  var ventana = function (url, sel, titulo, cuerpo, pasos) {
    return barra(url) + '<div class="e-cuerpo">' + lado(sel) + '<div class="e-centro"><p class="e-tit">' + titulo + '</p>' + cuerpo + '</div></div>' +
      '<ol class="e-pasos">' + pasos.map(function (x, i) { return '<li data-s="' + (i + 1) + '">' + x + '</li>'; }).join('') + '</ol>';
  };
  var calendario = function () { var t = ''; for (var k = 0; k < 21; k++) t += '<i' + (k === 4 || k === 11 || k === 12 ? ' class="on"' : '') + '></i>'; return '<div class="e-cal">' + t + '</div>'; };
  var filas = function (rotulos) { return '<ul class="e-lista">' + rotulos.map(function (r, i) { return '<li><i class="pt"></i>' + sk(30 + (i * 9) % 22) + '<em data-s="3">' + r + '</em><b data-s="4"' + (i === 0 ? ' class="on"' : '') + '>Seguimiento</b></li>'; }).join('') + '</ul>'; };

  var ESQUEMAS = {
    bookings: function () { return ventana('lacuraduria.net/pro/fechas', 'Calendario', 'Buscar fechas',
      '<div class="e-dos">' + '<div class="e-col">' + p(1, '<div class="e-chips"><em>Ciudad</em><em>Fecha</em><em>Aforo</em></div>') + p(2, calendario()) + '</div>' +
      '<div class="e-col">' + p(3, campo('Lugares', '<p class="e-fila">' + sk(58) + '<b class="e-btn on">Proponer</b></p><p class="e-fila">' + sk(44) + '<b class="e-btn">Proponer</b></p>')) + p(4, '<em class="e-chip">Propuesta enviada</em>') + '</div></div>',
      ['Filtra', 'Elige fecha', 'Propón', 'Confirma']); },
    comunicados: function () { return ventana('lacuraduria.net/pro/prensa', 'Prensa', 'Comunicado de prensa',
      '<div class="e-dos">' + p(1, campo('Comunicado', sk(64, 'alto') + sk(92) + sk(84) + sk(88) + sk(46))) +
      '<div class="e-col">' + p(2, campo('Medios', checks(3))) + p(3, '<b class="e-btn on">Enviar</b>') + p(4, '<div class="e-chips"><em>Enviado</em><em>Abierto</em><em class="on">Respondió</em></div>') + '</div></div>',
      ['Redacta', 'Elige medios', 'Envía', 'Da seguimiento']); },
    eventos: function () { return ventana('lacuraduria.net/publicar', 'Calendario', 'Nuevo evento',
      '<div class="e-dos e-kit">' + p(1, '<div class="e-foto"></div>') +
      '<div class="e-col">' + p(2, campo('Fecha', sk(48, 'alto')) + campo('Lugar', sk(66, 'alto')), 'e-parte e-col') + p(3, '<b class="e-btn on">Publicar</b>') + p(4, '<em class="e-chip">En la agenda</em>') + '</div></div>',
      ['Sube la imagen', 'Completa los datos', 'Publica', 'Convoca']); },
    boleteria: function () { return ventana('lacuraduria.net/pro/boleteria', 'Ventas', 'Boletería',
      '<div class="e-dos e-kit">' + p(1, '<div class="e-foto"></div>') +
      '<div class="e-col">' + p(2, '<div class="e-boletas"><p><span>Preventa</span>' + sk(28) + '<b>$30.000</b></p><p><span>General</span>' + sk(22) + '<b>$40.000</b></p><p><span>Puerta</span>' + sk(26) + '<b>$50.000</b></p></div>', 'e-parte e-col') +
      p(3, '<b class="e-btn on">Abrir venta</b>') + p(4, campo('Vendidas', '<i class="e-avance"><i></i></i><div class="e-chips"><em class="on">212 de 300</em></div>'), 'e-parte e-col') + '</div></div>',
      ['Crea el evento', 'Pon los precios', 'Abre la venta', 'Sigue lo vendido']); },
    merch: function () { return ventana('lacuraduria.net/pro/tienda', 'Ventas', 'Tienda',
      p(1, '<div class="e-prods">' + ['Camiseta', 'Vinilo', 'Afiche'].map(function (x, i) { return '<div><div class="e-foto"></div><span>' + x + '</span>' + sk(40 + i * 8) + '</div>'; }).join('') + '</div>') +
      '<div class="e-dos">' + p(2, campo('Precios y tallas', '<div class="e-chips"><em>S</em><em class="on">M</em><em>L</em><em>XL</em></div>')) +
      '<div class="e-col">' + p(3, '<b class="e-btn on">Publicar en tu perfil</b>') + p(4, '<em class="e-chip">3 pedidos nuevos</em>') + '</div></div>',
      ['Sube tus productos', 'Precios y tallas', 'Publica', 'Recibe pedidos']); },
    contratos: function () { return ventana('lacuraduria.net/pro/documentos', 'Proyecto', 'Cotización',
      '<div class="e-dos e-doc"><div class="e-papel">' + p(1, '<i style="width:46%" class="alto"></i><i style="width:70%"></i><i style="width:58%"></i>') + p(2, '<p><i style="width:52%"></i><i style="width:14%"></i></p><p><i style="width:44%"></i><i style="width:14%"></i></p><p><i style="width:60%"></i><i style="width:14%"></i></p>', 'e-parte e-items') + p(3, '<p><b>Total</b><i style="width:22%" class="alto"></i></p>', 'e-parte e-total') + '</div>' +
      '<div class="e-col">' + campo('Documento', '<div class="e-chips"><em class="on">Cotización</em><em>Contrato</em></div>') + p(4, '<b class="e-btn on">Enviar</b><em class="e-chip">Listo para enviar</em>', 'e-parte e-col') + '</div></div>',
      ['Datos', 'Ítems', 'Total', 'Envía']); },
    contactos: function () { return ventana('lacuraduria.net/pro/contactos', 'Contactos', 'Contactos',
      p(1, '<div class="e-buscar">' + sk(28) + '</div>') + p(2, filas(['Medio', 'Promotor/a', 'Festival', 'Medio'])),
      ['Busca', 'Guarda', 'Etiqueta', 'Da seguimiento']); },
    convocatorias: function () { return ventana('lacuraduria.net/pro/convocatorias', 'Proyecto', 'Convocatoria',
      '<div class="e-dos">' + p(1, campo('Convocatoria', sk(70, 'alto') + sk(90) + sk(82) + sk(50))) +
      '<div class="e-col">' + p(2, campo('Requisitos', checks(3))) + p(3, campo('Materiales', '<div class="e-fichas"><i></i><i></i><i></i></div>')) + p(4, '<b class="e-btn on">Aplicar</b>') + '</div></div>',
      ['Elige', 'Revisa requisitos', 'Reúne materiales', 'Aplica']); },
    gira: function () { return ventana('lacuraduria.net/pro/gira', 'Calendario', 'Gira',
      '<div class="e-ruta">' + p(3, '', 'e-ruta-linea') + p(1, '<i></i><i></i><i></i><i></i>', 'e-paradas') + '</div>' + p(2, sk(100, 'alto') + sk(100, 'alto') + sk(100, 'alto') + sk(100, 'alto'), 'e-parte e-cuatro') +
      p(4, campo('Presupuesto', '<div class="e-barras"><i style="--a:46%"></i><i style="--a:70%"></i><i style="--a:58%"></i><i style="--a:100%" class="on"></i></div>')),
      ['Ciudades', 'Fechas', 'Ruta', 'Presupuesto']); },
    // La Guía: capturas reales, en teléfono.
    tel: function (src, alt) { return '<div class="e-tel"><figure class="telefono"><img src="' + src + '" alt="' + alt + '" loading="lazy" decoding="async"></figure></div>'; },
    // Apps: una miniapp dibujada (composición de ejemplo).
    app: function (cual) {
      var cuerpo = cual === 'programa' ? '<div class="agenda"><div><small>10:00 · Auditorio</small>Conversaciones</div><div><small>14:00 · Encuentro</small>Participantes</div><div><small>19:00 · Escenario</small>Programación</div></div>'
        : cual === 'actividades' ? '<div class="ap-rejilla"><div><i class="ap-foto"></i>' + sk(70) + '</div><div><i class="ap-foto"></i>' + sk(54) + '</div><div><i class="ap-foto"></i>' + sk(62) + '</div><div><i class="ap-foto"></i>' + sk(48) + '</div></div>'
        : '<ul class="ap-gente">' + [62, 48, 70, 54, 44].map(function (w) { return '<li><i></i>' + sk(w) + '</li>'; }).join('') + '</ul>';
      return '<div class="e-tel e-app"><figure class="telefono dibujado"><span class="ap-ceja">Festival</span><i class="ap-foto"></i>' + sk(80) + sk(52) + '<span class="ap-ceja">Programa</span><i class="ap-fila"></i><i class="ap-fila"></i></figure>' + cuerpo + '</div>';
    }
  };

  // ══ Los tres productos ══
  // Textos del wireframe de Nicolás; «op» (la propuesta de valor de la segunda sección) también
  // es suya. Son de relleno (míos): los pasos de «Simular» y las frases de «Hacer eventos» y
  // «Generar contratos y cotizaciones».
  var ORDEN = ['guia', 'consola', 'apps'];
  var PRODUCTOS = {
    guia: {
      op: 'Decide qué hacer con toda la información a la mano.',
      frase: 'Descubre y conecta con tu escena.', a1: ['Explorar La Guía', GUIA], a2: ['Crear mi cuenta', ENTRAR],
      ceja: 'La Guía', titulo: 'Descubre tu escena.', bajada: 'Música, eventos e historias conectados con quienes los hacen.',
      boton: ['Explorar La Guía', GUIA], nota: '',
      items: [
        // PENDIENTE: no hay captura de la radio; va la del inicio de La Guía.
        { n: 'Radio', f: 'Amplía tu radar.', m: function () { return ESQUEMAS.tel('/img/producto/movil-inicio.jpg', 'La Guía: inicio'); } },
        { n: 'Agenda', f: 'Encuentra tu próximo encuentro.', m: function () { return ESQUEMAS.tel('/img/producto/guia-eventos.jpg', 'La Guía: eventos'); } },
        { n: 'Revista', f: 'Descubre con contexto.', m: function () { return ESQUEMAS.tel('/img/producto/guia-contenidos.jpg', 'La Guía: publicaciones'); } }
      ]
    },
    consola: {
      op: 'Construye comunidad sin volverte creador de contenido.',
      frase: 'Organiza tu proyecto. Consolida tu comunidad.', a1: ['Inicia gratis', ENTRAR], a2: ['Conocer los planes', '#planes'],
      ceja: 'La Consola en acción', titulo: 'Tu próximo paso, organizado.', bajada: '',
      boton: 'simular', nota: 'Representación conceptual.',
      items: [
        { n: 'Buscar bookings', pronto: true, f: 'Organiza oportunidades de circulación.', m: ESQUEMAS.bookings },
        { n: 'Enviar comunicados de prensa', f: 'Prepara materiales y registra tu propuesta.', m: ESQUEMAS.comunicados },
        { n: 'Hacer eventos', f: 'Publica tu fecha y convoca a tu comunidad.', m: ESQUEMAS.eventos },
        // Boletería: sin confirmar que ya exista, va con «Pronto». La tienda sí está en Pro.
        { n: 'Vender boletería', pronto: true, f: 'Vende las entradas de tu evento sin intermediarios.', m: ESQUEMAS.boleteria },
        { n: 'Vender merch', f: 'Tu tienda en tu perfil: camisetas, discos y más.', m: ESQUEMAS.merch },
        { n: 'Generar contratos y cotizaciones', f: 'Documentos claros, listos para enviar.', m: ESQUEMAS.contratos },
        { n: 'Tener listas de contactos', f: 'Conserva conversaciones y próximos pasos.', m: ESQUEMAS.contactos },
        { n: 'Hacer y aplicar a convocatorias', pronto: true, f: 'Reúne tu propuesta y sus materiales.', m: ESQUEMAS.convocatorias },
        { n: 'Gestionar gira', pronto: true, f: 'Conecta fechas y oportunidades.', m: ESQUEMAS.gira }
      ]
    },
    apps: {
      op: 'Expande tu evento y crea canales de comunicación con tu audiencia.',
      frase: 'Tu evento, conectado en una miniapp.', a1: ['Pedir un demo', '#demo'], a2: ['Ver cómo funciona', '#accion'],
      ceja: 'Miniapps para conferencias y festivales', titulo: 'Tu evento, conectado en una miniapp.', bajada: 'Una experiencia digital con la identidad de tu encuentro.',
      boton: ['Pedir un demo', '#demo'], nota: 'Composición de ejemplo. El alcance y las funciones se acuerdan para cada proyecto.',
      items: [
        { n: 'Programa', f: 'Una pantalla para encontrarse.', m: function () { return ESQUEMAS.app('programa'); } },
        { n: 'Actividades', f: 'Una pantalla para encontrarse.', m: function () { return ESQUEMAS.app('actividades'); } },
        { n: 'Participantes', f: 'Una pantalla para encontrarse.', m: function () { return ESQUEMAS.app('participantes'); } }
      ]
    }
  };

  // ══ Utilidades ══
  var conFlechas = function (botones, vertical) {
    botones.forEach(function (b, k) {
      b.addEventListener('keydown', function (ev) {
        var m = (ev.key === 'ArrowRight' || (vertical && ev.key === 'ArrowDown')) ? 1 : (ev.key === 'ArrowLeft' || (vertical && ev.key === 'ArrowUp')) ? -1 : 0;
        if (!m) return;
        ev.preventDefault();
        var n = botones[(k + m + botones.length) % botones.length]; n.click(); n.focus();
      });
    });
  };
  var marcar = function (botones, elegido) { botones.forEach(function (b) { var es = b === elegido; b.setAttribute('aria-selected', es ? 'true' : 'false'); b.tabIndex = es ? 0 : -1; }); };
  // Cambia un contenido con un fundido corto.
  var fundir = function (els, poner) {
    els = els.filter(Boolean);
    if (quieto) { poner(); return; }
    els.forEach(function (e) { e.classList.add('cambia'); });
    setTimeout(function () { poner(); els.forEach(function (e) { e.classList.remove('cambia'); }); }, 180);
  };
  var abrirDemo = function () { var d = id('demo'); if (d && d.showModal) d.showModal(); };
  var conDemo = function (a) { a.onclick = a.getAttribute('href') === '#demo' ? function (ev) { ev.preventDefault(); abrirDemo(); } : null; };

  // ══ «En acción» ══
  var lista = id('ac-lista'), marco = id('ac-marco'), fraseAc = id('ac-frase'), cajaBoton = id('ac-boton'), nota = id('ac-nota');
  var reloj = null, espera = null;
  var parar = function () { clearInterval(reloj); clearTimeout(espera); reloj = espera = null; marco.classList.remove('sim'); };
  // «Simular»: apaga el mockup y lo enciende paso a paso.
  var simular = function (boton) {
    parar();
    var partes = todos('[data-s]', marco), paso = 0;
    if (quieto || !partes.length) return;
    partes.forEach(function (e) { e.classList.remove('on-s'); });
    marco.classList.add('sim'); boton.disabled = true; boton.textContent = 'Simulando…';
    var avanzar = function () {
      paso++;
      if (paso > 4) { parar(); boton.disabled = false; boton.textContent = 'Simular de nuevo'; return; }
      partes.forEach(function (e) { if (+e.getAttribute('data-s') === paso) e.classList.add('on-s'); });
    };
    espera = setTimeout(avanzar, 350); reloj = setInterval(avanzar, 950);
  };
  var verItem = function (prod, k, botones, sinFundir) {
    var it = prod.items[k];
    marcar(botones, botones[k]);
    if (lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left: Math.max(0, botones[k].offsetLeft - lista.offsetLeft - 20), behavior: sinFundir || quieto ? 'auto' : 'smooth' });
    parar();
    var poner = function () {
      marco.innerHTML = it.m();
      marco.setAttribute('data-captura', it.n);
      marco.classList.toggle('marco-libre', prod.boton !== 'simular');
      fraseAc.textContent = it.f;
      if (prod.boton === 'simular') {
        cajaBoton.innerHTML = '<button type="button" class="btn">Simular</button>';
        var b = cajaBoton.firstChild; b.addEventListener('click', function () { simular(b); });
        if (quieto) b.hidden = true;
      } else {
        cajaBoton.innerHTML = '<a class="btn" href="' + prod.boton[1] + '">' + prod.boton[0] + '</a>';
        conDemo(cajaBoton.firstChild);
      }
    };
    if (sinFundir) poner(); else fundir([marco, fraseAc], poner);
  };
  var pintarAccion = function (clave, sinFundir) {
    var prod = PRODUCTOS[clave];
    id('ac-ceja').textContent = prod.ceja; id('ac-titulo').textContent = prod.titulo;
    var bj = id('ac-bajada'); bj.textContent = prod.bajada; bj.hidden = !prod.bajada;
    nota.textContent = prod.nota; nota.hidden = !prod.nota;
    lista.innerHTML = prod.items.map(function (it, i) { return '<button type="button" role="tab" aria-selected="' + (i === 0) + '"><span>' + it.n + '</span>' + (it.pronto ? '<em class="pronto">Pronto</em>' : '') + '</button>'; }).join('');
    var botones = todos('button', lista);
    botones.forEach(function (b, i) { b.addEventListener('click', function () { verItem(prod, i, botones); }); });
    conFlechas(botones, true);
    // Abre en una acción que ya existe (la primera sin «Pronto»).
    var inicio = 0; prod.items.some(function (it, i) { if (!it.pronto) { inicio = i; return true; } return false; });
    verItem(prod, inicio, botones, sinFundir);
  };

  // ══ El simulador de retorno ══
  // Traído de consola.js. Todo sale de los números de la persona y de su propio supuesto:
  // no promete resultados. Con La Consola compara lo que se vendería de más con la suscripción
  // Pro; con La Guía (gratis) y con Apps (se acuerda por proyecto) no hay contra qué comparar.
  var enPesos = function (n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var COSTO_PRO = 200000;
  var SIM = {
    consola: { costo: COSTO_PRO },
    guia: { costo: 0, cierre: 'Publicar en La Guía es gratis.' },
    apps: { costo: null, cierre: 'El valor de una miniapp se acuerda para cada proyecto.' }
  };
  var MODOS = {
    entradas: { eventos: 'Eventos al año', precio: 'Precio promedio de la entrada', pct: 'Cuánto más crees que puedes vender', min: 10000, max: 300000, paso: 5000, inicio: 40000, unidad: ['entrada', 'entradas'] },
    fechas: { eventos: 'Fechas pagadas al año', precio: 'Pago promedio por fecha', pct: 'Cuántas fechas más crees que puedes conseguir', min: 100000, max: 5000000, paso: 50000, inicio: 800000, unidad: ['fecha', 'fechas'] }
  };
  var simForm = id('sim-form'), modoSim = 'entradas', prodSim = 'consola';
  var S = function (n) { return id('sim-' + n); };
  var veces = function (n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); };
  var calcular = function () {
    if (!simForm) return;
    var m = MODOS[modoSim], cfg = SIM[prodSim] || SIM.consola, costo = cfg.costo;
    var eventos = +S('eventos').value, precio = +S('precio').value, pct = +S('pct').value;
    var porEvento = modoSim === 'entradas' ? +S('cantidad').value : 1;
    var base = eventos * porEvento * precio, unidadesMas = Math.round(eventos * porEvento * pct / 100), adicional = unidadesMas * precio;
    todos('input[type="range"]', simForm).forEach(function (inp) { inp.style.setProperty('--v', ((+inp.value - +inp.min) / (+inp.max - +inp.min) * 100) + '%'); });
    S('eventos-valor').textContent = eventos; S('cantidad-valor').textContent = porEvento;
    S('precio-valor').textContent = enPesos(precio); S('pct-valor').textContent = pct + ' %';
    S('adicional').textContent = (adicional > 0 ? '+' : '') + enPesos(adicional);
    S('base').textContent = enPesos(base); S('total').textContent = enPesos(base + adicional);
    var u = function (n) { return n + ' ' + m.unidad[n === 1 ? 0 : 1]; }, frase;
    if (!unidadesMas) frase = 'Con ese supuesto no vendes ' + m.unidad[1] + ' de más. Súbelo y mira qué cambia.';
    else if (costo) frase = 'Venderías ' + u(unidadesMas) + ' más al año. Con ' + u(Math.ceil(costo / precio)) + ' ya recuperaste los ' + enPesos(costo) + ' de la suscripción.';
    else frase = 'Venderías ' + u(unidadesMas) + ' más al año. ' + cfg.cierre;
    S('frase').textContent = frase;
    // La comparación con la suscripción solo existe cuando hay un precio contra el cual medir.
    S('barras').hidden = !costo; S('retorno-fila').hidden = !costo;
    if (costo) {
      var tope = Math.max(costo, adicional, 1);
      S('costo').textContent = enPesos(costo); S('gana').textContent = enPesos(adicional);
      S('barra-costo').style.setProperty('--w', costo / tope); S('barra-gana').style.setProperty('--w', adicional / tope);
      S('retorno').textContent = adicional ? veces(adicional / costo) + ' veces la suscripción' : 'Sin calcular';
    }
  };
  var ponerModo = function (nuevo) {
    modoSim = nuevo;
    var m = MODOS[modoSim], precio = S('precio');
    S('eventos-rotulo').textContent = m.eventos; S('precio-rotulo').textContent = m.precio; S('pct-rotulo').textContent = m.pct;
    S('cantidad-campo').hidden = modoSim !== 'entradas';
    precio.min = m.min; precio.max = m.max; precio.step = m.paso; precio.value = m.inicio;
    S('eventos').value = modoSim === 'entradas' ? 6 : 12;
    calcular();
  };
  if (simForm) {
    simForm.addEventListener('input', function (ev) { if (ev.target.name === 'modo') ponerModo(ev.target.value); else calcular(); });
    simForm.addEventListener('submit', function (ev) { ev.preventDefault(); });
  }
  var simProducto = function (clave) { prodSim = clave; calcular(); };
  var capaSim = id('simulador');
  if (capaSim && capaSim.showModal) {
    todos('a[href="#simulador"]').forEach(function (a) { a.addEventListener('click', function (ev) { ev.preventDefault(); calcular(); capaSim.showModal(); }); });
    capaSim.addEventListener('click', function (ev) { if (ev.target === capaSim) capaSim.close(); });
    if (location.hash === '#simulador') capaSim.showModal();
  }

  // ══ La órbita y el selector ══
  var orbita = id('orbita'), orbs = todos('.orb', orbita), opciones = todos('#selector button'), marca = document.querySelector('.selector-marca');
  var frase = id('orbita-frase'), a1 = id('accion-1'), a2 = id('accion-2'), opFrase = id('op-frase'), actual = null;
  var moverMarca = function (animar) {
    var b = opciones.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0];
    if (!b || !marca) return;
    marca.style.width = b.offsetWidth + 'px'; marca.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    // Al moverse, la marca se estira un instante, como una gota.
    if (animar && !quieto && marca.animate) marca.animate([{ scale: '1 1' }, { scale: '1.16 .82', offset: 0.35 }, { scale: '.96 1.05', offset: 0.75 }, { scale: '1 1' }], { duration: 560, easing: 'cubic-bezier(.3,.8,.3,1)' });
  };
  var elegir = function (clave, deLaPersona) {
    if (!PRODUCTOS[clave] || clave === actual) return;
    var prod = PRODUCTOS[clave], n = ORDEN.indexOf(clave);
    actual = clave;
    raiz.setAttribute('data-producto', clave);
    orbs.forEach(function (o) {
      var d = (ORDEN.indexOf(o.getAttribute('data-producto')) - n + 3) % 3;
      o.setAttribute('data-lugar', d === 0 ? 'frente' : d === 1 ? 'der' : 'izq');
      o.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
    });
    opciones.forEach(function (b) { var es = b.getAttribute('data-producto') === clave; b.setAttribute('aria-selected', es ? 'true' : 'false'); b.tabIndex = es ? 0 : -1; });
    moverMarca(deLaPersona);
    var poner = function () {
      if (opFrase) opFrase.textContent = prod.op;
      simProducto(clave);
      frase.textContent = prod.frase;
      a1.textContent = prod.a1[0]; a1.setAttribute('href', prod.a1[1]); conDemo(a1);
      a2.textContent = prod.a2[0]; a2.setAttribute('href', prod.a2[1]); conDemo(a2);
    };
    if (deLaPersona) fundir([frase, a1, a2, opFrase], poner); else poner();
    pintarAccion(clave, !deLaPersona);
  };
  opciones.forEach(function (b) { b.addEventListener('click', function () { elegir(b.getAttribute('data-producto'), true); }); });
  conFlechas(opciones);
  orbs.forEach(function (o) { o.addEventListener('click', function () { if (o.getAttribute('data-lugar') !== 'frente') elegir(o.getAttribute('data-producto'), true); }); });
  // Las tarjetas de la propuesta de valor también eligen el producto.
  todos('.trio-carta').forEach(function (b) { b.addEventListener('click', function () { elegir(b.getAttribute('data-producto'), true); }); });
  // Deslizar con el dedo sobre la órbita.
  var x0 = null;
  orbita.addEventListener('touchstart', function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
  orbita.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var d = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(d) > 45) elegir(ORDEN[(ORDEN.indexOf(actual) + (d < 0 ? 1 : 2)) % 3], true);
  }, { passive: true });
  var inicial = 'consola';
  try { var q = new URLSearchParams(location.search).get('producto'); if (PRODUCTOS[q]) inicial = q; } catch (e) {}
  elegir(inicial, false);
  window.addEventListener('resize', function () { moverMarca(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moverMarca(false); });

  // ══ El vidrio del selector, con refracción ══
  // Su borde dobla lo que pasa por detrás. Solo lo dibujan Chrome y Edge; en los demás queda
  // el esmerilado del CSS. (Técnica: ~/dev/vidrio-refraccion.)
  (function () {
    var caja = document.querySelector('.selector-caja');
    if (!caja || !('chrome' in window) || !(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#x) blur(1px)'))) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
    svg.innerHTML = '<filter id="lente-selector" x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="1" height="1" result="mapa" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="mapa" scale="0.1" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(svg);
    var mapa = svg.querySelector('feImage'), mueve = svg.querySelector('feDisplacementMap');
    var medir = function () {
      var w = Math.round(caja.offsetWidth), h = Math.round(caja.offsetHeight);
      if (!w || !h) return;
      var R = h / 2, B = Math.min(20, h / 2), c = document.createElement('canvas'); c.width = w; c.height = h;
      var cx = c.getContext('2d'), im = cx.createImageData(w, h), d = im.data, hx = w / 2, hy = h / 2;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var px = x + 0.5 - hx, py = y + 0.5 - hy, sx = px < 0 ? -1 : 1, sy = py < 0 ? -1 : 1;
        var qx = Math.abs(px) - (hx - R), qy = Math.abs(py) - (hy - R), nx = 0, ny = 0, dist;
        if (qx > 0 && qy > 0) { var l = Math.sqrt(qx * qx + qy * qy) || 1; dist = l - R; nx = qx / l * sx; ny = qy / l * sy; }
        else if (qx > qy) { dist = qx - R; nx = sx; } else { dist = qy - R; ny = sy; }
        var dentro = -dist, tt = dentro >= B ? 0 : dentro <= 0 ? 1 : 1 - dentro / B, m = tt * tt, i = (y * w + x) * 4;
        d[i] = 128 + nx * m * 127; d[i + 1] = 128 + ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      mueve.setAttribute('scale', (40 / Math.sqrt((w * w + h * h) / 2)).toFixed(4));
      mapa.setAttribute('href', c.toDataURL());
    };
    medir();
    caja.style.backdropFilter = 'url(#lente-selector) blur(8px) saturate(180%) brightness(.9)';
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(caja);
  })();

  // Corre algo solo mientras un elemento se ve.
  var alVer = function (el, fn) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[0].isIntersecting); }, { threshold: 0.02 }).observe(el);
  };

  // ══ ENLACE: el carrusel ══
  // Traído de consola.js. Las portadas (artículos, cartillas y videos) se mueven solas, despacio,
  // y dan la vuelta sin corte (se repiten una vez). Se detiene mientras el cursor está encima o
  // mientras se toca, y vuelve a andar poco después. Se arrastra y tiene flechas.
  var tomos = id('tomos');
  if (tomos) {
    var originales = todos('.tomo', tomos);
    if (!quieto) originales.forEach(function (tm) { var copia = tm.cloneNode(true); copia.setAttribute('aria-hidden', 'true'); copia.classList.add('copia'); tomos.appendChild(copia); });
    var vuelta = function () { var c0 = todos('.copia', tomos)[0]; return c0 && originales.length ? c0.offsetLeft - originales[0].offsetLeft : 0; };
    var enPausa = false, tocando = false, andaT = false, despues = null, resto = 0;
    var darVuelta = function () { var v = vuelta(); if (v > 0 && tomos.scrollLeft >= v) tomos.scrollLeft -= v; };
    var pasoT = function () {
      if (!andaT) return;
      if (!enPausa && !tocando) { resto += 0.45; var entero = Math.floor(resto); if (entero) { tomos.scrollLeft += entero; resto -= entero; darVuelta(); } }
      requestAnimationFrame(pasoT);
    };
    var reanudar = function (ms) { clearTimeout(despues); despues = setTimeout(function () { enPausa = false; }, ms); };
    if (!quieto) {
      alVer(tomos, function (ver) { if (ver && !andaT) { andaT = true; requestAnimationFrame(pasoT); } if (!ver) andaT = false; });
      tomos.addEventListener('pointerenter', function () { enPausa = true; clearTimeout(despues); });
      tomos.addEventListener('pointerleave', function () { reanudar(900); });
      tomos.addEventListener('touchstart', function () { enPausa = true; clearTimeout(despues); }, { passive: true });
      tomos.addEventListener('touchend', function () { reanudar(2600); }, { passive: true });
      tomos.addEventListener('scroll', darVuelta, { passive: true });
    }
    var tx0 = 0, ts0 = 0;
    tomos.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse') return; tocando = true; tx0 = ev.clientX; ts0 = tomos.scrollLeft; tomos.classList.add('arrastra'); tomos.setPointerCapture(ev.pointerId); });
    tomos.addEventListener('pointermove', function (ev) { if (tocando) tomos.scrollLeft = ts0 - (ev.clientX - tx0); });
    var soltar = function () { tocando = false; tomos.classList.remove('arrastra'); };
    tomos.addEventListener('pointerup', soltar);
    tomos.addEventListener('pointercancel', soltar);
    var mover = function (sentido) {
      enPausa = true; reanudar(3200);
      var ancho = originales[0] ? originales[0].getBoundingClientRect().width + 16 : 320;
      tomos.scrollBy({ left: sentido * ancho, behavior: quieto ? 'auto' : 'smooth' });
    };
    if (id('tomos-antes')) id('tomos-antes').addEventListener('click', function () { if (tomos.scrollLeft < 8 && vuelta() > 0) tomos.scrollLeft += vuelta(); mover(-1); });
    if (id('tomos-despues')) id('tomos-despues').addEventListener('click', function () { mover(1); });
  }

  // ══ Cómo funciona: atracción y gravedad ══
  // Un lienzo en cuatro tiempos, en bucle (23 s):
  //   0 Colaboración  los cuatro agentes llegan desde las esquinas, se enlazan y nace el núcleo.
  //   1 Atracción     el núcleo tiene gravedad: las audiencias (electrones) caen en espiral a sus órbitas.
  //   2 Conexión      las audiencias que quedan cerca se enlazan: aparece la red.
  //   3 Crecimiento   llegan más audiencias, el núcleo crece y la órbita de afuera se cierra en un circuito.
  // Todo se calcula a partir del tiempo (no hay simulación que se desordene), así que se puede
  // saltar a cualquier paso tocándolo.
  (function () {
    var caja = id('gravedad'), lienzo = id('gravedad-lienzo');
    if (!caja || !lienzo || !lienzo.getContext) return;
    var c = lienzo.getContext('2d'), W = 0, H = 0, dpr = 1;
    var CORAL = [255, 106, 98], CIAN = [117, 230, 249], TINTA = [245, 245, 240];
    var rgba = function (k, a) { return 'rgba(' + k[0] + ',' + k[1] + ',' + k[2] + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')'; };
    var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var liso = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var mezcla = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k].map(Math.round); };
    var semilla = 11, azar = function () { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    var INICIO = [0, 5, 10, 15], FIN = 21, VUELTA = 23;
    var AGENTES = [
      { n: 'Artistas', k: [255, 124, 152], x: -1, y: -0.8 }, { n: 'Periodistas', k: [117, 230, 249], x: 1, y: -0.75 },
      { n: 'Promotores/as', k: [0, 170, 116], x: 1.02, y: 0.8 }, { n: 'Gestores/as', k: [255, 195, 53], x: -0.98, y: 0.82 }
    ];
    var ANILLOS = [0.5, 0.68, 0.86, 1.03, 1.19], VEL = [0.4, -0.32, 0.26, -0.21, 0.18];
    var E = [];
    var nuevo = function (tanda, i, n) {
      var lado = azar() * 6.2832, lejos = 1 + azar() * 0.45;
      return { tanda: tanda, an: tanda === 1 ? i % 3 : [3, 4, 2, 3, 4, 1][i % 6], a0: azar() * 6.2832, cap: (tanda === 1 ? 5.2 : 15.2) + i / n * (tanda === 1 ? 5.4 : 4.6),
        sx: Math.cos(lado) * lejos, sy: Math.sin(lado) * lejos, f: 0.3 + azar() * 0.5, ph: azar() * 6.2832, r: 1.5 + azar() * 1.5 };
    };
    for (var i1 = 0; i1 < 44; i1++) E.push(nuevo(1, i1, 44));
    for (var i2 = 0; i2 < 62; i2++) E.push(nuevo(2, i2, 62));
    var esfera = function (x, y, r, k, a) {
      var claro = k.map(function (v) { return Math.round(v + (255 - v) * 0.7); }), oscuro = k.map(function (v) { return Math.round(v * 0.25); });
      var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, rgba(claro, a)); g.addColorStop(0.45, rgba(k, a)); g.addColorStop(1, rgba(oscuro, a));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
    };
    var elipse = function (x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), 0, 0, 6.2832); c.stroke(); };
    var t0 = performance.now(), faseAct = -1, anda = false, vivo = false;
    var pintar = function (ahora) {
      var w = lienzo.clientWidth, h = lienzo.clientHeight;
      if (w !== W || h !== H) { W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); }
      var t = quieto ? 20.6 : ((ahora - t0) / 1000) % VUELTA; if (t < 0) t += VUELTA;
      var fase = t < 5 ? 0 : t < 10 ? 1 : t < 15 ? 2 : 3;
      if (fase !== faseAct) { faseAct = fase; caja.setAttribute('data-fase', fase); }
      var pf = quieto ? 1 : cl((t - INICIO[fase]) / ((fase === 3 ? FIN : INICIO[fase + 1]) - INICIO[fase]));
      caja.style.setProperty('--avance', Math.min(1, (fase + pf) / 3).toFixed(4));
      var chico = W < 560, cx = W / 2, cy = H * 0.5, UX = Math.min(W * 0.36, H * 0.95), UY = Math.min((H / 2 - 36) / 1.31, UX * 0.62);
      var velo = quieto ? 1 : liso(t / 0.8) * (1 - liso((t - (VUELTA - 1.3)) / 1.3));
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = velo;
      var nace = liso((t - 2.6) / 2.2), atrae = liso((t - 4.6) / 1.5), conecta = liso((t - 10.2) / 2.6), crece = liso((t - 15) / 5), circuito = liso((t - 18.4) / 2.2);
      var abre = 1 + 0.1 * crece, rN = UY * 0.2 * nace * (1 + 0.7 * crece) * (1 + 0.03 * Math.sin(t * 2.2));
      var pos = function (R, a) { return [cx + Math.cos(a) * R * UX, cy + Math.sin(a) * R * UY, Math.sin(a)]; };

      // La gravedad: aros que se cierran hacia el núcleo.
      c.lineWidth = 1;
      for (var q = 0; q < 3; q++) { var pq = (t * 0.22 + q / 3) % 1, Rq = 1.36 - pq * 1.08; c.strokeStyle = rgba(CORAL, Math.sin(pq * 3.1416) * 0.2 * atrae); elipse(cx, cy, Rq * UX, Rq * UY); }
      // Las órbitas.
      ANILLOS.forEach(function (R, i) { var a = i < 3 ? liso((t - 5.4 - i * 0.9) / 2) : liso((t - 15.4 - (i - 3) * 0.9) / 2); if (a > 0.01) { c.strokeStyle = rgba(TINTA, 0.08 * a); elipse(cx, cy, R * abre * UX, R * abre * UY); } });
      // El circuito: la órbita de afuera se cierra.
      if (circuito > 0.01) { c.strokeStyle = rgba(CIAN, 0.55 * circuito); c.lineWidth = 1.5; c.setLineDash([2 * Math.PI * ANILLOS[4] * abre * UX * circuito, 9999]); elipse(cx, cy, ANILLOS[4] * abre * UX, ANILLOS[4] * abre * UY); c.setLineDash([]); c.lineWidth = 1; }

      // Dónde está cada audiencia: libre en el borde o, ya atraída, cayendo en espiral a su órbita.
      var pts = E.map(function (e) {
        var k = liso((t - e.cap) / 1.9), ap = e.tanda === 1 ? liso((t - 3.4) / 1.6) : liso((t - 13.6) / 1.6);
        var fx = cx + (e.sx + 0.05 * Math.sin(t * e.f + e.ph)) * UX * 1.04, fy = cy + (e.sy + 0.05 * Math.cos(t * e.f * 0.8 + e.ph)) * UY * 1.5;
        var o = pos(ANILLOS[e.an] * abre * (1 + (1 - k) * 0.9), e.a0 + VEL[e.an] * t + (1 - k) * 1.7);
        return { x: fx + (o[0] - fx) * k, y: fy + (o[1] - fy) * k, z: o[2] * k, k: k, a: ap, r: e.r };
      });
      // Los agentes: llegan desde las esquinas a su órbita, la más cercana al núcleo.
      var ag = AGENTES.map(function (g, i) {
        var k = liso((t - 0.3 - i * 0.35) / 2.6), fx = cx + g.x * UX * 0.8, fy = cy + g.y * UY * 1.25;
        var o = pos(0.33 * (1 + 0.42 * crece), i * 1.5708 + 0.6 + t * 0.16);
        return { x: fx + (o[0] - fx) * k, y: fy + (o[1] - fy) * k, z: o[2] * k, k: k, g: g };
      });

      // Colaboración: los agentes se enlazan entre sí; después, cada uno con el núcleo.
      ag.forEach(function (a, i) {
        var b = ag[(i + 1) % ag.length], junto = Math.min(a.k, b.k);
        if (junto > 0.01) { c.strokeStyle = rgba(TINTA, junto * (0.5 - 0.34 * nace)); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        if (nace > 0.01) { c.strokeStyle = rgba(TINTA, 0.3 * nace); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(cx, cy); c.stroke(); }
      });
      // Conexión: las audiencias que quedan cerca se enlazan.
      if (conecta > 0.01) {
        var D = UX * (chico ? 0.3 : 0.2), D2 = D * D;
        for (var a1 = 0; a1 < pts.length; a1++) {
          var pa = pts[a1]; if (pa.k < 0.9) continue;
          for (var b1 = a1 + 1; b1 < pts.length; b1++) {
            var pb = pts[b1]; if (pb.k < 0.9) continue;
            var dx = pa.x - pb.x, dy = pa.y - pb.y, d2 = dx * dx + dy * dy;
            if (d2 < D2) { c.strokeStyle = rgba(CIAN, (1 - Math.sqrt(d2) / D) * 0.5 * conecta); c.beginPath(); c.moveTo(pa.x, pa.y); c.lineTo(pb.x, pb.y); c.stroke(); }
          }
        }
      }

      var punto = function (o) {
        var a = o.a * (0.28 + 0.72 * o.k) * (0.62 + 0.19 * (o.z + 1));
        if (a < 0.02) return;
        c.fillStyle = rgba(mezcla(TINTA, CIAN, conecta * o.k), a); c.beginPath(); c.arc(o.x, o.y, o.r * (1 + 0.3 * o.z) * (chico ? 0.8 : 1), 0, 6.2832); c.fill();
      };
      var agente = function (o) {
        var r = (chico ? 7 : 10) * (1 + 0.22 * o.z);
        esfera(o.x, o.y, r, o.g.k, 0.35 + 0.65 * o.k);
        var der = o.x >= cx; c.font = '500 ' + (chico ? 10 : 12) + 'px "Geist Mono", ui-monospace, monospace'; c.textBaseline = 'middle'; c.textAlign = der ? 'left' : 'right';
        c.fillStyle = rgba(TINTA, 0.5 + 0.4 * o.k - 0.25 * conecta); c.fillText(o.g.n, o.x + (der ? r + 8 : -r - 8), o.y);
      };
      pts.forEach(function (o) { if (o.z < 0) punto(o); });
      ag.forEach(function (o) { if (o.z < 0) agente(o); });
      // El núcleo: nace de la colaboración y crece.
      if (rN > 0.5) {
        var luz = c.createRadialGradient(cx, cy, 0, cx, cy, rN * 3.4); luz.addColorStop(0, rgba(CORAL, 0.34)); luz.addColorStop(1, rgba(CORAL, 0));
        c.fillStyle = luz; c.beginPath(); c.arc(cx, cy, rN * 3.4, 0, 6.2832); c.fill();
        esfera(cx, cy, rN, CORAL, 1);
        if (rN > 24) { c.font = '600 ' + Math.round(Math.max(11, Math.min(15, rN * 0.3))) + 'px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = rgba([26, 4, 3], 0.9 * liso((rN - 24) / 8)); c.fillText('La escena', cx, cy); }
      }
      pts.forEach(function (o) { if (o.z >= 0) punto(o); });
      ag.forEach(function (o) { if (o.z >= 0) agente(o); });
      // El rótulo de las audiencias, sobre la órbita más abierta que haya.
      var aud = liso((t - 6.8) / 1.5);
      if (aud > 0.01) { var Ra = (ANILLOS[2] + (ANILLOS[4] - ANILLOS[2]) * crece) * abre; c.font = '500 ' + (chico ? 10 : 11) + 'px "Geist Mono", ui-monospace, monospace'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = rgba(mezcla(TINTA, CIAN, conecta), 0.8 * aud); c.fillText(circuito > 0.5 ? 'A U D I E N C I A S   ·   C I R C U I T O' : 'A U D I E N C I A S', cx, cy - Ra * UY - 12); }
      c.globalAlpha = 1;
      if (anda && !quieto) requestAnimationFrame(pintar);
    };
    // Tocar un paso salta a su comienzo.
    todos('button', id('gravedad-pasos')).forEach(function (b, k) { b.addEventListener('click', function () { t0 = performance.now() - (INICIO[k] + 0.05) * 1000; if (quieto || !anda) requestAnimationFrame(pintar); }); });
    if (quieto) { requestAnimationFrame(pintar); window.addEventListener('resize', function () { requestAnimationFrame(pintar); }); return; }
    // Solo corre mientras se ve; al volver a verse, sigue donde iba.
    var pausa = 0;
    alVer(caja, function (ver) {
      if (ver && !anda) { if (pausa) t0 += performance.now() - pausa; anda = true; requestAnimationFrame(pintar); }
      if (!ver && anda) { anda = false; pausa = performance.now(); }
    });
    if (document.fonts && document.fonts.load) { document.fonts.load('500 12px "Geist Mono"'); document.fonts.load('600 14px "Space Grotesk"'); }
  })();

  // ══ La escena se construye conectando: la animación incrustada y su línea de tiempo ══
  // La animación (ecosistema.html?incrustado=1) avisa en qué segundo va; aquí se marca su
  // escena en la línea de tiempo. Tocar una escena la salta; solo corre mientras se ve.
  (function () {
    var marcoEco = id('eco-marco'), lineaEco = id('eco-pasos');
    if (!marcoEco || !lineaEco) return;
    var pasosEco = todos('li', lineaEco), INI = [0, 6, 13, 19, 26, 32], FIN = 37.4, visto = false;
    var enviar = function (m) { if (marcoEco.contentWindow) marcoEco.contentWindow.postMessage(m, location.origin); };
    window.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || ev.source !== marcoEco.contentWindow || !ev.data || ev.data.eco !== 't') return;
      var t = Number(ev.data.t) || 0, k = 0;
      INI.forEach(function (s, i) { if (t >= s) k = i; });
      pasosEco.forEach(function (li, i) { li.classList.toggle('hecho', i < k); li.classList.toggle('ahora', i === k); });
      var fin = k < INI.length - 1 ? INI[k + 1] : FIN, p = Math.min(1, (t - INI[k]) / (fin - INI[k]));
      lineaEco.style.setProperty('--avance', Math.min(1, (k + p) / (INI.length - 1)).toFixed(4));
    });
    pasosEco.forEach(function (li, i) { li.querySelector('button').addEventListener('click', function () { enviar({ eco: 'saltar', t: INI[i] + 0.05 }); }); });
    var mandar = function () { enviar({ eco: 'pausa', v: !visto }); };
    marcoEco.addEventListener('load', mandar);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visto = es[0].isIntersecting; mandar(); }, { threshold: 0.05 }).observe(marcoEco);
    else visto = true;
  })();

  // ══ El índice: se enciende la parte que se está viendo ══
  (function () {
    var enlaces = todos('#indice a'); if (!enlaces.length || !('IntersectionObserver' in window)) return;
    var partes = enlaces.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var marcarIndice = function (k) { enlaces.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    var ojoIndice = new IntersectionObserver(function () {
      var k = -1, medio = innerHeight * 0.35;
      partes.forEach(function (s, i) { if (s && s.offsetParent !== null && s.getBoundingClientRect().top <= medio) k = i; });
      marcarIndice(k);
    }, { rootMargin: '-35% 0px -60% 0px' });
    partes.forEach(function (s) { if (s) ojoIndice.observe(s); });
  })();

  // ══ Pedir un demo ══
  var copiar = id('demo-copiar');
  if (copiar) copiar.addEventListener('click', function () {
    var area = id('demo-brief'), estado = id('demo-estado');
    var listo = function () { estado.textContent = 'Brief copiado. Listo para compartir.'; };
    var aMano = function () { area.select(); estado.textContent = 'Seleccionado: copia el texto con tu teclado.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(listo, aMano); else aMano();
  });

  // ══ Entradas ══
  if (quieto || !('IntersectionObserver' in window)) return;
  var piezas = todos('.hero-pie, .ceja, .titulo, .trio-carta, .cmp, .oport-accion, .accion-texto, .accion-vista, .enlace-titulo, .enlace-fila, .linea-t, .gravedad-pasos, .gracia, .planes-calcula, .plan, .planes-sostiene, .cierre-panel');
  piezas.forEach(function (el) { el.classList.add('entra'); });
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  piezas.forEach(function (el) { ojo.observe(el); });
})();
