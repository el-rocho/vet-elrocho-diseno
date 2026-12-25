# Guía rápida de uso: Hospitalización (VetElRocho)

Esta guía resume cómo ingresar pacientes, llevar su seguimiento diario en jaula y finalizar la estancia incorporándola a la consulta y facturación sin pasos duplicados.

---

## 1. ¿Qué pantalla usar en cada momento?

- **Menú `Hospitalización`:** es el **tablero de sala** para controlar las jaulas disponibles, limpieza y mantenimiento, ver todos los pacientes ingresados de un vistazo y registrar pautas o constantes durante el turno.
- **`Consulta / Visita` → pestaña `4. Hospitalización`:** es el **centro clínico y de facturación** de un paciente concreto. Desde aquí puedes ingresarlo durante una consulta, consultar sus pautas o finalizar la estancia incorporando el importe directamente a **`5. Conceptos y cobro`**.

![Mapa de jaulas y ficha del paciente ingresado en el menú Hospitalización](Anexos/guia-hospitalizacion-01-mapa-jaulas.png)

---

## 2. Cómo ingresar a un paciente

Puedes registrar un ingreso desde **dos sitios** (ambos se sincronizan automáticamente):

### Opción A — Desde una `Consulta / Visita` (recomendada durante una visita)
1. Abre la pestaña **`4. Hospitalización`**.
2. Selecciona una **jaula disponible**, el **nivel de vigilancia** (`Ingresado`, `Observación` o `Crítico`) y revisa la **tarifa diaria** (si el cliente es una protectora, aplica su tarifa convenio automáticamente).
3. El motivo del ingreso se rellena con el de la consulta; añade si quieres fluidoterapia y dieta, y pulsa **`Confirmar ingreso`**.

![Formulario de nuevo ingreso desde la pestaña 4. Hospitalización en Consulta / Visita](Anexos/guia-hospitalizacion-02-ingreso-consulta.png)

### Opción B — Desde el menú `Hospitalización`
1. Pulsa **`+ Nuevo ingreso`** (o **`+ Ingresar aquí`** en cualquier jaula verde disponible).
2. Busca al paciente, elige jaula, veterinario responsable y motivo, y pulsa **`Confirmar ingreso`**.

> [!NOTE]
> **Al ingresar no se crea todavía ningún cobro ni factura.** Mientras el paciente esté ingresado verás una etiqueta **`Hosp.`** en `Mascotas`, en su `Historial Clínico` y en la pestaña **`4. Hospitalización`** de sus consultas.

---

## 3. Seguimiento diario en jaula

Tanto en la tarjeta derecha del menú **`Hospitalización`** como en **`Consulta / Visita → 4. Hospitalización`** puedes:

- **Cambiar el estado clínico** (`Ingresado`, `Observación`, `Crítico`, `Alta pendiente`).
- **Trasladar de jaula:** la jaula anterior pasa automáticamente a **`Limpieza / Desinfección`**.
- **Pautas y cuidados:** pulsa **`+ Añadir pauta`** para programar medicación o controles, y **`Administrar`** cuando se apliquen (queda registrada la hora y quién la administró).
- **Constantes y evolución:** pulsa **`+ Registrar`** para anotar temperatura, FC, FR, peso y evolución.
- **Limpieza y mantenimiento (menú `Hospitalización`):** cuando una jaula esté limpia, pulsa **`Marcar disponible`** en su tarjeta. Si necesitas añadir, renombrar o reorganizar jaulas físicas, usa el botón **`Ajustar jaulas`**.

---

## 4. Cómo finalizar una estancia y facturarla

Tienes dos caminos igual de cómodos según desde dónde estés trabajando:

### Camino A — Ya estás rellenando una `Consulta / Visita`
1. Entra en la pestaña **`4. Hospitalización`** (verás el distintivo **`Activa`**).
2. Pulsa **`Finalizar estancia e incorporar`**.
3. Elige el **motivo de salida** (`Alta médica`, `Alta voluntaria`, `Derivación`, `Fallecimiento` o `Anular ingreso erróneo`), ajusta los **días a imputar** (puedes poner `0` si ya está incluida en una cirugía) y pulsa **`Confirmar salida e incorporar`**.
4. La jaula pasa a **`Limpieza / Desinfección`** y la estancia se añade automáticamente en **`5. Conceptos y cobro`** de esa misma consulta (actualizando su borrador). Ya puedes revisar diagnóstico, recetas para casa, cobrar y emitir la factura cuando finalices la consulta.

![Pestaña 4. Hospitalización con un paciente ingresado y el botón Finalizar estancia e incorporar](Anexos/guia-hospitalizacion-03-activa-consulta.png)

### Camino B — Desde el menú `Hospitalización`
1. Selecciona la jaula ocupada y pulsa **`Finalizar estancia`** en la parte inferior de la ficha derecha.
2. En la ventana que se abre, confirma el **motivo de salida**, los **días a imputar** y elige **dónde incorporar esta estancia**:
   - **Crear nueva Consulta / Visita (`En consulta`):** crea una visita nueva lista para revisar.
   - **Incorporar a una consulta existente (no facturada):** útil si ya tenías una consulta abierta del paciente (se sugiere automáticamente si hay alguna `En consulta`).
   - **Cerrar estancia sin generar consulta:** solo cierra la estancia y libera la jaula a limpieza (sin cargo).
3. Al pulsar **`Confirmar y abrir consulta`**, la aplicación te lleva directamente a la **1ª pestaña (`1. Anamnesis y constantes`)** de la consulta para que revises todo el formulario, añadas medicación o recomendaciones de alta y completes el cobro y la factura en **`5. Conceptos y cobro`**.

![Ventana Finalizar estancia hospitalaria desde el menú Hospitalización](Anexos/guia-hospitalizacion-04-modal-salida.png)

---

## 5. Consultar el histórico y estado de facturación

En **`Hospitalización → Ingresos y altas`** puedes filtrar por **`Altas y bajas (histórico)`** para consultar estancias cerradas. En la ficha derecha verás una etiqueta resumida indicando su estado contable sin recargar la vista:

- **`En consulta · Borrador`** *(con enlace directo `Abrir consulta V-...`)*
- **`Facturada · FV...`** *(ya facturada)*
- **`Sin cargo / Incluida`** o **`Anulada · sin cargo`**
