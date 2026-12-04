import { type NextRequest, NextResponse } from "next/server"
import { hasDb, sql, logActivity } from "@/lib/db"
import { getClientIp } from "@/lib/auth"
import { readJson, safeText } from "@/lib/security"
import { getSiteContent, getSuccessCases } from "@/lib/content"
import { getPublishedProjects } from "@/lib/projects"
import { aiReply, faqReply, getKodeSettings, hashIp, type ChatTurn } from "@/lib/kode"
import { sendEmailNotification } from "@/lib/notify"

// Límites del chat (protegen de abusos y controlan el costo de la IA)
const MAX_MSG = 500 // caracteres por mensaje
const MAX_TURNS = 12 // mensajes de historial que se envían a la IA
const PER_10_MIN = 20 // mensajes por persona cada 10 minutos
const PER_DAY = 80 // mensajes por persona al día
const SESSION_RE = /^[a-zA-Z0-9-]{8,64}$/

const memHits = new Map<string, number[]>() // respaldo si no hay base de datos

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

async function usage(ip: string, aiLimit: number): Promise<{ blocked: boolean; aiExhausted: boolean }> {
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
       count(*) FILTER (WHERE ip = $1) AS rday,
       count(*) FILTER (WHERE ai) AS aiday
     FROM chat_usage WHERE created_at > now() - interval '1 day'`,
    [ip]
  )
  const r = rows[0]
  return {
    blocked: Number(r?.r10 ?? 0) >= PER_10_MIN || Number(r?.rday ?? 0) >= PER_DAY,
    aiExhausted: Number(r?.aiday ?? 0) >= aiLimit,
  }
}

async function recordUse(ip: string, ai: boolean) {
  if (!hasDb()) {
    memHits.get(ip)?.push(Date.now())
    return
  }
  await sql("INSERT INTO chat_usage (ip, ai) VALUES ($1, $2)", [ip, ai])
  if (Math.random() < 0.02) {
    await sql("DELETE FROM chat_usage WHERE created_at < now() - interval '7 days'")
    await sql("DELETE FROM kode_chats WHERE updated_at < now() - interval '90 days'")
  }
}

async function saveChat(sessionId: string, ip: string, page: string, messages: ChatTurn[], unanswered: boolean, lead = false) {
  if (!hasDb() || !SESSION_RE.test(sessionId)) return
  const msgs = JSON.stringify(messages.slice(-40))
  await sql(
    `INSERT INTO kode_chats (id, ip_hash, page, messages, turns, unanswered, lead)
     VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET
       messages = EXCLUDED.messages,
       turns = EXCLUDED.turns,
       page = EXCLUDED.page,
       unanswered = kode_chats.unanswered + $6,
       lead = kode_chats.lead OR $7,
       updated_at = now()`,
    [sessionId, hashIp(ip), page, msgs, messages.filter((m) => m.role === "user").length, unanswered ? 1 : 0, lead]
  )
}

async function cards(actions: string[]) {
  const out: Record<string, unknown> = {}
  if (actions.includes("works")) {
    const works = await getPublishedProjects().catch(() => [])
    const list = [...works.filter((w) => w.featured), ...works.filter((w) => !w.featured)].slice(0, 4)
    if (list.length) out.works = list.map((w) => ({ id: w.id, title: w.title, text: w.shortDescription.slice(0, 90), image: w.mainImage }))
  }
  if (actions.includes("cases")) {
    const cases = await getSuccessCases().catch(() => [])
    if (cases.length) out.cases = cases.slice(0, 2).map((c) => ({ title: c.title, problem: c.problem.slice(0, 140), result: c.result.slice(0, 140) }))
  }
  return out
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

export async function POST(request: NextRequest) {
  try {
    if (!sameOrigin(request)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 })
    const body = await readJson(request)
    if (!body) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    const ip = getClientIp(request.headers)
    const sessionId = safeText(body.sessionId, 64)
    const page = safeText(body.page, 40)

    // ---- Datos de contacto (cotizador del chat) ----
    if (body.type === "lead") {
      if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ success: true })
      const nombre = safeText(body.nombre, 100)
      const contacto = safeText(body.contacto, 160)
      const mensaje = safeText(body.mensaje, 3000)
      if (!nombre || !contacto || !mensaje) {
        return NextResponse.json({ error: "Faltan datos: nombre, contacto y qué necesitas." }, { status: 400 })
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
        if (SESSION_RE.test(sessionId)) await sql("UPDATE kode_chats SET lead = true, updated_at = now() WHERE id = $1", [sessionId])
      }
      await sendEmailNotification(nombre, contacto, mensaje, "Chat con Kode")
      return NextResponse.json({ success: true })
    }

    // ---- Mensaje de chat ----
    const raw: unknown[] = Array.isArray(body.messages) ? body.messages.slice(-30) : []
    const all: ChatTurn[] = raw
      .map((m: any) => ({
        role: m?.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: safeText(m?.content, m?.role === "assistant" ? 1500 : MAX_MSG),
      }))
      .filter((m) => m.content)
    const history = all.slice(-MAX_TURNS)
    while (history.length && history[0].role !== "user") history.shift()
    const last = history[history.length - 1]
    if (!last || last.role !== "user") return NextResponse.json({ error: "Mensaje vacío" }, { status: 400 })

    const [content, settings] = await Promise.all([getSiteContent(), getKodeSettings()])
    const { blocked, aiExhausted } = await usage(ip, settings.dailyLimit)
    if (blocked) {
      return NextResponse.json({
        reply: "Hemos hablado bastante por ahora. Si quieres seguir, escríbele a Andrés por WhatsApp o déjale tus datos.",
        actions: ["lead", "whatsapp"],
      })
    }

    const result = (!aiExhausted && (await aiReply(history, content, settings, page))) || faqReply(last.content, content, settings)
    await recordUse(ip, result.ai)
    const extra = await cards(result.actions)
    const actions = result.actions.filter((a) => (a !== "works" || extra.works) && (a !== "cases" || extra.cases))
    await saveChat(sessionId, ip, page, [...all, { role: "assistant", content: result.reply }], result.unanswered).catch((e) =>
      console.error("Kode: no se guardó la conversación", e)
    )
    return NextResponse.json({ reply: result.reply, actions, ...extra })
  } catch (error) {
    console.error("Chat error:", error)
    return NextResponse.json({ error: "Kode no pudo responder. Intenta de nuevo." }, { status: 500 })
  }
}
