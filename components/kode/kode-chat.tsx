"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowUp, CheckCircle2, Loader2, MessageCircle, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Mood = "reposo" | "saludo" | "escuchando" | "pensando" | "pulgar"
type Action = "lead" | "whatsapp"
interface Msg {
  role: "user" | "assistant"
  content: string
  actions?: Action[]
}

const QUICK = ["¿Qué servicios ofrecen?", "¿Cuánto cuesta una página web?", "¿Cómo funciona una automatización?", "Quiero cotizar"]
const GREETING: Msg = {
  role: "assistant",
  content: "¡Hola! Soy Kode, el asistente virtual de Kodeia. Te cuento sobre páginas web, automatizaciones y software a medida. ¿En qué te ayudo?",
}

/** Animación de Kode según su estado. Si la persona prefiere menos movimiento, se muestra quieto. */
function KodeSprite({ mood, className, alt = "" }: { mood: Mood; className?: string; alt?: string }) {
  const [still, setStill] = useState(false)
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }, [])
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={still ? "/kode/kode.png" : `/kode/${mood}.webp`} alt={alt} className={className} draggable={false} />
}

export function KodeChat({ whatsappUrl }: { whatsappUrl: string }) {
  const [open, setOpen] = useState(false)
  const [mood, setMood] = useState<Mood>("reposo")
  const [nudge, setNudge] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([GREETING])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [lead, setLead] = useState<"closed" | "open" | "sending" | "sent">("closed")
  const [leadError, setLeadError] = useState("")
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const flash = useCallback((m: Mood, ms: number) => {
    clearTimeout(moodTimer.current)
    setMood(m)
    moodTimer.current = setTimeout(() => setMood("reposo"), ms)
  }, [])

  // Precarga las demás animaciones cuando la página ya cargó (así no parpadean al cambiar)
  useEffect(() => {
    const t = setTimeout(() => {
      for (const m of ["saludo", "escuchando", "pensando", "pulgar"]) new Image().src = `/kode/${m}.webp`
    }, 3500)
    return () => clearTimeout(t)
  }, [])

  // Globo "¿Te ayudo?" una vez por visita
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem("kode-nudge") === "1"
    } catch {}
    if (seen) return
    const t = setTimeout(() => {
      setNudge(true)
      flash("saludo", 4000)
      try {
        sessionStorage.setItem("kode-nudge", "1")
      } catch {}
    }, 6000)
    return () => clearTimeout(t)
  }, [flash])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, loading, lead])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  function toggle() {
    setNudge(false)
    setOpen((o) => {
      if (!o) {
        flash("saludo", 4000)
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250)
      }
      return !o
    })
  }

  async function send(text: string) {
    const content = text.trim().slice(0, 500)
    if (!content || loading) return
    const next = [...messages, { role: "user" as const, content }]
    setMessages(next)
    setInput("")
    setLoading(true)
    clearTimeout(moodTimer.current)
    setMood("pensando")
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => m !== GREETING).map(({ role, content }) => ({ role, content })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      const reply: string = data.reply || data.error || "No pude responder ahora. Intenta de nuevo."
      setMessages((m) => [...m, { role: "assistant", content: reply, actions: data.actions }])
      if (Array.isArray(data.actions) && data.actions.includes("lead")) flash("pulgar", 3500)
      else setMood("reposo")
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Parece que hay un problema de conexión. Intenta de nuevo en un momento." }])
      setMood("reposo")
    } finally {
      setLoading(false)
    }
  }

  async function submitLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setLead("sending")
    setLeadError("")
    setMood("pensando")
    const resumen = messages
      .filter((m) => m.role === "user")
      .map((m) => `- ${m.content}`)
      .join("\n")
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lead",
          nombre: f.get("nombre"),
          contacto: f.get("contacto"),
          mensaje: `${f.get("mensaje")}${resumen ? `\n\nLo que preguntó en el chat:\n${resumen}` : ""}`,
          website: f.get("website"),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "No se pudo enviar")
      setLead("sent")
      flash("pulgar", 5000)
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "¡Listo! Ya le llegaron tus datos a Andrés. Te contactará pronto. ¿Te ayudo con algo más mientras tanto?" },
      ])
    } catch (err) {
      setLead("open")
      setLeadError(err instanceof Error ? err.message : "No se pudo enviar")
      setMood("reposo")
    }
  }

  return (
    <div className="dark">
      {/* Botón flotante: Kode */}
      <div className="fixed bottom-3 right-3 z-[60] flex items-end gap-2 sm:bottom-5 sm:right-5">
        {nudge && !open && (
          <button
            onClick={toggle}
            className="kd-pop mb-16 max-w-[190px] rounded-2xl rounded-br-sm border border-[#6B8EFF]/30 bg-surface-raised/95 px-4 py-3 text-left text-small text-ink-strong shadow-2xl backdrop-blur"
          >
            <span className="font-semibold">¡Hola! Soy Kode.</span> ¿Te ayudo con tu proyecto?
          </button>
        )}
        <button
          onClick={toggle}
          aria-label={open ? "Cerrar el chat con Kode" : "Abrir el chat con Kode, el asistente de Kodeia"}
          aria-expanded={open}
          className="group relative flex size-[88px] items-end justify-center sm:size-[104px]"
        >
          <span className="absolute inset-x-3 bottom-1 h-5 rounded-full bg-brand-fill/60 blur-xl transition-opacity group-hover:opacity-100" aria-hidden />
          {open ? (
            <span className="relative mb-3 flex size-14 items-center justify-center rounded-full border border-white/15 bg-night-2 text-ink-strong shadow-2xl">
              <X className="size-6" />
            </span>
          ) : (
            <KodeSprite
              mood={mood}
              className="relative h-full w-auto drop-shadow-[0_12px_24px_rgba(36,80,224,0.55)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
            />
          )}
        </button>
      </div>

      {/* Ventana del chat */}
      {open && (
        <section
          role="dialog"
          aria-label="Chat con Kode"
          className="kd-pop fixed inset-x-2 bottom-[100px] z-[60] flex max-h-[min(640px,calc(100svh-120px))] flex-col overflow-hidden rounded-xl border border-[#6B8EFF]/20 bg-[#0A1426] text-ink shadow-[0_40px_120px_-30px_rgba(36,80,224,0.8)] sm:inset-x-auto sm:right-5 sm:bottom-[128px] sm:w-[390px]"
        >
          {/* Encabezado con Kode animado */}
          <header className="relative flex items-center gap-3 overflow-hidden border-b border-white/[0.07] px-4 pt-3 pb-2">
            <div className="kd-glow left-0 top-0 h-32 w-40 bg-brand-fill opacity-40" aria-hidden />
            <KodeSprite mood={mood} alt="Kode" className="relative -mb-2 h-[92px] w-auto" />
            <div className="relative min-w-0 flex-1">
              <p className="font-display text-h3 font-extrabold leading-tight text-ink-strong">Kode</p>
              <p className="text-small text-ink-muted">Asistente virtual de Kodeia</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-label font-semibold text-success">
                <span className="size-1.5 rounded-full bg-success" /> En línea
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar el chat"
              className="relative flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.06] hover:text-ink-strong"
            >
              <X className="size-5" />
            </button>
          </header>

          {/* Mensajes */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                <p
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-small leading-relaxed",
                    m.role === "user"
                      ? "rounded-br-sm bg-brand-fill text-white"
                      : "rounded-bl-sm border border-white/[0.07] bg-surface-raised/80 text-ink-strong"
                  )}
                >
                  {m.content}
                </p>
                {m.role === "assistant" && m.actions && m.actions.length > 0 && i === messages.length - 1 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.actions.includes("lead") && lead !== "sent" && (
                      <button
                        onClick={() => setLead("open")}
                        className="rounded-full bg-brand-fill px-4 py-2 text-small font-semibold text-white hover:bg-brand-fill-hover"
                      >
                        Dejar mis datos
                      </button>
                    )}
                    {m.actions.includes("whatsapp") && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-small font-semibold text-ink-strong hover:bg-white/[0.06]"
                      >
                        <MessageCircle className="size-4" /> WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-small text-ink-muted">
                <span className="kd-typing flex gap-1 rounded-2xl rounded-bl-sm border border-white/[0.07] bg-surface-raised/80 px-4 py-3 text-[#93AEFF]">
                  <span />
                  <span />
                  <span />
                </span>
                Kode está pensando…
              </div>
            )}

            {/* Formulario para dejar datos */}
            {(lead === "open" || lead === "sending") && (
              <form onSubmit={submitLead} className="space-y-2.5 rounded-xl border border-[#6B8EFF]/25 bg-brand-fill/10 p-4">
                <p className="text-small font-semibold text-ink-strong">Déjale tus datos a Andrés</p>
                <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                <input name="nombre" required maxLength={100} placeholder="Tu nombre" className="kode-in" autoComplete="name" />
                <input name="contacto" required maxLength={160} placeholder="Correo o WhatsApp" className="kode-in" autoComplete="email" />
                <textarea name="mensaje" required maxLength={1000} rows={3} placeholder="¿Qué necesitas?" className="kode-in resize-none" />
                {leadError && <p className="text-small text-danger">{leadError}</p>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={lead === "sending"}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-fill py-2.5 text-small font-semibold text-white hover:bg-brand-fill-hover disabled:opacity-60"
                  >
                    {lead === "sending" ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    Enviar
                  </button>
                  <button type="button" onClick={() => setLead("closed")} className="rounded-lg px-3 text-small text-ink-muted hover:text-ink-strong">
                    Cancelar
                  </button>
                </div>
                <p className="text-[12px] leading-snug text-ink-muted">Solo se usan para responderte sobre tu proyecto.</p>
              </form>
            )}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-[#6B8EFF]/30 bg-brand-fill/10 px-3.5 py-2 text-left text-small font-medium text-[#C9D6FF] hover:border-[#6B8EFF]/60 hover:bg-brand-fill/20"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Caja de texto */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-center gap-2 border-t border-white/[0.07] p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                if (!loading) {
                  clearTimeout(moodTimer.current)
                  setMood(e.target.value ? "escuchando" : "reposo")
                }
              }}
              onBlur={() => !loading && setMood((m) => (m === "escuchando" ? "reposo" : m))}
              maxLength={500}
              placeholder="Escribe tu pregunta…"
              aria-label="Escribe tu pregunta para Kode"
              className="kode-in flex-1"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Enviar pregunta"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-fill text-white transition hover:bg-brand-fill-hover disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
          <p className="px-4 pb-2 text-center text-[11px] text-ink-muted">Kode es un asistente virtual y puede equivocarse.</p>
        </section>
      )}
    </div>
  )
}
