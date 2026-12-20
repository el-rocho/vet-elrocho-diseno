# AGENTS.md — Guía rápida de continuidad (VetElRocho · Prototipo)

> **Propósito:** Punto de entrada compacto para retomar el diseño del prototipo en nuevas conversaciones con mínimo consumo de contexto. Al empezar una nueva sesión, basta con leer este archivo (y consultar `docs/decisiones-diseno.md` solo si se necesita el histórico detallado).

## 1. Datos del proyecto

- **Software / Clínica:** `VetElRocho` · `Clínica veterinaria El Rocho` (licencia **GNU AGPL-3.0**).
- **Alcance:** Prototipo web estático navegable con datos ficticios compartidos en `localStorage` (`vetelrocho_state_v2`). **Sin** backend, BD, autenticación ni lógica fiscal real (la app real irá en otro repositorio).
- **Google Stitch:** Proyecto *Gestión Clínica Veterinaria*, ID `16590354596508879268` (21 pantallas activas).
- **GitHub:** `https://github.com/el-rocho/vet-elrocho-diseno` (rama `main`, público).
- **GitHub Pages (demo pública):** `https://el-rocho.github.io/vet-elrocho-diseno/` (desplegada automáticamente por `.github/workflows/pages.yml` desde `prototype/`).
- **Servidor local:** `node prototype/server.mjs` → `http://localhost:4173/`.

## 2. Mapa de archivos (dónde editar)

**Regla de oro:** No edites manualmente los HTML de `prototype/screens/` ni toques `stitch-originals/v1-inicial/`. Edita siempre los generadores en `scripts/builders/` y regenera.

| Archivo | Qué contiene |
|---|---|
| `scripts/builders/common_v2.mjs` | Datos semilla compartidos (`CANONICAL_SEED`), migraciones de `localStorage`, cabecera global (buscador, `Nueva tarea`, `Nueva cita`, `Nueva Consulta / Visita`, campana), menú lateral y modales reutilizables (`Cobro y Deudas`, `Editar mascota`, `Vista previa / PDF`, `Nueva / Editar tarea`). |
| `scripts/builders/build_clinical_screens.mjs` | `AgendaPrincipal.html` (`Citas` \| `Tareas`), `Cita.html`, `ConsultaVisita.html`, `HistorialClinico.html`. |
| `scripts/builders/build_crm_commerce_screens.mjs` | `Clientes.html`, `Mascotas.html`, `Ventas.html`, `Facturacion.html` (`Facturación` \| `Presupuestos`), `Medicamentos.html` (`Medicamentos` \| `Recetas`), `Productos.html`. |
| `scripts/builders/build_batch_screen.mjs` | `OperacionLote.html` (*Realizar tareas en lote* multi-tarea). |
| `scripts/builders/build_config_breeds_screen.mjs` | `ConfiguracionRazas.html` (`Configuración → Razas`, catálogo editable de especies y razas que alimenta los desplegables de mascotas). |
| `scripts/builders/build_hospital_screen.mjs` | `Hospitalizacion.html` (`Hospitalización`: mapa de jaulas, ajuste físico de jaulas por clínica, ingresos, pautas, constantes y altas). |
| `scripts/builders/build_cash_screen.mjs` | `Caja.html` (`Caja`: efectivo en cajón vs otros medios, entradas/salidas manuales, recuento por billetes, verificación datáfono/Bizum-transf., cierre guiado con selector de empleado e histórico). |
| `scripts/builders/build_staff_screen.mjs` | `EquipoPersonal.html` (`Equipo → Personal`: alta/edición/baja de empleados, colegiado, agenda clínica y sesión activa sincronizados con todos los selectores). |
| `scripts/builders/build_schedule_screen.mjs` | `EquipoHorario.html` (`Equipo → Horario`: horario semanal por empleado con tramos, días libres y resumen de horas). |
| `scripts/builders/build_rest_screen.mjs` | `EquipoDescanso.html` (`Equipo → Descanso`: vacaciones, ausencias y festivos; importación municipal revisable desde festivos.io). |
| `scripts/builders/build_services_screen.mjs` | `Servicios.html` (`Servicios`: catálogo de actos clínicos en tipos editables, PVP/IVA/base imponible, tarifa protectora y conexión con Consulta, Lotes y Hospitalización). |
| `scripts/builders/build_suppliers_screen.mjs` | `Proveedores.html` (`Almacén → Proveedores`: directorio en tipos editables multi-etiqueta, ficha en 3 pestañas con CIF/VAT y condiciones de compras/gastos, conectado con Medicamentos y Productos). |
| `scripts/builders/build_config_clinic_screen.mjs` | `ConfiguracionClinica.html` (`Configuración → Clínica`: 4 pestañas — `Datos fiscales y centro`, `Actividades económicas`, `Facturación` con sectores diferenciados/series/textos legales y vista previa documental, y `Salas y zonas` con tipos de espacio editables sincronizada con Citas y Personal). |
| `scripts/builders/build_config_users_screen.mjs` | `ConfiguracionUsuarios.html` (`Configuración → Usuarios`: administrador principal permanente y autorización simulada por empleado; permisos pendientes de definir). |
| `prototype/index.html` | Portada/lanzador con Open Graph (`og-preview.png`) y botón de reinicio de datos. |
| `docs/decisiones-diseno.md` | Registro histórico de decisiones aprobadas y limitaciones. |

## 3. Reglas de diseño invariables (resumen)

1. **Identidad y shell:** Marca `VetElRocho`, clínica `Clínica veterinaria El Rocho`, icono `calendar_month` en Agenda, tablas `xl:grid`, panel derecho `340px` (flujo clínico/lotes) o `380px` (gestión/catálogo), sin desbordamiento horizontal a `1440×900`.
2. **Menú lateral definitivo:**
   - Visibles arriba: `Agenda`, `Clientes`, `Mascotas`, `Hospitalización`, `Ventas`, `Facturación`, `Caja`.
   - `Más opciones` (acordeón inline): **`Equipo`** *(desplegable: **Personal**, **Horario**, **Descanso**)*, **`Servicios`** *(activa)*, **`Tareas en lote`** *(activa)*, **`Almacén`** *(desplegable: **Proveedores**, **Medicamentos**, **Productos**, Stock, Gastos)*, `Informes` *(pendiente)*, **`Configuración`** *(desplegable: **Clínica**, **Usuarios**, Avisos, **Razas**)*.
3. **Pestañas superiores unificadas (`font-headline text-title-md`):** `Agenda` (`Citas` \| `Tareas`, con fecha única encima), `Facturación` (`Facturación` \| `Presupuestos`) y `Medicamentos` (`Medicamentos` \| `Recetas`, con fila única de filtros simultáneos + botón `Imprimir PDF`).
4. **Flujo clínico:** Siempre se llama **`Consulta / Visita`**. Botón superior `Nueva Consulta / Visita` exige paciente seleccionado en el buscador global; `Nueva cita` abre `Cita` vacía. Las citas programadas pasan por `Cita` para iniciar consulta y cambian automáticamente a `En consulta` / `Finalizada`.
5. **Tareas:** Botón global **`Nueva tarea`** a la izquierda de `Nueva cita`. En `Agenda → Tareas`, botón explícito **`Completar`** (sin casilla izquierda ni icono borrar en fila); las completadas permanecen en la lista con **fondo gris** y `Reprogramar` bloqueado; al pulsar la fila se abre `Editar tarea` (con `Volver a activar` y `Eliminar`).
6. **Mascotas y Clientes:** Botón de edición de mascota unificado (`pets` + `Mascota`) y de cliente (`group` + `Cliente` / `Propietario`). En `Editar mascota`, el propietario va protegido tras **`Cambiar propietario`** con buscador alfabético, aviso en rojo en la barra inferior (sin `confirm()` extra) y campo genérico **`Notas`**. `Protectora Huellas del Sur` tiene 105 mascotas paginadas de 3 en 3 con buscador.
7. **Facturación, Ventas y Cobros:** `Guardar borrador`, `Generar factura` y `Cobrar ahora` son independientes; un único **Modal de Cobro y Deudas** (con buscador alfabético de **cliente pagador distinto al propietario**). `Ventas` usa vista completa multi-línea con solo 2 estados (`Borrador` y `Facturada`). Borradores y presupuestos admiten `Imprimir / PDF` y eliminación.
8. **Medicamentos vs Productos:** La clínica no vende medicamentos en mostrador; `Medicamentos` (CIMAVet, IVA 10%, clasificación `Ordinario`, `Antibiótico`, `Estupefaciente`, `Psicótropo`, `Otros controles especiales`) se aplican en `Consulta / Visita` y lotes. `Productos` alimenta `Ventas`.
9. **Decisiones mayores:** No realizar cambios funcionales importantes sin confirmar antes con el usuario; cuando se añadan o cambien pantallas en Stitch, comprobar coherencia antes de dar por cerrado el cambio.
10. **Usuarios:** Existe un administrador principal permanente, independiente del personal, que no puede eliminarse, desactivarse ni cambiar de nivel; los demás accesos corresponden a empleados.

## 4. Protocolo obligatorio tras CADA implementación

> **Entorno Windows PowerShell 5.1:** Encadena comandos con `;` y `if ($LASTEXITCODE -eq 0) { ... }` (no usar `&&`).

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

### Paso 3 — Re-sincronizar desde Stitch y auditar coherencia
```powershell
node scripts/sync-stitch.mjs
```
Actualiza `stitch-originals/` + `stitch-originals/manifest.json` + `prototype/` y ejecuta `scripts/check-coherence.mjs` (debe devolver `OK: 0 conflictos detectados.`).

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
Solo cuando el despliegue en GitHub Pages termine en verde (`exit code 0`), informar al usuario de que el cambio está live.
