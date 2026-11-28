/* La Curaduría · landing de La Consola: tema, menú, variables comerciales, video del hero,
   tira de actores, simulador de retorno, cinta del catálogo, carrusel de ENLACE, aparición al bajar y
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

  // 3a. Precios: cada plan muestra su precio regular, el de preventa, el descuento y el ahorro.
  //     El descuento y el ahorro se calculan aquí a partir de los dos precios de estudio-config.js,
  //     para que nunca digan algo distinto de lo que dicen los números.
  var enPesos = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var planes = C.planes || {};
  document.querySelectorAll('[data-plan]').forEach(function (el) {
    var p = planes[el.getAttribute('data-plan')];
    if (!p) return;
    var poner = function (clave, texto) { var e = el.querySelector('[data-p="' + clave + '"]'); if (e) e.textContent = texto; };
    if (p.regular > 0 && p.preventa > 0) {
      poner('regular', enPesos(p.regular));
      poner('preventa', enPesos(p.preventa));
      poner('pct', Math.round((1 - p.preventa / p.regular) * 100) + ' % menos');
      poner('ahorro', enPesos(p.regular - p.preventa));
    }
    if (p.cupos) poner('cupos', p.cupos);
    var enlace = el.querySelector('[data-p="url"]');
    if (enlace && p.url) enlace.setAttribute('href', p.url);
  });
  // El combo, frente a comprar los dos planes por separado en preventa.
  if (planes.combo && planes.consola && planes.membresia) {
    var separados = planes.consola.preventa + planes.membresia.preventa - planes.combo.preventa;
    var celda = document.querySelector('[data-p="menosQueSeparados"]');
    if (celda && separados > 0) celda.textContent = enPesos(separados);
  }

  // 3b. Video tipográfico del hero: cuatro escenas que explican qué hace La Consola.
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

  // 4. Simulador de retorno. Todo sale de los números de la persona y de su propio supuesto:
  //    cuánto vende hoy, cuánto más cree que puede vender con una campaña y cuánto cuesta la
  //    suscripción (estudio-config.js). Muestra los ingresos adicionales, cuánto hay que vender
  //    de más para recuperar la suscripción y las dos cifras a escala.
  var sim = id('sim-form');
  if (sim) {
    var costo = Number(C.precioNumero) || 0;
    var pesos = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var veces = function (n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); };
    var campo = function (n) { return id('sim-' + n); };
    // Cada modo tiene sus rótulos y sus rangos. Al cambiar de modo, el precio vuelve a un valor de partida.
    var MODOS = {
      entradas: { eventos: 'Eventos al año', precio: 'Precio promedio de la entrada', pct: 'Cuánto más crees que puedes vender con una campaña', min: 10000, max: 300000, paso: 5000, inicio: 40000, unidad: ['entrada', 'entradas'] },
      fechas: { eventos: 'Fechas pagadas al año', precio: 'Pago promedio por fecha', pct: 'Cuántas fechas más crees que puedes conseguir con una campaña', min: 100000, max: 5000000, paso: 50000, inicio: 800000, unidad: ['fecha', 'fechas'] }
    };
    var modo = 'entradas';

    var calcular = function () {
      var m = MODOS[modo];
      var eventos = Number(campo('eventos').value), precio = Number(campo('precio').value), pct = Number(campo('pct').value);
      var porEvento = modo === 'entradas' ? Number(campo('cantidad').value) : 1;
      var base = eventos * porEvento * precio;
      var unidadesMas = Math.round(eventos * porEvento * pct / 100);     // se redondea a entradas o fechas completas
      var adicional = unidadesMas * precio;
      var equilibrio = costo && precio ? Math.ceil(costo / precio) : 0;

      campo('eventos-valor').textContent = eventos;
      campo('cantidad-valor').textContent = porEvento;
      campo('precio-valor').textContent = pesos(precio);
      campo('pct-valor').textContent = pct + ' %';
      campo('adicional').textContent = (adicional > 0 ? '+' : '') + pesos(adicional);
      campo('base').textContent = pesos(base);
      campo('total').textContent = pesos(base + adicional);
      campo('costo').textContent = costo ? pesos(costo) : 'Por definir';
      campo('gana').textContent = pesos(adicional);
      campo('retorno').textContent = costo && adicional ? veces(adicional / costo) + ' veces la suscripción' : 'Sin calcular';

      var frase;
      if (!costo) frase = 'El precio de la suscripción todavía está por definir.';
      else if (!unidadesMas) frase = 'Con ese supuesto no vendes ' + m.unidad[1] + ' de más. Súbelo y mira qué cambia.';
      else frase = 'Venderías ' + unidadesMas + ' ' + m.unidad[unidadesMas === 1 ? 0 : 1] + ' más al año. Con ' + equilibrio + ' ' + m.unidad[equilibrio === 1 ? 0 : 1] +
                   ' ya recuperaste los ' + pesos(costo) + ' de la suscripción.';
      campo('frase').textContent = frase;

      var tope = Math.max(costo, adicional, 1);
      campo('barra-costo').style.setProperty('--w', costo / tope);
      campo('barra-gana').style.setProperty('--w', adicional / tope);
    };

    var ponerModo = function (nuevo) {
      modo = nuevo;
      var m = MODOS[modo], precio = campo('precio');
      campo('eventos-rotulo').textContent = m.eventos;
      campo('precio-rotulo').textContent = m.precio;
      campo('pct-rotulo').textContent = m.pct;
      campo('cantidad-campo').hidden = modo !== 'entradas';
      precio.min = m.min; precio.max = m.max; precio.step = m.paso; precio.value = m.inicio;
      campo('eventos').value = modo === 'entradas' ? 6 : 12;
      calcular();
    };

    sim.addEventListener('input', function (ev) {
      if (ev.target.name === 'modo') ponerModo(ev.target.value); else calcular();
    });
    sim.addEventListener('change', function (ev) {
      if (ev.target.type === 'range' && window.lcEvento) window.lcEvento('simulador_uso', { campo: ev.target.id, modo: modo });
    });
    sim.addEventListener('submit', function (ev) { ev.preventDefault(); });
    // Al elegir un oficio, el simulador se pone en el modo que le corresponde.
    document.addEventListener('lc:oficio', function (ev) {
      var nuevo = ev.detail && ev.detail.sim;
      if (!MODOS[nuevo] || nuevo === modo) return;
      var radio = sim.querySelector('[name="modo"][value="' + nuevo + '"]');
      if (radio) radio.checked = true;
      ponerModo(nuevo);
    });
    calcular();
  }

  // 5. El selector de actores (la cápsula de vidrio bajo la barra). Elegir un actor cambia la primera pantalla: el titular,
  //    la frase y los botones del hero, y el bloque «Cómo la usas». También pone el simulador en
  //    el modo de ese actor. Cada actor tiene su dirección (?para=artistas, equipos, espacios,
  //    medios o publico) para llevar a cada público directo a lo suyo desde un correo o un anuncio.
  //    Todo sale del artículo de cada actor en el HTML: aquí no hay textos.
  var tira = id('actores-lista');
  if (tira) {
    var pastillas = Array.prototype.slice.call(tira.querySelectorAll('.pastilla'));
    var actores = Array.prototype.slice.call(document.querySelectorAll('.actor'));
    var claves = pastillas.map(function (b) { return b.getAttribute('data-actor'); });
    var heroTexto = id('hero-texto'), heroTitulo = id('hero-titulo'), heroBajada = id('hero-bajada');
    var heroBotones = id('hero-botones'), usosActor = id('usos-actor');

    // La marca del elegido: un óvalo marfil detrás de la pastilla, que se desliza al cambiar.
    var marca = document.createElement('span');
    marca.className = 'actores-marca';
    marca.setAttribute('aria-hidden', 'true');
    tira.insertBefore(marca, tira.firstChild);
    var moverMarca = function (sinAnimar) {
      var b = tira.querySelector('.pastilla[aria-selected="true"]');
      if (!b) return;
      if (sinAnimar) marca.style.transition = 'none';
      marca.style.width = b.offsetWidth + 'px';
      marca.style.transform = 'translateX(' + b.offsetLeft + 'px)';
      tira.classList.add('con-marca');
      if (sinAnimar) { void marca.offsetWidth; marca.style.transition = ''; }
    };

    var elegir = function (clave, deLaPersona) {
      var actor = null;
      actores.forEach(function (a) {
        var es = a.getAttribute('data-actor') === clave;
        a.hidden = !es;
        if (es) actor = a;
      });
      if (!actor) return;
      pastillas.forEach(function (b) {
        var es = b.getAttribute('data-actor') === clave;
        b.setAttribute('aria-selected', es ? 'true' : 'false');
        b.tabIndex = es ? 0 : -1;
        // En pantallas angostas la tira se desliza: la pastilla elegida queda a la vista.
        if (es && tira.scrollWidth > tira.clientWidth + 4) {
          var izquierda = b.getBoundingClientRect().left - tira.getBoundingClientRect().left + tira.scrollLeft;
          tira.scrollTo({ left: Math.max(izquierda - 16, 0), behavior: quieto ? 'auto' : 'smooth' });
        }
      });
      moverMarca(!deLaPersona);
      heroTitulo.textContent = actor.getAttribute('data-titulo');
      heroBajada.textContent = actor.getAttribute('data-bajada');
      // Los botones del actor ya están escritos en su artículo: se copian al hero.
      var botonesActor = actor.querySelector('.actor-botones');
      if (botonesActor) heroBotones.innerHTML = botonesActor.innerHTML;
      if (usosActor) usosActor.textContent = actor.getAttribute('data-nombre');
      if (actor.getAttribute('data-sim')) {
        document.dispatchEvent(new CustomEvent('lc:oficio', { detail: { sim: actor.getAttribute('data-sim') } }));
      }
      if (deLaPersona) {
        // El texto nuevo entra con un fundido corto, y si la persona estaba más abajo, sube al hero.
        heroTexto.classList.remove('cambia');
        void heroTexto.offsetWidth;
        heroTexto.classList.add('cambia');
        // (La propuesta marca la cápsula con data-sin-subir: allá el actor no cambia el hero.)
        if (window.scrollY > 240 && !tira.hasAttribute('data-sin-subir')) window.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' });
        try {
          var u = new URL(location.href);
          u.searchParams.set('para', clave);
          history.replaceState(null, '', u.pathname + u.search + u.hash);
        } catch (e) {}
        if (window.lcEvento) window.lcEvento('actor_elegido', { actor: clave });
      }
    };

    pastillas.forEach(function (b, k) {
      b.addEventListener('click', function () { elegir(claves[k], true); });
      // Con el teclado, las flechas pasan de un actor al siguiente.
      b.addEventListener('keydown', function (ev) {
        var paso = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!paso) return;
        ev.preventDefault();
        var n = (k + paso + claves.length) % claves.length;
        elegir(claves[n], true);
        pastillas[n].focus();
      });
    });

    var pedido = null;
    try { pedido = new URLSearchParams(location.search).get('para'); } catch (e) {}
    elegir(claves.indexOf(pedido) > -1 ? pedido : claves[0], false);
    // La marca se vuelve a medir si cambia el ancho o cuando cargan las letras.
    window.addEventListener('resize', function () { moverMarca(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moverMarca(true); });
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

  // 9. Aparición al bajar, solo para las piezas que el HTML marque con «aparece».
  //    Hoy ninguna: el movimiento de la página es el del hero y el del párrafo grande.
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

  // 10. Barra fija con la acción principal: sale al pasar el hero; se aparta en el simulador,
  //     en la oferta, en el cierre y en el pie, donde ya hay un botón igual a la vista.
  var fija = id('preventa-fija');
  if (fija && conOjo) {
    var aLaVista = { hero: true };
    var vigilar = function (zona, el) {
      if (!el) return;
      new IntersectionObserver(function (entradas) {
        aLaVista[zona] = entradas[0].isIntersecting;
        var ver = !aLaVista.hero && !aLaVista.sim && !aLaVista.oferta && !aLaVista.cierre && !aLaVista.pie;
        fija.classList.toggle('visible', ver);
        // Sin esto, el foco del teclado entraría a un botón que no se ve.
        if (ver) fija.removeAttribute('inert'); else fija.setAttribute('inert', '');
      }).observe(el);
    };
    fija.setAttribute('inert', '');
    vigilar('hero', document.querySelector('.hero'));
    vigilar('sim', document.querySelector('.sim-resultado'));
    vigilar('oferta', document.querySelector('.precios'));
    vigilar('cierre', document.querySelector('.cierre-botones'));
    vigilar('pie', id('pie'));
  }

  if (window.lcVista) window.lcVista('landing-estudio');
})();
