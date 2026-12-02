import { cn } from "@/lib/utils"

/**
 * Logo de Kodeia: la K está hecha con una barra y el signo «<» de la programación;
 * el punto ámbar es la idea. Siempre sobre el cuadro azul redondeado.
 */

type SymbolProps = {
  size?: number
  /** A tamaños muy pequeños (≤ 20 px) el punto ámbar se vuelve una mancha: se omite. */
  showDot?: boolean
  className?: string
  title?: string
}

export function KodeiaSymbol({ size = 40, showDot, className, title }: SymbolProps) {
  const dot = showDot ?? size > 20
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="40" height="40" rx="10" fill="#2450E0" />
      <rect x="10" y="9" width="5" height="22" rx="2.5" fill="#FFFFFF" />
      <path
        d="M29 9.5L19 20l10 10.5"
        stroke="#FFFFFF"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dot && <circle cx="31.5" cy="20" r="2.8" fill="#F2A93B" />}
    </svg>
  )
}

type LogoProps = {
  /** "light": para fondos claros (texto azul noche). "dark": para fondos oscuros (texto claro). */
  variant?: "light" | "dark"
  /** Alto del símbolo en px; el nombre escala con él. */
  size?: number
  /** Muestra "Software y automatización" debajo del nombre. */
  withDescriptor?: boolean
  className?: string
}

export function Logo({ variant = "light", size = 36, withDescriptor = false, className }: LogoProps) {
  const textColor = variant === "dark" ? "text-[#F3F6FB]" : "text-ink-strong"
  return (
    <span className={cn("inline-flex items-center", className)} style={{ gap: size * 0.32 }}>
      <KodeiaSymbol size={size} />
      <span className="flex flex-col">
        <span
          className={cn("font-display font-extrabold leading-none", textColor)}
          style={{ fontSize: size * 0.78, letterSpacing: "-0.03em" }}
        >
          Kodeia
        </span>
        {withDescriptor && (
          <span
            className={cn("mt-1 font-sans font-semibold", variant === "dark" ? "text-[#9AA8BE]" : "text-ink-muted")}
            style={{ fontSize: Math.max(11, size * 0.3) }}
          >
            Software y automatización
          </span>
        )}
      </span>
      <span className="sr-only">Kodeia — Software y automatización</span>
    </span>
  )
}
