import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FolderCheck,
  Inbox,
  GitBranch,
  MessageCircle,
  LayoutDashboard,
  Workflow,
  Bell,
  Settings,
  Clock3,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrowserFrame } from "@/components/brand/browser-frame"
import { KodeiaSymbol } from "@/components/brand/logo"
import { whatsappUrl, type SiteContent } from "@/lib/content"

const flow = [
  { icon: Inbox, label: "Llega un correo con documentos", detail: "Remitente verificado", time: "08:02" },
  { icon: GitBranch, label: "Se clasifica por cliente y ciudad", detail: "Reglas del negocio", time: "08:02" },
  { icon: FileText, label: "Se convierte en PDF con nombre estándar", detail: "Formato de la empresa", time: "08:03" },
  { icon: FolderCheck, label: "Queda guardado en la carpeta correcta", detail: "Google Drive", time: "08:03" },
]

const side = [
  { icon: LayoutDashboard, label: "Resumen" },
  { icon: Workflow, label: "Automatizaciones", active: true },
  { icon: Bell, label: "Avisos" },
  { icon: Settings, label: "Ajustes" },
]

export function HeroSection({ content }: { content: SiteContent }) {
  return (
    <section id="inicio" className="relative overflow-hidden bg-surface">
      <div className="mx-auto max-w-6xl px-5 pb-0 pt-32 text-center sm:px-8 sm:pt-40">
        <p className="reveal inline-flex items-center gap-2 text-label font-semibold uppercase tracking-[0.08em] text-brand">
          <span className="size-2 rounded-full bg-ambar" aria-hidden />
          Kodeia · Software y automatización
        </p>

        <h1 className="reveal mx-auto mt-6 max-w-4xl text-[2.5rem] leading-[2.875rem] tracking-[-0.03em] sm:text-display sm:leading-[4.25rem] xl:text-[5rem] xl:leading-[5.25rem] xl:tracking-[-0.035em]">
          {content.heroTitle}
          {content.heroHighlight && <span className="block text-brand">{content.heroHighlight}</span>}
        </h1>

        {content.heroSubtitle && (
          <p className="reveal mx-auto mt-7 max-w-2xl text-body-lg text-ink sm:text-[1.25rem] sm:leading-8">{content.heroSubtitle}</p>
        )}

        <div className="reveal mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="#contacto">
              Cuéntame tu proyecto
              <ArrowRight />
            </Link>
          </Button>
          <a
            href={whatsappUrl(content)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-body font-semibold text-ink-strong transition-colors hover:text-brand"
          >
            <MessageCircle className="size-5" />
            Escríbeme por WhatsApp
          </a>
        </div>
      </div>

      {/* Vitrina: cómo se ve una automatización de Kodeia (ilustración de interfaz) */}
      <div className="relative mx-auto mt-16 max-w-5xl px-5 sm:mt-20 sm:px-8">
        <BrowserFrame
          url="panel · Correos a Drive"
          className="translate-y-6 shadow-[0_30px_80px_-30px_rgba(11,26,51,0.35)] sm:translate-y-10"
        >
          <div className="grid text-left md:grid-cols-[200px_1fr]">
            <aside className="hidden border-r border-line bg-surface p-4 md:block" aria-hidden>
              <div className="flex items-center gap-2 px-2 pb-4">
                <KodeiaSymbol size={22} />
                <span className="font-display text-small font-extrabold text-ink-strong">Panel</span>
              </div>
              <ul className="space-y-1">
                {side.map((s) => (
                  <li
                    key={s.label}
                    className={
                      s.active
                        ? "flex items-center gap-2.5 rounded-lg bg-brand-soft px-2.5 py-2 text-small font-semibold text-brand-strong"
                        : "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-small text-ink-muted"
                    }
                  >
                    <s.icon className="size-4" />
                    {s.label}
                  </li>
                ))}
              </ul>
            </aside>

            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">Ejemplo de automatización</p>
                  <p className="mt-1 font-display text-h3 font-bold text-ink-strong">Correos a Drive</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4EC] px-3 py-1 text-label font-semibold text-success">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden />
                  Funcionando
                </span>
              </div>

              <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                {flow.map((s, i) => (
                  <li key={s.label} className="flex items-start gap-3.5 rounded-lg border border-line bg-surface-raised p-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft">
                      <s.icon className="size-[18px] text-brand" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                        <span>PASO {i + 1}</span>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-3" aria-hidden />
                          {s.time}
                        </span>
                      </span>
                      <span className="mt-1 block text-small font-semibold text-ink-strong">{s.label}</span>
                      <span className="block text-label font-normal text-ink-muted">{s.detail}</span>
                    </span>
                    <CheckCircle2 className="size-5 shrink-0 text-success" aria-label="Listo" />
                  </li>
                ))}
              </ol>

              <p className="mt-5 pb-6 text-small text-ink-muted sm:pb-10">
                Sin que nadie tenga que descargar, renombrar ni ordenar a mano.
              </p>
            </div>
          </div>
        </BrowserFrame>
      </div>
    </section>
  )
}
