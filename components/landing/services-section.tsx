import { Globe, Workflow, Code2, Check } from "lucide-react"

const services = [
  {
    icon: Globe,
    title: "Páginas web",
    promise: "Una página rápida y segura que explica lo que haces y convierte visitas en clientes.",
    includes: ["Diseño a la medida de tu marca", "Formulario y WhatsApp conectados", "Panel para actualizar tu contenido"],
    ideal: "Ideal si hoy dependes solo de redes sociales.",
  },
  {
    icon: Workflow,
    title: "Automatización de procesos",
    promise: "Las tareas repetitivas se hacen solas: documentos, informes, correos y recordatorios.",
    includes: ["Correos y adjuntos organizados en Drive", "Informes generados en PDF", "Recordatorios automáticos a clientes"],
    ideal: "Ideal si tu equipo pierde horas copiando, descargando u ordenando.",
  },
  {
    icon: Code2,
    title: "Software a medida",
    promise: "Una herramienta hecha para tu forma de trabajar, no al revés.",
    includes: ["Sistemas de registro y seguimiento", "Paneles con la información clave", "Acompañamiento después de la entrega"],
    ideal: "Ideal si ningún programa del mercado se ajusta a tu operación.",
  },
]

export function ServicesSection() {
  return (
    <section id="servicios" className="relative border-t border-line bg-surface-raised py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand">Servicios</p>
          <h2 className="mt-3 text-h2 sm:text-h1">Tres formas de ahorrarle trabajo a tu negocio</h2>
          <p className="mt-5 text-body-lg text-ink">
            Empiezo por entender cómo trabajas hoy. Después te propongo la solución más simple que resuelva el problema.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {services.map((s) => (
            <article key={s.title} className="reveal group flex flex-col rounded-xl border border-line bg-surface-raised p-8 transition-colors duration-300 hover:border-brand/40">
              <span className="flex size-12 items-center justify-center rounded-lg bg-brand-soft transition-colors duration-300 group-hover:bg-brand">
                <s.icon className="size-6 text-brand transition-colors duration-300 group-hover:text-white" aria-hidden />
              </span>
              <h3 className="mt-6 text-h3">{s.title}</h3>
              <p className="mt-3 text-body text-ink">{s.promise}</p>
              <ul className="mt-6 space-y-3 border-t border-line pt-6">
                {s.includes.map((i) => (
                  <li key={i} className="flex gap-3 text-small text-ink">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-6 text-small text-ink-muted">{s.ideal}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
