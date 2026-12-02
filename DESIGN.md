---
version: 1.0
name: Kodeia
description: Software y automatización. Interfaz clara, precisa y premium para una empresa de software del Cauca (Colombia). Fondos claros amplios, un solo azul de acción, titulares grandes y apretados, secciones que alternan claro y azul noche. Sin degradados.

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
  # tema oscuro (preparado, no activo)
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
- Fondos claros dominantes; las secciones "premium" van en azul noche a todo el ancho. El cambio de color separa las secciones: no hacen falta líneas.
- Un solo color de acción (azul Kodeia). El ámbar solo aparece como punto o detalle mínimo (≈2 %).
- Sin degradados, sin texturas, sin sombras salvo en la tarjeta destacada.
- Titulares en Plus Jakarta Sans 800 con tracking negativo; texto en Inter.
- Íconos de línea (Lucide), nunca emojis.

## 2. Proporción de color
70 % fondos claros (surface, surface-raised) · 20 % azul noche y textos · 8 % azul Kodeia · 2 % ámbar.

## 3. Ritmo de la página principal
Portada clara (a pantalla completa) → Servicios (blanco) → Productos (azul noche) → Casos y trabajos (claro) → Sobre mí (blanco) → Contacto (claro) → Pie (azul noche).

## 4. Tipografía
- Un titular por sección (h2), precedido de un *eyebrow* en `label` color brand.
- Párrafos máximo ~65 caracteres por línea (`max-w-xl/2xl`).
- En celular la portada baja a 40/46 px.
- Horas, códigos y cifras técnicas en JetBrains Mono.

## 5. Componentes
- **Un solo botón principal por pantalla.** El resto: botón secundario o enlace de texto.
- Áreas táctiles ≥ 44 px.
- Tarjetas con borde de 1 px y radio 16; sombra solo si es la destacada.
- Etiquetas (chips) con radio 6; estados (Funcionando, En desarrollo) en pill.
- Menú: transparente sobre la portada, translúcido con desenfoque al bajar.

## 6. Movimiento
- Transiciones de 200–300 ms, curva suave. Al presionar un botón: `scale(0.97)`.
- Aparición suave al hacer scroll (sube 12 px y aparece). Todo se desactiva con `prefers-reduced-motion`.

## 7. Contraste (verificado)
Blanco sobre brand 6.4:1 · brand sobre surface 6.0:1 · ink sobre surface 12.1:1 · ink-muted sobre surface 5.8:1 · on-dark-muted sobre azul noche 7.2:1 · **ámbar sobre blanco 2.0:1 → prohibido como texto**.

## 8. Voz
"Tú" en la web; "usted" en propuestas. Claro, sin tecnicismos, hablando de resultados. **Nunca cifras inventadas**: si falta un dato, va un marcador visible como `[RESULTADO REAL]`.

## 9. Hacer / No hacer
**Hacer:** mucho espacio en blanco · titulares cortos · un mensaje por sección · capturas reales de trabajos · estados honestos ("En desarrollo").
**No hacer:** degradados · más de un color de acción · ámbar como texto · sombras en todas las tarjetas · emojis · copiar la identidad visual de otras marcas.

## 10. Guía para agentes de IA
"Usa el DESIGN.md de Kodeia: fondo #F6F8FB, tarjetas blancas con borde #E1E6EF y radio 16, titulares Plus Jakarta Sans 800 color #0B1A33 con tracking negativo, texto Inter #24324A, un único color de acción #2450E0 (hover #1A3BAE), punto ámbar #F2A93B solo como detalle, secciones premium en #0B1A33. Sin degradados, íconos Lucide de línea, áreas táctiles de 44 px."
