# Registro de Decisiones de Diseño y Plan de Evolución — VetElRocho

## Almacén · Stock: Relación valorada de existencias (PDF / CSV), caducidades, trazabilidad de ajustes y recuento físico · 24 dic 2026

- **Relación valorada de existencias (`scripts/builders/stock_export.mjs` + `build_stock_screen.mjs`):** botón **`Relación valorada`** en la cabecera de `Almacén · Stock` siguiendo el patrón unificado del resto de libros oficiales (ventana con vista previa del resumen por bloques + descarga en **PDF A4 horizontal** con datos fiscales y bloque de conformidad/firma y **CSV estándar** `UTF-8` con BOM y separador `;`). Incluye fecha de valoración con atajo `Cierre 31/12/AAAA`, selector de ámbito (`Todo el almacén`, `Solo medicamentos`, `Solo productos` o `Filtro actual`), exclusión por defecto de agotados (`stock = 0`), adaptación automática a `Configuración → Clínica` (opción marcada por defecto para incluir **IVA + Recargo de equivalencia no deducible** en mercaderías de `Tienda` cuando aplica RE, manteniendo `Medicamentos` y `Material clínico` a coste sin IVA) y columna opcional informativa de valoración a PVP.
- **Valoración visible y alertas de caducidad:** el subtítulo muestra el **valor total del inventario a coste** y unidades totales en tiempo real; cada fila incorpora el valor económico del artículo e insignia discreta de caducidad próxima/caducado en medicamentos, junto a un filtro rápido **`Próx. caducidad`** con contador. El panel derecho añade coste unitario, valor en stock (`ud. × coste`), proveedor habitual con enlace a `Proveedores` y lote/caducidad.
- **Ajustes con trazabilidad ligera (`state.stockMovements`) y asistente de `Recuento físico`:** el ajuste de existencias admite entrada numérica directa además de `−`/`+`, selector de motivo (`Recuento físico`, `Entrada de compra`, `Merma / Rotura`, `Caducidad`, `Consumo interno`, `Corrección`), nota opcional, listado de últimos movimientos del artículo y modal de historial completo. El botón **`Recuento físico`** abre un asistente para introducir unidades contadas en bloque con cálculo de desviaciones en unidades y euros, más descarga de **Hoja de recuento físico en PDF** (con opción de conteo ciego o con stock teórico).
- **Propuesta de `Reposición` por proveedor habitual:** botón **`Reposición`** en cabecera con contador en vivo de artículos agotados y en stock bajo; agrupa automáticamente los artículos por su proveedor habitual (`Almacén → Proveedores`, mostrando teléfono, email, plazo de entrega y aviso de pedido mínimo), permite ajustar cantidades sugeridas (`2× mínimo` o `completar mínimo`) e incluir opcionalmente próximos a caducar, copiar el pedido listo para WhatsApp/email y descargarlo en **PDF** o **CSV** por proveedor o global.
- **Correcciones de coherencia:** guardar ajustes en `Stock` actualiza las 4 tarjetas resumen, la valoración total y `computeMedStatus()` en medicamentos; `Ver ficha completa →` enlaza directamente a `Medicamentos.html?medId=...` o `Productos.html?prodId=...` (`build_crm_commerce_screens.mjs`), y `Configuración → Aplicación` incluye `stockMovements: []` al vaciar la base de datos.
- **Verificación:** `node scripts/test-stock.mjs` (Playwright + Edge a `1440×900` y `1280×900`, 0 errores de consola, 0 desbordamiento horizontal, descargas reales PDF y CSV comprobadas).

## Configuración · Aplicación (Importar datos: aclaración acumulativa, vaciado de BD y recarga demo) y saneamiento de semilla · 24 dic 2026

- **Aclaración explícita en `Configuración → Aplicación → Importar datos`** (`scripts/builders/build_config_app_screen.mjs`): se destaca al inicio del panel y en los diálogos de revisión (Wakyma y CSV) que ninguna importación elimina ni sobrescribe los datos existentes en la aplicación (operación acumulativa; los posibles duplicados se omiten para revisión manual).
- **Recarga de datos de demostración y estado en vivo:** dentro del mismo apartado `Importar datos`, se muestra el resumen actual de datos cargados (con indicador de `Base de datos vacía` cuando procede) y el botón **`Recargar datos de demostración`** con modal de confirmación, restaurando el conjunto completo de demostración (10 clientes incluida la **Protectora Huellas del Sur** con **105 mascotas**, 116 mascotas, agenda, consultas, recetas, hospitalización, peluquería, ventas, lotes, facturación, caja, almacén y gastos).
- **Vaciado completo de base de datos con confirmación reforzada:** nueva sección **`Eliminar todos los datos`** dentro de `Importar datos`, con modal que exige marcar casilla de copia de seguridad y escribir exactamente `ELIMINAR` para habilitar el botón rojo. Vacía todos los datos operativos y de almacén (clientes, mascotas, agenda, consultas, recetas, hospitalización, ventas, peluquería, lotes, presupuestos, facturas, caja, proveedores, medicamentos, productos y gastos) conservando la configuración de clínica, equipo/usuarios (con horarios), salas, jaulas (puestas a `Disponible`), especies/razas y catálogo de servicios. El indicador `_emptyDatabase` evita la re-inyección automática de datos demo y se añaden estados vacíos seguros en `Clientes` y `Mascotas` (`build_crm_commerce_screens.mjs`, `common_v2.mjs`).
- **Auditoría y corrección de la semilla demo (`common_v2.mjs`, `invoice_examples.mjs`):** corregidos `clientId` incoherentes en 3 recetas (`RX-2026-0146`, `0143`, `0142`), `petId` de peluquería (`PEL-2026-045` → `pet9` Bimba de Lucía Fernández), letras de control DNI inválidas en 6 empleados, cuadre de `cashSession.movements` con las facturas cobradas, `visitIds` incompleto en `L-2026-0001` y 2 visitas demo en `addInvoiceExamples` asignadas a `pet14` (paciente en estado `Baja` / fallecido). Verificado en Playwright + Edge a `1440×900` en 15 pantallas con BD vacía y tras recarga demo (0 errores de consola y 0 desbordamiento horizontal).

## Rediseño de Consultas en Lote (flujo clínico, borradores, historial y parte PDF/CSV) · 24 dic 2026

- **Renombrado en menú y accesos contextuales:** `Más opciones → Tareas en lote` pasa a llamarse **`Consultas en Lote`** (`OperacionLote.html`) para distinguirse inequívocamente de `Agenda → Tareas`. Se añaden accesos directos contextuales en la ficha de **`Clientes`** (para protectoras, núcleos zoológicos o clientes con ≥ 2 mascotas) y en la cabecera de **`Consultas`** (además de mantenerlo en **`Cita`** con el nombre unificado y añadir insignia `Lote` en las filas procedentes de lote).
- **Ámbito estrictamente veterinario:** se eliminan `Venta / Producto` y servicios de `Peluquería`; todas las actuaciones del lote (Microchip, Pasaporte, Vacunación, Desparasitación, Test rápido / Analítica y Servicio veterinario) pertenecen a la actividad `Veterinaria`, conectadas al catálogo de `Servicios` con aplicación automática de **`shelterPvp` (tarifa convenio protectora)** y soporte del modal estándar de **descuentos por línea (`%↓`)**.
- **Rigor clínico en la generación de `Consulta / Visita` (siempre 1 consulta por mascota):**
  - Selector de `Tipo de Consulta / Visita` conectado a `visit_types.mjs`, `Motivo común` autogenerado editable, `Exploración física común` guardada correctamente en `visit.exam` (no en `diagnosis`), bloque opcional desplegable para `Anamnesis`, `Diagnóstico común` e `Indicaciones para casa`, registro de fármacos/vacunas aplicadas en `visit.clinicMed` + `nextReview`, y constantes honestas (solo guarda `weight` si se introduce; nunca inventa `temp: '38,5'`).
  - **Excepciones por mascota, filtro unificado y escape «En consulta»:** la barra de filtros del bloque 3 (texto por nombre/chip/pasaporte/observación, especie, `Sin chip` y `Sin pasaporte`) permanece siempre visible aunque se oculte el selector y filtra simultáneamente las mascotas disponibles y la lista ya seleccionada (con aviso de filtro activo sin perder las ocultas y propagación `Aplicar ↓` / `Correl. ↓` sobre las filas visibles). Permite además desmarcar actuaciones concretas por mascota, propagar **pasaportes correlativos (`Correl. ↓`)**, detectar microchips duplicados contra todo el censo de la clínica (`state.pets`) y marcar mascotas concretas para dejar su consulta abierta (`En consulta`, con su borrador individual editable) sin bloquear el resto del lote.
- **Organización coherente en Facturación (preseleccionada según el pagador):**
  - **1 borrador por consulta** (preseleccionado automáticamente si el pagador tiene *Facturación recapitulativa mensual*, ideal para protectoras).
  - **1 borrador conjunto para todo el lote** (preseleccionado para clientes ordinarios; los borradores con `batchId` son **emitibles, cobrables y trazables en bloque desde `Facturación`** sin bloqueo «Lote compartido», y editables desde el propio lote mientras no tengan cobros ni factura emitida).
  - **Emitir factura única del lote ahora** (respeta la fecha real seleccionada y muestra aviso de facturación recapitulativa mensual cuando aplica).
- **Pestañas unificadas (`Nuevo lote` | `Historial de lotes`), protocolos rápidos y parte PDF/CSV (`scripts/builders/batch_export.mjs`):**
  - Barra de **protocolos rápidos de 1 clic** (predefinidos como *Microchip + Pasaporte*, *Entrada protectora*, *Campaña vacunación anual* y *Protocolo felino*, más guardado de protocolos propios en `state.batchTemplates`).
  - Segunda pestaña **`Historial de lotes`** (`state.batchDrafts` + `state.batchHistory`) que reúne tanto los **lotes en curso** (pendientes de terminar/confirmar, destacados en ámbar arriba, permitiendo llevar varios lotes abiertos de distintos clientes o profesionales a la vez con filtro de estado y profesional, retomarlos o eliminarlos) como los **lotes confirmados** (con panel de detalle, enlace a cada `Consulta / Visita` y a `Facturación`, repetición en nuevo lote, edición de lotes en borrador y descarga del **Parte resumen del lote en PDF A4 horizontal y CSV UTF-8 `;`** para protectora y RIAC).
- **Verificación:** `node scripts/test-batch.mjs`, `test-visit-types.mjs`, `test-auto-drafts.mjs`, `test-billing.mjs` y `test-discounts.mjs` (Playwright + Edge a `1440×900`, `1280×900` y `1100×900`, 0 errores de consola y 0 desbordamiento horizontal).

## Libros oficiales unificados (PDF / CSV), Libro de Bienes de Inversión y renombrado de pestaña · 23 dic 2026

- **Renombrado en `Almacén → Gastos`:** la tercera pestaña pasa a llamarse **`Plantillas Gastos Recurrentes`** (`Facturas de gasto` | `Bienes de inversión` | `Plantillas Gastos Recurrentes`).
- **Libro registro de Bienes de Inversión (PDF y CSV):** nuevo botón **`Libro de Bienes de Inversión`** en la pestaña `Bienes de inversión` (`scripts/builders/expenses_export.mjs`), con selector de ámbito (todos los bienes plurianuales, solo activos o adquiridos en un ejercicio concreto) y descarga en **PDF A4 horizontal** (modelo simple con base, IVA, `% amort.`, acumulada, valor neto y regularización IVA) y **CSV estándar** (`UTF-8` con BOM y separador `;`).
- **Patrón único sin recargar la interfaz para todos los libros e informes oficiales (botón único → ventana con descarga PDF / CSV):**
  - **`Almacén → Gastos`:** botón único **`Libro de Gastos`** (sustituye a los dos botones anteriores de PDF y Excel) + diálogo con selector de ejercicio y botones **`Descargar PDF`** / **`Descargar CSV`** adaptados a `Configuración → Clínica`. **`Modelo 347`** (Clave A) unifica su descarga en **PDF / CSV**.
  - **`Facturación`:** el botón **`Libro de Ingresos`** (antes marcador `Libro registro PDF`) queda operativo con `scripts/builders/income_book_export.mjs`, abriendo diálogo con selector de ejercicio, adaptación a la configuración de facturación (forma jurídica, series/sectores, periodicidad anual/mensual) y descarga en **PDF / CSV**; **`Modelo 347`** (Clave B) unifica su descarga en **PDF / CSV**.
  - **`Almacén → Medicamentos → Recetas`:** el botón **`Libro de Recetas`** (antes `Imprimir PDF`) abre diálogo con resumen de filtros activos y descarga del registro en **PDF / CSV** (`scripts/builders/rx_book_export.mjs`).
- **Verificación:** `node scripts/test-expenses.mjs`, `test-billing.mjs` y `test-grooming.mjs` (Playwright + Edge, 0 errores de consola y descargas reales PDF y CSV comprobadas en todos los libros).

## Almacén · Gastos (ampliación funcional) y Modelo 347 en Gastos y Facturación · 23 dic 2026

- **Pestañas superiores unificadas en `Almacén → Gastos`** (`scripts/builders/build_expenses_screen.mjs`): `Facturas de gasto` | `Bienes de inversión` | `Gastos recurrentes`.
- **Estado de pago y enlace con `Caja` (sin tesorería ni vencimientos):** cada factura registra `Pagada` / `Pendiente` y `Medio de pago` (con sugerencia desde `Proveedores`, filtro y conmutador rápido en tabla). Cuando una factura está `Pagada` en `Efectivo`, ofrece la casilla `Registrar salida en Caja`, sincronizando automáticamente un movimiento `cash_out` en `state.cashSession.movements` (y retirándolo si cambia a `Pendiente`, cambia de medio o se elimina la factura).
- **Adjunto opcional (PDF / imagen) con pantalla partida:** al adjuntar un PDF o imagen en `Registrar / Editar factura de gasto`, el diálogo se amplía opcionalmente a vista partida (documento a la izquierda, formulario a la derecha) con control para ocultar/mostrar o quitar el archivo; los adjuntos ligeros se guardan en estado y los pesados en memoria de sesión para evitar errores de cuota en `localStorage`, incluyéndose en `Justificantes/` del `Dossier trimestral`.
- **Tipo de documento y operación fiscal:** añade `Tipo de documento` (`Factura ordinaria`, `Ticket / Simplificada`, `Factura rectificativa / abono` con botón `Invertir signo (±)` y soporte de importes negativos), `Operación` (`Nacional`, `Intracomunitaria (ISP)`, `Importación`) y `Fecha de recepción` opcional, manteniendo nóminas, seguros y tributos bajo `Concepto IRPF`.
- **Duplicado rápido y `Gastos recurrentes`:** botón `Duplicar` en cada fila y pestaña `Gastos recurrentes` (`state.recurringExpenses`) con alta/edición/baja de plantillas periódicas, generación individual guiada y generación en bloque de plantillas mensuales pendientes del mes.
- **Pestaña plurianual `Bienes de inversión` y amortizaciones trimestrales revisables:** listado de bienes de todos los ejercicios con barra de amortización acumulada, valor neto pendiente y vigilancia de regularización de IVA. El asistente `Generar amortizaciones trimestrales` calcula automáticamente cada cuota trimestral (prorrateando altas/bajas por días y evitando duplicados por trimestre) y permite revisar o ajustar cada importe antes de registrar los asientos en `Concepto IRPF = Amortizaciones.` (`IVA 0 %`).
- **Tarjeta `Resumen de bases y cuotas para modelos fiscales`:** panel plegable con selector de periodo (`T1`–`T4` o ejercicio completo) que resume de forma orientativa **Modelo 303** (IVA repercutido vs. soportado/deducible según sectores/prorrata, desglose de bases, RE e ISP), **Modelo 130 / Resultado IS** (acumulado anual hasta el trimestre) y **Modelos 111 / 115** (retenciones practicadas en alquileres vs. profesionales).
- **Informe Modelo 347 en `Gastos` (Clave A) y `Facturación` (Clave B)** (`scripts/builders/model347_export.mjs` + `build_billing_screen.mjs`): sin alertas invasivas ni formato plano AEAT; botón `Modelo 347` en ambas pantallas con selector de ejercicio, exclusión por defecto de facturas con retención IRPF (Mod. 180/190) e intracomunitarias (Mod. 349), desglose `1T–4T`, umbral `> 3.005,06 €` (IVA incluido), control de cobros en efectivo `> 6.000 €` en `Facturación`, y descarga en **PDF A4 horizontal** y **Excel `.xlsx`** (resumen + detalle de facturas).
- **Corrección adicional:** el evento `change` del contenedor de filtros ignora el buscador `#search` para evitar re-renderizar la tabla al perder el foco y perder clics en botones de fila. Verificado con `node scripts/test-expenses.mjs`, `test-billing.mjs` y `test-grooming.mjs` (0 errores de consola y 0 desbordamiento horizontal).

## Almacén · Gastos: filtros avanzados y libro de gastos anual (PDF y Excel) según configuración de facturación · 23 dic 2026

- **Nuevos filtros en `Almacén → Gastos`** (`scripts/builders/build_expenses_screen.mjs`): se reorganiza la barra de filtros en dos filas responsivas añadiendo los filtros faltantes sobre los campos ya gestionados:
  - **`Bien de inversión`:** `Todos`, `Solo bienes de inversión`, `Bienes activos (sin baja)`, `Bienes dados de baja` y `Excluir bienes de inversión`, con insignia visual y descripción del bien en el listado (y ejemplo inicial de bien de inversión en los datos semilla frescos).
  - **`Actividad económica`:** filtra por cualquiera de las actividades activas, combinaciones configuradas de gastos comunes o registros `Sin asignar`.
  - **`Impuestos / Retención`:** `Con retención IRPF`, `Sin retención IRPF`, `Con recargo de equivalencia` e `IVA 0 % / Exento`.
  - **`Buscar`:** búsqueda libre instantánea por n.º de factura, proveedor, concepto, descripción de línea o descripción/tipo de bien de inversión.
- **Libro de gastos anual en PDF y hoja de cálculo (`.xlsx`) conectado a `Configuración → Clínica`** (`scripts/builders/expenses_export.mjs`):
  - Nuevos botones globales **`Libro anual YYYY (PDF)`** y **`Libro anual YYYY (Excel)`** en la cabecera de `Gastos` (junto a un indicador compacto de la configuración fiscal aplicada y enlace directo a `Configuración → Clínica → Facturación`), exportando el ejercicio fiscal completo seleccionado con independencia de los filtros o selección de filas de la tabla.
  - **Adaptación automática a la configuración de facturación:**
    - **Forma jurídica (`Autónomo / Persona física (IRPF)`, `Comunidad de bienes`, `Sociedad mercantil / IS`):** adapta título legal del libro, etiqueta de concepto (`Concepto IRPF` vs. `Concepto de gasto`), régimen directo e inclusión de columnas de `Recargo de equivalencia` (solo cuando aplica o existen importes con RE).
    - **Sectores diferenciados de IVA (`Art. 9.1º.c / 101 LIVA`) y series diferenciadas:** separa los registros por sector/actividad económica y gastos comunes tanto en el PDF (bloques y subtotales por sector) como en el Excel (hojas independientes por sector además del libro unificado), incorporando cálculo orientativo de IVA deducible según régimen de cada sector y prorrata provisional configurada para comunes; en modo actividad unificada y serie única genera un registro continuo sin separación artificial ni columnas de prorrata.
    - **Periodicidad de series (`Anual` vs. `Mensual`):** añade resumen mensual enero–diciembre cuando la clínica trabaja con periodicidad mensual.
    - **Anexos y trazabilidad:** NIF/CIF del proveedor desde `Almacén → Proveedores`, desglose anual por tipos de IVA (`21 %`, `10 %`, `4 %`, `0 %`), resumen por concepto, detalle de líneas y anexo obligatorio de **Libro registro de bienes de inversión** en ambos formatos (PDF vectorial A4 horizontal paginado).
- **Verificación:** `node scripts/test-expenses.mjs` y `node scripts/test-grooming.mjs` (Playwright + Edge a `1440×900`, `1280×900` y `1100×900`, 0 errores de consola, 0 desbordamiento horizontal y comprobación de PDF y XLSX en ambos escenarios fiscales: Autónomo IRPF con sectores diferenciados y Sociedad mercantil IS con serie única mensual).

## Conexiones con organismos oficiales (VERI*FACTU y PRESVET) · 23 dic 2026

- **Rediseño de `Conexiones con organismos oficiales` en `Configuración → Aplicación`** (`scripts/builders/build_config_app_screen.mjs`): sustituye las simulaciones iniciales por formularios estructurados listos para introducir parámetros reales de producción y preproducción, manteniendo la restricción del prototipo de **no persistir secretos en claro** en `localStorage` (solo se guardan parámetros no sensibles e indicadores booleanos de credencial configurada).
- **VERI\*FACTU (AEAT) — Dos sistemas seleccionables:**
  1. **Pasarela API REST externa (JSON):** selección de entorno (`Pruebas / Sandbox` vs. `Producción AEAT`), URL base por entorno, método de autenticación HTTP (`Bearer Token`, `Cabecera API Key` configurable o `ServiceKey`), clave API con conmutador mostrar/ocultar, cabeceras opcionales `Nif` e `Idempotency-Key`, y rutas de operación/timeout en bloque avanzado.
  2. **Biblioteca `mdiago/VeriFactu` (SOAP directo AEAT, `https://github.com/mdiago/VeriFactu`):** alineado con `Settings.Current` y `VeriFactuEndPointPrefixes` (`prewww1.aeat.es` / `www1.agenciatributaria.gob.es` y `ValidarQR`), origen de certificado electrónico cualificado mTLS (`Archivo local .pfx/.p12` con `CertificatePath` + `CertificatePassword`, o `Almacén de Windows` con `CertificateThumbprint` / `CertificateSerial`), directorio de trabajo (`VeriFactuEnvironment.Path`) y opciones `SkipNifAeatValidation`, `SkipViesVatNumberValidation` y `LoggingEnabled`.
  - El obligado tributario (`legalName` y `NIF`) se lee directamente de `Configuración → Clínica` y se conserva el enlace directo a la **Declaración responsable (VERI\*FACTU)**.
- **PRESVET (MAPA · RD 666/2023):**
  - Adaptado a la **API REST oficial de PRESVET**: autenticación mediante **usuario de Servicio Web y contraseña gestionados en REGEUS** (solicitados a la SGSHAT del MAPA); la aplicación obtiene y renueva automáticamente el **token temporal de sesión (30 minutos)** contra `POST /api/login/authenticate`, comprueba conectividad con `GET /api/comunicacionprescripcion/estaactivo` y remite prescripciones asíncronas con consulta de errores por `idTrabajo`.
  - Entornos oficiales preconfigurados (`https://integracion-servicio.mapa.gob.es/presvet` y `https://servicio.mapa.gob.es/presvet`), perfil (`Veterinario / Centro` o `Plataforma autorizada`), modo de envío (`Automático al firmar` o `Manual / por lotes` dentro del plazo legal de 15 días), URL editable para pasarelas autonómicas interoperables y comprobación en vivo de DNI y n.º de colegiado de los veterinarios activos en `Equipo → Personal`.
- **Verificación:** `node scripts/test-official-connections.mjs` y `node scripts/test-legal-docs.mjs` (Playwright + Edge a `1440×900`, 0 errores de consola, 0 desbordamiento horizontal y comprobación de que ningún secreto se escribe en `localStorage`).

## Documentación legal y Declaración responsable VERI*FACTU · 23 dic 2026

- **Nueva sección `Información legal y cumplimiento` en `Configuración → Aplicación`** (`scripts/builders/build_config_app_screen.mjs` + `scripts/builders/legal_docs.mjs`): incorpora dos documentos individualizados y de solo lectura con resumen en el panel derecho (`380 px`), modal amplio de lectura (`<dialog closedby="any">` con contención de scroll) y descarga en **PDF A4** (`jsPDF`):
  - **Declaración responsable (VERI\*FACTU · AEAT):** estructurada según el artículo 15 de la Orden HAC/1177/2024 (`1.a` a `1.l` + Anexo), ligada dinámicamente a la versión instalada (`app.version`, p. ej. `1.4.0` → `1.4.1`), con modalidad exclusiva VERI\*FACTU, un único obligado tributario, corrección de marca (`VetElRocho`, código `VR`), precisión sobre no procedencia de firma individual ni registros de eventos firmados (art. 9 y 15.1.g) y licencia provisional **GNU GPL v3**. Los datos identificativos del productor y repositorio permanecen como marcadores pendientes de cumplimentar antes de publicación oficial.
  - **Aviso de exención y limitación de responsabilidad:** texto completo de 6 apartados bajo licencia **GNU GPL v3**, con referencia cruzada a la declaración responsable VERI\*FACTU.
- **Accesos rápidos sin duplicar contenido:**
  - Enlace fijo **`Legal · VERI*FACTU`** en el pie del menú lateral (`common_v2.mjs`, encima de `Contraer menú`, colapsable a icono `gavel`) que abre directamente `Configuración → Aplicación` en la declaración responsable (`?section=declaracion`).
  - Enlace contextual **`Ver declaración responsable`** dentro del apartado `VERI*FACTU` y mención en el paso final del `Asistente de instalación`.
- Verificado con `node scripts/test-legal-docs.mjs` (Playwright + Edge a `1440×900`, descargas PDF, sincronización de versión y 0 errores de consola/desbordamiento).

## Hospitalización integrada en Consulta / Visita y flujo de alta/baja · 23 dic 2026

- **Nueva pestaña `4. Hospitalización` en `Consulta / Visita`** (antes de **`5. Conceptos y cobro`**): permite registrar nuevos ingresos en jaula disponible (con tarifa protectora automática), gestionar estado clínico, traslados, pautas y constantes de un ingreso activo, y **dar de alta / baja incorporando la estancia directamente a la consulta actual** (añadiendo la línea de estancia a `5. Conceptos y cobro` y sincronizando su borrador sin duplicar documentos).
- **Modal de salida en `Hospitalización` (`Finalizar estancia`):** sustituye el cierre en un clic por una confirmación guiada con motivo de salida (`Alta médica`, `Alta voluntaria`, `Derivación`, `Fallecimiento` o `Anulada` sin cargo), días a imputar (calculados y editables, permitiendo `0` si va incluida) y destino: **crear nueva `Consulta / Visita` en estado `En consulta`**, **incorporar a una consulta existente no facturada** del paciente, o **cerrar estancia sin generar consulta**. Al elegir nueva o existente, redirige automáticamente a `Consulta / Visita` en la **primera pestaña (`1. Anamnesis y constantes`)** para revisar todo el formulario antes de finalizar, cobrar o facturar.
- **Vista de `Hospitalización` ligera en lo económico:** las estancias cerradas muestran únicamente una etiqueta compacta de estado documental (`En consulta · Borrador`, `Facturada · ...`, `Sin cargo / Incluida` o `Anulada · sin cargo`) con enlace discreto a la consulta vinculada (`dischargeVisitId`), reservando el tablero para control general de jaulas, limpieza y seguimiento de sala.

## Consulta / Visita · separación automática por actividad económica y cobro unificado · 23 dic 2026

- **Entrada unificada en `Consulta / Visita → Conceptos y cobro`:** el veterinario puede registrar en una sola pantalla servicios clínicos, medicamentos CIMAVet (10 % IVA), material clínico, productos de tienda y servicios de peluquería sin cambiar de módulo.
- **Clasificación automática y configurable:** en `Configuración → Servicios`, cada *Tipo de servicio* incorpora su `Actividad económica` (`Veterinaria` vs. `Peluquería de mascotas`, precargada en los 8 tipos). En `Productos`, `Material clínico` se clasifica en `Veterinaria` y el resto (`Alimentación`, `Higiene`, `Accesorios`) en `Tienda de mascotas`. Si `Tienda` o `Peluquería` está desactivada en `Configuración → Clínica`, deja de separarse como actividad.
- **Separación guiada por el modo de series (`Configuración → Clínica → Facturación`):**
  - Con **`Series diferenciadas`**: los conceptos de `Tienda` y `Peluquería` añadidos en `Consulta / Visita` crean y mantienen sincronizados registros vinculados en `Ventas` y `Peluquería` (con insignia clicable **`Desde Consulta V-...`**) y sus borradores independientes (`FV`, `FT`, `FP`) en `Facturación`, con bloqueo independiente por actividad tras emitir. Eliminar la última línea sin cobros ni emisión retira el borrador y el registro vacío.
  - Con **`Serie única`**: todos los conceptos de la consulta se agrupan en un único borrador y factura (`F2026-...`), sin duplicar registros en `Ventas` ni `Peluquería` y descontando stock igualmente.
- **Emisión y cobro en un clic:** el botón principal **`Generar facturas (N)`** emite de golpe todos los borradores pendientes de la consulta una vez finalizada (con aviso único si el pagador usa recapitulativa mensual), mientras cada bloque ofrece emisión individual y acceso a PDF (permitiendo emitir Tienda o Peluquería por separado antes de finalizar la historia clínica). El **Modal de Cobro y Deudas** (`Cobrar ahora`) acepta múltiples documentos de la consulta en un único pago y detecta automáticamente otros borradores abiertos hoy del mismo cliente/mascota en `Ventas` o `Peluquería` para incluirlos en el mismo cobro si se desea.
- **Corrección adicional en `Consultas`:** ajustado `consultations_view.mjs` para que el filtro de asociación (`Con mascota` / `Mostrador`) solo aplique a `Ventas` y `Peluquería` y no interfiera con el buscador de mascota en `Consultas`. Verificado con `node scripts/test-consultation-activities.mjs`, `test-auto-drafts.mjs`, `test-grooming.mjs`, `test-billing.mjs` y `test-clinical-removal.mjs`.

## Facturación y Presupuestos · rediseño integral y series dinámicas · 23 dic 2026

- Se extrae `Facturacion.html` a un generador propio (`scripts/builders/build_billing_screen.mjs` + `billing_export.mjs`) con listado a ancho completo (12 filas por página, sin rail derecho fijo) y panel lateral deslizante (`<dialog>` drawer) para inspeccionar y operar cada documento sin perder espacio tabular.
- **Gestión unificada por actividad económica:** todos los documentos y borradores procedentes de `Consulta / Visita`, `Hospitalización`, `Tareas en lote`, `Ventas` y `Peluquería` se clasifican y filtran por actividad (`Veterinaria`, `Tienda`, `Peluquería`), fechas con accesos rápidos (`Hoy`, `Ayer`, `Esta semana`, `Este mes`, `Trimestre`, `Este año`), buscadores acotados de cliente/pagador y mascota, búsqueda libre, clase fiscal (`Borrador`, `Ordinaria`, `Simplificada`, `Recapitulativa`, `Rectificativa`, `Anulada`) y estado de cobro (sin desplegable redundante de modalidad).
- **Numeración conectada a `Configuración → Clínica`:** al emitir facturas ordinarias, rectificativas, recapitulativas y presupuestos desde cualquier pantalla (`Facturación`, `Consultas`, `Ventas`, `Peluquería`, `Tareas en lote`), `economic_drafts.mjs` aplica en vivo las series diferenciadas por actividad (`FV`, `FT`, `FP`, `RV`, `RT`, `RP`, `RECV`, `RECT`, `RECP`) o serie única (`F`, `R`, `REC`) y la periodicidad anual o mensual (`YYYY` vs `YYYYMM`) configurada en cada momento.
- **Operaciones en lote, PDF real, Excel y flujos fiscales:** selección múltiple con emisión en lote (control de clientes mensuales), descarga múltiple PDF/ZIP (`consultation_pdf.mjs` ampliado para todos los tipos fiscales y presupuestos), exportación a Excel (`.xlsx` con `ExcelJS`), modal guiado de **factura rectificativa** (abono total o parcial con motivo y vínculo `corrects`), asistente de **facturación recapitulativa mensual** (con desplegables de Año y Mes, lista con scroll amplio para 50–100+ líneas y detección de recapitulativa ya existente en el periodo: avisa si ya existe y, cuando quedan borradores pendientes, recuerda el plazo hasta el día 15 del mes siguiente para elegir entre incluirlos en la factura existente o emitir rectificativa) y botón **`Libro registro PDF`** reservado en cabecera sin funcionalidad hasta el estudio de informes.
- **Renovación de `Presupuestos`:** adopta el mismo listado ancho con tarjetas KPI, filtros, PDF real, editor en drawer con alta de líneas desde los catálogos de `Servicios` (aplicando tarifa protectora) y `Productos`, y conversión a borrador de factura. Verificado con `node scripts/test-billing.mjs`, `test-auto-drafts.mjs` y `test-invoice-examples.mjs`.

## Botón Volver de Consulta / Visita según origen · 22 dic 2026

- El botón `Volver` del formulario de Consulta / Visita se adapta al origen desde el que se abrió: `Agenda` por defecto, `Cita`, `Historial clínico`, `Consultas`, `Recetas` y `Facturación`. Al iniciar una nueva consulta desde otra consulta vinculada a un seguimiento cerrado, vuelve a la consulta anterior.
- Se añade el parámetro `from` a los accesos que no lo llevaban: abrir la consulta desde `Consultas` (`from=consultas`), «Ver consulta» desde `Recetas` (`from=recetas`), «Editar consulta» desde `Facturación` (`from=facturacion`), «Continuar» un seguimiento desde `Historial` (`from=historial`) y «Nueva Consulta / Visita» dentro de una consulta (`from=consulta` con `backVisitId`).

## Facturación: documento y cobro · 22 dic 2026

- Se elimina el alta manual de borradores sin origen. Los presupuestos conservan su propio botón y sus estados. No se eliminan documentos existentes.
- Documento: Borrador, Factura o Factura anulada. Cobro: Sin cobrar, Cobro parcial o Cobro completo, también para borradores. Las anuladas no se clasifican por cobro. Los filtros se combinan con la búsqueda y se pueden limpiar juntos. El detalle se limita a la página visible y se vacía cuando no hay resultados.

## Autoguardado económico · 22 dic 2026

- Borrador → Facturada. El estado clínico y el importe cobrado no determinan la emisión. Cobrar no cierra la consulta. Al emitir se conserva lo abonado y se calcula el saldo; «Pendiente» solo describe cobro. La emisión requiere una visita finalizada.
- La venta se registra al crearla y su documento aparece con el primer producto. Las líneas, cantidades y el pagador se actualizan desde el origen. Con cobros se protege el titular y no se admite reducir el total por debajo de lo abonado. Eliminar una venta sin emitir ni cobrar retira el borrador y repone unidades.
- Facturación remite al origen; los borradores compartidos se desglosan desde Consultas. La migración preserva los documentos anteriores y separa el material de mostrador identificado del lote clínico de ejemplo. Prueba: `node scripts/test-auto-drafts.mjs`.

## Ventas · listado unificado · 22 dic 2026

- El listado ocupa el ancho disponible y reutiliza el estilo, filtros combinables, selección y paginación de Consultas. Se filtra por fechas inclusivas, mascota asociada/mostrador, mascota y cliente/pagador mediante buscadores acotados, texto libre (venta, producto y factura), estado de cobro y modalidad de facturación. Las tarjetas resumen Todas, Borradores, Facturadas y Revisar.
- Pulsar el número de venta abre el editor existente. El listado permite cobrar sin emitir; distingue el estado del documento del cobro parcial/total y ofrece ver/descargar la factura existente. Seleccionar todo abarca los filtros entre páginas; las facturas emitidas se descargan en PDF o ZIP, sin duplicados. Las recapitulativas del pagador requieren una advertencia y pueden excluirse del lote ordinario.
- Se marcan `Revisar` las relaciones ausentes, compartidas, duplicadas o discordantes entre venta y factura; no se ofrecen acciones de emisión, cobro ni descarga que puedan duplicar o atribuir un documento de otra operación. No se modifican los registros existentes.
- `node scripts/test-sales.mjs` verifica filtros, paginación multi-página, editor, cobro parcial, emisión mensual, PDF/ZIP, casos ambiguos y anchuras 1100–1440 px. También se adaptó `test-auto-drafts.mjs` al acceso por fila.

## Consultas · 22 dic 2026

- Se añade `Consultas` al menú principal entre `Hospitalización` y `Ventas`, y como pantalla de listado completa (sin panel lateral) para conservar espacio en la tabla.
- Búsquedas parciales sin tildes por mascota (con propietario), cliente o pagador (nombre, teléfono y documento), motivo, diagnóstico, tratamiento y factura. Autocompletado acotado y selección por ID. Fechas inclusivas con accesos rápidos, estado clínico, modalidad y tarjetas de facturación. Orden cronológico inverso, 12 por página. Seleccionar todo abarca el filtro completo; los cambios manuales de filtro limpian la selección.
- Desde Consultas solo se emiten visitas finalizadas con conceptos válidos y sin factura. Sin confirmación ordinaria, una factura por visita, fecha de operación separada de la expedición y sin cobrar ni cerrar procesos. Se conserva el borrador editado; en uno compartido solo se extraen líneas identificadas por visita. Los casos cobrados sin vínculo, ambiguos o sin datos quedan para revisión. Facturación actualiza las referencias al numerar un borrador.
- Si el pagador tiene activada la recapitulativa mensual, se avisa una sola vez por operación, con opción de emitir solo las ordinarias cuando el lote es mixto, cancelar o emitir individualmente. Se puede recordar la excepción por profesional y pagador en la sesión de la pestaña sin cambiar la ficha. Las visitas emitidas salen de pendientes. Este flujo no genera el cierre mensual ni implementa fiscalidad real.
- La columna Consulta y mascota abre el registro; cada factura vinculada se puede visualizar o descargar en PDF desde el listado. Descarga múltiple en ZIP sin duplicados. Después de emitir con el filtro de pendientes se conservan seleccionadas las recién emitidas para descargarlas. Las líneas ajenas de un lote permanecen en su borrador.
- `node scripts/test-consultations.mjs` comprueba el escenario original de cuatro visitas y dos borradores por separado, con Playwright, Edge y `pdftotext`.
- Ejemplos adicionales: buscar `DEMO` en Facturación muestra 18 ordinarias, 2 simplificadas de mostrador, 2 rectificativas que referencian su original, 2 recapitulativas de meses cerrados distintos y 6 borradores (3 ordinarios y 3 mensuales). En Consultas hay 30 visitas: cada recapitulativa abarca 3 y las simplificadas y rectificativas no crean visitas nuevas. No se repiten PDF en la descarga.
- `invoice_examples.mjs` incorpora los documentos una vez también a sesiones anteriores, sin reiniciar la numeración, fichas, caja ni visitas. Fechas relativas al primer acceso. `node scripts/test-invoice-examples.mjs` verifica cantidades, estados, filtros, asociaciones y conservación de modificaciones y eliminaciones. Los documentos son ficticios, no un motor de emisión fiscal.

## Seguimiento clínico e inasistencia · 21 dic 2026

- El veterinario inicia voluntariamente un proceso por problema desde Consulta / Visita. Medicación, tipo de visita, facturación, cobro y alta hospitalaria no deciden la apertura ni el alta. Una mascota puede tener procesos simultáneos. El motivo se propone desde el diagnóstico y es editable.
- Agenda → Seguimientos muestra casos de cualquier día. La fecha prevista no reserva hora. La situación se calcula por plazo y citas del mismo proceso y paciente. Cancelada e Inasistencia no satisfacen una revisión ni cierran el caso. Las tareas de contacto se solicitan explícitamente.
- Mascotas e Historial dan acceso a la evolución. Cada visita conserva su contenido y su facturación. El alta se confirma; el cierre sin alta exige un motivo y la reapertura queda registrada.
- Demostración local con reloj de ejemplo del 17 dic 2026, sin servidor ni autorizaciones clínicas reales. Prueba de estados: `node scripts/test-followups.mjs` con Playwright y el servidor local.

**Proyecto Google Stitch:** Gestión Clínica Veterinaria (`16590354596508879268`)  
**Fecha de cierre de Fase 1:** 18 de diciembre de 2026  
**Originales conservados intactos:** `stitch-originals/`

---

## 1. Decisiones funcionales y de diseño aprobadas (Rondas 1–4)

1. **Estrategia Stitch vs. Prototipo (1A / 20A):** Corregir en Google Stitch los ajustes visuales y estructurales prioritarios; construir en Fase 2 el prototipo web navegable con estado compartido, navegación contextual y lógica interactiva, manteniendo `stitch-originals/` intacto para re-sincronizaciones y comparaciones.
2. **Marca y clínica (19):**
   - Nombre del software: **`VetElRocho`** (sustituye a `VetCore`).
   - Nombre de clínica por defecto (encabezados de facturas, recetas, perfil): **`Clínica veterinaria El Rocho`** hasta implementar *Configuración de la clínica* en `Más funciones`.
   - Se descarta el archivo no seleccionado `screens/ficha-clinica/FichaClinica.html` en favor de `HistorialClinico.html`.
3. **Shell común y navegación global (3, 4B, 14, 15A, 17A):**
   - Menú lateral unificado con enlaces operativos en todas las pantallas, icono `calendar_month` para `Agenda`, y resaltado de la sección padre en vistas secundarias (`Agenda` en `Cita` y `Consulta / Visita`; `Mascotas` en `Historial Clínico`).
   - `Más funciones` despliega un popover con módulos futuros marcados como *Próximamente*: *Configuración de la clínica, Equipo y consultas, Proveedores y albaranes, Informes y caja*. Perfil de `Dra. Marta Gómez` informativo.
   - Barra superior con **dos botones primarios sólidos**:
     - `Nueva cita` → abre `Cita` siempre en **modo creación (formulario vacío)**.
     - `Nueva Consulta / Visita` → abre directamente `Consulta / Visita` con el cliente/paciente seleccionado en el buscador global.
   - Buscador global (`Ctrl K`) y panel de notificaciones unificados y operativos en todas las pantallas.
4. **Flujo clínico (`Agenda` → `Cita` → `Consulta / Visita` → `Historial Clínico`) (2A, 5, 12A, 13A, 14):**
   - Para citas ya programadas en la `Agenda`, **siempre se pasa por `Cita` → `Iniciar Consulta / Visita`** (sin botón directo de consulta en la fila de la Agenda).
   - Popup rápido de mascota en `Agenda` renombrado a *Vista rápida del paciente* con accesos directos a `Abrir cita` y `Ver historial clínico`.
   - En `Consulta / Visita`: pestañas 1, 2 y 3 realizan **guardado automático**; pestaña 4 (`Conceptos y cobro`) mantiene `Guardar borrador` y `Generar factura`; el cobro (`Cobrar ahora`) es independiente.
   - Modal unificado `Editar mascota` compartido por `Mascotas` e `Historial Clínico` (con selector vinculado a `Clientes` y guardado de todos los campos, incluidos Estado y Alertas); propietario clicable hacia `Clientes`; botón `Volver` dinámico en `Historial Clínico`.
   - Previsualización modal para `Ver adjunto / Ver informe` y vista previa imprimible para `Emitir receta`; botón contextual `+ Nueva cita` en `Citas programadas`.
5. **Flujo comercial, facturación y cobro (2A, 6, 7A, 16A):**
   - `Ventas` replica exactamente el funcionamiento de `Conceptos y cobro` de `Consulta / Visita`: `Guardar borrador`, `Generar factura` y `Cobrar ahora` (el cobro es independiente de generar borrador o factura).
   - El **Modal de Cobro y Deudas** es un único componente reutilizable desde `Consulta / Visita`, `Ventas` y `Facturación` (eliminando la divergencia de `CobroVisitaModal.html` como pantalla aislada desactualizada).
   - En `Facturación`: soporte multi-IVA por línea (`10%` y `21%`), edición permitida **solo en borradores**, facturas numeradas con `Imprimir / PDF` y `Anular / Rectificar`, botón `+ Nuevo borrador`, control real de cobros parciales/mixtos mediante el Modal de Cobro y Deudas.
   - **Pagador distinto al propietario (16):** Las facturas y el Modal de Cobro deben permitir que el **Cliente pagador** sea diferente del **Propietario de la mascota**.
6. **CRM `Clientes` (11A):** Activar `Editar cliente`, añadir `+ Añadir mascota` (con cliente preseleccionado) y mostrar saldo/deuda pendiente en el panel lateral con acceso directo a cobrar o ver facturas.
7. **Inventario `Medicamentos` y `Productos` (8A, 9A, 10A):**
   - **Regla de dominio veterinario:** La clínica no vende medicamentos libremente en mostrador; los aplica como servicio dentro de `Consulta / Visita`.
   - Todos los fármacos/antiparasitarios con registro veterinario CIMAVet (`Seresto`, `Advantix`, `Simparica Trio`, `Omeprazol`, etc.) se gestionan en `Medicamentos`, que incorpora `PVP`, `IVA (10%)` (y coste opcional) y estado `Agotado`.
   - `Productos` gestiona alimentación, higiene, accesorios y material clínico (eliminando la etiqueta ambigua *"catálogo de tienda"*).
   - En el prototipo, confirmar ventas en `Ventas` o añadir medicamentos/productos en `Consulta / Visita` descuenta stock automáticamente, manteniendo ajustes manuales `+/-`.
8. **Coherencia visual y terminológica (16A, 17A):**
   - Términos oficiales: **`Consulta / Visita`**, **`Historial clínico`** (`HC` solo botón compacto en tabla), `Cliente` / `Propietario`, `Mascota` / `Paciente`, `Profesional`, tipos de cita/visita unificados, mayúsculas tipo oración según `DESIGN.md`.
   - Tablas con `xl:grid` (≥1280 px), densidad compacta y paginación homogénea.
   - Dos anchos únicos de panel derecho: `340 px` (vistas clínicas/agenda) y `380 px` (listados maestro-detalle).
   - Paleta semántica de badges unificada: `Borrador` (gris pizarra); `Stock bajo` / `Pendiente` / `Próx. caducidad` (ámbar); `Agotado` / `Anulada` / `De riesgo` / `Cancelada` (rojo); `Vigente` / `Disponible` / `Pagada` / `Activo` (verde).
9. **Datos maestros compartidos (18A):**
   - **Kira** (Perro · Border Collie · Hembra est. · 5 años · `18,4 kg` · Chip `941000024819204` · Alerta `Precaución AINEs`) → propietario **Carlos Mendoza** (`612 340 891`, `cmendoza@correo.es`, `51903421M`), cita `17 dic 2026` `10:00` (`C-2026-1142`, cojera EPD), visita `131,30 €`.
   - **Protectora Huellas del Sur** (`CIF G84920134`, `916 420 815`) para lotes y deudas acumuladas (eliminando *Protectora Huellas Felices*).
   - Serie única de facturación: `F-2026-10XX`.
   - Equipo clínico único: `Dra. Marta Gómez`, `Dr. Alejandro Vidal`, `Dra. Elena Pastor` y `Laura Navarro (ATV)`.

---

## 2. Revisión 1 — Menú Agenda y derivados (18 dic 2026)

1. **`Nueva Consulta / Visita` en barra superior:** Si no hay ningún paciente seleccionado previamente en el buscador global (`Ctrl K`), no abre una consulta por defecto; muestra un modal de aviso indicando que es necesario seleccionar un paciente primero (con acceso directo al buscador). Inicialmente `Nueva cita` permitía elegir al paciente dentro del formulario. **Revisión del 22 de diciembre de 2026:** los dos botones de cabecera comparten el aviso y requieren elegir la mascota, que identifica también al cliente. Elegir solo al cliente ya no asigna su primera mascota. Editar la búsqueda invalida la selección. Se mantiene la creación sin selección previa desde la propia Agenda.
2. **Agenda Principal (acceso a `Cita`):** Se elimina el icono confuso de lápiz (`edit`) en la fila de la agenda. Hacer clic en cualquier zona libre de la fila navega directamente a la pantalla `Cita` correspondiente, manteniendo funcionales el clic en el nombre de la mascota (*Vista rápida del paciente*), el enlace del propietario, el selector de estado, el botón `HC` y el arrastre para reorganizar horarios.
3. **Pantalla `Cita`:** Se elimina el botón superior duplicado `Marcar llegada` (ya existe el control de estado `En espera` en la tarjeta `Control de cita`).
4. **Inicio de `Consulta / Visita` desde `Cita`:** Corregida la resolución del paciente/cita en `ConsultaVisita.html` para cargar o crear la consulta del paciente exacto de la cita activa (con su propietario, motivo, profesional y constantes), vinculando `appointmentId` y evitando caer por defecto en Kira.
5. **Unificación del botón de edición de mascota:** En toda la interfaz (`Mascotas` e `Historial Clínico`) el botón para editar los datos de la mascota usa el icono de huella (`pets`) y el texto único **`Mascota`**.

---

## 3. Revisión 2 — Citas, Consulta / Visita, Clientes y Modal de Cobro (18 dic 2026)

1. **Cambio automático del estado de cita al realizar la consulta:** Al abrir una `Consulta / Visita` vinculada a una cita, la cita pasa automáticamente a `En consulta`. Al **finalizar la consulta** (mediante el botón `Finalizar consulta`, al `Generar factura` o al confirmar el cobro en `Cobrar ahora`), el estado de la consulta y el de la cita vinculada en `Agenda` pasan automáticamente a **`Finalizada`**.
2. **Unificación del botón de edición de clientes:** Todos los botones y accesos de edición/ficha de cliente utilizan el icono de clientes del menú lateral (`group`) y el texto **`Cliente`** o **`Propietario`** según el contexto (`Clientes`, `Cita`, `Mascotas`, `Historial Clínico`, `Facturación`).
3. **Selector de paciente en `Consulta / Visita`:** Limitado exclusivamente a las **mascotas del cliente propietario actual** (evitando cargar listados inviables con miles de mascotas; en propietarios con una sola mascota queda informativo y en propietarios con varias permite cambiar al instante entre ellas).
4. **Pestaña `Pruebas y adjuntos` en `Consulta / Visita`:** El comportamiento de adjuntar un documento de muestra sin diálogo de archivo es intencionado como modo demo del prototipo; se renombra el botón a **`Adjuntar documento`** (término más general).
5. **Buscador de cliente pagador en el Modal de Cobro y Deudas:** Se sustituye el desplegable plano por un **buscador alfabético** filtrado estrictamente por **nombre, apellidos y documento identificativo (DNI/CIF)**, escalable a miles de clientes.
6. **Escalabilidad para protectoras con 100+ mascotas (`Protectora Huellas del Sur` = 105 mascotas):**
   - Generación determinista de 105 mascotas reales (perros y gatos con microchips `941000028101001`–`941000028101105`) asociadas a `Protectora Huellas del Sur`.
   - En `Clientes.html`: la tabla resume clientes con > 3 mascotas mediante badge compacto (`+103 más`) y el panel derecho muestra las tarjetas paginadas de **3 en 3** con **buscador por nombre y microchip** + filtro por especie, evitando cualquier desbordamiento vertical.
   - Selectores de mascota en `Cita`, `Consulta / Visita` y `Ventas` filtrados por cliente propietario y ordenados alfabéticamente.

---

## 4. Módulo previsto e implementado: Realizar tareas en lote (Batch multi-tarea) (18–19 dic 2026)

Especificación aprobada e incorporada al prototipo (`screens/operacion-lote/OperacionLote.html`) y a Google Stitch:

- **Puntos de entrada:**
  - Acceso global en el menú lateral **`Más opciones → Tareas en lote`**.
  - Acceso contextual **`Iniciar lote`** en `Cita` (cuando el cliente tiene varias mascotas o es protectora, marcando la cita como `Finalizada` al confirmar).
- **Flujo en 3 bloques (`minmax(0,1fr)` + panel derecho `340 px`):**
  1. **Datos comunes del lote:** buscador alfabético de cliente, fecha, profesional y nota clínica común.
  2. **Tareas del lote (soporte multi-tarea):** permite añadir y combinar múltiples tareas en un mismo lote (`Vacunación`, `Desparasitación`, `Implantación de microchip`, `Generación de pasaporte`, `Test rápido / Analítica`, `Servicio clínico general` y **`Venta / Producto`** desde el catálogo), con PVP editable inline, IVA (`10%`/`21%`) y campos específicos por tipo (medicamento CIMAVet + lote + próxima dosis, o producto de catálogo).
  3. **Selección de mascotas y datos dinámicos por tarea:** buscador/escáner con coincidencias en vivo + **`Añadir a la lista`**; selector múltiple paginado con **`Seleccionar todo`** + **`Añadir seleccionados`** y `+ Alta rápida de mascota`; lista con scroll vertical que despliega automáticamente los campos necesarios por mascota según las tareas añadidas (lote + **`Aplicar ↓`** por cada vacuna/desparasitación, Nº microchip con detección de duplicados y salto `Enter`, Nº pasaporte, resultado de test).
  4. **Resumen del lote multi-IVA, stock y borrador en curso:**
     - **Facturación:** genera **1 línea individual por cada tarea y mascota** (`T × N` líneas) con desglose **multi-IVA (`10%` y `21%`)**, soporte de cliente pagador diferente y `Cobrar ahora` independiente.
     - **Historial e inventario:** registra el conjunto de tareas en el `Historial Clínico` de cada mascota (visita `[Lote]`, vacunas individuales y actualización de peso/chip) y descuenta `N` unidades de stock de todos los medicamentos y productos incluidos.
     - **Interrupción por urgencias:** **`Guardar lote en curso`** (conserva todas las tareas y datos por mascota) ubicado en la parte inferior del `Resumen del lote` encima de `Confirmar y registrar`.

---

## 5. Revisión 3 — Facturación sin doble filtro y gestión de Presupuestos (19 dic 2026)

- **Eliminación del doble filtro en `Facturación`:** Se retiran las pestañas redundantes (`Todos` / `Borradores` / `Facturas numeradas`) que duplicaban el desplegable de estado.
- **Pestañas superiores de sección (`Facturación` | `Presupuestos`):**
  - **Pestaña `Facturación`:** filtro único unificado (*Todos los documentos*, *Solo borradores*, *Solo facturas numeradas*, *Pendiente*, *Parcial*, *Pagada*, *Anulada*), botón **`+ Nuevo borrador`**, y en el panel derecho de borradores las acciones **`Imprimir / PDF`** (con aviso de borrador sin numerar) y **`Eliminar borrador`** (con confirmación).
  - **Pestaña `Presupuestos`:** misma estructura tabular `xl:grid` + paginación + panel derecho `380 px` con serie propia **`P-2026-00XX`**, validez, estados (*Borrador*, *Enviado*, *Aceptado*, *Rechazado*, *Caducado*), botón **`+ Nuevo presupuesto`**, vista `Imprimir / PDF`, conversión en un clic **`Convertir a borrador de factura`** y acción **`Eliminar presupuesto`** (con confirmación) en el panel derecho.

---

## 6. Revisión 4 — Vista completa multi-línea de Nueva / Editar venta (19 dic 2026)

- **Sustitución del modal sencillo por vista completa en `Ventas.html`:** Al pulsar **`+ Nueva venta`** (o **`Abrir vista completa`** desde cualquier borrador de venta), la pantalla abre una vista completa de 2 columnas (`minmax(0,1fr)` + panel resumen derecho de `340 px`) con el mismo lenguaje visual y potencia que `Consulta / Visita → Conceptos y cobro`:
  - **Datos de cliente, pagador y mascota:** buscador alfabético de cliente (con opción `Cliente de paso`), buscador alfabético independiente de **cliente pagador** (con aviso visible cuando difiere del cliente), y selector de mascota filtrado al propietario.
  - **Alta y edición de múltiples líneas:** filtro por categoría (`Alimentación`, `Higiene`, `Accesorios`, `Suplementos`), selector de producto con stock disponible en vivo, cantidad, PVP editable e IVA (`10%` / `21%`); tabla `xl:grid` con ajuste rápido de cantidad `+`/`-`, aviso si la cantidad supera el stock disponible, eliminación por línea y campo de notas/observaciones.
  - **Resumen y acciones independientes:** desglose multi-IVA (`Base imponible`, `IVA 10%`, `IVA 21%`, `Total`), botones independientes **`Guardar borrador`**, **`Generar factura`**, **`Cobrar ahora`** (abre directamente el Modal de Cobro y Deudas sin apilar modales), **`Imprimir / PDF`** y **`Eliminar borrador`** (con confirmación), más enlace directo **`Ver en Facturación`**.
- **Simplificación de estados en `Ventas`:** Se elimina el estado intermedio redundante **`Enviada a facturación`** (y su pestaña). Dado que la sincronización con `Facturación` es automática e inmediata, las ventas solo tienen 2 estados: **`Borrador`** (editable y eliminable, aunque ya esté guardada como borrador en `Facturación`) y **`Facturada`** (factura numerada emitida), con pestañas `Todas` · `Borradores` · `Facturadas`.
- **Reestructuración del menú lateral definitivo (en todas las pantallas):**
  - **Bloque superior visible:** `Agenda`, `Clientes`, `Mascotas`, `Hospitalización` *(pendiente, sin resaltar)*, `Ventas`, `Facturación`, `Caja` *(pendiente, sin resaltar)*.
  - **Desplegable `Más opciones` (en este orden):**
    1. `Equipo` *(desplegable, todo pendiente: `Personal`, `Horario`, `Vacaciones`, `Ausencias`, `Festivos`)*
    2. `Servicios` *(pendiente)*
    3. **`Tareas en lote`** *(operativa)*
    4. **`Almacén`** *(desplegable: `Proveedores` [pendiente], **`Medicamentos`** [operativa], **`Productos`** [operativa], `Stock` [pendiente], `Gastos` [pendiente])*
    5. `Informes` *(pendiente)*
    6. `Configuración` *(desplegable, todo pendiente: `Clínica`, `Actividades`, `Salas`, `Usuarios`, `Avisos`, `Razas`)*
- **Botón global `Nueva tarea` en la cabecera (en todas las pantallas):** Situado a la izquierda de `Nueva cita` con el mismo formato visual. Abre una ventana modal (reutilizable también para **editar y eliminar** tareas) con **Empleado asignado**, **Tarea**, **Detalles**, **Prioridad** (`Baja` · `Normal` · `Urgente`), **Para cuándo** (calendario `date` + atajos `Hoy` / `Mañana` / `+7 días`) y **Cliente** *(opcional, buscador alfabético)*.
- **Agenda de tareas integrada en `AgendaPrincipal.html` (`Citas` | `Tareas`) y unificación con `Facturación` (`Facturación` | `Presupuestos`):**
  - En **`Agenda`**: fecha única en la parte superior encima de las pestañas **`Citas`** y **`Tareas`** (sin fechas duplicadas), texto informativo simplificado dentro de cada pestaña y calendario mensual compartido con indicadores diferenciados (`· Citas` y `· Tareas`).
  - En **`Facturación`**: mismo diseño y tipografía (`font-headline text-title-md`) en las pestañas superiores **`Facturación` | `Presupuestos`** sin títulos duplicados, con los buscadores, filtros y botón primario dentro de la pestaña activa.
  - En la pestaña **`Citas`**, tarjeta compacta **`Tareas pendientes`** debajo del calendario con las 3 más prioritarias/vencidas, botones explícitos **`Completar`** y **`Hoy`** (en vencidas) y enlace **`Ver todas →`**.
  - En la pestaña **`Tareas`**: botón explícito **`Completar`** en cada fila pendiente, bloque superior **`Vencidas`** con **`Pasar todas a hoy`** y reprogramación inline en un clic (`Hoy`, `Mañana`, `+7 días` o calendario `date`). Al completar una tarea, permanece visible en la lista destacada con **fondo gris** (`Completada`) y con la opción **Reprogramar bloqueada**; al pulsar sobre la fila se abre la modal **`Editar tarea`** para modificarla, **`Volver a activar`** o **`Eliminar`** definitivamente (sin botón de borrado en fila para evitar pulsaciones accidentales).
- **Cambio de propietario (transferencia) y campo `Notas` en `Editar mascota`:**
  - En el modal unificado **`Editar mascota`** (accesible desde cualquier botón `Mascota`), el propietario aparece protegido en solo lectura con el botón **`Cambiar propietario`** (`swap_horiz`) y un **buscador alfabético por nombre, apellidos y DNI/CIF** (directamente abierto al crear `Nueva mascota`).
  - Se añade un campo genérico **`Notas`** debajo de `Alertas clínicas y alergias` (visible también en la ficha de `Mascotas` e `Historial Clínico`).
  - Al seleccionar un propietario distinto, aparece un **aviso en rojo** en la barra inferior a la izquierda de `Cancelar` y **`Confirmar cambio`** (sin diálogo de confirmación adicional al guardar). Al guardar, las facturas y deudas anteriores permanecen en el cliente previo, las citas futuras pendientes de la mascota se actualizan al nuevo titular y se registra automáticamente una entrada de trazabilidad (*Transferencia de propietario*) en el `Historial Clínico`.
- **Clasificación regulatoria de medicamentos y pestaña `Recetas` en `Medicamentos.html`:**
  - Pestañas superiores unificadas con `Agenda` y `Facturación` (`font-headline text-title-md`): **`Medicamentos`** | **`Recetas`**.
  - En **`Medicamentos`**: el selector **`Clasificación`** distingue **`Ordinario`**, **`Antibiótico`**, **`Estupefaciente`**, **`Psicótropo`** y **`Otros controles especiales`**; los filtros de tabla corresponden a **`Todos` · `Ordinarios` · `Antibióticos` · `Estupefacientes` · `Psicótropos` · `Otros controles especiales`**.
  - En **`Recetas`**: listado paginado de todas las recetas emitidas (alimentado también automáticamente al emitir recetas desde `Consulta / Visita`) con una **única fila superior** de filtros simultáneos (buscador compacto por medicamento/mascota/cliente + selector de tipo de medicamento + rango de fechas `Desde`–`Hasta`) y botón **`Imprimir PDF`** previsto para el libro registro de recetas prescritas, más panel derecho de detalle e **`Imprimir / PDF`** individual.
- **Ampliación de la ficha de clientes en `Clientes.html` (modal organizado en 3 pestañas):**
  - **Tipos de cliente:** `Particular`, `Empresa`, `Núcleo zoológico` y `Refugio / Protectora` (con migración automática de `Protectora` → `Refugio / Protectora`, filtro en tabla, insignias en tabla/panel derecho y soporte en `Cita → Iniciar lote`).
  - **Pestaña 1 — `Datos y contacto`:** Nombre completo/Entidad, Tipo, **`DNI / NIF / NIE / CIF`** con validación española real (letra/dígito de control) y casilla **`Identificación extranjera (desactivar validación de DNI / NIF / NIE / CIF)`**, casillas **`Aplicar IRPF`** y **`Facturación recapitulativa mensual`** (activadas automáticamente al seleccionar cualquier tipo distinto de `Particular`, con desactivación manual libre), **Fecha de nacimiento**, **Sexo** (`Sin especificar`, `Hombre`, `Mujer`, `Otro`), **Teléfono**, **Otro teléfono** y **Correo electrónico**.
  - **Pestaña 2 — `Dirección y notas`:** **Dirección**, **Código postal**, **Localidad**, **Provincia**, **País** (con lista de sugerencias y valor por defecto `España`) y **Notas de recepción**.
  - **Pestaña 3 — `Seguro, origen y RGPD`:** **Aseguradora**, **Número de póliza**, desplegable **¿Cómo nos ha conocido?** (`Instagram`, `Facebook`, `TikTok`, `Google`, `Anuncio en internet`, `Recomendación de un cliente o amigo`, `Derivado de otro veterinario`, `Página web de la clínica`, `Clínica (cartel)`, `Otro`) y casillas **`Ha sido informado del tratamiento RGPD de sus datos`** y **`Acepta recibir recordatorios de cita`**.
  - El panel derecho de `Clientes.html` resume también el segundo teléfono, la dirección completa desglosada, los datos personales, la aseguradora/póliza, el origen de captación y las insignias de estado **RGPD** y **Recordatorios de cita**.
- **Nueva vista `Configuración → Razas` (`ConfiguracionRazas.html`, 12ª pantalla) y ampliación de la ficha unificada de mascotas:**
  - **`Configuración → Razas`** (activada bajo `Más opciones → Configuración`): catálogo editable de especies y razas precargado con 8 especies (`Perro`, `Gato`, `Conejo`, `Ave`, `Roedor`, `Hurón`, `Reptil`, `Exótico`) y más de 100 razas habituales en España (incluyendo marca orientativa **Anexo I PPP · RD 287/2002** en las 8 razas caninas oficiales). Permite añadir, renombrar y eliminar especies y razas en tiempo real.
  - **Ficha unificada de mascotas reorganizada en 3 pestañas (`common_v2.mjs`):**
    - **`Datos e identificación`**: `Nombre *`, `Fecha nacimiento / Edad`, desplegables **`Especie`** y **`Raza`** alimentados en vivo desde `Configuración → Especies y Razas` (con acceso directo `Configurar especies-razas`), `Sexo`, `Esterilizado/a`, **`Color de la capa`**, `Microchip / Anilla`, **`Número de pasaporte`** y `Propietario / Entidad *` protegido tras `Cambiar propietario`. Se eliminan **Peso** (variable, permanece en `Consulta / Visita`, lotes y `Últimas constantes` del historial) y **Estado clínico** de la ficha.
    - **`Clínica y manejo`**: **`Hábitat / Actividad`** (8 opciones de entorno y nivel de actividad, sustituyendo a estado clínico), **`Carácter en consulta`** (`-`, `Tranquilo`, `Nervioso`, `Miedoso`, `Reactivo`), **`Dieta actual`**, **`Patologías crónicas, medicación, alertas clínicas y alergias`** y **`Notas`**.
    - **`Clasificación y seguro`**: casillas normativas oficiales en España para especie canina — **`Perro potencialmente peligroso (PPP · RD 287/2002)`** (con aviso orientativo si la raza seleccionada está en el Anexo I) y **`Perro de actividad profesional, específica o asistencia (Ley 7/2023)`** *(Art. 3.3.e) y D.A. 1ª)* —, más **`Aseguradora`** y **`Número de póliza`** (con atajo opcional para copiar el seguro del propietario).
  - `Mascotas.html` y `HistorialClinico.html` reflejan los nuevos datos (insignias de carácter/PPP/actividad profesional, capa, pasaporte, hábitat, dieta, seguro y patologías/alertas), manteniendo el peso en las constantes clínicas y consultas; `OperacionLote.html` sincroniza también el pasaporte generado en la ficha de la mascota.
- **Nueva vista `Hospitalización` (`Hospitalizacion.html`, 13ª pantalla operativa):**
  - Activada directamente en el bloque superior del menú lateral (`Hospitalización`).
  - Pestañas superiores unificadas (`font-headline text-title-md`): **`Mapa de jaulas`** (ocupación visual con **`Mixta (Perros / Gatos)`** como zona principal por defecto, además de zonas opcionales `Solo Perros`, `Solo Gatos`, `UCI / Cuidados Intensivos`, `Aislamiento / Infecciosos` y `Exóticos`, con filtros por zona y estado) e **`Ingresos y altas`** (listado `xl:grid` de estancias activas e histórico de altas).
  - **Ajuste de jaulas físicas desde la propia vista (`Ajustar jaulas`):** modal dedicado con ajuste rápido de capacidad por zona (`−` / `+`, protegiendo las jaulas ocupadas), alta de jaulas/boxes personalizados (código, nombre, zona/uso, tamaño y equipamiento) e inventario editable en línea (renombrar, cambiar zona/uso, tamaño, estado de limpieza/mantenimiento o eliminar jaulas libres).
  - **Seguimiento clínico en el panel derecho (`380px`):** cambio de estado clínico y traslado de jaula, hoja de pautas/medicación administrables en un clic (`+ Añadir pauta`), registro de constantes y evolución (actualizando el peso variable de la mascota) y **`Registrar alta médica`** (pasa la jaula a limpieza, anota el alta en `Historial Clínico` y crea borrador en `Facturación`).
  - **Aviso automático en `Mascotas` e `Historial Clínico`:** mientras una mascota tenga un ingreso activo, muestra una etiqueta compacta **`Hosp.`** (con icono y tooltip de jaula/estado) junto al nombre en la tabla de `Mascotas`, una franja clicable en la tarjeta derecha (`Hospitalizado · J-04 (Observación)`) y la insignia en la cabecera de `Historial Clínico`, enlazando directamente a `Hospitalizacion.html?stayId=...` con su ingreso preseleccionado.
- **Baja de mascotas (`Fallecido` / `Perdido` + fecha) y nueva vista `Caja` (`Caja.html`, 14ª pantalla operativa):**
  - **Baja en la ficha de mascotas (`common_v2.mjs`):** en la Pestaña 3 (**`Clasificación, seguro y baja`**) se añade un bloque separado de **`Baja de la mascota`** con **`Motivo de baja`** (`—`, `Fallecido`, `Perdido`) y **`Fecha de baja`** (habilitada y obligatoria sin autorrelleno al marcar baja; puede ser aproximada en caso de desaparición). Se refleja con insignia y fecha en `Mascotas.html` (tabla, filtro y panel derecho) y en la cabecera de `HistorialClinico.html`.
  - **Nueva vista `Caja` (activada en el menú superior):** diseñada para máxima claridad en el uso diario, separando explícitamente **`Efectivo en el cajón`** (con fórmula visible `inicial + cobros − salidas`) de **`Tarjeta / Datáfono`**, **`Bizum / Transferencia`** y **`Total cobrado hoy`**. Incluye pestañas **`Caja de hoy`** y **`Histórico de cierres`**, registro rápido de **`Entrada / Salida efectivo`** (con atajos habituales), sincronización automática de cobros desde el Modal de Cobro, y un **asistente de recuento y cierre guiado en 3 pasos** en el panel derecho (`380px`): recuento real con ayuda opcional por billetes/monedas, comprobación de datáfono y **check informativo de verificación de Bizum / transferencia** (mostrado en el informe PDF y en las filas del histórico de cierres), cálculo automático del efectivo a retirar según el cambio dejado para mañana, **desplegable `Empleado que realiza el cierre`** (independiente del usuario con sesión abierta en el equipo), vista previa imprimible/PDF y reapertura de turno.
- **Nueva vista `Equipo → Personal` (`EquipoPersonal.html`, 15ª pantalla operativa) y conexión real en toda la interfaz:**
  - Activada bajo `Más opciones → Equipo → Personal` (el acordeón `Equipo` deja de aparecer difuminado).
  - Gestión completa de empleados (`state.staff`): **Nombre completo**, **Categoría** (`Veterinario`, `ATV / Auxiliar`, `Recepción / Administración`, `Peluquería`, `Dirección / Otro`), **Especialidad / Puesto**, **Nº Colegiado**, **Sala / Puesto habitual** (con opción por defecto `—` cuando no hay puesto fijo), **DNI/NIE**, **Teléfono**, **Correo**, **Fecha de incorporación** (sin campo de jornada/contrato, reservado para otra vista específica), casilla **`Disponible en agenda y actos clínicos`**, estado **`Activo` / `Baja`** (sin perder el histórico), **Notas internas** y acción **`Usar como sesión actual`** para cambiar la sesión activa en la cabecera.
  - **Propagación automática en todo el prototipo:** `Agenda` (filtro de citas solo personal con agenda clínica; `Mis tareas` vinculado al empleado de la sesión activa), `Cita`, `Consulta / Visita` (incluyendo el **Nº de colegiado real** al emitir recetas), `Tareas en lote`, `Hospitalización` (veterinarios activos por categoría `Veterinario`), `Nueva / Editar tarea`, `Caja` (selector de empleado del cierre) y cabecera superior (`syncHeaderActiveUser`). Si se renombra un empleado existente, el cambio se propaga a sus registros existentes.
- **Nueva vista `Servicios` (`Servicios.html`, 16ª pantalla operativa) clasificada por 8 tipos veterinarios:**
  - Activada bajo `Más opciones → Servicios`.
  - **Clasificación profesional editable (8 tipos iniciales de servicios veterinarios en España):** **`Consultas`** (`CON`), **`Medicina preventiva`** (`PRE`), **`Diagnóstico por imagen`** (`IMG`), **`Laboratorio y análisis`** (`LAB`), **`Cirugía y anestesia`** (`CIR`), **`Curas y procedimientos`** (`CUR`), **`Hospitalización`** (`HOS`) y **`Peluquería y bienestar`** (`PEL`), gestionables desde la propia vista igual que `Configuración · Especies y Razas`: botón primario **`+ Nuevo tipo`**, tarjeta derecha **`Tipos de servicio`** con prefijo y contador, renombrado/edición propagado automáticamente a los servicios existentes y eliminación protegida si tiene servicios asociados.
  - **Ficha económica y operativa por servicio:** Código, Nombre, Tipo, Duración orientativa, **PVP (IVA incl.)** con cálculo automático en vivo de **Base imponible** e **IVA** (`21 %` general clínica por normativa española de animales de compañía, `10 %` ganadería/reducido, `0 %` exento), **Tarifa convenio / protectora** opcional (con % de descuento), casillas **Acto exclusivo de veterinario**, **Requiere consentimiento informado firmado** y **Activo**, protocolo/qué incluye y acción **`Duplicar como variante`**.
  - **Integración viva:** alimenta los conceptos de tipo `Servicio` en **`Consulta / Visita`** (aplicando automáticamente la tarifa convenio si el propietario es `Refugio / Protectora`), el selector de catálogo al añadir **`Servicio clínico general`** en **`Tareas en lote`** y la tarifa diaria por defecto en **`Hospitalización`**.
- **Nueva vista `Almacén → Proveedores` (`Proveedores.html`, 17ª pantalla operativa) conectada con `Medicamentos`, `Productos` y preparada para `Gastos`:**
  - Activada bajo `Más opciones → Almacén → Proveedores`.
  - **Clasificación editable con múltiples etiquetas (6 tipos iniciales):** `Medicamentos / Distribuidor`, `Alimentación y tienda`, `Material clínico y fungibles`, `Laboratorio externo`, `Servicios y mensajería` y `Gastos generales y suministros` (8 proveedores semilla). Cada proveedor puede llevar **una o varias etiquetas** (ej. distribuidores que comercializan medicamentos y material clínico o alimentación), y los tipos se gestionan desde la propia vista igual que `Servicios` y `Razas` (**`+ Nuevo tipo`**, tarjeta derecha **`Tipos de proveedor`** con renombrado propagado y eliminación protegida si tiene proveedores asociados).
  - **Ficha en 3 pestañas (`Identificación y contacto`, `Dirección y notas`, `Compras y gastos`):** Nombre comercial, Razón social, **`CIF / NIF / NIE / VAT`** con validación española real y casilla `Identificación extranjera / VAT intracomunitario`, selector multi-etiqueta de categorías, persona de contacto, teléfonos, correos general y de pedidos/facturación, portal web, dirección desglosada, forma de pago habitual (`SEPA`, `Transferencia`, `Tarjeta`, `Efectivo`), vencimiento, IBAN, **retención IRPF** opcional (`15 %`, `19 %`, `7 %`), pedido mínimo y plazo de entrega (se elimina el campo de IVA habitual ya que un mismo proveedor puede facturar a distintos tipos de IVA).
  - **Panel derecho y conexión viva:** contadores en tiempo real de `Medicamentos`, `Productos` y `Alertas stock` por proveedor con referencias clicables; **`Medicamentos.html`** y **`Productos.html`** incorporan el selector **`Proveedor habitual`** (alimentado desde `state.suppliers`) y enlace directo a `Proveedores.html?supplierId=...`.
- **Nueva vista `Configuración → Clínica` (`ConfiguracionClinica.html`, 18ª pantalla operativa) y consolidación de `Actividades` y `Salas`:**
  - Activada bajo `Más opciones → Configuración → Clínica`; se eliminan las entradas independientes `Configuración → Actividades` y `Configuración → Salas` del menú lateral para simplificar la navegación, integrándolas como pestañas dedicadas dentro de `Clínica`.
  - **Pestaña 1 — `Datos fiscales y centro`:** carga de **logotipo** (archivo de imagen o logo de ejemplo SVG, mostrado automáticamente en la cabecera del modal `Vista previa / PDF` de facturas, presupuestos y recetas), nombre comercial, titular fiscal (`Marta Gómez Navarro`, NIF `45109283G` por defecto para pequeña clínica en régimen de autónomo), **CIF/NIF** (con validación española real), campos separados **`Nº Registro sanitario (Colegial o autonómico)`** y **`NIMA`**, teléfonos (principal y urgencias/WhatsApp), correos (recepción y facturación), sitio web y dirección fiscal desglosada, con **vista previa documental en vivo** en el panel derecho (`380px`).
  - **Pestaña 2 — `Actividades económicas`:** encabezada en primer lugar por **`Forma jurídica y titularidad fiscal`** (por defecto **`Autónomo / Persona física (IRPF)`**, con soporte también para `Sociedad mercantil / S.L. / S.L.P.` y `Comunidad de bienes / Sociedad civil`), que adapta automáticamente las opciones y valores fiscales por defecto (en Autónomo: `IRPF · Estimación directa simplificada`, `Veterinaria` en `IAE 013 / Sección 2ª` con retención IRPF `15 %` solo a empresas/entidades, `Tienda de mascotas` en **`Recargo de equivalencia`** por Art. 148 LIVA y sectores diferenciados activos; en S.L./S.L.P.: `IS`, sin retención IRPF y sin recargo de equivalencia). Incluye botón **`Restaurar valores por defecto`** y gestión activable/desactivable de las 3 actividades (**`Veterinaria`**, **`Tienda de mascotas`** y **`Peluquería de mascotas`**) con CNAE-2025, epígrafe/sección IAE, régimen de IVA, IVA habitual, tributación directa, retención IRPF *(solo empresas/entidades)* y alta censal.
  - **Pestaña 3 — `Facturación`:** concentra **`Sectores diferenciados de IVA (Art. 9.1º.c LIVA)`** (aviso orientativo automático, criterio de gastos comunes, prorrata provisional % y notas fiscales), **`Series de facturación`** con dos botones de opción para la organización (**`Utilizar serie única`** vs **`Utilizar series diferenciadas`** por actividad `FV-`, `FT-`, `FP-`), dos botones de opción para la periodicidad (**`Series anuales`** vs **`Series mensuales`**, que actualizan automáticamente los prefijos propuestos en todos los campos añadiendo o retirando los dos dígitos del mes, ej. `FV-2026-` ↔ `FV-2026-12-`), **`Serie de facturas rectificativas`** (`R-2026-`), **`Serie de facturas recapitulativas`** (`REC-2026-`) y **`Serie de presupuestos`** (`P-2026-`), más **`Datos bancarios y textos legales`** (IBAN y pie legal RGPD), acompañados en el panel derecho de la **vista previa documental** y el **`Resumen fiscal y actividades`** en vivo.
  - **Pestaña 4 — `Salas y zonas` (`state.rooms` y `state.roomTypes`):** gestión completa de espacios de la clínica (**10 zonas por defecto**: `Consulta 1`, `Consulta 2`, `Quirófano`, `Sala de Curas`, `Hospitalización`, `Recepción`, `Peluquería`, **`Consulta felinos`**, **`Rayos X e imagen`** y **`Fisioterapia`**) y gestión editable por el usuario de **`Tipos de espacio`** (**12 tipos iniciales**: `Consulta`, `Quirófano`, `Enfermería / Curas`, `Laboratorio`, `Rayos X`, `Ecografías`, `Fisioterapia / Rehabilitación`, `Hospitalización`, `Recepción`, `Administración`, `Peluquería / Bienestar` y `Otra zona`, con el mismo patrón que `Servicios`, `Proveedores` y `Razas`: botón **`+ Nuevo tipo`**, tarjeta derecha **`Tipos de espacio`** con renombrado propagado y eliminación protegida si tiene salas asociadas), control **`Disponible para reservar citas en Agenda`**, estado activo/inactivo, contadores de uso y conexión en vivo con **`Cita.html`** (solo zonas reservables) y **`Equipo → Personal`** (todas las zonas activas, manteniendo `—` por defecto).

---

## 7. Limitaciones del prototipo inicial y evolución futura

- **Limitaciones intencionadas en Fase 2:** Sin backend, base de datos persistente en servidor, autenticación/roles, validación fiscal real (VeriFactu/facturación electrónica), ni conexión real a CIMAVet o PRESVET.
- **Evolución futura:** Albaranes de compra, libro oficial de estupefacientes, informes y conexión efectiva de horarios y descansos con la disponibilidad de Agenda. Clínica, personal, salas, proveedores y caja ya tienen vistas de diseño.

---

## 8. Protocolo de mantenimiento con Google Stitch, GitHub y GitHub Pages

El protocolo operativo paso a paso (con comandos exactos) está centralizado en [`AGENTS.md`](../AGENTS.md). Tras cada cambio de diseño:
1. Editar los generadores en `scripts/builders/` y ejecutar `node scripts/build-all.mjs` (`0` errores).
2. Subir las pantallas modificadas a Google Stitch con `node scripts/push-stitch.mjs <ruta>` (o `--all` si cambió `common_v2.mjs`).
3. Re-sincronizar los originales intactos y validar coherencia mediante `node scripts/sync-stitch.mjs` (`0` conflictos).
4. Verificar visualmente en `http://localhost:4173` a `1440×900` (`0` errores de consola) y documentar la decisión aquí.
5. Hacer `git commit` y `git push origin main`, comprobando que `.github/workflows/pages.yml` completa en verde la publicación en `https://el-rocho.github.io/vet-elrocho-diseno/`.

## 9. Facturación por sectores y series por actividad

- Al activar sectores diferenciados, se fija el criterio general de deducción por sector y prorrata general para bienes y servicios comunes; se informa de la posible autorización administrativa de un régimen común para determinados sectores.
- Con series diferenciadas se configuran también prefijos de facturas rectificativas y recapitulativas por actividad, con periodicidad anual o mensual y conservación de las series generales para el modo de serie única. Son opciones de diseño del prototipo, sin emisión ni lógica fiscal real.
- En aquella revisión el README enumeraba las 18 pantallas operativas; actualmente son 22.

## 10. Usuarios y prefijos alfanuméricos

- `Configuración → Usuarios` muestra empleados existentes, permite configurar acceso simulado y asignar uno de cuatro niveles: administrador, veterinario, auxiliar veterinario o administrativo. El personal de baja no figura como autorizado. Los permisos concretos y el inicio de sesión real quedan pendientes.
- Los prefijos de las series de facturación y presupuestos admiten solo letras ASCII y números; los prefijos guardados se normalizan sin modificar documentos ya emitidos.

## 11. Administrador principal permanente

- Existe un administrador principal permanente, autorizado y con nivel Administrador, independiente de la tabla de empleados. No puede eliminarse, desactivarse ni cambiar de nivel, por lo que las bajas y eliminaciones de empleados no le afectan.
- La cuenta es una representación del prototipo; las credenciales y el inicio de sesión se definirán en la aplicación real. Los demás accesos siguen vinculados a empleados.

## 12. Nombre y seguridad simulada de usuarios

- El administrador principal tiene por defecto el nombre `administrador`, editable y persistente, manteniendo su carácter permanente.
- Los usuarios autorizados pueden configurar la contraseña (mínimo 12 caracteres y confirmación) y el doble factor desde una interfaz presentada como aplicación final. En el prototipo se acepta cualquier código de seis dígitos, se representan el QR y los códigos de recuperación sin crear claves reales y solo se guardan indicadores en `localStorage`, nunca contraseñas ni secretos; no existe autenticación real.

## 13. Equipo · Horario

- Horario semanal por empleado registrado: siete días, varios tramos, días libres, copia del lunes a martes–viernes y resumen de horas. Se validan horas completas, ordenadas y sin solapamientos; cada tramo comienza y termina el mismo día.
- Los cambios se guardan por identificador de empleado en `state.staffSchedules`. El horario de un empleado de baja se conserva en consulta. Esta configuración no modifica todavía la disponibilidad de citas ni gestiona excepciones, vacaciones o ausencias.

## 14. Copia de horarios y Equipo · Descanso

- Horario permite copiar el horario guardado de otro empleado al borrador del empleado seleccionado, con confirmación si se sustituyen tramos y guardado explícito posterior.
- Las entradas anteriores de Vacaciones, Ausencias y Festivos se reúnen en `Equipo → Descanso`, con tres pestañas. Vacaciones y ausencias se vinculan al empleado y a un intervalo de fechas; los festivos son fechas de la clínica. Los registros admiten consulta, alta, edición y eliminación y se conservan en `state.restEvents`.
- Los registros de descanso todavía no alteran automáticamente la disponibilidad en Agenda.

## 15. Importación de festivos por municipio

- `Equipo → Descanso → Festivos` permite buscar un municipio por nombre o código INE y seleccionar un año disponible en [festivos.io](https://festivos.io/api), fuente de datos CC BY 4.0 que agrega referencias al BOE y boletines autonómicos. Los datos se consultan desde el navegador y requieren conexión.
- Antes de importar se muestran los festivos, su ámbito, los enlaces disponibles al boletín y advertencias de cobertura. Los festivos limitados a núcleos concretos quedan sin seleccionar; las fechas ya registradas no se duplican. Los registros importados conservan su procedencia y quedan pendientes hasta que el usuario los marque como verificados.
- La cobertura y los años disponibles dependen del proveedor y no sustituyen la comprobación del calendario oficial correspondiente. Los festivos importados no modifican automáticamente la disponibilidad de Agenda.
- El buscador prioriza coincidencias exactas y parciales del nombre o código del municipio antes que las de provincia, evitando que el límite de resultados oculte localidades como Cuenca capital.
- En Ausencias el motivo se elige entre `Asuntos propios`, `Ausencia justificada`, `Formación`, `Baja médica` y `Otro`; al editar se conservan los motivos anteriores. La tabla de Festivos muestra las notas y permite alternar `Revisar` / `Verificado` y eliminar desde cada fila.

## 16. Equipo · Descanso — columna Notas, borrado en fila y edición por doble clic

- Las pestañas **Vacaciones** y **Ausencias** añaden en la tabla una columna **`Notas`** y un icono de **borrado** (`delete`, con confirmación) al extremo derecho de cada fila. El clic sencillo sobre la fila sigue seleccionándola y mantiene actualizada la tarjeta de detalle de la derecha.
- En las tres pestañas (**Vacaciones**, **Ausencias** y **Festivos**) un **doble clic sobre la fila** abre el modal de edición del registro correspondiente; el clic sencillo continúa seleccionando la fila.

## 17. Ajustes de detalle — Descanso y Personal

- **Equipo · Descanso:** los iconos de borrado de las filas de `Vacaciones` y `Ausencias` quedan alineados a la derecha de su columna.
- **Equipo · Personal:** en la tarjeta resumen derecha se eliminan el texto informativo inferior sobre actividad registrada y el botón **`Usar como sesión actual`**.

## 18. Equipo · Horario — resumen compacto y controles de copia en una fila

- Se elimina la tarjeta superior de resumen; las **horas semanales** y los **días con horario** se muestran junto a cada empleado en la lista **`Personal`** (formato `39 h · 6/7 días`, o `Sin horario` cuando no hay tramos).
- Los dos controles de copia quedan en una misma fila: primero **`Copiar horario de otro empleado`** (selector reducible) y a su derecha **`Copiar lunes a martes–viernes`**; se eliminan los textos informativos de ambos.
- Se elimina el texto informativo inferior **`Cada tramo debe empezar y terminar el mismo día.`**.
- Los botones de copia incorporan iconos (`content_copy` y `copy_all`), mayor separación entre ellos y un selector de empleado más ancho.

## 19. Almacén · Stock — vista de existencias

- Nueva pantalla **`Stock.html`** (22ª), bajo `Más opciones → Almacén → Stock`: vista única consolidada de medicamentos y productos centrada en las existencias.
- Tres estados de color (los ya usados en la app): **`Agotado`** (rojo, 0 ud.), **`Stock bajo`** (ámbar, ≤ mínimo) y **`Disponible`** (verde).
- Cuatro tarjetas-resumen clicables arriba (**`Agotados`**, **`Stock bajo`**, **`Disponibles`** y **`Todos`**) que filtran por estado; filtro de tipo **`Todos · Medicamentos · Productos`**, subfiltro por clasificación (medicamentos) o categoría (productos) junto al buscador, y buscador por nombre o ubicación.
- Lista paginada (12 por página, agotados primero, con indicador de página `X/Y` entre Anterior y Siguiente) con punto de color, nombre, tipo, ubicación, estado y cifra grande de stock con su mínimo.
- Panel derecho (380 px) con el detalle y **una sola acción**: ajustar existencias con `−` / `+` y guardar, más enlace a la ficha completa (Medicamentos/Productos). Los cambios se reflejan en esas pantallas.

## 20. Reorganización del menú lateral

- **`Más opciones`** reordenado: `Informes`, `Tareas en lote`, `Almacén`, `Equipo`, `Configuración`.
- **`Configuración`** reordenado y con separador entre dos grupos: **`Clínica`**, **`Servicios`** (reubicado desde `Más opciones`), **`Razas`** (gestión de la clínica) y, tras un separador, **`Usuarios`**, **`Avisos`** (pendiente) y **`Base de datos`** (nueva, pendiente) (funcionamiento técnico de la aplicación).

## 21. Equipo · Descanso — visualización en calendario

- Cada pestaña incluye un **mini-calendario de tres meses** (navegable) encima de la tabla: los días se colorean por empleado (vacaciones y ausencias, con leyenda) o se resaltan en ámbar (festivos).
- Botón **`Ver año completo`** que abre un modal con el **calendario anual** (12 meses en rejilla, navegación de año) con las mismas marcas.
- Cuando **varios empleados coinciden el mismo día**, la celda se muestra en **gris neutro**; el filtro de empleado también se aplica al calendario para aislar a una persona.
- Al filtrar por empleado se mantienen el **color asignado** a cada uno y la **leyenda completa** de todos los empleados (el color no cambia al filtrar).
- Los **sábados y domingos** llevan un fondo sutil y la **cabecera de días de la semana** se resalta con fondo para guiar la lectura.
- Botón **`Imprimir PDF`** (junto a `Ver año completo`) que abre la vista previa con el **listado filtrado** de la pestaña actual y permite imprimir/guardar como PDF.

## Configuración · Aplicación

- «Aplicación» (`settings_applications`) sustituye a «Base de datos» y se distingue de Clínica. Lista por tareas y detalle de 380 px, con copias seleccionadas de inicio.
- Mantenimiento: horario y copia manual, consulta de versiones separada de la instalación, copia previa verificada y confirmación. Diagnóstico antes de restaurar, con aviso de pérdida de cambios posteriores.
- Conexiones: renovación del certificado VERI*FACTU y prueba de acceso PRESVET. Puesta en marcha: guía que enlaza a Clínica y Usuarios e importación con revisión de duplicados.
- Importación: para la primera versión se prioriza la carpeta completa de Wakyma (59 JSON) sin conversión a CSV. Se conserva CSV como alternativa. El selector usa una carpeta de ejemplo y permite revisar antes de confirmar.
- Escenarios ficticios. `applicationDemo` guarda únicamente preferencias e indicadores; no se leen archivos, certificados ni credenciales, no se realizan envíos, copias, restauraciones, instalaciones ni importaciones reales.

## Usuarios · Doble factor

- El alta se abre en una ventana centrada con QR de 270 × 270 px, instrucciones y campo de seis dígitos. Cancelar o pulsar Escape descarta la entrada. La desactivación no muestra el QR.
- Mi seguridad corresponde al titular de `clinic.activeUser.staffId`, no a la fila seleccionada. El QR de prueba se genera localmente en cada apertura (qrcode-generator 2.0.4, MIT). Los códigos de recuperación se muestran una vez. No se guardan contraseñas, semillas ni códigos. La confirmación solo comprueba el formato, no valida códigos TOTP.
- Administración: listado con último acceso de ejemplo, estado y doble factor. Permisos orientativos por nivel, obligación de doble factor y restablecimientos con confirmación. Un restablecimiento marca la renovación pendiente; no envía correos ni invalida sesiones reales. La cuenta principal es permanente. Datos iniciales ficticios: Marta administradora, Alejandro veterinario. Las asignaciones existentes se conservan.
- El prototipo no autentica ni aplica permisos en otros módulos. En producción, el servidor deberá comprobar titularidad y permisos, exigir la renovación antes de entrar, revocar sesiones y factores anteriores y validar los códigos de un solo uso.

## Almacén → Gastos · 21/12/2026

Resumen de clínica por mes, trimestre y año. Gastos con IVA antes de retenciones; diferencia entre bases de emitidas sin borradores y recibidas. El concepto y proveedor acotan el listado, no los ingresos. El filtro de mes es independiente del trimestre fiscal; si solo se elige trimestre se usa el mes actual si pertenece a él o su último mes. Selección entre páginas o listado filtrado para imprimir y exportar. Edición por número o doble clic y eliminación con confirmación. Actividad habilitada en Clínica o gasto común a todas sin reparto. Los registros antiguos quedan sin asignar hasta editarlos. Un concepto IRPF por factura. En cada línea se conserva el último importe unitario editado (bruto sin IVA o PVP con IVA), recalculando el otro; el recargo va aparte y la retención se aplica una sola vez. Año y trimestre fiscales parten de la fecha y se pueden cambiar para facturas atrasadas. Rigen los resúmenes trimestral y anual y el dossier; el mes sigue la fecha de factura. Una sola cabecera fija identifica las columnas de todas las líneas. En la ficha del bien, la fecha de baja va junto a la casilla Baja y se habilita al marcarla. El Excel separa libro, líneas y bienes si existen, sin calcular amortizaciones. Catálogo de 15 conceptos IRPF definido por Javier, compartido por formulario y filtro. «Seleccionar concepto» no asigna una categoría. Los conceptos históricos sin equivalencia clara se conservan hasta su revisión. Sin determinar deducibilidad ni liquidar impuestos.

La ayuda de importes se muestra una sola vez bajo las líneas, con separadores « · » y sin avisos adicionales para gasto común ni tienda.

El ZIP siempre abarca el trimestre completo. ExcelJS, jsPDF y JSZip se cargan bajo demanda desde jsDelivr; documentos generados en el navegador. Cobros acumulados por fecha de factura, no movimientos por fecha de cobro. Datos ficticios, sin validez contable.

## Tipos de cita / visita — 21 de diciembre de 2026

Configuración → Clínica → Tipos de cita / visita (`?tab=tipos`). El mismo editor se abre con el engranaje de Cita y Consulta / Visita. Permite ordenar, editar, activar y escoger un único predeterminado. La pestaña sigue a Actividades económicas y cuenta todos los tipos, incluidos los inactivos. Tabla a ancho completo sin panel lateral: pulsar Activo/Desactivado cambia el estado; un botón de opción elige el único predeterminado entre los activos. Ambos cambios se guardan al instante y el predeterminado no se puede desactivar. Nuevo tipo y doble clic sobre el nombre (o Enter con foco) abren un diálogo con la denominación, Cancelar y Guardar. La cabecera de la tabla indica: «Puede eliminar o modificar el texto de cualquier elemento, pero los historiales conservarán el texto original guardado.» La papelera abre un diálogo de confirmación con el nombre del tipo, Cancelar y Eliminar. El borrado lógico mueve el tipo a `archivedAppointmentTypes` con su ID y fecha de baja, incluso si se utilizó. Solo se protegen el último tipo y el predeterminado. El filtro histórico incluye los eliminados vinculados a la mascota. Gestión restringida visualmente a administradores; no hay autorización de servidor.

Se migran los nombres locales a identificadores estables. Consulta general y Traumatología pasan a ser opciones distintas; la denominación conjunta se conserva inactiva si tiene registros. El historial filtra por identificador y muestra el nombre registrado. Lotes preventivos usan el tipo de vacunación si sigue activo; el resto usa el predeterminado. Prueba: `node scripts/test-visit-types.mjs`.

## 2026-12-21 — Paleta azul clínica

Azul profundo `#004F88` para acciones principales, azul medio `#1269A6` para contenedores y azul claro `#DBF0FF` para selección. Fondos, bordes y textos neutros pasan a tonos fríos de intensidad similar. Se conservan los colores de estado y la identificación de empleados. El tema compartido se versiona en la portada y en la cabecera de todas las pantallas.

## 2026-12-21 — Diferenciar Cita de Consulta / Visita

Cita conserva el tema azul e incorpora un calendario junto al título. Consulta / Visita se reconoce por el fonendoscopio, el fondo `#FCF7DF` y la cabecera `#F4E07F`. El amarillo identifica la vista, no el estado de la cita. Las tarjetas, acciones y navegación global conservan sus colores.

## 2026-12-21 — Identidad de la clínica en el menú lateral

La cabecera de 56 px muestra el logotipo y el nombre comercial guardados en Configuración → Clínica. El nombre aparece debajo de imágenes horizontales y a la derecha del resto. El menú plegado conserva solo la imagen. Si falta o no se carga, se usa el icono original. La opción «Ocultar el nombre comercial en el menú lateral» reserva toda la cabecera para el logotipo sin deformarlo. No afecta al nombre en documentos. Se puede subir o sustituir la imagen propia, sin controles de ejemplo ni recomendaciones de tamaño.

## 2026-12-22 — Registro de actividad

Configuración → Aplicación → Mantenimiento → Gestión de registros (logs). Consulta de solo lectura con filtros, paginación y detalle del cambio antes y después. `?tab=logs` abre el visor. Los eventos son ficticios e independientes del uso del prototipo. Quedan para el desarrollo real la captura de eventos, los permisos, la integridad, la conservación y la validación de requisitos administrativos.

## 2026-12-22 — Inicio explícito de consultas

`Nueva consulta` en Ctrl K abre la revisión del paciente, no crea una visita. Se pueden retomar consultas abiertas o ver citas pendientes desde hoy según el calendario de Agenda. Solo `Iniciar consulta` registra la visita y, si procede, cambia el estado de la cita elegida. Una consulta independiente no hereda vínculos por coincidencia. Las visitas directas usan la hora del navegador en el día del prototipo. La recarga abre el identificador confirmado. Se controla doble clic y se exige revisar si otra pestaña cambió el almacenamiento. No se eliminan duplicados históricos. Para concurrencia entre equipos se necesitará control transaccional en servidor.

## 2026-12-22 — Acciones por paciente y corrección de altas por error

La cabecera mantiene Nueva tarea y Ctrl K. Cada mascota ofrece `Historial`, `+ Nueva cita` y `+ Nueva Consulta / Visita`. La revisión anterior solo aparece si hay consultas abiertas u otras citas pendientes del paciente. Sin coincidencias se inicia directamente y se navega al identificador guardado. Las seis constantes empiezan vacías, incluido el peso.

Eliminar consulta y Eliminar cita piden confirmación. Solo se permite eliminar consultas abiertas sin actividad clínica ni facturación; se recupera el estado previo de la cita si es seguro. Se protegen las citas en curso, finalizadas, vinculadas a visitas o referenciadas en eventos de seguimiento. Los identificadores ya no dependen del número de registros.

## 2026-12-22 — Cabecera, Agenda y señales clínicas

Ctrl K conserva su ancho a la izquierda con el margen de página. Nueva tarea queda junto a la campana. Agenda: Citas, Seguimientos, Tareas. En Control de cita las siete opciones mantienen los colores de Agenda, con borde negro y seminegrita solo en la elegida. En Cita y Consulta / Visita, la tarjeta de seguimiento tiene fondo rosa pálido `#FFF0F5` si el paciente tiene algún seguimiento activo, aunque no esté vinculado. Sin seguimientos activos vuelve al blanco.

## 2026-12-22 — Seguimientos en Historial clínico → Visitas

Se muestran todos los seguimientos activos del paciente. Los cerrados se consultan mediante «Ver seguimientos anteriores (N)» en una ventana con desplazamiento propio, del cierre más reciente al más antiguo, con evolución y reapertura. Si solo hay cerrados queda la cabecera con el acceso; sin casos no se muestra el bloque.

## 2026-12-22 — Módulo Peluquería y visibilidad del menú por actividades económicas

Se añade la pantalla `Peluquería` (`screens/peluqueria/Peluqueria.html`) entre `Consultas` y `Ventas` en el menú lateral, con el mismo patrón de listado a ancho completo y editor multi-línea de `Ventas`, orientado a los servicios de peluquería y bienestar (`state.groomings`). El catálogo de `Configuración → Servicios` incorpora 10 servicios de `Peluquería y bienestar` (`PEL-01` a `PEL-10`) con duración, PVP, tarifa protectora e IVA, que alimentan el editor de Peluquería y se integran con borradores, cobros y facturación (`economic_drafts.mjs`).

Los accesos del menú lateral `Peluquería` (`grooming`) y `Ventas` (`shop`) se muestran únicamente cuando la actividad económica correspondiente está activada en `Configuración → Clínica → Actividades económicas`, actualizándose en vivo al guardar la configuración.

## 2026-12-22 — Personal peluquero, gastos comunes configurables y accesos a ficha en citas y consultas

- **Equipo por defecto:** se incorpora la empleada de ejemplo `Paula Serrano` (`pel1`, categoría `Peluquería`, sala `Peluquería`, agenda activa) en `CANONICAL_SEED.staff` con migración automática para estados previos.
- **Opciones de gastos comunes:** `Configuración → Clínica → Facturación` incluye la sección *Opciones de gastos comunes* (`state.clinic.commonExpenseGroups`), donde se pueden crear o eliminar combinaciones de 2 o más actividades económicas (inicialmente *Gasto común (todas las actividades)*). Las combinaciones cuyas actividades están activas aparecen automáticamente en el desplegable de actividad económica al crear o editar facturas en `Almacén → Gastos`.
- **Accesos directos a cliente y mascota:** todos los formularios y vistas rápidas de citas y consultas (`Cita.html`, `ConsultaVisita.html` y el modal *Vista rápida del paciente* en `AgendaPrincipal.html`) ofrecen enlaces directos a la ficha del cliente y a la ficha de la mascota.

## 2026-12-22 — Bloqueos de Agenda por Horario y Descanso del equipo

- **Horarios y descansos por defecto:** se precargan horarios semanales en `CANONICAL_SEED.staffSchedules` para los 7 empleados del equipo (cubriendo todas las citas de ejemplo) y eventos iniciales en `CANONICAL_SEED.restEvents` (festivo 25 dic, formación 18 dic, vacaciones), con migraciones idempotentes para estados existentes.
- **Motor compartido de disponibilidad (`checkStaffAvailability`):** comprueba festivos globales, vacaciones/ausencias del empleado, días libres semanales y ajuste completo de la cita (`inicio` a `inicio + duración`) dentro de los tramos de trabajo del empleado.
- **Agenda y Cita:** el calendario mensual y la vista diaria de `AgendaPrincipal.html` muestran indicadores y banners de bloqueo (festivos, ausencias/vacaciones, días libres y horario laboral del profesional filtrado), y protegen el intercambio por arrastre. En `Cita.html` se indica el estado en el selector de profesionales y en un panel de disponibilidad en vivo, bloqueando el guardado si la fecha u hora incumple el horario o coincide con un día de descanso.

## 2026-12-23 — Descuentos por línea sobre importe bruto (directo e inverso)

- **Cálculo normativo compartido (`common_v2.mjs`):** `calcLinePricing()` y `calcInvoiceBreakdown()` aplican el descuento siempre sobre el importe bruto antes de impuestos (`discountPct` en `[0, 100]` con precisión de hasta 4 decimales para cuadrar al céntimo en modo inverso). El motivo (`discountReason`) es opcional y de uso estrictamente interno (no se imprime en el PDF del cliente).
- **Modal reutilizable (`openLineDiscountModal`):** diálogo nativo `<dialog closedby="any">` accesible desde el icono `%↓` junto a la papelera en cada línea editable de `Consulta / Visita` (Veterinaria y bloques sincronizados de Tienda/Peluquería), `Ventas`, `Peluquería`, `Facturación` (borradores independientes) y `Presupuestos`. Permite alternar entre **% Directo (sobre bruto)** con accesos rápidos (`Gratis`, `−50%`, `−25%`, `−15%`, `−10%`) y **€ Inverso (importe final de línea)** mostrando unitario resultante cuando `Ud. > 1`, tarjeta resumen con desglose bruto/descuento/base/IVA, motivo interno y protección frente a importes ya cobrados (`paidAmount`).
- **Coherencia documental:** las líneas con descuento no se fusionan al añadir nuevas unidades del mismo artículo, se conservan al sincronizar borradores, convertir presupuestos o agrupar recapitulativas, y se preservan en abonos de facturas rectificativas. El PDF (`consultation_pdf.mjs`) pasa a mostrar `Concepto | Ud. | Bruto | Dto. | IVA | Importe` con resumen de importe bruto y descuentos aplicados; Excel (`billing_export.mjs`) añade la columna `Descuentos (base)`. Prueba: `node scripts/test-discounts.mjs`.

## 2026-12-24 — Bienes de inversión: revisión y alta manual de amortizaciones + subvista de Regularizaciones de IVA

- **Conmutador interno de 3 subvistas en `Almacén → Gastos → Bienes de inversión`:** `Inventario de bienes` | `Amortizaciones registradas` | `Regularizaciones de IVA` (diseño preparado para una próxima revisión con botones de acción contextuales y listado de bienes en vigilancia de prorrata).
- **Revisión dual de amortizaciones:**
  - **Por bien:** cada fila de `Inventario de bienes` abre el modal **`Cuadro de amortizaciones`** (resumen económico, histórico cronológico de asientos, edición/borrado y alta manual preseleccionada).
  - **Global por periodo:** la subvista **`Amortizaciones registradas`** permite filtrar por año fiscal, trimestre, bien de inversión y origen (`Automática`, `Ajustada`, `Manual`), ver el total amortizado y editar o eliminar cualquier asiento.
  - **Desde el generador trimestral y `Facturas de gasto`:** las amortizaciones ya registradas en un trimestre ofrecen el botón **`Revisar / Ajustar`**; al abrir una amortización desde `Facturas de gasto` se lanza el modal dedicado de amortización (no el formulario de factura de compra).
- **Alta manual y edición dedicada (`#amortFormDialog`):** todas las amortizaciones quedan vinculadas a un bien existente mediante identificador estable `asset.id` (migrado desde `amortAssetKey`), con atajos de importe (`Cuota trimestral`, `Cuota anual`, `Resto pendiente` y `Restaurar calculada`), motivo opcional, bloqueo sobre el 100 % del valor de adquisición y avisos no bloqueantes por duplicidad trimestral, exceso sobre cuota estándar o fechas fuera de alta/baja. Prueba: `node scripts/test-expenses.mjs`.
- **Regularizaciones de IVA en bienes de inversión (`state.ivaRegularizations`, Arts. 107, 108 y 110 LIVA):**
  - Registro propio vinculado por `asset.id` (sin mezclar en `Facturas de gasto`), conectado automáticamente a la tarjeta **`Modelo 303 · IVA`** en 4.º trimestre y ejercicio completo (**`Regularización bienes inversión (Cas. 43)`**) y al **`Libro de Bienes de Inversión`** (columnas de prorrata de adquisición y ajuste IVA acumulado en CSV/PDF, más anexo de regularizaciones practicadas en PDF).
  - Asistente **`Calcular regularización anual`** (`#ivaRegDialog`) con regla de los 10 puntos (Art. 107, reparto entre $N = \text{años reg.} + 1$), soporte de transmisiones/bajas anticipadas (Art. 110, entrega exenta 0 % o sujeta 100 % por los años restantes), edición previa al guardado y botón `Revisar / Ajustar` cuando ya existe regularización en el ejercicio.
  - Modal dedicado **`Nueva regularización manual / Revisar y ajustar`** (`#ivaRegFormDialog`) con avisos orientativos (umbral 3.005,06 € del Art. 108, diferencia ≤ 10 puntos, año de adquisición o duplicidad) y validación frente al IVA soportado del bien; modal del bien ampliado a dos pestañas (`Amortizaciones` | `Regularizaciones IVA`) abrible también al pulsar la etiqueta de la columna `Regularización IVA` en `Inventario de bienes`. Campo editable `% Prorrata adq.` añadido a la ficha del bien. Prueba: `node scripts/test-expenses.mjs`.

## 2026-12-24 — Fechas actuales por defecto, profesional en Peluquería/Ventas, profesional vacío por defecto y descuento global

- **Fechas reales del día actual (`common_v2.mjs`):** se centralizan `getTodayIso()`, `getTodayEsShort()`, `addDaysToIso()` y `rebaseSeedDates()` para eliminar fechas fijas (`2026-12-17` / `17 dic 2026`) en todos los formularios de alta (`AgendaPrincipal`, `Cita`, `ConsultaVisita`, `HistorialClinico`, `OperacionLote`, `Nueva tarea` con botones rápidos dinámicos `Hoy`/`Mañana`/`+7 días`, `Hospitalización`, `Caja`, `Cobro y Deudas`, `Equipo → Personal` y `Equipo → Descanso`) y desplazar dinámicamente las fechas de la semilla de demo respecto al día actual (manteniendo festivos de calendario como Navidad en su día fijo).
- **Profesional en `Peluquería` y `Ventas`:** ambos editores incorporan el campo **`Profesional que atiende`** en el Bloque 1 (`#ge-staff-select` priorizando peluqueros y `#se-staff-select` con equipo activo), visible también en el resumen lateral derecho y en el listado/búsqueda. Los registros de `Ventas` y `Peluquería` creados automáticamente desde `Consulta / Visita` (Series diferenciadas) dejan el profesional vacío.
- **Profesional vacío por defecto y validación explícita:** al crear nuevos registros en `Consulta / Visita` (sin cita), `Consultas en Lote`, `Nueva tarea`, `Nueva cita`, `Peluquería`, `Ventas`, `Hospitalización` (nuevo ingreso) y `Caja` (cierre de caja), el selector de profesional arranca vacío (`— Seleccionar profesional —`) sin heredar el usuario de sesión. En formularios de guardado (`Nueva tarea`, `Cita`, `Hospitalización`, `Cierre de caja`) se exige al guardar/cerrar; en flujos con autoguardado (`Consulta / Visita`, `Consultas en Lote`, `Peluquería`, `Ventas`) se permite trabajar en borrador y se exige elegir profesional al finalizar consulta, registrar lote o emitir factura.
- **Descuento global sobre todos los conceptos (`openGlobalDiscountModal` + `renderGlobalDiscountBtnHtml`):** botón compacto contextual `%↓ Descuento global` (y `%↓ Dto. bloque` por actividad en `Consulta / Visita` con Series diferenciadas, más botón global cuando hay más de un bloque editable) integrado en `Consulta / Visita`, `Ventas`, `Peluquería`, `Consultas en Lote`, `Facturación` (borradores independientes en edición) y `Presupuestos`. Soporta **% Directo (sobre bruto)** y **€ Inverso (importe final conjunto)** con motivo interno opcional, protección frente a importes ya cobrados (`paidAmount`), sobrescritura directa de descuentos individuales previos y botón **`Quitar descuentos`**. También se corrige `novalidate` + sincronización de inputs ocultos en ambos modales de descuento. Pruebas actualizadas y verificadas: `test-discounts.mjs`, `test-consultation-activities.mjs`, `test-grooming.mjs`, `test-sales.mjs`, `test-batch.mjs`, `test-billing.mjs`, `test-visit-start.mjs`, `test-followups.mjs`, `test-agenda-blocks.mjs`, `test-auto-drafts.mjs`, `test-consultations.mjs`.

## 2026-12-24 — Claridad en cabeceras de referencia interna (`Facturación`, `Peluquería`, `Ventas`)

Para distinguir visualmente los códigos internos de los registros operativos (`V-2026-...`, `PEL-2026-...`) de la numeración fiscal de las facturas emitidas, se renombran las cabeceras de columna a **`Ref. Actividad y origen`** en `Facturación`, **`Ref. Servicio y conceptos`** en `Peluquería` y **`Ref. Venta y productos`** en `Ventas`.

## 2026-12-24 — Separación del borrador heredado `draft-1` y trazabilidad de origen en `Facturación`

- **Semilla y migración (`common_v2.mjs`, `economic_drafts.mjs`):** se elimina el borrador compartido heredado `draft-1` y se separan sus tres consultas de `Protectora Huellas del Sur` (`V-2026-0409`, `V-2026-0410`, `V-2026-0411`) en tres borradores individuales (`draft-visit-V-2026-...`), alineando `L-2026-0001` en `batchHistory` y desvinculando la venta de material `V-2026-087`. Se añade la migración idempotente `_splitLegacyDraft1V1` para dividir automáticamente `draft-1` en estados ya guardados en `localStorage`.
- **Trazabilidad en `Facturación` y `Consultas`:** el panel lateral de `Facturación` añade enlaces directos por línea de concepto a la `Consulta / Visita`, `Venta` o `Peluquería` de origen en documentos agrupados (lotes y recapitulativas). Como respaldo, si existiera algún borrador compartido sin `batchId`, su enlace busca primero un registro en `batchHistory` (`Consultas en Lote`) o abre `Consultas` filtrado por `?draftId=<id>`.
