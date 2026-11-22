/* La Curaduría · landing de La Consola: tema, menú, demo del software, cinta del catálogo,
   carrusel de ENLACE, aparición al bajar y barra de compra.
   Sin dependencias y sin escuchar el scroll: todo lo que depende de la posición usa
   IntersectionObserver. Si este archivo no carga, la página se lee completa igual. */
(function () {
  var raiz = document.documentElement;
  var id = function (n) { return document.getElementById(n); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conOjo = 'IntersectionObserver' in window;

  // 1. Tema claro (el de entrada) / oscuro. Se guarda en este navegador con la misma llave de lacuraduria.net.
  var botonTema = id('tema');
  if (botonTema) {
    botonTema.addEventListener('click', function () {
      var claro = raiz.getAttribute('data-tema') !== 'claro';
      raiz.setAttribute('data-tema', claro ? 'claro' : 'oscuro');
      try { localStorage.setItem('lc-tema', claro ? 'claro' : 'oscuro'); } catch (e) {}
    });
  }

  // 2. Menú en pantallas medianas.
  var barra = id('barra');
  var botonMenu = id('menu-boton');
  if (barra && botonMenu) {
    var cerrarMenu = function () {
      barra.classList.remove('abierta');
      botonMenu.setAttribute('aria-expanded', 'false');
      botonMenu.textContent = '≡';
    };
    botonMenu.addEventListener('click', function () {
      if (barra.classList.contains('abierta')) return cerrarMenu();
      barra.classList.add('abierta');
      botonMenu.setAttribute('aria-expanded', 'true');
      botonMenu.textContent = '×';
    });
    barra.querySelectorAll('.barra-nav a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrarMenu(); });
  }

  // 3. Demo del software. Cinco pasos; cada uno muestra una vista de la ventana y tiene su guion:
  //    una lista de momentos (milisegundos desde que empieza el paso) en los que algo cambia.
  //    Un solo reloj mueve todo: avanza solo mientras la ventana está a la vista, llena la línea
  //    del paso y dispara los momentos. Tocar un paso o el menú de la ventana salta a esa vista.
  var app = id('app');
  var recorrido = id('recorrido');
  if (app && recorrido) {
    var vistas = app.querySelectorAll('.vista');
    var botones = recorrido.querySelectorAll('.paso-demo');
    var lineas = recorrido.querySelectorAll('.paso-linea i');
    var menus = app.querySelectorAll('.app-nav[data-pasos]');
    var nombre = id('d-nombre'), lanzar = id('d-lanzar'), tarea = id('d-tarea');
    var fichaA = id('d-ficha-a'), fichaB = id('d-ficha-b'), cuentaA = id('d-cuenta-a'), cuentaB = id('d-cuenta-b');
    var estado = id('d-estado'), previa = id('d-previa'), copiar = id('d-copiar');
    var acciones = app.querySelectorAll('[data-accion]');
    var textoNombre = nombre.textContent;
    var alInstante = false;   // sin movimiento: cada vista se muestra ya en su estado final

    var miles = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    // Las cifras de una vista suben desde cero hasta su valor.
    var contar = function (vista) {
      vista.querySelectorAll('[data-hasta]').forEach(function (el) {
        var hasta = Number(el.getAttribute('data-hasta')), inicio = null;
        if (alInstante) { el.textContent = miles(hasta); return; }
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

    var pasos = [
      { // Crear la campaña: se escribe el nombre, suben los objetivos, se incluyen las acciones y se lanza.
        dura: 7000,
        preparar: function () {
          nombre.textContent = '';
          acciones.forEach(function (a) { a.classList.remove('encendida'); });
          lanzar.classList.remove('presionado');
          vistas[0].querySelectorAll('[data-hasta]').forEach(function (b) { b.textContent = '0'; });
        },
        guion: function () {
          var g = [];
          textoNombre.split('').forEach(function (_, k) {
            g.push([450 + k * 40, function () { nombre.textContent = textoNombre.slice(0, k + 1); }]);
          });
          g.push([2100, function () { contar(vistas[0]); }]);
          acciones.forEach(function (a, k) {
            g.push([3500 + k * 480, function () { a.classList.add('encendida'); }]);
          });
          g.push([5900, function () { lanzar.classList.add('presionado'); }]);
          g.push([6200, function () { lanzar.classList.remove('presionado'); }]);
          return g;
        }
      },
      { // El avance: suben las cifras y se marca una tarea.
        dura: 5600,
        preparar: function () { tarea.classList.remove('hecha'); },
        guion: function () {
          return [
            [150, function () { contar(vistas[1]); }],
            [2700, function () { tarea.classList.add('hecha'); }]
          ];
        }
      },
      { // Contactos: una ficha pasa de «En conversación» a «Confirmado».
        dura: 5600,
        preparar: function () {
          fichaA.hidden = false; fichaA.classList.remove('sale');
          fichaB.hidden = true; fichaB.classList.remove('llega');
          cuentaA.textContent = '2'; cuentaB.textContent = '1';
        },
        guion: function () {
          return [
            [2100, function () { fichaA.classList.add('sale'); }],
            [2450, function () {
              fichaA.hidden = true; fichaB.hidden = false; fichaB.classList.add('llega');
              cuentaA.textContent = '1'; cuentaB.textContent = '2';
            }]
          ];
        }
      },
      { // Contenidos: el borrador se publica y aparece como saldrá en el catálogo.
        dura: 5600,
        preparar: function () {
          estado.textContent = 'Borrador'; estado.className = 'estado';
          previa.classList.remove('lista-ya');
        },
        guion: function () {
          return [[1900, function () {
            estado.textContent = 'Publicado'; estado.className = 'estado estado-ya';
            previa.classList.add('lista-ya');
          }]];
        }
      },
      { // Press kit: se copia el enlace.
        dura: 5600,
        preparar: function () {
          copiar.classList.remove('copiado', 'presionado');
          copiar.lastElementChild.textContent = 'Copiar enlace';
        },
        guion: function () {
          return [
            [2200, function () { copiar.classList.add('presionado'); }],
            [2450, function () {
              copiar.classList.remove('presionado'); copiar.classList.add('copiado');
              copiar.lastElementChild.textContent = 'Enlace copiado';
            }]
          ];
        }
      }
    ];

    var actual = 0, transcurrido = 0, guion = [], siguiente = 0, ultimo = null, andando = false;

    var mostrar = function (n) {
      actual = n; transcurrido = 0; siguiente = 0;
      pasos[n].preparar();
      guion = pasos[n].guion();
      vistas.forEach(function (v, k) { v.classList.toggle('activa', k === n); });
      botones.forEach(function (b, k) {
        b.classList.toggle('activo', k === n);
        b.classList.toggle('visto', k < n);
        b.setAttribute('aria-current', k === n ? 'step' : 'false');
        lineas[k].style.transform = '';
      });
      menus.forEach(function (m) {
        m.classList.toggle('activo', m.getAttribute('data-pasos').split(' ').indexOf(String(n)) > -1);
      });
      if (alInstante) { guion.forEach(function (m) { m[1](); }); siguiente = guion.length; }
      // En pantallas angostas los pasos van en una fila que se desliza: el paso en curso queda a la vista.
      if (recorrido.scrollWidth > recorrido.clientWidth + 4) {
        var li = botones[n].parentNode;
        var izquierda = li.getBoundingClientRect().left - recorrido.getBoundingClientRect().left + recorrido.scrollLeft;
        recorrido.scrollTo({ left: izquierda - parseFloat(getComputedStyle(recorrido).paddingLeft || 0), behavior: quieto ? 'auto' : 'smooth' });
      }
    };

    var cuadro = function (t) {
      if (!andando) return;
      if (ultimo === null) ultimo = t;
      transcurrido += Math.min(t - ultimo, 100);
      ultimo = t;
      while (siguiente < guion.length && guion[siguiente][0] <= transcurrido) { guion[siguiente][1](); siguiente++; }
      lineas[actual].style.transform = 'scaleX(' + Math.min(transcurrido / pasos[actual].dura, 1) + ')';
      if (transcurrido >= pasos[actual].dura) mostrar((actual + 1) % pasos.length);
      requestAnimationFrame(cuadro);
    };
    var arrancar = function () { if (andando || quieto) return; andando = true; ultimo = null; requestAnimationFrame(cuadro); };
    var parar = function () { andando = false; };

    var saltar = function (n) {
      mostrar(n);
      if (window.lcEvento) window.lcEvento('demo_paso', { paso: n + 1 });
    };
    botones.forEach(function (b) {
      b.addEventListener('click', function () { saltar(Number(b.getAttribute('data-paso'))); });
    });
    app.querySelectorAll('[data-ir]').forEach(function (b) {
      b.addEventListener('click', function () { saltar(Number(b.getAttribute('data-ir'))); });
    });

    if (quieto || !conOjo) {
      alInstante = true;
      mostrar(1);
    } else {
      mostrar(0);
      new IntersectionObserver(function (entradas) {
        if (entradas[0].isIntersecting) arrancar(); else parar();
      }, { threshold: 0.4 }).observe(app);
    }
  }

  // 4. El párrafo del catálogo: cada palabra va en su propia etiqueta para que el CSS la entinte
  //    a medida que el párrafo cruza la pantalla. Solo donde el navegador lo permite.
  var manifiesto = id('manifiesto');
  if (manifiesto && !quieto && window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) {
    var palabras = manifiesto.textContent.trim().split(/\s+/);
    manifiesto.textContent = '';
    palabras.forEach(function (p, k) {
      var s = document.createElement('span');
      s.className = 'palabra';
      s.style.setProperty('--n', k);
      s.textContent = p;
      manifiesto.appendChild(s);
      if (k < palabras.length - 1) manifiesto.appendChild(document.createTextNode(' '));
    });
  }

  // 5. Cinta del catálogo: las tarjetas se repiten una vez para que la vuelta no tenga corte.
  //    Sin movimiento permitido se queda quieta y se puede deslizar con el dedo.
  var cinta = id('cinta');
  if (cinta && !quieto) {
    var pista = cinta.querySelector('.cinta-pista');
    Array.prototype.slice.call(pista.children).forEach(function (t) {
      var copia = t.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      pista.appendChild(copia);
    });
    cinta.classList.add('corre');
  }

  // 6. Carrusel de ENLACE: las flechas avanzan una tarjeta y se apagan en los extremos.
  var carrusel = id('carrusel'), antes = id('enlace-antes'), despues = id('enlace-despues');
  if (carrusel && antes && despues) {
    var avance = function () { return carrusel.querySelector('.programa').getBoundingClientRect().width + 16; };
    var mover = function (sentido) { carrusel.scrollBy({ left: sentido * avance(), behavior: quieto ? 'auto' : 'smooth' }); };
    antes.addEventListener('click', function () { mover(-1); });
    despues.addEventListener('click', function () { mover(1); });
    if (conOjo) {
      var programas = carrusel.querySelectorAll('.programa');
      var extremos = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.target === programas[0]) antes.disabled = e.isIntersecting;
          if (e.target === programas[programas.length - 1]) despues.disabled = e.isIntersecting;
        });
      }, { root: carrusel, threshold: 0.95 });
      extremos.observe(programas[0]);
      extremos.observe(programas[programas.length - 1]);
    } else {
      antes.disabled = false;
    }
  }

  // 7. Aparición al bajar. Las piezas hermanas entran una tras otra.
  ['.enlace-cab .intro', '.programa', '.pago', '.probar', '.preguntas-lado', '.pregunta', '.cierre-titulo', '.cierre-botones', '#reconocimientos .t-l']
    .forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (p) { p.classList.add('aparece'); });
    });
  var piezas = document.querySelectorAll('.aparece');
  if (quieto || !conOjo) {
    piezas.forEach(function (p) { p.classList.add('visto'); });
  } else {
    piezas.forEach(function (p) {
      var hermanas = Array.prototype.filter.call(p.parentNode.children, function (h) { return h.classList.contains('aparece'); });
      p.style.setProperty('--orden', Math.min(hermanas.indexOf(p), 6));
    });
    var ojo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    piezas.forEach(function (p) { ojo.observe(p); });
  }

  // 8. Barra fija de compra: sale al pasar el hero; se aparta en el precio, en el cierre y en el pie,
  //    donde ya hay un botón de compra a la vista.
  var fija = id('preventa-fija');
  if (fija && conOjo) {
    var aLaVista = { hero: true };
    var vigilar = function (nombreZona, el) {
      if (!el) return;
      new IntersectionObserver(function (entradas) {
        aLaVista[nombreZona] = entradas[0].isIntersecting;
        var ver = !aLaVista.hero && !aLaVista.oferta && !aLaVista.cierre && !aLaVista.pie;
        fija.classList.toggle('visible', ver);
        // Sin esto, el foco del teclado entraría a un botón que no se ve.
        if (ver) fija.removeAttribute('inert'); else fija.setAttribute('inert', '');
      }).observe(el);
    };
    fija.setAttribute('inert', '');
    vigilar('hero', document.querySelector('.hero'));
    vigilar('oferta', document.querySelector('.oferta'));
    vigilar('cierre', document.querySelector('.cierre-botones'));
    vigilar('pie', id('pie'));
  }

  if (window.lcVista) window.lcVista('landing-consola');
})();
