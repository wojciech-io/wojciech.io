# Control para la IA que escribe en tu CRM

Una página de reglas, un esquema para propuestas de escritura y un prompt de revisión. Úsalos cuando un paso con IA prepara un cambio en el CRM y una persona tiene que aprobarlo.

## La idea en tres líneas

El modelo propone. Una persona aprueba una versión concreta. Un servicio aparte escribe. El modelo nunca tiene credenciales de escritura del CRM.

## Diez reglas

1. **Empieza por una tarea reversible.** Elige un punto donde alguien ya revisa el trabajo, como una solicitud entrante que necesita un resumen de cualificación y una respuesta. No empieces por un cambio masivo.
2. **Un único punto de escritura.** Solo una función escribe en el CRM. Acepta una propuesta aprobada y nada más. Ningún otro código, prompt o herramienta puede escribir.
3. **Una propuesta son datos.** La IA devuelve una propuesta estructurada según el esquema de este kit. Quien revisa lee el texto original, los campos extraídos y la acción uno al lado del otro.
4. **Cada valor necesita una prueba.** Cada campo relleno lleva una cita literal de la fuente. Si no puedes señalar ninguna, el campo queda vacío.
5. **Lo dicho y lo deducido van separados.** “Estamos comparando proveedores” respalda una nota sobre la fase de compra. No dice nada del presupuesto. Una conclusión del modelo se marca `inferred`. Una frase del comprador es `observed`.
6. **Di quién lo dijo.** Cada cita registra quién habla: comprador, vendedor o sistema. La impresión de un vendedor no es una frase del comprador. Un compromiso del vendedor no es una necesidad del comprador.
7. **Enumera lo que falta.** Cada hueco lleva la pregunta que lo llenaría. Un campo vacío con una pregunta es mejor que una suposición plausible.
8. **La aprobación vale para una versión y una acción.** Quien revisa aprueba la versión N para un destino concreto. Cualquier cambio crea la versión N+1, que necesita otra aprobación. Si no coinciden, el servicio no escribe.
9. **Haz que la escritura se pueda repetir sin riesgo.** Comprueba los permisos en el momento de escribir, no cuando se creó la propuesta. Usa una clave de idempotencia para que una petición repetida no cree un segundo registro.
10. **Guarda la aprobación y el resultado.** Quién aprobó qué versión, cuándo, y qué devolvió el CRM. Lo necesitarás la primera vez que alguien pregunte por qué un campo dice lo que dice.

## Qué comprueba el punto de escritura

El servicio de escritura hace estas comprobaciones antes de tocar el CRM. Cada una es código, no un prompt.

| Control | Rechaza cuando |
|---|---|
| Esquema | La propuesta no cumple `write-proposal.schema.json` |
| Prueba | Una cita no aparece literalmente en la fuente que indica |
| Campos permitidos | Un campo no está en la lista del objeto de destino |
| Aprobación | `approval` está vacío, o `approved_revision` no es igual a `revision` |
| Permiso | Quien aprueba no puede escribir en ese objeto del CRM |
| Idempotencia | La clave ya se usó |

## Probar por capas

| Capa | Qué comprueba | Herramienta |
|---|---|---|
| Asignación, campos que faltan, permisos | Reglas que puedes formular con exactitud | Pruebas con script y un modelo sustituto que da respuestas fijas |
| Extracción con pruebas | Si cada valor sale de su cita | El prompt de revisión de este kit y la comprobación literal en código |
| Entradas ambiguas | Textos vagos, contradictorios u hostiles | Pruebas aparte con el modelo sobre unos pocos casos difíciles, registradas cada vez que cambias el prompt |
| Utilidad en la práctica | Si quien revisa ahorra tiempo | Un piloto supervisado. Una prueba local no puede responder a esto. |

## Medidas del piloto

Síguelas durante el piloto. No cites ninguna como resultado hasta que un piloto revisado la haya producido.

- Borradores aceptados: con qué frecuencia quien revisa aprueba sin cambios.
- Cambios por borrador aceptado.
- Valores sin prueba encontrados en la revisión.
- Tiempo hasta la primera respuesta útil.

## Contenido del kit

| Archivo | Para qué |
|---|---|
| `write-proposal.schema.json` | JSON Schema (draft 2020-12) para la propuesta. Recoge las reglas 4 a 8, así que una mala propuesta falla antes de que nadie la lea. |
| `example-proposal.json` | Una propuesta válida sobre una solicitud ficticia, con dos huecos. |
| `evaluator-prompt.md` | El prompt del segundo modelo, que compara una propuesta con su fuente. Trata la fuente como datos y avisa de cualquier instrucción escondida en ella. |

## La propuesta en breve

```
proposal_id, revision
source          tipo + referencia estable al texto original
destination     sistema, objeto, operación (create o update), ID del registro
fields[]        campo, valor, estado (observed | inferred | missing),
                evidence[] (referencia a la fuente, quién habla, cita literal)
gaps[]          campo + la pregunta que hay que hacer
proposed_action resumen en una frase + clave de idempotencia
approval        approved_by, approved_at, approved_revision (lo rellena una persona)
```

Las reglas del esquema que importan: un campo `missing` tiene valor null y ninguna prueba. Un campo `observed` o `inferred` tiene un valor y al menos una cita. Una cita `observed` viene del comprador o del sistema, nunca del vendedor.

## De dónde sale esto

De un prototipo que recibe una solicitud y apunta los hechos que puede demostrar. Después deja un borrador en una cola de revisión. Se hizo como ejercicio en un proceso de selección, con pruebas por script y un modelo sustituto, y una prueba con un modelo real registrada aparte. Un piloto relacionado, que convierte notas de reunión aprobadas en un borrador de cualificación, está en pausa hasta que se decida cómo tratar los datos. Las reglas de arriba son el diseño que comparten.

---

¿Quieres este control diseñado para tu CRM y tu agente? Reserva una llamada en wojciech.io/contact.
