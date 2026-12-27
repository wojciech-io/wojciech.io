// The five downloads in Spanish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/es/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_ES = magnetsInLanguage('es', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Auditoría: del formulario al CRM',
    inShort: 'Una checklist de 15 puntos y una hoja de envíos de prueba. Te muestran si una solicitud de la web llega al CRM con su origen, un responsable y un plazo de respuesta en marcha. Un formulario se revisa en una tarde.',
    gets: [
      'Una checklist de 15 puntos en seis grupos: campos, origen y UTM, responsable, plazo de respuesta, registro y prueba. Cada punto dice cuándo está bien y qué aspecto tiene un fallo.',
      'Cuatro puntos marcados como puntos de parada, porque un fallo ahí significa que se pueden perder leads. Así sabes qué arreglar primero.',
      'Una hoja con una fila por prueba, también con los campos que casi nadie revisa: UTM de la primera visita, consentimiento, tiempo medido hasta avisar al responsable, número de eventos.',
      'Casos de prueba para los puntos débiles: un visitante que vuelve sin UTM, un lead que no encaja en ninguna regla, un mensaje muy largo.',
      'Filas de ejemplo con datos ficticios, para que veas una hoja rellena antes de empezar.',
    ],
    files: [
      ['Checklist', '15 puntos, regla de parada, resultado, columnas de la hoja (Markdown)'],
      ['Hoja de envíos de prueba', 'Una fila por prueba, con ejemplos ficticios (CSV)'],
    ],
    offer: {
      heading: 'Auditoría en una semana',
      body: '¿Prefieres que lo haga yo? En cinco días laborables pruebo cada formulario de tu web hasta el CRM, ordeno los fallos por importancia y dejo escrita la regla de asignación. Alcance cerrado, solo lectura.',
    },
    cta: { heading: '¿Quieres que lo revise en tu sistema en una semana?', button: 'Reserva una llamada' },
    meta: {
      title: 'Del formulario al CRM: auditoría de 15 puntos',
      description: 'Checklist de 15 puntos y hoja de pruebas para ver si un formulario web llega al CRM con su origen, un responsable y un plazo de respuesta.',
    },
    kind: 'Checklist',
    sample: {
      heading: 'Tres de los cuatro puntos de parada',
      items: [
        { t: '7. Una regla de asignación escrita decide el responsable.', d: 'Bien si puedes decir la regla de cada formulario en una frase y el CRM la cumple. Fallo: el lead se lo queda quien lo ve primero.' },
        { t: '8. Un responsable de reserva recoge lo que no encaja.', d: 'Bien si un envío que no encaja en ninguna regla va a una persona o a una cola que alguien mira a diario. Fallo: una vista “sin asignar” que nadie abre.' },
        { t: '12. Un segundo envío se une a la persona o empresa que ya existe.', d: 'Bien si dos envíos con el mismo correo dan un solo contacto. Fallo: dos contactos, o un segundo envío que borró el primero sin avisar.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Del formulario al CRM', href: '/es/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Los leads se enfrían tras la primera llamada', href: '/es/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Tu CRM es una agenda de contactos muy cara', href: '/es/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Control para la IA que escribe en tu CRM',
    inShort: 'Diez reglas, un esquema para propuestas de escritura y un prompt de revisión. La IA no cambia nada en tu CRM hasta que una persona aprueba una versión concreta. Pensado para agentes que preparan cambios de leads y reuniones.',
    gets: [
      'Una página con diez reglas: un único punto de escritura, una prueba para cada campo, una aprobación ligada a una versión y una escritura que se puede repetir sin riesgo.',
      'Un JSON Schema para la propuesta. Rechaza un campo con valor y sin prueba, y una supuesta frase del comprador que en realidad dijo el vendedor.',
      'Una propuesta de ejemplo válida sobre una solicitud ficticia, con los huecos y las preguntas que los llenan.',
      'Un prompt de revisión que compara una propuesta con su fuente y avisa de cualquier instrucción escondida en el texto.',
      'Una tabla con lo que tu servicio de escritura debería comprobar en código y un plan de pruebas por capas: de scripts a un piloto supervisado.',
    ],
    files: [
      ['Reglas y plan de pruebas', 'Diez reglas, controles de escritura, pruebas por capas (Markdown)'],
      ['Esquema de propuesta de escritura', 'JSON Schema, draft 2020-12, descripciones en español'],
      ['Propuesta de ejemplo', 'Una propuesta válida sobre una solicitud ficticia'],
      ['Prompt de revisión', 'Compara una propuesta con su fuente'],
    ],
    offer: {
      heading: 'Auditoría en una semana',
      body: '¿Tienes un paso en el que la IA prepara cambios en el CRM? En cinco días laborables pruebo su punto de escritura, sus pruebas y sus aprobaciones con entradas ambiguas y te doy una lista de huecos por importancia. Alcance cerrado, solo lectura.',
    },
    cta: { heading: '¿Quieres que revise tu paso con IA en una semana?', button: 'Reserva una llamada' },
    meta: {
      title: 'Control para la IA que escribe en tu CRM',
      description: 'Diez reglas, un esquema de propuesta y un prompt de revisión. Entre el borrador de la IA y el cambio en el CRM siempre hay una persona.',
    },
    kind: 'Esquema y reglas',
    sample: {
      heading: 'Tres de las diez reglas',
      items: [
        { t: '2. Un único punto de escritura.', d: 'Solo una función escribe en el CRM. Acepta una propuesta aprobada y nada más.' },
        { t: '4. Cada valor necesita una prueba.', d: 'Cada campo relleno lleva una cita literal de la fuente. Si no puedes señalar ninguna, el campo queda vacío.' },
        { t: '8. La aprobación vale para una versión y una acción.', d: 'Quien revisa aprueba la versión N para un destino concreto. Cualquier cambio crea la versión N+1, que necesita otra aprobación.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Claude Duet: cuándo te pide permiso', href: '/es/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Arregla el CRM sin empezar de cero', href: '/es/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'La adopción de IA empieza por el CRM', href: '/es/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test de visibilidad en búsquedas con IA',
    inShort: 'Una hoja con 30 preguntas de compradores y un método de recuento. Te dicen si las respuestas de IA citan la página correcta de tu web y si eso se convierte en visitas. Repítelo cada mes y cambia una sola cosa cada vez.',
    gets: [
      '30 plantillas de preguntas en seis grupos (problema, categoría, cómo se hace, evaluación, comparación, marca), para que una mejora en uno no esconda una caída en otro.',
      'Definiciones de prueba, mención, enlace útil, cita correcta y respuesta correcta, para que dos personas cuenten igual.',
      'Un método que pone las citas en respuestas de IA junto a las visitas y los siguientes pasos que ya mide tu analítica, sin mezclar una cosa con la otra.',
      'Un registro mensual y una hoja de resumen con filas de ejemplo de una empresa ficticia.',
      'Una tabla: qué ves y qué revisar primero. Incluye una página poco clara, un dato demasiado escondido, una página de comparación que falta y una dirección pública que no se puede leer.',
    ],
    files: [
      ['Método', 'Grupos de preguntas, definiciones, recuento, visitas (Markdown)'],
      ['Hoja de 30 preguntas', 'Plantillas con ejemplos ficticios (CSV)'],
      ['Registro mensual', 'Una fila por prueba (CSV)'],
      ['Resumen mensual', 'Una fila por buscador y mes (CSV)'],
    ],
    cta: { heading: '¿Quieres que haga este test con tus páginas?', button: 'Reserva una llamada' },
    meta: {
      title: 'Visibilidad en IA: test de 30 preguntas y un método',
      description: 'Hoja de 30 preguntas, método de recuento y registro mensual para ver si las respuestas de IA citan la página correcta de tu web.',
    },
    kind: 'Conjunto de prueba',
    sample: {
      heading: 'Cómo cuenta el kit una respuesta',
      items: [
        { t: 'Mención', d: 'La respuesta nombra tu marca, producto o dominio en el texto. Una mención sin enlace es solo una mención.' },
        { t: 'Cita correcta', d: 'La respuesta enlaza a una página de tu dominio que funciona, y lo que le atribuye está de verdad en ella.' },
        { t: 'Respuesta correcta', d: 'La respuesta contiene los datos que apuntaste para esa pregunta y no afirma nada que tu página contradiga.' },
      ],
    },
    related: [
      { kind: 'Article', title: 'Los agentes de IA se convierten en clientes', href: '/es/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing que se ve en el pipeline', href: '/es/marketing/' },
      { kind: 'Problem', title: 'Nadie se fía del dato', href: '/es/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklist para dejar WordPress',
    inShort: 'Una checklist de 20 puntos y una plantilla de redirecciones para mover la web de una empresa fuera de WordPress sin perder tráfico de búsqueda, contenido ni consentimientos. Empieza semanas antes del cambio de dominio y repásala el día anterior.',
    gets: [
      'Una checklist de 20 puntos en seis grupos: inventario, redirecciones, contenido, consentimiento y medición, publicación y vuelta atrás, cambio de dominio. Cada punto dice cuándo está bien y qué aspecto tiene un fallo.',
      'Cinco puntos de parada. Un fallo en cualquiera puede costar tráfico, contenido o consentimientos ese día, así que el dominio no cambia hasta que estén bien.',
      'Una plantilla de redirecciones con una fila por dirección antigua: datos, decisión, destino, código de respuesta y dos columnas de prueba.',
      'Filas de ejemplo de una web ficticia: una regla con patrón, una redirección antigua de un plugin reducida a un salto y una página fusionada que falló la primera prueba.',
      'Lo que se suele olvidar: direcciones antiguas de archivos enlazadas desde otras webs, medición que arranca antes del consentimiento y herramientas de edición que acaban en producción.',
    ],
    files: [
      ['Checklist', '20 puntos, regla de parada, columnas de redirecciones (Markdown)'],
      ['Plantilla de redirecciones', 'Una fila por dirección antigua, con ejemplos ficticios (CSV)'],
    ],
    cta: { heading: '¿Vas a mover una web? ¿Quieres que revise tus redirecciones?', button: 'Reserva una llamada' },
    meta: {
      title: 'Migrar desde WordPress: checklist y redirecciones',
      description: 'Checklist de 20 puntos y plantilla de redirecciones para dejar WordPress sin perder tráfico de búsqueda, contenido ni consentimientos.',
    },
    kind: 'Checklist',
    sample: {
      heading: 'Tres de los veinte puntos',
      items: [
        { t: '1. Todas las direcciones antiguas están en una lista.', d: 'Bien si una sola hoja tiene cada dirección a la que responde la web antigua. Fallo: una lista sacada solo del sitemap, sin la mayoría de los adjuntos y las etiquetas.' },
        { t: '3. Cada dirección tiene una decisión.', d: 'Bien si cada fila dice mantener, mover, fusionar o retirar, con un motivo. Fallo: “lo redirigimos todo a la página de inicio”.' },
        { t: '6. Cada redirección llega a una página que funciona en un salto.', d: 'Bien si una prueba sigue cada regla y falla ante una cadena, un bucle o un destino que no responde 200. Fallo: un mapa comprobado con diez clics.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Migración web', href: '/es/work/website-migration/' },
      { kind: 'Article', title: 'De WordPress a Astro con un editor que el equipo puede usar', href: '/es/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Rehacer una gran web B2B sin perder el pipeline', href: '/es/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Registro de costes de herramientas SaaS',
    inShort: 'Una hoja que convierte cada herramienta de pago en una línea al mes y la compara con la contabilidad una vez al mes. Ves el total mensual, qué parte es una estimación y qué líneas nadie sabe explicar.',
    gets: [
      'Un libro con cinco hojas: cómo usarlo, herramientas, áreas, resumen y ajustes. Las fórmulas convierten precios anuales, por usuario y en otra moneda en una sola cifra mensual.',
      'Una columna que compara cada línea con la contabilidad y marca las que se desvían más que tu tolerancia.',
      'Un resumen con el coste mensual y anual, la parte confirmada con factura, las líneas por explicar y los importes que nadie conoce.',
      'Una guía con siete reglas, las columnas explicadas y seis pasos para cada mes.',
      'Doce herramientas ficticias de ejemplo, con un duplicado, una estimación, un importe desconocido y un plan gratis con límite.',
    ],
    files: [
      ['Libro de cálculo', 'Cinco hojas con fórmulas, filas ficticias (Excel, se abre también en Google Sheets y Numbers)'],
      ['Guía', 'Siete reglas, columnas, pasos de cada mes (Markdown)'],
      ['Filas de ejemplo', 'Las mismas filas con el coste mensual ya calculado (CSV)'],
    ],
    cta: { heading: '¿Quieres saber cuánto cuestan tus herramientas y cuáles puedes dejar?', button: 'Reserva una llamada' },
    meta: {
      title: 'Costes de herramientas SaaS: plantilla mensual',
      description: 'Plantilla: cada herramienta es una línea al mes, comparada con la contabilidad. También ves qué parte del total es una estimación.',
    },
    kind: 'Plantilla de hoja de cálculo',
    sample: {
      heading: 'Tres de las siete reglas',
      items: [
        { t: '1. Una fila por herramienta, también las gratis.', d: 'Un plan gratis con límite es un coste que está por llegar. Si no está en la lista, nadie se da cuenta de cuándo empieza a cobrar.' },
        { t: '3. Di lo seguro que estás.', d: 'Un importe desconocido se queda marcado como desconocido. Nunca escribas un cero para que el total parezca completo.' },
        { t: '4. La contabilidad nunca pisa el registro.', d: 'Cambia el registro solo cuando una persona haya mirado la diferencia y sepa el motivo: más usuarios, un precio nuevo, una factura tardía.' },
      ],
    },
    related: [
      { kind: 'Case', title: 'Registro de costes de herramientas y dashboard de growth', href: '/es/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Cuánto cuestan de verdad tus herramientas SaaS', href: '/es/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nadie se fía del dato', href: '/es/solutions/nobody-trusts-the-number/' },
    ],
  },
});
