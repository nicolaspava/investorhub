/* La Curaduría · landing de La Consola (/consola). Todo el comportamiento de la página.
   1. Menú del índice en pantallas angostas.
   2. Variables comerciales (estudio-config.js) y precios.
   3. Simulador de retorno, en una capa que se abre encima de la página.
   4. El sistema en órbita del hero: La Curaduría y los cinco perfiles; el elegido queda al
      frente con sus herramientas.
   5. Perfiles: la cápsula (arriba) elige quién eres y cambia el hero y todo lo que sigue.
   6. Demos (La Consola y la guía): el índice y la escena en 3D, paso a paso.
   7. ENLACE: la red de sinapsis y el carrusel de portadas.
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

  // ── 4. Sistemas en órbita ──────────────────────────────────────────────────────────
  // Una esfera al centro y puntos en órbita. El elegido pasa al frente y su señal viaja al
  // centro. Lo usan el hero (la esfera es La Curaduría; los puntos, los actores) y cada promesa
  // (la esfera es el actor; los puntos, sus herramientas, pintadas según su acceso).
  //   op.caja, op.lienzo · op.nodos [{clave, nombre, anillo, a0, tono}] · op.esfera 'coral'|'perla'
  //   op.limpio: sin dial (ni círculo, ni marcas, ni cruz) y con la luz más baja
  //   op.estelas: dos cintas de luz coral que dan vueltas alrededor de la esfera
  //   op.chispas: tres estrellas pequeñas que titilan
  //   op.enfoque: al entrar, todo está desenfocado y lleno de ruido; un anillo de enfoque gira,
  //     se abre y filtra: queda el ecosistema nítido y el ruido desaparece
  //   op.alTocar(nodo) · devuelve { elegir(clave|null) }
  var crearSistema = function (op) {
    var caja = op.caja, lienzo = op.lienzo;
    if (!caja || !lienzo || !lienzo.getContext) return { elegir: function () {}, reenfocar: function () {} };
    var ctx = lienzo.getContext('2d');
    // Tres órbitas, medidas en radios de la esfera. incl = cuánto se acuesta el anillo;
    // giro = cuánto se ladea; vel = radianes por segundo cuando nadie de ese anillo está elegido.
    var ANILLOS = [
      { r: 1.78, incl: 0.62, giro: -0.44, vel: 0.050, fase: 0.9 },
      { r: 2.44, incl: 0.80, giro: 0.36, vel: -0.034, fase: 2.4 },
      { r: 3.06, incl: 0.46, giro: -0.12, vel: 0.024, fase: 4.1 }
    ];
    var FRENTE = 0.62;   // el ángulo donde queda el elegido: adelante y a la derecha de la esfera
    var nodos = op.nodos.map(function (n) { return { clave: n.clave, nombre: n.nombre, anillo: n.anillo, a0: n.a0, tono: n.tono || 'claro', color: n.color || null, luz: 0, x: 0, y: 0, d: 0 }; });
    ANILLOS.forEach(function (an) { an.meta = an.fase; });
    var COLOR = { claro: '237,237,230', cian: '117,230,249', hueco: '163,163,156' };
    // Las estelas: cintas de luz que recorren una órbita. La cola se apaga; la cabeza brilla.
    var ESTELAS = [{ an: 0, vel: 0.62, largo: 2.3, ancho: 8, fase: 0.4 }, { an: 2, vel: -0.4, largo: 1.9, ancho: 6, fase: 2.9 }];
    var estela = function (seg, delante, entrada) {
      ctx.globalCompositeOperation = 'lighter';
      ESTELAS.forEach(function (e) {
        var an = ANILLOS[e.an], sentido = e.vel > 0 ? 1 : -1, cabeza = e.fase + seg * e.vel, N = 64;
        // Los puntos de la cinta, de la cola a la cabeza, con su ancho y su fuerza.
        var pts = [];
        for (var i = 0; i <= N; i++) {
          var pp = punto(an, cabeza - sentido * e.largo * (1 - i / N), 1.07), ff = Math.pow(i / N, 2.2);
          pts.push({ x: pp.x, y: pp.y, d: pp.d, f: ff, a: e.ancho * (0.3 + 1.5 * ff) });
        }
        // Se pinta por tramos seguidos del mismo lado de la esfera (delante o detrás). Cada tramo
        // es una sola figura, así no se ven costuras.
        var ini = -1;
        var pintarTramo = function (desde, hasta) {
          if (hasta - desde < 1) return;
          var izq = [], der = [];
          for (var k = desde; k <= hasta; k++) {
            var q0 = pts[Math.max(k - 1, 0)], q1 = pts[Math.min(k + 1, N)];
            var ex = q1.x - q0.x, ey = q1.y - q0.y, el = Math.sqrt(ex * ex + ey * ey) || 1, nx = -ey / el, ny = ex / el;
            izq.push([pts[k].x + nx * pts[k].a, pts[k].y + ny * pts[k].a]); der.push([pts[k].x - nx * pts[k].a, pts[k].y - ny * pts[k].a]);
          }
          var A = pts[desde], B = pts[hasta];
          var brillo = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
          brillo.addColorStop(0, 'rgba(255,90,80,' + (0.34 * A.f * entrada) + ')'); brillo.addColorStop(1, 'rgba(255,90,80,' + (0.34 * B.f * entrada) + ')');
          ctx.beginPath();
          izq.forEach(function (c, k) { if (k) ctx.lineTo(c[0], c[1]); else ctx.moveTo(c[0], c[1]); });
          der.reverse().forEach(function (c) { ctx.lineTo(c[0], c[1]); });
          ctx.closePath(); ctx.fillStyle = brillo; ctx.fill();
          // El hilo de luz, por el centro.
          var hilo = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
          hilo.addColorStop(0, 'rgba(255,170,160,' + (0.9 * A.f * entrada) + ')'); hilo.addColorStop(1, 'rgba(255,240,236,' + (0.95 * B.f * entrada) + ')');
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = hilo; ctx.lineWidth = Math.max(0.8, e.ancho * 0.26 * B.f);
          ctx.beginPath();
          for (var m2 = desde; m2 <= hasta; m2++) { if (m2 === desde) ctx.moveTo(pts[m2].x, pts[m2].y); else ctx.lineTo(pts[m2].x, pts[m2].y); }
          ctx.stroke();
        };
        for (var s2 = 0; s2 <= N; s2++) {
          var suyo = (pts[s2].d >= 0) === delante;
          if (suyo && ini < 0) ini = s2;
          if ((!suyo || s2 === N) && ini >= 0) { pintarTramo(ini, suyo ? s2 : s2 - 1); ini = -1; }
        }
      });
      ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'butt'; ctx.lineWidth = 1;
    };
    // Las chispas: estrellas de cuatro puntas en tres sitios fijos del lienzo.
    var CHISPAS = [[0.8, 0.17, 9], [0.13, 0.72, 6], [0.92, 0.66, 5]];
    var chispas = function (seg, entrada) {
      CHISPAS.forEach(function (c, k) {
        var x = c[0] * W, y = c[1] * H, tam = c[2] * (0.75 + 0.25 * Math.sin(seg * 1.3 + k * 2)), alfa = (0.45 + 0.45 * Math.sin(seg * 1.7 + k * 1.9)) * entrada;
        ctx.beginPath();
        for (var v = 0; v < 8; v++) { var ang = v * 0.7854, rad = v % 2 ? tam * 0.24 : tam; if (v) ctx.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad); else ctx.moveTo(x + rad, y); }
        ctx.closePath(); ctx.fillStyle = 'rgba(255,' + (k ? '235,230' : '106,98') + ',' + alfa + ')'; ctx.fill();
      });
    };
    var W = 0, H = 0, U = 0, cx = 0, cy = 0, dpr = 1;
    var elegido = null, tInicio = null, tAntes = null, tSenal = 0, andando = false, aLaVista = false;
    var ruido = [], yaSeVio = false;   // el ruido del enfoque (op.enfoque)
    var lunas = [], segAhora = 0;       // las herramientas del elegido, que giran a su alrededor

    var medir = function () {
      var r = caja.getBoundingClientRect();
      if (!r.width) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      U = W * 0.118; cx = W * 0.5; cy = H * 0.5;
      if (op.enfoque && !ruido.length) {
        // Motas repartidas por todo el lienzo. Casi todas marfil; unas pocas, coral.
        for (var m = 0; m < 190; m++) ruido.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2, a: 0.25 + Math.random() * 0.75, f: Math.random() * 6.28, v: 0.4 + Math.random() * 1.4, coral: Math.random() < 0.14 });
      }
      return true;
    };
    // Un punto del anillo, ya puesto en la pantalla. d > 0 = delante de la esfera.
    var punto = function (an, a, escala) {
      var x = an.r * Math.cos(a), z = an.r * Math.sin(a);
      var y = z * Math.sin(an.incl), d = z * Math.cos(an.incl);
      var c = Math.cos(an.giro), s = Math.sin(an.giro), k = U * (escala || 1);
      return { x: cx + (x * c - y * s) * k, y: cy + (x * s + y * c) * k, d: d };
    };
    var medioAnillo = function (an, deA, hastaA, escala) {
      ctx.beginPath();
      for (var i = 0; i <= 48; i++) {
        var p = punto(an, deA + (hastaA - deA) * i / 48, escala);
        if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    };
    var dibujarNodo = function (n, entrada) {
      var delante = n.d >= 0, es = n === elegido, aro = es ? n.luz : 0, rgb = COLOR[n.tono];
      var alfa = (delante ? 1 : 0.42) * entrada, radio = (delante ? 3.4 : 2.6) + n.luz * 1.8;
      if (aro > 0.01 && !n.color) {
        ctx.beginPath(); ctx.arc(n.x, n.y, 9 + aro * 3, 0, 6.2832);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.4 * aro * entrada) + ')'; ctx.lineWidth = 1; ctx.stroke();
      }
      if (n.color) {
        // Un planeta: una esfera pequeña con su luz arriba a la izquierda y su sombra abajo.
        // Detrás de la esfera grande se ve más chico y apagado; el elegido crece.
        radio = (delante ? 7.5 : 6) + n.luz * 4;
        var c = n.color, claro = c.map(function (v) { return Math.round(v + (255 - v) * 0.72); }), oscuro = c.map(function (v) { return Math.round(v * 0.22); });
        var piel = ctx.createRadialGradient(n.x - radio * 0.38, n.y - radio * 0.42, radio * 0.06, n.x, n.y, radio * 1.02);
        piel.addColorStop(0, 'rgb(' + claro.join(',') + ')'); piel.addColorStop(0.42, 'rgb(' + c.join(',') + ')'); piel.addColorStop(1, 'rgb(' + oscuro.join(',') + ')');
        ctx.globalAlpha = (delante ? 1 : 0.72) * entrada;
        if (n.luz > 0.05) { ctx.beginPath(); ctx.arc(n.x, n.y, radio + 7, 0, 6.2832); ctx.fillStyle = 'rgba(' + c.join(',') + ',' + (0.2 * n.luz) + ')'; ctx.fill(); }
        ctx.beginPath(); ctx.arc(n.x, n.y, radio, 0, 6.2832); ctx.fillStyle = piel; ctx.fill();
        ctx.globalAlpha = 1;
      } else if (n.tono === 'hueco') {
        ctx.beginPath(); ctx.arc(n.x, n.y, radio, 0, 6.2832);
        // Lo que todavía no está: un punto vacío.
        ctx.fillStyle = '#000'; ctx.fill();
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (alfa * (0.6 + 0.4 * n.luz)) + ')'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.lineWidth = 1;
      } else {
        ctx.beginPath(); ctx.arc(n.x, n.y, radio, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (alfa * (0.55 + 0.45 * n.luz)) + ')'; ctx.fill();
      }
      // Los electrones del elegido: sus herramientas, que giran a su alrededor. Van en azul.
      if (es && lunas.length && n.luz > 0.05) {
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.16 * n.luz * entrada) + ')';
        ctx.beginPath(); ctx.ellipse(n.x, n.y, 30, 13, -0.35, 0, 6.2832); ctx.stroke();
        lunas.forEach(function (tono, k) {
          var al = segAhora * 0.85 + k * 6.2832 / lunas.length, lx0 = Math.cos(al) * 30, ly0 = Math.sin(al) * 13;
          var lx = n.x + lx0 * 0.94 + ly0 * 0.34, ly = n.y - lx0 * 0.34 + ly0 * 0.94;
          ctx.beginPath(); ctx.arc(lx, ly, 6, 0, 6.2832); ctx.fillStyle = 'rgba(117,230,249,' + (0.18 * n.luz * entrada) + ')'; ctx.fill();
          ctx.beginPath(); ctx.arc(lx, ly, 2.6, 0, 6.2832); ctx.fillStyle = 'rgba(117,230,249,' + (n.luz * entrada) + ')'; ctx.fill();
        });
      }
      // El nombre va hacia afuera: a la derecha si el punto está a la derecha del centro.
      var aLaDerecha = n.x >= cx;
      ctx.font = '500 ' + (W < 420 ? 10.5 : 11.5) + 'px "Geist Mono", ui-monospace, monospace';
      var separa = (n.color ? radio + 9 : 14) + n.luz * (es && lunas.length ? 24 : 3);
      // Si el nombre no cabe a la derecha, va debajo del planeta (a la izquierda taparía a otros).
      var abajo = aLaDerecha && n.x + separa + ctx.measureText(n.nombre).width > W - 2;
      ctx.textAlign = abajo ? 'center' : aLaDerecha ? 'left' : 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(237,237,230,' + (alfa * (0.46 + 0.54 * n.luz)) + ')';
      if (abajo) ctx.fillText(n.nombre, Math.min(n.x, W - ctx.measureText(n.nombre).width / 2 - 2), n.y + (es && lunas.length ? 32 : radio + 14));
      else ctx.fillText(n.nombre, n.x + (aLaDerecha ? 1 : -1) * separa, n.y + 0.5);
    };

    var dibujar = function (t) {
      if (!W && !medir()) { andando = false; return; }
      if (tInicio === null) tInicio = t;
      var dt = tAntes === null ? 0 : Math.min((t - tAntes) / 1000, 0.05);
      tAntes = t;
      var seg = (t - tInicio) / 1000, entra = quieto ? 1 : suave(seg / 1.5);
      segAhora = seg;

      // Cada anillo sigue su meta: si lleva al elegido, la meta es el frente; si no, deriva.
      ANILLOS.forEach(function (an, k) {
        if (elegido && elegido.anillo === k) {
          var quiere = FRENTE - elegido.a0 + (quieto ? 0 : 0.1 * Math.sin(seg * 0.45));
          an.meta = quiere + Math.round((an.fase - quiere) / 6.2832) * 6.2832;   // por el camino corto
        } else {
          an.meta += an.vel * dt;
        }
        an.fase += (an.meta - an.fase) * (quieto ? 1 : 1 - Math.exp(-dt * 2.6));
      });
      nodos.forEach(function (n) {
        var p = punto(ANILLOS[n.anillo], n.a0 + ANILLOS[n.anillo].fase);
        n.x = p.x; n.y = p.y; n.d = p.d;
        // Sin nadie elegido, todos se ven igual, a media luz.
        var quiereLuz = elegido ? (n === elegido ? 1 : 0) : 0.55;
        n.luz += (quiereLuz - n.luz) * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      if (!op.limpio) {
        // El dial: un círculo con marcas cada 5° y una cruz fina en el centro.
        var R = U * 3.62;
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.07 * entra) + ')';
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
        for (var g = 0; g < 72; g++) {
          var ang = g * 0.087266, largo = g % 6 === 0 ? 9 : 4;
          ctx.strokeStyle = 'rgba(237,237,230,' + ((g % 6 === 0 ? 0.3 : 0.14) * entra) + ')';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
          ctx.lineTo(cx + Math.cos(ang) * (R + largo), cy + Math.sin(ang) * (R + largo));
          ctx.stroke();
        }
      }

      // El enfoque (solo el hero): en el primer segundo todo está fuera de foco; después el
      // anillo gira y se abre, y la imagen queda nítida. «abre» va de 0 a 1.
      var abre = 1;
      if (op.enfoque && !quieto) {
        abre = suave((seg - 0.9) / 2.1);
        var desenfoque = 15 * (1 - abre);
        lienzo.style.filter = desenfoque > 0.25 ? 'blur(' + desenfoque.toFixed(1) + 'px)' : '';
        var radio = U * (1.25 + 2.37 * abre), vuelta = -2.6 * (1 - abre), enVivo = Math.max(0, 1 - Math.abs(abre - 0.55) * 2.2);
        // El anillo: mientras enfoca se ve fuerte, con todas sus marcas; al terminar queda apenas.
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.08 + 0.34 * enVivo) + ')';
        ctx.beginPath(); ctx.arc(cx, cy, radio, 0, 6.2832); ctx.stroke();
        for (var q2 = 0; q2 < 72; q2++) {
          var grande = q2 % 6 === 0, aq = q2 * 0.087266 + vuelta, lq = grande ? 9 : 4;
          var alfaM = grande ? 0.14 + 0.5 * enVivo : 0.5 * enVivo;
          if (alfaM < 0.02) continue;
          ctx.strokeStyle = 'rgba(237,237,230,' + alfaM + ')';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(aq) * radio, cy + Math.sin(aq) * radio);
          ctx.lineTo(cx + Math.cos(aq) * (radio + lq), cy + Math.sin(aq) * (radio + lq));
          ctx.stroke();
        }
      } else if (op.enfoque) {
        lienzo.style.filter = '';
      }

      // La luz detrás de todo: coral para La Curaduría, marfil para el actor.
      var perla = op.esfera === 'perla', tinte = perla ? '237,237,230' : '255,106,98';
      var luz = ctx.createRadialGradient(cx, cy, U * 0.6, cx, cy, U * 3.5);
      var fuerza = op.limpio ? 0.62 : 1;
      luz.addColorStop(0, 'rgba(' + tinte + ',' + ((perla ? 0.13 : 0.26) * fuerza * entra) + ')');
      luz.addColorStop(0.45, 'rgba(' + tinte + ',' + ((perla ? 0.035 : 0.07) * fuerza * entra) + ')');
      luz.addColorStop(1, 'rgba(' + tinte + ',0)');
      ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);

      // Las mitades de atrás de los anillos y los puntos que están detrás.
      ANILLOS.forEach(function (an, k) {
        var e = quieto ? 1 : suave((seg - 0.15 * k) / 1.4), suyo = elegido && elegido.anillo === k;
        ctx.strokeStyle = 'rgba(237,237,230,' + ((suyo ? 0.16 : 0.1) * e) + ')';
        medioAnillo(an, Math.PI, 6.2832, 0.9 + 0.1 * e);
      });
      nodos.forEach(function (n) { if (n.d < 0) dibujarNodo(n, entra); });
      if (op.estelas) estela(quieto ? 3 : seg, false, entra);

      // La esfera.
      var cuerpo = ctx.createRadialGradient(cx - U * 0.36, cy - U * 0.42, U * 0.04, cx, cy, U * 1.02);
      if (perla) {
        cuerpo.addColorStop(0, '#FFFFFF'); cuerpo.addColorStop(0.2, '#EDEDE6'); cuerpo.addColorStop(0.52, '#B9B9B1');
        cuerpo.addColorStop(0.82, '#5C5C57'); cuerpo.addColorStop(1, '#1C1C1A');
      } else {
        cuerpo.addColorStop(0, '#FFD0CB'); cuerpo.addColorStop(0.16, '#FF8F88'); cuerpo.addColorStop(0.48, '#FF6A62');
        cuerpo.addColorStop(0.8, '#B92F28'); cuerpo.addColorStop(1, '#4A0F0C');
      }
      ctx.globalAlpha = entra;
      ctx.beginPath(); ctx.arc(cx, cy, U * (0.9 + 0.1 * entra), 0, 6.2832); ctx.fillStyle = cuerpo; ctx.fill();
      ctx.globalAlpha = 1;

      // La señal: una línea blanca del elegido al borde de la esfera y un pulso que la recorre.
      if (elegido && elegido.luz > 0.05) {
        var dx = elegido.x - cx, dy = elegido.y - cy, dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / dist, uy = dy / dist, bx = cx + ux * U * 1.04, by = cy + uy * U * 1.04;
        if (dist > U * 1.2) {
          ctx.strokeStyle = 'rgba(255,255,246,' + (0.42 * elegido.luz) + ')';
          ctx.beginPath(); ctx.moveTo(elegido.x - ux * 10, elegido.y - uy * 10); ctx.lineTo(bx, by); ctx.stroke();
          if (!quieto) {
            tSenal += dt;
            var ciclo = (tSenal % 2.8) / 2.8;
            if (ciclo < 0.5) {
              var q = suave(ciclo / 0.5), px = elegido.x + (bx - elegido.x) * q, py = elegido.y + (by - elegido.y) * q;
              ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,246,' + elegido.luz + ')'; ctx.fill();
              ctx.beginPath(); ctx.arc(px, py, 7, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,246,' + (0.16 * elegido.luz) + ')'; ctx.fill();
            } else {
              // El pulso llegó: una onda sale de la esfera y se apaga.
              var o = (ciclo - 0.5) / 0.5;
              ctx.strokeStyle = 'rgba(' + (perla ? '237,237,230' : '255,138,131') + ',' + (0.5 * (1 - o) * elegido.luz) + ')';
              ctx.beginPath(); ctx.arc(cx, cy, U * (1.04 + 0.7 * suave(o)), 0, 6.2832); ctx.stroke();
            }
          }
        }
      }

      // Las mitades de adelante y los puntos que están delante.
      ANILLOS.forEach(function (an, k) {
        var e = quieto ? 1 : suave((seg - 0.15 * k) / 1.4), suyo = elegido && elegido.anillo === k;
        ctx.strokeStyle = 'rgba(237,237,230,' + ((suyo ? 0.42 : 0.2) * e) + ')';
        medioAnillo(an, 0, Math.PI, 0.9 + 0.1 * e);
      });
      if (op.estelas) estela(quieto ? 3 : seg, true, entra);
      nodos.forEach(function (n) { if (n.d >= 0) dibujarNodo(n, entra); });
      if (op.chispas) chispas(seg, entra);

      if (op.enfoque && !quieto && ruido.length) {
        // Al terminar de enfocar no queda ninguna mota: ni adentro del anillo ni afuera.
        var limite = U * (1.25 + 2.37 * abre), calma = 1 - abre;
        ruido.forEach(function (g) {
          var gx = (g.x + 0.012 * Math.sin(seg * g.v + g.f)) * W, gy = (g.y + 0.012 * Math.cos(seg * g.v * 0.8 + g.f)) * H;
          var dc = Math.sqrt((gx - cx) * (gx - cx) + (gy - cy) * (gy - cy));
          // Adentro del anillo la mota se apaga; cerca del borde, a medias.
          var pasa = abre <= 0 ? 1 : Math.min(Math.max((dc - limite + 26) / 26, 0), 1);
          var alfaG = g.a * calma * pasa * (0.75 + 0.25 * Math.sin(seg * 3 * g.v + g.f));
          if (alfaG < 0.02) return;
          ctx.beginPath(); ctx.arc(gx, gy, g.r, 0, 6.2832);
          ctx.fillStyle = 'rgba(' + (g.coral ? '255,106,98' : '237,237,230') + ',' + alfaG + ')'; ctx.fill();
        });
      }

      if (andando && !quieto) requestAnimationFrame(dibujar);
    };
    var arrancar = function () {
      if (quieto) { tAntes = null; requestAnimationFrame(dibujar); return; }
      if (andando || !aLaVista) return;
      andando = true; tAntes = null; requestAnimationFrame(dibujar);
    };

    // Tocar un punto (o su nombre) en el dibujo.
    var cerca = function (ev) {
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = null, menor = 26;
      nodos.forEach(function (n) {
        var ancho = n.nombre.length * 7 + 18, dx = x - n.x, dy = y - n.y;
        var enNombre = Math.abs(dy) < 12 && (n.x >= cx ? dx > 0 && dx < ancho : dx < 0 && -dx < ancho);
        var d = enNombre ? 0 : Math.sqrt(dx * dx + dy * dy);
        if (d < menor) { menor = d; mejor = n; }
      });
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
      // Cada vez que el hero vuelve a la pantalla, enfoca de nuevo.
      if (op.enfoque && yaSeVio) tInicio = null;
      yaSeVio = true;
      arrancar();
    });
    if (document.fonts && document.fonts.load) document.fonts.load('500 12px "Geist Mono"').then(function () { if (quieto) requestAnimationFrame(dibujar); });

    return {
      // Elige un punto. «susLunas» son los tonos de sus herramientas (opcional).
      elegir: function (clave, susLunas) {
        var nuevo = null;
        nodos.forEach(function (n) { if (n.clave === clave) nuevo = n; });
        lunas = susLunas || [];
        if (nuevo === elegido) return;
        elegido = nuevo; tSenal = 0;
        if (quieto) arrancar();
      },
      // Vuelve a empezar: desenfocado y con ruido, y el anillo lo filtra otra vez.
      reenfocar: function () { if (op.enfoque && !quieto) { tInicio = null; arrancar(); } }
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

  // El hero es uno por perfil: mismo diseño, y cambian el texto y el dibujo (el perfil elegido
  // queda al frente, con sus herramientas girando a su alrededor).
  var SITIOS = { artistas: [0, 0], equipos: [1, 0], espacios: [1, Math.PI], medios: [2, 0], publico: [2, Math.PI * 0.86] };
  // Cada perfil es un planeta de un color de la paleta. El coral queda para el núcleo.
  var PLANETAS = { publico: [255, 195, 53], espacios: [0, 170, 116], equipos: [255, 124, 152], medios: [117, 230, 249], artistas: [237, 237, 230] };
  var sistemaHero = crearSistema({
    caja: id('orbita-caja'), lienzo: id('orbita'), esfera: 'coral', limpio: true, enfoque: true, estelas: true,
    nodos: pastillas.map(function (b) {
      var clave = b.getAttribute('data-actor'), s = SITIOS[clave] || [0, 0];
      return { clave: clave, nombre: b.textContent.trim().toLowerCase(), anillo: s[0], a0: s[1], color: PLANETAS[clave] };
    }),
    // Tocar un perfil en el dibujo lo elige, igual que en la cápsula.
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
    // En el dibujo, el perfil queda al frente con sus herramientas (el tono de cada una es su acceso).
    sistemaHero.elegir(clave, todos('.demo', actor).map(function (d) { var a = d.getAttribute('data-acceso'); return a === 'gratis' ? 'cian' : a === 'pronto' ? 'hueco' : 'claro'; }));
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

  // Las demos de un actor: sus bloques (La Consola y la guía) y el sistema de su promesa, que
  // reúne las herramientas de los dos. Cada punto dice su acceso: cian = gratis, claro = con
  // La Consola, vacío = pronto.
  var crearDemos = function (articulo) {
    var bloques = todos('.demos', articulo), controles = [], nodos = [];
    var reparto = [[0, 0], [1, 0], [1, Math.PI], [2, Math.PI * 0.5], [2, Math.PI * 1.5], [0, Math.PI]];
    bloques.forEach(function (bl, bi) {
      todos('.demo', bl).forEach(function (b, k) {
        var a = b.getAttribute('data-acceso'), sitio = reparto[nodos.length % reparto.length];
        nodos.push({ clave: bi + ':' + k, nombre: (b.getAttribute('data-corto') || '').toLowerCase(), anillo: sitio[0], a0: sitio[1], tono: a === 'gratis' ? 'cian' : a === 'pronto' ? 'hueco' : 'claro' });
      });
    });
    var cajaS = articulo.querySelector('.sistema');
    var sistema = crearSistema({
      caja: cajaS, lienzo: cajaS && cajaS.querySelector('canvas'), esfera: 'coral', estelas: true, nodos: nodos,
      // Tocar una herramienta en el dibujo abre su demo, en su bloque.
      alTocar: function (n) {
        var p = n.clave.split(':');
        controles[p[0]].mostrar(Number(p[1]), true);
        bloques[p[0]].scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
      }
    });
    bloques.forEach(function (bl, bi) {
      // El dibujo sigue al primer bloque mientras avanza solo, y a cualquiera cuando la persona elige.
      controles.push(crearBloque(bl, function (i, deLaPersona) { if (bi === 0 || deLaPersona) sistema.elegir(bi + ':' + i); }));
    });
    return { activo: function (si) { controles.forEach(function (c) { c.activo(si); }); } };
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

  // ── 7. ENLACE: la red de sinapsis ─────────────────────────────────────────────────
  // Puntos repartidos en el lienzo, cada uno unido a sus vecinos más cercanos. Una señal sale
  // de un punto, recorre una conexión y, al llegar, enciende el siguiente, que la pasa a otros:
  // así se enlaza lo que cada quien ya aprendió. La red respira despacio. No representa datos.
  var sinapsis = id('sinapsis');
  if (sinapsis && sinapsis.getContext) {
    var sx = sinapsis.getContext('2d'), cajaN = sinapsis.parentNode;
    var nw = 0, nh = 0, ndpr = 1, nVivo = false, nAnda = false, n0 = null, nAntes = null, proximo = 0.6;
    // Azar con semilla: la red sale igual cada vez.
    var semilla = 7, azar = function () { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    var puntos = [], enlaces = [], senales = [];
    for (var pi = 0; pi < 44; pi++) puntos.push({ x: 0.05 + azar() * 0.9, y: 0.07 + azar() * 0.86, r: 2 + azar() * 3, f: azar() * 6.28, v: 0.3 + azar() * 0.5, luz: 0, cian: azar() < 0.1, sale: [] });
    // Cada punto se une a sus tres vecinos más cercanos (sin repetir conexiones).
    puntos.forEach(function (a2, ia) {
      puntos.map(function (b2, ib) { return [ib, (a2.x - b2.x) * (a2.x - b2.x) * 2.4 + (a2.y - b2.y) * (a2.y - b2.y)]; })
        .filter(function (d) { return d[0] !== ia; }).sort(function (u, w) { return u[1] - w[1]; }).slice(0, 3)
        .forEach(function (d) {
          var ib = d[0];
          if (enlaces.some(function (e) { return (e.a === ia && e.b === ib) || (e.a === ib && e.b === ia); })) return;
          enlaces.push({ a: ia, b: ib, curva: (azar() - 0.5) * 0.14, luz: 0 });
        });
    });
    enlaces.forEach(function (e, k) { puntos[e.a].sale.push(k); puntos[e.b].sale.push(k); });
    var medirN = function () {
      var rn = cajaN.getBoundingClientRect();
      if (!rn.width) return false;
      ndpr = Math.min(window.devicePixelRatio || 1, 2); nw = rn.width; nh = rn.height;
      sinapsis.width = Math.round(nw * ndpr); sinapsis.height = Math.round(nh * ndpr);
      return true;
    };
    var sitio = function (pt, tn) { return { x: (pt.x + 0.008 * Math.sin(tn * pt.v + pt.f)) * nw, y: (pt.y + 0.01 * Math.cos(tn * pt.v * 0.8 + pt.f)) * nh }; };
    // El punto por donde pasa la curva de una conexión, y un punto de esa curva (u de 0 a 1).
    var enCurva = function (pa, pb, curva, u) {
      var mx = (pa.x + pb.x) / 2 - (pb.y - pa.y) * curva, my = (pa.y + pb.y) / 2 + (pb.x - pa.x) * curva, w = 1 - u;
      return { x: w * w * pa.x + 2 * w * u * mx + u * u * pb.x, y: w * w * pa.y + 2 * w * u * my + u * u * pb.y, mx: mx, my: my };
    };
    var disparar = function (desde, menos) {
      var opciones = puntos[desde].sale.filter(function (k) { return k !== menos; });
      if (!opciones.length || senales.length > 13) return;
      var k = opciones[Math.floor(Math.random() * opciones.length)], e = enlaces[k];
      senales.push({ k: k, u: 0, alReves: e.b === desde, vel: 0.55 + Math.random() * 0.5 });
      puntos[desde].luz = 1;
    };
    var pintarN = function (ahora) {
      if (!nw && !medirN()) { nAnda = false; return; }
      if (n0 === null) n0 = ahora;
      var tn = quieto ? 5 : (ahora - n0) / 1000, dtn = nAntes === null ? 0 : Math.min((ahora - nAntes) / 1000, 0.05), entraN = quieto ? 1 : suave(tn / 1.8);
      nAntes = ahora;
      sx.setTransform(ndpr, 0, 0, ndpr, 0, 0);
      sx.clearRect(0, 0, nw, nh);
      var pos = puntos.map(function (pt) { return sitio(pt, tn); });
      // Una señal nueva cada tanto.
      if (!quieto) { proximo -= dtn; if (proximo <= 0) { disparar(Math.floor(Math.random() * puntos.length), -1); proximo = 0.3 + Math.random() * 0.6; } }
      // Las conexiones: finas; la que acaba de llevar una señal queda encendida un momento.
      enlaces.forEach(function (e) {
        var pa = pos[e.a], pb = pos[e.b], c = enCurva(pa, pb, e.curva, 0.5);
        e.luz *= Math.exp(-dtn * 1.4);
        sx.strokeStyle = e.luz > 0.03 ? 'rgba(255,106,98,' + ((0.12 + 0.6 * e.luz) * entraN) + ')' : 'rgba(237,237,230,' + (0.2 * entraN) + ')';
        sx.lineWidth = 1 + e.luz * 0.8;
        sx.beginPath(); sx.moveTo(pa.x, pa.y); sx.quadraticCurveTo(c.mx, c.my, pb.x, pb.y); sx.stroke();
      });
      sx.lineWidth = 1;
      // Las señales: un punto de luz coral con su cola.
      senales = senales.filter(function (s) {
        var e = enlaces[s.k], pa = pos[s.alReves ? e.b : e.a], pb = pos[s.alReves ? e.a : e.b], cur = s.alReves ? -e.curva : e.curva;
        s.u += dtn * s.vel;
        e.luz = Math.max(e.luz, 0.9);
        for (var c2 = 0; c2 < 7; c2++) {
          var uc = s.u - c2 * 0.035;
          if (uc < 0 || uc > 1) continue;
          var q3 = enCurva(pa, pb, cur, uc);
          sx.beginPath(); sx.arc(q3.x, q3.y, Math.max(0.6, 3.2 - c2 * 0.4), 0, 6.2832);
          sx.fillStyle = 'rgba(255,' + (c2 ? '120,110' : '225,220') + ',' + ((1 - c2 / 7) * entraN) + ')'; sx.fill();
        }
        if (s.u < 1) return true;
        // Llegó: el punto se enciende y pasa la señal a uno o dos más.
        var llega = s.alReves ? e.a : e.b;
        puntos[llega].luz = 1;
        disparar(llega, s.k);
        if (Math.random() < 0.35) disparar(llega, s.k);
        return false;
      });
      // Los puntos.
      puntos.forEach(function (pt, k) {
        var q4 = pos[k];
        pt.luz *= Math.exp(-dtn * 1.9);
        if (pt.luz > 0.03) {
          sx.beginPath(); sx.arc(q4.x, q4.y, pt.r + 9 * pt.luz, 0, 6.2832); sx.fillStyle = 'rgba(255,106,98,' + (0.22 * pt.luz * entraN) + ')'; sx.fill();
        }
        sx.beginPath(); sx.arc(q4.x, q4.y, pt.r + pt.luz * 1.6, 0, 6.2832);
        sx.fillStyle = pt.luz > 0.08 ? 'rgba(255,' + Math.round(106 + 110 * (1 - pt.luz)) + ',' + Math.round(98 + 120 * (1 - pt.luz)) + ',' + entraN + ')' : 'rgba(' + (pt.cian ? '117,230,249' : '237,237,230') + ',' + (0.8 * entraN) + ')';
        sx.fill();
      });
      if (nAnda && !quieto) requestAnimationFrame(pintarN);
    };
    var arrancarN = function () {
      if (quieto) { requestAnimationFrame(pintarN); return; }
      if (nAnda || !nVivo) return;
      nAnda = true; nAntes = null; requestAnimationFrame(pintarN);
    };
    if ('ResizeObserver' in window) new ResizeObserver(function () { nw = 0; if (medirN() && (quieto || !nAnda)) requestAnimationFrame(pintarN); }).observe(cajaN);
    alVer(cajaN, function (ver) { nVivo = ver; if (ver) arrancarN(); else nAnda = false; });
  }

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

  todos('.hero-titulo, .titulo.t-l, .cierre-titulo').forEach(partir);

  // ── 10. Entradas ───────────────────────────────────────────────────────────────────
  // Cada sección entra cuando llega a la pantalla: su línea se traza, su título sube palabra
  // por palabra y sus piezas llegan una tras otra (el CSS dice cómo; aquí se marca qué y
  // cuándo). Si cambia el actor, las secciones del actor nuevo entran otra vez.
  if (!quieto && conOjo) {
    // Qué piezas llegan en cada sección, en el orden en que llegan.
    var PIEZAS = '.hero-linea, .hero-texto > .bajada, .hero-texto > .hero-botones, .orbita, ' +
      '.demos-texto .ceja, .demos-texto .bajada, .demos-indice > li, .escena, ' +
      '.enlace-cab2 .mono, .enlace-cab2 .bajada, .sinapsis, .carrusel-flechas, .tomo:not(.copia), .enlace-pie, ' +
      '.villano .ceja, .villano .bajada, .solucion .ceja, .solucion .bajada, ' +
      '.modelo-int .ceja, .modelo-int .bajada, .financia-modelo, .financia, ' +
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
