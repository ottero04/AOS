"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUp, ArrowUpRight, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Mood = "reposo" | "saludo" | "escuchando" | "pensando" | "pulgar" | "explicando"
type Action = "lead" | "whatsapp" | "works" | "cases"
interface Work {
  id: string
  title: string
  text: string
  image: string
}
interface Case {
  title: string
  problem: string
  result: string
}
interface Msg {
  role: "user" | "assistant"
  content: string
  actions?: Action[]
  works?: Work[]
  cases?: Case[]
  chips?: string[]
  local?: boolean // mensajes del cotizador o avisos: no se envían a la IA
}
interface WizardState {
  step: number
  answers: Record<string, string>
}
type Page = "inicio" | "trabajos" | "proyecto"

const QUICK = ["¿Qué servicios ofrecen?", "¿Cuánto cuesta una página web?", "¿Cómo funciona una automatización?", "Quiero cotizar"]
const GREETING: Msg = {
  role: "assistant",
  local: true,
  content: "¡Hola! Soy Kode, el asistente virtual de Kodeia. Pregúntame lo que quieras: páginas web, automatizaciones, software… o cualquier duda que tengas.",
}
const CANCEL = "Cancelar"
const STEPS: { key: string; ask: string; chips?: string[] }[] = [
  { key: "negocio", ask: "¿Qué tipo de negocio tienes?", chips: ["Comercio o tienda", "Servicios profesionales", "Salud", "Transporte o CDA", "Educación", "Otro"] },
  { key: "necesidad", ask: "¿Qué necesitas?", chips: ["Página web", "Automatizar tareas", "Software a medida", "No estoy seguro"] },
  { key: "detalle", ask: "Cuéntame en pocas palabras qué te gustaría lograr." },
  { key: "urgencia", ask: "¿Para cuándo lo necesitas?", chips: ["Lo antes posible", "Este mes", "Sin afán"] },
  { key: "nombre", ask: "¿Cuál es tu nombre?" },
  { key: "contacto", ask: "¿A qué correo o número de WhatsApp te contacta Andrés?" },
]
const LABELS: Record<string, string> = {
  negocio: "Tipo de negocio",
  necesidad: "Necesita",
  detalle: "Lo que quiere lograr",
  urgencia: "Para cuándo",
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

const SECTION_NUDGES: Record<string, { text: string; msg: Msg }> = {
  servicios: {
    text: "¿No sabes cuál servicio necesitas? Te ayudo a elegir.",
    msg: {
      role: "assistant",
      local: true,
      content: "¡Te ayudo a elegir! Cuéntame qué te gustaría mejorar en tu negocio y te digo qué te conviene.",
      chips: ["Quiero más clientes", "Pierdo tiempo en tareas repetitivas", "Necesito un sistema para mi negocio"],
    },
  },
  productos: {
    text: "¿Tienes un CDA? Te aviso cuando Rutek esté listo.",
    msg: {
      role: "assistant",
      local: true,
      content:
        "Rutek le recordará a los clientes de tu CDA el vencimiento de su técnico-mecánica por WhatsApp. Está en desarrollo: si me dejas tus datos, Andrés te avisa apenas esté listo.",
      actions: ["lead"],
    },
  },
  casos: {
    text: "¿Quieres algo parecido para tu negocio?",
    msg: {
      role: "assistant",
      local: true,
      content: "Si alguno de estos trabajos se parece a lo que necesitas, cuéntame y te ayudo a cotizar algo similar.",
      actions: ["lead"],
    },
  },
  trabajos: {
    text: "¿Te gustó algún trabajo? Te cotizo algo parecido.",
    msg: {
      role: "assistant",
      local: true,
      content: "¿Te gustó alguno? Cuéntame cuál y qué tipo de negocio tienes, y Andrés te prepara una cotización para algo parecido.",
      actions: ["lead"],
    },
  },
}

const ss = {
  get<T>(k: string): T | null {
    try {
      const v = sessionStorage.getItem(k)
      return v ? (JSON.parse(v) as T) : null
    } catch {
      return null
    }
  },
  set(k: string, v: unknown) {
    try {
      sessionStorage.setItem(k, JSON.stringify(v))
    } catch {}
  },
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`

function KodeSprite({ mood, className, alt = "" }: { mood: Mood; className?: string; alt?: string }) {
  const [still, setStill] = useState(false)
  useEffect(() => setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), [])
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={still ? "/kode/kode.png" : `/kode/${mood}.webp`} alt={alt} className={className} draggable={false} />
}

export function KodeChat({ whatsappNumber, page = "inicio" }: { whatsappNumber: string; page?: Page }) {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [mood, setMood] = useState<Mood>("reposo")
  const [nudge, setNudge] = useState<{ text: string; msg?: Msg } | null>(null)
  const [messages, setMessages] = useState<Msg[]>([GREETING])
  const [sessionId, setSessionId] = useState("")
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [reveal, setReveal] = useState<{ i: number; n: number } | null>(null)
  const [wizard, setWizard] = useState<WizardState | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const moodTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const openRef = useRef(open)
  openRef.current = open

  const flash = useCallback((m: Mood, ms: number) => {
    clearTimeout(moodTimer.current)
    setMood(m)
    moodTimer.current = setTimeout(() => setMood("reposo"), ms)
  }, [])

  // ---- La conversación sigue al cambiar de página ----
  useEffect(() => {
    const saved = ss.get<{ sessionId: string; messages: Msg[]; wizard: WizardState | null; open: boolean }>("kode-chat")
    if (saved?.sessionId) {
      setSessionId(saved.sessionId)
      if (Array.isArray(saved.messages) && saved.messages.length) setMessages(saved.messages)
      setWizard(saved.wizard ?? null)
      if (saved.open && window.innerWidth >= 640) setOpen(true)
    } else {
      setSessionId(newId())
    }
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready) ss.set("kode-chat", { sessionId, messages: messages.slice(-40), wizard, open })
  }, [ready, sessionId, messages, wizard, open])

  // ---- Precargar animaciones ----
  useEffect(() => {
    const t = setTimeout(() => {
      for (const m of ["saludo", "escuchando", "pensando", "pulgar", "explicando"]) new Image().src = `/kode/${m}.webp`
    }, 3500)
    return () => clearTimeout(t)
  }, [])

  // ---- Avisos: saludo y según la sección que la persona está viendo (máx. 2 por visita) ----
  const showNudge = useCallback(
    (key: string, n: { text: string; msg?: Msg }) => {
      if (openRef.current) return
      const shown = ss.get<string[]>("kode-nudges") ?? []
      if (shown.includes(key) || shown.filter((k) => k !== "hola").length >= 2) return
      ss.set("kode-nudges", [...shown, key])
      setNudge(n)
      flash("saludo", 4000)
    },
    [flash]
  )
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => showNudge("hola", { text: "¡Hola! Soy Kode. ¿Te ayudo con tu proyecto?" }), 6000)
    const timers = new Map<string, ReturnType<typeof setTimeout>>()
    let io: IntersectionObserver | null = null
    if (page === "trabajos" || page === "proyecto") {
      timers.set("trabajos", setTimeout(() => showNudge("trabajos", SECTION_NUDGES.trabajos), 15000))
    } else if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const id = e.target.id
            if (e.isIntersecting) {
              if (!timers.has(id)) timers.set(id, setTimeout(() => showNudge(id, SECTION_NUDGES[id]), 7000))
            } else {
              clearTimeout(timers.get(id))
              timers.delete(id)
            }
          }
        },
        { threshold: 0.45 }
      )
      for (const id of ["servicios", "productos", "casos"]) {
        const el = document.getElementById(id)
        if (el) io.observe(el)
      }
    }
    return () => {
      clearTimeout(t)
      timers.forEach((x) => clearTimeout(x))
      io?.disconnect()
    }
  }, [ready, page, showNudge])

  // ---- Efecto de escritura ----
  useEffect(() => {
    if (!reveal) return
    const full = messages[reveal.i]?.content.length ?? 0
    if (reveal.n >= full) {
      setReveal(null)
      setMood((m) => (m === "explicando" ? "reposo" : m))
      return
    }
    const t = setTimeout(() => setReveal({ i: reveal.i, n: Math.min(full, reveal.n + 3) }), 18)
    return () => clearTimeout(t)
  }, [reveal, messages])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, loading, reveal])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  function say(msg: Msg, keepMood = false) {
    setMessages((prev) => {
      const next = [...prev, msg]
      setReveal({ i: next.length - 1, n: 0 })
      return next
    })
    if (!keepMood) {
      clearTimeout(moodTimer.current)
      setMood("explicando")
    }
  }

  function toggle(withMsg?: Msg) {
    setNudge(null)
    const willOpen = !open
    setOpen(willOpen)
    if (willOpen) {
      flash("saludo", 3500)
      if (withMsg) setTimeout(() => say(withMsg, true), 300)
      setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250)
    }
  }

  // ---- WhatsApp con resumen de lo que preguntó ----
  function whatsappHref() {
    const asked = messages
      .filter((m) => m.role === "user" && m.content !== CANCEL)
      .map((m) => m.content)
      .slice(-4)
      .join(" / ")
      .slice(0, 500)
    const text = asked
      ? `Hola Andrés, hablé con Kode en la página de Kodeia. Me interesa: ${asked}`
      : "Hola Andrés, vi la página de Kodeia y quiero hablar sobre un proyecto."
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
  }

  // ---- Cotizador guiado ----
  function startWizard() {
    if (wizard) return
    setWizard({ step: 0, answers: {} })
    say({ role: "assistant", local: true, content: `¡Perfecto! Son 6 preguntas rápidas. ${STEPS[0].ask}`, chips: [...STEPS[0].chips!, CANCEL] })
  }

  async function wizardAnswer(text: string) {
    if (!wizard) return
    setMessages((m) => [...m, { role: "user", content: text, local: true }])
    if (text === CANCEL) {
      setWizard(null)
      say({ role: "assistant", local: true, content: "Listo, lo dejamos aquí. ¿Te ayudo con algo más?" })
      return
    }
    const step = STEPS[wizard.step]
    if (step.key === "contacto" && !EMAIL_RE.test(text.trim()) && !PHONE_RE.test(text.trim())) {
      say({ role: "assistant", local: true, content: "Mmm, eso no parece un correo ni un número. ¿Me lo escribes de nuevo?", chips: [CANCEL] })
      return
    }
    const answers = { ...wizard.answers, [step.key]: text.trim().slice(0, 600) }
    const nextStep = wizard.step + 1
    if (nextStep < STEPS.length) {
      setWizard({ step: nextStep, answers })
      const s = STEPS[nextStep]
      say({ role: "assistant", local: true, content: s.ask, chips: [...(s.chips ?? []), CANCEL] })
      return
    }
    setWizard(null)
    setLoading(true)
    clearTimeout(moodTimer.current)
    setMood("pensando")
    const preguntas = messages
      .filter((m) => m.role === "user" && !m.local)
      .map((m) => `- ${m.content}`)
      .join("\n")
    const mensaje =
      ["negocio", "necesidad", "detalle", "urgencia"].map((k) => `${LABELS[k]}: ${answers[k] ?? "-"}`).join("\n") +
      (preguntas ? `\n\nLo que preguntó en el chat:\n${preguntas}` : "")
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "lead", sessionId, nombre: answers.nombre, contacto: answers.contacto, mensaje }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "No se pudo enviar")
      flash("pulgar", 6000)
      say(
        {
          role: "assistant",
          local: true,
          content: `¡Listo, ${answers.nombre?.split(" ")[0] || ""}! Ya le llegó tu solicitud a Andrés y te contactará pronto. Si prefieres, también puedes escribirle ya por WhatsApp.`,
          actions: ["whatsapp"],
        },
        true
      )
    } catch (err) {
      setMood("reposo")
      say({
        role: "assistant",
        local: true,
        content: `${err instanceof Error ? err.message : "No se pudo enviar"}. Puedes escribirle directamente por WhatsApp.`,
        actions: ["whatsapp"],
      })
    } finally {
      setLoading(false)
    }
  }

  // ---- Enviar mensaje ----
  async function send(text: string) {
    const content = text.trim().slice(0, 500)
    if (!content || loading || reveal) return
    setInput("")
    if (wizard) return wizardAnswer(content)
    if (/^(quiero cotizar|cotizar)$/i.test(content)) {
      setMessages((m) => [...m, { role: "user", content, local: true }])
      return startWizard()
    }
    const next = [...messages, { role: "user" as const, content }]
    setMessages(next)
    setLoading(true)
    clearTimeout(moodTimer.current)
    setMood("pensando")
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          page,
          messages: next.filter((m) => !m.local).map(({ role, content }) => ({ role, content })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      say({
        role: "assistant",
        content: data.reply || data.error || "No pude responder ahora. Intenta de nuevo.",
        actions: data.actions,
        works: data.works,
        cases: data.cases,
      })
    } catch {
      say({ role: "assistant", local: true, content: "Parece que hay un problema de conexión. Intenta de nuevo en un momento." })
    } finally {
      setLoading(false)
    }
  }

  function restart() {
    setWizard(null)
    setReveal(null)
    setMessages([GREETING])
    setSessionId(newId())
    flash("saludo", 3000)
  }

  const busy = loading || Boolean(reveal)
  const lastIdx = messages.length - 1

  return (
    <div className="dark">
      {/* Botón flotante: Kode */}
      <div className="fixed bottom-3 right-3 z-[60] flex items-end gap-2 sm:bottom-5 sm:right-5">
        {nudge && !open && (
          <div className="kd-pop relative mb-16 max-w-[210px]">
            <button
              onClick={() => toggle(nudge.msg)}
              className="rounded-2xl rounded-br-sm border border-[#6B8EFF]/30 bg-surface-raised/95 px-4 py-3 text-left text-small text-ink-strong shadow-2xl backdrop-blur"
            >
              {nudge.text}
            </button>
            <button
              onClick={() => setNudge(null)}
              aria-label="Cerrar aviso"
              className="absolute -left-2 -top-2 flex size-6 items-center justify-center rounded-full border border-white/10 bg-night-2 text-ink-muted hover:text-ink-strong"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}
        <button
          onClick={() => toggle()}
          aria-label={open ? "Cerrar el chat con Kode" : "Abrir el chat con Kode, el asistente de Kodeia"}
          aria-expanded={open}
          className="group relative flex size-[88px] items-end justify-center sm:size-[104px]"
        >
          <span className="absolute inset-x-3 bottom-1 h-5 rounded-full bg-brand-fill/60 blur-xl" aria-hidden />
          {open ? (
            <span className="relative mb-3 flex size-14 items-center justify-center rounded-full border border-white/15 bg-night-2 text-ink-strong shadow-2xl">
              <X className="size-6" />
            </span>
          ) : (
            <KodeSprite
              mood={mood === "explicando" ? "reposo" : mood}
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
          className="kd-pop fixed inset-x-2 bottom-[100px] z-[60] flex max-h-[min(680px,calc(100svh-116px))] flex-col overflow-hidden rounded-xl border border-[#6B8EFF]/20 bg-[#0A1426] text-ink shadow-[0_40px_120px_-30px_rgba(36,80,224,0.8)] sm:inset-x-auto sm:bottom-[128px] sm:right-5 sm:w-[400px]"
        >
          <header className="relative flex shrink-0 items-center gap-3 overflow-hidden border-b border-white/[0.07] px-4 pb-2 pt-3">
            <div className="kd-glow left-0 top-0 h-32 w-40 bg-brand-fill opacity-40" aria-hidden />
            <KodeSprite mood={mood} alt="Kode" className="relative -mb-2 h-[92px] w-auto" />
            <div className="relative min-w-0 flex-1">
              <p className="font-display text-h3 font-extrabold leading-tight text-ink-strong">Kode</p>
              <p className="text-small text-ink-muted">Asistente virtual de Kodeia</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-label font-semibold text-success">
                <span className="size-1.5 rounded-full bg-success" />
                {loading ? "Pensando…" : reveal ? "Escribiendo…" : "En línea"}
              </p>
            </div>
            <button
              onClick={restart}
              aria-label="Empezar una conversación nueva"
              title="Conversación nueva"
              className="relative flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.06] hover:text-ink-strong"
            >
              <RotateCcw className="size-[18px]" />
            </button>
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar el chat"
              className="relative flex size-10 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.06] hover:text-ink-strong"
            >
              <X className="size-5" />
            </button>
          </header>

          <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => {
              const typing = reveal?.i === i
              const text = typing ? m.content.slice(0, reveal!.n) : m.content
              const done = !typing
              return (
                <div key={i} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                  <p
                    className={cn(
                      "max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-small leading-relaxed",
                      m.role === "user"
                        ? "rounded-br-sm bg-brand-fill text-white"
                        : "rounded-bl-sm border border-white/[0.07] bg-surface-raised/80 text-ink-strong"
                    )}
                  >
                    {text}
                    {typing && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[#93AEFF]" />}
                  </p>

                  {/* Trabajos */}
                  {done && m.works && m.works.length > 0 && (
                    <div className="-mx-4 mt-2 flex w-[calc(100%+2rem)] snap-x gap-2.5 overflow-x-auto px-4 pb-1">
                      {m.works.map((w) => (
                        <Link
                          key={w.id}
                          href={`/proyectos/${w.id}`}
                          className="w-[200px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/[0.08] bg-surface-raised/70 transition hover:border-[#6B8EFF]/50"
                        >
                          {w.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={w.image} alt="" className="aspect-[16/10] w-full object-cover object-top" loading="lazy" />
                          ) : (
                            <div className="aspect-[16/10] w-full bg-brand-fill/20" />
                          )}
                          <div className="p-3">
                            <p className="truncate text-small font-semibold text-ink-strong">{w.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-ink-muted">{w.text}</p>
                            <p className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#93AEFF]">
                              Ver trabajo <ArrowUpRight className="size-3.5" />
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Casos de éxito */}
                  {done && m.cases && m.cases.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {m.cases.map((c) => (
                        <div key={c.title} className="rounded-xl border border-[#6B8EFF]/20 bg-brand-fill/10 p-3">
                          <p className="flex items-center gap-1.5 text-small font-semibold text-ink-strong">
                            <Sparkles className="size-4 text-ambar" /> {c.title}
                          </p>
                          {c.problem && <p className="mt-1 text-[12px] leading-snug text-ink-muted">Problema: {c.problem}</p>}
                          {c.result && <p className="mt-1 text-[12px] leading-snug text-[#C9D6FF]">Resultado: {c.result}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Botones */}
                  {done && i === lastIdx && !busy && (m.chips || m.actions?.some((a) => a === "lead" || a === "whatsapp")) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.chips?.map((c) => (
                        <button
                          key={c}
                          onClick={() => send(c)}
                          className={cn(
                            "rounded-full border px-3.5 py-2 text-left text-small font-medium",
                            c === CANCEL
                              ? "border-white/10 text-ink-muted hover:text-ink-strong"
                              : "border-[#6B8EFF]/30 bg-brand-fill/10 text-[#C9D6FF] hover:border-[#6B8EFF]/60 hover:bg-brand-fill/20"
                          )}
                        >
                          {c}
                        </button>
                      ))}
                      {m.actions?.includes("lead") && !wizard && (
                        <button
                          onClick={() => {
                            setMessages((x) => [...x, { role: "user", content: "Quiero cotizar", local: true }])
                            startWizard()
                          }}
                          className="rounded-full bg-brand-fill px-4 py-2 text-small font-semibold text-white hover:bg-brand-fill-hover"
                        >
                          Cotizar ahora
                        </button>
                      )}
                      {m.actions?.includes("whatsapp") && (
                        <a
                          href={whatsappHref()}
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
              )
            })}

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

            {messages.length === 1 && !busy && (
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

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex shrink-0 items-center gap-2 border-t border-white/[0.07] p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                if (!busy) {
                  clearTimeout(moodTimer.current)
                  setMood(e.target.value ? "escuchando" : "reposo")
                }
              }}
              onBlur={() => !busy && setMood((m) => (m === "escuchando" ? "reposo" : m))}
              maxLength={500}
              placeholder={wizard ? "Escribe tu respuesta…" : "Pregúntale algo a Kode…"}
              aria-label="Escribe tu mensaje para Kode"
              className="kode-in flex-1"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Enviar mensaje"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-fill text-white transition hover:bg-brand-fill-hover disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
          <p className="shrink-0 px-4 pb-2 text-center text-[11px] leading-snug text-ink-muted">
            Kode es un asistente virtual y puede equivocarse. Guardamos la conversación para mejorar el servicio.
          </p>
        </section>
      )}
    </div>
  )
}
