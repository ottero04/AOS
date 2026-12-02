import { ArrowRight, BellRing, CalendarClock, MessageCircle, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RUTEK } from "@/lib/site"
import { whatsappUrl, type SiteContent } from "@/lib/content"

const features = [
  { icon: CalendarClock, text: "Detecta qué revisiones están por vencer." },
  { icon: MessageCircle, text: "Le escribe a cada cliente por WhatsApp a tiempo." },
  { icon: Users, text: "Ayuda al CDA a recuperar clientes que olvidan renovar." },
]

export function ProductsSection({ content }: { content: SiteContent }) {
  const cta = RUTEK.url
    ? { href: RUTEK.url, label: "Conocer Rutek" }
    : { href: whatsappUrl(content, "Hola, quiero saber más sobre Rutek para mi CDA."), label: "Pregúntame por Rutek" }

  return (
    <section id="productos" className="bg-ink-strong py-20 text-[#D5DDEA]">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-[#93AEFF]">Producto propio</p>
          <h2 className="mt-3 text-h1 text-[#F3F6FB]">Rutek</h2>
          <p className="mt-4 max-w-xl text-body-lg">
            Recordatorios de vencimiento de la revisión técnico-mecánica por WhatsApp, pensados para los CDA.
          </p>
          <ul className="mt-8 space-y-4">
            {features.map((f) => (
              <li key={f.text} className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#16264A]">
                  <f.icon className="size-5 text-[#93AEFF]" aria-hidden />
                </span>
                <span className="pt-2 text-body">{f.text}</span>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-10 bg-[#F3F6FB] text-ink-strong hover:bg-white">
            <a href={cta.href} target="_blank" rel="noopener noreferrer">
              {cta.label}
              <ArrowRight />
            </a>
          </Button>
        </div>

        {/* Ilustración de un recordatorio (mensaje de ejemplo, sin datos reales) */}
        <div className="mx-auto w-full max-w-sm rounded-xl border border-[#22304A] bg-[#111C31] p-5">
          <div className="flex items-center gap-3 border-b border-[#22304A] pb-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand">
              <BellRing className="size-5 text-white" aria-hidden />
            </span>
            <div>
              <p className="font-display font-bold text-[#F3F6FB]">CDA · Recordatorios</p>
              <p className="text-label text-[#9AA8BE]">Mensaje de ejemplo</p>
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
        </div>
      </div>
    </section>
  )
}
