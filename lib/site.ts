// Datos fijos de la marca. Lo que cambia seguido (textos, WhatsApp, redes) se edita
// en el panel → Configuración → Contenido del sitio.

export const SITE = {
  name: "Kodeia",
  descriptor: "Software y automatización",
  domain: "kodeia.co",
  /** URL pública. En Vercel se puede fijar con NEXT_PUBLIC_SITE_URL. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://kodeia.co"),
  founder: "Robinson Otero",
  region: "Cauca, Colombia",
}

export const RUTEK = {
  name: "Rutek",
  /** Enlace a la página de Rutek. Mientras esté vacío, el botón no se muestra. */
  url: process.env.NEXT_PUBLIC_RUTEK_URL || "",
}
