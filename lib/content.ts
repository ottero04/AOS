import { getSetting, setSetting, hasDb } from "./db"

// Textos y datos editables desde el panel → Configuración → Contenido del sitio.
// Si la base de datos no responde, la página usa estos valores por defecto.
export interface SiteContent {
  heroTitle: string
  heroHighlight: string
  heroSubtitle: string
  whatsappNumber: string
  whatsappMessage: string
  email: string
  location: string
  aboutPhotoUrl: string
  facebookUrl: string
  instagramUrl: string
  tiktokUrl: string
  xUrl: string
}

export const DEFAULT_CONTENT: SiteContent = {
  heroTitle: "Menos trabajo repetitivo,",
  heroHighlight: "más tiempo para tu negocio.",
  heroSubtitle:
    "Páginas web, automatización de procesos y software a medida para empresas del Cauca y de toda Colombia. Te explico todo claro y sin tecnicismos.",
  whatsappNumber: "573177300185",
  whatsappMessage: "Hola, vi la página de Kodeia y quiero hablar sobre un proyecto.",
  email: "aosoftware.contacto@gmail.com",
  location: "Cauca, Colombia",
  aboutPhotoUrl: "",
  facebookUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  xUrl: "",
}

// Textos de la marca anterior que se reemplazan una sola vez por los de Kodeia
const OLD_BRAND = /\bAOS\b|AOteSoft|AOS Flow/i
const REBRAND_FIELDS: (keyof SiteContent)[] = ["heroTitle", "heroHighlight", "heroSubtitle", "whatsappMessage"]
const OLD_DEFAULTS = new Set([
  "Software y automatización",
  "que hacen crecer tu empresa",
  "Soluciones Tecnologicas",
  "para tu Negocio",
  "Hola, estoy interesado en crear una página web y quisiera recibir una cotización",
])

let rebrandChecked = false

async function rebrandSavedContent(saved: Partial<SiteContent>): Promise<Partial<SiteContent>> {
  if (rebrandChecked) return saved
  rebrandChecked = true
  const done = await getSetting<{ at: string }>("kodeia_rebrand")
  if (done) return saved
  const next = { ...saved }
  let changed = false
  for (const f of REBRAND_FIELDS) {
    const v = next[f]
    if (typeof v === "string" && (OLD_BRAND.test(v) || OLD_DEFAULTS.has(v.trim()) || v.startsWith("Diseñamos plataformas web y flujos"))) {
      next[f] = DEFAULT_CONTENT[f]
      changed = true
    }
  }
  if (changed) await setSetting("site_content", next)
  await setSetting("kodeia_rebrand", { at: new Date().toISOString(), changed })
  return next
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!hasDb()) return DEFAULT_CONTENT
  try {
    let saved = (await getSetting<Partial<SiteContent>>("site_content")) ?? {}
    saved = await rebrandSavedContent(saved)
    return { ...DEFAULT_CONTENT, ...saved }
  } catch (e) {
    console.error("site content error", e)
    return DEFAULT_CONTENT
  }
}

export function whatsappUrl(content: SiteContent, message?: string): string {
  const number = content.whatsappNumber.replace(/\D/g, "")
  return `https://wa.me/${number}?text=${encodeURIComponent(message ?? content.whatsappMessage)}`
}

export const CATEGORY_LABELS: Record<string, string> = {
  correo: "Correo y documentos",
  informes: "Informes",
  documentos: "Documentos",
  notificaciones: "Notificaciones y recordatorios",
  otro: "Automatización",
}

// ---------------- Casos de éxito ----------------
// Salen del panel → Automatizaciones. Solo se publican los que tienen
// "Mostrar como caso" + "Tengo permiso del cliente" y al menos el problema.

export interface SuccessCase {
  id: string
  title: string
  client: string
  category: string
  problem: string
  solution: string
  result: string
}

export async function getSuccessCases(): Promise<SuccessCase[]> {
  if (!hasDb()) return []
  try {
    const { sql } = await import("./db")
    const rows = await sql<any>(
      `SELECT id, public_title, case_client, category, case_problem, case_solution, case_result
       FROM automations
       WHERE is_public = true AND client_permission = true AND public_title <> '' AND case_problem <> ''
       ORDER BY updated_at DESC LIMIT 6`
    )
    return rows.map((r) => ({
      id: r.id,
      title: r.public_title,
      client: r.case_client,
      category: r.category,
      problem: r.case_problem,
      solution: r.case_solution,
      result: r.case_result,
    }))
  } catch (e) {
    console.error("success cases error", e)
    return []
  }
}
