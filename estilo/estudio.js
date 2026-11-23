/* La Consola de La Curaduría · la página /estudio.
   Decide qué mostrar (sin campaña, campaña recién creada, panel) y dónde se guarda:

   · Modo demo: sin supabaseUrl/supabaseAnon en estudio-config.js, o sin sesión. La campaña
     vive en este navegador (localStorage) y la página lo dice.
   · Con cuenta: la persona entra con un enlace al correo o con Google (Supabase Auth, flujo
     implícito: el enlace vuelve con la sesión en la dirección). La campaña se guarda además
     en la tabla estudio_campanas, protegida por fila. Lo local se conserva como respaldo.

   Habla con Supabase por su API web, sin librerías. */
(function () {
  var C = window.ESTUDIO || {}, D = window.EstudioDatos;
  var raiz = document.getElementById('estudio');
  var cuenta = document.getElementById('cuenta'), botonSalir = document.getElementById('salir');
  if (!raiz || !D) return;

  var K = { doc: 'estudio:campana', borrador: 'estudio:borrador', sesion: 'estudio:sesion', dentro: 'estudio:dentro', nube: 'estudio:nube' };
  var leer = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var escribir = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var borrar = function (k) { try { localStorage.removeItem(k); } catch (e) {} };
  var esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var base = String(C.supabaseUrl || '').replace(/\/+$/, '');
  var conNube = !!(base && C.supabaseAnon);
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var estaPagina = location.origin + (local ? location.pathname : location.pathname.replace(/\.html$/, ''));
  var rutaLanding = '/landing.html';
  var sesion = null, doc = null;

  // ── Supabase ────────────────────────────────────────────
  var pedir = function (ruta, op) {
    op = op || {};
    var h = { apikey: C.supabaseAnon, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (sesion && !op.anonimo ? sesion.access_token : C.supabaseAnon) };
    if (op.prefer) h.Prefer = op.prefer;
    return fetch(base + ruta, { method: op.metodo || 'GET', headers: h, body: op.cuerpo ? JSON.stringify(op.cuerpo) : undefined });
  };
  // El enlace del correo (o Google) vuelve con la sesión después del «#».
  var tomarSesionDelEnlace = function () {
    if (location.hash.indexOf('access_token=') < 0 && location.hash.indexOf('error') < 0) return null;
    var p = new URLSearchParams(location.hash.slice(1)), error = p.get('error_description');
    history.replaceState(null, '', location.pathname + location.search);
    if (p.get('access_token')) {
      escribir(K.sesion, { access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expira: Date.now() + Number(p.get('expires_in') || 3600) * 1000 });
    }
    return error;
  };
  var asegurarSesion = async function () {
    var s = leer(K.sesion);
    if (!conNube || !s || !s.access_token) return (sesion = null);
    sesion = s;
    try {
      if (s.expira - 90000 < Date.now()) {
        var r = await pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', anonimo: true, cuerpo: { refresh_token: s.refresh_token } });
        if (!r.ok) throw new Error('sesión vencida');
        var d = await r.json();
        sesion = { access_token: d.access_token, refresh_token: d.refresh_token, expira: Date.now() + d.expires_in * 1000, correo: s.correo };
        escribir(K.sesion, sesion);
      }
      if (!sesion.correo) {
        var u = await pedir('/auth/v1/user');
        if (!u.ok) throw new Error('sin usuario');
        sesion.correo = (await u.json()).email || '';
        escribir(K.sesion, sesion);
      }
    } catch (e) { borrar(K.sesion); sesion = null; }
    return sesion;
  };
  var cargarNube = async function () {
    var r = await pedir('/rest/v1/estudio_campanas?select=id,estado&order=actualizada.desc&limit=1');
    if (!r.ok) throw new Error('Supabase ' + r.status);
    return (await r.json())[0] || null;
  };
  var guardarNube = async function () {
    if (!(await asegurarSesion())) throw new Error('sin sesión');
    var cuerpo = { nombre: String(doc.campana.nombre || 'Mi campaña').slice(0, 160), estado: doc };
    var idNube = leer(K.nube), r;
    if (idNube) {
      r = await pedir('/rest/v1/estudio_campanas?id=eq.' + encodeURIComponent(idNube), { metodo: 'PATCH', cuerpo: cuerpo, prefer: 'return=minimal' });
      if (!r.ok) throw new Error('Supabase ' + r.status);
    } else {
      r = await pedir('/rest/v1/estudio_campanas', { metodo: 'POST', cuerpo: cuerpo, prefer: 'return=representation' });
      if (!r.ok) throw new Error('Supabase ' + r.status);
      escribir(K.nube, (await r.json())[0].id);
    }
  };

  // ── Guardado ────────────────────────────────────────────
  var reloj = null;
  var avisar = function (texto) { var a = document.getElementById('estado-guardado'); if (a) a.textContent = texto; };
  var alCambiar = function () {
    escribir(K.doc, doc);
    if (!sesion) return;
    avisar('Guardando…');
    clearTimeout(reloj);
    reloj = setTimeout(function () {
      guardarNube().then(function () { avisar('Guardado en tu cuenta'); },
        function () { avisar('No pudimos guardar en tu cuenta. Tus cambios siguen en este navegador.'); });
    }, 900);
  };

  // ── Pantallas ───────────────────────────────────────────
  var pintarCuenta = function () {
    if (cuenta) cuenta.textContent = sesion ? sesion.correo : (conNube ? '' : 'Modo demo');
    if (botonSalir) botonSalir.hidden = !sesion;
  };

  var formularioEntrar = function (titulo) {
    return '<form class="puerta-form" id="entrar" novalidate>' +
        '<label>' + titulo + '<input name="correo" type="email" autocomplete="email" inputmode="email" required></label>' +
        '<p class="puerta-error" id="entrar-error" role="alert" hidden></p>' +
        '<button class="boton boton-coral boton-grande" type="submit">Enviarme el enlace para entrar</button>' +
        (C.conGoogle ? '<button class="boton boton-grande" type="button" id="con-google">Entrar con Google</button>' : '') +
      '</form>';
  };
  var conectarEntrar = function () {
    var f = document.getElementById('entrar');
    if (!f) return;
    var error = document.getElementById('entrar-error');
    var decir = function (t) { error.textContent = t; error.hidden = false; };
    f.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var correo = String(f.elements.correo.value).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return decir('Escribe un correo válido.');
      var boton = f.querySelector('[type=submit]');
      boton.disabled = true; boton.textContent = 'Enviando…'; error.hidden = true;
      try {
        var r = await pedir('/auth/v1/otp?redirect_to=' + encodeURIComponent(estaPagina), { metodo: 'POST', anonimo: true, cuerpo: { email: correo, create_user: true } });
        if (r.status === 429) throw new Error('Ya te enviamos un enlace hace poco. Espera un minuto y vuelve a intentar.');
        if (!r.ok) throw new Error('No pudimos enviar el enlace. Intenta de nuevo en un momento.');
        f.outerHTML = '<p class="p-vacio"><b>Revisa tu correo.</b> Te enviamos un enlace a ' + esc(correo) + '. Ábrelo en este mismo navegador y vuelves a tu campaña, que sigue guardada aquí mientras tanto.</p>';
        if (window.lcEvento) window.lcEvento('sign_up_click', { origen: 'estudio' });
      } catch (e) {
        boton.disabled = false; boton.textContent = 'Enviarme el enlace para entrar';
        decir(e.message || 'No pudimos enviar el enlace.');
      }
    });
    var g = document.getElementById('con-google');
    if (g) g.addEventListener('click', function () {
      location.href = base + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(estaPagina);
    });
  };

  var pintarVacio = function (errorEnlace) {
    raiz.innerHTML = '<div class="puerta">' +
      (errorEnlace ? '<p class="puerta-error" role="alert">El enlace ya se usó o venció. Pide uno nuevo.</p>' : '') +
      '<h1 class="titulo t-l">Todavía no tienes una campaña.</h1>' +
      '<p class="bajada">Créala en dos minutos: le pones nombre, dices qué vas a promover y qué quieres conseguir.</p>' +
      '<div><button class="boton boton-coral boton-grande" type="button" id="en-blanco">Crear mi campaña <span class="flecha">→</span></button></div>' +
      (conNube ? '<p class="puerta-nota">¿Ya tienes una campaña guardada? Entra con tu correo.</p>' + formularioEntrar('Tu correo') : '') +
      '</div>';
    conectarEntrar();
    // La landing ya no tiene el formulario: la campaña empieza aquí, en blanco, y se completa en el panel.
    document.getElementById('en-blanco').addEventListener('click', function () {
      doc = D.nuevoDoc({ nombre: 'Mi campaña' });
      escribir(K.doc, doc);
      if (sesion) { alCambiar(); pintarPanel(); } else pintarPuerta();
    });
  };

  var resumenDe = function (c) {
    return '<div class="tarjeta puerta-resumen"><span class="mono contexto">Campaña de prensa</span><p class="t-tarjeta">' + esc(c.nombre) + '</p>' +
      '<p>' + esc([c.proyecto, c.novedad, c.meta].filter(Boolean).join(' · ')) + '</p><p>' + esc(c.objetivo) + '</p></div>';
  };

  var pintarPuerta = function (errorEnlace) {
    raiz.innerHTML = '<div class="puerta">' +
      (errorEnlace ? '<p class="puerta-error" role="alert">El enlace ya se usó o venció. Pide uno nuevo.</p>' : '') +
      '<h1 class="titulo t-l">Tu campaña está creada. Guárdala para continuar.</h1>' +
      resumenDe(doc.campana) +
      (conNube
        ? '<p class="puerta-nota">Crea tu cuenta o inicia sesión con tu correo: no necesitas contraseña. Tu campaña ya está guardada en este navegador y pasa a tu cuenta apenas entres.</p>' +
          formularioEntrar('Tu correo') +
          '<p><button class="enlace" type="button" id="sin-cuenta">Seguir sin cuenta por ahora</button></p>'
        : '<p class="estudio-aviso"><span><b>Modo demo.</b> Las cuentas todavía no están conectadas: tu campaña se guarda solo en este navegador, no en una cuenta real.</span></p>' +
          '<div><button class="boton boton-coral boton-grande" type="button" id="sin-cuenta">Entrar al panel <span class="flecha">→</span></button></div>') +
      '</div>';
    conectarEntrar();
    document.getElementById('sin-cuenta').addEventListener('click', function () { escribir(K.dentro, true); pintarPanel(); });
  };

  // Llegó una campaña nueva desde la landing y ya había una en este navegador.
  var pintarElegir = function (borrador) {
    var nueva = D.nuevoDoc(borrador);
    raiz.innerHTML = '<div class="puerta">' +
      '<h1 class="titulo t-l">Ya tienes una campaña en curso.</h1>' +
      '<p class="bajada">El demo guarda una campaña a la vez. Puedes seguir con la que tienes o empezar la nueva en su lugar.</p>' +
      resumenDe(doc.campana) +
      '<div class="p-fila-botones"><button class="boton boton-coral boton-grande" type="button" id="seguir">Seguir con «' + esc(doc.campana.nombre) + '»</button>' +
      '<button class="boton boton-grande" type="button" id="otra">Tener las dos <span class="tag">Pro</span></button></div>' +
      '<p class="puerta-nota"><button class="enlace" type="button" id="reemplazar">Reemplazarla por «' + esc(nueva.campana.nombre) + '»</button>. La campaña anterior se borra de este navegador.</p>' +
      '</div>';
    document.getElementById('seguir').addEventListener('click', function () { borrar(K.borrador); pintarPanel(); });
    document.getElementById('otra').addEventListener('click', function () { window.EstudioPaywall('campanas'); });
    document.getElementById('reemplazar').addEventListener('click', function () {
      doc = nueva; borrar(K.borrador); borrar(K.nube); escribir(K.doc, doc);
      if (sesion) alCambiar();
      pintarPanel();
    });
  };

  var pintarPanel = function () {
    var c = doc.campana;
    var pronto = ['Audiencias y redes', 'Booking y eventos', 'Colaboraciones y patrocinios', 'Ventas'];
    raiz.innerHTML =
      '<div class="estudio-aviso">' + (sesion
        ? '<span><b id="estado-guardado">Guardado en tu cuenta</b></span>'
        : '<span><b>Modo demo.</b> Tu campaña se guarda solo en este navegador' + (conNube ? '.' : ': las cuentas todavía no están conectadas.') + '</span>' +
          (conNube ? '<button class="boton boton-chico" type="button" id="crear-cuenta">Crear mi cuenta para guardarla</button>' : '')) +
      '</div>' +
      '<div class="estudio-marco">' +
        '<nav class="app-lado" aria-label="Tipos de campaña">' +
          '<div class="app-proyecto"><span class="caratula"></span><span><b>' + esc(c.proyecto || 'Mi proyecto') + '</b><small>' + esc(c.novedad) + '</small></span></div>' +
          '<span class="app-lado-rotulo">Campañas</span>' +
          '<span class="app-nav activo"><i class="ic" style="--i:url(/iconos/megaphone-simple.svg)"></i>Prensa</span>' +
          pronto.map(function (p) { return '<span class="app-nav pronto">' + p + '<em>Pronto</em></span>'; }).join('') +
          '<span class="app-lado-rotulo">Recursos</span>' +
          '<a class="app-nav" href="' + rutaLanding + '#enlace"><i class="ic" style="--i:url(/iconos/graduation-cap.svg)"></i>ENLACE</a>' +
          '<button class="boton app-nueva" type="button" id="nueva">Nueva campaña</button>' +
        '</nav>' +
        '<div class="panel-raiz" id="panel"></div>' +
      '</div>';
    window.EstudioPanel(document.getElementById('panel'), { doc: doc, alCambiar: alCambiar });
    document.getElementById('nueva').addEventListener('click', function () {
      window.EstudioPaywall('campanas');
    });
    var cc = document.getElementById('crear-cuenta');
    if (cc) cc.addEventListener('click', function () { borrar(K.dentro); pintarPuerta(); window.scrollTo(0, 0); });
    pintarCuenta();
  };

  if (botonSalir) botonSalir.addEventListener('click', async function () {
    try { await pedir('/auth/v1/logout', { metodo: 'POST' }); } catch (e) {}
    // Al salir se limpia este navegador: la campaña queda en la cuenta.
    [K.sesion, K.doc, K.nube, K.dentro, K.borrador].forEach(borrar);
    sesion = null; doc = null;
    pintarCuenta(); pintarVacio();
  });

  // ── Arranque ────────────────────────────────────────────
  (async function () {
    var errorEnlace = tomarSesionDelEnlace();
    var borrador = leer(K.borrador);
    doc = leer(K.doc);
    await asegurarSesion();
    pintarCuenta();

    if (sesion) {
      try {
        if (doc && !leer(K.nube)) await guardarNube();                 // la campaña local pasa a la cuenta
        else if (!doc) { var fila = await cargarNube(); if (fila) { doc = fila.estado; escribir(K.doc, doc); escribir(K.nube, fila.id); } }
      } catch (e) { /* sin conexión con la cuenta: se sigue con lo local */ }
    }

    if (borrador && doc && doc.campana) return pintarElegir(borrador);
    if (borrador) {
      doc = D.nuevoDoc(borrador);
      escribir(K.doc, doc); borrar(K.borrador); borrar(K.dentro);
      if (sesion) { try { await guardarNube(); } catch (e) {} return pintarPanel(); }
      return pintarPuerta(errorEnlace);
    }
    if (!doc || !doc.campana) return pintarVacio(errorEnlace);
    if (sesion || leer(K.dentro)) return pintarPanel();
    pintarPuerta(errorEnlace);
  })();

  if (window.lcVista) window.lcVista('estudio-panel');
})();
