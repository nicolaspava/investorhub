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

  // ── 4. El hero: cómo se desarrolla una audiencia ─────────────────────────────────
  // Un recorrido en siete etapas sobre un piso en perspectiva, de izquierda a derecha:
  //   01 obra (artista) · 02 campaña (gestor/a) · 03 contenido (periodista) ·
  //   04 descubre (audiencia) · 05 sigue (audiencia) · 06 en vivo (promotor/a) ·
  //   07 comunidad
  // La audiencia son puntos amarillos: no existe al principio, nace cuando el contenido
  // circula, crece cuando la gente sigue y va al vivo, y al final vuelve a la primera etapa:
  // la próxima obra ya tiene a quién llegarle. Cada etapa enciende su estación, dice quién la
  // mueve y muestra su pantalla en un equipo (monitor, portátil o teléfono) a la derecha.
  // El perfil elegido en la cápsula marca sus etapas («tu parte») y el recorrido empieza ahí.
  // Los TEXTOS DE LAS ETAPAS son de relleno: los reescribe Nicolás (objeto ETAPAS).
  //   op.caja, op.lienzo, op.equipos, op.paso · op.nodos [{clave, nombre, color}] · op.alTocar
  //   devuelve { elegir(clave), reenfocar() }
  var crearEscena = function (op) {
    var caja = op.caja, lienzo = op.lienzo, zonaEq = op.equipos, rotulo = op.paso;
    if (!caja || !lienzo || !lienzo.getContext) return { elegir: function () {}, reenfocar: function () {} };
    var ctx = lienzo.getContext('2d');
    var TINTA = [255, 255, 246], TINTA3 = [133, 133, 125], CORAL = [255, 106, 98], CIAN = [117, 230, 249], AMARILLO = [255, 195, 53];
    var FM = '"Geist Mono", ui-monospace, monospace', FT = '"Space Grotesk", sans-serif';
    var rgba = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
    var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var tramo = function (t, a, b) { return cl((t - a) / (b - a)); };
    var sale = function (x) { x = cl(x); return 1 - Math.pow(1 - x, 4); };
    var lerp = function (a, b, u) { return a + (b - a) * u; };
    var semilla = 9, az = function () { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    var color = {};
    op.nodos.forEach(function (n) { color[n.clave] = n.color; });

    // Las pantallas reales de la plataforma.
    var PANT = {
      perfil: { src: '/img/producto/perfil-escritorio.jpg', rec: [0, 0, 1800, 1125] },
      evento: { src: '/img/producto/evento.jpg', rec: [0, 0, 1400, 875] },
      movilCorto: { src: '/img/producto/movil-perfil.jpg', rec: [0, 250, 780, 1438] },
      carteleraMovil: { src: '/img/producto/guia-eventos.jpg', rec: [0, 0, 585, 1266] },
      contenidosMovil: { src: '/img/producto/guia-contenidos.jpg', rec: [0, 0, 585, 1266] },
      consola: { consola: true }
    };
    // Las etapas (RELLENO): quién la mueve (perfil), su texto, el equipo, la pantalla, lo que
    // se señala y cuánta audiencia hay al llegar a ella (de 0 a 1).
    var ETAPAS = [
      { k: 'artistas', n: 'Obra', t: 'La artista publica su obra y su página', d: 'monitor', p: 'perfil', m: [180, 410, 900, 280], r: 'su página', aud: 0 },
      { k: 'equipos', n: 'Campaña', t: 'Su gestor/a arma la campaña en La Consola', d: 'portatil', p: 'consola', aud: 0 },
      { k: 'medios', n: 'Contenido', t: 'Un/a periodista cuenta la historia', d: 'isla', p: 'contenidosMovil', m: [22, 838, 540, 430], r: 'publicación', aud: 0 },
      { k: 'publico', n: 'Descubre', t: 'La audiencia la descubre en la guía', d: 'muesca', p: 'carteleraMovil', m: [22, 838, 262, 440], r: 'cartelera', aud: 0.3 },
      { k: 'publico', n: 'Sigue', t: 'La sigue y recibe sus novedades', d: 'boton', p: 'movilCorto', m: [346, 1424, 306, 88], r: 'seguir', aud: 0.55 },
      { k: 'espacios', n: 'En vivo', t: 'Un/a promotor/a la lleva a una fecha en vivo', d: 'portatil', p: 'evento', m: [718, 354, 204, 50], r: 'entradas', aud: 0.8 },
      { k: 'comunidad', n: 'Comunidad', t: 'La comunidad crece y vuelve para lo que sigue', d: 'monitor', p: 'consola', aud: 1 }
    ];
    var DURA = 3.6;                  // segundos por etapa
    var TOTAL = 48;                  // puntos de audiencia cuando la comunidad está completa
    var ESPACIO = 1.05;              // distancia entre estaciones
    // Las estaciones: en fila, con una curva suave en profundidad.
    var est = ETAPAS.map(function (e, i) { return { X: (i - 3) * ESPACIO, Z: 0.35 * Math.sin(i * 0.9 + 0.4) }; });
    // Cada punto de audiencia: su lugar alrededor de la estación (en anillos) y su pulso.
    var gente = [];
    for (var g = 0; g < TOTAL; g++) gente.push({ a: g * 2.39996, r: 0.1 + 0.055 * Math.sqrt(g), f: 0.6 + az() * 0.8, ph: az() * 6.28, d: az() * 0.5 });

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
    var PITCH = 0.62, DIST = 8, yaw = 0;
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
      R = ancho ? [0, 0, W * 0.6, H - 64] : [0, 0, W, H * 0.48];
      yaw = 0.2; foco = 1; cx0 = 0; cy0 = 0;
      var ext = function () {
        var xs = [], ys = [];
        // Lo que ocupa el recorrido: las estaciones, sus rótulos de arriba y el arco de vuelta.
        est.forEach(function (s) { [0, 0.75].forEach(function (Y) { [-0.55, 0.6].forEach(function (dz) { var q = proyectar(s.X, Y, s.Z + dz); xs.push(q[0]); ys.push(q[1]); }); }); });
        var qa = proyectar(0, 1.3, -0.6); ys.push(qa[1]);
        return [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)];
      };
      var e = ext(); foco = Math.min((R[2] * (ancho ? 0.94 : 0.84)) / (e[1] - e[0]), (R[3] * 0.78) / (e[3] - e[2]));
      e = ext(); cx0 = R[0] + R[2] / 2 - (e[0] + e[1]) / 2; cy0 = R[1] + R[3] / 2 - (e[2] + e[3]) / 2;
      if (zonaEq) {
        zonaEq.style.left = (ancho ? W * 0.6 : 0) + 'px'; zonaEq.style.top = (ancho ? 0 : H * 0.48) + 'px';
        zonaEq.style.width = (ancho ? W * 0.4 : W) + 'px'; zonaEq.style.height = (ancho ? H - 64 : H * 0.52 - 70) + 'px';
      }
      medirEquipos();
      return true;
    };
    var esfera = function (x, y, r, c, a, brillo) {
      if (a <= 0.01 || r <= 0) return;
      if (brillo > 0.01) { var g0 = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g0.addColorStop(0, rgba(c, 0.32 * brillo * a)); g0.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill(); }
      var claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.7); }), oscuro = c.map(function (v) { return Math.round(v * 0.25); });
      var gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      gr.addColorStop(0, rgba(claro, a)); gr.addColorStop(0.45, rgba(c, a)); gr.addColorStop(1, rgba(oscuro, a));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    };
    var texto = function (s, x, y, fuente, c, a, alin, esp) {
      if (a <= 0.01 || !s) return;
      ctx.font = fuente; ctx.textAlign = alin || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgba(c, a);
      if ('letterSpacing' in ctx) ctx.letterSpacing = (esp == null ? 1 : esp) + 'px';
      ctx.fillText(s, x, y);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    };
    // Un disco sobre el piso (una estación), visto en perspectiva.
    var disco = function (X, Z, rad, c, a, lleno) {
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) { var an = i / 40 * 6.2832, q = proyectar(X + Math.cos(an) * rad, 0, Z + Math.sin(an) * rad); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
      ctx.closePath();
      if (lleno) { ctx.fillStyle = rgba(c, lleno * a); ctx.fill(); }
      ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 1; ctx.stroke();
    };
    // Dónde queda el punto g de la audiencia en la etapa i (alrededor de su estación).
    var lugar = function (gi, i, t) {
      var p = gente[gi], s = est[i], abre = i === 6 ? 1.5 : 1;
      return [s.X + Math.cos(p.a) * p.r * abre, 0.06 + 0.03 * Math.sin(t * p.f + p.ph), s.Z + Math.sin(p.a) * p.r * abre * 0.8];
    };
    var cuantos = function (i) { return Math.round(TOTAL * ETAPAS[i].aud); };

    var elegido = 'publico', ahora0 = null, tPaso0 = 0, andando = false, aLaVista = false, yaSeVio = false, pasoActual = null;
    var suyas = function (i) { return ETAPAS[i].k === elegido; };
    var aplicar = function (ip) {
      var et = ETAPAS[ip];
      if (pasoActual === et) return;
      pasoActual = et;
      Object.keys(eqs).forEach(function (d) { eqs[d].classList.toggle('activo', d === et.d); });
      if (eqs[et.d]) ajustar(eqs[et.d], PANT[et.p], et);
      if (rotulo) {
        rotulo.innerHTML = '<span class="paso-num">' + ('0' + (ip + 1)).slice(-2) + ' / 07</span><b>' + et.t + '</b>' + (suyas(ip) ? '<span class="paso-tu">tu parte</span>' : '') +
          '<span class="paso-rayas">' + ETAPAS.map(function (x, k) { return '<i class="' + (k === ip ? 'on' : '') + (suyas(k) ? ' tuya' : '') + '"></i>'; }).join('') + '</span>';
        rotulo.classList.remove('entra-paso'); void rotulo.offsetWidth; rotulo.classList.add('entra-paso');
      }
    };

    var dibujar = function (ahora) {
      if (!W && !medir()) { andando = false; return; }
      if (ahora0 === null) ahora0 = ahora;
      var t = quieto ? 9 : (ahora - ahora0) / 1000, n = ETAPAS.length;
      var tp = Math.max(0, t - tPaso0), ip = quieto ? n - 1 : Math.floor(tp / DURA) % n, tD = quieto ? 3 : tp - Math.floor(tp / DURA) * DURA;
      aplicar(ip);
      var entra = quieto ? 1 : sale(tramo(t, 0, 1));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // El piso: líneas finas que se apagan hacia el fondo.
      ctx.lineWidth = 1;
      for (var x = -4; x <= 4; x += 1) { var a1 = proyectar(x * ESPACIO, 0, 1.4), b1 = proyectar(x * ESPACIO, 0, -1.4), gl = ctx.createLinearGradient(a1[0], a1[1], b1[0], b1[1]); gl.addColorStop(0, rgba(TINTA, 0.06 * entra)); gl.addColorStop(1, rgba(TINTA, 0)); ctx.strokeStyle = gl; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); }
      [-1, 0, 1].forEach(function (z) { var a2 = proyectar(-4 * ESPACIO, 0, z), b2 = proyectar(4 * ESPACIO, 0, z); ctx.strokeStyle = rgba(TINTA, 0.04 * entra); ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); });

      // El camino: une las estaciones; lo recorrido va en coral y lo que falta, tenue.
      var camino = [];
      for (var s = 0; s < n - 1; s++) for (var u = 0; u <= 12; u++) { var w = u / 12; camino.push([lerp(est[s].X, est[s + 1].X, w), 0, lerp(est[s].Z, est[s + 1].Z, w) + 0.08 * Math.sin(w * Math.PI) * (s % 2 ? 1 : -1), s + w]); }
      var avance = ip + sale(tramo(tD, 0, 1.2));
      ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (var c = 1; c < camino.length; c++) {
        var A = proyectar(camino[c - 1][0], 0, camino[c - 1][2]), B = proyectar(camino[c][0], 0, camino[c][2]), hecho = camino[c][3] <= avance;
        ctx.strokeStyle = hecho ? rgba(CORAL, 0.75 * entra) : rgba(TINTA, 0.12 * entra);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      // La señal que avanza por el camino hasta la etapa nueva.
      if (!quieto && ip > 0 && tD < 1.2) {
        var pos = (ip - 1) + sale(tramo(tD, 0, 1.2)), seg = Math.min(n - 2, Math.floor(pos)), fr = pos - seg;
        var q0 = proyectar(lerp(est[seg].X, est[seg + 1].X, fr), 0.05, lerp(est[seg].Z, est[seg + 1].Z, fr));
        esfera(q0[0], q0[1], 3, CIAN, entra, 1);
      }

      // Las estaciones: un disco en el piso con el color de quien la mueve; la actual, más viva.
      ETAPAS.forEach(function (et, i) {
        var s = est[i], c2 = et.k === 'comunidad' ? AMARILLO : (color[et.k] || TINTA), act = i === ip, pasada = i < ip, mia = suyas(i);
        var a = entra * (act ? 1 : pasada ? 0.7 : 0.4);
        disco(s.X, s.Z, act ? 0.3 : 0.24, act ? c2 : TINTA, a * (act ? 0.9 : 0.35), act ? 0.12 : 0);
        if (act && !quieto) { var o = (tD * 0.6) % 1; disco(s.X, s.Z, 0.3 + 0.35 * o, c2, entra * 0.5 * (1 - o), 0); }
        if (mia) disco(s.X, s.Z, 0.38, CORAL, entra * 0.7, 0);
        // Quien mueve la etapa: una esfera de su color (en la audiencia, son los puntos).
        if (et.k !== 'publico' && et.k !== 'comunidad') { var qa = proyectar(s.X, 0.2, s.Z); esfera(qa[0], qa[1], 0.17 * qa[2], c2, a, act ? 0.9 : 0); }
        // El rótulo: número y nombre arriba; quién, abajo.
        // En pantallas angostas, los rótulos van en dos alturas para que no se monten.
        var chico = W < 600, qt = proyectar(s.X, chico && i % 2 ? 1.15 : 0.62, s.Z), qb = proyectar(s.X, 0, s.Z + 0.42);
        texto(('0' + (i + 1)).slice(-2), qt[0], qt[1] - (chico ? 14 : 18), '500 ' + (chico ? 8.5 : 10) + 'px ' + FM, act ? CIAN : TINTA3, entra * (act ? 1 : 0.7), 'center');
        texto(et.n.toUpperCase(), qt[0], qt[1] - 3, '600 ' + (chico ? 9 : 11) + 'px ' + FM, act ? TINTA : TINTA3, entra * (act ? 1 : 0.75), 'center');
        if (!chico || act) texto(et.k === 'comunidad' ? 'todos' : (op.nodos.filter(function (x) { return x.clave === et.k; })[0] || {}).nombre, qb[0], qb[1] + 14, '500 ' + (chico ? 8.5 : 10) + 'px ' + FM, mia ? CORAL : TINTA3, entra * (act || mia ? 1 : 0.55), 'center');
      });

      // La audiencia: los puntos llegan desde la etapa anterior (los nuevos, desde el contenido).
      var ahoraN = cuantos(ip), antesN = ip > 0 ? cuantos(ip - 1) : 0;
      var lista = [];
      for (var gi = 0; gi < ahoraN; gi++) {
        var p = gente[gi], dest = lugar(gi, ip, t), orig;
        if (gi < antesN) orig = lugar(gi, ip - 1, t);
        else { var sc = est[2]; orig = [sc.X, 0.3, sc.Z]; }
        var u2 = quieto ? 1 : sale(tramo(tD, 0.25 + p.d, 1.4 + p.d));
        var alto = Math.sin(u2 * Math.PI) * 0.35;
        var P3 = [lerp(orig[0], dest[0], u2), lerp(orig[1], dest[1], u2) + alto, lerp(orig[2], dest[2], u2)];
        var nuevo = gi >= antesN;
        lista.push({ q: proyectar(P3[0], P3[1], P3[2]), a: entra * (nuevo ? cl(u2 * 3) : 1) });
      }
      lista.sort(function (a, b) { return b.q[3] - a.q[3]; });
      lista.forEach(function (o) { esfera(o.q[0], o.q[1], 0.055 * o.q[2], AMARILLO, o.a, 0.3); });
      // En la comunidad, una parte vuelve en arco a la primera etapa: la próxima obra.
      if (ip === n - 1) {
        var vu = sale(tramo(tD, 1.4, 2.6)), s0 = est[0], s6 = est[6];
        if (vu > 0) {
          ctx.setLineDash([4, 6]); ctx.strokeStyle = rgba(CORAL, 0.7 * entra); ctx.lineWidth = 1.4; ctx.beginPath();
          for (var k = 0; k <= 40 * vu; k++) { var uu = k / 40, X = lerp(s6.X, s0.X, uu), Z = lerp(s6.Z, s0.Z, uu) - 0.6 * Math.sin(uu * Math.PI), Y = 1.1 * Math.sin(uu * Math.PI), q = proyectar(X, Y, Z); if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
          ctx.stroke(); ctx.setLineDash([]);
          for (var v = 0; v < 6 && !quieto; v++) {
            var uv = ((tD - 1.6) * 0.45 + v / 6) % 1; if (tD < 1.6) break;
            var qv = proyectar(lerp(s6.X, s0.X, uv), 1.1 * Math.sin(uv * Math.PI), lerp(s6.Z, s0.Z, uv) - 0.6 * Math.sin(uv * Math.PI));
            esfera(qv[0], qv[1], 0.04 * qv[2], AMARILLO, entra, 0.4);
          }
          var qm = proyectar((s0.X + s6.X) / 2, 1.25, (s0.Z + s6.Z) / 2 - 0.6);
          texto('VUELVE PARA LA PRÓXIMA OBRA', qm[0], qm[1] - 6, '600 ' + (W < 600 ? 8.5 : 10) + 'px ' + FM, CORAL, entra * vu, 'center');
        }
      }

      // La línea coral, curva, de la estación actual al equipo.
      var el = eqs[ETAPAS[ip].d];
      if (el && el.classList.contains('activo')) {
        var cr = caja.getBoundingClientRect(), er = el.querySelector('.eq-pantalla').getBoundingClientRect();
        var qs = proyectar(est[ip].X, 0.3, est[ip].Z), al = entra * cl((tD - 0.4) / 0.5) * cl((DURA - tD) / 0.4);
        if (al > 0.01 && er.width) {
          var x2 = ancho ? er.left - cr.left : er.left - cr.left + er.width / 2, y2 = ancho ? er.top - cr.top + er.height * 0.4 : er.top - cr.top;
          var x1 = qs[0], y1 = qs[1] - 0.35 * qs[2], pts = [];
          for (var i2 = 0; i2 <= 30; i2++) {
            var u3 = i2 / 30, w3 = 1 - u3, mx = ancho ? (x1 + x2) / 2 : x1, my = ancho ? y1 - 40 : (y1 + y2) / 2, nx = ancho ? (x1 + x2) / 2 : x2, ny = ancho ? y2 : (y1 + y2) / 2;
            pts.push([w3 * w3 * w3 * x1 + 3 * w3 * w3 * u3 * mx + 3 * w3 * u3 * u3 * nx + u3 * u3 * u3 * x2, w3 * w3 * w3 * y1 + 3 * w3 * w3 * u3 * my + 3 * w3 * u3 * u3 * ny + u3 * u3 * u3 * y2]);
          }
          var hasta = Math.round(30 * sale(tramo(tD, 0.4, 1.2)));
          ctx.strokeStyle = rgba(CORAL, 0.75 * al); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (var i3 = 1; i3 <= hasta; i3++) ctx.lineTo(pts[i3][0], pts[i3][1]);
          ctx.stroke();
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
    // Tocar una estación lleva el recorrido a esa etapa.
    var cerca = function (ev) {
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = -1, menor = 40;
      est.forEach(function (s, i) { var q = proyectar(s.X, 0.2, s.Z), d = Math.hypot(x - q[0], y - q[1]); if (d < menor) { menor = d; mejor = i; } });
      return mejor;
    };
    lienzo.addEventListener('pointermove', function (ev) { lienzo.style.cursor = cerca(ev) > -1 ? 'pointer' : ''; });
    lienzo.addEventListener('click', function (ev) {
      var i = cerca(ev);
      if (i < 0) return;
      tPaso0 = (ahora0 === null ? 0 : (performance.now() - ahora0) / 1000) - i * DURA; pasoActual = null; pedir();
    });
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(function () { W = 0; if (medir()) { if (pasoActual && eqs[pasoActual.d]) ajustar(eqs[pasoActual.d], PANT[pasoActual.p], pasoActual); pedir(); } }).observe(caja);
    Object.keys(eqs).forEach(function (d) { var im = eqs[d].querySelector('img'); im.addEventListener('load', function () { if (pasoActual && pasoActual.d === d) ajustar(eqs[d], PANT[pasoActual.p], pasoActual); }); });
    alVer(caja, function (ver) {
      aLaVista = ver;
      if (!ver) { andando = false; return; }
      if (!yaSeVio) tPaso0 = 0;
      yaSeVio = true;
      arrancar();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { pedir(); });
    // Al elegir un perfil, el recorrido salta a su primera etapa.
    var aSuEtapa = function () {
      var i = 0; ETAPAS.some(function (e, k) { if (e.k === elegido) { i = k; return true; } return false; });
      tPaso0 = (ahora0 === null ? 0 : (performance.now() - ahora0) / 1000) - i * DURA; pasoActual = null;
    };
    return {
      elegir: function (clave) { if (clave !== elegido) { elegido = clave; aSuEtapa(); } pedir(); },
      reenfocar: function () { if (!quieto) { aSuEtapa(); arrancar(); } }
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

  // El vidrio de la cápsula, con refracción: su borde dobla lo que pasa por detrás, como una
  // lente. Es un filtro SVG de desplazamiento dentro de backdrop-filter; solo lo dibujan
  // Chrome y Edge. En Safari y Firefox queda el esmerilado del CSS, que es el respaldo.
  // (La misma técnica, suelta y explicada, está en ~/dev/vidrio-refraccion.)
  (function () {
    if (!tira || !('chrome' in window) || !(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#x) blur(1px)'))) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
    svg.innerHTML = '<filter id="lente-capsula" x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="1" height="1" result="mapa" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="mapa" scale="0.1" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(svg);
    var mapa = svg.querySelector('feImage'), mueve = svg.querySelector('feDisplacementMap');
    var medirLente = function () {
      var w = Math.round(tira.offsetWidth), h = Math.round(tira.offsetHeight);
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
    medirLente();
    tira.style.backdropFilter = 'url(#lente-capsula) blur(5px) saturate(170%) brightness(.72)';
    tira.classList.add('con-lente');
    if ('ResizeObserver' in window) new ResizeObserver(medirLente).observe(tira);
  })();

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
  // Los campos de puntos quedaron guardados (el CSS los oculta): su lugar lo tomó el átomo.
  todos('canvas.campo').forEach(function (cv) { if (cv.offsetParent !== null) crearCampo(cv); });

  // ── El átomo: del ruido al enfoque ─────────────────────────────────────────────────
  // «Filtramos el ruido», dibujado. Un átomo (un núcleo coral y cinco cosas que lo orbitan)
  // acompaña la lectura desde «El problema» hasta «La solución»: se queda cerca del centro
  // de la pantalla mientras se baja. Entre los dos bloques hay una línea, el filtro. Lo que
  // está por encima de la línea se ve sin filtrar: borroso, con motas, con las órbitas rotas
  // y las cosas dando tumbos, cada una con el nombre de un ruido. Lo que ya cruzó la línea
  // queda enfocado: órbitas limpias, electrones cian y el nombre de lo que La Curaduría
  // ordena. El átomo se filtra de abajo hacia arriba a medida que cruza.
  // Cada perfil tiene sus cinco ruidos y sus cinco soluciones (RELLENO: los escribe Nicolás).
  (function () {
    var zonaA = id('quien');
    if (!zonaA || !document.createElement('canvas').getContext) return;
    var COSAS = {
      publico: { ruido: ['publicidad', 'algoritmo', 'scroll infinito', 'eventos repetidos', 'notificaciones'], orden: ['cartelera', 'mapa', 'radio', 'revista', 'lo que sigues'] },
      artistas: { ruido: ['algoritmo', 'publicar a diario', 'mensajes sueltos', 'hojas de cálculo', 'fechas perdidas'], orden: ['tu página', 'campañas', 'prensa', 'fechas', 'comunidad'] },
      equipos: { ruido: ['chats', 'hojas de cálculo', 'correos', 'redes', 'cifras regadas'], orden: ['un panel', 'campañas', 'calendario', 'contactos', 'cifras'] },
      espacios: { ruido: ['algoritmo', 'flyers perdidos', 'pauta', 'grupos de chat', 'boletería suelta'], orden: ['cartelera', 'mapa', 'campañas', 'artistas', 'comunidad'] },
      medios: { ruido: ['mil cuentas', 'comunicados', 'algoritmo', 'enlaces rotos', 'rumores'], orden: ['catálogo', 'perfiles', 'agenda', 'tu firma', 'audiencia'] }
    };
    var COLOR = [[255, 195, 53], [117, 230, 249], [255, 124, 152], [0, 170, 116], [237, 237, 230]];
    var CORAL_A = [255, 106, 98], CIAN_A = [117, 230, 249], TINTA_A = [255, 255, 246], GRIS_A = [133, 133, 125];
    var rgbaA = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
    var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var liso = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var capa = document.createElement('canvas');
    capa.className = 'atomo-capa'; capa.setAttribute('aria-hidden', 'true');
    zonaA.appendChild(capa);
    var cx2 = capa.getContext('2d');
    // Las órbitas: radio, inclinación y giro de cada anillo; y en cuál va cada cosa.
    var ANILLOS = [{ r: 0.42, inc: 1.12, giro: -0.35 }, { r: 0.68, inc: 1.2, giro: 0.5 }, { r: 0.92, inc: 1.05, giro: -0.1 }];
    var cosas = [0, 1, 1, 2, 2].map(function (an, i) { return { an: an, a0: i * 2.4 + 0.6, v: (0.34 - an * 0.08) * (i % 2 ? 1 : -1), f: 0.7 + i * 0.23, ph: i * 1.7 }; });
    var motas = [];
    for (var m = 0; m < 110; m++) motas.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 2.2, f: 0.5 + Math.random() * 1.5, ph: Math.random() * 6.28, coral: Math.random() < 0.15 });
    var Wc = 0, Hc = 0, dprA = 1, vivo = false, anda = false, visibles = 0;
    document.addEventListener('lc:actor', function () { if (quieto) pedirA(); });
    // La línea del filtro, al principio de cada «solución».
    todos('.solucion', zonaA).forEach(function (s) { var l = document.createElement('div'); l.className = 'filtro-linea'; l.setAttribute('aria-hidden', 'true'); l.innerHTML = '<span>filtro</span>'; s.insertBefore(l, s.firstChild); });

    var esferaA = function (x, y, r, c, enfoque) {
      // Sin filtrar: una mancha suave. Enfocada: una esfera con luz y sombra.
      if (enfoque < 0.98) { var g0 = cx2.createRadialGradient(x, y, 0, x, y, r * 2.4); g0.addColorStop(0, rgbaA(c, 0.5 * (1 - enfoque))); g0.addColorStop(1, rgbaA(c, 0)); cx2.fillStyle = g0; cx2.beginPath(); cx2.arc(x, y, r * 2.4, 0, 6.2832); cx2.fill(); }
      if (enfoque > 0.02) {
        var claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.7); }), oscuro = c.map(function (v) { return Math.round(v * 0.25); });
        var g = cx2.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
        g.addColorStop(0, rgbaA(claro, enfoque)); g.addColorStop(0.45, rgbaA(c, enfoque)); g.addColorStop(1, rgbaA(oscuro, enfoque));
        cx2.fillStyle = g; cx2.beginPath(); cx2.arc(x, y, r, 0, 6.2832); cx2.fill();
      }
    };
    var pintarA = function (ms) {
      // Los dos bloques del perfil que se ve, y dónde va el átomo en la página.
      var prob = zonaA.querySelector('.actor:not([hidden]) .villano'), sol = zonaA.querySelector('.actor:not([hidden]) .solucion');
      if (!prob || !sol) { anda = false; return; }
      var rz = zonaA.getBoundingClientRect(), rp = prob.getBoundingClientRect(), rs = sol.getBoundingClientRect();
      var angosto = window.innerWidth < 900, marco = prob.querySelector('.marco').getBoundingClientRect();
      var w = angosto ? Math.min(marco.width, 380) : Math.min(marco.width * 0.5, 600), h = angosto ? 330 : 540;
      if (w !== Wc || h !== Hc) { Wc = w; Hc = h; dprA = Math.min(window.devicePixelRatio || 1, 2); capa.width = Math.round(w * dprA); capa.height = Math.round(h * dprA); capa.style.width = w + 'px'; capa.style.height = h + 'px'; }
      // En pantallas anchas va a la derecha del texto. En angostas, al final del problema y al
      // principio de la solución (su texto va abajo): así cruza el filtro sin pasar sobre el texto.
      var yP = angosto ? rp.bottom - h * 0.5 - 8 : rp.top + rp.height / 2, yS = angosto ? rs.top + h * 0.5 + 16 : rs.top + rs.height / 2;
      var yA = quieto ? yS : Math.max(yP, Math.min(yS, window.innerHeight * 0.52));
      var izq = angosto ? marco.left + (marco.width - w) / 2 : marco.right - w;
      capa.style.transform = 'translate3d(' + (izq - rz.left) + 'px,' + (yA - h / 2 - rz.top) + 'px,0)';
      var filtro = rs.top - (yA - h / 2);       // la línea del filtro, dentro del lienzo
      // Cuánto se ha filtrado un punto según su altura (0 sin filtrar, 1 enfocado).
      var enf = function (y) { return quieto ? 1 : liso((y - filtro) / 70 + 0.5); };
      var t = quieto ? 3 : ms / 1000, cx = w / 2, cy = h / 2, U = Math.min(w, h) * (angosto ? 0.36 : 0.36), L = COSAS[document.documentElement.getAttribute('data-actor')] || COSAS.publico;
      cx2.setTransform(dprA, 0, 0, dprA, 0, 0);
      cx2.clearRect(0, 0, w, h);

      // Las motas del ruido: solo por encima del filtro.
      motas.forEach(function (mo) {
        var mx = (mo.x + 0.02 * Math.sin(t * mo.f + mo.ph)) * w, my = (mo.y + 0.02 * Math.cos(t * mo.f * 0.8 + mo.ph)) * h, a = (1 - enf(my)) * (0.35 + 0.45 * Math.abs(Math.sin(t * 2 * mo.f + mo.ph)));
        var lejos = Math.hypot(mx - cx, my - cy) / (U * 1.5);
        a *= cl(1.25 - lejos);
        if (a < 0.02) return;
        cx2.fillStyle = rgbaA(mo.coral ? CORAL_A : TINTA_A, a); cx2.beginPath(); cx2.arc(mx, my, mo.r, 0, 6.2832); cx2.fill();
      });

      // Un punto de un anillo: en limpio, sobre su elipse; sin filtrar, la órbita tiembla.
      var enAnillo = function (an, ang, tiembla) {
        var A = ANILLOS[an], rr = A.r * U * (1 + tiembla * 0.16 * Math.sin(ang * 5 + t * 2.3 + an));
        var x0 = Math.cos(ang) * rr, y0 = Math.sin(ang) * rr * Math.cos(A.inc), cg = Math.cos(A.giro), sg = Math.sin(A.giro);
        return [cx + x0 * cg - y0 * sg + tiembla * 9 * Math.sin(ang * 9 + t * 3), cy + x0 * sg + y0 * cg + tiembla * 9 * Math.cos(ang * 7 - t * 2.6), Math.sin(ang)];
      };
      // Los anillos, por tramos: cada tramo decide si ya cruzó el filtro.
      cx2.lineWidth = 1;
      ANILLOS.forEach(function (A, an) {
        var antes = null;
        for (var s = 0; s <= 90; s++) {
          var ang = s / 90 * 6.2832, base = enAnillo(an, ang, 0), e = enf(base[1]), pt = enAnillo(an, ang, 1 - e);
          if (antes) { cx2.strokeStyle = rgbaA(TINTA_A, 0.07 + 0.25 * e - (1 - e) * 0.03 * Math.sin(ang * 11 + t * 4)); cx2.beginPath(); cx2.moveTo(antes[0], antes[1]); cx2.lineTo(pt[0], pt[1]); cx2.stroke(); }
          antes = pt;
        }
      });

      // Las cosas que orbitan, de atrás para adelante, con el núcleo en medio.
      var lista = cosas.map(function (co, i) {
        var ang = co.a0 + t * co.v, base = enAnillo(co.an, ang, 0), e = enf(base[1]);
        // Sin filtrar, la cosa se sale de su órbita y da tumbos.
        var x = base[0] + (1 - e) * 26 * Math.sin(t * co.f * 2.1 + co.ph), y = base[1] + (1 - e) * 20 * Math.cos(t * co.f * 1.7 + co.ph * 2);
        return { i: i, x: x, y: y, z: base[2], e: e, co: co };
      });
      var eN = enf(cy);
      var dibujarCosa = function (o) {
        var r = (9 + 3 * o.z) * (angosto ? 0.85 : 1);
        // La conexión con el núcleo: blanca, y solo cuando ya está enfocada.
        if (o.e > 0.05) { cx2.strokeStyle = rgbaA(TINTA_A, 0.22 * o.e * eN); cx2.lineWidth = 1; cx2.beginPath(); cx2.moveTo(cx, cy); cx2.lineTo(o.x, o.y); cx2.stroke(); }
        esferaA(o.x, o.y, r, COLOR[o.i], o.e);
        // Los electrones: dos puntos cian que giran alrededor, cuando hay orden.
        if (o.e > 0.3) for (var k = 0; k < 2; k++) { var ae = t * (1.6 + k * 0.5) + o.i + k * 3.14; cx2.fillStyle = rgbaA(CIAN_A, o.e); cx2.beginPath(); cx2.arc(o.x + Math.cos(ae) * (r + 7), o.y + Math.sin(ae) * (r + 7) * 0.55, 1.7, 0, 6.2832); cx2.fill(); }
        // El nombre: el del ruido arriba del filtro (gris, tembloroso); el del orden, abajo.
        var derecha = o.x >= cx, tam = angosto ? 10.5 : 12;
        // Si el nombre no cabe de su lado, pasa al otro: nunca se corta contra el borde.
        cx2.font = '600 ' + tam + 'px "Geist Mono", ui-monospace, monospace';
        var anchoT = Math.max(cx2.measureText(L.ruido[o.i]).width, cx2.measureText(L.orden[o.i]).width) + r + 14;
        if (derecha && o.x + anchoT > w) derecha = false; else if (!derecha && o.x - anchoT < 0) derecha = true;
        var tx = o.x + (derecha ? r + 10 : -r - 10);
        cx2.textAlign = derecha ? 'left' : 'right'; cx2.textBaseline = 'middle';
        if (o.e < 0.95) { cx2.font = '500 ' + tam + 'px "Geist Mono", ui-monospace, monospace'; cx2.fillStyle = rgbaA(GRIS_A, (1 - o.e) * (0.55 + 0.35 * Math.sin(t * 5 + o.i))); cx2.fillText(L.ruido[o.i], tx + 2 * Math.sin(t * 9 + o.i), o.y + 2 * Math.cos(t * 7 + o.i)); }
        if (o.e > 0.05) { cx2.font = '600 ' + tam + 'px "Geist Mono", ui-monospace, monospace'; cx2.fillStyle = rgbaA(TINTA_A, o.e); cx2.fillText(L.orden[o.i], tx, o.y); }
      };
      lista.filter(function (o) { return o.z < 0; }).sort(function (a, b) { return a.z - b.z; }).forEach(dibujarCosa);
      esferaA(cx, cy, U * 0.17, CORAL_A, eN);
      lista.filter(function (o) { return o.z >= 0; }).sort(function (a, b) { return a.z - b.z; }).forEach(dibujarCosa);
      if (anda && !quieto) requestAnimationFrame(pintarA);
    };
    var pedirA = function () { if (quieto || !anda) requestAnimationFrame(pintarA); };
    var arrancarA = function () {
      if (quieto) { requestAnimationFrame(pintarA); return; }
      if (anda || !vivo) return;
      anda = true; requestAnimationFrame(pintarA);
    };
    // Solo corre mientras se ve alguno de los dos bloques.
    todos('.villano, .solucion', zonaA).forEach(function (s) {
      var ve = false;
      alVer(s, function (v) { if (v === ve) return; ve = v; visibles += v ? 1 : -1; vivo = visibles > 0; capa.classList.toggle('visible', vivo); if (vivo) arrancarA(); else anda = false; }, 0.01);
    });
    if (quieto) window.addEventListener('resize', pedirA);
  })();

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
    var PIEZAS = '.hero-linea, .hero-lado > .bajada, .hero-lado > .hero-botones, .producto, .orbita, .recorrido-b .ceja, ' +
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
