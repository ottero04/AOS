import { ArrowRight, BellRing, CalendarClock, MessageCircle, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RUTEK } from "@/lib/site"
import { whatsappUrl, type SiteContent } from "@/lib/content"

const features = [
  { icon: CalendarClock, text: "Detectará qué revisiones están por vencer." },
  { icon: MessageCircle, text: "Le escribirá a cada cliente por WhatsApp a tiempo." },
  { icon: Users, text: "Está pensado para que el CDA recupere a los clientes que olvidan renovar." },
]

export function ProductsSection({ content }: { content: SiteContent }) {
  const cta = RUTEK.url
    ? { href: RUTEK.url, label: "Conocer Rutek" }
    : {
        href: whatsappUrl(content, "Hola, tengo un CDA y quiero saber cuándo estará listo Rutek."),
        label: "Avísame cuando esté listo",
      }

  return (
    <section id="productos" className="relative overflow-hidden bg-night py-24 text-[#D5DDEA] sm:py-32">
      <div className="kd-topline" aria-hidden />
      <div className="kd-grid opacity-60 [mask-image:radial-gradient(ellipse_50%_60%_at_75%_50%,#000_20%,transparent_75%)]" aria-hidden />
      <div className="kd-glow kd-drift-b right-[-10%] top-[20%] h-[460px] w-[520px] bg-brand-fill opacity-40" aria-hidden />
      <div className="kd-glow kd-drift-a right-[25%] top-[60%] h-[220px] w-[260px] bg-ambar opacity-[0.15]" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="reveal flex flex-wrap items-center gap-3">
            <p className="text-label font-semibold uppercase tracking-[0.08em] text-[#93AEFF]">Producto propio</p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ambar/30 bg-ambar/10 px-3 py-1 text-label font-semibold text-[#F3F6FB]">
              <span className="relative flex size-1.5" aria-hidden>
                <span className="kd-ping absolute inset-0 rounded-full bg-ambar" />
                <span className="relative size-1.5 rounded-full bg-ambar" />
              </span>
              En desarrollo
            </span>
          </div>
          <h2 className="reveal mt-4 text-[2.5rem] leading-[2.875rem] sm:text-display sm:leading-[4.25rem]"><span className="kd-text-grad">Rutek</span></h2>
          <p className="reveal mt-4 max-w-xl text-body-lg">
            Estoy construyendo Rutek: recordatorios de vencimiento de la revisión técnico-mecánica por WhatsApp,
            pensados para los CDA.
          </p>
          <ul className="mt-8 space-y-4">
            {features.map((f) => (
              <li key={f.text} className="reveal flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#6B8EFF]/25 bg-brand-fill/15">
                  <f.icon className="size-5 text-[#93AEFF]" aria-hidden />
                </span>
                <span className="pt-2 text-body">{f.text}</span>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="group kd-btn-glow mt-10">
            <a href={cta.href} target="_blank" rel="noopener noreferrer">
              {cta.label}
              <ArrowRight />
            </a>
          </Button>
        </div>

        {/* Ilustración de un recordatorio (mensaje de ejemplo, sin datos reales) */}
        <div className="reveal relative mx-auto w-full max-w-sm">
        <div className="kd-float kd-glass kd-ring rounded-xl p-5 shadow-[0_40px_100px_-30px_rgba(36,80,224,0.7)]">
          <div className="flex items-center gap-3 border-b border-[#22304A] pb-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand">
              <BellRing className="size-5 text-white" aria-hidden />
            </span>
            <div>
              <p className="font-display font-bold text-[#F3F6FB]">CDA · Recordatorios</p>
              <p className="text-label text-[#9AA8BE]">Vista previa</p>
            </div>
          </div>
          <div className="mt-5 rounded-lg rounded-tl-sm bg-[#16264A] p-4 text-small leading-relaxed text-[#E6ECF5]">
            Hola, te recordamos que la revisión técnico-mecánica de tu vehículo de placa{" "}
            <span className="font-mono text-[#F3F6FB]">[PLACA]</span> vence el{" "}
            <span className="font-mono text-[#F3F6FB]">[FECHA]</span>. Agenda tu cita respondiendo este mensaje.
            <span className="mt-2 block text-right font-mono text-label text-[#9AA8BE]">9:00 a. m.</span>
          </div>
          <div className="ml-auto mt-3 w-fit rounded-lg rounded-tr-sm bg-brand px-4 py-2.5 text-small text-white">
            ¡Gracias! Quiero agendar para el sábado.
          </div>
          <div className="mt-3 flex w-fit items-center gap-1 rounded-lg rounded-tl-sm bg-[#16264A] px-4 py-3 text-[#93AEFF]">
            <span className="kd-typing flex gap-1" aria-label="Escribiendo">
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}
