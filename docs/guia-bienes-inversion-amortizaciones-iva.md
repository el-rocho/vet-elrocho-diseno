# Guía de uso: Bienes de inversión, amortizaciones y regularizaciones de IVA

Esta guía explica, paso a paso y sin tecnicismos, cómo llevar al día tus equipos e inversiones en **VetElRocho** desde **Almacén → Gastos → Bienes de inversión**.

> **Nota orientativa:** VetElRocho te ayuda a organizar los datos y calcular importes orientativos para tu día a día y para tu gestoría. Ante dudas fiscales concretas (porcentajes de amortización, prorrata definitiva o ventas de equipos), contrástalo siempre con tu asesoría.

---

## En palabras llanas: tres conceptos clave

| Concepto | ¿Qué significa en la práctica? | Ejemplo en una clínica |
|---|---|---|
| **Bien de inversión** | Una compra importante que vas a utilizar durante **más de un año** (no es un consumible ni un medicamento). | Un ecógrafo, un autoclave, una mesa de quirófano o un ordenador. |
| **Amortización** | Repartir el coste de ese equipo **poco a poco durante varios años**, en lugar de meterlo todo como gasto el día que lo compras. | Un ecógrafo de 3.800 € al 12 % anual se descuenta a razón de 456 € al año (114 € por trimestre). |
| **Regularización de IVA** | Un ajuste de IVA que **solo se hace al final del año** (4.º trimestre) si cambia mucho el porcentaje de IVA que tu clínica puede deducirse (más de 10 puntos) o si vendes/das de baja el equipo antes de tiempo. | Compraste un ecógrafo deduciéndote el 100 % del IVA, pero al año siguiente tu prorrata definitiva baja al 80 %. |

---

## 1. Dónde encontrar todo y cómo moverse

Entra en el menú lateral izquierdo en **Más opciones → Almacén → Gastos** y pulsa la pestaña superior **Bienes de inversión**.

![Vista principal de Bienes de inversión](Anexos/guia-bienes-inversion-01-inventario-bienes.png)

En esta pantalla verás:

1. **Cuatro tarjetas resumen arriba:** te muestran de un vistazo cuánto llevas invertido (sin IVA), cuánto llevas amortizado, cuánto queda pendiente y cuántos bienes están actualmente en vigilancia de IVA.
2. **Tres vistas intercambiables** (el conmutador gris/azul):
   - **Inventario de bienes:** la lista de todos tus equipos, de todos los años.
   - **Amortizaciones registradas:** todas las cuotas de amortización que ya se han anotado, juntas y filtrables por año o trimestre.
   - **Regularizaciones de IVA:** los ajustes anuales de IVA (Casilla 43 del Modelo 303).
3. **Botones de acción a la derecha:** cambian automáticamente según la vista en la que estés, junto al botón **Libro de Bienes de Inversión** para descargar tu listado en PDF o CSV cuando te lo pida la asesoría.

---

## 2. Cómo registrar un nuevo bien de inversión

Cuando compres un equipo nuevo, regístralo como cualquier otra factura de gasto pulsando **+ Registrar nuevo bien** (o desde **+ Registrar factura** marcando la casilla **Bien de inversión** en la parte inferior).

![Formulario de alta de un bien de inversión](Anexos/guia-bienes-inversion-02-alta-bien-inversion.png)

Al marcar **Bien de inversión** aparecen estos campos sencillos:

- **Descripción del bien:** el nombre con el que lo reconocerás fácilmente (por ejemplo, *Ecógrafo portátil Doppler veterinario*).
- **% Amortización:** el porcentaje que se descuenta cada año (tu asesoría te indicará el adecuado según las tablas de Hacienda; por ejemplo, 12 % para maquinaria o 25 % para equipos informáticos).
- **Años reg. IVA:** normalmente **4** para equipos y maquinaria (5 años contando el de compra) o **9** para locales/inmuebles (10 años en total). Si el equipo no lleva seguimiento de IVA, pon **0**.
- **% Prorrata adq.:** el porcentaje de IVA que te dedujiste al comprarlo. El programa lo rellena automáticamente según la actividad que elijas (por ejemplo, **100 %** en Veterinaria), pero puedes modificarlo si hace falta.
- **Tipo de bien:** categoría general (*Maquinaria*, *Equipos informáticos y software*, *Instalaciones y mobiliario*, etc.).
- **Baja y Fecha de baja:** déjalo sin marcar mientras el equipo siga en uso. Solo se marca si lo vendes, se estropea definitivamente o lo retiras.

> **Tranquilidad al editar:** si más adelante corriges el número de factura, la fecha o el proveedor del bien, VetElRocho mantiene intactas todas sus amortizaciones y regularizaciones de IVA vinculadas.

---

## 3. Generar amortizaciones trimestrales automáticamente

Al terminar cada trimestre, no tienes que calcular nada a mano. Pulsa el botón azul **Generar amortizaciones trimestrales**.

![Asistente para generar amortizaciones trimestrales](Anexos/guia-bienes-inversion-03-generar-amortizaciones.png)

1. Elige el **Año fiscal** y el **Trimestre fiscal** (1.º, 2.º, 3.º o 4.º).
2. VetElRocho calcula automáticamente la cuota de cada equipo activo:
   - Si el equipo estuvo activo todo el trimestre, aplica la **cuota trimestral completa**.
   - Si lo compraste o diste de baja a mitad del trimestre, calcula el **prorrateo exacto por días** (como ves en el ejemplo del Autoclave).
3. Antes de guardar, puedes **desmarcar** cualquier bien o **ajustar el importe** directamente en la casilla de la derecha.
4. Pulsa **Registrar amortizaciones**.

> **Sin duplicados:** si vuelves a abrir el asistente para un trimestre que ya generaste, el programa te avisará con la etiqueta verde **Ya registrada** y te ofrecerá el botón **Revisar / Ajustar** por si quieres corregir algún importe.

---

## 4. Revisar, ajustar o crear amortizaciones manuales

Puedes revisar tus amortizaciones de **dos maneras**, según lo que te resulte más cómodo:

### A. Ver todas las amortizaciones juntas (por trimestre o año)
Pulsa el conmutador **Amortizaciones registradas**. Es ideal antes de cerrar un trimestre o enviar datos a tu gestoría:

![Listado global de amortizaciones registradas](Anexos/guia-bienes-inversion-04-amortizaciones-registradas.png)

- Filtra por **Año fiscal**, **Trimestre**, **Bien de inversión** u **Origen** (*Automática*, *Ajustada* o *Manual*).
- En la barra inferior verás siempre el **Total amortizado** de lo que tienes en pantalla.
- Haz clic en el número de asiento, doble clic en la fila o pulsa el icono del **lápiz** para modificarla, o la **papelera** para eliminarla.

### B. Ver el historial completo de un equipo concreto
En **Inventario de bienes**, haz clic sobre el enlace **X asientos registrados** o sobre el icono de listado en la fila del equipo:

![Cuadro de seguimiento de un bien con dos pestañas](Anexos/guia-bienes-inversion-05-cuadro-bien-pestanas.png)

Se abrirá la ficha de seguimiento de ese equipo con **dos pestañas**: **Amortizaciones** y **Regularizaciones IVA**.

### C. Crear una amortización manual o ajustar una existente
Si necesitas anotar una cuota especial (por ejemplo, amortización acelerada, libertad de amortización en equipos de escaso valor, ajuste de cierre de año o amortizaciones de años anteriores antes de usar VetElRocho), pulsa **Nueva amortización manual**:

![Formulario de nueva amortización manual](Anexos/guia-bienes-inversion-06-amortizacion-manual.png)

- **Siempre vinculada a un bien:** elige el equipo en el desplegable (si todavía no lo has dado de alta, tienes el enlace *«¿Falta el bien? Registrar nuevo bien»* justo encima).
- **Botones rápidos en un clic:** debajo del importe verás botones para rellenar automáticamente la **Cuota trimestral**, la **Cuota anual** o el **Resto pendiente** (y si estás corrigiendo una cuota automática, también **Restaurar calculada**).
- **Avisos que ayudan sin bloquear:**
  - El programa **no te dejará** amortizar por encima del 100 % del valor del equipo (te indicará el máximo disponible y un botón para ajustarlo).
  - Si ya existe otra cuota en ese trimestre o superas la cuota trimestral habitual, verás un **aviso informativo en ámbar**, pero podrás guardar si es un ajuste intencionado.
- **Etiquetas claras:** cada asiento muestra si es **Automática** (azul), **Ajustada** (ámbar, si se modificó una automática) o **Manual** (morado).

---

## 5. Regularizaciones de IVA (a final de año · Casilla 43)

> **¿Cuándo te afecta esto?** Si tu clínica siempre se deduce el mismo porcentaje de IVA (por ejemplo, siempre el 100 %), **no tendrás que regularizar nada**. Esta sección solo entra en juego si tu porcentaje de prorrata definitiva cambia **más de 10 puntos** respecto al año en que compraste el equipo, o si vendes/das de baja un equipo antes de que acabe su periodo de vigilancia.

### A. Calcular la regularización anual automáticamente
En el 4.º trimestre, entra en el conmutador **Regularizaciones de IVA** y pulsa **Calcular regularización anual**:

![Asistente de cálculo de regularización anual de IVA](Anexos/guia-bienes-inversion-07-calcular-regularizacion-iva.png)

1. Elige el **Ejercicio fiscal** e introduce la **Prorrata definitiva del ejercicio (%)** que te haya calculado tu asesoría.
2. VetElRocho revisa tus bienes automáticamente:
   - Si la diferencia es de **10 puntos o menos**, indica **No procede** (no hay que hacer nada).
   - Si supera los **10 puntos**, calcula el ajuste anual dividiendo la diferencia entre los años del periodo (5 años para maquinaria/equipos, 10 para inmuebles).
   - Si el equipo se dio de baja ese año, detecta el caso especial de **baja/transmisión anticipada (Art. 110)** y te permite elegir en un clic si fue **Exenta (0 %)** o **Sujeta (100 %)**.
   - Si un bien tiene base igual o inferior a **3.005,06 €**, te muestra un aviso discreto en ámbar por si tu asesoría prefiere excluirlo.
3. Revisa los importes y pulsa **Registrar regularizaciones**.

### B. Entender el signo del ajuste (+ o −)
En el listado de **Regularizaciones de IVA** verás claramente el efecto de cada ajuste:

![Listado de regularizaciones de IVA registradas](Anexos/guia-bienes-inversion-08-regularizaciones-iva-listado.png)

- **Importe en verde con signo `+` (A deducir):** tu prorrata ha subido; Hacienda te permite deducir **más IVA** a tu favor.
- **Importe en rojo con signo `−` (A ingresar):** tu prorrata ha bajado (como en el ejemplo de `-31,92 €`); debes devolver esa parte de IVA en la declaración.

También puedes crear una regularización a mano con **Nueva regularización manual**, o consultar las de un equipo concreto haciendo clic directamente sobre la etiqueta azul de la columna **Regularización IVA** en el *Inventario de bienes*.

### C. Dónde se refleja automáticamente (Modelo 303 · Casilla 43)
Las regularizaciones de IVA **no ensucian tu listado de Facturas de gasto**, porque no son facturas nuevas. En su lugar, se suman automáticamente en la tarjeta **Modelo 303 · IVA** cuando revisas el **4.º trimestre** o el **Ejercicio completo**:

![Reflejo de la Casilla 43 en la tarjeta del Modelo 303](Anexos/guia-bienes-inversion-09-modelo-303-casilla-43.png)

---

## 6. Descargar el Libro de Bienes de Inversión (PDF o CSV)

Cuando tu asesoría te pida el registro de tus inversiones, pulsa **Libro de Bienes de Inversión** en la parte superior derecha de la pestaña:

- **PDF:** documento listo para entregar o archivar, con el listado de bienes, amortizaciones acumuladas, valor neto y un **Anexo con todas las regularizaciones de IVA practicadas**.
- **CSV:** archivo estándar compatible con Excel y LibreOffice Calc para que tu gestoría pueda importarlo directamente.

---

## 7. Preguntas frecuentes

- **¿Qué pasa si me equivoco al editar una amortización o una regularización?**
  Puedes volver a abrirla en cualquier momento (desde *Amortizaciones registradas*, *Regularizaciones de IVA* o desde la ficha del bien), corregir el importe, pulsar **Restaurar calculada** si era automática, o eliminarla con confirmación.
- **¿Por qué si mi prorrata cambia de 100 % a 92 % el programa dice «No procede»?**
  Porque la ley del IVA establece que solo hay que regularizar cuando la variación supera los **10 puntos porcentuales** (en ese ejemplo la diferencia es de 8 puntos).
- **He pulsado una amortización en «Facturas de gasto», ¿puedo editarla desde ahí?**
  Sí. Al hacer clic en cualquier asiento de amortización dentro de *Facturas de gasto*, VetElRocho abre directamente la ventana sencilla de amortización (no el formulario completo de facturas con IVA y retenciones).
