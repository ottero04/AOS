---
version: 1.0
name: Kodeia
description: Software y automatización. Interfaz clara, precisa y premium para una empresa de software del Cauca (Colombia). Página pública oscura (azul noche) con brillos de color azul y ámbar, vidrio y movimiento suave; un solo azul de acción y titulares grandes y apretados. El panel de administración sigue en tema claro.

colors:
  brand: "#2450E0"          # azul Kodeia: botones principales, enlaces, la K del logo
  brand-strong: "#1A3BAE"   # hover / pressed
  brand-soft: "#E8EEFD"     # fondos suaves de marca, chips
  ambar: "#F2A93B"          # detalles pequeños (la idea). Nunca como texto sobre fondo claro
  ink-strong: "#0B1A33"     # azul noche: títulos y secciones premium
  ink: "#24324A"            # párrafos
  ink-muted: "#55627A"      # notas, etiquetas
  surface: "#F6F8FB"        # fondo de página
  surface-raised: "#FFFFFF" # tarjetas
  line: "#E1E6EF"           # bordes de 1 px
  success: "#0F7A55"
  danger: "#C0352B"
  # sobre azul noche
  on-dark-strong: "#F3F6FB"
  on-dark: "#D5DDEA"
  on-dark-muted: "#9AA8BE"
  brand-on-dark: "#93AEFF"
  line-on-dark: "#22304A"
  raised-on-dark: "#111C31"
  # tema oscuro (activo en la página pública; fondo #070E1B)
  dark:
    brand: "#6B8EFF"
    brand-strong: "#93AEFF"
    brand-soft: "#18264A"
    ambar: "#F5B451"
    ink-strong: "#F3F6FB"
    ink: "#D5DDEA"
    ink-muted: "#9AA8BE"
    surface: "#0A1222"
    surface-raised: "#111C31"
    line: "#22304A"

typography:
  display:  { fontFamily: "Plus Jakarta Sans", fontSize: 64px, lineHeight: 68px, fontWeight: 800, letterSpacing: -0.03em }
  display-xl: { fontFamily: "Plus Jakarta Sans", fontSize: 80px, lineHeight: 84px, fontWeight: 800, letterSpacing: -0.035em, note: "solo portada en pantallas ≥1280px" }
  h1:       { fontFamily: "Plus Jakarta Sans", fontSize: 44px, lineHeight: 50px, fontWeight: 800, letterSpacing: -0.025em }
  h2:       { fontFamily: "Plus Jakarta Sans", fontSize: 32px, lineHeight: 38px, fontWeight: 800, letterSpacing: -0.02em }
  h3:       { fontFamily: "Plus Jakarta Sans", fontSize: 22px, lineHeight: 28px, fontWeight: 700, letterSpacing: -0.01em }
  body-lg:  { fontFamily: "Inter", fontSize: 18px, lineHeight: 28px, fontWeight: 400 }
  body:     { fontFamily: "Inter", fontSize: 16px, lineHeight: 24px, fontWeight: 400 }
  small:    { fontFamily: "Inter", fontSize: 14px, lineHeight: 20px, fontWeight: 400 }
  label:    { fontFamily: "Inter", fontSize: 13px, lineHeight: 16px, fontWeight: 600, letterSpacing: 0.08em, transform: uppercase, note: "eyebrows de sección" }
  mono:     { fontFamily: "JetBrains Mono", fontSize: 13px, lineHeight: 16px, note: "horas, códigos, datos técnicos" }

rounded:
  tag: 6px
  control: 10px     # botones y campos
  card: 16px
  pill: 9999px      # solo estados (Funcionando, En desarrollo)

spacing:
  base: 4px
  section-y: 80px   # 96–120 px en la portada y secciones vitrina
  container: 1152px # max-w-6xl
  gutter: 20px / 32px (móvil / escritorio)

components:
  button-primary:   { bg: brand, text: "#FFFFFF", radius: control, height: 44px (lg 48px), weight: 600, hover: brand-strong, press: "scale(0.97)" }
  button-secondary: { bg: surface-raised, text: ink-strong, border: "1px line", radius: control, hover: "border brand, text brand" }
  button-on-dark:   { bg: on-dark-strong, text: ink-strong, radius: control }
  text-link:        { text: brand, weight: 600, hover: brand-strong }
  card:             { bg: surface-raised, border: "1px line", radius: card, padding: 28px, shadow: none }
  card-featured:    { same: card, shadow: "0 12px 40px -12px rgba(11,26,51,0.18)" }
  chip:             { bg: brand-soft, text: brand-strong, radius: tag, typography: label (sin mayúsculas) }
  status-pill:      { radius: pill, typography: label, success: "bg #E3F4EC, text success", progress: "bg brand-soft, text brand-strong" }
  nav:              { height: 72px, bg: "transparente arriba; surface-raised 80% + blur(16px) + borde line al bajar" }
  input:            { height: 44px, radius: control, border: "1px line", focus: "outline 2px brand" }
  device-frame:     { browser: "barra 36px surface con 3 puntos line", radius: card, border: "1px line" }
---

# Kodeia — DESIGN.md

## 1. Ambiente visual
Kodeia es **software y automatización** para empresas. La interfaz debe sentirse **confiable, segura, moderna, cercana, precisa y premium**: mucho aire, pocos elementos por sección, titulares grandes y apretados, y un solo azul que marca todo lo que se puede tocar. El "producto" son interfaces y flujos, así que en lugar de fotografía se muestran **capturas reales de trabajos dentro de marcos de navegador o celular** y **ilustraciones de interfaz hechas con HTML** (flujos, mensajes, paneles).

**Rasgos clave**
- La página pública va en tema oscuro (clase `.dark`, fondo #070E1B). El panel de administración sigue en tema claro.
- Brillos de color: luces difusas azul (#2450E0 / #6B8EFF) y ámbar detrás del contenido, que se mueven lento. Rejilla técnica tenue que se ilumina bajo el mouse en la portada.
- Degradados permitidos solo en: titulares destacados (`.kd-text-grad`, azul → azul claro), barras de progreso, bordes de luz (`.kd-ring`) y líneas separadoras. Botones, tarjetas y textos de párrafo van en color sólido.
- Superficies de vidrio (`.kd-glass`) para paneles y notificaciones.
- Un solo color de acción (azul Kodeia #2450E0, con resplandor). El ámbar solo como punto, estado "en curso" o detalle (≈2–4 %).
- Titulares en Plus Jakarta Sans 800 con tracking negativo; texto en Inter.
- Íconos de línea (Lucide), nunca emojis.

## 2. Proporción de color
Página pública: 70 % azul noche (#070E1B, #0B1A33, #111C31) · 18 % textos claros · 9 % azul Kodeia y brillos · 3 % ámbar. Panel: proporción clara original.

## 3. Ritmo de la página principal
Portada oscura a pantalla completa (texto a la izquierda, panel de automatización inclinado en 3D a la derecha con notificaciones flotantes) → franja de herramientas en movimiento → Servicios → Productos (Rutek) → Casos y trabajos → Sobre mí → Contacto → Pie. Las secciones se separan con una línea de luz (`.kd-topline`) y brillos distintos.

## 4. Tipografía
- Un titular por sección (h2), precedido de un *eyebrow* en `label` color brand.
- Párrafos máximo ~65 caracteres por línea (`max-w-xl/2xl`).
- En celular la portada baja a 40/46 px.
- Horas, códigos y cifras técnicas en JetBrains Mono.

## 5. Componentes
- **Un solo botón principal por pantalla.** El resto: botón secundario o enlace de texto.
- Áreas táctiles ≥ 44 px.
- Tarjetas con borde de 1 px y radio 16, fondo de vidrio; brillo que sigue al mouse (`.kd-spot`). La destacada lleva borde de luz giratorio (`.kd-ring`).
- Etiquetas (chips) con radio 6; estados (Funcionando, En desarrollo) en pill.
- Menú: enlaces dentro de una píldora de vidrio; transparente sobre la portada, oscuro translúcido con desenfoque al bajar.

## 6. Movimiento
- Transiciones de 200–500 ms, curva suave. Al presionar un botón: `scale(0.97)`; el principal tiene un destello al pasar el mouse.
- Portada: palabras del titular que entran una a una con desenfoque; panel que se inclina con el mouse; pasos que se completan en bucle; notificaciones que flotan.
- Brillos que se desplazan lento (16–20 s); texto destacado con un brillo que lo recorre.
- Aparición suave al hacer scroll (CSS nativo y, si el navegador no lo soporta, con IntersectionObserver).
- Todo se desactiva con `prefers-reduced-motion`. Sin librerías de animación: solo CSS y React.

## 7. Contraste (verificado)
Blanco sobre brand 6.4:1 · brand sobre surface 6.0:1 · ink sobre surface 12.1:1 · ink-muted sobre surface 5.8:1 · on-dark-muted sobre azul noche 7.2:1 · **ámbar sobre blanco 2.0:1 → prohibido como texto**.

## 8. Voz
"Tú" en la web; "usted" en propuestas. Claro, sin tecnicismos, hablando de resultados. **Nunca cifras inventadas**: si falta un dato, va un marcador visible como `[RESULTADO REAL]`.

## 9. Hacer / No hacer
**Hacer:** mucho espacio en blanco · titulares cortos · un mensaje por sección · capturas reales de trabajos · estados honestos ("En desarrollo").
**No hacer:** degradados en botones, tarjetas o párrafos · fondos claros en la página pública · más de un color de acción · ámbar como texto · sombras en todas las tarjetas · emojis · copiar la identidad visual de otras marcas.

## 10. Guía para agentes de IA
"Usa el DESIGN.md de Kodeia: página oscura con fondo #070E1B, brillos difusos azul #2450E0 y ámbar #F2A93B, tarjetas de vidrio rgba(17,28,49,.62) con borde rgba(147,174,255,.14) y radio 16, titulares Plus Jakarta Sans 800 color #F3F6FB con tracking negativo y frase destacada en degradado #6B8EFF → #DCE5FF, texto Inter #D5DDEA, un único botón de acción #2450E0 con resplandor, ámbar solo como detalle, íconos Lucide de línea, áreas táctiles de 44 px y movimiento suave que respeta prefers-reduced-motion."
