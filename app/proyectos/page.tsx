import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Header } from "@/components/landing/header"
import { Footer } from "@/components/landing/footer"
import { PublicProjectCard } from "@/components/landing/project-card-public"
import { getPublishedProjects } from "@/lib/projects"
import { getSiteContent, whatsappUrl } from "@/lib/content"
import { KodeChat } from "@/components/kode/kode-chat"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Trabajos",
  description: "Páginas web y proyectos de software desarrollados por Kodeia.",
}

export default async function ProyectosPage() {
  const [projects, content] = await Promise.all([getPublishedProjects(), getSiteContent()])
  const sorted = [...projects].sort((a, b) => {
    if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <div className="dark flex min-h-screen flex-col bg-surface text-ink">
      <Header />
      <main className="flex-1 bg-surface pt-18">
        <section className="border-b border-line bg-surface-raised py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Link href="/#casos" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-ink-muted hover:text-ink-strong">
              <ArrowLeft className="size-4" />
              Volver al inicio
            </Link>
            <p className="mt-4 text-label font-semibold uppercase tracking-[0.08em] text-brand">Trabajos</p>
            <h1 className="mt-3 text-[2.25rem] leading-[2.75rem] sm:text-h1 sm:leading-[3.125rem]">Lo que he construido</h1>
            <p className="mt-4 max-w-2xl text-body-lg text-ink">
              Páginas web y proyectos de software. {projects.length} {projects.length === 1 ? "trabajo publicado" : "trabajos publicados"}.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {sorted.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sorted.map((p, i) => (
                  <PublicProjectCard key={p.id} project={p} priority={i < 3} />
                ))}
              </div>
            ) : (
              <p className="py-16 text-center text-ink-muted">Pronto habrá trabajos publicados aquí.</p>
            )}
          </div>
        </section>
      </main>
      <Footer content={content} />
      <KodeChat whatsappNumber={content.whatsappNumber} page="trabajos" />
    </div>
  )
}
