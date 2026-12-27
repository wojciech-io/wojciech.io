# Checklist para dejar WordPress

Una checklist de 20 puntos para pasar la web de una empresa de WordPress a otra tecnología sin perder tráfico de búsqueda, contenido ni consentimientos. Supone una web nueva estática o casi estática, una copia privada para revisar y un cambio de dominio en un solo día. Úsala con la plantilla de redirecciones (`redirect-map-template.csv`).

**Cómo usarla.** Recorre los puntos en orden. Marca cada uno como Bien, Fallo o No aplica, y apunta lo que has visto, no lo que el sistema debería hacer. Los puntos 1 a 8 empiezan semanas antes del lanzamiento. Los puntos 9 a 20 se repasan en la copia privada el día antes del cambio.

**Regla de parada.** Un Fallo en el punto 3, 6, 12, 15 o 18 significa que ese día se pueden perder tráfico de búsqueda, contenido o consentimientos. No cambies el dominio hasta que estén bien.

---

## 1. Inventario

**1. Todas las direcciones antiguas están en una lista.**
Bien si una sola hoja tiene cada dirección a la que responde la web antigua: páginas, entradas, categorías, etiquetas, páginas de autor, adjuntos, feeds y redirecciones antiguas de plugins. Fuentes: el sitemap, un rastreo, un año de páginas de entrada de la analítica y un año de clics de búsqueda. Fallo: una lista sacada solo del sitemap, sin la mayoría de los adjuntos y las etiquetas.

**2. Cada dirección lleva sus datos.**
Bien si cada fila muestra un año de visitas y clics de búsqueda, y si otras webs la enlazan. Fallo: decisiones tomadas por el título de la página.

**3. Cada dirección tiene una decisión.**
Bien si cada fila dice mantener, mover, fusionar o retirar, con un motivo. Fallo: “lo redirigimos todo a la página de inicio”, que los buscadores tratan como un error encubierto.

**4. Las redirecciones antiguas de plugins están incluidas.**
Bien si las redirecciones de los plugins y del servidor de la web antigua se exportan y entran en el mapa, para que una cadena vieja no siga viva con dos saltos. Fallo: una redirección nueva hacia una dirección que la web antigua ya redirigía.

## 2. Mapa de redirecciones

**5. Permanente, temporal y eliminada se eligen a propósito.**
Bien si las páginas movidas usan una redirección permanente, los cambios breves una temporal y las páginas retiradas sin sustituta responden como eliminadas (410), no con una redirección a una página sin relación. Fallo: el mismo código en todas las filas.

**6. Cada redirección llega a una página que funciona en un salto.**
Bien si una prueba sigue cada regla y falla ante una cadena, un bucle o un destino que no responde 200. Fallo: un mapa comprobado con diez clics.

**7. Los patrones se prueban con direcciones antiguas reales.**
Bien si cada regla con comodín o patrón se prueba con al menos tres direcciones reales del inventario, una con barra final y otra con parámetros. Fallo: un patrón que también atrapa páginas que no debería.

**8. Los archivos conservan su dirección antigua.**
Bien si las direcciones antiguas de archivos (imágenes y documentos enlazados desde otras webs, correos y PDF) siguen respondiendo, en la ruta antigua o redirigidas una a una. Fallo: imágenes rotas en todas las newsletters antiguas.

## 3. Contenido

**9. Los artículos se importan con un script.**
Bien si las entradas se importan con un script, se comparan palabra por palabra con el texto antiguo y la importación se detiene ante cualquier palabra cambiada. Fallo: texto copiado a mano al que le faltan frases.

**10. Las imágenes se redimensionan una vez, al importar.**
Bien si las imágenes se convierten a un formato moderno en los tamaños de las plantillas nuevas y se guardan los originales. Fallo: archivos a tamaño completo que reduce el navegador.

**11. Las páginas legales se copian tal cual y con fecha.**
Bien si privacidad, cookies y condiciones se copian sin tocar, y cualquier cambio posterior va aparte y con fecha. Fallo: un texto legal reescrito durante la migración sin dejar constancia.

## 4. Consentimiento y medición

**12. Nada opcional se carga antes del consentimiento.**
Bien si una prueba en la copia privada, y otra en producción, registra las peticiones de red antes de responder al banner y ninguna va a un dominio de analítica o publicidad. Fallo: un banner visible mientras las etiquetas ya funcionan.

**13. No responder cuenta como no.**
Bien si cerrar o ignorar el banner deja apagada la medición opcional, y aceptar y rechazar son igual de fáciles de pulsar. Fallo: un botón grande para aceptar y un enlace gris pequeño para rechazar.

**14. El consentimiento se guarda con una versión.**
Bien si la respuesta guardada incluye la versión del texto y una fecha de caducidad, y una versión nueva vuelve a preguntar. Fallo: una respuesta que vale para siempre.

## 5. Publicación y vuelta atrás

**15. La versión de producción no lleva herramientas de edición.**
Bien si el editor, las rutas de administración y las ayudas de vista previa existen solo en la copia privada, y una prueba detiene la compilación si aparecen en producción. Fallo: una ruta de administración que responde en el dominio real.

**16. Una publicación es un estado aprobado.**
Bien si a producción solo llega un estado que antes se compiló y pasó sus controles en la copia privada. Fallo: arreglos rápidos hechos directamente en producción.

**17. Volver atrás es un paso y conserva el historial.**
Bien si puedes recuperar la publicación anterior en un paso, registrado como un cambio nuevo y no reescribiendo el historial. Fallo: una vuelta atrás que necesita un desarrollador y un push forzado.

## 6. Cambio de dominio y después

**18. La web antigua queda como copia de seguridad privada.**
Bien si la web antigua se conserva en solo lectura en una dirección privada que los buscadores no pueden indexar, hasta que las redirecciones funcionen sin errores al menos unas semanas. Fallo: la web antigua borrada el día del lanzamiento, o todavía pública en un subdominio.

**19. Velocidad y accesibilidad se miden igual antes y después.**
Bien si usaste la misma herramienta (por ejemplo, Lighthouse) en las mismas páginas, en móvil y escritorio, antes y después, y guardaste los informes con la fecha y la versión. Fallo: un “mucho más rápida” sin informe guardado.

**20. Alguien vigila las primeras semanas.**
Bien si una persona revisa cada pocos días del primer mes los errores de página no encontrada, la cobertura en buscadores y las principales páginas de entrada, con el mapa de redirecciones a mano. Fallo: un lanzamiento sin responsable después del cambio.

---

## Columnas del mapa de redirecciones

La plantilla tiene una fila por dirección antigua. Las filas de ejemplo usan una web ficticia (`example.test`).

| Columna | Qué va dentro |
|---|---|
| `direccion_antigua` | Ruta en la web antigua |
| `tipo` | página, entrada, categoría, tag, autor, adjunto, feed, redirección de plugin |
| `visitas_12m` | Visitas que entraron por esa página en los últimos 12 meses |
| `clics_de_busqueda_12m` | Clics de búsqueda en los últimos 12 meses |
| `enlazada_desde_fuera` | sí o no |
| `decision` | mantener, mover, fusionar, retirar |
| `direccion_nueva` | Ruta de destino, vacía si se retira |
| `codigo` | 301, 302, 410 o 200 si la ruta se mantiene |
| `patron` | sí, si la regla es un comodín |
| `motivo` | Una línea con el porqué |
| `prueba_local` | bien o fallo en la prueba local |
| `prueba_copia_privada` | bien o fallo en la copia privada |
| `notas` | Lo que necesite la siguiente persona |
