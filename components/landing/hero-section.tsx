import Link from "next/link"
import {
  ArrowRight,
  Database,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Globe,
  Mail,
  MessageCircle,
  Sheet,
  Bell,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { PointerVars } from "@/components/motion/pointer-vars"
import { HeroShowcase } from "./hero-showcase"
import { whatsappUrl, type SiteContent } from "@/lib/content"

const tools = [
  { icon: Mail, label: "Gmail" },
  { icon: FolderOpen, label: "Google Drive" },
  { icon: Sheet, label: "Google Sheets" },
  { icon: MessageCircle, label: "WhatsApp" },
  { icon: FileSpreadsheet, label: "Excel" },
  { icon: FileText, label: "PDF" },
  { icon: Globe, label: "Formularios web" },
  { icon: Database, label: "Bases de datos" },
  { icon: Bell, label: "Recordatorios" },
]

/** Divide un texto en palabras animadas, con retraso escalonado. */
function Words({ text, start, className }: { text: string; start: number; className?: string }) {
  return (
    <>
      {text.split(" ").filter(Boolean).map((w, i) => (
        <span key={`${w}-${i}`} className={`kd-word ${className ?? ""}`} style={{ animationDelay: `${start + i * 0.09}s` }}>
          {w}
          {" "}
        </span>
      ))}
    </>
  )
}

export function HeroSection({ content }: { content: SiteContent }) {
  const titleWords = content.heroTitle.split(" ").filter(Boolean).length

  return (
    <section id="inicio" className="relative isolate overflow-hidden bg-night">
      {/* Fondo: rejilla, zona iluminada que sigue al mouse y luces de color */}
      <PointerVars />
      <div className="kd-grid [mask-image:radial-gradient(ellipse_70%_70%_at_65%_45%,#000_25%,transparent_75%)]" aria-hidden />
      <div className="kd-grid-lit" aria-hidden />
      <div className="kd-glow kd-drift-a left-[42%] top-[12%] h-[620px] w-[760px] bg-brand-fill opacity-55" aria-hidden />
      <div className="kd-glow kd-drift-b left-[68%] top-[62%] h-[280px] w-[320px] bg-ambar opacity-[0.18]" aria-hidden />
      <div className="kd-glow kd-drift-b -left-24 top-10 h-[380px] w-[440px] bg-[#6B8EFF] opacity-[0.14]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-surface" aria-hidden />

      <div className="relative mx-auto grid min-h-[calc(100svh-7rem)] max-w-6xl items-center gap-16 px-5 pb-24 pt-32 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-20 lg:pt-28">
        <div className="min-w-0 text-center lg:text-left">
          <p
            className="kd-rise inline-flex items-center gap-2.5 rounded-full border border-[#6B8EFF]/35 bg-brand-fill/15 max-w-full py-1.5 pl-2 pr-4 text-[0.6875rem] font-semibold uppercase tracking-[0.05em] sm:text-label sm:tracking-[0.06em] text-[#C9D6FF]"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="relative flex size-5 items-center justify-center rounded-full bg-ambar/20">
              <span className="kd-ping absolute size-2 rounded-full bg-ambar" />
              <span className="relative size-2 rounded-full bg-ambar" />
            </span>
            Kodeia · Software y automatización
          </p>

          <h1 className="mt-7 text-[2.75rem] leading-[1.06] tracking-[-0.035em] text-ink-strong sm:text-[3.75rem] xl:text-[4.5rem]">
            <span className="block">
              <Words text={content.heroTitle} start={0.15} />
            </span>
            {content.heroHighlight && (
              <span className="block">
                <Words text={content.heroHighlight} start={0.15 + titleWords * 0.09} className="kd-text-grad" />
              </span>
            )}
          </h1>

          {content.heroSubtitle && (
            <p
              className="kd-rise mx-auto mt-7 max-w-xl text-body-lg text-[#C2CDDD] sm:text-[1.1875rem] sm:leading-[1.875rem] lg:mx-0"
              style={{ animationDelay: "0.7s" }}
            >
              {content.heroSubtitle}
            </p>
          )}

          <div
            className="kd-rise mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
            style={{ animationDelay: "0.85s" }}
          >
            <Button asChild size="lg" className="group kd-btn-glow h-[3.25rem] w-full px-7 text-[1.0625rem] sm:w-auto">
              <Link href="#contacto">
                Cuéntame tu proyecto
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <a
              href={whatsappUrl(content)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[3.25rem] w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/[0.05] px-6 text-[1.0625rem] font-semibold text-ink-strong backdrop-blur transition-colors hover:border-white/30 hover:bg-white/[0.09] sm:w-auto"
            >
              <MessageCircle className="size-5" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="kd-rise min-w-0" style={{ animationDelay: "0.4s" }}>
          <HeroShowcase />
        </div>
      </div>

      {/* Franja de herramientas */}
      <div className="relative mx-auto mt-0 max-w-6xl px-5 pb-16 sm:px-8">
        <p className="text-center text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">
          Conecto las herramientas que ya usas
        </p>
        <div className="kd-marquee-mask mt-5 overflow-hidden">
          <ul className="kd-marquee gap-3" aria-label="Herramientas">
            {[...tools, ...tools].map((t, i) => (
              <li
                key={`${t.label}-${i}`}
                aria-hidden={i >= tools.length}
                className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface-raised/60 px-4 py-2 text-small font-semibold text-ink backdrop-blur"
              >
                <t.icon className="size-4 text-[#93AEFF]" aria-hidden />
                {t.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
