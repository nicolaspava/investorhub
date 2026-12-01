/* La Consola · versión «pro» (consola-pro.html). Tres cosas:
   1. Los enlaces de compra y los precios salen de estilo/estudio-config.js.
   2. Las pestañas de perfiles cambian la tarjeta grande.
   3. Las secciones suben una sola vez al entrar en pantalla (una sola idea de movimiento). */
(function () {
  'use strict';
  var C = window.ESTUDIO || {};
  var todos = function (s, b) { return Array.prototype.slice.call((b || document).querySelectorAll(s)); };
  var id = function (n) { return document.getElementById(n); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var perfilActual = 'artistas';
  var enPesos = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  // ── 1. Enlaces y precios ──
  todos('[data-href]').forEach(function (a) { var v = C[a.getAttribute('data-href')]; if (v) a.setAttribute('href', v); });
  todos('.plan[data-plan]').forEach(function (plan) {
    var p = C.planes && C.planes[plan.getAttribute('data-plan')];
    if (!p) return;
    todos('[data-p]', plan).forEach(function (el) {
      var k = el.getAttribute('data-p');
      if (k === 'preventa' && p.preventa) el.textContent = enPesos(p.preventa);
      else if (k === 'regular' && p.regular) el.textContent = enPesos(p.regular);
      else if (k === 'cupos' && p.cupos) el.textContent = p.cupos;
      else if (k === 'url' && p.url) el.setAttribute('href', p.url);
    });
  });

  // ── 2. Perfiles ──
  // Título y frase de cada perfil (los de consola.html) y las tres cosas del mockup.
  var PERFILES = {
    artistas: { t: 'Gestiona proyectos con las herramientas necesarias.', b: 'Crea campañas con objetivos y lógralos usando herramientas de mercadeo, ventas y datos para crear comunidades sostenibles.', e: 'La Curaduría para artistas', c: ['Página', 'Prensa', 'Fechas'] },
    equipos: { t: 'Las campañas de todos tus artistas, en un solo panel.', b: 'Para managers, sellos y oficinas de prensa: un espacio de trabajo con tu equipo, donde cada proyecto tiene sus campañas, su plan y sus cifras.', e: 'La Curaduría para gestores/as', c: ['Proyectos', 'Equipo', 'Cifras'] },
    espacios: { t: 'Tu programación, donde la gente decide qué hacer.', b: 'Para espacios, promotores y festivales: tu cartelera en el catálogo y en el mapa de la ciudad, y campañas para llenar cada fecha.', e: 'La Curaduría para promotores/as', c: ['Cartelera', 'Mapa', 'Campañas'] },
    medios: { t: 'Historias de la escena, listas para contar.', b: 'Para medios y creadores de contenido: publica en La Curaduría con tu firma y encuentra la próxima historia en el catálogo de la escena.', e: 'La Curaduría para periodistas', c: ['Catálogo', 'Tu firma', 'Agenda'] },
    publico: { t: 'Filtramos el ruido.', b: 'Vive y gestiona la cultura en una plataforma especializada contra la economía de la atención. Filtra la información sobre arte y cultura en el internet para vivir y gestionar la cultura.', e: 'La guía para la audiencia', c: ['Cartelera', 'Radio', 'Revista'] }
  };
  // El problema y la solución de cada perfil: [problema, su frase, solución, su frase].
  var RUIDO = {"artistas": ["Publicas todos los días y sigues dependiendo del algoritmo.", "Las redes sociales son un canal más, no el centro.", "Cada lanzamiento, una campaña con objetivos y cifras.", "La Consola te da el panel, tu página y los recursos para dejar de depender del algoritmo."], "equipos": ["Cada proyecto, en un lugar distinto.", "Campañas, calendarios y cifras repartidos entre chats, hojas de cálculo y redes.", "Un solo panel para todos tus proyectos.", "Un espacio de trabajo con tu equipo, donde cada proyecto tiene sus campañas, su plan y sus cifras."], "espacios": ["Tu programación se pierde en el ruido.", "Publicas la fecha y el algoritmo decide quién la ve.", "Un solo lugar para tu programación.", "Tu cartelera en el catálogo y en el mapa de la ciudad, y campañas para llenar cada fecha."], "medios": ["La escena está regada en mil cuentas.", "Encontrar la próxima historia depende de lo que el algoritmo te muestre.", "Un catálogo para encontrar la historia.", "Publica en La Curaduría con tu firma y encuentra la próxima historia en el catálogo de la escena."], "publico": ["El algoritmo decide qué ves.", "La información sobre arte y cultura está regada en internet, entre publicidad y ruido.", "Una guía que filtra por ti.", "La cartelera, el mapa, la radio y la revista de la escena, en un solo lugar."]};
  var pestanas = todos('.pestana'), tarjeta = id('tarjeta-perfil');
  var elegir = function (clave, deLaPersona) {
    var p = PERFILES[clave];
    if (!p || !tarjeta) return;
    pestanas.forEach(function (b) { var es = b.getAttribute('data-perfil') === clave; b.setAttribute('aria-selected', es ? 'true' : 'false'); b.tabIndex = es ? 0 : -1; });
    var poner = function () {
      id('tp-titulo').textContent = p.t; id('tp-bajada').textContent = p.b;
      var en = id('tp-enlace'); en.textContent = p.e; en.setAttribute('href', '/consola?para=' + clave);
      [1, 2, 3].forEach(function (n) { var c = id('tp-chip-' + n); if (c) c.textContent = p.c[n - 1]; });
      id('tp-mock').setAttribute('data-captura', 'perfil-' + clave);
      tarjeta.setAttribute('data-perfil', clave);
      var r = RUIDO[clave];
      if (r && id('pr-titulo')) { id('pr-titulo').textContent = r[0]; id('pr-texto').textContent = r[1]; id('so-titulo').textContent = r[2]; id('so-texto').textContent = r[3]; }
      perfilActual = clave;
    };
    if (!deLaPersona) { poner(); return; }
    // Al cambiar, la tarjeta se va un instante y vuelve con el contenido nuevo.
    tarjeta.classList.add('cambia');
    setTimeout(function () { poner(); tarjeta.classList.remove('cambia'); }, 180);
  };
  pestanas.forEach(function (b, k) {
    b.addEventListener('click', function () { elegir(b.getAttribute('data-perfil'), true); });
    b.addEventListener('keydown', function (ev) {
      var m = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!m) return;
      ev.preventDefault();
      var n = pestanas[(k + m + pestanas.length) % pestanas.length]; n.click(); n.focus();
    });
  });
  try { var para = new URLSearchParams(location.search).get('para'); if (PERFILES[para]) elegir(para, false); } catch (e) {}

  // ── 3. Entradas ──
  var piezas = todos('.titulo-centro, .pestanas, .tarjeta-perfil, .fila:not(.fila-ruido), .fila-ruido .fila-texto, .duo-tarjeta, .plan, .planes-nota, .cierre > *');
  atomo();
  if (quieto || !('IntersectionObserver' in window)) return;
  piezas.forEach(function (el) { el.classList.add('entra'); });
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  piezas.forEach(function (el) { ojo.observe(el); });

  // ── 4. El átomo: del ruido al enfoque ──
  // Un núcleo coral y cinco cosas que lo orbitan. Acompaña la lectura del problema a la
  // solución, cerca del centro de la pantalla. Por encima de la línea del filtro se ve sin
  // filtrar: borroso, con motas, órbitas rotas y nombres de ruido. Lo que ya cruzó la línea
  // queda enfocado: órbitas limpias, electrones cian y el nombre de lo que se ordena.
  // Cada perfil tiene sus cinco ruidos y sus cinco soluciones (RELLENO: los escribe Nicolás).
  function atomo() {
    var zona = id('ruido-zona'), prob = id('problema'), sol = id('solucion');
    if (!zona || !prob || !sol || !document.createElement('canvas').getContext) return;
    var COSAS = {
      publico: { ruido: ['publicidad', 'algoritmo', 'scroll infinito', 'eventos repetidos', 'notificaciones'], orden: ['cartelera', 'mapa', 'radio', 'revista', 'lo que sigues'] },
      artistas: { ruido: ['algoritmo', 'publicar a diario', 'mensajes sueltos', 'hojas de cálculo', 'fechas perdidas'], orden: ['tu página', 'campañas', 'prensa', 'fechas', 'comunidad'] },
      equipos: { ruido: ['chats', 'hojas de cálculo', 'correos', 'redes', 'cifras regadas'], orden: ['un panel', 'campañas', 'calendario', 'contactos', 'cifras'] },
      espacios: { ruido: ['algoritmo', 'flyers perdidos', 'pauta', 'grupos de chat', 'boletería suelta'], orden: ['cartelera', 'mapa', 'campañas', 'artistas', 'comunidad'] },
      medios: { ruido: ['mil cuentas', 'comunicados', 'algoritmo', 'enlaces rotos', 'rumores'], orden: ['catálogo', 'perfiles', 'agenda', 'tu firma', 'audiencia'] }
    };
    var COLOR = [[255, 195, 53], [117, 230, 249], [255, 124, 152], [0, 170, 116], [237, 237, 230]];
    var CORAL = [255, 106, 98], CIAN = [117, 230, 249], TINTA = [255, 255, 255], GRIS = [138, 138, 134];
    var rgba = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
    var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var liso = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var capa = document.createElement('canvas');
    capa.className = 'atomo-capa'; capa.setAttribute('aria-hidden', 'true');
    zona.appendChild(capa);
    var cx2 = capa.getContext('2d');
    var ANILLOS = [{ r: 0.42, inc: 1.12, giro: -0.35 }, { r: 0.68, inc: 1.2, giro: 0.5 }, { r: 0.92, inc: 1.05, giro: -0.1 }];
    var cosas = [0, 1, 1, 2, 2].map(function (an, i) { return { an: an, a0: i * 2.4 + 0.6, v: (0.34 - an * 0.08) * (i % 2 ? 1 : -1), f: 0.7 + i * 0.23, ph: i * 1.7 }; });
    var motas = [];
    for (var m = 0; m < 110; m++) motas.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 2.2, f: 0.5 + Math.random() * 1.5, ph: Math.random() * 6.28, coral: Math.random() < 0.15 });
    var Wc = 0, Hc = 0, dpr = 1, vivo = false, anda = false, visibles = 0;
    var esfera = function (x, y, r, c, enfoque) {
      if (enfoque < 0.98) { var g0 = cx2.createRadialGradient(x, y, 0, x, y, r * 2.4); g0.addColorStop(0, rgba(c, 0.5 * (1 - enfoque))); g0.addColorStop(1, rgba(c, 0)); cx2.fillStyle = g0; cx2.beginPath(); cx2.arc(x, y, r * 2.4, 0, 6.2832); cx2.fill(); }
      if (enfoque > 0.02) {
        var claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.7); }), oscuro = c.map(function (v) { return Math.round(v * 0.25); });
        var g = cx2.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
        g.addColorStop(0, rgba(claro, enfoque)); g.addColorStop(0.45, rgba(c, enfoque)); g.addColorStop(1, rgba(oscuro, enfoque));
        cx2.fillStyle = g; cx2.beginPath(); cx2.arc(x, y, r, 0, 6.2832); cx2.fill();
      }
    };
    var pintar = function (ms) {
      var rz = zona.getBoundingClientRect(), rp = prob.getBoundingClientRect(), rs = sol.getBoundingClientRect();
      var angosto = window.innerWidth <= 760;
      var w = angosto ? Math.min(rp.width - 24, 380) : Math.min(rp.width * 0.5 - 32, 600), h = angosto ? 330 : 520;
      if (w !== Wc || h !== Hc) { Wc = w; Hc = h; dpr = Math.min(window.devicePixelRatio || 1, 2); capa.width = Math.round(w * dpr); capa.height = Math.round(h * dpr); capa.style.width = w + 'px'; capa.style.height = h + 'px'; }
      // En pantallas anchas va en la columna derecha, a media altura de cada fila. En angostas,
      // al final del problema y al principio de la solución: cruza el filtro sin pisar texto.
      var yP = angosto ? rp.bottom - h * 0.5 - 8 : rp.top + rp.height / 2, yS = angosto ? rs.top + h * 0.5 + 12 : rs.top + rs.height / 2;
      var yA = quieto ? yS : Math.max(yP, Math.min(yS, window.innerHeight * 0.52));
      var izq = angosto ? rp.left + (rp.width - w) / 2 : rp.left + rp.width * 0.75 - w / 2;
      capa.style.transform = 'translate3d(' + (izq - rz.left) + 'px,' + (yA - h / 2 - rz.top) + 'px,0)';
      var filtro = rs.top - (yA - h / 2);
      var enf = function (y) { return quieto ? 1 : liso((y - filtro) / 70 + 0.5); };
      var t = quieto ? 3 : ms / 1000, cx = w / 2, cy = h / 2, U = Math.min(w, h) * 0.36, L = COSAS[perfilActual] || COSAS.artistas;
      cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx2.clearRect(0, 0, w, h);
      motas.forEach(function (mo) {
        var mx = (mo.x + 0.02 * Math.sin(t * mo.f + mo.ph)) * w, my = (mo.y + 0.02 * Math.cos(t * mo.f * 0.8 + mo.ph)) * h, a = (1 - enf(my)) * (0.35 + 0.45 * Math.abs(Math.sin(t * 2 * mo.f + mo.ph)));
        a *= cl(1.25 - Math.hypot(mx - cx, my - cy) / (U * 1.5));
        if (a < 0.02) return;
        cx2.fillStyle = rgba(mo.coral ? CORAL : TINTA, a); cx2.beginPath(); cx2.arc(mx, my, mo.r, 0, 6.2832); cx2.fill();
      });
      var enAnillo = function (an, ang, tiembla) {
        var A = ANILLOS[an], rr = A.r * U * (1 + tiembla * 0.16 * Math.sin(ang * 5 + t * 2.3 + an));
        var x0 = Math.cos(ang) * rr, y0 = Math.sin(ang) * rr * Math.cos(A.inc), cg = Math.cos(A.giro), sg = Math.sin(A.giro);
        return [cx + x0 * cg - y0 * sg + tiembla * 9 * Math.sin(ang * 9 + t * 3), cy + x0 * sg + y0 * cg + tiembla * 9 * Math.cos(ang * 7 - t * 2.6), Math.sin(ang)];
      };
      cx2.lineWidth = 1;
      ANILLOS.forEach(function (A, an) {
        var antes = null;
        for (var s = 0; s <= 90; s++) {
          var ang = s / 90 * 6.2832, base = enAnillo(an, ang, 0), e = enf(base[1]), pt = enAnillo(an, ang, 1 - e);
          if (antes) { cx2.strokeStyle = rgba(TINTA, 0.07 + 0.25 * e - (1 - e) * 0.03 * Math.sin(ang * 11 + t * 4)); cx2.beginPath(); cx2.moveTo(antes[0], antes[1]); cx2.lineTo(pt[0], pt[1]); cx2.stroke(); }
          antes = pt;
        }
      });
      var lista = cosas.map(function (co, i) {
        var ang = co.a0 + t * co.v, base = enAnillo(co.an, ang, 0), e = enf(base[1]);
        return { i: i, x: base[0] + (1 - e) * 26 * Math.sin(t * co.f * 2.1 + co.ph), y: base[1] + (1 - e) * 20 * Math.cos(t * co.f * 1.7 + co.ph * 2), z: base[2], e: e };
      });
      var eN = enf(cy);
      var dibujar = function (o) {
        var r = (9 + 3 * o.z) * (angosto ? 0.85 : 1);
        if (o.e > 0.05) { cx2.strokeStyle = rgba(TINTA, 0.22 * o.e * eN); cx2.lineWidth = 1; cx2.beginPath(); cx2.moveTo(cx, cy); cx2.lineTo(o.x, o.y); cx2.stroke(); }
        esfera(o.x, o.y, r, COLOR[o.i], o.e);
        if (o.e > 0.3) for (var k = 0; k < 2; k++) { var ae = t * (1.6 + k * 0.5) + o.i + k * 3.14; cx2.fillStyle = rgba(CIAN, o.e); cx2.beginPath(); cx2.arc(o.x + Math.cos(ae) * (r + 7), o.y + Math.sin(ae) * (r + 7) * 0.55, 1.7, 0, 6.2832); cx2.fill(); }
        var derecha = o.x >= cx, tam = angosto ? 10.5 : 12;
        cx2.font = '600 ' + tam + 'px "Geist Mono", ui-monospace, monospace';
        var anchoT = Math.max(cx2.measureText(L.ruido[o.i]).width, cx2.measureText(L.orden[o.i]).width) + r + 14;
        if (derecha && o.x + anchoT > w) derecha = false; else if (!derecha && o.x - anchoT < 0) derecha = true;
        var tx = o.x + (derecha ? r + 10 : -r - 10);
        cx2.textAlign = derecha ? 'left' : 'right'; cx2.textBaseline = 'middle';
        if (o.e < 0.95) { cx2.font = '500 ' + tam + 'px "Geist Mono", ui-monospace, monospace'; cx2.fillStyle = rgba(GRIS, (1 - o.e) * (0.55 + 0.35 * Math.sin(t * 5 + o.i))); cx2.fillText(L.ruido[o.i], tx + 2 * Math.sin(t * 9 + o.i), o.y + 2 * Math.cos(t * 7 + o.i)); }
        if (o.e > 0.05) { cx2.font = '600 ' + tam + 'px "Geist Mono", ui-monospace, monospace'; cx2.fillStyle = rgba(TINTA, o.e); cx2.fillText(L.orden[o.i], tx, o.y); }
      };
      lista.filter(function (o) { return o.z < 0; }).sort(function (a, b) { return a.z - b.z; }).forEach(dibujar);
      esfera(cx, cy, U * 0.17, CORAL, eN);
      lista.filter(function (o) { return o.z >= 0; }).sort(function (a, b) { return a.z - b.z; }).forEach(dibujar);
      if (anda && !quieto) requestAnimationFrame(pintar);
    };
    var arrancar = function () {
      if (quieto) { capa.classList.add('visible'); requestAnimationFrame(pintar); return; }
      if (anda || !vivo) return;
      anda = true; requestAnimationFrame(pintar);
    };
    if (quieto || !('IntersectionObserver' in window)) { vivo = true; capa.classList.add('visible'); arrancar(); window.addEventListener('resize', function () { requestAnimationFrame(pintar); }); return; }
    // Solo corre mientras se ve alguna de las dos filas.
    [prob, sol].forEach(function (s) {
      var ve = false;
      new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v === ve) return; ve = v; visibles += v ? 1 : -1; vivo = visibles > 0; capa.classList.toggle('visible', vivo); if (vivo) arrancar(); else anda = false; }, { threshold: 0.01 }).observe(s);
    });
  }
})();
