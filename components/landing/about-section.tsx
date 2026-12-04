import Image from "next/image"
import { MessageSquareText, ShieldCheck, Handshake, Search, PenTool, Rocket, LifeBuoy } from "lucide-react"
import type { SiteContent } from "@/lib/content"
import { KodeiaSymbol } from "@/components/brand/logo"

const principles = [
  { icon: Handshake, title: "Trabajas directamente conmigo", text: "Sin intermediarios: hablas con quien diseña y construye tu solución." },
  { icon: MessageSquareText, title: "Claro y sin tecnicismos", text: "Te explico qué voy a hacer, cuánto cuesta y cuándo estará listo." },
  { icon: ShieldCheck, title: "Seguridad desde el diseño", text: "Accesos protegidos, datos cuidados y buenas prácticas en cada entrega." },
]

const process = [
  { icon: Search, title: "Diagnóstico", text: "Entiendo tu proceso y dónde se pierde tiempo." },
  { icon: PenTool, title: "Propuesta", text: "Alcance, precio y tiempos por escrito." },
  { icon: Rocket, title: "Construcción", text: "Desarrollo, pruebas con datos reales y entrega." },
  { icon: LifeBuoy, title: "Acompañamiento", text: "Ajustes y soporte después de entregar." },
]

export function AboutSection({ content }: { content: SiteContent }) {
  return (
    <section id="sobre-mi" className="relative overflow-hidden py-24 sm:py-32">
      <div className="kd-topline" aria-hidden />
      <div className="kd-glow kd-drift-b right-[-8%] top-1/4 h-[380px] w-[460px] bg-[#6B8EFF] opacity-[0.10]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="reveal mx-auto w-full max-w-[16rem] sm:max-w-sm">
            <div className="kd-ring relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-brand-soft shadow-[0_40px_100px_-40px_rgba(36,80,224,0.7)]">
              {content.aboutPhotoUrl ? (
                <Image
                  src={content.aboutPhotoUrl}
                  alt="Andrés, fundador de Kodeia"
                  fill
                  sizes="(min-width: 1024px) 384px, 90vw"
                  className="object-cover"
                />
              ) : (
                <div className="relative flex h-full flex-col items-center justify-center gap-6 bg-night-2">
                  <div className="kd-grid opacity-70 [mask-image:radial-gradient(circle_at_50%_45%,#000_15%,transparent_70%)]" aria-hidden />
                  <div className="kd-glow kd-drift-a left-1/2 top-[40%] size-56 -translate-x-1/2 -translate-y-1/2 bg-brand-fill opacity-50" aria-hidden />
                  <KodeiaSymbol size={112} className="kd-float relative drop-shadow-[0_20px_40px_rgba(36,80,224,0.7)]" />
                  <span className="relative text-center">
                    <span className="block font-display text-h3 font-extrabold text-ink-strong">Andrés</span>
                    <span className="mt-1 block font-mono text-[12px] text-ink-muted">Fundador de Kodeia</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand">Sobre mí</p>
            <h2 className="mt-3 text-h2 sm:text-h1">
              Hola, soy <span className="kd-text-grad">Andrés</span>
            </h2>
            <p className="mt-5 text-body-lg text-ink">
              Soy ingeniero de sistemas del Cauca y fundador de Kodeia. Creé Kodeia para que las empresas de la región
              tengan acceso a tecnología bien hecha: páginas web, automatizaciones y software que resuelven problemas
              concretos del día a día.
            </p>
            <ul className="mt-8 space-y-5">
              {principles.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft">
                    <p.icon className="size-5 text-brand" aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold text-ink-strong">{p.title}</p>
                    <p className="mt-0.5 text-small text-ink">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20">
          <h3 className="text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">Cómo trabajo</h3>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((p, i) => (
              <li key={p.title} className="reveal group rounded-xl border border-line bg-surface-raised/60 p-6 backdrop-blur transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-brand/40">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-brand-fill/20 transition-colors duration-500 group-hover:bg-brand-fill">
                    <p.icon className="size-5 text-[#93AEFF] transition-colors duration-500 group-hover:text-white" aria-hidden />
                  </span>
                  <span className="font-mono text-label text-ink-muted">0{i + 1}</span>
                </div>
                <p className="mt-4 font-display text-h3 font-bold text-ink-strong">{p.title}</p>
                <p className="mt-1.5 text-small text-ink">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
