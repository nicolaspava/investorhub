/* La Curaduría · landing de La Consola: tema, menú, póster del hero, aparición al bajar y barra de compra.
   Sin dependencias. Si este archivo no carga, la página se lee completa igual. */
(function () {
  var raiz = document.documentElement;

  // 1. Tema claro (el de entrada) / oscuro. Se guarda en este navegador con la misma llave de lacuraduria.net.
  var botonTema = document.getElementById('tema');
  if (botonTema) {
    botonTema.addEventListener('click', function () {
      var claro = raiz.getAttribute('data-tema') !== 'claro';
      raiz.setAttribute('data-tema', claro ? 'claro' : 'oscuro');
      try { localStorage.setItem('lc-tema', claro ? 'claro' : 'oscuro'); } catch (e) {}
    });
  }

  // 2. Menú en pantallas angostas.
  var barra = document.getElementById('barra');
  var botonMenu = document.getElementById('menu-boton');
  var cerrarMenu = function () {
    barra.classList.remove('abierta');
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.textContent = '≡';
  };
  if (barra && botonMenu) {
    botonMenu.addEventListener('click', function () {
      var abrir = !barra.classList.contains('abierta');
      if (!abrir) return cerrarMenu();
      barra.classList.add('abierta');
      botonMenu.setAttribute('aria-expanded', 'true');
      botonMenu.textContent = '×';
    });
    barra.querySelectorAll('.barra-nav a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrarMenu(); });
  }

  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 3. Demo del hero: el flujo de una campaña en cuatro escenas, con datos de ejemplo.
  //    Nombre (se escribe) → objetivos (las cifras suben) → acciones (se incluyen una a una y se
  //    presiona «Lanzar campaña») → gestión (el panel con el avance). Después vuelve a empezar.
  //    Sin movimiento permitido se queda en la última escena, quieta.
  var demo = document.getElementById('hero-video');
  if (demo) {
    var escenas = demo.querySelectorAll('.demo-escena');
    var pasos = demo.querySelectorAll('#demo-pasos li');
    var cuenta = document.getElementById('demo-cuenta');
    var nombre = document.getElementById('demo-nombre');
    var campos = demo.querySelectorAll('.demo-campo');
    var acciones = demo.querySelectorAll('.demo-accion[data-si]');
    var lanzar = document.getElementById('demo-lanzar');
    var textoNombre = nombre ? nombre.textContent : '';
    var miles = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

    var ir = function (n) {
      escenas.forEach(function (e, k) { e.classList.toggle('activa', k === n); });
      pasos.forEach(function (p, k) { p.className = k < n ? 'hecho' : (k === n ? 'activo' : ''); });
      if (cuenta) cuenta.textContent = (n + 1) + ' / ' + escenas.length;
    };
    // Las cifras de una escena suben desde cero hasta su valor.
    var contar = function (escena) {
      escena.querySelectorAll('[data-hasta]').forEach(function (el) {
        var hasta = Number(el.getAttribute('data-hasta')), inicio = null;
        var cuadro = function (t) {
          if (inicio === null) inicio = t;
          var p = Math.min((t - inicio) / 1100, 1);
          el.textContent = miles(hasta * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(cuadro);
        };
        el.textContent = '0';
        requestAnimationFrame(cuadro);
      });
    };

    if (quieto || escenas.length !== 4 || !nombre || !lanzar) {
      ir(escenas.length - 1);
      campos.forEach(function (c) { c.classList.add('visto'); });
    } else {
      var ciclo = function () {
        var t = 0;
        var luego = function (ms, fn) { t += ms; setTimeout(fn, t); };

        // Escena 1 · nombre de la campaña
        luego(0, function () {
          nombre.textContent = '';
          campos.forEach(function (c) { c.classList.remove('visto'); });
          acciones.forEach(function (a) { a.classList.remove('activo'); a.textContent = a.getAttribute('data-no'); });
          ir(0);
        });
        luego(350, function () {});
        textoNombre.split('').forEach(function (_, k) {
          luego(42, function () { nombre.textContent = textoNombre.slice(0, k + 1); });
        });
        campos.forEach(function (c) { luego(320, function () { c.classList.add('visto'); }); });

        // Escena 2 · objetivos
        luego(1500, function () { ir(1); contar(escenas[1]); });

        // Escena 3 · acciones incluidas y «Lanzar campaña»
        luego(3000, function () { ir(2); });
        acciones.forEach(function (a) {
          luego(520, function () { a.classList.add('activo'); a.textContent = a.getAttribute('data-si'); });
        });
        luego(800, function () { lanzar.classList.add('presionado'); });
        luego(240, function () { lanzar.classList.remove('presionado'); });

        // Escena 4 · gestión
        luego(450, function () { ir(3); contar(escenas[3]); });

        luego(5600, ciclo);
      };
      ciclo();
    }
  }

  // 4. Aparición al bajar.
  var piezas = document.querySelectorAll('.aparece');
  if (quieto || !('IntersectionObserver' in window)) {
    piezas.forEach(function (p) { p.classList.add('visto'); });
  } else {
    var ojo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    piezas.forEach(function (p) { ojo.observe(p); });
  }

  // 5. Barra fija de compra: sale al pasar el hero; se aparta en el precio, en el cierre y en el pie,
  //    donde ya hay un botón de compra a la vista.
  var fija = document.getElementById('preventa-fija');
  if (fija && 'IntersectionObserver' in window) {
    var aLaVista = { hero: true };
    var vigilar = function (nombre, el) {
      if (!el) return;
      new IntersectionObserver(function (entradas) {
        aLaVista[nombre] = entradas[0].isIntersecting;
        var mostrar = !aLaVista.hero && !aLaVista.planes && !aLaVista.cierre && !aLaVista.pie;
        fija.classList.toggle('visible', mostrar);
        // Sin esto, el foco del teclado entraría a un botón que no se ve.
        if (mostrar) fija.removeAttribute('inert'); else fija.setAttribute('inert', '');
      }).observe(el);
    };
    fija.setAttribute('inert', '');
    vigilar('hero', document.querySelector('.hero'));
    vigilar('planes', document.querySelector('.planes'));
    vigilar('cierre', document.querySelector('.cierre-botones'));
    vigilar('pie', document.getElementById('pie'));
  }

  if (window.lcVista) window.lcVista('landing-consola');
})();
