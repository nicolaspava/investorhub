/* La Curaduría · landing minimalista (curaduria.html).
   1. El selector Consola / Guía (data-producto en <html>), con vidrio de refracción.
   2. Bloque 3: cuatro acciones por producto, cada una con su esquema y su frase.
   3. Bloque 4: cinco pestañas, cada una con su interfaz y su frase.
   4. Entradas: cada bloque sube una sola vez; la escena se conecta cuando se ve. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var id = function (n) { return document.getElementById(n); };
  var todos = function (s, b) { return Array.prototype.slice.call((b || document).querySelectorAll(s)); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Esquemas (dibujos provisionales de las pantallas, hasta tener capturas reales) ──
  var barra = function (url) { return '<div class="vent-barra"><i></i><i></i><i></i><span>' + url + '</span></div>'; };
  var lado = function (sel) { return '<aside class="e-lado"><b>La Consola</b>' + ['Inicio', 'Campañas', 'Calendario', 'Contactos', 'Prensa', 'Comunidad'].map(function (x) { return '<span' + (x === sel ? ' class="sel"' : '') + '>' + x + '</span>'; }).join('') + '</aside>'; };
  var sk = function (w, c) { return '<i class="sk' + (c ? ' ' + c : '') + '" style="width:' + w + '%"></i>'; };
  var ESQUEMAS = {
    campana: barra('lacuraduria.net/pro/campanas') + '<div class="e-cuerpo">' + lado('Campañas') + '<div class="e-centro"><p class="e-tit">Nueva campaña</p><div class="e-campo"><span>Objetivo</span>' + sk(62, 'alto') + '</div><div class="e-dos"><div class="e-campo"><span>Acciones</span><p class="e-check on">' + sk(70) + '</p><p class="e-check on">' + sk(54) + '</p><p class="e-check">' + sk(62) + '</p></div><div class="e-campo"><span>Avance</span><i class="e-avance"><i></i></i><div class="e-barras"><i style="--a:34%"></i><i style="--a:48%"></i><i style="--a:44%"></i><i style="--a:66%"></i><i style="--a:82%"></i><i style="--a:100%" class="on"></i></div></div></div></div></div>',
    presskit: barra('lacuraduria.net/pro/prensa') + '<div class="e-cuerpo">' + lado('Prensa') + '<div class="e-centro"><p class="e-tit">Press kit</p><div class="e-dos e-kit"><div class="e-foto"></div><div class="e-campo"><span>Tu propuesta</span>' + sk(88) + sk(76) + sk(82) + sk(40) + '<span>Música · Fotos · Rider</span><div class="e-fichas"><i></i><i></i><i></i></div><em class="e-chip">Enlace para compartir</em></div></div></div></div>',
    conectar: barra('lacuraduria.net/pro/contactos') + '<div class="e-cuerpo">' + lado('Contactos') + '<div class="e-centro"><p class="e-tit">Contactos</p><ul class="e-lista">' + [['#75E6F9', 'Medio'], ['#00AA74', 'Promotor/a'], ['#00AA74', 'Festival'], ['#75E6F9', 'Medio'], ['#FF7C98', 'Gestor/a']].map(function (f, i) { return '<li><i class="pt" style="--c:' + f[0] + '"></i>' + sk(34 + (i * 7) % 20) + '<em>' + f[1] + '</em><b' + (i === 1 ? ' class="on"' : '') + '>Enviar</b></li>'; }).join('') + '</ul></div></div>',
    seguimiento: barra('lacuraduria.net/pro/campanas') + '<div class="e-cuerpo">' + lado('Campañas') + '<div class="e-centro"><p class="e-tit">Seguimiento</p><div class="e-tablero">' + [['Enviado', 3, ''], ['Respondió', 2, ''], ['Confirmado', 1, 'on']].map(function (c) { var t = ''; for (var k = 0; k < c[1]; k++) t += '<div class="e-tarjeta ' + c[2] + '">' + sk(70) + sk(44) + '</div>'; return '<div><span>' + c[0] + '</span>' + t + '</div>'; }).join('') + '</div></div></div>',
    descubrir: '<div class="e-guia"><img src="/img/producto/cartelera.jpg" alt="La cartelera de La Guía" loading="lazy" decoding="async"></div>',
    seguir: '<div class="e-guia"><img src="/img/producto/perfil-escritorio.jpg" alt="Un perfil en La Guía, con el botón Seguir" loading="lazy" decoding="async"></div>',
    ir: '<div class="e-guia"><img src="/img/producto/evento.jpg" alt="Un evento en La Guía" loading="lazy" decoding="async"></div>',
    mapa: '<div class="e-guia"><img src="/img/producto/mapa.jpg" alt="El mapa de La Guía" loading="lazy" decoding="async"></div>',
    tienda: barra('lacuraduria.net/tienda') + '<div class="e-cuerpo e-solo"><div class="e-centro"><p class="e-tit">Tienda</p><div class="e-rejilla">' + [0, 1, 2, 3].map(function () { return '<div><div class="e-foto"></div>' + sk(70) + sk(36, 'alto') + '</div>'; }).join('') + '</div></div></div>',
    enlace: barra('lacuraduria.net/enlace') + '<div class="e-cuerpo e-solo"><div class="e-centro"><p class="e-tit">ENLACE <em class="pronto">Pronto</em></p><div class="e-rejilla e-hojas">' + ['Guía', 'Plantilla', 'Lectura', 'Podcast'].map(function (x) { return '<div><div class="e-hoja"><span>' + x + '</span></div>' + sk(80) + sk(54) + '</div>'; }).join('') + '</div></div></div>'
  };
  // Las acciones de cada producto: nombre, esquema y una frase.
  // Las de La Consola son las del guion; sus frases y todo el modo Guía son de relleno.
  var ACCIONES = {
    consola: [['Crear campaña', 'campana', 'Un objetivo, sus acciones y su avance.'], ['Preparar press kit', 'presskit', 'Tu propuesta en un enlace, lista para enviar.'], ['Conectar', 'conectar', 'Medios, promotores y festivales en una sola lista.'], ['Dar seguimiento', 'seguimiento', 'Cada contacto, con su estado y su próximo paso.']],
    guia: [['Descubrir', 'descubrir', 'La cartelera de tu ciudad, sin algoritmo.'], ['Seguir', 'seguir', 'Sigue a quien te gusta y entérate primero.'], ['Ir', 'ir', 'Toda la información del evento, en un lugar.'], ['Ubicar', 'mapa', 'La escena, en el mapa de tu ciudad.']]
  };
  var PARTES = {
    perfil: ['Tu propuesta, lista para conectar.', '<img src="/img/producto/perfil-escritorio.jpg" alt="Un perfil en La Curaduría" loading="lazy" decoding="async">'],
    eventos: ['Convoca hoy. Conserva la relación mañana.', '<img src="/img/producto/cartelera.jpg" alt="Los eventos en La Curaduría" loading="lazy" decoding="async">'],
    publicaciones: ['Historias que conectan la escena.', '<img class="ancha" src="/img/producto/contenidos.jpg" alt="Las publicaciones en La Curaduría" loading="lazy" decoding="async">'],
    tienda: ['Vende productos, servicios y experiencias.', ESQUEMAS.tienda],
    enlace: ['Aprende. Aplica. Avanza.', ESQUEMAS.enlace]
  };

  // Cambia el contenido de un marco con un fundido corto.
  var cambiar = function (marco, html, frase, textoFrase) {
    var poner = function () { marco.innerHTML = html; if (frase) frase.textContent = textoFrase; };
    if (quieto || !marco.firstChild) { poner(); return; }
    marco.classList.add('cambia'); if (frase) frase.classList.add('cambia');
    setTimeout(function () { poner(); marco.classList.remove('cambia'); if (frase) frase.classList.remove('cambia'); }, 170);
  };
  var conFlechas = function (botones) {
    botones.forEach(function (b, k) {
      b.addEventListener('keydown', function (ev) {
        var m = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!m) return;
        ev.preventDefault();
        var n = botones[(k + m + botones.length) % botones.length]; n.click(); n.focus();
      });
    });
  };
  var marcar = function (botones, elegido) { botones.forEach(function (b) { var es = b === elegido; b.setAttribute('aria-selected', es ? 'true' : 'false'); b.tabIndex = es ? 0 : -1; }); };

  // ── Bloque 3: acciones ──
  var cajaAcc = id('acciones'), marcoAcc = id('accion-marco'), fraseAcc = id('accion-frase');
  var pintarAcciones = function (producto) {
    var lista = ACCIONES[producto] || ACCIONES.consola;
    cajaAcc.innerHTML = lista.map(function (a, i) { return '<button type="button" role="tab" aria-selected="' + (i === 0) + '">' + a[0] + '</button>'; }).join('');
    var botones = todos('button', cajaAcc);
    botones.forEach(function (b, i) { b.tabIndex = i ? -1 : 0; b.addEventListener('click', function () { marcar(botones, b); cambiar(marcoAcc, ESQUEMAS[lista[i][1]], fraseAcc, lista[i][2]); }); });
    conFlechas(botones);
    marcoAcc.setAttribute('data-captura', 'accion-' + lista[0][1]);
    cambiar(marcoAcc, ESQUEMAS[lista[0][1]], fraseAcc, lista[0][2]);
  };

  // ── Bloque 4: pestañas ──
  var pestanas = todos('#pestanas button'), marcoParte = id('parte-marco'), fraseParte = id('parte-frase');
  var verParte = function (clave) {
    var b = pestanas.filter(function (x) { return x.getAttribute('data-parte') === clave; })[0];
    if (!b || !PARTES[clave]) return;
    marcar(pestanas, b);
    cambiar(marcoParte, PARTES[clave][1], fraseParte, PARTES[clave][0]);
  };
  pestanas.forEach(function (b) { b.addEventListener('click', function () { verParte(b.getAttribute('data-parte')); }); });
  conFlechas(pestanas);

  // ── El selector Consola / Guía ──
  var opciones = todos('#selector button'), marca = document.querySelector('.selector-marca');
  var moverMarca = function () { var b = opciones.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0]; if (b && marca) { marca.style.width = b.offsetWidth + 'px'; marca.style.transform = 'translateX(' + b.offsetLeft + 'px)'; } };
  var elegir = function (producto, deLaPersona) {
    raiz.setAttribute('data-producto', producto);
    opciones.forEach(function (b) { var es = b.getAttribute('data-producto') === producto; b.setAttribute('aria-selected', es ? 'true' : 'false'); b.tabIndex = es ? 0 : -1; });
    moverMarca();
    pintarAcciones(producto);
    // El ecosistema abre en lo que más usa cada producto.
    if (deLaPersona) verParte(producto === 'guia' ? 'eventos' : 'perfil');
  };
  opciones.forEach(function (b) { b.addEventListener('click', function () { elegir(b.getAttribute('data-producto'), true); }); });
  conFlechas(opciones);
  var inicial = 'consola';
  try { var q = new URLSearchParams(location.search).get('producto'); if (q === 'guia' || q === 'consola') inicial = q; } catch (e) {}
  elegir(inicial, false);
  window.addEventListener('resize', moverMarca);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moverMarca);

  // El vidrio del selector, con refracción: su borde dobla lo que pasa por detrás. Solo lo
  // dibujan Chrome y Edge; en los demás queda el esmerilado del CSS. (Ver ~/dev/vidrio-refraccion.)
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
      var R = h / 2, B = Math.min(18, h / 2), c = document.createElement('canvas'); c.width = w; c.height = h;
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
      mueve.setAttribute('scale', (34 / Math.sqrt((w * w + h * h) / 2)).toFixed(4));
      mapa.setAttribute('href', c.toDataURL());
    };
    medir();
    caja.style.backdropFilter = 'url(#lente-selector) blur(5px) saturate(170%) brightness(.72)';
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(caja);
  })();

  // ── Entradas ──
  var escena = id('escena');
  if (quieto || !('IntersectionObserver' in window)) { if (escena) escena.classList.add('vista'); return; }
  var piezas = todos('.escenario, .escena, .titulo, .acciones, .frase, .marco, .plan, .cierre-acciones');
  piezas.forEach(function (el) { el.classList.add('entra'); });
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  piezas.forEach(function (el) { ojo.observe(el); });
})();
