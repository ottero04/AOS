import Link from "next/link"
import { ArrowRight, CheckCircle2, FileText, FolderCheck, Inbox, GitBranch, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { whatsappUrl, type SiteContent } from "@/lib/content"

const flow = [
  { icon: Inbox, label: "Llega un correo con documentos", time: "08:02" },
  { icon: GitBranch, label: "Se clasifica por cliente y ciudad", time: "08:02" },
  { icon: FileText, label: "Se convierte en PDF con nombre estándar", time: "08:03" },
  { icon: FolderCheck, label: "Queda guardado en la carpeta correcta", time: "08:03" },
]

export function HeroSection({ content }: { content: SiteContent }) {
  return (
    <section id="inicio" className="bg-surface pt-18">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 text-label font-semibold uppercase tracking-[0.08em] text-brand">
            <span className="size-2 rounded-full bg-ambar" aria-hidden />
            Kodeia · Software y automatización
          </p>

          <h1 className="mt-6 text-[2.5rem] leading-[2.875rem] tracking-[-0.03em] sm:text-display sm:leading-[4.25rem]">
            {content.heroTitle}
            {content.heroHighlight && <span className="block text-brand">{content.heroHighlight}</span>}
          </h1>

          {content.heroSubtitle && <p className="mt-6 max-w-xl text-body-lg text-ink">{content.heroSubtitle}</p>}

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link href="#contacto">
                Cuéntame tu proyecto
                <ArrowRight />
              </Link>
            </Button>
            <a
              href={whatsappUrl(content)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-body font-semibold text-ink-strong hover:text-brand"
            >
              <MessageCircle className="size-5" />
              Escríbeme por WhatsApp
            </a>
          </div>
        </div>

        {/* Ilustración: cómo se ve una automatización por dentro */}
        <div className="rounded-xl border border-line bg-surface-raised p-6 shadow-[0_12px_40px_-12px_rgba(11,26,51,0.18)] sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">Ejemplo de automatización</p>
              <p className="mt-1 font-display text-h3 font-bold text-ink-strong">Correos a Drive</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4EC] px-3 py-1 text-label font-semibold text-success">
              <span className="size-1.5 rounded-full bg-success" aria-hidden />
              Funcionando
            </span>
          </div>

          <ol className="mt-6 space-y-3">
            {flow.map((s) => (
              <li key={s.label} className="flex items-center gap-4 rounded-lg border border-line bg-surface px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft">
                  <s.icon className="size-[18px] text-brand" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-small font-medium text-ink-strong">{s.label}</span>
                <span className="font-mono text-label text-ink-muted">{s.time}</span>
                <CheckCircle2 className="size-5 shrink-0 text-success" aria-label="Listo" />
              </li>
            ))}
          </ol>

          <p className="mt-5 text-small text-ink-muted">Sin que nadie tenga que descargar, renombrar ni ordenar a mano.</p>
        </div>
      </div>
    </section>
  )
}
