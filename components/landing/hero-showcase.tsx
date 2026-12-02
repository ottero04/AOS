"use client"

import { useEffect, useRef, useState } from "react"
import {
  BarChart3,
  CheckCircle2,
  FileText,
  FolderCheck,
  GitBranch,
  Inbox,
  Loader2,
  MessageCircle,
  Sparkles,
} from "lucide-react"
import { KodeiaSymbol } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

// Ilustración de interfaz: así se ve una automatización de Kodeia trabajando (datos de ejemplo).
const steps = [
  { icon: Inbox, label: "Llega un correo con documentos", time: "08:02" },
  { icon: GitBranch, label: "Se clasifica por cliente y ciudad", time: "08:02" },
  { icon: FileText, label: "Se convierte en PDF con nombre estándar", time: "08:03" },
  { icon: FolderCheck, label: "Queda guardado en la carpeta correcta", time: "08:03" },
]

const STEP_MS = 1500
const PAUSE_MS = 2600

export function HeroShowcase() {
  // active = paso en curso; steps.length = todo listo
  const [active, setActive] = useState(steps.length)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const wrapRef = useRef<HTMLDivElement>(null)

  // Bucle: los pasos se completan uno tras otro y vuelve a empezar
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer: ReturnType<typeof setTimeout>
    let current = 0
    const tick = () => {
      setActive(current)
      if (current < steps.length) {
        current += 1
        timer = setTimeout(tick, STEP_MS)
      } else {
        current = 0
        timer = setTimeout(tick, PAUSE_MS)
      }
    }
    timer = setTimeout(tick, 900)
    return () => clearTimeout(timer)
  }, [])

  // El panel se inclina siguiendo el mouse
  useEffect(() => {
    const el = wrapRef.current
    if (!el || !window.matchMedia("(pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const section = el.closest("section") ?? el
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth
        const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight
        setTilt({ x: Math.max(-1, Math.min(1, x * 2)), y: Math.max(-1, Math.min(1, y * 2)) })
      })
    }
    const onLeave = () => setTilt({ x: 0, y: 0 })
    section.addEventListener("pointermove", onMove as EventListener)
    section.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      section.removeEventListener("pointermove", onMove as EventListener)
      section.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  const done = active >= steps.length
  const progress = Math.min(active, steps.length) / steps.length

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-[560px] [perspective:1400px]" aria-hidden>
      {/* Panel principal */}
      <div
        className="kd-glass kd-ring rounded-xl p-4 shadow-[0_50px_120px_-30px_rgba(36,80,224,0.75)] transition-transform duration-500 ease-out sm:p-5 lg:[transform:rotateY(var(--ry))_rotateX(var(--rx))_rotateZ(1deg)]"
        style={
          {
            "--ry": `${-12 + tilt.x * 7}deg`,
            "--rx": `${5 - tilt.y * 6}deg`,
          } as React.CSSProperties
        }
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KodeiaSymbol size={26} />
            <div>
              <p className="font-display text-small font-bold text-ink-strong">Correos a Drive</p>
              <p className="hidden font-mono text-[11px] text-ink-muted sm:block">automatización · ejemplo</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-label font-semibold text-success">
            <span className="relative flex size-1.5">
              <span className="kd-ping absolute inset-0 rounded-full bg-success" />
              <span className="relative size-1.5 rounded-full bg-success" />
            </span>
            Funcionando
          </span>
        </div>

        <ol className="mt-4 grid gap-2.5">
          {steps.map((s, i) => {
            const state = i < active ? "done" : i === active ? "running" : "waiting"
            return (
              <li
                key={s.label}
                className={cn(
                  "flex min-w-0 items-center gap-3.5 rounded-lg border px-3.5 py-3 transition-all duration-500",
                  state === "running"
                    ? "border-ambar/50 bg-ambar/[0.07] shadow-[0_0_0_4px_rgba(242,169,59,0.06)]"
                    : state === "done"
                      ? "border-line bg-night-2/60"
                      : "border-line/60 bg-night-2/30 opacity-55"
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-500",
                    state === "running" ? "bg-ambar/15 text-ambar" : "bg-brand-fill/20 text-[#93AEFF]"
                  )}
                >
                  <s.icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[11px] text-ink-muted">
                    PASO {i + 1} · {s.time}
                  </span>
                  <span className="mt-0.5 block text-small sm:truncate font-semibold text-ink-strong">{s.label}</span>
                </span>
                {state === "done" && <CheckCircle2 className="kd-pop size-5 shrink-0 text-success" />}
                {state === "running" && <Loader2 className="size-5 shrink-0 animate-spin text-ambar" />}
                {state === "waiting" && <span className="size-5 shrink-0 rounded-full border-2 border-line" />}
              </li>
            )
          })}
        </ol>

        <div className="mt-4 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-fill via-[#6B8EFF] to-ambar transition-[width] duration-700 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className="w-24 text-right font-mono text-[11px] text-ink-muted">
            {done ? "Completado" : `${Math.min(active + 1, steps.length)} de ${steps.length}`}
          </span>
        </div>
      </div>

      {/* Notificaciones flotantes */}
      <div className="kd-pop absolute -right-4 -top-12 hidden sm:block xl:-right-16" style={{ animationDelay: "0.9s" }}>
        <div className="kd-float kd-glass flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl">
          <span className="flex size-9 items-center justify-center rounded-lg bg-success/15 text-success">
            <MessageCircle className="size-[18px]" />
          </span>
          <span>
            <span className="block text-small font-semibold text-ink-strong">Recordatorio enviado por WhatsApp</span>
            <span className="block font-mono text-[11px] text-ink-muted">09:00</span>
          </span>
        </div>
      </div>

      <div className="kd-pop absolute -left-10 top-[44%] hidden md:block xl:-left-36" style={{ animationDelay: "1.3s" }}>
        <div className="kd-float kd-glass flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl" style={{ animationDelay: "-2s" }}>
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-fill/25 text-[#93AEFF]">
            <FileText className="size-[18px]" />
          </span>
          <span>
            <span className="block text-small font-semibold text-ink-strong">PDF generado</span>
            <span className="block font-mono text-[11px] text-ink-muted">08:03</span>
          </span>
        </div>
      </div>

      <div className="kd-pop absolute -bottom-24 right-2 hidden sm:block xl:-right-8" style={{ animationDelay: "1.7s" }}>
        <div className="kd-float kd-glass flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl" style={{ animationDelay: "-4s" }}>
          <span className="flex size-9 items-center justify-center rounded-lg bg-ambar/15 text-ambar">
            <BarChart3 className="size-[18px]" />
          </span>
          <span>
            <span className="block text-small font-semibold text-ink-strong">Informe semanal listo</span>
            <span className="block font-mono text-[11px] text-ink-muted">Lun 07:00</span>
          </span>
        </div>
      </div>

      {/* Aviso que aparece cuando el proceso termina */}
      <div
        className={cn(
          "absolute -bottom-6 left-6 hidden items-center gap-2 rounded-full border border-success/30 bg-night-2/90 px-3.5 py-2 text-label font-semibold text-success shadow-xl backdrop-blur transition-all duration-500 sm:flex",
          done && active === steps.length ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        )}
      >
        <Sparkles className="size-4" />
        Proceso completado sin intervención
      </div>
    </div>
  )
}
