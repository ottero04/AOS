import { cn } from "@/lib/utils"

/** Marco de navegador para mostrar capturas de trabajos o ilustraciones de interfaz. */
export function BrowserFrame({
  url,
  children,
  className,
  dark = false,
}: {
  url?: string
  children: React.ReactNode
  className?: string
  dark?: boolean
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border",
        dark ? "border-[#22304A] bg-[#111C31]" : "border-line bg-surface-raised",
        className
      )}
    >
      <div className={cn("flex h-9 items-center gap-3 border-b px-4", dark ? "border-[#22304A]" : "border-line bg-surface")}>
        <span className="flex gap-1.5" aria-hidden>
          <span className={cn("size-2.5 rounded-full", dark ? "bg-[#22304A]" : "bg-line")} />
          <span className={cn("size-2.5 rounded-full", dark ? "bg-[#22304A]" : "bg-line")} />
          <span className={cn("size-2.5 rounded-full", dark ? "bg-[#22304A]" : "bg-line")} />
        </span>
        {url && (
          <span
            className={cn(
              "mx-auto max-w-[60%] truncate rounded-sm px-3 py-0.5 font-mono text-[11px]",
              dark ? "bg-[#0B1A33] text-[#9AA8BE]" : "bg-surface-raised text-ink-muted"
            )}
          >
            {url}
          </span>
        )}
        {url && <span className="w-[42px]" aria-hidden />}
      </div>
      {children}
    </div>
  )
}
