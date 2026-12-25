# Guía de uso: Consultas en Lote

Esta guía explica, paso a paso y en lenguaje sencillo, cómo utilizar **Consultas en Lote** en **VetElRocho** para agilizar el trabajo diario cuando tienes que aplicar varias actuaciones veterinarias a un grupo grande de mascotas (por ejemplo, implantación de microchips, pasaportes europeos, campañas de vacunación o controles de entrada en protectoras y camadas).

> **Idea clave:** Aunque trabajes con 10, 25 o 50 mascotas a la vez en una sola pantalla, VetElRocho siempre crea **una Consulta / Visita individual en el historial clínico de cada mascota**, actualiza su microchip, pasaporte, peso y vacunas, descuenta el stock de medicamentos y deja lista la facturación sin tener que repetir el mismo formulario una y otra vez.

---

## ¿Cuándo te conviene usar Consultas en Lote?

| Situación habitual | Qué te ahorra Consultas en Lote |
|---|---|
| **Protectora o refugio** que trae 20 animales para poner microchip y emitir pasaporte. | Aplicas el protocolo *Microchip + Pasaporte* en 1 clic, usas el lector de microchips, rellenas pasaportes correlativos en segundos y descargas un **parte PDF/CSV** listo para la protectora y el registro autonómico. |
| **Camada de cachorros o criador** para primera vacunación y desparasitación. | Anotas el lote de la vacuna una sola vez y lo aplicas al resto de la camada con **Aplicar ↓**, generando su calendario vacunal y un único borrador o factura si lo deseas. |
| **Campaña preventiva** (vacunación anual o test FeLV/FIV en varios animales del mismo titular). | Si un animal da *Positivo* o tiene fiebre, puedes dejar **solo esa consulta abierta** para revisarla con calma sin frenar el cierre del resto del grupo. |

---

## 1. Dónde encontrar Consultas en Lote

Puedes abrir **Consultas en Lote** desde cuatro sitios distintos, según dónde estés trabajando en ese momento:

1. **Menú lateral izquierdo:** entra en **Más opciones → Consultas en Lote**.
2. **Desde la ficha de un cliente:** en **Clientes**, si el cliente es una protectora, un núcleo zoológico o tiene varias mascotas, verás el botón **Consultas en Lote** junto a sus mascotas asociadas (ya te abre el lote con ese cliente seleccionado).

![Acceso directo a Consultas en Lote desde la ficha del cliente](Anexos/guia-consultas-en-lote-07-acceso-desde-clientes.png)

3. **Desde una cita:** si abres una **Cita** de un cliente con varias mascotas o de una protectora, verás el botón **Consultas en Lote** arriba a la derecha. Al confirmar el lote, esa cita pasará automáticamente a *Finalizada*.
4. **Desde Consultas:** en la esquina superior derecha del listado de **Consultas** tienes el acceso directo **Consultas en Lote**.

Al entrar verás **dos pestañas superiores**:
- **Nuevo lote:** donde preparas y registras el lote actual.
- **Historial de lotes:** donde aparecen tanto los **lotes en curso** (guardados a medias por ti o por otros compañeros para terminarlos más tarde) como los **lotes ya confirmados**, desde donde puedes retomarlo, descargar sus partes PDF/CSV, repetirlo o editar uno que siga en borrador.

![Vista general de Consultas en Lote](Anexos/guia-consultas-en-lote-01-vista-general.png)

---

## 2. Paso 1 y Paso 2: Datos comunes y actuaciones veterinarias

En la columna izquierda tienes los dos primeros bloques, que definen **qué se va a hacer** y **qué quedará registrado en la consulta de cada mascota**:

![Datos comunes de la consulta, protocolos rápidos y actuaciones veterinarias](Anexos/guia-consultas-en-lote-02-datos-comunes-y-actuaciones.png)

### Bloque 1 · Datos comunes de la consulta
- **Cliente / Entidad:** busca por nombre o NIF/CIF. Si es una protectora, VetElRocho muestra automáticamente las insignias **Tarifa convenio protectora** y **Mensual** (si tiene activada la facturación recapitulativa mensual).
- **Fecha y Profesional:** se guardarán exactamente en cada consulta y vacuna generada.
- **Tipo de Consulta / Visita:** se elige automáticamente según las actuaciones (por ejemplo, *Vacunación y desparasitación*), pero puedes cambiarlo libremente.
- **Motivo común y Exploración física común:** se guardan en los campos reales de cada `Consulta / Visita` (la exploración común va a *Exploración física*, no al diagnóstico).
- **Anamnesis, diagnóstico común e indicaciones para casa (opcional):** si necesitas añadir texto común en esos apartados, despliega la barra inferior; si no, déjala cerrada para trabajar más rápido.

> **Constantes vitales honestas:** VetElRocho nunca inventa la temperatura ni otras constantes que no hayas medido. Solo guarda el **peso** si lo introduces o confirmas en la fila de cada mascota.

### Bloque 2 · Protocolos rápidos y actuaciones veterinarias
**Consultas en Lote** está pensado exclusivamente para **actos y servicios veterinarios** (las ventas de tienda y la peluquería siguen su propio flujo).

- **Protocolos rápidos en 1 clic:** arriba tienes botones listos para usar (*Microchip + Pasaporte*, *Entrada protectora*, *Campaña vacunación anual* y *Protocolo felino*). Al pulsar uno, se cargan todas sus actuaciones y textos comunes al instante.
- **Guarda tus propios protocolos:** cuando montes una combinación que repites a menudo, pulsa **Guardar protocolo** y ponle un nombre para tenerlo siempre disponible en 1 clic.
- **Añadir actuaciones manualmente:** puedes combinar *Implantación de microchip*, *Generación de pasaporte*, *Vacunación*, *Desparasitación*, *Test rápido / Analítica* o cualquier *Servicio veterinario* de tu catálogo.
- **Tarifa convenio y descuentos:** si el cliente es protectora, los precios del catálogo aplican automáticamente su **tarifa convenio** (puedes alternar a tarifa general con un clic si lo prefieres). Además, cada actuación tiene su botón de **descuento (`%↓`)** por si aplicas un precio especial de campaña.

---

## 3. Paso 3: Seleccionar mascotas y rellenar sus datos

En el bloque **3. Selección de mascotas** puedes añadir pacientes de tres formas muy rápidas:

![Selección de mascotas, pasaportes correlativos, excepciones y consulta abierta](Anexos/guia-consultas-en-lote-03-seleccion-mascotas.png)

1. **Escáner o buscador rápido:** pasa el lector de microchips o escribe el nombre de la mascota y pulsa `Enter` o **Añadir a la lista**.
2. **Barra de filtro unificada (selector + mascotas ya seleccionadas):** filtra por **nombre, chip o pasaporte**, por **especie** o marcando **Sin chip** / **Sin pasaporte**. Este filtro actúa **a la vez** sobre el selector de mascotas disponibles y sobre la lista de fichas ya añadidas debajo, y **sigue visible aunque ocultes el selector**. Es muy útil en lotes grandes cuando quieres localizar una mascota concreta para personalizarle el peso, una observación, su chip o su pasaporte *(las demás mascotas no se borran ni salen del lote: arriba verás el aviso de filtro activo y el botón **Mostrar todas / Limpiar filtro**)*.
3. **Selector múltiple paginado y + Alta rápida mascota:** marca varias mascotas (o pulsa **Seleccionar página**) y haz clic en **Añadir seleccionados**. Si llega un cachorro o animal de protectora que todavía no está en el programa, pulsa **+ Alta rápida mascota** para crearlo sobre la marcha sin salir del lote.

### Atajos pensados para ir muy rápido en mesa
- **Salto automático con `Enter`:** en los campos de **Microchip** y **Pasaporte**, al pulsar `Enter` el cursor salta directamente a la siguiente mascota.
- **Pasaportes correlativos (`Correl. ↓`):** escribe el primer número de pasaporte de tu talonario (por ejemplo, `ES2800712010`) y pulsa **Correl. ↓**. VetElRocho rellena automáticamente `ES2800712011`, `ES2800712012`… en el resto de mascotas.
- **Mismo lote de vacuna (`Aplicar ↓`):** si cambias de caja o vial a mitad del lote, escribe el nuevo lote en esa fila y pulsa **Aplicar ↓** para copiarlo a todas las mascotas siguientes.
- **Control automático de microchips duplicados:** el programa avisa si repites un microchip dentro del lote **o si ese número ya pertenece a otra mascota de la clínica**, y te avisa discretamente si no tiene 15 dígitos.
- **Excepciones por mascota (sin sacarla del lote):** si una mascota del grupo ya tiene microchip o no necesita alguna de las actuaciones, simplemente **desmarca esa actuación en su fila** (el programa incluso te avisa con *(ya tiene chip)*). Así no se le cobra ni se le duplica el acto.
- **Dejar una consulta abierta (`En consulta`):** si durante el lote detectas fiebre, una herida o un test rápido *Positivo* o *Dudoso* en un animal concreto, pulsa el botón **Finalizada** de su fila para cambiarlo a **En consulta**. Todas las demás mascotas se cerrarán normalmente, y esa consulta quedará abierta con su propio borrador para que puedas completarla con calma al terminar.

---

## 4. Resumen del lote, facturación y confirmación

En el panel derecho (**Resumen del lote**) tienes todo bajo control antes de confirmar:

![Panel derecho de resumen del lote y organización en Facturación](Anexos/guia-consultas-en-lote-04-resumen-y-facturacion.png)

- **Cliente pagador:** por defecto es el propietario de las mascotas, pero puedes elegir otro pagador (por ejemplo, un ayuntamiento o asociación que paga la campaña).
- **Organización en Facturación** *(VetElRocho preselecciona automáticamente la opción más lógica según el pagador)*:
  - **1 borrador por consulta** *(preseleccionado para clientes con facturación recapitulativa mensual, como protectoras)*: cada consulta genera su propio borrador editable. A final de mes, el asistente de **Facturación → Recapitulativa mensual** los agrupa todos en una sola factura.
  - **1 borrador conjunto para todo el lote** *(preseleccionado para clientes ordinarios)*: crea un único borrador con todas las líneas del lote, que podrás **emitir, cobrar o editar en bloque** desde **Facturación** o desde el propio **Historial de lotes**.
  - **Emitir factura única del lote ahora:** numera y emite directamente la factura en tu serie de Veterinaria. Si el pagador tiene facturación mensual, el programa te pedirá confirmación antes de emitirla para que no quede fuera de la recapitulativa por descuido.
- **¿Te interrumpe una urgencia o quieres empezar varios lotes a la vez?** Pulsa **Guardar lote en curso**. El lote queda guardado sin crear todavía consultas ni descontar stock, y aparece un aviso ámbar **`X en curso`** arriba a la derecha y en la pestaña **Historial de lotes**. Si pulsas **+ Nuevo lote**, puedes empezar otro lote de otro cliente o profesional sin perder el anterior.

### Al pulsar «Confirmar y registrar lote»
En cuanto confirmas, aparece el cuadro verde de resumen con todas las acciones listas:

![Resultado tras confirmar el lote con descarga de Parte PDF y CSV y acceso a consulta abierta](Anexos/guia-consultas-en-lote-05-lote-confirmado.png)

- **Parte PDF y Parte CSV:** descarga al momento una tabla limpia con todas las mascotas del lote, sus microchips, pasaportes, vacunas/lotes, pesos y observaciones (con hueco de firma para entregar a la protectora y volcar al RIAC).
- **Ver en Facturación** y **Cobrar ahora** (si generaste un borrador conjunto o factura única).
- **Enlaces directos a las consultas dejadas abiertas:** si marcaste alguna mascota como *En consulta*, verás su enlace directo para abrirla y completarla en un clic.

---

## 5. Historial de lotes: retomar lotes en curso, consultar, repetir y reimprimir partes

Pulsa la pestaña superior **Historial de lotes** (o el botón ámbar **`X en curso`** de la esquina superior derecha) siempre que quieras retomar un lote pendiente o revisar lotes anteriores:

![Pestaña Historial de lotes mostrando lotes en curso y lotes confirmados](Anexos/guia-consultas-en-lote-06-historial-lotes.png)

Los **lotes en curso** aparecen siempre destacados arriba en color ámbar, y puedes filtrar el listado por **estado** (*Todos*, *En curso* o *Confirmados*), por **cliente**, por **profesional** o buscando por nombre de mascota, microchip o pasaporte.

### Qué puedes hacer con un lote «En curso»
- **Retomar y terminar lote:** lo carga en la pestaña *Nuevo lote* exactamente donde se dejó (cliente, profesional, actuaciones y mascotas ya anotadas) para seguir añadiendo datos o confirmarlo.
- **Trabajar en equipo sin bloquearse:** varios profesionales pueden tener lotes distintos en curso a la vez; mientras estén en curso no crean consultas ni descuentan stock hasta que se confirmen.
- **Eliminar lote en curso:** descarta el borrador con confirmación previa sin afectar a ninguna consulta ni factura.

### Qué puedes hacer con un lote «Confirmado»
- **Descargar de nuevo el Parte PDF o Parte CSV** en cualquier momento.
- **Abrir cualquiera de las consultas individuales** generadas en ese lote haciendo clic sobre el nombre de la mascota en el panel derecho.
- **Ver en Facturación** el borrador o la factura asociada.
- **Editar lote en borrador:** si el lote se guardó como borrador conjunto y todavía no tiene cobros ni se ha emitido su factura, podrás reabrirlo en el editor para corregir un microchip, añadir una mascota o ajustar un precio.
- **Repetir en nuevo lote:** copia el cliente, las actuaciones y los textos comunes en un lote nuevo para repetir una campaña habitual en segundos.
