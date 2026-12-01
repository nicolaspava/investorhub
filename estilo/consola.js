/* La Curaduría · landing de La Consola (/consola). Todo el comportamiento de la página.
   1. Menú del índice en pantallas angostas.
   2. Variables comerciales (estudio-config.js) y precios.
   3. Simulador de retorno, en una capa que se abre encima de la página.
   4. El hero: la animación del sistema de la escena (cinco carriles, la plataforma y los
      pasos de «cómo funciona» para cada perfil).
   5. Perfiles: la cápsula (arriba) elige quién eres y cambia el hero y todo lo que sigue.
   6. Demos (La Consola y la guía): el índice y la escena en 3D, paso a paso.
   7. ENLACE: el carrusel de portadas.
   8. Precios: el plan destacado y la inclinación de las tarjetas.
   9. El párrafo grande y la cinta del catálogo (secciones guardadas).
  10. Entradas: cómo aparece cada sección al llegar a la pantalla.
   Sin dependencias. Nada escucha el scroll: lo que depende de la posición usa
   IntersectionObserver, y cada dibujo solo corre mientras está a la vista.
   Con «reducir movimiento» los dibujos se pintan quietos y las demos no avanzan solas. */
(function () {
  var raiz = document.documentElement;
  var C = window.ESTUDIO || {};
  var id = function (n) { return document.getElementById(n); };
  var todos = function (sel, base) { return Array.prototype.slice.call((base || document).querySelectorAll(sel)); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conOjo = 'IntersectionObserver' in window;
  var suave = function (p) { return 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), 3); };
  // Avisa cuando un elemento entra o sale de la pantalla.
  var alVer = function (el, aviso, umbral) {
    if (!conOjo) { aviso(true); return; }
    new IntersectionObserver(function (e) { aviso(e[0].isIntersecting); }, { threshold: umbral || 0.05 }).observe(el);
  };

  // Los títulos se parten en palabras. La que cierra el título va en coral (o las que el HTML
  // marque con <em>). Con movimiento, además, cada palabra sube desde detrás de su máscara.
  var partir = function (el) {
    if (el.querySelector('.pal')) return;
    var palabras = [];
    var recorrer = function (nodo, enEm) {
      Array.prototype.forEach.call(nodo.childNodes, function (h) {
        if (h.nodeType === 3) h.textContent.split(/\s+/).forEach(function (w) { if (w) palabras.push([w, enEm]); });
        else if (h.nodeType === 1) recorrer(h, enEm || h.tagName === 'EM');
      });
    };
    recorrer(el, false);
    if (!palabras.length) return;
    if (!palabras.some(function (w) { return w[1]; }) && palabras.length > 1) palabras[palabras.length - 1][1] = true;
    el.setAttribute('aria-label', palabras.map(function (w) { return w[0]; }).join(' '));
    el.textContent = '';
    palabras.forEach(function (w, k) {
      var mascara = document.createElement('span'), dentro = document.createElement('span');
      mascara.className = 'pal'; mascara.setAttribute('aria-hidden', 'true');
      dentro.textContent = w[0]; dentro.style.setProperty('--k', k);
      if (w[1]) dentro.className = 'acento';
      mascara.appendChild(dentro); el.appendChild(mascara);
      if (k < palabras.length - 1) el.appendChild(document.createTextNode(' '));
    });
  };

  // ── 1. Menú del índice ─────────────────────────────────────────────────────────────
  var barra = id('barra'), botonMenu = id('menu-boton');
  if (barra && botonMenu) {
    var cerrarMenu = function () { barra.classList.remove('abierta'); botonMenu.setAttribute('aria-expanded', 'false'); botonMenu.textContent = '≡'; };
    botonMenu.addEventListener('click', function () {
      if (barra.classList.contains('abierta')) return cerrarMenu();
      barra.classList.add('abierta'); botonMenu.setAttribute('aria-expanded', 'true'); botonMenu.textContent = '×';
    });
    todos('.barra-nav a', barra).forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrarMenu(); });
  }

  // ── 2. Variables comerciales y precios ─────────────────────────────────────────────
  // Cada [data-var] toma su valor de estudio-config.js; lo que falta dice «Por definir».
  todos('[data-var]').forEach(function (el) {
    var v = el.getAttribute('data-var').split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
    if (v === null || v === undefined || v === '') { el.textContent = 'Por definir'; el.classList.add('por-definir'); }
    else el.textContent = String(v);
  });
  todos('[data-href]').forEach(function (el) { var v = C[el.getAttribute('data-href')]; if (v) el.setAttribute('href', v); });
  var enPesos = function (n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var planes = C.planes || {};
  todos('[data-plan]').forEach(function (el) {
    var p = planes[el.getAttribute('data-plan')];
    if (!p) return;
    var poner = function (clave, texto) { var e = el.querySelector('[data-p="' + clave + '"]'); if (e) e.textContent = texto; };
    // El descuento y el ahorro se calculan de los dos precios, para que nunca digan otra cosa.
    if (p.regular > 0 && p.preventa > 0) {
      poner('regular', enPesos(p.regular)); poner('preventa', enPesos(p.preventa));
      poner('pct', Math.round((1 - p.preventa / p.regular) * 100) + ' % menos'); poner('ahorro', enPesos(p.regular - p.preventa));
    }
    if (p.cupos) poner('cupos', p.cupos);
    if (p.preventa > 0) poner('pagar', 'Pagar ' + enPesos(p.preventa));
    var enlace = el.querySelector('[data-p="url"]');
    if (enlace && p.url) enlace.setAttribute('href', p.url);
  });
  if (planes.combo && planes.consola && planes.membresia) {
    var separados = planes.consola.preventa + planes.membresia.preventa - planes.combo.preventa;
    var celda = document.querySelector('[data-p="menosQueSeparados"]');
    if (celda && separados > 0) celda.textContent = enPesos(separados);
  }

  // ── 3. Simulador de retorno ────────────────────────────────────────────────────────
  // Todo sale de los números de la persona y de su propio supuesto. No promete resultados.
  var sim = id('sim-form');
  if (sim) {
    var costo = Number(C.precioNumero) || 0;
    var veces = function (n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); };
    var campo = function (n) { return id('sim-' + n); };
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
      var unidadesMas = Math.round(eventos * porEvento * pct / 100);
      var adicional = unidadesMas * precio;
      var equilibrio = costo && precio ? Math.ceil(costo / precio) : 0;
      campo('eventos-valor').textContent = eventos;
      campo('cantidad-valor').textContent = porEvento;
      campo('precio-valor').textContent = enPesos(precio);
      campo('pct-valor').textContent = pct + ' %';
      campo('adicional').textContent = (adicional > 0 ? '+' : '') + enPesos(adicional);
      campo('base').textContent = enPesos(base);
      campo('total').textContent = enPesos(base + adicional);
      campo('costo').textContent = costo ? enPesos(costo) : 'Por definir';
      campo('gana').textContent = enPesos(adicional);
      campo('retorno').textContent = costo && adicional ? veces(adicional / costo) + ' veces la suscripción' : 'Sin calcular';
      var frase;
      if (!costo) frase = 'El precio de la suscripción todavía está por definir.';
      else if (!unidadesMas) frase = 'Con ese supuesto no vendes ' + m.unidad[1] + ' de más. Súbelo y mira qué cambia.';
      else frase = 'Venderías ' + unidadesMas + ' ' + m.unidad[unidadesMas === 1 ? 0 : 1] + ' más al año. Con ' + equilibrio + ' ' + m.unidad[equilibrio === 1 ? 0 : 1] + ' ya recuperaste los ' + enPesos(costo) + ' de la suscripción.';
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
    sim.addEventListener('input', function (ev) { if (ev.target.name === 'modo') ponerModo(ev.target.value); else calcular(); });
    sim.addEventListener('change', function (ev) { if (ev.target.type === 'range' && window.lcEvento) window.lcEvento('simulador_uso', { campo: ev.target.id, modo: modo }); });
    sim.addEventListener('submit', function (ev) { ev.preventDefault(); });
    // Al elegir un actor, el simulador se pone en el modo que le corresponde.
    document.addEventListener('lc:actor', function (ev) {
      var nuevo = ev.detail && ev.detail.sim;
      if (!MODOS[nuevo] || nuevo === modo) return;
      var radio = sim.querySelector('[name="modo"][value="' + nuevo + '"]');
      if (radio) radio.checked = true;
      ponerModo(nuevo);
    });
    calcular();
  }

  // El simulador vive en una capa (<dialog>) que se abre encima de la página: desde precios o
  // desde cualquier enlace a #simulador. Arriba dice para qué perfil está puesto.
  var capa = id('simulador');
  if (capa && capa.showModal) {
    var abrirCapa = function (ev) {
      if (ev) ev.preventDefault();
      if (!capa.open) capa.showModal();
      if (window.lcEvento) window.lcEvento('simulador_abre', {});
    };
    todos('a[href="#simulador"]').forEach(function (a) { a.addEventListener('click', abrirCapa); });
    if (id('sim-cerrar')) id('sim-cerrar').addEventListener('click', function () { capa.close(); });
    // Tocar fuera del panel (en el fondo) también la cierra.
    capa.addEventListener('click', function (ev) { if (ev.target === capa) capa.close(); });
    if (location.hash === '#simulador') abrirCapa();
  }
  document.addEventListener('lc:actor', function (ev) {
    var perfil = id('sim-perfil');
    if (perfil && ev.detail && ev.detail.nombre) perfil.textContent = ev.detail.nombre;
  });

  // ── 4. El hero: el sistema de la escena, en 3D ─────────────────────────────────────
  // La red vive sobre un plano visto en perspectiva, que gira muy despacio. Cinco carriles
  // en el orden de la cadena de valor (audiencias · periodistas · gestores · artistas ·
  // promotores). Los nodos son esferas del color de cada perfil. Al entrar flotan sueltos y
  // bajan al plano: el ruido se filtra. Las conexiones son arcos que se levantan del plano,
  // con señales que los recorren (cian; hacia el evento, coral).
  // A la derecha (en teléfono, debajo) van los equipos: monitor, portátil y teléfonos de
  // tres generaciones, hechos en HTML y CSS con pantallas reales de la plataforma. Según el
  // perfil elegido, el hero cuenta «cómo funciona» en pasos: cada paso enciende sus
  // conexiones, muestra su pantalla en su equipo y señala la acción con una caja coral.
  // Los TEXTOS DE LOS PASOS son de relleno: los reescribe Nicolás (objeto PASOS).
  //   op.caja, op.lienzo, op.equipos, op.paso · op.nodos [{clave, nombre, color}] · op.alTocar
  //   devuelve { elegir(clave), reenfocar() }
  var crearEscena = function (op) {
    var caja = op.caja, lienzo = op.lienzo, zonaEq = op.equipos, rotulo = op.paso;
    if (!caja || !lienzo || !lienzo.getContext) return { elegir: function () {}, reenfocar: function () {} };
    var ctx = lienzo.getContext('2d');
    var TINTA = [255, 255, 246], TINTA3 = [133, 133, 125], CORAL = [255, 106, 98], CIAN = [117, 230, 249];
    var FM = '"Geist Mono", ui-monospace, monospace';
    var rgba = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
    var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var tramo = function (t, a, b) { return cl((t - a) / (b - a)); };
    var sale = function (x) { x = cl(x); return 1 - Math.pow(1 - x, 4); };
    var lerp = function (a, b, u) { return a + (b - a) * u; };
    var semilla = 5, az = function () { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

    // ── La red ──
    var ORDEN = [['publico', [0, 1, 2, 3, 4, 5]], ['medios', [1, 3, 5]], ['equipos', [0, 2, 4]], ['artistas', [0, 2, 3, 5]], ['espacios', [1, 3, 5]]];
    var info = {};
    op.nodos.forEach(function (n) { info[n.clave] = n; });
    var FILA = 0.78;                 // distancia entre filas en el plano
    var carriles = ORDEN.filter(function (o) { return info[o[0]]; }).map(function (o, ci, todosC) {
      var X = ci - (todosC.length - 1) / 2;
      return { clave: o[0], nombre: info[o[0]].nombre, color: info[o[0]].color, ci: ci, X: X, nodos: o[1].map(function (f, i) {
        return { fila: f, i: i, X: X, Z: (2.5 - f) * FILA, sx: (az() - 0.5) * 0.9, sy: 0.4 + az() * 1.3, sz: (az() - 0.5) * 0.9, f: 0.4 + az() * 0.5, ph: az() * 6.28, demora: az() * 0.8 };
      }) };
    });
    var porClave = {};
    carriles.forEach(function (c) { porClave[c.clave] = c; });
    var EVENTO = { X: 0, Y: 0, Z: 2.5 * FILA + 1.45 };

    // ── Las pantallas ──
    var PANT = {
      perfil: { src: '/img/producto/perfil-escritorio.jpg', rec: [0, 0, 1800, 1125] },
      cartelera: { src: '/img/producto/cartelera.jpg', rec: [0, 0, 1600, 1100] },
      evento: { src: '/img/producto/evento.jpg', rec: [0, 0, 1400, 875] },
      contenidos: { src: '/img/producto/contenidos.jpg', rec: [0, 0, 1400, 498] },
      mapa: { src: '/img/producto/mapa.jpg', rec: [0, 0, 1400, 875] },
      movil: { src: '/img/producto/movil-perfil.jpg', rec: [0, 0, 780, 1688] },
      movilCorto: { src: '/img/producto/movil-perfil.jpg', rec: [0, 250, 780, 1438] },
      carteleraMovil: { src: '/img/producto/guia-eventos.jpg', rec: [0, 0, 585, 1266] },
      contenidosMovil: { src: '/img/producto/guia-contenidos.jpg', rec: [0, 0, 585, 1266] },
      consola: { consola: true }
    };
    // Cómo funciona para cada perfil (RELLENO). d = equipo; p = pantalla; m = lo que se
    // señala (en píxeles de la captura); e = conexiones [carril, nodo, carril, nodo] o
    // [carril, nodo, 'evento']; desde = el nodo del que sale la línea coral al equipo.
    var PASOS = {
      artistas: [
        { t: 'Publicas tu página y tu música', d: 'monitor', p: 'perfil', m: [180, 410, 900, 280], r: 'tu página', desde: ['artistas', 1], e: [] },
        { t: 'Los periodistas cuentan tu historia', d: 'isla', p: 'contenidosMovil', m: [22, 838, 540, 430], r: 'publicación', desde: ['medios', 1], e: [['artistas', 1, 'medios', 0], ['artistas', 1, 'medios', 1], ['artistas', 2, 'medios', 2]] },
        { t: 'Tu audiencia te encuentra y te sigue', d: 'boton', p: 'movilCorto', m: [346, 1424, 306, 88], r: 'seguir', desde: ['publico', 2], e: [['medios', 0, 'publico', 0], ['medios', 1, 'publico', 2], ['medios', 2, 'publico', 4], ['publico', 3, 'artistas', 1], ['publico', 5, 'artistas', 2]] },
        { t: 'Tu gestor y los promotores te llevan al vivo', d: 'portatil', p: 'evento', m: [718, 354, 204, 50], r: 'entradas', desde: ['espacios', 1], e: [['equipos', 1, 'artistas', 1], ['artistas', 1, 'espacios', 1], ['artistas', 1, 'evento'], ['espacios', 1, 'evento']] }
      ],
      medios: [
        { t: 'Encuentras la próxima historia en el catálogo', d: 'portatil', p: 'perfil', m: [180, 410, 900, 280], r: 'perfil', desde: ['artistas', 2], e: [['medios', 1, 'artistas', 2], ['medios', 0, 'artistas', 0]] },
        { t: 'Publicas con tu firma', d: 'monitor', p: 'contenidos', m: [475, 60, 450, 370], r: 'tu publicación', desde: ['medios', 1], e: [['medios', 1, 'artistas', 2]] },
        { t: 'Le abres audiencias a la escena', d: 'muesca', p: 'movil', m: [346, 1424, 306, 88], r: 'seguir', desde: ['publico', 3], e: [['medios', 0, 'publico', 1], ['medios', 1, 'publico', 3], ['medios', 2, 'publico', 5], ['publico', 3, 'artistas', 2]] },
        { t: 'Los gestores te buscan para su prensa', d: 'portatil', p: 'consola', desde: ['equipos', 1], e: [['equipos', 1, 'medios', 1], ['equipos', 2, 'medios', 2]] }
      ],
      equipos: [
        { t: 'Manejas tus proyectos en La Consola', d: 'monitor', p: 'consola', desde: ['equipos', 1], e: [['equipos', 0, 'artistas', 0], ['equipos', 1, 'artistas', 2]] },
        { t: 'Conectas a tus artistas con promotores', d: 'portatil', p: 'consola', desde: ['equipos', 1], e: [['equipos', 1, 'artistas', 2], ['equipos', 1, 'espacios', 1], ['equipos', 2, 'espacios', 2], ['equipos', 0, 'espacios', 0]] },
        { t: 'Llevas la prensa de cada lanzamiento', d: 'isla', p: 'contenidosMovil', m: [22, 838, 540, 430], r: 'prensa', desde: ['medios', 1], e: [['equipos', 1, 'medios', 1], ['equipos', 2, 'medios', 2], ['medios', 1, 'publico', 2]] },
        { t: 'Las fechas se confirman', d: 'monitor', p: 'evento', m: [718, 354, 204, 50], r: 'entradas', desde: ['espacios', 1], e: [['equipos', 1, 'espacios', 1], ['espacios', 1, 'evento'], ['artistas', 2, 'evento']] }
      ],
      publico: [
        { t: 'Descubres lo que pasa en tu ciudad', d: 'isla', p: 'carteleraMovil', m: [22, 838, 262, 440], r: 'cartelera', desde: ['publico', 2], e: [['medios', 0, 'publico', 0], ['medios', 1, 'publico', 2], ['medios', 2, 'publico', 4]] },
        { t: 'Sigues a quien te gusta', d: 'boton', p: 'movilCorto', m: [346, 1424, 306, 88], r: 'seguir', desde: ['publico', 3], e: [['publico', 1, 'artistas', 0], ['publico', 3, 'artistas', 2], ['publico', 5, 'artistas', 3]] },
        { t: 'Vas al vivo', d: 'portatil', p: 'evento', m: [718, 354, 204, 50], r: 'entradas', desde: ['publico', 4], e: [['publico', 2, 'evento'], ['publico', 3, 'evento'], ['publico', 4, 'evento'], ['espacios', 1, 'evento']] }
      ],
      espacios: [
        { t: 'Encuentras artistas y comunidades', d: 'portatil', p: 'perfil', m: [180, 410, 900, 280], r: 'artista', desde: ['espacios', 1], e: [['espacios', 1, 'artistas', 2], ['espacios', 0, 'artistas', 0], ['espacios', 2, 'artistas', 3]] },
        { t: 'Publicas tu fecha en la cartelera', d: 'muesca', p: 'carteleraMovil', m: [22, 838, 262, 440], r: 'tu fecha', desde: ['espacios', 1], e: [['espacios', 1, 'evento'], ['equipos', 1, 'espacios', 1]] },
        { t: 'Apareces en el mapa de la ciudad', d: 'monitor', p: 'mapa', m: [880, 660, 110, 190], r: 'tu lugar', desde: ['espacios', 2], e: [['espacios', 2, 'publico', 5], ['espacios', 1, 'publico', 3]] },
        { t: 'Se llena el lugar', d: 'portatil', p: 'evento', m: [718, 354, 204, 50], r: 'entradas', desde: ['publico', 3], e: [['publico', 2, 'evento'], ['publico', 3, 'evento'], ['publico', 5, 'evento'], ['espacios', 1, 'evento'], ['artistas', 2, 'evento']] }
      ]
    };
    var DURA = 4.2;                  // segundos por paso
    var todas = [], vistas = {};
    Object.keys(PASOS).forEach(function (k) { PASOS[k].forEach(function (p) { p.e.forEach(function (e) { var c = e.join('-'); if (!vistas[c]) { vistas[c] = 1; todas.push(e); } }); }); });

    // ── Los equipos, en HTML ──
    // Cada uno es un marco con su pantalla; la pantalla lleva la captura (o La Consola) y la
    // caja coral que señala. Solo se ve el del paso; los demás esperan escondidos.
    var CONSOLA = '<div class="eq-consola"><aside><b>La Consola</b><span class="sel">Campañas</span><span>Calendario</span><span>Contactos</span><span>Prensa</span></aside>' +
      '<div><p class="eq-ceja">Campaña</p><p class="eq-tit">Gira de lanzamiento</p><i class="eq-barra"><i></i></i>' +
      '<ul><li><i style="--c:#00AA74"></i>Promotor<span>Propuesta de fecha</span><em>confirmada</em></li><li><i style="--c:#00AA74"></i>Festival<span>Propuesta de fecha</span><em class="no">en curso</em></li>' +
      '<li><i style="--c:#75E6F9"></i>Medio<span>Entrevista y reseña</span><em>agendada</em></li><li><i style="--c:#FFC335"></i>Comunidad<span>Aviso a quienes te siguen</span><em>enviado</em></li></ul><p class="eq-ej">Ejemplo</p></div></div>';
    var eqs = {};
    ['monitor', 'portatil', 'isla', 'muesca', 'boton'].forEach(function (d) {
      var el = document.createElement('div');
      el.className = 'eq eq-' + d;
      el.innerHTML = '<div class="eq-cuerpo"><div class="eq-pantalla"><img alt="" decoding="async"><div class="eq-consola-caja"></div><span class="eq-marca"><b></b></span></div>' +
        (d === 'isla' ? '<i class="eq-isla"></i>' : d === 'muesca' ? '<i class="eq-muesca"></i>' : d === 'boton' ? '<i class="eq-parlante"></i><i class="eq-inicio"></i>' : d === 'portatil' ? '<i class="eq-camara"></i>' : '') +
        (d === 'monitor' ? '<i class="eq-pie"></i>' : d === 'portatil' ? '<i class="eq-base"></i>' : '') + '<i class="eq-sombra"></i></div>';
      if (zonaEq) zonaEq.appendChild(el);
      eqs[d] = el;
    });
    // Coloca la captura dentro de la pantalla según su recorte, y la caja coral encima.
    var ajustar = function (el, Pp, paso) {
      var pan = el.querySelector('.eq-pantalla'), im = el.querySelector('img'), mk = el.querySelector('.eq-marca'), cons = el.querySelector('.eq-consola-caja');
      var sw = pan.clientWidth, sh = pan.clientHeight;
      if (!sw) return;
      if (Pp.consola) {
        im.style.display = 'none'; cons.style.display = 'block';
        if (!cons.firstChild) cons.innerHTML = CONSOLA;
        mk.style.display = 'none';
        return;
      }
      cons.style.display = 'none'; im.style.display = 'block';
      if (im.getAttribute('src') !== Pp.src) im.setAttribute('src', Pp.src);
      var nw = im.naturalWidth || Pp.rec[2], nh = im.naturalHeight || Pp.rec[3], rec = Pp.rec;
      var s = Math.max(sw / rec[2], sh / rec[3]), ox = (sw - rec[2] * s) / 2;
      im.style.width = (nw * s) + 'px'; im.style.height = (nh * s) + 'px';
      im.style.left = (ox - rec[0] * s) + 'px'; im.style.top = (-rec[1] * s) + 'px';
      if (paso.m) {
        mk.style.display = 'block';
        mk.style.left = (ox + (paso.m[0] - rec[0]) * s - 4) + 'px'; mk.style.top = ((paso.m[1] - rec[1]) * s - 4) + 'px';
        mk.style.width = (paso.m[2] * s + 8) + 'px'; mk.style.height = (paso.m[3] * s + 8) + 'px';
        mk.querySelector('b').textContent = paso.r || '';
        mk.classList.toggle('abajo', (paso.m[1] - rec[1]) * s < 28);
      } else mk.style.display = 'none';
    };
    // El tamaño de cada equipo, para que quepa en su zona.
    var medirEquipos = function () {
      if (!zonaEq) return;
      var w = zonaEq.clientWidth, h = zonaEq.clientHeight;
      if (!w || !h) return;
      var t = {
        // El monitor: la pantalla 16:10 más su marco; el pie cuelga un 22 % más abajo.
        monitor: (function () { var W = Math.min(w * 0.92, h * 0.9 / 0.78); return [W, W * 0.64]; })(),
        // El portátil: la tapa; la base sobresale a los lados.
        portatil: (function () { var W = Math.min(w * 0.8, h * 0.9 / 0.7); return [W, W * 0.655]; })(),
        isla: [Math.min(w * 0.6, h * 0.92 * 0.49), Math.min(h * 0.92, w * 0.6 / 0.49)],
        muesca: [Math.min(w * 0.6, h * 0.92 * 0.49), Math.min(h * 0.92, w * 0.6 / 0.49)],
        boton: [Math.min(w * 0.6, h * 0.92 * 0.5), Math.min(h * 0.92, w * 0.6 / 0.5)]
      };
      Object.keys(t).forEach(function (d) { var c = eqs[d].querySelector('.eq-cuerpo'); c.style.width = t[d][0] + 'px'; c.style.height = t[d][1] + 'px'; });
    };

    // ── Proyección 3D ──
    var W = 0, H = 0, dpr = 1, ancho = true, R = [0, 0, 0, 0], foco = 1, cy0 = 0, cx0 = 0;
    var PITCH = 0.74, DIST = 7.5;
    var yaw = 0;
    var proyectar = function (X, Y, Z) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
      var xr = X * cy - Z * sy, zr = X * sy + Z * cy;
      var y2 = Y * cp - zr * sp, z2 = Y * sp + zr * cp;
      var prof = DIST - z2, k = foco / prof;
      return [cx0 + xr * k, cy0 - y2 * k, k, prof];
    };
    var medir = function () {
      var r = caja.getBoundingClientRect();
      if (!r.width) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      ancho = W / H >= 1.2;
      R = ancho ? [0, 0, W * 0.54, H - 56] : [0, 0, W, H * 0.5];
      // El foco y el centro para que el plano quepa en su zona.
      yaw = -0.12; foco = 1; cx0 = 0; cy0 = 0;
      var ext = function () {
        var xs = [], ys = [];
        [[-2.4, 0, 2.5 * FILA + 1.7], [2.4, 0, 2.5 * FILA + 1.7], [-2.4, 0, -2.5 * FILA - 0.4], [2.4, 0, -2.5 * FILA - 0.4], [0, 0.9, 0]].forEach(function (p) { var q = proyectar(p[0], p[1], p[2]); xs.push(q[0]); ys.push(q[1]); });
        return [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)];
      };
      var e = ext(); foco = Math.min((R[2] * 0.92) / (e[1] - e[0]), (R[3] * 0.86) / (e[3] - e[2]));
      e = ext(); cx0 = R[0] + R[2] / 2 - (e[0] + e[1]) / 2; cy0 = R[1] + R[3] / 2 - (e[2] + e[3]) / 2 + (ancho ? 6 : 10);
      if (zonaEq) {
        zonaEq.style.left = (ancho ? W * 0.53 : 0) + 'px'; zonaEq.style.top = (ancho ? 0 : H * 0.5) + 'px';
        zonaEq.style.width = (ancho ? W * 0.47 : W) + 'px'; zonaEq.style.height = (ancho ? H - 56 : H * 0.5 - 64) + 'px';
      }
      medirEquipos();
      return true;
    };

    // Dónde está un nodo: flota suelto al empezar y baja al plano.
    var donde = function (nd, t) {
      var s = quieto ? 0 : 1 - sale(tramo(t, 0.2 + nd.demora, 1.6 + nd.demora));
      return [nd.X + (nd.sx + Math.sin(t * nd.f + nd.ph) * 0.06) * s, (nd.sy + Math.cos(t * nd.f + nd.ph) * 0.08) * s, nd.Z + nd.sz * s, s];
    };
    var nodoDe = function (clave, i) { var c = porClave[clave]; return c ? c.nodos[Math.min(i, c.nodos.length - 1)] : null; };
    // Un arco que se levanta del plano entre dos puntos (24 puntos ya proyectados).
    var arco = function (a, b) {
      var dx = b[0] - a[0], dz = b[2] - a[2], alto = 0.22 + 0.16 * Math.sqrt(dx * dx + dz * dz), pts = [];
      for (var i = 0; i <= 24; i++) {
        var u = i / 24, w = 1 - u;
        var X = w * a[0] + u * b[0], Z = w * a[2] + u * b[2], Y = w * w * a[1] + 2 * w * u * (Math.max(a[1], b[1]) + alto) + u * u * b[1];
        pts.push(proyectar(X, Y, Z));
      }
      return pts;
    };
    var trazar = function (pts, u) {
      var n = Math.max(1, Math.round((pts.length - 1) * cl(u)));
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };
    var enArco = function (pts, u) { var f = cl(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; };
    var esfera = function (x, y, r, c, a, brillo) {
      if (a <= 0.01 || r <= 0) return;
      if (brillo > 0.01) { var g0 = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g0.addColorStop(0, rgba(c, 0.35 * brillo * a)); g0.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill(); }
      var claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.7); }), oscuro = c.map(function (v) { return Math.round(v * 0.25); });
      var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, rgba(claro, a)); g.addColorStop(0.45, rgba(c, a)); g.addColorStop(1, rgba(oscuro, a));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    };
    var texto = function (s, x, y, fuente, c, a, alin) {
      if (a <= 0.01 || !s) return;
      ctx.font = fuente; ctx.textAlign = alin || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgba(c, a);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
      ctx.fillText(s, x, y);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    };

    var elegido = 'publico', ahora0 = null, tPaso0 = 0, andando = false, aLaVista = false, yaSeVio = false, pasoActual = null;
    // Pone en la página el paso que toca: el equipo, su pantalla y el rótulo de abajo.
    var aplicar = function (pasos, ip) {
      var paso = pasos[ip];
      if (pasoActual === paso) return;
      pasoActual = paso;
      Object.keys(eqs).forEach(function (d) { eqs[d].classList.toggle('activo', d === paso.d); });
      if (eqs[paso.d]) ajustar(eqs[paso.d], PANT[paso.p], paso);
      if (rotulo) {
        rotulo.innerHTML = '<span class="paso-num">' + ('0' + (ip + 1)).slice(-2) + ' / ' + ('0' + pasos.length).slice(-2) + '</span><b>' + paso.t + '</b><span class="paso-rayas">' +
          pasos.map(function (x, k) { return '<i' + (k === ip ? ' class="on"' : '') + '></i>'; }).join('') + '</span>';
        rotulo.classList.remove('entra-paso'); void rotulo.offsetWidth; rotulo.classList.add('entra-paso');
      }
    };

    var dibujar = function (ahora) {
      if (!W && !medir()) { andando = false; return; }
      if (ahora0 === null) ahora0 = ahora;
      var t = quieto ? 9 : (ahora - ahora0) / 1000;
      var pasos = PASOS[elegido] || PASOS.publico, n = pasos.length, tp = Math.max(0, t - tPaso0);
      var ip = quieto ? 0 : Math.floor(tp / DURA) % n, tDentro = quieto ? 2 : tp - Math.floor(tp / DURA) * DURA, paso = pasos[ip];
      aplicar(pasos, ip);
      var entra = quieto ? 1 : sale(tramo(t, 0, 1.2));
      yaw = -0.12 + (quieto ? 0 : 0.05 * Math.sin(t * 0.22));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // El plano: las líneas de los carriles y de las filas, que se apagan con la distancia.
      var asienta = sale(tramo(t, 0.6, 2.2));
      ctx.lineWidth = 1;
      carriles.forEach(function (c) {
        var suyo = c.clave === elegido;
        var a = proyectar(c.X, 0, 2.5 * FILA + 0.6), b = proyectar(c.X, 0, -2.5 * FILA - 0.4);
        var g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        g.addColorStop(0, rgba(suyo ? c.color : TINTA, (suyo ? 0.4 : 0.12) * entra * asienta)); g.addColorStop(1, rgba(TINTA, 0));
        ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      });
      for (var f = 0; f <= 5; f++) {
        var Z = (2.5 - f) * FILA, a1 = proyectar(-2.5, 0, Z), b1 = proyectar(2.5, 0, Z);
        ctx.strokeStyle = rgba(TINTA, 0.05 * entra * (1 - f / 7)); ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
      }

      // Las conexiones: arcos. Las del paso, encendidas y con señales.
      var activas = {};
      paso.e.forEach(function (e) { activas[e.join('-')] = 1; });
      todas.forEach(function (e) {
        var A = nodoDe(e[0], e[1]), pa = donde(A, t), pb;
        if (e[2] === 'evento') pb = [EVENTO.X, 0, EVENTO.Z]; else pb = donde(nodoDe(e[2], e[3]), t);
        var on = activas[e.join('-')], pts = arco(pa, pb);
        var a = (on ? 0.5 : 0.08) * entra * asienta;
        if (a <= 0.01) return;
        var crece = on ? sale(tramo(tDentro, 0.15, 1.0)) : 1;
        ctx.strokeStyle = rgba(on && e[2] === 'evento' ? CORAL : TINTA, a); ctx.lineWidth = on ? 1.3 : 1;
        trazar(pts, crece);
        if (on && crece > 0.99 && !quieto) {
          var col = e[2] === 'evento' ? CORAL : CIAN;
          for (var q = 0; q < 2; q++) { var p = enArco(pts, ((tDentro - 1) * 0.55 + q / 2) % 1); esfera(p[0], p[1], 2.2, col, entra, 1); }
        }
      });

      // El evento en vivo: una esfera coral al frente, con su onda sobre el plano.
      var hayEvento = paso.e.some(function (e) { return e[2] === 'evento'; });
      var pe = proyectar(EVENTO.X, 0.12, EVENTO.Z);
      if (hayEvento && !quieto) {
        var fr = (tDentro * 0.7) % 1;
        ctx.save(); ctx.translate(pe[0], pe[1] + 4); ctx.scale(1, Math.sin(PITCH) * 0.9);
        ctx.strokeStyle = rgba(CORAL, 0.55 * (1 - fr) * entra); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, (0.1 + 0.5 * fr) * pe[2], 0, 6.2832); ctx.stroke(); ctx.restore();
      }
      esfera(pe[0], pe[1], 0.12 * pe[2], CORAL, entra * (hayEvento ? 1 : 0.5), hayEvento ? 1 : 0.3);
      texto('EVENTO EN VIVO', pe[0], pe[1] + 0.12 * pe[2] + 16, '600 10px ' + FM, hayEvento ? CORAL : TINTA3, entra, 'center');

      // Los nodos: esferas, de atrás para adelante. Los del perfil elegido, más grandes.
      var desde = paso.desde ? nodoDe(paso.desde[0], paso.desde[1]) : null, lista = [];
      carriles.forEach(function (c) {
        c.nodos.forEach(function (nd) {
          var p = donde(nd, t), q = proyectar(p[0], p[1] + 0.09, p[2]);
          var toca = paso.e.some(function (e) { return (e[0] === c.clave && e[1] === nd.i) || (e[2] === c.clave && e[3] === nd.i); });
          lista.push({ c: c, nd: nd, q: q, s: p[3], toca: toca });
        });
      });
      lista.sort(function (a, b) { return b.q[3] - a.q[3]; });
      lista.forEach(function (o) {
        var suyo = o.c.clave === elegido, r = (suyo ? 0.1 : 0.08) * o.q[2];
        // La sombra sobre el plano mientras flota.
        if (o.s > 0.02) { var sh = proyectar(o.nd.X, 0, o.nd.Z); ctx.fillStyle = rgba([0, 0, 0], 0.35 * o.s * entra); ctx.beginPath(); ctx.ellipse(sh[0], sh[1], r * 1.2, r * 0.45, 0, 0, 6.2832); ctx.fill(); }
        var a = entra * (0.45 + 0.55 * (1 - o.s)) * (suyo || o.toca ? 1 : 0.5);
        esfera(o.q[0], o.q[1], r, o.c.color, a, suyo || o.toca ? 0.8 : 0);
        if (o.nd === desde) { ctx.strokeStyle = rgba(CORAL, entra); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(o.q[0], o.q[1], r + 6, 0, 6.2832); ctx.stroke(); }
      });

      // Los nombres de los carriles, al frente del plano.
      carriles.forEach(function (c) {
        // En pantallas angostas, los nombres van en dos alturas para que no se monten.
        var suyo = c.clave === elegido, q = proyectar(c.X, 0, 2.5 * FILA + 0.35 + (W < 760 && c.ci % 2 ? 0.42 : 0));
        texto(c.nombre.toUpperCase(), q[0], q[1] + 12, '600 ' + (W < 520 ? 8.5 : 10) + 'px ' + FM, suyo ? TINTA : TINTA3, entra * (suyo ? 1 : 0.8), 'center');
        if (suyo) { ctx.fillStyle = rgba(CORAL, entra); ctx.fillRect(q[0] - 12, q[1] + 18, 24, 2); }
      });

      // La línea coral, curva, del nodo que actúa al equipo.
      var el = eqs[paso.d];
      if (desde && el && el.classList.contains('activo')) {
        var cr = caja.getBoundingClientRect(), er = el.querySelector('.eq-pantalla').getBoundingClientRect();
        var pd = donde(desde, t), qd = proyectar(pd[0], pd[1] + 0.09, pd[2]);
        var al = entra * cl((tDentro - 0.3) / 0.5) * cl((DURA - tDentro) / 0.4);
        if (al > 0.01 && er.width) {
          var x2 = ancho ? er.left - cr.left : er.left - cr.left + er.width / 2, y2 = ancho ? er.top - cr.top + er.height * 0.4 : er.top - cr.top;
          var x1 = qd[0], y1 = qd[1], pts = [];
          for (var i = 0; i <= 30; i++) {
            var u = i / 30, w = 1 - u, mx = ancho ? (x1 + x2) / 2 : x1, my = ancho ? y1 : (y1 + y2) / 2, nx = ancho ? (x1 + x2) / 2 : x2, ny = ancho ? y2 : (y1 + y2) / 2;
            pts.push([w * w * w * x1 + 3 * w * w * u * mx + 3 * w * u * u * nx + u * u * u * x2, w * w * w * y1 + 3 * w * w * u * my + 3 * w * u * u * ny + u * u * u * y2]);
          }
          ctx.strokeStyle = rgba(CORAL, 0.8 * al); ctx.lineWidth = 1.4;
          trazar(pts, sale(tramo(tDentro, 0.3, 1.1)));
          if (tDentro > 1.1) { var pv = enArco(pts, ((tDentro - 1.1) * 0.5) % 1); esfera(pv[0], pv[1], 2.4, CORAL, al, 1); }
        }
      }
      if (andando && !quieto) requestAnimationFrame(dibujar);
    };
    var pedir = function () { if (quieto || !andando) requestAnimationFrame(dibujar); };
    var arrancar = function () {
      if (quieto) { requestAnimationFrame(dibujar); return; }
      if (andando || !aLaVista) return;
      andando = true; requestAnimationFrame(dibujar);
    };
    // Tocar un carril (cerca de sus nodos) elige ese perfil.
    var cerca = function (ev) {
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = null, menor = 30;
      carriles.forEach(function (c) { c.nodos.forEach(function (nd) { var q = proyectar(nd.X, 0.09, nd.Z), d = Math.hypot(x - q[0], y - q[1]); if (d < menor) { menor = d; mejor = c; } }); });
      return mejor;
    };
    if (op.alTocar) {
      lienzo.addEventListener('pointermove', function (ev) { lienzo.style.cursor = cerca(ev) ? 'pointer' : ''; });
      lienzo.addEventListener('click', function (ev) { var c = cerca(ev); if (c) op.alTocar({ clave: c.clave }); });
    }
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(function () { W = 0; if (medir()) { if (pasoActual && eqs[pasoActual.d]) ajustar(eqs[pasoActual.d], PANT[pasoActual.p], pasoActual); pedir(); } }).observe(caja);
    Object.keys(eqs).forEach(function (d) { var im = eqs[d].querySelector('img'); im.addEventListener('load', function () { if (pasoActual && pasoActual.d === d) ajustar(eqs[d], PANT[pasoActual.p], pasoActual); }); });
    alVer(caja, function (ver) {
      aLaVista = ver;
      if (!ver) { andando = false; return; }
      if (yaSeVio) { ahora0 = null; tPaso0 = 0; }
      yaSeVio = true;
      arrancar();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { pedir(); });
    return {
      elegir: function (clave) {
        if (!PASOS[clave]) return;
        if (clave !== elegido) { elegido = clave; pasoActual = null; tPaso0 = ahora0 === null ? 0 : (performance.now() - ahora0) / 1000; }
        pedir();
      },
      reenfocar: function () { if (!quieto) { ahora0 = null; tPaso0 = 0; pasoActual = null; arrancar(); } }
    };
  };

  // ── 5. Actores ─────────────────────────────────────────────────────────────────────
  // La cápsula elige quién eres. Cambia la zona del actor (su promesa y sus demos), el plan
  // destacado en precios y el modo del simulador. Cada actor tiene su dirección: ?para=…
  var tira = id('actores-lista'), zona = id('quien');
  var pastillas = tira ? todos('.pastilla', tira) : [];
  var articulos = todos('.actor');
  var claves = pastillas.map(function (b) { return b.getAttribute('data-actor'); });
  var demosDe = {};            // por actor: el control de sus demos (sección 6)
  var actorActual = null, yaEligio = false;
  var reentrar = null;         // la pone la sección 10: hace que una sección entre otra vez

  // El hero es uno por perfil: mismo diseño, y cambian el texto y la animación, que cuenta
  // cómo funciona La Curaduría para ese perfil. Cada agente con el color de su perfil.
  var COLORES = { publico: [255, 195, 53], espacios: [0, 170, 116], equipos: [255, 124, 152], medios: [117, 230, 249], artistas: [237, 237, 230] };
  // Los nombres de los carriles, como en la cápsula (con /a, regla de Nicolás del 5 dic).
  var NOMBRES = { publico: 'audiencia', espacios: 'promotor/a', equipos: 'gestor/a', medios: 'periodista', artistas: 'artista' };
  var sistemaHero = crearEscena({
    caja: id('orbita-caja'), lienzo: id('orbita'), equipos: id('equipos'), paso: id('hero-paso'),
    nodos: pastillas.map(function (b) {
      var clave = b.getAttribute('data-actor');
      return { clave: clave, nombre: NOMBRES[clave] || b.textContent.trim().toLowerCase(), color: COLORES[clave] || [237, 237, 230] };
    }),
    // Tocar un agente en el mapa lo elige, igual que en la cápsula.
    alTocar: function (n) { elegir(n.clave, true); }
  });

  // La marca del elegido: un óvalo de vidrio detrás de la pastilla, que se desliza al cambiar.
  var marca = null;
  var moverMarca = function (sinAnimar) {
    if (!marca) return;
    var b = tira.querySelector('.pastilla[aria-selected="true"]');
    if (!b) return;
    if (sinAnimar) marca.style.transition = 'none';
    marca.style.width = b.offsetWidth + 'px';
    marca.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    tira.classList.add('con-marca');
    if (sinAnimar) { void marca.offsetWidth; marca.style.transition = ''; }
  };
  function elegir(clave, deLaPersona) {
    var actor = null;
    articulos.forEach(function (a) {
      var es = a.getAttribute('data-actor') === clave;
      a.hidden = !es;
      if (es) actor = a;
    });
    if (!actor) return;
    if (deLaPersona) yaEligio = true;
    pastillas.forEach(function (b) {
      var es = b.getAttribute('data-actor') === clave;
      b.setAttribute('aria-selected', es ? 'true' : 'false');
      b.tabIndex = es ? 0 : -1;
    });
    moverMarca(!deLaPersona);
    // Regla de venta: a los profesionales, La Consola y después la guía; a la audiencia, solo
    // la guía. El CSS usa esta marca para quitarle a la audiencia lo que no se le vende.
    raiz.setAttribute('data-actor', clave);
    var guia = id('cierre-guia');
    if (guia) guia.classList.toggle('boton-coral', clave === 'publico');
    // Solo corren las demos del actor que se ve.
    Object.keys(demosDe).forEach(function (k) { demosDe[k].activo(k === clave); });
    // El hero de este perfil: su titular, su frase y sus botones salen de su bloque «promesa».
    var fuente = actor.querySelector('.promesa'), hTitulo = id('hero-titulo'), hBajada = id('hero-bajada'), hBotones = id('hero-botones');
    if (fuente && hTitulo && clave !== actorActual) {
      var texto = fuente.querySelector('.promesa-titulo').textContent.trim();
      hTitulo.textContent = texto;
      hTitulo.classList.toggle('largo', texto.length > 24 && texto.length <= 46);
      hTitulo.classList.toggle('muy-largo', texto.length > 46);
      partir(hTitulo);
      if (hBajada) hBajada.textContent = fuente.querySelector('.bajada').textContent.trim();
      if (hBotones) {
        hBotones.innerHTML = fuente.querySelector('.hero-botones').innerHTML;
        todos('[data-href]', hBotones).forEach(function (el) { var v = C[el.getAttribute('data-href')]; if (v) el.setAttribute('href', v); });
        todos('a[href="#simulador"]', hBotones).forEach(function (a) { a.addEventListener('click', function (ev) { var capaS = id('simulador'); if (capaS && capaS.showModal) { ev.preventDefault(); if (!capaS.open) capaS.showModal(); } }); });
      }
    }
    // La animación del hero cuenta cómo funciona para este perfil.
    sistemaHero.elegir(clave);
    document.dispatchEvent(new CustomEvent('lc:actor', { detail: { actor: clave, sim: actor.getAttribute('data-sim'), nombre: actor.getAttribute('data-nombre') } }));
    if (clave === actorActual) return;
    actorActual = clave;
    if (deLaPersona) {
      // El hero vuelve a entrar con el perfil nuevo: el texto llega y el dibujo enfoca otra vez.
      if (reentrar) reentrar(document.querySelector('.hero'));
      sistemaHero.reenfocar();
      try {
        var u = new URL(location.href);
        u.searchParams.set('para', clave);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) {}
      if (window.lcEvento) window.lcEvento('actor_elegido', { actor: clave });
    }
  }

  // ── 6. Demos ───────────────────────────────────────────────────────────────────────
  // Cada actor tiene su índice de demos y una escena. La escena es una mesa en 3D con tres
  // cajas: en cada paso se levanta una y el cursor va hasta ella. El dibujo sale de la
  // plantilla que pide el botón (data-tipo) y los rótulos, de sus pasos (data-pasos).
  // Si el botón trae data-video, se muestra esa grabación en vez del dibujo.
  var L = function (w) { return '<i class="sk-l" style="width:' + w + '%"></i>'; };
  var T = function (w) { return '<i class="sk-t" style="width:' + w + '%"></i>'; };
  var onda = function (clase) {
    var h = [30, 62, 44, 90, 56, 38, 74, 50, 96, 60, 34, 70, 48, 82, 40, 66];
    return '<span class="m-onda ' + (clase || '') + '">' + h.map(function (x) { return '<i style="--h:' + x + '%"></i>'; }).join('') + '</span>';
  };
  var filaLista = function (k, marca) { return '<span class="fila"><i class="sk-c"></i><span class="col">' + T(50 + (k * 13) % 30) + L(70 - (k * 11) % 30) + '</span>' + (marca ? '<i class="m-chip" data-marca="' + marca + '" style="--k:' + k + '"></i>' : '') + '</span>'; };
  var caja = function (n, adentro, extra) { return '<div class="caja" data-foco="' + n + '"' + (n > 1 ? ' data-desde="' + n + '"' : '') + (extra || '') + '><span class="rot" data-rot="' + n + '"></span>' + adentro + '</div>'; };
  var tarjetas = function () { return '<span class="m-tarjetas">' + [0, 1, 2].map(function () { return '<span><i class="sk"></i>' + L(80) + L(50) + '</span>'; }).join('') + '</span>'; };
  var PLANTILLAS = {
    // Una página: portada y nombre · música y fechas · la señal que sale.
    pagina: function () {
      return '<div class="m m-a">' +
        caja(1, '<i class="sk sk-alta"></i><span class="fila"><i class="sk-c"></i><span class="col">' + T(64) + L(42) + '</span></span>') +
        caja(2, '<span class="fila"><i class="sk-c"></i>' + onda() + '</span>' + L(84) + L(58)) +
        caja(3, '<span class="fila">' + onda('cian') + '</span><span class="m-barra" data-llena="3" style="--w:100%"><i></i></span>') + '</div>';
    },
    // Una campaña: el objetivo · las acciones que se van cumpliendo · las cifras.
    campana: function () {
      return '<div class="m m-b">' +
        caja(1, T(46) + '<span class="m-barra" data-llena="1" style="--w:34%"><i></i></span>') +
        caja(2, [0, 1, 2].map(function (k) { return '<span class="fila"><i class="m-check" data-marca="2" style="--k:' + k + '"></i><span class="col">' + L(82 - k * 14) + '</span></span>'; }).join('')) +
        caja(3, '<span class="m-columnas">' + [34, 52, 46, 70, 96].map(function (x, k) { return '<i style="--h:' + x + '%;--k:' + k + '"></i>'; }).join('') + '</span>') + '</div>';
    },
    // Un plan de publicaciones: la pieza · el calendario que se llena · lo que sale de ahí.
    calendario: function () {
      var dias = '';
      for (var k = 0; k < 21; k++) dias += '<i' + ([2, 5, 8, 11, 15, 18].indexOf(k) > -1 ? ' data-marca="2" style="--k:' + k + '"' + (k % 2 ? ' class="cian"' : '') : '') + '></i>';
      return '<div class="m m-b">' +
        caja(1, '<span class="fila"><i class="sk" style="width:34px;height:34px"></i><span class="col">' + T(52) + L(78) + '</span></span>') +
        caja(2, '<span class="m-rejilla">' + dias + '</span>') +
        caja(3, tarjetas()) + '</div>';
    },
    // Un equipo: quién entra · con qué cuenta · qué le toca a cada quien.
    equipo: function () {
      return '<div class="m m-c">' +
        caja(1, [0, 1, 2].map(function (k) { return filaLista(k); }).join('')) +
        caja(2, [0, 1, 2].map(function (k) { return '<span class="fila"><i class="sk-c"></i><i class="m-chip" data-marca="2" style="--k:' + k + '"></i></span>'; }).join('')) +
        caja(3, [0, 1, 2].map(function (k) { return '<span class="fila"><i class="m-check" data-marca="3" style="--k:' + k + '"></i><span class="col">' + L(78 - k * 12) + '</span></span>'; }).join('')) + '</div>';
    },
    // Contactos: la lista · el mensaje · las respuestas que van llegando.
    contactos: function () {
      return '<div class="m m-a">' +
        caja(1, [0, 1, 2, 3].map(function (k) { return filaLista(k); }).join('')) +
        caja(2, '<span class="m-globo">' + T(40) + L(88) + L(64) + '</span>') +
        caja(3, [0, 1, 2].map(function (k) { return filaLista(k, 3); }).join('')) + '</div>';
    },
    // Cartelera y mapa: los carteles · los puntos en el mapa · el que se elige.
    cartelera: function () {
      return '<div class="m m-a">' +
        caja(1, tarjetas()) +
        caja(2, '<span class="m-mapa"><i style="--x:22%;--y:38%"></i><i style="--x:48%;--y:66%"></i><i class="cian" style="--x:68%;--y:30%"></i><i style="--x:84%;--y:72%"></i></span>') +
        caja(3, '<span class="fila"><i class="sk" style="width:38px;height:48px"></i><span class="col">' + T(70) + L(50) + '<span class="m-barra" data-llena="3" style="--w:100%"><i></i></span></span></span>') + '</div>';
    },
    // Un artículo: el texto · la foto con su crédito · publicado.
    articulo: function () {
      return '<div class="m m-b">' +
        caja(1, T(78) + T(54) + L(92) + L(86)) +
        caja(2, '<i class="sk sk-alta"></i>' + L(46)) +
        caja(3, '<span class="fila"><i class="sk-c"></i><span class="col">' + T(58) + L(40) + '</span></span><span class="fila"><i class="m-check" data-marca="3"></i><span class="col">' + L(60) + '</span></span>') + '</div>';
    },
    // Escuchar y guardar: lo que suena · la lista · la recomendación.
    escuchar: function () {
      return '<div class="m m-b">' +
        caja(1, '<span class="fila"><i class="sk-c"></i>' + onda() + '</span>') +
        caja(2, [0, 1, 2].map(function (k) { return filaLista(k, 2); }).join('')) +
        caja(3, '<span class="m-globo">' + T(46) + L(86) + L(60) + '</span>') + '</div>';
    },
    // Vender: el enlace · lo que se vende · lo que llega.
    tienda: function () {
      return '<div class="m m-b">' +
        caja(1, '<span class="fila"><span class="col">' + L(90) + '</span><i class="m-chip" data-marca="2"></i></span>') +
        caja(2, tarjetas()) +
        caja(3, '<span class="m-columnas">' + [28, 44, 60, 78, 96].map(function (x, k) { return '<i style="--h:' + x + '%;--k:' + k + '"></i>'; }).join('') + '</span>') + '</div>';
    }
  };
  var ACCESOS = { gratis: ['tag', 'Gratis'], pago: ['tag tag-pago', 'Con La Consola'], pronto: ['tag tag-gris', 'Pronto'] };
  var DURA = 2800;   // lo que dura cada paso

  // Un bloque de demos (La Consola o la guía): su índice y su escena.
  // alMostrar(i, deLaPersona) avisa qué demo quedó a la vista.
  var crearBloque = function (bloque, alMostrar) {
    var botones = todos('.demo', bloque), escena = bloque.querySelector('.escena');
    if (!botones.length || !escena) return { activo: function () {}, mostrar: function () {} };
    var lienzo = escena.querySelector('.escena-lienzo'), nombre = escena.querySelector('.escena-nombre');
    var acceso = escena.querySelector('.escena-acceso'), listaPasos = escena.querySelector('.escena-pasos');
    var actual = -1, paso = 0, total = 3, reloj = null, fijada = false, aLaVista = false, encendido = false, mesa = null;
    escena.style.setProperty('--dura', DURA + 'ms');
    if (quieto) escena.classList.add('quieta');

    var programar = function () {
      clearTimeout(reloj);
      if (quieto || !aLaVista || !encendido) return;
      reloj = setTimeout(function () {
        if (paso < total) ponerPaso(paso + 1);
        else if (fijada || botones.length < 2) ponerPaso(1);
        else mostrar((actual + 1) % botones.length, false);
      }, DURA);
    };
    var ponerPaso = function (n) {
      paso = n;
      lienzo.className = 'escena-lienzo ' + ['p1', 'p1 p2', 'p1 p2 p3'][n - 1];
      lienzo.setAttribute('data-paso', n);
      (listaPasos ? todos('button', listaPasos) : []).forEach(function (b, k) {
        b.classList.remove('activo');
        b.classList.toggle('visto', k < n - 1);
        if (k === n - 1) { void b.offsetWidth; b.classList.add('activo'); }   // la línea vuelve a llenarse
        b.setAttribute('aria-current', k === n - 1 ? 'step' : 'false');
      });
      // El cursor va a la caja del paso. Las cajas son hijas directas de la mesa.
      var foco = mesa && mesa.querySelector('[data-foco="' + n + '"]');
      var cursor = mesa && mesa.querySelector('.escena-cursor');
      if (foco && cursor) {
        cursor.style.setProperty('--cx', (foco.offsetLeft + foco.offsetWidth * 0.72) + 'px');
        cursor.style.setProperty('--cy', (foco.offsetTop + foco.offsetHeight * 0.62) + 'px');
      }
      programar();
    };
    function mostrar(i, deLaPersona) {
      var b = botones[i];
      if (!b) return;
      if (deLaPersona) fijada = true;
      actual = i;
      botones.forEach(function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      var tipo = b.getAttribute('data-tipo'), pasos = (b.getAttribute('data-pasos') || '').split('|');
      var dato = ACCESOS[b.getAttribute('data-acceso')] || ACCESOS.pronto, video = b.getAttribute('data-video');
      if (nombre) nombre.textContent = 'Demo: ' + b.querySelector('b').textContent;
      if (acceso) { acceso.className = 'escena-acceso ' + dato[0]; acceso.textContent = dato[1]; }
      if (video) {
        lienzo.innerHTML = '<video src="' + video + '" muted playsinline loop autoplay></video>';
        mesa = null;
      } else if (PLANTILLAS[tipo]) {
        lienzo.innerHTML = PLANTILLAS[tipo]();
        mesa = lienzo.querySelector('.m');
        mesa.insertAdjacentHTML('beforeend', '<i class="escena-cursor"></i>');
        todos('[data-rot]', mesa).forEach(function (r) { r.textContent = pasos[Number(r.getAttribute('data-rot')) - 1] || ''; });
      } else {
        // Sin dibujo: lo que hay es un aviso (por ejemplo, algo que todavía no está definido).
        lienzo.innerHTML = '<p class="m-aviso">' + pasos[0] + '</p>';
        mesa = null;
      }
      total = PLANTILLAS[tipo] || video ? Math.min(pasos.length, 3) : 1;
      if (listaPasos) {
        listaPasos.className = 'escena-pasos' + (total === 1 ? ' uno' : '');
        listaPasos.innerHTML = pasos.slice(0, total).map(function (p, k2) { return '<li><button type="button"><span class="paso-linea"><i></i></span><b class="paso-num">0' + (k2 + 1) + '</b>' + p + '</button></li>'; }).join('');
        todos('button', listaPasos).forEach(function (x, k) { x.addEventListener('click', function () { fijada = true; ponerPaso(k + 1); }); });
      }
      if (alMostrar) alMostrar(i, !!deLaPersona);
      ponerPaso(quieto ? total : 1);
      if (deLaPersona && window.lcEvento) window.lcEvento('demo_vista', { demo: b.querySelector('b').textContent });
    }
    botones.forEach(function (b, k) { b.addEventListener('click', function () { mostrar(k, true); }); });

    // La mesa se inclina un poco hacia el cursor.
    if (!quieto && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      lienzo.addEventListener('pointermove', function (ev) {
        var r = lienzo.getBoundingClientRect();
        lienzo.style.setProperty('--ix', ((ev.clientX - r.left) / r.width * 2 - 1).toFixed(3));
        lienzo.style.setProperty('--iy', ((ev.clientY - r.top) / r.height * 2 - 1).toFixed(3));
      });
      lienzo.addEventListener('pointerleave', function () { lienzo.style.setProperty('--ix', 0); lienzo.style.setProperty('--iy', 0); });
    }
    alVer(escena, function (ver) { aLaVista = ver; if (ver) programar(); else clearTimeout(reloj); }, 0.25);

    return {
      // Enciende o apaga este bloque (solo corren los del actor que se ve).
      activo: function (si) {
        encendido = si;
        if (!si) { clearTimeout(reloj); return; }
        if (actual < 0) mostrar(0, false); else ponerPaso(quieto ? total : 1);
      },
      mostrar: mostrar
    };
  };

  // Las demos de un perfil: un solo bloque con un selector de producto. Cada producto (La
  // Consola o la guía) es un panel con su índice y su escena; solo corre el que se ve.
  var crearDemos = function (articulo) {
    var paneles = todos('.demo-panel', articulo), opciones = todos('.producto-op', articulo);
    var controles = paneles.map(function (pn) { return crearBloque(pn); });
    var actual = 0, encendido = false;
    var ver = function (k, deLaPersona) {
      actual = k;
      paneles.forEach(function (pn, i) {
        pn.hidden = i !== k;
        if (i === k && deLaPersona && !quieto) { pn.classList.remove('cambia'); void pn.offsetWidth; pn.classList.add('cambia'); }
      });
      opciones.forEach(function (op) {
        var es = op.getAttribute('data-producto') === paneles[k].getAttribute('data-producto');
        op.setAttribute('aria-selected', es ? 'true' : 'false');
        op.tabIndex = es ? 0 : -1;
      });
      controles.forEach(function (c, i) { c.activo(encendido && i === k); });
      if (deLaPersona && window.lcEvento) window.lcEvento('producto_visto', { producto: paneles[k].getAttribute('data-producto') });
    };
    opciones.forEach(function (op, k) {
      op.addEventListener('click', function () {
        var i = paneles.findIndex(function (pn) { return pn.getAttribute('data-producto') === op.getAttribute('data-producto'); });
        if (i > -1) ver(i, true);
      });
      // Con el teclado, las flechas pasan de un producto al otro.
      op.addEventListener('keydown', function (ev) {
        var mueve = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!mueve) return;
        ev.preventDefault();
        var n = (k + mueve + opciones.length) % opciones.length;
        opciones[n].click(); opciones[n].focus();
      });
    });
    ver(0, false);
    return { activo: function (si) { encendido = si; controles.forEach(function (c, i) { c.activo(si && i === actual); }); } };
  };
  articulos.forEach(function (a) { demosDe[a.getAttribute('data-actor')] = crearDemos(a); });

  // La cápsula se ve en toda la zona del actor. Cuando el CTA llega a la parte alta de la
  // pantalla, se va: ahí ya no se elige nada.
  var navActores = id('actores'), elCierre = id('cierre');
  if (conOjo && navActores && elCierre) {
    new IntersectionObserver(function (e) { navActores.classList.toggle('fuera', e[0].isIntersecting); }, { rootMargin: '0px 0px -72% 0px' }).observe(elCierre);
  }

  // Con todo listo, se elige el actor de entrada (el de ?para=, o el primero).
  if (tira && pastillas.length) {
    marca = document.createElement('span');
    marca.className = 'actores-marca';
    marca.setAttribute('aria-hidden', 'true');
    tira.insertBefore(marca, tira.firstChild);
    pastillas.forEach(function (b, k) {
      b.addEventListener('click', function () { elegir(claves[k], true); });
      // Con el teclado, las flechas pasan de un actor al siguiente.
      b.addEventListener('keydown', function (ev) {
        var mueve = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!mueve) return;
        ev.preventDefault();
        var n = (k + mueve + claves.length) % claves.length;
        elegir(claves[n], true);
        pastillas[n].focus();
      });
    });
    var pedido = null;
    try { pedido = new URLSearchParams(location.search).get('para'); } catch (e) {}
    if (claves.indexOf(pedido) > -1) yaEligio = true;
    // Sin ?para=, queda elegida la categoría de entrada (data-entrada en la cápsula) o la primera.
    var entrada = tira.getAttribute('data-entrada');
    elegir(claves.indexOf(pedido) > -1 ? pedido : claves.indexOf(entrada) > -1 ? entrada : claves[0], false);
    window.addEventListener('resize', function () { moverMarca(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moverMarca(true); });
  }

  // ── El problema y la solución: campos de puntos ────────────────────────────────────
  // Los dos bloques llevan de fondo el mismo campo de puntos. En el problema (data-modo
  // «caos») los puntos se mueven sin orden y cruzan interferencias. En la solución («orden»)
  // una línea coral barre el campo de izquierda a derecha y cada punto que alcanza se va a su
  // sitio en la retícula: el ruido, filtrado. No representan datos.
  var crearCampo = function (lienzo) {
    if (!lienzo.getContext) return;
    var orden = lienzo.getAttribute('data-modo') === 'orden', cc = lienzo.getContext('2d'), sec = lienzo.parentNode;
    var cw = 0, ch = 0, cdpr = 1, cVivo = false, cAnda = false, c0 = null, visto = false, pts = [], COLS = 24, FILAS = 10;
    var armar = function () {
      pts = [];
      // En pantallas anchas el campo va a la derecha del texto; en el teléfono, debajo.
      var movil = cw < 760, x0 = cw * (movil ? 0.06 : 0.38), x1 = cw * (movil ? 0.94 : 0.97), y0 = ch * (movil ? 0.58 : 0.16), y1 = ch * (movil ? 0.93 : 0.84);
      for (var i = 0; i < COLS; i++) for (var k = 0; k < FILAS; k++) {
        pts.push({ gx: x0 + (x1 - x0) * i / (COLS - 1), gy: y0 + (y1 - y0) * k / (FILAS - 1), rx: x0 - 50 + Math.random() * (x1 - x0 + 90), ry: movil ? y0 - 30 + Math.random() * (y1 - y0 + 60) : Math.random() * ch,
          f: Math.random() * 6.28, v: 0.5 + Math.random() * 1.5, r: 1 + Math.random() * 1.7, coral: Math.random() < 0.13 });
      }
    };
    var medirC = function () {
      var rc = sec.getBoundingClientRect();
      if (!rc.width) return false;
      cdpr = Math.min(window.devicePixelRatio || 1, 2); cw = rc.width; ch = rc.height;
      lienzo.width = Math.round(cw * cdpr); lienzo.height = Math.round(ch * cdpr);
      armar();
      return true;
    };
    var pintarC = function (ahora) {
      if (!cw && !medirC()) { cAnda = false; return; }
      if (c0 === null) c0 = ahora;
      var tc = quieto ? 9 : (ahora - c0) / 1000, entraC = quieto ? 1 : suave(tc / 1.2);
      cc.setTransform(cdpr, 0, 0, cdpr, 0, 0);
      cc.clearRect(0, 0, cw, ch);
      // La línea que barre (solo en «orden»): sale por la izquierda del campo y cruza hasta la derecha.
      var angosto = cw < 760, x0 = cw * (angosto ? 0.06 : 0.38), x1 = cw * (angosto ? 0.94 : 0.97), linea = orden ? x0 - 70 + (x1 - x0 + 200) * suave((tc - 0.5) / 3) : -9999;
      pts.forEach(function (pt) {
        var cxp = pt.rx + Math.sin(tc * pt.v + pt.f) * 18 + Math.sin(tc * pt.v * 2.3 + pt.f * 2) * 7;
        var cyp = pt.ry + Math.cos(tc * pt.v * 0.9 + pt.f) * 16 + Math.cos(tc * pt.v * 2.1 + pt.f) * 6;
        var alfaC = 0.22 + 0.6 * Math.abs(Math.sin(tc * pt.v * 1.7 + pt.f)), radio = pt.r;
        if (orden) {
          // Cuánto lleva ordenado este punto: empieza cuando la línea pasa por su sitio.
          var ya = suave((linea - pt.gx) / 110);
          cxp += (pt.gx - cxp) * ya; cyp += (pt.gy - cyp) * ya;
          alfaC += (0.72 + 0.26 * Math.sin(tc * 1.4 + pt.gx * 0.02 + pt.gy * 0.03) - alfaC) * ya;
          radio += (2.3 - radio) * ya;
        }
        cc.beginPath(); cc.arc(cxp, cyp, radio, 0, 6.2832);
        cc.fillStyle = 'rgba(' + (pt.coral ? '255,106,98' : '237,237,230') + ',' + (alfaC * entraC) + ')'; cc.fill();
      });
      if (!orden && !quieto) {
        // Interferencias: franjas que saltan de sitio varias veces por segundo.
        var salto = Math.floor(tc * 7);
        for (var b2 = 0; b2 < 4; b2++) {
          var az = Math.abs(Math.sin(salto * 12.9898 + b2 * 78.233) * 43758.5453) % 1, az2 = Math.abs(Math.sin(salto * 4.1 + b2 * 9.7) * 9631.77) % 1;
          cc.fillStyle = 'rgba(' + (b2 === 0 ? '255,106,98' : '237,237,230') + ',' + (0.05 + 0.1 * az2) + ')';
          cc.fillRect(cw * (0.36 + 0.3 * az2), ch * az, cw * (0.14 + 0.34 * az), 1 + Math.round(az2 * 5));
        }
      }
      if (orden && !quieto && linea < x1 + 60) {
        // La línea coral, con su resplandor.
        var brillo = cc.createLinearGradient(linea - 46, 0, linea, 0);
        brillo.addColorStop(0, 'rgba(255,106,98,0)'); brillo.addColorStop(1, 'rgba(255,106,98,.22)');
        cc.fillStyle = brillo; cc.fillRect(linea - 46, 0, 46, ch);
        cc.fillStyle = 'rgba(255,150,142,.95)'; cc.fillRect(linea, 0, 1.5, ch);
      }
      if (cAnda && !quieto) requestAnimationFrame(pintarC);
    };
    var arrancarC = function () {
      if (quieto) { requestAnimationFrame(pintarC); return; }
      if (cAnda || !cVivo) return;
      cAnda = true; requestAnimationFrame(pintarC);
    };
    if ('ResizeObserver' in window) new ResizeObserver(function () { cw = 0; if (medirC() && (quieto || !cAnda)) requestAnimationFrame(pintarC); }).observe(sec);
    alVer(sec, function (ver) {
      cVivo = ver;
      if (!ver) { cAnda = false; return; }
      // En la solución, el barrido empieza de nuevo cada vez que el bloque vuelve a la pantalla.
      if (orden && visto) c0 = null;
      visto = true;
      arrancarC();
    }, 0.2);
  };
  todos('canvas.campo').forEach(crearCampo);

  // ── 7. ENLACE: el carrusel ─────────────────────────────────────────────────────────
  // El carrusel de portadas (artículos, cartillas y videos). Se mueve solo, despacio, y da la
  // vuelta sin corte (las portadas se repiten una vez). Se detiene mientras el cursor está
  // encima o mientras se toca, y vuelve a andar poco después. Se arrastra y tiene flechas.
  var tomos = id('tomos');
  if (tomos) {
    var originales = todos('.tomo', tomos);
    if (!quieto) {
      originales.forEach(function (tm) { var copia = tm.cloneNode(true); copia.setAttribute('aria-hidden', 'true'); copia.classList.add('copia'); tomos.appendChild(copia); });
    }
    var vuelta = function () { return originales.length ? todos('.copia', tomos)[0].offsetLeft - originales[0].offsetLeft : 0; };
    var enPausa = false, tocando = false, aLaVistaT = false, andaT = false, despues = null, resto = 0;
    var darVuelta = function () { var v = vuelta(); if (v > 0 && tomos.scrollLeft >= v) tomos.scrollLeft -= v; };
    var pasoT = function () {
      if (!andaT) return;
      if (!enPausa && !tocando) { resto += 0.45; var entero = Math.floor(resto); if (entero) { tomos.scrollLeft += entero; resto -= entero; darVuelta(); } }
      requestAnimationFrame(pasoT);
    };
    var reanudar = function (ms) { clearTimeout(despues); despues = setTimeout(function () { enPausa = false; }, ms); };
    if (!quieto) {
      alVer(tomos, function (ver) { aLaVistaT = ver; if (ver && !andaT) { andaT = true; requestAnimationFrame(pasoT); } if (!ver) andaT = false; });
      tomos.addEventListener('pointerenter', function () { enPausa = true; clearTimeout(despues); });
      tomos.addEventListener('pointerleave', function () { reanudar(900); });
      tomos.addEventListener('touchstart', function () { enPausa = true; clearTimeout(despues); }, { passive: true });
      tomos.addEventListener('touchend', function () { reanudar(2600); }, { passive: true });
      tomos.addEventListener('scroll', darVuelta, { passive: true });
    }
    // Arrastrar con el ratón.
    var x0 = 0, s0 = 0;
    tomos.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse') return; tocando = true; x0 = ev.clientX; s0 = tomos.scrollLeft; tomos.classList.add('arrastra'); tomos.setPointerCapture(ev.pointerId); });
    tomos.addEventListener('pointermove', function (ev) { if (tocando) tomos.scrollLeft = s0 - (ev.clientX - x0); });
    var soltar = function () { tocando = false; tomos.classList.remove('arrastra'); };
    tomos.addEventListener('pointerup', soltar);
    tomos.addEventListener('pointercancel', soltar);
    // Las flechas avanzan una portada.
    var mover = function (sentido) {
      enPausa = true; reanudar(3200);
      var ancho = originales[0] ? originales[0].getBoundingClientRect().width + 16 : 320;
      tomos.scrollBy({ left: sentido * ancho, behavior: quieto ? 'auto' : 'smooth' });
    };
    if (id('tomos-antes')) id('tomos-antes').addEventListener('click', function () { if (tomos.scrollLeft < 8 && vuelta() > 0) tomos.scrollLeft += vuelta(); mover(-1); });
    if (id('tomos-despues')) id('tomos-despues').addEventListener('click', function () { mover(1); });
  }

  // ── 8. Precios: las tarjetas se inclinan hacia el cursor ───────────────────────────
  if (!quieto && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    todos('.plan.tarjeta').forEach(function (c) {
      c.addEventListener('pointermove', function (ev) {
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y) * 4).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
        c.style.setProperty('--mx', '-400px'); c.style.setProperty('--my', '-400px');
      });
    });
  }

  // ── 9. El párrafo grande y la cinta del catálogo ───────────────────────────────────
  // Cada palabra del párrafo va en su etiqueta para que el CSS la entinte al cruzar la pantalla.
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
  // La cinta: las tarjetas se repiten una vez para que la vuelta no tenga corte.
  var cinta = id('cinta');
  if (cinta && !quieto) {
    var pista = cinta.querySelector('.cinta-pista');
    todos(':scope > *', pista).forEach(function (tj) {
      var copia = tj.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      pista.appendChild(copia);
    });
    cinta.classList.add('corre');
  }

  todos('.hero-titulo, .titulo.t-l, .enlace-titulo, .cierre-titulo').forEach(partir);

  // ── 10. Entradas ───────────────────────────────────────────────────────────────────
  // Cada sección entra cuando llega a la pantalla: su línea se traza, su título sube palabra
  // por palabra y sus piezas llegan una tras otra (el CSS dice cómo; aquí se marca qué y
  // cuándo). Si cambia el actor, las secciones del actor nuevo entran otra vez.
  if (!quieto && conOjo) {
    // Qué piezas llegan en cada sección, en el orden en que llegan.
    var PIEZAS = '.hero-linea, .hero-lado > .bajada, .hero-lado > .hero-botones, .orbita, ' +
      '.demos-texto .ceja, .demos-texto .bajada, .demos-indice > li, .escena, ' +
      '.enlace-cab .ceja, .enlace-fila .bajada, .carrusel-flechas, .tomo:not(.copia), .enlace-nota, ' +
      '.villano .ceja, .villano .bajada, .solucion .ceja, .solucion .bajada, ' +
      '.modelo-int .ceja, .modelo-int .bajada, .financia-modelo, .modelo-extra, .financia, ' +
      '.precios-cab .ceja, .precios-cab > .boton, .plan, .planes-sostiene, .precios-nota, ' +
      '.cta-banda, .anillo';
    var secciones = todos('.hero, .zona, .seccion').filter(function (s) { return !s.closest('[hidden]:not(.actor)'); });
    var preparar = function (s) {
      // Las piezas de una sección son las suyas, no las de una sección que lleve dentro.
      var mias = function (el) { return el.closest('.hero, .seccion, .zona') === s; };
      var piezas = s.classList.contains('zona') ? todos('.quien-pregunta', s) : todos(PIEZAS, s).filter(mias);
      piezas.forEach(function (el, k) { el.classList.add('sube'); el.style.setProperty('--i', Math.min(k, 9)); });
      s.classList.add('entra');
      s._piezas = piezas;
    };
    // En precios, la cifra baja del precio regular al de fundador: se ve el descuento.
    var bajarPrecios = function (s) {
      todos('[data-plan]', s).forEach(function (el) {
        var plan = planes[el.getAttribute('data-plan')], cifra = el.querySelector('[data-p="preventa"]');
        if (!plan || !cifra || !(plan.regular > plan.preventa)) return;
        var t0 = null;
        var cuadro = function (t) {
          if (t0 === null) t0 = t;
          var avance = suave((t - t0 - 450) / 1500);
          cifra.textContent = enPesos(plan.regular - (plan.regular - plan.preventa) * avance);
          if (avance < 1) requestAnimationFrame(cuadro); else cifra.textContent = enPesos(plan.preventa);
        };
        requestAnimationFrame(cuadro);
      });
    };
    var ojoEntra = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var s = e.target;
        if (e.isIntersecting && !s.classList.contains('vista')) {
          s.classList.add('vista');
          if (s.id === 'suscripcion' && !s._contado) { s._contado = true; bajarPrecios(s); }
          // Al terminar, las piezas sueltan «sube» para recuperar sus propias transiciones.
          clearTimeout(s._fin);
          s._fin = setTimeout(function () { (s._piezas || []).forEach(function (el) { el.classList.remove('sube'); }); }, 2600);
        } else if (!e.isIntersecting && s.closest('.actor[hidden]')) {
          // Su actor dejó de verse: la próxima vez que se elija, vuelve a entrar.
          clearTimeout(s._fin);
          s.classList.remove('vista');
          (s._piezas || []).forEach(function (el) { el.classList.add('sube'); });
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    secciones.forEach(function (s) { preparar(s); ojoEntra.observe(s); });
    // Hace que una sección ya vista entre otra vez (por ejemplo, ENLACE al cambiar de versión).
    reentrar = function (s) {
      if (!s || !s._piezas) return;
      clearTimeout(s._fin);
      s.classList.remove('vista');
      s._piezas.forEach(function (el) { el.classList.add('sube'); });
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        var rc = s.getBoundingClientRect();
        if (rc.top < window.innerHeight * 0.88 && rc.bottom > 0) {
          s.classList.add('vista');
          s._fin = setTimeout(function () { s._piezas.forEach(function (el) { el.classList.remove('sube'); }); }, 2600);
        }
      }); });
    };
  }

  if (window.lcVista) window.lcVista('landing-consola');
})();
