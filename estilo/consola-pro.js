/* La Consola · versión «pro» (consola-pro.html). Tres cosas:
   1. Los enlaces de compra y los precios salen de estilo/estudio-config.js.
   2. Las pestañas de perfiles cambian la tarjeta grande.
   3. Las secciones suben una sola vez al entrar en pantalla (una sola idea de movimiento). */
(function () {
  'use strict';
  var C = window.ESTUDIO || {};
  var todos = function (s, b) { return Array.prototype.slice.call((b || document).querySelectorAll(s)); };
  var id = function (n) { return document.getElementById(n); };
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
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var piezas = todos('.titulo-centro, .pestanas, .tarjeta-perfil, .fila, .duo-tarjeta, .plan, .planes-nota, .cierre > *');
  if (quieto || !('IntersectionObserver' in window)) return;
  piezas.forEach(function (el) { el.classList.add('entra'); });
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  piezas.forEach(function (el) { ojo.observe(el); });
})();
