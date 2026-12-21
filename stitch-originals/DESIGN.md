---
name: "VetElRocho — Sistema de Diseño"
description: "Sistema de diseño clínico y funcional en modo claro para la gestión integral de clínicas veterinarias en escritorio (Clínica veterinaria El Rocho)."
---

## Overview

**VetElRocho** es una herramienta de trabajo profesional diseñada para el uso diario en clínicas veterinarias desde ordenadores de sobremesa (1280 × 720 px hasta 1920 × 1080 px). La interfaz prioriza la rapidez operativa, la lectura inmediata de la agenda clínica y la reducción de clics en tareas recurrentes.

El lenguaje visual adopta un estilo **Moderno Clínico y Funcional**: superficies claras neutras, acento principal azul, bordes finos de separación estructural y ausencia total de degradados, elementos decorativos o gráficos estadísticos en la vista principal.

La clínica por defecto configurada en cabeceras, facturas y recetas es **Clínica veterinaria El Rocho** (hasta incorporar el apartado de *Configuración de la clínica* bajo *Más funciones*).

## Colors

La paleta combina tonos neutros fríos de alta legibilidad sobre fondo claro con un acento **azul clínico** (`#004F88` / `#1269A6`) reservado para acciones primarias, foco activo y elementos seleccionados.

- **Primary:** Azul clínico para botones principales, día seleccionado y estados activos de navegación.
- **Neutral Surfaces:** Blanco puro (`#FFFFFF`) para tarjetas, barra superior, menú lateral y paneles principales sobre un lienzo gris neutro suave (`#F7FAFD` / `#F0F4F9`).
- **Estados semánticos unificados (discretos):**
  - *Programada / Borrador / Cita próxima:* gris pizarra (`status-scheduled`)
  - *Confirmada / Activo / Vigente / Disponible / Pagada / Facturada:* verde clínico (`status-confirmed`)
  - *En espera / Pendiente / Parcial / Stock bajo / Próx. caducidad / Enviada a facturación:* ámbar (`status-waiting`)
  - *En consulta / En tratamiento:* azul clínico (`status-consulting`)
  - *Finalizada / Revisión:* neutro (`status-finished`)
  - *Cancelada / Anulada / Agotado / Baja / De riesgo / Alerta:* rojo (`status-cancelled` / `error-container`)

```yaml
colors:
  status-scheduled-bg: "#EEF2F6"
  status-scheduled-fg: "#334155"
  status-confirmed-bg: "#E6F4F1"
  status-confirmed-fg: "#005C55"
  status-waiting-bg: "#FEF3C7"
  status-waiting-fg: "#92400E"
  status-consulting-bg: "#E0F2FE"
  status-consulting-fg: "#075985"
  status-finished-bg: "#EBEFED"
  status-finished-fg: "#434847"
  status-cancelled-bg: "#FEE2E2"
  status-cancelled-fg: "#991B1B"
  light:
    primary: "#004F88"
    on-primary: "#FFFFFF"
    primary-container: "#1269A6"
    on-primary-container: "#FFFFFF"
    secondary: "#465F76"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBF0FF"
    on-secondary-container: "#152F49"
    tertiary: "#7F4025"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCE"
    on-tertiary-container: "#552007"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAFD"
    on-background: "#171C22"
    surface: "#F7FAFD"
    surface-dim: "#D6DBE1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F0F4F9"
    surface-container: "#EAEFF5"
    surface-container-high: "#E4E9EF"
    surface-container-highest: "#DEE3EA"
    on-surface: "#171C22"
    surface-variant: "#D9E4F0"
    on-surface-variant: "#3D4855"
    outline: "#6C7886"
    outline-variant: "#BBC9D8"
    inverse-surface: "#2A3139"
    inverse-on-surface: "#EDF1F7"
    inverse-primary: "#92CAFF"
  dark:
    primary: "#92CAFF"
    on-primary: "#002F53"
    primary-container: "#1269A6"
    on-primary-container: "#C4E7FF"
    secondary: "#AFCBE5"
    on-secondary: "#152F49"
    secondary-container: "#2F4963"
    on-secondary-container: "#A1BDD7"
    tertiary: "#FFB598"
    on-tertiary: "#552007"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F141A"
    on-background: "#DEE3EA"
    surface: "#0F141A"
    surface-dim: "#0F141A"
    surface-bright: "#343A42"
    surface-container-lowest: "#090F16"
    surface-container-low: "#171C22"
    surface-container: "#1B2027"
    surface-container-high: "#252B32"
    surface-container-highest: "#30363E"
    on-surface: "#DEE3EA"
    surface-variant: "#3D4855"
    on-surface-variant: "#BBC9D8"
    outline: "#8593A2"
    outline-variant: "#3D4855"
    inverse-surface: "#DEE3EA"
    inverse-on-surface: "#2A3139"
    inverse-primary: "#005F9E"
```

## Typography

La jerarquía tipográfica prioriza la legibilidad en jornadas largas frente al monitor: **Red Hat Display** aporta estructura limpia en encabezados, **Instrument Sans** garantiza claridad en tablas, formularios y tarjetas, y **Source Code Pro** alinea horarios, microchips, números de factura, importes y códigos con cifras tabulares.

```yaml
typography:
  display-md:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

La estructura de escritorio utiliza un **shell de aplicación compacto de densidad profesional**:

- **Menú lateral izquierdo fijo y colapsable:** 224 px expandido (64 px contraído), con logotipo **VetElRocho** arriba, 7 módulos principales (`Agenda` con icono `calendar_month`, `Clientes`, `Mascotas`, `Ventas`, `Facturación`, `Medicamentos`, `Productos`), botón desplegable **`Más opciones`** (submenú acordeón inline con el mismo estilo lateral, mostrando `Operaciones en lote` activa y los módulos pendientes difuminados) y botón de colapso. En vistas secundarias se resalta la sección padre (`Agenda` para *Cita* y *Consulta / Visita*; `Mascotas` para *Historial clínico*).
- **Barra superior compacta:** 56 px de altura con buscador global (`Ctrl K`), dos botones primarios sólidos (**Nueva cita** y **Nueva Consulta / Visita**), panel de notificaciones clicable y perfil activo (`Dra. Marta Gómez · Clínica veterinaria El Rocho`).
- **Área central dividida:**
  - Tablas de gestión en `xl:grid` (≥1280 px) con densidad compacta uniforme y paginación homogénea en listados maestros.
  - **Dos anchos estándar de columna derecha:** **340 px** en vistas clínicas/agenda (*Agenda*, *Cita*, *Consulta / Visita*, *Historial clínico*) y **380 px** en listados maestro-detalle (*Clientes*, *Mascotas*, *Ventas*, *Facturación*, *Medicamentos*, *Productos*).
- **Modal reutilizable de Cobro y Deudas:** Un único componente invocable desde *Consulta / Visita*, *Ventas*, *Facturación* y *Clientes*, con soporte de cliente pagador distinto al propietario, pagos parciales, pago mixto y reparto de deudas pendientes.

Escala de espaciado estricta en múltiplos de 4 px para maximizar el aprovechamiento del espacio sin saturación:

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Superficies **planas con bordes finos de bajo contraste** (`outline-variant` de 1 px) y capas tonales sutiles (`surface` `#F7FAFD` para el lienzo y `surface-container-lowest` blanco puro para tarjetas, paneles y modales). No se utilizan sombras pesadas, desenfoques ni degradados.

## Shapes

Radios contenidos y precisos que transmiten orden técnico y profesionalidad:

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transiciones rápidas y discretas para no frenar el ritmo de trabajo en recepción y consulta. Los cambios de estado responden en 100 ms; la apertura de paneles o modales desacelera en 180 ms. Todos los modales permiten cierre con tecla `Esc` y clic exterior.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono:** Directo, clínico y preciso en español. Sin textos comerciales, eslóganes ni adornos.
- **Glosario canónico:**
  - **Consulta / Visita** para el acto clínico (y botón superior *Nueva Consulta / Visita*).
  - **Historial clínico** siempre para la ficha completa del paciente (*HC* solo como abreviatura en botón compacto de tabla; *Vista rápida del paciente* en el popup de la Agenda).
  - **Cliente** en gestión administrativa/facturación y **Propietario** en relación a una mascota (previendo que el *Cliente pagador* de una factura puede ser distinto al *Propietario*).
  - **Mascota** en listados/alta y **Paciente** en contexto clínico.
  - **Profesional** cuando incluye veterinarios y ATV.
  - **Medicamentos** se aplican como servicio dentro de *Consulta / Visita* (no venta libre de mostrador).
- **Mayúsculas:** Tipo oración en títulos, etiquetas, botones y menú (*Nueva cita*, *Más opciones*, *En consulta*, *Mascota*), respetando *Consulta / Visita*.
- **Botón de edición de mascota:** Unificado en toda la interfaz con icono de huella (`pets`) y texto `Mascota`.
- **Botón / acceso de edición de cliente:** Unificado en toda la interfaz con el icono de clientes (`group`) y texto `Cliente` o `Propietario` según el contexto.
- **Formatos:** Horas en formato 24 h con cifras tabulares (`10:00 · 30 min`), fechas en español (`Jueves, 17 de diciembre de 2026` / `17 dic 2026`), porcentajes sin espacio (`10%`, `21%`).

## Components

Component implementations live as individual HTML sticker sheet files in `components/`.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
