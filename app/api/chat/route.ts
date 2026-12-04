import { type NextRequest, NextResponse } from "next/server"
import { hasDb, sql, logActivity } from "@/lib/db"
import { getClientIp } from "@/lib/auth"
import { readJson, safeText } from "@/lib/security"
import { getSiteContent } from "@/lib/content"
import { aiReply, faqReply, type ChatTurn } from "@/lib/kode"
import { sendEmailNotification } from "@/lib/notify"

// Límites del chat (protegen de abusos y controlan el costo de la IA)
const MAX_MSG = 500 // caracteres por mensaje
const MAX_TURNS = 12 // mensajes de historial que se envían a la IA
const PER_10_MIN = 20 // mensajes por persona cada 10 minutos
const PER_DAY = 80 // mensajes por persona al día
const AI_PER_DAY = Number(process.env.KODE_DAILY_AI_LIMIT || 800) // respuestas con IA al día en total

// Respaldo en memoria si no hay base de datos
const memHits = new Map<string, number[]>()

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

async function overLimit(ip: string): Promise<{ blocked: boolean; aiExhausted: boolean }> {
  if (!hasDb()) {
    const now = Date.now()
    const hits = (memHits.get(ip) ?? []).filter((t) => now - t < 86_400_000)
    memHits.set(ip, hits)
    const recent = hits.filter((t) => now - t < 600_000).length
    return { blocked: recent >= PER_10_MIN || hits.length >= PER_DAY, aiExhausted: false }
  }
  const rows = await sql<{ r10: string; rday: string; aiday: string }>(
    `SELECT
       count(*) FILTER (WHERE ip = $1 AND created_at > now() - interval '10 minutes') AS r10,
       count(*) FILTER (WHERE ip = $1 AND created_at > now() - interval '1 day') AS rday,
       count(*) FILTER (WHERE ai AND created_at > now() - interval '1 day') AS aiday
     FROM chat_usage WHERE created_at > now() - interval '1 day'`,
    [ip]
  )
  const r = rows[0]
  return {
    blocked: Number(r?.r10 ?? 0) >= PER_10_MIN || Number(r?.rday ?? 0) >= PER_DAY,
    aiExhausted: Number(r?.aiday ?? 0) >= AI_PER_DAY,
  }
}

async function recordUse(ip: string, ai: boolean) {
  if (!hasDb()) {
    memHits.get(ip)?.push(Date.now())
    return
  }
  await sql("INSERT INTO chat_usage (ip, ai) VALUES ($1, $2)", [ip, ai])
  // limpieza ocasional
  if (Math.random() < 0.02) await sql("DELETE FROM chat_usage WHERE created_at < now() - interval '7 days'")
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 })
    const body = await readJson(request)
    if (!body) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    const ip = getClientIp(request.headers)
    const content = await getSiteContent()

    // ---- Dejar datos (contacto desde el chat) ----
    if (body.type === "lead") {
      if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ success: true })
      const nombre = safeText(body.nombre, 100)
      const contacto = safeText(body.contacto, 160)
      const mensaje = safeText(body.mensaje, 2000)
      if (!nombre || !contacto || !mensaje) {
        return NextResponse.json({ error: "Completa tu nombre, tu contacto y qué necesitas." }, { status: 400 })
      }
      if (!EMAIL_RE.test(contacto) && !PHONE_RE.test(contacto)) {
        return NextResponse.json({ error: "Escribe un correo o un número de WhatsApp válido." }, { status: 400 })
      }
      if (hasDb()) {
        const recent = await sql<{ n: string }>(
          "SELECT count(*) AS n FROM contact_messages WHERE ip = $1 AND created_at > now() - interval '10 minutes'",
          [ip]
        )
        if (Number(recent[0]?.n ?? 0) >= 3) {
          return NextResponse.json({ error: "Ya recibimos tus datos. Intenta de nuevo en unos minutos." }, { status: 429 })
        }
        await sql(
          "INSERT INTO contact_messages (id, nombre, email, mensaje, ip, servicio) VALUES ($1, $2, $3, $4, $5, $6)",
          [crypto.randomUUID(), nombre, contacto, mensaje, ip, "Chat con Kode"]
        )
        await logActivity("mensaje_recibido", `${nombre} <${contacto}> (chat con Kode)`)
      }
      await sendEmailNotification(nombre, contacto, mensaje, "Chat con Kode")
      return NextResponse.json({ success: true })
    }

    // ---- Mensaje de chat ----
    const raw: unknown[] = Array.isArray(body.messages) ? body.messages.slice(-MAX_TURNS) : []
    const history: ChatTurn[] = raw
      .map((m: any) => ({
        role: m?.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: safeText(m?.content, MAX_MSG),
      }))
      .filter((m) => m.content)
    // La conversación debe empezar con el usuario y terminar con el usuario
    while (history.length && history[0].role !== "user") history.shift()
    const last = history[history.length - 1]
    if (!last || last.role !== "user") return NextResponse.json({ error: "Mensaje vacío" }, { status: 400 })

    const { blocked, aiExhausted } = await overLimit(ip)
    if (blocked) {
      return NextResponse.json(
        {
          reply: "Hemos hablado bastante por ahora. Si quieres seguir, escríbele a Andrés por WhatsApp o déjale tus datos.",
          actions: ["lead", "whatsapp"],
        },
        { status: 200 }
      )
    }

    const result = (!aiExhausted && (await aiReply(history, content))) || faqReply(last.content, content)
    await recordUse(ip, result.ai)
    return NextResponse.json({ reply: result.reply, actions: result.actions })
  } catch (error) {
    console.error("Chat error:", error)
    return NextResponse.json({ error: "Kode no pudo responder. Intenta de nuevo." }, { status: 500 })
  }
}
