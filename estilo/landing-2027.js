/* La Curaduría · landing 2027 (14 dic 2026): pestañas de productos y entrada suave al bajar. */
(function () {
  'use strict';
  // Pestañas La Consola · La Guía · ENLACE (con flechas del teclado).
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.pestanas [role="tab"]'));
  function elegir(t, foco) {
    tabs.forEach(function (o) {
      var si = o === t;
      o.setAttribute('aria-selected', si ? 'true' : 'false');
      o.tabIndex = si ? 0 : -1;
      document.getElementById(o.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { elegir(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      elegir(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  // Entrada suave de cada bloque al aparecer.
  if (!('IntersectionObserver' in window)) return;
  var piezas = document.querySelectorAll('.seccion > .ceja, .seccion > .titulo, .l27-dos, .pilares li, .pestanas, .paneles, .dif-texto, .dif-foto, .quiero, .preventa, .plan, .plan-basico, .proposito-lema, .cierre-panel');
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  Array.prototype.forEach.call(piezas, function (el) { el.classList.add('l27-entra'); ojo.observe(el); });
})();
