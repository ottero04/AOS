import { Header } from "@/components/landing/header"
import { HeroSection } from "@/components/landing/hero-section"
import { ServicesSection } from "@/components/landing/services-section"
import { ProductsSection } from "@/components/landing/products-section"
import { CasesSection } from "@/components/landing/cases-section"
import { AboutSection } from "@/components/landing/about-section"
import { ContactSection } from "@/components/landing/contact-section"
import { Footer } from "@/components/landing/footer"
import { getSiteContent, getSuccessCases, whatsappUrl } from "@/lib/content"
import { KodeChat } from "@/components/kode/kode-chat"
import { getPublishedProjects } from "@/lib/projects"
import { SITE } from "@/lib/site"
import { RevealObserver } from "@/components/motion/reveal-observer"

// Se actualiza sola cada minuto (y al instante cuando guardas cambios en el panel)
export const revalidate = 60

export default async function HomePage() {
  const [content, cases, works] = await Promise.all([
    getSiteContent(),
    getSuccessCases(),
    getPublishedProjects().catch(() => []),
  ])

  // Datos de empresa para Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    description: "Páginas web, automatización de procesos y software a medida.",
    url: SITE.url,
    logo: `${SITE.url}/brand/kodeia-icono-1080.png`,
    email: content.email,
    founder: { "@type": "Person", name: SITE.founder },
    areaServed: "CO",
    address: { "@type": "PostalAddress", addressRegion: "Cauca", addressCountry: "CO" },
  }

  return (
    <div className="dark flex min-h-screen flex-col bg-surface text-ink">
      <RevealObserver />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header />
      <main className="flex-1">
        <HeroSection content={content} />
        <ServicesSection />
        <ProductsSection content={content} />
        <CasesSection
          cases={cases}
          works={[...works.filter((w) => w.featured), ...works.filter((w) => !w.featured)].slice(0, 3)}
          totalWorks={works.length}
        />
        <AboutSection content={content} />
        <ContactSection content={content} />
      </main>
      <Footer content={content} />
      <KodeChat whatsappNumber={content.whatsappNumber} page="inicio" />
    </div>
  )
}
