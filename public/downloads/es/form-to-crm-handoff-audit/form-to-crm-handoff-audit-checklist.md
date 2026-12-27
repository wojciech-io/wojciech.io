# Auditoría: del formulario al CRM

Una checklist de 15 puntos para un formulario cada vez. Te dice si una solicitud de la web llega a ventas con el origen correcto, el responsable correcto y un plazo en marcha. Úsala con la hoja de envíos de prueba (`test-submission-sheet.csv`).

**Cómo usarla.** Elige un formulario. Recorre los 15 puntos en orden. Marca cada uno como Bien, Fallo o No aplica, y apunta lo que has visto, no lo que crees que hace el sistema. Después haz un envío de prueba y rellena una fila de la hoja. Repite con el siguiente formulario.

**Regla de parada.** Un Fallo en el punto 7, 8, 12 o 15 significa que se pueden perder leads o quedarse sin responsable. Arregla eso antes que nada.

---

## 1. Campos

**1. Cada campo del formulario va a un solo campo del CRM.**
Bien si hay una tabla escrita con campo del formulario, objeto del CRM, campo del CRM y tipo. Fallo: un campo que “va a algún sitio” y nadie sabe decir cuál.

**2. Obligatorio significa obligatorio en los dos lados.**
Bien si un campo obligatorio en el formulario nunca llega vacío al CRM, o llega con un valor visible como “no indicado”. Fallo: un valor vacío que ventas lee como “no se preguntó”.

**3. El texto libre llega adonde lo lee una persona.**
Bien si el mensaje, la opción “otro” y cualquier respuesta larga se guardan en un campo visible en el registro y sin cortar. Fallo: la petición solo existe en un correo de aviso.

## 2. Origen y UTM

**4. Los valores UTM de la primera visita se guardan en el registro.**
Bien si source, medium, campaign, content y term se recogen cuando el visitante llega por primera vez, se guardan en el lead y una visita posterior no los pisa. Fallo: todos los leads dicen “direct” o llevan el origen del último clic antes del formulario.

**5. El registro dice qué formulario y qué página.**
Bien si el identificador del formulario y la dirección de la página se guardan con el lead. Fallo: tres formularios que dan leads imposibles de distinguir.

**6. El consentimiento se guarda como valor y con su fecha y hora.**
Bien si la respuesta y el momento en que se dio están en el registro. Fallo: una casilla que existe en el formulario y en ningún otro sitio.

## 3. Responsable

**7. Una regla de asignación escrita decide el responsable.**
Bien si puedes decir la regla de cada formulario en una frase (por región, segmento, producto o por turnos) y el CRM la cumple. Fallo: el lead se lo queda quien lo ve primero.

**8. Un responsable de reserva recoge lo que no encaja.**
Bien si un envío que no encaja en ninguna regla va a una persona o a una cola que alguien mira a diario. Fallo: una vista “sin asignar” que nadie abre.

**9. El aviso llega adonde trabaja el responsable.**
Bien si el aviso llega a la herramienta que el responsable tiene abierta (tarea del CRM, canal de chat, notificación en el móvil), con el enlace al registro. Fallo: un correo a un buzón compartido.

## 4. Plazo de respuesta

**10. Cada formulario tiene un plazo de respuesta y el registro lleva el reloj.**
Bien si el plazo de cada formulario está escrito y el CRM guarda “enviado el” y “primera respuesta el”. Fallo: una promesa en la web sin ningún campo que la mida.

**11. Un plazo incumplido avisa a un responsable de equipo o a un suplente.**
Bien si un lead fuera de plazo lanza un aviso a un responsable de equipo o a un suplente. Fallo: un informe que alguien debería mirar los lunes.

## 5. Registro

**12. Un segundo envío se une a la persona o empresa que ya existe.**
Bien si dos envíos con el mismo correo dan un solo contacto y el segundo aparece como actividad nueva. Fallo: dos contactos, o un segundo envío que borró el primero sin avisar.

**13. El registro basta para actuar y la confirmación dice la verdad.**
Bien si el responsable ve quién pregunta, qué pregunta, desde qué página y qué pasa después, sin abrir otra herramienta, y si la confirmación que recibe quien escribe coincide con lo que hará la asignación. Fallo: “respondemos en un día” en un formulario que va a una cola sin plazo.

**14. El evento de medición salta una vez por envío.**
Bien si un envío produce un evento de conversión con el identificador del formulario. Fallo: cero eventos (bloqueador de anuncios, activador roto) o dos (recarga de la página de gracias).

## 6. Prueba

**15. Después de cada cambio se hace un envío de prueba y se anota el resultado.**
Bien si a cualquier cambio en el formulario, en la conexión con el CRM o en la regla le sigue un envío de prueba anotado en la hoja, y cada formulario se vuelve a probar cada cierto tiempo. Fallo: te enteras de la avería porque la menciona un cliente potencial.

---

## Resultado

| Resultado | Lectura |
|---|---|
| Los 15 bien | El recorrido se puede seguir. Mantén las pruebas periódicas. |
| Fallos solo en 1 a 6, 9, 10, 11, 13, 14 | Los leads llegan y tienen responsable, pero pierdes contexto o no puedes medir. Arregla en el orden de la lista. |
| Un Fallo en 7, 8, 12 o 15 | Se pueden perder leads o duplicarse. Para cualquier otro trabajo en este formulario. |

Conserva estos tres casos en tus pruebas. Tocan los bordes donde es más fácil que falle la entrega.

1. **Envío limpio** con parámetros UTM en la dirección.
2. **Sin UTM, visitante que vuelve**, con el mismo correo que un contacto existente.
3. **Ninguna regla encaja**, por ejemplo una región o un segmento que tus reglas no cubren.

## La hoja de envíos de prueba

`test-submission-sheet.csv` tiene una fila por prueba. Columnas:

| Columna | Qué apuntas |
|---|---|
| `id_prueba` | Un número correlativo |
| `fecha`, `quien_prueba` | Cuándo y quién la hizo |
| `formulario`, `pagina` | Qué formulario, en qué página |
| `caso` | Limpio, vuelve sin UTM, ninguna regla encaja, texto libre largo, fuera de horario |
| `email_enviado`, `utm_*` | El correo de prueba y los valores UTM que pusiste en la dirección |
| `responsable_esperado`, `responsable_real` | Según la regla y según el CRM |
| `registro_crm` | Enlace o ID del registro que creó o cambió el envío |
| `utm_en_crm`, `consentimiento_en_crm` | Sí o no, después de leer el registro |
| `minutos_hasta_registro`, `minutos_hasta_aviso` | Medidos con reloj, no estimados |
| `confirmacion_correcta` | Sí o no |
| `numero_eventos` | Leído en el depurador de etiquetas o en el registro de eventos |
| `duplicado` | Sí o no |
| `resultado` | Bien, Fallo |
| `quien_arregla`, `notas` | Quién lo arregla y qué viste |

Las filas de ejemplo usan un formulario ficticio y direcciones de example.test. Bórralas antes de empezar.

Usa correos de prueba que controles y limpia después los registros de prueba para que no entren en los informes.

---

¿Quieres que lo haga en tu sistema? Reserva una llamada en wojciech.io/contact.
