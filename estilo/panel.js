/* El Estudio de La Curaduría · el panel de una campaña.
   Es el mismo código en la landing (con datos de ejemplo, en memoria) y en /estudio (con la
   campaña de la persona). No sabe dónde se guarda: cada cambio se avisa con alCambiar(doc)
   y quien lo usa decide qué hacer con el documento.

   window.EstudioPanel(raiz, { doc, ejemplo, alCambiar, alPaywall }) → { ir(pestaña), doc }
   window.EstudioDatos  → { nuevoDoc(borrador), docEjemplo() }
   window.EstudioPaywall(motivo) → abre la invitación a suscribirse */
(function () {
  var C = window.ESTUDIO || {};

  var ESTADOS = ['Por contactar', 'Contactado', 'En conversación', 'Confirmado', 'Cerrado'];
  var PESTANAS = [['resumen', 'Resumen'], ['materiales', 'Materiales'], ['contactos', 'Contactos'],
                  ['seguimiento', 'Seguimiento'], ['agenda', 'Agenda'], ['resultados', 'Resultados']];
  var TIPOS = ['Medio', 'Radio', 'Pódcast', 'Creador de contenido', 'Programador', 'Aliado'];
  var MATERIALES = [
    ['bio', 'Biografía', 'Una corta de cinco líneas y una larga, en tercera persona.'],
    ['fotos', 'Fotos de prensa', 'En alta, horizontales y verticales, con el crédito de quien las tomó.'],
    ['musica', 'Lo que vas a promover', 'Un solo enlace para escuchar o ver.'],
    ['comunicado', 'Comunicado', 'Qué pasa, cuándo y por qué importa.'],
    ['creditos', 'Ficha y créditos', 'Quién hizo qué.'],
    ['contacto', 'Contacto de prensa', 'Un nombre y un correo que respondan.']
  ];
  // Recursos de ENLACE, uno por momento de la campaña. Son ejemplos: la biblioteca está en preparación.
  var RECURSOS = {
    resumen: { titulo: 'Cómo definir un objetivo de prensa', puntos: [
      'Elige un solo resultado principal: publicaciones, entrevistas, radio o alianzas.',
      'Ponle una cifra y una fecha que puedas revisar.',
      'Escribe para quién es la noticia: qué público y en qué ciudad.'],
      prompt: 'Ayúdame a escribir el objetivo de una campaña de prensa. Mi proyecto es [proyecto]. Voy a promover [novedad] el [fecha]. Quiero conseguir [resultado]. Devuélveme un objetivo en una frase, con una cifra y una fecha, y tres riesgos que debería prever.' },
    materiales: { titulo: 'Qué necesita tu press kit', puntos: [
      'Una biografía corta de cinco líneas y una larga.',
      'Fotos en alta con el crédito de quien las tomó.',
      'Un solo enlace para escuchar o ver lo que promueves.',
      'Un contacto que responda.'],
      prompt: 'Revisa esta biografía y devuélveme una versión de cinco líneas para prensa, en tercera persona y sin adjetivos vacíos: [pega tu biografía].' },
    contactos: { titulo: 'Cómo encontrar medios afines a tu proyecto', puntos: [
      'Empieza por los medios que ya cubren proyectos parecidos al tuyo.',
      'Anota a la persona, no solo al medio.',
      'Incluye radios comunitarias y universitarias, blogs y pódcast.',
      'Diez contactos bien elegidos sirven más que cien al azar.'],
      prompt: 'Dime qué tipos de medios, programas y espacios suelen cubrir [género] en [ciudad] y qué debería revisar en cada uno antes de escribirles. No inventes nombres: dime cómo encontrarlos.' },
    seguimiento: { titulo: 'Cómo hacer seguimiento', puntos: [
      'Después de cada conversación, anota la fecha y lo que se dijo.',
      'Define siempre la próxima acción.',
      'Espera unos días antes de volver a escribir, y aporta algo nuevo.',
      'Un no también se registra: cierra y sigue.'],
      prompt: 'Escribe un mensaje breve de seguimiento para [medio], al que le escribí hace [días] días sobre [novedad]. Tono cercano y profesional, con este dato nuevo: [dato].' },
    agenda: { titulo: 'Cómo proponer una entrevista', puntos: [
      'Propón un tema, no solo «hablar del lanzamiento».',
      'Ofrece dos o tres horarios concretos.',
      'Envía el press kit en el mismo mensaje.',
      'Confirma el día anterior.'],
      prompt: 'Ayúdame a proponerle una entrevista a [programa o medio]. Mi proyecto es [proyecto] y lanzo [novedad]. Dame tres temas de conversación que le interesen a su audiencia y un mensaje de máximo ocho líneas.' },
    resultados: { titulo: 'Cómo evaluar los resultados', puntos: [
      'Compara lo conseguido con la meta que escribiste al comienzo.',
      'Guarda el enlace de cada publicación.',
      'Anota qué mensaje y qué canal funcionaron.',
      'Agradece: cada publicación es una relación para la próxima campaña.'],
      prompt: 'Con estos resultados de mi campaña de prensa: [pega tus resultados], ayúdame a escribir un balance de una página: qué funcionó, qué no y qué haría distinto.' }
  };
  var PAYWALL = {
    almacenamiento: ['Sube tus archivos al press kit', 'Con la suscripción guardas fotos, comunicados y documentos junto a tu campaña, listos para compartir.'],
    contactos: ['Gestiona más contactos', 'Con la suscripción cargas tu lista completa de medios y la organizas por campaña.'],
    informes: ['Comparte un informe de resultados', 'Con la suscripción conviertes tus resultados en un informe para tu equipo, tus aliados o tus patrocinadores.'],
    campanas: ['Crea más campañas', 'Con la suscripción llevas varias campañas a la vez, cada una con sus contactos y su seguimiento.']
  };

  var esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var fechaCorta = function (f) {
    var p = String(f || '').split('-');
    return p.length === 3 ? Number(p[2]) + ' ' + MESES[Number(p[1]) - 1] + ' ' + p[0] : '';
  };
  var lista = function (a) {
    a = (a || []).map(function (x) { return String(x).toLowerCase(); });
    return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  };

  // ── Documentos ──────────────────────────────────────────
  var nuevoDoc = function (b) {
    b = b || {};
    var logros = b.logros && b.logros.length ? b.logros : ['Publicaciones'];
    var novedad = b.novedad || 'Otra novedad';
    return {
      v: 1,
      campana: {
        nombre: b.nombre || 'Mi campaña', proyecto: b.proyecto || '', novedad: novedad, logros: logros,
        meta: b.meta || '', fecha: b.fecha || '', tipo: 'prensa',
        objetivo: 'Conseguir ' + lista(logros) + ' para ' + (novedad === 'Otra novedad' ? 'la novedad' : 'el ' + novedad.toLowerCase()) +
                  (b.proyecto ? ' de ' + b.proyecto : '') + '.'
      },
      materiales: {},
      // Tres contactos de muestra para que el panel no arranque vacío. Se pueden quitar.
      contactos: [
        { id: uid(), medio: 'Radio universitaria', persona: 'Programa de música local', tipo: 'Radio', estado: 'Por contactar', proxima: '', fecha: '', ejemplo: true },
        { id: uid(), medio: 'Revista digital', persona: 'Sección de lanzamientos', tipo: 'Medio', estado: 'Por contactar', proxima: '', fecha: '', ejemplo: true },
        { id: uid(), medio: 'Pódcast de música', persona: 'Entrevistas', tipo: 'Pódcast', estado: 'Por contactar', proxima: '', fecha: '', ejemplo: true }
      ],
      resultados: [],
      creada: new Date().toISOString()
    };
  };
  var docEjemplo = function () {
    var c = function (medio, persona, tipo, estado, proxima, fecha) {
      return { id: uid(), medio: medio, persona: persona, tipo: tipo, estado: estado, proxima: proxima || '', fecha: fecha || '', ejemplo: true };
    };
    return {
      v: 1,
      campana: {
        nombre: 'Lanzamiento del EP «Marea Alta»', proyecto: 'Marea Alta', novedad: 'Álbum',
        logros: ['Publicaciones', 'Entrevistas'], meta: '10 publicaciones', fecha: '2027-04-24', tipo: 'prensa',
        objetivo: 'Conseguir 10 publicaciones y entrevistas para el lanzamiento del EP antes del 24 de abril.'
      },
      materiales: { bio: true, fotos: true, musica: true },
      contactos: [
        c('Agenda cultural de la ciudad', 'Cartelera', 'Medio', 'Por contactar', 'Enviar el comunicado'),
        c('Pódcast de música local', 'Entrevistas', 'Pódcast', 'Por contactar'),
        c('Blog de música independiente', 'Reseñas', 'Medio', 'Contactado', 'Volver a escribir el lunes'),
        c('Emisora comunitaria', 'Programa de la tarde', 'Radio', 'Contactado'),
        c('Revista digital', 'Sección de lanzamientos', 'Medio', 'En conversación', 'Enviar fotos en alta'),
        c('Sala del centro', 'Programación', 'Programador', 'En conversación', 'Confirmar la fecha'),
        c('Radio universitaria', 'Programa de música local', 'Radio', 'Confirmado', 'Llegar 15 minutos antes', '2027-04-28')
      ],
      resultados: [
        { id: uid(), medio: 'Blog de música independiente', enlace: '', fecha: '2027-04-10', ejemplo: true },
        { id: uid(), medio: 'Agenda cultural de la ciudad', enlace: '', fecha: '2027-04-14', ejemplo: true }
      ],
      creada: '2027-03-15T12:00:00.000Z'
    };
  };

  // ── Invitación a suscribirse ────────────────────────────
  var Paywall = function (motivo) {
    var t = PAYWALL[motivo] || PAYWALL.campanas;
    var d = document.getElementById('estudio-paywall');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'estudio-paywall';
      d.className = 'paywall tarjeta';
      document.body.appendChild(d);
      d.addEventListener('click', function (ev) {
        if (ev.target === d || (ev.target.closest && ev.target.closest('[data-cerrar]'))) d.close();
      });
    }
    var precio = C.precio ? esc(C.precio) + ' ' + esc(C.periodo || '') : 'Precio por definir';
    d.innerHTML =
      '<span class="mono contexto">Suscripción Pro</span>' +
      '<p class="titulo t-m">' + esc(t[0]) + '</p>' +
      '<p class="paywall-texto">' + esc(t[1]) + '</p>' +
      '<p class="paywall-precio"><b>' + precio + '</b>' + (C.lanzamiento ? '<span>Accedes a las betas del plan. Tu año empieza cuando El Estudio salga de beta, proyectado para ' + esc(C.lanzamiento) + '.</span>' : '') + '</p>' +
      '<div class="paywall-botones"><a class="boton boton-coral boton-grande" href="' + esc(C.urlCompra || '/precios') + '" data-evento="checkout_start">Quiero ser parte de El Estudio</a>' +
      '<button class="boton boton-grande" type="button" data-cerrar>Seguir con el demo</button></div>' +
      '<p class="paywall-nota">Tu trabajo queda como está: no se pierde nada si cierras esta ventana.</p>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    if (window.lcEvento) window.lcEvento('paywall_view', { motivo: motivo });
  };

  // ── El panel ────────────────────────────────────────────
  var Panel = function (raiz, op) {
    op = op || {};
    var doc = op.doc || docEjemplo();
    var pestana = 'resumen', editando = false, recursoAbierto = false;
    var guardar = function () { if (op.alCambiar) op.alCambiar(doc); };
    var paywall = function (m) { (op.alPaywall || Paywall)(m); };
    var tag = function (x) { return x.ejemplo ? '<span class="tag tag-gris">Ejemplo</span>' : '<span class="tag">Tuyo</span>'; };
    var hechos = function () { return MATERIALES.filter(function (m) { return doc.materiales[m[0]]; }).length; };
    var porEstado = function (e) { return doc.contactos.filter(function (c) { return c.estado === e; }); };

    // La siguiente acción sale del estado de la campaña.
    var siguiente = function () {
      var propios = doc.contactos.filter(function (c) { return !c.ejemplo; });
      if (hechos() < MATERIALES.length) return ['Preparar mi press kit', 'Llevas ' + hechos() + ' de ' + MATERIALES.length + ' materiales. El press kit parte de tu perfil en La Curaduría.', 'materiales'];
      if (!op.ejemplo && !propios.length) return ['Agregar mi primer contacto', 'Anota el primer medio al que le quieres contar tu novedad.', 'contactos'];
      if (porEstado('Por contactar').length) return ['Escribirle a ' + porEstado('Por contactar')[0].medio, 'Tienes ' + porEstado('Por contactar').length + ' contactos por contactar.', 'seguimiento'];
      if (porEstado('Confirmado').some(function (c) { return !c.fecha; })) return ['Poner fecha a las entrevistas', 'Hay contactos confirmados sin fecha en la agenda.', 'agenda'];
      return ['Registrar mis resultados', 'Guarda el enlace de cada publicación para medir la campaña.', 'resultados'];
    };

    var vistas = {
      resumen: function () {
        var c = doc.campana, s = siguiente();
        var objetivo = editando
          ? '<form class="p-form" data-form="objetivo">' +
              '<label>Objetivo<textarea name="objetivo" rows="3" maxlength="300" required>' + esc(c.objetivo) + '</textarea></label>' +
              '<div class="p-par"><label>Meta<input name="meta" maxlength="60" value="' + esc(c.meta) + '"><small>Por ejemplo: 5 publicaciones</small></label>' +
              '<label>Fecha<input name="fecha" type="date" value="' + esc(c.fecha) + '"></label></div>' +
              '<div class="p-fila-botones"><button class="boton boton-coral boton-chico" type="submit">Guardar</button><button class="boton boton-chico" type="button" data-accion="cancelar">Cancelar</button></div>' +
            '</form>'
          : '<p class="p-objetivo">' + esc(c.objetivo) + '</p>' +
            '<dl class="p-datos"><div><dt>Novedad</dt><dd>' + esc(c.novedad) + '</dd></div>' +
            '<div><dt>Meta</dt><dd>' + (c.meta ? esc(c.meta) : 'Sin definir') + '</dd></div>' +
            '<div><dt>Fecha</dt><dd>' + (c.fecha ? fechaCorta(c.fecha) : 'Sin definir') + '</dd></div></dl>' +
            '<div><button class="boton boton-chico" type="button" data-accion="editar">Editar objetivo</button></div>';
        return '<div class="p-dos">' +
            '<div class="panel p-bloque"><span class="panel-titulo">Objetivo</span>' + objetivo + '</div>' +
            '<div class="tarjeta p-bloque p-siguiente"><span class="mono contexto">Siguiente acción</span><p class="t-tarjeta">' + esc(s[0]) + '</p><p>' + esc(s[1]) + '</p>' +
              '<div><button class="boton boton-coral" type="button" data-ir="' + s[2] + '">' + esc(s[0].length > 26 ? 'Continuar' : s[0]) + ' <span class="flecha">→</span></button></div></div>' +
          '</div>' +
          '<div class="p-cifras">' +
            '<button type="button" data-ir="materiales"><b>' + hechos() + '<i>/' + MATERIALES.length + '</i></b><span>Materiales</span></button>' +
            '<button type="button" data-ir="contactos"><b>' + doc.contactos.length + '</b><span>Contactos</span></button>' +
            '<button type="button" data-ir="agenda"><b>' + porEstado('Confirmado').length + '</b><span>Confirmados</span></button>' +
            '<button type="button" data-ir="resultados"><b>' + doc.resultados.length + '</b><span>Publicaciones</span></button>' +
          '</div>';
      },

      materiales: function () {
        return '<div class="p-dos p-dos-ancha">' +
          '<ul class="p-lista">' + MATERIALES.map(function (m) {
            var ok = !!doc.materiales[m[0]];
            return '<li><button class="p-check' + (ok ? ' hecho' : '') + '" type="button" role="checkbox" aria-checked="' + ok + '" data-accion="material" data-id="' + m[0] + '">' +
              '<i class="casilla"></i><span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></button></li>';
          }).join('') + '</ul>' +
          '<div class="panel p-bloque"><span class="panel-titulo">Tu press kit</span>' +
            '<p>Parte de tu perfil en La Curaduría: lo que completes allá queda en un solo enlace para periodistas y programadores.</p>' +
            '<div class="p-fila-botones"><a class="boton boton-chico" href="' + esc(C.urlPerfil || '#') + '" target="_blank" rel="noopener">Completar mi perfil</a>' +
            '<button class="boton boton-chico" type="button" data-paywall="almacenamiento">Subir archivos <span class="tag">Pro</span></button></div></div>' +
        '</div>';
      },

      contactos: function () {
        var hayEjemplos = doc.contactos.some(function (c) { return c.ejemplo; });
        return '<form class="p-form p-agregar" data-form="contacto">' +
            '<label>Medio o espacio<input name="medio" maxlength="80" required></label>' +
            '<label>Persona o sección<input name="persona" maxlength="80"></label>' +
            '<label>Tipo<select name="tipo">' + TIPOS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>' +
            '<button class="boton boton-coral" type="submit">Agregar contacto</button>' +
          '</form>' +
          (doc.contactos.length ? '<ul class="p-tabla">' + doc.contactos.map(function (c) {
            return '<li><span class="p-quien"><b>' + esc(c.medio) + '</b><small>' + esc([c.persona, c.tipo].filter(Boolean).join(' · ')) + '</small></span>' + tag(c) +
              '<select aria-label="Estado de ' + esc(c.medio) + '" data-accion="estado" data-id="' + c.id + '">' + ESTADOS.map(function (e) {
                return '<option' + (e === c.estado ? ' selected' : '') + '>' + e + '</option>'; }).join('') + '</select>' +
              '<button class="p-quitar" type="button" data-accion="quitar" data-id="' + c.id + '" aria-label="Quitar ' + esc(c.medio) + '"><i class="ic" style="--i:url(/iconos/x.svg)"></i></button></li>';
          }).join('') + '</ul>' : '<p class="p-vacio">Todavía no hay contactos. Agrega el primer medio al que le quieres contar tu novedad.</p>') +
          '<div class="p-fila-botones">' + (hayEjemplos ? '<button class="boton boton-chico" type="button" data-accion="sin-ejemplos">Quitar los ejemplos</button>' : '') +
          '<button class="boton boton-chico" type="button" data-paywall="contactos">Importar una lista <span class="tag">Pro</span></button></div>';
      },

      seguimiento: function () {
        return '<div class="p-tablero">' + ESTADOS.map(function (e, k) {
          var cs = porEstado(e);
          return '<div class="columna"><span class="columna-cab">' + e + ' <b>' + cs.length + '</b></span>' + cs.map(function (c) {
            return '<div class="ficha tarjeta' + (e === 'Confirmado' ? ' confirmada' : '') + '"><b>' + esc(c.medio) + '</b><small>' + esc(c.persona) + '</small>' +
              '<input class="p-proxima" aria-label="Próxima acción con ' + esc(c.medio) + '" placeholder="Próxima acción" maxlength="80" value="' + esc(c.proxima) + '" data-accion="proxima" data-id="' + c.id + '">' +
              '<span class="p-mover">' +
                (k > 0 ? '<button type="button" data-accion="mover" data-id="' + c.id + '" data-a="' + (k - 1) + '" aria-label="Pasar a ' + ESTADOS[k - 1] + '"><i class="ic" style="--i:url(/iconos/caret-left.svg)"></i></button>' : '<i></i>') +
                (k < ESTADOS.length - 1 ? '<button type="button" data-accion="mover" data-id="' + c.id + '" data-a="' + (k + 1) + '" aria-label="Pasar a ' + ESTADOS[k + 1] + '"><i class="ic ic-volteado" style="--i:url(/iconos/caret-left.svg)"></i></button>' : '<i></i>') +
              '</span></div>';
          }).join('') + '</div>';
        }).join('') + '</div>';
      },

      agenda: function () {
        var cs = porEstado('Confirmado').slice().sort(function (a, b) { return (a.fecha || '9').localeCompare(b.fecha || '9'); });
        if (!cs.length) return '<p class="p-vacio">Aquí aparecen las entrevistas y citas de los contactos que pases a «Confirmado» en Seguimiento.</p>';
        return '<ul class="p-tabla">' + cs.map(function (c) {
          return '<li><span class="p-quien"><b>' + esc(c.medio) + '</b><small>' + esc(c.proxima || c.persona) + '</small></span>' + tag(c) +
            '<label class="p-fecha">Fecha<input type="date" value="' + esc(c.fecha) + '" data-accion="cita" data-id="' + c.id + '"></label></li>';
        }).join('') + '</ul>';
      },

      resultados: function () {
        var meta = doc.campana.meta;
        return '<div class="p-dos p-dos-ancha"><div>' +
          '<form class="p-form p-agregar" data-form="resultado">' +
            '<label>Medio<input name="medio" maxlength="80" required></label>' +
            '<label>Enlace<input name="enlace" type="url" maxlength="300" placeholder="https://"></label>' +
            '<label>Fecha<input name="fecha" type="date"></label>' +
            '<button class="boton boton-coral" type="submit">Registrar publicación</button>' +
          '</form>' +
          (doc.resultados.length ? '<ul class="p-tabla">' + doc.resultados.map(function (r) {
            return '<li><span class="p-quien"><b>' + esc(r.medio) + '</b><small>' + (r.fecha ? fechaCorta(r.fecha) : 'Sin fecha') + '</small></span>' + tag(r) +
              (/^https?:\/\//.test(r.enlace) ? '<a class="enlace" href="' + esc(r.enlace) + '" target="_blank" rel="noopener nofollow">Ver</a>' : '<span></span>') +
              '<button class="p-quitar" type="button" data-accion="quitar-resultado" data-id="' + r.id + '" aria-label="Quitar ' + esc(r.medio) + '"><i class="ic" style="--i:url(/iconos/x.svg)"></i></button></li>';
          }).join('') + '</ul>' : '<p class="p-vacio">Cuando salga la primera publicación, regístrala aquí con su enlace.</p>') +
          '</div><div class="tarjeta p-bloque"><span class="mono contexto">Avance</span>' +
            '<p class="p-grande">' + doc.resultados.length + '</p><p>' + (meta ? 'publicaciones registradas. Meta: ' + esc(meta) + '.' : 'publicaciones registradas. Aún no has definido una meta.') + '</p>' +
            '<div class="p-fila-botones"><button class="boton boton-chico" type="button" data-accion="exportar">Exportar mi información</button>' +
            '<button class="boton boton-chico" type="button" data-paywall="informes">Informe para compartir <span class="tag">Pro</span></button></div></div></div>';
      }
    };

    var pintar = function () {
      var r = RECURSOS[pestana];
      raiz.innerHTML =
        '<div class="vista-cab"><div><span class="mono">Campaña de prensa' + (doc.campana.proyecto ? ' / ' + esc(doc.campana.proyecto) : '') + '</span>' +
          '<p class="vista-titulo">' + esc(doc.campana.nombre) + '</p></div>' +
          (op.ejemplo ? '<span class="estado">Datos de ejemplo: lo que cambies aquí no se guarda</span>' : '') + '</div>' +
        '<div class="pestanas" role="tablist">' + PESTANAS.map(function (p) {
          return '<button type="button" role="tab" aria-selected="' + (p[0] === pestana) + '" data-ir="' + p[0] + '">' + p[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="p-cuerpo" role="tabpanel">' + vistas[pestana]() +
          '<button class="p-recurso" type="button" data-accion="recurso"><i class="ic" style="--i:url(/iconos/graduation-cap.svg)"></i><span><small>ENLACE</small>' + esc(r.titulo) + '</span><i class="ic ic-volteado" style="--i:url(/iconos/caret-left.svg)"></i></button>' +
        '</div>' +
        (recursoAbierto ? '<div class="p-cajon" role="dialog" aria-label="' + esc(r.titulo) + '">' +
          '<div class="p-cajon-cab"><span class="mono contexto">ENLACE, ejemplo de recurso</span><button class="p-quitar" type="button" data-accion="cerrar-recurso" aria-label="Cerrar"><i class="ic" style="--i:url(/iconos/x.svg)"></i></button></div>' +
          '<p class="titulo t-m">' + esc(r.titulo) + '</p>' +
          '<ul class="p-puntos">' + r.puntos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<span class="panel-titulo">Prompt para empezar</span><p class="p-prompt" id="p-prompt">' + esc(r.prompt) + '</p>' +
          '<div class="p-fila-botones"><button class="boton boton-chico" type="button" data-accion="copiar">Copiar el prompt</button></div>' +
          '<p class="p-cajon-nota">La biblioteca de ENLACE está en preparación. Este recurso es una muestra de cómo aparecerá junto a cada tarea.</p></div>' : '');
    };

    var ir = function (p) {
      if (!vistas[p]) return;
      pestana = p; editando = false; recursoAbierto = false;
      pintar();
      if (op.alIr) op.alIr(p);
    };
    var buscar = function (lista, idBuscado) { return lista.filter(function (x) { return x.id === idBuscado; })[0]; };

    raiz.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ir],[data-accion],[data-paywall]');
      if (!b || !raiz.contains(b)) return;
      if (b.hasAttribute('data-ir')) return ir(b.getAttribute('data-ir'));
      if (b.hasAttribute('data-paywall')) return paywall(b.getAttribute('data-paywall'));
      var a = b.getAttribute('data-accion'), idB = b.getAttribute('data-id');
      if (b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
      if (a === 'editar') { editando = true; pintar(); var t = raiz.querySelector('textarea'); if (t) t.focus(); }
      else if (a === 'cancelar') { editando = false; pintar(); }
      else if (a === 'material') { doc.materiales[idB] = !doc.materiales[idB]; guardar(); pintar(); }
      else if (a === 'quitar') { doc.contactos = doc.contactos.filter(function (c) { return c.id !== idB; }); guardar(); pintar(); }
      else if (a === 'quitar-resultado') { doc.resultados = doc.resultados.filter(function (r) { return r.id !== idB; }); guardar(); pintar(); }
      else if (a === 'sin-ejemplos') { doc.contactos = doc.contactos.filter(function (c) { return !c.ejemplo; }); guardar(); pintar(); }
      else if (a === 'mover') { buscar(doc.contactos, idB).estado = ESTADOS[Number(b.getAttribute('data-a'))]; guardar(); pintar(); }
      else if (a === 'recurso') { recursoAbierto = true; pintar(); if (window.lcEvento) window.lcEvento('enlace_recurso', { recurso: pestana }); }
      else if (a === 'cerrar-recurso') { recursoAbierto = false; pintar(); }
      else if (a === 'copiar') {
        var texto = RECURSOS[pestana].prompt;
        var listo = function () { b.textContent = 'Prompt copiado'; b.classList.add('conectado'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(listo, function () {});
      }
      else if (a === 'exportar') {
        var enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }));
        enlace.download = 'mi-campana-el-estudio.json';
        enlace.click();
        setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 2000);
      }
    });

    raiz.addEventListener('change', function (ev) {
      var e = ev.target, a = e.getAttribute('data-accion');
      if (!a) return;
      var c = buscar(doc.contactos, e.getAttribute('data-id'));
      if (!c) return;
      if (a === 'estado') { c.estado = e.value; guardar(); pintar(); }
      else if (a === 'proxima') { c.proxima = e.value.slice(0, 80); guardar(); }
      else if (a === 'cita') { c.fecha = e.value; guardar(); }
    });

    raiz.addEventListener('submit', function (ev) {
      var f = ev.target, tipo = f.getAttribute('data-form');
      if (!tipo) return;
      ev.preventDefault();
      var v = function (n) { return f.elements[n] ? String(f.elements[n].value).trim() : ''; };
      if (tipo === 'objetivo') {
        doc.campana.objetivo = v('objetivo').slice(0, 300); doc.campana.meta = v('meta').slice(0, 60); doc.campana.fecha = v('fecha');
        editando = false;
      } else if (tipo === 'contacto') {
        var propios = doc.contactos.filter(function (c) { return !c.ejemplo; }).length;
        if (C.demo && typeof C.demo.contactos === 'number' && propios >= C.demo.contactos) return paywall('contactos');
        doc.contactos.unshift({ id: uid(), medio: v('medio').slice(0, 80), persona: v('persona').slice(0, 80), tipo: v('tipo'), estado: ESTADOS[0], proxima: '', fecha: '', ejemplo: false });
      } else if (tipo === 'resultado') {
        doc.resultados.unshift({ id: uid(), medio: v('medio').slice(0, 80), enlace: v('enlace').slice(0, 300), fecha: v('fecha'), ejemplo: false });
      }
      guardar(); pintar();
    });

    pintar();
    return { ir: ir, doc: doc, pestana: function () { return pestana; } };
  };

  window.EstudioPanel = Panel;
  window.EstudioPaywall = Paywall;
  window.EstudioDatos = { nuevoDoc: nuevoDoc, docEjemplo: docEjemplo, PESTANAS: PESTANAS };
})();
