import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink, MessageCircle } from "lucide-react"
import { Header } from "@/components/landing/header"
import { Footer } from "@/components/landing/footer"
import { Button } from "@/components/ui/button"
import { isSafeHttpUrl } from "@/components/landing/project-card-public"
import { getPublishedProjectById } from "@/lib/projects"
import { getSiteContent, whatsappUrl } from "@/lib/content"
import { KodeChat } from "@/components/kode/kode-chat"

export const revalidate = 60

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const project = await getPublishedProjectById(id)
  if (!project) return { title: "Trabajo no encontrado" }
  return { title: project.title, description: project.shortDescription }
}

export default async function ProyectoPage({ params }: Params) {
  const { id } = await params
  const [project, content] = await Promise.all([getPublishedProjectById(id), getSiteContent()])
  if (!project) notFound()

  const gallery = (project.additionalImages ?? []).filter(isSafeHttpUrl)

  return (
    <div className="dark flex min-h-screen flex-col bg-surface text-ink">
      <Header />
      <main className="flex-1 bg-surface pt-18">
        <section className="border-b border-line bg-surface-raised py-14">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <Link href="/proyectos" className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-ink-muted hover:text-ink-strong">
              <ArrowLeft className="size-4" />
              Todos los trabajos
            </Link>
            {project.tags && project.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <span key={t} className="rounded-sm bg-brand-soft px-2.5 py-1 text-label font-semibold text-brand-strong">
                    {t}
                  </span>
                ))}
              </div>
            )}
            <h1 className="mt-4 text-[2.25rem] leading-[2.75rem] sm:text-h1 sm:leading-[3.125rem]">{project.title}</h1>
            {project.shortDescription && <p className="mt-4 max-w-3xl text-body-lg text-ink">{project.shortDescription}</p>}
            {isSafeHttpUrl(project.liveUrl) && (
              <Button asChild size="lg" className="mt-8">
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  Visitar el sitio
                  <ExternalLink />
                </a>
              </Button>
            )}
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            {project.mainImage && (
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line bg-surface-raised">
                <Image src={project.mainImage} alt={project.title} fill priority sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
              </div>
            )}

            {project.longDescription && (
              <div className="mt-12">
                <h2 className="text-h2">Sobre el proyecto</h2>
                <p className="mt-4 whitespace-pre-line text-body-lg text-ink">{project.longDescription}</p>
              </div>
            )}

            {gallery.length > 0 && (
              <div className="mt-12">
                <h2 className="text-h2">Galería</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {gallery.map((src, i) => (
                    <div key={src + i} className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-surface-raised">
                      <Image src={src} alt={`${project.title} — imagen ${i + 1}`} fill sizes="(min-width: 640px) 448px, 100vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-16 kd-ring relative overflow-hidden rounded-xl bg-night-2 p-8 text-center sm:p-10">
              <h2 className="text-h2 text-[#F3F6FB]">¿Quieres algo así para tu negocio?</h2>
              <p className="mx-auto mt-3 max-w-xl text-[#D5DDEA]">Cuéntame tu idea y te propongo la mejor forma de construirla.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="kd-btn-glow">
                  <Link href="/#contacto">Cuéntame tu proyecto</Link>
                </Button>
                <a
                  href={whatsappUrl(content)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-4 font-semibold text-[#F3F6FB] hover:text-white hover:underline"
                >
                  <MessageCircle className="size-5" />
                  Escribir por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer content={content} />
      <KodeChat whatsappNumber={content.whatsappNumber} page="proyecto" />
    </div>
  )
}
