import Link from "next/link"
import { ArrowRight, CircleAlert, Wrench, TrendingUp } from "lucide-react"
import { CATEGORY_LABELS, type SuccessCase } from "@/lib/content"

export function CasesSection({ cases, hasWorks }: { cases: SuccessCase[]; hasWorks: boolean }) {
  if (cases.length === 0 && !hasWorks) return null

  return (
    <section id="casos" className="bg-surface py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand">Casos de éxito</p>
            <h2 className="mt-3 text-h2">Problemas reales, resueltos</h2>
            <p className="mt-4 text-body-lg text-ink">Lo que cambió para cada cliente después de trabajar con Kodeia.</p>
          </div>
          {hasWorks && (
            <Link
              href="/proyectos"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg text-body font-semibold text-brand hover:text-brand-strong"
            >
              Ver todos los trabajos
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>

        {cases.length > 0 && (
          <div className={`mt-12 grid gap-6 ${cases.length === 1 ? "max-w-xl" : cases.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {cases.map((c) => (
              <article key={c.id} className="flex flex-col rounded-xl border border-line bg-surface-raised p-7">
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
                  <div className="mt-6 rounded-lg bg-ink-strong p-4">
                    <p className="flex items-center gap-2 text-label font-semibold uppercase tracking-[0.06em] text-[#93AEFF]">
                      <TrendingUp className="size-4" aria-hidden />
                      Resultado
                    </p>
                    <p className="mt-1.5 text-body font-semibold text-[#F3F6FB]">{c.result}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
