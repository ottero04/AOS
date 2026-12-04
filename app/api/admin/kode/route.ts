import { NextResponse } from "next/server"
import { hasDb, setSetting, sql, logActivity } from "@/lib/db"
import { requireAdmin, readJson, safeText } from "@/lib/security"
import { getKodeSettings, type KodeSettings } from "@/lib/kode"

export async function GET(request: Request) {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const settings = await getKodeSettings()
  const url = new URL(request.url)
  const filter = url.searchParams.get("filtro") || "todas"
  let chats: unknown[] = []
  let stats = { total: 0, semana: 0, sinRespuesta: 0, contactos: 0, iaHoy: 0 }
  if (hasDb()) {
    const where = filter === "sin_respuesta" ? "WHERE unanswered > 0" : filter === "contactos" ? "WHERE lead" : ""
    chats = await sql(
      `SELECT id, page, messages, turns, unanswered, lead, created_at, updated_at FROM kode_chats ${where} ORDER BY updated_at DESC LIMIT 60`
    )
    const s = await sql<any>(
      `SELECT count(*) AS total,
              count(*) FILTER (WHERE created_at > now() - interval '7 days') AS semana,
              count(*) FILTER (WHERE unanswered > 0) AS sin_respuesta,
              count(*) FILTER (WHERE lead) AS contactos
       FROM kode_chats`
    )
    const ia = await sql<any>("SELECT count(*) AS n FROM chat_usage WHERE ai AND created_at > now() - interval '1 day'")
    stats = {
      total: Number(s[0]?.total ?? 0),
      semana: Number(s[0]?.semana ?? 0),
      sinRespuesta: Number(s[0]?.sin_respuesta ?? 0),
      contactos: Number(s[0]?.contactos ?? 0),
      iaHoy: Number(ia[0]?.n ?? 0),
    }
  }
  return NextResponse.json({
    settings,
    chats,
    stats,
    hasDb: hasDb(),
    hasAi: Boolean(process.env.ANTHROPIC_API_KEY),
    model: process.env.KODE_MODEL || "claude-haiku-5-5",
  })
}

export async function PUT(request: Request) {
  const denied = await requireAdmin(request)
  if (denied) return denied
  if (!hasDb()) return NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 })
  const b = await readJson(request)
  if (!b) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  const faqs = Array.isArray(b.faqs)
    ? b.faqs
        .slice(0, 40)
        .map((f: any) => ({ q: safeText(f?.q, 200), a: safeText(f?.a, 800) }))
        .filter((f: { q: string; a: string }) => f.q && f.a)
    : []
  const limit = Math.round(Number(b.dailyLimit))
  const settings: KodeSettings = {
    info: safeText(b.info, 6000),
    faqs,
    openMode: Boolean(b.openMode),
    dailyLimit: Number.isFinite(limit) ? Math.min(5000, Math.max(0, limit)) : 800,
  }
  await setSetting("kode", settings)
  await logActivity("kode_actualizado", `${faqs.length} preguntas frecuentes`)
  return NextResponse.json({ success: true, settings })
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin(request)
  if (denied) return denied
  if (!hasDb()) return NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 })
  const id = new URL(request.url).searchParams.get("id") || ""
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(id)) return NextResponse.json({ error: "Id inválido" }, { status: 400 })
  await sql("DELETE FROM kode_chats WHERE id = $1", [id])
  return NextResponse.json({ success: true })
}
