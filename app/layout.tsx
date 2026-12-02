import type { Metadata, Viewport } from "next"
import { Analytics } from "@vercel/analytics/next"
// Fuentes alojadas en el propio sitio (no se piden a Google en cada visita)
import "@fontsource-variable/inter"
import "@fontsource-variable/plus-jakarta-sans"
import "@fontsource-variable/jetbrains-mono"
import "./globals.css"
import { SITE } from "@/lib/site"

const description =
  "Kodeia crea páginas web, automatiza procesos y desarrolla software a medida para empresas en Colombia. Menos trabajo repetitivo, más tiempo para tu negocio."

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · ${SITE.descriptor}`, template: `%s · ${SITE.name}` },
  description,
  applicationName: SITE.name,
  keywords: [
    "Kodeia",
    "software a medida",
    "automatización de procesos",
    "páginas web",
    "desarrollo web",
    "automatización de informes",
    "Cauca",
    "Popayán",
    "Colombia",
  ],
  authors: [{ name: SITE.founder }],
  creator: SITE.name,
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: SITE.name,
    title: `${SITE.name} · ${SITE.descriptor}`,
    description,
  },
  twitter: { card: "summary_large_image", title: `${SITE.name} · ${SITE.descriptor}`, description },
}

export const viewport: Viewport = {
  themeColor: "#F6F8FB",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO" data-scroll-behavior="smooth">
      <body className="font-sans text-body antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
