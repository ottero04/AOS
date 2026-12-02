"use client"

import { useState } from "react"
import { MessageCircle, Send, Mail, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { SiteContent } from "@/lib/content"
import { SocialLinks, getSocialLinks } from "./social-links"

export const SERVICE_OPTIONS = ["Página web", "Automatización de procesos", "Software a medida", "Rutek", "Otro"]

export function ContactSection({ content }: { content: SiteContent }) {
  const [formData, setFormData] = useState({ nombre: "", email: "", servicio: "", mensaje: "", website: "" })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const whatsapp = `https://wa.me/${content.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(content.whatsappMessage)}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || "No se pudo enviar el mensaje. Escríbeme por WhatsApp.")
        return
      }
      setSubmitted(true)
      setFormData({ nombre: "", email: "", servicio: "", mensaje: "", website: "" })
    } catch {
      setError("Error de conexión. Intenta de nuevo o escríbeme por WhatsApp.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const label = "mb-2 block text-small font-semibold text-ink-strong"

  return (
    <section id="contacto" className="relative overflow-hidden py-24 sm:py-32">
      <div className="kd-topline" aria-hidden />
      <div className="kd-glow kd-drift-a left-1/2 top-1/2 h-[440px] w-[760px] -translate-x-1/2 -translate-y-1/2 bg-brand-fill opacity-[0.14]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="reveal max-w-2xl">
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand">Contacto</p>
          <h2 className="mt-3 text-h2 sm:text-h1">
            Cuéntame <span className="kd-text-grad">qué necesitas</span>
          </h2>
          <p className="mt-4 text-body-lg text-ink">Te respondo con una propuesta clara, sin compromiso.</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="kd-ring rounded-xl border border-line bg-surface-raised/80 p-6 backdrop-blur sm:p-8">
            {submitted ? (
              <div className="py-12 text-center" role="status">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/15">
                  <Send className="size-6 text-success" aria-hidden />
                </span>
                <h3 className="mt-4 text-h3">Mensaje enviado</h3>
                <p className="mt-2 text-ink">Gracias por escribir. Te respondo pronto.</p>
                <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                  Enviar otro mensaje
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Campo trampa anti-spam: oculto para personas */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    No llenar
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                  </label>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-nombre" className={label}>Nombre</label>
                    <Input id="c-nombre" placeholder="Tu nombre" autoComplete="name" value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required maxLength={100} />
                  </div>
                  <div>
                    <label htmlFor="c-email" className={label}>Correo</label>
                    <Input id="c-email" type="email" placeholder="tu@correo.com" autoComplete="email" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })} required maxLength={160} />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-servicio" className={label}>¿Qué necesitas?</label>
                  <select
                    id="c-servicio"
                    value={formData.servicio}
                    onChange={(e) => setFormData({ ...formData, servicio: e.target.value })}
                    className="h-11 w-full rounded-lg border border-line bg-surface-raised px-3 text-base text-ink focus-visible:border-brand md:text-sm"
                  >
                    <option value="">Elige una opción</option>
                    {SERVICE_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="c-mensaje" className={label}>Mensaje</label>
                  <Textarea id="c-mensaje" placeholder="Cuéntame qué quieres lograr..." value={formData.mensaje}
                    onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })} required maxLength={4000} rows={5} className="min-h-36" />
                </div>
                {error && (
                  <p className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-small text-danger" role="alert">{error}</p>
                )}
                <Button type="submit" size="lg" className="kd-btn-glow w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Enviando..." : "Enviar mensaje"}
                </Button>
              </form>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-line bg-surface-raised p-6">
              <p className="font-display text-h3 font-bold text-ink-strong">¿Prefieres WhatsApp?</p>
              <p className="mt-2 text-small text-ink">Escríbeme y te respondo directamente.</p>
              <Button asChild variant="outline" size="lg" className="mt-5 w-full">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle />
                  Escribir por WhatsApp
                </a>
              </Button>
            </div>

            <a href={`mailto:${content.email}`} className="flex min-h-11 items-center gap-4 rounded-xl border border-line bg-surface-raised p-5 hover:border-brand">
              <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft">
                <Mail className="size-5 text-brand" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-label text-ink-muted">Correo</span>
                <span className="block truncate font-semibold text-ink-strong">{content.email}</span>
              </span>
            </a>

            {content.location && (
              <div className="flex items-center gap-4 rounded-xl border border-line bg-surface-raised p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft">
                  <MapPin className="size-5 text-brand" aria-hidden />
                </span>
                <span>
                  <span className="block text-label text-ink-muted">Ubicación</span>
                  <span className="block font-semibold text-ink-strong">{content.location}</span>
                </span>
              </div>
            )}

            {getSocialLinks(content).length > 0 && (
              <div className="pt-2">
                <p className="mb-3 text-small font-semibold text-ink-muted">Sígueme</p>
                <SocialLinks content={content} variant="light" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
