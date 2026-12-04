"use client"

import { useEffect, useState } from "react"
import { Bot, CheckCircle2, MessageSquareWarning, Plus, Save, Trash2, UserCheck, AlertTriangle, MessagesSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Faq {
  q: string
  a: string
}
interface Settings {
  info: string
  faqs: Faq[]
  openMode: boolean
  dailyLimit: number
}
interface Chat {
  id: string
  page: string
  messages: { role: "user" | "assistant"; content: string }[]
  turns: number
  unanswered: number
  lead: boolean
  created_at: string
  updated_at: string
}
interface Data {
  settings: Settings
  chats: Chat[]
  stats: { total: number; semana: number; sinRespuesta: number; contactos: number; iaHoy: number }
  hasDb: boolean
  hasAi: boolean
  model: string
}

const fmt = (d: string) => new Date(d).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })

export default function KodePage() {
  const [data, setData] = useState<Data | null>(null)
  const [settings, setSettings] = useState<Settings | null>(null)
  const [filter, setFilter] = useState<"todas" | "sin_respuesta" | "contactos">("todas")
  const [open, setOpen] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  async function load(f = filter) {
    try {
      const res = await fetch(`/api/admin/kode?filtro=${f}`)
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || "Error al cargar")
      setData(d)
      setSettings((s) => s ?? d.settings)
      setError("")
    } catch (e: any) {
      setError(e.message)
    }
  }
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function save() {
    if (!settings) return
    setSaving(true)
    setNotice("")
    try {
      const res = await fetch("/api/admin/kode", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || "No se pudo guardar")
      setSettings(d.settings)
      setNotice("Guardado. Kode ya usa esta información.")
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeChat(id: string) {
    if (!confirm("¿Eliminar esta conversación?")) return
    await fetch(`/api/admin/kode?id=${encodeURIComponent(id)}`, { method: "DELETE" })
    load()
  }

  const setFaq = (i: number, k: keyof Faq, v: string) =>
    setSettings((s) => s && { ...s, faqs: s.faqs.map((f, j) => (j === i ? { ...f, [k]: v } : f)) })

  if (!data || !settings) {
    return (
      <div className="flex h-40 items-center justify-center">
        {error ? <p className="text-danger">{error}</p> : <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kode/kode.png" alt="" className="h-20 w-auto" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Kode</h1>
          <p className="mt-1 text-muted-foreground">El asistente virtual de tu página: qué sabe y qué le preguntan</p>
        </div>
      </div>

      {/* Estado */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: MessagesSquare, label: "Conversaciones (7 días)", value: data.stats.semana },
          { icon: UserCheck, label: "Dejaron sus datos", value: data.stats.contactos },
          { icon: MessageSquareWarning, label: "Con preguntas sin responder", value: data.stats.sinRespuesta },
          { icon: Bot, label: "Respuestas con IA hoy", value: `${data.stats.iaHoy} / ${settings.dailyLimit}` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <s.icon className="h-5 w-5 text-brand" />
            <p className="mt-3 text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {!data.hasAi && (
        <div className="mb-6 flex gap-3 rounded-xl border border-[#F5D9A8] bg-[#FFF8EB] p-4 text-sm text-[#7A4B00]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Kode responde solo con preguntas frecuentes (sin IA).</p>
            <p className="mt-1">
              Para que entienda cualquier pregunta: crea una clave en console.anthropic.com, agrégala en Vercel → Settings → Environment Variables con el
              nombre <code className="font-mono">ANTHROPIC_API_KEY</code>, vuelve a publicar y pon un tope de gasto mensual en la consola de Anthropic.
            </p>
          </div>
        </div>
      )}
      {data.hasAi && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#BFE5D3] bg-[#EAF7F0] p-4 text-sm text-success">
          <CheckCircle2 className="h-5 w-5" /> IA activa · modelo {data.model}
        </div>
      )}

      {error && <div className="mb-6 rounded-xl border border-[#F2C8C4] bg-[#FDF1F0] p-4 text-sm text-danger">{error}</div>}

      <Tabs defaultValue="conversaciones">
        <TabsList className="mb-6">
          <TabsTrigger value="conversaciones">Conversaciones</TabsTrigger>
          <TabsTrigger value="conocimiento">Lo que sabe Kode</TabsTrigger>
        </TabsList>

        <TabsContent value="conversaciones">
          <div className="mb-4 inline-flex rounded-xl border border-border bg-card p-1">
            {(
              [
                ["todas", "Todas"],
                ["sin_respuesta", "Sin responder"],
                ["contactos", "Dejaron datos"],
              ] as const
            ).map(([f, label]) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f)
                  load(f)
                }}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                  filter === f ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {data.chats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <MessagesSquare className="mx-auto h-10 w-10 text-brand" />
              <p className="mt-4 font-medium text-foreground">Todavía no hay conversaciones aquí</p>
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {data.chats.map((c) => {
                const first = c.messages.find((m) => m.role === "user")?.content ?? ""
                return (
                  <div key={c.id}>
                    <button onClick={() => setOpen(open === c.id ? null : c.id)} className="flex w-full items-center gap-4 px-6 py-4 text-left hover:bg-muted/40">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">{first || "(sin mensajes)"}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {c.turns} preguntas · {c.page || "inicio"} · {fmt(c.updated_at)}
                        </p>
                      </div>
                      {c.unanswered > 0 && (
                        <span className="rounded-sm bg-[#FFF2DD] px-2 py-0.5 text-xs font-semibold text-[#8A5200]">{c.unanswered} sin responder</span>
                      )}
                      {c.lead && <span className="rounded-sm bg-[#E3F4EC] px-2 py-0.5 text-xs font-semibold text-success">Dejó datos</span>}
                    </button>
                    {open === c.id && (
                      <div className="space-y-2 bg-muted/30 px-6 pb-6 pt-2">
                        {c.messages.map((m, i) => (
                          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                            <p
                              className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-4 py-2 text-sm ${
                                m.role === "user" ? "bg-brand text-white" : "bg-background text-foreground"
                              }`}
                            >
                              {m.content}
                            </p>
                          </div>
                        ))}
                        <Button size="sm" variant="ghost" onClick={() => removeChat(c.id)} className="gap-1.5 text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" /> Eliminar conversación
                        </Button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Las conversaciones se borran solas a los 90 días. No se guarda la IP real de las personas.
          </p>
        </TabsContent>

        <TabsContent value="conocimiento">
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.openMode}
                  onChange={(e) => setSettings({ ...settings, openMode: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#2450E0]"
                />
                <span>
                  <span className="font-semibold text-foreground">Modo abierto: responder preguntas de cualquier tema</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Activado: Kode responde también preguntas generales (de forma breve) y, cuando aplica, las relaciona con Kodeia. Desactivado: solo
                    habla de Kodeia. Solo funciona con la IA activa.
                  </span>
                </span>
              </label>
              <div className="mt-5 max-w-xs">
                <label className="text-sm font-medium text-foreground">Tope de respuestas con IA al día</label>
                <Input
                  type="number"
                  min={0}
                  max={5000}
                  value={settings.dailyLimit}
                  onChange={(e) => setSettings({ ...settings, dailyLimit: Number(e.target.value) })}
                  className="mt-1.5"
                />
                <p className="mt-1 text-xs text-muted-foreground">Al llegar al tope, Kode sigue respondiendo con las preguntas frecuentes.</p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <label className="font-semibold text-foreground">Información para Kode</label>
              <p className="mt-1 text-sm text-muted-foreground">
                Todo lo que quieras que sepa: horarios, cómo trabajas, formas de pago, qué incluye cada servicio, rangos de precio si decides
                compartirlos… Escríbelo como se lo explicarías a una persona.
              </p>
              <Textarea
                rows={8}
                value={settings.info}
                onChange={(e) => setSettings({ ...settings, info: e.target.value })}
                placeholder="Ej.: Atiendo de lunes a sábado. Las páginas web incluyen dominio y hosting el primer año. Recibo pagos por transferencia o Nequi…"
                className="mt-3"
              />
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Preguntas frecuentes</p>
                  <p className="mt-1 text-sm text-muted-foreground">Kode responde con estas palabras exactas (también funcionan sin IA).</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSettings({ ...settings, faqs: [...settings.faqs, { q: "", a: "" }] })}
                  className="gap-1.5"
                >
                  <Plus className="h-4 w-4" /> Agregar
                </Button>
              </div>
              <div className="mt-4 space-y-4">
                {settings.faqs.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay preguntas. Agrega la primera.</p>}
                {settings.faqs.map((f, i) => (
                  <div key={i} className="rounded-lg border border-border p-4">
                    <Input value={f.q} onChange={(e) => setFaq(i, "q", e.target.value)} placeholder="Pregunta (ej.: ¿Hacen tiendas en línea?)" />
                    <Textarea rows={3} value={f.a} onChange={(e) => setFaq(i, "a", e.target.value)} placeholder="Respuesta de Kode" className="mt-2" />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSettings({ ...settings, faqs: settings.faqs.filter((_, j) => j !== i) })}
                      className="mt-2 gap-1.5 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" /> Quitar
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button onClick={save} disabled={saving || !data.hasDb} className="gap-1.5">
                <Save className="h-4 w-4" /> {saving ? "Guardando…" : "Guardar"}
              </Button>
              {notice && <p className="text-sm text-success">{notice}</p>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
