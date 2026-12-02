/* La Curaduría · landing (curaduria.html).
   1. La órbita y el selector Guía / Consola / Apps (data-producto en <html>).
   2. El vidrio del selector, con refracción.
   3. «En acción»: la lista de cada producto, su mockup y «Simular».
   4. Pedir un demo (Apps).
   5. Entradas: cada bloque sube una sola vez. */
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
  var lado = function (sel) { return '<aside class="e-lado"><b>La Consola</b>' + ['Proyecto', 'Campañas', 'Contactos', 'Prensa', 'Calendario', 'ENLACE'].map(function (x) { return '<span' + (x === sel ? ' class="sel"' : '') + '>' + x + '</span>'; }).join('') + '</aside>'; };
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
  // Textos del wireframe de Nicolás. Son de relleno (míos): los pasos de «Simular» y las frases
  // de «Hacer eventos» y «Generar contratos y cotizaciones».
  var ORDEN = ['guia', 'consola', 'apps'];
  var PRODUCTOS = {
    guia: {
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
      frase: 'Organiza tu proyecto. Consolida tu comunidad.', a1: ['Inicia gratis', ENTRAR], a2: ['Conocer los planes', '#planes'],
      ceja: 'La Consola en acción', titulo: 'Tu próximo paso, organizado.', bajada: '',
      boton: 'simular', nota: 'Representación conceptual.',
      items: [
        { n: 'Buscar bookings', pronto: true, f: 'Organiza oportunidades de circulación.', m: ESQUEMAS.bookings },
        { n: 'Enviar comunicados de prensa', f: 'Prepara materiales y registra tu propuesta.', m: ESQUEMAS.comunicados },
        { n: 'Hacer eventos', f: 'Publica tu fecha y convoca a tu comunidad.', m: ESQUEMAS.eventos },
        { n: 'Generar contratos y cotizaciones', f: 'Documentos claros, listos para enviar.', m: ESQUEMAS.contratos },
        { n: 'Tener listas de contactos', f: 'Conserva conversaciones y próximos pasos.', m: ESQUEMAS.contactos },
        { n: 'Hacer y aplicar a convocatorias', pronto: true, f: 'Reúne tu propuesta y sus materiales.', m: ESQUEMAS.convocatorias },
        { n: 'Gestionar gira', pronto: true, f: 'Conecta fechas y oportunidades.', m: ESQUEMAS.gira }
      ]
    },
    apps: {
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

  // ══ La órbita y el selector ══
  var orbita = id('orbita'), orbs = todos('.orb', orbita), opciones = todos('#selector button'), marca = document.querySelector('.selector-marca');
  var frase = id('orbita-frase'), a1 = id('accion-1'), a2 = id('accion-2'), actual = null;
  var moverMarca = function (animar) {
    var b = opciones.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0];
    if (!b || !marca) return;
    marca.style.width = b.offsetWidth + 'px'; marca.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    // Al moverse, la marca se estira un instante, como una gota.
    if (animar && !quieto && marca.animate) marca.animate([{ scale: '1 1' }, { scale: '1.14 .84', offset: 0.35 }, { scale: '.97 1.04', offset: 0.75 }, { scale: '1 1' }], { duration: 560, easing: 'cubic-bezier(.3,.8,.3,1)' });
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
      frase.textContent = prod.frase;
      a1.textContent = prod.a1[0]; a1.setAttribute('href', prod.a1[1]); conDemo(a1);
      a2.textContent = prod.a2[0]; a2.setAttribute('href', prod.a2[1]); conDemo(a2);
    };
    if (deLaPersona) fundir([frase, a1, a2], poner); else poner();
    pintarAccion(clave, !deLaPersona);
  };
  opciones.forEach(function (b) { b.addEventListener('click', function () { elegir(b.getAttribute('data-producto'), true); }); });
  conFlechas(opciones);
  orbs.forEach(function (o) { o.addEventListener('click', function () { if (o.getAttribute('data-lugar') !== 'frente') elegir(o.getAttribute('data-producto'), true); }); });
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
    caja.style.backdropFilter = 'url(#lente-selector) blur(6px) saturate(180%) brightness(.78)';
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(caja);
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
  var piezas = todos('.hero-pie, .ceja, .manifiesto, .accion-texto, .accion-vista, .titulo, .recurso, .rueda, .plan, .planes-nota, .cierre-acciones');
  piezas.forEach(function (el) { el.classList.add('entra'); });
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  piezas.forEach(function (el) { ojo.observe(el); });
})();
