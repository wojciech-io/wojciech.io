// The five downloads in Spanish. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/es/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_ES = magnetsInLanguage('es', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'Auditoría: del formulario al CRM',
    inShort: 'Una checklist de 15 puntos y una hoja de envíos de prueba. Te muestran si una solicitud de la web llega al CRM con su origen, un responsable y un plazo de respuesta en marcha. Un formulario se revisa en una tarde.',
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
    points: ['7. Una regla de asignación escrita decide el responsable.', '8. Un responsable de reserva recoge lo que no encaja.', '12. Un segundo envío se une a la persona o empresa que ya existe.'],
    related: [
      { kind: 'Case', title: 'Del formulario al CRM', href: '/es/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: 'Los leads se enfrían tras la primera llamada', href: '/es/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'Tu CRM es una agenda de contactos muy cara', href: '/es/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'Control para la IA que escribe en tu CRM',
    inShort: 'Diez reglas, un esquema para propuestas de escritura y un prompt de revisión. La IA no cambia nada en tu CRM hasta que una persona aprueba una versión concreta. Pensado para agentes que preparan cambios de leads y reuniones.',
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
    points: ['2. Un único punto de escritura.', '4. Cada valor necesita una prueba.', '8. La aprobación vale para una versión y una acción.'],
    related: [
      { kind: 'Article', title: 'Claude Duet: cuándo te pide permiso', href: '/es/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'Arregla el CRM sin empezar de cero', href: '/es/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'La adopción de IA empieza por el CRM', href: '/es/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'Test de visibilidad en búsquedas con IA',
    inShort: 'Una hoja con 30 preguntas de compradores y un método de recuento. Te dicen si las respuestas de IA citan la página correcta de tu web y si eso se convierte en visitas. Repítelo cada mes y cambia una sola cosa cada vez.',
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
    points: ['Mención', 'Cita correcta', 'Respuesta correcta'],
    related: [
      { kind: 'Article', title: 'Los agentes de IA se convierten en clientes', href: '/es/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'Marketing que se ve en el pipeline', href: '/es/marketing/' },
      { kind: 'Problem', title: 'Nadie se fía del dato', href: '/es/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'Checklist para dejar WordPress',
    inShort: 'Una checklist de 20 puntos y una plantilla de redirecciones para mover la web de una empresa fuera de WordPress sin perder tráfico de búsqueda, contenido ni consentimientos. Empieza semanas antes del cambio de dominio y repásala el día anterior.',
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
    points: ['1. Todas las direcciones antiguas están en una lista.', '3. Cada dirección tiene una decisión.', '6. Cada redirección llega a una página que funciona en un salto.'],
    related: [
      { kind: 'Case', title: 'Migración web', href: '/es/work/website-migration/' },
      { kind: 'Article', title: 'De WordPress a Astro con un editor que el equipo puede usar', href: '/es/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'Rehacer una gran web B2B sin perder el pipeline', href: '/es/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'Registro de costes de herramientas SaaS',
    inShort: 'Una hoja que convierte cada herramienta de pago en una línea al mes y la compara con la contabilidad una vez al mes. Ves el total mensual, qué parte es una estimación y qué líneas nadie sabe explicar.',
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
    points: ['1. Una fila por herramienta, también las gratis.', '3. Di lo seguro que estás.', '4. La contabilidad nunca pisa el registro.'],
    related: [
      { kind: 'Case', title: 'Registro de costes de herramientas y dashboard de growth', href: '/es/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'Cuánto cuestan de verdad tus herramientas SaaS', href: '/es/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: 'Nadie se fía del dato', href: '/es/solutions/nobody-trusts-the-number/' },
    ],
  },
});
