"use client"

import { useEffect } from "react"

/**
 * Aparición al hacer scroll para navegadores sin animation-timeline (Safari, Firefox).
 * Si el navegador ya lo soporta en CSS, no hace nada. Si el JS falla, el contenido se ve igual.
 */
export function RevealObserver() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!("IntersectionObserver" in window)) return

    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"))
    const vh = window.innerHeight
    const pending = els.filter((el) => el.getBoundingClientRect().top > vh * 0.9)
    pending.forEach((el) => el.classList.add("reveal-js"))
    document.documentElement.classList.add("kd-js")

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in")
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    pending.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return null
}
