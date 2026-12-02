"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/#servicios", id: "servicios", label: "Servicios" },
  { href: "/#productos", id: "productos", label: "Productos" },
  { href: "/#casos", id: "casos", label: "Casos" },
  { href: "/#sobre-mi", id: "sobre-mi", label: "Sobre mí" },
]

export function Header() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState("")

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Resalta la sección visible en la página principal
  useEffect(() => {
    if (pathname !== "/") {
      setActive(pathname.startsWith("/proyectos") ? "casos" : "")
      return
    }
    const ids = [...navLinks.map((l) => l.id), "contacto"]
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5] }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        mobileOpen
          ? "border-line bg-night"
          : scrolled
            ? "border-white/[0.06] bg-night/70 backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Kodeia — Inicio" onClick={() => setMobileOpen(false)} className="rounded-lg">
          <Logo size={34} />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur lg:flex" aria-label="Principal">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active === link.id ? "true" : undefined}
              className={cn(
                "relative rounded-full px-4 py-2 text-small font-semibold transition-colors duration-300",
                active === link.id ? "bg-white/[0.08] text-ink-strong" : "text-ink-muted hover:text-ink-strong"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          {/* Botón secundario: el principal de cada pantalla está en su contenido */}
          <Button asChild variant="outline" className="group border-white/15 bg-white/[0.04] text-ink-strong hover:border-white/30 hover:bg-white/[0.08] hover:text-ink-strong dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]">
            <Link href="/#contacto">
              Hablemos
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-lg text-ink-strong hover:bg-white/[0.08] lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-night lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col px-5 py-6" aria-label="Menú móvil">
            {[{ href: "/", id: "inicio", label: "Inicio" }, ...navLinks, { href: "/#contacto", id: "contacto", label: "Contacto" }].map(
              (link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center justify-between rounded-lg px-4 text-h3 font-display font-bold",
                    active === link.id ? "bg-white/[0.08] text-ink-strong" : "text-ink-strong hover:bg-white/[0.05]"
                  )}
                >
                  {link.label}
                  <ArrowRight className="size-5 text-ink-muted" />
                </Link>
              )
            )}
            <Button asChild size="lg" className="mt-6">
              <Link href="/#contacto" onClick={() => setMobileOpen(false)}>
                Cuéntame tu proyecto
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
