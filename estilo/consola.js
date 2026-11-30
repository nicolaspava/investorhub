/* La Curaduría · landing de La Consola (/consola): lo que no está en reticula.js.
   1. El instrumento del hero: La Curaduría al centro (la esfera coral) y los cinco actores
      en órbita. El hero es para todos: al llegar, los cinco se ven igual. Cuando la persona
      elige un actor (en la cápsula, en el dibujo o con ?para=), ese pasa al frente y su señal
      viaja al centro. Tocar un actor en el dibujo lo elige y baja a la sección «Quién eres».
   2. La luz que sigue al cursor en las celdas de «Lo que La Consola ya hace».
   Sin dependencias. Con «reducir movimiento», el instrumento se dibuja quieto. */
(function () {
  var id = function (n) { return document.getElementById(n); };
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 1. El instrumento ──────────────────────────────────────────────────────────────
  var lista = id('actores-lista'), lienzo = id('orbita'), caja = id('orbita-caja');
  if (lista && lienzo && caja && lienzo.getContext) {
    var ctx = lienzo.getContext('2d');
    var pastillas = Array.prototype.slice.call(lista.querySelectorAll('.pastilla'));
    var rotuloActor = id('orbita-actor'), rotuloEstado = id('orbita-estado');

    // Tres órbitas, medidas en radios de la esfera. incl = cuánto se acuesta el anillo;
    // giro = cuánto se ladea; vel = radianes por segundo cuando nadie de ese anillo está elegido.
    var ANILLOS = [
      { r: 1.78, incl: 0.62, giro: -0.44, vel: 0.050, fase: 0.9 },
      { r: 2.44, incl: 0.80, giro: 0.36, vel: -0.034, fase: 2.4 },
      { r: 3.06, incl: 0.46, giro: -0.12, vel: 0.024, fase: 4.1 }
    ];
    // En qué anillo va cada actor y en qué punto de la vuelta.
    var SITIOS = { artistas: [0, 0], equipos: [1, 0], espacios: [1, Math.PI], medios: [2, 0], publico: [2, Math.PI * 0.86] };
    var FRENTE = 0.62;   // el ángulo donde queda el elegido: adelante y a la derecha de la esfera
    var nodos = pastillas.map(function (b) {
      var clave = b.getAttribute('data-actor'), s = SITIOS[clave] || [0, 0];
      return { clave: clave, nombre: b.textContent.trim().toLowerCase(), anillo: s[0], a0: s[1], boton: b, luz: 0, x: 0, y: 0, d: 0 };
    });
    ANILLOS.forEach(function (an) { an.meta = an.fase; });

    var W = 0, H = 0, U = 0, cx = 0, cy = 0, dpr = 1;
    var elegido = null, yaEligio = false, tInicio = null, tAntes = null, tSenal = 0, andando = false, aLaVista = true;

    var medir = function () {
      var r = caja.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      U = W * 0.118; cx = W * 0.5; cy = H * 0.5;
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
    var suave = function (p) { return 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), 3); };

    var dibujarNodo = function (n, entrada) {
      var delante = n.d >= 0, es = n === elegido;
      var aro = es ? n.luz : 0;
      var alfa = (delante ? 1 : 0.42) * entrada;
      var radio = (delante ? 3.4 : 2.6) + n.luz * 1.8;
      if (aro > 0.01) {
        ctx.beginPath(); ctx.arc(n.x, n.y, 9 + aro * 3, 0, 6.2832);
        ctx.strokeStyle = 'rgba(237,237,230,' + (0.34 * aro * entrada) + ')'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(n.x, n.y, radio, 0, 6.2832);
      ctx.fillStyle = 'rgba(237,237,230,' + (alfa * (0.5 + 0.5 * n.luz)) + ')'; ctx.fill();
      // El nombre va hacia afuera: a la derecha si el actor está a la derecha del centro.
      var aLaDerecha = n.x >= cx;
      ctx.font = '500 ' + (W < 420 ? 10.5 : 11.5) + 'px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = aLaDerecha ? 'left' : 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(237,237,230,' + (alfa * (0.46 + 0.54 * n.luz)) + ')';
      ctx.fillText(n.nombre, n.x + (aLaDerecha ? 1 : -1) * (14 + n.luz * 3), n.y + 0.5);
    };

    var dibujar = function (t) {
      if (tInicio === null) tInicio = t;
      var dt = tAntes === null ? 0 : Math.min((t - tAntes) / 1000, 0.05);
      tAntes = t;
      var seg = (t - tInicio) / 1000;
      var entra = quieto ? 1 : suave(seg / 1.5);

      // Cada anillo sigue su meta: si lleva al elegido, la meta es el frente; si no, deriva.
      ANILLOS.forEach(function (an, k) {
        if (elegido && elegido.anillo === k) {
          var quiere = FRENTE - elegido.a0 + (quieto ? 0 : 0.1 * Math.sin(seg * 0.45));
          // Se va por el camino corto.
          an.meta = quiere + Math.round((an.fase - quiere) / 6.2832) * 6.2832;
        } else {
          an.meta += an.vel * dt;
        }
        an.fase += (an.meta - an.fase) * (quieto ? 1 : 1 - Math.exp(-dt * 2.6));
      });
      nodos.forEach(function (n) {
        var p = punto(ANILLOS[n.anillo], n.a0 + ANILLOS[n.anillo].fase);
        n.x = p.x; n.y = p.y; n.d = p.d;
        // Sin nadie elegido, los cinco se ven igual, a media luz.
        var quiereLuz = elegido ? (n === elegido ? 1 : 0) : 0.55;
        n.luz += (quiereLuz - n.luz) * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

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

      // La luz coral, detrás de todo.
      var luz = ctx.createRadialGradient(cx, cy, U * 0.6, cx, cy, U * 3.5);
      luz.addColorStop(0, 'rgba(255,106,98,' + (0.26 * entra) + ')');
      luz.addColorStop(0.45, 'rgba(255,106,98,' + (0.07 * entra) + ')');
      luz.addColorStop(1, 'rgba(255,106,98,0)');
      ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);

      // Las mitades de atrás de los anillos y los actores que están detrás.
      ANILLOS.forEach(function (an, k) {
        var e = quieto ? 1 : suave((seg - 0.15 * k) / 1.4), suyo = elegido && elegido.anillo === k;
        ctx.strokeStyle = 'rgba(237,237,230,' + ((suyo ? 0.16 : 0.1) * e) + ')';
        medioAnillo(an, Math.PI, 6.2832, 0.9 + 0.1 * e);
      });
      nodos.forEach(function (n) { if (n.d < 0) dibujarNodo(n, entra); });

      // La esfera.
      var cuerpo = ctx.createRadialGradient(cx - U * 0.36, cy - U * 0.42, U * 0.04, cx, cy, U * 1.02);
      cuerpo.addColorStop(0, '#FFD0CB'); cuerpo.addColorStop(0.16, '#FF8F88'); cuerpo.addColorStop(0.48, '#FF6A62');
      cuerpo.addColorStop(0.8, '#B92F28'); cuerpo.addColorStop(1, '#4A0F0C');
      ctx.globalAlpha = entra;
      ctx.beginPath(); ctx.arc(cx, cy, U * (0.9 + 0.1 * entra), 0, 6.2832); ctx.fillStyle = cuerpo; ctx.fill();
      ctx.globalAlpha = 1;

      // La señal: una línea cian del elegido al borde de la esfera y un pulso que la recorre.
      if (elegido && elegido.luz > 0.05) {
        var dx = elegido.x - cx, dy = elegido.y - cy, dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / dist, uy = dy / dist, bx = cx + ux * U * 1.04, by = cy + uy * U * 1.04;
        if (dist > U * 1.2) {
          ctx.strokeStyle = 'rgba(117,230,249,' + (0.42 * elegido.luz) + ')';
          ctx.beginPath(); ctx.moveTo(elegido.x - ux * 10, elegido.y - uy * 10); ctx.lineTo(bx, by); ctx.stroke();
          if (!quieto) {
            tSenal += dt;
            var ciclo = (tSenal % 2.8) / 2.8;
            if (ciclo < 0.5) {
              var q = suave(ciclo / 0.5), px = elegido.x + (bx - elegido.x) * q, py = elegido.y + (by - elegido.y) * q;
              ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 6.2832); ctx.fillStyle = 'rgba(117,230,249,' + elegido.luz + ')'; ctx.fill();
              ctx.beginPath(); ctx.arc(px, py, 7, 0, 6.2832); ctx.fillStyle = 'rgba(117,230,249,' + (0.16 * elegido.luz) + ')'; ctx.fill();
            } else {
              // El pulso llegó: una onda sale de la esfera y se apaga.
              var o = (ciclo - 0.5) / 0.5;
              ctx.strokeStyle = 'rgba(255,138,131,' + (0.5 * (1 - o) * elegido.luz) + ')';
              ctx.beginPath(); ctx.arc(cx, cy, U * (1.04 + 0.7 * suave(o)), 0, 6.2832); ctx.stroke();
            }
          }
        }
      }

      // Las mitades de adelante y los actores que están delante.
      ANILLOS.forEach(function (an, k) {
        var e = quieto ? 1 : suave((seg - 0.15 * k) / 1.4), suyo = elegido && elegido.anillo === k;
        ctx.strokeStyle = 'rgba(237,237,230,' + ((suyo ? 0.42 : 0.2) * e) + ')';
        medioAnillo(an, 0, Math.PI, 0.9 + 0.1 * e);
      });
      nodos.forEach(function (n) { if (n.d >= 0) dibujarNodo(n, entra); });

      if (andando && !quieto) requestAnimationFrame(dibujar);
    };
    var arrancar = function () {
      if (quieto) { tAntes = null; requestAnimationFrame(dibujar); return; }
      if (andando || !aLaVista) return;
      andando = true; tAntes = null; requestAnimationFrame(dibujar);
    };

    // El actor elegido se lee de la cápsula: es la misma fuente que usa el resto de la página.
    var leerElegido = function () {
      var b = lista.querySelector('.pastilla[aria-selected="true"]');
      // Hasta que la persona elija, el hero no destaca a nadie.
      var clave = yaEligio && b && b.getAttribute('data-actor');
      var nuevo = null;
      nodos.forEach(function (n) { if (n.clave === clave) nuevo = n; });
      if (nuevo === elegido) return;
      elegido = nuevo; tSenal = 0;
      var articulo = clave && document.querySelector('.actor[data-actor="' + clave + '"]');
      if (articulo) {
        if (rotuloActor) rotuloActor.textContent = articulo.getAttribute('data-nombre');
        if (rotuloEstado) {
          var hoy = articulo.querySelectorAll('.tag-hoy').length, pronto = articulo.querySelectorAll('.tag-gris').length;
          rotuloEstado.textContent = hoy + ' hoy · ' + pronto + ' pronto';
        }
      }
      if (quieto) arrancar();
    };
    try { yaEligio = !!new URLSearchParams(location.search).get('para'); } catch (e) {}
    lista.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('.pastilla')) { yaEligio = true; setTimeout(leerElegido, 0); } });
    lista.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { yaEligio = true; setTimeout(leerElegido, 0); } });
    if ('MutationObserver' in window) {
      new MutationObserver(leerElegido).observe(lista, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    } else {
      lista.addEventListener('click', function () { setTimeout(leerElegido, 0); });
    }

    // Tocar un actor en el dibujo es lo mismo que tocar su pastilla.
    var cerca = function (ev) {
      var r = lienzo.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, mejor = null, menor = 26;
      nodos.forEach(function (n) {
        var ancho = n.nombre.length * 7 + 18, dx = x - n.x, dy = y - n.y;
        // El nombre también cuenta como zona de toque.
        var enNombre = Math.abs(dy) < 12 && (n.x >= cx ? dx > 0 && dx < ancho : dx < 0 && -dx < ancho);
        var d = enNombre ? 0 : Math.sqrt(dx * dx + dy * dy);
        if (d < menor) { menor = d; mejor = n; }
      });
      return mejor;
    };
    lienzo.addEventListener('pointermove', function (ev) { lienzo.style.cursor = cerca(ev) ? 'pointer' : ''; });
    lienzo.addEventListener('click', function (ev) {
      var n = cerca(ev);
      if (!n) return;
      n.boton.click();
      // Elegir en el dibujo lleva a la sección donde se ve lo de ese actor.
      var quien = id('quien');
      if (quien) quien.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
    });

    medir();
    leerElegido();
    if ('ResizeObserver' in window) new ResizeObserver(function () { medir(); if (quieto || !andando) requestAnimationFrame(dibujar); }).observe(caja);
    else window.addEventListener('resize', medir);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        aLaVista = e[0].isIntersecting;
        if (aLaVista) arrancar(); else andando = false;
      }, { threshold: 0.05 }).observe(caja);
    }
    arrancar();
    // Los nombres se vuelven a pintar cuando carga la letra.
    if (document.fonts && document.fonts.load) document.fonts.load('500 12px "Geist Mono"').then(function () { if (quieto) requestAnimationFrame(dibujar); });
  }

  // ── 2. La luz de las celdas ────────────────────────────────────────────────────────
  var celdas = id('celdas');
  if (celdas && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    var lasCeldas = Array.prototype.slice.call(celdas.querySelectorAll('.celda'));
    celdas.addEventListener('pointermove', function (ev) {
      lasCeldas.forEach(function (c) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    });
  }
})();
