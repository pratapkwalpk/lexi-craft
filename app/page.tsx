import { AboutProject } from '@/components/landing/about-project'
import { Cta } from '@/components/landing/cta'
import { Features } from '@/components/landing/features'
import { Footer } from '@/components/landing/footer'
import { Hero } from '@/components/landing/hero'
import { HowItWorks } from '@/components/landing/how-it-works'
import { Navbar } from '@/components/landing/navbar'
import { Technology } from '@/components/landing/technology'
import { WhyChoose } from '@/components/landing/why-choose'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <WhyChoose />
        <Technology />
        <AboutProject />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
