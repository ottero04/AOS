import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CircleAlert, ExternalLink, Wrench, TrendingUp } from "lucide-react"
import { BrowserFrame } from "@/components/brand/browser-frame"
import { isSafeHttpUrl } from "./project-card-public"
import { CATEGORY_LABELS, type SuccessCase } from "@/lib/content"
import type { Project } from "@/lib/types"
import { cn } from "@/lib/utils"
import { PointerVars } from "@/components/motion/pointer-vars"

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "")
  } catch {
    return ""
  }
}

export function CasesSection({
  cases,
  works,
  totalWorks,
}: {
  cases: SuccessCase[]
  works: Project[]
  totalWorks: number
}) {
  if (cases.length === 0 && works.length === 0) return null

  return (
    <section id="casos" className="relative overflow-hidden py-24 sm:py-32">
      <div className="kd-glow kd-drift-a left-[-10%] top-1/3 h-[420px] w-[520px] bg-brand-fill opacity-[0.10]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand">
            {cases.length > 0 ? "Casos de éxito" : "Trabajos"}
          </p>
          <h2 className="mt-3 text-h2 sm:text-h1">
            {cases.length > 0 ? "Problemas reales, resueltos" : "Lo que he construido"}
          </h2>
          <p className="mt-5 text-body-lg text-ink">
            {cases.length > 0
              ? "Lo que cambió para cada cliente después de trabajar con Kodeia."
              : "Algunos de los proyectos diseñados y desarrollados en Kodeia."}
          </p>
        </div>

        {cases.length > 0 && (
          <div
            className={cn(
              "mx-auto mt-14 grid gap-6",
              cases.length === 1 ? "max-w-xl" : cases.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"
            )}
          >
            {cases.map((c) => (
              <article key={c.id} className="reveal kd-spot group flex flex-col rounded-xl border border-line bg-surface-raised/70 p-8 backdrop-blur transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-brand/40">
                <PointerVars />
                <span className="w-fit rounded-sm bg-brand-soft px-2.5 py-1 text-label font-semibold text-brand-strong">
                  {CATEGORY_LABELS[c.category] ?? "Automatización"}
                </span>
                <h3 className="mt-4 text-h3">{c.title}</h3>
                {c.client && <p className="mt-1 text-small text-ink-muted">{c.client}</p>}
                <dl className="mt-6 space-y-5">
                  <div>
                    <dt className="flex items-center gap-2 text-label font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      <CircleAlert className="size-4" aria-hidden />
                      Problema
                    </dt>
                    <dd className="mt-1.5 text-small text-ink">{c.problem}</dd>
                  </div>
                  {c.solution && (
                    <div>
                      <dt className="flex items-center gap-2 text-label font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        <Wrench className="size-4" aria-hidden />
                        Solución
                      </dt>
                      <dd className="mt-1.5 text-small text-ink">{c.solution}</dd>
                    </div>
                  )}
                </dl>
                {c.result && (
                  <div className="mt-auto pt-6">
                    <div className="rounded-lg border border-[#6B8EFF]/25 bg-brand-fill/10 p-4">
                      <p className="flex items-center gap-2 text-label font-semibold uppercase tracking-[0.06em] text-[#93AEFF]">
                        <TrendingUp className="size-4" aria-hidden />
                        Resultado
                      </p>
                      <p className="mt-1.5 text-body font-semibold text-[#F3F6FB]">{c.result}</p>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {works.length > 0 && (
          <div className="mt-20 space-y-20 sm:space-y-24">
            {cases.length > 0 && (
              <p className="text-center text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">Trabajos destacados</p>
            )}
            {works.map((w, i) => (
              <article
                key={w.id}
                className={cn(
                  "reveal grid items-center gap-8 lg:gap-14",
                  i % 2 === 1 ? "lg:grid-cols-[1fr_1.35fr]" : "lg:grid-cols-[1.35fr_1fr]"
                )}
              >
                <Link
                  href={`/proyectos/${w.id}`}
                  className={cn("group block rounded-xl", i % 2 === 1 && "lg:order-2")}
                  aria-label={`Ver ${w.title}`}
                >
                  <BrowserFrame
                    url={isSafeHttpUrl(w.liveUrl) ? hostOf(w.liveUrl) : undefined}
                    className="shadow-[0_24px_60px_-28px_rgba(11,26,51,0.35)] transition-transform duration-500 group-hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] bg-surface">
                      {w.mainImage ? (
                        <Image
                          src={w.mainImage}
                          alt={`Captura de ${w.title}`}
                          fill
                          sizes="(min-width: 1024px) 640px, 100vw"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-small text-ink-muted">Sin imagen</div>
                      )}
                    </div>
                  </BrowserFrame>
                </Link>

                <div className={cn(i % 2 === 1 && "lg:order-1")}>
                  {w.tags && w.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {w.tags.slice(0, 3).map((t) => (
                        <span key={t} className="rounded-sm bg-brand-soft px-2.5 py-1 text-label font-semibold text-brand-strong">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  <h3 className="mt-4 text-h2">{w.title}</h3>
                  {w.shortDescription && <p className="mt-4 text-body-lg text-ink">{w.shortDescription}</p>}
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-semibold">
                    <Link href={`/proyectos/${w.id}`} className="inline-flex min-h-11 items-center gap-1.5 text-brand hover:text-brand-strong">
                      Ver el proyecto
                      <ArrowUpRight className="size-4" />
                    </Link>
                    {isSafeHttpUrl(w.liveUrl) && (
                      <a
                        href={w.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-ink-muted hover:text-ink-strong"
                      >
                        <ExternalLink className="size-4" />
                        Visitar sitio
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalWorks > works.length && (
          <div className="mt-16 text-center">
            <Link
              href="/proyectos"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface-raised px-5 font-semibold text-ink-strong transition-colors hover:border-brand hover:text-brand"
            >
              Ver todos los trabajos ({totalWorks})
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
