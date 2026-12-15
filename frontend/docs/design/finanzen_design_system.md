---
name: "FinanZen"
description: "Sistema de diseño claro, sereno y minimalista para FinanZen, enfocado en la legibilidad, el control del dinero disponible y la simplicidad para usuarios adultos."
---

## Overview

FinanZen es una aplicación web de finanzas personales diseñada para adultos en Argentina que administran sus ingresos y gastos entre efectivo y transferencias bancarias, sin necesidad de experiencia previa en herramientas financieras.

El sistema adopta un estilo **Minimalista y Moderno**, priorizando la claridad numérica, el contraste alto sobre fondos claros y una jerarquía visual serena. La interfaz evita gráficos decorativos o pantallas sobrecargadas para que la persona pueda responder una sola pregunta en segundos: *¿cuánto dinero tengo realmente disponible hoy?*

## Colors

La paleta combina un verde sobrio y confiable para representar ingresos, saldos positivos y acciones principales, un rojo claro pero contenido para gastos y alertas de vencimiento, y neutros fríos de alta legibilidad sobre fondos claros.

- **Primary (`primary` / `primary-container`):** Verde bosque sobrio para el saldo disponible, ingresos y acciones primarias.
- **Secondary (`secondary` / `secondary-container`):** Pizarra neutra para el desglose entre efectivo y transferencias, navegación y controles secundarios.
- **Error (`error` / `error-container`):** Rojo carmesí para gastos registrados, montos negativos y alertas de vencimientos próximos o vencidos.
- **Warning (`warning` / `warning-container`):** Ámbar sobrio para indicar dinero comprometido en obligaciones pendientes.
- **Surfaces:** Fondos claros (`surface`, `surface-container-lowest`, `surface-container-low`) que maximizan la legibilidad de cifras y etiquetas.

```yaml
colors:
  primary: "#006037"
  on-primary: "#FFFFFF"
  primary-container: "#1B7A4B"
  on-primary-container: "#ACFFC8"
  primary-soft: "#E8F4E8"
  on-primary-soft: "#00391E"
  secondary: "#515F74"
  on-secondary: "#FFFFFF"
  secondary-container: "#D5E3FD"
  on-secondary-container: "#233144"
  tertiary: "#8B3840"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#A94F57"
  on-tertiary-container: "#FFE8E8"
  error: "#B22A2C"
  on-error: "#FFFFFF"
  error-container: "#FFDAD7"
  on-error-container: "#900D18"
  warning: "#9B4500"
  on-warning: "#FFFFFF"
  warning-container: "#FFDBCA"
  on-warning-container: "#331200"
  background: "#F8F9FF"
  on-background: "#0B1C30"
  surface: "#F8F9FF"
  surface-dim: "#CBDBF5"
  surface-bright: "#F8F9FF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#EFF4FF"
  surface-container: "#E5EEFF"
  surface-container-high: "#DCE9FF"
  surface-container-highest: "#D3E4FE"
  on-surface: "#0B1C30"
  surface-variant: "#DAE5DA"
  on-surface-variant: "#3F4941"
  outline: "#6F7A70"
  outline-variant: "#BEC9BE"
  inverse-surface: "#213145"
  inverse-on-surface: "#EAF1FF"
  inverse-primary: "#80D9A1"
```

## Typography

La tipografía prioriza la lectura sin esfuerzo en pantallas móviles y de escritorio, con cifras alineadas tabularmente (`tabular-nums`) para comparar montos de un vistazo.

- **Headlines (`Red Hat Display`):** Geométrica, limpia y amigable, ideal para el saldo principal y los títulos de sección.
- **Body (`Commissioner`):** Humanista de gran altura de x, muy legible en formularios, botones y listas de movimientos.
- **Mono (`Reddit Mono`):** Reservada para códigos de referencia o fechas tabulares cuando se requiera alineación estricta.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.15px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Reddit Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

El diseño es **mobile-first** con grilla fluida de una columna en teléfonos (`390px`), barra de navegación inferior fija con las secciones principales y una adaptación limpia a escritorio (`1280px`) mediante un contenedor centrado de ancho máximo (`max-w-5xl`) y grilla de hasta 12 columnas con barra de navegación lateral o superior integrada sin perder la prioridad de lectura rápida.

Se utiliza una escala estricta basada en múltiplos de `4px` y `8px` para garantizar áreas táctiles amplias (mínimo `48px` de altura en botones e ítems de formulario).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
```

## Elevation & Depth

La jerarquía se resuelve mediante **capas tonales y bordes sutiles**, evitando sombras pesadas o efectos de desenfoque (`backdrop-blur`). El fondo general (`surface`) se combina con tarjetas blancas (`surface-container-lowest`) delimitadas por bordes finos (`outline-variant`) y contenedores suaves (`surface-container-low`) para agrupar métricas secundarias.

## Shapes

Los radios de esquina son amables y consistentes: tarjetas principales amplias (`lg` / `xl`), campos de formulario y botones grandes fáciles de tocar (`md` / `lg`), y etiquetas de estado en píldora (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Las transiciones son rápidas, discretas y funcionales: responden al toque en botones, cambios de pestaña o confirmaciones de guardado sin animaciones decorativas ni bucles continuos. Se respeta `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono de voz:** Claro, cercano, respetuoso y en español de Argentina (*vos*: "Registrá", "Elegí", "Guardá"). Sin tecnicismos bancarios ni jerga financiera compleja.
- **Capitalización:** Tipo oración (*Sentence case*) en títulos, botones, etiquetas y menús.
- **Terminología:** Usar siempre *Disponible real*, *Efectivo*, *Transferencia*, *Ingreso*, *Gasto* y *Obligaciones*. No mezclar sinónimos como "Egresos" o "Deudas".
- **Etiquetas de acción:** Verbos directos que describen el resultado: *Registrar ingreso*, *Registrar gasto*, *Guardar movimiento*, *Marcar como pagada*, *Guardar obligación*.
- **Estados vacíos y confirmación:** Mensajes breves y tranquilizadores que confirmen la acción realizada y ofrezcan el siguiente paso claro.
- **Números y fechas:** Moneda en pesos argentinos con separador de miles por punto (`$ 248.500`, `+$ 180.000`, `-$ 24.300`) y fechas cortas locales (`14 dic`, `Hoy`, `Ayer`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
