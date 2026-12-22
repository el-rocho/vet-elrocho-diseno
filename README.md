# VetElRocho — Prototipo de Diseño Visual

![VetElRocho — Prototipo de Gestión Clínica Veterinaria](prototype/og-preview.png)

Prototipo web navegable del diseño de **VetElRocho**, una aplicación de gestión para pequeñas clínicas veterinarias de código abierto, sincronizado con Google Stitch (`16590354596508879268`).

- **Demo interactiva en línea (GitHub Pages):** https://el-rocho.github.io/vet-elrocho-diseno/
- **Guía rápida de continuidad y flujo de publicación:** [AGENTS.md](AGENTS.md)
- **Documentación de decisiones de diseño:** [docs/decisiones-diseno.md](docs/decisiones-diseno.md)

> Este repositorio contiene exclusivamente el **prototipo visual interactivo** y su sincronización con Google Stitch (datos 100 % ficticios en `localStorage`, sin backend ni lógica fiscal real). El desarrollo de la aplicación completa se realizará en un repositorio independiente.

## Estructura del proyecto

- `prototype/` — Prototipo web navegable (publicado automáticamente en GitHub Pages):
  - `prototype/index.html` — Lanzador con acceso directo a las 25 pantallas operativas y botón para reiniciar los datos de prueba.
  - `prototype/screens/` — Las 25 pantallas interactivas con estado compartido en `localStorage`:
    1. `Agenda` (pestañas `Citas`, `Tareas` y `Seguimientos`). Incluye inasistencia, reprogramación y seguimiento clínico voluntario por problema hasta el alta o el cierre motivado.
    2. `Cita` (creación, edición, control de cita e inicio de lote)
    3. `Consulta / Visita` (guardado automático, recetas, adjuntos y conceptos multi-IVA)
    4. `Historial Clínico` (visitas, vacunas, analíticas, trazabilidad de transferencias y recetas)
    5. `Clientes` (particulares y protectoras con 100+ mascotas paginadas y buscador)
    6. `Mascotas` (censo, notas y transferencia de propietario protegida)
    7. `Ventas` (vista completa multi-línea de mostrador y cobro independiente)
    8. `Facturación` (borradores automáticos de consultas y ventas, edición en origen, PDF, cobros independientes y presupuestos)
    9. `Medicamentos` (pestañas `Medicamentos` y `Recetas` con clasificación regulatoria y filtros simultáneos)
    10. `Productos` (catálogo y control de stock sincronizado)
    11. `Realizar tareas en lote` (lotes multi-tarea: vacunas, microchips, pasaportes, servicios y productos)
    12. `Configuración · Especies y Razas` (catálogo editable conectado con mascotas)
    13. `Hospitalización` (jaulas, ingresos, pautas, constantes y altas)
    14. `Consultas` (búsqueda por fechas, mascota, cliente y modalidad; emisión individual o en lote, aviso de facturación mensual y descarga PDF/ZIP)
    15. `Caja` (movimientos, recuento y cierre diario)
    16. `Equipo · Personal` (empleados, agenda clínica y sesión activa)
    17. `Servicios` (catálogo de actos clínicos y tarifas)
    18. `Almacén · Proveedores` (directorio y condiciones de compra)
    19. `Configuración · Clínica` (datos fiscales, actividades, facturación y salas)
    20. `Configuración · Usuarios` (administrador principal permanente, permisos, último acceso, restablecimientos y Mi seguridad del titular)
    21. `Equipo · Horario` (horarios semanales y tramos de trabajo por empleado)
    22. `Equipo · Descanso` (vacaciones, ausencias y festivos; importación municipal con revisión y fuentes oficiales)
    23. `Almacén · Stock` (existencias consolidadas de medicamentos y productos con estados de color, filtros y ajuste rápido)
    24. `Configuración · Aplicación` (copias, versiones, recuperación, conexiones oficiales, instalación e importación simuladas)
    25. `Almacén · Gastos` (registro, comparativa, filtros, listados y dossier trimestral)
  - `prototype/server.mjs` — Servidor HTTP local sin dependencias externas.
- `stitch-originals/` — Copias descargadas directamente desde Google Stitch:
  - `stitch-originals/v1-inicial/` — Copia histórica intacta de las pantallas iniciales.
  - `stitch-originals/screens/` — Las 25 pantallas actuales sincronizadas.
  - `stitch-originals/manifest.json` — Registro de nodos, `etag` y fecha de sincronización.
- `scripts/` — Generadores, validación y sincronización con Google Stitch:
  - `scripts/builders/` — Fuentes modulares (`common_v2.mjs` y generadores de las 25 pantallas).
  - `scripts/build-all.mjs` — Regenera todas las pantallas en `prototype/` y ejecuta `scripts/validate.mjs`.
  - `scripts/push-stitch.mjs` — Sube pantallas específicas (`<ruta>`) o todas (`--all`) a Google Stitch.
  - `scripts/sync-stitch.mjs` — Re-sincroniza desde Google Stitch, actualiza `stitch-originals/` y `prototype/`, y ejecuta el chequeo de coherencia.
  - `scripts/check-coherence.mjs` — Validador automático de coherencia visual, terminológica, estructural y de sintaxis JS.
  - `scripts/test-schedule.mjs` y `scripts/test-rest.mjs` — Pruebas de horarios, descansos, filtros e importación; `scripts/test-holiday-source.mjs` comprueba la fuente real y requiere conexión.
- `.github/workflows/pages.yml` — Flujo de GitHub Actions que despliega automáticamente `prototype/` en GitHub Pages al hacer `push` a `main`.

## Flujo de trabajo tras cada cambio

Consulta el protocolo completo en [AGENTS.md](AGENTS.md). En resumen:

```powershell
node scripts/build-all.mjs
node scripts/push-stitch.mjs --all   # o la ruta de la pantalla concreta
node scripts/sync-stitch.mjs
git add -A; git commit -m "Descripción del cambio"; git push origin main
```

## Ejecutar localmente

```powershell
node prototype/server.mjs
```

Abre en el navegador: **http://localhost:4173/**

Los horarios y descansos se guardan por separado y todavía no modifican la disponibilidad de Agenda. La importación de festivos consulta [festivos.io](https://festivos.io/api), requiere conexión y conserva referencias para revisión; la cobertura local puede estar incompleta. La configuración de usuarios es una referencia de interfaz y no implementa autenticación ni almacena contraseñas.

## Sincronizar cambios desde Google Stitch

```powershell
node scripts/sync-stitch.mjs
```

## Licencia

Este proyecto se distribuye bajo la licencia **GNU Affero General Public License v3.0 (AGPL-3.0)**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
