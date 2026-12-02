import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="dark flex min-h-screen flex-col items-center justify-center bg-surface px-5 text-center">
      <Link href="/" aria-label="Kodeia — Inicio" className="rounded-lg">
        <Logo size={40} />
      </Link>
      <p className="mt-12 font-mono text-label text-ink-muted">Error 404</p>
      <h1 className="mt-3 text-h1">Esta página no existe</h1>
      <p className="mt-4 max-w-md text-body-lg text-ink">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">Volver al inicio</Link>
      </Button>
    </main>
  )
}
