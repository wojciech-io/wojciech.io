# Registro de costes de herramientas SaaS: la guía

Un registro de todas las herramientas de software que paga una empresa, con una cifra mensual por herramienta y una comparación con la contabilidad una vez al mes. Responde a dos preguntas: cuánto cuesta nuestro software al mes y qué líneas nadie sabe explicar. El libro (`saas-tool-cost-ledger.xlsx`) hace las cuentas. El CSV (`tool-cost-ledger-sample.csv`) tiene las mismas filas de ejemplo para herramientas que no leen fórmulas.

Todas las herramientas, responsables e importes de los archivos son ficticios.

---

## Las reglas

**1. Una fila por herramienta, también las gratis.**
Un plan gratis con límite es un coste que está por llegar. Si no está en la lista, nadie se da cuenta de cuándo empieza a cobrar.

**2. Escribe el precio tal como lo pagas.**
Importe, moneda, periodo (mes, año o una vez) y por (total o por usuario). El libro lo convierte en una cifra mensual en euros: un precio anual entre doce, un precio por usuario por sus usuarios, otra moneda por su cambio. Pon el cambio en la fila, para ver con cuál se calculó cada cifra.

**3. Di lo seguro que estás.**
El tipo de coste es Fijo (está en una factura), Estimación (según uso o de memoria), Desconocido (nadie ha encontrado la factura), Gratis, Comisión o Cancelado. Un importe desconocido se queda marcado como desconocido. Nunca escribas un cero para que el total parezca completo.

**4. La contabilidad nunca pisa el registro.**
Una vez al mes, copia en la columna de contabilidad lo que costó cada herramienta según los libros. La columna de comparación muestra qué líneas coinciden dentro de la tolerancia de la hoja Ajustes y cuáles hay que explicar. Cambia el registro solo cuando una persona haya mirado la diferencia y sepa el motivo: más usuarios, un precio nuevo, una factura tardía, una herramienta que nadie canceló.

**5. Cada línea que no cuadra tiene un siguiente paso.**
Mantener, revisar, dejar, construir (sustituirla por algo propio) o cancelada. Una línea marcada para dejar se queda hasta que se contabilice su última factura y entonces pasa a cancelada.

**6. Un responsable por herramienta, según su función.**
Escribe la función, no la persona. Así la hoja sobrevive a los cambios de puesto.

**7. Cuenta las estimaciones antes de fiarte del total.**
La hoja Resumen muestra qué parte del coste mensual está confirmada con factura. Si la mitad del total son estimaciones, el total es un rango.

---

## Las hojas

| Hoja | Qué contiene |
|---|---|
| Cómo usarlo | Las reglas de arriba, en breve |
| Herramientas | Una fila por herramienta, con fórmulas para el coste mensual, la diferencia y la comparación |
| Áreas | Coste mensual, número de herramientas, estimaciones y líneas por explicar en cada área |
| Resumen | Coste mensual y anual, parte confirmada, líneas por explicar, herramientas para dejar, importes desconocidos |
| Ajustes | Moneda base y tolerancia de la comparación |

## Columnas de la hoja Herramientas

| Columna | Qué va dentro |
|---|---|
| Herramienta | Nombre del producto |
| Área | Para qué sirve: ventas, diseño, analítica, soporte, etc. |
| Responsable | La función que decide sobre ella |
| Estado | Mantener, Revisar, Dejar, Construir, Cancelado |
| Tipo de coste | Fijo, Estimación, Desconocido, Gratis, Comisión, Cancelado |
| Importe, Moneda, Periodo, Por, Usuarios | El precio tal como lo pagas |
| Cambio a EUR | El cambio usado en esta fila |
| Coste mensual, EUR | Fórmula |
| Contabilizado el mes pasado, EUR | De la contabilidad |
| Diferencia, EUR | Fórmula: contabilizado menos coste mensual |
| Comparación | Fórmula: Coincide, Por explicar, Sin apunte o Terminado |
| Utilidad 1 a 5 | Cuánto la echaría de menos el equipo |
| Se solapa con | La herramienta que hace lo mismo |
| Siguiente paso | Una línea |

## Los pasos de cada mes

1. Exporta lo que costó cada herramienta el mes pasado según la contabilidad.
2. Pega los importes en la columna de contabilidad. No cambies nada más todavía.
3. Filtra Comparación por “Por explicar”. Pregunta el motivo a cada responsable.
4. Corrige la fila solo cuando se sepa el motivo. Escríbelo en Siguiente paso.
5. Añade cualquier herramienta que esté en la contabilidad y no en el registro, aunque todavía no tenga responsable.
6. Mira Utilidad y Se solapa con una vez al trimestre. Ahí están las herramientas que puedes dejar.

Plantilla de Wojciech Luszczynski, wojciech.io.
