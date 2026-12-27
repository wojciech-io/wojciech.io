# Test de visibilidad en búsquedas con IA

Una hoja con 30 preguntas que se pueden repetir, un método para contar citas y visitas y un registro mensual. El test pregunta si un comprador encuentra en tu web una respuesta respaldada para una tarea que tiene que resolver.

Archivos de este kit:

| Archivo | Para qué |
|---|---|
| `test-set-30-questions.csv` | 30 plantillas de preguntas en seis grupos, con ejemplos ficticios |
| `monthly-run-log-template.csv` | Una fila por prueba, observaciones en bruto |
| `monthly-summary-template.csv` | Una fila por buscador y mes, recuentos y el siguiente cambio |

## 1. Prepara tus 30 preguntas

Seis grupos con cinco preguntas cada uno. Cada grupo es una intención distinta del comprador, para que una mejora en uno no esconda una caída en otro.

| Grupo | El comprador pregunta | Página que debería responder |
|---|---|---|
| Problema | “¿Por qué nos pasa esto?” | Artículo sobre el problema o proyecto |
| Categoría | “¿Qué es esto y cómo es cuando está bien hecho?” | Definiciones y checklists |
| Cómo se hace | “¿Cómo hago esta tarea?” | Guías y páginas de referencia |
| Evaluación | “¿En qué me fijo y cuándo necesito ayuda?” | Guía de compra, página de alcance |
| Comparación | “¿Esto o aquello?” | Comparaciones y ayuda para decidir |
| Marca | “¿Quiénes sois y encajáis?” | Sobre nosotros, servicios, integraciones |

Rellena los `{huecos}` con tus propios términos. Escribe la pregunta como la teclearía un comprador, no como la diría tu página de marketing. En `datos_de_la_respuesta`, apunta dos o tres datos de tu propia página que una respuesta correcta debe contener. Sin ellos no podrás evaluar la exactitud después. Asigna un responsable a cada pregunta: quien arregla la página cuando la respuesta es incorrecta.

Congela el conjunto. Cambia una pregunta solo añadiendo un ID nuevo, para que los meses sigan siendo comparables.

## 2. Define la prueba antes de empezar

Una prueba es una sola pregunta hecha a un buscador en una fecha y en una sesión nueva.

- Usa una sesión nueva, sin memoria ni instrucciones propias, donde el buscador lo permita. Apunta si la búsqueda web estaba activada.
- Apunta el nombre y el modo del buscador en `modo_y_ajustes`. Otro modo cuenta como otro buscador.
- Haz cada pregunta el mismo número de veces en cada buscador. Tres es un mínimo razonable, porque las respuestas varían. Con 30 preguntas y tres pruebas tienes 90 pruebas por buscador y mes.
- Guarda la respuesta completa y sus enlaces. Todo lo que sigue se cuenta desde el texto guardado, no de memoria.

## 3. Qué cuenta

Decide estas definiciones una vez y escríbelas en tu registro. No las cambies a mitad de la serie.

| Término | Cuenta cuando |
|---|---|
| **Mención** | La respuesta nombra tu marca, producto o dominio en el texto |
| **Enlace útil** | La respuesta enlaza a una página de tu dominio que carga y es la página de la que habla |
| **Cita correcta** | Un enlace útil, y lo que la respuesta le atribuye está en esa página |
| **Respuesta correcta** | La respuesta contiene los `datos_de_la_respuesta` de esa pregunta y no afirma nada que tu página contradiga |

Una mención sin enlace es una mención. Un enlace cuya afirmación no está en la página cuenta solo como enlace útil. Apúntalo y arregla la página o su estructura.

## 4. Cuenta

Para cada buscador y mes, a partir del registro:

- Tasa de menciones = pruebas con mención ÷ pruebas.
- Tasa de citas de tu dominio = pruebas que citan tu dominio ÷ pruebas.
- Tasa de citas correctas = pruebas con cita correcta ÷ pruebas.
- Tasa de respuestas correctas = pruebas con respuesta correcta ÷ pruebas.

Da las cuatro también como recuento (por ejemplo, “12 de 90”), para que se vea lo pequeña que es la base. No juntes varios buscadores en una sola cifra. No compares un mes con otras preguntas u otro número de pruebas.

## 5. Visitas

Las citas son lo que dice un buscador. Las visitas son lo que ve tu analítica. Tenlas en columnas separadas y léelas una junto a otra.

1. En tu analítica, saca las sesiones que llegaron desde alguno de los buscadores probados. Los nombres exactos de los dominios están en tu propio informe de referencias.
2. Toma las páginas de entrada de esas sesiones y compáralas con las páginas a las que apuntan las citas.
3. Para esas sesiones, apunta el siguiente paso que ya mides, como un formulario enviado o una reserva.
4. Pon las tres cifras en `monthly-summary-template.csv`: `sesiones_desde_ia`, `pagina_de_entrada_principal`, `siguientes_pasos_desde_ia`.

Toma el número de visitas como un mínimo. Una respuesta puede bastar sin clic, y un clic puede llegar sin referencia. Una página muy citada y poco visitada es un problema distinto de una página visitada y nunca citada.

## 6. Convierte el recuento en un cambio

Cada mes, elige el cambio que apoyan los datos. No hagas cinco.

| Ves | Revisa primero |
|---|---|
| La marca nunca aparece en una pregunta de Categoría | ¿Hay una página cuya primera frase defina el término? |
| Tu dominio citado, pero la respuesta es incorrecta | La página no es clara o el dato clave está escondido. Súbelo y dilo sin rodeos. |
| Página correcta, sin cita | ¿Se pueden leer la página pública y su dirección canónica sin login ni script? ¿Los datos estructurados coinciden con el contenido visible? |
| Aparece un competidor y tú no, en una pregunta de Comparación | Quizá no tienes página de comparación. |
| Citada y visitada, pero sin siguiente paso | La página responde y no lleva a ninguna parte. Es un problema de la página. |

Escribe el cambio en `cambio_desde_el_mes_pasado`. Haz las mismas 30 preguntas el mes que viene y compara lo comparable.

## 7. El registro mensual

1. Haz las 30 preguntas en cada buscador, tres pruebas por pregunta. Guarda las respuestas.
2. Rellena una fila por prueba en `monthly-run-log-template.csv`.
3. Rellena una fila por buscador en `monthly-summary-template.csv`.
4. Repasa los cinco controles del apartado 6 con los huecos del mes.
5. Elige un cambio. Apúntalo y publícalo.
6. El mes siguiente, repite. No añadas preguntas hasta que el conjunto lleve unos meses en marcha.

Las filas de ejemplo usan buscadores ficticios, una empresa ficticia y cifras inventadas. Muestran el formato y nada sobre cómo se comporta un buscador real. Bórralas antes de empezar.

---

¿Quieres que monte y haga este test con tus páginas? Reserva una llamada en wojciech.io/contact.
