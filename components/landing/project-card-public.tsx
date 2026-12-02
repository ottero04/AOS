import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, ExternalLink } from "lucide-react"
import type { Project } from "@/lib/types"

export function isSafeHttpUrl(url?: string) {
  return /^https?:\/\//.test(url || "")
}

export function PublicProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface-raised transition-colors hover:border-brand">
      <Link href={`/proyectos/${project.id}`} className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-surface">
        {project.mainImage ? (
          <Image
            src={project.mainImage}
            alt={project.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-small text-ink-muted">Sin imagen</div>
        )}
        {project.featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface-raised px-3 py-1 text-label font-semibold text-ink-strong shadow-sm">
            <span className="size-1.5 rounded-full bg-ambar" aria-hidden />
            Destacado
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        {project.tags && project.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((t) => (
              <span key={t} className="rounded-sm bg-brand-soft px-2 py-0.5 text-label font-semibold text-brand-strong">
                {t}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-h3">
          <Link href={`/proyectos/${project.id}`} className="hover:text-brand">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-small text-ink">{project.shortDescription}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-small font-semibold">
          <Link href={`/proyectos/${project.id}`} className="inline-flex min-h-11 items-center gap-1 text-brand hover:text-brand-strong">
            Ver detalle
            <ArrowUpRight className="size-4" />
          </Link>
          {isSafeHttpUrl(project.liveUrl) && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-ink-muted hover:text-ink-strong">
              <ExternalLink className="size-4" />
              Visitar sitio
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
