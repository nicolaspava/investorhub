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

  // 3. Póster del hero: recorre los cuatro pasos de «Crear campaña» escribiendo una respuesta de ejemplo
  //    en cada uno. Ocupa el lugar del video tipográfico; cuando llegue el video, este bloque se quita.
  var frase = document.getElementById('pantalla-frase');
  var pregunta = document.getElementById('pantalla-pregunta');
  var cuenta = document.getElementById('pantalla-cuenta');
  var pasos = document.querySelectorAll('#pantalla-pasos li');
  if (frase && pregunta && pasos.length === 4 && !quieto) {
    var escenas = [
      { pregunta: '¿Qué proyecto vas a mover?', frase: 'Mi banda, mi sala, mi festival' },
      { pregunta: '¿Qué vas a contar?', frase: 'Lanzo mi EP el 12 de marzo' },
      { pregunta: '¿Qué quieres lograr?', frase: 'Salir en medios y llenar el lanzamiento' },
      { pregunta: '¿Para cuándo?', frase: 'Diez medios antes del 1 de marzo' }
    ];
    var n = 1, i = frase.textContent.length, borrando = true;
    var mostrarPaso = function () {
      pregunta.textContent = escenas[n].pregunta;
      if (cuenta) cuenta.textContent = '0' + (n + 1) + ' / 04';
      pasos.forEach(function (p, k) { p.className = k < n ? 'hecho' : (k === n ? 'activo' : ''); });
    };
    var paso = function () {
      if (borrando) {
        i--;
        frase.textContent = frase.textContent.slice(0, Math.max(i, 0));
        if (i <= 0) { borrando = false; n = (n + 1) % escenas.length; mostrarPaso(); }
        return setTimeout(paso, 18);
      }
      i++;
      frase.textContent = escenas[n].frase.slice(0, i);
      if (i >= escenas[n].frase.length) { borrando = true; return setTimeout(paso, 2400); }
      setTimeout(paso, 46);
    };
    setTimeout(paso, 2400);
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
