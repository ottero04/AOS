"use client"

import { useEffect, useRef } from "react"

/**
 * Capa invisible que escribe la posición del mouse como --mx / --my en su contenedor padre.
 * La usan la rejilla iluminada del hero y las tarjetas con brillo (.kd-spot).
 */
export function PointerVars() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const host = ref.current?.parentElement
    if (!host || !window.matchMedia("(pointer: fine)").matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect()
        host.style.setProperty("--mx", `${e.clientX - r.left}px`)
        host.style.setProperty("--my", `${e.clientY - r.top}px`)
      })
    }
    host.addEventListener("pointermove", onMove)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener("pointermove", onMove)
    }
  }, [])

  return <span ref={ref} hidden aria-hidden />
}
