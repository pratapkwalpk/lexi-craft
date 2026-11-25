import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/reveal'
import { Button } from '@/components/ui/button'

export function Cta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
      <Reveal>
        <div className="bg-brand-gradient relative overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-soft sm:px-12">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Your Words. Smarter. Faster.</h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-white/80">
            Open the dashboard and run your first generation, translation or summary in under a minute.
          </p>
          <Button
            size="lg"
            className="mt-8 h-11 bg-white px-6 text-base text-[oklch(0.3_0.15_272)] hover:bg-white/90"
            render={<Link href="/dashboard" />}
          >
            Get Started
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Reveal>
    </section>
  )
}
