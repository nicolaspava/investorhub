/* La Consola de La Curaduría · variables editables.
   Todo lo comercial y lo que conecta la página con las cuentas vive aquí.
   · Un valor en null se muestra en la página como «Por definir».
   · Este archivo es público (viaja al navegador): aquí solo va la clave «anon» de Supabase,
     que está hecha para ser pública. Nunca la «service_role» ni claves de Mercado Pago. */
window.ESTUDIO = {

  // ── Cuentas (Supabase). Vacío = modo demo: todo se guarda solo en el navegador. ──
  supabaseUrl: '',          // Project URL, por ejemplo https://xxxx.supabase.co
  supabaseAnon: '',         // anon public key
  conGoogle: true,          // muestra «Entrar con Google» cuando hay cuentas conectadas

  // ── Precios (definidos por Nicolás el 22 nov 2026) ──
  // «regular» es lo que costará cada plan desde el lanzamiento; «preventa», lo que se paga hoy.
  // El porcentaje de descuento y el ahorro se calculan solos a partir de estos dos números.
  cuposTotal: 150,
  planes: {
    consola:   { regular: 400000, preventa: 200000, cupos: 50,  url: '/precios' },
    membresia: { regular: 200000, preventa: 100000, cupos: 100, url: '/contacto' },   // todavía sin cobro propio
    combo:     { regular: 500000, preventa: 230000, url: '/contacto' }                // todavía sin cobro propio
  },
  descuentoMinimo: 30,                  // quienes entran en la preventa conservan siempre este descuento o más (por confirmar)

  // ── La Consola: textos de la oferta ──
  precio: '$200.000 COP',               // preventa de La Consola, como texto
  precioNumero: 200000,                 // el mismo precio, en número: lo usa el simulador de retorno
  periodo: 'por un año',
  pagos: 'Hoy pagas $100.000 y el resto antes de marzo de 2027.',
  lanzamiento: 'marzo de 2027',         // cuándo sale de beta y empieza a contar el año
  reembolsoHasta: '30 de junio de 2027',
  urlCompra: '/precios',                // a dónde lleva «Quiero ser parte de La Consola»

  // ── Límites (por definir). El demo solo frena en un límite cuando aquí hay un número. ──
  demo: {
    campanas: 1,            // campañas que se pueden crear sin pagar
    contactos: null,        // contactos por campaña en el demo
    almacenamiento: null    // por ejemplo '100 MB'
  },
  pro: {
    campanas: null,         // por ejemplo 'Ilimitadas'
    contactos: null,
    almacenamiento: null    // por ejemplo '10 GB'
  },

  // ── Enlaces ──
  urlPerfil: 'https://lacuraduria.net/publicar',   // donde se crea el perfil del que sale el press kit
  urlCatalogo: 'https://lacuraduria.net',
  correo: 'lacuraduria23@gmail.com'
};
