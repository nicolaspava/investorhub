/* La Curaduría · landing de La Consola (/consola). Todo el comportamiento de la página.
   1. Menú del índice en pantallas angostas.
   2. Variables comerciales (estudio-config.js) y precios.
   3. Simulador de retorno, en una capa que se abre encima de la página.
   4. El mapa del hero: la cadena de valor de la música (los cinco agentes, lo que fluye entre
      ellos y la escena local al centro).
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

  // ── 4. El mapa del hero: la cadena de valor de la música ───────────────────────────
  // Un mapa del sistema. Los cinco agentes (artistas, gestores, promotores, periodistas y
  // audiencia) alrededor de la escena local. Las flechas dicen qué pasa de uno a otro (obra,
  // fechas, experiencias, entradas, historias, comunidad…) y unas luces las recorren en su
  // sentido; cada agente, además, se conecta con la escena local (líneas blancas punteadas).
  // Todo el circuito sirve a lo mismo: audiencias sostenibles y buen arte.
  // Al entrar está desenfocado y con ruido; un anillo de enfoque gira y lo filtra. El agente
  // elegido se enciende con sus flujos (y sus rótulos); los demás quedan a media luz.
  //   op.caja, op.lienzo · op.nodos [{clave, nombre, color}] · op.alTocar(nodo)
  //   devuelve { elegir(clave), reenfocar() }
  var crearMapa = function (op) {
    var caja = op.caja, lienzo = op.lienzo;
    if (!caja || !lienzo || !lienzo.getContext) return { elegir: function () {}, reenfocar: function () {} };
    var ctx = lienzo.getContext('2d');
    // Dónde va cada agente (de 0 a 1 en el lienzo cuadrado): un pentágono alrededor del centro.
    var SITIO = { artistas: [0.5, 0.15], equipos: [0.87, 0.4], espacios: [0.73, 0.83], publico: [0.27, 0.83], medios: [0.13, 0.4] };
    // Lo que fluye: de quién a quién, qué, y cuánto se curva la línea (para que no se crucen).
    var FLUJOS = [
      ['artistas', 'equipos', 'obra', 0.16], ['equipos', 'espacios', 'fechas', 0.16], ['espacios', 'publico', 'experiencias', 0.16],
      ['publico', 'medios', 'conversación', 0.16], ['medios', 'artistas', 'difusión', 0.16],
      ['artistas', 'medios', 'historias', -0.12], ['medios', 'publico', 'reseñas', -0.12], ['publico', 'espacios', 'entradas', -0.12],
      ['espacios', 'equipos', 'cachet', -0.12], ['equipos', 'artistas', 'carrera', -0.12],
      ['publico', 'artistas', 'comunidad', 0.08]
    ];
    var nodos = op.nodos.map(function (n) { return { clave: n.clave, nombre: n.nombre, color: n.color, luz: 0, x: 0, y: 0 }; });
    var porClave = {};
    nodos.forEach(function (n) { porClave[n.clave] = n; });
    var flujos = FLUJOS.filter(function (f) { return porClave[f[0]] && porClave[f[1]]; }).map(function (f, k) {
      return { de: porClave[f[0]], a: porClave[f[1]], que: f[2], curva: f[3], luz: 0, fase: (k * 0.37) % 1, vel: 0.18 + (k % 3) * 0.04 };
    });
    var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, U = 0, elegido = null, tInicio = null, tAntes = null, andando = false, aLaVista = false, yaSeVio = false;
    var ruido = [];
    var medir = function () {
      var r = caja.getBoundingClientRect();
      if (!r.width) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      cx = W * 0.5; cy = H * 0.52; U = W / 520;
      nodos.forEach(function (n) { var s = SITIO[n.clave] || [0.5, 0.5]; n.x = s[0] * W; n.y = s[1] * H; });
      if (!ruido.length) for (var m = 0; m < 170; m++) ruido.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2, a: 0.25 + Math.random() * 0.7, f: Math.random() * 6.28, v: 0.4 + Math.random() * 1.3, coral: Math.random() < 0.14 });
      return true;
    };
    // Un punto de la curva de un flujo (u de 0 a 1). La curva se abre hacia afuera del centro.
    var enCurva = function (fl, u) {
      var ax = fl.de.x, ay = fl.de.y, bx = fl.a.x, by = fl.a.y, mx = (ax + bx) / 2, my = (ay + by) / 2;
      var dx = bx - ax, dy = by - ay, largo = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / largo, ny = dx / largo;
      // La normal que apunta hacia afuera del centro.
      if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; }
      var qx = mx + nx * largo * fl.curva, qy = my + ny * largo * fl.curva, w = 1 - u;
      return { x: w * w * ax + 2 * w * u * qx + u * u * bx, y: w * w * ay + 2 * w * u * qy + u * u * by };
    };
    var esfera = function (x, y, radio, c, alfa) {
      var claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.72); }), oscuro = c.map(function (v) { return Math.round(v * 0.22); });
      var piel = ctx.createRadialGradient(x - radio * 0.38, y - radio * 0.42, radio * 0.06, x, y, radio * 1.02);
      piel.addColorStop(0, 'rgb(' + claro.join(',') + ')'); piel.addColorStop(0.42, 'rgb(' + c.join(',') + ')'); piel.addColorStop(1, 'rgb(' + oscuro.join(',') + ')');
      ctx.globalAlpha = alfa;
      ctx.beginPath(); ctx.arc(x, y, radio, 0, 6.2832); ctx.fillStyle = piel; ctx.fill();
      ctx.globalAlpha = 1;
    };
    var dibujar = function (t) {
      if (!W && !medir()) { andando = false; return; }
      if (tInicio === null) tInicio = t;
      var dt = tAntes === null ? 0 : Math.min((t - tAntes) / 1000, 0.05);
      tAntes = t;
      var seg = (t - tInicio) / 1000, entra = quieto ? 1 : suave(seg / 1.4);
      // El enfoque: desenfocado y con ruido al principio; el anillo gira, se abre y lo filtra.
      var abre = quieto ? 1 : suave((seg - 0.8) / 2);
      var desenfoque = 14 * (1 - abre);
      lienzo.style.filter = desenfoque > 0.25 ? 'blur(' + desenfoque.toFixed(1) + 'px)' : '';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      var hay = !!elegido;
      nodos.forEach(function (n) { n.luz += ((hay ? (n === elegido ? 1 : 0.32) : 0.7) - n.luz) * (quieto ? 1 : 1 - Math.exp(-dt * 5)); });
      flujos.forEach(function (fl) {
        var suyo = hay && (fl.de === elegido || fl.a === elegido);
        fl.luz += ((hay ? (suyo ? 1 : 0.18) : 0.5) - fl.luz) * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      });

      // La luz de la escena local, detrás de todo.
      var halo = ctx.createRadialGradient(cx, cy, 10 * U, cx, cy, 200 * U);
      halo.addColorStop(0, 'rgba(255,106,98,' + (0.2 * entra) + ')'); halo.addColorStop(1, 'rgba(255,106,98,0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);

      // Las conexiones con la escena local: blancas, punteadas, con su pulso hacia el centro.
      ctx.setLineDash([3, 6]);
      nodos.forEach(function (n) {
        ctx.strokeStyle = 'rgba(255,255,246,' + ((0.1 + 0.3 * n.luz) * entra) + ')';
        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(cx, cy); ctx.stroke();
      });
      ctx.setLineDash([]);
      if (!quieto) nodos.forEach(function (n, k) {
        var u = ((seg * 0.22 + k * 0.2) % 1), px = n.x + (cx - n.x) * u, py = n.y + (cy - n.y) * u;
        ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,246,' + (0.7 * n.luz * entra * Math.sin(u * 3.1416)) + ')'; ctx.fill();
      });

      // Los flujos: la curva, la punta de flecha y las luces que la recorren en su sentido.
      flujos.forEach(function (fl) {
        var alfa = fl.luz * entra;
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.08 + 0.32 * alfa) + ')';
        ctx.lineWidth = 1 + 0.6 * alfa;
        ctx.beginPath();
        for (var i = 0; i <= 30; i++) { var q = enCurva(fl, 0.1 + 0.8 * i / 30); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
        ctx.stroke();
        // La punta de flecha, cerca del destino.
        var p1 = enCurva(fl, 0.86), p0 = enCurva(fl, 0.82), ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.fillStyle = 'rgba(237,237,230,' + (0.18 + 0.5 * alfa) + ')';
        ctx.beginPath(); ctx.moveTo(p1.x + Math.cos(ang) * 5, p1.y + Math.sin(ang) * 5);
        ctx.lineTo(p1.x + Math.cos(ang + 2.5) * 5, p1.y + Math.sin(ang + 2.5) * 5); ctx.lineTo(p1.x + Math.cos(ang - 2.5) * 5, p1.y + Math.sin(ang - 2.5) * 5);
        ctx.closePath(); ctx.fill();
        // Las luces: del color de quien la envía.
        if (!quieto) {
          for (var s = 0; s < 2; s++) {
            var uu = 0.1 + 0.8 * ((seg * fl.vel + fl.fase + s * 0.5) % 1), q2 = enCurva(fl, uu), c = fl.de.color;
            ctx.beginPath(); ctx.arc(q2.x, q2.y, 5 + 2 * alfa, 0, 6.2832); ctx.fillStyle = 'rgba(' + c.join(',') + ',' + (0.16 * alfa) + ')'; ctx.fill();
            ctx.beginPath(); ctx.arc(q2.x, q2.y, 1.8 + 0.8 * alfa, 0, 6.2832); ctx.fillStyle = 'rgba(' + c.join(',') + ',' + (0.3 + 0.7 * alfa) + ')'; ctx.fill();
          }
        }
        // El rótulo de lo que fluye: solo en los flujos del agente elegido.
        if (alfa > 0.55) {
          // El rótulo va un poco más allá de la curva, del lado hacia donde se abre: así los dos
          // flujos de un mismo par (ida y vuelta) no se tapan.
          var mid = enCurva(fl, 0.5), cxm = (fl.de.x + fl.a.x) / 2, cym = (fl.de.y + fl.a.y) / 2, ox = mid.x - cxm, oy = mid.y - cym, ol = Math.sqrt(ox * ox + oy * oy) || 1;
          mid = { x: mid.x + ox / ol * 11, y: mid.y + oy / ol * 11 };
          ctx.font = '500 ' + (W < 420 ? 9.5 : 10.5) + 'px "Geist Mono", ui-monospace, monospace';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          var tw = ctx.measureText(fl.que).width + 10;
          ctx.fillStyle = 'rgba(0,0,0,' + (0.72 * alfa) + ')'; ctx.fillRect(mid.x - tw / 2, mid.y - 8, tw, 16);
          ctx.fillStyle = 'rgba(255,150,142,' + alfa + ')'; ctx.fillText(fl.que, mid.x, mid.y + 0.5);
        }
      });
      ctx.lineWidth = 1;

      // La escena local: la esfera coral al centro, con su nombre y para qué sirve.
      esfera(cx, cy, 34 * U * (0.9 + 0.1 * entra), [255, 106, 98], entra);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + (W < 420 ? 11 : 12.5) + 'px "Geist", "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,246,' + entra + ')'; ctx.fillText('escena local', cx, cy + 50 * U);
      ctx.font = '500 ' + (W < 420 ? 9 : 10) + 'px "Geist Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(163,163,156,' + entra + ')'; ctx.fillText('audiencias sostenibles · buen arte', cx, cy + 66 * U);

      // Los agentes: esferas de su color. El elegido crece y lleva un anillo.
      nodos.forEach(function (n) {
        var radio = (13 + 7 * (n === elegido ? n.luz : 0)) * U;
        if (n === elegido && n.luz > 0.05) {
          ctx.beginPath(); ctx.arc(n.x, n.y, radio + 9 * U, 0, 6.2832); ctx.strokeStyle = 'rgba(' + n.color.join(',') + ',' + (0.5 * n.luz) + ')'; ctx.stroke();
          ctx.beginPath(); ctx.arc(n.x, n.y, radio + 18 * U, 0, 6.2832); ctx.fillStyle = 'rgba(' + n.color.join(',') + ',' + (0.1 * n.luz) + ')'; ctx.fill();
        }
        esfera(n.x, n.y, radio, n.color, (0.45 + 0.55 * n.luz) * entra);
        ctx.font = '500 ' + (W < 420 ? 10.5 : 11.5) + 'px "Geist Mono", ui-monospace, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(237,237,230,' + ((0.4 + 0.6 * n.luz) * entra) + ')';
        ctx.fillText(n.nombre, n.x, n.y + radio + 8 * U);
      });

      // El ruido del enfoque: motas por todo el lienzo que desaparecen al enfocar.
      if (!quieto && abre < 1) {
        ruido.forEach(function (g) {
          var gx = (g.x + 0.012 * Math.sin(seg * g.v + g.f)) * W, gy = (g.y + 0.012 * Math.cos(seg * g.v * 0.8 + g.f)) * H;
          var alfaG = g.a * (1 - abre) * (0.75 + 0.25 * Math.sin(seg * 3 * g.v + g.f));
          if (alfaG < 0.02) return;
          ctx.beginPath(); ctx.arc(gx, gy, g.r, 0, 6.2832);
          ctx.fillStyle = 'rgba(' + (g.coral ? '255,106,98' : '237,237,230') + ',' + alfaG + ')'; ctx.fill();
        });
        // El anillo de enfoque: gira y se abre mientras enfoca; al final se va.
        var radioA = (120 + 150 * abre) * U, vuelta = -2.6 * (1 - abre), vivo = Math.max(0, 1 - Math.abs(abre - 0.5) * 2);
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.42 * vivo) + ')';
        ctx.beginPath(); ctx.arc(cx, cy, radioA, 0, 6.2832); ctx.stroke();
        for (var g2 = 0; g2 < 72; g2++) {
          var aq = g2 * 0.087266 + vuelta, lq = g2 % 6 === 0 ? 9 : 4;
          ctx.strokeStyle = 'rgba(237,237,230,' + ((g2 % 6 === 0 ? 0.6 : 0.4) * vivo) + ')';
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(aq) * radioA, cy + Math.sin(aq) * radioA); ctx.lineTo(cx + Math.cos(aq) * (radioA + lq), cy + Math.sin(aq) * (radioA + lq)); ctx.stroke();
        }
      }
      if (andando && !quieto) requestAnimationFrame(dibujar);
    };
    var arrancar = function () {
      if (quieto) { tAntes = null; requestAnimationFrame(dibujar); return; }
      if (andando || !aLaVista) return;
      andando = true; tAntes = null; requestAnimationFrame(dibujar);
    };
    // Tocar un agente (o su nombre) lo elige.
    var cerca = function (ev) {
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = null, menor = 34 * U;
      nodos.forEach(function (n) { var dx = x - n.x, dy = y - (n.y + 10 * U), d = Math.sqrt(dx * dx + dy * dy); if (d < menor) { menor = d; mejor = n; } });
      return mejor;
    };
    if (op.alTocar) {
      lienzo.addEventListener('pointermove', function (ev) { lienzo.style.cursor = cerca(ev) ? 'pointer' : ''; });
      lienzo.addEventListener('click', function (ev) { var n = cerca(ev); if (n) op.alTocar(n); });
    }
    medir();
    if ('ResizeObserver' in window) new ResizeObserver(function () { W = 0; if (medir() && (quieto || !andando)) requestAnimationFrame(dibujar); }).observe(caja);
    alVer(caja, function (ver) {
      aLaVista = ver;
      if (!ver) { andando = false; return; }
      if (yaSeVio) tInicio = null;   // cada vez que el hero vuelve a la pantalla, enfoca de nuevo
      yaSeVio = true;
      arrancar();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (quieto) requestAnimationFrame(dibujar); });
    return {
      elegir: function (clave) { elegido = porClave[clave] || null; if (quieto) arrancar(); },
      reenfocar: function () { if (!quieto) { tInicio = null; arrancar(); } }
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

  // El hero es uno por perfil: mismo diseño, y cambian el texto y el mapa (el agente elegido
  // se enciende con sus flujos). Cada agente es una esfera de un color de la paleta; el coral
  // es de la escena local, al centro.
  var COLORES = { publico: [255, 195, 53], espacios: [0, 170, 116], equipos: [255, 124, 152], medios: [117, 230, 249], artistas: [237, 237, 230] };
  var NOMBRES = { publico: 'audiencia', espacios: 'promotores', equipos: 'gestores', medios: 'periodistas', artistas: 'artistas' };
  var sistemaHero = crearMapa({
    caja: id('orbita-caja'), lienzo: id('orbita'),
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
    // En el mapa, el agente elegido se enciende con sus flujos.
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
    var PIEZAS = '.hero-linea, .hero-texto > .bajada, .hero-texto > .hero-botones, .orbita, ' +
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
