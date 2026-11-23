/* La Curaduría · landing de El Estudio: tema, menú, variables comerciales, demo del panel,
   formulario de la campaña, cinta del catálogo, carrusel de ENLACE, aparición al bajar y
   barra de la acción principal.
   Sin dependencias y sin escuchar el scroll: todo lo que depende de la posición usa
   IntersectionObserver. Si este archivo no carga, la página se lee completa igual. */
(function () {
  var raiz = document.documentElement;
  var C = window.ESTUDIO || {};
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

  // 3. Variables comerciales: cada [data-var] toma su valor de estudio-config.js.
  //    Lo que no está definido se muestra como «Por definir», a la vista.
  var faltan = false;
  document.querySelectorAll('[data-var]').forEach(function (el) {
    var v = el.getAttribute('data-var').split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
    if (v === null || v === undefined || v === '') { el.textContent = 'Por definir'; el.classList.add('por-definir'); faltan = true; }
    else el.textContent = String(v);
  });
  document.querySelectorAll('[data-href]').forEach(function (el) {
    var v = C[el.getAttribute('data-href')];
    if (v) el.setAttribute('href', v);
  });
  if (faltan && id('definir-nota')) id('definir-nota').hidden = false;

  // 3b. Video tipográfico del hero: cuatro escenas que explican qué hace El Estudio.
  //     Cada escena dura lo mismo; un reloj las pasa mientras el video está a la vista y llena
  //     la línea del paso en curso. La entrada de cada palabra y de cada detalle la hace el CSS
  //     cuando la escena queda activa. Tocar un paso salta a esa escena y el video sigue desde ahí.
  var video = id('video');
  if (video) {
    var escenasV = Array.prototype.slice.call(video.querySelectorAll('.video-escena'));
    var pasosV = Array.prototype.slice.call(video.querySelectorAll('#video-pasos button'));
    var lineasV = pasosV.map(function (b) { return b.querySelector('.paso-linea i'); });
    var cuentaV = id('video-cuenta');
    var DURA_V = 7600, actualV = 0, tiempoV = 0, ultimoV = null, andandoV = false, relojCifra = null;

    // Cada frase se parte en palabras para que entren una por una.
    escenasV.forEach(function (e) {
      var frase = e.querySelector('.video-frase');
      var palabras = frase.textContent.trim().split(/\s+/);
      frase.textContent = '';
      palabras.forEach(function (p, k) {
        var s = document.createElement('span');
        s.className = 'pal';
        s.style.setProperty('--k', k);
        s.textContent = p;
        frase.appendChild(s);
        if (k < palabras.length - 1) frase.appendChild(document.createTextNode(' '));
      });
    });

    var subirCifra = function (el) {
      var hasta = Number(el.getAttribute('data-hasta')), inicio = null;
      var paso = function (t) {
        if (inicio === null) inicio = t;
        var p = Math.min((t - inicio) / 1400, 1);
        el.textContent = String(Math.round(hasta * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };

    var mostrarV = function (n) {
      actualV = n; tiempoV = 0;
      escenasV.forEach(function (e, k) { e.classList.toggle('activa', k === n); });
      pasosV.forEach(function (b, k) {
        b.classList.toggle('activo', k === n);
        b.classList.toggle('visto', k < n);
        b.setAttribute('aria-current', k === n ? 'step' : 'false');
        lineasV[k].style.transform = quieto && k === n ? 'scaleX(1)' : '';
      });
      if (cuentaV) cuentaV.textContent = (n + 1) + ' / ' + escenasV.length;
      clearTimeout(relojCifra);
      var cifra = escenasV[n].querySelector('[data-hasta]');
      if (cifra && !quieto) { cifra.textContent = '0'; relojCifra = setTimeout(function () { subirCifra(cifra); }, 2100); }
    };
    var cuadroV = function (t) {
      if (!andandoV) return;
      if (ultimoV === null) ultimoV = t;
      tiempoV += Math.min(t - ultimoV, 100);
      ultimoV = t;
      lineasV[actualV].style.transform = 'scaleX(' + Math.min(tiempoV / DURA_V, 1) + ')';
      if (tiempoV >= DURA_V) mostrarV((actualV + 1) % escenasV.length);
      requestAnimationFrame(cuadroV);
    };
    pasosV.forEach(function (b, k) { b.addEventListener('click', function () { mostrarV(k); }); });

    mostrarV(0);
    if (!quieto && conOjo) {
      new IntersectionObserver(function (entradas) {
        var ver = entradas[0].isIntersecting;
        if (ver && !andandoV) { andandoV = true; ultimoV = null; requestAnimationFrame(cuadroV); }
        if (!ver) andandoV = false;
      }, { threshold: 0.35 }).observe(video);
    }
  }

  // 4. Demo: el panel de verdad con una campaña de ejemplo. Mientras nadie lo toca y está a la
  //    vista, pasa solo por las seis pestañas; la línea de cada paso muestra cuánto falta.
  //    Al primer toque (en la ventana o en un paso) deja de moverse solo y queda en manos de la persona.
  var raizDemo = id('demo-panel'), recorrido = id('recorrido'), app = id('app');
  if (raizDemo && recorrido && window.EstudioPanel) {
    var botones = Array.prototype.slice.call(recorrido.querySelectorAll('.paso-demo'));
    var lineas = botones.map(function (b) { return b.querySelector('.paso-linea i'); });
    var orden = botones.map(function (b) { return b.getAttribute('data-pestana'); });
    var principal = app.querySelector('.app-principal');
    var DURA = 5200, actual = 0, transcurrido = 0, ultimo = null, andando = false, tocado = false;

    var marcar = function (pestana) {
      actual = Math.max(orden.indexOf(pestana), 0);
      transcurrido = 0;
      botones.forEach(function (b, k) {
        b.classList.toggle('activo', k === actual);
        b.classList.toggle('visto', !tocado && k < actual);
        b.setAttribute('aria-current', k === actual ? 'step' : 'false');
        lineas[k].style.transform = tocado && k === actual ? 'scaleX(1)' : '';
      });
      if (principal) principal.scrollTop = 0;
      // En pantallas angostas los pasos van en una fila que se desliza: el paso en curso queda a la vista.
      if (recorrido.scrollWidth > recorrido.clientWidth + 4) {
        var li = botones[actual].parentNode;
        var izquierda = li.getBoundingClientRect().left - recorrido.getBoundingClientRect().left + recorrido.scrollLeft;
        recorrido.scrollTo({ left: izquierda - parseFloat(getComputedStyle(recorrido).paddingLeft || 0), behavior: quieto ? 'auto' : 'smooth' });
      }
    };

    raizDemo.textContent = '';
    var panel = window.EstudioPanel(raizDemo, { ejemplo: true, alIr: marcar });
    marcar('resumen');

    var soltar = function () { if (tocado) return; tocado = true; andando = false; marcar(orden[actual]); };
    app.addEventListener('pointerdown', soltar);
    app.addEventListener('keydown', soltar);
    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        soltar();
        panel.ir(b.getAttribute('data-pestana'));
        if (window.lcEvento) window.lcEvento('demo_paso', { paso: b.getAttribute('data-pestana') });
      });
    });

    var cuadro = function (t) {
      if (!andando || tocado) return;
      if (ultimo === null) ultimo = t;
      transcurrido += Math.min(t - ultimo, 100);
      ultimo = t;
      lineas[actual].style.transform = 'scaleX(' + Math.min(transcurrido / DURA, 1) + ')';
      if (transcurrido >= DURA) panel.ir(orden[(actual + 1) % orden.length]);
      requestAnimationFrame(cuadro);
    };
    if (!quieto && conOjo) {
      new IntersectionObserver(function (entradas) {
        var ver = entradas[0].isIntersecting && !tocado;
        if (ver && !andando) { andando = true; ultimo = null; requestAnimationFrame(cuadro); }
        if (!ver) andando = false;
      }, { threshold: 0.4 }).observe(app);
    }
  }

  // 5. Formulario «Crea tu primera campaña»: valida, guarda el borrador en este navegador y sigue
  //    en /estudio, donde se pide la cuenta. El borrador se conserva durante el registro.
  var form = id('campana-form');
  if (form) {
    var conCuentas = !!(C.supabaseUrl && C.supabaseAnon);
    if (!conCuentas && id('campana-nota')) {
      id('campana-nota').textContent = 'Demo: las cuentas todavía no están conectadas. Por ahora tu campaña se guarda solo en este navegador, no en una cuenta real.';
    }
    var revisar = function (campo) {
      var el = form.elements[campo], error = id('f-' + campo + '-error');
      var mal = !String(el.value).trim();
      el.setAttribute('aria-invalid', mal ? 'true' : 'false');
      if (error) error.hidden = !mal;
      return !mal;
    };
    ['nombre', 'proyecto'].forEach(function (campo) {
      form.elements[campo].addEventListener('input', function () {
        if (form.elements[campo].getAttribute('aria-invalid') === 'true') revisar(campo);
      });
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var bien = ['nombre', 'proyecto'].map(revisar);
      if (!bien[0]) return form.elements.nombre.focus();
      if (!bien[1]) return form.elements.proyecto.focus();
      var marcado = form.querySelector('[name="novedad"]:checked');
      var borrador = {
        nombre: String(form.elements.nombre.value).trim().slice(0, 120),
        proyecto: String(form.elements.proyecto.value).trim().slice(0, 80),
        novedad: marcado ? marcado.value : 'Otra novedad',
        logros: Array.prototype.map.call(form.querySelectorAll('[name="logros"]:checked'), function (c) { return c.value; }),
        meta: String(form.elements.meta.value).trim().slice(0, 60),
        fecha: form.elements.fecha.value
      };
      try { localStorage.setItem('estudio:borrador', JSON.stringify(borrador)); } catch (e) {}
      if (window.lcEvento) window.lcEvento('campana_creada', { novedad: borrador.novedad, logros: borrador.logros.length });
      location.href = form.getAttribute('action');
    });
  }

  // 6. El párrafo grande: cada palabra va en su propia etiqueta para que el CSS la entinte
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

  // 7. Cinta del catálogo: las tarjetas se repiten una vez para que la vuelta no tenga corte.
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

  // 8. Carrusel de ENLACE: las flechas avanzan una tarjeta y se apagan en los extremos.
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

  // 9. Aparición al bajar. Las piezas hermanas entran una tras otra.
  ['.escenario-titulo', '.crear-lado', '.campana-form', '.enlace-cab .intro', '.programa', '.enlace-pie', '.estados-lista li',
   '#suscripcion .intro', '.plan-demo', '.pago', '#nosotros .intro', '.reconocimientos li', '.medio .t-l', '.medio-texto',
   '.preguntas-lado', '.pregunta', '.cierre-titulo', '.cierre-botones']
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

  // 10. Barra fija con la acción principal: sale al pasar el hero; se aparta en el formulario,
  //     en el cierre y en el pie, donde ya hay un botón igual a la vista.
  var fija = id('preventa-fija');
  if (fija && conOjo) {
    var aLaVista = { hero: true };
    var vigilar = function (zona, el) {
      if (!el) return;
      new IntersectionObserver(function (entradas) {
        aLaVista[zona] = entradas[0].isIntersecting;
        var ver = !aLaVista.hero && !aLaVista.form && !aLaVista.cierre && !aLaVista.pie;
        fija.classList.toggle('visible', ver);
        // Sin esto, el foco del teclado entraría a un botón que no se ve.
        if (ver) fija.removeAttribute('inert'); else fija.setAttribute('inert', '');
      }).observe(el);
    };
    fija.setAttribute('inert', '');
    vigilar('hero', document.querySelector('.hero'));
    vigilar('form', form);
    vigilar('cierre', document.querySelector('.cierre-botones'));
    vigilar('pie', id('pie'));
  }

  if (window.lcVista) window.lcVista('landing-estudio');
})();
