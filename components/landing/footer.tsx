import Link from "next/link"
import { Mail, MapPin } from "lucide-react"
import type { SiteContent } from "@/lib/content"
import { Logo } from "@/components/brand/logo"
import { SocialLinks, getSocialLinks } from "./social-links"

const footerLinks = [
  { label: "Servicios", href: "/#servicios" },
  { label: "Productos", href: "/#productos" },
  { label: "Casos", href: "/#casos" },
  { label: "Trabajos", href: "/proyectos" },
  { label: "Sobre mí", href: "/#sobre-mi" },
  { label: "Contacto", href: "/#contacto" },
]

export function Footer({ content }: { content: SiteContent }) {
  const hasSocial = getSocialLinks(content).length > 0

  return (
    <footer className="relative bg-night text-[#D5DDEA]">
      <div className="kd-topline" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Kodeia — Inicio" className="inline-block rounded-lg">
            <Logo variant="dark" size={36} withDescriptor />
          </Link>
          <p className="mt-5 max-w-xs text-small text-[#9AA8BE]">
            Páginas web, automatización de procesos y software a medida desde el Cauca para toda Colombia.
          </p>
          {hasSocial && (
            <div className="mt-6">
              <SocialLinks content={content} />
            </div>
          )}
        </div>

        <nav aria-label="Pie de página">
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-[#9AA8BE]">Navegación</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 lg:grid-cols-1">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-9 items-center text-small hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-[#9AA8BE]">Contacto</p>
          <ul className="mt-4 space-y-3 text-small">
            <li>
              <a href={`mailto:${content.email}`} className="inline-flex min-h-9 items-center gap-2 break-all hover:text-white">
                <Mail className="size-4 shrink-0" aria-hidden />
                {content.email}
              </a>
            </li>
            {content.location && (
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" aria-hidden />
                {content.location}
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#22304A]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-label text-[#9AA8BE] sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Kodeia · Software y automatización</p>
          <p>Hecho en el Cauca, Colombia</p>
        </div>
      </div>
    </footer>
  )
}
