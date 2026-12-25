# AGENTS.md — Guía rápida de continuidad (VetElRocho · Prototipo)

> **Propósito:** Punto de entrada compacto para retomar el diseño del prototipo en nuevas conversaciones con mínimo consumo de contexto. Al empezar una nueva sesión, basta con leer este archivo (y consultar `docs/decisiones-diseno.md` solo si se necesita el histórico detallado).

## 1. Datos del proyecto

- **Software / Clínica:** `VetElRocho` · `Clínica veterinaria El Rocho` (licencia **GNU AGPL-3.0**).
- **Alcance:** Prototipo web estático navegable con datos ficticios compartidos en `localStorage` (`vetelrocho_state_v2`). **Sin** backend, BD, autenticación ni lógica fiscal real (la app real irá en otro repositorio).
- **Google Stitch:** Proyecto *Gestión Clínica Veterinaria*, ID `16590354596508879268` (31 pantallas activas).
- **GitHub:** `https://github.com/el-rocho/vet-elrocho-diseno` (rama `main`, público).
- **GitHub Pages (demo pública):** `https://el-rocho.github.io/vet-elrocho-diseno/` (desplegada automáticamente por `.github/workflows/pages.yml` desde `prototype/`).
- **Servidor local:** `node prototype/server.mjs` → `http://localhost:4173/`.

## 2. Mapa de archivos (dónde editar)

**Regla de oro:** No edites manualmente los HTML de `prototype/screens/` ni toques `stitch-originals/v1-inicial/`. Edita siempre los generadores en `scripts/builders/` y regenera.

| Archivo | Qué contiene |
|---|---|
| `scripts/builders/invoice_examples.mjs` | `addInvoiceExamples`: ejemplos de facturación y visitas `DEMO` en el runtime común. Una carga por navegador (`_billingExamplesV1`), sin restablecer datos ni reponer borradores eliminados. Probar con `node scripts/test-invoice-examples.mjs`. |
| `scripts/builders/common_v2.mjs` | Datos semilla compartidos (`CANONICAL_SEED`), migraciones de `localStorage`, cabecera global (buscador a la izquierda con `Historial`, `+ Nueva cita` y `+ Nueva Consulta / Visita` por mascota, `Nueva tarea`, campana), menú lateral y modales reutilizables (`Cobro y Deudas`, `Editar mascota`, `Vista previa / PDF`, `Nueva / Editar tarea`). |
| `scripts/builders/followup_runtime.mjs` | Seguimientos por paciente y problema, situación, evolución, gestión y tareas. Probar `node scripts/test-followups.mjs` con Playwright. No deducir apertura ni alta de medicación, facturación o estado de cita. |
| `scripts/builders/visit_start.mjs` | Inicio directo salvo consultas abiertas u otras citas pendientes del paciente. Probar `node scripts/test-visit-start.mjs` con Playwright. |
| `scripts/builders/clinical_removal.mjs` | Eliminación confirmada de altas erróneas y recuperación de la cita. Probar `node scripts/test-clinical-removal.mjs`. |
| `scripts/builders/build_clinical_screens.mjs` | `AgendaPrincipal.html` (`Citas` \| `Seguimientos` \| `Tareas`), `Cita.html`, `ConsultaVisita.html`, `HistorialClinico.html`. |
| `scripts/builders/build_crm_commerce_screens.mjs`, `rx_book_export.mjs` y `med_books_export.mjs` | `Clientes.html`, `Mascotas.html`, `Ventas.html`, `Medicamentos.html` (`Medicamentos` \| `Recetas` con `Libro de Recetas`, `Registro de Medicamentos Controlados` y `Transacciones RD 666/2023` PDF/CSV), `Productos.html`. |
| `scripts/builders/build_billing_screen.mjs`, `billing_export.mjs` y `income_book_export.mjs` | `Facturacion.html` (`Facturación` \| `Presupuestos`): listado a ancho completo por actividad económica (`Veterinaria`, `Tienda`, `Peluquería`), series dinámicas conectadas a `Configuración → Clínica`, panel lateral deslizante de detalle, PDF/ZIP, CSV, emisión rectificativa, asistente recapitulativa mensual, **`Libro de Ingresos`** (PDF/CSV según configuración de facturación) y `Presupuestos` con catálogo. Probar con `node scripts/test-billing.mjs`. |
| `scripts/builders/build_batch_screen.mjs` y `batch_export.mjs` | `OperacionLote.html` (`Consultas en Lote`: pestañas `Nuevo lote` \| `Historial de lotes`; solo actuaciones veterinarias, protocolos rápidos, tarifa protectora automática, descuentos por línea, 1 consulta por mascota con constantes honestas y opción «En consulta», borradores individuales o borrador conjunto emitable en `Facturación`, y parte descargable PDF/CSV). Probar con `node scripts/test-batch.mjs`. |
| `scripts/builders/build_config_breeds_screen.mjs` | `ConfiguracionRazas.html` (`Configuración → Razas`, catálogo editable de especies y razas que alimenta los desplegables de mascotas). |
| `scripts/builders/build_hospital_screen.mjs` | `Hospitalizacion.html` (`Hospitalización`: mapa de jaulas, ajuste físico de jaulas por clínica, ingresos, pautas, constantes y altas). |
| `scripts/builders/build_consultations_screen.mjs`, `consultations_view.mjs`, `consultation_billing.mjs`, `consultation_pdf.mjs`, `billing_list.mjs`, `sales_view.mjs`, `grooming_view.mjs`, `build_grooming_screen.mjs` | `Consultas.html`, `Peluqueria.html` y `Ventas.html`: listado reutilizable a ancho completo, filtros por fechas, mascota/cliente, texto libre, cobro/facturación, lote y PDF/ZIP; ventas y peluquería protegen los vínculos ambiguos. Probar `scripts/test-consultations.mjs`, `scripts/test-sales.mjs` y `scripts/test-grooming.mjs` (Playwright, Edge y `pdftotext`). |
| `scripts/builders/build_cash_screen.mjs` | `Caja.html` (`Caja`: efectivo en cajón vs otros medios, entradas/salidas manuales, recuento por billetes, verificación datáfono/Bizum-transf., cierre guiado con selector de empleado e histórico; protección ante olvidos de cierre/apertura y urgencias tras las 00:00 con separación selectiva de jornadas, apertura rápida en cobro, cola `state.pendingCashMovements`, alertas en campana/menú lateral y regla `bell-cash-pending`). Probar con `node scripts/test-cash.mjs`. |
| `scripts/builders/build_staff_screen.mjs` | `EquipoPersonal.html` (`Equipo → Personal`: alta/edición/baja de empleados, colegiado, agenda clínica y sesión activa sincronizados con todos los selectores). |
| `scripts/builders/build_schedule_screen.mjs` | `EquipoHorario.html` (`Equipo → Horario`: horario semanal por empleado con tramos, días libres y resumen de horas). |
| `scripts/builders/build_rest_screen.mjs` | `EquipoDescanso.html` (`Equipo → Descanso`: vacaciones, ausencias y festivos; importación municipal revisable desde festivos.io). |
| `scripts/builders/build_services_screen.mjs` | `Servicios.html` (`Servicios`: catálogo de actos clínicos en tipos editables, PVP/IVA/base imponible y conexión con Consulta, Peluquería, Lotes, Hospitalización y Tarifas). |
| `scripts/builders/build_tariffs_screen.mjs` | `Tarifas.html` (`Configuración → Tarifas`: `Tarifa general (PVP)` bloqueada por defecto + tarifas especiales con `%`, `-€` o precio fijo por área/concepto, `Notas`, `Activada` y eliminación con aviso explícito de clientes afectados; conectada a `Clientes` y a todos los flujos de precio y PDF). Probar con `node scripts/test-tariffs.mjs`. |
| `scripts/builders/build_suppliers_screen.mjs` | `Proveedores.html` (`Almacén → Proveedores`: directorio en tipos editables multi-etiqueta, ficha en 3 pestañas con CIF/VAT y condiciones de compras/gastos, conectado con Medicamentos y Productos). |
| `scripts/builders/build_config_clinic_screen.mjs` | `ConfiguracionClinica.html` (`Configuración → Clínica`: 5 pestañas — `Datos fiscales y centro`, `Actividades económicas`, `Tipos de cita / visita`, `Facturación` con sectores diferenciados/series/textos legales y vista previa documental, y `Salas y zonas` con tipos de espacio editables sincronizada con Citas y Personal). |
| `scripts/builders/visit_types.mjs` | Catálogo y editor compartidos por Clínica, Cita, Consulta / Visita, Historial y Lotes. Probar con `node scripts/test-visit-types.mjs`. |
| `scripts/builders/auth_runtime.mjs`, `build_login_screen.mjs` y `build_config_users_screen.mjs` | `IniciarSesion.html` (pantalla de acceso obligatorio con puesto compartido, 2FA, renovación obligatoria y bloqueo `Ctrl+Shift+L`) y `ConfiguracionUsuarios.html` (`Configuración → Usuarios`: pestañas `Usuarios` \| `Niveles y permisos` con 6 niveles —`Administrador`, `Veterinario`, `Auxiliar veterinario`, `Administrativo`, `Recepción` y `Peluquero`—, plantillas editables, excepciones por usuario, pantalla inicial, administrador principal permanente y `Mi seguridad`; solo indicadores, nunca secretos). Probar con `node scripts/test-auth-permissions.mjs`. |
| `scripts/builders/build_config_notifications_screen.mjs` y `notifications_runtime.mjs` | `ConfiguracionAvisos.html` (`Configuración → Avisos`: 5 pestañas — `Canales` con Correo SMTP/API, WhatsApp Business API y modo asistido, Telegram Bot y ventana horaria/respaldo; `Reglas de envío`; `Plantillas` con variables dinámicas y vista previa en vivo; `Registro de avisos` filtrable/reenviable con CSV; `Avisos internos` de la campana superior; solo indicadores de credenciales, nunca secretos en `localStorage`). Conectada a `Clientes` (4 consentimientos RGPD, canal preferido, WhatsApp alternativo, vinculación QR de Telegram y últimos avisos), `Cita` e `Informes`. Probar con `node scripts/test-notifications.mjs`. |
| `scripts/builders/build_config_taxes_screen.mjs` | `ConfiguracionImpuestos.html` (`Configuración → Impuestos`: 3 pestañas — `Tipos de IVA` \| `Recargo de equivalencia (RE)` \| `Retenciones IRPF` en `state.taxConfig`, vínculo IVA ↔ RE, integridad histórica, asistente de transición en catálogos/actividades y conexión con el motor dinámico de IVA/RE e IRPF real congelado en facturas, cobros, gastos, stock, libros e informes AEAT). Probar con `node scripts/test-taxes-irpf.mjs`. |
| `scripts/builders/build_config_app_screen.mjs`, `setup_wizard.mjs` y `legal_docs.mjs` | `ConfiguracionAplicacion.html` (Configuración → Aplicación: mantenimiento, conexiones oficiales con VERI*FACTU en doble modo —pasarela API REST JSON y biblioteca `mdiago/VeriFactu`— y PRESVET vía API REST MAPA/REGEUS, **Asistente de instalación** guiado en 8 pasos con edición inline y progreso en vivo enlazado desde el primer arranque, importación/vaciado/recarga demo e información legal con Declaración responsable VERI*FACTU y Aviso de responsabilidad exportables a PDF; solo indicadores de configuración, nunca secretos en `localStorage`). Probar con `node scripts/test-setup-wizard.mjs`, `node scripts/test-legal-docs.mjs` y `node scripts/test-official-connections.mjs`. |
| `scripts/builders/build_stock_screen.mjs` y `stock_export.mjs` | `Stock.html` (`Almacén → Stock`: existencias consolidadas de medicamentos y productos con valoración total a coste, filtro `Próx. caducidad`, ajuste directo con motivo e historial `state.stockMovements`, propuesta de **`Reposición`** por proveedor habitual con copia y PDF/CSV, asistente de `Recuento físico` con hoja de conteo PDF y **`Relación valorada de existencias`** en PDF/CSV adaptada a `Configuración → Clínica`). Probar con `node scripts/test-stock.mjs`. |
| `scripts/builders/build_expenses_screen.mjs` y `expenses_export.mjs` | `Gastos.html` (`Almacén → Gastos`: pestañas `Facturas de gasto` \| `Bienes de inversión` \| `Plantillas Gastos Recurrentes`; filtros avanzados, estado de pago con salida en `Caja` en efectivo, adjunto PDF/imagen en pantalla partida opcional, tipos de doc/ISP, duplicado, generador revisable de amortizaciones trimestrales y regularizaciones IVA, descarga CSV y dossier trimestral ZIP con CSVs, **`Libro de Gastos`** PDF/CSV adaptado a `Configuración → Clínica` y **`Libro de Bienes de Inversión`** PDF/CSV). Probar con `node scripts/test-expenses.mjs`. |
| `scripts/builders/build_reports_screen.mjs`, `reports_export.mjs`, `reports_analytics.mjs`, `med_books_export.mjs` y `model347_export.mjs` | `Informes.html` (`Más opciones → Informes`): buscador global + 5 pestañas (`AEAT` \| `Libros Oficiales` \| `Gestión económica` \| `Directorios` \| `Análisis y Gráficos`); AEAT con tarjetas resumen fiscales + **Modelo 347 unificado (Clave A + B)** + fichas 303/130/111/115/349/390/190/180/100 (sin 200/202), 7 libros oficiales PDF/CSV (incl. Controlados y Transacciones RD 666/2023), resúmenes anuales, cuadros de amortizaciones y regularizaciones IVA, listados filtrables, listas de precios dinámicas independientes (PVP público y Protectoras/Convenios), directorios maestros y cuadro de mando interactivo (6 KPIs, gráficos SVG, resumen ejecutivo PDF/CSV y 7 informes operativos PDF/CSV). Probar con `node scripts/test-reports.mjs`. |
| `prototype/index.html` | Portada/lanzador con Open Graph (`og-preview.png`) y botón de reinicio de datos. |
| `docs/decisiones-diseno.md` | Registro histórico de decisiones aprobadas y limitaciones. |

## 3. Reglas de diseño invariables (resumen)

1. **Identidad y shell:** Aplicación `VetElRocho`, clínica inicial `Clínica veterinaria El Rocho`. Menú lateral con logotipo y nombre comercial guardados (nombre debajo de logos horizontales y a la derecha del resto), icono `calendar_month` en Agenda, tablas `xl:grid`, panel derecho `340px` (flujo clínico/lotes) o `380px` (gestión/catálogo), sin desbordamiento horizontal a `1440×900`.
2. **Menú lateral definitivo:**
   - Visibles arriba: `Agenda`, `Clientes`, `Mascotas`, `Hospitalización`, `Consultas`, `Peluquería` *(si la actividad Peluquería de mascotas está activa)*, `Ventas` *(si la actividad Tienda de mascotas está activa)*, `Facturación`, `Caja`.
   - `Más opciones` (acordeón inline): **`Informes`** *(activa)*, **`Consultas en Lote`** *(activa)*, **`Almacén`** *(desplegable: **Proveedores**, **Medicamentos**, **Productos**, **Stock**, **Gastos**)*, **`Equipo`** *(desplegable: **Personal**, **Horario**, **Descanso**)*, **`Configuración`** *(desplegable: **Clínica**, **Servicios**, **Tarifas**, **Razas** | **Usuarios**, **Avisos**, **Impuestos**, **Aplicación**)*.
3. **Pestañas superiores unificadas (`font-headline text-title-md`):** `Agenda` (`Citas` \| `Seguimientos` \| `Tareas`, con fecha única encima), `Facturación` (`Facturación` \| `Presupuestos`), `Medicamentos` (`Medicamentos` \| `Recetas`, con fila única de filtros simultáneos + botón `Libro de Recetas` PDF/CSV y accesos a `Controlados` y `Transacciones RD 666`), `Gastos` (`Facturas de gasto` \| `Bienes de inversión` \| `Plantillas Gastos Recurrentes`), `Consultas en Lote` (`Nuevo lote` \| `Historial de lotes`), `Informes` (`AEAT` \| `Libros Oficiales` \| `Gestión económica` \| `Directorios` \| `Análisis y Gráficos`), `Configuración → Usuarios` (`Usuarios` \| `Niveles y permisos`), `Configuración → Avisos` (`Canales` \| `Reglas de envío` \| `Plantillas` \| `Registro de avisos` \| `Avisos internos`) y `Configuración → Impuestos` (`Tipos de IVA` \| `Recargo de equivalencia (RE)` \| `Retenciones IRPF`).
4. **Flujo clínico:** Siempre se llama **`Consulta / Visita`**. Cada mascota en Ctrl K ofrece `Historial`, `+ Nueva cita` y `+ Nueva Consulta / Visita`. Las constantes nuevas empiezan vacías. Probar con `node scripts/test-header-patient.mjs` (Playwright). Las citas programadas pasan por `Cita` para iniciar consulta y cambian automáticamente a `En consulta` / `Finalizada`.
5. **Tareas:** Botón global **`Nueva tarea`** a la derecha del buscador, junto a la campana. En `Agenda → Tareas`, botón explícito **`Completar`** (sin casilla izquierda ni icono borrar en fila); las completadas permanecen en la lista con **fondo gris** y `Reprogramar` bloqueado; al pulsar la fila se abre `Editar tarea` (con `Volver a activar` y `Eliminar`).
6. **Mascotas y Clientes:** Botón de edición de mascota unificado (`pets` + `Mascota`) y de cliente (`group` + `Cliente` / `Propietario`). En `Editar mascota`, el propietario va protegido tras **`Cambiar propietario`** con buscador alfabético, aviso en rojo en la barra inferior (sin `confirm()` extra) y campo genérico **`Notas`**. `Protectora Huellas del Sur` tiene 105 mascotas paginadas de 3 en 3 con buscador.
7. **Facturación, Ventas y Cobros:** `scripts/builders/economic_drafts.mjs` mantiene Borrador → Facturada. Autoguardado en origen, sin guardar manualmente. Venta registrada desde el alta; documento al añadir el primer producto. Editar y eliminar en origen; nunca borrar con cobros ni tras emitir. Cobrar no emite ni finaliza, y al emitir se conserva lo abonado. Solo se facturan consultas finalizadas. Los **descuentos por línea y globales** (`openLineDiscountModal`, `openGlobalDiscountModal` + `calcLinePricing` en `common_v2.mjs`) se aplican siempre sobre el importe bruto antes de impuestos desde el icono `%↓` de cada línea o el botón contextual `%↓ Descuento global` (`%↓ Dto. bloque` por actividad en `Consulta / Visita` con Series diferenciadas) en `Consulta / Visita`, `Ventas`, `Peluquería`, `Consultas en Lote`, borradores editables de `Facturación` y `Presupuestos` (modo directo `%` o inverso por importe final, motivo interno opcional no impreso en PDF, preservado en rectificativas y recapitulativas; el descuento global sobrescribe los individuales). En `Consulta / Visita → Conceptos y cobro`, si `Configuración → Clínica` usa **Series diferenciadas**, los conceptos de `Tienda` (productos salvo `Material clínico`) y `Peluquería` (tipos de servicio con actividad `grooming`) generan y sincronizan automáticamente registros vinculados en `Ventas`/`Peluquería` (`Desde Consulta`), borradores/facturas separados por serie (`FV`/`FT`/`FP`), emisión individual o conjunta (`Generar facturas`) y cobro unificado en `Cobrar ahora` (con aviso de otros borradores pendientes del día); con **Serie única** todo se agrupa en un único documento (`F`). Probar `node scripts/test-discounts.mjs`, `node scripts/test-consultation-activities.mjs`, `node scripts/test-auto-drafts.mjs` y `node scripts/test-consultations.mjs`.
   - En registros históricos sin vínculo contable, no crear otra factura si el estado ya es `Cobrada`, `Pagada` o `Parcial`; buscar los documentos del cliente. Mantener el vínculo directo al crear facturas desde consultas, lotes y altas hospitalarias.
8. **Medicamentos vs Productos:** La clínica no vende medicamentos en mostrador; `Medicamentos` (CIMAVet, IVA 10%, clasificación `Ordinario`, `Antibiótico`, `Estupefaciente`, `Psicótropo`, `Otros controles especiales`) se aplican en `Consulta / Visita` y lotes. `Productos` alimenta `Ventas`.
9. **Decisiones mayores:** No realizar cambios funcionales importantes sin confirmar antes con el usuario; cuando se añadan o cambien pantallas en Stitch, comprobar coherencia antes de dar por cerrado el cambio.
10. **Usuarios:** Existe un administrador principal permanente, independiente del personal, que no puede eliminarse, desactivarse ni cambiar de nivel; los demás accesos corresponden a empleados.
11. **Continuidad de Equipo:** `Horario` guarda semanas por empleado en `state.staffSchedules` (con horarios precargados por defecto para todo el equipo), permite copiar un horario guardado y **bloquea en Agenda y Cita** cualquier asignación en días libres o fuera de los tramos de trabajo. `Descanso` reúne vacaciones, ausencias y festivos en `state.restEvents` y **bloquea automáticamente** la asignación de citas en días festivos o de descanso del empleado. Los turnos terminan el mismo día. El motivo de ausencia es desplegable y conserva valores históricos.
12. **Festivos:** Importación por municipio y año desde festivos.io (CC BY 4.0), con fuente oficial, revisión explícita y control de duplicados. La cobertura local puede ser incompleta y las fiestas de núcleos concretos se seleccionan manualmente. El buscador prioriza nombre y código municipal frente a provincia.
13. **Presentación:** La interfaz debe servir como referencia de una aplicación real; no añadir textos que destaquen que es una simulación. La documentación técnica sí debe describir las limitaciones reales.

**Estado y seguridad:** `state.principalAccount` guarda el nombre editable del administrador (por defecto `administrador`); `state.userAccess` contiene accesos y excepciones de empleados; `state.roleTemplates` guarda las plantillas de los 6 niveles; `state.authSession` guarda el estado de sesión/bloqueo del prototipo. Contraseña y doble factor son simulación de interfaz: solo se guardan indicadores en `localStorage`, nunca credenciales; la aplicación de permisos en el navegador no sustituye la autenticación y autorización del servidor en la aplicación real.

**Pruebas adicionales:** Tras regenerar, ejecutar `node scripts/test-consultations.mjs` cuando afecte a Consultas; ejecutar `node scripts/test-schedule.mjs` y `node scripts/test-rest.mjs` cuando afecte a Equipo. `node scripts/test-holiday-source.mjs` consulta festivos.io por red y comprueba catálogo, búsqueda de Cuenca, fuentes y CORS. La validación estática no sustituye pruebas interactivas.

## 4. Protocolo obligatorio tras CADA implementación

> **Entorno Windows PowerShell 5.1:** Encadena comandos con `;` y `if ($LASTEXITCODE -eq 0) { ... }` (no usar `&&`).

Publicar directamente cada cambio implementado, incluidas las pruebas visuales, para que Javier lo valide en su ordenador desde GitHub Pages. No esperar una confirmación adicional para hacer commit y push, salvo que Javier pida expresamente no publicar. Verificar el despliegue y facilitar el enlace directo a la pantalla modificada.

Ejecutar siempre en este orden al terminar cualquier cambio en el prototipo:

### Paso 1 — Regenerar pantallas y validar sintaxis/estructura
```powershell
node scripts/build-all.mjs
```
Debe terminar con `ALL CHECKS PASSED WITH 0 ERRORS!`.

### Paso 2 — Subir pantallas modificadas a Google Stitch
- Si se modificó `scripts/builders/common_v2.mjs` (afecta a todas las pantallas):
  ```powershell
  node scripts/push-stitch.mjs --all
  ```
- Si solo se modificaron pantallas concretas (ej. `Ventas.html` o `AgendaPrincipal.html`):
  ```powershell
  node scripts/push-stitch.mjs screens/agenda-principal/AgendaPrincipal.html
  ```
Para una pantalla nueva, registrar su generador en `build-all.mjs`, añadirla a `validate.mjs` y `check-coherence.mjs`, guardarla en Stitch, añadir su nodo al lienzo y registrar el ID en `sync-stitch.mjs` antes de sincronizar. `--all` usa el manifiesto existente y no incluye una pantalla nueva hasta que esté registrada.

### Paso 3 — Re-sincronizar desde Stitch y auditar coherencia
```powershell
node scripts/sync-stitch.mjs
```
Actualiza `stitch-originals/` + `stitch-originals/manifest.json` + `prototype/` y ejecuta `scripts/check-coherence.mjs` (debe devolver `OK: 0 conflictos detectados.`).
La sincronización sobrescribe los archivos generados; comprobar antes el estado de Git y preservar cualquier trabajo ajeno. No confundir la copia histórica `v1-inicial` con las pantallas actuales.

### Paso 4 — Verificar en navegador (`1440×900`)
Con el servidor local activo (`node prototype/server.mjs` en `http://localhost:4173`), comprobar la pantalla modificada a `1440×900`:
- Flujo interactivo funcionando según lo solicitado.
- `0` errores de consola y `0` desbordamiento horizontal (`scrollWidth <= innerWidth`).

### Paso 5 — Actualizar documentación
- Registrar el cambio de forma concisa en `docs/decisiones-diseno.md`.
- Actualizar `prototype/index.html` solo si se añade una pantalla o cambia sustancialmente la descripción de algún módulo.
- Actualizar este `AGENTS.md` solo si cambia una regla invariable, un script o la estructura de archivos.

### Paso 6 — Actualizar repositorio local, GitHub y verificar GitHub Pages
```powershell
git status --short
git add -A
git commit -m "Resumen conciso del cambio"
git push origin main
```
Comprobar que el workflow **`.github/workflows/pages.yml`** despliega correctamente la nueva versión en `https://el-rocho.github.io/vet-elrocho-diseno/`:
```powershell
Start-Sleep -Seconds 3
$runId = (gh run list --repo el-rocho/vet-elrocho-diseno --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch $runId --repo el-rocho/vet-elrocho-diseno --exit-status
```
Comprobar que el `headSha` del workflow corresponde al commit publicado; solo cuando termine en verde (`exit code 0`), informar de que el cambio está live. El usuario permitió omitir la comprobación local en esta sesión; indicar expresamente cuando no se haya realizado.
