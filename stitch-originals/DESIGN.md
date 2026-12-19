---
name: "VetElRocho — Sistema de Diseño"
description: "Sistema de diseño clínico y funcional en modo claro para la gestión integral de clínicas veterinarias en escritorio (Clínica veterinaria El Rocho)."
---

## Overview

**VetElRocho** es una herramienta de trabajo profesional diseñada para el uso diario en clínicas veterinarias desde ordenadores de sobremesa (1280 × 720 px hasta 1920 × 1080 px). La interfaz prioriza la rapidez operativa, la lectura inmediata de la agenda clínica y la reducción de clics en tareas recurrentes.

El lenguaje visual adopta un estilo **Moderno Clínico y Funcional**: superficies claras neutras, acento principal azul verdoso, bordes finos de separación estructural y ausencia total de degradados, elementos decorativos o gráficos estadísticos en la vista principal.

La clínica por defecto configurada en cabeceras, facturas y recetas es **Clínica veterinaria El Rocho** (hasta incorporar el apartado de *Configuración de la clínica* bajo *Más funciones*).

## Colors

La paleta combina tonos neutros fríos de alta legibilidad sobre fondo claro con un acento **azul verdoso clínico** (`#005C55` / `#0F766E`) reservado para acciones primarias, foco activo y elementos seleccionados.

- **Primary:** Azul verdoso clínico para botones principales, día seleccionado y estados activos de navegación.
- **Neutral Surfaces:** Blanco puro (`#FFFFFF`) para tarjetas, barra superior, menú lateral y paneles principales sobre un lienzo gris neutro suave (`#F7FAF8` / `#F1F4F3`).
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
    primary: "#005C55"
    on-primary: "#FFFFFF"
    primary-container: "#0F766E"
    on-primary-container: "#FFFFFF"
    secondary: "#466460"
    on-secondary: "#FFFFFF"
    secondary-container: "#D6F8F2"
    on-secondary-container: "#173532"
    tertiary: "#7F4025"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCE"
    on-tertiary-container: "#552007"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF8"
    on-background: "#181C1C"
    surface: "#F7FAF8"
    surface-dim: "#D7DBD9"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F3"
    surface-container: "#EBEFED"
    surface-container-high: "#E5E9E7"
    surface-container-highest: "#E0E3E1"
    on-surface: "#181C1C"
    surface-variant: "#D9E5E2"
    on-surface-variant: "#3E4947"
    outline: "#6E7977"
    outline-variant: "#BDC9C6"
    inverse-surface: "#2D3130"
    inverse-on-surface: "#EEF1F0"
    inverse-primary: "#80D5CB"
  dark:
    primary: "#80D5CB"
    on-primary: "#003733"
    primary-container: "#0F766E"
    on-primary-container: "#A3FAEF"
    secondary: "#ACCDC8"
    on-secondary: "#173532"
    secondary-container: "#304E4B"
    on-secondary-container: "#9EBFBA"
    tertiary: "#FFB598"
    on-tertiary: "#552007"
    tertiary-container: "#9C573A"
    on-tertiary-container: "#FFE5DB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101414"
    on-background: "#E0E3E1"
    surface: "#101414"
    surface-dim: "#101414"
    surface-bright: "#363A39"
    surface-container-lowest: "#0B0F0E"
    surface-container-low: "#181C1C"
    surface-container: "#1C2020"
    surface-container-high: "#262B2A"
    surface-container-highest: "#313635"
    on-surface: "#E0E3E1"
    surface-variant: "#3E4947"
    on-surface-variant: "#BDC9C6"
    outline: "#889391"
    outline-variant: "#3E4947"
    inverse-surface: "#E0E3E1"
    inverse-on-surface: "#2D3130"
    inverse-primary: "#006A63"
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

Superficies **planas con bordes finos de bajo contraste** (`outline-variant` de 1 px) y capas tonales sutiles (`surface` `#F7FAF8` para el lienzo y `surface-container-lowest` blanco puro para tarjetas, paneles y modales). No se utilizan sombras pesadas, desenfoques ni degradados.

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
